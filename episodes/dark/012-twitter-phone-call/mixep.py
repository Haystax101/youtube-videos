"""Voice + score + sound design for dark story 012, A Teenager Hacked Twitter With A Phone Call (Graham Ivan Clark,
July 2020). Built from 011's mixep.py (same contract, timing helpers, levels and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"):
  1. THE PHONE (tone-built): DTMF dialling on "phone" and a call-connect beep on "call" in the cold open; in the trick a
     handset pickup on "picks up", dial tone + dialling on "calls", ringback under "one by one", connect on "pretending";
     the security PHONE BUZZ on "buzzes" and a soft approve TAP blip on "tap"; buzzes on "panics" as the worker's phone
     goes mad; the video-call connect in the bail beat and a HANG-UP on "down"; at the end a tap on "codes", a buzz on
     "phoned" and the approve tap on "open".
  2. THE NOTIFICATION PING (in score.py's motif.wav): one per famous name, a flood from "About a hundred and thirty
     accounts", cut dead by a hard LOCK CLUNK (tone-built latch) here on "stops".
  3. KEYS AND CLICKS: keystrokes (from the typing recording, dull ones only) as he builds the page, as the worker types
     the password, before each tweet (an enter on every name), mouse clicks on the control panel; and the money:
     a cash recording on "dollars" with the coins and cha-ching in motif.wav.
  Plus: 3 knuckle knocks on "knock", a far siren and police radio in the arrest, a car door, a tone-built distant car
  pass, comic tone-built video-call chaos (boings, squeaks, kazoo blurts, honks) in the bail, gavels in court.
Place beds: Graham's bedroom at night (PC fan + mains hum, a soft electronic drone, distant crickets), the Twitter
worker's sunny home (birds, light room tone), outside his family's house by day (birds, a distant car), the courtroom
(room hum, soft murmur). The bed follows the shot plan in phone.html (the cuts between bedroom and worker's home).
Near-silence from the end of "...straight to the gang." to the end of "trail": "But the money leaves a trail" is spoken
over almost nothing.
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice.
Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never filtered noise.
Everything keyed to beat ids and words with fallbacks, so a new (Chatterbox) timeline never breaks it.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""
import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=12); rng = np.random.default_rng(12)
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
    """a mouse button: a plastic tick (high damped modes) on a tiny low thock, and its release a beat later"""
    j = rng.uniform(0.97, 1.03)
    down = modes([(2650 * j, 1.0, 0.0025), (4100 * j, 0.6, 0.0016), (210, 0.5, 0.012), (930 * j, 0.4, 0.004)], 0.06)
    up = modes([(3100 * j, 1.0, 0.002), (240, 0.3, 0.008)], 0.04)
    y = np.zeros(int(0.12 * SR)); y[:len(down)] += down; s = int(0.055 * SR); y[s:s + len(up)] += 0.45 * up; return y * 0.9
DT = {'1': (697, 1209), '2': (697, 1336), '3': (697, 1477), '4': (770, 1209), '5': (770, 1336), '6': (770, 1477),
      '7': (852, 1209), '8': (852, 1336), '9': (852, 1477), '0': (941, 1336)}
def dial(digits, step=0.11):
    """touch-tone dialling, as heard through the handset"""
    return seq([(tone(DT[d], 0.08), k * step) for k, d in enumerate(digits)])
def dialtone(dur=0.6): return tone((350, 440), dur, 0.01, 0.03)
def ringback(rings=1, on=1.2):
    """the other end ringing (US 440 + 480 Hz)"""
    return seq([(tone((440, 480), on, 0.01, 0.02), r * (on + 0.9)) for r in range(rings)])
def connect():
    """a call connecting: two short rising beeps"""
    return seq([(tone((880,), 0.07, 0.003, 0.01, 0.5), 0), (tone((1320,), 0.1, 0.003, 0.02, 0.5), 0.09)])
def pickup():
    """a handset lifted off its cradle: a plastic clack and a low body knock"""
    return modes([(160, 1.0, 0.03), (420, 0.6, 0.015), (1900, 0.5, 0.004), (3100, 0.3, 0.002)], 0.2)
def buzz(pulses=2, on=0.32, off=0.16):
    """a phone vibrating on a desk: a 170 Hz motor with a rattle of low harmonics, in pulses"""
    parts = []
    for p in range(pulses):
        L = int(on * SR); t = np.arange(L) / SR; f = 168 * (1 + 0.01 * np.sin(2 * np.pi * 9 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
        y = sum((1 / k) * np.sin(k * ph) for k in range(1, 9)) * (0.75 + 0.25 * np.sin(2 * np.pi * 42 * t))
        parts.append((y * np.minimum(1, t / 0.02) * np.clip((on - t) / 0.03, 0, 1) * 0.5, p * (on + off)))
    return seq(parts)
def tap():
    """the security 'approve' tap: a fingertip on glass, then a soft two-note confirm blip"""
    return seq([(modes([(300, 1.0, 0.01), (1700, 0.4, 0.003)], 0.05) * 0.5, 0), (tone((988,), 0.06, 0.003, 0.03, 0.45), 0.04),
                (tone((1480,), 0.12, 0.003, 0.08, 0.45), 0.11)])
def clunk():
    """the LOCK: a heavy steel latch slamming shut, a deep thump with a short metal ring"""
    a = modes([(48, 1.0, 0.25), (96, 0.8, 0.14), (210, 0.6, 0.06), (520, 0.5, 0.025), (1150, 0.35, 0.012), (2400, 0.2, 0.05), (3270, 0.12, 0.04)], 1.0, 0.0008)
    b = modes([(140, 1.0, 0.03), (900, 0.5, 0.008), (2100, 0.3, 0.004)], 0.15)
    return seq([(b * 0.5, 0), (a, 0.05)])
def hangup():
    """a video call ending: three falling tones"""
    return seq([(tone((f,), 0.13, 0.004, 0.05, 0.45), k * 0.15) for k, f in enumerate([784, 659, 523])])
def glide(f0, f1, dur, harm=((1, 1.0), (2, 0.2)), vib=0.0):
    L = int(dur * SR); t = np.arange(L) / SR; f = f0 * (f1 / f0) ** (t / dur) * (1 + vib * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    e = np.minimum(1, t / 0.01) * np.clip((dur - t) / (dur * 0.35), 0, 1)
    return sum(a * np.sin(k * ph) for k, a in harm) * e
def prank():
    """one blurt of video-call chaos (all tones): a boing, a squeak, a kazoo raspberry or a clown honk"""
    k = int(rng.integers(4))
    if k == 0: return glide(rng.uniform(380, 520), rng.uniform(120, 180), 0.35, vib=0.06)
    if k == 1: return glide(rng.uniform(1200, 1600), rng.uniform(2000, 2600), 0.12)
    if k == 2: return glide(rng.uniform(180, 260), rng.uniform(150, 300), 0.3, tuple((h, 1 / h) for h in range(1, 12)), 0.03) * 0.6
    return seq([(tone((349, 698, 1047), 0.16, 0.005, 0.04, 0.3), 0), (tone((440, 880, 1320), 0.2, 0.005, 0.05, 0.3), 0.2)])
def knock():
    """a knuckle on a wooden front door: damped body modes with a fast attack"""
    return modes([(118, 1.0, 0.05), (233, 0.7, 0.035), (410, 0.45, 0.02), (780, 0.25, 0.01)], 0.25, 0.0008)
def gavel():
    """a gavel on its block: a hard hardwood crack over a deeper bench thump"""
    return modes([(95, 0.9, 0.09), (190, 0.6, 0.05), (640, 0.7, 0.018), (1180, 0.6, 0.010), (2050, 0.45, 0.006), (3300, 0.25, 0.004)], 0.5, 0.0005)
def carpass(dur=5.0):
    """a car passing a few streets away (tone-built): engine firing harmonics with a doppler bend, under 700 Hz"""
    L = int(dur * SR); t = np.arange(L) / SR; x = t / dur
    f0 = 32 * (1 + 0.05 * np.tanh((0.5 - x) * 6)); ph = 2 * np.pi * np.cumsum(f0) / SR
    y = sum(a * np.sin(k * ph) for k, a in [(1, 1.0), (2, 0.7), (3, 0.45), (4, 0.3), (6, 0.15), (8, 0.08), (12, 0.04)])
    y += 0.4 * np.sin(2 * np.pi * np.cumsum(90 * (1 + 0.05 * np.tanh((0.5 - x) * 6))) / SR)   # the tyre hum
    return y * np.exp(-((x - 0.5) / 0.22) ** 2) / 2.5
def hum(seconds, base=60.0, fan=None, wob=0.004):
    """mains hum + an optional fan tone with slow wander (pure tones): a PC fan, a room"""
    L = int(seconds * SR); t = np.arange(L) / SR; y = 0.5 * np.sin(2 * np.pi * base * 2 * t) + 0.2 * np.sin(2 * np.pi * base * 4 * t)
    if fan:
        w = 1 + wob * np.sin(2 * np.pi * 0.11 * t) + wob / 2 * np.sin(2 * np.pi * 0.37 * t); ph = 2 * np.pi * fan * np.cumsum(w) / SR
        y += 0.3 * np.sin(ph) * (1 + 0.1 * np.sin(2 * np.pi * 0.9 * t)) + 0.08 * np.sin(2 * ph)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def drone(seconds):
    """the gamer room's soft electronic hum: a detuned sine chord breathing slowly (monitor, LEDs, speakers on)"""
    L = int(seconds * SR); t = np.arange(L) / SR
    y = sum(a * np.sin(2 * np.pi * f * t) * (0.7 + 0.3 * np.sin(2 * np.pi * r * t + f)) for f, a, r in [(110, 1, 0.07), (165.4, 0.6, 0.05), (220.7, 0.5, 0.09), (329.6, 0.25, 0.11)])
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def slice_(folder, name, a, b, f=0.05):
    x = rec(folder, name); return None if x is None else fade(x[int(a * SR):int(b * SR)].copy(), f)

# ---------------- scene plan (follows the shot cuts in phone.html) ----------------
S, E_ = BS, BE
ROOM, HOUSE, OUT, COURTR = [], [], [], []
def _plan():
    cuts = [(0.0, ROOM), (S('trick'), HOUSE), (WT('trick', 'So'), ROOM), (WT('trick', 'pretending'), HOUSE),
            (WT('trick', 'All', 2), ROOM), (WT('fake', 'Every'), HOUSE), (WT('fake', 'lands'), ROOM), (WT('fake', 'when'), HOUSE),
            (S('keys'), ROOM), (S('chaos'), HOUSE), (WT('chaos', 'stops'), ROOM), (S('arrest'), OUT), (S('bail'), HOUSE),
            (S('court'), COURTR), (S('end'), ROOM), (D_, None)]
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a: where.append((a, b))
guard(_plan)
if not ROOM: ROOM.append((0.0, D_))
SIL_A = WE('money', 'gang') - 0.05               # near-silence after "...straight to the gang."
SIL_B = WE('turn', 'trail') - 0.05               # until the end of "But the money leaves a trail"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6

@guard
def beds():
    for a, b in ROOM:    # Graham's bedroom at night: PC fan + mains hum, a soft electronic drone, distant crickets
        place(fade(hum(b - a + 0.3, 60, 96), 0.25), a, 0.4 * 0.3); place(fade(drone(b - a + 0.3), 0.25), a, 0.4 * 0.14)
        bedrec('crickets', '535765', a, b, 0.2, soft=4)
    for a, b in HOUSE:   # the Twitter worker's sunny home: birds through the window, light room tone
        bedrec('birds', '809243', a, b, 0.3, soft=3); place(fade(hum(b - a + 0.3, 60, 140), 0.25), a, 0.4 * 0.12)
    for a, b in OUT:     # outside his family's house by day: birds, a car a few streets away
        bedrec('birds', '725201', a, b, 0.3, soft=3); bedrec('birds', '809243', a, b, 0.15, soft=3)
        place(carpass(5.0), a + 0.4, 0.4 * 0.35)
    for a, b in COURTR:  # the courtroom: room hum, a soft murmur
        place(fade(hum(b - a + 0.3, 60, 180), 0.3), a, 0.4 * 0.2); bedrec('crowd', '160423', a, b, 0.2, soft=6)
@guard
def whooshes():   # quiet, only on changes of place or time
    for at in [S('arrest'), S('bail'), S('court'), S('end')]:
        w = rec('whoosh', '848212') if rec('whoosh', '848212') is not None else rec('whoosh')
        if w is not None: place(w[:int(1.0 * SR)] * 0.5, at - 0.3, 0.13)

@guard
def s_hook():     # cold open: he dials on "phone", the call connects on "call"
    place(dial('8005'), WT('hook', 'phone') - 0.05, 0.16); place(connect(), WE('hook', 'call') + 0.02, 0.2)
@guard
def s_who():      # hacker chat rooms: a burst of keys and a click
    typing(WT('who', 'hacker'), WE('who', 'rooms'), 4, 7, 0.2); place(click(), LASTW('who')['e'] - 0.1, 0.3)
@guard
def s_trick():    # pickup on "picks up", dial tone + dialling on "calls", ringback, connect on "pretending"; a click on "sends"
    place(pickup(), WT('trick', 'picks') + 0.05, 0.3); place(fade(dialtone(0.55), 0.02), WT('trick', 'phone') + 0.05, 0.12)
    place(dial('4155550'), WT('trick', 'calls') - 0.15, 0.14)
    place(ringback(1, 0.7), WT('trick', 'one') + 0.05, 0.1)
    place(connect(), WT('trick', 'pretending') - 0.1, 0.2)
    place(click(), WE('trick', 'sends') - 0.05, 0.35)
@guard
def s_fake():     # he types the page; the worker types the password; the BUZZ on "buzzes"; the approve TAP on "tap"
    typing(WT('fake', 'He'), WE('fake', 'it'), 6, 9, 0.22); key(WE('fake', 'it') + 0.05, 0.35, enter=True)
    typing(WT('fake', 'password'), WT('fake', 'lands'), 4, 6, 0.22); key(WT('fake', 'lands') - 0.05, 0.35, enter=True)
    place(buzz(2), WT('fake', 'buzzes') - 0.05, 0.4)
    place(tap(), WT('fake', 'tap'), 0.4)
@guard
def s_keys():     # clicks into the control panel; keys as he takes over; enter on "Graham"
    place(click(), WT('keys', 'open'), 0.35); place(click(), WT('keys', 'control'), 0.35)
    typing(WT('keys', 'take'), WE('keys', 'site'), 5, 8, 0.2); place(click(), WT('keys', 'Graham'), 0.4)
@guard
def s_tweets():   # typing to "start"; an enter key just before every famous name (the pings are in motif.wav)
    typing(WT('tweets', 'On'), WT('tweets', 'start'), 6, 10, 0.2)
    for nm in ['start', 'Elon', 'Bill', 'Barack', 'Joe', 'Apple']: key(WT('tweets', nm) - 0.12, 0.38, enter=True)
@guard
def s_chaos():    # the worker's phone goes mad on "panics"; the LOCK CLUNK on "stops"
    place(buzz(3, 0.22, 0.1), WT('chaos', 'panics') - 0.05, 0.3)
    place(clunk(), WT('chaos', 'stops') - 0.04, 0.75)
@guard
def s_money():    # a cash recording on "dollars" (coins and cha-ching are in motif.wav); a click on "send"
    place(click(), WT('money', 'send'), 0.3)
    c = slice_('cash', '455397', 0.0, 1.6)
    if c is not None: place(c, WT('money', 'dollars'), 0.16)
@guard
def s_turn():     # the investigators: sparse keys from "chats" to "investigators"
    typing(WT('turn', 'chats'), WE('turn', 'investigators'), 3, 5, 0.16)
@guard
def s_arrest():   # a car door, a far siren, THREE knocks on "knock", radio chatter after "door"
    thud = rec('impact', '662271'); place(thud, S('arrest') + 0.25, 0.25)
    w = rec('siren', '70938')
    if w is not None: place(fade(far(w, 4)[:int(2.2 * SR)], 0.25), S('arrest') + 0.1, 0.09)
    k = WT('arrest', 'knock')
    for i in range(3): place(knock(), k + i * 0.22, 0.6)
    r = slice_('radio', '454659', 1.4, 3.6, 0.1)
    if r is not None: place(far(r, 3), WE('arrest', 'door') + 0.1, 0.14)
@guard
def s_bail():     # the video call connects; from "Pranksters" comic chaos that thickens; HANG-UP on "down"
    place(connect(), WT('bail', 'video') + 0.1, 0.22)
    a, d = WT('bail', 'Pranksters'), WT('bail', 'down'); t = a
    while t < d - 0.1:
        x = (t - a) / max(0.1, d - a); place(prank(), t, 0.22 * (0.7 + 0.4 * x) * rng.uniform(0.7, 1.0)); t += rng.uniform(0.15, 0.4) * (1 - 0.5 * x)
    place(hangup(), WE('bail', 'down') + 0.02, 0.28)
@guard
def s_court():    # a gavel on "guilty" and on "three years"
    place(gavel(), WT('court', 'guilty'), 0.4); place(gavel(), WT('court', 'three'), 0.6)
@guard
def s_end():      # the phone motif returns: a tap on "codes", a buzz on "phoned", the approve TAP on "open"
    place(tap(), WT('end', 'codes'), 0.3); place(buzz(1), WT('end', 'phoned'), 0.3)
    place(tap(), WT('end', 'open', -1), 0.4)

# ---------------- level and mix ----------------
# near-silence before the turn: everything but a whisper of the hum falls away
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = 0.12; gate[max(0, a_ - k):a_] = np.linspace(1, 0.12, a_ - max(0, a_ - k)); gate[b_:min(N, b_ + k)] = np.linspace(0.12, 1, min(N, b_ + k) - b_)
mgate = np.clip((gate - 0.12) / 0.88, 0, 1)          # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the pings and coins ride above the score (story sounds)
music = (pad(m) * MUSIC * duck + pad(mb) * BOX * duck_box) * mgate
sfx = 0.24 * np.tanh(fx[:N] * FX_GAIN * 0.15 / 0.24) * gate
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
print('audio', round(N / SR, 2), 's; true-peak PLR', round(pk - L, 1), '->', round(tpdb(mix) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's;', len(KEYS), 'keystrokes')
