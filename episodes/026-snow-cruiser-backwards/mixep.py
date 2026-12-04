"""Voice + score + recorded CC0 sound design for the Snow Cruiser Short, at the template levels (023 borrowed-ammo):
effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music 0.042 ducked 55 % under the voice.
Only real recordings from assets/sfx (release sfx-v1); no synthesised noise. Ambient life under every place: polar wind
(low and band-limited, so it never reads as static), creaking ice and far seabirds in Antarctica; a 1939 crowd in the
Chicago yard; birds and a stream in Ohio; sea, gulls and a ship's engine hum at the unloading; a muffled suburban street
in the analogy; a bulldozer in 1958; a deep ice crack, rumble and sea swell at the payoff. Spot effects sit on the words.
Recordings are picked by file index (assets/sfx/<folder>, sorted) and the loudest moment of a long file is used for hits.
Also writes EP/mouth.json (per-frame voice level per speaker) that the page reads to move the crew member's mouth.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, EP_DIR/mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=26)
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def WT(bi, word, n=1, end=False):
    c = 0
    for w in B[bi]['words']:
        if w['w'].strip('.,!?:;').lower() == word.lower():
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
CUE = 1.45  # all cue gains: puts the voice about 8.5-9 LU over music + effects (george's balance)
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
def band(x, lo=0, hi=SR / 2):   # brick-wall-ish FFT band limit with soft edges (keeps wind and street beds out of the hiss band)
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
    i = picks[nth] * w; s = i
    while s > max(0, i - SR) and e[s] > 0.25 * e[i]: s -= w // 4
    s = max(0, s - int(pre * SR)); return fade(x[s:s + int(dur * SR)], 0.005, min(0.3, dur / 3))
def bedf(folder, which, a, b, g, lo=0, hi=SR / 2, start=0.0, xf=0.6):   # an ambience bed from one recording, beds x0.4
    if b <= a: return
    x = sl(folder, which, start, b - a, xf, xf); x = band(x, lo, hi) if (lo or hi < SR / 2) else x
    place(x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.25, a, g * 0.4)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (CTA none: 0.3 s after the payoff word)
B_ = lambda i: B[i]['start']
def wind(a, b, g, which=5, start=0): bedf('wind', which, a, b, g, 60, 900, start, 0.8)   # low, band-limited polar wind
def engine(at, dur, g, which=2, start=4.0): place(sl('car', which, start, dur, 0.15, 0.4), at, g)
# ---- HOOK (0-4.8): the cruiser in Antarctic snow, the engine revving, tyres whining and churning; polar wind
wind(0, B_(1) + 0.4, 0.7, 5, 3)
engine(0.0, B_(1), 0.75, 2, 2); place(band(sl('tyre', 3, 20, B_(1) - 0.3, 0.2, 0.4), 0, 4000), 0.3, 0.55)
place(band(sl('tyre', 4, 5, 2.2, 0.2, 0.5), 0, 4000), WT(0, 'Antarctica'), 0.45)
place(pk('ice', 4, 1.2), WT(0, 'snow') + 0.05, 0.35)
# ---- 1939 CHICAGO (4.8-11.7): a factory-yard crowd, a cheer for the Snow Cruiser, flash bulbs, the plane's prop
bedf('crowd', 1, B_(1) - 0.2, B_(2) + 0.3, 0.75, 0, 6000, 10)
place(fade(sl('cheer', 1, 0.5, 2.6, 0.3, 1.0)), WT(1, 'Snow') + 0.2, 0.45)
for w in ('Poulter', 'monster'): place(pk('camera', 0, 0.5), WT(1, w), 0.4)
place(pk('metal', 4, 0.6), WT(1, 'built'), 0.3)   # a clank in the factory yard
place(sl('tractor', 0, 2, 1.4, 0.3, 0.6), WT(1, 'plane'), 0.3)   # a small engine putter for the plane on the roof
# ---- OHIO (11.7-16.2): birdsong and a stream; the steering clunks, it rolls off the bridge, splash and crunch
bedf('birds', 4, B_(2) - 0.2, B_(3) + 0.2, 0.7, 0, 9000); bedf('water', 3, B_(2), B_(3) + 0.2, 0.55, 0, 3500)
engine(B_(2), WT(2, 'failed') + 0.3 - B_(2), 0.5, 5, 10)
place(pk('metal', 5, 0.8), WT(2, 'failed'), 0.55); place(band(sl('tyre', 1, 2, 1.0, 0.05, 0.3), 0, 2500), WT(2, 'steering'), 0.3)
place(pk('creak', 3, 1.0), WT(2, 'rolled'), 0.5); place(pk('crash', 1, 1.6), WT(2, 'bridge') + 0.1, 0.7)
place(pk('splash', 1, 1.6), WT(2, 'stream'), 0.8); place(pk('crash', 5, 1.4), WT(2, 'stream') + 0.05, 0.6)
# ---- ANTARCTICA 1940, the unloading (16.2-21.0): sea swell, gulls, the ship's engine hum, timber creaks; the ramp smashes
bedf('sea', 4, B_(3) - 0.2, B_(4) + 0.5, 0.6, 0, 6000, 5); bedf('gulls', 4, B_(3), B_(4) + 0.3, 0.45, 0, 9000, 20)
bedf('tractor', 6, B_(3), B_(4), 0.35, 40, 700, 30)   # the ship's engine hum, low
place(sl('creak', 4, 6, WT(3, 'smashed') - B_(3), 0.3, 0.2), B_(3), 0.45)
sm = WT(3, 'smashed'); place(pk('crash', 0, 2.0), sm, 0.8); place(pk('creak', 2, 0.6), sm + 0.03, 0.6); place(pk('fall', 3, 0.9), sm + 0.12, 0.9)
place(pk('impact', 7, 1.2), WT(3, 'ramp'), 0.6)
wind(B_(4) - 0.3, B_(6), 0.65, 0, 20)
# ---- THROTTLE (21.0-25.6): a big engine revs, tyres whine and churn, it sinks with a crunch
th = WT(4, 'throttle'); engine(th - 0.2, B_(5) + 0.6 - th, 0.85, 2, 8)
place(band(sl('tyre', 3, 40, WT(4, 'sank') + 0.6 - WT(4, 'spun'), 0.2, 0.4), 0, 4000), WT(4, 'spun'), 0.65)
place(band(sl('tyre', 4, 12, 1.6, 0.1, 0.5), 0, 4000), WT(4, 'tyres'), 0.4)
place(pk('fall', 0, 1.6), WT(4, 'sank'), 0.75); place(pk('ice', 1, 1.2), WT(4, 'sank') + 0.25, 0.35)
bedf('gulls', 4, B_(4), B_(7), 0.2, 0, 9000, 50)   # distant seabirds stay under the ice scenes
# ---- CHAINS (25.6-30.4): chain rattles and clanks, spanners on bolts, one more rev that dies; silence on "nothing worked"
place(sl('metal', 1, 0, 2.0, 0.05, 0.4), B_(5) + 0.1, 0.55); place(pk('metal', 4, 0.6), WT(5, 'Spare') + 0.3, 0.55)
place(sl('metal', 6, 1, 1.4, 0.05, 0.4), WT(5, 'chains'), 0.6); place(pk('metal', 5, 0.7), WT(5, 'chains') + 0.5, 0.45)
engine(WT(5, 'chains') + 0.4, WT(5, 'nothing') - WT(5, 'chains') - 0.2, 0.6, 2, 15)
place(pk('impact', 3, 0.6), WT(5, 'nothing'), 0.55)
place(pk('ice', 2, 0.8), WT(5, 'snow', 2), 0.25)
# ---- MYSTERY (30.4-33.8): a hush, only the wind, an ice creak and a far bird
wind(B_(6), B_(8) + 0.4, 0.55, 5, 30); place(sl('ice', 6, 30, 3.0, 0.5, 0.8), B_(6) + 0.2, 0.3)
place(pk('gulls', 0, 1.2), WT(6, 'bus'), 0.2)
# ---- YOU SEE (33.8-40.2): a rubber squeak on the smooth tyres, a slither on "grip"
place(band(pk('tyre', 1, 0.8), 0, 6000), WT(7, 'smooth'), 0.4); place(pk('ice', 2, 0.8), WT(7, 'clog'), 0.25)
place(pk('whoosh', 2, 0.9), WT(7, 'grip') - 0.15, 0.35)
# ---- REVERSE (40.2-45.1): the shout, a gear clunk, the engine roars, the wheels crunch and bite, the crew cheers
wind(B_(8) + 0.4, B_(9), 0.45, 0, 40); place(band(sl('ice', 6, 10, 1.6, 0.3, 0.5), 0, 4000), B_(8) - 0.1, 0.35)
place(pk('metal', 4, 0.6), WT(8, 'backwards', end=True) + 0.1, 0.65); engine(WT(8, 'And'), B_(9) - WT(8, 'And'), 0.75, 2, 20)
place(pk('ice', 4, 1.2), WT(8, 'bit'), 0.6); place(pk('fall', 4, 0.9), WT(8, 'bit') + 0.05, 0.6)
place(fade(sl('cheer', 3, 1, 2.0, 0.2, 0.8)), WT(8, 'bit') + 0.4, 0.4)
# ---- ANALOGY (45.1-49.8): a muffled snowy suburban street, a car horn, a slip whoosh and a comic thud, steps backwards
bedf('street', 7, B_(9) - 0.1, B_(10) + 0.2, 0.5, 0, 1200, 12)
place(band(pk('car', 0, 1.0), 0, 3000), B_(9) + 0.3, 0.3)
place(band(pk('whoosh', 2, 0.8), 0, 2500), WT(9, 'slipping'), 0.6); place(pk('cartoon', 0, 0.9), WT(9, 'icy'), 0.4); place(pk('fall', 6, 0.7), WT(9, 'hill') + 0.1, 0.8)
for i in range(4): place(pk('steps', i, 0.4), WT(9, 'walking') + 0.1 + i * 0.32, 0.4)
# ---- THE TRIP (49.8-55.3): the engine drones, tyres crunch steadily in reverse, wind and far seabirds
wind(B_(10) - 0.2, B_(12) + 0.3, 0.55, 6, 10)
engine(B_(10), B_(11) - B_(10) + 0.4, 0.55, 5, 30); place(band(sl('tyre', 3, 60, B_(11) - B_(10), 0.3, 0.5), 0, 3500), B_(10), 0.35)
place(pk('gulls', 0, 1.2, nth=1), WT(10, 'ninety'), 0.25); place(pk('ice', 1, 1.0), WT(10, 'reverse'), 0.3)
# ---- FOUND (55.3-61.6): far war rumbles; 1958, a bulldozer churns and digs it out, shovels in the snow
wr = WT(11, 'war'); place(pk('thunder', 7, 2.2), wr, 0.5); place(pk('thunder', 5, 2.0), wr + 1.2, 0.35)
dz = WT(11, 'In'); bedf('tractor', 3, dz, B_(12) + 0.5, 0.75, 30, 3000, 5)
place(pk('metal', 5, 0.7), WT(11, 'dug'), 0.4); place(pk('ice', 1, 1.0), WT(11, 'dug') + 0.3, 0.3)
for i in range(3): place(band(pk('footsteps_forest', 0, 0.35, nth=i), 0, 3000), WT(11, 'twenty') + i * 0.45, 0.35)
# ---- PAYOFF (61.6-68.2): ice creaks, a huge deep crack and rumble as the shelf breaks off, the sea swells
pay = B_(12); bk = WT(12, 'broke')
wind(pay - 0.3, D_ + 0.2, 0.5, 8, 5)
place(band(sl('ice', 6, 50, bk - pay, 0.3, 0.1), 0, 4000), pay, 0.4); place(band(pk('ice', 2, 0.8), 0, 4000), pay + 0.6, 0.35)
place(pk('ice', 4, 1.6), bk - 0.05, 0.8); place(pk('crash', 5, 2.0), bk, 0.6); place(pk('thunder', 0, 4.0), bk + 0.1, 0.85)
place(pk('impact', 1, 2.5), bk + 0.05, 0.55)
place(pk('splash', 1, 1.8), WT(12, 'sea') - 0.1, 0.6)
bedf('sea', 8, WT(12, 'sea'), D_ + 0.2, 0.7, 0, 5000, 10); bedf('gulls', 4, WT(12, 'sea'), D_ + 0.2, 0.25, 0, 9000, 70)
place(pk('thunder', 1, 3.0), WT(12, 'nobody'), 0.35)
# ---- mouth.json: per-frame voice level for each speaker that has a moving mouth (crew)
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
end = int(D_ * SR); k = int(0.12 * SR); mix[end - k:end] *= np.linspace(1, 0, k); mix[end:] = 0   # the video ends 0.3 s after the payoff word
# a zero-latency peak limiter (about 8 dB on the few transient peaks, mostly voice plosives and hits) so loudnorm reaches -14 LUFS under -1.5 dBTP
thr = 0.4 * np.abs(mix).max(); W = int(0.004 * SR); ab = np.abs(mix)
pk_ = np.lib.stride_tricks.sliding_window_view(np.pad(ab, (W, W), mode='edge'), 2 * W + 1).max(1)[:len(mix)]   # look 4 ms both ways
gl = np.minimum(1, thr / (pk_ + 1e-9)); gl = np.minimum(gl, np.convolve(gl, np.ones(W) / W, 'same')); mix *= gl
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
