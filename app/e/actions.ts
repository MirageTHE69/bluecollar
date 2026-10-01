"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { field, isUuid } from "@/lib/validation";

export type ActionState = { error?: string; ok?: boolean; fields?: Record<string, string> };

const URGENCY = ["immediate", "this_week", "flexible"];
const JOB_STATUS = ["open", "paused", "closed"];
const METHODS = ["upi", "bank_transfer", "other"];
const MIN_TOPUP_RUPEES = 100;
const MAX_TOPUP_RUPEES = 500000;

/** Whole number from a form field, or null when empty / not a number. */
function int(form: FormData, name: string): number | null {
  const raw = field(form, name);
  if (raw === "" || !/^\d+$/.test(raw)) return null;
  return parseInt(raw, 10);
}

export async function createJob(_prev: ActionState, form: FormData): Promise<ActionState> {
  const employer = await requireRole("employer");
  const fields = {
    quantity: field(form, "quantity"),
    duration_months: field(form, "duration_months"),
    wage_min: field(form, "wage_min"),
    wage_max: field(form, "wage_max"),
    description: field(form, "description"),
  };
  const fail = (error: string): ActionState => ({ error, fields });

  const roleId = int(form, "role");
  const quantity = int(form, "quantity");
  const duration = int(form, "duration_months");
  const wageMin = int(form, "wage_min");
  const wageMax = int(form, "wage_max");
  const urgency = field(form, "urgency") || "flexible";
  const city = field(form, "city");

  if (!roleId) return fail("Pick the role you are hiring for.");
  if (!quantity || quantity < 1 || quantity > 500) return fail("Enter how many people you need (1 to 500).");
  if (fields.duration_months && (!duration || duration < 1 || duration > 60)) return fail("Duration must be 1 to 60 months.");
  if (!URGENCY.includes(urgency)) return fail("Pick how soon you need them.");
  if (!city) return fail("Pick the city.");
  if ((fields.wage_min && wageMin === null) || (fields.wage_max && wageMax === null)) return fail("Wages must be whole rupee amounts.");
  if (wageMin !== null && wageMax !== null && wageMax < wageMin) return fail("The highest wage cannot be lower than the lowest.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("jobs")
    .insert({
      employer_id: employer.id,
      role_id: roleId,
      quantity,
      duration_months: duration,
      urgency,
      city,
      wage_min: wageMin,
      wage_max: wageMax ?? wageMin,
      description: fields.description.slice(0, 2000) || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    // 42501: the row-level rule that only approved employers may post.
    return fail(error?.code === "42501" ? "Your account must be approved before you can post a job." : "The job could not be saved. Please try again.");
  }
  revalidatePath("/e", "layout");
  redirect(`/e/jobs/${data.id}`);
}

export async function setJobStatus(form: FormData) {
  await requireRole("employer");
  const id = field(form, "job_id");
  const status = field(form, "status");
  if (!isUuid(id) || !JOB_STATUS.includes(status)) return;

  const supabase = await createClient();
  await supabase.from("jobs").update({ status }).eq("id", id);
  revalidatePath("/e", "layout");
}

export async function rejectApplication(form: FormData) {
  await requireRole("employer");
  const id = field(form, "application_id");
  if (!isUuid(id)) return;

  const supabase = await createClient();
  await supabase.from("applications").update({ status: "rejected" }).eq("id", id);
  revalidatePath("/e", "layout");
}

const UNLOCK_ERRORS: Record<string, string> = {
  INSUFFICIENT_BALANCE: "Your wallet balance is too low for this unlock. Add money to continue.",
  EMPLOYER_NOT_APPROVED: "Your account must be approved before you can unlock contacts.",
  CANDIDATE_NOT_AVAILABLE: "This candidate is no longer available.",
  NOT_YOUR_APPLICATION: "This candidate could not be found.",
};

/** Charges the wallet and reveals the candidate's name and phone. Charged once per worker. */
export async function unlockCandidate(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireRole("employer");
  const id = field(form, "application_id");
  if (!isUuid(id)) return { error: UNLOCK_ERRORS.NOT_YOUR_APPLICATION };

  const supabase = await createClient();
  const { error } = await supabase.rpc("unlock_candidate", { p_application: id });
  if (error) {
    const code = Object.keys(UNLOCK_ERRORS).find((c) => error.message.includes(c));
    return { error: code ? UNLOCK_ERRORS[code] : "The unlock did not go through. You have not been charged." };
  }
  revalidatePath("/e", "layout");
  return { ok: true };
}

/** Tells us about a UPI / bank payment. The wallet is credited once an admin confirms it. */
export async function submitPaymentClaim(_prev: ActionState, form: FormData): Promise<ActionState> {
  const employer = await requireRole("employer");
  const fields = { amount: field(form, "amount"), utr: field(form, "utr"), paid_on: field(form, "paid_on"), method: field(form, "method") };
  const fail = (error: string): ActionState => ({ error, fields });

  const rupees = int(form, "amount");
  const screenshot = field(form, "screenshot_path");
  const today = new Date().toISOString().slice(0, 10);

  if (!rupees || rupees < MIN_TOPUP_RUPEES || rupees > MAX_TOPUP_RUPEES) {
    return fail(`Enter the amount you paid, in whole rupees (₹${MIN_TOPUP_RUPEES} to ₹${MAX_TOPUP_RUPEES.toLocaleString("en-IN")}).`);
  }
  if (!METHODS.includes(fields.method)) return fail("Pick how you paid.");
  if (fields.utr.length < 6 || fields.utr.length > 40) return fail("Enter the UTR / reference number from your payment app or bank.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.paid_on) || fields.paid_on > today) return fail("Enter the date you paid. It cannot be in the future.");
  if (screenshot && !screenshot.startsWith(`${employer.id}/`)) return fail("The screenshot could not be attached. Please try again.");

  const supabase = await createClient();
  const { error } = await supabase.from("payment_claims").insert({
    employer_id: employer.id,
    submitted_by: employer.id,
    amount_paise: rupees * 100,
    method: fields.method,
    utr: fields.utr,
    paid_on: fields.paid_on,
    screenshot_path: screenshot || null,
  });
  if (error) {
    return fail(
      error.code === "23505"
        ? "This reference number has already been submitted. If that was a mistake, contact us."
        : "Your payment details could not be saved. Please try again.",
    );
  }
  revalidatePath("/e", "layout");
  return { ok: true };
}
