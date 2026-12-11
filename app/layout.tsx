import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import { SignOutButton } from "@/components/SignOutButton";
import { createClient } from "@/lib/supabase/server";
import { containerClass } from "@/lib/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vouched Intro Card",
  description: "Who I am, what I'm looking for, what I can offer – and one question for the room.",
};

// The Revenue without Noise fonts: Fraunces for headings, Inter for text.
// next/font serves them from this app's own domain, so no request goes to
// Google and the CSP stays at 'self'.
const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--font-fraunces", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-ink font-sans text-paper antialiased">
        <header className="border-b border-line">
          <nav className={`${containerClass} flex flex-wrap items-center justify-between gap-4 py-4`}>
            {/* One name, one colour, always the way home. */}
            <Link
              href="/"
              aria-label="Vouched Intro Card, home"
              className="group inline-flex items-center gap-2 font-serif text-lg font-medium text-paper transition-colors hover:text-brand-light"
            >
              <span aria-hidden className="size-2.5 rounded-full bg-brand transition-colors group-hover:bg-brand-light" />
              <span className="underline-offset-4 group-hover:underline">Vouched Intro Card</span>
            </Link>
            {signedIn ? (
              <div className="flex items-center gap-5 text-sm">
                <Link href="/cards" className="hover:text-brand-light">Cards</Link>
                <Link href="/profile" className="hover:text-brand-light">Profile</Link>
                <Link href="/account" className="hover:text-brand-light">Account</Link>
                <SignOutButton />
              </div>
            ) : (
              <Link href="/auth/login" className="text-sm hover:text-brand-light">Sign in</Link>
            )}
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
