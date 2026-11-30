"""Voice + score + recorded CC0 sound design for the borrowed-ammo Short, at the template levels (pirate hats v6):
effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music 0.042 ducked 55 % under the voice.
Only real recordings from assets/sfx; no synthesised noise. Cannon fire is placed on the same word anchors as the
page's broadsides (ammo.html `broadside(...)`). Also writes EP/mouth.json (per-frame voice level per speaker) that the
page reads to move the gunner's and Wessel's mouths.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, EP_DIR/mouth.json"""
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
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (CTA none: 0.3 s after the payoff word)
B_ = lambda i: B[i]['start']
def boom(at, g=1.0, far=False):   # a cannon: a deep boom (thunder crack) with a hard hit on top
    place(first('thunder', maxlen=1.6), at, (0.55 if far else 0.85) * g); place(first('impact', maxlen=0.5), at + 0.01, (0.25 if far else 0.6) * g)
def splash(at, g=1.0): place(first('splash', 'water', maxlen=0.9), at, 0.55 * g)
def ripple(t0, n, dt, g=1.0, far=False, spl=False):
    for i in range(n):
        T = t0 + i * dt + (i % 2) * 0.04; boom(T, g * (1 - 0.06 * i), far)
        if spl: splash(T + 0.45, g * 0.8)
# ---- the sea under everything at sea, timber creaks on deck, gulls by day, wind at night
SEA_END = B_(8)
bed('sea', 0, SEA_END, 0.55); bed('surf', 0, SEA_END, 0.35); bed('creak', 0, SEA_END, 0.45)
bed('gulls', B_(1), WT(4, 'chases'), 0.45); bed('wind', WT(4, 'chases'), B_(5), 0.45); bed('gulls', B_(6), SEA_END, 0.3)
# ---- hook: smoking wrecks at dawn, oars in the water, the far crackle of fire
seg('fire', 0, B_(1), 0.3); seg('water', 0.2, B_(1), 0.35); seg('rope', 0.5, 3.0, 0.25)
# ---- 1714: a ship's bell, rigging, the spyglass snapping open
place(first('bell', maxlen=2.5), B_(1) + 0.4, 0.35); seg('rope', B_(1) + 1.5, B_(2), 0.3); place(first('metal', maxlen=0.4), WT(2, 'spots'), 0.35)
# ---- the flags swap: halyard and flapping cloth, then 28 guns
seg('rope', WT(3, 'Down'), WT(3, 'twenty'), 0.5); place(first('whoosh', maxlen=0.8), WT(3, 'up') - 0.1, 0.25)
ripple(WT(3, 'open') - 0.05, 6, 0.11, 1.0, spl=True); place(first('crowd', 'scream', maxlen=1.5), WT(3, 'fire') + 0.3, 0.3)
# ---- all afternoon: the Dane's guns, shouts; night: bow chasers far off
ripple(WT(4, 'eighteen') + 0.1, 4, 0.18, 0.9); ripple(WT(4, 'run') - 0.2, 4, 0.15, 0.7); place(first('crowd', maxlen=1.8), WT(4, 'fights'), 0.3)
boom(WT(4, 'into'), 0.8, far=True); boom(WT(4, 'night') + 0.2, 0.7, far=True)
# ---- dawn: the last broadsides, crashing timber, fire, then the gunner's shout (music drops out)
ripple(WT(5, 'again') + 0.05, 6, 0.12, 0.9, spl=True); ripple(WT(5, 'until') + 0.05, 4, 0.14, 0.8)
place(first('crash', maxlen=1.5), WT(5, 'wrecks'), 0.55); seg('fire', B_(5), B_(8), 0.3); place(first('metal', maxlen=0.4), WT(5, 'powder') + 0.1, 0.4)
# ---- the rowing boat: oars, splashes; rigging creaks while Wessel calls the message
seg('water', B_(6), B_(7), 0.45); [splash(B_(6) + 0.5 + 0.9 * i, 0.35) for i in range(7)]
# ---- the refusal and the toast: a clink on 'health', sails filling as they part
place(first('metal', maxlen=0.35), WT(7, 'health') - 0.05, 0.55); place(first('cheer', maxlen=1.5), WT(7, 'health') + 0.2, 0.25); seg('wind', WT(7, 'sail'), B_(8), 0.4)
# ---- the palace: a murmur of courtiers, the king's fist on the table
bed('crowd', B_(8), WT(8, "He's"), 0.35); place(first('impact', maxlen=0.5), WT(8, 'furious') + 0.45, 0.8); place(first('crash', maxlen=0.6), WT(8, 'furious') + 0.47, 0.25)
# ---- the court: a hush, a ticking clock under the question, the book's pages
bed('crowd', WT(8, "He's"), B_(9), 0.2); bed('crowd', B_(9), B_(10) + 1.5, 0.12); place(first('paper', maxlen=0.8), B_(10) + 0.05, 0.45); place(first('metal', maxlen=0.3), WT(10, 'cannonball'), 0.35)
# ---- the analogy: traffic, an engine spluttering out
# street bed dropped: broadband traffic noise tripped the hiss check
seg('car', B_(11), WT(11, 'fuel') + 0.2, 0.5); place(first('tyre', 'car', maxlen=1.0), WT(11, 'fuel'), 0.45); place(first('cartoon', maxlen=0.5), WT(11, 'catch'), 0.3)
# ---- payoff: the gavel twice, the court murmurs; the palace: applause on 'promoted'
for d in (0.3, 0.75): place(first('impact', maxlen=0.25), B_(12) + d, 0.6)
bed('crowd', B_(12), WT(12, 'Two'), 0.25); place(first('cheer', maxlen=1.5), WT(12, 'promoted') - 0.05, 0.45); place(first('bell', maxlen=1.0), WT(12, 'promoted'), 0.25)
# ---- mouth.json: per-frame voice level for each speaker that has a moving mouth (gunner, wessel)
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
sfx = 0.24 * np.tanh(fx[:N] * 0.15 / 0.24)   # george 29 Nov: effects a little louder (was 0.09/0.15)
mix = pad(voice) + pad(m) * 0.042 * duck + sfx
end = int(D_ * SR); k = int(0.12 * SR); mix[end - k:end] *= np.linspace(1, 0, k); mix[end:] = 0   # the video ends 0.3 s after the payoff word
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
