# Reviews of PR #5 (one card per event, labelled parts, landing page)

## /simplify (four cleanup reviewers: reuse, simplification, efficiency, altitude)

Applied before the PR was opened:

- "One card per event" was only stated, not enforced: now `sameEvent()` in
  `lib/card.ts` is checked before the model is called, and a unique index on
  `(user_id, lower(event))` backs it up.
- "Write it again" inserted and deleted in two calls: now one transaction in
  `public.replace_card()` (security invoker).
- The fallback name "Intro card" was in three places and was even written to
  the database: older cards get a real name in the migration, `event` is
  required, and the fallbacks are gone.
- Form reading and checks moved to `cardDraftFromForm()` / `validateCard()`
  in `lib/card.ts`, with tests; the id check lives only in `lib/db.ts`; one
  loader (`app/cards/[id]/load-card.ts`) for both card pages; a `Field`
  component; shared width and label classes in `lib/ui.ts`.
- Skipped as negligible: a narrower select for the card list, and sending
  fewer fields to the edit form.

## /code-review (medium), before merging

| Severity | Finding | Fix |
|---|---|---|
| Important | After a refused save, React resets the form, so typed changes jumped back to the saved text. | Actions return the submitted `values`; both card forms use them as defaults. |
| Important | Two quick submits for the same new event could both pass the check; the second hit the unique index and showed the error page. | `lib/db.ts` turns Postgres 23505 into `DuplicateEventError`; the actions answer with the duplicate message. |
| Nit | An old one-paragraph card opened with all its text in the first part (limit 190). | `editableParts()` splits it by sentence, with a test. |
| Nit | README did not mention `replace_card()` and the unique index. | Added to *Data*. |
