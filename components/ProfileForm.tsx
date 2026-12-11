"use client";

import { useActionState } from "react";
import { FieldError } from "@/components/FieldError";
import { saveProfileAction, type FormState } from "@/lib/actions";
import { FIELD_LABELS, FIELD_LIMITS, STAGES, type ProfileInput } from "@/lib/profile";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

const HINTS: Record<Exclude<keyof ProfileInput, "stage">, string> = {
  product: "e.g. Scheduling software for physiotherapy practices",
  idealPartner: "e.g. Practice-management software vendors",
  wantToMeet: "e.g. Heads of partnerships at health-software companies",
  ask: "e.g. Who has built a referral deal with a software vendor?",
  offer: "e.g. Intros to practice owners, two beta places, experience with health data",
};

export function ProfileForm({ profile }: { profile: ProfileInput | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProfileAction, {});
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} className="mt-8 flex flex-col gap-6">
      <label className="block">
        <span className={labelClass}>{FIELD_LABELS.stage}</span>
        <select name="stage" required defaultValue={profile?.stage ?? ""} className={inputClass}>
          <option value="" disabled>Choose…</option>
          {STAGES.map((stage) => (
            <option key={stage.value} value={stage.value}>{stage.label}</option>
          ))}
        </select>
        <FieldError message={errors.stage} />
      </label>

      {(Object.keys(HINTS) as (keyof typeof HINTS)[]).map((field) => (
        <label key={field} className="block">
          <span className={labelClass}>{FIELD_LABELS[field]}</span>
          <input
            name={field}
            required
            maxLength={FIELD_LIMITS[field]}
            defaultValue={profile?.[field] ?? ""}
            placeholder={HINTS[field]}
            className={inputClass}
          />
          <FieldError message={errors[field]} />
        </label>
      ))}

      {state.error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{state.error}</p>}

      <button type="submit" disabled={pending} className={`${primaryButtonClass} self-start`}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
