# Explainer video playbook (synthesis, 2026-12-17)

**Goal.** After watching, the viewer can re-explain the idea in their own words and rebuild it (draw the architecture, re-derive the algorithm, implement it). Every scene, visual and second of motion is judged against that. Engagement and polish are not goals.

Sources: learning science (05), visual design (06), style notes (04), tools (07, 08), and teardowns of 7 channels / 16 videos (09-*), and a HyperFrames render test (§8). Rule numbers cite those files: `05#4` = rule 4 in 05. Effect sizes are quoted from 05/06 (Haiku research agents), not re-read in the papers.

## 1. What the channels teach us

| Channel | Copy | Avoid |
|---|---|---|
| ByteByteGo | Break the naive design with concrete numbers (`hash % N`, one server dies); one diagram mutated in place; small multiples for state over time; labels only, ~150 wpm | Memes/stock logos (~¼ of k8s frames); boxes named but never run; no recap |
| Gaurav Sen | Let the naive solution work, then break it with one change; recompute the same 3 inputs after each change; "take your time, think of a solution" pause (~5 s); one growing canvas | Naming before need; presenter blocking the board; live corrections |
| KodeKloud | Need before name: each component arrives as the answer to "somebody needs to…"; one persistent scene that slides into a plain diagram for the recap; "?" placeholder that becomes the answer; voiced objection then refutation | 7-minute ships analogy never bounded (teaches "the scheduler loads containers"); presenter over labels; promised topics never covered |
| freeCodeCamp | Demo step in four beats: intent → run → read the output line aloud → restate plainly; large full-screen terminal with the branch in the prompt; edited file shown before and after as proof; earlier diff kept as an inset; 2–6 min chapters titled by their sub-concepts | ~30 s per concept; no zoom or arrows, only the mouse cursor; the concept diagram never returns after the demo; on-screen output contradicting the narration (reversed `git diff`); colours that change meaning between slides |
| 3Blue1Brown | One running example pinned on screen; ≈1 new symbol/min, each introduced role-in-words → coloured label → symbol; one colour per role everywhere; "convenient lie" named and paid back later; skeleton first, then reused as chapter map; motion only to keep object identity | 190 wpm is fast for us; no prediction pauses or teach-back |
| Two Minute Papers | Reference result alone, then side-by-side with the new one, both labelled; one metric in a fixed slot; a persistent pipeline where only the changed stage is swapped; show where it fails | ~70% "that it works", ~30% "how"; narration that contradicts its own chart; hype beats |
| Fireship | Term cards (word + ≤8-word gloss); command card beside the state it changes; one colour code held across resets; each visual lands on its spoken noun | 232 wpm; ~20% reaction clips; picture and words disagree (merge vs fast-forward) |

**Common gap:** no channel asks the viewer to predict, recap or rebuild. That is exactly what the goal needs, so the skill adds it (05#4–8, #21–24).

## 2. Length and pace

- **Length fits the concept.** Minimum 60 s. No maximum; a concept that needs 8 minutes gets 8 minutes.
- **Segments ≤ 6 min** (Guo 2014, 04). Longer videos are chapters, each ending in a retrieval question; chapter titles list their sub-concepts (fCC).
- **Narration ~140–160 wpm** — a default, not a sourced optimum. Observed: Gaurav 131–135, ByteByteGo 143–162, KodeKloud 145–161, 3B1B 191, Fireship 232.
- **New visual state every ~15–25 s**; one new element per spoken noun; ≤1 new symbol or term per minute (3B1B).
- **Sizing rule (default heuristic, unsourced):** count the parts the viewer must rebuild (boxes + arrows + rules). Budget ~20–30 s per part, ~8 s per prediction pause (card + ~5 s silence, as Gaurav leaves), ~30 s intro/recap. Example: Fireship's Git script at 150 wpm with pauses ≈ 3–4 min (09-fireship).

## 2b. Voice (user requirement, 2026-12-17)

- **One voice for every video.** Model `qwen/qwen-audio-3.1-tts-flash` on OpenRouter; key in `~/.config/explainer-video/secrets.env`. Voice `Ava_v3.1` (user pick, 2026-12-17), fixed in the skill's config, never chosen per video.
- **Sound like a real teacher or co-worker talking to me**, not a reader. Write the narration as speech: contractions, short sentences, "you", "so", "notice that", a question before the answer, a plain aside when something is surprising.
- **Tone follows the content, never monotone.** Set the model's `instructions` per sentence or beat: curious when posing the problem, slower and deliberate on the key mechanism, lighter on a recap, matter-of-fact on a demo step, candid ("this part breaks") on a failure. Speed varies within 0.9–1.1 around the base.
- **Check by listening:** render the narration alone first; any sentence that sounds read-aloud or flat is rewritten or re-voiced before the visuals are timed to it.

## 3. Script template (full for `teach`; other modes take the rows named in §5)

Write the **objective first**, as one checkable sentence: "After this you can draw X and explain why Y" (05#23).

| Beat | What happens | Source |
|---|---|---|
| 1. Puzzle | A concrete case the viewer can't yet explain, or a real pain | 05#9, KodeKloud, TMP |
| 2. Skeleton | The few main parts and how they connect, unlabelled or "?" | 05#16, 3B1B, KodeKloud |
| 3. Pre-train | Name only the terms the next beat uses, each as a term card | 05#15, Fireship |
| 4. Naive version | It works on a small concrete input (4 servers, 8 keys) | BBG, Gaurav |
| 5. Break it | One change breaks it; recompute the same inputs on screen | 05#1–2, Gaurav |
| 6. Predict | Question card + ~5 s silence: "What would you change?" | 05#4, Gaurav |
| 7. Mechanism | Built up on the same diagram, one element per beat; principle named, not just step | 05#14, #17; 06#3 |
| 8. Pay back | Name each simplification and where the analogy breaks | 05#18, 3B1B, KodeKloud |
| 9. Recap | Final diagram clean, 2–3 rules on screen | BBG 04:45 |
| 10. Teach-back | "Pause. Redraw this and explain why X." Then show the answer again | 05#8, #24 |

Experienced viewer: skip basics they already know; show structure, let them fill details (05#12, expertise reversal d = −0.43).

## 4. Visual rules (condensed from 06 + teardowns)

1. **Every visual must show what the narration names right now.** Decoration has d ≈ 0.05; cut memes, stock logos, reaction clips (06#5).
2. **One persistent diagram per segment**, mutated in place; persistent objects keep identity across transitions, never fade-and-replace (06#20).
3. **Static for structure, build-up for sequence/cause, continuous motion only for continuous things** (06#1–4).
4. **Animate only what changes; dim the rest** (06#2; dimming itself unverified).
5. **One colour per role for the whole video, with a legend**; hue for categories only, position/length for quantities (06#6–8). Stricter than every channel we saw.
6. **Labels beside what they name**; on-screen text = labels and term cards, never the narration verbatim (06#18; Mayer redundancy).
7. **Architecture as C4 zoom levels**, every arrow labelled with meaning + protocol, every diagram titled with its scope (06#13–15).
8. **Show state, don't narrate it**: values, counters, stack, before/after as small multiples (06#12, #17; BBG token bucket).
9. **Before/after:** same input, reference alone then side by side, swap only the changed stage in a pipeline that stays on screen (TMP).
10. **Picture and words must agree**: check each scene's final frame against its narration line (Fireship's merge error).

## 5. Mode playbooks

| Mode | Objective shape | Specific moves |
|---|---|---|
| **teach** (concept) | "Draw/derive X, explain why Y" | Full template; running example pinned (3B1B); Manim for math/algorithms |
| **explain-code** (codebase/module) | "Sketch the components and trace a request through them" | C4 context → container → component; extract the real graph from the repo (dependency-cruiser / pydeps), never invent edges; trace one real request end to end with animated arrows; code shown cropped to the lines being read, with `file:line` |
| **walk-change** (diff/PR) | "Say what changed, why, and what still holds" | Old behaviour failing in the real artefact; same input; swap only the changed stage; magic-move between code states; name the check that still holds (TMP) |
| **prove** (narrated demo) | "See criterion N pass in the real app" | One criterion per take; four-beat demo step (fCC); before/after state; zoom to the line/element being read; include any failure honestly |

## 6. Tool routing: use tools, don't hand-draw everything

The compositor is HyperFrames 0.10.46 (HTML + GSAP → MP4). **Check its ~450-block registry first** (`npx hyperframes catalog <words>`), then outside tools, then hand-built SVG. "Tested" = rendered on this machine on 2026-12-17 (§8).

| Visual need | Tool | Into the compositor as | Tested |
|---|---|---|---|
| Build-up diagrams (boxes + arrows, one per beat) | Inline SVG + GSAP; registry `flowchart`, `hw-pipeline` (hand-drawn boxes, connectors drawing on) | SVG in the scene | Inline SVG build-up + dimming: **yes**. Blocks: no |
| Layout of large diagrams | D2 or Mermaid CLI → static SVG, then GSAP reveals its elements | Inlined SVG | No (D2's own animated SVG uses CSS animation; prefer GSAP for seekable frames) |
| C4 views of a real system | LikeC4 (`export png` per view; file 07 found no SVG export) | Image per zoom level | No |
| Real dependency graph of a repo | dependency-cruiser (JS/TS), pydeps (Python) → Mermaid/D2 | SVG | No |
| Code walkthroughs, diffs | Registry `code-morph` (tokens glide between snippets), `code-diff`, `code-highlight` (band sweeps target line, context dims), `code-scroll` (scroll to a line and spotlight it), `code-typing` | Block | No |
| Emphasis synced to narration | Registry `mk-callout-highlight` (word-by-word emphasis driven by one scalar) | Block | No |
| Math, algorithms, data structures, 3B1B-style transforms | ManimCE 0.22 (`--format=webm` keeps alpha; `Text`/Typst, no LaTeX) | Transparent clip as `<video data-start>` | Alpha WebM compositing: **yes** (ffmpeg-made VP9 alpha clip). Manim itself: not installed |
| Formulas in HTML | KaTeX (`renderToString`; `\htmlClass` for colour-by-role) | HTML | No |
| Terminal demos | VHS (scripted) | Video clip | No |
| Web app demos / proof | agent-browser `record` (`--cursor`, own per-action clock log) | Video clip + zoom from the click log | No |
| Voice | OpenRouter `/api/v1/audio/speech` (ElevenLabs flash-v2.5; word timestamps), one clip per sentence | `<audio id=… data-start>` per clip; scene times from `ffprobe` | Per-clip audio placement: **yes** (test tones). OpenRouter: no key yet |
| Icons | Simple Icons (CC0), Lucide/Phosphor | SVG | No |
| Music/SFX (optional) | Pixabay / CC0 Freesound; duck with `sidechaincompress` | Audio | No |

**Agent failure modes with Manim** (08): hallucinated APIs, LaTeX errors, layout overlap. Guard: render last frame with `-s`, look at it, repair the failing line only, cap retries at 5; a 6×6 anchor grid for placement (Code2Video).

## 7. Quality gate before a video is "done"

1. Objective sentence exists and the last scene's teach-back tests exactly it.
2. Contact sheet viewed: every scene shows what its narration line names; no decoration.
3. Colour legend consistent across all scenes.
4. Narration ≤155 wpm measured; every pause card has silence after it.
5. Every simplification and analogy has its "where it breaks" line.
6. explain-code / walk-change: every box and arrow traced to a real `file:line`.

## 8. HyperFrames render test (2026-12-17)

12 s, 1920×1080 composition in a scratch folder: SVG diagram built up by GSAP, inactive parts dimmed, a question card, a VP9 alpha WebM overlay, two audio clips at 0 s and 5 s.

- `npx hyperframes check` passed after one fix. It caught a real bug first: `<audio>` without `id` "will be SILENT in renders". Rule: every timed element gets an `id`.
- `npx hyperframes render -o out.mp4`: exit 0, H.264 1920×1080 + AAC, 12.000 s, **78 s wall** (~6.5× realtime) on system Chrome in screenshot mode. A 5-min video ≈ 30+ min; `chrome-headless-shell` is the CLI's suggested faster path (untested).
- Contact sheet: build-up order, dimming and alpha overlay all correct (no black box). Audio RMS −21 dB during both clips, silent between and after.
- `init` offers to install skills into `~/.claude/skills`; skipped with `--skip-skills`. It also writes usage telemetry attribution (`--skill`); opt-out not checked.

## Unverified / open

- Pause-and-predict effect inside videos: evidence comes from ICAP and generative-learning studies, not video trials (05).
- Dimming, camera zoom and cursor cues as learning aids: not verified (06).
- HyperFrames tested (§8); d2, vhs, manim, LikeC4 and the registry code blocks are not installed or tried.
- 3B1B colours and ByteByteGo hex values are estimates from 480p JPEG frames.
- Only excerpts of long videos were analysed (fCC: 0–12 and 30–55 min; 3B1B: first 12–15 min).

## Feedback log (from the user's review loop)

| Date | Video | Feedback | Rule now |
|---|---|---|---|
| 2026-12-17 | 01 AI evals book | "The core is the important concepts in the book", not my past misreadings | A video about a source teaches the source's key concepts, picked for my interests. What I misunderstood earlier only sets emphasis; it never becomes the structure. |
| 2026-12-17 | 01 AI evals book | "The video should replace reading the book; use the book's examples and stories" | For a book or paper, carry the author's own examples, stories and numbers into the script; they give each concept its context. |
| 2026-12-17 | 01 part 1 | "Not dynamic; looks like PowerPoint slides moving." Wants motion graphics: smooth transitions between visual states, shimmer, real animation | Motion carries the idea: elements morph/move into their next state (no fade-out/fade-in slide swaps), a camera that pans/zooms over one world, things that flow (dots along arrows, items clustering, counters, bars growing). A cut between unrelated scenes is the exception. |
| 2026-12-17 | 01 part 1 | Too much text on screen; the teacher's voice should explain | On screen: keywords, numbers, shapes. Sentences belong in the narration. A card with a full sentence is the exception (a quoted prompt). |
| 2026-12-17 | 01 part 1 | "Don't mention the book name, the authors, chapters" | Teach the synthesized ideas. No title/author/chapter/page in narration or on screen. |
| 2026-12-17 | 01 part 1 | Pace "sometimes too slow" | Base speed 1.1, line gap 0.25 s, beat gap 0.6 s; target ≥150 wpm incl. pauses. |
| 2026-12-17 | 01 part 1 | Missing the method details they care about (open coding, axial coding, how to write a note) | For a method, show it being done on a concrete example (a real note written on a real trace), not just its name. |
| 2026-12-17 | 01 | "Do a video about the whole book, structured as the book's Analyze → Measure → Improve" | Use the source's own backbone as the video's persistent structure. |
| 2026-12-17 | 02 error-analysis clip | Flow and animation "much better"; but too many colours, design "generally not good". Wants one design system: black ground, few high-contrast colours, whiteboard look (reference frames: hand-lettered titles, outline icons, curved arrows) | Pending: a fixed design system (palette with one role per colour, fonts, icon and arrow style) in `design-system.md`, applied to every video. No gradients or glow blobs. |
| 2026-12-17 | design theory round | Asked for the theory and professional terms behind the principles | Rules now cite five theories (perception, cognition, motion, visual, editing) in motion-craft.md; design system v1 in design-system.md; ambient/glow motion off by default (coherence principle); colour gates measured by `scripts/measure_palette.py`. |
| 2026-12-17 | 03 evals-loop | Notes overlapped at 2:03; wants Haiku reviewers that find layout, overflow and animation bugs and a fix loop, explained in video-pro terms | New QC step (qc.md, qc_frames.py): 2 fps sheets, 8 Haiku reviewers by dimension, planted seeds for recall, verify majors on full-res frames, fix the class in motion.js. |
| 2026-12-17 | 03 QC loop | "Taking a lot of time; limit to one pass" | QC is one Haiku pass, then fix, re-render once and self-check only the fixed windows. |
