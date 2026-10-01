"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n/en";
import { uploadWorkerDocument, type UploadError } from "@/lib/upload-document";

export default function DocumentUpload({ userId, dict }: { userId: string; dict: Dictionary }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<UploadError | null>(null);
  const [done, setDone] = useState(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    const failed = await uploadWorkerDocument(userId, file);
    setBusy(false);
    setError(failed);
    if (!failed) {
      setDone(true);
      router.refresh();
    }
  }

  return (
    <div className="stack" style={{ gap: 10, alignItems: "flex-start" }}>
      <label className="upload-btn" aria-busy={busy}>
        {busy ? dict.signup.uploading : dict.home.addDoc}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,.pdf"
          disabled={busy}
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {error && (
        <p role="alert" className="form-error">
          {dict.upload[error]}
        </p>
      )}
      {done && !error && (
        <p role="status" style={{ margin: 0, fontSize: 15, color: "var(--cobalt)" }}>
          {dict.home.uploaded}
        </p>
      )}
    </div>
  );
}
