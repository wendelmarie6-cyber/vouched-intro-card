# Code review of PR #3 (offer framing)

Reviewed with Claude Code's `/code-review` skill (high effort) on
11 Dec 2026, before merging. Five findings.

| Severity | Finding | Fix |
|---|---|---|
| Important | Merging before the migration is live would break `/profile` and `/cards`: `getProfile` selects `profiles.offer`, and Vercel deploys main on merge. | Order: migration `20261211100000` applied to the live database first (additive, nullable, so the running version is unaffected), then merge. |
| Important | The prompt gave no length limit, while `parseCard` rejects bodies over `BODY_LIMIT`; with a third topic in the card, rejected answers would cost hourly attempts. | The prompt names the limit from `BODY_LIMIT` (one home), with a test. |
| Nit | An older profile without an offer got "one answer is missing" with no field named. | `missingAnswers()` names the labels from `validateProfile`, with a test; the message points to the Profile page. |
| Nit | `database.types.ts` was edited by hand. | Regenerated with `npm run types:db` once the migration was applied. |
| Nit | The new label was first person ("What I can offer"), the others second person. | "What you can offer the room". |
