# kstack

Agent skills and rules for Claude Code and Codex.

- `skills/`: one folder per skill, listed in [`skills/README.md`](skills/README.md).
- `rules/`: always-on instructions.
- `hooks/`: Claude Code hooks, a reply-shape reminder and an HTML page-budget check.

## Install

```bash
git clone https://github.com/Med-Karim-Ben-Boubaker/kstack ~/kstack
~/kstack/install.sh --dry-run   # see what changes
~/kstack/install.sh
```

The script links the skills and rules into `~/.claude/` and `~/.agents/skills/`, writes the rules into `~/.codex/AGENTS.md`, and adds the hooks to `~/.claude/settings.json` (backed up first). It skips any name already taken; `--force` replaces it. `--claude` or `--codex` installs for one tool, and `--remove` uninstalls.

Start a new session, then call skills by name: `/tdd`, `/write-pr`.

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

[MIT](LICENSE). Many skills are forked from [mattpocock/skills](https://github.com/mattpocock/skills).
