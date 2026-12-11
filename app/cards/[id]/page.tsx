import Link from "next/link";
import { CardView } from "@/components/CardView";
import { eyebrowClass, linkClass, mutedTextClass, pageClass, pageTitleClass, primaryButtonClass } from "@/lib/ui";
import { loadOwnCard } from "./load-card";

export default async function CardPage(props: PageProps<"/cards/[id]">) {
  const card = await loadOwnCard(props.params);

  return (
    <main className={pageClass}>
      <p><Link href="/cards" className={linkClass}>← Your intro cards</Link></p>
      <p className={`mt-6 ${eyebrowClass} ${mutedTextClass}`}>Your intro card for</p>
      <h1 className={`${pageTitleClass} mt-1`}>{card.event}</h1>
      <div className="mt-8"><CardView card={card} /></div>
      <Link href={`/cards/${card.id}/edit`} className={`${primaryButtonClass} mt-8 inline-block`}>
        Edit your card
      </Link>
    </main>
  );
}
