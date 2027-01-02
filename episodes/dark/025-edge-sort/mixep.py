"""Voice + score + sound design for dark story 025, Edge Sort (Phil Ivey and his friend won millions at baccarat by
edge sorting: the pattern on the back of some purple cards is printed slightly off, so a card TURNED AROUND looks a
little different; at the Borgata in Atlantic City in 2012 he asked for a Mandarin-speaking dealer, one brand of purple
cards and an automatic SHUFFLING MACHINE; his friend had the dealer turn good cards around "for luck", the machine
shuffled them but never turned them back; they BET BIG only when a strong card was coming: nine point six million
dollars; the same trick in London, where the casino refused to pay, studied the tapes and kept his winnings; he lost
all the way to the Supreme Court; the Borgata sued too and a judge ORDERED him to hand back ten point one million).
Built from 024's mixep.py (same contract, timing helpers, levels, hiss-safe recording filter and true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating, all TONE-BUILT (damped sine modes, nothing
noise-like):
  1. THE CARD (a crisp card FLICK: a stiff paper snap as short high modes over a tiny low tick; the DEAL: flick and
     the card's slap on the felt; the TURN: the card lifted, spun round on the felt, set down): hook a card turned on
     "touching a card"; trick a card slid down on "Look", the close, crisp TURN on "turned around", three cards dealt
     face down; turn_cards a deal on "good card came up", the TURN "for luck" close on "turn it around", the deal
     flurry "Hand after hand", a turn on "marked"; run a flip on "flipped" and on "coming"; turn the turn heard back
     off the tape (far, thin) on "cards being turned"; court one slow lonely card on "the next card"; payoff a flick on
     "a single card" and the LAST turn on "turn the cards?".
  2. THE CHIPS (clay chips clacking down: each chip a dull clay clack, a stack a quick cluster with the felt's thump
     under it; a player's chip riffle): hook a big stack on "millions" and a riffle on "poker players"; trick far
     stacks; setup a chip tossed on "superstitious"; run a stack pushed on "bet big", growing stacks on "four trips
     ... walked out", the AVALANCHE on "nine point six million dollars"; London chips set down softly on "won another
     fortune"; turn chips swept away on "kept every penny"; court the stacks falling away, pitched down, on "ten point
     one million dollars"; payoff a single chip after "cards?".
  3. THE SHUFFLER (the automatic shuffling machine: the motor's whirr (harmonics with a gear whine), a rapid riffle of
     card ticks through the rollers, the elevator's clunk and a little ready beep): setup its first statement on
     "shuffling machine" (soft, a short cycle); turn_cards the BIG close cycle on "The machine shuffled the cards",
     ending in the elevator CLUNK on "never turned them back"; payoff one short far cycle on "got the casino to do it".
  Key hits (ungated layer): a HARD low boom on "But" (the end of the near-silence), a gavel on "ordered", a sly sting
  (a chip and a card snap together) on the last "him", the tape shuttle SQUEAL (a warbling tone glide) on "tapes".
Place beds (SCENES table below): ATLANTIC (the Borgata high-roller salon: crowd/160423 softened into a warm murmur,
far slot chimes and far chip clacks from other tables (tones), a soft far LOUNGE Rhodes (tone-built chords), bar
glasses), TABLE (the card close-ups: the same salon lower and softer, no slot chimes), LONDON (the private club: a
hushed murmur, a distant PIANO (GeneralUser GS, softened), glasses, single chips on baize; no clock), SURVEIL (the
surveillance room: office/750799 room tone, the equipment hum and a fan as tones, the tape transport's motor),
COURT_LONDON / COURT_NJ (a courtroom: a low murmur from crowd/160423 softened hard, office room tone, paper/161421
and paper/414555 rustles, far footsteps, a bench creak; NJ a little busier).
NEAR-SILENCE from the end of "...another fortune in London." (57.45 s) to "But the London casino refused to pay" (58.66
s): music silent, beds and effects at HUSH (the London room tone only, measured about -60 dBFS or quieter), then a
HARD low boom on "But" (ungated).
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything except the SCENES table is keyed to beat ids and words with fallbacks.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

# ---------------- SCENE MAP: shot start (s) -> place. Retime freely to the final cuts; beds follow it. ----------------
# A time is seconds, or (beat id, word[, n]) for "the start of that word" (it follows a re-voiced timeline).
# places: atlantic (the Borgata salon), table (close on the baccarat table: the card close-ups), london (the private
# club), surveil (the London casino's surveillance room), court_london, court_nj (the two courtrooms)
SCENES = [
    (0.00, 'atlantic'), (6.22, 'court_nj'), (8.29, 'table'), (16.33, 'atlantic'), (18.13, 'table'), (20.69, 'atlantic'), (28.79, 'table'),
    (34.33, 'atlantic'), (37.40, 'table'), (45.58, 'atlantic'), (54.39, 'london'), (61.05, 'surveil'), (63.61, 'london'),
    (65.82, 'court_london'), (70.78, 'court_nj'), (79.59, 'table'), (82.06, 'atlantic'),
]
HUSH = 0.012    # bed/effect level in the near-silence (the music goes to zero); gap RMS target <= -60 dBFS

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=25); rng = np.random.default_rng(25)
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

# ---------------- tone-built sounds for 025 ----------------
def cardflick(j=1.0, crisp=1.0):
    """THE CARD FLICK: a stiff paper card snapping off the thumb: short high damped modes (all under 5 kHz) over a tiny
    low tick of the card's body"""
    j *= rng.uniform(0.97, 1.03)
    return modes([(1850 * j, 1.0, 0.0032), (2900 * j, 0.75 * crisp, 0.0022), (4100 * j, 0.35 * crisp, 0.0014),
                  (1150 * j, 0.5, 0.004), (420, 0.35, 0.007)], 0.04, 0.0003)
def cardslap(j=1.0):
    """a card landing flat on the felt: a soft dull slap (low modes, the felt swallows the top)"""
    return modes([(170 * j, 1.0, 0.018), (430 * j, 0.6, 0.008), (1250 * j, 0.3, 0.003), (2100 * j, 0.12, 0.0015)], 0.08, 0.0006)
def deal(j=1.0, crisp=1.0):   # one card dealt: the flick off the shoe, a little flight, the slap on the felt
    return seq([(cardflick(j, crisp) * 0.8, 0), (cardslap(rng.uniform(0.95, 1.05)) * 0.6, rng.uniform(0.07, 0.1))])
def cardturn(j=1.0, crisp=1.0):
    """THE TURN: the card's edge lifted off the felt (a flick), spun round on its corner (two soft ticks as it pivots)
    and pressed back down (a slap)"""
    return seq([(cardflick(j, crisp) * 0.75, 0), (cardflick(0.8 * j, 0.4) * 0.3, 0.12), (cardflick(0.75 * j, 0.3) * 0.25, 0.2),
                (cardslap(j) * 0.7, 0.3), (cardflick(1.1 * j, 0.6) * 0.25, 0.31)])
def chip(j=1.0):
    """one CLAY CHIP clacking on another: a dull clay clack (damped modes, mostly 1.2-4.5 kHz, short)"""
    j *= rng.uniform(0.94, 1.06)
    return modes([(2450 * j, 1.0, 0.0042), (3650 * j, 0.55, 0.003), (1350 * j, 0.5, 0.006), (4400 * j, 0.18, 0.0016), (620, 0.25, 0.008)], 0.05, 0.0003)
def chipstack(n_=8, j=1.0, felt=1.0, spread=1.0):
    """a STACK of clay chips set down: a quick settling cluster of clacks with the felt's thump under the first"""
    parts = [(modes([(120, 1.0, 0.03), (260, 0.6, 0.015), (640, 0.3, 0.006)], 0.15, 0.001) * 0.45 * felt, 0)]; t = 0.0
    for i in range(n_):
        parts.append((chip(j * rng.uniform(0.96, 1.04)) * (1.0 - 0.6 * i / max(1, n_)) * rng.uniform(0.6, 1.0), t))
        t += rng.uniform(0.008, 0.026) * spread * (1 + 0.6 * i / max(1, n_))
    return seq(parts)
def chipriffle(dur=1.0, rate=16.0):
    """a player RIFFLING chips in one hand: the stack split and shuffled back together, a steady rippling of clacks"""
    parts = []; t = 0.0; i = 0
    while t < dur:
        parts.append((chip(1.0 + 0.06 * (i % 2)) * (0.6 + 0.4 * rng.random()), t)); t += 1 / rate * rng.uniform(0.85, 1.15); i += 1
    return seq(parts)
def avalanche(dur=1.6, stacks=6, n_=14):
    """the big win: stack after stack pushed across and set down, the clacks piling up"""
    parts = []
    for k in range(stacks): parts.append((chipstack(n_ + 2 * k, rng.uniform(0.95, 1.05), 1.0, 1.2), k * dur / stacks + rng.uniform(0, 0.05)))
    return seq(parts)
def shuffler(dur=1.6, close=1.0, clunk_=True):
    """THE SHUFFLER: the automatic shuffling machine: the motor spinning up (harmonics + a gear whine), the cards
    riffling through its rollers (a fast train of soft card ticks that swells and settles), the elevator CLUNK as the
    shuffled stack rises, and a little ready beep"""
    parts = [(motor(dur + 0.1, 85, 128, harm=((1, 1.0), (2, 0.7), (3, 0.45), (5, 0.2)), whine=760, amp=0.45, att=0.08, rel=0.12), 0)]
    t = 0.12; rate = 46.0
    while t < dur - 0.05:
        x = (t - 0.12) / max(0.1, dur - 0.17); e = np.sin(np.pi * min(1, x)) ** 0.6
        parts.append((cardflick(rng.uniform(0.8, 0.95), 0.35 * close) * 0.32 * e, t)); t += 1 / (rate * rng.uniform(0.85, 1.15))
    if clunk_:
        parts.append((modes([(110, 1.0, 0.05), (300, 0.7, 0.025), (820, 0.45, 0.01), (1600, 0.25, 0.005)], 0.3, 0.0006) * 0.7, dur + 0.05))
        parts.append((sine(1046.5, 0.08, 0.003, 0.03, 0.2), dur + 0.3)); parts.append((sine(1568, 0.1, 0.003, 0.04, 0.2), dur + 0.4))
    return seq(parts)
def squeal(dur=1.1):
    """the TAPE SHUTTLE squeal: a VHS deck shuttling through the tape: a warbling tone gliding up and down (the heads
    singing), over the transport motor"""
    L = int(dur * SR); u = np.arange(L) / SR; f = (900 + 1300 * np.sin(np.pi * u / dur) ** 2) * (1 + 0.05 * np.sin(2 * np.pi * 11 * u))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = 0.4 * (np.sin(ph) + 0.25 * np.sin(2 * ph) * (f.max() * 2 < 4800)) * env_(L, 0.05, 0.08)
    return seq([(y, 0), (motor(dur, 120, 160, whine=640, amp=0.25, att=0.05, rel=0.08), 0)])
def lounge(seconds, bpm=72):
    """a soft LOUNGE Rhodes far across the salon: Dm9 Gm9 Bbmaj7 A7 as electric-piano tones (sine tines with a bell
    partial), one chord a bar, softened as if heard over the crowd"""
    L = int(seconds * SR); y = np.zeros(L + SR * 3); bar = 4 * 60 / bpm; t = 0.0; i = 0
    CH = [[50, 53, 57, 60, 64], [43, 50, 53, 57, 58], [46, 50, 53, 57, 62], [45, 49, 52, 55, 61]]
    while t < seconds:
        for k, key_ in enumerate(CH[i % 4]):
            f = 440 * 2 ** ((key_ - 69) / 12); d = bar * 1.1; LL = int(d * SR); u = np.arange(LL) / SR
            tn = (np.sin(2 * np.pi * f * u) + 0.25 * np.sin(4 * np.pi * f * u) * np.exp(-u / 0.3) + 0.08 * np.sin(2 * np.pi * 7 * f * u) * np.exp(-u / 0.05) * (7 * f < 4000))
            tn *= np.exp(-u / 1.4) * np.minimum(1, u / 0.004) * np.clip((d - u) / 0.3, 0, 1)
            s = int((t + k * 0.03 + bar * 0.5 * (k == 4)) * SR); e_ = min(len(y), s + LL); y[s:e_] += tn[:e_ - s] * (0.8 if k == 0 else 0.5)
        t += bar; i += 1
    y = far(y[:L], 4); return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
_PF = None
def farpiano(seconds, bpm=60):
    """the LONDON club's distant PIANO: a slow, quiet nocturne-like figure (GeneralUser GS piano), softened as if from
    the next room; held under the hush"""
    global _PF
    from sf2 import SoundFont
    if _PF is None: _PF = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
    L = int(seconds * SR); y = np.zeros(L + 4 * SR); q = 60 / bpm; t = 0.0; i = 0
    LH = [38, 45, 50, 45, 43, 50, 55, 50, 45, 49, 52, 49, 38, 45, 50, 57]; RH = {0: 69, 4: 70, 8: 73, 12: 74, 14: 77}
    while t < seconds:
        st = i % 16; k = LH[st]
        a = _PF.note(0, k, 55, q * 1.6) * 0.5; s = int(t * SR); y[s:s + len(a)] += a[:len(y) - s]
        if st in RH: a = _PF.note(0, RH[st], 62, q * 2.5) * 0.6; y[s:s + len(a)] += a[:len(y) - s]
        t += q / 2; i += 1
    y = far(y[:L], 5); return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def papers(at, g=0.1, dur=0.8):
    """a page turned / papers shuffled at the bench: a slice of a clean paper recording, softened"""
    if at is None: return
    for name, off in [('161421', rng.uniform(0.5, 5.0)), ('414555', rng.uniform(0.2, 1.5))][int(rng.integers(2)):][:1]:
        x = rec('paper', name)
        if x is not None: place(far(fade(x[int(off * SR):int((off + dur) * SR)].copy(), 0.08), 2), at, g)

# ---------------- scene plan (from the SCENES table) ----------------
def _st(t):
    if isinstance(t, (tuple, list)):
        try: return WT(*t)
        except Exception: return 0.0
    return float(t)
SCN = sorted([(_st(t), p) for t, p in SCENES])
def scene_at(where, default, after=0.0):   # the first SCENES start of a place (after a time), so cues follow retimed cuts
    ts = [t for t, p in SCN if p == where and t >= after]; return ts[0] if ts else default
PLACES = {p: [] for p in ['atlantic', 'table', 'london', 'surveil', 'court_london', 'court_nj']}
def _plan():
    cuts = [(t, p) for t, p in SCN if t < D_] + [(D_, None)]
    if cuts[0][0] > 0: cuts.insert(0, (0.0, cuts[0][1]))
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a and where in PLACES:
            if PLACES[where] and abs(PLACES[where][-1][1] - a) < 1e-6: PLACES[where][-1] = (PLACES[where][-1][0], b)   # same place: one bed
            else: PLACES[where].append((a, b))
guard(_plan)
if not any(PLACES.values()): PLACES['atlantic'].append((0.0, D_))
SIL_A = LASTW('run')['e'] - 0.01                   # near-silence after "...another fortune in London."
SIL_B = WT('turn', 'But') - 0.01                   # until the HARD low boom on "But the London casino refused to pay"
if SIL_B - SIL_A < 0.6: SIL_A = SIL_B - 0.6
fxh = np.zeros_like(fx)                            # a layer NOT gated by the near-silence (the hits)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)
def hushed(t, pre=0.6): return SIL_A - pre < t < SIL_B + 0.2

@guard
def beds():
    for a, b in PLACES['atlantic'] + PLACES['table']:   # the Borgata salon: murmur, slot hum, far chimes, far chips, lounge, glasses
        close = (a, b) in PLACES['table']
        bedrec('crowd', '160423', a, b, 0.09 if close else 0.16, soft=6 if close else 4)
        place(fade(hum(b - a + 0.3, 60, 180, wob=0.006), 0.25), a, 0.4 * (0.05 if close else 0.08))
        place(fade(lounge(b - a + 0.3), 0.8), a, 0.4 * (0.06 if close else 0.12))
        t = a + rng.uniform(0.6, 1.8)
        while t < b - 0.8:   # other tables and the slot floor beyond
            if not hushed(t):
                r_ = rng.random()
                if r_ < 0.35 and not close: place(farjingle(), t, rng.uniform(0.015, 0.03))
                elif r_ < 0.75: place(far(chipstack(int(rng.integers(3, 8))), 4), t, rng.uniform(0.04, 0.07) * (0.6 if close else 1))
                else: place(far(deal(0.95, 0.6), 4), t, rng.uniform(0.04, 0.06) * (0.6 if close else 1))
            t += rng.uniform(1.4, 3.2)
        t = a + rng.uniform(2.0, 4.0)
        while t < b - 1.0:
            if not hushed(t): place(glasses(), t, 0.025)
            t += rng.uniform(6.0, 10.0)
    for i_, (a, b) in enumerate(PLACES['london']):   # the private club: a hushed murmur, the far piano, glasses, a chip on baize
        # a sound PRE-LAP: the club and its piano fade in under "That same summer ..." before the cut to London
        pre = float(np.clip(a - WT('run', 'That'), 0, 3.0)) if i_ == 0 else 0.0
        bedrec('crowd', '160423', a - pre, b, 0.05, soft=8)
        pf = farpiano(b - a + pre + 0.6); kk = int(min(len(pf) // 2, max(0.5, pre) * SR)); pf[:kk] *= np.linspace(0, 1, kk) ** 2
        place(fade(pf, 0.3), a - pre - 0.1, 0.4 * 0.1)
        place(fade(hum(b - a + 0.3, 50, None), 0.25), a, 0.4 * 0.03)
        t = a - pre + rng.uniform(0.6, 1.2)
        while t < b - 0.8:
            if not hushed(t): place(glasses() if rng.random() < 0.5 else far(chipstack(int(rng.integers(2, 4))), 6), t, 0.025)
            t += rng.uniform(2.5, 4.5)
    for a, b in PLACES['surveil']:   # the surveillance room: room tone, equipment hum, a fan, the tape transport's motor
        bedrec('office', '750799', a, b, 0.2)
        place(fade(hum(b - a + 0.3, 50, 140, wob=0.008), 0.25), a, 0.4 * 0.14); place(fade(deskfan(b - a + 0.3), 0.3), a, 0.4 * 0.1)
        place(fade(motor(b - a, 62, 62, harm=((1, 1.0), (2, 0.5), (3, 0.3)), amp=0.25, att=0.3, rel=0.3), 0.3), a, 0.4 * 0.12)
    for a, b in PLACES['court_london'] + PLACES['court_nj']:   # the courtrooms: low murmur, room tone, papers, steps, a creak
        nj = (a, b) in PLACES['court_nj']
        bedrec('crowd', '160423', a, b, 0.08 if nj else 0.055, soft=8); bedrec('office', '750799', a, b, 0.14)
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
            if prev is not None and p != prev and 0.4 < a < D_ and not hushed(a, 1.0) and not hushed(a - 0.3, 1.0): place(w[:int(1.0 * SR)] * 0.5, a - 0.3, 0.05)
            prev = p

@guard
def s_hook():     # a big stack on "millions"; a card TURNED on "touching a card"; a chip riffle "poker players"; a hit on "cheating"
    mi = WT('hook', 'millions'); place(chipstack(14), cue(mi, 'hook: CHIPS seeded: a big clay stack set down on "millions"'), 0.22)
    ca = WT('hook', 'card'); place(cardturn(), cue(ca - 0.25, 'hook: THE CARD seeded: a card turned over on "touching a card"'), 0.26)
    po = WT('hook', 'poker'); place(chipriffle(1.2), cue(po, 'hook: a player\'s CHIP RIFFLE on "poker players"'), 0.13)
    place(deal(), WT('hook', 'did'), 0.14)
    ch = WT('hook', 'cheating'); placeh(thud(), cue(ch, 'hook: a low thud and a card slap on "cheating"'), 0.12); place(cardslap(), ch + 0.02, 0.2)
@guard
def s_trick():    # the card close-ups: a card slid down on "Look"; a flick "back"; the TURN close on "turned around"; three cards face down
    lo = WT('trick', 'Look'); place(deal(1.0, 1.1), cue(lo - 0.1, 'trick: a card set down for the close-up on "Look closely"'), 0.24)
    place(cardflick(1.05), WT('trick', 'back'), 0.16)
    tu = WT('trick', 'turned'); place(cardturn(1.0, 1.2), cue(tu, 'trick: THE TURN, close and crisp, on "a card turned around"'), 0.32)
    place(cardflick(0.95), WT('trick', 'different') + 0.1, 0.12)
    place(far(chipstack(5), 3), WT('trick', 'friend'), 0.06)
    for i, w in enumerate(['cards', 'face', 'down']):
        t_ = WT('trick', w, 2 if w == 'cards' else 1); place(deal(1.0 - 0.03 * i), t_, 0.2)
    cue(WT('trick', 'cards', 2), 'trick: three cards DEALT face down on "cards lying face down"')
@guard
def s_setup():    # the Borgata: the salon swells; slot chimes; a deck squared on "purple cards"; the SHUFFLER's first cycle; a chip "superstitious"
    wa = WT('setup', 'walked'); x = rec('crowd', '160423')
    if x is not None: place(far(fade(x[int(30 * SR):int(33.5 * SR)].copy(), 0.8), 4), cue(wa, 'setup: the salon swells as he walks into the Borgata'), 0.06)
    place(farjingle(), WT('setup', 'Atlantic'), 0.04); place(farjingle(), WT('setup', 'City') + 0.4, 0.03)
    place(chipstack(4), WT('setup', 'dealer'), 0.1)
    pu = WT('setup', 'purple'); cue(pu, 'setup: a new deck squared on the felt on "purple cards"')
    place(cardslap(0.9), pu, 0.25); place(cardslap(0.95), pu + 0.16, 0.2); place(chipriffle(0.35, 30), pu + 0.3, 0.05)
    sh = WT('setup', 'shuffling'); place(shuffler(1.1, 0.7), cue(sh, 'setup: THE SHUFFLER seeded: a soft short cycle on "a shuffling machine"'), 0.14)
    su = WT('setup', 'superstitious'); place(chip(), cue(su + 0.3, 'setup: a lucky chip tossed and spun down on "superstitious"'), 0.14)
    for i in range(6): place(chip(0.9 + 0.02 * i) * (0.7 - 0.1 * i), su + 0.45 + i * (0.07 - 0.008 * i), 0.12)
@guard
def s_turn_cards():   # a deal "good card"; the TURN "for luck"; the BIG SHUFFLER "The machine shuffled"; the elevator CLUNK "back"; Hand after hand; "marked"
    gc = WT('turn_cards', 'card'); place(deal(), cue(gc - 0.1, 'turn_cards: a good card dealt on "a good card came up"'), 0.22)
    tu = WT('turn_cards', 'turn'); place(cardturn(1.0, 1.2), cue(tu, 'turn_cards: THE TURN "for luck", close, on "turn it around"'), 0.34)
    place(chip(1.1), WT('turn_cards', 'luck') + 0.15, 0.1)
    ma = WT('turn_cards', 'machine'); bk = WT('turn_cards', 'back'); d_ = max(1.2, bk - ma - 0.05)
    place(shuffler(d_, 1.0), cue(ma - 0.05, 'turn_cards: THE SHUFFLER\'s BIG close cycle on "The machine shuffled the cards", the elevator CLUNK on "back"'), 0.24)
    ha = WT('turn_cards', 'Hand'); mk = WT('turn_cards', 'marked'); t = ha; k = 0
    while t < mk - 0.3:   # hand after hand: deal, deal, a stack, ...
        place(deal(rng.uniform(0.96, 1.04)), t, 0.16); t += 0.3
        if k % 3 == 2: place(chipstack(5), t, 0.1); t += 0.12
        k += 1
    cue(ha, f'turn_cards: the deal flurry "Hand after hand" ({k} cards)')
    place(cardturn(1.05, 1.1), cue(mk - 0.1, 'turn_cards: a card turned on "marked"'), 0.26)
@guard
def s_run():      # a flip "flipped"; a stack PUSHED "bet big"; a flip "coming"; stacks growing on the four trips; the AVALANCHE "nine point six million"; London
    fl = WT('run', 'flipped'); place(cardturn(1.0, 1.1), cue(fl - 0.15, 'run: a card flipped on "before they were flipped"'), 0.24)
    be = WT('run', 'bet'); cue(be, 'run: two stacks PUSHED out on "bet big"')
    place(chipstack(12), be, 0.24); place(chipstack(14, 0.97), be + 0.2, 0.24)
    place(cardturn(1.05), WT('run', 'coming') - 0.05, 0.2)
    for i, w in enumerate(['four', 'trips', 'walked']):
        place(chipstack(8 + 6 * i), cue(WT('run', w), f'run: CHIPS growing, stack {i + 1} of the four trips on "{w}"'), 0.16 + 0.04 * i)
    ni = WT('run', 'nine'); d_ = max(1.2, WE('run', 'dollars') - ni + 0.3)
    place(avalanche(d_, 7, 14), cue(ni, 'run: the CHIP AVALANCHE on "nine point six million dollars"'), 0.26)
    ch_ = rec('cheer', '480755')
    if ch_ is not None: place(far(fade(ch_[int(0.5 * SR):int(2.8 * SR)].copy(), 0.4), 5), ni + 0.3, 0.05)
    place(farjingle(), WT('run', 'million') + 0.2, 0.04)
    wo = WT('run', 'won'); place(far(chipstack(6), 2), cue(wo, 'run: London: chips set down softly on baize on "won another fortune"'), 0.12)
    place(far(chipstack(9, 0.97), 2), WT('run', 'fortune') + 0.05, 0.1)
@guard
def s_turn():     # the HARD boom "But"; tapes in + the shuttle SQUEAL "tapes"; freeze + the turn off the tape "turned"; chips swept "kept"; court-london; "lost"
    bu = cue(WT('turn', 'But'), 'turn: a HARD low boom on "But" (the end of the near-silence)')
    placeh(boom(), bu - 0.01, 0.5); placeh(modes([(52, 1.0, 0.3), (110, 0.6, 0.15), (233, 0.35, 0.06)], 1.2, 0.001), bu, 0.2)
    place(thud(), WT('turn', 'refused'), 0.1)
    st = WT('turn', 'studied'); place(tapein(), cue(st - 0.3, 'turn: a VHS tape in on "studied", the SHUTTLE SQUEAL on "tapes"'), 0.12)
    ta = WT('turn', 'tapes'); placeh(squeal(1.0), ta, 0.1)
    tn = WT('turn', 'turned'); place(freezeclick(), cue(WT('turn', 'cards') - 0.1, 'turn: freeze on the tape, THE TURN heard back off it, far and thin, on "cards being turned"'), 0.12)
    place(far(cardturn(0.95, 0.6), 5), tn - 0.1, 0.18)
    ke = WT('turn', 'kept'); cue(ke, 'turn: CHIPS swept away on "kept every penny"')
    for i in range(4): place(chipstack(6, 0.95 - 0.04 * i, 0.5), ke + 0.1 + i * 0.22, 0.13 - 0.02 * i)
    iv = WT('turn', 'Ivey'); papers(cue(iv, 'turn: court (London): papers on "Ivey sued them"'), 0.12)
    lo = WT('turn', 'lost'); placeh(thud(), cue(lo, 'turn: a low thud on "He lost"'), 0.14)
    place(far(clunk(), 3), WT('turn', 'Court') + 0.05, 0.06)
@guard
def s_court():    # papers "sued him too"; the GAVEL "ordered"; stacks falling away, pitched down, "ten point one million"; one slow card "the next card"
    papers(WT('court', 'sued'), 0.12)
    od = WT('court', 'ordered'); cue(od, 'court: the GAVEL on "ordered" (ungated)'); placeh(gavel(), od, 0.36); placeh(gavel(), od + 0.32, 0.18)
    te = WT('court', 'ten'); cue(te, 'court: the stacks falling away, pitched down, on "ten point one million dollars"')
    for i in range(4): place(chipstack(10 - i, 0.86 - 0.04 * i, 0.6, 1.4), te + 0.15 + i * 0.3, 0.14 - 0.02 * i)
    papers(WT('court', 'Not'), 0.08)
    nx = WT('court', 'next'); place(cardturn(0.92, 0.7), cue(nx, 'court: one slow lonely card on "the next card"'), 0.2)
@guard
def s_payoff():   # a flick "a single card"; the SHUFFLER short and far "do it"; the sly STING "him"; the LAST turn "turn the cards?"; a last chip
    place(deal(1.0, 1.1), cue(WT('payoff', 'card') - 0.1, 'payoff: a card flicked down on "a single card"'), 0.22)
    ca = WT('payoff', 'casino'); place(far(shuffler(0.9, 0.7), 2), cue(ca, 'payoff: THE SHUFFLER, one short far cycle, on "got the casino to do it"'), 0.12)
    hm = WT('payoff', 'him'); cue(hm, 'payoff: the sly STING on the last "him": a chip and a card snap together')
    placeh(chip(1.05), hm, 0.2); placeh(cardflick(1.1, 1.2), hm + 0.01, 0.22); placeh(cardslap(), hm + 0.05, 0.16)
    tu = WT('payoff', 'turn'); place(cardturn(1.0, 1.2), cue(tu - 0.05, 'payoff: the LAST TURN on "turn the cards?", a last chip after'), 0.3)
    lw = LASTW('payoff'); placeh(chipstack(3), lw['e'] + 0.15, 0.12)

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
VOB = 13.0   # target voice-over-bed, LU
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
# the frames end about 0.4 s after the timeline: fade out to land there (voice ends ~89.2 s, silent by ~89.6 s)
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
for _ in range(5):   # true-peak-to-loudness 11 dB: at -14 LUFS the true peak sits near -3 dBTP, so loudnorm stays linear
    L_ = lufs(mix)
    if tpdb(mix) - L_ <= 11.3: break
    mix = limiter(mix, L_ + 10.8)
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.music.wav', (music * g).astype(np.float32), SR)
sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR)
print('audio', round(N / SR, 2), 's; music level', round(MUSIC, 4), '; bed lift', round(20 * np.log10(BEDG), 1), 'dB', '; true-peak PLR', round(pk - L, 1), '->', round(tpdb(mix) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's')
print('scenes:', {p: [(round(a, 2), round(b, 2)) for a, b in v] for p, v in PLACES.items()})
for t_, what in sorted(CUES): print(f'  {t_:7.2f}s  {what}')