#!/usr/bin/env python3
"""Voice a video and time every word.

  voice.py <dir>            voice script.json; write narration.mp3 and timing.json; report misread lines
  voice.py <dir> --draft    guess the timing from the word count, free: for building the pictures first

script.json: {"beats": [{"id", "tone", "lines": [{"id", "text", "pause"?}]}]}. "pause" is the silence after a line.
Clips are cached by text, tone and voice, so only changed lines are voiced again.
Settings: ~/.config/explainer-video/voice.env (OPENROUTER_TTS_MODEL, OPENROUTER_TTS_VOICE) and
secrets.env (OPENROUTER_API_KEY). Word times come from the local `whisper` command.
"""
import difflib
import hashlib
import json
import re
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

CONFIG = Path.home() / ".config" / "explainer-video"
RATE = 48000
LEAD_IN, LINE_GAP, BEAT_GAP, TAIL = 0.5, 0.25, 0.6, 1.8
TEMPO = 1.1          # the voice reads about 130 words a minute, too slow for this viewer
DRAFT_WPM = 165
NUM = {w: str(i) for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve".split())}


def env(name):
    f = CONFIG / name
    if not f.exists():
        sys.exit(f"error: {f} is missing. Use --draft to go on without a voice")
    pairs = (l.split("=", 1) for l in f.read_text().splitlines() if "=" in l and not l.lstrip().startswith("#"))
    return {k.strip(): v.strip().strip("\"'") for k, v in pairs}


def ff(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", *map(str, args)], check=True)


def seconds(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def norm(word):
    w = re.sub(r"[^\w]", "", word.lower())
    return NUM.get(w, w)


def speak(text, tone, out, key, voice, tempo):
    body = {"model": voice["OPENROUTER_TTS_MODEL"], "voice": voice["OPENROUTER_TTS_VOICE"], "input": text,
            "instructions": tone, "response_format": "mp3"}
    req = urllib.request.Request("https://openrouter.ai/api/v1/audio/speech", data=json.dumps(body).encode(),
                                 headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            raw = r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"error: the voice service answered {e.code}: {e.read().decode(errors='replace')[:300]}")
    tmp = out.with_suffix(".raw.mp3")
    tmp.write_bytes(raw)
    # Trim silence at both ends, so the pauses are the script's and not the model's. One loudness for all lines.
    trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03"
    ff("-i", tmp, "-af", f"{trim},areverse,{trim},areverse,atempo={tempo},loudnorm=I=-17:TP=-1.5:LRA=11", "-ar", RATE, "-ac", 1, out)
    tmp.unlink()


def hear(clips):
    """Word times and transcript of every clip, by local Whisper."""
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["whisper", *map(str, clips), "--model", "small", "--language", "en", "--word_timestamps", "True",
                        "--output_format", "json", "--output_dir", tmp], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return {c: [(w["word"].strip(), w["start"], w["end"]) for s in json.loads((Path(tmp) / f"{c.stem}.json").read_text())["segments"]
                    for w in s.get("words", [])] for c in clips}


def place(words, heard, dur):
    """Give each script word a start time: heard words anchor it, the rest is spread by length between anchors."""
    match = difflib.SequenceMatcher(None, [norm(w) for w in words], [norm(h[0]) for h in heard], autojunk=False)
    at = {i + k: heard[j + k][1] for i, j, n in match.get_matching_blocks() for k in range(n)}
    at.setdefault(0, 0.0)
    known = sorted(at) + [len(words)]
    at[len(words)] = dur
    for a, b in zip(known, known[1:]):
        size = [len(w) + 1 for w in words[a:b]]
        for k in range(1, b - a):
            at[a + k] = at[a] + (at[b] - at[a]) * sum(size[:k]) / sum(size)
    return [round(at[i], 3) for i in range(len(words))], match.ratio()


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1:
        sys.exit(__doc__)
    root, draft = Path(args[0]), "--draft" in sys.argv
    script = json.loads((root / "script.json").read_text())
    lines = [(b, l) for b in script["beats"] for l in b["lines"]]
    ids = [l["id"] for _, l in lines]
    if len(set(ids)) != len(ids):
        sys.exit("error: two lines share an id")
    tempo = script.get("tempo", TEMPO)
    clips, bad = {}, []
    if not draft:
        voice, key = env("voice.env"), env("secrets.env")["OPENROUTER_API_KEY"]
        (root / "audio").mkdir(exist_ok=True)
        jobs = []
        for b, l in lines:
            tag = hashlib.sha1(json.dumps([l["text"], b.get("tone", ""), voice, tempo]).encode()).hexdigest()[:10]
            clips[l["id"]] = root / "audio" / f"{l['id']}.{tag}.mp3"
            if not clips[l["id"]].exists():
                jobs.append((l["text"], b.get("tone", ""), clips[l["id"]], key, voice, tempo))
        print(f"voicing {len(jobs)} of {len(lines)} lines", file=sys.stderr)
        with ThreadPoolExecutor(4) as pool:
            list(pool.map(lambda j: speak(*j), jobs))
        heard = hear(list(clips.values()))

    timing, words, pieces, t = {}, {}, [LEAD_IN], LEAD_IN
    for n, (b, l) in enumerate(lines):
        w = l["text"].split()
        dur = len(w) / DRAFT_WPM * 60 if draft else seconds(clips[l["id"]])
        starts, ratio = place(w, [] if draft else heard[clips[l["id"]]], dur)
        if not draft and ratio < 0.9:
            bad.append(f"{l['id']}\n  script: {l['text']}\n  heard:  {' '.join(h[0] for h in heard[clips[l['id']]])}")
        timing.setdefault(b["id"], round(t, 3))
        timing[l["id"]], timing[l["id"] + ".end"] = round(t, 3), round(t + dur, 3)
        words[l["id"]] = [{"w": x, "t": round(t + s, 3)} for x, s in zip(w, starts)]
        t += dur
        last = n == len(lines) - 1
        gap = TAIL if last else l.get("pause", LINE_GAP if lines[n + 1][0] is b else BEAT_GAP)
        if last:
            timing["END"] = round(t, 3)
        pieces += [clips.get(l["id"]), gap]
        t += gap
    timing["DUR"] = round(t, 3)

    if draft:
        (root / "narration.mp3").unlink(missing_ok=True)
    else:  # one filter graph, so the joined sound is exactly as long as the timing says
        ins, graph, tags = [], [], []
        for p in pieces:
            i = len(tags)
            if isinstance(p, float) or isinstance(p, int):
                graph.append(f"anullsrc=r={RATE}:cl=mono,atrim=duration={p}[a{i}]")
            else:
                graph.append(f"[{len(ins) // 2}:a]aresample={RATE},aformat=channel_layouts=mono[a{i}]")
                ins += ["-i", p]
            tags.append(f"[a{i}]")
        ff(*ins, "-filter_complex", ";".join(graph) + ";" + "".join(tags) + f"concat=n={len(tags)}:v=0:a=1", "-b:a", "192k", root / "narration.mp3")
        real = seconds(root / "narration.mp3")
        if abs(real - t) > 0.25:
            sys.exit(f"error: narration is {real:.2f} s, the timing says {t:.2f} s")
    (root / "timing.json").write_text(json.dumps({"draft": draft, "timing": timing, "words": words, "text": [l["text"] for _, l in lines]}, indent=1))
    count = sum(len(w) for w in words.values())
    print(f"{'draft: ' if draft else ''}{t:.0f} s, {count} words, {count / (timing['END'] - LEAD_IN) * 60:.0f} words a minute with pauses")
    if bad:
        print("Listen to these lines; the transcript differs from the script (names and numbers often do):\n" + "\n".join(bad))


if __name__ == "__main__":
    main()
