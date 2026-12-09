/**
 * The two values the app needs to reach Supabase.
 *
 * Both are read **statically**, spelled out in full, and that is the whole
 * point of this file rather than a convenience wrapper. Next replaces
 * `NEXT_PUBLIC_` variables in the browser bundle by substituting the literal
 * text `process.env.NEXT_PUBLIC_SUPABASE_URL` at build time. A dynamic
 * lookup — `process.env[name]` — is not text it can match, so it survives
 * into the browser as a lookup against an object that is not there, and
 * every value comes back undefined.
 *
 * That is exactly what happened: the server was fine, the type checker was
 * fine, and the sign-in page threw in the browser. An end-to-end test found
 * it on its first run, which is the argument for having one.
 *
 * Both values are public by design: the publishable key is served to every
 * browser that opens the app. What keeps one founder's cards out of
 * another's browser is the Row Level Security policies, not the secrecy of
 * this string.
 */
function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `${name} is not set. Copy .env.local.example to .env.local and fill it in ` +
        `from the Supabase dashboard under Project Settings → API Keys.`,
    );
  }
  return value;
}

export const SUPABASE_URL = required(
  "NEXT_PUBLIC_SUPABASE_URL",
  process.env.NEXT_PUBLIC_SUPABASE_URL,
);

export const SUPABASE_PUBLISHABLE_KEY = required(
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
