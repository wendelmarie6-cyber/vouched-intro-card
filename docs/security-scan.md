# Security scan

`/security-scan` runs three scanner subagents in parallel
(`.claude/agents/supabase-security-scanner.md`, `nextjs-security-scanner.md`,
`vercel-security-scanner.md`); they read and test, and change nothing.

## Run 1 — 9 Dec 2026, before the first commit and deployment

Scope: the repository, the linked Supabase project (read-only queries and
anonymous REST requests with the publishable key) and the dev server. Not yet
deployed, so the Vercel checks were limited to the repository and local
headers.

**Critical: none.**

### Found and fixed

| Severity | Finding | Flagged by | Fix |
|---|---|---|---|
| High | The hourly cost ceiling counted existing cards. Deleting a card, or moving its `created_at` back through the REST API, gave a slot back; a failed model call and parallel requests were never counted. | Supabase, Next.js | Attempts are recorded in `generation_attempts` before the model is called, by `record_generation_attempt()` under a per-user advisory lock. Users can insert (defaults only) and read, never update or delete. Rule: `attemptAllowed` in `lib/card.ts`, test first. Migration `20261209150000`. |
| Medium | The owner could write any column of their cards (`edited`, `model`, `created_at`), e.g. hide "edited by you" on the AI label. | Supabase | Column privileges: insert only `body, question, model`; update only `body, question`; a trigger sets `edited = true` on every edit. |
| Low | `/auth/error` showed any text from the URL (`?reason=`), so a link could put arbitrary words on the app's domain. | Next.js | Fixed sentence; the reason goes to the server log. |
| Low | OpenRouter's own error text (billing, quotas) reached founders. | Next.js | Generic message; provider text to the server log only. |
| Low | A profile field could close the `</profile>` marker in the prompt. | Next.js | Angle brackets are removed from profile text in `buildPrompt`; test first. |
| Low | `X-Powered-By: Next.js` header. | Next.js, Vercel | `poweredByHeader: false`. |

Verified after the fix, as a signed-in test account against the live
database: backdating a card, unsetting `edited`, inserting a backdated attempt
and deleting attempts all return `42501`; an edit through REST sets
`edited = true`; twelve parallel `record_generation_attempt` calls returned
1 to 12; in the browser the 11th+ generation shows "You can generate 10 cards
an hour"; *Delete my data* removed the account, profile, cards and attempts of
the test account and left the other account untouched.

### Accepted, with reasons

- **`script-src 'unsafe-inline'`** (Medium/Low). Next inlines hydration
  scripts; removing it needs per-request nonces. React escapes all output and
  there is no `dangerouslySetInnerHTML`. Documented in `next.config.ts`.
- **`getClaims()` checks the token locally.** A deleted or signed-out session
  keeps opening its own (now empty) pages until the token expires; it never
  opens anyone else's rows, which are checked by the policies on every query.
- **An owner can insert a card through REST without a model call.** It only
  affects their own card, and it still carries the AI label, which is the
  cautious direction.
- **Email confirmation is off** (README, *Sign-up*): Supabase's built-in mail
  only reaches organisation members, so reviewers could not sign up otherwise.

### Checked on the live site (9 Dec 2026, after merging PR #1)

- Signed out: `/`, `/auth/login`, `/auth/sign-up` answer 200; `/cards`,
  `/profile`, `/account` and `/cards/<id>` redirect (307) to `/auth/login`.
- Headers on `/auth/login`: CSP without `'unsafe-eval'`, `frame-ancestors
  'none'`, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy,
  HSTS; no `X-Powered-By`. No OpenRouter key in the served HTML.
- Vercel: `OPENROUTER_API_KEY` Production only, Sensitive. Supabase Site URL
  is the live URL; redirect list is the live URL and localhost.

### For a human to check after deploying

1. Vercel → Environment Variables: `OPENROUTER_API_KEY` marked Sensitive and
   set for **Production only**; no `SUPABASE_DB_PASSWORD` or test-account
   variables on Vercel.
2. Vercel → Deployment Protection: previews not public.
3. `curl -sI https://<live-url>/auth/login`: security headers present, CSP
   without `'unsafe-eval'`, no `X-Powered-By`.
4. Supabase → Authentication → URL Configuration: Site URL is the live URL;
   redirect list holds only the live URL and localhost.
5. Supabase → Advisors → Security: no warnings.

## Run 2 — 11 Dec 2026, PR #5 (one card per event, labelled parts)

The three scanners ran in parallel again (Supabase, Next.js, Vercel), on the
PR's diff and the live deployment. **Critical, High, Medium: none.**

Verified:
- Every server action calls `requireUser()`; every card query runs under the
  owner-only policies, so a foreign card id gives nothing (no IDOR).
- `replace_card()` is security invoker with a pinned `search_path`; it can
  only delete and recreate the caller's own card, in one transaction;
  execute is revoked from `anon`.
- The new grants add only `insert (event)` and `update (event)`; `user_id`,
  `edited` and `created_at` stay unwritable.
- The event name goes into the prompt as quoted, one-line text with `<` and
  `>` removed; the model's answer must still pass `parseCard`.
- Live: security headers and CSP unchanged, fonts served from the app's own
  domain, `/cards/<id>/edit` redirects when signed out, no secret strings in
  served HTML or JS, none in the git history.

Fixed after the scan:
- Renaming an event marked the card as "edited by you" (the trigger fires
  whenever body or question are in the update). `cardChanges()` now sends
  only what changed; tested.
- `isUuid()` also checks that the value is text (server-action arguments
  come from the client); tested. A test pins `/cards/<id>/edit` as private.
- A stale comment in `lib/ai/write-card.ts` ("five profile answers").

Accepted (Low):
- A signed-in user can write their own card through the REST API (insert or
  `replace_card`) without a model call, so `model` and `edited` describe the
  app's own path, not a tamper-proof record. It touches only their own rows.
- `replace_card()` has no explicit `auth.uid() is null` guard; anon has no
  execute right and RLS gives a null caller no rows.
- `script-src 'unsafe-inline'` in the CSP, as before (Next's inline scripts).

Still for a human, in the dashboards: Vercel → Environment Variables
(`OPENROUTER_API_KEY` Production only and Sensitive) and Deployment
Protection; Supabase → Advisors → Security.
