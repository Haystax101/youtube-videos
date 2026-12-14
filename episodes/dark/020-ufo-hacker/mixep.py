"""Voice + score + sound design for dark story 020, The UFO Hacker (Gary McKinnon, London 2001-2002: he hacks the
American military looking for aliens from his girlfriend's aunt's house; a little program knocks on thousands of
military computers asking "is your password blank?" and the answer is often yes; nearly a hundred computers; the
cigar-shaped craft in a photo that loads slowly until someone grabs the mouse and cuts him off; around two thousand army
computers knocked out in Washington; the hush; the turn: he never hid, his remote control program traced to his own
email; British police knock on his door; ten years of appeals; the British government blocks it; "nobody had locked the
door"). Built from 019's mixep.py (same contract, timing helpers, levels, hiss-safe recording filter, keystroke guards
and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating:
  1. THE KNOCK (tone-built): hook a soft digital knock-knock on "left the doors"; trick the program's DIGITAL KNOCKS
     (clicky wooden taps with a tiny electronic blip) sparse on "knocked", multiplying and speeding up from "thousands"
     to "at once", easing off on "asked each one", one knock-knock asking "Is your password blank?" (score.py's OPEN
     chime answers on "yes" and "walked straight in"), a knock with no lock on "door"; haul one knock per branch (army,
     navy, air force, NASA, each answered by score.py's chime); run one lone knock with no answer on "never really
     there?"; caught knocks running BACKWARDS down the line on "traced it straight back", then the REAL HEAVY DOOR KNOCK
     (three blows on a wooden front door) on "British police knocked on his door"; payoff a faint knock with its echo on
     "locked the door".
  2. THE DIAL-UP MODEM (tone-built early-2000s handshake: dial tones, the 2100 Hz answer tone with its phase flip, the
     squeal, an FSK warble): who on "went looking for it"; trick a short connect burst after "walked straight in"; haul
     the line dropping (cut dead) on "cut him off".
  3. THE UFO THEREMIN is score.py's (motif.wav); here the photo LOADING (soft scan-line ticks, quickening) under it, the
     MOUSE grabbed (a hard double click) on "mouse" and the DISCONNECT blip on "cut".
  Plus: mouse clicks and keys (typing/450282 slices) at home; the army room's computers POWERING DOWN one by one (fan
  spin-down glides + relay clacks) and a soft two-tone KLAXON on "knocked out around two thousand army computers", the
  room's fan hum sagging with them; a typed message on "message", enter on "mocking"; an e-mail ping on "email"; a door
  creak and footsteps for the officers; the computer unplugged (power-down) on "carried his computer out"; the TV on
  (CRT thunk + degauss) and a tone-built NEWS STING in the investigators' office; GAVELS on "courts", "appeal", "appeal",
  "lost"; a soft jet whine rising on "the flight to America kept getting closer"; the STAMP + gavel on "blocked it"; the
  PAYOFF STING (an ungated low boom on the end of "UFO?" under score.py's hit and theremin wobble).
Place beds (SCENES table below, by shot): HOME (his London home office at dusk: the CRT and computer hum, far London
traffic street/608157 softened, a mantel clock, sparse keys), NET (the US army network operations room in Washington:
office/750799 room tone, server-fan hum, far electronic desk phones, keyboard bursts), FBI (the US investigators'
office: office/750799, the printer office/262904, mains hum, desk phones, keys).
NEAR-SILENCE from the end of "...never really there?" to "You see": music silent, beds and effects at 12% (a faint room
tone), then a HARD hit on "You" (a tone-built boom under the score's hit, ungated).
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything except the SCENES table is keyed to beat ids and words with fallbacks.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

# ---------------- SCENE MAP: shot start (s) -> place. Retime freely; beds follow it. ----------------
# places: home (his London home office at dusk), net (US army network operations room, Washington), fbi (US investigators' office)
SCENES = [   # place changes only; match the shot list in the page when it is final
    (0.00, 'net'), (3.23, 'home'), (36.32, 'net'), (45.94, 'home'), (53.95, 'net'), (55.74, 'home'), (59.52, 'net'),
    (70.31, 'fbi'), (74.37, 'home'), (76.13, 'net'), (80.98, 'fbi'), (84.59, 'home'), (92.06, 'fbi'), (97.50, 'home'),
    (100.70, 'fbi'), (109.32, 'net'), (112.75, 'home'),
]

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=20); rng = np.random.default_rng(20)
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

def slice_(folder, name, a, b, f=0.05):
    x = rec(folder, name); return None if x is None else fade(x[int(a * SR):int(b * SR)].copy(), f)



# ---------------- tone-built sounds (019's) ----------------
def modes(spec, dur, att=0.0006):
    """a struck object: damped sine modes [(freq, amp, decay)], random phases"""
    L = int(dur * SR); t = np.arange(L) / SR; y = np.zeros(L)
    for f, a, d in spec: y += a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / d)
    y *= np.minimum(1, t / att); return y / (np.abs(y).max() + 1e-9)
def seq(parts):   # [(clip, offset)] -> one clip
    L = max(int(o * SR) + len(c) for c, o in parts); y = np.zeros(L)
    for c, o in parts: s = int(o * SR); y[s:s + len(c)] += c
    return y
def click():
    """a mouse click: a plastic tick (high damped modes) on a tiny low thock"""
    j = rng.uniform(0.97, 1.03)
    return modes([(2650 * j, 1.0, 0.0025), (4100 * j, 0.6, 0.0016), (210, 0.5, 0.012), (930 * j, 0.4, 0.004)], 0.06) * 0.8
def gavel():
    """a gavel on its block: a hard hardwood crack over a deeper bench thump"""
    return modes([(95, 0.9, 0.09), (190, 0.6, 0.05), (640, 0.7, 0.018), (1180, 0.6, 0.010), (2050, 0.45, 0.006), (3300, 0.25, 0.004)], 0.5, 0.0005)
def hum(seconds, base=50.0, fan=None, wob=0.004):
    """mains hum + an optional fan tone with slow wander (pure tones): a computer fan, a room's air-con"""
    L = int(seconds * SR); t = np.arange(L) / SR; y = 0.5 * np.sin(2 * np.pi * base * 2 * t) + 0.2 * np.sin(2 * np.pi * base * 4 * t)
    if fan:
        w = 1 + wob * np.sin(2 * np.pi * 0.11 * t) + wob / 2 * np.sin(2 * np.pi * 0.37 * t); ph = 2 * np.pi * fan * np.cumsum(w) / SR
        y += 0.3 * np.sin(ph) * (1 + 0.1 * np.sin(2 * np.pi * 0.9 * t)) + 0.08 * np.sin(2 * ph)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def relay(j=1.0):
    """a RELAY clacking over: a sharp metal tick on a small body"""
    return modes([(2200 * j, 1.0, 0.006), (3400 * j, 0.45, 0.003), (900 * j, 0.6, 0.01), (240, 0.4, 0.02)], 0.06, 0.0003)
def tvon():
    """an old TV switched on: the CRT thunk and the degauss 'bwong' (a 50 Hz buzz with ringing harmonics), dying away"""
    L = int(1.1 * SR); t = np.arange(L) / SR
    y = sum(a * np.sin(2 * np.pi * 60 * h * t) for h, a in [(1, 1.0), (2, 0.6), (3, 0.4), (5, 0.25), (8, 0.12)]) * np.exp(-t / 0.3) * np.minimum(1, t / 0.005)
    return seq([(modes([(140, 1.0, 0.04), (820, 0.5, 0.01), (2100, 0.3, 0.004)], 0.2) * 0.7, 0), (y / (np.abs(y).max() + 1e-9) * 0.5, 0.02)])
def thud():
    return modes([(68, 1.0, 0.12), (130, 0.8, 0.07), (260, 0.4, 0.03), (520, 0.2, 0.012)], 0.6, 0.002)
def _ramp(a, b, k): return a + (b - a) * (1 - (1 - k) ** 1.8)
CUES = []   # (time, what) for the report
def cue(at, what):
    CUES.append((round(float(at), 2), what)); return at
def boom():
    """the turn's HARD hit: a deep body thump and a sub drop (pure tones)"""
    L = int(1.4 * SR); t = np.arange(L) / SR; f = 38 + 30 * np.exp(-t / 0.08)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45) * np.minimum(1, t / 0.003)
    return seq([(y, 0), (modes([(95, 1.0, 0.08), (180, 0.6, 0.05), (420, 0.3, 0.02)], 0.6, 0.001) * 0.6, 0)])

# --- motif 1: THE KNOCK ---
def dknock(j=1.0):
    """one DIGITAL KNOCK (the program at a computer's door): a clicky wooden tap with a tiny electronic blip after it"""
    L = int(0.03 * SR); t = np.arange(L) / SR
    blip = np.sin(2 * np.pi * 1660 * j * t) * np.minimum(1, t / 0.002) * np.clip((0.03 - t) / 0.006, 0, 1) * 0.28
    return seq([(modes([(1180 * j, 1.0, 0.008), (2240 * j, 0.45, 0.004), (520 * j, 0.7, 0.014), (3150 * j, 0.15, 0.002)], 0.06, 0.0004), 0.0), (blip, 0.012)])
def knock2(at, g=0.3, j=1.0, gap=0.13):   # knock-knock
    place(dknock(j), at, g); place(dknock(j * 1.02), at + gap, g * 0.9)
def doorknock():
    """one blow on a heavy wooden front door: a deep panel boom, the wood's mid knock and a little knuckle crack"""
    return modes([(98, 1.0, 0.07), (215, 0.85, 0.04), (455, 0.6, 0.022), (930, 0.35, 0.009), (1750, 0.15, 0.004)], 0.45, 0.0008)
def echoed(x, delays=((0.23, 0.35), (0.46, 0.16), (0.69, 0.07)), soft=4):
    """a sound with its own softened echoes (an empty hallway)"""
    parts = [(x, 0)] + [(far(x, soft) / (np.abs(far(x, soft)).max() + 1e-9) * g_, d) for d, g_ in delays]; return seq(parts)

# --- motif 2: THE DIAL-UP MODEM ---
def dtmf(digits='9017', on=0.07, off=0.05):
    """touch-tone dialling: each digit two sines together"""
    lo = {'1': 697, '2': 697, '3': 697, '4': 770, '5': 770, '6': 770, '7': 852, '8': 852, '9': 852, '0': 941}
    hi = {'1': 1209, '2': 1336, '3': 1477, '4': 1209, '5': 1336, '6': 1477, '7': 1209, '8': 1336, '9': 1477, '0': 1336}
    parts = []; t0 = 0.0
    for d in digits:
        L = int(on * SR); u = np.arange(L) / SR; e = np.minimum(1, u / 0.004) * np.clip((on - u) / 0.004, 0, 1)
        parts.append(((np.sin(2 * np.pi * lo[d] * u) + np.sin(2 * np.pi * hi[d] * u)) * 0.5 * e, t0)); t0 += on + off
    return seq(parts)
def modem(dur=2.4, answer=True, cut=False):
    """a dial-up MODEM handshake, tones only: the 2100 Hz answer tone (with a phase flip), the 1200/2400 squeal trading
    at 6 Hz, then an FSK warble (continuous phase, 1070/1270 and 2025/2225 Hz); cut = it stops dead"""
    L = int(dur * SR); t = np.arange(L) / SR; f = np.zeros(L); a1 = min(0.7, 0.3 * dur) if answer else 0.0; a2 = a1 + min(0.5, 0.3 * dur)
    f[:int(a1 * SR)] = 2100.0
    sq = (t >= a1) & (t < a2); f[sq] = np.where(np.sin(2 * np.pi * 6 * t[sq]) > 0, 1200.0, 2400.0)
    rest = t >= a2; nb = int(np.ceil((dur - a2) * 300)) + 1; sym = rng.integers(0, 2, nb)
    idx = ((t[rest] - a2) * 300).astype(int); f[rest] = np.where(sym[idx] > 0, 1270.0, 1070.0)
    f2 = np.where(rest, np.where(np.roll(sym, 3)[np.clip(((t - a2) * 300).astype(int), 0, nb - 1)] > 0, 2225.0, 2025.0), 0.0)
    ph = 2 * np.pi * np.cumsum(f) / SR; ph2 = 2 * np.pi * np.cumsum(f2) / SR
    y = np.sin(ph) + 0.7 * np.sin(ph2) * rest
    if answer: y[int(a1 / 2 * SR):int(a1 * SR)] *= -1   # the answer tone's phase reversal
    y = lp(y, 2) * np.minimum(1, t / 0.01) * np.clip((dur - t) / (0.004 if cut else 0.05), 0, 1)
    if cut: y = seq([(y, 0), (modes([(1700, 1.0, 0.004), (600, 0.5, 0.01)], 0.04) * 0.6, dur - 0.005)])
    return y / (np.abs(y).max() + 1e-9)
def dialup(dur=2.8):
    """the full early-2000s connect: a dial tone, touch-tone digits, then the modem handshake"""
    L = int(0.5 * SR); u = np.arange(L) / SR
    dial = (np.sin(2 * np.pi * 350 * u) + np.sin(2 * np.pi * 440 * u)) * 0.4 * np.minimum(1, u / 0.01) * np.clip((0.5 - u) / 0.01, 0, 1)
    return seq([(dial, 0), (dtmf('90173') * 0.7, 0.55), (modem(dur, True) * 0.8, 1.2)])

# --- the photo, the disconnect, the army room, the office ---
def blip(f0=1200, f1=600, d=0.08):
    """the DISCONNECT blip: two short clean beeps falling an octave"""
    parts = []
    for i, f in enumerate([f0, f1]):
        L = int(d * SR); u = np.arange(L) / SR; parts.append((np.sin(2 * np.pi * f * u) * np.minimum(1, u / 0.003) * np.clip((d - u) / 0.006, 0, 1), i * (d + 0.03)))
    return seq(parts)
def scantick(j=1.0):   # one scan line of the photo loading: a soft short tone
    L = int(0.025 * SR); u = np.arange(L) / SR
    return np.sin(2 * np.pi * 880 * j * u) * np.minimum(1, u / 0.002) * np.exp(-u / 0.008)
def powerdown(j=1.0, dur=1.3):
    """a computer POWERING DOWN: the relay clack, then the fan and drive spinning down (sine glides falling, fading)"""
    L = int(dur * SR); u = np.arange(L) / SR; f = (90 + 620 * j * np.exp(-u / (0.35 * dur))); ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.35 * np.sin(2 * ph)) * np.exp(-u / (0.45 * dur)) * np.minimum(1, u / 0.01)
    return seq([(relay(0.8 * j) * 0.6, 0), (y / (np.abs(y).max() + 1e-9) * 0.7, 0.01)])
def klaxon(dur, rate=1.1):
    """a soft two-tone network ALARM: a rising 'whoop' glide each cycle, sine + a little 3rd harmonic"""
    L = int(dur * SR); u = np.arange(L) / SR; ph_ = (u * rate) % 1.0; f = 520 + 380 * ph_
    ph = 2 * np.pi * np.cumsum(f) / SR; y = np.sin(ph) + 0.2 * np.sin(3 * ph)
    return y * np.clip(np.minimum(ph_ / 0.04, (1 - ph_) / 0.08), 0, 1) * np.minimum(1, u / 0.05) * np.clip((dur - u) / 0.3, 0, 1)
def deskphone(dur=1.0):
    """an early-2000s electronic desk phone trill: two tones flipping at 16 Hz, in bursts"""
    L = int(dur * SR); u = np.arange(L) / SR; f = np.where(np.sin(2 * np.pi * 16 * u) > 0, 1150.0, 1450.0)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, u / 0.01) * np.clip((dur - u) / 0.02, 0, 1)
def mailping():
    """an e-mail arrival ping: two soft bell notes"""
    def b_(f):
        L = int(0.6 * SR); u = np.arange(L) / SR; return (np.sin(2 * np.pi * f * u) + 0.2 * np.sin(2 * np.pi * 2 * f * u)) * np.exp(-u / 0.18) * np.minimum(1, u / 0.002)
    return seq([(b_(1318.5), 0), (b_(1760.0), 0.1)])
def clocktick(j=1.0):   # a mantel clock's tick
    return modes([(3050 * j, 1.0, 0.002), (1720 * j, 0.6, 0.003), (640, 0.3, 0.005)], 0.02)
def newssting():
    """a 2000s TV NEWS STING through a small TV speaker (tones only): three rising synth-brass hits and a held chord"""
    def br(f, d):
        L = int(d * SR); u = np.arange(L) / SR; ph = 2 * np.pi * f * u
        return sum(np.sin(k * ph) / k for k in range(1, 6) if f * k < 4000) * np.minimum(1, u / 0.01) * np.exp(-u / (d * 0.6)) * np.clip((d - u) / 0.02, 0, 1)
    parts = [(br(f, 0.16), i * 0.14) for i, f in enumerate([293.7, 349.2, 440.0])]
    parts += [(br(f, 1.0) * 0.6, 0.45) for f in [293.7, 440.0, 587.3, 698.5]]
    y = seq(parts); y = lp(lp(y, 3), 3); y -= lp(y, 120); return y / (np.abs(y).max() + 1e-9)
def jet(dur):
    """a jet heard far off, tone-built: a turbine whine rising and a low engine tone (no noise)"""
    L = int(dur * SR); u = np.arange(L) / SR; x = u / dur; f = 1500 + 700 * x; ph = 2 * np.pi * np.cumsum(f) / SR
    lo = 2 * np.pi * np.cumsum(110 + 25 * x) / SR
    y = 0.5 * np.sin(ph) + 0.25 * np.sin(1.5 * ph) + np.sin(lo) + 0.4 * np.sin(2 * lo)
    return y * np.minimum(1, x * 1.5) * np.clip((dur - u) / 0.4, 0, 1)
def stamp():
    """an official STAMP slammed on paper: a heavy desk thump and the rubber's dull slap"""
    return seq([(modes([(85, 1.0, 0.09), (170, 0.7, 0.05), (360, 0.5, 0.025), (760, 0.3, 0.01)], 0.5, 0.0008), 0),
                (modes([(1150, 1.0, 0.006), (1900, 0.4, 0.004), (520, 0.5, 0.01)], 0.06, 0.0004) * 0.5, 0.004)])

# ---------------- scene plan (from the SCENES table) ----------------
S, E_ = BS, BE
PLACES = {p: [] for p in ['home', 'net', 'fbi']}
def _plan():
    cuts = sorted([(float(t), p) for t, p in SCENES if float(t) < D_]) + [(D_, None)]
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a and where in PLACES:
            if PLACES[where] and abs(PLACES[where][-1][1] - a) < 1e-6: PLACES[where][-1] = (PLACES[where][-1][0], b)   # same place: one bed
            else: PLACES[where].append((a, b))
guard(_plan)
if not any(PLACES.values()): PLACES['home'].append((0.0, D_))
SIL_A = LASTW('run')['e'] + 0.05                   # near-silence after "...who was never really there?"
SIL_B = WT('caught', 'You') - 0.01                 # until the hard hit on "You see"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
fxh = np.zeros_like(fx)                            # a layer NOT gated by the near-silence (the hit)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)
def hushed(t): return SIL_A - 0.5 < t < SIL_B + 0.2

@guard
def beds():
    for a, b in PLACES['home']:   # his home office at dusk: the CRT and computer hum, far London traffic, a mantel clock
        place(fade(hum(b - a + 0.3, 50, 132, wob=0.01), 0.25), a, 0.4 * 0.24)
        bedrec('street', '608157', a, b, 0.08, soft=8)
        t = a + 0.5
        while t < b - 0.2:
            place(clocktick(1.0 if int(t) % 2 else 0.94), t, 0.035); t += 1.0
        t = a + rng.uniform(1.5, 3.0)
        while t < b - 1.0:   # Gary at the keyboard in short bursts (never in the hush)
            if not hushed(t): typing(t, min(b - 0.5, t + rng.uniform(0.6, 1.2)), 5, 7, 0.05)
            t += rng.uniform(4.0, 6.5)
    T_KO, T_DY = WT('run', 'knocked'), WE('run', 'day')
    for a, b in PLACES['net']:    # the army network room: room tone, the server fans (sagging as the network goes down), far phones
        bedrec('office', '750799', a, b, 0.16)
        h = fade(hum(b - a + 0.3, 60, 168, wob=0.012), 0.25); tt = a + np.arange(len(h)) / SR
        sag = np.interp(tt, [T_KO, T_DY, T_DY + 3.0, T_DY + 5.0], [1.0, 0.25, 0.25, 0.8]); place(h * sag, a, 0.4 * 0.3)
        t = a + rng.uniform(1.0, 2.5)
        while t < b - 1.2:
            if not hushed(t): place(far(deskphone(0.9), 3), t, 0.035)
            t += rng.uniform(4.5, 7.5)
        t = a + 0.6
        while t < b - 1.0:
            if not hushed(t): typing(t, min(b - 0.5, t + rng.uniform(0.8, 1.6)), 5, 7, 0.06)
            t += rng.uniform(2.5, 4.0)
    for a, b in PLACES['fbi']:    # the investigators' office: room tone, the printer, mains hum, desk phones, keys
        bedrec('office', '750799', a, b, 0.24); bedrec('office', '262904', a, b, 0.06, soft=6)
        place(fade(hum(b - a + 0.3, 60, 150, wob=0.006), 0.25), a, 0.4 * 0.12)
        t = a + rng.uniform(2.0, 4.0)
        while t < b - 1.2: place(far(deskphone(0.8), 4), t, 0.03); t += rng.uniform(5.0, 8.0)
        t = a + 0.6
        while t < b - 1.0:
            typing(t, min(b - 0.5, t + rng.uniform(0.8, 1.6)), 5, 6, 0.05); t += rng.uniform(3.0, 5.0)
@guard
def whooshes():   # quiet, only on changes of place
    w = rec('whoosh', '848212')
    if w is not None:
        prev = None
        for a, p in SCENES:
            if prev is not None and p != prev and 0.4 < a < D_ and not hushed(a): place(w[:int(1.0 * SR)] * 0.5, a - 0.3, 0.07)
            prev = p

@guard
def s_hook():     # a click and keys on "hacked"; the first soft digital knock-knock on "left the doors"
    place(click(), 0.12, 0.3); typing(WT('hook', 'hacked'), WT('hook', 'looking') - 0.1, 7, 9, 0.12)
    knock2(cue(WT('hook', 'left'), 'hook: KNOCK motif seeded: a soft digital knock-knock on "left the doors"'), 0.22, 1.0, 0.15)
@guard
def s_who():      # a click on "Meet"; keys "night after night"; THE MODEM dialling up on "went looking for it"
    place(click(), WT('who', 'Meet'), 0.28)
    typing(WT('who', 'night'), WT('who', 'went') - 0.2, 6, 9, 0.1)
    place(click(), WT('who', 'went') - 0.15, 0.3)
    place(dialup(2.4), cue(WT('who', 'went'), 'who: the DIAL-UP MODEM (dial tone, digits, handshake) on "went looking for it"'), 0.1)
@guard
def s_trick():    # the program's KNOCKS: sparse, multiplying and faster from "thousands" to "once"; the question's knock-knock
    kn = WT('trick', 'knocked'); th = WT('trick', 'thousands'); on = WE('trick', 'once'); qu = WE('trick', 'question')
    place(click(), WT('trick', 'wrote') + 0.05, 0.25); typing(WT('trick', 'wrote'), kn - 0.1, 7, 9, 0.08)
    cue(kn, 'trick: DIGITAL KNOCKS on "knocked", multiplying and speeding up from "thousands" to "at once"')
    place(dknock(1.0), kn + 0.05, 0.26); place(dknock(1.0), kn + 0.3, 0.24)
    t = th; k = 0
    while t < on:   # rate 4 -> 30 knocks a second, each door a different pitch
        x = (t - th) / max(0.1, on - th); r = 4 + 26 * x ** 1.4
        place(dknock(rng.uniform(0.8, 1.3)), t, (0.16 + 0.08 * x) / np.sqrt(1 + 2 * x)); t += 1 / r; k += 1
    t = on; ask = WT('trick', 'question')
    cue(on, f'trick: {k} knocks to "once", then easing off under "asked each one the same question"')
    while t < ask:
        x = (t - on) / max(0.1, ask - on); place(dknock(rng.uniform(0.9, 1.15)), t, 0.14 * (1 - 0.6 * x)); t += 1 / (8 - 6 * x)
    knock2(cue(qu + 0.03, 'trick: one knock-knock asking "Is your password blank?" (the chime answers "yes")'), 0.3, 1.0)
    place(dknock(0.92), cue(WT('trick', 'door') - 0.05, 'trick: a knock on "No lock on the door"'), 0.22)
    place(click(), WT('trick', 'walked'), 0.3)
    place(modem(1.3, answer=False), cue(WE('trick', 'in') + 0.05, 'trick: a short MODEM connect burst after "walked straight in" (he is in)'), 0.08)
@guard
def s_haul():     # keys; a knock per branch; clicks on "file after file"; the photo LOADING ticks; the MOUSE grabbed; DISCONNECT
    typing(WT('haul', 'got'), WT('haul', 'nearly'), 6, 8, 0.08)
    for i, w in enumerate(['army', 'navy', 'air', 'NASA']):
        place(dknock(1.0 + 0.06 * i), WT('haul', w) - 0.12, 0.2)
    cue(WT('haul', 'army') - 0.12, 'haul: a knock before each branch: army, navy, air force, NASA (score chimes answer)')
    for w, nn_ in [('file', 1), ('file', 2)]: place(click(), WT('haul', w, nn_), 0.28)
    typing(WT('haul', 'hunting'), WT('haul', 'aliens') - 0.1, 7, 10, 0.08)
    ph = WT('haul', 'photo'); ms = WT('haul', 'mouse'); cu = WT('haul', 'cut')
    place(click(), ph - 0.1, 0.3)
    cue(ph + 0.2, 'haul: the photo LOADING line by line (scan ticks quickening) under the theremin, to "cut"')
    t = ph + 0.2; k = 0
    while t < cu - 0.05:
        x = (t - ph) / max(0.1, cu - ph); place(scantick(1 + 0.25 * x), t, 0.1 + 0.05 * x); t += 0.32 - 0.18 * x; k += 1
    cue(ms, 'haul: the MOUSE grabbed (a hard double click) on "mouse"'); place(click(), ms, 0.42); place(click(), ms + 0.09, 0.38)
    place(blip(), cue(cu, 'haul: the DISCONNECT blip + the modem line dropping, cut dead, on "cut him off"'), 0.26)
    place(modem(0.5, answer=False, cut=True), cu - 0.5, 0.07)
@guard
def s_run():      # the army room: COMPUTERS POWERING DOWN one by one + a soft KLAXON; a typed message; one lone unanswered knock
    ko = WT('run', 'knocked'); dy = WE('run', 'day')
    cue(ko, 'run: soft KLAXON and the army computers POWERING DOWN one by one from "knocked out" to "a whole day"')
    place(klaxon(dy + 0.8 - ko), ko + 0.1, 0.07)
    for k, x in enumerate(np.linspace(0, 1, 12)):
        place(powerdown(rng.uniform(0.8, 1.25), rng.uniform(1.0, 1.6)), _ramp(ko + 0.15, dy, x), 0.14 + 0.01 * k)
    me = WT('run', 'message'); mk = WT('run', 'mocking')
    typing(cue(me, 'run: the mocking message typed on "message", enter on "mocking"'), mk - 0.05, 8, 11, 0.12); key(mk, 0.2, enter=True)
    place(dknock(0.85), cue(WT('run', 'there') + 0.05, 'run: one lone KNOCK with no answer on "never really there?"'), 0.2)
@guard
def s_caught():   # the HARD hit; knocks running BACKWARDS down the line on "traced"; e-mail ping; the REAL DOOR KNOCK; door, steps
    yo = cue(WT('caught', 'You'), 'caught: HARD boom on "You see" (end of the hush)')
    placeh(boom(), yo - 0.01, 0.55); placeh(modes([(52, 1.0, 0.3), (110, 0.6, 0.15), (233, 0.35, 0.06), (611, 0.2, 0.02)], 1.2, 0.001), yo, 0.22)
    place(modem(0.8, answer=False), WT('caught', 'remote'), 0.05)
    tr = WT('caught', 'traced'); em = WT('caught', 'email')
    cue(tr, 'caught: knocks running BACKWARDS down the line (falling, quickening) on "traced it straight back" ...')
    for k, x in enumerate(np.linspace(0, 1, 10)): place(dknock(1.35 - 0.5 * x), _ramp(tr, em - 0.1, x), 0.12 + 0.012 * k)
    place(mailping(), cue(em + 0.05, '... to an E-MAIL PING on "email address"'), 0.14)
    kn = WT('caught', 'knocked')
    cue(kn, 'caught: the REAL HEAVY DOOR KNOCK (three blows) on "British police knocked on his door"')
    for i, o in enumerate([0.0, 0.27, 0.54]): place(doorknock(), kn + o, 0.5 + 0.06 * i)
    of = WT('caught', 'Officers')
    cr = rec('creak')
    if cr is not None: place(fade(far(cr[:int(1.2 * SR)], 2), 0.1), of - 0.05, 0.12)
    st = rec('footsteps_hard')
    if st is not None: place(fade(far(st[:int(2.5 * SR)], 2), 0.2), of + 0.2, 0.12)
    ca = WT('caught', 'carried'); cue(ca, 'caught: the computer UNPLUGGED (power-down) on "carried his computer out"')
    place(click(), ca - 0.05, 0.3); place(powerdown(0.7, 1.8), ca, 0.22)
@guard
def s_court():    # the TV on + the NEWS STING; GAVELS escalating; a far jet rising; the STAMP on "blocked it"
    a = BS('court')
    place(tvon(), cue(a + 0.02, 'court: the office TV on (CRT thunk + degauss) on "America called it"'), 0.18)
    place(newssting(), cue(WT('court', 'biggest') - 0.05, 'court: TV NEWS STING on "the biggest military computer hack"'), 0.12)
    for i, (w, nn_) in enumerate([('courts', 1), ('Appeal', 1), ('appeal', 2), ('lost', 1)]):
        place(gavel(), WT('court', w, nn_), 0.24 + 0.05 * i)
    cue(WT('court', 'courts'), 'court: GAVELS escalating on "courts", "Appeal", "appeal", "lost"')
    fl = WT('court', 'flight'); cl = WE('court', 'closer')
    place(jet(cl - fl + 0.6), cue(fl, 'court: a far JET whine rising on "the flight to America kept getting closer"'), 0.05)
    bl = WT('court', 'blocked')
    place(stamp(), cue(bl, 'court: the STAMP + gavel on "blocked it"'), 0.42); place(gavel(), bl + 0.02, 0.2)
@guard
def s_payoff():   # a faint knock with its echo on "locked the door"; the payoff STING boom on the end of "UFO?"
    lk = WT('payoff', 'locked')
    place(echoed(doorknock()), cue(lk, 'payoff: a faint door knock with its echo on "locked the door"'), 0.16)
    place(echoed(doorknock()), lk + 0.3, 0.12)
    lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    placeh(boom(), cue(cd, 'payoff: STING: a low boom on the end of "UFO?" (under the score\'s hit and theremin wobble)'), 0.32)
    knock2(cd + 1.6, 0.12, 1.0, 0.16)

# ---------------- level and mix ----------------
# near-silence before the turn: everything but a whisper of the hum falls away
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = 0.12; gate[max(0, a_ - k):a_] = np.linspace(1, 0.12, a_ - max(0, a_ - k)); ku = int(0.05 * SR); gate[b_ - ku:b_] = np.linspace(0.12, 1, ku)   # opens just before the hit so it lands at full force
mgate = np.clip((gate - 0.12) / 0.88, 0, 1)          # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the theremin and chime motif rides above the score
# as 019: hold the score's RMS about 27 dB under the voice (never above the template level); the motifs ride above it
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
print('scenes:', {p: [(round(a, 2), round(b, 2)) for a, b in v] for p, v in PLACES.items()})
for t_, what in sorted(CUES): print(f'  {t_:7.2f}s  {what}')
