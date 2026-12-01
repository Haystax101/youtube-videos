"""Voice + score + recorded CC0 sound design for the Gila monster Short. Same levels as the beet mix
(make-set-video skill): music 0.36 ducked 55% under the voice, effects x0.18 through a 0.15*tanh limit.
Only real recordings from assets/sfx; no synthesised noise.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav"""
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
cuts = [WT(int(b), w, int(k or 1)) for b, w, k in re.findall(r"^shot\(WT\((\d+), '([\w']+?)'(?:, (\d))?\)", html, re.M)]
D_ = tl['duration']
B_ = lambda i: B[i]['start']
def beep(f=2000, d=0.14, g=0.5):
    t = np.arange(int(d * SR)) / SR; x = np.sin(2 * np.pi * f * t) * g; k = int(0.01 * SR); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); return x
def hum(d, f=120, g=0.25):
    t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t)) * g
def bang(at, g=1.0):   # a tin bursting: a hard hit, a crash and a wet splash
    place(first('impact', maxlen=0.8), at, 0.9 * g); place(first('crash', maxlen=1.2), at + 0.02, 0.5 * g); place(first('splash', 'water', maxlen=0.9), at + 0.05, 0.6 * g)
# ---- hook: desert breeze and birds, a hiss and a drip; then the cafe chatter and a gasp
bed('birds', 0, (WT(0, 'biggest') - 0.15), 0.4); place(first('cartoon', maxlen=0.5), WT(0, 'venom'), 0.25); place(beep(1800, 0.05, 0.3), WT(0, 'monster') + 0.2, 0.3)
bed('street', (WT(0, 'biggest') - 0.15), B_(1), 0.5); bed('crowd', (WT(0, 'biggest') - 0.15), B_(1), 0.35); place(first('scream', 'crowd', maxlen=0.6), WT(0, 'jabs'), 0.2)
# ---- Arizona: birds, a little wind in the brush, claws on gravel, a tumbleweed
bed('birds', B_(1), WT(2, 'underground'), 0.5); bed('forest', B_(1), WT(2, 'underground'), 0.25)
seg('footsteps_forest', B_(1) + 0.1, WT(1, 'And'), 0.25); place(first('whoosh', maxlen=1.0), WT(1, 'And') + 0.3, 0.3)
place(first('gulp', maxlen=0.8), WT(2, 'big') + 0.1, 0.7); place(first('cartoon', maxlen=0.4), WT(2, 'year'), 0.25); seg('footsteps_forest', WT(2, 'then'), WT(2, 'underground'), 0.25)
# ---- the burrow: crickets at night, a soft snore of the stomach
bed('crickets', WT(2, 'underground'), B_(3), 0.55); place(first('stomach', maxlen=1.2), WT(2, 'months'), 0.3)
# ---- the lab, 1992: lab hum, glass clinks, the city outside, typing
bed('lab', B_(3), WT(5, 'He'), 0.5); bed('street', B_(3), WT(5, 'He'), 0.2); place(first('metal', maxlen=0.3), WT(3, 'testing'), 0.35); place(first('typing', maxlen=1.2), WT(4, 'molecule') - 0.6, 0.3)
place(first('bubbles', maxlen=1.2), WT(3, 'John'), 0.3); place(beep(1500, 0.08, 0.3), WT(4, 'strikingly'), 0.3); place(beep(2000, 0.08, 0.3), WT(4, 'strikingly') + 0.12, 0.3)
# ---- the office: clock ticking, paper, the stamp; then Eng's own stamp
bed('office', WT(5, 'He'), B_(6), 0.45); seg('clock', WT(5, 'He'), WT(5, 'So'), 0.3); seg('footsteps_hard', WT(5, 'He') + 0.1, WT(5, 'patent'), 0.35); place(first('paper', maxlen=0.6), WT(5, 'patent'), 0.4)
place(first('impact', maxlen=0.4), WT(5, 'thanks') + 0.05, 0.6); place(first('paper', maxlen=0.6), WT(5, 'So'), 0.35); place(first('impact', maxlen=0.4), WT(5, 'himself') + 0.05, 0.6)
# ---- the pharmacy, 2005: shop murmur, the till, the stock-room door, a crowd
bed('crowd', B_(6), B_(7), 0.35); place(first('cash', maxlen=1.0), WT(6, 'diabetes'), 0.4); place(first('creak', maxlen=1.0), WT(6, 'door') - 0.2, 0.45); place(first('cheer', maxlen=1.2), WT(6, 'Ozempic'), 0.35)
# ---- the question: back in the desert, wind and a bird call
bed('birds', B_(7), B_(8), 0.45); bed('forest', B_(7), B_(8), 0.25)
# ---- the diagram: a gulp of food, a stomach rumble, pops as messengers set off, squirts, a chomp, a clang
place(first('gulp', maxlen=0.8), WT(8, 'eat') + 0.3, 0.55); place(first('stomach', maxlen=1.0), WT(8, 'gut'), 0.35)
for k in range(2): place(first('cartoon', maxlen=0.3), WT(8, 'sends') + k * 0.6, 0.3)
place(first('splash', 'water', maxlen=0.6), WT(8, 'insulin'), 0.4); place(beep(2400, 0.1, 0.3), WT(8, "you're"), 0.35)
place(first('crash', maxlen=0.6), WT(8, 'destroys') + 0.1, 0.5); place(first('paper', maxlen=0.6), WT(8, 'destroys') + 0.25, 0.5)
place(first('metal', maxlen=0.5), WT(8, 'hours') - 0.15, 0.6); place(first('cheer', maxlen=1.2), WT(8, 'hours') + 0.3, 0.3)
# ---- the phone: a message chime, a delete whoosh, then chime after chime
place(beep(1320, 0.08, 0.4), WT(9, 'text'), 0.45); place(beep(1760, 0.1, 0.4), WT(9, 'text') + 0.09, 0.45); place(first('whoosh', maxlen=0.6), WT(9, 'deletes'), 0.4)
t0 = WT(9, 'while')
for k in range(7): place(beep(1320, 0.06, 0.4), t0 + k * 0.32, 0.35); place(beep(1760, 0.08, 0.4), t0 + k * 0.32 + 0.07, 0.35)
# ---- payoff: the cafe (cutlery, chatter), then the desert again
bed('street', B_(10), WT(10, 'thanks'), 0.45); bed('crowd', B_(10), WT(10, 'thanks'), 0.4); place(first('metal', maxlen=0.4), WT(10, 'eating'), 0.3)
bed('birds', WT(10, 'thanks'), D_ + 0.4, 0.5); place(first('cartoon', maxlen=0.4), WT(10, 'year'), 0.2)
# ---- whooshes on the cuts that whip (every shot except each third)
for i, at in enumerate(cuts):
    if (i + 1) % 3 == 2: continue
    x = lib.get('whoosh', maxlen=1.0)
    if x is not None: place(x * 0.45, at - 0.18, 0.55)
# ---- level and mix
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
venv = lp(np.abs(pad(voice)), 2400); duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
fx *= 1.6   # this Short's beds are sparser than the template's (desert, studio), so lift them to the same presence
sfx = 0.24 * np.tanh(fx[:N] * 0.15 / 0.24)   # george 29 Nov: effects a little louder (was 0.09/0.15)
mix = pad(voice) + pad(m) * 0.042 * duck + sfx
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's', len(cuts) + 1, 'shots')
