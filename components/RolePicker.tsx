"use client";

import { useState } from "react";
import ChipGroup from "@/components/ChipGroup";
import type { RoleOption, SectorOption } from "@/lib/data/taxonomy";

type Props = {
  label: string;
  moreLabel: string;
  chooseSectorLabel: string;
  launchRoles: RoleOption[];
  sectors: SectorOption[];
  /** Selected role ids, as strings. */
  value: string[];
  onChange: (next: string[]) => void;
  multi?: boolean;
  /** Form field name the selected role ids are submitted under. */
  name: string;
  /** Translated role names, keyed by the stored English name. */
  translations?: Record<string, string>;
};

/** Launch roles as chips, with every other role one tap away, grouped by sector. */
export default function RolePicker({
  label,
  moreLabel,
  chooseSectorLabel,
  launchRoles,
  sectors,
  value,
  onChange,
  multi = false,
  name,
  translations = {},
}: Props) {
  const [sector, setSector] = useState("");
  const option = (r: RoleOption) => ({ value: String(r.id), label: translations[r.name] ?? r.name });
  const sectorRoles = sectors.find((s) => s.name === sector)?.roles ?? [];

  return (
    <div className="stack" style={{ gap: 16 }}>
      <ChipGroup label={label} multi={multi} name={name} options={launchRoles.map(option)} value={value} onChange={onChange} />
      {sectors.length > 0 && (
        <details className="more-work">
          <summary>{moreLabel}</summary>
          <div className="stack" style={{ gap: 16, paddingTop: 16 }}>
            <select className="field" value={sector} onChange={(e) => setSector(e.target.value)} aria-label={chooseSectorLabel}>
              <option value="">{chooseSectorLabel}</option>
              {sectors.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            {sectorRoles.length > 0 && (
              <ChipGroup label={sector} multi={multi} options={sectorRoles.map(option)} value={value} onChange={onChange} />
            )}
          </div>
        </details>
      )}
    </div>
  );
}
