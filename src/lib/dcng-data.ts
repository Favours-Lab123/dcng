// All reads and writes to the backend go through this module.
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { TablesInsert } from "@/integrations/supabase/types";
import type { AvailabilityStatus, Property, Report } from "./dcng";

export const propertiesQuery = queryOptions({
  queryKey: ["properties"],
  queryFn: async (): Promise<Property[]> => {
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return data;
  },
});

export const reportsQuery = queryOptions({
  queryKey: ["reports"],
  queryFn: async (): Promise<Report[]> => {
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  },
});

function useInvalidate() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ["properties"] }),
      qc.invalidateQueries({ queryKey: ["reports"] }),
    ]);
}

/** Change availability. Pass `prompt` when it is the landlord's daily YES/NO answer, so it is logged. */
export function useSetAvailability() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: {
      property: Pick<Property, "id" | "landlord_name">;
      status: AvailabilityStatus;
      prompt?: "YES" | "NO";
    }) => {
      const { error } = await supabase
        .from("properties")
        .update({ availability_status: input.status, last_confirmed_at: new Date().toISOString() })
        .eq("id", input.property.id);
      if (error) throw new Error(error.message);
      if (input.prompt) {
        const { error: logError } = await supabase.from("availability_logs").insert({
          property_id: input.property.id,
          landlord_name: input.property.landlord_name,
          response: input.prompt,
        });
        if (logError) throw new Error(logError.message);
      }
    },
    onSettled: invalidate,
  });
}

export function useSetVerification() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: { id: string; status: "Verified" | "Rejected" }) => {
      const { error } = await supabase
        .from("properties")
        .update({ verification_status: input.status })
        .eq("id", input.id);
      if (error) throw new Error(error.message);
    },
    onSettled: invalidate,
  });
}

export type NewProperty = Omit<
  TablesInsert<"properties">,
  "id" | "verification_status" | "availability_status" | "unlock_count" | "created_at" | "last_confirmed_at"
>;

export function useCreateProperty() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: NewProperty) => {
      const { error } = await supabase.from("properties").insert({
        ...input,
        verification_status: "Pending",
        availability_status: "Available",
      });
      if (error) throw new Error(error.message);
    },
    onSettled: invalidate,
  });
}

export function useCreateReport() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: {
      property: Pick<Property, "id" | "title">;
      reason: string;
      details: string;
    }) => {
      const { error } = await supabase.from("reports").insert({
        property_id: input.property.id,
        property_title: input.property.title,
        reason: input.reason,
        details: input.details,
        status: "Open",
      });
      if (error) throw new Error(error.message);
    },
    onSettled: invalidate,
  });
}

export function useResolveReport() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("reports").update({ status: "Resolved" }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSettled: invalidate,
  });
}

export class PropertyUnavailableError extends Error {}

/** Simulated Paystack payment. The backend refuses unless the house is Verified and Available. */
export function useUnlockProperty() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: {
      propertyId: string;
      tenantName: string;
      idType: string;
      idNumber: string;
      idFile: File | null;
    }): Promise<string> => {
      // Stand-in for the payment provider round trip.
      await new Promise((r) => setTimeout(r, 900));
      let idFilePath: string | null = null;
      if (input.idFile) idFilePath = await uploadVerificationDoc(input.idFile, "tenant-ids");
      const { data, error } = await supabase.rpc("unlock_property", {
        p_property_id: input.propertyId,
        p_tenant_name: input.tenantName,
        p_tenant_id_type: input.idType,
        p_tenant_id_number: input.idNumber,
        ...(idFilePath ? { p_tenant_id_file: idFilePath } : {}),
      });
      if (error) {
        if (error.message.includes("PROPERTY_UNAVAILABLE")) throw new PropertyUnavailableError();
        throw new Error(error.message);
      }
      return data;
    },
    onSettled: invalidate,
  });
}

function safeName(file: File): string {
  const clean = file.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(-60);
  return `${crypto.randomUUID()}-${clean}`;
}

/** Private upload (ownership documents, tenant IDs). Returns the stored file reference. */
export async function uploadVerificationDoc(file: File, folder: string): Promise<string> {
  const path = `${folder}/${safeName(file)}`;
  const { error } = await supabase.storage.from("verification-docs").upload(path, file);
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}

/** Uploads a property photo (downscaled for mobile data) and returns a URL to display it. */
export async function uploadPropertyPhoto(file: File): Promise<string> {
  const blob = await downscale(file, 1280);
  const path = `${crypto.randomUUID()}.jpg`;
  const bucket = supabase.storage.from("property-photos");
  const { error } = await bucket.upload(path, blob, { contentType: "image/jpeg" });
  if (error) throw new Error(`Photo upload failed: ${error.message}`);
  const tenYears = 60 * 60 * 24 * 365 * 10;
  const { data, error: urlError } = await bucket.createSignedUrl(path, tenYears);
  if (urlError) throw new Error(`Photo upload failed: ${urlError.message}`);
  return data.signedUrl;
}

async function downscale(file: File, maxSide: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read that image"))), "image/jpeg", 0.78),
  );
}
