"""Voice + epic score + recorded CC0 sound design for "The biggest secret in baseball is mud" (043), at the template levels
(023 / 030-038): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music 0.042 ducked 55 % under
the voice. Recordings come from the runners' library (release sfx-v1 via EP/assets.txt; SFX_ROOT overrides assets/sfx),
picked by duration rank (0 = longest: ambiences; -1 = shortest: single hits) and hits by their loudest moment, never by file
name. A cue whose folders are empty is skipped (listed at the end), never a crash. Every cue is keyed to the narration's
words (WT), so a new timeline.json (the Chatterbox voice) just needs a re-run; a word the voice spells differently falls
back to a prefix match, then its beat's start, with a warning.
No synthesised noise: built sounds are tonal (the bat crack's wood modes, the glove pop, the squelch's wet bloops and
bubble pops, frogs, crickets, the gasp and grumble voices, jar lids and glass, crates, the bucket, shutters' ticks, the
camera servo whirr, tracking beeps, pennant pops, sand-grain crackle, the soundfont ballpark organ, the warm sting).
Recorded beds are band-limited under 4.5 kHz (clicks under 6 kHz).
Three signature motifs: the BAT CRACK (hook, 1938, the 1950s "majors"), the GLOVE POP (the new ball, warm-up catches, the
test catch on "perfect", the grip, the modern pitch) and the escalating MUD SQUELCH (the hook rub, the creek's pudding, the
scoop, the dugout rubs, the sticky clay, the shovel, and the biggest on the final bucket of "mud").
Place beds: the ballpark (crowd, calls, warm-up glove pops; the organ from the 1950s on), the hushed 1920 park, the
umpires' room (hum, muffled crowd, clock), the creek (water, birds, leaves, frogs, crickets), the lab-quiet microscope, the
clubhouse (chatter, hum, lockers), the modern stadium (big crowd, cheers, organ). No umpire voice calls (none in the library).
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here) and prints the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=43, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def _w(s): return s.replace('’', "'").replace('-', '').strip('.,!?:;"“”').lower()
def WT(bi, word, n=1, end=False):
    ws = B[bi]['words']
    for exact in (True, False):
        c = 0
        for w in ws:
            x = _w(w['w'])
            if x == word.lower() or (not exact and len(word) >= 4 and x.startswith(word.lower()[:5])):
                c += 1
                if c == n: return w['e'] if end else w['s']
    print(f'mixep: WARNING word {word!r} (n={n}) not in beat {bi}; using the beat start', file=sys.stderr)
    return ws[0]['s']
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
CUE = 0.6  # all cue gains: tools/qa.py measures the voice 8.5 LU over music + effects (george's balance; QA wants >= 8)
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
E__ = lambda i: B[i]["words"][-1]["e"]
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
def drone_(a, b, g, f0=55.0, nh=12, wob=0.3, lo=30, hi=1200, ramp=None):   # a machine drone: a harmonic stack, slow wobble
    if b - a < 0.2: return
    t = _t(b - a); f = f0 * (1 + 0.006 * np.sin(2 * np.pi * wob * t)) * (1 if ramp is None else 1 + ramp * t / (b - a)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) / h for h in range(1, nh + 1)); place(fade(norm(band(y, lo, hi)), 0.4, 0.4), a, g)
def crickets(a, b, g, seed=31):   # crickets: trains of short tonal chirps around 4 kHz, a few insects out of step
    rng = np.random.default_rng(seed)
    for v in range(3):
        f = rng.uniform(3800, 4300); per = rng.uniform(0.45, 0.7); t = a + rng.uniform(0, per)
        while t < b - 0.1:
            e = env_(t, a, b, 0.4)
            for p in range(3): tt = _t(0.018); place(np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / 0.018), t + p * 0.03, 0.12 * g * e)
            t += per * rng.uniform(0.9, 1.1)
def sting(at, g):   # the light warm sting: a soft bell chord (D major add 6), shimmering out
    for j, f in enumerate((587.3, 740.0, 880.0, 1174.7)): place(ding(f, 0.3, 1.6), at + j * 0.06, g * (0.5 if j < 3 else 0.35))
# ---- the signature motifs
def crack(at, g, cheer_=0.0, seed=1):   # the BAT CRACK: a hard ash-wood crack (bright wood modes, a tonal click, a low body
    # thump) layered on a recorded sharp hit and a recorded timber crack, a crowd roar after it if cheer_
    place(modal([1180, 1720, 2490, 3310], [0.035, 0.024, 0.016, 0.01], [1, 0.7, 0.45, 0.25], 0.35), at, 0.75 * g)
    place(thump(115, 0.14), at, 0.5 * g); hitf('impact', -1, at, 0.55 * g, 0.25, 120, 4500, pre=0.01)
    hitf('crash', 1, at, 0.3 * g, 0.18, 300, 4500, pre=0.01)
    if cheer_: cheer(at + 0.15, cheer_, seed % 3, 2.2)
def glove(at, g, seed=0):   # the GLOVE POP: a ball smacking into a leather mitt: a low tight pop, leather modes, a soft slap
    rng = np.random.default_rng(seed + 70); f = rng.uniform(0.93, 1.07)
    place(thump(150 * f, 0.1), at, 0.9 * g); place(modal([430 * f, 780 * f, 1150 * f], [0.018, 0.011, 0.007], [1, 0.5, 0.3], 0.12), at, 0.6 * g)
    hitf('impact', -1, at, 0.4 * g, 0.12, 80, 2500, r=0.75, pre=0.005)
def blorp(f0=260.0, f1=110.0, dur=0.22):   # a wet bloop: a falling harmonic glide (the squelch's tonal body)
    t = _t(dur); fr = f0 + (f1 - f0) * (t / dur) ** 0.6; ph = np.cumsum(fr) / SR
    return sum(np.sin(2 * np.pi * h * ph) / h ** 1.2 for h in range(1, 6)) * np.sin(np.pi * t / dur) ** 0.7 / 2
def squelch(at, g, size=1.0, seed=0):   # the MUD SQUELCH (the escalating signature): a recorded slime / squelch slice,
    # a tonal wet bloop under it and a couple of tiny bubble pops; size grows it (longer, lower, wetter)
    rng = np.random.default_rng(seed + 90)
    hitf('eel', 2 + seed % 2, at, 0.55 * g * min(1.4, size), 0.3 + 0.25 * size, 80, 3800, nth=seed % 3, r=rng.uniform(0.85, 1.1) / max(0.8, size ** 0.3))
    place(blorp(rng.uniform(240, 320) / size ** 0.4, rng.uniform(90, 130) / size ** 0.3, 0.16 + 0.12 * size), at + 0.02, 0.35 * g * min(1.5, size))
    for j in range(int(1 + size * 1.5)): place(pop(rng.uniform(380, 700), 0.06), at + 0.08 + j * rng.uniform(0.05, 0.09), 0.18 * g)
def rub(a, b, g, per=0.24, seed=0):   # rubbing mud into a ball: short squelchy strokes back and forth, a leather squeak now and then
    rng = np.random.default_rng(seed + 50); t = a; j = 0
    while t < b - 0.1:
        hitf('eel', 2 + j % 2, t, 0.35 * g, per * 0.8, 120, 3500, nth=j % 4, r=1.25)
        place(blorp(rng.uniform(300, 380), rng.uniform(180, 230), per * 0.6), t, 0.12 * g)
        if j % 3 == 2: place(squeak(rng.uniform(900, 1200), 0.1, 0.2), t + per * 0.4, 0.06 * g)
        t += per * rng.uniform(0.9, 1.1); j += 1
# ---- tone-built and recorded world sounds
def frogs(a, b, g, seed=61):   # frogs: two green frogs' "gunk" croaks (a pulsed low harmonic tone) and a peeper's chirp
    rng = np.random.default_rng(seed)
    for v, (f0, per) in enumerate(((150.0, 1.7), (205.0, 2.3))):
        t = a + rng.uniform(0.2, 1.0)
        while t < b - 0.4:
            d0 = rng.uniform(0.18, 0.3); tt = _t(d0); fr = f0 * (1 - 0.1 * tt / d0); ph = np.cumsum(fr) / SR
            y = sum(np.sin(2 * np.pi * h * ph) * (1 + 2 * np.exp(-((h * f0 - 600) / 250) ** 2)) / h for h in range(1, 12))
            y *= (0.55 + 0.45 * np.sin(2 * np.pi * 28 * tt)) * np.sin(np.pi * tt / d0) ** 0.5
            place(band(y, 80, 2500) / 6, t, g * env_(t, a, b, 0.3)); t += per * rng.uniform(0.8, 1.3)
    t = a + 0.5
    while t < b - 0.3:   # a spring peeper: a short rising whistle
        tt = _t(0.09); ph = np.cumsum(2600 + 500 * tt / 0.09) / SR; place(np.sin(2 * np.pi * ph) * np.sin(np.pi * tt / 0.09), t, 0.05 * g * env_(t, a, b, 0.3))
        t += rng.uniform(1.4, 2.6)
def creek(a, b, g=1.0, start=0.0, frogs_=True):   # the sunny South Jersey creek: running water, birdsong, leaves, frogs, crickets
    bedf('water', 0, a, b, 0.8 * g, 60, 3500, start, 0.6); bedf('water', 2, a, b, 0.35 * g, 100, 3500, start + 4, 0.6)
    bedf('birds', 0, a, b, 0.55 * g, 600, 4500, start, 0.6); bedf('forest', 2, a, b, 0.3 * g, 100, 3500, start + 7, 0.6)
    if frogs_: frogs(a, b, 0.5 * g, int(start) + 61)
    crickets(a, b, 0.45 * g, int(start) + 31)
_SF2 = []
def organ(a, b, g, seed=0):   # the ballpark organ (soundfont drawbar organ): little D-major rally runs across the park, in
    # the score's key, distant (band-limited, reverberant)
    if b - a < 0.6: return
    if not _SF2:
        from sf2 import SoundFont; _SF2.append(SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR))
    sfx_ = _SF2[0]; rng = np.random.default_rng(seed + 80); y = np.zeros(int((b - a + 2) * SR)); st = 0.17
    phr = ([62, 66, 69, 74, 0, 69, 74], [74, 73, 71, 69, 66, 69], [69, 71, 74, 78, 74, 0, 78], [57, 62, 66, 69, 66, 62])
    t = 0.2
    while t < b - a - 0.8:
        for j, k in enumerate(phr[rng.integers(len(phr))]):
            if k and t + j * st < b - a - 0.3:
                x = sfx_.note(16, k, 100, st * 1.1); s = int((t + j * st) * SR); e = min(len(y), s + len(x)); y[s:e] += x[: e - s]
        t += st * 7 + rng.uniform(0.6, 1.4)
    y = reverb(y, SR, 1.8, 0.35)[: int((b - a) * SR)]; place(fade(norm(band(y, 150, 3500)), 0.3, 0.4), a, g * 0.4)
def ballpark(a, b, g=1.0, start=0.0, which=0, organ_=False, pops=True, seed=0):   # a sunny ballpark: the crowd's murmur and
    # calls, now and then a glove pop from warm-up catches and the organ (from the 1940s)
    bedf('crowd', which, a, b, 0.75 * g, 120, 3500, start, 0.5); bedf('cheer', 3, a, b, 0.25 * g, 150, 3500, start + 3, 0.5)
    bedf('wind', 5, a, b, 0.2 * g, 80, 1500, start + 9, 0.5)
    if organ_: organ(a, b, 0.6 * g, seed)
    if pops:
        rng = np.random.default_rng(seed + 33); t = a + rng.uniform(0.6, 1.2)
        while t < b - 0.3: glove(t, 0.18 * g, seed + int(t * 7)); t += rng.uniform(1.3, 2.2)
def gasp(at, g, n_=7, seed=5):   # a hushed crowd gasp: many voices on an "oh", rising then falling away
    place(voiced(0.9, (130, 330), seed, n_, ((650, 200), (1050, 260)), glide=0.12, fall=0.25, decay=0.5) / n_, at, g)
def grumble(at, g, seed=13):   # an umpire grumbling: two low voiced "mmrh" syllables
    place(voiced(0.45, (105, 120), seed, 1, ((450, 150), (900, 260)), glide=0.08, fall=0.25, decay=0.6), at, g)
    place(voiced(0.6, (95, 110), seed + 1, 1, ((500, 150), (850, 260)), glide=0.05, fall=0.35, decay=0.6), at + 0.45, 0.9 * g)
def yuck(at, g): place(voiced(0.5, (160, 180), 17, 1, ((550, 180), (1500, 300)), glide=-0.1, fall=0.25, decay=0.55), at, g)
def spit(at, g):   # tobacco spit: a lip "pt" pop, a wet gob, a small plop on the ball
    place(pop(1100, 0.04), at, 0.4 * g); place(blorp(520, 300, 0.1), at + 0.03, 0.3 * g)
    hitf('splash', 2, at + 0.12, 0.35 * g, 0.2, 200, 3500, r=1.4); squelch(at + 0.12, 0.4 * g, 0.4, 7)
def polish(at, g):   # shoe polish: the tin lid popping off, a brush rubbing (cloth strokes), a little squeak
    place(clink(2300, 0.25), at, 0.25 * g); place(knock(700, 0.06), at, 0.3 * g)
    for j in range(4): hitf('sheets', 5, at + 0.2 + j * 0.16, 0.35 * g, 0.14, 300, 4000, nth=j % 3, r=1.3)
    place(squeak(1250, 0.12, 0.3), at + 0.55, 0.08 * g)
def scoop(at, g, seed=0):   # field dirt scooped: a gravelly crunch
    hitf('footsteps_forest', 2, at, 0.5 * g, 0.3, 100, 4000, nth=seed % 4); place(knock(240, 0.1), at, 0.2 * g)
def scratch(at, g, seed=5): place(crackle(0.35, 22, 1400, 4000, seed, 0.003), at, 0.35 * g)
def lid(at, g, n_=5, glass=True):   # a jar lid twisted: ratchety thread ticks, then the glass rings
    for j in range(n_): place(tick(1500 + 120 * (j % 2)), at + j * 0.045, 0.35 * g); place(knock(900, 0.04), at + j * 0.045, 0.12 * g)
    if glass: place(clink(1650, 0.6), at + n_ * 0.045 + 0.03, 0.25 * g); place(clink(2480, 0.4), at + n_ * 0.045 + 0.05, 0.12 * g)
def jar(at, g):   # a glass jar set down: a low knock and a ring
    place(knock(260, 0.15), at, 0.5 * g); place(clink(1500, 0.6), at, 0.3 * g); place(clink(2300, 0.4), at + 0.01, 0.15 * g)
def crate(at, g, seed=0):   # a wooden crate of jars thudding down: a heavy wooden body, a recorded thud, the jars clinking inside
    rng = np.random.default_rng(seed + 40); f = rng.uniform(0.9, 1.1)
    place(thump(80 * f, 0.4), at, 0.9 * g); place(modal([210 * f, 470 * f, 830 * f], [0.07, 0.04, 0.02], [1, 0.6, 0.3], 0.4), at, 0.45 * g)
    hitf('impact', 2, at, 0.4 * g, 0.4, 60, 3000, pre=0.01)
    for j in range(3): place(clink(rng.uniform(1500, 2400), 0.3), at + 0.03 + j * 0.04, 0.08 * g)
def shovel(at, g, seed=0):   # a shovel biting into creek mud: the blade's dull scrape-ring, a gravelly crunch, a squelch
    place(clang(rng_f(seed, 520, 640), 0.3), at, 0.12 * g); hitf('footsteps_forest', 1, at, 0.4 * g, 0.25, 100, 3800, nth=seed % 4)
    squelch(at + 0.08, 0.6 * g, 0.9, seed + 3)
def rng_f(seed, lo, hi): return float(np.random.default_rng(seed + 300).uniform(lo, hi))
def bucket(at, g): place(clang(235, 1.0), at, 0.4 * g); place(thump(90, 0.3), at, 0.6 * g); place(clang(470, 0.5), at + 0.01, 0.15 * g)
def shutter(at, g, n_=1, which=0):   # a camera shutter: a recorded shutter click layered on a tonal two-blade tick
    for j in range(n_):
        t = at + j * 0.11; hitf('camera', which + j % 2, t, 0.35 * g, 0.12, 300, 6000, nth=j % 3, pre=0.005)
        place(tick(3100.0), t, 0.3 * g); place(tick(2200.0), t + 0.035, 0.25 * g)
def whirr(a, b, g):   # high-speed camera rigs: a servo whirr gliding up (a harmonic tone) over a recorded projector whirr
    if b - a < 0.2: return
    t = _t(b - a); f = (620 + 380 * np.clip(t / 0.5, 0, 1)) * (1 + 0.01 * np.sin(2 * np.pi * 9 * t)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph) / h ** 1.5 for h in range(1, 6)); place(fade(norm(band(y, 300, 4000)), 0.08, 0.2), a, 0.08 * g)
    bedf('projector', 2, a, b, 0.6 * g, 200, 4000, 5.0, 0.15)
def beeps(at, g, n_=3, f=1480.0, per=0.16): [place(ding(f * (1 + 0.12 * (j == n_ - 1)), 0.2, 0.18), at + j * per, 0.18 * g) for j in range(n_)]
def pennants(a, b, g, n_=6, seed=0):   # pennants lighting up one by one: rising soft pops and little dings
    for j in range(n_): t = a + (b - a) * j / max(1, n_); place(pop(500 + 70 * j, 0.1), t, 0.25 * g); place(ding(1175 * 2 ** (j / 12 * 2), 0.2, 0.3), t + 0.02, 0.08 * g)
def umproom(a, b, g, start=0.0):   # the umpires' room under the stands: a room hum, the crowd muffled through the walls, a clock
    bedf('hum', 0, a, b, 0.4 * g, 60, 1500, start, 0.4); bedf('crowd', 0, a, b, 0.5 * g, 100, 700, start + 20, 0.4)
    clock(a + 0.3, b, 0.12 * g, 1.0)
def clubhouse(a, b, g, start=0.0):   # the modern clubhouse: chatter, a hum, a locker door now and then
    bedf('tavern', 0, a, b, 0.45 * g, 150, 3000, start, 0.4); bedf('hum', 1, a, b, 0.3 * g, 60, 1500, start, 0.4)
    t = a + 0.6
    while t < b - 0.5: place(clang(rng_f(int(t * 10), 330, 420), 0.5), t, 0.1 * g); t += 1.7
def stadium(a, b, g, start=0.0):   # the modern stadium: a big crowd, cheers rolling, the organ
    bedf('crowd', 1, a, b, 0.8 * g, 120, 3500, start, 0.4); bedf('cheer', 0, a, b, 0.4 * g, 150, 3500, start + 2, 0.4)
    organ(a, b, 0.6 * g, 7)

# ---- HOOK (cold open: an umpire's hands rubbing dark mud into a gleaming new ball; "only you know": YOU at the creek bank,
# finger to lips, holding a jar): the ballpark under it, a BAT CRACK on "ball" with the crowd's roar, the RUB from "rubbed",
# a big SQUELCH on "mud"; then from "only" the creek (water, birds, frogs) and the jar's glass clink on "know"
ba0, ma0, rb0, md0, on0, kn0 = WT(0, 'ball'), WT(0, 'major'), WT(0, 'rubbed'), WT(0, 'mud'), WT(0, 'only'), WT(0, 'know')
ballpark(0.0, on0 + 0.1, 1.0, 30.0, 0, organ_=False, pops=False); crack(ba0 - 0.05, 0.7, 0.35, 0); glove(ma0 + 0.1, 0.35, 1)
rub(rb0 - 0.1, md0, 0.9, 0.22, 0); squelch(md0, 0.8, 1.0, 0)
whoosh(on0 - 0.05, 0.2, 0, 0.6); creek(on0 - 0.1, B_(1) + 0.1, 0.9, 0.0); jar(kn0 + 0.1, 0.4)
# ---- 1920 (the 1920 ballpark: the pitch, a dark scuffed ball, it hits the batter's cap, he drops; a hushed crowd, players
# running in, a stretcher): the old crowd, the pitch's whoosh on "batter", a DULL knock (not a crack) on "hit", a hushed gasp,
# and the crowd falling to near-silence by "dies"; only the wind is left. Respectful: nothing graphic
ba1, ht1, hd1, se1, di1 = WT(1, 'batter'), WT(1, 'hit'), WT(1, 'head'), WT(1, 'see'), WT(1, 'dies')
whoosh(B_(1) - 0.05, 0.25, 1, 0.8)
ballpark(B_(1) - 0.1, ht1 + 0.5, 0.9, 5.0, 2, pops=False); bedf('crowd', 2, ht1 + 0.4, di1 + 0.2, 0.3, 120, 2500, 12.0, 0.5)
bedf('wind', 5, B_(1) - 0.1, B_(2) + 0.2, 0.35, 80, 1500, 3.0, 0.5)
whoosh(ba1 + 0.1, 0.3, 2, 0.5, 3000); place(knock(330, 0.2), ht1 + 0.05, 0.45); place(thump(100, 0.25), ht1 + 0.05, 0.35)
gasp(hd1, 0.45); hitf('fall', 0, hd1 + 0.4, 0.2, 0.5, 0, 2500)
steps(se1 - 0.4, di1, 0.2, 0, 4.0, 1.3)   # players running in, soft
# ---- NEW BALLS (the umpire tosses in a sparkling new white ball; the pitcher's hand slips, the ball squirts away): the crowd
# back, the toss and a GLOVE POP on "new", a glint on "shiny", a rubbery squeak on "slippery", the ball squirting off and
# bouncing in the dirt on "grip"
th2, nw2, sh2, sl2, pt2, gr2 = WT(2, 'throwing'), WT(2, 'new'), WT(2, 'shiny'), WT(2, 'slippery'), WT(2, 'pitchers'), WT(2, 'grip')
ballpark(B_(2) - 0.1, B_(3) + 0.1, 1.1, 18.0, 2, pops=False, seed=2)
whoosh(th2 + 0.1, 0.25, 2, 0.5, 3000); glove(nw2 + 0.05, 0.7, 2); place(ding(2640, 0.3, 0.5), sh2 + 0.1, 0.12)
place(squeak(1500, 0.18, -0.35), sl2 + 0.1, 0.12); place(squeak(1250, 0.14, -0.4), pt2 + 0.15, 0.09)
whoosh(gr2, 0.3, 0, 0.5, 3000)
for j, (dt, gj) in enumerate(((0.3, 0.6), (0.55, 0.4), (0.72, 0.25))): place(thump(140, 0.12), gr2 + dt, gj * 0.6); hitf('footsteps_forest', 2, gr2 + dt, 0.15 * gj, 0.12, 100, 3500, nth=j)
# ---- MESS (the umpires' room: tobacco spit on a ball, shoe polish rubbed in, field dirt scooped; a row of stained,
# scratched balls; the umpire grimaces): the room (hum, muffled crowd, a clock), SPIT on "spit", the POLISH tin and brush,
# a SCOOP of dirt on "dirt", a squelch rub on "stained", a SCRATCH on "scratched", a disgusted "eugh"
sp3, po3, di3, fd3, st3, sc3 = WT(3, 'spit'), WT(3, 'polish'), WT(3, 'dirt'), WT(3, 'field'), WT(3, 'stained'), WT(3, 'scratched')
whoosh(B_(3) - 0.05, 0.2, 1, 0.6)
umproom(B_(3) - 0.1, B_(4) + 0.1, 1.4, 0.0)
spit(sp3, 0.8); polish(po3, 0.8); scoop(di3, 0.7, 0); scoop(fd3 + 0.1, 0.5, 1)
rub(st3 - 0.1, st3 + 0.4, 0.5, 0.2, 3); scratch(sc3, 0.7); scratch(sc3 + 0.3, 0.5, 6); yuck(E__(3) + 0.1, 0.3)
# ---- 1938 (YOU, coach Blackburne, by the dugout; an umpire grumbles, holding up a slippery ball): the 1938 ballpark with
# warm-up GLOVE POPS, a BAT CRACK and a cheer on "nineteen", the umpire GRUMBLING on "moans", a squeak on "slippery"
ni4, co4, mo4, sl4 = WT(4, 'nineteen'), WT(4, 'coach'), WT(4, 'moans'), WT(4, 'slippery')
whoosh(B_(4) - 0.05, 0.3, 0, 0.8)
ballpark(B_(4) - 0.1, B_(5) + 0.1, 1.0, 45.0, 3, seed=4); crack(ni4 + 0.05, 0.55, 0.3, 1); glove(co4, 0.4, 4)
grumble(mo4 - 0.05, 0.35); place(squeak(1400, 0.16, -0.3), sl4 + 0.1, 0.1)
# ---- CREEK (memory: the sunny creek near your childhood home; chocolate-pudding mud glistening, young YOU wading): the
# CREEK bed (running water, birds, leaves, frogs, crickets), wading splashes on "childhood" and "home", a deep glossy SQUELCH
# on "pudding"
re5, ch5, ho5, ch5b, pu5 = WT(5, 'remember'), WT(5, 'childhood'), WT(5, 'home'), WT(5, 'chocolate'), WT(5, 'pudding')
whoosh(B_(5) - 0.05, 0.3, 1, 0.9)
creek(B_(5) - 0.1, B_(7) + 0.1, 1.0, 10.0)
splash(ch5 + 0.1, 0.3, 2, 0.4); splash(ho5 + 0.15, 0.22, 2, 0.4, 1); squelch(ch5b + 0.1, 0.4, 0.8, 1); squelch(pu5 + 0.05, 0.7, 1.3, 2)
# ---- TEST (you scoop mud into a jar; you rub it on a ball: the shine goes, the leather perfect; you grin): a big SCOOP
# SQUELCH on "scoop", the jar knocked and its LID twisted, the RUB from "rub", a leather creak on "leather", a GLOVE POP
# (the test catch) on "perfect"
sc6, ja6, rb6, ba6, le6, pf6 = WT(6, 'scoop'), WT(6, 'jar'), WT(6, 'rub'), WT(6, 'ball'), WT(6, 'leather'), WT(6, 'perfect')
squelch(sc6 + 0.05, 0.9, 1.5, 3); jar(ja6 + 0.05, 0.45); lid(ja6 + 0.3, 0.6, 4)
rub(rb6 - 0.05, le6 - 0.1, 1.0, 0.22, 6); hitf('creak', -1, le6 + 0.1, 0.2, 0.3, 200, 3500, r=1.3)
glove(pf6, 0.8, 6); place(ding(2350, 0.3, 0.6), pf6 + 0.15, 0.1)
# ---- EVERY TEAM (a 1940s-50s montage: crates of RUBBING MUD jars shipped off, pennants lighting up, umpires in many dugouts
# rubbing balls): CRATES thudding on "soon", "whole" and "league", a cheer on "wants", the PENNANTS popping from "nineteen",
# the organ, squelch rubs in the dugouts, a BAT CRACK and a big roar on "majors"
so7, wh7, lg7, wa7, ni7, ev7, mj7 = WT(7, 'soon'), WT(7, 'whole'), WT(7, 'league'), WT(7, 'wants'), WT(7, 'nineteen'), WT(7, 'every'), WT(7, 'majors')
whoosh(B_(7) - 0.05, 0.3, 0, 0.8)
ballpark(B_(7) - 0.1, B_(8), 0.9, 60.0, 0, organ_=True, seed=7)
crate(so7, 0.8, 0); crate(wh7 + 0.05, 0.7, 1); crate(lg7, 0.8, 2); cheer(wa7, 0.3, 1, 1.6)
pennants(ni7, ev7, 0.8, 6); rub(ev7 - 0.1, mj7, 0.5, 0.2, 9); squelch(ev7 + 0.2, 0.5, 1.0, 4)
crack(mj7, 0.7, 0.5, 2)
# ---- MYSTERY (YOU holding a jar of mud up to the light, a big "?"): near-silence: only the creek very faint, one frog,
# a fingernail tap on the jar on "mud", a soft pop for the "?" on "special"
md8, sp8 = WT(8, 'mud'), WT(8, 'special')
bedf('water', 0, B_(8) - 0.1, E__(8) + 0.2, 0.25, 60, 2500, 40.0, 0.4); frogs(B_(8), E__(8), 0.3, 81)
place(clink(1900, 0.4), md8, 0.25); place(clink(1900, 0.4), md8 + 0.14, 0.18); place(pop(560, 0.12), sp8 + 0.1, 0.25)
# near-silence: nothing more from the question to "see"
# ---- SEE (a microscope cutaway: clay flakes and sand grains; the clay going sticky, the sand gripping; fingers gripping a
# mud-rubbed ball): a zoom whoosh on "see", a faint lab hum, a soft squelch on "clay", sand GRAINS crackling on "sand", a slow
# sticky pull on "sticky", leather creaking and a GLOVE POP on "grip"
ys, cl9, sa9, st9, gr9 = WT(9, 'see'), WT(9, 'clay'), WT(9, 'sand'), WT(9, 'sticky'), WT(9, 'grip')
whoosh(ys - 0.05, 0.3, 1, 0.7)
bedf('hum', 2, ys - 0.1, B_(10) + 0.1, 0.6, 60, 1500, 4.0, 0.4); bedf('water', 2, ys - 0.1, B_(10) + 0.1, 0.25, 100, 3000, 30.0, 0.5)
squelch(cl9 + 0.05, 0.35, 0.6, 5); place(crackle(0.4, 18, 1600, 4000, 9, 0.003), sa9, 0.4)
squelch(st9 + 0.05, 0.5, 1.2, 6); place(blorp(200, 90, 0.4), st9 + 0.15, 0.2)
place(crackle(0.3, 14, 1500, 3800, 11, 0.003), WT(9, 'sand', 2), 0.35); hitf('creak', -1, gr9 - 0.05, 0.2, 0.25, 200, 3500, r=1.5)
glove(gr9 + 0.1, 0.55, 9)
# ---- ANALOGY (a sheet of sandpaper, a little glue bottle squirting on it, rubbed on a ball): the sandpaper RASP (gritty
# tonal grain strokes) on "sandpaper", a GLUE squirt on "glue", a squelchy rub on "it"
sp10, gl10 = WT(10, 'sandpaper'), WT(10, 'glue')
bedf('hum', 2, B_(10) - 0.1, B_(11), 0.6, 60, 1500, 9.0, 0.4); bedf('water', 2, B_(10) - 0.1, B_(11), 0.25, 100, 3000, 36.0, 0.5)
for j in range(5): place(crackle(0.2, 22, 1300, 4000, 20 + j, 0.003), sp10 + j * 0.2, 0.55); place(knock(500, 0.04), sp10 + j * 0.2, 0.15)
place(blorp(700, 300, 0.18), gl10 + 0.05, 0.3); hitf('eel', 4, gl10 + 0.05, 0.25, 0.2, 200, 3500); place(pop(800, 0.06), gl10 + 0.25, 0.2)
rub(WT(10, 'it') - 0.05, B_(11) - 0.05, 0.5, 0.22, 12)
# ---- SECRET SPOT (today: the same creek hidden by trees, a NO TRESPASSING sign, a modern man in waders digging by hand into
# buckets; tubs of RUBBING MUD handed to clubhouse attendants, one rubbing a ball): the creek with leaves and birds, SHOVEL
# DIGS from "digs" into a bucket, leaves rustling on "secret", then the CLUBHOUSE from "every": a TUB set down, a rub
to11, dg11, hn11, se11, ev11, tb11 = WT(11, 'today'), WT(11, 'digs'), WT(11, 'hand'), WT(11, 'secret'), WT(11, 'every'), WT(11, 'tub')
whoosh(B_(11) - 0.05, 0.3, 1, 0.9)
creek(B_(11) - 0.1, ev11, 1.0, 50.0); bedf('forest', 0, B_(11) - 0.1, ev11, 0.3, 200, 4000, 20.0, 0.4)
shovel(dg11 + 0.05, 0.8, 0); shovel(hn11, 0.7, 1); place(clang(300, 0.6), hn11 + 0.45, 0.15); squelch(hn11 + 0.5, 0.5, 1.2, 8)
rustle(se11, 0.35, 0.7, 2)
whoosh(ev11 - 0.1, 0.2, 0, 0.6); clubhouse(ev11 - 0.1, B_(12) + 0.1, 1.0, 10.0)
place(thump(95, 0.3), tb11 + 0.05, 0.6); place(knock(280, 0.15), tb11 + 0.05, 0.35); rub(tb11 + 0.3, B_(12) - 0.05, 0.5, 0.22, 15)
# ---- IRONY (the modern stadium: high-speed camera rigs, a tracking screen drawing a pitch trail; a glide down to a plain
# bucket of mud on the dugout step): the STADIUM (big crowd, cheers, organ), tracking BEEPS on "tracks", a pitch and GLOVE
# POP on "pitch", SHUTTERS and the camera WHIRR on "cameras", the crowd falling away on "but", the BUCKET's clank and the
# biggest SQUELCH of the film on "mud"
tr12, pi12, hs12, cm12, bu12, bk12, md12 = (WT(12, 'tracks'), WT(12, 'pitch'), WT(12, 'high'), WT(12, 'cameras'), WT(12, 'but'),
                                            WT(12, 'bucket'), WT(12, 'mud'))
whoosh(B_(12) - 0.05, 0.3, 0, 0.9)
stadium(B_(12) - 0.1, bu12 + 0.3, 1.0, 30.0); bedf('crowd', 1, bu12, B_(13) + 0.1, 0.25, 150, 2500, 50.0, 0.6)
beeps(tr12, 0.8, 3); whoosh(pi12 + 0.05, 0.3, 2, 0.5, 3000); glove(pi12 + 0.35, 0.6, 12)
whirr(hs12 - 0.1, bu12, 0.9); shutter(cm12, 0.8, 4, 0); beeps(cm12 + 0.5, 0.5, 2, 1760.0)
bucket(bk12 + 0.05, 0.6); squelch(md12 + 0.02, 1.0, 1.8, 10)
# ---- CTA (YOU, Blackburne, at the creek turning to the lens holding the jar, eyebrows up, finger to lips): the creek
# (water, frogs, crickets), the jar LID twisted on "kept", the light STING on "secret"
kp13, se13 = WT(13, 'kept'), WT(13, 'secret')
whoosh(B_(13) - 0.05, 0.2, 1, 0.6)
creek(B_(13) - 0.1, D_ + 0.3, 1.0, 70.0); lid(kp13, 0.5, 4); sting(se13, 0.3)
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
