# Starting Texts

Replace everything in brackets, and delete the lines and rows that don't apply.

## `AGENTS.md`

```markdown
# [Project] agent instructions

[One sentence: what the project is and for whom.]

## Which file is responsible for what

| File | Responsible for |
|---|---|
| `AGENTS.md` | How to work in this repo |
| `CODING_STANDARDS.md` | What good code is here. Read it before writing or reviewing code |
| `docs/decisions/` | Why a decision that is hard to reverse was made, one file each |
| The issue tracker | Ideas, specs, plans and tasks. Never a file in the repo |
| [Config of the checks] | Every rule a tool can check |

[Other files that hold something an agent needs, such as a glossary.]

## Issue tracker

[GitHub or GitLab] Issues on `[owner/project]`, through [`gh` or `glab`]. The `ticket-tracking` skill says how tickets work.

| Type or status | Label |
|---|---|
| Idea | `idea` |
| Feature | `feature` |
| Task | `task` |
| Open | no label |
| Ready | `ready` |
| Parked | `parked` |

[Only rules that differ from the skill or add to it: other required labels, branch names, commit format, squash or not, what to leave alone.]

## Commands

| To | Run |
|---|---|
| Install | `[command]` |
| Check everything | `[command]` |
| Run one test | `[command]` |
| Start the app | `[command]` |
```

List `docs/decisions/` even before it exists; the first decision creates it. If the repo keeps its decisions elsewhere, name that place.

## `CODING_STANDARDS.md`

For an established repo, write the principles you found in this form. Only those you can show a file for, ten at most; a small repo may have three:

```markdown
# Coding standards

What good code is in this repo. Rules a tool can check are in [the config files], not here.

**[The principle as a short sentence.]** [What it means here, in one or two sentences.] See `[file that shows it]`.
```

For an empty repo, start with these, and adapt the words to its language:

```markdown
# Coding standards

What good code is in this repo. Rules a tool can check are in their config, not here.

**Simple until it pays.** Write the plainest code that works. An abstraction or pattern enters when the code needs it, not before.

**Names say what a thing is**, in the words the project's users use. One word per concept.

**Modules hide their insides.** Each offers a small interface; others use only that.

**Rules are apart from technology.** The logic of the project does not know about the database, network or framework.

**Check input at the edge.** Inside, the code works only with valid values.

**Errors surface.** A fallback or a caught exception needs a situation that really happens.

**Tests check behaviour, not implementation.** A bug gets a failing test before its fix.
```

## Labels

| Label | Description |
|---|---|
| `idea` | Vague: what or how is still undecided |
| `feature` | Big and defined: holds the spec and the plan |
| `task` | Fits in one session, alone or inside a feature |
| `ready` | Can be built without asking anyone |
| `parked` | Not a priority now |

Common matches in established repos: `enhancement` for Feature, `bug` or `chore` for Task (a type may have several labels; say when to use which), `backlog` or `on hold` for Parked.

## Ticket templates

| Tracker | Folder | Sets the label with |
|---|---|---|
| GitHub | `.github/ISSUE_TEMPLATE/<type>.md` | Front matter: `name`, `about`, `labels` |
| GitLab | `.gitlab/issue_templates/<Type>.md` | A last line: `/label ~"<label>"` |

They work once they are on the default branch.

**Idea**

```markdown
## What I have in mind

## Why it matters

## Open Questions
```

**Feature**

```markdown
## Background

<!-- What is missing or wrong, for whom, and what is true when it is solved. The spec and the plan are added later. -->

## Open Questions
```

**Task**

```markdown
## What to do

<!-- For a bug: the steps that reproduce it, what you expected, and what happened. With a separate bug label, give it its own template with those three as headings. -->

## Acceptance criteria

- [ ]

## How to verify
```

## Merge request template

`.github/pull_request_template.md` or `.gitlab/merge_request_templates/Default.md`:

```markdown
Closes #

## What changed

## How it was verified
```
