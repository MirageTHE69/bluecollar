"use server";

import { ENQUIRY_FORMS, isEnquiryKind } from "@/lib/enquiry-forms";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { field, isEmail, normalizePhone, type FormError } from "@/lib/validation";

export type EnquiryState = { ok?: boolean; error?: FormError; fields?: Record<string, string> };

const MAX_FIELD = 2000;

/**
 * Saves a business enquiry (RFQ, franchise, institution, training, partner) as a
 * contact message. Only the fields the form's spec defines are read, and select
 * values must be one of the listed options.
 */
export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const kind = field(form, "kind");
  if (!isEnquiryKind(kind)) return { error: "UNKNOWN" };
  const spec = ENQUIRY_FORMS[kind];

  const fields: Record<string, string> = {};
  for (const f of spec.fields) fields[f.name] = field(form, f.name).slice(0, MAX_FIELD);
  const fail = (error: FormError): EnquiryState => ({ error, fields });

  for (const f of spec.fields) {
    const v = fields[f.name];
    if (f.required && !v) return fail("REQUIRED");
    if (v && f.type === "select" && !f.options?.includes(v)) return fail("REQUIRED");
    if (v && f.type === "number" && !/^\d{1,6}$/.test(v)) return fail("REQUIRED");
  }
  if (!isEmail(fields.email)) return fail("EMAIL_INVALID");
  const phone = normalizePhone(fields.phone);
  if (!phone) return fail("INVALID_PHONE");
  if (!isSupabaseConfigured) return fail("NOT_CONFIGURED");

  const message = spec.fields
    .filter((f) => !["name", "email", "phone"].includes(f.name) && fields[f.name])
    .map((f) => `${f.label}: ${fields[f.name]}`)
    .join("\n");

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert({
    name: fields.name.slice(0, 200),
    email: fields.email.slice(0, 200),
    phone,
    sender_type: spec.senderType,
    message: message.slice(0, 5000) || "(no details)",
  });
  return error ? fail("UNKNOWN") : { ok: true };
}
