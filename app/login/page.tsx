import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import { getProfile } from "@/lib/auth/dal";
import { ROLE_HOME } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  const profile = await getProfile();
  if (profile) redirect(ROLE_HOME[profile.role]);

  return (
    <>
      <nav className="page-nav" style={{ maxWidth: 720 }}>
        <Link href="/" aria-label="BlueCollar home" className="logo-link">
          <Logo size={28} />
        </Link>
      </nav>
      <main className="form-main" style={{ maxWidth: 720 }}>
        <div className="stack" style={{ gap: 12 }}>
          <div className="eyebrow">LOG IN</div>
          <h1 className="form-h1" style={{ fontSize: "clamp(34px,6vw,52px)" }}>
            Log in with your mobile number.
          </h1>
        </div>
        <div role="status" className="success-card">
          <div className="success-title">
            {isSupabaseConfigured ? "Login opens in the next milestone." : "Backend not connected yet."}
          </div>
          <div className="success-body">
            {isSupabaseConfigured
              ? "The database is connected. Mobile OTP login is the next piece being built."
              : "Add the Supabase URL and keys to .env.local (see .env.example) and restart the server."}
          </div>
        </div>
      </main>
    </>
  );
}
