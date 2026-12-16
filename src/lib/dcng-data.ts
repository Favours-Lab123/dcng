import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import type { AvailabilityStatus } from "./dcng";
import type { NewPropertyInput } from "./dcng.functions";

const PROPS_KEY = "dcng_v1_properties";
const REPORTS_KEY = "dcng_v1_reports";

export interface StoredProperty {
  id: string;
  title: string;
  area: "State Housing" | "Parliamentary Extension" | "CICC" | "Marian Road";
  property_type: "Self-Contained" | "1-Bedroom Flat" | "2-Bedroom Flat" | "3-Bedroom Flat";
  annual_rent_ngn: number;
  condition: string;
  security_features: string;
  description: string;
  image_url: string;
  landlord_name: string;
  landlord_phone: string;
  landlord_nin: string;
  ownership_doc_type: string;
  ownership_doc_file: string | null;
  founding_50_waiver: boolean;
  verification_status: "Verified" | "Pending" | "Rejected";
  availability_status: AvailabilityStatus;
  last_confirmed_at: string;
  unlock_count: number;
  created_at: string;
}

export interface StoredReport {
  id: string;
  property_id: string;
  property_title: string;
  reason: string;
  details: string;
  status: "Open" | "Resolved";
  created_at: string;
}

const now = new Date();
const minsAgo = (m: number) => new Date(now.getTime() - m * 60_000).toISOString();

const SEED_PROPERTIES: StoredProperty[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Modern Self-Contained Room",
    area: "Marian Road",
    property_type: "Self-Contained",
    annual_rent_ngn: 1500000,
    condition: "Newly Renovated",
    security_features: "Fenced & Gated, 24/7 Security Guard, Streetlight",
    description: "Clean self-contained room with modern kitchen cabinets, tiled floors, constant water supply, and easy access to Marian Road.",
    image_url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&auto=format&fit=crop",
    landlord_name: "Mr. Bassey Ekpo",
    landlord_phone: "+2348030001111",
    landlord_nin: "12345678901",
    ownership_doc_type: "Deed of Assignment",
    ownership_doc_file: null,
    founding_50_waiver: true,
    verification_status: "Verified",
    availability_status: "Available",
    last_confirmed_at: minsAgo(45),
    unlock_count: 4,
    created_at: minsAgo(600),
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    title: "Spacious 2-Bedroom Flat (POP & Tiled)",
    area: "State Housing",
    property_type: "2-Bedroom Flat",
    annual_rent_ngn: 2200000,
    condition: "Newly Built",
    security_features: "Estate Gate, Uniformed Guards, CCTV, Interlocked Compound",
    description: "Well-ventilated 2-bedroom flat in a serene State Housing estate. All rooms en-suite with POP ceiling, prepaid meter, and borehole water.",
    image_url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=900&auto=format&fit=crop",
    landlord_name: "Mrs. Ekaette Okon",
    landlord_phone: "+2348030002222",
    landlord_nin: "23456789012",
    ownership_doc_type: "C of O",
    ownership_doc_file: null,
    founding_50_waiver: true,
    verification_status: "Verified",
    availability_status: "Available",
    last_confirmed_at: minsAgo(40),
    unlock_count: 6,
    created_at: minsAgo(550),
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    title: "Executive 1-Bedroom Apartment",
    area: "Parliamentary Extension",
    property_type: "1-Bedroom Flat",
    annual_rent_ngn: 2000000,
    condition: "Well Maintained",
    security_features: "Fenced Compound, Night Guard, Burglary Proof",
    description: "Quiet 1-bedroom apartment along Parliamentary Extension with spacious parlour, dining nook, steady power, and ample parking.",
    image_url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&auto=format&fit=crop",
    landlord_name: "Chief Ita Henshaw",
    landlord_phone: "+2348030003333",
    landlord_nin: "34567890123",
    ownership_doc_type: "Power of Attorney",
    ownership_doc_file: null,
    founding_50_waiver: true,
    verification_status: "Verified",
    availability_status: "Available",
    last_confirmed_at: minsAgo(35),
    unlock_count: 3,
    created_at: minsAgo(500),
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    title: "Newly Built 2-Bedroom Flat",
    area: "CICC",
    property_type: "2-Bedroom Flat",
    annual_rent_ngn: 2500000,
    condition: "Newly Built",
    security_features: "Gated Estate, 24/7 Security, Solar Streetlights",
    description: "Executive 2-bedroom flat minutes from CICC with modern fittings, wardrobes, and clean water.",
    image_url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&auto=format&fit=crop",
    landlord_name: "Engr. Etim Udoh",
    landlord_phone: "+2348030004444",
    landlord_nin: "45678901234",
    ownership_doc_type: "Survey & Building Plan",
    ownership_doc_file: null,
    founding_50_waiver: true,
    verification_status: "Verified",
    availability_status: "Taken",
    last_confirmed_at: minsAgo(50),
    unlock_count: 7,
    created_at: minsAgo(450),
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    title: "Clean Self-Contained Studio",
    area: "Marian Road",
    property_type: "Self-Contained",
    annual_rent_ngn: 1350000,
    condition: "Well Maintained",
    security_features: "Gated Compound, Security Lights, Quiet Street",
    description: "Affordable, neatly tiled self-contained studio off Marian Road. Ideal for young professionals and students.",
    image_url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900&auto=format&fit=crop",
    landlord_name: "Mr. Effiong Archibong",
    landlord_phone: "+2348030005555",
    landlord_nin: "56789012345",
    ownership_doc_type: "Utility Bill + Tenement Rate",
    ownership_doc_file: null,
    founding_50_waiver: true,
    verification_status: "Verified",
    availability_status: "Available",
    last_confirmed_at: minsAgo(30),
    unlock_count: 2,
    created_at: minsAgo(400),
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    title: "3-Bedroom Family Flat",
    area: "Parliamentary Extension",
    property_type: "3-Bedroom Flat",
    annual_rent_ngn: 2800000,
    condition: "Newly Renovated",
    security_features: "Fenced & Gated, 24/7 Security, Interlocked Yard",
    description: "Spacious 3-bedroom family apartment with large kitchen, balcony, prepaid meter, and borehole.",
    image_url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&auto=format&fit=crop",
    landlord_name: "Dr. Nsa Orok",
    landlord_phone: "+2348030006666",
    landlord_nin: "67890123456",
    ownership_doc_type: "Deed of Assignment",
    ownership_doc_file: null,
    founding_50_waiver: true,
    verification_status: "Pending",
    availability_status: "Available",
    last_confirmed_at: minsAgo(20),
    unlock_count: 0,
    created_at: minsAgo(100),
  },
];

function readProperties(): StoredProperty[] {
  if (typeof window === "undefined") return SEED_PROPERTIES;
  try {
    const raw = window.localStorage.getItem(PROPS_KEY);
    if (!raw) {
      window.localStorage.setItem(PROPS_KEY, JSON.stringify(SEED_PROPERTIES));
      return SEED_PROPERTIES;
    }
    return JSON.parse(raw) as StoredProperty[];
  } catch {
    return SEED_PROPERTIES;
  }
}

function writeProperties(items: StoredProperty[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROPS_KEY, JSON.stringify(items));
}

function readReports(): StoredReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(REPORTS_KEY);
    return raw ? (JSON.parse(raw) as StoredReport[]) : [];
  } catch {
    return [];
  }
}

function writeReports(items: StoredReport[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(REPORTS_KEY, JSON.stringify(items));
}

export const publicPropertiesQuery = queryOptions({
  queryKey: ["properties", "public"],
  queryFn: async () => readProperties().filter((p) => p.verification_status === "Verified"),
});

export const landlordPropertiesQuery = queryOptions({
  queryKey: ["properties", "landlord"],
  queryFn: async () => readProperties(),
});

export const adminQuery = queryOptions({
  queryKey: ["properties", "admin"],
  queryFn: async () => ({
    properties: readProperties(),
    reports: readReports(),
  }),
});

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["properties"] });
}

export function useSetAvailability() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: { id: string; status: AvailabilityStatus; prompt?: "YES" | "NO" }) => {
      const status: AvailabilityStatus = input.prompt
        ? input.prompt === "YES"
          ? "Available"
          : "Taken"
        : input.status;
      const items = readProperties().map((p) =>
        p.id === input.id
          ? { ...p, availability_status: status, last_confirmed_at: new Date().toISOString() }
          : p,
      );
      writeProperties(items);
      return { ok: true };
    },
    onSettled: invalidate,
  });
}

export function useSetVerification() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: { id: string; status: "Verified" | "Rejected" }) => {
      const items = readProperties().map((p) =>
        p.id === input.id ? { ...p, verification_status: input.status } : p,
      );
      writeProperties(items);
      return { ok: true };
    },
    onSettled: invalidate,
  });
}

export function useCreateProperty() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: NewPropertyInput) => {
      const items = readProperties();
      const newProp: StoredProperty = {
        id: crypto.randomUUID(),
        title: input.title,
        area: input.area,
        property_type: input.property_type,
        annual_rent_ngn: input.annual_rent_ngn,
        condition: input.condition,
        security_features: input.security_features,
        description: input.description,
        image_url:
          input.image_url ||
          "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&auto=format&fit=crop",
        landlord_name: input.landlord_name,
        landlord_phone: input.landlord_phone,
        landlord_nin: input.landlord_nin,
        ownership_doc_type: input.ownership_doc_type,
        ownership_doc_file: input.doc_path ?? null,
        founding_50_waiver: input.founding_50_waiver,
        verification_status: "Pending",
        availability_status: "Available",
        last_confirmed_at: new Date().toISOString(),
        unlock_count: 0,
        created_at: new Date().toISOString(),
      };
      writeProperties([...items, newProp]);
      return { ok: true };
    },
    onSettled: invalidate,
  });
}

export function useCreateReport() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: {
      property_id: string;
      reason: (typeof import("./dcng").REPORT_REASONS)[number];
      details: string;
    }) => {
      const prop = readProperties().find((p) => p.id === input.property_id);
      const reports = readReports();
      const newReport: StoredReport = {
        id: crypto.randomUUID(),
        property_id: input.property_id,
        property_title: prop?.title ?? "Listed Property",
        reason: input.reason,
        details: input.details,
        status: "Open",
        created_at: new Date().toISOString(),
      };
      writeReports([newReport, ...reports]);
      return { ok: true };
    },
    onSettled: invalidate,
  });
}

export function useResolveReport() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const reports = readReports().map((r) =>
        r.id === id ? { ...r, status: "Resolved" as const } : r,
      );
      writeReports(reports);
      return { ok: true };
    },
    onSettled: invalidate,
  });
}

export class PropertyUnavailableError extends Error {}

export interface OwnerContact {
  name: string;
  phone: string;
}

export function useUnlockProperty() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: {
      propertyId: string;
      tenantName: string;
      idType: (typeof import("./dcng").TENANT_ID_TYPES)[number];
      idNumber: string;
      idFile: File | null;
    }): Promise<{ reference: string; contact: OwnerContact }> => {
      await new Promise((r) => setTimeout(r, 700));
      const items = readProperties();
      const target = items.find((p) => p.id === input.propertyId);
      if (!target || target.verification_status !== "Verified" || target.availability_status !== "Available") {
        throw new PropertyUnavailableError();
      }
      const updated = items.map((p) =>
        p.id === input.propertyId ? { ...p, unlock_count: p.unlock_count + 1 } : p,
      );
      writeProperties(updated);
      return {
        reference: `DCNG-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        contact: { name: target.landlord_name, phone: target.landlord_phone },
      };
    },
    onSettled: invalidate,
  });
}

export async function uploadVerificationDoc(
  file: File,
  kind: "ownership" | "tenant-ids",
): Promise<string> {
  return `${kind}/${crypto.randomUUID()}.${file.name.split(".").pop() || "pdf"}`;
}

export async function uploadPropertyPhoto(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}
