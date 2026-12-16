DROP POLICY IF EXISTS "Demo: anyone can view properties" ON public.properties;
DROP POLICY IF EXISTS "Demo: anyone can submit a pending property" ON public.properties;
DROP POLICY IF EXISTS "Demo: anyone can update properties" ON public.properties;
DROP POLICY IF EXISTS "Demo: anyone can log an availability answer" ON public.availability_logs;
DROP POLICY IF EXISTS "Demo: anyone can view reports" ON public.reports;
DROP POLICY IF EXISTS "Demo: anyone can submit an open report" ON public.reports;
DROP POLICY IF EXISTS "Demo: anyone can update reports" ON public.reports;
DROP POLICY IF EXISTS "Demo: anyone can upload property photos" ON storage.objects;
DROP POLICY IF EXISTS "Demo: anyone can upload verification documents" ON storage.objects;
DROP POLICY IF EXISTS "Demo: anyone can view property photos" ON storage.objects;

REVOKE ALL ON public.properties FROM anon, authenticated;
REVOKE ALL ON public.reports FROM anon, authenticated;
REVOKE ALL ON public.availability_logs FROM anon, authenticated;
REVOKE ALL ON public.unlock_transactions FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.unlock_property(uuid,text,text,text,text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.unlock_property(uuid,text,text,text,text) TO service_role;