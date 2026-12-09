# Code review of PR #1

Reviewed with Claude Code's `/code-review` skill (high effort) on
9 Dec 2026, before merging. Six findings, all fixed in the commit
"Fix the review findings of PR #1".

| Severity | Finding | Fix |
|---|---|---|
| Important | A refused generation was still recorded, so a founder who kept clicking *Regenerate* while blocked stayed blocked for as long as they kept clicking. | `record_generation_attempt(p_limit, p_window_minutes)` records only while under the limit (migration `20261209170000`). Verified against the database: three refused calls, row count unchanged (13 → 13). |
| Nit | The limit was one rule with two homes: the count in TypeScript, the one-hour window only in SQL. | Both constants live in `lib/card.ts` and are passed to the function; the message comes from `limitMessage()`, with a test. |
| Nit | README claimed sign-up uses email confirmation (it is off). | Table corrected. |
| Nit | The landing page offered "Create your card" to signed-in founders. | Signed in, it links to `/cards`. |
| Nit | The sign-in form wiped what was typed before hydration (seen in the browser test). | Uncontrolled inputs, read from the form on submit. |
| Nit | A failure in *Delete my data* showed the generic error page. | Caught; the page says nothing was removed (the function runs in one transaction). |

Checks after the fixes: `npm test` 26 passed, `npm run typecheck` and
`npm run lint` clean; browser: sign-in, landing page signed in, limit message.
