import type { Metadata } from "next";
import QRCode from "qrcode";
import StatusPill from "@/components/app/StatusPill";
import { requireRole } from "@/lib/auth/dal";
import { shortDate } from "@/lib/jobs";
import { formatInr } from "@/lib/pricing";
import { getPaymentSettings, isPlaceholder } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import ClaimForm from "./ClaimForm";

export const metadata: Metadata = { title: "Wallet" };

const KIND_LABEL: Record<string, string> = {
  topup: "Money added",
  bonus: "Credit pack bonus",
  unlock: "Contact unlock",
  success_fee: "Hire fee",
  deployment_fee: "Monthly deployment fee",
  adjustment: "Adjustment",
  reversal: "Reversal",
};
const METHOD_LABEL: Record<string, string> = { upi: "UPI", bank_transfer: "Bank transfer", other: "Other" };
const CLAIM_TONE = { pending: "amber", approved: "good", rejected: "bad" } as const;
const CLAIM_LABEL = { pending: "Being checked", approved: "Confirmed", rejected: "Not confirmed" } as const;

export default async function WalletPage() {
  const profile = await requireRole("employer");
  const supabase = await createClient();

  const [{ data: balance }, { data: ledger }, { data: claims }, { data: invoices }, settings] = await Promise.all([
    supabase.rpc("wallet_balance"),
    supabase.from("wallet_ledger").select("id, amount_paise, kind, note, created_at").order("id", { ascending: false }).limit(100),
    supabase
      .from("payment_claims")
      .select("id, amount_paise, method, utr, paid_on, status, reject_reason, created_at")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase.from("invoices").select("ledger_id, number"),
    getPaymentSettings(),
  ]);

  const { details, packs } = settings;
  const invoiceNumber = new Map((invoices ?? []).map((i) => [i.ledger_id as number, i.number as string]));
  const upiReady = !isPlaceholder(details.upi_id);
  const bankReady = !isPlaceholder(details.account_number);
  const qr = upiReady
    ? await QRCode.toString(`upi://pay?pa=${encodeURIComponent(details.upi_id)}&pn=${encodeURIComponent(details.payee_name)}&cu=INR`, {
        type: "svg",
        margin: 1,
        width: 180,
      })
    : null;

  return (
    <div className="stack" style={{ gap: 24, maxWidth: 820 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">WALLET</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          Balance: {formatInr(Number(balance ?? 0))}
        </h1>
        <p className="body-lg">Contact unlocks and hire fees are paid from this balance. Each charge shows fee and GST before you confirm it.</p>
      </div>

      <section className="panel">
        <h2 className="panel-title">Add money</h2>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "var(--text-2)" }}>
          Step 1: pay us by UPI or bank transfer. Step 2: tell us the reference number below. We confirm it against our bank statement and
          credit your wallet.
        </p>

        {upiReady || bankReady ? (
          <div className="pay-details">
            {qr && <div className="qr" aria-label="UPI QR code" dangerouslySetInnerHTML={{ __html: qr }} />}
            <ul className="rows" style={{ flex: 1, minWidth: 240 }}>
              {upiReady && (
                <li className="row">
                  <span>UPI ID</span>
                  <strong>{details.upi_id}</strong>
                </li>
              )}
              {!isPlaceholder(details.payee_name) && (
                <li className="row">
                  <span>Payee name</span>
                  <strong>{details.payee_name}</strong>
                </li>
              )}
              {bankReady && (
                <>
                  <li className="row">
                    <span>Bank</span>
                    <strong>{details.bank_name}</strong>
                  </li>
                  <li className="row">
                    <span>Account number</span>
                    <strong>{details.account_number}</strong>
                  </li>
                  <li className="row">
                    <span>IFSC</span>
                    <strong>{details.ifsc}</strong>
                  </li>
                </>
              )}
            </ul>
          </div>
        ) : (
          <p role="status" className="form-error" style={{ fontWeight: 400 }}>
            Our payment details are not published here yet. Please contact our team for the UPI ID or bank account to pay into.
          </p>
        )}

        <ClaimForm
          employerId={profile.id}
          packs={packs.map((p) => ({ pay: p.pay_paise / 100, credit: p.credit_paise / 100 }))}
          today={new Date().toISOString().slice(0, 10)}
        />
      </section>

      {(claims ?? []).length > 0 && (
        <section className="panel">
          <h2 className="panel-title">Payments you told us about</h2>
          <ul className="rows">
            {(claims ?? []).map((c) => (
              <li key={c.id} className="row row-wrap">
                <div>
                  <div style={{ fontWeight: 600 }}>{formatInr(Number(c.amount_paise))}</div>
                  <div className="admin-meta">
                    {METHOD_LABEL[c.method]} · {c.utr} · paid {shortDate(c.paid_on)}
                  </div>
                  {c.status === "rejected" && c.reject_reason && <div className="admin-meta">Reason: {c.reject_reason}</div>}
                </div>
                <StatusPill tone={CLAIM_TONE[c.status as keyof typeof CLAIM_TONE]}>{CLAIM_LABEL[c.status as keyof typeof CLAIM_LABEL]}</StatusPill>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="panel">
        <h2 className="panel-title">History</h2>
        {(ledger ?? []).length === 0 ? (
          <p style={{ margin: 0, fontSize: 15, color: "var(--text-2)" }}>Nothing yet. Credits and charges appear here.</p>
        ) : (
          <ul className="rows">
            {(ledger ?? []).map((l) => {
              const amount = Number(l.amount_paise);
              const invoice = invoiceNumber.get(l.id);
              return (
                <li key={l.id} className="row">
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--ink)" }}>{KIND_LABEL[l.kind] ?? l.kind}</div>
                    <div className="admin-meta">
                      {shortDate(l.created_at)}
                      {invoice && <> · Invoice {invoice}</>}
                    </div>
                  </div>
                  <span className={`amount ${amount >= 0 ? "is-credit" : "is-debit"}`}>
                    {amount >= 0 ? "+" : "−"}
                    {formatInr(Math.abs(amount))}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
