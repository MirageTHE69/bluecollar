import Link from "next/link";
import StatusPill from "@/components/app/StatusPill";
import { requireRole } from "@/lib/auth/dal";
import { getDictionary, getLocale, roleLabel } from "@/lib/i18n";
import { wageRange } from "@/lib/jobs";
import { createClient } from "@/lib/supabase/server";
import { withdrawApplication } from "../actions";

type Application = {
  application_id: string;
  status: "applied" | "rejected" | "withdrawn" | "hired";
  job_status: string;
  role_name: string;
  city: string;
  wage_min: number | null;
  wage_max: number | null;
  contacted: boolean;
  company_name: string | null;
  contact_person: string | null;
};

const TONE = { applied: "amber", rejected: "muted", withdrawn: "muted", hired: "good" } as const;

export default async function WorkerApplicationsPage() {
  await requireRole("worker");
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const t = dict.applications;

  const supabase = await createClient();
  const { data } = await supabase.from("my_applications").select("*").order("applied_at", { ascending: false });
  const applications = (data ?? []) as Application[];

  return (
    <div className="stack" style={{ gap: 24, maxWidth: 720 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">{t.eyebrow}</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          {t.title}
        </h1>
      </div>

      {applications.length === 0 && (
        <section className="panel">
          <p className="body-lg">{t.none}</p>
          <Link href="/w/jobs" className="btn btn-sm btn-primary" style={{ alignSelf: "flex-start" }}>
            {t.browse}
          </Link>
        </section>
      )}

      {applications.map((a) => {
        const wage = wageRange(a.wage_min, a.wage_max);
        const active = a.status === "applied";
        return (
          <article key={a.application_id} className={`panel${a.contacted && active ? " status-approved" : ""}`}>
            <div className="admin-card-head">
              <div>
                <h2 className="panel-title">{roleLabel(dict, a.role_name)}</h2>
                <div className="admin-meta">
                  {dict.cities[a.city] ?? a.city}
                  {wage && (
                    <>
                      {" "}
                      · {wage} {dict.jobs.perMonth}
                    </>
                  )}
                </div>
              </div>
              <StatusPill tone={TONE[a.status]}>{t.status[a.status]}</StatusPill>
            </div>

            {a.contacted ? (
              <div className="contact-box">
                <div style={{ fontSize: 16, lineHeight: 1.5 }}>
                  <strong>{a.company_name}</strong> {t.contactedBy}
                </div>
                <div className="admin-meta">
                  {t.contactPerson}: {a.contact_person}
                </div>
              </div>
            ) : (
              active && <div className="admin-meta">{a.job_status === "open" ? t.waiting : t.jobClosed}</div>
            )}

            {active && (
              <form action={withdrawApplication}>
                <input type="hidden" name="application_id" value={a.application_id} />
                <button className="link-btn admin-meta">{t.withdraw}</button>
              </form>
            )}
          </article>
        );
      })}
    </div>
  );
}
