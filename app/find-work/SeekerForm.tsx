"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { signUpWorker, type FormState } from "@/app/actions/auth";
import ChipGroup from "@/components/ChipGroup";
import type { RoleOption, SectorOption } from "@/lib/data/taxonomy";
import type { Dictionary } from "@/lib/i18n/en";
import { uploadWorkerDocument } from "@/lib/upload-document";

type Props = {
  dict: Dictionary;
  launchRoles: RoleOption[];
  sectors: SectorOption[];
};

const CITIES = ["Ahmedabad", "Vadodara", "Other"];
const EXPERIENCE = ["fresher", "1_3", "3_plus"] as const;

export default function SeekerForm({ dict, launchRoles, sectors }: Props) {
  const t = dict.signup;
  const router = useRouter();
  const [state, formAction, pending] = useActionState<FormState, FormData>(signUpWorker, {});

  const [skills, setSkills] = useState<string[]>([]);
  const [exp, setExp] = useState<string[]>([]);
  const [city, setCity] = useState<string[]>([]);
  const [sector, setSector] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);
  const finishing = useRef(false);

  const roleOption = (r: RoleOption) => ({ value: String(r.id), label: dict.roles[r.name] ?? r.name });
  const sectorRoles = sectors.find((s) => s.name === sector)?.roles ?? [];

  // Once the account exists, upload the document from the browser, then go home.
  useEffect(() => {
    if (!state.ok || !state.userId || finishing.current) return;
    finishing.current = true;
    (async () => {
      if (file) {
        setUploading(true);
        const failed = await uploadWorkerDocument(state.userId!, file);
        setUploading(false);
        if (failed) {
          setUploadFailed(true);
          return;
        }
      }
      router.replace("/w");
    })();
  }, [state, file, router]);

  if (uploadFailed) {
    return (
      <div role="status" className="success-card">
        <div className="success-body">{t.uploadFailed}</div>
        <button type="button" className="submit-btn" onClick={() => router.replace("/w")}>
          {dict.common.home}
        </button>
      </div>
    );
  }

  const busy = pending || uploading || state.ok;

  return (
    <form action={formAction} className="stack" style={{ gap: 32 }}>
      <label className="field-label">
        {t.fullName}
        <input className="field" name="full_name" required autoComplete="name" defaultValue={state.fields?.full_name} />
      </label>
      <label className="field-label">
        {t.mobile}
        <div className="field-group">
          <span className="phone-prefix">+91</span>
          <input
            type="tel"
            name="phone"
            inputMode="numeric"
            required
            autoComplete="tel-national"
            maxLength={10}
            pattern="[6-9][0-9]{9}"
            className="phone-input"
            defaultValue={state.fields?.phone}
          />
        </div>
      </label>
      <label className="field-label">
        {t.email}
        <input className="field" type="email" name="email" required autoComplete="email" defaultValue={state.fields?.email} />
      </label>
      <label className="field-label">
        {t.password}
        <input className="field" type="password" name="password" required minLength={8} autoComplete="new-password" />
        <span className="field-hint">{t.passwordHint}</span>
      </label>

      <ChipGroup label={t.skill} multi name="role" options={launchRoles.map(roleOption)} value={skills} onChange={setSkills} />

      {sectors.length > 0 && (
        <details className="more-work">
          <summary>{t.moreWork}</summary>
          <div className="stack" style={{ gap: 16, paddingTop: 16 }}>
            <select className="field" value={sector} onChange={(e) => setSector(e.target.value)} aria-label={t.chooseSector}>
              <option value="">{t.chooseSector}</option>
              {sectors.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            {sectorRoles.length > 0 && (
              <ChipGroup label={sector} multi options={sectorRoles.map(roleOption)} value={skills} onChange={setSkills} />
            )}
          </div>
        </details>
      )}

      <ChipGroup
        label={t.experience}
        name="experience"
        options={EXPERIENCE.map((e) => ({ value: e, label: dict.experience[e] }))}
        value={exp}
        onChange={setExp}
      />
      <ChipGroup
        label={t.city}
        name="city"
        options={CITIES.map((c) => ({ value: c, label: dict.cities[c] ?? c }))}
        value={city}
        onChange={setCity}
      />

      <div className="upload-box">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <span style={{ fontWeight: 700, fontSize: 17 }}>{t.idTitle}</span>
          <span style={{ fontSize: 14, color: "var(--muted)" }}>{dict.common.optional}</span>
        </div>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: "var(--text-2)" }}>{t.idBody}</p>
        <label className="upload-btn">
          {file ? `✓ ${file.name}` : t.upload}
          <input type="file" accept="image/jpeg,image/png,image/webp,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
      </div>

      {state.error && (
        <p role="alert" className="form-error">
          {dict.errors[state.error]}
        </p>
      )}

      <button type="submit" className="submit-btn" disabled={busy}>
        {uploading ? t.uploading : pending ? t.submitting : t.submit}
      </button>
      <p className="fine-print" style={{ marginTop: -16 }}>
        {t.termsBefore} <a href="#">{t.workerTerms}</a> {t.and} <a href="#">{t.privacy}</a>.
      </p>
    </form>
  );
}
