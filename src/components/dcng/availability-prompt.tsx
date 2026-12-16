import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { LandlordProperty } from "@/lib/dcng";
import { useSetAvailability } from "@/lib/dcng-data";

/** The 8:00 AM one-tap daily check, styled like a 2-step verification prompt. */
export function AvailabilityPrompt({
  properties,
  open,
  onOpenChange,
}: {
  properties: LandlordProperty[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>("");
  const setAvailability = useSetAvailability();
  const selected = properties.find((p) => p.id === selectedId) ?? properties[0];

  useEffect(() => {
    if (open && !properties.some((p) => p.id === selectedId)) setSelectedId(properties[0]?.id ?? "");
  }, [open, properties, selectedId]);

  function answer(response: "YES" | "NO") {
    if (!selected) return;
    setAvailability.mutate(
      { id: selected.id, status: response === "YES" ? "Available" : "Taken", prompt: response },
      {
        onSuccess: () => {
          onOpenChange(false);
          if (response === "YES")
            toast.success("Confirmed — your listing shows Available Today", {
              description: selected.title,
            });
          else
            toast.success("Marked Taken — tenant payments are now locked", {
              description: selected.title,
            });
        },
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-[340px] gap-4 rounded-2xl bg-card p-5 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary">
          <ShieldCheck className="size-7" aria-hidden />
        </div>
        <DialogTitle className="text-heading">Daily Availability Check (8:00 AM)</DialogTitle>
        {selected ? (
          <>
            {properties.length > 1 && (
              <label className="block space-y-1 text-left">
                <span className="text-meta text-muted-foreground">Your listing</span>
                <select
                  className="field"
                  value={selected.id}
                  onChange={(e) => setSelectedId(e.target.value)}
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} — {p.landlord_name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <DialogDescription className="text-base text-foreground">
              Is your <strong>{selected.title}</strong> in <strong>{selected.area}</strong> still
              available for rent today?
            </DialogDescription>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="success"
                className="h-auto min-h-12 flex-col gap-0 rounded-[10px] px-2 py-2 whitespace-normal"
                disabled={setAvailability.isPending}
                onClick={() => answer("YES")}
              >
                <span className="text-base font-bold">YES</span>
                <span className="text-meta">Still Available</span>
              </Button>
              <Button
                variant="destructive"
                className="h-auto min-h-12 flex-col gap-0 rounded-[10px] px-2 py-2 whitespace-normal"
                disabled={setAvailability.isPending}
                onClick={() => answer("NO")}
              >
                <span className="text-base font-bold">NO</span>
                <span className="text-meta">It's Taken</span>
              </Button>
            </div>
            <p className="text-meta text-left leading-relaxed text-muted-foreground">
              Note: Listings unconfirmed for 48 hours are automatically paused so tenants never pay
              for taken houses.
            </p>
          </>
        ) : (
          <DialogDescription>You have no listings to confirm yet.</DialogDescription>
        )}
      </DialogContent>
    </Dialog>
  );
}
