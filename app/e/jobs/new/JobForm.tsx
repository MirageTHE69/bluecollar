"use client";

import { useActionState, useState } from "react";
import ChipGroup from "@/components/ChipGroup";
import RolePicker from "@/components/RolePicker";
import type { RoleOption, SectorOption } from "@/lib/data/taxonomy";
import { createJob, type ActionState } from "../../actions";

const URGENCY = [
  { value: "immediate", label: "Immediate" },
  { value: "this_week", label: "This week" },
  { value: "flexible", label: "Flexible" },
];

export default function JobForm({ launchRoles, sectors }: { launchRoles: RoleOption[]; sectors: SectorOption[] }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createJob, {});
  const [role, setRole] = useState<string[]>([]);
  const [urgency, setUrgency] = useState<string[]>(["flexible"]);
  const [city, setCity] = useState<string[]>([]);
  const f = state.fields ?? {};

  return (
    <form action={formAction} className="stack" style={{ gap: 32 }}>
      <RolePicker
        label="Role you are hiring for"
        moreLabel="Other roles"
        chooseSectorLabel="Choose a sector"
        launchRoles={launchRoles}
        sectors={sectors}
        value={role}
        onChange={setRole}
        name="role"
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: 20 }}>
        <label className="field-label">
          How many people
          <input className="field" name="quantity" type="number" min={1} max={500} required defaultValue={f.quantity || 1} />
        </label>
        <label className="field-label">
          <span>
            For how many months <span className="field-hint">(optional)</span>
          </span>
          <input className="field" name="duration_months" type="number" min={1} max={60} defaultValue={f.duration_months} />
        </label>
      </div>

      <ChipGroup label="How soon" name="urgency" options={URGENCY} value={urgency} onChange={setUrgency} />
      <ChipGroup label="City" name="city" options={["Ahmedabad", "Vadodara", "Other"]} value={city} onChange={setCity} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: 20 }}>
        <label className="field-label">
          <span>
            Monthly wage from (₹) <span className="field-hint">(optional)</span>
          </span>
          <input className="field" name="wage_min" type="number" min={0} step={500} defaultValue={f.wage_min} />
        </label>
        <label className="field-label">
          <span>
            Monthly wage up to (₹) <span className="field-hint">(optional)</span>
          </span>
          <input className="field" name="wage_max" type="number" min={0} step={500} defaultValue={f.wage_max} />
        </label>
      </div>

      <label className="field-label">
        <span>
          Anything workers should know <span className="field-hint">(optional)</span>
        </span>
        <textarea className="field" name="description" rows={4} maxLength={2000} defaultValue={f.description} style={{ padding: "14px 16px", lineHeight: 1.5 }} />
        <span className="field-hint">Shift timings, vehicle type, location. Do not include your company name or phone number; workers see those only after you unlock them.</span>
      </label>

      {state.error && (
        <p role="alert" className="form-error">
          {state.error}
        </p>
      )}
      <button type="submit" className="submit-btn" disabled={pending}>
        {pending ? "Posting…" : "Post job"}
      </button>
      <p className="fine-print">Posting is free. You pay only when you unlock a candidate's contact or confirm a hire.</p>
    </form>
  );
}
