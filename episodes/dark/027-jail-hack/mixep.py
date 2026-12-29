"""Voice + score + sound design for dark story 027, He Hacked A Jail To Free His Friend (Konrads Voits, Michigan 2017:
a fake copy of the county's website with two v's for the w; he PHONED jail staff posing as county computer support; ONE
CLICK put his program on their computer; he read warrants, staff files and inmate records and changed his friend's
release date to early; staff checked it against their own hand-written records; the FBI; seven years in federal prison;
"he tried to get his friend out of a cell, and ended up in one himself").
Built from 028's mixep.py (same contract, timing helpers, levels, hiss-safe recording filter, sidechain guard and
true-peak limiter). Signature motifs (sluth-formula "sound is the story"), each escalating, ALL TONE-BUILT:
  1. THE PHONE (the con: an early-2000s desk phone's electronic trill, touch-tone dialling, the handset lifted):
     hook one trill on "phone call"; call he DIALS on "phoned" (touch tones), the jail desk phone trills twice as its
     handset shakes, the clerk lifts it on "county's"; the handset set down after "Sure, no problem!"; caught the phone turned on him: the jail
     dials the FBI on "called", an urgent double trill; cta one last trill, cut short.
  2. THE CLICK (the hack: a mouse click and the install's progress blips + done chime): site typing as he builds the
     fake site, the "w" key and the double "v v" keys; inside the big CLICK on "One click" (ungated), the install's
     progress blips climbing to a done chime on "computer", a data whoosh on "read" with data blips under the files;
     change typing on "found", a click on "file", the keys on "changed" and the RELEASE: EARLY stamp on "early"
     (ungated) with the done chime; mystery the computer's soft "all fine" chime on "says"; see an error buzz after
     the guard's "That's not right." (the screen against the paper).
  3. THE CELL DOOR (the jail: the door-release buzzer and the steel door's clank): hook a far clank under "jail";
     stakes the release BUZZER and the bolt on "time was up"; setup a cell door clanks shut on "locked up"; caught the
     lock clunks on "Nobody got out" (ungated); payoff the GAVEL on "seven years" and THE CELL DOOR SLAMMING on "in one
     himself" (ungated, the biggest); cta a far clank.
  Paper (the hand-written records): page turns on "records", a pen scratching on "written by hand", a paper slap on
  "Wait."; in the analogy a click on "grade" and a pen on "pen".
Place beds (SCENES table below): JAIL (county records and booking office: office/750799 room tone, a fluorescent tube
hum (tones), far steel doors, the guards' radio (radio/454659, softened), far steps), DEN (the hacker's bedroom on a
snowy night: room tone low, PC fans (tones), a radiator ticking, now and then a far car on slush (tone-built, softened)),
COPS (the FBI office: office/750799 + office/865566 softened, equipment hum, sparse keyboards, a far phone), COURT
(federal court: big room tone, paper rustles, far steps, a bench creak). No crowd recordings (crowd/160423 is a political
rally; 691975 has music).
NEAR-SILENCE about 1 s before the turn: under "is fine?" up to "You see," (music silent, beds and effects at HUSH),
then the soft low hit on "You".
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked; the bed lifted as one to VOB.
Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never filtered noise.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

# ---------------- SCENE MAP: shot start (s) -> place, from shots.js (each shot() call). Beds follow it. ----------------
# A time is seconds, or (beat id, word or None, n, offset): the start of that word (None: of the beat) plus offset, so it
# follows a re-voiced timeline.
# places: jail (county jail records/booking office), den (the hacker's bedroom, snowy night), cops (FBI office), court
SCENES = [   # matches shots.js (each shot()'s S_ place, 29 Dec)
    (0.00, 'den'),                                   # hook: phone to his ear in the den
    (('stakes', 'its', 1, -0.1), 'jail'),            # "its computers": the jail release screen
    (('site', None, 1, -0.05), 'den'),               # site: he builds the fake site
    (('call', 'pretending', 1, 0.05), 'jail'),       # the jail desk phone rings, the clerk picks up
    (('call', 'Hi', 1, -0.15), 'den'),               # "Hi, it's eye tee"
    (('call', 'Sure', 1, -0.15), 'jail'),            # "Sure, no problem!"
    (('inside', 'put', 1, 0.4), 'den'),              # inside: his screen shows the network
    (('mystery', None, 1, -0.05), 'jail'),           # mystery .. analogy: the release board, the binder, the guard
    (('caught', None, 1, -0.05), 'cops'),            # caught: the FBI wall
    (('caught', 'Nobody', 1, -0.1), 'jail'),         # "Nobody got out early": the friend in his cell
    (('caught', 'and', 1, -0.1), 'cops'),            # "the hacker was a man called Konrads Voits"
    (('payoff', None, 1, -0.05), 'court'),           # payoff: the sentence
    (('payoff', 'He', 2, -0.1), 'jail'),             # "He tried to get his friend out of a cell": the cells
]
HUSH = 0.012    # bed/effect level in the near-silence (the music goes to zero); gap RMS target <= -60 dBFS

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=27); rng = np.random.default_rng(27)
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

# ---------------- scene plan (from the SCENES table) ----------------
def _st(t):
    if isinstance(t, (tuple, list)):
        try:
            b_, w_, n_, o_ = (list(t) + [None, 1, 0.0])[:4]
            return (BS(b_) if w_ is None else WT(b_, w_, n_)) + o_
        except Exception: return 0.0
    return float(t)
SCN = sorted([(_st(t), p) for t, p in SCENES])
PLACES = {p: [] for p in ['jail', 'den', 'cops', 'court']}
def _plan():
    cuts = [(t, p) for t, p in SCN if t < D_] + [(D_, None)]
    if cuts[0][0] > 0: cuts.insert(0, (0.0, cuts[0][1]))
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a and where in PLACES:
            if PLACES[where] and abs(PLACES[where][-1][1] - a) < 1e-6: PLACES[where][-1] = (PLACES[where][-1][0], b)
            else: PLACES[where].append((a, b))
guard(_plan)
if not any(PLACES.values()): PLACES['jail'].append((0.0, D_))
SIL_B = WT('see', 'You') - 0.01                    # the turn: "You see, before letting anyone go ..."
SIL_A = SIL_B - 1.0                                # about 1 s of near-silence before it (under "is fine?")
fxh = np.zeros_like(fx)                            # a layer NOT gated by the near-silence (the hits)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)
def hushed(t, pre=0.6): return SIL_A - pre < t < SIL_B + 0.2

@guard
def beds():
    for a, b in PLACES['jail']:   # county jail records office: room tone, fluorescent hum, far doors, the radio, far steps
        bedrec('office', '750799', a, b, 0.14)
        place(fade(fluor(b - a + 0.3), 0.25), a, 0.4 * 0.06)
        t = a + rng.uniform(0.8, 2.0)
        while t < b - 1.0:
            r_ = rng.random()
            if hushed(t, 1.5): pass
            elif r_ < 0.32: place(far(celldoor(), 8), t, 0.03)                   # a far steel door down the corridor
            elif r_ < 0.62: a0 = rng.uniform(0.5, 5.0); radio(t, 0.035, a0, a0 + rng.uniform(1.0, 2.0))   # the guards' radio
            elif r_ < 0.82: steps(t, 1.4, 0.03, softk=4)
            else: place(far(buzzer(0.5), 6), t, 0.012)                          # a far door buzzer
            t += rng.uniform(2.2, 4.0)
    for a, b in PLACES['den']:    # the bedroom on a snowy night: room tone low, PC fans, a radiator, a far car on slush
        bedrec('office', '750799', a, b, 0.06)
        place(fade(hum(b - a + 0.3, 50, 140, wob=0.005), 0.25), a, 0.4 * 0.08)
        place(fade(deskfan(b - a + 0.3), 0.25), a, 0.4 * 0.03)
        t = a + rng.uniform(0.3, 1.0)
        while t < b - 0.3:
            if not hushed(t): place(radtick(), t, 0.04)
            t += rng.uniform(0.6, 2.4)
        t = a + rng.uniform(1.0, 3.0)
        while t < b - 2.0:
            if not hushed(t, 4.5): place(slushcar(rng.uniform(3.5, 5.0)), t, 0.05)
            t += rng.uniform(6.0, 10.0)
    for a, b in PLACES['cops']:   # the FBI office: room tone, hum + fan, sparse keyboards, clicks, a far phone
        bedrec('office', '750799', a, b, 0.18); bedrec('office', '865566', a, b, 0.06, soft=4)
        place(fade(hum(b - a + 0.3, 60, 150, wob=0.007), 0.25), a, 0.4 * 0.1)
        t = a + rng.uniform(0.4, 1.0)
        while t < b - 0.6:
            r_ = rng.random()
            if hushed(t): pass
            elif r_ < 0.55: typing(t, t + rng.uniform(0.5, 1.2), 4, 6, 0.04)
            elif r_ < 0.85: place(far(click(), 2), t, 0.05)
            else: place(far(deskphone(0.6), 6), t, 0.012)
            t += rng.uniform(1.0, 2.2)
    for a, b in PLACES['court']:  # federal court: big room tone, papers, steps, a creak
        bedrec('office', '750799', a, b, 0.14)
        t = a + rng.uniform(0.6, 1.4)
        while t < b - 0.8:
            r_ = rng.random()
            if r_ < 0.45: papers(t, 0.05)
            elif r_ < 0.7: steps(t, 1.2, 0.03, softk=4)
            else:
                c_ = rec('creak', '590171')
                if c_ is not None: place(far(fade(c_[:int(1.2 * SR)].copy(), 0.1), 3), t, 0.03)
            t += rng.uniform(2.0, 3.8)
@guard
def whooshes():   # quiet, only on changes of place (not in or next to the hush)
    w = rec('whoosh', '848212')
    if w is not None:
        prev = None
        for a, p in SCN:
            if prev is not None and p != prev and 0.4 < a < D_ and not hushed(a, 1.0) and not hushed(a - 0.3, 1.0):
                place(w[:int(1.0 * SR)] * 0.5, cue(a - 0.3, f'whoosh into {p}'), 0.05)
            prev = p

@guard
def s_hook():     # THE CELL DOOR seeded: a far clank under "jail"; THE PHONE seeded: one trill on "phone call"
    ja = WT('hook', 'jail'); place(far(celldoor(), 3), cue(ja, 'hook: THE CELL DOOR seeded: a far clank under "jail"'), 0.12)
    ph = WT('hook', 'phone'); place(ring(1, burst=0.7), cue(ph - 0.05, 'hook: THE PHONE seeded: one desk-phone trill on "phone call"'), 0.1)
@guard
def s_stakes():   # a few clicks on "computers"; THE CELL DOOR: the release BUZZER and the bolt on "time was up"
    co = WT('stakes', 'computers'); place(click(), co + 0.1, 0.1); key(co + 0.35, 0.25)
    up = WT('stakes', 'time'); place(buzzer(0.8), cue(up, 'stakes: THE CELL DOOR: the release BUZZER and the bolt on "time was up"'), 0.12)
@guard
def s_setup():    # THE CELL DOOR clanks shut on "locked up"; a guard's radio
    lo = WT('setup', 'locked'); placeh(celldoor(), cue(lo, 'setup: THE CELL DOOR clanks shut on "locked up" (ungated)'), 0.22)
    radio(WT('setup', 'His') - 0.4, 0.05)
@guard
def s_site():     # THE CLICK seeded: typing as he builds the fake site; the "w" key; the double "v v"; a click as it goes live
    bu = WT('site', 'built'); ws = WT('site', 'website'); cue(bu, 'site: THE CLICK seeded: typing as he builds the fake site')
    typing(bu, ws + 0.3, 6, 9, 0.14)
    w_ = WT('site', 'w'); key(w_, 0.35); cue(w_, 'site: the "w" key on "w"')
    tv = WT('site', 'two'); key(WT('site', "v's"), 0.35); key(WT('site', "v's") + 0.16, 0.35); cue(tv, 'site: the double "v v" keys on "two v\'s"')
    ins = WT('site', 'instead'); place(click(), cue(ins + 0.1, 'site: a click as the fake site goes live on "instead"'), 0.16); place(sendchirp(), ins + 0.2, 0.08)
@guard
def s_call():     # THE PHONE: he dials on "phoned", it rings twice, the handset lifted before "Hi"; the handset down after "problem!"
    ph = WT('call', 'phoned'); place(pickup(), ph - 0.35, 0.12); place(dial(), cue(ph, 'call: THE PHONE: he DIALS (touch tones) on "phoned"'), 0.09)
    rg = WT('call', 'pretending') + 0.05; pk = WT('call', 'county') + 0.1   # shots.js: the handset shakes from rg, lifted at pk
    place(deskphone(0.35), cue(rg + 0.1, 'call: THE PHONE rings at the jail desk (two trills, as the handset shakes)'), 0.1)
    place(deskphone(max(0.2, pk - rg - 0.6)), rg + 0.55, 0.1)
    place(pickup(), cue(pk + 0.05, 'call: the clerk lifts the handset on "county\'s"'), 0.16)
    pr = WE('call', 'problem'); place(hangup(), cue(pr + 0.05, 'call: the handset set down after "Sure, no problem!"'), 0.16)
    place(click(), pr + 0.35, 0.12)
@guard
def s_inside():   # THE CLICK: the big click on "One click"; the install's progress to a done chime on "computer"; a data whoosh on "read"
    cl = WT('inside', 'click'); placeh(click(), cue(cl, 'inside: THE CLICK: the big mouse click on "One click" (ungated)'), 0.34)
    placeh(thud() * 0.5, cl, 0.08)
    co = WT('inside', 'computer'); place(progress(max(0.6, co - cl - 0.4)), cue(cl + 0.3, 'inside: the install\'s progress blips climbing to a done chime on "computer"'), 0.12)
    rd = WT('inside', 'read'); place(whooshrec(0.9), cue(rd - 0.1, 'inside: a data WHOOSH on "read"'), 0.1); place(datachirps(max(0.6, WT('inside', 'record') - rd)), rd + 0.2, 0.06)
    for w in ['warrants', 'files', 'record']: place(click(), WT('inside', w), 0.08)
@guard
def s_change():   # typing on "found"; a click on "file"; the keys on "changed"; the RELEASE: EARLY stamp on "early" + the done chime
    fo = WT('change', 'found'); typing(fo, WT('change', 'file') - 0.1, 5, 8, 0.12); place(click(), WT('change', 'file'), 0.14)
    ch = WT('change', 'changed'); typing(ch, WT('change', 'early') - 0.2, 7, 10, 0.14)
    ea = WT('change', 'early'); key(ea - 0.12, 0.3, enter=True); placeh(stamp(), cue(ea, 'change: THE CLICK: the RELEASE: EARLY stamp on "early" (ungated)'), 0.34)
    place(donechime(), ea + 0.3, 0.1)
@guard
def s_mystery():  # the computer's soft "all fine" chime on "says" (then the near-silence)
    place(click(), WT('mystery', 'hacker'), 0.08)
    sa = WT('mystery', 'says'); place(donechime(), cue(sa, 'mystery: THE CLICK: the computer\'s soft "all fine" chime on "says"'), 0.07)
@guard
def s_see():      # the soft low hit on "You see"; pages turned on "records"; the pen on "written by hand"; a slap on "Wait."; an error buzz after "right."
    yo = WT('see', 'You'); cue(yo, 'see: a soft low hit on "You see" (the end of the near-silence)'); placeh(boom(), yo - 0.01, 0.26)
    re_ = WT('see', 'records'); papers(cue(re_ - 0.1, 'see: pages of the hand-written records turned on "records"'), 0.14, 0.9)
    wr = WT('see', 'written'); place(scritch(8), cue(wr, 'see: a pen scratching on "written by hand"'), 0.12)
    wa = WT('see', 'Wait'); placeh(paperslap(), cue(wa - 0.04, 'see: a hand slaps the binder on "Wait."'), 0.2)
    ri = WE('see', 'right'); place(errbuzz(0.4), cue(ri + 0.05, 'see: THE CLICK: an error buzz after "That\'s not right." (screen vs paper)'), 0.1)
@guard
def s_analogy():  # a click on "grade"; the teacher's pen on "pen"
    place(click(), cue(WT('analogy', 'changing') + 0.2, 'analogy: a click as the grade changes on screen'), 0.12); key(WT('analogy', 'computer'), 0.2)
    pe = WT('analogy', 'wrote'); place(scritch(6), cue(pe, 'analogy: a pen writing on "wrote it down in pen"'), 0.12); place(modes([(1900, 1.0, 0.003), (700, 0.5, 0.006)], 0.03), WT('analogy', 'pen'), 0.12)
@guard
def s_caught():   # THE PHONE turned on him: the jail dials the FBI on "called", an urgent double trill; the lock clunks on "Nobody"
    ca = WT('caught', 'called'); place(dial('3135550100'[:6]), cue(ca - 0.2, 'caught: THE PHONE turned on him: the jail dials the FBI on "called"'), 0.08)
    place(ring(2, gap=0.15, burst=0.45), cue(WT('caught', 'eff'), 'caught: an urgent double trill on "eff bee eye"'), 0.08)
    no = WT('caught', 'Nobody'); placeh(clunk(), cue(no, 'caught: THE CELL DOOR: the lock clunks on "Nobody got out" (ungated)'), 0.24)
    ko = WT('caught', 'Konrads'); typing(WT('caught', 'hacker'), ko - 0.1, 5, 8, 0.1); placeh(stamp(), cue(WT('caught', 'Konrads') + 0.05, 'caught: a stamp as his name lands on the wall on "Konrads"'), 0.2)
@guard
def s_payoff():   # the GAVEL on "seven years"; papers; THE CELL DOOR SLAMMING on "ended up in one himself"
    sv = WT('payoff', 'seven'); cue(sv - 0.05, 'payoff: the GAVEL, two blows on "seven years" (ungated)')
    placeh(gavel(), sv - 0.05, 0.4); placeh(gavel(), sv + 0.25, 0.3)   # the judge's two swings (shots.js); papers(WT('payoff', 'prison'), 0.08)
    on = WT('payoff', 'himself'); placeh(celldoor(), cue(on - 0.05, 'payoff: THE CELL DOOR SLAMMING on "in one himself" (ungated, the biggest)'), 0.36)
    placeh(buzzer(0.5), on - 0.7, 0.06); place(far(celldoor(), 6), on + 1.0, 0.05)
@guard
def s_cta():      # THE PHONE: one last trill, cut short; the handset lifted
    wb = WT('cta', 'website'); place(ring(1, burst=0.35), cue(wb - 0.2, 'cta: THE PHONE: one last trill, cut short'), 0.06)
    lw = LASTW('cta'); place(far(celldoor(), 4), cue(lw['e'] + 0.25, 'cta: a far cell door clank after "I T?"'), 0.08)

# ---------------- level and mix ----------------
# near-silence before the turn: everything falls away to a whisper (the music to zero)
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = HUSH; gate[max(0, a_ - k):a_] = np.linspace(1, HUSH, a_ - max(0, a_ - k)); ku = int(0.02 * SR); gate[b_ - ku:b_] = np.linspace(HUSH, 1, ku)   # opens just before the hit so it lands at full force
mgate = np.clip((gate - HUSH) / (1 - HUSH), 0, 1)    # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; THE TELL motif rides above the score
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
VOB = 15.5   # target voice-over-bed, LU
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
    BEDG = float(np.clip(BEDG * want, 1.0, 14.0))
    if abs(20 * np.log10(want)) < 0.3: break
PG = protect((music + sfx) * BEDG, VV); music *= BEDG * PG; sfx *= BEDG * PG
mix = pad(voice) + music + sfx
# the frames end about 0.4 s after the timeline: fade out to land there (the CTA ends ~66.6 s)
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
def tpdb(x): return 20 * np.log10(tpabs(x).max() + 1e-12)
pk = tpdb(mix); L = lufs(mix)
for _ in range(5):   # true-peak-to-loudness 12 dB (025 used 11, which limited the voice so hard that qa.py's balance fit lost ~2 LU): at -14 LUFS the true peak sits near -2 dBTP, so loudnorm stays linear
    L_ = lufs(mix)
    if tpdb(mix) - L_ <= 12.0: break
    mix = limiter(mix, L_ + 11.7)
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.music.wav', (music * g).astype(np.float32), SR)
sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR)
print('audio', round(N / SR, 2), 's; music level', round(MUSIC, 4), '; bed lift', round(20 * np.log10(BEDG), 1), 'dB', '; true-peak PLR', round(pk - L, 1), '->', round(tpdb(mix) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's')
print('scenes:', {p: [(round(a, 2), round(b, 2)) for a, b in v] for p, v in PLACES.items()})
for t_, what in sorted(CUES): print(f'  {t_:7.2f}s  {what}')
