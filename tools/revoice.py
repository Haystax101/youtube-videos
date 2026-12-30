#!/usr/bin/env python3
"""Put Jett over a finished Short without rendering its picture again.

    python3 tools/revoice.py EP [--old OLD_VOICE.wav] [--out VOICE.wav]

Each narrated sentence is recorded at a few speeds; the take closest to the time Michael took is kept and nudged (pitch kept) to fit his
exact slot in EP/timeline.json. So captions, mouths, cuts and effects stay in place and timeline.json does not change. Character lines are
copied from the old voice (--old, default EP/voice.wav). Writes the new voice (default EP/voice.jett.wav), then re-mix with the episode's own
audio.sh and lay the sound over the old video with `ffmpeg -c:v copy`. Prints how hard each sentence was stretched, how far its words sit
from the captions, and LISTEN for doubtful takes. The recording itself is tools/short_voice.py's.
"""
import argparse, json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
sys.path.insert(0, str(Path(__file__).resolve().parent))
import short_voice as S
sys.path.insert(0, str(S.ROOT / "pipeline"))
from tts import PRONOUNCE, split_sentences  # noqa: E402
SR = S.SR; REDO = "--redo" in sys.argv   # other seeds, so new takes differ


def sentences(script, tl, say):
    """one take per sentence, with its slot: from its first caption word to just before the next line"""
    flat = []
    for b, beat in enumerate(script["beats"]):
        ws = tl["beats"][b]["words"]; k = 0
        for ln in beat["lines"]:
            for sent in split_sentences(ln["text"]):
                words = sent.split(); w = ws[k:k + len(words)]; k += len(words)
                assert [x["w"] for x in w] == words, (b, sent, [x["w"] for x in w])
                spoken = []
                for x in words:
                    core = x.strip(".,?!;:"); spoken.append(x.replace(core, say[core.lower()], 1) if core and core.lower() in say else x)
                flat.append({"id": len(flat), "beat": b, "spk": ln.get("speaker") or "narrator", "words": words, "spoken": spoken, "seed": 5 * REDO, "style": "",
                             "cap": [(x["s"], x["e"]) for x in w], "a": w[0]["s"], "b": w[-1]["e"]})
        assert k == len(ws), (b, k, len(ws))
    for j, n in zip(flat, flat[1:] + [None]): j["room"] = (n["a"] if n else j["b"] + 0.25) - 0.03 - j["a"]
    p, size = -1, 999
    for j in flat:
        if j["spk"] != "narrator": continue
        j["spoken"][-1] = re.sub(r"[,;:]$", ".", j["spoken"][-1])
        if size + len(j["words"]) > 45: p += 1; size = 0
        size += len(j["words"]); j["passage"] = p
    return flat


def fit(x, times, j):
    """squeeze or stretch x to the caption slot; returns sound, tempo, and the worst and mean word-to-caption gap"""
    want, room = j["b"] - j["a"], j["room"]; d = len(x) / SR
    f = d / want
    if f < 1: f = max(f, 0.9)                       # rather end early than drawl
    elif d / room <= 1.06: f = max(d / room, 1.0)   # rather use the pause after it than rush
    with tempfile.TemporaryDirectory() as t:
        sf.write(f"{t}/a.wav", x, SR)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{t}/a.wav", "-af", f"rubberband=tempo={f:.5f}:transients=smooth:formant=preserved", f"{t}/b.wav"], check=True)
        y = sf.read(f"{t}/b.wav", dtype="float32")[0]
    late = [c[0] - j["a"] - a / f for (a, _), c in zip(times, j["cap"])]; wait = min(max(0.0, float(np.median(late))), 0.25, max(0.0, room - len(y) / SR))   # a short line said quickly waits for its captions
    gap = [abs(g - wait) for g in late]; y = np.concatenate([np.zeros(int(wait * SR), np.float32), y])
    return y[:int((room + 0.02) * SR)], f, max(gap), sum(gap) / len(gap)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("ep"); ap.add_argument("--old"); ap.add_argument("--out")
    ap.add_argument("--redo", help="words that start the lines to record again, | between them; the rest of voice.jett.wav stays"); ap.add_argument("--rates", help="speeds to try, as shares of the usual, e.g. 0.7,0.78,0.66")
   
    a = ap.parse_args(); ep = Path(a.ep); script = json.loads((ep / "script.json").read_text()); tl = json.loads((ep / "timeline.json").read_text())
    fixes = {w: v for w, v in script.get("pronounce", {}).items()}; f = ep / "pronounce.jett.json"
    if f.exists(): fixes = json.loads(f.read_text())   # respellings made for Michael can be wrong for Jett
    say = {**PRONOUNCE, **{w.lower(): v for w, v in fixes.items()}}
    jobs = sentences(script, tl, say); mine = [j for j in jobs if j["spk"] == "narrator"]
    secs = sum(j["b"] - j["a"] for j in mine); chars = sum(len(" ".join(j["spoken"]).encode()) + 1 for j in mine); rate = min(28.0, chars / secs * 1.13)
    best, todo, shares = {}, mine, tuple(float(x) for x in a.rates.split(",")) if a.rates else (0.86, 0.94, 0.79, 0.9, 0.82, 1.02)
    if a.redo: todo = mine = [j for j in mine if any(" ".join(j["words"]).startswith(x) for x in a.redo.split("|"))]
    with tempfile.TemporaryDirectory() as d:
        rates = [rate * x for x in shares]
        for r in range(len(shares) // 3):
            takes = [{**j, "try": t} for j in todo for t in range(3 * r, 3 * r + 3)]
            S.stage("narrator", takes, d, {"voice": "Jett", "rates": rates, "all": jobs}); S.stage("check", takes, d, {"all": jobs, "each": True}); got = json.load(open(f"{d}/check.json"))
            for j in takes:
                g = got[f"{j['id']}_{j['try']}"]
                if not g["score"]: continue
                x = sf.read(g["file"], dtype="float32")[0]; y, f, worst, mean = fit(x, g["times"], j)
                cost = abs(np.log(f)) + 0.4 * mean + (3 * (S.GOOD - g["score"]) + 1 if g["score"] < S.GOOD else 0)
                if j["id"] not in best or cost < best[j["id"]]["cost"]: best[j["id"]] = {"cost": cost, "y": y, "f": f, "worst": worst, "mean": mean, **g}
            todo = [j for j in todo if j["id"] not in best or best[j["id"]]["score"] < S.GOOD or not 0.9 < best[j["id"]]["f"] <= 1.12 or best[j["id"]]["mean"] > 0.2]
            print(f"round {r}: {len(todo)} of {len(mine)} to better", flush=True)
            if not todo: break
    n = int(np.ceil(tl["duration"] * SR)); out = np.zeros(n + SR, np.float32); old = None; lv = 0.1
    if any(j["spk"] != "narrator" for j in jobs):
        o, sr = sf.read(a.old or ep / "voice.wav", dtype="float32", always_2d=True); o = o.mean(1)
        old = np.interp(np.arange(int(len(o) * SR / sr)) * sr / SR, np.arange(len(o)), o).astype(np.float32)
        lv = float(np.median([S.level(old[int(j["a"] * SR):int(j["b"] * SR)]) for j in mine]))
    if a.redo:
        out[:n] = sf.read(a.out or ep / "voice.jett.wav", dtype="float32")[0][:n]
        lv = float(np.median([S.level(out[int(j["a"] * SR):int(j["b"] * SR)]) for j in jobs if j["spk"] == "narrator"])); jobs = mine
        for j in mine: out[int(j["a"] * SR):int((j["a"] + j["room"]) * SR)] = 0
    for j in jobs:
        i = int(j["a"] * SR)
        if j["spk"] == "narrator": y = best[j["id"]]["y"]; y = y * (lv / S.level(y))
        else: y = old[i:int((j["a"] + j["room"]) * SR)].copy()
        k = min(240, len(y) // 4); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
        out[i:i + len(y)] += y[:len(out) - i]
    out = out[:n]; out *= 0.9 / np.abs(out).max(); sf.write(a.out or ep / "voice.jett.wav", out, SR)
    for j in mine:
        g = best[j["id"]]; flag = "LISTEN" if g["score"] < S.GOOD or not 0.9 <= g["f"] <= 1.15 or g["mean"] > 0.25 else "ok"
        print(f'{flag:6} beat {j["beat"]:2} x{g["f"]:.2f} words off {g["mean"]:.2f}/{g["worst"]:.2f}s score {g["score"]} | {" ".join(j["words"])}' + (f'  -> heard "{g["heard"]}"' if g["score"] < S.GOOD else ""))
    v = [best[j["id"]] for j in mine]; print(f'{ep.name}: {len(v)} sentences, tempo {min(g["f"] for g in v):.2f}-{max(g["f"] for g in v):.2f}, words off captions {np.mean([g["mean"] for g in v]):.2f}s on average')


if __name__ == "__main__": main()
