"use client";

import { useActionState } from "react";
import { rewriteCardAction, type FormState } from "@/lib/actions";
import { errorTextClass, quietButtonClass } from "@/lib/ui";

/** Lets the model write this event's card again from the current profile. */
export function RewriteButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState<FormState>(rewriteCardAction.bind(null, id), {});

  return (
    <form action={action} className="flex flex-col gap-3">
      <button type="submit" disabled={pending} className={`${quietButtonClass} self-start`}>
        {pending ? "Writing your card…" : "Let the AI write it again"}
      </button>
      {state.error && <p role="alert" className={errorTextClass}>{state.error}</p>}
    </form>
  );
}
