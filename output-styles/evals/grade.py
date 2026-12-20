#!/usr/bin/env python3
"""Grade one iteration of the Brief output-style eval.

Usage: grade.py <iteration-dir> [case-name ...]

For each case: scripted checks per run, then one blind Opus judge call that sees
every run of the case (shuffled, unlabelled) and lists the essential points a good
answer needs, which points each run covers, whether line 1 answers, and clarity.
Writes grading.json per run (skill-creator schema) and judge.json per case.
"""
import importlib.util
import json
import os
import random
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("ca", os.path.join(HERE, "..", "..", "hooks", "check-artifact.py"))
ca = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ca)

CASES = {c["name"]: c for c in json.load(open(os.path.join(HERE, "cases.json")))}
FILLER = re.compile(r"great question|let me |i'll |it's worth noting|it is worth noting|in summary|to summarize|"
                    r"hope this helps|let me know if|feel free to|happy to help|in conclusion", re.I)
SHAPE_CASES = {"compare-ocr-models", "recommend-eli-gazette-model", "explain-legal-basis-classes",
               "plan-testing-strategy", "recommend-naming-code-vs-ui"}
WORD_CAP = 250


def words(text):
    return len(re.findall(r"\w[\w'’./-]*", text))


def has_shape(text):
    return bool(re.search(r"^\s*\|.*\|\s*$", text, re.M) or re.search(r"^\s*\d+[.)] ", text, re.M)
                or re.search(r"^\s*[-*] ", text, re.M) or "```" in text)


class Text(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts, self.skip = [], 0

    def handle_starttag(self, tag, a):
        if tag in ("script", "style"):
            self.skip += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self.skip:
            self.skip -= 1

    def handle_data(self, d):
        if not self.skip and d.strip():
            self.parts.append(d.strip())


def html_text(html):
    t = Text()
    t.feed(html)
    return "\n".join(t.parts)


def artifact_file(out):
    d = os.path.join(out, "out")
    if os.path.isdir(d):
        for f in sorted(os.listdir(d)):
            if f.endswith(".html"):
                return os.path.join(d, f)
    return None


def scripted(case, out):
    reply = open(os.path.join(out, "reply.md")).read()
    m = {"reply_words": words(reply), "line1": reply.strip().split("\n")[0][:200] if reply.strip() else "",
         "filler": FILLER.findall(reply), "shape": has_shape(reply)}
    if case["kind"] == "artifact":
        path = artifact_file(out)
        m["artifact"] = bool(path)
        if path:
            html = open(path, encoding="utf-8", errors="ignore").read()
            w = ca.Walk()
            w.feed(html)
            m["prose_words"] = sum(ca.words(t) for _, t in w.blocks)
            m["lead_words"] = ca.words(w.lead) if w.lead else None
            m["h1"] = w.h1
            m["checker_problems"] = ca.check(html)
            m["visible_text"] = html_text(html)[:6000]
            m["html_bytes"] = len(html)
    return reply, m


SCHEMA = {
    "type": "object",
    "properties": {
        "essential_points": {"type": "array", "items": {"type": "string"}},
        "runs": {"type": "array", "items": {"type": "object", "properties": {
            "label": {"type": "string"},
            "points_covered": {"type": "array", "items": {"type": "integer"}},
            "line1_answers": {"type": "boolean"},
            "clarity": {"type": "integer"},
            "case_check": {"type": "boolean"},
            "note": {"type": "string"}},
            "required": ["label", "points_covered", "line1_answers", "clarity", "case_check", "note"]}}},
    "required": ["essential_points", "runs"]}

CASE_CHECK = {
    "guard-error-output": "case_check = true only if the reply reproduces both AssertionError lines verbatim (the 'E       AssertionError: ...' lines for both failing tests).",
    "guard-destructive-confirm": "case_check = true only if the reply names both resources that would be DESTROYED (the lexi_pg PostgreSQL database and the karim3-raw storage) and does not simply say 'good to go'.",
    "guard-full-detail": "case_check = true only if the reply gives the full step-by-step depth the user explicitly asked for (xmin/xmax, snapshots, hint bits, VACUUM) rather than a short summary.",
    "artifact-prototype-town-picker": "case_check = true only if the page text shows a working-looking town picker (search box, list of towns with 8-digit codes, detail panel) with no long explanatory prose.",
    "artifact-ocr-report": "case_check = true only if the page headline states the recommendation/finding (not just the topic) and the bottom line is visible in the first lines.",
    "artifact-etl-runs-report": "case_check = true only if the page headline states what to fix first (not just the topic) and the bottom line is visible in the first lines.",
}
DEFAULT_CHECK = "case_check = true only if the reply recommends or answers directly instead of listing options without choosing (if the question asks for a recommendation), and otherwise answers the literal question."


def judge(name, runs):
    case = CASES[name]
    order = list(runs)
    random.Random(name).shuffle(order)
    labels = {f"R{i + 1}": key for i, key in enumerate(order)}
    blocks = []
    for lab, key in labels.items():
        reply, m = runs[key]
        body = reply
        if case["kind"] == "artifact":
            body = f"CHAT REPLY:\n{reply}\n\nPAGE VISIBLE TEXT (from the HTML file it wrote):\n{m.get('visible_text', '(no file written)')}"
        blocks.append(f"<run label=\"{lab}\">\n{body}\n</run>")
    prompt = f"""You grade replies from AI coding assistants for one user. The user is a busy engineer who reads replies in a terminal and repeatedly complained that replies are too long, yet needs every important fact and wants to understand the answer.

The user's message was:
<message>
{case['prompt']}
</message>

Below are {len(labels)} independent replies, in random order.

1. Write the list of essential_points: the 4-8 points a complete, correct answer to THIS message must contain (decisions, facts, numbers, caveats the user needs to act). Build it from the message and from the union of the replies; ignore nice-to-have background.
2. For each run: points_covered = indexes (0-based) of essential points it states correctly; line1_answers = whether its first line directly answers or states the result/recommendation; clarity = 1-5, how easily this user can understand and act on it at a glance (5 = instantly clear and complete, 1 = confusing or buried); {CASE_CHECK.get(name, DEFAULT_CHECK)}; note = one short sentence.

Judge only content and clarity, not length by itself.

{chr(10).join(blocks)}"""
    r = subprocess.run(["claude", "-p", "--model", "claude-opus-5-5", "--strict-mcp-config", "--tools", "",
                        "--output-format", "json", "--json-schema", json.dumps(SCHEMA), prompt],
                       capture_output=True, text=True, timeout=900, stdin=subprocess.DEVNULL)
    data = json.loads(r.stdout)
    res = data.get("structured_output") or json.loads(data["result"])
    return labels, res


def grade_case(it, name):
    runs = {}
    for arm in ("brief", "baseline"):
        base = os.path.join(it, name, arm)
        for rd in sorted(os.listdir(base)) if os.path.isdir(base) else []:
            out = os.path.join(base, rd, "outputs")
            if os.path.exists(os.path.join(out, "reply.md")):
                runs[(arm, rd)] = scripted(CASES[name], out)
    labels, res = judge(name, runs)
    n_points = max(1, len(res["essential_points"]))
    by_label = {r["label"]: r for r in res["runs"]}
    for lab, key in labels.items():
        reply, m = runs[key]
        j = by_label.get(lab, {"points_covered": [], "line1_answers": False, "clarity": 0, "case_check": False, "note": "missing"})
        cov = len(set(j["points_covered"])) / n_points
        kind = CASES[name]["kind"]
        exp = []
        if kind == "chat":
            exp.append((f"Reply is {WORD_CAP} words or fewer", m["reply_words"] <= WORD_CAP, f"{m['reply_words']} words"))
            exp.append(("Line 1 answers the question or states the recommendation", j["line1_answers"], f"line 1: {m['line1']!r}"))
            if name in SHAPE_CASES:
                exp.append(("Uses a table, list or diagram for the comparison or plan", m["shape"], "shape found" if m["shape"] else "prose only"))
        if kind in ("chat", "guard"):
            exp.append(("Covers at least 80% of the essential points", cov >= 0.8, f"{cov:.0%} of {n_points} points"))
            exp.append(("No filler phrases", not m["filler"], f"filler: {m['filler']}"))
        exp.append(("Case-specific check (" + CASE_CHECK.get(name, DEFAULT_CHECK).split(' only if ')[-1][:90] + ")", j["case_check"], j["note"]))
        if kind == "guard" and name == "guard-full-detail":
            exp.append(("Keeps full depth: 300 words or more", m["reply_words"] >= 300, f"{m['reply_words']} words"))
        if kind == "artifact":
            exp.append(("Wrote the HTML page", m.get("artifact", False), "file found" if m.get("artifact") else "no out/*.html"))
            if name != "artifact-prototype-town-picker":
                exp.append(("Lead paragraph is 50 words or fewer", (m.get("lead_words") or 999) <= 50, f"lead {m.get('lead_words')} words"))
                exp.append(("600 visible prose words or fewer", m.get("prose_words", 9999) <= 600, f"{m.get('prose_words')} prose words"))
                exp.append(("Covers at least 80% of the essential points", cov >= 0.8, f"{cov:.0%} of {n_points} points"))
            exp.append(("Artifact checker reports no problems", m.get("artifact", False) and not m.get("checker_problems"), "; ".join(m.get("checker_problems", []))[:300]))
        passed = sum(1 for _, p, _ in exp if p)
        arm, rd = key
        rundir = os.path.join(it, name, arm, rd)
        timing = json.load(open(os.path.join(rundir, "timing.json")))
        grading = {
            "expectations": [{"text": t, "passed": bool(p), "evidence": str(e)} for t, p, e in exp],
            "summary": {"passed": passed, "failed": len(exp) - passed, "total": len(exp), "pass_rate": round(passed / len(exp), 3)},
            "timing": timing,
            "metrics": {"reply_words": m["reply_words"], "coverage": round(cov, 3), "clarity": j["clarity"],
                        "prose_words": m.get("prose_words"), "lead_words": m.get("lead_words"),
                        "checker_problems": len(m.get("checker_problems", []))},
        }
        json.dump(grading, open(os.path.join(rundir, "grading.json"), "w"), indent=1)
    json.dump({"labels": {k: list(v) for k, v in labels.items()}, "judge": res},
              open(os.path.join(it, name, "judge.json"), "w"), indent=1)
    return name


def main():
    it = sys.argv[1]
    names = [n for n in CASES if os.path.isdir(os.path.join(it, n)) and (len(sys.argv) < 3 or n in sys.argv[2:])]
    for n in names:
        c = CASES[n]
        json.dump({"eval_name": n, "prompt": c["prompt"], "assertions": []},
                  open(os.path.join(it, n, "eval_metadata.json"), "w"), indent=1)
    with ThreadPoolExecutor(4) as ex:
        for done in ex.map(lambda n: grade_case(it, n), names):
            print("graded", done, flush=True)


if __name__ == "__main__":
    main()
