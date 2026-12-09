import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/SignOutButton";
import { createClient } from "@/lib/supabase/server";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vouched Intro Card",
  description: "Three sentences and one question for your next Vouched round.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-50 text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100">
        <header className="border-b border-neutral-200 dark:border-neutral-800">
          <nav className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <Link href={signedIn ? "/cards" : "/"} className="font-semibold tracking-tight">
              Vouched <span className="font-normal text-neutral-500">Intro Card</span>
            </Link>
            {signedIn ? (
              <div className="flex items-center gap-5 text-sm">
                <Link href="/cards" className="hover:underline">Cards</Link>
                <Link href="/profile" className="hover:underline">Profile</Link>
                <Link href="/account" className="hover:underline">Account</Link>
                <SignOutButton />
              </div>
            ) : (
              <Link href="/auth/login" className="text-sm hover:underline">Sign in</Link>
            )}
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
