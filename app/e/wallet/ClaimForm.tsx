"use client";

import { useActionState, useState } from "react";
import { PAYMENT_PROOF_BUCKET } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";
import { submitPaymentClaim, type ActionState } from "../actions";

type Pack = { pay: number; credit: number };

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export default function ClaimForm({ employerId, packs, today }: { employerId: string; packs: Pack[]; today: string }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(submitPaymentClaim, {});
  const [amount, setAmount] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const f = state.fields ?? {};

  // The screenshot goes straight to private storage; only its path is submitted.
  async function submit(form: FormData) {
    setFileError(null);
    if (file) {
      if (file.size > MAX_BYTES) return setFileError("The screenshot is larger than 5 MB.");
      if (!ALLOWED_TYPES.includes(file.type)) return setFileError("The screenshot must be a photo (JPG, PNG) or a PDF.");
      const extension = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : "bin";
      const path = `${employerId}/${Date.now()}.${extension}`;
      const { error } = await createClient().storage.from(PAYMENT_PROOF_BUCKET).upload(path, file, { contentType: file.type });
      if (error) return setFileError("The screenshot did not upload. Try again, or submit without it.");
      form.set("screenshot_path", path);
    }
    formAction(form);
  }

  if (state.ok) {
    return (
      <div role="status" className="success-card">
        <div className="success-title">Payment details received.</div>
        <div className="success-body">
          We check each payment against our bank statement, usually within one working day. Your balance updates as soon as it is confirmed.
        </div>
      </div>
    );
  }

  return (
    <form action={submit} className="stack" style={{ gap: 20 }}>
      {packs.length > 0 && (
        <div className="stack" style={{ gap: 10 }}>
          <span style={{ fontWeight: 600, fontSize: 16 }}>Credit packs</span>
          <div className="chip-row">
            {packs.map((p) => (
              <button
                key={p.pay}
                type="button"
                aria-pressed={amount === String(p.pay)}
                className={`chip pack${amount === String(p.pay) ? " is-on" : ""}`}
                onClick={() => setAmount(String(p.pay))}
              >
                Pay ₹{p.pay.toLocaleString("en-IN")} · get ₹{p.credit.toLocaleString("en-IN")}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: 20 }}>
        <label className="field-label">
          Amount you paid (₹)
          <input
            className="field"
            name="amount"
            type="number"
            min={100}
            step={1}
            required
            value={amount || f.amount || ""}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <label className="field-label">
          How you paid
          <select className="field" name="method" defaultValue={f.method || "upi"} style={{ padding: "0 14px" }}>
            <option value="upi">UPI</option>
            <option value="bank_transfer">Bank transfer (NEFT / IMPS / RTGS)</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="field-label">
          UTR / reference number
          <input className="field" name="utr" required minLength={6} maxLength={40} autoComplete="off" defaultValue={f.utr} />
        </label>
        <label className="field-label">
          Date paid
          <input className="field" name="paid_on" type="date" required max={today} defaultValue={f.paid_on || today} />
        </label>
      </div>

      <div className="stack" style={{ gap: 8, alignItems: "flex-start" }}>
        <label className="upload-btn">
          {file ? `✓ ${file.name}` : "Attach payment screenshot (optional)"}
          <input type="file" accept="image/jpeg,image/png,image/webp,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
      </div>

      {(fileError || state.error) && (
        <p role="alert" className="form-error">
          {fileError || state.error}
        </p>
      )}
      <button type="submit" className="submit-btn" disabled={pending}>
        {pending ? "Submitting…" : "I have paid. Submit for confirmation"}
      </button>
    </form>
  );
}
