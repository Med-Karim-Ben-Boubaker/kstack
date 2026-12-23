#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'USAGE'
Install kstack for Claude Code and Codex.

  Claude Code: copies skills/, commands/, agents/ and rules/ into ~/.claude/ (or $CLAUDE_CONFIG_DIR).
  Codex:       copies skills/ into ~/.agents/skills/ and writes rules/ into one managed block
               in ~/.codex/AGENTS.md (or $CODEX_HOME/AGENTS.md); the rest of that file is left alone.

Each run removes what the last run copied, then copies the current files, so rerun after every change.
A name that is already taken by something else is skipped.

Usage: ./install.sh [--claude] [--codex] [--remove]

  --claude    only Claude Code
  --codex     only Codex
  --remove    uninstall
USAGE
}

repo=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
claude_dir="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
codex_agents="${CODEX_HOME:-$HOME/.codex}/AGENTS.md"
agents_skills="$HOME/.agents/skills"
begin_marker="<!-- kstack rules: begin (managed by install.sh; edits inside are overwritten) -->"
end_marker="<!-- kstack rules: end -->"
skill_marker=".kstack"
file_list=".kstack-files"

do_claude=0 do_codex=0 remove=0
for arg in "$@"; do
  case "$arg" in
    --claude) do_claude=1 ;;
    --codex) do_codex=1 ;;
    --remove) remove=1 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "unknown option: $arg" >&2; usage >&2; exit 2 ;;
  esac
done
if (( !do_claude && !do_codex )); then do_claude=1 do_codex=1; fi

shopt -s nullglob

# The files call skills "agent-skills:<name>", their name inside Addy's plugin. Copied skills have no prefix.
drop_prefix() {
  find "$1" -name '*.md' -exec sed -i 's/agent-skills:\([a-z]\)/\1/g' {} +
}

remove_skills() {
  local target
  for target in "$1"/*; do
    [[ ! -L "$target" && -f "$target/$skill_marker" ]] && rm -rf "$target"
  done
  return 0
}

install_skills() {
  local dest=$1 src target
  mkdir -p "$dest"
  for src in "$repo"/skills/*/; do
    target="$dest/$(basename "$src")"
    if [[ -e "$target" || -L "$target" ]]; then echo "skipped: $target exists and is not ours"; continue; fi
    cp -R "$src" "$target"
    touch "$target/$skill_marker"
    drop_prefix "$target"
  done
  echo "installed skills in $dest"
}

remove_files() {
  local file
  [[ -f "$claude_dir/$file_list" ]] || return 0
  while IFS= read -r file; do rm -f "$claude_dir/$file"; done < "$claude_dir/$file_list"
  rm "$claude_dir/$file_list"
}

install_files() {
  local kind src target
  for kind in commands agents rules; do
    mkdir -p "$claude_dir/$kind"
    for src in "$repo/$kind"/*.md; do
      target="$claude_dir/$kind/$(basename "$src")"
      if [[ -e "$target" || -L "$target" ]]; then echo "skipped: $target exists and is not ours"; continue; fi
      cp "$src" "$target"
      drop_prefix "$target"
      echo "$kind/$(basename "$src")" >> "$claude_dir/$file_list"
    done
    echo "installed $kind in $claude_dir/$kind"
  done
}

write_codex_rules() {
  local with_block=$1 tmp rule
  tmp=$(mktemp)
  if [[ -f "$codex_agents" ]]; then
    awk -v b="$begin_marker" -v e="$end_marker" '
      $0 == b { skipping = 1; next }
      $0 == e { skipping = 0; next }
      !skipping { print }
    ' "$codex_agents" | sed -e :a -e '/^\n*$/{$d;N;ba' -e '}' > "$tmp"
  fi
  if (( with_block )); then
    {
      [[ -s "$tmp" ]] && printf '\n'
      echo "$begin_marker"
      for rule in "$repo"/rules/*.md; do printf '\n'; cat "$rule"; done
      printf '\n%s\n' "$end_marker"
    } >> "$tmp"
  fi
  mkdir -p "$(dirname "$codex_agents")"
  mv "$tmp" "$codex_agents"
  echo "wrote $codex_agents"
}

if (( do_claude )); then
  remove_skills "$claude_dir/skills"
  remove_files
  if (( !remove )); then install_skills "$claude_dir/skills"; install_files; fi
fi
if (( do_codex )); then
  remove_skills "$agents_skills"
  if (( !remove )); then install_skills "$agents_skills"; fi
  write_codex_rules $(( !remove ))
fi
