#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'USAGE'
Install kstack's skills, commands, agents, rules and hooks for Claude Code and Codex.

  Claude Code: copies each skills/<name> into ~/.claude/skills/, links each rule, command and
               agent into ~/.claude/rules/, commands/ and agents/ (or under $CLAUDE_CONFIG_DIR), and adds the hooks in
               hooks/ to ~/.claude/settings.json (backed up first; other
               settings and hooks are left alone).
  Codex:       copies each skills/<name> into ~/.agents/skills/ and writes all rules
               into one managed block in ~/.codex/AGENTS.md (or $CODEX_HOME/AGENTS.md);
               the rest of that file is left alone.

Each run deletes the skills it copied last time, then copies the current ones,
so rerun after every skill change. Rules, commands and agents stay links into this clone.

Usage: ./install.sh [--claude] [--codex] [--remove] [--force] [--dry-run]

  --claude    only Claude Code
  --codex     only Codex
  --remove    uninstall: remove our skill copies, links, hooks and the managed block
  --force     replace a file or folder in the target that is not one of our links
  --dry-run   print what would change, change nothing
USAGE
}

repo=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
claude_dir="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
codex_agents="${CODEX_HOME:-$HOME/.codex}/AGENTS.md"
agents_skills="$HOME/.agents/skills"
begin_marker="<!-- kstack rules: begin (managed by install.sh; edits inside are overwritten) -->"
end_marker="<!-- kstack rules: end -->"
copy_marker=".kstack"  # file inside each copied skill folder: marks it as ours to delete

do_claude=0 do_codex=0 remove=0 force=0 dry_run=0
for arg in "$@"; do
  case "$arg" in
    --claude) do_claude=1 ;;
    --codex) do_codex=1 ;;
    --remove) remove=1 ;;
    --force) force=1 ;;
    --dry-run) dry_run=1 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "unknown option: $arg" >&2; usage >&2; exit 2 ;;
  esac
done
if (( !do_claude && !do_codex )); then do_claude=1 do_codex=1; fi

run() {
  if (( dry_run )); then echo "would run: $*"; else "$@"; fi
}

shopt -s nullglob
rules=("$repo"/rules/*.md)
commands=("$repo"/commands/*.md)
agents=("$repo"/agents/*.md)
skills=("$repo"/skills/*/SKILL.md)
skills=("${skills[@]%/SKILL.md}")
if (( ${#rules[@]} == 0 || ${#skills[@]} == 0 )); then echo "no rules or skills in $repo" >&2; exit 1; fi

# link <tool> <dest dir> <source>...: link each source into dest, skipping entries that aren't ours.
link() {
  local tool=$1 dest=$2 src target; shift 2
  run mkdir -p "$dest"
  for src in "$@"; do
    target="$dest/$(basename "$src")"
    if [[ -L "$target" && "$(readlink -f "$target")" == "$(readlink -f "$src")" ]]; then
      echo "$tool: up to date  $target"
    elif [[ -e "$target" || -L "$target" ]] && (( !force )); then
      echo "$tool: skipped     $target exists and is not ours (rerun with --force to replace)"
    else
      [[ -d "$target" && ! -L "$target" ]] && run rm -rf "$target"
      run ln -sfn "$src" "$target"
      echo "$tool: linked      $target"
    fi
  done
}

# unlink <tool> <dest dir> <source dir> [all]: remove links into source dir; only dangling ones unless "all".
unlink() {
  local tool=$1 dest=$2 src_dir=$3 all=${4:-} target
  for target in "$dest"/*; do
    [[ -L "$target" && "$(readlink -m "$target")" == "$src_dir"/* ]] || continue
    if [[ "$all" == all || ! -e "$target" ]]; then
      run rm "$target"
      echo "$tool: removed     $target"
    fi
  done
}

# remove_copies <tool> <dest dir>: delete every skill folder a previous run copied there.
remove_copies() {
  local tool=$1 dest=$2 target
  for target in "$dest"/*; do
    [[ -d "$target" && ! -L "$target" && -f "$target/$copy_marker" ]] || continue
    run rm -rf "$target"
    echo "$tool: removed     $target"
  done
}

# copy <tool> <dest dir> <source>...: copy each skill folder into dest, skipping names that aren't ours.
copy() {
  local tool=$1 dest=$2 src target; shift 2
  run mkdir -p "$dest"
  for src in "$@"; do
    target="$dest/$(basename "$src")"
    if [[ -e "$target" || -L "$target" ]] && [[ ! -f "$target/$copy_marker" && "$(readlink -m "$target")" != "$repo/skills/"* ]] && (( !force )); then
      echo "$tool: skipped     $target exists and is not ours (rerun with --force to replace)"
      continue
    fi
    run rm -rf "$target"
    run cp -R "$src" "$target"
    run touch "$target/$copy_marker"
    echo "$tool: copied      $target"
  done
}

# install_skills <tool> <dest dir>: drop old skill links and copies, then copy the current skills.
install_skills() {
  unlink "$1" "$2" "$repo/skills" all
  remove_copies "$1" "$2"
  copy "$1" "$2" "${skills[@]}"
}

install_claude() {
  install_skills claude "$claude_dir/skills"
  unlink claude "$claude_dir/rules" "$repo/rules"
  link claude "$claude_dir/rules" "${rules[@]}"
  unlink claude "$claude_dir/commands" "$repo/commands"
  link claude "$claude_dir/commands" "${commands[@]}"
  unlink claude "$claude_dir/agents" "$repo/agents"
  link claude "$claude_dir/agents" "${agents[@]}"
  unlink claude "$claude_dir/output-styles" "$repo/output-styles"
  python3 -I "$repo/scripts/claude-settings.py" install "$claude_dir/settings.json" "$repo" $( (( dry_run )) && echo --dry-run )
}

remove_claude() {
  unlink claude "$claude_dir/skills" "$repo/skills" all
  remove_copies claude "$claude_dir/skills"
  unlink claude "$claude_dir/rules" "$repo/rules" all
  unlink claude "$claude_dir/commands" "$repo/commands" all
  unlink claude "$claude_dir/agents" "$repo/agents" all
  unlink claude "$claude_dir/output-styles" "$repo/output-styles" all
  python3 -I "$repo/scripts/claude-settings.py" remove "$claude_dir/settings.json" "$repo" $( (( dry_run )) && echo --dry-run )
}

strip_block() {
  awk -v b="$begin_marker" -v e="$end_marker" '
    $0 == b { skipping = 1; next }
    $0 == e { skipping = 0; next }
    !skipping { print }
  ' "$1"
}

write_codex_rules() {
  local with_block=$1 tmp
  tmp=$(mktemp)
  if [[ -f "$codex_agents" ]]; then strip_block "$codex_agents" | sed -e :a -e '/^\n*$/{$d;N;ba' -e '}' > "$tmp"; fi
  if (( with_block )); then
    {
      [[ -s "$tmp" ]] && printf '\n'
      echo "$begin_marker"
      for rule in "${rules[@]}"; do printf '\n'; cat "$rule"; done
      printf '\n%s\n' "$end_marker"
    } >> "$tmp"
  fi
  if (( dry_run )); then
    echo "would write $codex_agents:"; diff -u "$codex_agents" "$tmp" 2>/dev/null || true
    rm "$tmp"
  else
    mkdir -p "$(dirname "$codex_agents")"
    mv "$tmp" "$codex_agents"
    echo "codex:  wrote       $codex_agents"
  fi
}

if (( do_claude )); then
  if (( remove )); then remove_claude; else install_claude; fi
fi
if (( do_codex )); then
  if (( remove )); then
    unlink "codex " "$agents_skills" "$repo/skills" all
    remove_copies "codex " "$agents_skills"
    write_codex_rules 0
  else
    install_skills "codex " "$agents_skills"
    write_codex_rules 1
  fi
fi
