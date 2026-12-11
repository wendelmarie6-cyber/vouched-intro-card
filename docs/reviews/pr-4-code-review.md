# Code review of PR #4 (brand design)

Reviewed with Claude Code's `/code-review` skill on 11 Dec 2026, before
merging. Four findings, all fixed.

| Severity | Finding | Fix |
|---|---|---|
| Important | "Regenerate" kept the grey outline button; the design asks for green on every primary action. | `GenerateButton` uses the primary (green) button in both states; the unused quiet button class is gone. |
| Nit | "Sign out" was underlined and never turned green, unlike the other header links. | Same hover style as Cards, Profile, Account. |
| Nit | The logo link did not say it leads home to screen readers. | `aria-label="Vouched Intro Card, home"`. |
| Nit | Imports from `lib/ui` were no longer sorted. | Sorted. |

Found in the browser afterwards (375 px): the AI label broke inside
"AI-generated". The pill now never wraps; the model name moves to its own
line on a narrow screen.
