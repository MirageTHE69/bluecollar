"use client";

import { useActionState } from "react";
import { approveClaim, rejectClaim, type AdminState } from "../actions";

/** Approve credits the wallet; reject needs a reason the employer will see. */
export default function ClaimActions({ claimId, amount }: { claimId: string; amount: string }) {
  const [approveState, approve, approving] = useActionState<AdminState, FormData>(approveClaim, {});
  const [rejectState, reject, rejecting] = useActionState<AdminState, FormData>(rejectClaim, {});
  const error = approveState.error || rejectState.error;

  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="admin-decision">
        <form action={approve}>
          <input type="hidden" name="claim_id" value={claimId} />
          <button className="btn-decide btn-approve" disabled={approving || rejecting}>
            {approving ? "Crediting…" : `Money received · credit ${amount}`}
          </button>
        </form>
        <form action={reject} className="reject-form">
          <input type="hidden" name="claim_id" value={claimId} />
          <input className="field reason" name="reason" required maxLength={300} placeholder="Reason, e.g. not in bank statement" aria-label="Reason for rejecting" />
          <button className="btn-decide" disabled={approving || rejecting}>
            Reject
          </button>
        </form>
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
    </div>
  );
}
