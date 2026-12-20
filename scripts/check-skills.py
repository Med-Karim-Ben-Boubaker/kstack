#!/usr/bin/env python3
"""Check the skills repo: frontmatter, skill references, relative links and description budgets."""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKILLS = os.path.join(ROOT, "skills")
MODEL_DESCRIPTION_MAX = 60
MODEL_DESCRIPTION_TOTAL_MAX = 2120
REFERENCE = re.compile(r'Skill tool with [`"]([a-z0-9:-]+)[`"]|\b(principle-[a-z0-9-]+)\b')
LINK = re.compile(r"\]\(((?!https?:|#|mailto:)[^)\s]+)\)")
CODE = re.compile(r"```.*?```|`[^`\n]*`", re.S)


def frontmatter(text):
    if not text.startswith("---\n"):
        return None
    end = text.find("\n---", 4)
    return text[4:end] if end != -1 else None


def field(block, name):
    match = re.search(rf"^{name}:\s*(.*)$", block, re.M)
    return match.group(1).strip().strip('"') if match else None


def main():
    errors = []
    names = sorted(d for d in os.listdir(SKILLS) if os.path.isdir(os.path.join(SKILLS, d)))
    total_model_words = 0
    for name in names:
        path = os.path.join(SKILLS, name, "SKILL.md")
        if not os.path.isfile(path):
            errors.append(f"skills/{name}: no SKILL.md")
            continue
        block = frontmatter(open(path).read())
        if block is None:
            errors.append(f"skills/{name}/SKILL.md: no frontmatter")
            continue
        if field(block, "name") != name:
            errors.append(f"skills/{name}/SKILL.md: name is {field(block, 'name')!r}, folder is {name!r}")
        description = field(block, "description") or ""
        words = len(description.split())
        if field(block, "disable-model-invocation") is not None:
            errors.append(f"skills/{name}/SKILL.md: disable-model-invocation blocks agents and workers from loading it")
        codex = os.path.join(SKILLS, name, "agents", "openai.yaml")
        if os.path.isfile(codex) and "allow_implicit_invocation: false" in open(codex).read():
            errors.append(f"skills/{name}/agents/openai.yaml: allow_implicit_invocation: false blocks agents and workers from loading it")
        if not description:
            errors.append(f"skills/{name}/SKILL.md: no description")
        elif words > MODEL_DESCRIPTION_MAX:
            errors.append(f"skills/{name}/SKILL.md: description has {words} words, budget {MODEL_DESCRIPTION_MAX}")
        total_model_words += words
    if total_model_words > MODEL_DESCRIPTION_TOTAL_MAX:
        errors.append(f"descriptions total {total_model_words} words, budget {MODEL_DESCRIPTION_TOTAL_MAX}")

    for folder, _, files in os.walk(ROOT):
        if any(part in folder for part in ("/.git", "/resources", "/node_modules")):
            continue
        for file in files:
            if not file.endswith(".md"):
                continue
            path = os.path.join(folder, file)
            rel = os.path.relpath(path, ROOT)
            text = open(path, errors="replace").read()
            for match in REFERENCE.finditer(text):
                ref = (match.group(1) or match.group(2)).split(":")[-1]
                if ref.startswith("principle-") and ref not in names:
                    errors.append(f"{rel}: references missing skill {ref}")
                elif match.group(1) and ref not in names and ":" not in match.group(1):
                    errors.append(f"{rel}: calls missing skill {ref}")
            for target in LINK.findall(CODE.sub("", text)):
                target = target.split("#")[0]
                if target and not os.path.exists(os.path.normpath(os.path.join(folder, target))):
                    errors.append(f"{rel}: broken link {target}")

    for error in errors:
        print(f"error: {error}")
    print(f"{len(names)} skills, {total_model_words} description words, {len(errors)} errors")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
