import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { ROLE_HOME, type UserRole } from "./roles";

export type Profile = { id: string; role: UserRole; phone: string | null; locale: "en" | "hi" };

/** The verified signed-in user's profile, or null. Cached per request. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  // Who is signed in is a per-request question: never prerender it.
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();

  // getClaims() verifies the token; the session cookie alone is not trusted.
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, phone, locale")
    .eq("id", userId)
    .maybeSingle();
  return (profile as Profile | null) ?? null;
});

/**
 * Use at the top of every page, layout and server function in a role area.
 * Sends signed-out users to /login and users of another role to their own home.
 */
export async function requireRole(role: UserRole): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.role !== role) redirect(ROLE_HOME[profile.role]);
  return profile;
}
