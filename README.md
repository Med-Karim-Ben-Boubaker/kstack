# kstack

Agent skills and rules for Claude Code and Codex. Clone it, run one script, `git pull` to update.

## Structure

```
skills/<name>/          one folder per skill, directly under skills/
  SKILL.md              the skill: name, description, instructions
  agents/openai.yaml    Codex display name and invocation policy
  *.md                  reference files the skill loads when needed
rules/*.md              always-on instructions
output-styles/          Claude Code output styles (Brief)
hooks/                  Claude Code hooks the Brief style relies on
install.sh              links all of the above into Claude Code and Codex
```

Skills are never nested in group folders, because Codex finds skills only one level deep. [`skills/README.md`](skills/README.md) lists them in three groups:

| Group | What |
|---|---|
| Engineering | Code work: issues, spec and tickets, implement, TDD, review, PRs, bug diagnosis, diagrams |
| Productivity | Consulting, hand-off, writing for agents, codebase design, design patterns |
| Principles (`principle-*`) | Six rules of judgement, one question each; their core is always on through `rules/engineering-defaults.md` |

Every skill is model-invoked: the user, an agent, a worker or another skill can call it by name, and the agent can pick it when the task matches its description. No skill sets `disable-model-invocation` (Claude Code) or `policy.allow_implicit_invocation: false` (Codex), because either one stops workers from loading it ([ADR 0012](docs/adr/0012-every-skill-model-invoked.md)). Naming rules are in [`AGENTS.md`](AGENTS.md). Many skills are forked from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT, see [`LICENSE-mattpocock`](LICENSE-mattpocock)); [`UPSTREAM.md`](UPSTREAM.md) maps their names.

## Install

```bash
git clone https://github.com/Med-Karim-Ben-Boubaker/kstack ~/kstack
~/kstack/install.sh --dry-run
~/kstack/install.sh
```

The script links every skill, rule and output style into the clone, so the tools read the files in it:

| Tool | Skills | Rules | Also |
|---|---|---|---|
| Claude Code | `~/.claude/skills/<name>` | `~/.claude/rules/<rule>.md` | the `Brief` output style in `~/.claude/output-styles/`, and three hooks from [`hooks/`](hooks) added to `~/.claude/settings.json` |
| Codex | `~/.agents/skills/<name>` | one managed block in `~/.codex/AGENTS.md` | nothing: Codex has no output styles or hooks |

The hooks are a per-prompt reminder of the reply shape and a checker that holds HTML artifacts to a page budget. The script backs up `settings.json` first, sets `outputStyle`, and leaves other settings and hooks alone. Why and how much the Brief style helps: [the research](docs/research/2026-12-14-brief-dense-replies-and-artifacts.md) and [the evals](output-styles/evals/results/iteration-2/benchmark.md). Codex's own `~/.codex/rules/*.rules` files are command-approval policies, not instructions, and the script doesn't touch them.

Run `--dry-run` first and show the user what would change. The script skips any skill, rule or style whose name is already taken by something that isn't one of its links. Report those to the user, and use `--force` only if they agree to replace them. `--claude` or `--codex` limits the run to one tool, and `--remove` uninstalls. Skills are called by their plain names, `/tdd` or `/write-pr`, with no prefix. Start a new session to load them.

## Browser tools (optional)

[`use-browser`](skills/use-browser/SKILL.md) drives `agent-browser` and `opencli`, and records video with `ffmpeg`. A script installs them, skipping what is already there:

```bash
~/kstack/scripts/install-browser-tools.sh --dry-run
~/kstack/scripts/install-browser-tools.sh
```

`opencli` also needs its Browser Bridge extension in your Chrome, added by hand; `opencli doctor` checks it.

## Update

```bash
git -C ~/kstack pull
~/kstack/install.sh
```

- `pull` alone updates every changed skill, rule, style and hook in Claude Code, because they are all links into the clone.
- Rerun `install.sh` after a pull that adds or removes skills, rules or styles. It links new ones and drops links whose source is gone.
- Codex keeps a copy of the rules in `~/.codex/AGENTS.md`, so for Codex rerun it after every pull.
- Edits to the clone take effect at once, with no pull. Find the clone with `readlink -f ~/.claude/skills/tdd`.

Start a new session after an update.
