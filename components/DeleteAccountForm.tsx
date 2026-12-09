"use client";

import { useActionState } from "react";
import { deleteMyDataAction, type FormState } from "@/lib/actions";
import { DELETE_CONFIRMATION } from "@/lib/account";
import { dangerButtonClass, inputClass, labelClass } from "@/lib/ui";

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteMyDataAction, {});

  return (
    <form action={action} className="mt-6 flex flex-col gap-4">
      <label className="block">
        <span className={labelClass}>Type {DELETE_CONFIRMATION} to confirm</span>
        <input name="confirm" autoComplete="off" required className={inputClass} />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{state.error}</p>}
      <button type="submit" disabled={pending} className={`${dangerButtonClass} self-start`}>
        {pending ? "Deleting…" : "Delete my data"}
      </button>
    </form>
  );
}
