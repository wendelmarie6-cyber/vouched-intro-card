import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/access";
import { createClient } from "@/lib/supabase/server";

/**
 * Where the link in the confirmation email lands. Two shapes arrive here:
 * `code` from Supabase's default email (PKCE, same browser), and
 * `token_hash` + `type` from a custom email template. Either is exchanged for
 * a session on the server. `next` is checked against a list in lib/access.ts.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(searchParams.get("next"));

  const supabase = await createClient();
  let failure: string | null = "The link is missing its token.";

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    failure = error?.message ?? null;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    failure = error?.message ?? null;
  }

  if (failure) {
    console.error(`Auth confirmation failed: ${failure}`);
    return NextResponse.redirect(new URL("/auth/error", request.url));
  }
  return NextResponse.redirect(new URL(next, request.url));
}
