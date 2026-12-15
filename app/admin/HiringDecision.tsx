"use client";

import { useActionState } from "react";
import type { ReviewStatus } from "@/components/app/StatusTabs";
import { setEmployerStatus } from "./actions";

export default function HiringDecision({ id, status, agency }: { id: string; status: ReviewStatus; agency: boolean }) {
  const [state, action, pending] = useActionState(setEmployerStatus, {});

  return (
    <form action={action} aria-busy={pending}>
      <input type="hidden" name="employer_id" value={id} />
      <div className="admin-decision">
        {status !== "approved" && (
          <button name="status" value="approved" className="btn-decide btn-approve" disabled={pending}>
            {agency ? "Approve agency" : "Approve employer"}
          </button>
        )}
        {status !== "rejected" && <button name="status" value="rejected" className="btn-decide" disabled={pending}>Reject</button>}
        {status !== "pending" && <button name="status" value="pending" className="btn-decide" disabled={pending}>Move back to waiting</button>}
      </div>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
    </form>
  );
}
