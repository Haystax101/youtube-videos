"""Voice + score + sound design for dark story 011, He Stole Billions From The Dark Web. Then He Called The Police.
(Jimmy Zhong, Silk Road.) Built from 010's mixep.py (same contract, timing helpers, levels and limiter).
Signature motifs (sluth-formula "sound is the story"):
  1. WITHDRAW CLICK + COIN: a tone-built mouse click here, the coin "payout" in score.py's motif.wav at the same words.
     ONE click on "clicking" in the cold open, then CLICK-CLICK on "twice"; in the trick one click per "clicks"/"again",
     a double on "twice", keystrokes for the nine fake accounts, then a machine-gun burst (4 -> 16 clicks/s) from "fires
     off" to the end of the trick that stops dead on "stops"; it returns on "robbed" at the end and as ONE final click
     (and one coin) on the last word "police".
  2. POPCORN POPS (tone-built): one lone pop after "nobody knows it was him", two on "hiding places" at the visit, then
     the payoff: a full popping burst and the tin lid clink on "popcorn tin" in the raid.
  3. POLICE SIREN + RADIO (recordings): a far whoop on "police" in the cold open; at the turn the phone (tone-built
     dial tone, nine-one-one, ringback) on "calls the police" and a siren whoop after it; radio chatter when the
     officers come round; the yelp siren, radio and a door bang on "warrant" in the raid.
  Plus: a tone-built door creak and glass break for the burglary, footsteps, a knock at the visit, car doors, a closet
  creak, the safe and the concrete (metal recordings), camera shutters at the announcement, a tone-built Lamborghini
  rev, a gavel on "one year" and "one day", cuffs on "prison".
Place beds: the lake house at night (crickets, lake water, frogs (tone-built), fridge hum), the house by day (birds, a
soft breeze, lake water), the basement (boiler hum, tone-built drips), the press room (office room tone, murmur), the
courtroom (room hum, soft murmurs). Near-silence from the end of "...fancy hotels." to "someone breaks in": "Then, one
night in twenty nineteen," is spoken over almost nothing.
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice.
Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never filtered noise.
Everything keyed to beat ids and words with fallbacks, so a new (Chatterbox) timeline never breaks it.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""
import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=11); rng = np.random.default_rng(11)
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
def tone_env(L, att=0.003, dec=0.1):
    t = np.arange(L) / SR; return t, np.minimum(1, t / att) * np.exp(-t / dec)
def glide(f0, f1, dur):
    L = int(dur * SR); t = np.arange(L) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    e = np.minimum(1, t / 0.01) * np.clip((dur - t) / (dur * 0.35), 0, 1)
    return (np.sin(ph) + 0.2 * np.sin(2 * ph)) * e
def modes(spec, dur, att=0.0006):
    """a struck object: damped sine modes [(freq, amp, decay)], random phases"""
    L = int(dur * SR); t = np.arange(L) / SR; y = np.zeros(L)
    for f, a, d in spec: y += a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / d)
    y *= np.minimum(1, t / att); return y / (np.abs(y).max() + 1e-9)
def click():
    """WITHDRAW: a mouse button, a plastic tick (high damped modes) on a tiny low thock, and its release a beat later"""
    j = rng.uniform(0.97, 1.03)
    down = modes([(2650 * j, 1.0, 0.0025), (4100 * j, 0.6, 0.0016), (5900 * j, 0.25, 0.001), (210, 0.5, 0.012), (930 * j, 0.4, 0.004)], 0.06)
    up = modes([(3100 * j, 1.0, 0.002), (4700 * j, 0.5, 0.0012), (240, 0.3, 0.008)], 0.04)
    y = np.zeros(int(0.12 * SR)); y[:len(down)] += down; s = int(0.055 * SR); y[s:s + len(up)] += 0.45 * up; return y * 0.9
def clicks(a, b, r0, r1, g=0.4):
    """the machine-gun: clicks whose rate climbs r0 -> r1 per second, a human jitter, ends dead at b"""
    t = a
    while t < b:
        x = (t - a) / max(0.1, b - a); r = r0 + (r1 - r0) * x
        place(click(), t, g * (0.8 + 0.3 * x) * rng.uniform(0.85, 1.05)); t += rng.uniform(0.8, 1.2) / max(0.5, r)
def pop(big=1.0):
    """a popcorn kernel bursting: a short 'pock' whose pitch drops fast (a tiny resonant cavity) plus a hard tick"""
    L = int(0.07 * SR); t = np.arange(L) / SR; f0 = rng.uniform(520, 900) * big
    f = f0 * (1 + 1.4 * np.exp(-t / 0.004)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.014) + 0.5 * np.sin(2 * np.pi * rng.uniform(2200, 3400) * t) * np.exp(-t / 0.0025)
    return y * np.minimum(1, t / 0.0004)
def popping(a, b, r0, r1, g=0.35):
    """a pan of popcorn: pops whose rate rises r0 -> r1 then thins out at the end"""
    t = a
    while t < b:
        x = (t - a) / max(0.1, b - a); r = r0 + (r1 - r0) * np.sin(np.pi * min(1, x * 1.2))
        place(pop(rng.uniform(0.85, 1.2)), t, g * rng.uniform(0.5, 1.0)); t += rng.uniform(0.4, 1.6) / max(0.5, r)
def tin_lid():
    """the popcorn tin's lid: a thin steel can rim, bright inharmonic ring and a scrape-free twist-off clank"""
    return modes([(1180, 1.0, 0.22), (2870, 0.7, 0.14), (4420, 0.4, 0.08), (640, 0.5, 0.1), (6100, 0.2, 0.03)], 0.9)
def glass():
    """a window pane breaking (tone-built): a crack, then 40 shards ringing at random bright pitches, falling"""
    L = int(1.6 * SR); y = np.zeros(L)
    crack = modes([(180, 1.0, 0.03), (900, 0.7, 0.01), (2300, 0.8, 0.006), (3900, 0.5, 0.004)], 0.15); y[:len(crack)] += crack
    for k in range(40):
        t0 = int((0.01 + rng.exponential(0.18)) * SR)
        if t0 >= L - SR // 10: continue
        f = rng.uniform(2000, 5200); sh = modes([(f, 1.0, rng.uniform(0.02, 0.08)), (f * 1.71, 0.4, 0.02)], 0.18)
        e = min(L, t0 + len(sh)); y[t0:e] += sh[:e - t0] * rng.uniform(0.15, 0.5) * np.exp(-t0 / SR / 0.5)
    return y / (np.abs(y).max() + 1e-9)
def creak(dur=1.3):
    """a door hinge creaking open (tone-built stick-slip): a buzzy tone whose pitch wanders 55 -> 150 -> 80 Hz, its
    harmonics shaped by two wooden-door resonances; harmonic, so never noise"""
    L = int(dur * SR); t = np.arange(L) / SR; x = t / dur
    f0 = (55 + 95 * np.sin(np.pi * np.minimum(1, x * 1.3)) ** 1.5) * (1 + 0.04 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f0) / SR
    y = np.zeros(L)
    for k in range(1, 40):
        fk = f0 * k; a = (np.exp(-((fk - 850) / 300) ** 2) + 0.7 * np.exp(-((fk - 1700) / 450) ** 2) + 0.15 / k) * (fk < 4000)
        y += a * np.sin(k * ph)
    y *= (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 3.1 * t))) * np.minimum(1, t / 0.05) * np.clip((dur - t) / 0.2, 0, 1)
    return y / (np.abs(y).max() + 1e-9)
def dtmf(lo, hi, dur=0.16):
    L = int(dur * SR); t = np.arange(L) / SR; e = np.minimum(1, t / 0.005) * np.clip((dur - t) / 0.005, 0, 1)
    return (np.sin(2 * np.pi * lo * t) + np.sin(2 * np.pi * hi * t)) * 0.4 * e
def ringback(rings=2):
    """a US phone ringing at the other end: 440 + 480 Hz, two seconds on, a gap, through a small earpiece"""
    out = np.zeros(int((rings * 3.0) * SR))
    for r in range(rings):
        L = int(1.6 * SR); t = np.arange(L) / SR; e = np.minimum(1, t / 0.01) * np.clip((1.6 - t) / 0.01, 0, 1)
        s = int(r * 2.6 * SR); out[s:s + L] += (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * 0.4 * e
    return out
def hum(seconds, base=60.0, fan=None, wob=0.004):
    """mains hum + an optional fan/compressor tone with slow wander (pure tones): the fridge, a boiler, a room"""
    L = int(seconds * SR); t = np.arange(L) / SR; y = 0.5 * np.sin(2 * np.pi * base * 2 * t) + 0.2 * np.sin(2 * np.pi * base * 4 * t)
    if fan:
        w = 1 + wob * np.sin(2 * np.pi * 0.11 * t) + wob / 2 * np.sin(2 * np.pi * 0.37 * t); ph = 2 * np.pi * fan * np.cumsum(w) / SR
        y += 0.3 * np.sin(ph) * (1 + 0.1 * np.sin(2 * np.pi * 0.9 * t)) + 0.08 * np.sin(2 * ph)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def frog():
    """a distant bullfrog 'rrrum': a low tone pulsed 22 times a second"""
    L = int(rng.uniform(0.35, 0.6) * SR); t = np.arange(L) / SR; f = rng.uniform(110, 150)
    y = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) + 0.2 * np.sin(2 * np.pi * 3 * f * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * t)) ** 2
    return y * np.minimum(1, t / 0.04) * np.clip((t[-1] - t) / 0.08, 0, 1) * 0.5
def drip():
    """a basement drip: a water drop 'plink' whose pitch rises (a bubble resonance)"""
    L = int(0.12 * SR); t = np.arange(L) / SR; f = rng.uniform(900, 1400) * (1 + 0.8 * t / 0.12); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.minimum(1, t / 0.001) * np.exp(-t / 0.03)
def every(fn, a, b, gap, g):   # a sound at irregular intervals (mean gap) from a to b
    t = a + rng.uniform(0.2, gap)
    while t < b - 0.3: place(fn(), t, g * rng.uniform(0.6, 1.0)); t += rng.uniform(0.5, 1.5) * gap
def rev(dur=2.6):
    """a Lamborghini V10 blipped and revved (tone-built): odd-heavy harmonics of the firing rate, rpm up then down"""
    L = int(dur * SR); t = np.arange(L) / SR; x = t / dur
    rpm = 1000 + 6500 * np.clip(np.sin(np.pi * np.minimum(1, x * 1.6)) ** 0.7, 0, 1) * (x < 0.62) + 1800 * (x >= 0.62) * np.exp(-(x - 0.62) * 6)
    f = rpm / 60 * 5; ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(L)
    for k, a in [(0.5, 0.6), (1, 1.0), (1.5, 0.35), (2, 0.5), (3, 0.3), (4, 0.15), (5, 0.08)]: y += a * np.sin(k * ph)
    y *= 1 + 0.25 * np.sin(ph * 0.1)   # the throb of uneven firing
    return y * np.minimum(1, t / 0.05) * np.clip((dur - t) / 0.4, 0, 1) / 2.5
def knock():
    """a knuckle on a wooden door: damped body modes with a fast attack (tone-built)"""
    return modes([(118, 1.0, 0.05), (233, 0.7, 0.035), (410, 0.45, 0.02), (780, 0.25, 0.01)], 0.25, 0.0008)
def bang():
    """a fist / ram on the front door: a heavy door-panel thump"""
    return modes([(70, 1.0, 0.12), (140, 0.8, 0.07), (300, 0.5, 0.03), (620, 0.3, 0.012)], 0.5, 0.001)
def gavel():
    """a gavel on its block: a hard hardwood crack (high damped modes) over a deeper bench thump"""
    return modes([(95, 0.9, 0.09), (190, 0.6, 0.05), (640, 0.7, 0.018), (1180, 0.6, 0.010), (2050, 0.45, 0.006), (3300, 0.25, 0.004)], 0.5, 0.0005)
def slice_(folder, name, a, b, f=0.05):
    x = rec(folder, name); return None if x is None else fade(x[int(a * SR):int(b * SR)].copy(), f)

# ---------------- scene plan ----------------
S, E_ = BS, BE
try: BASE = WT('raid', 'Under') - 0.3
except Exception: BASE = S('total') - 3
NIGHT = [(0.0, S('rich')), (S('turn'), S('slip')), (S('end'), D_)]   # the house at night: the trick, the burglary, the end
DAY = [(S('rich'), S('turn')), (S('slip'), BASE)]                    # the lake house by day: rich, the slip, the visit, the raid
BASEMENT = [(BASE, S('total'))]                                      # under the basement floor
PRESS = [(S('total'), S('court'))]                                   # the announcement
COURT = [(S('court'), S('end'))]
SIL_A = LASTW('rich')['e'] - 0.1                       # near-silence after "...fancy hotels."
try: SIL_B = WT('turn', 'someone') - 0.1               # until "someone breaks into his house"
except Exception: SIL_B = S('turn') + 2.0
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6

@guard
def beds():
    for a, b in NIGHT:   # the lake house at night: crickets, the lake lapping, a far frog, the fridge
        place(fade(hum(b - a + 0.5, 60, 118), 0.5), a, 0.4 * 0.3); bedrec('crickets', '535765', a, b, 0.32)
        bedrec('water', '705058', a, b, 0.14, soft=6); every(frog, a, b, 4.0, 0.06)
    for a, b in DAY:     # the lake house by day: birds, a soft breeze in the pines, lake water
        bedrec('birds', '809243', a, b, 0.32, soft=3); bedrec('wind', '877970', a, b, 0.12, soft=8)
        bedrec('water', '705058', a, b, 0.1, soft=6); place(fade(hum(b - a + 0.5, 60, 118), 0.5), a, 0.4 * 0.12)
    for a, b in BASEMENT:   # the basement: boiler hum, drips
        place(fade(hum(b - a + 0.5, 60, 74, 0.008), 0.4), a, 0.4 * 0.5); every(drip, a, b, 1.1, 0.12)
    for a, b in PRESS:   # the press room: office room tone, a murmur
        bedrec('office', '750799', a, b, 0.3); bedrec('crowd', '160423', a, b, 0.25, soft=4)
    for a, b in COURT:   # the courtroom: room hum, soft murmurs
        place(fade(hum(b - a + 0.5, 60, 180), 0.5), a, 0.4 * 0.2); bedrec('crowd', '160423', a, b, 0.2, soft=6)
@guard
def whooshes():   # quiet, only on changes of place or time
    for at in [S('rich'), S('turn'), S('slip'), BASE, S('total'), S('court'), S('end')]:
        w = rec('whoosh', '848212') if rec('whoosh', '848212') is not None else rec('whoosh')
        if w is not None: place(w[:int(1.0 * SR)] * 0.5, at - 0.3, 0.13)

@guard
def s_hook():     # cold open: ONE click on "clicking", CLICK-CLICK on "twice", a far siren whoop on "police"
    place(click(), WT('hook', 'clicking') - 0.02, 0.45)
    tw = WT('hook', 'twice'); place(click(), tw - 0.02, 0.45); place(click(), tw + 0.14, 0.5)
    w = rec('siren', '70938')
    if w is not None: place(fade(far(w, 4)[:int(2.6 * SR)], 0.2), WE('hook', 'police') + 0.05, 0.12)
@guard
def s_who():      # the dark-web market: a few keystrokes and a click as he logs in
    typing(WT('who', 'account'), WT('who', 'Silk') + 0.2, 3, 5, 0.18); place(click(), WT('who', 'Silk') + 0.25, 0.3)
@guard
def s_trick():    # THE TRICK: click, click; click-click "twice"; typing the nine fake accounts; then the machine-gun
    place(click(), WT('trick', 'asks') + 0.1, 0.35); place(click(), WT('trick', 'clicks') - 0.02, 0.42)
    place(click(), WT('trick', 'again') - 0.02, 0.45)
    tw = WT('trick', 'twice'); place(click(), tw - 0.02, 0.45); place(click(), tw + 0.14, 0.5)
    typing(WT('trick', 'opens'), WT('trick', 'fires') - 0.1, 5, 8, 0.24); key(WT('trick', 'accounts') + 0.3, 0.45, enter=True)
    f = WT('trick', 'fires'); clicks(f, LASTW('trick')['e'] + 0.25, 4, 16, 0.4)
@guard
def s_score():    # it stops on "stops" (one last click); a lone popcorn pop after "nobody knows it was him"
    place(click(), WT('score', 'stops') - 0.05, 0.5)
    c = slice_('cash', '455397', 0.0, 1.6)
    if c is not None: place(c, WT('score', 'fifty'), 0.18)
    place(pop(), WE('score', 'him') + 0.35, 0.3)
@guard
def s_rich():     # the clock while he waits; the Lamborghini revs; a glass clink at the hotel
    bedrec('clock', '42139', S('rich'), WT('rich', 'explodes'), 0.35)
    place(rev(), WT('rich', 'Lamborghini') - 0.1, 0.5)
    place(modes([(2637, 1, 0.4), (3520, 0.6, 0.3), (5274, 0.3, 0.12)], 1.0), WT('rich', 'hotels') + 0.1, 0.12)
@guard
def s_turn():     # the burglary: a creak, glass on "breaks", footsteps; the phone: dial tone, 9-1-1, ringing; a siren after
    place(creak(1.3), WT('turn', 'someone') - 0.2, 0.25)
    place(glass(), WT('turn', 'breaks') + 0.1, 0.45)
    st = rec('footsteps_hard', '813622')
    if st is not None: place(fade(st[:int(2.0 * SR)], 0.2), WT('turn', 'steals'), 0.18)
    c = WT('turn', 'calls'); place(fade(dtmf(350, 440, 0.5), 0.02), c - 0.75, 0.12)
    for k, (lo, hi) in enumerate([(852, 1477), (697, 1209), (697, 1209)]): place(dtmf(lo, hi, 0.12), c - 0.2 + k * 0.17, 0.16)
    p = WT('turn', 'police'); place(ringback(1), WE('turn', 'police') + 0.05, 0.13)
    w = rec('siren', '70938')
    if w is not None: place(fade(w[:int(2.8 * SR)], 0.2), WE('turn', 'police') + 1.4, 0.2)
@guard
def s_slip():     # officers: a car door, radio chatter; a key press on the exchange account; the bad coin is in motif.wav
    thud = rec('impact', '662271')
    o = WT('slip', 'Officers'); place(thud, o - 0.4, 0.3)
    r = slice_('radio', '454659', 1.4, 4.0, 0.1)
    if r is not None: place(r, o + 0.3, 0.2)
    key(WT('slip', 'exchange'), 0.35, enter=True)
    typing(WT('slip', 'Federal'), LASTW('slip')['e'] + 0.2, 4, 7, 0.18)
@guard
def s_visit():    # knock knock; careful footsteps; two popcorn pops on "hiding places"
    v = WT('visit', 'visit')
    for k in range(3): place(knock(), v - 0.4 + k * 0.2, 0.5)
    st = rec('footsteps_hard', '813622')
    if st is not None: place(fade(st[:int(3.0 * SR)], 0.3), WT('visit', 'saying'), 0.2)
    h = WT('visit', 'hiding'); place(pop(), h + 0.15, 0.3); place(pop(1.1), h + 0.5, 0.32)
@guard
def s_raid():     # the raid: car doors, siren and radio, a bang on the door; the closet; the POPCORN TIN; the basement safe
    a, w = S('raid'), WT('raid', 'warrant'); thud = rec('impact', '662271')
    for at in [a + 0.3, a + 0.6]: place(thud, at, 0.35)
    y = rec('siren', '402083')
    if y is not None: place(fade(y[:int(3.5 * SR)], 0.3), w - 1.2, 0.18)
    r = slice_('radio', '454659', 9.0, 11.0, 0.1)
    if r is not None: place(r, w + 0.2, 0.2)
    for k in range(2): place(bang(), w + 0.1 + k * 0.3, 0.55)
    place(creak(0.8), WT('raid', 'closet') - 0.1, 0.2)   # the closet door (tone-built)
    pc = WT('raid', 'popcorn'); place(tin_lid(), pc - 0.15, 0.4); popping(pc, WE('raid', 'tin') + 1.0, 6, 22, 0.35)
    st = rec('footsteps_hard', '369838')
    if st is not None: place(fade(st[:int(2.2 * SR)], 0.2), WT('raid', 'Under') - 0.6, 0.28)
    m = rec('metal', '508281')
    if m is not None: place(fade(m[:int(2.0 * SR)], 0.05), WT('raid', 'safe'), 0.3)
    m2 = rec('metal', '453333')
    if m2 is not None: place(fade(m2, 0.02), WT('raid', 'concrete'), 0.3)
@guard
def s_total():    # the announcement: camera shutters
    sh = rec('camera', '478191')
    if sh is not None:
        t = WT('total', 'announced') - 0.3
        for k in range(9): place(sh, t + k * rng.uniform(0.15, 0.4), 0.22 * rng.uniform(0.6, 1.0)); t += 0.2
@guard
def s_court():    # the gavel on "one year" and "one day"; cuffs on "prison"
    place(gavel(), WT('court', 'guilty'), 0.45)
    place(gavel(), WT('court', 'year'), 0.6); place(gavel(), WT('court', 'day'), 0.6)
    cu = rec('cuffs', '820259')
    if cu is not None: place(fade(cu[:int(1.2 * SR)], 0.05), WT('court', 'prison'), 0.3)
@guard
def s_end():      # the motifs return: click-click on "robbed"; a far siren on "robbed him"; ONE final click on "police"
    r = WT('end', 'robbed'); place(click(), r - 0.02, 0.4); place(click(), r + 0.14, 0.45)
    w = rec('siren', '70938')
    if w is not None: place(fade(far(w, 4)[:int(2.4 * SR)], 0.2), WT('end', 'robbed', 2), 0.1)
    place(click(), WT('end', 'police', -1) - 0.02, 0.55)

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
