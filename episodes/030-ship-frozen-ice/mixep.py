"""Voice + chiptune score + recorded CC0 sound design for "They froze their ship into the ice on purpose", at the
template levels (023 borrowed-ammo / 029): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4,
music 0.042 ducked 55 % under the voice. Recordings come from the runners' library (release sfx-v1; SFX_ROOT overrides
assets/sfx). The local and runner libraries hold different files under the same folder names, so recordings are picked
by duration rank (0 = the longest file in the folder: ambiences; -1 = the shortest: single hits) and hits by their
loudest moment, never by file name. Any cue whose folder has no files is skipped (and listed at the end), never a crash.
No synthesised noise: the only built sounds are tonal (the ship's diesel hum and its spin-down, the camp generator, a
bear's growl, the rubber duck's squeak).
Ambient life under every scene: Arctic wind everywhere on the ice (deeper in the polar night), slow ice creaks and
groans, snow-crunch footsteps, the deep engine hum that spins down on "switches off the engines", the camp generator
and flags flapping from the bears on; a river with birdsong for the analogy; old wooden-ship creaks and rigging in 1893.
Spot effects on the words (WT): an ice crust crackling up the hull on "freeze"; a lever clunk and the power-down on
"switches"; wind gusts on "forty below" and ice tinkles on "eyelashes freeze"; heavy paws and a growl for the bears,
a flare pistol cocked on "flare gun"; on "cracks" a big ice crack, an impact and a splitting rumble, water sloshing in
the split and tents dragging on "drag"; map whooshes and paper for the explanation, a conveyor rattle on "conveyor
belt"; a whoosh, a squeak and a plop for the duck; open water, gulls, an ice break and a small cheer on DAY 389; the ice
grinding, a hull creak and a pop-up thud on "squeezed it up"; a whoosh to the payoff and a small cheer to the end.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here, so no speakers).
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, EP_DIR/mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=30, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
CUE = 0.9  # all cue gains: puts the voice about 8.5-9 LU over music + effects (george's balance)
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
    if x is None: return None
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    w = np.clip((f - lo * 0.7) / max(1, lo * 0.3), 0, 1) if lo else np.ones_like(f)
    w *= np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1); return np.fft.irfft(X * w, len(x))
MISSING = set(); _rank = {}
def ranked(folder):   # the folder's files, longest first (the same rule picks alike on any machine's library)
    if folder not in _rank:
        fs = lib.files(folder)
        def dur(f):
            try: i = sf.info(f); return i.frames / i.samplerate
            except Exception: return 0
        _rank[folder] = sorted(fs, key=lambda f: (-dur(f), os.path.basename(f)))
    return _rank[folder]
def F(folder, which):   # one recording by duration rank, or None (cue skipped) when the folder has no files here
    fs = ranked(folder)
    if not fs: MISSING.add(folder); return None
    return lib.load(fs[which % len(fs)])
def sl(folder, which, start, dur, fi=0.1, fo=0.2):   # a slice of one recording from `start` s (looped if short)
    x = F(folder, which)
    if x is None or not len(x): return None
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
def rate(x, r):   # play a recording faster (r > 1) or slower (r < 1): deeper, heavier creaks and paws
    if x is None: return None
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def norm(x, rms=0.25):
    if x is None: return None
    return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * rms
def bedf(folder, which, a, b, g, lo=0, hi=SR / 2, start=0.0, xf=0.6, r=1.0):   # an ambience bed from one recording, beds x0.4
    if b <= a: return
    x = sl(folder, which, start, (b - a) * r + 0.1, xf, xf)
    if x is None: return
    if r != 1.0: x = fade(rate(x, r)[: int((b - a) * SR)], xf, xf)
    x = band(x, lo, hi) if (lo or hi < SR / 2) else x
    place(norm(x), a, g * 0.4)
def tbed(x, a, g):   # a tone-built bed, at bed level
    if x is not None and len(x): place(norm(x), a, g * 0.4)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (0.3 s after the last word)
B_ = lambda i: B[i]['start']
# ---- tone-built (tonal only) sounds
def _t(d): return np.arange(int(max(0.01, d) * SR)) / SR
def engine(dur, f0=41.0, stop=None, spin=2.2):   # the ship's diesel: a low harmonic hum with a firing throb; spins down at `stop`
    t = _t(dur); fr = np.full(len(t), f0)
    if stop is not None:
        x = np.clip((t - stop) / spin, 0, 1); fr = f0 * (1 - 0.6 * x ** 0.7)
    ph = np.cumsum(fr) / SR; y = np.zeros(len(t))
    for h, a in ((1, 1.0), (2, 0.7), (3, 0.45), (4, 0.3), (6, 0.18), (8, 0.1), (12, 0.05)): y += a * np.sin(2 * np.pi * h * ph + h)
    y *= 1 + 0.25 * np.sin(2 * np.pi * (fr / f0) * 6.8 * t)   # cylinder throb
    if stop is not None: y *= np.clip(1 - (t - stop) / spin, 0, 1) ** 1.5
    return fade(y, 0.4, 0.3)
def generator(dur, f0=50.0):   # the camp generator: a buzzy small-motor hum with a slow wobble
    t = _t(dur); y = np.zeros(len(t)); ph = 2 * np.pi * f0 * t + 0.3 * np.sin(2 * np.pi * 0.4 * t)
    for h in range(1, 14): y += np.sin(h * ph + h * 0.7) / h ** 1.1
    return fade(band(y * (1 + 0.12 * np.sin(2 * np.pi * 9 * t)), 40, 1400), 0.5, 0.5)
def growl(dur=1.1, f0=72.0, seed=1):   # a bear's low growl: a rough low voice (jittered pitch, rattling tremolo, formants)
    rng = np.random.default_rng(seed); t = _t(dur)
    jit = np.interp(t, np.linspace(0, dur, 40), rng.normal(0, 0.06, 40))
    fr = f0 * (1 + jit + 0.15 * np.sin(np.pi * t / dur)); ph = 2 * np.pi * np.cumsum(fr) / SR; y = np.zeros(len(t))
    for h in range(1, 30):
        fh = h * f0; a = (1 / h) * (1 + 2.5 * np.exp(-((fh - 420) / 180) ** 2) + 1.6 * np.exp(-((fh - 950) / 260) ** 2))
        y += a * np.sin(h * ph)
    y *= (0.65 + 0.35 * np.sin(2 * np.pi * 27 * t)) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.6
    return band(y, 50, 1800)
def squeak(dur=0.32):   # a rubber duck's squeeze: a bright pitched squeal that rises and falls
    t = _t(dur); fr = 1250 + 650 * np.sin(np.pi * t / dur) + 40 * np.sin(2 * np.pi * 28 * t); ph = 2 * np.pi * np.cumsum(fr) / SR
    y = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)
    return fade(y * np.sin(np.pi * t / dur) ** 0.5, 0.01, 0.05)
# ---- helpers for the recorded sounds
def wind(a, b, g, start=5.0, deep=False):   # Arctic wind over the ice (two recordings, band-limited out of the hiss band)
    bedf('wind', 0, a, b, g, 60, 1600 if deep else 3200, start, 0.6)
    bedf('wind', 1, a, b, g * 0.5, 80, 2500, start * 1.7, 0.6)
def groan(at, g, which=0, dur=2.0, start=None, r=0.6):   # a deep ice groan / creak (a creak recording slowed down)
    x = pk('creak', which, dur * r + 0.1) if start is None else sl('creak', which, start, dur * r + 0.1, 0.1, 0.4)
    place(fade(band(rate(x, r), 30, 2200), 0.08, 0.5), at, g)
def crunch(a, b, g, which=0, start=3.0, r=1.0):   # snow-crunch footsteps (forest footsteps, slowed for heavy paws)
    x = sl('footsteps_forest', which, start, (b - a) * r + 0.1, 0.08, 0.3)
    if x is not None: place(fade(band(rate(x, r), 60, 4500)[: int((b - a) * SR)], 0.08, 0.3), a, g)
def tinkle(at, g, which=-1, nth=0, dur=0.6): place(band(pk('ice', which, dur, nth=nth), 200, 4000), at, g)
def whoosh(at, g, which=-1, dur=0.7, hi=6000, nth=0): place(band(pk('whoosh', which, dur, nth=nth), 0, hi), at - 0.12, g)
def flags(a, b, g, start=2.0): bedf('sheets', 0, a, b, g, 150, 3500, start, 0.4)
def camp(a, b, g, start=10.0):   # the floodlit ice camp: wind, flags flapping, the generator, a far ice groan
    wind(a, b, g, start); flags(a, b, g * 0.7, start * 0.5)
    tbed(generator(b - a), a, g * 0.45); bedf('hum', 0, a, b, g * 0.35, 40, 1500, start)
# ---- HOOK (0-5.4): the red icebreaker locked in the pack ice: wind, the engine idling, an ice crust crackling up the hull
# on "freeze", ice groans on "Arctic ice", snow crunch as you wave the camera on, a cheerful clink of the mug on "year"
fr, ai, li, yr = WT(0, 'freeze'), WT(0, 'arctic'), WT(0, 'live'), WT(0, 'year')
sw, en = WT(1, 'switches'), WT(1, 'engines')
wind(0, B_(2) + 0.4, 0.8, 4.0)
tbed(engine(en + 3.0, stop=en + 0.1), 0, 0.55); bedf('hum', 1, 0, en + 0.4, 0.25, 30, 400, 3.0)
place(band(sl('ice', 0, 6.0, 1.6, 0.05, 0.6), 150, 3500), fr - 0.05, 0.4); tinkle(fr + 0.3, 0.25)
groan(ai, 0.45, 0, 1.8)
crunch(0.2, fr, 0.4, 0, 6.0)
place(band(pk('metal', -1, 0.4), 300, 6000), WT(0, 'whole'), 0.18)   # the mug clinks as you shrug
# ---- DAY 1 (5.4-11.9): the deck: footsteps, crates thudding down, colleagues; the lever clunks and the engines spin down
crunch(WT(1, 'scientist') - 0.1, WT(1, 'icebreaker') + 0.6, 0.45, 1, 12.0)
place(band(pk('impact', -1, 0.4), 0, 3000), WT(1, 'scientist') + 0.2, 0.25); place(band(pk('impact', -2, 0.4), 0, 3000), WT(1, 'icebreaker') + 0.1, 0.25)
place(band(pk('metal', 1, 0.5), 0, 5000), sw, 0.45)                               # the engine lever clunks to STOP
place(band(pk('powerdown', 0, 2.2), 0, 4000), sw + 0.1, 0.4)
groan(WT(1, 'ice') + 0.1, 0.35, 1, 1.6)
# ---- MONTH 1 (11.9-17.2): the sun sets into polar night: deeper wind, gusts on "forty below", ice tinkles on "eyelashes freeze"
fb, ey = WT(2, 'forty'), WT(2, 'eyelashes')
wind(B_(2) - 0.2, B_(3) + 0.3, 0.9, 30.0, deep=True)
flags(B_(2) + 1.0, B_(3) + 0.3, 0.4, 7.0)
groan(WT(2, 'months'), 0.35, 2, 2.0)
bedf('wind', 2, fb - 0.2, fb + 1.4, 0.9, 80, 2500, 12.0, 0.4)                     # a gust on "forty below"
tinkle(ey + 0.1, 0.35, -1, 0); tinkle(WT(2, 'freeze') + 0.1, 0.3, -2, 0)
# ---- BEARS (17.2-23.4): the floodlit camp; heavy paws plodding on snow, a growl; the guard's flare pistol cocks on "flare gun"
camp(B_(3) - 0.2, B_(5) - 0.1, 0.55, 14.0)
crunch(B_(3), WT(3, 'more'), 0.55, 2, 20.0, r=0.7)
place(growl(1.2, 70, 1), WT(3, 'wandering'), 0.45); place(growl(0.9, 82, 2), WT(3, 'sixty') + 0.2, 0.35)
crunch(WT(3, 'guard') - 0.1, B_(4), 0.45, 1, 30.0)                                   # you and the guard walking
place(band(pk('metal', -1, 0.3), 200, 6000), WT(3, 'flare'), 0.4); place(band(pk('metal', -1, 0.3, nth=1), 200, 6000), WT(3, 'gun') + 0.1, 0.3)
# ---- CRACKS (23.6-29.0): a huge ice CRACK, an impact and a splitting rumble; water sloshing in the split; tents dragged
ck, op, dr = WT(4, 'cracks'), WT(4, 'opens'), WT(4, 'drag')
groan(WT(4, 'ice') - 0.3, 0.5, 3, 1.0, r=0.5)
place(band(pk('ice', 1, 1.2), 0, 8000), ck - 0.02, 0.8); place(band(pk('impact', 0, 0.9), 0, 3000), ck, 0.55)
place(band(pk('crash', 0, 1.2), 0, 5000), ck + 0.03, 0.3)
place(fade(band(sl('thunder', 0, 4.0, 3.0, 0.02, 1.5), 25, 500), 0.02, 1.5), ck + 0.02, 0.7)   # the splitting rumble
groan(op - 0.1, 0.55, 0, 2.0, r=0.55); place(band(pk('ice', 2, 0.8), 0, 7000), WT(4, 'through'), 0.45)
place(band(sl('water', 0, 8.0, 2.5, 0.3, 0.8), 60, 3500), op + 0.2, 0.35)           # dark water sloshing in the lead
place(band(sl('sheets', 1, 1.0, 1.8, 0.1, 0.4), 100, 4500), dr - 0.05, 0.55)         # tents dragged over the snow
place(band(sl('rope', 0, 3.0, 1.2, 0.1, 0.4), 60, 4000), dr + 0.2, 0.3)
crunch(dr - 0.1, B_(5) - 0.1, 0.5, 0, 50.0)
# ---- MYSTERY (29.0-32.4): the lone ship under the aurora: just wind and one far groan
wind(B_(5) - 0.1, B_(6) + 0.2, 0.7, 60.0, deep=True)
groan(WT(5, 'trap'), 0.3, 4, 2.0)
# ---- YOU SEE (32.4-38.8): the map: whooshes and paper; wind and currents swirl; a conveyor-belt rattle
whoosh(WT(6, 'see'), 0.35); place(band(pk('paper', 0, 0.6), 0, 6000), WT(6, 'see') + 0.2, 0.3)
bedf('wind', 1, WT(6, 'arctic'), B_(7), 0.4, 80, 2500, 40.0)
whoosh(WT(6, 'wind'), 0.3, 0, 0.8); place(band(sl('water', 1, 5.0, 1.3, 0.2, 0.5), 60, 3000), WT(6, 'currents'), 0.3)
whoosh(WT(6, 'ocean'), 0.22, -2)
bedf('treadmill', 0, WT(6, 'like') - 0.1, B_(7) + 0.1, 0.8, 60, 3500, 6.0, 0.25)
place(band(pk('metal', 2, 0.4), 0, 5000), WT(6, 'conveyor'), 0.3)
# ---- ANALOGY (38.8-44.1): a sunny river with birdsong; the duck drops in (whoosh, squeak, plop) and bobs away
whoosh(B_(7), 0.3, -1)
bedf('water', 0, B_(7) - 0.1, B_(8) + 0.1, 0.8, 60, 4000, 20.0)
bedf('birds', 0, B_(7) - 0.1, B_(8) + 0.1, 0.7, 900, 5000, 15.0)
place(squeak(0.3), WT(7, 'rubber'), 0.26); place(band(pk('splash', -1, 0.6), 0, 5000), WT(7, 'river') - 0.05, 0.45)
place(squeak(0.25), WT(7, 'duck', 2) + 0.15, 0.3); place(squeak(0.2), WT(7, 'duck', 2) + 0.42, 0.22)
# ---- DAY 389 (44.1-48.1): the map drift line, then the ship breaks free into open water: an ice break, sea, gulls, a cheer
km = WT(8, 'kilometres')
whoosh(B_(8), 0.3); place(band(pk('paper', 1, 0.6), 0, 6000), WT(8, 'end'), 0.3)   # the calendar flips to DAY 389
wind(B_(8), B_(9), 0.5, 80.0)
whoosh(WT(8, 'carried'), 0.25, 0, 0.9)
place(band(pk('ice', 3, 0.9), 0, 7000), km - 0.1, 0.5)
bedf('sea', 0, km - 0.2, B_(9) + 0.3, 0.8, 60, 3000, 10.0)
place(band(sl('gulls', 0, 3.0, B_(9) - km + 0.3, 0.2, 0.4), 500, 5000), km, 0.3)
place(band(sl('cheer', -1, 1.0, 1.6, 0.15, 0.6), 150, 5000), km + 0.15, 0.4)
# ---- 1893 (48.2-56.6): the Fram frozen in: old wooden-ship creaks, rigging, softer wind; the ice squeezes and the
# round hull pops up: ice grinding, a long hull creak and a thud
sq, up = WT(9, 'squeezed'), WT(9, 'up')
whoosh(B_(9), 0.3, -1)
wind(B_(9) - 0.1, B_(10) + 0.2, 0.55, 100.0)
bedf('creak', 0, B_(9), B_(10) + 0.2, 0.9, 50, 3000, 20.0, r=0.85)                   # the wooden ship creaking
place(band(pk('rope', -1, 0.6), 60, 4000), WT(9, 'nansen'), 0.3); place(band(pk('rope', 1, 0.8), 60, 4000), WT(9, 'wooden'), 0.3)
place(band(pk('creak', -1, 0.8), 60, 4000), WT(9, 'round'), 0.35)
place(band(sl('ice', 0, 20.0, up - sq + 0.6, 0.2, 0.3), 80, 5000), sq - 0.2, 0.5)     # the ice slabs grinding in
groan(sq, 0.6, 1, up - sq + 0.4, r=0.7)
place(band(pk('impact', 1, 0.6), 0, 2500), up + 0.05, 0.4); whoosh(up - 0.1, 0.25, 0, 0.6)
# ---- PAYOFF + CTA (56.6-end): a glide to the two ships; the icebreaker's engine hums again; a small cheer to the end
wd, nx = WT(10, 'wooden'), WT(11, 'next')
whoosh(B_(10), 0.3)
wind(B_(10) - 0.1, D_ + 0.2, 0.55, 110.0)
tbed(engine(D_ - B_(10) + 0.3), B_(10), 0.35)
groan(WT(10, 'expedition'), 0.3, 2, 1.6)
place(band(sl('creak', 0, 50.0, 1.5, 0.2, 0.5), 60, 3000), wd, 0.3)                 # the wooden ship's creak on "wooden ship"
place(band(sl('cheer', 0, 2.0, D_ - B_(11) + 0.5, 0.3, 0.8), 150, 5000), B_(11) - 0.1, 0.3)
place(band(pk('ice', -1, 0.5), 200, 7000), nx, 0.25)
# ---- mouth.json: per-frame voice level for each speaker that has a moving mouth (narrator only here: no speakers)
FPS = 30; nfr = int(D_ * FPS) + 2; v = pad(voice); spk = {}
for b_ in B:
    for w in b_['words']:
        sp = w.get('speaker') or 'narrator'
        if sp == 'narrator': continue
        arr = spk.setdefault(sp, np.zeros(nfr))
        for fr_ in range(int(w['s'] * FPS), min(nfr, int(w['e'] * FPS) + 1)):
            a0, a1 = int(fr_ / FPS * SR), int((fr_ + 1) / FPS * SR); arr[fr_] = float(np.sqrt(np.mean(v[a0:a1] ** 2))) if a1 > a0 else 0
mouth = {'fps': FPS, 'speakers': {}}
for sp, arr in spk.items():
    ref = np.percentile(arr[arr > 0], 95) if (arr > 0).any() else 1
    mouth['speakers'][sp] = [round(float(min(1, x / ref)), 3) for x in arr]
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
ab = tpk(mix); thr = 0.32 * ab.max(); W = int(0.004 * SR)
pk_ = np.lib.stride_tricks.sliding_window_view(np.pad(ab, (W, W), mode='edge'), 2 * W + 1).max(1)[:len(mix)]   # look 4 ms both ways
gl = np.minimum(1, thr / (pk_ + 1e-9)); gl = np.minimum(gl, np.convolve(gl, np.ones(W) / W, 'same')); mix *= gl
g = 1 / (tpk(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
if MISSING: print('WARNING: no recordings in', ', '.join(sorted(MISSING)), f'under {lib.root}: those cues were skipped (does EP/assets.txt fetch sfx-v1?)')
