/**
 * The disclosure on every card (EU AI Act, Art. 50): the text was written by
 * a model. Edited cards say so too, because the starting text still was.
 */
export function AiLabel({ edited, model }: { edited: boolean; model: string }) {
  return (
    // The pill never breaks inside "AI-generated"; on a narrow screen the
    // model name moves to its own line instead.
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-amber-300/40 bg-amber-950 px-3 py-1 font-semibold text-amber-200">
        <span aria-hidden>✦</span>
        {edited ? "AI-generated, edited by you" : "AI-generated"}
      </span>
      <span className="text-muted-fg">{model}</span>
    </p>
  );
}
