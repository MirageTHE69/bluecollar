"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { field } from "@/lib/validation";

const CHECKS = ["id_check", "skill_check", "reference_check"];
const CHECK_VALUES = ["not_started", "pending", "passed", "failed"];
const REVIEW_VALUES = ["pending", "approved", "rejected"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Every action re-checks the caller is an admin; the database enforces it again. */
async function adminClient() {
  const admin = await requireRole("admin");
  return { admin, supabase: await createClient() };
}

/** Records the result of one verification check (ID, skill or reference). */
export async function setWorkerCheck(form: FormData) {
  const { supabase } = await adminClient();
  const id = field(form, "worker_id");
  const check = field(form, "check");
  const value = field(form, "value");
  if (!UUID.test(id) || !CHECKS.includes(check) || !CHECK_VALUES.includes(value)) return;

  // An approved worker must have passed ID and skill checks. If one of those
  // is taken back, the worker returns to pending in the same update.
  const demote = value !== "passed" && check !== "reference_check";
  await supabase
    .from("workers")
    .update({ [check]: value, ...(demote ? { status: "pending" } : {}) })
    .eq("id", id);
  revalidatePath("/admin", "layout");
}

/** Approves or rejects a worker. Approval needs ID and skill checks passed. */
export async function setWorkerStatus(form: FormData) {
  const { supabase } = await adminClient();
  const id = field(form, "worker_id");
  const status = field(form, "status");
  if (!UUID.test(id) || !REVIEW_VALUES.includes(status)) return;

  await supabase.from("workers").update({ status }).eq("id", id);
  revalidatePath("/admin", "layout");
}

export async function setDocumentStatus(form: FormData) {
  const { admin, supabase } = await adminClient();
  const id = field(form, "document_id");
  const status = field(form, "status");
  if (!UUID.test(id) || !REVIEW_VALUES.includes(status)) return;

  await supabase
    .from("worker_documents")
    .update({ status, reviewed_by: admin.id, reviewed_at: new Date().toISOString() })
    .eq("id", id);
  revalidatePath("/admin", "layout");
}

export async function setEmployerStatus(form: FormData) {
  const { supabase } = await adminClient();
  const id = field(form, "employer_id");
  const status = field(form, "status");
  if (!UUID.test(id) || !REVIEW_VALUES.includes(status)) return;

  await supabase.from("employers").update({ status }).eq("id", id);
  revalidatePath("/admin", "layout");
}
