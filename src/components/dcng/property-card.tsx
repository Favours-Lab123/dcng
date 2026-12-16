import { Link } from "@tanstack/react-router";
import { Clock, MapPin } from "lucide-react";
import { agentFeeSavings, availabilityLine, formatNaira, formatRent, type PublicProperty } from "@/lib/dcng";
import { AvailabilityPill, VerifiedOwnerBadge } from "./badges";

export function PropertyPhoto({ property, eager }: { property: PublicProperty; eager?: boolean | undefined }) {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
      {property.image_url ? (
        <img
          src={property.image_url}
          alt={`${property.title} in ${property.area}, Calabar`}
          loading={eager ? "eager" : "lazy"}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          No photo yet
        </div>
      )}
      <VerifiedOwnerBadge className="absolute top-3 left-3 shadow-sm" />
      <AvailabilityPill property={property} className="absolute top-3 right-3 shadow-sm" />
    </div>
  );
}

export function TagList({ text }: { text: string }) {
  const tags = text
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  return (
    <>
      {tags.map((t) => (
        <span
          key={t}
          className="text-meta rounded-md border border-border bg-background px-2 py-1 text-muted-foreground"
        >
          {t}
        </span>
      ))}
    </>
  );
}

export function PropertyCard({ property, eager }: { property: PublicProperty; eager?: boolean | undefined }) {
  return (
    <Link
      to="/property/$id"
      params={{ id: property.id }}
      className="surface block overflow-hidden transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-ring"
    >
      <PropertyPhoto property={property} eager={eager} />
      <div className="space-y-2 p-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-rent">{formatRent(property.annual_rent_ngn)}</p>
          <span className="text-meta rounded-full bg-success-soft px-2 py-1 text-success">
            Save ~{formatNaira(agentFeeSavings(property.annual_rent_ngn))} in agent fees
          </span>
        </div>
        <h2 className="text-title">{property.title}</h2>
        <p className="text-meta flex items-center gap-1 text-muted-foreground">
          <MapPin className="size-3.5" aria-hidden /> {property.area}, Calabar · {property.property_type}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <TagList text={[property.condition, property.security_features].join(",")} />
        </div>
        <p className="text-meta flex items-center gap-1 text-muted-foreground">
          <Clock className="size-3.5" aria-hidden /> {availabilityLine(property)}
        </p>
      </div>
    </Link>
  );
}
