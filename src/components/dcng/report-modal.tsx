import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { REPORT_REASONS, type PublicProperty } from "@/lib/dcng";
import { useCreateReport } from "@/lib/dcng-data";

export function ReportModal({
  property,
  open,
  onOpenChange,
}: {
  property: PublicProperty;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [reason, setReason] = useState<(typeof REPORT_REASONS)[number]>(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const create = useCreateReport();

  function submit(e: FormEvent) {
    e.preventDefault();
    create.mutate(
      { property_id: property.id, reason, details: details.trim() },
      {
        onSuccess: () => {
          toast.success("Report sent to DC NG Admin");
          setDetails("");
          onOpenChange(false);
        },
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-[420px] gap-4 rounded-2xl bg-card p-5">
        <DialogHeader className="text-left">
          <DialogTitle className="text-heading">Report Listing</DialogTitle>
          <DialogDescription>{property.title}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <label className="block space-y-1">
            <span className="font-medium">Reason</span>
            <select className="field" value={reason} onChange={(e) =>
                setReason(REPORT_REASONS.find((r) => r === e.target.value) ?? REPORT_REASONS[0])
              }>
              {REPORT_REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="font-medium">
              Details <span className="font-normal text-muted-foreground">(optional)</span>
            </span>
            <textarea
              className="field min-h-24"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={500}
              placeholder="Tell us what happened"
            />
          </label>
          <Button type="submit" variant="destructive" size="cta" className="w-full" disabled={create.isPending}>
            {create.isPending ? "Sending…" : "Submit Report"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
