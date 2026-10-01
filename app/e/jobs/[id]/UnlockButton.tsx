"use client";

import Link from "next/link";
import { useActionState } from "react";
import { unlockCandidate, type ActionState } from "../../actions";

/** Shows the exact charge on the button, so there is nothing to find out afterwards. */
export default function UnlockButton({ applicationId, total, breakdown }: { applicationId: string; total: string; breakdown: string }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(unlockCandidate, {});

  return (
    <form action={formAction} className="stack" style={{ gap: 8, alignItems: "flex-start" }}>
      <input type="hidden" name="application_id" value={applicationId} />
      <button className="btn-decide btn-approve" disabled={pending}>
        {pending ? "Unlocking…" : `Unlock contact · ${total}`}
      </button>
      <span className="admin-meta">{breakdown}. Charged once per worker, from your wallet.</span>
      {state.error && (
        <p role="alert" className="form-error">
          {state.error} {state.error.includes("Add money") && <Link href="/e/wallet">Go to wallet</Link>}
        </p>
      )}
    </form>
  );
}
