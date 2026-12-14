"""Voice + epic score + recorded CC0 sound design for "They sailed around the world underwater in a submarine" (037), at
the template levels (023 / 030-036): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music
0.042 ducked 55 % under the voice. Recordings come from the runners' library (release sfx-v1 via EP/assets.txt; SFX_ROOT
overrides assets/sfx), picked by duration rank (0 = longest: ambiences; -1 = shortest: single hits) and hits by their
loudest moment, never by file name. A cue whose folders are empty is skipped (listed at the end), never a crash. Every cue
is keyed to the narration's words (WT), so a new timeline.json (the Chatterbox voice) just needs a re-run; a word the
voice spells differently falls back to its beat's start with a warning.
No synthesised noise: built sounds are tonal (the sonar ping, the dive klaxon, the intercom chirp, the periscope hydraulics
and squeak, the sub's hum and ventilation drone, the reactor hum, pipe knocks, oars, a warship horn, sparks, breaths,
the comic sea-monster roar, flashbulb whines). Recorded beds are band-limited under 4.5 kHz (underwater under 1.5 kHz).
Three signature motifs escalate through the story: the SONAR PING (one lonely ping in the deep hook, a calm ping in the
control room, the route pinging round the globe, a ping in the dark before "You see", pings closing on the fisherman, a
last ping under the question), the DIVE KLAXON / INTERCOM (the intercom click and the klaxon blast on "nonstop", the
klaxon again as the alarm on the awful day, the intercom announcing home) and the PERISCOPE SQUEAK (rising in the hook,
the snorkel mast raised at night, the periscope popping up at Mactan, swung round for the photograph, raised once more
for the question).
Place beds: the deep (underwater rush, bubbles), the 1960 harbour (port, gulls, a crowd), the control room (hum, vents,
pipes), the mess (clatter), sickbay and the engine room (engine drone, reactor hum), the sea surface off South America
(sea, wind, gulls), the bunk room, the night sea, Mactan (palms, birds, lapping water), the homecoming harbour (crowd,
cheers, flashbulbs) and the beach.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here) and prints the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=37, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def _w(s): return s.replace('’', "'").strip('.,!?:;"“”').lower()
def WT(bi, word, n=1, end=False):
    c = 0
    for w in B[bi]['words']:
        if _w(w['w']) == word.lower():
            c += 1
            if c == n: return w['e'] if end else w['s']
    print(f'mixep: WARNING word {word!r} (n={n}) not in beat {bi}; using the beat start', file=sys.stderr)
    return B[bi]['words'][0]['s']
def rd(path):
    x, sr = sf.read(path, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x
voice = rd(f'{here}/voice.wav'); m = rd(f'{here}/music.wav'); N = max(len(voice), len(m)) + SR // 2
def deess(x, lo=4800.0, share=0.3, depth=0.55):   # a gentle de-esser: dips the 5 kHz+ band only where a long "s"/"ts" dominates
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); hb = np.fft.irfft(X * np.clip((f - lo * 0.8) / (lo * 0.2), 0, 1), len(x))
    k = int(0.02 * SR); eh = np.sqrt(np.convolve(hb ** 2, np.ones(k) / k, 'same')); ea = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, 'same')) + 1e-9
    gn = 1 - (1 - depth) * np.clip((eh / ea - share) / share, 0, 1); gn = np.convolve(gn, np.ones(k) / k, 'same')
    return (x - hb) + hb * gn
def vlevel(x):   # the voice's gated mean level in dB (400 ms blocks, quiet blocks gated out, like LUFS without the K filter)
    W = int(0.4 * SR); H = W // 4; p = np.array([np.mean(x[i:i + W] ** 2) for i in range(0, max(1, len(x) - W), H)])
    p = p[p > 1e-7]; p = p[p > p.mean() * 0.1] if len(p) else np.array([1e-4]); return 10 * np.log10(p.mean())
# the Kokoro draft and the Chatterbox voice come at different levels (peak-normalised): set the voice to one reference
# level (-22 dB, as 030's) so the template music and effect levels always sit the same distance under it
voice = deess(voice, share=0.22, depth=0.4) * 10 ** ((-22.0 - vlevel(voice)) / 20)   # a firmer de-ess (as 036)
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
CUE = 0.42  # all cue gains: puts the voice about 9 LU over music + effects (george's balance; QA wants >= 8)
def place(clip, at, g=1.0):
    if clip is None or at is None: return
    clip = np.asarray(clip)
    if at < 0: clip = clip[int(-at * SR):]; at = 0
    if len(clip): _place(fx, clip, at, g * CUE)
def fade(x, a=0.3, b=None):
    if x is None: return None
    x = x.copy(); k = min(len(x) // 3, int(a * SR)); j = min(len(x) // 3, int((a if b is None else b) * SR))
    if k: x[:k] *= np.linspace(0, 1, k)
    if j: x[-j:] *= np.linspace(1, 0, j)
    return x
def band(x, lo=0, hi=SR / 2):   # FFT band limit with soft edges (keeps beds out of the hiss band)
    if x is None or not len(x): return x
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    w = np.clip((f - lo * 0.7) / max(1, lo * 0.3), 0, 1) if lo else np.ones_like(f)
    w *= np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1); return np.fft.irfft(X * w, len(x))
MISSING = set(); FELLBACK = set(); _rank = {}
def ranked(folder):   # the folder's files, longest first (the same rule picks alike on any machine's library)
    if folder not in _rank:
        fs = lib.files(folder)
        def dur(f):
            try: i = sf.info(f); return i.frames / i.samplerate
            except Exception: return 0
        _rank[folder] = sorted(fs, key=lambda f: (-dur(f), os.path.basename(f)))
    return _rank[folder]
def F(folder, which):   # one recording by duration rank, or None (cue skipped) when no folder has files here
    for i, fo in enumerate(folder.split('|')):
        fs = ranked(fo)
        if fs:
            if i: FELLBACK.add(f'{folder.split("|")[0]} -> {fo}')
            return lib.load(fs[which % len(fs)])
    MISSING.add(folder); return None
def sl(folder, which, start, dur, fi=0.1, fo=0.2):   # a slice of one recording from `start` s (looped if short)
    x = F(folder, which)
    if x is None or not len(x) or dur <= 0: return None
    s = int(start * SR) % max(1, len(x)); n = int(dur * SR)
    if len(x) - s < n: x = np.tile(x, n // len(x) + 2)
    return fade(x[s:s + n], fi, fo)
def pk(folder, which, dur, pre=0.04, nth=0):   # a hit: start just before the loudest (or nth-loudest) moment of a recording
    x = F(folder, which)
    if x is None or len(x) < SR // 10: return x
    w = SR // 20; e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same'))
    order = np.argsort(e[::w])[::-1]; picks = []
    for i in order:
        if all(abs(i - p) > 20 for p in picks): picks.append(i)
        if len(picks) > nth: break
    i = picks[min(nth, len(picks) - 1)] * w; s = i
    while s > max(0, i - SR) and e[s] > 0.25 * e[i]: s -= w // 4
    s = max(0, s - int(pre * SR)); return fade(x[s:s + int(dur * SR)], 0.005, min(0.3, dur / 3))
def rate(x, r):   # play a recording faster (r > 1) or slower (r < 1)
    if x is None: return None
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def norm(x, rms=0.25):
    if x is None or not len(x): return None
    return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * rms
def bedf(folder, which, a, b, g, lo=0, hi=4500, start=0.0, xf=0.6, r=1.0):   # an ambience bed from one recording, beds x0.4
    if b <= a: return
    x = sl(folder, which, start, (b - a) * r + 0.1, xf, xf)
    if x is None: return
    if r != 1.0: x = fade(rate(x, r)[: int((b - a) * SR)], xf, xf)
    place(norm(band(x, lo, hi)), a, g * 0.4)
def tbed(x, a, g):   # a tone-built bed, at bed level
    if x is not None and len(x): place(norm(x), a, g * 0.4)
def hitf(folder, which, at, g, dur=0.6, lo=0, hi=4500, nth=0, r=1.0, pre=0.04):   # a recorded hit, band-limited
    x = pk(folder, which, dur * r, pre, nth)
    if x is None: return
    if r != 1.0: x = rate(x, r)
    place(band(x, lo, hi), at - pre, g)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (0.3 s after the last word)
B_ = lambda i: B[i]['start']
# ---- tone-built (tonal only) sounds
def _t(d): return np.arange(int(max(0.01, d) * SR)) / SR
def modal(freqs, decays, amps, dur=0.5, click=True):   # a struck object: decaying sine modes (+ a tiny tonal click)
    t = _t(dur); y = np.zeros(len(t))
    for f, dk, a in zip(freqs, decays, amps): y += a * np.sin(2 * np.pi * f * t) * np.exp(-t / dk)
    if click: y += 0.4 * np.sin(2 * np.pi * 2200 * t) * np.exp(-t / 0.002)
    return y * np.clip(t / 0.0015, 0, 1)
def add(*xs):   # sum clips of different lengths
    y = np.zeros(max(len(x) for x in xs))
    for x in xs: y[:len(x)] += x
    return y
def knock(f=180.0, dur=0.35): return modal([f, f * 2.27, f * 3.9, f * 5.4], [0.06, 0.035, 0.02, 0.012], [1, 0.6, 0.35, 0.2], dur)
def thump(f0=70.0, dur=0.5):   # a heavy low thud: a falling sine body
    t = _t(dur); fr = f0 * (1 + 1.5 * np.exp(-t / 0.03)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.12)
def tick(f=2600.0): return modal([f, f * 1.5, f * 2.1], [0.008, 0.005, 0.004], [1, 0.5, 0.3], 0.05, False)
def clock(a, b, g, per=1.0, f=(2300.0, 1900.0)):   # a wall clock: tick-tock
    t = a; j = 0
    while t < b - 0.05: place(tick(f[j % 2]), t, g); t += per; j += 1
def ding(f=1760.0, g2=0.4, dur=1.0): return modal([f, f * 1.5, f * 2.76], [0.4, 0.25, 0.12], [1, g2, 0.2], dur, False)
def pop(f0=420.0, dur=0.12):   # a soft cartoon "bloop": a sine flicking up
    t = _t(dur); fr = f0 * (1 + 1.8 * (t / dur) ** 0.6); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / dur)
def voiced(dur, f0s, seed=3, n_=3, vowel=((700, 180), (1100, 220)), glide=0.25, fall=0.15, decay=0.45):
    """voices on an open vowel (a gasp, a yawn): harmonic stacks shaped by two formants, pitch rising then falling"""
    rng = np.random.default_rng(seed); t = _t(dur); y = np.zeros(len(t))
    for v in range(n_):
        f0 = rng.uniform(*f0s); fr = f0 * (1 + glide * np.sin(np.pi * np.clip(t / dur, 0, 1)) - fall * t / dur); ph = np.cumsum(fr) / SR
        d0 = rng.uniform(0, 0.05)
        for h in range(1, 18):
            fh = h * f0; a = (1 / h) * (1 + 3 * np.exp(-((fh - vowel[0][0]) / vowel[0][1]) ** 2) + 1.5 * np.exp(-((fh - vowel[1][0]) / vowel[1][1]) ** 2))
            y += a * np.sin(2 * np.pi * h * ph + v) * np.clip((t - d0) / 0.04, 0, 1)
    return band(y * np.exp(-t / (dur * decay)) * np.clip(t / 0.05, 0, 1), 100, 3500)
def gasp(dur=0.5, seed=3): return voiced(dur, (260, 380), seed, 2)                   # two teenagers: "oh!"
def squeak(f0=1650.0, dur=0.14, up=0.25):   # a trolley wheel / grease pencil squeak: a sine glide with fast vibrato
    t = _t(dur); fr = f0 * (1 + up * t / dur + 0.03 * np.sin(2 * np.pi * 38 * t)); ph = np.cumsum(fr) / SR
    return (np.sin(2 * np.pi * ph) + 0.3 * np.sin(4 * np.pi * ph)) * np.sin(np.pi * t / dur) ** 0.5
def clang(f=310.0, dur=1.0): return modal([f, f * 2.39, f * 3.9, f * 5.9, f * 7.9], [0.4, 0.25, 0.15, 0.1, 0.06], [1, 0.7, 0.5, 0.3, 0.2], dur)
def clink(f=1900.0, dur=0.8): return modal([f, f * 1.63, f * 2.27, f * 2.79], [0.35, 0.22, 0.12, 0.08], [1, 0.55, 0.35, 0.2], dur, False)
def crackle(dur=0.3, n_=14, lo=900, hi=4200, seed=5, dk=0.004):   # dry crackle (a cracker crunch, an egg shell): sparse tiny pings
    rng = np.random.default_rng(seed); y = np.zeros(int(dur * SR))
    for _ in range(n_):
        s = int(rng.uniform(0, 0.8) * dur * SR); p = modal(list(rng.uniform(lo, hi, 3)), [dk, dk * 0.7, dk * 0.5], [1, 0.6, 0.4], 0.03, False)
        e = min(len(y), s + len(p)); y[s:e] += p[: e - s] * rng.uniform(0.4, 1.0)
    return y
def heartbeat(a, b, g, bpm=64.0):   # lub-dub
    t = a; per = 60 / bpm
    while t < b - 0.2: place(thump(55, 0.25), t, g); place(thump(48, 0.22), t + 0.22, g * 0.7); t += per
from sf2 import reverb
def laugh(dur=1.2, n_=4, seed=9, f0s=(140, 300)):   # guests laughing: voiced "ha" syllables, a few voices, pitch falling
    rng = np.random.default_rng(seed); y = np.zeros(int(dur * SR))
    for v in range(n_):
        t0 = rng.uniform(0, 0.15); per = rng.uniform(0.15, 0.2); f0 = rng.uniform(*f0s); k = 0
        while t0 < dur - 0.12:
            s = voiced(0.13, (f0 * (1 - 0.04 * k), f0 * (1 - 0.04 * k) + 1), seed + 31 * v + k, 1, ((750, 200), (1250, 250)), 0.1, 0.25, 0.6)
            a = int(t0 * SR); e = min(len(y), a + len(s)); y[a:e] += s[: e - a] * (1 - 0.6 * t0 / dur); t0 += per; k += 1
    return y
def whoosh(at, g, which=-1, dur=0.7, hi=4500, nth=0): hitf('whoosh', which, at - 0.08, g, dur, 0, hi, nth)
def splash(at, g, which=1, dur=0.8, nth=0, r=1.0): hitf('splash', which, at, g, dur, 80, 4500, nth, r)
def steps(a, b, g, which=0, start=3.0, r=1.0, folder='footsteps_hard'):
    if b <= a: return
    x = sl(folder, which, start, (b - a) * r + 0.1, 0.1, 0.3)
    if x is not None: place(fade(band(rate(x, r) if r != 1 else x, 80, 4000)[: int((b - a) * SR)], 0.1, 0.3), a, g)
def claps(at, dur, g, seed=6, n_=24):   # a crowd's scattered applause: many short palm "pats" (tonal knocks)
    rng = np.random.default_rng(seed)
    for _ in range(n_): place(knock(rng.uniform(700, 1300), 0.05), at + rng.uniform(0, dur), g * rng.uniform(0.3, 0.7))
def rustle(at, g, dur=0.6, which=1, nth=0):   # leaves / a hoodie rustling: a recorded cloth-and-leaf slice, band-limited
    hitf('sheets', which, at, g, dur, 200, 4000, nth, pre=0.05)
def env_(t, a, b, f=0.4): return float(np.clip(min((t - a) / f, (b - t) / f, 1), 0, 1))
def cheer(at, g, which=0, dur=2.0, nth=0): hitf('cheer', which, at, g, dur, 150, 3500, nth, pre=0.15)
def hey(at, g, seed=3, f0=(150, 190)):   # a rescuer calling "hey!": one voiced syllable, pitch up then down
    place(voiced(0.28, f0, seed, 1, ((600, 160), (1700, 300)), glide=0.3, fall=0.3, decay=0.6), at, g)
def bubbles(at, g, n_=5, seed=4, lo=500, hi=900):   # rising bubble pops
    rng = np.random.default_rng(seed)
    for j in range(n_): place(pop(rng.uniform(lo, hi), 0.08), at + j * rng.uniform(0.07, 0.12), g * rng.uniform(0.6, 1.0))
def wince(at, g): place(voiced(0.35, (250, 280), 21, 1, ((650, 160), (1200, 250)), glide=0.35, fall=0.4, decay=0.5), at, g)
# ---- the three signature motifs (tone-built)
def ping(at, g, f=1250.0, echoes=2):   # the SONAR PING: a clean sine with a long ring, a slight fall, and its echoes
    t = _t(1.6); y = np.sin(2 * np.pi * f * (1 - 0.01 * t) * t) * np.exp(-t / 0.45) * np.clip(t / 0.004, 0, 1)
    y += 0.15 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.2)
    for j in range(echoes + 1): place(y, at + j * 0.55, g * 0.45 ** j)
def pings(a, b, g, per=2.4, f=1250.0):   # regular sweeps of the sonar
    t = a
    while t < b - 0.3: ping(t, g * env_(t, a - 0.5, b + 0.5, 0.5), f, 1); t += per
def klaxon(at, g, n_=2, per=0.75):   # the DIVE KLAXON: "aaa-OOO-gah", a buzzy odd-harmonic stack gliding up
    for j in range(n_):
        t = _t(0.55); f = 200 * (1 + 0.5 * np.clip(t / 0.35, 0, 1) ** 0.7); ph = np.cumsum(f) / SR
        y = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 18, 2)) * np.clip(t / 0.02, 0, 1) * np.clip((0.55 - t) / 0.06, 0, 1)
        place(band(y, 150, 3500), at + j * per, g)
def chirp(at, g, f=1050.0, dur=0.1):   # the intercom chirp: two quick tones
    for j, ff in enumerate((f, f * 1.26)):
        t = _t(dur); place(np.sin(2 * np.pi * ff * t) * np.sin(np.pi * t / dur), at + j * dur, g)
def intercom(at, g):   # the INTERCOM: a switch click, a chirp, a soft electrical hum while it is open
    hitf('click', -1, at, 0.5 * g, 0.25, 200, 4500); chirp(at + 0.05, 0.35 * g)
def periscope(at, g, dur=1.0, up=True):   # the PERISCOPE SQUEAK: a hydraulic tonal hum gliding up (or down), the shaft squeak
    t = _t(dur); f = (80 + (70 if up else -30) * t / dur); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 12)) * np.clip(t / 0.08, 0, 1) * np.clip((dur - t) / 0.15, 0, 1)
    place(band(y, 60, 1500), at, 0.5 * g)
    place(squeak(900 if up else 800, min(0.5, dur * 0.6), 0.5 if up else -0.3), at + 0.08, 0.35 * g)
    place(knock(260, 0.2), at + dur - 0.05, 0.3 * g)   # it locks in place
# ---- tone-built world sounds
def drone_(a, b, g, f0=55.0, nh=12, wob=0.3, lo=30, hi=1200):   # a machine drone: a harmonic stack with a slow wobble
    if b - a < 0.2: return
    t = _t(b - a); f = f0 * (1 + 0.006 * np.sin(2 * np.pi * wob * t)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) / h for h in range(1, nh + 1)); place(fade(norm(band(y, lo, hi)), 0.4, 0.4), a, g)
def subhum(a, b, g=1.0, start=0.0, pipes=True):   # the sub's interior: a recorded room hum, the 60 Hz ship's hum, the
    # ventilation drone, pipe knocks now and then
    bedf('hum', 0, a, b, 0.7 * g, 60, 1500, start, 0.4); drone_(a, b, 0.05 * g, 60.0, 8, 0.2); drone_(a, b, 0.03 * g, 118.0, 6, 0.7, 80, 2000)
    if pipes:
        t = a + 0.6; j = 0
        while t < b - 0.3: place(knock(140 + 25 * (j % 3), 0.3), t, 0.12 * g); t += 1.7 + 0.4 * (j % 2); j += 1
def deep(a, b, g=1.0, start=0.0):   # the deep ocean: a muffled underwater rush, bubbles
    bedf('underwater', 0, a, b, 0.9 * g, 40, 1500, start, 0.5); bedf('bubbles', 0, a, b, 0.4 * g, 100, 2500, start + 3, 0.5)
def seasurf(a, b, g=1.0, start=0.0, gulls=1.0, wind=1.0):   # the sea surface: waves, wind, gulls
    bedf('sea', 0, a, b, 0.9 * g, 60, 3500, start, 0.5); bedf('wind', 1, a, b, 0.4 * g * wind, 80, 1500, start + 10, 0.5)
    if gulls: bedf('gulls', 0, a, b, 0.45 * g * gulls, 400, 4500, start + 5, 0.5)
def harbour(a, b, g=1.0, start=0.0, crowd=0.5):   # the 1960 harbour: the port, gulls, people
    bedf('port', 0, a, b, 0.8 * g, 80, 3500, start, 0.4); bedf('gulls', 1, a, b, 0.4 * g, 400, 4500, start + 8, 0.4)
    if crowd: bedf('crowd', 0, a, b, crowd * g, 150, 3500, start + 12, 0.4)
def tropic(a, b, g=1.0, start=0.0):   # Mactan: palms in the breeze, tropical birds, water lapping
    bedf('palms', 0, a, b, 0.6 * g, 100, 3500, start, 0.5); bedf('birds', 1, a, b, 0.55 * g, 600, 4500, start + 7, 0.5)
    bedf('water', 3, a, b, 0.5 * g, 60, 2500, start + 4, 0.5); bedf('parrot', 0, a, b, 0.2 * g, 500, 4500, start + 20, 0.5)
def clatter(a, b, g, seed=8):   # the mess: cups and plates clinking now and then, a tray knock
    rng = np.random.default_rng(seed); t = a + 0.2
    while t < b - 0.2: place(clink(rng.uniform(1500, 2600), 0.4), t, g * rng.uniform(0.4, 0.8)); t += rng.uniform(0.35, 0.8)
def breath(at, g, seed=51, dur=0.5, f0=(180, 210)):   # a breath in (a soft voiced "hhaa" rising)
    place(voiced(dur, f0, seed, 1, ((500, 200), (900, 300)), glide=0.4, fall=0.0, decay=0.7) * 0.6, at, g)
def oars(a, b, g, per=0.9):   # oars: a wooden knock in the rowlock, then the blade dipping
    t = a; j = 0
    while t < b - 0.3: place(knock(330, 0.15), t, 0.5 * g); hitf('water', -1, t + 0.15, 0.4 * g, 0.4, 80, 3000, j % 3); t += per; j += 1
def shiphorn(at, g, dur=1.4, f0=98.0):   # the warship's horn: a deep brassy stack
    t = _t(dur); y = sum(np.sin(2 * np.pi * h * f0 * t + h) / h ** 0.8 for h in range(1, 20)) * np.clip(t / 0.1, 0, 1) * np.clip((dur - t) / 0.3, 0, 1)
    place(band(y, 60, 2500) / 6, at, g)
def roar(at, g, dur=1.0):   # the COMIC sea-monster roar: a low wobbly voiced "rrraaah" gliding down, a silly vibrato
    t = _t(dur); f = 95 * (1 + 0.25 * np.sin(np.pi * t / dur) - 0.2 * t / dur + 0.06 * np.sin(2 * np.pi * 9 * t)); ph = np.cumsum(f) / SR
    y = np.zeros(len(t))
    for h in range(1, 30):
        fh = h * 95; y += (1 / h) * (1 + 3 * np.exp(-((fh - 650) / 220) ** 2) + 1.5 * np.exp(-((fh - 1100) / 250) ** 2)) * np.sin(2 * np.pi * h * ph)
    place(band(y * np.clip(t / 0.06, 0, 1) * np.clip((dur - t) / 0.25, 0, 1), 60, 3500) / 3, at, g)
def flash(at, g):   # a 1960 flashbulb: a camera click, a pop, a fading high whine (the flash recharging)
    hitf('camera', -1, at, 0.4 * g, 0.3, 200, 4500); place(pop(700, 0.08), at + 0.02, 0.3 * g)
    t = _t(0.6); place(np.sin(2 * np.pi * np.cumsum(2200 + 1400 * t / 0.6) / SR) * np.exp(-t / 0.25) * 0.15, at + 0.05, g)
def spark(at, g, seed=60): place(crackle(0.35, 26, 900, 4200, seed, 0.004), at, 0.6 * g); place(thump(110, 0.2), at, 0.3 * g)

# ---- HOOK (the deep: the huge sub gliding past through blue water, then a periscope rising out of a tropical sea): the
# underwater rush and bubbles, the sub's low engine passing (a whoosh by the lens), ONE SONAR PING on "world"; the sea
# surface from "one person" with the PERISCOPE rising
sa0, wd0, cm0, on0, se0 = WT(0, 'sail'), WT(0, 'world'), WT(0, 'coming'), WT(0, 'one'), WT(0, 'sees')
deep(0, on0 + 0.3, 1.1, 2.0); drone_(0.1, on0, 0.12, 41.0, 10, 0.15, 30, 600)
whoosh(sa0 + 0.6, 0.35, 0, 1.2, 2500); ping(wd0, 0.13); bubbles(cm0, 0.15, 5, 2, 350, 650)
seasurf(on0 - 0.2, B_(1) + 0.2, 0.7, 30.0, gulls=0.5)
periscope(on0 - 0.1, 0.5, 1.0); splash(on0 - 0.05, 0.18, 2, 0.5)
# ---- 1960 (the harbour, YOU up the gangway; then the bright control room): the port, gulls, a crowd, boots on the gangway
# and a sea bag thump; from "giant" the control room: hum, vents, a calm SONAR PING, switches clicking
ni1, sl1, gi1, sb1 = WT(1, 'nineteen'), WT(1, 'sailor'), WT(1, 'giant'), WT(1, 'submarine')
whoosh(B_(1) - 0.05, 0.3, 1, 0.8)
harbour(B_(1) - 0.1, gi1 + 0.3, 1.2, 5.0, 0.6); steps(ni1, gi1, 0.4, 0, 2.0); place(thump(90, 0.3), sl1 + 0.3, 0.25)
subhum(gi1 - 0.1, B_(2) + 0.2, 1.0, 10.0); ping(sb1, 0.11)
hitf('click', -2, gi1 + 0.3, 0.25, 0.2, 200, 4500); hitf('click', -3, sb1 + 0.2, 0.2, 0.2, 200, 4500)
# ---- SECRET (crates loaded past a TEST CRUISE sign; then the captain and the quartermaster over a sealed envelope): the
# harbour with crates thumping down, a rope creak; from "almost" the hushed cabin: the hum, the envelope paper rustle
cr2, tt2, al2, kn2, pl2 = WT(2, 'crew'), WT(2, 'test'), WT(2, 'almost'), WT(2, 'knows'), WT(2, 'plan')
harbour(B_(2) - 0.1, al2 + 0.2, 1.1, 30.0, 0.5)
place(knock(150, 0.3), cr2 + 0.2, 0.35); place(thump(85, 0.3), cr2 + 0.22, 0.3); place(knock(170, 0.3), tt2 + 0.1, 0.3); place(thump(80, 0.3), tt2 + 0.12, 0.3)
hitf('rope', -1, tt2 + 0.5, 0.25, 0.6, 150, 3500)
subhum(al2 - 0.1, B_(3) + 0.2, 0.9, 20.0, pipes=False); hitf('paper', -1, kn2, 0.35, 0.5, 200, 4000); hitf('paper', -2, pl2, 0.3, 0.5, 200, 4000)
# ---- NONSTOP (the captain on the intercom, the mess freezes then cheers): the INTERCOM click and chirp on "captain", the
# mess clatter stops on "announces", the DIVE KLAXON on "around", the crew CHEER on "nonstop"
cp3, an3, ar3, ns3, uw3 = WT(3, 'captain'), WT(3, 'announces'), WT(3, 'around'), WT(3, 'nonstop'), WT(3, 'underwater')
subhum(B_(3) - 0.1, B_(4) + 0.2, 0.8, 30.0); clatter(B_(3), an3, 0.18); bedf('crowd', 1, B_(3) - 0.1, an3, 0.35, 150, 3000, 4.0, 0.3)
intercom(cp3 - 0.1, 0.8); drone_(cp3, ar3, 0.025, 50.0, 6, 0.1, 40, 900)
klaxon(ar3 - 0.05, 0.22, 2, 0.7); cheer(ns3 + 0.05, 0.5, 0, 2.6); cheer(uw3, 0.3, 1, 1.8)
place(clink(2100, 0.6), ns3 + 0.3, 0.2); place(knock(200, 0.2), ns3 + 0.4, 0.2)   # a cup banged on the table
# ---- MAGELLAN (the glowing globe with the dotted route): the control room hum, SONAR PINGS stepping round the route, a soft
# chart paper slide, an old ship's timber creak and a sail flap on "Magellan"
fo4, rt4, mg4 = WT(4, 'follow'), WT(4, 'route'), WT(4, 'magellan')
subhum(B_(4) - 0.1, B_(5) + 0.2, 1.0, 40.0)
ping(fo4, 0.09, 1250, 0); ping(rt4, 0.1, 1400, 0); ping(mg4 - 0.3, 0.11, 1570, 1)
hitf('paper', -3, rt4, 0.25, 0.5, 200, 4000); hitf('creak', -1, mg4, 0.3, 0.6, 150, 3000); hitf('rope', -2, mg4 + 0.3, 0.2, 0.5, 150, 3500)
# ---- AWFUL DAY (sickbay; the engine room reactor alarm; the depth dial dies): the sickbay hum, the sailor groaning on
# "stones"; the engine room drone and the KLAXON-ALARM on "reactor", an alarm bell; the depth finder SPARKS and powers
# down on "dies"
aw5, st5, rc5, br5, df5, di5 = WT(5, 'awful'), WT(5, 'stones'), WT(5, 'reactor'), WT(5, 'breaks'), WT(5, 'finder'), WT(5, 'dies')
whoosh(B_(5) - 0.05, 0.25, 0, 0.7)
subhum(B_(5) - 0.1, rc5, 0.6, 50.0); bedf('hospital', 0, B_(5) - 0.1, rc5, 0.4, 100, 3500, 5.0, 0.3)
place(thump(60, 0.5), aw5, 0.25); wince(st5 + 0.1, 0.35); place(voiced(0.6, (150, 170), 55, 1, glide=0.1, fall=0.3, decay=0.6), st5 + 0.5, 0.2)
drone_(rc5 - 0.1, B_(6), 0.12, 46.0, 14, 0.5, 30, 1500); bedf('hum', 3, rc5 - 0.1, B_(6) + 0.1, 0.6, 60, 1500, 15.0, 0.3)
klaxon(br5 - 0.05, 0.2, 3, 0.62); hitf('alarm', 1, br5, 0.25, 1.4, 200, 4000)
spark(di5, 0.6); hitf('powerdown', -1, di5 + 0.05, 0.4, 1.0, 80, 4000); place(knock(500, 0.2), di5 + 0.1, 0.2)
# ---- SOUTH AMERICA (only the tower above big waves off a green coast; the sick sailor rowed to a grey warship): the sea,
# wind and gulls, a big wave splash on "waves", OARS from "rowed", the warship's deep HORN on "warship"
sa6, tw6, wv6, rw6, wr6 = WT(6, 'south'), WT(6, 'tower'), WT(6, 'waves'), WT(6, 'rowed'), WT(6, 'warship')
whoosh(B_(6) - 0.05, 0.3, 1, 0.9)
seasurf(B_(6) - 0.1, B_(7) + 0.2, 1.1, 40.0, gulls=0.8, wind=1.2)
splash(wv6, 0.35, -1, 1.0); splash(tw6 + 0.3, 0.2, 2, 0.6, 1)
oars(rw6, B_(7), 0.45); shiphorn(wr6, 0.35, 1.6)
# ---- MYSTERY (YOU in the bunk, a deep breath, "?"): the bunk room's quiet hum, a deep breath in on "breathe", a far
# SONAR PING; then near-silence (only the quiet hum, fading) from the end of the question to "see"
br7, mo7, ys = WT(7, 'breathe'), WT(7, 'months'), WT(8, 'see')
whoosh(B_(7) - 0.05, 0.2, 0, 0.6)
subhum(B_(7) - 0.1, B[7]['words'][-1]['e'] + 0.3, 0.45, 60.0, pipes=False); hitf('sheets', 1, B_(7) + 0.1, 0.2, 0.5, 200, 4000)
breath(br7, 0.25, 51, 0.7); ping(mo7, 0.07, 1250, 1)
# ---- SEE (the glowing reactor room; then the night sea, the snorkel mast up, air whooshing down): the reactor's warm
# hum and a soft ping, the night sea from "night", the snorkel mast raised with the PERISCOPE SQUEAK on "raise", the
# WHOOSH of air down the tube on "suck", happy breaths
nu8, ai8, ni8, rs8, sk8, fr8 = WT(8, 'nuclear'), WT(8, 'air'), WT(8, 'night'), WT(8, 'raise'), WT(8, 'suck'), WT(8, 'fresh')
drone_(ys - 0.05, ni8 + 0.2, 0.09, 55.0, 10, 0.4, 40, 1500); drone_(nu8, ni8 + 0.2, 0.04, 220.0, 4, 1.1, 150, 2000)
place(ding(1320, 0.3, 1.0), ai8, 0.05)
seasurf(ni8 - 0.15, B_(9) + 0.2, 0.55, 50.0, gulls=0, wind=0.8)
periscope(rs8 - 0.1, 0.55, 1.1); whoosh(sk8, 0.45, 1, 1.2, 3000); whoosh(fr8 + 0.1, 0.3, 2, 0.9, 2500)
breath(fr8 + 0.4, 0.2, 52, 0.5); breath(fr8 + 0.75, 0.16, 53, 0.45, (230, 260))
# ---- SNORKEL (a line of sailors sharing one long bendy snorkel): the sub hum, breaths IN TURN along the line, a comic
# rubber squeak of the bendy tube, a little pop on "snorkel"
lk9, wh9, pp9, bt9, sk9 = WT(9, 'like'), WT(9, 'whole'), WT(9, 'people'), WT(9, 'breathing'), WT(9, 'snorkel')
subhum(B_(9) - 0.1, B_(10) + 0.2, 0.5, 70.0, pipes=False)
for j, t0 in enumerate((wh9, pp9, bt9, bt9 + 0.35, sk9)): breath(t0 + 0.05, 0.2, 60 + j, 0.32, (170 + 25 * j, 200 + 25 * j))
place(squeak(700, 0.18, 0.6), pp9 + 0.3, 0.2); place(squeak(600, 0.2, -0.3), bt9 + 0.5, 0.18); place(pop(500, 0.12), sk9 + 0.4, 0.3)
# ---- MACTAN (DAY 37: palms, turquoise water, the monument; the fisherman in his canoe, the periscope pops up): palms,
# birds, lapping water, his paddle dipping; the PERISCOPE rising on "spots" (a splash), SONAR PINGS closing in, his gasp
hr10, kl10, fs10, cn10, sp10, pr10 = WT(10, 'halfway'), WT(10, 'killed'), WT(10, 'fisherman'), WT(10, 'canoe'), WT(10, 'spots'), WT(10, 'periscope')
whoosh(B_(10) - 0.05, 0.3, 0, 0.9)
tropic(B_(10) - 0.1, B_(11) + 0.2, 1.0, 10.0)
place(knock(420, 0.12), fs10 + 0.2, 0.2); hitf('water', -1, fs10 + 0.3, 0.25, 0.4, 80, 3000, 1); hitf('water', -1, cn10 + 0.1, 0.25, 0.4, 80, 3000, 2)
ping(kl10, 0.05, 1250, 0); ping(cn10 - 0.3, 0.07, 1250, 0)
periscope(sp10 - 0.1, 0.55, 0.9); splash(sp10 + 0.05, 0.25, 2, 0.6, 2); place(gasp(0.4, 15), pr10 + 0.4, 0.2)
# ---- PHOTOGRAPH (YOU at the periscope with a 1960 camera; the round view; his sea-monster thought bubble): inside the
# periscope well (hum), the periscope swung round (a short squeak), the CAMERA CLICK and film wind on "photograph"; a
# bubble pop and the COMIC ROAR on "sea monster"
ph11, th11, sm11, mn11 = WT(11, 'photograph'), WT(11, 'thinks'), WT(11, 'sea'), WT(11, 'monster')
subhum(B_(11) - 0.1, th11 + 0.2, 0.6, 80.0, pipes=False); place(squeak(820, 0.25, 0.2), B_(11) + 0.1, 0.2)
hitf('camera', -1, ph11 + 0.25, 0.5, 0.35, 200, 4500); hitf('camera', -2, ph11 + 0.6, 0.3, 0.4, 200, 4500)
tropic(th11 - 0.1, B_(12) + 0.2, 0.6, 30.0); place(pop(400, 0.15), th11, 0.3)
roar(sm11 + 0.05, 0.45, 1.1); splash(mn11 + 0.3, 0.2, 1, 0.5)
# ---- HOMECOMING (DAY 60: the harbour with crowds, flags and a band; the president at a podium): the INTERCOM chirp on
# "home", the harbour, the crowd and CHEERS, a ship's whistle; FLASHBULBS popping from "president", a paper rustle
tm12, hm12, pr12, wo12 = WT(12, 'two'), WT(12, 'home'), WT(12, 'president'), WT(12, 'world')
whoosh(B_(12) - 0.05, 0.3, 1, 0.9)
harbour(B_(12) - 0.1, B_(13) + 0.2, 1.0, 50.0, 0.9); intercom(tm12, 0.4)
cheer(hm12, 0.55, 2, 2.6); cheer(pr12 - 0.2, 0.3, 3, 2.0); hitf('whistle', 0, hm12 + 0.2, 0.2, 1.0, 200, 4000)
flash(pr12 + 0.1, 0.6); flash(pr12 + 0.5, 0.45); flash(wo12 - 0.1, 0.5); flash(wo12 + 0.3, 0.4)
hitf('paper', -4, wo12, 0.2, 0.5, 200, 4000)
# ---- IRONY (the fisherman telling his friends on the beach, arms wide, the sea-monster bubble): the beach (soft surf,
# palms, birds), a whoosh of his arms on "witness", the friends laughing, the comic ROAR again (smaller) on "sea monster"
mo13, wi13, th13, sm13 = WT(13, 'most'), WT(13, 'witness'), WT(13, 'thought'), WT(13, 'sea')
whoosh(B_(13) - 0.05, 0.25, 0, 0.8)
tropic(B_(13) - 0.1, B_(14) + 0.2, 0.8, 50.0); bedf('surf', 0, B_(13) - 0.1, B_(14) + 0.2, 0.5, 60, 3500, 10.0, 0.4)
whoosh(wi13 + 0.2, 0.25, 2, 0.6); roar(sm13 + 0.05, 0.3, 0.9)
place(laugh(1.2, 4, 9, (160, 300)), WT(13, 'monster') + 0.5, 0.18)
# ---- CTA (YOU at the periscope turning to the lens): the sub hum, the PERISCOPE raised once more, a last SONAR PING, a
# light pop on "months"
wd14, st14, mo14 = WT(14, 'would'), WT(14, 'stayed'), WT(14, 'months')
whoosh(B_(14) - 0.05, 0.25, 1, 0.7)
subhum(B_(14) - 0.1, D_ + 0.3, 0.7, 90.0); periscope(wd14 - 0.05, 0.35, 0.8); ping(st14, 0.08, 1250, 1)
place(pop(600, 0.12), mo14 + 0.3, 0.2)
# ---- mouth.json: per-frame voice level for each speaker that has a moving mouth (narrator only here: no speakers)
FPS = 30; nfr = int(D_ * FPS) + 2; v = pad(voice); spk = {}
for b_ in B:
    for w in b_['words']:
        sp_ = w.get('speaker') or 'narrator'
        if sp_ == 'narrator': continue
        arr = spk.setdefault(sp_, np.zeros(nfr))
        for fr_ in range(int(w['s'] * FPS), min(nfr, int(w['e'] * FPS) + 1)):
            a0, a1 = int(fr_ / FPS * SR), int((fr_ + 1) / FPS * SR); arr[fr_] = float(np.sqrt(np.mean(v[a0:a1] ** 2))) if a1 > a0 else 0
mouth = {'fps': FPS, 'speakers': {}}
for sp_, arr in spk.items():
    ref = np.percentile(arr[arr > 0], 95) if (arr > 0).any() else 1
    mouth['speakers'][sp_] = [round(float(min(1, x / ref)), 3) for x in arr]
json.dump(mouth, open(f'{here}/mouth.json', 'w'))
# ---- level and mix
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
venv = lp(np.abs(pad(voice)), 2400); duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
sfx = 0.24 * np.tanh(fx[:N] * 0.15 / 0.24)   # george 29 Nov: effects a little under the narration
mix = pad(voice) + pad(m) * 0.042 * duck + sfx
end = int(D_ * SR); k = int(0.12 * SR); mix[end - k:end] *= np.linspace(1, 0, k); mix[end:] = 0   # the video ends 0.3 s after the last word
# a zero-latency peak limiter (on the few transient peaks, mostly voice plosives and hits) so loudnorm reaches -14 LUFS under -1.5 dBTP
def tpk(x, k=4):   # per-sample true-peak magnitude (4x band-limited upsampling), so inter-sample overs get limited too
    X = np.fft.rfft(x); Y = np.zeros(len(x) * k // 2 + 1, complex); Y[:len(X)] = X
    return np.abs(np.fft.irfft(Y, len(x) * k) * k).reshape(-1, k).max(1)
ab = tpk(mix); thr = 0.27 * ab.max(); W = int(0.004 * SR)
pk_ = np.lib.stride_tricks.sliding_window_view(np.pad(ab, (W, W), mode='edge'), 2 * W + 1).max(1)[:len(mix)]   # look 4 ms both ways
gl_ = np.minimum(1, thr / (pk_ + 1e-9)); gl_ = np.minimum(gl_, np.convolve(gl_, np.ones(W) / W, 'same')); mix *= gl_
g = 1 / (tpk(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('effects RMS per beat (dB):', ' '.join(f'{i}:{db(sfx[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
if FELLBACK: print('fallbacks:', ', '.join(sorted(FELLBACK)))
if MISSING: print('WARNING: no recordings in', ', '.join(sorted(MISSING)), f'under {lib.root}: those cues were skipped (does EP/assets.txt fetch sfx-v1?)')
