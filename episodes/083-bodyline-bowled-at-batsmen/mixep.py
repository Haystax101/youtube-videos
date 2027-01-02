"""Voice + recorded CC0 sound design for "Bodyline: The Cricket Team That Bowled At The Batsmen" (083, the 1932-33 Ashes in Australia:
the hook (a short ball thuds into Bradman's chest), England walk out and Bradman scores runs like nobody, the committee-room plan with Jardine
and Larwood, the short ball and the leg trap, Woodfull hit over the heart in Adelaide (Jardine's line), the near riot and the manager at
the gate (Woodfull's line), Oldfield hit on the head, the furious telegram (the official's line) and the two governments on the phone,
the rule book (nothing said aim at the stumps), the tennis analogy, England win 4-1, Bradman's average falls, the new law's UNFAIR stamp).
NO MUSIC (RULEBOOK section 7): voice and sound effects only, a place bed under every beat and recorded effects on every action.
Body hits are kept cartoon: a dull thud, a male grunt, the crowd's gasp; never a crack. Shared helpers are kept from 047-081's mixep.py.
Extra CC0 Freesound previews come from SFX_EXTRA (colon-separated roots, missing ones skipped; sources.txt in each). Banned ids
(pipeline/sfxlib.py: 160423, 691975, 178525, 400589) never load. Cues name their recording by Freesound id (F(folder, 'ID')).
Levels as 081: effects 0.24*tanh(fx*0.15/0.24) under the narration, beds x0.55, CUE scales all cues, per-beat trims, a word duck; the
effects dip under the three character lines. The music stem (score.py writes silence) is not mixed.
mouth.json is kept when it exists (MOUTH_WRITE=1 rewrites it). Prints the cue list and the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav (+ mouth.json only if missing)"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=81, root=(os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx')).rstrip('/'))
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def _w(s): return s.replace('’', "'").replace('-', '').strip('.,!?:;"“”').lower()
def WT(bi, word, n=1, end=False):
    ws = B[bi]['words']
    for exact in (True, False):
        c = 0
        for w in ws:
            x = _w(w['w'])
            if x == word.lower() or (not exact and len(word) >= 4 and x.startswith(word.lower()[:5])):
                c += 1
                if c == n: return w['e'] if end else w['s']
    print(f'mixep: WARNING word {word!r} (n={n}) not in beat {bi}; using the beat start', file=sys.stderr)
    return ws[0]['s']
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
voice = deess(voice, share=0.3, depth=0.6) * 10 ** ((-22.0 - vlevel(voice)) / 20)   # a firmer de-ess (as 036)
def dehiss(x, lo=4800.0, W=None):   # 058: a long sibilant run ("tunnels, scientists") reads as static to tools/hiss_scan.py
    # (>= 4 windows of 0.25 s with a flat 5-12 kHz band): find such runs (3+ windows) and dip the 4.8 kHz+ band there, smoothly
    W = W or int(0.25 * SR); f = np.fft.rfftfreq(W, 1 / SR); hi = (f > 5000) & (f < 12000); fl = []
    for i in range(0, len(x) - W, W):
        X = np.abs(np.fft.rfft(x[i:i + W] * np.hanning(W))) + 1e-12; P = X ** 2
        fl.append(np.sqrt(np.mean(x[i:i + W] ** 2)) > 3e-4 and P[hi].sum() / P.sum() > 0.025 and np.exp(np.mean(np.log(X[hi]))) / np.mean(X[hi]) > 0.42)
    g = np.ones(len(x)); j = 0; nrun = 0
    while j < len(fl):
        k = j
        while k < len(fl) and fl[k]: k += 1
        if k - j >= 3: g[max(0, j * W - W // 2):min(len(x), k * W + W // 2)] = 0.3; nrun += 1
        j = max(k, j + 1)
    if nrun:
        k = int(0.06 * SR); g = np.convolve(g, np.ones(k) / k, 'same'); X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
        hb = np.fft.irfft(X * np.clip((fr - lo * 0.8) / (lo * 0.2), 0, 1), len(x)); x = (x - hb) + hb * g
        print('dehiss: dipped the sibilant band in', nrun, 'run(s)')
    return x
voice = dehiss(voice)
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
DUCK = 0.38   # 081: how far the effects dip under the narrator's words (0.38 = -4.2 dB)
CUE = 1.85  # all cue gains (081: 1.85 with the per-beat trims and the word duck (DUCK) for ~9.5 LU voice over effects (QA-style) on this Jett take; 074: 1.45 with the per-beat trims for ~8.5 LU voice over effects on this Jett take; 073: 1.6 with the per-beat trims for ~8.5 LU voice over effects on this Jett take; 072: 1.5 with the per-beat trims for ~8.5 LU voice over effects on this Jett take; 071: 1.12 with the per-beat trims for ~8.5 LU voice over effects on this Jett take; 069: 1.5 for ~8.5 LU voice over effects (QA-style) on the louder Jett take (1.05 on Michael); 065: 0.92 tuned for ~8.5 LU voice over effects; 061: 0.86 for ~9 LU on the Chatterbox take); tools/qa.py wants the voice >= 8 LU over music + effects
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
XL = [Sfx(SR, seed=56 + j, root=r.rstrip('/')) for j, r in enumerate(os.environ.get('SFX_EXTRA', '/tmp/sfx081:/tmp/sfx079:/tmp/sfx078:/tmp/sfx077:/tmp/sfx076:/tmp/sfx075:/tmp/sfx074:/tmp/sfx073:/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047').split(':')) if r and os.path.isdir(r)]
def ranked(folder):   # the folder's files, longest first (the same rule picks alike on any machine's library)
    if folder not in _rank:
        fs = [f for l in [lib] + XL for f in l.files(folder)]   # 065: pooled across the library and every extra root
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
            if isinstance(which, str):   # 059: a recording named by its Freesound id (the file name's first field)
                hit = [f for f in fs if os.path.basename(f).split('_')[0].split('-')[0] == which]
                if not hit: continue
                f = hit[0]
            else: f = fs[which % len(fs)]
            return next(l for l in [lib] + XL if f.startswith(l.root + '/')).load(f)
    MISSING.add(f'{folder}:{which}' if isinstance(which, str) else folder); return None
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
    place(norm(band(x, lo, hi)), a, g * 0.55)
def tbed(x, a, g):   # a tone-built bed, at bed level
    if x is not None and len(x): place(norm(x), a, g * 0.55)
def hitf(folder, which, at, g, dur=0.6, lo=0, hi=4500, nth=0, r=1.0, pre=0.04):   # a recorded hit, band-limited
    x = pk(folder, which, dur * r, pre, nth)
    if x is None: return
    if r != 1.0: x = rate(x, r)
    place(band(x, lo, hi), at - pre, g)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (0.3 s after the last word)
B_ = lambda i: B[i]['start']
E__ = lambda i: B[i]["words"][-1]["e"]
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
def squeak(f0=1650.0, dur=0.14, up=0.25):   # a trolley wheel / grease pencil squeak: a sine glide with fast vibrato
    t = _t(dur); fr = f0 * (1 + up * t / dur + 0.03 * np.sin(2 * np.pi * 38 * t)); ph = np.cumsum(fr) / SR
    return (np.sin(2 * np.pi * ph) + 0.3 * np.sin(4 * np.pi * ph)) * np.sin(np.pi * t / dur) ** 0.5
def clang(f=310.0, dur=1.0): return modal([f, f * 2.39, f * 3.9, f * 5.9, f * 7.9], [0.4, 0.25, 0.15, 0.1, 0.06], [1, 0.7, 0.5, 0.3, 0.2], dur)
def clink(f=1900.0, dur=0.8): return modal([f, f * 1.63, f * 2.27, f * 2.79], [0.35, 0.22, 0.12, 0.08], [1, 0.55, 0.35, 0.2], dur, False)
def crackle(dur=0.3, n_=14, lo=900, hi=4200, seed=5, dk=0.004):   # dry crackle (a cracker crunch, an egg shell): sparse tiny pings
    rng = np.random.default_rng(seed); y = np.zeros(int(dur * SR))
    for _ in range(n_):
        s = int(rng.uniform(0, 0.8) * dur * SR); p = modal(list(rng.uniform(lo, hi, 3)), [dk, dk * 0.7, dk * 0.5], [1, 0.6, 0.4], 0.03, False)
        e = min(len(y), s + len(p)); y[s:e] += p[: e - s] * rng.uniform(0.4, 1.0)
    return y
def heartbeat(a, b, g, bpm=64.0):   # lub-dub
    t = a; per = 60 / bpm
    while t < b - 0.2: place(thump(55, 0.25), t, g); place(thump(48, 0.22), t + 0.22, g * 0.7); t += per
from sf2 import reverb
def laugh(dur=1.2, n_=4, seed=9, f0s=(140, 300)):   # guests laughing: voiced "ha" syllables, a few voices, pitch falling
    rng = np.random.default_rng(seed); y = np.zeros(int(dur * SR))
    for v in range(n_):
        t0 = rng.uniform(0, 0.15); per = rng.uniform(0.15, 0.2); f0 = rng.uniform(*f0s); k = 0
        while t0 < dur - 0.12:
            s = voiced(0.13, (f0 * (1 - 0.04 * k), f0 * (1 - 0.04 * k) + 1), seed + 31 * v + k, 1, ((750, 200), (1250, 250)), 0.1, 0.25, 0.6)
            a = int(t0 * SR); e = min(len(y), a + len(s)); y[a:e] += s[: e - a] * (1 - 0.6 * t0 / dur); t0 += per; k += 1
    return y
def whoosh(at, g, which=-1, dur=0.7, hi=4500, nth=0): hitf('whoosh', which, at - 0.08, g, dur, 0, hi, nth)
def splash(at, g, which=1, dur=0.8, nth=0, r=1.0): hitf('splash', which, at, g, dur, 80, 4500, nth, r)
def steps(a, b, g, which=0, start=3.0, r=1.0, folder='footsteps_hard'):
    if b <= a: return
    x = sl(folder, which, start, (b - a) * r + 0.1, 0.1, 0.3)
    if x is not None: place(fade(band(rate(x, r) if r != 1 else x, 80, 4000)[: int((b - a) * SR)], 0.1, 0.3), a, g)
def claps(at, dur, g, seed=6, n_=24):   # a crowd's scattered applause: many short palm "pats" (tonal knocks)
    rng = np.random.default_rng(seed)
    for _ in range(n_): place(knock(rng.uniform(700, 1300), 0.05), at + rng.uniform(0, dur), g * rng.uniform(0.3, 0.7))
def rustle(at, g, dur=0.6, which=1, nth=0):   # leaves / a hoodie rustling: a recorded cloth-and-leaf slice, band-limited
    hitf('sheets', which, at, g, dur, 200, 4000, nth, pre=0.05)
def env_(t, a, b, f=0.4): return float(np.clip(min((t - a) / f, (b - t) / f, 1), 0, 1))
def cheer(at, g, which=0, dur=2.0, nth=0): hitf('cheer', which, at, g, dur, 150, 3500, nth, pre=0.15)
def hey(at, g, seed=3, f0=(150, 190)):   # a rescuer calling "hey!": one voiced syllable, pitch up then down
    place(voiced(0.28, f0, seed, 1, ((600, 160), (1700, 300)), glide=0.3, fall=0.3, decay=0.6), at, g)
def bubbles(at, g, n_=5, seed=4, lo=500, hi=900):   # rising bubble pops
    rng = np.random.default_rng(seed)
    for j in range(n_): place(pop(rng.uniform(lo, hi), 0.08), at + j * rng.uniform(0.07, 0.12), g * rng.uniform(0.6, 1.0))
def wince(at, g): place(voiced(0.35, (250, 280), 21, 1, ((650, 160), (1200, 250)), glide=0.35, fall=0.4, decay=0.5), at, g)
def drone_(a, b, g, f0=55.0, nh=12, wob=0.3, lo=30, hi=1200, ramp=None):   # a machine drone: a harmonic stack, slow wobble
    if b - a < 0.2: return
    t = _t(b - a); f = f0 * (1 + 0.006 * np.sin(2 * np.pi * wob * t)) * (1 if ramp is None else 1 + ramp * t / (b - a)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) / h for h in range(1, nh + 1)); place(fade(norm(band(y, lo, hi)), 0.4, 0.4), a, g)
def crickets(a, b, g, seed=31):   # crickets: trains of short tonal chirps around 4 kHz, a few insects out of step
    rng = np.random.default_rng(seed)
    for v in range(3):
        f = rng.uniform(3800, 4300); per = rng.uniform(0.45, 0.7); t = a + rng.uniform(0, per)
        while t < b - 0.1:
            e = env_(t, a, b, 0.4)
            for p in range(3): tt = _t(0.018); place(np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / 0.018), t + p * 0.03, 0.12 * g * e)
            t += per * rng.uniform(0.9, 1.1)
def sting(at, g):   # the light warm sting: a soft bell chord (D major add 6), shimmering out
    for j, f in enumerate((587.3, 740.0, 880.0, 1174.7)): place(ding(f, 0.3, 1.6), at + j * 0.06, g * (0.5 if j < 3 else 0.35))
# ---- the signature motifs
def crack(at, g, cheer_=0.0, seed=1):   # the BAT CRACK: a hard ash-wood crack (bright wood modes, a tonal click, a low body
    # thump) layered on a recorded sharp hit and a recorded timber crack, a crowd roar after it if cheer_
    place(modal([1180, 1720, 2490, 3310], [0.035, 0.024, 0.016, 0.01], [1, 0.7, 0.45, 0.25], 0.35), at, 0.75 * g)
    place(thump(115, 0.14), at, 0.5 * g); hitf('impact', -1, at, 0.55 * g, 0.25, 120, 4500, pre=0.01)
    hitf('crash', 1, at, 0.3 * g, 0.18, 300, 4500, pre=0.01)
    if cheer_: cheer(at + 0.15, cheer_, seed % 3, 2.2)
def glove(at, g, seed=0):   # the GLOVE POP: a ball smacking into a leather mitt: a low tight pop, leather modes, a soft slap
    rng = np.random.default_rng(seed + 70); f = rng.uniform(0.93, 1.07)
    place(thump(150 * f, 0.1), at, 0.9 * g); place(modal([430 * f, 780 * f, 1150 * f], [0.018, 0.011, 0.007], [1, 0.5, 0.3], 0.12), at, 0.6 * g)
    hitf('impact', -1, at, 0.4 * g, 0.12, 80, 2500, r=0.75, pre=0.005)
def blorp(f0=260.0, f1=110.0, dur=0.22):   # a wet bloop: a falling harmonic glide (the squelch's tonal body)
    t = _t(dur); fr = f0 + (f1 - f0) * (t / dur) ** 0.6; ph = np.cumsum(fr) / SR
    return sum(np.sin(2 * np.pi * h * ph) / h ** 1.2 for h in range(1, 6)) * np.sin(np.pi * t / dur) ** 0.7 / 2
def squelch(at, g, size=1.0, seed=0):   # the MUD SQUELCH (the escalating signature): a recorded slime / squelch slice,
    # a tonal wet bloop under it and a couple of tiny bubble pops; size grows it (longer, lower, wetter)
    rng = np.random.default_rng(seed + 90)
def gasp(at, g, n_=7, seed=5):   # a hushed crowd gasp: many voices on an "oh", rising then falling away
    place(voiced(0.9, (130, 330), seed, n_, ((650, 200), (1050, 260)), glide=0.12, fall=0.25, decay=0.5) / n_, at, g)
def grumble(at, g, seed=13):   # an umpire grumbling: two low voiced "mmrh" syllables
    place(voiced(0.45, (105, 120), seed, 1, ((450, 150), (900, 260)), glide=0.08, fall=0.25, decay=0.6), at, g)
    place(voiced(0.6, (95, 110), seed + 1, 1, ((500, 150), (850, 260)), glide=0.05, fall=0.35, decay=0.6), at + 0.45, 0.9 * g)
def yuck(at, g): place(voiced(0.5, (160, 180), 17, 1, ((550, 180), (1500, 300)), glide=-0.1, fall=0.25, decay=0.55), at, g)

_SF2 = []
def _sf():
    if not _SF2:
        from sf2 import SoundFont; _SF2.append(SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR))
    return _SF2[0]
def organ_phr(at, keys, st, g, prog=16, hold=1.1, rev=0.35):   # an arena organ phrase (soundfont drawbar organ), distant
    y = np.zeros(int((len(keys) * st + 2.5) * SR))
    for j, k in enumerate(keys):
        if k: x = _sf().note(prog, k, 105, st * hold); s = int(j * st * SR); e = min(len(y), s + len(x)); y[s:e] += x[: e - s]
    y = reverb(y, SR, 1.8, rev); place(fade(norm(band(y, 150, 3500)), 0.005, 0.5), at, g * 0.4)
def charge(at, g): organ_phr(at, [69, 74, 78, 81, 0, 78, 81, 81], 0.14, g, hold=1.0)        # the rink organ's "charge!" (in D)
def organ_noodle(a, b, g, seed=0):   # little D-minor organ runs between whistles, far off under the stands
    rng = np.random.default_rng(seed + 80); st = 0.16
    phr = ([62, 65, 69, 74, 0, 69, 65], [74, 73, 74, 77, 74, 69], [57, 62, 65, 69, 65, 62], [69, 70, 69, 67, 65, 64, 62])
    t = a + 0.2
    while t < b - 1.2:
        p = phr[rng.integers(len(phr))]; organ_phr(t, [k for k in p if t + 0.1 < b - 0.3], st, g); t += st * len(p) + rng.uniform(0.8, 1.6)
def ice(which, nth, dur, r=1.0): x = pk('ice', which, dur * r, 0.02, nth); return rate(x, r) if (x is not None and r != 1.0) else x
def skate(at, g, seed=0, dur=0.32):   # one skate stroke: a recorded blade bite on the ice, band-limited (no hiss band)
    rng = np.random.default_rng(seed + 400); x = ice(0, seed % 9, dur, rng.uniform(0.9, 1.1))
    if x is not None: place(fade(band(x, 250, 4500), 0.03, dur / 2), at, g)
def skates(a, b, g, per=0.42, seed=0):   # a skater gliding: alternating strokes
    t = a; j = 0; rng = np.random.default_rng(seed + 410)
    while t < b - 0.15: skate(t, g * rng.uniform(0.7, 1.0), seed + j); t += per * rng.uniform(0.9, 1.15); j += 1
def stop(at, g, seed=0):   # a hockey stop with ice spray: a longer, harder blade scrape (and a small tonal chatter)
    x = ice(0, 3 + seed % 5, 0.55, 0.85)
    if x is not None: place(fade(band(x, 200, 4500), 0.01, 0.25), at, g)
    skate(at + 0.05, 0.6 * g, seed + 20, 0.25)
def whp(at, g, dur=0.45, which=-1, nth=0): hitf('whoosh', which, at - 0.05, g, dur, 150, 4500, nth)   # the puck's whoosh
def slap(at, g, seed=0):   # the SLAP SHOT (signature): the stick blade slapping the ice and the puck: a hard wood-and-rubber
    # clack (bright modes, a tonal click), a low body thump, a recorded sharp hit, a skate bite under it, the puck's whoosh
    rng = np.random.default_rng(seed + 500); f = rng.uniform(0.95, 1.05)
    place(modal([1450 * f, 2150 * f, 2900 * f, 3700 * f], [0.03, 0.02, 0.013, 0.008], [1, 0.65, 0.4, 0.22], 0.3), at, 0.8 * g)
    place(thump(130 * f, 0.12), at, 0.55 * g); hitf('impact', -1, at, 0.55 * g, 0.22, 120, 4500, pre=0.01)
    skate(at - 0.04, 0.5 * g, seed + 30, 0.2); whp(at + 0.06, 0.5 * g, 0.45, -1 - seed % 2)
def save(at, g, seed=0):   # the GLOVE SAVE (signature): the puck smacking leather: a tight low pop, leather modes, a slap
    rng = np.random.default_rng(seed + 70); f = rng.uniform(0.9, 1.08)
    place(thump(135 * f, 0.11), at, 0.9 * g); place(modal([380 * f, 690 * f, 1040 * f], [0.02, 0.012, 0.008], [1, 0.5, 0.3], 0.12), at, 0.6 * g)
    hitf('impact', -1, at, 0.4 * g, 0.12, 80, 2500, r=0.75, pre=0.005)
def padhit(at, g, seed=0):   # the puck thudding off the big leather leg pads: a duller, deeper thud
    rng = np.random.default_rng(seed + 75); f = rng.uniform(0.9, 1.1)
    place(thump(95 * f, 0.16), at, 0.9 * g); place(modal([260 * f, 470 * f, 720 * f], [0.03, 0.018, 0.01], [1, 0.45, 0.25], 0.16), at, 0.5 * g)
    hitf('impact', -2, at, 0.3 * g, 0.15, 60, 2200, pre=0.005)
def boards(at, g, seed=0):   # the puck banging the wooden boards: a booming panel thud and a rattle
    rng = np.random.default_rng(seed + 80); f = rng.uniform(0.9, 1.1)
    place(thump(78 * f, 0.35), at, 0.9 * g); place(modal([170 * f, 390 * f, 640 * f, 980 * f], [0.09, 0.05, 0.03, 0.02], [1, 0.6, 0.4, 0.2], 0.4), at, 0.5 * g)
    hitf('impact', 2, at, 0.35 * g, 0.3, 60, 3000, pre=0.01)
def tap(at, g, f=1050.0): place(modal([f, f * 1.9, f * 2.7], [0.012, 0.008, 0.005], [1, 0.5, 0.3], 0.06), at, g)   # stick on ice / puck
def sticktaps(at, g, n_=10, dur=1.2, seed=0):   # teammates banging their sticks on the ice (hockey's applause)
    rng = np.random.default_rng(seed + 90)
    for _ in range(n_): tap(at + rng.uniform(0, dur), g * rng.uniform(0.4, 0.9), rng.uniform(700, 1100)); place(thump(rng.uniform(120, 160), 0.05), at + rng.uniform(0, dur), 0.2 * g)
def whistle(at, g, dur=0.55, f0=2750.0, seed=0):   # the referee's pea whistle: a bright tone trilled by the pea (FM + AM)
    t = _t(dur); rng = np.random.default_rng(seed + 95); tr = rng.uniform(24, 30)
    fr = f0 * (1 + 0.035 * np.sin(2 * np.pi * tr * t)) * (1 + 0.02 * np.clip(t / 0.05, 0, 1)); ph = np.cumsum(fr) / SR
    y = (np.sin(2 * np.pi * ph) + 0.12 * np.sin(4 * np.pi * ph)) * (0.65 + 0.35 * np.sin(2 * np.pi * tr * t + 1))
    y *= np.clip(t / 0.012, 0, 1) * np.clip((dur - t) / 0.04, 0, 1); place(reverb(y, SR, 1.2, 0.25)[: len(y) + SR // 2], at, g * 0.5)
def buzzer(at, g, dur=0.9, f0=150.0):   # the arena's end-of-game buzzer, soft: a reedy harmonic tone, slightly beating
    t = _t(dur); y = sum((np.sin(2 * np.pi * h * f0 * t) + 0.5 * np.sin(2 * np.pi * h * f0 * 1.006 * t)) / h ** 0.9 for h in range(1, 18))
    y *= np.clip(t / 0.03, 0, 1) * np.clip((dur - t) / 0.08, 0, 1); place(reverb(band(norm(y, 0.25), 100, 3200), SR, 1.5, 0.3)[: len(y) + SR], at, g)
def roar(at, g, which=0, dur=2.4, nth=0): hitf('cheer', which, at, g, dur, 150, 3500, nth, pre=0.15)   # the crowd erupting
def groan(at, g, seed=7):   # a home crowd's falling "ohhh": many low voices on an "oh", pitch sinking
    place(voiced(1.3, (110, 220), seed, 8, ((520, 180), (900, 240)), glide=0.05, fall=0.35, decay=0.6) / 8, at, g)
def laughs(at, g, seed=9): place(laugh(1.1, 4, seed, (130, 260)), at, g)
def bawk(at, g):   # a teammate's chicken "bawk!" (the 'scared' joke): a squawky high voiced glide, twice
    for j, f in enumerate(((430, 470), (500, 540))): place(voiced(0.16, f, 40 + j, 1, ((900, 250), (1900, 400)), glide=0.4, fall=0.5, decay=0.5), at + j * 0.2, g)
def maskknock(at, g):   # the pale fibreglass mask handled: a hollow shell knock and the strap's snap
    place(modal([560, 1320, 2380], [0.03, 0.018, 0.01], [1, 0.5, 0.25], 0.15), at, 0.7 * g); place(pop(900, 0.05), at + 0.1, 0.3 * g)
def door(at, g, slam=False):   # the dressing-room door: the latch, a short creak, the wooden door closing (heavier if slam)
    place(tick(1800.0), at, 0.4 * g); place(knock(1100, 0.05), at, 0.3 * g); hitf('creak', -1, at + 0.05, 0.25 * g, 0.4, 200, 3500)
    place(thump(70 if slam else 95, 0.3), at + 0.45, (0.9 if slam else 0.5) * g); place(knock(210, 0.2), at + 0.45, (0.6 if slam else 0.3) * g)
def locker(at, g): place(clang(290, 0.7), at, 0.35 * g); place(clang(455, 0.5), at + 0.01, 0.2 * g); place(thump(85, 0.25), at, 0.6 * g)
def flips(at, g, n_=2, per=0.09): [place(tick(2100.0 - 150 * (j % 2)), at + j * per, 0.4 * g) or place(knock(900, 0.03), at + j * per, 0.2 * g) for j in range(n_)]
def sigh(at, g): place(voiced(0.7, (95, 105), 31, 1, ((480, 150), (850, 250)), glide=-0.05, fall=0.3, decay=0.55), at, g)
def slide(at, g, dur=0.45):   # a falling slide whistle (the brick on its way down): a sine glide with a little vibrato
    t = _t(dur); fr = 1500 - 950 * (t / dur) ** 0.8; ph = np.cumsum(fr * (1 + 0.01 * np.sin(2 * np.pi * 7 * t))) / SR
    place(np.sin(2 * np.pi * ph) * np.clip(t / 0.03, 0, 1) * np.clip((dur - t) / 0.03, 0, 1), at, 0.12 * g)
def brick(at, g):   # a brick thudding onto the site: a heavy low thud, a recorded impact, grit crackle, a dull clay knock
    place(thump(62, 0.5), at, 1.0 * g); place(knock(240, 0.2), at, 0.4 * g); hitf('impact', 2, at, 0.45 * g, 0.4, 50, 2500, pre=0.01)
    place(crackle(0.3, 12, 900, 3500, 3, 0.004), at + 0.02, 0.2 * g)
def hammer(a, b, g, per=0.55):   # distant hammer tinks on the building site
    t = a + 0.2; j = 0
    while t < b - 0.2: place(clink(2300 + 200 * (j % 2), 0.3), t, 0.08 * g); place(knock(800, 0.05), t, 0.12 * g); t += per * (1.6 if j % 3 == 2 else 1); j += 1
def stitch(at, g, n_=3): [place(tick(3000.0), at + j * 0.22, 0.25 * g) or place(pop(1200, 0.05), at + j * 0.22 + 0.05, 0.12 * g) for j in range(n_)]
def net(at, g): place(clang(640, 0.5), at + 0.05, 0.12 * g); place(thump(110, 0.15), at, 0.4 * g)   # the puck into the net (the pipe rings)
def arena(a, b, g=1.0, which=0, start=0.0, organ_=True, seed=0, hum=True):   # a packed 1950s rink at night: the crowd's murmur
    # and calls, a room hum, now and then skates far off, the organ under the stands
    bedf('crowd', which, a, b, 0.8 * g, 120, 3500, start, 0.4); bedf('cheer', (which + 3) % 6, a, b, 0.2 * g, 150, 3500, start + 3, 0.4)
    if hum: bedf('hum', 1, a, b, 0.25 * g, 60, 900, start, 0.4)
    if organ_: organ_noodle(a, b, 0.35 * g, seed)
    rng = np.random.default_rng(seed + 33); t = a + rng.uniform(0.5, 1.0)
    while t < b - 0.3: skate(t, 0.12 * g, seed + int(t * 7)); t += rng.uniform(0.7, 1.4)
def room(a, b, g, start=0.0):   # the dressing room under the stands: a hum, the crowd muffled through the walls, a clock
    bedf('hum', 0, a, b, 0.45 * g, 60, 1500, start, 0.3); bedf('crowd', 0, a, b, 0.5 * g, 100, 650, start + 20, 0.3)
    clock(a + 0.3, b, 0.1 * g, 1.0)
def site(a, b, g, start=0.0):   # a sunny building site: far traffic and machinery, birds, hammers
    bedf('street', 0, a, b, 0.5 * g, 100, 3000, start, 0.3); bedf('tractor', 0, a, b, 0.3 * g, 60, 2000, start, 0.3)
    bedf('birds', 1, a, b, 0.35 * g, 800, 4500, start, 0.3); hammer(a, b, g)
def modern(a, b, g, start=0.0):   # a bright modern arena: a big crowd and cheers
    bedf('crowd', 1, a, b, 0.85 * g, 120, 3500, start, 0.3); bedf('cheer', 0, a, b, 0.45 * g, 150, 3500, start + 2, 0.3)
# ======================= 047 "The most boring basketball game ever" (Pistons 19, Lakers 18, 22 Nov 1950) =======================
# NO MUSIC (george 28 Dec): effects and ambience only, so a bed runs under every beat: the 1950 Minneapolis Auditorium (crowd
# murmur that swells into BOOS, a roar at the last-second basket, long bored stretches with yawns and newspaper rustle, the big
# game clock ticking), Biasone's office (room tone, a clock, pencil, adding machine), a quiz-show studio, a bright modern arena
# (sneaker squeaks, dribbles, a big crowd). Every cue is keyed to a narrated word (WT), never seconds.
def pageflip(at, g, nth=0): hitf('paper', -1, at, 0.45 * g, 0.35, 300, 4500, nth, pre=0.03)
def scratch(at, g, dur=0.6, seed=5):   # a pen/pencil writing: dry tonal scratch strokes (crackle pings) and a paper slice under it
    for j in range(3): place(crackle(dur / 3, 14, 1400, 4000, seed + j, 0.003), at + j * dur / 3, 0.4 * g)
    hitf('paper', -2, at, 0.18 * g, dur, 500, 4000, 1)
def ball(at, g, seed=0):   # one basketball BOUNCE on the wooden court: a recorded dribble hit (if any) on a tonal rubber-and-wood thump
    rng = np.random.default_rng(seed + 600); f = rng.uniform(0.92, 1.08)
    place(thump(120 * f, 0.12), at, 0.7 * g); place(modal([260 * f, 540 * f, 910 * f], [0.03, 0.016, 0.008], [1, 0.4, 0.2], 0.12), at, 0.35 * g)
    hitf('dribble', seed % 4, at, 0.7 * g, 0.18, 60, 4000, nth=seed % 5, pre=0.01)
def dribbles(a, b, g, per=0.42, seed=0):   # a player dribbling: steady bounces
    t = a; j = 0
    while t < b - 0.1: ball(t, g, seed + j); t += per; j += 1
def sneak(at, g, seed=0):   # a SNEAKER SQUEAK on the hardwood: a recorded squeak, else a tonal rubber glide
    if ranked('squeak'): hitf('squeak', seed % 3, at, 0.55 * g, 0.3, 400, 4500, nth=seed % 4, pre=0.02)
    else: place(squeak(rng_f(seed, 1500, 2300), 0.16, 0.35), at, 0.25 * g)
def rng_f(seed, lo, hi): return float(np.random.default_rng(seed + 700).uniform(lo, hi))
def swish(at, g, seed=0):   # the ball dropping through the net: a recorded net swish (if any), a little rim tink
    hitf('swish', seed % 3, at, 0.7 * g, 0.6, 200, 4500, nth=seed % 3, pre=0.03); place(clink(1650, 0.35), at - 0.03, 0.06 * g)
def rim(at, g): place(clang(420, 0.6), at, 0.25 * g); place(thump(140, 0.12), at, 0.3 * g)   # the ball banging the iron rim
def gclock(a, b, g, per=1.0):   # the big hanging game clock: a heavy mechanical tick-tock
    t = a; j = 0
    while t < b - 0.05: place(tick(1500.0 if j % 2 else 1800.0), t, g); place(knock(600, 0.04), t, 0.5 * g); t += per; j += 1
def boo(at, g, dur=2.2, seed=0):   # a crowd BOOING: recorded boos (if any) plus many voiced low "oooo"s, pitch sagging
    if ranked('boo'): hitf('boo', seed % 3, at, 0.9 * g, dur, 120, 3500, nth=seed % 2, pre=0.1)
    place(voiced(dur, (110, 200), 50 + seed, 10, ((330, 120), (780, 220)), glide=0.04, fall=0.12, decay=0.7) / 10, at, 0.7 * g)
def yawn(at, g, seed=0): place(voiced(1.1, (150, 180), 60 + seed, 1, ((750, 220), (1150, 260)), glide=0.25, fall=0.6, decay=0.5), at, g)
def snore(at, g, n_=2, seed=0):
    for j in range(n_): place(voiced(0.8, (70, 80), 70 + seed + j, 1, ((400, 150), (800, 200)), glide=0.1, fall=0.1, decay=0.6), at + j * 1.4, g)
def rustles(at, g, n_=2, seed=0):   # newspapers opening and rustling
    for j in range(n_):
        if ranked('newspaper'): hitf('newspaper', (seed + j) % 3, at + j * 0.45, 0.6 * g, 0.5, 250, 4500, nth=j % 3, pre=0.03)
        else: pageflip(at + j * 0.45, g, j % 3)
def thrown(at, g, n_=5, dur=1.6, seed=0):   # paper cups and programmes landing on the court: little paper slaps and hollow cup knocks
    rng = np.random.default_rng(seed + 800)
    for j in range(n_):
        tt = at + rng.uniform(0, dur)
        if j % 2: place(modal([rng.uniform(700, 950), rng.uniform(1500, 1900)], [0.02, 0.01], [1, 0.4], 0.08), tt, 0.35 * g); place(knock(rng.uniform(500, 700), 0.05), tt + 0.07, 0.2 * g)
        else: hitf('paper', -1 - j % 3, tt, 0.4 * g, 0.25, 300, 4500, j % 3, pre=0.02)
def pencil(at, g, dur=0.6, seed=5):   # a pencil writing numbers: dry scratch strokes and a paper slice under it
    if ranked('pencil'): hitf('pencil', seed % 3, at, 0.6 * g, dur, 400, 4500, nth=seed % 3, pre=0.02)
    else: scratch(at, g, dur, seed)
def adding(at, g, n_=5, seed=0):   # the ADDING MACHINE: keys clacking, then the crank-pull and a little bell
    if ranked('adding'): hitf('adding', seed % 3, at, 0.7 * g, 0.9, 150, 4500, nth=seed % 3, pre=0.02); return
    for j in range(n_): place(modal([1300, 2100, 3100], [0.01, 0.006, 0.004], [1, 0.5, 0.3], 0.05), at + j * 0.11, 0.35 * g); place(knock(420, 0.04), at + j * 0.11, 0.25 * g)
    hitf('cash', -3, at + n_ * 0.11 + 0.05, 0.4 * g, 0.4, 200, 4500, pre=0.01)
def bzzt(at, g, dur=0.7):   # the quiz-show WRONG buzzer: a recorded one if any, else a harsh low square-ish tone
    if ranked('gameshow'): hitf('gameshow', 0, at, 0.8 * g, dur, 100, 4500, pre=0.02); return
    t = _t(dur); f0 = 110.0; y = sum(np.sin(2 * np.pi * h * f0 * t) / h for h in range(1, 30, 2)) + 0.6 * sum(np.sin(2 * np.pi * h * f0 * 1.03 * t) / h for h in range(1, 30, 2))
    y *= np.clip(t / 0.01, 0, 1) * np.clip((dur - t) / 0.04, 0, 1); place(band(norm(y, 0.25), 80, 3500), at, 0.8 * g)
def shotbuzz(at, g, dur=0.8):   # the SHOT-CLOCK BUZZER: a recorded arena buzzer if any, on the reedy tonal buzzer
    if ranked('buzzer'): hitf('buzzer', 0, at, 0.7 * g, dur, 100, 4500, pre=0.02)
    buzzer(at, 0.6 * g, dur, 160.0)
def flipb(at, g, n_=3):   # the hanging scoreboard's number cards flipping: tonal card ticks and a recorded flap slice
    flips(at, g, n_, 0.07); hitf('flip', 0, at, 0.3 * g, 0.07 * n_ + 0.1, 300, 4500, nth=n_, pre=0.01)
def chalk(at, g, n_=3, seed=0):   # chalk on a chalkboard: short dry tonal scrapes and taps
    for j in range(n_): place(crackle(0.22, 18, 1800, 4200, seed + j, 0.002), at + j * 0.28, 0.35 * g); place(knock(1200, 0.03), at + j * 0.28, 0.2 * g)
def train(a, b, g):   # a steam-era train pulling in: a recorded rumble (truck/street), a low chug drone, a bell
    bedf('truck', 1, a, b, 0.6 * g, 60, 1500, 12.0, 0.3); drone_(a, b, 0.15 * g, 46.0, 8, 3.0, 30, 500)
    place(ding(880, 0.4, 1.0), a + 0.3, 0.12 * g); place(ding(880, 0.4, 1.0), a + 0.9, 0.1 * g)
def arena50(a, b, g=1.0, which=0, start=0.0, busy=1.0, seed=0, hum=True):   # the 1950 Minneapolis Auditorium: a big hall of
    # ~7,000 in hats and coats: crowd murmur and calls (busy = how lively), a cheer bed rolling under it, the hall's hum
    bedf('crowd', which, a, b, 0.85 * g * busy, 120, 3500, start, 0.4); bedf('cheer', (which + 3) % 6, a, b, 0.18 * g * busy, 150, 3500, start + 3, 0.4)
    if hum: bedf('hum', 3, a, b, 0.22 * g, 60, 900, start, 0.4)
    if ranked('arena'): bedf('arena', which % 3, a, b, 0.5 * g * busy, 120, 4000, start, 0.4)
def bored(a, b, g=1.0, start=0.0, seed=0):   # the stalled hall: a low restless murmur, a shout now and then, coughs, the clock
    arena50(a, b, 0.6 * g, 2, start, 0.7, seed)
def office50(a, b, g=1.0, start=0.0):   # Biasone's office: room tone, street through the window, a wall clock
    bedf('roomtone|hum', 0, a, b, 0.5 * g, 60, 1500, start, 0.35); bedf('street', 0, a, b, 0.25 * g, 100, 1500, start, 0.35)
    clock(a + 0.3, b, 0.1 * g, 1.0)
def studio(a, b, g=1.0, start=0.0):   # a quiz-show studio: a seated audience murmuring, a soft room hum
    bedf('crowd', 3, a, b, 0.55 * g, 150, 3500, start, 0.3); bedf('hum', 1, a, b, 0.25 * g, 60, 900, start, 0.3)
def modern_arena(a, b, g=1.0, start=0.0, seed=0):   # a bright modern arena: a big lively crowd, squeaks and bounces all over
    bedf('crowd', 1, a, b, 0.85 * g, 120, 3500, start, 0.3); bedf('cheer', 0, a, b, 0.4 * g, 150, 3500, start + 2, 0.3)
    if ranked('arena'): bedf('arena', 0, a, b, 0.6 * g, 120, 4000, start + 10, 0.3)
    rng = np.random.default_rng(seed + 900); t = a + 0.3
    while t < b - 0.3: sneak(t, 0.35 * g, seed + int(t * 5)); t += rng.uniform(0.5, 1.1)

# ======================= 056 "The biggest prize Pepsi ever offered was a fighter jet" (Leonard v. PepsiCo, 1996-99) =======================
# NO MUSIC (george 28 Dec): effects and ambience only, so a bed runs under every beat: a sunny 1996 suburban school (kids, birds)
# with a Harrier-style jump jet roaring and whining over a deep hover rumble (strong in the hook, kept under the voice), a 90s
# dorm room (room tone, the TV advert murmuring with no words), investors' office, a post office, Pepsi HQ, a courtroom, a
# breakfast kitchen. Blur flights between places get a whoosh at the word where the place changes. Every cue is keyed to a word.
def jet(a, b, g=1.0, start=0.0, which=0, whine=True):   # the jump jet hovering: a recorded jet/plane roar, a tonal hover rumble
    # (a low harmonic drone, slowly wobbling) and the turbine whine (a high harmonic stack, faint)
    bedf('harrier|hover|plane', which, a, b, 1.0 * g, 40, 4500, start, 0.35)
    if b - a > 0.3: drone_(a, b, 0.5 * g, 38.0, 14, 0.7, 25, 600)
    if whine and b - a > 0.3: drone_(a, b, 0.07 * g, 1180.0, 3, 0.25, 900, 4200, ramp=0.03)
def jetpass(at, g, which=0, dur=3.0):   # a jet flying past overhead: a recorded flyby, else a plane slice swelling in and out
    if ranked('jetpass'): hitf('jetpass', which, at, g, dur, 40, 4500, pre=dur * 0.45); return
    x = sl('plane', 1, 20.0, dur, dur * 0.45, dur * 0.5)
    if x is not None: place(norm(band(x, 40, 4500), 0.3), at - dur * 0.45, g)
def school(a, b, g=1.0, start=0.0):   # a sunny 1996 school front: kids' voices (playground), birds, a light breeze, far traffic
    bedf('school|crowd', 0, a, b, 0.75 * g, 200, 4000, start, 0.4); bedf('birds', 0, a, b, 0.35 * g, 900, 4500, start + 7, 0.4)
    bedf('wind', 4, a, b, 0.18 * g, 80, 1500, start, 0.4); bedf('street', 1, a, b, 0.15 * g, 100, 1500, start, 0.4)
def tv(a, b, g=1.0, start=0.0):   # the TV advert murmuring through a small speaker: a far crowd through a narrow band (no words)
    bedf('studio|crowd', 1, a, b, 0.4 * g, 450, 2600, start, 0.3); bedf('crowd', 4, a, b, 0.25 * g, 500, 2400, start + 5, 0.3)
def dorm(a, b, g=1.0, start=0.0, tv_=1.0):   # John's 90s dorm room: room tone, a fridge hum, traffic through the window, the TV
    bedf('roomtone|hum', 0, a, b, 0.5 * g, 60, 1500, start, 0.35); bedf('hum', 2, a, b, 0.2 * g, 60, 600, start, 0.35)
    bedf('street', 0, a, b, 0.18 * g, 100, 1500, start + 30, 0.35)
    if tv_: tv(a, b, tv_ * g, start)
def office(a, b, g=1.0, start=0.0):   # a corporate office: air-con hum, far phones and keyboards, a murmur
    bedf('office|hum', 0, a, b, 0.6 * g, 60, 3500, start, 0.35); bedf('keyboard', 0, a, b, 0.18 * g, 300, 4500, start + 10, 0.35)
    bedf('crowd', 2, a, b, 0.2 * g, 200, 2500, start + 8, 0.35)
def postoffice(a, b, g=1.0, start=0.0):   # a post office: the hall's murmur and footsteps, a far stamp now and then
    bedf('postoffice|crowd', 0, a, b, 0.7 * g, 120, 4000, start, 0.35); bedf('hum', 1, a, b, 0.2 * g, 60, 900, start, 0.35)
def court(a, b, g=1.0, start=0.0, seed=0):   # a courtroom: a hushed murmur, the room's hum, now and then a paper shuffle or a cough
    bedf('courtroom|crowd', 0, a, b, 0.7 * g, 120, 3500, start, 0.35); bedf('hum', 0, a, b, 0.25 * g, 60, 900, start + 15, 0.35)
    rng = np.random.default_rng(seed + 560); t = a + rng.uniform(0.5, 1.2)
    while t < b - 0.6: hitf('paper', -1 - int(t * 3) % 3, t, 0.12 * g, 0.4, 300, 4500, int(t) % 3, pre=0.02); t += rng.uniform(1.4, 2.4)
def kitchen(a, b, g=1.0, start=0.0):   # a breakfast kitchen: room tone, birds outside, a fridge hum, a wall clock
    bedf('kitchen|roomtone|hum', 0, a, b, 0.6 * g, 60, 4000, start, 0.35); bedf('birds', 1, a, b, 0.3 * g, 900, 4500, start + 20, 0.35)
    clock(a + 0.3, b, 0.08 * g, 1.0)
def outside(a, b, g=1.0, start=0.0):   # outside the courthouse: street traffic, wind, pigeons/birds
    bedf('street', 2, a, b, 0.7 * g, 100, 3500, start, 0.35); bedf('birds', 2, a, b, 0.25 * g, 900, 4500, start + 4, 0.35)
def flight(at, g=1.0):   # a blur flight between places: a long airy whoosh, peaking at the word
    whoosh(at - 0.2, 0.55 * g, 0, 0.9, 4500); whoosh(at, 0.3 * g, -1, 0.6, 4500)
def can(at, g):   # a cola can cracking open and fizzing: a recorded can open (its loudest moment), a tonal tab ping, bubbles
    hitf('can', 0, at, 0.9 * g, 1.3, 150, 4500, pre=0.03); place(clink(2600, 0.15), at, 0.08 * g)
    if not ranked('can'): hitf('bubbles', -1, at + 0.05, 0.4 * g, 1.0, 400, 4500)
def ping(at, g, f=1568.0):   # a points PING: a bright two-note game chime (a recorded coin pickup if any)
    if ranked('coin'): hitf('coin', 0, at, 0.5 * g, 0.5, 300, 4500, pre=0.01)
    place(ding(f, 0.3, 0.6), at, 0.22 * g); place(ding(f * 1.5, 0.3, 0.6), at + 0.07, 0.2 * g)
def register(at, g, which=0):   # a cash register CHA-CHING: a recorded register (if any), else the library's cash hits, a bell
    hitf('register|cash', which, at, 0.75 * g, 1.0, 150, 4500, pre=0.05); place(ding(2093, 0.4, 0.9), at + 0.12, 0.12 * g)
def coins(at, g, n_=3): [place(clink(rng_f(j, 2300, 3100), 0.3), at + j * 0.08, 0.15 * g) for j in range(n_)]
def calc(at, g, n_=4, per=0.11, seed=0):   # calculator key beeps (a recorded calculator if any, plus the tonal beeps)
    if ranked('calculator'): hitf('calculator', seed % 3, at, 0.6 * g, per * n_ + 0.2, 300, 4500, nth=seed % 3, pre=0.01)
    for j in range(n_):
        tt = _t(0.06); place(np.sin(2 * np.pi * (2700 + 120 * ((seed + j) % 3)) * tt) * np.clip((0.06 - tt) / 0.01, 0, 1), at + j * per, 0.05 * g)
        place(knock(1500, 0.03), at + j * per, 0.12 * g)
def envslide(at, g, which=0):   # an envelope sliding across a counter / desk: a recorded envelope handling slice, papery
    hitf('envelope|paper', which, at, 0.7 * g, 0.7, 250, 4500, pre=0.05)
def stampthud(at, g):   # a rubber stamp THUD (RETURNED): a recorded stamp, a heavy low desk thud, a wooden knock
    hitf('stamp', -1, at, 0.9 * g, 0.4, 80, 4500, pre=0.01); place(thump(85, 0.3), at, 0.6 * g); place(knock(240, 0.15), at, 0.35 * g)
def exlaugh(at, g):   # the exec laughing: a recorded laugh if any, else voiced "ha" syllables
    if ranked('laugh'): hitf('laugh', 0, at, 0.8 * g, 1.3, 120, 4000, pre=0.05)
    else: place(laugh(1.1, 1, 19, (115, 135)), at, 0.8 * g)
def gavel(at, g, n_=1):   # GAVEL bangs: a recorded gavel if any, on a hard wood knock and a low bench thud
    for j in range(n_):
        t_ = at + j * 0.32
        if ranked('gavel'): hitf('gavel', j % 3, t_, 0.9 * g, 0.5, 80, 4500, nth=j % 3, pre=0.01)
        place(knock(520, 0.25), t_, 0.7 * g); place(thump(95, 0.3), t_, 0.7 * g); place(modal([1150, 1900], [0.02, 0.012], [1, 0.4], 0.1), t_, 0.3 * g)
def digits(a, b, g, f0=1800.0):   # the price ticking up: mechanical counter ticks, faster and higher as it climbs
    if ranked('counter'): bedf('counter', 0, a, b, 0.45 * g, 300, 4500, 0.0, 0.1)
    t = a; j = 0
    while t < b - 0.03:
        p = (t - a) / max(0.1, b - a); place(tick(f0 * (1 + 0.35 * p)), t, 0.35 * g); t += 0.11 - 0.07 * p; j += 1
def kids(at, g, seed=0): cheer(at, g, seed % 3, 2.0)   # the students cheering at the jet
def blow(at, g, seed=0):   # papers blowing in the downdraft
    for j in range(3): hitf('paper', -1 - (seed + j) % 3, at + j * 0.22, 0.35 * g, 0.4, 300, 4500, j % 3, pre=0.02)

# ======================= 057 "This tennis match lasted three days and broke the scoreboard" (Isner v Mahut, Wimbledon 2010) =======================
# NO MUSIC (george 28 Dec): effects and ambience only, a bed under every beat: a small outside grass court (crowd murmur, polite
# applause, summer birds by day; evening birds and wind at dusk; wind at night), the scoreboard technician's platform (electrical
# hum), a committee room, a family living room, today's big stadium. Extra CC0 Freesound previews in /tmp/sfx057 (tennis hits,
# ball bounces, effort grunts, applause, crowd oohs/roars/chant surges, stadium ambience, evening birds, tarpaulin, dice, cardboard
# boxes, fast ticking, a departure-board flap; sources.txt). Shot timing below mirrors shots_a.js / shots_b.js (the same word keys,
# fallbacks and fit() shot bounds), so every stroke, flip and flight lands on its frame.
def wtj(b, w, frac, n=1):   # the shot files' wt(): exact word (apostrophes kept), else a fraction of the beat
    c = 0
    for x in B[b]['words']:
        if ''.join(ch for ch in x['w'] if ch.isalnum() or ch in "'-").lower() == w.lower():
            c += 1
            if c == n: return x['s']
    a = B[b]['start']; z = B[b + 1]['start'] if b + 1 < len(B) else D_; return a + frac * (z - a)
def fit(bb, MIN=1.2):
    r = list(bb)
    for i in range(1, len(r) - 1): r[i] = max(r[i], r[i - 1] + MIN)
    for i in range(len(r) - 2, 0, -1): r[i] = min(r[i], r[i + 1] - MIN)
    return r
def smooth5(a, b, t): x = float(np.clip((t - a) / (b - a), 0, 1)); return x * x * x * (x * (6 * x - 15) + 10)
# ---- the tennis sounds
def thock(at, g, seed=0, far=0.0):   # a racket STRIKING the ball: a recorded tennis hit (single hits / the serves reel, by loudest
    # moment) on a tonal "pock" (hollow ball modes, a tight string ping, a small body thump); far = a wide / far-court stroke
    rng = np.random.default_rng(seed + 1000); f = rng.uniform(0.94, 1.06); src = (2, 3, 4, 0, 1)[seed % 5]
    hitf('tennis', src, at, 0.85 * g * (1 - 0.45 * far), 0.3, 150, 5200 - 2200 * far, nth=(seed // 5) % 6, pre=0.01)
    place(modal([560 * f, 1150 * f, 1900 * f], [0.012, 0.008, 0.005], [1, 0.5, 0.3], 0.08), at, 0.5 * g * (1 - 0.5 * far))
    place(modal([2500 * f, 3300 * f], [0.006, 0.004], [1, 0.5], 0.03, False), at, 0.12 * g * (1 - 0.7 * far)); place(thump(170 * f, 0.06), at, 0.3 * g)
def bnc(at, g, seed=0):   # the ball bouncing on grass: a soft recorded bounce and a low muffled thump
    hitf('bounce', seed % 2, at, 0.45 * g, 0.18, 100, 3500, nth=seed % 4, pre=0.01); place(thump(150, 0.06), at, 0.3 * g)
def grunt(at, g, seed=0):   # the player's effort grunt on a stroke (recorded, no words)
    rng = np.random.default_rng(seed + 1100); hitf('grunt', (1, 2, 0)[seed % 3], at - 0.02, 0.55 * g, 0.32, 120, 4000, nth=seed % 3, r=rng.uniform(0.93, 1.07), pre=0.02)
def stroke(at, g, seed=0, vis=True, far=0.0):   # one stroke: the thock and, if the player is in frame, his grunt
    thock(at, g, seed, far)
    if vis and far < 0.5: grunt(at, 0.8 * g, seed)
def rallyfx(t0, t1, hits, g=1.0, far=0.0, seed=0, vis_a=True, vis_b=True):   # a rally: hits [(t, 'a'|'b')], the ball's bounce at
    # 0.68 of each flight (as WB.rallyBall); only what falls inside the shot [t0, t1) is placed
    H = sorted(hits)
    for j, (th, who) in enumerate(H):
        v = vis_a if who == 'a' else vis_b
        if t0 - 0.01 <= th < t1: stroke(th, g if v else 0.55 * g, seed + j, v, far if v else max(far, 0.6))
        if j + 1 < len(H):
            tb = th + 0.68 * (H[j + 1][0] - th)
            if t0 <= tb < t1: bnc(tb, 0.8 * g * (1 - 0.4 * far), seed + j)
def applause(at, dur, g, which=1, start=0.0):   # polite applause: a slice of a recorded audience
    x = sl('applause', which, start, dur, 0.15, min(0.8, dur / 2))
    if x is not None: place(norm(band(x, 150, 4200), 0.25), at, g)
def ooh(at, g, nth=0): hitf('ooh', 0, at, g, 1.2, 150, 3500, nth=nth, pre=0.1)   # the crowd's "ooh" (recorded gasp)
def roar_(at, g, which=1, dur=2.6, nth=0): hitf('roar', which, at, g, dur, 120, 3800, nth=nth, pre=0.2)
def unison(at, g, seed=0):   # the stand clapping and stamping in time (the chant's beat): a tight cluster of palm knocks + stamps
    rng = np.random.default_rng(seed + 1200)
    for _ in range(26): place(knock(rng.uniform(700, 1300), 0.05), at + rng.normal(0, 0.018), g * rng.uniform(0.25, 0.55))
    place(thump(75, 0.25), at, 0.5 * g); place(thump(90, 0.2), at + 0.01, 0.3 * g)
def flap(at, g, n_=1, per=0.06, seed=0):   # a scoreboard digit flipping: a recorded split-flap clack + tonal card ticks
    for j in range(n_): hitf('flap|flip', 0, at + j * per, 0.35 * g, 0.12, 300, 4800, nth=(seed + j) % 8, pre=0.005)
    flips(at, g, n_, per)
def flaproll(a, b, g, n_, seed=0):   # a run of flips (digits rolling), evenly spread
    for j in range(n_): flap(a + (b - a) * j / max(1, n_ - 1), g * (0.7 + 0.3 * ((j + seed) % 2)), 1, 0.06, seed + j)
def glitch(at, g, dur=0.7, which=3, nth=0): hitf('glitch', which, at, g, dur, 150, 5000, nth=nth, pre=0.01)
def powerdown(at, g, dur=1.3, which=2): hitf('powerdown', which, at, g, dur, 60, 4500, pre=0.02); place(thump(60, 0.4), at, 0.4 * g)
def buzz(a, b, g, f0=100.0):   # mains buzz of the failing board electrics (tonal: 100 Hz and harmonics)
    drone_(a, b, g, f0, 10, 4.0, 80, 2400)
def sparks(at, g, seed=0): place(crackle(0.45, 22, 1500, 4600, seed + 60, 0.003), at, 0.5 * g); glitch(at, 0.4 * g, 0.3, 4, 1)
def flyw(t0, t1, g=1.0, seed=0):   # a blur flight: a long airy whoosh rising into the flight and a short one at its peak
    whoosh(t0 - 0.1, 0.6 * g, seed % 2, min(1.0, t1 - t0 + 0.4), 4500); whoosh((t0 + t1) / 2, 0.35 * g, -1, 0.5, 4500)
def grass_steps(a, b, g, which=1, start=6.0): steps(a, b, g, which, start, 1.0, 'footsteps_forest')
def courtbed(a, b, g=1.0, mode='day', fill=1.0, start=0.0):   # the small outside grass court: the crowd's murmur close round it,
    # a bigger far crowd from the other courts, birds by day / evening birds at dusk / wind at night
    bedf('crowd', 0, a, b, 0.7 * g * fill, 120, 3500, start, 0.4); bedf('stadium', 1, a, b, 0.35 * g * fill, 120, 3500, start + 3, 0.4)
    if mode == 'day': bedf('birds', 0, a, b, 0.28 * g, 1000, 4500, start, 0.4); bedf('wind', 3, a, b, 0.12 * g, 80, 1200, start, 0.4)
    elif mode == 'dusk': bedf('evening|birds', 0, a, b, 0.45 * g, 900, 4500, start, 0.4); bedf('wind', 2, a, b, 0.3 * g, 80, 1500, start, 0.4)
    else: bedf('wind', 1, a, b, 0.5 * g, 80, 1500, start, 0.4); bedf('evening|birds', 0, a, b, 0.15 * g, 900, 4500, start + 6, 0.4); crickets(a, b, 0.35 * g)
def techbed(a, b, g=1.0, start=0.0):   # behind the board: electrical hum, the crowd muffled through the hoarding
    bedf('hum', 1, a, b, 0.55 * g, 60, 1800, start, 0.3); bedf('crowd', 0, a, b, 0.45 * g, 100, 700, start + 20, 0.3)
def committee(a, b, g=1.0, start=0.0):   # a wood-panelled committee room: room tone, a far murmur, a wall clock
    bedf('roomtone|hum', 0, a, b, 0.55 * g, 60, 1500, start, 0.3); bedf('crowd', 2, a, b, 0.15 * g, 150, 1200, start + 5, 0.3); clock(a + 0.25, b, 0.09 * g, 1.0)
def livingroom(a, b, g=1.0, start=0.0):   # a family living room at night: room tone, a fridge hum, far traffic
    bedf('roomtone|hum', 0, a, b, 0.55 * g, 60, 1500, start + 30, 0.3); bedf('hum', 2, a, b, 0.2 * g, 60, 600, start, 0.3); bedf('street', 0, a, b, 0.15 * g, 100, 1500, start + 40, 0.3)
def stadiumbed(a, b, g=1.0, start=0.0):   # today's big stadium court: a huge crowd, a cheer layer
    bedf('stadium', 0, a, b, 0.9 * g, 100, 4000, start, 0.3); bedf('cheer', 0, a, b, 0.3 * g, 150, 3500, start + 2, 0.3)
def fastclock(a, b, g, p0=0.25, p1=0.06, f=(2300.0, 1900.0)):   # a clock ticking faster and faster (hands racing)
    t = a; j = 0
    while t < b - 0.02:
        k = (t - a) / max(0.1, b - a); place(tick(f[j % 2]), t, g); place(knock(900, 0.03), t, 0.3 * g); t += p0 + (p1 - p0) * k; j += 1

# ======================= 058 "This man broke a world record on a washing machine bike" (Graeme Obree, 1993-96) =======================
# NO MUSIC (george 28 Dec): effects and ambience only, a bed under every beat: the indoor velodrome (crowd murmur, hall hum, cheers
# that follow the shot's crowd level), the team's wind-tunnel lab (fan roar, tunnel air), a Scottish tenement kitchen at night
# (fridge hum, distant street), a Norwegian hotel room (room tone, morning birds), the championship hall (hushed murmur, hum), a
# baking-contest tent, a museum gallery in Edinburgh (room hush, soft footsteps). Whenever someone rides: the chain's whirr, the
# wheel's spin and a tonal tyre hum on the wooden boards, all rising and falling with the rider's speed. Extra CC0 Freesound
# previews in /tmp/sfx058 (chain, wheel, tunnel, notes, stopwatch, kitchen, washer, scrape, bearing, hacksaw, book, toaster, museum,
# pageturn, swish, dawn, cheers; sources.txt with titles). Shot timing mirrors shots_a.js / shots_b.js (the same word keys,
# fallbacks and fit() shot bounds), so every slam, flip and flight lands on its frame.
SPEED = 14.3   # m/s, shots_a.js SPEED (51.6 km in an hour)
def vride(a, b, g, vf=None, seed=0, far=0.0, ge=None, start=None):   # a rider on the boards: chain whirr + wheel spin + tonal tyre hum
    # vf(t) = speed (m/s), pitch and level follow it; ge(t) = an extra gain envelope (a pass-by); far = a wide / distant view
    if b - a < 0.15: return
    n = int((b - a) * SR); t = a + np.arange(n) / SR
    v = np.full(n, SPEED) if vf is None else np.array([vf(x) for x in t[::240]]).repeat(240)[:n]
    if len(v) < n: v = np.pad(v, (0, n - len(v)), mode='edge')
    r = np.clip(v / SPEED, 0.05, 1.4); lvl = r ** 1.4
    rng = np.random.default_rng(seed + 5800); out = np.zeros(n)
    for folder, which, gg, lo, hi in (('chain', seed % 2, 0.55, 150, 4500), ('wheel', 0, 0.6, 40, 3500)):
        x = F(folder, which)
        if x is None or len(x) < SR: continue
        x = norm(band(x, lo, hi)); s0 = (rng.uniform(1, max(1.5, len(x) / SR - 2)) if start is None else start) * SR
        idx = (s0 + np.cumsum(0.85 + 0.25 * r)) % (len(x) - 1); out += gg * np.interp(idx, np.arange(len(x)), x)
    f = 19.0 * v; ph = np.cumsum(f) / SR   # the tyre on the board joints (~270 Hz at full speed), a few harmonics, wobbling
    hum = sum(np.sin(2 * np.pi * h * ph + h) / h ** 1.3 for h in range(1, 6)) * (1 + 0.25 * np.sin(2 * np.pi * 1.7 * t))
    out += 0.12 * norm(band(hum, 60, 1600))
    out *= lvl * (1 - 0.5 * far)
    if ge is not None: out *= np.array([ge(x) for x in t[::240]]).repeat(240)[:n] if n > 240 else 1
    out = band(out, 40, 4500 - 2200 * far); place(fade(out, 0.12, 0.15), a, g)
def passby(at, g, seed=0, dur=1.0):   # a rider sweeping past the lens: a short airy whoosh peaking on him
    whoosh(at - dur * 0.3, 0.5 * g, seed % 3, dur, 4200)
def velo(a, b, g=1.0, cheer=0.3, fill=0.85, start=0.0):   # the indoor velodrome: crowd murmur round the banked track, the hall's
    # hum, a cheer layer as loud as the shot's crowd (S_ crowd.cheer)
    if b <= a: return
    bedf('stadium', 1, a, b, 0.55 * g * (0.5 + 0.5 * fill), 120, 3500, start, 0.35); bedf('crowd', 1, a, b, 0.4 * g * fill, 120, 3200, start + 7, 0.35)
    bedf('hum', 1, a, b, 0.22 * g, 60, 900, start, 0.35)
    if cheer > 0.05: bedf('cheers', 0, a, b, 0.75 * g * cheer, 150, 3500, start + 2, 0.35)
def lab(a, b, g=1.0, start=0.0):   # the team's wind-tunnel lab: the big fan's roar, the tunnel air, a lab hum, keyboards
    bedf('tunnel', 0, a, b, 0.85 * g, 50, 3500, start, 0.3); bedf('tunnel', 3, a, b, 0.55 * g, 80, 4200, start, 0.3)
    bedf('hum', 1, a, b, 0.2 * g, 60, 1500, start, 0.3)
def kitchenN(a, b, g=1.0, start=0.0):   # the tenement kitchen at night: fridge hum, the quiet room, a distant street, a wall clock
    bedf('kitchen', 1, a, b, 0.6 * g, 60, 3500, start, 0.3); bedf('hum', 2, a, b, 0.35 * g, 60, 600, start + 5, 0.3)
    bedf('street', 0, a, b, 0.22 * g, 100, 1200, start + 30, 0.3); clock(a + 0.2, b, 0.07 * g, 1.0)
def streetN(a, b, g=1.0, start=0.0):   # outside the tenement at night: a distant street, a breeze
    bedf('street', 1, a, b, 0.6 * g, 100, 2500, start, 0.3); bedf('wind', 2, a, b, 0.3 * g, 80, 1500, start, 0.3)
def hotel(a, b, g=1.0, m=None, start=0.0):   # the hotel room: room tone and a hum at night; morning birds come up with m(t) (0..1)
    bedf('roomtone|hum', 0, a, b, 0.55 * g, 60, 1500, start, 0.3); bedf('hum', 2, a, b, 0.2 * g, 60, 600, start, 0.3)
    if m is not None:
        x = sl('dawn', 1, 4.0, b - a + 0.1, 0.05, 0.3)
        if x is not None:
            e = np.array([m(a + i / SR) for i in range(0, len(x), 240)]).repeat(240)[:len(x)]
            place(norm(band(x, 900, 4500)) * np.pad(e, (0, len(x) - len(e)), mode='edge'), a, 0.6 * g * 0.55)
def hall(a, b, g=1.0, start=0.0):   # the championship hall: a hushed murmur, the hall's hum, a far crowd through the walls
    bedf('crowd', 2, a, b, 0.5 * g, 150, 3000, start, 0.3); bedf('hum', 0, a, b, 0.3 * g, 60, 900, start, 0.3)
    bedf('stadium', 0, a, b, 0.25 * g, 100, 900, start + 20, 0.3)
def tent(a, b, g=1.0, start=0.0):   # the baking-contest tent: a small murmuring audience, birds outside, a breeze on the canvas
    bedf('crowd', 3, a, b, 0.5 * g, 150, 3000, start, 0.3); bedf('birds', 1, a, b, 0.25 * g, 900, 4500, start + 12, 0.3)
    bedf('wind', 3, a, b, 0.2 * g, 80, 1200, start, 0.3)
def museum(a, b, g=1.0, start=0.0):   # the Edinburgh gallery: the big room's hush (murmur kept under 1.6 kHz: no words), soft footsteps
    bedf('museum', 0, a, b, 0.75 * g, 100, 1600, start, 0.4); bedf('museum', 1, a, b, 0.4 * g, 150, 4000, start, 0.4)
    bedf('roomtone|hum', 0, a, b, 0.25 * g, 60, 1200, start + 10, 0.4)
def at_(folder, which, start, at, g, dur, lo=80, hi=4500, fi=0.005, fo=0.15):   # a slice of a recording from `start` s, placed at `at`
    x = sl(folder, which, start, dur, fi, fo)
    if x is not None: place(band(x, lo, hi), at, g)
def slam(at, g, seed=0):   # a BANNED stamp slam: a recorded rubber stamp on a heavy desk thud and a wooden knock, a low impact
    hitf('stamp', (-1, -2)[seed % 2], at, 0.95 * g, 0.4, 80, 4500, pre=0.01); place(thump(80 - 6 * seed, 0.35), at, 0.75 * g)
    place(knock(230, 0.15), at, 0.4 * g); hitf('impact', -1 - seed % 2, at, 0.35 * g, 0.35, 50, 3000, pre=0.01)
def bookslam(at, g):   # the rule book slammed flat on the jury table: a recorded hardcover hitting a table, a big low thud
    hitf('book', 0, at, 1.0 * g, 0.6, 60, 4500, pre=0.02); place(thump(70, 0.4), at, 0.8 * g); place(knock(170, 0.2), at, 0.4 * g)
def pageturn(at, g, which=0): hitf('pageturn', which, at, 0.7 * g, 0.55, 250, 4500, pre=0.03)
def swish_(at, g, r=1.0): hitf('swish', 0, at, 0.5 * g, 0.5, 200, 4500, r=r, pre=0.15)
def stopw(a, b, g, r=1.0, start=10.0):   # a stopwatch ticking (a recorded mechanical stopwatch, sped up by r)
    x = sl('stopwatch', 0, start, (b - a) * r + 0.1, 0.05, 0.1)
    if x is not None: place(fade(norm(band(rate(x, r) if r != 1 else x, 400, 4500), 0.2)[: int((b - a) * SR)], 0.05, 0.1), a, g)
def clunk(at, g, f=1.0):   # a big lap board / distance board digit change: a split-flap clack and a heavy panel clunk
    flap(at, g, 1, 0.06, int(at * 10)); place(thump(110 * f, 0.15), at, 0.45 * g); place(knock(420 * f, 0.08), at, 0.3 * g)

# ======================= 059 "The worst Premier League player ever got in with one phone call" (Ali Dia, Nov 1996) =======================
# NO MUSIC (george 28 Dec): effects and ambience only, a bed under every beat: a 1990s English football ground in November (a
# generic crowd: Viking v Sarpsborg ambience 206003 + FlatHill's crowd 324757, kept to clean stretches and under 3 kHz; no chants,
# no PA), the manager's office (room tone, rain on the window from inside, a wall clock), the training pitch in the rain, a phone
# box at night (rain drumming on it, a wet street), the dressing room, a cockpit (drone, button clicks, alarms), a TV studio. Extra
# CC0 Freesound previews in /tmp/sfx059 (sources.txt): kicks, a referee whistle, studs on grass, a UK double ring, receiver handling,
# rain on glass, a signature, paper tear, a bin, calendar flips, cockpit alarms, buttons, TV studio tone, pain grunts (no words),
# crowd groans/sighs/laughs. Banned in sfxlib (160423, 691975, 178525) never load; cheer:400589 (a chanted word) is never picked:
# every crowd cue names its recording by Freesound id. Shot timing mirrors shots_a.js / shots_b.js (the same word keys, fallbacks
# and fit() bounds), so each kick, ring, beep and the flight lands on its frame.
def stad(a, b, g=1.0, cheer_=0.3, start=0.0, far=False):   # the ground: crowd bed (two recordings), a cheer layer as loud as
    # the shot's crowd.cheer; far = heard from high above / muffled
    if b <= a: return
    hi = 2200 if far else 3000
    bedf('f9_stadium', '206003', a, b, 0.75 * g, 120, hi, start, 0.3); bedf('f9_stadium', '324757', a, b, 0.45 * g, 120, hi, 3.0 + start * 0.4, 0.3)
    if cheer_ > 0.05: bedf('f9_reac', '486199', a, b, 0.5 * g * cheer_, 150, hi, 30.0 + start * 0.1, 0.3)
def officebed(a, b, g=1.0, start=0.0):   # the manager's office: room tone, rain on the window (inside), a wall clock
    bedf('roomtone|hum', 0, a, b, 0.5 * g, 60, 1500, start, 0.3); bedf('f9_rainwin', '81819', a, b, 0.55 * g, 150, 4200, start, 0.3)
    clock(a + 0.25, b, 0.08 * g, 1.0)
def rainout(a, b, g=1.0, start=0.0):   # the training ground in the rain: steady rain on grass, a breeze
    bedf('rain', 0, a, b, 0.7 * g, 120, 4200, start, 0.3); bedf('wind', 2, a, b, 0.15 * g, 80, 1200, start, 0.3)
def pbox(a, b, g=1.0, start=0.0):   # the phone box at night: rain drumming on the glass, a wet street, the street lamp's buzz
    bedf('f9_rainwin', '243781', a, b, 0.65 * g, 150, 4200, start, 0.3); bedf('rain', 1, a, b, 0.35 * g, 120, 3500, start + 9, 0.3)
    bedf('street', 1, a, b, 0.3 * g, 100, 1500, start + 20, 0.3); buzz(a, b, 0.05 * g, 100.0)
def dressbed(a, b, g=1.0, start=0.0):   # the dressing room: room tone, a pipe hum, a clock
    bedf('roomtone|hum', 0, a, b, 0.55 * g, 60, 1500, start + 20, 0.3); bedf('hum', 2, a, b, 0.25 * g, 60, 600, start, 0.3); clock(a + 0.3, b, 0.08 * g, 1.0)
def cockbed(a, b, g=1.0, start=0.0):   # the cockpit: the airframe drone and a soft tonal avionics hum
    bedf('f9_cockpit', '100408', a, b, 0.7 * g, 50, 3000, start, 0.3)
    drone_(a, b, 0.05 * g, 400.0, 3, 0.2, 300, 2500)
def studiobed(a, b, g=1.0, start=0.0):   # a modern TV studio: the room's tone and the lights' hum
    bedf('f9_studio', '329550', a, b, 0.6 * g, 60, 3500, start, 0.3); bedf('f9_studio', '329551', a, b, 0.3 * g, 60, 2500, start + 5, 0.3)
def kick(at, g, seed=0, far=0.0):   # a boot on the ball: a recorded kick (loudest moment) on a tight leather thump
    src = ('555042', '261267', '418552', '813402')[seed % 4]
    hitf('f9_kick', src, at, 0.9 * g * (1 - 0.5 * far), 0.3, 80, 4500 - 2000 * far, pre=0.01); place(thump(140, 0.08), at, 0.35 * g * (1 - 0.5 * far))
def touch(at, g, seed=0): kick(at, 0.35 * g, seed, 0.3)   # a light dribbling touch
def studs(a, b, g, which='879242', start=0.0, r=1.0):   # studs on grass: a recorded run on grass, band-limited
    if b - a < 0.1: return
    x = sl('f9_run', which, start, (b - a) * r + 0.1, 0.08, 0.15)
    if x is not None: place(fade(band(rate(x, r) if r != 1 else x, 100, 4000)[: int((b - a) * SR)], 0.08, 0.15), a, g)
def airkick(at, g):   # the AIR KICK: the boot swishing through nothing (recorded swish + a short whoosh), no contact
    swish_(at, 1.1 * g, 1.3); whoosh(at + 0.02, 0.45 * g, -1, 0.4, 4000)
def refwhistle(at, g, which='538422', dur=0.55): hitf('f9_whistle', which, at, g, dur, 300, 4500, pre=0.01)
def beep(at, g, n_=2, f=1320.0, per=0.16):   # the LED sub board's beep (tonal)
    for j in range(n_): tt = _t(0.1); place(np.sin(2 * np.pi * f * tt) * np.clip(tt / 0.004, 0, 1) * np.clip((0.1 - tt) / 0.01, 0, 1), at + j * per, 0.12 * g)
def ukring(at, g, end=None):   # the UK double ring (0.4 on, 0.2 off, 0.4 on): a recorded BritishRinging burst, cut at `end`
    d = 1.1 if end is None else max(0.1, min(1.1, end - at)); x = sl('f9_ring', '166012', 0.0, d, 0.005, 0.05)
    if x is not None: place(band(x, 200, 4500), at, g)
def receiver(at, g, up=False):   # a heavy 90s receiver: lifted (a clatter) or put down on its cradle (a clunk)
    if up: hitf('f9_handset', '406233', at, g, 0.35, 100, 4500, pre=0.02)
    else: hitf('f9_handset', '467200', at, g, 0.45, 80, 4500, pre=0.01); place(knock(260, 0.12), at, 0.25 * g)
def rustle_(at, g, dur=0.45, nth=0): hitf('sheets', 1, at, g, dur, 200, 4000, nth=nth, pre=0.05)
def crowdgroan(at, g, which='619007', dur=1.4, nth=0, folder='f9_groan'): hitf(folder, which, at, g, dur, 150, 3200, nth=nth, pre=0.1)
def crowdlaugh(at, g, which='346682', dur=1.2): hitf('f9_laugh', which, at, g, dur, 150, 3500, pre=0.05)
def ouch(at, g):   # the star's injury: a recorded pain grunt (no words) and a longer effort groan under it
    hitf('f9_ouch', '464486', at, 0.9 * g, 0.55, 120, 4000, pre=0.02); hitf('f9_ouch', '874593', at + 0.25, 0.55 * g, 0.9, 120, 3500, r=0.92, pre=0.02)
def bodyfall(at, g):   # a player going down on the turf: a low thud and a muffled grass impact
    place(thump(75, 0.35), at, 0.8 * g); hitf('impact', -1, at, 0.3 * g, 0.25, 50, 1800, pre=0.01); studs(at - 0.05, at + 0.25, 0.4 * g, '781080', 0.3)
def click_(at, g, seed=0):   # a cockpit button / switch click
    src = ('629020', '842480', '778444', '457410')[seed % 4]; hitf('f9_btn', src, at, g, 0.12, 300, 4500, pre=0.005)

# ======================= 060 "He declared his own country on an old sea fort" (Roy Bates, Sealand, 1967-68 and today) =======================
# NO MUSIC (george 28 Dec): effects and ambience only, a bed under every beat: the fort in the North Sea (waves slapping the
# concrete legs, open sea, wind, gulls, the flag flapping with its halyard knocking the mast), a study (room tone, birds outside),
# a capital's parade square (wind, birds, far city), the 1960s pirate radio studio (room tone, valve hum, a turntable's motor and
# record crackle; no music), the radio ship at anchor, an Essex courtroom (low murmur kept under 1.5 kHz: no words, room tone),
# the map graphic over a quiet sea, a suburban garden (birds, breeze), a modern kitchen (fridge hum, birds outside), the fort at
# sunset. Extra CC0 Freesound previews in /tmp/sfx060 (folders f0_*; sources.txt with titles): waves on concrete walls/piers, a
# flag with its cable on the mast, mooring-rope and winch creaks, footsteps on metal, vinyl crackle, a console turntable,
# switches, a small boat engine, a bell buoy, a small pistol (the warning shots), pigeons/gulls taking off, coins spinning and
# dropping, a paper slides, a hammer on wood, a mouse click, a printer, a gavel. Shot timing mirrors shots_a.js /
# shots_b.js (the same word keys, fallbacks and fit() bounds), so each strike, splash, crank, shot, coin and flight lands on its frame.
def ff(folder, which, a, b, g, lo=80, hi=4500, start=0.0, xf=0.35, r=1.0): bedf(folder, which, a, b, g, lo, hi, start, xf, r)
def fortbed(a, b, g=1.0, start=0.0, legs=1.0, flag=1.0, gulls=1.0, wind=1.0, high=False):   # on / at the fort in the North Sea
    if b <= a: return
    ff('f0_waves', '384359', a, b, 0.75 * g * legs, 70, 4200, 10.0 + start, 0.4)          # waves slapping the concrete legs
    ff('f0_waves', '838025', a, b, 0.35 * g * legs, 80, 4200, 5.0 + start * 0.7, 0.4)     # lapping and bubbling at the bases
    ff('surf', '867645', a, b, 0.4 * g, 60, 3000, 20.0 + start, 0.4)                       # the rough open sea round it
    ff('wind', '844604', a, b, (0.5 if high else 0.32) * g * wind, 70, 1800, start, 0.4)    # Baltic wind (waves under it)
    if gulls: ff('gulls', '587956', a, b, 0.32 * g * gulls, 900, 4500, 8.0 + start, 0.4)    # seabirds, Swedish archipelago
    if flag: ff('f0_flag', '434079', a, b, 0.45 * g * flag, 150, 4500, 30.0 + start, 0.4)   # the flag flapping, its cable on the mast
def seabed(a, b, g=1.0, start=0.0, gulls=1.0):   # open water away from the fort (the radio ship, the work boat)
    if b <= a: return
    ff('surf', '867645', a, b, 0.45 * g, 60, 3500, 40.0 + start, 0.4); ff('sea', '648860', a, b, 0.4 * g, 60, 3500, 20.0 + start, 0.4)
    ff('f0_waves', '838025', a, b, 0.25 * g, 80, 4000, 30.0 + start, 0.4); ff('wind', '844604', a, b, 0.3 * g, 70, 1500, 20.0 + start, 0.4)
    if gulls: ff('gulls', '587956', a, b, 0.28 * g * gulls, 900, 4500, 30.0 + start, 0.4)
def studybed(a, b, g=1.0, start=0.0):   # a quiet study: room tone, birds through the window
    ff('roomtone|hum', 0, a, b, 0.55 * g, 60, 1500, start, 0.3); ff('birds', '725201', a, b, 0.15 * g, 1000, 4500, 10.0 + start, 0.3)
def squarebed(a, b, g=1.0, start=0.0):   # a capital's parade square: a breeze, pigeons/birds, a far city
    ff('birds', '809243', a, b, 0.55 * g, 100, 2500, 20.0 + start, 0.3); ff('wind', '433879', a, b, 0.3 * g, 70, 1500, start, 0.3)
def radiobed(a, b, g=1.0, start=0.0, crackle=0.5):   # the 1960s pirate radio studio: room tone, valve hum, the turntable motor,
    # the record's surface crackle (no music); crackle = how close we are to the deck
    ff('roomtone|hum', 0, a, b, 0.5 * g, 60, 1500, start, 0.3); drone_(a, b, 0.05 * g, 100.0, 6, 0.2, 90, 1200)
    ff('f0_vinyl', '828785', a, b, 0.18 * g, 60, 2500, 10.0 + start, 0.3)
    if crackle: ff('f0_vinyl', '637931', a, b, 0.5 * g * crackle, 300, 4500, 5.0 + start, 0.3)
def courtbed(a, b, g=1.0, start=0.0):   # the 1960s Essex courtroom: a low murmur (under 1.5 kHz: no words), room tone
    ff('courtroom', 0, a, b, 0.4 * g, 120, 1500, start, 0.35); ff('roomtone|hum', 0, a, b, 0.5 * g, 60, 1500, 15.0 + start, 0.35)
def mapbed(a, b, g=1.0, start=0.0):   # the map graphic over the sea: a soft distant sea and wind
    ff('sea', '648860', a, b, 0.5 * g, 60, 2500, 55.0 + start, 0.4); ff('wind', '844604', a, b, 0.25 * g, 70, 1200, 40.0 + start, 0.4)
    ff('gulls', '587956', a, b, 0.1 * g, 900, 4000, 30.0 + start, 0.4)
def gardenbed(a, b, g=1.0, start=0.0):   # a suburban back garden: birds, a light breeze, far traffic
    ff('birds', '377152', a, b, 0.55 * g, 300, 4500, 30.0 + start, 0.3); ff('wind', '433879', a, b, 0.2 * g, 70, 1500, 10.0 + start, 0.3)
def kitchenbed(a, b, g=1.0, start=0.0):   # a modern kitchen: fridge hum and the room, birds outside
    ff('kitchen', '473718', a, b, 0.5 * g, 60, 3500, start, 0.3); ff('hum', '432712', a, b, 0.25 * g, 60, 600, start, 0.3)
    ff('birds', '377152', a, b, 0.12 * g, 1000, 4500, 60.0 + start, 0.3)
# ---- the 060 sounds
def slapw(at, g, nth=0, dur=1.6):   # a wave slamming into a concrete leg (recorded crash, by its nth-loudest moment)
    hitf('f0_waves', '847909', at, 0.8 * g, dur, 60, 4500, nth=nth, pre=0.12); place(thump(55, 0.5), at, 0.35 * g)
def flagsnap(at, g):   # the flag cracking open in the wind
    hitf('f0_flag', '386796', at, 0.8 * g, 0.6, 150, 4500, pre=0.03); hitf('f0_flag', '146272', at + 0.1, 0.35 * g, 0.9, 150, 4500, nth=1, pre=0.05)
def halyard(at, g, seed=0):   # one pull on the halyard: rope through the block (a creak) and a small pulley squeak
    hitf('f0_creak', '145721', at, 0.45 * g, 0.35, 200, 4200, nth=seed % 6, pre=0.03); place(squeak(1400 + 90 * (seed % 3), 0.12, 0.2), at + 0.05, 0.05 * g)
def steel(at, g, seed=0):   # a boot on the steel deck
    hitf('f0_steps', ('834029', '463811', '698697')[seed % 3], at, 0.6 * g, 0.3, 80, 4200, nth=seed % 5, pre=0.02)
def cloth(at, g, dur=0.4, nth=0): hitf('sheets', 1, at, g, dur, 200, 4000, nth=nth, pre=0.05)
def gull(at, g, nth=0, dur=1.0): hitf('gulls', '587956', at, g, dur, 900, 4500, nth=nth, pre=0.05)
def gullscatter(at, g):   # gulls/pigeons bursting off the rails: wing flaps and alarmed gull calls
    hitf('f0_wings', '616623', at, 0.8 * g, 1.8, 200, 4500, pre=0.05); hitf('f0_wings', '528250', at + 0.1, 0.5 * g, 1.4, 200, 4500, pre=0.05)
    gull(at + 0.25, 0.55 * g, 0, 1.2); gull(at + 0.6, 0.4 * g, 2, 1.0)
def pistol(at, g, which='163456'):   # the warning shot: a small pistol's crack (starting-pistol-like), its echo over the water
    hitf('f0_shot', which, at, 0.95 * g, 0.9, 120, 4500, pre=0.005); place(thump(90, 0.25), at, 0.35 * g)
    x = pk('f0_shot', which, 0.9)
    if x is not None: place(reverb(band(x, 300, 3500), SR, 1.6, 0.6)[: int(1.8 * SR)] * 0.25, at + 0.12, g)   # the shot rolling back off the sea
def gavel_(at, g, which='618138'):   # the gavel on its block
    hitf('gavel|f0_gavel', which, at, 0.9 * g, 0.5, 80, 4500, pre=0.01); place(knock(520, 0.25), at, 0.5 * g); place(thump(95, 0.3), at, 0.5 * g)
def winch(a, b, g, per=0.8):   # Roy cranking the winch: a ratchet click run per turn, the rope creak under it
    t = a
    while t < b - 0.2: hitf('f0_creak', '454148', t, 0.45 * g, 0.45, 200, 4500, nth=int(t * 3) % 4, pre=0.01); t += per
    x = sl('f0_creak', '145721', 12.0, b - a, 0.15, 0.3)
    if x is not None: place(band(x, 150, 4200), a, 0.6 * g)
def coinfx(at, g, seed=0):   # one coin landing on the table and spinning down (Euler's disk), then settling
    hitf('f0_coin', ('842173', '243517')[seed % 2], at, 0.5 * g, 0.35, 300, 4500, nth=seed % 3, pre=0.01)
    place(clink(rng_f(seed, 2400, 3300), 0.4), at, 0.1 * g)
def coinspin(at, g, dur=1.4, which='485744'):
    x = sl('f0_coin', which, 0.3, dur, 0.02, 0.4)
    if x is not None: place(band(x, 300, 4500), at, g)
def snapbook(at, g):   # the passport snapping open: a recorded page flick (058's page turns) and a small card snap
    hitf('pageturn', 0, at, 0.7 * g, 0.4, 250, 4500, pre=0.02); place(knock(1300, 0.04), at + 0.02, 0.25 * g); place(tick(2400.0), at + 0.02, 0.2 * g)
def stampthump(at, g): hitf('stamp', -1, at, 0.9 * g, 0.4, 80, 4500, pre=0.01); place(thump(85, 0.3), at, 0.6 * g); place(knock(240, 0.15), at, 0.35 * g)
def popfx(at, g, f=480.0): place(pop(f, 0.13), at, 0.55 * g); place(thump(110, 0.1), at, 0.2 * g)
def sparkle(at, g, f=1568.0): place(ding(f, 0.3, 0.8), at, 0.15 * g); place(ding(f * 1.5, 0.3, 0.6), at + 0.07, 0.1 * g)
def engine(a, b, g, start=5.0, r=1.0):   # the small work boat's engine
    if b <= a: return
    x = sl('f0_boat', '179362', start, (b - a) * r + 0.1, 0.3, 0.4)
    if x is not None: place(fade(norm(band(rate(x, r) if r != 1 else x, 50, 3000))[: int((b - a) * SR)], 0.3, 0.4), a, g * 0.55)
def buoybell(at, g, nth=0): hitf('f0_buoy', '675693', at, 0.7 * g, 1.5, 150, 4200, nth=nth, pre=0.03)
def paperslide(at, g, which='46625'): hitf('f0_paper', which, at, 0.7 * g, 0.6, 250, 4500, pre=0.03)
def hammerhit(at, g, seed=0): hitf('f0_hammer', '707525', at, 0.85 * g, 0.35, 100, 4500, nth=seed % 4, pre=0.005); place(knock(380, 0.12), at, 0.3 * g)
def fencerap(at, g, seed=0): hitf('f0_wood', '494476', at, 0.6 * g, 0.25, 100, 4000, pre=0.005); place(knock(300 + 20 * (seed % 2), 0.12), at, 0.35 * g)
def mclick(at, g): hitf('f0_click', '842182', at, 0.7 * g, 0.2, 300, 4500, pre=0.005)
def switch(at, g, which='788643'): hitf('f0_switch', which, at, 0.8 * g, 0.2, 200, 4500, pre=0.005)
def drawline(at, dur, g):   # a line drawing out across the map: a soft rising whoosh and a faint marker squeak
    whoosh(at + dur * 0.5, 0.35 * g, 0, max(0.5, dur + 0.2), 4000); place(squeak(900, dur, 0.5), at, 0.02 * g)


# ---- shared helpers from 065
# ---- the 065 sounds
def rstamp(at, g): hitf('f1_stamp|stamp', '470710', at, 0.95 * g, 0.4, 80, 4500, pre=0.01); place(thump(85, 0.3), at, 0.65 * g); place(knock(240, 0.15), at, 0.35 * g)
KACH = [('878619', 1.0), ('794903', 1.0), ('108278', 1.0)]   # recorded ka-chings: a stylised one, a toaster-and-bells one, a real register
def kaching(at, g, j=0):   # a jackpot hit: a recorded ka-ching, rotating recordings and pitches
    wid, _ = KACH[j % 3]; r = (1.0, 1.06, 0.94, 1.12)[(j // 3) % 4]
    folder = 'cash' if wid != '108278' else 'register'
    hitf(folder, wid, at, 0.8 * g, 0.9, 200, 4500, nth=0, r=r, pre=0.02)
def chingbell(at, g, j=0):   # a short bright jackpot bell (the counter bell), pitched up the scale win by win
    r = 2 ** (((0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19)[j % 12]) / 12 * 0.5)
    hitf('ding', '611113', at, 0.7 * g, 0.5, 300, 4500, r=r, pre=0.005); place(ding(1320 * r, 0.3, 0.5), at, 0.12 * g)
def chequeslap(at, g, seed=0):   # a stiff cheque card slapping down on the pile
    hitf('f0_paper', '46625', at, 0.55 * g, 0.25, 200, 4500, nth=seed % 4, pre=0.01); place(thump(rng_f(seed, 120, 150), 0.08), at, 0.35 * g)
def pencil(a, b, g, start=0.0): ff('pencil', '336381', a, b, g * 1.8, 600, 4500, start, 0.08)   # a pencil scratching (close)
def coin_tin(at, g, seed=0):   # a coin dropped into a tin: the recorded coin, a tin body ring
    hitf('f0_coin', '842173', at, 0.6 * g, 0.4, 300, 4500, nth=seed % 3, pre=0.005)
    f = rng_f(seed, 0.95, 1.05); place(modal([1180 * f, 2650 * f, 3900 * f], [0.12, 0.07, 0.04], [1, 0.5, 0.3], 0.5, False), at, 0.18 * g)
def coins(at, g, nth=0): hitf('cash', '336481', at, 0.6 * g, 0.8, 200, 4500, nth=nth, pre=0.01)   # coins sliding in a tub
def tick_(a, b, g, n_, f=2600.0):   # a counter rolling: n_ fast clicks
    for j in range(n_): place(tick(f * (1 + 0.15 * (j % 2))), a + (b - a) * j / max(1, n_ - 1), g)
def flutter(at, g, dur=0.8, nth=0): hitf('sheets', '435290', at, 0.5 * g, dur, 300, 4500, nth=nth, pre=0.05)   # slips fluttering
def tear(at, g, nth=0): hitf('f9_tear', ('489969', '367684', '487206')[nth % 3], at, 0.5 * g, 0.3, 300, 4500, nth=nth % 4, pre=0.01)
def boxdown(at, g, seed=0):   # a box of tickets set down / thudding on the stack
    hitf('cardboard', '334216', at, 0.7 * g, 0.35, 80, 4000, nth=seed % 3, pre=0.01); place(thump(rng_f(seed, 85, 105), 0.18), at, 0.45 * g)
def shopbell(at, g): hitf('f5_shopbell', '479988', at, 0.8 * g, 1.3, 400, 4500, pre=0.03)   # the bell on the shop door
def terminal(a, b, g, start=0.0): ff('f5_dotmatrix', '181420', a, b, g * 1.6, 500, 4500, start, 0.08, 1.25)   # the ticket terminal
def typewriter(a, b, g, start=0.0): ff('f5_typewriter', '170548', a, b, g * 1.6, 200, 4500, start, 0.1)
def pageturn(at, g, nth=0): hitf('pageturn', ('215743', '442857')[nth % 2], at, 0.7 * g, 0.5, 200, 4500, pre=0.03)
def flash(at, g): hitf('camera', '579884', at, 0.6 * g, 0.4, 300, 4500, pre=0.01)   # a press camera shutter + flash
def applause65(at, g, dur=2.0, which='455580', nth=0):   # light studio applause
    x = pk('studio', which, dur, 0.1, nth)
    if x is not None: place(fade(band(x, 200, 4200), 0.1, min(0.8, dur / 2)), at - 0.1, g)
def hooray(at, g, dur=1.6, nth=0): cheer(at, 0.6 * g, '480755', dur, nth)   # a small group cheering
def walk65(a, b, g, seed=0, per=0.48):   # shoes on a hard floor
    t = a; j = 0
    while t < b - 0.1: hitf('footsteps_hard', '813622', t, g * (0.8 + 0.2 * (j % 2)), 0.22, 100, 4000, nth=(seed + j) % 8, pre=0.01); t += per; j += 1
def bulb(at, g):   # the idea: the bulb flares with a bright ding and a little rising shimmer
    hitf('ding', '842513', at, 0.7 * g, 0.9, 300, 4500, pre=0.005); place(ding(1760, 0.35, 1.0), at + 0.04, 0.18 * g); sparkle(at + 0.12, 0.6 * g, 2093.0)
def creakb(at, g): hitf('creak', '590171', at, 0.45 * g, 0.5, 150, 3500, pre=0.02)   # the balance beam tipping
def door(at, g): hitf('creak', '506665', at, 0.6 * g, 1.1, 120, 3500, pre=0.03)   # a door swinging open
def plane65(a, b, g):   # the toy airliner crossing the map: a soft jet drone gliding down in pitch, swelling past
    if b - a < 0.3: return
    t = _t(b - a); f = 180.0 * (1.15 - 0.3 * t / (b - a)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) / h for h in range(1, 10)) * np.sin(np.pi * t / (b - a)) ** 1.5
    place(band(norm(y, 0.25), 120, 2500), a, g * 0.5)
def rise65(a, b, g, f0=300.0, f1=900.0):   # a tower rising: a smooth rising tone (tonal) with a little shimmer
    if b - a < 0.1: return
    t = _t(b - a); f = f0 + (f1 - f0) * (t / (b - a)) ** 1.2; ph = np.cumsum(f) / SR
    y = (np.sin(2 * np.pi * ph) + 0.3 * np.sin(4 * np.pi * ph) + 0.15 * np.sin(6 * np.pi * ph)) * np.clip(t / 0.08, 0, 1) * np.clip((b - a - t) / 0.12, 0, 1)
    place(y * 0.25, a, g)
def slurp(at, g): place(voiced(0.35, (420, 460), 41, 1, ((350, 150), (900, 300)), glide=0.4, fall=0.1, decay=0.5), at, 0.25 * g); hitf('gulp', -1, at + 0.3, 0.5 * g, 0.3, 150, 3500, pre=0.01)
def groan65(at, g): hitf('f9_groan', '619007', at, 0.6 * g, 1.4, 150, 3200, pre=0.08)   # a few people going "ohh"


# ======================= 072 "A Formula One team sold for one pound won the world title with a hole in its car" (Brawn GP, 2009) =======================
# NO MUSIC: voice and sound effects only, a place bed under every beat: the empty team factory at Brackley (a big room's tone, the
# machines far off), the scrutineers' office with the rulebook, the busy Dec 2008 factory (machines, air tools) whose lights clunk off
# row by row, sunny Melbourne (the crowd, birds, F1 V8 pass-bys screaming down the straight), the trophy shelf, the courtroom (a low
# murmur kept under 1.5 kHz: no words), the wind-tunnel diagram (air rushing, the tunnel's roar doubling when the second tunnel
# opens), the airport check-in hall (its walla muffled under ~900 Hz: no words), the title party (a roaring crowd, confetti cannon,
# applause). New CC0 Freesound previews in /tmp/sfx072 (folders f2_*; sources.txt with titles and descriptions, each page read):
# F1 V8 pass-bys at the 2012 Australian GP practice (150337; used only where the engines scream, its PA muffled or drowned), a pit
# air wrench (33191) and impact gun (466716), a champagne cork (708201) and fizz (579105), a confetti-cannon pop (458398), an airport
# hall (535074, walla under 850 Hz), wheeled suitcases (843826/539954), factory ambiences (455816/450126) and a large empty room tone
# (427851), a coin flipped onto a wooden table (587022), a coin flick (709261), coins on a table (563264), a big breaker switch (451933)
# (also fetched, not used: 150338, 181187, 478546, 14831, 131239, 757187, 268799, 158699, 675980). Times mirror shots_a.js / shots_b.js (the same word keys, fractional fallbacks and offsets), so each hit lands on its frame.
# The two character lines (the rival ~24.92-26.1, the engineer ~43.82-45.1 (Jett timeline)) get no new cues and the effects dip under them.
D_ = B[-1]['words'][-1]['e'] + 0.35   # the page's DUR (0.35 s after the last word)
def hall(x, sec=2.0, wet=0.35):   # a big room's reverb on a hit (tail kept)
    if x is None: return None
    return reverb(np.pad(x, (0, int(sec * SR))), SR, sec, wet)
def hitH(folder, which, at, g, dur=0.6, lo=0, hi=4500, nth=0, r=1.0, pre=0.04, sec=2.0, wet=0.35):   # a recorded hit in a big room
    x = pk(folder, which, dur * r, pre, nth)
    if x is None: return
    if r != 1.0: x = rate(x, r)
    place(hall(band(x, lo, hi), sec, wet), at - pre, g)
def roar71(at, g, which='486202', dur=2.4, nth=0, hi=3500): hitH('f7_roar', which, at, g, dur, 150, hi, nth=nth, pre=0.2, sec=1.5, wet=0.2)   # (071) a crowd roaring
def ovation(at, g, dur=2.5): roar71(at, g, '752053', dur)   # (071) a standing ovation (cheering + applause)
def chip(at, g, f=660.0): popfx(at, 0.6 * g, f); sparkle(at + 0.02, 0.4 * g, 1568.0)   # a label / counter chip popping on
# ---- places (beds)
def factory(a, b, g=1.0, start=0.0, busy=0.0):   # the Brackley factory: a big room's tone, the machines far off; busy > 0 = staff at work
    if b <= a: return
    ff('f2_factory', '427851', a, b, 0.6 * g, 60, 1800, 5.0 + start, 0.3)                      # the large empty room's tone
    ff('f2_factory', '450126', a, b, (0.18 + 0.5 * busy) * g, 60, 1500 if not busy else 3500, 10.0 + start, 0.3)   # machine hum
    if busy: ff('f2_factory', '455816', a, b, 0.4 * g * busy, 80, 3500, 20.0 + start, 0.3)    # machines working, air releases
def officebed(a, b, g=1.0, start=0.0):   # the scrutineers' office: its room tone, the factory through the wall
    if b <= a: return
    ff('roomtone', '405052', a, b, 0.6 * g, 60, 1500, start, 0.3); ff('f9_studio', '329550', a, b, 0.35 * g, 60, 2000, 20.0 + start, 0.3)
    ff('f2_factory', '427851', a, b, 0.25 * g, 60, 1200, 60.0 + start, 0.3)   # the factory through the wall
def melbourne(a, b, g=1.0, start=0.0, cars=1.0):   # Albert Park in the sun: the grandstand crowd, birds, engines far round the lap
    if b <= a: return
    ff('crowd', '264377', a, b, 0.55 * g, 150, 3000, 10.0 + start, 0.3)
    ff('cheer', '678541', a, b, 0.25 * g, 150, 3000, 5.0 + start, 0.3)
    ff('birds', '377152', a, b, 0.12 * g, 1200, 4500, 30.0 + start, 0.3)
    if cars: ff('f2_f1', '150337', a, b, 0.3 * g * cars, 60, 1200, 26.0 + start, 0.3)   # cars far off round the lap (muffled: the PA's words gone)
def courtbed72(a, b, g=1.0, start=0.0):   # the FIA court: a hushed murmur under 1.5 kHz (no words), the room
    if b <= a: return
    ff('courtroom', '675168', a, b, 0.5 * g, 120, 1400, 5.0 + start, 0.3); ff('roomtone', '405052', a, b, 0.45 * g, 60, 1500, 20.0 + start, 0.3)
def tunnelbed(a, b, g=1.0, start=0.0):   # the diagram: air rushing (recorded industrial fans), a quiet studio under it
    if b <= a: return
    ff('tunnel', '319415', a, b, 0.45 * g, 60, 3000, 5.0 + start, 0.35); ff('tunnel', '696180', a, b, 0.3 * g, 60, 2500, 4.0 + start, 0.35); ff('f9_studio', '329550', a, b, 0.35 * g, 60, 2000, 10.0 + start, 0.3)
def airport(a, b, g=1.0, start=0.0):   # the check-in hall: its walla muffled under 900 Hz (no words), the big hall's air
    if b <= a: return
    ff('f2_airport', '535074', a, b, 0.7 * g, 100, 850, 20.0 + start, 0.3)
    ff('f2_factory', '427851', a, b, 0.3 * g, 60, 1500, 40.0 + start, 0.3)
def party(a, b, g=1.0, start=0.0):   # the title party: a roaring, cheering crowd
    if b <= a: return
    ff('f7_roar', '480765', a, b, 0.55 * g, 150, 3200, 5.0 + start, 0.3); ff('cheer', '480755', a, b, 0.3 * g, 150, 3200, start, 0.3)
# ---- the 072 sounds
def coinflip(at_land, g):   # the HOOK: a gold coin flicked (its ring) and landing, rattling down on the wooden desk (recorded)
    hitf('f2_coin', '709261', max(0.0, at_land - 0.38), 0.45 * g, 0.35, 400, 4500, pre=0.0)
    x = sl('f2_coin', '587022', 0.0, 1.6, 0.005, 0.8)   # its landing clack (at 0.07 s), then the first of its spin-down rattle
    if x is not None: place(band(x, 250, 4500), at_land - 0.07, 0.8 * g)
    place(clink(2700, 0.5), at_land, 0.08 * g); place(knock(380, 0.08), at_land, 0.2 * g)
def coinslap(at, g):   # the £1 coin slapped down on the counter: coins on a table (recorded), a palm thud on wood
    hitf('f2_coin', '563264', at, 0.6 * g, 0.4, 300, 4500, pre=0.01); place(thump(120, 0.15), at, 0.5 * g); place(knock(300, 0.12), at, 0.35 * g)
def coinring(at, g): hitf('f2_coin', '709261', at, 0.45 * g, 0.5, 400, 4500, pre=0.01); place(clink(2900, 0.6), at + 0.02, 0.06 * g)
def bookslam(at, g):   # the thick rulebook slammed on the table (recorded) with a heavy low thud
    hitf('book', '824382', at, 0.9 * g, 0.5, 60, 4500, pre=0.01); place(thump(75, 0.35), at, 0.55 * g); hitf('book', '707336', at + 0.01, 0.35 * g, 0.3, 200, 4500, pre=0.005)
def flipsr(at, g, n_=3, per=0.2):   # pages flipping
    for j in range(n_): pageturn(at + j * per, g * (1 - 0.15 * j), j)
def breaker(at, g, nth=0):   # a bank of factory lights clunking off: a big breaker (recorded) + a low clunk in the hall
    hitH('f2_breaker', '451933', at, 0.75 * g, 0.3, 80, 4500, nth=nth, pre=0.005, sec=1.6, wet=0.3); place(thump(90, 0.2), at, 0.35 * g)
def tvclick(at, g): switch(at, 0.5 * g, '788643'); place(thump(140, 0.06), at, 0.15 * g)   # the boardroom TV
def boxpack(at, g, seed=0): boxdown(at, 0.8 * g, seed); hitf('cardboard', '364932', at + 0.2, 0.35 * g, 0.5, 100, 4000, nth=seed % 3, pre=0.02)
def decal(at, g): hitf('sheets', '435290', at, 0.55 * g, 0.6, 300, 4500, nth=1, pre=0.03); place(knock(1100, 0.04), at + 0.5, 0.15 * g)   # the decal smoothed on
def carpat(at, g): place(modal([310, 720, 1180], [0.04, 0.025, 0.015], [1, 0.5, 0.25], 0.2), at, 0.4 * g); place(thump(130, 0.1), at, 0.3 * g)   # a palm on the carbon bodywork
def glow(a, b, g, f0=110.0):   # the hole/tunnel glowing: a soft tonal hum swelling (harmonic stack, slow wobble)
    drone_(a, b, 0.5 * g, f0, 6, 0.8, 60, 1400, ramp=0.15)
def _peaks(folder, which):   # a recording's loud moments (energy in 50 ms windows), loudest first, 1 s apart
    x = F(folder, which)
    if x is None or len(x) < SR: return x, []
    w = SR // 20; e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same'))[::w]; picks = []
    for i in np.argsort(e)[::-1]:
        if all(abs(i - p) > 20 for p in picks): picks.append(i)
        if len(picks) >= 12: break
    return x, [p * w for p in picks]
def passby(at, g, nth=0, which='150337', pre=1.1, post=0.9, lo=50, hi=4200):   # an F1 V8 screaming past: the nth-loudest moment lands on `at`
    x, P = _peaks('f2_f1', which)
    if x is None or not P: return
    i = P[min(nth, len(P) - 1)]; s = max(0, i - int(pre * SR)); y = x[s:i + int(post * SR)]
    place(fade(band(y, lo, hi), 0.25, 0.35), at - (i - s) / SR, g)
def wrench(at, g, which='33191', dur=0.7, nth=0): hitf('f2_wrench', which, at, 0.55 * g, dur, 150, 4500, nth=nth, pre=0.02)   # the pit air gun
def cork(at, g): hitf('f2_cork', '708201', at, 0.8 * g, 0.5, 150, 4500, pre=0.005)   # the champagne cork
def spray(at, g, dur=0.9):   # the champagne spraying: the fizz (recorded) and a burst of air
    x = sl('f2_fizz', '579105', 0.5, dur, 0.05, 0.3)
    if x is not None: place(band(x, 400, 4500), at, 0.6 * g)
    whoosh(at + 0.1, 0.2 * g, 2, 0.5, 4000)
def trophy(at, g, seed=0):   # a trophy set on the shelf: a metal cup's ring and a wooden knock
    f = rng_f(seed, 0.92, 1.08); place(clink(1500 * f, 0.6), at, 0.12 * g); place(knock(260 * f, 0.12), at, 0.4 * g); place(thump(140, 0.08), at, 0.25 * g)
def gavel72(at, g, which='618138'): gavel_(at, g, which)
def suitcase_down(at, g): place(thump(95, 0.2), at, 0.55 * g); place(knock(420, 0.1), at, 0.35 * g); place(modal([620, 1500], [0.03, 0.015], [1, 0.4], 0.1), at + 0.01, 0.2 * g)
def sizer(at, g): place(clang(520, 0.5), at, 0.18 * g); place(knock(700, 0.06), at, 0.3 * g)   # the metal bag sizer frame knocked
def wheels(a, b, g, which='843826', start=1.0):
    x = sl('f2_suitcase', which, start, b - a, 0.15, 0.25)
    if x is not None: place(band(x, 100, 4200), a, g)
def confetti(at, g):   # the confetti cannon: a pop (recorded) and paper fluttering down
    hitH('f2_confetti', '458398', at, 0.8 * g, 0.3, 100, 4500, pre=0.005, sec=1.2, wet=0.2); place(thump(80, 0.25), at, 0.4 * g)
    flutter(at + 0.15, 0.6 * g, 1.2, 0); flutter(at + 0.5, 0.35 * g, 1.0, 1)
def signswap(at, g): whoosh(at, 0.4 * g, 1, 0.6, 4000); place(thump(100, 0.2), at + 0.3, 0.4 * g); place(clang(380, 0.6), at + 0.3, 0.12 * g)

# ---- (073) shared places and sounds, kept for reuse
# ---- places (beds)
def suit(a, b, g=1.0, start=0.0, breath=1.0):   # inside the helmet on the moon: the suit fan / air flow, his breathing (NO outdoor air)
    if b <= a: return
    ff('f3_suitfan', '378147', a, b, 0.55 * g, 90, 2400, 12.0 + start, 0.3)
    if breath: ff('f3_breath', '788056', a, b, 0.38 * g * breath, 120, 2600, 2.0 + start, 0.3)
    drone_(a, b, 0.05 * g, 118.0, 5, 0.4, 90, 900)   # the fan motor's faint tone
def ctrl(a, b, g=1.0, start=0.0):   # 1971 mission control: the control room's hum, old machines far off, a murmur kept under 1 kHz
    if b <= a: return
    ff('f3_ctrl', '144046', a, b, 0.6 * g, 60, 2500, 5.0 + start, 0.3); ff('f3_oldoffice', '482758', a, b, 0.18 * g, 150, 2000, 20.0 + start, 0.3)
    ff('courtroom', '675168', a, b, 0.22 * g, 120, 900, 30.0 + start, 0.3)
def weighroom(a, b, g=1.0, start=0.0):   # the weigh room: room tone and a clean-room hum
    if b <= a: return
    ff('roomtone', '405052', a, b, 0.55 * g, 60, 1800, 10.0 + start, 0.3); ff('f3_ctrl', '144046', a, b, 0.3 * g, 60, 1500, 40.0 + start, 0.3)
def pad_(a, b, g=1.0, start=0.0):   # the rocket on the pad, far off: a low venting rumble, a light breeze, birds
    if b <= a: return
    ff('truck|tractor', 0, a, b, 0.4 * g, 30, 260, 5.0 + start, 0.4); drone_(a, b, 0.16 * g, 31.0, 8, 0.15, 25, 300)
    ff('wind', 0, a, b, 0.2 * g, 80, 1500, 8.0 + start, 0.4); ff('birds', '377152', a, b, 0.1 * g, 1200, 4500, 40.0 + start, 0.4)
def office71(a, b, g=1.0, start=0.0):   # a 1971 office: room tone, office machines far through the wall, a far street
    if b <= a: return
    ff('roomtone', '405052', a, b, 0.55 * g, 60, 1800, start, 0.3); ff('f3_oldoffice', '482758', a, b, 0.22 * g, 150, 1800, 5.0 + start, 0.3)
    ff('street', 0, a, b, 0.12 * g, 100, 1200, 20.0 + start, 0.3)
def shop(a, b, g=1.0, start=0.0):   # the pro shop workbench: a quiet workshop with small tools far off
    if b <= a: return
    ff('f3_workshop', '675162', a, b, 0.5 * g, 80, 3500, 5.0 + start, 0.3); ff('f3_workshop', '667765', a, b, 0.3 * g, 60, 2000, 10.0 + start, 0.3)
def crew(a, b, g=1.0, start=0.0):   # the crew quarters / suit-up room: room tone, a pipe hum
    if b <= a: return
    ff('roomtone', '405052', a, b, 0.55 * g, 60, 1800, 30.0 + start, 0.3); ff('hum', 0, a, b, 0.2 * g, 60, 900, start, 0.3)
def diag(a, b, g=1.0, start=0.0):   # the trajectory diagram: a quiet studio
    if b <= a: return
    ff('f9_studio', '329550', a, b, 0.5 * g, 60, 2000, 5.0 + start, 0.3); drone_(a, b, 0.06 * g, 98.0, 5, 0.3, 80, 900)
def office21(a, b, g=1.0, start=0.0):   # the 2021 analyst's office: computer fans, the room, keyboards far off
    if b <= a: return
    ff('f3_pcfan', '146951', a, b, 0.4 * g, 80, 2500, 3.0 + start, 0.3); ff('f3_pcfan', '181995', a, b, 0.25 * g, 80, 2000, 5.0 + start, 0.3)
    ff('roomtone', '405052', a, b, 0.4 * g, 60, 1500, 50.0 + start, 0.3)
def pitch(a, b, g=1.0, start=0.0):   # the football pitch: a match crowd, a cheer layer
    if b <= a: return
    ff('f9_stadium', '206003', a, b, 0.6 * g, 150, 3200, 10.0 + start, 0.3); ff('crowd', '264377', a, b, 0.25 * g, 150, 3000, 20.0 + start, 0.3)
def museum73(a, b, g=1.0, start=0.0):   # the golf museum: a gallery hush under 1.4 kHz (no words), soft footsteps
    if b <= a: return
    ff('museum', '580538', a, b, 0.5 * g, 80, 1400, 10.0 + start, 0.3); ff('f3_museum', '563379', a, b, 0.35 * g, 80, 1400, 15.0 + start, 0.3)
    ff('museum', '382321', a, b, 0.3 * g, 100, 3000, 5.0 + start, 0.3)
# ---- the 073 sounds
def quindar(at, g, f=2525.0, dur=0.25):   # a plain sine beep (Quindar-style), soft edges
    t = _t(dur); place(np.sin(2 * np.pi * f * t) * np.clip(t / 0.008, 0, 1) * np.clip((dur - t) / 0.008, 0, 1), at, 0.05 * g)
def squelch_(at, g, which='760245', dur=0.35): hitf('f3_squelch', which, at, 0.4 * g, dur, 300, 3000, pre=0.01)   # radio key release
def muff(folder, which, at, g, dur=0.4, hi=900, nth=0, r=1.0, pre=0.01): hitf(folder, which, at, g, dur, 40, hi, nth=nth, r=r, pre=pre)   # body-conducted
def bthud(at, g, f=95.0, seed=0):   # a body-conducted thud inside the suit: a low tonal thump, a dull knock, a muffled recorded hit
    place(thump(f * rng_f(seed, 0.92, 1.08), 0.25), at, 0.7 * g); place(knock(f * 2.4, 0.15), at, 0.25 * g); muff('impact', -1, at, 0.3 * g, 0.25, 700, nth=seed % 4)
def suitmove(at, g, dur=0.5, nth=0): hitf('sheets', '435290', at, 0.35 * g, dur, 100, 1400, nth=nth, pre=0.04)   # the stiff suit moving (heard inside)
def dust(at, g, seed=0):   # regolith kicked up: felt as a dull scrape and a crunch through the boots / club (no air: low, short)
    muff('f3_sand', '383490', at, 0.6 * g, 0.45, 1200, nth=seed % 5); muff('f6_pebbles', '523388', at + 0.02, 0.35 * g, 0.35, 1100, nth=seed % 4)
    place(thump(80, 0.2), at, 0.4 * g)
def rswish(at, g, which='638884'): hitf('f6_swing', which, at, 0.45 * g, 0.5, 350, 2800, pre=0.15)   # the swing, through the radio
def rclick(at, g, which='622415', nth=0): hitf('f6_hit', which, at, 0.6 * g, 0.3, 350, 2800, nth=nth, pre=0.01)   # the ball click, through the radio
def breathin(at, g, nth=0): hitf('f3_breath', '426297', at, 0.5 * g, 0.9, 120, 2600, nth=nth, pre=0.1)   # one effort breath in the helmet
def scaleclick(at, g, n_=3, per=0.09):   # the weigh scale's needle / beam: little dry clicks and a spring settle
    for j in range(n_): place(tick(2200.0 - 180 * j), at + j * per, 0.35 * g); place(knock(700, 0.04), at + j * per, 0.2 * g)
    place(modal([410, 930], [0.12, 0.06], [1, 0.3], 0.35, False), at + n_ * per, 0.08 * g)
def setdown(at, g, f=260.0, seed=0): place(knock(f * rng_f(seed, 0.9, 1.1), 0.15), at, 0.45 * g); place(thump(120, 0.12), at, 0.35 * g)   # an item on the scale pan
def metal(at, g, f=1700.0, which='682155'): hitf('bearing', which, at, 0.4 * g, 0.4, 300, 4500, pre=0.005); place(clink(f, 0.5), at, 0.06 * g)
def deskslam(at, g):   # Gilruth's palm slamming the desk: a recorded hardcover-on-table slam, a big low thud, a wooden knock
    hitf('book', '824382', at, 0.8 * g, 0.45, 60, 4500, pre=0.01); place(thump(72, 0.35), at, 0.6 * g); place(knock(230, 0.18), at, 0.4 * g)
def putt(at, g): hitf('f6_putt', '119451', at, 0.6 * g, 0.5, 150, 4500, pre=0.02)
def cupdrop(at, g): place(knock(900, 0.06), at, 0.3 * g); place(knock(620, 0.08), at + 0.07, 0.25 * g); place(modal([1400, 2300], [0.05, 0.03], [1, 0.4], 0.2), at + 0.12, 0.12 * g)
def vise(at, g, dur=0.8): hitf('f3_vise', '395882', at, 0.6 * g, dur, 120, 4500, pre=0.02)
def ratchet(at, g, which='551497', dur=0.7): hitf('f3_ratchet', which, at, 0.55 * g, dur, 200, 4500, pre=0.01)
def scoop(at, g): hitf('f6_pebbles', '523388', at, 0.5 * g, 0.5, 200, 4000, pre=0.03)
def locker73(at, g, which='204485', dur=0.8): hitf('f3_locker', which, at, 0.55 * g, dur, 100, 4500, pre=0.02)
def zip_(at, g, which='688589', dur=0.6): hitf('f3_zip', which, at, 0.5 * g, dur, 250, 4500, pre=0.02)
def mouse(at, g, nth=0): hitf('f3_mouse', '678248', at, 0.5 * g, 0.15, 300, 4500, nth=nth, pre=0.005)
def keys(a, b, g, start=3.0): ff('keyboard', 0, a, b, g, 300, 4500, start, 0.05)
def football_kick(at, g): hitf('f9_kick', '555042', at, 0.8 * g, 0.4, 60, 4500, pre=0.01); place(thump(120, 0.12), at, 0.4 * g)
def dribble(at, g, seed=0): place(thump(rng_f(seed, 140, 170), 0.1), at, 0.35 * g); place(knock(rng_f(seed, 420, 520), 0.06), at, 0.15 * g)
def creakchair(at, g): hitf('creak', '590171', at, 0.3 * g, 0.4, 150, 3000, pre=0.02)


# ======================= 081 "He scored a touchdown through a marching band" (college football, 20 Nov 1982) =======================
# NO MUSIC: voice and sound effects only, a place bed under every beat. A packed 1982 concrete bowl: the crowd bed 264377 with cheer
# layers 678541 / 480755 (the good ones; never 563011 / 866009 / 727877), a far breeze; football: the kick-off thump (555042 / 536341 +
# a leather thump), a BALL CATCH and a HAND SLAP on every sideways throw (94647 / 514989 / 445673, 771247), pads and helmets colliding
# (816987 / 813397 + body hits 629977 / 540752 / 496187), grunts, cleats on turf (879242 / 816995), the band running on (group running
# 508410). THE BAND IS NEVER MUSIC: only jostled instruments as single clattering hits (a snare 614402, bass drums 614398 / 235453,
# cymbal crashes 104220 / 614389, brass clatter 165310 / 344421 / 181994, one tuba staccato 374248) and, when he flattens the trombonist
# (the hero moment), ONE squashed TROMBONE HONK (a slice of the single note 722898) in a crash of brass and cymbal. Pea whistles
# (538422 / 218318), the scoreboard buzzer (828060), the press box (room tone 405052, the crowd muffled through the glass, the big
# wooden desk 718357 / 832636), the replay rewind (423874 / 754845), fans arguing (chatter 651364 slowed and muffled under 850 Hz: no words).
# New CC0 previews in /tmp/sfx081 (folders f81_*; sources.txt, every page read).
# Times: beats 0-5 mirror shots_a.js and beats 6-11 shots_b.js (the same word keys, n-th occurrences, fractional fallbacks and offsets,
# and their fixed story times: the burst 33.55 / 0.36 in the hook, the flatten 34.62 / 2.87, the catches, the tackle hits at the throw + 0.01),
# so each hit lands on its frame. The trombonist (30.22-31.61) and the caller (36.06-39.42) get no new hits and the effects dip under them.
D_ = B[-1]['words'][-1]['e'] + 0.35   # the page's DUR (0.35 s after the last word)
T = [B_(i) for i in range(len(B))]
CL = [(w['s'], w['e']) for b_ in B for w in b_['words'] if w.get('speaker') not in (None, 'narrator')]
TR = [(w['s'], w['e']) for b_ in B for w in b_['words'] if w.get('speaker') == 'trombonist']
CA = [(w['s'], w['e']) for b_ in B for w in b_['words'] if w.get('speaker') == 'caller']
CUES = []
def cue(t, s): CUES.append((round(t, 2), s))
X0 = 0.08   # beds overlap each cut by this much
def W(b, w, f, n=1): return wtj(b, w, f, n)
def WE(b, w, n=1):   # a word's end
    c = 0
    for x in B[b]['words']:
        if ''.join(ch for ch in x['w'] if ch.isalnum() or ch in "'-").lower() == w.lower():
            c += 1
            if c == n: return x['e']
    return B[b]['end']
def hitn(folder, which, at, g, dur=0.5, lo=0, hi=4500, nth=0, pre=0.01, r=1.0, pkv=0.5):   # a recorded hit, peak-normalised (the f81 takes differ by 40 dB)
    x = pk(folder, which, dur * r, pre, nth)
    if x is None or not len(x): return
    if r != 1.0: x = rate(x, r)
    x = band(x, lo, hi); place(x / (np.abs(x).max() + 1e-9) * pkv, at - pre, g)
# ---- places (beds)
def bowl(a, b, g=1.0, start=0.0, cheer_=0.35, roar_=0.0):   # the packed 1982 concrete bowl: the crowd, cheer layers, a breeze
    if b <= a: return
    ff('crowd', '264377', a, b, 0.6 * g, 150, 3000, 2.0 + start, 0.3)
    if cheer_ > 0.05: ff('cheer', '678541', a, b, 0.45 * g * cheer_, 150, 3000, 3.0 + start, 0.3)
    if roar_ > 0.05: ff('cheer', '480755', a, b, 0.45 * g * roar_, 150, 3000, 1.0 + start, 0.3)
    ff('wind', '433879', a, b, 0.1 * g, 70, 1200, 20.0 + start, 0.3)
def pressbox(a, b, g=1.0, start=0.0):   # the press box: room tone, the crowd roaring muffled through the glass
    if b <= a: return
    ff('roomtone', '405052', a, b, 0.4 * g, 60, 1500, 15.0 + start, 0.3); ff('crowd', '264377', a, b, 0.55 * g, 150, 1100, 8.0 + start, 0.3)
    ff('cheer', '678541', a, b, 0.4 * g, 150, 1100, 6.0 + start, 0.3)
def argue(a, b, g=1.0, start=0.0):   # fans arguing: chatter slowed and muffled (no words) over the bowl's murmur
    if b <= a: return
    ff('tavern', '651364', a, b, 0.5 * g, 120, 850, 12.0 + start, 0.3, r=0.82); ff('crowd', '264377', a, b, 0.35 * g, 150, 2500, 14.0 + start, 0.3)
def pitch(a, b, g=1.0, start=0.0):   # the analogy: a soccer ground, a smaller crowd, a breeze
    if b <= a: return
    ff('cheer', '480755', a, b, 0.35 * g, 150, 3000, 4.0 + start, 0.3); ff('crowd', '264377', a, b, 0.3 * g, 150, 3000, 16.0 + start, 0.3)
    ff('wind', '433879', a, b, 0.14 * g, 70, 1200, 35.0 + start, 0.3)
# ---- the 081 sounds
def kickoff(at, g, seed=0):   # the kick: a recorded punt on a low leather thump
    hitf('f9_kick|f4_kick', ('555042', '536341')[seed % 2], at, 0.8 * g, 0.3, 70, 4000, pre=0.01)
    place(thump(rng_f(seed, 100, 120), 0.16), at, 0.6 * g); place(knock(rng_f(seed + 1, 250, 300), 0.08), at, 0.25 * g)
def catch(at, g, seed=0):   # a ball caught: a leather smack into the hands (recorded), a low pat
    hitn('f81_catch', ('94647', '514989', '445673')[seed % 3], at, 0.55 * g, 0.22, 150, 4500, nth=seed % 5, pre=0.005)
    place(thump(rng_f(seed, 150, 190), 0.08), at, 0.35 * g)
def slap(at, g, seed=0):   # the hands slapping the ball away sideways: a recorded hand slap
    hitn('f81_slap', '771247', at, 0.5 * g, 0.18, 200, 4500, nth=seed % 9, pre=0.005)
def lateral(at, g, seed=0, fly=0.35):   # one sideways throw: the slap off the hands, a small whoosh, the catch
    slap(at, g, seed); whoosh(at + fly * 0.5, 0.12 * g, -1 - seed % 2, 0.35, 3500); catch(at + fly, g, seed)
def tackle(at, g, seed=0):   # (074) a tackle: a clothed body hit, a heavy body thump on the turf, a grunt
    hitf('f4_tackle', ('629977', '540752', '496187')[seed % 3], at, 0.8 * g, 0.3, 80, 4000, nth=seed % 5, pre=0.01)
    place(thump(rng_f(seed, 70, 85), 0.3), at + 0.02, 0.7 * g); hitf('impact', -1, at + 0.05, 0.25 * g, 0.25, 50, 1600, pre=0.01)
    hitf('f9_ouch|grunt', ('464486', '547209', '874593')[seed % 3], at + 0.03, 0.35 * g, 0.4, 150, 3500, pre=0.02)
def pads(at, g, seed=0):   # pads and helmets colliding: a helmet clash, a clothed body hit, a low thump, a grunt
    hitn('f81_helmet', ('816987', '813397')[seed % 2], at, 0.45 * g, 0.25, 150, 4500, nth=seed % 3, pre=0.005)
    tackle(at + 0.01, 0.8 * g, seed)
def cleats(a, b, g, which='879242', start=0.0, r=1.0): studs(a, b, g, which, start, r)   # cleats on the turf
def pea(at, g, which='538422', dur=0.55): refwhistle(at, 0.7 * g, which, dur); whistle(at, 0.35 * g, dur)
def snare(at, g, seed=0):   # a snare drum knocked: one recorded hit (no roll, no beat)
    hitn('f81_snare', ('614402', '809832')[seed % 2], at, 0.45 * g, 0.3, 150, 4500, nth=seed % 6, pre=0.005)
def bassdrum(at, g, seed=0):   # a bass drum bumped: one recorded hit
    hitn('f81_bass|f7x_drum', ('614398', '235453')[seed % 2], at, 0.55 * g, 0.4, 40, 3000, pre=0.005); place(thump(rng_f(seed, 60, 72), 0.3), at, 0.3 * g)
def cymbal(at, g, seed=0, dur=1.2):   # a cymbal crashing to the turf
    hitn('f81_cymbal', ('614389', '104220')[seed % 2], at, 0.4 * g, dur, 300, 4500, pre=0.005)
def brass(at, g, seed=0, dur=0.8):   # brass instruments clattering together / onto the turf
    hitn('f81_brass', ('165310', '344421', '181994')[seed % 3], at, 0.45 * g, dur, 200, 4500, nth=seed % 4, pre=0.01)
def tuba(at, g): hitn('f81_tuba', '374248', at, 0.3 * g, 0.3, 60, 2500, pre=0.005)   # a tuba bumped: one short blat
def honk(at, g, dur=0.42, r=0.92):   # THE TROMBONE HONK: a squashed slice of the one trombone note, pitched down a touch
    x = sl('f81_trombone', '722898', 0.08, dur * r + 0.05, 0.01, 0.12)   # from the note's attack (the blat)
    if x is None: return
    x = band(rate(x, r), 120, 4000); place(x / (np.abs(x).max() + 1e-9) * 0.5, at, g)
def jostle(a, b, g, seed=0, per=0.32):   # band members jostled running on: irregular single instrument knocks (never a rhythm or a tune)
    rng = np.random.default_rng(seed + 810); t = a + rng.uniform(0.05, 0.2); j = 0
    while t < b:
        k = int(rng.integers(0, 4))
        [snare, bassdrum, brass, lambda at, g_, s: cymbal(at, g_ * 0.6, s, 0.6)][k](t, g * rng.uniform(0.55, 1.0), seed + j)
        t += per * rng.uniform(0.6, 1.6); j += 1
def buzz(at, g, dur=0.9): hitn('f7_board', '828060', at, 0.5 * g, dur, 150, 4000, pre=0.01); buzzer(at, 0.2 * g, dur)   # the scoreboard buzzer
def rewind(at, g, dur=0.7, seed=0):   # the replay spooling back: a tape rewind slice, a whoosh
    x = sl('f81_rewind', ('423874', '754845')[seed % 2], (8.5, 20.0)[seed % 2], dur, 0.05, 0.15)
    if x is not None: x = band(x, 300, 4500); place(x / (np.abs(x).max() + 1e-9) * 0.4, at, g)
    whoosh(at + dur * 0.6, 0.2 * g, -1, 0.5, 3500)
def desk(at, g, seed=0): hitn('f81_desk', ('718357', '832636')[seed % 2], at, 0.6 * g, 0.35, 60, 4000, pre=0.01); place(thump(95, 0.2), at, 0.35 * g)
def chair(at, g): hitf('creak', '590171', at, 0.3 * g, 0.4, 150, 3000, pre=0.02); place(knock(180, 0.15), at + 0.15, 0.3 * g)


# ======================= 083 "Bodyline: The Cricket Team That Bowled At The Batsmen" (the 1932-33 Ashes in Australia) =======================
# NO MUSIC: voice and sound effects only, a place bed under every beat. The 1930s ground (Kingsmead set standing in for Adelaide/Sydney):
# an open-air crowd murmur slowed and muffled under 1.2 kHz (walla 834339 + crowd ambience 324757, no words), the big crowd 264377 when it
# is packed, birds 725201, a breeze; polite 1930s applause (golf claps 479967 / 116769) for runs; cricket: the run-up strides on turf
# (813372), the ball pitching (a dull turf thud), bat on ball (594342 / 141249 + a willow tone), the keeper's gloves (catch 94647 / 514989),
# the BODY HITS kept cartoon: a dull clothed thud (629977 / 540752 + a low thump), a male pain grunt (464486 / 547209), the crowd's gasp
# (480774) and its "ohh" (619007); the riot: fans booing (637443, a parade crowd booing, CC0, page read; 333406 muffled under 900 Hz so its
# curses can't be heard), the 60k crowd's "huuuu" (612131); the committee room and the board room: room tone 405052 + old office machines
# 482758 low, chalk on the slate, the telegram written (pencil 337091 / 336381), the desk slams (718357 / 832636), paper; the telephones
# (handsets 406233 / 467200, the far voices on the line = chatter 651364 slowed and band-limited to a phone line: no words);
# the rule book (page turns 442857 / 215743), the UNFAIR rubber stamp (470710); the tennis court (hits 709048 .. , bounces, a grunt, birds).
# Times mirror shots_a.js (beats 0-5) and shots_b.js (beats 6-11): the same word keys and fractional fallbacks (W = the shot files' wt()).
# The three character lines (jardine ~29.87-31.3, woodfull ~36.57-40.6, official ~46.59-48.9) get the effects dipped under them.
D_ = B[-1]['words'][-1]['e'] + 0.35
T = [B_(i) for i in range(len(B))]
CL = [(w['s'], w['e']) for b_ in B for w in b_['words'] if w.get('speaker') not in (None, 'narrator')]
SPK = {}
for b_ in B:
    for w in b_['words']:
        s_ = w.get('speaker')
        if s_ not in (None, 'narrator'): SPK.setdefault(s_, []).append((w['s'], w['e']))
CUES = []
def cue(t, s): CUES.append((round(t, 2), s))
X0 = 0.08
def W(b, w, f, n=1): return wtj(b, w, f, n)
def hitn(folder, which, at, g, dur=0.5, lo=0, hi=4500, nth=0, pre=0.01, r=1.0, pkv=0.5):
    x = pk(folder, which, dur * r, pre, nth)
    if x is None or not len(x): return
    if r != 1.0: x = rate(x, r)
    x = band(x, lo, hi); place(x / (np.abs(x).max() + 1e-9) * pkv, at - pre, g)
# ---- places (beds)
def crowd33(a, b, g=1.0, start=0.0, fill=1.0, big=0.0):   # the 1930s crowd: a murmur under 1.2 kHz (no words); big = the packed ground
    if b <= a: return
    ff('f1_walla', '834339', a, b, 0.5 * g * fill, 120, 1200, 3.0 + start, 0.3, 0.85)
    ff('f9_stadium', '324757', a, b, 0.4 * g * fill, 120, 1500, 10.0 + start, 0.3)
    if big > 0.05: ff('crowd', '264377', a, b, 0.5 * g * big, 150, 2600, 6.0 + start, 0.3)
def ground(a, b, g=1.0, start=0.0, fill=1.0, big=0.0, birds=1.0):   # the ground by day: the crowd, birdsong, a breeze
    if b <= a: return
    crowd33(a, b, g, start, fill, big)
    ff('birds', '725201', a, b, 0.2 * g * birds, 1000, 4500, 20.0 + start, 0.3)
    ff('wind', '433879', a, b, 0.14 * g, 70, 1200, 5.0 + start, 0.3)
def office33(a, b, g=1.0, start=0.0):   # a 1930s committee room: room tone, old office machines far off, the crowd through the window
    if b <= a: return
    ff('roomtone', '405052', a, b, 0.55 * g, 60, 1800, start, 0.3); ff('f3_oldoffice', '482758', a, b, 0.2 * g, 150, 1800, 5.0 + start, 0.3)
    ff('f1_walla', '834339', a, b, 0.18 * g, 120, 700, 15.0 + start, 0.3, 0.85)
def court(a, b, g=1.0, start=0.0):   # a grass tennis court: birds, a breeze, a small crowd murmuring far off
    if b <= a: return
    ff('birds', '725201', a, b, 0.3 * g, 1000, 4500, 40.0 + start, 0.3); ff('wind', '433879', a, b, 0.14 * g, 70, 1200, 25.0 + start, 0.3)
    ff('f9_stadium', '324757', a, b, 0.28 * g, 120, 1400, 30.0 + start, 0.3)
# ---- the 083 sounds
def batknock(at, g, seed=0, big=False):   # BAT ON BALL: a recorded willow knock (594342), a willow tone, a body
    hitf('f1_cricket', '594342', at, 0.85 * g, 0.22, 150, 4500, nth=seed % 7, pre=0.006)
    place(modal([780, 1230, 1890, 2650], [0.03, 0.02, 0.012, 0.008], [1, 0.6, 0.35, 0.2], 0.25), at, (0.4 if big else 0.28) * g)
    place(thump(150, 0.09), at, (0.45 if big else 0.3) * g)
    if big: hitf('f1_cricket', '141249', at, 0.4 * g, 0.25, 150, 4500, nth=seed % 5, pre=0.006)
def pitchb(at, g, seed=0):   # the ball pitching on the hard pitch: a dull turf thud and a small leather knock
    place(thump(rng_f(seed, 120, 140), 0.1), at, 0.5 * g); place(knock(rng_f(seed + 3, 380, 440), 0.06), at, 0.25 * g)
    hitf('impact', '708769', at, 0.25 * g, 0.12, 100, 2600, nth=seed % 4, pre=0.005)
def glove(at, g, seed=0):   # the ball into the keeper's or a fielder's gloves: a leather smack (recorded) and a low pat
    hitn('f81_catch', ('94647', '514989', '445673')[seed % 3], at, 0.5 * g, 0.22, 150, 4500, nth=seed % 5, pre=0.005)
    place(thump(rng_f(seed, 150, 190), 0.08), at, 0.3 * g)
def bodythud(at, g, seed=0, grunt_=True):   # a ball into the body (cartoon): a dull clothed thud, a low thump, a male pain grunt
    hitf('f4_tackle', ('629977', '540752', '496187')[seed % 3], at, 0.6 * g, 0.25, 80, 3200, nth=seed % 5, pre=0.01)
    place(thump(rng_f(seed, 68, 80), 0.32), at + 0.01, 0.75 * g)
    if grunt_: hitf('f9_ouch', ('464486', '547209')[seed % 2], at + 0.08, 0.45 * g, 0.45, 150, 3500, pre=0.02)
def bonk(at, g):   # the ball off the side of a head (cartoon, no crack): a hollow knock, a thud
    place(knock(330, 0.2), at, 0.55 * g); place(thump(95, 0.25), at, 0.6 * g); hitf('impact', '799644', at, 0.3 * g, 0.2, 80, 2500, pre=0.005)
def cgasp(at, g, dur=1.2): hitf('f6_gasp', '480774', at, g, dur, 150, 3500, pre=0.05)   # the crowd's sharp intake
def ohh(at, g, dur=1.4): crowdgroan(at, g, '619007', dur)   # the crowd's disappointed "ohh"
def claps33(at, g, dur=2.0, which='479967', nth=0):   # polite 1930s applause (golf-crowd claps), its own fade
    x = pk('f1_applause|applause', which, dur, 0.1, nth)
    if x is not None: place(fade(band(x, 200, 4200), 0.15, min(0.8, dur / 2)), at - 0.1, g)
def stride(at, g, seed=0):   # one running stride on turf
    place(thump(rng_f(seed, 70, 90), 0.14), at, 0.4 * g); hitf('f9_run', '813372', at, 0.45 * g, 0.18, 100, 3800, nth=seed % 8, pre=0.01)
def runup(a, b, g, per=0.36, seed=0):   # the bowler's run-up: strides speeding into the crease
    t = a; j = 0
    while t < b - 0.05: stride(t, g * (0.6 + 0.4 * (t - a) / max(0.1, b - a)), seed + j); t += per * (1 - 0.25 * (t - a) / max(0.1, b - a)); j += 1
def release(at, g): whoosh(at + 0.05, 0.25 * g, -1, 0.35, 3800); place(thump(90, 0.12), at - 0.05, 0.3 * g)   # the arm over, the front foot down
def whizz(at, g): whoosh(at, 0.3 * g, 1, 0.4, 4200)   # the ball past the chin
def booing(a, b, g, start=0.0):   # fans booing: the recorded parade crowd booing (637443), the curses recording muffled (no words heard)
    ff('boo', '637443', a, b, 0.9 * g, 120, 2600, 30.0 + start, 0.25)
    ff('boo', '333406', a, b, 0.35 * g, 120, 850, 0.5 + start, 0.2)
def phonevoices(a, b, g, seed=0):   # a voice squawking down the line: chatter slowed, band-limited like a telephone (no words)
    x = sl('tavern', '651364', 20.0 + 7 * seed, (b - a) / 0.9 + 0.1, 0.1, 0.2)
    if x is not None: place(fade(norm(band(rate(x, 0.9), 450, 2400))[: int((b - a) * SR)], 0.1, 0.2), a, 0.25 * g)
def chalk(at, g, dur=0.5, seed=5): scratch(at, 0.9 * g, dur, seed)   # chalk on the slate
def tap(at, g, f=900.0): place(knock(f, 0.05), at, 0.35 * g)   # a knuckle / finger tap
def chip83(at, g, ok=None):   # an overlay pill popping on (+ a soft ding if it is a tick, a low buzz if it is a cross)
    popfx(at, 0.5 * g, 560.0)
    if ok is True: place(ding(1320.0, 0.3, 0.6), at + 0.08, 0.15 * g)
    if ok is False: place(thump(140, 0.15), at + 0.06, 0.3 * g); place(knock(210, 0.1), at + 0.06, 0.2 * g)

# ---- [0] HOOK "Try batting when the bowler is aiming at your body, not the stumps. England did it on purpose, for a whole series, just to stop one man."
# A0a (0): the short ball rears off the pitch and thuds into Bradman's chest at HIT0 = 0.42 (released at -0.2, pitched ~0.15); a frozen beat;
# he doubles over, straightens at 2.15; A0b (England - 0.1): the leg trap forming (fielders trot in); A0c (one - 0.16): snap onto Bradman.
HIT0 = 0.42; A0B = W(0, 'England', 0.53) - 0.1; A0C = W(0, 'one', 0.92) - 0.16
ground(0.0, A0B + X0, 1.0, 0.0, 1.0, 0.4)
whizz(0.05, 0.6); pitchb(0.15, 0.8, 0); bodythud(HIT0, 1.0, 0); cgasp(HIT0 + 0.12, 0.55)
place(thump(105, 0.15), HIT0 + 0.95, 0.3); rustle(HIT0 + 0.95, 0.3, 0.5, 1)   # he doubles over
rustle(2.15, 0.25, 0.5, 1, 2); ohh(HIT0 + 1.0, 0.35)   # he straightens; the home crowd's "ohh"
ground(A0B - X0, T[1] + X0, 1.0, 12.0, 1.0, 0.3); whoosh(A0B, 0.14, 0, 0.5, 3000)
studs(A0B + 0.05, A0C + 0.3, 0.3, '879242', 3.0, 0.9)   # the fielders trotting into the trap
whoosh(A0C, 0.2, 2, 0.4, 3500); place(thump(120, 0.08), A0C + 0.1, 0.15)
cue(0.0, 'hook A0a: ground bed (walla 834339 + crowd 324757 + 264377); ball whizz, pitch %.2f, BODY THUD %.2f (tackle 629977 + thump + grunt 464486), gasp 480774; A0b %.2f fielders trot (879242); A0c %.2f' % (0.15, HIT0, A0B, A0C))

# ---- [1] "In nineteen thirty-two, England toured Australia. And Australia had Don Bradman, who scored runs like nobody in history."
# A1a (b1): the England team walk out of the pavilion toward the camera (applause); A1b (And - 0.1): Bradman strokes three balls, the board climbs
A1B = W(1, 'And', 0.42) - 0.1; HITS1 = [W(1, 'Bradman', 0.6) + 0.1, W(1, 'runs', 0.78) + 0.05, W(1, 'history', 0.95) - 0.05]
ground(T[1] - X0, A1B + X0, 1.0, 20.0, 1.0, 0.2); chip83(T[1] + 0.05, 0.5)   # AUSTRALIA 1932 label
claps33(T[1] + 0.1, 0.45, 2.4, '479967'); studs(T[1], A1B, 0.35, '816995', 2.0, 0.85)   # walking out (applause)
ground(A1B - X0, T[2] + X0, 1.0, 30.0, 1.0, 0.5); whoosh(A1B, 0.14, 1, 0.5, 3000)
for j, h in enumerate(HITS1):
    batknock(h, 0.85, j, big=True); claps33(h + 0.25, 0.32, 1.3, '116769' if j % 2 else '479967', j)
    if h + 0.6 < T[2]: place(modal([310, 690, 1240], [0.05, 0.03, 0.02], [1, 0.6, 0.4], 0.25), h + 0.55, 0.2)   # a number plate hung
cue(T[1], 'beat 1: A1a walk out, applause 479967, footsteps 816995; A1b %.2f: three big bat knocks %s (594342 + 141249), claps, plates' % (A1B, ' '.join('%.2f' % h for h in HITS1)))

# ---- [2] "Nobody could get him out. So England's captain, Douglas Jardine, made a plan with his fastest bowler, Harold Larwood."
# A2a (b2): a bowler leaps and appeals at AP = out - 0.15, the umpire shakes his head; A2b (So - 0.08): the committee room: Jardine at the slate,
# snap in on 'Douglas', a tap on 'plan' (the fielders chalked on as the slate fills), Larwood tosses the ball on 'fastest' (catch +0.8)
AP = W(2, 'out', 0.13) - 0.15; A2B = W(2, 'So', 0.22) - 0.08; DOUG = W(2, 'Douglas', 0.39); PLAN = W(2, 'plan', 0.6); FAST = W(2, 'fastest', 0.72)
ground(T[2] - X0, A2B + X0, 1.0, 40.0, 1.0, 0.4)
stride(AP, 0.5, 3); place(thump(95, 0.15), AP + 0.42, 0.45); hitf('ooh', '264376', AP + 0.05, 0.4, 1.2, 150, 3500, pre=0.05)   # the leap and appeal
claps33(AP + 0.8, 0.3, 1.2, '116769', 2)   # the home crowd's relief
office33(A2B - X0, T[3] + X0, 1.0); whoosh(A2B, 0.12, 2, 0.5, 3000); whoosh(DOUG - 0.02, 0.1, 0, 0.3, 3000)
tap(PLAN, 0.7, 760.0); chalk(PLAN + 0.1, 0.55, 0.5, 5); chalk(PLAN + 0.7, 0.5, 0.45, 7); chalk(FAST + 0.5, 0.45, 0.4, 9); sparkle(PLAN + 0.05, 0.2)
whoosh(FAST + 0.2, 0.06, 1, 0.3, 3000); glove(FAST + 0.8, 0.4, 1)   # the ball tossed and caught in his hand
place(knock(220, 0.12), T[3] - 0.5, 0.2)   # the chalk put down
cue(T[2], 'beat 2: A2a appeal %.2f (stride, landing, ooh 264376), relief claps; A2b %.2f committee room (roomtone 405052 + old office 482758 + walla through the window), tap/chalk %.2f, toss + catch %.2f' % (AP, A2B, PLAN, FAST + 0.8))

# ---- [3] "Bowl short and fast, straight at the body. Then pack fielders close on one side, waiting for the batsman to fend it off."
# A3a (b3): over Larwood's shoulder: the run-up (1.2 s), the release on REL0 = short + 0.05, the ball pitches, it rears past the chest at HITB = body + 0.05
# and into the keeper's gloves; A3b (Then - 0.08): five fielders run in and crouch (j0 = pack - 0.05 + 0.16 i, 1.35 s each); the fend at FD = fend + 0.02,
# the ball looped to the diving fielder (caught ~FD + 0.5, dust at FD + 0.52); the fielders cheer, the crowd groans
REL0 = W(3, 'short', 0.05) + 0.05; HITB = W(3, 'body', 0.3) + 0.05; A3B = W(3, 'Then', 0.4) - 0.08; PACK = W(3, 'pack', 0.44); FD = W(3, 'fend', 0.9) + 0.02
ground(T[3] - X0, A3B + X0, 1.0, 50.0, 0.9, 0.3); whoosh(T[3], 0.12, 0, 0.5, 3000)
runup(T[3] - 0.15, REL0, 0.7, 0.33, 10); release(REL0, 1.0)
pitchb(REL0 + 0.5 * (HITB - REL0), 0.9, 1); whizz(HITB, 0.9); glove(HITB + 0.35, 0.55, 0)
ground(A3B - X0, T[4] + X0, 1.0, 60.0, 0.9, 0.3); whoosh(A3B, 0.12, 1, 0.5, 3000)
for i in range(5): studs(PACK - 0.05 + 0.16 * i, PACK + 1.25 + 0.16 * i, 0.16, '816995', 4.0 + 2 * i, 1.0)   # five fielders running in
release(FD - 0.62, 0.6); pitchb(FD - 0.3, 0.6, 2); batknock(FD, 0.6, 3, big=False)   # the fend off the chest
place(thump(80, 0.3), FD + 0.5, 0.5); rustle(FD + 0.5, 0.35, 0.4, 1, 3); glove(FD + 0.48, 0.5, 2)   # the diving catch
hooray(FD + 0.7, 0.3); ohh(FD + 0.55, 0.3)
cue(T[3], 'beat 3: A3a run-up, release %.2f, pitch, whizz %.2f, keeper glove; A3b %.2f fielders run in (816995 x5), fend knock %.2f, dive + catch %.2f, cheer / ohh' % (REL0, HITB, A3B, FD, FD + 0.5))

# ---- [4] "In Adelaide, a ball smashes into Australia's captain, Bill Woodfull, right over the heart." jardine: "Well bowled, Harold!"
# A4a (b4): the packed ground from behind Larwood at the top of his run (he runs in); A4b (ball - 0.06): the ball thuds into Woodfull's chest at
# HIT4 = smashes + 0.08 (released HIT4 - 0.62); he doubles over; A4c (Well - 0.1): Jardine close: his line (effects dip)
A4B = W(4, 'ball', 0.13) - 0.06; HIT4 = W(4, 'smashes', 0.17) + 0.08; A4C = W(4, 'Well', 0.72) - 0.1
ground(T[4] - X0, A4B + X0, 1.0, 70.0, 1.0, 1.0); chip83(T[4] + 0.05, 0.5)   # ADELAIDE label; a packed ground
runup(T[4] + 0.1, A4B, 0.55, 0.34, 20)
ground(A4B - X0, A4C + X0, 1.0, 80.0, 1.0, 0.9); whoosh(A4B, 0.12, 0, 0.4, 3000)
release(HIT4 - 0.62, 0.8); pitchb(HIT4 - 0.3, 0.8, 3); bodythud(HIT4, 1.1, 1); cgasp(HIT4 + 0.12, 0.6)
ohh(HIT4 + 0.9, 0.45); place(thump(100, 0.15), HIT4 + 1.0, 0.25); rustle(HIT4 + 1.0, 0.3, 0.5, 1, 4)   # he doubles over
booing(HIT4 + 1.6, A4C + 0.2, 0.35)   # the crowd turns
ground(A4C - X0, T[5] + X0, 0.8, 90.0, 0.9, 0.6); booing(A4C, T[5] + X0, 0.3, 4.0); whoosh(A4C, 0.1, 2, 0.4, 3000)
cue(T[4], 'beat 4: A4a packed ground, run-up; A4b %.2f release, pitch, BODY THUD %.2f (540752 + grunt 547209), gasp, ohh, booing rises (637443); A4c %.2f Jardine (dipped)' % (A4B, HIT4, A4C))

# ---- [5] "Fifty thousand fans nearly riot. So when England's manager comes to say sorry, Woodfull tells him," woodfull: "There are two teams..."
# A5a (b5): fans on their feet shouting and shaking fists; A5b (So - 0.08): the members' gate: the manager walks up, offers his hand on 'sorry' - 0.1;
# A5c (There - 0.1): Woodfull close: his line (effects dip)
A5B = W(5, 'So', 0.23) - 0.08; OFFER = W(5, 'sorry', 0.4) - 0.1; A5C = W(5, 'There', 0.55) - 0.1
ground(T[5] - X0, A5B + X0, 1.0, 100.0, 1.0, 1.0); booing(T[5] - X0, A5B + X0, 1.0, 10.0)
hitf('f9_groan', '612131', T[5] + 0.2, 0.55, 1.6, 150, 3000, pre=0.1); boo(T[5] + 0.3, 0.25, 1.4, 1)   # the riot: yelling, booing
for j in range(3): place(thump(110 + 10 * j, 0.1), T[5] + 0.25 + 0.22 * j, 0.15)   # fans jumping to their feet
ground(A5B - X0, T[6] + X0, 0.8, 110.0, 0.9, 0.6); booing(A5B - X0, A5C, 0.35, 40.0)
whoosh(A5B, 0.12, 1, 0.5, 3000); steps(A5B + 0.05, OFFER - 0.15, 0.3, 0, 4.0, 1.0, 'footsteps_forest')   # the manager walking up on the grass
rustle(OFFER, 0.35, 0.45, 1, 5)   # the hand offered
booing(A5C, T[6] + X0, 0.2, 60.0)
cue(T[5], 'beat 5: A5a riot (booing 637443 + 333406 muffled, yelling 612131); A5b %.2f the manager walks up (452064), offers %.2f; A5c %.2f Woodfull (dipped)' % (A5B, OFFER, A5C))

# ---- [6] "The next day, a ball fractures the wicketkeeper's skull. Australia's cricket bosses send a furious telegram to London." official: "This
# bowling is unsportsmanlike!" "Soon even the two governments are arguing about it."  B6a (b6): Oldfield hooks, the ball flies off the edge (HIT6 - 0.08)
# into the side of his head at HIT6 = fractures + 0.05: a freeze, he sinks holding his head, the bat falls (from HIT6 + 0.55, lands ~ + 0.42);
# B6b ("Australia's" - 0.08): the board room: the official writes the telegram, SLAMS the desk (SLAM + 0.09), lifts the telegram (UP);
# B6c (This - 0.1): his line, a thump on 'unsportsmanlike' (dipped); B6d (Soon - 0.1): two politicians on telephones, shouting
HIT6 = W(6, 'fractures', 0.1) + 0.05; B6B = W(6, "Australia's", 0.26) - 0.08; SLAM = W(6, 'furious', 0.4) - 0.05; UP = W(6, 'London', 0.5) - 0.1
B6C = W(6, 'This', 0.53) - 0.1; TH = W(6, 'unsportsmanlike', 0.66) - 0.1; B6D = W(6, 'Soon', 0.8) - 0.1
ground(T[6] - X0, B6B + X0, 1.0, 120.0, 0.9, 0.5); whoosh(T[6], 0.12, 0, 0.5, 3000)
release(HIT6 - 0.7, 0.6); pitchb(HIT6 - 0.4, 0.6, 4); batknock(HIT6 - 0.08, 0.55, 5); bonk(HIT6, 0.9); hitf('f9_ouch', '464486', HIT6 + 0.1, 0.4, 0.45, 150, 3500, nth=1, pre=0.02)
cgasp(HIT6 + 0.15, 0.6); ohh(HIT6 + 0.9, 0.35); rustle(HIT6 + 0.6, 0.3, 0.6, 1, 6)   # he sinks
place(knock(420, 0.1), HIT6 + 0.97, 0.35); place(thump(130, 0.1), HIT6 + 0.97, 0.3); place(knock(380, 0.06), HIT6 + 1.1, 0.15)   # the bat lands on the grass
office33(B6B - X0, B6D + X0, 1.0, 20.0); whoosh(B6B, 0.12, 1, 0.5, 3000)
pencil(B6B + 0.2, 0.6, min(0.9, SLAM - 0.3 - B6B), 1); pencil(B6B + 1.15, 0.5, max(0.2, SLAM - 0.3 - B6B - 1.0), 2)   # writing the telegram
desk(SLAM + 0.09, 1.0, 0); rustle_(UP + 0.05, 0.35, 0.4, 2)   # SLAM; the telegram lifted
hitf('paper', '414555', B6C + 0.3, 0.3, 0.4, 200, 4000, pre=0.02); desk(TH, 0.5, 1)   # shaking the telegram; the thump on 'unsportsmanlike' (dipped under his line)
office33(B6D - X0, T[7] + X0, 1.0, 30.0); whoosh(B6D, 0.12, 2, 0.5, 3000)
receiver(B6D + 0.1, 0.45, True); receiver(B6D + 0.45, 0.4, True)   # both phones up
phonevoices(B6D + 0.5, T[7] - 0.05, 0.9, 0); phonevoices(B6D + 0.8, T[7] - 0.05, 0.8, 1)
cue(T[6], 'beat 6: B6a edge %.2f, BONK %.2f (knock + thump + grunt 464486), gasp, bat lands %.2f; B6b %.2f board room, pencil writing, DESK SLAM %.2f (718357), telegram %.2f; B6c %.2f desk %.2f (dipped); B6d %.2f phones up (406233), voices down the line (651364 slowed, 450-2400 Hz)' % (HIT6 - 0.08, HIT6, HIT6 + 0.97, B6B, SLAM + 0.09, UP, B6C, TH, B6D))

# ---- [7] "So was any of this even allowed?"  B7 (b7): the umpire with the laws open, scratching his head, a shrug on 'allowed'
ALW = W(7, 'allowed', 0.7)
ground(T[7] - X0, T[8] + X0, 0.9, 140.0, 0.8, 0.0); whoosh(T[7], 0.12, 1, 0.5, 3000)
for j in range(3): hitf('sheets', '435290', T[7] + 0.15 + 0.22 * j, 0.15, 0.18, 300, 4000, nth=j, pre=0.01)   # scratching his head
rustle(ALW, 0.3, 0.5, 1, 7); hitf('paper', '414555', T[7] + 0.05, 0.2, 0.3, 200, 4000, nth=1, pre=0.02)
cue(T[7], 'beat 7: B7 umpire scratching (sheets), shrug %.2f' % ALW)

# ---- [8] "You see, nothing in the rules said a bowler had to aim at the stumps. Bouncing it at the batsman was fine, and so was putting most of
# your fielders on one side. And there were no helmets yet."  B8a (b8): the book insert, the page turns on 'rules', pills AIM AT THE STUMPS? (said)
# and NOT IN THE RULES; B8b (Bouncing - 0.1): a bouncer past Bradman's chin (release HB - 0.7, past at HB = fine - 0.25), BOUNCERS tick (fine - 0.15);
# B8c (putting - 0.12): overhead of the leg trap, the ring and ONE SIDE tick; B8d (And#2 - 0.08): Bradman knocks his cap (helmets - 0.09, + 0.36), NO HELMETS
RUL = W(8, 'rules', 0.12); SAID = W(8, 'said', 0.16); B8B = W(8, 'Bouncing', 0.37) - 0.1; HB = W(8, 'fine', 0.5) - 0.25; B8C = W(8, 'putting', 0.6) - 0.12
B8D = W(8, 'and', 0.86, 2) - 0.08; HEL = W(8, 'helmets', 0.92)
ground(T[8] - X0, B8B + X0, 0.9, 150.0, 0.8, 0.0)
pageturn(RUL - 0.05, 0.9, 1); chip83(SAID, 0.6); chip83(SAID + 0.12, 0.6, False)
ground(B8B - X0, B8C + X0, 1.0, 160.0, 0.9, 0.3); whoosh(B8B, 0.12, 0, 0.5, 3000)
release(HB - 0.7, 0.7); pitchb(HB - 0.35, 0.7, 5); whizz(HB, 1.0); glove(HB + 0.3, 0.45, 1); cgasp(HB + 0.1, 0.35, 0.9); chip83(W(8, 'fine', 0.5) - 0.15, 0.55, True)
ground(B8C - X0, B8D + X0, 1.0, 170.0, 0.9, 0.2); whoosh(B8C, 0.12, 1, 0.5, 3000); chip83(B8C + 0.3, 0.55, True)   # ONE SIDE tick
ground(B8D - X0, T[9] + X0, 0.9, 180.0, 0.8, 0.0); whoosh(B8D, 0.12, 2, 0.4, 3000); whoosh(HEL - 0.02, 0.08, 0, 0.3, 3000)
tap(HEL - 0.09, 0.6, 520.0); tap(HEL + 0.36, 0.5, 500.0); chip83(HEL - 0.05, 0.55, False); hitf('gulp', -1, HEL + 0.55, 0.35, 0.4, 150, 4000, pre=0.02)
cue(T[8], 'beat 8: B8a page turn %.2f (442857), pills %.2f; B8b %.2f bouncer release/pitch/whizz %.2f, glove, tick; B8c %.2f tick; B8d %.2f cap knocks %.2f/%.2f, NO HELMETS, gulp' % (RUL, SAID, B8B, HB, B8C, B8D, HEL - 0.09, HEL + 0.36))

# ---- [9] "It's like a tennis player who stops aiming at the court, and starts serving at your face."  B9a (b9): the server bounces the ball
# (every 0.748 s), turns his racket on 'court'; B9b (starts - 0.1): the serve at SV = serving - 0.05 straight at the receiver's face, he ducks (DUCK = face - 0.15)
CRT = W(9, 'court', 0.52); B9B = W(9, 'starts', 0.69) - 0.1; SV = W(9, 'serving', 0.76) - 0.05; DUCK9 = W(9, 'face', 0.9) - 0.15
court(T[9] - X0, T[10] + X0, 1.0); whoosh(T[9], 0.12, 1, 0.5, 3000)
tb = T[9] + np.pi / 4.2
while tb < CRT - 0.05: bnc(tb, 0.7, int(tb * 10)); tb += np.pi / 4.2
whoosh(CRT + 0.2, 0.1, 0, 0.35, 3500); rustle(CRT + 0.1, 0.2, 0.4, 1, 8)   # the racket turned on him
whoosh(B9B, 0.12, 2, 0.4, 3000); thock(SV, 0.9, 2); whoosh(DUCK9 + 0.12, 0.35, 1, 0.45, 4200)
rustle(DUCK9, 0.35, 0.4, 1, 9); hitf('ooh', '264376', DUCK9 + 0.2, 0.3, 1.1, 150, 3500, pre=0.05)
cue(T[9], 'beat 9: court bed (birds, breeze, far crowd); ball bounces, racket turned %.2f; B9b %.2f SERVE %.2f (tennis hit, no grunt), ball over his head %.2f, ooh' % (CRT, B9B, SV, DUCK9 + 0.12))

# ---- [10] "It worked. England won four matches to one, and Bradman's average fell from about a hundred to fifty-six. Then the rules changed.
# Aiming at the body became unfair, and only two fielders could stand behind the batsman on that side."  B10a (b10): England celebrate at the board
# (ENGLAND 4 AUSTRALIA 1 pill at England + 0.2); B10b (Bradman's - 0.1): Bradman looks up, the average pill falls from 100 to 56 (fell .. fifty-six + 0.3);
# B10c (Then - 0.1): the umpire with the new laws, the UNFAIR stamp at ST = unfair - 0.08; B10d (only - 0.1): three fielders walk off, ONLY 2 BEHIND pill
E10 = W(10, 'England', 0.07); B10B = W(10, "Bradman's", 0.22) - 0.1; F0 = W(10, 'fell', 0.3); F1 = W(10, 'fifty-six', 0.38) + 0.3
B10C = W(10, 'Then', 0.48) - 0.1; ST = W(10, 'unfair', 0.7) - 0.08; B10D = W(10, 'only', 0.75) - 0.1; GO = W(10, 'two', 0.78)
ground(T[10] - X0, B10B + X0, 1.0, 190.0, 1.0, 0.4); whoosh(T[10], 0.12, 0, 0.5, 3000)
hooray(T[10] + 0.4, 0.55); claps33(T[10] + 0.5, 0.35, 2.0, '479967', 1)
for i in range(5): place(thump(rng_f(i, 90, 110), 0.12), T[10] + 0.5 + 0.1 * i + 0.9, 0.18)   # the team hopping
chip83(E10 + 0.2, 0.55)
ground(B10B - X0, B10C + X0, 0.8, 200.0, 0.7, 0.0); whoosh(B10B, 0.12, 1, 0.5, 3000); chip83(B10B + 0.3, 0.45)
nt = 8
for j in range(nt): place(tick(2200.0 - 90 * j), F0 + (F1 - F0) * j / (nt - 1), 0.3)   # the average ticking down
place(thump(95, 0.2), F1 + 0.02, 0.35); sigh(F1 + 0.1, 0.25)
ground(B10C - X0, B10D + X0, 0.8, 210.0, 0.7, 0.0); whoosh(B10C, 0.12, 2, 0.5, 3000); pageturn(B10C + 0.15, 0.6, 0)
rstamp(ST, 1.0)   # UNFAIR
ground(B10D - X0, T[11] + X0, 0.9, 220.0, 0.8, 0.0); whoosh(B10D, 0.12, 0, 0.5, 3000)
studs(B10D + 0.05, T[11], 0.2, '816995', 8.0, 0.75); chip83(GO, 0.55)   # three fielders walking away; ONLY 2 BEHIND
cue(T[10], 'beat 10: B10a cheer 480755 + claps, pill; B10b %.2f average ticks %.2f-%.2f; B10c %.2f page, UNFAIR STAMP %.2f (470710); B10d %.2f walking off, pill %.2f' % (B10B, F0, F1, B10C, ST, B10D, GO))

# ---- [11] "Smart tactics, or just plain cheating?"  B11a (b11): Jardine taps his temple (Smart + 0.05, taps); B11b (or - 0.08): Woodfull folds his arms
B11B = W(11, 'or', 0.45) - 0.08; SM = W(11, 'Smart', 0.05)
ground(T[11] - X0, D_, 0.8, 230.0, 0.8, 0.0); whoosh(T[11], 0.12, 1, 0.5, 3000)
tap(SM + 0.3, 0.4, 1100.0); tap(SM + 0.82, 0.35, 1100.0)
whoosh(B11B, 0.1, 2, 0.4, 3000); rustle(B11B + 0.25, 0.35, 0.5, 1, 10)
cue(T[11], 'beat 11: B11a temple taps %.2f; B11b %.2f arms folded' % (SM + 0.3, B11B))

# ---- per-beat trims (dB)
TRIM = {0: 0.0, 1: 0.0, 2: 0.0, 3: 0.0, 4: 0.0, 5: 0.0, 6: 0.0, 7: 0.0, 8: 0.0, 9: 0.0, 10: 0.0, 11: 0.0}
TG = np.ones(len(fx))
for i, b_ in enumerate(B):
    a_ = int(max(0, b_['start'] - 0.05) * SR); z_ = int(((B[i + 1]['start'] - 0.05) if i + 1 < len(B) else D_ + 1) * SR)
    TG[a_:z_] = 10 ** (TRIM.get(i, 0.0) / 20)
TG[int((D_ + 1) * SR):] = TG[int((D_ + 1) * SR) - 1]
k_ = int(0.25 * SR); TG = np.convolve(np.pad(TG, (k_, k_), mode='edge'), np.ones(k_) / k_, 'same')[k_:-k_]; fx *= TG
cue(0.0, 'per-beat trims (dB): ' + ' '.join(f'{i}:{v:+.1f}' for i, v in TRIM.items()))

# ---- the character lines: the effects dip under them (no cue lands there)
DIP = np.ones(len(fx))
SPANS = [(v[0][0], v[-1][1]) for v in SPK.values()]   # jardine, woodfull, the official
for a, b in SPANS:
    i0, i1 = int((a - 0.12) * SR), int((b + 0.1) * SR)
    DIP[i0:i1] = np.minimum(DIP[i0:i1], 0.4)
DIP = np.convolve(DIP, np.ones(int(0.08 * SR)) / int(0.08 * SR), 'same'); fx *= DIP
cue(CL[0][0] if CL else 0, 'character lines %s: effects dipped to 0.4' % ', '.join('%.2f-%.2f' % p for p in SPANS))

fx[int(D_ * SR):] = 0
print('cues:'); [print(f'  {t:6.2f}  {s}') for t, s in sorted(CUES)]

# ---- mouth.json: per-frame voice level for each speaker that has a moving mouth (jardine, woodfull, the official); an existing one is kept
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
if os.path.exists(f'{here}/mouth.json') and not os.environ.get('MOUTH_WRITE'): print('mouth.json kept (the shots own it; MOUTH_WRITE=1 rewrites it)')
else: json.dump(mouth, open(f'{here}/mouth.json', 'w'))
# ---- level and mix
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
venv = lp(np.abs(pad(voice)), int(0.05 * SR)); vref = np.percentile(venv[venv > 1e-5], 90) if (venv > 1e-5).any() else 1.0
duck = 1 - DUCK * np.clip(venv / (vref * 0.35), 0, 1); k_ = int(0.03 * SR); duck = np.minimum(duck, lp(duck, k_))   # 081: effects give way to every word (~-4 dB, 30 ms), so no hit masks one
sfx = 0.24 * np.tanh(fx[:N] * duck * 0.15 / 0.24)   # george 29 Nov: effects a little under the narration
mix = pad(voice) + sfx   # NO music (george 28 Dec): effects and ambience only
end = int(D_ * SR); k = int(0.25 * SR); mix[end - k:end] *= np.linspace(1, 0, k) ** 2; mix[end:] = 0   # the video ends 0.3 s after the last word: the beds fade out under it
mix[:int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))   # and 5 ms in
# a zero-latency peak limiter (on the few transient peaks, mostly voice plosives and hits) so loudnorm reaches -14 LUFS under -1.5 dBTP
def tpk(x, k=4):   # per-sample true-peak magnitude (4x band-limited upsampling), so inter-sample overs get limited too
    X = np.fft.rfft(x); Y = np.zeros(len(x) * k // 2 + 1, complex); Y[:len(X)] = X
    return np.abs(np.fft.irfft(Y, len(x) * k) * k).reshape(-1, k).max(1)
ab = tpk(mix); thr = np.percentile(ab, 99.0)   # 057: 99.0 (QA balance ~9 LU at -14 LUFS); 056: 98.5 (99.6 left loudnorm at -14.7); 047: 99.6 (99.9 left loudnorm at -14.6); 046: limit only the top 0.1 % (the Chatterbox take is denser than Kokoro: a fixed 0.27*max squashed every syllable)
W = int(0.004 * SR)
pk_ = np.lib.stride_tricks.sliding_window_view(np.pad(ab, (W, W), mode='edge'), 2 * W + 1).max(1)[:len(mix)]   # look 4 ms both ways
gl_ = np.minimum(1, thr / (pk_ + 1e-9)); gl_ = np.minimum(gl_, np.convolve(gl_, np.ones(W) / W, 'same')); mix *= gl_
g = 1 / (tpk(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('effects RMS per beat (dB):', ' '.join(f'{i}:{db(sfx[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
if FELLBACK: print('fallbacks:', ', '.join(sorted(FELLBACK)))
if MISSING: print('WARNING: no recordings in', ', '.join(sorted(MISSING)), f'under {lib.root}: those cues were skipped (does EP/assets.txt fetch sfx-v1?)')
