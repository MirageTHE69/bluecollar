"use client";

import { useState, type FormEvent } from "react";
import ChipGroup from "@/components/ChipGroup";

const SKILLS = ["Driver", "Forklift operator", "Warehouse helper", "Picker / packer", "Loader", "Construction", "Factory / machine", "Hotel / kitchen", "Security guard", "Housekeeping", "Delivery rider", "Electrician", "Plumber", "Welder"];

export default function SeekerForm() {
  const [sent, setSent] = useState(false);
  const [file, setFile] = useState<string | null>(null);
  const [skill, setSkill] = useState<string[]>([]);
  const [exp, setExp] = useState<string[]>([]);
  const [city, setCity] = useState<string[]>([]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    window.scrollTo(0, 0);
  };

  if (sent) {
    return (
      <div role="status" className="success-card">
        <div className="success-title">You&apos;re registered.</div>
        <div className="success-body">
          Next step is verification. Our team will call you on your mobile number to confirm your skill. Keep your ID
          or licence ready.
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="stack" style={{ gap: 32 }}>
      <label className="field-label">
        Full name
        <input className="field" required autoComplete="name" />
      </label>
      <label className="field-label">
        Mobile number
        <div className="field-group">
          <span className="phone-prefix">+91</span>
          <input type="tel" inputMode="numeric" required autoComplete="tel-national" maxLength={10} className="phone-input" />
        </div>
      </label>
      <ChipGroup label="Your skill (pick one or more)" multi options={SKILLS} value={skill} onChange={setSkill} />
      <ChipGroup label="Experience" options={["Fresher", "1–3 yrs", "3+ yrs"]} value={exp} onChange={setExp} />
      <ChipGroup label="City" options={["Ahmedabad", "Vadodara", "Other"]} value={city} onChange={setCity} />

      <div className="upload-box">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <span style={{ fontWeight: 700, fontSize: 17 }}>ID or driving licence</span>
          <span style={{ fontSize: 14, color: "var(--muted)" }}>Optional</span>
        </div>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: "var(--text-2)" }}>
          This is how we verify you. It&apos;s what gets you seen by employers faster. Employers see that your ID was
          checked, not the document itself.
        </p>
        <label className="upload-btn">
          {file ? `✓ ${file}` : "Upload photo or PDF"}
          <input type="file" accept="image/*,.pdf" onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)} />
        </label>
      </div>

      <button type="submit" className="submit-btn">
        Register
      </button>
      <p className="fine-print" style={{ marginTop: -16 }}>
        By registering you agree to the <a href="#">Worker Terms</a> and <a href="#">Privacy Policy</a>.
      </p>
    </form>
  );
}
