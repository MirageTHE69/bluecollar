import type { Metadata } from "next";
import Link from "next/link";
import StatusPill from "@/components/app/StatusPill";
import { requireRole } from "@/lib/auth/dal";
import { JOB_STATUS_LABEL, JOB_STATUS_TONE, URGENCY_LABEL, shortDate, wageRange, type JobStatus, type Urgency } from "@/lib/jobs";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Jobs" };

export default async function EmployerJobsPage() {
  const profile = await requireRole("employer");
  const supabase = await createClient();
  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, quantity, urgency, city, wage_min, wage_max, status, created_at, roles(name), applications(count)")
    .eq("employer_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="page-head">
        <div className="stack" style={{ gap: 8 }}>
          <div className="eyebrow">JOBS</div>
          <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
            Your jobs
          </h1>
        </div>
        <Link href="/e/jobs/new" className="btn btn-sm btn-primary">
          Post a job
        </Link>
      </div>

      {(jobs ?? []).length === 0 && (
        <section className="panel">
          <p className="body-lg">You have not posted a job yet. Posting is free; verified workers who match will be able to apply.</p>
        </section>
      )}

      {(jobs ?? []).map((j) => {
        const role = (j.roles as unknown as { name: string }).name;
        const applicants = (j.applications as unknown as { count: number }[])[0]?.count ?? 0;
        const wage = wageRange(j.wage_min, j.wage_max);
        return (
          <Link key={j.id} href={`/e/jobs/${j.id}`} className="panel tile job-row">
            <div className="admin-card-head">
              <div>
                <div className="panel-title">
                  {j.quantity} × {role}
                </div>
                <div className="admin-meta">
                  {j.city} · {URGENCY_LABEL[j.urgency as Urgency]}
                  {wage && <> · {wage} per month</>} · posted {shortDate(j.created_at)}
                </div>
              </div>
              <StatusPill tone={JOB_STATUS_TONE[j.status as JobStatus]}>{JOB_STATUS_LABEL[j.status as JobStatus]}</StatusPill>
            </div>
            <div style={{ fontWeight: 600, fontSize: 15, color: "var(--cobalt)" }}>
              {applicants} {applicants === 1 ? "applicant" : "applicants"} →
            </div>
          </Link>
        );
      })}
    </div>
  );
}
