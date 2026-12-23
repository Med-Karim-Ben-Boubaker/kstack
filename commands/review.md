---
description: Conduct a five-axis code review — correctness, readability, architecture, security, performance
disable-model-invocation: true
---

Invoke the agent-skills:code-review-and-quality skill.

Review the merge request in `$ARGUMENTS` (`/review !8`), or the current branch's. Read the ticket it closes: its acceptance criteria are the spec. Without a merge request, do the following on the local changes.

Read the coding standards `AGENTS.md` points to, and run the repo's full check command. A change that breaks one of their principles or design patterns is a Required finding; name the principle.

Review the changes across all five axes:

1. **Correctness** — Does it match the spec? Edge cases handled? Tests adequate?
2. **Readability** — Clear names? Straightforward logic? Well-organized?
3. **Architecture** — Follows existing patterns? Clean boundaries? Right abstraction level?
4. **Security** — Input validated? Secrets safe? Auth checked? (Use security-and-hardening skill)
5. **Performance** — No N+1 queries? No unbounded ops? (Use performance-optimization skill)

Categorize findings as Critical, Required, Optional, or Nit.
Output a structured review with specific file:line references and fix recommendations. Post it as one comment on the merge request, and tell the user whether it can be merged. Ask before fixing anything; the user merges.
