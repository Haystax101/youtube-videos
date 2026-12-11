"""Voice + hype score + recorded CC0 sound design for "Olympics in a freezing sea" (034), at the template levels (023 /
030-033): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music 0.042 ducked 55 % under the
voice. Recordings come from the runners' library (release sfx-v1 via EP/assets.txt; SFX_ROOT overrides assets/sfx), picked
by duration rank (0 = longest: ambiences; -1 = shortest: single hits) and hits by their loudest moment, never by file
name. A cue whose folders are empty is skipped (listed at the end), never a crash. Every cue is keyed to the narration's
words (WT), so a new timeline.json (the Chatterbox voice) just needs a re-run; a word the voice spells differently falls
back to its beat's start with a warning.
No synthesised noise: built sounds are tonal (chattering teeth, grease squelches, a steam launch's engine beat, a distant
1890s brass band in time and key with the score's march, a comic bear growl and guests laughing from voiced vowels, a
pea whistle, pencil squeaks, panting, claps from short knocks, drips, a tin lid). Recorded beds are band-limited under
4.5 kHz. Ambient life under every scene: the stormy bay (sea, surf, wind, gulls, hull creaks, the launch chugging); the
Athens beach (crowd, surf, gulls, the band); the myth vignette (soft sea, then a quiet study); the race (waves, strokes,
the crowd roaring on "win"); the Danube (river flow, distant city bells, birds, quiet and sad); the beach with the
reporter; the running track (crowd, feet, the bear); the royal banquet (chatter, cutlery, glasses, laughter); the
Budapest pool (an echoey hall: lapping water, splashes, kids, a whistle); the boat edge again for the question.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here) and prints the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=34, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
voice = deess(voice, share=0.22, depth=0.4) * 10 ** ((-22.0 - vlevel(voice)) / 20)   # a firmer de-ess than 033: the draft "waves are twice as tall" ran 1 s of sibilants (hiss scan)
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
CUE = 0.42  # all cue gains: puts the voice about 9 LU over music + effects (george's balance; QA wants >= 8)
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
def growl(dur=0.9, f0=62.0):   # a comic bear growl: a low buzzy voice with formants, wobbling, rising then falling
    t = _t(dur); x = t / dur; fr = f0 * (1 + 0.35 * np.sin(np.pi * x) + 0.08 * np.sin(2 * np.pi * 23 * t)); ph = np.cumsum(fr) / SR
    y = np.zeros(len(t)); F1 = 420 + 200 * np.sin(np.pi * x)
    for h in range(1, 40):
        a = (1 / h ** 0.7) * (1 + 3 * np.exp(-((h * fr - F1) / 150) ** 2) + 1.5 * np.exp(-((h * fr - 900) / 200) ** 2)); y += a * np.sin(2 * np.pi * h * ph + h)
    y *= (1 + 0.5 * np.sin(2 * np.pi * 17 * t)); y = band(y * np.sin(np.pi * x) ** 0.6, 50, 2500); return y / (np.abs(y).max() + 1e-9)
def chatter(dur=0.8, rate_=14.0, seed=4):   # chattering teeth: fast tiny bony clicks
    rng = np.random.default_rng(seed); y = np.zeros(int(dur * SR)); t = 0.0
    while t < dur - 0.05:
        f = rng.uniform(1300, 1900); p = modal([f, f * 1.7, f * 2.6], [0.006, 0.004, 0.003], [1, 0.5, 0.3], 0.03, False)
        a = int(t * SR); e = min(len(y), a + len(p)); y[a:e] += p[: e - a] * rng.uniform(0.6, 1.0); t += 1 / rate_ * rng.uniform(0.85, 1.15)
    return y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 0.5
def squelch(seed=1, n_=3):   # thick grease scooped and smeared: low wet bloops sliding down, with a sticky ripple
    rng = np.random.default_rng(seed); y = np.zeros(int(0.5 * SR))
    for j in range(n_):
        d_ = rng.uniform(0.08, 0.14); t = _t(d_); f0 = rng.uniform(220, 380); fr = f0 * (1 - 0.6 * t / d_) * (1 + 0.1 * np.sin(2 * np.pi * 60 * t))
        s = sum(np.sin(2 * np.pi * h * np.cumsum(fr) / SR) / h ** 1.5 for h in (1, 2, 3)) * np.sin(np.pi * t / d_)
        a = int(j * rng.uniform(0.1, 0.14) * SR); e = min(len(y), a + len(s)); y[a:e] += s[: e - a]
    return y
def chug(dur, per=0.27, f=58.0):   # an 1890s steam launch: a low thudding engine beat + a harmonic whirr
    t = _t(dur); ph = np.cumsum(np.full(len(t), f * 1.5)) / SR
    y = band(sum(np.sin(2 * np.pi * h * ph + h) / h ** 1.2 for h in range(1, 10)) * 0.18, 40, 1500); tt = 0.0; j = 0
    while tt < dur - 0.15:
        p = add(thump(f, 0.2), 0.5 * knock(140 + 15 * (j % 2), 0.12)); a = int(tt * SR); e = min(len(y), a + len(p)); y[a:e] += p[: e - a] * (1 if j % 2 == 0 else 0.7)
        tt += per; j += 1
    return fade(y, 0.15, 0.2)
def ref_whistle(dur=0.6, f=2700.0):   # a pea whistle: a bright tone with a fast warble (tonal)
    t = _t(dur); fr = f * (1 + 0.04 * np.sign(np.sin(2 * np.pi * 28 * t))); y = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.2 * np.sin(4 * np.pi * np.cumsum(fr) / SR)
    return y * np.clip(t / 0.01, 0, 1) * np.clip((dur - t) / 0.05, 0, 1)
def band_far(a, b, g, prog=((34, [58, 62, 65]), (39, [58, 63, 67]), (41, [57, 60, 65]), (34, [58, 62, 65])), seed=2):
    """a distant 1890s brass band on the beach (tuba oom-pah + a cornet tune), tonal and band-limited, 120 bpm in B-flat so
    it sits in tempo and key with the score's march (start it where the score's march starts)"""
    if b - a < 0.5: return
    st = 0.25; y = np.zeros(int((b - a + 1) * SR)); mf = lambda k: 440 * 2 ** ((k - 69) / 12)
    mel = [70, 0, 74, 0, 77, 0, 82, 0, 81, 0, 77, 0, 74, 0, 0, 0]; i = 0; tt = 0.0
    while tt < b - a - 0.1:
        root, ch = prog[(i // 8) % 4]; s = int(tt * SR); notes = []
        if i % 4 == 0: notes.append((mf(root), 0.25, 1.0, 6))
        if i % 2 == 1: notes += [(mf(k), 0.12, 0.25, 8) for k in ch]
        if mel[i % 16]: notes.append((mf(mel[i % 16] + (2 if (i // 16) % 2 else 0)), 0.4, 0.45, 10))
        for f, dd, am, nh in notes:
            z = _t(dd); p = sum(np.sin(2 * np.pi * h * f * z) / h ** 0.9 for h in range(1, nh) if h * f < 3500) * np.exp(-z / (dd * 0.7)) * np.clip(z / 0.02, 0, 1) * am
            e = min(len(y), s + len(p)); y[s:e] += p[: e - s]
        tt += st; i += 1
    place(fade(norm(band(y[: int((b - a) * SR)], 150, 3000)), 0.4, 0.4), a, g * 0.4)
# ---- helpers for the recorded sounds
def whoosh(at, g, which=-1, dur=0.7, hi=4500, nth=0): hitf('whoosh', which, at - 0.08, g, dur, 0, hi, nth)
def sea(a, b, g=1.0, start=0.0, wind=1.0, gulls=1.0, creak=1.0, rough=1.0):   # the open bay: waves, wind, gulls, the boat's creaks
    bedf('sea', 0, a, b, 1.0 * g * rough, 60, 3500, start, 0.5); bedf('surf', 1, a, b, 0.5 * g * rough, 60, 3000, start * 0.7 + 4, 0.5)
    bedf('wind', 1, a, b, 0.45 * g * wind, 80, 2000, start * 1.3 + 7, 0.5); bedf('gulls', 4, a, b, 0.3 * g * gulls, 500, 4500, start * 0.9 + 11, 0.5)
    bedf('creak', 0, a, b, 0.35 * g * creak, 100, 3000, start * 0.5 + 2, 0.5)
def beach(a, b, g=1.0, start=0.0, band_at=None):   # the finish beach: crowd murmur, small surf, gulls (+ the band)
    bedf('crowd', 0, a, b, 0.8 * g, 150, 3500, start, 0.5); bedf('surf', 2, a, b, 0.5 * g, 60, 3000, start * 0.6 + 3, 0.5)
    bedf('gulls', 5, a, b, 0.2 * g, 500, 4500, start * 0.8 + 6, 0.5)
    if band_at is not None: band_far(band_at, b, 0.35 * g)
def wave(at, g, which=0, dur=1.6, nth=0):   # one wave breaking / slapping the hull
    hitf('surf', which, at, g, dur, 60, 3500, nth, pre=0.3)
def splash(at, g, which=1, dur=0.8, nth=0, r=1.0): hitf('splash', which, at, g, dur, 80, 4500, nth, r)
def strokes(a, b, g, per=0.55, seed=3, which=0):   # front-crawl strokes: alternating arm splashes and kicks
    rng = np.random.default_rng(seed); t = a; j = 0
    while t < b - 0.2:
        splash(t, g * rng.uniform(0.7, 1.0), which, 0.35, j % 9, rng.uniform(0.95, 1.15)); place(thump(140 + 20 * (j % 2), 0.12), t + 0.02, g * 0.3)
        t += per * rng.uniform(0.9, 1.1); j += 1
def steps(a, b, g, which=0, start=3.0, r=1.0, folder='footsteps_hard'):
    if b <= a: return
    x = sl(folder, which, start, (b - a) * r + 0.1, 0.1, 0.3)
    if x is not None: place(fade(band(rate(x, r) if r != 1 else x, 80, 4000)[: int((b - a) * SR)], 0.1, 0.3), a, g)
def claps(at, dur, g, seed=6, n_=24):   # a crowd's scattered applause: many short palm "pats" (tonal knocks)
    rng = np.random.default_rng(seed)
    for _ in range(n_): place(knock(rng.uniform(700, 1300), 0.05), at + rng.uniform(0, dur), g * rng.uniform(0.3, 0.7))
CHUG = lambda a, b, g: place(chug(max(0.3, b - a)), a, g)

# ---- HOOK (cold open on the boat in the stormy bay): waves, wind, gulls, creaks, the launch's engine; an official
# claps "in you go" on "race"; a wave rears on "boat", you splash in on "in" (whoosh), a big wave crashes on "stormy"
ol, ra, bo, du, in_, fr, stm = WT(0, 'olympic'), WT(0, 'race'), WT(0, 'boat'), WT(0, 'dumping'), WT(0, 'in'), WT(0, 'freezing'), WT(0, 'stormy')
sea(0, B_(1) + 0.3, 1.0, 5.0); CHUG(0, B_(1) + 0.2, 0.18)
place(knock(900, 0.06), ra, 0.2); place(knock(950, 0.06), ra + 0.15, 0.2)                 # official's clap
wave(bo - 0.1, 0.4, 0, 1.4); bedf('creak', -2, du - 0.1, du + 0.6, 0.6, 150, 3000, 0.0, 0.1)
whoosh(in_ - 0.05, 0.3, -1, 0.5); splash(in_ + 0.15, 0.5, 1, 1.0); place(thump(70, 0.4), in_ + 0.15, 0.3)
place(chatter(0.7), fr + 0.3, 0.25)
wave(stm, 0.5, 1, 1.6, 1); hitf('wind', 0, stm, 0.25, 1.2, 100, 2000)
# ---- 1896: the Athens beach: crowd, gulls, the distant brass band in time with the score's march; a cheer on
# "Olympics", claps; a flag flutters and a small proud cheer on "Hungary"
oly, at, ei2, hu = WT(1, 'olympics'), WT(1, 'athens'), WT(1, 'eighteen', 2), WT(1, 'hungary')
whoosh(B_(1) - 0.05, 0.3, 0, 0.8)
beach(B_(1) - 0.1, B_(2) + 0.3, 1.0, 10.0); band_far(B_(1) + 0.05, WT(2, 'no') - 0.05, 0.35)   # in step with the score's march
hitf('cheer', 0, oly, 0.35, 2.0, 150, 3500); claps(oly + 0.2, 1.5, 0.25)
hitf('bell', 1, at, 0.15, 1.5, 200, 3000)
place(knock(600, 0.08), ei2, 0.15); hitf('cheer', 2, hu + 0.1, 0.25, 1.2, 150, 3500)
# ---- NO POOL: the band stops (crowd murmur, a confused "huh" from an official); from "boat" the launch chugs out over
# the sea; on "beach" the finish crowd and the band again, a cheer
no_, bt2, fa, be = WT(2, 'no'), WT(2, 'boat'), WT(2, 'far'), WT(2, 'beach')
bedf('crowd', 0, B_(2) - 0.1, bt2 + 0.2, 0.7, 150, 3500, 30.0, 0.4); place(voiced(0.35, (110, 130), 5, 1, glide=0.3, fall=-0.2), no_ + 0.35, 0.25)
whoosh(bt2 - 0.05, 0.25, 1, 0.6)
sea(bt2 - 0.1, be + 0.2, 0.8, 25.0, gulls=1.5); CHUG(bt2 - 0.1, be + 0.1, 0.3); hitf('port', -1, fa, 0.2, 1.0, 100, 3500)
beach(be - 0.15, B_(3) + 0.3, 1.0, 40.0, band_at=WT(2, 'beach') + 0.5)
hitf('cheer', 3, be + 0.1, 0.3, 1.5, 150, 3500)
# ---- 13 C: back on the boat: a toe dips in (a tiny splash) on "water", teeth chatter on "thirteen degrees", a huge wave
# rises (creaks, a slap on the hull) on "waves ... tall"
wt3, th, dg, wa, ta = WT(3, 'water'), WT(3, 'thirteen'), WT(3, 'degrees'), WT(3, 'waves'), WT(3, 'tall')
whoosh(B_(3) - 0.05, 0.25, 0, 0.6)
sea(B_(3) - 0.1, B_(4) + 0.3, 1.0, 40.0); CHUG(B_(3) - 0.1, B_(4) + 0.2, 0.12)
splash(wt3 + 0.1, 0.25, 2, 0.4, 2); place(chatter(0.9, 15, 5), th, 0.35); place(chatter(0.7, 16, 6), dg + 0.2, 0.3)
place(voiced(0.4, (150, 170), 6, 1, glide=-0.1, fall=0.3), dg + 0.1, 0.12)                      # a shivery "brr"
wave(wa - 0.2, 0.45, 2, 1.8); bedf('creak', -3, wa, ta + 0.6, 0.6, 150, 3000, 0.0, 0.1); wave(ta + 0.1, 0.45, 0, 1.2, 2)
# ---- GREASE: the tin lid pops, thick grease scooped and smeared on "smear", "body", "grease"; teeth chatter on "barely"
sm, bd, gr, co, ba = WT(4, 'smear'), WT(4, 'body'), WT(4, 'grease'), WT(4, 'cold'), WT(4, 'barely')
sea(B_(4) - 0.1, B_(5) + 0.3, 0.6, 60.0); CHUG(B_(4) - 0.1, B_(5) + 0.2, 0.1)
place(clang(900, 0.4), B_(4) + 0.05, 0.15); place(pop(380, 0.1), B_(4) + 0.2, 0.25)            # the tin lid
for j, w0 in enumerate((sm, bd, gr, co)): place(squelch(j + 1, 3), w0 + 0.05, 0.4); hitf('gulp', -1 - j % 2, w0 + 0.15, 0.15, 0.3, 80, 3000)
place(chatter(1.0, 16, 7), ba, 0.4); place(voiced(0.5, (140, 160), 7, 1, glide=-0.1, fall=0.3), WT(4, 'helps') + 0.2, 0.15)
# ---- MYTH (a storybook vignette): softer sea; the American leaps (whoosh) and splashes in on "jumped", scrambles back
# up the hull on "climbed ... out" (wet knocks, drips, a gasp); a page turns on "historians"; a big STAMP on "never"
ju, cl, ou, hi_, ne = WT(5, 'jumped'), WT(5, 'climbed'), WT(5, 'out'), WT(5, 'historians'), WT(5, 'never')
whoosh(B_(5) - 0.05, 0.3, 0, 0.8)
sea(B_(5) - 0.1, hi_ + 0.2, 0.75, 80.0, gulls=0.6)
whoosh(ju, 0.25, 1, 0.5); splash(ju + 0.25, 0.55, 1, 1.0, 1); place(thump(75, 0.4), ju + 0.25, 0.3)
for j in range(5): place(knock(260 + 30 * j, 0.15), cl + 0.05 + 0.13 * j, 0.3)                  # scrambling up the hull
splash(cl, 0.3, 2, 0.5, 3); place(gasp(0.5, 8), cl + 0.15, 0.3)
for j in range(5): place(pop(900 + 120 * (j % 3), 0.06), ou + 0.15 + 0.17 * j, 0.12)               # drips
bedf('tavern', 2, hi_ - 0.1, B_(6) + 0.2, 0.45, 150, 3000, 5.0, 0.3)                                 # a quiet study
hitf('paper', -2, hi_ + 0.05, 0.35, 0.5, 200, 4000)
hitf('stamp', -1, ne, 0.55, 0.5, 60, 4000); place(thump(80, 0.4), ne, 0.4); place(knock(170, 0.3), ne + 0.02, 0.3)
# ---- RACE: you dive (whoosh, a big splash and plunge) on "dive"; underwater for a moment; then strokes through
# crashing waves ("fight ... minutes"); on "win" the beach crowd ROARS, cheers and claps run to the end of the beat
dv, fi, wa6, mi, wi = WT(6, 'dive'), WT(6, 'fight'), WT(6, 'waves'), WT(6, 'minutes'), WT(6, 'win')
whoosh(B_(6) - 0.05, 0.3, 1, 0.6)
sea(B_(6) - 0.1, wi + 0.4, 1.1, 100.0, gulls=0.5, creak=0.5)
whoosh(dv - 0.15, 0.4, 0, 0.7); splash(dv + 0.05, 0.7, 0, 1.2); place(thump(60, 0.5), dv + 0.05, 0.4)
bedf('underwater', 1, dv + 0.2, fi + 0.1, 0.6, 60, 2000, 10.0, 0.15)
strokes(fi, wi, 0.4); wave(wa6, 0.45, 1, 1.4, 3); wave(mi, 0.4, 2, 1.4, 4)
hitf('cheer', 4, wi - 0.1, 0.55, 3.0, 150, 3500); hitf('cheer', 1, wi + 0.4, 0.35, 2.5, 150, 3500); claps(wi + 0.3, 2.0, 0.3, 7, 30)
beach(wi - 0.1, B_(7) + 0.3, 1.0, 50.0)
# ---- MYSTERY: the beach after the race: crowd murmur, surf, two rivals panting; a "?" pop on "cold"
ho, gm = WT(7, 'how'), WT(7, 'grown')
beach(B_(7) - 0.1, B_(8) + 0.2, 1.1, 70.0); bedf('wind', 2, B_(7) - 0.1, B_(8) + 0.2, 0.3, 80, 2000, 30.0, 0.4)
for j in range(3): place(voiced(0.3, (110, 130), 10 + j, 1, glide=0.1, fall=0.2), ho + 0.5 * j, 0.12)       # panting
place(knock(240, 0.15), gm, 0.12); place(pop(500, 0.12), WT(7, 'cold') + 0.2, 0.3); place(pop(750, 0.1), WT(7, 'cold') + 0.32, 0.25)
# ---- DANUBE (gentle, sad): the river flowing, distant city bells, a few birds, quiet; the boy swims hard in the river
# from "decided" (strokes) to the end of the beat
ys, wh, dr, da, de = WT(8, 'see'), WT(8, 'when'), WT(8, 'drowned'), WT(8, 'danube'), WT(8, 'decided')
whoosh(wh - 0.1, 0.2, 0, 0.8)
bedf('water', 0, wh - 0.2, B_(9) + 0.3, 1.0, 60, 2500, 20.0, 0.6); bedf('bell', 3, wh - 0.2, de, 0.35, 200, 3000, 15.0, 0.6)
bedf('birds', 0, wh - 0.2, B_(9) + 0.3, 0.25, 800, 4500, 40.0, 0.6); bedf('wind', 3, wh - 0.2, de, 0.2, 80, 1500, 10.0, 0.6)
hitf('bell', 2, da, 0.1, 2.5, 200, 3000)
strokes(de + 0.3, B_(9) + 0.1, 0.25, 0.6, 5, 2)
# ---- WILL TO LIVE: back on the beach wrapped in a blanket: wind, surf, crowd; the blanket rustles, a reporter's pencil
# scratches on "admit" and "live"; a soft cheer behind on "win"
ad, li, wn = WT(9, 'admit'), WT(9, 'live'), WT(9, 'win')
whoosh(B_(9) - 0.05, 0.25, 1, 0.6)
beach(B_(9) - 0.1, B_(10) + 0.2, 1.1, 90.0); bedf('wind', 4, B_(9) - 0.1, B_(10) + 0.2, 0.45, 80, 2000, 20.0, 0.4)
hitf('paper', -1, B_(9) + 0.1, 0.25, 0.5, 200, 4000)
for w0 in (ad, li):
    for j in range(4): place(squeak(1500 + 120 * j, 0.07, 0.4), w0 + 0.05 + 0.09 * j, 0.12)
hitf('cheer', 5, wn, 0.25, 1.5, 150, 3500)
# ---- BEAR: a running track: stadium crowd, pounding feet; a comic bear growl on "bear", frantic feet on "chasing"
lk, rc, br, ch10 = WT(10, 'like'), WT(10, 'race'), WT(10, 'bear'), WT(10, 'chasing')
whoosh(B_(10) - 0.05, 0.3, 0, 0.7)
bedf('crowd', 1, B_(10) - 0.1, B_(11) + 0.2, 0.7, 150, 3500, 3.0, 0.4); hitf('cheer', 0, rc, 0.3, 1.5, 150, 3500, 1)
steps(B_(10), br, 0.4, 0, 6.0, 1.6, 'footsteps_forest'); steps(br, B_(11), 0.5, 0, 9.0, 2.0, 'footsteps_forest')
place(growl(0.9), br + 0.05, 0.55); place(growl(0.6, 72), ch10 + 0.2, 0.4); whoosh(ch10, 0.3, -2, 0.5)
# ---- BANQUET: a royal hall: chatter, cutlery and glasses clinking; on "asks" a glass is set down; a tiny hush after
# "answer", then the guests LAUGH from "water" (and a wine glass tips over)
di, ak, an, wt = WT(11, 'dinner'), WT(11, 'asks'), WT(11, 'answer'), WT(11, 'water')
whoosh(B_(11) - 0.05, 0.3, 1, 0.8)
bedf('tavern', 0, B_(11) - 0.1, an + 0.1, 1.1, 100, 4000, 20.0, 0.5); bedf('tavern', 0, an + 0.1, wt + 0.1, 0.35, 100, 4000, 30.0, 0.15)
bedf('tavern', 0, wt + 0.1, B_(12) + 0.2, 0.9, 100, 4000, 35.0, 0.2)
rng = np.random.default_rng(11); t = B_(11) + 0.3
while t < an - 0.2: place(clink(rng.uniform(1800, 2700), 0.5) if rng.random() < 0.6 else knock(rng.uniform(600, 900), 0.12), t, 0.12); t += rng.uniform(0.45, 0.9)
place(clink(2100, 0.6), ak, 0.2); place(knock(420, 0.15), ak + 0.02, 0.15)
place(laugh(1.6, 5, 9), wt + 0.35, 0.45); place(laugh(1.3, 3, 12, (220, 320)), wt + 0.5, 0.3)
place(clink(2400, 0.6), wt + 0.6, 0.2); hitf('pour', -1, wt + 0.7, 0.2, 0.6, 100, 4000)
# ---- POOL (Budapest, sunny): an echoey swimming hall: water lapping, splashes, kids' voices, a whistle; a proud fanfare
# moment on "Budapest" (a cheer and claps)
fz, gu, pl, bu = WT(12, 'froze'), WT(12, 'grew'), WT(12, 'pool'), WT(12, 'budapest')
whoosh(B_(12) - 0.05, 0.3, 0, 0.8)
sea(B_(12) - 0.1, gu + 0.2, 0.5, 120.0, gulls=0.5, creak=0.3); place(chatter(0.6, 15, 9), fz + 0.1, 0.2)
pool = np.zeros(int((B_(13) + 0.3 - gu + 2) * SR))
def _pp(clip, at, g):   # into the pool bus (reverbed below)
    if clip is None: return
    s = int(max(0, at - gu + 0.2) * SR); e = min(len(pool), s + len(clip)); pool[s:e] += clip[: e - s] * g
x = sl('water', 2, 5.0, B_(13) + 0.3 - gu + 0.2, 0.4, 0.4); _pp(norm(band(x, 60, 3000)) if x is not None else None, gu - 0.2, 0.35)
x = sl('crowd', 3, 1.0, B_(13) + 0.3 - gu + 0.2, 0.4, 0.4); _pp(norm(band(x, 200, 3500)) if x is not None else None, gu - 0.2, 0.25)
rng = np.random.default_rng(12); t = gu + 0.1; j = 0
while t < B_(13): _pp(band(pk('splash', [0, 2, 1][j % 3], 0.4, 0.04, j % 7), 80, 4500), t, rng.uniform(0.25, 0.45)); t += rng.uniform(0.5, 0.9); j += 1
_pp(ref_whistle(0.5), WT(12, 'design'), 0.12); _pp(ref_whistle(0.25, 2850), WT(12, 'swimming') + 0.1, 0.1)
_pp(laugh(0.8, 3, 21, (300, 420)), pl + 0.2, 0.25)
place(band(reverb(pool, SR, 1.8, 0.4), 0, 4500), gu - 0.2, 0.7)
hitf('cheer', 2, bu, 0.35, 1.8, 150, 3500); claps(bu + 0.1, 1.2, 0.25, 8, 20)
# ---- CTA: back on the 1896 boat edge: waves, gulls, creaks, the engine idling; a wave slaps the hull on "jumped", a
# light pop on "boat"
jp, bt13 = WT(13, 'jumped'), WT(13, 'boat')
whoosh(B_(13) - 0.05, 0.3, 1, 0.7)
sea(B_(13) - 0.1, D_ + 0.3, 0.9, 140.0); CHUG(B_(13) - 0.1, D_ + 0.2, 0.1)
wave(jp, 0.3, 0, 1.2, 5); place(pop(600, 0.12), bt13 + 0.1, 0.2)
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
