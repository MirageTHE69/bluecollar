"use client";

import { useActionState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import CheckCircle from "@/components/CheckCircle";
import { ENQUIRY_FORMS, type EnquiryField, type EnquiryKind } from "@/lib/enquiry-forms";
import { en } from "@/lib/i18n/en";

/** A business enquiry form, built from its spec in lib/enquiry-forms.ts. */
export default function EnquiryForm({ kind, note }: { kind: EnquiryKind; note?: string }) {
  const spec = ENQUIRY_FORMS[kind];
  const [state, formAction, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, {});
  const values = state.fields ?? {};

  if (state.ok) {
    return (
      <div role="status" className="success-card" style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <CheckCircle size={32} stroke={1.5} check={2} />
        <div className="stack" style={{ gap: 6 }}>
          <div style={{ fontWeight: 700, fontSize: 18 }}>Received</div>
          <div style={{ fontSize: 15, color: "var(--text-3)", lineHeight: 1.55 }}>{spec.done}</div>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="enq-form">
      <input type="hidden" name="kind" value={kind} />
      <div className="enq-grid">
        {(spec.fields as EnquiryField[]).map((f) => (
          <label key={f.name} className={`field-label${f.wide || f.type === "textarea" ? " is-wide" : ""}`}>
            <span>
              {f.label}
              {!f.required && f.type !== "textarea" && !f.label.includes("optional") && (
                <span className="field-hint"> (optional)</span>
              )}
            </span>
            <Control f={f} value={values[f.name]} />
            {f.hint && <span className="field-hint">{f.hint}</span>}
          </label>
        ))}
      </div>
      {state.error && (
        <p role="alert" className="form-error">
          {state.error === "NOT_CONFIGURED"
            ? "Online submissions are not open yet. Please call or email us."
            : state.error === "REQUIRED"
              ? "Please fill in every required field."
              : en.errors[state.error]}
        </p>
      )}
      <div className="enq-foot">
        <button type="submit" className="submit-btn" disabled={pending}>
          {pending ? "Sending…" : spec.submit}
        </button>
        {note && <p className="enq-note">{note}</p>}
      </div>
    </form>
  );
}

function Control({ f, value }: { f: EnquiryField; value?: string }) {
  const common = { name: f.name, required: f.required, defaultValue: value, className: "field" };
  if (f.type === "textarea") return <textarea {...common} rows={3} />;
  if (f.type === "select") {
    return (
      <select {...common} defaultValue={value ?? ""}>
        <option value="" disabled={f.required}>
          Select…
        </option>
        {f.options?.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    );
  }
  return (
    <input
      {...common}
      type={f.type}
      min={f.type === "number" ? 1 : undefined}
      inputMode={f.type === "tel" ? "tel" : f.type === "number" ? "numeric" : undefined}
      autoComplete={f.type === "email" ? "email" : f.type === "tel" ? "tel" : f.name === "name" ? "name" : undefined}
    />
  );
}
