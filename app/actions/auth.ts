"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AGENCY_COMPANY_TYPE, EMPLOYER_COMPANY_TYPES } from "@/lib/agency";
import { ROLE_HOME, type UserRole } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/env";
import { LOCALE_COOKIE, getLocale, isLocale } from "@/lib/i18n";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { MIN_PASSWORD_LENGTH, field, isEmail, normalizePhone, type FormError } from "@/lib/validation";

export type FormState = {
  error?: FormError;
  ok?: boolean;
  /** The new user's id, so the browser can upload their document. */
  userId?: string;
  /** Text the user typed, sent back so the form is not wiped on an error. */
  fields?: Record<string, string>;
};

const EXPERIENCE = ["fresher", "1_3", "3_plus"];

const canSignUp = () => isSupabaseConfigured && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

function checkAccountFields(form: FormData): FormError | null {
  const email = field(form, "email");
  const password = typeof form.get("password") === "string" ? (form.get("password") as string) : "";
  if (!email || !password || !field(form, "phone")) return "REQUIRED";
  if (!isEmail(email)) return "EMAIL_INVALID";
  if (password.length < MIN_PASSWORD_LENGTH) return "PASSWORD_SHORT";
  if (!normalizePhone(field(form, "phone"))) return "INVALID_PHONE";
  return null;
}

/** Removes a half-created account so the person can simply try again. */
async function discardAccount(userId: string) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  await createServiceClient().auth.admin.deleteUser(userId);
}

/**
 * Creates the login, signs the browser in and creates the profile.
 * Sign-up needs no email confirmation: the team verifies people by phone.
 */
async function createAccount(
  form: FormData,
  role: Exclude<UserRole, "admin">,
  locale: string,
): Promise<{ userId: string } | { error: FormError }> {
  const email = field(form, "email").toLowerCase();
  const password = form.get("password") as string;

  const { data, error } = await createServiceClient().auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) {
    const taken = error?.code === "email_exists" || /already/i.test(error?.message ?? "");
    return { error: taken ? "EMAIL_IN_USE" : "UNKNOWN" };
  }
  const userId = data.user.id;

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) {
    await discardAccount(userId);
    return { error: "UNKNOWN" };
  }

  const { error: profileError } = await supabase.rpc("register_profile", {
    p_role: role,
    p_phone: field(form, "phone"),
    p_locale: locale,
  });
  if (profileError) {
    await discardAccount(userId);
    const code = (["PHONE_IN_USE", "INVALID_PHONE"] as const).find((c) => profileError.message.includes(c));
    return { error: code ?? "UNKNOWN" };
  }
  return { userId };
}

export async function signUpWorker(_prev: FormState, form: FormData): Promise<FormState> {
  const fields = { full_name: field(form, "full_name"), phone: field(form, "phone"), email: field(form, "email") };
  const fail = (error: FormError): FormState => ({ error, fields });

  const roleIds = [...new Set(form.getAll("role").map(Number))].filter((n) => Number.isInteger(n) && n > 0);
  const experience = field(form, "experience");
  const city = field(form, "city");

  if (!fields.full_name) return fail("REQUIRED");
  const accountError = checkAccountFields(form);
  if (accountError) return fail(accountError);
  if (roleIds.length === 0) return fail("PICK_SKILL");
  if (!EXPERIENCE.includes(experience)) return fail("PICK_EXPERIENCE");
  if (!city) return fail("PICK_CITY");
  if (!canSignUp()) return fail("NOT_CONFIGURED");

  const account = await createAccount(form, "worker", await getLocale());
  if ("error" in account) return fail(account.error);

  const supabase = await createClient();
  let { error } = await supabase
    .from("workers")
    .insert({ id: account.userId, full_name: fields.full_name, city, experience });
  if (!error) {
    ({ error } = await supabase
      .from("worker_roles")
      .insert(roleIds.map((role_id) => ({ worker_id: account.userId, role_id }))));
  }
  if (error) {
    await discardAccount(account.userId);
    return fail("UNKNOWN");
  }
  return { ok: true, userId: account.userId };
}

async function registerHiringAccount(form: FormData, agency: boolean): Promise<FormState> {
  const fields = {
    company_name: field(form, "company_name"),
    contact_person: field(form, "contact_person"),
    phone: field(form, "phone"),
    email: field(form, "email"),
    gst_pan: field(form, "gst_pan").toUpperCase(),
  };
  const fail = (error: FormError): FormState => ({ error, fields });

  const city = field(form, "city");
  const requestedType = field(form, "company_type");
  const companyType = agency ? AGENCY_COMPANY_TYPE : EMPLOYER_COMPANY_TYPES.includes(requestedType) ? requestedType : null;
  if (!fields.company_name || !fields.contact_person) return fail("REQUIRED");
  const accountError = checkAccountFields(form);
  if (accountError) return fail(accountError);
  if (!city) return fail("PICK_CITY");
  if (!canSignUp()) return fail("NOT_CONFIGURED");

  const account = await createAccount(form, "employer", "en");
  if ("error" in account) return fail(account.error);

  const supabase = await createClient();
  const { error } = await supabase.from("employers").insert({
    id: account.userId,
    company_name: fields.company_name,
    contact_person: fields.contact_person,
    email: fields.email.toLowerCase(),
    company_type: companyType,
    gst_pan: fields.gst_pan || null,
    city,
    initial_need: {
      roles: form.getAll("need_role").filter((v) => typeof v === "string"),
      urgency: field(form, "urgency") || null,
      quantity: Math.max(1, parseInt(field(form, "quantity")) || 1),
    },
  });
  if (error) {
    await discardAccount(account.userId);
    return fail("UNKNOWN");
  }
  redirect(ROLE_HOME.employer);
}

export async function signUpEmployer(_prev: FormState, form: FormData): Promise<FormState> {
  return registerHiringAccount(form, false);
}

export async function signUpAgency(_prev: FormState, form: FormData): Promise<FormState> {
  return registerHiringAccount(form, true);
}

export async function logIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").toLowerCase();
  const password = typeof form.get("password") === "string" ? (form.get("password") as string) : "";
  const fail = (error: FormError): FormState => ({ error, fields: { email } });

  if (!email || !password) return fail("REQUIRED");
  if (!isSupabaseConfigured) return fail("NOT_CONFIGURED");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return fail("WRONG_LOGIN");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (!profile) {
    await supabase.auth.signOut();
    return fail("WRONG_LOGIN");
  }
  redirect(ROLE_HOME[profile.role as UserRole]);
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

/** Remembers the language on this device and, when signed in, on the profile. */
export async function setLocale(form: FormData) {
  const locale = form.get("locale");
  if (!isLocale(locale)) return;

  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });

  if (!isSupabaseConfigured) return;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.sub) {
    await supabase.from("profiles").update({ locale }).eq("id", data.claims.sub);
  }
}
