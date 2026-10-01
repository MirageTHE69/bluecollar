"use server";

import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { field, isEmail, type FormError } from "@/lib/validation";

export type ContactState = { ok?: boolean; error?: FormError; fields?: Record<string, string> };

const SENDER_TYPES = ["Job Seeker", "Employer", "Other"];

export async function sendContactMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  const fields = {
    name: field(form, "name"),
    phone: field(form, "phone"),
    email: field(form, "email"),
    role: field(form, "role"),
    message: field(form, "message"),
  };
  const fail = (error: FormError): ContactState => ({ error, fields });

  if (!fields.name || !fields.email || !fields.message) return fail("REQUIRED");
  if (!isEmail(fields.email)) return fail("EMAIL_INVALID");
  if (!isSupabaseConfigured) return fail("NOT_CONFIGURED");

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert({
    name: fields.name.slice(0, 200),
    email: fields.email.slice(0, 200),
    phone: fields.phone.slice(0, 30) || null,
    sender_type: SENDER_TYPES.includes(fields.role) ? fields.role : null,
    message: fields.message.slice(0, 5000),
  });
  return error ? fail("UNKNOWN") : { ok: true };
}
