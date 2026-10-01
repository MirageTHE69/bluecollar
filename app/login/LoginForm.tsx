"use client";

import { useActionState } from "react";
import { logIn, type FormState } from "@/app/actions/auth";
import type { Dictionary } from "@/lib/i18n/en";

export default function LoginForm({ dict }: { dict: Dictionary }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(logIn, {});

  return (
    <form action={formAction} className="stack" style={{ gap: 24 }}>
      <label className="field-label">
        {dict.signup.email}
        <input className="field" type="email" name="email" required autoComplete="email" defaultValue={state.fields?.email} />
      </label>
      <label className="field-label">
        {dict.signup.password}
        <input className="field" type="password" name="password" required autoComplete="current-password" />
      </label>
      {state.error && (
        <p role="alert" className="form-error">
          {dict.errors[state.error]}
        </p>
      )}
      <button type="submit" className="submit-btn" disabled={pending}>
        {dict.common.logIn}
      </button>
    </form>
  );
}
