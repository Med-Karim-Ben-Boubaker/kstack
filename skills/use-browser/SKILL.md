---
name: use-browser
description: "Picks one browser tool per job and drives it: agent-browser to test, dogfood, debug and record video proof of a web app; opencli to read data from the user's logged-in Chrome; T3 Code's preview only when the user watches. Use before any browser work, including proving a UI change or reproducing a frontend bug."
---

# Use the browser

Several browser tools can do overlapping things, and mixing them costs tokens and leaks sessions. Each job has one tool:

| Job | Tool | Browser it drives |
|---|---|---|
| Test, dogfood or walk through an app; reproduce a frontend bug; capture proof | `agent-browser` | Its own Chromium, one named session per task |
| Debug the page: network, console, DOM, storage, performance, React | `agent-browser` | Same session as the repro |
| Read data from a site the user is logged in to (X, LinkedIn, Reddit, …) | `opencli` | The user's own Chrome, through its Browser Bridge extension |
| Show the user a page while they watch, in T3 Code | `preview_*` tools | T3 Code's browser pane |
| Committed e2e tests in a repo | The repo's test library (Playwright and the like) | That's test code, not this skill |

Use no other browser tool (Playwright MCP, chrome-devtools MCP, Claude in Chrome, computer use) unless the user names it. Driving the browser with screenshots and clicks by coordinates is the last resort, for a page the tools above can't reach.

## 1. Check the tools are there

Run `command -v agent-browser opencli ffmpeg`. If one the job needs is missing, stop and give the user the install command: `scripts/install-browser-tools.sh` in the kstack clone, or `npm i -g agent-browser && agent-browser install` and `npm i -g @jackwener/opencli`. Never install on your own. `ffmpeg` is needed for video. `opencli doctor` checks that its Chrome extension is connected.

## 2. Test, dogfood and debug with agent-browser

Before the first command in a session, load the guide that matches the installed version: `agent-browser skills get core`. For exploratory testing or a bug hunt, also `agent-browser skills get dogfood`.

- Give every task its own session (`--session <task>`) and close it when done (`agent-browser --session <task> close`), so parallel workers don't share a page.
- Read the page with `snapshot -i` and act on its `@eN` refs. Take a screenshot only when the look is the point.
- Debug in the session that shows the bug: `console`, `errors`, `network requests`, `network har start|stop <path>`, `trace start|stop <path>`, `profiler start|stop <path>`, `react inspect <id>`. Quote the failing request or console line, not the whole log.
- **Logins for testing.** Copy them once from the user's running Chrome with `agent-browser --auto-connect state save <file>`, then start each test session with `--state <file>`. The file holds session cookies: keep it in the sandbox, out of git, and delete it when the task ends. `--auto-connect` drives the user's real Chrome, so use it only for that copy, and only when the user agreed.

A walk that follows a brief with every step and expected result spelled out can run in a Haiku worker (the `workers` rule).

## 3. Record proof of anything that moves

A screenshot shows one moment. Anything that happens over time needs a video: an animation, a transition, a drag, a hover, a loading or empty state, a multi-step flow, or a bug that used to show and now doesn't. A state readable at a glance (a layout, a value, a message) needs only a screenshot.

1. Open the page, then record one criterion per take, 5 to 20 seconds long:

   ```
   agent-browser --session <task> record start <dir>/<criterion>.mp4 --contact-sheet
   … the steps that show the criterion …
   agent-browser --session <task> record stop
   ```

   Add `--cursor` when a pointer matters (drags, hovers) and `--fps 60` for fast motion. `record stop` also writes `<criterion>.contact-sheet.png`.
2. **Look at the contact sheet.** You can't watch a video, only still images. The contact sheet is a row of timestamped frames with the changes boxed. A criterion is proven only when those frames show the change happening: the start state, the motion, the end state. A video that exists proves nothing on its own.
3. For a pull request, chat or ticket, make a GIF next to the video:

   ```
   ffmpeg -loglevel error -y -i <criterion>.mp4 -vf "fps=12,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" <criterion>.gif
   ```

   Keep it under about 10 MB: shorten the take or lower `fps` and `scale`.

Never record pages from the user's own Chrome into something others see: the video shows everything on screen.

## 4. Read the user's logged-in sites with opencli

`opencli` runs commands against sites through the user's Chrome, with their cookies, so every action is done as the user.

- Look the command up before you write it: `opencli list` and `opencli <site> --help` read only opencli's own command list, never a site or Chrome, so run them even when browsing isn't allowed yet. Site commands are often not named the obvious way (LinkedIn's feed is `timeline`), so never guess a name. Each command is tagged `[read]` or `[write]`.
- Run `[read]` commands freely. Run a `[write]` command (post, like, connect, message, send) only when the user asked for that exact action in this conversation.
- Mind each site's limits the help names (LinkedIn's people search counts against a monthly limit), and fetch only what the task needs.
- For a site with no command, `opencli browser` drives the user's Chrome directly, under the same read-only default. Use `agent-browser` instead whenever the page doesn't need the user's login.

## Done when

The task's answer or proof is in hand, every file it captured is listed by full path, each video's contact sheet was looked at, and every session you opened is closed.
