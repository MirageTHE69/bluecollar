import type { Metadata } from "next";
import StatusPill from "@/components/app/StatusPill";
import StatusTabs, { asReviewStatus, type ReviewStatus } from "@/components/app/StatusTabs";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { setEmployerStatus } from "../actions";

export const metadata: Metadata = { title: "Employer approval" };

const REVIEW_TONE = { pending: "amber", approved: "good", rejected: "bad" } as const;

type Need = { roles?: string[]; urgency?: string | null; quantity?: number } | null;

export default async function EmployerApprovalPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole("admin");
  const status = asReviewStatus((await searchParams).status);
  const supabase = await createClient();

  const { data: employers } = await supabase
    .from("employers")
    .select("id, company_name, contact_person, email, company_type, gst_pan, city, status, initial_need, created_at, profiles(phone)")
    .eq("status", status)
    .order("created_at", { ascending: true });

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">EMPLOYER APPROVAL</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          Employers
        </h1>
      </div>
      <StatusTabs base="/admin/employers" current={status} />

      {(employers ?? []).length === 0 && <p className="body-lg">Nobody in this list.</p>}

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

            <form action={setEmployerStatus} className="admin-decision">
              <input type="hidden" name="employer_id" value={e.id} />
              {e.status !== "approved" && (
                <button name="status" value="approved" className="btn-decide btn-approve">
                  Approve employer
                </button>
              )}
              {e.status !== "rejected" && (
                <button name="status" value="rejected" className="btn-decide">
                  Reject
                </button>
              )}
              {e.status !== "pending" && (
                <button name="status" value="pending" className="btn-decide">
                  Move back to waiting
                </button>
              )}
            </form>
          </article>
        );
      })}
    </div>
  );
}
