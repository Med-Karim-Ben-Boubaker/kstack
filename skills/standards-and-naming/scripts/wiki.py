#!/usr/bin/env python3
"""Search a knowledge wiki of books, and print the book paragraphs a page cites.

  wiki.py find "anticorruption layer" "translate another system's model"
  wiki.py show learning-ddd p0660 p0635 --around 2

The wiki is the folder in $KNOWLEDGE_WIKI, or ~/Documents/knowledge-wiki. It holds wiki/concepts/*.md, one page per
concept, and sources/*.md, the books' text with a paragraph id such as ^p0042 at the end of each paragraph.
Reads only. Exits with 3 when there is no wiki, with 1 when nothing was found.
"""
import argparse
import collections
import math
import os
import re
import sys
from pathlib import Path

WIKI = Path(os.environ.get("KNOWLEDGE_WIKI") or "~/Documents/knowledge-wiki").expanduser()
PARAGRAPH_ID = re.compile(r"\s*\^(p\d{4,}|t-\d{2,}-\d{2}-\d{2})\s*$")
CITATION = re.compile(r"\s*\[\[sources/[^\]]*\]\]")
LINK = re.compile(r"\[\[[^\]|]*\|([^\]]*)\]\]")
STOP = set("a an and are as at be by do for from how in is it its of on or our that the this to we what when which who "
           "why with you your".split())


def words(text):
    found = re.findall(r"[a-z0-9]+", text.lower().replace("’", "'").replace("'s", ""))
    return [stem(w) for w in found if w not in STOP]


def stem(word):
    for end, new in (("ies", "y"), ("ing", ""), ("ed", ""), ("es", ""), ("s", "")):
        if word.endswith(end) and len(word) - len(end) >= 4:
            return word[: -len(end)] + new
    return word


def split_page(text):
    match = re.match(r"---\n(.*?)\n---\n(.*)", text, re.S)
    return (match[1], match[2]) if match else ("", text)


def read_pages():
    for path in sorted((WIKI / "wiki" / "concepts").glob("*.md")):
        head, body = split_page(path.read_text(encoding="utf-8"))
        aliases = re.search(r"^aliases:\n((?:  - .*\n?)+)", head, re.M)
        names = [path.stem] + re.findall(r'  - "?([^"\n]+)', aliases[1] if aliases else "")
        yield path, names, body


def read_paragraphs(path):
    """Yield (id, heading, text) for each paragraph of a book."""
    _, body = split_page(path.read_text(encoding="utf-8"))
    heading, lines = "", []
    for line in body.split("\n"):
        end = PARAGRAPH_ID.search(line)
        if end:
            lines.append(line[: end.start()])
            yield end[1], heading, " ".join(" ".join(lines).split())
            lines = []
        elif re.match(r"#{1,6} ", line):
            heading, lines = line.lstrip("# ").strip(), []
        elif line.strip() and not line.startswith("*PDF page"):
            lines.append(line)


def count_words(documents):
    return [(key, collections.Counter(words(text))) for key, text in documents]


def rank(query, counts):
    """BM25 scores by key."""
    average = sum(sum(c.values()) for _, c in counts) / max(len(counts), 1)
    scores = collections.Counter()
    for word in set(words(query)):
        having = sum(word in c for _, c in counts)
        weight = math.log(1 + (len(counts) - having + 0.5) / (having + 0.5))
        for key, c in counts:
            if c[word]:
                length = 0.25 + 0.75 * sum(c.values()) / average
                scores[key] += weight * c[word] * 2.2 / (c[word] + 1.2 * length)
    return scores


def first_sentences(body):
    for block in re.split(r"\n\s*\n", body):
        if block.strip() and not block.lstrip().startswith(("#", ">", "|", "-", "!")):
            return shorten(LINK.sub(r"\1", CITATION.sub("", block)).replace("**", ""), 260)
    return ""


def shorten(text, limit):
    text = " ".join(text.split())
    return text if len(text) <= limit else text[:limit].rsplit(" ", 1)[0] + " …"


def find(queries, limit):
    pages = list(read_pages())
    by_path = {path: (names, body) for path, names, body in pages}
    books = {(p.stem, pid): (heading, text) for p in sorted((WIKI / "sources").glob("*.md"))
             for pid, heading, text in read_paragraphs(p) if heading != "Index"}
    page_scores, paragraph_scores = collections.Counter(), collections.Counter()
    page_counts = count_words((path, " ".join(names * 5) + " " + body) for path, names, body in pages)
    book_counts = count_words((key, heading + " " + text) for key, (heading, text) in books.items() if len(text) > 60)
    for query in queries:
        wanted = set(words(query))
        scores = rank(query, page_counts)
        for path, names, _ in pages:
            if any(set(words(name)) == wanted for name in names):
                scores[path] += 100  # the query is the page's own name
        keep_best(page_scores, scores)
        keep_best(paragraph_scores, rank(query, book_counts))
    if not page_scores and not paragraph_scores:
        print("Nothing found. The wiki doesn't cover this, or calls it something else.")
        return 1
    print("PAGES (read the ones that fit; their [[sources/…#^p…]] marks are the paragraphs behind each claim)")
    for path, _ in page_scores.most_common(limit):
        print(f"- {path}\n    {first_sentences(by_path[path][1])}")
    print("\nPARAGRAPHS in the books (print one in full with: show <book> <id>)")
    for (book, pid), _ in paragraph_scores.most_common(limit):
        heading, text = books[book, pid]
        print(f"- {book} {pid} [{heading}] {shorten(text, 260)}")
    return 0


def keep_best(total, scores):
    for key, score in scores.items():
        total[key] = max(total[key], score)


def show(book, ids, around):
    path = WIKI / "sources" / f"{book}.md"
    if not path.is_file():
        print(f"No book {book}. Books: {', '.join(sorted(p.stem for p in path.parent.glob('*.md')))}")
        return 1
    paragraphs = list(read_paragraphs(path))
    place = {pid: i for i, (pid, _, _) in enumerate(paragraphs)}
    missing = [pid for pid in ids if pid not in place]
    wanted = sorted({i for pid in ids if pid in place
                     for i in range(place[pid] - around, place[pid] + around + 1) if 0 <= i < len(paragraphs)})
    shown = None
    for i in wanted:
        pid, heading, text = paragraphs[i]
        if heading != shown:
            print(f"\n[{heading}]")
            shown = heading
        print(f"{'>' if pid in ids else ' '} {pid}: {text}")
    for pid in missing:
        print(f"No paragraph {pid} in {book}.")
    return 1 if missing else 0


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    p = commands.add_parser("find", help="search pages and books; give the same idea in several wordings")
    p.add_argument("query", nargs="+")
    p.add_argument("--limit", type=int, default=8)
    p = commands.add_parser("show", help="print paragraphs of a book")
    p.add_argument("book")
    p.add_argument("id", nargs="+")
    p.add_argument("--around", type=int, default=0, help="also print this many paragraphs before and after")
    args = parser.parse_args()
    if not (WIKI / "wiki").is_dir():
        print(f"No knowledge wiki at {WIKI}. Set KNOWLEDGE_WIKI, or go on with sources on the web.")
        return 3
    if args.command == "find":
        return find(args.query, args.limit)
    return show(args.book, [i.lstrip("^") for i in args.id], args.around)


if __name__ == "__main__":
    sys.exit(main())
