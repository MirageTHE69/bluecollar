import type { Metadata } from "next";
import StatusPill from "@/components/app/StatusPill";
import StatusTabs, { asReviewStatus, type ReviewStatus } from "@/components/app/StatusTabs";
import { requireRole } from "@/lib/auth/dal";
import { shortDate } from "@/lib/jobs";
import { formatInr } from "@/lib/pricing";
import { PAYMENT_PROOF_BUCKET } from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";
import ClaimActions from "./ClaimActions";
import RecordPaymentForm from "./RecordPaymentForm";

export const metadata: Metadata = { title: "Payments" };

const METHOD_LABEL: Record<string, string> = { upi: "UPI", bank_transfer: "Bank transfer", other: "Other" };
const TONE = { pending: "amber", approved: "good", rejected: "bad" } as const;

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireRole("admin");
  const status = asReviewStatus((await searchParams).status);
  const supabase = await createClient();

  const [{ data: claims }, { data: employers }] = await Promise.all([
    supabase
      .from("payment_claims")
      .select("id, employer_id, amount_paise, method, utr, paid_on, screenshot_path, status, reject_reason, reviewed_at, created_at, employers(company_name, contact_person)")
      .eq("status", status)
      .order("created_at", { ascending: status === "pending" })
      .limit(200),
    supabase.from("employers").select("id, company_name").eq("status", "approved").order("company_name"),
  ]);

  const paths = (claims ?? []).map((c) => c.screenshot_path as string | null).filter((p): p is string => Boolean(p));
  const links = new Map<string, string>();
  if (paths.length > 0) {
    const { data } = await supabase.storage.from(PAYMENT_PROOF_BUCKET).createSignedUrls(paths, 600);
    for (const s of data ?? []) if (s.path && s.signedUrl) links.set(s.path, s.signedUrl);
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">PAYMENTS</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          Payments
        </h1>
        <p className="body-lg">Check each claim against the bank statement before crediting. A reference number can be credited only once.</p>
      </div>
      <StatusTabs base="/admin/payments" current={status} />

      {(claims ?? []).length === 0 && <p className="body-lg">Nothing in this list.</p>}

      {(claims ?? []).map((c) => {
        const employer = c.employers as unknown as { company_name: string; contact_person: string } | null;
        const amount = formatInr(Number(c.amount_paise));
        return (
          <article key={c.id} className="panel admin-card">
            <header className="admin-card-head">
              <div>
                <h2 className="panel-title" style={{ margin: 0 }}>
                  {amount} · {employer?.company_name}
                </h2>
                <div className="admin-meta">
                  {METHOD_LABEL[c.method]} · reference <strong>{c.utr}</strong> · paid {shortDate(c.paid_on)} · submitted {shortDate(c.created_at)}
                </div>
                {c.screenshot_path && (
                  <div className="admin-meta">
                    {links.has(c.screenshot_path) ? (
                      <a href={links.get(c.screenshot_path)} target="_blank" rel="noreferrer">
                        Open screenshot
                      </a>
                    ) : (
                      "Screenshot not found in storage"
                    )}
                  </div>
                )}
                {c.status === "rejected" && <div className="admin-meta">Reason: {c.reject_reason}</div>}
              </div>
              <StatusPill tone={TONE[c.status as ReviewStatus]}>{c.status}</StatusPill>
            </header>
            {c.status === "pending" && <ClaimActions claimId={c.id} amount={amount} />}
          </article>
        );
      })}

      <section className="panel">
        <h2 className="panel-title">Record a payment the employer did not submit</h2>
        <p className="admin-meta">Use this when money shows up in the bank statement with no matching claim.</p>
        <RecordPaymentForm employers={(employers ?? []).map((e) => ({ id: e.id, name: e.company_name }))} today={new Date().toISOString().slice(0, 10)} />
      </section>
    </div>
  );
}
