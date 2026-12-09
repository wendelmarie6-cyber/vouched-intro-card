import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * The second layer. Every protected page calls this before it renders.
 *
 * It looks redundant next to `proxy.ts`, and that is the point: the proxy is
 * one wrong matcher line away from letting a path through, and a page that
 * trusted it would hand over somebody else's cards. Two independent checks
 * mean one mistake is not enough.
 *
 * Like the proxy, this verifies the token's signature locally rather than
 * asking the auth server whether it has been revoked.
 */
export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) redirect("/auth/login");

  return { id: claims.sub as string, email: claims.email as string | undefined };
}
