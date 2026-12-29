"""Voice + sound design for the Italy "no ruck" Short (048). NO MUSIC AT ALL (george, 28 Dec): one living stadium crowd, the
game's own sounds and small comic touches. Toolbox (loudness, buses, recorded cues) copied from 045-goalie-mask.
Every cue sits on the picture's own event time from shots_a.js / shots_b.js. Characters' lines are levelled to the narrator and effects duck under them.
Recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx); a cue names its recording by freesound id.
Every cue is keyed to a word by beat id (WT), so a new voice only needs a re-run. If the script is reworded, WT tries the
listed alternatives, then a word at the same place in the beat, and says so on stderr.
Buses: BED (crowd) and HIT (effects). One gain, solved so the voice sits TARGET LU over the effects, then a soft limit and a
zero-latency peak limiter. No synthesised noise: built sounds are struck tones, glides and voiced vowels; all under ~4.5 kHz.
Signature sounds: the WHISTLE and TACKLE, and the invisible LINE (a glowing tone; a power-down when it vanishes).
Also writes EP/mouth.json (per-frame level of each spoken line)."""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sfxlib import Sfx
SR = 48000; TARGET = 8.15
here = sys.argv[1]; lib = Sfx(SR, seed=44, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
B = json.load(open(f'{here}/timeline.json'))['beats']; IDS = [b['id'] for b in json.load(open(f'{here}/script.json'))['beats']]
assert len(IDS) == len(B), f'script.json has {len(IDS)} beats, timeline.json {len(B)}: re-run the voice'
I = IDS.index
def _w(s): return s.replace('’', "'").replace('-', '').strip('.,!?:;"“”').lower()
def WT(bid, words, frac=0.5, n=1, end=False):   # start (end=True: end) of a word in beat `bid`. `words` 'a|b|c' tries each; if the script was reworded and none is left, the word nearest `frac` of the way through the beat stands in
    ws = B[I(bid)]['words']
    for exact in (True, False):
        for word in words.split('|'):
            c = 0
            for w in ws:
                x = _w(w['w'])
                if x == word or (not exact and len(word) >= 4 and x.startswith(word[:5])):
                    c += 1
                    if c == n: return w['e'] if end else w['s']
    print(f'mixep: note: {words!r} (n={n}) not in beat {bid}; using the word at {frac:.0%} of the beat', file=sys.stderr)
    w = ws[min(len(ws) - 1, int(round(frac * (len(ws) - 1))))]; return w['e'] if end else w['s']
S = lambda b: B[I(b)]['start']
E = lambda b: B[I(b)]['words'][-1]['e']
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (0.3 s after the last word)
NX = lambda b: B[I(b) + 1]['start'] if I(b) + 1 < len(B) else D_ + 0.2   # where the next beat starts
voice, vsr = sf.read(f'{here}/voice.wav', dtype='float32', always_2d=True); voice = voice.mean(1)
if vsr != SR: voice = np.interp(np.arange(int(len(voice) * SR / vsr)) * vsr / SR, np.arange(len(voice)), voice)
N = max(len(voice), int((D_ + 0.5) * SR)); N = next(q for q in sorted(2 ** a * 3 ** b * 5 ** c for a in range(6, 24) for b in range(6) for c in range(6)) if q >= N); voice = np.pad(voice, (0, N - len(voice)))
SPOKEN = []   # lines spoken by a character: (start, end, speaker)
for b_ in B:
    for w_ in b_['words']:
        sp_ = w_.get('speaker') or 'narrator'
        if sp_ == 'narrator': continue
        if SPOKEN and SPOKEN[-1][2] == sp_ and w_['s'] - SPOKEN[-1][1] < 0.5: SPOKEN[-1][1] = w_['e']
        else: SPOKEN.append([w_['s'], w_['e'], sp_])
def box(x, k):   # centred moving average (cumulative sum: fast on long recordings)
    c = np.cumsum(np.concatenate([np.zeros(k // 2 + 1), x, np.zeros(k - k // 2 - 1)]), dtype=float); return np.maximum(0, c[k:] - c[:-k])[:len(x)] / k
# ---- loudness (BS.1770: K weighting done in the frequency domain, two-stage gating), used for the voice/effects balance
def lufs(x):
    X = np.fft.rfft(x); z = np.exp(-2j * np.pi * np.fft.rfftfreq(len(x), 1 / SR) / SR)
    H = (1.53512485958697 - 2.69169618940638 * z + 1.19839281085285 * z ** 2) / (1 - 1.69065929318241 * z + 0.73248077421585 * z ** 2)
    H = H * (1 - 2 * z + z ** 2) / (1 - 1.99004745483398 * z + 0.99007225036621 * z ** 2)
    y = np.fft.irfft(X * H, len(x)) ** 2; c = np.concatenate([[0], np.cumsum(y)]); w = int(0.4 * SR)
    i = np.arange(0, len(x) - w, w // 4); p = (c[i + w] - c[i]) / w; L = lambda q: -0.691 + 10 * np.log10(q + 1e-20)
    p = p[L(p) > -70]
    if not len(p): return -99.0
    p = p[L(p) > L(p.mean()) - 10]; return float(L(p.mean()))
def deess(x, lo=4800.0, share=0.25, depth=0.65):   # dips the 5 kHz+ band only where a long "s" dominates (as 043)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); hb = np.fft.irfft(X * np.clip((f - lo * 0.8) / (lo * 0.2), 0, 1), len(x))
    k = int(0.02 * SR); sm = lambda q: box(q, k)
    gn = 1 - (1 - depth) * np.clip((np.sqrt(sm(hb ** 2)) / (np.sqrt(sm(x ** 2)) + 1e-9) - share) / share, 0, 1); return (x - hb) + hb * sm(gn)
voice = voice * 10 ** ((-22 - lufs(voice)) / 20); clean = voice
def level_speakers(x):   # each character's line is brought to the narrator's loudness (the cloned voices come out up to 8 LU apart)
    nar = lufs(np.concatenate([x[int(w['s'] * SR):int(w['e'] * SR)] for b in B for w in b['words'] if (w.get('speaker') or 'narrator') == 'narrator'])); g = np.ones(N)
    for a, b, who in SPOKEN:
        d = float(np.clip(nar - lufs(x[int(a * SR):int(b * SR)]), -9, 9)); g[max(0, int((a - 0.05) * SR)):int((b + 0.06) * SR)] = 10 ** (d / 20); print(f'{who}: line at {a:.2f} s levelled by {d:+.1f} dB to the narrator')
    return x * box(g, int(0.03 * SR)) if SPOKEN else x
voice = deess(level_speakers(voice))
# ---- buses, slices
bed = np.zeros(N + 8 * SR); hit = np.zeros(N + 8 * SR); CUES = []; MISSING = set(); SUBST = set()
def cue(name, t): CUES.append((t, name))
def put(bus, x, at, g):
    if x is None or not len(x): return
    x = np.asarray(x); s = int(at * SR)
    if s < 0: x = x[-s:]; s = 0
    e = min(len(bus), s + len(x))
    if e > s: bus[s:e] += x[:e - s] * g
def place(x, at, g=1.0): put(hit, x, at, g)
def fade(x, a=0.005, b=0.1):
    x = np.array(x, float); i = min(len(x) // 3, int(a * SR)); j = min(len(x) // 3, int(b * SR))
    if i: x[:i] *= np.linspace(0, 1, i)
    if j: x[-j:] *= np.linspace(1, 0, j)
    return x
SMOOTH = sorted(2 ** a * 3 ** b * 5 ** c for a in range(4, 24) for b in range(8) for c in range(6))
def fast(n): return next(q for q in SMOOTH if q >= n)   # FFTs of awkward lengths are many times slower
def band(x, lo=0, hi=20000):
    m = fast(len(x)); X = np.fft.rfft(x, m); f = np.fft.rfftfreq(m, 1 / SR)
    w = np.clip((f - lo * 0.7) / max(1, lo * 0.3), 0, 1) if lo else np.ones_like(f)
    return np.fft.irfft(X * w * np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1), m)[:len(x)]
def F(ref):   # 'folder:id' -> that recording (or the folder's longest, or None)
    fo, i = ref.split(':'); fs = lib.files(fo)
    if not fs: MISSING.add(ref); return None
    for f in fs:
        if os.path.basename(f).startswith(i + '_'): return lib.load(f)
    SUBST.add(ref); return lib.load(max(fs, key=lambda f: (sf.info(f).duration, f)))
def rate(x, r): return x if r == 1 else np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def pkn(x): return x / (np.abs(x).max() + 1e-9)
def cut(ref, start, dur, r=1.0):   # `dur` s of a recording from `start` s, looped if it is short
    x = F(ref)
    if x is None: return None
    s = int(start * SR) % len(x); n = int(dur * r * SR) + 2
    if len(x) - s < n: x = np.tile(x, n // len(x) + 2)
    return rate(x[s:s + n], r)[:int(dur * SR)]
def beds(ref, a, b, g, lo=80, hi=3500, start=0.0, fi=0.35, fo=0.35, r=1.0):   # an ambience bed, g = its RMS
    if b - a < 0.1: return
    x = cut(ref, start, b - a, r)
    if x is not None: x = band(x, lo, hi); put(bed, fade(x / (np.sqrt(np.mean(x ** 2)) + 1e-9), fi, fo), a, g)
PEAKS = {}
def peakat(x, nth=0):   # cached per recording
    k = (id(x), nth)
    if k not in PEAKS: PEAKS[k] = _peakat(x, nth)
    return PEAKS[k]
def _peakat(x, nth=0):   # index of the onset of the nth-loudest moment
    w = SR // 50; e = np.sqrt(box(x ** 2, w)); q = e[::w]; got = []
    for i in np.argsort(q)[::-1]:
        if all(abs(i - p) > 15 for p in got): got.append(i)
        if len(got) > nth: break
    i = got[min(nth, len(got) - 1)] * w; s = i
    while s > max(0, i - SR // 2) and e[s] > 0.25 * e[i]: s -= w // 4
    return max(0, s)
def rec(ref, at, g, dur=0.5, lo=60, hi=4800, nth=0, r=1.0, start=None, fi=0.004, fo=None):   # a recorded hit: onset on `at`
    x = F(ref)
    if x is None: return
    s = peakat(x, nth) if start is None else int(start * SR)
    y = rate(x[s:s + int(dur * r * SR) + 2], r)
    if len(y) > 50: place(fade(pkn(band(y, lo, hi)), fi, min(0.35, dur * 0.45) if fo is None else fo), at, g)
# ---- built sounds (tonal only)
_t = lambda d: np.arange(int(d * SR)) / SR
def modal(fs, dks, amps, dur=0.4):
    t = _t(dur); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / k) for f, k, a in zip(fs, dks, amps)) * np.clip(t / 0.001, 0, 1)
def thump(f=70.0, dur=0.4, dk=0.1): t = _t(dur); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-t / 0.025))) / SR) * np.exp(-t / dk)
def wood(f=420.0): return modal([f, f * 2.3, f * 4.1, f * 6.2], [0.03, 0.018, 0.01, 0.006], [1, 0.7, 0.4, 0.2], 0.2)
def tick(f=2600.0): return modal([f, f * 1.5], [0.007, 0.004], [1, 0.5], 0.05)
def clink(f=1900.0, dur=0.5): return modal([f, f * 1.63, f * 2.27], [0.12, 0.08, 0.05], [1, 0.5, 0.3], dur)
def clang(f=310.0, dur=0.8): return modal([f, f * 2.39, f * 3.9, f * 5.9], [0.22, 0.14, 0.08, 0.05], [1, 0.7, 0.45, 0.3], dur)
def pop(f=420.0, dur=0.1): t = _t(dur); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.8 * (t / dur) ** 0.6)) / SR) * np.sin(np.pi * t / dur)
def squeak(f=1300.0, dur=0.16, up=0.25):
    t = _t(dur); ph = np.cumsum(f * (1 + up * t / dur + 0.03 * np.sin(2 * np.pi * 36 * t))) / SR
    return (np.sin(2 * np.pi * ph) + 0.3 * np.sin(4 * np.pi * ph)) * np.sin(np.pi * t / dur) ** 0.5
def voiced(dur, f0s, seed=3, n=3, vowel=((650, 180), (1050, 240)), glide=0.1, fall=0.3, decay=0.6):   # voices on an open vowel
    rng = np.random.default_rng(seed); t = _t(dur); y = np.zeros(len(t))
    for v in range(n):
        f0 = rng.uniform(*f0s); ph = np.cumsum(f0 * (1 + glide * np.sin(np.pi * t / dur) - fall * t / dur) * (1 + 0.012 * np.sin(2 * np.pi * rng.uniform(4, 6) * t + v))) / SR
        for h in range(1, 18):
            a = (1 / h) * (1 + sum(k * np.exp(-((h * f0 - c) / w) ** 2) for k, (c, w) in zip((3, 1.5), vowel)))
            y += a * np.sin(2 * np.pi * h * ph + v * h) * np.clip((t - rng.uniform(0, 0.02)) / 0.05, 0, 1)
    return pkn(band(y * np.exp(-t / (dur * decay)) * np.clip((dur - t) / 0.08, 0, 1), 90, 3200))
def pea(dur=0.55):   # a referee's pea whistle: two close high tones, trilled by the pea
    t = _t(dur); tr = np.sin(2 * np.pi * 34 * t); y = sum(a * np.sin(2 * np.pi * np.cumsum(f * (1 + 0.012 * tr)) / SR) for f, a in ((2750, 1), (2905, 0.7), (5500, 0.12)))
    return pkn(y * (0.65 + 0.35 * tr) * np.clip(t / 0.02, 0, 1) * np.clip((dur - t) / 0.05, 0, 1))
def crackle(dur, n, lo, hi, seed, out=False):   # dry crackle pings; out=True ripples outwards (dense then sparse, over a widening random pitch range: never a glide)
    rng = np.random.default_rng(seed); y = np.zeros(int((dur + 0.05) * SR))
    for j in range(n):
        u = (j / n) ** 1.3 if out else rng.uniform(0, 1); f = lo + (hi - lo) * rng.uniform(0.35 * (1 - u), 0.5 + 0.5 * u if out else 1); p = modal([f, f * 1.6], [0.006, 0.003], [1, 0.5], 0.03)
        s = int(u * dur * SR); y[s:s + len(p)] += p[:len(y) - s] * rng.uniform(0.5, 1) * (1 - 0.6 * u if out else 1)
    return pkn(y)
# ---- rugby: the crowd
def taps(x, secs=0.9, wet=0.35, n=36, seed=1, hi=2600):   # a stadium's / corridor's echo: scattered fading repeats, darker than the source (no noise)
    rng = np.random.default_rng(seed); y = np.zeros(len(x) + int(secs * SR)); y[:len(x)] = x; d = band(x, 0, hi)
    for k in range(n): u = (k + rng.uniform(0.2, 1)) / n; s = int((0.02 + 0.98 * u) * secs * SR) - 1; y[s:s + len(x)] += d[:len(y) - s] * wet * np.exp(-3.2 * u) * rng.choice((-1, 1)) * 0.5
    return y
def loop(ref, start, dur, r=1.0, xf=0.8):   # a recording looped with crossfades, so a long bed has no seam
    x = F(ref)
    if x is None: return None
    x = rate(x, r); k = min(int(xf * SR), len(x) // 4); n = int(dur * SR) + 1; s = int(start * SR) % max(1, len(x) - 2 * k); y = np.zeros(n + k); p = 0
    while p < n:
        c = x[s:].copy(); a = min(k, len(c) // 3); c[:a] *= np.sqrt(np.linspace(0, 1, a)); c[-a:] *= np.sqrt(np.linspace(1, 0, a)); m = min(len(y) - p, len(c)); y[p:p + m] += c[:m]; p += len(c) - a; s = 0
    return y[:n]
def lift(t0, amt, rise=0.25, hold=0.3, fall=0.9): return (t0, amt, rise, hold, fall)   # the crowd reacts: amt > 0 swells, < 0 hushes; full at t0 + rise
def curve(a, b, base, lifts):   # level over time: base = [(t, level), ...] eased, plus the lifts
    t = np.arange(int((b - a) * 200) + 2) / 200 + a; bt, bl = zip(*base); y = np.interp(t, bt, bl); r = np.zeros(len(t)); h = np.ones(len(t))
    for t0, amt, ri, ho, fa in lifts:
        q = np.clip((t - t0) / ri, 0, 1) * np.clip((t0 + ri + ho + fa - t) / fa, 0, 1); q = q * q * (3 - 2 * q)
        if amt > 0: r = np.maximum(r, amt * q)
        else: h = np.minimum(h, 1 + amt * q)
    u = np.arange(int((b - a) * SR) + 1) / SR + a; return np.interp(u, t, y * h), np.interp(u, t, r * h)
def stadium(a, b, g=1.0, base=None, lifts=(), fi=0.3, fo=0.4, hi=1.0, start=0.0):   # 80,000 people: a wide steady roar + chatter; each lift brings in a second, louder, brighter crowd with single voices in it
    a = max(0.0, a); lv, up = curve(a, b, base or [(a, 1)], lifts); n = len(lv); rms = lambda x, l, h: (lambda y: y / (np.sqrt(np.mean(y ** 2)) + 1e-9))(band(x[:n], l, h * hi))
    # base = two offsets of a packed room's chatter plus distant cheering; lifts = several cheering crowds slowed to sound bigger, and a deep slow one under them.
    # Not used on purpose: see NOT TO REUSE in prototypes/ricks-look/README.md (crowd:160423, crowd:691975, tavern:178525, cheer:400589)
    for ref, st, r, l, h, k0, k1 in (('tavern:651364', 5 + start, 0.86, 110, 1800, 0.034, 0.010), ('tavern:651364', 47 + start, 0.74, 100, 1500, 0.030, 0.006), ('crowd:264377', 1 + start, 0.7, 140, 1500, 0.018, 0.022),
                                 ('crowd:264377', 9, 0.82, 170, 3000, 0.0, 0.045), ('cheer:678541', 1 + start, 0.8, 180, 3000, 0.003, 0.05), ('cheer:480755', 0.3, 0.78, 160, 2600, 0.0, 0.03), ('cheer:678541', 12, 0.66, 110, 1900, 0.0, 0.04)):
        x = loop(ref, st, b - a, r)
        if x is not None: x = taps(x, 1.1, 0.5, 14, int(st * 10), 1800)[:n]; put(bed, fade(rms(np.pad(x, (0, max(0, n - len(x)))), l, h) * (k0 * lv + k1 * up), fi, fo), a, g)
def group(at, g, dur, f=(105, 240), n=12, vowel=((650, 180), (1050, 240)), glide=0.08, fall=0.1, seed=1, spread=0.12, decay=0.8):   # many voices at once on one vowel, each a little early or late
    for j in range(4): place(taps(voiced(dur, f, seed * 7 + j, max(2, n // 4), vowel, glide, fall, decay), 0.7, 0.3, 24, seed + j), at + spread * j / 4, g * 0.42)
AH, OH, OO, EH, AI = ((700, 180), (1100, 240)), ((500, 130), (850, 180)), ((330, 100), (780, 160)), ((560, 150), (1650, 300)), ((620, 200), (1750, 350))
def gasp(at, g, r=1.0): rec('scream:635110', at, g, 1.25 / r, 100, 3300, r=r, start=0.0, fi=0.02)
def groan(at, g, dur=1.3, r=0.78):   # the whole stand's falling "ohhh"
    rec('scream:635110', at, 0.75 * g, dur, 90, 2800, r=r, start=0.0, fi=0.05); group(at + 0.03, 0.8 * g, dur, (120, 230), 12, OH, 0.03, 0.34, 5)
def boo(at, g, dur=1.5, seed=2): group(at, g, dur, (95, 190), 16, OO, 0.02, 0.16, seed, 0.25, 1.3)
def yell(at, g, r=1.0): rec('scream:852536', at, g, 0.28 / r, 120, 3400, start=0.0, r=r, fo=0.1)
def offside(at, g, seed=1):   # angry fans shouting two syllables ("OFF-side!"), scattered so it is shouting, not a chant
    rng = np.random.default_rng(seed)
    for j in range(6):
        t = at + rng.uniform(0, 0.16); f = rng.uniform(140, 290)
        place(voiced(0.16, (f, f * 1.03), seed + j, 2, ((580, 150), (900, 200)), 0.1, 0.05, 0.9), t, 0.24 * g); place(voiced(0.34, (f * 1.12, f * 1.16), seed + 9 + j, 2, AI, 0.08, 0.25, 0.8), t + 0.2, 0.28 * g)
def cheer(at, g, dur=1.8, ref='cheer:678541', start=0.4): rec(ref, at, g, dur, 150, 3200, start=start, fi=0.12, fo=dur * 0.5)
def laugh(at, g, dur=1.0, start=0.8): rec('tavern:467963', at, g, dur, 180, 3200, start=start, fi=0.05, fo=min(0.35, dur * 0.4))
# ---- the game
def whistle(at, g, dur=0.45): place(band(taps(pea(dur), 0.5, 0.22, 16, 3, 3200), 300, 4200), at, g)
def grunt(at, g, f=115, dur=0.24, seed=1, vowel=AH): place(voiced(dur, (f, f * 1.12), seed, 2, vowel, 0.05, 0.4, 0.45), at, g)
def huh(at, g, f=150, dur=0.22, seed=3): place(voiced(dur, (f, f * 1.03), seed, 1, ((560, 160), (1500, 280)), -0.05, -0.45, 1.2), at, g)   # a puzzled rising "eh?"
def grass(at, g, k=0, r=1.0): rec('footsteps_forest:530384', at, g, 0.2, 60, 2600, nth=k % 6, r=r * (0.92 + 0.05 * (k % 3)))
def run(a, b, g, per=0.17, r=1.0):   # studs on turf
    t = a; k = 0
    while t < b: grass(t, g * (1 if k % 2 else 0.8), k, r); place(thump(78 + 9 * (k % 2), 0.12, 0.03), t, 0.45 * g); t += per * (1 + 0.05 * (k % 3 - 1)); k += 1
def body(at, g, k=0): rec('fall:417994', at, 0.8 * g, 0.4, 40, 2600, start=0.24, r=1 + 0.08 * k); place(thump(68 + 6 * k, 0.35, 0.09), at, 0.6 * g); grass(at + 0.02, 0.5 * g, k, 0.8)   # a big man landing on turf
def smack(at, g, k=0): rec('impact:162370', at, 0.7 * g, 0.25, 50, 3500, r=1 + 0.1 * k); rec('impact:477413', at, 0.4 * g, 0.16, 120, 3600, nth=k % 2); place(thump(90, 0.25, 0.06), at, 0.5 * g); rec('impact:799644', at, 0.3 * g, 0.2, 80, 2500, nth=k)
def tackle(at, g, k=0, fall=0.56): smack(at, g, k); grunt(at + 0.03, 0.4 * g, 112 + 14 * (k % 3), 0.26, 3 + k); cloth(at + 0.12, 0.3 * g, 0.3, k); body(at + fall, 0.95 * g, k); grunt(at + fall + 0.03, 0.25 * g, 100 + 12 * k, 0.24, 7 + k)   # the hit, then both men land (the page's dust puff)
def ball(at, g, f=150): place(modal([f, f * 1.9, f * 3.1], [0.06, 0.03, 0.015], [1, 0.45, 0.2], 0.25), at, 0.6 * g); rec('fall:264879', at, 0.45 * g, 0.16, 60, 2200, r=1.3)   # an inflated leather ball: hollow and round
def bounce(at, g, n=3, gap=0.26):
    t = at
    for k in range(n): ball(t, g * 0.68 ** k, 150 + 10 * k); t += gap * 0.74 ** k
def kick(at, g): place(thump(118, 0.22, 0.05), at, 0.9 * g); rec('impact:162370', at, 0.5 * g, 0.2, 60, 3200, r=1.35); ball(at, 0.8 * g, 185); rec('impact:477413', at, 0.3 * g, 0.12, 200, 3800, nth=1)
def pile(at, g, n=4):   # two packs slam together, then heave
    for k in range(n): t = at + 0.075 * k; smack(t, g * (0.95 - 0.1 * k), k); grunt(t + 0.02, 0.32 * g, 98 + 16 * k, 0.3, 11 + k)
def heave(at, g, k=0): group(at, 0.75 * g, 0.42, (92, 135), 8, ((560, 170), (980, 220)), 0.1, 0.25, 20 + k, 0.06, 0.6); cloth(at, 0.35 * g, 0.4, k); grass(at + 0.05, 0.5 * g, k, 0.7)
def cloth(at, g, dur=0.35, k=0): rec('sheets:435293', at, g, dur, 150, 3600, k)
def slapcloth(at, g, k=0): rec('impact:799644', at, g, 0.2, 90, 2600, nth=k)   # a hand on a shirt
def whizz(at, g, dur=0.4, r=1.0, ref='whoosh:614170', nth=0):   # something cutting the air (peak near at + dur/2)
    x = F(ref)
    if x is None: return
    w = int(dur * r * SR); c = peakat(x, nth) + w // 4; s = max(0, c - w // 2); y = rate(x[s:s + w], r); y = pkn(band(y, 150, 3800)); place(y * np.sin(np.pi * np.arange(len(y)) / len(y)) ** 0.8, at, g)
def step(at, g, k=0): rec('footsteps_hard:813622', at, g, 0.28, 80, 2800, nth=k % 4)
# ---- small and funny
def slide(at, g, f0=600, f1=1400, dur=0.35):   # a slide-whistle glide
    t = _t(dur); u = t / dur; ph = np.cumsum((f0 * (f1 / f0) ** u) * (1 + 0.01 * np.sin(2 * np.pi * 6 * t))) / SR; place((np.sin(2 * np.pi * ph) + 0.2 * np.sin(4 * np.pi * ph)) * np.clip(t / 0.03, 0, 1) * np.clip((dur - t) / 0.06, 0, 1), at, g)
def boing(at, g, f=210, dur=0.4): t = _t(dur); place(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.35 * np.exp(-t / 0.2) * np.sin(2 * np.pi * 13 * t))) / SR) * np.exp(-t / 0.13), at, g)
def ding(at, g, f=1320): place(modal([f, f * 2, f * 2.99], [0.3, 0.18, 0.08], [1, 0.4, 0.18], 0.9), at, g)
def wink(at, g): place(pop(700, 0.05), at - 0.02, 0.5 * g); ding(at + 0.03, 0.7 * g, 1760); ding(at + 0.12, 0.45 * g, 2640)
def gulp(at, g, k=0): rec(('gulp:531755', 'gulp:795472')[k % 2], at, g, 0.3, 80, 2500)
def page(at, g, k=0, r=1.0): rec(('paper:257702', 'paper:414555')[k % 2], at, g, 0.4, 150, 4000, nth=k // 2, r=r)
def board(at, g, k=0): place(tick(1500 + 120 * (k % 2)), at, 0.4 * g); place(wood(520 + 60 * (k % 3)), at, 0.5 * g); place(thump(130, 0.12, 0.03), at, 0.35 * g)   # one digit slapping over on the big screen
def stamp(at, g): rec('stamp:470710', at, 0.8 * g, 0.3, 50, 3500); place(thump(82, 0.35, 0.09), at, 0.8 * g); place(wood(260), at, 0.4 * g); rec('stamp:362624', at, 0.35 * g, 0.1, 200, 4000)
def shutter(at, g, k=0): rec('camera:579884', at, 0.7 * g, 0.2, 400, 4500, nth=k % 2, r=0.8); place(tick(1900), at, 0.3 * g); place(tick(1500), at + 0.06, 0.25 * g)
def splat(at, g): rec('bones:655708', at, 0.7 * g, 0.35, 120, 3400, nth=1, r=0.7); place(pop(260, 0.12), at, 0.5 * g); rec('splash:390391', at + 0.01, 0.4 * g, 0.3, 200, 3400, r=0.8); place(thump(120, 0.15, 0.04), at, 0.4 * g)
def zoop(at, g, f=300, dur=0.16): place(pop(f, dur), at, g)
# ---- 048 signature: the invisible LINE: one clean glowing tone (an open fifth, slow shimmer) and its power-down
def glow(a, b, g):   # sweeps in along the grass, then hangs
    t = _t(b - a); env = np.clip(t / 0.3, 0, 1) ** 1.5 * np.clip((b - a - t) / 0.12, 0, 1); y = 0
    for j, (f, k) in enumerate(((330, 1), (495, 0.7), (660, 0.5), (990, 0.28), (1320, 0.14))):
        for d in (-0.6, 0.6): y = y + k * np.sin(2 * np.pi * np.cumsum((f + d) * (1 - 0.35 * np.exp(-t / 0.12))) / SR + j) * (1 + 0.25 * np.sin(2 * np.pi * (3 + 0.7 * j) * t + j))
    place(pkn(y) * env, a, g)
def unglow(at, g, dur=0.75):   # the same tone running down
    t = _t(dur); ph = np.cumsum(np.exp(-2.2 * t / dur)) / SR; y = sum(k * np.sin(2 * np.pi * f * ph) for f, k in ((330, 1), (495, 0.7), (660, 0.5), (990, 0.28)))
    place(pkn(y) * np.clip(t / 0.005, 0, 1) * np.clip((dur - t) / 0.25, 0, 1), at, g); rec('powerdown:238373', at, 0.35 * g, dur, 80, 2500, start=0.3, fo=0.3)
def linehit(at, g): boing(at, 0.5 * g, 330, 0.35); ding(at, 0.4 * g, 990)

# The crowd is ONE continuous bed from first frame to last; its level curve and reactions are keyed to the words.
LIFT = []; BASE = []
def base(t, v, ease=0.25): BASE.extend([(t - ease, BASE[-1][1] if BASE else v), (t, v)])
def react(name, *a, **k): LIFT.append(lift(*a, **k)); cue('crowd: ' + name, a[0])
base(0, 1.0)
# ==== HOOK: the whistle, the shrug, a jab at the ball, the ref's palms, the crowd laughs
ask0, how0, rug0 = WT('hook', 'ask|asks|asked|asking', 0.3), WT('hook', 'how', 0.65), WT('hook', 'rugby|play', 1.0)
react('ohh?', 0.0, 0.55, 0.03, 0.2, 0.6); whistle(0.0, 0.4, 0.24); cue('ref whistle', 0.0); slapcloth(0.1, 0.45, 1); huh(0.2, 0.3, 125); cue('shrug, "eh?"', 0.1)
whizz(ask0 - 0.1, 0.4, 0.26, 1.2); ball(ask0 + 0.1, 0.8); cue('jab at the ball (ask)', ask0); slapcloth(how0 + 0.02, 0.5, 2); huh(how0 + 0.12, 0.28, 165); cue('palms up (how)', how0)
whizz(rug0 - 0.2, 0.35, 0.3); boing(rug0 + 0.05, 0.4); laugh(rug0 + 0.12, 0.4, 0.8); cue('snap to his face, laugh (rugby)', rug0)
# ==== SETTING: crane down the roaring stand; Italy jog in, spoon up; two England players chase one high ball, bang heads, sit down
eig, wat, tea, las, mak, beg = WT('setting', 'eighty', 0), WT('setting', 'watching', 0.25), WT('setting', 'and', 0.33), WT('setting', 'last', 0.55), WT('setting', 'making', 0.68), WT('setting', 'beginners', 1)
base(S('setting'), 1.25); react('80,000 ROAR', eig - 0.25, 1.0, 0.4, wat - eig, 0.9); whizz(eig - 0.15, 0.4, 0.7, 0.7); cheer(eig, 0.3, 1.6); run(eig, tea - 0.1, 0.3, 0.16)
run(tea, mak - 0.1, 0.42, 0.2); cue('Italy jog in (the team)', tea); place(wood(620), las + 0.03, 0.5); zoop(las, 0.35); ding(las + 0.05, 0.25, 1560); cue('wooden spoon (last)', las)
run(mak - 0.08, beg - 0.1, 0.5, 0.15); whizz(beg - 0.75, 0.35, 0.7, 0.8); cue('both chase the high ball (making)', mak); smack(beg - 0.02, 0.85, 1); place(modal([430, 654, 1160], [0.07, 0.04, 0.015], [1, 0.5, 0.3], 0.3), beg - 0.02, 0.5); grunt(beg, 0.3, 125); grunt(beg + 0.05, 0.28, 160, 0.22, 6); cue('heads BONK (beginners)', beg)
body(beg + 0.45, 0.7, 0); body(beg + 0.52, 0.6, 2); bounce(beg + 0.73, 0.6, 3); cue('both sit down, ball bounces off', beg + 0.45)
react('ooh, laughter', beg + 0.02, 0.45, 0.12, 0.3, 0.6); gasp(beg + 0.03, 0.35); laugh(beg + 0.25, 0.35, 0.7)
# ==== SECRET: the rulebook, a finger clean through it
coa, fou, hol, rul = WT('secret', 'coaches', 0.35), WT('secret', 'found', 0.5), WT('secret', 'hole', 0.7), WT('secret', 'rules', 1)
base(S('secret'), 0.7); page(S('secret') + 0.1, 0.5, 0); page(coa, 0.55, 1); page(fou - 0.05, 0.5, 2); cue('pages turn', S('secret') + 0.1); react('hush', hol - 0.3, -0.5, 0.2, 0.3, 0.4)
rec('stamp:362624', hol, 0.35, 0.1, 200, 4000); place(pop(480, 0.11), hol + 0.02, 0.8); page(hol + 0.02, 0.4, 3, 1.2); cue('finger POPS through the page (hole)', hol); ding(rul + 0.05, 0.22, 1760); cue('eye twinkles through (rules)', rul)
# ==== NORMAL: run, tackle, ball laid back, thumbs up
wat3, pla, tak, put3, dow, tot, nor = WT('normal', 'watch', 0), WT('normal', 'player', 0.2), WT('normal', 'tackled', 0.35), WT('normal', 'puts', 0.45), WT('normal', 'down', 0.6), WT('normal', 'totally', 0.85), WT('normal', 'normal', 1)
base(S('normal'), 1.0); whistle(wat3 - 0.04, 0.26, 0.22); run(wat3 + 0.35, tak - 0.05, 0.6, 0.155); react('builds', pla - 0.3, 0.6, 0.6, 0.4, 0.8); cue('England runner pounds in', wat3 + 0.35)
tackle(tak + 0.06, 1.0, 0); cue('TACKLE (tackled)', tak); cloth(put3, 0.35); ball(dow - 0.06, 0.8, 140); cue('ball set down (down)', dow); run(dow + 0.25, tot - 0.05, 0.3, 0.18)
slapcloth(tot + 0.05, 0.35, 1); zoop(tot + 0.2, 0.35, 420); ding(tot + 0.3, 0.35, 1320); cue('ref: thumbs up (totally)', tot + 0.3)
# ==== WRONG SIDE: the passer turns into an Italian
pas, ita, way, on4, sid, bal = WT('wrongside', 'pass', 0.25), WT('wrongside', 'italian', 0.45), WT('wrongside', 'way', 0.65), WT('wrongside', 'on', 0.72), WT('wrongside', 'side', 0.85), WT('wrongside', 'ball', 1)
base(S('wrongside'), 0.9); cloth(pas - 0.25, 0.4, 0.3, 1); whizz(pas - 0.05, 0.4, 0.3, 1.2); slapcloth(pas, 0.4, 2); cue('scrum half swings to pass', pas); react('hush', ita - 0.4, -0.45, 0.25, 0.1, 0.2)
boing(ita, 0.6, 240); zoop(ita - 0.03, 0.4); huh(ita + 0.16, 0.35, 190); cue('Italian pops up (Italian)', ita); gasp(ita + 0.12, 0.45); react('ooh', ita + 0.1, 0.5, 0.2, 0.3, 0.9); run(way, way + 0.35, 0.35, 0.12)
whizz(on4 - 0.1, 0.4, 0.4, 0.8); boing(on4 + 0.22, 0.3, 300); ding(on4 + 0.22, 0.32, 990); ding(on4 + 0.36, 0.25, 990); cue('red arrow drops on him (On)', on4 + 0.22)
for j in range(3): slapcloth(sid + 0.17 * j, 0.25, j)
cue('England point, protest (side)', sid)
# ==== AGAIN: second tackle, then strolling, whistling, waving
tk5, ag5, blu, stl, beh, los = WT('again', 'tackle', 0.1), WT('again', 'again', 0.3), WT('again', 'blue|shirts', 0.4), WT('again', 'strolling', 0.55), WT('again', 'behind', 0.7), WT('again', 'lost', 1)
base(S('again'), 1.0); run(S('again') - 0.15, tk5 + 0.24, 0.45, 0.14); tackle(tk5 + 0.3, 0.95, 1); cue('second TACKLE (just after tackle)', tk5 + 0.3); ding(ag5, 0.3, 990); boing(ag5, 0.3, 240); cue('arrow on the Italian (again)', ag5); react('boos start', ag5, 0.45, 0.4, 1.2, 1.4); boo(ag5 + 0.1, 0.3, 1.4, 3)
for j in range(int((los - blu) / 0.36) + 1): grass(blu + 0.36 * j, 0.42, j, 0.95)
cue('three Italians stroll', blu)
for k, (d, f0, f1) in enumerate(((-0.4, 900, 1250), (0.02, 1250, 1050), (0.46, 1050, 1400), (1.0, 1400, 1150), (1.45, 950, 1300))): slide(stl + d, 0.12, f0, f1, 0.26)
cue('one whistles innocently (strolling)', stl); huh(beh + 0.1, 0.3, 120); huh(los + 0.12, 0.3, 160); cue('England heads turn, "eh?"', beh + 0.1)
# ==== OFFSIDE: the stand screams; the ref waves play on
cro, scr, off6, ref6, pl6, on6 = WT('offside', 'crowd', 0.2), WT('offside', 'screaming', 0.4), WT('offside', 'offside', 0.5), WT('offside', 'referee', 0.7), WT('offside', 'play', 0.9), WT('offside', 'on', 1)
base(S('offside'), 1.3); react('SCREAMS', S('offside') - 0.15, 1.25, 0.4, off6 + 0.35 - S('offside'), 0.45); boo(cro, 0.4, 1.2, 4)
for j, (t, g) in enumerate(((scr - 0.2, 0.55), (scr + 0.28, 0.5), (off6 + 0.05, 0.8), (off6 + 0.42, 0.45))): offside(t, g, 3 + 5 * j); yell(t + 0.05, 0.3 * g, 0.85 + 0.12 * j)
cue('shouts of "offside" (screaming, offside)', scr); base(ref6, 0.7); whistle(ref6 - 0.05, 0.3, 0.2); run(ref6 + 0.1, pl6, 0.4, 0.18); whizz(pl6 - 0.1, 0.6, 0.32, 1.0); whizz(on6 - 0.08, 0.6, 0.34, 0.85); slapcloth(on6 + 0.04, 0.4, 2); cue('ref sweeps his arms (play on)', pl6); boo(on6 + 0.1, 0.4, 0.9, 6)
# ==== ASK: they walk up; the player asks, the ref answers: both lines nearly bare; then the jaw drop
pl7, as7 = WT('ask', 'players', 0.12), WT('ask', 'ask', 0.28); pq = next((q for q in SPOKEN if q[2] == 'player'), None); rq = next((q for q in SPOKEN if q[2] == 'referee'), None)
rq = rq or [WT('ask', "i'm|i", 0.7), E('ask'), '']; pq = pq or [rq[0] - 0.4, rq[0], '']
base(S('ask') + 0.1, 0.8)
for j in range(int(1.05 / 0.17)): grass(S('ask') + 0.17 * j, 0.5, j, 0.9)
cue('three players walk up to him', S('ask'))
for j in range(2): slapcloth(as7 + 0.1 + 0.21 * j, 0.35, j)
huh(as7 + 0.18, 0.22, 125); cue('hands spread (ask)', as7); react('HUSH', pq[0] - 0.5, -0.5, 0.4, rq[1] - pq[0] - 0.02, 0.2); cue('player: "What do we need to do?" (no effects)', pq[0]); cue('referee: "I\'m a referee, not a coach." (no effects)', rq[0])
ro = rq[1]; boing(ro + 0.03, 0.5, 180, 0.35); laugh(ro + 0.05, 0.5, 0.9); groan(ro + 0.07, 0.25, 0.9); react('groan and laugh', ro, 0.5, 0.15, 0.2, 0.7); cue('jaw drop, crowd laughs (after coach)', ro)
# ==== HALF TIME: the screen flips to 10; England trudge off
hal, en8, lo8 = WT('half', 'half', 0.2), WT('half', 'england', 0.6), WT('half', 'losing', 1)
base(S('half') + 0.1, 0.8); whistle(S('half') + 0.06, 0.32, 0.16); cue('half time whistle', S('half'))
for j in range(3): board(hal - 0.06 + 0.07 * j, 0.6, j)
board(hal + 0.16, 1.0, 2); place(thump(70, 0.4, 0.1), hal + 0.16, 0.6); cue('screen: ITALY 7 -> 10 (half)', hal + 0.16)
for j in range(int((NX('half') - en8) / 0.27)): grass(en8 + 0.27 * j, 0.5, j, 0.75); grass(en8 + 0.1 + 0.27 * j, 0.3, j + 2, 0.7)
cue('England trudge off (England)', en8); groan(lo8, 0.5, 1.1, 0.74); react('groan', lo8 - 0.05, 0.5, 0.2, 0.2, 0.9); cue('groan (losing)', lo8)
# ==== MYSTERY: point, innocent hands, rulebook, thin crowd
how9, thi, che = WT('mystery', 'how', 0.2), WT('mystery', 'this', 0.6), WT('mystery', 'cheating', 1)
base(S('mystery') + 0.15, 0.45); whizz(how9 - 0.1, 0.5, 0.26, 1.2); cue('finger points (how)', how9); page(thi - 0.05, 0.45, 1); slapcloth(che - 0.12, 0.35, 1); ding(che + 0.1, 0.28, 1560); cue('innocent grin (cheating)', che)
# ==== THE RUCK: tackle, pile in, heave, the LINE, an Italian bounces off it
bo10, pi10, pu10, ov10, ruk, drw, li10, nob10, cr10 = WT('see', 'both', 0.28), WT('see', 'pile', 0.38), WT('see', 'push', 0.45), WT('see', 'over', 0.5), WT('see', 'ruck', 0.62), WT('see', 'draws', 0.72), WT('see', 'line', 0.8), WT('see', "nobody's|nobody", 0.86), WT('see', 'cross', 1)
base(S('see'), 0.7); hit10 = S('see') + 0.49; run(S('see') - 0.05, hit10 - 0.05, 0.5, 0.14); tackle(hit10, 0.85, 2, 0.5); cue('tackle (You see)', hit10); react('ooh', hit10, 0.35, 0.2, 0.3, 0.7)
run(bo10 - 0.05, pi10, 0.5, 0.1); pile(pi10 + 0.05, 0.9); cue('two packs SLAM together (pile)', pi10 + 0.05); react('surge', pi10, 0.55, 0.3, 1.2, 0.9)
for k, t in enumerate((pu10 + 0.15, ov10 + 0.35, ov10 + 0.95, ruk + 0.05)): heave(t, 0.62 - 0.05 * k, k)
cue('heave, heave (push over)', pu10); react('hush', drw - 0.4, -0.5, 0.4, cr10 - drw, 0.5); glow(drw - 0.05, NX('see') + 0.02, 0.36); whizz(drw - 0.1, 0.4, li10 - drw + 0.25, 0.7); ding(li10 + 0.08, 0.28, 990); cue('the LINE sweeps across the grass (draws ... line)', drw)
for j in range(int((cr10 - 0.4 - nob10 + 0.5) / 0.15)): grass(nob10 - 0.5 + 0.15 * j, 0.45, j)
linehit(cr10 - 0.35, 0.9); huh(cr10 - 0.25, 0.3, 175); cue('Italian runs into it, bounces off (to cross)', cr10 - 0.35); whistle(cr10 + 0.08, 0.32, 0.28); cue('red cross, whistle (cross)', cr10)
# ==== THE LOOPHOLE: both teams lean in, the line lights; Italy step back; the line dies; a stroll round the back
bo11, te11, it11, did, n1, npi, n2, nli, wal, rou, bak = WT('loophole', 'both', 0.2), WT('loophole', 'teams', 0.24), WT('loophole', 'italy', 0.35), WT('loophole', "didn't", 0.42), WT('loophole', 'no', 0.52), WT('loophole', 'pile', 0.55), WT('loophole', 'no', 0.6, 2), WT('loophole', 'line', 0.65), WT('loophole', 'walk', 0.78), WT('loophole', 'round', 0.88), WT('loophole', 'back', 1)
base(S('loophole') + 0.3, 0.7); smack(bo11 + 0.1, 0.5, 1); heave(bo11 + 0.14, 0.5, 2); cue('both sides lean in (both)', bo11 + 0.1); glow(te11 - 0.05, nli + 0.1, 0.17); ding(te11, 0.25, 990); cue('the LINE lights again (teams)', te11)
for j in range(6): grass(it11 + 0.12 + 0.15 * j, 0.5, j, 0.85)
for j in range(2): slapcloth(did + 0.1 + 0.16 * j, 0.3, j)
cue('Italy step back (Italy ... join)', it11); whizz(n1 - 0.05, 0.45, 0.4, 0.9); zoop(npi, 0.4, 340); cue('England lurch forward, nobody there (No pile)', npi); react('hush', npi - 0.1, -0.7, 0.3, max(0.1, wal - npi - 0.1), 0.5)
for j in range(4): place(tick(1300 - 100 * j), n2 + 0.1 * j, 0.3)
unglow(nli + 0.08, 0.6); cue('the LINE flickers, powers down (no line)', nli + 0.08)
for j in range(int((bak + 0.1 - wal + 0.4) / 0.26) + 1): grass(wal - 0.4 + 0.26 * j, 0.58, j, 0.95)
cue('Italian strolls round (They could walk)', wal - 0.4); slide(rou - 0.05, 0.14, 900, 1300, 0.28); slide(rou + 0.3, 0.14, 1300, 1000, 0.24); ding(bak + 0.12, 0.35, 1760); cue('whistling; arrives with a wave (back)', bak + 0.12)
# ==== TUG OF WAR: heaving at a rope nobody holds; England fall over on "never"; Italy laugh
tug, war, oth, nev, rop = WT('analogy', 'tug', 0.2), WT('analogy', 'war', 0.35), WT('analogy', 'other', 0.5), WT('analogy', 'never', 0.68), WT('analogy', 'rope', 1)
base(S('analogy') + 0.2, 0.65)
for k, t in enumerate((S('analogy') + 0.1, tug + 0.08, war + 0.1, oth)): rec('rope:862996', t, 0.5, 0.45, 200, 3000, nth=k, r=0.8 - 0.05 * k, fi=0.05); heave(t, 0.6, k + 3)
cue('rope creaks, heave (tug of war)', tug); react('hush', oth, -0.5, 0.3, 0.15, 0.2); whizz(nev + 0.05, 0.5, 0.5, 0.9); slide(nev + 0.12, 0.2, 1200, 480, 0.42); cue('they topple (never)', nev + 0.1)
for k in range(2): body(nev + 0.62 + 0.13 * k, 0.9 - 0.1 * k, k); grunt(nev + 0.64 + 0.13 * k, 0.28, 110 + 25 * k, 0.22, 30 + k)
rec('rope:391946', nev + 0.7, 0.3, 0.3, 200, 3000, r=0.7); cue('both land on their backs', nev + 0.62); laugh(nev + 0.78, 0.45, max(0.6, rop - nev)); react('laugh', nev + 0.7, 0.4, 0.2, 0.3, 0.7); cue('Italians laugh (picks up the rope)', nev + 0.78)
# ==== THE FIX: lightbulb, a look, burst through the middle, dive, 36-15
sh, wo13, nob13, pi13, ru13, st13, mid, wi13, ea13 = WT('fix', 'second', 0.1), WT('fix', 'work', 0.35), WT('fix', "nobody's|nobody", 0.5), WT('fix', 'pile', 0.57), WT('fix', 'run', 0.65), WT('fix', 'straight', 0.7), WT('fix', 'middle', 0.8), WT('fix', 'win', 0.9), WT('fix', 'easily', 1)
base(S('fix') + 0.2, 0.85); whistle(sh - 0.05, 0.32, 0.36); cue('second half whistle', sh); huh(sh + 0.65, 0.2, 118, 0.3); place(tick(1700), wo13 - 0.02, 0.4); ding(wo13, 0.6, 1480); cheer(wo13 + 0.12, 0.25, 1.0); cue('lightbulb, team cheer (work)', wo13)
whizz(nob13 - 0.05, 0.35, max(0.4, pi13 - nob13), 0.7); ding(pi13 + 0.08, 0.25, 1180); cue('green arrow through the gap (nobody\'s in the pile)', nob13)
dv = mid - 0.12; smack(ru13 - 0.03, 0.4, 0); run(ru13 - 0.05, dv - 0.02, 0.75, 0.14); react('RISES', ru13 - 0.5, 0.95, 0.9, 0.3, 0.5); whizz(ru13 - 0.05, 0.45, 0.4, 1.1); whizz(st13 + 0.1, 0.45, 0.4, 1.2); cue('white bursts through (run)', ru13)
whizz(dv, 0.4, 0.4, 1.0); body(dv + 0.4, 1.0, 1); ball(dv + 0.42, 0.8); grunt(dv + 0.42, 0.3, 120); cue('DIVES over the line (middle)', dv + 0.4); react('ROAR', dv + 0.35, 1.4, 0.25, max(0.3, ea13 + 0.2 - mid), 1.0); cheer(dv + 0.45, 0.55, 2.0)
whistle(wi13 - 0.08, 0.26, 0.28); board(wi13 - 0.04, 0.95, 2); place(thump(70, 0.35, 0.1), wi13 - 0.04, 0.5); cue('FULL TIME 36-15 (win)', wi13)
for j in range(3): grass(ea13 + 0.1 + 0.2 * j, 0.4, j); slapcloth(ea13 + 0.02 + 0.2 * j, 0.3, j)
cue('team jumps (easily)', ea13)
# ==== PAYOFF: heads down; the rulebook torn in two; the red pen; the line is back
los14, but14, bro, rug14, mon, rule, rew, so14, nob, evr, aga = WT('payoff', 'lost', 0.05), WT('payoff', 'but', 0.18), WT('payoff', 'broken', 0.25), WT('payoff', 'rugby', 0.32), WT('payoff', 'months', 0.4), WT('payoff', 'rule', 0.52), WT('payoff', 'rewritten', 0.6), WT('payoff', 'so', 0.7), WT('payoff', 'nobody', 0.75), WT('payoff', 'ever', 0.87), WT('payoff', 'again', 1)
base(S('payoff') + 0.4, 0.7); groan(los14, 0.35, 0.8, 0.74); cue('Italy: heads down (lost)', los14); page(but14 + 0.08, 0.5, 0); cue('rulebook comes up (But)', but14); react('hush', bro - 0.4, -0.6, 0.3, 0.1, 0.3)
rec('paper:731484', bro - 0.04, 0.7, 0.35, 250, 3800, nth=0, r=1.3); rec('crash:669457', bro, 0.45, 0.2, 200, 3800); place(wood(340), bro + 0.02, 0.45); cue('rulebook TEARS in two (broken)', bro); react('cheeky cheer', bro + 0.1, 0.45, 0.2, 0.3, 0.6); cheer(bro + 0.12, 0.4, 1.0); boing(rug14 + 0.1, 0.3)
base(mon + 0.1, 0.4); page(mon - 0.05, 0.5, 0); beds('hospital:451883', mon - 0.1, so14, 0.03, 100, 1400, 20, 0.2, 0.2); cue('the rule card (months later)', mon)
def scrawl(a, b, n, g):   # a fat pen squeaking over card
    for j in range(n): t = a + (b - a) * j / n; rec('paper:332112', t, g, (b - a) / n + 0.05, 250, 3600, nth=j, r=1.5, fi=0.02); place(squeak(700 + 80 * (j % 3), 0.7 * (b - a) / n, 0.3 * (-1) ** j), t, 0.22 * g)
scrawl(rule - 0.05, rule + 0.2, 1, 0.75); cue('red pen: BOTH TEAMS struck out (rule)', rule); scrawl(rew, rew + 0.5, 5, 0.6); cue('red pen writes ONE PLAYER (rewritten)', rew); ding(rew + 0.54, 0.3, 1320)
base(so14, 0.75); hz = nob + 0.28
for j in range(int((hz - so14) / 0.2)): grass(so14 + 0.2 * j, 0.5, j)
cue('Italian strolls in again (so nobody)', so14); glow(nob - 0.1, NX('payoff') + 0.05, 0.4); linehit(hz, 0.95); huh(hz + 0.08, 0.3, 170); cue('the LINE is on: he bounces off (nobody)', hz); run(nob, evr, 0.4, 0.16); whistle(evr - 0.02, 0.42, 0.34); cue('whistle, ref points (ever)', evr); react('cheer', evr, 0.5, 0.2, 0.3, 0.7); slapcloth(aga, 0.3, 1)
# ==== CTA: grin v fury
gen, ch15 = WT('cta', 'genius', 0.3), WT('cta', 'cheating', 1)
base(S('cta') + 0.1, 0.6); ding(gen, 0.45, 1480); cue('coach grins (genius)', gen); boo(ch15 - 0.05, 0.42, 1.0, 9); offside(ch15 + 0.12, 0.35, 41); cue('angry fan (cheating)', ch15); react('last swell', ch15 - 0.1, 0.8, 0.3, 0.6, 0.3); whistle(ch15 + 0.3, 0.3, 0.25)
stadium(0, D_ + 0.2, 1.25, BASE, LIFT, fi=0.01, fo=0.1)

# ---- mouth.json: per-frame voice level for each speaker with a moving mouth (for mouthTrack; the page currently uses wordsTrack)
FPS = 30; nfr = int(D_ * FPS) + 2; spk = {}
for b_ in B:
    for w in b_['words']:
        sp_ = w.get('speaker') or 'narrator'
        if sp_ == 'narrator': continue
        arr = spk.setdefault(sp_, np.zeros(nfr))
        for fr_ in range(int(w['s'] * FPS), min(nfr, int(w['e'] * FPS) + 1)):
            seg = clean[int(fr_ / FPS * SR):int((fr_ + 1) / FPS * SR)]; arr[fr_] = float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0
json.dump({'fps': FPS, 'speakers': {s_: [round(float(min(1, x / (np.percentile(a_[a_ > 0], 95) if (a_ > 0).any() else 1))), 3) for x in a_] for s_, a_ in spk.items()}}, open(f'{here}/mouth.json', 'w'))
# ---- balance and mix
dk = np.zeros(N)   # duck under the characters' spoken lines: the place stays, softer; anything struck nearly disappears
for a, b, _ in SPOKEN: dk[max(0, int((a - 0.12) * SR)):int((b + 0.02) * SR)] = 1
dk = box(dk, int(0.12 * SR)); raw = bed[:N] * (1 - 0.35 * dk) + hit[:N] * (1 - 0.7 * dk); end = int(D_ * SR); k = int(0.12 * SR); out = np.ones(N); out[end - k:end] = np.linspace(1, 0, k); out[end:] = 0   # ends 0.3 s after the last word
def tpk(x, k=4):   # per-sample true-peak magnitude (4x band-limited upsampling)
    Y = np.zeros(len(x) * k // 2 + 1, complex); X = np.fft.rfft(x); Y[:len(X)] = X; return np.abs(np.fft.irfft(Y, len(x) * k) * k).reshape(-1, k).max(1)
def limit(vo, sfx):   # zero-latency limiter: holds what would pass about -1.8 dBTP once the mix is at audio.sh's -14.5 LUFS (so loudnorm is one linear gain)
    W = int(0.0015 * SR)
    hold = lambda x: np.lib.stride_tricks.sliding_window_view(np.pad(tpk(x), W, mode='edge'), 2 * W + 1).max(1)[:N]
    if np.abs(sfx).max() > 1e-6:   # the effects give way first where they land on a loud syllable, so the voice is not dented
        gs = np.clip((10 ** ((lufs(vo + sfx) + 14.5 - 1.8) / 20) - hold(vo)) / (hold(sfx) + 1e-9), 0.4, 1); sfx = sfx * np.minimum(gs, box(gs, W))
    for _ in range(2):
        mix = vo + sfx; thr = 10 ** ((lufs(mix) + 14.5 - 1.8) / 20); p = tpk(mix); p = np.lib.stride_tricks.sliding_window_view(np.pad(p, W, mode='edge'), 2 * W + 1).max(1)[:N]
        gl = np.minimum(1, thr / (p + 1e-9)); gl = np.minimum(gl, box(gl, W)); vo, sfx = vo * gl, sfx * gl
    return vo, sfx
def qa(m):   # tools/qa.py's balance: fit voice.wav into the mix; whatever is left (limiter and de-esser changes too) counts as effects
    g_ = np.dot(clean, m) / np.dot(clean, clean); return lufs(g_ * clean) - lufs(m - g_ * clean)
G = 0.2
print(f'no effects at all: qa.py balance would be {qa(sum(limit(voice * out, 0 * voice))):.2f} LU (ceiling)')
for _ in range(9):   # solve the effects gain so the FINISHED mix has the voice TARGET LU on top
    vo, sfx = limit(voice * out, 0.26 * np.tanh(raw * G / 0.26) * out); d = qa(vo + sfx)
    print(f'  gain {G:.3f}: qa.py balance {d:.2f} LU, true {lufs(vo) - lufs(sfx):.2f} LU')
    if abs(d - TARGET) < 0.05: break
    G *= 10 ** ((d - TARGET) / 14)
mix = vo + sfx
g = 10 ** ((-16 - lufs(mix)) / 20); mix, vo, sfx = mix * g, vo * g, sfx * g
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
for n, x in (('mix', mix), ('sfx', sfx), ('voice', vo)): sf.write(f'{here}/audio.{n}.wav', x[:end].astype(np.float32), SR, subtype='FLOAT')
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); pdb = lambda x: 20 * np.log10(np.abs(x).max() + 1e-9)
for a, b, who in SPOKEN: q = slice(int(a * SR), int(b * SR)); print(f'{who}: {lufs(vo[q]):.1f} LUFS in the mix (whole voice {lufs(vo):.1f}), {db(vo[q]) - db(sfx[q]):.1f} dB over the effects there')
print(f'audio {D_:.2f} s, effects gain {G:.3f}, voice {lufs(vo) - lufs(sfx):.1f} LU over effects')
S = lambda i: B[i]['start']
Gb = lambda i: slice(int(S(i) * SR), int((S(i + 1) if i + 1 < len(B) else D_) * SR))
for i in range(len(B)):
    s = Gb(i); print(f'beat {i:2d} {IDS[i]:9s} {S(i):6.2f}-{s.stop / SR:6.2f}  effects {db(sfx[s]):6.1f} dB rms, {pdb(sfx[s]):6.1f} peak; voice {db(vo[s]):6.1f}; gap {db(vo[s]) - db(sfx[s]):5.1f}')
    for t, n in sorted(CUES):
        if S(i) - 0.15 <= t < s.stop / SR - (0.15 if i + 1 < len(B) else 0) or (i == 0 and t < 0):
            q = slice(max(0, int(t * SR) - 2400), int((t + 0.25) * SR)); print(f'      {t:6.2f}  {n:44s} peak {pdb(sfx[q]):6.1f}  rms {db(sfx[q]):6.1f} dB')
if SUBST: print('stand-ins (id not found, longest in folder used):', ', '.join(sorted(SUBST)))
if MISSING: print('WARNING: no recordings for', ', '.join(sorted(MISSING)), f'under {lib.root}: cues skipped (does EP/assets.txt fetch sfx-v1?)')
