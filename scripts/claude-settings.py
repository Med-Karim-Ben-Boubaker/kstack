#!/usr/bin/env python3
"""Add or remove this repo's Claude Code hooks in settings.json.

Usage: claude-settings.py install|remove <settings.json> <repo> [--dry-run]

Hook commands point at <repo>/hooks/, so a `git pull` updates them in place.
Entries are recognised by that path: installing twice changes nothing, and
remove takes out only ours. Every other setting and hook is left alone.
"""
import json
import os
import shutil
import sys
import time

OLD_STYLE = "Brief"  # output style this repo used to ship; removed from settings so none points at it


def hooks(repo):
    h = os.path.join(repo, "hooks")
    check = {"type": "command", "command": f"python3 -I {h}/check-artifact.py", "timeout": 10}
    return {
        "UserPromptSubmit": {"hooks": [{"type": "command", "command": f"cat {h}/brief-reminder.txt", "timeout": 5}]},
        "PostToolUse": {"matcher": "Write|Edit|MultiEdit", "hooks": [check]},
        "PreToolUse": {"matcher": "mcp__claude-artifacts__publish_.*", "hooks": [check]},
    }


def ours(entry, repo):
    return os.path.join(repo, "hooks") + "/" in json.dumps(entry)


def apply(settings, repo, install):
    out = json.loads(json.dumps(settings))
    all_hooks = out.setdefault("hooks", {})
    for event, entry in hooks(repo).items():
        kept = [e for e in all_hooks.get(event, []) if not ours(e, repo)]
        if install:
            kept.append(entry)
        if kept:
            all_hooks[event] = kept
        else:
            all_hooks.pop(event, None)
    if not all_hooks:
        out.pop("hooks")
    if out.get("outputStyle") == OLD_STYLE:
        out.pop("outputStyle")
    return out


def main():
    action, path, repo = sys.argv[1], sys.argv[2], os.path.realpath(sys.argv[3])
    dry = "--dry-run" in sys.argv
    if action not in ("install", "remove"):
        sys.exit(f"unknown action: {action}")
    settings = json.load(open(path)) if os.path.exists(path) else {}
    new = apply(settings, repo, action == "install")
    if new == settings:
        print(f"claude: up to date  {path}")
        return
    if dry:
        print(f"would update {path}: the hooks under {repo}/hooks/")
        return
    if os.path.exists(path):
        shutil.copy2(path, f"{path}.bak-{time.strftime('%Y%m%d-%H%M%S')}")
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w") as f:
        json.dump(new, f, indent=2)
        f.write("\n")
    print(f"claude: {'updated' if action == 'install' else 'cleaned'}     {path}")


if __name__ == "__main__":
    main()
