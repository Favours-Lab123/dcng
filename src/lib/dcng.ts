// DC NG business rules and pure helpers. Keep this file free of browser/server APIs.

export interface Property {
  id: string;
  title: string;
  area: (typeof AREAS)[number];
  property_type: (typeof PROPERTY_TYPES)[number];
  annual_rent_ngn: number;
  condition: string;
  security_features: string;
  description: string;
  image_url: string;
  landlord_name: string;
  landlord_phone: string;
  landlord_nin: string;
  ownership_doc_type: (typeof OWNERSHIP_DOC_TYPES)[number];
  ownership_doc_file: string | null;
  founding_50_waiver: boolean;
  verification_status: "Verified" | "Pending" | "Rejected";
  availability_status: AvailabilityStatus;
  last_confirmed_at: string;
  unlock_count: number;
  created_at: string;
}

export interface Report {
  id: string;
  property_id: string;
  property_title: string;
  reason: (typeof REPORT_REASONS)[number];
  details: string;
  status: "Open" | "Resolved";
  created_at: string;
}

/** Fields shown to tenants. The app stores the full demo data on this device. */
export type PublicProperty = Omit<
  Property,
  "landlord_name" | "landlord_phone" | "landlord_nin" | "ownership_doc_file" | "founding_50_waiver"
>;
/** Landlord dashboard rows: public fields plus the landlord's name. */
export type LandlordProperty = PublicProperty & Pick<Property, "landlord_name">;

export const AREAS = ["State Housing", "Parliamentary Extension", "CICC", "Marian Road"] as const;
export const PROPERTY_TYPES = [
  "Self-Contained",
  "1-Bedroom Flat",
  "2-Bedroom Flat",
  "3-Bedroom Flat",
] as const;
export const OWNERSHIP_DOC_TYPES = [
  "C of O",
  "Deed of Assignment",
  "Power of Attorney",
  "Survey & Building Plan",
  "Utility Bill + Tenement Rate",
] as const;
export const TENANT_ID_TYPES = ["NIN", "Voter's Card", "Passport"] as const;
export const REPORT_REASONS = [
  "House is already taken",
  "Landlord unreachable",
  "Suspected fake listing",
  "Price mismatch",
] as const;
export const AVAILABILITY_STATUSES = ["Available", "Taken", "Paused"] as const;
export const MAX_RENT_OPTIONS = [
  { label: "Up to ₦1.5M", value: 1_500_000 },
  { label: "Up to ₦2.0M", value: 2_000_000 },
  { label: "Up to ₦2.5M", value: 2_500_000 },
  { label: "Up to ₦3.0M", value: 3_000_000 },
] as const;

export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];

export const TENANT_UNLOCK_FEE_NGN = 3000;
export const LANDLORD_VERIFICATION_FEE_NGN = 5000;
export const AGENT_FEE_RATE = 0.2;
export const VERIFIED_LANDLORD_TARGET = 200;
export const APP_TIME_ZONE = "Africa/Lagos";

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}

export function formatRent(annualRent: number): string {
  return `${formatNaira(annualRent)} / yr`;
}

/** Agent + legal fees a tenant avoids: 20% of annual rent. */
export function agentFeeSavings(annualRent: number): number {
  return Math.round(annualRent * AGENT_FEE_RATE);
}

/** Tenants only ever see Verified listings. */
export function isVisibleToTenants(p: Pick<Property, "verification_status">): boolean {
  return p.verification_status === "Verified";
}

/** The ₦3,000 payment is only allowed on a Verified listing that is Available. */
export function canPayToUnlock(
  p: Pick<Property, "verification_status" | "availability_status">,
): boolean {
  return p.verification_status === "Verified" && p.availability_status === "Available";
}

export interface FeedFilters {
  area: string; // "All" or an area
  propertyType: string; // "All Types" or a type
  maxRent: number | null;
}

export function filterFeed<T extends PublicProperty>(properties: T[], f: FeedFilters): T[] {
  return properties.filter(
    (p) =>
      isVisibleToTenants(p) &&
      (f.area === "All" || p.area === f.area) &&
      (f.propertyType === "All Types" || p.property_type === f.propertyType) &&
      (f.maxRent === null || p.annual_rent_ngn <= f.maxRent),
  );
}

export function computeKpis(
  properties: Pick<
    Property,
    "verification_status" | "availability_status" | "landlord_phone" | "unlock_count"
  >[],
) {
  const verified = properties.filter((p) => p.verification_status === "Verified");
  const verifiedLandlords = new Set(verified.map((p) => p.landlord_phone)).size;
  const activeAvailableHomes = verified.filter((p) => p.availability_status === "Available").length;
  const totalUnlocks = properties.reduce((sum, p) => sum + p.unlock_count, 0);
  return {
    verifiedLandlords,
    verifiedLandlordTarget: VERIFIED_LANDLORD_TARGET,
    activeAvailableHomes,
    totalUnlocks,
    totalRevenueNgn: totalUnlocks * TENANT_UNLOCK_FEE_NGN,
  };
}

function lagosDay(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(d);
}

export function isToday(iso: string, now: Date = new Date()): boolean {
  return lagosDay(new Date(iso)) === lagosDay(now);
}

/** "Today at 8:02 AM" or "14 Dec at 8:02 AM" (Calabar time). */
export function formatWhen(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
  if (isToday(iso, now)) return `Today at ${time}`;
  const day = new Intl.DateTimeFormat("en-GB", {
    timeZone: APP_TIME_ZONE,
    day: "numeric",
    month: "short",
  }).format(d);
  return `${day} at ${time}`;
}

export function availabilityLine(
  p: Pick<Property, "availability_status" | "last_confirmed_at">,
  now: Date = new Date(),
): string {
  const when = formatWhen(p.last_confirmed_at, now);
  if (p.availability_status === "Available") return `Confirmed Available ${when}`;
  if (p.availability_status === "Taken") return `Marked Taken ${when}`;
  return `Paused — last confirmed ${when}`;
}

export function telLink(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function whatsappLink(phone: string, propertyTitle: string): string {
  const digits = phone.replace(/\D/g, "");
  const text = `Hello, I unlocked your ${propertyTitle} listing on Direct Connection NG and I would like to arrange an inspection.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function isValidNigerianPhone(phone: string): boolean {
  return /^\+234\d{10}$/.test(phone.replace(/[\s-]/g, ""));
}

export function isValidNin(nin: string): boolean {
  return /^\d{11}$/.test(nin.trim());
}

export function validateTenantId(idType: string, idNumber: string): string | null {
  const v = idNumber.trim();
  if (idType === "NIN") return isValidNin(v) ? null : "NIN must be exactly 11 digits.";
  if (!/^[A-Za-z0-9 ]{6,20}$/.test(v)) return "Enter a valid ID number (6–20 letters or digits).";
  return null;
}
