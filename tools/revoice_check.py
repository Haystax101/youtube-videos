#!/usr/bin/env python3
"""Check a revoiced Short: python3 tools/revoice_check.py EP OLD.mp4 NEW.mp4. Same picture, loudness, clipping, static, dead air, voice balance,
and what a listener hears in the finished file against the script, with how far each heard word sits from its caption. Exit 1 on a FAIL."""
import difflib, json, re, subprocess, sys, tempfile
from pathlib import Path
R = Path(__file__).resolve().parent; sys.path.insert(0, str(R))
import short_voice as S
ep, old, new = Path(sys.argv[1]), sys.argv[2], sys.argv[3]; bad = 0
def say(name, ok, d): global bad; bad += not ok; print(f"[{'PASS' if ok else 'FAIL'}] {name:9} {d}")
sh = lambda *c: subprocess.run([str(x) for x in c], capture_output=True, text=True)
h = lambda f: sh("ffmpeg", "-v", "error", "-i", f, "-map", "0:v", "-c", "copy", "-f", "hash", "-").stdout.strip()
say("picture", h(old) == h(new) != "", "the same frames as the delivered video, not re-encoded")
d = [float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f).stdout) for f in (old, new)]; say("length", abs(d[0] - d[1]) < 0.15, f"{d[0]:.2f} s before, {d[1]:.2f} s now")
with tempfile.TemporaryDirectory() as t:
    w = f"{t}/a.wav"; sh("ffmpeg", "-v", "error", "-y", "-i", new, "-ar", 48000, w)
    e = sh("ffmpeg", "-nostats", "-i", w, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-").stderr; I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]); P = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
    say("loudness", abs(I + 14) <= 1 and P <= -0.95, f"{I} LUFS, true peak {P} dBTP")
    for n in ("audio_check", "hiss_scan"): r = sh(sys.executable, R / f"{n}.py", w); say(n[:9], r.returncode == 0, " | ".join(r.stdout.strip().splitlines()[-2:])[:200])
    s = re.findall(r"silence_start: ([\d.]+)", sh("ffmpeg", "-i", w, "-af", "silencedetect=n=-45dB:d=1.2", "-f", "null", "-").stderr); s = [x for x in s if float(x) < d[1] - 1.5]; say("silence", not s, f"dead air at {s}" if s else "no dead air")
    code = f"""import json
from faster_whisper import WhisperModel
seg, _ = WhisperModel("small.en" if {("small" in sys.argv)!r} else "base.en", device="cpu", compute_type="int8").transcribe({w!r}, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
print(json.dumps([[x.word.strip(), x.start, x.end] for g in seg for x in g.words]))"""
    import os; r = subprocess.run([str(Path.home() / ".cache/short-voice/actors/bin/python"), "-c", code], capture_output=True, text=True)
    heard = json.loads(r.stdout.strip().splitlines()[-1]) if r.stdout.strip() else print(r.stderr[-600:]) or []
caps = [w for b in json.loads((ep / "timeline.json").read_text())["beats"] for w in b["words"]]; n = lambda x: re.sub(r"[^a-z0-9]", "", x.lower())
A, B = [n(c["w"]) for c in caps], [n(x[0]) for x in heard]; m = difflib.SequenceMatcher(None, A, B, autojunk=False); off = []
for o, i, j, k, l in m.get_opcodes():
    if o == "equal": off += [(min(abs(heard[k + q][1] - caps[i + q]["s"]), abs(heard[k + q][2] - caps[i + q]["e"])), caps[i + q]) for q in range(j - i)]   # start or end, whichever is nearer: whisper starts a word early after a pause
    else: print(f'          {caps[min(i, len(caps) - 1)]["s"]:6.1f}s script "{" ".join(c["w"] for c in caps[i:j])}"  heard "{" ".join(x[0] for x in heard[k:l])}"')
mean = sum(o for o, _ in off) / max(1, len(off)); far = [f'{c["w"]}@{c["s"]:.1f}s {o:.2f}' for o, c in off if o > 0.45]
say("words", len(off) / len(A) > 0.85, f"{len(off)} of {len(A)} words heard exactly as written (differences above: look at each)"); say("captions", mean < 0.2, f"words sit {mean:.2f} s from their caption on average; over 0.45 s: {far or 'none'}")
sys.exit(bad > 0)
