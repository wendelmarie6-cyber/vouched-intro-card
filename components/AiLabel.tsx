/**
 * The disclosure on every card (EU AI Act, Art. 50): the text was written by
 * a model. Edited cards say so too, because the starting text still was.
 */
export function AiLabel({ edited, model }: { edited: boolean; model: string }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200">
      <span aria-hidden>✦</span>
      {edited ? "AI-generated, edited by you" : "AI-generated"}
      <span className="font-normal opacity-75">· {model}</span>
    </p>
  );
}
