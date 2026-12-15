import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Pill, VerificationBadge } from "@/components/dcng/badges";
import { BrandHeader } from "@/components/dcng/brand-header";
import {
  AVAILABILITY_STATUSES,
  LANDLORD_VERIFICATION_FEE_NGN,
  computeKpis,
  formatNaira,
  formatRent,
  formatWhen,
  type AvailabilityStatus,
  type Property,
  type Report,
} from "@/lib/dcng";
import {
  propertiesQuery,
  reportsQuery,
  useResolveReport,
  useSetAvailability,
  useSetVerification,
} from "@/lib/dcng-data";

export const Route = createFileRoute("/admin")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(propertiesQuery),
      context.queryClient.ensureQueryData(reportsQuery),
    ]),
  head: () => ({
    meta: [
      { title: "Admin Operations | Direct Connection NG" },
      {
        name: "description",
        content: "DC NG operations: verify Calabar landlords, moderate listings and track unlocks.",
      },
      { property: "og:title", content: "Admin Operations | Direct Connection NG" },
      {
        property: "og:description",
        content: "Verification queue, listing controls, tenant reports and live KPIs.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data: properties } = useSuspenseQuery(propertiesQuery);
  const { data: reports } = useSuspenseQuery(reportsQuery);
  const kpis = computeKpis(properties);
  const pending = properties.filter((p) => p.verification_status === "Pending");
  const progress = Math.min(100, (kpis.verifiedLandlords / kpis.verifiedLandlordTarget) * 100);
  const openReports = reports.filter((r) => r.status === "Open").length;

  return (
    <main className="pb-10">
      <BrandHeader subtitle="Admin operations · Calabar launch" />
      <div className="space-y-6 p-4">
        <h1 className="sr-only">Admin dashboard</h1>

        <section aria-label="KPIs" className="grid grid-cols-2 gap-3">
          <div className="surface p-3">
            <p className="text-meta text-muted-foreground">Verified Landlords</p>
            <p className="text-rent mt-1">
              {kpis.verifiedLandlords}
              <span className="text-meta text-muted-foreground"> / {kpis.verifiedLandlordTarget} Calabar Target</span>
            </p>
            <div
              role="progressbar"
              aria-valuenow={kpis.verifiedLandlords}
              aria-valuemin={0}
              aria-valuemax={kpis.verifiedLandlordTarget}
              className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="surface p-3">
            <p className="text-meta text-muted-foreground">Active Available Homes</p>
            <p className="text-rent mt-1 text-success">{kpis.activeAvailableHomes}</p>
            <p className="text-meta mt-2 text-muted-foreground">Verified & available now</p>
          </div>
          <div className="surface p-3">
            <p className="text-meta text-muted-foreground">Total Tenant Unlocks</p>
            <p className="text-rent mt-1">{kpis.totalUnlocks}</p>
            <p className="text-meta mt-2 text-muted-foreground">Across all listings</p>
          </div>
          <div className="surface p-3">
            <p className="text-meta text-muted-foreground">Total Unlock Revenue</p>
            <p className="text-rent mt-1 text-primary">{formatNaira(kpis.totalRevenueNgn)}</p>
            <p className="text-meta mt-2 text-muted-foreground">
              {kpis.totalUnlocks} × ₦3,000
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-heading">
            Pending Verification Queue{" "}
            <span className="text-meta text-muted-foreground">({pending.length})</span>
          </h2>
          {pending.length === 0 && (
            <p className="surface p-4 text-muted-foreground">No listings waiting for review.</p>
          )}
          {pending.map((p) => (
            <QueueItem key={p.id} property={p} />
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="text-heading">All Listings Control</h2>
          <div className="surface divide-y divide-border">
            {properties.map((p) => (
              <ListingControl key={p.id} property={p} />
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-heading">
            Tenant Reports{" "}
            <span className="text-meta text-muted-foreground">({openReports} open)</span>
          </h2>
          {reports.length === 0 && (
            <p className="surface p-4 text-muted-foreground">No tenant reports yet.</p>
          )}
          {reports.map((r) => (
            <ReportItem key={r.id} report={r} property={properties.find((p) => p.id === r.property_id)} />
          ))}
        </section>
      </div>
    </main>
  );
}

function QueueItem({ property: p }: { property: Property }) {
  const setVerification = useSetVerification();
  const decide = (status: "Verified" | "Rejected") =>
    setVerification.mutate(
      { id: p.id, status },
      {
        onSuccess: () =>
          toast.success(
            status === "Verified"
              ? `${p.title} approved — now live on the tenant feed`
              : `${p.title} rejected`,
          ),
        onError: (err) => toast.error(err.message),
      },
    );
  return (
    <article className="surface space-y-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-title">{p.title}</h3>
          <p className="text-meta mt-0.5 text-muted-foreground">
            {p.area} · {p.property_type} · {formatRent(p.annual_rent_ngn)}
          </p>
        </div>
        <VerificationBadge status={p.verification_status} />
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt className="text-muted-foreground">Landlord</dt>
        <dd className="font-semibold">{p.landlord_name}</dd>
        <dt className="text-muted-foreground">Phone</dt>
        <dd className="font-semibold tabular-nums">{p.landlord_phone}</dd>
        <dt className="text-muted-foreground">NIN</dt>
        <dd className="font-semibold tabular-nums">{p.landlord_nin || "Not provided"}</dd>
        <dt className="text-muted-foreground">Document</dt>
        <dd className="font-semibold">
          {p.ownership_doc_type}
          <span className={p.ownership_doc_file ? "text-meta block text-success" : "text-meta block text-warning"}>
            {p.ownership_doc_file ? "File attached" : "No file uploaded"}
          </span>
        </dd>
        <dt className="text-muted-foreground">Fee</dt>
        <dd>
          {p.founding_50_waiver ? (
            <Pill tone="success">Founding 50 Waiver · ₦0</Pill>
          ) : (
            <Pill tone="neutral">Standard · {formatNaira(LANDLORD_VERIFICATION_FEE_NGN)}</Pill>
          )}
        </dd>
      </dl>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <Button
          variant="success"
          className="h-auto min-h-12 rounded-[10px] py-2 font-semibold whitespace-normal"
          disabled={setVerification.isPending}
          onClick={() => decide("Verified")}
        >
          Approve & Grant Verified Badge
        </Button>
        <Button
          variant="outline"
          size="cta"
          className="text-destructive"
          disabled={setVerification.isPending}
          onClick={() => decide("Rejected")}
        >
          Reject
        </Button>
      </div>
    </article>
  );
}

function ListingControl({ property: p }: { property: Property }) {
  const setAvailability = useSetAvailability();
  return (
    <div className="flex items-center gap-3 p-3">
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{p.title}</p>
        <p className="text-meta mt-0.5 truncate text-muted-foreground">
          {p.area} · {p.landlord_name} · {p.unlock_count} unlocks
        </p>
        <div className="mt-1.5">
          <VerificationBadge status={p.verification_status} />
        </div>
      </div>
      <select
        aria-label={`Availability for ${p.title}`}
        className="field w-auto shrink-0"
        value={p.availability_status}
        disabled={setAvailability.isPending}
        onChange={(e) =>
          setAvailability.mutate(
            { property: p, status: e.target.value as AvailabilityStatus },
            {
              onSuccess: () => toast.success(`${p.title} set to ${e.target.value}`),
              onError: (err) => toast.error(err.message),
            },
          )
        }
      >
        {AVAILABILITY_STATUSES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </div>
  );
}

function ReportItem({ report: r, property }: { report: Report; property: Property | undefined }) {
  const resolve = useResolveReport();
  const setAvailability = useSetAvailability();
  const open = r.status === "Open";
  return (
    <article className="surface space-y-2 p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-title">{r.property_title}</h3>
        <Pill tone={open ? "danger" : "neutral"}>{r.status}</Pill>
      </div>
      <p className="font-semibold text-destructive">{r.reason}</p>
      {r.details && <p className="text-muted-foreground">{r.details}</p>}
      <p className="text-meta text-muted-foreground">Reported {formatWhen(r.created_at)}</p>
      {open && (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button
            size="tap"
            disabled={resolve.isPending}
            onClick={() =>
              resolve.mutate(r.id, {
                onSuccess: () => toast.success("Report marked resolved"),
                onError: (err) => toast.error(err.message),
              })
            }
          >
            Mark Resolved
          </Button>
          <Button
            variant="outline"
            size="tap"
            disabled={!property || property.availability_status === "Paused" || setAvailability.isPending}
            onClick={() =>
              property &&
              setAvailability.mutate(
                { property, status: "Paused" },
                {
                  onSuccess: () => toast.success(`${property.title} paused`),
                  onError: (err) => toast.error(err.message),
                },
              )
            }
          >
            {property?.availability_status === "Paused" ? "Listing Paused" : "Pause Listing"}
          </Button>
        </div>
      )}
    </article>
  );
}
