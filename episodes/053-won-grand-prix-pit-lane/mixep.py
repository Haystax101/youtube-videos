"""Voice + recorded CC0 sound design for the 1998 pit-lane Grand Prix Short (053). NO MUSIC (george, 28 Dec): place ambience
and effects only, no score.py. Recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx), named by
freesound id; a missing id falls back to the folder's longest file and an empty folder skips the cue (listed at the end).
Every cue is keyed to a narration word (WT), so a new voice.wav + timeline.json only needs a re-run.
THE RACING ENGINE: the library has no race car, so a recorded Chevrolet V8 under load (tyre/101347) and a recorded air horn's
rich harmonics (truck/653001) are re-pitched cycle by cycle (Engine below) to follow a rev curve with gear changes and a true
Doppler shift. It is the recordings played at the engine's speed, so it revs, shifts and screams past instead of droning.
BED (rain, crowd) and HIT (effects) share one gain, solved so the voice sits TARGET LU over them; soft limit, then a
zero-latency limiter. No filtered noise: built sounds are struck modes, gliding sines and voiced vowels only."""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sfxlib import Sfx
SR = 48000; TARGET = 8.4
here = sys.argv[1]; lib = Sfx(SR, seed=53, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
voice = voice * 10 ** ((-22 - lufs(voice)) / 20); clean = voice; voice = deess(voice)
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
def murmur(a, b, g, start=0.0, fi=0.35, fo=0.35, hi=1700):   # a big crowd's talk: one clean chatter recording, slowed, muffled and layered so no words come through
    # Not used on purpose: see NOT TO REUSE in prototypes/ricks-look/README.md
    for k, (r, st, q) in enumerate(((0.86, 5, 0.62), (0.74, 27, 0.58), (0.8, 46, 0.52))): beds('tavern:651364', a, b, q * g, 110, hi - 200 * k, (st + start) % 52, fi, fo, r)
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
# ---- shared helpers for this Short
def shape(ref, a, b, pts, lo=120, hi=3200, start=0.0, r=1.0, bus=None):   # a recording from a to b under an envelope [(time, gain RMS), ...]: swells, hushes, a rising boo
    if b - a < 0.1: return
    x = cut(ref, start, b - a, r)
    if x is None: return
    x = band(x, lo, hi); x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9); t = a + np.arange(len(x)) / SR; p = sorted(pts)
    put(bed if bus is None else bus, fade(x * np.interp(t, [q[0] for q in p], [q[1] for q in p]), 0.03, 0.08), a, 1.0)
def duck(a, b, g, k=0.25):   # hush the BED bus to g between a and b (k s ramps); call after the beds it should hush
    t = np.arange(len(bed)) / SR; bed[:] = bed * np.interp(t, [a - k, a, b, b + k], [1, g, g, 1])
def whizz(at, g, dur=0.4, r=1.0, ref='whoosh:614170', nth=0):   # something cutting the air (peak near at + dur/2)
    x = F(ref)
    if x is None: return
    w = int(dur * r * SR); c = peakat(x, nth) + w // 4; s = max(0, c - w // 2); y = rate(x[s:s + w], r); y = pkn(band(y, 150, 4200)); place(y * np.sin(np.pi * np.arange(len(y)) / len(y)) ** 0.8, at, g)
def gasp(at, g, r=1.0): rec('scream:635110', at, g, 1.25 / r, 100, 3500, r=r, start=0.0, fi=0.02)
def groan(at, g, k=0, dur=1.1):   # a crowd's "ohhh": the recorded gasp slowed, over falling voices; each k lower
    r = (0.86, 0.76, 0.66)[k]; rec('scream:635110', at, 0.8 * g, dur, 90, 3000, r=r, start=0.0, fi=0.06)
    place(voiced(max(0.3, dur - 0.1), (150 * r, 250 * r), 40 + k, 8, glide=0.03, fall=0.32), at + 0.03, 0.35 * g)
def cloth(at, g, dur=0.4, k=0): rec('sheets:435293', at, g, dur, 150, 4000, k)
def steps(at, n, per, g, ref='footsteps_hard:813622', hi=2600, r=1.0, k0=0):
    for j in range(n): rec(ref, at + j * per, g * (0.85 + 0.15 * (j % 2)), min(0.3, per), 80, hi, (j + k0) % 5, r)
def stamp(at, g): rec('stamp:470710', at, 0.9 * g, 0.4, 50, 4500); place(thump(78, 0.35, 0.09), at, 0.8 * g); rec('stamp:362624', at, 0.4 * g, 0.12, 200, 4500)
def paper(at, g, dur=0.4, k=0): rec('paper:414555', at, g, dur, 150, 4200, k)
def tear(at, g):   # paper ripped: the recorded rustle's crackling end, twice, over a cloth rip
    rec('paper:414555', at, g, 0.45, 300, 4500, start=2.33, fi=0.02); rec('paper:414555', at + 0.17, 0.8 * g, 0.4, 300, 4500, start=2.45, r=1.25, fi=0.02); rec('sheets:435293', at, 0.4 * g, 0.4, 500, 4200, 1, 1.6, fi=0.03)
def laugh(at, g, dur=0.9, start=34.0, ref='tavern:326313', r=1.0): rec(ref, at, g, dur, 180, 3400, start=start, r=r, fi=0.05, fo=min(0.3, dur * 0.4))
_pk, _pc = peakat, {}
def peakat(x, nth=0):   # remembered per recording: the search over a long file is the slow part
    if (id(x), nth) not in _pc: _pc[id(x), nth] = _pk(x, nth)
    return _pc[id(x), nth]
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
def revs(n, dur, lo=205.0, hi=315.0, per=0.55, down=False):   # up (or down) through the gears: each gear climbs, then drops
    t = np.arange(n) / SR; g = t / per; k = np.floor(g); u = g - k; step_ = (hi - lo) * 0.45
    if down: return np.maximum(75, hi - (hi - lo) * t / dur * 1.6 + step_ * 0.8 * np.exp(-u * 5) - step_ * 0.5 * u)
    return np.minimum(hi, lo + k * 0.22 * (hi - lo)) + step_ * (1 - np.exp(-2.2 * u)) - step_ * 0.35
def pass_by(at, g, dur=1.8, v=62.0, d=9.0, lo=230.0, hi=300.0, seed=0, per=0.7, wet=0.5, bias=0.5, bright=0.55):   # a car screaming past, nearest at `at`: real Doppler, loudness by distance, spray behind
    n = int(dur * SR); t = np.arange(n) / SR - dur * bias; x = v * t; r = np.hypot(x, d); dop = 343 / (343 + v * x / r)
    y = motor(revs(n, dur, lo, hi, per) * dop, bright, seed); near = d / r; far = band(y, 110, 1500); y = far * (1 - near) + y * near
    place(fade(y * near ** 0.75, 0.12, 0.2), at - dur * bias, g); s = F('street:691547')
    if s is not None and wet: z = pkn(band(rate(s[int(2.4 * SR):int(2.4 * SR) + int(1.5 * 1.3 * SR)], 1.3), 150, 2800)); m = np.arange(len(z)) / len(z); place(z * np.sin(np.pi * m) ** 1.5, at - 0.6, g * wet)
def engine(a, b, g, f, bright=0.4, seed=0, fi=0.08, fo=0.12):   # a car you ride with or stand beside: f = [(time, pitch), ...], g a gain or [(time, gain), ...]
    n = int((b - a) * SR)
    if n < 2000: return
    t = a + np.arange(n) / SR; p = np.interp(t, [q[0] for q in f], [q[1] for q in f]); y = motor(p, bright, seed)
    if not np.isscalar(g): y = y * np.interp(t, [q[0] for q in g], [q[1] for q in g]); g = 1.0
    place(fade(y, fi, fo), a, g)
def idle(a, b, g, blips=(), seed=0):   # waiting in the pits: a lumpy idle, with throttle blips
    f = [(a, 88)]; q = 0
    for t in np.arange(a + 0.1, b, 0.11): f.append((t, 88 + (6, -5, 3, -7, 8)[q % 5])); q += 1
    for t in blips: f = [p for p in f if not t - 0.02 < p[0] < t + 0.42] + [(t, 88), (t + 0.12, 215), (t + 0.2, 190), (t + 0.4, 95)]
    engine(a, b, g, sorted(f), 0.18, seed, 0.15, 0.2)
# ---- the rest of the circuit
def rain(a, b, g=1.0, start=9.0, fi=0.3, fo=0.3):   # heavy rain on the pit roof, water running, far thunder under it
    beds('rain:666624', a, b, 0.062 * g, 150, 2900, 8 + start % 10, fi, fo); beds('rain:856405', a, b, 0.02 * g, 90, 1200, 25 + start, fi, fo); beds('water:645909', a, b, 0.012 * g, 250, 2800, start, fi, fo)
def crowd(a, b, g=1.0, start=5.0, fi=0.35, fo=0.35): murmur(a, b, 0.04 * g, start, fi, fo, 2100); beds('crowd:264377', a, b, 0.022 * g, 130, 1700, start % 9, fi, fo, 0.7); beds('cheer:678541', a, b, 0.02 * g, 150, 2200, start % 7, fi, fo, 0.85)
def roar(a, peak, b, g, start=4.0):
    shape('cheer:678541', a, b, [(a, 0.0), (peak, 0.16 * g), (peak + 0.4 * (b - peak), 0.11 * g), (b, 0)], 150, 3300, start % 6); shape('crowd:811103', a, b, [(a, 0.0), (peak, 0.09 * g), (b, 0)], 150, 3000, 6.0 + start % 4)
def squeal(at, g, dur=0.8, r=1.0, st=25.85): rec('tyre:101347', at, g, dur, 350, 3600, r=r, start=st, fi=0.05, fo=dur * 0.4)
def splash(at, g, k=0): rec('splash:390391', at, g, 0.6, 120, 3400, k, 0.85, fi=0.015); place(thump(95, 0.2, 0.05), at, 0.3 * g)
def spin(at, g, seed=0):   # a car losing it: revs flare, tyres squeal as it goes round, water
    engine(at - 0.1, at + 0.75, 0.5 * g, [(at - 0.1, 230), (at + 0.1, 330), (at + 0.35, 200), (at + 0.75, 90)], 0.4, seed); squeal(at, 0.7 * g, 0.75, 0.95 + 0.12 * (seed % 3)); splash(at + 0.42, 0.7 * g, seed % 3)
def radioclick(at, g, k=0, bus=None):   # the press (k=0, with its short beep) or release (k=1) of a team radio
    x = F('click:687108'); b_ = hit if bus is None else bus
    if x is not None: s = peakat(x, k); put(b_, fade(pkn(band(x[s:s + int(0.07 * SR)], 400, 4500)), 0.003, 0.03), at, 0.8 * g)
    put(b_, fade(modal([(1250, 950)[k]], [0.2], [1], 0.07), 0.004, 0.02), at + 0.02, 0.28 * g)
def clock(at, g, k=0): place(tick((1900, 1650)[k % 2]), at, 0.55 * g); place(wood((760, 640)[k % 2]), at, 0.4 * g); rec('stamp:339012', at, 0.3 * g, 0.05, 400, 4500, k % 3)   # ONE tick
def flagwave(at, g, n=3):
    for j in range(n): rec('sheets:435293', at + 0.17 * j, g * (1 - 0.15 * (j % 2)), 0.2, 150, 2800, j, 0.9)
def garage(a, b, g=1.0, start=0.0, wet=0.45, fi=0.3, fo=0.3): beds('hum:432712', a, b, 0.03 * g, 90, 1400, start, fi, fo); murmur(a, b, 0.028 * g, start + 10, fi, fo); rain(a, b, wet * g, start, fi, fo)
def office(a, b, g=1.0, start=0.0, fi=0.3, fo=0.3): beds('hum:432712', a, b, 0.035 * g, 90, 1400, start, fi, fo); murmur(a, b, 0.04 * g, start + 30, fi, fo); rain(a, b, 0.35 * g, start, fi, fo)

# ==== 0 HOOK: the red car dives off the track on the last lap; a rival screams past on the other side of the wall
pu0, of0, tr0, la0, lp0, st0, wo0 = WT(0, 'pulled'), WT(0, 'off'), WT(0, 'track'), WT(0, 'last'), WT(0, 'lap'), WT(0, 'still'), WT(0, 'won')
rain(0, S(1) + 0.1, 1.1, 1, 0.02); crowd(0, S(1) + 0.1, 1.0, 5, 0.02); pass_by(pu0 - 0.05, 0.95, 1.5, 58, 7, 240, 310, 1, 0.6, 0.55, 0.36); cue('red car screams in (pulled)', pu0 - 0.05)
squeal(of0 - 0.02, 0.5, 0.6); splash(tr0, 0.6); cue('swerve, splash (off the track)', of0); engine(tr0 + 0.05, st0 + 0.1, 0.42, [(tr0 + 0.05, 260), (tr0 + 0.3, 170), (tr0 + 0.32, 210), (lp0, 115), (st0 + 0.1, 95)], 0.3, 2); cue('down through the gears', tr0 + 0.05)
for t in (la0, lp0 + 0.02): place(clink(1500, 0.8), t, 0.33)
rec('bell:353233', la0, 0.25, 0.7, 300, 4200, start=0.12); cue('last-lap bell (last lap)', la0)
pass_by(st0 + 0.1, 0.55, 1.2, 70, 14, 250, 320, 5, 0.6, 0.3); cue('rival passes beyond the wall (still)', st0 + 0.1); roar(wo0 - 0.2, wo0 + 0.35, S(1) + 0.4, 1.0); flagwave(wo0 + 0.02, 0.4); cue('crowd roar, flag (won)', wo0)
# ==== 1 TEN SECONDS STILL: ordered in, sits still, the rival still flying
or1, si1, st1, te1, ri1, fl1 = WT(1, 'ordered'), WT(1, 'sit'), WT(1, 'still'), WT(1, 'ten'), WT(1, 'rival'), WT(1, 'flying')
rain(S(1) - 0.1, S(2) + 0.1, 1.0, 5); crowd(S(1) - 0.1, S(2) + 0.1, 0.8, 30); radioclick(or1 - 0.06, 0.6); radioclick(WT(1, 'in', end=True), 0.5, 1); cue('radio clicks (ordered him in)', or1 - 0.06)
engine(S(1), si1 - 0.1, 0.35, [(S(1), 200), (or1, 150), (or1 + 0.02, 185), (si1 - 0.1, 92)], 0.3, 18); cue('car rolls in', S(1)); idle(si1 - 0.35, ri1 - 0.1, 0.42, (st1 - 0.05,), 1); cue('engine idles, sits still', si1)
for j in range(4): clock(te1 + 0.24 * j, 0.7, j)
cue('clock clicks (ten seconds)', te1); pass_by(fl1 + 0.1, 0.95, 2.0, 72, 9, 250, 320, 3, 0.65); cue('RIVAL SCREAMS PAST (flying)', fl1 + 0.1)
# ==== 2 SEVENTEEN LAPS AGO: the overtake under yellow flags
se2, sh2, ov2, ac2, ye2, no2, aw2 = WT(2, 'seventeen'), WT(2, 'schumacher'), WT(2, 'overtook'), WT(2, 'another'), WT(2, 'yellow'), WT(2, 'not'), WT(2, 'allowed')
rain(S(2) - 0.1, S(3) + 0.1, 1.0, 3); crowd(S(2) - 0.1, S(3) + 0.1, 0.7, 50); whizz(S(2) - 0.05, 0.35, 0.5, 0.8)
for j in range(5): clock(se2 - 0.1 + 0.15 * j, 0.55, j)
cue('laps tick back (seventeen)', se2); engine(WT(2, 'michael') - 0.1, ov2 + 0.55, [(S(2), 0.2), (sh2, 0.34), (ov2 + 0.1, 0.55), (ov2 + 0.55, 0.1)], [(sh2 - 0.45, 205), (sh2 - 0.05, 285), (sh2, 230), (ov2 - 0.2, 300), (ov2 - 0.16, 250), (ov2 + 0.55, 325)], 0.5, 4); cue('up through the gears (Schumacher)', sh2)
pass_by(ac2 - 0.05, 0.9, 1.6, 45, 6, 230, 290, 6, 0.6); pass_by(ov2 + 0.15, 0.6, 1.3, 60, 8, 260, 320, 7, 0.5); splash(ac2 + 0.25, 0.5, 1); cue('OVERTAKE (overtook another car)', ov2)
flagwave(ye2, 0.7, 5); cue('yellow flags flap (yellow)', ye2)
for j in range(2): place(fade(modal([330, 660], [0.3, 0.15], [1, 0.4], 0.2), 0.005, 0.05), no2 + 0.24 * j, 0.32)
cue('two low buzzes (not allowed)', no2); groan(aw2, 0.35, 1, 0.8)
# ==== 3 POURING RAIN: cars spinning off
po3, rn3, sp3, ev3, nb3, hh3, ke3, rc3 = WT(3, 'pouring'), WT(3, 'rain'), WT(3, 'spinning'), WT(3, 'everywhere'), WT(3, 'nobody'), WT(3, 'half'), WT(3, 'keeps'), WT(3, 'racing')
rain(S(3) - 0.1, S(4) + 0.1, 1.35, 6); crowd(S(3) - 0.1, S(4) + 0.1, 0.7, 12); rec('thunder:319568', po3 - 0.05, 0.6, 1.8, 50, 1200, start=8.6, fi=0.15, fo=0.9); cue('thunder (pouring)', po3)
for j, t in enumerate((sp3, WT(3, 'off') + 0.05, ev3 + 0.2)): spin(t, (0.95, 0.75, 0.9)[j], j); cue(f'SPIN {j + 1}: revs, squeal, splash', t)
gasp(sp3 + 0.25, 0.35); rec('fall:417994', ev3 + 0.62, 0.6, 0.4, 50, 2600); cue('car thuds into the tyres', ev3 + 0.62)
rec('click:687108', nb3, 0.5, 0.07, 400, 4500); rec('click:687108', nb3 + 0.32, 0.4, 0.07, 400, 4500, 1); cue('dead radio clicks (nobody tells him)', nb3)
for j in range(3): clock(hh3 + 0.24 * j, 0.5, j)
cue('clock clicks (half an hour)', hh3); pass_by(rc3 - 0.05, 0.95, 1.7, 65, 8, 245, 315, 8, 0.6); cue('he races past (racing)', rc3)
# ==== 4 THE NOTE
tw4, tm4, ge4, nt4, te4, pe4 = WT(4, 'two'), WT(4, 'team'), WT(4, 'gets'), WT(4, 'note'), WT(4, 'ten'), WT(4, 'penalty')
garage(S(4) - 0.1, S(5) + 0.1, 1.2, 2, 0.6); pass_by(tw4 + 0.1, 0.45, 1.4, 65, 18, 240, 310, 9, 0.6, 0.3); cue('car passes outside (two laps)', tw4 + 0.1); steps(tm4 - 0.1, 3, 0.24, 0.5); cue('official runs up', tm4 - 0.1)
paper(ge4, 0.75, 0.4); paper(nt4, 0.9, 0.45, 1); rec('impact:799644', nt4 + 0.05, 0.4, 0.2, 70, 2500, 1); cue('NOTE handed over (note)', nt4); place(thump(70, 0.45, 0.13), te4, 0.55); clock(te4, 0.7); clock(WT(4, 'second'), 0.7, 1); stamp(pe4, 0.8); cue('thud (penalty)', pe4)
# ==== 5 ADD IT, OR SIT THERE?
sa5, ad5, tm5, pu5, si5, th5 = WT(5, 'say'), WT(5, 'add'), WT(5, 'time'), WT(5, 'pull'), WT(5, 'sit'), WT(5, 'there')
garage(S(5) - 0.1, S(6) + 0.1, 1.2, 15, 0.6); paper(sa5, 0.6, 0.4); cue('note turned over (say)', sa5); paper(WT(5, 'mean', end=True) + 0.04, 0.55, 0.3, 1); cue('note slapped (after the boss)', WT(5, 'mean', end=True) + 0.04)
for j in range(5): place(tick(1500 + 110 * j), ad5 + 0.1 * j, 0.35); place(wood(700 + 40 * j), ad5 + 0.1 * j, 0.25)
cue('counter ticks up (add it to his time)', ad5); engine(pu5 - 0.1, si5 + 0.1, 0.5, [(pu5 - 0.1, 240), (pu5 + 0.15, 160), (pu5 + 0.17, 195), (si5 + 0.1, 90)], 0.3, 11); squeal(pu5 + 0.1, 0.25, 0.35); cue('car pulls in (pull in)', pu5)
idle(si5, S(6) + 0.1, 0.42, (), 2); clock(th5, 0.7); cue('sits (there)', si5)
# ==== 6 TWENTY-TWO AHEAD, THIRTY TO LOSE
tw6, ah6, pu6, th6 = WT(6, 'twenty'), WT(6, 'ahead'), WT(6, 'pulling'), WT(6, 'thirty')
rain(S(6) - 0.1, S(7) + 0.1, 0.9, 4); crowd(S(6) - 0.1, S(7) + 0.1, 0.6, 60); pass_by(tw6 + 0.05, 0.75, 1.4, 65, 9, 245, 315, 12, 0.6); pass_by(ah6 + 0.45, 0.4, 1.3, 65, 16, 235, 300, 13, 0.6, 0.3); cue('he passes, then the rival far behind', tw6)
n6 = 7
for j in range(n6): clock(pu6 + (th6 - pu6) * j / n6, 0.45 + 0.05 * j, j)
cue('clock clicks climb (pulling in costs)', pu6); place(thump(66, 0.5, 0.14), th6, 0.7); place(wood(300), th6, 0.4); cue('thud (thirty)', th6)
# ==== 7 THE TEAM WAITS
wa7, on7, by7, la7, on72 = WT(7, 'waits'), WT(7, 'lap'), WT(7, 'by'), WT(7, 'last'), WT(7, 'one', 2)
garage(S(7) - 0.1, S(8) + 0.1, 1.15, 25, 0.8); crowd(S(7) - 0.1, S(8) + 0.1, 0.6, 20)
for j, t in enumerate((S(7) + 0.15, wa7 - 0.15, wa7 + 0.2)): rec('footsteps_hard:813622', t, 0.4, 0.25, 80, 2600, j); clock(t + 0.17, 0.5, j)
cue('foot taps, clock (waits)', wa7); pass_by(by7 - 0.05, 0.85, 1.7, 68, 9, 245, 315, 14, 0.6); cue('one lap goes by (by)', by7 - 0.05)
place(clink(1500, 0.8), la7, 0.35); rec('bell:353233', la7, 0.25, 0.7, 300, 4200, start=0.12); cue('last-lap bell (last)', la7); co7, nw7 = WT(7, 'come'), WT(7, 'now', end=True)
radioclick(co7 - 0.13, 1.0, 0, top); radioclick(nw7 + 0.03, 0.9, 1, top); cue('RADIO CLICK, the boss calls (come in)', co7 - 0.13); cue('RADIO CLICK off (now)', nw7 + 0.03)
# ==== 8 HE TURNS OFF, CRAWLS, STOPS, SITS
tu8, of8, fi8, cr8, la8, st8, ga8, si8, te8 = WT(8, 'turns'), WT(8, 'off'), WT(8, 'finish'), WT(8, 'crawls'), WT(8, 'lane'), WT(8, 'stops'), WT(8, 'garage'), WT(8, 'sits'), WT(8, 'ten')
rain(S(8) - 0.1, S(9) + 0.1, 0.95, 7); crowd(S(8) - 0.1, S(9) + 0.1, 0.75, 40)
engine(S(8) - 0.1, st8 + 0.15, [(S(8) - 0.1, 0.65), (cr8, 0.5), (st8 + 0.15, 0.4)], [(S(8) - 0.1, 315), (tu8 + 0.15, 265), (tu8 + 0.17, 310), (of8 + 0.2, 210), (of8 + 0.22, 255), (fi8, 165), (fi8 + 0.02, 200), (cr8, 130), (la8, 122), (st8, 95), (st8 + 0.15, 84)], 0.45, 15); cue('down the gears, crawling (turns off -> crawls)', tu8)
squeal(of8, 0.45, 0.6); splash(of8 + 0.25, 0.5, 2); cue('swerve, splash (off)', of8); squeal(st8 - 0.05, 0.35, 0.35, 1.1); cue('stops', st8); gasp(fi8, 0.3); idle(st8 + 0.05, S(9) + 0.2, 0.45, (ga8 + 0.15,), 3); steps(ga8 - 0.1, 3, 0.16, 0.4); cue('crew boots, idle (garage)', ga8)
t = si8; k = 0
while t < S(9) - 0.1: clock(t, 0.6 + 0.03 * k, k); t += 0.27; k += 1
cue(f'{k} clock clicks (sits there for ten seconds)', si8)
# ==== 9 THE RIVAL CROSSES THE LINE. SECOND.
fl9, co9, cx9, li9, on9, sd9 = WT(9, 'flying'), WT(9, 'corner'), WT(9, 'crosses'), WT(9, 'line'), WT(9, 'only'), WT(9, 'second')
rain(S(9) - 0.1, S(10) + 0.1, 0.9, 9); crowd(S(9) - 0.1, S(10) + 0.1, 0.9, 15); squeal(co9 - 0.1, 0.3, 0.5)
pass_by(li9 - 0.15, 1.1, max(2.2, (li9 - fl9) / 0.62), 74, 7, 250, 325, 16, 0.75, 0.5, 0.62); cue('RIVAL SCREAMS OVER THE LINE (line)', li9 - 0.15); flagwave(cx9 + 0.1, 0.5, 4); cue('chequered flag', cx9 + 0.1)
roar(cx9, li9 + 0.2, sd9 + 0.3, 1.2, 2); cue('ROAR at the flag', li9 + 0.2); groan(sd9, 0.55, 2, 1.0); place(thump(75, 0.35, 0.1), sd9, 0.5); cue('ohhh (second)', sd9)
# ==== 10 HOW? the rain, a cooling engine
wi10, le10 = WT(10, 'win'), WT(10, 'left'); rain(S(10) - 0.1, S(11) + 0.1, 0.75, 2); idle(S(10) - 0.1, le10 + 0.1, 0.24, (), 4); whizz(wi10 - 0.1, 0.35, 0.45, 0.8)
for j in range(4): place(clink(2100 + 170 * (j % 3), 0.25), S(10) + 0.35 + 0.42 * j, 0.14)
cue('hot metal ticks', S(10) + 0.35); clock(le10, 0.6); cue('one click (left)', le10)
# ==== 11 THE LINE crosses both
li11, tr11, ru11, on11, ln11, ac11, pi11, to11, ga11, pa11 = WT(11, 'line'), WT(11, 'track'), WT(11, 'rulebook'), WT(11, 'one'), WT(11, 'line', 2), WT(11, 'across', 2), WT(11, 'pit'), WT(11, 'too'), WT(11, 'garage'), WT(11, 'past')
rain(S(11) - 0.1, S(12) + 0.1, 0.85, 4); crowd(S(11) - 0.1, S(12) + 0.1, 0.6, 44); rec('sheets:435293', li11 - 0.05, 0.4, 0.5, 200, 2800, 2, 0.7, fi=0.05); whizz(tr11 - 0.35, 0.45, 0.5, 0.8); cue('line painted across the track', li11)
paper(ru11, 0.7, 0.45); rec('fall:667391', ru11 + 0.3, 0.5, 0.3, 50, 2600); cue('rulebook opens (rulebook)', ru11); place(thump(90, 0.25, 0.07), on11, 0.45); place(wood(420), on11, 0.35); whizz(ac11 - 0.05, 0.55, 0.9, 0.6); rec('sheets:435293', ac11, 0.45, 0.8, 200, 2800, 0, 0.7, fi=0.2); cue('line sweeps over the wall (across)', ac11)
for t in (WT(11, 'track', 2), pi11): place(wood(520), t, 0.45); rec('impact:708769', t, 0.35, 0.12, 150, 3600, 2)
cue('two knocks: track, pit lane', pi11); idle(ga11 - 0.25, S(12), 0.38, (pa11,), 5); cue('his car, just past it (garage, past)', ga11)
# ==== 12 SENT TO YOUR ROOM: door, stairs
be12, se12, rm12, fi12, sr12 = WT(12, 'being'), WT(12, 'sent'), WT(12, 'room'), WT(12, 'finish'), WT(12, 'stairs')
beds('hum:432712', S(12) - 0.1, S(13) + 0.1, 0.03, 90, 1400, 8); beds('birds:377152', S(12) - 0.1, S(13) + 0.1, 0.018, 300, 3500, 20); beds('rain:856405', S(12) - 0.1, S(13) + 0.1, 0.02, 90, 1200, 50)
n12 = 7
for j in range(n12): t = be12 + (sr12 + 0.1 - be12) * j / (n12 - 1); rec('fall:810885', t, 0.6, 0.22, 60, 2600, 4 + j % 5); place(wood(230 + 14 * j), t, 0.22)
cue('feet stomp up wooden stairs', be12); rec('creak:506665', rm12 - 0.3, 0.3, 0.35, 250, 3400); rec('impact:568816', rm12 + 0.05, 0.8, 0.45, 60, 3000); cue('bedroom door creaks, shuts (room)', rm12)
flagwave(fi12, 0.4, 3); rec('cheer:675103', sr12, 0.35, 0.7, 200, 3200, start=0.5, fi=0.05); cue('little flag, family cheer (stairs)', sr12)
# ==== 13 THE OTHER TEAM IS FURIOUS; the officials took too long
fu13, pe13, of13, tf13, ha13, to13, on13 = WT(13, 'furious'), WT(13, 'penalty', end=True) + 0.05, WT(13, 'officials'), WT(13, 'twenty'), WT(13, 'hand'), WT(13, 'took'), WT(13, 'one')   # pe13: just after the rival boss's line
office(S(13) - 0.1, S(14) + 0.1, 1.2, 3)
for t, q in ((fu13, 0.9), (pe13, 0.8)): rec('impact:799644', t, q, 0.3, 70, 2800); place(thump(88, 0.3, 0.08), t, 0.65 * q); cue('fist on the desk (furious, after his line)', t)
steps(of13, 2, 0.3, 0.35); cue('officials step up', of13); k = 0; t = tf13 - 0.05
while t < ha13: clock(t, 0.6, k); t += 0.2; k += 1
cue(f'{k} clock clicks (twenty five minutes)', tf13); paper(ha13, 0.5, 0.35); k = 0; t = to13
while t < on13 - 0.05: clock(t, 0.7 + 0.04 * k, k); t += 0.14; k += 1
cue(f'{k} faster clicks (took thirty)', to13); place(clang(430, 1.0), on13, 0.45); place(clink(1300, 0.9), on13, 0.3); cue('time is up (one)', on13)
# ==== 14 TORN UP; licences on the desk
ca14, of14, hd14, lc14, he14, pn14, co14 = WT(14, 'cancelled'), WT(14, 'officials'), WT(14, 'hand'), WT(14, 'licences'), WT(14, "he'd"), WT(14, 'punishment'), WT(14, 'counted')
office(S(14) - 0.1, he14, 1.15, 22); tear(ca14 - 0.05, 1.0); cue('PENALTY TORN UP (cancelled)', ca14); paper(ca14 + 0.42, 0.35, 0.3); gasp(ca14 + 0.3, 0.3); steps(of14, 2, 0.3, 0.4); cue('officials step up', of14)
for j, t in enumerate((hd14 + 0.05, lc14 - 0.08, lc14 + 0.3)): rec('impact:708769', t, 0.6, 0.12, 150, 4200, j); place(wood(560 + 70 * j), t, 0.35); place(clink(2300 + 150 * j, 0.25), t + 0.02, 0.22); cue(f'badge {j + 1} on the table', t)
rain(he14 - 0.15, S(15) + 0.1, 0.95, 6); crowd(he14 - 0.15, S(15) + 0.1, 0.9, 30); idle(he14 - 0.05, pn14 + 0.5, 0.38, (pn14,), 6); cue('back in the pits, engine (served)', he14); roar(co14 - 0.55, co14 + 0.1, S(15) + 0.6, 0.9, 3); cue('crowd rises (counted)', co14)
# ==== 15 CTA
le15, wi15 = WT(15, 'let'), WT(15, 'win'); rain(S(15) - 0.1, D_ + 0.2, 0.95, 8); crowd(S(15) - 0.1, D_ + 0.2, 1.1, 8); flagwave(le15, 0.45, 4); cue('flag (let him)', le15)
engine(S(15), wi15 + 0.25, 0.42, [(S(15), 88), (S(15) + 0.3, 90), (S(15) + 0.45, 215), (S(15) + 0.7, 110), (le15, 105), (wi15 - 0.1, 280), (wi15 + 0.25, 300)], 0.35, 17); cue('engine blips, pulls away', S(15)); roar(wi15 - 0.35, wi15 + 0.05, D_ + 0.3, 1.0, 1); cue('roar (win)', wi15)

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

# ---- balance and mix
raw = (bed + hit + top)[:N]; end = int(D_ * SR); k = int(0.12 * SR); out = np.ones(N); out[end - k:end] = np.linspace(1, 0, k); out[end:] = 0   # ends 0.3 s after the last word
def tpk(x, k=4):   # per-sample true-peak magnitude (4x band-limited upsampling)
    Y = np.zeros(len(x) * k // 2 + 1, complex); X = np.fft.rfft(x); Y[:len(X)] = X; return np.abs(np.fft.irfft(Y, len(x) * k) * k).reshape(-1, k).max(1)
def limit(vo, sfx):   # zero-latency limiter: holds what would pass about -1.8 dBTP once the mix is at audio.sh's -14.5 LUFS (so loudnorm is one linear gain)
    W = int(0.004 * SR)
    for _ in range(2):
        mix = vo + sfx; thr = 10 ** ((lufs(mix) + 14.5 - 1.8) / 20); p = tpk(mix); p = np.lib.stride_tricks.sliding_window_view(np.pad(p, W, mode='edge'), 2 * W + 1).max(1)[:N]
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
