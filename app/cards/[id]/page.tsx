import Link from "next/link";
import { notFound } from "next/navigation";
import { CardEditForm } from "@/components/CardEditForm";
import { CardView } from "@/components/CardView";
import { isUuid } from "@/lib/access";
import { deleteCardAction } from "@/lib/actions";
import { getCard } from "@/lib/db";
import { requireUser } from "@/lib/supabase/require-user";
import { dangerButtonClass, linkClass, pageClass, pageTitleClass } from "@/lib/ui";

export default async function CardPage(props: PageProps<"/cards/[id]">) {
  await requireUser();
  const { id } = await props.params;
  // Someone else's card and a card that does not exist look the same: the
  // policy returns no row, and the page says Not found.
  const card = isUuid(id) ? await getCard(id) : null;
  if (!card) notFound();

  return (
    <main className={pageClass}>
      <p><Link href="/cards" className={linkClass}>← All cards</Link></p>
      <h1 className={`${pageTitleClass} mt-6`}>Edit card</h1>
      <div className="mt-8"><CardView card={card} /></div>
      <div className="mt-10"><CardEditForm id={card.id} body={card.body} question={card.question} /></div>
      <form action={deleteCardAction.bind(null, card.id)} className="mt-12">
        <button type="submit" className={dangerButtonClass}>Delete this card</button>
      </form>
    </main>
  );
}
