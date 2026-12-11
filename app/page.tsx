import Link from "next/link";
import { CardPartsView } from "@/components/CardPartsView";
import { joinParts } from "@/lib/card";
import { createClient } from "@/lib/supabase/server";
import { containerClass, eyebrowClass, mutedTextClass, primaryButtonClass } from "@/lib/ui";

// A made-up founder, so the page shows what a card looks like.
const example = {
  body: joinParts({
    who: "I build scheduling software for physiotherapy practices, and we are at seed stage.",
    lookingFor: "I'm looking for practice-management software vendors and the people who run their partnerships.",
    offer: "I can offer intros to practice owners in Bavaria and two beta places.",
  }),
  question: "Who here has built a referral deal with a software vendor, and what made it work?",
};

const steps = [
  { title: "Answer six questions", text: "Stage, product, partners, who you want to meet, your ask, your offer." },
  { title: "Name the event", text: "One card per Stammtisch or Table, written by AI from your answers." },
  { title: "Say it in the room", text: "Edit it in your own words, then use your minute well." },
];

export default async function LandingPage(props: PageProps<"/">) {
  const { deleted } = await props.searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  return (
    <main className={`${containerClass} py-12 sm:py-20`}>
      {deleted === "1" && (
        <p role="status" className="mb-8 rounded-md border border-brand/40 bg-brand/10 p-4 text-brand-light">
          Your account, profile and cards have been deleted.
        </p>
      )}

      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <p className={`${eyebrowClass} text-brand-light`}>Vouched · Munich</p>
          <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.1] sm:text-6xl">
            Your minute at the table, <span className="italic text-brand-light">well spent.</span>
          </h1>
          <p className={`mt-6 text-lg leading-8 ${mutedTextClass}`}>
            Who you are. What you&apos;re looking for. What you can offer. And one
            question the room can answer tonight.
          </p>
          <Link
            href={signedIn ? "/cards" : "/auth/sign-up"}
            className={`${primaryButtonClass} mt-8 inline-block px-6 py-3 text-lg`}
          >
            {signedIn ? "Open your cards" : "Create your card"}
          </Link>
        </div>

        <figure className="relative rounded-2xl border border-line bg-card p-6 shadow-2xl shadow-black/40 sm:p-8">
          <figcaption className="mb-5 inline-block rounded-full border border-line px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-fg">
            Example card
          </figcaption>
          <CardPartsView body={example.body} question={example.question} />
        </figure>
      </div>

      <ol className="mt-20 grid gap-4 sm:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="rounded-xl border border-line p-5">
            <p className="font-serif text-3xl text-brand-light">{i + 1}</p>
            <p className="mt-2 font-medium">{step.title}</p>
            <p className={`mt-1 text-sm leading-6 ${mutedTextClass}`}>{step.text}</p>
          </li>
        ))}
      </ol>

      <p className={`mt-10 text-sm ${mutedTextClass}`}>
        Private to you · Every card marked as AI-generated · Delete everything with one button
      </p>
    </main>
  );
}
