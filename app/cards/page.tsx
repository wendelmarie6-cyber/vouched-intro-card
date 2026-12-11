import Link from "next/link";
import { NewCardForm } from "@/components/NewCardForm";
import { editableParts } from "@/lib/card";
import { getProfile, listCards } from "@/lib/db";
import { requireUser } from "@/lib/supabase/require-user";
import { mutedTextClass, pageClass, pageTitleClass, panelClass, primaryButtonClass, sectionTitleClass, tileClass } from "@/lib/ui";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric",
  timeZone: "Europe/Berlin",
});

export default async function CardsPage() {
  await requireUser();
  const [profile, cards] = await Promise.all([getProfile(), listCards()]);

  if (!profile) {
    return (
      <main className={pageClass}>
        <h1 className={pageTitleClass}>Your intro cards</h1>
        <p className="mt-4 text-lg leading-8">
          Start with your profile: six short answers every card is written from.
        </p>
        <Link href="/profile" className={`${primaryButtonClass} mt-8 inline-block`}>Fill in your profile</Link>
      </main>
    );
  }

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Your intro cards</h1>
      <p className={`mt-3 ${mutedTextClass}`}>
        One card per event: a Stammtisch, a Table, any round where you get your minute.
        Each is written from your profile, and you can edit it before you go.
      </p>

      <section className={`mt-10 ${panelClass}`}>
        <h2 className={sectionTitleClass}>New card</h2>
        <div className="mt-4"><NewCardForm /></div>
      </section>

      {cards.length > 0 && (
        <section className="mt-12">
          <h2 className={sectionTitleClass}>Your events</h2>
          <ul aria-label="Your cards" className="mt-4 flex flex-col gap-3">
            {cards.map((card) => (
              <li key={card.id}>
                <Link href={`/cards/${card.id}`} className={tileClass}>
                  <p className="font-serif text-lg font-medium">{card.event}</p>
                  <p className={`mt-1 line-clamp-1 text-sm ${mutedTextClass}`}>
                    {editableParts(card.body).who}
                  </p>
                  <p className={`mt-2 text-xs ${mutedTextClass}`}>
                    {dateFormat.format(new Date(card.createdAt))}
                    {card.edited ? " · edited by you" : ""}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
