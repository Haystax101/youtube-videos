"""Voice + recorded CC0 sound design for the 1981 underarm ball Short (052). NO MUSIC (george, 28 Dec): place ambience and
effects only, no score.py. Recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx), named by
freesound id; a missing id falls back to the folder's longest file and an empty folder skips the cue (listed at the end).
Every cue is keyed to a narration word (WT), so a new voice.wav + timeline.json only needs a re-run.
BED (the stadium) and HIT (effects) share one gain, solved so the voice sits TARGET LU over them; soft limit, then a
zero-latency limiter. No filtered noise: built sounds are struck modes, gliding sines and voiced vowels only.
Signature sounds: the crowd (swell / hush / roar / BOO), the BAT KNOCK, and the ball TRUNDLING along the grass in a hush."""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sfxlib import Sfx
SR = 48000; TARGET = 8.4
here = sys.argv[1]; lib = Sfx(SR, seed=52, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
# ---- cricket
def stadium(a, b, g=1.0, start=0.0, fi=0.35, fo=0.35):   # fifty thousand people murmuring in the sun
    murmur(a, b, 0.06 * g, start, fi, fo, 2100); beds('crowd:264377', a, b, 0.033 * g, 130, 1700, start % 9, fi, fo, 0.7); beds('cheer:678541', a, b, 0.03 * g, 150, 2200, start % 8, fi, fo, 0.8); murmur(a, b, 0.025 * g, start, fi, fo)
def roar(a, peak, b, g, start=4.0):   # a stadium roar rising to `peak` and dying by b
    shape('cheer:678541', a, b, [(a, 0.0), (peak, 0.16 * g), (peak + 0.4 * (b - peak), 0.11 * g), (b, 0)], 150, 3300, start % 6)
    shape('crowd:811103', a, b, [(a, 0.0), (peak, 0.09 * g), (b, 0)], 150, 3000, 6.0 + start % 4)
def boo(a, peak, b, g, seed=0):   # thousands going "boooo": recorded massed shouts slowed to a dark "oo", over many low voices on the same vowel
    E_ = lambda q: [(a, 0.0), (a + 0.35 * (peak - a), 0.4 * q), (peak, q), (peak + 0.6 * (b - peak), 0.75 * q), (b, 0)]
    shape('scream:759458', a, b, E_(0.13 * g), 90, 1000, 0.3, 0.55); shape('cheer:480755', a, b, E_(0.09 * g), 90, 1100, 0.2 + 0.4 * seed, 0.5); shape('cheer:678541', a, b, E_(0.08 * g), 90, 1300, 3, 0.6)
    n = max(2, int((b - a) / 0.6)); u = np.array([p[0] for p in E_(1)]); v = np.array([p[1] for p in E_(1)])
    for j in range(n):   # overlapping waves of voices so it breathes
        at = a + (b - a) * j / n; d = min(1.8, b - at); q = float(np.interp(at + d * 0.4, u, v))
        if d > 0.4: place(voiced(d, (95, 175), 60 + j + 7 * seed, 14, ((330, 110), (800, 160)), 0.03, 0.12, 1.2), at, 0.34 * g * q)
def bat(at, g, f=430.0): place(wood(f), at, 0.55 * g); place(thump(165, 0.16, 0.04), at, 0.45 * g); rec('impact:708769', at, 0.75 * g, 0.2, 120, 4800, 0); rec('impact:799644', at, 0.35 * g, 0.2, 80, 2500)
def softblock(at, g): place(wood(300), at, 0.5 * g); rec('impact:708769', at, 0.55 * g, 0.16, 100, 2600, 2, 0.8); place(thump(120, 0.16, 0.04), at, 0.4 * g)
def bounce(at, g): rec('fall:667391', at, 0.8 * g, 0.22, 60, 2600, r=1.5); place(thump(105, 0.18, 0.045), at, 0.55 * g)
def trundle(a, b, g, r0=9.0, r1=5.0, seed=0, on=0.35):   # THE signature: a small hard ball rolling over turf. Soft recorded thuds at the ball's turning rate (slowing), grass brushing past in time with them
    t = a; j = seed; n = b - a
    while t < b - 0.03:
        u = (t - a) / n; q = g * min(1, 6 * u + on) * (1 - 0.35 * u); rec('fall:667391', t, 0.55 * q * (1, 0.6, 0.8)[j % 3], 0.13, 90, 900, r=1.9 + 0.12 * (j % 4), fi=0.012); place(thump(150 + 9 * (j % 3), 0.09, 0.025), t, 0.22 * q)
        rec('footsteps_forest:452064', t + 0.02, 0.2 * q, 0.12, 250, 2300, r=1.2, nth=j % 7, fi=0.03); t += 1 / (r0 + (r1 - r0) * u); j += 1
def grasssteps(at, n, per, g, k0=0): steps(at, n, per, g, 'footsteps_forest:452064', 2400, 1.1, k0)
def clatter(at, g):   # a bat thrown down: it lands on turf, turns over and knocks its handle
    for d, f, q in ((0, 330, 1), (0.13, 470, 0.6), (0.24, 390, 0.7), (0.33, 520, 0.35), (0.4, 440, 0.22)): place(wood(f), at + d, 0.5 * g * q); rec('impact:708769', at + d, 0.7 * g * q, 0.14, 120, 4200, int(d * 20) % 5, 0.9)
    place(thump(88, 0.3, 0.07), at, 0.6 * g); rec('fall:667391', at, 0.5 * g, 0.3, 50, 2500)
def oldgreen(a, b, g=1.0, fi=0.3, fo=0.3):   # an 1800s village green: blackbird, summer birds, a breeze in the trees
    beds('birds:188371', a, b, 0.06 * g, 700, 4200, 8, fi, fo); beds('birds:377152', a, b, 0.035 * g, 300, 4200, 5, fi, fo); beds('wind:844604', a, b, 0.015 * g, 150, 1400, 12, fi, fo)
def clap(a, b, g, start=2.5): beds('crowd:478414', a, b, 0.05 * g, 250, 2600, start, 0.25, 0.4)
def lane(a, b, g):   # a bowling ball on boards: low recorded rumble, plus the boards ticking under it
    x = cut('thunder:319568', 9.0, b - a, 2.6)
    if x is not None: x = pkn(band(x, 70, 900)); place(fade(x * np.linspace(0.6, 1, len(x)), 0.06, 0.04), a, 0.95 * g)
    t = a; j = 0
    while t < b: rec('impact:799644', t, 0.36 * g * (0.6 + 0.4 * (t - a) / (b - a)), 0.07, 80, 1300, j % 6, 1.2); t += 0.055; j += 1
def pins(at, g):
    rng = np.random.default_rng(3); rec('crash:213066', at, 0.8 * g, 0.7, 200, 4800, r=1.1, nth=0); place(thump(95, 0.25, 0.06), at, 0.5 * g)
    for j in range(11): t = at + 0.42 * (j / 11) ** 1.4 + rng.uniform(0, 0.02); place(wood(rng.uniform(620, 1050)), t, g * rng.uniform(0.25, 0.5) * (1 - 0.05 * j)); rec('impact:708769', t, 0.4 * g * (1 - 0.06 * j), 0.1, 250, 4800, j % 6, 1.35)

# ==== 0 HOOK: the ball is already rolling on the first frame, before the crowd and the voice
sm0, le0, an0 = WT(0, 'smash'), WT(0, 'legal'), WT(0, 'and')
trundle(0.0, sm0 - 0.02, 1.35, 10.5, 6.0, on=1.0); cue('BALL ROLLS (first sound)', 0.0); stadium(0, S(1) + 0.1, 1.1, 4, 1.3)
rec('sheets:435293', WT(0, 'ground'), 0.2, 0.3, 200, 2600); gasp(WT(0, 'nobody'), 0.4); cue('crowd gasp (nobody)', WT(0, 'nobody'))
softblock(sm0 + 0.02, 0.9); cue('dead block, no smash (smash)', sm0 + 0.02); paper(an0, 0.4, 0.35); cue('rulebook page (and)', an0); groan(le0, 0.5, 0, 0.9); cue('crowd ohh (legal)', le0)
# ==== 1 ONE BALL LEFT: huge crowd, scoreboard plates clack over
ba1, le1, ff1, wa1, ca1 = WT(1, 'one'), WT(1, 'left'), WT(1, 'fifty'), WT(1, 'watching'), WT(1, 'catch')
stadium(S(1) - 0.1, S(2) + 0.1, 1.15, 20); roar(ff1 - 0.35, wa1 - 0.1, S(2) + 0.2, 0.85, 1); cue('crowd swells (fifty thousand)', ff1)
for t in (ba1, le1): rec('stamp:470710', t, 0.45, 0.2, 150, 3800); place(wood(360), t, 0.4); cue('scoreboard plate clacks', t)
for j in range(3): place(wood(520 + 60 * j), WT(1, 'still') + 0.2 * j, 0.25)
clap(ca1 - 0.3, S(2) + 0.2, 0.9); cue('applause (catch up)', ca1 - 0.3)
# ==== 2 SIX: the hit, out of the ground
sm2, ou2, bo2, sx2 = WT(2, 'smash'), WT(2, 'out'), WT(2, 'bounce'), WT(2, 'six')
stadium(S(2) - 0.1, S(3) + 0.1, 1.05, 40)
for j in range(6): t = sx2 + 0.13 * j; place(tick(1700 + 90 * j), t, 0.3); place(wood(640 + 50 * j), t, 0.28)
cue('six ticks (six runs)', sx2); bounce(WT(2, 'one', 1) + 0.05, 0.45); cue('ball tapped on the pitch', WT(2, 'one', 1))
whizz(sm2 - 0.3, 0.5, 0.34, 0.95, 'whoosh:794818'); bat(sm2 + 0.02, 1.15); cue('BAT KNOCK (smash)', sm2 + 0.02); whizz(sm2 + 0.12, 0.45, 0.7, 0.8); cue('ball flies', sm2 + 0.12)
roar(sm2 + 0.2, ou2 + 0.45, S(3) + 0.35, 1.25, 3); cue('ROAR (out of the field)', ou2 + 0.45); clap(bo2 - 0.3, S(3) + 0.3, 1.0, 4)
# ==== 3 THE BATSMAN; then the rugby kick
mk3, ru3, wl3, ki3, mi3 = WT(3, 'mckechnie'), WT(3, 'rugby'), WT(3, 'wales'), WT(3, 'kick'), WT(3, 'minutes')
stadium(S(3) - 0.1, ru3 + 0.15, 0.95, 55); cloth(WT(3, 'man'), 0.3, 0.3)
for j, t in enumerate((WT(3, 'bat'), WT(3, 'bat') + 0.3, mk3 + 0.1)): softblock(t, 0.55); cue(f'bat taps the crease {j + 1}', t)
clap(mk3, WT(3, 'zealand') + 0.6, 0.8); cue('applause (McKechnie)', mk3)
beds('crowd:811103', ru3 - 0.15, S(4) + 0.05, 0.05, 150, 2600, 6); beds('crowd:264377', ru3 - 0.15, S(4) + 0.05, 0.035, 120, 2600, 3, r=0.8)
for j in range(4): rec('footsteps_forest:452064', ki3 - 0.86 + 0.2 * j, 0.35 + 0.07 * j, 0.2, 80, 2200, j, 1.0)
cue('rugby run-up', ki3 - 0.86); place(thump(82, 0.35, 0.09), ki3, 0.95); rec('impact:477413', ki3, 0.65, 0.2, 60, 3200); rec('fall:667391', ki3, 0.7, 0.3, 50, 2500); cue('RUGBY KICK THUMP (kick)', ki3)
whizz(ki3 + 0.08, 0.4, 0.6, 0.75); roar(ki3 + 0.25, mi3 - 0.05, S(4) + 0.3, 1.25, 2); cue('roar, it goes over (minutes)', mi3)
# ==== 4 THE CAPTAIN walks to his brother and says it himself
cp4, rk4, tr4, wk4, al4 = WT(4, 'captain'), WT(4, 'risk'), WT(4, 'trevor'), WT(4, 'walks'), WT(4, 'along')
stadium(S(4) - 0.1, S(5) + 0.1, 0.95, 70); grasssteps(cp4, 3, 0.36, 0.45); cue('captain paces', cp4)
place(thump(110, 0.2, 0.05), rk4, 0.3); bounce(WT(4, 'bowler') + 0.05, 0.5); cue('bowler bounces the ball in his hand', WT(4, 'bowler'))
rec('impact:477413', tr4 + 0.05, 0.3, 0.15, 100, 2600, 2); cue('ball into palm (Trevor)', tr4); grasssteps(wk4 - 0.05, 3, 0.25, 0.6, 2); cue('walks over (walks)', wk4)
trundle(al4, WT(4, 'ground', end=True), 0.6); cue('hint of the roll, under the captain (along)', al4)
# ==== 5 THE UMPIRE warns him, Brian answers: both really speak, so nothing talks under them
um5, br5, jo5 = WT(5, 'umpire'), WT(5, 'brian'), WT(5, 'joking', end=True)
stadium(S(5) - 0.1, S(6) + 0.1, 0.9, 30); grasssteps(um5, 3, 0.3, 0.5); cue('umpire steps in', um5); softblock(br5 + 0.05, 0.5); cue('bat taps (Brian)', br5)
laugh(jo5 + 0.03, 0.5, 0.75, 33.5); cue('fielders chuckle (after joking)', jo5 + 0.03)
# ==== 6 THE KEEPER shakes his head, then shouts
kp6, sh6 = WT(6, 'wicketkeeper'), WT(6, 'shaking'); stadium(S(6) - 0.1, S(7) + 0.1, 0.95, 12)
rec('impact:477413', kp6, 0.4, 0.18, 100, 2600, 1); cue('gloves clap together', kp6)
for j in range(3): whizz(sh6 + 0.2 * j, 0.32, 0.26, 1.0 + 0.1 * (j % 2), 'whoosh:794818', j)
cue('head shakes', sh6); groan(kp6 + 0.3, 0.4, 1, 0.9); cue('uneasy crowd (wicketkeeper)', kp6 + 0.3); gasp(WT(6, 'it', end=True) + 0.04, 0.35, 0.95); cue('crowd gasp (after his shout)', WT(6, 'it', end=True) + 0.04)
# ==== 7 THE LAST BALL: hush, trundle, block, bat thrown
tv7, tl7, ba7, tr7, gr7, bl7, tw7, bt7 = WT(7, 'trevor'), WT(7, 'told'), WT(7, 'ball'), WT(7, 'trundles'), WT(7, 'grass'), WT(7, 'blocks'), WT(7, 'throws'), WT(7, 'bat')
stadium(S(7) - 0.1, S(8) + 0.1, 1.05, 48); grasssteps(tv7, 4, 0.3, 0.5); cue('Trevor walks up', tv7)
duck(tl7 + 0.15, bl7 - 0.05, 0.12, 0.3); beds('wind:844604', tl7 + 0.1, bl7, 0.012, 150, 1200, 8); cue('HUSH', tl7 + 0.15)
rec('sheets:435293', ba7 - 0.02, 0.25, 0.25, 200, 2600); trundle(ba7 + 0.14, bl7 - 0.02, 1.25, 10.5, 5.5); cue('TRUNDLE (trundles along the grass)', tr7)
softblock(bl7, 1.0); cue('dead block (blocks)', bl7); groan(bl7 + 0.2, 0.55, 0, 1.0); cue('crowd ohh', bl7 + 0.2)
whizz(tw7, 0.6, 0.4, 0.85, 'whoosh:794818', 1); cue('bat flung (throws)', tw7); clatter(bt7 + 0.05, 1.0); cue('BAT CLATTERS (bat)', bt7 + 0.05); boo(WT(7, 'away') - 0.1, S(8) + 0.3, S(8) + 1.2, 0.35, 1)
# ==== 8 THE BOO: long and rising
wi8, cr8, bo8 = WT(8, 'win'), WT(8, 'crowd'), WT(8, 'booing')
stadium(S(8) - 0.1, S(9) + 0.1, 0.9, 62); clap(S(8) + 0.1, wi8 + 0.5, 0.5, 5); cue('a few claps (win)', wi8); boo(wi8, bo8 + 0.12, S(9) + 0.75, 1.25); cue('BOO rises (win -> booing)', wi8); cue('BOO peak (booing)', bo8)
for j, t in enumerate((cr8, cr8 + 0.35, bo8 + 0.1)): rec('impact:568816', t, 0.3, 0.3, 70, 1800, j + 2)
cue('stamping on the stands', cr8)
# ==== 9 HOW WAS THAT ALLOWED? the boo sinks, a rulebook lands
ea9, al9 = WT(9, 'earth'), WT(9, 'allowed'); stadium(S(9) - 0.1, S(10) + 0.05, 0.6, 5)
whizz(ea9 - 0.15, 0.35, 0.4); rec('fall:667391', al9, 0.7, 0.35, 45, 3000); place(thump(85, 0.3, 0.08), al9, 0.5); paper(al9 + 0.15, 0.4, 0.3); cue('rulebook lands (allowed)', al9)
# ==== 10 1800s VILLAGE GREEN; overarm; the old book, never crossed out
se10, un10, ov10, no10, cx10, ru10, wa10, fi10 = WT(10, 'see'), WT(10, 'underarm'), WT(10, 'overarm'), WT(10, 'nobody'), WT(10, 'crossed'), WT(10, 'rules'), WT(10, 'warn'), WT(10, 'first')
oldgreen(S(10) - 0.1, S(11) + 0.1, 1.3); cue('birds, village green', S(10)); bounce(WT(10, 'began'), 0.4); trundle(WT(10, 'bowling'), un10 + 0.2, 0.7); cue('gentle underarm roll', WT(10, 'bowling'))
softblock(un10 + 0.25, 0.7); clap(un10 + 0.3, ov10 + 0.35, 0.8); cue('bat, gentle applause (underarm)', un10 + 0.25)
whizz(ov10, 0.55, 0.36, 0.95, 'whoosh:794818'); bounce(ov10 + 0.35, 0.7); bat(WT(10, 'over') + 0.02, 0.75); cue('overarm: whoosh, bounce, bat (over)', ov10); clap(WT(10, 'over') + 0.1, no10 + 0.4, 0.7, 5)
paper(no10 + 0.1, 0.5, 0.45, 0); cue('book page turns (nobody)', no10 + 0.1)
for j in range(2): rec('sheets:435293', cx10 + 0.18 * j, 0.32, 0.16, 500, 4000, j, 1.7); place(tick(1500), cx10 + 0.18 * j, 0.15)
cue('quill, a line not struck (crossed)', cx10); paper(ru10 + 0.05, 0.5, 0.4, 1); cue('page (rules)', ru10); grasssteps(wa10 - 0.05, 2, 0.28, 0.5); cue('umpire steps up (warn)', wa10); softblock(fi10 + 0.05, 0.5)
# ==== 11 PHYSICS: the ball that bounces, the ball that doesn't
bn11, ub11, rl11, nv11, fl11 = WT(11, 'bounces'), WT(11, 'underneath'), WT(11, 'rolling'), WT(11, 'never'), WT(11, 'floor')
stadium(S(11) - 0.1, S(12) + 0.1, 0.8, 26); whizz(WT(11, 'normal'), 0.35, 0.5, 0.9); bounce(bn11, 1.0); cue('BOUNCE (bounces)', bn11); place(pop(430, 0.13), bn11 + 0.12, 0.2)
whizz(WT(11, 'bat') - 0.05, 0.5, 0.36, 0.95, 'whoosh:794818'); bat(ub11 + 0.05, 1.0); cue('BAT KNOCK (underneath)', ub11 + 0.05); roar(ub11 + 0.15, ub11 + 0.55, rl11 + 0.35, 0.7, 5)
duck(rl11, fl11, 0.35, 0.25); trundle(rl11 - 0.05, fl11 + 0.05, 1.2, 9, 6, 1); cue('trundle (rolling)', rl11); whizz(nv11 + 0.02, 0.4, 0.36, 0.95, 'whoosh:794818', 1); cue('bat swings over it (never)', nv11); softblock(fl11 + 0.08, 0.6); cue('ball stops (floor)', fl11 + 0.08)
# ==== 12 HOME RUN OFF A BOWLING BALL
tr12, hr12, bw12, bl12 = WT(12, 'trying'), WT(12, 'home'), WT(12, 'bowling'), WT(12, 'ball')
murmur(S(12) - 0.1, S(13) + 0.1, 0.045, 40); beds('hum:432712', S(12) - 0.1, S(13) + 0.1, 0.025, 90, 1200, 5); lane(S(12) - 0.05, bl12 - 0.02, 0.95); cue('BOWLING BALL ROLLS', S(12))
whizz(hr12, 0.5, 0.4, 0.8, 'whoosh:794818', 1); cue('baseball swing misses (home run)', hr12); pins(bl12, 1.0); cue('PINS (ball)', bl12)
# ==== 13 BANNED; the prime minister; yellow
bn13, pm13, fu13, cw13, ri13, yl13 = WT(13, 'banned'), WT(13, 'prime'), WT(13, 'furious'), WT(13, 'cowardice', end=True) + 0.05, WT(13, 'right'), WT(13, 'yellow')   # cw13: just after his line
beds('tavern:455732', S(13) - 0.1, pm13 + 0.2, 0.03, 150, 1800, 2); beds('hum:432712', S(13) - 0.1, S(14) + 0.1, 0.02, 90, 1200, 20); paper(S(13) + 0.1, 0.5, 0.4, 1); cue('rulebook opened', S(13) + 0.1)
whizz(bn13 - 0.24, 0.35, 0.26); stamp(bn13, 1.15); cue('RUBBER STAMP (banned)', bn13); shape('crowd:811103', bn13 + 0.1, pm13 + 0.4, [(bn13 + 0.1, 0), (bn13 + 0.35, 0.07), (pm13 + 0.4, 0)], 150, 3000, 6)
beds('hum:432712', pm13 - 0.1, WT(13, 'australia') - 0.1, 0.035, 90, 1600, 30); beds('crowd:264377', pm13 - 0.1, WT(13, 'australia') - 0.1, 0.035, 500, 2300, 4, r=0.8); cue('living room, the match booing on the TV', pm13); stadium(WT(13, 'australia') - 0.1, S(14) + 0.1, 0.9, 22)
for t, q in ((fu13 + 0.08, 0.6), (cw13, 0.85)): rec('impact:799644', t, 0.7 * q, 0.25, 70, 2600); place(thump(100, 0.2, 0.05), t, 0.4 * q); cue('fist on the desk (furious, after cowardice)', t)
gasp(cw13 + 0.1, 0.35, 1.05)
whizz(ri13, 0.3, 0.3, 1.1); laugh(yl13 - 0.1, 0.95, S(14) - yl13 + 0.4, 33.5); cue('crowd laughs (yellow)', yl13 - 0.1)
# ==== 14 CTA: two brothers, two verdicts
cl14, co14 = WT(14, 'clever'), WT(14, 'cowardly'); stadium(S(14) - 0.1, D_ + 0.2, 1.05, 10); clap(cl14 - 0.1, co14, 1.0, 4); bat(cl14, 0.5); cue('applause for one (clever)', cl14)
boo(co14 - 0.15, co14 + 0.3, D_ + 0.2, 0.8, 2); softblock(co14 + 0.02, 0.6); cue('boo for the other (cowardly)', co14)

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
