import Link from "next/link";
import DashboardTile from "@/components/app/DashboardTile";
import StatusPill from "@/components/app/StatusPill";
import { AGENCY_COMPANY_TYPE } from "@/lib/agency";
import { requireRole } from "@/lib/auth/dal";
import { JOB_STATUS_LABEL, JOB_STATUS_TONE, type JobStatus } from "@/lib/jobs";
import { formatInr } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";

const STATUS = {
  pending: {
    title: "Your account is being reviewed.",
    body: "Our team will call the registered contact to verify your details. You can post jobs after approval.",
  },
  approved: {
    title: "Your account is approved.",
    body: "Post a job to start receiving applications from verified workers.",
  },
  rejected: {
    title: "We could not approve your account yet.",
    body: "Please contact our team so we can check your details again.",
  },
} as const;

export default async function EmployerHomePage() {
  const profile = await requireRole("employer");
  const supabase = await createClient();
  const { data: employer } = await supabase
    .from("employers")
    .select("company_name, contact_person, email, company_type, gst_pan, city, status")
    .eq("id", profile.id)
    .maybeSingle();

  if (!employer) {
    return <p className="body-lg">Something went wrong loading your company. Please log out and in again.</p>;
  }

  const status = employer.status as keyof typeof STATUS;
  const approved = status === "approved";
  const agency = employer.company_type === AGENCY_COMPANY_TYPE;

  const [{ count: openJobs }, { count: applicants }, { count: unlocked }, { data: balance }, { data: recentJobs }] = await Promise.all([
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("employer_id", profile.id).eq("status", "open"),
    supabase.from("candidate_cards").select("*", { count: "exact", head: true }).eq("application_status", "applied").eq("unlocked", false),
    supabase.from("unlocks").select("*", { count: "exact", head: true }),
    supabase.rpc("wallet_balance"),
    supabase.from("jobs").select("id, city, quantity, status, roles(name)").eq("employer_id", profile.id).order("created_at", { ascending: false }).limit(4),
  ]);

  const details: [string, string | null][] = [
    ["Contact person", employer.contact_person],
    ["Mobile", profile.phone],
    ["Email", employer.email],
    ["Company type", employer.company_type],
    ["GST / PAN", employer.gst_pan],
    ["City", employer.city],
  ];

  return (
    <div className="dashboard">
      <header className="dashboard-banner">
        <div className="eyebrow">{agency ? "Staffing agency" : "Employer dashboard"}</div>
        <h1 className="form-h1 dashboard-title">{employer.company_name}</h1>
        <div role="status">
          <strong>{STATUS[status].title}</strong>
          <p>{STATUS[status].body}</p>
        </div>
        {approved && <Link href="/e/jobs/new" className="btn btn-sm btn-primary">Post a job</Link>}
        {status === "rejected" && <Link href="/contact" className="btn btn-sm btn-primary">Contact support</Link>}
      </header>

      {approved && (
        <div className="tile-grid">
          <DashboardTile href="/e/jobs" icon="jobs" value={openJobs ?? undefined} label="Open jobs" />
          <DashboardTile href="/e/jobs" icon="workers" value={applicants ?? undefined} label="Applicants to review" detail={unlocked === null ? undefined : `${unlocked} contacts unlocked`} />
          <DashboardTile href="/e/wallet" icon="wallet" value={balance === null ? undefined : formatInr(Number(balance))} label="Wallet balance" detail="Top up by UPI or bank transfer" />
        </div>
      )}

      <div className="dashboard-split">
        {approved && (
          <section className="panel">
            <div className="dashboard-panel-head">
              <h2 className="panel-title">Recent jobs</h2>
              <Link href="/e/jobs">View all</Link>
            </div>
            {recentJobs === null ? (
              <p className="tile-sub">We couldn&apos;t load your jobs. Refresh the page to try again.</p>
            ) : recentJobs.length ? (
              <ul className="rows">
                {recentJobs.map((job) => {
                  const role = job.roles as unknown as { name: string } | null;
                  const jobStatus = job.status as JobStatus;
                  return (
                    <li className="row row-wrap" key={job.id}>
                      <div className="dashboard-job">
                        <Link href={`/e/jobs/${job.id}`}>{role?.name ?? "Job details"}</Link>
                        <span className="tile-sub">{job.city} · {job.quantity} needed</span>
                      </div>
                      <StatusPill tone={JOB_STATUS_TONE[jobStatus]}>{JOB_STATUS_LABEL[jobStatus]}</StatusPill>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="tile-sub">Your job posts will appear here. <Link href="/e/jobs/new">Post your first job</Link>.</p>
            )}
          </section>
        )}
        <section className="panel">
          <h2 className="panel-title">{agency ? "Agency details" : "Company details"}</h2>
          <ul className="rows">
            {details.map(([label, value]) => (
              <li key={label} className="row">
                <span>{label}</span>
                <span>{value || "—"}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
