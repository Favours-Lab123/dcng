import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Clock, Flag, Lock, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckoutModal } from "@/components/dcng/checkout-modal";
import { PropertyPhoto, TagList } from "@/components/dcng/property-card";
import { ReportModal } from "@/components/dcng/report-modal";
import { useUnlocked } from "@/hooks/use-unlocked";
import {
  TENANT_UNLOCK_FEE_NGN,
  agentFeeSavings,
  availabilityLine,
  canPayToUnlock,
  formatNaira,
  formatRent,
  isVisibleToTenants,
  telLink,
  whatsappLink,
} from "@/lib/dcng";
import { publicPropertiesQuery, type OwnerContact } from "@/lib/dcng-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/property/$id")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicPropertiesQuery),
  head: ({ loaderData, params }) => {
    const p = loaderData?.find((x) => x.id === params.id && isVisibleToTenants(x));
    const title = p
      ? `${p.title}, ${p.area} — ${formatRent(p.annual_rent_ngn)} | DC NG`
      : "Listing unavailable | DC NG";
    const description = p
      ? `${p.property_type} in ${p.area}, Calabar from a verified owner. ₦0 agent fees.`
      : "This listing is not available on Direct Connection NG.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        ...(p ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: PropertyDetail,
});

function PropertyDetail() {
  const { id } = Route.useParams();
  const { data: properties } = useSuspenseQuery(publicPropertiesQuery);
  const property = properties.find((p) => p.id === id && isVisibleToTenants(p));
  const { ready, contactFor, markUnlocked } = useUnlocked();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  if (!property) {
    return (
      <main className="p-6 text-center">
        <h1 className="text-heading">Listing not available</h1>
        <p className="mt-1 text-muted-foreground">
          This home is not on the verified feed right now.
        </p>
        <Button asChild size="tap" className="mt-4">
          <Link to="/">Back to verified homes</Link>
        </Button>
      </main>
    );
  }

  const contact = ready ? contactFor(property.id) : undefined;
  const unlocked = contact !== undefined;
  const payable = canPayToUnlock(property);
  const status = property.availability_status;

  return (
    <main className="pb-40">
      <div className="flex items-center gap-2 border-b border-border bg-card px-2 py-1">
        <Button asChild variant="ghost" size="tap">
          <Link to="/">
            <ArrowLeft /> All homes
          </Link>
        </Button>
      </div>

      <PropertyPhoto property={property} eager />

      <div
        className={cn(
          "text-meta flex items-center gap-2 border-b px-4 py-3 font-semibold",
          status === "Available" && "border-success-border bg-success-soft text-success",
          status === "Taken" && "border-destructive-border bg-destructive-soft text-destructive",
          status === "Paused" && "border-warning-border bg-warning-soft text-warning",
        )}
      >
        <Clock className="size-4" aria-hidden />
        {status === "Taken"
          ? `House Taken — ${availabilityLine(property)}`
          : status === "Paused"
            ? "Listing paused pending landlord confirmation"
            : availabilityLine(property)}
      </div>

      <div className="space-y-4 p-4">
        <div className="space-y-2">
          <p className="text-rent">{formatRent(property.annual_rent_ngn)}</p>
          <span className="text-meta inline-block rounded-full bg-success-soft px-2 py-1 text-success">
            Save ~{formatNaira(agentFeeSavings(property.annual_rent_ngn))} in agent fees
          </span>
          <h1 className="text-heading">{property.title}</h1>
          <p className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="size-4" aria-hidden /> {property.area}, Calabar ·{" "}
            {property.property_type}
          </p>
        </div>

        <section className="surface space-y-3 p-4">
          <h2 className="text-title">About this home</h2>
          <p className="text-muted-foreground">{property.description}</p>
          <div>
            <p className="text-meta mb-1.5 text-muted-foreground">Condition</p>
            <div className="flex flex-wrap gap-1.5">
              <TagList text={property.condition} />
            </div>
          </div>
          <div>
            <p className="text-meta mb-1.5 text-muted-foreground">Security features</p>
            <div className="flex flex-wrap gap-1.5">
              <TagList text={property.security_features} />
            </div>
          </div>
        </section>

        <section className="surface flex items-start gap-3 p-4">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
          <div>
            <h2 className="text-title">Verified Owner</h2>
            <p className="text-muted-foreground">
              DC NG checked this landlord's ID and proof of ownership ({property.ownership_doc_type}
              ).
            </p>
          </div>
        </section>

        <Button
          variant="outline"
          size="tap"
          className="w-full text-destructive"
          onClick={() => setReportOpen(true)}
        >
          <Flag /> Report Listing
        </Button>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[500px] border-t border-border bg-card p-3 sm:border-x">
        {contact ? (
          <UnlockedCard title={property.title} contact={contact} />
        ) : payable ? (
          <div className="flex items-center gap-3">
            <p className="text-meta min-w-0 flex-1 text-muted-foreground">
              <span className="block text-sm font-bold text-foreground">
                {formatNaira(TENANT_UNLOCK_FEE_NGN)} one-time unlock
              </span>
              ₦0 agent fee
            </p>
            <Button size="cta" disabled={!ready} onClick={() => setCheckoutOpen(true)}>
              Pay {formatNaira(TENANT_UNLOCK_FEE_NGN)} to Unlock Owner
            </Button>
          </div>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-[10px] border border-destructive-border bg-destructive-soft px-3 py-2 text-center font-semibold text-destructive"
          >
            <Lock className="size-4 shrink-0" aria-hidden />
            {status === "Paused"
              ? "Listing Paused Pending Landlord Confirmation"
              : "House Taken — Contact Locked (No Payment Allowed)"}
          </button>
        )}
      </div>

      {payable && !unlocked && (
        <CheckoutModal
          property={property}
          open={checkoutOpen}
          onOpenChange={setCheckoutOpen}
          onUnlocked={(c) => markUnlocked(property.id, c)}
        />
      )}
      <ReportModal property={property} open={reportOpen} onOpenChange={setReportOpen} />
    </main>
  );
}

function UnlockedCard({ title, contact }: { title: string; contact: OwnerContact }) {
  return (
    <div className="rounded-xl border border-success-border bg-success-soft p-3">
      <p className="text-meta font-semibold text-success">✓ Owner Contact Unlocked</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
        <p className="text-title">{contact.name}</p>
        <span className="text-meta rounded-full bg-card px-2 py-0.5 text-success">✓ Verified</span>
      </div>
      <p className="font-semibold tabular-nums">{contact.phone}</p>
      <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
        <Button asChild variant="outline" size="cta">
          <a href={telLink(contact.phone)}>
            <Phone /> Call Owner
          </a>
        </Button>
        <Button asChild variant="success" size="cta">
          <a
            href={whatsappLink(contact.phone, title)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle /> Chat on WhatsApp
          </a>
        </Button>
      </div>
    </div>
  );
}
