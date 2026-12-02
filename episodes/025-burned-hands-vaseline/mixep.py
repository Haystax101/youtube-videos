"""Voice + score + recorded CC0 sound design for the Vaseline Short (template levels, make-set-video skill): music 0.042
ducked 55% under the voice, beds x0.4, effects through 0.24*tanh(fx*0.15/0.24). Ambient beds under every set (town stage,
oil field, Brooklyn lab, drugstore, diagram studio, dining room) and spot effects on the words. Only real recordings from
assets/sfx (noise-like files skipped); no synthesised noise.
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
# shot cuts straight from the page: the first argument of every shot( line (0, T0s - 0.1, BS(2) - 0.05, WT(1, 'Robert') - 0.1,
# T9('dries') - 0.1 ...), with the page's own const NAME = WT(...) shortcuts resolved
html = open(os.path.join(here, [f for f in os.listdir(here) if f.endswith('.html')][0])).read()   # the folder's only page
BS = lambda i: B[i]['start']
consts = {k: WT(int(b), w1 or w2) for k, b, w1, w2 in re.findall(r"\b(T\w*) = WT\((\d+), (?:'([^']+)'|\"([^\"]+)\")\)", html)}
consts.update({k: BS(int(b)) for k, b in re.findall(r"\b(T\w*) = BS\((\d+)\)", html)})
def _first_arg(s):
    d = 0
    for i, ch in enumerate(s):
        if ch == '(': d += 1
        elif ch == ')': d -= 1
        elif ch == ',' and d == 0: return s[:i]
def _t(expr):
    try: return float(eval(expr, {'WT': WT, 'BS': BS, 'T9': lambda w, k=1: WT(9, w, k), **consts}))
    except Exception: return None
cuts = sorted(t for t in (_t(_first_arg(l[5:])) for l in re.findall(r"^shot\(.*$", html, re.M)) if t and t > 0.05)
D_ = tl['duration']
B_ = BS
# the set seen in each beat: town 0 and 6; the oil field 1-3; the lab 4, the drugstore 5 and 7, the dining room 11; the diagram studio 8-10
SET = {0: 'town', 1: 'field', 2: 'field', 3: 'field', 4: 'lab', 5: 'shop', 6: 'town', 7: 'shop', 8: 'studio', 9: 'studio', 10: 'studio', 11: 'dining'}
def named(folder, tag, maxlen=None):   # one particular recording in a folder (chosen by listening for its rhythm/length)
    for f in lib.files(folder):
        if tag in f:
            x = lib.load(f); return x[: int(maxlen * SR)] if maxlen else x
    return first(folder, maxlen=maxlen)
def lowpass(x, k=12):
    return None if x is None else np.convolve(x, np.ones(k) / k, 'same')
def gasp(at, g=0.3): place(first('scream', maxlen=0.7), at, g)
# ---- hook (town stage): crowd murmur, a horse and cart and the country, a match flares and his hand catches; gasps; the crowd reacts
E0 = B_(1) - 0.05
bed('crowd', 0, E0, 0.55); bed('farm', 0, E0, 0.3); bed('birds', 0, E0, 0.25)
seg('steps', 0.2, WT(0, 'fire') - 0.1, 0.18)
place(lowpass(first('whoosh', maxlen=0.8), 5), WT(0, 'fire') - 0.12, 0.45); place(fade(first('fire', maxlen=2.4), 0.2), WT(0, 'fire'), 0.5); gasp(WT(0, 'fire') + 0.35, 0.28)
place(first('ice', maxlen=0.5), WT(0, 'jar'), 0.3)
seg('footsteps_hard', WT(0, 'One'), WT(0, 'crowds'), 0.22); place(first('cheer', maxlen=1.6), WT(0, 'crowds') + 0.15, 0.4)
# ---- the oil field, 1859: birds, wind in the trees, the wooden beams creaking in time with an engine thump, distant clanks
a1, b1 = B_(1) - 0.05, B_(4) - 0.05
bed('birds', a1, b1, 0.55); bed('wind', a1, b1, 0.32)   # (the forest beds read as static in the stem scan)
cr = named('creak', '862996')
if cr is not None:   # a slow rhythmic wooden creak (period ~2.9 s), like the rocking pump beams
    s0 = int(5 * SR); place(fade(cr[s0: s0 + int((b1 - a1) * SR)], 0.4), a1, 0.28)
thump = lowpass(named('impact', '150490', maxlen=0.5), 16)
t = a1 + 0.3
while t < b1 - 0.2: place(thump, t, 0.22); t += 3.7 / 2   # the steam engine driving the pumps, twice per beam stroke (page: sin(1.7 t))
for k, at in enumerate(np.arange(a1 + 1.1, b1 - 0.5, 2.6)): place(lowpass(first('metal', maxlen=0.6), 6), at, 0.16)   # distant clanks
seg('footsteps_forest', WT(1, 'Robert') - 0.1, WT(1, 'Pennsylvania') + 0.4, 0.3)
for w in ['scraping', 'sticky', 'rod', 'pumps']: place(first('sword', maxlen=0.5), WT(2, w) + 0.05, 0.2)   # scrapers on the wax
place(first('gulp', maxlen=0.6), WT(2, 'gunk'), 0.32)
place(first('sword', maxlen=0.4), WT(3, 'cut') - 0.05, 0.3); gasp(WT(3, 'cut') + 0.15, 0.26); place(first('sizzle', maxlen=0.9), WT(3, 'burn'), 0.3)
place(first('gulp', maxlen=0.7), WT(3, 'rub'), 0.34); place(first('gulp', maxlen=0.6), WT(3, 'gunk', 1) + 0.2, 0.25)
# ---- the Brooklyn lab: bubbling flasks, a burner flame, glass clinks, a pour and drips into clear jelly
a4, b4 = B_(4) - 0.05, B_(5) - 0.05
bed('bubbles', a4, b4, 0.6); bed('fire', a4, b4, 0.18); seg('clock', a4, b4, 0.12)
place(first('ice', maxlen=0.6), WT(4, 'takes'), 0.3); place(first('ice', maxlen=0.6), WT(4, 'Brooklyn') + 0.2, 0.25)
place(fade(first('pour', maxlen=1.6), 0.2), WT(4, 'cleans'), 0.35)
for k in range(3): place(first('splash', 'water', maxlen=0.4), WT(4, 'clear') + k * 0.35, 0.22)
# ---- the drugstore: the door bell, a ticking clock, a few shoppers; footsteps to the counter; a comic stop on "But no shop"
a5, b5 = B_(5) - 0.05, B_(6) - 0.05
bed('clock', a5, b5, 0.35); bed('crowd', a5, b5, 0.18)
place(first('bell', maxlen=0.9), a5 + 0.05, 0.3); seg('footsteps_hard', a5 + 0.1, WT(5, 'Vaseline') + 0.3, 0.25)
place(first('ice', maxlen=0.5), WT(5, 'Vaseline') + 0.1, 0.32)   # the jar set on the counter
place(first('cartoon', maxlen=0.6), WT(5, 'no'), 0.24); place(first('paper', maxlen=0.6), WT(5, 'waste'), 0.25)
# ---- the stage demo: a bigger crowd, horses; acid sizzles, the flame whooshes, gasps; the jelly goes on; "He's mad!" and a crowd reaction
a6, b6 = B_(6) - 0.05, B_(7) - 0.05
bed('crowd', a6, b6, 0.65); bed('farm', a6, b6, 0.25); bed('birds', a6, b6, 0.2)
place(first('sizzle', maxlen=1.3), WT(6, 'acid'), 0.55); gasp(WT(6, 'acid') + 0.4, 0.3)
place(lowpass(first('whoosh', maxlen=0.8), 5), WT(6, 'flame') - 0.1, 0.5); place(fade(first('fire', maxlen=1.8), 0.2), WT(6, 'flame'), 0.5); gasp(WT(6, 'flame') + 0.45, 0.3)
place(first('gulp', maxlen=0.7), WT(6, 'spreads') + 0.1, 0.32)
place(first('crowd', maxlen=1.6), WT(6, 'mad') + 0.35, 0.4)
# ---- 1874: the drugstore busy: door bells, chatter, footsteps, the till, jars clinking
a7, b7 = B_(7) - 0.05, B_(8) - 0.05
bed('crowd', a7, b7, 0.5); bed('clock', a7, b7, 0.2); seg('footsteps_hard', a7, b7, 0.2)
place(first('bell', maxlen=0.9), a7 + 0.05, 0.3); place(first('bell', maxlen=0.9), WT(7, 'shops'), 0.22)
place(first('cash', maxlen=1.0), WT(7, 'sell'), 0.4); place(first('cash', maxlen=1.0), WT(7, 'day'), 0.4)
for k, at in enumerate(np.arange(WT(7, 'fourteen'), WT(7, 'day') + 0.2, 0.38)): place(first('ice', maxlen=0.4), at, 0.22)
# ---- the question: the studio goes quiet; a single drip
a8, b8 = B_(8) - 0.05, B_(9) - 0.05
bed('clock', a8, b8, 0.18); place(first('water', 'splash', maxlen=0.5), WT(8, 'heal'), 0.25)
# ---- "You see,": the skin diagram: a slice, cells pop and crawl, it dries, a scab crackles, the jelly squishes on, germs bounce, water stays in
a9, b9 = B_(9) - 0.05, B_(11) - 0.05
bed('bubbles', a9, b9, 0.15); bed('clock', a9, b9, 0.12)
place(first('sword', maxlen=0.4), WT(9, 'cut'), 0.28)
for k in range(4): place(first('cartoon', maxlen=0.3), WT(9, 'cells') + k * 0.28, 0.2)
place(lowpass(first('wind', maxlen=1.0), 5), WT(9, 'dries'), 0.25); place(first('paper', maxlen=0.6), WT(9, 'scab'), 0.35)
place(first('impact', maxlen=0.3), WT(9, 'dig'), 0.18); place(first('impact', maxlen=0.3), WT(9, 'under'), 0.18)
place(first('gulp', maxlen=0.7), WT(9, 'jelly'), 0.36)
for k in range(3): place(first('cartoon', maxlen=0.35), WT(9, 'germs') + k * 0.3, 0.22)
place(first('water', 'splash', maxlen=0.6), WT(9, 'water'), 0.3); place(first('splash', 'water', maxlen=0.4), WT(9, 'moist'), 0.25)
place(first('cartoon', maxlen=0.4), WT(9, 'closes'), 0.22)
# ---- the avocado: cling film crinkles over it
place(first('paper', maxlen=0.8), WT(10, 'cling'), 0.35); place(first('impact', maxlen=0.3), WT(10, 'avocado'), 0.15)
place(lowpass(first('wind', maxlen=0.8), 5), WT(10, 'drying'), 0.18)
# ---- payoff, the dining room: a ticking clock, birds outside, a spoon in the jar; the end lands on "day"
a11 = B_(11) - 0.05
bed('clock', a11, D_ + 0.4, 0.4); bed('birds', a11, D_ + 0.4, 0.2)
place(first('ice', maxlen=0.5), WT(11, 'spoonful'), 0.35); place(first('gulp', maxlen=0.6), WT(11, 'every') - 0.05, 0.22)
# ---- whooshes on the cuts (every shot except each third); a softer one inside a set
setcut = {round(B_(i) - 0.05, 3) for i in range(1, len(B)) if SET[i] != SET[i - 1]}
for i, at in enumerate(cuts):
    big = round(at, 3) in setcut
    if not big and (i + 1) % 3 == 2: continue
    x = lowpass(lib.get('whoosh', maxlen=1.0), 5)   # softened: stacked raw whooshes read as static in the stem scan
    if x is not None: place(x * 0.45, at - 0.18, 0.55 if big else 0.35)
# ---- level and mix
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
venv = lp(np.abs(pad(voice)), 2400); duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
fx *= 1.45   # lift the beds to the template's presence (voice ~8.5 LU on top, measured as tools/qa.py does)
sfx = 0.24 * np.tanh(fx[:N] * 0.15 / 0.24)   # george 29 Nov: effects a little louder (was 0.09/0.15)
mix = pad(voice) + pad(m) * 0.042 * duck + sfx
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's', len(cuts) + 1, 'shots')
