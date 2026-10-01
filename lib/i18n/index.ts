import "server-only";

import { cookies } from "next/headers";
import { en, type Dictionary } from "./en";
import { hi } from "./hi";

export type Locale = "en" | "hi";
export const LOCALE_COOKIE = "bc_locale";

const DICTIONARIES: Record<Locale, Dictionary> = { en, hi };

export const isLocale = (v: unknown): v is Locale => v === "en" || v === "hi";

/** The language chosen on this device (worker screens only). Defaults to English. */
export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : "en";
}

export const getDictionary = (locale: Locale): Dictionary => DICTIONARIES[locale];

/** A role's name in the given dictionary, falling back to its stored English name. */
export const roleLabel = (dict: Dictionary, name: string) => dict.roles[name] ?? name;
