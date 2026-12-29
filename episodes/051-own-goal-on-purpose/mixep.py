"""Voice + recorded CC0 sound design for the 1994 own-goal-on-purpose Short (051). NO MUSIC AT ALL (george, 28 Dec): place ambience and
recorded effects only. Recordings come from release sfx-v1 (EP/assets.txt; SFX_ROOT overrides assets/sfx). A cue names its recording by
freesound id; if that file is missing the folder's longest file stands in, and an empty folder skips the cue (listed at the end).
Every cue is keyed to a narration word (WT) with the same small offsets as shots.js, so a new timeline.json only needs a re-run
(one exception: the ball is already in the air at 0.0 s and meets the net at HIT0, a fixed time in shots.js too).
Two buses: BED (place ambience, g = RMS) and HIT (effects, g = peak). Both go through one gain, solved so the voice sits TARGET LU over
the effects, then a soft limit and a zero-latency peak limiter. Nothing is synthesised. Beds stay under 3.5 kHz.
The CROWD is the living thing here: it cheers, groans, goes dead silent at the own goal, mutters, and roars for the winner. The other running
gag: a red cross is a low "bzzt", a green tick is a bright ding, and the score turns over with a clack.
Stand-ins: referee whistle (a held tin-whistle note, sped up and trilled) and the fans' horn (the reedy tail of a recorded slide whistle)."""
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
# ---- football
def boot(at, g, k=0):   # a football struck: leather slap on top (so a phone speaker plays it), a round thump underneath
    rec('metal:451709', at, 0.6 * g, 0.16, 250, 4500, r=(0.9, 1.0, 0.84)[k % 3], start=38.8, fo=0.1); rec('impact:477413', at, 0.6 * g, 0.12, 150, 4200, 0, 0.7)
    rec('bones:763612', at, 0.7 * g, 0.12, 200, 4500, start=1.95, r=0.55); rec('fall:667391', at, 0.7 * g, 0.24, 45, 2200, r=(1.0, 0.92, 1.08)[k % 3]); rec('impact:162370', at, 0.6 * g, 0.22, 40, 2500)
def tap(at, g, k=0): rec('metal:451709', at, 0.5 * g, 0.1, 250, 4000, r=(1.15, 1.3, 1.22)[k % 3], start=38.8, fo=0.07); rec('fall:667391', at, 0.75 * g, 0.14, 60, 3000, r=(1.35, 1.5, 1.42)[k % 3]); rec('bones:763612', at, 0.25 * g, 0.06, 200, 3800, start=1.95, r=0.7)   # a soft pass
def net(at, g): rec('sheets:435290', at - 0.01, g, 0.55, 250, 4500, start=34.0, fi=0.012, fo=0.35); whizz(at - 0.08, 0.7 * g, 0.45, 0.8, 'whoosh:794818'); rec('fall:417994', at, 0.35 * g, 0.3, 40, 900)   # the ball dragging the net out
def bounce(at, g, n=3):
    for k in range(n): tap(at + 0.3 * k * (1 - 0.1 * k), g * 0.6 ** k, k)
def whistle(at, g, durs=(0.42,)):   # the referee: a held tin-whistle note at referee pitch, trilled by the pea
    x = F('whistle:35397')
    if x is None: return
    for d in durs:
        y = cut('whistle:35397', 3.6, d, 1.82); t = np.arange(len(y)) / SR; tr = np.sin(2 * np.pi * 31 * t)
        y = np.interp(np.arange(len(y)) + 5.5 * tr, np.arange(len(y)), y) * (0.62 + 0.38 * tr); place(fade(pkn(band(y, 800, 6000)), 0.012, 0.05), at, g); at += d + 0.07
def horn(at, g, n=1, r=0.8):   # a fan's horn in the stand
    for k in range(n): rec('cartoon:517634', at + 0.2 * k, g * (0.75 if k < n - 1 else 1), 0.14 if k < n - 1 else 0.55, 250, 3000, r=r, start=11.6, fi=0.02, fo=0.1)
def drum(at, g, k=0): rec('impact:568816', at, g, 0.32, 50, 900, k % 5, 0.8, fo=0.2)   # the stand's drummer
def drums(a, b, per, g): every(a, b, per, lambda t, k: (drum(t, g, k), drum(t + per * 0.5, 0.6 * g, k + 1) if k % 2 else None))
STEPS = [0.3, 0.86, 1.48, 2.3, 3.52, 3.96, 4.54, 5.2, 6.0, 6.46, 7.02, 7.8]
def foot(at, g, k=0): rec('footsteps_forest:534478', at, g * (1, 0.8)[k % 2], 0.16, 60, 2600, r=1.1, start=STEPS[k % 12] - 0.04); thud(at, 0.2 * g, 1)   # a boot on turf
def runs(a, b, g, seed=0, per=0.27):   # several players running
    for j, p in enumerate((per, per * 1.12)): every(a + 0.09 * j, b, p, lambda t, k: foot(t, g * (1, 0.7)[j], k + 3 * j + seed))
def flap(at, g): rec('stamp:470710', at, 0.8 * g, 0.2, 80, 4000, start=0.5); rec('click:202310', at + 0.05, 0.6 * g, 0.2, 100, 4500, start=0.0); rec('paper:257702', at, 0.4 * g, 0.18, 400, 4500)   # the score turns over
def tick(at, g): ding(at, g); ding(at + 0.09, 0.8 * g, 1.26)
def sea(a, b, g=1.0, start=0.0, fi=0.4, fo=0.4): beds('sea:648860', a, b, 0.03 * g, 80, 1600, start, fi, fo); beds('gulls:587956', a, b, 0.012 * g, 700, 4200, 20 + start % 20, fi, fo); beds('palms:667188', a, b, 0.006 * g, 200, 2500, 5 + start, fi, fo)
def crowd(a, b, g=1.0, start=0.0, fi=0.3, fo=0.3, happy=0.5, salt=0.6):   # the ground: chants, calls, and the sea behind
    big(a, b, 0.052 * g, 120, 3000, 12 + start, fi, fo); beds('crowd:264377', a, b, 0.046 * g * happy, 150, 3000, start % 14, fi, fo); beds('cheer:480755', a, b, 0.03 * g, 150, 2800, (start + 2) % 5, fi, fo); sea(a, b, salt, start, fi, fo)
def goal(at, g, k=0, big=1.0, dur=2.0): net(at, 0.8 * g); roar(at + 0.06, 0.9 * g * big, dur)
def laughs(at, g, dur=0.8, start=0.3): rec('tavern:467963', at, g, dur, 180, 3400, start=start, fi=0.04, fo=dur * 0.4)

# Event times follow the picture (shots.js) where it has its own.
HIT0 = WT(0, 'score') + 0.45
# ==== 0 HOOK: the ball is already flying into his own net; the ground gasps, then a very calm nod
on0 = WT(0, 'on') - 0.12
crowd(0, HIT0 + 0.3, 1.3, 40, 0.004, 0.25); boot(HIT0 - 0.5, 1.0); runs(0.0, HIT0 - 0.55, 0.45); whizz(HIT0 - 0.48, 0.5, 0.3, 1.1); net(HIT0, 1.0); thud(HIT0, 0.5); cue('KICK', HIT0 - 0.5); cue('NET bulges', HIT0)
gasp(HIT0 + 0.1, 0.85); groan(HIT0 + 0.75, 0.6, 1.3); cue('the whole ground gasps, then groans', HIT0 + 0.1); bounce(HIT0 + 0.62, 0.4)
crowd(HIT0 + 0.2, S(1) + 0.05, 0.7, 20, 0.2, 0.2, 0.1, 1.2); murmur(HIT0 + 0.6, S(1) + 0.1, 0.045, 12); tick(on0 + 0.35, 0.34); cue('one cheeky ding on his nod (purpose)', on0 + 0.35)
# ==== 1 STAKES: his team mates jump on him; everyone else is lost
di1, he1, wi1 = WT(1, 'doing'), WT(1, 'help'), WT(1, 'win')
crowd(S(1) - 0.05, S(2) + 0.05, 0.9, 5, happy=0.5); murmur(S(1), S(2) + 0.1, 0.05, 25); runs(S(1), di1 + 0.2, 0.45); rec('cheer:675103', di1 - 0.05, 0.42, 1.4, 180, 3400, start=4.0, fi=0.05, fo=0.6); laughs(di1 + 0.3, 0.45, 1.1); cue('team mates pile in, laughing', di1)
for j in range(3): thud(di1 + 0.2 + 0.1 * j, 0.45, j); cloth(di1 + 0.2 + 0.1 * j, 0.35, 0.25, j)
cue('hug thumps', di1 + 0.2)
# ==== 2 NEED: winning 1-0 gets a cross, 2-0 gets a tick
an2, bu2, th2, tw2 = WT(2, 'and') - 0.06, WT(2, 'but') - 0.06, WT(2, 'through'), WT(2, 'two')
crowd(S(2) - 0.1, S(3) + 0.05, 1.4, 28); runs(S(2), an2 + 0.1, 0.4, 2); every(S(2) + 0.2, an2, 0.52, lambda t, k: tap(t, 0.5, k)); cue('dribbling the ball', S(2) + 0.2)
flap(an2 + 0.06, 0.7); cue('score card 1-0 lands', an2 + 0.06); rec('cheer:675103', an2 + 0.2, 0.3, 1.5, 180, 3200, start=9.0, fi=0.1, fo=0.7); clap(WT(2, 'already'), 0.3, 1.6); cue('happy team', an2 + 0.2)
wrong(th2, 0.6); groan(th2 + 0.1, 0.45, 1.0); cue('red cross BZZT (through)', th2); flap(tw2 - 0.05, 0.8); tick(tw2 + 0.13, 0.55); clap(tw2 + 0.15, 0.4, max(0.8, S(3) - tw2)); cue('2-0: clack, DING DING (two)', tw2 - 0.05)
# ==== 3 UP: 2-0, clock, then Grenada pull one back
k3, n3, wi3, sv3, th3, g3 = WT(3, 'were') + 0.02, WT(3, 'two') + 0.02, WT(3, 'with') - 0.06, WT(3, 'seven'), WT(3, 'then') - 0.06, WT(3, 'score') - 0.12
crowd(S(3) - 0.05, th3 + 0.1, 1.3, 8, happy=0.8); runs(S(3), k3 - 0.1, 0.5, 4); boot(k3, 0.95); whizz(k3 + 0.02, 0.45, 0.32); cue('shot (were)', k3); goal(n3, 0.85, dur=max(2.0, wi3 - n3 + 0.9)); cue('GOAL 2-0: net, roar', n3); flap(n3 + 0.1, 0.5); horn(n3 + 0.35, 0.3, 3); cue('fan horn', n3 + 0.35)
runs(wi3, th3, 0.35, 1); pop(wi3 + 0.08, 0.5); pop(sv3, 0.4, 1.2); drums(sv3, th3 - 0.1, 0.5, 0.3); cue('clock card pops; terrace drum (seven minutes)', wi3 + 0.08)
crowd(th3 - 0.02, S(4) + 0.05, 0.9, 45, 0.1, 0.2, 0.2); runs(th3, g3 - 0.5, 0.55, 5); boot(g3 - 0.42, 0.95, 1); whizz(g3 - 0.4, 0.5, 0.38); cue('Grenada shoot', g3 - 0.42); net(g3, 0.95); groan(g3 + 0.08, 0.75, 1.4); rec('cheer:675103', g3 + 0.15, 0.3, 0.9, 180, 3200, start=12.0, fi=0.05); flap(g3 + 0.1, 0.55); cue('GOAL 2-1: net, home crowd groans (score)', g3)
# ==== 4 TROUBLE: cheering, then they see the cross
st4, kn4, ou4 = WT(4, 'still') - 0.05, WT(4, 'knocked'), WT(4, 'out')
crowd(S(4) - 0.05, st4 + 0.05, 1.1, 16); clap(S(4), 0.4, max(1.2, st4 - S(4))); rec('cheer:675103', S(4) + 0.1, 0.35, 1.5, 180, 3200, start=4.0, fi=0.1, fo=0.6); every(S(4) + 0.1, st4, 0.42, lambda t, k: thud(t, 0.35, k)); flap(S(4), 0.45); cue('they cheer and jump', S(4))
murmur(st4, S(5) + 0.1, 0.06, 40); crowd(st4 - 0.02, S(5) + 0.05, 0.5, 30, happy=0.1); wrong(kn4, 0.7, 0.42); groan(kn4 + 0.15, 0.6, 1.2); cue('red cross BZZT, groan (knocked)', kn4); grunt(ou4 + 0.05, 0.4, 0.45, 67.6, 0.95)
# ==== 5 ATTACK: chant and drum; a wall; the ball pings off three of them
on5, bu5, bk5, an5 = WT(5, 'one'), WT(5, 'but') - 0.06, WT(5, 'back'), WT(5, 'and') - 0.06; H5 = (WT(5, 'nothing'), WT(5, 'gets') + 0.04, WT(5, 'through') + 0.05)
crowd(S(5) - 0.05, S(6) + 0.05, 1.35, 42); drums(S(5) + 0.05, H5[0] - 0.2, 0.46, 0.42); cue('chanting and drum', S(5) + 0.05); runs(S(5), bu5 + 0.1, 0.5, 2); every(S(5) + 0.15, bu5, 0.42, lambda t, k: tap(t, 0.5, k))
runs(bu5, bk5, 0.6, 6, 0.2); every(bk5 - 0.35, bk5 + 0.12, 0.09, lambda t, k: thud(t, 0.5, k)); cue('red wall lines up: stamp stamp (back)', bk5 - 0.35); boot(H5[0] - 0.3, 0.8); cue('shot', H5[0] - 0.3)
for j, t in enumerate(H5): tap(t, 0.95, j); rec('impact:477413', t, 0.6, 0.12, 150, 4000, j % 3, 0.75); grunt(t + 0.03, 0.42, 0.24, 26.1, (1.0, 1.25, 0.9)[j]); cue(f'thwack off player {j + 1}', t)
groan(H5[2] + 0.12, 0.5, 1.0); cue('crowd "ohh"', H5[2] + 0.12)
# ==== 6 OWN GOAL: quiet passes, turn, SMASH, net, and the ground goes dead
nm6, pl6, tu6, sm6, hx6 = WT(6, 'sealy'), WT(6, 'plays') - 0.06, WT(6, 'turns') - 0.08, WT(6, 'smashes') + 0.1, WT(6, 'into')
crowd(S(6) - 0.05, tu6, 0.75, 3, happy=0.25); every(S(6) + 0.2, nm6 - 0.1, 0.45, lambda t, k: tap(t, 0.3, k)); pop(nm6 - 0.05, 0.55); ding(nm6, 0.25); cue('name card pops (Sealy)', nm6 - 0.05)
for j in range(4): tap(pl6 + 0.12 + 0.5 * j, 0.95, j); cue(f'pass {j + 1}', pl6 + 0.12 + 0.5 * j)
murmur(pl6 + 0.5, sm6, 0.055, 15); rec('cheer:675103', pl6 + 1.1, 0.25, 0.8, 180, 3000, start=7.0, fi=0.1); cue('crowd starts to mutter', pl6 + 0.5)
cloth(tu6, 0.45, 0.35); foot(tu6 + 0.12, 0.6); foot(tu6 + 0.34, 0.6, 1); cue('he turns', tu6); crowd(tu6 - 0.02, hx6 + 0.16, 1.0, 50, 0.05, 0.1, 0.4)
whizz(sm6 - 0.3, 0.5, 0.34, 0.9, 'whoosh:794818'); boot(sm6, 1.5); rec('tractor:453983', sm6, 0.3, 0.18, 60, 2500); cue('SMASH', sm6); whizz(sm6 + 0.02, 0.6, max(0.24, hx6 - sm6)); net(hx6, 1.25); thud(hx6, 0.7); cue('OWN NET (into)', hx6)
gasp(hx6 + 0.1, 0.55); cue('one short gasp, then near silence', hx6 + 0.1); sea(hx6 + 0.05, WT(7, 'wait') + 0.1, 0.75, 15, 0.3, 0.5); bounce(hx6 + 0.62, 0.55, 4); cue('ball bounces in the silence', hx6 + 0.62); rec('gulls:587956', WT(6, 'net') + 0.05, 0.4, 0.6, 700, 4500, start=24.0, fi=0.05); cue('one gull', WT(6, 'net') + 0.05)
# ==== 7 MYSTERY: two men cheer alone; everyone else mutters; question marks
so7 = WT(7, 'wait') - 0.06; laughs(S(7) + 0.02, 0.45, 0.8, 1.5); flap(S(7) + 0.1, 0.85); cue('score clacks to 2-2, keeper laughs alone', S(7) + 0.1)
murmur(S(7) + 0.2, S(8) + 0.1, 0.075, 18, 1700, 0.8); crowd(so7, S(8) + 0.05, 0.4, 25, happy=0.0, salt=1.5); cue('confused muttering swells', S(7) + 0.2)
for j in range(5): pop(so7 + 0.02 + 0.22 * j, 0.55, 0.85 + 0.09 * j); cue(f'question mark {j + 1}', so7 + 0.02 + 0.22 * j)
# ==== 8 THE RULE: a step per word, then the ball counts double
ru8, if8, dr8, ex8, nx8, wi8, cn8, tw8 = WT(8, 'rule'), WT(8, 'if') - 0.06, WT(8, 'draw') - 0.12, WT(8, 'extra') - 0.05, WT(8, 'next') - 0.05, WT(8, 'wins'), WT(8, 'counts') - 0.02, WT(8, 'two')
crowd(S(8) - 0.05, S(9) + 0.1, 1.25, 10, happy=0.3, salt=1.2); murmur(S(8), if8 + 0.2, 0.05, 33); medal(WT(8, 'cup') - 0.05, 0.45); cue('trophy glints (cup)', WT(8, 'cup') - 0.05); pop(ru8, 0.5, 0.8); cue('question mark (rule)', ru8)
whizz(if8 - 0.05, 0.4, 0.4); thud(if8 + 0.12, 0.5, 1); cue('rule board', if8)
for j, (t, n) in enumerate(((dr8, 'DRAW'), (ex8, 'EXTRA TIME'), (nx8, 'NEXT GOAL'))): pop(t + 0.03, 0.75, 1 + 0.12 * j); rec('stamp:470710', t + 0.03, 0.45, 0.2, 80, 3500, start=0.5); cue(f'step lands: {n}', t + 0.03)
whistle(ex8 + 0.12, 0.35, (0.3,)); net(wi8, 0.45); clap(wi8, 0.3, 0.8); cue('small net swish (wins)', wi8)
thud(cn8 + 0.02, 0.7); tick(cn8 + 0.04, 0.6); tick(tw8 + 0.02, 0.6); cue('x2: DING DING (counts, two)', cn8 + 0.04)
# ==== 9 QUIZ: studio, buzzer, double lamp; then draw = tick, win = cross
bz9, db9, so9, dr9, tn9 = WT(9, 'question') - 0.05, WT(9, 'double'), WT(9, 'so') - 0.06, WT(9, 'draw') - 0.05, WT(9, 'than') - 0.02
murmur(S(9) - 0.08, so9 + 0.05, 0.07, 48, 1600, 0.1, 0.1); beds('lab:438501', S(9) - 0.08, so9 + 0.05, 0.03, 80, 700, 8, 0.1, 0.1); clap(S(9) - 0.03, 0.75, 1.4); cue('studio audience', S(9))
every(WT(9, 'where'), bz9 - 0.2, 0.24, lambda t, k: rec('ding:333694', t, 0.3, 0.15, 200, 3500, start=0.0)); cue('quiz tension knocks (where the last)', WT(9, 'where')); thud(bz9, 0.7, 1); rec('alarm:874698', bz9 + 0.02, 0.6, 0.45, 200, 4000, r=0.55, start=1.0, fo=0.06); cue('BUZZER (question)', bz9)
tick(db9 + 0.02, 0.65); roar(db9 + 0.1, 0.65, max(0.9, so9 - db9 + 0.3)); clap(db9 + 0.1, 0.5, 1.0); cue('x2 lamps: ding, audience cheers (double)', db9 + 0.02)
crowd(so9 - 0.05, S(10) + 0.05, 1.2, 22, 0.1); tick(dr9 + 0.05, 0.6); cue('2-2 tick (draw)', dr9 + 0.05); wrong(tn9 + 0.05, 0.55); cue('2-1 cross (than a win)', tn9 + 0.05)
# ==== 10 REALISE: the bulb, two arrows, off they go
wo10, ou10, on10, ei10, go10 = WT(10, 'work'), WT(10, 'out') - 0.03, WT(10, 'one') - 0.06, WT(10, 'either'), WT(10, 'go')
crowd(S(10) - 0.05, S(11) + 0.05, 1.3, 36); pop(wo10, 0.4, 0.8); rec('click:687108', ou10 - 0.03, 0.6, 0.12, 300, 5000); rec('ding:878254', ou10, 0.7, 0.55, 300, 6000, start=0.0, fo=0.3); cue('LIGHT BULB (out)', ou10); gasp(ou10 + 0.12, 0.35, 1.3)
pop(on10 + 0.06, 0.45); whizz(ei10 - 0.2, 0.6, 0.26, 1.2); whizz(ei10 + 0.08, 0.6, 0.26, 1.35); pop(ei10 + 0.02, 0.6, 0.9); pop(ei10 + 0.28, 0.6, 1.15); cue('arrow left, arrow right (either)', ei10); rec('cheer:675103', WT(10, 'they'), 0.45, 1.0, 180, 3400, start=12.0, fi=0.05); runs(go10, S(11), 0.5, 3, 0.2); cue('Grenada set off', WT(10, 'they'))
# ==== 11 BOTH ENDS: a stampede one way, a block, a stampede back, a dizzy referee
an11, df11, bo11, pi11 = WT(11, 'and') - 0.06, WT(11, 'defend'), WT(11, 'both') - 0.06, WT(11, 'pitch') - 0.06
crowd(S(11) - 0.05, S(12) + 0.05, 1.6, 48); drums(S(11), S(12) - 0.1, 0.36, 0.42); runs(S(11), an11, 0.6, 1, 0.2); every(S(11) + 0.1, an11, 0.34, lambda t, k: tap(t, 0.55, k)); cue('stampede at their own goal; fast drum', S(11)); gasp(WT(11, 'own'), 0.45, 1.1)
runs(an11, df11 - 0.3, 0.65, 4, 0.19); boot(df11 - 0.42, 0.9); whizz(df11 - 0.35, 0.45, 0.35); tap(df11, 1.0); rec('impact:477413', df11, 0.65, 0.14, 120, 4000, 1, 0.7); grunt(df11 + 0.03, 0.5, 0.3); rec('cheer:678541', df11 + 0.08, 0.6, 1.0, 150, 3500, start=0.0, fi=0.05); cue('SHOT BLOCKED (defend)', df11)
runs(bo11, pi11, 0.65, 7, 0.19); whizz(bo11 - 0.1, 0.5, 0.5, 0.8, 'whoosh:794818', 1); cue('everyone sprints back (both)', bo11)
for j in range(3): whizz(pi11 + 0.02 + 0.24 * j, 0.55, 0.28, (1.0, 1.2, 1.1)[j])
runs(pi11, S(12), 0.5, 2, 0.2); cue('players whizz past the dizzy referee (pitch)', pi11 + 0.02)
# ==== 12 EXTRA TIME: save, whistle, winner, 4-2
ho12, ex12, bb12, n12, tw12, tt12 = WT(12, 'hold') + 0.05, WT(12, 'extra') - 0.06, WT(12, 'barbados') + 0.12, WT(12, 'score') + 0.05, WT(12, 'two') - 0.02, WT(12, 'through')
crowd(S(12) - 0.05, ex12 + 0.1, 1.2, 14); boot(ho12 - 0.45, 0.8); whizz(ho12 - 0.42, 0.4, 0.4); tap(ho12, 1.0); cloth(ho12, 0.6, 0.3); clap(ho12 + 0.08, 0.55, 1.1); cue('keeper hugs the ball (hold)', ho12)
crowd(ex12, bb12, 0.6, 33, 0.1, 0.1, 0.1); whistle(ex12 + 0.12, 0.8, (0.16, 0.6)); cue('REFEREE WHISTLE (extra time)', ex12 + 0.12); pop(ex12 + 0.3, 0.4); drums(WT(12, 'time') + 0.2, bb12, 0.3, 0.35)
crowd(bb12 - 0.12, S(13) + 0.05, 1.5, 6, 0.1, happy=1.0); runs(bb12 - 0.3, bb12 - 0.05, 0.5); boot(bb12, 1.15, 2); whizz(bb12 + 0.03, 0.55, max(0.28, n12 - bb12)); cue('strikes it (Barbados)', bb12); goal(n12, 1.15, 0, 1.0, max(2.4, S(13) - n12 + 0.3)); horn(n12 + 0.3, 0.4, 4); horn(tt12 - 0.35, 0.35, 2, 0.7); cue('WINNER: net, biggest ROAR, horns (score)', n12)
flap(tw12, 0.8); flap(tw12 + 0.12, 0.7); tick(tw12 + 0.22, 0.6); cue('board rolls 2-2 to 4-2 (two)', tw12); tick(tt12, 0.6); cue('green tick (through)', tt12)
# ==== 13 COACH: clipboard, rant, rule book
th13, md13, bu13, br13 = WT(13, 'furious'), WT(13, 'madhouse'), WT(13, 'but') - 0.06, WT(13, 'broken')
crowd(S(13) - 0.05, S(14) + 0.05, 1.15, 20, happy=0.4, salt=1.0); whizz(th13 - 0.25, 0.6, 0.34, 1.0, 'whoosh:794818'); rec('impact:708769', th13 + 0.5, 0.8, 0.2, 100, 4000, 0); thud(th13 + 0.5, 0.5, 1); rec('paper:257702', th13 + 0.52, 0.45, 0.35, 300, 4500, 1); cue('clipboard hits the floor (says)', th13 + 0.5)
rec('cheer:675103', WT(13, 'whoever'), 0.3, 0.6, 180, 2800, start=1.0, r=0.85); every(WT(13, 'belongs'), md13, 0.24, lambda t, k: thud(t, 0.4, k)); grunt(md13, 0.55, 0.6, 22.6, 0.9); cue('he stamps and wails (madhouse)', md13)
for j, t in enumerate((bu13 + 0.08, bu13 + 0.4, bu13 + 0.7)):
    if t < br13 - 0.05: rec('paper:332112', t, 0.55, 0.28, 300, 4500, j)
cue('referee flips the rule book', bu13 + 0.08); thud(br13 + 0.1, 0.45, 1); ding(br13 + 0.14, 0.35); cue('book shut: no rule broken', br13 + 0.1)
# ==== 14 PAYOFF: their own net, a warm glow
sv14, on14 = WT(14, 'saved'), WT(14, 'own'); crowd(S(14) - 0.05, S(15) + 0.05, 1.5, 4, happy=0.8, salt=1.2); clap(S(14), 0.4, 2.0); laughs(sv14, 0.3, 0.8); cloth(on14 - 0.45, 0.3, 0.4, 1); net(on14 - 0.12, 0.45); medal(on14 - 0.02, 0.65); cue('the ball glows in the net (own)', on14 - 0.02); roar(on14 + 0.1, 0.4, 1.4)
# ==== 15 CTA: ball rolling underfoot, he points, the keeper steps aside
da15, sc15 = WT(15, 'dared') - 0.1, WT(15, 'score'); crowd(S(15) - 0.05, D_ + 0.2, 1.1, 26, happy=0.3, salt=1.4); every(S(15) + 0.05, da15, 0.4, lambda t, k: tap(t, 0.35, k)); foot(da15 + 0.15, 0.5); foot(da15 + 0.4, 0.45, 1); cue('keeper steps aside (dared)', da15 + 0.15); drum(sc15, 0.35); drum(sc15 + 0.2, 0.4, 1); tap(sc15 + 0.32, 0.6); cue('last ball tap (score it)', sc15 + 0.32)
MOUTH = {'coach': (WT(13, 'whoever'), WT(13, 'madhouse', end=True))}   # "whoever wrote that rule belongs in a madhouse"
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
