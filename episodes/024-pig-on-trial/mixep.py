"""Voice + score + recorded CC0 sound design for the pig-on-trial Short (sticky look, template levels from
022-soup-exploded: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice).
Only real recordings from assets/sfx (no synthesised noise); the one synthesised sound is a tonal referee whistle,
because the library's 'whistle' folder holds tin-whistle tunes. No whip cuts in this video (the camera glides), so
there is no whoosh-on-cuts loop, only a soft whoosh where the set changes.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=24)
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
FX = 1.45   # this Chatterbox read is hotter than 022's, so the design gains go up to keep the voice ~8.5 LU over the effects
def place(clip, at, g=1.0):
    if clip is None or at is None: return
    g = g * FX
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
# beds are RMS-normalised, which can lift a quiet hissy stretch of a file above the scan's floor, so each bed and
# segment is checked at its real stem level (x2 margin) and re-drawn (up to 6 tries) or left out if it stays noisy
def _ok(x, g): return x is not None and not _noisy(x * g * FX * 0.15 * 2)
def soften(x, fc=4500.0):   # gentle low-pass (24 dB/oct, numpy FFT): murmur beds keep their body but lose the hissy top
    if x is None: return None
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def bed(folder, a, b, g):
    if b <= a: return
    for _ in range(6):
        x = fade(soften(lib.bed(folder, b - a)))
        if _ok(x, g * 0.4): place(x, a, g * 0.4); return
    print('  skipped noisy bed', folder, round(a, 1))
def seg(folder, a, b, g):
    if b <= a: return
    for _ in range(6):
        x = fade(lib.segment(folder, b - a), 0.15)
        if _ok(x, g): place(x, a, g); return
    print('  skipped noisy segment', folder, round(a, 1))
D_ = tl['duration']
B_ = lambda i: B[i]['start']
def ref_whistle(d=0.55, f=2900, g=0.5):   # a pea whistle: a tone with a fast trill (tonal, not noise)
    t = np.arange(int(d * SR)) / SR; fm = f * (1 + 0.04 * np.sin(2 * np.pi * 28 * t)); ph = 2 * np.pi * np.cumsum(fm) / SR
    x = (np.sin(ph) + 0.25 * np.sin(2 * ph)) * (0.75 + 0.25 * np.sin(2 * np.pi * 28 * t)) * g
    k = int(0.015 * SR); x[:k] *= np.linspace(0, 1, k); x[-k * 3:] *= np.linspace(1, 0, k * 3); return x
def gavel(at, g=1.0, n=2):   # wood knocks
    for j in range(n): place(first('impact', maxlen=0.35), at + j * 0.28, 0.55 * g)
def clank(at, g=1.0):   # a heavy iron door: a hit and a metal ring
    place(first('impact', maxlen=0.6), at, 0.7 * g); place(first('sword', 'metal', maxlen=0.9), at + 0.02, 0.4 * g)
def town(a, b, g=1.0):   # medieval street life: farmyard (rooster, cows), birds, murmur, a creaking cart
    bed('farm', a, b, 0.55 * g); bed('birds', a, b, 0.4 * g); bed('crowd', a, b, 0.3 * g)
    if b - a > 2.5: seg('creak', a + 0.6, min(b, a + 3.0), 0.18 * g); seg('footsteps_hard', a + 0.3, b - 0.2, 0.18 * g)
TG = WT(5, 'Guilty'); TGL = WT(11, 'gloves')
# ---- hook: the gallows square on execution day: crowd, a tolling bell, the hit on 'murder', a crowd gasp on 'lost'
bed('crowd', 0, B_(1), 0.55); bed('birds', 0, B_(1), 0.3); place(first('bell', maxlen=2.5), 0.1, 0.3)
place(first('impact', maxlen=0.6), WT(0, 'murder'), 0.5); place(first('cheer', 'crowd', maxlen=1.6), WT(0, 'lost'), 0.4)
# ---- the town: farmyard, birds, market murmur, cart creak, footsteps on stone
town(B_(1), B_(2), 1.0); place(first('bell', maxlen=2.0), WT(1, 'France'), 0.18)
# ---- the crime: the street, a door creaks open, the attack, a scream and gasps
town(B_(2), WT(2, 'house') + 0.5, 0.8); place(first('creak', maxlen=1.2, which=0), WT(2, 'into') - 0.15, 0.5)
# the scuffle is heard through the doorway (george 30 Nov): muffled crashes, thumps and clatter, no view of the attack
TS, TE = WT(2, 'house') + 0.55, B_(3) - 0.15
for j, at in enumerate(np.arange(TS, TE - 0.2, 0.19)):
    x = first('impact', 'crash', maxlen=0.45) if j % 3 else first('crash', maxlen=0.6)
    if x is not None: place(soften(x, 2600.0), at + 0.04 * ((j * 7) % 3), 0.42 if j % 2 else 0.3)
gavel(TS + 0.3, 0.6, 3)   # furniture knocked about
place(first('scream', maxlen=1.2), TE + 0.05, 0.4)   # the mother comes out
bed('crowd', TS + 0.4, B_(3), 0.45)
# ---- the arrest: hard footsteps, a rope, chains and keys, the jail door clanks shut
seg('footsteps_hard', B_(3), WT(3, 'jail'), 0.5); bed('crowd', WT(3, 'arrest') - 0.3, B_(4), 0.3); place(first('rope', maxlen=1.0), WT(3, 'arrest'), 0.35)
place(first('cuffs', maxlen=1.2), WT(3, 'arrest') + 0.25, 0.5); place(first('cuffs', maxlen=1.0), WT(3, 'lock'), 0.45)
clank(WT(3, 'jail'), 1.2); town(B_(3), WT(3, 'arrest'), 0.6)
# ---- the court: murmuring room, creaking benches, the gavel, a hush for the judge and a ripple of laughter
bed('tavern', B_(4), WT(4, 'Anything') - 0.2, 0.45); bed('crowd', B_(4), B_(5), 0.3)
seg('creak', B_(4) + 0.4, B_(4) + 1.6, 0.2); gavel(WT(4, 'judge'), 0.9)
place(first('cheer', 'crowd', maxlen=1.2), WT(4, "doesn't") + 0.35, 0.25)
# ---- GUILTY: gavel slam and the court erupts
gavel(TG - 0.05, 1.3, 1); place(first('cheer', maxlen=2.5), TG + 0.1, 0.7); place(first('crowd', maxlen=2.5), TG + 0.15, 0.5)
bed('crowd', TG + 1.0, B_(6), 0.4); place(first('rope', maxlen=1.2), WT(5, 'hanged'), 0.35)
# ---- execution day: the whole town in the square, the bell tolls, cloth for the new suit
bed('crowd', B_(6), B_(7), 0.6); bed('birds', B_(6), B_(7), 0.25); bed('farm', B_(6), B_(7), 0.25)
for j in range(3): place(first('bell', which=j, maxlen=2.0), B_(6) + 0.1 + j * 1.6, 0.25)
place(first('sheets', 'paper', maxlen=1.0), WT(6, 'clothes'), 0.35); place(first('cheer', maxlen=2.0), WT(6, 'watches'), 0.45)
# ---- the mural: a quiet church: birds through the window, a brush on plaster, a ladder creak, one bell
bed('birds', B_(7), B_(9), 0.2); seg('sheets', WT(7, 'paints'), WT(7, 'wall') + 0.6, 0.3); seg('paper', WT(7, 'church'), B_(8), 0.15)
place(first('creak', maxlen=0.8), B_(7) + 0.2, 0.2); place(first('bell', maxlen=2.5), WT(7, 'four'), 0.18)
# ---- the question: the square at dusk, a hush, a lone bell
bed('crowd', B_(8), B_(9), 0.3); bed('birds', B_(8), B_(9), 0.25); place(first('bell', maxlen=2.0), B_(8) + 0.2, 0.15)
# ---- "You see,": back in the square, a big murmuring crowd watching justice done
bed('crowd', B_(9), B_(10), 0.45); bed('birds', B_(9), B_(10), 0.2); gavel(WT(9, 'trial'), 0.6, 1)
place(first('rope', maxlen=0.8), WT(9, 'punishment'), 0.25)
# ---- the analogy: a football crowd, the referee's whistle, the yellow card, a roar on 'crowd'
bed('crowd', B_(10), B_(11), 0.6); bed('cheer', B_(10), B_(11), 0.3)
place(ref_whistle(), WT(10, 'referee'), 0.5); place(ref_whistle(0.3), WT(10, 'yellow') - 0.05, 0.45)
place(first('cartoon', maxlen=0.4), WT(10, 'nothing'), 0.2); place(first('cheer', maxlen=2.0), WT(10, 'crowd'), 0.6)
# ---- payoff: the hangman's bill: paper, coins counted out, the town murmuring; stops with 'gloves'
bed('crowd', B_(11), D_ + 0.4, 0.4); bed('birds', B_(11), D_ + 0.4, 0.25); place(first('paper', maxlen=1.0), WT(11, 'billed'), 0.5)
place(first('cash', maxlen=1.2), WT(11, 'town', 1), 0.5); place(first('cash', maxlen=0.6), TGL, 0.4)
# ---- a soft whoosh where the set changes (the camera glides; no whip cuts)
for i in (3, 4, 6, 7, 10, 11):
    x = lib.get('whoosh', maxlen=0.8)
    if x is not None: place(x * 0.3, B_(i) - 0.25, 0.4)
# ---- level and mix
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
venv = lp(np.abs(pad(voice)), 2400); duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
sfx = 0.24 * np.tanh(fx[:N] * 0.15 / 0.24)   # george 29 Nov: effects a little louder (was 0.09/0.15)
mix = pad(voice) + pad(m) * 0.042 * duck + sfx
g = 1 / (np.abs(mix).max() * 1.05)
# stacked crowd beds can add up to a murmur flat enough to trip the stem static scan (tools/audio_check.py: 0.25 s
# windows, band level > -55 dB and flatness > 0.3): ride the effects down 3 dB around any such window until clean
def _bad(x, w=SR // 4):
    win = np.hanning(w); f = np.fft.rfftfreq(w, 1 / SR); band = (f >= 500) & (f <= 8000); out = []
    for i in range(0, len(x) - w, w):
        X = np.abs(np.fft.rfft(x[i:i + w] * win)) ** 2; Bd = X[band] + 1e-20
        if 10 * np.log10(Bd.sum() / (win ** 2).sum() * 2 / w + 1e-20) > -57 and np.exp(np.mean(np.log(Bd))) / np.mean(Bd) > 0.28: out.append(i)
    return out
for _ in range(12):
    bad = _bad(sfx * g)
    if not bad: break
    ride = np.ones(N)
    for i in bad: ride[max(0, i - SR // 8): i + SR // 4 + SR // 8] = 0.7
    ride = lp(ride, SR // 10); sfx = sfx * ride; print('  eased effects at', ', '.join(f'{i / SR:.2f}s' for i in bad))
    mix = pad(voice) + pad(m) * 0.042 * duck + sfx; g = 1 / (np.abs(mix).max() * 1.05)
mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
