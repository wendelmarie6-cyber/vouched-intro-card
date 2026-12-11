# Vouched Intro Card

Who I am, what I'm looking for, what I can offer – and one question for the room.

![An intro card for one event: four labelled parts and the AI-generated label](docs/card-screenshot.png)

**Goal.** Help founders use their one minute at a Vouched round well.
Vouched is the invitation-only community of Revenue without Noise in Munich:
small Stammtisch and Table evenings where founders, partners, decision-makers
and investors meet around AI.

**Problem.** When it is their turn, most founders describe their product and
forget to ask for anything, so the room cannot help them. Preparing a short,
specific intro takes time nobody spends before an evening event.

**How it works.** A founder signs in (Supabase Auth) and answers six short
questions: stage, product in one line, ideal partner type, who they want to
meet, one ask, and what they can offer the room (intros, experience, beta
places). On the server, an AI model reached through OpenRouter turns those
answers into an intro card in four labelled parts: *Who I am*, *What I'm
looking for*, *What I can offer* (one sentence each) and *My question to the
room*. A founder keeps one card per event (a Stammtisch, a Table), named when
the card is created. Every card is marked *AI-generated*; the founder can edit
it, let the AI write it again from the profile, or delete it. Row Level Security keeps each founder's profile and cards visible to
that founder only, and *Delete my data* removes the profile, every card and the
sign-in account at once.

Capstone project for Turing College, *Building with AI Agents*.

- **Live:** https://vouched-intro-card.vercel.app
- **Rules for agents and humans:** [AGENTS.md](AGENTS.md) (Claude reads it via [CLAUDE.md](CLAUDE.md))

## Pages

| Path | Who | What |
|---|---|---|
| `/` | everyone | Landing page |
| `/auth/login`, `/auth/sign-up` | everyone | Sign in, create account (no email confirmation, see *Sign-up*) |
| `/profile` | signed in | The six answers |
| `/cards` | signed in | One card per event: new card, list of events |
| `/cards/[id]` | signed in, own cards only | The card for one event, *Edit your card* |
| `/cards/[id]/edit` | signed in, own cards only | Edit the parts, let the AI write it again, delete |
| `/account` | signed in | *Delete my data* |

Signed-out visitors are redirected from every other path to `/auth/login`
(`proxy.ts`, rule in `lib/access.ts`), and every protected page and server
action checks the user again (`requireUser()`).

## Data

Three tables, all with Row Level Security and owner-only policies
([migrations](supabase/migrations/)):

- `profiles`: one row per user (stage, product, ideal_partner, want_to_meet, ask, offer)
- `intro_cards`: one card per event (event, body, question, model, edited).
  The body holds the three parts as three lines. Users may write only
  `event`, `body` and `question`; a trigger marks a change of body or
  question as edited. A unique index on `(user_id, lower(event))` keeps one
  card per event. *Let the AI write it again* calls `public.replace_card()`
  (security invoker), which swaps the old card for the new text in one
  transaction.
- `generation_attempts`: one row per generation attempt, written before the
  model is called. Users can add and read their own, never change or delete
  them, so the limit of 10 generations per hour cannot be reset.

Only the six profile answers and the event name are sent to the model, never
a name or email.
*Delete my data* calls `public.delete_my_account()`, which deletes the caller's
rows in all three tables and their `auth.users` entry; the app never uses the Supabase secret key.

## Setup

Requires Node 24 and a Supabase project.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npx supabase link --project-ref <your-project-ref>
npx supabase db push         # creates the tables, policies and functions
npm run dev                  # http://localhost:3000
```

### Environment variables

All four go into `.env.local` (git-ignored); `.env.example` lists the names.

| Name | Where to find the value | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → your project → Project Settings → API → *Project URL* | no, public by design |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase dashboard → Project Settings → API Keys → *Publishable key* | no, public by design; RLS protects the data |
| `OPENROUTER_API_KEY` | openrouter.ai → Keys → *Create key* | **yes**, server only, never `NEXT_PUBLIC_` |
| `SUPABASE_DB_PASSWORD` | the database password chosen when the Supabase project was created (Project Settings → Database to reset it) | **yes**, only for the CLI (`db push`), not on Vercel |

Without `OPENROUTER_API_KEY`, in development only, a fixed stand-in card is
written instead of calling a model. On Vercel the two Supabase variables are
set for Production and Preview; `OPENROUTER_API_KEY` for Production only and
marked Sensitive, so preview deployments cannot spend it. The live URL must be listed in Supabase under
Authentication → URL Configuration (Site URL and Redirect URLs).

### Sign-up

Email confirmation is switched off in the Supabase project (Authentication →
Sign In / Providers → Email → *Confirm email*). Supabase's built-in mail
service only delivers to members of the Supabase organisation, so with
confirmation on, a reviewer could not sign up. Without a custom SMTP server
this is the working choice for a demo; `app/auth/confirm` still handles the
link if confirmation is switched back on.

## Checks

```bash
npm test            # unit tests: access rules, profile and card validation, hourly limit, delete confirmation
npm run typecheck
npm run lint
```

`/security-scan` (Claude Code) runs three scanner subagents in parallel; the
latest result, with what was fixed and what was accepted, is in
[docs/security-scan.md](docs/security-scan.md).
Code reviews are kept in [docs/reviews/](docs/reviews/).

## Built with Claude Code

Beyond the core requirements:

- **Slash command and subagents:** `/security-scan` runs three scanner
  subagents (Supabase, Next.js, Vercel) in parallel; results in
  [docs/security-scan.md](docs/security-scan.md).
- **Skills:** `/code-review` before every merge and `/simplify` (four cleanup
  reviewers) on the larger change; Supabase agent skills in `.claude/skills/`.
- **Reviewed pull requests:** every feature went through a PR with a review
  before merging, saved in [docs/reviews/](docs/reviews/): #1 (the app), #3
  (offer field), #4 (design), #5 (one card per event, labelled parts), #6
  (README and scan fixes), #7 (consistency before submission).
- **Tests first** for every rule that decides access, cost or what counts as
  a card (`lib/*.test.ts`).

## Evaluation

How we know it works:

- **Unit tests** (`npm test`, 45) pin the rules that matter: who may open
  which page, what counts as a complete profile and a valid card (four parts,
  length limits, a question), one card per event, the hourly limit, the
  delete confirmation.
- **Database rules** were checked against the live project: Row Level
  Security on all three tables, column grants, and `/security-scan` (no
  Critical, High or Medium findings, see [docs/security-scan.md](docs/security-scan.md)).
- **In the browser,** on the real path: sign up, fill in the profile, write a
  card for an event, try the same event again (refused), edit, let the AI
  write it again, delete my data. Signed out, every app page redirects to the
  sign-in page.
- **The model's output:** the cards follow the four parts and stay within the
  limits. Its known weakness is generalising details (in one test "intros to
  tax advisors in Munich" became "working with advisors in Munich"), which
  is why every card can be edited before the event.

## Out of scope

Sharing cards with other members, event sign-up, payments (those live in the
Revenue without Noise shop), German UI.
