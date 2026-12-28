"""Voice + suspense score + recorded CC0 sound design for "He ran across America without leaving one block" (044), at the
template levels (023 / 030-043): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music 0.042
ducked 55 % under the voice. Recordings come from the runners' library (release sfx-v1 via EP/assets.txt; SFX_ROOT
overrides assets/sfx), picked by duration rank (0 = longest: ambiences; -1 = shortest: single hits) and hits by their
loudest moment, never by file name. A cue whose folders are empty is skipped (listed at the end), never a crash. Every cue
is keyed to the narration's words (WT), so a new timeline.json (the Chatterbox voice) just needs a re-run; a word the voice
spells differently falls back to a prefix match, then its beat's start, with a warning.
No synthesised noise: built sounds are tonal (each footfall's body, car horns, the pea whistle, the school bell, kids'
calls, the race car, the wheel gun, crickets, pops). Recorded beds are band-limited under 4.5 kHz.
Signature motif: YOUR RUNNING FEET on concrete, 2.7 steps a second, on one global grid: footfall k lands at t = k / 2.7 s
from the start of the video, which is also the score's quarter note (162 BPM), so feet and music never drift apart. They run
through nearly every shot, change with the story (fresh, tired and heavy on DAY 30, distant at night) and STOP three times:
asleep, at the mystery question, and for good at the finish tape.
Place beds: the block (traffic wash, distant horns, birds), the same block at dawn, the school rush (a crowd of kids), night
(crickets, one far car), the aid station (helpers' chatter), the race track, the finish (a cheering crowd).
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here) and prints the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=44, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
voice = deess(voice, share=0.22, depth=0.4) * 10 ** ((-22.0 - vlevel(voice)) / 20)   # a firmer de-ess (as 036)
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
CUE = 0.57  # all cue gains: tools/qa.py measures the voice 8.5 LU over music + effects (george's balance; QA wants >= 8)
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
def laugh(dur=1.2, n_=4, seed=9, f0s=(140, 300)):   # laughing: voiced "ha" syllables, a few voices, pitch falling
    rng = np.random.default_rng(seed); y = np.zeros(int(dur * SR))
    for v in range(n_):
        t0 = rng.uniform(0, 0.15); per = rng.uniform(0.15, 0.2); f0 = rng.uniform(*f0s); k = 0
        while t0 < dur - 0.12:
            s = voiced(0.13, (f0 * (1 - 0.04 * k), f0 * (1 - 0.04 * k) + 1), seed + 31 * v + k, 1, ((750, 200), (1250, 250)), 0.1, 0.25, 0.6)
            a = int(t0 * SR); e = min(len(y), a + len(s)); y[a:e] += s[: e - a] * (1 - 0.6 * t0 / dur); t0 += per; k += 1
    return y
def whoosh(at, g, which=-1, dur=0.7, hi=4500, nth=0): hitf('whoosh', which, at - 0.08, g, dur, 0, hi, nth)
def claps(at, dur, g, seed=6, n_=24):   # a crowd's scattered applause: many short palm "pats" (tonal knocks)
    rng = np.random.default_rng(seed)
    for _ in range(n_): place(knock(rng.uniform(700, 1300), 0.05), at + rng.uniform(0, dur), g * rng.uniform(0.3, 0.7))
def env_(t, a, b, f=0.4): return float(np.clip(min((t - a) / f, (b - t) / f, 1), 0, 1))
def cheer(at, g, which=0, dur=2.0, nth=0): hitf('cheer', which, at, g, dur, 150, 3500, nth, pre=0.15)
def hey(at, g, seed=3, f0=(150, 190)):   # someone calling "hey!": one voiced syllable, pitch up then down
    place(voiced(0.28, f0, seed, 1, ((600, 160), (1700, 300)), glide=0.3, fall=0.3, decay=0.6), at, g)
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
# ---- the signature motif: running feet on concrete, on the score's grid
STEP = 1 / 2.7
def footfall(f=105.0, bright=420.0): return add(thump(f, 0.12) * 0.8, 0.45 * knock(bright, 0.06))
_feet = {}
def shoe(j):   # one recorded footstep on a hard floor: the j-th loudest hit of the two shortest recordings (single steps)
    if j not in _feet:
        x = pk('footsteps_hard', -1 - j % 2, 0.2, 0.01, j // 2); _feet[j] = None if x is None else band(x / (np.abs(x).max() + 1e-9), 90, 4500)
    return _feet[j]
def feet(a, b, g, heavy=0.0, far=False, xf=0.25):
    """YOUR FEET from a to b: a recorded shoe on a tonal body at every grid step, left and right a little different;
    `heavy` (0-1) makes them lower and slappier, `far` duller and softer"""
    k = int(np.ceil(a / STEP)); rng = np.random.default_rng(k + 44)
    while k * STEP < b - 0.02:
        t = k * STEP; e = env_(t, a - 0.12, b + 0.12, xf); s = k % 2; q = g * e * rng.uniform(0.82, 1.0)
        place(footfall((112 - 6 * s) * (1 - 0.2 * heavy), (400 + 45 * s) * (1 - 0.25 * heavy)), t, 0.5 * q * (1 + 0.4 * heavy))
        x = shoe(2 * int(rng.integers(3)) + s)
        if x is not None: place(band(x, 90, 1200) if far else x, t - 0.01, 0.55 * q)
        k += 1
def pack(a, b, g, n_=5, seed=1):   # other runners around you: soft tonal footfalls, each at its own cadence
    rng = np.random.default_rng(seed)
    for _ in range(n_):
        per = STEP * rng.uniform(0.93, 1.07); t = a + rng.uniform(0, per); f = rng.uniform(85, 135); br = rng.uniform(320, 520); gr = rng.uniform(0.5, 1)
        while t < b - 0.05: place(footfall(f, br), t, g * gr * env_(t, a, b)); t += per * rng.uniform(0.97, 1.03)
def pant(a, b, g, seed=10, per=2 * STEP, f0=(125, 145)):   # voiced breaths, one every other step
    t = np.ceil(a / per) * per; j = 0
    while t < b - 0.2: place(voiced(0.22, f0, seed + j, 1, glide=0.05, fall=0.2, decay=0.4), t, g); t += per; j += 1
# ---- the block and its sounds
def honk(at, g, dur=0.3, f=(349.2, 440.0), far=True):   # a car horn: two harmonic tones; far ones are dull and echo off the buildings
    t = _t(dur); y = sum(np.sin(2 * np.pi * h * fr * t) / h ** 0.9 for fr in f for h in range(1, 9) if h * fr < 3500)
    y = y * np.clip(t / 0.02, 0, 1) * np.clip((dur - t) / 0.05, 0, 1) / 8
    if far: y = band(reverb(np.pad(y, (0, SR)), SR, 1.3, 0.55), 150, 1500)
    place(y, at, g)
def horns(a, b, g, seed=0):   # New York: a far horn every couple of seconds, no two alike
    rng = np.random.default_rng(seed + 440); t = a + rng.uniform(0.3, 1.0)
    while t < b - 0.4:
        r = rng.uniform(0.85, 1.15); honk(t, g * rng.uniform(0.5, 1), rng.uniform(0.12, 0.4), (349 * r, 440 * r))
        if rng.random() < 0.4: honk(t + 0.3, g * 0.6, 0.15, (349 * r, 440 * r))
        t += rng.uniform(1.6, 3.0)
def block(a, b, g=1.0, start=0.0, birds=0.5, horn=1.0):   # the New York block by day: the traffic wash, a car passing, birds, horns
    bedf('street', 1, a, b, 0.8 * g, 70, 3000, 5 + start, 0.4); bedf('street', 4, a, b, 0.35 * g, 70, 2500, 20 + start, 0.4)
    if birds: bedf('birds', 0, a, b, 0.6 * g * birds, 900, 4500, start, 0.4)
    if horn: horns(a, b, 0.22 * g * horn, int(start))
def dawn(a, b, g=1.0, start=0.0):   # six in the morning: birdsong on top, the traffic only waking up
    bedf('birds', 0, a, b, 1.0 * g, 900, 4500, start, 0.5); bedf('birds', 4, a, b, 0.5 * g, 1500, 4500, start + 2, 0.5)
    bedf('street', 2, a, b, 0.4 * g, 60, 1800, start + 10, 0.5)
def night(a, b, g=1.0):   # night in Queens: crickets, the city far away
    crickets(a, b, 1.2 * g, 44); bedf('street', 2, a, b, 0.35 * g, 50, 900, 30.0, 0.3)
def kids(a, b, g=1.0, seed=3):   # the school rush: a crowd of children (cheering crowds a fourth up), single calls and giggles
    bedf('cheer', 0, a, b, 0.75 * g, 250, 4200, 3.0, 0.35, 1.3); bedf('crowd', 1, a, b, 0.7 * g, 200, 3800, 16.0, 0.35, 1.4)
    rng = np.random.default_rng(seed); t = a + 0.15
    while t < b - 0.35:
        e = env_(t, a, b, 0.4)
        if rng.random() < 0.3: place(laugh(0.6, 1, int(rng.integers(999)), (320, 430)), t, 0.14 * g * e)
        else: place(voiced(rng.uniform(0.2, 0.4), (330, 470), int(rng.integers(999)), 1, ((900, 220), (1700, 320)), rng.uniform(0.15, 0.45), 0.2, 0.7), t, 0.16 * g * e)
        t += rng.uniform(0.18, 0.4)
def schoolbell(at, g, dur=0.9):   # an electric school bell: a fast clapper on two bright bell modes
    y = np.zeros(int((dur + 0.6) * SR))
    for j in range(int(dur * 16)):
        s = int(j / 16 * SR); x = modal([1480, 2110, 3260], [0.14, 0.09, 0.05], [1, 0.6, 0.3], 0.4, False); e = min(len(y), s + len(x)); y[s:e] += x[: e - s]
    place(y / 2.5, at, g)
def pea(at, g, dur=0.4, f=2500.0):   # the start marshal's pea whistle (tonal, with a trill)
    t = _t(dur); ph = np.cumsum(f * (1 + 0.035 * np.sign(np.sin(2 * np.pi * 27 * t)))) / SR
    place((np.sin(2 * np.pi * ph) + 0.2 * np.sin(4 * np.pi * ph)) * np.clip(t / 0.01, 0, 1) * np.clip((dur - t) / 0.05, 0, 1), at, g)
def snip(at, g, nth=0):   # scissors through a shoe: a recorded blade scrape, a bright tonal snap, the toe's rubbery give
    hitf('sword', 3, at, 0.5 * g, 0.22, 700, 6000, nth, 1.15, 0.03)
    place(modal([2700, 3650], [0.02, 0.012], [1, 0.6], 0.1), at + 0.05, 0.25 * g); place(knock(520, 0.07), at + 0.06, 0.35 * g)
def shoe_drop(at, g, seed=0):   # a worn-out shoe landing on the pile: a soft rubber double thud, heel then toe
    r = np.random.default_rng(seed + 20).uniform(0.88, 1.12)
    place(thump(120 * r, 0.16), at, 0.8 * g); place(knock(260 * r, 0.09), at, 0.5 * g); place(thump(150 * r, 0.1), at + 0.055, 0.4 * g)
    x = shoe(seed % 6)
    if x is not None: place(rate(x, 0.8), at, 0.4 * g)
def flyby(at, g, dur=1.3, f0=150.0):   # a race car screaming past at `at`: a buzzy harmonic engine, the pitch falling as it goes by
    t = _t(dur); x = (t - dur * 0.45) / 0.13; f = f0 * (1 - 0.22 * np.tanh(x)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph + 1.3 * h) / h ** 0.75 for h in range(1, 24) if h * f0 * 1.25 < 4000) * (0.08 + 0.92 / (1 + (x / 1.5) ** 2))
    place(fade(band(y, 80, 4000) / 3, 0.15, 0.3), at - dur * 0.45, g); hitf('whoosh', 1, at, 0.55 * g, 0.7, 100, 4000)
def wheelgun(at, g, dur=0.36):   # a pit-stop wheel gun: "brrrt", a ratchet of metal hammer blows, a clunk as the nut seats
    for j in range(int(dur * 38)): place(modal([640 + 9 * j, 1530 + 20 * j, 2480], [0.012, 0.009, 0.006], [1, 0.7, 0.4], 0.05, False), at + j / 38, 0.42 * g)
    t = _t(dur); ph = np.cumsum(150 + 160 * t / dur) / SR; place(fade(sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 12)), 0.03, 0.05), at, 0.12 * g)
    place(clang(360, 0.25), at + dur + 0.02, 0.22 * g); hitf('metal', 3, at + dur + 0.02, 0.3 * g, 0.2, 150, 4500)
def tape(at, g):   # the finish tape: a taut twang, a paper rip
    t = _t(0.3); ph = np.cumsum(520 - 260 * t / 0.3) / SR; place(np.sin(2 * np.pi * ph) * np.exp(-t / 0.07), at, 0.4 * g)
    place(knock(1100, 0.06), at, 0.6 * g); hitf('paper', 1, at, 0.7 * g, 0.3, 300, 4500, pre=0.01)
def bite(at, g, seed=0): place(crackle(0.12, 9, 700, 2600, seed + 5), at, 0.4 * g); place(pop(380 + 60 * seed, 0.07), at + 0.02, 0.25 * g)
def creak_bed(at, g): place(thump(75, 0.35), at, 0.5 * g); place(squeak(420, 0.16, -0.25), at + 0.04, 0.12 * g); place(squeak(520, 0.12, 0.2), at + 0.22, 0.07 * g)

# ---- HOOK (the runner bursting down the sidewalk): the marshal's whistle and a cheer on frame one, feet at once, the block
# all around; a whoosh out on "across", a skidding squeak at the corner on "leaving", a car horn on "block"
rn0, ac0, lv0, bl0 = WT(0, 'run'), WT(0, 'across'), WT(0, 'leaving'), WT(0, 'block')
pea(0.0, 0.16, 0.35); cheer(0.1, 0.35, 2, 1.6)
block(0.0, B_(1) + 0.1, 1.1, 0.0); feet(0.0, B_(1), 0.95); pack(0.1, ac0, 0.14, 4, 1)
whoosh(ac0, 0.35, 1, 0.8); place(squeak(1100, 0.13, -0.2), lv0 + 0.1, 0.1); honk(bl0 + 0.05, 0.3, 0.25, far=False); honk(bl0 + 0.38, 0.22, 0.18, far=False)
# ---- START (dawn, runners at the line): birdsong, a church bell far off on "six", shuffling runners; on "join" the whistle
# and a cheer, and everyone sets off
si1, qu1, jn1, fr1 = WT(1, 'six'), WT(1, 'queens'), WT(1, 'join'), WT(1, 'footrace')
whoosh(B_(1) - 0.05, 0.2, 0, 0.7)
dawn(B_(1) - 0.1, jn1 + 0.3, 1.1, 0.0); hitf('bell', 1, si1, 0.14, 1.8, 200, 2500); honk(qu1 + 0.1, 0.18, 0.3)
for j in range(5): place(footfall(100 + 7 * j, 380), B_(1) + 0.3 + 0.41 * j, 0.14)   # shuffling at the line
bedf('crowd', 0, B_(1) - 0.1, jn1, 0.35, 150, 2500, 8.0, 0.4)
pea(jn1 - 0.05, 0.2, 0.45); cheer(jn1 + 0.15, 0.45, 2, 2.0); claps(jn1 + 0.2, 1.2, 0.16, 6, 18)
block(jn1, B_(2) + 0.1, 0.9, 12.0, 0.9, 0.7); feet(jn1 + 0.1, B_(2), 0.9); pack(jn1 + 0.1, B_(2) + 0.3, 0.2, 6, 2)
# ---- LAPS (the map: one tiny block): the feet go on, a counter pop on "three" and "hundred", a small loop whoosh on "lap",
# a cute ding on "half"
th2, hu2, lp2, hf2 = WT(2, 'three'), WT(2, 'hundred'), WT(2, 'lap'), WT(2, 'half')
whoosh(B_(2) - 0.05, 0.3, 1, 0.7); block(B_(2) - 0.1, B_(3) + 0.1, 0.9, 25.0); feet(B_(2), B_(3), 0.85)
place(thump(80, 0.35), th2, 0.5); place(pop(420, 0.12), th2, 0.22); place(pop(560, 0.12), hu2, 0.22)
whoosh(lp2, 0.3, 0, 0.5, 3000, 2); place(ding(1760, 0.3, 0.5), hf2, 0.12); place(ding(2217, 0.3, 0.5), hf2 + 0.1, 0.09)
# ---- SAME (school, fence, highway going by again and again): a school-bell flick on "school", a shoe-lace of fence knocks
# on "fence", a car rushing by on "highway", then the same three again, faster, under "five thousand times"
sc3, fe3, hw3, fv3, tm3 = WT(3, 'school'), WT(3, 'fence'), WT(3, 'highway'), WT(3, 'five'), WT(3, 'times')
def fence(at, g, n_=7, st=0.045): [place(add(knock(620 + 25 * (j % 3), 0.06), 0.4 * clang(890, 0.08)), at + j * st, 0.3 * g) for j in range(n_)]
def carpass(at, g): hitf('whoosh', 1, at, 0.7 * g, 0.7, 60, 2500, 3, 0.8); honk(at + 0.12, 0.35 * g, 0.22, (392, 494))
block(B_(3) - 0.1, B_(4) + 0.1, 1.1, 40.0); feet(B_(3), B_(4), 0.9)
schoolbell(sc3, 0.16, 0.35); fence(fe3, 0.7); carpass(hw3 + 0.1, 0.5)
schoolbell(fv3, 0.1, 0.18); fence(fv3 + 0.28, 0.5, 5, 0.035); carpass(fv3 + 0.6, 0.35); whoosh(tm3, 0.35, 0, 0.5, 3500, 1)
# ---- DAY AND NIGHT: running hard, panting; the city winds down on "midnight" (a tower bell), the feet STOP on "sleep":
# crickets and a bed creak; an alarm on "go" and the feet are off again
mr4, rn4, mi4, sl4, go4 = WT(4, 'marathons'), WT(4, 'run'), WT(4, 'midnight'), WT(4, 'sleep'), WT(4, 'go')
block(B_(4) - 0.1, mi4 + 0.1, 0.95, 55.0, 0.3); feet(B_(4), mi4 + 0.2, 0.95); pant(mr4, mi4, 0.07, 20); whoosh(mr4, 0.25, 0, 0.5, 3000, 3)
hitf('bell', 1, mi4, 0.25, 1.8, 150, 2500); night(mi4 - 0.1, go4 + 0.1, 1.0)
creak_bed(sl4 + 0.1, 0.7); place(voiced(0.7, (105, 115), 4, 1, ((450, 150), (900, 250)), -0.1, 0.25, 0.8), sl4 + 0.45, 0.12)   # a snore
for j in range(4): place(modal([1980, 2970], [0.05, 0.03], [1, 0.4], 0.1, False), go4 - 0.12 + 0.09 * j, 0.22)
feet(go4 + 0.15, B_(5), 1.0); block(go4, B_(5) + 0.1, 0.9, 70.0)
# ---- KIDS (the school doors burst open): a tense clear sidewalk, the SCHOOL BELL on "twice", a rumble of small feet from
# "two", the crowd of kids flooding out on "pour"; you dodge (a squeak, a "whoa", a bike bell) and keep running
no5, tw5, to5, kd5, po5, rt5 = WT(5, 'nobody'), WT(5, 'twice'), WT(5, 'two'), WT(5, 'kids'), WT(5, 'pour'), WT(5, 'racetrack')
whoosh(B_(5) - 0.05, 0.25, 1, 0.7); block(B_(5) - 0.1, B_(6) + 0.1, 0.9, 10.0); feet(B_(5), B_(6), 0.85)
schoolbell(tw5, 0.24, 0.9); hitf('impact', 4, to5, 0.3, 0.5, 40, 2500); kids(to5 - 0.1, po5 + 0.1, 0.55, 3); kids(po5 - 0.2, B_(6) + 0.25, 0.82, 8)
pack(to5, B_(6) + 0.1, 0.2, 9, 5); cheer(po5, 0.35, 0, 1.4, 1)
place(squeak(1200, 0.12, -0.2), po5 + 0.35, 0.1); place(voiced(0.35, (150, 170), 6, 1, ((500, 150), (900, 250)), 0.35, 0.2, 0.7), po5 + 0.45, 0.25)
for j in range(2): place(ding(2350, 0.4, 0.4), rt5 + 0.16 * j, 0.16)
# ---- FOOD (helpers on the run): the aid table's chatter, a grill-like tick up on "ten", a grab (whoosh + pat) and a BITE on
# each of "donuts", "ice", "takeout"; a helper's "hey!"
tn6, hl6, dn6, ic6, tk6, wh6 = WT(6, 'ten'), WT(6, 'helpers'), WT(6, 'donuts'), WT(6, 'ice'), WT(6, 'takeout'), WT(6, 'while')
whoosh(B_(6) - 0.05, 0.25, 0, 0.6); block(B_(6) - 0.1, B_(7) + 0.1, 0.8, 30.0); feet(B_(6), B_(7), 0.85)
bedf('tavern', 0, hl6 - 0.2, B_(7), 0.45, 200, 3000, 10.0, 0.3); hey(hl6, 0.25, 5, (190, 230))
for j in range(5): place(pop(400 + 80 * j, 0.09), tn6 + 0.08 * j, 0.2)
for j, t_ in enumerate((dn6, ic6, tk6)): whoosh(t_ - 0.12, 0.22, 0, 0.35, 3000, j); place(knock(420, 0.07), t_, 0.35); bite(t_ + 0.22, 0.8, j)
hitf('paper', 3, tk6 + 0.05, 0.3, 0.4, 200, 4000); pant(wh6, B_(7), 0.05, 40)
# ---- SHOES (DAY 30): heavy, sore steps, a wince on "blistered"; the feet stop on "cut": three SCISSOR SNIPS on "cut", "toes"
# and "off"; worn-out SHOES thudding onto the pile, faster and faster, from "twenty"
bs7, cu7, te7, of7, we7, tw7, pr7 = WT(7, 'blistered'), WT(7, 'cut'), WT(7, 'toes'), WT(7, 'off'), WT(7, 'wear'), WT(7, 'twenty'), WT(7, 'pairs')
block(B_(7) - 0.1, B_(8) + 0.1, 0.75, 50.0, 0.4); feet(B_(7), cu7 - 0.05, 1.0, 1.0); wince(bs7 + 0.05, 0.25)
snip(cu7, 1.2, 0); snip(te7, 1.3, 1); snip(of7, 1.1, 0); shoe_drop(of7 + 0.3, 0.4, 1)
shoe_drop(we7, 0.5, 2)
t = tw7 - 0.05; j = 0
while t < E__(7) + 0.25: shoe_drop(t, 0.42 + 0.04 * (j % 3), 3 + j); t += max(0.07, 0.17 - 0.012 * j); j += 1
# ---- TURN: a new morning (birds), the feet again; on "turn" a shoe-squeak pivot and a whoosh one way, on "other" a whoosh
# back; everything stops dead on "way", so the question lands in near silence
mo8, tu8, ru8, ot8, wy8 = WT(8, 'morning'), WT(8, 'turn'), WT(8, 'run'), WT(8, 'other'), WT(8, 'way')
dawn(B_(8) - 0.1, wy8 + 0.1, 0.9, 20.0); block(tu8, wy8 + 0.1, 0.6, 60.0, 0)
feet(B_(8), tu8 + 0.05, 0.8); place(squeak(1050, 0.16, 0.35), tu8 + 0.12, 0.13); whoosh(tu8 + 0.1, 0.4, 1, 0.8, 4000, 2)
feet(ru8 - 0.05, wy8 + 0.05, 1.0); whoosh(ot8, 0.35, 0, 0.6, 3500, 4)
# ---- MYSTERY: near silence: one far bird, a slow heartbeat, a "?" pop on "this"; nothing at all until "see"
bedf('birds', 0, B_(9) - 0.05, E__(9), 0.12, 1200, 4000, 33.0, 0.4); heartbeat(WT(9, 'how'), E__(9), 0.18, 66); place(pop(560, 0.12), WT(9, 'this') + 0.08, 0.22)
# ---- SEE (the block from above, home around the corner): a whoosh up on "see", the feet easy and light; a kettle-and-spoon
# clink on "kitchen", the bed's creak on "bed", the doctor's soft monitor-like two-tone and a pat on "doctor", a lap whoosh
ys, tr10, kt10, bd10, dc10, la10 = WT(10, 'see'), WT(10, 'trick'), WT(10, 'kitchen'), WT(10, 'bed'), WT(10, 'doctor'), WT(10, 'lap')
whoosh(ys - 0.05, 0.4, 1, 0.8); block(ys - 0.1, B_(11) + 0.1, 0.85, 15.0, 0.8); feet(ys + 0.1, B_(11), 0.75)
place(ding(1760, 0.3, 0.7), tr10, 0.16); place(clink(2100, 0.4), kt10, 0.22); place(clink(2600, 0.3), kt10 + 0.12, 0.16); hitf('sizzle', 0, kt10, 0.15, 0.6, 200, 3500)
creak_bed(bd10, 0.8); place(ding(988, 0.2, 0.3), dc10, 0.16); place(ding(1319, 0.2, 0.4), dc10 + 0.13, 0.16); place(knock(300, 0.1), dc10 + 0.3, 0.25)
whoosh(la10, 0.35, 0, 0.5, 3500, 5)
# ---- ANALOGY (the runner as a race car): the engine revving under it, a RACE CAR screaming past on "race"; a tyre chirp and
# the WHEEL GUN on "pit" and "stop"; a car off again on "lap"
rc11, pt11, st11, si11, la11 = WT(11, 'race'), WT(11, 'pit'), WT(11, 'stop'), WT(11, 'single'), WT(11, 'lap')
block(B_(11) - 0.1, B_(12) + 0.1, 0.5, 35.0, 0, 0); bedf('crowd', 0, B_(11) - 0.1, B_(12), 0.5, 150, 3000, 30.0, 0.3); feet(B_(11), pt11, 0.7)
drone_(B_(11), pt11, 0.12, 62.0, 16, 1.4, 50, 1800, 0.5); flyby(rc11 + 0.1, 0.9)
place(squeak(900, 0.22, -0.3), pt11 - 0.08, 0.14); wheelgun(pt11 + 0.02, 0.8); wheelgun(st11 + 0.22, 0.6, 0.28); place(clang(290, 0.4), st11 + 0.62, 0.15)
feet(si11, B_(12), 0.85); flyby(la11 + 0.1, 0.6, 1.0, 175.0)
# ---- FINISH (DAY 52): the last steps through the crowd from "after"; the TAPE snaps on "farther" with the biggest cheer of the
# film and the feet stop; claps, a bright ring on "trophy"; the crowd sags on "no", a lone cough of a "hm"
af12, fa12, an12, tp12, nn12, my12 = WT(12, 'after'), WT(12, 'farther'), WT(12, 'angeles'), WT(12, 'trophy'), WT(12, 'no'), WT(12, 'money')
block(B_(12) - 0.1, B_(13) + 0.1, 0.6, 45.0, 0.4); bedf('crowd', 0, B_(12) - 0.1, nn12 + 0.2, 1.0, 150, 3500, 45.0, 0.3)
feet(B_(12), fa12, 1.0); pant(af12, fa12, 0.07, 60); tape(fa12, 0.9)
cheer(fa12 + 0.05, 0.65, 1, 3.4); cheer(fa12 + 0.25, 0.4, 2, 2.6, 1); claps(fa12 + 0.2, max(1.0, nn12 - fa12), 0.3, 8, 46)
cheer(tp12 - 0.05, 0.45, 3, 1.4); place(ding(1568, 0.4, 1.2), tp12, 0.2); place(ding(2349, 0.3, 1.0), tp12 + 0.08, 0.14)
place(voiced(0.55, (130, 280), 12, 5, ((600, 180), (950, 250)), 0.02, 0.35, 0.6) / 3, nn12 + 0.1, 0.4)   # the crowd's "aww"
place(pop(500, 0.1), my12 + 0.15, 0.15)
# ---- IRONY (the same spot, the same corner): the plain block again: traffic, one bird, two slow last steps, a far horn, a
# little pop as the "you are here" mark lands on "started"
sd13, sr13 = WT(13, 'standing'), WT(13, 'started')
block(B_(13) - 0.1, B_(14) + 0.1, 0.85, 0.0, 1.0, 0); place(footfall(100, 380), sd13 - 0.25, 0.4); place(footfall(94, 420), sd13 + 0.3, 0.4)
honk(WT(13, 'where'), 0.22, 0.35); place(pop(430, 0.14), sr13 + 0.05, 0.35); place(thump(95, 0.25), sr13 + 0.08, 0.3)
# ---- CTA: the block, the feet jogging off again on "run", a bright ring on the last "trophy" over the tail
rn14, tp14 = WT(14, 'run'), WT(14, 'trophy')
block(B_(14) - 0.1, D_ + 0.3, 0.95, 20.0, 1.0); feet(rn14 - 0.05, D_ + 0.2, 0.75); place(ding(1661, 0.4, 1.2), tp14, 0.16); place(ding(2489, 0.3, 1.0), tp14 + 0.08, 0.11)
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
MUSIC = 0 if json.load(open(f'{here}/script.json')).get('music', {}).get('mood') == 'none' else 0.042   # 'none': sound effects only (george, 28 Dec 2026)
mix = pad(voice) + pad(m) * MUSIC * duck + sfx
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
