import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BellRing, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AvailabilityPrompt } from "@/components/dcng/availability-prompt";
import { StatusPill, VerificationBadge } from "@/components/dcng/badges";
import { BrandHeader } from "@/components/dcng/brand-header";
import { ListPropertyForm } from "@/components/dcng/list-property-form";
import { formatRent, formatWhen, type LandlordProperty } from "@/lib/dcng";
import { landlordPropertiesQuery, useSetAvailability } from "@/lib/dcng-data";

export const Route = createFileRoute("/landlord")({
  loader: ({ context }) => context.queryClient.ensureQueryData(landlordPropertiesQuery),
  head: () => ({
    meta: [
      { title: "Landlord Dashboard | Direct Connection NG" },
      {
        name: "description",
        content:
          "List your Calabar property, confirm availability in one tap each morning, and hear only from verified tenants.",
      },
      { property: "og:title", content: "Landlord Dashboard | Direct Connection NG" },
      {
        property: "og:description",
        content: "List your Calabar property and reach verified tenants directly — no agents.",
      },
    ],
  }),
  component: LandlordDashboard,
});

function LandlordDashboard() {
  const { data: properties } = useSuspenseQuery(landlordPropertiesQuery);
  const [promptOpen, setPromptOpen] = useState(false);
  const promptable = properties.filter((p) => p.verification_status !== "Rejected");
  const mine = [...properties].reverse();

  return (
    <main className="pb-10">
      <BrandHeader subtitle="Landlord dashboard · No agents, verified tenants only." />
      <div className="space-y-6 p-4">
        <h1 className="sr-only">Landlord dashboard</h1>

        <section className="rounded-xl bg-primary-deep p-4 text-primary-foreground">
          <p className="text-meta opacity-80">Demo trigger</p>
          <p className="mt-1">
            Every morning at 8:00 AM, landlords get a one-tap prompt. No login needed.
          </p>
          <Button
            variant="secondary"
            className="mt-3 h-auto min-h-12 w-full rounded-[10px] py-2 font-semibold whitespace-normal"
            onClick={() => setPromptOpen(true)}
          >
            <BellRing /> Simulate 8:00 AM Daily Availability Prompt
          </Button>
        </section>

        <section className="space-y-3">
          <div>
            <h2 className="text-heading">My Listings</h2>
            <p className="text-meta text-muted-foreground">
              Demo mode: showing every landlord's listings.
            </p>
          </div>
          {mine.map((p) => (
            <ListingRow key={p.id} property={p} />
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="text-heading">List a New Property</h2>
          <ListPropertyForm />
        </section>
      </div>
      <AvailabilityPrompt properties={promptable} open={promptOpen} onOpenChange={setPromptOpen} />
    </main>
  );
}

function ListingRow({ property: p }: { property: LandlordProperty }) {
  const setAvailability = useSetAvailability();
  const next = p.availability_status === "Available" ? "Taken" : "Available";
  return (
    <article className="surface space-y-3 p-4">
      <div className="flex gap-3">
        {p.image_url ? (
          <img src={p.image_url} alt="" loading="lazy" className="size-16 shrink-0 rounded-lg object-cover" />
        ) : (
          <div className="size-16 shrink-0 rounded-lg bg-muted" />
        )}
        <div className="min-w-0">
          <h3 className="text-title">{p.title}</h3>
          <p className="text-meta mt-0.5 text-muted-foreground">
            {p.area} · {p.landlord_name}
          </p>
          <p className="mt-1 font-bold tabular-nums">{formatRent(p.annual_rent_ngn)}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <VerificationBadge status={p.verification_status} />
        <StatusPill status={p.availability_status} />
        <span className="text-meta text-muted-foreground">
          Last confirmed {formatWhen(p.last_confirmed_at)}
        </span>
      </div>
      <p className="flex items-center gap-2 rounded-lg bg-accent px-3 py-2 font-semibold text-accent-foreground">
        <Users className="size-4 shrink-0" aria-hidden />
        {p.unlock_count} Verified {p.unlock_count === 1 ? "Tenant" : "Tenants"} Unlocked Your
        Contact
      </p>
      <Button
        variant={next === "Taken" ? "outline" : "success"}
        size="tap"
        className="w-full"
        disabled={setAvailability.isPending}
        onClick={() =>
          setAvailability.mutate(
            { id: p.id, status: next },
            {
              onSuccess: () => toast.success(`${p.title} marked ${next}`),
              onError: (err) => toast.error(err.message),
            },
          )
        }
      >
        Mark as {next}
      </Button>
    </article>
  );
}
