"""Voice + score + sound design for dark story 017, The Exam Bomb Hoax (16 Dec 2013: Eldo Kim used Tor and a throwaway
email to send a bomb threat about four Harvard buildings to skip his nine o'clock final in Emerson Hall; the fire alarm,
the evacuation into the snowy cold, bomb squads and sniffer dogs, nothing found; the turn: Tor hid who he was, not that
he used Tor, and the first hop was Harvard's own wifi; the network log listed who used Tor that morning; one name had an
exam in an evacuated building; the FBI at his door, a confession, a deal). Built from 016's mixep.py (same contract,
timing helpers, levels, hiss-safe recording filter, keystroke guards and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating; score.py's motif.wav carries the LOG PING (inbox
pings on "sent", map pins on the four buildings, the first hop on "wifi", one ping per log row, the BIG ping on "name",
the pings again on "pointed straight at him"); here:
  1. THE LAPTOP: woody keystrokes (sliced from typing/450282, only the dull tonal ones) and the tone-built SEND whoosh
     (a rising swoosh-glide with a confirmation chirp). hook: a faint send on "exam"; trick: a trackpad click on
     "opened Tor", typing under "throwaway email" and "typed a warning", one heavy key per word of "Bombs in four
     buildings. Two are real. Guess which."; send: Enter + the SEND on "sent", the lid shut on "packed up"; logs: the
     analyst typing the Tor query on the wall with an Enter; payoff: soft keys on "hid behind a tool" and a faint send
     on "hide people".
  2. THE FIRE ALARM (tone-built clapper bell: inharmonic bell modes struck 17 times a second, plus a thin layer of the
     recorded electric bell alarm/717414): hook a faint far ring under the cold open; evac EMERSON'S ALARM from "alarm",
     through the wall on the map insert, outside again, fading by "including"; search it returns distant at the start
     and stops; payoff a quiet far echo under the final sting after "exam?".
  Plus: police radio chatter (radio/454659) on "Police" and "bomb squads", a far siren (siren/70938) after the
  evacuation starts, the sniffer dog's tag jingle (tone-built; no recorded bark in assets/sfx), the door knocks when the
  FBI arrive, gavels in court, footsteps on "walked" (footsteps_hard/369838).
Place beds (by shot): the DORM (radiator hum and ticks, a far corridor murmur, an occasional far door), the snowy QUAD
(wind/877970 soft, a far murmur; a crowd murmur and far sirens once the evacuation starts), the IT NETWORK ROOM (server
hum and fans, air-con, a far office), the COURT (room hum, soft murmur).
NEAR-SILENCE from the end of "...It was all fake." to "But": music silent, beds and effects at 12%, then a HARD hit on
"But" (a tone-built boom under the score's low hit, ungated).
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything keyed to beat ids and words with fallbacks, so a new timeline never breaks it.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=17); rng = np.random.default_rng(17)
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


# ---------------- 017's tone-built sounds ----------------
CUES = []   # (time, what) for the report
def cue(at, what):
    CUES.append((round(float(at), 2), what)); return at
def boom():
    """the turn's HARD hit: a deep body thump and a sub drop (pure tones)"""
    L = int(1.4 * SR); t = np.arange(L) / SR; f = 38 + 30 * np.exp(-t / 0.08)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45) * np.minimum(1, t / 0.003)
    return seq([(y, 0), (modes([(95, 1.0, 0.08), (180, 0.6, 0.05), (420, 0.3, 0.02)], 0.6, 0.001) * 0.6, 0)])
def knock():
    """a knuckle on a wooden door: damped body modes with a fast attack"""
    return modes([(118, 1.0, 0.05), (233, 0.7, 0.035), (410, 0.45, 0.02), (780, 0.25, 0.01)], 0.25, 0.0008)
def sendwhoosh(dur=0.5):
    """the email SEND: a swoosh glide (a tone rising fast with soft harmonics and a slight vibrato, swelling then gone)
    and a two-note confirmation chirp"""
    L = int(dur * SR); t = np.arange(L) / SR; x = t / dur; f = 260 + 1500 * x ** 1.8
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.01 * np.sin(2 * np.pi * 30 * t))) / SR
    y = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * np.sin(np.pi * x) ** 1.5 * 0.5
    L2 = int(0.12 * SR); u = np.arange(L2) / SR
    ch = lambda fq: np.sin(2 * np.pi * fq * u) * np.exp(-u / 0.04) * np.minimum(1, u / 0.002)
    return seq([(y, 0), (ch(1760) * 0.35, dur - 0.04), (ch(2349) * 0.3, dur + 0.05)])
def lidshut():
    """a laptop lid closing: a soft plastic clap with a low body"""
    return modes([(160, 1.0, 0.03), (420, 0.7, 0.015), (1100, 0.4, 0.008), (2300, 0.2, 0.004)], 0.2, 0.001)
def firebell(dur, rate=17.0, f0=960.0):
    """a FIRE ALARM BELL: a steel gong (inharmonic modes) struck by an electric clapper ~17 times a second; the ring
    builds and the clapper keeps it trembling; a short wind-down when it stops"""
    L = int(dur * SR); t = np.arange(L) / SR; y = np.zeros(L + SR)
    spec = [(f0, 1.0, 0.45), (f0 * 2.32, 0.5, 0.22), (f0 * 2.76, 0.4, 0.18), (f0 * 3.91, 0.18, 0.08), (f0 * 0.5, 0.15, 0.3)]
    tt = 0.0; phs = [rng.random() * 6 for _ in spec]
    while tt < dur:
        s = int(tt * SR)
        for (f, a, d), p in zip(spec, phs):
            n_ = min(int(d * 4 * SR), len(y) - s); u = np.arange(n_) / SR
            y[s:s + n_] += a * 0.22 * np.sin(2 * np.pi * f * (u + tt) + p) * np.exp(-u / d)   # phase-coherent, so the ring sustains
        y[s:s + int(0.004 * SR)] += 0.0   # (the clapper strike itself is the attack of each sum)
        tt += 1 / rate * rng.uniform(0.96, 1.04)
    y = y[:L + int(0.8 * SR)]; u = np.arange(len(y)) / SR
    y *= np.minimum(1, u / 0.01); return y / (np.abs(y).max() + 1e-9)
_BELL = {}
def alarm(a, b, g, dist=0, rec_mix=0.35):
    """the alarm ringing from a to b; dist softens it (through walls / across the quad)"""
    if b - a < 0.2: return
    if 'tone' not in _BELL: _BELL['tone'] = firebell(14.0)
    x = _BELL['tone'][:int((b - a + 0.8) * SR)].copy()
    r = rec('alarm', '717414')
    if r is not None and rec_mix:
        r = loop(r, b - a + 0.8); r = r / (np.abs(r).max() + 1e-9); x[:len(r)] += r[:len(x)] * rec_mix
    if dist: x = far(x, dist)
    x = x / (np.abs(x).max() + 1e-9); k = int(0.05 * SR); x[:k] *= np.linspace(0, 1, k)
    e = np.clip((b - a + 0.8 - np.arange(len(x)) / SR) / 0.8, 0, 1); place(x * e, a, g)   # the bell winds down after b
def radtick(g=1.0):
    """a radiator pipe tick: a small metallic ping"""
    j = rng.uniform(0.9, 1.1)
    return modes([(1750 * j, 1.0, 0.012), (3050 * j, 0.4, 0.006), (620 * j, 0.5, 0.02)], 0.08) * g
def jingle(at, n_=6, g=0.15):
    """a sniffer dog's collar tags jingling: small steel clinks (bell modes)"""
    t = at
    for k in range(n_):
        j = rng.uniform(0.94, 1.06)
        place(modes([(3150 * j, 1.0, 0.03), (4300 * j, 0.4, 0.015), (1950 * j, 0.5, 0.04)], 0.15), t, g * rng.uniform(0.6, 1.0)); t += rng.uniform(0.07, 0.2)
def gavel():
    """a gavel on its block: a hard hardwood crack over a deeper bench thump"""
    return modes([(95, 0.9, 0.09), (190, 0.6, 0.05), (640, 0.7, 0.018), (1180, 0.6, 0.010), (2050, 0.45, 0.006), (3300, 0.25, 0.004)], 0.5, 0.0005)
def fardoor(g=1.0):
    """a far corridor door swinging shut: a low wooden thud"""
    return far(modes([(70, 1.0, 0.1), (128, 0.7, 0.06), (240, 0.4, 0.03)], 0.5, 0.002), 4) * g

# ---------------- scene plan (by shot) ----------------
S, E_ = BS, BE
DORM, YARD, NET, COURTR = [], [], [], []
def _plan():
    cuts = [(0.0, YARD, 'calm'), (WT('hook', "It's"), DORM, ''), (WT('who', 'one'), YARD, 'calm'), (WT('who', 'One', 2), DORM, ''),
            (WT('who', 'Emerson'), YARD, 'calm'), (WT('who', 'And'), DORM, ''), (WT('send', 'campus'), NET, ''), (WT('send', 'Then'), DORM, ''),
            (WT('send', 'walked') + 0.4, YARD, 'calm'), (WT('evac', 'alarm'), YARD, 'evac'), (WT('evac', 'Science'), NET, ''), (WT('evac', 'Four'), YARD, 'evac'),
            (S('pivot'), NET, ''), (WT('pivot', "It's"), YARD, 'mask'), (S('logs'), NET, ''), (S('caught'), DORM, ''), (S('court'), COURTR, ''),
            (WT('court', 'four'), DORM, ''), (WT('court', 'seven'), YARD, 'calm'), (WT('court', 'public'), COURTR, ''), (S('payoff'), DORM, ''),
            (WT('payoff', 'And'), NET, ''), (D_, None, '')]
    for (a, where, kind), (b, _, _) in zip(cuts, cuts[1:]):
        if b > a: where.append((a, b, kind))
guard(_plan)
if not DORM: DORM.append((0.0, D_, ''))
SIL_A = WE('search', 'fake') + 0.05               # near-silence after "...It was all fake."
SIL_B = WT('pivot', 'But') - 0.01                 # until the hard hit on "But"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
fxh = np.zeros_like(fx)                           # a layer NOT gated by the near-silence (the hit)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)

@guard
def beds():
    for a, b, _ in DORM:    # dorm room: radiator hum and ticks, a far corridor murmur, the odd far door
        place(fade(hum(b - a + 0.3, 60, 88, wob=0.008), 0.25), a, 0.4 * 0.2)
        bedrec('crowd', '160423', a, b, 0.035, soft=10)
        t = a + rng.uniform(0.4, 1.5)
        while t < b - 0.2: place(radtick(), t, 0.4 * 0.12); t += rng.uniform(1.2, 3.2)
        if b - a > 4: place(fardoor(), a + rng.uniform(1.5, b - a - 1.0), 0.4 * 0.2)
    for a, b, kind in YARD: # the snowy quad: wind, a far murmur; busy once the evacuation starts
        bedrec('wind', '877970', a, b, 0.16 if kind != 'evac' else 0.12, soft=8)
        busy = {'calm': 0.05, 'evac': 0.22, 'mask': 0.14}.get(kind, 0.05)
        bedrec('crowd', '160423', a, b, busy, soft=4 if kind == 'evac' else 8)
        if kind == 'evac' and b - a > 2:
            sr = rec('siren', '70938')
            if sr is not None: place(far(fade(sr, 0.4), 5), a + 0.6, 0.4 * 0.3)
    for a, b, _ in NET:     # the IT network room: server hum and fans, air-con, a far office
        place(fade(hum(b - a + 0.3, 60, 210, wob=0.006), 0.25), a, 0.4 * 0.24)
        place(fade(hum(b - a + 0.3, 60, 132, wob=0.01), 0.25), a, 0.4 * 0.1)
        bedrec('office', '262904', a, b, 0.09, soft=8)
    for a, b, _ in COURTR:  # the courtroom: room hum, a soft murmur
        place(fade(hum(b - a + 0.3, 60, 180), 0.3), a, 0.4 * 0.2); bedrec('crowd', '160423', a, b, 0.14, soft=6)
@guard
def whooshes():   # quiet, only on changes of place or time
    w = rec('whoosh', '848212')
    if w is not None:
        for at in [S('trick'), WT('send', 'walked') + 0.4, S('caught'), S('court'), S('payoff')]: place(w[:int(1.0 * SR)] * 0.5, at - 0.3, 0.1)

@guard
def s_hook():     # the cold open on the quad: a faint far fire bell; a faint SEND on "exam"
    alarm(cue(0.1, 'hook: faint far fire bell under the cold open'), WT('hook', "It's") - 0.2, 0.05, dist=8)
    place(sendwhoosh(0.4), cue(WT('hook', 'exam') - 0.2, 'hook: faint SEND whoosh on "exam"'), 0.12)
@guard
def s_who():      # a far corridor door on "Meet"; a clock-ish desk tick on "nine o'clock" is the score's
    place(fardoor(), cue(WT('who', 'December'), 'who: far corridor door on "December"'), 0.18)
@guard
def s_trick():    # a trackpad click on "opened Tor"; typing; one heavy key per word of the threat
    place(click(), cue(WT('trick', 'opened'), 'trick: trackpad click on "opened Tor"'), 0.3)
    typing(cue(WT('trick', 'made'), 'trick: typing "made a throwaway email address"'), WE('trick', 'address'), 4, 6, 0.18)
    typing(cue(WT('trick', 'typed'), 'trick: fast typing "typed a warning"'), WE('trick', 'warning'), 7, 8, 0.19)
    for w in ['Bombs', 'four', 'buildings', 'Two', 'real', 'Guess', 'which']: key(WT('trick', w), 0.34)
    cue(WT('trick', 'Bombs'), 'trick: one heavy key per word "Bombs ... Guess which"')
@guard
def s_send():     # Enter + the SEND on "sent"; the lid shut on "packed up"; footsteps on "walked"
    se = cue(WT('send', 'sent'), 'send: Enter + SEND whoosh on "sent"'); key(se - 0.12, 0.4, enter=True); place(sendwhoosh(), se - 0.05, 0.42)
    place(lidshut(), cue(WT('send', 'packed') + 0.35, 'send: laptop lid shut on "packed up"'), 0.35)
    st = rec('footsteps_hard', '369838')
    if st is not None: place(fade(st[:int(1.6 * SR)], 0.2), cue(WT('send', 'walked'), 'send: footsteps on "walked"'), 0.2)
@guard
def s_evac():     # EMERSON'S FIRE ALARM from "alarm"; through the wall on the map; outside again; police radio on "Police"
    al = cue(WT('evac', 'alarm'), 'evac: FIRE ALARM bell from "alarm"'); sc = WT('evac', 'Science'); fo = WT('evac', 'Four'); inc = WT('evac', 'including')
    alarm(al - 0.05, sc, 0.27)                                            # inside the hall, loud (under the voice)
    alarm(sc, fo, 0.07, dist=6); cue(sc, 'evac: alarm muffled under the map insert')
    alarm(fo, inc + 0.4, 0.16, dist=3); cue(fo, 'evac: alarm across the quad, winding down by "including"')
    radio = rec('radio', '454659')
    if radio is not None: place(fade(radio[int(1.4 * SR):int(3.6 * SR)], 0.1), cue(WT('evac', 'Police'), 'evac: police radio on "Police"'), 0.2)
@guard
def s_search():   # the alarm distant again, then stopping; police radio on "bomb squads"; the dog's tags on "sniffer dogs"
    alarm(cue(S('search'), 'search: alarm returns distant, stops by "bomb"'), WT('search', 'bomb'), 0.08, dist=8)
    radio = rec('radio', '454659')
    if radio is not None: place(fade(radio[int(9.0 * SR):int(11.0 * SR)], 0.1), cue(WT('search', 'squads'), 'search: police radio on "squads"'), 0.12)
    jingle(cue(WT('search', 'dogs'), 'search: sniffer dog tag jingle on "dogs"'), 7, 0.1)
    sr = rec('siren', '70938')
    if sr is not None: place(far(fade(sr, 0.4), 7), cue(WT('search', 'hours'), 'search: far siren on "hours"'), 0.4 * 0.22)
@guard
def s_pivot():    # the HARD hit on "But" (ungated)
    bt = cue(WT('pivot', 'But'), 'pivot: HARD boom on "But" (end of the hush)'); placeh(boom(), bt - 0.01, 0.55)
    placeh(modes([(52, 1.0, 0.3), (110, 0.6, 0.15), (233, 0.35, 0.06), (611, 0.2, 0.02)], 1.2, 0.001), bt, 0.22)
@guard
def s_logs():     # the analyst types the Tor query on the wall, Enter; (the row pings are the score's motif)
    q0 = S('logs') + 0.5; q1 = WT('logs', 'who') - 0.9
    typing(cue(q0, 'logs: analyst types the Tor query on the wall'), q1, 6, 8, 0.15); key(cue(q1 + 0.1, 'logs: Enter, the list scrolls'), 0.3, enter=True)
@guard
def s_caught():   # three knocks as the FBI arrive
    a = S('caught')
    for k in range(3): place(knock(), a - 0.35 + k * 0.17, 0.55 - 0.05 * k)
    cue(a - 0.35, 'caught: three door knocks')
@guard
def s_court():    # a gavel on "deal", a softer one after "apology"
    place(gavel(), cue(WT('court', 'deal'), 'court: gavel on "deal"'), 0.32)
    place(gavel(), cue(WE('court', 'apology') + 0.05, 'court: soft gavel after "apology"'), 0.22)
@guard
def s_payoff():   # soft keys on "hid behind a tool"; a faint send on "hide people"; a quiet far alarm echo under the final sting
    typing(cue(WT('payoff', 'hid'), 'payoff: soft keys "hid behind a tool"'), WE('payoff', 'tool'), 5, 6, 0.12)
    place(sendwhoosh(0.4), cue(WT('payoff', 'hide') - 0.1, 'payoff: faint SEND on "hide people"'), 0.1)
    lw = LASTW('payoff'); at = cue(lw['e'] + 0.05, 'payoff: quiet far FIRE ALARM echo after "exam?"')
    alarm(at, at + 1.3, 0.07, dist=10)

# ---------------- level and mix ----------------
# near-silence before the turn: everything but a whisper of the hum falls away
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = 0.12; gate[max(0, a_ - k):a_] = np.linspace(1, 0.12, a_ - max(0, a_ - k)); ku = int(0.05 * SR); gate[b_ - ku:b_] = np.linspace(0.12, 1, ku)   # opens just before the hit so it lands at full force
mgate = np.clip((gate - 0.12) / 0.88, 0, 1)          # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the log-ping motif rides above the score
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
for t_, what in sorted(CUES): print(f'  {t_:7.2f}s  {what}')
