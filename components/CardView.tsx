import { AiLabel } from "@/components/AiLabel";
import type { IntroCard } from "@/lib/db";

/** The card as the founder would say it in the room. */
export function CardView({ card }: { card: IntroCard }) {
  return (
    <article className="rounded-xl border border-line bg-card p-6">
      <AiLabel edited={card.edited} model={card.model} />
      <p className="mt-4 text-lg leading-8">{card.body}</p>
      <p className="mt-5 rounded-r-md border-l-4 border-brand bg-brand/10 py-2 pl-4 pr-3 text-lg font-medium leading-8 text-paper">
        {card.question}
      </p>
    </article>
  );
}
