"""Voice + score + recorded CC0 sound design for the exploding-soup Short. Same levels as the beet mix
(make-set-video skill): music 0.36 ducked 55% under the voice, effects x0.18 through a 0.15*tanh limit.
Only real recordings from assets/sfx; no synthesised noise.
Usage: python3 mixshira.py EP_DIR -> EP_DIR/audio.mix.wav"""
import sys, os, re, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=23)
# skip any recording that is noise-like (it would trip the stem static scan): spectral flatness > 0.3 above -55 dB
def _noisy(x, w=SR // 4):
    win = np.hanning(w); f = np.fft.rfftfreq(w, 1 / SR); band = (f >= 500) & (f <= 8000)
    for i in range(0, len(x) - w, w):
        X = np.abs(np.fft.rfft(x[i:i + w] * win)) ** 2; Bd = X[band] + 1e-20
        if 10 * np.log10(Bd.sum() / (win ** 2).sum() * 2 / w + 1e-20) > -55 and np.exp(np.mean(np.log(Bd))) / np.mean(Bd) > 0.3: return True
    return False
_files, _clean = lib.files, {}
def _clean_files(folder):
    if folder not in _clean: _clean[folder] = [f for f in _files(folder) if not _noisy(lib.load(f) * 0.05)]
    return _clean[folder]
lib.files = _clean_files
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def WT(bi, word, n=1):
    c = 0
    for w in B[bi]['words']:
        if w['w'].strip('.,!?:').lower() == word.lower():
            c += 1
            if c == n: return w['s']
    raise KeyError(word)
def rd(path):
    x, sr = sf.read(path, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x
voice = rd(f'{here}/voice.wav'); m = rd(f'{here}/music.wav'); N = max(len(voice), len(m)) + SR // 2
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
def place(clip, at, g=1.0):
    if clip is None or at is None: return
    clip = np.asarray(clip)
    if at < 0: clip = clip[int(-at * SR):]; at = 0
    if len(clip): _place(fx, clip, at, g)
def fade(x, a=0.3):
    if x is None: return None
    k = min(len(x) // 3, int(a * SR)); x = x.copy(); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); return x
def first(*folders, **kw):
    for f in folders:
        x = lib.get(f, **kw)
        if x is not None: return x
def bed(folder, a, b, g):
    x = lib.bed(folder, b - a) if b > a else None
    if x is not None: place(fade(x), a, g * 0.4)
def seg(folder, a, b, g):
    x = lib.segment(folder, b - a) if b > a else None
    if x is not None: place(fade(x, 0.15), a, g)
# shot cuts straight from the page (shot(WT(beat, 'word'[, n]) ...)
html = open(os.path.join(here, [f for f in os.listdir(here) if f.endswith('.html')][0])).read()   # the folder's only page
cuts = [WT(int(b), w, int(k or 1)) for b, w, k in re.findall(r"^shot\(WT\((\d), '(\w+)'(?:, (\d))?\)", html, re.M)]
D_ = tl['duration']
B_ = lambda i: B[i]['start']
def beep(f=2000, d=0.14, g=0.5):
    t = np.arange(int(d * SR)) / SR; x = np.sin(2 * np.pi * f * t) * g; k = int(0.01 * SR); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); return x
def hum(d, f=120, g=0.25):
    t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t)) * g
def bang(at, g=1.0):   # a tin bursting: a hard hit, a crash and a wet splash
    place(first('impact', maxlen=0.8), at, 0.9 * g); place(first('crash', maxlen=1.2), at + 0.02, 0.5 * g); place(first('splash', 'water', maxlen=0.9), at + 0.05, 0.6 * g)
T0b = WT(0, 'blew'); T5 = WT(5, 'off'); TB8 = WT(8, 'bursts') + 0.12; T9 = WT(9, "isn't")
# ---- night camp (hook): crickets, a far-off rumble of guns, the wick fizzing, the bang
bed('crickets', 0, B_(1), 0.6); place(first('thunder', maxlen=2.5), 0.2, 0.25); seg('fire', 0.4, T0b, 0.3); bang(T0b, 1.0)
place(first('scream', 'crowd', maxlen=0.8), T0b + 0.25, 0.3)
# ---- the beach: surf, gulls, wading water, distant guns, men shouting
bed('surf', B_(1), B_(2), 0.7); bed('gulls', B_(1), B_(2), 0.4); seg('water', B_(1) + 0.2, WT(1, 'soaked'), 0.4); place(first('thunder', maxlen=2.0), B_(1) + 0.8, 0.35)
place(first('crowd', maxlen=2.0), B_(1) + 1.5, 0.3); place(first('whistle', maxlen=1.0), B_(1) + 0.4, 0.3)
# ---- the tin on the dunes: surf further off, the pack, a metal clink
bed('surf', B_(2), B_(3), 0.45); bed('gulls', B_(2), B_(3), 0.3); place(first('metal', maxlen=0.4), WT(2, 'tin'), 0.5); place(first('cartoon', maxlen=0.5), WT(2, 'itself'), 0.3)
# ---- punch, light, heat: a stab, a strike and fizz, then bubbling
bed('birds', B_(3), B_(5), 0.45); place(first('metal', maxlen=0.3), WT(3, 'punch'), 0.6); place(first('metal', maxlen=0.3), WT(3, 'punch') + 0.25, 0.6)
seg('fire', WT(3, 'light'), WT(3, 'four'), 0.4); seg('bubbles', WT(3, 'four'), B_(4), 0.4); place(first('sizzle', maxlen=1.0), WT(3, 'piping'), 0.25)
# ---- the camp by day: chatter and laughs, a radio, birds
bed('crowd', B_(4), B_(5), 0.45); place(first('cheer', maxlen=1.5), WT(4, 'love'), 0.45); bed('farm', B_(4), B_(5), 0.3); place(first('radio', maxlen=2.0), WT(4, 'muddy'), 0.2); place(first('thunder', maxlen=2.0), WT(4, 'war'), 0.35)
# ---- that night: crickets, the bang, splatter, a groan
bed('crickets', B_(5), B_(6), 0.6); bang(T5, 1.1); place(first('scream', 'crowd', maxlen=0.8), T5 + 0.3, 0.35); place(first('cartoon', maxlen=0.5), WT(5, 'Tomato') + 0.4, 0.3)
# ---- all over France: two more bursts, laughter
bed('birds', B_(6), B_(8), 0.45); bang(WT(6, 'happening') + 0.15, 0.8); bang(WT(6, 'France') + 0.1, 0.8); place(first('cheer', 'crowd', maxlen=1.5), WT(6, 'nickname'), 0.5)
# ---- the cutaway: heater crackle, bubbling, steam whoosh out of the holes, creaking metal under pressure, the burst
seg('fire', WT(8, 'heater'), WT(8, 'boils'), 0.25); seg('bubbles', WT(8, 'boils'), TB8, 0.5); place(first('whoosh', maxlen=1.0), WT(8, 'holes'), 0.4)
seg('creak', WT(8, 'pressure'), TB8, 0.5); place(first('metal', maxlen=0.5), WT(8, 'builds'), 0.4); bang(TB8, 1.2)
# ---- the kitchen: the microwave hum and beeps, the pop
place(hum(T9 - B_(9) + 0.2), B_(9), 0.25); place(beep(), B_(9) + 0.05, 0.45); place(beep(), B_(9) + 0.25, 0.45)
for j in range(3): place(first('cartoon', maxlen=0.3), WT(9, 'fine', j + 1), 0.15)
place(first('impact', maxlen=0.5), T9, 0.6); place(first('splash', maxlen=0.6), T9 + 0.03, 0.4)
# ---- payoff on the beach: surf and gulls
bed('surf', B_(10), D_ + 0.4, 0.6); bed('gulls', B_(10), D_ + 0.4, 0.4); place(first('cheer', maxlen=1.5), WT(10, 'Follow'), 0.35)
# ---- whooshes on the cuts that whip (every shot except each third)
for i, at in enumerate(cuts):
    if (i + 1) % 3 == 2: continue
    x = lib.get('whoosh', maxlen=1.0)
    if x is not None: place(x * 0.45, at - 0.18, 0.55)
# ---- level and mix
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
venv = lp(np.abs(pad(voice)), 2400); duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
sfx = 0.24 * np.tanh(fx[:N] * 0.15 / 0.24)   # george 29 Nov: effects a little louder (was 0.09/0.15)
mix = pad(voice) + pad(m) * 0.042 * duck + sfx
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's', len(cuts) + 1, 'shots')
