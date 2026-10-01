import StatusPill from "@/components/app/StatusPill";
import { requireRole } from "@/lib/auth/dal";
import { getDictionary, getLocale, roleLabel } from "@/lib/i18n";
import { wageRange, type Urgency } from "@/lib/jobs";
import { createClient } from "@/lib/supabase/server";
import { applyToJob } from "../actions";

type FeedJob = {
  id: string;
  role_id: number;
  role_name: string;
  quantity: number;
  duration_months: number | null;
  urgency: Urgency;
  city: string;
  wage_min: number | null;
  wage_max: number | null;
  description: string | null;
  company_type: string | null;
};

export default async function WorkerJobsPage() {
  const profile = await requireRole("worker");
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const t = dict.jobs;
  const supabase = await createClient();

  const [{ data: worker }, { data: myRoles }, { data: applied }] = await Promise.all([
    supabase.from("workers").select("city, status").eq("id", profile.id).maybeSingle(),
    supabase.from("worker_roles").select("role_id").eq("worker_id", profile.id),
    supabase.from("applications").select("job_id, status").eq("worker_id", profile.id),
  ]);

  const roleIds = (myRoles ?? []).map((r) => r.role_id as number);
  const { data: feed } = roleIds.length
    ? await supabase.from("job_feed").select("*").in("role_id", roleIds).order("created_at", { ascending: false }).limit(100)
    : { data: [] };

  const verified = worker?.status === "approved";
  const appliedTo = new Map((applied ?? []).map((a) => [a.job_id as string, a.status as string]));
  // Jobs in the worker's own city first.
  const jobs = ((feed ?? []) as FeedJob[]).sort((a, b) => Number(b.city === worker?.city) - Number(a.city === worker?.city));

  return (
    <div className="stack" style={{ gap: 24, maxWidth: 720 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">{t.eyebrow}</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          {t.title}
        </h1>
        <p className="body-lg">{t.lede}</p>
      </div>

      {!verified && (
        <section className="panel status-pending" role="status">
          <div className="success-body">{t.notVerified}</div>
        </section>
      )}

      {jobs.length === 0 && (
        <section className="panel">
          <p className="body-lg">{t.none}</p>
        </section>
      )}

      {jobs.map((j) => {
        const wage = wageRange(j.wage_min, j.wage_max);
        const state = appliedTo.get(j.id);
        return (
          <article key={j.id} className="panel">
            <div className="admin-card-head">
              <div>
                <h2 className="panel-title">{roleLabel(dict, j.role_name)}</h2>
                <div className="admin-meta">
                  {dict.cities[j.city] ?? j.city} · {j.quantity} {t.people}
                  {j.duration_months && (
                    <>
                      {" "}
                      · {j.duration_months} {t.months}
                    </>
                  )}
                </div>
              </div>
              {j.city === worker?.city && <StatusPill tone="good">{t.yourCity}</StatusPill>}
            </div>
            <div className="job-wage">{wage ? `${wage} ${t.perMonth}` : t.wageNotGiven}</div>
            <div className="admin-meta">
              {t.urgency[j.urgency]}
              {j.company_type && (
                <>
                  {" "}
                  · {t.employer}: {j.company_type}
                </>
              )}
            </div>
            {j.description && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{j.description}</p>}

            {state && state !== "withdrawn" ? (
              <StatusPill tone="good">✓ {t.applied}</StatusPill>
            ) : (
              <form action={applyToJob}>
                <input type="hidden" name="job_id" value={j.id} />
                <button className="submit-btn" style={{ width: "100%" }} disabled={!verified || state === "withdrawn"}>
                  {t.apply}
                </button>
              </form>
            )}
          </article>
        );
      })}
    </div>
  );
}
