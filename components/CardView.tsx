import { AiLabel } from "@/components/AiLabel";
import { CardPartsView } from "@/components/CardPartsView";
import type { IntroCard } from "@/lib/db";
import { panelClass } from "@/lib/ui";

/** The card as the founder would say it in the room. */
export function CardView({ card }: { card: IntroCard }) {
  return (
    <article className={panelClass}>
      <AiLabel edited={card.edited} model={card.model} />
      <div className="mt-5">
        <CardPartsView body={card.body} question={card.question} />
      </div>
    </article>
  );
}
