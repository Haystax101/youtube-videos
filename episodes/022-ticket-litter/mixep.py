"""Voice + score + recorded CC0 sound design for the littering-ticket clip. Same levels as the beet mix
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
voice = rd(f'{here}/voice.wav'); m = rd(f'{here}/music.wav'); N = max(len(voice), len(m), int((tl['duration'] + 1.8) * SR))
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
W = [w for b in B for w in b['words']]
def WW(word, n=1):
    c = 0
    for w in W:
        if w['w'].strip('.,!?:').lower() == word.lower():
            c += 1
            if c == n: return w['s']
    raise KeyError(word)
D_ = tl['duration'] + 1.8
# ---- a living main street under everything: traffic, birds, people, the cruiser idling
bed('street', 0, D_, 0.9); bed('birds', 0, D_, 0.5); bed('crowd', 0, D_, 0.25); bed('car', 0, D_, 0.35)
place(first('radio', maxlen=1.6), 0.3, 0.3); place(first('radio', maxlen=1.2), WW('so') + 0.6, 0.25)
# ---- the crumple and the throw
place(first('paper', maxlen=0.9), 0.4, 0.55); place(first('paper', maxlen=0.6), WW('ticket') - 0.1, 0.45)
place(first('whoosh', maxlen=0.6), WW('window') - 0.25, 0.5)
place(first('cartoon', 'impact', maxlen=0.4), WW('right') - 0.05, 0.4)   # the ball lands
# ---- unimpressed officer, pen on the pad, the page tearing off
seg('paper', WW('so') + 0.2, WW('for') - 0.2, 0.35); place(first('paper', maxlen=0.6), WW('for') - 0.15, 0.55)
place(first('cartoon', maxlen=0.6), WW('littering') + 0.3, 0.4); place(first('cash', maxlen=0.8), WW('littering') + 0.5, 0.35)
CUTS = [WW('out') - 0.05, WW('right') - 0.05, WW('so') - 0.15, WW('for') - 0.1]
# ---- whooshes on the cuts
for at in CUTS:
    x = lib.get('whoosh', maxlen=1.0)
    if x is not None: place(x * 0.45, at - 0.18, 0.4)
# ---- level and mix
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
venv = lp(np.abs(pad(voice)), 2400); duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
sfx = 0.24 * np.tanh(fx[:N] * 0.15 / 0.24)   # george 29 Nov: effects a little louder (was 0.09/0.15)
mix = pad(voice) + pad(m) * 0.042 * duck + sfx
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's', len(CUTS) + 1, 'shots')
