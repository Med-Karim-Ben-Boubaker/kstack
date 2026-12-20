#!/usr/bin/env bash
# Usage: run-one.sh <workspace-iteration-dir> <case-name> <arm: baseline|brief> <run-number>
# Runs one eval case through `claude -p` in a fresh folder; writes reply.md, stream.jsonl, meta.json, timing.json.
set -u
iter=$1 name=$2 arm=$3 n=$4
here=$(cd "$(dirname "$0")" && pwd)
rundir="$iter/$name/$arm/run-$n"; out="$rundir/outputs"
mkdir -p "$out"
case_json=$(python3 -I -c "import json,sys;c=[c for c in json.load(open('$here/cases.json')) if c['name']=='$name'][0];print(json.dumps(c))")
kind=$(python3 -I -c "import json,sys;print(json.loads(sys.argv[1])['kind'])" "$case_json")
prompt=$(python3 -I -c "import json,sys;print(json.loads(sys.argv[1])['prompt'])" "$case_json")
for f in $(python3 -I -c "import json,sys;print(' '.join(json.loads(sys.argv[1]).get('files',[])))" "$case_json"); do cp "$here/files/$f" "$out/"; done
extra=()
[[ $kind == artifact ]] && extra+=(--permission-mode acceptEdits)
[[ $arm == brief && -z "${BRIEF_GLOBAL:-}" ]] && extra+=(--settings "$here/brief-settings.json")
if [[ $kind == artifact ]]; then deny="Bash NotebookEdit WebFetch WebSearch Agent Task Workflow"; else deny="Bash Edit Write MultiEdit NotebookEdit WebFetch WebSearch Agent Task Workflow"; fi
start=$(date +%s.%N)
(cd "$out" && timeout 900 claude -p --model claude-opus-5-5 --strict-mcp-config --disallowedTools $deny \
   "${extra[@]}" --output-format stream-json --verbose "$prompt" < /dev/null > "$rundir/stream.jsonl" 2> "$rundir/stderr.log")
code=$?
end=$(date +%s.%N)
python3 -I - "$rundir" "$code" "$start" "$end" <<'PY'
import json,sys
rd,code,s,e=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4])
style=None;res={}
for l in open(rd+'/stream.jsonl'):
  try:d=json.loads(l)
  except:continue
  if d.get('type')=='system' and d.get('subtype')=='init': style=d.get('output_style')
  if d.get('type')=='result': res=d
open(rd+'/outputs/reply.md','w').write(res.get('result') or '')
u=res.get('usage') or {}
tok=sum(u.get(k,0) or 0 for k in ('input_tokens','output_tokens','cache_read_input_tokens','cache_creation_input_tokens'))
json.dump({"output_style":style,"exit_code":code,"is_error":res.get('is_error'),"num_turns":res.get('num_turns'),"output_tokens":u.get('output_tokens'),"cost_usd":res.get('total_cost_usd')},open(rd+'/meta.json','w'),indent=1)
json.dump({"total_tokens":tok,"duration_ms":int((e-s)*1000),"total_duration_seconds":round(e-s,1)},open(rd+'/timing.json','w'),indent=1)
PY
echo "$(date +%H:%M:%S) done $name $arm run-$n exit=$code"
