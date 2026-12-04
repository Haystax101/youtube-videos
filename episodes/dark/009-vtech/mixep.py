"""Voice + score + sound design for dark story 009, The Toy Hack (VTech).
Signature motifs (george 2 Dec, sluth-formula "sound is the story"):
  1. KEYBOARD: single deliberate keystrokes for the line of code (an Enter on "And instead"), busier as he asks for more,
     frantic for the 190 gigabyte download; it comes back once, softly, in the bedroom at the end.
  2. THE ANSWER CHIME: a soft two-note data blip (tone-built). ONE when the site "starts answering him", a few on "asks
     for more", a climbing cascade as the parents and then the children pour out, a deeper blip for the second server,
     a flood on the download. Reused as news-alert pings when the story breaks, and as one last blip at the end.
  3. THE MUSIC BOX (score.py motif.wav): the children's lullaby, innocent, warped at the photos, a carol on Christmas Eve,
     and running down like a spring on "read the small print".
  Plus camera shutters for the photos, an email "send" for the reporter, knocks, car doors and police radio at the raid,
  a pen on paper for the new terms, a far ferry horn in Hong Kong, a TV news sting for the backlash.
Place beds: bedroom at night (PC fan hum + mains hum, tone-built; a ticking clock; far traffic), living room by day
(birds, faint toy notes), Hong Kong boardroom (air conditioning, harbour, far gulls and a ferry horn), British street on a
winter morning (birds, an idling engine, radio chatter). Near-silence from the end of "...gigabytes of photos" to
"Instead": only the fan hum is left under "He could sell all of it."
Levels as the template: effects 0.24*tanh(fx*0.15/0.24), beds x0.4, music 0.042 ducked 55% under the voice.
Only recordings from assets/sfx (noise-like ones skipped) and synthesised TONES; never filtered noise.
Everything keyed to beat ids and words with fallbacks, so a new (Chatterbox) timeline never breaks it.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav (+ audio.sfx.wav, audio.music.wav, audio.voice.wav stems)"""
import sys, os, re, json, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=9); rng = np.random.default_rng(9)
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
KEYS = _keys()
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

# camera shutter clicks sliced from the burst recording (561772), the single click (478191) otherwise
def _shutters():
    x = rec('camera', '561772'); out = []
    if x is not None:
        h = int(0.005 * SR); e = np.sqrt(lp(x ** 2, h)); thr = e.max() * 0.4; i = 0
        while i < len(x) - SR // 4 and len(out) < 12:
            if e[i] > thr: c = fade(x[i:i + int(0.13 * SR)].copy(), 0.01); out.append(c / (np.abs(c).max() + 1e-9)); i += int(0.25 * SR)
            else: i += h
    y = rec('camera', '478191')
    if y is not None: out.append(y)
    return out
SHUT = _shutters()
def shutter(at, g=0.5):
    if SHUT: place(SHUT[int(rng.integers(len(SHUT)))], at, g)

# ---------------- tone-built sounds ----------------
def tone_env(L, att=0.003, dec=0.1):
    t = np.arange(L) / SR; return t, np.minimum(1, t / att) * np.exp(-t / dec)
def chime(f=1318.5, dec=0.12, two=True):
    """the answer chime: a soft sine blip (and a fifth above for the two-note 'answer')"""
    L = int(0.45 * SR); t, e = tone_env(L, 0.002, dec); y = np.sin(2 * np.pi * f * t) * e + 0.25 * np.sin(2 * np.pi * 2 * f * t) * e * np.exp(-t / 0.03)
    if two:
        s = int(0.075 * SR); t2, e2 = tone_env(L - s, 0.002, dec * 1.3); y[s:] += 0.8 * np.sin(2 * np.pi * f * 1.5 * t2) * e2
    return y * 0.8
PENTA = [1046.5, 1174.7, 1318.5, 1568.0, 1760.0, 2093.0, 2349.3]
def cascade(a, b, r0, r1, g=0.25, low=0, rise=True):
    """data pouring out: blips whose rate climbs r0 -> r1 per second and whose pitch climbs with the count"""
    t = a; k = 0
    while t < b:
        x = (t - a) / max(0.1, b - a); r = r0 + (r1 - r0) * x
        pool = PENTA[low: low + 4 + int(3 * x)] if rise else PENTA[low:low + 5]
        place(chime(pool[int(rng.integers(len(pool)))], 0.05 + 0.05 * (1 - x), two=rng.random() < 0.2), t, g * (0.6 + 0.4 * x) * rng.uniform(0.7, 1.0))
        t += rng.uniform(0.6, 1.4) / max(0.5, r); k += 1
def glide(f0, f1, dur, dec=None):
    L = int(dur * SR); t = np.arange(L) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    e = np.minimum(1, t / 0.01) * np.clip((dur - t) / (dur * 0.35), 0, 1)
    return (np.sin(ph) + 0.2 * np.sin(2 * ph)) * e
def email_send():
    """a soft rising 'send' with a bright ding at the top"""
    y = glide(420, 1700, 0.28) * 0.6; d = chime(2093.0, 0.18, two=False); out = np.zeros(len(y) + len(d)); out[:len(y)] += y; out[int(0.24 * SR):int(0.24 * SR) + len(d)] += d * 0.6; return out
def power_down(): return glide(900, 110, 0.9) * 0.8
def knock():
    """a knuckle on a wooden door: damped body modes with a fast attack (tone-built)"""
    L = int(0.25 * SR); t = np.arange(L) / SR; y = np.zeros(L)
    for f, a, d in [(118, 1.0, 0.05), (233, 0.7, 0.035), (410, 0.45, 0.02), (780, 0.25, 0.01)]: y += a * np.sin(2 * np.pi * f * t + rng.random()) * np.exp(-t / d)
    return y * np.minimum(1, t / 0.0008)
def fan_hum(seconds):
    """a PC under a desk: mains hum + a fan's blade tone with slow wander (pure tones)"""
    L = int(seconds * SR); t = np.arange(L) / SR; w = 1 + 0.004 * np.sin(2 * np.pi * 0.13 * t) + 0.002 * np.sin(2 * np.pi * 0.41 * t)
    ph = 2 * np.pi * 186 * np.cumsum(w) / SR
    y = 0.5 * np.sin(2 * np.pi * 100 * t) + 0.25 * np.sin(2 * np.pi * 200 * t) + 0.35 * np.sin(ph) * (1 + 0.15 * np.sin(2 * np.pi * 1.7 * t)) + 0.12 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.25
def ferry_horn(dur=2.6):
    """a far ship's horn: a low harmonic stack with a slow swell and a slight beat between two reeds"""
    L = int(dur * SR); t = np.arange(L) / SR; y = np.zeros(L)
    for f in [98.0, 98.6]:
        for k in range(1, 9): y += np.sin(2 * np.pi * f * k * t + k) / k ** 1.6
    e = np.minimum(1, t / 0.35) * np.clip((dur - t) / 0.8, 0, 1); return y * e / 3
def toy_note(f):
    """a little toy xylophone note from the kids' corner"""
    L = int(0.6 * SR); t, e = tone_env(L, 0.001, 0.18); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 3.9 * f * t) * np.exp(-t / 0.03)) * e
def toys(a, b, g=0.12):
    """faint toy sounds in the family's living room: a xylophone run now and then, a tiny wind-up melody"""
    t = a + rng.uniform(0.5, 2.0)
    while t < b - 1:
        if rng.random() < 0.6:
            for k in range(int(rng.integers(2, 6))): place(toy_note(rng.choice([784.0, 880.0, 987.8, 1174.7, 1318.5])), t + k * 0.13, g)
        else:
            for k, f in enumerate([1046.5, 1318.5, 1568.0, 1318.5]): place(toy_note(f), t + k * 0.2, g * 0.8)
        t += rng.uniform(2.5, 5.0)
def news_sting():
    """a TV news sting, heard through the telly: a bright brassy arpeggio and a held chord (additive saw-like tones, no lows)"""
    L = int(1.6 * SR); y = np.zeros(L)
    for i, f in enumerate([587.3, 740.0, 880.0, 1174.7]):
        s = int(i * 0.09 * SR); t = np.arange(L - s) / SR; e = np.minimum(1, t / 0.01) * np.exp(-t / (0.5 if i < 3 else 0.9))
        y[s:] += sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 6)) * e
    return y * 0.25

# ---------------- scene plan ----------------
S, E_ = BS, BE
BED_A, BED_B = 0.0, S('story')                       # bedroom at night: hook .. turn
LIV1 = (S('story'), S('arrest'))                      # the family living room by day: the story breaks
STREET = (S('arrest'), S('print'))                    # Bracknell, a winter morning: the raid
BOARD1 = (S('print'), S('backlash'))                  # Hong Kong boardroom: the small print
LIV2 = (S('backlash'), S('fine'))                     # living room, the TV news
BOARD2 = (S('fine'), S('end'))                        # boardroom again: the fine
try: VT = WT('end', 'VTech')
except Exception: VT = S('end') + 3
LIV3, BED2 = (S('end'), VT), (VT, D_)                 # the lesson: living room, then back to the bedroom
SIL_A = LASTW('photos')['e'] - 0.1                    # near-silence, from the end of "...gigabytes of photos"
try: SIL_B = WT('turn', 'Instead') - 0.1              # to "Instead" (under "He could sell all of it.")
except Exception: SIL_B = S('turn') + 1.5
if SIL_B - SIL_A < 0.6: SIL_B = SIL_A + 0.6

@guard
def beds():
    for a, b in [(BED_A, BED_B), BED2]:   # bedroom: fan hum, clock, far traffic
        h = fan_hum(b - a + 0.5); place(fade(h, 0.5), a, 0.4 * 0.35)
        bedrec('clock', '42139', a, b, 0.32); bedrec('street', '608157', a, b, 0.28, soft=8)
    for a, b in [LIV1, LIV2, LIV3]:      # living room by day: birds outside, faint toys
        bedrec('birds', '809243', a, b, 0.4, soft=3); toys(a, b)
    a, b = STREET                         # street on a winter morning: birds, an idling engine, radio chatter
    bedrec('birds', '377152', a, b, 0.4); bedrec('car', '413945', a, b, 0.4); bedrec('street', '727877', a, b, 0.3, soft=4)
    for a, b in [BOARD1, BOARD2]:         # Hong Kong boardroom: air conditioning, the harbour, far gulls
        bedrec('office', '667042', a, b, 0.45); bedrec('sea', '342878', a, b, 0.22, soft=6); bedrec('gulls', '717880', a, b, 0.16, soft=6)
@guard
def whooshes():   # quiet, only on changes of place
    for at in [S('story'), S('arrest'), S('print'), S('backlash'), S('fine'), S('end'), VT]:
        w = rec('whoosh', '848212') if rec('whoosh', '848212') is not None else rec('whoosh')
        if w is not None: place(w[:int(1.0 * SR)] * 0.5, at - 0.3, 0.3)

@guard
def s_hook():     # cold open on the screen: a blip, the click of a photo, the screen glow
    place(chime(1318.5), 0.15, 0.3); typing(0.2, WT('hook', 'found'), 3, 6, 0.25)
    shutter(WT('hook', 'photos'), 0.5); cascade(WT('hook', 'millions'), WT('hook', 'Then'), 4, 10, 0.18)
@guard
def s_who():      # poking around: a few idle clicks and keys
    for k, w in enumerate(['night', 'poking', 'website', 'tablets']): key(WT('who', w) + 0.1, 0.3); key(WT('who', w) + 0.32, 0.25)
@guard
def s_trick():    # THE TRICK: deliberate single keys for the line of code, an Enter, ONE answer chime
    a = WT('trick', 'types'); c = WT('trick', 'And')
    for k in range(3): key(WT('trick', 'box') + 0.18 * k, 0.28)   # a click in the box
    t = a; i = 0
    while t < c - 0.25: key(t, 0.4); t += [0.19, 0.27, 0.16, 0.31, 0.22][i % 5]; i += 1
    key(c - 0.1, 0.55, enter=True)
    place(chime(1318.5, 0.2), WT('trick', 'answering'), 0.55)
@guard
def s_kids():     # he asks for more: a few blips, then the parents and the children pour out
    a = WT('kids', 'asks'); o = WT('kids', 'Out'); c = WT('kids', 'children')
    typing(a, o, 4, 7, 0.32); key(o - 0.15, 0.5, enter=True)
    for k in range(3): place(chime(PENTA[k + 1], 0.12), o + 0.05 + k * 0.28, 0.4)
    cascade(o + 0.9, c - 0.1, 3, 12, 0.3); typing(c, WE('kids', 'birthdays'), 6, 9, 0.25)
    cascade(c, LASTW('kids')['e'] + 0.3, 10, 22, 0.32, low=1)
@guard
def s_photos():   # a deeper blip for the second server; shutters on the photos; FRANTIC typing and a flood of data
    place(chime(659.3, 0.3), WT('photos', 'server'), 0.5); place(chime(523.3, 0.35), WT('photos', 'worse'), 0.45)
    p = WT('photos', 'Photos')
    for k in range(3): shutter(p + 0.05 + k * 0.42, 0.55)
    shutter(WT('photos', 'parents'), 0.4); shutter(WT('photos', 'chats') + 0.1, 0.35)
    d = WT('photos', 'downloads'); typing(d - 0.6, SIL_A, 9, 16, 0.38); cascade(d, SIL_A, 14, 38, 0.32, low=2)
@guard
def s_turn():     # the email: a send; thousands of photos go as a ripple of shutters; one blip on "easy"
    em = WT('turn', 'emails'); typing(em - 0.4, em + 0.3, 6, 6, 0.3); place(email_send(), WT('turn', 'reporter') + 0.1, 0.5)
    s = WT('turn', 'thousands')
    for k in range(9): shutter(s + k * 0.11, 0.22 + 0.02 * k)
    place(email_send(), WT('turn', 'prove'), 0.35); place(chime(1318.5, 0.25), WT('turn', 'easy'), 0.4)
@guard
def s_story():    # the story breaks: news-alert pings around the world, a power-down as the app store shuts
    a = WT('story', 'goes')
    for k in range(6): place(chime(PENTA[(k * 2) % 7], 0.15), a + k * 0.32, 0.22 + 0.03 * k)
    place(chime(784.0, 0.3, two=False), WT('story', 'encryption'), 0.35)
    place(power_down(), WT('story', 'shuts') + 0.2, 0.5)
@guard
def s_arrest():   # the raid: car doors, knocks, police radio, boots, the computers carried out
    r = WT('arrest', 'raid'); thud = rec('impact', '662271'); latch = rec('metal', '453333')
    for k, at in enumerate([S('arrest') + 0.4, S('arrest') + 0.75]):
        place(thud, at, 0.45); place(latch[:int(0.3 * SR)] if latch is not None else None, at - 0.05, 0.18)
    for k in range(3): place(knock(), r - 0.5 + k * 0.2, 0.6)
    for k in range(3): place(knock(), r + 0.35 + k * 0.17, 0.75)
    radio = rec('radio', '454659')
    if radio is not None:
        place(fade(radio[int(1.4 * SR):int(4.2 * SR)], 0.1), WT('arrest', 'house'), 0.3)
        place(fade(radio[int(9.0 * SR):int(12.0 * SR)], 0.1), WT('arrest', 'let'), 0.25)
    st = rec('footsteps_hard', '369838')
    if st is not None: place(fade(st[:int(2.2 * SR)], 0.2), WT('arrest', 'take'), 0.35)
    place(thud, WT('arrest', 'computers') + 0.3, 0.3)
    place(thud, WT('arrest', 'bail'), 0.35)                  # the cruiser door
@guard
def s_print():    # Christmas Eve in the boardroom: a far ferry horn, a pen on the new terms, a blip as it goes live
    place(ferry_horn(), S('print') + 0.6, 0.22)
    pen = rec('paper', '332112')
    if pen is not None: place(fade(pen[:int(1.8 * SR)], 0.1), WT('print', 'changes'), 0.35)
    key(WT('print', 'terms') + 0.2, 0.35, enter=True); place(chime(1318.5, 0.2), WT('print', 'terms') + 0.45, 0.3)
    place(ferry_horn(3.0), WT('print', 'strangers'), 0.14)
@guard
def s_backlash(): # the living room TV: a news sting
    place(news_sting(), S('backlash') - 0.1, 0.32)
@guard
def s_fine():     # the fine: the horn again, papers, a single dull blip on "six hundred and fifty thousand"
    place(ferry_horn(), S('fine') + 0.5, 0.18)
    pa = rec('paper', '414555')
    if pa is not None: place(fade(pa, 0.05), WT('fine', 'fine') + 0.1, 0.3)
    place(chime(784.0, 0.25), WT('fine', 'six'), 0.3)
@guard
def s_end():      # the lesson: one shutter on "photos"; back in the bedroom, a last blip and three slow keys
    shutter(WT('end', 'photos'), 0.4); place(chime(1318.5, 0.25), WT('end', 'guarding'), 0.25)
    for k in range(3): key(VT + 0.4 + k * 0.5, 0.22)
    place(chime(659.3, 0.6, two=False), WT('end', 'print') + 0.2, 0.3)

# ---------------- level and mix ----------------
# near-silence before the turn: everything but a whisper of the fan hum falls away
gate = np.ones(N); k = int(0.15 * SR)
a_, b_ = int(SIL_A * SR), int(SIL_B * SR)
if 0 < a_ < b_ < N:
    gate[a_:b_] = 0.12; gate[max(0, a_ - k):a_] = np.linspace(1, 0.12, a_ - max(0, a_ - k)); gate[b_:min(N, b_ + k)] = np.linspace(0.12, 1, min(N, b_ + k) - b_)
mgate = np.clip((gate - 0.12) / 0.88, 0, 1)          # the music goes fully silent
venv = lp(np.abs(pad(voice)), 2400); vv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * vv; duck_box = 1 - 0.35 * vv
MUSIC, BOX, FX_GAIN = 0.042, 0.08, 0.85  # template levels; the music box rides above the score (it is a story sound)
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
print('audio', round(N / SR, 2), 's; PLR', round(pk - L, 1), '->', round(20 * np.log10(np.abs(mix).max()) - lufs(mix), 1), 'dB; near-silence', round(SIL_A, 2), '-', round(SIL_B, 2), 's;', len(KEYS), 'keystrokes,', len(SHUT), 'shutters')
