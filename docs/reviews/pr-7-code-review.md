# PR #7 review: consistency before submission

PR: https://github.com/wendelmarie6-cyber/vouched-intro-card/pull/7

A check of the repository against the capstone's evaluation criteria and the
earlier reviews, before submitting to showcase.turingcollege.com.

Found and fixed (docs had not followed the code):

| Where | Was | Now |
|---|---|---|
| AGENTS.md, Access | users may write only `body` and `question` | also `event` |
| AGENTS.md and README, AI | only the six profile answers go to the model | the six answers and the event name |
| AGENTS.md, AI | `parseCard` wants "exactly three sentences" | four parts within their limits; one-card-per-event rule added |
| AGENTS.md and README | tests for rules on "money" (there is none) | "cost" (the hourly limit) |
| README, Setup | `db push` creates "the function" | "the functions" |
| README | no *Evaluation* section | how the app was tested and what the model gets wrong |
| docs/reviews | no file for PR #6 | `pr-6-code-review.md` |

Code: two functions were exported but only used in their own file
(`isStage`, `STAND_IN_MODEL`, found with `knip`); the `export` is removed.
A comment still spoke of a card "history". No behaviour changes.

Checked and unchanged: no `TODO`, `console.log` or disabled lint rules in
app code; no env file tracked; every table has RLS; the AI label and
*Delete my data* are in place; signed out, every app page redirects.

Checks: `npm test` 45/45, `npm run typecheck` and `npm run lint` clean.
