import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { isToday, type Property } from "@/lib/dcng";

type Tone = "success" | "danger" | "warning" | "neutral";

const tones: Record<Tone, string> = {
  success: "bg-success-soft text-success border-success-border",
  danger: "bg-destructive-soft text-destructive border-destructive-border",
  warning: "bg-warning-soft text-warning border-warning-border",
  neutral: "bg-muted text-muted-foreground border-border",
};

export function Pill({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  className?: string | undefined;
}) {
  return (
    <span
      className={cn(
        "text-meta inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-semibold whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function VerifiedOwnerBadge({ className }: { className?: string | undefined }) {
  return (
    <Pill tone="success" className={className}>
      ✓ Verified Owner
    </Pill>
  );
}

export function AvailabilityPill({
  property,
  className,
}: {
  property: Pick<Property, "availability_status" | "last_confirmed_at">;
  className?: string | undefined;
}) {
  if (property.availability_status === "Taken")
    return (
      <Pill tone="danger" className={className}>
        ✕ Taken
      </Pill>
    );
  if (property.availability_status === "Paused")
    return (
      <Pill tone="warning" className={className}>
        ⏸ Unconfirmed (Paused)
      </Pill>
    );
  return (
    <Pill tone="success" className={className}>
      ● {isToday(property.last_confirmed_at) ? "Available Today" : "Available"}
    </Pill>
  );
}

export function VerificationBadge({ status }: { status: string }) {
  if (status === "Verified") return <Pill tone="success">✓ Verified</Pill>;
  if (status === "Rejected") return <Pill tone="danger">✕ Rejected</Pill>;
  return <Pill tone="warning">⏳ Pending Review</Pill>;
}

export function StatusPill({ status }: { status: string }) {
  if (status === "Available") return <Pill tone="success">● Available</Pill>;
  if (status === "Taken") return <Pill tone="danger">✕ Taken</Pill>;
  return <Pill tone="warning">⏸ Paused</Pill>;
}
