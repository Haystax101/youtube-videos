"""Voice + score + sound design for dark story 023, The ATM Heist (Ercan Findikoglu, "Predator", a hacker in Turkey who
deleted the limits on prepaid debit cards; on one night crews in New York and around the world emptied cash machines,
card in, pin in, take the cash, again, while he watched a live dashboard; forty million dollars; then the crew showed off
(photos with cash, watches, a Mercedes), the cash-machine cameras had filmed them, one was arrested at a diner with
almost a million dollars; Predator arrested in Germany, eight years; most of the money never found). Built from 022's
mixep.py (same contract, timing helpers, levels, hiss-safe recording filter, keystroke guards and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating:
  1. THE CASH MACHINE (tone-built: keypad beeps, the card throat motor, the dispenser whirr with its bill-pick clacks and
     the shutter): hook ONE machine paying out under "robbed cash machines all over the world" (card in, four beeps, the
     whirr) and a last "thank you" double beep on "single one"; trick a DECLINED double bonk on "limit" and a dispenser
     that stops short on "so much money", then the close-up insert from "Now one card": card in, quick pin, a full
     payout on "pay out", again on "again and again", a third on "forever"; run the synced transaction on "Card in, pin
     in, take the cash, and do it again", then the MONTAGE: dozens of machines near and far, accelerating, from "In New
     York" to "backpacks"; the dashboard logging every withdrawal (counter ticks climbing in pitch) under "watched it all
     live"; one far, lonely beep with no payout on "vanished?"; turn the cameras' evidence: three keypad beeps heard
     back off the CCTV on "at work"; payoff an EMPTY whirr (no bills) on "never found", quick beeps "beat the banks'
     computers", and the machine's shutter closing and one last beep after "it?".
  2. THE BILL COUNTER (tone-built flutter of paper ticks over a small motor): hook a short count on "world"; trick the
     payouts; run "take the cash", the montage, the BIGGEST count on "forty million dollars", cut dead on "no trail";
     turn a count on "piles of money", the police counting "almost a million dollars" at the diner, a short flick on
     "pile of cash"; payoff a slow, soft count on "hidden the cash".
  3. THE CAMERA SHUTTER (recorded camera/561772 + 478191, the turn's sound): seeded as one far CCTV click on "machine after
     machine"; turn a single shutter on "showing off", a BURST on "posed for photos" with a flash whine, the CCTV freeze
     click on "filmed them", a big shutter on "taken a photo"; payoff the LAST shutter on "their own photos" with an echo.
  Key hits: a HARD boom on "You see" (end of the hush); a car-fob chirp, door thunk and engine rev on "Mercedes"; the
  diner door bell, a police radio and a cutlery clatter on "Police arrested", handcuffs, a far siren; a TV news sting;
  cuffs on "arrested in Germany", a far jet "sent to America"; gavels "guilty" and "one by one"; a low boom on "dead"; a
  CELL DOOR on "eight years"; the PAYOFF STING (an ungated low boom right as "it?" ends).
Place beds (SCENES table below): STREET (New York at night: far traffic street/608157 + street/727877 softened, a cash
machine's idle hum as tones, a car passing now and then), ATM (the close-up insert: the machine's hum close, the street
lower), EMPTY (the emptier street at "vanished?": wind/877970 softened, the far traffic thinner), APT (the Istanbul flat at
night: the PC's fan and 50 Hz mains, the far city softened, a ferry horn far off on the Bosphorus, laptop keys), BAR (the
neon bar wall: crowd/160423 softened, a muffled four-on-the-floor bass from inside, tone-built), OFFICE (investigators:
office/750799 room tone, printer office/262904, mains hum, desk phones, keys), DINER (crowd/160423 close, cutlery and cup
clinks, tone-built), COURT (a quiet courtroom: office/667042 softened, a slow clock, paper rustles paper/414555).
NEAR-SILENCE from the end of "...already vanished?" to "You see": music silent, beds and effects at HUSH (4%), then a
HARD hit on "You" (ungated).
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything except the SCENES table is keyed to beat ids and words with fallbacks.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

# ---------------- SCENE MAP: shot start (s) -> place. Retime freely to the final cuts; beds follow it. ----------------
# places: street (New York at night), atm (cash-machine close-up), empty (the emptier street), apt (Predator's Istanbul
# flat at night), bar (the neon bar wall), office (investigators, CCTV, news TV), diner (New York diner), court,
# hush (no bed: the near-silence before "You see")
SCENES = [
    (0.15, 'street'), (5.62, 'apt'), (18.00, 'atm'), (22.18, 'apt'), (26.11, 'street'), (29.80, 'apt'), (34.63, 'street'),
    (37.97, 'apt'), (42.52, 'street'), (45.79, 'atm'), (47.67, 'street'), (56.18, 'apt'), (64.44, 'empty'), (69.10, 'hush'),
    (70.36, 'bar'), (79.88, 'office'), (82.35, 'diner'), (86.32, 'office'), (93.07, 'office'), (99.01, 'court'),
    (107.69, 'street'), (109.62, 'bar'), (114.31, 'diner'),
]
HUSH = 0.04   # bed/effect level in the near-silence (the music goes to zero); gap RMS target <= -60 dBFS

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=23); rng = np.random.default_rng(23)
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
def clunk():
    """the LOCK: a heavy steel latch slamming shut, a deep thump with a short metal ring"""
    a = modes([(48, 1.0, 0.25), (96, 0.8, 0.14), (210, 0.6, 0.06), (520, 0.5, 0.025), (1150, 0.35, 0.012), (2400, 0.2, 0.05), (3270, 0.12, 0.04)], 1.0, 0.0008)
    b = modes([(140, 1.0, 0.03), (900, 0.5, 0.008), (2100, 0.3, 0.004)], 0.15)
    return seq([(b * 0.5, 0), (a, 0.05)])
def celldoor():
    """a CELL DOOR clanging shut: a big steel door slam with a long low metal ring, and the bolt"""
    a = modes([(55, 1.0, 0.5), (110, 0.8, 0.35), (233, 0.6, 0.25), (587, 0.35, 0.2), (1243, 0.2, 0.12), (1871, 0.12, 0.08)], 2.0, 0.001)
    return seq([(a, 0), (clunk() * 0.5, 0.45)])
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
def idle(seconds):
    """a CAR IDLING across the lot: firing pulses at ~24 Hz as low harmonics with a slow lumpy wander"""
    L = int(seconds * SR); u = np.arange(L) / SR; w = 1 + 0.03 * np.sin(2 * np.pi * 0.4 * u) + 0.015 * np.sin(2 * np.pi * 1.3 * u)
    ph = 2 * np.pi * 24 * np.cumsum(w) / SR; y = sum(a * np.sin(h * ph + h) for h, a in [(1, 0.5), (2, 1.0), (3, 0.6), (4, 0.4), (6, 0.2), (8, 0.1)])
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25

# ---------------- tone-built sounds for 023 ----------------
def env_(L, att, rel):
    u = np.arange(L) / SR; d = L / SR; return np.minimum(1, u / max(1e-4, att)) * np.clip((d - u) / max(1e-4, rel), 0, 1)
def motor(dur, f0, f1, harm=((1, 1.0), (2, 0.6), (3, 0.35), (4, 0.2)), whine=None, amp=0.5, att=0.03, rel=0.05):
    """an electric MOTOR spinning: a harmonic tone gliding f0 -> f1 with a little wobble, an optional gear whine"""
    L = int(dur * SR); u = np.arange(L) / SR; f = f0 + (f1 - f0) * np.minimum(1, u / max(0.05, dur * 0.4))
    f = f * (1 + 0.006 * np.sin(2 * np.pi * 7 * u)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(a * np.sin(h * ph) for h, a in harm)
    if whine: y += 0.25 * np.sin(whine / max(1, f0) * ph)
    return y / (np.abs(y).max() + 1e-9) * amp * env_(L, att, rel)
def atmkey(f=1180, d=0.09):
    """one CASH-MACHINE KEYPAD press: a stiff metal key click and the beep (a square-ish tone, partials under 4 kHz)"""
    L = int(d * SR); u = np.arange(L) / SR; y = sum(np.sin(2 * np.pi * f * k * u) / k for k in (1, 3) if f * k < 4000) * 0.45 * env_(L, 0.002, 0.006)
    return seq([(modes([(1900, 1.0, 0.002), (3100, 0.4, 0.0015), (420, 0.5, 0.006)], 0.03) * 0.35, 0), (y, 0.004)])
def pin(n_=4, gap=0.17, f=1180, jit=0.03):
    """a PIN typed in: n key beeps, human-irregular, then the longer double ENTER beep"""
    parts = []; t = 0.0
    for i in range(n_): parts.append((atmkey(f), t)); t += gap * rng.uniform(1 - jit * 4, 1 + jit * 4)
    parts.append((atmkey(f, 0.07), t + 0.03)); parts.append((atmkey(f * 1.26, 0.12), t + 0.14))
    return seq(parts)
def declined():
    """the machine says NO: two low square-ish bonks"""
    def b_(f, d):
        L = int(d * SR); u = np.arange(L) / SR; return sum(np.sin(2 * np.pi * f * k * u) / k for k in (1, 3, 5)) * 0.4 * env_(L, 0.004, 0.03)
    return seq([(b_(420, 0.16), 0), (b_(330, 0.26), 0.2)])
def thankyou():
    """the transaction done: a bright rising double beep"""
    return seq([(atmkey(1180, 0.07), 0), (atmkey(1568, 0.11), 0.11)])
def cardin():
    """a CARD going in: the plastic tick at the throat, the reader's motor pulling it in, the seating clunk"""
    return seq([(modes([(2300, 1.0, 0.002), (1200, 0.5, 0.003), (300, 0.4, 0.008)], 0.03) * 0.5, 0),
                (motor(0.38, 150, 230, whine=1150, amp=0.4, att=0.02, rel=0.08), 0.04),
                (modes([(180, 1.0, 0.03), (620, 0.6, 0.012), (1500, 0.3, 0.004)], 0.15) * 0.55, 0.42)])
def cardout():
    """the card pushed back out: the reader motor in reverse and a small tick"""
    return seq([(motor(0.3, 230, 160, whine=1050, amp=0.35, att=0.02, rel=0.06), 0), (modes([(2100, 1.0, 0.002), (700, 0.4, 0.005)], 0.03) * 0.4, 0.3)])
def billtick(j=1.0, a=1.0):   # one bill riffling past a roller: a dry paper tick (damped modes, nothing above 4 kHz)
    return modes([(1650 * j, 1.0, 0.0035), (2650 * j, 0.45, 0.0022), (430, 0.45, 0.007), (980 * j, 0.3, 0.004)], 0.03) * a
def flutter(dur, rate=26.0, rate1=None, motor_g=0.25):
    """THE BILL COUNTER: a fast flutter of paper ticks over the counting motor (tones only); rate1 ramps the speed"""
    rate1 = rate1 or rate; parts = []; t = 0.0
    while t < dur:
        x = t / max(0.05, dur); parts.append((billtick(rng.uniform(0.97, 1.03), rng.uniform(0.6, 1.0)), t)); t += 1 / (rate + (rate1 - rate) * x)
    y = seq(parts); y = y / (np.abs(y).max() + 1e-9) * 0.5
    m_ = motor(dur + 0.05, 140, 160, amp=0.5 * motor_g, att=0.05, rel=0.06); L = max(len(y), len(m_))
    out = np.zeros(L); out[:len(y)] += y; out[:len(m_)] += m_; return out
def dispense(dur=1.5, bills=True, shutter=True):
    """the CASH DISPENSER: the motor spins up with a gear whine, the bill-pick clacks, the bills flutter into the stack,
    then the delivery shutter motors open with a clunk; bills=False is an empty whirr"""
    parts = [(motor(dur, 95, 125, whine=760, amp=0.45, att=0.08, rel=0.15), 0)]
    t = 0.15
    while t < dur * 0.55: parts.append((modes([(1300, 1.0, 0.004), (2200, 0.5, 0.003), (500, 0.6, 0.01)], 0.04) * 0.4, t)); t += rng.uniform(0.08, 0.12)
    if bills: parts.append((flutter(dur * 0.4, 24, 30), dur * 0.3))
    if shutter: parts += [(motor(0.32, 180, 120, amp=0.35, att=0.02, rel=0.05), dur - 0.05), (modes([(140, 1.0, 0.04), (520, 0.6, 0.015), (1300, 0.3, 0.005)], 0.2) * 0.6, dur + 0.27)]
    return seq(parts)
def shutterclose():
    """the delivery shutter closing: a motor glide down and a firm clunk"""
    return seq([(motor(0.4, 170, 110, amp=0.4, att=0.02, rel=0.04), 0), (modes([(120, 1.0, 0.05), (460, 0.6, 0.02), (1200, 0.3, 0.006)], 0.25) * 0.7, 0.38)])
def transaction(at, g=0.12, softk=0, pace=1.0, bills=True):
    """one full CASH-MACHINE transaction: card in, pin, the payout, the card back out"""
    if at is None: return 0
    parts = [(cardin(), 0), (pin(4, 0.15 * pace), 0.5 * pace)]; t = 0.5 * pace + 0.9 * pace
    parts.append((dispense(1.2 * pace, bills), t)); t += 1.2 * pace + 0.45; parts.append((cardout(), t))
    y = seq(parts)
    if softk: y = far(y, softk)
    place(y, at, g); return len(y) / SR
def zipper(dur=0.6, r0=90, r1=150):
    """a backpack ZIP: a run of tiny teeth ticks (tones), speeding up"""
    parts = []; t = 0.0
    while t < dur:
        x = t / dur; parts.append((modes([(2300, 1.0, 0.0012), (1150, 0.6, 0.0025), (400, 0.3, 0.004)], 0.012) * (0.6 + 0.4 * np.sin(np.pi * x)), t)); t += 1 / (r0 + (r1 - r0) * x)
    return seq(parts)
def ferryhorn(dur=2.6, f=92.0):
    """a FERRY HORN far off on the water: a big harmonic tone with a slow swell, a second horn a little sharp, softened"""
    L = int(dur * SR); u = np.arange(L) / SR; e = np.minimum(1, u / 0.35) * np.clip((dur - u) / 0.6, 0, 1)
    y = sum(a * (np.sin(2 * np.pi * f * h * u) + 0.6 * np.sin(2 * np.pi * f * 1.012 * h * u + 1)) for h, a in [(1, 1.0), (2, 0.7), (3, 0.5), (4, 0.3), (5, 0.18), (6, 0.1)])
    return far(y / (np.abs(y).max() + 1e-9) * e, 10)
def barbass(seconds, bpm=122):
    """the BAR's music through the wall: a muffled four-on-the-floor kick and a bass line (pure tones)"""
    L = int(seconds * SR); y = np.zeros(L + SR); b = 60 / bpm; t = 0.0; i = 0; line = [43.65, 43.65, 51.9, 49.0]   # F1 F1 Ab1 G1
    while t < seconds:
        k = int(t * SR); d = int(0.25 * SR); u = np.arange(d) / SR; f = 50 + 70 * np.exp(-u / 0.02)
        y[k:k + d] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / 0.08)
        if i % 2 == 1:
            fb = line[(i // 4) % 4]; d2 = int(b * 0.45 * SR); u2 = np.arange(d2) / SR
            y[k:k + d2] += 0.5 * (np.sin(2 * np.pi * fb * u2) + 0.4 * np.sin(4 * np.pi * fb * u2)) * env_(d2, 0.005, 0.03)
        t += b; i += 1
    y = far(y[:L], 12); return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def clink(j=1.0):   # a fork on a plate / a spoon in a cup (damped modes under 5 kHz)
    f = 2100 * j; return modes([(f, 1.0, 0.05), (f * 1.48, 0.45, 0.03), (f * 0.52, 0.3, 0.04)] if f * 1.48 < 5000 else [(f, 1.0, 0.05), (f * 0.52, 0.3, 0.04)], 0.2, 0.0004)
def clatter():
    """CUTLERY dropped on a plate and the table: a quick spill of clinks and a thump"""
    return seq([(thud() * 0.4, 0)] + [(clink(rng.uniform(0.8, 1.3)) * rng.uniform(0.4, 1.0), rng.uniform(0, 0.25)) for _ in range(7)])
def shopbell(n_=3):
    """the DINER DOOR BELL: a little brass bell on a spring, struck a few times (inharmonic modes under 5 kHz)"""
    parts = []
    for i in range(n_):
        j = rng.uniform(0.98, 1.02); parts.append((modes([(2350 * j, 1.0, 0.35), (3720 * j, 0.45, 0.18), (1240 * j, 0.3, 0.4)], 0.9, 0.0005) * (1 - 0.25 * i), i * 0.11 + rng.uniform(0, 0.03)))
    return seq(parts)
def flashwhine(dur=0.45):
    """a camera FLASH recharging: a thin sine sweeping up (kept under 4 kHz)"""
    L = int(dur * SR); u = np.arange(L) / SR; f = 1400 + 2400 * (u / dur) ** 0.6
    return 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env_(L, 0.03, 0.08)
def rewind(dur=0.8):
    """a CCTV recording scrubbed back: a warbling sine rising fast, then the freeze click"""
    L = int(dur * SR); u = np.arange(L) / SR; f = (700 + 1800 * u / dur) * (1 + 0.04 * np.sin(2 * np.pi * 14 * u))
    y = 0.35 * (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * env_(L, 0.02, 0.03)
    return seq([(y, 0), (modes([(1700, 1.0, 0.003), (600, 0.5, 0.008)], 0.04) * 0.5, dur)])
def newssting():
    """a TV NEWS sting heard off the set: four bright brass-like tones, da-da-da-DUM (harmonic tones, softened)"""
    def nt(f, d):
        L = int(d * SR); u = np.arange(L) / SR; return sum(a * np.sin(2 * np.pi * f * h * u) for h, a in [(1, 1.0), (2, 0.5), (3, 0.3), (4, 0.15)]) * env_(L, 0.01, 0.1) * 0.3
    return far(seq([(nt(523.3, 0.14), 0), (nt(523.3, 0.14), 0.16), (nt(784, 0.14), 0.32), (nt(659.3, 0.7), 0.5), (nt(261.6, 0.7) * 0.6, 0.5)]), 4)
def buzz(n_=2):
    """a phone VIBRATING on a table: a 170 Hz buzz with a rattle, in bursts (tones)"""
    parts = []
    for i in range(n_):
        L = int(0.35 * SR); u = np.arange(L) / SR; y = sum(np.sin(2 * np.pi * 170 * k * u) / k for k in (1, 3, 5)) * (0.7 + 0.3 * np.sin(2 * np.pi * 34 * u))
        parts.append((y * 0.35 * env_(L, 0.01, 0.02), i * 0.5))
    return seq(parts)
def encoder():
    """a CARD WRITER: the card pulled through the magnetic head by a small motor, a click at each end"""
    return seq([(modes([(2000, 1.0, 0.002), (800, 0.4, 0.005)], 0.03) * 0.4, 0), (motor(0.45, 210, 260, whine=1400, amp=0.35, att=0.02, rel=0.04), 0.03),
                (modes([(2400, 1.0, 0.002), (900, 0.4, 0.005)], 0.03) * 0.4, 0.5)])
def fob():
    """a car KEY FOB: two quick clean chirps and the lock thunk"""
    return seq([(sine(2200, 0.06, 0.003, 0.01, 0.4), 0), (sine(2200, 0.06, 0.003, 0.01, 0.4), 0.1), (modes([(160, 1.0, 0.03), (700, 0.4, 0.01)], 0.1) * 0.5, 0.05)])
def rev(dur=1.6):
    """an engine STARTING and REVVING: low firing harmonics climbing and falling back (tones)"""
    L = int(dur * SR); u = np.arange(L) / SR; f = 28 + 50 * np.exp(-((u - 0.6) / 0.28) ** 2) + 8 * np.minimum(1, u / 0.2)
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(a * np.sin(h * ph + h) for h, a in [(1, 0.6), (2, 1.0), (3, 0.6), (4, 0.4), (6, 0.2)])
    return y / (np.abs(y).max() + 1e-9) * 0.5 * env_(L, 0.05, 0.4)
def jet(dur=2.5):
    """a JET far overhead: a turbine whine gliding down and a low drone swelling and fading (tones, softened)"""
    L = int(dur * SR); u = np.arange(L) / SR; e = np.sin(np.pi * u / dur) ** 2
    y = 0.4 * np.sin(2 * np.pi * np.cumsum(1500 - 400 * u / dur) / SR) + sum(a * np.sin(2 * np.pi * f * u) for f, a in [(80, 1.0), (160, 0.5), (240, 0.3)])
    return far(y * e / 1.8, 8)
def watchclasp():   # a metal watch clasp snapping shut, then a few ticks
    return seq([(modes([(3200, 1.0, 0.003), (1800, 0.6, 0.004), (700, 0.4, 0.006)], 0.04) * 0.6, 0)] + [(modes([(3050, 1.0, 0.002), (1720, 0.6, 0.003)], 0.02) * 0.3, 0.25 + 0.25 * k) for k in range(4)])
def dashtick(f=1600):   # one withdrawal logged on the dashboard: a tiny clean blip
    L = int(0.035 * SR); u = np.arange(L) / SR; return np.sin(2 * np.pi * f * u) * np.exp(-u / 0.012) * np.minimum(1, u / 0.002) * 0.5
def atmhum(seconds):
    """a cash machine standing in the street: its PSU hum and a fan tone (pure tones)"""
    return hum(seconds, 60, 230, wob=0.004)

# recorded: camera shutters sliced from the burst recording (561772), plus the single click (478191)
def _shutters():
    x = rec('camera', '561772'); out = []
    if x is not None:
        h = int(0.005 * SR); e = np.sqrt(lp(x ** 2, h)); thr = e.max() * 0.4; i = 0
        while i < len(x) - SR // 4 and len(out) < 12:
            if e[i] > thr: c = fade(x[i:i + int(0.13 * SR)].copy(), 0.01); out.append(c / (np.abs(c).max() + 1e-9)); i += int(0.25 * SR)
            else: i += h
    y = rec('camera', '478191')
    if y is not None: out.append(y)
    return [c for c in out if _hishare(c) < 0.25] or out
SHUT = _shutters()
def shutter(at, g=0.3, layer=None):
    """the CAMERA SHUTTER: a recorded click (tone-built mirror slap if the recordings are missing)"""
    if at is None: return
    c = SHUT[int(rng.integers(len(SHUT)))] if SHUT else seq([(modes([(1800, 1.0, 0.003), (3300, 0.5, 0.002), (500, 0.5, 0.008)], 0.04), 0), (modes([(1500, 1.0, 0.003), (450, 0.5, 0.008)], 0.04) * 0.7, 0.06)])
    (layer or place)(c, at, g)
def steps(at, dur, g=0.12, name='369838', off=0.0, softk=0):
    x = rec('footsteps_hard', name)
    if x is None or at is None: return
    y = fade(x[int(off * SR):int((off + dur) * SR)].copy(), 0.2); place(far(y, softk) if softk else y, at, g)

# ---------------- scene plan (from the SCENES table) ----------------
def scene_at(where, default, after=0.0):   # the first SCENES start of a place (after a time), so cues follow retimed cuts
    ts = [float(t) for t, p in SCENES if p == where and float(t) >= after]; return ts[0] if ts else default
S, E_ = BS, BE
PLACES = {p: [] for p in ['street', 'atm', 'empty', 'apt', 'bar', 'office', 'diner', 'court', 'hush']}
def _plan():
    cuts = sorted([(float(t), p) for t, p in SCENES if float(t) < D_]) + [(D_, None)]
    if cuts[0][0] > 0: cuts.insert(0, (0.0, cuts[0][1]))
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a and where in PLACES:
            if PLACES[where] and abs(PLACES[where][-1][1] - a) < 1e-6: PLACES[where][-1] = (PLACES[where][-1][0], b)   # same place: one bed
            else: PLACES[where].append((a, b))
guard(_plan)
if not any(PLACES.values()): PLACES['street'].append((0.0, D_))
SIL_A = LASTW('run')['e'] + 0.05                   # near-silence after "...a gang that has already vanished?"
SIL_B = WT('turn', 'You') - 0.01                   # until the hard hit on "You see"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
fxh = np.zeros_like(fx)                            # a layer NOT gated by the near-silence (the hits)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)
def hushed(t, pre=0.6): return SIL_A - pre < t < SIL_B + 0.2
MONT_A = WT('run', 'Card') - 0.3; MONT_B = WT('run', 'Back') - 0.2   # the montage: no random bed traffic in it

@guard
def beds():
    for a, b in PLACES['street'] + PLACES['atm']:   # New York at night: far traffic, the street, a cash machine's hum
        close = (a, b) in PLACES['atm']
        bedrec('street', '608157', a, b, 0.12 if close else 0.2, soft=8); bedrec('street', '727877', a, b, 0.06 if close else 0.12, soft=4)
        place(fade(atmhum(b - a + 0.3), 0.25), a, 0.4 * (0.3 if close else 0.12))
        t = a + rng.uniform(1.5, 3.0)
        while t < b - 2.0:   # a car passing now and then (car/429405 pulling away, softened)
            if not hushed(t, 3.0) and not (MONT_A < t < MONT_B) and not close:
                c = slice_('car', '429405', 19.0, 22.5, 0.6)
                if c is not None: place(far(c, 5), t, 0.05)
            t += rng.uniform(5.0, 8.0)
    for a, b in PLACES['empty']:   # the emptier street: wind, the traffic thinner, the machine's hum alone
        bedrec('wind', '877970', a, b, 0.12, soft=8); bedrec('street', '608157', a, b, 0.08, soft=10)
        place(fade(atmhum(b - a + 0.3), 0.4), a, 0.4 * 0.1)
    for a, b in PLACES['hush']:    # the near-silence: only the empty street's wind, which the HUSH gate takes to a whisper
        bedrec('wind', '877970', a - 0.3, b + 0.3, 0.12, soft=8)
    for a, b in PLACES['apt']:     # the Istanbul flat at night: PC fan + 50 Hz mains, the far city, a ferry horn, keys
        place(fade(hum(b - a + 0.3, 50, 140, wob=0.01), 0.25), a, 0.4 * 0.22)
        bedrec('street', '608157', a, b, 0.07, soft=10)
        if b - a > 4.0: place(ferryhorn(2.8, 92 if a < 20 else 87), a + min(2.2, (b - a) * 0.3), 0.06)
        t = a + rng.uniform(1.2, 2.5)
        while t < b - 1.0:   # the laptop in short bursts
            if not hushed(t): typing(t, min(b - 0.5, t + rng.uniform(0.6, 1.2)), 5, 8, 0.05)
            t += rng.uniform(3.5, 6.0)
    for a, b in PLACES['bar']:     # the neon bar wall: the crowd inside, the bass through the wall, the street
        bedrec('crowd', '160423', a, b, 0.16, soft=4); bedrec('street', '608157', a, b, 0.08, soft=8)
        place(fade(barbass(b - a + 0.3), 0.3), a, 0.4 * 0.17)
    for a, b in PLACES['office']:  # investigators: room tone, the printer, mains hum, desk phones, keys
        bedrec('office', '750799', a, b, 0.22); bedrec('office', '262904', a, b, 0.05, soft=6)
        place(fade(hum(b - a + 0.3, 60, 150, wob=0.006), 0.25), a, 0.4 * 0.12)
        t = a + rng.uniform(1.5, 3.0)
        while t < b - 1.2:
            place(far(deskphone(0.8), 4), t, 0.025); t += rng.uniform(6.0, 9.0)
        t = a + 0.6
        while t < b - 1.0:
            typing(t, min(b - 0.5, t + rng.uniform(0.8, 1.6)), 5, 6, 0.045); t += rng.uniform(3.0, 5.0)
    for a, b in PLACES['diner']:   # the diner: chatter close, cutlery and cups
        bedrec('crowd', '160423', a, b, 0.22, soft=2)
        t = a + 0.2
        while t < b - 0.2:
            place(clink(rng.uniform(0.85, 1.25)), t, rng.uniform(0.02, 0.05)); t += rng.uniform(0.25, 0.9)
    for a, b in PLACES['court']:   # a quiet courtroom: room tone, a slow clock, paper
        bedrec('office', '667042', a, b, 0.16, soft=5)
        t = a + 0.5
        while t < b - 0.2: place(clocktick(0.9 if int(t) % 2 else 0.86), t, 0.025); t += 1.0
        t = a + rng.uniform(1.0, 2.0)
        while t < b - 1.5:
            p = slice_('paper', '414555', 0.0, 1.0, 0.1)
            if p is not None: place(far(p, 3), t, 0.04)
            t += rng.uniform(3.5, 5.0)
@guard
def whooshes():   # quiet, only on changes of place (not in or next to the hush)
    w = rec('whoosh', '848212')
    if w is not None:
        prev = None
        for a, p in SCENES:
            if prev is not None and p != prev and p != 'hush' and 0.4 < a < D_ and not hushed(a, 1.0): place(w[:int(1.0 * SR)] * 0.5, a - 0.3, 0.06)
            prev = p

@guard
def s_hook():     # ONE machine paying out: card in, pin, the payout on "machines"; a short count on "world"; "thank you" beeps
    place(cardin(), cue(0.12, 'hook: CASH MACHINE seeded: one machine paying out (card in, pin, the whirr) under "robbed cash machines"'), 0.14)
    place(pin(4, 0.13), WT('hook', 'a') + 0.05, 0.13)
    place(dispense(1.4, bills=False, shutter=True), WT('hook', 'machines') - 0.05, 0.15)
    place(flutter(0.8, 24, 30), cue(WT('hook', 'over'), 'hook: BILL COUNTER seeded: a short count on "all over the world"'), 0.11)
    place(thankyou(), cue(WE('hook', 'one', 2) - 0.05, 'hook: the machine\'s "thank you" double beep on "single one"'), 0.1)
    steps(WT('hook', 'And'), 1.6, 0.06, softk=3)
@guard
def s_who():      # the flat: a mouse click on "Meet", a far ferry (bed), keys "From a computer at home", an enter on "planned"
    place(click(), WT('who', 'Meet'), 0.18)
    typing(WT('who', 'From'), WT('who', 'planned') - 0.05, 6, 9, 0.08); key(WT('who', 'planned'), 0.12, enter=True)
    place(thud(), WT('who', 'Predator'), 0.1)
@guard
def s_trick():    # DECLINED on "limit"; a payout cut short; hacking keys; DELETE; the insert payouts; sends; the encoder; the signal
    place(modes([(2400, 1.0, 0.002), (900, 0.4, 0.006)], 0.03), WT('trick', 'cards'), 0.12)   # a card flicked
    place(declined(), cue(WT('trick', 'limit') + 0.15, 'trick: the machine DECLINES (two low bonks) on "limit"'), 0.13)
    d = dispense(1.0, bills=False, shutter=False); mu = WT('trick', 'much')
    place(fade(d[:int(0.6 * SR)], 0.02), cue(mu - 0.2, 'trick: a dispenser whirr that STOPS SHORT on "so much money"'), 0.12)
    typing(WT('trick', 'hacked'), WT('trick', 'deleted') - 0.1, 8, 11, 0.09)
    de = WT('trick', 'deleted'); cue(de, 'trick: three DELETE presses on "deleted", a clean confirm chirp on "limits"')
    for i in range(3): key(de + 0.08 + i * 0.16, 0.13)
    place(chirp(False), WE('trick', 'limits') - 0.1, 0.1)
    ca = WT('trick', 'card'); cue(ca, 'trick: the close-up INSERT: card in, a quick pin, a full payout on "pay out", again on "again", a third on "forever"')
    place(cardin(), ca - 0.35, 0.18); place(pin(4, 0.09), ca + 0.12, 0.15)
    place(dispense(1.0), WT('trick', 'pay') - 0.15, 0.17); place(dispense(0.8, shutter=False), WT('trick', 'again', 2) - 0.2, 0.15)
    place(flutter(1.1, 28, 34), WT('trick', 'forever') - 0.1, 0.13)
    se = WT('trick', 'sent'); cue(se, 'trick: the numbers SENT: message chirps and data blips under "card numbers and pins", "recruited online"')
    for i, w in enumerate(['numbers', 'pins', 'online']): place(chirp(True), WE('trick', w) - 0.05, 0.08)
    place(datachirps(WE('trick', 'world') - se), se, 0.05)
    for w, n_ in [('blank', 1), ('cards', 3)]: place(encoder(), cue(WT('trick', w, n_), f'trick: a CARD WRITER on "{w}"'), 0.12)
    steps(WT('trick', 'waited') - 0.4, 1.4, 0.06, softk=3)
    place(buzz(2), cue(WE('trick', 'signal') - 0.05, 'trick: a phone BUZZING on the table after "his signal"'), 0.1)
    for i in range(2): place(far(atmkey(1180), 5), WT('trick', 'twice') + i * 0.22, 0.05)   # memories of the smaller nights
@guard
def s_run():      # the synced transaction; the MONTAGE; zips; a far siren; the DASHBOARD; forty million; no trail; vanished
    ca, pi, tk, ag = WT('run', 'Card'), WT('run', 'pin'), WT('run', 'take'), WT('run', 'again')
    cue(ca, 'run: the synced transaction: card in on "Card", pin on "pin", payout and count on "take the cash", card in again on "again"')
    place(cardin(), ca - 0.15, 0.2); place(pin(4, 0.07), pi - 0.02, 0.17)
    place(dispense(0.9), tk - 0.1, 0.18); place(flutter(0.6, 28), WT('run', 'cash') + 0.05, 0.13); place(cardin(), ag - 0.2, 0.16)
    a, b = WE('run', 'again') + 0.05, WT('run', 'Back') - 0.25; t = a; k = 0
    while t < b - 1.0:   # the MONTAGE: machines near and far, accelerating
        x = (t - a) / (b - a); near = k % 3 == 0
        transaction(t, 0.12 if near else rng.uniform(0.04, 0.08), 0 if near else int(rng.integers(3, 7)), pace=rng.uniform(0.7, 0.95))
        t += 0.65 - 0.4 * x + rng.uniform(-0.06, 0.06); k += 1
    cue(a, f'run: the MONTAGE: {k} cash machines near and far, accelerating, "In New York" to "backpacks"')
    steps(WT('run', 'walked'), 2.2, 0.1, name='813622'); steps(WT('run', 'hitting'), 2.0, 0.08, name='369838', off=4.0)
    shutter(WT('run', 'after') + 0.1, 0.04); cue(WT('run', 'after'), 'run: SHUTTER seeded: one far CCTV click on "machine after machine"')
    for i, w in enumerate(['filling', 'backpacks']): place(zipper(0.5 + 0.1 * i), cue(WT('run', w) + 0.05, f'run: a backpack ZIP on "{w}"'), 0.1)
    sr = rec('siren', '70938')
    if sr is not None: place(fade(far(sr, 6), 0.4), cue(WT('run', 'machine') - 0.2, 'run: a far siren under the montage'), 0.05)
    wa = WT('run', 'watched'); by = WT('run', 'By'); t = wa - 0.1; n_ = 0
    while t < by - 0.15:   # the DASHBOARD: every withdrawal logged, faster and higher
        x = (t - wa) / max(0.5, by - wa); place(dashtick(1400 + 700 * x), t, 0.07); t += 0.28 * (1 - 0.75 * x) + 0.04; n_ += 1
    cue(wa, f'run: the live DASHBOARD: {n_} withdrawal ticks speeding up and climbing in pitch, "watched it all live" to "By morning"')
    place(click(), WT('run', 'exactly'), 0.12)
    fo = WT('run', 'forty'); tr = WT('run', 'trail')
    place(flutter(1.6, 26, 40), cue(fo - 0.05, 'run: the BIGGEST COUNT on "forty million dollars"'), 0.16)
    placeh(boom(), fo, 0.18)
    c2 = flutter(max(0.3, tr - WT('run', 'cash', 2)), 30)
    place(fade(c2, 0.01), cue(WT('run', 'cash', 2), 'run: the count CUT DEAD on "no trail"'), 0.1)
    steps(WT('run', 'So'), 2.0, 0.05, name='813622', off=3.0, softk=4)
    place(far(atmkey(1180, 0.12), 6), cue(WT('run', 'catch') + 0.1, 'run: one far, lonely keypad beep with no payout on "catch a gang"'), 0.06)
    place(far(shutterclose(), 4), cue(WT('run', 'vanished') - 0.1, 'run: a far machine\'s shutter closing on "vanished?" (into the hush)'), 0.05)
@guard
def s_turn():     # HARD boom; shutters; count; watch; Mercedes; CCTV; the diner arrest; the news; Germany; a jet
    yo = cue(WT('turn', 'You'), 'turn: HARD boom on "You see" (end of the hush)')
    placeh(boom(), yo - 0.01, 0.55); placeh(modes([(52, 1.0, 0.3), (110, 0.6, 0.15), (233, 0.35, 0.06), (611, 0.2, 0.02)], 1.2, 0.001), yo, 0.22)
    shutter(cue(WE('turn', 'off') - 0.05, 'turn: a single SHUTTER on "showing off"'), 0.22)
    po = WT('turn', 'posed'); cue(po, 'turn: a SHUTTER BURST on "posed for photos", the flash whining')
    for i in range(6): shutter(po + 0.15 + i * 0.17 + rng.uniform(-0.02, 0.02), 0.2 - 0.015 * i)
    place(flashwhine(0.5), po + 1.15, 0.06)
    place(flutter(0.7, 26), cue(WT('turn', 'piles'), 'turn: a count on "piles of money"'), 0.1)
    place(watchclasp(), cue(WT('turn', 'watches'), 'turn: a watch clasp and ticks on "fancy watches"'), 0.14)
    me = WT('turn', 'Mercedes'); cue(me, 'turn: a key-fob chirp, a door thunk and an engine REV on "a Mercedes"')
    place(fob(), me - 0.15, 0.1); place(thud(), me + 0.25, 0.12); place(rev(1.6), me + 0.4, 0.16)
    ca = WT('turn', 'cameras'); place(rewind(0.7), cue(ca - 0.1, 'turn: the CCTV scrubbed back on "cameras", the freeze CLICK on "filmed them"'), 0.08)
    shutter(WT('turn', 'filmed'), 0.14)
    wk = WT('turn', 'at', 1) if WT('turn', 'at', 1) > ca else WT('turn', 'work')
    place(far(pin(3, 0.12), 3), cue(wk, 'turn: three keypad beeps heard back off the CCTV on "at work"'), 0.07)
    pol = WT('turn', 'Police'); db = max(pol - 0.25, scene_at('diner', pol - 0.25))
    cue(db, 'turn: the DINER door bell as the diner opens, a police radio, a cutlery CLATTER on "arrested", handcuffs')
    place(shopbell(3), db, 0.1)
    rd_ = rec('radio', '454659')
    if rd_ is not None: place(fade(rd_[int(1.4 * SR):int(3.4 * SR)], 0.1), pol + 0.1, 0.07)
    place(clatter(), WT('turn', 'arrested') + 0.1, 0.12)
    cu = rec('cuffs', '820259')
    if cu is not None: place(fade(cu[:int(1.2 * SR)], 0.05), cue(WT('turn', 'diner') + 0.1, 'turn: handcuffs at the diner'), 0.16)
    mi = WT('turn', 'almost'); place(flutter(1.3, 22, 30), cue(mi - 0.05, 'turn: the police COUNT "almost a million dollars"'), 0.13)
    sr = rec('siren', '70938')
    if sr is not None: place(fade(far(sr, 5), 0.3), WT('turn', 'dollars') - 0.2, 0.05)
    tv = max(WT('turn', 'And', 3) + 0.4, scene_at('office', 87.5, after=WT('turn', 'diner'))); place(newssting(), cue(tv, 'turn: a TV NEWS sting off the set as the office comes back'), 0.07)
    ph = WT('turn', 'photo'); shutter(cue(ph, 'turn: a BIG SHUTTER on "taken a photo", the flash whining'), 0.26); place(flashwhine(0.45), ph + 0.12, 0.06)
    place(flutter(0.4, 30), WT('turn', 'pile') + 0.05, 0.09)
    if cu is not None: place(fade(cu[int(0.2 * SR):int(1.2 * SR)], 0.05), cue(WT('turn', 'arrested', 2) + 0.2, 'turn: cuffs on "arrested in Germany"'), 0.14)
    place(jet(2.4), cue(WT('turn', 'sent') - 0.2, 'turn: a far JET on "sent to America"'), 0.08)
@guard
def s_court():    # gavels "guilty" and "one by one"; a low boom "dead"; a gavel "guilty too"; the CELL DOOR "eight years"
    place(gavel(), cue(WT('court', 'guilty'), 'court: a GAVEL on "pleaded guilty", lighter taps on "one by one"'), 0.3)
    for i, (w, n_) in enumerate([('one', 1), ('one', 2)]): place(gavel(), WT('court', w, n_) + 0.05, 0.2 - 0.04 * i)
    placeh(boom(), cue(WT('court', 'dead'), 'court: a low boom on "found dead"'), 0.2)
    place(gavel(), WT('court', 'guilty', 2), 0.3)
    placeh(celldoor(), cue(WT('court', 'eight'), 'court: a CELL DOOR clang on "eight years"'), 0.34)
@guard
def s_payoff():   # an EMPTY whirr "never found"; quick beeps "beat the banks' computers"; the LAST SHUTTER "photos"; the STING
    ne = WT('payoff', 'never'); place(dispense(1.3, bills=False, shutter=False), cue(ne - 0.2, 'payoff: an EMPTY dispenser whirr (no bills) on "never found"'), 0.11)
    be = WT('payoff', 'beat'); place(pin(6, 0.1), cue(be, 'payoff: quick keypad beeps on "beat the banks\' computers"'), 0.1)
    ph = WT('payoff', 'photos'); shutter(cue(ph, 'payoff: the LAST SHUTTER on "their own photos", an echo'), 0.28); shutter(ph + 0.45, 0.06)
    place(flashwhine(0.5), ph + 0.15, 0.06)
    place(flutter(0.7, 14, 10, motor_g=0.1), cue(WT('payoff', 'cash') - 0.05, 'payoff: a slow, soft count on "hidden the cash"'), 0.07)
    lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    placeh(boom(), cue(cd, 'payoff: STING: a low boom right as "it?" ends (under the score\'s hit)'), 0.32)
    t = cue(cd + 0.5, 'payoff: the machine\'s SHUTTER closes, one last keypad beep')
    placeh(shutterclose(), t, 0.12); placeh(atmkey(1180, 0.12), t + 1.0, 0.07)

# ---------------- level and mix ----------------
# near-silence before the turn: everything falls away to a whisper (the music to zero)
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = HUSH; gate[max(0, a_ - k):a_] = np.linspace(1, HUSH, a_ - max(0, a_ - k)); ku = int(0.05 * SR); gate[b_ - ku:b_] = np.linspace(HUSH, 1, ku)   # opens just before the hit so it lands at full force
mgate = np.clip((gate - HUSH) / (1 - HUSH), 0, 1)    # the music goes fully silent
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
