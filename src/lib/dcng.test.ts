import { describe, expect, it } from "vitest";
import {
  LANDLORD_VERIFICATION_FEE_NGN,
  TENANT_UNLOCK_FEE_NGN,
  agentFeeSavings,
  canPayToUnlock,
  computeKpis,
  filterFeed,
  formatRent,
  type Property,
} from "./dcng";

function property(over: Partial<Property>): Property {
  return {
    id: "p1",
    title: "Test Flat",
    area: "Marian Road",
    property_type: "Self-Contained",
    annual_rent_ngn: 1_500_000,
    condition: "",
    security_features: "",
    description: "",
    image_url: "",
    landlord_name: "Mr. Test",
    landlord_phone: "+2348030001111",
    landlord_nin: "12345678901",
    ownership_doc_type: "C of O",
    ownership_doc_file: null,
    founding_50_waiver: true,
    verification_status: "Verified",
    availability_status: "Available",
    last_confirmed_at: "2026-12-15T07:02:00Z",
    unlock_count: 0,
    created_at: "2026-12-01T08:00:00Z",
    ...over,
  };
}

describe("DC NG pricing rules", () => {
  it("charges tenants ₦3,000 per unlock and landlords ₦5,000 for verification", () => {
    expect(TENANT_UNLOCK_FEE_NGN).toBe(3000);
    expect(LANDLORD_VERIFICATION_FEE_NGN).toBe(5000);
  });

  it("shows agent-fee savings as 20% of annual rent", () => {
    expect(agentFeeSavings(1_500_000)).toBe(300_000);
    expect(agentFeeSavings(2_200_000)).toBe(440_000);
  });

  it("formats annual rent in Naira", () => {
    expect(formatRent(1_500_000)).toBe("₦1,500,000 / yr");
  });
});

describe("unlock payment gate", () => {
  it("allows payment only when the listing is Verified and Available", () => {
    expect(canPayToUnlock(property({}))).toBe(true);
  });

  it("never allows payment for a Taken or Paused house", () => {
    expect(canPayToUnlock(property({ availability_status: "Taken" }))).toBe(false);
    expect(canPayToUnlock(property({ availability_status: "Paused" }))).toBe(false);
  });

  it("never allows payment for an unverified listing", () => {
    expect(canPayToUnlock(property({ verification_status: "Pending" }))).toBe(false);
    expect(canPayToUnlock(property({ verification_status: "Rejected" }))).toBe(false);
  });
});

describe("tenant feed", () => {
  const all = [
    property({ id: "a" }),
    property({ id: "b", verification_status: "Pending" }),
    property({ id: "c", verification_status: "Rejected" }),
    property({ id: "d", area: "CICC", annual_rent_ngn: 2_500_000, availability_status: "Taken" }),
  ];

  it("hides Pending and Rejected listings from tenants", () => {
    const ids = filterFeed(all, { area: "All", propertyType: "All Types", maxRent: null }).map(
      (p) => p.id,
    );
    expect(ids).toEqual(["a", "d"]);
  });

  it("filters by area and maximum annual rent", () => {
    expect(
      filterFeed(all, { area: "CICC", propertyType: "All Types", maxRent: null }).map((p) => p.id),
    ).toEqual(["d"]);
    expect(
      filterFeed(all, { area: "All", propertyType: "All Types", maxRent: 2_000_000 }).map(
        (p) => p.id,
      ),
    ).toEqual(["a"]);
  });
});

describe("admin KPIs", () => {
  it("computes revenue as total unlocks × ₦3,000 against a 200-landlord target", () => {
    const k = computeKpis([
      property({ id: "a", unlock_count: 4 }),
      property({ id: "b", landlord_phone: "+2348030002222", unlock_count: 6, availability_status: "Taken" }),
      property({ id: "c", landlord_phone: "+2348030003333", verification_status: "Pending" }),
    ]);
    expect(k.verifiedLandlords).toBe(2);
    expect(k.verifiedLandlordTarget).toBe(200);
    expect(k.activeAvailableHomes).toBe(1);
    expect(k.totalUnlocks).toBe(10);
    expect(k.totalRevenueNgn).toBe(30_000);
  });
});
