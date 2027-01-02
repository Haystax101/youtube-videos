"""Voice + score + sound design for dark story 022, The Christmas Hacker (Kevin Mitnick, 1994-95: hidden inside the phone
network, rerouting his calls so every trace leads elsewhere; the Christmas Day break-in at Tsutomu Shimomura's San Diego
home computer and the mocking voicemails; the trace to a mobile phone modem near Raleigh; the night hunt with a radio
scanner, hot and cold, to one apartment; the FBI knock at two in the morning; the nuclear-war-by-whistling claim; he
ends up paid to teach security). Built from 021's mixep.py (same contract, timing helpers, levels, hiss-safe recording
filter, keystroke guards and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating:
  1. THE MODEM (tone-built, Kevin's hiding place and his weapon): hook a far, faint data warble seeded under "spent
     years invisible"; who his first full handshake on "a laptop plugged into a mobile phone" (keypad digits, the
     2100 Hz answer tone, the two-tone warble, the training chirps); trick the call REROUTED on "reroute his own calls"
     (digits and a cascade of exchange relays clacking over), then "traced him": a ringback, more relays, a second
     ring further away and a dead-line blip on "somewhere else"; quick connects on "Apple" and "Motorola" and data on
     "credit card numbers"; xmas the BIG handshake (the break-in) on "broke into the home computer", data on "copied
     his files"; turn the line live again under "while he was online", CUT DEAD by the first knock; payoff a clean,
     quick legitimate connect on "paid him to break into them", and the last dead-line blip and dial tone after "top?".
  2. THE PHONE (tone-built): hook a sleigh-bell jingle on "Christmas Day"; xmas the sleigh bells again on "Christmas Day",
     then Shimomura's home phone ringing on "A voice left him", the ANSWERING MACHINE picking up (relay click, tape
     motor hum under the message) and its BEEP just before "Ah Tsutomu", the machine clicking off after "son"; hunt a
     ringback that dies on each false lead ("internet", "clue", "different city"), each further away; court the
     2600 Hz WHISTLE on "whistling" and a PAY PHONE (coins dropping, a dial tone) on "pay phone"; one muffled ring cut
     short on "kept away from any phone".
  3. THE SCANNER (tone-built, the hunter's ear): hook a single far beep seeded on "find him"; lot scenes a soft squelch
     now and then; turn the scanner switched on (click, squelch) on "radio scanner", slow cold beeps under "listening
     for that one phone", then HOT AND COLD: from "Like a game of hot and cold" the beeps speed up (0.8 s apart to
     machine-gun fast) and climb in pitch, and become a STEADY TONE on "apartment", cut dead.
  Key hits: the HARD boom on "You see"; three FIRM DOOR KNOCKS on "knocked" (they cut the modem), a door creak on
  "door"; a deep boom on "nuclear war"; a CELL DOOR clang on "locked up"; a drip of time (slow clock) under "solitary";
  the PAYOFF STING (an ungated low boom right as "top?" ends, under score.py's hit and wound-down music box).
Place beds (SCENES table below, by shot): ROOM (Kevin's Raleigh hideout flat at night: the PC fan and 60 Hz mains, the
modem's idle relay ticks, a far car on a wet road street/608157 softened, his keys), COT (Shimomura's sunny San Diego beach
cottage: surf/457149 + sea/342878 recordings softened, gulls/717880, a ceiling fan's motor and blade swish as tones, a
ticking clock), LOT (the Raleigh apartment complex at night in February: wind in pines wind/877970 softened, a far dog
(tone-built bark), a car idling (tone-built engine), the scanner's squelch), FBI (office/750799 room tone, the printer
office/262904, mains hum, desk phones, keys).
NEAR-SILENCE from the end of "...disappear inside the phone network?" to "You see": music silent, beds and effects at
12% (a faint room tone), then a HARD hit on "You" (a tone-built boom under the score's hit, ungated).
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything except the SCENES table is keyed to beat ids and words with fallbacks.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

# ---------------- SCENE MAP: shot start (s) -> place. Retime freely; beds follow it. ----------------
# places: room (Kevin's Raleigh hideout flat, night), cot (Shimomura's San Diego beach cottage, sunny), lot (the Raleigh
# apartment complex at night, winter), fbi (investigators' office)
SCENES = [   # final shot list (hack.html); times after 68.5 include the 1.2 s gap before "You see"
    (0.00, 'fbi'), (4.13, 'cot'), (5.63, 'room'), (11.11, 'fbi'), (14.24, 'room'), (26.63, 'fbi'), (29.84, 'room'),
    (38.76, 'cot'), (52.00, 'room'), (54.04, 'cot'), (60.16, 'cot'), (63.23, 'fbi'), (65.33, 'lot'), (69.82, 'room'),
    (76.24, 'cot'), (79.81, 'lot'), (93.31, 'lot'), (95.27, 'fbi'), (98.78, 'lot'), (100.81, 'fbi'), (106.71, 'fbi'),
    (116.50, 'room'),
]

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=22); rng = np.random.default_rng(22)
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



# ---------------- tone-built sounds (019/020's) ----------------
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

def dtmf(digits='9017', on=0.07, off=0.05):
    """touch-tone dialling: each digit two sines together"""
    lo = {'1': 697, '2': 697, '3': 697, '4': 770, '5': 770, '6': 770, '7': 852, '8': 852, '9': 852, '0': 941}
    hi = {'1': 1209, '2': 1336, '3': 1477, '4': 1209, '5': 1336, '6': 1477, '7': 1209, '8': 1336, '9': 1477, '0': 1336}
    parts = []; t0 = 0.0
    for d in digits:
        L = int(on * SR); u = np.arange(L) / SR; e = np.minimum(1, u / 0.004) * np.clip((on - u) / 0.004, 0, 1)
        parts.append(((np.sin(2 * np.pi * lo[d] * u) + np.sin(2 * np.pi * hi[d] * u)) * 0.5 * e, t0)); t0 += on + off
    return seq(parts)
def blip(f0=1200, f1=600, d=0.08):
    """the DISCONNECT blip: two short clean beeps falling an octave"""
    parts = []
    for i, f in enumerate([f0, f1]):
        L = int(d * SR); u = np.arange(L) / SR; parts.append((np.sin(2 * np.pi * f * u) * np.minimum(1, u / 0.003) * np.clip((d - u) / 0.006, 0, 1), i * (d + 0.03)))
    return seq(parts)
def powerdown(j=1.0, dur=1.3):
    """a computer POWERING DOWN: the relay clack, then the fan and drive spinning down (sine glides falling, fading)"""
    L = int(dur * SR); u = np.arange(L) / SR; f = (90 + 620 * j * np.exp(-u / (0.35 * dur))); ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.35 * np.sin(2 * ph)) * np.exp(-u / (0.45 * dur)) * np.minimum(1, u / 0.01)
    return seq([(relay(0.8 * j) * 0.6, 0), (y / (np.abs(y).max() + 1e-9) * 0.7, 0.01)])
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
def stamp():
    """an official STAMP slammed on paper: a heavy desk thump and the rubber's dull slap"""
    return seq([(modes([(85, 1.0, 0.09), (170, 0.7, 0.05), (360, 0.5, 0.025), (760, 0.3, 0.01)], 0.5, 0.0008), 0),
                (modes([(1150, 1.0, 0.006), (1900, 0.4, 0.004), (520, 0.5, 0.01)], 0.06, 0.0004) * 0.5, 0.004)])

# --- motif 1: THE PHONE (tones only) ---
def tone(fs, dur, att=0.005, rel=0.01, amp=0.4):
    L = int(dur * SR); t = np.arange(L) / SR; e = np.minimum(1, t / att) * np.clip((dur - t) / rel, 0, 1)
    return sum(np.sin(2 * np.pi * f * t) for f in fs) * amp * e
def ringus(rings=1, on=1.0, off=0.7):
    """the US ringback heard down the line (440 + 480 Hz)"""
    return seq([(tone((440, 480), on, 0.01, 0.02), r * (on + off)) for r in range(rings)])
def dialtone(dur=0.6): return tone((350, 440), dur, 0.01, 0.03)
def connect():
    """the call picked up at the far end: a line click and two short rising beeps"""
    return seq([(modes([(1500, 1.0, 0.003), (520, 0.5, 0.008)], 0.03) * 0.5, 0), (tone((880,), 0.07, 0.003, 0.01, 0.5), 0.04),
                (tone((1320,), 0.1, 0.003, 0.02, 0.5), 0.13)])
def pickup():
    """a handset lifted off its cradle: a plastic clack and a low body knock"""
    return modes([(160, 1.0, 0.03), (420, 0.6, 0.015), (1900, 0.5, 0.004), (3100, 0.3, 0.002)], 0.2)
def hangup():
    """the handset put down: a plastic clack on the cradle and the hook switch"""
    return seq([(modes([(130, 1.0, 0.04), (380, 0.7, 0.02), (1500, 0.4, 0.004)], 0.25), 0), (modes([(2400, 1.0, 0.003), (800, 0.5, 0.006)], 0.04) * 0.5, 0.06)])
def call(at, digits, rings, ring_on, conn_at, g=0.3, what='call'):
    """one CALL: the handset up, touch-tone digits, the US ringback (rings x ring_on), connect at conn_at"""
    if at is None: return
    cue(at, what); place(pickup(), at - 0.12, g * 0.7)
    d = dtmf(digits, 0.06, 0.04) * 0.55; place(d, at, g * 0.55); t = at + len(d) / SR + 0.08
    if rings > 0 and conn_at - t > 0.3:
        r = ringus(rings, ring_on, 0.45); r = r[:int(max(0.2, conn_at - t - 0.05) * SR)]; place(fade(r, 0.01), t, g * 0.5)
    place(connect(), conn_at, g * 0.8)
def clunk():
    """the LOCK: a heavy steel latch slamming shut, a deep thump with a short metal ring"""
    a = modes([(48, 1.0, 0.25), (96, 0.8, 0.14), (210, 0.6, 0.06), (520, 0.5, 0.025), (1150, 0.35, 0.012), (2400, 0.2, 0.05), (3270, 0.12, 0.04)], 1.0, 0.0008)
    b = modes([(140, 1.0, 0.03), (900, 0.5, 0.008), (2100, 0.3, 0.004)], 0.15)
    return seq([(b * 0.5, 0), (a, 0.05)])
def celldoor():
    """a CELL DOOR clanging shut: a big steel door slam with a long low metal ring, and the bolt"""
    a = modes([(55, 1.0, 0.5), (110, 0.8, 0.35), (233, 0.6, 0.25), (587, 0.35, 0.2), (1243, 0.2, 0.12), (1871, 0.12, 0.08)], 2.0, 0.001)
    return seq([(a, 0), (clunk() * 0.5, 0.45)])
def gavel():
    """a gavel on its block: a hard hardwood crack over a deeper bench thump"""
    return modes([(95, 0.9, 0.09), (190, 0.6, 0.05), (640, 0.7, 0.018), (1180, 0.6, 0.010), (2050, 0.45, 0.006), (3300, 0.25, 0.004)], 0.5, 0.0005)
def doorknock():
    """one blow on a heavy wooden front door: a deep panel boom, the wood's mid knock and a little knuckle crack"""
    return modes([(98, 1.0, 0.07), (215, 0.85, 0.04), (455, 0.6, 0.022), (930, 0.35, 0.009), (1750, 0.15, 0.004)], 0.45, 0.0008)
def chirp(up=True):
    """a message SENT / file uploaded: a quick clean sine sweep"""
    L = int(0.16 * SR); u = np.arange(L) / SR; f = (700 + 1100 * u / 0.16) if up else (1600 - 800 * u / 0.16)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, u / 0.005) * np.clip((0.16 - u) / 0.04, 0, 1)
def datachirps(dur):
    """data on the line: a scatter of short soft data blips (tones)"""
    parts = []; t = 0.0
    while t < dur:
        f = rng.choice([1046, 1318, 1568, 2093]); L = int(0.03 * SR); u = np.arange(L) / SR
        parts.append((np.sin(2 * np.pi * f * u) * np.minimum(1, u / 0.002) * np.exp(-u / 0.01), t)); t += rng.uniform(0.06, 0.2)
    return seq(parts)

# --- motif 1: THE MODEM (tones only, every partial under 3.5 kHz) ---
def sine(f, dur, att=0.004, rel=0.01, amp=0.5):
    L = int(dur * SR); u = np.arange(L) / SR
    return np.sin(2 * np.pi * f * u) * amp * np.minimum(1, u / att) * np.clip((dur - u) / rel, 0, 1)
def warble(dur, pairs=((1070, 1270), (2025, 2225)), baud=300, amp=0.35):
    """modem data as FSK: two carriers each hopping between their mark and space tones on random bits (phase-continuous)"""
    L = int(dur * SR); u = np.arange(L) / SR; y = np.zeros(L); spb = max(1, int(SR / baud))
    for lo, hi in pairs:
        bits = rng.integers(0, 2, L // spb + 2); f = np.where(np.repeat(bits, spb)[:L] > 0, hi, lo)
        y += np.sin(2 * np.pi * np.cumsum(f) / SR)
    return y / len(pairs) * amp * np.minimum(1, u / 0.01) * np.clip((dur - u) / 0.02, 0, 1)
def training(dur=0.5):
    """the 'bong' and training chirps: falling and rising sine sweeps over a held two-tone beat"""
    L = int(dur * SR); u = np.arange(L) / SR
    sweep = np.sin(2 * np.pi * np.cumsum(600 + 2400 * ((u * 7) % 1)) / SR) * 0.5
    beat = 0.35 * (np.sin(2 * np.pi * 1800 * u) + np.sin(2 * np.pi * 600 * u)) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * u))
    return (sweep + beat) * 0.45 * np.minimum(1, u / 0.01) * np.clip((dur - u) / 0.03, 0, 1)
def handshake(scale=1.0, digits=True):
    """a 1994 modem HANDSHAKE (tones only): keypad digits, the 2100 Hz answer tone with its phase flips, the bong, the
    two-tone FSK warble, the training chirps and a last high warble; scale stretches or squeezes it"""
    parts = []; t = 0.0
    if digits: d = dtmf('5551994', 0.05 * scale, 0.035 * scale) * 0.5; parts.append((d, 0)); t = len(d) / SR + 0.1 * scale
    at = sine(2100, 0.55 * scale, 0.01, 0.02, 0.4); k = int(0.45 * 0.55 * scale * SR); at[k:] *= -1   # the phase reversal
    parts.append((at, t)); t += 0.6 * scale
    parts.append((sine(1100, 0.12 * scale, 0.003, 0.03, 0.45) * np.exp(-np.arange(int(0.12 * scale * SR)) / SR / 0.06), t)); t += 0.15 * scale   # bong
    parts.append((warble(0.5 * scale, ((980, 1180), (1650, 1850))), t)); t += 0.5 * scale
    parts.append((training(0.45 * scale), t)); t += 0.45 * scale
    parts.append((warble(0.4 * scale, ((2400, 2600), (1200, 1400)), baud=600, amp=0.3), t))
    return seq(parts)
def relaycascade(n_=6, dur=1.0):
    """an exchange REROUTING a call: relays clacking over one after another, accelerating"""
    parts = []; t = 0.0
    for i in range(n_):
        parts.append((relay(rng.uniform(0.85, 1.15)) * rng.uniform(0.6, 1.0), t)); t += dur / n_ * (1.3 - 0.6 * i / max(1, n_ - 1))
    return seq(parts)
# --- motif 2: THE PHONE ---
def phonering(dur=1.0):
    """a 1990s home phone's electronic ring: two tones warbling at 20 Hz (cleaner and lower than the office trill)"""
    L = int(dur * SR); u = np.arange(L) / SR; f = np.where(np.sin(2 * np.pi * 20 * u) > 0, 950.0, 1200.0)
    return 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, u / 0.01) * np.clip((dur - u) / 0.02, 0, 1)
def machinebeep():
    """the ANSWERING MACHINE beep: a clean 1 kHz tone, 0.4 s"""
    return sine(1000, 0.4, 0.004, 0.01, 0.6)
def tapemotor(dur):
    """the answering machine's tape motor under the message: a low steady hum with a slow capstan wobble (tones)"""
    L = int(dur * SR); u = np.arange(L) / SR; w = 1 + 0.01 * np.sin(2 * np.pi * 1.7 * u)
    ph = 2 * np.pi * 120 * np.cumsum(w) / SR; y = np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(2 * np.pi * 7.5 * np.cumsum(w) / SR * 40)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25 * np.minimum(1, u / 0.05) * np.clip((dur - u) / 0.05, 0, 1)
def jingle(dur=1.2, rate=9.0):
    """SLEIGH BELLS (tones only): clusters of small bells, inharmonic partials kept under 5 kHz, shaken in a soft rhythm"""
    parts = []; t = 0.0; i = 0
    while t < dur:
        for _ in range(int(rng.integers(2, 5))):
            f = rng.uniform(2100, 3000)
            b = modes([(f, 1.0, 0.05), (f * 1.52, 0.5, 0.03), (f * 0.51, 0.25, 0.08)], 0.25, 0.0004) if f * 1.52 < 5000 else modes([(f, 1.0, 0.05), (f * 0.51, 0.3, 0.08)], 0.25)
            parts.append((b * rng.uniform(0.3, 0.8) * (1.0 if i % 2 == 0 else 0.6), t + rng.uniform(0, 0.02)))
        t += 1 / rate; i += 1
    y = seq(parts); u = np.arange(len(y)) / SR; return y * np.clip((dur + 0.2 - u) / 0.4, 0, 1)
def whistle2600(dur=0.9):
    """a WHISTLE climbing to the 2600 Hz phone-line tone (a pure sine with a little vibrato, held, then let go)"""
    L = int(dur * SR); u = np.arange(L) / SR; f = 1700 + 900 * (1 - np.exp(-u / 0.12)); f = f * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * u) * np.minimum(1, u / 0.3))
    return 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, u / 0.03) * np.clip((dur - u) / 0.12, 0, 1)
def softwhistle(dur=0.7):   # a lighter, falling whistle for the payoff's echo
    L = int(dur * SR); u = np.arange(L) / SR; f = 2200 - 500 * u / dur
    return 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, u / 0.04) * np.clip((dur - u) / 0.2, 0, 1)
def coin(j=1.0):
    """a coin dropping into a PAY PHONE: a bright metal tink and the box's clunk"""
    return seq([(modes([(2300 * j, 1.0, 0.03), (3400 * j, 0.5, 0.015), (1250 * j, 0.4, 0.02)], 0.15, 0.0003), 0),
                (modes([(180, 1.0, 0.03), (520, 0.5, 0.01)], 0.1) * 0.5, 0.07)])
# --- motif 3: THE SCANNER ---
def sbeep(f=1650, d=0.06):
    """one scanner signal beep: a clean square-ish tone (odd partials under 5 kHz)"""
    L = int(d * SR); u = np.arange(L) / SR; y = sum(np.sin(2 * np.pi * f * k * u) / k for k in (1, 3) if f * k < 5000)
    return y * 0.45 * np.minimum(1, u / 0.002) * np.clip((d - u) / 0.004, 0, 1)
def squelch():
    """the scanner's squelch: the carrier click and a quick falling sine chirp (no noise)"""
    L = int(0.07 * SR); u = np.arange(L) / SR; f = 1400 * np.exp(-u / 0.03) + 300
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / 0.03) * np.minimum(1, u / 0.002)
    return seq([(modes([(1900, 1.0, 0.002), (700, 0.5, 0.005)], 0.02) * 0.5, 0), (y * 0.6, 0.005)])
def hotcold(a, b, i0=0.8, i1=0.07, f0=1500, f1=2100, g=0.3):
    """HOT AND COLD: beeps from a to b, the gap shrinking i0 -> i1 (exponentially) and the pitch climbing f0 -> f1"""
    t = a; k = 0
    while t < b:
        x = (t - a) / max(0.1, b - a); gap = i0 * (i1 / i0) ** (x ** 1.3); f = f0 + (f1 - f0) * x
        place(sbeep(f, min(0.06, gap * 0.55)), t, g * (0.7 + 0.3 * x)); t += gap; k += 1
    return k
# --- the lot and the cottage (tones only) ---
def dogbark(j=1.0):
    """a far DOG barking twice: a harmonic voice gliding down (formants by partial weights), softened by distance"""
    def one():
        d = 0.16; L = int(d * SR); u = np.arange(L) / SR; f0 = 520 * j * (1 - 0.35 * u / d); ph = 2 * np.pi * np.cumsum(f0) / SR
        y = sum(a * np.sin(h * ph) for h, a in [(1, 0.6), (2, 1.0), (3, 0.8), (4, 0.4), (5, 0.25)])
        return y * np.minimum(1, u / 0.008) * np.exp(-u / 0.06)
    return far(seq([(one(), 0), (one() * 0.8, 0.28)]), 8)
def idle(seconds):
    """a CAR IDLING across the lot: firing pulses at ~24 Hz as low harmonics with a slow lumpy wander"""
    L = int(seconds * SR); u = np.arange(L) / SR; w = 1 + 0.03 * np.sin(2 * np.pi * 0.4 * u) + 0.015 * np.sin(2 * np.pi * 1.3 * u)
    ph = 2 * np.pi * 24 * np.cumsum(w) / SR; y = sum(a * np.sin(h * ph + h) for h, a in [(1, 0.5), (2, 1.0), (3, 0.6), (4, 0.4), (6, 0.2), (8, 0.1)])
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def ceilingfan(seconds):
    """a CEILING FAN: the motor's low hum and the blades' soft swish as a 160 Hz tone pulsing 2.4 times a second"""
    L = int(seconds * SR); u = np.arange(L) / SR
    y = 0.5 * np.sin(2 * np.pi * 100 * u) + 0.25 * np.sin(2 * np.pi * 200 * u) + 0.6 * np.sin(2 * np.pi * 160 * u + 0.3 * np.sin(2 * np.pi * 2.4 * u)) * (0.55 + 0.45 * np.sin(2 * np.pi * 2.4 * u) ** 2)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25

# ---------------- scene plan (from the SCENES table) ----------------
S, E_ = BS, BE
PLACES = {p: [] for p in ['room', 'cot', 'lot', 'fbi']}
def _plan():
    cuts = sorted([(float(t), p) for t, p in SCENES if float(t) < D_]) + [(D_, None)]
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a and where in PLACES:
            if PLACES[where] and abs(PLACES[where][-1][1] - a) < 1e-6: PLACES[where][-1] = (PLACES[where][-1][0], b)   # same place: one bed
            else: PLACES[where].append((a, b))
guard(_plan)
if not any(PLACES.values()): PLACES['room'].append((0.0, D_))
SIL_A = LASTW('hunt')['e'] + 0.05                  # near-silence after "...disappear inside the phone network?"
SIL_B = WT('turn', 'You') - 0.01                   # until the hard hit on "You see"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
fxh = np.zeros_like(fx)                            # a layer NOT gated by the near-silence (the hit)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)
def hushed(t): return SIL_A - 0.5 < t < SIL_B + 0.2
HUNT_A = WT('turn', 'scanner') - 0.2; HUNT_B = WE('turn', 'apartment') + 1.2   # the scanner's run: no stray squelches in it

@guard
def beds():
    for a, b in PLACES['room']:   # Kevin's hideout at night: PC fan + 60 Hz mains, the modem's idle relay, a far wet car, keys
        place(fade(hum(b - a + 0.3, 60, 140, wob=0.01), 0.25), a, 0.4 * 0.22)
        bedrec('street', '608157', a, b, 0.08, soft=8)
        t = a + rng.uniform(1.0, 2.5)
        while t < b - 0.8:   # the modem's idle relay ticking now and then
            if not hushed(t): place(relay(0.7), t, 0.025)
            t += rng.uniform(3.0, 5.0)
        t = a + rng.uniform(1.5, 3.0)
        while t < b - 1.0:   # Kevin at the keyboard in short bursts (never in the hush)
            if not hushed(t): typing(t, min(b - 0.5, t + rng.uniform(0.6, 1.2)), 5, 8, 0.05)
            t += rng.uniform(3.5, 6.0)
    for a, b in PLACES['cot']:    # the sunny beach cottage: surf and sea recordings, gulls, the ceiling fan, a ticking clock
        bedrec('surf', '457149', a, b, 0.16, soft=4); bedrec('sea', '342878', a, b, 0.08, soft=6)
        bedrec('gulls', '717880', a, b, 0.07, soft=4)
        place(fade(ceilingfan(b - a + 0.3), 0.3), a, 0.4 * 0.12)
        t = a + 0.5
        while t < b - 0.2:
            if not hushed(t): place(clocktick(1.0 if int(t) % 2 else 0.94), t, 0.028)
            t += 1.0
    for a, b in PLACES['lot']:    # the Raleigh lot at night in February: wind in pines, a far dog, a car idling, squelch
        bedrec('wind', '877970', a, b, 0.14, soft=8)
        place(fade(idle(b - a + 0.3), 0.5), a, 0.4 * 0.1)
        t = a + rng.uniform(1.0, 2.5)
        while t < b - 1.0:
            if not hushed(t) and not (HUNT_A - 1 < t < HUNT_B): place(dogbark(rng.uniform(0.9, 1.1)), t, 0.05)
            t += rng.uniform(6.0, 10.0)
        t = a + rng.uniform(0.8, 2.0)
        while t < b - 0.5:
            if not hushed(t) and not (HUNT_A - 0.5 < t < HUNT_B): place(squelch(), t, 0.04)
            t += rng.uniform(2.5, 4.5)
    for a, b in PLACES['fbi']:    # the investigators' office: room tone, the printer, mains hum, desk phones, keys
        bedrec('office', '750799', a, b, 0.24); bedrec('office', '262904', a, b, 0.06, soft=6)
        place(fade(hum(b - a + 0.3, 60, 150, wob=0.006), 0.25), a, 0.4 * 0.12)
        t = a + rng.uniform(1.5, 3.0)
        while t < b - 1.2:
            if not hushed(t): place(far(deskphone(0.8), 4), t, 0.03)
            t += rng.uniform(5.0, 8.0)
        t = a + 0.6
        while t < b - 1.0:
            if not hushed(t): typing(t, min(b - 0.5, t + rng.uniform(0.8, 1.6)), 5, 6, 0.05)
            t += rng.uniform(3.0, 5.0)
@guard
def whooshes():   # quiet, only on changes of place
    w = rec('whoosh', '848212')
    if w is not None:
        prev = None
        for a, p in SCENES:
            if prev is not None and p != prev and 0.4 < a < D_ and not hushed(a): place(w[:int(1.0 * SR)] * 0.5, a - 0.3, 0.07)
            prev = p

@guard
def s_hook():     # a far data warble seeded; SLEIGH BELLS on "Christmas Day"; a single far scanner beep on "find him"
    place(far(warble(1.0), 3), cue(WT('hook', 'spent'), 'hook: MODEM seeded: a far, faint data warble under "spent years invisible"'), 0.06)
    place(jingle(1.1), cue(WT('hook', 'Christmas') - 0.05, 'hook: gentle SLEIGH BELLS on "Christmas Day"'), 0.1)
    placeh(boom(), cue(WT('hook', 'robbed'), 'hook: a low boom on "robbed" (the music box cut dead)'), 0.22)
    place(sbeep(1500, 0.07), cue(WT('hook', 'find') + 0.1, 'hook: SCANNER seeded: one far beep on "find him"'), 0.08)
@guard
def s_who():      # a click on "Meet"; keys "kept hacking"; the first full MODEM HANDSHAKE on "laptop plugged into a mobile phone"
    place(click(), WT('who', 'Meet'), 0.22)
    place(thud(), WT('who', 'vanished'), 0.12)
    typing(WT('who', 'kept'), WT('who', 'laptop') - 0.1, 6, 9, 0.09)
    hs = handshake(0.75); at = cue(WT('who', 'plugged'), 'who: the first full MODEM HANDSHAKE on "a laptop plugged into a mobile phone"')
    place(fade(hs[:int((BS('trick') + 0.3 - at) * SR)], 0.02), at, 0.17)
@guard
def s_trick():    # REROUTED (digits + relay cascade); traced: ring, relays, a further ring, dead line; connects; data on numbers
    re_ = WT('trick', 'reroute'); ca = WE('trick', 'calls')
    place(dtmf('1800', 0.05, 0.035) * 0.5, cue(re_, 'trick: the call REROUTED: digits and a cascade of exchange relays on "reroute his own calls"'), 0.14)
    place(relaycascade(7, max(0.6, ca - re_ - 0.3)), re_ + 0.35, 0.2)
    tr = WT('trick', 'traced'); so = WT('trick', 'somewhere'); el = WE('trick', 'else')
    place(ringus(1, 0.5), cue(tr - 0.05, 'trick: "traced him": a ringback, relays, a second ring further away, a DEAD-LINE blip on "somewhere else"'), 0.12)
    place(relaycascade(4, 0.5), tr + 0.5, 0.16); place(far(ringus(1, 0.45), 4), so - 0.05, 0.08); place(blip(), el - 0.1, 0.14)
    for w in ['Apple', 'Motorola']:
        place(connect(), cue(WT('trick', w) + 0.15, f'trick: a quick modem CONNECT on "{w}"'), 0.16)
    typing(WT('trick', 'took'), WT('trick', 'twenty'), 7, 9, 0.08)
    tw = WT('trick', 'twenty'); place(datachirps(WE('trick', 'numbers') - tw), cue(tw, 'trick: data blips streaming under "twenty thousand credit card numbers"'), 0.08)
@guard
def s_xmas():     # SLEIGH BELLS; the BIG handshake (break-in); data "copied"; the phone rings; ANSWERING MACHINE; beep before "Ah"
    place(jingle(1.4), cue(WT('xmas', 'Christmas') - 0.05, 'xmas: SLEIGH BELLS again on "Christmas Day"'), 0.12)
    br = WT('xmas', 'broke'); sh = WT('xmas', 'Shimomura')
    hs = handshake(1.0, digits=False); at = cue(br + 0.15, 'xmas: the BIG MODEM HANDSHAKE (the break-in) on "broke into the home computer"')
    place(fade(hs[:int((sh + 0.2 - at) * SR)], 0.03), at, 0.2)
    co = WT('xmas', 'copied'); place(datachirps(WE('xmas', 'files') - co + 0.2), cue(co, 'xmas: data blips on "copied his files"'), 0.1)
    typing(co, WE('xmas', 'files'), 8, 10, 0.08)
    vo = WT('xmas', 'voice'); ah = WT('xmas', 'Ah'); so = WE('xmas', 'son')
    cue(vo, 'xmas: his HOME PHONE rings on "A voice left him", the ANSWERING MACHINE picks up')
    place(phonering(0.8), vo - 0.1, 0.12); place(phonering(0.8), vo + 0.9, 0.1)
    place(relay(0.6), ah - 0.75, 0.2)   # the machine's relay picks up
    place(machinebeep(), cue(ah - 0.47, 'xmas: the ANSWERING-MACHINE BEEP just before "Ah Tsutomu"'), 0.2)
    place(tapemotor(so - ah + 0.3), cue(ah - 0.05, 'xmas: the tape motor hum under the message'), 0.05)
    place(hangup(), cue(so + 0.1, 'xmas: the machine clicks off after "son"'), 0.18)
@guard
def s_hunt():     # a ringback dying on each false lead, each further away; keys
    typing(BS('hunt') + 0.3, WT('hunt', 'internet'), 6, 8, 0.07)
    for i, (w, n_) in enumerate([('internet', 1), ('clue', 1), ('city', 1)]):
        t = WT('hunt', w, n_); place(far(ringus(1, 0.4), 2 + 3 * i), t, 0.12 - 0.025 * i); place(far(blip(), 2 + 2 * i), t + 0.5, 0.1 - 0.02 * i)
    cue(WT('hunt', 'internet'), 'hunt: a ringback that dies on each false lead ("internet", "clue", "different city"), each further away')
@guard
def s_turn():     # HARD boom "You"; the phone SHOUTS; scanner on; slow beeps; HOT AND COLD to a steady tone; modem online; KNOCKS
    yo = cue(WT('turn', 'You'), 'turn: HARD boom on "You see" (end of the hush)')
    placeh(boom(), yo - 0.01, 0.55); placeh(modes([(52, 1.0, 0.3), (110, 0.6, 0.15), (233, 0.35, 0.06), (611, 0.2, 0.02)], 1.2, 0.001), yo, 0.22)
    sh = WT('turn', 'shout')
    place(seq([(warble(0.35, ((1800, 2000),), baud=200, amp=0.4), 0), (sbeep(1900, 0.05), 0.4), (sbeep(1900, 0.05), 0.5)]),
          cue(sh, 'turn: the mobile phone SHOUTS into the air (a burst of signal tones) on "shout"'), 0.12)
    tr = WT('turn', 'traced'); place(datachirps(WE('turn', 'Carolina') - tr), tr, 0.06)
    sc = WT('turn', 'scanner'); li = WT('turn', 'Like'); ap = WT('turn', 'apartment'); ae = WE('turn', 'apartment')
    place(click(), cue(sc, 'turn: the SCANNER switched on (click, squelch) on "radio scanner", slow cold beeps under "listening"'), 0.3)
    place(squelch(), sc + 0.08, 0.14)
    t = WT('turn', 'listening')
    while t < li - 0.3: place(sbeep(1450, 0.07), t, 0.17); t += 0.85
    k = hotcold(li, ap, 0.8, 0.065, 1450, 2100, 0.32)
    cue(li, f'turn: HOT AND COLD: {k} scanner beeps speeding up 0.8 s -> 0.065 s apart and climbing in pitch, "Like" to "apartment"')
    st = sine(2100, ae - ap + 0.55, 0.003, 0.004, 0.45)
    placeh(st, cue(ap, 'turn: the scanner locks on: a STEADY TONE on "apartment", cut dead'), 0.22)
    wh = WT('turn', 'while'); kn = WT('turn', 'knocked'); k1 = kn + 0.12
    place(fade(warble(k1 - wh + 0.3), 0.01)[:int((k1 - wh) * SR)], cue(wh, 'turn: the MODEM live again under "while he was online", CUT DEAD by the first knock'), 0.09)
    cue(k1, 'turn: three FIRM DOOR KNOCKS on "knocked"')
    for i, o in enumerate([0.0, 0.28, 0.56]): placeh(doorknock(), k1 + o, 0.5 + 0.05 * i)
    cr = rec('creak', '590171') if rec('creak', '590171') is not None else rec('creak')
    if cr is not None: place(fade(far(cr[:int(1.0 * SR)], 2), 0.08), cue(WT('turn', 'door') + 0.2, 'turn: a door creak on "door"'), 0.1)
@guard
def s_court():    # boom "nuclear war"; the 2600 Hz WHISTLE; a PAY PHONE; the CELL DOOR on "locked up"; a slow clock; one muffled ring cut short
    placeh(boom(), cue(WT('court', 'war'), 'court: a deep boom on "nuclear war"'), 0.25)
    wh = WT('court', 'whistling'); place(whistle2600(0.9), cue(wh, 'court: a WHISTLE climbing to the 2600 Hz line tone on "whistling"'), 0.14)
    pa = WT('court', 'pay'); cue(pa, 'court: a PAY PHONE on "pay phone": coins drop, a dial tone')
    place(coin(1.0), pa, 0.22); place(coin(1.07), pa + 0.14, 0.18); place(fade(dialtone(0.5), 0.1), pa + 0.35, 0.06)
    lo = WT('court', 'locked'); placeh(celldoor(), cue(lo, 'court: a CELL DOOR clang on "locked up"'), 0.38)
    so = WT('court', 'solitary'); t = so
    while t < WT('court', 'phone', 2) - 0.6: place(clocktick(0.9), t, 0.04); t += 1.2   # time crawling in solitary
    ph = WT('court', 'phone', 2); place(far(phonering(0.35), 5), cue(ph, 'court: one muffled ring CUT SHORT on "kept away from any phone"'), 0.08)
@guard
def s_payoff():   # keys "security company"; a clean legit connect on "break into them"; a soft whistle; the STING; the last blip and dial tone
    typing(WT('payoff', 'security'), WT('payoff', 'company') + 0.4, 7, 9, 0.07)
    br = WT('payoff', 'break'); place(handshake(0.4, digits=False)[:int(0.9 * SR)], cue(br - 0.3, 'payoff: a quick, clean legitimate modem connect on "paid him to break into them"'), 0.08)
    place(connect(), WE('payoff', 'them'), 0.16)
    place(softwhistle(0.6), cue(WT('payoff', 'whistle'), 'payoff: a soft falling whistle echo on "whistle"'), 0.07)
    lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    placeh(boom(), cue(cd, 'payoff: STING: a low boom right as "top?" ends (under the score\'s hit and the wound-down music box)'), 0.32)
    t = cue(cd + 0.5, 'payoff: the line goes dead: a disconnect blip, then a dial tone fading')
    place(blip(), t, 0.12); place(fade(dialtone(1.2), 0.4), t + 0.3, 0.05)

# ---------------- level and mix ----------------
# near-silence before the turn: everything but a whisper of the hum falls away
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = 0.12; gate[max(0, a_ - k):a_] = np.linspace(1, 0.12, a_ - max(0, a_ - k)); ku = int(0.05 * SR); gate[b_ - ku:b_] = np.linspace(0.12, 1, ku)   # opens just before the hit so it lands at full force
mgate = np.clip((gate - 0.12) / 0.88, 0, 1)          # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the hold-music and chime motif rides above the score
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
