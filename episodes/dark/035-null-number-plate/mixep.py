"""Voice + score + sound design for dark story 035, null number plate (a California computer security expert puts the word
NULL on his number plate as a joke, hoping ticket computers will read it as blank and skip his car ("Null! Good luck
finding that in your system!"); then he pays one small parking ticket, his address is linked to NULL, and envelopes of
tickets for strangers' cars pile up at his door ("Whose car is this? That's not even mine!"); you see, when a warden
couldn't read a plate, the computer filled the gap with the word null, so every one of those tickets matched his; like
naming your dog Nobody and getting blamed whenever nobody ate the cake; he kept the plate and the tickets kept on coming;
"Genius joke, or terrible idea?").
Built from 034's mixep.py (same contract, timing helpers, levels, hiss-safe recording filter, sidechain guard and
true-peak limiter; its tone-built library is kept whole). Signature sounds (sluth-formula "sound is the story"), each growing:
  1. THE PLATE (his number plate: screwdriver/707529, a screwdriver driving a screw into a wooden plank, softened; the
     plate seated with metal/711881, a metal street sign struck as a gong, short and softened, over a tone-built thin
     aluminium plate knock; a knuckle TAP on the plate, tone-built): hook the screwdriver on "put" and the plate clunked on
     on "plate"; setting the screwdriver again under "clever joke" and a tap on "joke"; trick a tap on "plate" and his
     proud tap on "Null!" and "system!"; see a tap on "a real plate"; payoff the screwdriver starts on "changed" and stops,
     a proud tap on "kept it"; cta the last tap after "comments" (ungated).
  2. THE TICKET (a warden's handheld ticket printer: printer/476011, a pharmacy receipt printer, and 772976, a store ticket
     machine printing a receipt, softened, over a tone-built thermal-printer motor whirr; the TEAR from printer/163593, a
     portable cash register's paper tape ripped off, softened): hook seeded, one ticket printing from "twelve" and torn on
     "tickets"; trick one on "ticket computers", the paid parking ticket on "parking ticket" with a coin and the meter
     (meter/170241, a parking meter ticket coming out); faint printers under "tickets for strangers' cars"; see the warden's
     printer on "warden" torn on "plate", then a BLIZZARD of them under "every one of those tickets"; payoff the blizzard
     again on "the tickets kept on coming".
  3. THE LETTERBOX (envelopes through his door: letterbox/368120, mail through a mail slot, and 398403, a letter through a
     house letterbox; each landing on the mat with mail/557557, three pieces of mail dropped on a floor, sliced, over a
     tone-built soft paper thud): stakes seeded, one on "his", two more on "cars" and "seen"; trick from "envelopes" a
     growing run of thuds to an AVALANCHE on "piling up" and a big pile slump on "door", an envelope torn open on "Whose";
     mystery one on "stranger's"; payoff the avalanche again, smaller, with the blizzard; cta one more after the tap.
Plus: the computer ERROR buzz (tone-built) on "linked to the word null" and on "filled the gap with the word null", a soft
empty blip on "null means empty"; the plate SCAN (tone-built blips) on "read his plate" and "couldn't read"; a sour match
chime on "matched"; the dog (dog/495658, a medium-sized dog barking) on "dog" and "Nobody"; the cake plate smashed
(plates/565642, a plate dropped and broken, softened, over tone-built china clinks) on "cake".
Beds (SCENES below): STREET (a sunny Californian suburb: suburb/614273, a front yard of a residential home in spring, light
traffic, birds; suburb/268134, neighborhood ambiance with light wind, small birds and far cars, low; sprinkler/339509, a
sprinkler head clicking, far; birds as tones now and then), HOUSE (inside by his front door: interior/479355, a room with
open windows next to a medium street on a sunny day, softened, the suburb far through the door, the fridge hum as tones),
GARAGE (garage/503662, a two-car suburban garage with a freezer humming, the suburb far), CITY (a street with parking
meters: citystreet/260569, a side street in a city with a little traffic; resstreet/637362, a residential street with
birds and distant traffic, low; a far car passing as tones), DIAGRAM (a quiet low room: interior/479355 very low and
softened, a soft hum and data blips), KITCHEN (kitchen/473723, city ambience from inside a kitchen in the daytime, the
fridge as tones, a spoon clink now and then). Every Freesound page read 2 Jan 2027, all CC0; none of the banned ids
(160423, 691975, 178525, 400589, 563011, 866009, 727877). Fetched but not used: sprinkler/675573 (a Rainbird impact
sprinkler: the spray is broadband noise), metal/581596 (a signpost dropped on concrete: too heavy and noise-bright),
letterbox/217485 (a mail slot, its rattle read as static), printer/16942 (a voice in it), paper/877174 and 487206 (tearing
paper: broadband noise, the stem static scan flags it).
NEAR-SILENCE about 1 s before the turn: under "end up with him?" up to "You see," (music silent, beds and effects at
HUSH), then the low hit on "You".
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked; the bed lifted as one to VOB.
Only recordings and synthesised TONES; never filtered noise.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

# ---------------- SCENE MAP: shot start (s) -> place. Beds follow it. ----------------
# PROVISIONAL (2 Jan): written from the script and timeline.json BEFORE the shots were built. When shots.js exists,
# RE-CHECK every row against its shot() calls (each place change = a shot start) and fix the table, then re-run audio.sh.
# A time is seconds, or (beat id, word or None, n, offset): the start of that word (None: of the beat) plus offset, so it
# follows a re-voiced timeline.
# places: street (the sunny suburb, his car), house (inside by his front door), garage (his garage/driveway), city (a city
#         street with parking meters, the wardens), diagram (the drawn explainer), kitchen (the analogy: the dog and the cake)
SCENES = [
    (0.00, 'street'),                            # hook: the plate screwed on, twelve thousand dollars of tickets
    (('stakes', None, 1, -0.05), 'house'),       # none of them his: envelopes at the door
    (('setting', None, 1, -0.05), 'garage'),     # a computer security expert in California; null means empty
    (('trick', None, 1, -0.05), 'garage'),       # he hoped the computers would skip his car; "Null! Good luck..."
    (('trick', 'Then', 1, -0.05), 'city'),       # he paid one small parking ticket; address linked to null
    (('trick', 'And', 3, -0.05), 'house'),       # envelopes piling up at his door; "Whose car is this?"
    (('mystery', None, 1, -0.05), 'house'),      # why did every stranger's ticket end up with him?
    (('see', None, 1, -0.05), 'diagram'),        # You see: the warden couldn't read a plate, the computer wrote null
    (('analogy', None, 1, -0.05), 'kitchen'),    # a dog called Nobody; nobody ate the cake
    (('payoff', None, 1, -0.05), 'street'),      # he kept the plate; the tickets kept on coming
    (('cta', None, 1, -0.05), 'garage'),         # Genius joke, or terrible idea?
]
HUSH = 0.012    # bed/effect level in the near-silence (the music goes to zero); gap RMS target <= -60 dBFS
import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=35); rng = np.random.default_rng(35)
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
# a level RIDE on the character lines (voice.wav itself is untouched): (beat, first word, last word, dB, n), 40 ms ramps.
RIDE = []   # 035: none
def _ride(x):
    g = np.zeros(len(x)); k = int(0.04 * SR)
    for b_, w0, w1, db, n0 in RIDE:
        try: a, e = int((WT(b_, w0, n0) - 0.06) * SR), int((WE(b_, w1) + 0.08) * SR)
        except Exception: continue
        seg = np.full(e - a, db); seg[:k] *= np.linspace(0, 1, k); seg[-k:] *= np.linspace(1, 0, k); g[a:e] += seg
    return x * 10 ** (g / 20)
mb = rd(f'{here}/motif.wav') if os.path.exists(f'{here}/motif.wav') else np.zeros(1)
voice = _ride(voice)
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
    x = rec('keyboard', '450282')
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
KEYS = [c for c in KEYS if _hishare(c) < 0.02] or KEYS[:1]   # only the dull, woody keystrokes (030: 0.02, a 0.03 key read as static in the stem at 13 s)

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


def bellnote(f, d=0.35):
    L = int(d * SR); u = np.arange(L) / SR
    return (np.sin(2 * np.pi * f * u) + 0.35 * np.sin(4 * np.pi * f * u) * (2 * f < 4000)) * np.exp(-u / (d / 3)) * np.minimum(1, u / 0.002)
def farjingle():
    """another machine winning across the floor: a short random bell arpeggio, softened"""
    base = int(rng.choice([69, 71, 72, 74, 76])); SH = [[0, 4, 7, 12], [0, 4, 7], [0, 7, 12, 16], [0, 3, 7, 10, 12]]; steps_ = SH[int(rng.integers(len(SH)))]
    st = rng.uniform(0.07, 0.11); parts = [(bellnote(440 * 2 ** ((base + s - 69) / 12)), i * st) for i, s in enumerate(steps_)]
    return far(seq(parts), 6)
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

# ---------------- tone-built sounds from 026 (the phone, the scan) ----------------
def encping(j=1.0):
    """THE PING: a secret-phone message arriving: two soft sine blips a fourth apart with a short bell tail (under 4 kHz)"""
    def b_(f, d=0.22):
        L = int(d * SR); u = np.arange(L) / SR; return (np.sin(2 * np.pi * f * u) + 0.15 * np.sin(4 * np.pi * f * u) * (2 * f < 4000)) * np.exp(-u / 0.06) * np.minimum(1, u / 0.002)
    return seq([(b_(1174.7 * j), 0), (b_(1568.0 * j), 0.07)])
def vanish(j=1.0):
    """a message VANISHING: a soft falling sine 'fwip' (1.7 kHz -> 420 Hz) with a tiny pop at the end"""
    L = int(0.24 * SR); u = np.arange(L) / SR; f = 420 + 1280 * j * np.exp(-u / 0.07)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, u / 0.004) * np.exp(-u / 0.09)
    return seq([(y * 0.8, 0), (modes([(520, 1.0, 0.006), (1300, 0.4, 0.003)], 0.03) * 0.25, 0.2)])
def sendchirp():   # a message SENT: a quick clean rising sweep and a soft confirm blip
    return seq([(chirp(True) * 0.8, 0), (sine(1760, 0.05, 0.002, 0.03, 0.3), 0.17)])
def flashwhine(dur=0.55):
    """a camera flash CHARGING: a thin sine rising 900 Hz -> 3.6 kHz, swelling (all under 4 kHz)"""
    L = int(dur * SR); u = np.arange(L) / SR; f = 900 * (4.0 ** (u / dur))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (u / dur) ** 1.5 * np.clip((dur - u) / 0.01, 0, 1) * 0.5
_SHUT = None
def shutter():
    """the SHUTTER: the recorded phone-camera shutter (camera/478191) over a tone-built mirror slap (two mechanical clicks)"""
    global _SHUT
    if _SHUT is None: _SHUT = rec('camera', '478191')
    t_ = seq([(modes([(1900, 1.0, 0.003), (3100, 0.5, 0.002), (700, 0.6, 0.008), (180, 0.4, 0.02)], 0.06, 0.0003), 0),
              (modes([(2300, 1.0, 0.003), (3500, 0.4, 0.002), (800, 0.5, 0.007)], 0.06, 0.0003) * 0.8, 0.05)])
    return t_ if _SHUT is None else seq([(t_ * 0.6, 0), (_SHUT * 0.8, 0.0)])
def flashpop():   # the flash firing: a low pop and a bright glassy tick
    return seq([(modes([(90, 1.0, 0.05), (180, 0.6, 0.03), (420, 0.3, 0.01)], 0.3, 0.001) * 0.6, 0), (modes([(2900, 1.0, 0.004), (3700, 0.4, 0.003)], 0.03) * 0.3, 0.002)])
def snap(at, g=0.3, charge=0.55, what=None):
    """THE SHUTTER: the flash charging up to `at`, then the shutter and the flash pop on `at`"""
    if at is None: return
    if what: cue(at, what)
    if charge: place(flashwhine(charge), at - charge, g * 0.25)
    place(shutter(), at, g); place(flashpop(), at, g * 0.6)
def blip(f, d=0.035, a=0.5):
    L = int(d * SR); u = np.arange(L) / SR; return np.sin(2 * np.pi * f * u) * np.minimum(1, u / 0.002) * np.exp(-u / (d / 3)) * a
def scan(dur, f0=520, f1=1900, r0=5.0, r1=22.0, sweep=True):
    """THE SCAN: an enhance/search: blips stepping up in pitch (f0 -> f1) and speeding up (r0 -> r1 per s) over a soft
    sweep tone with a slow tremolo (the scan line)"""
    parts = []; t = 0.0; i = 0
    while t < dur:
        x = t / max(0.1, dur); f = f0 * (f1 / f0) ** x; f = f * (1.0 if i % 2 == 0 else 1.5 if f * 1.5 < 3800 else 0.75)
        parts.append((blip(f, 0.03, 0.4 + 0.3 * x), t)); t += 1 / (r0 + (r1 - r0) * x); i += 1
    if sweep:
        L = int(dur * SR); u = np.arange(L) / SR; fs = 300 * (1500 / 300) ** (u / dur)
        sw = np.sin(2 * np.pi * np.cumsum(fs) / SR) * (0.55 + 0.45 * np.sin(2 * np.pi * 6 * u)) * np.minimum(1, u / 0.2) * np.clip((dur - u) / 0.05, 0, 1) * 0.12
        parts.append((sw, 0))
    return seq(parts)
def lockon():   # a LOCK-ON: three quick rising beeps
    return seq([(blip(1318.5, 0.05, 0.5), 0), (blip(1568, 0.05, 0.5), 0.07), (blip(2093, 0.09, 0.55), 0.14)])
def matchchime():   # the MATCH: a bright three-note bell chime D F# A (tones under 4 kHz), over the lock-on
    return seq([(lockon() * 0.6, 0)] + [(bellnote(f, 0.7) * 0.5, 0.05 + 0.08 * i) for i, f in enumerate([1174.7, 1480.0, 1760.0])])
def errbuzz(dur=0.45):
    """an ERROR / no match: two low tones a semitone apart, beating, with an 8 Hz stutter (pure tones)"""
    L = int(dur * SR); u = np.arange(L) / SR
    y = (np.sin(2 * np.pi * 220 * u) + np.sin(2 * np.pi * 233 * u) + 0.4 * np.sin(2 * np.pi * 440 * u)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 8 * u)))
    y = lp(y, 6); return y * env_(L, 0.01, 0.05) * 0.35
def unlock():   # the network cracked open: a relay clack, a rising chirp, a little data scatter
    return seq([(relay(0.9) * 0.6, 0), (chirp(True) * 0.7, 0.05), (datachirps(0.6) * 0.4, 0.2)])
def lock():   # the phone LOCKS (ENCRYPTED): a falling chirp and a small latch clunk
    return seq([(chirp(False) * 0.6, 0), (modes([(140, 1.0, 0.03), (900, 0.5, 0.008), (2100, 0.3, 0.004)], 0.15) * 0.6, 0.15)])
def whistle(dur=0.6):
    """a REFEREE's pea whistle on the TV: a 2.6 kHz tone with the pea's fast 28 Hz warble (pure tones)"""
    L = int(dur * SR); u = np.arange(L) / SR; f = 2600 * (1 + 0.04 * np.sin(2 * np.pi * 28 * u))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.75 + 0.25 * np.sin(2 * np.pi * 28 * u)) * env_(L, 0.01, 0.08) * 0.5
def shiphorn(dur=2.0):
    """a far SHIP's horn on the Mersey: a low reed tone (110 Hz with harmonics), swelling and fading, softened"""
    L = int(dur * SR); u = np.arange(L) / SR; ph = 2 * np.pi * 110 * np.cumsum(1 + 0.003 * np.sin(2 * np.pi * 0.7 * u)) / SR
    y = sum(a * np.sin(h * ph) for h, a in [(1, 1.0), (2, 0.6), (3, 0.4), (4, 0.25), (5, 0.12)]) * np.sin(np.pi * np.minimum(1, u / dur)) ** 0.7
    return far(y, 6) / 2.4
def tvband(x):   # heard through the TV's small speakers: about 250 Hz - 3 kHz (a recording band-limited, not noise)
    return None if x is None else far(x - lp(x, SR // 250), 4)
def scritch(n_=5):   # a pen signing on the rind: quick soft tonal ticks
    return seq([(modes([(1600 * rng.uniform(0.9, 1.1), 1.0, 0.004), (700, 0.5, 0.006)], 0.03) * rng.uniform(0.5, 1.0), i * rng.uniform(0.06, 0.1)) for i in range(n_)])

def papers(at, g=0.1, dur=0.8):
    """a page turned / papers shuffled at the bench: a slice of a clean paper recording, softened"""
    if at is None: return
    for name, off in [('161421', rng.uniform(0.5, 5.0)), ('414555', rng.uniform(0.2, 1.5))][int(rng.integers(2)):][:1]:
        x = rec('paper', name)
        if x is not None: place(far(fade(x[int(off * SR):int((off + dur) * SR)].copy(), 0.08), 2), at, g)

# ---------------- tone-built sounds for 028 ----------------
def coin(j=1.0, d=0.7, ring=1.0):
    """THE COIN: a struck coin's 'ching' (inharmonic metal modes, all under 4 kHz) with a tiny contact tick"""
    spec = [(f * j, a, dd * ring) for f, a, dd in [(1650, 1.0, 0.22), (2480, 0.55, 0.15), (3350, 0.35, 0.09), (980, 0.25, 0.12), (3870, 0.2, 0.05)] if f * j < 4000]
    return seq([(modes(spec, d, 0.0004), 0), (modes([(1200 * j, 1.0, 0.002), (520, 0.5, 0.004)], 0.02) * 0.3, 0)])
def goldcoin(j=1.0):   # a heavy GOLD coin: lower, duller, shorter ring, and a weightier knock
    return seq([(modes([(f * j, a, dd) for f, a, dd in [(1050, 1.0, 0.12), (1640, 0.5, 0.08), (2300, 0.25, 0.05), (420, 0.4, 0.05)]], 0.4, 0.0005), 0),
                (modes([(260, 1.0, 0.02), (640, 0.4, 0.01)], 0.08) * 0.4, 0)])
def coinpour(dur, r0=8.0, r1=30.0, j0=0.85, j1=1.3, gold=False, fall=False):
    """coins POURING: clinks at a rate ramping r0 -> r1 per s, random pitches, a low pile clatter under them;
    fall = the pitch sinks and the rate thins (draining away)"""
    parts = []; t = 0.0
    while t < dur:
        x = t / max(0.1, dur); r = r0 + (r1 - r0) * x; jj = rng.uniform(j0, j1) * ((1 - 0.25 * x) if fall else 1)
        c = goldcoin(jj) if gold else coin(jj, 0.45, rng.uniform(0.4, 1.0)); parts.append((c * rng.uniform(0.3, 1.0), t))
        if rng.random() < 0.25: parts.append((modes([(rng.uniform(260, 420), 1.0, 0.02), (rng.uniform(700, 1100), 0.4, 0.008)], 0.06) * 0.35, t + 0.01))
        t += rng.exponential(1 / r) * 0.7 + 0.3 / r
    y = seq(parts) if parts else np.zeros(10); L = len(y); u = np.arange(L) / SR
    return y * np.minimum(1, u / 0.05) * np.clip((L / SR - u) / 0.15, 0, 1)
def split(levels=4, step=0.16):
    """the coin SPLITS into tiny pieces: one ching, then 2, 4, 8 ever smaller, higher, shorter tinks"""
    parts = [(coin(1.0), 0)]
    for lv in range(1, levels):
        for k in range(2 ** lv): parts.append((coin(1.0 + 0.22 * lv, 0.25, 0.6 / lv) * (0.8 / lv), lv * step + k * 0.022 + rng.uniform(0, 0.01)))
    return seq(parts)
def block(j=1.0):
    """THE BLOCK: the public ledger adding a block: a hard digital 'tock' (a short low knock and a high tick) + a blip"""
    return seq([(modes([(1180 * j, 1.0, 0.004), (2350 * j, 0.5, 0.002), (300, 0.6, 0.012)], 0.05, 0.0003), 0), (blip(1568 * j, 0.03, 0.25), 0.012)])
def chain(dur, r0=3.0, r1=10.0, j0=1.0, j1=1.0):
    """blocks chained one after another, the rate ramping r0 -> r1 per s (the trail / the ledger)"""
    parts = []; t = 0.0; i = 0
    while t < dur:
        x = t / max(0.1, dur); parts.append((block((j0 + (j1 - j0) * x) * (1.0 if i % 2 == 0 else 1.06)), t)); t += 1 / (r0 + (r1 - r0) * x); i += 1
    return seq(parts)
def kaching(big=1.0):
    """THE TICKER's KA-CHING: a cash register: the key's clack, the drawer bell (two struck bell notes under 4 kHz),
    the drawer rolling out (a short motor glide) and a coin chink"""
    return seq([(modes([(900, 1.0, 0.006), (1900, 0.5, 0.003), (260, 0.6, 0.015)], 0.05) * 0.6, 0),
                (bellnote(2093.0, 0.9) * 0.7, 0.05), (bellnote(2637.0, 0.9) * 0.6 * big, 0.1),
                (motor(0.22, 120, 70, amp=0.35, att=0.01, rel=0.06), 0.1), (modes([(170, 1.0, 0.05), (420, 0.5, 0.02)], 0.2) * 0.5, 0.32),
                (coin(1.1, 0.5) * 0.4, 0.34)])
def ticker(dur, f0=700, f1=2600, r0=6.0, r1=28.0):
    """THE TICKER: a rolling price counter: flap ticks speeding up (r0 -> r1 per s) and climbing in pitch (f0 -> f1),
    over a thin rising tone"""
    parts = []; t = 0.0
    while t < dur:
        x = t / max(0.1, dur); f = f0 * (f1 / f0) ** x
        parts.append((modes([(f, 1.0, 0.004), (f * 0.5, 0.5, 0.006), (240, 0.4, 0.008)], 0.04, 0.0003) * (0.5 + 0.4 * x), t)); t += 1 / (r0 + (r1 - r0) * x)
    L = int(dur * SR); u = np.arange(L) / SR; ff = 220 * (2 ** (2 * u / dur))
    parts.append((np.sin(2 * np.pi * np.cumsum(ff) / SR) * (u / dur) ** 2 * np.clip((dur - u) / 0.03, 0, 1) * 0.12, 0))
    return seq(parts)
def keyring():   # SECRET KEYS: a ring of keys jingling (short metal clinks 2.2-3.8 kHz, clustered)
    return seq([(modes([(rng.uniform(2200, 3300), 1.0, 0.03), (rng.uniform(3300, 3900), 0.4, 0.02), (rng.uniform(900, 1400), 0.3, 0.02)], 0.12, 0.0003) * rng.uniform(0.4, 1.0), rng.uniform(0, 0.35)) for _ in range(9)])
def shovel():
    """a SHOVEL biting into earth: a low dull thud of soil (damped low modes) and the blade's short steel 'shink'"""
    return seq([(modes([(72, 1.0, 0.08), (140, 0.7, 0.05), (310, 0.4, 0.02)], 0.4, 0.004), 0), (modes([(1150, 1.0, 0.03), (1730, 0.5, 0.02), (2600, 0.2, 0.012)], 0.15) * 0.25, 0.005)])
def soilpat():   # a trowel patting potting soil: a soft dull thud (low damped modes, no ring)
    return modes([(85 * rng.uniform(0.9, 1.1), 1.0, 0.03), (190, 0.6, 0.018), (420, 0.25, 0.008)], 0.15, 0.003)
def spindown(dur=1.6):
    """one coin SPINNING DOWN on a table (Euler's disk): rim ticks speeding up and getting quieter, then it settles"""
    parts = []; t = 0.0
    while t < dur:
        x = t / dur; parts.append((coin(1.15, 0.12, 0.3) * (0.7 - 0.45 * x), t)); t += 0.11 * (1 - 0.8 * x) + 0.012
    parts.append((modes([(180, 1.0, 0.04), (520, 0.4, 0.01)], 0.15) * 0.4, dur)); return seq(parts)
def atm():   # a bitcoin CASH MACHINE: three keypad beeps, the dispenser whirring and the notes sliding out (a paper slice)
    parts = [(sine(1000, 0.08, 0.003, 0.01, 0.4), i * 0.14) for i in range(3)] + [(motor(0.7, 90, 140, whine=700, amp=0.35), 0.45)]
    return seq(parts)
def doorbang():   # a federal agent's fist on the loft's steel-clad door: a deep boom with a metal rattle
    return seq([(doorknock(), 0), (modes([(330, 1.0, 0.05), (740, 0.5, 0.03), (1480, 0.25, 0.015)], 0.2) * 0.35, 0.005)])
def wail(dur=6.0):
    """a far US SIREN wailing: a sine sweeping 700 <-> 1500 Hz over ~3 s (with a 2nd harmonic), softened (tones)"""
    L = int(dur * SR); u = np.arange(L) / SR; f = 1100 + 400 * np.sin(2 * np.pi * u / 3.2 - 1.2)
    ph = 2 * np.pi * np.cumsum(f) / SR; y = (np.sin(ph) + 0.25 * np.sin(2 * ph)) * np.sin(np.pi * u / dur) ** 1.5
    return far(y, 8) * 0.5
def carpass(dur=3.0):
    """a far CAR passing on the street below: an engine tone (low harmonics) gliding with the doppler, swelling and fading"""
    L = int(dur * SR); u = np.arange(L) / SR; f = 32 * (1.06 - 0.12 / (1 + np.exp(-(u - dur / 2) * 4)))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(a * np.sin(h * ph + h) for h, a in [(1, 0.6), (2, 1.0), (3, 0.6), (4, 0.4), (6, 0.25), (8, 0.12)])
    return far(y * np.sin(np.pi * u / dur) ** 2, 6) / 2.2
def carhorn(dur=0.35):   # a far car horn: two reedy tones a third apart
    L = int(dur * SR); u = np.arange(L) / SR; y = sum(np.sin(2 * np.pi * f * u) + 0.4 * np.sin(4 * np.pi * f * u) for f in [415, 520])
    return far(y * env_(L, 0.01, 0.05), 5) / 3
def museumalarm(dur=1.2):   # a far gallery ALARM: a two-tone bell beeping (tones), softened
    parts = [(sine(1320 if i % 2 == 0 else 990, 0.14, 0.004, 0.02, 0.4), i * 0.2) for i in range(int(dur / 0.2))]
    return far(seq(parts), 4)
def bassthump():   # the BEAT drops: a sub kick with a pitch drop (pure tones)
    L = int(0.6 * SR); t = np.arange(L) / SR; f = 45 + 70 * np.exp(-t / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22) * np.minimum(1, t / 0.002)
def vault():
    """THE LOCK at full size: a VAULT door slamming: the steel boom with a long low ring and the bolts throwing"""
    return seq([(celldoor(), 0), (clunk() * 0.6, 0.25), (relay(0.6) * 0.4, 0.5), (relay(0.55) * 0.4, 0.58)])


# ---------------- tone-built sounds for 027 ----------------
DTMF_ROW, DTMF_COL = [697, 770, 852, 941], [1209, 1336, 1477]
def dtmf(digit):
    """one touch-tone key: the two DTMF sines for the digit (all under 1.5 kHz) and the key's soft plastic tick"""
    d = '123456789*0#'.index(digit); L = int(0.09 * SR); u = np.arange(L) / SR
    y = (np.sin(2 * np.pi * DTMF_ROW[d // 3] * u) + np.sin(2 * np.pi * DTMF_COL[d % 3] * u)) * 0.3 * env_(L, 0.004, 0.01)
    return seq([(y, 0.01), (modes([(1400, 1.0, 0.002), (520, 0.5, 0.004)], 0.02) * 0.25, 0)])
def dial(number='5559731'):
    return seq([(dtmf(c), i * 0.13 + rng.uniform(0, 0.03)) for i, c in enumerate(number)])
def ring(n_=2, gap=0.45, burst=0.75):
    """THE PHONE: the desk phone's electronic trill, n_ bursts"""
    return seq([(deskphone(burst), i * (burst + gap)) for i in range(n_)])
def pickup():
    """a handset lifted off its cradle: the hook switch clack and a plastic rattle"""
    return seq([(modes([(1650, 1.0, 0.004), (760, 0.6, 0.008), (260, 0.4, 0.02)], 0.08, 0.0003), 0),
                (modes([(2100, 1.0, 0.003), (980, 0.5, 0.006)], 0.05) * 0.45, 0.05)])
def hangup():   # the handset set down: a dull plastic knock and the hook switch
    return seq([(modes([(180, 1.0, 0.03), (520, 0.6, 0.012), (1300, 0.3, 0.005)], 0.15, 0.001), 0), (modes([(1650, 1.0, 0.004), (760, 0.5, 0.008)], 0.05) * 0.5, 0.03)])
def progress(dur, f0=660, f1=1320):
    """THE CLICK's install: soft progress blips stepping up in pitch and speeding up, then the done chime"""
    parts = []; t = 0.0; i = 0
    while t < dur:
        x = t / max(0.1, dur); parts.append((blip(f0 * (f1 / f0) ** x, 0.035, 0.35 + 0.25 * x), t)); t += 1 / (4.0 + 10.0 * x); i += 1
    return seq(parts + [(donechime(), dur)])
def donechime():   # a done / OK chime: two soft bell notes a fifth apart (under 4 kHz)
    return seq([(bellnote(1046.5, 0.6) * 0.5, 0), (bellnote(1568.0, 0.8) * 0.5, 0.09)])
def buzzer(dur=0.9):
    """THE CELL DOOR's release BUZZER: a harsh 120 Hz buzz (odd + even harmonics up to ~2 kHz), the bolt throwing after it"""
    L = int(dur * SR); u = np.arange(L) / SR; y = sum((1 / h) * np.sin(2 * np.pi * 120 * h * u + h) for h in range(1, 17))
    y = y / (np.abs(y).max() + 1e-9) * env_(L, 0.01, 0.04)
    return seq([(y * 0.6, 0), (relay(0.6) * 0.5, dur + 0.02), (clunk() * 0.5, dur + 0.06)])
def fluor(seconds):
    """a FLUORESCENT tube bank: 120 Hz with its buzzy harmonics, a faint 50 Hz-free flicker wander (pure tones)"""
    L = int(seconds * SR); u = np.arange(L) / SR; w = 1 + 0.002 * np.sin(2 * np.pi * 0.13 * u)
    ph = 2 * np.pi * 120 * np.cumsum(w) / SR; y = sum(a * np.sin(h * ph + h) for h, a in [(1, 1.0), (2, 0.35), (3, 0.3), (5, 0.12), (7, 0.06), (9, 0.04)])
    y *= 1 + 0.06 * np.sin(2 * np.pi * 0.7 * u); return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def radtick():   # a radiator ticking as it warms: a tiny metal tick
    return modes([(rng.uniform(1700, 2300), 1.0, 0.004), (rng.uniform(600, 800), 0.5, 0.008)], 0.03) * rng.uniform(0.5, 1.0)
def slushcar(dur=4.0):
    """a far car crawling past on slush: a low engine tone gliding with the doppler and the tyres' slow low swish made as
    a soft wobbling low tone (no noise), all softened through the window"""
    L = int(dur * SR); u = np.arange(L) / SR; e = np.sin(np.pi * u / dur) ** 2
    f = 28 * (1.05 - 0.1 / (1 + np.exp(-(u - dur / 2) * 3))); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(a * np.sin(h * ph + h) for h, a in [(1, 0.6), (2, 1.0), (3, 0.5), (4, 0.3), (6, 0.15)])
    sw = np.sin(2 * np.pi * np.cumsum(150 + 40 * np.sin(2 * np.pi * 0.5 * u)) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * u)) * 0.35
    return far((y + sw) * e, 8) / 2.4
def whooshrec(dur=0.9):   # a recorded whoosh (whoosh/848212, CC0) for the data pouring out
    w = rec('whoosh', '848212'); return None if w is None else fade(w[:int(dur * SR)].copy(), 0.05)
def paperslap():   # a hand slapping down on the open binder
    return seq([(modes([(140, 1.0, 0.03), (330, 0.6, 0.015), (800, 0.3, 0.006)], 0.15, 0.001), 0)])

# ---------------- tone-built sounds for 029 ----------------
def tvhum(seconds):
    """a flat TV's power supply and backlight: 100 Hz mains buzz with a thin 1 kHz-ish coil whine (pure tones)"""
    L = int(seconds * SR); u = np.arange(L) / SR
    y = 0.6 * np.sin(2 * np.pi * 100 * u) + 0.25 * np.sin(2 * np.pi * 200 * u) + 0.12 * np.sin(2 * np.pi * 300 * u) + 0.05 * np.sin(2 * np.pi * 1210 * u + 0.3 * np.sin(2 * np.pi * 0.3 * u))
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def tvon(big=1.0):
    """THE TV switching ON: the power relay's click, the speaker's low 'thunk' as the amp wakes, a short hum swell and the
    standby-to-on chime (two soft notes up a fifth)"""
    th = modes([(52, 1.0, 0.14), (104, 0.7, 0.08), (230, 0.4, 0.03), (480, 0.2, 0.012)], 0.7, 0.002)
    h = tvhum(0.9) * np.linspace(0, 1, int(0.9 * SR)) ** 0.5 * np.linspace(1, 0.3, int(0.9 * SR)) * 0.6
    ch = seq([(bellnote(880.0, 0.5) * 0.35, 0), (bellnote(1318.5, 0.7) * 0.35, 0.12)])
    return seq([(relay(0.85) * 0.5, 0), (th * (0.8 + 0.4 * big), 0.015), (h * big, 0.03), (ch * big, 0.25)])
def tvoff():
    """THE TV switching OFF: the relay clack, the picture collapsing (a falling sine 'fwump' 300 -> 40 Hz) and a small
    speaker pop; the hum is cut dead"""
    L = int(0.55 * SR); u = np.arange(L) / SR; f = 40 + 260 * np.exp(-u / 0.09)
    fw = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / 0.18) * np.minimum(1, u / 0.003)
    pop = modes([(70, 1.0, 0.05), (160, 0.5, 0.02)], 0.2, 0.001)
    return seq([(relay(0.8) * 0.6, 0), (fw * 0.9, 0.01), (pop * 0.5, 0.02), (bellnote(659.3, 0.4) * 0.15, 0.03)])
def remoteblip(f=1318.5):   # a remote button pressed and the stick's menu answering: a soft rubber click + a short sine blip
    return seq([(modes([(1500, 1.0, 0.002), (450, 0.5, 0.005)], 0.02) * 0.3, 0), (blip(f, 0.04, 0.45), 0.02)])
def plugin():
    """the STREAMING STICK pushed into the TV's port: a firm plastic click, a tiny scrape tick and the connect chime"""
    return seq([(modes([(2100, 1.0, 0.003), (3200, 0.4, 0.002), (700, 0.6, 0.008), (190, 0.4, 0.02)], 0.06, 0.0003), 0),
                (modes([(2500, 1.0, 0.002), (900, 0.4, 0.004)], 0.03) * 0.4, 0.07),
                (blip(988.0, 0.06, 0.4), 0.3), (blip(1480.0, 0.09, 0.45), 0.38)])
def tap(j=1.0):   # a fingertip on the phone's glass with the haptic tick: a short soft knock + a tiny high tick
    return seq([(modes([(330 * j, 1.0, 0.006), (900 * j, 0.5, 0.003)], 0.03, 0.0008) * 0.7, 0), (modes([(2400 * j, 1.0, 0.0015)], 0.01) * 0.25, 0.002)])
def taps(at, dur, rate=7.0, g=0.12):
    if at is None: return
    t = at
    while t < at + dur:
        place(tap(rng.uniform(0.9, 1.15)), t, g * rng.uniform(0.7, 1.0)); t += rng.exponential(1 / rate) * 0.6 + 0.4 / rate
def unlockph():   # the phone UNLOCKING: a soft click and a quick rising two-note blip
    return seq([(tap(1.0) * 0.8, 0), (blip(1046.5, 0.04, 0.4), 0.05), (blip(1568.0, 0.06, 0.4), 0.11)])
def notif(j=1.0):   # one notification on a gamer's phone/PC: encping at a random pitch (the storm uses many)
    return encping(j)
def storm(dur, r0=2.0, r1=14.0):
    """the NOTIFICATION STORM: pings at random pitches (all under 4 kHz), the rate climbing r0 -> r1 per s"""
    parts = []; t = 0.0
    while t < dur:
        x = t / max(0.1, dur); jj = float(rng.choice([0.84, 0.94, 1.0, 1.12, 1.26, 1.33]))
        parts.append((notif(jj) * rng.uniform(0.35, 0.9), t)); t += rng.exponential(1 / (r0 + (r1 - r0) * x)) * 0.7 + 0.3 / (r0 + (r1 - r0) * x)
    return seq(parts) if parts else np.zeros(10)
def upload(dur, f0=620, f1=1660, r0=3.0, r1=16.0):
    """UPLOAD ticks: soft blips stepping up in pitch and speeding up (each a clip going up), no done chime"""
    parts = []; t = 0.0
    while t < dur:
        x = t / max(0.1, dur); parts.append((blip(f0 * (f1 / f0) ** x, 0.03, 0.3 + 0.3 * x), t)); t += 1 / (r0 + (r1 - r0) * x)
    return seq(parts)
def lidshut():   # a laptop LID shut: a dull plastic clap with a hinge tick
    return seq([(modes([(1900, 1.0, 0.002), (800, 0.5, 0.004)], 0.02) * 0.3, 0), (modes([(210, 1.0, 0.025), (560, 0.7, 0.012), (1350, 0.35, 0.005)], 0.15, 0.0006), 0.03)])
def zipper(dur=0.45):
    """an evidence bag ZIPPED: a fast train of tiny tonal teeth ticks, rising in rate and pitch (no noise)"""
    parts = []; t = 0.0
    while t < dur:
        x = t / dur; f = 1300 + 900 * x
        parts.append((modes([(f * rng.uniform(0.95, 1.05), 1.0, 0.0018), (f * 0.45, 0.5, 0.003)], 0.012, 0.0002) * rng.uniform(0.5, 1.0), t)); t += 1 / (55 + 70 * x)
    return seq(parts)
def boxclunk():   # the laptop dropped into an evidence box: a hollow cardboard-and-plastic thump
    return seq([(modes([(95, 1.0, 0.06), (190, 0.7, 0.035), (410, 0.4, 0.015), (900, 0.2, 0.006)], 0.35, 0.001), 0), (lidshut() * 0.3, 0.01)])
def keycard():   # a hotel key-card lock: two green beeps and the latch motor's clunk
    return seq([(sine(2093.0, 0.07, 0.002, 0.01, 0.3), 0), (sine(2093.0, 0.07, 0.002, 0.01, 0.3), 0.11),
                (motor(0.18, 160, 120, amp=0.3, att=0.01, rel=0.03), 0.2), (modes([(150, 1.0, 0.03), (700, 0.5, 0.01)], 0.12) * 0.5, 0.38)])
def latchopen():   # a hotel door opened: the lever's latch click and a short low swing creak (tone glide)
    L = int(0.7 * SR); u = np.arange(L) / SR; f = 210 + 70 * np.sin(np.pi * u / 0.7)
    cr = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * u)) * np.sin(np.pi * u / 0.7) ** 2 * 0.25
    return seq([(modes([(1250, 1.0, 0.004), (520, 0.6, 0.01), (180, 0.4, 0.02)], 0.06, 0.0004) * 0.6, 0), (cr, 0.06)])
def fridge(seconds):
    """the MINIBAR fridge: a compressor's low hum (50 Hz harmonics) that cycles on and off every ~8-12 s, with a soft
    relay tick each time (pure tones)"""
    L = int(seconds * SR); u = np.arange(L) / SR; ph = 2 * np.pi * 50 * np.cumsum(1 + 0.003 * np.sin(2 * np.pi * 0.21 * u)) / SR
    y = 0.7 * np.sin(2 * ph) + 0.4 * np.sin(3 * ph) + 0.2 * np.sin(5 * ph)
    g = np.zeros(L); t = rng.uniform(0, 3.0); on = True
    while t < seconds:
        d = rng.uniform(6.0, 10.0) if on else rng.uniform(2.5, 4.0); a, b = int(t * SR), min(L, int((t + d) * SR))
        if on and b > a: g[a:b] = 1
        t += d; on = not on
    g = lp(lp(g, SR // 8), SR // 8); return y * g / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def liftding():   # a far hotel LIFT arriving: one soft two-tone ding (softened)
    return far(seq([(bellnote(1318.5, 0.9) * 0.4, 0), (bellnote(1046.5, 1.1) * 0.4, 0.3)]), 3)
def carlock():   # a car's central locking down in the car park: two short chirps and the lock thunk (softened)
    return far(seq([(sine(2200, 0.06, 0.003, 0.02, 0.4), 0), (sine(2200, 0.06, 0.003, 0.02, 0.4), 0.12), (modes([(120, 1.0, 0.03), (420, 0.4, 0.01)], 0.12) * 0.6, 0.2)]), 2)
def cuffs(at, g=0.12):
    """the HANDCUFFS ratcheting shut (tone-built: the recordings in assets/sfx/cuffs are too breathy for the hiss scan):
    the bracelet's metal clink, then quick pawl clicks over the teeth and a little chain jingle"""
    if at is None: return
    parts = [(modes([(1850, 1.0, 0.03), (2900, 0.4, 0.02), (720, 0.5, 0.02)], 0.15, 0.0003) * 0.7, 0)]
    for i in range(7): parts.append((modes([(2300 * rng.uniform(0.95, 1.05), 1.0, 0.0025), (1100, 0.5, 0.004), (420, 0.3, 0.006)], 0.02, 0.0002) * 0.6, 0.12 + i * 0.032))
    parts.append((keyring() * 0.35, 0.4)); place(seq(parts), at, g)


# ---------------- tone-built sounds for 030 ----------------
def friend(j=1.0, big=1.0):
    """THE FRIEND: a 2005-web 'friend added' notification: a bubbly pop (a fast sine glide up) and a bright two-note
    ding a major third apart (bell partials, all under 4 kHz)"""
    L = int(0.07 * SR); u = np.arange(L) / SR; f = 380 * j + 1500 * j * u / 0.07
    pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, u / 0.002) * np.exp(-u / 0.025) * 0.6
    return seq([(pop, 0), (bellnote(1567.98 * j, 0.45) * 0.55 * big, 0.04), (bellnote(1975.5 * j, 0.6) * 0.5 * big, 0.11)])
def sadding():
    """the last FRIEND: one slow, low, lonely ding falling a semitone (no pop)"""
    L = int(1.4 * SR); u = np.arange(L) / SR; f = 1046.5 * (1 - 0.055 * np.minimum(1, u / 0.6))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = (np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.12 * np.sin(2.76 * ph)) * np.exp(-u / 0.5) * np.minimum(1, u / 0.003)
    return y * 0.5
def dings(dur, r0, r1, j0=0.9, j1=1.25, g0=0.6, g1=1.0):
    """friends ARRIVING: dings at a rate ramping r0 -> r1 per s, random pitches (under 4 kHz), overlapping when fast"""
    parts = []; t = 0.0
    while t < dur:
        x = t / max(0.1, dur); r = r0 + (r1 - r0) * x; jj = float(rng.choice([0.84, 0.89, 1.0, 1.12, 1.19, 1.26])) * rng.uniform(0.99, 1.01)
        jj = min(jj, j1 + 0.05) if jj > j0 else j0; parts.append((friend(jj) * rng.uniform(0.45, 1.0) * (g0 + (g1 - g0) * x), t))
        t += rng.exponential(1 / r) * 0.6 + 0.4 / r
    return seq(parts) if parts else np.zeros(10)
def loginerr():   # a LOGIN refused: two short falling tones (the 2005 'error' bonk), soft
    return seq([(sine(587.3, 0.12, 0.003, 0.03, 0.45), 0), (sine(440.0, 0.22, 0.003, 0.08, 0.45), 0.13), (modes([(220, 1.0, 0.03), (440, 0.4, 0.01)], 0.12) * 0.3, 0.13)])
def crt(seconds):
    """his CRT monitor: the 60 Hz buzz of the tube (US mains) with a very faint thin whine (pure tones)"""
    L = int(seconds * SR); u = np.arange(L) / SR
    y = 0.55 * np.sin(2 * np.pi * 60 * u) + 0.3 * np.sin(2 * np.pi * 120 * u) + 0.12 * np.sin(2 * np.pi * 180 * u) + 0.015 * np.sin(2 * np.pi * 7867 * u)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def servers(seconds):
    """the SERVER ROOM: 60 Hz mains hum and a bank of fans at slightly different speeds beating slowly (pure tones)"""
    L = int(seconds * SR); u = np.arange(L) / SR; y = 0.5 * np.sin(2 * np.pi * 120 * u) + 0.2 * np.sin(2 * np.pi * 240 * u)
    for f0, a in [(173, 0.35), (181, 0.3), (226, 0.22), (347, 0.12), (452, 0.08)]:
        ph = 2 * np.pi * f0 * np.cumsum(1 + 0.004 * np.sin(2 * np.pi * rng.uniform(0.05, 0.2) * u + rng.random() * 6)) / SR; y = y + a * np.sin(ph)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def alarmbeep(f=880.0, n_=3, gap=0.18):   # a server ALARM: short square-ish beeps (odd harmonics under 4 kHz)
    def bp():
        L = int(0.11 * SR); u = np.arange(L) / SR
        return sum(np.sin(2 * np.pi * f * h * u) / h for h in (1, 3) if f * h < 4000) * env_(L, 0.003, 0.01) * 0.4
    return seq([(bp(), i * gap) for i in range(n_)])
def bigoff():
    """THE SHUTDOWN at full size: a huge breaker THUNK, the room's hum collapsing (a falling glide) and the relays dropping"""
    L = int(1.6 * SR); u = np.arange(L) / SR; f = 30 + 210 * np.exp(-u / 0.25)
    fw = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / 0.5) * np.minimum(1, u / 0.004)
    return seq([(clunk(), 0), (thud() * 0.8, 0.01), (fw * 0.8, 0.02), (powerdown(0.7, 1.5) * 0.6, 0.03), (relay(0.7) * 0.4, 0.4), (relay(0.65) * 0.35, 0.55)])
def birdcall():
    """a small songbird outside: 2-5 quick sine chirps sweeping 2.2-3.8 kHz, sometimes a trill"""
    parts = []; t = 0.0
    for _ in range(int(rng.integers(2, 6))):
        d = rng.uniform(0.05, 0.12); L = int(d * SR); u = np.arange(L) / SR; f0 = rng.uniform(2200, 3200); f1 = min(3900, f0 * rng.uniform(0.8, 1.3))
        f = f0 + (f1 - f0) * u / d + (180 * np.sin(2 * np.pi * 45 * u) if rng.random() < 0.3 else 0)
        parts.append((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u / d) ** 2 * 0.4, t)); t += d + rng.uniform(0.03, 0.12)
    return far(seq(parts), 2)
def locker(j=1.0):   # a school LOCKER door clanging shut: thin steel panel modes and the latch
    return seq([(modes([(310 * j, 1.0, 0.12), (620 * j, 0.6, 0.08), (1120 * j, 0.45, 0.05), (1730 * j, 0.3, 0.04), (2480 * j, 0.2, 0.03)], 0.6, 0.0006), 0),
                (modes([(1900, 1.0, 0.004), (800, 0.5, 0.008)], 0.04) * 0.4, 0.06)])
def doorburst():
    """the apartment door BURST open: a huge wood boom, the frame splintering (fast low cracks) and the door hitting the wall"""
    cracks = [(modes([(rng.uniform(300, 700), 1.0, 0.012), (rng.uniform(900, 1800), 0.5, 0.006)], 0.06, 0.0004) * rng.uniform(0.3, 0.7), 0.02 + i * 0.025) for i in range(5)]
    return seq([(doorknock() * 1.0, 0), (thud() * 0.9, 0.005)] + cracks + [(doorknock() * 0.6, 0.32), (modes([(140, 1.0, 0.06), (420, 0.5, 0.02)], 0.3) * 0.5, 0.34)])

# ---------------- recordings fetched by audio.sh (033): read whole, never trimmed, so offsets match the files ----------------
_RAW = {}
def raw(folder, name):
    """a recording from assets/sfx/<folder>/<name>*.wav, peak-normalised, at SR, NOT trimmed (offsets below are the file's)"""
    import glob
    fs = sorted(glob.glob(f'{SFX}/{folder}/{name}*.wav'))
    if not fs: print(f'  [mix] recording {folder}/{name} missing (audio.sh fetches it); layer skipped', file=sys.stderr); return None
    if fs[0] not in _RAW:
        x = rd(fs[0]).astype(np.float64); _RAW[fs[0]] = x / (np.abs(x).max() + 1e-9)
    return _RAW[fs[0]]
def rslice(folder, name, a, b, f=0.05):
    x = raw(folder, name); return None if x is None else fade(x[int(a * SR):int(b * SR)].copy(), f)
def dull(x, k=4, n_=2):   # inside the car / through glass: the top rolled off (a recording softened, not noise)
    if x is None: return None
    for _ in range(n_): x = lp(x, k)
    return x
def bedraw(folder, name, a, b, g, soft=3, mask=None, off=0.0):
    """a recorded bed from a to b: looped with crossfades, softened, RMS-normalised like bedrec, optionally shaped by mask(a, L)"""
    x = raw(folder, name)
    if x is None or b - a <= 0: return
    if off: x = np.roll(x, -int(off * SR))
    y = loop(dull(x, soft) if soft else x, b - a)
    if y is None: return
    y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
    if mask is not None: y = y * mask(a, len(y))
    place(fade(y, 0.5), a, g * 0.4)


# ---------------- tone-built sounds for 033 (sqbeep, whinefall, drone from 032) ----------------
def sqbeep(f, d, a=0.4, att=0.003, rel=0.015):   # a square-ish electronic beep (odd harmonics, all under 3.6 kHz)
    L = int(d * SR); u = np.arange(L) / SR
    return sum(np.sin(2 * np.pi * f * k * u) / k for k in (1, 3, 5) if f * k < 3600) * env_(L, att, rel) * a
def whinefall(dur=1.0, f0=2200.0, f1=110.0):
    """a falling electronic whine: a sine gliding f0 -> f1 (fast then slow), a sub-octave under it, fading"""
    L = int(dur * SR); u = np.arange(L) / SR; f = f1 + (f0 - f1) * np.exp(-u / (0.28 * dur)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.45 * np.sin(ph / 2)) * (1 + 0.04 * np.sin(2 * np.pi * 6 * u)) * np.exp(-u / (0.5 * dur))
    return y * np.minimum(1, u / 0.004) * np.clip((dur - u) / 0.05, 0, 1) * 0.6
def resamp(x, j):   # play a recording j times faster (pitch up by j): a plain interpolation, no filtering
    if x is None or abs(j - 1) < 1e-3: return x
    return np.interp(np.arange(0, len(x) - 1, j), np.arange(len(x)), x)

# THE PING: a phone notification. Recorded (notification/782969: a short percussive two-note alert; notification/638851:
# a soft phone ping ~1.0-1.9 s into its file) at a few pitches, or the tone-built encping from 026.
_PINGS = None
def _pings():
    global _PINGS
    if _PINGS is None:
        a = raw('notification', '782969'); b = rslice('notification', '638851', 0.95, 2.1, 0.02)
        _PINGS = [p / (np.abs(p).max() + 1e-9) for p in (a, b) if p is not None and len(p) > 100]
    return _PINGS
PING_G = 2.5   # THE PING sits above the wheels and the river (at 1.0 the chorus vanished under them: 1-3.5 kHz ~-45 dBFS)
def ping(j=1.0, which=None):
    return _ping(j, which) * PING_G
def _ping(j=1.0, which=None):
    ps = _pings(); r_ = rng.random() if which is None else which
    if ps and r_ < 0.7: return dull(resamp(ps[int(rng.integers(len(ps)))] if which is None else ps[min(len(ps) - 1, int(which))], j), 2, 1)
    return encping(j) * 0.8
def chorus(dur, r0=2.0, r1=14.0, js=(0.84, 0.94, 1.0, 1.06, 1.12, 1.19, 1.26), g0=0.5, g1=1.0):
    """THE PING multiplying: pings at random pitches, the rate climbing r0 -> r1 per s (ninety-nine phones answering)"""
    parts = []; t = 0.0
    while t < dur:
        x = t / max(0.1, dur); r = r0 + (r1 - r0) * x
        parts.append((ping(float(rng.choice(js))) * rng.uniform(0.4, 1.0) * (g0 + (g1 - g0) * x), t)); t += rng.exponential(1 / r) * 0.6 + 0.4 / r
    return seq(parts) if parts else np.zeros(10)
def unison(n_=6, spread=0.05):   # many phones pinging at once ("the same map app"): a chord of pings, slightly smeared
    return seq([(ping(j) * 0.6, rng.uniform(0, spread)) for j in [0.89, 1.0, 1.12, 1.19, 1.33, 1.5][:n_]])
def reroute():
    """the map REROUTING a driver: a falling two-note nav chime and a quick three-blip 'recalculating' run (tones)"""
    return seq([(bellnote(1318.5, 0.5) * 0.5, 0), (bellnote(987.8, 0.7) * 0.5, 0.14),
                (blip(1568, 0.03, 0.3), 0.45), (blip(1760, 0.03, 0.3), 0.52), (blip(2093, 0.04, 0.3), 0.59)]) * 1.6
def mapalert(big=0.0):
    """THE JAM: the road going RED on the map: a low two-tone alert falling (D5 -> A4, square-ish) over a soft low swell;
    big adds a third, lower tone and a thicker swell"""
    parts = [(sqbeep(587.3, 0.16, 0.3), 0), (sqbeep(440.0, 0.3, 0.32), 0.18)]
    L = int(0.9 * SR); u = np.arange(L) / SR; sw = (np.sin(2 * np.pi * 110 * u) + 0.4 * np.sin(2 * np.pi * 165 * u)) * np.sin(np.pi * u / 0.9) ** 2
    parts.append((sw * (0.15 + 0.2 * big), 0.05))
    if big >= 0.5: parts += [(sqbeep(293.7, 0.45, 0.32), 0.5), (bellnote(220, 1.2) * 0.4 * big, 0.5)]
    return seq(parts) * 1.6
def greenchime():   # the road back to GREEN: a rising two-note chime (tones)
    return seq([(bellnote(880.0, 0.5) * 0.45, 0), (bellnote(1318.5, 0.8) * 0.45, 0.12)]) * 1.5
def rattle(n_=8, dur=0.25, j=1.0):
    """the PHONES knocking together in the wagon's tray: a cluster of small hard-plastic taps (1.1-3.4 kHz modes on a
    little low body knock), all short"""
    parts = [(modes([(rng.uniform(1100, 3400) * j, 1.0, rng.uniform(0.002, 0.005)), (rng.uniform(500, 900), 0.5, 0.006), (rng.uniform(180, 260), 0.3, 0.01)], 0.03, 0.0003)
              * rng.uniform(0.3, 1.0), rng.uniform(0, dur)) for _ in range(n_)]
    return seq(parts)
def joint():   # a bridge DECK JOINT under the small wheels: a hollow double knock (front wheels, back wheels)
    k = modes([(120, 1.0, 0.05), (260, 0.7, 0.03), (610, 0.4, 0.012), (1400, 0.15, 0.004)], 0.3, 0.001)
    return seq([(k, 0), (k * 0.75, rng.uniform(0.22, 0.3))])
def kerb():   # the wagon bumping over a kerb edge: a heavier knock and a big phone rattle
    return seq([(modes([(95, 1.0, 0.06), (210, 0.7, 0.03), (520, 0.4, 0.012)], 0.35, 0.001), 0), (rattle(16, 0.3), 0.01)])
def simclick():   # a SIM card clicked into a phone: two tiny plastic clicks
    return seq([(modes([(2600, 1.0, 0.002), (1100, 0.5, 0.004)], 0.02, 0.0002) * 0.6, 0), (modes([(3100, 1.0, 0.0018), (1300, 0.4, 0.003)], 0.02, 0.0002) * 0.5, 0.06)])
def chalk(j=1.0):
    """one CHALK tally mark on a blackboard: a short dry scrape made as a fast train of tiny tonal ticks (no noise) and
    the chalk's tap"""
    parts = [(modes([(900 * j, 1.0, 0.004), (2200 * j, 0.5, 0.002)], 0.02, 0.0003) * 0.8, 0)]
    for i in range(9): parts.append((modes([(rng.uniform(1500, 2600) * j, 1.0, 0.0015), (700, 0.3, 0.003)], 0.01, 0.0002) * rng.uniform(0.2, 0.5), 0.01 + i * 0.011))
    return seq(parts)
def bagthump(j=1.0):   # a school BAG set down on a desk: a soft heavy fabric thump (low damped modes, no ring)
    return modes([(70 * j, 1.0, 0.05), (150 * j, 0.8, 0.03), (330 * j, 0.35, 0.012), (700 * j, 0.1, 0.005)], 0.3, 0.004)
def handbell():   # a teacher's small HAND BELL rung twice (struck bell partials under 4 kHz)
    def b_(f):
        L = int(0.9 * SR); u = np.arange(L) / SR
        return sum(a * np.sin(2 * np.pi * f * k * u) * np.exp(-u / d) for k, a, d in [(1, 1.0, 0.35), (2.0, 0.4, 0.2), (2.76, 0.25, 0.1)] if f * k < 4000) * np.minimum(1, u / 0.001)
    return seq([(b_(1244.5) * 0.4, 0), (b_(1244.5) * 0.35, 0.16), (b_(1244.5) * 0.3, 0.3)])
def camelbell():   # a CAMEL's neck bell: a low hollow copper bell with its clapper, two swings (tones)
    def b_(f, g):
        L = int(1.2 * SR); u = np.arange(L) / SR
        return sum(a * np.sin(2 * np.pi * f * k * u) * np.exp(-u / d) for k, a, d in [(1, 1.0, 0.4), (1.52, 0.6, 0.25), (2.31, 0.35, 0.15), (3.1, 0.2, 0.08)] if f * k < 4000) * np.minimum(1, u / 0.001) * g
    return seq([(b_(523.3, 0.45), 0), (b_(523.3, 0.35), 0.38), (modes([(1400, 1.0, 0.003), (600, 0.4, 0.005)], 0.02) * 0.2, 0.38)])
def paintswipe(dur=0.6):   # the map PAINTING the road red: a soft rising sine glide with a slow shimmer (tones)
    L = int(dur * SR); u = np.arange(L) / SR; f = 300 * (4 ** (u / dur))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * u)) * np.sin(np.pi * u / dur) ** 2 * 0.35
def engine(seconds, rev=None):
    """the DRIVER's engine note: firing harmonics at a town pitch; rev = (t, dur) a rev-up as he swings round"""
    L = int(seconds * SR); u = np.arange(L) / SR; s = np.zeros(L)
    if rev: s = np.clip((u - rev[0]) / 0.25, 0, 1) * np.clip((rev[0] + rev[1] - u) / 0.6, 0, 1)
    f = (30 + 30 * s) * (1 + 0.01 * np.sin(2 * np.pi * 0.3 * u)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(am * np.sin(h * ph + h) for h, am in [(1, 0.6), (2, 1.0), (3, 0.5), (4, 0.35), (6, 0.15)]) * (0.6 + 0.6 * s)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def horn(at, g=0.12, which=0, h=False, soft=1):
    """a CAR HORN: horn/684521 (a car horn in passing traffic, the honk ~2.8-4.6 s in) or horn/329612 (a small car's horn,
    ~3.0-4.4 s in)"""
    if at is None: return
    y = rslice('horn', '684521', 2.75, 4.7, 0.05) if which == 0 else rslice('horn', '329612', 2.95, 4.4, 0.04)
    if y is not None: (placeh if h else place)(dull(y, 2, soft) if soft else y, at - (0.05 if which == 0 else 0.05), g)


# ---------------- scene plan (from the SCENES table) ----------------
def _st(t):
    if isinstance(t, (tuple, list)):
        try:
            b_, w_, n_, o_ = (list(t) + [None, 1, 0.0])[:4]
            return (BS(b_) if w_ is None else WT(b_, w_, n_)) + o_
        except Exception: return 0.0
    return float(t)
SCN = sorted([(max(0.0, _st(t)), p) for t, p in SCENES])
PLACES = {p: [] for p in ['street', 'house', 'garage', 'city', 'diagram', 'kitchen']}
def _plan():
    cuts = [(t, p) for t, p in SCN if t < D_] + [(D_, None)]
    if cuts[0][0] > 0: cuts.insert(0, (0.0, cuts[0][1]))
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a and where in PLACES:
            if PLACES[where] and abs(PLACES[where][-1][1] - a) < 1e-6: PLACES[where][-1] = (PLACES[where][-1][0], b)
            else: PLACES[where].append((a, b))
guard(_plan)
if not any(PLACES.values()): PLACES['street'].append((0.0, D_))
SIL_B = WT('see', 'You') - 0.01                    # the turn: "You see, when a warden couldn't read a car's plate"
SIL_A = SIL_B - 1.0                                # about 1 s of near-silence before it (under "end up with him?")
fxh = np.zeros_like(fx)                            # a layer NOT gated by the near-silence (the hits)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)
def hushed(t, pre=0.6): return SIL_A - pre < t < SIL_B + 0.2

# ---------------- tone-built and recorded sounds for 035 ----------------
def onpeak(x, at):   # where to place a short recording so its loudest moment lands on `at`
    return None if x is None or at is None else at - int(np.abs(x).argmax()) / SR
def screwdriver(at, dur=1.0, g=0.12, off=0.3):
    """THE PLATE going on: screwdriver/707529 (a screwdriver driving a screw into wood), softened, with tone-built
    ratchet ticks on each turn"""
    if at is None: return
    x = rslice('screwdriver', '707529', off, off + dur, 0.08)
    if x is not None: place(dull(x, 3, 1), at, g)
    t = 0.0
    while t < dur - 0.1:
        place(modes([(1850 * rng.uniform(0.95, 1.05), 1.0, 0.003), (720, 0.5, 0.006)], 0.03, 0.0003), at + t, g * 0.25); t += rng.uniform(0.16, 0.24)
def plateknock(j=1.0):   # a thin aluminium number plate knocked: bright short panel modes on a small body thunk
    return modes([(410 * j, 1.0, 0.05), (980 * j, 0.7, 0.03), (1630 * j, 0.5, 0.02), (2420 * j, 0.35, 0.012), (3310 * j, 0.2, 0.008), (150, 0.5, 0.03)], 0.3, 0.0005)
def plateclunk(at, g=0.16):
    """THE PLATE seated: metal/711881 (a metal street sign struck as a gong, its first 0.7 s, softened) over the plate
    knock and the car body's low thunk"""
    if at is None: return
    x = rslice('metal', '711881', 0.0, 0.7, 0.02)
    if x is not None: x = dull(x, 3, 1); x[int(0.2 * SR):] *= np.linspace(1, 0, len(x) - int(0.2 * SR)); place(x, onpeak(x, at), g * 0.6)
    place(plateknock(), at, g); place(thud(), at, g * 0.5)
def platetap(at, g=0.12, n_=2):
    """the TAP on the plate: n_ knuckle knocks on thin aluminium (tone-built)"""
    if at is None: return
    for i in range(n_): place(plateknock(rng.uniform(0.98, 1.04)) * (1 - 0.25 * i), at + i * 0.13, g)
def whirr(dur, j=1.0):
    """a thermal ticket printer's motor whirr: a harmonic tone with the paper-feed stepper's 60 Hz buzz (tones)"""
    L = int(dur * SR); u = np.arange(L) / SR; ph = 2 * np.pi * 310 * j * np.cumsum(1 + 0.01 * np.sin(2 * np.pi * 3 * u)) / SR
    y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 60 * j * u)))
    return lp(y, 4) * env_(L, 0.02, 0.03) * 0.3
def tear(j=1.0):
    """the TEAR: printer/163593's paper tape ripped off (3.95-4.35 s into the file), softened, over a fast train of
    tone-built paper ticks"""
    parts = [(modes([(rng.uniform(900, 1900) * j, 1.0, 0.003), (450, 0.4, 0.006)], 0.015, 0.0003) * rng.uniform(0.3, 0.7), 0.008 * i) for i in range(12)]
    y = seq(parts) * 0.6
    x = rslice('printer', '163593', 3.95, 4.35, 0.02)
    if x is not None: x = dull(resamp(x, j), 5, 2); y = seq([(y, 0), (x / (np.abs(x).max() + 1e-9) * 0.5, 0)])
    return y
def ticket(at, dur=1.0, g=0.12, j=1.0, which=0, torn=True):
    """THE TICKET: the printer from `at` for dur (printer/476011 or 772976, softened, over the whirr), then the tear"""
    if at is None: return
    x = rslice('printer', '476011', 0.35, 0.35 + min(2.5, dur), 0.03) if which == 0 else rslice('printer', '772976', 0.1, 0.1 + min(2.2, dur), 0.03)
    if x is not None: place(dull(resamp(x, j), 3, 1 if which == 0 else 2), at, g)
    place(whirr(dur, j), at, g * 0.35)
    if torn: place(tear(j), at + dur, g * 0.9)
def blizzard(dur, r0=2.0, r1=10.0, g0=0.5, g1=1.0):
    """THE TICKET multiplying: short printer bursts and tears at random pitches, the rate climbing r0 -> r1 per s"""
    parts = []; t = 0.0
    while t < dur:
        x = t / max(0.1, dur); r = r0 + (r1 - r0) * x; j = float(rng.choice([0.85, 0.94, 1.0, 1.06, 1.12, 1.19])); d = rng.uniform(0.18, 0.4)
        p = raw('printer', '476011')
        if p is not None:
            o = rng.uniform(0.4, 2.4); c = fade(p[int(o * SR):int((o + d) * SR)].copy(), 0.02); c = dull(resamp(c, j), 3, 1)
            parts.append((c * rng.uniform(0.5, 1.0) * (g0 + (g1 - g0) * x), t))
        parts.append((whirr(d, j) * 0.3 * (g0 + (g1 - g0) * x), t))
        if rng.random() < 0.6: parts.append((tear(j) * rng.uniform(0.4, 0.8) * (g0 + (g1 - g0) * x), t + d))
        t += rng.exponential(1 / r) * 0.6 + 0.4 / r
    return seq(parts) if parts else np.zeros(10)
def pthud(j=1.0, big=1.0):   # an envelope landing on the doormat: a soft dull paper thud (low damped modes, no ring)
    return modes([(95 * j, 1.0, 0.04 * big), (210 * j, 0.7, 0.025), (460 * j, 0.35, 0.01), (900 * j, 0.12, 0.004)], 0.25, 0.003)
def envelope(at, g=0.12, flap=True, which=None, j=1.0):
    """THE LETTERBOX: the flap (letterbox/368120 or 398403, softened) then the envelope landing on the mat
    (mail/557557, its first drop at ~4.1 s, softened) over the paper thud"""
    if at is None: return
    if flap:
        w = int(rng.integers(2)) if which is None else which
        x = rslice('letterbox', '368120', 1.2, 2.0, 0.02) if w == 0 else rslice('letterbox', '398403', 0.2, 0.75, 0.02)
        if x is not None: x = dull(resamp(x, j), 3, 1); place(x, onpeak(x, at), g * 0.8)
    m_ = rslice('mail', '557557', 4.0, 4.45, 0.02)
    if m_ is not None: m_ = dull(resamp(m_, j), 4, 2); place(m_, onpeak(m_, at + 0.12), g * 0.7)
    place(pthud(j), at + 0.12, g)
def avalanche(dur, r0=1.5, r1=12.0, g0=0.5, g1=1.0):
    """THE LETTERBOX piling up: envelopes through the slot and onto the pile, faster and faster"""
    t = 0.0; hits = []
    while t < dur:
        x = t / max(0.1, dur); hits.append((t, g0 + (g1 - g0) * x, rng.random() < 0.5 - 0.3 * x)); t += rng.exponential(1 / (r0 + (r1 - r0) * x)) * 0.6 + 0.4 / (r0 + (r1 - r0) * x)
    return hits
def pile(at, g=0.16):   # the pile SLUMPING: a heavy paper thud, a second, and a slide of mail
    if at is None: return
    place(pthud(0.8, 2.0), at, g); place(pthud(0.9, 1.5), at + 0.09, g * 0.7)
    m_ = rslice('mail', '557557', 4.0, 4.6, 0.05)
    if m_ is not None: place(dull(m_, 4, 2), at, g * 0.8)
def bark(at, g=0.12, which=0):   # the DOG: dog/495658 (a medium-sized dog barking), one of its barks, peak on `at`
    if at is None: return
    a, b = [(0.1, 0.9), (1.3, 2.1), (3.3, 3.95)][which]
    x = rslice('dog', '495658', a, b, 0.03)
    if x is not None: place(dull(x, 2, 1), onpeak(x, at), g)
def smash(at, g=0.14):
    """the CAKE PLATE smashed: plates/565642 (a plate dropped and broken), softened, over tone-built china clinks"""
    if at is None: return
    x = raw('plates', '565642')
    if x is not None: x = fade(dull(x[:int(1.2 * SR)].copy(), 4, 2), 0.02); place(x, onpeak(x, at), g)
    for i in range(6): place(clink(rng.uniform(0.9, 1.5)), at + 0.02 + rng.uniform(0, 0.35), g * rng.uniform(0.1, 0.25))
def meter(at, g=0.12):   # the parking METER: a coin dropped in, then the meter's ticket (meter/170241, softened)
    if at is None: return
    place(coin(1.0, 0.4), at, g * 0.5); place(modes([(700, 1.0, 0.01), (1500, 0.4, 0.005), (250, 0.5, 0.02)], 0.1), at + 0.15, g * 0.4)
    x = raw('meter', '170241')
    if x is not None: place(fade(dull(x[:int(1.5 * SR)].copy(), 4, 2), 0.05), at + 0.3, g * 0.6)
def emptyblip():   # "null means empty": a hollow falling sine blip (tones)
    return seq([(bellnote(880.0, 0.5) * 0.4, 0), (bellnote(440.0, 0.8) * 0.35, 0.12)])
def sourmatch():   # the tickets MATCH his: the match lock-on, gone sour (a flat minor chime)
    return seq([(lockon() * 0.6, 0)] + [(bellnote(f, 0.7) * 0.5, 0.05 + 0.08 * i) for i, f in enumerate([1174.7, 1396.9, 1661.2])])

# ---------------- beds ----------------
@guard
def beds():
    BM = 0.6   # 035: the recorded beds 4.4 dB under 034's, so the three signature sounds ride above them after the lift
    for a, b in PLACES['street']:   # a sunny Californian suburb: a front yard in spring, birds, far cars, a sprinkler clicking
        bedraw('suburb', '614273', a, b, BM * 0.22, soft=2, off=10.0 + a * 0.4)
        bedraw('suburb', '268134', a, b, BM * 0.05, soft=3, off=5.0)
        bedraw('sprinkler', '339509', a, b, BM * 0.035, soft=3, off=2.0)
        t = a + rng.uniform(0.5, 1.2)
        while t < b - 0.8:
            place(birdcall(), t, 0.025); t += rng.uniform(1.2, 2.6)
    for a, b in PLACES['house']:    # inside by his front door: a room with the windows open, the suburb far, the fridge
        bedraw('interior', '479355', a, b, BM * 0.14, soft=4, off=20.0 + a * 0.3)
        bedraw('suburb', '614273', a, b, BM * 0.05, soft=6, off=40.0)
        place(fade(fridge(b - a + 0.3), 0.3), a, 0.4 * 0.03)
    for a, b in PLACES['garage']:   # his garage: the freezer humming, the suburb through the open door
        bedraw('garage', '503662', a, b, BM * 0.2, soft=3, off=5.0 + a * 0.3)
        bedraw('suburb', '614273', a, b, BM * 0.05, soft=5, off=60.0)
        t = a + rng.uniform(1.5, 3.0)
        while t < b - 1.0:
            if not hushed(t, 1.0): place(far(birdcall(), 3), t, 0.015)
            t += rng.uniform(2.5, 4.5)
    for a, b in PLACES['city']:     # a city street with parking meters: light traffic, a far car passing
        bedraw('citystreet', '260569', a, b, BM * 0.22, soft=2, off=15.0 + a * 0.3)
        bedraw('resstreet', '637362', a, b, BM * 0.06, soft=3, off=30.0)
        place(carpass(min(3.0, b - a)), a + 0.3, 0.04)
    for a, b in PLACES['diagram']:  # the drawn diagram: a quiet low room tone, a soft hum, a data blip now and then
        bedraw('interior', '479355', a, b, BM * 0.05, soft=6, off=60.0)
        place(fade(hum(b - a + 0.3, 50, 96, wob=0.003), 0.25), a, 0.4 * 0.035)
        t = a + rng.uniform(0.8, 1.5)
        while t < b - 0.8:
            if not hushed(t): place(far(blip(float(rng.choice([1046.5, 1318.5, 1568.0])), 0.05, 0.4), 2), t, 0.02)
            t += rng.uniform(1.2, 2.4)
    for a, b in PLACES['kitchen']:  # a kitchen in the daytime: the city through the window, the fridge, a spoon now and then
        bedraw('kitchen', '473723', a, b, BM * 0.2, soft=3, off=3.0)
        place(fade(fridge(b - a + 0.3), 0.3), a, 0.4 * 0.04)
        t = a + rng.uniform(0.8, 1.6)
        while t < b - 0.8:
            place(clink(rng.uniform(1.0, 1.3)), t, 0.012); t += rng.uniform(1.6, 3.0)
def whooshes():   # quiet, only on changes of place (not in or next to the hush, nor on top of an ungated hit)
    w = rec('whoosh', '614170'); hits = [t for t, what in CUES if '(ungated' in what]
    if w is not None:
        prev = None
        for a, p in SCN:
            if prev is not None and p != prev and 0.4 < a < D_ and not hushed(a, 1.0) and not hushed(a - 0.3, 1.0) and not any(abs(a - 0.3 - h) < 0.6 for h in hits):
                place(w[:int(1.0 * SR)] * 0.5, cue(a - 0.3, f'whoosh into {p}'), 0.04)
            prev = p

# ---------------- cues ----------------
@guard
def s_hook():     # THE PLATE: the screwdriver on "put", a blip on "null", the plate clunked on on "plate"; THE TICKET seeded from "twelve", torn on "tickets"
    screwdriver(cue(WT('hook', 'put'), 'hook: THE PLATE: the screwdriver from "put"'), WT('hook', 'number') - WT('hook', 'put'), 0.17)
    place(emptyblip() * 0.5, WT('hook', 'null') + 0.05, 0.05)
    plateclunk(cue(WT('hook', 'plate'), 'hook: THE PLATE clunked on on "plate"'), 0.24)
    tw = WT('hook', 'twelve'); ti = WT('hook', 'tickets')
    ticket(cue(tw, 'hook: THE TICKET seeded: one printing from "twelve", torn on "tickets"'), ti - tw, 0.12)
    ticket(WT('hook', 'thousand'), ti - WT('hook', 'thousand') + 0.15, 0.05, j=1.12, which=1)
@guard
def s_stakes():   # THE LETTERBOX seeded: one on "his", then "cars", then "seen"
    envelope(cue(WT('stakes', 'his'), 'stakes: THE LETTERBOX seeded: an envelope on "his"'), 0.12, which=0)
    envelope(cue(WT('stakes', 'cars'), 'stakes: THE LETTERBOX: envelopes on "cars" and "seen"'), 0.11, which=1, j=1.05)
    envelope(WT('stakes', 'seen'), 0.13, which=0, j=0.95)
@guard
def s_setting():  # a keyboard tick on "computer security"; THE PLATE: the screwdriver under "clever joke", a tap on "joke"; an empty blip on "null means empty"
    typing(WT('setting', 'computer'), WE('setting', 'expert'), 5.0, 6.0, 0.08)
    screwdriver(cue(WT('setting', 'thought'), 'setting: THE PLATE: the screwdriver under "he thought he\'d found a clever joke"'), WT('setting', 'joke') - WT('setting', 'thought'), 0.13, off=2.5)
    platetap(cue(WE('setting', 'joke'), 'setting: THE PLATE: a tap on "joke"'), 0.1)
    place(emptyblip(), cue(WT('setting', 'null') + 0.05, 'setting: an empty blip on "null means empty"'), 0.1)
@guard
def s_trick():    # THE TICKET on "ticket computers"; the SCAN on "read his plate"; a tap on "plate"; a skip chirp on "skip";
                  # his proud TAPS on "Null!" and "system!"; the meter and the paid ticket; the ERROR on "null"; THE LETTERBOX
                  # growing from "envelopes" to an AVALANCHE on "piling up" and the pile on "door"; an envelope torn open on "Whose"
    ticket(cue(WT('trick', 'ticket'), 'trick: THE TICKET on "ticket computers"'), 0.5, 0.08, j=1.06, torn=False)
    place(datachirps(0.5), WT('trick', 'computers'), 0.03)
    place(scan(0.6, 600, 1500, 6.0, 16.0, sweep=False), cue(WT('trick', 'read'), 'trick: the plate SCAN on "read his plate"'), 0.08)
    platetap(WT('trick', 'plate'), 0.07, 1)
    place(sendchirp(), WT('trick', 'skip'), 0.06)
    platetap(cue(WT('trick', 'Null'), 'trick: THE PLATE: his proud taps on "Null!" and "system!"'), 0.18, 2)
    platetap(WE('trick', 'system') + 0.02, 0.1, 1)
    meter(cue(WT('trick', 'paid'), 'trick: the parking meter on "paid" (a coin, meter/170241)'), 0.2)
    pk = WT('trick', 'parking'); te = WE('trick', 'ticket', 2)
    ticket(cue(pk, 'trick: THE TICKET: the paid parking ticket printed on "parking ticket", torn'), max(0.4, te - pk), 0.12)
    place(lockon(), cue(WT('trick', 'linked'), 'trick: the address linked (a lock-on) on "linked"'), 0.06)
    place(errbuzz(0.45), cue(WT('trick', 'null', 2), 'trick: the computer ERROR buzz on "the word null"'), 0.1)
    en = WT('trick', 'envelopes'); pi = WT('trick', 'piling'); do = WT('trick', 'door')
    cue(en, 'trick: THE LETTERBOX growing from "envelopes" to an AVALANCHE on "piling up"')
    for t_, gg, fl in avalanche(do - en - 0.15, 1.5, 12.0):
        envelope(en + t_, 0.13 * gg, flap=fl, j=float(rng.uniform(0.9, 1.15)))
    place(blizzard(pi - WT('trick', 'tickets'), 1.5, 5.0, 0.3, 0.6), WT('trick', 'tickets'), 0.05)
    pile(cue(do, 'trick: the pile slumps on "door"'), 0.17)
    place(paperslap(), cue(WT('trick', 'Whose'), 'trick: an envelope torn open on "Whose car is this?"'), 0.06)
    place(tear(0.9), WT('trick', 'Whose') + 0.15, 0.08)
    envelope(WE('trick', 'mine') + 0.05, 0.1, which=1)
@guard
def s_mystery():  # one more envelope on "stranger's" (then the near-silence)
    envelope(WT('mystery', 'stranger'), 0.08, which=0)
@guard
def s_see():      # the low hit on "You see"; the warden's printer on "warden" torn on "plate"; the SCAN on "couldn't read";
                  # the ERROR on "null"; a tap on "real plate"; the BLIZZARD under "every one of those tickets"; a sour match on "matched"
    yo = WT('see', 'You'); cue(yo, 'see: a low hit on "You see" (the end of the near-silence)'); placeh(boom(), yo - 0.01, 0.26)
    wa = WT('see', 'warden'); pl = WT('see', 'plate')
    ticket(cue(wa, 'see: THE TICKET: the warden\'s handheld printer on "warden", torn on "plate"'), max(0.5, pl - wa), 0.12, which=1)
    place(scan(0.5, 500, 1200, 6.0, 12.0, sweep=False), WT('see', 'read'), 0.04)
    place(errbuzz(0.5), cue(WT('see', 'null'), 'see: the computer ERROR buzz on "filled the gap with the word null"'), 0.11)
    platetap(cue(WT('see', 'plate', 2), 'see: THE PLATE: a tap on "a real plate"'), 0.1, 2)
    ev = WT('see', 'every'); ma = WT('see', 'matched')
    place(blizzard(ma - ev + 0.2, 3.0, 12.0), cue(ev, 'see: THE TICKET BLIZZARD under "every one of those tickets"'), 0.13)
    place(sourmatch(), cue(ma, 'see: a sour match chime on "matched his"'), 0.08)
@guard
def s_analogy():  # the dog barks on "dog" and after "Nobody"; a small bark on "says"; the cake plate smashed on "cake"
    bark(cue(WT('analogy', 'dog'), 'analogy: the dog barks on "dog" and "Nobody" (dog/495658)'), 0.12, 0)
    bark(WE('analogy', 'Nobody') + 0.05, 0.08, 1)
    bark(WT('analogy', 'nobody', 2), 0.05, 2)
    smash(cue(WT('analogy', 'cake'), 'analogy: the cake plate smashed on "cake" (plates/565642)'), 0.15)
@guard
def s_payoff():   # THE PLATE: the screwdriver starts on "changed" and stops; a proud tap on "kept it"; THE TICKET blizzard and THE LETTERBOX again on "the tickets kept on coming"
    screwdriver(cue(WT('payoff', 'changed'), 'payoff: THE PLATE: the screwdriver starts on "changed" and stops'), 0.45, 0.08, off=0.4)
    platetap(cue(WT('payoff', 'kept'), 'payoff: THE PLATE: a proud tap on "kept it"'), 0.13, 2)
    ti = WT('payoff', 'tickets'); co = WE('payoff', 'coming')
    place(blizzard(co - ti + 0.2, 4.0, 12.0, 0.6, 1.0), cue(ti, 'payoff: THE TICKET blizzard and THE LETTERBOX on "the tickets kept on coming"'), 0.1)
    for t_, gg, fl in avalanche(co - ti, 3.0, 10.0):
        envelope(ti + t_, 0.12 * gg, flap=fl, j=float(rng.uniform(0.9, 1.15)))
@guard
def s_cta():      # a far printer under the question; THE PLATE tapped one last time after "comments" and one more envelope (ungated)
    ticket(WT('cta', 'terrible'), 0.6, 0.04, j=1.1, torn=False)
    lw = LASTW('cta'); t = lw['e'] + 0.02
    cue(t, 'cta: THE PLATE tapped one last time after "comments" (ungated)')
    for i in range(2): placeh(plateknock(1.0 + 0.02 * i) * (1 - 0.25 * i), t + i * 0.13, 0.12)
    placeh(pthud(), t + 0.45, 0.1)

guard(whooshes)   # after the cues, so it can keep clear of the ungated hits
# ---------------- level and mix ----------------
# near-silence before the turn: everything falls away to a whisper (the music to zero)
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = HUSH; gate[max(0, a_ - k):a_] = np.linspace(1, HUSH, a_ - max(0, a_ - k)); ku = int(0.02 * SR); gate[b_ - ku:b_] = np.linspace(HUSH, 1, ku)   # opens just before the hit so it lands at full force
mgate = np.clip((gate - HUSH) / (1 - HUSH), 0, 1)    # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; THE MAP motif rides above the score
# as 019: hold the score's RMS about 27 dB under the voice (never above the template level); the motifs ride above it
def _rmsdb(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
MUSIC *= float(np.clip(10 ** ((_rmsdb(voice) - 27.0 - _rmsdb(m) - 20 * np.log10(MUSIC)) / 20), 0.4, 1.0))
music = (pad(m) * MUSIC * duck + pad(mb) * BOX * duck_box) * mgate
def hpf(x, fc=28.0):   # take out sub-audible rumble (recordings' wind/traffic floor, beds' slow wobble): x minus a 2x box low-pass
    k = int(SR / fc); return x - lp(lp(x, k), k)
sfx = 0.24 * np.tanh(hpf(fx[:N] * gate + fxh[:N]) * FX_GAIN * 0.15 / 0.24)   # the hit layer is not gated
# george's balance for this Short: the narration about 8-10 LU above music + SFX (qa.py's balance check wants >= 8).
# The template levels above sit ~25 LU under the voice, so the whole bed (score, motif, beds, effects) is lifted as one,
# keeping its internal balance and the voice ducking; the near-silence stays gated (HUSH x this is still <= -60 dBFS).
VOB = 13.0   # target voice-over-bed, LU (033 used 19). Here the sidechain guard caps the bed under the words, so qa.py's balance fit barely moves: 19 -> 11.4, 17 -> 11.1, 15 -> 10.7, 13 -> 10.3 LU (PROTECT 6 gained nothing)
def lufs(x):
    import subprocess, tempfile
    p = tempfile.mktemp(suffix='.wav'); sf.write(p, x.astype(np.float32), SR)
    s = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; os.remove(p)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', s)[-1])
PROTECT = 8.0   # dB: while he speaks, the bed's speech band (above ~300 Hz) is held at least this far under the voice
def protect(bed, v, margin=PROTECT):
    """a sidechain guard so the lifted bed never masks a word: on 5 ms blocks, where the voice is speaking, pull the bed
    down just enough that its speech band sits `margin` dB under the voice's level (fast attack with a 20 ms look-ahead,
    150 ms release); subs and booms are not counted, so a low hit still lands under a word"""
    h = SR // 200; nb = len(bed) // h + 1
    def blk(x): x = np.pad(x, (0, nb * h - len(x))); return np.sqrt(np.mean(x.reshape(nb, h) ** 2, 1))
    hp = bed - lp(bed, SR // 300); vb = lp(blk(v - lp(v, SR // 300)), 8); bb = blk(hp)
    act = vb > vb.max() * 0.05; tgt = vb * 10 ** (-margin / 20)
    gt = np.where(act & (bb > tgt), tgt / (bb + 1e-12), 1.0); gt = np.min([np.roll(gt, -i) for i in range(8)], 0)
    g = np.empty(nb); c = 1.0; r = 1 - np.exp(-1 / 30)
    for i in range(nb): c = min(gt[i], c + (1 - c) * r); g[i] = c
    return np.interp(np.arange(len(bed)) / h, np.arange(nb), g)
VV = pad(voice); BEDG = 1.0
for _ in range(6):   # lift, guard, re-measure
    want = float(np.clip(10 ** ((lufs((music + sfx) * BEDG * protect((music + sfx) * BEDG, VV)) - (lufs(VV) - VOB)) / -20), 0.5, 4.0))
    BEDG = float(np.clip(BEDG * want, 0.5, 14.0))   # 033: may also pull the bed down (its effects sit above the template)
    if abs(20 * np.log10(want)) < 0.3: break
PG = protect((music + sfx) * BEDG, VV); music *= BEDG * PG; sfx *= BEDG * PG
mix = pad(voice) + music + sfx
# the frames end about 0.4 s after the timeline: fade out to land there (the CTA ends ~61.3 s)
END = tl['duration'] + 0.4; fo = np.clip((END - np.arange(N) / SR) / 0.6, 0, 1); mix *= fo; music *= fo; sfx *= fo
def tpabs(x, os_=4):
    """|x| on a 4x oversampled grid (FFT interpolation): the true peaks between samples that loudnorm measures"""
    X = np.fft.rfft(x); Y = np.zeros(len(x) * os_ // 2 + 1, complex); Y[:len(X)] = X
    return np.abs(np.fft.irfft(Y, len(x) * os_) * os_)
def limiter(x, ceil_db, look=0.001, rel=0.006, BLK=2000):
    """look-ahead TRUE-peak limiter (1 ms blocks): trims narration peaks so audio.sh's linear loudnorm reaches -14 LUFS
    without falling back to dynamic mode (which pumps the beds and pulls the voice down into them). 010's version
    limited sample peaks, which left inter-sample overs of +2 dBTP and pushed loudnorm into dynamic mode."""
    h = SR // BLK; nb = len(x) // h + 1; t4 = tpabs(x); a = np.pad(t4, (0, nb * h * 4 - len(t4))).reshape(nb, h * 4).max(1)
    k = max(1, int(round(look * BLK))); env = np.max([np.roll(a, -i) for i in range(-k, k + 1)], 0)
    gt = np.minimum(1, 10 ** (ceil_db / 20) / (env + 1e-9)); g = np.empty(nb); c = 1.0; r = 1 - np.exp(-1 / (rel * BLK))
    for i in range(nb): c = min(gt[i], c + (1 - c) * r); g[i] = c
    return x * np.interp(np.arange(len(x)) / h, np.arange(nb), g)
def tpdb(x): return 20 * np.log10(tpabs(x).max() + 1e-12)
pk = tpdb(mix); L = lufs(mix)
for _ in range(5):   # 030: true-peak-to-loudness 12.3 dB with a faster limiter (0.5 ms blocks, 1 ms look-ahead, 6 ms release): this voice's shouts
    # ("Oh no.", "Shut it all down! Now!") peak ~22 dB over its loudness, and 029's slower 12.0 dB limiter cost qa.py's balance fit 8 LU (17 -> 8.7).
    # was: true-peak-to-loudness 12 dB (025 used 11, which limited the voice so hard that qa.py's balance fit lost ~2 LU): at -14 LUFS the true peak sits near -2 dBTP, so loudnorm stays linear
    L_ = lufs(mix)
    if tpdb(mix) - L_ <= 12.45: break   # 033: 12.45 (TP -1.55 after loudnorm, still linear): a little less limiting on the shouts
    mix = limiter(mix, L_ + 12.3)
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.music.wav', (music * g).astype(np.float32), SR)
sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR)
print('audio', round(N / SR, 2), 's; music level', round(MUSIC, 4), '; bed lift', round(20 * np.log10(BEDG), 1), 'dB', '; true-peak PLR', round(pk - L, 1), '->', round(tpdb(mix) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's')
print('scenes:', {p: [(round(a, 2), round(b, 2)) for a, b in v] for p, v in PLACES.items()})
for t_, what in sorted(CUES): print(f'  {t_:7.2f}s  {what}')

