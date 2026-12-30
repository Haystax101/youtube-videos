"""Voice + recorded CC0 sound design for "He won Olympic gold swimming underwater for half the race" (071, Daichi Suzuki and David
Berkoff, the 1988 Seoul Olympic 100 m backstroke: the underwater hook, the hall and the backstroke rule, the 1980s discovery and the
tank diagram, the Berkoff Blastoff, the world record in the heats and the furious coach, Suzuki training alone at dawn, the final (the
start signal, both men vanishing under, Suzuki surfacing at 30 m, the TV booth), the last length and the touch, the rule book and the
waves diagram, the SURFACE BY 10 METRES stamp and the lane-rope marker, the race-walk analogy, the Tokyo press room, the empty pool).
NO MUSIC (RULEBOOK section 7): voice and sound effects only, a place bed under every beat (a big reverberant 1988 natatorium: pool
water and air, lanes of swimmers, the stands' murmur and far cheering; UNDERWATER: a hydrophone pool bed with the hall muffled to
~450 Hz above it; the empty pool at dawn; a diagram tank; the TV commentary booth with the hall through the glass; the federation
office; an athletics stadium; a press room). Recorded effects on every action: the start beep, push-off and dive splashes, dolphin-kick
thrums (the signature, at the kick rate), backstroke hand entries, lane-rope slaps, the TOUCH PAD hit, results-board beeps and buzzer,
crowd roars and an ovation, whistles (the official, the coach, the race-walk judge), the goggles' snap, a stopwatch click, page turns,
the stamp, the marker sliding, track footsteps and the sprint, press-camera shutters and flashes. Times mirror shots_a.js / shots_b.js
(the same word keys and fractional fallbacks), so each splash, touch and flash lands on its frame.
Extra CC0 Freesound previews come from SFX_EXTRA (colon-separated roots: /tmp/sfx071 for 071's folders f7_* (sources.txt with titles
and descriptions, every page read), then /tmp/sfx069 .. /tmp/sfx047); a folder's files are pooled across the library and every extra
root. Cues name their recording by Freesound id (F(folder, 'ID')). Banned ids (pipeline/sfxlib.py: 160423, 691975, 178525, 400589) never load.
Levels as 069: effects 0.24*tanh(fx*0.15/0.24) under the narration, beds x0.55, CUE scales all cues; the effects dip to 0.4 under the
two character lines (the coach ~26.60-27.9, the commentator ~38.96-39.9 (Jett timeline)). The music stem (score.py writes silence) is not mixed.
mouth.json is kept when it exists (the shots own it; MOUTH_WRITE=1 rewrites it). Prints the cue list and the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav (+ mouth.json only if missing)"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=71, root=(os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx')).rstrip('/'))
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
CUE = 1.12  # all cue gains (071: 1.12 with the per-beat trims for ~8.5 LU voice over effects on this Jett take; 069: 1.5 for ~8.5 LU voice over effects (QA-style) on the louder Jett take (1.05 on Michael); 065: 0.92 tuned for ~8.5 LU voice over effects; 061: 0.86 for ~9 LU on the Chatterbox take); tools/qa.py wants the voice >= 8 LU over music + effects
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
XL = [Sfx(SR, seed=56 + j, root=r.rstrip('/')) for j, r in enumerate(os.environ.get('SFX_EXTRA', '/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047').split(':')) if r and os.path.isdir(r)]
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


# ======================= 071 "He won Olympic gold swimming underwater for half the race" (Daichi Suzuki, Seoul 1988) =======================
# NO MUSIC: voice and sound effects only. New CC0 Freesound previews in /tmp/sfx071 (folders f7_*; sources.txt with titles and
# descriptions, each page read): an indoor public pool and a swim meet (natatorium walla, splashes, shouts), a swim-match start
# beep, dives and push-off splashes, a person swimming (arm strokes), hand slaps on water, underwater pool recordings, big sporting
# crowds cheering/roaring, a stopwatch/timer beep and a buzzer (the results board), 1980s film-camera shutters and flashes (the press
# room), an athletics stadium (the race-walk analogy), running footsteps, a rubber snap (the goggles), water lapping in a tank.
# The underwater shots muffle the hall (crowd and pool cut to ~450 Hz under the underwater bed); the dolphin kicks are low thrums at
# the swimmers' kick rate (SE.kick 2.3 Hz), the backstroke hand entries at SE.backstroke's 0.75 Hz (two hands: every 0.67 s).
# The two character lines (the coach ~26.60-27.9, the commentator ~38.96-39.9 (Jett timeline)) get no new cues and the effects dip under them.
D_ = B[-1]['words'][-1]['e'] + 0.35   # pool.html's DUR (0.35 s after the last word)
def hall(x, sec=2.0, wet=0.35):   # the natatorium's long tiled reverb on a hit (tail kept)
    if x is None: return None
    return reverb(np.pad(x, (0, int(sec * SR))), SR, sec, wet)
def hitH(folder, which, at, g, dur=0.6, lo=0, hi=4500, nth=0, r=1.0, pre=0.04, sec=2.0, wet=0.35):   # a recorded hit in the big hall
    x = pk(folder, which, dur * r, pre, nth)
    if x is None: return
    if r != 1.0: x = rate(x, r)
    place(hall(band(x, lo, hi), sec, wet), at - pre, g)
# ---- places (beds)
def natbed(a, b, g=1.0, start=0.0, crowd=1.0, under=0.0):   # the 1988 Olympic natatorium: pool water, a swim meet's walla and
    # shouts, a big crowd murmur; under > 0 muffles it all (the camera underwater) and lays the underwater bed on top
    if b <= a: return
    hi = 4200 if not under else 450; k = 1.0 if not under else 0.55
    ff('f7_pool', '495399', a, b, 0.45 * g * k, 80, min(hi, 3800), 5.0 + start, 0.3)                 # the pool hall: water, air, people
    ff('f7_meet', '342376', a, b, 0.4 * g * k, 120, min(hi, 3800), 2.0 + start * 0.5, 0.3)          # lanes of swimmers splashing
    if crowd:
        ff('f7_meet', '764934', a, b, 0.4 * g * crowd * k, 120, min(hi, 1800), 20.0 + start, 0.3)   # a competition crowd (muffled)
        ff('crowd', '264377', a, b, 0.35 * g * crowd * k, 150, min(hi, 1200), 30.0 + start, 0.3, 0.9) # the stands' murmur (no words)
        ff('f7_roar', '385920', a, b, 0.18 * g * crowd * k, 150, min(hi, 1500), 3.0 + start * 0.3, 0.3) # far cheering and clapping
    if under: underbed(a, b, g * under, start)
def underbed(a, b, g=1.0, start=0.0):   # under the water: a pool recorded underwater, bubbles
    if b <= a: return
    ff('f7_under', '706430', a, b, 0.75 * g, 60, 2200, 3.0 + start, 0.25)
    ff('f7_under', '209459', a, b, 0.35 * g, 100, 3000, 1.0 + start, 0.25)
def dawnbed(a, b, g=1.0, start=0.0):   # the empty pool at dawn: still water lapping the gutters, the hall's air
    if b <= a: return
    ff('f7_pool', '417517', a, b, 0.6 * g, 80, 3500, 10.0 + start, 0.3); ff('f7_laps', '119001', a, b, 0.35 * g, 100, 3500, 2.0 + start, 0.3)
def tankbed(a, b, g=1.0, start=0.0):   # the diagram tank: water lapping in a tank, a quiet room
    if b <= a: return
    ff('f7_laps', '817173', a, b, 0.6 * g, 80, 3500, 2.0 + start, 0.3); ff('roomtone', '405052', a, b, 0.4 * g, 60, 1500, 20.0 + start, 0.3)
def boothbed(a, b, g=1.0, start=0.0):   # the TV commentary booth: its room tone, the hall roaring through the glass
    if b <= a: return
    ff('f9_studio', '329550', a, b, 0.5 * g, 60, 2000, 10.0 + start, 0.25)
    ff('f7_meet', '764934', a, b, 0.5 * g, 120, 700, 40.0 + start, 0.25); ff('f7_roar', '486202', a, b, 0.35 * g, 120, 600, 2.0 + start, 0.25)
def officebed71(a, b, g=1.0, start=0.0):   # the swimming federation's office: room tone, the pool far off through the wall
    if b <= a: return
    ff('roomtone', '405052', a, b, 0.65 * g, 60, 1500, 40.0 + start, 0.3); ff('f7_meet', '764934', a, b, 0.2 * g, 120, 500, 50.0 + start, 0.3)
def trackbed(a, b, g=1.0, start=0.0):   # the athletics stadium (race walking)
    if b <= a: return
    ff('f7_stadium', '640053', a, b, 0.75 * g, 80, 1600, 5.0 + start, 0.3)   # (its talk muffled: no words)
def pressbed(a, b, g=1.0, start=0.0):   # the Tokyo press room: room tone, reporters murmuring (muffled: no words)
    if b <= a: return
    ff('roomtone', '405052', a, b, 0.5 * g, 60, 1500, 10.0 + start, 0.3); ff('f1_walla', '834339', a, b, 0.35 * g, 150, 1000, 20.0 + start, 0.3)
def emptybed(a, b, g=1.0, start=0.0):   # the empty pool at the end: still water, the hall's air
    if b <= a: return
    ff('f7_pool', '417517', a, b, 0.5 * g, 80, 3200, 30.0 + start, 0.4); ff('f7_laps', '119001', a, b, 0.3 * g, 100, 3200, 8.0 + start, 0.4)
# ---- the 071 sounds
def thrum(at, g, seed=0):   # one DOLPHIN KICK underwater (the signature): a low body whomp and a recorded underwater swirl
    f = rng_f(seed, 0.9, 1.1); place(thump(52 * f, 0.32), at, 0.8 * g); place(thump(95 * f, 0.12), at + 0.02, 0.25 * g)
    x = sl('f7_under', '706430', 6.0 + (seed % 7) * 1.3, 0.35, 0.05, 0.2)
    if x is not None: place(band(x, 60, 650), at - 0.05, 0.55 * g)
def kicks(a, b, g, rate_=2.3, dt=0.0, seed=0):   # SE.kick's downbeats (sin((t + dt) * 2.3 * TAU) peaks) from a to b
    k = int(np.floor((a + dt) * rate_ - 0.25)); j = 0
    while True:
        t = (k + 0.25) / rate_ - dt
        if t >= b - 0.05: break
        if t >= a: thrum(t, g * (0.85 + 0.15 * ((j + seed) % 2)), seed + j); j += 1
        k += 1
def stroke(at, g, seed=0, far=0.0, hall_=True):   # one backstroke hand entry: a recorded swimming stroke splash, a small slap
    x = pk('f7_swim', '438845', 0.35, 0.03, seed % 8)
    if x is None: return
    x = band(x, 150 if not far else 200, 4200 if not far else 2500)
    place(hall(x, 1.6, 0.3) if hall_ else x, at - 0.03, g * (1 - 0.5 * far))
def strokes(a, b, g, rate_=0.75, ph=0.0, seed=0, far=0.0, hall_=True):   # SE.backstroke: hands enter at a = 0 and pi
    per = 0.5 / rate_; k = int(np.ceil((a * rate_ + ph / (2 * np.pi)) * 2)); j = 0
    while True:
        t = (k / 2 - ph / (2 * np.pi)) / rate_
        if t >= b - 0.05: break
        if t >= a: stroke(t, g * (0.8 + 0.2 * ((j + seed) % 2)), seed + j, far, hall_); j += 1
        k += 1
def flutter71(a, b, g, start=0.0):   # a flutter kick fizzing at the surface: a recorded swimmer's splashing
    x = sl('f7_swim', '438845', start, b - a, 0.1, 0.15)
    if x is not None: place(band(x, 200, 3500), a, 0.5 * g)
def startbeep(at, g):   # the START: the swim-match start beep through the hall's speakers (recorded) + a tonal horn beep, hall tail
    hitH('f7_beep', '396450', at, 0.9 * g, 0.6, 300, 4500, pre=0.01, sec=2.2, wet=0.35)
    t = _t(0.42); y = sum(np.sin(2 * np.pi * 880 * h * t) / h for h in (1, 2, 3)) * np.clip(t / 0.005, 0, 1) * np.clip((0.42 - t) / 0.03, 0, 1)
    place(hall(band(y, 300, 3500), 2.2, 0.3), at, 0.12 * g)
def pushoff(at, g, seed=0, far=0.0):   # a backstroker springing off the wall: a recorded dive/push splash, the hall's tail
    hitH('f7_dive|splash', ('637823', '438844', '529793')[seed % 3], at, g * (1 - 0.45 * far), 0.8, 120, 4200 if not far else 2600, nth=0, pre=0.05, sec=1.8, wet=0.3)
def surfaceup(at, g, seed=0):   # breaking through the surface: a recorded splash out of the water, a bubble rush before it
    hitH('splash', ('454337', '696201')[seed % 2], at, 0.8 * g, 0.6, 120, 4200, nth=seed % 3, pre=0.03, sec=1.6, wet=0.25)
    bubbles(at - 0.25, 0.25 * g, 4, seed + 40, 450, 800)
def slapw(at, g, nth=0): hitH('f7_swim', '637974', at, 0.6 * g, 0.25, 150, 4200, nth=nth, pre=0.01, sec=1.4, wet=0.25)   # a hand slapping water
def ropeslap(at, g, seed=0):   # water slapping the lane rope's plastic floats: a hollow plastic knock and a little slap
    f = rng_f(seed, 0.9, 1.1); place(knock(720 * f, 0.12), at, 0.3 * g); place(knock(1080 * f, 0.08), at + 0.03, 0.18 * g)
    slapw(at - 0.01, 0.4 * g, seed % 5)
def ropeslaps(a, b, g, per=0.42, seed=0):
    t = a + 0.1; j = 0
    while t < b - 0.1: ropeslap(t, g * (0.7 + 0.3 * (j % 2)), seed + j); t += per * rng_f(seed + j, 0.8, 1.25); j += 1
def touchpad(at, g):   # the TOUCH: fingertips slamming the electronic touch pad: a hard plastic thud, a slap, the pad's ring
    place(thump(105, 0.18), at, 0.7 * g); place(modal([340, 610, 980, 1500], [0.05, 0.03, 0.02, 0.012], [1, 0.6, 0.35, 0.2], 0.3), at, 0.45 * g)
    slapw(at, 0.8 * g, 2); hitf('impact', -1, at, 0.3 * g, 0.15, 120, 3500, pre=0.005)
def boardbeeps(at, g, n_=3, per=0.14, f=1320.0):   # the results board lighting: electronic beeps (recorded timer beep + tonal)
    for j in range(n_):
        t = _t(0.09); y = np.sin(2 * np.pi * f * t) * np.clip(t / 0.003, 0, 1) * np.clip((0.09 - t) / 0.01, 0, 1)
        place(hall(y, 1.2, 0.25), at + j * per, 0.14 * g)
    hitf('f7_board', '536422', at, 0.45 * g, 0.3, 300, 4500, pre=0.005)
def boardbuzz(at, g): hitH('f7_board', '828060', at, 0.4 * g, 0.5, 200, 4000, pre=0.01, sec=1.8, wet=0.3)   # the board's record buzzer
def roar71(at, g, which='486202', dur=2.4, nth=0, hi=3500): hitH('f7_roar', which, at, g, dur, 150, hi, nth=nth, pre=0.2, sec=1.5, wet=0.2)
def ovation(at, g, dur=2.5): roar71(at, g, '752053', dur)   # a standing ovation (cheering + applause)
def whistle71(at, g, nth=0, which='218318', dur=0.6): hitH('f9_whistle', which, at, 0.6 * g, dur, 400, 4500, nth=nth, pre=0.02, sec=1.8, wet=0.3)
def snap71(at, g): hitf('f7_snap', '187354', at, 0.55 * g, 0.2, 200, 4500, pre=0.005); place(knock(900, 0.04), at, 0.12 * g)   # goggles snapped on
def swclick(at, g):   # a 1980s stopwatch: the crown click (tonal) + a recorded stopwatch tick
    place(modal([2900, 4100], [0.004, 0.003], [1, 0.5], 0.03, False), at, 0.35 * g); place(knock(1500, 0.03), at + 0.005, 0.2 * g)
    hitf('stopwatch', 0, at, 0.4 * g, 0.08, 500, 4500, pre=0.005)
def shutter(at, g, seed=0):   # a press photographer's film camera: shutter + flash (recorded)
    hitf('f7_camera', ('745481', '232130')[seed % 2], at, 0.55 * g, 0.35, 300, 4500, pre=0.01)
def runsteps(a, b, g, per=0.3, seed=0, folder='f7_run', which='476697'):   # shoes on the track
    t = a; j = 0
    while t < b - 0.05: hitf(folder, which, t, g * (0.8 + 0.2 * (j % 2)), 0.18, 120, 4000, nth=(seed + j) % 8, pre=0.01); t += per; j += 1
def banner(at, g): hitf('sheets', '435290', at, 0.6 * g, 0.9, 200, 4000, pre=0.05); cloth(at + 0.3, 0.35 * g, 0.5, 2)   # the banner unrolled
def chip(at, g, f=660.0): popfx(at, 0.6 * g, f); sparkle(at + 0.02, 0.4 * g, 1568.0)   # a label / arrow popping on

# ---- shot timing (from shots_a.js / shots_b.js: the same word keys and fallbacks)
T0, T1, T2, T3, T4, T5, T6, T7, T8, T9, T10, T11, T12 = (B_(i) for i in range(13))
A0B = wtj(0, 'by', 0.26) - 0.04; A0C = wtj(0, 'And', 0.62) - 0.2; A0D = wtj(0, 'doing', 0.78) - 0.12; Thalf = wtj(0, 'half', 0.48); Tbeat0 = wtj(0, 'beat', 0.69)
A1B = wtj(1, 'along', 0.42) - 0.08; A1C = wtj(1, "That's", 0.75) - 0.1; Ttop1 = wtj(1, 'top', 0.53)
A2B = wtj(2, 'something', 0.4) - 0.1; A2C = wtj(2, 'Kicking', 0.55) - 0.1; A2D = wtj(2, 'faster', 0.7) - 0.05; Tnot = wtj(2, 'noticed', 0.3); Tstr = wtj(2, 'strange', 0.42)
Tpush3 = wtj(3, 'dolphin', 0.32) - 0.2; A3B = Tpush3 + 0.16; A3C = wtj(3, 'for', 0.52) - 0.1; A3D = wtj(3, 'People', 0.69) - 0.05; Tbb = wtj(3, 'Berkoff', 0.72, 2); Tbl = wtj(3, 'Blastoff', 0.82)
A4A = T4 - 0.08; A4B = wtj(4, 'smashed', 0.26) - 0.1; Trec = wtj(4, 'record', 0.45); A4C = wtj(4, 'Get', 0.66) - 0.12
A5A = T5 - 0.06; A5B = wtj(5, 'had', 0.48) - 0.05; A5C = wtj(5, 'for', 0.85) - 0.1; Tdai = wtj(5, 'Daichi', 0.27); Tyr = wtj(5, 'years', 0.88)
Tgo = wtj(6, 'final', 0.1) + 0.06; B6B = wtj(6, 'disappeared', 0.2) + 0.12; B6C = wtj(6, 'Suzuki', 0.33) - 0.07; B6D = wtj(6, 'metres', 0.6) - 0.21
Tsf = wtj(6, 'metres', 0.6) + 0.04; Tbk = wtj(6, 'Berkoff', 0.73); Tbs = wtj(6, 'longer', 0.82) + 0.22; B6E = wtj(6, 'Where', 0.85) - 0.21
B7B = wtj(7, 'reached', 0.35) - 0.07; Ttt = wtj(7, 'touched', 0.58); B7C = wtj(7, 'by', 0.75) - 0.25; Tfp = wtj(7, 'fingertip', 0.85)
B8A = T8 + 0.22; Tpg = wtj(8, 'rules', 0.1); B8B = wtj(8, 'how', 0.2) + 0.5; Tq0 = wtj(8, 'far', 0.3); B8C = wtj(8, 'On', 0.45) - 0.05; B8D = wtj(8, 'Underneath', 0.8) - 0.12
Twv = wtj(8, 'waves', 0.65); Tnw = wtj(8, "aren't", 0.9)
B9A = T9 - 0.05; Tim = wtj(9, 'rule', 0.3) + 0.06; B9B = Tim - 0.42; B9C = wtj(9, 'within', 0.55) - 0.15; Ttn = wtj(9, 'ten', 0.65); Tff = wtj(9, 'fifteen', 0.92)
B10A = T10 - 0.05; B10B = wtj(10, 'wrote', 0.4) - 0.05; Tsp = wtj(10, 'allowed', 0.75) - 0.2; Trq = wtj(10, 'run', 0.95)
B11A = T11 - 0.05; B11B = wtj(11, 'became', 0.33) + 0.35
FLASH = sorted([B11A + 0.35, wtj(11, 'Suzuki', 0.2), wtj(11, 'head', 0.45) + 0.05, wtj(11, 'sport', 0.6), wtj(11, 'Japan', 0.9) + 0.05, wtj(11, 'whole', 0.8) - 0.05])
B12 = T12 - 0.15; Twd = wtj(12, 'Would', 0.04)
CL = [(w['s'], w['e']) for b_ in B for w in b_['words'] if w.get('speaker') not in (None, 'narrator')]   # the character lines' words
CO = [(w['s'], w['e']) for w in B[4]['words'] if w.get('speaker') == 'coach']; CM = [(w['s'], w['e']) for w in B[6]['words'] if w.get('speaker') == 'commentator']
CUES = []
def cue(t, s): CUES.append((round(t, 2), s))
X0 = 0.08   # beds overlap each cut by this much

# ---- [0] HOOK "This swimmer won Olympic gold by staying underwater for nearly half the race. And the man he beat was doing exactly the same thing."
natbed(0.0, T1 - 0.05 + X0, 1.0, 0.0, crowd=0.8, under=1.0)   # A0a-A0d all underwater: the hall muffled above, the underwater bed
kicks(0.0, T1 - 0.05, 1.0, seed=0)   # Suzuki's dolphin kicks (2.3 Hz thrums)
strokes(0.2, T1 - 0.05, 0.22, 0.75, 0.0, 0, far=1.0, hall_=False)   # the backstrokers' arms splashing ON the surface above (muffled, far)
bubbles(0.15, 0.25, 6, 4, 420, 750); bubbles(A0B + 0.1, 0.2, 5, 7, 450, 800)
whoosh(A0B + 0.5, 0.25, 0, 0.5, 2500); chip(Thalf, 0.8, 620.0)   # the race bar fills to HALF on 'half'
bubbles(Tbeat0 - 0.05, 0.3, 6, 9, 380, 700); kicks(A0C, T1 - 0.05, 0.55, dt=0.11, seed=5)   # Berkoff grinning, kicking too
cue(0.0, 'hook: UNDERWATER bed (706430 + 209459) with the hall muffled to 450 Hz (pool 495399, swim meet 342376/764934, crowd 264377); dolphin-kick THRUMS every 0.43 s; far surface strokes; bubbles; race-bar whoosh, HALF pop %.2f; Berkoff bubbles %.2f, his kicks join' % (Thalf, Tbeat0))

# ---- [1] "In backstroke, you swim on your back, along the top of the water. That's the whole idea."
natbed(T1 - 0.05 - X0, T2 - 0.05 + X0, 1.0, 10.0, crowd=0.6)   # crossfade up into the hall
hitf('f7_under', '209459', T1 - 0.12, 0.3, 0.4, 200, 2500, pre=0.02)   # breaking up out of the water (the crossfade)
strokes(T1 - 0.05, A1C, 0.75, 0.75, 0.4 * 2 * np.pi, 1)   # the backstroker windmilling: a hand enters every 0.67 s
flutter71(T1, A1C, 0.6, 3.0); chip(Ttop1 + 0.02, 0.6, 560.0)   # ON TOP arrow pops on 'top'
whistle71(A1C + 0.15, 0.35, 0, '817398', 0.35); strokes(A1C, T2 - 0.05, 0.6, 0.75, 1.3, 4, far=0.5)   # the official on deck: a short toot, points as a swimmer passes
cue(T1, 'beat 1: natatorium bed (crowd 0.6); backstroke hand entries (438845) %.2f-%.2f, flutter kick; ON TOP pop %.2f; official\'s short whistle 817398 %.2f' % (T1, A1C, Ttop1, A1C + 0.15))

# ---- [2] (1980s) "But in the nineteen eighties, swimmers noticed something strange. Kicking underwater was faster than swimming on top."
natbed(T2 - 0.05 - X0, A2C + X0, 0.9, 20.0, crowd=0.4); whoosh(T2 - 0.12, 0.2, 0, 0.6, 3000)
ropeslaps(T2, A2C, 0.5, 0.5, 3)   # two swimmers hanging on the wall by the lane rope
hitf('f7_under', '209459', Tnot - 0.35, 0.45, 0.8, 100, 1800, pre=0.05); thrum(Tnot - 0.2, 0.6, 2); thrum(Tnot + 0.23, 0.5, 3)   # a kicker passes under them
chip(Tnot + 0.05, 0.4, 700.0); cloth(Tnot, 0.3, 0.3, 1); place(knock(800, 0.05), Tstr, 0.12)   # heads turn; he points down
tankbed(A2C - X0, T3 - 0.05 + X0, 1.0, 0.0)   # A2c the diagram tank
strokes(A2C, T3 - 0.05, 0.6, 0.75, 0.0, 6, hall_=False); flutter71(A2C, T3 - 0.05, 0.4, 8.0)   # the surface swimmer churning
kicks(A2C, T3 - 0.05, 0.6, seed=8); whoosh(A2D + 0.05, 0.3, 1, 0.7, 3500); chip(A2D + 0.3, 0.4, 740.0)   # the kicker pulls ahead, speed arrows
cue(T2, 'beat 2: hall at the wall (crowd 0.4), lane-rope slaps; kicker passes under %.2f (underwater swirl + thrums), heads turn; TANK (817173 + room tone) %.2f: surface strokes vs kick thrums; pull-ahead whoosh %.2f' % (Tnot - 0.35, A2C, A2D + 0.05))

# ---- [3] "An American called David Berkoff could dolphin kick under the surface for most of a length. People called it the Berkoff Blastoff."
natbed(T3 - 0.05 - X0, A3B + X0, 1.0, 30.0, crowd=0.7); ropeslaps(T3, Tpush3, 0.4, 0.45, 6)   # A3a Berkoff in the backstroke start, grinning
cloth(Tpush3 - 0.35, 0.3, 0.3, 2); pushoff(Tpush3 + 0.22, 1.0, 0)   # he pushes off (the splash fx at push + 0.22)
natbed(A3B - X0, A3C + X0, 1.0, 35.0, crowd=0.7, under=1.0); kicks(A3B, A3C, 1.0, seed=11); bubbles(A3B + 0.05, 0.3, 6, 12, 400, 750)   # A3b underwater glide and kick
natbed(A3C - X0, T4 - 0.05 + X0, 1.0, 40.0, crowd=1.0)   # A3c from the stands; A3d the crowd
strokes(A3C, A3D, 0.35, 0.75, 0.0, 9, far=0.6); kicks(A3C, A3D, 0.35, seed=13)   # the others on top, his shadow under (faint thrums)
banner(Tbb - 0.15, 0.8); cheer(Tbl + 0.05, 0.18, '480755', 1.2); roar71(B[3]['words'][-1]['e'] - 0.05, 0.5, '480765', 1.5)   # BERKOFF BLASTOFF unrolled; the cheer swells after 'Blastoff' (not over it)
cue(T3, 'beat 3: hall; Berkoff at the wall, PUSH-OFF splash 637823 %.2f; underwater %.2f (thrums, bubbles); from the stands; BANNER unroll %.2f; cheer on Blastoff, ROAR 480765 after it %.2f' % (Tpush3 + 0.22, A3B, Tbb - 0.15, B[3]['words'][-1]['e'] - 0.05))

# ---- [4] (1988) "At the Seoul Olympics, he smashed the world record in the heats. / Get back on top of the water!"
natbed(A4A - X0, A4C + X0, 1.0, 50.0, crowd=0.9); whoosh(A4A - 0.05, 0.2, 0, 0.6, 3000)
strokes(A4A, A4B, 0.45, 0.75, 0.0, 14, far=0.5); strokes(A4A + 0.2, A4B, 0.35, 0.8, 1.0, 17, far=0.7)   # A4a the heat racing (wide)
touchpad(A4B + 0.25, 0.7); ropeslap(A4B + 0.4, 0.5, 2)   # A4b Berkoff at the wall
boardbeeps(Trec - 0.05, 0.8, 3); roar71(Trec + 0.1, 0.35, '486202', 1.0, hi=2500)   # 54.51 WR fills on 'record', the crowd jumps
slapw(Trec + 0.1, 0.6, 1)   # he punches the air, water flying
natbed(A4C - X0, T5 - 0.06 + X0, 1.0, 60.0, crowd=0.8)   # A4c the furious coach on deck (his line: effects dipped)
whistle71(A4C - 0.05, 0.35, 0, '218318', 0.3)   # a blast on his whistle just before he shouts (before the first word)
cue(T4, 'beat 4: hall loud (crowd 0.9); the heat racing, strokes; TOUCH %.2f; board BEEPS %.2f, ROAR 486202 (hi 2.5 kHz) on "record"; coach whistle %.2f, his line %.2f-%.2f (bed only, ducked)' % (A4B + 0.25, Trec - 0.05, A4C - 0.05, CO[0][0] if CO else 0, CO[-1][1] if CO else 0))

# ---- [5] "But a Japanese swimmer, Daichi Suzuki, had been training the very same trick for years."
dawnbed(A5A - X0, A5B + X0, 1.0, 0.0); whoosh(A5A - 0.08, 0.2, 0, 0.6, 3000)   # A5a dawn, the empty pool
snap71(Tdai, 1.0); place(knock(900, 0.04), Tdai + 0.05, 0.1)   # snaps his goggles on 'Daichi'
pushoff(A5B - 0.15, 0.45, 1)   # he goes under (the cut on 'had')
underbed(A5B - X0, A5C + X0, 1.0, 8.0); dawnbed(A5B - X0, A5C + X0, 0.25, 5.0); kicks(A5B, A5C, 1.0, seed=20); bubbles(A5B + 0.1, 0.3, 5, 21, 420, 760)   # A5b kicking under at dawn
dawnbed(A5C - X0, T6 - 0.05 + X0, 1.0, 10.0); strokes(A5C, T6 - 0.05, 0.3, 0.75, 0.0, 22, far=0.4)   # A5c his coach on deck, stopwatch
swclick(Tyr, 1.0); place(tick(2300.0), Tyr + 0.35, 0.12)   # the stopwatch clicks on 'years'
cue(T5, 'beat 5: empty pool at dawn (417517 + laps 119001); GOGGLES snap 187354 %.2f; under at dawn %.2f (thrums, bubbles); STOPWATCH click %.2f' % (Tdai, A5B, Tyr))

# ---- [6] "In the final, both men disappeared under the water. Suzuki stayed down for about thirty metres. Berkoff, even longer. / Where have they gone?"
natbed(T6 - 0.05 - X0, B6B + X0, 1.0, 70.0, crowd=0.75); whoosh(T6 - 0.12, 0.2, 0, 0.6, 3000)   # B6a the eight finalists at the wall: a hush
startbeep(Tgo, 0.7)   # the START signal on 'final'
for i, j in enumerate((2, 3, 4, 5, 6)): pushoff(Tgo + 0.035 * ((j * 37) % 5) + 0.42, 0.45 if j in (4, 5) else 0.3, i, far=0.0 if j in (4, 5) else 0.4)   # they spring back and vanish
roar71(Tgo + 0.3, 0.4, '480765', 2.0, nth=1, hi=2500)   # the crowd swells
natbed(B6B - X0, B6D + X0, 1.0, 75.0, crowd=1.0, under=1.0)   # B6b/B6c underwater: both kicking toward the lens (the hall muffled)
kicks(B6B, B6D, 1.0, seed=30); kicks(B6B, B6D, 0.6, dt=0.13, seed=37)   # Suzuki, and Berkoff (+0.13)
bubbles(B6B + 0.05, 0.3, 6, 31, 400, 760); bubbles(B6C + 0.1, 0.25, 5, 33, 420, 780)
chip(wtj(6, 'thirty', 0.55) - 0.05, 0.45, 600.0)   # the 30 M chip
natbed(B6D - X0, B6E + X0, 1.1, 80.0, crowd=1.0)   # B6d the surface: Suzuki breaks through, the hall comes back loud
surfaceup(Tsf, 1.0, 0); roar71(Tsf + 0.1, 0.65, '486202', 2.0, nth=1); strokes(Tsf + 0.3, B6E, 0.6, 0.75, 0.0, 34)
kicks(B6D, Tbs, 0.3, seed=38); surfaceup(Tbs, 0.75, 1); strokes(Tbs + 0.25, B6E, 0.4, 0.75, 1.5, 36, far=0.3)   # Berkoff still under (faint thrums), then up
boothbed(B6E - X0, T7 - 0.05 + X0, 1.0, 0.0)   # B6e the TV booth (his line: effects dipped)
place(knock(500, 0.06), B6E + 0.05, 0.15); cloth(B6E + 0.08, 0.3, 0.3, 4)   # he leaps up, the headset cable
cue(T6, 'beat 6: the final; START BEEP 396450 %.2f, push-off splashes %.2f-%.2f; crowd swells; UNDERWATER %.2f-%.2f (two swimmers\' thrums, hall muffled); SUZUKI SURFACES %.2f (splash + roar); Berkoff up %.2f; TV BOOTH %.2f (room tone 329550 + hall through glass), the commentator %.2f-%.2f (ducked)' % (Tgo, Tgo + 0.42, Tgo + 0.42 + 0.14, B6B, B6D, Tsf, Tbs, B6E, CM[0][0] if CM else 0, CM[-1][1] if CM else 0))

# ---- [7] "Down the last length, Suzuki reached for the wall and touched first, by a fingertip."
natbed(T7 - 0.05 - X0, T8 + 0.22 + X0, 1.0, 90.0, crowd=1.0); whoosh(T7 - 0.12, 0.2, 0, 0.6, 3000)
roar71(T7 + 0.1, 0.4, '480765', 3.0, nth=2, hi=2500)   # the crowd on its feet down the last length
strokes(T7 - 0.05, B7B + 0.3, 0.7, 0.75, 0.0, 40); strokes(T7 - 0.05, B7B + 0.4, 0.45, 0.75, 0.35 * 0.75 * 2 * np.pi, 44, far=0.3)   # Suzuki and Berkoff side by side
ropeslaps(T7, Ttt - 0.3, 0.55, 0.36, 9)   # their wash slapping the lane ropes
slapw(Ttt - 0.5, 0.5, 3)   # the reach goes back over his head
touchpad(Ttt, 0.9); touchpad(Ttt + 0.13, 0.55)   # THE TOUCH: fingertips on the pad, Berkoff 0.13 s later
boardbeeps(B7C + 0.1, 0.8, 4, 0.12, 1480.0); ovation(B7C + 0.1, 0.75, B8A - B7C - 0.1)   # (the ovation ends at the cut to the office)   # B7c the board: 1 SUZUKI 55.05, the hall erupts
slapw(Tfp - 0.18, 1.0, 4); slapw(Tfp - 0.05, 0.6, 0)   # he punches the water
cue(T7, 'beat 7: last length (crowd 1.0 + roar); two swimmers\' strokes, lane-rope slaps; TOUCH PAD %.2f (+0.13 Berkoff); board BEEPS + OVATION 752053 %.2f; punches the water %.2f' % (Ttt, B7C + 0.1, Tfp - 0.18))

# ---- [8] "You see, the rules never said how far you could swim underwater. On top, you push through your own waves. Underneath, there aren't any."
officebed71(B8A - X0, B8C + X0, 1.0, 0.0)   # B8a the federation office: the rule book
pageturn(Tpg - 0.15, 1.0, 0); pageturn(Tpg + 0.15, 0.5, 1)   # a page turns on 'rules'
chip(Tq0 + 0.05, 0.45, 520.0)   # the red "?" where the underwater rule should be
hitf('f0_paper', '46625', B8B + 0.1, 0.25, 0.3, 300, 4500, pre=0.01)   # B8b the insert: his finger on the page
tankbed(B8C - X0, B8D + X0, 1.0, 10.0)   # B8c the waves diagram: the surface swimmer pushing a bow wave
strokes(B8C, B8D, 0.4, 0.75, 0.0, 50, hall_=False); flutter71(B8C, B8D, 0.25, 12.0); chip(Twv + 0.02, 0.6, 560.0)   # WAVES on 'waves'
hitf('f7_laps', '817173', Twv, 0.55, 0.9, 100, 3500, pre=0.05)   # the bow wave slopping
tankbed(B8D - X0, T9 - 0.05 + X0, 0.45, 20.0); underbed(B8D - X0, T9 - 0.05 + X0, 0.7, 12.0)   # B8d down to the kicker under a calm surface (muffled)
kicks(B8D, T9 - 0.05, 0.6, seed=52); chip(Tnw + 0.02, 0.25, 740.0)   # NO WAVES on "aren't"
cue(T8, 'beat 8: office (room tone 405052, pool far through the wall); PAGE TURN %.2f; "?" pop %.2f; TANK: surface strokes + flutter, WAVES pop %.2f + slop; under the calm surface %.2f (underwater bed, thrums), NO WAVES pop %.2f' % (Tpg - 0.15, Tq0 + 0.05, Twv, B8D, Tnw))

# ---- [9] (10 METRES) "So right after the Games, a new rule made swimmers come up within ten metres. Later, fifteen."
officebed71(B9A - X0, B9C + X0, 1.0, 20.0); whoosh(B9A - 0.08, 0.2, 0, 0.6, 3000)   # B9a the official lifts the stamp
cloth(B9A + 0.35, 0.3, 0.35, 1); whoosh(Tim - 0.2, 0.25, 1, 0.3, 3000)   # raised high, swung down
rstamp(Tim, 1.2); place(thump(70, 0.35), Tim, 0.5)   # SURFACE BY 10 METRES slammed on 'rule'
natbed(B9C - X0, T10 - 0.05 + X0, 1.0, 100.0, crowd=0.5)   # B9c the pool: the lane-rope marker 10 M
kicks(B9C, Ttn - 0.12, 0.3, seed=60); surfaceup(Ttn - 0.12, 0.8, 0); strokes(Ttn + 0.2, T10 - 0.05, 0.55, 0.75, 0.0, 61)   # the swimmer pops up before it on 'ten'
ropeslaps(B9C + 0.1, Tff - 0.1, 0.35, 0.5, 14)
hitf('rope', 0, Tff - 0.05, 0.45, 0.5, 200, 3500, pre=0.02); place(knock(640, 0.1), Tff + 0.42, 0.3); chip(Tff + 0.25, 0.4, 820.0)   # the marker slides on to 15 M
cue(T9, 'beat 9: office; STAMP slam 470710 %.2f; pool (crowd 0.5): swimmer surfaces %.2f, lane-rope slaps; marker slides (rope) %.2f, 15 M pop' % (Tim, Ttn - 0.12, Tff - 0.05))

# ---- [10] "It's like a walking race where nobody wrote down that you're not allowed to run."
trackbed(B10A - X0, T11 - 0.05 + X0, 1.0, 0.0); whoosh(B10A - 0.08, 0.2, 0, 0.6, 3000)   # B10a the race-walking track
runsteps(B10A, T11 - 0.05, 0.4, 0.29, 0); runsteps(B10A + 0.12, T11 - 0.05, 0.3, 0.31, 3)   # walkers' quick heel-toe steps
runsteps(Tsp, T11 - 0.05, 0.6, 0.17, 6, 'f7_run', '508410'); whoosh(Tsp + 0.1, 0.35, 0, 0.6, 3500)   # the leader breaks into a sprint
whistle71(Trq + 0.25, 0.3, 1, '538422', 0.35)   # the judge's whistle, after 'run'
cue(T10, 'beat 10: athletics stadium (640053); walkers\' steps (476697); SPRINT %.2f (508410, whoosh); judge\'s whistle 538422 %.2f (after "run")' % (Tsp, Trq + 0.25))

# ---- [11] "Years later, Suzuki became the head of sport for the whole of Japan."
pressbed(B11A - X0, T12 - 0.15 + X0, 1.0, 0.0); whoosh(B11A - 0.08, 0.2, 0, 0.6, 3000)   # B11a the Tokyo press room
walk65(B11A + 0.05, B11A + 1.05, 0.4, 0, 0.45)   # he walks to the podium
for j, t in enumerate(FLASH): shutter(t, 0.75 - 0.1 * (j % 2), j)   # camera flashes (shots_b PRS.flashAt)
place(thump(120, 0.08), B11A + 1.1, 0.25); place(knock(600, 0.04), B11A + 1.12, 0.12)   # his hands on the podium, the mics
applause65(wtj(11, 'Japan', 0.9) + 0.2, 0.35, 1.6, '455580')   # a little applause
cue(T11, 'beat 11: press room (room tone + walla 834339 muffled); footsteps to the podium; SHUTTER + FLASH x%d at %s; light applause' % (len(FLASH), ', '.join('%.2f' % t for t in FLASH)))

# ---- [12] CTA "Would you have banned it?"   Suzuki floating in the empty pool, turns his head to the lens
emptybed(B12 - X0, D_ + 0.2, 1.0, 0.0); whoosh(B12 - 0.05, 0.15, 0, 0.6, 3000)
hitf('f7_laps', '119001', Twd, 0.45, 0.8, 100, 3500, pre=0.05)   # the water laps round him as he turns
cue(T12, 'beat 12: empty pool (417517 + laps 119001), a soft lap as he turns %.2f' % Twd)

# ---- per-beat trims (dB) so the busy pool beats (the underwater hook, the record, the final, the touch) sit as far under the
# narration as the quiet ones, and the quiet rooms (track, press room, empty pool) are not bare; 0.25 s ramps at the beat starts
TRIM = {0: -2.5, 1: 1.0, 2: 0.5, 3: -0.5, 4: -1.5, 5: 0.0, 6: -2.5, 7: -1.5, 8: 1.5, 9: 1.0, 10: 3.0, 11: 3.0, 12: 3.0}
TG = np.ones(len(fx))
for i, b_ in enumerate(B):
    a_ = int(max(0, b_['start'] - 0.05) * SR); z_ = int(((B[i + 1]['start'] - 0.05) if i + 1 < len(B) else D_ + 1) * SR)
    TG[a_:z_] = 10 ** (TRIM.get(i, 0.0) / 20)
TG[int((D_ + 1) * SR):] = TG[int((D_ + 1) * SR) - 1]
k_ = int(0.25 * SR); TG = np.convolve(np.pad(TG, (k_, k_), mode='edge'), np.ones(k_) / k_, 'same')[k_:-k_]; fx *= TG
cue(0.0, 'per-beat trims (dB): ' + ' '.join(f'{i}:{v:+.1f}' for i, v in TRIM.items()))

# ---- the character lines: the effects dip under them (no cue lands there)
DIP = np.ones(len(fx))
SPANS = ([(CO[0][0], CO[-1][1])] if CO else []) + ([(CM[0][0], CM[-1][1])] if CM else [])   # the coach, the commentator
for a, b in SPANS:
    i0, i1 = int((a - 0.12) * SR), int((b + 0.1) * SR)
    DIP[i0:i1] = np.minimum(DIP[i0:i1], 0.4)
DIP = np.convolve(DIP, np.ones(int(0.08 * SR)) / int(0.08 * SR), 'same'); fx *= DIP
cue(CL[0][0] if CL else 0, 'character lines %s: effects dipped to 0.4' % ', '.join('%.2f-%.2f' % p for p in SPANS))

fx[int(D_ * SR):] = 0
print('cues:'); [print(f'  {t:6.2f}  {s}') for t, s in sorted(CUES)]

# ---- mouth.json: per-frame voice level for each speaker that has a moving mouth (the coach, the commentator); an existing one is kept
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
venv = lp(np.abs(pad(voice)), 2400); duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
sfx = 0.24 * np.tanh(fx[:N] * 0.15 / 0.24)   # george 29 Nov: effects a little under the narration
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
