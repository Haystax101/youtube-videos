"""Voice + recorded CC0 sound design for the Hoover free flights Short (054). NO MUSIC AT ALL (george, 28 Dec): place ambience and effects only.
Engine as 045: recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx) and are named by freesound id;
every cue is keyed to a narration word (WT), so a new timeline.json only needs a re-run. Buses BED and HIT go through one gain,
solved here so the voice sits TARGET LU over the effects, then a soft limit and a zero-latency peak limiter.
No synthesised noise: built sounds are struck modes, gliding sines and voiced vowels only. Beds stay under about 3 kHz and hits under 5 kHz.
Signature sounds: the VACUUM MOTOR (tones), the VAN HORN and the RUBBER STAMP; each comes back bigger."""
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
# ---- signature sounds: THE VACUUM MOTOR (tones only, so it cannot hiss), THE VAN HORN, THE RUBBER STAMP (above)
def vac(a, b, g, blocks=(), f0=104.0, up=0.3, down=0.4, up_to=1.0):   # motor hum, brush rattle and turbine whine; `blocks` = times something plugs the nozzle (the pitch jumps); up_to = pitch it climbs to
    n = int((b - a) * SR)
    if n < 1000: return
    t = np.arange(n) / SR; d = b - a; r = np.clip(t / up, 0, 1) ** 0.6 * np.clip((d - t) / down, 0.02, 1) ** 0.5
    k = r * (1 + (up_to - 1) * t / d) * (1 + 0.008 * np.sin(2 * np.pi * 3.1 * t) + 0.006 * np.sin(2 * np.pi * 7.3 * t))
    for q in blocks: u = t - (q - a); k = k * (1 + 0.38 * np.clip(u / 0.05, 0, 1) * np.clip(1 - (u - 0.22) / 0.12, 0, 1))
    ph = 2 * np.pi * np.cumsum(f0 * k) / SR
    y = sum(m * np.sin(h * ph + h) for h, m in ((1, 0.7), (2, 1.0), (3, 0.55), (4, 0.6), (5, 0.3), (6, 0.35), (8, 0.2), (10, 0.12), (12, 0.08))) * (1 + 0.22 * np.sin(ph / 4))
    y = y + 0.34 * np.sin(9.13 * ph) + 0.16 * np.sin(18.26 * ph + 0.5) + 0.07 * np.sin(27.4 * ph)
    place(pkn(y * np.clip(r * 1.3, 0, 1) * np.clip(t / 0.03, 0, 1) * np.clip((d - t) / 0.06, 0, 1)), a, g); place(tick(1100), a, 0.4 * g)
def gobble(at, g, k=0): place(pop(240 + 40 * (k % 4), 0.12), at, 0.7 * g); place(thump(130, 0.12, 0.03), at + 0.05, 0.6 * g); cloth(at - 0.03, 0.4 * g, 0.14, k)   # something thumps up the hose
def horn(at, g, d=0.35, f=392.0, far=False):   # a small van's two-tone parp; far = heard through the bodywork
    t = _t(d); y = sum(np.sin(2 * np.pi * f * m * h * t + h) / h ** 0.8 for m in (1, 1.26) for h in range(1, 8)) * (1 + 0.1 * np.sin(2 * np.pi * 31 * t))
    place(pkn(band(y, 200, 900 if far else 3000)) * np.clip(t / 0.02, 0, 1) * np.clip((d - t) / 0.05, 0, 1), at, g)
def parp(at, g, far=False): horn(at, g, 0.13, far=far); horn(at + 0.19, g, 0.34, far=far)
def vanbang(at, g, k=0): place(clang(170 + 12 * (k % 3), 0.35), at, 0.3 * g); place(thump(95, 0.2, 0.05), at, 0.7 * g); rec('impact:477413', at, 0.35 * g, 0.18, 90, 2600)   # fists on van bodywork

# Event times follow the picture (shots_a.js, shots_b.js) where it has its own.
# ==== 0 HOOK: a packed shop, a woman hugging a vacuum; two giant tickets slap down and fan out; the airliner passes the window
va, tw, fr, fl, am = WT(0, 'vacuum'), WT(0, 'two') - 0.05, WT(0, 'free'), WT(0, 'flights'), WT(0, 'america')
shop(0, S(1) + 0.1, 1.25, 5, 0, fi=0.02); whizz(-0.02, 0.35, 0.24, 1.2); flap(0.2, 0.85, 1); place(thump(130, 0.16, 0.05), 0.2, 0.55); cue('tickets slapped on the counter', 0.2); kaching(0.3, 0.35); steps(0.1, am, 0.2, 0.3)
vac(va - 0.1, tw + 0.15, 0.5); cloth(va - 0.2, 0.35); cue('VACUUM MOTOR, she lifts it (vacuum)', va - 0.1)
for j, t in enumerate((tw + 0.05, fr + 0.05)): whizz(t - 0.12, 0.35, 0.26, 1.2, nth=j); flap(t, 0.7, j); cue(f'ticket {j + 1} fans out', t)
sparkle(fl - 0.05, 0.24); gasp(tw + 0.2, 0.4); cue('jaw drops', tw + 0.2); jet(fl - 0.45, S(1) + 0.6, 0.85, 0.55); cue('AIRLINER crosses the window (America)', am)
# ==== 1 A REAL DEAL (up the aircraft steps, vacuum under one arm); THE VAN HELD HOSTAGE
de1, b1, ma1, ho1, vn1, hs1 = WT(1, 'deal'), WT(1, 'and') - 0.05, WT(1, 'man'), WT(1, 'holding'), WT(1, 'van'), WT(1, 'hostage')
airport(S(1) - 0.1, b1 + 0.1, 0.7, 12); jet(S(1) - 0.3, b1 + 0.5, 0.5, 0.4); steps(S(1), b1, 0.55, 0.3); place(clang(300, 0.3), S(1) + 0.15, 0.12); place(clang(330, 0.3), S(1) + 0.75, 0.12); cue('up the aircraft steps', S(1)); flap(S(1) + 0.35, 0.5); laugh(S(1) + 0.3, 0.25, 0.9, 1.1); stamp(de1, 0.7); cue('STAMP (real deal)', de1)
street(b1 - 0.1, S(2) + 0.1, 1.3, 12, 1.4, 0.3); steps(b1, ma1 - 0.1, 0.65, 0.26); cue('van man marches up', b1); thud(ma1 + 0.1, 0.8); cue('plants his boots (man)', ma1 + 0.1); t = ho1 - 0.1; k = 0
while t < S(2): vanbang(t, 0.6 if t < hs1 else 0.4, k); t += 0.242; k += 1
cue(f'fists on the windscreen x{k} (holding)', ho1 - 0.1); parp(vn1, 0.75); cue('VAN HORN (van)', vn1); mutter(hs1 + 0.1, 0.32, 175, 3, 2); cue('muffled pleading (hostage)', hs1 + 0.1)
# ==== 2 BRITAIN 1992: a stream into the shop; five notes on the counter; anything
sp2, no2, an2 = WT(2, 'spend') - 0.1, WT(2, 'hundred') - 0.18, WT(2, 'anything') - 0.14
street(S(2) - 0.1, sp2 + 0.05, 1.35, 30, 0.7); shop(sp2 - 0.15, S(3) + 0.1, 1.2, 20, 1); stampede(S(2) - 0.05, sp2, 0.45, 18, 2); cue('shoppers run in off the street', S(2)); shopbell(S(2) + 0.15, 0.4); shopbell(WT(2, 'do'), 0.3); cue('shop bell', S(2) + 0.15); mutter(S(2) + 0.3, 0.2, 170, 4, 12)
for j in range(5): note(no2 + 0.13 * j, 0.7, j); place(thump(150, 0.08, 0.03), no2 + 0.13 * j, 0.3)
cue('five notes counted down (hundred pounds)', no2); kaching(no2 + 0.75, 0.5); cue('ka-ching', no2 + 0.75); whizz(an2 - 0.1, 0.35, 0.5, 0.9)
for j, d in enumerate((0.16, 0.52, 0.92)): t = an2 + d; place(pop(420 + 90 * j), t, 0.4); place((clang(380, 0.3), clang(210, 0.35), clink(1500, 0.3))[j], t + 0.03, 0.35); cue(f'tick {j + 1}: ' + ('vacuum', 'washing machine', 'iron')[j], t)
vac(an2 + 0.02, an2 + 0.55, 0.3); beds('treadmill:352634', an2 + 0.4, an2 + 0.95, 0.04, 60, 1600, 4, 0.05, 0.1); steps(an2, S(3), 0.3, 0.3)
# ==== 3 THE SCALES: £119 of vacuum against £600 of flights
dr3, p13, dk3, p63 = S(3) + 0.37, WT(3, 'hundred') - 0.05, WT(3, 'flights') + 0.22, WT(3, 'six') - 0.05
shop(S(3) - 0.1, S(4) + 0.1, 1.25, 44, 2); whizz(dr3 - 0.25, 0.35, 0.28, 1.1); thud(dr3, 0.85, 100); place(clang(260, 0.5), dr3, 0.3); creak(dr3 + 0.06, 0.45, 0.7); cue('vacuum drops on the scale (cheapest)', dr3); vac(dr3 + 0.35, p13 - 0.15, 0.26, f0=92); flap(p13, 0.65); place(pop(480), p13, 0.35); cue('price card (£119)', p13); steps(S(3) + 0.8, dk3 - 0.3, 0.25, 0.42)
whizz(dk3 - 0.27, 0.45, 0.3, 1.0); stamp(dk3, 0.95, 1.2); place(clang(210, 0.7), dk3, 0.5); creak(dk3 + 0.07, 0.45, 0.6, 0.85); cue('TICKETS SLAM THE SCALE DOWN (flights)', dk3); gasp(dk3 + 0.1, 0.4); thud(dk3 + 0.5, 0.5, 110, 1); cue('vacuum bounces', dk3 + 0.5); flap(p63, 0.7, 1); bell(p63 + 0.03, 0.4, 1320); cheer(p63, 0.3, 1.0); cue('price card (£600), ding', p63)
# ==== 4 SOLD OUT: grabbed box by box, tug of war, the queue, three each, the factory
ou4, qu4, dn4, fa4, sv4 = WT(4, 'out'), WT(4, 'people') - 0.1, WT(4, "don't") - 0.1, WT(4, 'and') - 0.06, WT(4, 'seven') - 0.02
shop(S(4) - 0.1, fa4 + 0.05, 1.45, 60, 3); stampede(S(4) - 0.05, qu4, 0.55, 24); cheer(S(4), 0.45, 1.6, 'cheer:678541', 2.0); cue('STAMPEDE', S(4))
for j in range(9): t = S(4) - 0.1 + 0.105 * j; carton(max(0, t), 0.65, j); cloth(t - 0.04, 0.2, 0.12, j % 3)
cue('nine boxes grabbed one by one', S(4)); t = S(4) + 0.4; k = 0
while t < qu4 - 0.1: carton(t, 0.4, 2 + k % 2); cloth(t + 0.05, 0.35, 0.25, k % 4); t += 0.39; k += 1
mutter(S(4) + 0.6, 0.3, 230, 5, 21, 0.13); cue('tug of war over the last box', S(4) + 0.4); stamp(ou4 + 0.1, 0.8); cue('STAMP (sold out)', ou4 + 0.1); t = qu4 + 0.1; k = 0
while t < fa4 - 0.1: step(t, 0.45, k); cloth(t + 0.1, 0.18, 0.2, k % 4); t += 0.3; k += 1
cue('the queue shuffles', qu4 + 0.1); beep(qu4 + 0.35, 0.18, 1500); beep(qu4 + 0.95, 0.18, 1500); kaching(qu4 + 1.15, 0.25)
for j in range(3): carton(dn4 + 0.25 + 0.2 * j, 0.5, 2 + j)
steps(dn4 - 0.5, dn4 + 0.7, 0.55, 0.28, 3); cue('a man already carrying three (even need)', dn4); beds('treadmill:456830', fa4 - 0.15, S(5) + 0.1, 0.055, 60, 2200, 6, 0.2); beds('lab:548213', fa4 - 0.15, S(5) + 0.1, 0.035, 80, 1600, 9, 0.2)
vac(fa4 - 0.05, S(5), 0.34, f0=86, up_to=1.35); cue('factory: a belt of vacuums, motors climbing', fa4 - 0.05); t = fa4 + 0.1; k = 0
while t < S(5) - 0.1: place(clang(330 + 40 * (k % 3), 0.25), t, 0.22); place(thump(120, 0.12, 0.03), t, 0.4); t += 0.27; k += 1
whizz(sv4 - 0.4, 0.35, 0.4, 0.9)
for j in range(7): t = sv4 + 0.115 * j; place(tick(1700 + 90 * j), t, 0.55); place(wood(420 + 30 * j), t, 0.4)
cue('seven days ticked off', sv4); bell(sv4 + 0.8, 0.3, 1320); buzz(sv4 + 1.0, 0.1, 0.35)
# ==== 5 SMALL ADS: twelve pop up on the board; a garage of boxes; a plane ticket with a plug
a5, t15, st5, no5, pt5, pg5 = S(5) - 0.05, WT(5, 'hoovers') + 0.15, WT(5, 'still') - 0.1, WT(5, "it's") - 0.1, WT(5, 'plane') - 0.12, WT(5, 'plug')
shop(S(5) - 0.1, st5 + 0.1, 0.95, 4, 5, False)
for j in range(12): t = a5 + 0.05 + (t15 - a5) * (j / 11) ** 0.8; flap(t, 0.5, j); place(pop(360 + 40 * j, 0.08), t, 0.38); place(wood(500), t + 0.02, 0.3)
cue('small ads pinned up x12', a5 + 0.05); homebed(st5 - 0.1, no5 + 0.2, 1.35, 20, 0.7); steps(st5 - 0.05, st5 + 0.45, 0.45, 0.2); carton(st5 + 0.62, 1.0, 1); thud(st5 + 0.62, 0.5, 95); creak(st5 + 0.72, 0.35, 0.5); cue('one more box on the pile (still in the box)', st5 + 0.62); sigh(st5 + 0.95, 0.25, 130)
street(no5 - 0.25, S(6) + 0.1, 1.1, 44, 1.8, 0.3); shopbell(no5 + 0.08, 0.3); cue('doorbell (not a vacuum)', no5 + 0.08); vac(no5 + 0.25, pt5 - 0.15, 0.34, down=0.9); cue('vacuum winds down (any more)', no5 + 0.25)
whizz(pt5 - 0.15, 0.45, 0.6, 0.8); n = int(0.6 * SR); u = np.arange(n) / n; place(np.sin(2 * np.pi * np.cumsum(260 + 520 * u) / SR) * np.sin(np.pi * u) ** 0.6, pt5 - 0.15, 0.16); cue('the flex rises', pt5 - 0.15); flap(pt5 + 0.25, 0.65, 1); sparkle(pt5 + 0.35, 0.25); cue('two tickets fan out (plane ticket)', pt5 + 0.25); jet(pt5, S(6) + 0.35, 0.5, 0.6)
place(tick(1300), pg5, 0.7); place(wood(420), pg5, 0.6); place(thump(140, 0.1, 0.03), pg5, 0.4); buzz(pg5 + 0.04, 0.1, 0.25); cue('PLUG clicks (plug)', pg5)
# ==== 6 POST ROOM: a neat tray, then the avalanche; the family waiting
b6, br6, c6, wa6, ti6 = WT(6, 'it') - 0.12, WT(6, 'around') - 0.08, WT(6, 'and') - 0.05, WT(6, 'waiting'), WT(6, 'tickets')
office(S(6) - 0.1, c6 + 0.1, 1.2, 5); t = S(6) + 0.07; k = 0
while t < b6 - 0.1: flap(t, 0.55, k); t += 0.24; k += 1
cue(f'letters flicked into a neat tray x{k}', S(6) + 0.07); steps(S(6), S(6) + 1.1, 0.25, 0.3); stamp(WT(6, 'claims'), 0.6); cue('STAMP (claims)', WT(6, 'claims')); t = b6; k = 0
while t < br6 - 0.05: vanbang(t, 0.3 + 0.08 * k, k); t += 0.12; k += 1
cue('the door bulges', b6); door(br6, 1.0); place(clang(200, 0.5), br6, 0.35); cue('DOOR BURSTS', br6); rec('paper:731484', br6 + 0.05, 0.5, c6 - br6 + 0.1, 250, 3800, start=0.5, fi=0.1, fo=0.4); rec('surf:457149', br6, 0.45, c6 - br6 + 0.2, 80, 1100, start=20, fi=0.15, fo=0.4)
for j in range(34): t = br6 + 0.05 + (c6 - br6) * j / 34; paper(t, 0.34 + 0.2 * (j % 3), 0.2, j); (place(thump(110 - j, 0.12, 0.04), t, 0.3) if j % 3 == 0 else None)
for j, w in enumerate(('three', 'hundred', 'thousand')): thud(WT(6, w, 2 if w == 'thousand' else 1), 0.7, 78 - 8 * j, j)
cue('AVALANCHE of envelopes (three hundred thousand)', br6 + 0.05); gasp(br6 + 0.12, 0.45); mutter(br6 + 0.7, 0.32, 200, 6, 4, 0.13); stampede(br6, br6 + 1.0, 0.25, 8, 9)
homebed(c6 - 0.05, S(7) + 0.1, 1.35, 40, 0.8); t = c6 + 0.15; k = 0
while t < S(7) - 0.1: place(tick((1500, 1300)[k % 2]), t, 0.45); place(wood(620), t, 0.3); t += 0.25; k += 1
cue('hall clock races', c6 + 0.15); t = c6 + 0.67
while t < ti6 - 0.1: place(clang(430, 0.2), t, 0.14); place(wood(340), t, 0.25); t += 0.7
sigh(wa6 + 0.1, 0.42, 190); cue('sigh (waiting)', wa6 + 0.1); letterbox(ti6, 0.6); cue('letterbox rattles: nothing', ti6); sigh(ti6 + 0.25, 0.28, 280)
# ==== 7 THE MACHINE DIES; IDIOT; THE VAN IS BLOCKED IN; 13 DAYS
wa7, br7, he7, ca7, id7, fo7, fr7, so7, in7, t7 = WT(7, 'washing'), WT(7, 'breaks'), WT(7, 'he') - 0.05, WT(7, 'flights', 2), WT(7, 'idiot'), WT(7, 'no') - 0.05, WT(7, 'flights', 3), WT(7, 'so') - 0.05, WT(7, 'in'), WT(7, 'for', 2) - 0.05
homebed(S(7) - 0.1, so7 + 0.1, 1.3, 60, 0.6); t = S(7) + 0.2; k = 0
while t < br7 - 0.05: p = (t - S(7)) / max(0.1, br7 - S(7)); vanbang(t, 0.4 + 0.4 * p, k); t += 0.25 - 0.12 * p; k += 1
beds('treadmill:352634', S(7), br7, 0.05, 60, 1800, 4); cue('washing machine shudders, faster', S(7) + 0.2); rec('bubbles:771242', wa7 - 0.1, 0.5, br7 - wa7 + 0.5, 100, 2500); cue('foam', wa7 - 0.1)
door(br7 - 0.02, 0.85); place(clang(190, 0.7), br7, 0.5); vac(br7 - 0.03, br7 + 1.1, 0.35, f0=78, up=0.02, down=0.9); rec('bubbles:250296', br7 + 0.05, 0.35, 0.8, 100, 2500); gasp(br7 + 0.08, 0.3, 0.9); cue('MACHINE DIES, foam bursts out (breaks)', br7)
flap(he7 + 0.25, 0.45); cue('holds up the flyer', he7 + 0.25); laugh(ca7 - 0.55, 0.45, 0.6, 0.92); cue('repairman snorts', ca7 - 0.55)
for j in range(3): place(wood(520), id7 + 0.09 + 0.37 * j, 0.6 if j < 2 else 0.3)
cue('taps his temple (idiot)', id7 + 0.09); pass
for j in range(6): paper(fr7 + 0.12 * j, 0.32, 0.12, j)
cue('flyer shakes in his fist (free)', fr7); street(so7 - 0.15, S(8) + 0.1, 1.25, 60, 1.5, 0.3)
beds('treadmill:456830', so7 - 0.1, in7 + 0.05, 0.04, 60, 1300, 12, 0.1, 0.05); steps(so7, in7, 0.55, 0.2, 1); creak(so7 + 0.15, 0.4, max(0.4, in7 - so7 - 0.2), 0.8); cue('hauls the trailer across the gate (blocks)', so7)
door(in7 + 0.04, 0.9); place(clang(240, 0.6), in7 + 0.05, 0.4); cue('CLANG, van trapped (in)', in7 + 0.05); parp(in7 + 0.16, 0.7); cue('VAN HORN', in7 + 0.16)
a, b = t7 + 0.1, S(8) - 0.27
for j in range(13): t = a + (b - a) * j / 12; pageflip(t, 0.6, j); place(tick(1250 + 60 * j), t, 0.45)
cue('13 calendar pages fly (thirteen days)', a); whizz(a, 0.2, 0.7, 0.6); whizz((a + b) / 2, 0.2, 0.7, 0.6, nth=1); horn(WT(7, 'days') - 0.05, 0.34, 0.6, 340, True); cue('tired van horn (days)', WT(7, 'days') - 0.05); rec('gulp:795472', b - 0.1, 0.3, 0.3, 100, 2500)
# ==== 8 MYSTERY: the boardroom, a red line off the chart
hv8, af8, ts8 = WT(8, 'hoover'), WT(8, 'afford'), WT(8, 'this')
office(S(8) - 0.05, S(9) + 0.1, 1.05, 30, 0.4); beds('hum:131143', S(8) - 0.1, S(9) + 0.1, 0.05, 90, 1200, 2)
n = int((af8 - S(8) + 0.1) * SR); u = np.arange(n) / n; place(np.sin(2 * np.pi * np.cumsum(280 + 900 * u ** 1.6) / SR) * np.sin(np.pi * u) ** 0.4, S(8), 0.16); rec('paper:731484', S(8), 0.3, af8 - S(8), 300, 3500, start=1.0, fi=0.1); cue('red line climbs up the wall', S(8))
gasp(hv8, 0.28, 0.95); cue('executives gasp', hv8); place(squeak(900, 0.18, 0.4), af8 + 0.05, 0.28); place(tick(2300), af8 + 0.05, 0.4); cue('marker squeaks off the chart (afford)', af8 + 0.05); cloth(af8 + 0.2, 0.45, 0.3); cloth(ts8 + 0.05, 0.4, 0.3, 1); rec('gulp:531755', ts8 + 0.12, 0.45, 0.4, 100, 2500); cue('collar tug, gulp (this)', ts8 + 0.12)
# ==== 9 THE CATCH: paperwork piles up; post it, post it again, three trips, NO NO NO
gv9, b9, rc9, w1, sn9, an9, f9, w2, n9 = WT(9, 'give'), WT(9, 'you', 2) - 0.05, WT(9, 'receipt'), WT(9, 'two') + 0.05, WT(9, 'send') - 0.05, WT(9, 'another'), WT(9, 'within', 2) - 0.12, WT(9, 'two', 2) + 0.02, WT(9, 'and') - 0.1
homebed(S(9) - 0.1, b9 + 0.1, 1.35, 80, 0.7); a, b = S(9) - 0.1, gv9 + 0.25
for j in range(12): t = a + (b - a) * j / 11; paper(t, 0.4, 0.16, j); place(thump(120 - 3 * j, 0.14, 0.04), t, 0.42)
cue('paperwork thumps down x12', a); sigh(gv9 + 0.1, 0.42, 200); cue('she slumps, sigh (give up)', gv9 + 0.1)
street(b9 - 0.1, sn9 + 0.1, 1.25, 80, 1.3, 0.3); paper(rc9 - 0.2, 0.6, 0.3, 1); cue('receipt into the envelope', rc9 - 0.2); steps(rc9 + 0.12, w1 - 0.05, 0.7, 0.17, 2); cue('runs to the pillar box', rc9 + 0.12)
homebed(sn9 - 0.15, f9 + 0.1, 1.4, 20, 0.7); letterbox(sn9 + 0.12, 0.8, 1); whizz(sn9 + 0.1, 0.45, 0.4); cue('ANOTHER form shoots in (send back)', sn9 + 0.12); flap(an9 + 0.08, 0.65); huh(an9 + 0.2, 0.3, 215); cue('she catches it, "huh?"', an9 + 0.08)
street(f9 - 0.15, WT(9, 'then') + 0.1, 1.25, 20, 1.3, 0.3); steps(f9 - 0.1, w2, 0.7, 0.16, 1)
for a, b, nm in ((b9 + 0.2, w1, 'first'), (f9 - 0.1, w2, 'second')):
    for j in range(13): pageflip(a + (b - a) * j / 12, 0.36, j)
    letterbox(b + 0.03, 1.0, j); bell(b + 0.15, 0.2, 1320); cue(f'calendar riffles to day 14 ({nm})', a); cue(f'POSTED, {nm} time (two weeks)', b + 0.03)
homebed(WT(9, 'then') - 0.1, S(10) + 0.15, 1.35, 44, 0.7)
for j, w in enumerate(('three', 'different', 'trips')): t = WT(9, w) - 0.06; flap(t, 0.8, j); place(pop(420 + 90 * j), t, 0.4); cue(f'trip card {j + 1}', t)
steps(n9, n9 + 0.55, 0.55, 0.2, 1); cue('the boss walks in with the stamp', n9)
for j, t in enumerate((WT(9, 'no'), WT(9, 'all'), WT(9, 'three', 2))): whizz(t - 0.24, 0.25, 0.24, 1.2, nth=j); stamp(t, 0.85 + 0.1 * j, 1 + 0.12 * j); cue(f'RUBBER STAMP: NO {j + 1}', t)
# ==== 10 THE GYM: cards sold and sold; two treadmills, one runner, tumbleweed
a10, se, b10, be, ne, tu = S(10) - 0.05, WT(10, 'sells'), WT(10, 'than') - 0.12, WT(10, 'because'), WT(10, 'never'), WT(10, 'turn')
murmur(S(10) - 0.25, b10 + 0.2, 0.065, 120, 2800, 70); beds('treadmill:456830', S(10) - 0.1, S(11) + 0.1, 0.035, 60, 2400, 20); beds('hum:432712', b10 - 0.1, S(11) + 0.1, 0.035, 80, 1400, 8); murmur(b10, S(11) + 0.1, 0.018, 120, 1500, 20)
steps(a10, b10, 0.4, 0.21); cue('the queue walks past the desk', a10); t = a10 + 0.07; k = 0
while t < b10 - 0.1: big = k % 2 == 0; flap(t, 0.75 if big else 0.45, k); beep(t + 0.06, 0.2, 1500); (coin(t + 0.12, 0.3, k) if big else None); t += 0.56 if t < se else 0.28; k += 1
cue(f'membership cards sold x{k}, faster', a10 + 0.07); kaching(b10 - 0.2, 0.45); beds('treadmill:352634', b10, S(11), 0.05, 60, 2200, 4); t = b10 + 0.05; k = 0
while t < S(11) - 0.05: place(thump(100, 0.14, 0.04), t, 0.5); step(t, 0.45, k); t += 0.26; k += 1
cue('one jogger thuds on the belt', b10 + 0.05); beds('wind:844604', be - 0.1, S(11), 0.03, 150, 1800, 4, 0.4); t = be + 0.02; k = 0
while t < S(11) - 0.1: rec('paper:257702', t, 0.35, 0.22, 300, 3500, k % 4); t += 0.63; k += 1
cue(f'tumbleweed bounces past x{k}', be); creak(ne, 0.42, 0.6); cue('dusty empty treadmill creaks (never)', ne)
# ==== 11 THE TURN: airport doors, the flood
ny11, pe11 = WT(11, 'new') - 0.12, WT(11, 'people') - 0.12
airport(S(11) - 0.1, S(12) + 0.1, 1.3, 10); bingbong(S(11), 0.28); cue('airport chime', S(11)); stampede(S(11), ny11, 0.3, 12, 3); mutter(S(11) + 0.4, 0.2, 180, 4, 8); cue('crowd jostles behind the doors', S(11)); whizz(ny11 - 0.05, 0.6, 0.6, 0.8); door(ny11, 0.55); cue('DOORS SLIDE OPEN (New York)', ny11)
stampede(ny11 + 0.12, S(12), 0.65, 40, 5); cheer(ny11 + 0.15, 0.6, 2.0, 'cheer:678541', 2.0); cue('THE CROWD CHARGES (people turn up)', ny11 + 0.12)
for j in range(6): t = pe11 + 0.17 * j; place(clang(260 + 30 * (j % 4), 0.2), t, 0.15); carton(t, 0.35, j)
cue('cases and vacuums rattle past', pe11); vac(pe11, S(12), 0.22, f0=112)
# ==== 12 £50 MILLION: take-off; the hose eats the cash; three bosses out
tk12, co12, ff12, po12, th12, sa12 = WT(12, 'twenty') - 0.12, WT(12, 'it') - 0.05, WT(12, 'fifty'), WT(12, 'pounds') + 0.12, WT(12, 'and', 2) - 0.05, WT(12, 'sacked')
airport(S(12) - 0.1, co12, 0.8, 40); jet(S(12) - 0.1, co12 + 0.3, 1.0, 0.6, 4); cue('TAXI, ENGINES WIND UP', S(12)); laugh(S(12) + 0.4, 0.3, 1.0, 1.1); cheer(tk12, 0.45, 1.5); cue('TAKE-OFF, passengers cheer (twenty thousand)', tk12)
office(co12 - 0.1, S(13) + 0.1, 1.0, 50, 0.5); g12 = [co12 + 0.42 + (po12 + 0.1 - co12 - 0.42) * j / 8 for j in range(9)]; vac(co12, th12 + 0.1, 0.7, g12[2::3], up_to=1.2); cue('VACUUM MOTOR over the cash heap', co12)
for j, t in enumerate(g12): gobble(t, 0.55, j); note(t - 0.04, 0.4, j)
cue('cash bundles gobbled x9 (fifty million)', co12 + 0.42); gasp(co12 + 0.35, 0.3, 0.95)
for j in range(3): steps(th12 + 0.07 * j, S(13), 0.4, 0.42, j); carton(th12 + 0.1 + 0.3 * j, 0.4, j)
cue('three bosses walk out with boxes', th12)
for j in range(3): stamp(sa12 + 0.17 * j, 0.7 + 0.12 * j, 1 + 0.08 * j)
cue('STAMP STAMP STAMP (sacked)', sa12)
# ==== 13 TAKEN TO THE CLEANERS: humming along, then the machine bites back
b13, tk13, cl13 = WT(13, 'instead') - 0.05, WT(13, 'taken'), WT(13, 'cleaners')
beds('hum:432712', S(13) - 0.1, S(14) + 0.1, 0.05, 80, 1500, 30); beds('street:839450', S(13) - 0.1, S(14) + 0.1, 0.025, 80, 1000, 50); steps(S(13), b13, 0.35, 0.36)
vac(S(13), b13 + 0.12, 0.5, up=0.2, down=0.12); cue('VACUUM MOTOR, happily alone in the office', S(13)); t = S(13) + 0.45; k = 0
while t < b13 - 0.1: note(t, 0.4, k); place(pop(300 + 40 * k, 0.09), t + 0.08, 0.4); t += 0.35; k += 1
cue(f'stray banknotes slurped x{k}', S(13) + 0.45); gobble(b13 + 0.1, 0.9, 1); vac(b13 + 0.05, cl13 + 0.75, 0.75, (tk13 + 0.05, tk13 + 0.42), f0=122, up=0.05, down=0.6, up_to=1.12); cue('IT BITES HIS TIE, motor strains (instead)', b13 + 0.1); huh(b13 + 0.25, 0.36, 135); t = b13 + 0.35; k = 0
while t < tk13 - 0.05: cloth(t, 0.35, 0.16, k % 4); t += 0.24; k += 1
cue('tug of war with the tie', b13 + 0.35); place(squeak(500, 0.16, 0.9), tk13, 0.25); cloth(tk13 + 0.05, 0.65, 0.3, 1); gobble(tk13 + 0.28, 1.0, 1); cloth(tk13 + 0.2, 0.55, 0.3, 2); gobble(tk13 + 0.5, 1.0, 2); cue('TIE, THEN JACKET GO UP THE HOSE (taken)', tk13 + 0.05)
for j in range(8): t = tk13 + 0.68 + 0.05 * j; note(t, 0.4, j); place(pop(300 + 45 * j, 0.06), t, 0.35)
cue('the last banknotes swirl in', tk13 + 0.68); place(thump(70, 0.35), cl13 + 0.12, 0.8); place(squeak(480, 0.3, -0.35), cl13 + 0.38, 0.28); cue('clunk, burp, motor dies (cleaners)', cl13 + 0.12)
# ==== 14 CTA: nose to nose in front of the van
hv14, or14, cu14 = WT(14, 'hoover'), WT(14, 'or'), WT(14, 'customers')
street(S(14) - 0.05, D_ + 0.2, 1.4, 70, 1.4, 0.4); steps(S(14) - 0.05, S(14) + 0.35, 0.5, 0.18); place(thump(140, 0.14, 0.04), S(14) + 0.35, 0.4); mutter(S(14) + 0.1, 0.4, 110, 4, 3); mutter(S(14) + 0.5, 0.36, 150, 4, 7); cue('two men grumble, nose to nose', S(14) + 0.1)
for j in range(4): vanbang(S(14) + 0.12 + 0.48 * j, 0.25, j)
for j, t in enumerate((hv14, cu14)): whizz(t - 0.12, 0.5, 0.26, 1.2, nth=j); cloth(t, 0.4, 0.2, j)
cue('jabs a finger (Hoover)', hv14); cue('jabs back (customers)', cu14); whizz(or14 - 0.02, 0.3, 0.26); cue('both turn to you (or)', or14); parp(cu14 + 0.2, 0.75); cue('VAN HORN, last word', cu14 + 0.2)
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
