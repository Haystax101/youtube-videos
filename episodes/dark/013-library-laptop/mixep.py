"""Voice + score + sound design for dark story 013, The Dark Web King Was Caught By A Fake Argument (Ross Ulbricht,
Silk Road; the Glen Park library arrest, 1 Oct 2013). Built from 012's mixep.py (same contract, timing helpers, levels,
hiss-safe recording filter and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating:
  1. THE LAPTOP AND ITS LID: dull keystrokes whenever he works (Silk Road, the forum posts, logging in); the LID is
     tone-built: a soft hinge on every opening ("open" in the lock beat, "opens his laptop"), a lid SNAP and the heavy
     lock CLUNK (a steel latch) on "shuts"/"locks", a harder snap + clunk on "slams the lid", the biggest clunk on the
     last "lock"; in the grab the laptop slides (a soft recorded whoosh) and the lid only taps on "Still open" with NO
     clunk; one final small snap after "argue" (too late). score.py's motif.wav carries the screen's encrypt/login tones.
  2. THE ARGUMENT: two raised voices, a man and a woman, built from a RECORDED group of men shouting (cheer/675103,
     CC0): its voiced phrases are cut into alternating turns, one pitched down a little (him), one up (her), then
     muffled so no word is clear. A faint tease under "fake argument" in the cold open; it BURSTS in on "arguing" after
     the near-silence, peaks on "Loudly", sinks under "Ross turns round to look" and stops dead on "They"; a short,
     quieter reprise under "two strangers pretending to argue" at the end.
  3. LIBRARY HUSH: recorded page turns (paper/414555, 332112) and a tone-built wall clock (no clean clock-tick recording in the library) under every
     library shot, the clock alone ticking through the near-silence (the only thing left), a chair creak as he sits
     and as he turns.
  Plus: a package thud on "package", three knuckle knocks on "knock", gavels on "convicted" and "life", cuffs on
  "prison" (tone-built ratchet), press camera shutters on "pardons", a small far cheer and footsteps on "walks free".
Place beds (they follow the shot cuts in laptop.html): his San Francisco bedroom at night (laptop fan + mains hum,
distant city through the window), the library by day (air-con hum, a far murmur, the clock, page turns, faint birds
outside), the courtroom (room hum, soft murmur), outside by day (street, birds).
Near-silence from the end of "...logs in to Silk Road." to "arguing": beds and music fall to almost nothing, only the
clock ticks, then the argument bursts in. Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music
0.042 ducked 55% under the voice. Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES;
never filtered noise. (No literal "shh": a fricative is noise, and the hiss scan would rightly flag it.)
Everything keyed to beat ids and words with fallbacks, so a new (Chatterbox) timeline never breaks it.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""
import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=13); rng = np.random.default_rng(13)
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
def lidsnap(hard=1.0):
    """a laptop lid shutting: the aluminium shell's thin ring, a body thump as it meets the base, the magnet tick"""
    j = rng.uniform(0.98, 1.02)
    body = modes([(105 * j, 1.0, 0.03 + 0.02 * hard), (170 * j, 0.7, 0.02), (420 * j, 0.5, 0.012), (1250 * j, 0.35, 0.006)], 0.25)
    shell = modes([(2210 * j, 1.0, 0.012), (3380 * j, 0.6, 0.008), (1530 * j, 0.5, 0.02)], 0.15)
    tick = modes([(2900, 1.0, 0.002), (5200, 0.3, 0.001)], 0.03)
    return seq([(shell * 0.25 * hard, 0), (body * (0.7 + 0.3 * hard), 0.004), (tick * 0.3, 0.03)])
def hinge():
    """a laptop lid opening: a soft stiff-hinge glide (tones) and a small settle tick"""
    L = int(0.32 * SR); t = np.arange(L) / SR; f = 230 * (1 + 0.5 * t / 0.32); ph = 2 * np.pi * np.cumsum(f) / SR
    g = sum((1 / k) * np.sin(k * ph) for k in range(1, 7)) * (0.6 + 0.4 * np.sin(2 * np.pi * 33 * t)) * np.sin(np.pi * t / 0.32) * 0.25
    return seq([(g, 0), (modes([(1900, 1.0, 0.003), (260, 0.6, 0.012)], 0.05) * 0.4, 0.3)])
def clunk(size=1.0):
    """the LOCK: a heavy steel latch slamming shut, a deep thump with a short metal ring (012's, scalable)"""
    a = modes([(48, 1.0, 0.25 * size), (96, 0.8, 0.14 * size), (210, 0.6, 0.06), (520, 0.5, 0.025), (1150, 0.35, 0.012), (2400, 0.2, 0.05), (3270, 0.12, 0.04)], 1.0 + 0.5 * (size - 1), 0.0008)
    b = modes([(140, 1.0, 0.03), (900, 0.5, 0.008), (2100, 0.3, 0.004)], 0.15)
    return seq([(b * 0.5, 0), (a, 0.05)])
def knock():
    """a knuckle on a wooden front door: damped body modes with a fast attack"""
    return modes([(118, 1.0, 0.05), (233, 0.7, 0.035), (410, 0.45, 0.02), (780, 0.25, 0.01)], 0.25, 0.0008)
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

# ---------------- the ARGUMENT, from a recorded group of men shouting ----------------
def _phrases(x, minlen=0.35, maxlen=1.1):
    """voiced, loud stretches of a recording (50 ms frames with pitch in 80-400 Hz): the shouted phrases"""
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
def _repitch(x, r):   # r > 1 raises pitch (and speeds up) by resampling: a different speaker, still a real voice
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
SHOUT = rec('cheer', '675103'); PHR = _phrases(SHOUT) if SHOUT is not None else []
print('  [mix] argument phrases:', len(PHR), file=sys.stderr)
def argument(a, b, g=1.0, peak=None, muffle=5):
    """two raised voices trading lines from a to b (him: pitched down 6%, her: up 40%), muffled so no word is clear;
    the loudness swells to `peak` and the last line is cut dead at b"""
    if not PHR or b - a < 0.2: return
    t, who, k = a, 0, int(rng.integers(len(PHR)))
    while t < b - 0.1:
        s, e = PHR[k % len(PHR)]; k += int(rng.integers(1, 4))
        ph = SHOUT[s:e].copy(); ph = _repitch(ph, 0.94 if who == 0 else 1.4)
        ph = far(ph, muffle); ph = ph / (np.abs(ph).max() + 1e-9)
        ph = ph[:int(max(0.05, b - t) * SR)]; ph = fade(ph, 0.03)
        lvl = 1.0 if peak is None else 0.75 + 0.45 * np.exp(-((t - peak) / 0.9) ** 2)
        place(ph, t, g * lvl * (1.0 if who == 0 else 0.85) * rng.uniform(0.85, 1.05))
        t += len(ph) / SR * rng.uniform(0.75, 1.0) + rng.uniform(0.02, 0.12); who = 1 - who   # they talk over each other

# ---------------- the library hush (recorded) ----------------
def tick(tock=False):
    """a wall clock's escapement (tone-built): a small brass tick (or the lower tock) in a wooden case"""
    j = 0.84 if tock else 1.0
    return modes([(2380 * j, 1.0, 0.004), (3650 * j, 0.45, 0.003), (1150 * j, 0.5, 0.007), (420 * j, 0.35, 0.012)], 0.06) * 0.6
def ticks_(buf_place, a, b, g):   # the library wall clock, tick-tock once a second
    t = np.ceil(a); i = int(t)
    while t < b: buf_place(tick(i % 2 == 1), t, g); t += 1.0; i += 1
PAGES = [p for p in [slice_('paper', '414555', 0.0, 1.3, 0.04), slice_('paper', '414555', 1.3, 2.7, 0.04), slice_('paper', '332112', 0.0, 1.6, 0.05)] if p is not None and len(p) > SR // 4]
def page(at, g=0.18):
    if PAGES and at is not None: place(far(PAGES[int(rng.integers(len(PAGES)))], 2), at, g * rng.uniform(0.7, 1.0))
def creak(at, g=0.2):
    c = slice_('creak', '862995', 3.0, 3.8, 0.06)
    if c is not None: place(c, at, g)

# ---------------- scene plan (follows the shot cuts in laptop.html) ----------------
S, E_ = BS, BE
ROOM, LIB, OUT, COURTR = [], [], [], []
def _plan():
    cuts = [(0.0, LIB), (S('who'), ROOM), (S('lock'), LIB), (WT('lock', 'behind') - 0.3, ROOM), (WT('lock', 'catch') - 0.5, LIB),
            (S('slip'), ROOM), (WT('plan', 'burst'), LIB), (S('court'), COURTR), (S('pardon'), OUT), (S('end'), ROOM),
            (WT('end', 'He', 2), LIB), (D_, None)]
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a: where.append((a, b))
guard(_plan)
if not ROOM: ROOM.append((0.0, D_))
SIL_A = WE('library', 'Road', -1) - 0.05          # near-silence after "...logs in to Silk Road."
SIL_B = WT('turn', 'arguing') - 0.02              # until the argument bursts in on "arguing"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
fxh = np.zeros_like(fx)                           # the hush layer: NOT gated by the near-silence
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)

@guard
def beds():
    for a, b in ROOM:    # his San Francisco room at night: laptop fan + mains hum, the city far off through the window
        place(fade(hum(b - a + 0.3, 60, 96), 0.25), a, 0.4 * 0.3)
        bedrec('street', '608157', a, b, 0.22, soft=6)
    for a, b in LIB:     # the library by day: air-con hum, a far murmur, the clock, faint birds outside, page turns
        place(fade(hum(b - a + 0.3, 60, 140), 0.25), a, 0.4 * 0.16)
        bedrec('crowd', '160423', a, b, 0.14, soft=8); bedrec('birds', '725201', a, b, 0.06, soft=6)
        ticks_(place, a + 0.2, b - 0.1, 0.4 * 0.3)
        t = a + rng.uniform(0.6, 1.6)
        while t < b - 1.0: page(t, 0.16); t += rng.uniform(2.8, 5.5)
    for a, b in COURTR:  # the courtroom: room hum, a soft murmur
        place(fade(hum(b - a + 0.3, 60, 180), 0.3), a, 0.4 * 0.2); bedrec('crowd', '160423', a, b, 0.2, soft=6)
    for a, b in OUT:     # outside by day: the street and birds
        bedrec('street', '608157', a, b, 0.3, soft=3); bedrec('birds', '725201', a, b, 0.22, soft=3)
@guard
def whooshes():   # quiet, only on changes of place or time
    w = rec('whoosh', '848212')
    if w is not None:
        for at in [S('who'), S('slip'), S('library'), S('court'), S('pardon')]: place(w[:int(1.0 * SR)] * 0.5, at - 0.3, 0.12)

@guard
def s_hook():     # cold open: keys on the logged-in laptop; a faint TEASE of the argument from "fake argument"; a hinge on "open"
    typing(0.2, WT('hook', 'fake') - 0.1, 4, 6, 0.16)
    argument(WT('hook', 'fake'), WT('hook', 'All') + 0.9, 0.18, muffle=7)
    argument(WT('hook', 'All') + 0.9, WT('hook', 'open', -1) - 0.1, 0.11, muffle=8)
    place(hinge(), WT('hook', 'open', -1) + 0.05, 0.3)
@guard
def s_who():      # he runs the market: keys from "runs" to "market", a click on "Roberts", sparse keys after "On it"
    typing(WT('who', 'runs'), WE('who', 'market'), 4, 7, 0.2); place(click(), WT('who', 'Roberts'), 0.3)
    typing(WT('who', 'On'), WE('who', 'bitcoin'), 3, 5, 0.16); key(WE('who', 'bitcoin') + 0.05, 0.3, enter=True)
@guard
def s_lock():     # the lid SNAP on "shuts", the lock CLUNK on "locks"; a hinge on "open"; keys on "logged in"
    place(lidsnap(0.8), WT('lock', 'shuts') - 0.03, 0.55)
    place(clunk(1.0), WT('lock', 'locks') - 0.04, 0.7)
    place(hinge(), WT('lock', 'open') + 0.02, 0.3)
    typing(WT('lock', 'logged') - 0.3, WE('lock', 'in', -1), 6, 8, 0.2); key(WE('lock', 'in', -1), 0.32, enter=True)
@guard
def s_slip():     # Altoid's forum posts: keys and an enter on "posted"; again for "coding help"; a click on "Gmail"
    typing(WT('slip', 'someone'), WT('slip', 'posted'), 5, 8, 0.2); key(WT('slip', 'posted'), 0.35, enter=True)
    typing(WT('slip', 'asked'), WE('slip', 'help'), 5, 8, 0.2); key(WE('slip', 'address'), 0.35, enter=True)
    place(click(), WT('slip', 'Gmail'), 0.4)
@guard
def s_ids():      # the package lands on "package"; THREE knocks on "knock"
    thud = rec('impact', '662271'); place(thud, WT('ids', 'package') + 0.1, 0.22)
    k = WT('ids', 'knock')
    for i in range(3): place(knock(), k + i * 0.22, 0.6)
@guard
def s_plan():     # the escalated lid: a HARD snap on "slams" and a bigger clunk on "lid"; a page turn on "public"
    place(lidsnap(1.3), WT('plan', 'slams') + 0.05, 0.7); place(clunk(1.2), WT('plan', 'lid') - 0.02, 0.8)
    page(WT('plan', 'public'), 0.2)
@guard
def s_library():  # a chair creak on "sits"; a page turn; the hinge on "opens"; keys to log in
    creak(WT('library', 'sits'), 0.18); page(WT('library', 'people'), 0.2)
    place(hinge(), WT('library', 'opens') + 0.1, 0.4)
    typing(WT('library', 'and', -1), WE('library', 'Road', -1) - 0.1, 5, 7, 0.2)
@guard
def s_turn():     # the clock alone through the near-silence (ungated); the ARGUMENT bursts in on "arguing"; a chair creak on "turns"
    ticks_(placeh, SIL_A + 0.1, SIL_B, 0.4)
    th = WT('turn', 'They')
    argument(SIL_B, th - 0.05, 0.9, peak=WT('turn', 'Loudly') + 0.4)
    creak(WT('turn', 'turns'), 0.25)
@guard
def s_grab():     # the laptop slides on "slides"; the lid only TAPS on "Still open" (no clunk); keys on "logged in"; cuffs
    w = rec('whoosh', '848212')
    if w is not None: place(fade(far(w[:int(1.1 * SR)], 3), 0.1), WT('grab', 'slides') - 0.1, 0.22)
    place(lidsnap(0.25), WE('grab', 'open') - 0.05, 0.25)
    key(WT('grab', 'logged'), 0.3); key(WT('grab', 'logged') + 0.15, 0.3)
    place(cuffs(), WT('grab', 'Everything') + 0.3, 0.3)
@guard
def s_court():    # gavels on "convicted" and "life"; cuffs on "prison"
    place(gavel(), WT('court', 'convicted'), 0.4); place(gavel(), WT('court', 'life'), 0.65)
    place(cuffs(), WT('court', 'prison') + 0.1, 0.3)
@guard
def s_pardon():   # press camera shutters on "pardons"; a small far cheer and footsteps on "walks free"
    sh = rec('camera', '478191')
    if sh is not None:
        t = WT('pardon', 'pardons') - 0.1
        for i in range(5): place(sh, t + i * rng.uniform(0.12, 0.3), 0.18 * rng.uniform(0.7, 1.0))
    c = rec('crowd', '264377')
    if c is not None: place(fade(far(c[:int(2.5 * SR)], 4), 0.3), WT('pardon', 'walks') - 0.2, 0.12)
    st = slice_('footsteps_hard', '813622', 0.0, 2.0, 0.1)
    if st is not None: place(st, WT('pardon', 'walks'), 0.2)
@guard
def s_end():      # the biggest CLUNK on "lock"; the argument's quiet reprise under "two strangers"; a last small snap after "argue"
    place(lidsnap(1.0), WT('end', 'lock') - 0.1, 0.5); place(clunk(1.5), WT('end', 'lock'), 0.85)
    argument(WT('end', 'He', 2), WT('end', 'pretending') + 0.2, 0.3, muffle=6)
    place(lidsnap(0.6), WE('end', 'argue', -1) + 0.3, 0.4)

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
print('audio', round(N / SR, 2), 's; music level', round(MUSIC, 4), '; true-peak PLR', round(pk - L, 1), '->', round(tpdb(mix) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's;', len(KEYS), 'keystrokes')
