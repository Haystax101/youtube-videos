"""Voice + suspense score + recorded CC0 sound design for "This surgeon gave himself scurvy on purpose", at the template
levels (023 borrowed-ammo / 030 / 031 / 032): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4,
music 0.042 ducked 55 % under the voice. Recordings come from the runners' library (release sfx-v1 via EP/assets.txt;
SFX_ROOT overrides assets/sfx). Recordings are picked by duration rank (0 = the longest file in the folder: ambiences;
-1 = the shortest: single hits) and hits by their loudest moment, never by file name; 'a|b' tries folder a, then b. A cue
whose folders are all empty is skipped (and listed at the end), never a crash. Every cue is keyed to the narration's
words (WT), so a new timeline.json (the Chatterbox voice) just needs a re-run; a word the voice spells differently falls
back to its beat's start with a warning.
No synthesised noise: the built sounds are all tonal (a 1930s car klaxon, a little 1930s foxtrot on a distant radio,
trolley-wheel squeaks, chalk taps, a grease-pencil squeak, a metal bin clang and fruit thumps, a scalpel snick, glass
clinks, an egg crack and dry cracker crunch from inharmonic modes, a yawn and teenage gasps from voiced vowels, a
treadmill motor whirr with belt slaps, a heartbeat, red-dot pops, a collagen boing and stretch, a conveyor's clank and
motor winding down, brick clacks and a wall tumble, IV drip plinks). Recorded beds are band-limited under 4.5 kHz.
Ambient life under every scene: the lab (room tone, bubbling glassware, a wall clock); the 1939 street (traffic, a
klaxon, footsteps); the hospital corridor (room tone, distant voices, footsteps, a trolley, a radio, a clock); the
cafeteria (clatter, cutlery and cups, chatter, the radio); the operating theatre (room tone, ventilation hum,
instruments clinking); the fatigue lab (treadmill whirr, running feet); the ward (room tone, clock, IV drips); the
explainer (a soft heartbeat inside the body, the cell factory's machinery); the building site (birds, a distant street).
Near-silence from "ten days later" to "hasn't healed" in month six: only a faint room tone, a slow clock and a heartbeat.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here, so no speakers) and prints the
effects level per beat (nothing should be bare).
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=33, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def _w(s): return s.replace('’', "'").strip('.,!?:;"“”').lower()
def WT(bi, word, n=1, end=False):
    c = 0
    for w in B[bi]['words']:
        if _w(w['w']) == word.lower():
            c += 1
            if c == n: return w['e'] if end else w['s']
    print(f'mixep: WARNING word {word!r} (n={n}) not in beat {bi}; using the beat start', file=sys.stderr)
    return B[bi]['words'][0]['s']
def rd(path):
    x, sr = sf.read(path, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x
voice = rd(f'{here}/voice.wav'); m = rd(f'{here}/music.wav'); N = max(len(voice), len(m)) + SR // 2
def deess(x, lo=4800.0, share=0.3, depth=0.55):   # a gentle de-esser: dips the 5 kHz+ band only where a long "s"/"ts" dominates
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); hb = np.fft.irfft(X * np.clip((f - lo * 0.8) / (lo * 0.2), 0, 1), len(x))
    k = int(0.02 * SR); eh = np.sqrt(np.convolve(hb ** 2, np.ones(k) / k, 'same')); ea = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, 'same')) + 1e-9
    gn = 1 - (1 - depth) * np.clip((eh / ea - share) / share, 0, 1); gn = np.convolve(gn, np.ones(k) / k, 'same')
    return (x - hb) + hb * gn
def vlevel(x):   # the voice's gated mean level in dB (400 ms blocks, quiet blocks gated out, like LUFS without the K filter)
    W = int(0.4 * SR); H = W // 4; p = np.array([np.mean(x[i:i + W] ** 2) for i in range(0, max(1, len(x) - W), H)])
    p = p[p > 1e-7]; p = p[p > p.mean() * 0.1] if len(p) else np.array([1e-4]); return 10 * np.log10(p.mean())
# the Kokoro draft and the Chatterbox voice come at different levels (peak-normalised): set the voice to one reference
# level (-22 dB, as 030's) so the template music and effect levels always sit the same distance under it
voice = deess(voice) * 10 ** ((-22.0 - vlevel(voice)) / 20)
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
CUE = 0.45  # all cue gains: puts the voice about 9 LU over music + effects (george's balance; QA wants >= 8)
def place(clip, at, g=1.0):
    if clip is None or at is None: return
    clip = np.asarray(clip)
    if at < 0: clip = clip[int(-at * SR):]; at = 0
    if len(clip): _place(fx, clip, at, g * CUE)
def fade(x, a=0.3, b=None):
    if x is None: return None
    x = x.copy(); k = min(len(x) // 3, int(a * SR)); j = min(len(x) // 3, int((a if b is None else b) * SR))
    if k: x[:k] *= np.linspace(0, 1, k)
    if j: x[-j:] *= np.linspace(1, 0, j)
    return x
def band(x, lo=0, hi=SR / 2):   # FFT band limit with soft edges (keeps beds out of the hiss band)
    if x is None or not len(x): return x
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    w = np.clip((f - lo * 0.7) / max(1, lo * 0.3), 0, 1) if lo else np.ones_like(f)
    w *= np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1); return np.fft.irfft(X * w, len(x))
MISSING = set(); FELLBACK = set(); _rank = {}
def ranked(folder):   # the folder's files, longest first (the same rule picks alike on any machine's library)
    if folder not in _rank:
        fs = lib.files(folder)
        def dur(f):
            try: i = sf.info(f); return i.frames / i.samplerate
            except Exception: return 0
        _rank[folder] = sorted(fs, key=lambda f: (-dur(f), os.path.basename(f)))
    return _rank[folder]
def F(folder, which):   # one recording by duration rank, or None (cue skipped) when no folder has files here
    for i, fo in enumerate(folder.split('|')):
        fs = ranked(fo)
        if fs:
            if i: FELLBACK.add(f'{folder.split("|")[0]} -> {fo}')
            return lib.load(fs[which % len(fs)])
    MISSING.add(folder); return None
def sl(folder, which, start, dur, fi=0.1, fo=0.2):   # a slice of one recording from `start` s (looped if short)
    x = F(folder, which)
    if x is None or not len(x) or dur <= 0: return None
    s = int(start * SR) % max(1, len(x)); n = int(dur * SR)
    if len(x) - s < n: x = np.tile(x, n // len(x) + 2)
    return fade(x[s:s + n], fi, fo)
def pk(folder, which, dur, pre=0.04, nth=0):   # a hit: start just before the loudest (or nth-loudest) moment of a recording
    x = F(folder, which)
    if x is None or len(x) < SR // 10: return x
    w = SR // 20; e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same'))
    order = np.argsort(e[::w])[::-1]; picks = []
    for i in order:
        if all(abs(i - p) > 20 for p in picks): picks.append(i)
        if len(picks) > nth: break
    i = picks[min(nth, len(picks) - 1)] * w; s = i
    while s > max(0, i - SR) and e[s] > 0.25 * e[i]: s -= w // 4
    s = max(0, s - int(pre * SR)); return fade(x[s:s + int(dur * SR)], 0.005, min(0.3, dur / 3))
def rate(x, r):   # play a recording faster (r > 1) or slower (r < 1)
    if x is None: return None
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def norm(x, rms=0.25):
    if x is None or not len(x): return None
    return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * rms
def bedf(folder, which, a, b, g, lo=0, hi=4500, start=0.0, xf=0.6, r=1.0):   # an ambience bed from one recording, beds x0.4
    if b <= a: return
    x = sl(folder, which, start, (b - a) * r + 0.1, xf, xf)
    if x is None: return
    if r != 1.0: x = fade(rate(x, r)[: int((b - a) * SR)], xf, xf)
    place(norm(band(x, lo, hi)), a, g * 0.4)
def tbed(x, a, g):   # a tone-built bed, at bed level
    if x is not None and len(x): place(norm(x), a, g * 0.4)
def hitf(folder, which, at, g, dur=0.6, lo=0, hi=4500, nth=0, r=1.0, pre=0.04):   # a recorded hit, band-limited
    x = pk(folder, which, dur * r, pre, nth)
    if x is None: return
    if r != 1.0: x = rate(x, r)
    place(band(x, lo, hi), at - pre, g)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (0.3 s after the last word)
B_ = lambda i: B[i]['start']
# ---- tone-built (tonal only) sounds
def _t(d): return np.arange(int(max(0.01, d) * SR)) / SR
def modal(freqs, decays, amps, dur=0.5, click=True):   # a struck object: decaying sine modes (+ a tiny tonal click)
    t = _t(dur); y = np.zeros(len(t))
    for f, dk, a in zip(freqs, decays, amps): y += a * np.sin(2 * np.pi * f * t) * np.exp(-t / dk)
    if click: y += 0.4 * np.sin(2 * np.pi * 2200 * t) * np.exp(-t / 0.002)
    return y * np.clip(t / 0.0015, 0, 1)
def add(*xs):   # sum clips of different lengths
    y = np.zeros(max(len(x) for x in xs))
    for x in xs: y[:len(x)] += x
    return y
def knock(f=180.0, dur=0.35): return modal([f, f * 2.27, f * 3.9, f * 5.4], [0.06, 0.035, 0.02, 0.012], [1, 0.6, 0.35, 0.2], dur)
def thump(f0=70.0, dur=0.5):   # a heavy low thud: a falling sine body
    t = _t(dur); fr = f0 * (1 + 1.5 * np.exp(-t / 0.03)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.12)
def tick(f=2600.0): return modal([f, f * 1.5, f * 2.1], [0.008, 0.005, 0.004], [1, 0.5, 0.3], 0.05, False)
def clock(a, b, g, per=1.0, f=(2300.0, 1900.0)):   # a wall clock: tick-tock
    t = a; j = 0
    while t < b - 0.05: place(tick(f[j % 2]), t, g); t += per; j += 1
def ding(f=1760.0, g2=0.4, dur=1.0): return modal([f, f * 1.5, f * 2.76], [0.4, 0.25, 0.12], [1, g2, 0.2], dur, False)
def pop(f0=420.0, dur=0.12):   # a soft cartoon "bloop": a sine flicking up
    t = _t(dur); fr = f0 * (1 + 1.8 * (t / dur) ** 0.6); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / dur)
def voiced(dur, f0s, seed=3, n_=3, vowel=((700, 180), (1100, 220)), glide=0.25, fall=0.15, decay=0.45):
    """voices on an open vowel (a gasp, a yawn): harmonic stacks shaped by two formants, pitch rising then falling"""
    rng = np.random.default_rng(seed); t = _t(dur); y = np.zeros(len(t))
    for v in range(n_):
        f0 = rng.uniform(*f0s); fr = f0 * (1 + glide * np.sin(np.pi * np.clip(t / dur, 0, 1)) - fall * t / dur); ph = np.cumsum(fr) / SR
        d0 = rng.uniform(0, 0.05)
        for h in range(1, 18):
            fh = h * f0; a = (1 / h) * (1 + 3 * np.exp(-((fh - vowel[0][0]) / vowel[0][1]) ** 2) + 1.5 * np.exp(-((fh - vowel[1][0]) / vowel[1][1]) ** 2))
            y += a * np.sin(2 * np.pi * h * ph + v) * np.clip((t - d0) / 0.04, 0, 1)
    return band(y * np.exp(-t / (dur * decay)) * np.clip(t / 0.05, 0, 1), 100, 3500)
def gasp(dur=0.5, seed=3): return voiced(dur, (260, 380), seed, 2)                   # two teenagers: "oh!"
def yawn(dur=1.3):   # a long yawn: one voice gliding up then sagging, "aah" to "oh"
    t = _t(dur); f0 = 130.0; fr = f0 * (1 + 0.5 * np.sin(np.pi * np.clip(t / dur, 0, 1) ** 0.7) - 0.3 * t / dur); ph = np.cumsum(fr) / SR
    y = np.zeros(len(t)); F1 = 750 - 250 * t / dur
    for h in range(1, 22):
        a = (1 / h) * (1 + 3 * np.exp(-((h * fr - F1) / 180) ** 2) + 1.2 * np.exp(-((h * fr - 1150) / 250) ** 2)); y += a * np.sin(2 * np.pi * h * ph)
    return band(y * np.sin(np.pi * t / dur) ** 0.8, 80, 3200)
def klaxon(dur=0.8):   # a 1930s car horn "ah-oo-ga": a buzzy harmonic tone bending up, then down
    t = _t(dur); x = t / dur; fr = 280 * (1 + 0.45 * np.sin(np.pi * np.clip(x * 1.4, 0, 1)) - 0.1 * x); ph = np.cumsum(fr) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) / h ** 0.8 for h in range(1, 14) if h * 400 < 4400)
    return fade(band(y, 200, 4000), 0.03, 0.12)
def radio(a, b, g, seed=1):   # a distant 1930s foxtrot on a radio: oom-pah bass + a sweet lead, band-limited like a small speaker
    if b - a < 0.5: return
    rng = np.random.default_rng(seed); per = 60 / 128 / 2; y = np.zeros(int((b - a + 1) * SR))
    prog = [(50, [62, 66, 69]), (55, [62, 67, 71]), (57, [61, 64, 67]), (50, [62, 66, 69])]
    mel = [74, 76, 78, 81, 0, 78, 76, 74, 71, 0, 73, 74, 76, 0, 0, 0]
    mf = lambda k: 440 * 2 ** ((k - 69) / 12); i = 0; tt = 0.0
    while tt < b - a - 0.2:
        root, ch = prog[(i // 8) % 4]; s = int(tt * SR); notes = []
        if i % 4 == 0: notes.append((mf(root - 12), 0.22, 0.9))
        if i % 4 == 2: notes += [(mf(k), 0.15, 0.25) for k in ch]
        k = mel[i % 16]
        if k and i % 2 == 0: notes.append((mf(k + (2 if (i // 16) % 2 else 0)), 0.3, 0.5))
        for f, dd, am in notes:
            z = _t(dd); p = sum(np.sin(2 * np.pi * h * f * z) / h for h in (1, 2, 3)) * np.exp(-z / (dd * 0.5)) * am
            e = min(len(y), s + len(p)); y[s:e] += p[: e - s]
        tt += per; i += 1
    y = band(y[: int((b - a) * SR)], 350, 2800); y *= 1 + 0.08 * np.sin(2 * np.pi * 0.7 * _t(len(y) / SR))
    place(fade(norm(y), 0.4, 0.4), a, g * 0.4)
def squeak(f0=1650.0, dur=0.14, up=0.25):   # a trolley wheel / grease pencil squeak: a sine glide with fast vibrato
    t = _t(dur); fr = f0 * (1 + up * t / dur + 0.03 * np.sin(2 * np.pi * 38 * t)); ph = np.cumsum(fr) / SR
    return (np.sin(2 * np.pi * ph) + 0.3 * np.sin(4 * np.pi * ph)) * np.sin(np.pi * t / dur) ** 0.5
def trolley(a, b, g, seed=2):   # a trolley pushed down the corridor: a squeaky wheel each turn + a light rattle
    rng = np.random.default_rng(seed); t = a
    while t < b - 0.2:
        place(squeak(rng.uniform(1500, 1800), 0.12, rng.uniform(0.1, 0.3)), t, g * 0.5)
        place(knock(rng.uniform(600, 900), 0.08), t + 0.2, g * 0.25); t += rng.uniform(0.42, 0.5)
def chalk(): return modal([900, 1720, 2650], [0.012, 0.008, 0.005], [1, 0.6, 0.3], 0.08, False)
def clang(f=310.0, dur=1.0): return modal([f, f * 2.39, f * 3.9, f * 5.9, f * 7.9], [0.4, 0.25, 0.15, 0.1, 0.06], [1, 0.7, 0.5, 0.3, 0.2], dur)
def clink(f=1900.0, dur=0.8): return modal([f, f * 1.63, f * 2.27, f * 2.79], [0.35, 0.22, 0.12, 0.08], [1, 0.55, 0.35, 0.2], dur, False)
def snick():   # a scalpel: a tiny bright ping and a quick falling glide
    t = _t(0.12); fr = 3200 - 1400 * t / 0.12; y = 0.5 * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.03)
    return y + modal([4100, 2900], [0.02, 0.03], [0.6, 0.5], 0.12, False)
def crackle(dur=0.3, n_=14, lo=900, hi=4200, seed=5, dk=0.004):   # dry crackle (a cracker crunch, an egg shell): sparse tiny pings
    rng = np.random.default_rng(seed); y = np.zeros(int(dur * SR))
    for _ in range(n_):
        s = int(rng.uniform(0, 0.8) * dur * SR); p = modal(list(rng.uniform(lo, hi, 3)), [dk, dk * 0.7, dk * 0.5], [1, 0.6, 0.4], 0.03, False)
        e = min(len(y), s + len(p)); y[s:e] += p[: e - s] * rng.uniform(0.4, 1.0)
    return y
def crunch(seed=5): return add(crackle(0.28, 16, 700, 3800, seed), 0.6 * knock(240, 0.15))
def eggcrack(seed=7): return add(crackle(0.15, 8, 1200, 4200, seed, 0.003), 0.5 * knock(520, 0.12))
def heartbeat(a, b, g, bpm=64.0):   # lub-dub
    t = a; per = 60 / bpm
    while t < b - 0.2: place(thump(55, 0.25), t, g); place(thump(48, 0.22), t + 0.22, g * 0.7); t += per
def motor(dur, f0=55.0, f1=75.0, slap=0.0, seed=4):   # a 1930s treadmill motor: a low harmonic whirr (+ belt slaps)
    t = _t(dur); fr = f0 + (f1 - f0) * np.clip(t / dur, 0, 1); ph = np.cumsum(fr) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) / h ** 1.1 for h in range(1, 18)) * (1 + 0.15 * np.sin(2 * np.pi * 9 * t))
    y = band(y, 40, 2500) * 0.5
    if slap:
        tt = 0.0
        while tt < dur - 0.1:
            p = knock(160, 0.08); s = int(tt * SR); e = min(len(y), s + len(p)); y[s:e] += p[: e - s] * 0.6; tt += slap
    return fade(y, 0.15, 0.15)
def spindown(dur=1.2, f0=75.0):   # a motor winding down: the whirr falling to nothing
    t = _t(dur); fr = f0 * (1 - 0.85 * (t / dur) ** 0.7); ph = np.cumsum(fr) / SR
    return band(sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 14)) * (1 - t / dur) ** 1.5, 30, 2500)
def boing(f0=180.0, dur=0.55):   # a springy collagen fibre: a twangy tone wobbling around a rising then settling pitch
    t = _t(dur); fr = f0 * (1 + 0.35 * np.sin(2 * np.pi * 11 * t) * np.exp(-t / 0.18) + 0.4 * (t / dur)); ph = np.cumsum(fr) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) * np.exp(-t * (2 + h)) / h ** 0.7 for h in range(1, 12)); return y * np.clip(t / 0.003, 0, 1)
def stretch(dur, f0=140.0, f1=420.0):   # fibres stretching across the gap: a rising, slightly creaky tone
    t = _t(dur); x = t / dur; fr = f0 * (f1 / f0) ** x * (1 + 0.02 * np.sin(2 * np.pi * 23 * t)); ph = np.cumsum(fr) / SR
    return fade(band(sum(np.sin(2 * np.pi * h * ph + h) / h ** 1.2 for h in range(1, 9)) * (0.4 + 0.6 * x), 80, 3500), 0.05, 0.05)
def conveyor(dur, slow=0.0):   # the cell factory: a motor hum + a clank per link; slow=1 winds it all down to a stop
    t = _t(dur); x = t / dur; sp = 1 - slow * x ** 0.8; ph = np.cumsum(90 * sp) / SR
    y = band(sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 10)) * 0.35 * sp, 40, 2000); tt = 0.0; j = 0
    while tt < dur - 0.05:
        s_ = 1 - slow * (tt / dur) ** 0.8
        if s_ < 0.12: break
        p = modal([420, 980, 1630] if j % 2 else [380, 900, 1500], [0.03, 0.02, 0.012], [1, 0.6, 0.3], 0.1, False) * s_
        s = int(tt * SR); e = min(len(y), s + len(p)); y[s:e] += p[: e - s]; tt += 0.28 / s_; j += 1
    return fade(y, 0.05, 0.1)
def brick(f=620.0, seed=0):   # a brick set down on a brick: a dry stony clack
    rng = np.random.default_rng(seed); f *= rng.uniform(0.9, 1.1)
    return add(modal([f, f * 2.31, f * 3.7], [0.025, 0.015, 0.008], [1, 0.6, 0.3], 0.2, False), 0.5 * knock(f * 0.3, 0.12))
def plink(f0=900.0):   # an IV drop: a sine flicking up fast, then ringing off
    t = _t(0.18); fr = f0 * (1 + 0.9 * (1 - np.exp(-t / 0.015))); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.05) * np.clip(t / 0.002, 0, 1)
# ---- helpers for the recorded sounds
def whoosh(at, g, which=-1, dur=0.7, hi=4500, nth=0): hitf('whoosh', which, at - 0.08, g, dur, 0, hi, nth)
def room(a, b, g, which=0, start=0.0):   # hospital room tone (low and warm, never hissy)
    bedf('hospital', which, a, b, g, 60, 3500, start, 0.4); bedf('hum', 1, a, b, g * 0.4, 40, 1500, start * 0.5 + 3, 0.4)
def voices(a, b, g, start=5.0, which=0): bedf('crowd', which, a, b, g, 200, 3000, start, 0.6)   # distant chatter down a corridor
def steps(a, b, g, which=0, start=3.0, r=1.0):   # footsteps on hard floors
    if b <= a: return
    x = sl('footsteps_hard', which, start, (b - a) * r + 0.1, 0.1, 0.3)
    if x is not None: place(fade(band(rate(x, r) if r != 1 else x, 80, 4000)[: int((b - a) * SR)], 0.1, 0.3), a, g)
def corridor(a, b, g=1.0, start=10.0):   # the 1939 hospital corridor: room tone, distant voices, footsteps, a radio, a clock
    room(a, b, 1.0 * g, 0, start); voices(a, b, 0.5 * g, start * 1.3); steps(a + 0.3, b, 0.18 * g, 0, start * 0.5)
    radio(a, b, 0.12 * g, int(start)); clock(a + 0.2, b, 0.08 * g)
def cafe(a, b, g=1.0, start=10.0):   # the cafeteria: clatter, cutlery and cups, chatter, the radio
    bedf('tavern', 0, a, b, 0.8 * g, 100, 4000, start, 0.5); voices(a, b, 0.35 * g, start * 2, 1); radio(a, b, 0.14 * g, int(start) + 3)
    rng = np.random.default_rng(int(start)); t = a + 0.4
    while t < b - 0.3:
        place(clink(rng.uniform(1700, 2600), 0.4) if rng.random() < 0.5 else knock(rng.uniform(500, 900), 0.15), t, 0.07 * g); t += rng.uniform(0.6, 1.3)
def lab(a, b, g=1.0, start=5.0):   # the lab: room tone, bubbling glassware, a wall clock
    bedf('lab', 0, a, b, 0.7 * g, 80, 4000, start, 0.5); bedf('bubbles', 0, a, b, 0.4 * g, 100, 3000, start * 1.5, 0.5)
    room(a, b, 0.4 * g, 2, start); clock(a + 0.1, b, 0.1 * g)
def theatre(a, b, g=1.0, start=20.0):   # the 1939 operating theatre: room tone, ventilation hum, instruments clinking
    room(a, b, 1.1 * g, 1, start); bedf('hum', 0, a, b, 0.35 * g, 40, 1200, start * 0.3, 0.4)
    rng = np.random.default_rng(int(start)); t = a + 0.5
    while t < b - 0.3: place(clink(rng.uniform(2400, 3400), 0.3), t, 0.06 * g); t += rng.uniform(0.9, 1.6)

# ---- HOOK (cold open in the lab): bubbling glassware, a clock; fruit rolls along the bench from "give" and drops into a
# metal bin on "scurvy" (clang), the VITAMIN C jar slides away; a cheeky ding on "purpose" (the thumbs up)
sg, gv, sc, pu = WT(0, 'surgeon'), WT(0, 'give'), WT(0, 'scurvy'), WT(0, 'purpose')
lab(0, B_(1) + 0.3, 1.0, 4.0)
place(knock(420, 0.2), sg, 0.15); place(knock(380, 0.2), sg + 0.2, 0.12)                # setting a test tube down
for j in range(4): place(add(thump(120 + 15 * j, 0.25), 0.4 * knock(220 + 30 * j, 0.2)), gv - 0.3 + 0.13 * j, 0.25)   # fruit rolling
place(clang(300), sc, 0.4); place(clang(360), sc + 0.12, 0.25); place(thump(90, 0.35), sc, 0.3)                  # into the bin
whoosh(sc + 0.25, 0.3, 1, 0.5); place(modal([520, 1240], [0.08, 0.05], [1, 0.5], 0.3), WT(0, 'on') - 0.1, 0.2)   # jar slides
place(ding(1568, 0.5, 0.8), pu + 0.2, 0.18)
# ---- SETTING (1939): the street outside Boston City Hospital (traffic, a klaxon, footsteps), then the corridor:
# chalk taps on the blackboard on "doctors" / "vitamin", a trolley squeaks past
dc, vi, bt, he = WT(1, 'doctors'), WT(1, 'vitamin'), WT(1, 'but'), WT(1, 'healing')
whoosh(B_(1) - 0.05, 0.3, 0, 0.8)
bedf('street', 0, B_(1) - 0.1, dc + 0.4, 0.8, 100, 4000, 30.0, 0.4); place(klaxon(0.75), B_(1) + 0.35, 0.3)
steps(B_(1), dc + 0.3, 0.3, 1, 2.0); bedf('birds', 0, B_(1) - 0.1, dc + 0.3, 0.25, 700, 4500, 20.0, 0.4)
corridor(dc - 0.2, B_(2) + 0.3, 1.0, 15.0)
for j in range(3): place(chalk(), dc + 0.1 + 0.12 * j, 0.3)
for j in range(4): place(chalk(), vi + 0.05 + 0.1 * j, 0.25)
trolley(bt - 0.2, B[1]['words'][-1]['e'] + 0.3, 0.3)
# ---- DAY 1: the grease pencil squeaks a big red X on the food chart on "cut"; the teenagers sign: a rubber stamp on
# "sign"; the cafeteria from "then": a slurp, a gasp on "caught", the glasses clatter down on "juice"
ct, fr, tg, sn, th, ca, jc = WT(2, 'cut'), WT(2, 'fruit'), WT(2, 'teenagers'), WT(2, 'sign'), WT(2, 'then'), WT(2, 'caught'), WT(2, 'juice')
whoosh(B_(2) - 0.05, 0.25, 1, 0.6)
corridor(B_(2) - 0.1, th + 0.3, 0.9, 40.0); clock(B_(2) - 0.12, B_(2) + 0.3, 0.2, 0.13, (2600, 2600))   # day counter ticks
place(squeak(1900, 0.3, 0.3), ct + 0.05, 0.3); place(squeak(1750, 0.3, -0.2), ct + 0.4, 0.3)
place(knock(300, 0.25), fr, 0.15)                                                         # tray pushed away
hitf('stamp|impact', -1, sn, 0.35, 0.4, 60, 4000); place(knock(170, 0.3), sn + 0.02, 0.25)
place(knock(250, 0.2), WT(2, 'up') + 0.1, 0.12); place(knock(230, 0.2), WT(2, 'up') + 0.25, 0.1)   # handshake pats
cafe(th - 0.2, B_(4) + 0.3, 1.0, 12.0)
hitf('gulp', -1, th + 0.05, 0.4, 0.6, 80, 4000); hitf('gulp', -2, ca - 0.25, 0.3, 0.5, 80, 4000)  # slurps
place(gasp(0.45, 3), ca + 0.1, 0.3); place(gasp(0.4, 4), ca + 0.2, 0.25)
place(clink(2100, 0.5), jc, 0.3); place(knock(330, 0.2), jc + 0.02, 0.2)
# ---- DIET: the cafeteria: a cracker crunch, a knife through cheese, an egg cracked, a chocolate wrapper; then the
# operating theatre from "operating": room tone, ventilation, instruments clinking on a tray
cr, chz, eg, co, op = WT(3, 'crackers'), WT(3, 'cheese'), WT(3, 'eggs'), WT(3, 'chocolate'), WT(3, 'operating')
place(crunch(5), cr + 0.15, 0.45); place(crunch(6), cr + 0.4, 0.35); hitf('snack', -1, cr + 0.1, 0.25, 0.4, 100, 4000)
place(knock(380, 0.15), chz, 0.25); place(thump(140, 0.15), chz + 0.05, 0.2)
place(eggcrack(7), eg + 0.05, 0.4)
hitf('paper', -1, co + 0.05, 0.25, 0.45, 300, 4200)
whoosh(op - 0.05, 0.3, 0, 0.7); theatre(op - 0.1, B_(4) + 0.3, 1.0, 20.0)
hitf('metal', -1, op + 0.15, 0.3, 0.4, 300, 4500); hitf('metal', -2, WT(3, 'patients') + 0.1, 0.25, 0.4, 300, 4500)
# ---- DAY 41: the lab: bubbles, a test tube clinks into the rack on "no vitamin", a dull "zero" tone on "blood";
# "feel fine": jogging on the spot, a bright ding
no_, bl, fe = WT(4, 'no'), WT(4, 'blood'), WT(4, 'feel')
lab(B_(4) - 0.1, B_(5) + 0.3, 1.0, 30.0); clock(B_(4) - 0.12, B_(4) + 0.3, 0.2, 0.13, (2600, 2600))
place(clink(2300, 0.6), no_, 0.3); place(clink(2650, 0.5), no_ + 0.1, 0.2)
place(modal([220, 440], [0.3, 0.2], [1, 0.3], 0.6, False), bl, 0.25)
steps(fe, B[4]['words'][-1]['e'] + 0.4, 0.4, 2, 1.0, 1.5); place(ding(1976, 0.4), WT(4, 'fine') + 0.1, 0.2)
# ---- DAY 90: the theatre: an instrument tray, a scalpel snick on "cuts"; "ten days later": time flies (fast clock
# ticks), a dressing peeled; a happy ding on "perfectly"
co5, cu, tn5, hd, pf = WT(5, 'colleague'), WT(5, 'cuts'), WT(5, 'ten'), WT(5, 'healed'), WT(5, 'perfectly')
whoosh(B_(5) - 0.05, 0.25, 1, 0.6)
theatre(B_(5) - 0.1, B_(6) + 0.3, 1.0, 50.0); clock(B_(5) - 0.12, B_(5) + 0.3, 0.2, 0.13, (2600, 2600))
hitf('metal', -3, co5, 0.3, 0.4, 300, 4500); place(snick(), cu + 0.05, 0.45); place(clink(3100, 0.3), cu + 0.4, 0.15)
whoosh(tn5, 0.3, 2, 0.6); t = tn5
while t < hd - 0.1: place(tick(2500), t, 0.2); t += 0.14
place(ding(1760, 0.5), pf + 0.1, 0.22); place(ding(2217, 0.4), pf + 0.25, 0.15)
# ---- TIRED: a yawn on "tiredness", a head slumps on the desk; the fatigue lab from "treadmill": the motor whirrs up,
# belt slaps and running feet speeding up; on "collapse" the feet stumble, a body thuds onto the mat on "pass", the
# treadmill winds down
ti, hi_, tr, cl, ps = WT(6, 'tiredness'), WT(6, 'hits'), WT(6, 'treadmill'), WT(6, 'collapse'), WT(6, 'pass')
room(B_(6) - 0.1, tr + 0.2, 0.7, 3, 10.0); clock(B_(6), tr, 0.12, 1.2)
place(yawn(1.2), ti + 0.05, 0.35); place(thump(90, 0.3), hi_ + 0.1, 0.3); place(knock(200, 0.3), hi_ + 0.12, 0.2)
whoosh(tr - 0.05, 0.3, 0, 0.6)
bedf('treadmill', 0, tr - 0.1, cl + 0.3, 0.6, 60, 3500, 10.0, 0.2)
place(motor(cl - tr + 0.3, 50, 80, 0.32), tr - 0.1, 0.35)
steps(tr, cl, 0.5, 3, 4.0, 1.6)
place(squeak(900, 0.2, -0.3), cl, 0.2); place(thump(110, 0.2), cl + 0.15, 0.3); whoosh(cl + 0.1, 0.35, 0, 0.5)
hitf('fall', 0, ps - 0.05, 0.4, 0.6, 0, 3500); hitf('impact', -1, ps, 0.4, 0.5, 0, 3000); place(thump(65, 0.5), ps, 0.4)
place(spindown(1.3, 80), cl + 0.2, 0.3)
# ---- DAY 161: a quiet clinic: room tone and clock; skin roughens (a dry creak on "rough"), red dots pop in on "tiny",
# "bleeds", "hairs", "legs"
ro = WT(7, 'rough')
whoosh(B_(7) - 0.05, 0.25, 1, 0.6)
room(B_(7) - 0.1, B_(8) + 0.3, 1.1, 4, 40.0); voices(B_(7), B_(8) + 0.3, 0.4, 60.0, 2); clock(B_(7) + 0.3, B_(8), 0.1)
clock(B_(7) - 0.12, B_(7) + 0.3, 0.2, 0.13, (2600, 2600))
bedf('creak', -2, ro, ro + 0.8, 0.5, 200, 3000, 0.0, 0.1)
for j, w_ in enumerate(('tiny', 'bleeds', 'hairs', 'legs')):
    w0 = WT(7, w_); place(pop(700 + 120 * j, 0.08), w0 + 0.05, 0.18); place(pop(820 + 100 * j, 0.07), w0 + 0.2, 0.14)
# ---- MONTH 6: the theatre, a scalpel snick on "cut"; NEAR-SILENCE from "ten" to "hasn't": faint room tone, a slow
# clock, a heartbeat; a low thud on "hasn't"
c8, tn8, hs = WT(8, 'cut'), WT(8, 'ten'), WT(8, "hasn't")
theatre(B_(8) - 0.1, tn8 + 0.15, 1.0, 70.0); clock(B_(8) - 0.12, B_(8) + 0.3, 0.25, 0.11, (2700, 2700))
hitf('metal', -1, WT(8, 'they'), 0.25, 0.4, 300, 4500); place(snick(), c8 + 0.05, 0.45)
room(tn8, hs + 0.2, 0.25, 1, 90.0); clock(tn8 + 0.1, hs, 0.08, 1.0); heartbeat(tn8 + 0.1, hs + 0.1, 0.22)
place(thump(50, 0.6), hs, 0.4)
theatre(hs + 0.1, B_(9) + 0.3, 0.6, 95.0)
# ---- MYSTERY: a quiet room with a mirror: room tone, a slow clock; a "?" pop on "closing"
whoosh(B_(9) - 0.05, 0.25, 0, 0.6)
room(B_(9) - 0.1, B_(10) + 0.3, 1.0, 5, 50.0); clock(B_(9), B_(10), 0.12, 1.0)
place(knock(260, 0.15), WT(9, 'why'), 0.12); place(pop(500, 0.12), WT(9, 'closing') + 0.2, 0.25); place(pop(750, 0.1), WT(9, 'closing') + 0.32, 0.2)
# ---- EXPLAINER: inside the body: a soft heartbeat and gentle bubbles; fibres stretch across the gap on "glues" and
# zip it shut on "shut"; a boing on "collagen"; the cell factory's conveyor clanks along from "and" and winds down from
# "can't" to a stop on "without", a sad floppy fibre "bwomp" on "vitamin"
ys, gl, sh, cg, an, cn, wo10, vt = (WT(10, 'see'), WT(10, 'glues'), WT(10, 'shut'), WT(10, 'collagen'), WT(10, 'and'), WT(10, "can't"),
    WT(10, 'without'), WT(10, 'vitamin'))
whoosh(B_(10) - 0.05, 0.35, 0, 0.8)
heartbeat(B_(10), B_(11), 0.18, 70); bedf('bubbles', 1, B_(10) - 0.1, B_(11) + 0.3, 0.4, 100, 2500, 5.0, 0.5)
room(B_(10) - 0.1, B_(11) + 0.3, 0.45, 0, 120.0)
place(stretch(max(0.2, sh - gl + 0.1)), gl, 0.3); place(squeak(1200, 0.18, 0.5), sh, 0.2); place(knock(300, 0.15), sh + 0.15, 0.2)
place(boing(200), cg, 0.4); place(boing(260), cg + 0.3, 0.25)
place(conveyor(max(0.3, cn - an + 0.1)), an - 0.1, 0.35); place(conveyor(max(0.3, wo10 - cn + 0.4), 1.0), cn, 0.35)
hitf('powerdown', -1, cn + 0.05, 0.25, 0.9, 60, 3500)
place(clang(180, 0.6), wo10, 0.2)
t = np.arange(int(0.5 * SR)) / SR; place(np.sin(2 * np.pi * np.cumsum(220 - 140 * t / 0.5) / SR) * np.exp(-t / 0.25), vt, 0.25)   # bwomp
# ---- ANALOGY: a building site: birds, a distant street; brick clacks on "building", "brick", "wall", "bricks", "there";
# the wall wobbles (creak) on "nothing" and tumbles on "holds": a cascade of bricks, thuds and a crash
bu, nt, ho = WT(11, 'building'), WT(11, 'nothing'), WT(11, 'holds')
whoosh(B_(11) - 0.05, 0.3, 1, 0.6)
bedf('birds', 1, B_(11) - 0.1, B_(12) + 0.3, 0.7, 700, 4500, 30.0, 0.4); bedf('street', 1, B_(11) - 0.1, B_(12) + 0.3, 0.5, 100, 3000, 40.0, 0.4)
for j, w_ in enumerate(('building', 'brick', 'wall', 'mortar', 'bricks', 'there')):
    w0 = WT(11, w_); place(brick(620, j), w0 + 0.05, 0.35); place(brick(560, j + 10), w0 + 0.2, 0.22)
bedf('creak', -3, nt - 0.1, ho + 0.1, 0.5, 150, 3000, 0.0, 0.1)
rng = np.random.default_rng(11)
for j in range(10): place(brick(rng.uniform(450, 700), 30 + j), ho + 0.08 + j * 0.06 + rng.uniform(0, 0.03), 0.35 - 0.02 * j)
for j in range(4): place(thump(80 + 10 * j, 0.35), ho + 0.15 + 0.12 * j, 0.3)
hitf('crash', -1, ho + 0.1, 0.25, 0.7, 80, 4000); hitf('impact', -2, ho + 0.15, 0.3, 0.5, 0, 3000)
# ---- FIX (DAY 192): the ward: room tone, a clock, a nurse's footsteps; the IV bottle clinks on the stand on "drip",
# drip plinks through the beat; a warm double ding on "normally"
dp, hl, nm = WT(12, 'drip'), WT(12, 'healing'), WT(12, 'normally')
whoosh(B_(12) - 0.05, 0.3, 0, 0.7)
corridor(B_(12) - 0.1, B_(13) + 0.3, 0.8, 130.0); clock(B_(12) - 0.12, B_(12) + 0.3, 0.25, 0.13, (2600, 2600))
place(clink(1500, 0.5), dp - 0.1, 0.25)
t = dp + 0.1; j = 0
while t < B_(13) - 0.1: place(plink(880 + 60 * (j % 3)), t, 0.3); t += 0.45; j += 1
whoosh(WT(12, 'ten'), 0.25, 2, 0.6)
place(ding(1568, 0.4), nm + 0.1, 0.22); place(ding(2093, 0.4), nm + 0.3, 0.2)
# ---- PAYOFF: the cafeteria in golden afternoon light: clatter, chatter, the radio; juice poured on "orange", two glasses
# CLINK on "right", a satisfied slurp on "along"
oj, rg, al = WT(13, 'orange'), WT(13, 'right'), WT(13, 'along')
whoosh(B_(13) - 0.05, 0.3, 1, 0.7)
cafe(B_(13) - 0.1, D_ + 0.3, 1.0, 50.0)
hitf('pour', -1, oj - 0.3, 0.3, 0.8, 100, 4000)
place(clink(2350, 1.0), rg, 0.55); place(clink(2480, 1.0), rg + 0.03, 0.4)
hitf('gulp', -1, al + 0.25, 0.3, 0.5, 80, 4000)
# ---- CTA: the cafeteria carries on; an orange and a chocolate bar weighed like scales: a pop up on "genius", a pop
# down on "reckless", a little knock on "comments"
ge, rk, cm = WT(14, 'genius'), WT(14, 'reckless'), WT(14, 'comments')
place(pop(600, 0.12), ge + 0.05, 0.2); t = np.arange(int(0.15 * SR)) / SR
place(np.sin(2 * np.pi * np.cumsum(700 - 350 * t / 0.15) / SR) * np.sin(np.pi * t / 0.15), rk + 0.05, 0.2)
place(knock(240, 0.2), cm + 0.1, 0.2); place(thump(110, 0.2), cm + 0.1, 0.15)
# ---- mouth.json: per-frame voice level for each speaker that has a moving mouth (narrator only here: no speakers)
FPS = 30; nfr = int(D_ * FPS) + 2; v = pad(voice); spk = {}
for b_ in B:
    for w in b_['words']:
        sp_ = w.get('speaker') or 'narrator'
        if sp_ == 'narrator': continue
        arr = spk.setdefault(sp_, np.zeros(nfr))
        for fr_ in range(int(w['s'] * FPS), min(nfr, int(w['e'] * FPS) + 1)):
            a0, a1 = int(fr_ / FPS * SR), int((fr_ + 1) / FPS * SR); arr[fr_] = float(np.sqrt(np.mean(v[a0:a1] ** 2))) if a1 > a0 else 0
mouth = {'fps': FPS, 'speakers': {}}
for sp_, arr in spk.items():
    ref = np.percentile(arr[arr > 0], 95) if (arr > 0).any() else 1
    mouth['speakers'][sp_] = [round(float(min(1, x / ref)), 3) for x in arr]
json.dump(mouth, open(f'{here}/mouth.json', 'w'))
# ---- level and mix
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
venv = lp(np.abs(pad(voice)), 2400); duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
sfx = 0.24 * np.tanh(fx[:N] * 0.15 / 0.24)   # george 29 Nov: effects a little under the narration
mix = pad(voice) + pad(m) * 0.042 * duck + sfx
end = int(D_ * SR); k = int(0.12 * SR); mix[end - k:end] *= np.linspace(1, 0, k); mix[end:] = 0   # the video ends 0.3 s after the last word
# a zero-latency peak limiter (on the few transient peaks, mostly voice plosives and hits) so loudnorm reaches -14 LUFS under -1.5 dBTP
def tpk(x, k=4):   # per-sample true-peak magnitude (4x band-limited upsampling), so inter-sample overs get limited too
    X = np.fft.rfft(x); Y = np.zeros(len(x) * k // 2 + 1, complex); Y[:len(X)] = X
    return np.abs(np.fft.irfft(Y, len(x) * k) * k).reshape(-1, k).max(1)
ab = tpk(mix); thr = 0.27 * ab.max(); W = int(0.004 * SR)
pk_ = np.lib.stride_tricks.sliding_window_view(np.pad(ab, (W, W), mode='edge'), 2 * W + 1).max(1)[:len(mix)]   # look 4 ms both ways
gl_ = np.minimum(1, thr / (pk_ + 1e-9)); gl_ = np.minimum(gl_, np.convolve(gl_, np.ones(W) / W, 'same')); mix *= gl_
g = 1 / (tpk(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('effects RMS per beat (dB):', ' '.join(f'{i}:{db(sfx[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
if FELLBACK: print('fallbacks:', ', '.join(sorted(FELLBACK)))
if MISSING: print('WARNING: no recordings in', ', '.join(sorted(MISSING)), f'under {lib.root}: those cues were skipped (does EP/assets.txt fetch sfx-v1?)')
