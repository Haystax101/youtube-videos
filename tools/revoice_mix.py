#!/usr/bin/env python3
"""Second half of tools/revoice.py: lay the new voice over the finished video, picture untouched.

    python3 tools/revoice_mix.py EP OLD.mp4 NEW.mp4 [--stems DIR]

--stems DIR holds the delivered mix's audio.sfx and audio.voice (.wav or .flac); without it the episode's own audio.sh rebuilds the effects.
"""
import argparse, json, shutil, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
SR = 48000
run = lambda *a, **k: subprocess.run([str(x) for x in a], check=True, **k)


def read(p):
    x, sr = sf.read(p, dtype="float32", always_2d=True); x = x.mean(1)
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x).astype(np.float32)
    return x


def vlevel(x):   # gated mean level in dB, as in the episodes' mixep.py
    w = int(0.4 * SR); p = np.array([np.mean(x[i:i + w] ** 2) for i in range(0, max(1, len(x) - w), w // 4)]); p = p[p > 1e-7]; p = p[p > p.mean() * 0.1]
    return 10 * np.log10(p.mean())


ap = argparse.ArgumentParser(); ap.add_argument("ep"); ap.add_argument("old"); ap.add_argument("new"); ap.add_argument("--stems"); a = ap.parse_args()
ep = Path(a.ep); out = ep / "audio.jett.wav"
if a.stems:
    get = lambda n: read(next(Path(a.stems).glob(f"{n}.*")))
    fx, was, v = get("audio.sfx"), get("audio.voice"), read(ep / "voice.jett.wav"); n = max(len(fx), len(v))
    v = v * 10 ** ((vlevel(was) - vlevel(v)) / 20); pad = lambda x: np.pad(x, (0, n - len(x)))
    v, was, k = pad(v), pad(was), int(0.015 * SR)   # characters' lines come from the delivered mix, which may have raised or lowered one line on purpose
    ws = [w for b in json.loads((ep / "timeline.json").read_text())["beats"] for w in b["words"]]; talk = lambda w: (w.get("speaker") or "narrator") != "narrator"
    m = np.zeros(n, np.float32)
    for i, w in enumerate(ws):
        if talk(w): m[int((w["s"] - 0.03) * SR):int((ws[i + 1]["s"] - 0.03 if i + 1 < len(ws) else w["e"] + 0.2) * SR)] = 1
    m = np.convolve(m, np.ones(k) / k, "same").astype(np.float32); v = v * (1 - m) + was * m
    sf.write(ep / "audio.pre.wav", pad(v) + pad(fx), SR, subtype="FLOAT")
    lim = "alimiter=limit=0.6:attack=2:release=60:level=0:latency=1"   # only the few highest peaks, so loudnorm can stay one plain gain
    run("ffmpeg", "-v", "error", "-y", "-i", ep / "audio.pre.wav", "-af", f"volume={-17 - vlevel(pad(v)):.2f}dB,{lim}", "-c:a", "pcm_f32le", ep / "audio.lim.wav")
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(ep / "audio.lim.wav"), "-af", "loudnorm=I=-14:TP=-1.6:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"):])
    run("ffmpeg", "-v", "error", "-y", "-i", ep / "audio.lim.wav", "-af", f"loudnorm=I=-14:TP=-1.6:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
        f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true", "-ar", SR, out)
else:
    if not (ep / "voice.michael.wav").exists() and (ep / "voice.wav").exists(): shutil.copy(ep / "voice.wav", ep / "voice.michael.wav")
    shutil.copy(ep / "voice.jett.wav", ep / "voice.wav"); run("bash", ep / "audio.sh", ep); shutil.copy(ep / "audio.norm.wav", out)
dur = lambda s: float(subprocess.run(["ffprobe", "-v", "error", "-select_streams", s, "-show_entries", "stream=duration", "-of", "csv=p=0", a.old], capture_output=True, text=True).stdout.split()[0].strip(","))
run("ffmpeg", "-v", "error", "-y", "-i", a.old, "-i", out, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-af", f"apad,atrim=0:{dur('v'):.3f}", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", a.new)
print("wrote", a.new)
