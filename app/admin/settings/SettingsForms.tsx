"use client";

import { useActionState } from "react";
import { savePaymentDetails, savePricing, type AdminState } from "../actions";

type Details = { upi_id: string; payee_name: string; bank_name: string; account_number: string; ifsc: string };
type Price = { level: string; label: string; unlock: number; success: number; monthly: number };

function Result({ state, saved }: { state: AdminState; saved: string }) {
  if (state.error) {
    return (
      <p role="alert" className="form-error">
        {state.error}
      </p>
    );
  }
  return state.ok ? (
    <p role="status" className="form-ok">
      {saved}
    </p>
  ) : null;
}

export function PaymentDetailsForm({ details }: { details: Details }) {
  const [state, formAction, pending] = useActionState<AdminState, FormData>(savePaymentDetails, {});
  const fields: [keyof Details, string][] = [
    ["upi_id", "UPI ID"],
    ["payee_name", "Payee name (as on the account)"],
    ["bank_name", "Bank name"],
    ["account_number", "Account number"],
    ["ifsc", "IFSC"],
  ];
  return (
    <form action={formAction} className="stack" style={{ gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: 16 }}>
        {fields.map(([name, label]) => (
          <label key={name} className="field-label">
            {label}
            <input className="field" name={name} defaultValue={details[name].includes("[") ? "" : details[name]} autoComplete="off" />
          </label>
        ))}
      </div>
      <Result state={state} saved="Saved. Employers now see these details on their Add money screen." />
      <button className="btn-decide btn-approve" style={{ alignSelf: "flex-start" }} disabled={pending}>
        {pending ? "Saving…" : "Save payment details"}
      </button>
    </form>
  );
}

export function PricingForm({ prices }: { prices: Price[] }) {
  const [state, formAction, pending] = useActionState<AdminState, FormData>(savePricing, {});
  return (
    <form action={formAction} className="stack" style={{ gap: 16 }}>
      <div className="table-wrap">
        <table className="price-grid">
          <thead>
            <tr>
              <th scope="col">Skill level</th>
              <th scope="col">Contact unlock (₹)</th>
              <th scope="col">Hire fee, base (₹)</th>
              <th scope="col">Monthly per worker (₹)</th>
            </tr>
          </thead>
          <tbody>
            {prices.map((p) => (
              <tr key={p.level}>
                <th scope="row">{p.label}</th>
                {(["unlock", "success", "monthly"] as const).map((k) => (
                  <td key={k}>
                    <input
                      className="field"
                      type="number"
                      min={0}
                      step={1}
                      required
                      name={`${p.level}.${k}`}
                      defaultValue={p[k]}
                      aria-label={`${p.label} ${k} fee in rupees`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Result state={state} saved="Saved. New unlocks and hires use these prices; past charges are unchanged." />
      <button className="btn-decide btn-approve" style={{ alignSelf: "flex-start" }} disabled={pending}>
        {pending ? "Saving…" : "Save prices"}
      </button>
    </form>
  );
}
