"""Voice + score + sound design for dark story 014, The Billionaire Gucci Master (Ray Hushpuppi: the Dubai show-off who
posed as "Malik", a fake New York banker, took more than $1.1 million in fees from a Qatari businessman building a
school, and was caught by his own birthday posts; Dubai Police raid, June 2020; 11 years in a US prison).
Built from 013's mixep.py (same contract, timing helpers, levels, hiss-safe recording filter and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating; score.py's motif.wav carries their tones:
  1. THE PHONE: a recorded camera SHUTTER (camera/478191, CC0) with the tone-built "like" pop from motif.wav on every
     post he shows off: hook "showed off" and a little burst on "whole internet"; who: 1 shutter on "jets", 2 on
     "Rolls-Royces", 3 on "Gucci" (busier each time), a press of shutters on "Billionaire"; fbi: one on "photo", the
     sinister like on the second "birthday" (score); end: a burst on "whole world could see him", one last click on
     "could". Trackpad clicks and dull keystrokes for the screens (bank website, crew email, agents' search).
  2. MONEY: the payment "sent" swoosh-chime is in motif.wav (each fee a step higher); here a tone-built CASH COUNTER
     RIFFLE (a fast train of tonal paper flicks over a small motor whine) when he counts the cash ("one point one
     million dollars"), a longer, faster one on "forty million dollars in cash", a key-fob chirp on "luxury cars".
  3. THE RAID: three heavy fist BANGS on a solid door on "knock" (tone-built), then near-silence, then the door
     BURST on "storm" (a tone-built wood crack with splinters over a recorded impact), boots (footsteps_hard/813622)
     and muffled police shouts (cheer/675103, pitched and muffled so no word is clear) under the raid.
  Plus: a desk phone trill on "phone line", papers on "papers", typing for the crew's email hack, a far stadium roar on
  "football club", a printer on "warrants", a rubber STAMP on "visa", a soft jet whoosh on "plane", gavels on "guilty"
  and "eleven", cuffs on "prison".
Place beds (they follow the shot cuts in gucci.html): the Dubai penthouse (high-rise air-con hum, the city far below,
a faint muffled lounge chord through the walls), the client's office in Qatar (office hum, AC, a far office), the FBI
office (murmur, AC, a far phone now and then), the courtroom (room hum, soft murmur).
Near-silence from the end of "...knock on his door." to "storm": music silent, beds and effects at 12%, then the burst.
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything keyed to beat ids and words with fallbacks, so a new (Chatterbox) timeline never breaks it.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""
import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=14); rng = np.random.default_rng(14)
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

# ---------------- 014's tone-built sounds ----------------
def shutter(at, g=0.3):
    """a phone camera SHUTTER: the recorded click (camera/478191), or a tone-built two-blade click if it is missing"""
    sh = rec('camera', '478191')
    if sh is None: sh = seq([(modes([(2900, 1.0, 0.004), (4300, 0.5, 0.003), (900, 0.4, 0.01)], 0.05), 0), (modes([(2500, 1.0, 0.004), (3700, 0.5, 0.003), (700, 0.4, 0.01)], 0.05), 0.07)])
    place(sh[:int(0.35 * SR)], at, g * rng.uniform(0.85, 1.0))
def shutters(a, b, k, g=0.28):
    for i in range(k): shutter(a + (b - a) * (i + rng.uniform(0, 0.6)) / max(1, k), g * rng.uniform(0.7, 1.0))
def riffle(seconds, rate=24.0, speedup=0.0):
    """a CASH COUNTER: a fast train of tonal paper flicks (damped modes) over a small motor whine that spins up and down"""
    L = int(seconds * SR); y = np.zeros(L + SR); t = 0.04
    while t < seconds - 0.05:
        x = t / seconds; j = rng.uniform(0.9, 1.1)
        fl = modes([(1850 * j, 1.0, 0.0022), (2750 * j, 0.6, 0.0016), (1150 * j, 0.5, 0.003), (420, 0.35, 0.006)], 0.025, 0.0004)
        s = int(t * SR); y[s:s + len(fl)] += fl * (0.55 + 0.45 * rng.random()) * min(1, x * 8, (1 - x) * 8)
        t += 1 / (rate * (1 + speedup * x)) * rng.uniform(0.85, 1.15)
    u = np.arange(L) / SR; f = 118 * (0.8 + 0.2 * np.minimum(1, u / 0.15)); ph = 2 * np.pi * np.cumsum(f) / SR
    mo = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.minimum(1, u / 0.08) * np.clip((seconds - u) / 0.12, 0, 1) * 0.22
    y[:L] += mo; return fade(y[:L], 0.02) / (np.abs(y).max() + 1e-9)
def bang(size=1.0):
    """a fist hammering a solid front door: deep door-panel modes, a frame rattle"""
    j = rng.uniform(0.97, 1.03)
    body = modes([(72 * j, 1.0, 0.09 * size), (131 * j, 0.8, 0.06), (243 * j, 0.55, 0.035), (470 * j, 0.3, 0.015), (890 * j, 0.15, 0.008)], 0.5, 0.0012)
    frame = modes([(1270 * j, 1.0, 0.012), (1880 * j, 0.6, 0.009), (2630, 0.3, 0.006)], 0.08)
    return seq([(body, 0), (frame * 0.18, 0.006)])
def burst():
    """the door BURST: a huge low wood crack, a run of splinter snaps, the door slamming into the wall"""
    crack = modes([(55, 1.0, 0.22), (96, 0.9, 0.14), (180, 0.7, 0.08), (370, 0.5, 0.04), (760, 0.35, 0.02), (1500, 0.25, 0.01)], 1.2, 0.0006)
    parts = [(crack, 0)]
    for k in range(16):
        f = rng.uniform(700, 2600); parts.append((modes([(f, 1.0, rng.uniform(0.002, 0.006)), (f * 1.53, 0.5, 0.003), (f * 0.41, 0.4, 0.008)], 0.04) * rng.uniform(0.2, 0.5), 0.01 + k * rng.uniform(0.012, 0.03)))
    wall = modes([(64, 1.0, 0.15), (118, 0.7, 0.08), (300, 0.4, 0.03), (980, 0.2, 0.01)], 0.7, 0.001)
    parts.append((wall * 0.8, 0.42)); y = seq(parts); return y / (np.abs(y).max() + 1e-9)
def ring(dur=1.2, f1=1180.0, f2=1420.0):
    """a desk phone TRILL: two tones alternating at 20 Hz, on for dur, a soft bell body"""
    L = int(dur * SR); t = np.arange(L) / SR; sel = (np.floor(t * 40) % 2) == 0
    y = np.where(sel, np.sin(2 * np.pi * f1 * t), np.sin(2 * np.pi * f2 * t)) + 0.25 * np.sin(2 * np.pi * 2 * f1 * t)
    y = lp(y, 3) * np.minimum(1, t / 0.01) * np.clip((dur - t) / 0.03, 0, 1); return y / (np.abs(y).max() + 1e-9)
def printer(dur=1.6):
    """a laser printer feeding a page: a stepper whine with a warble, a clack at each end"""
    L = int(dur * SR); t = np.arange(L) / SR; f = 410 * (1 + 0.015 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * (0.6 + 0.4 * (np.sin(2 * np.pi * 21 * t) > 0)) * np.minimum(1, t / 0.08) * np.clip((dur - t) / 0.1, 0, 1) * 0.3
    clack = modes([(260, 1.0, 0.02), (1150, 0.6, 0.008), (2400, 0.3, 0.004)], 0.12)
    return seq([(clack * 0.6, 0), (y, 0.05), (clack * 0.5, dur)])
def stamp():
    """a rubber STAMP on a desk: a heavy soft thump (rubber), the wooden handle's knock"""
    return seq([(modes([(88, 1.0, 0.05), (160, 0.7, 0.03), (330, 0.4, 0.015)], 0.3, 0.002), 0), (modes([(720, 1.0, 0.012), (1430, 0.5, 0.006)], 0.08) * 0.35, 0.004)])
def fob():
    """a car key fob: two quick square-ish chirps"""
    c = tone([2780], 0.07, 0.003, 0.01, 0.5) + tone([5560], 0.07, 0.003, 0.01, 0.08)
    return seq([(c, 0), (c, 0.13)])
def lounge(seconds):
    """a faint lounge through the penthouse walls: soft muffled Rhodes-like minor-ninth chords that change every 4 s"""
    L = int(seconds * SR); t = np.arange(L) / SR; y = np.zeros(L)
    chords = [[164.81, 196.0, 246.94, 293.66], [130.81, 164.81, 196.0, 246.94], [146.83, 185.0, 220.0, 261.63]]
    for k in range(int(seconds / 4) + 1):
        a = k * 4.0; seg = (t >= a) & (t < a + 4.4); u = t[seg] - a; e = np.minimum(1, u / 0.6) * np.clip((4.4 - u) / 0.6, 0, 1)
        for f in chords[k % 3]: y[seg] += np.sin(2 * np.pi * f * u) * e * (1 + 0.3 * np.sin(2 * np.pi * 5 * u)) * 0.25
        for q in np.arange(0, 4, 60 / 92 * 2): y[seg] += 0.6 * np.sin(2 * np.pi * 52 * u) * np.exp(-np.clip(u - q, 0, None) / 0.12) * (u >= q)   # a muffled kick
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def shouts(a, b, g=1.0):
    """muffled police shouts after the burst: voiced phrases from a recorded group of men shouting, far and muffled"""
    if SHOUT is None or not PHR or b - a < 0.2: return
    t = a
    while t < b - 0.2:
        s, e = PHR[int(rng.integers(len(PHR)))]; ph = far(SHOUT[s:e].copy(), 6); ph = fade(ph / (np.abs(ph).max() + 1e-9), 0.03)
        ph = ph[:int(max(0.05, b - t) * SR)]; place(ph, t, g * rng.uniform(0.7, 1.0)); t += len(ph) / SR + rng.uniform(0.25, 0.7)
def _phrases(x, minlen=0.35, maxlen=1.0):
    """voiced, loud stretches of a recording (50 ms frames with pitch in 80-400 Hz): the shouted phrases (013's)"""
    w = int(0.05 * SR); ok = []
    for i in range(0, len(x) - w, w):
        s = x[i:i + w] - x[i:i + w].mean(); r = np.sqrt(np.mean(s ** 2))
        c = np.correlate(s, s, 'full')[w - 1:]; c /= c[0] + 1e-9
        ok.append(r > 0.06 and c[SR // 400:SR // 80].max() > 0.5)
    out, st = [], None
    for k, v in enumerate(ok + [False]):
        if v and st is None: st = k
        if not v and st is not None:
            if (k - st) * 0.05 >= minlen: out.append((st * w, min(k, st + int(maxlen / 0.05)) * w))
            st = None
    return out
SHOUT = rec('cheer', '675103'); PHR = _phrases(SHOUT) if SHOUT is not None else []

# ---------------- scene plan (follows the shot cuts in gucci.html) ----------------
S, E_ = BS, BE
PENT, HQ, FBI, COURTR = [], [], [], []
def _plan():
    cuts = [(0.0, PENT), (WT('hook', 'And') - 0.1, FBI), (S('who'), PENT), (S('trick'), HQ), (WT('trick', 'None'), PENT),
            (S('fees'), HQ), (WT('fees', 'end') - 0.2, PENT), (WT('fees', 'loan', 2), HQ), (S('crew'), PENT), (S('fbi'), FBI),
            (WT('fbi', 'Now'), PENT), (S('court'), COURTR), (S('end'), PENT), (WT('end', 'whole', 2) - 0.2, FBI), (D_, None)]
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a: where.append((a, b))
guard(_plan)
if not PENT: PENT.append((0.0, D_))
SIL_A = WE('fbi', 'door', -1) + 0.05              # near-silence after "...knock on his door."
SIL_B = WT('raid', 'storm') - 0.02                # until the door bursts on "storm"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
fxh = np.zeros_like(fx)                           # a layer NOT gated by the near-silence (the burst itself)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)

@guard
def beds():
    for a, b in PENT:    # the Dubai penthouse: high-rise air-con (50 Hz mains), the city far below, a faint lounge through the walls
        place(fade(hum(b - a + 0.3, 50, 112), 0.25), a, 0.4 * 0.26)
        bedrec('street', '608157', a, b, 0.12, soft=8)
        place(fade(far(lounge(b - a + 0.3), 4), 0.5), a, 0.4 * 0.07)
    for a, b in HQ:      # the client's office in Qatar: office hum and AC, a far office
        place(fade(hum(b - a + 0.3, 50, 150), 0.25), a, 0.4 * 0.22)
        bedrec('office', '262904', a, b, 0.16, soft=6)
    for a, b in FBI:     # the FBI office: AC, murmur, a far phone now and then
        place(fade(hum(b - a + 0.3, 60, 170), 0.25), a, 0.4 * 0.18)
        bedrec('office', '667042', a, b, 0.2, soft=5)
        t = a + rng.uniform(2.0, 4.0)
        while t < b - 2.0: place(far(ring(0.9, 1050, 1260), 4), t, 0.4 * 0.1); t += rng.uniform(6.0, 9.0)
    for a, b in COURTR:  # the courtroom: room hum, a soft murmur
        place(fade(hum(b - a + 0.3, 60, 180), 0.3), a, 0.4 * 0.2); bedrec('crowd', '160423', a, b, 0.18, soft=6)
@guard
def whooshes():   # quiet, only on changes of place or time
    w = rec('whoosh', '848212')
    if w is not None:
        for at in [S('trick'), S('fees'), S('fbi'), S('court'), S('end')]: place(w[:int(1.0 * SR)] * 0.5, at - 0.3, 0.12)

@guard
def s_hook():     # shutters as he shows off ("showed off", a burst on "whole internet"); the FBI office from "And"
    shutter(WT('hook', 'showed'), 0.3); shutter(WT('hook', 'millions'), 0.3); shutters(WT('hook', 'whole'), WT('hook', 'And') - 0.1, 3, 0.26)
    typing(WT('hook', 'FBI'), WT('hook', 'birthday') - 0.1, 4, 6, 0.16); key(WT('hook', 'birthday'), 0.3, enter=True)
@guard
def s_who():      # the flex: 1 shutter on "jets", 2 on "Rolls-Royces", 3 on "Gucci"; a press of shutters on "Billionaire"
    shutter(WT('who', 'Instagram'), 0.26)
    shutter(WT('who', 'jets'), 0.32)
    r = WT('who', 'Rolls-Royces'); shutter(r, 0.32); shutter(r + 0.16, 0.3); place(fob(), WE('who', 'Rolls-Royces') + 0.05, 0.12)
    g_ = WT('who', 'Gucci'); [shutter(g_ + k * 0.12, 0.32) for k in range(3)]
    shutters(WT('who', 'Billionaire'), WE('who', 'Master'), 5, 0.24)
    w = rec('whoosh', '848212')
    if w is not None: place(fade(far(w[:int(1.2 * SR)], 3), 0.1), WT('who', 'board'), 0.14)   # the private jet passing
@guard
def s_trick():    # Malik's front: a click on "website", the phone trill on "phone line", papers on "papers"
    place(click(), WT('trick', 'website'), 0.35); place(click(), WT('trick', 'website') + 0.22, 0.25)
    place(ring(1.0), WT('trick', 'phone'), 0.16)
    p = slice_('paper', '414555', 0.0, 1.0, 0.04)
    if p is not None: place(far(p, 2), WT('trick', 'papers') - 0.1, 0.18)
    place(ring(0.5), WT('trick', 'Hushpuppi', -1) + 0.5, 0.1)    # he picks up as Malik
@guard
def s_fees():     # the businessman types and pays (keys + enter on each fee); the CASH COUNTER riffles as he counts the million
    for w_ in [('fee', 1), ('tax', 1), ('fee', 2)]:
        t = WT('fees', *w_); typing(t - 0.5, t - 0.05, 6, 8, 0.16); key(t, 0.3, enter=True)
    key(WT('fees', 'pays'), 0.3, enter=True)
    a = WT('fees', 'one', 1) - 0.2; b = WE('fees', 'dollars') + 0.2
    place(riffle(b - a, 22, 0.3), a, 0.3)
@guard
def s_crew():     # the crew's email hack on the TV: typing from "breaks" to "email", enter on "sends"; a far stadium roar on "football club"
    typing(WT('crew', 'breaks'), WE('crew', 'email'), 6, 9, 0.18); key(WT('crew', 'sends'), 0.32, enter=True)
    place(click(), WT('crew', 'invoices'), 0.3)
    c = rec('cheer', '400589')
    if c is not None: place(fade(far(c[:int(2.2 * SR)], 6), 0.4), WT('crew', 'football') - 0.2, 0.12)
@guard
def s_fbi():      # a shutter on "photo"; typing and a printer on "warrants"; the STAMP on "visa"; three heavy BANGS on "knock"
    shutter(WT('fbi', 'photo'), 0.3)
    typing(WT('fbi', 'Agents'), WT('fbi', 'warrants'), 5, 7, 0.16); place(printer(1.6), WT('fbi', 'warrants') + 0.1, 0.16)
    typing(WT('fbi', 'Instagram'), WE('fbi', 'Snapchat'), 6, 8, 0.15)
    place(stamp(), WT('fbi', 'visa') + 0.05, 0.5)
    k = WT('fbi', 'knock')
    for i in range(3): place(bang(1.0 + 0.15 * i), k + i * 0.27, 0.65 + 0.05 * i)
@guard
def s_raid():     # the door BURST on "storm" (ungated, it ends the silence), boots and muffled shouts; a second crash on "same moment"
    st = WT('raid', 'storm')
    placeh(burst(), st - 0.03, 0.9)
    imp = rec('impact', '342539')
    if imp is not None: placeh(imp, st, 0.35)
    steps = slice_('footsteps_hard', '813622', 0.0, 2.5, 0.1)
    if steps is not None: place(steps, st + 0.3, 0.3); place(steps, st + 1.4, 0.22)
    shouts(st + 0.35, WT('raid', 'same') - 0.1, 0.16)
    place(bang(1.4), WT('raid', 'same'), 0.45)
@guard
def s_haul():     # the big CASH COUNTER riffle on "forty million dollars in cash"; a fob chirp on "luxury cars"; phones buzzing in
    a = WT('haul', 'forty') - 0.1; b = WE('haul', 'cash') + 0.3
    place(riffle(b - a, 28, 0.5), a, 0.32)
    place(fob(), WT('haul', 'cars'), 0.16)
    shutters(WT('haul', 'phones'), WE('haul', 'files'), 3, 0.18)
@guard
def s_court():    # a soft jet whoosh on "plane"; gavels on "guilty" and "eleven"; cuffs on "prison"
    w = rec('whoosh', '848212')
    if w is not None: place(fade(far(w[:int(1.6 * SR)], 3), 0.15), WT('court', 'plane') - 0.2, 0.2)
    place(gavel(), WT('court', 'guilty'), 0.4); place(cuffs(), WT('court', 'prison') + 0.05, 0.3)
    place(gavel(), WT('court', 'eleven'), 0.6)
@guard
def s_end():      # a burst of shutters on "whole world could see him"; one last click on the final word "could"
    shutters(WT('end', 'whole', 1), WE('end', 'him'), 6, 0.26)
    lw = LASTW('end'); shutter(max(lw['s'] + 0.12, lw['e'] - 0.15), 0.3)

# ---------------- level and mix ----------------
# near-silence before the turn: everything but a whisper of the hum falls away
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = 0.12; gate[max(0, a_ - k):a_] = np.linspace(1, 0.12, a_ - max(0, a_ - k)); gate[b_:min(N, b_ + k)] = np.linspace(0.12, 1, min(N, b_ + k) - b_)
mgate = np.clip((gate - 0.12) / 0.88, 0, 1)          # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the screen's encrypt/login tones ride above the score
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
print('audio', round(N / SR, 2), 's; music level', round(MUSIC, 4), '; true-peak PLR', round(pk - L, 1), '->', round(tpdb(mix) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's;', len(KEYS), 'keystrokes;', len(PHR), 'shout phrases')
