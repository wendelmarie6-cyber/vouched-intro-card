"use client";

import { useActionState } from "react";
import { Field } from "@/components/Field";
import { generateCardAction, type FormState } from "@/lib/actions";
import { EVENT_LIMIT } from "@/lib/card";
import { errorTextClass, inputClass, primaryButtonClass } from "@/lib/ui";

/** A new card for one event, written from the profile. */
export function NewCardForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(generateCardAction, {});

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Which event is this card for?" error={state.fieldErrors?.event}>
        <input name="event" required maxLength={EVENT_LIMIT} defaultValue={state.values?.event} placeholder="e.g. Stammtisch, 18 December" className={inputClass} />
      </Field>
      {state.error && <p role="alert" className={errorTextClass}>{state.error}</p>}
      <button type="submit" disabled={pending} className={`${primaryButtonClass} self-start`}>
        {pending ? "Writing your card…" : "Write my card"}
      </button>
    </form>
  );
}
