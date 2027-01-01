"""Voice + recorded CC0 sound design for "The easiest million dollars ever made: he sold pixels" (078, England 2005-06: a student about to
start university, scared of the debt, built a web page of a million pixels sold at $1 each in blocks of 100, each an advert with a link;
friends and family bought first, then the newspapers found out and companies piled in; the last thousand pixels went in an online auction
for $38,100; hackers demanded money and knocked the page offline, he refused and it came back; just over a million dollars, then he quit).
NO MUSIC (RULEBOOK section 7): voice and sound effects only, a place bed under every beat and recorded effects on every action.
THE HERO SOUND is the PIXEL BLIP: a mouse click (119139 / 678248) and a soft digital blip (518558 / 878246 / 350866, pitched by take) as each
pixel or block fills, from frame 1 (the first dot, "$1"), growing into a cascade (the hook's flood, the companies' rain of blocks, the map's
clicks, the auction's bids, the payoff); always band-limited (300-4500 Hz) and kept well under the narration. Around it: the bedroom (room
tone, the laptop fan, garden birds 851792 and a street far through the window), keyboard typing (546167), a cash counter ticking up (tally
counter 664698 on tonal counter ticks), the envelope handled and the offer slid out (envelope 328676 / 444426) and paper, the kitchen's room tone (473718), a newspaper printing press
(94713 / 405009) and newspaper rustle (471903), office bustle (534123, a voiceless office loop) and the boss's desk slam (824382), the world
map's whooshes and click sparks, a playground bed (238549, kept under 1.1 kHz: no clear words), auction gavel bangs (618138), the hacker's
dark room (computer hum 146951 / 181995), a power-down thunk (breaker 451933, 348249) and a reboot (PC startup 453818, chime 883502), the
university doors opening (463779) onto outdoor birds.
Extra CC0 Freesound previews come from SFX_EXTRA (colon-separated roots: /tmp/sfx078 for 078's folders f8x_* (sources.txt with titles
and descriptions, every page read), then /tmp/sfx077 .. /tmp/sfx047); a folder's files are pooled across the library and every extra
root. Cues name their recording by Freesound id (F(folder, 'ID')). Banned ids (pipeline/sfxlib.py: 160423, 691975, 178525, 400589) never load.
Levels as 077: effects 0.24*tanh(fx*0.15/0.24) under the narration, beds x0.55, CUE scales all cues, per-beat trims; the effects dip
to 0.4 under the two character lines (the boss's "Give me a thousand of them, right now!" ~24.50-26.29, the hacker's "Pay up, or your page
goes dark!" ~47.56-49.37 (Jett timeline)). The music stem (score.py writes silence) is not mixed.
mouth.json is kept when it exists (the shots own it; MOUTH_WRITE=1 rewrites it). Prints the cue list and the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav (+ mouth.json only if missing)"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=75, root=(os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx')).rstrip('/'))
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
CUE = 1.7  # all cue gains (078: 1.7 with the per-beat trims for ~9 LU voice over effects on this Jett take; 077: 1.45 with the per-beat trims for ~8.5 LU voice over effects on this Jett take; 075: 1.45 to start; 074: 1.45 with the per-beat trims for ~8.5 LU voice over effects on this Jett take; 073: 1.6 with the per-beat trims for ~8.5 LU voice over effects on this Jett take; 072: 1.5 with the per-beat trims for ~8.5 LU voice over effects on this Jett take; 071: 1.12 with the per-beat trims for ~8.5 LU voice over effects on this Jett take; 069: 1.5 for ~8.5 LU voice over effects (QA-style) on the louder Jett take (1.05 on Michael); 065: 0.92 tuned for ~8.5 LU voice over effects; 061: 0.86 for ~9 LU on the Chatterbox take); tools/qa.py wants the voice >= 8 LU over music + effects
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
XL = [Sfx(SR, seed=56 + j, root=r.rstrip('/')) for j, r in enumerate(os.environ.get('SFX_EXTRA', '/tmp/sfx078:/tmp/sfx077:/tmp/sfx076:/tmp/sfx075:/tmp/sfx074:/tmp/sfx073:/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047').split(':')) if r and os.path.isdir(r)]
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


# ======================= 078 "The easiest million dollars ever made: he sold pixels" (England 2005-06) =======================
# NO MUSIC: voice and sound effects only, a place bed under every beat. THE HERO SOUND: the pixel blip (a mouse click and a soft digital
# blip as each pixel / block fills), from frame 1, growing into a cascade. New CC0 previews in /tmp/sfx078 (folders f8x_*; sources.txt).
# Times: beats 0-6 mirror shots_a.js and beats 7-12 shots_b.js (the same word keys, fractional fallbacks and offsets: the shot cuts, the hook's
# clicks 0.14 / 0.36 / 0.55 / 0.72, the block flood, the million at 4.15, the envelope, the snap-ins, the advert landing and the link click, mum's
# buy, the guitar block, the front page, the boss's two slams, the "?", the map's bubbles and streams, the sticker PRESS and coin HAND, the
# gavel BANG, the page blinking out and back, the TOTAL, the doors, the pixel), so each hit lands on its frame. The two character lines (boss
# 24.50-26.29, hacker 47.56-49.37) get no cues but the boss's two desk slams (low, on his frames) and a soft glitch; the effects dip under them.
D_ = B[-1]['words'][-1]['e'] + 0.35   # the page's DUR (0.35 s after the last word)
T = [B_(i) for i in range(len(B))]
CL = [(w['s'], w['e']) for b_ in B for w in b_['words'] if w.get('speaker') not in (None, 'narrator')]
BS = [(w['s'], w['e']) for w in B[5]['words'] if w.get('speaker') == 'boss']; HK = [(w['s'], w['e']) for w in B[10]['words'] if w.get('speaker') == 'hacker']
CUES = []
def cue(t, s): CUES.append((round(t, 2), s))
X0 = 0.08   # beds overlap each cut by this much
def W(b, w, f, n=1): return wtj(b, w, f, n)
def WE(b, w, f, n=1):   # a word's end (same matching as wtj), else the fraction of the beat
    c = 0
    for x in B[b]['words']:
        if ''.join(ch for ch in x['w'] if ch.isalnum() or ch in "'-").lower() == w.lower():
            c += 1
            if c == n: return x['e']
    return wtj(b, w, f, n)
# ---- (075) shared places and sounds, kept for reuse (they need wtj/W/ff from above; T and X0 are set in the 078 block)
# ---- places (beds)
def bankbed(a, b, g=1.0, start=0.0, busy=1.0):   # a busy bank branch: room clatter, doors, printers, footsteps (under 1 kHz: no words)
    if b <= a: return
    ff('f5x_bank', '577495', a, b, 0.55 * g, 80, 1000, 4.0 + start, 0.3)
    if busy > 0.05: ff('f5x_bank', '438147', a, b, 0.35 * g * busy, 100, 950, 10.0 + start, 0.3)
    ff('roomtone', '405052', a, b, 0.25 * g, 60, 1500, 20.0 + start, 0.3)
def mintbed(a, b, g=1.0, start=0.0):   # the Mint's press hall: a heavy factory bed, the machines' hum
    if b <= a: return
    ff('f2_factory', '455816', a, b, 0.6 * g, 60, 3500, 8.0 + start, 0.3); drone_(a, b, 0.08 * g, 50.0, 10, 0.4, 40, 900)
def porchbed(a, b, g=1.0, start=0.0):   # a suburban front porch: birds, a breeze, the street far off
    if b <= a: return
    ff('birds', '377152', a, b, 0.4 * g, 600, 4500, 15.0 + start, 0.3); ff('wind', '433879', a, b, 0.15 * g, 70, 1400, 12.0 + start, 0.3)
    ff('f6_street', '805343', a, b, 0.25 * g, 80, 1800, 20.0 + start, 0.3)
def kitchen75(a, b, g=1.0, start=0.0):   # the flier's kitchen: the fridge hum, the room, birds outside
    if b <= a: return
    kitchenbed(a, b, g, start)
def shopbed(a, b, g=1.0, start=0.0):   # the corner store: the drinks fridges' hum, the room, the street through the door
    if b <= a: return
    ff('hum', '432712', a, b, 0.35 * g, 60, 800, 10.0 + start, 0.3); ff('roomtone', '405052', a, b, 0.45 * g, 60, 1500, 45.0 + start, 0.3)
    ff('f6_street', '805343', a, b, 0.18 * g, 80, 1800, 40.0 + start, 0.3)
def house(a, b, g=1.0, start=0.0):   # the flier's house at the laptop: the room, the fridge, birds outside
    if b <= a: return
    kitchenbed(a, b, 0.8 * g, 20.0 + start)
def loopbed(a, b, g=1.0, start=0.0):   # the circle diagram: a quiet studio, a soft hum
    diag(a, b, g, start)
def denbed(a, b, g=1.0, start=0.0):   # the flier's den at the computer: pc fan, the room
    if b <= a: return
    ff('f3_pcfan', '181995', a, b, 0.35 * g, 80, 2000, 8.0 + start, 0.3); ff('roomtone', '405052', a, b, 0.45 * g, 60, 1500, 35.0 + start, 0.3)
    ff('birds', '377152', a, b, 0.06 * g, 1500, 4500, 70.0 + start, 0.3)
def office11(a, b, g=1.0, start=0.0):   # the 2011 government office: computer fans, the room, office machines far through the wall
    if b <= a: return
    office21(a, b, g, start); ff('f3_oldoffice', '482758', a, b, 0.12 * g, 100, 2500, 30.0 + start, 0.3)
def cabin(a, b, g=1.0, start=0.0):   # the plane cabin in flight: the airframe's hum (no PA)
    if b <= a: return
    ff('f5x_cabin', '456092', a, b, 0.6 * g, 50, 2500, 10.0 + start, 0.3); drone_(a, b, 0.06 * g, 88.0, 8, 0.25, 40, 700)
def deli(a, b, g=1.0, start=0.0):   # the sandwich shop: a cafe's bustle and crockery (under 900 Hz: no words), the room
    if b <= a: return
    ff('f5x_cafe', '437461', a, b, 0.45 * g, 100, 900, 20.0 + start, 0.3); ff('f5x_cafe', '509950', a, b, 0.22 * g, 100, 850, 15.0 + start, 0.3)
    ff('roomtone', '405052', a, b, 0.2 * g, 60, 1500, 60.0 + start, 0.3)
def vault(a, b, g=1.0, start=0.0, fork=1.0):   # the huge coin warehouse: big ventilation, the hall's air, a forklift
    if b <= a: return
    ff('f5x_wh', '635577', a, b, 0.6 * g, 50, 3000, 5.0 + start, 0.3); ff('f2_factory', '427851', a, b, 0.25 * g, 50, 1500, 20.0 + start, 0.3)
    if fork > 0.05: ff('f5x_fork', '451871', a, b, 0.5 * g * fork, 60, 3500, 6.0 + start, 0.3)
# ---- the 075 sounds
def pour(at, dur, g, which='334969', start=0.4, lo=150, hi=4500, wet=0.0):   # a river of coins pouring (recorded), band-limited
    x = sl('f5x_pour', which, start, dur, 0.05, min(0.4, dur / 3))
    if x is None: return
    x = band(x, lo, hi)
    if wet: x = reverb(np.pad(x, (0, SR)), SR, 2.2, wet)
    place(x, at, g)
CMSEG = {'201892': (0.6, 3.3), '201894': (0.4, 5.8)}   # the steady running stretch of each recording (201892 pauses at 3.5-4.0 s)
def loopseg(x, s, e, dur, xf=0.12):   # a recording's [s, e) stretch looped to dur with short equal-power crossfades
    seg = x[int(s * SR):int(e * SR)]; n = int(dur * SR); k = int(xf * SR); y = np.zeros(n + len(seg)); w = np.sin(np.linspace(0, np.pi / 2, k)) ** 2; i = 0
    while i < n:
        c = seg.copy(); c[:k] *= w; c[-k:] *= w[::-1]; y[i:i + len(c)] += c; i += len(seg) - k
    return y[:n]
def cmach(a, b, g, which='201892', start=0.0):   # the coin-counting machine running: whirr and clatter (recorded, looped) on a tonal motor
    if b - a < 0.15: return
    x = F('f5x_cmach', which)
    if x is not None:
        s, e = CMSEG.get(which, (0.0, len(x) / SR)); y = loopseg(np.roll(x, -int(start * SR)) if start else x, s, e, b - a)
        place(fade(band(y, 100, 4500), 0.15, 0.25), a, g)
    drone_(a, b, 0.05 * g, 120.0, 6, 3.0, 80, 1500)
def counter(a, b, g, f0=1800.0): digits(a, b, 0.5 * g, f0)   # a readout climbing: fast mechanical counter ticks
def box(at, g, seed=0):   # a heavy coin box thudding down: cardboard (recorded), a low thump, the coins inside shifting
    boxdown(at, 0.9 * g, seed); place(thump(rng_f(seed, 62, 78), 0.3), at, 0.55 * g)
    place(crackle(0.18, 10, 1800, 4200, seed + 11, 0.003), at + 0.02, 0.18 * g)
def tape(at, g, which='383869', nth=0, dur=0.7): hitf('f5x_tape', which, at, 0.6 * g, dur, 200, 4500, nth=nth, pre=0.03)   # packing tape
def bell(at, g, dur=1.4): hitf('f6_doorbell', '151893', at, 0.6 * g, dur, 200, 4500, pre=0.02)   # the doorbell
def vandoor(at, g): hitf('f5x_van', '819037', at, 0.6 * g, 0.9, 60, 4500, pre=0.05)   # the van's side door sliding shut
def vanidle(a, b, g, start=6.0): ff('f5x_van', '842194', a, b, g, 50, 2500, start, 0.3)   # the van idling at the kerb
def click(at, g, nth=0): mouse(at, g, nth)   # a mouse click
def orderding(at, g, f=1318.5): place(ding(f, 0.35, 0.7), at, 0.12 * g); place(ding(f * 1.335, 0.3, 0.6), at + 0.08, 0.1 * g)   # ORDER PLACED
def cardbeep(at, g, n_=1): hitf('f5x_card', '875280', at, 0.4 * g, 0.25, 300, 4500, pre=0.01); beep(at, 0.55 * g, n_, 2093.0, 0.14)   # card reader
def till(at, g): register(at, g, '108278')   # the cash register
def press(at, g, seed=0):   # the coin press stamping: a heavy metal thump, a mechanical stamp, a bright ring of new coins
    hitf('stamp', '814249', at, 0.6 * g, 0.3, 80, 4500, nth=seed % 4, pre=0.01); place(thump(55, 0.35), at, 0.7 * g)
    place(clang(rng_f(seed, 240, 270), 0.4), at, 0.08 * g); place(knock(180, 0.15), at, 0.3 * g)
def chute(at, dur, g): pour(at, dur, 0.5 * g, '363089', 1.0, 400, 4500)   # new coins sliding down the chute
def coinup(at, g): coinring(at, g); whoosh(at - 0.1, 0.12 * g, 0, 0.3, 3000)   # a coin held up / flicked: its ring
def qpop(at, g): popfx(at, 0.6 * g, 560.0); sparkle(at + 0.02, 0.4 * g, 1760.0)   # a "?" or a label popping on
def fist(at, g): place(thump(85, 0.3), at, 0.7 * g); place(knock(220, 0.15), at, 0.45 * g); hitf('impact', -1, at, 0.3 * g, 0.3, 50, 2500, pre=0.01)   # a fist on the desk
def chime_(at, g, which='879806'): hitf('f5x_chime', which, at, 0.45 * g, 1.4, 300, 4500, pre=0.02)   # the cabin chime
def takeoff(at, g, dur=2.2):   # a small plane icon taking off: a soft jet swelling up (recorded flyby, quiet) and a rising whoosh
    jetpass(at + dur * 0.35, 0.35 * g, 0, dur); whoosh(at, 0.25 * g, 1, 0.8, 4000)
def notes(at, g, nth=0): hitf('sheets', '435290', at, 0.35 * g, 0.3, 300, 4500, nth=nth, pre=0.02)   # a bank note handed over
def bag(at, g, nth=0): hitf('paper', -1, at, 0.4 * g, 0.4, 250, 4500, nth=nth, pre=0.02)   # the sandwich's paper
def forkbeep(a, b, g, start=0.5): ff('f5x_fork', '221927', a, b, g, 600, 4500, start, 0.1)   # the forklift's beeper
def wheels_(a, b, g): wheels(a, b, g)   # a trolley of boxes rolling (suitcase wheels on a hard floor)

# ---- places (beds)
def studio77(a, b, g=1.0, start=0.0):   # the tattoo studio: room tone, a small fridge / lamp hum, the street far through the window
    if b <= a: return
    ff('roomtone', '405052', a, b, 0.5 * g, 60, 1500, 12.0 + start, 0.3); ff('hum', '432712', a, b, 0.22 * g, 60, 700, 30.0 + start, 0.3)
    ff('f6_street', '805343', a, b, 0.14 * g, 80, 1500, 60.0 + start, 0.3)
def street77(a, b, g=1.0, start=0.0, queue=1.0):   # the street outside in late-summer light: traffic far off, birds, the queue's murmur
    if b <= a: return
    ff('f6_street', '805343', a, b, 0.4 * g, 80, 2500, 5.0 + start, 0.3); ff('birds', '377152', a, b, 0.22 * g, 900, 4500, 25.0 + start, 0.3)
    if queue > 0.05:
        ff('f7x_queue', '656623', a, b, 0.6 * g * queue, 100, 900, 10.0 + start, 0.3); ff('f7x_queue', '857740', a, b, 0.35 * g * queue, 100, 850, 8.0 + start, 0.3)
def pizzeria(a, b, g=1.0, start=0.0):   # the pizza shop: its room (under 900 Hz: no words), the oven's roar, steam off the pizzas
    if b <= a: return
    ff('f7x_pizzeria', '465721', a, b, 0.45 * g, 100, 900, 30.0 + start, 0.3); ff('hum', '432712', a, b, 0.2 * g, 60, 700, start, 0.3)
    ff('fire', '387128', a, b, 0.18 * g, 60, 1600, 10.0 + start, 0.3)   # the pizza oven's fire, low
    ff('sizzle', '454400', a, b, 0.12 * g, 300, 3500, 20.0 + start, 0.3)   # steam / sizzle, soft
def hq77(a, b, g=1.0, start=0.0):   # the company HQ office: pc fans, the room, office machines far through the wall
    if b <= a: return
    office21(a, b, g, start); ff('f3_oldoffice', '482758', a, b, 0.1 * g, 100, 2500, 40.0 + start, 0.3)
def hall77(a, b, g=1.0, start=0.0):   # the cost hall (a huge stage of pizza boxes): big ventilation, a quiet studio
    if b <= a: return
    ff('f5x_wh', '635577', a, b, 0.35 * g, 50, 2000, 30.0 + start, 0.3); diag(a, b, 0.7 * g, start)
def bakery(a, b, g=1.0, start=0.0):   # the bakery counter: the fridge hum, the room, the street through the door
    if b <= a: return
    ff('kitchen', '473718', a, b, 0.4 * g, 60, 3000, 20.0 + start, 0.3); ff('roomtone', '405052', a, b, 0.3 * g, 60, 1500, 70.0 + start, 0.3)
    ff('f6_street', '805343', a, b, 0.15 * g, 80, 1800, 90.0 + start, 0.3)
# ---- (077) shared sounds, kept for reuse
TSEG = {'714971': (2.0, 80.0), '430066': (8.0, 80.0)}
def tattoo(a, b, g, which='714971', start=0.0, lo=90, hi=3800):   # the TATTOO MACHINE buzzing (recorded, band-limited: no 5 kHz+ fizz)
    if b - a < 0.15: return
    s0 = TSEG.get(which, (0.0, 60.0))[0] + start
    x = sl('f7x_tattoo', which, s0, b - a, 0.06, 0.12)
    if x is not None: place(norm(band(x, lo, hi), 0.25), a, g)
def tatton(at, g): hitf('f0_switch', '788643', at, 0.5 * g, 0.2, 200, 4000, pre=0.005)   # the machine's foot switch
def pbox(at, g, seed=0):   # a pizza box thudding down on the stack: a recorded pizza box hit, cardboard, a low thump
    hitf('f7x_pbox', '789632', at, 0.75 * g, 0.4, 80, 4200, pre=0.01); hitf('cardboard', ('334216', '364932')[seed % 2], at + 0.01, 0.35 * g, 0.3, 80, 4000, nth=seed % 3, pre=0.01)
    place(thump(rng_f(seed, 95, 120), 0.15), at, 0.35 * g)
def stack(a, b, g, n_, seed=0, acc=1.0):   # boxes stacking: n_ thuds from a to b, faster as they go (acc > 1)
    for j in range(n_):
        u = (j / max(1, n_ - 1)) ** (1 / acc); pbox(a + u * (b - a), g * rng_f(seed + j, 0.75, 1.0), seed + j)
def wobble(at, g):   # the tall stack wobbling: a cardboard shuffle and a creak, a soft settle
    hitf('cardboard', '364932', at, 0.45 * g, 0.7, 100, 3500, nth=1, pre=0.02); hitf('creak', '590171', at + 0.05, 0.3 * g, 0.6, 150, 3000, pre=0.02)
    place(thump(90, 0.2), at + 0.55, 0.25 * g)
def boxopen(at, g): hitf('f7x_pbox', '388786', at, 1.6 * g, 0.8, 150, 4500, pre=0.03)   # a pizza box lid opened
def oven(at, g): hitf('f7x_oven', '452267', at, 0.55 * g, 0.9, 80, 4000, pre=0.05)   # the oven door clanking open
def shutter(at, g, which='636540'): hitf('f7x_shutter', which, at, 0.7 * g, 0.3, 300, 4500, pre=0.01)   # a phone camera shutter
def ping7(at, g, which='495650', r=1.0): hitf('f7x_ping', which, at, 0.5 * g, 0.35, 400, 4500, r=r, pre=0.005)   # a notification ping
def pings(a, b, g, n_, seed=0):   # notifications multiplying: n_ pings, ever closer, pitch creeping up, rotating recordings
    for j in range(n_):
        u = (j / max(1, n_ - 1)) ** 0.6; ping7(a + u * (b - a), g * rng_f(seed + j, 0.7, 1.0), ('495650', '782969', '444918')[j % 3], 1.0 / (1 + 0.012 * j))
def calflip(at, g, nth=0): hitf('f9_cal', '459657', at, 0.7 * g, 0.35, 250, 4500, nth=nth % 6, pre=0.02)   # a calendar page flipped
def calflips(a, b, g, n_):   # a century of pages flipping, faster and faster
    for j in range(n_):
        u = (j / max(1, n_ - 1)) ** 0.7; calflip(a + u * (b - a), g * (0.6 + 0.4 * (j % 2)), j) if j % 3 == 0 else flips(a + u * (b - a), 0.5 * g, 1)
def keyb(a, b, g, start=5.0): ff('keyboard', '546167', a, b, g, 300, 4500, start, 0.05, 1.3)   # frantic typing (sped up 1.3x)
def bigbutton(at, g):   # the big red STOP button slammed: a heavy button press, a low thump on the desk, an impact
    hitf('f7x_button', '615298', at, 0.9 * g, 0.4, 60, 4500, pre=0.005); place(thump(70, 0.35), at, 0.7 * g); place(knock(200, 0.15), at, 0.35 * g)
    hitf('impact', -1, at, 0.3 * g, 0.3, 50, 2500, pre=0.01)
def alarm7(at, g, dur=0.55): hitf('f9_warn', '135509', at, 0.35 * g, dur, 200, 3500, pre=0.0)   # a short alarm buzz (cut short)
def bakebell(at, g): shopbell(at, 0.8 * g)   # the bakery's door bell
def honk(at, g, which='588570'): hitf('f7x_honk', which, at, 0.6 * g, 0.6, 200, 4200, pre=0.01)   # a clown's bulb horn
def squeaks(a, b, g, which='255245', start=3.0): ff('f7x_squeak', which, a, b, g, 300, 4200, start, 0.05)   # the clown's squeaky shoes
def trumpet(at, g, dur=1.2): hitf('f7x_eleph', '885934', at, 0.6 * g, dur, 150, 4000, pre=0.35)   # the elephant trumpeting (peak at `at`)
def bassdrum(at, g): hitf('f7x_drum', '235453', at, 0.9 * g, 1.2, 30, 3000, pre=0.005)   # one big bass drum hit
def circus(a, b, g, start=6.0): ff('f7x_circus', '455711', a, b, g, 120, 3200, start, 0.15)   # the circus crowd pouring in (tent crowd)
def finalding(at, g): hitf('ding', '333694', at, 0.4 * g, 1.6, 300, 4500, pre=0.005)

# ---- 078 places (beds)
def bedroom(a, b, g=1.0, start=0.0):   # the student's small bedroom in England: the room, the laptop's fan, garden birds and a far street outside
    if b <= a: return
    ff('roomtone', '405052', a, b, 0.42 * g, 60, 1500, 5.0 + start, 0.3); ff('f3_pcfan', '181995', a, b, 0.16 * g, 80, 2000, 20.0 + start, 0.3)
    ff('f8x_birds', '851792', a, b, 0.15 * g, 900, 4500, 10.0 + start, 0.3); ff('f6_street', '805343', a, b, 0.1 * g, 80, 1500, 30.0 + start, 0.3)
def kitchen78(a, b, g=1.0, start=0.0):   # mum's kitchen: the fridge hum, the room, birds outside
    if b <= a: return
    kitchenbed(a, b, g, start); ff('roomtone', '405052', a, b, 0.2 * g, 60, 1500, 40.0 + start, 0.3)
def pressroom(a, b, g=1.0, start=0.0):   # the newspaper print room: the press running (two recordings), the hall's air
    if b <= a: return
    ff('f8x_press', '94713', a, b, 0.55 * g, 60, 3800, 6.0 + start, 0.2); ff('f8x_press', '405009', a, b, 0.4 * g, 60, 3800, 12.0 + start, 0.2)
def office78(a, b, g=1.0, start=0.0):   # the company office: a busy office with no voices (phones, typing, printing), pc fans
    if b <= a: return
    ff('f8x_office', '534123', a, b, 0.55 * g, 100, 3500, 2.0 + start, 0.3); ff('f3_pcfan', '146951', a, b, 0.2 * g, 80, 2500, 10.0 + start, 0.3)
    ff('roomtone', '405052', a, b, 0.2 * g, 60, 1500, 60.0 + start, 0.3)
def mapbed78(a, b, g=1.0, start=0.0):   # the world map graphic: a quiet studio, a soft hum of the web, the laptop's fan far under it
    if b <= a: return
    diag(a, b, 0.9 * g, start); ff('f3_pcfan', '181995', a, b, 0.15 * g, 80, 1800, 40.0 + start, 0.3)
def playground(a, b, g=1.0, start=0.0):   # a school playground: children playing (kept under 1.1 kHz: no clear words), birds
    if b <= a: return
    ff('f5_playground', '238549', a, b, 0.7 * g, 120, 1100, 20.0 + start, 0.3); ff('birds', '377152', a, b, 0.18 * g, 1000, 4500, 40.0 + start, 0.3)
def darkroom(a, b, g=1.0, start=0.0):   # the hacker's dark room: the computers' hum and fans, a mains hum, nothing else
    if b <= a: return
    ff('f3_pcfan', '146951', a, b, 0.45 * g, 60, 2500, 20.0 + start, 0.3); ff('f3_pcfan', '181995', a, b, 0.3 * g, 80, 2000, 30.0 + start, 0.3)
    ff('hum', '432712', a, b, 0.3 * g, 60, 700, 10.0 + start, 0.3)
def outdoor78(a, b, g=1.0, start=0.0):   # outside the university hall: garden birds, a breeze, a far street
    if b <= a: return
    ff('f8x_birds', '851792', a, b, 0.6 * g, 300, 4500, 40.0 + start, 0.3)   # (50-58 s of the take is its calmest: no close calls); ff('f6_street', '805343', a, b, 0.15 * g, 80, 2000, 50.0 + start, 0.3)
# ---- the 078 sounds
BLIPS = ('518558', '878246', '350866')
def blip(at, g, j=0, r=1.0):   # THE HERO: one pixel filling: a soft recorded digital blip (rotating takes, pitched by r) on a tiny tonal pop
    hitf('f8x_blip', BLIPS[j % 3], at, 0.45 * g, 0.3, 300, 4500, r=r, pre=0.003); place(pop(640.0 * r, 0.06), at, 0.1 * g)
def click78(at, g, j=0):   # a mouse click (two recordings, their loudest clicks in turn)
    if j % 2 == 0: hitf('f8x_mouse', '119139', at, 0.55 * g, 0.12, 300, 4500, nth=(j // 2) % 3, pre=0.004)
    else: hitf('f3_mouse', '678248', at, 0.5 * g, 0.12, 300, 4500, nth=(j // 2) % 2, pre=0.004)
def fill(at, g, j=0, r=1.0):   # a click and the pixel filling just after it
    click78(at - 0.04, 0.8 * g, j); blip(at, g, j, r)
def cascade(a, b, g, n_, seed=0, acc=1.6, r0=1.0, r1=1.5, clicks=0.35):   # pixels flooding in: n_ blips, closer and closer, pitch climbing
    for j in range(n_):
        u = (j / max(1, n_ - 1)) ** (1 / acc); t = a + u * (b - a); r = r0 + (r1 - r0) * (j / max(1, n_ - 1))
        blip(t, g * rng_f(seed + j, 0.6, 1.0), seed + j, r * rng_f(seed + 3 * j, 0.96, 1.04))
        if clicks and j % 4 == 0: click78(t - 0.02, clicks * g, seed + j)
_TALLY = {}
def tallyclick(at, g, j=0):   # one click of the mechanical tally counter (its n-th loudest click)
    k = j % 6
    if k not in _TALLY: _TALLY[k] = pk('f8x_tally', '664698', 0.1, 0.005, k)
    x = _TALLY[k]
    if x is not None: place(band(x, 300, 4500), at - 0.005, 0.5 * g)
def cash(a, b, g, f0=1900.0, p0=0.13, p1=0.045):   # the $ counter racing: tally clicks getting faster, tonal counter ticks climbing
    t = a; j = 0
    while t < b - 0.02:
        p = (t - a) / max(0.1, b - a); tallyclick(t, g * (0.7 + 0.3 * (j % 2)), j); place(tick(f0 * (1 + 0.3 * p)), t, 0.22 * g)
        t += p0 + (p1 - p0) * p; j += 1
def envtear(at, g): hitf('f8x_env', '593146', at, 0.8 * g, 0.9, 250, 4500, pre=0.03)   # the envelope ripped open
def letter(at, g, nth=0): hitf('paper', -1, at, 0.45 * g, 0.4, 250, 4500, nth=nth, pre=0.02)   # a letter / bill unfolded
def rustle78(at, g, dur=0.6, nth=0): hitf('newspaper', '471903', at, 0.6 * g, dur, 250, 4500, nth=nth, pre=0.03)   # newspaper rustle
def pressrun(a, b, g, start=14.0): ff('f8x_press', '405009', a, b, g, 60, 4000, start, 0.15)   # the press running up to speed (close)
def frontpage(at, g): hitf('paper', -1, at, 0.55 * g, 0.4, 250, 4500, nth=1, pre=0.02); place(thump(120, 0.12), at, 0.3 * g)   # the front page slapped
def typing(a, b, g, start=5.0, r=1.0): ff('keyboard', '546167', a, b, g, 300, 4500, start, 0.05, r)   # keyboard typing
def priceup(at, g, f=600.0): chip(at, g, f)   # a price tag / label popping on
def sticker(at, g, seed=0):   # a sticker peeled and pressed on the bag: a short tape peel (recorded), a soft press
    hitf('f5x_tape', '383869', at, 0.45 * g, 0.25, 300, 4500, nth=seed % 4, pre=0.02); place(knock(rng_f(seed, 700, 900), 0.05), at + 0.2, 0.18 * g)
def coin78(at, g, seed=0): hitf('f2_coin', '709261', at, 0.35 * g, 0.4, 400, 4500, nth=seed % 3, pre=0.01)   # a coin handed over
def arrows(a, b, g, n_, seed=0):   # visitor arrows streaming into the page: short soft whooshes, overlapping
    for j in range(n_):
        t = a + (b - a) * j / max(1, n_ - 1); whoosh(t, g * rng_f(seed + j, 0.5, 0.9), (seed + j) % 3, 0.45, 3500)
def spark(at, g, j=0):   # a click sparking on a square: the click, a blip and a tiny bright crackle
    click78(at - 0.02, 0.6 * g, j); blip(at, 0.7 * g, j, 1.3); place(crackle(0.18, 8, 1500, 4200, 80 + j, 0.003), at + 0.01, 0.25 * g)
def bid(at, g, j=0): blip(at, 0.8 * g, j, 1.1 + 0.05 * (j % 4)); tallyclick(at + 0.03, 0.6 * g, j)   # a bid landing on the auction screen
def hum78(a, b, g): ff('f3_pcfan', '146951', a, b, g, 60, 2000, 45.0, 0.2)   # the page's server / screen hum (for the black-out)
def powerdown78(at, g):   # the page going dark: a big breaker thunk, a low thump, a short falling power-down
    hitf('f2_breaker', '451933', at, 0.7 * g, 0.5, 60, 4000, pre=0.005); place(thump(58, 0.45), at, 0.7 * g)
    hitf('f8x_down', '348249', at + 0.02, 0.3 * g, 0.9, 80, 2500, pre=0.02)
def reboot(at, g):   # the page coming back: the PC spinning up (recorded) and a warm startup chime
    hitf('f8x_boot', '883502', at, 0.35 * g, 2.5, 200, 4000, pre=0.01)
def spinup(a, b, g): ff('f8x_boot', '453818', a, b, g, 80, 3000, 2.0, 0.15)   # the computer spinning up
def door78(at, g): hitf('f8x_door', '463779', at, 0.65 * g, 0.9, 100, 4000, pre=0.03)   # the university door opening
def tapfinger(at, g): place(knock(1200, 0.04), at, 0.12 * g)   # a fingertip tap

# ---- [0] HOOK "How do you make a million dollars, selling tiny dots for a dollar each? This student did it in five months."
# shots_a.js A0a (frame 1): close on THE STUDENT clicking the trackpad: ONE dot lights on the wall behind him per click (clicks 0.14, 0.36, 0.55,
# 0.72, "+$1" pops; sparkle 0.17), then the whole block floods in (0.82 .. 1.25, fast taps), then 100 -> 20,000 sold to b0 = 'selling' - 0.06;
# A0b (b0): pull back: the whole wall filling block by block (20,000 -> 880,000 by 'This' - 0.21), he cheers, fists up 2.95 .. 3.3;
# A0c (c0 = 'This' - 0.06): THE THUMBNAIL: his amazed face, hands to his cheeks 3.78 .. 4.12, the million lands MIL = 4.15 (sparkle + 0.02), held
# still 4.3 .. 4.75 (thumbnail 4.6), then his hands drop to the desk edge, drumming, as he laughs (4.78 .. 5.3)
t0 = dict(selling=W(0, 'selling', 0.33), This=W(0, 'this', 0.7), months=W(0, 'months', 0.92))
CLK0 = (0.14, 0.36, 0.55, 0.72); B0B = t0['selling'] - 0.06; B0C = t0['This'] - 0.06; MIL = 4.15
bedroom(0.0, T[1] - 0.02 + X0, 1.0)
for j, q in enumerate(CLK0): fill(q, 1.0 - 0.06 * j, j, 1.0 + 0.05 * j); popfx(q + 0.03, 0.25, 600.0 + 30 * j)   # one dot per click, "+$1"
sparkle(0.17, 0.3)
for j in range(6): click78(0.84 + 0.075 * j, 0.45, j + 4)   # fast taps on the trackpad
cascade(0.82, 1.25, 0.55, 14, 10, 1.0, 1.1, 1.35, 0.0)   # the whole block floods in
cascade(1.25, B0B, 0.45, 10, 30, 1.4, 1.3, 1.45, 0.25)   # block after block
cash(0.82, MIL, 0.5, 1900.0, 0.13, 0.04)   # the $ counter racing to $1,000,000
flight(B0B, 0.45); cascade(B0B + 0.05, B0C - 0.1, 0.38, 24, 40, 1.3, 1.25, 1.7, 0.15)   # pull back: the wall filling block by block
hitf('sheets', '435290', 2.95, 0.3, 0.4, 200, 3500, nth=1, pre=0.03)   # fists up
whoosh(B0C - 0.05, 0.2, 0, 0.4, 3500); cascade(B0C, MIL - 0.05, 0.25, 8, 70, 1.0, 1.6, 1.8, 0.0)   # the thumbnail: the last blocks
place(ding(1318.5, 0.3, 0.9), MIL, 0.1); sparkle(MIL + 0.02, 0.4)   # $1,000,000 (then held still: only the bed)
for j, q in enumerate((5.02, 5.2, 5.37)): place(knock(rng_f(j, 300, 360), 0.08), q, 0.08 + 0.04 * j); place(thump(140, 0.06), q, 0.06)   # his hands drop to the desk edge, drumming (4.78 ..)
cue(0.0, 'hook A0a: BEDROOM bed; CLICK + BLIP x4 %s ("+$1" pops, sparkle 0.17); fast taps + BLOCK FLOOD (14 blips) 0.82-1.25, 10 more to %.2f; $ COUNTER (tally 664698 + ticks) 0.82-%.2f; A0b %.2f pull back + WALL CASCADE (24) to %.2f, fists up 2.95; A0c %.2f thumbnail: 8 blips, MILLION ding + sparkle %.2f, still 4.3-4.75' % ('/'.join('%.2f' % q for q in CLK0), B0B, MIL, B0B, B0C - 0.1, B0C, MIL))

# ---- [1] "In two thousand and five, a student in England was about to start university, and he was scared of the debt."
# A1a (TB(1) - 0.02, crossfade; 2005): the bedroom before the page: the envelope jiggles in his hands (.. a + 0.95), he slides the university offer
# out (pull a + 0.85 .. a + 1.5) and it unfolds as he lifts it (a + 1.55 .. a + 2.1), grinning; A1b ('university' - 0.06): closer: the STUDENT LOAN statement with its red DEBT stamp; he slumps on 'scared'
# ('scared' - 0.1 .. + 0.45)
t1 = dict(university=W(1, 'university', 0.6), scared=W(1, 'scared', 0.83), debt=W(1, 'debt', 0.93))
A1 = T[1] - 0.02; A1B = t1['university'] - 0.06
bedroom(A1 - X0, T[2] - 0.04 + X0, 1.0, 12.0); flight(A1, 0.5); chip(T[1] + 0.05, 0.3, 600.0)   # 2005
envslide(A1 + 0.2, 0.1, 0); envslide(A1 + 0.85, 0.15, 1); letter(A1 + 1.55, 0.45, 0)   # the envelope handled, the offer slid out, unfolded
whoosh(A1B - 0.05, 0.12, 1, 0.4, 3000); letter(A1B + 0.02, 0.4, 2)   # the loan statement
hitf('creak', '590171', t1['scared'] + 0.05, 0.22, 0.5, 150, 3000, pre=0.02); place(thump(90, 0.25), WE(1, 'debt', 0.97) + 0.02, 0.3)   # he slumps
cue(T[1], 'beat 1: A1a BEDROOM; 2005 chip; ENVELOPE handled / offer SLID OUT (envelope 328676 / 444426) %.2f, unfolded %.2f; A1b %.2f LOAN statement (paper); slump creak %.2f, thump %.2f' % (A1 + 0.8, A1 + 1.55, A1B, t1['scared'] + 0.05, WE(1, 'debt', 0.97) + 0.02))

# ---- [2] "So he built a web page with a million tiny dots, called pixels, and put them up for sale at a dollar each."
# A2a (TB(2) - 0.04): over his shoulder: he types (to 'dots' + 0.2); the page builds on the laptop (a + 0.15 .. 'dots' + 0.05), the empty grid sweeps
# in on 'million tiny dots'; A2b ('called' - 0.06): the wall: he stands beside it; snap in on 'pixels' + 0.02 to the 10 x 10 pixels of a block; the
# "$1 EACH" tag pops up in his hand ('dollar' - 0.2, sparkle + 0.05); zoom out 'sale' - 0.1 .. + 0.35
t2 = dict(built=W(2, 'built', 0.06), million=W(2, 'million', 0.25), dots=W(2, 'dots', 0.37), called=W(2, 'called', 0.47), pixels=W(2, 'pixels', 0.5), sale=W(2, 'sale', 0.78), dollar=W(2, 'dollar', 0.86))
A2 = T[2] - 0.04; A2B = t2['called'] - 0.06
bedroom(A2 - X0, T[3] - 0.02 + X0, 1.0, 25.0)
typing(A2 + 0.05, t2['dots'] + 0.2, 0.5)
whoosh(t2['million'] - 0.1, 0.12, 2, 0.5, 3000); blip(t2['million'], 0.5, 1, 0.8); place(ding(880.0, 0.3, 0.6), t2['million'] + 0.02, 0.07)   # the empty grid sweeps in
whoosh(A2B - 0.05, 0.12, 1, 0.4, 3000)
whoosh(t2['pixels'] - 0.04, 0.22, 0, 0.35, 3500); place(thump(80, 0.2), t2['pixels'] + 0.03, 0.25)   # snap in to the pixels
for j in range(4): blip(t2['pixels'] + 0.15 + 0.08 * j, 0.3, j, 1.2 + 0.06 * j)   # tiny pixels glinting
whoosh(t2['sale'] - 0.1, 0.12, 2, 0.5, 3000)   # zoom out
priceup(t2['dollar'] - 0.2, 0.4, 640.0); sparkle(t2['dollar'] + 0.05, 0.25)   # $1 EACH
cue(T[2], 'beat 2: A2a BEDROOM: TYPING 546167 %.2f-%.2f, grid sweeps in %.2f; A2b %.2f wall: SNAP IN %.2f + pixel blips; zoom out %.2f; $1 EACH tag %.2f' % (A2 + 0.05, t2['dots'] + 0.2, t2['million'], A2B, t2['pixels'] + 0.02, t2['sale'] - 0.1, t2['dollar'] - 0.2))

# ---- [3] "You bought them in blocks of a hundred, and filled your block with your own little advert and a link."
# A3a (TB(3) - 0.02): insert on the laptop: the cursor clicks ('blocks' - 0.1) and drags out one block ('blocks' - 0.1 .. + 0.45), "100 PIXELS = $100"
# pops on 'hundred' - 0.05; A3b ('and' - 0.06): at the wall: the block glows, the rocket advert drops into it (lands 'own' - 0.05, impact + 0.04), the
# cursor clicks it (CLK = 'link' - 0.08: LINK pops + 0.02, sparkle + 0.03)
t3 = dict(blocks=W(3, 'blocks', 0.15), hundred=W(3, 'hundred', 0.28), And=W(3, 'and', 0.4), own=W(3, 'own', 0.68), link=W(3, 'link', 0.92))
A3B = t3['And'] - 0.06; LAND3 = t3['own'] - 0.05; CLK3 = t3['link'] - 0.08
bedroom(T[3] - 0.02 - X0, T[4] - 0.02 + X0, 0.9, 40.0)
click78(t3['blocks'] - 0.1, 0.9, 0); cascade(t3['blocks'] - 0.05, t3['blocks'] + 0.45, 0.4, 10, 60, 1.0, 1.0, 1.25, 0.0)   # the block dragged out
priceup(t3['hundred'] - 0.05, 0.4, 560.0)   # 100 PIXELS = $100
whoosh(A3B - 0.05, 0.15, 1, 0.5, 3000); blip(A3B + 0.3, 0.4, 2, 0.9)   # at the wall, the block glows
whoosh(LAND3 - 0.25, 0.15, 2, 0.4, 3000); popfx(LAND3, 0.3, 480.0); place(thump(120, 0.1), LAND3 + 0.04, 0.3); blip(LAND3 + 0.03, 0.4, 0, 1.0)   # the rocket advert drops in
fill(CLK3, 0.9, 0, 1.3); popfx(CLK3 + 0.02, 0.2, 700.0); sparkle(CLK3 + 0.03, 0.3)   # the link clicked
cue(T[3], 'beat 3: A3a laptop insert: CLICK + drag, BLOCK (10 blips) %.2f; 100 = $100 %.2f; A3b %.2f wall: ADVERT drops %.2f; LINK CLICK %.2f' % (t3['blocks'] - 0.1, t3['hundred'] - 0.05, A3B, LAND3, CLK3))

# ---- [4] "Friends and family bought the first few. Then the newspapers found out."
# A4a (TB(4) - 0.02, crossfade): the kitchen: mum clicks 'buy' (a + 0.32), spins her laptop round to us (a + 0.5 .. a + 1.0): her heart block; the
# friend's guitar block lands (GLAND = 'first' - 0.1, sparkle + 0.06), he punches the air; A4b ('Then' - 0.06, crossfade): the print hall: the
# reporter holds up the front page STUDENT SELLS PIXELS ('Then' - 0.06 .. 'newspapers' - 0.05), the press rolling behind her
t4 = dict(first=W(4, 'first', 0.35), Then=W(4, 'then', 0.58), newspapers=W(4, 'newspapers', 0.67), found=W(4, 'found', 0.83))
A4 = T[4] - 0.02; BUY = A4 + 0.32; GLAND = t4['first'] - 0.1; A4B = t4['Then'] - 0.06
kitchen78(A4 - X0, A4B + X0, 1.0, 5.0); flight(A4, 0.5)
fill(BUY, 0.9, 0, 1.0)   # mum buys her heart block
hitf('sheets', '435290', A4 + 0.55, 0.2, 0.4, 200, 3500, nth=1, pre=0.03); place(knock(700, 0.05), A4 + 1.0, 0.15)   # the laptop spun round
blip(GLAND, 0.7, 1, 1.12); sparkle(GLAND + 0.06, 0.3, 1318.5)   # the friend's guitar block lands
pressroom(A4B - X0, T[5] - 0.02 + X0, 1.0); flight(A4B, 0.5); pressrun(A4B, T[5] - 0.02, 0.35)
rustle78(A4B + 0.05, 0.6, 0.7, 0); frontpage(t4['newspapers'] - 0.05, 0.5)   # the front page held up
cue(T[4], 'beat 4: A4a KITCHEN (473718): mum CLICK + BLIP %.2f, laptop spun, guitar block %.2f + sparkle; A4b %.2f PRINT HALL: PRESS 94713 + 405009, NEWSPAPER rustle 471903 %.2f, front page up %.2f' % (BUY, GLAND, A4B, A4B + 0.05, t4['newspapers'] - 0.05))

# ---- [5] "Companies piled in, one after another. / Give me a thousand of them, right now!"
# A5a (TB(5) - 0.02, crossfade): the office: a track along three workers clicking at their desks, adverts raining into the wall screen; the middle
# worker cheers on 'another'; A5b ('Give' - 0.06): the BOSS slams his desk (S1 = 'Give' - 0.02, S2 = 'now' - 0.02), his 1,000-pixel block lands on
# 'thousand' + 0.02; his line is ducked: the slams are kept low (mostly the thump) under the duck
t5 = dict(piled=W(5, 'piled', 0.12), another=W(5, 'another', 0.38), Give=W(5, 'give', 0.47), thousand=W(5, 'thousand', 0.59), now=W(5, 'now', 0.87))
A5 = T[5] - 0.02; A5B = t5['Give'] - 0.06; S1 = t5['Give'] - 0.02; S2 = t5['now'] - 0.02; LAND5 = t5['thousand'] + 0.02
Tbs = BS[0][0] if BS else t5['Give']; Tbs1 = BS[-1][1] if BS else Tbs + 1.8
office78(A5 - X0, T[6] - 0.02 + X0, 1.0); flight(A5, 0.5)
for j, q in enumerate(np.arange(A5 + 0.15, A5B - 0.1, 0.19)): click78(float(q), 0.4, j)   # the workers clicking
cascade(t5['piled'] - 0.05, A5B - 0.1, 0.5, 14, 90, 1.6, 1.0, 1.5, 0.0); cash(t5['piled'], A5B, 0.35, 2000.0, 0.11, 0.05)   # adverts raining in
hitf('sheets', '435290', t5['another'] - 0.15, 0.2, 0.4, 200, 3500, nth=2, pre=0.03)   # the cheer
deskslam(S1, 0.45); deskslam(S2, 0.5); blip(LAND5, 0.35, 1, 0.8)   # SLAM (ducked), his block lands, SLAM
for q in (S1, S2): place(knock(1100, 0.04), q + 0.08, 0.12); place(knock(780, 0.05), q + 0.13, 0.1)   # the papers and the pen pot jump
cue(T[5], 'beat 5: A5a OFFICE (534123 voiceless office loop, pc fans): workers clicking, ADVERTS RAIN (14 blips) + counter %.2f-%.2f; A5b %.2f boss line %.2f-%.2f ducked: DESK SLAMS 824382 %.2f / %.2f (low), block lands %.2f' % (t5['piled'] - 0.05, A5B - 0.1, A5B, Tbs, Tbs1, S1, S2, LAND5))

# ---- [6] "So why would anyone pay for a tiny square on a student's web page?"
# A6a (TB(6) - 0.02, crossfade): the bedroom, the wall nearly full: he scratches his head (a + 0.05 ..); A6b ('tiny' - 0.06): he reaches to one tiny
# square, snap in on 'tiny' + 0.02, it glows ('tiny' + 0.1 .. + 0.3), "?" pops on 'square' - 0.03 (sparkle + 0.02); he looks back at us
t6 = dict(tiny=W(6, 'tiny', 0.44), square=W(6, 'square', 0.54))
A6 = T[6] - 0.02; A6B = t6['tiny'] - 0.06
bedroom(A6 - X0, T[7] - 0.02 + X0, 1.0, 50.0); flight(A6, 0.5)
hitf('sheets', '435290', A6 + 0.15, 0.3, 0.6, 200, 3500, nth=1, pre=0.03)   # scratching his head (the hoodie)
whoosh(t6['tiny'] - 0.04, 0.22, 0, 0.35, 3500); blip(t6['tiny'] + 0.12, 0.45, 0, 0.9)   # snap in, the square glows
qpop(t6['square'] - 0.03, 0.55)
cue(T[6], 'beat 6: BEDROOM; head scratch %.2f; A6b %.2f SNAP IN %.2f, square glows %.2f; "?" pop %.2f' % (A6 + 0.15, A6B, t6['tiny'] + 0.02, t6['tiny'] + 0.12, t6['square'] - 0.03))

# ---- [7] "You see, everyone was talking about the page. So millions of people came to look, and every square was an advert they might click."
# shots_b.js B7a (TB(7) - 0.02, crossfade): the world map room: speech bubbles pop over the cities as the talk rises ('everyone' - 0.1 .. 'page' + 0.2),
# he points up at the page (sparkle 'page' + 0.03); B7b ('So' - 0.04): push up: streams of pixels fly in from everywhere ('millions' - 0.15 .. 'look'),
# the VISITORS counter races ('millions' - 0.1 .. 'and' + 0.3); B7c ('and' - 0.04, crossfade): his room: cursors click the adverts ('every' .. 'advert'),
# snap in on 'click' (sparkle + 0.05)
t7 = dict(everyone=W(7, 'everyone', 0.08), talking=W(7, 'talking', 0.16), page=W(7, 'page', 0.27), So=W(7, 'so', 0.37), millions=W(7, 'millions', 0.41), people=W(7, 'people', 0.48), look=W(7, 'look', 0.57), And=W(7, 'and', 0.65), every=W(7, 'every', 0.68), square=W(7, 'square', 0.72), advert=W(7, 'advert', 0.82), click=W(7, 'click', 0.93))
B7B = t7['So'] - 0.04; B7C = t7['And'] - 0.04
mapbed78(T[7] - 0.02 - X0, B7C + X0, 1.0); flight(T[7] - 0.02, 0.6)
for j, q in enumerate(np.linspace(t7['everyone'] - 0.05, t7['page'] - 0.05, 7)): popfx(float(q), 0.13 + 0.01 * j, 440.0 + 40 * (j % 4))   # speech bubbles popping over the cities
sparkle(t7['page'] + 0.03, 0.4)   # he points up at the page
whoosh(B7B - 0.05, 0.2, 0, 0.6, 3500); arrows(t7['millions'] - 0.15, t7['look'], 0.24, 8, 100)   # the push up, the streams of pixels flying in
cascade(t7['millions'] - 0.1, t7['look'] + 0.2, 0.22, 14, 130, 1.3, 1.1, 1.5, 0.0)   # the pixels arriving
cash(t7['millions'] - 0.1, t7['And'] + 0.3, 0.4, 2300.0, 0.1, 0.045)   # VISITORS
bedroom(B7C - X0, T[8] - 0.02 + X0, 0.9, 80.0); flight(B7C, 0.45)
for j, q in enumerate(np.linspace(t7['every'], t7['advert'] + 0.25, 8)): spark(float(q), 0.5 + 0.05 * j, j)   # the adverts being clicked
whoosh(t7['click'] - 0.06, 0.2, 0, 0.35, 3500); spark(t7['click'] + 0.03, 0.8, 9); sparkle(t7['click'] + 0.05, 0.4)
cue(T[7], 'beat 7: B7a MAP (quiet studio): 7 speech-bubble pops %.2f-%.2f, sparkle %.2f; B7b %.2f push: 8 STREAM whooshes + 14 blips %.2f-%.2f, VISITORS counter to %.2f; B7c %.2f ROOM: 8 CLICK SPARKS %.2f-%.2f, snap + spark %.2f' % (t7['everyone'] - 0.05, t7['page'] - 0.05, t7['page'] + 0.03, B7B, t7['millions'] - 0.15, t7['look'], t7['And'] + 0.3, B7C, t7['every'], t7['advert'] + 0.25, t7['click'] + 0.03))

# ---- [8] "It's like selling space on your school bag, one sticker at a time, while the whole world walks past."
# B8a (TB(8) - 0.02, crossfade): the playground: the kid holds up his bag covered in stickers, taps them on 'selling', snap in on 'bag'; B8b ('one' - 0.04):
# a girl presses ONE more sticker on (PRESS = 'sticker' + 0.22, sparkle + 0.02), the coin goes into his hand (HAND = 'time' + 0.02); pull back on
# 'while' .. 'past': the world walks past the railing (walkers from TB(8) - 0.2 for 4.8 s)
t8 = dict(selling=W(8, 'selling', 0.08), bag=W(8, 'bag', 0.32), one=W(8, 'one', 0.4), sticker=W(8, 'sticker', 0.44), time=W(8, 'time', 0.55), While=W(8, 'while', 0.66), past=W(8, 'past', 0.89))
PRESS = t8['sticker'] + 0.22; HAND = t8['time'] + 0.02
playground(T[8] - 0.02 - X0, T[9] - 0.02 + X0, 1.0); flight(T[8] - 0.02, 0.6)
hitf('sheets', '435290', t8['selling'] - 0.22, 0.3, 0.45, 200, 3500, nth=1, pre=0.03)   # he shows the bag off ('selling' - 0.25 .. + 0.05)
coin78(T[8] + 0.02, 0.35, 2)   # the second kid waves his coin
whoosh(t8['bag'] - 0.06, 0.18, 0, 0.35, 3500); hitf('sheets', '435290', t8['bag'], 0.3, 0.4, 200, 3500, nth=2, pre=0.03)   # snap in, the bag held up
sticker(PRESS - 0.2, 1.0, 0); sparkle(PRESS + 0.02, 0.3)   # ONE more sticker
coin78(HAND, 0.9, 1)   # the coin into his hand
steps(T[8] - 0.2, T[9] + 0.05, 0.22, 0, 8.0); steps(t8['While'] - 0.1, T[9] + 0.05, 0.25, 1, 14.0); whoosh(t8['While'] - 0.1, 0.15, 1, 0.6, 3000)   # the world walks past; pull back
cue(T[8], 'beat 8: PLAYGROUND (238549 under 1.1 kHz: no clear words): bag shown %.2f; snap + bag %.2f; STICKER (tape 383869) pressed %.2f; COIN 709261 %.2f; walkers steps, pull back %.2f' % (t8['selling'] - 0.22, t8['bag'], PRESS, HAND, t8['While'] - 0.1))

# ---- [9] "He sold the last thousand pixels in an online auction, for thirty-eight thousand dollars."
# B9a (TB(9) - 0.02, crossfade): his room: the GOING GONE auction on the wall screen, the gavel tapping in his hand, bids climbing (bids 3 -> 43 from
# TB(9) - 0.2 to the second 'thousand'); he points at THE LAST 1,000 PIXELS on 'last'; B9b ('for' - 0.04): closer, the bid hits $38,100, the gavel
# BANGS on 'dollars' + 0.03 (impact + 0.01): SOLD
t9 = dict(last=W(9, 'last', 0.14), pixels=W(9, 'pixels', 0.3), online=W(9, 'online', 0.46), auction=W(9, 'auction', 0.57), For=W(9, 'for', 0.65), thirty=W(9, 'thirty-eight', 0.7), thousand2=W(9, 'thousand', 0.78, 2), dollars=W(9, 'dollars', 0.86))
BANG = t9['dollars'] + 0.03
bedroom(T[9] - 0.02 - X0, T[10] - 0.02 + X0, 0.8, 60.0); flight(T[9] - 0.02, 0.6)
blip(t9['last'] + 0.05, 0.55, 1, 0.85)   # the last empty square
nb = 12; bt = [T[9] + (t9['thousand2'] - T[9]) * ((k + 1) / nb) ** 0.8 for k in range(nb)]
for j, q in enumerate(bt): bid(q, 0.45 + 0.03 * j, j)   # bids landing
cash(t9['For'] - 0.05, t9['thousand2'] + 0.15, 0.3, 2100.0, 0.09, 0.05)   # the bid racing to $38,100
whoosh(t9['For'] - 0.08, 0.15, 1, 0.4, 3000); gavel_(BANG, 0.45, '618138'); sparkle(BANG + 0.2, 0.3)   # SOLD
cue(T[9], 'beat 9: ROOM (bedroom bed): last square %.2f; %d BIDS %.2f-%.2f; bid counter %.2f-%.2f; GAVEL 618138 BANG %.2f' % (t9['last'] + 0.05, nb, bt[0], bt[-1], t9['For'] - 0.05, t9['thousand2'] + 0.15, BANG))

# ---- [10] "Then hackers demanded money, or they'd knock the page offline. / Pay up, or your page goes dark! / He refused, and the page came back."
# B10a (TB(10) - 0.02, crossfade): the hacker in his dark room, typing; PAY UP comes up on his wall screen ('demanded' - 0.05 .. 'money' + 0.2);
# B10b ('or' - 0.04, crossfade): the student's room: the page glitches and blinks out square by square ('knock' - 0.05 .. 'offline' + 0.1), OFFLINE, he
# turns, shocked; B10c ('Pay' - 0.1, crossfade): close on the hacker, his line (ducked; only a soft glitch and flash on 'dark' + 0.02);
# B10d ('He' - 0.04, crossfade): the student shakes his head; the page flickers back ('came' - 0.05 .. 'back' + 0.05, sparkle 'came' + 0.08), fists pumping
t10 = dict(hackers=W(10, 'hackers', 0.03), demanded=W(10, 'demanded', 0.09), money=W(10, 'money', 0.15), Or=W(10, 'or', 0.21), knock=W(10, 'knock', 0.25), offline=W(10, 'offline', 0.35), Pay=W(10, 'pay', 0.43), dark=W(10, 'dark', 0.65), He=W(10, 'he', 0.73), refused=W(10, 'refused', 0.75), came=W(10, 'came', 0.9), back=W(10, 'back', 0.94))
B10B = t10['Or'] - 0.04; B10C = t10['Pay'] - 0.1; B10D = t10['He'] - 0.04; DARK = t10['offline'] + 0.1; Thk = HK[0][0] if HK else t10['Pay']; Thk1 = HK[-1][1] if HK else Thk + 1.8
darkroom(T[10] - 0.02 - X0, B10B + X0, 1.0); flight(T[10] - 0.02, 0.5)
typing(T[10] + 0.05, B10B, 0.5, 20.0, 1.3); glitch(t10['demanded'] - 0.05, 0.15, 0.35, 3, 0); popfx(t10['demanded'], 0.2, 300.0)   # PAY UP on the screen
bedroom(B10B - X0, B10C + X0, 0.8, 90.0); flight(B10B, 0.45); hum78(B10B, DARK, 0.2)
glitch(t10['knock'] - 0.3, 0.2, 0.3, 4, 1)
for j, q in enumerate(np.linspace(t10['knock'] - 0.05, DARK - 0.1, 9)): blip(float(q), 0.4, j, 0.75 - 0.03 * j)   # squares blinking out, falling
powerdown78(DARK, 0.75)   # OFFLINE
darkroom(B10C - X0, B10D + X0, 1.0, 15.0); flight(B10C, 0.4); glitch(t10['dark'] + 0.02, 0.2, 0.3, 3, 1)   # (under the duck)
bedroom(B10D - X0, T[11] - 0.02 + X0, 0.8, 100.0); flight(B10D, 0.45)
hitf('sheets', '435290', t10['He'] + 0.05, 0.3, 0.6, 200, 3500, nth=3, pre=0.03)   # he shakes his head, palm out
spinup(t10['came'] - 0.3, T[11] + 0.3, 0.3); glitch(t10['came'] - 0.05, 0.12, 0.3, 4, 2)
for j, q in enumerate(np.linspace(t10['came'] - 0.05, t10['back'] + 0.05, 5)): blip(float(q), 0.45, j, 0.9 + 0.08 * j)   # flickering back
sparkle(t10['came'] + 0.08, 0.35); reboot(WE(10, 'back', 0.97) + 0.02, 0.9)   # the page is back (startup chime after 'back')
cue(T[10], 'beat 10: B10a DARK ROOM (pc fans 146951 / 181995, mains hum): TYPING %.2f-%.2f, PAY UP glitch %.2f; B10b %.2f ROOM: squares blink out %.2f-%.2f, POWER-DOWN (breaker 451933 + 348249) %.2f; B10c %.2f hacker line %.2f-%.2f ducked (soft glitch %.2f); B10d %.2f head shake, SPIN-UP 453818, flicker back %.2f-%.2f, STARTUP CHIME 883502 %.2f' % (T[10] + 0.05, B10B, t10['demanded'] - 0.05, B10B, t10['knock'] - 0.05, DARK - 0.1, DARK, B10C, Thk, Thk1, t10['dark'] + 0.02, B10D, t10['came'] - 0.05, t10['back'] + 0.05, WE(10, 'back', 0.97) + 0.02))

# ---- [11] "In total he made just over a million dollars. Then he quit university anyway."
# B11a (TB(11) - 0.02, crossfade; THUMBNAIL): close on his amazed face, the TOTAL racing up beside him ('total' - 0.05 .. 'million' + 0.1), the glow on
# 'million' .. 'dollars'; B11b ('Then' - 0.04, crossfade): the university's big doors swing open ('Then' - 0.12 .. 'Then' + 0.35), he strides out with his
# laptop ('Then' + 0.02 .. TB(12) - 0.12, dust 'Then' + 0.25), waving on 'university' (doors now 'Then' - 0.12 .. + 0.35)
t11 = dict(total=W(11, 'total', 0.06), million=W(11, 'million', 0.36), dollars=W(11, 'dollars', 0.45), Then=W(11, 'then', 0.62), quit=W(11, 'quit', 0.7), university=W(11, 'university', 0.75))
TOT = t11['million'] + 0.1; REG = WE(11, 'dollars', 0.55) + 0.03; B11B = t11['Then'] - 0.04; DOOR = t11['Then'] - 0.12   # the doors swing open 'Then' - 0.12 .. + 0.35
bedroom(T[11] - 0.02 - X0, B11B + X0, 0.8, 70.0); flight(T[11] - 0.02, 0.5)
cash(t11['total'] - 0.05, TOT, 0.5, 1900.0, 0.1, 0.04); cascade(t11['total'], TOT - 0.05, 0.22, 10, 120, 1.4, 1.2, 1.6, 0.0)   # $1,037,100
place(ding(1318.5, 0.3, 0.8), TOT + 0.02, 0.08); sparkle(TOT + 0.05, 0.3)   # the total lands (no register: its ring would sit on 'he quit')
outdoor78(B11B - X0, T[12] - 0.02 + X0, 1.0, 10.0); flight(B11B, 0.4); door78(DOOR + 0.05, 0.4); hitf('creak', '506665', DOOR + 0.1, 0.15, 0.6, 120, 3500, pre=0.03)
steps(t11['Then'] + 0.02, T[12] - 0.12, 0.35, 0, 12.0); whoosh(t11['university'] - 0.05, 0.1, 1, 0.4, 3000)   # he strides out, waves
cue(T[11], 'beat 11: B11a ROOM: TOTAL counter %.2f-%.2f + blips, ding + sparkle %.2f; B11b %.2f OUTSIDE (birds 851792): UNIVERSITY DOOR 463779 %.2f, steps %.2f-%.2f' % (t11['total'] - 0.05, TOT, TOT + 0.02, B11B, DOOR + 0.05, t11['Then'] + 0.02, T[12] - 0.12))

# ---- [12] CTA "Would you have bought a pixel?"  B12 (TB(12) - 0.02, crossfade): outside the hall, he holds ONE glowing pixel up to us on his
# fingertip (up TB(12) - 0.02 .. + 0.45, its glow TB(12) .. + 0.4, sparkle TB(12) + 0.35); chip WOULD YOU BUY ONE? from 'Would' - 0.02; a final blip after 'pixel'
t12 = dict(Would=W(12, 'would', 0.03), pixel=W(12, 'pixel', 0.58))
Tend = WE(12, 'pixel', 0.9)
outdoor78(T[12] - 0.02 - X0, D_ + 0.2, 0.7, 12.0); flight(T[12] - 0.02, 0.35)
blip(T[12] + 0.2, 0.55, 1, 1.0); place(ding(1568.0, 0.3, 0.9), T[12] + 0.22, 0.06); sparkle(T[12] + 0.35, 0.3)   # the pixel glows on his fingertip
chip(t12['Would'] - 0.02, 0.25, 560.0); blip(Tend + 0.04, 0.6, 0, 1.2)
cue(T[12], 'beat 12: OUTSIDE (birds); PIXEL GLOW blip %.2f, sparkle %.2f; WOULD YOU BUY ONE? chip %.2f; final blip %.2f' % (T[12] + 0.2, T[12] + 0.35, t12['Would'] - 0.02, Tend + 0.04))

# ---- per-beat trims (dB)
TRIM = {0: 0.0, 1: 0.0, 2: -0.5, 3: 0.0, 4: -2.5, 5: 0.0, 6: 0.0, 7: 0.0, 8: -1.5, 9: 0.0, 10: -1.0, 11: 0.0, 12: 0.0}
TG = np.ones(len(fx))
for i, b_ in enumerate(B):
    a_ = int(max(0, b_['start'] - 0.05) * SR); z_ = int(((B[i + 1]['start'] - 0.05) if i + 1 < len(B) else D_ + 1) * SR)
    TG[a_:z_] = 10 ** (TRIM.get(i, 0.0) / 20)
TG[int((D_ + 1) * SR):] = TG[int((D_ + 1) * SR) - 1]
k_ = int(0.25 * SR); TG = np.convolve(np.pad(TG, (k_, k_), mode='edge'), np.ones(k_) / k_, 'same')[k_:-k_]; fx *= TG
cue(0.0, 'per-beat trims (dB): ' + ' '.join(f'{i}:{v:+.1f}' for i, v in TRIM.items()))

# ---- the character lines: the effects dip under them (no cue lands there)
DIP = np.ones(len(fx))
SPANS = ([(BS[0][0], BS[-1][1])] if BS else []) + ([(HK[0][0], HK[-1][1])] if HK else [])   # the boss, the hacker
for a, b in SPANS:
    i0, i1 = int((a - 0.12) * SR), int((b + 0.1) * SR)
    DIP[i0:i1] = np.minimum(DIP[i0:i1], 0.4)
DIP = np.convolve(DIP, np.ones(int(0.08 * SR)) / int(0.08 * SR), 'same'); fx *= DIP
cue(CL[0][0] if CL else 0, 'character lines %s: effects dipped to 0.4' % ', '.join('%.2f-%.2f' % p for p in SPANS))

fx[int(D_ * SR):] = 0
print('cues:'); [print(f'  {t:6.2f}  {s}') for t, s in sorted(CUES)]

# ---- mouth.json: per-frame voice level for each speaker that has a moving mouth (the artist, the manager); an existing one is kept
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
