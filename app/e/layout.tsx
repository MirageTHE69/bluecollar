import AppShell from "@/components/app/AppShell";
import { AGENCY_COMPANY_TYPE } from "@/lib/agency";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export default async function EmployerLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole("employer");
  const supabase = await createClient();
  const [{ data: employer }, { count: waiting }] = await Promise.all([
    supabase.from("employers").select("company_name, contact_person, company_type").eq("id", profile.id).maybeSingle(),
    supabase.from("candidate_cards").select("*", { count: "exact", head: true }).eq("application_status", "applied").eq("unlocked", false),
  ]);

  return (
    <AppShell
      home="/e"
      area={employer?.company_type === AGENCY_COMPANY_TYPE ? "Staffing agency" : "Employer"}
      nav={[
        { href: "/e", label: "Dashboard", icon: "dashboard" },
        { href: "/e/jobs", label: "Jobs", icon: "jobs", badge: waiting ?? 0 },
        { href: "/e/wallet", label: "Wallet", icon: "wallet" },
      ]}
      user={{ name: employer?.company_name ?? "Your company", detail: employer?.contact_person }}
    >
      {children}
    </AppShell>
  );
}
