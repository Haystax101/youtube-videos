"""Voice + chiptune score + recorded CC0 sound design for "Her heart stopped for hours under the ice" (036), at the
template levels (023 / 030-035): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music 0.042
ducked 55 % under the voice. Recordings come from the runners' library (release sfx-v1 via EP/assets.txt; SFX_ROOT
overrides assets/sfx), picked by duration rank (0 = longest: ambiences; -1 = shortest: single hits) and hits by their
loudest moment, never by file name. A cue whose folders are empty is skipped (listed at the end), never a crash. Every cue
is keyed to the narration's words (WT), so a new timeline.json (the Chatterbox voice) just needs a re-run; a word the
voice spells differently falls back to its beat's start with a warning.
No synthesised noise: built sounds are tonal (the heart monitor beep and flat line, the helicopter rotor chops, turbine
whine and cabin drone, chest compressions, the bypass pump, shovel clangs, ice splinter pings, bubbles, gasps and calls,
a fly, a fridge hum). Recorded beds are band-limited under 4.5 kHz (the water under the ice under 1.1 kHz: muffled).
Three signature motifs escalate through the story: the HEART MONITOR (the flat line in the hook, her heartbeat racing
then slowing in the air pocket, the flat line on "stops", the flat line again under the mystery and the BEEPS back on
"again", a steady calm monitor in the ICU), ICE CRACKING (a groan in the hook, the big crack on "slams" and the break on
"breaks", groans overhead under the ice, every shovel strike cracking it until it breaks open) and the HELICOPTER ROTOR (far
off as she is hauled out, the cabin drone and the swoop past on "helicopter", a far pass over the slope at the end).
Place beds: under the ice (muffled rushing water), the hospital corridor, the sunny slope (mountain wind, birds, skis
carving), the operating theatre (hospital room, lab murmur, pump, instruments, clock), the brain explainer (room hum,
rising cold water), the kitchen (hum, clock), the ICU (room tone, monitor), radiology (hum, light box, footsteps, coffee),
and the slope again for the question.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here) and prints the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=36, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
# ---- the three signature motifs
def beep(at, g, f=988.0, dur=0.13):   # the HEART MONITOR beep: a clean sine with soft edges (and its octave, faint)
    t = _t(dur); e = np.clip(t / 0.005, 0, 1) * np.clip((dur - t) / 0.02, 0, 1)
    place((np.sin(2 * np.pi * f * t) + 0.15 * np.sin(4 * np.pi * f * t)) * e, at, g)
def monitor(a, b, g, bpm=72.0, f=988.0):   # a steady monitor: one beep per heartbeat
    t = a
    while t < b - 0.1: beep(t, g * env_(t, a, b, 0.3), f); t += 60 / bpm
def flatline(a, b, g, f=988.0):   # the flat line: one held sine tone
    if b - a < 0.1: return
    t = _t(b - a); e = np.clip(t / 0.01, 0, 1) * np.clip((b - a - t) / 0.12, 0, 1)
    place((np.sin(2 * np.pi * f * t) + 0.15 * np.sin(4 * np.pi * f * t)) * e, a, g)
def icecrack(at, g, big=False, nth=0):   # ICE CRACKING: a recorded ice crack (its nth-loudest moment), a tonal splinter of pings,
    # and for a big one an impact and a deep tonal "dmmm" of the sheet ringing
    hitf('ice', -1 - nth % 3, at, 0.6 * g, 0.7 if big else 0.4, 120, 4500, nth // 3)
    place(crackle(0.35 if big else 0.2, 22 if big else 10, 700, 4000, 40 + nth, 0.006), at, 0.35 * g)
    if big:
        hitf('impact', -2, at, 0.6 * g, 0.8, 50, 3500); place(thump(55, 0.6), at, 0.5 * g)
        t = _t(1.2); place(np.sin(2 * np.pi * (140 - 30 * t) * t) * np.exp(-t / 0.35) * 0.4, at + 0.02, g)
def creak(at, g, which=0, dur=1.6, start=None, r=0.7):   # an ice groan (an ice/creak recording slowed down)
    x = sl('ice', which, 8.0 + 5 * which if start is None else start, dur * r, 0.2, 0.4)
    if x is not None: place(band(rate(x, r), 60, 2500), at, g)
def rotor(a, b, g, inside=False, far=0.0, bpm=330.0):   # the HELICOPTER ROTOR (tone-built): blade chops on a low thud, a
    # tonal turbine whine and, inside the cabin, a heavy low engine drone; `far` (0-1) thins and quietens it
    if b - a < 0.3: return
    per = 60 / bpm; t = a; j = 0
    while t < b - 0.05:
        e = env_(t, a, b, 0.6); place(thump(62 if inside else 75, 0.14), t, g * e * (0.9 - 0.6 * far))
        if not inside: place(knock(170, 0.07), t, g * e * 0.35 * (1 - 0.7 * far))
        t += per; j += 1
    tt = _t(b - a); f = 1180 * (1 + 0.004 * np.sin(2 * np.pi * 0.5 * tt)); ph = np.cumsum(f) / SR
    wh = sum(np.sin(2 * np.pi * h * ph) / h ** 1.5 for h in (1, 2, 3)) * (1 + 0.3 * np.sin(2 * np.pi * (bpm / 60) * tt))
    place(fade(wh, 0.6, 0.6), a, g * (0.025 if inside else 0.05) * (1 - 0.7 * far))
    if inside:
        fe = 41 * (1 + 0.01 * np.sin(2 * np.pi * 0.3 * tt)); pe = np.cumsum(fe) / SR
        y = sum(np.sin(2 * np.pi * h * pe + h) / h for h in range(1, 12)) * (1 + 0.35 * np.sin(2 * np.pi * (bpm / 60) * tt))
        place(fade(norm(band(y, 30, 900)), 0.5, 0.5), a, g * 0.35)
# ---- places
def mountain(a, b, g=1.0, start=0.0, birds=1.0):   # the sunny slope above the fjord: mountain wind, spring birds
    bedf('wind', 1, a, b, 0.75 * g, 80, 1500, start, 0.5); bedf('birds', 0, a, b, 0.7 * g * birds, 600, 4500, start + 12, 0.5)
    bedf('wind', 4, a, b, 0.25 * g, 100, 1200, start + 30, 0.5)
def ski(at, g, which=0, dur=0.7):   # skis carving snow: a recorded whoosh, band-limited, and a soft snow crunch
    hitf('whoosh', which, at, g, dur, 150, 3200, which % 2); hitf('footsteps_forest', -1, at + 0.1, 0.25 * g, 0.3, 120, 3000, which % 3)
def underice(a, b, g=1.0, start=0.0):   # rushing water heard from under the ice: muffled, low
    bedf('underwater', 0, a, b, 0.9 * g, 40, 1100, start, 0.4); bedf('water', 0, a, b, 0.45 * g, 60, 800, start + 20, 0.4)
def pump(a, b, g, per=0.75):   # the heart-lung bypass roller pump: a soft tonal whump-swish (tone-built)
    t = a
    while t < b - 0.2: place(thump(95, 0.25), t, g); place(pop(300, 0.18), t + 0.2, g * 0.35); t += per
def cpr(a, b, g, rate_=1.8):   # chest compressions: firm low thumps on her chest, a cloth press knock
    t = a
    while t < b - 0.1: place(thump(85, 0.18), t, g * env_(t, a, b, 0.2)); place(knock(260, 0.06), t, 0.25 * g * env_(t, a, b, 0.2)); t += 1 / rate_
def fly(at, dur, g):   # a fly buzzing round the spoiled food: a tonal buzz wobbling in pitch
    t = _t(dur); f = 210 * (1 + 0.08 * np.sin(2 * np.pi * 3.3 * t) + 0.04 * np.sin(2 * np.pi * 7.1 * t)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 10)) * np.clip(t / 0.1, 0, 1) * np.clip((dur - t) / 0.2, 0, 1)
    place(band(y, 150, 3000) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * t)), at, g * 0.3)

# ---- HOOK (under the ice, her face behind blue ice; then the bright hospital corridor): muffled rushing water, bubbles,
# the FLAT LINE from "stopped" to "ice", an ice creak on "ice"; the corridor on "back": room tone, a far monitor, her
# footsteps striding toward the lens, a door swinging shut on "work"
hr0, st0, ic0, bk0, wk0 = WT(0, 'heart'), WT(0, 'stopped'), WT(0, 'ice'), WT(0, 'back'), WT(0, 'work')
underice(0, bk0 + 0.2, 1.0, 5.0); bubbles(0.2, 0.2, 4, 1, 350, 650); hitf('bubbles', -1, hr0, 0.2, 0.8, 100, 2500)
flatline(st0 + 0.05, ic0 + 0.4, 0.06); creak(ic0, 0.35, 1, 1.4); icecrack(ic0 + 0.1, 0.35, nth=0)
whoosh(bk0 - 0.05, 0.25, 0, 0.6)
bedf('hospital', 0, bk0 - 0.1, B_(1) + 0.2, 0.8, 100, 3500, 10.0, 0.3); monitor(bk0 + 0.2, B_(1), 0.035, 70)
steps(bk0, B_(1), 0.45, 0, 2.0)
hitf('creak', -1, wk0 + 0.1, 0.2, 0.4, 150, 3000); place(knock(150, 0.2), wk0 + 0.35, 0.2)
# ---- SLOPE (1999): mountain wind and birds, skis carving down the slope, poles planted, a friend's whoop on "friends"
nt, mt, nw, sk, stp, fr1 = WT(1, 'nineteen'), WT(1, 'mountains'), WT(1, 'norway'), WT(1, 'skiing'), WT(1, 'steep'), WT(1, 'friends')
whoosh(B_(1) - 0.05, 0.35, 1, 0.9)
mountain(B_(1) - 0.1, B_(2) + 0.2, 1.0, 3.0)
for j, w0 in enumerate((mt, nw, sk, stp, WT(1, 'two'), fr1)): ski(w0 + 0.05, 0.4 + 0.05 * j, j)
place(knock(900, 0.05), sk + 0.4, 0.15); place(knock(950, 0.05), stp + 0.35, 0.15)   # poles planted in the snow
hey(fr1 + 0.2, 0.18, 4, (230, 270))
# ---- FALL: skis rattling faster on "loses", a yelp on "control", the tumble (thuds in the snow) and the BIG ICE CRACK on
# "slams", the sheet groaning, and the ice BREAKING on "breaks" (a second crack and a splash)
ls, ct, sl2, hf, fz, br2 = WT(2, 'loses'), WT(2, 'control'), WT(2, 'slams'), WT(2, 'headfirst'), WT(2, 'frozen'), WT(2, 'breaks')
mountain(B_(2) - 0.1, B_(3) + 0.2, 0.9, 20.0)
ski(ls, 0.6, 3, 0.6); ski(ls + 0.35, 0.55, 4, 0.5); ski(ct, 0.6, 5, 0.6)
wince(ct + 0.15, 0.3)
place(thump(80, 0.3), ct + 0.45, 0.35); place(thump(70, 0.3), ct + 0.75, 0.3); hitf('fall', -1, ct + 0.5, 0.3, 0.6, 80, 3500)
icecrack(sl2, 0.75, big=True, nth=1); creak(hf + 0.1, 0.4, 2, 1.6)
icecrack(br2, 0.65, big=True, nth=2); splash(br2 + 0.15, 0.45, -1, 0.8)
place(voiced(0.4, (330, 380), 12, 2, ((700, 200), (1150, 250)), glide=0.3, fall=0.2, decay=0.5), br2 + 0.3, 0.15)   # the friends: "oh!"
# ---- UNDER: she slides under into the freezing water (a deep splash and bubbles), the muffled rush of water under the
# ice, ice creaking overhead; above, only her skis stick out: the wind, a ski clacking on the ice, the friends skid to a stop
sd3, fw3, sk3, so3 = WT(3, 'slide'), WT(3, 'freezing'), WT(3, 'skis'), WT(3, 'out')
underice(B_(3) - 0.1, sk3 + 0.2, 1.2, 25.0); splash(sd3 - 0.05, 0.35, 1, 1.0, r=0.7)
bubbles(sd3 + 0.2, 0.3, 7, 2, 300, 600); hitf('bubbles', -2, fw3, 0.3, 1.0, 100, 2500); creak(fw3 + 0.3, 0.3, 3, 1.4)
mountain(sk3 - 0.1, B_(4) + 0.2, 0.7, 40.0, birds=0.4)
place(knock(600, 0.12), sk3 + 0.1, 0.3); place(knock(560, 0.12), sk3 + 0.25, 0.2)   # a ski clacking on the ice
ski(so3 - 0.3, 0.5, 6, 0.7); ski(so3, 0.45, 7, 0.6)   # the friends skid to a stop
# ---- AIR POCKET (MINUTE 40): under the ice again: the water rushing, her breaths in the pocket (soft voiced gasps), a fast
# HEARTBEAT that slows, the ice creaking; a ticking clock under "forty minutes"
fd4, ai4, fg4, ft4 = WT(4, 'finds'), WT(4, 'air'), WT(4, 'fights'), WT(4, 'forty')
underice(B_(4) - 0.1, B_(5) + 0.4, 1.0, 50.0)
place(voiced(0.35, (230, 250), 31, 1, ((600, 150), (1000, 200)), glide=0.15, fall=0.1, decay=0.5), ai4 + 0.1, 0.15)
place(voiced(0.35, (230, 250), 32, 1, ((600, 150), (1000, 200)), glide=0.15, fall=0.1, decay=0.5), fg4 + 0.1, 0.13)
t = B_(4) + 0.05; j = 0
while t < B_(5) + 0.2:   # her heartbeat, slowing from about 120 to 60 bpm
    f_ = (t - B_(4)) / max(0.1, B_(5) + 0.2 - B_(4)); hitf('heart', -1, t, 0.4 * (1 - 0.4 * f_), 0.25, 40, 1500)
    place(thump(55, 0.2), t, 0.25 * (1 - 0.4 * f_)); t += 60 / (120 - 60 * f_); j += 1
creak(fg4, 0.3, 4, 1.4); clock(ft4, B_(5), 0.12, 0.25)
# ---- HEART STOPS: the heartbeat stops; the bubbles stop; the FLAT LINE on "stops"; only the muffled water, very quiet
th5, hs5 = WT(5, 'then'), WT(5, 'stops')
bubbles(th5, 0.15, 3, 3, 300, 500)
flatline(hs5 + 0.05, B_(6) + 0.1, 0.09)
# ---- RESCUE (MINUTE 80): the mountain again with men calling; the garden SHOVEL smashing the ice (each strike: a metal
# clang, an ice crack); the ice breaking open, water sloshing, a big haul out of the hole on "eighty minutes"; a far
# helicopter rotor coming in
rs6, sm6, sh6, ei6, mn6 = WT(6, 'rescuers'), WT(6, 'smash'), WT(6, 'shovel'), WT(6, 'eighty'), WT(6, 'minutes')
whoosh(B_(6) - 0.05, 0.3, 0, 0.7)
mountain(B_(6) - 0.1, B_(7) + 0.2, 0.9, 60.0, birds=0.5); hey(rs6 + 0.1, 0.25, 7, (130, 160)); hey(rs6 + 0.6, 0.18, 8, (150, 180))
t = sm6; j = 0
while t < ei6 - 0.2:   # shovel strikes, about two a second, the last one breaking through
    place(clang(420 + 30 * (j % 2), 0.5), t, 0.18); icecrack(t + 0.01, 0.45 + 0.05 * j, big=(j % 3 == 2), nth=3 + j); t += 0.5; j += 1
hitf('water', -1, ei6 - 0.1, 0.35, 0.8, 60, 3000); splash(ei6, 0.4, 2, 1.0)
place(voiced(0.5, (110, 135), 14, 3, glide=0.1, fall=0.2, decay=0.6), ei6 + 0.1, 0.2)   # the men heaving
rotor(mn6 - 0.3, B_(7) + 0.3, 0.35, far=0.85)
# ---- HELICOPTER: inside the cabin (heavy rotor drone, chops), CHEST COMPRESSIONS from "pump" all the way; the exterior
# rotor over the fjord on "helicopter" (a swoop past); an icy thermometer ting on "thirteen"
pm7, hc7, tt7 = WT(7, 'pump'), WT(7, 'helicopter'), WT(7, 'thirteen')
rotor(B_(7) - 0.1, hc7, 0.7, inside=True)
cpr(pm7, hc7 + 0.1, 0.55)
whoosh(hc7 - 0.1, 0.45, 0, 1.0); rotor(hc7 - 0.1, tt7 - 0.1, 0.9, inside=False)
rotor(tt7 - 0.2, B_(8) + 0.2, 0.5, inside=True); cpr(tt7, B_(8), 0.35)
place(clink(2400, 0.9), tt7 + 0.05, 0.3); hitf('ice', -1, tt7 + 0.1, 0.25, 0.5, 300, 4500, 2)
# ---- SURGERY (HOUR 9): the operating theatre: a busy hospital bed, the team murmuring, the bypass pump whumping, steel
# instruments clinking, shift-change footsteps on "take turns", the wall clock racing on "nine hours"
hd8, tk8, nn8, hr8 = WT(8, 'hundred'), WT(8, 'take'), WT(8, 'nine'), WT(8, 'hours')
whoosh(B_(8) - 0.05, 0.25, 1, 0.7)
bedf('hospital', 1, B_(8) - 0.1, B_(9) + 0.2, 0.9, 100, 3500, 20.0, 0.4); bedf('lab', 0, B_(8) - 0.1, B_(9) + 0.2, 0.5, 80, 3000, 10.0, 0.4)
pump(B_(8) + 0.1, B_(9) + 0.3, 0.3)
place(clink(2100, 0.6), hd8 + 0.1, 0.2); place(clink(2600, 0.5), WT(8, 'nurses') + 0.1, 0.15)
steps(tk8, nn8, 0.4, 1, 5.0)
t = nn8; j = 0
while t < B_(9):   # the clock spinning through nine hours: ticks speeding up
    place(tick(2300 if j % 2 else 1900), t, 0.25); t += max(0.06, 0.25 - 0.03 * j); j += 1
# ---- MYSTERY: the theatre hushes: the flat line again under the question; on "again" the monitor BEEPS back (the line
# jumps): beep, beep, beep and a small cheer; then the room falls to near-silence before "You see"
so9, how9, ag9, af9, ys = WT(9, 'so'), WT(9, 'how'), WT(9, 'again'), WT(9, 'after'), WT(10, 'see')
bedf('hospital', 1, B_(9) - 0.1, B[9]['words'][-1]['e'], 0.5, 100, 3500, 30.0, 0.4)
pump(B_(9), ag9, 0.18)
flatline(so9, ag9 - 0.02, 0.07)
for j in range(4): beep(ag9 + j * 0.8, 0.14 - 0.02 * j)
cheer(ag9 + 0.2, 0.22, 0, 1.4); place(gasp(0.4, 15), ag9 + 0.1, 0.12)
# near-silence: nothing new after the question ends until "see"
# ---- SEE (the brain icon): a quiet room hum, the cold water rising (muffled), icy tinkles on "icy", a slow calm
# heartbeat, a soft bubble on "oxygen"
iy, cl, bn, ox = WT(10, 'icy'), WT(10, 'cooled'), WT(10, 'brain'), WT(10, 'oxygen')
bedf('hum', 2, ys, B_(11) + 0.2, 0.6, 60, 1500, 5.0, 0.4); underice(iy - 0.1, bn + 0.6, 0.5, 70.0)
hitf('ice', -1, iy, 0.3, 0.5, 300, 4500, 1); place(clink(3000, 0.6), iy + 0.1, 0.15); place(clink(3500, 0.5), cl + 0.2, 0.12)
t = bn
while t < B_(11) - 0.1: hitf('heart', -1, t, 0.25, 0.25, 40, 1500); t += 1.4   # very slow, calm
bubbles(ox + 0.1, 0.22, 3, 5, 600, 900)
# ---- FRIDGE: a kitchen (fridge hum, a clock), the fridge door clicks open on "fridge" with a seal pop and a cold hum;
# a fly buzzes round the spoiled food on "go off" and a comic "bwomp"
fg, gf = WT(11, 'fridge'), WT(11, 'off')
whoosh(B_(11) - 0.05, 0.25, 0, 0.6)
bedf('hum', 0, B_(11) - 0.1, B_(12) + 0.2, 0.8, 60, 1500, 3.0, 0.4); bedf('clock', 0, B_(11) - 0.1, B_(12) + 0.2, 0.35, 300, 4000, 3.0, 0.4)
hitf('click', -1, fg - 0.05, 0.4, 0.3, 200, 4500); place(pop(260, 0.15), fg + 0.05, 0.3)
t = _t(gf + 0.3 - fg); place(fade(sum(np.sin(2 * np.pi * h * 60 * t) / h for h in range(1, 8)), 0.2, 0.3), fg + 0.1, 0.06)   # the cold compressor hum
fly(gf - 0.3, 1.2, 1.0); place(thump(120, 0.25), gf + 0.35, 0.2)
# ---- WAKE (DAY 10, the ICU): a calm ICU (soft room tone, a steady MONITOR beeping: her heart, alive), a soft breath as
# her eyes open on "wakes", a sheet rustle as her fingers twitch on "slowly", slow footsteps with the physio on "wears off"
wk12, sl12, wo12 = WT(12, 'wakes'), WT(12, 'slowly'), WT(12, 'wears')
whoosh(B_(12) - 0.05, 0.25, 1, 0.7)
bedf('hospital', 2, B_(12) - 0.1, B_(13) + 0.2, 0.6, 100, 3500, 40.0, 0.4); monitor(B_(12) + 0.1, B_(13) + 0.2, 0.06, 66)
place(voiced(0.45, (220, 240), 41, 1, ((600, 150), (1000, 200)), glide=0.2, fall=0.1, decay=0.5), wk12 + 0.15, 0.13)
rustle(sl12, 0.25, 0.5, 1, 1); steps(wo12 - 0.1, B_(13) + 0.1, 0.4, 2, 12.0, 0.85)
# ---- PAYOFF (radiology, today): a bright room hum, the light box clicking on at "works", a door and footsteps as he walks
# in on "ended", two coffee cups clinking on "friends", a little sparkle pop on "pulled her out"
wk13, en13, fr13, pl13 = WT(13, 'works'), WT(13, 'ended'), WT(13, 'friends'), WT(13, 'pulled')
whoosh(B_(13) - 0.05, 0.3, 0, 0.8)
bedf('hum', 1, B_(13) - 0.1, B_(14) + 0.2, 0.6, 60, 1500, 8.0, 0.4); bedf('hospital', 3, B_(13) - 0.1, B_(14) + 0.2, 0.35, 100, 3500, 25.0, 0.4)
hitf('click', -2, wk13, 0.35, 0.3, 200, 4500); place(ding(1200, 0.2, 0.6), wk13 + 0.05, 0.06)   # the light box flickers on
hitf('creak', -2, en13 - 0.1, 0.2, 0.5, 150, 3000); steps(en13, fr13 + 0.2, 0.4, 1, 20.0)
place(clink(1700, 0.6), fr13 + 0.2, 0.3); place(clink(1900, 0.6), fr13 + 0.32, 0.25)
place(pop(500, 0.15), pl13 + 0.4, 0.25); place(pop(700, 0.12), pl13 + 0.55, 0.2)
# ---- CTA (back on the sunny slope): mountain wind and birds, a ski swish as she slides up, a far helicopter passing over,
# a light pop on "comments"
lk14, cm = WT(14, 'luckiest'), WT(14, 'comments')
whoosh(B_(14) - 0.05, 0.3, 1, 0.8)
mountain(B_(14) - 0.1, D_ + 0.3, 0.9, 80.0); ski(lk14, 0.4, 8, 0.7); rotor(lk14 + 0.5, D_ + 0.3, 0.25, far=0.9)
place(pop(600, 0.12), cm + 0.15, 0.2)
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
