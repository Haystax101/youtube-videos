"""Voice + recorded CC0 sound design for the ranger struck by lightning (067). NO MUSIC. Engine as 055; every cue is keyed to a narration word.
Signature sound: THE STRIKE (electric snap, recorded thunderclap, low thump), bigger or smaller each time."""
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

# Event times follow the picture (shots.js).
import subprocess  # noqa
r_ = 'rain:651676'; w_ = 'wind:844604'
def storm(a, b, rain=1.0, wind=1.0, start=0.0, fi=0.12, fo=0.12): beds(r_, a, b, 0.034 * rain, 150, 3400, start + 5, fi, fo); beds(w_, a, b, 0.03 * wind, 80, 1400, start, fi, fo)
def meadow(a, b, g=1.0, start=0.0): beds('birds:188371', a, b, 0.03 * g, 900, 4500, start, 0.2, 0.2); beds(w_, a, b, 0.03 * g, 80, 1200, start + 9, 0.2, 0.2)
def burning(a, b, g=1.0, start=0.0): beds('fire:660298', a, b, 0.11 * g, 120, 4200, start + 38, 0.04, 0.12)
def sizz(at, g, d=0.8): rec('sizzle:869195', at, g, d, 300, 4800, start=2.8, fi=0.01, fo=d * 0.7)
TH = ('thunder:865693', 'thunder:240664', 'thunder:553230')
def strike(at, g=1.0, k=0, tail=1.1, near=True):   # THE STRIKE: a dry electric snap, a recorded thunderclap, a low thump; the tail rolls away under the voice
    if near: place(crackle(0.10, 26, 900, 4200, 40 + k), max(0, at - 0.02), 0.55 * g); place(modal([190, 410, 930], [0.05, 0.03, 0.02], [1, 0.8, 0.5], 0.2), at, 0.5 * g)
    rec(TH[k % 3], at, 1.0 * g, tail, 45, 4200, fo=tail * 0.8); place(thump(52, 0.5, 0.15), at, 0.7 * g); cue(f'STRIKE {k}', at)
def roll(at, g, d=1.6, k=0): rec('thunder:319568', at, g, d, 40, 900, r=0.9, start=50.6 - 3 * k, fi=0.1, fo=d * 0.7)
def zzt(a, b, g=1.0, seed=0): buzz(a, 0.16 * g, b - a); place(crackle(b - a, int(60 * (b - a)) + 6, 1200, 4400, seed), a, 0.4 * g)
# ==== 0 seven strikes, then the sign
H = [0.0, 0.95, 1.42, 1.88, 2.35, 2.81, 3.28]; so = WT(0, 'so') - 0.06; sg = WT(0, 'striking') + 0.1
for a, b, f in ((0, H[1], storm), (H[1], H[2], meadow), (H[2], H[3], meadow), (H[4], H[5], storm), (H[5], H[6], meadow), (H[6], S(1), storm)): f(a, b) if f is meadow else f(a, b, fi=0.03, fo=0.05)
for j, h in enumerate(H): strike(h, 1.0 if j == 0 else 0.72 + 0.03 * j, j, 0.85 if j == 0 else 0.5)
burning(H[1] + 0.1, H[2], 1.0); burning(H[3] + 0.1, H[4], 1.0, 4); gasp(0.18, 0.3); sizz(H[6] + 0.35, 0.3, 0.6)
strike(sg, 1.05, 1, 1.0); place(wood(180), sg + 0.03, 0.9); place(wood(260), sg + 0.1, 0.6); creak(sg + 0.12, 0.5, 0.45, 0.8); thud(sg + 0.42, 0.5, 95); cue('the sign splits', sg)
# ==== 1 fifteen thousand people
z1 = WT(1, 'struck') + 0.02; murmur(S(1) - 0.05, S(2), 0.07, 120, 1500, 6); beds(w_, S(1), S(2), 0.02, 80, 900, 30)
for j in range(14): place(tick(1500 + 60 * j), S(1) + 0.3 + 0.11 * j, 0.16)
whizz(WT(1, 'chance') - 0.05, 0.4, 1.0, 0.8); strike(z1, 0.95, 0, 0.6); gasp(z1 + 0.1, 0.25, 1.1)
# ==== 2 the park at dawn
meadow(S(2) - 0.05, S(3), 1.6, 12)
for j in range(8): rec('footsteps_forest:' + os.path.basename(lib.files('footsteps_forest')[0]).split('_')[0], S(2) + 0.05 + 0.44 * j, 0.42 if j < 4 else 0.0001, 0.3, 90, 3200, j % 4)
cloth(WT(2, 'ranger') + 0.35, 0.45, 0.4); rec('birds:809243', S(2) + 1.9, 0.16, 1.0, 900, 4600); cue('tips his hat', WT(2, 'ranger') + 0.35)
# ==== 3 1942 the tower
z3 = WT(3, 'rod') + 0.02; b3 = WT(3, 'it') + 0.01; h3 = WT(3, 'blew'); storm(S(3) - 0.05, WT(3, 'no') - 0.1, 0.45, 1.0, 20); storm(WT(3, 'no') - 0.12, b3, 1.2, 1.3, 30, 0.03, 0.05); storm(b3, S(4), 0.45, 0.8, 42)
creak(S(3) + 0.3, 0.32, 0.7, 0.8); place(tick(1700), S(3) + 1.0, 0.3); roll(S(3) + 0.7, 0.4, 1.4); creak(S(3) + 1.6, 0.22, 0.5, 0.9); strike(z3, 1.05, 2, 1.1); zzt(b3 + 0.05, b3 + 0.42, 0.9, 3); sizz(b3 + 0.3, 0.4, 0.8)
for j in range(3): thud(b3 + 0.55 + 0.37 * j - 0.18, 0.4, 110, j)
place(pop(300, 0.12), h3, 0.55); cloth(h3 - 0.05, 0.35); sizz(h3 + 0.3, 0.32, 1.2); huh(WT(3, 'shoe') - 0.25, 0.26, 130); cue('peers through the hole', h3)
# ==== 4 1969 the truck
z4 = WT(4, 'window') + 0.04; b4 = WT(4, 'it', 2) - 0.05; f4 = WT(4, 'hair') - 0.1; storm(S(4) - 0.05, b4, 1.0, 0.8, 50); storm(b4, S(5), 0.6, 0.6, 58); beds('truck:653001', S(4), b4, 0.07, 50, 1700, 2.0, 0.1, 0.1, 1.0)
strike(z4, 1.05, 0, 0.9); place(crackle(0.4, 34, 2100, 4600, 11, True), z4 + 0.05, 0.5); cue('through the window', z4); zzt(z4, z4 + 0.3, 0.7, 5)
sizz(b4 + 0.05, 0.34, 0.9); place(squeak(700, 0.12, 0.4), WT(4, 'eyebrows') + 0.05, 0.14); place(squeak(900, 0.12, 0.4), WT(4, 'eyebrows') + 0.3, 0.14); place(thump(90, 0.4, 0.12), f4 + 0.08, 0.6); whizz(f4 - 0.05, 0.5, 0.35, 0.8); burning(f4, S(5), 1.6, 8); gasp(f4 + 0.2, 0.3); cue('HAIR ON FIRE', f4)
# ==== 5 1970 the transformer
t5 = WT(5, 'jumped') - 0.03; z5 = WT(5, 'shoulder') - 0.12; meadow(S(5) - 0.05, S(6), 1.5, 40); beds('hum:432712', S(5), z5, 0.05, 80, 700, 4); beds('water:124544', S(5), t5 + 0.3, 0.05, 300, 4200, 0.6, 0.1, 0.15)
zzt(t5, z5, 1.0, 7); strike(z5, 0.85, 1, 0.8); zzt(z5, z5 + 0.45, 1.2, 9); place(clang(260, 0.6), t5, 0.35); place(clang(420, 0.4), z5 + 0.35, 0.3); cue('arc to the shoulder', z5); sizz(z5 + 0.45, 0.35, 0.9); sigh(WT(5, 'front'), 0.24, 125)
# ==== 6 1972 the station
z6 = WT(6, 'caught') - 0.08; b6 = WT(6, 'he') - 0.06; w6 = WT(6, 'wet') + 0.1; beds(r_, S(6) - 0.05, S(7), 0.03, 100, 1300, 60); beds('hum:536529', S(6), S(7), 0.025, 80, 1200, 3)
for j in range(4): paper(S(6) + 0.2 + 0.4 * j, 0.3, 0.25, j)
strike(z6, 1.0, 2, 0.8); burning(z6 + 0.05, w6, 1.6, 14); gasp(z6 + 0.2, 0.3, 1.1)
for j in range(4): thud(b6 + 0.1 + 0.2 * j, 0.24, 120, j)
cloth(w6 - 0.25, 0.5, 0.3); place(thump(75, 0.25, 0.07), w6, 0.8); rec('splash:696201', w6, 0.6, 0.7, 150, 4200); sizz(w6 + 0.02, 0.75, 1.2); cue('WET TOWEL, hiss', w6); sigh(w6 + 0.6, 0.3, 120)
# ==== 7 1973 the cloud
b7 = WT(7, 'and') - 0.05; c7 = WT(7, 'the') - 0.05; z7 = WT(7, 'got') + 0.03; beds(w_, S(7) - 0.05, S(8), 0.045, 80, 1300, 14); roll(S(7) + 0.1, 0.5, 1.5, 1); beds('truck:653001', b7, c7, 0.085, 50, 1800, 1.5, 0.08, 0.15, 1.12); roll(b7 + 0.4, 0.45, 1.2, 2); cue('the cloud gives chase', b7)
for j in range(3): thud(b7 + 0.25 + 0.42 * j, 0.25, 90, j)
door(c7 + 0.1, 0.6); steps(c7 + 0.25, z7 - 0.3, 0.5, 0.36); strike(z7, 1.1, 0, 0.9); sizz(z7 + 0.4, 0.35, 0.9); roll(WT(7, "it's") - 0.1, 0.3, 1.2, 3)
# ==== 8 1976
z8 = S(8) + 0.18; storm(S(8) - 0.05, S(9), 1.0, 0.8, 25); strike(z8, 0.95, 1, 0.6)
for j in range(3): thud(z8 + 0.42 + 0.35 * j - 0.1, 0.35, 105, j)
# ==== 9 1977 fishing, the bear
z9 = WT(9, 'hit') + 0.04; b9 = WT(9, 'he', 2) - 0.05; t9 = WT(9, 'steal') - 0.1; beds('water:645909', S(9) - 0.05, S(10), 0.05, 200, 3000, 10); storm(S(9), b9, 0.4, 0.5, 33); beds('birds:188371', b9, S(10), 0.02, 900, 4500, 50)
place(modal([700, 1100], [0.05, 0.03], [1, 0.4], 0.1), S(9) + 0.3, 0.3); strike(z9, 1.05, 2, 0.9); sizz(z9 + 0.4, 0.35, 0.8)
def growl(at, g, d=0.7): x = voiced(d, (68, 74), 8, 3, ((420, 160), (800, 220)), 0.12, 0.25, 0.9); place(x * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * np.arange(len(x)) / SR)), at, g)
growl(b9 + 0.25, 0.75); cue('BEAR', b9 + 0.25); growl(t9 + 0.1, 0.8, 0.8); rec('splash:454337', b9 + 0.15, 0.3, 0.7, 150, 3600); creak(t9 + 0.05, 0.4, 0.6, 1.3)
for j in range(8): place(tick(1900 + 40 * j), t9 + 0.05 + 0.07 * j, 0.3)
# ==== 10 You see
z10, y10, b10, s10 = WT(10, 'hits') + 0.02, WT(10, 'tallest') + 0.05, WT(10, 'and') + 0.02, WT(10, 'storms') - 0.35; storm(S(10) - 0.05, b10, 0.9, 1.3, 5); beds(w_, b10, S(11), 0.05, 80, 1400, 40); beds(r_, b10 + 1.4, S(11), 0.03, 150, 3200, 20, 0.8, 0.2)
strike(z10, 0.85, 1, 1.0); strike(y10, 1.0, 0, 1.1); strike(s10, 1.05, 2, 1.2)
for j in range(7): rec('footsteps_forest:' + os.path.basename(lib.files('footsteps_forest')[0]).split('_')[0], b10 + 0.2 + 0.42 * j, 0.36, 0.3, 90, 3200, j % 4)
# ==== 11 rain for forty years
su, we = WT(11, 'surprised') - 0.05, WT(11, 'wet') - 0.12; beds(r_, S(11) - 0.05, S(12), 0.085, 120, 4200, 12, 0.1, 0.1); beds('rain:640651', S(11) - 0.05, S(12), 0.04, 200, 3000, 8, 0.1, 0.1); digits(S(11) + 0.1, su - 0.15, 0.7, 22, 1300); bell(su - 0.15, 0.25, 1320); huh(su + 0.1, 0.3, 190)
for j in range(4): place(pop(520 + 70 * (j % 3), 0.07), S(11) + 0.4 + 0.7 * j, 0.25)
# ==== 12 the museum
b12 = WT(12, 'two') - 0.06; beds('hospital:451883', S(12) - 0.05, S(13), 0.022, 100, 1500, 5); murmur(S(12) - 0.05, S(13), 0.045, 120, 1500, 22); steps(S(12) + 0.2, b12 - 0.2, 0.22, 0.6); gasp(S(12) + 0.8, 0.18, 1.2); place(squeak(620, 0.1, 0.3), b12 + 0.5, 0.16); sizz(WT(12, 'burnt') + 0.1, 0.32, 1.0); laugh(b12 + 1.4, 0.18, 0.8, 1.3)
# ==== 13 the question
z13 = WT(13, 'or') - 0.12; meadow(S(13) - 0.05, D_ + 0.2, 1.5, 60); zzt(z13, z13 + 0.35, 0.9, 13); place(pop(500, 0.08), z13, 0.4); huh(z13 + 0.3, 0.26, 135); roll(z13 + 0.5, 0.45, 1.6, 4); cue('one last little spark', z13)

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
