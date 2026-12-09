import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/**
 * The server's client, carrying the caller's session cookie.
 *
 * Every row this returns was fetched with that person's token and checked by
 * the database against the policies. That is the whole security model: the
 * server does not decide who may see a row, Postgres does.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot set cookies. Swallowing is correct here
          // and only here: proxy.ts refreshes the session on every request,
          // so the write this drops has already happened there.
        }
      },
    },
  });
}
