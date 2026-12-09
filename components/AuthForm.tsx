"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { inputClass, labelClass, linkClass, primaryButtonClass } from "@/lib/ui";

type Mode = "login" | "sign-up";

/**
 * One form for signing in and for signing up.
 *
 * Passwords are handed to Supabase Auth and never touched by this app. There
 * is no password column anywhere in the schema, and there is not meant to be.
 */
export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Read from the form, not from React state: the inputs are uncontrolled,
    // so what was typed before the page hydrated is not wiped.
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    setBusy(true);
    setError(null);
    const supabase = createClient();

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
        setBusy(false);
        return;
      }
      // A full navigation, not a client-side one: the proxy has to see the
      // new session cookie before the cards page renders.
      router.push("/cards");
      router.refresh();
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/confirm?next=/profile` },
    });
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    // Email confirmation is off in this project (README, "Sign-up"), so a
    // session comes back at once. If it is ever switched on, there is no
    // session yet and the person is told to check their email.
    if (data.session) {
      router.push("/profile");
      router.refresh();
      return;
    }
    router.push("/auth/sign-up-success");
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
      <label className="block">
        <span className={labelClass}>Email</span>
        <input
          name="email" type="email" required autoComplete="email" className={inputClass}
        />
      </label>
      <label className="block">
        <span className={labelClass}>Password</span>
        <input
          name="password" type="password" required minLength={8}
          autoComplete={isLogin ? "current-password" : "new-password"}
          className={inputClass}
        />
      </label>

      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>}

      <button type="submit" disabled={busy} className={`${primaryButtonClass} mt-2`}>
        {busy ? "One moment…" : isLogin ? "Sign in" : "Create account"}
      </button>

      <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
        {isLogin ? (
          <>
            No account yet? <Link href="/auth/sign-up" className={linkClass}>Create one</Link>
          </>
        ) : (
          <>Already have an account? <Link href="/auth/login" className={linkClass}>Sign in</Link></>
        )}
      </p>
    </form>
  );
}
