import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isProtectedPath } from "@/lib/auth/roles";
import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/env";
import { nodeClientOptions } from "@/lib/supabase/node-options";

/**
 * Keeps the Supabase session fresh and bounces signed-out visitors away from
 * the app areas. This is an early, optimistic check only: every page and
 * server function still verifies the user itself (lib/auth/dal.ts), and the
 * database enforces access with row-level security.
 */
export async function proxy(request: NextRequest) {
  if (!isSupabaseConfigured) {
    return isProtectedPath(request.nextUrl.pathname)
      ? NextResponse.redirect(new URL("/login", request.url))
      : NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    ...nodeClientOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims && isProtectedPath(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/w/:path*", "/e/:path*", "/admin/:path*", "/login", "/find-work", "/hire-workers"],
};
