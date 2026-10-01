import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StatusPill from "@/components/app/StatusPill";
import { requireRole } from "@/lib/auth/dal";
import { en } from "@/lib/i18n/en";
import { JOB_STATUS_LABEL, JOB_STATUS_TONE, URGENCY_LABEL, shortDate, wageRange, type JobStatus, type Urgency } from "@/lib/jobs";
import { formatInr } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/validation";
import { rejectApplication, setJobStatus } from "../../actions";
import UnlockButton from "./UnlockButton";

export const metadata: Metadata = { title: "Job" };

type Card = {
  application_id: string;
  application_status: "applied" | "rejected" | "withdrawn" | "hired";
  applied_at: string;
  city: string;
  experience: keyof typeof en.experience;
  id_check: string;
  skill_check: string;
  reference_check: string;
  rating_avg: number | null;
  rating_count: number;
  unlocked: boolean;
  full_name: string | null;
  phone: string | null;
  skills: string[] | null;
};

const CHECKS = [
  ["id_check", "ID checked"],
  ["skill_check", "Skill confirmed"],
  ["reference_check", "Reference checked"],
] as const;

export default async function EmployerJobPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireRole("employer");
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();
  const { data: job } = await supabase
    .from("jobs")
    .select("id, role_id, quantity, duration_months, urgency, city, wage_min, wage_max, description, status, created_at, roles(name)")
    .eq("id", id)
    .eq("employer_id", profile.id)
    .maybeSingle();
  if (!job) notFound();

  const [{ data: cards }, { data: price }, { data: balance }] = await Promise.all([
    supabase.from("candidate_cards").select("*").eq("job_id", id).order("applied_at", { ascending: true }),
    supabase.rpc("unlock_price", { p_role_id: job.role_id }).maybeSingle(),
    supabase.rpc("wallet_balance"),
  ]);

  const role = (job.roles as unknown as { name: string }).name;
  const status = job.status as JobStatus;
  const wage = wageRange(job.wage_min, job.wage_max);
  const quote = price as { fee_paise: number; gst_paise: number; total_paise: number } | null;
  const candidates = ((cards ?? []) as Card[]).filter((c) => c.application_status !== "withdrawn");

  return (
    <div className="stack" style={{ gap: 24 }}>
      <Link href="/e/jobs" className="admin-meta">
        ← All jobs
      </Link>

      <section className="panel">
        <div className="admin-card-head">
          <div>
            <h1 className="form-h1" style={{ fontSize: "clamp(26px,4vw,34px)" }}>
              {job.quantity} × {role}
            </h1>
            <div className="admin-meta">
              {job.city} · {URGENCY_LABEL[job.urgency as Urgency]}
              {job.duration_months && <> · {job.duration_months} months</>}
              {wage && <> · {wage} per month</>} · posted {shortDate(job.created_at)}
            </div>
          </div>
          <StatusPill tone={JOB_STATUS_TONE[status]}>{JOB_STATUS_LABEL[status]}</StatusPill>
        </div>
        {job.description && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{job.description}</p>}
        <form action={setJobStatus} className="admin-decision">
          <input type="hidden" name="job_id" value={job.id} />
          {status !== "open" && (
            <button name="status" value="open" className="btn-decide">
              Reopen
            </button>
          )}
          {status === "open" && (
            <button name="status" value="paused" className="btn-decide">
              Pause
            </button>
          )}
          {status !== "closed" && (
            <button name="status" value="closed" className="btn-decide">
              Close job
            </button>
          )}
          <span className="admin-meta">Workers can apply only while the job is open.</span>
        </form>
      </section>

      <div className="page-head">
        <h2 className="panel-title" style={{ fontSize: 24 }}>
          Candidates ({candidates.length})
        </h2>
        <span className="admin-meta">
          Wallet balance: <strong>{formatInr(Number(balance ?? 0))}</strong> · <Link href="/e/wallet">Add money</Link>
        </span>
      </div>

      {candidates.length === 0 && (
        <section className="panel">
          <p className="body-lg">No one has applied yet. Verified workers with this skill see your job in their feed.</p>
        </section>
      )}

      <div className="tile-grid">
        {candidates.map((c, i) => (
          <article key={c.application_id} className="panel candidate">
            <div className="candidate-head">
              <div className={`avatar${c.unlocked ? " is-clear" : ""}`} aria-hidden="true">
                {c.unlocked ? c.full_name?.charAt(0) : ""}
              </div>
              <div>
                <div className="panel-title">{c.unlocked ? c.full_name : `Candidate ${i + 1}`}</div>
                <div className="admin-meta">
                  {en.experience[c.experience]} experience · {c.city}
                </div>
              </div>
            </div>

            <div className="check-pills">
              {CHECKS.map(([key, label]) => (
                <StatusPill key={key} tone={c[key] === "passed" ? "good" : "muted"}>
                  {c[key] === "passed" ? "✓ " : ""}
                  {label}
                  {c[key] === "passed" ? "" : ": not done"}
                </StatusPill>
              ))}
            </div>

            {c.skills && <div className="admin-meta">Skills: {c.skills.join(", ")}</div>}
            <div className="admin-meta">
              {c.rating_count > 0 ? `Rated ${c.rating_avg} from ${c.rating_count} placements` : "No ratings yet"} · applied{" "}
              {shortDate(c.applied_at)}
            </div>

            {c.unlocked ? (
              <div className="contact-box">
                <span className="mono-label">CONTACT UNLOCKED</span>
                <a href={`tel:${c.phone}`} className="contact-phone">
                  {c.phone}
                </a>
              </div>
            ) : c.application_status === "rejected" ? (
              <StatusPill tone="muted">Not shortlisted</StatusPill>
            ) : quote ? (
              <UnlockButton
                applicationId={c.application_id}
                total={formatInr(quote.total_paise)}
                breakdown={`${formatInr(quote.fee_paise)} + ${formatInr(quote.gst_paise)} GST`}
              />
            ) : null}

            {c.application_status === "applied" && !c.unlocked && (
              <form action={rejectApplication}>
                <input type="hidden" name="application_id" value={c.application_id} />
                <button className="link-btn admin-meta">Not a fit</button>
              </form>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
