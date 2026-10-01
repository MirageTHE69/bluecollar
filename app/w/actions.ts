"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { field, isUuid } from "@/lib/validation";

/** Applies to an open job. The database only allows this for verified workers. */
export async function applyToJob(form: FormData) {
  const worker = await requireRole("worker");
  const jobId = field(form, "job_id");
  if (!isUuid(jobId)) return;

  const supabase = await createClient();
  await supabase.from("applications").insert({ job_id: jobId, worker_id: worker.id });
  revalidatePath("/w", "layout");
}

export async function withdrawApplication(form: FormData) {
  await requireRole("worker");
  const id = field(form, "application_id");
  if (!isUuid(id)) return;

  const supabase = await createClient();
  await supabase.from("applications").update({ status: "withdrawn" }).eq("id", id);
  revalidatePath("/w", "layout");
}
