"""Voice + score + sound design for dark story 015, The Fake Invoice (Evaldas Rimasauskas: the Lithuanian businessman
who registered a company with the same name as the hardware maker Quanta and billed Google and Facebook with fake
invoices, 2013-2015; Facebook paid about $99m, Google about $23m; traced, arrested in Lithuania in 2017, guilty plea in
New York, 5 years). Built from 014's mixep.py (same contract, timing helpers, levels, hiss-safe recording filter and
4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating; score.py's motif.wav carries the EMAIL ping and
the PAYMENT ka-ching (climbing in pitch with every payment); here:
  1. THE PRINTER (tone-built: a feed-roller clack, a stepper whine with a gear warble, a catch-tray tick; each sheet
     sliding out is a short soft slice of a recorded paper sheet, paper/414555), busier every time and in step with the
     page's printK prints: who 1 slow page on "printer"; trick 2 pages on "real paperwork"; emails 2 pages from "Every
     email"; more 3 quick pages on "sent another bill" and 5 faster ones on "And another"; a last tray tick on "bill?".
  2. THE KEYBOARD and PAY CLICK: his typing (dull keystrokes sliced from typing/450282) with an Enter on every send;
     on the tech floor a trackpad pay click on "paid" / "Pay it" / "kept paying" (busier: 1, 1, 3).
  Plus: a rubber stamp on "registered", "forged" and "signed", a soft whoosh on "flew" (the money flying), trackpad
  clicks on "bank after bank, country after country" (the trace), his door flung open, a far siren, boots and handcuffs
  for the arrest, a car door on "sent over", press shutters on the TV news, gavels on "guilty" and "five years".
Place beds (they follow the shot cuts in invoice.html): the California tech floor (60 Hz air-con, office bed, a far
murmur, far keyboards, a far phone now and then), his home office in snowy Vilnius (50 Hz room tone and a laptop fan, a
ticking wall clock, a radiator's metal ticks, the winter street far outside the window), the investigators in the tech
office (AC, office bed, a far phone), the arrest (his home office with the door open onto the street), the courtroom
(room hum, soft murmur).
NEAR-SILENCE from the end of "...twenty three million." to "owner": music silent, beds and effects at 12%, only the
wall clock ticking (ungated, quiet), then a HARD hit on "owner" (a tone-built boom under the score's low hit).
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything keyed to beat ids and words with fallbacks, so a new timeline never breaks it.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=15); rng = np.random.default_rng(15)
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

# ---------------- 015's tone-built sounds ----------------
SHEET = slice_('paper', '414555', 0.0, 0.42, 0.04); PAGES = []
def printer(at, pages=1, speed=1.0, g=0.3):
    """the PRINTER motif: per page a feed-roller clack, a stepper whine with a gear warble (pure tones), the sheet sliding
    out (a short soft slice of a recorded paper sheet) and a catch-tray tick; more pages and more speed = busier"""
    pt = 0.82 / speed; t0 = at; PAGES.append(pages)
    for p in range(pages):
        j = rng.uniform(0.98, 1.02); L = int(pt * SR); u = np.arange(L) / SR
        f = 405 * j * speed ** 0.25 * (1 + 0.012 * np.sin(2 * np.pi * 9 * u)); ph = 2 * np.pi * np.cumsum(f) / SR
        gear = 0.65 + 0.35 * (np.sin(2 * np.pi * 26 * speed ** 0.5 * u) > 0)
        whine = (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * gear * np.minimum(1, u / 0.06) * np.clip((pt - u) / 0.08, 0, 1) * 0.28
        roll = np.sin(2 * np.pi * 58 * u) * 0.5 * np.minimum(1, u / 0.05) * np.clip((pt - u) / 0.08, 0, 1)
        clack = modes([(260 * j, 1.0, 0.02), (1150 * j, 0.6, 0.008), (2400, 0.3, 0.004)], 0.12)
        tick = modes([(1900 * j, 1.0, 0.006), (3100, 0.4, 0.003), (700, 0.4, 0.01)], 0.05)
        place(clack * 0.55, t0, g); place(whine + roll * 0.25, t0 + 0.03, g)
        if SHEET is not None: place(far(SHEET, 2), t0 + pt * 0.62, g * 0.55)
        place(tick * 0.3, t0 + pt * 0.62 + 0.3, g)
        t0 += pt * (0.92 if p < pages - 1 else 1.0)
    return t0
def doorbang():
    """his front door flung open: the latch clack, the door slamming into the wall (deep panel modes, a frame rattle)"""
    latch = modes([(1450, 1.0, 0.01), (2300, 0.5, 0.006), (600, 0.4, 0.015)], 0.08)
    body = modes([(70, 1.0, 0.11), (128, 0.8, 0.07), (240, 0.55, 0.035), (465, 0.3, 0.015), (880, 0.15, 0.008)], 0.6, 0.0012)
    frame = modes([(1270, 1.0, 0.012), (1880, 0.6, 0.009)], 0.08)
    return seq([(latch * 0.4, 0), (body, 0.32), (frame * 0.18, 0.326)])
def stamp():
    """a rubber STAMP on a desk: a heavy soft thump (rubber), the wooden handle's knock"""
    return seq([(modes([(88, 1.0, 0.05), (160, 0.7, 0.03), (330, 0.4, 0.015)], 0.3, 0.002), 0), (modes([(720, 1.0, 0.012), (1430, 0.5, 0.006)], 0.08) * 0.35, 0.004)])
def ring(dur=1.2, f1=1180.0, f2=1420.0):
    """a desk phone TRILL: two tones alternating at 20 Hz, on for dur, a soft bell body"""
    L = int(dur * SR); t = np.arange(L) / SR; sel = (np.floor(t * 40) % 2) == 0
    y = np.where(sel, np.sin(2 * np.pi * f1 * t), np.sin(2 * np.pi * f2 * t)) + 0.25 * np.sin(2 * np.pi * 2 * f1 * t)
    y = lp(y, 3) * np.minimum(1, t / 0.01) * np.clip((dur - t) / 0.03, 0, 1); return y / (np.abs(y).max() + 1e-9)
def tick(tock=False):
    """a wall-clock TICK (tock a little lower and duller): small damped wood-and-brass modes"""
    j = 0.82 if tock else 1.0
    return modes([(2350 * j, 1.0, 0.004), (3650 * j, 0.45, 0.0025), (1150 * j, 0.6, 0.008), (480 * j, 0.3, 0.012)], 0.06)
def clock(a, b, g=0.05, phase=0.0, out=None):
    """the wall clock ticking once a second on a fixed grid (so it carries on unbroken across cuts)"""
    t = np.ceil((a - phase)) + phase; i = int(t)
    while t < b:
        (out or place)(tick(i % 2 == 1), t, g); t += 1.0; i += 1
def radiator(a, b, g=0.05):
    """a cast-iron radiator heating up: sparse small metal ticks and the odd pair"""
    t = a + rng.uniform(0.5, 2.5)
    while t < b - 0.3:
        f = rng.uniform(1500, 2300); c = modes([(f, 1.0, 0.012), (f * 2.31, 0.4, 0.006), (f * 0.53, 0.3, 0.02)], 0.1)
        place(c, t, g * rng.uniform(0.6, 1.0))
        if rng.random() < 0.35: place(c, t + rng.uniform(0.15, 0.35), g * 0.5)
        t += rng.uniform(2.5, 6.0)
def cardoor():
    """a car door shutting: a deep panel thud, the latch's metal clack"""
    return seq([(modes([(68, 1.0, 0.08), (122, 0.7, 0.05), (240, 0.4, 0.025)], 0.45, 0.002), 0), (modes([(1350, 1.0, 0.01), (2200, 0.5, 0.006), (520, 0.4, 0.015)], 0.08) * 0.35, 0.012)])
def boom():
    """the turn's HARD hit: a deep body thump and a sub drop (pure tones)"""
    L = int(1.4 * SR); t = np.arange(L) / SR; f = 38 + 30 * np.exp(-t / 0.08)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45) * np.minimum(1, t / 0.003)
    return seq([(y, 0), (modes([(95, 1.0, 0.08), (180, 0.6, 0.05), (420, 0.3, 0.02)], 0.6, 0.001) * 0.6, 0)])
def shutter(at, g=0.3):
    """a camera SHUTTER: the recorded click (camera/478191), or a tone-built two-blade click if it is missing"""
    sh = rec('camera', '478191')
    if sh is None: sh = seq([(modes([(2900, 1.0, 0.004), (4300, 0.5, 0.003), (900, 0.4, 0.01)], 0.05), 0), (modes([(2500, 1.0, 0.004), (3700, 0.5, 0.003), (700, 0.4, 0.01)], 0.05), 0.07)])
    place(sh[:int(0.35 * SR)], at, g * rng.uniform(0.85, 1.0))
def shutters(a, b, k, g=0.28):
    for i in range(k): shutter(a + (b - a) * (i + rng.uniform(0, 0.6)) / max(1, k), g * rng.uniform(0.7, 1.0))
def pay(at, g=0.35):   # the accounts clerk pays: a trackpad click, then the confirm click
    place(click(), at, g); place(click(), at + 0.16, g * 0.8)

# ---------------- scene plan (the script's places by beat) ----------------
S, E_ = BS, BE
HOME, TECH, INV, DOOR, COURTR = [], [], [], [], []
def _plan():   # follows the shot cuts in invoice.html
    cuts = [(0.0, TECH), (WT('hook', 'And'), HOME), (S('trick'), TECH), (WT('trick', 'a'), HOME), (S('paid'), TECH),
            (WT('paid', 'And'), HOME), (S('total'), TECH), (WT('total', 'Facebook'), HOME), (S('trace'), INV),
            (S('arrest'), DOOR), (S('secret'), TECH), (S('court'), COURTR), (WT('court', 'Google'), TECH),
            (WT('end', 'Would'), HOME), (D_, None)]
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a: where.append((a, b))
guard(_plan)
if not HOME: HOME.append((0.0, D_))
SIL_A = WE('total', 'million', 2) + 0.05          # near-silence after "...twenty three million."
SIL_B = WT('turn', 'owner') - 0.01                # until the hard hit on "owner"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
fxh = np.zeros_like(fx)                           # a layer NOT gated by the near-silence (the clock, the hit)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)
CLOCK_PH = 0.37                                    # the wall clock's tick grid

@guard
def beds():
    for a, b in HOME:    # his home office in snowy Vilnius: 50 Hz room tone + laptop fan, the wall clock, radiator, winter street outside
        place(fade(hum(b - a + 0.3, 50, 140), 0.25), a, 0.4 * 0.2)
        bedrec('street', '608157', a, b, 0.11, soft=8)
        clock(a + 0.1, b - 0.05, 0.06, CLOCK_PH); radiator(a, b, 0.05)
    for a, b in TECH:    # the California tech floor: 60 Hz air-con, office bed, far murmur, far keyboards, a far phone
        place(fade(hum(b - a + 0.3, 60, 150), 0.25), a, 0.4 * 0.22)
        bedrec('office', '262904', a, b, 0.16, soft=6); bedrec('crowd', '160423', a, b, 0.08, soft=8)
        typing(a + 0.2, b - 0.2, 2.5, 3.0, 0.07)
        t = a + rng.uniform(1.5, 3.0)
        while t < b - 1.5: place(far(ring(0.8, 1320, 1580), 4), t, 0.4 * 0.08); t += rng.uniform(5.0, 8.0)
    for a, b in INV:     # the investigators at work (the tech office after hours): AC, office bed, a far phone now and then
        place(fade(hum(b - a + 0.3, 60, 170), 0.25), a, 0.4 * 0.18)
        bedrec('office', '667042', a, b, 0.2, soft=5)
        t = a + rng.uniform(1.5, 2.5)
        while t < b - 1.5: place(far(ring(0.9, 1050, 1260), 4), t, 0.4 * 0.1); t += rng.uniform(5.0, 7.0)
    for a, b in DOOR:    # the police at his door: the home office with the door open onto the winter street
        place(fade(hum(b - a + 0.3, 50, 140), 0.25), a, 0.4 * 0.2); clock(a + 0.1, b - 0.05, 0.05, CLOCK_PH)
        bedrec('street', '727877', a, b, 0.2, soft=3)
    for a, b in COURTR:  # the courtroom: room hum, a soft murmur
        place(fade(hum(b - a + 0.3, 60, 180), 0.3), a, 0.4 * 0.2); bedrec('crowd', '160423', a, b, 0.18, soft=6)
@guard
def whooshes():   # quiet, only on changes of place or time
    w = rec('whoosh', '848212')
    if w is not None:
        for at in [S('total'), S('trace'), S('arrest'), S('secret'), S('court'), S('end')]: place(w[:int(1.0 * SR)] * 0.5, at - 0.3, 0.1)

@guard
def s_hook():     # the tech floor (the score's email lands on "Google"): a pay click on "paid"; his Enter key on "it"
    pay(WT('hook', 'paid') - 0.05, 0.35); key(WT('hook', 'it', -1) + 0.1, 0.25, enter=True)
@guard
def s_who():      # typing on "laptop", the first page on "printer" (with the page's print), typing to "bills" and Enter
    typing(WT('who', 'with'), WE('who', 'laptop'), 5, 7, 0.18)
    printer(WT('who', 'printer') + 0.15, 1, 0.55, 0.3)
    typing(WT('who', 'send', -1) - 0.4, WT('who', 'bills'), 6, 8, 0.18); key(WT('who', 'bills') + 0.05, 0.32, enter=True)
@guard
def s_trick():    # a stamp on "registered"; 2 pages on "real paperwork"; a click on "bank account"
    place(stamp(), WT('trick', 'registered') + 0.05, 0.45)
    printer(WT('trick', 'real', 2) - 0.1, 2, 1.1, 0.3)
    place(click(), WT('trick', 'bank'), 0.3)
@guard
def s_emails():   # typing the emails, Enter on each send; 2 pages from "Every email" (with the page's print)
    typing(WT('emails', 'Then'), WT('emails', 'emailed') + 0.1, 6, 9, 0.18); key(WT('emails', 'emailed') - 0.02, 0.3, enter=True)
    typing(WT('emails', 'from'), WT('emails', 'Every') - 0.05, 7, 9, 0.16); key(WT('emails', 'Every') - 0.02, 0.3, enter=True)
    printer(WT('emails', 'Every') + 0.2, 2, 1.05, 0.3)
    key(WT('emails', 'pay', -1), 0.3, enter=True)
@guard
def s_paid():     # the clerk: two pay clicks on "Pay it."; at home a soft whoosh on "flew"; a click for each wire hop
    pay(WT('paid', 'Pay') - 0.05, 0.4)
    w = rec('whoosh', '848212')
    if w is not None: place(fade(far(w[:int(1.0 * SR)], 3), 0.1), WT('paid', 'flew') - 0.15, 0.16)
    for w_ in ['Latvia', 'Cyprus', 'Hungary', 'Hong']: place(click(), WT('paid', w_), 0.2)
@guard
def s_more():     # 3 quick pages on "sent another bill", 5 faster ones on "And another" (with the page's prints); stamps on "forged", "signed"
    key(WT('more', 'sent'), 0.3, enter=True)
    printer(WT('more', 'another', 1) - 0.3, 3, 2.4, 0.3)
    key(WT('more', 'another', 2) - 0.05, 0.3, enter=True)
    printer(WT('more', 'another', 2), 5, 3.0, 0.28)
    place(stamp(), WT('more', 'forged') + 0.05, 0.45); place(stamp(), WT('more', 'signed') + 0.05, 0.35)
@guard
def s_total():    # 3 pay clicks on "kept paying" (busier); typing as the totals come in
    kp = WT('total', 'kept'); [pay(kp + k * 0.26, 0.32) for k in range(3)]
    key(WT('total', 'million', 1), 0.3, enter=True); key(WT('total', 'million', 2), 0.32, enter=True)
@guard
def s_turn():     # the near-silence: only the wall clock (ungated), then the HARD hit on "owner"
    clock(SIL_A, SIL_B + 0.05, 0.3, CLOCK_PH, out=placeh)
    ow = WT('turn', 'owner'); placeh(boom(), ow - 0.01, 0.6)
    placeh(modes([(52, 1.0, 0.3), (110, 0.6, 0.15), (233, 0.35, 0.06), (611, 0.2, 0.02)], 1.2, 0.001), ow, 0.25)   # a door-slam body under it
@guard
def s_trace():    # trackpad clicks on "bank after bank, country after country"; typing; a printer page as the trail resolves
    typing(WT('trace', 'American'), WT('trace', 'followed'), 5, 7, 0.16)
    for w, k in [('bank', 1), ('bank', 2), ('country', 1), ('country', 2)]: place(click(), WT('trace', w, k), 0.32)
    key(WT('trace', 'man'), 0.32, enter=True)
@guard
def s_arrest():   # his door flung open, a far siren, boots coming in, the cuffs on "arrested", a car door on "sent over"
    a = S('arrest'); place(doorbang(), a + 0.05, 0.55)
    sr = rec('siren', '70938')
    if sr is not None: place(fade(far(sr, 4), 0.5), a + 0.1, 0.12)
    steps = slice_('footsteps_hard', '813622', 0.0, 2.2, 0.1)
    if steps is not None: place(steps, a + 0.3, 0.3)
    place(cuffs(), WT('arrest', 'arrested') + 0.3, 0.35)
    place(cardoor(), WT('arrest', 'over') + 0.05, 0.5)
@guard
def s_secret():   # the news on the office TV: a couple of press shutters on "say who", a burst on "Reporters worked it out within weeks"
    shutters(WT('secret', 'say'), WE('secret', 'fooled'), 2, 0.18)
    shutters(WT('secret', 'Reporters'), WE('secret', 'weeks'), 6, 0.22)
@guard
def s_court():    # gavels on "guilty" and "five" (a low boom under the brass hit); cuffs on "prison"
    place(gavel(), WT('court', 'guilty'), 0.4); place(gavel(), WT('court', 'five'), 0.6); place(boom(), WT('court', 'five') + 0.02, 0.35)   # weight under the brass
    place(cuffs(), WT('court', 'prison') + 0.05, 0.28)
@guard
def s_end():      # a pay click on "paying"; at home the printer's last catch-tray tick under "bill?"
    pay(WT('end', 'paying'), 0.3)
    lw = LASTW('end'); place(modes([(1900, 1.0, 0.006), (3100, 0.4, 0.003), (700, 0.4, 0.01)], 0.05) * 0.3, lw['e'] + 0.05, 0.3)

# ---------------- level and mix ----------------
# near-silence before the turn: everything but a whisper of the hum falls away
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = 0.12; gate[max(0, a_ - k):a_] = np.linspace(1, 0.12, a_ - max(0, a_ - k)); ku = int(0.05 * SR); gate[b_ - ku:b_] = np.linspace(0.12, 1, ku)   # opens just before the hit so it lands at full force
mgate = np.clip((gate - 0.12) / 0.88, 0, 1)          # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the email and payment motifs ride above the score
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
print('audio', round(N / SR, 2), 's; music level', round(MUSIC, 4), '; true-peak PLR', round(pk - L, 1), '->', round(tpdb(mix) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's;', len(KEYS), 'keystrokes;', 'pages printed:', PAGES)
