---
name: use-browser
description: "Picks one browser tool per job and drives it: agent-browser to test, dogfood, debug and record video proof of a web app; opencli to read data from the user's logged-in Chrome; T3 Code's preview only when the user watches. Use before any browser work, including proving a UI change or reproducing a frontend bug."
---

# Use a Browser

## Overview

Each job has one tool:

## When to Use

- Any browser work: testing, proving a UI change, reproducing a frontend bug, reading a site

**When NOT to use:** Reading a public page: fetch it. For inspecting the DOM, network or performance with the chrome-devtools MCP server configured, follow `browser-testing-with-devtools`.

## How It Works

| Job | Tool |
|---|---|
| Test or walk through an app, reproduce or debug a frontend bug, capture proof | `agent-browser`, in its own Chromium |
| Read a site the user is logged in to (X, LinkedIn, Reddit, …) | `opencli`, through the user's own Chrome |
| Show the user a page while they watch, in T3 Code | `preview_*` tools |
| Committed e2e tests | the repo's own test library, not this skill |

Use another browser tool only when the user names it or these can't reach the page. When a tool is missing (`command -v agent-browser opencli ffmpeg`), stop and give the user `scripts/install-browser-tools.sh` from the kstack clone; never install it yourself.

## agent-browser

Load the guide of the installed version first: `agent-browser skills get core`, and `dogfood` for a bug hunt.

- One session per task (`--session <task>`), closed when done.
- Read with `snapshot -i` and act on its `@eN` refs. Take a screenshot only when the look matters.
- Debug in the session that shows the bug: `console`, `errors`, `network requests`, `trace`, `profiler`, `react inspect <id>`.
- **Logins:** with the user's agreement, copy them once from their Chrome with `agent-browser --auto-connect state save <file>`, then start with `--state <file>`. The file holds session cookies: keep it in the sandbox, out of git, and delete it at the end.

## Video of anything that moves

One criterion per take, 5 to 20 seconds:

```
agent-browser --session <task> record start <dir>/<criterion>.mp4 --contact-sheet
… the steps …
agent-browser --session <task> record stop
ffmpeg -loglevel error -y -i <criterion>.mp4 -vf "fps=12,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" <criterion>.gif
```

You can't watch a video, so look at `<criterion>.contact-sheet.png`: it proves the criterion only when its frames show the change happening. Add `--cursor` for drags and hovers, `--fps 60` for fast motion. Keep a GIF under about 10 MB. Never record the user's own Chrome into something others see.

## opencli

It acts as the user, with their cookies.

- Look commands up first: `opencli list`, `opencli <site> --help`. Names are often not the obvious ones.
- `[read]` commands run freely. A `[write]` command (post, like, message) runs only when the user asked for that exact action.
- Fetch only what the task needs; some sites count views against a monthly limit.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "The command ran without errors, so the video shows it" | You can't watch a video. Look at the contact sheet. |
| "I'll use the user's own Chrome, it's already logged in" | It acts as the user. A copied session in its own browser is enough to test. |

## Red Flags

- A `[write]` command the user didn't ask for
- A saved login left on disk after the task
- A recording of the user's own Chrome that others will see

## Verification

- [ ] The proof was looked at and shows the claim
- [ ] The session is closed and any saved login is deleted
