---
status: accepted
---

# Install by clone and link, not plugin marketplaces; the repo becomes kstack

The repo is renamed from `karim-skills` to `kstack` (on GitHub and on disk). It drops the Claude Code and Codex plugin manifests (`.claude-plugin/`, `.codex-plugin/`, `.agents/plugins/`). Installing is now a clone plus `install.sh`, which links each `skills/<name>` into `~/.claude/skills/` and `~/.agents/skills/`, alongside the rules, output style and hooks that `scripts/install-rules.sh` already installed. `install-rules.sh` is merged into `install.sh`. Updating is `git pull`.

The plugins needed two install paths (a marketplace for skills, a clone for rules, styles and hooks) and a release step: both tools cache plugins by version, so a skill edit reached nobody until `version` was raised in two manifests in step. Links into one clone remove the release step, the second install path and the version check in `check-skills.py`. The model is [t3dotgg/tstack](https://github.com/t3dotgg/tstack), which installs by clone and copy. Here links replace copies, so a pull updates the skills without rerunning anything.

Skills lose the `karim-skills:` namespace and are called by plain name. A user skill with the same name in `~/.claude/skills/` or `~/.agents/skills/` clashes, and `install.sh` skips it and says so. No skill calls another by its namespaced name, so nothing inside the repo breaks. Codex reads `~/.agents/skills/` and follows symlinked skill folders (`codex-rs/ext/skills/src/host_roots.rs`, `loader/discovery.rs`).

**Considered options:** keep the plugins and add skills to the script (two ways to get the same skills, still needs releases); copy like tstack (every edit needs a rerun); a `curl | bash` one-liner (saves one line, hides what runs).

**Revisit when:** someone needs pinned versions or a rollback that `git checkout <tag>` can't give, or a tool stops reading user skill folders through links.
