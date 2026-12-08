"""Voice + epic score + recorded CC0 sound design for "Why would an army parachute pianos to its soldiers?", at the
template levels (023 borrowed-ammo / 029 / 030): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4,
music 0.042 ducked 55 % under the voice. Recordings come from the runners' library (release sfx-v1 via EP/assets.txt;
SFX_ROOT overrides assets/sfx). The local and runner libraries hold different files under the same folder names, so
recordings are picked by duration rank (0 = the longest file in the folder: ambiences; -1 = the shortest: single hits)
and hits by their loudest moment, never by file name. A cue whose folders are all empty is skipped (and listed at the
end), never a crash; a few cues name a second folder to fall back on (plane -> the tone-built engine alone, stamp ->
impact, crickets -> the tone-built crickets alone).
No synthesised noise: the built sounds are all tonal (the C-47's radial engines and fly-over, raindrops dripping off the
tent fly, crickets, a reveal sparkle, a tin-box clink, wood knocks and hammer blows, a saw's harmonic rasp, a stick-slip
tape rip, a pump sprayer's dense high tone cluster, bugs' tiny chirps and buzz, a tired voiced sigh). Recorded beds are
band-limited under 4.5 kHz so rain never reads as static.
Ambient life under every scene: rain on the tents, drips, jungle birds and insects and mud footsteps in the camp; the
plane's drone and roar; the parachute flapping and the crate creaking; the evening insects and the crowd at the
sing-along; crickets in the tent at night; a busy New York piano workshop (hammers, saws, a motor hum); birds outside
mum's kitchen; a stamping office and a factory's machinery; golden-hour jungle birds and a happy crowd at the end.
Spot effects on the words (WT), all listed in the cue comments below.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here, so no speakers).
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, EP_DIR/mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=31, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def WT(bi, word, n=1, end=False):
    c = 0
    for w in B[bi]['words']:
        if w['w'].strip('.,!?:;"').lower() == word.lower():
            c += 1
            if c == n: return w['e'] if end else w['s']
    raise KeyError(word)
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
    for i, fo in enumerate(folder.split('|')):   # 'stamp|impact': the first folder that has files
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
def hitf(folder, which, at, g, dur=0.6, lo=0, hi=6000, nth=0, r=1.0, pre=0.04):   # a recorded hit, band-limited
    x = pk(folder, which, dur * r, pre, nth)
    if x is None: return
    if r != 1.0: x = rate(x, r)
    place(band(x, lo, hi), at - pre, g)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (0.3 s after the last word)
B_ = lambda i: B[i]['start']
# ---- tone-built (tonal only) sounds
def _t(d): return np.arange(int(max(0.01, d) * SR)) / SR
def engine(dur, f0=38.0, peak=None, wid=1.6, doppler=0.12):
    """twin radial engines + propeller: a low firing hum (many harmonics) with a blade-pass buzz; with `peak` it flies
    over: loudness swells to the peak and the pitch drops through it (Doppler)"""
    t = _t(dur); fr = np.full(len(t), f0); amp = np.ones(len(t))
    if peak is not None:
        x = (t - peak) / wid; fr = f0 * (1 + doppler * (-np.tanh(x * 1.5))); amp = 0.25 + 0.75 / (1 + x ** 2)
    ph = np.cumsum(fr) / SR; y = np.zeros(len(t))
    for h in range(1, 40):
        if h * f0 * 1.15 > 3500: break
        y += (1 / h ** 0.8) * np.sin(2 * np.pi * h * ph + h * 1.3)
    y2 = np.zeros(len(t))   # the second engine, a hair off: beating
    for h in range(1, 30):
        if h * f0 * 1.15 > 3000: break
        y2 += (1 / h ** 0.9) * np.sin(2 * np.pi * h * ph * 1.013 + h * 0.4)
    y = (y + 0.8 * y2) * (1 + 0.3 * np.sin(2 * np.pi * fr * 0.5 * t / f0 * 9))   # cylinder throb
    return fade(band(y * amp, 30, 3500), 0.6, 0.6)
def drip(f0=900.0, dur=0.09):   # a water drop "plip": a sine whose pitch flicks upward, quickly decaying
    t = _t(dur); fr = f0 * (1 + 1.2 * (1 - np.exp(-t / 0.012))); y = np.sin(2 * np.pi * np.cumsum(fr) / SR)
    return y * np.exp(-t / 0.025) * np.clip(t / 0.002, 0, 1)
def drips(a, b, g, seed=1, rate_=2.5):   # irregular drips off the tent fly / helmet brim (deterministic)
    rng = np.random.default_rng(seed); t = a
    while t < b:
        place(drip(rng.uniform(650, 1400)), t, g * rng.uniform(0.5, 1.0)); t += rng.exponential(1 / rate_) + 0.06
def crickets(dur, seed=2, n_=3):   # a few crickets: 4.2-4.8 kHz carriers in 3-pulse chirps (tonal, no noise)
    rng = np.random.default_rng(seed); t = _t(dur); y = np.zeros(len(t))
    for c in range(n_):
        fc = rng.uniform(4200, 4800); rep = rng.uniform(1.6, 2.6); off = rng.uniform(0, 1)
        ph = ((t + off) * rep) % 1.0; pulses = ((ph * rep * 30) % 1.0 < 0.55) & (ph < 3 / (30 * rep) * rep)
        gate = np.convolve(pulses.astype(float), np.ones(48) / 48, 'same')
        y += np.sin(2 * np.pi * fc * t) * gate * rng.uniform(0.5, 1.0)
    return fade(y, 0.5, 0.5)
def sparkle(dur=1.3, seed=3):   # a reveal sting: a cascade of high bell pings up a G-major arpeggio
    rng = np.random.default_rng(seed); y = np.zeros(int(dur * SR))
    for j, k in enumerate([79, 83, 86, 91, 95, 98, 103, 98, 103, 107]):
        f = 440 * 2 ** ((k - 69) / 12); s = int(j * 0.06 * SR); tt = _t(dur - j * 0.06)
        p = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt / 0.35)
        y[s:s + len(p)] += p[: len(y) - s] * rng.uniform(0.6, 1.0)
    return band(y, 0, 9000)
def modal(freqs, decays, amps, dur=0.5, click=True):   # a struck object: decaying sine modes (+ a tiny tonal click)
    t = _t(dur); y = np.zeros(len(t))
    for f, dk, a in zip(freqs, decays, amps): y += a * np.sin(2 * np.pi * f * t) * np.exp(-t / dk)
    if click: y += 0.4 * np.sin(2 * np.pi * 2200 * t) * np.exp(-t / 0.002)
    return y * np.clip(t / 0.0015, 0, 1)
def knock(f=180.0, dur=0.35): return modal([f, f * 2.27, f * 3.9, f * 5.4], [0.06, 0.035, 0.02, 0.012], [1, 0.6, 0.35, 0.2], dur)
def clink(f=1850.0): return modal([f, f * 1.73, f * 2.61, f * 3.95], [0.25, 0.18, 0.1, 0.06], [1, 0.7, 0.45, 0.25], 0.7, False)
def hammer(f=150.0): return knock(f, 0.3) + 0.5 * modal([2900, 4700], [0.08, 0.05], [1, 0.5], 0.3, False)   # wood + nail ping
def thump(f0=70.0, dur=0.5):   # a heavy low thud: a falling sine body
    t = _t(dur); fr = f0 * (1 + 1.5 * np.exp(-t / 0.03)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.12)
def saw(dur, strokes=3.0, seed=4):   # a hand saw: a harmonic rasp whose pitch and level follow each push and pull
    t = _t(dur); st = np.abs(np.sin(np.pi * strokes * t / dur)); fr = 140 + 260 * st
    ph = np.cumsum(fr) / SR; y = np.zeros(len(t))
    for h in range(1, 28): y += np.sin(2 * np.pi * h * ph + h * 0.9) / h ** 0.6
    return fade(band(y * (0.2 + st), 150, 3800), 0.03, 0.05)
def tape(dur=0.6):   # a stick-slip tape rip: a pulse train speeding up (buzzy, tonal), band-limited
    t = _t(dur); fr = 180 + 700 * (t / dur) ** 0.6; ph = np.cumsum(fr) / SR; y = np.zeros(len(t))
    for h in range(1, 20): y += np.cos(2 * np.pi * h * ph) / h ** 0.4
    return fade(band(y * (0.5 + 0.5 * np.sin(np.pi * t / dur)), 300, 4200), 0.01, 0.08)
def pssht(dur=0.45, seed=5):   # a pump sprayer's spray: a dense cluster of high tones (no noise), swelling and dying
    rng = np.random.default_rng(seed); t = _t(dur); y = np.zeros(len(t))
    for f in rng.uniform(2400, 4600, 70): y += np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28))
    env = np.clip(t / 0.03, 0, 1) * np.exp(-np.clip(t - 0.15, 0, None) / 0.12); return y * env
def bugs(dur=1.0, seed=6):   # bugs scattering: tiny rapid chirps plus a short wing buzz (tonal)
    rng = np.random.default_rng(seed); y = np.zeros(int(dur * SR)); t0 = 0.0
    while t0 < dur - 0.05:
        tt = _t(0.025); f = rng.uniform(2800, 4400) * (1 + 0.3 * tt / 0.025); p = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.025)
        s = int(t0 * SR); y[s:s + len(p)] += p[: len(y) - s] * rng.uniform(0.3, 0.8); t0 += rng.uniform(0.02, 0.07)
    tt = _t(dur); fb = 230 * (1 + 0.05 * np.sin(2 * np.pi * 7 * tt)); ph = np.cumsum(fb) / SR
    buzz = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 12)) * np.exp(-tt / (dur * 0.5))
    return band(y + 0.3 * buzz, 150, 5000)
def sigh(dur=1.3, f0=150.0):   # a tired voiced sigh "haaah": a falling voiced tone through an open-vowel formant filter
    t = _t(dur); fr = f0 * (1.15 - 0.35 * t / dur); ph = np.cumsum(fr) / SR; y = np.zeros(len(t))
    for h in range(1, 30):
        fh = h * f0; a = (1 / h) * (1 + 3 * np.exp(-((fh - 750) / 200) ** 2) + 2 * np.exp(-((fh - 1150) / 250) ** 2))
        y += a * np.sin(2 * np.pi * h * ph)
    return band(y * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5 * np.exp(-t / dur), 80, 3000)
def machine(dur, f0=55.0, bpm=150.0):   # factory machinery: a motor hum with a rhythmic metallic press (modal clanks)
    t = _t(dur); y = np.zeros(len(t)); ph = 2 * np.pi * f0 * t
    for h in range(1, 14): y += np.sin(h * ph + h * 0.7) / h ** 1.1
    y = band(y, 40, 1500) * 0.5; per = 60 / bpm; k = 0.0; j = 0
    while k < dur - 0.3:
        c = modal([420, 1130, 1870, 2650], [0.12, 0.08, 0.05, 0.03], [1, 0.6, 0.4, 0.2], 0.4, True) * (1.0 if j % 2 == 0 else 0.6)
        s = int(k * SR); y[s:s + len(c)] += c[: len(y) - s] * 0.8; k += per; j += 1
    return fade(y, 0.3, 0.3)
# ---- helpers for the recorded sounds
def rain(a, b, g, start=5.0, which=0):   # rain on canvas: two rain recordings, band-limited under 4.5 kHz
    bedf('rain', which, a, b, g, 120, 4200, start, 0.6); bedf('rain', which + 1, a, b, g * 0.5, 200, 3500, start * 1.7, 0.6)
def jungle(a, b, g, start=10.0):   # jungle life: birds, the forest bed, palms in the breeze
    bedf('birds', 0, a, b, g * 0.6, 700, 4500, start, 0.6); bedf('forest', 0, a, b, g * 0.7, 80, 4500, start * 1.3, 0.6)
    bedf('palms', 0, a, b, g * 0.4, 100, 3500, start * 0.7, 0.6)
def squelch(a, b, g, which=0, start=3.0, r=0.8):   # mud footsteps: forest footsteps slowed and darkened
    if b <= a: return
    x = sl('footsteps_forest', which, start, (b - a) * r + 0.1, 0.08, 0.3)
    if x is not None: place(fade(band(rate(x, r), 50, 2500)[: int((b - a) * SR)], 0.08, 0.3), a, g)
def whoosh(at, g, which=-1, dur=0.7, hi=4500, nth=0): hitf('whoosh', which, at - 0.08, g, dur, 0, hi, nth)
def chute(a, b, g, start=2.0): bedf('sheets', 0, a, b, g, 150, 3500, start, 0.3)   # the parachute canopy flapping
def creaks(a, b, g, start=10.0, r=0.8): bedf('creak', 0, a, b, g, 60, 3000, start, 0.3, r)   # the crate swinging on its lines
def crowd(a, b, g, start=5.0): bedf('crowd', 0, a, b, g, 120, 4000, start, 0.5)
def cheer(at, dur, g, which=0, start=1.0): place(band(sl('cheer', which, start, dur, 0.15, 0.6), 150, 4500), at, g)

# ---- HOOK (0-4.5): the crate swinging under its canopy in the stormy-bright sky: the plane's drone fading away, light
# rain, the canopy flapping and the crate creaking; a soldier's tin mug clanks into the mud on "soldiers"
pc, pn, so = WT(0, 'parachute'), WT(0, 'pianos'), WT(0, 'soldiers')
rain(0, B_(1) + 0.4, 0.8, 3.0); jungle(0, B_(1) + 0.4, 0.5, 4.0)
tbed(fade(engine(B_(1) + 0.5), 0.05, 2.5)[: int((B_(1) + 0.5) * SR)] * np.linspace(1, 0.45, int((B_(1) + 0.5) * SR)), 0, 0.6)
chute(0.1, B_(1), 0.6, 1.0); creaks(0.3, B_(1), 0.5, 5.0)
whoosh(pc, 0.3, 1, 1.0)
place(sparkle(1.0), pn, 0.12)
hitf('metal', -1, so + 0.1, 0.35, 0.5, 200, 5000); place(thump(90, 0.3), so + 0.12, 0.25); hitf('splash', -1, so + 0.35, 0.15, 0.4, 0, 3500)
# ---- 1943 (4.5-10.7): the camp in the rain: rain on the tents, drips off the fly, jungle birds and insects under it, mud
# footsteps as you slog up; on "raining" the rain swells, water pours out of a helmet and drips off your brim
nt, mu, rn = WT(1, 'nineteen'), WT(1, 'muddy'), WT(1, 'raining')
rain(B_(1) - 0.3, B_(2) + 0.3, 0.85, 20.0); jungle(B_(1) - 0.3, B_(2) + 0.3, 0.45, 30.0)
drips(B_(1), B_(2), 0.12, 1)
squelch(B_(1) + 0.2, rn, 0.5, 0, 8.0)
hitf('splash', -2, mu, 0.2, 0.5, 0, 3000, r=0.8)                                        # a boot sinks into the mud
bedf('rain', 0, rn - 0.2, B_(2) + 0.2, 0.6, 150, 4200, 40.0, 0.4)                       # a swell on "raining"
place(band(sl('pour', 0, 2.0, 1.4, 0.05, 0.4), 80, 4000), rn + 0.2, 0.3)               # the buddy bails out his helmet
drips(rn, B_(2), 0.16, 2, 5.0)
# ---- PLANE (10.7-15.4): the C-47's engines build from "Then", roar overhead on "roars" and fade; the crate floats down
# (canopy flapping, lines creaking, swinging); a big mud SPLAT and a thud on "parachute"
th, ro, fl, pa = WT(2, 'then'), WT(2, 'roars'), WT(2, 'floats'), WT(2, 'parachute')
rain(B_(2) - 0.2, B_(3) + 0.3, 0.6, 60.0); jungle(B_(2) - 0.2, B_(3) + 0.3, 0.35, 50.0)
pa0 = th - 0.6; pdur = fl - pa0 + 1.5
place(norm(engine(pdur, 38.0, peak=ro + 0.3 - pa0, wid=1.1)), pa0, 0.75)               # tone-built fly-over (always)
bedf('plane', 0, pa0, fl + 1.2, 0.8, 40, 3500, 20.0, 0.5)                               # the recorded plane (runner library)
whoosh(ro, 0.45, 0, 1.4, 3000); hitf('thunder', 0, ro + 0.05, 0.25, 1.5, 25, 400)      # the roar's low rush
chute(fl - 0.2, pa + 0.1, 0.8, 7.0); creaks(fl, pa + 0.1, 0.7, 20.0, 0.7)
hitf('splash', 0, pa + 0.15, 0.75, 0.9, 0, 4000, r=0.8)                                  # SPLAT into the mud
hitf('impact', 0, pa + 0.15, 0.6, 0.6, 0, 1500); place(thump(55, 0.6), pa + 0.15, 0.5)
hitf('sheets', -1, pa + 0.45, 0.3, 0.8, 150, 3500)                                       # the canopy collapses over it
# ---- CRATE (15.4-21.7): four of you heave on ropes (rope strain, mud sucking, footsteps); the crowbar creaks in, a wood
# CRACK on "crack", the panel falls flat on "open"; the reveal sparkle on "piano"; a tin box clinks open on "tuning kit"
dr, mu3, ck, op, ins, pi, tk = WT(3, 'drag'), WT(3, 'mud'), WT(3, 'crack'), WT(3, 'open'), WT(3, 'inside'), WT(3, 'piano'), WT(3, 'tuning')
rain(B_(3) - 0.2, B_(4) + 0.2, 0.5, 80.0); jungle(B_(3) - 0.2, B_(4) + 0.2, 0.35, 70.0)
drips(B_(3), B_(4), 0.1, 3)
place(band(sl('rope', 0, 6.0, ck - dr + 0.2, 0.1, 0.3), 60, 3500), dr - 0.05, 0.45)   # ropes straining
squelch(dr, ck, 0.55, 1, 14.0, 0.7)
place(band(rate(sl('splash', 0, 4.0, 1.2, 0.1, 0.4), 0.6), 30, 1800), mu3 - 0.1, 0.35)  # the mud sucks at the crate
hitf('creak', -2, ck - 0.45, 0.5, 0.5, 80, 3500, r=0.8)                                 # the crowbar biting in
hitf('metal', 1, ck - 0.4, 0.2, 0.3, 300, 5000)
hitf('bones', 0, ck, 0.6, 0.5, 100, 5000); hitf('crash', -1, ck + 0.02, 0.35, 0.6, 80, 4500)   # the wood CRACK
place(knock(160, 0.4), ck + 0.02, 0.4)
hitf('impact', -1, op + 0.15, 0.5, 0.5, 0, 3000); place(knock(110, 0.45), op + 0.15, 0.45)   # the panel slaps down
hitf('splash', -1, op + 0.2, 0.2, 0.4, 0, 3000)
place(sparkle(1.4, 7), pi - 0.05, 0.3)
place(clink(1900), tk, 0.22); place(clink(2450), tk + 0.12, 0.16); hitf('metal', -1, tk + 0.05, 0.2, 0.4, 400, 6000)
# ---- SING-ALONG (21.7-26.8): paper rustles as you turn the sheet music round; the cook cracks his knuckles and the stool
# creaks; on "sunset" the rain has stopped: an evening insect bed, the crowd gathering, cheers and claps on "singing"
nb, rd_, cook, pl, ss, sg = WT(4, 'nobody'), WT(4, 'read'), WT(4, 'cook'), WT(4, 'play'), WT(4, 'sunset'), WT(4, 'singing')
rain(B_(4) - 0.2, ss + 0.2, 0.4, 100.0); jungle(B_(4) - 0.2, ss + 0.3, 0.35, 90.0); drips(B_(4), ss + 0.5, 0.08, 4)
hitf('paper', 0, nb + 0.1, 0.4, 0.7, 150, 4500); hitf('paper', 1, rd_ + 0.2, 0.35, 0.6, 150, 4500)
hitf('bones', -1, cook, 0.25, 0.25, 200, 5000); hitf('bones', -2, cook + 0.12, 0.2, 0.25, 200, 5000)   # knuckles
hitf('creak', -1, pl - 0.1, 0.3, 0.5, 100, 3000)                                         # the piano stool
bedf('crickets', 0, ss - 0.3, B_(5) + 0.3, 0.45, 2500, 4500, 10.0)                      # evening insects
tbed(crickets(B_(5) - ss + 0.6, 2), ss - 0.3, 0.3)
crowd(ss - 0.2, B_(5) + 0.2, 0.55, 12.0); jungle(ss, B_(5) + 0.3, 0.3, 110.0)
cheer(sg, B_(5) - sg + 0.4, 0.4, 0, 2.0)
# ---- MYSTERY (26.8-30.9): the HQ tent: light rain on canvas, birds; pots and pans clatter on "metal" (the metal drive);
# a tiny whoosh as the model plane is lifted on "plane"
mt, p5pl = WT(5, 'metal'), WT(5, 'plane')
rain(B_(5) - 0.1, B_(6) + 0.2, 0.35, 120.0, 1); bedf('birds', 1, B_(5) - 0.1, B_(6) + 0.2, 0.3, 700, 4500, 20.0)
hitf('metal', 0, mt, 0.4, 0.9, 150, 5000); hitf('metal', 2, mt + 0.25, 0.3, 0.6, 150, 5000)
place(clink(1400), mt + 0.1, 0.12); place(clink(1650), mt + 0.4, 0.1)
whoosh(p5pl, 0.15, -2, 0.5)
# ---- YOU SEE (30.9-37.1): night in the tent: crickets and a soft rain, a tired sigh at the cot on "homesick", a paper
# rustle as you look at the photo of home; back to the sing-along on "nothing lifts a crowd": the crowd cheers and claps,
# helmets thrown in the air on "crowd"
ys, hs, hm, nl, cw = WT(6, 'see'), WT(6, 'homesick'), WT(6, 'home'), WT(6, 'nothing'), WT(6, 'crowd')
whoosh(ys, 0.25, -1)
bedf('crickets', 1, ys - 0.2, nl + 0.2, 0.6, 2500, 4500, 20.0); tbed(crickets(nl - ys + 0.6, 9, 4), ys - 0.2, 0.4)
rain(ys - 0.2, nl + 0.2, 0.25, 140.0, 1); drips(ys, nl, 0.08, 5, 1.5)
place(sigh(1.3, 140), hs + 0.1, 0.3); hitf('paper', 2, hm - 0.3, 0.25, 0.6, 150, 4000)
hitf('creak', -1, hs - 0.2, 0.2, 0.5, 80, 3000)                                          # the cot creaks
crowd(nl - 0.1, B_(7) + 0.2, 0.7, 30.0); cheer(cw - 0.1, B_(7) - cw + 0.3, 0.55, 1, 3.0)
whoosh(cw, 0.25, 0, 0.6)
bedf('crickets', 0, nl, B_(7) + 0.2, 0.3, 2500, 4500, 40.0)
# ---- STEINWAY (37.1-44.0): a busy 1940s piano workshop: a motor hum, hammering and a saw on "built", a clamp creaks on
# "tough"; nine metal bars clatter away on "tenth"; a glue brush on "glue", a bucket splash on "waterproof"; the pump
# sprayer (pump clicks and two psshts) on "spray", bugs scattering on "wood"
bu, tf, tn, mtl, wp, gu, sp, wd = WT(7, 'built'), WT(7, 'tough'), WT(7, 'tenth'), WT(7, 'metal'), WT(7, 'waterproof'), WT(7, 'glue'), WT(7, 'spray'), WT(7, 'wood')
whoosh(B_(7), 0.3)
bedf('hum', 0, B_(7), B_(8) + 0.2, 0.35, 40, 1500, 10.0)
bedf('lab', 0, B_(7), B_(8) + 0.2, 0.4, 80, 3500, 15.0)
t = B_(7) + 0.1; j = 0
while t < B_(8) - 0.2:   # hammering at the benches: a pattern of blows, two craftsmen
    if not (tn - 0.1 < t < tn + 0.9): place(hammer(140 + 25 * (j % 3)), t, 0.18 if j % 4 else 0.25)
    t += [0.38, 0.38, 0.76, 0.42, 0.42, 0.9][j % 6]; j += 1
place(saw(1.4, 3.0), bu + 0.05, 0.25)
hitf('creak', -2, tf, 0.35, 0.5, 100, 3000, r=1.2)                                       # the clamp tightening
for j in range(9): hitf('metal', -1 - (j % 3), tn + 0.1 + j * 0.08, 0.2 - 0.012 * j, 0.3, 300, 5000)
place(band(sl('sheets', 2, 1.0, 0.7, 0.05, 0.2), 200, 3000), gu, 0.3)                    # the glue brush strokes
hitf('splash', 1, wp, 0.55, 0.8, 0, 4500)
place(knock(400, 0.1), sp - 0.25, 0.15); place(knock(420, 0.1), sp - 0.12, 0.12)        # pump, pump
place(pssht(0.4), sp, 0.12); place(pssht(0.35, 8), sp + 0.45, 0.1)
place(bugs(1.0), wd - 0.05, 0.22)
# ---- CARE PACKAGE (44.0-48.6): mum's kitchen: birds outside, the parcel's tape ripping on "care package"; the balance
# scale creaks on "weighs" and three soldiers thud on (one per word) on "three grown men"
cp, pkg, we = WT(8, 'care'), WT(8, 'package'), WT(8, 'weighs')
whoosh(B_(8), 0.28)
bedf('birds', 2, B_(8), B_(9) + 0.2, 0.45, 700, 4500, 30.0); bedf('farm', 0, B_(8), we, 0.25, 100, 3500, 10.0)
place(tape(0.55), cp, 0.25); place(tape(0.45), pkg + 0.2, 0.2); hitf('paper', 3, pkg - 0.1, 0.25, 0.5, 150, 4500)
hitf('creak', 0, we, 0.45, 1.0, 60, 3000, r=0.7)
for kw in ('three', 'grown', 'men'):
    tw = WT(8, kw); hitf('impact', -2, tw, 0.4, 0.4, 0, 2000); place(thump(80, 0.35), tw, 0.3); hitf('creak', -1, tw + 0.1, 0.2, 0.4, 80, 3000, r=0.8)
# ---- TWIST (48.6-56.7): a whoosh on "twist"; an office: a big STAMP thump on "banned"; then the factory's machinery from
# "factory"; a wooden glider wing thumps down on "wings"; coffin lids knock on "coffins"
tw_, bn, fa, wi, co = WT(9, 'twist'), WT(9, 'banned'), WT(9, 'factory'), WT(9, 'wings'), WT(9, 'coffins')
whoosh(tw_, 0.35, 0, 0.8)
bedf('office|clock', 0, B_(9), bn + 0.3, 0.3, 100, 3500, 10.0); bedf('clock', 0, B_(9), bn + 0.3, 0.15, 200, 4000, 5.0)
hitf('stamp|impact', -1, bn - 0.02, 0.7, 0.6, 0, 4000); place(thump(65, 0.5), bn, 0.55); place(knock(130, 0.3), bn, 0.3)
tbed(machine(B_(10) - fa + 0.4), fa - 0.2, 0.55)
bedf('hum', 1, fa - 0.2, B_(10) + 0.2, 0.3, 40, 1500, 5.0); bedf('tractor', 0, fa - 0.2, B_(10) + 0.2, 0.25, 40, 2000, 8.0)
hitf('impact', 0, wi + 0.1, 0.5, 0.6, 0, 2000); place(knock(90, 0.5), wi + 0.1, 0.4); whoosh(wi - 0.25, 0.2, -2, 0.5)
for j, f in enumerate((150, 165, 140)): place(knock(f, 0.3), co + 0.05 + j * 0.2, 0.32)   # knock, knock, knock
# ---- PAYOFF (56.7-end): a whoosh from the factory to the sky; golden-hour jungle birds; the canopy flapping and a whoosh
# on "parachuting"; the camp's happy crowd under the last line
pr, en = WT(10, 'parachuting'), WT(10, 'ended')
whoosh(B_(10), 0.35, 1, 1.0)
jungle(B_(10) - 0.1, D_ + 0.3, 0.5, 150.0); bedf('crickets', 0, B_(10), D_ + 0.3, 0.2, 2500, 4500, 60.0)
chute(B_(10) + 0.3, D_ + 0.2, 0.5, 30.0); creaks(B_(10) + 0.5, D_ + 0.2, 0.35, 40.0)
whoosh(pr, 0.4, 0, 1.2); hitf('sheets', -1, pr + 0.2, 0.3, 0.8, 150, 3500)
crowd(en - 0.3, D_ + 0.3, 0.55, 50.0); cheer(en, D_ - en + 0.3, 0.45, 2, 1.0)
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
gl = np.minimum(1, thr / (pk_ + 1e-9)); gl = np.minimum(gl, np.convolve(gl, np.ones(W) / W, 'same')); mix *= gl
g = 1 / (tpk(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
if FELLBACK: print('fallbacks:', ', '.join(sorted(FELLBACK)))
if MISSING: print('WARNING: no recordings in', ', '.join(sorted(MISSING)), f'under {lib.root}: those cues were skipped (does EP/assets.txt fetch sfx-v1?)')
