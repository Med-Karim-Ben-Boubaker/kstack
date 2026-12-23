# kstack

My personal skill set for daily engineering work: agent skills and rules for Claude Code and Codex.

- `skills/`: one folder per skill, listed in [`skills/README.md`](skills/README.md). 26 of the 45 come from Addy Osmani's [agent-skills](https://github.com/addyosmani/agent-skills).
- `commands/`: one per phase: `/spec`, `/plan`, `/build`, `/review`, `/ship` and a few more.
- `agents/`: the reviewers `/ship`, `/a11y` and `/webperf` start.
- `references/`: checklists several skills share.
- `rules/`: always-on instructions; the engineering principles and the workflow are in [`engineering-defaults.md`](rules/engineering-defaults.md).
- `hooks/`: Claude Code hooks, a reply-shape reminder and an HTML page-budget check.

## Install

```bash
git clone https://github.com/Med-Karim-Ben-Boubaker/kstack ~/kstack
~/kstack/install.sh --dry-run   # see what changes
~/kstack/install.sh
```

The script links the commands and agents into `~/.claude/commands/` and `~/.claude/agents/`, copies the skills into `~/.claude/skills/` and `~/.agents/skills/` (deleting its copies from the last run first), links the rules into `~/.claude/rules/`, writes the rules into `~/.codex/AGENTS.md`, and adds the hooks to `~/.claude/settings.json` (backed up first). It skips any name already taken; `--force` replaces it. `--claude` or `--codex` installs for one tool, and `--remove` uninstalls.

Start a new session, then type `/spec` and what you want.

## Update

```bash
git -C ~/kstack pull && ~/kstack/install.sh
```

## Browser tools (optional)

[`use-browser`](skills/use-browser/SKILL.md) needs `agent-browser`, `opencli` and `ffmpeg`:

```bash
~/kstack/scripts/install-browser-tools.sh
```

`opencli` also needs its Browser Bridge extension in Chrome; `opencli doctor` checks it.

## License

[MIT](LICENSE).
