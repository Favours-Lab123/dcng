import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BrandHeader } from "@/components/dcng/brand-header";
import { PropertyCard } from "@/components/dcng/property-card";
import { AREAS, MAX_RENT_OPTIONS, PROPERTY_TYPES, filterFeed } from "@/lib/dcng";
import { publicPropertiesQuery } from "@/lib/dcng-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicPropertiesQuery),
  head: () => ({
    meta: [
      { title: "Direct Connection NG — Verified homes to rent in Calabar, ₦0 agent fees" },
      {
        name: "description",
        content:
          "Browse verified landlords in State Housing, Parliamentary Extension, CICC and Marian Road. Pay ₦3,000 to unlock the owner — no agent wahala.",
      },
      { property: "og:title", content: "Direct Connection NG — Find a home directly" },
      {
        property: "og:description",
        content: "Verified landlords in Calabar. ₦0 agent fees. Availability confirmed daily.",
      },
    ],
  }),
  component: TenantFeed,
});

function TenantFeed() {
  const { data: properties } = useSuspenseQuery(publicPropertiesQuery);
  const [area, setArea] = useState("All");
  const [propertyType, setPropertyType] = useState("All Types");
  const [maxRent, setMaxRent] = useState<number | null>(null);
  const listings = filterFeed(properties, { area, propertyType, maxRent });

  return (
    <main>
      <BrandHeader subtitle="Verified landlords in Calabar. ₦0 agent fees." />
      <h1 className="sr-only">Verified homes to rent in Calabar</h1>

      <section aria-label="Filters" className="space-y-2 border-b border-border bg-card py-3">
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4">
          {["All", ...AREAS].map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={area === a}
              onClick={() => setArea(a)}
              className={cn(
                "h-11 shrink-0 cursor-pointer rounded-full border px-4 font-medium transition-colors",
                area === a
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary",
              )}
            >
              {a}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 px-4">
          <select
            aria-label="Property type"
            className="field"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
          >
            <option>All Types</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select
            aria-label="Maximum annual rent"
            className="field"
            value={maxRent ?? ""}
            onChange={(e) => setMaxRent(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Any rent</option>
            {MAX_RENT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="space-y-4 p-4">
        <p className="text-meta text-muted-foreground">
          {listings.length} verified {listings.length === 1 ? "home" : "homes"}
          {area === "All" ? " in Calabar" : ` in ${area}`}
        </p>
        {listings.map((p, i) => (
          <PropertyCard key={p.id} property={p} eager={i === 0} />
        ))}
        {listings.length === 0 && (
          <div className="surface p-6 text-center">
            <p className="text-title">No verified homes match these filters</p>
            <p className="mt-1 text-muted-foreground">Try another area or a higher rent limit.</p>
          </div>
        )}
      </section>
    </main>
  );
}
