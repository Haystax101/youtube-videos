"""Voice + score + sound design for dark story 016, The Lottery Rig (Eddie Tipton, the lottery's own computer-security
boss, hid code in the draw computer so its random numbers were predictable on secret dates; a Hot Lotto ticket bought on
camera in a Des Moines convenience store won $16.5m; the Belize-trust claim was refused; the store video went online
and coworkers knew his voice; arrested; the same trick in four more states; 25 years). Built from 015's mixep.py (same
contract, timing helpers, levels, hiss-safe recording filter and 4x true-peak limiter).
Signature motifs (sluth-formula "sound is the story"), each escalating; score.py's motif.wav carries the LOTTERY ding
(one per number, five on "Every number matched" plus the hot ball, the jackpot chime shower, turning sour on "refused"
and "twenty five years"); here:
  1. THE CCTV CAMERA (tone-built): a small electronic record beep and a servo whirr with a stop click. room: the servo on
     "cameras" then one sparse blip a second to the end of the beat ("one second a minute"); store: the servo and a
     double beep on "camera filmed", a blip a second through "every second"; video: the tape clack on "tape" and a
     rewind (rising motor chirps) into a playback click on "online" (inside the near-silence, ungated); payoff: the
     servo on "camera" and the FINAL beep on "counter".
  2. THE TICKET PRINTER (tone-built thermal printer): a stepper chatter (pulsed tones) and a cutter snick: store, the
     full ticket on "bought a Hot Lotto ticket"; lawyer, a quieter echo on "ticket"; payoff, a faint one under "ticket?".
  3. THE LOTTERY BALLS: a plastic ball clack under each of the score's five dings on "Every number matched" and the hot
     ball on "ticket".
  Plus: keyboard typing on "secret lines" (keys sliced from typing/450282), the wall clock wound on "clock", the shop
  door chime and the till in the store, the claims-counter bell on "turned up" and "claim was refused", the handcuffs
  on "arrested", gavels on "judge" and "twenty five years", a door clunk on "arrested".
Place beds (by beat): lottery HQ (60 Hz air-con, office bed, far murmur, far keyboards, far phones and a far printer)
for hook/who/draw/problem/lawyer/refused/video/more; the glass DRAW ROOM (the HQ bed thinner, a server fan, the wall
clock) for trick/room; the convenience store (fridge hum, the door chime, faint tone-built Christmas muzak "Jingle
Bells" from a ceiling speaker) for store and payoff; the courtroom (room hum, soft murmur) for court.
NEAR-SILENCE from the end of "...never paid." to "online": music silent, beds and effects at 12%, only the tape clack
and the rewind (ungated, quiet), then a HARD hit on "online" (a tone-built boom under the score's low hit).
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice (and held
about 27 dB under it). Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never
filtered noise. Everything keyed to beat ids and words with fallbacks, so a new timeline never breaks it.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""

import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=16); rng = np.random.default_rng(16)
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

# ---------------- 016's tone-built sounds ----------------
CUES = []   # (time, what) for the report
def cue(at, what):
    CUES.append((round(float(at), 2), what)); return at
def tick(tock=False):
    """a wall-clock TICK (tock a little lower and duller): small damped wood-and-brass modes"""
    j = 0.82 if tock else 1.0
    return modes([(2350 * j, 1.0, 0.004), (3650 * j, 0.45, 0.0025), (1150 * j, 0.6, 0.008), (480 * j, 0.3, 0.012)], 0.06)
def clock(a, b, g=0.05, phase=0.0, out=None):
    t = np.ceil((a - phase)) + phase; i = int(t)
    while t < b:
        (out or place)(tick(i % 2 == 1), t, g); t += 1.0; i += 1
def winding(at, g=0.3):
    """the clock being wound / set: a quick ratchet of small brass clicks"""
    for k in range(9): place(modes([(3300 * rng.uniform(0.97, 1.03), 1.0, 0.003), (1700, 0.5, 0.006), (5100, 0.2, 0.002)], 0.03), at + k * 0.055, g * (0.6 + 0.4 * (k % 2)))
def boom():
    """the turn's HARD hit: a deep body thump and a sub drop (pure tones)"""
    L = int(1.4 * SR); t = np.arange(L) / SR; f = 38 + 30 * np.exp(-t / 0.08)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45) * np.minimum(1, t / 0.003)
    return seq([(y, 0), (modes([(95, 1.0, 0.08), (180, 0.6, 0.05), (420, 0.3, 0.02)], 0.6, 0.001) * 0.6, 0)])
def ring(dur=1.2, f1=1180.0, f2=1420.0):
    """a desk phone TRILL: two tones alternating at 20 Hz, a soft bell body"""
    L = int(dur * SR); t = np.arange(L) / SR; sel = (np.floor(t * 40) % 2) == 0
    y = np.where(sel, np.sin(2 * np.pi * f1 * t), np.sin(2 * np.pi * f2 * t)) + 0.25 * np.sin(2 * np.pi * 2 * f1 * t)
    y = lp(y, 3) * np.minimum(1, t / 0.01) * np.clip((dur - t) / 0.03, 0, 1); return y / (np.abs(y).max() + 1e-9)
def beep(f=2400.0, dur=0.07):
    """the CCTV record BEEP: a small clean electronic tone"""
    L = int(dur * SR); t = np.arange(L) / SR
    return (np.sin(2 * np.pi * f * t) + 0.15 * np.sin(2 * np.pi * 2 * f * t)) * np.minimum(1, t / 0.004) * np.clip((dur - t) / 0.01, 0, 1)
def servo(dur=0.45, up=True):
    """the CCTV SERVO: a small motor whirr (a gliding tone with gear teeth) and the stop click"""
    L = int(dur * SR); t = np.arange(L) / SR; f0, f1 = (190, 260) if up else (260, 190)
    f = f0 + (f1 - f0) * t / dur; ph = 2 * np.pi * np.cumsum(f) / SR; teeth = 0.7 + 0.3 * np.sin(2 * np.pi * 7.5 * ph / (2 * np.pi))
    y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.12 * np.sin(5 * ph)) * teeth
    y *= np.minimum(1, t / 0.04) * np.clip((dur - t) / 0.05, 0, 1) * 0.35
    stop = modes([(1650, 1.0, 0.005), (2900, 0.4, 0.003), (520, 0.4, 0.01)], 0.05) * 0.5
    return seq([(y, 0), (stop, dur - 0.02)])
def cam(at, g=0.3, servo_=True, n=1):
    """the CCTV motif: the servo turning to look, then the record beep(s)"""
    if at is None: return
    t = at
    if servo_: place(servo(), t, g * 0.8); t += 0.42
    for k in range(n): place(beep(), t + k * 0.14, g)
def blips(a, b, g=0.12, step=1.0):
    """the camera grabbing one frame a second: a tiny blip and a soft shutter-ish tick on a 1 s grid"""
    t = a
    while t < b - 0.05:
        place(beep(3000, 0.035), t, g); place(modes([(1900, 1.0, 0.004), (3600, 0.3, 0.002)], 0.03) * 0.5, t + 0.04, g); t += step
def tapeclack(g=1.0):
    """a VHS cassette going in: the plastic shell clack and the transport thunk"""
    return seq([(modes([(420, 1.0, 0.02), (1250, 0.7, 0.01), (2700, 0.35, 0.004)], 0.12) * 0.6, 0),
                (modes([(95, 1.0, 0.05), (210, 0.6, 0.03), (880, 0.3, 0.01)], 0.25, 0.001), 0.18)])
def rewind(dur=1.1):
    """the tape REWINDING: the motor spinning up (a rising tone with capstan flutter and little chirps), the stop thunk"""
    L = int(dur * SR); t = np.arange(L) / SR; f = 220 + 700 * (t / dur) ** 1.4
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.02 * np.sin(2 * np.pi * 23 * t))) / SR
    y = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.minimum(1, t / 0.08) * np.clip((dur - t) / 0.04, 0, 1) * 0.25
    stop = modes([(120, 1.0, 0.04), (640, 0.5, 0.012), (1800, 0.3, 0.005)], 0.15)
    return seq([(y, 0), (stop * 0.6, dur - 0.02)])
def playclick():
    """the PLAY key: a firm mechanical click and a small beep as the picture comes up"""
    return seq([(modes([(1400, 1.0, 0.008), (2600, 0.5, 0.004), (300, 0.5, 0.02)], 0.06), 0), (beep(1800, 0.06) * 0.4, 0.08)])
def tprinter(at, dur=1.0, g=0.3):
    """the TICKET PRINTER (thermal): a stepper chatter (a tone pulsed at ~38 Hz, a softer gear tone under it), the
    paper feed's low roll, then the cutter's snick and the ticket dropping"""
    if at is None: return
    L = int(dur * SR); t = np.arange(L) / SR; j = rng.uniform(0.98, 1.02)
    gate = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * t))) * 0.75 + 0.25
    y = (np.sin(2 * np.pi * 1180 * j * t) * 0.5 + np.sin(2 * np.pi * 2360 * j * t) * 0.18 + np.sin(2 * np.pi * 590 * j * t) * 0.35) * lp(gate, 24)
    y += np.sin(2 * np.pi * 75 * t) * 0.35
    y *= np.minimum(1, t / 0.03) * np.clip((dur - t) / 0.04, 0, 1) * 0.5
    snick = modes([(2300 * j, 1.0, 0.006), (3900, 0.5, 0.003), (800, 0.4, 0.012)], 0.06)
    drop = modes([(480, 1.0, 0.015), (1150, 0.5, 0.008)], 0.06) * 0.3
    place(y, at, g); place(snick * 0.6, at + dur, g); place(drop, at + dur + 0.12, g)
def doorchime(at, g=0.3):
    """the shop DOOR CHIME: an electronic ding-dong, two soft bells a major third apart"""
    if at is None: return
    for k, f in enumerate([1318.5, 1046.5]):
        L = int(1.2 * SR); t = np.arange(L) / SR
        y = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.15)) * np.exp(-t / 0.5) * np.minimum(1, t / 0.003)
        place(y * 0.5, at + k * 0.42, g)
def counterbell(at, g=0.3):
    """the claims-counter SERVICE BELL: a bright steel dome (inharmonic partials, long ring), the plunger tap"""
    if at is None: return
    place(modes([(2780, 1.0, 0.55), (2780 * 2.52, 0.4, 0.25), (2780 * 0.56, 0.3, 0.3), (2780 * 4.3, 0.15, 0.08), (300, 0.3, 0.01)], 1.4), at, g)
def ballclack(at, g=0.2):
    """a LOTTERY BALL dropping into the tube: two quick hollow plastic knocks"""
    j = rng.uniform(0.95, 1.05)
    place(modes([(980 * j, 1.0, 0.012), (2150 * j, 0.6, 0.006), (430 * j, 0.4, 0.02)], 0.08), at - 0.05, g)
    place(modes([(1050 * j, 1.0, 0.01), (2300 * j, 0.5, 0.005)], 0.06) * 0.6, at + 0.03, g * 0.8)
def till(at, g=0.3):
    """the shop till: a key beep, the drawer's spring slide (a falling tone) and the drawer stop"""
    place(beep(1900, 0.06), at, g * 0.5)
    L = int(0.22 * SR); t = np.arange(L) / SR; y = np.sin(2 * np.pi * np.cumsum(500 - 300 * t / 0.22) / SR) * 0.3 * np.minimum(1, t / 0.01) * np.clip((0.22 - t) / 0.02, 0, 1)
    place(y, at + 0.12, g); place(modes([(150, 1.0, 0.04), (620, 0.6, 0.015), (1700, 0.3, 0.005)], 0.2), at + 0.34, g)
def muzak(seconds, offset=0.0):
    """faint CHRISTMAS MUZAK from the shop's ceiling speaker: 'Jingle Bells' (1857, public domain) as soft sine bells over
    a plucked bass, band-limited like a small speaker (tones only)"""
    bpm = 112; q = 60 / bpm
    mel = [(76, 1), (76, 1), (76, 2), (76, 1), (76, 1), (76, 2), (76, 1), (79, 1), (72, 1.5), (74, .5), (76, 4),
           (77, 1), (77, 1), (77, 1.5), (77, .5), (77, 1), (76, 1), (76, 1), (76, .5), (76, .5), (76, 1), (74, 1), (74, 1), (76, 1), (74, 2), (79, 2)]
    bass = [48, 48, 53, 48, 53, 48, 50, 43]
    L = int(seconds * SR); y = np.zeros(L + SR * 2); t = -offset % (sum(d for _, d in mel) * q); t = -t
    def note(f, at, dur, a, dec):
        s = int(at * SR)
        if s >= L or at < 0: return
        n_ = int(min(dur + 0.4, 2.0) * SR); u = np.arange(n_) / SR
        z = (np.sin(2 * np.pi * f * u) + 0.3 * np.sin(2 * np.pi * 2 * f * u) * np.exp(-u / 0.1)) * np.exp(-u / dec) * np.minimum(1, u / 0.004) * a
        y[s:s + n_] += z[: len(y) - s]
    while t < seconds:
        tb = t
        for k_, d in mel: note(440 * 2 ** ((k_ - 69) / 12), tb, d * q, 0.35, 0.35); tb += d * q
        for i, k_ in enumerate(bass): note(440 * 2 ** ((k_ - 69) / 12), t + i * 4 * q, 2 * q, 0.5, 0.25); note(440 * 2 ** ((k_ + 7 - 69) / 12), t + (i * 4 + 2) * q, 2 * q, 0.4, 0.25)
        for i in range(int((tb - t) / q)): note(2637.0, t + i * q + q / 2, 0.1, 0.05, 0.04)   # a little sleigh-bell tick (a tone)
        t = tb
    y = lp(lp(y[:L], 3), 3)   # small ceiling speaker
    y -= lp(y, 120)           # no low end through it
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def fprinter(at, g=0.04):
    """a far office laser printer: a short stepper whine with a gear warble (pure tones)"""
    L = int(1.6 * SR); u = np.arange(L) / SR; f = 405 * (1 + 0.012 * np.sin(2 * np.pi * 9 * u)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.4 * np.sin(2 * ph)) * (0.65 + 0.35 * (np.sin(2 * np.pi * 26 * u) > 0)) * np.minimum(1, u / 0.06) * np.clip((1.6 - u) / 0.1, 0, 1) * 0.3
    place(far(y, 4), at, g)

# ---------------- scene plan (by beat) ----------------
S, E_ = BS, BE
HQ, DRAWRM, STORE, COURTR = [], [], [], []
def _plan():
    cuts = [(0.0, HQ), (S('trick'), DRAWRM), (S('store'), STORE), (S('draw'), HQ), (S('court'), COURTR), (S('payoff'), STORE), (D_, None)]
    for (a, where), (b, _) in zip(cuts, cuts[1:]):
        if b > a: where.append((a, b))
guard(_plan)
if not HQ: HQ.append((0.0, D_))
SIL_A = WE('refused', 'paid') + 0.05              # near-silence after "...never paid."
SIL_B = WT('video', 'online') - 0.01              # until the hard hit on "online"
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6
fxh = np.zeros_like(fx)                           # a layer NOT gated by the near-silence (the tape, the hit)
def placeh(clip, at, g=1.0):
    if clip is not None and at is not None and 0 <= at < D_: _place(fxh, np.asarray(clip, dtype=np.float64), at, g)
CLOCK_PH = 0.37

@guard
def beds():
    for a, b in HQ:      # lottery HQ: 60 Hz air-con, office bed, far murmur, far keyboards, far phones, a far printer
        place(fade(hum(b - a + 0.3, 60, 150), 0.25), a, 0.4 * 0.22)
        bedrec('office', '262904', a, b, 0.16, soft=6); bedrec('crowd', '160423', a, b, 0.06, soft=8)
        typing(a + 0.2, b - 0.2, 2.0, 2.5, 0.06)
        t = a + rng.uniform(1.5, 3.0)
        while t < b - 1.5: place(far(ring(0.8, 1320, 1580), 4), t, 0.4 * 0.08); t += rng.uniform(6.0, 9.0)
        t = a + rng.uniform(3.0, 6.0)
        while t < b - 2.0: fprinter(t, 0.4 * 0.1); t += rng.uniform(9.0, 14.0)
    for a, b in DRAWRM:  # the glass draw room: the HQ bed through glass, a server fan, the wall clock
        place(fade(hum(b - a + 0.3, 60, 210, wob=0.006), 0.25), a, 0.4 * 0.26)
        bedrec('office', '262904', a, b, 0.08, soft=10)
        clock(a + 0.1, b - 0.05, 0.05, CLOCK_PH)
    for a, b in STORE:   # the convenience store: fridge hum, faint Christmas muzak from the ceiling, the odd till
        place(fade(hum(b - a + 0.3, 60, 96, wob=0.01), 0.3), a, 0.4 * 0.26)
        place(fade(muzak(b - a + 0.3, a), 0.5), a, 0.4 * 0.16)
        bedrec('crowd', '160423', a, b, 0.05, soft=8)
    for a, b in COURTR:  # the courtroom: room hum, a soft murmur
        place(fade(hum(b - a + 0.3, 60, 180), 0.3), a, 0.4 * 0.2); bedrec('crowd', '160423', a, b, 0.18, soft=6)
@guard
def whooshes():   # quiet, only on changes of place or time
    w = rec('whoosh', '848212')
    if w is not None:
        for at in [S('trick'), S('store'), S('draw'), S('lawyer'), S('more'), S('court'), S('payoff')]: place(w[:int(1.0 * SR)] * 0.5, at - 0.3, 0.1)

@guard
def s_hook():     # HQ: a far phone right away, a keystroke on "job"
    key(cue(WT('hook', 'job'), 'hook: key on "job"'), 0.2)
@guard
def s_who():      # a badge-reader beep on "Meet"; typing under "computer security"
    place(beep(1600, 0.08), cue(WT('who', 'Meet'), 'who: badge beep on "Meet"'), 0.18)
    typing(WT('who', 'computer'), WE('who', 'security'), 5, 7, 0.16)
@guard
def s_trick():    # the glass door's lock on "locked"; typing the "secret lines" with an Enter on "code"
    place(modes([(1250, 1.0, 0.02), (2600, 0.6, 0.01), (420, 0.5, 0.03)], 0.15), cue(WT('trick', 'locked'), 'trick: lock clack on "locked"'), 0.3)
    typing(cue(WT('trick', 'slipped'), 'trick: typing "slipped ... secret lines ... code"'), WT('trick', 'code'), 6, 9, 0.22)
    key(WT('trick', 'code') + 0.05, 0.32, enter=True)
@guard
def s_room():     # the door buzz on "let", the clock wound on "clock", the servo on "cameras" then a blip a second
    place(beep(880, 0.18) * 0.6, cue(WT('room', 'let'), 'room: door buzz on "let"'), 0.18)
    winding(cue(WT('room', 'clock') + 0.1, 'room: clock wound on "clock"'), 0.3)
    c = cue(WT('room', 'cameras'), 'room: CCTV servo + beep on "cameras", then 1/s blips'); cam(c, 0.3)
    blips(c + 1.2, BE('room') + 0.4, 0.14)
@guard
def s_store():    # the door chime on "walked"; the till; the TICKET PRINTER on "Hot Lotto ticket"; the camera on "camera filmed"
    doorchime(cue(WT('store', 'walked'), 'store: door chime on "walked"'), 0.32)
    till(cue(WT('store', 'bought'), 'store: till on "bought"'), 0.22)
    tprinter(cue(WT('store', 'Hot'), 'store: TICKET PRINTER "Hot Lotto ticket"'), max(0.6, WE('store', 'ticket') - WT('store', 'Hot') - 0.05), 0.34)
    c = cue(WT('store', 'camera') - 0.1, 'store: CCTV servo + double beep on "camera filmed", blips through "every second"'); cam(c, 0.32, n=2)
    blips(c + 0.9, WE('store', 'second') + 0.2, 0.13)
@guard
def s_draw():     # a lottery ball clack under each of the five dings and the hot ball
    ev = WT('draw', 'Every'); mt = WE('draw', 'matched'); cue(ev, 'draw: 5 ball clacks under the dings "Every number matched"')
    for k in range(5): ballclack(ev + (mt - ev) * k / 5, 0.24)
    ballclack(cue(WT('draw', 'ticket'), 'draw: hot-ball clack on "ticket"'), 0.3)
@guard
def s_problem():  # a camera flash-pop for "show your face" (the winner photo)
    shutter = rec('camera', '478191')
    if shutter is not None: place(shutter[:int(0.35 * SR)], cue(WT('problem', 'face'), 'problem: camera shutter on "face"'), 0.22)
@guard
def s_lawyer():   # a quieter ticket-printer echo on "ticket"; the counter bell on "turned up"
    tprinter(cue(WT('lawyer', 'ticket'), 'lawyer: ticket printer echo on "ticket"'), 0.55, 0.16)
    counterbell(cue(WT('lawyer', 'turned'), 'lawyer: counter bell on "turned up"'), 0.3)
@guard
def s_refused():  # the counter bell on "claim"; a rubber stamp on "refused"
    counterbell(cue(WT('refused', 'claim'), 'refused: counter bell on "claim"'), 0.22)
    place(seq([(modes([(88, 1.0, 0.05), (160, 0.7, 0.03), (330, 0.4, 0.015)], 0.3, 0.002), 0), (modes([(720, 1.0, 0.012), (1430, 0.5, 0.006)], 0.08) * 0.35, 0.004)]),
          cue(WT('refused', 'refused') + 0.1, 'refused: stamp on "refused"'), 0.45)
@guard
def s_video():    # inside the near-silence (ungated): the tape clack on "tape", a rewind into the play click and HARD hit on "online"
    placeh(tapeclack(), cue(WT('video', 'tape'), 'video: VHS tape clack on "tape" (ungated, in the hush)'), 0.4)
    on = WT('video', 'online'); r0 = max(WT('video', 'put'), on - 1.1)
    placeh(rewind(max(0.5, on - r0)), cue(r0, 'video: tape rewind "put it" -> "online" (ungated)'), 0.3)
    placeh(playclick(), cue(on - 0.02, 'video: play click + HARD boom on "online"'), 0.35); placeh(boom(), on - 0.01, 0.6)
    placeh(modes([(52, 1.0, 0.3), (110, 0.6, 0.15), (233, 0.35, 0.06), (611, 0.2, 0.02)], 1.2, 0.001), on, 0.25)
    blips(on + 0.5, WT('video', 'recognised'), 0.1)   # the store tape playing (its 1/s camera blip)
    place(beep(2400, 0.07), cue(WT('video', 'voice'), 'video: CCTV beep on "voice"'), 0.22)
@guard
def s_more():     # a door clunk and the handcuffs on "arrested"; clicks through the old draws; a ball clack per state
    ar = cue(WT('more', 'arrested'), 'more: door clunk + cuffs on "arrested"')
    place(seq([(modes([(70, 1.0, 0.11), (128, 0.8, 0.07), (240, 0.55, 0.035)], 0.6, 0.0012), 0)]), ar - 0.25, 0.35); place(cuffs(), ar + 0.3, 0.35)
    typing(WT('more', 'checked'), WE('more', 'draws'), 6, 8, 0.16)
    for w in ['Colorado', 'Wisconsin', 'Kansas', 'Oklahoma']: ballclack(cue(WT('more', w), f'more: ball clack on "{w}"'), 0.2)
@guard
def s_court():    # a gavel on "judge", the big one on "twenty five years" with a low boom
    place(gavel(), cue(WT('court', 'judge'), 'court: gavel on "judge"'), 0.35)
    tw = cue(WT('court', 'twenty'), 'court: gavel + boom on "twenty five years"'); place(gavel(), tw, 0.6); place(boom(), tw + 0.02, 0.35)
@guard
def s_payoff():   # the servo on "camera", the FINAL beep on "counter"; a faint ticket-printer snick under "ticket?"
    place(servo(), cue(WT('payoff', 'camera'), 'payoff: CCTV servo on "camera"'), 0.25)
    place(beep(), cue(WT('payoff', 'counter'), 'payoff: FINAL CCTV beep on "counter"'), 0.32)
    tprinter(cue(WT('payoff', 'ticket', -1), 'payoff: faint ticket printer under "ticket?"'), 0.5, 0.1)

# ---------------- level and mix ----------------
# near-silence before the turn: everything but a whisper of the hum falls away
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = 0.12; gate[max(0, a_ - k):a_] = np.linspace(1, 0.12, a_ - max(0, a_ - k)); ku = int(0.05 * SR); gate[b_ - ku:b_] = np.linspace(0.12, 1, ku)   # opens just before the hit so it lands at full force
mgate = np.clip((gate - 0.12) / 0.88, 0, 1)          # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the email and payment motifs ride above the score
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
