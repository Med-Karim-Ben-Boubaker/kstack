---
name: catch-me-up
description: "Catches the user up on what changed in this chat since their last message, then lists each decision waiting on them with what they need to decide. Read-only. Use for 'catch me up'."
---

# Catch me up

Catch the user up on what changed in this chat since the last message they wrote before calling this skill, and help them understand each change, not only where it stands. Then lay out every decision waiting on them so they can make it from your reply alone. Notifications, subagent results and task reports are not their messages. Assume the user remembers their last message and nothing after it.

Use plain words, short sentences, no jargon, one person catching another up. Say what changed for the user, not how you did it: "the tests pass", not "CI is green". Leave out hashes, file paths, commands, build numbers and test counts unless the user needs one to act. Call each PR, branch or agent by a name the user would know, not a label you invented. If a fact needs context to make sense, give the context or leave the fact out.

## Gather what changed

Keep this turn read-only. Make visuals only from what you already have: don't change code, start an app or a job, or post anything. Collect your own work since that message, the reports from subagents and workers, and messages from anyone else in this chat. Check the current state of each PR, CI run or agent this chat touched. Check each number you will show against the facts it comes from, and say so when you correct one.

An **action item** is a decision or step only the user can take: a product choice, an approval, an irreversible action, access you lack. Include any still waiting on the user, even one raised before their last message. Work you can still do yourself is not an action item. Never make up a decision to fill the reply. A step the user didn't ask for and the work doesn't need is not an action item, unless it is irreversible and waiting on them: give it one line and no visual.

One decision can cover many items, such as each PR in a set waiting to merge. For each item, collect its link, what it changes for users, the evidence behind your pick, its risk, and your pick. Write "unknown" for a fact the decision needs that you don't know. Leave out a link you don't have.

## Write the reply

Spend words on the decisions, not the story. Keep what happened under 100 words, not counting pictures, and shorter when less happened. Leave out work that changed nothing for the user. Give each item about 30 words. The reply grows with the number of items: never cut items or shrink them to hit a word count, never a count in place of a list, never a link in place of an item. A link can add depth, but the reply alone must be enough to decide.

1. **Open** with one short sentence naming what waits on the user, or saying nothing does. If nothing happened and nothing waits, say so and stop.
2. **What happened, pictures first.** Embed the screenshots and videos the work produced, then any diagram that explains a change. Then one short bullet per thing the user asked for: what came of it, and whether it is done, still running, failed or not checked. Write each line as you would say it out loud: "Search was slow from a missing index", not "Search review: done". Name any bug found and fixed on the way. Each line must stay true read alone. Never mark something done that still waits on the user, and leave out what the action items say. Under that, at most three short lines that change what the user knows or must do. Then one line naming work left that you can do yourself.
3. **Action items.** Ask the decision the user owns (merge, approve, pick) and give your pick. A step you would take first goes in your pick; so does anything that must happen first and anything that can't be undone. Give the number or link of each PR, issue or agent a decision is about.
   - A decision about one item is one bullet: the decision, your pick, what it changes for users, the evidence, and its risk.
   - When items share a decision, write the decision and your pick once, then one bullet per item, riskiest first: its link and name, what it changes for users, the evidence, its risk. Name an item's pick only where it differs. Give every risk, even a low one ("Low risk: only the colours change"). Say what waiting costs only when it is more than a delay, such as a deadline or lost data.
   - For a choice between options, give every option you weighed with what it gets the user and what it costs, and the current state when there is one. Those costs are the risk; add no separate risk line. When screenshots above show the options, put each option's gain and cost under its screenshot.

## Visuals

A visual is a picture: a screenshot, a video, a Mermaid diagram, a chart, a generated image. A Markdown table is not a visual.

Draw when something is easier to grasp as a picture than as sentences: how a design or system works, a PR stack or dependency chain with each PR's state, a before and after of a fix, options side by side. Never draw a status list, a list of action items, or boxes with nothing connecting them. Never give a fact twice, in text or across visuals.

Keep each visual readable at a glance: at most six boxes, at most eight words in each, labels a person would say ("Search got faster", not "Search: pass"). A fact that needs a sentence belongs in the text, or nowhere.

Embed screenshots and videos inline when the change is visible, not only as links. If a visible change has none, mark its line "No screenshot yet" and say what changed on screen. Draw only from facts you have: never invent a number, never draw a screen you didn't capture, link only artifacts that exist.
