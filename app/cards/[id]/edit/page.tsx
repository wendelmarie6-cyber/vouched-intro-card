import Link from "next/link";
import { CardEditForm } from "@/components/CardEditForm";
import { RewriteButton } from "@/components/RewriteButton";
import { deleteCardAction } from "@/lib/actions";
import { editableParts } from "@/lib/card";
import { dangerButtonClass, linkClass, mutedTextClass, pageClass, pageTitleClass, sectionTitleClass } from "@/lib/ui";
import { loadOwnCard } from "../load-card";

export default async function EditCardPage(props: PageProps<"/cards/[id]/edit">) {
  const card = await loadOwnCard(props.params);

  return (
    <main className={pageClass}>
      <p><Link href={`/cards/${card.id}`} className={linkClass}>← Back to the card</Link></p>
      <h1 className={`${pageTitleClass} mt-6`}>Edit your card</h1>
      <p className={`mt-3 ${mutedTextClass}`}>
        Change any part in your own words. The card stays marked as AI-generated, edited by you.
      </p>
      <div className="mt-8">
        <CardEditForm
          id={card.id}
          event={card.event}
          draft={{ ...editableParts(card.body), question: card.question }}
        />
      </div>

      <section className="mt-14 border-t border-line pt-8">
        <h2 className={sectionTitleClass}>Start over</h2>
        <p className={`mt-2 ${mutedTextClass}`}>
          Changed your profile? The AI writes this event&apos;s card again from it and replaces this one.
        </p>
        <div className="mt-4"><RewriteButton id={card.id} /></div>
        <form action={deleteCardAction.bind(null, card.id)} className="mt-8">
          <button type="submit" className={dangerButtonClass}>Delete this card</button>
        </form>
      </section>
    </main>
  );
}
