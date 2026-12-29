"""Voice + sound design for the fake blood Short (049). NO MUSIC AT ALL (george, 28 Dec): the dressing room, the stadium and
comic touches. Toolbox (loudness, buses, recorded cues) copied from 045-goalie-mask; rugby sounds shared with 048.
Every cue sits on the picture's own event time from shots_a.js / shots_b.js. Characters' lines are levelled to the narrator and effects duck under them.
Recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx); a cue names its recording by freesound id.
Every cue is keyed to a word by beat id (WT), so a new voice only needs a re-run. If the script is reworded, WT tries the
listed alternatives, then a word at the same place in the beat, and says so on stderr.
Buses: BED (places) and HIT (effects). One gain, solved so the voice sits TARGET LU over the effects, then a soft limit and a
zero-latency peak limiter. No synthesised noise: built sounds are struck tones, glides and voiced vowels; all under ~4.5 kHz.
Signature sound: the DOOR (bang): two knocks in the hook, six rising bangs until it bursts open, the slam, the loudest banging
before the question, then quiet for the cut. Second: the CAPSULE (pop, crunch, squish)."""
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
# ---- 049 signature: the DOOR. One heavy wooden door, bang(k): k 0..1 = how angry; deeper, louder, more rattle, with the corridor behind it
def bang(at, g, k=0.5, n=1, gap=0.21):
    for j in range(n):
        t = at + gap * j; a = g * (0.85 + 0.15 * (j == n - 1)) * (0.6 + 0.4 * k); place(taps(modal([92, 171, 263, 420], [0.11, 0.07, 0.04, 0.02], [1, 0.7, 0.45, 0.25], 0.4), 0.5, 0.25, 18, 5 + j, 1200), t, 0.75 * a)
        rec('impact:708769', t, 0.6 * a, 0.28, 60, 3400, nth=(0, 1, 2, 4)[j % 4], r=0.62); rec('fall:264879', t, 0.6 * a, 0.3, 45, 2000, start=0.0, r=0.85)
        if k > 0.4: rec('metal:508281', t + 0.04, 0.22 * a * k, 0.16, 250, 3400, start=2.04, r=1.1)   # the latch and hinges jump
def snip(at, g): place(tick(2500), at, 0.4 * g); place(tick(3300), at + 0.05, 0.45 * g); place(clink(2300, 0.35), at + 0.05, 0.18 * g); rec('sword:707339', at, 0.3 * g, 0.08, 700, 4500, start=0.08)
def fake(at, g, k=0): place(pop(520, 0.09), at, 0.7 * g); rec('snack:860365', at, 0.55 * g, 0.14, 300, 4000, start=0.8, r=0.8); rec('bones:655708', at + 0.03, 0.55 * g, 0.22, 150, 3200, nth=k, r=0.8)   # the capsule: pop, crunch, squish
def rattle(at, g): [place(clink(2300 + 300 * j, 0.12), at + 0.05 * j, 0.2 * g) for j in range(3)]; place(pop(600, 0.05), at, 0.4 * g)
def crackcomic(at, g): rec('bones:763612', at, 0.6 * g, 0.1, 200, 4000, r=0.6); place(wood(380), at, 0.5 * g)
def room(a, b, g=1.0, start=0.0, crowd=1.0, fi=0.2, fo=0.2):   # the dressing room: a low lamp hum, room air, the stadium through the wall
    beds('hum:432712', a, b, 0.045 * g, 90, 1200, start, fi, fo); beds('hospital:451883', a, b, 0.03 * g, 100, 1400, start + 8, fi, fo)
    if crowd: beds('tavern:651364', a, b, 0.04 * g * crowd, 80, 600, start, fi, fo, 0.8); beds('crowd:264377', a, b, 0.03 * g * crowd, 80, 700, (start * 0.7) % 15, fi, fo, 0.7)
def drip(at, g, f=900): place(pop(f, 0.05), at, g)

# ==== HOOK: knocks on the door, begging, the cutter
beg0, doc0, cut0 = WT('hook', 'begging|begs|beg', 0.35), WT('hook', 'doctor', 0.6), WT('hook', 'cut|cuts', 0.85); end0 = E('hook')
room(0, NX('hook') + 0.1, 1.7, 3, fi=0.01); bang(0.0, 0.8, 0.35, 2, 0.2); cue('DOOR 1: two knocks (first frame)', 0.0); grunt(beg0 - 0.06, 0.3, 175, 0.22, 4, EH); grunt(beg0 + 0.2, 0.25, 160, 0.2, 5, EH)
for j in range(int((cut0 - 0.1) / 0.37)): cloth(0.15 + 0.37 * j, 0.42, 0.26, j)
cue('tugs the doctor\'s sleeve, pleading (begging)', beg0); bang(doc0 - 0.02, 0.65, 0.5, 2, 0.19); cue('DOOR 1: two more (doctor)', doc0)
snip(cut0 + 0.02, 0.95); gasp(cut0 + 0.1, 0.22, 1.25); cue('cutter glints, doctor shocked (cut)', cut0 + 0.02); gulp(end0 - 0.08, 0.45); cue('doctor gulps', end0 - 0.08)
# ==== STAKES: wiped, fake; the door jumps six times (the page's own beats), then bursts open
blo, fak, an1, ban, doo, wan, see, cu1 = WT('stakes', 'blood', 0.12), WT('stakes', 'fake', 0.4), WT('stakes', 'and', 0.45), WT('stakes', 'banging', 0.58), WT('stakes', 'door', 0.72), WT('stakes', 'want', 0.76), WT('stakes', 'see', 0.86), WT('stakes', 'cut', 1)
room(S('stakes'), wan - 0.05, 1.7, 12); rec('sheets:435293', blo - 0.05, 0.45, 0.45, 200, 3400, 1, 1.2); place(squeak(620, 0.18, 0.5), blo + 0.12, 0.2); cue('wipes his mouth (blood)', blo); place(pop(520, 0.08), fak - 0.06, 0.5); rattle(fak - 0.02, 0.9); place(squeak(1150, 0.16, 0.4), fak + 0.18, 0.14); cue('joke capsule packet pops up (fake)', fak)
BG1 = [an1 + 0.04, an1 + 0.34, ban, ban + 0.3, doo - 0.15, doo + 0.12]
for j, t in enumerate(BG1): bang(t, 0.8 + 0.05 * j, 0.4 + 0.11 * j); cue(f'DOOR 2: bang {j + 1}', t)
for j, t in enumerate((an1 + 0.15, ban + 0.1, doo - 0.05)): grunt(t, 0.24, 105 + 22 * j, 0.3, 21 + j)
bu = wan - 0.1; rec('crash:520720', bu, 0.8, 0.35, 70, 3400); place(thump(64, 0.5, 0.13), bu, 0.9); rec('metal:508281', bu + 0.03, 0.35, 0.25, 200, 3400, start=2.04); cue('DOOR 2: BURSTS open (want)', bu)
room(wan - 0.08, NX('stakes') + 0.05, 1.9, 17, 1.4, fi=0.05); step(wan + 0.03, 0.5, 1); step(wan + 0.16, 0.45, 2)
for j, t in enumerate((wan + 0.06, see - 0.12, see + 0.12)): grunt(t, 0.28, 118 + 24 * j, 0.24, 25 + j, (AH, EH, OH)[j])
whizz(see - 0.2, 0.35, 0.3); ding(see, 0.25, 1480); cue('they crowd in, magnifier up (see)', see); step(cu1, 0.35, 3)
# ==== the match: one continuous crowd from SETTING until the dressing room door; levels and reactions keyed to the words
LIFT = []; BASE = []
def base(t, v, ease=0.25): BASE.extend([(t - ease, BASE[-1][1] if BASE else v), (t, v)])
def react(name, *a, **k): LIFT.append(lift(*a, **k)); cue('crowd: ' + name, a[0])
ear, har, lo2, on2, poi, one2, ki2, wi2 = WT('setting', 'earlier', 0.05), WT('setting', 'harlequins', 0.25), WT('setting', 'losing', 0.4), WT('setting', 'one', 0.65), WT('setting', 'point', 0.72), WT('setting', 'one', 0.78, 2), WT('setting', 'kick', 0.85), WT('setting', 'win', 0.95)
base(S('setting') - 0.1, 1.2); whizz(S('setting') - 0.12, 0.5, 0.6, 0.7); react('ROAR, back outside', S('setting') - 0.1, 1.0, 0.3, 0.7, 1.0); cheer(S('setting') + 0.05, 0.3, 1.6); whistle(ear, 0.26, 0.22); run(S('setting') + 0.1, lo2 - 0.2, 0.42, 0.17); grunt(har + 0.1, 0.2, 118); cue('the team charges on (his team, Harlequins)', S('setting') + 0.1)
whizz(lo2 - 0.2, 0.4, 0.4)
for j in range(5): board(lo2 - 0.08 + 0.09 * j, 0.5, j)
cue('big screen 5 - 6 (losing)', lo2); board(on2 - 0.05, 1.0, 2); place(thump(74, 0.35, 0.1), on2 - 0.05, 0.6); cue('"1 POINT BEHIND" (one)', on2); groan(poi, 0.35, 0.8); react('groan', poi - 0.05, 0.4, 0.15, 0.2, 0.6)
kick(ki2 - 0.04, 1.0); whizz(ki2, 0.5, wi2 - ki2 + 0.2, 0.8); cue('imagined KICK (kick)', ki2); ding(wi2 + 0.2, 0.5, 1320); react('rises', ki2 - 0.2, 0.7, 0.5, 0.4, 0.6); cheer(wi2 + 0.12, 0.35, 1.0); cue('through the posts (win)', wi2 + 0.2)
# ==== KICKER: jiggling on the bench; he jogs up, the board, a big palm, his head drops
stu, ben, an3, swa, can3, bk3, on3 = WT('kicker', 'stuck', 0.25), WT('kicker', 'bench', 0.4), WT('kicker', 'and', 0.45), WT('kicker', 'swapped', 0.65), WT('kicker', "can't", 0.78), WT('kicker', 'back', 0.94), WT('kicker', 'on', 1, 2)
base(S('kicker') + 0.1, 0.95)
for j in range(int((an3 - S('kicker') - 0.2) / 0.19)): place(wood(230 + 12 * (j % 2)), S('kicker') + 0.1 + 0.19 * j, 0.22); step(S('kicker') + 0.1 + 0.19 * j, 0.24, j)
cue('foot drumming on the bench', S('kicker') + 0.1); rec('creak:590171', stu, 0.4, 0.45, 200, 3200); rec('snack:860365', stu + 0.05, 0.35, 0.2, 300, 3600, start=0.8, r=0.7); cue('ice pack on the knee, bench creaks (stuck)', stu); slapcloth(ben, 0.35, 1); ball(ben + 0.08, 0.5)
run(an3 - 0.1, swa - 0.35, 0.5, 0.17); cue('he jogs to the touchline (And in rugby)', an3); board(swa - 0.1, 0.9, 1); ding(swa - 0.02, 0.25, 880); cue('board: 10 OFF (swapped)', swa - 0.1); react('oohs', swa, 0.35, 0.3, 0.5, 0.8)
smack(can3 - 0.02, 0.75, 0); slapcloth(can3 - 0.02, 0.5, 2); boing(can3, 0.45, 230); grunt(can3 + 0.04, 0.3, 150, 0.22, 8); cue('PALM stops him (can\'t)', can3); huh(bk3 + 0.1, 0.25, 130, 0.35); slide(bk3 + 0.02, 0.14, 700, 380, 0.4); cue('his face drops (back)', bk3); slapcloth(on3 + 0.1, 0.35, 3)
# ==== LOOPHOLE: the coach's board; bleeding man off, fresh man on, HIGH FIVE
loo, if4, ble, smb, com, cov = WT('loophole', 'loophole', 0.18), WT('loophole', 'if', 0.25), WT('loophole', 'bleeding', 0.5), WT('loophole', 'somebody', 0.6), WT('loophole', 'come', 0.75), WT('loophole', 'cover', 0.88)
base(S('loophole') + 0.1, 0.95); whizz(S('loophole') + 0.1, 0.4, 0.3, 1.1); slapcloth(S('loophole') + 0.25, 0.5, 0); place(wood(480), S('loophole') + 0.25, 0.4); cue('coach flips up his board (Except)', S('loophole') + 0.25); place(wood(620), loo, 0.4); ding(loo, 0.5, 1480); cue('LOOPHOLE ding', loo)
for j in range(int((com - 0.15 - if4) / 0.29)): grass(if4 + 0.29 * j, 0.4, j, 0.85)
grunt(ble - 0.1, 0.28, 150, 0.3, 8)
for j, d in enumerate((0, 0.14, 0.28)): drip(ble + d, 0.35, 700 + 130 * j)
cue('cartoon drips (bleeding)', ble); board(smb - 0.18, 0.65, 0); run(smb - 0.4, com - 0.05, 0.5, 0.16); cue('sub runs on, board up (somebody)', smb); react('cheers him on', com - 0.3, 0.6, 0.4, 0.6, 0.8)
hf = com + 0.08; rec('impact:477413', hf, 0.9, 0.16, 250, 3800); smack(hf, 0.45, 1); place(clink(1500, 0.3), hf, 0.15); cue('HIGH FIVE (come)', hf); run(cov, NX('loophole'), 0.35, 0.2)
# ==== NOBODY'S BLEEDING: pats, hush, facepalm
pr5, nb5, bl5 = WT('nobody', 'problem', 0.3), WT('nobody', "nobody's|nobody", 0.6), WT('nobody', 'bleeding', 1); e5 = E('nobody')
base(S('nobody') + 0.1, 0.85)
for j in range(5): slapcloth(pr5 - 0.1 + 0.17 * j, 0.45, j)
cue('healthy players pat themselves down (problem)', pr5); react('HUSH', nb5 - 0.7, -0.8, 0.45, e5 - nb5 + 0.15, 0.35); cue("near silence (nobody's bleeding)", nb5); rec('impact:477413', bl5 - 0.03, 0.45, 0.14, 200, 3400); slapcloth(bl5 - 0.03, 0.4, 2); cue('coach facepalms (bleeding)', bl5); grunt(e5 + 0.03, 0.25, 100, 0.3, 14)
# ==== CAPSULE: physio's run, shifty looks, the hand-over, a joke shop
phy, sl6, pl6, fk6, cap, fr6, jok, sho = WT('capsule', 'physio', 0.1), WT('capsule', 'slips', 0.3), WT('capsule', 'players', 0.48), WT('capsule', 'fake', 0.6), WT('capsule', 'capsule', 0.75), WT('capsule', 'from', 0.82), WT('capsule', 'joke', 0.92), WT('capsule', 'shop', 1)
base(S('capsule') + 0.3, 0.95); run(S('capsule') + 0.02, sl6 - 0.2, 0.6, 0.15)
for j in range(int((sl6 - 0.2 - phy) / 0.2)): rattle(phy + 0.02 + 0.2 * j, 0.36)
cue('physio runs, bag rattling (physio runs on)', phy); react('dips', sl6 - 0.2, -0.45, 0.3, max(0.2, sho - sl6 - 0.3), 0.5)
for j in range(3): whizz(sl6 - 0.1 + 0.3 * j, 0.28, 0.24, 1.2)
cue('shifty looks left and right (slips)', sl6); cloth(pl6 - 0.35, 0.4, 0.3, 1); slapcloth(pl6, 0.4, 3); place(pop(420, 0.07), pl6 + 0.04, 0.45); cue('capsule passed hand to hand (players)', pl6); place(pop(600, 0.08), fk6 - 0.02, 0.6); ding(fk6 + 0.02, 0.3, 1760); cue('held up: the capsule (fake)', fk6); rattle(cap, 0.5)
place(pop(480, 0.1), fr6 - 0.12, 0.6); rec('snack:850557', fr6 - 0.1, 0.4, 0.4, 300, 3600, start=0.5); cue('packet out (From)', fr6 - 0.12); ding(jok - 0.06, 0.35, 2100); ding(jok + 0.05, 0.3, 1680); cue('shop doorbell (joke)', jok); place(squeak(420, 0.12, 0.6), sho + 0.02, 0.5); place(squeak(640, 0.16, -0.35), sho + 0.17, 0.5); cue('clown nose honk (shop)', sho)
# ==== BITE: sock, up, pop, chew, CRUNCH, two splats
hid, soc, pop7, mo7, bit, red, eve = WT('bite', 'hides', 0.08), WT('bite', 'sock', 0.3), WT('bite', 'pops', 0.4), WT('bite', 'mouth', 0.6), WT('bite', 'bites', 0.72), WT('bite', 'red', 0.8), WT('bite', 'everywhere', 1)
base(S('bite') + 0.1, 0.75); cloth(hid, 0.5, 0.4, 1); cloth(soc - 0.4, 0.45, 0.35, 2); place(squeak(500, 0.16, 0.5), soc - 0.05, 0.28); slapcloth(soc + 0.05, 0.4, 1); cue('tucked in his sock (sock)', soc); whizz(pop7 - 0.1, 0.4, 0.3, 1.2); cue('stands up with it (pops)', pop7)
slide(mo7 - 0.3, 0.16, 500, 1100, 0.28); place(pop(480, 0.1), mo7 + 0.02, 0.85); cue('tossed in, POP (mouth)', mo7 + 0.02); react('hush', mo7 - 0.1, -0.6, 0.3, max(0.05, bit - mo7), 0.15)
fake(bit + 0.0, 1.2, 0); cue('CRUNCH (bites)', bit); splat(red - 0.08, 1.05); cue('SPLAT (Red)', red - 0.08); splat(eve - 0.05, 0.85); cue('SPLAT 2 (everywhere)', eve - 0.05)
for j in range(7): drip(eve + 0.08 + 0.07 * j, 0.42 - 0.04 * j, 520 + 110 * ((j * 3) % 5))
gasp(red + 0.05, 0.55); react('ooh', red + 0.02, 0.6, 0.2, 0.5, 0.8); laugh(eve + 0.15, 0.25, 0.6)
# ==== WINK: he jogs on, the other limps off, the wink, LIVE on the big screen
ki8, jog, bl8, wa8, wn8, tm8, on8, liv = WT('wink', 'kicker', 0.06), WT('wink', 'jogs', 0.12), WT('wink', 'bleeding', 0.32), WT('wink', 'walks', 0.45), WT('wink', 'winks', 0.62), WT('wink', 'teammate', 0.8), WT('wink', 'on', 0.88, 2), WT('wink', 'live', 0.93)
base(S('wink') + 0.1, 1.0); run(S('wink') + 0.02, bl8 - 0.15, 0.55, 0.17); react('CHEER, he is back', ki8, 0.95, 0.4, max(0.2, bl8 - ki8 - 0.5), 0.8); cheer(jog - 0.1, 0.4, 1.4); cue('kicker jogs on (jogs)', jog)
for j in range(int((wn8 - 0.45 - bl8) / 0.27)): grass(bl8 + 0.27 * j, 0.5, j, 0.85)
grunt(wa8, 0.28, 120, 0.4, 16, OO); cue('hams up a limp (walks off)', wa8); react('hush', wn8 - 0.45, -0.65, 0.3, 0.35, 0.5); wink(wn8 + 0.06, 1.0); cue('WINK ding (winks)', wn8 + 0.06); place(pop(560, 0.07), tm8 - 0.12, 0.45); slapcloth(tm8 - 0.1, 0.3, 1); cue('team mate\'s thumbs up (teammate)', tm8 - 0.12)
whizz(on8 - 0.15, 0.4, 0.35); place(fade(modal([1000, 2000], [0.3, 0.05], [1, 0.1], 0.16), 0.004, 0.03), on8 + 0.02, 0.3); wink(on8 + 0.1, 0.7); cue('same wink on the big screen, LIVE beep (On live)', on8 + 0.06)
for j, t in enumerate((liv, liv + 0.22, liv + 0.52)): shutter(t, 0.8, j)
gasp(liv + 0.06, 0.45); react('ooh', liv, 0.55, 0.2, 0.3, 0.7); cue('camera shutters, gasp (live TV)', liv)
# ==== DOOR: the rival doctor, the chase, his line at the door, the SLAM
oth9, isn, buy, he9, c9, but9, sla, shu = WT('door', 'other', 0.08), WT('door', "isn't", 0.18), WT('door', 'buying', 0.24), WT('door', 'he', 0.32), WT('door', 'let', 0.6), WT('door', 'but', 0.8), WT('door', 'slams', 0.93), WT('door', 'shut', 1)
rv = next((q for q in SPOKEN if q[2] == 'rival'), [c9, but9 - 0.1, '']); base(S('door') + 0.1, 0.8); slapcloth(oth9, 0.4, 2); whizz(isn - 0.12, 0.3, 0.3); cue('stern, shakes his head (isn\'t)', isn); huh(buy - 0.05, 0.3, 118, 0.3); whizz(buy - 0.28, 0.35, 0.3); ding(buy + 0.02, 0.3, 1480); cue('magnifier up (buying)', buy)
run(he9 - 0.05, c9 - 0.12, 0.65, 0.135); run(he9 + 0.02, c9 - 0.12, 0.45, 0.15, 0.9); react('laughs, jeers', he9, 0.55, 0.3, max(0.3, c9 - he9 - 0.5), 0.3); laugh(he9 + 0.2, 0.25, 1.0); cue('CHASE (He chases them)', he9)
stadium(S('setting') - 0.12, c9 - 0.02, 1.35, BASE, LIFT, fi=0.12, fo=0.12, start=6); room(c9 - 0.12, NX('door') + 0.05, 1.5, 20, 1.2, fi=0.08); step(c9 - 0.1, 0.45, 1); cue('rival: "Let me see that cut!" (nearly bare)', rv[0])
sl9 = sla + 0.12; step(but9, 0.5, 0); step(but9 + 0.14, 0.5, 2); step(but9 + 0.28, 0.5, 1); rec('metal:426320', sl9 - 0.28, 0.35, 0.28, 250, 3400, r=1.2, fi=0.04); whizz(sl9 - 0.24, 0.45, 0.3, 1.0); cue('hinges, door swinging (door)', sl9 - 0.28)
bang(sl9, 1.3, 1.0); rec('crash:520720', sl9, 0.5, 0.3, 70, 3200); place(thump(58, 0.6, 0.16), sl9, 1.0); cue('DOOR 3: the SLAM (slams)', sl9); grunt(sl9 + 0.12, 0.25, 130, 0.25, 9)
# ==== MYSTERY: the banging builds, then drops away under "cut him"
own, rea, cu10 = WT('mystery', 'own', 0.45), WT('mystery', 'really', 0.7), WT('mystery', 'cut', 0.85); e10 = E('mystery'); a10 = S('mystery') - 0.05
bang(shu + 0.12, 0.85, 0.7); bang(shu + 0.42, 0.95, 0.75); cue('DOOR 3: fists on it (shut)', shu + 0.12)
room(S('mystery') - 0.05, NX('mystery') + 0.05, 1.6, 25, 1.0); bang(a10 + 0.1, 1.0, 0.85); bang(a10 + 0.4, 1.0, 0.9); bang(own, 1.1, 1.0); bang(own + 0.3, 1.1, 1.0); cue('DOOR 4: two (So)', a10 + 0.1); cue('DOOR 4: two, loudest (own)', own)
bang(rea + 0.35, 0.4, 0.2); bang(rea + 0.65, 0.3, 0.1); cue('DOOR 4: fades to a thud (cut him)', rea + 0.35)
for j in range(4): cloth(a10 + 0.2 + 0.5 * j, 0.35, 0.26, j)
place(clink(2300, 0.5), rea - 0.05, 0.25); gulp(e10, 0.5); cue('cutter shakes (really), gulp', rea)
# ==== SEE: the magnifier, NO CUT, it falls apart; he asks again, begs aloud; the doctor does it, for real
no11, wou, fal, so11, ask, doc, doe, rea11 = WT('see', 'no', 0.1), WT('see', 'wound', 0.15), WT('see', 'falls', 0.33), WT('see', 'so', 0.42), WT('see', 'asks', 0.47), WT('see', 'doctor', 0.82), WT('see', 'does|cuts', 0.86), WT('see', 'real', 1); e11 = E('see'); pv = next((q for q in SPOKEN if q[2] == 'player'), [so11 + 1, doc - 0.3, ''])
room(S('see') - 0.05, doc, 1.6, 33, fo=0.35); whizz(no11 - 0.3, 0.4, 0.4, 0.9); place(tick(1500), no11, 0.4); cue('magnifier on a clean lip (no wound)', no11); place(thump(110, 0.18, 0.05), wou, 0.5); place(wood(420), wou, 0.45); place(pop(400, 0.08), wou, 0.4); boing(wou + 0.12, 0.3, 170); cue('NO CUT sign (wound)', wou)
for j in range(6): place(wood(620 - 60 * j), fal + 0.085 * j, 0.45); place(clink(1700 - 120 * j, 0.15), fal + 0.085 * j, 0.12)
rec('crash:520720', fal + 0.35, 0.45, 0.3, 80, 3200, nth=1); slide(fal + 0.1, 0.12, 900, 350, 0.45); cue('the trick clatters apart (falls apart)', fal); cloth(so11, 0.45, 0.35, 2); grunt(ask - 0.05, 0.3, 170, 0.24, 4, EH); bang(ask + 0.1, 0.75, 0.75); bang(ask + 0.4, 0.75, 0.8); cue('DOOR 5: two (asks again)', ask + 0.1); cue('player: "Please, just cut my lip!" (nearly bare)', pv[0])
beds('hum:432712', doc - 0.25, NX('see') + 0.1, 0.035, 90, 900, 50, 0.3, 0.15); cloth(doc - 0.1, 0.25, 0.3, 1); cue('near silence (the doctor)', doc); snip(doe + 0.04, 1.2); place(voiced(0.34, (330, 345), 6, 1, EH, 0.35, 0.15, 0.7), doe + 0.14, 0.55); slapcloth(doe + 0.12, 0.3, 1); cue('SNIP, "ow!" (does it)', doe + 0.04)
rec('sheets:435293', rea11 - 0.16, 0.35, 0.14, 300, 3600, 2, 1.4); place(pop(900, 0.05), rea11, 0.45); ding(rea11 + 0.08, 0.38, 1320); cue('plaster on, thumbs up (real)', rea11)
# ==== ANALOGY: a classroom: cardboard cast, bell, NOT BROKEN, gulp
fk12, bro, arm, sch, thn, act, bre = WT('analogy', 'faking|fake', 0.12), WT('analogy', 'broken', 0.25), WT('analogy', 'arm', 0.3), WT('analogy', 'school', 0.5), WT('analogy', 'then', 0.6), WT('analogy', 'actually', 0.8), WT('analogy', 'break', 0.93)
beds('birds:188371', S('analogy') - 0.1, NX('analogy') + 0.05, 0.02, 400, 3500, 12); beds('tavern:651364', S('analogy') - 0.1, NX('analogy') + 0.05, 0.04, 180, 2400, 20, r=1.3); beds('street:608157', S('analogy') - 0.1, NX('analogy') + 0.05, 0.025, 100, 1200, 20)
rec('paper:414555', fk12 - 0.05, 0.4, 0.3, 250, 3400, r=1.2); place(pop(460, 0.08), fk12, 0.5); cue('cardboard cast held up (faking)', fk12); place(wood(480), bro, 0.5); place(wood(480), bro + 0.13, 0.4); place(wood(520), arm, 0.4); cue('knocks on the cast (broken arm)', bro); rec('bell:353233', sch - 0.02, 0.35, 0.7, 300, 4000, start=0.1); cue('school bell (school)', sch)
page(thn - 0.08, 0.5, 1); place(thump(110, 0.18, 0.05), thn + 0.05, 0.4); place(wood(440), thn + 0.05, 0.45); cue('teacher shows the X-ray: NOT BROKEN (then)', thn); rec('tavern:467963', thn + 0.2, 0.35, 0.8, 250, 3400, start=1.6, r=1.3, fi=0.05); cue('class giggles', thn + 0.2)
for j in range(max(2, int((bre - act - 0.1) / 0.2))): place(tick(1500), act + 0.1 + 0.2 * j, 0.4); place(wood(560), act + 0.1 + 0.2 * j, 0.42)
cue('pen taps on the clipboard (actually)', act); slide(bre - 0.1, 0.18, 1000, 420, 0.3); gulp(bre + 0.12, 0.8, 1); cue('GULP (break)', bre + 0.12)
# ==== MISS: catch, drop, KICK on "game", silence, groan on "misses"
LIFT = []; BASE = []; ki13, all13, he13, win, gam, mis = WT('miss', 'kicker', 0.12), WT('miss', 'all', 0.32), WT('miss', 'he', 0.42), WT('miss', 'win', 0.65), WT('miss', 'the', 0.7, 2), WT('miss', 'misses', 1)
tc = gam + 0.04   # boot on ball in shots_b.js
base(S('miss') - 0.05, 0.95); cheer(ki13, 0.25, 1.0)
for j in range(3): slapcloth(ki13 + 0.3 * j, 0.4, j)
cue('team mates pat his back (the kicker)', ki13); place(pop(560, 0.07), all13 - 0.05, 0.4); cue('thumbs up (all)', all13); whizz(tc - 1.15, 0.35, 0.4); smack(tc - 0.86, 0.45, 0); ball(tc - 0.86, 0.8); cue('catches the ball', tc - 0.86); run(he13, tc - 0.1, 0.32, 0.16); react('RISES', he13 - 0.3, 1.0, max(0.5, tc - he13 - 0.05), 0.0, 0.15)
ball(tc - 0.12, 0.55, 130); kick(tc, 1.35); grunt(tc - 0.02, 0.25, 130); cue('DROP KICK (the game)', tc)
react('holds its breath', tc + 0.05, -0.8, 0.2, max(0.05, mis - tc - 0.45), 0.2); whizz(tc + 0.05, 0.45, max(0.5, mis - tc - 0.15), 0.7); cue('ball in the air, crowd silent', tc + 0.1); whizz(mis - 0.32, 0.45, 0.35, 1.0)
place(thump(95, 0.25, 0.07), mis, 0.5); place(wood(240), mis, 0.45); cue('red cross (misses)', mis); groan(mis + 0.04, 0.85, 1.5, 0.76); groan(mis + 0.12, 0.4, 1.4, 0.66); react('GROAN', mis + 0.02, 0.75, 0.2, 0.3, 1.0); cue('the whole stand GROANS (misses)', mis + 0.04)
# ==== CAUGHT: 5-6 full time; the panel; four photo cards on club, faked, blood, times
on14, th14, inv, fin, bef = WT('caught', 'one', 0.16), WT('caught', 'then', 0.32), WT('caught', 'investigators', 0.38), WT('caught', 'find', 0.45), WT('caught', 'before', 1); PC = [WT('caught', 'club', 0.65), WT('caught', 'faked', 0.72), WT('caught', 'blood', 0.78), WT('caught', 'times', 0.92)]
base(S('caught') + 0.1, 0.8); whistle(S('caught') + 0.1, 0.3, 0.18); whistle(S('caught') + 0.34, 0.32, 0.34); cue('full time whistle (They lose)', S('caught') + 0.1); board(on14 - 0.05, 1.0, 2); place(thump(70, 0.4, 0.1), on14 - 0.05, 0.6); cue('5 - 6 (one point)', on14)
for j in range(3): slapcloth(S('caught') + 0.3 + 0.1 * j, 0.3, j)
stadium(S('miss') - 0.12, th14, 1.3, BASE, LIFT, fi=0.15, fo=0.3, start=3); beds('hospital:451883', th14 - 0.2, NX('caught') + 0.05, 0.06, 90, 1500, 40, 0.3); beds('hum:432712', th14 - 0.2, NX('caught') + 0.05, 0.045, 90, 1200, 60, 0.3)
rec('creak:590171', th14, 0.35, 0.4, 200, 3000, nth=1); whizz(inv - 0.1, 0.3, 0.4); ding(inv + 0.1, 0.25, 1480); cue('investigator peers through a magnifier (investigators)', inv); page(inv + 0.4, 0.5, 1); page(fin, 0.5, 2); cue('papers shuffled (find)', fin)
for j, t in enumerate(PC): whizz(t - 0.14, 0.25, 0.2, 1.4); slapcloth(t, 0.5, j); place(thump(120 - 9 * j, 0.22, 0.05), t, 0.6 + 0.08 * j); place(wood(300 - 18 * j), t, 0.42 + 0.06 * j); page(t, 0.35, j); cue(f'photo card {j + 1} slapped down', t)
for j in range(4): place(pop(420 + 70 * j, 0.05), bef - 0.3 + 0.07 * j, 0.35)
huh(PC[1] + 0.1, 0.25, 125); grunt(PC[3] + 0.15, 0.25, 110, 0.3, 12, OH); cue('cards hop, the panel mutters (before)', bef - 0.3)
# ==== PAYOFF: VERDICT, BANNED, 3 YEARS; then the plaster and the joke packet
bnd, thr, an15, rel, cu15, was, cov15, fk15 = WT('payoff', 'banned', 0.12), WT('payoff', 'three', 0.2), WT('payoff', 'and', 0.3), WT('payoff', 'real', 0.42), WT('payoff', 'cut', 0.47), WT('payoff', 'was', 0.7), WT('payoff', 'covering', 0.82), WT('payoff', 'fake', 1)
beds('hospital:451883', S('payoff') - 0.1, an15, 0.06, 90, 1500, 48, 0.2, 0.2); beds('hum:432712', S('payoff') - 0.1, an15, 0.045, 90, 1200, 70, 0.2, 0.2); step(S('payoff') + 0.08, 0.45, 1); step(S('payoff') + 0.3, 0.4, 2)
stamp(bnd + 0.05, 1.3); cue('BANNED stamp (banned)', bnd + 0.05); groan(bnd + 0.15, 0.18, 0.8, 0.9); stamp(thr - 0.01, 1.0); cue('3 YEARS (three)', thr); huh(thr + 0.25, 0.2, 105, 0.35); cloth(thr + 0.1, 0.35, 0.4, 1)
room(an15 - 0.08, NX('payoff') + 0.05, 1.6, 44, 0.9, 0.2); cloth(rel - 0.4, 0.35, 0.3, 1); place(squeak(900, 0.12, -0.3), rel - 0.08, 0.2); grunt(rel - 0.05, 0.28, 250, 0.16, 15, EH); cue('touches the plaster, "ow" (real)', rel); snip(cu15 + 0.02, 0.55); cue('a small snip (cut)', cu15)
cloth(was - 0.1, 0.35, 0.35, 2); place(pop(520, 0.09), cov15 - 0.1, 0.6); rattle(cov15 - 0.06, 0.6); rec('snack:850557', cov15 - 0.05, 0.35, 0.35, 300, 3600, start=0.5); cue('the joke packet again (covering)', cov15 - 0.1); place(squeak(420, 0.12, 0.6), fk15 + 0.05, 0.4); place(squeak(640, 0.16, -0.35), fk15 + 0.2, 0.4); cue('honk (fake)', fk15)
# ==== CTA: on the pitch, the capsule held out to you, everybody leaning in
yo16, bi16, ca16 = WT('cta', 'you', 0.2), WT('cta', 'bitten|bite', 0.5), WT('cta', 'capsule', 1); e16 = E('cta')
stadium(S('cta') - 0.1, D_ + 0.2, 1.3, [(S('cta'), 0.9)], [lift(yo16, 0.4, 0.4, 0.5, 0.5), lift(e16 - 0.1, 0.5, 0.15, 0.4, 0.1)], fi=0.12, fo=0.05, start=9); whizz(S('cta') - 0.02, 0.45, 0.4, 0.9); place(pop(480, 0.09), yo16 + 0.1, 0.5); ding(yo16 + 0.12, 0.35, 1760); cue('capsule held out (you)', yo16)
place(tick(1400), bi16, 0.4); rattle(bi16, 0.6); cue('capsule jumps (bitten)', bi16); gulp(ca16 - 0.05, 0.35); rattle(ca16 + 0.1, 0.8); cue('capsule jumps (capsule)', ca16 + 0.1); fake(e16 + 0.06, 0.9, 1); cue('CRUNCH, last sound', e16 + 0.06)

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
