/**
 * Who may see which page while signed out. One home for the rule, read by
 * the proxy (first layer) and tested on its own; every protected page also
 * calls requireUser() (second layer), so one wrong line here is not enough
 * to open a page.
 */

/** Exact paths a signed-out visitor may open. */
const PUBLIC_EXACT = ["/"];

/** Sections a signed-out visitor may open, with everything below them. */
const PUBLIC_SECTIONS = ["/auth"];

export function isPublicPath(pathname: string): boolean {
  if (PUBLIC_EXACT.includes(pathname)) return true;
  return PUBLIC_SECTIONS.some(
    (section) => pathname === section || pathname.startsWith(`${section}/`),
  );
}

/**
 * Where the email confirmation link may send someone afterwards. `next`
 * comes from the URL, so a stranger can choose it: it is checked against a
 * list, not a shape, because "starts with /" lets `//evil.example` through.
 */
const ALLOWED_NEXT = ["/cards", "/profile"];

export function safeNext(requested: string | null): string {
  return requested && ALLOWED_NEXT.includes(requested) ? requested : "/cards";
}

/**
 * A card id from the URL, checked before it reaches Postgres. Not a
 * security boundary (the policies are), but a malformed id would otherwise
 * surface as a database error instead of "Not found".
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return typeof value === "string" && UUID.test(value);
}
