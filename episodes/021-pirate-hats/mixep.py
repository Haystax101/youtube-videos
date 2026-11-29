"""Voice + score + recorded CC0 sound design for the pirate hat-thief Short. Same levels as the beet mix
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
# ---- the sea under everything (calm by day, rougher in the storm), gulls by day, creaking timbers on deck
B_ = lambda i: B[i]['start']
bed('surf', 0, B_(2), 0.5); bed('gulls', 0.2, B_(2), 0.35); bed('creak', 0, B_(2), 0.35)
bed('sea', B_(2), B_(3), 0.4); bed('tavern', B_(2), B_(3), 0.55); bed('creak', B_(2), B_(3), 0.3)
bed('surf', B_(3), B_(8), 0.45); bed('gulls', B_(3), B_(4), 0.5); bed('creak', B_(3), B_(8), 0.3); bed('gulls', B_(5), B_(8), 0.3)
bed('rain', B_(8), B_(9), 0.7); bed('wind', B_(8), B_(9), 0.5); bed('surf', B_(8), D_ + 0.4, 0.6); bed('gulls', B_(9), D_ + 0.4, 0.35)
# ---- life on board (george 29 Nov): parrots, the ship's bell, rigging and rope, louder gulls by day
place(first('bell', maxlen=2.5), B_(1) + 0.3, 0.35); place(first('parrot', maxlen=1.2), WT(1, 'Captain') + 0.4, 0.4)
seg('rope', B_(1) + 1.5, B_(1) + 4.5, 0.25); place(first('parrot', maxlen=1.0), WT(1, 'Blackbeard') + 0.9, 0.35)
place(first('bell', maxlen=2.5), B_(3) + 0.15, 0.4); place(first('parrot', maxlen=1.0), WT(3, 'hats') + 0.5, 0.35)
place(first('parrot', maxlen=1.0), WT(4, 'attack') - 0.6, 0.35); seg('rope', B_(4), B_(4) + 2.0, 0.3)
place(first('parrot', maxlen=1.0), B_(5) + 0.4, 0.3); bed('gulls', B_(5), B_(7), 0.55); seg('rope', B_(6), B_(6) + 2.5, 0.25)
place(first('bell', maxlen=2.5), B_(7) + 0.1, 0.35); place(first('parrot', maxlen=1.0), WT(7, 'hunting') + 0.3, 0.35)
place(first('bell', maxlen=3.0), WT(8, 'The') + 0.3, 0.25)
# ---- hook: the raid
place(first('sword', 'metal', maxlen=0.6), 0.25, 0.5); place(first('cheer', 'crowd', maxlen=1.6), 0.5, 0.4); place(first('whoosh', maxlen=0.6), WT(0, 'steal') - 0.2, 0.5)
# ---- 1717: the crew cheer, cutlasses up
place(first('cheer', 'crowd', maxlen=2.0), WT(1, 'most'), 0.5); place(first('sword', 'metal', maxlen=0.5), WT(1, 'feared'), 0.45); place(first('sword', 'metal', maxlen=0.5), WT(1, 'Blackbeard') - 0.2, 0.45)
# ---- the party: laughter, mugs, hats into the sea
place(first('crowd', maxlen=2.5), WT(2, 'roaring'), 0.35)
for i, d in enumerate([0.55, 0.85, 1.15]): place(first('whoosh', maxlen=0.5), WT(2, 'throws') + i * 0.25, 0.3); place(first('splash', 'water', maxlen=0.7), WT(2, 'throws') + d + i * 0.25, 0.45)
# ---- morning: a groan
place(first('cartoon', maxlen=0.5), WT(3, 'hats'), 0.25)
# ---- the raid: the hulls bump, boots on deck, steel, a hat snatched
place(first('impact', maxlen=0.6), WT(4, 'attack'), 0.55); place(first('cheer', 'crowd', maxlen=1.8), WT(4, 'swarm'), 0.55); seg('footsteps_hard', WT(4, 'swarm'), WT(4, 'take'), 0.35)
place(first('sword', 'metal', maxlen=0.5), WT(4, 'swarm') + 0.4, 0.45); place(first('whoosh', maxlen=0.4), WT(4, 'take'), 0.45); place(first('cartoon', maxlen=0.5), WT(4, 'hats'), 0.3)
# ---- the passenger's pen, the vote
place(first('paper', maxlen=1.0), WT(5, 'wrote'), 0.45); place(first('crowd', maxlen=1.5), WT(6, 'votes'), 0.45)
# ---- the pardon (a scroll unrolls), the hunt (a spyglass)
place(first('paper', maxlen=0.8), WT(7, 'pardon') - 0.1, 0.45); place(first('click', 'metal', maxlen=0.3), WT(7, 'hunting'), 0.3)
# ---- the reef: thunder, the crash of timber
place(first('thunder', maxlen=3.0), B_(8) + 0.1, 0.6); place(first('crash', 'impact', maxlen=1.5), WT(8, 'hits'), 0.7); place(first('impact', maxlen=0.8), WT(8, 'hits') + 0.05, 0.5)
place(first('thunder', maxlen=2.5), WT(8, 'The') + 1.4, 0.35); place(first('splash', 'water', maxlen=0.6), WT(8, 'The') - 0.2, 0.3)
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
