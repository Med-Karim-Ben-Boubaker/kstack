# Agent instructions

kstack is agent-skills plus tickets. `CREDITS.md` names the version it was copied from.

- **Change Addy's files as little as possible.** Ticket behaviour goes in `references/tickets.md`; a skill or command gets at most one "With an issue tracker" note that points to it. `git diff 7f23df4 -- skills commands agents references` shows every change to his files.
- **Never edit `skills/*/references/shared/`.** Those are copies: edit `references/`, then run `node scripts/sync-shared-references.js`.
- **Keep the `agent-skills:` prefix** in the files. `install.sh` drops it from the installed copies.
- **Skills follow** [docs/skill-anatomy.md](docs/skill-anatomy.md), reviewers in `agents/` follow [docs/agents.md](docs/agents.md).
- **Before you finish,** run `scripts/git-hooks/pre-commit`. It runs on every commit once `git config core.hooksPath scripts/git-hooks` is set.
