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

export async function setEmployerStatus(_prev: AdminState, form: FormData): Promise<AdminState> {
  const { supabase } = await adminClient();
  const id = field(form, "employer_id");
  const status = field(form, "status");
  if (!UUID.test(id) || !REVIEW_VALUES.includes(status)) return { error: "Choose a valid account and status." };

  const { data, error } = await supabase.from("employers").update({ status }).eq("id", id).select("id").maybeSingle();
  if (error || !data) return { error: "The review could not be saved. Refresh the page and try again." };
  revalidatePath("/admin", "layout");
  revalidatePath("/e", "layout");
  return { ok: true };
}

// ───────────── Payments ─────────────
export type AdminState = { error?: string; ok?: boolean };

const PAYMENT_ERRORS: Record<string, string> = {
  ALREADY_REVIEWED: "This payment has already been reviewed.",
  CLAIM_NOT_FOUND: "This payment claim could not be found.",
  REASON_REQUIRED: "Give a reason so the employer knows what to fix.",
  UTR_IN_USE: "This reference number is already recorded against a payment.",
  UTR_REQUIRED: "Enter the UTR / reference number.",
};
const paymentError = (message: string) =>
  PAYMENT_ERRORS[Object.keys(PAYMENT_ERRORS).find((c) => message.includes(c)) ?? ""] ?? "That did not go through. Nothing was changed.";

/** Confirms the money arrived and credits the employer's wallet, once. */
export async function approveClaim(_prev: AdminState, form: FormData): Promise<AdminState> {
  const { supabase } = await adminClient();
  const id = field(form, "claim_id");
  if (!UUID.test(id)) return { error: PAYMENT_ERRORS.CLAIM_NOT_FOUND };

  const { error } = await supabase.rpc("approve_payment_claim", { p_claim: id });
  revalidatePath("/admin", "layout");
  return error ? { error: paymentError(error.message) } : { ok: true };
}

export async function rejectClaim(_prev: AdminState, form: FormData): Promise<AdminState> {
  const { supabase } = await adminClient();
  const id = field(form, "claim_id");
  if (!UUID.test(id)) return { error: PAYMENT_ERRORS.CLAIM_NOT_FOUND };

  const { error } = await supabase.rpc("reject_payment_claim", { p_claim: id, p_reason: field(form, "reason") });
  revalidatePath("/admin", "layout");
  return error ? { error: paymentError(error.message) } : { ok: true };
}

/** For a payment seen in the bank statement that the employer never submitted. */
export async function recordPayment(_prev: AdminState, form: FormData): Promise<AdminState> {
  const { supabase } = await adminClient();
  const employer = field(form, "employer_id");
  const rupees = /^\d+$/.test(field(form, "amount")) ? parseInt(field(form, "amount"), 10) : 0;
  const method = field(form, "method");
  const paidOn = field(form, "paid_on");

  if (!UUID.test(employer)) return { error: "Pick the employer." };
  if (rupees < 1 || rupees > 5000000) return { error: "Enter the amount received, in whole rupees." };
  if (!["upi", "bank_transfer", "other"].includes(method)) return { error: "Pick how it was paid." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paidOn) || paidOn > new Date().toISOString().slice(0, 10)) return { error: "Enter the date it was paid." };

  const { error } = await supabase.rpc("record_payment", {
    p_employer: employer,
    p_amount_paise: rupees * 100,
    p_method: method,
    p_utr: field(form, "utr"),
    p_paid_on: paidOn,
  });
  revalidatePath("/admin", "layout");
  return error ? { error: paymentError(error.message) } : { ok: true };
}

// ───────────── Settings ─────────────
const SKILL_LEVELS = ["unskilled", "semi_skilled", "skilled", "operator", "mixed"];

/** UPI and bank details shown on every employer's "Add money" screen. */
export async function savePaymentDetails(_prev: AdminState, form: FormData): Promise<AdminState> {
  const { supabase } = await adminClient();
  const value = {
    upi_id: field(form, "upi_id"),
    payee_name: field(form, "payee_name"),
    bank_name: field(form, "bank_name"),
    account_number: field(form, "account_number"),
    ifsc: field(form, "ifsc").toUpperCase(),
  };
  if (value.upi_id && !/^[\w.\-]+@[\w.\-]+$/.test(value.upi_id)) return { error: "The UPI ID should look like name@bank." };
  if (value.ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(value.ifsc)) return { error: "The IFSC should be 11 characters, like HDFC0001234." };

  const { error } = await supabase.from("platform_settings").update({ value }).eq("key", "payment_details");
  revalidatePath("/", "layout");
  return error ? { error: "The details could not be saved." } : { ok: true };
}

/** Fees per skill level, entered in whole rupees and exclusive of GST. */
export async function savePricing(_prev: AdminState, form: FormData): Promise<AdminState> {
  const { supabase } = await adminClient();
  const rows = [];
  for (const level of SKILL_LEVELS) {
    const read = (name: string) => (/^\d+$/.test(field(form, `${level}.${name}`)) ? parseInt(field(form, `${level}.${name}`), 10) : NaN);
    const [unlock, success, monthly] = [read("unlock"), read("success"), read("monthly")];
    if ([unlock, success, monthly].some((n) => Number.isNaN(n) || n > 1000000)) {
      return { error: "Every fee must be a whole rupee amount." };
    }
    rows.push({ level, unlock_paise: unlock * 100, success_fee_paise: success * 100, monthly_fee_paise: monthly * 100 });
  }

  for (const { level, ...fees } of rows) {
    const { error } = await supabase.from("pricing_rules").update(fees).eq("skill_level", level);
    if (error) return { error: "The prices could not be saved." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
