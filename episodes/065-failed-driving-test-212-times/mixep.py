"""Voice + recorded CC0 sound design for the made-up driving test story (065). NO MUSIC (george, 28 Dec): place ambience and effects only.
Picture times come from events.json (written by dump_events.cjs from the page: shot starts S, impacts K, spoken words are read here with WT), so sound and
picture cannot drift. BED (places) and HIT (effects) share one gain, solved so the voice sits TARGET LU over them; soft limit, then a zero-latency limiter.
Signature sounds: her little car's ENGINE and SQUEAL, the CRASH with a hubcap that rolls away, and the DUCKS."""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sfxlib import Sfx
SR = 48000; TARGET = 9.5
here = sys.argv[1]; lib = Sfx(SR, seed=65, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
B = json.load(open(f'{here}/timeline.json'))['beats']
def _w(s): return s.replace('’', "'").replace('-', '').strip('.,!?:;"“”').lower()
def WT(bi, word, n=1, end=False):
    ws = B[bi]['words']
    for exact in (True, False):
        c = 0
        for w in ws:
            x = _w(w['w'])
            if x == word or (not exact and len(word) >= 4 and x.startswith(word[:5])):
                c += 1
                if c == n: return w['e'] if end else w['s']
    print(f'mixep: WARNING word {word!r} (n={n}) not in beat {bi}; using the beat start', file=sys.stderr)
    return ws[0]['s']
S = lambda i: B[i]['start']
E = lambda i: B[i]['words'][-1]['e']
D_ = E(-1) + 0.3   # the page's DURATION (0.3 s after the last word)
voice, vsr = sf.read(f'{here}/voice.wav', dtype='float32', always_2d=True); voice = voice.mean(1)
if vsr != SR: voice = np.interp(np.arange(int(len(voice) * SR / vsr)) * vsr / SR, np.arange(len(voice)), voice)
def smooth(n):   # the next length with only small factors: FFTs of odd lengths are 50 times slower
    while True:
        m = n
        for p in (2, 3, 5, 7):
            while m % p == 0: m //= p
        if m == 1: return n
        n += 1
N = smooth(max(len(voice), int((D_ + 0.5) * SR))); voice = np.pad(voice, (0, N - len(voice)))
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
def level(v):   # every speaker's line to the narrator's loudness (character lines come out louder or quieter), short ramps in the gaps
    runs = []; W_ = [w for b in B for w in b['words']]
    for w in W_:
        sp = w.get('speaker', 'narrator')
        if runs and runs[-1][0] == sp and w['s'] - runs[-1][2] < 0.09: runs[-1][2] = w['e']
        else: runs.append([sp, w['s'], w['e']])
    q = lambda r: lufs(np.pad(v[int(r[1] * SR):int(r[2] * SR)], SR // 4)); ref = np.median([q(r) for r in runs if r[0] == 'narrator']); g = np.ones(len(v))
    for r in runs: g[max(0, int((r[1] - 0.04) * SR)):int((r[2] + 0.04) * SR)] = 10 ** (np.clip(ref + (0.5 if r[0] != 'narrator' else 0) - q(r), -8, 8) / 20)
    return v * box(g, int(0.03 * SR))
voice = level(voice); voice = voice * 10 ** ((-22 - lufs(voice)) / 20); clean = voice; voice = deess(voice)
# ---- buses, slices
bed = np.zeros(N + 8 * SR); hit = np.zeros(N + 8 * SR); top = np.zeros(N + 8 * SR); CUES = []; MISSING = set(); SUBST = set()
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
def band(x, lo=0, hi=20000):
    n = smooth(len(x) + 480); X = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / SR)
    w = np.clip((f - lo * 0.7) / max(1, lo * 0.3), 0, 1) if lo else np.ones_like(f)
    return np.fft.irfft(X * w * np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1), n)[:len(x)]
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
def peakat(x, nth=0):   # index of the onset of the nth-loudest moment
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
def clink(f=1900.0, dur=0.5): return modal([f, f * 1.63, f * 2.27], [0.12, 0.08, 0.05], [1, 0.5, 0.3], dur)
def voiced(dur, f0s, seed=3, n=3, vowel=((650, 180), (1050, 240)), glide=0.1, fall=0.3, decay=0.6):   # voices on an open vowel
    rng = np.random.default_rng(seed); t = _t(dur); y = np.zeros(len(t))
    for v in range(n):
        f0 = rng.uniform(*f0s); ph = np.cumsum(f0 * (1 + glide * np.sin(np.pi * t / dur) - fall * t / dur) * (1 + 0.012 * np.sin(2 * np.pi * rng.uniform(4, 6) * t + v))) / SR
        for h in range(1, 18):
            a = (1 / h) * (1 + sum(k * np.exp(-((h * f0 - c) / w) ** 2) for k, (c, w) in zip((3, 1.5), vowel)))
            y += a * np.sin(2 * np.pi * h * ph + v * h) * np.clip((t - rng.uniform(0, 0.02)) / 0.05, 0, 1)
    return pkn(band(y * np.exp(-t / (dur * decay)) * np.clip((dur - t) / 0.08, 0, 1), 90, 3200))
# ---- shared helpers for this Short
def shape(ref, a, b, pts, lo=120, hi=3200, start=0.0, r=1.0, bus=None):   # a recording from a to b under an envelope [(time, gain RMS), ...]: swells, hushes, a rising boo
    if b - a < 0.1: return
    x = cut(ref, start, b - a, r)
    if x is None: return
    x = band(x, lo, hi); x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9); t = a + np.arange(len(x)) / SR; p = sorted(pts)
    put(bed if bus is None else bus, fade(x * np.interp(t, [q[0] for q in p], [q[1] for q in p]), 0.03, 0.08), a, 1.0)
def whizz(at, g, dur=0.4, r=1.0, ref='whoosh:614170', nth=0):   # something cutting the air (peak near at + dur/2)
    x = F(ref)
    if x is None: return
    w = int(dur * r * SR); c = peakat(x, nth) + w // 4; s = max(0, c - w // 2); y = rate(x[s:s + w], r); y = pkn(band(y, 150, 4200)); place(y * np.sin(np.pi * np.arange(len(y)) / len(y)) ** 0.8, at, g)
def gasp(at, g, r=1.0): rec('scream:635110', at, g, 1.25 / r, 100, 3500, r=r, start=0.0, fi=0.02)
def steps(at, n, per, g, ref='footsteps_hard:813622', hi=2600, r=1.0, k0=0):
    for j in range(n): rec(ref, at + j * per, g * (0.85 + 0.15 * (j % 2)), min(0.3, per), 80, hi, (j + k0) % 5, r)
_pk, _pc = peakat, {}
def peakat(x, nth=0):   # remembered per recording: the search over a long file is the slow part
    if (id(x), nth) not in _pc: _pc[id(x), nth] = _pk(x, nth)
    return _pc[id(x), nth]
# ---- places
def highwind(a, b, g=1.0, start=0.0, fi=0.35, fo=0.35, r=1.0): beds('wind:844604', a, b, 0.045 * g, 90, 1300, start, fi, fo, r); beds('wind:579250', a, b, 0.016 * g, 300, 2200, 30 + start, fi, fo, 0.8)
def murmur(a, b, g=1.0, start=0.0, hi=950, r=0.62, fi=0.35, fo=0.35):   # people talking, slowed and muffled until no word comes through
    beds('tavern:651364', a, b, 0.045 * g, 110, hi, start, fi, fo, r); beds('tavern:651364', a, b, 0.03 * g, 110, hi * 0.9, start + 31, fi, fo, r * 0.9)
def hillcrowd(a, b, g=1.0, start=0.0, fi=0.35, fo=0.35):   # a packed grandstand in the snow, some way off: excited, not roaring
    murmur(a, b, 0.9 * g, start, 1100, 0.66, fi, fo); beds('cheer:678541', a, b, 0.03 * g, 200, 1900, start % 20, fi, fo, 0.82); beds('crowd:264377', a, b, 0.014 * g, 250, 1700, (start * 1.7) % 18, fi, fo, 0.75)
def roar(a, peak, b, g, start=0.0):   # the stand erupts: rises to `peak`, dies by b
    e = lambda q: [(a, 0.0), (peak, q), (peak + 0.4 * (b - peak), 0.7 * q), (b, 0)]
    shape('cheer:480755', a, b, e(0.12 * g), 200, 3200, (0.6 + start) % 6, 0.9); shape('cheer:678541', a, b, e(0.12 * g), 200, 3000, (1 + 2 * start) % 18, 0.92)
    shape('crowd:264377', a, b, e(0.1 * g), 200, 3000, (8 + start) % 16, 0.88); shape('crowd:651646', a, b, e(0.05 * g), 80, 2400, 0.2, 0.9)
def clap(a, b, g, start=5.5): beds('crowd:811103', a, b, 0.05 * g, 250, 2800, start, 0.2, 0.35)
def aww(at, g, k=0, dur=1.0): r = (0.95, 0.89, 0.83)[k]; rec('scream:635110', at, 0.8 * g, dur, 90, 3000, r=r, start=0.0, fi=0.06); place(voiced(max(0.3, dur - 0.1), (150 * r, 250 * r), 40 + k, 9, glide=0.03, fall=0.32), at + 0.03, 0.2 * g)
def lab_(a, b, g): beds('hum:432712', a, b, 0.03 * g, 60, 380, 5)
# ---- effects
def snowsteps(at, n, per, g, k0=0): steps(at, n, per, g, 'footsteps_forest:452064', 2800, 1.1, k0)
def whoomph(at, g, k=1.0): place(thump(58 * k, 0.55, 0.14), at, g); rec('fall:417994', at, 0.75 * g, 0.5, 40, 2200); rec('fall:667391', at, 0.7 * g, 0.4, 45, 3000, r=0.85); rec('footsteps_forest:452064', at + 0.01, 0.4 * g, 0.3, 150, 3000, 2, 0.8)
def slam(at, g, f=300.0): place(wood(f), at, 0.55 * g); place(thump(80, 0.3, 0.08), at, 0.6 * g); rec('impact:708769', at, 0.7 * g, 0.25, 120, 4600, 0, 0.85); rec('fall:667391', at, 0.5 * g, 0.3, 50, 2600)
def tap(at, g, k=0, f=420.0): place(wood(f), at, 0.35 * g); rec('impact:708769', at, 0.7 * g, 0.12, 150, 4600, k % 6, 1.05)
def shine(at, g): place(clink(2100, 0.6), at, 0.5 * g); place(clink(3150, 0.5), at + 0.07, 0.3 * g)
def stampdown(at, g): rec('stamp:470710', at, 0.9 * g, 0.4, 50, 4500); place(thump(78, 0.35, 0.09), at, 0.8 * g); rec('stamp:362624', at, 0.4 * g, 0.12, 200, 4500)
def skis(a, b, g0, g1, n0=9.0, n1=26.0, seed=0):   # skis in an ice track: real snow-crunch grains closer and closer together over a low rumble, faster and higher as he speeds up
    t = a; j = seed; n = b - a
    while t < b - 0.02:
        u = (t - a) / n; g = g0 + (g1 - g0) * u; rec('footsteps_forest:452064', t, g * (0.8, 0.55, 0.7, 0.5)[j % 4], 0.1, 200, 3600, j % 9, 1.1 + 0.7 * u, fi=0.012, fo=0.05)
        if j % 3 == 0: rec('ice:843138', t, 0.45 * g, 0.1, 400, 4200, j % 7, 1.2 + 0.6 * u, fi=0.01, fo=0.05)
        t += 1 / (n0 + (n1 - n0) * u); j += 1
    shape('thunder:319568', a, b, [(a, 0.1 * g0), (b, 0.16 * g1)], 50, 700, 51, 2.2, hit)
def spray(a, b, g): shape('footsteps_forest:452064', a, b, [(a, 0.16 * g), (a + 0.3 * (b - a), 0.12 * g), (b, 0)], 250, 3600, 58, 1.7, hit); shape('wind:579250', a, b, [(a, 0.07 * g), (b, 0)], 500, 3400, 60, 1.3, hit)
def gust(a, peak, b, g, r=1.0, start=20.0, hi=2000): shape('wind:844604', a, b, [(a, 0.02 * g), (peak, 0.13 * g), (b, 0.02 * g)], 90, hi, start, r); shape('wind:579250', a, b, [(a, 0.005 * g), (peak, 0.05 * g), (b, 0.005 * g)], 300, 2600, start, r)
def flap(at, g, dur=0.3, k=0): rec('sheets:435293', at, g, dur, 150, 3600, k, 1.2)
def bedspring(at, g, k=0): rec('bed:251449', at, g, 0.3, 200, 4500, k, 0.9); place(thump(95, 0.2, 0.05), at, 0.35 * g)

# ---- the racing engine
class Engine:   # a recording mapped onto its own firing cycle, so it can be replayed at any speed without a loop you can hear
    def __init__(self, ref, a, b, f0, tol=0.12, lo=60):
        x = F(ref); self.ok = x is not None and ref not in SUBST
        if not self.ok: return
        x = band(x[int(a * SR):int(b * SR)], lo, 9000); w = int(0.09 * SR); hop = int(0.02 * SR); T, P = [], []; f = f0
        for s in range(0, len(x) - w, hop):   # follow the pitch by autocorrelation near the last value
            y = x[s:s + w] * np.hanning(w); c = np.fft.irfft(np.abs(np.fft.rfft(y, 2 * w)) ** 2)[:w]; L = np.arange(int(SR / f / (1 + tol)), int(SR / f / (1 - tol)) + 1)
            f = 0.6 * f + 0.4 * SR / L[np.argmax(c[L])]; T.append(s + w // 2); P.append(f)
        ph = np.cumsum(np.interp(np.arange(len(x)), T, P)) / SR; self.K = 512; n = int(ph[-1]); g = np.arange(n * self.K) / self.K; self.y = np.interp(g, ph, x); self.n = n
        e = np.sqrt(box(self.y ** 2, 4 * self.K)); self.y = self.y / (e + 0.1 * e.max())
    def play(self, f, seed=0, span=14):   # f = cycles per second at every sample
        if not self.ok: return np.zeros(len(f))
        ph = np.cumsum(f) / SR; out = np.zeros(len(f)); rng = np.random.default_rng(seed); span = min(span, self.n // 2); h = span / 2; k = -1
        while k * h < ph[-1]:   # overlapping grains of whole cycles, each from a random place in the recording, all in phase
            i, j = np.searchsorted(ph, [k * h, k * h + span]); u = ph[i:j] - k * h; c = int(rng.integers(0, self.n - span))
            out[i:j] += np.interp((c + (k * h) % 1 + u) * self.K, np.arange(len(self.y)), self.y) * np.sin(np.pi * u / span) ** 2; k += 1
        return out
V8 = Engine('tyre:101347', 23.9, 25.6, 78.0); HORN = Engine('truck:653001', 0.7, 1.5, 174.5, 0.05)
def motor(f, bright=0.5, seed=0):   # f = revs as a pitch in Hz (idle ~75, screaming ~330)
    f = np.asarray(f) * (1 + 0.006 * np.sin(2 * np.pi * 23 * np.arange(len(f)) / SR)); return pkn(band(V8.play(f, seed) + 0.45 * V8.play(f * 2, seed + 9) + bright * (1.2 * HORN.play(f, seed + 3) + 1.3 * HORN.play(f * 2, seed + 5)), 130, 4200))
def engine(a, b, g, f, bright=0.4, seed=0, fi=0.08, fo=0.12):   # a car you ride with or stand beside: f = [(time, pitch), ...], g a gain or [(time, gain), ...]
    n = int((b - a) * SR)
    if n < 2000: return
    t = a + np.arange(n) / SR; p = np.interp(t, [q[0] for q in f], [q[1] for q in f]); y = motor(p, bright, seed)
    if not np.isscalar(g): y = y * np.interp(t, [q[0] for q in g], [q[1] for q in g]); g = 1.0
    place(fade(y, fi, fo), a, g)

EV = json.load(open(f'{here}/events.json')); SH = EV['shots'] + [D_]; K = EV['kicks']
# ---- cars
def squeal(at, g, dur=0.8, r=1.0): rec('tyre:101347', at, g, dur, 350, 3600, r=r, start=25.85, fi=0.05, fo=dur * 0.4)
def drive(a, b, g=0.3, lo=105, hi=150, seed=0, bright=0.25): engine(a, b, g, [(a, lo), (a + 0.6 * (b - a), hi), (b, hi * 1.04)], bright, seed, 0.06, 0.1)
def idle(a, b, g=0.13, seed=0, f=72): engine(a, b, g, [(a + 0.11 * i, f + (4, -4, 2, -5, 5)[i % 5]) for i in range(int((b - a) / 0.11) + 1)], 0.12, seed, 0.1, 0.15)
def hubcap(at, g, k=0):   # a wheel trim rolls off and settles: rings closer and closer together
    t = at; d = 0.17
    for j in range(9): place(modal([1180 + 40 * k, 1890, 2740], [0.09, 0.06, 0.04], [1, 0.6, 0.35], 0.25), t, g * 0.8 ** j); t += d; d *= 0.8
def glass(at, g, k=0): rec('crash:520720', at, g, 0.7, 700, 5200, k % 3, 1.0 + 0.06 * k); 
def smash(at, g, k=0, trim=True):   # metal into something solid
    place(thump(62, 0.45, 0.12), at, 0.9 * g); rec('crash:343164', at, 0.9 * g, 0.9, 60, 4600, 0, (1.0, 1.1, 0.92, 1.05)[k % 4]); rec('impact:477413', at, 0.6 * g, 0.35, 60, 3200, k % 3); rec('metal:508281', at + 0.03, 0.4 * g, 0.5, 200, 4200, k % 3, 0.9)
    if trim: hubcap(at + 0.35, 0.16 * g, k)
def boxes(at, g, k=0):   # wood and fruit coming down
    rec('fall:667391', at, 0.7 * g, 0.5, 60, 3600, 0, 1.05)
    for j in range(7): place(wood(300 + 47 * ((j * 3 + k) % 7)), at + 0.05 + 0.075 * j, 0.32 * g); rec('impact:799644', at + 0.22 + 0.09 * j, 0.36 * g, 0.12, 80, 2600, j % 6, 0.9 + 0.05 * j)
def spl(at, g, k=0): rec('splash:454337', at, g, 1.6, 120, 5200, 0, (0.85, 1.0, 0.75)[k % 3]); rec('splash:390391', at + 0.06, 0.7 * g, 1.2, 150, 5200, 0, 0.9)
def honk(at, g, d=0.3, f=370.0): t = _t(d); y = sum(np.sin(2 * np.pi * f * m * h * t + h) / h ** 0.8 for m in (1, 1.26) for h in range(1, 8)); place(pkn(band(y, 200, 3000)) * np.clip(t / 0.02, 0, 1) * np.clip((d - t) / 0.05, 0, 1), at, g)
def tick(at, g): place(modal([1750, 3200], [0.012, 0.008], [1, 0.5], 0.06), at, g); rec('click:546974', at, 0.5 * g, 0.06, 500, 4600)
def quack(at, g, f=310.0, d=0.16):   # a duck: a nasal, falling reed tone
    t = _t(d); ph = np.cumsum(f * (1.12 - 0.35 * t / d)) / SR; y = sum(np.sin(2 * np.pi * h * ph) * (np.exp(-((h * f - 1150) / 420) ** 2) + 0.6 * np.exp(-((h * f - 2300) / 500) ** 2) + 0.12) for h in range(1, 14)); place(pkn(y) * np.clip(t / 0.012, 0, 1) * np.clip((d - t) / 0.05, 0, 1) * (1 + 0.35 * np.sin(2 * np.pi * 52 * t)), at, g)
def peep(at, g, f=3100.0): t = _t(0.07); place(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.25 * np.sin(np.pi * t / 0.07))) / SR) * np.sin(np.pi * t / 0.07), at, g)
def town_(a, b, g=1.0, st=0.0): beds('birds:402381', a, b, 0.016 * g, 1500, 4800, 5.5 + st); beds('wind:579250', a, b, 0.012 * g, 200, 1500, 20 + st); murmur(a, b, 0.42 * g, st, 850)
def yard(a, b, g=1.0, st=0.0): beds('wind:844604', a, b, 0.03 * g, 90, 1100, 30 + st); beds('wind:579250', a, b, 0.012 * g, 250, 1800, 60 + st); beds('hum:432712', a, b, 0.012 * g, 60, 300, 20)
def fountain(a, b, g=1.0, st=0.0): beds('water:645909', a, b, 0.03 * g, 300, 3600, st)
def roll(a, b, g): shape('thunder:319568', a, b, [(a, 0.05 * g), (b, 0.05 * g)], 60, 600, 51, 2.4, hit)
def gate_(a, b, g=1.0): shape('metal:172411', a, b, [(a, 0.05 * g), (0.5 * (a + b), 0.08 * g), (b, 0.03 * g)], 120, 2800, 0.5, 0.8, hit); shape('creak:478667', a, b, [(a, 0.04 * g), (b, 0.02 * g)], 200, 2600, 1, 0.7, hit); slam(b, 0.5 * g, 170)

# ==== 0 HOOK: through the fruit stall on frame 0; the stamp; four of the 212; on purpose
town_(0, SH[7] + 0.1, 0.9, 3); smash(0.02, 1.3, 0); boxes(0.04, 1.3); drive(0, SH[1], 0.4, 120, 165); squeal(0.05, 0.4, SH[1]); gasp(0.1, 0.4); cue('CRASH through the fruit stall (frame 0)', 0.02)
stampdown(SH[1] + 0.2, 1.2); idle(SH[1], SH[2], 0.1); cue('FAIL stamp', SH[1] + 0.2)
for i in range(4):
    a, b, h = SH[2 + i], SH[3 + i], SH[2 + i] + 0.13; squeal(a, 0.45, min(0.3, b - a), 1 + 0.08 * i); smash(h, 1.0 + 0.08 * i, i, i == 3); (hubcap(h + 0.08, 0.25, 2) if i == 0 else glass(h, 0.5, i) if i == 1 else boxes(h, 0.6, 2) if i == 2 else rec('fall:417994', h, 0.7, 0.5, 60, 3600)); cue(f'crash {i + 1} of four', h)
idle(SH[6], SH[7], 0.14, 2, 64); shine(WT(0, 'purpose') - 0.1, 0.35); cue('she winks (purpose)', WT(0, 'purpose') - 0.1)
for j in range(3): rec('metal:508281', SH[6] + 0.3 + 0.55 * j, 0.14, 0.3, 200, 2600, j, 0.8)
# ==== 1 the same street, something new
town_(SH[7], SH[9] + 0.1, 1.0, 14); drive(SH[7], SH[8], 0.34, 100, 150, 1); roll(SH[7], SH[8], 1); shape('cheer:678541', SH[7], SH[8], [(SH[7], 0.02), (SH[8], 0.05)], 200, 2400, 3); honk(SH[7] + 0.5, 0.16, 0.16); honk(SH[7] + 0.72, 0.16, 0.3)
h = K[4][0]; drive(SH[8], h, 0.36, 135, 170, 2); squeal(h - 0.45, 0.6, 0.5); smash(h, 1.35, 1); glass(h + 0.04, 1.0, 1); slam(h + 0.5, 0.8, 190); rec('bell:353232', h + 0.55, 0.22, 0.6, 600, 4500); gasp(h + 0.1, 0.5); steps(SH[8] + 0.05, 7, 0.16, 0.4); cue('CRASH into the phone box (smashes)', h)
# ==== 2 stall, fountain, driving school
town_(SH[9], SH[12] + 0.1, 0.9, 25)
h = K[5][0]; drive(SH[9], h, 0.36, 130, 160, 3); squeal(h - 0.3, 0.5, 0.35); smash(h, 1.1, 2, False); boxes(h + 0.03, 1.4, 3); gasp(h + 0.12, 0.4, 1.1); cue('fruit stall', h)
h = K[6][0]; fountain(SH[10] - 0.05, SH[11], 1.2); drive(SH[10], h, 0.36, 130, 165, 4); smash(h, 1.0, 3, False); spl(h + 0.05, 1.5); shape('water:645909', h, SH[11] + 0.1, [(h, 0.02), (h + 0.3, 0.14), (SH[11] + 0.1, 0.05)], 200, 4600, 8, 1.2, hit); cue('FOUNTAIN', h)
h = K[7][0]; drive(SH[11], h, 0.36, 130, 165, 5); smash(h, 1.4, 0); rec('fall:417994', h + 0.02, 1.1, 0.9, 50, 4000); glass(h + 0.06, 0.9, 2); rec('creak:590171', h + 0.25, 0.5, 0.35, 150, 3600); slam(h + 0.6, 0.6, 240); rec('bell:353233', h + 0.1, 0.3, 0.5, 500, 4500); gasp(h + 0.1, 0.45, 0.95); cue('DRIVING SCHOOL wall', h)
# ==== 3 the examiner in a helmet
town_(SH[12], SH[14], 0.8, 40); idle(SH[12], SH[14], 0.1, 1, 60); steps(SH[12] + 0.05, 4, 0.27, 0.6); tap(WT(3, 'helmet'), 0.9, 2, 300); tap(WT(3, 'helmet') + 0.16, 0.8, 3, 330); cue('knocks on his helmet', WT(3, 'helmet')); hubcap(SH[12] + 0.5, 0.14, 1)
rec('paper:257702', SH[13] - 0.05, 0.4, 0.3, 250, 4000)
# ==== 4 the town watches and bets
a, b = SH[14], SH[17]; town_(a, b, 0.8, 7); murmur(a, b, 0.9, 9, 1100, 0.68); shape('cheer:678541', a, b, [(a, 0.05), (a + 0.8, 0.09), (b, 0.04)], 200, 2800, 5); clap(a, b, 0.7, 7); drive(a, SH[15], 0.32, 100, 135, 6); squeal(SH[15] - 0.5, 0.25, 0.5); cue('crowd on the pavement', a)
for j in range(3): t = SH[15] + 0.1 + 0.42 * j; rec('creak:506665', t, 0.35, 0.25, 200, 3600, j); tap(t + 0.12, 0.6, j, 420 + 60 * j)
cue('deckchairs', SH[15] + 0.1)
for j in range(3): rec('cash:336481', SH[16] + 0.25 + 0.45 * j, 0.45, 0.35, 400, 5000, j)
for j in range(4): tap(SH[16] + 0.15 + 0.5 * j, 0.4, j, 700)
cue('coins on the bets', SH[16] + 0.25)
# ==== 5 why?
town_(SH[17], SH[19], 0.6, 50); idle(SH[17], SH[18], 0.14, 3, 66); drive(SH[18], SH[19], 0.18, 75, 88, 3)
for j in range(5): tap(SH[17] + 0.12 + 0.2 * j, 0.4, j, 520)
rec('metal:508281', SH[18] + 0.1, 0.16, 0.5, 200, 2600, 1, 0.8); cue('fingers tap on the wheel', SH[17] + 0.12)
# ==== 6 the gate and the gang
yard(SH[19], SH[22], 1.0); steps(SH[19] + 0.05, 6, 0.3, 0.55); rec('metal:508281', SH[19] + 0.4, 0.35, 0.8, 150, 3000, 0, 0.7); beds('hum:432712', SH[19], SH[20], 0.03, 60, 420, 5); cue('the gate', SH[19] + 0.4)
murmur(SH[20], SH[22], 0.7, 33, 700, 0.55); shape('sheets:435293', SH[21], SH[21] + 0.9, [(SH[21], 0.03), (SH[21] + 0.4, 0.22), (SH[21] + 0.9, 0)], 150, 4200, 0.4, 0.8, hit); whizz(SH[21] + 0.1, 0.7, 0.7, 0.7); shine(SH[21] + 0.8, 0.5); cue('SHEET comes off the red car', SH[21] + 0.1)
beds('birds:402381', SH[22], SH[23], 0.022, 1500, 4800, 8); beds('wind:579250', SH[22], SH[23], 0.018, 200, 1500, 5); rec('footsteps_hard:813622', SH[22] + 0.2, 0.3, 0.25, 80, 2400); flap(SH[22] + 0.35, 0.4, 0.3, 1)
# ==== 7 the guard and the route
yard(SH[23], SH[24], 0.9, 9); steps(SH[23] + 0.2, 6, 0.26, 0.5, k0=2)
for j in range(3): whizz(SH[23] + 0.15 + 0.5 * j, 0.25, 0.3, 1.1)
town_(SH[24], SH[25], 0.6, 11); idle(SH[24], SH[25], 0.12, 4); rec('paper:332112', SH[24] + 0.02, 0.7, 0.5, 200, 4200); shape('paper:414555', SH[24] + 0.2, SH[25] - 0.3, [(SH[24] + 0.2, 0.05), (SH[25] - 0.3, 0.05)], 600, 4600, 0.2, 1.0, hit); tap(SH[25] - 0.34, 0.8, 1, 600); cue('pen along the route', SH[24] + 0.2)
yard(SH[25], SH[26], 0.8, 20); gate_(SH[25] + 0.12, SH[26] - 0.1, 1.5); drive(SH[25] + 0.4, SH[26], 0.22, 75, 100, 5); cue('GATE slides open', SH[25] + 0.12)
# ==== 8 every crash had a job
town_(SH[26], SH[27], 0.6, 17); idle(SH[26], SH[27], 0.12, 5)
for j in range(5): rec('paper:257702', SH[26] + 0.05 + 0.24 * j, 0.45, 0.16, 500, 5000, j % 3, 1.3)
cue('pencil on the notepad', SH[26] + 0.05)
h = K[8][0]; yard(SH[27], SH[30], 0.8, 3); drive(SH[27], h, 0.34, 130, 160, 6); smash(h, 1.1, 1, False); glass(h + 0.08, 0.7, 0)
for j in range(4): place(modal([2300 + 300 * j, 4100], [0.02, 0.01], [1, 0.6], 0.08), h + 0.25 + 0.07 * j, 0.3)
cue('CAMERA broken', h)
t0, t1 = SH[28], SH[29]; drive(t0, t1, 0.36, 105, 140, 7); fl = t0 + (44.5 - 1.75 - 38.4) / 7.2 * (t1 - t0); rec('metal:426320', fl, 0.9, 0.35, 150, 4600); smash(fl + 0.02, 0.6, 2, False)
for j in range(5): place(clink(1500 + 130 * j, 0.3), fl + 0.03 * j, 0.25); tap(fl + 0.42 + 0.03 * j, 0.5, j, 260)
cue('SPIKES flattened', fl)
for j in range(5): tick(SH[29] + 0.06 + 0.42 * j, 0.5)
for j in range(3): rec('snack:705360', SH[29] + 0.2 + 0.62 * j, 0.7, 0.3, 200, 4600, j)
cue('guard munches, clock ticks (lunch)', SH[29] + 0.2)
town_(SH[30], SH[31], 0.6, 22); idle(SH[30], SH[31], 0.11, 6, 62); place(clink(2100, 0.6), SH[30] + 0.45, 0.35)
for j in range(4): rec('paper:257702', SH[30] + 0.2 + 0.22 * j, 0.45, 0.16, 500, 5000, j % 3, 1.3)
# ==== 9 chess
fountain(SH[31], SH[33], 0.7, 4); town_(SH[31], SH[33], 0.55, 28)
for j in range(4): tap(SH[31] + 0.2 + 0.5 * j, 0.95, j, 520 + 40 * (j % 2)); place(voiced(0.16, (135, 160), 60 + j, 2, glide=0.05, fall=0.25), SH[31] + 0.42 + 0.5 * j, 0.14)
for j in range(3): tap(SH[32] + 0.25 + 0.7 * j, 0.9, j + 1, 560)
cue('chess pieces', SH[31] + 0.2)
# ==== 10 test 213
fl = EV['flip']; town_(SH[33], SH[35], 0.7, 36); idle(SH[33], SH[34], 0.13, 7, 66); tap(fl, 1.1, 0, 480); place(clink(1900, 0.5), fl + 0.03, 0.5); cue('sign flips to 213', fl)
drive(SH[34], SH[35], 0.24, 90, 112, 8); roll(SH[34], SH[35], 0.6); murmur(SH[34], SH[35], 0.7, 41, 1000); aww(SH[34] + 0.6, 0.45, 1, 0.9); cue('the crowd is disappointed', SH[34] + 0.6)
yard(SH[35], SH[38], 0.8, 14); drive(SH[35], SH[36], 0.22, 84, 98, 9); rec('snack:705360', SH[35] + 0.25, 0.6, 0.3, 200, 4600, 1); rec('snack:705360', SH[35] + 0.85, 0.5, 0.3, 200, 4600, 2)
shape('sheets:435293', SH[36], SH[36] + 0.7, [(SH[36], 0.05), (SH[36] + 0.25, 0.24), (SH[36] + 0.7, 0)], 150, 4200, 0.4, 0.9, hit); whizz(SH[36], 0.7, 0.5, 0.8); steps(SH[36] + 0.1, 5, 0.15, 0.7); cue('SHEET off, they run', SH[36])
a, b = SH[37], SH[38]; engine(a, b + 0.05, 0.5, [(a, 60), (a + 0.12, 230), (a + 0.35, 120), (a + 0.6, 105), (a + 0.72, 260), (b, 150)], 0.5, 11, 0.02, 0.1); slam(a + 0.02, 0.8, 200); cue('RED CAR starts', a)
# ==== 11 the chase
yard(SH[38], SH[39], 0.8, 40); steps(SH[38] + 0.05, 8, 0.13, 0.55); steps(SH[38] + 0.1, 7, 0.15, 0.45, k0=2); engine(SH[38], SH[39], 0.16, [(SH[38], 200), (SH[39], 260)], 0.5, 12)
a, b = SH[39], SH[42]; engine(a, b, [(a, 0.5), (SH[40], 0.45), (SH[41], 0.26), (b, 0.4)], [(a, 200), (a + 0.5, 290), (a + 0.6, 210), (a + 1.3, 300), (a + 1.4, 225), (b, 310)], 0.55, 13); engine(a + 0.1, b, [(a, 0.1), (SH[40], 0.45), (SH[41], 0.5), (b, 0.2)], [(a, 95), (SH[40], 140), (b, 150)], 0.3, 14); roll(a, b, 1.6); squeal(a + 0.02, 0.8, 0.7); squeal(SH[41] - 0.1, 0.5, 0.6, 1.1); whizz(a + 0.35, 0.8, 0.6, 0.8); cue('CHASE', a)
shape('cheer:480755', SH[41], b, [(SH[41], 0.03), (SH[41] + 0.3, 0.12), (b, 0.05)], 200, 3200, 1.0)
a, b = SH[42], SH[43]; engine(a, b, 0.2, [(a, 150), (b, 145)], 0.3, 15); town_(a, SH[44], 0.6, 47); whizz(a + 0.4, 0.3, 0.3, 1.2); tick(a + 0.52, 0.7); cue('checks the mirror', a + 0.52); engine(a, b, 0.1, [(a, 130), (b, 150)], 0.3, 16)
a, b = SH[43], SH[44]; engine(a, b, 0.22, [(a, 140), (b, 120)], 0.3, 17); roll(a, b, 0.8); t = np.ceil(a * 2.6) / 2.6; j = 0
while t < b: tick(t, 0.95 if j % 2 == 0 else 0.7); tick(t + 0.55 / 2.6, 0.6); t += 1 / 2.6; j += 1
cue('indicator ticks', a)
# ==== 12 the ducks
a, b = SH[44], SH[46]; town_(a, b, 0.5, 52); fountain(a, b, 0.6); idle(a, b, 0.12, 18, 80); squeal(a, 0.18, 0.4, 1.2)
for j, t in enumerate(np.arange(a + 0.35, b - 0.1, 0.55)): quack(t, 0.5, 300 + 18 * (j % 3)); quack(t + 0.19, 0.4, 285, 0.13)
for j, t in enumerate(np.arange(a + 0.2, b, 0.17)): peep(t, 0.09 + 0.04 * (j % 3), 2900 + 260 * (j % 4))
cue('DUCKS', a + 0.35)
a, b = SH[46], SH[47]; engine(a, b, 0.5, [(a, 130), (b, 190)], 0.45, 19); roll(a, b, 1.4); honk(a + 0.42, 0.4, max(0.3, b - a - 0.45)); cue('the gang honk', a + 0.42)
h1, h2 = K[9][0], K[10][0]; engine(SH[47], h1, 0.42, [(SH[47], 190), (h1, 150)], 0.4, 20); squeal(SH[47], 1.0, max(0.5, h1 - SH[47])); fountain(SH[47], SH[48], 1.0); quack(SH[47] + 0.3, 0.5, 340); quack(SH[47] + 0.45, 0.5, 330)
smash(h1, 1.6, 0, False); spl(h1 + 0.04, 1.8); smash(h2, 1.3, 2); spl(h2 + 0.05, 1.5, 1); shape('water:645909', h1, SH[48] + 0.15, [(h1, 0.03), (h1 + 0.25, 0.16), (SH[48] + 0.15, 0.03)], 200, 4600, 15, 1.2, hit); cue('GANG INTO THE FOUNTAIN', h1); cue('and the van', h2)
# ==== 13 home, and the result
beds('birds:402381', SH[48], SH[53], 0.024, 1500, 4800, 5.5); beds('wind:579250', SH[48], SH[53], 0.014, 200, 1500, 44)
a = SH[48]; engine(a, SH[49], [(a, 0.24), (SH[49], 0.08)], [(a, 130), (SH[49], 66)], 0.25, 21); roll(a, SH[49] - 0.4, 0.8); rec('creak:506665', SH[49] - 0.25, 0.3, 0.25, 200, 3600); shape('cheer:480755', a + 0.5, SH[49], [(a + 0.5, 0), (a + 0.8, 0.05), (SH[49], 0.02)], 300, 2600, 3); cue('pulls up at home', a)
rec('click:546974', SH[49] + 0.1, 0.7, 0.12, 300, 4600); rec('creak:478667', SH[49] + 0.7, 0.3, 0.4, 200, 2600)
for j in range(3): rec('paper:257702', SH[50] + 0.15 + 0.38 * j, 0.5, 0.2, 400, 4800, j, 1.2)
cue('pen on the clipboard', SH[50] + 0.15); stampdown(SH[51] + 0.3, 1.3); shine(SH[51] + 0.4, 0.5); cue('PASS stamp', SH[51] + 0.3)
shape('cheer:480755', SH[51] + 0.35, SH[52] + 0.7, [(SH[51] + 0.35, 0), (E(13) + 0.05, 0.1), (SH[52] + 0.7, 0)], 250, 3000, 2)
# ==== 14 pass or fail?
flap(SH[52] + 0.3, 0.5, 0.25, 1); flap(WT(14, 'passed'), 0.6, 0.25, 2); shine(WT(14, 'passed'), 0.35); tap(WT(14, 'failed'), 0.8, 0, 260); quack(D_ - 0.32, 0.4, 320); quack(D_ - 0.14, 0.35, 300); cue('a last quack', D_ - 0.32)

# ---- foreground and foley: about 16 effects a minute stand out; every other sound (steps, cloth, paper, creaks) sits FOLEY dB lower as quiet detail
FOLEY = 5.0
FRONT = [(0, 0.8), (SH[1] + 0.2, 0.3), (SH[2], SH[6] - SH[2]), (SH[21], 1.1), (SH[25], 0.6), (EV['flip'], 0.4), (SH[37], 0.9), (SH[39], 1.0), (SH[43], 0.7), (SH[44] + 0.35, 0.4), (SH[45], 0.4), (SH[46] + 0.4, 0.5), (K[9][0], 1.2), (SH[51] + 0.3, 0.4)] + [(k[0], 0.7) for k in K[4:9]]
_e = np.arange(len(hit)) / SR; _q = np.full(len(hit), 10 ** (-FOLEY / 20))
for t, d in FRONT: _q = np.maximum(_q, np.interp(_e, [t - 0.12, t - 0.03, t + d, t + d + 0.3], [10 ** (-FOLEY / 20), 1, 1, 10 ** (-FOLEY / 20)]))
hit *= _q; print(f'{len(FRONT)} foreground effects = {len(FRONT) / D_ * 60:.0f} a minute')

# ---- characters speaking for themselves: every bus drops well under each spoken line (TOP, the radio clicks round a line, does not)
LINES = []
for i, b in enumerate(B):
    for w in b['words']:
        sp = w.get('speaker') or 'narrator'
        if sp == 'narrator': continue
        if LINES and LINES[-1][0] == sp and LINES[-1][3] == i: LINES[-1][2] = w['e']
        else: LINES.append([sp, w['s'], w['e'], i])
def under(bus, g, up):   # quiet from just before each line to its end, back over `up` s
    t = np.arange(len(bus)) / SR; q = np.ones(len(bus))
    for _, a, b, _i in LINES: q = np.minimum(q, np.interp(t, [a - 0.14, a - 0.03, b, b + up], [1, g, g, 1]))
    bus *= q
under(bed, 0.6, 0.3); under(hit, 0.32, 0.05)
def sidechain(bus, G, gap, floor):   # wherever a word is being said, hold a bus at least `gap` dB under the voice (never cut more than `floor` dB): roars open up in the gaps
    k = int(0.25 * SR); V = np.sqrt(box(np.pad(voice, (0, len(bus) - N)) ** 2, k)); X_ = np.sqrt(box(bus ** 2, k)) * G + 1e-9
    q = np.where(V > 10 ** (-34 / 20), np.clip(V * 10 ** (-gap / 20) / X_, 10 ** (-floor / 20), 1), 1.0); bus *= box(q, int(0.12 * SR))
sidechain(bed, 0.2, 12, 12); sidechain(hit, 0.2, 10, 5)

# ---- balance and mix
raw = (bed + hit + top)[:N]; end = int(D_ * SR); k = int(0.12 * SR); out = np.ones(N); out[end - k:end] = np.linspace(1, 0, k); out[end:] = 0   # ends 0.3 s after the last word
def tpk(x, k=4):   # per-sample true-peak magnitude (4x band-limited upsampling)
    Y = np.zeros(len(x) * k // 2 + 1, complex); X = np.fft.rfft(x); Y[:len(X)] = X; return np.abs(np.fft.irfft(Y, len(x) * k) * k).reshape(-1, k).max(1)
def limit(vo, sfx):   # zero-latency limiter: holds what would pass about -1.7 dBTP once the mix is at audio.sh's -14.1 LUFS (so loudnorm is one linear gain)
    W = int(0.004 * SR)
    for _ in range(2):
        mix = vo + sfx; thr = 10 ** ((lufs(mix) + 14.1 - 1.7) / 20); p = tpk(mix); p = np.lib.stride_tricks.sliding_window_view(np.pad(p, W, mode='edge'), 2 * W + 1).max(1)[:N]
        gl = np.minimum(1, thr / (p + 1e-9)); gl = np.minimum(gl, box(gl, W)); vo, sfx = vo * gl, sfx * gl
    return vo, sfx
def qa(m):   # tools/qa.py's balance: fit voice.wav into the mix; whatever is left (limiter and de-esser changes too) counts as effects
    g_ = np.dot(clean, m) / np.dot(clean, clean); return lufs(g_ * clean) - lufs(m - g_ * clean)
G = 0.2
print(f'no effects at all: qa.py balance would be {qa(sum(limit(voice * out, 0 * voice))):.2f} LU (ceiling)')
for _ in range(5):   # solve the effects gain so the FINISHED mix has the voice TARGET LU on top
    vo, sfx = limit(voice * out, 0.26 * np.tanh(raw * G / 0.26) * out); d = qa(vo + sfx)
    print(f'  gain {G:.3f}: qa.py balance {d:.2f} LU, true {lufs(vo) - lufs(sfx):.2f} LU')
    if abs(d - TARGET) < 0.05: break
    G *= 10 ** ((d - TARGET) / 20)
mix = vo + sfx
g = 10 ** ((-16 - lufs(mix)) / 20); mix, vo, sfx = mix * g, vo * g, sfx * g
for n, x in (('mix', mix), ('sfx', sfx), ('voice', vo)): sf.write(f'{here}/audio.{n}.wav', x[:end].astype(np.float32), SR, subtype='FLOAT')
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); pdb = lambda x: 20 * np.log10(np.abs(x).max() + 1e-9)
print(f'audio {D_:.2f} s, effects gain {G:.3f}, voice {lufs(vo) - lufs(sfx):.1f} LU over effects')
Gb = lambda i: slice(int(S(i) * SR), int((S(i + 1) if i + 1 < len(B) else D_) * SR))
for i in range(len(B)):
    s = Gb(i); print(f'beat {i:2d} {S(i):6.2f}-{s.stop / SR:6.2f}  effects {db(sfx[s]):6.1f} dB rms, {pdb(sfx[s]):6.1f} peak; voice {db(vo[s]):6.1f}; gap {db(vo[s]) - db(sfx[s]):5.1f}')
    for t, n in sorted(CUES):
        if S(i) - 0.15 <= t < s.stop / SR - (0.15 if i + 1 < len(B) else 0) or (i == 0 and t < 0):
            q = slice(max(0, int(t * SR) - 2400), int((t + 0.25) * SR)); print(f'      {t:6.2f}  {n:44s} peak {pdb(sfx[q]):6.1f}  rms {db(sfx[q]):6.1f} dB')
for sp, a, b, _i in LINES: q = slice(int(a * SR), int(b * SR)); print(f'line {sp:9s} {a:6.2f}-{b:6.2f}  voice {db(vo[q]):6.1f}, effects {db(sfx[q]):6.1f}, gap {db(vo[q]) - db(sfx[q]):5.1f} dB')
if SUBST: print('stand-ins (id not found, longest in folder used):', ', '.join(sorted(SUBST)))
if MISSING: print('WARNING: no recordings for', ', '.join(sorted(MISSING)), f'under {lib.root}: cues skipped (does EP/assets.txt fetch sfx-v1?)')
