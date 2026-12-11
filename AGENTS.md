# Vouched Intro Card

## The idea, in plain language

Vouched is the invitation-only community of Revenue without Noise, a
go-to-market practice in Munich: small rounds (a monthly Stammtisch, niche
Tables) where founders, partners, decision-makers and investors meet around AI.
At every round each founder gets about a minute. Most use it to describe their
product and forget to ask for anything.

This app fixes that minute. A founder signs in, answers six short questions
(stage, product in one line, ideal partner type, who they want to meet, one
ask, what they can offer the room), and an AI model writes an **intro card**
in four labelled parts: *Who I am*, *What I'm looking for*, *What I can offer*
(one sentence each, first person) and *My question to the room*. A founder
keeps one card per event (a Stammtisch, a Table); each can be edited or
written again by the AI. The founder can delete
everything with one button.

It is the capstone of the Turing College module *Building with AI Agents*.
Founders pay Vouched for preparation and intros, never for a seat; the card is
part of that preparation.

## Stack

- Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript, Tailwind CSS 4
- Supabase (Postgres + Auth) through `@supabase/ssr`, publishable key only
- OpenRouter, called with `fetch` from the server (`lib/ai/write-card.ts`)
- Vitest for pure functions; ESLint; hosted on Vercel
- npm; `.npmrc` refuses package versions younger than 7 days

## Rules

### Access

- **Two layers.** `proxy.ts` sends signed-out requests to `/auth/login`, using
  the rule in `lib/access.ts` (public: `/` and `/auth/*`, nothing else). *And*
  every protected page and every server action calls `requireUser()`.
- **Rows are protected by Row Level Security,** not by the app. Every table
  with user data (`profiles`, `intro_cards`, `generation_attempts`) has RLS on
  and policies comparing `(select auth.uid())` with the owner column,
  `to authenticated`. RLS is never switched off.
- **Columns are protected too.** Users may write only `event`, `body` and
  `question` of a card (`edited` is set by a trigger) and may never update or delete a
  `generation_attempts` row. A policy says *whose* row; a grant says *which
  columns*. A new column gets its grant decided in the same migration.
- **All reads and writes go through `lib/db.ts`.** No component calls
  `supabase.from(...)`. Functions there throw errors and never filter by
  `user_id`; the policies do that.
- **Check signed out.** After any change to routing, open the live URL in a
  private window: only the landing page and sign-in may show.

### Secrets

- `.env.local` is never committed (`.gitignore` ignores `.env*` except
  `.env.example`, which holds names only).
- `OPENROUTER_API_KEY` has no `NEXT_PUBLIC_` prefix and is only read in
  `lib/ai/write-card.ts`, which imports `server-only`.
- The Supabase secret (service role) key is **not used**. "Delete my data"
  runs `public.delete_my_account()`, a `security definer` function that takes
  no argument and can only delete the caller (see the migration).
- No secret in code, comments, commit messages, docs or chat output.

### AI

- Every model call is server-side. Only the six profile answers and the event
  name go to the model: no name, no email, no user id.
- Every card shows **"AI-generated"** (EU AI Act Art. 50); an edited card
  shows "AI-generated, edited by you".
- The model's answer is only saved if `parseCard` accepts it (all four parts
  present and within their length limits, a question ending in "?").
  Otherwise the founder sees an error.
- One card per event: the unique index on `(user_id, lower(event))` decides,
  the app's check only gives the friendlier message first.
- At most `MAX_CARDS_PER_HOUR` generations per account per hour (cost
  ceiling). The rule is `attemptAllowed` in `lib/card.ts`; the count comes
  only from `record_generation_attempt()`, which records the attempt before
  the model is called. Never count cards for this: cards can be deleted.
- The model slug lives in `lib/ai/model.ts`, one line.
- Tests never call the real model. Without a key, in development, a fixed
  stand-in card is used; in production the stand-in is off.

### Data and privacy

- No real people's data in code, seeds, tests or examples.
- "Delete my data" (`/account`) removes profile, cards and the auth account.
- Schema changes only as migrations in `supabase/migrations/`, then
  `npx supabase db push` and `npm run types:db`. New tables get RLS and their
  policies in the same migration.

### Working

- **Tests:** a rule that decides access, cost or what is saved gets a failing
  test first, then the code. Before every commit, run and report:
  `npm test`, `npm run typecheck`, `npm run lint`.
- **Security:** run `/security-scan` (three scanner subagents in
  `.claude/agents/`) before merging to `main`; record the result in
  `docs/security-scan.md`.
- **Packages:** ask before adding one.
- **Git:** one feature per branch, pull request reviewed before merging.
  Commit or push only when asked. Stage files by name, never `git add -A`.
- **Language:** conversation in German; code, UI, commits in English.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
