"use client";

import { useState, type FormEvent } from "react";
import ChipGroup from "@/components/ChipGroup";
import CheckCircle from "@/components/CheckCircle";

const COMPANY_FIELDS = [
  { label: "Company name", autoComplete: "organization", required: true },
  { label: "Contact person", autoComplete: "name", required: true },
  { label: "Mobile", type: "tel", autoComplete: "tel", required: true },
  { label: "Email", type: "email", autoComplete: "email" },
];

const ROLES = ["Driver (LMV)", "Driver (commercial)", "Forklift operator", "Warehouse helper", "Picker / packer", "Supervisor", "Construction", "Factory / machine", "Security", "Hospitality", "Other"];

export default function EmployerForm() {
  const [sent, setSent] = useState(false);
  const [qty, setQty] = useState(1);
  const [type, setType] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [urgency, setUrgency] = useState<string[]>([]);
  const [city, setCity] = useState<string[]>([]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    window.scrollTo(0, 0);
  };

  if (sent) {
    return (
      <div role="status" className="success-card">
        <div className="success-title">Requirement received.</div>
        <div className="success-body">
          We&apos;ll share matching verified profiles with you. Each shows which checks it passed, and the per-hire fee
          is shown before you confirm anyone.
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="stack" style={{ gap: 40 }}>
      <div className="stack" style={{ gap: 20 }}>
        <div className="section-rule">01 · COMPANY</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: 20 }}>
          {COMPANY_FIELDS.map((f) => (
            <label key={f.label} className="field-label">
              {f.label}
              <input className="field" type={f.type} required={f.required} autoComplete={f.autoComplete} />
            </label>
          ))}
          <label className="field-label">
            <span>
              GST / PAN <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span>
            </span>
            <input className="field" style={{ textTransform: "uppercase" }} />
          </label>
        </div>
        <ChipGroup label="Company type" options={["MSME", "Contractor", "Manufacturer", "Logistics", "Other"]} value={type} onChange={setType} />
      </div>

      <div className="stack" style={{ gap: 24 }}>
        <div className="section-rule">02 · HIRING NEED</div>
        <ChipGroup label="Roles needed" multi options={ROLES} value={roles} onChange={setRoles} />
        <ChipGroup label="How soon" options={["Immediate", "This week", "Flexible"]} value={urgency} onChange={setUrgency} />
        <ChipGroup label="City" options={["Ahmedabad", "Vadodara", "Other"]} value={city} onChange={setCity} />
        <label className="field-label" style={{ maxWidth: 220 }}>
          How many people
          <div className="field-group">
            <button type="button" aria-label="Decrease" className="qty-btn" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              −
            </button>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
              className="qty-input"
            />
            <button type="button" aria-label="Increase" className="qty-btn" onClick={() => setQty((q) => q + 1)}>
              +
            </button>
          </div>
        </label>
      </div>

      <div className="stack" style={{ gap: 16 }}>
        <div className="note-card">
          <CheckCircle />
          <span style={{ fontSize: 15, lineHeight: 1.55 }}>
            You&apos;ll see the exact fee before you confirm any hire. No surprises.
          </span>
        </div>
        <button type="submit" className="submit-btn">
          Submit requirement
        </button>
        <p className="fine-print">
          By submitting you agree to the <a href="#">Employer Terms</a> and <a href="#">Privacy Policy</a>.
        </p>
      </div>
    </form>
  );
}
