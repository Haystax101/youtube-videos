"""Voice + recorded CC0 sound design for "The best plane ticket ever sold" (062). NO MUSIC (george, 28 Dec): place ambience and
effects only, no score.py. Recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx), named by
freesound id; a missing id falls back to the folder's longest file and an empty folder skips the cue (listed at the end).
Every cue is keyed to a narration word (WT) and to the shot files' own formulas, so a new voice.wav + timeline.json only needs a re-run.
BED (places) and HIT (effects) share one gain, solved so the voice sits TARGET LU over them; soft limit, then a zero-latency
limiter. No filtered noise: built sounds are struck modes, gliding sines and voiced vowels, laid under recordings.
Signature sounds: the GOLDEN TICKET's glint, the cabin's BING-BONG chime, and PAPER (calendar, cash, bookings, contract, letter)."""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sfxlib import Sfx
SR = 48000; TARGET = 8.4
here = sys.argv[1]; lib = Sfx(SR, seed=62, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
# ---- one level for every speaker: each character's lines are matched to the narrator's loudness (gain ramps sit in the gaps)
def turns():   # [speaker, start, end] of every unbroken run of words by one speaker
    out = []
    for b in B:
        for w in b['words']:
            sp = w.get('speaker') or 'narrator'
            if out and out[-1][0] == sp: out[-1][2] = w['e']
            else: out.append([sp, w['s'], w['e']])
    return out
def said(x, who): return np.concatenate([x[max(0, int((a - 0.03) * SR)):int((b + 0.06) * SR)] for sp, a, b in turns() if sp == who])
def level(x, heard=None):   # `heard`: measure the levels on this version instead (the limited voice, below)
    m_ = x if heard is None else heard; ref = lufs(said(m_, 'narrator')); t = np.arange(len(x)) / SR; g = np.zeros(len(x))
    for sp in sorted({q[0] for q in turns()} - {'narrator'}):
        d = float(np.clip(ref - lufs(said(m_, sp)), -9, 9)); print(f'level: {sp} {-d:+.1f} LU against the narrator, corrected')
        for who, a, b in turns():
            if who == sp: g = g + d * np.interp(t, [a - 0.09, a - 0.03, b + 0.05, b + 0.11], [0, 1, 1, 0])
    return x * 10 ** (g / 20)
voice = voice * 10 ** ((-22 - lufs(voice)) / 20); clean = voice; voice = deess(level(voice))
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
_pk, _pc = peakat, {}
def peakat(x, nth=0):   # remembered per recording: the search over a long file is the slow part
    if (id(x), nth) not in _pc: _pc[id(x), nth] = _pk(x, nth)
    return _pc[id(x), nth]
# ---- shared helpers for this Short
def shape(ref, a, b, pts, lo=120, hi=3200, start=0.0, r=1.0, bus=None):   # a recording from a to b under an envelope [(time, gain RMS), ...]
    if b - a < 0.1: return
    x = cut(ref, start, b - a, r)
    if x is None: return
    x = band(x, lo, hi); x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9); t = a + np.arange(len(x)) / SR; p = sorted(pts)
    put(bed if bus is None else bus, fade(x * np.interp(t, [q[0] for q in p], [q[1] for q in p]), 0.03, 0.08), a, 1.0)
def duck(a, b, g, k=0.25):   # hush the BED bus to g between a and b (k s ramps); call after the beds it should hush
    t = np.arange(len(bed)) / SR; bed[:] = bed * np.interp(t, [a - k, a, b, b + k], [1, g, g, 1])
def fit(b, MIN=1.1):   # the shot files' own rule for shot starts (shots_a.js), so cuts here fall on the picture's cuts
    r = list(b)
    for i in range(1, len(r) - 1): r[i] = max(r[i], r[i - 1] + MIN)
    for i in range(len(r) - 2, 0, -1): r[i] = min(r[i], r[i + 1] - MIN)
    return r
def whizz(at, g, dur=0.4, r=1.0, ref='whoosh:794818', nth=0, hi=3800):   # something cutting the air (peak near at + dur/2)
    x = F(ref)
    if x is None: return
    w = int(dur * r * SR); c = peakat(x, nth) + w // 4; s = max(0, c - w // 2); y = rate(x[s:s + w], r); y = pkn(band(y, 150, hi)); place(y * np.sin(np.pi * np.arange(len(y)) / len(y)) ** 0.8, at, g)
def flight(a, b, g): whizz(a - 0.08, g, b - a + 0.16, 0.7, 'whoosh:614170', 0, 2600)   # a blurred camera flight: one soft whoosh peaking mid-flight
def cloth(at, g, dur=0.35, k=0): rec('sheets:435293', at, g, dur, 150, 3800, k)
def paper(at, g, dur=0.35, k=0): rec(('paper:414555', 'paper:257702', 'paper:332112')[k % 3], at, g, dur, 200, 4400, k // 3, fi=0.01)
def flap(at, g, k=0): paper(at, g, 0.16, k); place(tick(1300 + 150 * (k % 4)), at, 0.3 * g)   # one card, page or pass landing
def step(at, g, k=0, r=1.0): rec('footsteps_hard:813622', at, g, 0.28, 80, 2800, k % 5, r)
def steps(a, b, g, per=0.42, seed=0, r=1.0):
    t = a; j = seed
    while t < b - 0.08: step(t, g * (0.8 + 0.2 * (j % 2)), j, r); t += per; j += 1
def thud(at, g, f=85.0, k=0): place(thump(f, 0.3, 0.08), at, 0.6 * g); rec('fall:417994', at, 0.7 * g, 0.35, 50, 2800, r=1 + 0.08 * (k % 3))
def gasp(at, g, r=1.0): rec('scream:635110', at, g, 1.2 / r, 100, 3300, r=r, start=0.0, fi=0.02)
def laugh(at, g, dur=0.9, r=1.0, start=0.8): rec('tavern:467963', at, g, dur, 180, 3300, r=r, start=start, fi=0.05, fo=0.35)
def cheer(at, g, dur=1.4, ref='cheer:480755', start=0.4): rec(ref, at, g, dur, 150, 3200, start=start, fi=0.1, fo=dur * 0.5)
def mutter(at, g, f0=130, n=4, seed=0, per=0.16):   # one person talking with no words: short vowels
    rng = np.random.default_rng(seed); V = (((560, 160), (1150, 240)), ((420, 120), (1700, 260)), ((680, 180), (1050, 220)))
    for j in range(n): f = f0 * rng.uniform(0.88, 1.18); place(voiced(per * rng.uniform(0.75, 1.0), (f, f + 2), seed + j, 1, V[rng.integers(3)], 0.12, 0.2, 0.7), at + j * per, g * rng.uniform(0.7, 1))
def bell(at, g, f=1480.0): place(modal([f, f * 2.0, f * 2.76, f * 0.5], [0.4, 0.22, 0.12, 0.25], [1, 0.4, 0.25, 0.2], 1.0), at, g)
def glint(at, g, k=0):   # SIGNATURE: the golden ticket catching the light: a recorded thin bell with two glassy partials
    rec('ding:333694', at, 0.55 * g, 0.7, 300, 6000, r=1.12 + 0.05 * k); place(clink(2050 + 120 * k, 0.45), at + 0.03, 0.4 * g); place(clink(2750 + 160 * k, 0.35), at + 0.09, 0.25 * g)
def bingbong(at, g): bell(at, g, 660); bell(at + 0.3, 0.9 * g, 523)   # SIGNATURE: the seat-belt sign / announcement chime
def glass(at, g, k=0): place(clink(1750 + 130 * (k % 3), 0.5), at, 0.6 * g); rec('ding:611113', at, 0.25 * g, 0.4, 600, 6000, r=1.25)   # a champagne flute
def pour(at, g, dur=0.7): rec('pour:432350', at, g, dur, 200, 4200, start=2.0, fi=0.08, fo=0.2)
def kaching(at, g): rec('cash:878619', at, 0.7 * g, 0.9, 200, 5000); rec('cash:209578', at, 0.35 * g, 0.7, 200, 4500)
def cash(at, g, k=0): paper(at - 0.02, 0.6 * g, 0.16, k); rec('impact:799644', at, 0.5 * g, 0.2, 70, 2200, k % 5); place(thump(120 - 5 * (k % 4), 0.18, 0.05), at, 0.45 * g)   # a bundle of notes landing on the desk
def crunch(at, g, k=0, dur=0.3): rec('snack:860365', at, g, dur, 200, 4600, k)
def stamp(at, g, k=0): rec('stamp:470710', at, 0.8 * g, 0.25, 60, 4000); rec('stamp:362624', at, 0.45 * g, 0.12, 200, 4400); place(thump(95, 0.2, 0.05), at, 0.5 * g)
def tug(at, g, k=0): cloth(at, 0.7 * g, 0.22, k); paper(at + 0.03, 0.5 * g, 0.16, k); place(squeak(620 + 60 * (k % 3), 0.12, 0.2), at + 0.02, 0.09 * g)
def door(at, g): rec('crash:520720', at, 0.5 * g, 0.3, 60, 3400); place(thump(84, 0.35, 0.09), at, 0.8 * g); rec('metal:508281', at + 0.03, 0.18 * g, 0.3, 200, 3400)
def snip(at, g, bus=None):   # big scissors closing: a recorded blade scrape and two steel ticks
    x = F('sword:707339'); y = clink(2350, 0.22)
    if x is not None: put(top, fade(pkn(band(x, 500, 5200))[:int(0.24 * SR)], 0.01, 0.1), at - 0.2, 0.32 * g)
    put(top, y, at, 0.5 * g); put(top, tick(1700), at, 0.5 * g)
# ---- places (each at a known RMS; people are the slowed, muffled chatter one actor recorded, three layers, so no words come through)
def murmur(a, b, g, lo=120, hi=1500, start=0.0, fi=0.3, fo=0.3):
    for off, r in ((0, 0.86), (23, 0.78), (47, 0.92)): beds('tavern:651364', a, b, g / 3 ** 0.5, lo, min(hi, 1500), (start * 0.5 + off) % 60, fi, fo, r)
def cabin(a, b, g=1.0, start=0.0, folk=1.0, fi=0.25, fo=0.25):   # first class in flight: the airframe's low steady hum (server-room tones, slowed), soft chatter
    beds('hum:536529', a, b, 0.055 * g, 50, 650, start, fi, fo, 0.7); beds('hum:776267', a, b, 0.035 * g, 60, 900, start + 9, fi, fo, 0.6)
    if folk: murmur(a, b, 0.022 * g * folk, 150, 1300, start + 50, fi, fo)
def airport(a, b, g=1.0, start=0.0, fi=0.3, fo=0.3):   # a big echoing hall: far chatter, a hall's air, a jet somewhere outside
    murmur(a, b, 0.055 * g, 120, 1500, start + 10, fi, fo); beds('crowd:811103', a, b, 0.018 * g, 150, 900, 12 + start % 8, fi, fo, 0.7); beds('hum:432712', a, b, 0.022 * g, 60, 900, start, fi, fo); beds('plane:420560', a, b, 0.018 * g, 50, 700, start % 20, fi, fo, 0.6)
def office(a, b, g=1.0, start=0.0, keys=1.0, folk=1.0, fi=0.3, fo=0.3):
    beds('hum:432712', a, b, 0.045 * g, 70, 1300, start, fi, fo)
    if folk: murmur(a, b, 0.025 * g * folk, 150, 1300, start + 40, fi, fo)
    if keys: beds('keyboard:450282', a, b, 0.02 * g * keys, 200, 3000, start + 5, fi, fo)
def diner(a, b, g=1.0, start=0.0, seed=0, plates=1.0, fi=0.25, fo=0.25):   # a deli or buffet: chatter, a griddle, plates and forks
    murmur(a, b, 0.05 * g, 130, 1500, start, fi, fo); beds('sizzle:656041', a, b, 0.014 * g, 250, 2600, 3 + start % 8, fi, fo); beds('hum:536529', a, b, 0.018 * g, 60, 900, start, fi, fo); rng = np.random.default_rng(seed + 5); t = a + 0.25
    while t < b - 0.15: place(clink(rng.uniform(1500, 2500), 0.25), t, 0.07 * g * plates * rng.uniform(0.6, 1)); t += rng.uniform(0.22, 0.5)
def court(a, b, g=1.0, start=0.0, fi=0.3, fo=0.3): murmur(a, b, 0.035 * g, 110, 1100, start, fi, fo); beds('hum:432712', a, b, 0.028 * g, 60, 800, start + 20, fi, fo); beds('creak:590171', a, b, 0.008 * g, 150, 1800, 0, fi, fo, 0.8)
def jet(a, b, g, peak=0.5, start=3.0):   # an airliner going over: a recorded pass, slowed and low-passed, with a soft falling turbine tone
    x = cut('plane:420560', start, b - a, 0.75); n = int((b - a) * SR); u = np.arange(n) / n; env = np.where(u < peak, (u / peak) ** 1.6, np.clip((1 - u) / (1 - peak), 0, 1) ** 1.2)
    if x is not None: x = band(x, 45, 1700)[:n]; place(pkn(x) * env[:len(x)], a, g)
    ph = 2 * np.pi * np.cumsum(620 - 170 * u) / SR; place((np.sin(ph) + 0.4 * np.sin(1.5 * ph)) * env, a, 0.05 * g)
def spin(at, g, n=16, dur=1.4, r0=17.0):   # a globe spun on its stand: a soft swish, then the bearing's little clicks slowing down
    whizz(at - 0.05, 0.5 * g, 0.45, 0.75); t = at
    for j in range(n):
        u = (t - at) / dur
        if u > 1: break
        rec('click:253168', t, 0.22 * g * (1 - 0.7 * u), 0.05, 300, 3500, r=0.8); place(wood(520 + 25 * (j % 3)), t, 0.14 * g * (1 - 0.7 * u)); t += 1 / (r0 * (1 - 0.65 * u))

# ==== 0 HOOK: lying back in first class; he takes the champagne; 21 calendar years flick by; the ticket at the lens; the tug-of-war
tw0, si0, ti0, th0, di0, un0, wa0 = WT(0, 'twenty-one'), WT(0, 'single'), WT(0, 'ticket'), WT(0, 'this'), WT(0, 'did'), WT(0, 'until'), WT(0, 'wanted')
B0 = fit([0, th0 - 0.05, un0 - 0.03, S(1)])
cabin(0, S(1) + 0.1, 1.15, 0, fi=0.02); glint(0.02, 0.5); glass(0.36, 0.7); cue('TICKET GLINT, he lifts the flute off the tray', 0.02); cloth(0.75, 0.25, 0.3)
bingbong(0.95, 0.12); n = 21
for j in range(n):   # the calendar's own clock: 21 years between "twenty-one" and "single"
    t = tw0 + (si0 - 0.1 - tw0) * j / n; paper(t, 0.42 if j % 2 == 0 else 0.24, 0.11, j % 3); place(tick(1250 + 35 * j), t, 0.12)
cue('CALENDAR PAGES 1987 to 2008 (twenty-one years)', tw0); whizz(tw0 - 0.1, 0.3, si0 - tw0, 0.6); whizz(ti0 - 0.2, 0.4, 0.34); glint(ti0 + 0.02, 0.95, 1); cue('ticket pushed at the lens (ticket)', ti0)
cloth(th0, 0.25, 0.25, 1); glass(di0 + 0.08, 0.75, 1); cue('he raises the glass (did)', di0 + 0.08); cheer(di0 + 0.05, 0.12, 0.8)
cloth(B0[2] + 0.1, 0.5, 0.35, 2); whizz(B0[2] + 0.05, 0.35, 0.4); cue('the sleeve reaches in (until)', B0[2] + 0.05)
for j in range(3):
    t = wa0 + 0.02 + 0.285 * j
    if t < S(1) - 0.1: tug(t, (0.95, 0.7, 0.8)[j], j)
cue('TUG OF WAR over the ticket (wanted it back)', wa0 + 0.02)
# ==== 1 1987: the sales desk; ONE cheque; a globe sprouting flights
an1, sg1, se1, cr1, pa1, on1, aw1, fo1 = WT(1, 'and'), WT(1, 'something'), WT(1, 'selling'), WT(1, 'crazy'), WT(1, 'pay'), WT(1, 'once'), WT(1, 'anywhere'), WT(1, 'forever')
B1 = fit([S(1), an1 - 0.05, sg1 - 0.04, pa1 - 0.08, aw1 - 0.12, S(2)], 0.85)
office(S(1) - 0.1, S(2) + 0.1, 1.05, 3, 1.0); beds('street:608157', S(1) - 0.1, B1[1] + 0.2, 0.02, 80, 1300, 10); steps(S(1) + 0.02, S(1) + 0.75, 0.55, 0.3); cue('he strides up to the desk', S(1) + 0.02)
for j in range(2): cloth(S(1) + 0.75 + 0.3 * j, 0.3, 0.2, j + 1)
cue('straightens his tie (Chicago)', S(1) + 0.75); paper(se1 - 0.08, 0.6, 0.5, 0); cue('the ticket slides across the desk (selling)', se1 - 0.08)
whizz(B1[2] - 0.05, 0.35, 0.34); glint(cr1 + 0.12, 0.95, 2); cue('GLINT (crazy)', cr1 + 0.12); ch1 = max(on1 - 0.02, B1[3] + 0.25)
whizz(ch1 - 0.24, 0.3, 0.26); rec('impact:799644', ch1, 0.7, 0.22, 70, 2600); flap(ch1, 0.75, 1); place(thump(105, 0.2, 0.05), ch1, 0.5); cue('CHEQUE SLAPPED DOWN (once)', ch1); kaching(WT(1, 'fly') + 0.02, 0.4); cue('till (fly)', WT(1, 'fly'))
spin(B1[4], 0.9, 24, B1[5] - B1[4]); cue('globe spins (anywhere)', B1[4])
for j in range(6): t = B1[4] + 0.25 + 0.2 * j; place(pop(420 + 60 * j, 0.09), t, 0.3); whizz(t - 0.03, 0.14, 0.24, 1.2, nth=j % 3)
cue('flight arcs sprout (anywhere, forever)', B1[4] + 0.25); glint(fo1 + 0.05, 0.4, 3); cloth(fo1 + 0.3, 0.2, 0.3)
# ==== 2 $250,000: bundles thump down; he takes the ticket; more bundles; a friend drops into the next seat
qu2, do2, so2, bu2, th2, ev2, sc2, fr2 = WT(2, 'quarter'), WT(2, 'dollars'), WT(2, 'so'), WT(2, 'buys'), WT(2, 'then'), WT(2, 'even'), WT(2, 'so', 2), WT(2, 'friend')
B2 = fit([S(2), so2 - 0.05, th2 - 0.05, sc2 - 0.05, S(3)])
office(S(2) - 0.1, B2[3] + 0.1, 1.0, 22, 0.8); n = 9
for j in range(n): t = S(2) + 0.02 + (do2 - S(2)) * (j / n) ** 0.85; cash(t, 0.5 + 0.045 * j, j)
cue('CASH BUNDLES THUMP DOWN x9 (a quarter of a million)', S(2) + 0.02); cash(do2 + 0.02, 1.0, 1); thud(do2 + 0.02, 0.5, 75); cue('the last bundle (dollars)', do2 + 0.02); kaching(so2 + 0.0, 0.45)
whizz(bu2 - 0.05, 0.35, 0.3, 1.1); paper(bu2 + 0.1, 0.45, 0.25, 1); glint(bu2 + 0.3, 0.8, 0); cue('he takes the ticket (buys)', bu2 + 0.1); laugh(bu2 + 0.25, 0.14, 0.6)
for j in range(6): cash(ev2 - 0.22 + 0.095 * j, 0.55 + 0.06 * j, j + 2)
cue('MORE CASH x6 (even more)', ev2 - 0.22); rec('sheets:435293', ev2 + 0.42, 0.3, 0.25, 150, 3000)
cabin(B2[3] - 0.1, S(3) + 0.1, 1.15, 20); fd2 = min(fr2, S(3) - 0.45); cloth(B2[3] + 0.25, 0.3, 0.3, 1); cloth(B2[3] + 0.65, 0.25, 0.25, 2); cue('he pats the empty seat (always bring)', B2[3] + 0.25); whizz(fd2 - 0.12, 0.35, 0.3)
thud(fd2 + 0.2, 0.75, 92); cloth(fd2 + 0.2, 0.5, 0.35, 2); rec('bed:570599', fd2 + 0.22, 0.25, 0.3, 120, 2600); cue('FRIEND DROPS INTO THE SEAT (friend)', fd2 + 0.2); laugh(fd2 + 0.26, 0.3, 0.9)
# ==== 3 LIKE A BUS PASS: the reader beeps; the jet over the pines; one sandwich and straight back
bs3, he3, to3, pk3, sw3 = WT(3, 'bus'), WT(3, 'he', 2), WT(3, 'to', 2), WT(3, 'pick'), WT(3, 'sandwich')
B3 = fit([S(3), he3 - 0.14, to3 - 0.02, S(4)]); tp3 = max(bs3, S(3) + 0.7)
airport(S(3) - 0.1, B3[1] + 0.15, 0.7, 5); beds('hum:536529', S(3) - 0.1, B3[1] + 0.1, 0.04, 50, 700, 12, r=0.7); steps(S(3) - 0.02, tp3 - 0.1, 0.55, 0.36); cue('strolls down the jet bridge', S(3))
for j in range(2): place(fade(modal([1568, 3136], [1.0, 0.3], [1, 0.14], 0.08), 0.003, 0.012), tp3 + 0.11 * j, 0.32)
rec('click:253168', tp3, 0.35, 0.08, 200, 4000); cue('BUS-STYLE BEEP-BEEP (bus)', tp3); glint(tp3 + 0.16, 0.4, 1)
beds('birds:188371', B3[1] - 0.1, B3[2] + 0.1, 0.035, 900, 4200, 12); beds('wind:844604', B3[1] - 0.1, B3[2] + 0.1, 0.014, 120, 1200, 9); jet(B3[1] - 0.2, B3[2] + 0.35, 0.95, 0.55, 4); cue('AIRLINER SWEEPS OVER THE PINES (flies to Canada)', B3[1])
diner(B3[2] - 0.1, S(4) + 0.1, 1.05, 14, 3); tk3 = max(pk3, B3[2] + 0.35); ts3 = tk3 + 0.28; place(clink(1450, 0.3), tk3, 0.3); paper(tk3 - 0.02, 0.4, 0.2, 1); cue('ONE sandwich off the plate (pick)', tk3)
steps(ts3, S(4) + 0.05, 0.6, 0.22, 1); cue('turns and marches out', ts3); crunch(sw3 + 0.27, 0.6, 1, 0.24); cue('CRUNCH (sandwich)', sw3 + 0.27)
# ==== 4 STRANGERS; then the man going to his father's funeral: everything softens
gi4, to4, on4, hi4, fu4 = WT(4, 'gives'), WT(4, 'to'), WT(4, 'one'), WT(4, 'his', 2), WT(4, 'funeral')
B4 = fit([S(4), to4 - 0.05, on4 - 0.05, hi4 - 0.08, S(5)]); tg4 = max(gi4, S(4) + 0.15) + 0.3
airport(S(4) - 0.1, B4[3] + 0.2, 1.05, 16); bingbong(S(4) + 0.05, 0.16); cue('airport BING-BONG', S(4) + 0.05); cloth(S(4) + 0.1, 0.25, 0.3); paper(tg4, 0.6, 0.25, 1); cue('spare boarding pass changes hands (gives)', tg4); gasp(tg4 + 0.12, 0.16, 1.15)
for j in range(4): t = B4[1] - 0.2 + 0.26 * j + 0.12; flap(t, 0.45, j); place(pop(480 + 70 * j, 0.08), t, 0.14)
cue('strangers hold up passes x4 (strangers)', B4[1] - 0.08); laugh(B4[1] + 0.55, 0.12, 0.7); paper(B4[2] + 0.55, 0.4, 0.28, 0); cue('the pass, gently (one of them)', B4[2] + 0.55); cloth(B4[2] + 0.9, 0.25, 0.4, 1)
cabin(B4[3] - 0.15, S(5) + 0.1, 0.95, 33, 0.3); duck(B4[2] + 0.2, B4[3], 0.6, 0.3); cloth(hi4 + 0.25, 0.2, 0.4, 2); cue('hand on his heart (father)', hi4 + 0.25); bingbong(fu4 + 0.12, 0.09)
# ==== 5 10,000 FLIGHTS: outfits flick past; the counter runs up; a flight along the wall; a plane stamped into every day
ar5, tn5, ta5 = WT(5, 'around'), WT(5, 'thousand'), WT(5, "that's")
B5 = fit([S(5), ar5 - 0.15, S(6)]); f05 = max(ta5 + 0.05, B5[1] + 0.9); f15 = f05 + 0.55
cabin(S(5) - 0.1, B5[1] + 0.1, 1.15, 40)
for j in range(4): t = S(5) + (B5[1] - S(5)) * j / 4; whizz(t - 0.12, 0.4, 0.26, 1.1, nth=j % 3); cloth(t + 0.02, 0.35, 0.2, j); place(pop(360 + 70 * j, 0.1), t + 0.02, 0.35); glass(t + 0.14, 0.25, j)
cue('YEARS FLICK PAST: outfit pops x4', S(5)); office(B5[1] - 0.1, S(6) + 0.1, 0.9, 55, 0.6, 0.6); end5 = tn5 + 0.25; k = 0
for c in np.linspace(0.0, 1, 34)[1:]:   # the mechanical counter: the picture's own curve (10,000 k^1.7), one clack per 300 flights
    t = B5[1] + (end5 - B5[1]) * c ** (1 / 1.7); rec('projector:380138' if k % 3 == 0 else 'click:253168', t, 0.3 if k % 3 == 0 else 0.22, 0.07, 200, 3800, r=1 + 0.012 * k); k += 1
for j in range(5): whizz(B5[1] + 0.05 + 0.2 * j, 0.16 + 0.03 * j, 0.26, 1.1 + 0.05 * j, nth=j % 3)
cue('COUNTER CLACKS up, flight lines zip (around ten thousand)', B5[1]); rec('ding:611113', end5, 0.6, 0.9, 300, 6000); kaching(end5, 0.25); cue('10,000: DING (thousand)', end5)
flight(f05, f15, 0.5); cue('camera flight along the wall', f05); sa5, sb5 = f15 - 0.2, S(6) - 0.25
for j in range(11): stamp(sa5 + (sb5 - sa5) * j / 10, 0.42 + 0.03 * j, j)
cue('PLANE STAMPED INTO EVERY DAY x11 (every single day)', sa5)
# ==== 6 THE MATHS: a night office, the calculator, the red bar through the ceiling
mt6, he6, co6, mi6, do6, ye6 = WT(6, 'maths'), WT(6, "he's"), WT(6, 'costing'), WT(6, 'million'), WT(6, 'dollars'), WT(6, 'year')
office(S(6) - 0.1, S(7) + 0.1, 0.95, 70, 0.0, 0.3); t = S(6) + 0.03; k = 0
while t < mt6 - 0.05: rec('projector:380138' if k % 4 == 3 else 'keyboard:766639', t, 0.42 + 0.06 * (k % 3), 0.09, 150, 4000, r=0.95 + 0.04 * (k % 4)); t += 0.105; k += 1
cue(f'CALCULATOR KEYS x{k} (does the maths)', S(6) + 0.03)
for j in range(3): paper(S(6) + 0.35 + 0.5 * j, 0.22, 0.3, 2)
rec('ding:611113', mt6, 0.4, 0.6, 300, 5500, r=0.9); rec('projector:433600', mt6, 0.4, 0.4, 150, 3800); cue('total: carriage and ding (maths)', mt6); gasp(mt6 + 0.08, 0.16, 0.9)
def bar(t):   # shots_b.js barK, and the moment the bar meets the ceiling
    e = lambda a, b: np.clip((t - a) / (b - a), 0, 1); z = lambda x: x ** 3 * (x * (6 * x - 15) + 10)
    return 0.05 * e(he6 - 0.1, co6) if t < co6 else 0.05 + 0.5 * z(e(co6, mi6 + 0.12)) + 0.45 * e(mi6 + 0.05, do6 + 0.12) ** 1.6
BAR_Y, CEIL = 0.976, 3.0   # airpass1987b.js auditOffice: chart base, ceiling height
bg6 = next((q for q in np.arange(co6, S(7), 1 / 60) if BAR_Y + 0.1 + 3.0 * bar(q) >= CEIL), do6)
tt = _t(bg6 - co6); ff_ = np.array([bar(co6 + q) for q in tt[::480]]); ff_ = np.interp(tt, tt[::480], ff_); ph = 2 * np.pi * np.cumsum(150 + 420 * ff_) / SR
place(fade((np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * (0.35 + 0.65 * ff_), 0.05, 0.02), co6, 0.3); rec('metal:426320', co6 + 0.05, 0.22, bg6 - co6, 200, 2800, r=0.8, fi=0.1); cue('THE RED BAR CLIMBS (costing them)', co6)
rec('crash:343164', bg6, 0.62, 0.9, 60, 3800); rec('crash:669457', bg6, 0.3, 0.5, 80, 3600); place(thump(62, 0.45, 0.12), bg6, 0.55); cue('BAR SMASHES THROUGH THE CEILING (million dollars)', bg6); gasp(mi6 + 0.08, 0.3, 0.95); cue('colleagues gasp', mi6 + 0.08)
for j in range(5): t = bg6 + 0.35 + 0.13 * j; place(wood(480 + 90 * (j % 3)), t, 0.2 - 0.025 * j); rec('impact:708769', t, 0.18 - 0.02 * j, 0.1, 200, 3500, j)
# ==== 7 FOREVER: three people and one word that won't rub out
fr7, so7, ta7, f27, ba7 = WT(7, 'forever'), WT(7, 'so'), WT(7, 'take'), WT(7, 'forever', 2), WT(7, 'back'); st7 = f27 + 0.12
office(S(7) - 0.1, S(8) + 0.1, 0.85, 12, 0, 0.5); paper(S(7) + 0.05, 0.45, 0.4, 2); cue('the contract unfolds', S(7) + 0.05); place(thump(88, 0.4, 0.1), fr7, 0.6); rec('fall:264879', fr7, 0.4, 0.3, 50, 2400); cue('FOREVER lands (forever)', fr7); mutter(fr7 + 0.32, 0.16, 120, 2, 5)
t = so7; k = 0
while t < st7: rec('sheets:724908', t, 0.5, 0.15, 250, 3600, k % 6, 1.1 + 0.05 * (k % 2), fi=0.02); place(squeak(900 + 130 * (k % 2), 0.1, 0.2 if k % 2 else -0.15), t, 0.09); t += np.pi / 17; k += 1
cue(f'ERASER SCRUBS x{k} (how do you take forever)', so7); place(voiced(0.5, (112, 116), 6, 1, ((600, 170), (1000, 220)), 0.02, 0.4, 0.7), ba7 + 0.05, 0.3); cue('he sighs, it will not rub out (back)', ba7 + 0.05)
# ==== 8 THE CATCH: the glass glides down to one word; drawers, papers, red string; the empty seat
on8, ou8, fd8, so8, di8, bo8, be8, se8, fo8, pe8, dn8 = WT(8, 'one'), WT(8, 'out'), WT(8, 'fraud'), WT(8, 'so'), WT(8, 'digs'), WT(8, 'bookings'), WT(8, 'been'), WT(8, 'seat'), WT(8, 'for'), WT(8, 'people'), WT(8, "don't")
office(S(8) - 0.1, be8 + 0.1, 0.95, 25, 0, 0.35); cloth(S(8) + 0.1, 0.25, 0.3); paper(S(8) + 0.3, 0.3, 0.3, 0); whizz(on8 - 0.1, 0.25, 0.7, 0.6); cue('magnifying glass glides down the page (one way out)', on8 - 0.1)
duck(ou8, fd8 - 0.03, 0.25, 0.12); place(thump(66, 0.5, 0.14), fd8, 0.9); rec('fall:264879', fd8, 0.55, 0.35, 45, 2600); rec('bell:437333', fd8, 0.3, 0.8, 300, 4200, r=0.8); cue('THE WORD LIGHTS UP (Fraud)', fd8)
dr8 = so8 - 0.03; rec('metal:451709', dr8 - 0.1, 0.5, 0.45, 100, 3600); place(clang(230, 0.4), dr8 + 0.1, 0.16); place(thump(95, 0.2, 0.05), dr8 + 0.1, 0.45); cue('FILING DRAWER YANKED OPEN (so)', dr8)
for j in range(7): paper(dr8 + 0.1 + 0.16 * j, 0.45 + 0.05 * (j % 2), 0.2, j)
cue('papers fly x7 (digs through)', dr8 + 0.1); p8 = bo8 - 0.08; b8 = be8 - 0.06
for j in range(5): t = p8 + 0.05 + (b8 - 0.55 - p8) * j / 4; place(tick(1500 + 120 * j), t, 0.35); rec('stamp:362624', t, 0.3, 0.1, 200, 4000); place(squeak(500 + 70 * j, 0.1, 0.35), t + 0.03, 0.07)
rec('impact:477413', b8 - 0.4, 0.45, 0.16, 80, 2600); cue('PINS AND RED STRING x5, a jab (bookings)', p8 + 0.05)
cabin(b8 - 0.1, S(9) + 0.1, 1.15, 8); bingbong(b8 + 0.12, 0.15); cue('BING-BONG, back in first class (saving)', b8 + 0.12)
for j in range(2): cloth(se8 - 0.05 + 0.3 * j, 0.45, 0.22, j); place(thump(140, 0.12, 0.03), se8 - 0.05 + 0.3 * j, 0.25)
cue('he pats the empty seat (seat)', se8 - 0.05); rec('click:687108', se8 + 0.55, 0.4, 0.15, 200, 4000); cue('a seatbelt round nobody', se8 + 0.55)
glass(fo8 + 0.05, 0.4, 1); pour(fo8 + 0.02, 0.38, 0.75); cue('champagne for the empty seat (for people)', fo8 + 0.02); place(pop(520, 0.1), pe8 + 0.02, 0.4); flap(pe8 + 0.02, 0.35, 1); cue('name tag "?" pops up (people)', pe8 + 0.02); glass(dn8 + 0.1, 0.35, 2)
# ==== 9 BAG: near-silence, the tag spins, a daft boing, the laugh
fi9, bg9 = WT(9, 'first'), WT(9, 'bag'); t10 = S(10) + 0.22
cabin(S(9) - 0.1, t10 + 0.15, 1.05, 17, 0.6); rec('rope:391946', S(9) + 0.15, 0.3, 0.6, 150, 2600, fi=0.05); cue('leather creaks in the seat', S(9) + 0.15); glass(WT(9, "passenger's") + 0.1, 0.35); duck(fi9 + 0.1, bg9 - 0.05, 0.4, 0.2)
whizz(bg9 - 0.28, 0.45, 0.3, 1.1); paper(bg9 - 0.2, 0.3, 0.18, 1); place(pop(330, 0.16), bg9, 0.4); rec('cartoon:277291', bg9 + 0.02, 0.4, 0.55, 80, 3000); glint(bg9 + 0.04, 0.4, 2); cue('THE TAG SPINS: MR BAG (Bag)', bg9); laugh(bg9 + 0.2, 0.32, 0.85); cue('cabin laughs', bg9 + 0.2)
# ==== 10 2008: through the glass into the terminal; the envelope; the clerk; SNIP
an10, ha10, le10, so10, tk10, ca10 = WT(10, 'and'), WT(10, 'hand'), WT(10, 'letter'), WT(10, 'sorry'), WT(10, "ticket's"), WT(10, 'cancelled'); cut10 = ca10 + 0.1
beds('plane:420560', t10 - 0.1, t10 + 0.6, 0.06, 50, 1300, 6, 0.1, 0.35); airport(t10 - 0.05, S(11) + 0.1, 1.1, 28); flight(t10 + 0.25, t10 + 0.8, 0.5); cue('camera flight through the glass (one day)', t10 + 0.25); steps(t10 + 0.75, an10 - 0.2, 0.5, 0.26); cue('he walks up to the desk', t10 + 0.75)
paper(ha10 - 0.08, 0.5, 0.25, 1); cue('the envelope (hand)', ha10 - 0.08); paper(ha10 + 0.24, 0.6, 0.3, 0); paper(le10 - 0.05, 0.5, 0.25, 2); cue('letter pulled out (letter)', le10 - 0.05); duck(le10 + 0.15, S(11) - 0.1, 0.55, 0.2)
place(thump(80, 0.35, 0.09), le10 + 0.22, 0.5); cue('his face falls', le10 + 0.22); snip(cut10, 0.9); cue('SNIP, the golden ticket cut in two (cancelled)', cut10); flap(cut10 + 0.3, 0.45, 0); place(clink(1250, 0.4), cut10 + 0.32, 0.25); cue('half of it drops', cut10 + 0.3)
# ==== 11 THROWN OUT OF THE BUFFET
bf11, tr11, ou11, ea11 = WT(11, 'buffet'), WT(11, 'throwing'), WT(11, 'out'), WT(11, 'eating')
diner(S(11) - 0.1, tr11 + 0.1, 1.35, 30, 7, 1.6); n = 4
for j in range(n): t = S(11) + 0.1 + 0.27 * j; place(clink(1350 + 140 * j, 0.3), t, 0.28); rec('impact:708769', t, 0.16, 0.1, 300, 4000, j, 1.3)
cue('PLATE TOWER RATTLES (all you can eat)', S(11) + 0.1); place(pop(260, 0.14), bf11 - 0.3, 0.4); rec('impact:477413', bf11 - 0.28, 0.35, 0.15, 80, 2200, 1); cue('drumstick on top', bf11 - 0.3); laugh(bf11, 0.22, 0.6, 1.05); cue('he laughs (buffet)', bf11)
diner(tr11 - 0.1, S(12) + 0.1, 0.7, 48, 9, 0.8); beds('street:608157', tr11 - 0.1, S(12) + 0.1, 0.03, 80, 1500, 40); beds('birds:377152', tr11 - 0.1, S(12) + 0.1, 0.014, 400, 4000, 20)
door(tr11 - 0.02, 0.95); cue('DOOR BURSTS OPEN (throwing)', tr11 - 0.02); steps(tr11 + 0.1, S(12) - 0.1, 0.6, 0.24); steps(tr11 + 0.22, S(12) - 0.1, 0.45, 0.24, 2, 0.88); cue('marched out, two pairs of feet', tr11 + 0.1); mutter(ou11 - 0.1, 0.42, 105, 5, 9, 0.15); cue('manager grumbles (out)', ou11 - 0.1)
for j in range(3): t = tr11 + 0.35 + 0.45 * j; place(clink(1450 + 170 * j, 0.25), t, 0.2)
crunch(ea11 + 0.05, 0.65, 2, 0.28); crunch(ea11 + 0.5, 0.5, 4, 0.26); cue('STILL EATING: crunch x2 (eating all you can)', ea11 + 0.05)
# ==== 12 COURT: 21 years of bookings unrolled; the lawyer squirms; the gavel; a door closes on it
kn12, yr12, an12, mn12, h212, ct12, a212, pr12 = WT(12, 'known'), WT(12, 'years'), WT(12, 'and'), WT(12, 'minded'), WT(12, 'he', 2), WT(12, 'court'), WT(12, 'and', 2), WT(12, 'private')
court(S(12) - 0.1, a212 + 0.1, 1.15, 6); paper(S(12) + 0.1, 0.35, 0.3, 0)
for j in range(4): paper(kn12 - 0.25 + 0.17 * j, 0.5, 0.26, (2, 0, 1, 2)[j])
whizz(kn12 - 0.25, 0.35, 0.7, 0.6); place(wood(260), yr12 + 0.12, 0.45); rec('impact:799644', yr12 + 0.12, 0.35, 0.2, 70, 2400, 2); cue('SCROLL OF BOOKINGS UNROLLS, hits the floor (known for years)', kn12 - 0.25)
shape('crowd:811103', an12, h212, [(an12, 0), (an12 + 0.3, 0.05), (h212, 0)], 130, 1600, 8, 0.8); mutter(an12 + 0.15, 0.2, 135, 3, 4); cloth(mn12 - 0.2, 0.3, 0.35, 1); cue('the lawyer squirms, a stir in the room (never minded)', an12)
mutter(h212 + 0.05, 0.34, 140, 4, 11, 0.15); mutter(h212 + 0.18, 0.3, 108, 4, 14, 0.16); cue('both argue at once (He takes them)', h212 + 0.05); gv = ct12 + 0.05
rec('impact:708769', gv, 0.7, 0.3, 80, 4000, 0, 0.85); place(wood(300), gv, 0.75); place(thump(92, 0.3, 0.07), gv, 0.7); cue('GAVEL (court)', gv); place(wood(300), gv + 0.17, 0.25)
office(a212 - 0.1, S(13) + 0.1, 0.8, 33, 0, 0.3); cl = pr12 + 0.12; steps(a212, cl - 0.35, 0.55, 0.24); steps(a212 + 0.11, cl - 0.35, 0.4, 0.24, 3, 0.9); cue('both walk in (settle it)', a212); rec('metal:81268', cl - 0.42, 0.22, 0.4, 250, 3000, fi=0.05)
door(cl, 1.0); rec('click:534104', cl + 0.09, 0.4, 0.12, 200, 3800); cue('DOORS SHUT: PRIVATE (private)', cl)
# ==== 13 THE OTHERS: one golden ticket after another; the airliner sweeps past
nl13, bt13, tk13, a13 = WT(13, 'only'), WT(13, 'bought'), WT(13, 'ticket'), WT(13, 'and')
cabin(S(13) - 0.1, a13 + 0.1, 1.2, 28); bingbong(S(13) + 0.05, 0.15)
for j, t in enumerate((nl13 - 0.15, nl13 + 0.2, bt13 - 0.12, bt13 + 0.18, tk13 - 0.05)): whizz(t - 0.2, 0.3, 0.28, 1.1, nth=j % 3); glint(t + 0.02, 0.6 + 0.07 * j, j); cloth(t - 0.05, 0.18, 0.2, j)
cue('GOLDEN TICKETS UP, GLINT x5 (only one who bought)', nl13 - 0.15); cheer(tk13 + 0.05, 0.22, 1.1); cue('they cheer (ticket)', tk13 + 0.05)
beds('wind:844604', a13 - 0.1, S(14) + 0.1, 0.02, 100, 1300, 20); jet(a13 - 0.2, S(14) + 0.25, 0.85, 0.45, 5); cue('AIRLINER SWEEPS PAST (the others still work)', a13 - 0.05); glint(WT(13, 'still') + 0.05, 0.4, 1); glint(WT(13, 'today') + 0.05, 0.5, 3)
# ==== 14 CTA: he offers YOU the ticket, spins the globe
bo14, an14, wh14, yo14, fi14 = WT(14, 'bought'), WT(14, 'and'), WT(14, 'where'), WT(14, 'you', 2), WT(14, 'first')
airport(S(14) - 0.1, D_ + 0.2, 1.15, 44, fo=0.1); bingbong(S(14) + 0.02, 0.17); cue('terminal BING-BONG', S(14) + 0.02); cloth(S(14) + 0.15, 0.3, 0.3); whizz(bo14 - 0.35, 0.3, 0.3); glint(bo14, 0.9, 1); cue('GLINT, the ticket offered to you (bought)', bo14)
rec('impact:799644', an14 + 0.02, 0.35, 0.18, 80, 2400, 3); spin(wh14, 1.0, 18, 1.15, 16); cue('he spins the globe (where)', wh14); place(pop(470, 0.1), fi14 + 0.08, 0.3); cue('finger hovers (first)', fi14 + 0.08)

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
def limit(vo, sfx):   # zero-latency limiter: holds what would pass about -1.8 dBTP once the mix is at audio.sh's -14 LUFS (so loudnorm is one linear gain)
    W = int(0.004 * SR)
    for _ in range(2):
        mix = vo + sfx; thr = 10 ** ((lufs(mix) + 14.0 - 1.8) / 20); p = tpk(mix); p = np.lib.stride_tricks.sliding_window_view(np.pad(p, W, mode='edge'), 2 * W + 1).max(1)[:N]
        gl = np.minimum(1, thr / (p + 1e-9)); gl = np.minimum(gl, box(gl, W)); vo, sfx = vo * gl, sfx * gl
    return vo, sfx
def qa(m):   # tools/qa.py's balance: fit voice.wav into the mix; whatever is left (limiter and de-esser changes too) counts as effects
    g_ = np.dot(clean, m) / np.dot(clean, clean); return lufs(g_ * clean) - lufs(m - g_ * clean)
for _ in range(3): voice = level(voice, limit(voice * out, 0 * voice)[0])   # the limiter takes more off a peaky voice: match again on what is heard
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
