"use client";

import { useActionState } from "react";
import { generateCardAction, type FormState } from "@/lib/actions";
import { primaryButtonClass, quietButtonClass } from "@/lib/ui";

export function GenerateButton({ again }: { again: boolean }) {
  const [state, action, pending] = useActionState<FormState>(generateCardAction, {});

  return (
    <form action={action} className="flex flex-col gap-3">
      <button
        type="submit"
        disabled={pending}
        className={`${again ? quietButtonClass : primaryButtonClass} self-start`}
      >
        {pending ? "Writing your card…" : again ? "Regenerate" : "Generate my intro card"}
      </button>
      {state.error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{state.error}</p>}
    </form>
  );
}
