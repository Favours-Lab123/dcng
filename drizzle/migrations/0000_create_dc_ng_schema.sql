CREATE TABLE public.properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  area text NOT NULL CHECK (area IN ('State Housing','Parliamentary Extension','CICC','Marian Road')),
  property_type text NOT NULL CHECK (property_type IN ('Self-Contained','1-Bedroom Flat','2-Bedroom Flat','3-Bedroom Flat')),
  annual_rent_ngn integer NOT NULL CHECK (annual_rent_ngn > 0),
  condition text NOT NULL DEFAULT '',
  security_features text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  landlord_name text NOT NULL,
  landlord_phone text NOT NULL,
  landlord_nin text NOT NULL DEFAULT '',
  ownership_doc_type text NOT NULL CHECK (ownership_doc_type IN ('C of O','Deed of Assignment','Power of Attorney','Survey & Building Plan','Utility Bill + Tenement Rate')),
  ownership_doc_file text,
  founding_50_waiver boolean NOT NULL DEFAULT true,
  verification_status text NOT NULL DEFAULT 'Pending' CHECK (verification_status IN ('Verified','Pending','Rejected')),
  availability_status text NOT NULL DEFAULT 'Available' CHECK (availability_status IN ('Available','Taken','Paused')),
  last_confirmed_at timestamptz NOT NULL DEFAULT now(),
  unlock_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.properties TO anon, authenticated;
GRANT ALL ON public.properties TO service_role;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo: anyone can view properties" ON public.properties FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Demo: anyone can submit a pending property" ON public.properties FOR INSERT TO anon, authenticated
  WITH CHECK (verification_status = 'Pending' AND unlock_count = 0);
CREATE POLICY "Demo: anyone can update properties" ON public.properties FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.unlock_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  tenant_name text NOT NULL,
  tenant_id_type text NOT NULL CHECK (tenant_id_type IN ('NIN','Voter''s Card','Passport')),
  tenant_id_number text NOT NULL,
  tenant_id_file text,
  amount_ngn integer NOT NULL DEFAULT 3000 CHECK (amount_ngn = 3000),
  payment_status text NOT NULL DEFAULT 'Paid' CHECK (payment_status = 'Paid'),
  payment_reference text NOT NULL,
  unlocked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX unlock_transactions_property_id_idx ON public.unlock_transactions (property_id);
GRANT ALL ON public.unlock_transactions TO service_role;
ALTER TABLE public.unlock_transactions ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.availability_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  landlord_name text NOT NULL,
  response text NOT NULL CHECK (response IN ('YES','NO')),
  responded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX availability_logs_property_id_idx ON public.availability_logs (property_id);
GRANT INSERT ON public.availability_logs TO anon, authenticated;
GRANT ALL ON public.availability_logs TO service_role;
ALTER TABLE public.availability_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo: anyone can log an availability answer" ON public.availability_logs FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  property_title text NOT NULL,
  reason text NOT NULL CHECK (reason IN ('House is already taken','Landlord unreachable','Suspected fake listing','Price mismatch')),
  details text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','Resolved')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reports_property_id_idx ON public.reports (property_id);
GRANT SELECT, INSERT, UPDATE ON public.reports TO anon, authenticated;
GRANT ALL ON public.reports TO service_role;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo: anyone can view reports" ON public.reports FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Demo: anyone can submit an open report" ON public.reports FOR INSERT TO anon, authenticated WITH CHECK (status = 'Open');
CREATE POLICY "Demo: anyone can update reports" ON public.reports FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- Records a ₦3,000 unlock only when the property is Verified and Available.
CREATE OR REPLACE FUNCTION public.unlock_property(
  p_property_id uuid, p_tenant_name text, p_tenant_id_type text, p_tenant_id_number text, p_tenant_id_file text DEFAULT NULL
) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_prop public.properties%ROWTYPE;
  v_ref text;
BEGIN
  IF length(trim(coalesce(p_tenant_name,''))) < 3 OR length(trim(coalesce(p_tenant_id_number,''))) < 5 THEN
    RAISE EXCEPTION 'Tenant name and ID number are required';
  END IF;
  SELECT * INTO v_prop FROM public.properties WHERE id = p_property_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Property not found'; END IF;
  IF v_prop.verification_status <> 'Verified' OR v_prop.availability_status <> 'Available' THEN
    RAISE EXCEPTION 'PROPERTY_UNAVAILABLE';
  END IF;
  v_ref := 'DCNG-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
  INSERT INTO public.unlock_transactions (property_id, tenant_name, tenant_id_type, tenant_id_number, tenant_id_file, amount_ngn, payment_status, payment_reference)
  VALUES (p_property_id, trim(p_tenant_name), p_tenant_id_type, trim(p_tenant_id_number), p_tenant_id_file, 3000, 'Paid', v_ref);
  UPDATE public.properties SET unlock_count = unlock_count + 1 WHERE id = p_property_id;
  RETURN v_ref;
END $$;
REVOKE EXECUTE ON FUNCTION public.unlock_property(uuid,text,text,text,text) FROM public;
GRANT EXECUTE ON FUNCTION public.unlock_property(uuid,text,text,text,text) TO anon, authenticated, service_role;

CREATE POLICY "Demo: anyone can upload property photos" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'property-photos');
CREATE POLICY "Demo: anyone can upload verification documents" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'verification-docs');

INSERT INTO public.properties (title, area, property_type, annual_rent_ngn, condition, security_features, description, image_url, landlord_name, landlord_phone, landlord_nin, ownership_doc_type, ownership_doc_file, founding_50_waiver, verification_status, availability_status, last_confirmed_at, unlock_count, created_at) VALUES
('Modern Self-Contained Room','Marian Road','Self-Contained',1500000,'Newly Renovated','Fenced & Gated, 24/7 Security Guard, Streetlight','Bright, tiled self-contained room just off Marian Road with a private kitchenette and bathroom, wardrobe, prepaid meter and steady water from a borehole. Five minutes'' walk to the main road and shops.','/images/listings/marian-self-contained.jpg','Mr. Bassey Ekpo','+2348030001111','12345678901','Deed of Assignment','seed/deed-of-assignment-ekpo.pdf',true,'Verified','Available','2026-12-15 08:02:00+01',4,'2026-12-01 09:00:00+01'),
('Spacious 2-Bedroom Flat (POP & Tiled)','State Housing','2-Bedroom Flat',2200000,'Well Maintained','Fenced & Gated, Burglary Proof, Estate Security Patrol','Spacious two-bedroom flat in a quiet State Housing close. POP ceilings, fully tiled, both rooms en-suite, fitted kitchen cabinets, prepaid meter and parking space for two cars.','/images/listings/state-housing-2bed.jpg','Mrs. Ekaette Okon','+2348030002222','23456789012','C of O','seed/c-of-o-okon.pdf',true,'Verified','Available','2026-12-15 08:05:00+01',6,'2026-12-02 09:00:00+01'),
('Executive 1-Bedroom Apartment','Parliamentary Extension','1-Bedroom Flat',2000000,'Newly Renovated','Fenced & Gated, CCTV, 24/7 Security Guard','Executive one-bedroom apartment in Parliamentary Extension with a large sitting room, en-suite bedroom, visitor''s toilet, modern kitchen and a private balcony. Tarred road right to the gate.','/images/listings/parliamentary-1bed.jpg','Chief Ita Henshaw','+2348030003333','34567890123','Power of Attorney','seed/power-of-attorney-henshaw.pdf',true,'Verified','Available','2026-12-15 08:10:00+01',3,'2026-12-03 09:00:00+01'),
('Newly Built 2-Bedroom Flat','CICC','2-Bedroom Flat',2500000,'Newly Built','Fenced & Gated, Electric Fence, Streetlight','Brand-new two-bedroom flat near the Calabar International Convention Centre. All rooms en-suite, spacious kitchen with store, POP finishing, dedicated transformer and ample parking.','/images/listings/cicc-2bed.jpg','Engr. Etim Udoh','+2348030004444','45678901234','Survey & Building Plan','seed/survey-building-plan-udoh.pdf',true,'Verified','Taken','2026-12-15 08:01:00+01',7,'2026-12-04 09:00:00+01'),
('Clean Self-Contained Studio','Marian Road','Self-Contained',1350000,'Well Maintained','Fenced & Gated, Burglary Proof, Streetlight','Clean and compact self-contained studio in a calm compound off Marian Road. Tiled floor, private bathroom and kitchenette, prepaid meter and reliable water supply.','/images/listings/marian-studio.jpg','Mr. Effiong Archibong','+2348030005555','56789012345','Utility Bill + Tenement Rate','seed/utility-bill-archibong.pdf',true,'Verified','Available','2026-12-15 08:15:00+01',2,'2026-12-05 09:00:00+01'),
('3-Bedroom Family Flat','Parliamentary Extension','3-Bedroom Flat',2800000,'Well Maintained','Fenced & Gated, 24/7 Security Guard, Burglary Proof','Family-sized three-bedroom flat in Parliamentary Extension with a large living and dining area, all rooms en-suite, fitted kitchen, boys'' quarters and a wide compound for children.','/images/listings/parliamentary-3bed.jpg','Dr. Nsa Orok','+2348030006666','67890123456','Deed of Assignment','seed/deed-of-assignment-orok.pdf',true,'Pending','Available','2026-12-15 09:30:00+01',0,'2026-12-15 09:30:00+01');