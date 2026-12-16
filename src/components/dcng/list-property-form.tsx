import { useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AREAS,
  LANDLORD_VERIFICATION_FEE_NGN,
  OWNERSHIP_DOC_TYPES,
  PROPERTY_TYPES,
  formatNaira,
  isValidNigerianPhone,
  isValidNin,
} from "@/lib/dcng";
import { uploadPropertyPhoto, uploadVerificationDoc, useCreateProperty } from "@/lib/dcng-data";
import { cn } from "@/lib/utils";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="font-medium">{label}</span>
      {children}
      {hint && <span className="text-meta block text-muted-foreground">{hint}</span>}
    </label>
  );
}

function pick<T extends string>(options: readonly [T, ...T[]], value: string): T {
  return options.find((o) => o === value) ?? options[0];
}

const empty = {
  title: "",
  area: AREAS[0] as string,
  property_type: PROPERTY_TYPES[0] as string,
  rent: "",
  condition: "",
  security_features: "",
  description: "",
  image_url: "",
  landlord_name: "",
  landlord_phone: "+234",
  landlord_nin: "",
  ownership_doc_type: OWNERSHIP_DOC_TYPES[0] as string,
};

export function ListPropertyForm() {
  const [v, setV] = useState(empty);
  const [photo, setPhoto] = useState<File | null>(null);
  const [doc, setDoc] = useState<File | null>(null);
  const [waiver, setWaiver] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);
  const create = useCreateProperty();

  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setV((prev) => ({ ...prev, [key]: e.target.value }));

  function validate(): string | null {
    const rent = Number(v.rent.replace(/[,\s₦]/g, ""));
    if (v.title.trim().length < 5) return "Enter a property title (at least 5 characters).";
    if (!Number.isFinite(rent) || rent < 100_000 || rent > 50_000_000)
      return "Enter the annual rent in Naira, e.g. 1500000.";
    if (v.condition.trim().length < 3) return "Describe the condition, e.g. Newly Renovated.";
    if (v.security_features.trim().length < 3) return "List at least one security feature.";
    if (v.description.trim().length < 20) return "Add a short description (at least 20 characters).";
    if (!photo && v.image_url && !/^https:\/\/\S+$/.test(v.image_url.trim()))
      return "Photo link must start with https://";
    if (v.landlord_name.trim().length < 5) return "Enter the landlord's full name.";
    if (!isValidNigerianPhone(v.landlord_phone))
      return "WhatsApp number must look like +2348030001111.";
    if (!isValidNin(v.landlord_nin)) return "Landlord NIN must be exactly 11 digits.";
    return null;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      const photoDataUrl = photo ? await uploadPropertyPhoto(photo) : undefined;
      const docDataUrl = doc ? await uploadVerificationDoc(doc, "ownership") : undefined;
      const imageUrl = !photo && v.image_url.trim() ? v.image_url.trim() : undefined;
      await create.mutateAsync({
        title: v.title.trim(),
        area: pick(AREAS, v.area),
        property_type: pick(PROPERTY_TYPES, v.property_type),
        annual_rent_ngn: Number(v.rent.replace(/[,\s₦]/g, "")),
        condition: v.condition.trim(),
        security_features: v.security_features.trim(),
        description: v.description.trim(),
        ...(photoDataUrl ? { photo_data_url: photoDataUrl } : {}),
        ...(imageUrl ? { image_url: imageUrl } : {}),
        landlord_name: v.landlord_name.trim(),
        landlord_phone: v.landlord_phone.replace(/[\s-]/g, ""),
        landlord_nin: v.landlord_nin.trim(),
        ownership_doc_type: pick(OWNERSHIP_DOC_TYPES, v.ownership_doc_type),
        ...(docDataUrl ? { doc_data_url: docDataUrl } : {}),
        founding_50_waiver: waiver,
      });
      setSubmittedTitle(v.title.trim());
      setV(empty);
      setPhoto(null);
      setDoc(null);
      setWaiver(true);
      setFormKey((k) => k + 1);
      toast.success("Property submitted for review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {submittedTitle && (
        <div
          role="status"
          className="flex gap-2 rounded-xl border border-success-border bg-success-soft p-3 text-success"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p>
            <strong>{submittedTitle}</strong> was submitted. DC NG Admin will review your ownership
            proof and grant the Verified Badge. It is listed below as Pending and is not shown to
            tenants until approved.
          </p>
        </div>
      )}
      <form key={formKey} onSubmit={submit} className="surface space-y-3 p-4" noValidate>
        <Field label="Property Title">
          <input className="field" value={v.title} onChange={set("title")} maxLength={80} placeholder="e.g. Tiled 1-Bedroom Flat" />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Calabar Area">
            <select className="field" value={v.area} onChange={set("area")}>
              {AREAS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          <Field label="Property Type">
            <select className="field" value={v.property_type} onChange={set("property_type")}>
              {PROPERTY_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Annual Rent (₦)">
          <input className="field" value={v.rent} onChange={set("rent")} inputMode="numeric" placeholder="1500000" maxLength={12} />
        </Field>
        <Field label="Condition">
          <input className="field" value={v.condition} onChange={set("condition")} maxLength={60} placeholder="e.g. Newly Renovated" />
        </Field>
        <Field label="Security Features" hint="Separate with commas">
          <input className="field" value={v.security_features} onChange={set("security_features")} maxLength={160} placeholder="Fenced & Gated, Security Guard, Streetlight" />
        </Field>
        <Field label="Description">
          <textarea className="field min-h-24" value={v.description} onChange={set("description")} maxLength={600} />
        </Field>
        <Field label="Property Photo" hint="Upload a photo, or paste a photo link below">
          <input type="file" accept="image/*" className="field py-2.5" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
        </Field>
        {!photo && (
          <input className="field" value={v.image_url} onChange={set("image_url")} placeholder="https://… photo link (optional)" maxLength={500} aria-label="Photo link" />
        )}

        <div className="space-y-3 rounded-xl border border-border bg-accent p-3">
          <div>
            <h3 className="text-title">Proof of Ownership</h3>
            <p className="text-meta text-muted-foreground">
              Demo only. Do not upload real ownership documents or personal IDs; local data is visible to anyone using this browser.
            </p>
          </div>
          <Field label="Landlord Full Name">
            <input className="field" value={v.landlord_name} onChange={set("landlord_name")} maxLength={80} autoComplete="name" />
          </Field>
          <Field label="WhatsApp Phone Number">
            <input className="field" value={v.landlord_phone} onChange={set("landlord_phone")} inputMode="tel" maxLength={16} placeholder="+2348030001111" />
          </Field>
          <Field label="Landlord NIN">
            <input className="field" value={v.landlord_nin} onChange={set("landlord_nin")} inputMode="numeric" maxLength={11} placeholder="11-digit NIN" />
          </Field>
          <Field label="Ownership Document Type">
            <select className="field" value={v.ownership_doc_type} onChange={set("ownership_doc_type")}>
              {OWNERSHIP_DOC_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Document Upload" hint="Photo or PDF, up to 10MB">
            <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="field py-2.5" onChange={(e) => setDoc(e.target.files?.[0] ?? null)} />
          </Field>
        </div>

        <fieldset className="space-y-2">
          <legend className="mb-1 font-medium">Verification Fee</legend>
          {[
            { value: true, title: "Founding 50 Calabar Landlord Promo", note: "₦0 Waiver — First Year Free" },
            { value: false, title: "Standard Verification Fee", note: `${formatNaira(LANDLORD_VERIFICATION_FEE_NGN)} one-time` },
          ].map((o) => (
            <label
              key={String(o.value)}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border p-3",
                waiver === o.value ? "border-primary bg-accent" : "border-border bg-card",
              )}
            >
              <input
                type="radio"
                name="fee"
                className="size-5 accent-primary"
                checked={waiver === o.value}
                onChange={() => setWaiver(o.value)}
              />
              <span>
                <span className="block font-semibold">{o.title}</span>
                <span className="text-meta text-muted-foreground">{o.note}</span>
              </span>
            </label>
          ))}
        </fieldset>

        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="cta" className="w-full" disabled={busy}>
          {busy ? (
            <>
              <Loader2 className="animate-spin" /> Submitting…
            </>
          ) : (
            "Submit for Verification"
          )}
        </Button>
      </form>
    </div>
  );
}
