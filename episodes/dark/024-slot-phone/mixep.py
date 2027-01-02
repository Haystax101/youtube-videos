"""Voice + score + sound design for dark story 024, The Slot Phone (Murat Bliev, a Russian who in 2014 beat old slot
machines in Saint Louis casinos by filming them with his phone: a team in Saint Petersburg worked out the machine's
number pattern and sent back a timing; his phone BUZZED a quarter of a second before the perfect moment and he pressed
SPIN; twenty-one thousand dollars in two days; the casino saw machines paying out more than they took in, security
pulled the tapes, and the tell was his finger frozen above the button, waiting for the buzz; he came back in December
with three friends and was spotted; two years in prison; "too patient"). Built from 023's mixep.py (same contract,
timing helpers, levels, hiss-safe recording filter, keystroke guards and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating:
  1. THE PHONE BUZZ (tone-built: a vibration motor as a low square-ish pulse at ~155 Hz with odd partials, a buzzy
     31 Hz rattle envelope, a spin-up and spin-down glide; nothing noise-like): hook the first buzz on "buzzed"; trick
     the buzz CLOSE on "would buzz" in the button close-up, then the real thing: buzz, a quarter second, press, on
     "pressed spin"; run three quick buzz-press-spins in the two-day montage; surveillance the buzz heard back off the
     tape, far and thin, on "a man with a phone"; turn the BIG ONE after the freeze on "wait for the buzz" (close, with a
     sub, ungated, out of near-silence), then once more off the tape on "can't unsee it"; payoff one last soft buzz on
     "too patient".
  2. THE SLOT SPIN (tone-built: the SPIN button's plastic thock and micro-switch, the reels' stepper ticks over a motor
     whirr, and three REEL-STOP clunks with a beep): hook a spin on "slot machines" and his spin on "pressed"; who a
     neighbour's spin on "old slot machine"; trick a long spin that STOPS HARD on "isn't" (the three stops in a strict
     rhythm), the same three-stop rhythm on both "pattern"s (it is a pattern), the filmed spin on "as it spun", the
     close-up spin on "pressed spin"; run the montage spins; turn normal players' quick spins on "just hit spin"; four
     men entering, spins all around; payoff far copycat spins, the three-stop rhythm on "can't easily be fixed", and
     the LAST three reel stops after "machine?".
  3. THE WIN (tone-built: the credit-meter ROLLUP, square-ish beeps climbing, and coins dropping in the steel tray;
     plus score.py's WIN JINGLE stem): hook a short rollup and coins on "won"; trick a tease after "pressed spin"; run
     small wins in the montage and the BIGGEST rollup on "twenty one thousand dollars"; surveillance a far rollup off
     the monitor on "paying out more"; payoff a slow, soft rollup on "being patient".
  Key hits: a HARD boom on "You see" (end of the hush); the FREEZE: from "freeze" to "buzz" every bed and effect falls
  to FREEZE (12%), leaving a held note and the machine's close hum, then the buzz ungated; tape clunks, rewinds and
  freeze clicks on "tapes"; three remote clicks on "no tools, no wires, no hacking"; the casino doors, four men's
  footsteps and the guards' radio for the December return; a STING (boom + radio squelch) on "spotted him"; a gavel on
  "guilty"; a CELL DOOR on "two years"; far jets on "flew"; the PAYOFF STING (an ungated low boom right as "machine?" ends).
Place beds (SCENES table below): CASINO (crowd/160423 softened, the slot bank's hum as tones, far slot jingles, far
spins and coin rollups, far bar glasses: tone-built), BUTTON (close on the button: the machine's hum close, the crowd
lower, no far jingles), LAB (Saint Petersburg at night: PC fan and 50 Hz mains, radiator ticks, wind/877970 outside
softened, keyboard bursts; a kettle in the first visit; an opened machine's circuit buzz as tones in the second),
SURVEIL (the casino surveillance room: office/750799 room tone, the monitor wall's hum, a desk fan as tones, keys, radio
chirps + radio/454659), ENTRANCE (the casino doors in December: street/608157 and wind softened, the casino inside,
guards' radio), HUSH (the surveillance room tone only, at HUSH).
NEAR-SILENCE from the end of "...the inside of the machine?" to "You see": music silent, beds and effects at HUSH (3%),
then a HARD hit on "You" (ungated).
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything except the SCENES table is keyed to beat ids and words with fallbacks.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

# ---------------- SCENE MAP: shot start (s) -> place. Retime freely to the final cuts; beds follow it. ----------------
# places: casino (the slot floor), button (close on his machine's SPIN button), lab (Saint Petersburg at night),
# surveil (the casino's surveillance room), entrance (the casino doors in December), hush (no bed but the room tone,
# whispered: the near-silence before "You see")
SCENES = [
    (0.00, 'casino'), (3.40, 'button'), (5.25, 'casino'), (23.33, 'lab'), (29.04, 'casino'), (31.47, 'button'), (33.07, 'lab'),
    (38.61, 'button'), (43.01, 'casino'), (44.59, 'lab'), (53.28, 'casino'), (57.92, 'surveil'), (74.70, 'hush'), (75.96, 'casino'),
    (81.42, 'button'), (85.27, 'surveil'), (91.20, 'lab'), (95.74, 'entrance'), (101.03, 'surveil'), (106.13, 'casino'), (116.33, 'button'),
]
HUSH = 0.03     # bed/effect level in the near-silence (the music goes to zero); gap RMS target <= -60 dBFS
FREEZE = 0.12   # bed/effect level while his finger is frozen above the button ("freeze" to "buzz")

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=24); rng = np.random.default_rng(24)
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

def sine(f, dur, att=0.004, rel=0.01, amp=0.5):
    L = int(dur * SR); u = np.arange(L) / SR
    return np.sin(2 * np.pi * f * u) * amp * np.minimum(1, u / att) * np.clip((dur - u) / rel, 0, 1)
def idle(seconds):
    """a CAR IDLING across the lot: firing pulses at ~24 Hz as low harmonics with a slow lumpy wander"""
    L = int(seconds * SR); u = np.arange(L) / SR; w = 1 + 0.03 * np.sin(2 * np.pi * 0.4 * u) + 0.015 * np.sin(2 * np.pi * 1.3 * u)
    ph = 2 * np.pi * 24 * np.cumsum(w) / SR; y = sum(a * np.sin(h * ph + h) for h, a in [(1, 0.5), (2, 1.0), (3, 0.6), (4, 0.4), (6, 0.2), (8, 0.1)])
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25

# ---------------- reused from 023 ----------------
def env_(L, att, rel):
    u = np.arange(L) / SR; d = L / SR; return np.minimum(1, u / max(1e-4, att)) * np.clip((d - u) / max(1e-4, rel), 0, 1)
def motor(dur, f0, f1, harm=((1, 1.0), (2, 0.6), (3, 0.35), (4, 0.2)), whine=None, amp=0.5, att=0.03, rel=0.05):
    """an electric MOTOR spinning: a harmonic tone gliding f0 -> f1 with a little wobble, an optional gear whine"""
    L = int(dur * SR); u = np.arange(L) / SR; f = f0 + (f1 - f0) * np.minimum(1, u / max(0.05, dur * 0.4))
    f = f * (1 + 0.006 * np.sin(2 * np.pi * 7 * u)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(a * np.sin(h * ph) for h, a in harm)
    if whine: y += 0.25 * np.sin(whine / max(1, f0) * ph)
    return y / (np.abs(y).max() + 1e-9) * amp * env_(L, att, rel)
def clink(j=1.0):   # a fork on a plate / a spoon in a cup (damped modes under 5 kHz)
    f = 2100 * j; return modes([(f, 1.0, 0.05), (f * 1.48, 0.45, 0.03), (f * 0.52, 0.3, 0.04)] if f * 1.48 < 5000 else [(f, 1.0, 0.05), (f * 0.52, 0.3, 0.04)], 0.2, 0.0004)
def rewind(dur=0.8):
    """a CCTV recording scrubbed back: a warbling sine rising fast, then the freeze click"""
    L = int(dur * SR); u = np.arange(L) / SR; f = (700 + 1800 * u / dur) * (1 + 0.04 * np.sin(2 * np.pi * 14 * u))
    y = 0.35 * (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * env_(L, 0.02, 0.03)
    return seq([(y, 0), (modes([(1700, 1.0, 0.003), (600, 0.5, 0.008)], 0.04) * 0.5, dur)])
def jet(dur=2.5):
    """a JET far overhead: a turbine whine gliding down and a low drone swelling and fading (tones, softened)"""
    L = int(dur * SR); u = np.arange(L) / SR; e = np.sin(np.pi * u / dur) ** 2
    y = 0.4 * np.sin(2 * np.pi * np.cumsum(1500 - 400 * u / dur) / SR) + sum(a * np.sin(2 * np.pi * f * u) for f, a in [(80, 1.0), (160, 0.5), (240, 0.3)])
    return far(y * e / 1.8, 8)
def steps(at, dur, g=0.12, name='369838', off=0.0, softk=0):
    x = rec('footsteps_hard', name)
    if x is None or at is None: return
    y = fade(x[int(off * SR):int((off + dur) * SR)].copy(), 0.2); place(far(y, softk) if softk else y, at, g)

# ---------------- tone-built sounds for 024 ----------------
def phonebuzz(n_=1, dur=0.3, gap=0.14, f=155.0, close=1.0):
    """THE PHONE BUZZ: a vibration motor as a square-ish tone (odd partials up to ~1.2 kHz) with a 31 Hz table rattle,
    a spin-up glide at the start and a spin-down at the end; close adds a sub and the case's mid buzz"""
    parts = []
    for i in range(n_):
        L = int(dur * SR); u = np.arange(L) / SR
        ff = f * (0.75 + 0.25 * np.minimum(1, u / 0.03)) * (1 - 0.2 * np.clip((u - (dur - 0.05)) / 0.05, 0, 1))
        ph = 2 * np.pi * np.cumsum(ff) / SR; rat = 0.6 + 0.4 * np.sin(2 * np.pi * 31 * u) ** 2
        y = sum(np.sin(k * ph) / k for k in (1, 3, 5, 7))
        y += close * (0.35 * np.sin(0.5 * ph) + 0.18 * np.sin(9 * ph) / 2)
        parts.append((y * rat * env_(L, 0.012, 0.045) * 0.45, i * (dur + gap)))
    y = seq(parts); return y / (np.abs(y).max() + 1e-9) * 0.8
def press(j=1.0):
    """the SPIN BUTTON: a big plastic button's thock and the micro-switch click under it"""
    return seq([(modes([(210 * j, 1.0, 0.025), (520 * j, 0.7, 0.012), (1350 * j, 0.4, 0.004)], 0.12, 0.0006) * 0.7, 0),
                (modes([(2800 * j, 1.0, 0.0016), (4200 * j, 0.3, 0.001), (900, 0.4, 0.004)], 0.03, 0.0003) * 0.5, 0.012)])
def reelstop(j=1.0):
    """one REEL STOPPING: a solid mechanical clunk and the machine's little stop beep"""
    return seq([(modes([(115 * j, 1.0, 0.05), (330 * j, 0.7, 0.025), (880 * j, 0.45, 0.01), (1750 * j, 0.25, 0.005)], 0.25, 0.0005), 0),
                (sine(1320 * j, 0.06, 0.003, 0.02, 0.18), 0.01)])
def spin(dur=0.9, nst=3, gstep=0.18, rate=38.0, motor_g=0.35, stops=True):
    """THE SLOT SPIN: the reels' stepper ticks over a motor whirr, then nst reel-stop clunks gstep apart at the end
    (the ticks thin out as each reel stops)"""
    parts = []; t = 0.0; st = [dur - (nst - 1 - i) * gstep for i in range(nst)] if stops else []
    while t < (st[-1] if st else dur):
        left = sum(1 for s in st if s > t) if st else nst; g_ = 0.35 + 0.65 * left / max(1, nst)
        parts.append((modes([(1500 * rng.uniform(0.97, 1.03), 1.0, 0.002), (720, 0.5, 0.004), (260, 0.3, 0.006)], 0.02) * 0.3 * g_, t)); t += 1 / rate
    parts.append((motor((st[-1] if st else dur) + 0.05, 110, 150, whine=900, amp=motor_g, att=0.04, rel=0.06), 0))
    for i, s in enumerate(st): parts.append((reelstop(1 + 0.04 * i), s))
    return seq(parts)
def rollup(dur=1.2, rate0=16, rate1=26, f0=1046.5, rise=5, end=True):
    """THE WIN ROLLUP: the credit meter counting up, short square-ish beeps cycling up a little scale, climbing; end =
    the final 'ding-ding'"""
    parts = []; t = 0.0; sc = [0, 2, 4, 7]; i = 0
    while t < dur:
        x = t / dur; f = f0 * 2 ** ((sc[i % 4] + rise * x) / 12); L = int(0.04 * SR); u = np.arange(L) / SR
        y = sum(np.sin(2 * np.pi * f * k * u) / k for k in (1, 3) if f * k < 4000) * env_(L, 0.002, 0.015) * 0.4
        parts.append((y, t)); t += 1 / (rate0 + (rate1 - rate0) * x); i += 1
    if end:
        for k, o in [(f0 * 2, 0.0), (f0 * 2, 0.14)]:
            L = int(0.35 * SR); u = np.arange(L) / SR; parts.append(((np.sin(2 * np.pi * k * u) + 0.3 * np.sin(2 * np.pi * k * 1.5 * u) * (k * 1.5 < 4000)) * np.exp(-u / 0.12) * np.minimum(1, u / 0.002) * 0.4, dur + o))
    return seq(parts)
def coin(j=1.0):   # one coin dropping into a steel tray: an inharmonic ring (under 5 kHz) and the tray's thunk
    f = 2300 * j; return seq([(modes([(f, 1.0, 0.06), (f * 1.41 if f * 1.41 < 4800 else f * 0.71, 0.5, 0.04), (f * 0.62, 0.35, 0.05)], 0.25, 0.0004) * 0.6, 0),
                              (modes([(420, 1.0, 0.02), (980, 0.4, 0.008)], 0.08) * 0.35, 0)])
def coins(dur=1.0, rate=14):
    parts = []; t = 0.0
    while t < dur: parts.append((coin(rng.uniform(0.85, 1.2)) * rng.uniform(0.5, 1.0), t)); t += rng.exponential(1 / rate) * 0.7 + 0.3 / rate
    return seq(parts)
def bellnote(f, d=0.35):
    L = int(d * SR); u = np.arange(L) / SR
    return (np.sin(2 * np.pi * f * u) + 0.35 * np.sin(4 * np.pi * f * u) * (2 * f < 4000)) * np.exp(-u / (d / 3)) * np.minimum(1, u / 0.002)
def farjingle():
    """another machine winning across the floor: a short random bell arpeggio, softened"""
    base = int(rng.choice([69, 71, 72, 74, 76])); SH = [[0, 4, 7, 12], [0, 4, 7], [0, 7, 12, 16], [0, 3, 7, 10, 12]]; steps_ = SH[int(rng.integers(len(SH)))]
    st = rng.uniform(0.07, 0.11); parts = [(bellnote(440 * 2 ** ((base + s - 69) / 12)), i * st) for i, s in enumerate(steps_)]
    return far(seq(parts), 6)
def recbeep():   # a phone camera starting to record: a soft two-tone blip
    return seq([(sine(1175, 0.07, 0.003, 0.02, 0.35), 0), (sine(1568, 0.09, 0.003, 0.03, 0.35), 0.09)])
def radiatortick(j=1.0):   # a cast-iron radiator ticking as it warms
    return modes([(2400 * j, 1.0, 0.003), (1150 * j, 0.6, 0.006), (380, 0.4, 0.01)], 0.04)
def kettle(dur=4.0):
    """an electric KETTLE coming to the boil: a low rolling rumble of sines that swells, then the switch clicks off"""
    L = int(dur * SR); u = np.arange(L) / SR; e = np.minimum(1, u / (dur * 0.7)) ** 1.5 * np.clip((dur - u) / 0.15, 0, 1)
    y = sum(a * np.sin(2 * np.pi * f * u + 2 * np.sin(2 * np.pi * r * u)) for f, a, r in [(95, 1.0, 3.1), (180, 0.6, 4.7), (310, 0.35, 6.3), (520, 0.2, 7.9)])
    y = y * e * (0.7 + 0.3 * np.sin(2 * np.pi * 5.3 * u)); y = y / (np.abs(y).max() + 1e-9) * 0.5
    return seq([(y, 0), (modes([(1800, 1.0, 0.003), (700, 0.6, 0.006), (240, 0.4, 0.01)], 0.04) * 0.6, dur)])
def circuitbuzz(dur):
    """an opened slot machine on the bench: its power supply's 100 Hz buzz with harmonics, sputtering (tones)"""
    L = int(dur * SR); u = np.arange(L) / SR; sp = 0.75 + 0.25 * np.sin(2 * np.pi * 0.7 * u) * np.sin(2 * np.pi * 2.3 * u)
    y = sum(a * np.sin(2 * np.pi * 100 * h * u) for h, a in [(1, 1.0), (2, 0.5), (3, 0.6), (5, 0.3), (7, 0.15), (9, 0.08)]) * sp
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def ratchet(dur=0.6, rate=13):   # a screwdriver ratcheting: a run of small pawl clicks
    parts = []; t = 0.0
    while t < dur: parts.append((modes([(3100, 1.0, 0.0015), (1600, 0.6, 0.003), (520, 0.3, 0.005)], 0.02) * 0.6, t)); t += 1 / rate * rng.uniform(0.85, 1.15)
    return seq(parts)
def panel():   # a steel machine panel lifted off and set down: a ringing metal clank
    return modes([(180, 1.0, 0.12), (410, 0.7, 0.09), (1030, 0.4, 0.07), (1870, 0.25, 0.05), (2990, 0.12, 0.03)], 0.9, 0.0008)
def deskfan(seconds):
    """a DESK FAN in the surveillance room: a motor tone with the blades' 12 Hz beat and a slow swing (pure tones)"""
    L = int(seconds * SR); u = np.arange(L) / SR; ph = 2 * np.pi * 96 * np.cumsum(1 + 0.004 * np.sin(2 * np.pi * 0.2 * u)) / SR
    y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * (0.85 + 0.15 * np.sin(2 * np.pi * 12 * u)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.12 * u))
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def tapein():
    """a VHS tape pushed into the deck: the flap click, the carriage motor and the seating clunk"""
    return seq([(modes([(2000, 1.0, 0.002), (800, 0.5, 0.004)], 0.03) * 0.4, 0), (motor(0.5, 130, 170, whine=820, amp=0.35, att=0.03, rel=0.05), 0.05),
                (modes([(150, 1.0, 0.04), (520, 0.6, 0.015), (1400, 0.3, 0.005)], 0.2) * 0.6, 0.55)])
def freezeclick():   # the remote's pause: a dull plastic click and the deck's relay
    return seq([(click() * 0.7, 0), (relay(0.7) * 0.4, 0.04)])
def talkpermit():   # a two-way radio's talk-permit chirp (tones)
    return seq([(sine(1850, 0.05, 0.002, 0.01, 0.35), 0), (sine(2350, 0.06, 0.002, 0.015, 0.3), 0.06)])
def radio(at, g=0.07, a=1.4, b=3.2):
    """the guards' RADIO: a talk-permit chirp and a slice of radio/454659 (a clean recording), softened"""
    if at is None: return
    place(talkpermit(), at, g * 1.2); r_ = rec('radio', '454659')
    if r_ is not None: place(far(fade(r_[int(a * SR):int(b * SR)], 0.1), 2), at + 0.12, g)
def glassdoor():
    """the casino's glass DOOR pushed open: the push-bar clack, an air whump (a low swell) and a rattle of the glass"""
    L = int(0.5 * SR); u = np.arange(L) / SR; wh = np.sin(2 * np.pi * (55 + 25 * u) * u) * np.sin(np.pi * u / 0.5) ** 2 * 0.6
    return seq([(modes([(640, 1.0, 0.01), (1500, 0.6, 0.006), (210, 0.5, 0.02)], 0.06) * 0.6, 0), (wh, 0.02),
                (modes([(1850, 1.0, 0.02), (2650, 0.5, 0.015), (3400, 0.25, 0.01)], 0.15) * 0.25, 0.05)])
def glasses():   # a far bar: two glasses touching
    return far(seq([(clink(rng.uniform(1.1, 1.4)), 0), (clink(rng.uniform(1.0, 1.3)) * 0.6, rng.uniform(0.05, 0.12))]), 3)
def win(at, g=0.12, dur=1.2, coin_g=0.7, what=None):
    """a WIN at his machine: the rollup and the coins dropping"""
    if at is None: return
    if what: cue(at, what)
    place(rollup(dur), at, g); place(coins(dur * 0.9, 12), at + 0.1, g * coin_g)

# ---------------- scene plan (from the SCENES table) ----------------
def scene_at(where, default, after=0.0):   # the first SCENES start of a place (after a time), so cues follow retimed cuts
    ts = [float(t) for t, p in SCENES if p == where and float(t) >= after]; return ts[0] if ts else default
PLACES = {p: [] for p in ['casino', 'button', 'lab', 'surveil', 'entrance', 'hush']}
def _plan():
    cuts = sorted([(float(t), p) for t, p in SCENES if float(t) < D_]) + [(D_, None)]
    if cuts[0][0] > 0: cuts.insert(0, (0.0, cuts[0][1]))
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a and where in PLACES:
            if PLACES[where] and abs(PLACES[where][-1][1] - a) < 1e-6: PLACES[where][-1] = (PLACES[where][-1][0], b)   # same place: one bed
            else: PLACES[where].append((a, b))
guard(_plan)
if not any(PLACES.values()): PLACES['casino'].append((0.0, D_))
SIL_A = LASTW('run')['e'] + 0.05                   # near-silence after "...the inside of the machine?"
SIL_B = WT('turn', 'You') - 0.01                   # until the hard hit on "You see"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
FRZ_A = WT('turn', 'freeze') - 0.05                # his finger frozen above the button ...
FRZ_B = WT('turn', 'buzz') - 0.03                  # ... until the buzz
fxh = np.zeros_like(fx)                            # a layer NOT gated by the near-silence or the freeze (the hits)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)
def hushed(t, pre=0.6): return SIL_A - pre < t < SIL_B + 0.2 or FRZ_A - 0.3 < t < FRZ_B + 0.3

@guard
def beds():
    for a, b in PLACES['casino'] + PLACES['button']:   # the slot floor: crowd, the bank's hum, far jingles, spins, coins, the bar
        close = (a, b) in PLACES['button']
        bedrec('crowd', '160423', a, b, 0.09 if close else 0.17, soft=6 if close else 4)
        place(fade(hum(b - a + 0.3, 60, 180, wob=0.006), 0.25), a, 0.4 * (0.2 if close else 0.1))
        if close: continue
        t = a + rng.uniform(0.4, 1.5)
        while t < b - 0.8:   # other machines across the floor
            if not hushed(t):
                r_ = rng.random()
                if r_ < 0.45: place(farjingle(), t, rng.uniform(0.02, 0.04))
                elif r_ < 0.8: place(far(spin(rng.uniform(0.6, 1.0), gstep=rng.uniform(0.14, 0.22)), 5), t, rng.uniform(0.03, 0.05))
                else: place(far(rollup(rng.uniform(0.5, 0.9), 14, 18, rise=3), 6), t, 0.025)
            t += rng.uniform(1.6, 3.6)
        t = a + rng.uniform(2.0, 4.0)
        while t < b - 1.0:
            if not hushed(t): place(glasses(), t, 0.03)
            t += rng.uniform(6.0, 10.0)
    for a, b in PLACES['lab']:     # Saint Petersburg at night: PC fan + mains, radiator ticks, wind outside, keys
        place(fade(hum(b - a + 0.3, 50, 140, wob=0.01), 0.25), a, 0.4 * 0.22)
        bedrec('wind', '877970', a, b, 0.1, soft=8)
        t = a + rng.uniform(0.5, 1.5)
        while t < b - 0.3:
            place(radiatortick(rng.uniform(0.9, 1.1)), t, 0.03)
            if rng.random() < 0.3: place(radiatortick(1.05), t + 0.09, 0.02)
            t += rng.uniform(0.9, 2.2)
        t = a + rng.uniform(0.8, 1.6)
        while t < b - 1.0:
            if not hushed(t): typing(t, min(b - 0.5, t + rng.uniform(0.6, 1.2)), 5, 8, 0.05)
            t += rng.uniform(3.0, 5.0)
    for a, b in PLACES['surveil'] + PLACES['hush']:   # the surveillance room: room tone, the monitor wall, a desk fan, keys, radio
        hush = (a, b) in PLACES['hush']
        bedrec('office', '750799', a, b, 0.2)
        place(fade(hum(b - a + 0.3, 60, None), 0.25), a, 0.4 * 0.1); place(fade(deskfan(b - a + 0.3), 0.3), a, 0.4 * 0.14)
        if hush: continue
        t = a + 0.8
        while t < b - 1.0:
            if not hushed(t): typing(t, min(b - 0.5, t + rng.uniform(0.6, 1.3)), 5, 6, 0.04)
            t += rng.uniform(3.0, 5.0)
        t = a + rng.uniform(2.0, 3.5)
        while t < b - 2.0:
            if not hushed(t, 2.0): radio(t, 0.035)
            t += rng.uniform(7.0, 10.0)
    for a, b in PLACES['entrance']:   # the doors in December: the street and wind outside, the casino inside
        bedrec('street', '608157', a, b, 0.12, soft=8); bedrec('wind', '877970', a, b, 0.08, soft=8)
        bedrec('crowd', '160423', a, b, 0.08, soft=6)
        t = a + rng.uniform(1.0, 2.0)
        while t < b - 1.0:
            place(farjingle(), t, 0.015); t += rng.uniform(2.5, 4.5)
@guard
def whooshes():   # quiet, only on changes of place (not in or next to the hush)
    w = rec('whoosh', '848212')
    if w is not None:
        prev = None
        for a, p in SCENES:
            if prev is not None and p != prev and p != 'hush' and prev != 'hush' and 0.4 < a < D_ and not hushed(a, 1.0): place(w[:int(1.0 * SR)] * 0.5, a - 0.3, 0.05)
            prev = p

@guard
def s_hook():     # a spin on "slot machines"; the screen; the FIRST BUZZ on "buzzed"; his press + spin; the win on "won"
    sl = WT('hook', 'slot'); place(spin(0.8, gstep=0.16), cue(sl - 0.1, 'hook: SLOT SPIN seeded: a spin and three reel stops under "slot machines"'), 0.1)
    place(click(), WT('hook', 'phone'), 0.08)
    bz = WT('hook', 'buzzed'); place(phonebuzz(1, 0.32, close=0.6), cue(bz - 0.05, 'hook: PHONE BUZZ seeded: the first buzz on "buzzed"'), 0.16)
    pr = WT('hook', 'pressed'); wo = WT('hook', 'won')
    place(press(), cue(pr, 'hook: the SPIN button on "pressed", the reels stopping into "won"'), 0.2)
    place(spin(max(0.6, wo - pr - 0.1), gstep=0.15), pr + 0.04, 0.12)
    win(wo + 0.05, 0.12, 1.0, what='hook: WIN seeded: a short rollup and coins on "won"')
@guard
def s_who():      # a far jet "flew"; the phone unlocked; a stool; a neighbour's spin "old slot machine"; the record beep "held his phone"
    place(jet(2.6), cue(WT('who', 'flew') - 0.2, 'who: a far JET on "flew to America"'), 0.06)
    place(click(), WT('who', 'smartphone') + 0.1, 0.1); place(sine(1568, 0.05, 0.002, 0.02, 0.3), WT('who', 'smartphone') + 0.25, 0.05)
    place(thud(), WT('who', 'sat') + 0.1, 0.07)
    ol = WT('who', 'old'); place(spin(1.0, gstep=0.2), cue(ol, 'who: a neighbour\'s SPIN on "old slot machine"'), 0.07)
    place(recbeep(), cue(WT('who', 'phone') + 0.05, 'who: the phone camera RECORD beep on "held his phone up close"'), 0.11)
    place(press(0.95), WT('who', 'screen') - 0.2, 0.12); place(spin(0.7, gstep=0.15), WT('who', 'screen') - 0.15, 0.08)
@guard
def s_trick():    # a long spin that STOPS HARD on "isn't"; the program; the three-stop PATTERN; filmed; sent; the lab; the button
    ra = WT('trick', 'random'); isn = WT('trick', "isn't")
    cue(ra - 0.3, 'trick: a long SPIN under "looks random" that STOPS HARD on "isn\'t" (three stops in strict rhythm)')
    sp_ = spin(max(0.6, isn + 0.34 - (ra - 0.3)), gstep=0.17); place(sp_, ra - 0.3, 0.14)
    place(datachirps(max(0.3, WT('trick', 'pattern') - WT('trick', 'little'))), cue(WT('trick', 'little'), 'trick: the little program: soft data blips'), 0.035)
    for n_ in (1, 2):
        p_ = WT('trick', 'pattern', n_); cue(p_, f'trick: the same three-stop PATTERN rhythm on "pattern" ({n_})')
        for i in range(3): place(reelstop(1 + 0.04 * i), p_ + 0.05 + i * 0.17, 0.09)
    fi = WT('trick', 'filmed'); place(recbeep(), cue(fi, 'trick: RECORD beep on "filmed", the filmed spin stopping on "spun"'), 0.1)
    su = WE('trick', 'spun'); place(spin(max(0.6, su - fi - 0.3), gstep=0.16), fi + 0.3, 0.1)
    se = WT('trick', 'sent'); place(chirp(True), cue(se + 0.1, 'trick: the video SENT: a chirp and data blips to Saint Petersburg'), 0.09)
    place(datachirps(max(0.4, WE('trick', 'Petersburg') - se)), se + 0.25, 0.04)
    pe = scene_at('lab', WE('trick', 'Petersburg'))
    place(kettle(3.6), cue(pe + 0.4, 'trick: the lab: a kettle coming to the boil, keys on "worked out"'), 0.07)
    typing(WT('trick', 'worked'), WT('trick', 'sent', 2) - 0.1, 7, 10, 0.08)
    place(chirp(False), cue(WT('trick', 'timing'), 'trick: the TIMING sent back: a chirp down on "a timing"'), 0.1)
    ph = scene_at('button', WT('trick', 'His'), after=pe + 0.1)
    place(fade(hum(1.0, 60, 230), 0.3), ph, 0.05)
    bz = WT('trick', 'buzz'); place(phonebuzz(1, 0.3, close=0.9), cue(bz, 'trick: the BUZZ CLOSE in the button close-up on "would buzz"'), 0.2)
    qu = WT('trick', 'quarter'); place(clocktick(), qu, 0.05); place(clocktick(0.9), qu + 0.25, 0.05)
    ps = WT('trick', 'pressed')
    place(phonebuzz(1, 0.22, close=1.0), cue(ps - 0.3, 'trick: the real thing: BUZZ, a quarter second, PRESS on "pressed spin", reels stop'), 0.2)
    place(press(), ps - 0.05, 0.24); place(spin(0.62, gstep=0.13), ps, 0.14)
    place(rollup(0.25, 18, 18, end=False), WE('trick', 'spin') + 0.12, 0.08)
@guard
def s_lab():      # the lab: opened machines' circuit buzz, a low thud "banned", screwdriver and panel "took them apart", a relay "cracked"
    a = scene_at('lab', BS('lab'), after=BS('lab') - 0.5); b = BS('run')
    place(fade(circuitbuzz(b - a), 0.4), cue(a, 'lab: an opened machine\'s CIRCUIT BUZZ on the bench (tones)'), 0.4 * 0.08)
    place(thud(), WT('lab', 'banned'), 0.1)
    place(far(spin(0.8, gstep=0.18), 2), cue(WT('lab', 'machines', 1), 'lab: the old machines spun on the bench'), 0.06)
    to = WT('lab', 'took'); cue(to, 'lab: a SCREWDRIVER ratchet and a PANEL clank on "took them apart"')
    place(ratchet(0.5), to - 0.1, 0.08); place(ratchet(0.4), to + 0.45, 0.07); place(panel(), WE('lab', 'apart') - 0.05, 0.1)
    cr = WT('lab', 'cracked'); typing(cr - 0.4, cr + 0.3, 10, 12, 0.07)
    place(relay(), cue(cr + 0.05, 'lab: a relay and the three-stop pattern on "cracked them"'), 0.1)
    for i in range(3): place(reelstop(1 + 0.04 * i), WE('lab', 'them', 3) + i * 0.15, 0.07)
@guard
def s_run():      # the montage of buzz-press-spins; the BIGGEST WIN; a jet; the accountants; tapes; no tools; the far buzz
    a = BS('run'); tw = WT('run', 'twenty'); t = a + 0.05; k = 0
    while t < tw - 0.8:   # two days at the machines: buzz, press, spin, a small win
        place(phonebuzz(1, 0.2, close=0.5), t, 0.1); place(press(rng.uniform(0.95, 1.05)), t + 0.25, 0.14)
        place(spin(0.45, gstep=0.1, rate=44), t + 0.28, 0.08); place(rollup(0.3, 20, 22, end=False), t + 0.78, 0.05)
        t += 0.68; k += 1
    cue(a, f'run: the two-day MONTAGE: {k} quick buzz-press-spin-wins')
    win(tw - 0.05, 0.15, max(1.2, WT('run', 'then') - tw - 0.3), 0.9, what='run: the BIGGEST ROLLUP and coins pouring on "twenty one thousand dollars"')
    placeh(boom(), tw, 0.12)
    place(jet(2.6), cue(WT('run', 'flew') - 0.1, 'run: a far JET on "flew home"'), 0.06)
    ac = WT('run', 'accountants'); typing(ac, WT('run', 'strange'), 8, 10, 0.07)
    place(relay(0.9), cue(WE('run', 'strange') - 0.1, 'run: the accountants\' keys, a relay on "something strange"'), 0.07)
    pa = WT('run', 'paying'); place(far(rollup(0.8, 18, 22, rise=4), 4), cue(pa, 'run: a far rollup off the monitor on "paying out more", coins in on "took in"'), 0.06)
    place(far(coins(0.5, 10), 3), WT('run', 'took') + 0.05, 0.05)
    pu = WT('run', 'pulled'); place(tapein(), cue(pu, 'run: a VHS TAPE in on "pulled the tapes", the rewind'), 0.12)
    place(rewind(0.8), WE('run', 'tapes') + 0.05, 0.07)
    place(freezeclick(), WT('run', 'video'), 0.08)
    cue(WT('run', 'no'), 'run: three remote CLICKS on "no tools, no wires, no hacking"')
    for n_ in (1, 2, 3): place(freezeclick(), WT('run', 'no', n_) + 0.02, 0.1)
    place(far(phonebuzz(1, 0.25, close=0.2), 4), cue(WT('run', 'phone') + 0.1, 'run: the BUZZ heard back off the tape, far, on "a man with a phone"'), 0.06)
@guard
def s_turn():     # HARD boom; normal spins; the FREEZE; the BIG BUZZ; the tape; sent; tapes too; December; doors; four men; spotted
    yo = cue(WT('turn', 'You'), 'turn: HARD boom on "You see" (end of the hush)')
    placeh(boom(), yo - 0.01, 0.55); placeh(modes([(52, 1.0, 0.3), (110, 0.6, 0.15), (233, 0.35, 0.06), (611, 0.2, 0.02)], 1.2, 0.001), yo, 0.22)
    hi = WT('turn', 'hit'); cue(hi, 'turn: normal players\' quick SPINS on "just hit spin"')
    place(press(1.05), hi - 0.05, 0.16); place(spin(0.5, gstep=0.1), hi, 0.08); place(press(0.97), WT('turn', 'spin', 2) + 0.05, 0.13); place(spin(0.55, gstep=0.12), WT('turn', 'spin', 2) + 0.1, 0.07)
    cue(FRZ_A, f'turn: the FREEZE: beds and effects fall to {FREEZE:.0%} from "freeze" to "buzz", the machine\'s hum close')
    placeh(fade(hum(max(0.5, FRZ_B - FRZ_A + 0.3), 60, 230), 0.3), FRZ_A, 0.03)
    bz = WT('turn', 'buzz'); cue(bz, 'turn: the BIG BUZZ on "wait for the buzz" (close, with a sub, ungated), the press')
    placeh(phonebuzz(1, 0.38, close=1.3), bz - 0.02, 0.26); placeh(press(), WE('turn', 'buzz') + 0.05, 0.2)
    place(spin(0.5, gstep=0.12), WE('turn', 'buzz') + 0.1, 0.08)
    se = WT('turn', 'see', 2); place(rewind(0.6), cue(se - 0.4, 'turn: the tape rewound and FROZE on "Once you see it", the buzz off the tape on "unsee it"'), 0.07)
    place(freezeclick(), WT('turn', 'it', 1) + 0.05, 0.1)
    place(far(phonebuzz(1, 0.25, close=0.3), 3), WT('turn', 'unsee') + 0.05, 0.07)
    sv = WT('turn', 'sent'); place(chirp(True), cue(WT('turn', 'video') + 0.1, 'turn: the video SENT to other casinos, tapes in on "tapes too"'), 0.09); place(datachirps(0.9), sv + 0.3, 0.035)
    ta = WT('turn', 'tapes'); place(tapein(), ta - 0.5, 0.09); place(freezeclick(), WE('turn', 'too') - 0.05, 0.08)
    place(jet(2.6), cue(WT('turn', 'back') - 0.1, 'turn: a far JET on "sent him back to America"'), 0.06)
    wa = WT('turn', 'walked'); dr = wa - 0.15
    place(glassdoor(), cue(dr, 'turn: the casino DOOR on "walked into", FOUR MEN\'s footsteps, spins all around'), 0.16)
    tf = WT('turn', 'friends')
    for name, off, sk, g_, d in [('369838', 0.0, 0, 0.1, 0.0), ('813622', 1.0, 2, 0.08, 0.13), ('369838', 4.0, 3, 0.07, 0.27), ('813622', 3.0, 4, 0.06, 0.4)]:
        steps(wa + 0.2 + d, max(1.5, tf - wa + 0.6), g_, name=name, off=off, softk=sk)
    place(spin(0.9, gstep=0.18), WT('turn', 'another') , 0.05); place(farjingle(), WT('turn', 'casino', 2), 0.04)
    radio(cue(WT('turn', 'security') - 0.1, 'turn: the guards\' RADIO on "security"'), 0.08)
    sp = WT('turn', 'spotted', 2); cue(sp, 'turn: a STING on "spotted him": boom and a radio chirp')
    placeh(boom(), sp, 0.3); placeh(talkpermit(), sp + 0.35, 0.08)
@guard
def s_court():    # a gavel "guilty"; the CELL DOOR "two years"; a far jet "sent home"
    place(gavel(), cue(WT('court', 'guilty'), 'court: a GAVEL on "pleaded guilty"'), 0.3)
    placeh(celldoor(), cue(WT('court', 'two'), 'court: a CELL DOOR clang on "two years"'), 0.34)
    place(jet(2.4), cue(WT('court', 'sent') - 0.1, 'court: a far JET on "sent home to Russia"'), 0.06)
@guard
def s_payoff():   # copycat spins; the pattern "can't easily be fixed"; his spin; slow rollup; the LAST BUZZ "too patient"; the STING
    cc = WT('payoff', 'copycat'); cue(cc, 'payoff: far COPYCAT spins on "copycat crews"')
    for i in range(3): place(far(spin(0.7, gstep=0.15), 4), cc + i * 0.55, 0.05)
    fx_ = WT('payoff', 'fixed'); cue(fx_, 'payoff: the three-stop PATTERN on "can\'t easily be fixed"')
    for i in range(3): place(reelstop(1 + 0.04 * i), WE('payoff', 'fixed') + i * 0.17, 0.09)
    be = WT('payoff', 'beat'); place(press(), be, 0.14); place(spin(0.6, gstep=0.14), be + 0.05, 0.08)
    place(rollup(1.2, 8, 12, rise=3), cue(WT('payoff', 'patient') - 0.05, 'payoff: a slow, soft rollup on "being patient"'), 0.07)
    place(talkpermit(), WT('payoff', 'caught'), 0.06)
    to = WT('payoff', 'too'); placeh(phonebuzz(1, 0.28, close=0.5), cue(to, 'payoff: one last soft BUZZ on "too patient"'), 0.11)
    lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    placeh(boom(), cue(cd, 'payoff: STING: a low boom right as "machine?" ends (under the score\'s hit)'), 0.32)
    t = cue(cd + 0.35, 'payoff: the LAST three reel stops, one coin')
    for i in range(3): placeh(reelstop(1 + 0.04 * i), t + i * 0.18, 0.1)
    placeh(coin(), t + 0.75, 0.06)

# ---------------- level and mix ----------------
# near-silence before the turn: everything falls away to a whisper (the music to zero)
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = HUSH; gate[max(0, a_ - k):a_] = np.linspace(1, HUSH, a_ - max(0, a_ - k)); ku = int(0.05 * SR); gate[b_ - ku:b_] = np.linspace(HUSH, 1, ku)   # opens just before the hit so it lands at full force
mgate = np.clip((gate - HUSH) / (1 - HUSH), 0, 1)    # the music goes fully silent
# the FREEZE: his finger above the button; the room falls away (the music keeps its one held note), then the buzz
fa_, fb_ = int(FRZ_A * SR), int(FRZ_B * SR); kf = int(0.35 * SR)
if 0 < fa_ < fb_ < N:
    gate[fa_:fb_] = np.minimum(gate[fa_:fb_], FREEZE); gate[max(0, fa_ - kf):fa_] = np.minimum(gate[max(0, fa_ - kf):fa_], np.linspace(1, FREEZE, fa_ - max(0, fa_ - kf)))
    ku = int(0.25 * SR); gate[fb_:fb_ + ku] = np.minimum(gate[fb_:fb_ + ku], np.linspace(FREEZE, 1, ku))
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the win-jingle motif rides above the score
# as 019: hold the score's RMS about 27 dB under the voice (never above the template level); the motifs ride above it
def _rmsdb(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
MUSIC *= float(np.clip(10 ** ((_rmsdb(voice) - 27.0 - _rmsdb(m) - 20 * np.log10(MUSIC)) / 20), 0.4, 1.0))
music = (pad(m) * MUSIC * duck + pad(mb) * BOX * duck_box) * mgate
sfx = 0.24 * np.tanh((fx[:N] * gate + fxh[:N]) * FX_GAIN * 0.15 / 0.24)   # the hush layer is not gated
mix = pad(voice) + music + sfx
# the frames end about 0.4 s after the timeline (023: 118.13 s video for a 117.72 s timeline): fade out to land there
END = tl['duration'] + 0.4; fo = np.clip((END - np.arange(N) / SR) / 0.6, 0, 1); mix *= fo; music *= fo; sfx *= fo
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
print('audio', round(N / SR, 2), 's; music level', round(MUSIC, 4), '; true-peak PLR', round(pk - L, 1), '->', round(tpdb(mix) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's; freeze', round(FRZ_A, 2), '-', round(FRZ_B, 2), 's;', len(KEYS), 'keystrokes')
print('scenes:', {p: [(round(a, 2), round(b, 2)) for a, b in v] for p, v in PLACES.items()})
for t_, what in sorted(CUES): print(f'  {t_:7.2f}s  {what}')