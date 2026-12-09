@AGENTS.md

The idea in plain language and every rule live in [AGENTS.md](AGENTS.md), which
every coding agent reads. This file is the Claude-specific door into them.

Claude-specific:

- `/security-scan` (`.claude/commands/security-scan.md`) dispatches the three
  scanner subagents in `.claude/agents/` in parallel and merges their reports.
- Supabase work uses the skills in `.claude/skills/` (`supabase`,
  `supabase-postgres-best-practices`, `supabase-security`), not memory.
