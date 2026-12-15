import DashboardTile from "@/components/app/DashboardTile";
import { AGENCY_COMPANY_TYPE, AGENCY_REVIEW, DIRECT_EMPLOYER_FILTER } from "@/lib/agency";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export default async function AdminHomePage() {
  await requireRole("admin");
  const supabase = await createClient();

  const count = async (table: string, status?: string) => {
    let query = supabase.from(table).select("*", { count: "exact", head: true });
    if (status) query = query.eq("status", status);
    return (await query).count ?? undefined;
  };

  const pendingHiring = () => supabase.from("employers").select("id", { count: "exact", head: true }).eq("status", "pending");
  const [pendingWorkers, pendingDocs, { count: pendingEmployers }, { count: pendingAgencies }, pendingPayments, messages] = await Promise.all([
    count("workers", "pending"),
    count("worker_documents", "pending"),
    pendingHiring().or(DIRECT_EMPLOYER_FILTER),
    pendingHiring().eq("company_type", AGENCY_COMPANY_TYPE),
    count("payment_claims", "pending"),
    count("contact_messages"),
  ]);

  const tiles = [
    { href: "/admin/verification", value: pendingWorkers, icon: "workers", label: "Workers to verify", detail: pendingDocs === undefined ? undefined : `${pendingDocs} ${pendingDocs === 1 ? "document" : "documents"} to review` },
    { href: "/admin/employers", value: pendingEmployers ?? undefined, icon: "employers", label: "Employers to approve" },
    { href: AGENCY_REVIEW, value: pendingAgencies ?? undefined, icon: "agency", label: "Agencies to approve" },
    { href: "/admin/payments", value: pendingPayments, icon: "payments", label: "Payments to confirm" },
    { href: "/admin/messages", value: messages, icon: "messages", label: "Website enquiries" },
  ] as const;

  return (
    <div className="dashboard">
      <header className="dashboard-banner dashboard-banner-admin">
        <h1 className="form-h1 dashboard-title">Review queue</h1>
        <p>Verify workers, approve hiring accounts, and review payments and enquiries.</p>
      </header>
      <div className="tile-grid">
        {tiles.map((tile) => <DashboardTile key={tile.href} {...tile} />)}
      </div>
    </div>
  );
}
