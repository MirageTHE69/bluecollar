"use client";

import { useActionState } from "react";
import { recordPayment, type AdminState } from "../actions";

export default function RecordPaymentForm({ employers, today }: { employers: { id: string; name: string }[]; today: string }) {
  const [state, formAction, pending] = useActionState<AdminState, FormData>(recordPayment, {});

  return (
    <form action={formAction} className="stack" style={{ gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", gap: 16 }}>
        <label className="field-label">
          Employer
          <select className="field" name="employer_id" required defaultValue="" style={{ padding: "0 14px" }}>
            <option value="" disabled>
              Choose…
            </option>
            {employers.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field-label">
          Amount received (₹)
          <input className="field" name="amount" type="number" min={1} step={1} required />
        </label>
        <label className="field-label">
          Paid by
          <select className="field" name="method" defaultValue="upi" style={{ padding: "0 14px" }}>
            <option value="upi">UPI</option>
            <option value="bank_transfer">Bank transfer</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="field-label">
          UTR / reference
          <input className="field" name="utr" required minLength={6} maxLength={40} autoComplete="off" />
        </label>
        <label className="field-label">
          Date paid
          <input className="field" name="paid_on" type="date" required max={today} defaultValue={today} />
        </label>
      </div>
      {state.error && (
        <p role="alert" className="form-error">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="form-ok">
          Payment recorded and wallet credited.
        </p>
      )}
      <button className="btn-decide btn-approve" style={{ alignSelf: "flex-start" }} disabled={pending}>
        {pending ? "Recording…" : "Record payment and credit wallet"}
      </button>
    </form>
  );
}
