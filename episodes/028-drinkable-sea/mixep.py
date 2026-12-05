"""Voice + hype score + recorded CC0 sound design for "The drinkable sea" Short, at the template levels (023 borrowed-ammo /
027): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music 0.042 ducked 55 % under the voice.
Only real recordings from assets/sfx, and only folders in the runners' library (release sfx-v1; none of car, crickets,
cuffs, office, radio, steps, train, typing); no synthesised noise and no ticking clocks (the one synthesised effect, a
spoon clink, is pure tones). Ambient life under every scene: open-sea swell, wind and far gulls under the lifeboat; the
ship's hull groaning, a crash and a big splash as it sinks, gurgles, oar strokes, the empty can rattling; a lip crack and
a pounding heartbeat on DAY 3; a wave slap and a dry gust on "dries you out"; the cup scooping and dripping, a sip, gulps
and a cheer on "It's sweet!"; splashing, a fishing boat's diesel and bell, a big splash as you're hauled out; the empty
sea for the mystery; the Amazon's river roar, jungle and a gushing pour for "You see"; an underwater bed and rising
bubbles for the layer diagram; a cafe murmur, a pour, spoon clinks and a sip for the coffee; caravel timbers, rigging,
a bucket and a cheer at "land" for 1500; jungle birds, parrots, the river and palms at the river mouth to the end.
Spot effects sit on the words (WT); the loudest moment of a long file is used for hits.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here, so no speakers).
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, EP_DIR/mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=28, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
CUE = 1.55  # all cue gains: puts the voice about 8.5-9 LU over music + effects (george's balance)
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
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    w = np.clip((f - lo * 0.7) / max(1, lo * 0.3), 0, 1) if lo else np.ones_like(f)
    w *= np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1); return np.fft.irfft(X * w, len(x))
def F(folder, which): fs = lib.files(folder); return lib.load(fs[which % len(fs)])
def sl(folder, which, start, dur, fi=0.1, fo=0.2):   # a slice of one recording from `start` s (looped if short)
    x = F(folder, which); s = int(start * SR) % max(1, len(x)); n = int(dur * SR)
    if len(x) - s < n: x = np.tile(x, n // len(x) + 2)
    return fade(x[s:s + n], fi, fo)
def pk(folder, which, dur, pre=0.04, nth=0):   # a hit: start just before the loudest (or nth-loudest) moment of a recording
    x = F(folder, which); w = SR // 20; e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same'))
    order = np.argsort(e[::w])[::-1]; picks = []
    for i in order:
        if all(abs(i - p) > 20 for p in picks): picks.append(i)
        if len(picks) > nth: break
    i = picks[min(nth, len(picks) - 1)] * w; s = i
    while s > max(0, i - SR) and e[s] > 0.25 * e[i]: s -= w // 4
    s = max(0, s - int(pre * SR)); return fade(x[s:s + int(dur * SR)], 0.005, min(0.3, dur / 3))
def bedf(folder, which, a, b, g, lo=0, hi=SR / 2, start=0.0, xf=0.6):   # an ambience bed from one recording, beds x0.4
    if b <= a: return
    x = sl(folder, which, start, b - a, xf, xf); x = band(x, lo, hi) if (lo or hi < SR / 2) else x
    place(x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.25, a, g * 0.4)
def rate(x, r):   # play a recording faster (r > 1) or slower (r < 1): a quickening or slowing heartbeat
    if x is None: return None
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (0.3 s after the last word)
B_ = lambda i: B[i]['start']
def wind(a, b, g, which=0, start=0): bedf('wind', which, a, b, g, 60, 900, start, 0.8)   # low, band-limited wind
def sea(a, b, g, which=0, start=0): bedf('sea', which, a, b, g, 40, 2500, start, 0.8)   # open-sea swell, kept out of the hiss band
def surf(a, b, g, which=2, start=0): bedf('surf', which, a, b, g, 40, 2200, start, 0.8)   # waves slapping, low-passed
def gull(at, g, which=0, nth=0, dur=1.2): place(band(pk('gulls', which, dur, nth=nth), 300, 8000), at, g)
def creak(at, g, which=0, start=0.0, dur=1.2): place(band(sl('creak', which, start, dur, 0.05, 0.3), 0, 6000), at, g)
def splash(at, g, which=1, nth=0, dur=0.9): place(band(pk('splash', which, dur, nth=nth), 0, 4500), at, g)
def gulp(at, g, which=4, nth=0, dur=0.5): place(band(pk('gulp', which, dur, nth=nth), 0, 7000), at, g)
def clink(at, g, f0=2300):   # a spoon on a mug: a few inharmonic partials, tonal only (no noise)
    t = np.arange(int(0.6 * SR)) / SR
    y = sum(a_ * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * dk) for r, a_, dk in [(1, 1, 9), (2.76, 0.5, 14), (5.4, 0.25, 20)])
    y[:int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR)); place(y / np.abs(y).max(), at, g)
# ---- HOOK (0-3.9): the lifeboat on a vast, empty sea: swell, a far gull, wood creaking, the empty can, a slosh on "drinkable"
sea(0, B_(1) + 0.4, 0.75, 0, 5); wind(0, B_(1) + 0.4, 0.4, 2, 3)
gull(0.3, 0.25, 2, 0); creak(WT(0, 'thirst'), 0.35, 0, 2.0, 1.2)
place(pk('metal', 4, 0.4), WT(0, 'middle'), 0.25)   # the empty water can knocks the hull
place(sl('water', 6, 3.0, 1.2, 0.05, 0.4), WT(0, 'drinkable') - 0.1, 0.5); splash(WT(0, 'drinkable') + 0.1, 0.35, 2)
# ---- SINKING (3.9-9.1): the ship groans and goes down, a big splash, bubbles; you row away; the empty can rattles
sea(B_(1) - 0.2, B_(2) + 0.3, 0.8, 1, 10); gull(WT(1, 'Brazil'), 0.25, 3, 1)
place(band(pk('metal', 2, 1.4), 0, 3000), WT(1, 'ship') - 0.1, 0.5)   # the hull groans
place(pk('crash', 0, 1.2), WT(1, 'sinks'), 0.45); splash(WT(1, 'sinks') + 0.15, 0.6, 0, 0, 1.6)
place(fade(sl('underwater', 2, 4.0, 2.2, 0.1, 0.8)), WT(1, 'sinks') + 0.3, 0.35)   # the ship gurgles under
place(band(pk('whoosh', 2, 0.6), 0, 3500), WT(1, 'drift') - 0.12, 0.3)
for k, w in enumerate(('drift', 'away', 'tiny')): splash(WT(1, w) + 0.05, 0.22, 3, k, 0.5)   # oar strokes
creak(WT(1, 'lifeboat'), 0.35, 4, 6.0, 1.4)
for j in range(3): place(pk('metal', 5, 0.25, nth=j), WT(1, 'no') + j * 0.18, 0.3)   # the can rattles, empty
# ---- DAY 3 (9.1-12.1): blazing calm: gentle swell, a lone gull, a lip crack, a pounding heartbeat
sea(B_(2) - 0.2, B_(4) + 0.3, 0.6, 2, 15); wind(B_(2), B_(4), 0.35, 5, 10)
gull(WT(2, 'day'), 0.2, 4, 1); place(band(pk('bones', 0, 0.3), 0, 6000), WT(2, 'cracked'), 0.25)
hb = F('heart', 3); p = WT(2, 'pounding')
place(fade(rate(hb, 1.25)[: int((B_(3) - p + 0.6) * SR)], 0.05, 0.5), p - 0.05, 0.75)
# ---- THE RULE (12.1-17.3): the friend leans over, you grab his arm; a wave slaps the hull, a dry gust on "dries you out"
creak(WT(3, 'sailor'), 0.3, 0, 8.0, 1.2); place(band(pk('whoosh', 3, 0.4), 0, 3500), WT(3, 'never') - 0.08, 0.3)
splash(WT(3, 'sea'), 0.3, 2, 1); place(sl('wind', 1, 1.0, 1.6, 0.2, 0.6), WT(3, 'dries'), 0.4)
gull(WT(3, 'faster'), 0.2, 2, 2)
# ---- THE DARE (17.3-25.3): a thump of frustration, the cup scooping and dripping, a sip, gulps, a cheer on "It's sweet!"
sea(B_(4) - 0.2, B_(6) + 0.3, 0.55, 3, 20)
place(pk('impact', 3, 0.35), WT(4, 'enough'), 0.35)
place(sl('water', 6, 6.0, 1.0, 0.03, 0.3), WT(4, 'scoops'), 0.5); splash(WT(4, 'cup'), 0.3, 3, 2, 0.5)
place(band(sl('water', 8, 0.5, 0.9, 0.05, 0.3), 0, 3000), WT(4, 'brown'), 0.3)   # drips off the cup
gulp(WT(4, 'sips'), 0.45, 5)
# near-silence on "doesn't spit it out": only the sea bed
for j in range(3): gulp(WT(5, 'gulps') + j * 0.3, 0.5, 4, j)
place(fade(sl('cheer', 0, 0.3, 1.8, 0.05, 0.7)), WT(5, 'sweet') - 0.05, 0.55); splash(WT(5, 'sweet') + 0.1, 0.35, 0, 1, 0.8)
# ---- RESCUE (25.7-29.2): splashing and drinking; a fishing boat's diesel and bell, a big splash as you're hauled out
for j in range(3): splash(WT(6, 'drink') + j * 0.22, 0.3, 3, j, 0.5)
gulp(WT(6, 'fill'), 0.4, 6)
eng = WT(6, 'two') - 0.2
bedf('tractor', 3, eng, B_(7) + 0.4, 0.6, 30, 900, 5)   # the boat's diesel chugging closer
place(pk('bell', 0, 1.6), WT(6, 'boat'), 0.35); gull(WT(6, 'fishing'), 0.3, 3, 2)
place(band(pk('whoosh', 1, 0.6), 0, 3500), WT(6, 'pulls') - 0.1, 0.3); splash(WT(6, 'out') - 0.05, 0.55, 0, 2, 1.2)
place(fade(sl('cheer', 2, 1.0, 1.4, 0.1, 0.6)), WT(6, 'out') + 0.2, 0.3)
# ---- MYSTERY (29.2-32.75): the empty sea again, quieter: swell, wind, one far gull
sea(B_(7) - 0.2, B_(8) + 0.3, 0.6, 4, 30); wind(B_(7), B_(8) + 0.3, 0.45, 6, 20)
gull(WT(7, 'land'), 0.18, 1, 0); creak(WT(7, 'sea'), 0.2, 0, 14.0, 1.0)
# ---- YOU SEE (32.75-38.5): a whoosh up to the map; the Amazon's roar; a gushing pour on "pours"; waves far out
place(band(pk('whoosh', 0, 0.8), 0, 3500), WT(8, 'see') - 0.15, 0.4)
bedf('water', 1, WT(8, 'floating'), B_(9) + 0.3, 0.75, 40, 1500, 10)   # the big river rolling
bedf('forest', 0, WT(8, 'Amazon') - 0.2, WT(8, 'pours') + 0.6, 0.35, 0, 7000, 20)   # the jungle shore
place(band(pk('parrot', 4, 0.8), 400, 8000), WT(8, 'Amazon') + 0.3, 0.25)
place(band(sl('pour', 0, 5.0, 1.6, 0.05, 0.6), 0, 1800), WT(8, 'pours'), 0.5)
surf(WT(8, 'far') - 0.3, B_(9) + 0.3, 0.5, 2, 10)
# ---- FLOAT (38.5-43.4): the cross-section: an underwater bed, bubbles rising on "lighter", a slosh as the layer slides on top
bedf('underwater', 0, B_(9) - 0.2, B_(10) + 0.2, 0.6, 40, 2500, 15)
place(band(pk('bubbles', 3, 1.0), 0, 6000), WT(9, 'lighter'), 0.4)
place(band(sl('bubbles', 0, 2.0, 1.2, 0.1, 0.4), 0, 6000), WT(9, 'salt'), 0.25)
place(sl('water', 6, 9.0, 1.4, 0.1, 0.5), WT(9, 'rides'), 0.4); place(band(pk('whoosh', 3, 0.5), 0, 3500), WT(9, 'rides') - 0.05, 0.2)
# ---- ANALOGY (43.4-48.1): a cafe: a low room murmur, cream poured into coffee, a spoon clinks and stirs, a sip
bedf('tavern', 1, B_(10) - 0.2, B_(11) + 0.2, 0.4, 100, 3000, 5)
place(band(sl('pour', 2, 1.0, 1.4, 0.05, 0.5), 0, 2000), WT(10, 'poured'), 0.5)
clink(WT(10, 'mixes') - 0.15, 0.2); clink(WT(10, 'mixes') + 0.1, 0.16, 2450); clink(WT(10, 'in') + 0.05, 0.14, 2350)
gulp(WT(10, 'in') + 0.3, 0.3, 6)
# ---- HISTORY 1500 (48.1-53.4): the caravel: timbers creaking, rigging and sail flaps, a bucket hauled up, a cheer at "land"
sea(B_(11) - 0.2, B_(12) + 0.3, 0.6, 6, 10)
bedf('creak', 4, B_(11) - 0.2, B_(12) + 0.3, 0.5, 0, 5000, 12)
place(band(pk('rope', 0, 1.0), 0, 3500), WT(11, 'captain'), 0.35)
splash(WT(11, 'found'), 0.35, 3, 3, 0.6); place(sl('water', 8, 2.0, 0.8, 0.05, 0.3), WT(11, 'fresh'), 0.3)
place(band(pk('rope', 1, 1.0), 0, 3500), WT(11, 'followed'), 0.35); gull(WT(11, 'sea'), 0.25, 3, 3)
place(pk('bell', 0, 1.6, nth=1), WT(11, 'land'), 0.35); place(fade(sl('cheer', 0, 2.5, 1.5, 0.1, 0.6)), WT(11, 'land') + 0.05, 0.4)
# ---- PAYOFF (53.4-end): the river mouth: jungle birds and parrots, the river, palms; a taste and a splash on the last word
bedf('forest', 2, B_(12) - 0.2, D_ + 0.2, 0.55, 0, 6000, 10)
bedf('water', 1, B_(12) - 0.2, D_ + 0.2, 0.45, 40, 1500, 30)
bedf('palms', 1, B_(12) - 0.2, D_ + 0.2, 0.2, 0, 1800, 10)
place(band(pk('parrot', 4, 0.8, nth=1), 400, 8000), WT(12, 'river'), 0.3)
place(band(pk('parrot', 5, 0.8), 400, 8000), WT(12, 'Earth'), 0.25)
gulp(WT(12, 'tasting'), 0.35, 5, 1); splash(WT(12, 'ocean'), 0.4, 0, 3, 0.8)
# ---- mouth.json: per-frame voice level for each speaker that has a moving mouth (narrator only here: no speakers)
FPS = 30; nfr = int(D_ * FPS) + 2; v = pad(voice); spk = {}
for b_ in B:
    for w in b_['words']:
        sp = w.get('speaker') or 'narrator'
        if sp == 'narrator': continue
        arr = spk.setdefault(sp, np.zeros(nfr))
        for fr in range(int(w['s'] * FPS), min(nfr, int(w['e'] * FPS) + 1)):
            a0, a1 = int(fr / FPS * SR), int((fr + 1) / FPS * SR); arr[fr] = float(np.sqrt(np.mean(v[a0:a1] ** 2))) if a1 > a0 else 0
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
thr = 0.4 * np.abs(mix).max(); W = int(0.004 * SR); ab = np.abs(mix)
pk_ = np.lib.stride_tricks.sliding_window_view(np.pad(ab, (W, W), mode='edge'), 2 * W + 1).max(1)[:len(mix)]   # look 4 ms both ways
gl = np.minimum(1, thr / (pk_ + 1e-9)); gl = np.minimum(gl, np.convolve(gl, np.ones(W) / W, 'same')); mix *= gl
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
