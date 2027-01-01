#!/usr/bin/env python3
"""Voice a Short with Jett, the ZONOS3-Mini narrator (george's pick, 29 Dec), and acted character voices.

    python3 tools/short_voice.py EP            about 3 minutes, on 4 cores
    python3 tools/short_voice.py EP --plan     only list what would be recorded

script.json:
    "narrator_engine": "zonos",
    "voices": {"narrator": "Jett",
               "coach": "furious_coach",                                     a saved voice (voices/characters/presets.json)
               "clerk": {"design": "A tiny, very posh elderly man, outraged, voice cracking"}},   or one invented for this Short
    a character's line may add  "style": "whispering, terrified"  to change the delivery but keep the voice.
"cast": {"coach": "man", "clerk": "woman"} says who is on screen (man, woman, boy, girl): a take that does not sound like it is recorded
again (tools/check_voices.py). Put the pitch in words too: "deep voice"; "high-pitched" or "panicking" turned a man into a woman in 080.
Characters are acted by VoxCPM2 from the description. No real person is copied: never point this at a recording of somebody.

Writes EP/voice.wav (48 kHz) and EP/timeline.json in the format of pipeline/tts.py, but the word times are measured by aligning the
words to the sound instead of estimated. Every take is transcribed; a garbled one is recorded again (3 tries) and the best is kept.
"cb_speed" (the speed test's arm) sets the pace: 1.2 is about 3.7 words a second; "voice_rate" (20 = the same pace) overrides it. "pronounce" works as in tts.py, and a line's "seed" picks another take.
The tools live in ~/.cache/short-voice (two Python environments, made on the first run). Both models are Apache 2.0.
"""
import difflib, json, os, re, subprocess, sys, tempfile, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOME = Path(os.environ.get("SHORT_VOICE_HOME", Path.home() / ".cache/short-voice"))
NARRATORS = ("Jett",)   # a narrator is a file in voices/zonos/; Thaddeus and Wyatt were dropped as monotone and low energy
SR, GAP, TRIES, GOOD = 48000, 0.1, 3, 0.9
TRANSFORMERS = "git+https://github.com/huggingface/transformers@312d00aad03056da5ae56c1302b5db594b92e711"
PRESETS = ROOT / "voices/characters"
letters = lambda t: re.sub(r"[^a-z']", "", t.lower().replace("’", "'"))


def plan(script):
    """[{beat, spk, words, spoken, seed, ...}]: one take per unbroken run of one speaker inside a beat"""
    sys.path.insert(0, str(ROOT / "pipeline"))
    from tts import PRONOUNCE
    say = {**PRONOUNCE, **{w.lower(): v for w, v in script.get("pronounce", {}).items()}}
    out = []
    for b, beat in enumerate(script["beats"]):
        run = None
        for ln in beat["lines"]:
            spk = ln.get("speaker") or "narrator"
            words = ln["text"].split()
            spoken = []
            for w in words:
                core = w.strip(".,?!;:"); key = core.lower()
                spoken.append(w.replace(core, say[key], 1) if core and key in say else w)
            if run and run["spk"] == spk == "narrator": run["words"] += words; run["spoken"] += spoken; run["seed"] += ln.get("seed", 0)
            else:
                run = {"id": len(out), "beat": b, "spk": spk, "words": words, "spoken": spoken, "seed": ln.get("seed", 0), "style": ln.get("style", ""), "shout": bool(ln.get("shout"))}
                out.append(run)
    # the narrator reads whole passages (short lines alone come out clipped); stage_check cuts them back into takes
    p, size = -1, 999
    for j in out:
        if j["spk"] != "narrator": continue
        j["spoken"][-1] = re.sub(r"[,;:]$", ".", j["spoken"][-1])
        if size + len(j["words"]) > 45: p += 1; size = 0
        size += len(j["words"]); j["passage"] = p
    return out


# ---------- the recording stages, each run inside its own environment ----------
def stage_narrator(jobs, d, cfg):
    import torch
    from safetensors.torch import load_file
    from transformers import AutoProcessor, Zonos3MiniForConditionalGeneration
    m = "Zyphra/ZONOS3-Mini"
    proc = AutoProcessor.from_pretrained(m); model = Zonos3MiniForConditionalGeneration.from_pretrained(m, torch_dtype=torch.float32).eval()
    codes = load_file(str(ROOT / f"voices/zonos/{cfg['voice']}.safetensors"))["codes"]
    for p in sorted({j["passage"] for j in jobs}):
        js = [j for j in cfg["all"] if j.get("passage") == p]; t = jobs[0]["try"]; text = " ".join(w for j in js for w in j["spoken"])
        torch.manual_seed(7 + sum(j["seed"] for j in js) * 101 + t * 1009)
        conv = [{"role": "user", "content": [{"type": "audio"}, {"type": "text", "text": text}]}]
        x = proc.apply_chat_template(conv, tokenize=True, return_dict=True, processor_kwargs={
            "language": "en", "speaker_audio_codes": [codes], "condition_values": {"speaking_rate": float(cfg["rate"]), "fmax": 20000.0}})
        with torch.no_grad(): o = model.generate(**x, return_dict_in_generate=True)
        proc.save_audio(proc.decode(o.audio_sequences, o.sequences), f"{d}/p{p}_{t}.wav")
        print(f"  {cfg['voice']}: {text}", flush=True)


def stage_actors(jobs, d, cfg):
    import numpy as np, soundfile as sf, torch
    from voxcpm import VoxCPM
    model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False); sr = model.tts_model.sample_rate
    for j in sorted(jobs, key=lambda j: -len(" ".join(j["words"]))):   # a new character's longest line sets their voice; the others copy it
        v, text = cfg["voices"][j["spk"]], " ".join(j["spoken"])
        torch.manual_seed(7 + j["seed"] * 101 + j["try"] * 1009); np.random.seed(7)
        ref = v.get("ref") or (f"{d}/ref_{j['spk']}.wav" if os.path.exists(f"{d}/ref_{j['spk']}.wav") else None)
        if not ref and j.get("calm"):   # an excited first line can lift an invented man's voice to a woman's pitch: meet him calm first, then act
            ref = f"{d}/ref_{j['spk']}.wav"; sf.write(ref, model.generate(text=f"({v['design'].split(',')[0]}, calm low voice, relaxed)Good morning. I have been working here for a long time, and I know this place very well.", cfg_value=2.0, inference_timesteps=10), sr)
        how = ", ".join(x for x in (j["style"], v["design"]) if x) if not ref else (j["style"] or v["design"])
        w = model.generate(text=f"({how}){text}", cfg_value=2.0, inference_timesteps=10, **({"reference_wav_path": ref} if ref else {}))
        sf.write(f"{d}/{j['id']}_{j['try']}.wav", w, sr)
        print(f"  {j['spk']}: {' '.join(j['words'])}", flush=True)
        if not ref: sf.write(f"{d}/ref_{j['spk']}.wav", w, sr)


def stage_check(jobs, d, cfg):
    """trim each take, time its words, and score how well it says what was written"""
    import numpy as np, soundfile as sf, torch, torchaudio
    from faster_whisper import WhisperModel
    import chatterbox_voice as C
    C.SR = SR
    B = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H; W = B.get_model().eval(); L = {c: i for i, c in enumerate(B.get_labels())}; inv = {i: c for c, i in L.items()}
    asr = WhisperModel("base.en", compute_type="int8")
    sim = lambda a, b: difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()
    def load(f):
        x, sr = sf.read(f, dtype="float32", always_2d=True)
        return torchaudio.functional.resample(torch.from_numpy(x.mean(1).copy()), sr, SR).numpy()
    def align(x, spoken):
        with torch.inference_mode(): e = torch.log_softmax(W(torchaudio.functional.resample(torch.from_numpy(x), SR, B.sample_rate)[None])[0], -1)
        want = [letters(w).upper() for w in spoken]; toks, owner = [], []
        for k, w in enumerate(want):
            for c in w:
                if c in L: toks.append(L[c]); owner.append(k)
            if w: toks.append(L["|"]); owner.append(-1)
        path, sc = torchaudio.functional.forced_align(e, torch.tensor([toks[:-1]]), blank=0)
        hop = len(x) / SR / e.shape[1]; t = {}
        for s, k in zip(torchaudio.functional.merge_tokens(path[0], sc[0].exp()), owner):
            if k >= 0: a, b = t.get(k, (9e9, 0)); t[k] = (min(a, s.start * hop), max(b, s.end * hop))
        times, last = [], 0.0
        for k in range(len(want)): a, b = t.get(k, (last, last)); times.append((a, b)); last = b
        return times, want, e
    def cut(x, a, b):
        """the quietest moment between the end of one word and the start of the next"""
        a, b = int(a * SR), int(b * SR); h = SR // 100
        if b - a < 3 * h: return (a + b) // 2
        q = [float((x[i:i + h] ** 2).mean()) for i in range(a, b - h, h)]; lo = min(q); near = [i for i, v in enumerate(q) if v <= lo * 4 + 1e-9]
        return a + near[len(near) // 2] * h + h // 2
    for p in {j["passage"] for j in jobs if "passage" in j}:
        js = [j for j in cfg["all"] if j.get("passage") == p]; t = jobs[0]["try"]; x = load(f"{d}/p{p}_{t}.wav")
        times = align(x, [w for j in js for w in j["spoken"]])[0]; k, a = 0, 0
        for j in js:
            k += len(j["spoken"]); b = cut(x, times[k - 1][1], times[k][0]) if k < len(times) else len(x)
            sf.write(f"{d}/{j['id']}_{t}.wav", x[a:b], SR); a = b
    res = {}
    for j in jobs:
        x = C.trim(load(f"{d}/{j['id']}_{j['try']}.wav"), max_pause=0.3); f = f"{d}/{j['id']}_{j['try']}_t.wav"; sf.write(f, x, SR)
        times, want, e = align(x, j["spoken"])
        said = "".join(want).lower()
        ctc = "".join(inv[int(i)] for i in torch.unique_consecutive(e[0].argmax(-1)) if int(i)).replace("|", "").lower()
        seg, _ = asr.transcribe(f, beam_size=5); heard = " ".join(s.text.strip() for s in seg)
        res[j["id"]] = {"times": times, "score": round(max(sim(said, ctc), sim(said, letters(heard))), 3), "heard": heard, "file": f}
        side = cfg.get("cast", {}).get(j["spk"])
        if side in ("man", "woman"):
            import check_voices as V
            y = torchaudio.functional.resample(torch.from_numpy(x), SR, 16000).numpy(); ok, why = V.verdict(side, V.pitch(y), V.manly(y), j.get("shout"))
            if not ok: res[j["id"]].update(wrong=why, score=round(res[j["id"]]["score"] / 2, 3))
    json.dump(res, open(f"{d}/check.json", "w"))


# ---------- orchestration ----------
def env(name):
    py = HOME / name / "bin/python"
    if not (HOME / name / "ready").exists():
        print(f"setting up the {name} voice tools (first run only)", flush=True)
        HOME.mkdir(parents=True, exist_ok=True)
        run = lambda *a: subprocess.run([str(x) for x in a], check=True)
        if subprocess.run(["which", "uv"], capture_output=True).returncode: run(sys.executable, "-m", "pip", "install", "-q", "uv")
        run("uv", "venv", "-q", "--clear", "-p", "3.11", HOME / name)
        cpu = ["--index-url", "https://download.pytorch.org/whl/cpu"] if sys.platform == "linux" else []
        v = ["torch==2.8.0", "torchaudio==2.8.0"] if name == "actors" else ["torch", "torchaudio"]   # voxcpm breaks on newer torch
        run("uv", "pip", "install", "-q", "-p", py, *v, *cpu)
        if name == "actors": run("uv", "pip", "install", "-q", "-p", py, "voxcpm", "faster-whisper", "soundfile", "torch==2.8.0", "torchaudio==2.8.0")
        else: run("uv", "pip", "install", "-q", "-p", py, TRANSFORMERS, "accelerate", "soundfile", "librosa", "safetensors", "zyphra-textnorm")
        (HOME / name / "ready").touch()
    return py


def stage(name, jobs, d, cfg):
    if not jobs: return
    json.dump([jobs, cfg], open(f"{d}/in.json", "w"))
    py, have = env("narrator" if name == "narrator" else "actors"), HOME / f"{'check2' if name == 'check' else name}-downloaded"   # check2: it also listens for man or woman since 1 Jan
    e = {**os.environ, **({"HF_HUB_OFFLINE": "1"} if have.exists() else {})}   # models are cached after one good run; asking again gets rate-limited
    t = time.time(); r = subprocess.run([str(py), __file__, "--stage", name, d], stderr=subprocess.PIPE, text=True, env=e)
    if r.returncode: sys.exit(f"{name} stage failed:\n{r.stderr[-3000:]}")
    have.touch(); print(f"{name}: {len(jobs)} takes in {time.time() - t:.0f}s", flush=True)


def level(x):
    import numpy as np
    n = len(x) // 960; r = np.sqrt((x[:n * 960].reshape(n, 960) ** 2).mean(1)); return float(np.sqrt((r[r > r.max() * 0.1] ** 2).mean()))


def main(ep_dir, dry=False):
    import numpy as np, soundfile as sf
    ep = Path(ep_dir); script = json.loads((ep / "script.json").read_text())
    if subprocess.run([sys.executable, str(ROOT / "tools/lint_voice.py"), str(ep)]).returncode: sys.exit("fix the script above first")
    voices = script.get("voices", {}); who = voices.get("narrator")
    if script.get("narrator_engine") != "zonos" or who not in NARRATORS:
        sys.exit(f'this tool needs "narrator_engine": "zonos" and voices.narrator one of {", ".join(NARRATORS)}; Michael is made by tools/chatterbox_voice.py')
    saved = json.loads((PRESETS / "presets.json").read_text()); cast = {}
    import importlib; rules = importlib.import_module("check_rules")
    who_is = rules.cast_problems(script)
    if who_is: sys.exit("\n".join(who_is))
    jobs = plan(script)
    for spk in {j["spk"] for j in jobs} - {"narrator"}:
        v = voices.get(spk)
        if isinstance(v, str) and v in saved: cast[spk] = {"design": saved[v]["design"], "ref": str(PRESETS / f"{v}.flac")}
        elif isinstance(v, dict) and v.get("design"): cast[spk] = {"design": v["design"], "side": script["cast"][spk]}
        else: sys.exit(f'voices.{spk} must be {{"design": "..."}} or one of {", ".join(saved)} (is {v!r})')
    if dry: return [print(j["beat"], j["spk"], "|", " ".join(j["words"])) for j in jobs]
    best = {}
    with tempfile.TemporaryDirectory() as d:
        todo = jobs
        for t in range(TRIES):
            for j in todo: j["try"] = t
            stage("narrator", [j for j in todo if j["spk"] == "narrator"], d, {"voice": who, "rate": script.get("voice_rate", 20 * script.get("cb_speed", 1.2) / 1.2), "all": jobs})
            stage("actors", [j for j in todo if j["spk"] != "narrator"], d, {"voices": cast})
            stage("check", todo, d, {"all": jobs, "cast": script.get("cast") or {}}); got = json.load(open(f"{d}/check.json"))
            for j in todo:
                g = got[str(j["id"])]
                if j["id"] not in best or g["score"] > best[j["id"]]["score"]: best[j["id"]] = g
            todo = [j for j in todo if best[j["id"]]["score"] < GOOD]
            # a voice invented for this Short that sounds like the wrong person: throw the voice away, with everything it said
            off = {j["spk"] for j in todo if best[j["id"]].get("wrong") and not j.get("calm") and "ref" not in cast[j["spk"]]}
            if off and t + 1 < TRIES:
                for w in off: print(f"  {w}: {'; '.join(best[j['id']]['wrong'] for j in todo if j['spk'] == w and best[j['id']].get('wrong'))}. Inventing another voice"); os.remove(f"{d}/ref_{w}.wav")
                for j in jobs:
                    if j["spk"] in off: best.pop(j["id"], None)
                todo = [j for j in jobs if j["spk"] in off or j in todo]
                for j in todo: j["calm"] = j["spk"] in off and cast[j["spk"]]["side"] == "man"
            if not todo: break
        clips = {j["id"]: sf.read(best[j["id"]]["file"], dtype="float32")[0] for j in jobs}
    target = float(np.median([level(clips[j["id"]]) for j in jobs if j["spk"] == "narrator"]))
    quiet = lambda s: np.zeros(int(round(s * SR)), np.float32)
    audio, n, beats = [quiet(0.15)], int(0.15 * SR), []
    def put(x): nonlocal n; audio.append(x); n += len(x)
    for b, beat in enumerate(script["beats"]):
        start, words = n / SR, []
        for j in (j for j in jobs if j["beat"] == b):
            x = clips[j["id"]]; x = x * (target / level(x)); at = n / SR
            words += [{"w": w, "s": round(at + s, 3), "e": round(at + e, 3), "speaker": j["spk"]} for w, (s, e) in zip(j["words"], best[j["id"]]["times"])]
            put(x); put(quiet(GAP))
        put(quiet(beat.get("hold", 0.1)))
        beats.append({"i": b, "start": round(start, 3), "end": round(n / SR, 3), "deathAt": None, "words": words})
    put(quiet(script.get("tail", 1.2)))
    wav = np.concatenate(audio); wav *= 0.9 / np.abs(wav).max()
    sf.write(ep / "voice.wav", wav, SR)
    (ep / "timeline.json").write_text(json.dumps({"duration": round(n / SR, 3), "beats": beats, "source": f"zonos {who}"}, indent=1))
    said = sum(len(b["words"]) for b in beats)
    print(f"voiced {len(beats)} beats, {n / SR:.1f}s, {said / (n / SR):.2f} words a second, narrator {who}")
    for j in jobs:
        if best[j["id"]]["score"] < GOOD: print(f'LISTEN beat {j["beat"]} {j["spk"]} ({best[j["id"]]["score"]}): wrote "{" ".join(j["words"])}", heard "{best[j["id"]]["heard"]}"' + (f'; {best[j["id"]]["wrong"]}' if best[j["id"]].get("wrong") else ""))


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["--stage"]:
        sys.path[:0] = [str(ROOT / "tools"), str(ROOT / "pipeline")]
        jobs, cfg = json.load(open(f"{a[2]}/in.json")); {"narrator": stage_narrator, "actors": stage_actors, "check": stage_check}[a[1]](jobs, a[2], cfg)
    elif a: main(a[0], "--plan" in a)
    else: sys.exit(__doc__)
