import type { NextConfig } from "next";

/**
 * Headers Vercel does not set for you.
 *
 * It serves HTTPS and sets HSTS, and stops there. Without the rest, this app
 * could be put in an iframe by any site on the internet — which, on a
 * sign-in page, is how clickjacking works.
 *
 * `frame-ancestors 'none'` is the modern way to refuse framing;
 * `X-Frame-Options` sits beside it for browsers that only read that one.
 * Saying it twice is cheap and the two cannot disagree here.
 *
 * The CSP is not the strictest possible, and the comment says why rather than
 * leaving someone to wonder: Next inlines hydration scripts, so a `script-src`
 * without `'unsafe-inline'` needs per-request nonces — a change to how pages
 * render, not a change to a header. What is here closes framing, MIME
 * sniffing and referrer leakage, and confines the connections the page may
 * open to this origin and the project's own Supabase host. The model is
 * called from the server, so OpenRouter is not on that list.
 */
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

function securityHeaders(supabaseOrigin: string | null) {
  const connect = ["'self'", supabaseOrigin].filter(Boolean).join(" ");

  // React calls eval() in development to rebuild call stacks for its error
  // overlay, and never in production. Without this, every page in `next dev`
  // logs a CSP violation and the overlay wears a permanent red badge — which
  // teaches you to stop reading badges.
  //
  // A negative check on purpose: "production" gets the strict directive, and
  // so does an unset or unexpected value. The only way to reach 'unsafe-eval'
  // is to actually be in development.
  const script =
    process.env.NODE_ENV === "production"
      ? "script-src 'self' 'unsafe-inline'"
      : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";

  return [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
    },
    {
      key: "Content-Security-Policy",
      value: [
        "default-src 'self'",
        "base-uri 'self'",
        "frame-ancestors 'none'",
        "form-action 'self'",
        "object-src 'none'",
        script,
        "style-src 'self' 'unsafe-inline'",
        `img-src 'self' blob: data: ${supabaseOrigin ?? ""}`.trim(),
        `connect-src ${connect}`,
      ].join("; "),
    },
  ];
}

const nextConfig: NextConfig = {
  // No "X-Powered-By: Next.js" header: it tells a stranger what to look up.
  poweredByHeader: false,

  /**
   * Tailwind. Without this block it does not run — at all, anywhere.
   *
   * `@tailwindcss/turbopack` is a loader, and a loader that is installed but
   * never registered is an unused dependency. `@import "tailwindcss"` then
   * stays an import that resolves to nothing, every build succeeds, and no
   * warning is printed (learned the hard way in an earlier project).
   *
   * Nothing in the toolchain can catch this: a missing utility class is not
   * a type error, not a lint error, and not a failing test.
   */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(supabaseHost ? `https://${supabaseHost}` : null),
      },
    ];
  },
};

export default nextConfig;
