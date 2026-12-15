import StatusPill from "@/components/app/StatusPill";
import StatusTabs, { asReviewStatus, type ReviewStatus } from "@/components/app/StatusTabs";
import { AGENCY_COMPANY_TYPE, AGENCY_REVIEW, DIRECT_EMPLOYER_FILTER } from "@/lib/agency";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import HiringDecision from "./HiringDecision";

const REVIEW_TONE = { pending: "amber", approved: "good", rejected: "bad" } as const;

type Need = { roles?: string[]; urgency?: string | null; quantity?: number } | null;

export default async function HiringReviewQueue({ statusFilter, agency = false }: { statusFilter?: string; agency?: boolean }) {
  await requireRole("admin");
  const status = asReviewStatus(statusFilter);
  const supabase = await createClient();

  const queue = supabase
    .from("employers")
    .select("id, company_name, contact_person, email, company_type, gst_pan, city, status, initial_need, created_at, profiles(phone)")
    .eq("status", status)
    .order("created_at", { ascending: true });
  const { data: employers, error } = await (agency
    ? queue.eq("company_type", AGENCY_COMPANY_TYPE)
    : queue.or(DIRECT_EMPLOYER_FILTER));

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 8 }}>
        <h1 className="form-h1 dashboard-title">{agency ? "Agencies" : "Employers"}</h1>
        <p className="body-lg">{agency ? "Review staffing agencies before they can post jobs." : "Review companies before they can post jobs."}</p>
      </div>
      <StatusTabs base={agency ? AGENCY_REVIEW : "/admin/employers"} current={status} />

      {error && <p className="form-error" role="alert">We couldn&apos;t load this queue. Refresh the page to try again.</p>}
      {employers?.length === 0 && <p className="panel body-lg">No {agency ? "agencies" : "employers"} in this queue.</p>}

      {(employers ?? []).map((e) => {
        const phone = (e.profiles as unknown as { phone: string | null } | null)?.phone;
        const need = e.initial_need as Need;
        const details: [string, string | null | undefined][] = [
          ["Contact person", e.contact_person],
          ["Mobile", phone],
          ["Email", e.email],
          ["Company type", e.company_type],
          ["GST / PAN", e.gst_pan],
          ["City", e.city],
          ["Needs", need?.roles?.length ? `${need.quantity ?? 1} × ${need.roles.join(", ")}` : null],
          ["How soon", need?.urgency],
        ];

        return (
          <article key={e.id} className="panel admin-card">
            <header className="admin-card-head">
              <div>
                <h2 className="panel-title" style={{ margin: 0 }}>
                  {e.company_name}
                </h2>
                <div className="admin-meta">
                  Registered{" "}
                  {new Date(e.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </div>
              </div>
              <StatusPill tone={REVIEW_TONE[e.status as ReviewStatus]}>{e.status}</StatusPill>
            </header>

            <ul className="rows">
              {details.map(([label, value]) => (
                <li key={label} className="row">
                  <span>{label}</span>
                  <span style={{ textAlign: "right" }}>{value || "—"}</span>
                </li>
              ))}
            </ul>

            <HiringDecision id={e.id} status={e.status as ReviewStatus} agency={agency} />
          </article>
        );
      })}
    </div>
  );
}
