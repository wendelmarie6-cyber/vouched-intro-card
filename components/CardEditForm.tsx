"use client";

import { useActionState } from "react";
import { Field } from "@/components/Field";
import { updateCardAction, type FormState } from "@/lib/actions";
import { EVENT_LIMIT, PART_KEYS, PART_LABELS, PART_LIMIT, QUESTION_LIMIT, type CardDraft } from "@/lib/card";
import { errorTextClass, inputClass, primaryButtonClass } from "@/lib/ui";

type Props = { id: string; event: string; draft: CardDraft };

export function CardEditForm({ id, event, draft }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateCardAction.bind(null, id), {});
  const errors = state.fieldErrors ?? {};
  // After a refused save, the text the founder typed, not the saved text.
  const value = (name: keyof CardDraft | "event") => state.values?.[name] ?? (name === "event" ? event : draft[name]);

  return (
    <form action={action} className="flex flex-col gap-5">
      <Field label="Event" error={errors.event}>
        <input name="event" required maxLength={EVENT_LIMIT} defaultValue={value("event")} className={inputClass} />
      </Field>
      {PART_KEYS.map((key) => (
        <Field key={key} label={PART_LABELS[key]} error={errors[key]}>
          <textarea name={key} rows={2} required maxLength={PART_LIMIT} defaultValue={value(key)} className={inputClass} />
        </Field>
      ))}
      <Field label={PART_LABELS.question} error={errors.question}>
        <input name="question" required maxLength={QUESTION_LIMIT} defaultValue={value("question")} className={inputClass} />
      </Field>
      {state.error && <p role="alert" className={errorTextClass}>{state.error}</p>}
      <button type="submit" disabled={pending} className={`${primaryButtonClass} self-start`}>
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
