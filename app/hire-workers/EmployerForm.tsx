"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signUpAgency, signUpEmployer, type FormState } from "@/app/actions/auth";
import ChipGroup from "@/components/ChipGroup";
import { EMPLOYER_COMPANY_TYPES } from "@/lib/agency";
import { en } from "@/lib/i18n/en";

const ROLES = ["Driver (LMV)", "Driver (commercial)", "Forklift operator", "Warehouse helper", "Picker / packer", "Supervisor", "Construction", "Factory / machine", "Security", "Hospitality", "Other"];

export default function EmployerForm({ agency = false }: { agency?: boolean }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(agency ? signUpAgency : signUpEmployer, {});
  const [qty, setQty] = useState(1);
  const [type, setType] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [urgency, setUrgency] = useState<string[]>([]);
  const [city, setCity] = useState<string[]>([]);
  const f = state.fields ?? {};

  const hiringDetails = (
    <div className="stack hiring-details">
      <ChipGroup label="Roles needed (optional)" multi name="need_role" options={ROLES} value={roles} onChange={setRoles} />
      <ChipGroup label="How soon (optional)" name="urgency" options={["Immediate", "This week", "Flexible"]} value={urgency} onChange={setUrgency} />
      <label className="field-label" style={{ maxWidth: 220 }}>
        How many people
        <div className="field-group">
          <button type="button" aria-label="Decrease" className="qty-btn" onClick={() => setQty((q) => Math.max(1, q - 1))}>
            −
          </button>
          <input
            type="number"
            name="quantity"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="qty-input"
          />
          <button type="button" aria-label="Increase" className="qty-btn" onClick={() => setQty((q) => q + 1)}>
            +
          </button>
        </div>
      </label>
    </div>
  );

  return (
    <form action={formAction} className="hiring-form">
      <div className="stack" style={{ gap: 20 }}>
        <h2 className="panel-title">{agency ? "Agency details" : "Company details"}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: 20 }}>
          <label className="field-label">
            {agency ? "Registered agency name" : "Company name"}
            <input className="field" name="company_name" required autoComplete="organization" defaultValue={f.company_name} />
          </label>
          <label className="field-label">
            Contact person
            <input className="field" name="contact_person" required autoComplete="name" defaultValue={f.contact_person} />
          </label>
          <label className="field-label">
            Mobile
            <input className="field" name="phone" type="tel" required autoComplete="tel" defaultValue={f.phone} />
          </label>
          <label className="field-label">
            <span>
              GST / PAN <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span>
            </span>
            <input className="field" name="gst_pan" style={{ textTransform: "uppercase" }} defaultValue={f.gst_pan} />
          </label>
        </div>
        {!agency && <ChipGroup label="Company type" name="company_type" options={EMPLOYER_COMPANY_TYPES} value={type} onChange={setType} />}
      </div>

      <div className="stack" style={{ gap: 24 }}>
        <h2 className="panel-title">Hiring needs</h2>
        <ChipGroup label="Hiring city" name="city" options={["Ahmedabad", "Vadodara", "Other"]} value={city} onChange={setCity} />
        {agency ? (
          <details className="more-work">
            <summary>Add hiring details (optional)</summary>
            {hiringDetails}
          </details>
        ) : hiringDetails}
      </div>

      <div className="stack" style={{ gap: 20 }}>
        <h2 className="panel-title">Login details</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: 20 }}>
          <label className="field-label">
            Email
            <input className="field" name="email" type="email" required autoComplete="email" defaultValue={f.email} />
          </label>
          <label className="field-label">
            Password
            <input className="field" name="password" type="password" required minLength={8} autoComplete="new-password" />
            <span className="field-hint">At least 8 characters. You will use it to log in.</span>
          </label>
        </div>
      </div>

      <div className="stack" style={{ gap: 16 }}>
        {state.error && (
          <p role="alert" className="form-error">
            {en.errors[state.error]}
          </p>
        )}
        <button type="submit" className="submit-btn" disabled={pending}>
          {pending ? "Submitting…" : agency ? "Register agency" : "Submit requirement"}
        </button>
        <p className="fine-print">
          By submitting you agree to the <Link href="/legal/terms">Terms</Link> and <Link href="/legal/privacy">Privacy Policy</Link>.
        </p>
      </div>
    </form>
  );
}
