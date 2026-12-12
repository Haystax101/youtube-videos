"""Voice + score + sound design for dark story 018, The Informant Hacker (Albert Gonzalez: a Secret Service informant by
day while his crew sat outside a clothes store on a busy Miami road, got onto its weak wifi, reached the company network
and planted a program that copied card numbers as shoppers paid; 45 million cards, cash rolling in, a $75,000 birthday
party, a money-counting machine that broke; the turn: a Ukrainian card seller's laptop, years of chats with "seg-vek",
one of seg-vek's crew in a prison cell with a thumb drive file on Gonzalez (photo, credit report, sister's address):
seg-vek was their own informant; the Miami Beach hotel room, a barrel of cash dug up in his parents' backyard, twenty
years). Built from 017's mixep.py (same contract, timing helpers, levels, hiss-safe recording filter, keystroke guards
and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating:
  1. THE WIFI CONNECT + CARD TERMINAL BEEP: score.py's motif.wav (connect chime on "got in", one beep per shopper, the
     flurry as the count climbs, sour slow beeps at the payoff); here the laptop under it: woody keystrokes (sliced from
     typing/450282) on "laptops" and "planted a program", a trackpad click on "got in".
  2. THE CASH COUNTER (tone-built money-counting machine: a motor whirr under a fast riffle of bill flicks, each flick a
     small damped papery click), a tone-built register KA-CHING and coin clinks (the recorded cash files are noise-like): haul a Ka-Ching on
     "cash" and the counter riffling under "rolled in"; the counter running from "money counting machine" and JAMMING on
     "broke" (the riffle stutters, the motor groans down, a clunk); caught: the spade hits the barrel on "up", the lid
     groans off (metal/453333) on "Inside", and the counter riffles once more under "one point one million", coins on
     "cash".
  3. THE FILE TICK (tone-built camera-shutter-like "ka-chik": a latch click, a short mechanical buzz of a blade, a
     second click): file a small one on "file", one tick each on "photo", "credit report", "sister's address", a
     heavier one on "insurance", the BIG one (tick + sub boom) on "their own informant"; payoff a faint callback on "a
     file a friend kept".
  Plus: car passes on the busy road (car/429405 pulling away, softened), a thumb-drive click, a crack on "crack", a
  prison cell door clang on "cell", knocks and the hotel door on "found Gonzalez", cuffs (cuffs/820259), spade digs on
  "dug" (snow-crunch steps/452011 sliced, plus a tone-built spade chunk), a barrel thud, gavels on "sentenced" and
  "prison", a far office phone trill.
Place beds (by shot): the CAR PARK at night (crickets/535765: night traffic, crickets and a car booming bass far off;
crickets/479041 softer), the CONDO (quiet air-con hum and far traffic; a party crowd (crowd/160423) and cheers
(cheer/675103) from "birthday" to "dollars"; the HOTEL ROOM on "found" the same quiet air-con), the SECRET SERVICE
OFFICE (office/750799 room tone, the printer office/262904, mains hum, the odd far phone), the BACKYARD by day
(birds/377152 suburbia, birds/809243 softer).
NEAR-SILENCE from the end of "...trying to protect." to "Then": music silent, beds and effects at 12%, then a HARD hit on
"Then" (a tone-built boom under the score's low hit, ungated).
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything keyed to beat ids and words with fallbacks, so a new timeline never breaks it.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=18); rng = np.random.default_rng(18)
SFX = f'{REPO}/assets/sfx'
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

# ---------------- timing: beats by id, words by text, never a hard-coded second ----------------
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
try: SCRIPT = json.load(open(f'{here}/script.json'))['beats']
except Exception: SCRIPT = []
IDS = [b.get('id') for b in SCRIPT]
def _norm(s): return re.sub(r"[^a-z0-9]", '', s.lower())
def BI(key):
    if isinstance(key, int): return max(0, min(len(B) - 1, key))
    return max(0, min(len(B) - 1, IDS.index(key) if key in IDS else 0))
def BS(key): return B[BI(key)]['start']
def BE(key):
    b = B[BI(key)]; return b.get('end') or (b['words'][-1]['e'] if b['words'] else b['start'] + 1)
def _script_frac(bi, word, n):
    try:
        toks = [_norm(t) for t in ' '.join(l['text'] for l in SCRIPT[bi]['lines']).split()]
        idx = [i for i, t in enumerate(toks) if t == _norm(word)]
        if idx: return idx[min(n, len(idx)) - 1] / max(1, len(toks))
    except Exception: pass
    return 0.0
def _word(key, word, n=1):
    bi = BI(key); ws = B[bi]['words']; k = _norm(word)
    hits = [w for w in ws if _norm(w['w']) == k] or [w for w in ws if k and (_norm(w['w']).startswith(k) or k.startswith(_norm(w['w'])) and len(_norm(w['w'])) > 2)]
    if n < 0 and hits: return hits[n]
    if hits: return hits[min(n, len(hits)) - 1]
    s, e = BS(bi), BE(bi); t = s + _script_frac(bi, word, max(1, n)) * (e - s)
    print(f'  [timing] "{word}" not in beat {key}; estimated {t:.2f}s', file=sys.stderr); return {'s': t, 'e': t + 0.3}
def WT(key, word, n=1): return _word(key, word, n)['s']
def WE(key, word, n=1): return _word(key, word, n)['e']
def LASTW(key, k=1):
    ws = B[BI(key)]['words']; return ws[-min(k, len(ws))] if ws else {'s': BE(key), 'e': BE(key)}
def guard(fn):   # one broken scene never kills the soundtrack
    try: fn()
    except Exception: print(f'  [mix] {fn.__name__} skipped:', traceback.format_exc().splitlines()[-1], file=sys.stderr)
    return fn

# ---------------- stems ----------------
def rd(path):
    x, sr = sf.read(path, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x
voice = rd(f'{here}/voice.wav'); m = rd(f'{here}/music.wav')
mb = rd(f'{here}/motif.wav') if os.path.exists(f'{here}/motif.wav') else np.zeros(1)
N = max(len(voice), len(m)) + SR // 2; D_ = N / SR
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
def place(clip, at, g=1.0):
    if clip is None or at is None: return
    clip = np.asarray(clip, dtype=np.float64)
    if at < 0: clip = clip[int(-at * SR):]; at = 0
    if len(clip) and at < D_: _place(fx, clip, at, g)
def fade(x, a=0.3):
    if x is None or len(x) < 4: return x
    k = min(len(x) // 3, int(a * SR)); x = x.copy(); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); return x
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def far(x, k=6):   # a distant recording: soften the top (a recording through a wall, not synthesised noise)
    return None if x is None else lp(lp(x, k), k)

# ---------------- recordings ----------------
def rec(folder, name=None):
    """a named file from a folder (falls back to any clean file in it), peak-normalised"""
    fs = lib.files(folder)
    if not fs: return None
    pick = [f for f in fs if name and name in f] or fs
    return lib.load(pick[0] if name else pick[rng.integers(len(pick))])
def loop(x, seconds):
    """loop a recording to length with 1 s crossfades, RMS-normalised like Sfx.bed"""
    if x is None or seconds <= 0: return None
    n, k = int(seconds * SR), SR; out = np.zeros(n + len(x) + k); p = int(rng.integers(0, max(1, len(x) // 2)))
    seg = x[p:]; q = 0
    while q < n:
        s = seg.copy(); kk = min(k, len(s) // 3)
        if kk: s[:kk] *= np.linspace(0, 1, kk); s[-kk:] *= np.linspace(1, 0, kk)
        out[q:q + len(s)] += s; q += max(1, len(s) - kk); seg = x
    y = out[:n]; return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def bedrec(folder, name, a, b, g, soft=0):
    x = loop(rec(folder, name), b - a)
    if x is not None:
        if soft: x = far(x, soft); x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.25
        place(fade(x, 0.6), a, g * 0.4)
def cut(x, a, b):
    if x is None: return None
    return fade(x[int(a * SR):int(b * SR)].copy(), 0.01)

# keystrokes sliced from a clean dense typing recording, so typing can be sparse or frantic on demand
def _keys():
    x = rec('typing', '450282') if rec('typing', '450282') is not None else rec('typing')
    if x is None: return []
    h = int(0.004 * SR); e = np.sqrt(lp(x ** 2, h)); out = []; i = SR // 10
    thr = np.percentile(e, 97) * 0.6
    while i < len(x) - SR // 5 and len(out) < 60:
        if e[i] > thr and e[i] >= e[i - h:i + h].max():
            c = x[max(0, i - int(0.008 * SR)): i + int(0.09 * SR)].copy(); c[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
            out.append(c / (np.abs(c).max() + 1e-9)); i += int(0.12 * SR)
        else: i += h // 2
    return out
def _flat(c):   # spectral flatness 500 Hz-8 kHz of one keystroke (1 = white noise); breathy clicks would read as static
    w = SR // 4; x = np.zeros(w); x[:min(w, len(c))] = c[:w]; X = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(w, 1 / SR)
    Bd = X[(f >= 500) & (f <= 8000)] + 1e-20; return np.exp(np.mean(np.log(Bd))) / np.mean(Bd)
KEYS = [c for c in _keys() if _flat(c) < 0.18]   # keep only the woody, tonal keystrokes
def key(at, g=0.4, enter=False):
    if not KEYS or at is None: return
    k = KEYS[int(rng.integers(len(KEYS)))]
    if enter: place(k, at, g * 1.2); place(KEYS[int(rng.integers(len(KEYS)))], at + 0.03, g * 0.8)
    else: place(k, at, g * rng.uniform(0.75, 1.1))
def typing(a, b, rate0, rate1, g=0.35):
    """keystrokes from a to b, rate (keys/s) ramping rate0 -> rate1, human-irregular"""
    t = a
    while t < b:
        x = (t - a) / max(0.1, b - a); r = rate0 + (rate1 - rate0) * x
        key(t, g); t += rng.exponential(1 / max(0.5, r)) * 0.6 + 0.4 / max(0.5, r)
        if rng.random() < 0.06 * (1 - x): t += rng.uniform(0.2, 0.5)   # a pause to think


def _hishare(c):   # share of a keystroke's energy at 5-12 kHz (the hiss scan's band); bright clicky keys read as static
    w = SR // 4; x = np.zeros(w); x[:min(w, len(c))] = c[:w]; P = np.abs(np.fft.rfft(x * np.hanning(w))) ** 2; f = np.fft.rfftfreq(w, 1 / SR)
    return P[(f > 5000) & (f < 12000)].sum() / (P.sum() + 1e-20)
KEYS = [c for c in KEYS if _hishare(c) < 0.03] or KEYS[:1]   # only the dull, woody keystrokes

# ---------------- tone-built sounds ----------------
def modes(spec, dur, att=0.0006):
    """a struck object: damped sine modes [(freq, amp, decay)], random phases"""
    L = int(dur * SR); t = np.arange(L) / SR; y = np.zeros(L)
    for f, a, d in spec: y += a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / d)
    y *= np.minimum(1, t / att); return y / (np.abs(y).max() + 1e-9)
def tone(fs, dur, att=0.005, rel=0.01, amp=0.4):
    L = int(dur * SR); t = np.arange(L) / SR; e = np.minimum(1, t / att) * np.clip((dur - t) / rel, 0, 1)
    return sum(np.sin(2 * np.pi * f * t) for f in fs) * amp * e
def seq(parts):   # [(clip, offset)] -> one clip
    L = max(int(o * SR) + len(c) for c, o in parts); y = np.zeros(L)
    for c, o in parts: s = int(o * SR); y[s:s + len(c)] += c
    return y
def click():
    """a trackpad click: a plastic tick (high damped modes) on a tiny low thock"""
    j = rng.uniform(0.97, 1.03)
    return modes([(2650 * j, 1.0, 0.0025), (4100 * j, 0.6, 0.0016), (210, 0.5, 0.012), (930 * j, 0.4, 0.004)], 0.06) * 0.8
def kaching():
    """the cash register KA-CHING (tone-built): the drawer clack, then a bright bell ding with its inharmonic partials"""
    return seq([(modes([(310, 1.0, 0.03), (880, 0.6, 0.015), (1900, 0.3, 0.006)], 0.15, 0.0005) * 0.7, 0.0),
                (modes([(2093, 1.0, 0.35), (2093 * 2.76, 0.25, 0.12), (2093 * 5.4, 0.08, 0.05), (2093 * 0.5, 0.2, 0.2)], 1.2, 0.0005) * 0.6, 0.09)])
def coins(n_=7):
    """a few coins dropping into a pile (tone-built): small bright metal clinks, close together, settling"""
    parts = []; t = 0.0
    for k in range(n_):
        j = rng.uniform(0.85, 1.2)
        parts.append((modes([(2650 * j, 1.0, 0.05), (4100 * j, 0.45, 0.03), (6400 * j, 0.15, 0.015), (1500 * j, 0.3, 0.04)], 0.25, 0.0004) * rng.uniform(0.4, 1.0), t))
        t += rng.uniform(0.03, 0.11) * (1 + 0.15 * k)
    return seq(parts)
def gavel():
    """a gavel on its block: a hard hardwood crack over a deeper bench thump"""
    return modes([(95, 0.9, 0.09), (190, 0.6, 0.05), (640, 0.7, 0.018), (1180, 0.6, 0.010), (2050, 0.45, 0.006), (3300, 0.25, 0.004)], 0.5, 0.0005)
def cuffs():
    """handcuffs ratcheting shut (tone-built): a run of small steel pawl clicks, then the closing clack"""
    parts = [(modes([(3150 * rng.uniform(0.97, 1.03), 1.0, 0.004), (4700, 0.4, 0.002), (1800, 0.5, 0.006)], 0.03) * 0.5, k * 0.028) for k in range(7)]
    parts.append((modes([(1250, 1.0, 0.03), (2630, 0.7, 0.02), (3900, 0.4, 0.012), (380, 0.5, 0.02)], 0.25), 7 * 0.028 + 0.05))
    return seq(parts)
def hum(seconds, base=60.0, fan=None, wob=0.004):
    """mains hum + an optional fan tone with slow wander (pure tones): a laptop fan, a room's air-con"""
    L = int(seconds * SR); t = np.arange(L) / SR; y = 0.5 * np.sin(2 * np.pi * base * 2 * t) + 0.2 * np.sin(2 * np.pi * base * 4 * t)
    if fan:
        w = 1 + wob * np.sin(2 * np.pi * 0.11 * t) + wob / 2 * np.sin(2 * np.pi * 0.37 * t); ph = 2 * np.pi * fan * np.cumsum(w) / SR
        y += 0.3 * np.sin(ph) * (1 + 0.1 * np.sin(2 * np.pi * 0.9 * t)) + 0.08 * np.sin(2 * ph)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def slice_(folder, name, a, b, f=0.05):
    x = rec(folder, name); return None if x is None else fade(x[int(a * SR):int(b * SR)].copy(), f)


# ---------------- 018's tone-built sounds ----------------
CUES = []   # (time, what) for the report
def cue(at, what):
    CUES.append((round(float(at), 2), what)); return at
def boom():
    """the turn's HARD hit: a deep body thump and a sub drop (pure tones)"""
    L = int(1.4 * SR); t = np.arange(L) / SR; f = 38 + 30 * np.exp(-t / 0.08)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45) * np.minimum(1, t / 0.003)
    return seq([(y, 0), (modes([(95, 1.0, 0.08), (180, 0.6, 0.05), (420, 0.3, 0.02)], 0.6, 0.001) * 0.6, 0)])
def knock():
    """a knuckle on a hotel door: damped body modes with a fast attack"""
    return modes([(118, 1.0, 0.05), (233, 0.7, 0.035), (410, 0.45, 0.02), (780, 0.25, 0.01)], 0.25, 0.0008)
def flick(j=1.0):
    """one bill flicking through a counter: a tiny papery click (a few short damped modes)"""
    return modes([(1450 * j, 1.0, 0.0035), (2650 * j, 0.6, 0.0025), (3900 * j, 0.3, 0.0015), (820 * j, 0.5, 0.005)], 0.03, 0.0004)
def counter(dur, rate=26.0, jam=False):
    """the MONEY COUNTER: a motor whirr (harmonics of ~78 Hz with a slow wobble) under a fast riffle of bill flicks;
    jam = it stutters, the motor groans down and the mechanism clunks to a stop"""
    L = int((dur + (1.2 if jam else 0.2)) * SR); y = np.zeros(L); t = np.arange(L) / SR
    f0 = 78 * np.where(t < dur, 1.0, np.maximum(0.35, 1 - 0.55 * (t - dur) / 0.9)) if jam else 78 * np.ones(L)
    ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.006 * np.sin(2 * np.pi * 0.7 * t))) / SR
    mot_env = np.minimum(1, t / 0.12) * (np.clip((dur + 0.9 - t) / 0.35, 0, 1) if jam else np.clip((dur + 0.15 - t) / 0.15, 0, 1))
    y += (0.5 * np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph) + 0.08 * np.sin(5 * ph)) * mot_env * 0.3
    tt = 0.08
    while tt < dur:
        r = rate * min(1, tt / 0.15 + 0.3); s = int(tt * SR); c = flick(rng.uniform(0.97, 1.03)) * rng.uniform(0.6, 1.0)
        y[s:s + len(c)] += c[:L - s] * 0.55; tt += 1 / r * rng.uniform(0.9, 1.1)
    if jam:   # the stutter and the clunk
        for k, dt in enumerate([0.0, 0.11, 0.19, 0.34, 0.55]):
            s = int((dur + dt) * SR); c = flick(0.9) * (0.9 - 0.12 * k); y[s:s + len(c)] += c[:L - s]
        s = int((dur + 0.62) * SR); c = modes([(140, 1.0, 0.06), (310, 0.7, 0.03), (1250, 0.4, 0.01), (2300, 0.25, 0.006)], 0.4, 0.001) * 0.9
        y[s:s + len(c)] += c[:L - s]
    return y / (np.abs(y).max() + 1e-9)
def filetick(heavy=False):
    """the FILE TICK, camera-shutter-like: a latch click, a short mechanical blade buzz (clicks at 420/s), a second click;
    heavy adds a low body to it"""
    c1 = modes([(3200, 1.0, 0.004), (5200, 0.35, 0.002), (1500, 0.6, 0.006), (620, 0.4, 0.01)], 0.05, 0.0003)
    parts = [(c1, 0.0)]
    for k in range(9): parts.append((modes([(2400, 1.0, 0.0018), (1100, 0.5, 0.003)], 0.012) * (0.25 - 0.02 * k), 0.012 + k / 420))
    parts.append((modes([(2800, 1.0, 0.005), (1300, 0.7, 0.008), (480, 0.6, 0.015)], 0.08, 0.0003) * 0.85, 0.055))
    if heavy: parts.append((modes([(90, 1.0, 0.09), (160, 0.6, 0.06), (300, 0.3, 0.03)], 0.5, 0.001) * 0.7, 0.0))
    return seq(parts)
def crack():
    """a hairline crack running: quick brittle snaps (high damped modes) over a creaking low tone"""
    parts = []; t = 0.0
    for k in range(7):
        j = rng.uniform(0.85, 1.2)
        parts.append((modes([(2300 * j, 1.0, 0.006), (3700 * j, 0.5, 0.003), (1150 * j, 0.6, 0.012), (520 * j, 0.3, 0.02)], 0.08, 0.0003) * (1 - 0.08 * k), t))
        t += rng.uniform(0.025, 0.07)
    L = int(0.45 * SR); u = np.arange(L) / SR; f = 210 - 60 * u
    parts.append((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / 0.15) * np.minimum(1, u / 0.01) * 0.35, 0.0))
    return seq(parts)
def clang():
    """a prison cell door clanging shut: heavy inharmonic steel modes, a long ring"""
    return modes([(132, 1.0, 0.5), (311, 0.8, 0.35), (523, 0.6, 0.25), (787, 0.45, 0.18), (1240, 0.3, 0.1), (1910, 0.2, 0.06)], 1.8, 0.0006)
def barrel():
    """a spade hitting a buried steel barrel: a hollow drum boom with a tinny ring"""
    return modes([(82, 1.0, 0.25), (196, 0.7, 0.18), (347, 0.5, 0.12), (981, 0.35, 0.05), (1630, 0.2, 0.03)], 1.0, 0.0008)
def spade():
    """the spade biting the earth: a dull iron chunk (the crunch is the recorded snow step layered on top)"""
    j = rng.uniform(0.95, 1.05)
    return modes([(160 * j, 1.0, 0.04), (420 * j, 0.6, 0.02), (1350 * j, 0.25, 0.008), (2900 * j, 0.15, 0.004)], 0.25, 0.001)
def phone(n_rings=2):
    """a far office desk phone: an electronic trill (two tones alternating at 20 Hz) in short bursts"""
    parts = []
    for r in range(n_rings):
        L = int(0.9 * SR); t = np.arange(L) / SR; sw = (np.sin(2 * np.pi * 20 * t) > 0)
        y = np.where(sw, np.sin(2 * np.pi * 1020 * t), np.sin(2 * np.pi * 1290 * t)) * np.minimum(1, t / 0.01) * np.clip((0.9 - t) / 0.02, 0, 1)
        parts.append((lp(y, 3) * 0.5, r * 2.0))
    return seq(parts)
def gavel():
    """a gavel on its block: a hard hardwood crack over a deeper bench thump"""
    return modes([(95, 0.9, 0.09), (190, 0.6, 0.05), (640, 0.7, 0.018), (1180, 0.6, 0.010), (2050, 0.45, 0.006), (3300, 0.25, 0.004)], 0.5, 0.0005)
def doorburst():
    """the hotel door pushed open hard: a wooden slam (body modes) and a latch rattle"""
    return seq([(modes([(85, 1.0, 0.12), (150, 0.8, 0.07), (290, 0.5, 0.04), (640, 0.3, 0.02)], 0.6, 0.001), 0),
                (modes([(1900, 1.0, 0.01), (2900, 0.5, 0.006), (950, 0.5, 0.015)], 0.1) * 0.35, 0.04),
                (modes([(1700, 1.0, 0.01), (2700, 0.5, 0.006)], 0.1) * 0.2, 0.11)])

# snow-crunch slices for the digging (steps/452011), only the less noisy ones
def _crunches():
    x = rec('steps', '452011')
    if x is None: return []
    h = int(0.01 * SR); e = np.sqrt(lp(x ** 2, h)); out = []; i = SR // 2; thr = np.percentile(e, 90)
    while i < len(x) - SR // 2 and len(out) < 20:
        if e[i] > thr and e[i] >= e[i - h:i + h].max():
            c = x[max(0, i - int(0.02 * SR)): i + int(0.22 * SR)].copy(); c[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
            c = lp(c, 3); out.append(c / (np.abs(c).max() + 1e-9)); i += int(0.3 * SR)
        else: i += h
    return [c for c in out if _flat(c) < 0.25 and _hishare(c) < 0.05]
CRUNCH = _crunches()
def dig(at, g=0.4):
    place(spade(), at, g)
    if CRUNCH: place(CRUNCH[int(rng.integers(len(CRUNCH)))], at + 0.02, g * 0.5)
def carpass(at, g=0.12, dist=5):
    """a car on the busy road pulling past (car/429405, the pull-away, softened by distance)"""
    x = slice_('car', '429405', 19.0, 23.5, 0.4)
    if x is not None: place(far(x, dist) / (np.abs(far(x, dist)).max() + 1e-9), at, g)

# ---------------- scene plan (by shot) ----------------
S, E_ = BS, BE
LOT, CONDO, OFFICE, YARD = [], [], [], []
def _plan():
    cuts = [(0.0, OFFICE, ''), (WT('hook', 'At'), LOT, ''), (WT('who', 'Years'), OFFICE, ''), (S('trick'), LOT, ''), (WT('haul', 'sold') - 0.22, CONDO, 'quiet'),
            (WT('haul', 'He'), CONDO, 'party'), (WT('haul', 'When'), CONDO, 'quiet'), (S('double'), OFFICE, ''), (WT('double', 'By', 2), LOT, ''), (S('pivot'), OFFICE, ''),
            (S('caught'), CONDO, 'hotel'), (WT('caught', 'He'), YARD, ''), (S('court'), OFFICE, ''),
            (WT('payoff', 'agents') - 0.12, LOT, ''), (D_, None, '')]
    for (a, where, kind), (b, _, _) in zip(cuts, cuts[1:]):
        if b > a: where.append((a, b, kind))
guard(_plan)
if not LOT: LOT.append((0.0, D_, ''))
SIL_A = WE('double', 'protect') + 0.05            # near-silence after "...they were trying to protect."
SIL_B = WT('pivot', 'Then') - 0.01                # until the hard hit on "Then"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
fxh = np.zeros_like(fx)                           # a layer NOT gated by the near-silence (the hit)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)

@guard
def beds():
    for a, b, _ in LOT:     # the car park at night: night traffic, crickets, a car's bass far off
        bedrec('crickets', '535765', a, b, 0.3, soft=3); bedrec('crickets', '479041', a, b, 0.1, soft=4)
    for a, b, kind in CONDO:  # the condo / hotel room: quiet air-con and far traffic; the party crowd and cheers
        place(fade(hum(b - a + 0.3, 60, 96, wob=0.008), 0.25), a, 0.4 * 0.2)
        bedrec('crickets', '535765', a, b, 0.05, soft=10)
        if kind == 'party':
            bedrec('crowd', '160423', a, b, 0.32, soft=3)
            ch = rec('cheer', '675103')
            if ch is not None: place(fade(ch[int(0.5 * SR):int(3.5 * SR)], 0.3), cue(WT('haul', 'party'), 'haul: party cheers on "party"'), 0.4 * 0.35)
    for a, b, _ in OFFICE:  # the Secret Service office: room tone, the printer, mains hum, a far phone
        bedrec('office', '750799', a, b, 0.25); bedrec('office', '262904', a, b, 0.06, soft=6)
        place(fade(hum(b - a + 0.3, 60, 150, wob=0.006), 0.25), a, 0.4 * 0.12)
    for a, b, _ in YARD:    # the backyard by day: suburban birdsong
        bedrec('birds', '377152', a, b, 0.32, soft=2); bedrec('birds', '809243', a, b, 0.12, soft=4)
@guard
def phones():    # the far office phone, only in gaps between key words
    for at in [WE('who', 'Miami') + 0.1, WE('double', 'hackers') + 0.05]:
        place(far(phone(1), 3), cue(at, 'office: far phone trill'), 0.07)
@guard
def whooshes():   # quiet, only on changes of place or time
    w = rec('whoosh', '848212')
    if w is not None:
        for at in [WT('hook', 'At'), WT('who', 'Years'), S('trick'), WT('haul', 'sold') - 0.22, S('double'), WT('double', 'By', 2), S('caught'), WT('caught', 'He'), S('court'), WT('payoff', 'agents') - 0.12]: place(w[:int(1.0 * SR)] * 0.5, at - 0.3, 0.08)

@guard
def s_hook():     # the cold open in the car park: a car passing on the road, soft keys on the laptop
    carpass(cue(0.2, 'hook: a car passes on the road'), 0.1)
    typing(cue(WT('hook', 'catch'), 'hook: soft keys under "catch card thieves"'), WE('hook', 'thieves'), 5, 6, 0.12)
@guard
def s_trick():    # a car pulling past on "drove"; keys on "laptops"; trackpad click on "got in"; typing "planted a program"
    carpass(cue(WT('trick', 'drove'), 'trick: car pulling along the road on "drove"'), 0.16, 3)
    typing(cue(WT('trick', 'laptops'), 'trick: keys on "laptops, looking for shop wifi"'), WE('trick', 'wifi'), 5, 7, 0.15)
    place(click(), cue(WT('trick', 'got'), 'trick: trackpad click on "got in" (the CONNECT chime is the score\'s)'), 0.3)
    typing(cue(WT('trick', 'planted'), 'trick: typing "planted a program"'), WE('trick', 'program') - 0.3, 4, 5, 0.12)
    place(click(), WE('trick', 'program') + 0.05, 0.22)   # the program goes in: a click (a stacked Enter read as static here)
@guard
def s_haul():     # CASH: Ka-Ching on "cash", the counter riffling "rolled in"; the counter running and JAMMING on "broke"
    ca = cue(WT('haul', 'cash'), 'haul: Ka-Ching + MONEY COUNTER riffle "cash rolled in"')
    place(kaching(), ca - 0.05, 0.3)
    place(counter(1.6), WT('haul', 'rolled'), 0.32)
    mo = cue(WT('haul', 'money'), 'haul: the counter running from "money counting machine"'); br = WT('haul', 'broke')
    place(counter(max(0.4, br - mo), jam=True), mo, 0.3); cue(br, 'haul: the counter JAMS on "broke" (stutter, motor groan, clunk)')
    place(coins(6), cue(WT('haul', 'counting', 2), 'haul: coins on "counting the cash by hand"'), 0.16)
@guard
def s_double():   # a soft key on "worked" (day), a car passing on "night"
    carpass(cue(WT('double', 'night'), 'double: a car passes on "By night"'), 0.08, 6)
@guard
def s_pivot():    # the HARD hit on "Then" (ungated); a crack on "crack"; keys copying the laptop; a cell door on "cell"
    th = cue(WT('pivot', 'Then'), 'pivot: HARD boom on "Then" (end of the hush)'); placeh(boom(), th - 0.01, 0.55)
    placeh(modes([(52, 1.0, 0.3), (110, 0.6, 0.15), (233, 0.35, 0.06), (611, 0.2, 0.02)], 1.2, 0.001), th, 0.22)
    place(crack(), cue(WT('pivot', 'crack'), 'pivot: a crack on "crack"'), 0.3)
    place(click(), cue(WT('pivot', 'copied'), 'pivot: USB click + keys copying the laptop'), 0.25)
    typing(WT('pivot', 'copied') + 0.15, WE('pivot', 'laptop'), 7, 9, 0.12)
    place(clang(), cue(WT('pivot', 'cell') + 0.05, 'pivot: cell door clang on "cell"'), 0.22)
@guard
def s_file():     # the FILE TICKS: a small one on "file", one per item, heavier on "insurance", the BIG one on "informant"
    place(click(), cue(WT('file', 'thumb'), 'file: thumb drive click on "thumb drive"'), 0.25)
    place(filetick(), cue(WT('file', 'file'), 'file: small FILE TICK on "file"'), 0.24)
    for k, w in enumerate(['photo', 'credit', 'sisters']):
        place(filetick(), cue(WT('file', w), f'file: FILE TICK on "{w}"'), 0.3 + 0.05 * k)
    place(filetick(True), cue(WT('file', 'insurance'), 'file: heavier FILE TICK on "insurance"'), 0.3)
    inf = cue(WT('file', 'informant', -1), 'file: BIG FILE TICK + boom on "their own informant"')
    place(filetick(True), inf, 0.5); place(boom(), inf - 0.01, 0.4)
@guard
def s_caught():   # knocks and the hotel door on "found"; cuffs; spade digs on "dug"; the barrel; the lid; the counter
    fo = WT('caught', 'found')
    for k in range(3): place(knock(), fo - 0.55 + k * 0.16, 0.5 - 0.05 * k)
    cue(fo - 0.55, 'caught: three knocks on the hotel door'); place(doorburst(), cue(fo + 0.05, 'caught: hotel door bursts open on "found"'), 0.4)
    cu = rec('cuffs', '820259')
    if cu is not None: place(fade(cu[:int(1.2 * SR)], 0.05), cue(WT('caught', 'Beach'), 'caught: cuffs on "Miami Beach"'), 0.22)
    dg = cue(WT('caught', 'dug'), 'caught: spade digs on "dug it up"'); up = WT('caught', 'up')
    for k in range(3): dig(dg - 0.1 + k * (up - dg + 0.1) / 3, 0.42)
    place(barrel(), cue(up + 0.05, 'caught: spade hits the BARREL on "up"'), 0.38)
    lid = rec('metal', '453333')
    if lid is not None: place(fade(lid[:int(1.4 * SR)], 0.1), cue(WT('caught', 'Inside'), 'caught: barrel lid groans off on "Inside"'), 0.18)
    mi = cue(WT('caught', 'one'), 'caught: MONEY COUNTER riffle under "one point one million"')
    place(counter(max(0.5, WT('caught', 'cash') - mi)), mi, 0.22)
    place(coins(9), cue(WT('caught', 'cash'), 'caught: coins on "cash"'), 0.18)
@guard
def s_court():    # gavels on "sentenced" and "prison"
    place(gavel(), cue(WT('court', 'sentenced'), 'court: gavel on "sentenced"'), 0.3)
    place(gavel(), cue(WT('court', 'prison'), 'court: gavel on "prison"'), 0.4)
@guard
def s_payoff():   # a car passes slowly; a faint FILE TICK callback on "a file a friend kept"; a far car leaving after "him?"
    carpass(cue(WT('payoff', 'agents') + 0.1, 'payoff: a car passes in the car park'), 0.08, 6)
    place(filetick(), cue(WT('payoff', 'file'), 'payoff: faint FILE TICK callback on "file"'), 0.18)
    lw = LASTW('payoff'); carpass(cue(lw['e'] + 0.3, 'payoff: a far car pulls away after "him?"'), 0.06, 8)

# ---------------- level and mix ----------------
# near-silence before the turn: everything but a whisper of the hum falls away
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = 0.12; gate[max(0, a_ - k):a_] = np.linspace(1, 0.12, a_ - max(0, a_ - k)); ku = int(0.05 * SR); gate[b_ - ku:b_] = np.linspace(0.12, 1, ku)   # opens just before the hit so it lands at full force
mgate = np.clip((gate - 0.12) / 0.88, 0, 1)          # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the log-ping motif rides above the score
# this score is denser than 012's (steady pads, less peaky), so at the same peak-normalised 0.042 it would sit ~4 dB
# hotter; hold it where 012's measured (music RMS ~26 dB under the voice), 1 dB cooler, never above the template level
def _rmsdb(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
MUSIC *= float(np.clip(10 ** ((_rmsdb(voice) - 27.0 - _rmsdb(m) - 20 * np.log10(MUSIC)) / 20), 0.4, 1.0))
music = (pad(m) * MUSIC * duck + pad(mb) * BOX * duck_box) * mgate
sfx = 0.24 * np.tanh((fx[:N] * gate + fxh[:N]) * FX_GAIN * 0.15 / 0.24)   # the hush layer is not gated
mix = pad(voice) + music + sfx
def tpabs(x, os_=4):
    """|x| on a 4x oversampled grid (FFT interpolation): the true peaks between samples that loudnorm measures"""
    X = np.fft.rfft(x); Y = np.zeros(len(x) * os_ // 2 + 1, complex); Y[:len(X)] = X
    return np.abs(np.fft.irfft(Y, len(x) * os_) * os_)
def limiter(x, ceil_db, look=0.002, rel=0.012):
    """look-ahead TRUE-peak limiter (1 ms blocks): trims narration peaks so audio.sh's linear loudnorm reaches -14 LUFS
    without falling back to dynamic mode (which pumps the beds and pulls the voice down into them). 010's version
    limited sample peaks, which left inter-sample overs of +2 dBTP and pushed loudnorm into dynamic mode."""
    h = SR // 1000; nb = len(x) // h + 1; t4 = tpabs(x); a = np.pad(t4, (0, nb * h * 4 - len(t4))).reshape(nb, h * 4).max(1)
    k = int(look * 1000); env = np.max([np.roll(a, -i) for i in range(-k, k + 1)], 0)
    gt = np.minimum(1, 10 ** (ceil_db / 20) / (env + 1e-9)); g = np.empty(nb); c = 1.0; r = 1 - np.exp(-1 / (rel * 1000))
    for i in range(nb): c = min(gt[i], c + (1 - c) * r); g[i] = c
    return x * np.interp(np.arange(len(x)) / h, np.arange(nb), g)
def lufs(x):
    import subprocess, tempfile
    p = tempfile.mktemp(suffix='.wav'); sf.write(p, x.astype(np.float32), SR)
    s = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; os.remove(p)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', s)[-1])
def tpdb(x): return 20 * np.log10(tpabs(x).max() + 1e-12)
pk = tpdb(mix); L = lufs(mix)
for _ in range(5):   # true-peak-to-loudness 11 dB: at -14 LUFS the true peak sits near -3 dBTP, so loudnorm stays linear
    L_ = lufs(mix)
    if tpdb(mix) - L_ <= 11.3: break
    mix = limiter(mix, L_ + 10.8)
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.music.wav', (music * g).astype(np.float32), SR)
sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR)
print('audio', round(N / SR, 2), 's; music level', round(MUSIC, 4), '; true-peak PLR', round(pk - L, 1), '->', round(tpdb(mix) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's;', len(KEYS), 'keystrokes')
for t_, what in sorted(CUES): print(f'  {t_:7.2f}s  {what}')
