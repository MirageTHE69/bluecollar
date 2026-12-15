import { AGENCY_SIGNUP } from "@/lib/agency";

export type UserRole = "worker" | "employer" | "admin";

export const ROLE_HOME: Record<UserRole, string> = {
  worker: "/w",
  employer: "/e",
  admin: "/admin",
};

/** URL prefixes that need a signed-in user. */
export const PROTECTED_PREFIXES = Object.values(ROLE_HOME);

/** Sign-up pages, which signed-in users are sent away from (see proxy.ts). */
export const isSignUpPath = (path: string) => path === "/find-work" || path === "/hire-workers" || path === AGENCY_SIGNUP;

export const isProtectedPath = (path: string) =>
  PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(p + "/"));
