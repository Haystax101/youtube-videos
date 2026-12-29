"""Voice + recorded CC0 sound design for the pudding air miles Short (055). NO MUSIC AT ALL (george, 28 Dec): place ambience and effects only.
Engine as 045: recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx) and are named by freesound id;
every cue is keyed to a narration word (WT), so a new timeline.json only needs a re-run. Buses BED and HIT go through one gain,
solved here so the voice sits TARGET LU over the effects, then a soft limit and a zero-latency peak limiter.
No synthesised noise: built sounds are struck modes, gliding sines and voiced vowels only. Beds stay under about 3 kHz and hits under 5 kHz.
Signature sounds: the BARCODE BEEP, the PUDDING CUP POP and the FOIL PEEL; each comes back bigger or faster."""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sfxlib import Sfx
SR = 48000; TARGET = 8.8
here = sys.argv[1]; lib = Sfx(SR, seed=44, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
N = max(len(voice), int((D_ + 0.5) * SR)); N = -(-N // SR) * SR; voice = np.pad(voice, (0, N - len(voice)))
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
def murmur(a, b, g, lo=120, hi=1500, start=0.0, fi=0.35, fo=0.35):   # people talking with no words to follow: pub chatter slowed, muffled, three layers
    # (never crowd:160423, a real political rally, or tavern:178525, a pub with music playing)
    for off, r in ((0, 0.86), (23, 0.78), (47, 0.92)): beds('tavern:651364', a, b, g / 3 ** 0.5, lo, min(hi, 1500), (start * 0.5 + off) % 60, fi, fo, r)
_env = {}; _pk = {}
def peakat(x, nth=0):   # index of the onset of the nth-loudest moment (cached per recording)
    if (id(x), nth) not in _pk: _pk[id(x), nth] = _peak(x, nth)
    return _pk[id(x), nth]
def _peak(x, nth):
    w = SR // 50; e = _env.setdefault(id(x), None)
    if e is None: e = _env[id(x)] = np.sqrt(box(x ** 2, w))
    q = e[::w]; got = []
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
# ---- people, places, props
def cloth(at, g, dur=0.4, k=0): rec('sheets:435293', at, g, dur, 150, 4000, k)
def paper(at, g, dur=0.35, k=0): r = ('paper:414555', 'paper:257702', 'paper:332112')[k % 3]; rec(r, at, g, dur, 200, 4600, k // 3, fi=0.01)
def flap(at, g, k=0): paper(at, g, 0.16, k); place(tick(1300 + 150 * (k % 4)), at, 0.35 * g)   # one card, ticket or note landing
def whizz(at, g, dur=0.4, r=1.0, ref='whoosh:794818', nth=0):   # something swinging past (its peak near at + dur/2)
    x = F(ref)
    if x is None: return
    w = int(dur * r * SR); c = peakat(x, nth) + w // 4; s = max(0, c - w // 2); y = rate(x[s:s + w], r); y = pkn(band(y, 150, 3800)); place(y * np.sin(np.pi * np.arange(len(y)) / len(y)) ** 0.8, at, g)
def step(at, g, k=0): rec('footsteps_hard:813622', at, g, 0.28, 80, 3000, k % 5)
def steps(a, b, g, per=0.42, seed=0):
    t = a; j = seed
    while t < b - 0.08: step(t, g * (0.8 + 0.2 * (j % 2)), j); t += per * (1 + 0.1 * ((j * 7) % 3 - 1)); j += 1
def stampede(a, b, g, n=34, seed=1):   # many feet running at once
    rng = np.random.default_rng(seed)
    for t in np.sort(rng.uniform(a, b, n)): step(t, g * rng.uniform(0.5, 1), int(t * 97)); place(thump(rng.uniform(75, 115), 0.14, 0.04), t, 0.35 * g)
def gasp(at, g, r=1.0): rec('scream:635110', at, g, 1.2 / r, 100, 3300, r=r, start=0.0, fi=0.02)
def cheer(at, g, dur=1.8, ref='cheer:480755', start=0.4): rec(ref, at, g, dur, 150, 3300, start=start, fi=0.12, fo=dur * 0.5)
def laugh(at, g, dur=1.2, r=1.0): rec('tavern:467963', at, g, dur, 180, 3300, r=r, start=0.8, fi=0.06, fo=0.3)
def mutter(at, g, f0=130, n=4, seed=0, per=0.16):   # one person talking with no words: short vowels
    rng = np.random.default_rng(seed); V = (((560, 160), (1150, 240)), ((420, 120), (1700, 260)), ((680, 180), (1050, 220)))
    for j in range(n): f = f0 * rng.uniform(0.88, 1.18); place(voiced(per * rng.uniform(0.75, 1.0), (f, f + 2), seed + j, 1, V[rng.integers(3)], 0.12, 0.2, 0.7), at + j * per, g * rng.uniform(0.7, 1))
def huh(at, g, f0=170): place(voiced(0.3, (f0, f0 + 3), 5, 1, ((520, 150), (1200, 240)), 0.05, -0.45, 0.9), at, g)   # a rising "huh?"
def sigh(at, g, f0=150): place(voiced(0.6, (f0, f0 + 3), 6, 1, ((600, 170), (1000, 220)), 0.02, 0.4, 0.7), at, g)
def bell(at, g, f=1480.0): place(modal([f, f * 2.0, f * 2.76, f * 0.5], [0.45, 0.25, 0.12, 0.3], [1, 0.4, 0.25, 0.2], 1.1), at, g)
def shopbell(at, g): bell(at, g, 1750); bell(at + 0.11, 0.7 * g, 1560)   # the bell on the shop door
def sparkle(at, g, f=1300.0):
    for j, m in enumerate((1, 1.5, 2)): place(clink(f * m, 0.4), at + 0.05 * j, g * (1 - 0.2 * j))
def beep(at, g, f=1960.0, d=0.085): place(fade(modal([f, f * 2], [1.0, 0.3], [1, 0.14], d), 0.003, 0.012), at, g)   # THE BARCODE BEEP
def kaching(at, g): place(clang(520, 0.4), at, 0.25 * g); bell(at + 0.09, 0.5 * g, 2050); bell(at + 0.15, 0.4 * g, 2460); rec('cash:878619', at, 0.35 * g, 0.6, 200, 4600); place(wood(210), at + 0.2, 0.5 * g)
def coin(at, g, k=0): place(clink(2250 + 210 * (k % 4), 0.4), at, g); place(clink(2700, 0.25), at + 0.07, 0.4 * g)
def note(at, g, k=0): paper(at, g, 0.14, k); place(pop(700, 0.05), at, 0.2 * g)
def stamp(at, g, big=1.0):   # THE RUBBER STAMP: a lift tick, a fat wooden thump on the desk, a sticky release
    place(tick(1500), at - 0.09, 0.2 * g); place(thump(82 / big, 0.32 * big, 0.08 * big), at, 0.85 * g); place(wood(250 / big), at, 0.6 * g); rec('stamp:470710', at, 0.7 * g, 0.3, 60, 4000); place(squeak(620, 0.07, 0.4), at + 0.16, 0.06 * g)
def thud(at, g, f=85.0, k=0): place(thump(f, 0.35, 0.09), at, 0.8 * g); rec('fall:417994', at, 0.6 * g, 0.4, 50, 2800, r=1 + 0.08 * (k % 3))
def carton(at, g, k=0): f = 150 + 22 * (k % 4); place(modal([f, f * 1.7, f * 2.9], [0.05, 0.03, 0.015], [1, 0.6, 0.3], 0.2), at, 0.7 * g); rec('impact:568816', at, 0.45 * g, 0.18, 90, 2600, k % 5)   # a cardboard box set down
def creak(at, g, dur=0.6, r=1.0): rec('metal:426320', at, g, dur, 250, 3800, r=r, fi=0.05, fo=0.2)
def door(at, g): place(thump(90, 0.3), at, 0.6 * g); rec('crash:520720', at, 0.4 * g, 0.3, 80, 3800); rec('metal:508281', at + 0.03, 0.2 * g, 0.3, 200, 3600)
def letterbox(at, g, k=0): place(clang(430 + 30 * (k % 3), 0.3), at, 0.22 * g); place(wood(340), at + 0.02, 0.4 * g); paper(at - 0.08, 0.6 * g, 0.2, k)
def pageflip(at, g, k=0): paper(at, g, 0.2, k); place(tick(1900 + 90 * (k % 5)), at + 0.03, 0.25 * g)
def jet(a, b, g, peak=0.5, start=3.0):   # an airliner going over: a recorded pass, low-passed, with a soft falling turbine tone
    x = cut('plane:420560', start, b - a); n = int((b - a) * SR); u = np.arange(n) / n; env = np.where(u < peak, (u / peak) ** 1.6, np.clip((1 - u) / (1 - peak), 0, 1) ** 1.2)
    if x is not None: x = band(x, 45, 1900)[:n]; place(pkn(x) * env[:len(x)], a, g)
    ph = 2 * np.pi * np.cumsum(620 - 170 * u) / SR; place((np.sin(ph) + 0.4 * np.sin(1.5 * ph)) * env, a, 0.08 * g)
def bingbong(at, g): bell(at, g, 660); bell(at + 0.32, g, 523)   # the airport's announcement chime
def phone(at, g, uk=True):   # an office phone: British double ring / American single ring (two close bell tones, 20 Hz clapper)
    t = _t(0.36); y = (np.sin(2 * np.pi * 1180 * t) + 0.7 * np.sin(2 * np.pi * 1460 * t)) * (0.55 + 0.45 * np.sin(2 * np.pi * 19 * t)) * np.clip(t / 0.01, 0, 1) * np.clip((0.36 - t) / 0.06, 0, 1)
    place(y, at, g)
    if uk: place(y, at + 0.52, g)
def buzz(at, g, d=0.35): t = _t(d); place(pkn(sum(np.sin(2 * np.pi * 145 * h * t) / h for h in range(1, 10))) * np.clip(t / 0.01, 0, 1) * np.clip((d - t) / 0.05, 0, 1), at, g)
# ---- place beds (crowds and streets are recordings kept under about 3 kHz)
def shop(a, b, g=1.0, start=0.0, seed=0, tills=True, fi=0.3, fo=0.3):   # a busy shop: murmur, strip-light hum, far tills, trolleys and hangers
    murmur(a, b, 0.055 * g, 120, 2800, start, fi, fo); murmur(a, b, 0.035 * g, 150, 2600, start + 7, fi, fo); beds('hum:536529', a, b, 0.014 * g, 80, 1200, start, fi, fo)
    if tills:
        rng = np.random.default_rng(seed + 11); t = a + 0.35
        while t < b - 0.2:
            if rng.uniform() < 0.55: beep(t, 0.05 * g, 1700 + 120 * rng.integers(3), 0.07)
            else: place(clink(1500 + 100 * rng.integers(5), 0.3), t, 0.05 * g)
            t += rng.uniform(0.5, 1.0)
def street(a, b, g=1.0, start=0.0, birds=0.5, people=1.0, fi=0.3, fo=0.3):
    beds('street:839450', a, b, 0.05 * g, 80, 2600, start, fi, fo); murmur(a, b, 0.03 * g * people, 120, 2600, start + 30, fi, fo) if people else None
    if birds: beds('birds:188371', a, b, 0.02 * g * birds, 900, 4500, start, fi, fo)
def office(a, b, g=1.0, start=0.0, keys=1.0, fi=0.3, fo=0.3):   # hum, typing, far voices
    beds('hum:432712', a, b, 0.045 * g, 80, 1500, start, fi, fo); murmur(a, b, 0.022 * g, 150, 1500, start + 40, fi, fo)
    if keys: beds('keyboard:450282', a, b, 0.022 * g * keys, 200, 3200, start, fi, fo)
def homebed(a, b, g=1.0, start=0.0, birds=0.7, fi=0.3, fo=0.3):   # a kitchen or garage: fridge hum, garden birds, a far road
    beds('hum:536529', a, b, 0.04 * g, 70, 1300, start, fi, fo); beds('birds:188371', a, b, 0.022 * g * birds, 900, 4500, start + 20, fi, fo); beds('street:839450', a, b, 0.018 * g, 80, 1200, start + 11, fi, fo)
def airport(a, b, g=1.0, start=0.0, fi=0.3, fo=0.3):   # a big echoing hall
    beds('hospital:451883', a, b, 0.03 * g, 100, 2200, start + 5, fi, fo); murmur(a, b, 0.055 * g, 120, 2400, start + 10, fi, fo); beds('plane:420560', a, b, 0.02 * g, 60, 900, start, fi, fo)
def cabin(a, b, g=1.0, start=0.0, fi=0.3, fo=0.3): beds('plane:420560', a, b, 0.07 * g, 60, 1300, start, fi, fo); murmur(a, b, 0.022 * g, 150, 2000, start + 50, fi, fo)
# ---- signature sounds: THE BARCODE BEEP (beep, above), THE PUDDING CUP POP, THE FOIL PEEL
def cuptap(at, g, k=0): f = 640 + 70 * (k % 5); place(modal([f, f * 1.83, f * 3.1], [0.03, 0.018, 0.008], [1, 0.55, 0.3], 0.14), at, 0.8 * g); place(thump(150, 0.09, 0.025), at, 0.45 * g)   # a full little plastic cup set down
def cuppop(at, g, k=0): place(pop(330 + 30 * (k % 3), 0.09), at, 0.9 * g); place(thump(170, 0.1, 0.03), at + 0.02, 0.5 * g); place(modal([1250, 2100], [0.03, 0.02], [1, 0.4], 0.1), at + 0.03, 0.3 * g)   # the lid lets go
def peel(at, g, dur=0.32, k=0, pops=True):   # foil peeling off: a rising run of tiny foil cracks and a dry rip, then the pop
    n = int(26 * dur / 0.3); rng = np.random.default_rng(20 + k); y = np.zeros(int((dur + 0.06) * SR))
    for j in range(n):
        u = j / n; f = 900 + 1900 * u + rng.uniform(-250, 250); p = modal([f, f * 1.7], [0.008, 0.004], [1, 0.5], 0.035); s = int(u * dur * SR); y[s:s + len(p)] += p[:len(y) - s] * rng.uniform(0.5, 1) * (0.5 + 0.5 * u)
    place(pkn(y), at, 0.75 * g); rec('paper:731484', at, 0.4 * g, dur, 500, 4300, start=0.4 + 0.9 * (k % 5), fi=0.02, fo=0.06)
    if pops: cuppop(at + dur, 0.8 * g, k)
def cupfall(a, b, g, n=24, seed=0):   # cups tumbling
    for j, t in enumerate(np.sort(np.random.default_rng(seed).uniform(a, b, n))): cuptap(t, g * (0.6 + 0.4 * ((j * 5) % 3) / 2), j)
def trolley(a, b, g, seed=0):   # a loaded shopping trolley: wheels on lino and a loose wire basket
    rng = np.random.default_rng(seed + 60); beds('treadmill:456830', a, b, 0.035 * g, 100, 1800, 2 + 3 * seed, 0.08, 0.12); t = a
    while t < b - 0.06: place(clink(1180 + 130 * rng.integers(5), 0.16), t, 0.16 * g * rng.uniform(0.5, 1)); place(thump(130, 0.08, 0.02), t, 0.25 * g); t += rng.uniform(0.07, 0.13)
def spin(at, g, dur=0.35):   # a cup spun round on the spot
    for j in range(6): cuptap(at + dur * (j / 6) ** 0.8, 0.35 * g, j)
    whizz(at, 0.6 * g, dur, 1.2)
def digits(a, b, g, n=18, f=1500.0):   # split-flap or counter digits rolling
    for j in range(n): t = a + (b - a) * (1 - (1 - j / n) ** 1.5); place(tick(f + 120 * (j % 3)), t, 0.6 * g); place(wood(760 + 40 * (j % 4)), t, 0.4 * g)
def pc(at, g, n=6, f=880.0):   # an old till computer having a fit: small square-ish blips
    for j in range(n): t = _t(0.05); q = f * (1, 1.33, 0.8, 1.5, 0.67, 1.12)[j % 6]; place((np.sin(2 * np.pi * q * t) + 0.3 * np.sin(6 * np.pi * q * t)) * np.sin(np.pi * t / 0.05) ** 0.4, at + 0.075 * j, g)
def car(a, b, g, seed=0): beds('tractor:824190', a, b, 0.05 * g, 50, 1600, 1 + 2.2 * seed, 0.12, 0.2, 1.15)

# Event times follow the picture (shots_a.js, shots_b.js) where it has its own.
# ==== 0 HOOK: the checkout swamped in pudding
tw0, th0, bu0, wa0, pd0 = WT(0, 'twelve') - 0.05, WT(0, 'thousand'), WT(0, 'but') - 0.06, WT(0, 'want'), B[0]['words'][-1]['s']
shop(0, S(1) + 0.1, 1.2, 8, 0, False, fi=0.02); beds('treadmill:456830', 0, S(1), 0.03, 60, 1500, 8, 0.02)
t = 0.06; k = 0
while t < bu0 - 0.05: beep(t, 0.42 if k == 0 else 0.3); cuptap(t + 0.05, 0.45, k); t += 0.27 - 0.012 * min(k, 9); k += 1
cue(f'BARCODE BEEPS x{k}, faster and faster', 0.06); cupfall(0.05, bu0, 0.45, 30, 1); cue('cups tumble off the belt and down the mountain', 0.05); cupfall(bu0, S(1), 0.16, 12, 2)
gasp(th0 + 0.1, 0.35); trolley(tw0 - 0.15, tw0 + 1.0, 1.0, 1); cue('three more trolleys roll in (twelve thousand)', tw0 - 0.15); thud(tw0 + 0.55, 0.4, 100)
cuptap(bu0 + 0.1, 0.75, 2); cue('picks one up', bu0 + 0.1); whizz(wa0 + 0.14, 0.35, 0.3, 1.2); rec('sheets:435293', wa0 + 0.24, 0.28, 0.3, 200, 2500, 1); cuptap(wa0 + 0.46, 0.75, 1); cue('slides it away (want)', wa0 + 0.24); beep(pd0 + 0.3, 0.45, 1560, 0.18); cue('one flat BEEP (pudding)', pd0 + 0.3)
# ==== 1 FREE FLIGHTS
fr1, fl1, fi1 = WT(1, 'free'), WT(1, 'flights'), WT(1, 'five') - 0.06
shop(S(1) - 0.1, S(2) + 0.1, 1.05, 30, 1); spin(S(1) + 0.1, 0.45, 0.5); spin(fr1 + 0.2, 0.3, 0.5); cue('turns the cup round', S(1) + 0.1); jet(S(1), fi1 + 0.7, 0.9, 0.6); cue('AIRLINER crosses the window (free flights)', fr1); sparkle(fl1, 0.22); cue('he finally smiles', fl1)
for j in range(5): t = fi1 + 0.1 + 0.2 * j; flap(t, 0.65, j); place(pop(420 + 60 * j, 0.07), t, 0.35); digits(t - 0.06, t + 0.04, 0.3, 4, 1900)
cue('five tickets pop out of the till', fi1 + 0.1); kaching(fi1 + 1.0, 0.4)
# ==== 2 CALIFORNIA 1999: the staff; the millennium bug
wh2, ea2, he2, ml2, bg2 = WT(2, 'what'), WT(2, 'earth'), WT(2, "I'm") - 0.08, WT(2, 'millennium') - 0.12, WT(2, 'bug')
shop(S(2) - 0.1, S(3) + 0.1, 1.25, 50, 2); place(pop(300, 0.14), S(2) + 0.05, 0.5); place(pop(360, 0.14), S(2) + 0.2, 0.45); cloth(S(2) + 0.1, 0.45, 0.35); cue('two heads pop up behind the puddings', S(2) + 0.05); pass
for j in range(5): cuptap(wh2 - 0.3 + 0.21 * j, 0.4, j)
cloth(he2 + 0.1, 0.4, 0.3)
for j in range(3): cuptap(WT(2, 'stocking') + 0.16 * j, 0.4, j)
buzz(ml2 + 0.02, 0.14, 0.3); pc(ml2 + 0.1, 0.3, 7); digits(ml2 + 0.16, ml2 + 0.55, 0.6, 9); place(wood(300), ml2 + 0.55, 0.5); cue('TILL COMPUTER rolls 99 to 00', ml2 + 0.16); beep(bg2 + 0.08, 0.38, 440, 0.3); cue('low error beep (bug)', bg2 + 0.08)
# ==== 3 TEN SHOPS
cl3, th3, n23, te3 = WT(3, 'he') - 0.08, WT(3, 'then') - 0.08, WT(3, 'and') - 0.05, WT(3, 'ten') - 0.05
shop(S(3) - 0.1, cl3 + 0.1, 1.15, 5, 3); whizz(S(3) - 0.05, 0.35, 0.9, 0.7); cupfall(S(3), cl3 + 0.05, 0.6, 46, 3); trolley(S(3), cl3, 0.7, 2); cue('ARM SWEEPS THE SHELF into the trolley', S(3))
for j in range(4): beep(S(3) + 0.35 + 0.5 * j, 0.22)
gasp(S(3) + 0.8, 0.2, 1.1); street(cl3 - 0.1, S(4) + 0.1, 1.2, 20, 1.0, 0.4, 0.15); creak(cl3 + 0.3, 0.3, 0.4, 0.9); door(cl3 + 0.72, 0.85); creak(cl3 + 0.8, 0.35, 0.4, 0.7); cue('boot slammed, springs sag (clears out)', cl3 + 0.72)
car(th3 - 0.25, S(4), 1.1)
for j, q in enumerate((th3, n23)): rec('tractor:824190', q - 0.15, 0.3, 0.75, 50, 1500, r=1.35, start=0.5 + j, fi=0.1, fo=0.3); carton(q + 0.76, 0.85, j); beep(q + 0.76, 0.42); shopbell(q + 0.5, 0.25); cue(f'car pulls up at shop {j + 2}, crate drops, BEEP', q + 0.76)
for j in range(7): t = te3 + 0.08 + 0.165 * j + 0.14; beep(t, 0.34 + 0.02 * j, 1960 + 45 * j, 0.07); carton(t, 0.5 + 0.03 * j, j); place(thump(95 - 5 * j, 0.14, 0.04), t, 0.4)
cue('crates pile on, BEEPS count shops 4 to 10', te3 + 0.22); creak(te3 + 1.3, 0.45, 0.45, 0.65); place(clang(180, 0.5), te3 + 1.24, 0.35); cue('car bottoms out', te3 + 1.24)
# ==== 4 THE PUDDING GUY
pg4, b4, z0, z1 = WT(4, 'pudding'), WT(4, 'but') - 0.06, WT(4, "won't") - 0.05, WT(4, 'say') + 0.35
shop(S(4) - 0.1, S(5) + 0.1, 1.25, 62, 4); shopbell(S(4) + 0.02, 0.5); steps(S(4), S(4) + 1.1, 0.55, 0.3); cue('shop bell, he walks in', S(4)); laugh(S(4) + 0.4, 0.4, 1.1, 1.1); cue('staff snigger', S(4) + 0.4); laugh(pg4, 0.45, 0.9, 1.05); whizz(pg4 - 0.15, 0.35, 0.26, 1.2); sparkle(pg4 + 0.05, 0.22)
trolley(pg4 + 0.05, b4 - 0.05, 1.1, 3); cupfall(pg4 + 0.1, b4, 0.35, 9, 5); cue('a trolley already full rolls to him (Pudding Guy)', pg4 + 0.05); n = 16
for j in range(n): place(tick(1400 + 90 * j), z0 + (z1 - z0) * j / n, 0.42); place(tick(2600), z0 + (z1 - z0) * (j + 0.5) / n, 0.15)
place(tick(3000), z1, 0.6); sparkle(z1 + 0.08, 0.2, 1700); cue("ZIPS HIS LIPS (won't say)", z0); huh(WT(4, 'for') + 0.1, 0.25, 210)
# ==== 5 MYSTERY: a pudding at check-in
pu5, ge5, pl5 = WT(5, 'pudding'), WT(5, 'get') + 0.1, WT(5, 'plane')
airport(S(5) - 0.1, S(6) + 0.1, 1.25, 5); bingbong(S(5) + 0.02, 0.28); cue('airport chime', S(5)); steps(S(5) + 0.2, pu5 - 0.1, 0.3, 0.36)
cuptap(pu5, 0.95, 0); place(thump(110, 0.2), pu5, 0.45); rec('sheets:435293', pu5 + 0.03, 0.25, 0.28, 200, 2500, 1); cue('ONE PUDDING slid across the desk', pu5); spin(ge5, 0.45, 0.4); beep(ge5 + 0.35, 0.35, 440, 0.22); cue('clerk turns it over, wrong beep (get)', ge5)
huh(pl5 + 0.12, 0.34, 220); cue('clerk "huh?" (plane)', pl5 + 0.12); jet(ge5 - 0.1, S(6) + 0.3, 0.5, 0.6); cue('airliner climbs past the window', ge5)
# ==== 6 THE OFFER: ten barcodes = 500; early = 1,000
br6, ru6, te6, ba6, fi6, s26, ea6, th6 = WT(6, 'brand') - 0.05, WT(6, 'running') - 0.3, WT(6, 'ten') - 0.1, WT(6, 'barcodes') + 0.42, WT(6, 'five'), WT(6, 'send', 2) - 0.06, WT(6, 'early'), WT(6, 'thousand') - 0.06
homebed(S(6) - 0.1, S(7) + 0.1, 1.25, 10, 0.8); steps(S(6), br6 + 0.2, 0.25, 0.17, 2); place(clink(2400, 0.2), S(6) + 0.2, 0.2); cue('daughter runs past, spoon', S(6)); carton(br6 + 0.38, 0.8, 1); cue('meal box lands on the table', br6 + 0.38)
cloth(ru6, 0.35, 0.35); carton(ru6 + 0.4, 0.45, 3); gasp(ru6 + 0.45, 0.25, 1.15); sparkle(ru6 + 0.5, 0.25); cue('turns it over: THE OFFER', ru6 + 0.45)
for j in range(10): t = te6 + (ba6 - te6) * j / 9; beep(t, 0.4, 1700 + 45 * j, 0.065); flap(t, 0.55, j)
cue('TEN BARCODES slap down, BEEP x10', te6); place(wood(420), fi6 - 0.08, 0.5); digits(fi6, fi6 + 0.26, 0.7, 7); bell(fi6 + 0.26, 0.35, 1320); cue('500 flips up (five hundred)', fi6)
paper(s26, 0.55, 0.35, 1); cue('card into the envelope', s26); stamp(ea6, 0.9); cue('STAMP: EARLY', ea6); whizz(ea6 + 0.42, 0.45, max(0.25, th6 - ea6 - 0.5), 0.9); cue('envelope flies off', ea6 + 0.45)
digits(th6, th6 + 0.24, 0.8, 8); bell(th6 + 0.22, 0.4, 1320); bell(th6 + 0.34, 0.45, 1760); cue('500 flips to 1,000 (thousand)', th6)
# ==== 7 25 CENTS: the loophole
me7, tw7, li7, tf7, ce7, an7, ha7, br7, to7 = WT(7, 'meal'), WT(7, 'two'), WT(7, 'little') + 0.02, WT(7, 'twenty') - 0.04, WT(7, 'cents'), WT(7, 'and') - 0.06, WT(7, 'has') - 0.05, WT(7, 'barcode'), WT(7, 'too')
homebed(S(7) - 0.1, S(8) + 0.1, 1.15, 40, 0.5); beds('hum:536529', S(7), an7, 0.03, 80, 1400, 9); carton(me7, 0.85, 0); thud(me7, 0.5, 100); cue('frozen meal thuds down', me7); flap(tw7, 0.55); coin(tw7 + 0.05, 0.35); coin(tw7 + 0.22, 0.35, 2); cue('$2 card, two coins', tw7)
whizz(li7 - 0.1, 0.25, 0.3, 1.3); cuptap(li7 + 0.21, 0.65, 1); cuptap(li7 + 0.42, 0.85, 2); cue('one little cup hops in, tick tick', li7 + 0.21); flap(tf7, 0.55, 1); coin(tf7 + 0.06, 0.5, 3); cue('25c card, one coin (twenty five)', tf7)
cuptap(an7 + 0.1, 0.35, 3); spin(ha7, 0.65, max(0.3, br7 - ha7 - 0.04)); cue('spins the cup round', ha7)
place(thump(60, 0.6, 0.2), br7, 0.55); beep(br7, 0.65, 1960, 0.14); sparkle(br7 + 0.16, 0.35, 1500); cue('THE BIG BEEP: it has a barcode', br7); gasp(to7 + 0.02, 0.25, 1.15)
# ==== 8 THE CASH MACHINE
cm8, tt8, ff8, an8, ot8 = WT(8, 'cash'), WT(8, 'two'), WT(8, 'fifty'), WT(8, 'and') - 0.06, WT(8, 'twenty') - 0.06
street(S(8) - 0.1, S(9) + 0.1, 1.3, 50, 1.2, 0.6); steps(S(8), cm8 - 0.05, 0.6, 0.3); cue('walks up', S(8))
for j in range(3): beep(cm8 + 0.14 * j, 0.22, 1200 + 100 * (j % 3), 0.06)
cue('cash machine keys', cm8)
for j, t in enumerate((tt8 - 0.12, tt8 + 0.22)): note(t, 0.65, j); place(squeak(420, 0.15, -0.3), t + 0.02, 0.16); place(thump(125, 0.12, 0.03), t + 0.12, 0.4); cue(f'swallows a note {j + 1}', t)
for j, t in enumerate((ff8 - 0.1, ff8 + 0.16)): coin(t, 0.55, 1 + j); place(tick(1100), t + 0.1, 0.4); cue(f'swallows a coin {j + 1}', t)
beds('lab:548213', an8, ot8 + 0.05, 0.07, 60, 1500, 4, 0.1, 0.05); t = an8 + 0.05; k = 0
while t < ot8 - 0.05: place(clang(200 + 20 * (k % 2), 0.2), t, 0.28); place(thump(90, 0.12, 0.04), t, 0.45); t += 0.165; k += 1
cue('machine shudders (spits)', an8)
for j, d in enumerate((0, 0.2, 0.36, 0.5)): place(pop(300 + 50 * j, 0.1), ot8 + d, 0.8 - 0.1 * j); note(ot8 + d + 0.03, 0.75, j); whizz(ot8 + d - 0.05, 0.4 - 0.06 * j, 0.24, 1.2, nth=j)
kaching(ot8 + 0.08, 0.6); cue('SPITS OUT twenty x4, ka-ching', ot8)
# ==== 9 THE PEELING
b9, pe9, c9, wk9, aw9 = WT(9, 'somebody') - 0.06, WT(9, 'peel'), WT(9, 'and') - 0.05, WT(9, 'weeks'), WT(9, 'away')
homebed(S(9) - 0.1, S(10) + 0.1, 1.3, 60, 1.0); steps(S(9), b9 + 0.9, 0.3, 0.17, 3); laugh(S(9) + 0.05, 0.2, 0.8, 1.5); cue('daughters run past, giggling', S(9)); creak(WT(9, 'one'), 0.45, 0.6); cupfall(WT(9, 'one'), b9, 0.35, 7, 9); cue('towers of cups creak', WT(9, 'one'))
t = b9 + 0.01; k = 0
while t < c9 - 0.12: big = abs(t - pe9) < 0.16; peel(t, 0.85 if big else 0.42 + 0.012 * k, 0.2, k); t += 0.31; k += 1
cue(f'FOIL PEEL, POP x{k}, two people in turn (peel)', b9 + 0.01)
for j in range(12): pageflip(c9 + 0.08 + (wk9 + 0.05 - c9) * j / 11, 0.5, j)
cue('calendar pages tear off x12', c9 + 0.08); sigh(wk9 + 0.08, 0.38, 125); sigh(wk9 + 0.28, 0.28, 200); thud(wk9 + 0.38, 0.45, 100); cue('both sigh and slump', wk9 + 0.08)
# ==== 10 THE SALVATION ARMY
b10, he10, sa10, c10, ke10 = WT(10, 'deal') - 0.25, WT(10, 'help'), WT(10, 'salvation'), WT(10, 'help') - 0.05, WT(10, 'keep') - 0.25
hl = lambda a, b, g, st: (murmur(a, b, 0.06 * g, 120, 2600, st), beds('hospital:451883', a, b, 0.018 * g, 100, 1500, st), beds('tavern:710082', a, b, 0.025 * g, 150, 2400, st + 10))
hl(S(10) - 0.1, S(11) + 0.1, 1.15, 20); door(S(10), 0.65); trolley(S(10) + 0.05, b10 + 0.15, 1.1, 4); cheer(S(10) + 0.3, 0.45, 1.3); cue('hall doors, trolley train, helpers cheer', S(10))
cloth(b10 + 0.25, 0.45, 0.3); place(thump(120, 0.14, 0.04), b10 + 0.3, 0.55); sparkle(b10 + 0.32, 0.18)
for j in range(9): place(wood(700 + 60 * (j % 3)), b10 + 0.45 + 0.19 * j, 0.14)
cue('handshake (deal), light applause', b10 + 0.3); t = c10 - 0.2; k = 0; e10 = WT(10, 'you') + 0.1
while t < S(11) - 0.15: far = 0.55 if t > ke10 else 1; peel(t, (0.42 + 0.01 * k) * far, 0.13, k); flap(t + 0.17, 0.3 * far, k); t += 0.56 / 3; k += 1
cue(f'PRODUCTION LINE: peel-pop x{k}, 3 a beat', c10 - 0.2)
for j in range(9): t = ke10 + (S(11) - ke10) * j / 9; cuptap(t, 0.5, j); place(clink(2300 + 90 * (j % 4), 0.12), t + 0.09, 0.16)
cue('spoons in cups (keep the pudding)', ke10)
# ==== 11 DESSERT, TAX BREAK
mo11, h11, tx11, gv11, ch11 = WT(11, 'mountain'), WT(11, 'he') - 0.06, WT(11, 'tax'), WT(11, 'giving') - 0.15, WT(11, 'charity')
hl(S(11) - 0.1, S(12) + 0.1, 1.2, 45); cupfall(S(11), mo11 + 0.6, 0.6, 24, 11); cheer(mo11, 0.45, 1.4, 'cheer:678541', 2.0); cue('CUPS RAIN onto the mountain', S(11))
for j in range(5): t = WT(11, 'dessert') + 0.12 * j; place(clink(2300 + 90 * (j % 4), 0.12), t, 0.2); cuptap(t + 0.05, 0.3, j)
rec('gulp:795472', WT(11, 'dessert') + 0.25, 0.35, 0.3, 100, 2500); cue('spoons, a gulp (dessert)', WT(11, 'dessert')); paper(h11, 0.45, 0.3); stamp(tx11, 1.0); cue('TAX FORM STAMPED (tax)', tx11); note(tx11 + 0.28, 0.6); cue('cash pops up', tx11 + 0.28)
whizz(gv11 + 0.1, 0.35, 0.45, 1.0); place(pop(520), gv11 + 0.58, 0.55); cloth(gv11 + 0.58, 0.4, 0.2); kaching(gv11 + 0.62, 0.45); cue('cash hops into his shirt pocket', gv11 + 0.6)
# ==== 12 1,250,000 MILES
a12, b12, mi12, th12, c12 = S(12) - 0.05, WT(12, 'one') - 0.08, WT(12, 'million') + 0.15, WT(12, 'three') - 0.1, WT(12, 'enough') - 0.35
street(S(12) - 0.1, b12 + 0.1, 1.1, 5, 1.0, 0.8); airport(b12 - 0.15, c12 + 0.15, 1.2, 30); t = a12 + 0.247; k = 0
while t < b12: letterbox(t, 0.65, k); t += 0.33; k += 1
cue(f'fat envelopes posted x{k}', a12 + 0.247); steps(S(12), b12, 0.2, 0.17, 1); digits(b12 + 0.05, mi12, 0.9, 30, 1700); cue('SPLIT-FLAP rolls to 1,250,000', b12 + 0.05)
for j, f in enumerate((1320, 1760, 2200)): bell(mi12 + 0.12 * j, 0.45, f)
cheer(mi12 + 0.05, 0.45, 1.4); cue('LANDS: bells, family cheers', mi12); digits(th12 - 0.02, WT(12, 'thousand') + 0.15, 0.6, 9); kaching(WT(12, 'thousand') + 0.15, 0.4); cue('$3,000 board, till', th12)
jet(c12 - 0.1, S(13) + 0.2, 1.0, 0.35, 5); cue('PLANE CLIMBS (enough)', c12); cabin(c12 - 0.1, S(13) + 0.1, 0.9); laugh(c12 + 0.6, 0.25, 0.9, 1.15)
bell(c12 + 0.31, 0.45, 330); bell(c12 + 0.7, 0.35, 262); cue('clock tower passes', c12 + 0.31)
for j in range(3): bell(c12 + 1.18 + 0.14 * j, 0.28, (587, 494, 440)[j])
cue('cathedral bells pass', c12 + 1.18); beds('surf:457149', c12 + 1.7, S(13) + 0.15, 0.04, 100, 1800, 10, 0.1)
# ==== 13 PAYOFF
co13, mo13, g13, gv13, aw13 = WT(13, 'company'), WT(13, 'more'), WT(13, 'its', 2) - 0.12, WT(13, 'gave'), WT(13, 'away')
office(S(13) - 0.1, g13 + 0.7, 1.25, 12, 1.0, fo=0.7); phone(S(13) + 0.05, 0.17, False); cue('office phone', S(13)); n = int((mo13 + 0.35 - co13) * SR); u = np.arange(n) / n; place(np.sin(2 * np.pi * np.cumsum(260 + 700 * u ** 1.5) / SR) * np.sin(np.pi * u) ** 0.5, co13, 0.13)
for j in range(6): t = co13 + (mo13 + 0.3 - co13) * j / 5; place(tick(1500 + 120 * j), t, 0.4); place(wood(330 + 55 * j), t, 0.4)
cue('sales chart climbs', co13); bell(mo13 + 0.32, 0.32, 1320); cue('ding, proud boss', mo13 + 0.32); hl(g13, S(14) + 0.1, 1.25, 70); whizz(g13, 0.35, 1.2, 0.5); cue('glide across the road to the giveaway', g13)
t = g13 + 0.5; k = 0
while t < S(14) - 0.1: cuptap(t, 0.5, k); (cuppop(t + 0.1, 0.45, k) if k % 2 else None); t += 0.22; k += 1
cue(f'cups handed out x{k}', g13 + 0.5); cheer(gv13, 0.55, 1.4); laugh(aw13 - 0.1, 0.3, 0.7); cue('happy crowd (gave it all away)', gv13)
# ==== 14 CTA: on the plane, one last peel
pe14, fl14, fr14 = WT(14, 'peel'), WT(14, 'fly'), WT(14, 'free')
cabin(S(14) - 0.05, D_ + 0.2, 1.4, 30); bell(S(14) + 0.02, 0.28, 587); cue('seat-belt chime', S(14)); cloth(S(14) + 0.1, 0.35, 0.3, 1); peel(pe14, 1.0, 0.55, 2); cue('THE LAST FOIL PEEL (peel), POP', pe14)
for j in range(3): t = WT(14, 'thousand') + 0.3 * j; place(clink(2350 + 80 * j, 0.12), t, 0.18); cuptap(t + 0.06, 0.28, j)
cue('daughter\'s spoon', WT(14, 'thousand')); beep(fr14 + 0.14, 0.6, 1960, 0.12); cue('one last BARCODE BEEP (free)', fr14 + 0.14)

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
