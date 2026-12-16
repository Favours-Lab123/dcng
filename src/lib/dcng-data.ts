import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AREAS,
  AVAILABILITY_STATUSES,
  OWNERSHIP_DOC_TYPES,
  PROPERTY_TYPES,
  REPORT_REASONS,
  TENANT_ID_TYPES,
  TENANT_UNLOCK_FEE_NGN,
  type AvailabilityStatus,
  type LandlordProperty,
  type Property,
  type PublicProperty,
  type Report,
} from "./dcng";

export type StoredProperty = Property;
export type StoredReport = Report;

interface AvailabilityLog {
  id: string;
  property_id: string;
  landlord_name: string;
  response: "YES" | "NO";
  responded_at: string;
}

interface UnlockTransaction {
  id: string;
  property_id: string;
  tenant_name: string;
  tenant_id_type: (typeof TENANT_ID_TYPES)[number];
  amount_ngn: number;
  payment_status: "Paid";
  payment_reference: string;
  unlocked_at: string;
}

interface AppState {
  properties: StoredProperty[];
  reports: StoredReport[];
  availability_logs: AvailabilityLog[];
  unlock_transactions: UnlockTransaction[];
}

const STATE_KEY = "dcng_v2_state";
const LEGACY_PROPERTIES_KEY = "dcng_v1_properties";
const LEGACY_REPORTS_KEY = "dcng_v1_reports";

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

const EMPTY_STATE: AppState = {
  properties: SEED_PROPERTIES,
  reports: [],
  availability_logs: [],
  unlock_transactions: [],
};

function parseArray<T>(raw: string | null, label: string): T[] | undefined {
  if (raw === null) return undefined;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Saved ${label} data is invalid. Clear this site's local storage to reset it.`, {
      cause: error,
    });
  }
  if (!Array.isArray(value)) {
    throw new Error(`Saved ${label} data is invalid. Clear this site's local storage to reset it.`);
  }
  return value as T[];
}

function writeState(state: AppState) {
  if (typeof window === "undefined") {
    throw new Error("DC NG data can only be saved in a browser.");
  }
  window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function readState(): AppState {
  if (typeof window === "undefined") return EMPTY_STATE;

  const raw = window.localStorage.getItem(STATE_KEY);
  if (raw !== null) {
    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch (error) {
      throw new Error("Saved DC NG data is invalid. Clear this site's local storage to reset it.", {
        cause: error,
      });
    }
    if (
      typeof value !== "object" ||
      value === null ||
      !Array.isArray((value as AppState).properties) ||
      !Array.isArray((value as AppState).reports) ||
      !Array.isArray((value as AppState).availability_logs) ||
      !Array.isArray((value as AppState).unlock_transactions)
    ) {
      throw new Error("Saved DC NG data is invalid. Clear this site's local storage to reset it.");
    }
    return value as AppState;
  }

  const properties =
    parseArray<StoredProperty>(window.localStorage.getItem(LEGACY_PROPERTIES_KEY), "property") ??
    SEED_PROPERTIES;
  const reports =
    parseArray<StoredReport>(window.localStorage.getItem(LEGACY_REPORTS_KEY), "report") ?? [];
  const migrated: AppState = {
    properties,
    reports,
    availability_logs: [],
    unlock_transactions: [],
  };
  writeState(migrated);
  return migrated;
}

function updateState(update: (state: AppState) => AppState): AppState {
  const next = update(readState());
  writeState(next);
  return next;
}

export const publicPropertiesQuery = queryOptions({
  queryKey: ["properties", "public"],
  queryFn: async (): Promise<PublicProperty[]> =>
    readState().properties
      .filter((p) => p.verification_status === "Verified")
      .map(
        ({
          landlord_name: _landlordName,
          landlord_phone: _landlordPhone,
          landlord_nin: _landlordNin,
          ownership_doc_file: _ownershipDocFile,
          founding_50_waiver: _founding50Waiver,
          ...property
        }) => property,
      ),
});

export const landlordPropertiesQuery = queryOptions({
  queryKey: ["properties", "landlord"],
  queryFn: async (): Promise<LandlordProperty[]> =>
    readState().properties.map(
      ({
        landlord_phone: _landlordPhone,
        landlord_nin: _landlordNin,
        ownership_doc_file: _ownershipDocFile,
        founding_50_waiver: _founding50Waiver,
        ...property
      }) => property,
    ),
});

export const adminQuery = queryOptions({
  queryKey: ["properties", "admin"],
  queryFn: async () => {
    const state = readState();
    return { properties: state.properties, reports: state.reports };
  },
});

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["properties"] });
}

export function useSetAvailability() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: { id: string; status: AvailabilityStatus; prompt?: "YES" | "NO" }) => {
      if (!AVAILABILITY_STATUSES.includes(input.status)) {
        throw new Error("Choose a valid availability status.");
      }
      const state = readState();
      const property = state.properties.find((p) => p.id === input.id);
      if (!property) throw new Error("Listing not found.");
      const respondedAt = new Date().toISOString();
      const status: AvailabilityStatus = input.prompt
        ? input.prompt === "YES"
          ? "Available"
          : "Taken"
        : input.status;
      updateState((current) => ({
        ...current,
        properties: current.properties.map((p) =>
          p.id === input.id
            ? { ...p, availability_status: status, last_confirmed_at: respondedAt }
            : p,
        ),
        ...(input.prompt
          ? {
              availability_logs: [
                {
                  id: crypto.randomUUID(),
                  property_id: property.id,
                  landlord_name: property.landlord_name,
                  response: input.prompt,
                  responded_at: respondedAt,
                },
                ...current.availability_logs,
              ],
            }
          : {}),
      }));
      return { ok: true };
    },
    onSettled: invalidate,
  });
}

export function useSetVerification() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: { id: string; status: "Verified" | "Rejected" }) => {
      const state = readState();
      const property = state.properties.find((p) => p.id === input.id);
      if (!property || property.verification_status !== "Pending") {
        throw new Error("This listing is no longer waiting for review.");
      }
      updateState((current) => ({
        ...current,
        properties: current.properties.map((p) =>
          p.id === input.id ? { ...p, verification_status: input.status } : p,
        ),
      }));
      return { ok: true };
    },
    onSettled: invalidate,
  });
}

export interface NewPropertyInput {
  title: string;
  area: (typeof AREAS)[number];
  property_type: (typeof PROPERTY_TYPES)[number];
  annual_rent_ngn: number;
  condition: string;
  security_features: string;
  description: string;
  image_url?: string;
  photo_data_url?: string;
  landlord_name: string;
  landlord_phone: string;
  landlord_nin: string;
  ownership_doc_type: (typeof OWNERSHIP_DOC_TYPES)[number];
  doc_data_url?: string;
  founding_50_waiver: boolean;
}

export function useCreateProperty() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: NewPropertyInput) => {
      const now = new Date().toISOString();
      const newProperty: StoredProperty = {
        id: crypto.randomUUID(),
        title: input.title,
        area: input.area,
        property_type: input.property_type,
        annual_rent_ngn: input.annual_rent_ngn,
        condition: input.condition,
        security_features: input.security_features,
        description: input.description,
        image_url:
          input.photo_data_url ||
          input.image_url ||
          "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&auto=format&fit=crop",
        landlord_name: input.landlord_name,
        landlord_phone: input.landlord_phone,
        landlord_nin: input.landlord_nin,
        ownership_doc_type: input.ownership_doc_type,
        ownership_doc_file: input.doc_data_url ?? null,
        founding_50_waiver: input.founding_50_waiver,
        verification_status: "Pending",
        availability_status: "Available",
        last_confirmed_at: now,
        unlock_count: 0,
        created_at: now,
      };
      updateState((state) => ({ ...state, properties: [...state.properties, newProperty] }));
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
      reason: (typeof REPORT_REASONS)[number];
      details: string;
    }) => {
      if (!REPORT_REASONS.includes(input.reason)) throw new Error("Choose a valid report reason.");
      const property = readState().properties.find(
        (p) => p.id === input.property_id && p.verification_status === "Verified",
      );
      if (!property) throw new Error("Listing not found.");
      const newReport: StoredReport = {
        id: crypto.randomUUID(),
        property_id: property.id,
        property_title: property.title,
        reason: input.reason,
        details: input.details,
        status: "Open",
        created_at: new Date().toISOString(),
      };
      updateState((state) => ({ ...state, reports: [newReport, ...state.reports] }));
      return { ok: true };
    },
    onSettled: invalidate,
  });
}

export function useResolveReport() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const state = readState();
      if (!state.reports.some((report) => report.id === id)) throw new Error("Report not found.");
      updateState((current) => ({
        ...current,
        reports: current.reports.map((report) =>
          report.id === id ? { ...report, status: "Resolved" as const } : report,
        ),
      }));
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
      idType: (typeof TENANT_ID_TYPES)[number];
      idNumber: string;
      idFile: File | null;
    }): Promise<{ reference: string; contact: OwnerContact }> => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      const target = readState().properties.find((p) => p.id === input.propertyId);
      if (
        !target ||
        target.verification_status !== "Verified" ||
        target.availability_status !== "Available"
      ) {
        throw new PropertyUnavailableError();
      }
      const reference = `DCNG-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
      const unlockedAt = new Date().toISOString();
      updateState((state) => ({
        ...state,
        properties: state.properties.map((p) =>
          p.id === input.propertyId ? { ...p, unlock_count: p.unlock_count + 1 } : p,
        ),
        unlock_transactions: [
          {
            id: crypto.randomUUID(),
            property_id: input.propertyId,
            tenant_name: input.tenantName,
            tenant_id_type: input.idType,
            amount_ngn: TENANT_UNLOCK_FEE_NGN,
            payment_status: "Paid",
            payment_reference: reference,
            unlocked_at: unlockedAt,
          },
          ...state.unlock_transactions,
        ],
      }));
      return { reference, contact: { name: target.landlord_name, phone: target.landlord_phone } };
    },
    onSettled: invalidate,
  });
}

export async function uploadVerificationDoc(
  file: File,
  _kind: "ownership" | "tenant-ids",
): Promise<string> {
  return readFileAsDataUrl(file);
}

export async function uploadPropertyPhoto(file: File): Promise<string> {
  return readFileAsDataUrl(file);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The selected file could not be read."));
    };
    reader.onerror = () => reject(reader.error ?? new Error("The selected file could not be read."));
    reader.readAsDataURL(file);
  });
}
