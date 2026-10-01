export type UserRole = "worker" | "employer" | "admin";

export const ROLE_HOME: Record<UserRole, string> = {
  worker: "/w",
  employer: "/e",
  admin: "/admin",
};

/** URL prefixes that need a signed-in user. */
export const PROTECTED_PREFIXES = Object.values(ROLE_HOME);

export const isProtectedPath = (path: string) =>
  PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(p + "/"));
