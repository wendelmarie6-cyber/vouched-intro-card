import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { linkClass, pageClass, primaryButtonClass } from "@/lib/ui";

export default async function LandingPage(props: PageProps<"/">) {
  const { deleted } = await props.searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  return (
    <main className={pageClass}>
      {deleted === "1" && (
        <p role="status" className="mb-8 rounded-md bg-emerald-50 p-4 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
          Your account, profile and cards have been deleted.
        </p>
      )}
      <p className="text-sm uppercase tracking-[0.18em] text-neutral-500">Vouched · Munich</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
        Three sentences and one question for the room.
      </h1>
      <p className="mt-6 text-lg leading-8 text-neutral-700 dark:text-neutral-300">
        At a Vouched Stammtisch or Table every founder gets a minute. Most spend it
        on what they build and forget to ask for anything, or to offer anything.
        Answer six short questions, and the intro card turns them into what you
        say when it is your turn: who you are, what you are looking for, what you
        can offer the room, and one concrete question the people at the table can
        answer tonight.
      </p>
      <ul className="mt-8 flex flex-col gap-2 text-neutral-700 dark:text-neutral-300">
        <li>· Your profile and cards are visible to you only.</li>
        <li>· Cards are written by an AI model and marked as AI-generated. Edit them freely.</li>
        <li>· Delete your account and all your data with one button.</li>
      </ul>
      <div className="mt-10 flex flex-wrap items-center gap-5">
        {signedIn ? (
          <Link href="/cards" className={primaryButtonClass}>Open your cards</Link>
        ) : (
          <>
            <Link href="/auth/sign-up" className={primaryButtonClass}>Create your card</Link>
            <Link href="/auth/login" className={linkClass}>Sign in</Link>
          </>
        )}
      </div>
    </main>
  );
}
