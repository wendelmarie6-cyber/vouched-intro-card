---
description: Run all three security scanners in parallel and merge their findings into one report.
---

Dispatch all three security subagents **in parallel**, in a single message, so
they run at the same time rather than one after another:

- `supabase-security-scanner` — RLS, policies, key exposure, storage buckets
- `nextjs-security-scanner` — data crossing into the browser, server-action
  auth, IDOR
- `vercel-security-scanner` — environment variable scoping, preview exposure,
  security headers

Each has its own context window, so the whole audit takes about as long as the
slowest one rather than the sum of the three.

Wait for all three. Then merge their findings into one report grouped by
severity: **Critical**, **High**, **Medium**, **Low**.

Where the same issue appears in more than one scanner's output, list it once
and name which scanners flagged it. Two scanners agreeing is worth knowing;
the same finding printed twice is not.

Separate what was **verified** from what a human still has to check in a
dashboard. The scanners can read files and the live deployment; they cannot
sign in to Supabase or Vercel. A finding that depends on a setting nobody
looked at is an open question, not a result, and saying so is the difference
between an audit and a guess.

**The scanners report only.** No file is changed by this command.
