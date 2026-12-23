---
name: read-book
description: "Reads a book (PDF or EPUB) for the user's goal: asks what they want from it, skips what they know, and writes the core ideas, patterns and advice as prose notes with page references. Use when asked to read, summarize or get the core of a book."
---

A book's core depends on why someone reads it, so the user's goal drives every cut.

1. **Ask,** in one round, only what the conversation doesn't answer: the problem or decision the book is for, what they know well enough to skip, and what should come out (patterns, advice, philosophy).
2. **Extract the text with locations:** `pdftotext -layout` page by page, or the EPUB's chapter files with their titles.
3. **Sort the chapters.** From the contents, introduction, conclusion and the ends of each chapter, write what each one claims, then mark it **Read**, **Skim** or **Skip** with a reason. Show the table and carry on.
4. **Read.** Read the Read chapters in full, and the openings and headings of the Skim ones. Over about 150 pages, give each Read chapter to a Haiku 5.5 subagent, in parallel:
   > Read <chapter file>. Return every claim, pattern and piece of advice that serves <goal>, each with its page, the author's reason, the best example and the key sentence quoted. Leave out: <known ground>.
5. **Write the notes** yourself, next to the book as `<book file name>.notes.md`, and give the path.

## The notes

Connected prose, the way a colleague who read the book would explain it. Each idea is one paragraph: the claim, why the author holds it, what it changes in practice, where it stops applying, and the page.

1. The book in one paragraph, for this reader
2. Core ideas, most important first
3. Patterns and advice: when it fits, what to do, why it works
4. The author's stance, and where the user might disagree
5. Read these yourself: page ranges and why, always with the worked examples of patterns they plan to use
6. The chapter table
7. Five questions to answer from memory the next day and a week later
