"use client";

import { useState, type FormEvent } from "react";
import CheckCircle from "@/components/CheckCircle";

export default function ContactForm() {
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  if (sent) {
    return (
      <div role="status" className="success-card" style={{ borderRadius: 10, flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <CheckCircle size={32} stroke={1.5} check={2} />
        <div className="stack" style={{ gap: 6 }}>
          <div style={{ fontWeight: 700, fontSize: 18 }}>Message received</div>
          <div style={{ fontSize: 15, color: "var(--text-3)", lineHeight: 1.55 }}>
            Thanks. A member of the team will get back to you within one working day.
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="stack" style={{ gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: 20 }}>
        <label className="field-label">
          Name
          <input className="field" required name="name" autoComplete="name" />
        </label>
        <label className="field-label">
          Phone
          <input className="field" type="tel" name="phone" autoComplete="tel" />
        </label>
      </div>
      <label className="field-label">
        Email
        <input className="field" type="email" required name="email" autoComplete="email" />
      </label>
      <label className="field-label">
        I am a
        <select className="field" name="role" style={{ padding: "0 14px" }}>
          <option>Job Seeker</option>
          <option>Employer</option>
          <option>Other</option>
        </select>
      </label>
      <label className="field-label">
        Message
        <textarea className="field" required name="message" rows={5} />
      </label>
      <button type="submit" className="submit-btn" style={{ alignSelf: "flex-start", minHeight: 56, padding: "0 32px", borderRadius: 6, fontWeight: 600, fontSize: 17 }}>
        Send message
      </button>
    </form>
  );
}
