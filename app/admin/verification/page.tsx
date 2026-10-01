import type { Metadata } from "next";
import StatusPill from "@/components/app/StatusPill";
import StatusTabs, { asReviewStatus, type ReviewStatus } from "@/components/app/StatusTabs";
import { requireRole } from "@/lib/auth/dal";
import { en } from "@/lib/i18n/en";
import { createClient } from "@/lib/supabase/server";
import { DOCUMENT_BUCKET } from "@/lib/storage";
import { setDocumentStatus, setWorkerCheck, setWorkerStatus } from "../actions";

export const metadata: Metadata = { title: "Worker verification" };

type CheckKey = "id_check" | "skill_check" | "reference_check";
type CheckStatus = "not_started" | "pending" | "passed" | "failed";

const CHECKS: { key: CheckKey; label: string; note: string }[] = [
  { key: "id_check", label: "ID checked", note: "Government ID matches name and mobile" },
  { key: "skill_check", label: "Skill confirmed", note: "Licence class / experience confirmed by call or in person" },
  { key: "reference_check", label: "Reference checked", note: "Optional · call to a past employer" },
];
const CHECK_TONE = { not_started: "muted", pending: "amber", passed: "good", failed: "bad" } as const;
const REVIEW_TONE = { pending: "amber", approved: "good", rejected: "bad" } as const;
const CHECK_BUTTONS: { value: CheckStatus; label: string }[] = [
  { value: "passed", label: "Pass" },
  { value: "failed", label: "Fail" },
  { value: "pending", label: "In progress" },
];

type Doc = { id: string; kind: string; status: ReviewStatus; storage_path: string };

export default async function WorkerVerificationPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole("admin");
  const status = asReviewStatus((await searchParams).status);
  const supabase = await createClient();

  const { data: workers } = await supabase
    .from("workers")
    .select(
      "id, full_name, city, experience, status, id_check, skill_check, reference_check, created_at, profiles(phone), worker_roles(roles(name)), worker_documents(id, kind, status, storage_path)",
    )
    .eq("status", status)
    .order("created_at", { ascending: true });

  // Short-lived links so the admin can open each private document.
  const paths = (workers ?? []).flatMap((w) => (w.worker_documents as Doc[]).map((d) => d.storage_path));
  const links = new Map<string, string>();
  if (paths.length > 0) {
    const { data } = await supabase.storage.from(DOCUMENT_BUCKET).createSignedUrls(paths, 600);
    for (const s of data ?? []) if (s.path && s.signedUrl) links.set(s.path, s.signedUrl);
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">WORKER VERIFICATION</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          Workers
        </h1>
      </div>
      <StatusTabs base="/admin/verification" current={status} />

      {(workers ?? []).length === 0 && <p className="body-lg">Nobody in this list.</p>}

      {(workers ?? []).map((w) => {
        const phone = (w.profiles as unknown as { phone: string | null } | null)?.phone;
        const roles = (w.worker_roles as unknown as { roles: { name: string } }[]).map((r) => r.roles.name);
        const docs = w.worker_documents as Doc[];
        const canApprove = w.id_check === "passed" && w.skill_check === "passed";

        return (
          <article key={w.id} className="panel admin-card">
            <header className="admin-card-head">
              <div>
                <h2 className="panel-title" style={{ margin: 0 }}>
                  {w.full_name}
                </h2>
                <div className="admin-meta">
                  {phone ? <a href={`tel:${phone}`}>{phone}</a> : "No phone"} · {w.city} ·{" "}
                  {en.experience[w.experience as keyof typeof en.experience]} · registered{" "}
                  {new Date(w.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </div>
                <div className="admin-meta">{roles.join(", ") || "No skills selected"}</div>
              </div>
              <StatusPill tone={REVIEW_TONE[w.status as ReviewStatus]}>{w.status}</StatusPill>
            </header>

            <ul className="rows">
              {CHECKS.map((c) => {
                const value = w[c.key] as CheckStatus;
                return (
                  <li key={c.key} className="row row-wrap">
                    <div>
                      <div style={{ fontWeight: 600 }}>{c.label}</div>
                      <div className="admin-meta">{c.note}</div>
                    </div>
                    <div className="row-actions">
                      <StatusPill tone={CHECK_TONE[value]}>{en.home.checkStatus[value]}</StatusPill>
                      <form action={setWorkerCheck} className="btn-set">
                        <input type="hidden" name="worker_id" value={w.id} />
                        <input type="hidden" name="check" value={c.key} />
                        {CHECK_BUTTONS.filter((b) => b.value !== value).map((b) => (
                          <button key={b.value} name="value" value={b.value} className="btn-mini">
                            {b.label}
                          </button>
                        ))}
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="stack" style={{ gap: 8 }}>
              <div style={{ fontWeight: 600 }}>Documents</div>
              {docs.length === 0 && <div className="admin-meta">Nothing uploaded.</div>}
              {docs.map((d) => (
                <div key={d.id} className="row row-wrap">
                  <div>
                    {links.has(d.storage_path) ? (
                      <a href={links.get(d.storage_path)} target="_blank" rel="noreferrer">
                        Open {en.home.docKind[d.kind as keyof typeof en.home.docKind].toLowerCase()}
                      </a>
                    ) : (
                      <span className="admin-meta">File not found in storage</span>
                    )}
                  </div>
                  <div className="row-actions">
                    <StatusPill tone={REVIEW_TONE[d.status]}>{en.home.docStatus[d.status]}</StatusPill>
                    <form action={setDocumentStatus} className="btn-set">
                      <input type="hidden" name="document_id" value={d.id} />
                      {d.status !== "approved" && (
                        <button name="status" value="approved" className="btn-mini">
                          Accept
                        </button>
                      )}
                      {d.status !== "rejected" && (
                        <button name="status" value="rejected" className="btn-mini">
                          Reject
                        </button>
                      )}
                    </form>
                  </div>
                </div>
              ))}
            </div>

            <form action={setWorkerStatus} className="admin-decision">
              <input type="hidden" name="worker_id" value={w.id} />
              {w.status !== "approved" && (
                <button name="status" value="approved" className="btn-decide btn-approve" disabled={!canApprove}>
                  Approve worker
                </button>
              )}
              {w.status !== "rejected" && (
                <button name="status" value="rejected" className="btn-decide">
                  Reject
                </button>
              )}
              {w.status !== "pending" && (
                <button name="status" value="pending" className="btn-decide">
                  Move back to waiting
                </button>
              )}
              {!canApprove && w.status !== "approved" && (
                <span className="admin-meta">Approval needs the ID and skill checks passed.</span>
              )}
            </form>
          </article>
        );
      })}
    </div>
  );
}
