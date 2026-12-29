"""Voice + recorded CC0 sound design for "The shortest player in baseball history" (046, Eddie Gaedel 1951). NO MUSIC
(george 28 Dec): effects and ambience only, so a bed runs under every beat (the 1951 ballpark, Veeck's office, the playground).
Levels as 045: effects 0.24*tanh(fx*0.15/0.24) under the narration, beds x0.55, CUE 0.6; the music stem (score.py writes
silence) is mixed at exactly 0. Recordings come from the runners' library (SFX_ROOT, release sfx-v1 via EP/assets.txt), picked
by duration rank (0 = longest: ambiences; -1 = shortest: single hits) and hits by their loudest moment, never by file name; a
cue whose folder is empty is skipped (listed at the end). Every cue is keyed to the narration's words (WT), so a new
timeline.json (the Chatterbox voice) just needs a re-run. No synthesised noise: built sounds are tonal (glove pops, bat
knocks, counter flips, pops, dings, voiced laughs/gasps, the soundfont ballpark organ sting); recorded beds are band-limited.
Also writes EP/mouth.json and prints the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=45, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
voice = deess(voice, share=0.3, depth=0.6) * 10 ** ((-22.0 - vlevel(voice)) / 20)   # a firmer de-ess (as 036)
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
CUE = 0.7  # all cue gains (046: 0.7 for a ~9 LU (QA balance; ~13 LU on the stems) voice gap with no music): tools/qa.py wants the voice >= 8 LU over music + effects (045: music 0.033 for ~9 LU)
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
    place(norm(band(x, lo, hi)), a, g * 0.55)
def tbed(x, a, g):   # a tone-built bed, at bed level
    if x is not None and len(x): place(norm(x), a, g * 0.55)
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
def gasp(at, g, n_=7, seed=5):   # a hushed crowd gasp: many voices on an "oh", rising then falling away
    place(voiced(0.9, (130, 330), seed, n_, ((650, 200), (1050, 260)), glide=0.12, fall=0.25, decay=0.5) / n_, at, g)
def grumble(at, g, seed=13):   # an umpire grumbling: two low voiced "mmrh" syllables
    place(voiced(0.45, (105, 120), seed, 1, ((450, 150), (900, 260)), glide=0.08, fall=0.25, decay=0.6), at, g)
    place(voiced(0.6, (95, 110), seed + 1, 1, ((500, 150), (850, 260)), glide=0.05, fall=0.35, decay=0.6), at + 0.45, 0.9 * g)
def yuck(at, g): place(voiced(0.5, (160, 180), 17, 1, ((550, 180), (1500, 300)), glide=-0.1, fall=0.25, decay=0.55), at, g)

_SF2 = []
def _sf():
    if not _SF2:
        from sf2 import SoundFont; _SF2.append(SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR))
    return _SF2[0]
def organ_phr(at, keys, st, g, prog=16, hold=1.1, rev=0.35):   # an arena organ phrase (soundfont drawbar organ), distant
    y = np.zeros(int((len(keys) * st + 2.5) * SR))
    for j, k in enumerate(keys):
        if k: x = _sf().note(prog, k, 105, st * hold); s = int(j * st * SR); e = min(len(y), s + len(x)); y[s:e] += x[: e - s]
    y = reverb(y, SR, 1.8, rev); place(fade(norm(band(y, 150, 3500)), 0.005, 0.5), at, g * 0.4)
def charge(at, g): organ_phr(at, [69, 74, 78, 81, 0, 78, 81, 81], 0.14, g, hold=1.0)        # the rink organ's "charge!" (in D)
def organ_noodle(a, b, g, seed=0):   # little D-minor organ runs between whistles, far off under the stands
    rng = np.random.default_rng(seed + 80); st = 0.16
    phr = ([62, 65, 69, 74, 0, 69, 65], [74, 73, 74, 77, 74, 69], [57, 62, 65, 69, 65, 62], [69, 70, 69, 67, 65, 64, 62])
    t = a + 0.2
    while t < b - 1.2:
        p = phr[rng.integers(len(phr))]; organ_phr(t, [k for k in p if t + 0.1 < b - 0.3], st, g); t += st * len(p) + rng.uniform(0.8, 1.6)
def ice(which, nth, dur, r=1.0): x = pk('ice', which, dur * r, 0.02, nth); return rate(x, r) if (x is not None and r != 1.0) else x
def skate(at, g, seed=0, dur=0.32):   # one skate stroke: a recorded blade bite on the ice, band-limited (no hiss band)
    rng = np.random.default_rng(seed + 400); x = ice(0, seed % 9, dur, rng.uniform(0.9, 1.1))
    if x is not None: place(fade(band(x, 250, 4500), 0.03, dur / 2), at, g)
def skates(a, b, g, per=0.42, seed=0):   # a skater gliding: alternating strokes
    t = a; j = 0; rng = np.random.default_rng(seed + 410)
    while t < b - 0.15: skate(t, g * rng.uniform(0.7, 1.0), seed + j); t += per * rng.uniform(0.9, 1.15); j += 1
def stop(at, g, seed=0):   # a hockey stop with ice spray: a longer, harder blade scrape (and a small tonal chatter)
    x = ice(0, 3 + seed % 5, 0.55, 0.85)
    if x is not None: place(fade(band(x, 200, 4500), 0.01, 0.25), at, g)
    skate(at + 0.05, 0.6 * g, seed + 20, 0.25)
def whp(at, g, dur=0.45, which=-1, nth=0): hitf('whoosh', which, at - 0.05, g, dur, 150, 4500, nth)   # the puck's whoosh
def slap(at, g, seed=0):   # the SLAP SHOT (signature): the stick blade slapping the ice and the puck: a hard wood-and-rubber
    # clack (bright modes, a tonal click), a low body thump, a recorded sharp hit, a skate bite under it, the puck's whoosh
    rng = np.random.default_rng(seed + 500); f = rng.uniform(0.95, 1.05)
    place(modal([1450 * f, 2150 * f, 2900 * f, 3700 * f], [0.03, 0.02, 0.013, 0.008], [1, 0.65, 0.4, 0.22], 0.3), at, 0.8 * g)
    place(thump(130 * f, 0.12), at, 0.55 * g); hitf('impact', -1, at, 0.55 * g, 0.22, 120, 4500, pre=0.01)
    skate(at - 0.04, 0.5 * g, seed + 30, 0.2); whp(at + 0.06, 0.5 * g, 0.45, -1 - seed % 2)
def save(at, g, seed=0):   # the GLOVE SAVE (signature): the puck smacking leather: a tight low pop, leather modes, a slap
    rng = np.random.default_rng(seed + 70); f = rng.uniform(0.9, 1.08)
    place(thump(135 * f, 0.11), at, 0.9 * g); place(modal([380 * f, 690 * f, 1040 * f], [0.02, 0.012, 0.008], [1, 0.5, 0.3], 0.12), at, 0.6 * g)
    hitf('impact', -1, at, 0.4 * g, 0.12, 80, 2500, r=0.75, pre=0.005)
def padhit(at, g, seed=0):   # the puck thudding off the big leather leg pads: a duller, deeper thud
    rng = np.random.default_rng(seed + 75); f = rng.uniform(0.9, 1.1)
    place(thump(95 * f, 0.16), at, 0.9 * g); place(modal([260 * f, 470 * f, 720 * f], [0.03, 0.018, 0.01], [1, 0.45, 0.25], 0.16), at, 0.5 * g)
    hitf('impact', -2, at, 0.3 * g, 0.15, 60, 2200, pre=0.005)
def boards(at, g, seed=0):   # the puck banging the wooden boards: a booming panel thud and a rattle
    rng = np.random.default_rng(seed + 80); f = rng.uniform(0.9, 1.1)
    place(thump(78 * f, 0.35), at, 0.9 * g); place(modal([170 * f, 390 * f, 640 * f, 980 * f], [0.09, 0.05, 0.03, 0.02], [1, 0.6, 0.4, 0.2], 0.4), at, 0.5 * g)
    hitf('impact', 2, at, 0.35 * g, 0.3, 60, 3000, pre=0.01)
def tap(at, g, f=1050.0): place(modal([f, f * 1.9, f * 2.7], [0.012, 0.008, 0.005], [1, 0.5, 0.3], 0.06), at, g)   # stick on ice / puck
def sticktaps(at, g, n_=10, dur=1.2, seed=0):   # teammates banging their sticks on the ice (hockey's applause)
    rng = np.random.default_rng(seed + 90)
    for _ in range(n_): tap(at + rng.uniform(0, dur), g * rng.uniform(0.4, 0.9), rng.uniform(700, 1100)); place(thump(rng.uniform(120, 160), 0.05), at + rng.uniform(0, dur), 0.2 * g)
def whistle(at, g, dur=0.55, f0=2750.0, seed=0):   # the referee's pea whistle: a bright tone trilled by the pea (FM + AM)
    t = _t(dur); rng = np.random.default_rng(seed + 95); tr = rng.uniform(24, 30)
    fr = f0 * (1 + 0.035 * np.sin(2 * np.pi * tr * t)) * (1 + 0.02 * np.clip(t / 0.05, 0, 1)); ph = np.cumsum(fr) / SR
    y = (np.sin(2 * np.pi * ph) + 0.12 * np.sin(4 * np.pi * ph)) * (0.65 + 0.35 * np.sin(2 * np.pi * tr * t + 1))
    y *= np.clip(t / 0.012, 0, 1) * np.clip((dur - t) / 0.04, 0, 1); place(reverb(y, SR, 1.2, 0.25)[: len(y) + SR // 2], at, g * 0.5)
def buzzer(at, g, dur=0.9, f0=150.0):   # the arena's end-of-game buzzer, soft: a reedy harmonic tone, slightly beating
    t = _t(dur); y = sum((np.sin(2 * np.pi * h * f0 * t) + 0.5 * np.sin(2 * np.pi * h * f0 * 1.006 * t)) / h ** 0.9 for h in range(1, 18))
    y *= np.clip(t / 0.03, 0, 1) * np.clip((dur - t) / 0.08, 0, 1); place(reverb(band(norm(y, 0.25), 100, 3200), SR, 1.5, 0.3)[: len(y) + SR], at, g)
def roar(at, g, which=0, dur=2.4, nth=0): hitf('cheer', which, at, g, dur, 150, 3500, nth, pre=0.15)   # the crowd erupting
def groan(at, g, seed=7):   # a home crowd's falling "ohhh": many low voices on an "oh", pitch sinking
    place(voiced(1.3, (110, 220), seed, 8, ((520, 180), (900, 240)), glide=0.05, fall=0.35, decay=0.6) / 8, at, g)
def laughs(at, g, seed=9): place(laugh(1.1, 4, seed, (130, 260)), at, g)
def bawk(at, g):   # a teammate's chicken "bawk!" (the 'scared' joke): a squawky high voiced glide, twice
    for j, f in enumerate(((430, 470), (500, 540))): place(voiced(0.16, f, 40 + j, 1, ((900, 250), (1900, 400)), glide=0.4, fall=0.5, decay=0.5), at + j * 0.2, g)
def maskknock(at, g):   # the pale fibreglass mask handled: a hollow shell knock and the strap's snap
    place(modal([560, 1320, 2380], [0.03, 0.018, 0.01], [1, 0.5, 0.25], 0.15), at, 0.7 * g); place(pop(900, 0.05), at + 0.1, 0.3 * g)
def door(at, g, slam=False):   # the dressing-room door: the latch, a short creak, the wooden door closing (heavier if slam)
    place(tick(1800.0), at, 0.4 * g); place(knock(1100, 0.05), at, 0.3 * g); hitf('creak', -1, at + 0.05, 0.25 * g, 0.4, 200, 3500)
    place(thump(70 if slam else 95, 0.3), at + 0.45, (0.9 if slam else 0.5) * g); place(knock(210, 0.2), at + 0.45, (0.6 if slam else 0.3) * g)
def locker(at, g): place(clang(290, 0.7), at, 0.35 * g); place(clang(455, 0.5), at + 0.01, 0.2 * g); place(thump(85, 0.25), at, 0.6 * g)
def flips(at, g, n_=2, per=0.09): [place(tick(2100.0 - 150 * (j % 2)), at + j * per, 0.4 * g) or place(knock(900, 0.03), at + j * per, 0.2 * g) for j in range(n_)]
def sigh(at, g): place(voiced(0.7, (95, 105), 31, 1, ((480, 150), (850, 250)), glide=-0.05, fall=0.3, decay=0.55), at, g)
def slide(at, g, dur=0.45):   # a falling slide whistle (the brick on its way down): a sine glide with a little vibrato
    t = _t(dur); fr = 1500 - 950 * (t / dur) ** 0.8; ph = np.cumsum(fr * (1 + 0.01 * np.sin(2 * np.pi * 7 * t))) / SR
    place(np.sin(2 * np.pi * ph) * np.clip(t / 0.03, 0, 1) * np.clip((dur - t) / 0.03, 0, 1), at, 0.12 * g)
def brick(at, g):   # a brick thudding onto the site: a heavy low thud, a recorded impact, grit crackle, a dull clay knock
    place(thump(62, 0.5), at, 1.0 * g); place(knock(240, 0.2), at, 0.4 * g); hitf('impact', 2, at, 0.45 * g, 0.4, 50, 2500, pre=0.01)
    place(crackle(0.3, 12, 900, 3500, 3, 0.004), at + 0.02, 0.2 * g)
def hammer(a, b, g, per=0.55):   # distant hammer tinks on the building site
    t = a + 0.2; j = 0
    while t < b - 0.2: place(clink(2300 + 200 * (j % 2), 0.3), t, 0.08 * g); place(knock(800, 0.05), t, 0.12 * g); t += per * (1.6 if j % 3 == 2 else 1); j += 1
def stitch(at, g, n_=3): [place(tick(3000.0), at + j * 0.22, 0.25 * g) or place(pop(1200, 0.05), at + j * 0.22 + 0.05, 0.12 * g) for j in range(n_)]
def net(at, g): place(clang(640, 0.5), at + 0.05, 0.12 * g); place(thump(110, 0.15), at, 0.4 * g)   # the puck into the net (the pipe rings)
def arena(a, b, g=1.0, which=0, start=0.0, organ_=True, seed=0, hum=True):   # a packed 1950s rink at night: the crowd's murmur
    # and calls, a room hum, now and then skates far off, the organ under the stands
    bedf('crowd', which, a, b, 0.8 * g, 120, 3500, start, 0.4); bedf('cheer', (which + 3) % 6, a, b, 0.2 * g, 150, 3500, start + 3, 0.4)
    if hum: bedf('hum', 1, a, b, 0.25 * g, 60, 900, start, 0.4)
    if organ_: organ_noodle(a, b, 0.35 * g, seed)
    rng = np.random.default_rng(seed + 33); t = a + rng.uniform(0.5, 1.0)
    while t < b - 0.3: skate(t, 0.12 * g, seed + int(t * 7)); t += rng.uniform(0.7, 1.4)
def room(a, b, g, start=0.0):   # the dressing room under the stands: a hum, the crowd muffled through the walls, a clock
    bedf('hum', 0, a, b, 0.45 * g, 60, 1500, start, 0.3); bedf('crowd', 0, a, b, 0.5 * g, 100, 650, start + 20, 0.3)
    clock(a + 0.3, b, 0.1 * g, 1.0)
def site(a, b, g, start=0.0):   # a sunny building site: far traffic and machinery, birds, hammers
    bedf('street', 0, a, b, 0.5 * g, 100, 3000, start, 0.3); bedf('tractor', 0, a, b, 0.3 * g, 60, 2000, start, 0.3)
    bedf('birds', 1, a, b, 0.35 * g, 800, 4500, start, 0.3); hammer(a, b, g)
def modern(a, b, g, start=0.0):   # a bright modern arena: a big crowd and cheers
    bedf('crowd', 1, a, b, 0.85 * g, 120, 3500, start, 0.3); bedf('cheer', 0, a, b, 0.45 * g, 150, 3500, start + 2, 0.3)
# ======================= 046 "The shortest player in baseball history" (Eddie Gaedel, 1951) =======================
# NO MUSIC (george 28 Dec): the soundtrack is effects and ambience only, so the beds never stop: a living 1951 ballpark
# (crowd murmur that swells and cheers, warm-up glove pops, wind in the flags), Veeck's office (room tone, the park through the
# window, a clock), a sunny playground. The only organ is a short diegetic ballpark organ sting (soundfont drawbar organ = a
# sampled instrument) when the cake rolls out and when Eddie walks. Every cue is keyed to a narrated word (WT), never seconds.
def organ_sting(at, g, keys=(67, 72, 76, 79, 0, 76, 79, 79), st=0.13): organ_phr(at, list(keys), st, g, hold=1.0)   # "charge!"
def pitch(at, g, seed=0, fly=0.32, pop=True):   # one pitch: the ball's whoosh past the lens, then the GLOVE POP in the mitt at `at`
    whp(at - fly, 0.45 * g, fly + 0.1, -1 - seed % 3)
    if pop: glove(at, g, seed)
def flip(at, g): flips(at, g, 2, 0.07)   # the BALL counter flipping a card
def ballpark(a, b, g=1.0, which=0, start=0.0, busy=1.0, seed=0, pops=True):   # the 1951 ballpark on a bright summer day: the
    # crowd's murmur and calls (busy = how full), a cheer bed rolling under it, wind in the flags, a warm-up catch now and then
    bedf('crowd', which, a, b, 0.85 * g * busy, 120, 3500, start, 0.4)
    bedf('cheer', (which + 3) % 6, a, b, 0.25 * g * busy, 150, 3500, start + 3, 0.4)
    bedf('wind', 5, a, b, 0.22 * g, 80, 1500, start + 9, 0.4); bedf('birds', 2, a, b, 0.12 * g, 900, 4500, start, 0.4)
    if pops:
        rng = np.random.default_rng(seed + 33); t = a + rng.uniform(0.6, 1.2)
        while t < b - 0.3: glove(t, 0.14 * g, seed + int(t * 7)); t += rng.uniform(1.4, 2.4)
def empty_park(a, b, g=1.0, start=0.0):   # the near-empty park: wind, a few scattered voices far off, birds, a lone clap
    bedf('wind', 5, a, b, 0.55 * g, 80, 2500, start, 0.4); bedf('crowd', 2, a, b, 0.35 * g, 200, 2500, start + 4, 0.4)
    bedf('birds', 1, a, b, 0.3 * g, 900, 4500, start + 10, 0.4)
def office(a, b, g=1.0, start=0.0):   # Veeck's office: a room hum, the ballpark muffled through the window, a wall clock
    bedf('hum', 0, a, b, 0.45 * g, 60, 1500, start, 0.35); bedf('crowd', 0, a, b, 0.55 * g, 100, 700, start + 20, 0.35)
    bedf('street', 0, a, b, 0.18 * g, 100, 1200, start, 0.35); clock(a + 0.3, b, 0.1 * g, 1.0)
def playground(a, b, g=1.0, start=0.0):   # a sunny playground: kids' voices far off (a crowd, high-passed), birds, a swing creaking
    bedf('crowd', 3, a, b, 0.55 * g, 300, 3500, start, 0.4); bedf('birds', 0, a, b, 0.4 * g, 900, 4500, start + 5, 0.4)
    bedf('street', 1, a, b, 0.2 * g, 100, 1500, start, 0.4)
    t = a + 0.4; j = 0
    while t < b - 0.6: hitf('creak', -1 - j % 2, t, 0.12 * g, 0.5, 300, 3000); t += 1.3; j += 1
def pageflip(at, g, nth=0): hitf('paper', -1, at, 0.45 * g, 0.35, 300, 4500, nth, pre=0.03)
def scratch(at, g, dur=0.6, seed=5):   # a pen signing: dry tonal scratch strokes (crackle pings) and a paper slice under it
    for j in range(3): place(crackle(dur / 3, 14, 1400, 4000, seed + j, 0.003), at + j * dur / 3, 0.4 * g)
    hitf('paper', -2, at, 0.18 * g, dur, 500, 4000, 1)
def stamp(at, g, seed=0):   # a rubber stamp thudding onto paper on a desk: a recorded stamp, a low desk thud, a wooden knock
    hitf('stamp', -1 - seed % 2, at, 0.6 * g, 0.4, 60, 4500, pre=0.01); place(thump(85, 0.25), at, 0.6 * g); place(knock(260, 0.15), at, 0.3 * g)
def newspaper(at, g):   # a newspaper spinning in: a whoosh, a paper flap as it lands
    whoosh(at, 0.5 * g, -2, 0.7); hitf('paper', 0, at + 0.45, 0.4 * g, 0.4, 300, 4500, 2, pre=0.02)
def batdrop(at, g):   # the batter dropping his wooden bat in the dirt: two bouncing wood knocks and a dull thud
    place(modal([620, 1350, 2100], [0.05, 0.03, 0.015], [1, 0.5, 0.3], 0.3), at, 0.5 * g); place(thump(120, 0.15), at, 0.4 * g)
    place(modal([660, 1420], [0.04, 0.02], [1, 0.4], 0.2), at + 0.18, 0.3 * g); place(knock(500, 0.12), at + 0.3, 0.2 * g)
def bulb(at, g):   # the lightbulb idea: a filament "plink" and a little glassy ding
    place(pop(700, 0.08), at, 0.5 * g); place(ding(1975, 0.3, 0.8), at + 0.04, 0.3 * g)
def squash(at, g, dur=0.5):   # the strike-zone box squashing down: a falling tonal glide and a soft squeeze knock at the bottom
    t = _t(dur); fr = 900 - 600 * (t / dur) ** 0.7; ph = np.cumsum(fr) / SR
    place(np.sin(2 * np.pi * ph) * np.sin(np.pi * t / dur) ** 0.5, at, 0.12 * g); place(knock(300, 0.1), at + dur, 0.3 * g)
def zone_on(at, g): place(ding(1318, 0.3, 0.6), at, 0.2 * g); place(ding(1760, 0.3, 0.6), at + 0.05, 0.14 * g)   # the box glows on
def trailer(a, b, g):   # the cake trailer rolling onto the field: wooden wheels creaking, a low rumble on the grass
    if b - a < 0.3: return
    bedf('creak', 1, a, b, 0.6 * g, 150, 3000, 5.0, 0.2); drone_(a, b, 0.12 * g, 42.0, 8, 2.0, 30, 400)
    t = a + 0.2
    while t < b - 0.2: place(knock(180, 0.12), t, 0.18 * g); t += 0.45
def popout(at, g):   # "out pops Eddie": the papier-mache lid bursting, a cartoon pop, the crowd's roar
    place(pop(380, 0.14), at, 0.8 * g); place(thump(140, 0.15), at, 0.5 * g); hitf('impact', -1, at, 0.3 * g, 0.2, 200, 4500, pre=0.01)
    hitf('paper', 1, at, 0.35 * g, 0.4, 400, 4500, pre=0.01); roar(at + 0.1, 0.55 * g, 1, 2.6)
def walkers(a, b, g, which=0, start=3.0, r=1.0): steps(a, b, g, which, start, r)
B_ = lambda i: B[i]['start']

# ---- [0] HOOK (tiny Eddie at the plate, the pitcher already in his throwing motion; push to his face on "too small"): the
# packed park from frame 1, the first pitch whooshing in and POPPING into the mitt on "player", the crowd swelling on "small"
pl0, sm0, pi0 = WT(0, 'player'), WT(0, 'small'), WT(0, 'throw')
ballpark(0.0, B_(1) + 0.2, 1.0, 0, 30.0, seed=0, pops=False); pitch(pl0, 0.9, 0, 0.35); roar(sm0 - 0.2, 0.25, 2, 1.8)
place(thump(60, 0.25), pi0, 0.25)
# ---- [1] the strike zone: a normal batter; the glowing box on "box"; a pitch zips through it into the mitt on "zone"
th1, bx1, zn1, ch1 = WT(1, 'throw'), WT(1, 'box'), WT(1, 'zone'), WT(1, 'chest')
ballpark(B_(1) - 0.2, B_(2) + 0.2, 1.0, 2, 5.0, seed=1); pitch(th1 + 0.4, 0.6, 1); zone_on(bx1, 1.0); pitch(zn1 + 0.3, 0.7, 2)
cheer(ch1, 0.12, 4, 1.4)
# ---- [2] four misses ("BALL 1..4" flips), the batter drops his bat and strolls to first along a dotted line
ms2, ti2, ba2, wk2, fs2, fr2 = WT(2, 'miss'), WT(2, 'times', end=True), WT(2, 'batter'), WT(2, 'walk'), WT(2, 'first'), WT(2, 'free')
ballpark(B_(2) - 0.2, B_(3) + 0.3, 1.0, 2, 12.0, seed=2, pops=False)
for j in range(4): tt = ms2 + (ti2 - ms2 + 0.2) * j / 3.6; pitch(tt, 0.55, 3 + j, 0.25); flip(tt + 0.06, 0.6)
batdrop(ba2, 0.9); walkers(wk2, fr2 + 0.4, 0.4, 0, 3.0); claps(fs2, 1.2, 0.35, 6, 20); cheer(fr2, 0.18, 5, 1.6)
# ---- [3] 1951 (xf): the park nearly empty: wind, a few voices far off, a dog, paper blowing; the scoreboard shows a big loss
ni3, wo3, st3, em3 = WT(3, 'nineteen'), WT(3, 'worst'), WT(3, 'stadium'), WT(3, 'empty')
whoosh(B_(3), 0.35, -1, 0.8); empty_park(B_(3) - 0.1, B_(4) + 0.3, 1.0, 0.0)
flips(wo3, 0.7, 4, 0.08); place(knock(400, 0.2), wo3 + 0.5, 0.3); pageflip(st3, 0.6, 1); hitf('paper', 2, em3, 0.35, 0.8, 300, 4500, 0)
claps(em3 + 0.2, 0.8, 0.3, 11, 3)
# ---- [4] Veeck's office (xf): he flips through a thick rule book, stops, eyebrows up, a lightbulb pop on "spots"
ow4, re4, bk4, sp4, wr4 = WT(4, 'owner'), WT(4, 'reads'), WT(4, 'book'), WT(4, 'spots'), WT(4, 'wrote')
whoosh(B_(4), 0.3, -1, 0.7); office(B_(4) - 0.15, B_(7) + 0.1, 1.0, 0.0)
pageflip(re4, 0.8, 0); pageflip(re4 + 0.35, 0.7, 1); pageflip(bk4, 0.8, 2); place(knock(200, 0.2), bk4 + 0.35, 0.4); bulb(sp4, 1.0)
scratch(wr4, 0.5, 0.4, 9)
# ---- [5] 3 FT 7 IN: Eddie walks in through the office door; Veeck slides a contract across, Eddie signs, a handshake
ru5, ta5, so5, si5, ed5, se5 = WT(5, 'rule'), WT(5, 'tall'), WT(5, 'so'), WT(5, 'signs'), WT(5, 'eddie'), WT(5, 'seven')
door(so5 - 0.3, 0.8); walkers(so5 + 0.3, si5, 0.35, 1, 6.0, 1.15); hitf('paper', -1, si5 - 0.25, 0.4, 0.4, 300, 4500, 1)
scratch(si5, 1.0, 0.7, 5); place(knock(700, 0.06), ed5 + 0.2, 0.25); ding_ = ding(1568, 0.3, 0.7); place(ding_, se5, 0.18)
# ---- [6] 1.5 INCHES: Eddie's practice crouch, the strike-zone box squashing to a sliver, a ruler popping in
cr6, zn6, in6 = WT(6, 'crouch'), WT(6, 'zone'), WT(6, 'inches')
rustle(cr6, 0.5, 0.5, 1); squash(zn6, 1.0, 0.55); place(pop(600, 0.09), in6 - 0.1, 0.4); place(tick(2400.0), in6, 0.4)
# ---- [7] game day: the packed park; the giant cake rolls on (trailer creak, rumble); a short organ sting; "out pops": a POP and
# the crowd's ROAR; "one eighth": a whoosh turn to show 1/8 on his back
gm7, ca7, ro7, po7, nu7, ei7 = WT(7, 'game'), WT(7, 'cake'), WT(7, 'rolls'), WT(7, 'pops'), WT(7, 'number'), WT(7, 'eighth')
whoosh(B_(7), 0.35, -1, 0.8); ballpark(B_(7) - 0.15, B_(10) + 0.5, 1.1, 1, 8.0, seed=7)
organ_sting(gm7, 0.9); trailer(ca7, po7 - 0.05, 1.0); cheer(ro7, 0.25, 0, 1.8); popout(po7, 1.0); whoosh(nu7, 0.3, -2, 0.6)
claps(ei7, 1.0, 0.35, 12, 18)
# ---- [8] he walks up to bat (tracking alongside); the umpire stops the game, a murmur; Veeck's manager hands over the contract
wk8, ba8, um8, sp8, ha8, ct8 = WT(8, 'walks'), WT(8, 'bat'), WT(8, 'umpire'), WT(8, 'stops'), WT(8, 'hands'), WT(8, 'contract')
walkers(wk8, ba8 + 0.3, 0.45, 0, 10.0, 1.2); organ_sting(wk8 + 0.1, 0.5, (72, 76, 79, 84), 0.12)
gasp(sp8, 0.35, 7, 5); place(thump(70, 0.25), sp8, 0.3); hitf('paper', -1, ha8, 0.5, 0.4, 300, 4500, 0); pageflip(ct8 + 0.1, 0.5, 2)
# ---- [9] BALL FOUR: the pitcher doubled over laughing; four pitches sail over Eddie's head (catcher standing to catch, the counter);
# Eddie trots to first, tips his cap, the crowd ERUPTS, hats thrown
pt9, la9, fo9, hi9, wk9, cr9, wi9 = (WT(9, 'pitcher'), WT(9, 'laughing'), WT(9, 'four'), WT(9, 'high', end=True), WT(9, 'walks'),
                                     WT(9, 'crowd'), WT(9, 'wild'))
laughs(la9 - 0.3, 0.45, 9); cheer(la9, 0.18, 2, 1.4)
for j in range(4): tt = fo9 + 0.15 + (hi9 - fo9 + 0.1) * j / 3.5; pitch(tt, 0.55, 10 + j, 0.25); flip(tt + 0.06, 0.6)
walkers(wk9, cr9 + 0.4, 0.35, 1, 14.0, 1.25); roar(cr9 - 0.15, 0.75, 0, 2.6); roar(wi9, 0.5, 3, 1.6); claps(wi9, 1.3, 0.5, 14, 30)
organ_sting(wi9 + 0.3, 0.6)
# ---- [10] "So why has no team ever tried this again?": the park hushes (the murmur low), an empty batter's box, a "?" pop
so10, ag10 = WT(10, 'so'), WT(10, 'again')
ballpark(B_(10) - 0.1, B_(11) + 0.3, 0.55, 4, 20.0, seed=10, pops=False); empty_park(B_(10), B_(11) + 0.3, 0.6, 30.0)
place(pop(520, 0.1), ag10, 0.45); place(ding(1175, 0.3, 0.8), ag10 + 0.05, 0.18)
# ---- [11] BANNED: a 1951 newspaper spinning in; VOID stamped on the contract; a long queue of players, each stamped APPROVED
ne11, le11, ca11, ct11, pl11, ap11, fi11 = (WT(11, 'next'), WT(11, 'league'), WT(11, 'cancels'), WT(11, 'contract'), WT(11, 'player'),
                                            WT(11, 'approved'), WT(11, 'first'))
office(B_(11) - 0.1, B_(12) + 0.2, 0.9, 40.0); newspaper(ne11 - 0.15, 1.0); hitf('keyboard', 3, le11, 0.2, 1.0, 300, 4000)
stamp(ct11 - 0.05, 1.1, 0); walkers(pl11, ap11, 0.3, 0, 20.0, 1.1)
for j in range(4): stamp(ap11 + j * (fi11 + 0.35 - ap11) / 3.5, 0.75 - 0.08 * j, j + 1)
# ---- [12] the hide-and-seek analogy: a playground, a seeker counting at a tree, a tiny kid popping out of his shirt pocket
hd12, se12, po12, cl12, ne12 = WT(12, 'hide'), WT(12, 'seeker'), WT(12, 'pocket'), WT(12, 'clever'), WT(12, 'never')
whoosh(B_(12), 0.3, -1, 0.7); playground(B_(12) - 0.15, B_(13) + 0.2, 1.0, 0.0)
rustle(se12, 0.4, 0.4, 1); place(pop(450, 0.12), po12 + 0.1, 0.6); laughs(cl12 - 0.2, 0.25, 21); place(knock(300, 0.12), ne12, 0.3)
# ---- [13] PERFECT: Eddie's baseball card spinning (stats), a gold PERFECT stamp, Eddie smiling; the park murmur back under it
nv13, re13, pf13, ou13 = WT(13, 'never'), WT(13, 'retired'), WT(13, 'perfect'), WT(13, 'out')
whoosh(B_(13), 0.3, -1, 0.7); ballpark(B_(13) - 0.1, B_(14) + 0.2, 0.7, 5, 40.0, seed=13)
whoosh(re13 - 0.2, 0.35, -2, 0.6); stamp(pf13, 1.0, 3); sting(pf13 + 0.05, 0.25); cheer(ou13, 0.3, 4, 2.0)
# ---- [14] CTA: Eddie on first base waving his cap to the lens, the crowd behind; the question card; held to the end
ge14, ch14 = WT(14, 'genius'), WT(14, 'cheating')
ballpark(B_(14) - 0.1, D_ + 0.4, 1.0, 0, 50.0, seed=14); cheer(ge14, 0.3, 1, 2.0); place(pop(520, 0.1), ch14, 0.35)
fx[int(D_ * SR):] = 0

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
mix = pad(voice) + sfx   # NO music (george 28 Dec): effects and ambience only
end = int(D_ * SR); k = int(0.25 * SR); mix[end - k:end] *= np.linspace(1, 0, k) ** 2; mix[end:] = 0   # the video ends 0.3 s after the last word: the beds fade out under it
mix[:int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))   # and 5 ms in
# a zero-latency peak limiter (on the few transient peaks, mostly voice plosives and hits) so loudnorm reaches -14 LUFS under -1.5 dBTP
def tpk(x, k=4):   # per-sample true-peak magnitude (4x band-limited upsampling), so inter-sample overs get limited too
    X = np.fft.rfft(x); Y = np.zeros(len(x) * k // 2 + 1, complex); Y[:len(X)] = X
    return np.abs(np.fft.irfft(Y, len(x) * k) * k).reshape(-1, k).max(1)
ab = tpk(mix); thr = np.percentile(ab, 99.9)   # 046: limit only the top 0.1 % (the Chatterbox take is denser than Kokoro: a fixed 0.27*max squashed every syllable)
W = int(0.004 * SR)
pk_ = np.lib.stride_tricks.sliding_window_view(np.pad(ab, (W, W), mode='edge'), 2 * W + 1).max(1)[:len(mix)]   # look 4 ms both ways
gl_ = np.minimum(1, thr / (pk_ + 1e-9)); gl_ = np.minimum(gl_, np.convolve(gl_, np.ones(W) / W, 'same')); mix *= gl_
g = 1 / (tpk(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('effects RMS per beat (dB):', ' '.join(f'{i}:{db(sfx[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
if FELLBACK: print('fallbacks:', ', '.join(sorted(FELLBACK)))
if MISSING: print('WARNING: no recordings in', ', '.join(sorted(MISSING)), f'under {lib.root}: those cues were skipped (does EP/assets.txt fetch sfx-v1?)')
