import Link from "next/link";
import LanguageToggle from "@/components/LanguageToggle";
import DashboardTile from "@/components/app/DashboardTile";
import StatusPill from "@/components/app/StatusPill";
import { requireRole } from "@/lib/auth/dal";
import { getDictionary, getLocale, roleLabel } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import DocumentUpload from "./DocumentUpload";

type CheckKey = "id_check" | "skill_check" | "reference_check";
type CheckStatus = "not_started" | "pending" | "passed" | "failed";
type ReviewStatus = "pending" | "approved" | "rejected";

const CHECKS: CheckKey[] = ["id_check", "skill_check", "reference_check"];
const CHECK_TONE = { not_started: "muted", pending: "amber", passed: "good", failed: "bad" } as const;
const REVIEW_TONE = { pending: "amber", approved: "good", rejected: "bad" } as const;

export default async function WorkerHomePage() {
  const profile = await requireRole("worker");
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const t = dict.home;

  const supabase = await createClient();
  const [{ data: worker }, { data: roles }, { data: docs }] = await Promise.all([
    supabase
      .from("workers")
      .select("full_name, city, experience, status, id_check, skill_check, reference_check")
      .eq("id", profile.id)
      .maybeSingle(),
    supabase.from("worker_roles").select("roles(name)").eq("worker_id", profile.id),
    supabase
      .from("worker_documents")
      .select("id, kind, status, created_at")
      .eq("worker_id", profile.id)
      .order("created_at", { ascending: false }),
  ]);

  if (!worker) {
    return <p className="body-lg">{dict.errors.UNKNOWN}</p>;
  }

  const status = worker.status as ReviewStatus;
  const roleNames = (roles ?? []).map((r) => (r.roles as unknown as { name: string }).name);

  return (
    <div className="dashboard">
      <header className="dashboard-banner">
        <div className="dashboard-banner-top">
          <div className="eyebrow">{t.eyebrow}</div>
          <LanguageToggle current={locale} />
        </div>
        <h1 className="form-h1 dashboard-title">
          {t.hello} {worker.full_name}
        </h1>
        <div role="status">
          <strong>{t.status[status].title}</strong>
          <p>{t.status[status].body}</p>
        </div>
        {status === "rejected" && <Link href="/contact" className="btn btn-sm btn-primary">{t.contactSupport}</Link>}
        {status === "pending" && !docs?.length && <a href="#worker-documents" className="btn btn-sm btn-primary">{t.addDoc}</a>}
      </header>

      <section className="dashboard-actions" aria-label={dict.common.workerArea}>
        <DashboardTile href="/w/jobs" icon="jobs" label={dict.jobs.title} />
        <DashboardTile href="/w/applications" icon="applied" label={dict.applications.title} />
      </section>

      <section className="panel">
        <h2 className="panel-title">{t.checksTitle}</h2>
        <ul className="rows">
          {CHECKS.map((key) => {
            const value = worker[key] as CheckStatus;
            return (
              <li key={key} className="row">
                <span>{t.checks[key]}</span>
                <StatusPill tone={CHECK_TONE[value]}>{t.checkStatus[value]}</StatusPill>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="panel">
        <h2 className="panel-title">{t.detailsTitle}</h2>
        <ul className="rows">
          <li className="row">
            <span>{dict.signup.mobile}</span>
            <span>{profile.phone}</span>
          </li>
          <li className="row">
            <span>{dict.signup.city}</span>
            <span>{dict.cities[worker.city] ?? worker.city}</span>
          </li>
          <li className="row">
            <span>{dict.signup.experience}</span>
            <span>{dict.experience[worker.experience as keyof typeof dict.experience]}</span>
          </li>
          <li className="row">
            <span>{t.skills}</span>
            <span style={{ textAlign: "right" }}>{roleNames.map((n) => roleLabel(dict, n)).join(", ")}</span>
          </li>
        </ul>
      </section>

      <section className="panel" id="worker-documents">
        <h2 className="panel-title">{t.docsTitle}</h2>
        {docs && docs.length > 0 ? (
          <ul className="rows">
            {docs.map((d) => (
              <li key={d.id} className="row">
                <span>{t.docKind[d.kind as keyof typeof t.docKind]}</span>
                <StatusPill tone={REVIEW_TONE[d.status as ReviewStatus]}>{t.docStatus[d.status as ReviewStatus]}</StatusPill>
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: "var(--text-2)" }}>{t.noDocs}</p>
        )}
        <DocumentUpload userId={profile.id} dict={dict} />
      </section>
    </div>
  );
}
