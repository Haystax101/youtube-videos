"""Voice + recorded CC0 sound design for the 1904 marathon-by-car Short (050). NO MUSIC AT ALL (george, 28 Dec): place ambience and
recorded effects only. Recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx). A cue names its recording by
freesound id; if that file is missing the folder's longest file stands in, and an empty folder skips the cue (listed at the end).
Every cue is keyed to a narration word (WT) with the same small offsets as shots.js, so a new timeline.json only needs a re-run.
Two buses: BED (place ambience, g = RMS) and HIT (effects, g = peak). Both go through one gain, solved so the voice sits TARGET LU over
the effects, then a soft limit and a zero-latency peak limiter. Nothing is synthesised. Beds stay under 3.5 kHz (birds under 5 kHz).
Signature sound: the CAR ENGINE (frame 1, picking Fred up, the ride, its death, the memory of it, the rule board, the question) and its horn.
Stand-ins: no dog, no panting, no bulb horn and no cork in the library (see bark, pant, toot, cork)."""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sfxlib import Sfx
SR = 48000; TARGET = 9.4
here = sys.argv[1]; lib = Sfx(SR, seed=50, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
N = -(-max(len(voice), int((D_ + 0.5) * SR)) // 4800) * 4800; voice = np.pad(voice, (0, N - len(voice)))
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
def band(x, lo=0, hi=20000):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    w = np.clip((f - lo * 0.7) / max(1, lo * 0.3), 0, 1) if lo else np.ones_like(f)
    return np.fft.irfft(X * w * np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1), len(x))
def F(ref):   # 'folder:id' -> that recording (or the folder's longest, or None)
    fo, i = ref.split(':'); fs = lib.files(fo)
    if not fs: MISSING.add(ref); return None
    f = next((f for f in fs if os.path.basename(f).startswith(i + '_')), None)
    if f is None: SUBST.add(ref); f = max(fs, key=lambda f: (sf.info(f).duration, f))
    if ref not in TRIM:   # sfxlib trims leading silence: remember how much, so `start` can be a time in the file itself
        x, sr = sf.read(f, dtype='float32', always_2d=True); x = np.abs(x.mean(1)); TRIM[ref] = float(np.argmax(x > 0.02 * x.max())) / sr
    return lib.load(f)
TRIM = {}
def rate(x, r): return x if r == 1 else np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def pkn(x): return x / (np.abs(x).max() + 1e-9)
def cut(ref, start, dur, r=1.0):   # `dur` s of a recording from file time `start`, looped if it is short
    x = F(ref)
    if x is None: return None
    s = int(max(0, start - TRIM[ref]) * SR) % len(x); n = int(dur * r * SR) + 2
    if len(x) - s < n: x = np.tile(x, (s + n) // len(x) + 1)
    return rate(x[s:s + n], r)[:int(dur * SR)]
def beds(ref, a, b, g, lo=80, hi=3500, start=0.0, fi=0.35, fo=0.35, r=1.0):   # an ambience bed, g = its RMS
    if b - a < 0.1: return
    x = cut(ref, start, b - a, r)
    if x is not None: x = band(x, lo, hi); put(bed, fade(x / (np.sqrt(np.mean(x ** 2)) + 1e-9), fi, fo), a, g)
PK = {}
def peakat(x, nth=0):   # index of the onset of the nth-loudest moment (loudest dozen kept per recording)
    w = SR // 50
    if id(x) not in PK:
        e = np.sqrt(box(x ** 2, w)); q = e[::w]; got = []
        for i in np.argsort(q)[::-1]:
            if all(abs(i - p) > 15 for p in got): got.append(i)
            if len(got) > 11: break
        PK[id(x)] = (e, got)
    e, got = PK[id(x)]; i = got[min(nth, len(got) - 1)] * w; s = i
    while s > max(0, i - SR // 2) and e[s] > 0.25 * e[i]: s -= w // 4
    return max(0, s)
def snd(ref, dur, lo=60, hi=4800, nth=0, r=1.0, start=None, fi=0.004, fo=None):   # a recorded hit, peak 1 (start = seconds in the file)
    x = F(ref)
    if x is None: return None
    s = peakat(x, nth) if start is None else int(max(0, start - TRIM[ref]) * SR)
    y = rate(x[s:s + int(dur * r * SR) + 2], r)
    return fade(pkn(band(y, lo, hi)), fi, min(0.35, dur * 0.45) if fo is None else fo) if len(y) > 50 else None
def rec(ref, at, g, dur=0.5, *a, **k): place(snd(ref, dur, *a, **k), at, g)
def every(a, b, per, fn):   # fn(t, k) every `per` s
    k = 0
    while a + k * per < b: fn(a + k * per, k); k += 1
# ---- shared recorded sounds (every one is a recording; a few are sped up or slowed down)
def whizz(at, g, dur=0.4, r=1.0, ref='whoosh:614170', nth=0):   # something cutting the air (peak near at + dur/2)
    x = F(ref)
    if x is None: return
    w = int(dur * r * SR); c = peakat(x, nth) + w // 4; s = max(0, c - w // 2); y = rate(x[s:s + w], r); y = pkn(band(y, 150, 4200)); place(y * np.sin(np.pi * np.arange(len(y)) / len(y)) ** 0.8, at, g)
def cloth(at, g, dur=0.4, k=0): rec('sheets:435293', at, g, dur, 150, 4000, k)
def thud(at, g, k=0): rec(('fall:417994', 'fall:667391', 'fall:264879')[k % 3], at, g, 0.35, 40, 2600)
def pop(at, g, r=1.0): rec('click:546974', at, g, 0.16, 200, 5000, r=r); rec('gulp:795472', at, 0.6 * g, 0.18, 150, 4000, r=1.5 * r)   # a sign, tick box or question mark popping up
def ding(at, g, r=1.0): rec('ding:571513', at, g, 0.75, 300, 7000, r=r, start=0.0, fo=0.4)
def medal(at, g): rec('cash:878619', at, g, 1.0, 400, 7000, start=0.0, fo=0.6)   # a bright coin-like ring
def wrong(at, g, dur=0.38): rec('alarm:343046', at, g, dur, 150, 5000, start=0.5, fo=0.05)   # the red cross: a flat low buzz
def gasp(at, g, r=1.0): rec('scream:635110', at, g, 1.25 / r, 100, 3500, r=r, start=0.0, fi=0.02)
def groan(at, g, dur=1.1): rec('scream:635110', at, 0.8 * g, dur, 90, 3000, r=0.72, start=0.0, fi=0.06); rec('scream:635110', at + 0.04, 0.5 * g, dur, 90, 2600, r=0.58, start=0.0, fi=0.08)   # a crowd's falling "ohhh"
def roar(at, g, dur=2.0, hold=0.45, fi=0.05):   # the whole stand up at once
    rec('cheer:678541', at, g, dur, 150, 3600, start=0.0, fi=fi, fo=dur * hold); rec('crowd:264377', at, 0.7 * g, dur, 150, 3600, start=5.8, fi=fi * 2, fo=dur * hold)
    rec('crowd:478414', at + 0.1, 0.35 * g, dur, 200, 3600, start=5.6, fi=0.2, fo=dur * hold)
def clap(at, g, dur): rec('crowd:478414', at, g, dur, 200, 3600, start=5.6, fi=0.15, fo=dur * 0.4)
def murmur(a, b, g, start=8.0, hi=1500, fi=0.3, fo=0.3):   # many voices, no words: one bar-room recording twice, slowed and offset (NOT tavern/178525: music in it)
    beds('tavern:651364', a, b, 0.75 * g, 140, hi, start % 50, fi, fo, 0.9); beds('tavern:651364', a, b, 0.65 * g, 140, hi, (start + 23) % 50, fi, fo, 0.8)
def big(a, b, g, lo=120, hi=3000, start=0.0, fi=0.3, fo=0.3):   # a large generic crowd, two recordings deep (NOT crowd/160423: a political rally)
    beds('cheer:678541', a, b, 0.85 * g, lo, hi, start % 16, fi, fo, 0.88); beds('cheer:480755', a, b, 0.5 * g, lo, hi, start % 4, fi, fo, 0.85)
def pant(at, g, r=1.5): rec('scream:583594', at, g, 0.52 / r, 200, 3600, r=r, start=74.55, fi=0.05, fo=0.1)   # one breath out
def grunt(at, g, dur=0.45, start=26.1, r=1.0): rec('scream:583594', at, g, dur, 120, 3200, r=r, start=start, fi=0.03, fo=0.15)
def heart_(at, g): rec('heart:784658', at, g, 0.2, 40, 900, r=2.2, start=0.0); thud(at, 0.5 * g, 2)
# ---- 1904
def putter(a, b, g, f0=10.5, f1=None, fi=0.04, fo=0.12, miss=0.0, seed=1, hi=2600):   # THE MOTIF: an old one-lung car engine. Single firing strokes cut from a recorded
    # engine (tractor:637884), re-fired f0 -> f1 times a second, strong-weak, over the same engine slowed; miss = share of misfires. g = RMS
    x = F('tractor:637884')
    if x is None or b - a < 0.1: return
    f1 = f1 or f0; rng = np.random.default_rng(seed); y = np.zeros(int((b - a + 0.3) * SR)); t = 0.0; k = 0; n = int(0.085 * SR)
    e = np.minimum(1, np.arange(n) / (0.003 * SR)) * np.exp(-np.arange(n) / (0.026 * SR))
    while t < b - a:
        if rng.random() >= miss:
            s = rng.integers(SR, len(x) - SR); q = rate(x[s:s + int(n * 0.62) + 3], 0.62)[:n]; i = int(t * SR); q = pkn(q) * e[:len(q)]; y[i:i + len(q)] += q * (1.0, 0.62)[k % 2] * rng.uniform(0.85, 1.1)
        t += (1 + rng.uniform(-0.05, 0.05) * (1 + 6 * miss)) / (f0 + (f1 - f0) * t / (b - a)); k += 1
    y = band(y, 55, hi)[:int((b - a) * SR)]; y /= np.sqrt(np.mean(y ** 2)) / (1 - 0.6 * miss) + 1e-9
    put(bed, fade(y, fi, fo), a, g); beds('tractor:637884', a, b, 0.32 * g, 50, 900, 3 + seed, fi, fo, 0.55)
def toot(at, g, n=2, r=0.9):   # the rubber-bulb horn: a reedy recorded honk with a street horn under it
    for k in range(n): L = (0.14, 0.28)[k % 2]; rec('cartoon:517634', at + 0.21 * k, 0.8 * g, L, 250, 4000, r=r, start=12.4, fi=0.008, fo=0.04); rec('street:839450', at + 0.21 * k, 0.45 * g, L, 250, 3200, r=0.72, start=75.95, fi=0.008, fo=0.05)
def backfire(at, g): rec('tractor:453983', at, g, 0.3, 60, 4500); rec('crash:520720', at, 0.6 * g, 0.25, 60, 3500); thud(at, 0.6 * g, 0)
STEPS = [0.3, 0.86, 1.48, 2.3, 3.52, 3.96, 4.54, 5.2, 6.0, 6.46, 7.02, 7.8]
def step(at, g, k=0, r=1.15): rec('footsteps_forest:534478', at, g * (1, 0.8)[k % 2], 0.22, 80, 4500, r=r, start=STEPS[k % 12] - 0.05)   # one shoe on gravel
def steps(a, b, per, g, k0=0, r=1.15): every(a, b, per, lambda t, k: step(t, g * (0.9 + 0.1 * ((k * 3) % 2)), k + k0, r))
def pack(a, b, g, seed=0):   # several runners at once
    for j, p in enumerate((0.31, 0.34, 0.37)): steps(a + 0.07 * j, b, p, g * (1, 0.7, 0.6)[j], 3 * j + seed)
def pants(a, b, per, g, r=1.5): every(a, b, per, lambda t, k: pant(t, g * (1, 0.75)[k % 2], r * (1, 1.12)[k % 2]))
def drag(a, b, per, g):   # a man who can barely lift his feet
    every(a, b, per, lambda t, k: (step(t, g, k, 0.85), rec('sheets:435293', t + 0.12, 0.45 * g, 0.3, 200, 3000, k % 4, 0.8, fi=0.06)))
def bark(at, g, k=0): rec('parrot:426274', at, g, 0.45, 60, 5000, r=(0.45, 0.47, 0.44)[k % 3], start=27.65, fo=0.04)   # no dog in the library: an aviary bird slowed down, which reads as a bark
def glass(at, g, k=0, r=1.0): rec('sizzle:151457', at, 0.8 * g, 0.4, 500, 6000, r=r * (1, 1.12, 0.9)[k % 3], start=(9.0, 10.5, 15.0)[k % 3], fo=0.28); rec('gulp:288929', at, 0.45 * g, 0.3, 900, 8000, r=0.9 * r, start=7.5, fo=0.2)   # a clink
def rattle(at, g, k=0): rec('sizzle:151457', at, g, 0.11, 500, 5500, r=(1.2, 1.35, 1.1)[k % 3], start=(9.0, 10.5, 15.0)[k % 3], fo=0.05)
def cork(at, g): rec('impact:477413', at, g, 0.12, 200, 5000, 0, 0.8); rec('gulp:795472', at + 0.01, 0.8 * g, 0.16, 150, 4000, r=1.25)
def road(a, b, g=1.0, start=0.0, fi=0.3, fo=0.3, folk=1.0):   # a 1904 main street: spectators on the boardwalk, sparrows, warm wind
    murmur(a, b, 0.035 * g * folk, 6 + start, 1500, fi, fo); beds('birds:188371', a, b, 0.022 * g, 900, 4500, start, fi, fo); beds('wind:844604', a, b, 0.014 * g, 100, 1200, start, fi, fo)
def country(a, b, g=1.0, start=0.0, fi=0.3, fo=0.3):   # orchard: birdsong, wind in leaves, a far insect hum
    beds('birds:402381', a, b, 0.04 * g, 600, 5000, 8 + start, fi, fo); beds('birds:188371', a, b, 0.02 * g, 900, 4500, 20 + start, fi, fo); beds('wind:844604', a, b, 0.022 * g, 100, 1500, 8 + start, fi, fo); beds('farm:488048', a, b, 0.006 * g, 400, 3200, 1, fi, fo)
def stand(a, b, g=1.0, start=0.0, fi=0.3, fo=0.3, happy=1.0):   # the packed grandstand
    beds('crowd:264377', a, b, 0.05 * g * happy, 120, 3000, start % 14, fi, fo); big(a, b, 0.045 * g, 120, 2800, 12 + start, fi, fo); beds('wind:844604', a, b, 0.008, 100, 1200, start, fi, fo)

# Event times follow the picture (shots.js) where it has its own.
# ==== 0 HOOK road: the car engine from the very first frame, two runners puffing beside it, horn on "car"
in0, ca0 = WT(0, 'in') - 0.12, WT(0, 'car')
road(0, S(1) + 0.05, 1.2, 0, 0.01); putter(0, S(1), 0.13, 10.5, 11.5, 0.004, 0.2, seed=2); cue('ENGINE putter from frame 1', 0.0)
pack(0.03, S(1) - 0.05, 0.3); pants(0.12, S(1) - 0.1, 0.42, 0.34); cue('two runners: gravel steps, panting', 0.12)
rec('cheer:678541', 0.0, 0.22, 2.0, 200, 3200, start=6.0, fi=0.02, fo=1.0); cue('street cheer', 0.0)
whizz(in0 - 0.05, 0.3, 0.35); toot(ca0 + 0.02, 0.6); cue('horn toot-toot (car)', ca0 + 0.02)
# ==== 1 STAKES stadium: medal and tape, then a man who is not well
ma1, an1, so1, wo1 = WT(1, 'marathon'), WT(1, 'and') - 0.05, WT(1, 'something') - 0.1, WT(1, 'worse')
stand(S(1) - 0.08, an1 + 0.1, 1.2, 0, 0.12); roar(S(1) - 0.03, 0.75, max(1.2, an1 - S(1) + 0.3)); cue('stadium cheer', S(1)); medal(ma1 + 0.12, 0.5); cue('medal ding (marathon)', ma1 + 0.12)
stand(an1 - 0.05, S(2) + 0.05, 0.75, 6, happy=0.4); drag(an1 + 0.1, S(2) - 0.15, 0.56, 0.6); pants(an1 + 0.25, S(2) - 0.2, 0.62, 0.42, 1.05); cue('dragging feet, heavy breath', an1 + 0.1)
glass(so1 + 0.12, 0.6, 0); glass(wo1, 0.45, 2); cue('bottle clinks (something, worse)', so1 + 0.12)
# ==== 2 QUIT country: jogging, cramp, the car pulls up, in he climbs
fr2, ni2, cr2, so2, qu2, cl2, ca2 = WT(2, 'fred'), WT(2, 'nine') - 0.05, WT(2, 'cramps') - 0.08, WT(2, 'so') - 0.03, WT(2, 'quits'), WT(2, 'climbs') - 0.05, WT(2, 'car')
country(S(2) - 0.08, S(3) + 0.05, 1.5, 0, 0.15); steps(S(2) + 0.02, cr2 - 0.05, 0.3, 0.5); steps(S(2) + 0.1, ni2, 0.35, 0.28, 5); pants(S(2) + 0.2, cr2 - 0.1, 0.6, 0.3); cue('gravel jog', S(2) + 0.02)
grunt(cr2 + 0.02, 0.6, 0.5); cue('cramp: grunt', cr2 + 0.02); every(cr2 + 0.18, so2, 0.31, lambda t, k: step(t, 0.55, k)); cue('hops', cr2 + 0.18)
putter(so2 - 0.45, cl2 + 0.1, 0.115, 13, 8.5, 0.4, 0.1, seed=3); rec('metal:81268', so2 + 0.78, 0.3, 0.3, 200, 3500); toot(qu2 + 0.05, 0.5); cue('car pulls up, toot (quits)', qu2 + 0.05)
putter(cl2, S(3), 0.1, 8.5, 12, 0.1, 0.25, seed=4); cloth(cl2, 0.4, 0.4); rec('creak:455851', cl2 + 0.15, 0.4, 0.35, 150, 3500, 1); thud(cl2 + 0.62, 0.7); ding(cl2 + 0.64, 0.3, 1.2); cue('climbs in, drops into the seat', cl2 + 0.62)
# ==== 3 HEAT AND DUST: thermometer up, wheels, one bucket
it3, nd3, de3, ro3, dp3, on3, wa3, st3, th3 = WT(3, "it's") - 0.06, WT(3, 'ninety'), WT(3, 'degrees'), WT(3, 'the') - 0.05, WT(3, 'deep'), WT(3, 'and', 2) - 0.05, WT(3, 'water'), WT(3, 'stop'), WT(3, 'thirty') - 0.35
road(S(3) - 0.1, S(4) + 0.05, 1.8, 20); beds('farm:488048', S(3), ro3 + 0.2, 0.022, 400, 3300, 1); pack(S(3), it3, 0.34, 1); pants(S(3) + 0.05, it3 + 0.2, 0.36, 0.42, 1.3); cue('worn-out runners', S(3))
rec('cartoon:517634', nd3 - 0.1, 0.3, 0.7, 300, 4500, r=2.0, start=2.9, fi=0.05, fo=0.05); medal(nd3 + 0.6, 0.35); cue('thermometer shoots up (ninety), slide whistle', nd3 - 0.1); grunt(de3 + 0.1, 0.4, 0.6, 67.6, 0.95); cue('he wilts', de3 + 0.1)
putter(ro3 - 0.1, on3 + 0.1, 0.105, 11, 11, 0.12, 0.25, seed=5); pack(ro3, on3, 0.28, 2); beds('footsteps_forest:419164', ro3, on3 + 0.05, 0.03, 200, 3200, 0, 0.1, 0.2, 1.4); cue('car wheels grind through dust', ro3)
for j, t in enumerate((dp3 - 0.05, dp3 + 0.28, dp3 + 0.55)): grunt(t, 0.42 - 0.05 * j, 0.22, 26.1, 1.25 + 0.15 * j)
cue('runners splutter (deep)', dp3 - 0.05); thud(on3 + 0.08, 0.4, 1); rec('metal:81268', on3 + 0.1, 0.3, 0.4, 250, 4200); cue('bucket', on3 + 0.1)
rec('water:867458', wa3 - 0.12, 0.5, 0.6, 200, 4200, start=0.0); rec('water:50623', st3 + 0.1, 0.55, 0.3, 200, 4000, 0); rec('water:50623', st3 + 0.62, 0.4, 0.3, 200, 4000, 1); cue('one cup, two drips (water stop)', wa3 - 0.12)
murmur(th3 - 0.1, S(4) + 0.05, 0.06, 20, 1500); every(th3 + 0.1, S(4) - 0.1, 0.33, lambda t, k: step(t, 0.28, k, 0.95)); cue('long queue shuffles and grumbles', th3)
# ==== 4 RIDE: engine cruising, posts flicking past, horn, waving
fr4, wv4, ev4, pa4 = WT(4, 'fred'), WT(4, 'waving') - 0.08, WT(4, 'everyone'), WT(4, 'passes')
country(S(4) - 0.1, S(5) + 0.05, 1.05, 14, 0.15); putter(S(4) - 0.08, S(5) + 0.1, 0.125, 12, 12.5, 0.1, 0.35, seed=6); cue('engine cruising', S(4))
every(fr4 + 0.1, wv4, 1.95 / 5.2, lambda t, k: whizz(t - 0.12, 0.3, 0.26, 1.3)); cue('mileposts whip past', fr4 + 0.1)
toot(wv4 + 0.06, 0.55); cue('horn (waving)', wv4 + 0.06); pack(wv4, S(5), 0.3, 4); pants(wv4 + 0.1, S(5), 0.4, 0.34); rec('tavern:467963', ev4 + 0.1, 0.32, max(0.6, S(5) - ev4 - 0.1), 180, 3400, start=0.3, fi=0.05, fo=0.3); cue('Fred chuckles past runners', ev4 + 0.1); gasp(ev4 - 0.1, 0.22, 1.3)
# ==== 5 OTHERS: rotten apple, a nap, a dog
on5, ea5, ro5, ap5, an5, na5, ot5, ch5, of5, do5 = WT(5, 'one') - 0.05, WT(5, 'eaten'), WT(5, 'rotten'), WT(5, 'apples') - 0.1, WT(5, 'and') - 0.05, WT(5, 'nap'), WT(5, 'another') - 0.05, WT(5, 'chased'), WT(5, 'off') - 0.25, WT(5, 'dog')
country(S(5) - 0.05, S(6) + 0.05, 1.35, 30); pack(S(5), on5, 0.3, 5); pants(S(5), on5 - 0.1, 0.5, 0.42, 1.15); cue('stumbling runners', S(5))
rec('snack:778212', ea5 - 0.02, 0.6, 0.3, 200, 4800, start=3.0); rec('bones:147993', ea5, 0.55, 0.18, 200, 4800, r=0.8); rec('snack:778212', ea5 + 0.32, 0.4, 0.4, 200, 4500, start=3.6); cue('apple bite, chewing (eaten)', ea5)
rec('stomach:447911', ap5 - 0.05, 0.4, 0.5, 60, 1200, start=0.2); grunt(ap5 + 0.05, 0.5, 0.45, 67.6, 0.9); cue('stomach gurgle, queasy groan (apples)', ap5)
L5 = max(1.0, ot5 - an5); rec('gulp:288929', an5 + 0.02, 1.0, L5, 90, 4000, start=9.0, fi=0.05, fo=0.2); rec('bed:512982', an5 + 0.02, 0.9, L5, 80, 3500, start=7.5, fi=0.05, fo=0.2); cue('SNORING (nap)', an5 + 0.05)
steps(ot5, S(6) - 0.05, 0.2, 0.5); pants(ot5 + 0.05, S(6) - 0.1, 0.3, 0.3, 1.8); grunt(ot5 + 0.35, 0.45, 0.35, 23.0, 1.5); cue('runner bolts', ot5)
every(ot5 + 0.1, do5 + 0.3, 0.5, lambda t, k: bark(t, (1.2, 1.05, 1.15)[k % 3], k)); cue('DOG BARKS to the end of the beat', ot5 + 0.12)
# ==== 6 BREAKDOWN: the engine coughs, bangs and dies; birds; he hops out and jogs
bk6, dw6, so6, ho6, jo6 = WT(6, 'breaks'), WT(6, 'down'), WT(6, 'so') - 0.05, WT(6, 'hops') - 0.12, WT(6, 'jogs') - 0.2
country(S(6) - 0.1, S(7) + 0.05, 1.5, 4, 0.15); putter(S(6) - 0.08, bk6 - 0.22, 0.12, 12, 11, 0.1, 0.04, seed=7); putter(bk6 - 0.2, bk6 + 0.45, 0.13, 12, 6, 0.01, 0.05, 0.4, 8); cue('engine misfires', bk6 - 0.2)
backfire(bk6 + 0.02, 1.0); cue('BANG (breaks)', bk6 + 0.02); backfire(bk6 + 0.3, 0.7); cue('second backfire (down)', bk6 + 0.3)
putter(bk6 + 0.45, bk6 + 0.95, 0.075, 6.5, 2.6, 0.01, 0.15, 0.1, 9); rec('metal:426320', bk6 + 0.55, 0.22, 0.45, 300, 4000, r=0.7, start=6.0, fi=0.05); cue('last three putts, a dying squeak', bk6 + 0.45)
beds('water:852478', bk6 + 0.4, S(7), 0.022, 150, 2600, 4, 0.2, 0.3); cue('radiator bubbles', bk6 + 0.4); rec('metal:451709', so6 + 0.05, 0.4, 0.4, 200, 3500, 1); cue('bonnet up (so)', so6 + 0.05)
cloth(ho6, 0.45, 0.35, 1); thud(ho6 + 0.5, 0.65); step(ho6 + 0.52, 0.7, 2); cue('hops out, lands', ho6 + 0.5); steps(jo6 + 0.1, S(7), 0.27, 0.65); cue('jogs off', jo6 + 0.1)
# ==== 7 STADIUM: roar, tape snaps, bigger roar, medal
wi7, br7, tp7, an7, rd7, cw7, cp7 = WT(7, 'wild'), WT(7, 'breaks'), WT(7, 'tape') - 0.03, WT(7, 'and') - 0.03, WT(7, 'ready'), WT(7, 'crown') - 0.05, WT(7, 'champion')
stand(S(7) - 0.08, S(8) + 0.05, 1.45, 3, 0.1); roar(WT(7, 'crowd') - 0.1, 0.7, max(1.6, br7 - WT(7, 'crowd') + 0.5)); cue('CROWD GOES WILD', WT(7, 'crowd') - 0.1); steps(S(7), tp7 + 0.3, 0.25, 0.4)
rec('bones:763612', tp7, 0.75, 0.14, 200, 5000, start=1.95, r=0.8); whizz(tp7 - 0.05, 0.5, 0.35, 1.0, 'whoosh:794818'); cue('TAPE snaps', tp7); roar(tp7 + 0.02, 0.95, max(2.0, S(8) - tp7)); cue('ROAR', tp7 + 0.02)
every(rd7, cw7, 0.17, lambda t, k: rec('impact:708769', t, 0.2, 0.1, 150, 3000, 3 + k % 4, 0.8)); cue('excited build-up taps (get ready)', rd7); medal(cw7 + 0.05, 0.45); medal(cp7 + 0.1, 0.35); cue('laurel and medal ding (crown)', cw7 + 0.05)
# ==== 8 CAUGHT: hush, a shout, the car again as a memory, a lonely laugh, thrown out
sb8, sa8, ca8, fr8, jo8, th8, ou8 = WT(8, 'somebody'), WT(8, 'saw') - 0.15, WT(8, 'car'), WT(8, 'fred') - 0.06, WT(8, 'joke') - 0.05, WT(8, 'thrown') - 0.1, WT(8, 'out')
stand(S(8) - 0.1, fr8, 0.55, 9, happy=0.3); murmur(S(8), S(9) + 0.05, 0.05, 30); rec('scream:759458', S(8) + 0.02, 0.6, 0.45, 180, 3400, r=0.8, start=0.05, fi=0.02); rec('scream:759458', sb8 + 0.25, 0.45, 0.35, 180, 3400, r=0.72, start=0.05, fi=0.02); cue('a man shouts and points', S(8) + 0.02)
pop(sa8 + 0.02, 0.5); putter(sa8 + 0.05, fr8 + 0.05, 0.085, 11, 11.5, 0.1, 0.15, seed=10); toot(ca8 + 0.02, 0.4); cue('thought bubble: engine and toot (saw, car)', sa8 + 0.02); gasp(ca8 + 0.1, 0.55); cue('crowd gasp', ca8 + 0.1)
rec('tavern:467963', jo8 + 0.42, 0.45, 0.5, 200, 3400, start=0.0, fi=0.02, fo=0.12); cue('one awkward laugh (joke)', jo8 - 0.1)
groan(jo8 + 0.42, 0.5, 1.2); whizz(th8 - 0.1, 0.6, 0.35, 1.0, 'whoosh:794818', 1); cue('crowd groans; thumbed out (thrown)', th8 - 0.1); thud(th8 + 0.45, 0.55, 2); rec('sheets:435293', th8 + 0.45, 0.35, 0.3, 200, 3500, 2); cue('laurel lands in the dust', th8 + 0.45); every(th8 + 0.15, S(9), 0.42, lambda t, k: step(t, 0.35, k, 0.95))
# ==== 9 MYSTERY: near silence, a swinging medal, question mark
wo9 = WT(9, 'won') - 0.35; beds('wind:844604', S(9) - 0.1, S(10) + 0.05, 0.045, 100, 1500, 30); murmur(S(9) - 0.1, S(10) + 0.1, 0.045, 50, 1300); beds('birds:402381', S(9) - 0.1, S(10), 0.015, 600, 4500, 12)
every(S(9) + 0.1, wo9, 0.37, lambda t, k: rec('sword:364531', t, 0.2, 0.25, 800, 5500, r=0.9 + 0.1 * (k % 2))); cue('medal swings, clinks', S(9) + 0.1); pop(wo9 + 0.02, 0.7, 0.9); cue('question mark pops (won)', wo9 + 0.02)
# ==== 10 HICKS: dragging feet, a pounding heart, things that are not there, two men catch him
to10, he10, th10, b10, wa10, tm10 = WT(10, 'thomas'), WT(10, "he's") - 0.05, WT(10, 'things'), WT(10, 'he') - 0.05, WT(10, 'walk'), WT(10, 'team') - 0.3
stand(S(10) - 0.05, he10 + 0.1, 0.8, 2, happy=0.5); drag(S(10) + 0.05, he10, 0.58, 0.65); pants(S(10) + 0.3, he10, 0.66, 0.45, 1.0); cue('Hicks drags himself in', S(10) + 0.05)
big(he10 - 0.05, b10 + 0.1, 0.035, 80, 480, 40); every(he10 + 0.05, b10, 0.4, lambda t, k: (heart_(t, 0.7), heart_(t + 0.14, 0.45))); cue('crowd goes under water, heartbeat (seeing things)', he10 + 0.05)
for j, t in enumerate((he10 + 0.12, he10 + 0.42, th10 + 0.05)): glass(t, 0.42, j, 0.65)
cue('floating glasses chime', he10 + 0.12); every(he10 + 0.2, b10, 0.075, lambda t, k: rec('impact:708769', t, 0.2, 0.06, 300, 4500, 3 + k % 5, 1.5)); cue('finish line runs away: tiny feet', he10 + 0.2)
stand(b10 - 0.05, S(11) + 0.05, 0.75, 8, happy=0.5); drag(b10 + 0.05, S(11), 0.52, 0.65); pants(b10 + 0.2, S(11), 0.6, 0.42, 1.05); steps(tm10 - 0.1, S(11), 0.3, 0.35, 4); cloth(tm10 + 0.2, 0.55, 0.35); grunt(tm10 + 0.25, 0.5, 0.45); cue('two men grab him (team)', tm10 + 0.2)
# ==== 11 POISON: egg, cork, bottle, rat
eg11, wh11, br11, an11, sy11, tt11, ra11, po11 = WT(11, 'egg'), WT(11, 'whites'), WT(11, 'brandy') - 0.05, WT(11, 'and') - 0.04, WT(11, 'strychnine'), WT(11, "that's") - 0.05, WT(11, 'rat'), WT(11, 'poison') - 0.02
road(S(11) - 0.1, S(12) + 0.05, 2.0, 40); pack(S(11), an11, 0.26, 6); pants(S(11) + 0.1, eg11 - 0.2, 0.55, 0.36, 1.1)
rec('bones:147993', eg11 - 0.05, 0.8, 0.2, 200, 5000); rec('snack:144173', eg11 - 0.03, 0.4, 0.22, 300, 4500, start=1.45); cue('EGG CRACKS', eg11 - 0.05); rec('water:50623', wh11 + 0.05, 0.55, 0.3, 150, 3500, 2, 0.75); rec('gulp:568043', wh11 + 0.2, 0.4, 0.35, 120, 3000, start=0.7); cue('plop, gulp (whites)', wh11 + 0.05)
cork(br11 - 0.02, 0.85); cue('CORK POPS (brandy)', br11 - 0.02); rec('pour:432350', br11 + 0.12, 0.6, min(0.6, max(0.3, an11 - br11 - 0.1)), 150, 4000, start=5.1, fi=0.03); cue('glug', br11 + 0.12)
glass(an11 + 0.08, 0.65, 1); every(sy11, tt11, 0.27, lambda t, k: rec('water:50623', t, 0.28, 0.25, 200, 4000, k % 4)); cue('bottle held out, drips (strychnine)', an11 + 0.08); whizz(tt11 - 0.02, 0.5, 0.36); glass(tt11 + 0.34, 0.55, 3); cue('bottle turns to the skull', tt11 - 0.02)
rec('metal:426320', ra11 + 0.02, 0.4, 0.22, 900, 5000, r=1.15, start=6.05, fi=0.02); cue('rat squeaks (rat)', ra11 + 0.02); rec('metal:426320', po11 + 0.05, 0.38, 0.3, 700, 4800, r=0.85, start=6.05, fi=0.02); thud(po11 + 0.33, 0.6, 1); cue('rat faints, thud (poison)', po11 + 0.33)
# ==== 12 CHEMIST: one drop, wide awake, rattling cup, too much
ti12, dz12, pk12, dg12, co12, bi12, mo12, ki12 = WT(12, 'tiny') - 0.1, WT(12, 'dose') + 0.02, WT(12, 'pick') - 0.12, WT(12, 'dangerous') - 0.1, WT(12, 'coffee'), WT(12, 'bit') - 0.22, WT(12, 'more') - 0.1, WT(12, 'killed') - 0.25
beds('hum:131143', S(12) - 0.08, S(13) + 0.05, 0.045, 80, 900, 2, 0.15); murmur(S(12) - 0.08, S(13) + 0.05, 0.055, 20, 900, 0.15); beds('water:852478', S(12) - 0.08, S(13) + 0.05, 0.02, 200, 2800, 12, 0.15); cue('shop: street through the door, a bubbling flask', S(12))
rec('bell:353233', S(12) + 0.05, 0.28, 0.6, 500, 5500, r=1.6); glass(ti12, 0.4, 0); rec('water:50623', dz12 + 0.26, 0.85, 0.35, 200, 4500, 1); cue('ONE DROP (dose)', dz12 + 0.26)
rec('cartoon:517634', pk12 + 0.05, 0.3, 0.3, 300, 4500, r=3.0, start=3.2, fi=0.02, fo=0.04); pop(pk12 + 0.14, 0.7, 1.2); gasp(pk12 + 0.16, 0.3, 1.5); cue('PING: wide awake (pick me up)', pk12 + 0.14)
every(pk12 + 0.35, bi12, 0.085, lambda t, k: rattle(t, (0.36, 0.26, 0.31)[k % 3], k)); cue('cup rattles with his jitters', pk12 + 0.35); rec('gulp:568043', co12 + 0.1, 0.5, 0.45, 120, 3500, start=0.55); cue('slurp (coffee)', co12 + 0.1)
rec('pour:432350', mo12, 0.55, max(0.3, ki12 - mo12 + 0.05), 150, 3600, start=5.1, fi=0.05, fo=0.05); cue('too much pours in (more)', mo12); gasp(ki12 + 0.02, 0.45, 1.25); glass(ki12 + 0.04, 0.6, 2); rec('bell:426642', ki12 + 0.1, 0.5, 1.2, 80, 2200, 0, 0.7, fo=0.8); cue('shoves it away; one church bell (killed)', ki12 + 0.02)
# ==== 13 PAYOFF: the car crossed out, the empty box, gold
ca13, x13, an13, nb13, so13, wn13, go13 = WT(13, 'car'), WT(13, 'broke') - 0.05, WT(13, 'and') - 0.05, WT(13, 'banned') - 0.08, WT(13, 'so') - 0.05, WT(13, 'won'), WT(13, 'gold') - 0.05
stand(S(13) - 0.1, so13 + 0.1, 0.85, 5, happy=0.4); putter(S(13) + 0.02, x13 + 0.05, 0.085, 11, 11, 0.08, 0.04, seed=11); toot(ca13 - 0.02, 0.35, 1); cue('engine under the car sign', S(13) + 0.02)
rec('paper:257702', x13, 0.5, 0.2, 300, 4500); rec('paper:257702', x13 + 0.2, 0.55, 0.2, 300, 4500, 1); wrong(x13 + 0.38, 0.45); thud(x13 + 0.38, 0.5, 1); cue('car crossed out, bzzt (broke)', x13 + 0.38)
pop(an13 + 0.12, 0.45); glass(an13 + 0.14, 0.4, 1); pop(nb13 + 0.02, 0.7, 0.85); cue('bottle; NO RULE box pops empty (banned)', nb13 + 0.02); murmur(nb13, so13 + 0.1, 0.04, 60)
stand(so13 - 0.05, S(14) + 0.05, 1.3, 1, 0.15); clap(so13, 0.45, max(1.0, wn13 - so13 + 0.3)); cue('applause builds', so13); roar(wn13 - 0.12, 1.2, max(1.4, S(14) - wn13 + 0.5), 0.5, 0.12); cue('ROAR (won)', wn13 - 0.12); medal(go13 + 0.05, 0.55); cue('GOLD medal ding', go13 + 0.05)
# ==== 14 CTA: the car or the poison
ca14, po14 = WT(14, 'car') - 0.1, WT(14, 'poison') - 0.05; stand(S(14) - 0.1, D_ + 0.2, 0.7, 11, happy=0.6); putter(S(14) - 0.05, D_, 0.085, 9.5, 9.5, 0.15, 0.2, seed=12); cue('engine idles', S(14))
toot(ca14 + 0.08, 0.55); cue('horn (car)', ca14 + 0.08); cork(po14 + 0.02, 0.5); glass(po14 + 0.14, 0.6, 1); cue('cork and clink (poison)', po14 + 0.02)
MOUTH = {'fred': (WT(8, 'it'), WT(8, 'joke', end=True))}   # "it was only a joke"
# ---- mouth.json: per-frame level for quoted lines (MOUTH below: speaker -> [start, end]) plus any scripted speakers. The narrator speaks them, so a
# character that should mime its own quote can use mouthTrack(MOUTH, name); nothing else needs it.
FPS = 30; nfr = int(D_ * FPS) + 2; spk = {}
for name, (a, b) in MOUTH.items():
    v = [float(np.sqrt(np.mean(voice[int(f / FPS * SR):int((f + 1) / FPS * SR)] ** 2) + 1e-12)) if a <= f / FPS < b else 0.0 for f in range(nfr)]
    ref = np.percentile([q for q in v if q > 0] or [1], 95); spk[name] = [round(min(1, q / ref), 3) for q in v]
json.dump({'fps': FPS, 'speakers': spk}, open(f'{here}/mouth.json', 'w'))
# ---- balance and mix
raw = (bed + hit)[:N]; end = int(D_ * SR); k = int(0.12 * SR); out = np.ones(N); out[end - k:end] = np.linspace(1, 0, k); out[end:] = 0   # ends 0.3 s after the last word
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
if SUBST: print('stand-ins (id not found, longest in folder used):', ', '.join(sorted(SUBST)))
if MISSING: print('WARNING: no recordings for', ', '.join(sorted(MISSING)), f'under {lib.root}: cues skipped (does EP/assets.txt fetch sfx-v1?)')
