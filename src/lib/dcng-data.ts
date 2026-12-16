// All reads and writes go through the server functions in dcng.functions.ts.
// The only direct backend call left in the browser is sending a file to a one-time upload slot.
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { AvailabilityStatus } from "./dcng";
import {
  createProperty,
  createReport,
  createUploadTarget,
  getAdminData,
  listLandlordProperties,
  listPublicProperties,
  resolveReport,
  setAvailability,
  setVerification,
  unlockProperty,
  type NewPropertyInput,
} from "./dcng.functions";

/** Tenant feed: Verified listings only, without any landlord contact or ID details. */
export const publicPropertiesQuery = queryOptions({
  queryKey: ["properties", "public"],
  queryFn: () => listPublicProperties(),
});

export const landlordPropertiesQuery = queryOptions({
  queryKey: ["properties", "landlord"],
  queryFn: () => listLandlordProperties(),
});

export const adminQuery = queryOptions({
  queryKey: ["properties", "admin"],
  queryFn: () => getAdminData(),
});

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["properties"] });
}

/** Change availability. Pass `prompt` when it is the landlord's daily YES/NO answer, so it is logged. */
export function useSetAvailability() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: { id: string; status: AvailabilityStatus; prompt?: "YES" | "NO" }) =>
      setAvailability({ data: input }),
    onSettled: invalidate,
  });
}

export function useSetVerification() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: { id: string; status: "Verified" | "Rejected" }) =>
      setVerification({ data: input }),
    onSettled: invalidate,
  });
}

export function useCreateProperty() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: NewPropertyInput) => createProperty({ data: input }),
    onSettled: invalidate,
  });
}

export function useCreateReport() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: {
      property_id: string;
      reason: (typeof import("./dcng").REPORT_REASONS)[number];
      details: string;
    }) => createReport({ data: input }),
    onSettled: invalidate,
  });
}

export function useResolveReport() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => resolveReport({ data: { id } }),
    onSettled: invalidate,
  });
}

export class PropertyUnavailableError extends Error {}

export interface OwnerContact {
  name: string;
  phone: string;
}

/** Simulated Paystack payment. The backend refuses unless the house is Verified and Available. */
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
      // Stand-in for the payment provider round trip.
      await new Promise((r) => setTimeout(r, 900));
      const idFilePath = input.idFile
        ? await uploadVerificationDoc(input.idFile, "tenant-ids")
        : undefined;
      const result = await unlockProperty({
        data: {
          property_id: input.propertyId,
          tenant_name: input.tenantName,
          id_type: input.idType,
          id_number: input.idNumber,
          ...(idFilePath ? { id_file_path: idFilePath } : {}),
        },
      });
      if (!result.ok) throw new PropertyUnavailableError();
      return {
        reference: result.reference,
        contact: { name: result.landlord_name, phone: result.landlord_phone },
      };
    },
    onSettled: invalidate,
  });
}

const DOC_TYPES: Record<string, "pdf" | "jpg" | "png" | "webp"> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Private upload (ownership documents, tenant IDs). Returns the stored file reference. */
export async function uploadVerificationDoc(
  file: File,
  kind: "ownership" | "tenant-ids",
): Promise<string> {
  const extension = DOC_TYPES[file.type];
  if (!extension) throw new Error("Please upload a PDF, JPG, PNG or WebP file.");
  if (file.size > 10 * 1024 * 1024) throw new Error("That file is larger than 10MB.");
  const target = await createUploadTarget({ data: { kind, extension } });
  const { error } = await supabase.storage
    .from(target.bucket)
    .uploadToSignedUrl(target.path, target.token, file, { contentType: file.type });
  if (error) throw new Error("Upload failed. Please try again.");
  return target.path;
}

/** Uploads a property photo (downscaled for mobile data) and returns its stored reference. */
export async function uploadPropertyPhoto(file: File): Promise<string> {
  const blob = await downscale(file, 1280);
  const target = await createUploadTarget({ data: { kind: "photo" } });
  const { error } = await supabase.storage
    .from(target.bucket)
    .uploadToSignedUrl(target.path, target.token, blob, { contentType: "image/jpeg" });
  if (error) throw new Error("Photo upload failed. Please try again.");
  return target.path;
}

async function downscale(file: File, maxSide: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not read that image"))),
      "image/jpeg",
      0.78,
    ),
  );
}
