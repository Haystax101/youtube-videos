"""Voice + recorded CC0 sound design for the 1979 metal bat Short (063). NO MUSIC: place ambience and effects only.
Recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx), named folder:freesound-id. No stand-ins: a missing
id is skipped and listed at the end, so a wrong sound can never slip in. Every cue is keyed to a narration word (WT) with the same
offsets as shots_a.js / shots_b.js, so a new voice.wav + timeline.json only needs a re-run.
BED (places) and HIT (effects) share one gain, solved so the voice sits TARGET LU over them; soft limit, then a zero-latency limiter.
Signature: the METAL BAT. CLANG = a struck steel fire pit + a ship's bell slowed to bat pitch + two steel spatulas + a slammed bus door,
with the stadium's echo; PING = the same metal, smaller. The wooden bat = recorded boards knocking (KNOCK)."""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sfxlib import Sfx
SR = 48000; TARGET = 8.8
here = sys.argv[1]; lib = Sfx(SR, seed=63, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
def spans():   # each character's line: [speaker, start, end, beat]
    L = []
    for i, b in enumerate(B):
        for w in b['words']:
            sp = w.get('speaker') or 'narrator'
            if sp == 'narrator': continue
            if L and L[-1][0] == sp and L[-1][3] == i: L[-1][2] = w['e']
            else: L.append([sp, w['s'], w['e'], i])
    return L
LINES = spans()
def level(v):   # every character's line to the narrator's loudness, short ramps in the gaps
    nar = lufs(np.concatenate([v[int(w['s'] * SR):int(w['e'] * SR)] for b in B for w in b['words'] if (w.get('speaker') or 'narrator') == 'narrator'])); g = np.ones(len(v))
    for sp, a, b, _ in LINES:
        d = float(np.clip(nar - lufs(v[int(a * SR):int(b * SR)]), -9, 9)); g[int((a - 0.04) * SR):int((b + 0.05) * SR)] = 10 ** (d / 20); print(f'{sp}: line at {a:.2f} s levelled by {d:+.1f} dB to the narrator')
    return v * box(g, int(0.03 * SR))
_c = np.ones(len(voice)); _c[int((WT(4, 'clang') - 0.13) * SR):int(WT(4, 'clang', end=True) * SR)] = 10 ** (6 / 20)   # the narrator drops his voice on 'clang'; it comes up 6 dB to survive its own sound
voice = level(voice) * box(_c, int(0.03 * SR)); voice = voice * 10 ** ((-22 - lufs(voice)) / 20); clean = voice; voice = deess(voice)
# ---- buses, slices
bed = np.zeros(N + 8 * SR); hit = np.zeros(N + 8 * SR); top = np.zeros(N + 8 * SR); CUES = []; MISSING = set(); USED = set()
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
def F(ref):   # 'folder:id' -> exactly that recording, or None (listed at the end)
    fo, i = ref.split(':')
    for f in lib.files(fo):
        if os.path.basename(f).startswith(i + '_'): USED.add(ref); return lib.load(f)
    MISSING.add(ref); return None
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
_pk, _pc = peakat, {}
def peakat(x, nth=0):   # remembered per recording: the search over a long file is the slow part
    if (id(x), nth) not in _pc: _pc[id(x), nth] = _pk(x, nth)
    return _pc[id(x), nth]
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
# ---- places
def loop(ref, start, dur, r=1.0, xf=0.8):   # a recording looped with crossfades, so a long bed has no seam
    x = F(ref)
    if x is None: return None
    x = rate(x, r); k = min(int(xf * SR), len(x) // 4); n = int(dur * SR) + 1; s = int(start * SR) % max(1, len(x) - 2 * k); y = np.zeros(n + k); p = 0
    while p < n:
        c = x[s:].copy(); a = min(k, len(c) // 3)
        if p: c[:a] *= np.sqrt(np.linspace(0, 1, a))
        c[-a:] *= np.sqrt(np.linspace(1, 0, a)); m = min(len(y) - p, len(c)); y[p:p + m] += c[:m]; p += len(c) - a; s = 0
    return y[:n]
def layer(ref, a, b, g, lo, hi, start=0.0, r=1.0, fi=0.3, fo=0.3, env=None):   # a place bed at RMS g; env = [(time, gain)]
    a = max(0.0, a); x = loop(ref, start, b - a, r)
    if x is None: return
    x = band(x, lo, hi); x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
    if env: x = x * np.interp(a + np.arange(len(x)) / SR, *zip(*sorted(env)))
    put(bed, fade(x, fi if a > 0 else 0.01, fo), a, g)
def murmur(a, b, g, start=0.0, hi=1500):   # chatter slowed, muffled and layered three deep: no words
    for o, r in ((5, 0.86), (28, 0.76), (47, 0.7)): layer('tavern:651364', a, b, g * 0.58, 120, hi, start + o, r)
def stadium(a, b, g=1.0, happy=0.5, start=0.0):   # a full cricket ground in the sun: a sea of people, cheering far off, a bird or two
    murmur(a, b, 0.045 * g, start, 1800); layer('cheer:678541', a, b, 0.02 * g + 0.03 * g * happy, 140, 2400, start + 1, 0.72)
    layer('crowd:264377', a, b, 0.012 * g + 0.02 * g * happy, 140, 2200, start + 3, 0.68); layer('birds:377152', a, b, 0.007 * g, 1500, 4200, start + 5)
def roar(a, peak, b, g, start=0.4):   # the stands swell to `peak` and settle by b
    for ref, q, s, r in (('cheer:678541', 0.12, start, 0.8), ('cheer:480755', 0.06, 0.3 + start, 0.8), ('crowd:264377', 0.07, 5.8 + start, 0.75), ('crowd:651646', 0.03, 0.4, 0.8)):
        layer(ref, a, b, q * g, 150, 3200, s, r, 0.03, 0.1, [(a, 0), (peak, 1), (peak + 0.4 * (b - peak), 0.6), (b, 0)])
def clap(a, b, g, start=0.0): layer('crowd:478414', a, b, 0.05 * g, 250, 3000, 5.4 + start, 1.0, 0.2, 0.4)
def garden(a, b, g=1.0, start=0.0): layer('birds:188371', a, b, 0.035 * g, 700, 4200, 8 + start); layer('birds:377152', a, b, 0.035 * g, 700, 4200, 5 + start)
def longroom(a, b, g=1.0, start=0.0):   # a wood-panelled room, old boards settling, the crowd far off through the window
    layer('creak:590171', a, b, 0.018 * g, 120, 2600, start); murmur(a, b, 0.024 * g, start + 9, 700); layer('birds:377152', a, b, 0.008 * g, 1200, 3600, 20 + start)
def children(a, b, g=1.0, start=0.0):   # a happy field of children: recorded cheering lifted in pitch, birds
    layer('cheer:480755', a, b, 0.04 * g, 260, 3200, 0.4 + start, 1.22); layer('cheer:480755', a, b, 0.025 * g, 260, 2800, 4.4 + start, 1.1); garden(a, b, 0.8 * g, 12 + start)
def duck(a, b, g, k=0.25):   # hush the BED to g between a and b; call after the beds it hushes
    t = np.arange(len(bed)) / SR; bed[:] = bed * np.interp(t, [a - k, a, b, b + k], [1, g, g, 1])
# ---- people and things
FOLEY = 0.6   # footsteps, pens, coins and cloth are texture: they sit well under the featured effects (the cues marked *)
def whizz(at, g, dur=0.4, r=1.0, ref='whoosh:614170', nth=0):   # something cutting the air (peak near at + dur/2)
    x = F(ref)
    if x is None: return
    w = int(dur * r * SR); c = peakat(x, nth) + w // 4; s = max(0, c - w // 2); y = pkn(band(rate(x[s:s + w], r), 150, 4200)); place(y * np.sin(np.pi * np.arange(len(y)) / len(y)) ** 0.8, at, g)
def gasp(at, g, r=1.0): rec('scream:635110', at, g, 1.25 / r, 100, 3500, r=r, start=0.0, fi=0.02)
def groan(at, g, k=0, dur=1.1):   # a crowd's "ohhh": the recorded gasp slowed, over falling voices
    r = (0.86, 0.76, 0.66)[k]; rec('scream:635110', at, 0.8 * g, dur, 90, 3000, r=r, start=0.0, fi=0.06); place(voiced(max(0.3, dur - 0.1), (150 * r, 250 * r), 40 + k, 8, glide=0.03, fall=0.32), at + 0.03, 0.35 * g)
def laugh(at, g, dur=0.9, start=0.8): rec('tavern:467963', at, g, dur, 180, 3300, start=start, fi=0.05, fo=min(0.35, dur * 0.4))
def cloth(at, g, dur=0.3, k=0): rec('sheets:435293', at, FOLEY * g, dur, 150, 3600, k)
def paper(at, g, dur=0.4, k=0): rec('paper:414555', at, g, dur, 150, 4200, k)
def grass(at, n, per, g, k0=0, r=1.05):   # boots on turf
    g = FOLEY * g
    for j in range(n): rec('footsteps_forest:530384', at + j * per, g * (0.85 + 0.15 * (j % 2)), 0.2, 60, 2500, (j + k0) % 6, r * (1 + 0.04 * (j % 3))); place(thump(88, 0.12, 0.03), at + j * per, 0.25 * g)
def boards(at, n, per, g, k0=0):
    for j in range(n): rec('footsteps_hard:813622', at + j * per, FOLEY * g, 0.22, 80, 2400, (j + k0) % 5)
def scratch(at, g, dur=0.14, k=0, r=1.6): rec('sheets:724908', at, FOLEY * g, dur, 500, 4000, k % 6, r, fi=0.02)   # a pen or quill nib
def scribble(a, b, g, per=0.17, k0=0):
    t = a; j = k0
    while t < b - 0.05: scratch(t, g * (1, 0.75, 0.9)[j % 3], per * (0.9, 0.7, 0.8)[j % 3], j, 1.5 + 0.12 * (j % 3)); t += per * (1, 0.8, 1.15)[j % 3]; j += 1
def coin(at, g, k=0): rec('cash:529260', at, 0.8 * g, 0.1, 300, 4800, start=0.0, r=(0.9, 1.0, 1.08, 0.95)[k % 4], fi=0.001, fo=0.03)
# ---- THE BATS
def ring(at, g, r, dur, hit=19.77): rec('impact:568816', at, g, dur, 150, 4800, start=hit, r=r, fi=0.001, fo=dur * 0.6)   # a struck steel fire pit, sped up to the size of a bat
def echo(at, g, r, dur):   # the ring coming back off the stands
    for d, q in ((0.24, 0.2), (0.41, 0.12), (0.63, 0.07)): ring(at + d, g * q, r, dur)
def keyed(at, fn, crack=0.06, low=0.3, secs=4.0, hi=0.65, bus=None):   # play fn()'s hits at `at`: the crack in full, then the ring dips whenever the voice speaks and blooms in its gaps
    a = int(at * SR); n = int(secs * SR); keep = hit[a:a + n].copy(); hit[a:a + n] = 0; fn(); m = len(hit[a:a + n])
    e = np.sqrt(box(np.pad(voice, (0, len(hit) - len(voice)))[a:a + m] ** 2, int(0.03 * SR))); q = np.clip((20 * np.log10(e + 1e-6) + 38) / 8, 0, 1)   # 0 = silence, 1 = speech (the voice is at -22 LUFS here)
    g = box(hi - (hi - low) * q, int(0.03 * SR)); c = int(crack * SR); r = int(0.03 * SR); g[:c] = 1; g[c:c + r] = np.linspace(1, g[c + r], r); y = hit[a:a + n] * g; hit[a:a + n] = keep; (hit if bus is None else bus)[a:a + n] += y
def clang(at, g):   # THE clang: ball on hollow aluminium
    ring(at, 1.0 * g, 1.75, 1.3); ring(at, 0.5 * g, 2.3, 1.0, 18.22); rec('bell:353233', at, 0.75 * g, 1.7, 150, 4600, r=0.52, fi=0.001, fo=1.1); rec('bell:353233', at, 0.3 * g, 1.4, 150, 4600, r=0.535, fi=0.001, fo=0.9)   # the second bell, a hair sharp, makes it wobble
    rec('sword:326868', at, 0.5 * g, 0.16, 400, 5000, fi=0.001); rec('metal:451709', at, 0.6 * g, 0.16, 120, 4200, start=5.36, fi=0.001); place(thump(150, 0.16, 0.04), at, 0.4 * g); echo(at, g, 1.75, 0.9)
def ping(at, g, r=2.5, dur=0.55, k=0):   # the same metal, tapped
    ring(at, 0.75 * g, r, dur, (19.77, 18.22, 8.76)[k % 3]); rec('bell:353233', at, 0.45 * g, dur, 250, 4800, r=r * 0.3, fi=0.001, fo=dur * 0.7); rec('sword:326868', at, 0.12 * g, 0.06, 600, 5000, fi=0.001)
def glint(at, g): rec('bell:437333', at, g, 0.5, 800, 5000, 0, 0.85, fo=0.35)   # sun flashing off it
def knock(at, g, r=1.0): rec('impact:708769', at, 0.9 * g, 0.2, 120, 4800, 0, r); place(wood(430 * r), at, 0.35 * g); place(thump(165 * r, 0.14, 0.035), at, 0.35 * g)   # wood
def softwood(at, g): rec('impact:708769', at, 0.7 * g, 0.16, 100, 2600, 2, 0.8); place(thump(120, 0.14, 0.035), at, 0.35 * g)
def catch(at, g): rec('impact:477413', at, 0.6 * g, 0.15, 100, 2600, 2); rec('fall:667391', at, 0.5 * g, 0.16, 60, 2600, r=1.5)
def trundle(a, b, g, r0=9.0, r1=5.0, seed=0):   # a hard ball rolling over turf, slowing
    t = a; j = seed; n = b - a
    while t < b - 0.03:
        u = (t - a) / n; q = g * (1 - 0.4 * u); rec('fall:667391', t, 0.55 * q * (1, 0.6, 0.8)[j % 3], 0.13, 90, 900, r=1.9 + 0.12 * (j % 4), fi=0.012); place(thump(150 + 9 * (j % 3), 0.09, 0.025), t, 0.22 * q)
        rec('footsteps_forest:530384', t + 0.02, 0.18 * q, 0.12, 250, 2300, r=1.3, nth=j % 6, fi=0.03); t += 1 / (r0 + (r1 - r0) * u); j += 1
def toot(at, g, f0, f1, dur=0.2):   # one idly whistled note (he whistles on screen): a sliding breathless tone, no tune
    t = _t(dur); f = f0 + (f1 - f0) * (t / dur) + 14 * np.sin(2 * np.pi * 6 * t); place(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 0.6, at, g)

# ==== 0 HOOK: ball on metal on the first frame, then he taps it and it rings
me, an, sp = WT(0, 'metal'), WT(0, 'and'), WT(0, 'stop')
stadium(0, S(1) + 0.1, 0.9, 0.6); roar(0.1, 0.55, 1.7, 0.6)
whizz(0.0, 0.3, 0.2, 1.1); ping(0.17, 1.0, 2.0, 0.9); cue('* METAL BAT hits the ball (first action)', 0.17)
for j, q in enumerate((1.0, 0.8, 0.65)): ping(me + 0.32 * j, q, 2.5, 0.5, j); cue(f'* PING knuckle tap {j + 1}', me + 0.32 * j)
grass(an - 0.05, 3, 0.2, 0.45); cue('umpires crowd in (and)', an); murmur(an - 0.1, S(1), 0.03, 14, 2200)
groan(sp, 0.35, 0, 0.8); cue('crowd ohh (stop him)', sp)
# ==== 1 EVERY BAT IS WOOD: garden, village green, bat rack
h1, h2, c1, d1, k1, k2 = S(1) + 0.57, WT(1, 'bat') + 0.36, WT(1, 'seen') - 0.1, WT(1, "that's") - 0.05, WT(1, 'bat', 2), WT(1, 'is', 2)
garden(S(1) - 0.1, c1 + 0.1, 1.2); layer('cheer:480755', S(1) - 0.1, WT(1, 'bat') - 0.1, 0.012, 300, 2600, 2, 1.2)
whizz(h1 - 0.24, 0.35, 0.3, 1.1, 'whoosh:794818'); knock(h1, 0.75, 1.15); cue('* KNOCK, child\'s wooden bat', h1)
whizz(h2 - 0.26, 0.4, 0.32, 0.95, 'whoosh:794818', 1); knock(h2, 0.9); cue('* KNOCK, village player', h2); clap(h2 + 0.1, c1 + 0.5, 0.9)
longroom(c1 - 0.1, S(2) + 0.1, 1.1); boards(c1 + 0.1, 3, 0.33, 0.35); cue('past the bat rack', c1 + 0.1)
for j, t in enumerate((k1, k1 + 0.26, k2)): knock(t, (0.95, 0.75, 1.0)[j], 0.9); cue(f'* knuckles on wood {j + 1}', t)
# ==== 2 AUSTRALIA 1979: the ground opens up, he walks out, the glare
b2, c2, s2, fl2 = WT(2, 'against'), WT(2, 'and') - 0.06, WT(2, 'shiny') - 0.1, WT(2, 'metal')
stadium(S(2) - 0.1, S(3) + 0.1, 1.15, 0.8, 7); roar(S(2) - 0.1, WT(2, 'australia') + 0.1, b2 + 0.8, 1.1); cue('* ROAR, packed ground (Australia)', WT(2, 'australia'))
grass(c2 + 0.05, 4, 0.33, 0.55); cue('he walks out', c2 + 0.05); clap(c2, s2 + 0.3, 0.9, 1)
glint(s2 + 0.1, 0.5); ping(fl2, 0.65, 2.8, 0.5, 1); cue('* sun glints off the bat (metal)', fl2); groan(s2 + 0.25, 0.4, 0, 0.9); cue('crowd shields its eyes', s2 + 0.25)
# ==== 3 THE MATE'S SHED: grinding, two piles of coins, a school
iv, b3, hf, wd3, c3, sc3 = WT(3, 'invention'), WT(3, 'it') - 0.05, WT(3, 'half'), WT(3, 'wooden'), WT(3, 'and') - 0.05, WT(3, 'schools')
garden(S(3) - 0.1, c3 + 0.1, 0.7, 20); layer('creak:590171', S(3) - 0.1, c3 + 0.1, 0.018, 120, 2600, 4)
for j, r in enumerate((0.9, 0.8)): rec('sword:844257', S(3) + 0.02 + 0.24 * j, 0.45, 0.32, 300, 4500, start=0.05 + 0.1 * j, r=r, fi=0.03, fo=0.1)
cue('metal being polished', S(3) + 0.02); ping(iv, 0.8, 2.2, 0.7); cue('* PING, held up (invention)', iv)
for j in range(5): coin(b3 + 0.12 + (hf + 0.1 - b3) * j / 5, 0.5, j)
cue('* 5 coins', b3 + 0.12)
for j in range(10): coin(wd3 - 0.2 + 0.062 * j, 0.42 + 0.02 * j, j + 1)
cue('10 coins (wooden)', wd3 - 0.2)
children(c3 - 0.1, S(4) + 0.1, 1.1); cue('playground', c3)
for j in range(3): whizz(c3 + 0.22 + 0.4 * j, 0.32, 0.3, 1.2, 'whoosh:794818', j)
cue('children swing', c3 + 0.22); ping(sc3 - 0.08, 0.45, 3.0, 0.4, 2); cue('small ping (schools)', sc3 - 0.08)
# ==== 4 CLANG: run-up, hush, contact, everyone winces, the ball rolls, they run
b4, sw, sl4, cl, e4, r4, h4 = WT(4, 'lillee') - 0.08, WT(4, 'swings'), WT(4, 'and'), WT(4, 'clang'), WT(4, 'clang') + 0.34, WT(4, 'rolls') + 0.03, WT(4, 'and', 2) - 0.04
stadium(S(4) - 0.1, S(5) + 0.1, 1.05, 0.6, 3); grass(S(4), 5, 0.145, 0.65); cue('bowler runs in', S(4)); whizz(b4 - 0.36, 0.45, 0.32); cue('he bowls', b4 - 0.28)
whizz(sw, 0.35, 0.6, 0.7, 'whoosh:794818'); cue('bat comes down, slow (swings)', sw); duck(sl4 + 0.25, cl + 0.42, 0.22, 0.3); cue('HUSH before the clang', sl4 + 0.25)
keyed(cl, lambda: clang(cl, 2.3), low=0.2, hi=0.45, bus=top); cue('* *** CLANG *** (clang)', cl)
groan(e4 + 0.05, 0.25, 0, 0.8); cue('crowd covers its ears', e4 + 0.05); trundle(r4, h4, 0.95, 10, 5); cue('* ball rolls away (rolls)', r4)
grass(h4 + 0.05, 5, 0.19, 0.55, 2); cue('they run', h4 + 0.05); roar(h4 - 0.1, h4 + 0.5, S(5) + 0.6, 0.65, 2); cue('cheer (runs three)', h4 + 0.4)
# ==== 5 BOTH CAPTAINS CROSS: thumbs down, four fingers, the scuffed ball
bo5, wd5, fo5, c5, gb5 = WT(5, 'both'), WT(5, 'wooden') - 0.1, WT(5, 'got') - 0.08, WT(5, 'and'), WT(5, 'grabs')
stadium(S(5) - 0.1, S(6) + 0.1, 0.9, 0.25, 11); grass(S(5), 2, 0.2, 0.5); cue('captains stomp up', S(5)); groan(bo5, 0.3, 1, 0.9); cue('grumbling (both)', bo5)
softwood(wd5 + 0.1, 0.7); cue('wooden bat (wooden)', wd5 + 0.1)
clap(fo5, c5 + 0.3, 0.8, 2); cue('four fingers, applause (got four)', fo5)
grass(c5, 4, 0.24, 0.5, 1); cue('England captain strides over', c5); catch(gb5 + 0.02, 0.85); cue('* snatches the ball (grabs)', gb5)
# ==== 6 CHANGE YOUR BAT / NO CHANCE
ch6, x6 = WT(6, 'change'), WT(6, 'chance', end=True)
stadium(S(6) - 0.1, S(7) + 0.1, 0.85, 0.2, 15); grass(S(6), 4, 0.27, 0.6); cue('umpires march up', S(6)); 
ping(ch6 - 0.06, 0.4, 2.7, 0.4); cue('* small ping, bat hugged', ch6 - 0.06); laugh(x6 + 0.02, 0.55, 0.9); cue('* crowd laughs (after No chance)', x6 + 0.02)
# ==== 7 TEN MINUTES: jogs out, sent away, everything stops
o7, b7, sd7, aw7, c7, st7, d7, tn7, mi7 = WT(7, 'one'), WT(7, 'lillee'), WT(7, 'sends'), WT(7, 'away'), WT(7, 'and'), WT(7, 'stops'), WT(7, 'for'), WT(7, 'ten'), WT(7, 'minutes')
stadium(S(7) - 0.1, S(8) + 0.1, 0.95, 0.35, 19); grass(S(7), 8, 0.21, 0.5); cue('team mate jogs out', S(7)); softwood(o7 + 0.05, 0.7); cue('* offers the wooden bat (one)', o7 + 0.05)
whizz(sd7 - 0.18, 0.45, 0.32); cue('sent away (sends)', sd7); grass(aw7, 3, 0.36, 0.4, 3, 0.9); cue('trudges off', aw7)
duck(st7 + 0.1, S(8) - 0.1, 0.55, 0.6); layer('birds:188371', st7 - 0.2, S(8), 0.016, 700, 4200, 19); cue('ground goes quiet, a blackbird', st7)
for j, t in enumerate((c7 + 0.42, st7 - 0.05, st7 + 0.18)): rec('fall:667391', t, 0.26, 0.25, 50, 2000, r=(1.1, 0.95, 1.0)[j]); cloth(t, 0.2, 0.3, j)
cue('fielders flop down', c7 + 0.42); place(voiced(0.75, (165, 172), 61, 1, ((750, 220), (1150, 260)), 0.2, 0.5, 0.6), d7 + 0.05, 0.3); cue('a yawn', d7 + 0.05)
whizz(tn7 - 0.1, 0.35, 0.8, 0.6); cue('clock hands spin (ten)', tn7); rec('bell:353232', mi7 + 0.2, 0.35, 0.6, 200, 4200, start=0.0, r=0.8, fi=0.001); cue('* clock strikes once (minutes)', mi7 + 0.2)
# ==== 8 WHY NOT THROW HIM OUT: he whistles, they scratch their heads
th8, ou8 = WT(8, 'throw'), WT(8, 'out'); stadium(S(8) - 0.1, S(9) + 0.1, 0.8, 0.2, 23)
for t, f0, f1 in ((S(8) + 0.05, 1500, 1720), (S(8) + 0.34, 1780, 1600), (S(8) + 0.72, 1450, 1900)): toot(t, 0.16, f0, f1)
cue('* he whistles', S(8) + 0.05)
for j in range(2): whizz(th8 - 0.1 + 0.27 * j, 0.35, 0.28, 1.0, 'whoosh:794818', j)
cue('thumbs jerk: out! (throw)', th8); ping(ou8 + 0.02, 0.5, 2.6, 0.45, 1); cue('ping, he leans on it (out)', ou8)
# ==== 9 THE RULES: pages, a finger down the lines, the empty box, the committee
ck9, md9, wo9, nb9, wr9 = WT(9, 'checked'), WT(9, 'made') - 0.1, WT(9, 'wood'), WT(9, 'nobody'), WT(9, 'write') - 0.22
longroom(S(9) - 0.1, S(10) + 0.1, 1.25, 6); rec('fall:394912', S(9) - 0.02, 0.45, 0.35, 50, 2600); cue('* big old book lands', S(9)); paper(S(9) + 0.12, 0.6, 0.5); paper(S(9) + 0.72, 0.6, 0.5, 1); cue('pages turn', S(9) + 0.12)
for j in range(2): scratch(ck9 + 0.05 + 0.32 * j, 0.32, 0.22, j, 0.9)
cue('finger down the lines (checked)', ck9 + 0.05); 
for j in range(2): place(pop(430 + 60 * j, 0.12), md9 + 0.12 + 0.45 * j, 0.3)
cue('* empty box pulses (made of)', md9 + 0.12); softwood(wo9 + 0.02, 0.55); cue('soft knock (wood)', wo9)
scribble(nb9, wr9 - 0.05, 0.42, 0.18); cue('Victorian quills', nb9); place(voiced(0.22, (150, 154), 5, 1, ((520, 150), (1300, 240)), 0.05, -0.4, 1.0), wr9 + 0.2, 0.22); cue('one shrugs: "hm?"', wr9 + 0.2)
# ==== 10 EGG AND SPOON
b10, c10, gl10, d10, e10, sh10 = WT(10, 'spoon') - 0.35, WT(10, 'with') - 0.08, WT(10, 'glue'), WT(10, 'annoying') - 0.06, WT(10, 'but') - 0.06, WT(10, 'rule') - 0.1
children(S(10) - 0.1, S(11) + 0.1, 1.2, 3); grass(S(10), 11, 0.17, 0.42); cue('children race', S(10))
for j in range(7): rec('impact:708769', S(10) + 0.12 + 0.24 * j, 0.22, 0.06, 500, 4800, j % 5, 1.9)
cue('eggs rattle on spoons', S(10) + 0.12)
for j, f in enumerate((210, 260, 240)): place(pop(f, 0.16), c10 + 0.12 + 0.24 * j, 0.32)
cue('glue squeezed', c10 + 0.12); whizz(gl10, 0.3, 0.28, 1.2, 'whoosh:794818'); place(pop(620, 0.09), gl10 + 0.3, 0.35); cue('* spoon flips, egg stays (glue)', gl10 + 0.3)
grass(d10, 5, 0.14, 0.55, 2); layer('cheer:480755', d10 + 0.35, e10 + 0.2, 0.045, 260, 3200, 0.3, 1.2, 0.1, 0.3); cue('he sprints ahead, cheers (Annoying)', d10)
for j in range(2): place(pop(300 - 50 * j, 0.1), d10 + 0.42 + 0.14 * j, 0.32); rec('fall:667391', d10 + 0.45 + 0.14 * j, 0.35, 0.12, 80, 2600, r=1.9)
cue('* eggs drop', d10 + 0.42)
for j in range(3): paper(e10 + 0.12 + 0.36 * j - 0.1, 0.45, 0.3, j % 2)
cue('teacher flips empty pages', e10 + 0.12); laugh(sh10 + 0.15, 0.3, 0.6); cue('giggle, she shrugs (rule)', sh10 + 0.1)
# ==== 11 USE THIS ONE / THE THROW
ma11, an11, ha11, so11, r11, gr11 = WT(11, 'marches'), WT(11, 'and') - 0.08, WT(11, 'hands'), WT(11, 'so') - 0.06, WT(11, 'hurls') + 0.1, WT(11, 'grass')
stadium(S(11) - 0.1, S(12) + 0.1, 1.0, 0.5, 27); grass(S(11), 6, 0.27, 0.7, 1, 0.92); cue('captain marches out', S(11)); roar(ma11 - 0.5, ma11 + 0.1, an11 + 0.6, 0.45, 5); cue('crowd swells (marches)', ma11)
catch(ha11 + 0.3, 0.6); softwood(ha11 + 0.3, 0.8); cue('wooden bat into his hands (hands)', ha11 + 0.3)
whizz(r11 - 0.16, 0.7, 0.42, 0.8, 'whoosh:794818'); ping(r11 + 0.02, 0.45, 2.3, 0.5); cue('* HURLS it (hurls)', r11)
t, j = r11 + 0.3, 0
while t < gr11 - 0.15: whizz(t, 0.5 - 0.03 * j, 0.26, 0.95 + 0.06 * (j % 2), 'whoosh:794818', j % 2); glint(t + 0.1, 0.12); t += 0.273; j += 1
cue('spins end over end', r11 + 0.3); gasp(r11 + 0.35, 0.35); cue('crowd gasp', r11 + 0.35)
keyed(gr11, lambda: ping(gr11, 0.8, 1.9, 0.9), low=0.4, secs=1.2); rec('fall:667391', gr11, 0.55, 0.3, 50, 2500); place(thump(88, 0.25, 0.06), gr11, 0.5); cue('* PING + thump, it lands (grass)', gr11)
ping(gr11 + 0.4, 0.5, 2.3, 0.6, 1); rec('fall:667391', gr11 + 0.4, 0.35, 0.2, 60, 2400, r=1.3); cue('bounces', gr11 + 0.4)
# ==== 12 THE NEW RULE: quill, stamp
go12, w0, w1, sp12 = WT(12, 'got'), WT(12, 'bats') + 0.05, WT(12, 'of'), WT(12, 'wood') - 0.02
longroom(S(12) - 0.1, S(13) + 0.1, 1.25, 14); paper(S(12) + 0.3, 0.5, 0.45, 1); cue('the book again', S(12) + 0.3); rec('ding:611113', go12 - 0.05, 0.1, 0.25, 800, 4800, r=0.9); place(pop(700, 0.06), go12, 0.2); cue('quill in the inkwell (got)', go12)
scribble(w0, w1, 0.55, 0.15); cue('the rule is written (Bats must be made)', w0); whizz(sp12 - 0.24, 0.3, 0.26)
rec('stamp:470710', sp12, 0.8, 0.4, 50, 4500); place(thump(78, 0.35, 0.09), sp12, 0.7); rec('stamp:362624', sp12, 0.4, 0.12, 200, 4500); cue('* STAMP (wood)', sp12); softwood(sp12 + 0.01, 0.6)
# ==== 13 SALES, SIGNATURES, GOOD LUCK
a13, hd13, c13, d13, e13, wr13, x13 = S(13) - 0.05, WT(13, 'had'), WT(13, 'both') - 0.07, WT(13, 'signed') - 0.12, WT(13, 'and'), WT(13, 'wrote'), WT(13, 'sales', 2, end=True)
murmur(S(13) - 0.1, c13 + 0.1, 0.06, 3, 1900); layer('cheer:480755', S(13) - 0.1, c13 + 0.1, 0.018, 160, 2200, 2, 0.9)
for i in range(4): ping(a13 + 0.2 + 0.17 * i, 0.42, 2.5 + 0.18 * i, 0.3, i); ping(a13 + 0.75 + 0.2 * i, 0.28, 3.0 - 0.15 * i, 0.25, i + 1)
cue('bats fly off the rack', a13 + 0.2); rec('cash:794903', hd13 + 0.05, 0.75, 1.0, 200, 4600, start=0.0); cue('* TILL (sales had shot up)', hd13 + 0.05)
for j in range(6): coin(hd13 + 0.3 + 0.075 * j, 0.36, j)
rec('cash:336481', hd13 + 0.35, 0.3, 0.6, 300, 4600, start=0.1); cue('coins', hd13 + 0.3)
murmur(c13 - 0.1, S(14) + 0.1, 0.05, 21, 1700); layer('creak:590171', c13 - 0.1, S(14) + 0.1, 0.014, 120, 2600, 9); cue('dressing room', c13)
scribble(c13 + 0.15, d13, 0.35, 0.19); scribble(d13 + 0.05, e13 - 0.3, 0.42, 0.14, 2); cue('pens on metal (signed)', d13); laugh(d13 + 0.35, 0.3, 0.9, 1.7); cue('players laugh', d13 + 0.35); ping(e13 - 0.22, 0.4, 2.8, 0.4); cue('ping, bat passed on', e13 - 0.22)
scribble(e13 + 0.1, wr13 - 0.15, 0.5, 0.16, 1); cue('England captain writes', e13 + 0.1); laugh(x13 + 0.02, 0.6, 0.9); cue('* Lillee laughs (after the line)', x13 + 0.02)
# ==== 14 CTA: metal on one shoulder, wood on the other
ch14, ju14, cl14 = WT(14, 'cheating'), WT(14, 'just'), WT(14, 'clever')
stadium(S(14) - 0.1, D_ + 0.2, 0.9, 0.6, 5); clap(S(14) - 0.1, D_ + 0.2, 0.45); ping(ch14 + 0.07, 0.8, 2.4, 0.6); cue('* PING, looks at the metal bat (cheating)', ch14 + 0.07)
knock(ju14 + 0.05, 0.75, 0.95); cue('* KNOCK, looks at the wooden one (just)', ju14 + 0.05); ping(cl14 + 0.3, 0.85, 2.0, 0.7, 1); roar(cl14 - 0.2, cl14 + 0.35, D_ + 0.3, 0.5, 1); cue('* last PING, a grin (clever)', cl14 + 0.3)

# ---- characters speaking for themselves: every bus drops well under each spoken line
def under(bus, g, up):   # quiet from just before each line to its end, back over `up` s
    t = np.arange(len(bus)) / SR; q = np.ones(len(bus))
    for _, a, b, _i in LINES: q = np.minimum(q, np.interp(t, [a - 0.14, a - 0.03, b, b + up], [1, g, g, 1]))
    bus *= q
under(bed, 0.6, 0.3); under(hit, 0.32, 0.05)

# ---- balance and mix (TOP carries only the clang: a higher soft limit, so nothing else in the film gets as loud)
raw = (bed + hit)[:N]; loud = top[:N]; end = int(D_ * SR); k = int(0.12 * SR); out = np.ones(N); out[end - k:end] = np.linspace(1, 0, k); out[end:] = 0   # ends 0.3 s after the last word
def tpk(x, k=4):   # per-sample true-peak magnitude (4x band-limited upsampling)
    Y = np.zeros(len(x) * k // 2 + 1, complex); X = np.fft.rfft(x); Y[:len(X)] = X; return np.abs(np.fft.irfft(Y, len(x) * k) * k).reshape(-1, k).max(1)
def limit(vo, sfx):   # zero-latency limiter: holds what would pass about -1.8 dBTP once the mix is at audio.sh's -14 LUFS (so loudnorm is one linear gain)
    W = int(0.004 * SR)
    for _ in range(2):
        mix = vo + sfx; thr = 10 ** ((lufs(mix) + 14 - 1.8) / 20); p = tpk(mix); p = np.lib.stride_tricks.sliding_window_view(np.pad(p, W, mode='edge'), 2 * W + 1).max(1)[:N]
        gl = np.minimum(1, thr / (p + 1e-9)); gl = np.minimum(gl, box(gl, W)); vo, sfx = vo * gl, sfx * gl
    return vo, sfx
def qa(m):   # tools/qa.py's balance: fit voice.wav into the mix; whatever is left (limiter and de-esser changes too) counts as effects
    g_ = np.dot(clean, m) / np.dot(clean, clean); return lufs(g_ * clean) - lufs(m - g_ * clean)
G = 0.2
print(f'no effects at all: qa.py balance would be {qa(sum(limit(voice * out, 0 * voice))):.2f} LU (ceiling)')
for _ in range(5):   # solve the effects gain so the FINISHED mix has the voice TARGET LU on top
    vo, sfx = limit(voice * out, (0.26 * np.tanh(raw * G / 0.26) + 0.42 * np.tanh(loud * G / 0.42)) * out); d = qa(vo + sfx)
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
print(f'{len(USED)} recordings, {len(CUES)} cues ({sum(n[0] == "*" for _, n in CUES) / D_ * 60:.0f} featured effects a minute, the rest is footsteps, crowd swells and foley under them):', ', '.join(sorted(USED)))
if MISSING: print('WARNING: no recordings for', ', '.join(sorted(MISSING)), f'under {lib.root}: cues skipped (does EP/assets.txt fetch sfx-v1?)')
