# Agent instructions

kstack is agent-skills plus tickets. `CREDITS.md` names the version it was copied from.

- **Change Addy's files as little as possible.** Ticket behaviour goes in `skills/ticket-tracking/`; his files change only where they name a spec, plan, task, intent or idea file. `git diff 7f23df4 -- <file>` shows every change to one of them.
- **One owner per question.** [references/file-responsibilities.md](references/file-responsibilities.md) says which file holds what and which skill writes it. A new skill or file needs a question that none there answers; otherwise extend the one that does.
- **One way to do each thing.** Never add a file-based alternative to tickets.
- **Never edit `skills/*/references/shared/`.** Those are copies: edit `references/`, then run `node scripts/sync-shared-references.js`.
- **Keep the `agent-skills:` prefix** in the files. `install.sh` drops it from the installed copies.
- **Skills follow** [docs/skill-anatomy.md](docs/skill-anatomy.md), reviewers in `agents/` follow [docs/agents.md](docs/agents.md).
- **Before you finish,** run `scripts/git-hooks/pre-commit`. It runs on every commit once `git config core.hooksPath scripts/git-hooks` is set.
