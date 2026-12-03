"""Voice + score + recorded CC0 sound design for dark story 007, The Courthouse. Same levels as the beet mix
(make-set-video skill): music 0.36 ducked 55% under the voice, effects x0.18 through a 0.15*tanh limit.
Only real recordings from assets/sfx; no synthesised noise.
Usage: python3 mixshira.py EP_DIR -> EP_DIR/audio.mix.wav"""
import sys, os, re, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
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
# folders this episode asked for in sfx-keywords.txt, with stand-ins from the library while a fetch is pending
FALL = {'office': ['hospital'], 'court': ['office', 'hospital'], 'door': ['creak'], 'steps': ['footsteps_hard'], 'cuffs': ['metal'], 'cell': ['metal'],
        'cardoor': ['impact'], 'typing': ['projector'], 'paper': ['sheets'], 'alarm': ['clock']}
def _alt(folder): return [folder] + [f for f in FALL.get(folder, []) if not os.path.isdir(f'{REPO}/assets/sfx/{folder}')]
_get, _bed, _seg = lib.get, lib.bed, lib.segment
def _try(fn, folder, *a, **kw):
    for f in _alt(folder):
        x = fn(f, *a, **kw) if os.path.isdir(f'{REPO}/assets/sfx/{f}') else None
        if x is not None: return x
lib.get = lambda folder, *a, **kw: _try(_get, folder, *a, **kw); lib.bed = lambda folder, *a, **kw: _try(_bed, folder, *a, **kw); lib.segment = lambda folder, *a, **kw: _try(_seg, folder, *a, **kw)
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
cuts = [WT(int(b), w, int(k or 1)) for b, w, k in re.findall(r"^shot\(WT\((\d+), ['\"]([\w']+)['\"](?:, (\d))?\)", html, re.M)] + [B[int(b)]['start'] for b in re.findall(r"^shot\(BS\((\d+)\)", html, re.M)]
cuts = sorted(cuts)
D_ = tl['duration']
B_ = lambda i: B[i]['start']
# ---- beds: a small Iowa town at night (crickets, a distant dog and freight train), the hall's hum, office, jail, courtroom
night = [(0, B_(1)), (B_(2) + 0.0, B_(3)), (B_(4), B_(9))]
day = [(B_(1), B_(1) + 2.3), (B_(10), B_(10) + 2.0), (B_(11), B_(12)), (B_(14), D_ + 0.4)]
for a, b in night: bed('crickets', a, b, 0.75); bed('wind', a, b, 0.2)
for a, b in day: bed('birds', a, b, 0.45); bed('street', a, b, 0.35)
bed('office', B_(1) + 2.3, B_(2), 0.5); bed('office', B_(3), B_(4), 0.5); bed('office', WT(10, 'The', 2), WT(10, 'county'), 0.5); bed('office', WT(10, 'Court'), WT(10, 'men', 2), 0.5)
bed('court', B_(12), B_(14), 0.5); bed('office', B_(9), B_(10), 0.35)
# the bustle on screen: a murmuring gallery, neighbours on the pavement during the arrest, traffic going by
bed('crowd', B_(12), B_(14), 0.3); bed('crowd', B_(6) + 1.0, B_(9), 0.16)
for k in range(1, 7):   # the night car (court.html: x = wrap(9 t, -95, 95)) passes the square every 190/9 s
    at = k * 190 / 9 - 1.5
    if B_(4) < at < B_(9): place(first('car', maxlen=3.0), at, 0.18)
place(first('dog', maxlen=2.0), B_(4) + 1.0, 0.25); place(first('train', maxlen=5.0), B_(5) + 1.0, 0.22); place(first('dog', maxlen=2.0), B_(7) + 2.0, 0.2)
place(first('bell', maxlen=3.0), B_(4) + 0.2, 0.3)   # the clock tower strikes
# ---- hook: light bars, a siren whoop, cuffs
place(first('siren', maxlen=1.2), 0.1, 0.4); place(first('radio', maxlen=2.0), 0.9, 0.35); place(first('cuffs', maxlen=0.6), WT(0, 'arrested') - 0.1, 0.55)
# ---- the job: phone, footsteps, the bag, typing, the signature
place(first('door', maxlen=1.0), WT(1, 'So') + 0.4, 0.35); seg('footsteps_hard', WT(1, 'So') + 0.6, WT(1, 'So') + 2.4, 0.35)
place(first('cuffs', maxlen=0.6), WT(2, 'Their') + 0.3, 0.3); seg('typing', WT(2, 'then'), B_(3), 0.45); place(first('paper', maxlen=1.0), B_(3) + 0.2, 0.5)
# ---- night: the car, doors, steps up, the door swings
seg('car', B_(4), WT(4, 'Dallas'), 0.5); place(first('cardoor', maxlen=0.7), WT(4, 'Dallas') - 0.3, 0.45); place(first('cardoor', maxlen=0.7), WT(4, 'Dallas') + 0.1, 0.4)
seg('footsteps_hard', WT(4, 'Dallas'), WT(4, 'The', 3), 0.4); place(first('door', maxlen=1.5), WT(4, 'The', 3) + 0.4, 0.55)
# ---- the alarm: door shut, the board, the alarm rings on; waiting
place(first('door', maxlen=1.0), WT(5, 'So') + 0.2, 0.5); place(first('cuffs', maxlen=0.4), WT(5, 'pop'), 0.3)
seg('alarm', WT(5, 'alarm', 2), B_(6) + 1.6, 0.55)
# ---- deputies: cars arrive, doors, radio, footsteps, phone
seg('car', B_(6), B_(6) + 2.2, 0.55); place(first('siren', maxlen=1.0), B_(6) + 0.2, 0.45); place(first('cardoor', maxlen=0.7), B_(6) + 1.9, 0.5); place(first('cardoor', maxlen=0.7), B_(6) + 2.2, 0.45)
place(first('radio', maxlen=2.5), WT(6, 'The') + 0.8, 0.35); place(first('paper', maxlen=0.8), WT(6, 'read'), 0.45); place(first('radio', maxlen=2.0), WT(6, 'call') + 0.5, 0.3)
# ---- the sheriff: his car, a door slam, boots
seg('car', B_(7), B_(7) + 1.6, 0.55); place(first('siren', maxlen=1.0), B_(7) + 0.1, 0.5); place(first('cardoor', maxlen=0.8), WT(7, 'Chad') - 0.4, 0.6)
place(first('paper', maxlen=0.7), WT(7, "doesn't") + 0.3, 0.4); place(first('radio', maxlen=2.0), WT(7, 'This') + 0.5, 0.3)
# ---- arrested: cuffs, the kit, the cruiser door
place(first('cuffs', maxlen=0.7), WT(8, 'arrested'), 0.6); place(first('cuffs', maxlen=0.7), WT(8, 'arrested') + 0.6, 0.5); place(first('impact', maxlen=0.4), WT(8, 'Plus') + 0.3, 0.4)
place(first('cardoor', maxlen=0.8), WT(8, 'The', 2) + 1.0, 0.6)
# ---- jail: the cell door, keys, a clock, release
place(first('cell', maxlen=1.5), B_(9) + 0.1, 0.6); seg('clock', B_(9) + 1.0, WT(9, 'company'), 0.3); place(first('cuffs', maxlen=0.7), WT(9, 'company') - 0.2, 0.45); place(first('cell', maxlen=1.2), WT(9, 'company') + 0.2, 0.5)
# ---- the gap and the papers
place(first('paper', maxlen=0.8), WT(11, 'But') + 0.2, 0.5); place(first('paper', maxlen=0.8), WT(11, 'men') + 0.2, 0.45)
# ---- lawsuit: papers, the settlement, a gavel
place(first('paper', maxlen=1.0), B_(12) + 0.3, 0.45); seg('typing', WT(12, 'case'), B_(13), 0.35); place(first('paper', maxlen=0.8), WT(13, 'Six') + 0.3, 0.5)
place(first('crowd', 'court', maxlen=1.5), WT(13, 'no') - 0.4, 0.35)
# ---- dusk: the door, a bell
place(first('door', maxlen=1.2), WT(14, 'owns') + 0.2, 0.45); place(first('bell', maxlen=3.0), WT(14, 'Follow') - 0.3, 0.3)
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
