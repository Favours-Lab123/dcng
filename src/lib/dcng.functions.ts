// Server-side operations for DC NG. The browser has no direct database or storage access:
// every read and write goes through one of these narrow, validated functions.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  AREAS,
  AVAILABILITY_STATUSES,
  OWNERSHIP_DOC_TYPES,
  PROPERTY_TYPES,
  REPORT_REASONS,
  TENANT_ID_TYPES,
} from "./dcng";

// What tenants may see: no landlord name, phone, NIN or document reference.
const PUBLIC_COLUMNS =
  "id,title,area,property_type,annual_rent_ngn,condition,security_features,description,image_url,ownership_doc_type,verification_status,availability_status,last_confirmed_at,unlock_count,created_at" as const;
// Landlord dashboard: adds the landlord's name only.
const LANDLORD_COLUMNS =
  "id,title,area,property_type,annual_rent_ngn,condition,security_features,description,image_url,ownership_doc_type,verification_status,availability_status,last_confirmed_at,unlock_count,created_at,landlord_name" as const;

const PHOTO_PATH = /^[0-9a-f-]{36}\.jpg$/;
const DOC_PATH = /^(ownership|tenant-ids)\/[0-9a-f-]{36}\.(pdf|jpg|png|webp)$/;

async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

function fail(context: string, error: { message: string }): never {
  console.error(`[dcng] ${context}: ${error.message}`);
  throw new Error("Something went wrong. Please try again.");
}

const id = z.string().uuid();

export const listPublicProperties = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  const { data, error } = await supabase
    .from("properties")
    .select(PUBLIC_COLUMNS)
    .eq("verification_status", "Verified")
    .order("created_at", { ascending: true });
  if (error) fail("listPublicProperties", error);
  return data;
});

export const listLandlordProperties = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  const { data, error } = await supabase
    .from("properties")
    .select(LANDLORD_COLUMNS)
    .order("created_at", { ascending: true });
  if (error) fail("listLandlordProperties", error);
  return data;
});

export const getAdminData = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  const [properties, reports] = await Promise.all([
    supabase.from("properties").select("*").order("created_at", { ascending: true }),
    supabase.from("reports").select("*").order("created_at", { ascending: false }),
  ]);
  if (properties.error) fail("getAdminData.properties", properties.error);
  if (reports.error) fail("getAdminData.reports", reports.error);
  return { properties: properties.data, reports: reports.data };
});

/** Only the availability status (and its timestamp) can change here. A YES/NO prompt answer is logged. */
export const setAvailability = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        id,
        status: z.enum(AVAILABILITY_STATUSES),
        prompt: z.enum(["YES", "NO"]).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const supabase = await db();
    const status = data.prompt ? (data.prompt === "YES" ? "Available" : "Taken") : data.status;
    const { data: row, error } = await supabase
      .from("properties")
      .update({ availability_status: status, last_confirmed_at: new Date().toISOString() })
      .eq("id", data.id)
      .select("id,landlord_name")
      .maybeSingle();
    if (error) fail("setAvailability", error);
    if (!row) throw new Error("Listing not found.");
    if (data.prompt) {
      const { error: logError } = await supabase.from("availability_logs").insert({
        property_id: row.id,
        landlord_name: row.landlord_name,
        response: data.prompt,
      });
      if (logError) fail("setAvailability.log", logError);
    }
    return { ok: true };
  });

/** Approve or reject a listing that is waiting in the queue. */
export const setVerification = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ id, status: z.enum(["Verified", "Rejected"]) }).parse(data))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { data: row, error } = await supabase
      .from("properties")
      .update({ verification_status: data.status })
      .eq("id", data.id)
      .eq("verification_status", "Pending")
      .select("id")
      .maybeSingle();
    if (error) fail("setVerification", error);
    if (!row) throw new Error("This listing is no longer waiting for review.");
    return { ok: true };
  });

const newProperty = z.object({
  title: z.string().trim().min(5).max(80),
  area: z.enum(AREAS),
  property_type: z.enum(PROPERTY_TYPES),
  annual_rent_ngn: z.number().int().min(100_000).max(50_000_000),
  condition: z.string().trim().min(3).max(60),
  security_features: z.string().trim().min(3).max(160),
  description: z.string().trim().min(20).max(600),
  photo_path: z.string().regex(PHOTO_PATH).optional(),
  image_url: z.string().trim().max(500).regex(/^https:\/\/\S+$/).optional(),
  landlord_name: z.string().trim().min(5).max(80),
  landlord_phone: z.string().regex(/^\+234\d{10}$/),
  landlord_nin: z.string().regex(/^\d{11}$/),
  ownership_doc_type: z.enum(OWNERSHIP_DOC_TYPES),
  doc_path: z.string().regex(DOC_PATH).optional(),
  founding_50_waiver: z.boolean(),
});
export type NewPropertyInput = z.input<typeof newProperty>;

/** A new listing always starts Pending with zero unlocks; it reaches tenants only after Admin approval. */
export const createProperty = createServerFn({ method: "POST" })
  .inputValidator((data) => newProperty.parse(data))
  .handler(async ({ data }) => {
    const supabase = await db();
    let image_url = data.image_url ?? "";
    if (data.photo_path) {
      const tenYears = 60 * 60 * 24 * 365 * 10;
      const { data: signed, error } = await supabase.storage
        .from("property-photos")
        .createSignedUrl(data.photo_path, tenYears);
      if (error) throw new Error("We could not find the uploaded photo. Please upload it again.");
      // Browser-facing links must use the public backend address, not the server-side one.
      const publicBase = String(import.meta.env["VITE_SUPABASE_URL"] ?? "").replace(/\/+$/, "");
      const u = new URL(signed.signedUrl);
      image_url = publicBase ? `${publicBase}${u.pathname}${u.search}` : signed.signedUrl;
    }
    const { error } = await supabase.from("properties").insert({
      title: data.title,
      area: data.area,
      property_type: data.property_type,
      annual_rent_ngn: data.annual_rent_ngn,
      condition: data.condition,
      security_features: data.security_features,
      description: data.description,
      image_url,
      landlord_name: data.landlord_name,
      landlord_phone: data.landlord_phone,
      landlord_nin: data.landlord_nin,
      ownership_doc_type: data.ownership_doc_type,
      ownership_doc_file: data.doc_path ?? null,
      founding_50_waiver: data.founding_50_waiver,
      verification_status: "Pending",
      availability_status: "Available",
      unlock_count: 0,
    });
    if (error) fail("createProperty", error);
    return { ok: true };
  });

export const createReport = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        property_id: id,
        reason: z.enum(REPORT_REASONS),
        details: z.string().trim().max(500),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const supabase = await db();
    const { data: property, error: findError } = await supabase
      .from("properties")
      .select("id,title")
      .eq("id", data.property_id)
      .eq("verification_status", "Verified")
      .maybeSingle();
    if (findError) fail("createReport.find", findError);
    if (!property) throw new Error("Listing not found.");
    const { error } = await supabase.from("reports").insert({
      property_id: property.id,
      property_title: property.title,
      reason: data.reason,
      details: data.details,
      status: "Open",
    });
    if (error) fail("createReport", error);
    return { ok: true };
  });

export const resolveReport = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ id }).parse(data))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { error } = await supabase.from("reports").update({ status: "Resolved" }).eq("id", data.id);
    if (error) fail("resolveReport", error);
    return { ok: true };
  });

/**
 * Simulated ₦3,000 payment. The database refuses unless the house is Verified and Available.
 * The landlord's contact is only ever returned from here, after the unlock is recorded.
 */
export const unlockProperty = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        property_id: id,
        tenant_name: z.string().trim().min(5).max(80),
        id_type: z.enum(TENANT_ID_TYPES),
        id_number: z.string().trim().regex(/^[A-Za-z0-9 ]{6,20}$/),
        id_file_path: z.string().regex(DOC_PATH).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    if (data.id_type === "NIN" && !/^\d{11}$/.test(data.id_number))
      throw new Error("NIN must be exactly 11 digits.");
    const supabase = await db();
    const { data: reference, error } = await supabase.rpc("unlock_property", {
      p_property_id: data.property_id,
      p_tenant_name: data.tenant_name,
      p_tenant_id_type: data.id_type,
      p_tenant_id_number: data.id_number,
      ...(data.id_file_path ? { p_tenant_id_file: data.id_file_path } : {}),
    });
    if (error) {
      if (error.message.includes("PROPERTY_UNAVAILABLE")) return { ok: false as const };
      fail("unlockProperty", error);
    }
    const { data: owner, error: ownerError } = await supabase
      .from("properties")
      .select("landlord_name,landlord_phone")
      .eq("id", data.property_id)
      .single();
    if (ownerError) fail("unlockProperty.owner", ownerError);
    return {
      ok: true as const,
      reference,
      landlord_name: owner.landlord_name,
      landlord_phone: owner.landlord_phone,
    };
  });

/** Hands out a one-time upload slot. The file name is chosen here, so nothing can be overwritten. */
export const createUploadTarget = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .discriminatedUnion("kind", [
        z.object({ kind: z.literal("photo") }),
        z.object({
          kind: z.enum(["ownership", "tenant-ids"]),
          extension: z.enum(["pdf", "jpg", "png", "webp"]),
        }),
      ])
      .parse(data),
  )
  .handler(async ({ data }) => {
    const supabase = await db();
    const bucket = data.kind === "photo" ? "property-photos" : "verification-docs";
    const path =
      data.kind === "photo"
        ? `${crypto.randomUUID()}.jpg`
        : `${data.kind}/${crypto.randomUUID()}.${data.extension}`;
    const { data: target, error } = await supabase.storage.from(bucket).createSignedUploadUrl(path);
    if (error) fail("createUploadTarget", error);
    return { bucket, path, token: target.token };
  });
