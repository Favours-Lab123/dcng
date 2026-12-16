import { useState, type FormEvent } from "react";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  TENANT_ID_TYPES,
  TENANT_UNLOCK_FEE_NGN,
  formatNaira,
  validateTenantId,
  type PublicProperty,
} from "@/lib/dcng";
import { PropertyUnavailableError, useUnlockProperty, type OwnerContact } from "@/lib/dcng-data";

export function CheckoutModal({
  property,
  open,
  onOpenChange,
  onUnlocked,
}: {
  property: PublicProperty;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUnlocked: (contact: OwnerContact) => void;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [idType, setIdType] = useState<(typeof TENANT_ID_TYPES)[number]>(TENANT_ID_TYPES[0]);
  const [idNumber, setIdNumber] = useState("");
  const [idFile, setIdFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const unlock = useUnlockProperty();

  function close(next: boolean) {
    if (unlock.isPending) return;
    onOpenChange(next);
    if (!next) {
      setStep(1);
      setError(null);
    }
  }

  function submitIdentity(e: FormEvent) {
    e.preventDefault();
    if (name.trim().split(/\s+/).length < 2 || name.trim().length < 5) {
      setError("Enter your full name (first and last name).");
      return;
    }
    const idError = validateTenantId(idType, idNumber);
    if (idError) {
      setError(idError);
      return;
    }
    setError(null);
    setStep(2);
  }

  function pay() {
    unlock.mutate(
      { propertyId: property.id, tenantName: name, idType, idNumber, idFile },
      {
        onSuccess: ({ reference, contact }) => {
          onUnlocked(contact);
          onOpenChange(false);
          setStep(1);
          toast.success("Payment successful — owner contact unlocked", {
            description: `Reference ${reference}`,
          });
        },
        onError: (err) => {
          if (err instanceof PropertyUnavailableError) {
            onOpenChange(false);
            setStep(1);
            toast.error("This house was just marked unavailable. You were not charged.");
          } else {
            setError(err.message);
          }
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-2rem)] max-w-[420px] gap-4 overflow-y-auto rounded-2xl bg-card p-5">
        <DialogHeader className="text-left">
          <p className="text-meta text-primary">Step {step} of 2</p>
          <DialogTitle className="text-heading">
            {step === 1 ? "Tenant Identity Check" : "Pay with Paystack (Simulated)"}
          </DialogTitle>
          <DialogDescription>
            {step === 1
              ? "Demo identity check only. Your ID number and file are not stored or verified."
              : "Demo checkout — no real money is charged."}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <form onSubmit={submitIdentity} className="space-y-3" noValidate>
            <label className="block space-y-1">
              <span className="font-medium">Full Name</span>
              <input
                className="field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Emeka Okafor"
                autoComplete="name"
                maxLength={80}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">ID Type</span>
              <select className="field" value={idType} onChange={(e) =>
                  setIdType(TENANT_ID_TYPES.find((t) => t === e.target.value) ?? TENANT_ID_TYPES[0])
                }>
                {TENANT_ID_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium">ID Number</span>
              <input
                className="field"
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                placeholder={idType === "NIN" ? "11-digit NIN" : "ID number"}
                inputMode={idType === "NIN" ? "numeric" : "text"}
                maxLength={20}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">
                ID Photo <span className="font-normal text-muted-foreground">(optional)</span>
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="field py-2.5"
                onChange={(e) => setIdFile(e.target.files?.[0] ?? null)}
              />
            </label>
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="cta" className="w-full">
              Continue to Payment
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            <dl className="surface divide-y divide-border">
              <div className="flex justify-between gap-3 p-3">
                <dt className="text-muted-foreground">Property</dt>
                <dd className="text-right font-semibold">{property.title}</dd>
              </div>
              <div className="flex justify-between gap-3 p-3">
                <dt className="text-muted-foreground">Unlock Fee</dt>
                <dd className="font-semibold">{formatNaira(TENANT_UNLOCK_FEE_NGN)}</dd>
              </div>
              <div className="flex justify-between gap-3 p-3">
                <dt className="text-muted-foreground">Agent Fee</dt>
                <dd className="font-semibold text-success">₦0</dd>
              </div>
              <div className="flex justify-between gap-3 p-3">
                <dt className="font-semibold">Total</dt>
                <dd className="text-heading">{formatNaira(TENANT_UNLOCK_FEE_NGN)}</dd>
              </div>
            </dl>
            <p className="text-meta flex items-center gap-1.5 text-muted-foreground">
              <ShieldCheck className="size-4 text-success" aria-hidden />
              Paying as {name.trim()} · {idType}
            </p>
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <Button size="cta" className="w-full" onClick={pay} disabled={unlock.isPending}>
              {unlock.isPending ? (
                <>
                  <Loader2 className="animate-spin" /> Processing payment…
                </>
              ) : (
                <>
                  <Lock /> Pay {formatNaira(TENANT_UNLOCK_FEE_NGN)} Now
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              size="tap"
              className="w-full"
              onClick={() => setStep(1)}
              disabled={unlock.isPending}
            >
              Back
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
