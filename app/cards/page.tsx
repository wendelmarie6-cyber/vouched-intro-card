import Link from "next/link";
import { CardView } from "@/components/CardView";
import { GenerateButton } from "@/components/GenerateButton";
import { getProfile, listCards } from "@/lib/db";
import { requireUser } from "@/lib/supabase/require-user";
import { linkClass, pageClass, pageTitleClass, primaryButtonClass, tileClass } from "@/lib/ui";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  timeZone: "Europe/Berlin",
});

export default async function CardsPage() {
  await requireUser();
  const [profile, cards] = await Promise.all([getProfile(), listCards()]);
  const [latest, ...older] = cards;

  if (!profile) {
    return (
      <main className={pageClass}>
        <h1 className={pageTitleClass}>Your intro card</h1>
        <p className="mt-4 text-lg leading-8">
          Start with your profile: five short answers the card is written from.
        </p>
        <Link href="/profile" className={`${primaryButtonClass} mt-8 inline-block`}>Fill in your profile</Link>
      </main>
    );
  }

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Your intro card</h1>
      <p className="mt-3 text-neutral-600 dark:text-neutral-400">
        For your next Vouched Stammtisch or Table. Say it in your own words; the card is a draft.
      </p>

      <div className="mt-8 flex flex-col gap-6">
        {latest && (
          <>
            <CardView card={latest} />
            <p className="text-sm">
              <Link href={`/cards/${latest.id}`} className={linkClass}>Edit this card</Link>
            </p>
          </>
        )}
        <GenerateButton again={Boolean(latest)} />
      </div>

      {older.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-semibold">History</h2>
          <ul aria-label="Earlier cards" className="mt-4 flex flex-col gap-3">
            {older.map((card) => (
              <li key={card.id}>
                <Link href={`/cards/${card.id}`} className={tileClass}>
                  <p className="line-clamp-2">{card.body}</p>
                  <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                    {dateFormat.format(new Date(card.createdAt))}
                    {card.edited ? " · edited" : ""}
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
