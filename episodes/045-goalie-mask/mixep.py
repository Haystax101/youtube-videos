"""Voice + recorded CC0 sound design for the 1959 goalie mask Short (045). NO MUSIC AT ALL (george, 28 Dec): place ambience
and sound effects only, so there is no score.py, no stings, no organ, no soundfont.
Recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx). A cue names its recording by freesound
id ('635110' = a real crowd gasp); if that file is missing the folder's longest file stands in, and an empty folder skips
the cue (listed at the end). Every cue is keyed to a narration word (WT), so a new timeline.json only needs a re-run.
Two buses: BED (place ambience) and HIT (effects, each slice peak-normalised so its gain is its peak). Both go through one
gain, solved here so the voice sits TARGET LU over the effects, then a soft limit and a zero-latency peak limiter.
29 Dec: the crowd beds were swapped for clean recordings (see NOT TO REUSE in prototypes/ricks-look/README.md); the uploaded v3 has the old ones.
No synthesised noise: built sounds are struck tonal modes, gliding sines and voiced vowels only. Recorded beds stay under
3.5 kHz and hits under about 5 kHz, out of the hiss band.
Signature sounds: the SLAPSHOT (wood crack + puck), the MASK KNOCK (stiff hollow fibreglass) and the crowd's gasp / groan."""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sfxlib import Sfx
SR = 48000; TARGET = 9.3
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
N = max(len(voice), int((D_ + 0.5) * SR)); voice = np.pad(voice, (0, N - len(voice)))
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
    if ref in ('murmur', 'fans') and F('tavern:651364' if ref == 'murmur' else 'crowd:264377') is None: return
    if ref == 'murmur':   # the packed rink's chatter: three muffled, slowed layers of one recording, so no word can be made out
        q = 'tavern:651364'; st = start % max(1, len(F(q)) / SR - (b - a) - 1); hi = min(hi, 1100); x = cut(q, st, b - a, 0.74)
        for w, off, rr in ((0.9, 21, 0.66), (0.8, 37, 0.8)): x = x + w * cut(q, (st + off) % 40, b - a, rr)[:len(x)]
    elif ref == 'fans': q = 'crowd:264377'; x = cut(q, start % max(1, len(F(q)) / SR - (b - a) - 1), b - a, 0.82)   # cheering, slowed to sound bigger
    else: x = cut(ref, start, b - a, r)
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
def pea(dur=0.55):   # a referee's pea whistle: two close high tones, trilled by the pea
    t = _t(dur); tr = np.sin(2 * np.pi * 34 * t); y = sum(a * np.sin(2 * np.pi * np.cumsum(f * (1 + 0.012 * tr)) / SR) for f, a in ((2750, 1), (2905, 0.7), (5500, 0.12)))
    return pkn(y * (0.65 + 0.35 * tr) * np.clip(t / 0.02, 0, 1) * np.clip((dur - t) / 0.05, 0, 1))
def crackle(dur, n, lo, hi, seed, out=False):   # dry crackle pings; out=True ripples outwards (dense then sparse, over a widening random pitch range: never a glide)
    rng = np.random.default_rng(seed); y = np.zeros(int((dur + 0.05) * SR))
    for j in range(n):
        u = (j / n) ** 1.3 if out else rng.uniform(0, 1); f = lo + (hi - lo) * rng.uniform(0.35 * (1 - u), 0.5 + 0.5 * u if out else 1); p = modal([f, f * 1.6], [0.006, 0.003], [1, 0.5], 0.03)
        s = int(u * dur * SR); y[s:s + len(p)] += p[:len(y) - s] * rng.uniform(0.5, 1) * (1 - 0.6 * u if out else 1)
    return pkn(y)
# ---- hockey
def slap(at, g, seed=0):   # the SLAPSHOT: stick crack on the ice and puck: ash-wood modes, a body thump, a recorded board hit
    f = 1 + 0.05 * (seed % 3 - 1); place(wood(560 * f), at, 0.6 * g); place(thump(105 * f, 0.25, 0.06), at, 0.7 * g)
    rec('impact:708769', at, 0.7 * g, 0.22, 120, 5000, seed % 4); rec('crash:669457', at, 0.3 * g, 0.16, 300, 5000)
def tap(at, g, seed=0): place(wood(620 + 45 * (seed % 4)), at, 0.5 * g); rec('impact:708769', at, 0.5 * g, 0.12, 200, 4500, 3 + seed % 5, 1.25)
def post(at, g): place(clang(690, 0.7), at, 0.4 * g); place(clink(2050, 0.6), at, 0.25 * g); tap(at, 0.7 * g, 1)
def bonk(at, g, f=430.0): place(modal([f, f * 1.52, f * 2.7], [0.07, 0.04, 0.015], [1, 0.5, 0.3], 0.3), at, 0.6 * g); place(thump(130, 0.2, 0.05), at, 0.6 * g); rec('impact:477413', at, 0.4 * g, 0.18, 100, 3500)
def whizz(at, g, dur=0.4, r=1.0, ref='whoosh:614170', nth=0):   # a puck, a hand or a turn cutting the air (peak near at + dur/2)
    x = F(ref)
    if x is None: return
    w = int(dur * r * SR); c = peakat(x, nth) + w // 4; s = max(0, c - w // 2); y = rate(x[s:s + w], r); y = pkn(band(y, 150, 4200)); place(y * np.sin(np.pi * np.arange(len(y)) / len(y)) ** 0.8, at, g)
def carve(at, g, seed=0, dur=0.28):   # one skate stroke: a blade slid slowly, band-limited (recorded steel)
    refs = (('sword:844257', 0.12), ('sword:162560', 1.9), ('sword:581594', 0.4), ('sword:162560', 6.0)); ref, st = refs[seed % 4]
    rec(ref, at, g, dur, 500, 4600, r=0.62 + 0.06 * (seed % 3), start=st, fi=0.06, fo=dur * 0.5)
def skates(a, b, g, per=0.42, seed=0):
    t = a; j = seed
    while t < b - 0.1: carve(t, g * (0.75 + 0.25 * (j % 2)), j); t += per * (1 + 0.12 * ((j * 7) % 3 - 1)); j += 1
def arena(a, b, g=1.0, start=0.0, seed=0, play=True, fi=0.35, fo=0.35):   # the 1959 rink: crowd murmur, calls, skates, sticks, pucks on boards
    beds('murmur', a, b, 0.055 * g, 120, 3000, start, fi, fo); beds('fans', a, b, 0.05 * g, 120, 3200, start * 0.3 + 1, fi, fo)
    beds('ice:843138', a, b, 0.012 * g, 200, 3500, start, fi, fo)
    if play:
        skates(a + 0.15, b - 0.2, 0.1 * g, 0.55, seed); rng = np.random.default_rng(seed + 5); t = a + 0.5
        while t < b - 0.3: tap(t, 0.13 * g, int(t * 9)); t += rng.uniform(0.7, 1.3)
def gasp(at, g, r=1.0): rec('scream:635110', at, g, 1.25 / r, 100, 3500, r=r, start=0.0, fi=0.02)
def groan(at, g, k=0, dur=1.1):   # a crowd's "ohhh": the recorded gasp slowed, over falling voices; each k lower
    r = (0.86, 0.76, 0.66)[k]; rec('scream:635110', at, 0.8 * g, dur, 90, 3000, r=r, start=0.0, fi=0.06)
    place(voiced(max(0.3, dur - 0.1), (150 * r, 250 * r), 40 + k, 8, glide=0.03, fall=0.32), at + 0.03, 0.35 * g)
def cheer(at, g, dur=1.8, ref='cheer:480755', start=0.4): rec(ref, at, g, dur, 150, 3500, start=start, fi=0.12, fo=dur * 0.5)
def maskknock(at, g, f=880.0): place(modal([f, f * 1.47, f * 2.35, f * 3.6], [0.035, 0.022, 0.012, 0.006], [1, 0.65, 0.4, 0.2], 0.2), at, 0.55 * g); rec('impact:799644', at, 0.25 * g, 0.1, 200, 3500, r=1.6)
def crunch(at, g, k=0):   # a comic crunch-pop: recorded bone / nut crunch, then a cartoon pop
    rec(('bones:147993', 'bones:732981', 'bones:621977')[k % 3], at, 0.8 * g, 0.24, 200, 5000, r=0.85); place(thump(120, 0.15, 0.04), at, 0.5 * g); place(pop(520 + 90 * k), at + 0.13, 0.4 * g)
def snip(at, g, k=0):   # scissors: two blade ticks and a short steel slide
    place(tick(2500 + 160 * (k % 3)), at, 0.4 * g); place(tick(3300), at + 0.045, 0.45 * g); rec('sword:707339', at, 0.3 * g, 0.07, 800, 5000, start=0.08)
def thread(at, g, dur=0.24): rec('sheets:435293', at, g, dur, 300, 4200, r=1.5, nth=2, fi=0.03); place(squeak(700, dur * 0.8, 0.9), at, 0.06 * g)   # thread pulled through
def cloth(at, g, dur=0.4, k=0): rec('sheets:435293', at, g, dur, 150, 4000, k)
def room(a, b, g=1.0, start=0.0, crowd=1.0, fi=0.3, fo=0.3):   # the dressing room: hum, an old clock, the rink's crowd through the wall
    beds('hum:432712', a, b, 0.045 * g, 90, 1500, start, fi, fo); beds('clock:42139', a, b, 0.045 * g, 150, 3500, start, fi, fo)
    if crowd: beds('murmur', a, b, 0.045 * g * crowd, 120, 800, start + 20, fi, fo)
def cricket(at, g, n=3):   # one lonely cricket
    for k in range(n):
        for p in range(4): t = _t(0.02); place(np.sin(2 * np.pi * 4100 * t) * np.sin(np.pi * t / 0.02), at + k * 0.42 + p * 0.034, g)
def step(at, g, k=0, r=1.0, dur=0.32): rec('footsteps_forest:452064', at, g, dur, 90, 4500, nth=k, r=r)   # snowshoes on deep snow

# Event times follow the picture (shots.js).
# ==== 0 HOOK: pucks into a bare face
arena(0, S(1) + 0.05, 1.0, 5, 0, play=False, fi=0.01, fo=0.12)
place(thump(75, 0.4, 0.12), 0.0, 0.9); rec('impact:477413', 0.0, 0.8, 0.22, 100, 5000); bonk(0.0, 0.8, 330); cue('puck in the face (first frame)', 0.0); gasp(0.12, 0.4)
for k, (t, n, f) in enumerate(((WT(0, 'job'), 'job', 470), (WT(0, 'hit'), 'hit', 400), (WT(0, 'face'), 'face', 340))):
    slap(t - 0.28, 0.45, k); whizz(t - 0.22, 0.35, 0.24, 1.4); bonk(t, 0.85 + 0.08 * k, f); crunch(t, 0.35, k); cue(f'puck in the face ({n})', t)
groan(WT(0, 'face') + 0.08, 0.45, 0, 0.8)
# ==== 1 THE BOSS whips the mask off him
w1, m1 = WT(1, "wouldn't"), WT(1, 'mask'); room(S(1) - 0.08, S(2) + 0.1, 1.2, 12, fi=0.08)
for j in range(2): rec('footsteps_hard:813622', S(1) + j * 0.24, 0.5, 0.28, 80, 3000, j)
whizz(w1 - 0.12, 0.7, 0.34, 1.2, 'whoosh:794818'); cloth(w1, 0.45, 0.25, 1); place(pop(500, 0.1), w1 + 0.02, 0.45); cue('mask whipped away', w1); maskknock(m1, 0.65, 780); maskknock(m1 + 0.17, 0.45, 780); cue('boss raps the mask (mask)', m1)
# ==== 2 THE NIGHT: skates, a hush, the smack, the fall; then an empty net
h2, f2, a2, n2, g2 = WT(2, 'face'), WT(2, 'face') + 0.6, WT(2, 'and') - 0.06, WT(2, 'no'), WT(2, 'goalie')
arena(S(2) - 0.08, h2 - 0.62, 1.2, 60, 9, play=False, fi=0.08, fo=0.25); skates(S(2) + 0.1, h2 - 0.8, 0.26, 0.32, 1); beds('wind:844604', h2 - 0.75, h2, 0.007, 100, 1200, 4, 0.1, 0.03)
slap(h2 - 0.7, 1.3, 1); cue('HUGE SLAPSHOT', h2 - 0.7); whizz(h2 - 0.6, 0.55, 0.58, 1.0)
place(thump(75, 0.45, 0.13), h2, 1.0); rec('impact:162370', h2, 0.9, 0.35, 40, 4000); rec('impact:477413', h2, 0.8, 0.22, 100, 5000); place(wood(300), h2, 0.4); cue('SMACK (face)', h2)
gasp(h2 + 0.14, 0.75); rec('fall:417994', f2, 0.85, 0.5, 40, 3000); tap(f2 + 0.13, 0.45, 2); tap(f2 + 0.26, 0.25, 4); cue('goalie falls, stick clatters', f2)
beds('murmur', h2 + 0.1, S(3) + 0.05, 0.05, 120, 2600, 70, 0.3, 0.2); whizz(n2 - 0.15, 0.3, 0.4); post(g2, 0.55); cricket(g2 + 0.2, 0.12, 1); cue('lonely post, empty net (goalie)', g2)
# ==== 3 NO MASK, NO GAME (he says it himself)
n3, m3, g3 = WT(3, 'no'), WT(3, 'mask'), WT(3, 'game'); room(S(3) - 0.08, S(4) + 0.1, 1.2, 50, fi=0.08)
rec('footsteps_hard:813622', WT(3, 'told'), 0.45, 0.3, 80, 3000, 2); maskknock(n3 - 0.05, 0.6); cue('mask held up (No)', n3); rec('fall:667391', g3 + 0.1, 0.6, 0.35, 40, 3500); place(thump(85, 0.3, 0.08), g3 + 0.1, 0.7); place(wood(330), g3 + 0.1, 0.4); cue('foot stamp (game)', g3)
# ==== 4 FOUR HITS (nose, twice, both cheekbones) then the stitches pop in
no2, tw2, ck2, sa2, sb2 = WT(4, 'nose'), WT(4, 'twice'), WT(4, 'cheekbones'), WT(4, 'hundred') - 0.25, WT(4, 'stitches') + 0.25
arena(S(4) - 0.05, S(5) + 0.05, 1.05, 50, 6, play=False); whizz(S(4) - 0.1, 0.25, 0.4); post(WT(4, 'plante'), 0.6); cue('stick on the post (Plante)', WT(4, 'plante'))
for k, (t, n) in enumerate(((no2, 'nose'), (tw2, 'twice'), (ck2 - 0.1, 'cheekbone 1'), (ck2 + 0.25, 'cheekbone 2'))): whizz(t - 0.24, 0.3, 0.24, 1.5); crunch(t, 0.85 + 0.03 * k, k); cue(f'crunch-pop ({n})', t)
thread(sa2 - 0.12, 0.35)
for k in range(13): t = sa2 + (sb2 - sa2) * (k + 1) / 13; snip(t, 0.85 + 0.02 * k, k)
cue('13 fast sewing snips', sa2 + (sb2 - sa2) / 13)
# ==== 5 COWARDS: team mates laugh; the boss waves a hand past the eye holes
y5, b5, v5, w5 = WT(5, 'cowards'), WT(5, 'and') - 0.06, WT(5, "it'll"), WT(5, 'view')
arena(S(5) - 0.05, b5 + 0.05, 0.9, 15, 0, play=False, fo=0.15); rec('tavern:467963', y5 + 0.3, 0.5, b5 - y5 - 0.25, 180, 3500, start=0.8, fi=0.06, fo=0.15); cue('team mates laugh', y5 + 0.3)
place(squeak(820, 0.2, -0.3), y5 + 0.1, 0.13); maskknock(y5 + 0.35, 0.25); room(b5, S(6) + 0.05, 1.15, 20, fi=0.08)
for j in range(2): rec('footsteps_hard:813622', b5 + 0.1 + j * 0.3, 0.42, 0.28, 80, 3000, j)
for j, t in enumerate((v5, (v5 + w5) / 2, w5)): whizz(t - 0.1, 0.55, 0.3, 1.0 + 0.15 * (j % 2), 'whoosh:794818', (0, 2, 1)[j]); cue(f'hand wave {j + 1}', t)
# ==== 6 HE GIVES IN: a restless crowd, a slap of defeat, the rink gate, surprise
g6, f6, p6, sk6, wm6 = WT(6, 'so') - 0.06, WT(6, 'fine'), WT(6, 'and') - 0.08, WT(6, 'skated'), WT(6, 'mask')
arena(S(6) - 0.05, g6 + 0.05, 1.3, 35, 4, play=False, fi=0.08, fo=0.1); t = S(6) + 0.1; k = 0
while t < g6 - 0.1: tap(t, 0.35, k); rec('stamp:339012', t, 0.4, 0.14, 80, 2500, k); t += 0.3; k += 1
cue('crowd stamps, waiting', S(6) + 0.1); room(g6, p6 + 0.05, 1.15, 60, fi=0.08); cloth(WT(6, 'gave'), 0.35, 0.4, 1)
rec('impact:799644', f6 - 0.04, 0.6, 0.3, 80, 2500); place(thump(95, 0.25), f6 - 0.04, 0.6); cue('coach gives in (Fine!)', f6)
rec('crash:520720', p6, 0.5, 0.3, 80, 4000); place(thump(80, 0.35), p6, 0.65); rec('metal:508281', p6 + 0.04, 0.22, 0.3, 200, 3800); cue('rink gate bursts open', p6)
arena(p6, S(7) + 0.05, 1.05, 10, 2, play=False, fi=0.08, fo=0.2); skates(sk6 - 0.1, wm6 + 0.2, 0.32, 0.3, 2); gasp(wm6 - 0.1, 0.5, 1.05); cue('crowd surprise (mask)', wm6)
# ==== 7 MYSTERY: low hum, the mask turning edge-on, a fingernail on it, the puck
th9, ma9, fr9, pu9 = WT(7, 'thin'), WT(7, 'stop'), WT(7, 'frozen') - 0.1, WT(7, 'puck'); room(S(7) - 0.05, S(8) + 0.1, 0.6, 8, 0); beds('hum:131143', S(7) - 0.15, S(8) + 0.1, 0.075, 90, 1200, 2)
for j in range(3): whizz(S(7) + 0.15 + j * 0.42, 0.22, 0.45, 0.8)
cue('mask turns edge-on', S(7) + 0.15); maskknock(th9 + 0.02, 0.6); maskknock(ma9, 0.75); cue('mask tapped twice (thin mask)', th9)
place(thump(120, 0.15, 0.04), fr9, 0.4); place(wood(260), fr9, 0.4); cue('puck in his palm (frozen)', fr9)
for j in range(3): whizz(fr9 + 0.12 + j * 0.24, 0.2, 0.26, 1.1)
cue('puck spins', fr9 + 0.12)
# ==== 8 DEMONSTRATION: one spot, then the spread
ys, ti10, h1, bt10, st10, h2, wh10 = WT(8, 'see'), WT(8, 'tiny'), WT(8, 'hits') + 0.05, WT(8, 'but') - 0.05, WT(8, 'stiff'), WT(8, 'spreads'), WT(8, 'whole')
arena(S(8) - 0.1, S(9) + 0.1, 0.5, 45, 0, play=False); beds('hum:131143', S(8) - 0.1, S(9) + 0.1, 0.05, 90, 1400, 6)
whizz(h1 - 0.75, 0.3, 0.75, 0.6); cue('slow-motion puck flies in', h1 - 0.75); place(thump(72, 0.35, 0.08), h1, 0.9); rec('fall:264879', h1, 0.7, 0.3, 40, 1500); cue('dull thud on bare skin (hits)', h1)
for j in range(3): place(thump(95, 0.16, 0.04), h1 + 0.55 * (j + 1), 0.45 - 0.08 * j)
place(tick(1700), ti10, 0.35); cue('ache pulses at one tiny spot', h1 + 0.55)
cloth(bt10 + 0.1, 0.4, 0.35); maskknock(bt10 + 0.55, 0.55); cue('mask goes on', bt10 + 0.55)
for j in range(3): maskknock(st10 + 0.35 * j, 0.7, 960)
cue('three stiff knocks (stiff)', st10); whizz(h2 - 0.6, 0.4, 0.6, 0.7)
place(wood(980), h2, 0.6); maskknock(h2, 0.85, 1050); rec('impact:708769', h2, 0.5, 0.14, 300, 5000, 1); cue('hard clack (spreads)', h2)
place(crackle(max(0.9, wh10 - h2 + 0.4), 70, 900, 3800, 4, True), h2 + 0.03, 0.45); rec('ice:665084', h2 + 0.06, 0.4, 1.3, 400, 4800, start=0.4, fo=0.7); cue('crackle ripples across the face', h2 + 0.03)
# ==== 9 SNOW: snowshoes padding across; a boot sinks
sk11 = WT(9, 'sink'); a11 = S(9) - 0.05; e11 = a11 + 0.75 * (S(10) - a11)
beds('wind:844604', S(9) - 0.15, S(10) + 0.05, 0.06, 150, 2200, 10, 0.25); beds('wind:433879', S(9) - 0.15, S(10) + 0.05, 0.03, 200, 2000, 30, 0.25)
t = np.ceil(a11 * 7 / np.pi) * np.pi / 7; k = 0; t0 = t
while t < e11: step(t, 0.55, k % 6, 1.15); t += np.pi / 7; k += 1
cue(f'{k} snowshoe steps', t0)
for d, k, r, g in ((0, 0, 0.62, 0.9), (0.16, 2, 0.55, 0.6)): step(sk11 + d, g, k, r, 0.5)
place(thump(68, 0.35, 0.1), sk11 + 0.05, 0.5); rec('bones:655708', sk11 + 0.02, 0.35, 0.4, 150, 2800, r=0.6); cue('boot sinks deep (sink)', sk11)
# ==== 10 MONTREAL WIN: roar, then the counter
wi, n0, n1 = WT(10, 'won'), WT(10, 'lose') - 0.3, WT(10, 'games') + 0.05
arena(S(10) - 0.05, S(11) + 0.05, 1.05, 10, 2, play=False, fi=0.08, fo=0.4); cheer(wi - 0.12, 0.6, 2.0); cheer(wi, 0.3, 1.8, 'cheer:678541', 6.0); cue('ROAR (won)', wi - 0.12)
rec('bell:353233', wi + 0.05, 0.25, 0.6, 300, 4500, start=0.12); cue('goal bell', wi + 0.05)
for j in range(11): t = n0 + (n1 - n0) * j / 10; place(tick((1750, 1600)[j % 2]), t, 0.4); place(wood(700), t, 0.35)
cue('counter ticks 1-11', n0); post(n1, 0.5); cue('counter lands on 11', n1)
# ==== 11 1960: talked out of it; three goals, each lower
ta12, wt12 = WT(11, 'tried'), WT(11, 'without') - 0.1; G3 = (WT(11, 'they'), WT(11, 'lost'), WT(11, 'three'))
arena(S(11) - 0.1, S(12) + 0.05, 0.9, 40, 7, play=False, fo=0.6); skates(S(11) + 0.2, wt12, 0.13, 0.5, 3)
rec('tavern:455732', ta12, 0.4, 0.9, 150, 2000, r=0.85, start=6, fi=0.1, fo=0.3); cue('coach murmurs', ta12); cloth(wt12, 0.35, 0.3, 1); maskknock(wt12 + 0.25, 0.5, 800); cue('mask taken off him (without)', wt12)
for k, (t, n) in enumerate(zip(G3, ('They', 'lost', 'three nothing'))):
    slap(t - 0.24, 0.35, k); place(thump(92 - 14 * k, 0.35, 0.09), t, 0.8); rec('impact:568816', t, 0.4, 0.3, 60, 2200, k, 1 - 0.12 * k)
    groan(t + 0.08, 0.38 + 0.06 * k, k, (G3[k + 1] - t + 0.12) if k < 2 else 1.1); cue(f'goal {k + 1} thud, groan ({n})', t)
# ==== 12 MASK BACK ON; today: a row of masked goalies, one bare face
ba13, on13, td13, cr13, wo13 = WT(12, 'back') + 0.08, WT(12, 'on'), WT(12, 'and') - 0.06, WT(12, 'crazy'), WT(12, 'without')
arena(S(12) - 0.1, td13 + 0.1, 0.95, 14, 0, play=False); cloth(ba13 - 0.3, 0.4, 0.3); maskknock(ba13, 0.65)
for j, t in enumerate((ba13 + 0.1, ba13 + 0.28, ba13 + 0.5)): place(tick(2100 + 200 * j), t, 0.5); place(clink(2600, 0.2), t + 0.01, 0.2); rec('stamp:339012', t, 0.5, 0.12, 400, 5000, j)
cue('mask on, three buckle clicks (back on)', ba13); whizz(td13 - 0.1, 0.35, 0.4)
arena(td13 - 0.05, cr13 + 0.35, 1.45, 75, 5, play=False, fi=0.15, fo=0.4); arena(cr13 + 0.1, S(13) + 0.05, 0.85, 20, 5, play=False)
t = td13 + 0.15; k = 0
while t < cr13 - 0.15: tap(t, 0.5, k); tap(t + 0.02, 0.35, k + 1); t += 0.27; k += 1
cue('row of sticks tapping', td13 + 0.15); whizz(cr13 - 0.05, 0.6, 0.36, 1.05, 'whoosh:794818', 1); whizz(cr13 + 0.08, 0.4, 0.34, 0.9, 'whoosh:794818', 2); cue('heads turn (crazy one)', cr13)
for d, f, g in ((0, 125, 0.4), (0.21, 108, 0.32)): place(voiced(0.16, (f, f + 3), 8, 1, ((560, 160), (1350, 260)), 0.05, 0.35, 0.3), wo13 + d, g); place(thump(150, 0.08, 0.02), wo13 + d, 0.15)
cue('awkward cough', wo13)
# ==== 13 CTA: the mask held out to you
gb14, ma14 = WT(13, 'gone'), WT(13, 'mask'); room(S(13) - 0.05, D_ + 0.2, 1.3, 25, 1.2); rec('footsteps_hard:813622', S(13) + 0.05, 0.4, 0.3, 80, 3000, 1); cue('step towards you', S(13) + 0.05)
cloth(gb14, 0.4, 0.35, 2); cue('mask held out', gb14); maskknock(ma14 + 0.02, 0.65); maskknock(ma14 + 0.17, 0.45); cue('knock on the mask (last)', ma14 + 0.02)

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
    vo, sfx = limit(voice * out, 0.26 * np.tanh(raw * G / 0.26) * out); d = lufs(vo) - lufs(sfx)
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
