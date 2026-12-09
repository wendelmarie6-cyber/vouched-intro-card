import { AiLabel } from "@/components/AiLabel";
import type { IntroCard } from "@/lib/db";

/** The card as the founder would say it in the room. */
export function CardView({ card }: { card: IntroCard }) {
  return (
    <article className="rounded-xl border border-neutral-200 p-6 dark:border-neutral-800">
      <AiLabel edited={card.edited} model={card.model} />
      <p className="mt-4 text-lg leading-8">{card.body}</p>
      <p className="mt-4 border-l-4 border-neutral-900 pl-4 text-lg font-medium leading-8 dark:border-neutral-100">
        {card.question}
      </p>
    </article>
  );
}
