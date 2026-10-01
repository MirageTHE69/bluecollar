"use client";

import { DOCUMENT_BUCKET } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export type UploadError = "tooBig" | "wrongType" | "failed";

/**
 * Uploads a worker's ID or licence straight from the browser to private
 * storage (server actions are capped at 1 MB), then records it for review.
 * Returns null on success.
 */
export async function uploadWorkerDocument(userId: string, file: File): Promise<UploadError | null> {
  if (file.size > MAX_BYTES) return "tooBig";
  if (!ALLOWED_TYPES.includes(file.type)) return "wrongType";

  const supabase = createClient();
  const extension = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : "bin";
  const path = `${userId}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage.from(DOCUMENT_BUCKET).upload(path, file, {
    contentType: file.type,
  });
  if (uploadError) return "failed";

  const { error } = await supabase
    .from("worker_documents")
    .insert({ worker_id: userId, kind: "id_proof", storage_path: path });
  return error ? "failed" : null;
}
