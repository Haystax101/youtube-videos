"""Voice + score + sound design for dark story 019, The Radio Porsche (Kevin Poulsen, Los Angeles 1990: a radio contest
for the hundred-and-second caller; he takes over every phone line into the station so everyone else gets a busy
signal, counts the calls and wins the Porsche; more prizes; a storage unit, the FBI hunt, he phones the agents to taunt
them; a TV tip show's lines go dead; the turn: stop relying on the phones; tackled at a supermarket checkout; fifty-one
months; "caught buying groceries"). Built from 018's mixep.py (same contract, timing helpers, levels, hiss-safe
recording filter, keystroke guards and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating:
  1. THE BELL PHONE RING (tone-built: a clapper trilling at 20 Hz between two steel gongs, old Western Electric style):
     who one ring on "caller", then phone after phone ringing (and rotary dials whirring) from "Thousands of people" to
     "dialling", cut dead on "But Kevin had a trick"; trick ONE clean ring on "two" (the only call that gets through),
     the handset lifted on "picked up"; haul a short cheerful ring on "lucky caller"; run a far ring on "called the
     police", then his ring in the FBI office on "called the agents" (lifted on "chasing", slammed down after "them");
     pivot the TV tip show's phones ringing (through the TV) from "phone in tips", more on "aired", dying one by one on
     "tip lines" and CUT on "dead"; payoff half a ring cut short on "phone call at all".
  2. THE BUSY SIGNAL (score.py's motif.wav, 480 + 620 Hz): here the exchange RELAYS under it, one clack per line as the
     lines are seized (synced to the score's jam), and the modem that does it.
  3. THE RADIO JINGLE (score.py's motif.wav): here the station cheer on "The Porsche was his" and the register on "cash".
  Plus: the MODEM (tone-built handshake: 2100 Hz answer tone, the 1200/2400 squeal, an FSK warble) on "broken into the
  phone company's computers", "took control" and, cut off with a click, on "internet"; keys (typing/450282 slices); a
  car on "second Porsche"; KA-CHING + coins on "cash"; a storage unit's roller door on "opened it"; the TV switching on
  (a CRT thunk and degauss "bwong") on "television"; checkout SCANNER BEEPS; the TACKLE (impact/662271, a body thud,
  tins spilling, a cart crashing); cuffs (cuffs/820259); gavels on "sentenced" and "prison"; the PAYOFF STING: scanner
  beeps on "buying groceries" and a register KA-CHING right on the end of "groceries".
Place beds (SCENES table below, by shot): the STUDIO (quiet room tone, mains hum, the on-air song faint from the
monitors, tone-built), Kevin's ROOM (the computer's fan and hum, far LA traffic street/608157), the car park LOT (street
traffic, birds/809243), the FBI OFFICE (office/750799 room tone, the printer office/262904, mains hum, keyboard
clicks), the SUPERMARKET (crowd/160423 softened, the freezer hum, tone-built muzak from the ceiling, far checkout beeps).
NEAR-SILENCE from the end of "...how do you catch him?" to "You stop relying on the phones": music silent, beds and
effects at 12% (a faint room tone), then a HARD hit on "You" (a tone-built boom under the score's hit, ungated).
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything except the SCENES table is keyed to beat ids and words with fallbacks.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

# ---------------- SCENE MAP: shot start (s) -> place. Retime freely; beds follow it. ----------------
# places: studio (radio station), room (Kevin's bedroom), lot (station car park), fbi (FBI office), market (supermarket)
SCENES = [   # matches the shot list in radio.html (place changes only)
    (0.00, 'lot'), (2.58, 'studio'), (4.43, 'room'), (9.59, 'studio'), (16.05, 'lot'), (17.89, 'studio'),
    (20.29, 'room'), (26.40, 'studio'), (30.42, 'room'), (35.36, 'studio'), (37.99, 'room'), (40.10, 'lot'),
    (42.21, 'studio'), (47.44, 'room'), (50.31, 'fbi'), (56.15, 'room'), (57.88, 'fbi'), (77.44, 'market'),
    (89.81, 'fbi'), (94.65, 'room'), (99.22, 'studio'), (101.69, 'market'),
]

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=19); rng = np.random.default_rng(19)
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



# ---------------- 019's tone-built sounds ----------------
CUES = []   # (time, what) for the report
def cue(at, what):
    CUES.append((round(float(at), 2), what)); return at
def boom():
    """the turn's HARD hit: a deep body thump and a sub drop (pure tones)"""
    L = int(1.4 * SR); t = np.arange(L) / SR; f = 38 + 30 * np.exp(-t / 0.08)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45) * np.minimum(1, t / 0.003)
    return seq([(y, 0), (modes([(95, 1.0, 0.08), (180, 0.6, 0.05), (420, 0.3, 0.02)], 0.6, 0.001) * 0.6, 0)])

# --- motif 1: the BELL PHONE ---
_GONG = {}
def _gong(f):
    if f not in _GONG:   # one steel gong strike: a few inharmonic partials (all under 5 kHz), a long ring
        _GONG[f] = modes([(f, 1.0, 0.32), (f * 2.32, 0.42, 0.11), (f * 3.86, 0.16, 0.05), (f * 0.52, 0.18, 0.2)], 0.7, 0.0004)
    return _GONG[f]
def bellring(dur=1.5, f1=1046.0, f2=1244.0, rate=20.0):
    """one RING of an old bell phone: the clapper hammering two gongs alternately at 20 Hz for dur, then the ring-out"""
    L = int((dur + 0.8) * SR); y = np.zeros(L); k = 0; t = 0.0
    while t < dur:
        g = (0.55 + 0.45 * min(1, t / 0.06)) * rng.uniform(0.85, 1.0); c = _gong(f1 if k % 2 == 0 else f2); s = int(t * SR)
        y[s:s + len(c)] += c[:L - s] * g; t += 1 / rate; k += 1
    return y / (np.abs(y).max() + 1e-9)
def ringphone(at, n_rings=1, g=0.3, dur=1.5, gap=1.4, pitch=1.0, soft=0, what=None):
    """a phone ringing n times (US cadence shortened to dur on / gap off); soft = heard through a wall or a TV"""
    if at is None: return
    if what: cue(at, what)
    for r in range(n_rings):
        x = bellring(dur, 1046.0 * pitch, 1244.0 * pitch)
        if soft: x = far(x, soft); x = x / (np.abs(x).max() + 1e-9)
        place(x, at + r * (dur + gap), g)
def ringcut(at, dur, g=0.3, pitch=1.0, soft=0):
    """a ring CUT short at dur: the gongs stop dead (a 15 ms fade, no ring-out)"""
    x = bellring(dur, 1046.0 * pitch, 1244.0 * pitch)[:int(dur * SR)]
    if soft: x = far(x, soft); x = x / (np.abs(x).max() + 1e-9)
    k = int(0.015 * SR); x[-k:] *= np.linspace(1, 0, k); place(x, at, g)
def pickup():
    """the handset lifted: a plastic clatter off the cradle and the hook switch clicking up"""
    return seq([(modes([(640, 1.0, 0.02), (1480, 0.6, 0.01), (2750, 0.3, 0.005), (210, 0.5, 0.03)], 0.15) * 0.8, 0.0),
                (modes([(2300, 1.0, 0.004), (3500, 0.4, 0.002), (900, 0.5, 0.008)], 0.04) * 0.5, 0.07)])
def hangup():
    """the handset slammed down: a heavy plastic clunk on the cradle and the bells' little tinkle"""
    return seq([(modes([(160, 1.0, 0.05), (420, 0.7, 0.03), (1150, 0.4, 0.01), (2400, 0.2, 0.005)], 0.3, 0.0006), 0.0),
                (_gong(1046.0)[:int(0.5 * SR)] * 0.12, 0.01), (_gong(1244.0)[:int(0.5 * SR)] * 0.08, 0.05)])
def rotary(digits=(4, 1, 7), rate=10.0):
    """a ROTARY DIAL: per digit the wind-up ratchet (fast faint clicks), then the return with one pulse click per
    number at 10 per second over the governor's buzz (a gear tone)"""
    parts = []; t = 0.0
    for d in digits:
        for k in range(6): parts.append((modes([(2900, 1.0, 0.002), (1300, 0.5, 0.003)], 0.015) * 0.18, t + k * 0.035))
        t += 0.3; L = int(d / rate * SR); u = np.arange(L) / SR
        gov = (np.sin(2 * np.pi * 310 * u) + 0.4 * np.sin(2 * np.pi * 620 * u)) * (0.6 + 0.4 * (np.sin(2 * np.pi * 45 * u) > 0)) * 0.08
        parts.append((gov * np.minimum(1, u / 0.01) * np.clip((d / rate - u) / 0.01, 0, 1), t))
        for k in range(d): parts.append((modes([(1850, 1.0, 0.004), (3100, 0.35, 0.002), (680, 0.5, 0.008)], 0.03) * 0.55, t + k / rate))
        t += d / rate + 0.25
    return seq(parts)

# --- the exchange and the modem ---
def relay(j=1.0):
    """a telephone exchange RELAY clacking over: a sharp metal tick on a small body"""
    return modes([(2200 * j, 1.0, 0.006), (3400 * j, 0.45, 0.003), (900 * j, 0.6, 0.01), (240, 0.4, 0.02)], 0.06, 0.0003)
def modem(dur=2.4, answer=True, cut=False):
    """a 1990 MODEM handshake, tones only: the 2100 Hz answer tone (with a phase flip), the 1200/2400 squeal trading
    at 6 Hz, then a 300-baud FSK warble (continuous phase, 1070/1270 and 2025/2225 Hz); cut = it stops dead"""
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

# --- the station, the TV, the storage unit, the supermarket ---
def tvon():
    """an old TV switched on: the CRT thunk and the degauss 'bwong' (a 60 Hz buzz with ringing harmonics), dying away"""
    L = int(1.1 * SR); t = np.arange(L) / SR
    y = sum(a * np.sin(2 * np.pi * 60 * h * t) for h, a in [(1, 1.0), (2, 0.6), (3, 0.4), (5, 0.25), (8, 0.12)]) * np.exp(-t / 0.3) * np.minimum(1, t / 0.005)
    return seq([(modes([(140, 1.0, 0.04), (820, 0.5, 0.01), (2100, 0.3, 0.004)], 0.2) * 0.7, 0), (y / (np.abs(y).max() + 1e-9) * 0.5, 0.02)])
def rollerdoor(dur=1.6):
    """a storage unit's ROLLER DOOR going up: a run of steel slat clanks over a low rolling rumble tone"""
    L = int((dur + 0.5) * SR); u = np.arange(L) / SR; parts = []
    rum = (np.sin(2 * np.pi * 62 * u) + 0.5 * np.sin(2 * np.pi * 124 * u * (1 + 0.01 * np.sin(2 * np.pi * 3 * u)))) * np.minimum(1, u / 0.1) * np.clip((dur - u) / 0.2, 0, 1) * 0.35
    parts.append((rum, 0)); t = 0.05
    while t < dur:
        j = rng.uniform(0.9, 1.1)
        parts.append((modes([(410 * j, 1.0, 0.05), (980 * j, 0.6, 0.03), (1730 * j, 0.35, 0.015), (2650 * j, 0.15, 0.008)], 0.2) * rng.uniform(0.35, 0.7), t))
        t += rng.uniform(0.07, 0.11)
    parts.append((modes([(180, 1.0, 0.1), (520, 0.6, 0.05), (1300, 0.3, 0.02)], 0.5), dur))   # it hits the top
    return seq(parts)
def scanbeep(j=1.0):
    """a 1991 checkout SCANNER BEEP: a short clean square-ish tone"""
    L = int(0.11 * SR); t = np.arange(L) / SR; f = 1880 * j
    return (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 3 * f * t)) * np.minimum(1, t / 0.003) * np.clip((0.11 - t) / 0.008, 0, 1)
def tins(n_=6):
    """tins and jars spilling off the belt: hollow tin knocks, a glass clink, rolling away"""
    parts = []; t = 0.0
    for k in range(n_):
        j = rng.uniform(0.85, 1.2)
        spec = [(870 * j, 1.0, 0.06), (2050 * j, 0.5, 0.03), (3300 * j, 0.2, 0.015), (330 * j, 0.5, 0.04)] if k % 3 else [(1650 * j, 1.0, 0.12), (3900 * j, 0.3, 0.05), (2440 * j, 0.4, 0.08)]
        parts.append((modes(spec, 0.35, 0.0005) * rng.uniform(0.4, 1.0) * (1 - 0.07 * k), t)); t += rng.uniform(0.05, 0.16)
    return seq(parts)
def cart():
    """a shopping cart slammed: a wire-basket rattle (many small steel modes) on a hollow frame clang"""
    parts = [(modes([(260, 1.0, 0.12), (610, 0.7, 0.08), (1340, 0.4, 0.04)], 0.6, 0.0005), 0)]
    for k in range(10):
        j = rng.uniform(0.8, 1.25); parts.append((modes([(1900 * j, 1.0, 0.02), (3100 * j, 0.4, 0.01), (950 * j, 0.5, 0.03)], 0.1) * rng.uniform(0.2, 0.5), 0.01 + k * rng.uniform(0.015, 0.03)))
    return seq(parts)
def thud():
    """a body hitting the floor: low damped modes"""
    return modes([(68, 1.0, 0.12), (130, 0.8, 0.07), (260, 0.4, 0.03), (520, 0.2, 0.012)], 0.6, 0.002)
def speakermusic(seconds, mel, bass, bpm, offset=0.0, amp=0.3, small=True):
    """music from a speaker (tones only): sine-bell melody over plucked bass; small = a little speaker (no lows, soft top)"""
    q = 60 / bpm; L = int(seconds * SR); y = np.zeros(L + SR * 2); cyc = sum(d for _, d in mel) * q; t = -(offset % cyc)
    def note(f, at, dur, a, dec):
        s = int(at * SR)
        if s >= L or at < 0: return
        n_ = int(min(dur + 0.4, 2.0) * SR); u = np.arange(n_) / SR
        z = (np.sin(2 * np.pi * f * u) + 0.3 * np.sin(2 * np.pi * 2 * f * u) * np.exp(-u / 0.1)) * np.exp(-u / dec) * np.minimum(1, u / 0.004) * a
        y[s:s + n_] += z[: len(y) - s]
    F_ = lambda k: 440 * 2 ** ((k - 69) / 12)
    while t < seconds:
        tb = t
        for k_, d in mel:
            if k_: note(F_(k_), tb, d * q, amp, 0.3)
            tb += d * q
        nb = max(1, int(round((tb - t) / (2 * q))))
        for i in range(nb): note(F_(bass[i % len(bass)]), t + i * 2 * q, 2 * q, 0.5, 0.22)
        t = tb
    y = y[:L]
    if small: y = lp(lp(y, 3), 3); y -= lp(y, 120)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
# the ON-AIR song (original, an upbeat E minor pop line) and the supermarket MUZAK (original, a slow G major lilt)
ONAIR = ([(76, .5), (79, .5), (81, 1), (79, .5), (76, .5), (74, 1), (76, .5), (79, .5), (83, 1), (81, 1), (79, .5), (76, .5), (74, .5), (71, .5), (76, 2)], [40, 40, 36, 36, 45, 45, 47, 47], 120)
MUZAK = ([(71, 1.5), (74, .5), (79, 2), (78, 1), (76, 1), (74, 2), (0, 1), (72, 1), (76, 1.5), (74, .5), (72, 1), (71, 1), (69, 3), (0, 1)], [43, 50, 47, 50, 48, 52, 50, 45], 84)

def _ramp(a, b, k): return a + (b - a) * (1 - (1 - k) ** 1.8)

# ---------------- scene plan (from the SCENES table) ----------------
S, E_ = BS, BE
PLACES = {p: [] for p in ['studio', 'room', 'lot', 'fbi', 'market']}
def _plan():
    cuts = sorted([(float(t), p) for t, p in SCENES if float(t) < D_]) + [(D_, None)]
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a and where in PLACES:
            if PLACES[where] and abs(PLACES[where][-1][1] - a) < 1e-6: PLACES[where][-1] = (PLACES[where][-1][0], b)   # same place: one bed
            else: PLACES[where].append((a, b))
guard(_plan)
if not any(PLACES.values()): PLACES['studio'].append((0.0, D_))
SIL_A = LASTW('pivot')['e'] + 0.05                 # near-silence after "...how do you catch him?"
SIL_B = WT('caught', 'You') - 0.01                 # until the hard hit on "You stop relying on the phones"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
fxh = np.zeros_like(fx)                            # a layer NOT gated by the near-silence (the hit)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)

@guard
def beds():
    for a, b in PLACES['studio']:   # the radio studio: quiet room tone, mains hum, the on-air song faint from the monitors
        place(fade(hum(b - a + 0.3, 60, 118, wob=0.006), 0.25), a, 0.4 * 0.16)
        mel, bass, bpm = ONAIR; place(fade(speakermusic(b - a + 0.3, mel, bass, bpm, a, small=True), 0.4), a, 0.4 * 0.14)
    for a, b in PLACES['room']:     # Kevin's bedroom: the computer's fan and hum, far LA traffic through the window
        place(fade(hum(b - a + 0.3, 60, 142, wob=0.01), 0.25), a, 0.4 * 0.22)
        bedrec('street', '608157', a, b, 0.07, soft=8)
    for a, b in PLACES['lot']:      # the station car park by day: LA traffic, a few birds
        bedrec('street', '608157', a, b, 0.24, soft=3); bedrec('birds', '809243', a, b, 0.08, soft=4)
    for a, b in PLACES['fbi']:      # the FBI office: room tone, the printer, mains hum, keyboard clicks
        bedrec('office', '750799', a, b, 0.24); bedrec('office', '262904', a, b, 0.06, soft=6)
        place(fade(hum(b - a + 0.3, 60, 150, wob=0.006), 0.25), a, 0.4 * 0.12)
        t = a + 0.6
        while t < b - 1.0:   # someone typing at the next desk, in short bursts (never in the hush)
            if not (SIL_A - 0.5 < t < SIL_B + 0.2): typing(t, min(b - 0.5, t + rng.uniform(0.8, 1.6)), 5, 6, 0.06)
            t += rng.uniform(3.0, 5.0)
    for a, b in PLACES['market']:   # the supermarket: shoppers, the freezer hum, muzak from the ceiling, far checkout beeps
        bedrec('crowd', '160423', a, b, 0.26, soft=3)
        place(fade(hum(b - a + 0.3, 60, 96, wob=0.008), 0.25), a, 0.4 * 0.14)
        mel, bass, bpm = MUZAK; place(fade(speakermusic(b - a + 0.3, mel, bass, bpm, a, small=True), 0.5), a, 0.4 * 0.16)
        t = a + rng.uniform(0.4, 1.2)
        while t < b - 0.3:
            place(far(scanbeep(rng.uniform(0.98, 1.02)), 3), t, 0.05); t += rng.uniform(0.9, 2.4)
@guard
def whooshes():   # quiet, only on changes of place
    w = rec('whoosh', '848212')
    if w is not None:
        prev = None
        for a, p in SCENES:
            if prev is not None and p != prev and 0.4 < a < D_ and not (SIL_A - 0.3 < a < SIL_B + 0.3): place(w[:int(1.0 * SR)] * 0.5, a - 0.3, 0.07)
            prev = p

@guard
def s_hook():     # the studio: the hook's busy line is the score's; a far ring that never gets answered under "lucky"
    ringcut(cue(WT('hook', 'wasnt'), 'hook: a far ring cut dead on "wasn\'t even lucky"'), 0.9, 0.1, 1.0, 4)
@guard
def s_who():      # MOTIF 1: one ring on "caller"; phones ringing and dials whirring from "Thousands" to "dialling"
    ringphone(WT('who', 'caller') + 0.1, 1, 0.2, 1.0, what='who: one bell ring on "caller"')
    th = cue(WT('who', 'Thousands'), 'who: phones ringing, more and more, rotary dials whirring, to "dialling"'); end = S('trick') + 0.08
    place(rotary((4, 1, 7)), WT('who', 'grabbed'), 0.14); place(rotary((2, 9)), WT('who', 'started') - 0.1, 0.12)
    for k in range(7):   # each phone a little different in pitch, closer together, all cut on "But"
        at = _ramp(th, end - 0.6, k / 6); p = 1 + 0.04 * ((k * 3) % 7 - 3); dur = max(0.3, min(1.3, end - at))
        ringcut(at, dur, 0.16 + 0.02 * k, p, soft=2 if k % 2 else 0)
    place(relay(0.9), end - 0.02, 0.22); cue(end, 'trick: all the rings CUT on "But Kevin had a trick"')
@guard
def s_trick():    # keys and the MODEM on "broken into"; relays as the lines are seized; ONE ring on "two"; the pickup
    br = WT('trick', 'broken')
    typing(cue(WT('trick', 'secretly'), 'trick: keys, then the MODEM handshake on "phone company\'s computers"'), br + 0.5, 6, 8, 0.12)
    place(modem(2.0), WT('trick', 'phone'), 0.13)
    tc = WT('trick', 'took'); ev = WT('trick', 'Everyone')
    place(modem(1.6, answer=False, cut=True), cue(tc - 0.3, 'trick: the modem warbles as he takes control'), 0.08)
    for k, x in enumerate(np.linspace(0, 1, 12)):   # one relay per seized line, synced to the score's busy JAM
        place(relay(rng.uniform(0.92, 1.08)), tc + (ev + 0.3 - tc) * (1 - (1 - x) ** 1.8) - 0.01, 0.2 + 0.01 * k)
    cue(tc, 'trick: an exchange RELAY clacks for every line seized (12, with the busy jam)')
    co = WT('trick', 'counted'); two = WT('trick', 'two')
    for k, x in enumerate(np.linspace(0, 1, 8)): place(relay(1.3), co + (two - co) * (1 - (1 - x) ** 1.6), 0.08 + 0.01 * k)   # the tally
    ringphone(WE('trick', 'two') + 0.02, 1, 0.34, 0.5, what='trick: ONE clean ring on "two" (the only call that gets through)')
    place(pickup(), cue(WT('trick', 'picked') + 0.1, 'trick: the handset lifted on "picked up"'), 0.35)
    ch = rec('cheer', '675103')
    if ch is not None: place(fade(far(ch[int(0.5 * SR):int(2.6 * SR)], 3), 0.3), cue(WT('trick', 'Porsche') + 0.3, 'trick: the studio cheers "The Porsche was his"'), 0.4 * 0.22)
@guard
def s_haul():     # a car on "second Porsche"; KA-CHING + coins on "cash"; a cheerful ring on "lucky caller"
    x = slice_('car', '429405', 19.0, 23.0, 0.4)
    if x is not None: place(far(x, 3) / (np.abs(far(x, 3)).max() + 1e-9), cue(WT('haul', 'Porsche') - 0.1, 'haul: a car pulls round on "second Porsche"'), 0.12)
    ca = cue(WT('haul', 'cash'), 'haul: KA-CHING + coins on "cash"'); place(kaching(), ca - 0.05, 0.3); place(coins(6), ca + 0.25, 0.14)
    ringphone(WE('haul', 'caller') - 0.1, 1, 0.16, 0.45, 1.03, what='haul: a short cheerful ring after "lucky caller"')
@guard
def s_run():      # the roller door on "opened it"; a far ring on "police"; HIS ring in the FBI office, lifted, slammed down
    place(rollerdoor(1.3), cue(WT('run', 'opened') - 0.25, 'run: the storage unit\'s roller door goes up on "opened it"'), 0.22)
    place(rotary((9, 1, 1)), WT('run', 'called') - 0.2, 0.1)
    ringphone(WT('run', 'police') + 0.15, 1, 0.12, 0.9, 0.97, soft=3, what='run: a far ring on "called the police"')
    ca = WT('run', 'called', 2); ag = WT('run', 'chasing')
    ringphone(ca - 0.1, 1, 0.28, max(0.5, ag - ca - 0.05), 0.94, what='run: HIS ring in the FBI office on "called the agents"')
    place(pickup(), cue(ag + 0.05, 'run: the agent lifts the handset on "chasing him"'), 0.3)
    place(hangup(), cue(LASTW('run')['e'] + 0.02, 'run: the line slammed down after "taunt them"'), 0.32)
@guard
def s_pivot():    # the TV on; the tip show's phones ringing through it, dying on "tip lines", CUT on "dead"
    place(tvon(), cue(WT('pivot', 'television'), 'pivot: the TV switches on (CRT thunk + degauss) on "television"'), 0.22)
    ph = WT('pivot', 'phone'); ai = WT('pivot', 'aired'); tl_ = WT('pivot', 'lines'); de = WT('pivot', 'dead')
    cue(ph, 'pivot: the tip show\'s phones ring through the TV, more on "aired"'); cue(tl_, 'pivot: the TV phones die one by one from "tip lines"')
    starts = [ph + 0.05, ph + 0.6, WT('pivot', 'night'), WT('pivot', 'story'), ai, ai + 0.3]
    for k, at in enumerate(starts):
        stop = tl_ + 0.25 * k if k < len(starts) - 1 else de   # they drop out one by one, the last one on "dead"
        if stop - at > 0.2: ringcut(at, stop - at, 0.12 + 0.015 * k, 1 + 0.05 * ((k * 2) % 5 - 2), soft=3)
    place(relay(0.8), cue(de, 'pivot: the line CUT on "dead" (the lone busy line is the score\'s)'), 0.3)
@guard
def s_caught():   # the HARD hit on "You" (ungated); scanner beeps from "went to pay"; the TACKLE; cuffs
    yo = cue(WT('caught', 'You'), 'caught: HARD boom on "You stop relying on the phones" (end of the hush)')
    placeh(boom(), yo - 0.01, 0.55); placeh(modes([(52, 1.0, 0.3), (110, 0.6, 0.15), (233, 0.35, 0.06), (611, 0.2, 0.02)], 1.2, 0.001), yo, 0.22)
    wh = WT('caught', 'When'); ta = WT('caught', 'tackled')
    cue(wh, 'caught: the checkout SCANNER beeps his groceries, faster, to "tackled"')
    for k, x in enumerate(np.linspace(0, 1, 6)): place(scanbeep(), _ramp(wh, ta - 0.25, x), 0.2 + 0.02 * k)
    cue(ta, 'caught: the TACKLE (impact, body thud, cart crash, tins spilling) on "tackled"')
    im = rec('impact', '662271')
    if im is not None: place(fade(im[:int(1.0 * SR)], 0.05), ta - 0.02, 0.3)
    place(thud(), ta + 0.02, 0.45); place(cart(), ta + 0.06, 0.3); place(tins(7), ta + 0.25, 0.22)
    cu = rec('cuffs', '820259')
    if cu is not None: place(fade(cu[:int(1.2 * SR)], 0.05), cue(WT('caught', 'agents', 2) - 0.1, 'caught: cuffs on "for the agents"'), 0.22)
@guard
def s_court():    # gavels on "sentenced" and "prison"; a modem squeal cut off on "internet"
    place(gavel(), cue(WT('court', 'sentenced'), 'court: gavel on "sentenced"'), 0.3)
    place(gavel(), cue(WT('court', 'prison'), 'court: gavel on "prison"'), 0.38)
    it = WT('court', 'internet'); place(modem(0.9, answer=True, cut=True), cue(it - 0.55, 'court: a modem squeal CUT OFF on "internet"'), 0.09)
@guard
def s_payoff():   # half a ring cut on "phone call at all"; scanner beeps on "buying groceries"; the KA-CHING payoff sting
    ringcut(cue(WT('payoff', 'phone', 2), 'payoff: half a ring CUT short on "phone call at all"'), max(0.3, WT('payoff', 'at') - WT('payoff', 'phone', 2)), 0.16)
    place(scanbeep(), cue(WT('payoff', 'buying') + 0.05, 'payoff: STING: scanner beeps on "buying groceries" ...'), 0.26)
    gr = WT('payoff', 'groceries'); place(scanbeep(), gr + 0.05, 0.28)
    kc = cue(WE('payoff', 'groceries') + 0.03, '... and the register KA-CHING on the end of "groceries"'); place(kaching(), kc, 0.36); place(coins(4), kc + 0.3, 0.1)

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
print('scenes:', {p: [(round(a, 2), round(b, 2)) for a, b in v] for p, v in PLACES.items()})
for t_, what in sorted(CUES): print(f'  {t_:7.2f}s  {what}')
