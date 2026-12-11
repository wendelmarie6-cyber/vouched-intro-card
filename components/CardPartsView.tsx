import { cardParts, PART_KEYS, PART_LABELS } from "@/lib/card";
import { partLabelClass } from "@/lib/ui";

/**
 * The card's text: who I am, what I'm looking for, what I can offer, and the
 * question to the room, each under its label. Used by real cards and by the
 * example on the landing page, so both show the same framing.
 */
export function CardPartsView({ body, question }: { body: string; question: string }) {
  const parts = cardParts(body);
  return (
    <div className="flex flex-col gap-5">
      {parts ? (
        <dl className="flex flex-col gap-4">
          {PART_KEYS.map((key) => (
            <div key={key}>
              <dt className={partLabelClass}>{PART_LABELS[key]}</dt>
              <dd className="mt-1 text-lg leading-8">{parts[key]}</dd>
            </div>
          ))}
        </dl>
      ) : (
        // A card from before the parts existed: one paragraph.
        <p className="text-lg leading-8">{body}</p>
      )}
      <div className="rounded-r-md border-l-4 border-brand bg-brand/10 py-3 pl-4 pr-3">
        <p className={partLabelClass}>{PART_LABELS.question}</p>
        <p className="mt-1 text-lg font-medium leading-8 text-paper">{question}</p>
      </div>
    </div>
  );
}
