"use client";

import { useActionState } from "react";
import { FieldError } from "@/components/FieldError";
import { updateCardAction, type FormState } from "@/lib/actions";
import { BODY_LIMIT, QUESTION_LIMIT } from "@/lib/card";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function CardEditForm({ id, body, question }: { id: string; body: string; question: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    updateCardAction.bind(null, id),
    {},
  );
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-5">
      <label className="block">
        <span className={labelClass}>Three sentences</span>
        <textarea name="body" rows={5} required maxLength={BODY_LIMIT} defaultValue={body} className={inputClass} />
        <FieldError message={errors.body} />
      </label>
      <label className="block">
        <span className={labelClass}>Your question to the room</span>
        <input name="question" required maxLength={QUESTION_LIMIT} defaultValue={question} className={inputClass} />
        <FieldError message={errors.question} />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{state.error}</p>}
      <button type="submit" disabled={pending} className={`${primaryButtonClass} self-start`}>
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
