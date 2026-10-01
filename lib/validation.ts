/** Error codes returned by forms. Worker-facing text for each lives in lib/i18n. */
export type FormError =
  | "REQUIRED"
  | "EMAIL_INVALID"
  | "PASSWORD_SHORT"
  | "INVALID_PHONE"
  | "PHONE_IN_USE"
  | "EMAIL_IN_USE"
  | "PICK_SKILL"
  | "PICK_EXPERIENCE"
  | "PICK_CITY"
  | "WRONG_LOGIN"
  | "NOT_CONFIGURED"
  | "UNKNOWN";

export const MIN_PASSWORD_LENGTH = 8;

/**
 * Indian mobile number → "+91XXXXXXXXXX", or null if it is not one.
 * Mirrors register_profile() in the database, which has the final say.
 */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

/** Trimmed string value of a form field ("" if missing or a file). */
export function field(form: FormData, name: string): string {
  const v = form.get(name);
  return typeof v === "string" ? v.trim() : "";
}

export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
