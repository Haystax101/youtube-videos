"""Voice + recorded CC0 sound design for the worst ski jumper at the Olympics (064). NO MUSIC (george, 28 Dec): place ambience and
effects only. Recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx), named by freesound id; a missing
id falls back to the folder's longest file and an empty folder skips the cue (listed at the end). Every cue is keyed to a narration
word (WT) with the same arithmetic as shots_a.js / shots_b.js, so a new voice.wav + timeline.json only needs a re-run.
BED (places) and HIT (effects) share one gain, solved so the voice sits TARGET LU over them; soft limit, then a zero-latency limiter.
No filtered noise: built sounds are struck modes, gliding sines and voiced vowels only. Crowds are cheers with no words in them;
chatter is slowed and muffled so no words come through.
Signature sounds: WIND (the drop, the height), SKIS rattling down the ice, and the CROWD (murmur / hush / roar / aww).
The jump (beat 6 and the 1.5 s gap): bar let go -> skis and wind rising -> whoosh off the lip -> wind alone -> THUMP and roar (beat 7)."""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sfxlib import Sfx
SR = 48000; TARGET = 8.4
here = sys.argv[1]; lib = Sfx(SR, seed=64, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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

# ==== 0 HOOK: already in the air on the first frame: wind, arms flapping, the crowd below; then down with a bump
wo0, an0, we0, wi0 = WT(0, 'worst'), WT(0, 'and'), WT(0, 'went'), WT(0, 'wild'); cut0 = an0 - 0.08; tl0 = cut0 + 0.42; sl0 = max(cut0 + 0.95, min(we0 - 0.04, S(1) - 1.1))
gust(0, 0.12, tl0 + 0.1, 1.25, 1.15, 12); hillcrowd(0, S(1) + 0.05, 0.9, 3, 0.03); cue('WIND, he is in the air (frame 0)', 0.05)
for j in range(6): flap(0.08 + 0.36 * j, 0.42 + (0.14 if j > 1 else 0), 0.26, j)
cue('arms windmill (suit flaps)', 0.08); whizz(wo0 - 0.05, 0.5, 0.4, 0.9); cue('wobble (worst)', wo0 - 0.05)
whizz(cut0, 0.45, 0.4, 0.8); whoomph(tl0, 1.15); cue('LANDING THUMP (and the crowd)', tl0); skis(tl0 + 0.06, sl0, 0.5, 0.35, 22, 18); spray(sl0 - 0.05, S(1), 0.9); cue('slides to a stop, snow spray', sl0)
roar(tl0 + 0.05, wi0, S(1) + 0.55, 1.35); clap(tl0 + 0.3, S(1) + 0.4, 1.0); cue('ROAR (went wild)', wi0)
# ==== 1 PLASTERING in an English front room: robin outside, trowel strokes, a splat in the face, empty pockets, the telly
wa1, en1, mo1, ol1 = WT(1, 'walls'), WT(1, 'england'), WT(1, 'money'), WT(1, 'olympics'); a1 = wa1 - 0.12; a2 = max(en1 + 0.75, mo1 - 0.72); a3 = mo1 + 0.72; a4 = max(a3 + 0.8, min(ol1 - 0.35, S(2) - 1.25)); hit1 = min(a1 + 0.42, a2 - 0.6)
lab_(S(1) - 0.1, S(2) + 0.1, 0.9); beds('wind:579250', S(1) - 0.1, S(2) + 0.1, 0.012, 250, 1600, 10); beds('birds:402381', S(1), S(2) + 0.1, 0.022, 1800, 4800, 5.5); murmur(S(1) - 0.1, S(2) + 0.1, 0.25, 20); cue('front room, a robin outside', S(1))
for j, t in enumerate((S(1) + 0.12, S(1) + 0.62, S(1) + 1.1)): rec('sword:844257', t, 0.24, 0.4, 700, 3600, r=0.6, start=0.0, fi=0.12); rec('sheets:435293', t, 0.45, 0.42, 200, 2600, j, 0.7, fi=0.1); cue(f'trowel stroke {j + 1}', t)
rec('tyre:207142', hit1, 1.0, 0.35, 150, 3800, 0, 0.85); place(thump(120, 0.18, 0.05), hit1, 0.5); cue('SPLAT, plaster on his glasses (England)', hit1)
for j in range(2): rec('tyre:207142', hit1 + 0.38 + 0.2 * j, 0.35, 0.15, 200, 3200, 3 + j, 1.1)
flap(mo1 - 0.32, 0.6, 0.32, 1); flap(mo1 - 0.2, 0.5, 0.28, 3); cue('pockets pulled inside out (money)', mo1 - 0.3); rec('footsteps_hard:813622', a2 + 0.05, 0.4, 0.25, 80, 2400)
shape('cheer:678541', a3, S(2) + 0.05, [(a3, 0.02), (a4, 0.05), (S(2), 0.03)], 600, 2200, 9); whizz(a3 + 0.15, 0.35, 0.6, 0.8); cue('ski jumper on the telly (decided)', a3)
rec('creak:506665', ol1 - 0.1, 0.35, 0.3, 200, 3600); shine(ol1 + 0.05, 0.28); cue('trowel points at the telly (Olympics)', ol1)
# ==== 2 MUM'S CAR at night, snoring; six socks; the giant boot
bo2, br2, bi2, we2, so2 = WT(2, 'boots'), WT(2, 'borrowed'), WT(2, 'big'), WT(2, 'wear'), WT(2, 'socks'); b1 = bo2 - 0.12; b2 = we2 - 0.22; s0 = we2 - 0.02; s1 = min(so2 + 0.02, S(3) - 0.42)
highwind(S(2) - 0.1, S(3) + 0.1, 0.62, 33); beds('hum:432712', S(2) - 0.1, S(3) + 0.1, 0.012, 60, 300, 40); cue('night wind, car park', S(2))
rec('bed:114609', S(2) + 0.12, 0.85, 0.95, 60, 1800, start=6.1, fi=0.1, fo=0.25); cue('SNORE (sleeps in the car)', S(2) + 0.12); rec('metal:508281', S(2) + 0.75, 0.1, 0.4, 200, 2600, 1, 0.8); cue('car creaks', S(2) + 0.75)
flap(br2 - 0.12, 0.45, 0.3, 2); rec('fall:667391', br2 + 0.22, 0.6, 0.3, 50, 2600); cue('foot drops into the boot (borrowed)', br2 + 0.22)
for j in range(4): rec('impact:799644', bi2 - 0.05 + 0.17 * j, 0.42, 0.14, 70, 2200, j)
cue('foot rattles about (so big)', bi2)
for j in range(6): t = s0 + (s1 - s0) * j / 6; rec('sheets:435293', t, 0.6, 0.13, 200, 4000, j, 1.25 + 0.06 * j); place(wood(420 + 55 * j), t + 0.08, 0.34); cue(f'sock {j + 1}', t)
whoomph(S(3) - 0.16, 0.6, 1.25); cue('giant boot stomps down', S(3) - 0.16)
# ==== 3 GLASSES, goggles, two breaths of fog, a white blur, feeling for the bar: high wind all the way
th3, gl3, go3, st3, so3, mt3 = WT(3, 'thick'), WT(3, 'glasses'), WT(3, 'goggles'), WT(3, 'steam'), WT(3, 'so'), WT(3, 'mountain'); c1 = WT(3, 'and') - 0.08; c2 = so3 - 0.06; c3 = min(mt3 - 0.1, S(4) - 1.0); br31 = max(go3 + 0.36, st3 - 0.24); br32 = max(br31 + 0.3, st3 + 0.12)
highwind(S(3) - 0.1, S(4) + 0.1, 0.95, 8); hillcrowd(S(3) - 0.1, S(4) + 0.1, 0.28, 12); cue('high wind, crowd far below', S(3))
flap(S(3) + 0.2, 0.4, 0.3, 4); tap(gl3 + 0.04, 0.5, 1, 760); shine(gl3 + 0.09, 0.3); cue('glasses click on (glasses)', gl3 + 0.04)
flap(go3 - 0.35, 0.4, 0.3, 5); rec('impact:799644', go3 + 0.14, 0.7, 0.16, 120, 3600, 2, 1.3); place(wood(560), go3 + 0.14, 0.35); cue('goggles snap on (goggles)', go3 + 0.14)
for j, t in enumerate((br31, br32)): whizz(t - 0.05, 0.75, 0.42, 0.7); rec('sheets:435293', t, 0.25, 0.3, 300, 2400, 6 + j, 0.6, fi=0.08); cue(f'breath {j + 1}, they fog', t)
gust(c2 - 0.1, c3 - 0.1, S(4) + 0.2, 1.0, 1.1, 40); cue('gust, white blur (jumping off)', c2)
for j in range(4): t = c3 + 0.12 + 0.22 * j; rec('impact:568816', t, 0.32, 0.18, 100, 2400, j, 1.3); tap(t, 0.35, j + 2, 330)
cue('pats about for the bar (fog)', c3 + 0.12)
# ==== 4 A FINNISH HOSPITAL WARD: nurse's steps, his snore, the letter, up on the bed
sl4, be4, fi4, ho4, il4, ca4, ht4 = WT(4, 'sleeping'), WT(4, 'bed'), WT(4, 'finnish'), WT(4, 'hospital'), WT(4, 'ill'), WT(4, "can't"), WT(4, 'hotel'); sp4 = next(w['s'] for w in B[4]['words'] if w.get('speaker') == 'eddie'); T5 = sp4 - 0.1
d0 = max(S(4) + 0.9, sl4 - 0.12); d2 = ca4 - 0.1; g4 = min(ht4 - 0.1, d2 + 0.55)
lab_(S(4) - 0.1, S(5) + 0.1, 1.0); murmur(S(4) - 0.1, S(5) + 0.1, 0.75, 44, 800); cue('ward: ventilation, muffled murmur', S(4))
steps(S(4) + 0.08, 4, 0.27, 0.62); cue("nurse's shoes", S(4) + 0.08); rec('paper:257702', S(4) + 0.5, 0.3, 0.3, 250, 4000)
rec('bed:114609', d0 + 0.15, 0.8, 1.0, 60, 1800, start=6.1, fi=0.1, fo=0.25); rec('bed:114609', fi4 + 0.05, 0.7, 0.9, 60, 1800, start=20.3, fi=0.1, fo=0.25); cue('SNORE (spare bed)', d0 + 0.15); cue('snore 2 (Finnish)', fi4 + 0.05)
bedspring(il4 - 0.05, 0.6, 1); cue("sits up, he's fine (ill)", il4 - 0.05); rec('paper:414555', d2 + 0.05, 0.55, 0.4, 200, 4200); rec('paper:332112', g4 + 0.05, 0.5, 0.45, 250, 4200, 1); cue('the letter opens (afford)', g4)
bedspring(T5 - 0.02, 0.95, 0)
for j in range(1, 3): bedspring(T5 + j * np.pi / 6.5, 0.8, j)
cue('jumps up on the bed (springs)', T5); gasp(E(4) - 0.12, 0.35, 1.1); shape('cheer:480755', E(4) - 0.05, S(5) + 0.5, [(E(4) - 0.05, 0), (E(4) + 0.1, 0.05), (S(5) + 0.5, 0)], 250, 2200, 2)
# ==== 5 BIRDS ON A WIRE: the top of the tower
bi5, ed5, hv5, an5 = WT(5, 'bird'), WT(5, "eddie's"), WT(5, 'heavier'), WT(5, 'any'); tip = hv5 - 0.02
highwind(S(5) - 0.1, S(6) + 0.2, 1.15, 50); hillcrowd(S(5) - 0.1, S(6) + 0.2, 0.3, 26); cue('top of the tower, wind', S(5)); gust(S(5), S(5) + 0.5, S(5) + 1.5, 0.8, 1.0, 17)
rec('creak:478667', WT(5, 'everyone'), 0.3, 0.5, 200, 2600); cue('bench creaks (everyone else)', WT(5, 'everyone')); rec('birds:517803', bi5 + 0.05, 0.32, 0.35, 900, 4200, start=0.75, fi=0.02); cue('a little chirp (bird)', bi5 + 0.05)
snowsteps(ed5 - 0.05, 3, 0.26, 0.5); cue('Eddie walks up', ed5)
rec('creak:590171', tip - 0.25, 0.5, 0.35, 150, 3600, fi=0.05); slam(tip + 0.16, 0.8, 240); whoomph(tip + 0.18, 0.45, 1.2); cue('BENCH TIPS (heavier)', tip + 0.16)
for j in range(4): tap(tip + 0.36 + 0.055 * j, 0.42, j, 380 + 40 * j)
cue('four jumpers bounce', tip + 0.36); rec('creak:478667', an5 + 0.1, 0.4, 0.6, 150, 2600, 2, 0.85); cue('slow creak, they stare', an5 + 0.1)
# ==== 6 THE JUMP: let go, faster and faster, off the lip, silence but the wind (times as shots_a.js beat 6)
of6 = WT(6, 'off'); t6 = S(6) - 0.06; f0 = max(of6 - 0.02, t6 + 0.32); h0 = S(7) - max(0.5, 0.42 * (S(7) - t6)); f1 = f0 + 0.54 * (h0 - f0); lip = h0 - 0.2; land = WT(7, 'lands') + 0.2
hillcrowd(t6 - 0.1, lip + 0.35, 0.55, 40, 0.3, 0.3); tap(of6, 0.8, 0, 300); rec('metal:508281', of6, 0.3, 0.25, 200, 2600, 0, 1.2); cue('lets go of the bar (off)', of6)
skis(f0, lip, 0.6, 1.8, 9, 30); cue('SKIS down the ice, faster and faster', f0)
shape('wind:844604', f0 - 0.1, lip + 0.1, [(f0 - 0.1, 0.03), (f1, 0.11), (lip, 0.24), (lip + 0.1, 0.12)], 90, 2400, 44, 1.45); shape('wind:579250', f0 - 0.1, lip + 0.1, [(f0 - 0.1, 0.01), (lip, 0.09), (lip + 0.1, 0.03)], 300, 3000, 20, 1.3); cue('wind rises', f1)
slam(lip - 0.02, 0.75, 210); whizz(lip - 0.2, 1.6, 0.55, 0.75, 'whoosh:794818', 4); whizz(lip - 0.05, 0.9, 0.7, 0.8); cue('WHOOSH off the lip', lip)
shape('wind:844604', lip, land + 0.05, [(lip, 0.12), (lip + 0.45, 0.05), (S(7) - 0.1, 0.045), (land, 0.075)], 90, 1200, 5, 0.85); cue('hush: wind alone', lip + 0.45)
for j in range(4): flap(lip + 0.42 + 0.33 * j, 0.24, 0.22, j + 2)
gasp(lip + 0.22, 0.3, 0.95); cue('crowd gasps, holds its breath', lip + 0.22)
# ==== 7 DOWN IN ONE PIECE; a rival sails far past; his name drops to the bottom twice
he7, la7, bt7, by7 = WT(7, "he's"), WT(7, 'last'), WT(7, 'both'), WT(7, 'by'); highwind(S(7) + 0.3, S(8) + 0.1, 0.5, 15); hillcrowd(land, S(8) + 0.1, 0.75, 7, 0.1)
whoomph(land, 1.7, 0.92); slam(land + 0.015, 0.7, 180); cue('BIG THUMP, he is down (lands)', land); skis(land + 0.07, he7, 0.6, 0.35, 26, 20, 3); spray(land + 0.05, he7 + 0.15, 0.8)
roar(land + 0.02, land + 0.4, la7 + 0.3, 2.1, 2); clap(land + 0.3, la7 + 0.2, 1.0, 8); cue('CROWD ROAR (one piece)', land + 0.45)
whizz(he7 + 0.02, 0.5, 0.8, 0.7, 'whoosh:794818', 2); cue("a rival sails over (He's also)", he7 + 0.2)
for k, w in enumerate((la7, bt7)):
    for j in range(3): tap(w - 0.1 + 0.07 * j, 0.5, j + k, 620 - 90 * j)
    slam(w + 0.13, 0.75, 260 - 40 * k); aww(w + 0.24, 0.5, k, 0.75); cue(f'name drops to the bottom {k + 1}', w + 0.13); cue(f'crowd aww {k + 1}', w + 0.24)
flap(by7, 0.35, 0.3, 1)
# ==== 8 EVERYONE LOVES HIM; then the closing ceremony, where the man in charge speaks
ev8, at8, mn8, so8, sr8, ea8 = WT(8, 'everyone') - 0.1, WT(8, 'at'), WT(8, 'man'), WT(8, 'some'), WT(8, 'soared'), WT(8, 'eagle')
hillcrowd(S(8) - 0.1, at8 + 0.05, 0.9, 30); snowsteps(ev8 - 0.3, 5, 0.13, 0.5); cue('fans run in', ev8 - 0.3); roar(ev8 - 0.1, ev8 + 0.4, at8 + 0.35, 1.1, 3); clap(ev8, at8 + 0.2, 0.9, 7); cue('CHEER (everyone loves him)', ev8 + 0.4)
for j in range(3): flap(ev8 + 0.25 + 0.22 * j, 0.5, 0.24, j)
cue('banner and wings flap', ev8 + 0.25)
murmur(at8 - 0.1, S(9) + 0.3, 0.9, 12, 1000, 0.6); beds('cheer:678541', at8 - 0.1, S(9) + 0.3, 0.022, 200, 1600, 14, 0.3, 0.3, 0.7); beds('wind:844604', at8 - 0.1, S(9) + 0.3, 0.012, 90, 900, 9); cue('night stadium', at8)
whizz(at8 + 0.05, 0.55, 0.8, 0.65); cue('camera swoops over the stadium', at8 + 0.05); clap(at8 + 0.1, mn8 + 0.9, 1.0, 9); cue('applause (closing ceremony)', WT(8, 'ceremony'))
for j in range(2): place(thump(120, 0.16, 0.04), mn8 + 0.95 + 0.16 * j, 0.45); rec('impact:799644', mn8 + 0.95 + 0.16 * j, 0.4, 0.14, 80, 2200, j)
cue('taps the microphone (gives)', mn8 + 0.95); flap(sr8, 0.4, 0.3, 2)
roar(E(8) - 0.05, E(8) + 0.35, WT(9, 'worst') + 0.35, 1.25, 1); clap(E(8), WT(9, 'the') + 0.35, 0.9, 6); cue('ROAR, they lift him up (after eagle!)', E(8) + 0.35)
# ==== 9 HOW DID HE GET IN? quiet snow, clipboard pages
th9, ev9, in9 = WT(9, 'the'), WT(9, 'ever'), WT(9, 'in'); highwind(th9 - 0.2, S(10) + 0.1, 0.85, 25); hillcrowd(th9 - 0.2, S(10) + 0.1, 0.4, 18)
for j in range(3): t = th9 + 0.15 + 0.6 * j; rec('paper:414555' if j % 2 else 'paper:257702', t, 0.6, 0.35, 200, 4200, j % 2); cue(f'clipboard page {j + 1}', t)
snowsteps(ev9 - 0.1, 2, 0.24, 0.35, 3)
# ==== 10 THE LOOPHOLE: a busy sign-up hall, one dead quiet British desk, and a podium of one
pk10, ow10, an10, no10, ap10, so10, be10, al10, wo10 = WT(10, 'picked'), WT(10, 'own'), WT(10, 'and'), WT(10, 'nobody'), WT(10, 'applied'), WT(10, 'so'), WT(10, 'best'), WT(10, 'also') + 0.1, WT(10, 'worst') - 0.02
lab_(S(10) - 0.1, so10, 0.8); murmur(S(10) - 0.1, an10 + 0.1, 1.25, 5, 1150, 0.7); steps(S(10) + 0.1, 5, 0.3, 0.5, 'footsteps_hard:813622', 2600, 1.0, 1); cue('sign-up hall, queues shuffle', S(10) + 0.1)
stampdown(pk10 + 0.08, 0.6); cue('desk stamps one through (picked)', pk10 + 0.08)
for j in range(4): rec('impact:799644', ow10 + 0.09 * j + 0.28, 0.35, 0.14, 70, 2000, j)
cue('jumpers hop (own)', ow10 + 0.28); murmur(an10 - 0.1, so10 + 0.1, 0.3, 50, 700); steps(an10 + 0.22, 3, 0.2, 0.6); cue('Eddie walks up alone (Britain)', an10 + 0.22); rec('creak:590171', no10 + 0.1, 0.4, 0.5, 200, 3200, 1, 0.8); cue('chair creaks in the quiet (nobody else)', no10 + 0.1)
stampdown(ap10 + 0.02, 1.25); cue('STAMP, he is in (applied)', ap10 + 0.02)
highwind(so10 - 0.1, S(11) + 0.05, 0.5, 3); hillcrowd(so10 - 0.1, S(11) + 0.05, 0.8, 21); clap(so10, al10 + 0.1, 0.8, 8); roar(be10 - 0.15, be10 + 0.2, al10 + 0.15, 0.7, 4); shine(be10 + 0.12, 0.35); cue('small cheer, first place (best)', be10 + 0.12)
whizz(al10, 0.55, wo10 - al10 + 0.1, 0.9); whoomph(wo10, 0.8, 1.15); aww(wo10 + 0.08, 0.35, 1, 0.5); cue('hops down to last place (worst)', wo10)
# ==== 11 A RACE WITH ONE RUNNER: his own feet, the tape, then only birds
tp11, bc11, tu11 = WT(11, 'winning') + 0.12, WT(11, 'because') - 0.06, WT(11, 'turned'); beds('birds:377152', S(11) - 0.05, S(12) + 0.1, 0.04, 300, 4200, 20); beds('wind:579250', S(11) - 0.05, S(12) + 0.1, 0.018, 200, 1600, 70); cue('empty school field, birds', S(11))
steps(S(11) + 0.0, 4, 0.145, 0.6, 'footsteps_forest:530384', 2600, 1.05); cue('one pair of running feet', S(11)); rec('sheets:435293', tp11, 0.7, 0.22, 300, 4200, 1, 1.6); place(wood(700), tp11, 0.35); cue('breaks the tape (winning)', tp11); steps(tp11 + 0.18, 2, 0.2, 0.4, 'footsteps_forest:530384', 2400, 1.0, 2)
rec('birds:517803', bc11 + 0.55, 0.3, 0.6, 900, 4200, start=2.2, fi=0.03); cue('one blackbird answers (nobody else)', bc11 + 0.55); flap(tu11 + 0.05, 0.3, 0.28, 3)
# ==== 12 THE NEW RULE: grumbling committee, hammers, the sign, two pass, the gate opens
wn12, so12, ru12, nw12, tp12, bg12, bf12 = WT(12, 'want'), WT(12, 'so') - 0.06, WT(12, 'rule'), WT(12, 'now') - 0.05, WT(12, 'top'), WT(12, 'big') - 0.05, WT(12, 'before') - 0.1
lab_(S(12) - 0.1, so12 + 0.1, 0.7); murmur(S(12) - 0.1, so12 + 0.1, 1.7, 36, 900, 0.58); cue('committee grumbles', S(12))
for j in range(3): slam(wn12 + 0.02 + 0.35 * j, 0.6 - 0.1 * j, 230)
cue('fist on the table (want)', wn12 + 0.02)
highwind(so12 - 0.1, S(13) + 0.05, 0.85, 40); hillcrowd(so12 - 0.1, S(13) + 0.05, 0.4, 2)
for ph, f, g in ((0.0, 410, 0.75), (1.2, 480, 0.6)):   # hammers land when |sin((t - rule) * 7.5 + ph)| = 0, as drawn
    k = int(np.ceil(((so12 + 0.05 - ru12) * 7.5 + ph) / np.pi))
    while (t := ru12 + (k * np.pi - ph) / 7.5) < nw12 - 0.03: tap(t, g, k, f); k += 1
cue('two hammers on the gate (made a rule)', so12 + 0.1); slam(ru12, 1.2, 220); rec('impact:568816', ru12, 0.6, 0.4, 70, 2600, 1); cue('SIGN SLAMS DOWN (rule)', ru12)
for j, t in enumerate((tp12, bg12)): shine(t, 0.38); rec('impact:799644', t + 0.28, 0.35, 0.14, 70, 2000, j); cue(f'tick {j + 1}, he may jump', t)
rec('metal:508281', bf12 + 0.03, 0.22, 0.5, 200, 3000, 0, 0.9); cue('gate swings open (before)', bf12 + 0.03); snowsteps(bf12 + 0.3, 4, 0.3, 0.55); cue('they walk through', bf12 + 0.3); shape('cheer:480755', WT(12, 'let'), S(13) + 0.3, [(WT(12, 'let'), 0), (WT(12, 'you', 2), 0.07), (S(13) + 0.3, 0)], 250, 2400, 5)
# ==== 13 THE EDDIE THE EAGLE RULE, stamped
ed13, eg13 = WT(13, 'eddie'), WT(13, 'eagle') + 0.05; lab_(S(13) - 0.1, S(14) + 0.1, 0.8); murmur(S(13) - 0.1, S(14) + 0.1, 0.9, 58, 850, 0.6); rec('paper:332112', S(13) + 0.12, 0.6, 0.5, 200, 4200); cue('rule book opens (People)', S(13) + 0.12)
flap(ed13 - 0.1, 0.35, 0.3, 5); stampdown(eg13, 1.3); cue('BIG STAMP (Eagle)', eg13); steps(eg13 + 0.3, 1, 0.3, 0.5); shape('crowd:811103', eg13 + 0.1, S(14) + 0.2, [(eg13 + 0.1, 0), (eg13 + 0.35, 0.045), (S(14) + 0.2, 0)], 250, 2600, 10)
# ==== 14 THREE TRIES, three bounces; the last time only the wind
h1, h2, h3 = WT(14, 'get') + 0.02, WT(14, 'three') + 0.08, WT(14, 'times') + 0.12; nv14 = WT(14, 'never'); highwind(S(14) - 0.1, S(15) + 0.1, 0.95, 28); hillcrowd(S(14) - 0.1, S(15) + 0.1, 0.4, 33)
for j, (a, h) in enumerate(((S(14) - 0.05, h1), (h1 + 0.34, h2), (h2 + 0.36, h3))):
    n = max(1, int((h - a) / 0.14)); snowsteps(h - 0.14 * n, n, 0.14, 0.5, j); slam(h, 0.85 - 0.06 * j, 260 - 25 * j); rec('metal:508281', h + 0.02, 0.22, 0.3, 200, 3000, 1, 1.0 - 0.08 * j); whoomph(h + 0.42, 0.45, 1.3) if j == 2 else None; cue(f'BONK off the gate {j + 1}', h)
    aww(h + 0.12, 0.3 + 0.08 * j, j, 0.6 + 0.25 * (j == 2))
flap(nv14, 0.4, 0.3, 2); cue('he shrugs (never)', nv14); gust(nv14, nv14 + 0.4, S(15) + 0.2, 0.7, 0.9, 11)
# ==== 15 WOULD YOU HAVE LET HIM JUMP? back on the bar, the drop below
ju15 = WT(15, 'jump'); highwind(S(15) - 0.1, D_ + 0.2, 1.2, 46); hillcrowd(S(15) - 0.1, D_ + 0.2, 0.6, 9); cue('top of the hill again', S(15)); rec('creak:478667', WT(15, 'you'), 0.35, 0.5, 150, 2600, 1); cue('bar creaks', WT(15, 'you'))
tap(ju15 - 0.02, 0.5, 1, 600); shine(ju15 + 0.02, 0.32); cue('thumbs up (jump)', ju15); roar(ju15 - 0.1, ju15 + 0.3, D_ + 0.6, 0.6, 5)

# ---- foreground and foley: about 16 effects a minute stand out; every other sound (steps, cloth, paper, creaks) sits FOLEY dB lower as quiet detail
FOLEY = 5.0
FRONT = [(tl0, 0.7), (hit1, 0.5), (S(2) + 0.12, 0.9), (s0, s1 - s0 + 0.1), (S(3) - 0.16, 0.5), (go3 + 0.14, 0.3), (T5, 0.9), (tip, 0.6), (of6, lip + 0.5 - of6), (land, 0.8), (la7 + 0.1, 0.4), (bt7 + 0.1, 0.4),
         (ap10, 0.4), (wo10, 0.4), (tp11, 0.3), (ru12, 0.5), (eg13, 0.5), (h1, 0.3), (h2, 0.3), (h3, 0.6), (ju15 - 0.05, 0.4)]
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
