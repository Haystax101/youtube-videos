"""Voice + suspense score + recorded CC0 sound design for "She hid in a bush to run the Boston Marathon" (035), at the
template levels (023 / 030-034): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music 0.042
ducked 55 % under the voice. Recordings come from the runners' library (release sfx-v1 via EP/assets.txt; SFX_ROOT
overrides assets/sfx), picked by duration rank (0 = longest: ambiences; -1 = shortest: single hits) and hits by their
loudest moment, never by file name. A cue whose folders are empty is skipped (listed at the end), never a crash. Every cue
is keyed to the narration's words (WT), so a new timeline.json (the Chatterbox voice) just needs a re-run; a word the
voice spells differently falls back to its beat's start with a warning.
No synthesised noise: built sounds are tonal (the runners' pack of footfalls, knocks and claps, typewriter keys and its
bell, a bus horn and engine whirr, voiced gasps, "hey" calls, panting and a wince, camera flash whines, bubbles, pops).
Recorded beds are band-limited under 4.5 kHz. Three signature motifs escalate through the story: the RUNNERS' PACK
(a faint patter behind the bush in the hook, the full pack streaming past on "run past", you running inside it through
the hoodie and blisters, the finish, a light jog of modern runners at the statue), the STARTING GUN (a far shot at the
hook's "start", the real gun at GO, a far modern start horn at the statue's "starting line") and CROWD CHEERS (a polite
ripple at the gun, the roadside crowd going wild on "wild", the biggest roar at the finish, warm applause at the statue).
Place beds: the spring village start (birds, murmuring crowd, a church bell), a dawn country road, the director's office
(clock, typewriter), the kitchen (clock, birds outside), the bus (engine rumble, road), race morning by the bush, the
pack on the road, the roadside crowd, the Boston finish, the quiet before the turn, the rulebook study, the pond, the press
scrum (murmur, camera shutters and flashes), the present-day start (street, birds, runners), the 1966 bush again.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here) and prints the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=35, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
voice = deess(voice, share=0.22, depth=0.4) * 10 ** ((-22.0 - vlevel(voice)) / 20)   # a firmer de-ess than 033: the draft "waves are twice as tall" ran 1 s of sibilants (hiss scan)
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
def footfall(f=110.0, bright=420.0):   # one running footfall on a road: a low body thud plus a short tonal slap
    return add(thump(f, 0.12) * 0.8, 0.45 * knock(bright, 0.06))
def pack(a, b, g, n_=8, cad=2.9, seed=1, rec=True, near=1.0):
    """the RUNNERS' PACK motif: n runners' footfalls (each runner its own cadence and pitch, tonal), plus a layer of
    recorded hard footsteps sped up into a patter; `near` (0-1) brightens and thickens it as the pack comes closer"""
    if b - a < 0.2: return
    rng = np.random.default_rng(seed)
    for r_ in range(n_):
        per = 1 / (cad * rng.uniform(0.92, 1.08)); t = a + rng.uniform(0, per); f = rng.uniform(85, 140); br = rng.uniform(320, 560) * (0.8 + 0.4 * near)
        gr = rng.uniform(0.5, 1.0)
        while t < b - 0.05:
            place(footfall(f * rng.uniform(0.97, 1.03), br * rng.uniform(0.95, 1.05)), t, g * gr * env_(t, a, b) * rng.uniform(0.75, 1.0))
            t += per * rng.uniform(0.96, 1.04)
    if rec:
        steps(a, b, 0.35 * g * near, 0, 4.0 + 3 * seed, 1.6); steps(a, b, 0.25 * g * near, 1, 9.0 + 2 * seed, 1.85)
def env_(t, a, b, f=0.4): return float(np.clip(min((t - a) / f, (b - t) / f, 1), 0, 1))
def gun(at, g, far=False):   # the STARTING GUN: a recorded crack (shortest thunder/impact hits) + a low tonal thump, with an echo
    hitf('impact', -1, at, (0.35 if far else 0.8) * g, 0.4, 60, 4500)
    hitf('thunder', -1, at + 0.005, (0.3 if far else 0.6) * g, 0.9 if far else 1.3, 60, 3500)
    place(thump(58 if far else 64, 0.45), at, (0.25 if far else 0.55) * g)
    place(band(reverb(np.pad(knock(900, 0.08), (0, SR)), SR, 1.4, 0.8), 200, 3500), at + 0.06, (0.08 if far else 0.15) * g)
def cheer(at, g, which=0, dur=2.0, nth=0): hitf('cheer', which, at, g, dur, 150, 3500, nth, pre=0.15)
def hey(at, g, seed=3, f0=(150, 190)):   # a runner calling "hey!": one voiced syllable, pitch up then down
    place(voiced(0.28, f0, seed, 1, ((600, 160), (1700, 300)), glide=0.3, fall=0.3, decay=0.6), at, g)
def pant(a, b, g, seed=10, per=0.55, f0=(120, 140)):   # breathy-but-voiced panting
    t = a; j = 0
    while t < b - 0.2: place(voiced(0.22, f0, seed + j, 1, glide=0.05, fall=0.2, decay=0.4), t, g); t += per; j += 1
def typekey(f=1400.0): return add(modal([f, f * 1.9, f * 3.1], [0.012, 0.008, 0.005], [1, 0.5, 0.3], 0.06, False), 0.6 * knock(240, 0.05))
def typing(a, b, g, seed=2):   # a 1960s typewriter: quick key clacks, a space bar thunk now and then
    rng = np.random.default_rng(seed); t = a
    while t < b - 0.05:
        place(typekey(rng.uniform(1200, 1700)), t, g * rng.uniform(0.6, 1.0))
        if rng.random() < 0.15: place(knock(180, 0.08), t + 0.05, g * 0.5)
        t += rng.uniform(0.08, 0.16)
def carriage(at, g): place(ding(2800, 0.3, 1.0), at, g * 0.5); place(knock(260, 0.12), at + 0.15, g * 0.6); place(knock(300, 0.1), at + 0.25, g * 0.4)
def honk(at, g, dur=0.45, f=(311.0, 392.0)):   # an old bus horn: two harmonic tones together
    t = _t(dur); y = sum(np.sin(2 * np.pi * h * fr * t) / h ** 0.9 for fr in f for h in range(1, 9) if h * fr < 3500)
    place(band(y * np.clip(t / 0.02, 0, 1) * np.clip((dur - t) / 0.05, 0, 1), 150, 3500) / 8, at, g)
def engine(a, b, g, f=46.0):   # a bus diesel: a low harmonic whirr with a slow wobble (tonal)
    if b - a < 0.3: return
    t = _t(b - a); fr = f * (1 + 0.02 * np.sin(2 * np.pi * 0.7 * t)); ph = np.cumsum(fr) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) / h ** 1.1 for h in range(1, 14)) * (1 + 0.25 * np.sin(2 * np.pi * f / 4 * t))
    place(fade(norm(band(y, 30, 1200)), 0.3, 0.3), a, g * 0.4)
def flash(at, g, nth=0):   # a press camera: a recorded shutter clack and a tonal flash whine
    hitf('camera', -2 - nth % 3, at, 0.5 * g, 0.35, 200, 4500, nth % 2)
    sw_ = _t(0.35); fr = 1600 + 1800 * (sw_ / 0.35) ** 0.7; y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * sw_ / 0.35) ** 2
    place(y, at - 0.3, 0.05 * g); place(knock(700, 0.06), at, 0.25 * g)
def wince(at, g): place(voiced(0.35, (230, 250), 21, 1, ((650, 160), (1200, 250)), glide=0.35, fall=0.4, decay=0.5), at, g)
def bubbles(at, g, n_=5, seed=4):   # fish bubbles: rising pops
    rng = np.random.default_rng(seed)
    for j in range(n_): place(pop(rng.uniform(500, 900), 0.08), at + j * rng.uniform(0.07, 0.12), g * rng.uniform(0.6, 1.0))
def village(a, b, g=1.0, start=0.0, crowd=1.0, birds=1.0):   # the Hopkinton start on a spring morning
    bedf('birds', 0, a, b, 0.9 * g * birds, 600, 4500, start, 0.5); bedf('crowd', 0, a, b, 0.85 * g * crowd, 150, 3500, start * 0.8 + 5, 0.5)
    bedf('wind', 3, a, b, 0.15 * g, 80, 1500, start + 10, 0.5)
def roadcrowd(a, b, g=1.0, start=0.0):   # spectators along a leafy road
    bedf('crowd', 1, a, b, 0.8 * g, 150, 3500, start, 0.4); bedf('birds', 2, a, b, 0.3 * g, 600, 4500, start + 7, 0.4)
def city(a, b, g=1.0, start=0.0):   # the Boston finish: a big crowd, street
    bedf('crowd', 0, a, b, 1.0 * g, 150, 3500, start, 0.4); bedf('street', 1, a, b, 0.4 * g, 80, 3000, start + 3, 0.4)

# ---- HOOK (the yellow bush at the start, men jogging past behind): spring birds, a murmuring crowd, a faint runners'
# pack; the bush rustles as you peek out on "sneaking" and duck back on "banned" (an official's "hm"); a far starting gun
# on "start" with a polite ripple of claps
sn, ba, hd, bu0, st0 = WT(0, 'sneaking'), WT(0, 'banned'), WT(0, 'hiding'), WT(0, 'bush'), WT(0, 'start')
village(0, B_(1) + 0.3, 1.0, 3.0); hitf('bell', 1, 0.3, 0.12, 2.0, 200, 3000)
pack(0.2, B_(1) + 0.2, 0.18, 5, 2.8, 1, rec=False, near=0.4)
rustle(sn - 0.1, 0.35, 0.6, 1, 0); rustle(ba + 0.1, 0.4, 0.5, 2, 1)
place(voiced(0.4, (105, 120), 5, 1, ((500, 150), (900, 200)), glide=0.1, fall=-0.15, decay=0.6), ba + 0.35, 0.15)   # "hm?"
rustle(hd, 0.25, 0.5, 3, 2); gun(st0, 0.8, far=True); claps(st0 + 0.2, 1.0, 0.15, 6, 14)
# ---- 1966: a dawn country road (birds, a soft wind, a farm far off), your own footsteps running; a page flutters on
# "Boston" (the poster on the wall)
dr, bo1 = WT(1, 'dream'), WT(1, 'boston')
whoosh(B_(1) - 0.05, 0.25, 0, 0.8)
bedf('birds', 1, B_(1) - 0.1, bo1 + 0.2, 1.0, 600, 4500, 20.0, 0.5); bedf('wind', 2, B_(1) - 0.1, bo1 + 0.2, 0.45, 80, 1500, 5.0, 0.5)
bedf('farm', 0, B_(1) - 0.1, bo1 + 0.2, 0.2, 150, 3000, 12.0, 0.5)
pack(B_(1), bo1, 0.3, 1, 2.8, 7, rec=False, near=0.6); pant(WT(1, 'sixty') , dr, 0.06, 30, 0.6, (190, 210))
bedf('clock', 0, bo1 - 0.1, B_(2) + 0.2, 0.25, 300, 4000, 3.0, 0.3); bedf('birds', 3, bo1 - 0.1, B_(2) + 0.2, 0.3, 600, 4500, 8.0, 0.3)
hitf('paper', -2, bo1 + 0.05, 0.3, 0.5, 200, 4000)
# ---- LETTER: the director's office (a clock, room tone, the typewriter clacking from "writes", the carriage bell);
# then your kitchen on "women" (a clock, birds outside), the letter's paper rustles open, a deflated sigh on "far"
wr, bk, wo, ab, fa = WT(2, 'writes'), WT(2, 'back'), WT(2, 'women'), WT(2, 'able'), WT(2, 'far')
whoosh(B_(2) - 0.05, 0.2, 1, 0.6)
bedf('clock', 1, B_(2) - 0.1, wo, 0.9, 300, 4000, 2.0, 0.3); bedf('hum', 1, B_(2) - 0.1, wo, 0.6, 60, 1500, 4.0, 0.3)
typing(wr, bk + 0.3, 0.45); carriage(bk + 0.35, 0.4); hitf('paper', -1, wo - 0.25, 0.35, 0.5, 200, 4000)
bedf('clock', 2, wo - 0.1, B_(3) + 0.2, 0.8, 300, 4000, 1.0, 0.3); bedf('birds', 4, wo - 0.1, B_(3) + 0.2, 0.7, 600, 4500, 30.0, 0.3)
hitf('paper', -3, ab, 0.3, 0.6, 200, 4000); place(voiced(0.6, (180, 200), 8, 1, glide=-0.1, fall=0.35, decay=0.5), fa + 0.35, 0.12)
# ---- BUS (four days across the country): the engine rumble and road roll, a horn on "bus", wind past the window, the
# bus rocking (creaks); a determined thump on "anyway"
bs, cr, fo, an3 = WT(3, 'bus'), WT(3, 'country'), WT(3, 'four'), WT(3, 'anyway')
whoosh(B_(3) - 0.05, 0.3, 0, 0.8)
bedf('truck', 0, B_(3) - 0.1, B_(4) + 0.2, 0.8, 40, 2500, 15.0, 0.4); bedf('tyre', 0, B_(3) - 0.1, B_(4) + 0.2, 0.45, 60, 2500, 8.0, 0.4)
engine(B_(3) - 0.1, B_(4) + 0.2, 0.5); bedf('wind', 1, cr, B_(4) + 0.2, 0.3, 100, 2000, 6.0, 0.4)
honk(bs, 0.3); bedf('creak', 2, fo - 0.2, an3 + 0.4, 0.3, 150, 3000, 4.0, 0.2)
# ---- BUSH (race morning by the start): village bed, the crowd gathering, a church bell; you push into the bush on "hide"
# and settle on "bush" (rustles); shorts and hoodie shown: a cloth rustle on "brother's" and "hoodie"
rd, hi4, bu4, brt, ho4 = WT(4, 'race'), WT(4, 'hide'), WT(4, 'bush'), WT(4, "brother's"), WT(4, 'hoodie')
whoosh(B_(4) - 0.05, 0.3, 1, 0.7)
village(B_(4) - 0.1, B_(5) + 0.2, 1.0, 40.0, crowd=1.2); hitf('bell', 0, rd, 0.15, 2.5, 200, 3000)
rustle(hi4 - 0.05, 0.45, 0.7, 1, 2); rustle(bu4 + 0.1, 0.35, 0.6, 2, 3); rustle(brt, 0.2, 0.4, 3, 4); rustle(ho4, 0.25, 0.5, 1, 5)
# ---- JOIN (GO): the STARTING GUN on the beat start, a cheer ripple; the full PACK streams past the bush from "half";
# you burst out of the bush on "jump" (a big rustle, whoosh) and your feet join the pack on "join"
wh5, ha, ru5, ju, jo = WT(5, 'when'), WT(5, 'half'), WT(5, 'run'), WT(5, 'jump'), WT(5, 'join')
gun(B_(5) - 0.02, 1.0); cheer(B_(5) + 0.15, 0.3, 2, 1.8)
village(B_(5) - 0.1, B_(6) + 0.2, 0.8, 60.0, crowd=1.3)
pack(wh5 + 0.2, ju + 0.1, 0.45, 12, 2.9, 2, near=0.9)
rustle(ju - 0.08, 0.6, 0.7, 1, 6); whoosh(ju, 0.35, -1, 0.5); place(thump(80, 0.3), ju + 0.25, 0.3)
pack(jo - 0.05, B_(6) + 0.2, 0.45, 10, 3.0, 3, near=1.0)
# ---- MEN: running inside the pack (feet, breathing), two men glance across: a surprised "oh" on "notice", a friendly
# "hey" and a pat on the back on "promise"; the roadside crowd starts
no6, pr6, th6 = WT(6, 'notice'), WT(6, 'promise'), WT(6, 'throw')
pack(B_(6) - 0.1, B_(7) + 0.2, 0.42, 10, 3.0, 4, near=1.0); roadcrowd(B_(6) - 0.1, B_(7) + 0.2, 0.6, 5.0)
pant(B_(6) + 0.2, B_(7), 0.05, 40, 0.65)
place(gasp(0.4, 8), no6 + 0.1, 0.2); hey(pr6 - 0.1, 0.25, 5); place(knock(300, 0.1), pr6 + 0.35, 0.25)
hey(th6 + 0.3, 0.15, 6, (170, 200))
# ---- HOODIE: the hoodie pulled off over your head on "pull" (cloth whoosh), and the CROWD GOES WILD on "wild": big
# cheers, claps, whoops over the pack
pu, wi = WT(7, 'pull'), WT(7, 'wild')
pack(B_(7) - 0.1, B_(8) + 0.2, 0.4, 10, 3.0, 5, near=1.0); roadcrowd(B_(7) - 0.1, wi, 0.8, 15.0)
rustle(pu, 0.5, 0.6, 2, 7); whoosh(pu + 0.1, 0.3, -2, 0.5)
cheer(wi - 0.05, 0.6, 0, 3.0); cheer(wi + 0.3, 0.4, 1, 2.5, 1); claps(wi + 0.1, 2.2, 0.3, 7, 34)
bedf('crowd', 1, wi, B_(8) + 0.3, 1.1, 150, 3500, 25.0, 0.3)
# ---- BLISTERS: closer, heavier footfalls (a slap of each shoe), a wince on "bleeding", your heartbeat, the crowd behind
ri8, bl, kp = WT(8, 'rip'), WT(8, 'bleeding'), WT(8, 'keep')
whoosh(B_(8) - 0.05, 0.2, 1, 0.6)
roadcrowd(B_(8) - 0.1, B_(9) + 0.2, 0.6, 40.0); pack(B_(8) - 0.1, B_(9) + 0.2, 0.3, 6, 3.0, 6, near=0.8)
t = B_(8) + 0.05; j = 0
while t < B_(9):   # your own shoes slapping the road, close
    place(footfall(95, 380 + 30 * (j % 2)), t, 0.4); t += 1 / 2.9; j += 1
place(knock(220, 0.12), ri8, 0.3); wince(bl + 0.1, 0.25); heartbeat(bl, kp + 0.3, 0.3, 140)
pant(kp - 0.2, B_(9), 0.08, 50, 0.4, (200, 225))
# ---- FINISH (Boston): the biggest CHEER on "finish", the big city crowd, claps; the race clock ticks on "hours", a bell
# on "two thirds"; men behind you panting as they finish
fi, hr, tw, mn = WT(9, 'finish'), WT(9, 'hours'), WT(9, 'two'), WT(9, 'men')
whoosh(B_(9) - 0.05, 0.3, 0, 0.8)
city(B_(9) - 0.1, B_(10) + 0.2, 0.9, 10.0); pack(B_(9), fi + 0.3, 0.3, 4, 3.0, 8, near=0.9)
cheer(fi - 0.05, 0.7, 4, 3.5); cheer(fi + 0.4, 0.45, 3, 3.0, 1); claps(fi + 0.2, 2.8, 0.35, 8, 44)
for j in range(4): place(tick(2500 if j % 2 else 2100), hr + 0.25 * j, 0.25)
hitf('bell', 3, tw, 0.2, 2.0, 200, 3000); pack(tw, B_(10), 0.25, 5, 2.6, 9, rec=False, near=0.6); pant(mn - 0.2, B_(10) + 0.2, 0.07, 60, 0.5, (110, 135))
# ---- MYSTERY: a puzzled runner after the race: the finish crowd fades down, panting, a "?" pop on "run"; it thins to
# near-silence (a soft breeze, a bird) just before "You see"
ho, su, rn = WT(10, 'how'), WT(10, 'supposedly'), WT(10, 'run')
city(B_(10) - 0.1, su, 0.9, 30.0); bedf('wind', 4, su - 0.2, WT(11, 'see') + 0.3, 0.45, 80, 1500, 20.0, 0.4)
pant(ho, su, 0.06, 70, 0.6, (110, 135)); place(knock(240, 0.15), ho + 0.3, 0.12)
place(pop(500, 0.12), rn + 0.2, 0.3); place(pop(750, 0.1), rn + 0.32, 0.25)
# ---- SEE (the rulebook): a quiet study (a clock, a low room hum); an old book thumps down on "rule", pages turn, a STAMP
# on "never" ("WOMEN: NO"); a blank chart: a pencil tap on "nobody", a shrug "hm" on "try"
ys, rl, ne, nb, tr11 = WT(11, 'see'), WT(11, 'rule'), WT(11, 'never'), WT(11, 'nobody'), WT(11, 'try')
bedf('clock', 0, ys, B_(12) + 0.2, 0.7, 300, 4000, 10.0, 0.4); bedf('hum', 2, ys, B_(12) + 0.2, 0.5, 60, 1500, 5.0, 0.4)
bedf('birds', 3, ys, B_(12) + 0.2, 0.35, 600, 4500, 50.0, 0.4)   # a window onto the spring outside
place(thump(90, 0.3), rl, 0.3); place(knock(200, 0.2), rl + 0.02, 0.3); hitf('paper', -4, rl + 0.2, 0.25, 0.6, 200, 4000)
hitf('stamp', -1, ne, 0.5, 0.5, 60, 4000); place(thump(80, 0.4), ne, 0.35)
for j in range(3): place(knock(1100, 0.04), nb + 0.12 * j, 0.15)
place(voiced(0.4, (115, 125), 9, 1, glide=0.2, fall=0.1, decay=0.6), tr11 + 0.2, 0.15)
# ---- ANALOGY (the pond): water lapping, birds, a frog-ish croak; the NO SWIMMING sign is planted on "banning" (wood
# knocks), bubbles from the indignant fish on "fish", a small splash on "swimming", a pop on "water"
bn, fs, sw, wa = WT(12, 'banning'), WT(12, 'fish'), WT(12, 'swimming'), WT(12, 'water')
whoosh(B_(12) - 0.05, 0.25, 0, 0.7)
bedf('water', 0, B_(12) - 0.1, B_(13) + 0.2, 0.85, 60, 2500, 30.0, 0.4); bedf('birds', 5, B_(12) - 0.1, B_(13) + 0.2, 0.5, 600, 4500, 2.0, 0.4)
bedf('forest', 0, B_(12) - 0.1, B_(13) + 0.2, 0.3, 100, 3000, 15.0, 0.4)
for j in range(3): place(knock(210 - 15 * j, 0.15), bn + 0.1 + 0.16 * j, 0.35)
bubbles(fs + 0.1, 0.3); hitf('bubbles', -1, fs + 0.05, 0.25, 0.8, 100, 4000)
hitf('splash', -1, sw + 0.1, 0.3, 0.5, 80, 4500); bubbles(wa + 0.15, 0.25, 3, 5); place(pop(650, 0.12), wa + 0.4, 0.25)
# ---- DIRECTOR (the press scrum): a crowd of reporters murmuring, pencils scratching; camera shutters and FLASHES on
# "papers", "such", "marathon"; a newspaper snaps open on "woman"
pa, su13, ma13, wm = WT(13, 'papers'), WT(13, 'such'), WT(13, 'marathon'), WT(13, 'woman')
whoosh(B_(13) - 0.05, 0.3, 1, 0.7)
bedf('tavern', 1, B_(13) - 0.1, wm, 1.0, 150, 3500, 12.0, 0.4); bedf('street', 2, B_(13) - 0.1, B_(14) + 0.2, 0.35, 80, 3000, 9.0, 0.4)
for j, w0 in enumerate((pa, su13, ma13)): flash(w0 + 0.05, 0.9, j)
for j in range(4): place(squeak(1500 + 100 * j, 0.06, 0.4), WT(13, 'tells') + 0.08 * j, 0.08)
hitf('paper', 0, wm - 0.05, 0.45, 0.6, 200, 4000, 0)
# ---- IRONY (60 years later, the modern start): street life, birds, modern runners' light PACK jogging past; a far start
# horn/gun on "starting line"; a phone camera click on "statue"; warm applause; one last leaf rustle at the bush on "bush"
si, stt, li14, bu14 = WT(14, 'sixty'), WT(14, 'statue'), WT(14, 'line'), WT(14, 'bush')
whoosh(B_(14) - 0.05, 0.3, 0, 0.9)
bedf('street', 0, B_(14) - 0.1, B_(15) + 0.2, 0.7, 80, 3000, 20.0, 0.4); bedf('birds', 2, B_(14) - 0.1, B_(15) + 0.2, 0.6, 600, 4500, 40.0, 0.4)
bedf('crowd', 3, B_(14) - 0.1, B_(15) + 0.2, 0.4, 150, 3500, 5.0, 0.4)
pack(si + 0.3, B_(15), 0.25, 5, 2.7, 10, near=0.7)
hitf('camera', -1, stt + 0.1, 0.3, 0.3, 200, 4500); gun(li14 - 0.05, 0.6, far=True); claps(li14 + 0.2, 1.8, 0.2, 9, 26)
cheer(li14 + 0.15, 0.2, 5, 2.0); rustle(bu14 + 0.1, 0.25, 0.6, 2, 8)
# ---- CTA (1966, you peek out of the yellow bush): the village start again, the faint pack, a rustle as you peek out,
# a light pop on "comments"
ru15, cm = WT(15, 'rule'), WT(15, 'comments')
whoosh(B_(15) - 0.05, 0.25, 1, 0.7)
village(B_(15) - 0.1, D_ + 0.3, 0.9, 70.0); pack(B_(15), D_ + 0.2, 0.15, 4, 2.8, 11, rec=False, near=0.4)
rustle(ru15 - 0.1, 0.35, 0.6, 1, 9); place(pop(600, 0.12), cm + 0.15, 0.2)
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
