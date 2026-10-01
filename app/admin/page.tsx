import Link from "next/link";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export default async function AdminHomePage() {
  await requireRole("admin");
  const supabase = await createClient();

  const count = async (table: string, status?: string) => {
    let query = supabase.from(table).select("*", { count: "exact", head: true });
    if (status) query = query.eq("status", status);
    return (await query).count ?? 0;
  };

  const [pendingWorkers, verifiedWorkers, pendingEmployers, approvedEmployers, pendingDocs, messages, pendingPayments, openJobs] = await Promise.all([
    count("workers", "pending"),
    count("workers", "approved"),
    count("employers", "pending"),
    count("employers", "approved"),
    count("worker_documents", "pending"),
    count("contact_messages"),
    count("payment_claims", "pending"),
    count("jobs", "open"),
  ]);

  const tiles = [
    { href: "/admin/verification", n: pendingWorkers, label: "Workers waiting for verification", sub: `${verifiedWorkers} verified · ${pendingDocs} ${pendingDocs === 1 ? "document" : "documents"} to review` },
    { href: "/admin/employers", n: pendingEmployers, label: "Employers waiting for approval", sub: `${approvedEmployers} approved` },
    { href: "/admin/payments", n: pendingPayments, label: "Payments to confirm", sub: `${openJobs} open jobs on the platform` },
    { href: "/admin/messages", n: messages, label: "Contact messages", sub: "From the website contact form" },
  ];

  return (
    <div className="stack" style={{ gap: 28 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">ADMIN</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          Today&apos;s queue
        </h1>
      </div>
      <div className="tile-grid">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} className="panel tile">
            <span className="tile-n">{t.n}</span>
            <span className="tile-label">{t.label}</span>
            <span className="tile-sub">{t.sub}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
