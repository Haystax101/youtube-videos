"""Voice + score + sound design for dark story 010, He Hacked A Children's Hospital. Disney Caught Him. (Gottesfeld)
Signature motifs (sluth-formula "sound is the story"):
  1. ROUTER CHIRPS (tone-built status-light blips): a few in the cold open; one per router as he takes them over, more
     on "every single one", a burst on "all at once"; a swarm on the youth centre; a 24-48/s SWARM in the flood that
     stops DEAD on "goes down" with a power-down glide. They come back on "hacked" at the end.
  2. HEART MONITOR (score.py motif.wav): gentle in the ward, stressed with an alarm tone while the network is down,
     calm and steady when she goes home, once more on "on her way home".
  3. SHIP HORN (score.py motif.wav): a far hint in the cold open, huge at the rescue, a short blast at the dock, and the
     ironic sting on the last word "FBI".
  Plus keys, a PA chime, doorbells for "forty thousand people ringing one doorbell", knocks, car doors, police radio,
  boots and a clock at the raid, an outboard that sputters out, the cruise ship's engine and deck crowd, handcuffs at
  the dock, and a tone-built gavel on "guilty" and "ten years".
Place beds: Martin's flat at night (fridge hum tone-built, distant city), hospital ward (hospital ambience, ward hum),
sea (waves, light wind, hull creak), his house by day (street, birds), Miami port (gulls, crowd, ship engine tone),
courtroom (room hum, room tone, soft murmurs). Near-silence from the end of "...six hundred thousand dollars." to "Two
months later": "And then the twist." is spoken over almost nothing.
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice.
Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never filtered noise.
Everything keyed to beat ids and words with fallbacks, so a new (Chatterbox) timeline never breaks it.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""
import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=10); rng = np.random.default_rng(10)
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


# ---------------- tone-built sounds ----------------
def tone_env(L, att=0.003, dec=0.1):
    t = np.arange(L) / SR; return t, np.minimum(1, t / att) * np.exp(-t / dec)
def glide(f0, f1, dur):
    L = int(dur * SR); t = np.arange(L) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    e = np.minimum(1, t / 0.01) * np.clip((dur - t) / (dur * 0.35), 0, 1)
    return (np.sin(ph) + 0.2 * np.sin(2 * ph)) * e
def chirp(f=2200.0, up=True):
    """ROUTER CHIRP: a router's status light as a sound, a tiny pitch-gliding blip and a softer echo blip"""
    L = int(0.12 * SR); t = np.arange(L) / SR; d = 0.035
    fr = f * (1 + (0.35 if up else -0.25) * np.minimum(1, t / d)); ph = 2 * np.pi * np.cumsum(fr) / SR
    y = np.sin(ph) * np.minimum(1, t / 0.0015) * np.exp(-t / 0.022)
    s = int(0.045 * SR); y[s:] += 0.45 * np.sin(2 * np.pi * f * 1.5 * t[:L - s]) * np.minimum(1, t[:L - s] / 0.0015) * np.exp(-t[:L - s] / 0.015)
    return y * 0.8
RF = [1568.0, 1760.0, 1975.5, 2349.3, 2637.0, 2960.0, 3136.0]
def swarm(a, b, r0, r1, g=0.25, spread=0):
    """routers waking: chirps whose rate climbs r0 -> r1 per second; the pitch pool widens as more join. Ends dead at b."""
    t = a
    while t < b:
        x = (t - a) / max(0.1, b - a); r = r0 + (r1 - r0) * x
        pool = RF[: min(len(RF), 3 + spread + int(4 * x))]
        place(chirp(pool[int(rng.integers(len(pool)))] * rng.uniform(0.98, 1.02), rng.random() < 0.8), t, g * (0.6 + 0.4 * x) * rng.uniform(0.7, 1.0))
        t += rng.uniform(0.6, 1.4) / max(0.5, r)
def power_down(): return glide(1400, 90, 1.0) * 0.8
def hum(seconds, base=50.0, fan=None, wob=0.004):
    """mains hum + an optional fan/compressor tone with slow wander (pure tones): the fridge, a server, a room"""
    L = int(seconds * SR); t = np.arange(L) / SR; y = 0.5 * np.sin(2 * np.pi * base * 2 * t) + 0.2 * np.sin(2 * np.pi * base * 4 * t)
    if fan:
        w = 1 + wob * np.sin(2 * np.pi * 0.11 * t) + wob / 2 * np.sin(2 * np.pi * 0.37 * t); ph = 2 * np.pi * fan * np.cumsum(w) / SR
        y += 0.3 * np.sin(ph) * (1 + 0.1 * np.sin(2 * np.pi * 0.9 * t)) + 0.08 * np.sin(2 * ph)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def engine(seconds, f0=31.0):
    """a big ship's engine heard from the deck/port: low harmonics with a slow 3 Hz throb (tones)"""
    L = int(seconds * SR); t = np.arange(L) / SR; y = sum(np.sin(2 * np.pi * f0 * k * t + k) / k for k in range(1, 7))
    y *= 1 + 0.35 * np.sin(2 * np.pi * 2.9 * t); return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def pa_chime():
    """a hospital PA 'ding-dong' (two soft bell partials)"""
    out = np.zeros(int(1.6 * SR))
    for i, f in enumerate([783.99, 622.25]):
        s = int(i * 0.42 * SR); t, e = tone_env(len(out) - s, 0.004, 0.55)
        out[s:] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.1)) * e
    return out * 0.5
def knock():
    """a knuckle on a wooden door: damped body modes with a fast attack (tone-built)"""
    L = int(0.25 * SR); t = np.arange(L) / SR; y = np.zeros(L)
    for f, a, d in [(118, 1.0, 0.05), (233, 0.7, 0.035), (410, 0.45, 0.02), (780, 0.25, 0.01)]: y += a * np.sin(2 * np.pi * f * t + rng.random()) * np.exp(-t / d)
    return y * np.minimum(1, t / 0.0008)
def gavel():
    """a gavel on its block: a hard hardwood crack (high damped modes) over a deeper bench thump"""
    L = int(0.5 * SR); t = np.arange(L) / SR; y = np.zeros(L)
    for f, a, d in [(95, 0.9, 0.09), (190, 0.6, 0.05), (640, 0.7, 0.018), (1180, 0.6, 0.010), (2050, 0.45, 0.006), (3300, 0.25, 0.004)]:
        y += a * np.sin(2 * np.pi * f * t + rng.random()) * np.exp(-t / d)
    y *= np.minimum(1, t / 0.0005); return y / (np.abs(y).max() + 1e-9)
def ring_bell():
    """a doorbell 'ding' for the forty thousand doorbells"""
    t, e = tone_env(int(0.7 * SR), 0.002, 0.3); f = 1046.5; return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t / 0.08)) * e * 0.7

# ---------------- scene plan ----------------
S, E_ = BS, BE
try: HOOK_SEA = WT('hook', 'fled')
except Exception: HOOK_SEA = S('hook') + 3
FLAT = [(0.0, HOOK_SEA)]                               # Martin's flat at night (the cold open's first half)
SEA = [(HOOK_SEA, S('girl'))]                          # the cold open: the tiny boat, the ship
WARD = [(S('girl'), S('trick'))]                       # Boston Children's: the ward
try: NET = WT('flood', 'Then')
except Exception: NET = S('flood') + 4
FLAT.append((S('trick'), NET))                         # the flat: the trick, the first hit, the flood
WARD.append((NET, S('raid')))                          # the hospital: the network goes down, the twist
FLAT.append((S('raid'), S('boat')))                    # Martin's flat: the search, the long wait
SEA += [(S('boat'), S('miami'))]                       # the escape and the rescue
PORT = [(S('miami'), S('court'))]                      # Miami: the port
FLAT.append((S('court'), S('end')))                    # the verdict on the TV news at the flat
try: E1, E2 = WT('end', 'Then'), WT('end', 'And')
except Exception: E1, E2 = S('end') + 4.5, S('end') + 6.3
WARD.append((S('end'), E1)); SEA += [(E1, E2)]; PORT.append((E2, D_))   # the ending: hospital, sea, port
SIL_A = LASTW('down')['e'] - 0.1                       # near-silence after "...six hundred thousand dollars."
try: SIL_B = WT('home', 'Two') - 0.1                   # until "Two months later" (under "And then the twist.")
except Exception: SIL_B = S('home') + 1.5
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6

@guard
def beds():
    for a, b in FLAT:   # the flat at night: fridge hum, distant city through the window
        place(fade(hum(b - a + 0.5, 50, 142), 0.5), a, 0.4 * 0.35); bedrec('street', '608157', a, b, 0.28, soft=8)
    for a, b in WARD:   # the ward: hospital air and mains, distant soft steps
        place(fade(hum(b - a + 0.5, 60, 233), 0.5), a, 0.4 * 0.22); bedrec('hospital', '557013', a, b, 0.4)
    for a, b in SEA:    # sea: waves, the hull creaking, far gulls
        bedrec('sea', '342878', a, b, 0.4); bedrec('creak', '862996', a, b, 0.25); bedrec('gulls', '717880', a, b, 0.12, soft=4)
    for a, b in PORT:    # Miami port: gulls, crowd chatter, a far ship engine
        bedrec('gulls', '381713', a, b, 0.35); bedrec('crowd', '160423', a, b, 0.35, soft=3); place(fade(engine(b - a + 0.5), 0.5), a, 0.4 * 0.35)
@guard
def whooshes():   # quiet, only on changes of place
    for at in [S('girl'), S('trick'), NET, S('raid'), S('boat'), S('miami'), S('court'), S('end'), E1, E2]:
        w = rec('whoosh', '848212') if rec('whoosh', '848212') is not None else rec('whoosh')
        if w is not None: place(w[:int(1.0 * SR)] * 0.5, at - 0.3, 0.15)

@guard
def s_hook():     # cold open: keys and a few router chirps under "attacked"; waves and a splash of the tiny boat
    typing(0.15, WT('hook', 'attacked') + 0.4, 3, 5, 0.2)
    swarm(WT('hook', 'attacked'), WT('hook', 'save'), 5, 14, 0.22)
    gl = rec('gulls', '166710')
    if gl is not None: place(fade(gl[:int(2.5 * SR)], 0.2), WT('hook', 'Disney'), 0.2)
@guard
def s_girl():     # the ward: a PA chime, footsteps passing
    place(pa_chime(), WT('girl', 'hospital') + 0.3, 0.25)
    st = rec('footsteps_hard', '813622')
    if st is not None: place(fade(st[:int(3.0 * SR)], 0.3), WT('girl', 'doctors'), 0.18)
@guard
def s_trick():    # THE TRICK: a few keys; ONE chirp per router as he takes them over, more on "every single one", a burst
    typing(WT('trick', 'reads'), WT('trick', 'fight'), 3, 4, 0.22)
    t = WT('trick', 'routers')
    for k in range(4): place(chirp(RF[k], True), t - 0.6 + k * 0.32, 0.35)
    typing(WT('trick', 'tells'), WT('trick', 'website') + 0.2, 4, 6, 0.24); key(WT('trick', 'website') + 0.25, 0.5, enter=True)
    swarm(WT('trick', 'every'), WT('trick', 'again', 1), 3, 6, 0.25)
    swarm(WT('trick', 'again', 1), WT('trick', 'all'), 6, 12, 0.27)
    swarm(WT('trick', 'all'), LASTW('trick')['e'] + 0.2, 16, 22, 0.3)
@guard
def s_first():    # the youth centre: a swarm, a power-down on "offline"; then the army turns: a bigger swarm
    o = WT('first', 'offline'); typing(S('first') + 0.2, WT('first', 'hits') + 0.3, 4, 6, 0.24)
    swarm(WT('first', 'hits'), o, 8, 18, 0.28); place(power_down(), o + 0.1, 0.35)
    swarm(WT('first', 'turns'), LASTW('first')['e'] + 0.3, 10, 24, 0.3, spread=1)
@guard
def s_flood():    # forty thousand: the SWARM, doorbells ringing nonstop, then a HARD CUT and power-down on "down"
    d = WT('flood', 'down')
    swarm(S('flood'), d, 24, 48, 0.32, spread=2)
    r = WT('flood', 'ringing'); t = WT('flood', 'Imagine'); i = 0
    while t < WT('flood', 'buckles'):
        place(ring_bell(), t, 0.12 + 0.06 * min(1, (t - r) / 2) if t > r else 0.1); t += max(0.12, 0.45 - 0.04 * i); i += 1
    place(power_down(), d + 0.02, 0.6)
    thud = rec('impact', '662271')
    if thud is not None: place(thud, d, 0.35)
@guard
def s_down():     # the damage: phones dead, a lone fallback chirp nobody answers, footsteps hurrying
    st = rec('footsteps_hard', '369838')
    if st is not None: place(fade(st[:int(2.5 * SR)], 0.2), WT('down', 'doctors'), 0.28)
    for k in range(2): place(chirp(1568.0, False), WT('down', 'internet') + k * 0.9, 0.18)
    cash = rec('cash', '453763')
    if cash is not None: place(fade(cash[:int(1.0 * SR)], 0.05), WT('down', 'dollars') - 0.1, 0.25)
@guard
def s_home():     # the twist: a PA chime, then birds outside as she goes home
    place(pa_chime(), WT('home', 'judge'), 0.2)
    bedrec('birds', '809243', WT('home', 'home'), S('raid'), 0.3, soft=3)
@guard
def s_raid():     # the search: car doors, knocks, police radio, boots, computers carried out; then a clock ticking
    s = WT('raid', 'search'); thud = rec('impact', '662271')
    for at in [S('raid') + 0.3, S('raid') + 0.65]: place(thud, at, 0.4)
    for k in range(3): place(knock(), s - 0.5 + k * 0.2, 0.6)
    radio = rec('radio', '454659')
    if radio is not None: place(fade(radio[int(1.4 * SR):int(4.0 * SR)], 0.1), WT('raid', 'agents'), 0.25)
    st = rec('footsteps_hard', '369838')
    if st is not None: place(fade(st[:int(2.2 * SR)], 0.2), WT('raid', 'home'), 0.3)
    place(power_down(), WT('raid', 'computers'), 0.3); place(thud, WT('raid', 'computers') + 0.5, 0.3)
    bedrec('clock', '42139', WT('raid', 'waits'), S('boat'), 0.5)
@guard
def s_boat():     # the escape: an outboard (tone-built putter), splashes, the boat in trouble (a sputter)
    a, tr = WT('boat', 'boat'), WT('boat', 'trouble')
    out = engine(max(0.5, tr - a + 0.6), 42.0) * (1 + 0.5 * np.sin(2 * np.pi * 9 * np.arange(int(max(0.5, tr - a + 0.6) * SR)) / SR))
    place(fade(out, 0.3), a, 0.25)
    for k in range(3): place(fade(engine(0.25, 42.0), 0.05), tr + 0.15 + k * 0.4, 0.3 - 0.07 * k)   # the sputter, dying
    sp = rec('splash', '390391')
    if sp is not None: place(fade(sp[:int(1.5 * SR)], 0.1), tr + 1.3, 0.3)
@guard
def s_ship():     # the giant ship: its engine under, deck crowd and cheer far off, a phone call to the FBI (a radio crackle)
    a, b = WT('ship', 'giant'), S('miami')
    place(fade(engine(b - a + 0.5), 0.6), a, 0.4 * 0.45)
    bedrec('crowd', '160423', WT('ship', 'Disney') - 0.3, b, 0.25, soft=4)
    ch = rec('cheer', '400589')
    if ch is not None: place(fade(ch[:int(2.0 * SR)], 0.3), WT('ship', 'Disney'), 0.15)
    radio = rec('radio', '454659')
    if radio is not None: place(fade(radio[int(9.0 * SR):int(11.0 * SR)], 0.1), WT('ship', 'Bahamas'), 0.22)
@guard
def s_miami():    # the dock: gangway footsteps, handcuffs on "waiting"
    st = rec('footsteps_hard', '521590')
    if st is not None: place(fade(st[:int(2.0 * SR)], 0.2), WT('miami', 'docks'), 0.25)
    cu = rec('cuffs', '820259')
    if cu is not None: place(fade(cu[:int(1.2 * SR)], 0.05), WT('miami', 'waiting') + 0.3, 0.45)
@guard
def s_court():    # the gavel on "guilty" and twice on "ten years"
    place(gavel(), WT('court', 'guilty'), 0.55)
    t = WT('court', 'ten'); place(gavel(), t - 0.35, 0.5); place(gavel(), t + 0.05, 0.6)
    cu = rec('cuffs', '820259')
    if cu is not None: place(fade(cu[:int(1.2 * SR)], 0.05), WT('court', 'prison'), 0.3)
@guard
def s_end():      # the motifs return: router chirps on "hacked", waves, gulls; the horn on "FBI" is in motif.wav
    swarm(WT('end', 'hacked'), WT('end', 'hospital') + 0.3, 5, 12, 0.2)
    gl = rec('gulls', '166710')
    if gl is not None: place(fade(gl[:int(2.0 * SR)], 0.2), WT('end', 'Disney'), 0.15)
    place(chirp(2349.3, False), WT('end', 'FBI') + 0.9, 0.15)

# ---------------- level and mix ----------------
# near-silence before the turn: everything but a whisper of the hum falls away
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = 0.12; gate[max(0, a_ - k):a_] = np.linspace(1, 0.12, a_ - max(0, a_ - k)); gate[b_:min(N, b_ + k)] = np.linspace(0.12, 1, min(N, b_ + k) - b_)
mgate = np.clip((gate - 0.12) / 0.88, 0, 1)          # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the monitor and horn ride above the score (story sounds)
music = (pad(m) * MUSIC * duck + pad(mb) * BOX * duck_box) * mgate
sfx = 0.24 * np.tanh(fx[:N] * FX_GAIN * 0.15 / 0.24) * gate
mix = pad(voice) + music + sfx
def limiter(x, ceil_db, look=0.002, rel=0.012):
    """look-ahead peak limiter (1 ms blocks): trims narration peaks so audio.sh's linear loudnorm reaches -14 LUFS
    without falling back to dynamic mode (which pumps the beds and pulls the voice down into them)"""
    h = SR // 1000; nb = len(x) // h + 1; a = np.pad(np.abs(x), (0, nb * h - len(x))).reshape(nb, h).max(1)
    k = int(look * 1000); env = np.max([np.roll(a, -i) for i in range(-k, k + 1)], 0)
    gt = np.minimum(1, 10 ** (ceil_db / 20) / (env + 1e-9)); g = np.empty(nb); c = 1.0; r = 1 - np.exp(-1 / (rel * 1000))
    for i in range(nb): c = min(gt[i], c + (1 - c) * r); g[i] = c
    return x * np.interp(np.arange(len(x)) / h, np.arange(nb), g)
def lufs(x):
    import subprocess, tempfile
    p = tempfile.mktemp(suffix='.wav'); sf.write(p, x.astype(np.float32), SR)
    s = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; os.remove(p)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', s)[-1])
pk = 20 * np.log10(np.abs(mix).max() + 1e-12); L = lufs(mix)
if pk - L > 11.5: mix = limiter(mix, L + 11.5)   # peak-to-loudness 11.5 dB: -14 LUFS then peaks at -2.5 dBFS
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.music.wav', (music * g).astype(np.float32), SR)
sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR)
print('audio', round(N / SR, 2), 's; PLR', round(pk - L, 1), '->', round(20 * np.log10(np.abs(mix).max()) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's;', len(KEYS), 'keystrokes')
