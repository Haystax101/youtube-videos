"""Voice + suspense score + recorded CC0 sound design for "This goalie refused to play without a mask" (045), at the
template levels (023 / 030-043): effects 0.24*tanh(fx*0.15/0.24) under the narration, beds x0.4, music 0.033 ducked 55 %
under the voice, CUE 0.6 (as 043). Recordings come from the runners' library (release sfx-v1 via EP/assets.txt; SFX_ROOT overrides
assets/sfx), picked by duration rank (0 = longest: ambiences; -1 = shortest: single hits) and hits by their loudest moment,
never by file name. A cue whose folders are empty is skipped (listed at the end), never a crash. Every cue is keyed to the
narration's words (WT), so a new timeline.json (the Chatterbox voice) just needs a re-run; a word the voice spells
differently falls back to a prefix match, then its beat's start, with a warning.
No synthesised noise: built sounds are tonal (the slap shot's clack modes, the glove and pad thuds, the boards, stick taps,
the referee's pea whistle (FM/AM sine), the scoreboard buzzer (harmonic tone), the soundfont arena organ, scoreboard flip
ticks, the mask's shell knock, the door latch, a locker clang, crowd gasp / groan / laugh voices, a chicken "bawk", a
slide whistle, the brick's thud). Recorded skate strokes, crowds, hums and site beds are band-limited under 4.5 kHz.
Signature motifs: the SLAP SHOT (practice, New York, Detroit, the loop's last shot), the GLOVE SAVE (the hook at ~0.4 s,
the return, the streak, every goalie, today) and SKATE strokes and stops with spray.
LOOP (045 trial): the last shot launches the puck and its whoosh, with the rink bed, runs past the end and wraps onto the
start (fx and music), and the end fade is a 10 ms anti-click only, so the Short loops seamlessly into the hook's glove save.
Places: the packed 1950s rink (crowd, calls, a hum, skates, the organ under the stands), the empty practice rink, the
dressing room (hum, the crowd muffled through the walls, a clock), the sunny building site, the bright modern arena.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here) and prints the effects level per beat.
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
voice = deess(voice, share=0.22, depth=0.4) * 10 ** ((-22.0 - vlevel(voice)) / 20)   # a firmer de-ess (as 036)
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
CUE = 0.6  # all cue gains (as 043): tools/qa.py wants the voice >= 8 LU over music + effects (045: music 0.033 for ~9 LU)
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
def _hook_save():   # the hook's glove save is staged in video time (rink1959.js HOOK_SAVE, frame 1 = 0), not on a word
    import re as _re
    try: return float(_re.search(r'HOOK_SAVE\s*=\s*([\d.]+)', open(f'{REPO}/prototypes/ricks-look/rink1959.js').read()).group(1))
    except Exception: return 0.38
T_SAVE = _hook_save()   # 0.38 s: frame 1 has the puck already flying at his bare face, the trapper snaps it out of the air
T_PAD2 = 1.6            # shots_a.js A1: a pad save on a second puck (its 'impact' fx at 1.6 s)
T_STICK = -0.75         # rink1959.js hookStage: the puck leaves the shooter's stick 0.75 s before frame 1 (the loop's last shot)

# ---- HOOK (frame 1: a puck already flying at a maskless goalie's bare face; a glove save at ~0.4 s, ice spray; "bare
# face": push into his face): the packed rink; the puck's whoosh wraps in from the video's end (the loop); the GLOVE SAVE
# and a crowd roar at the save, a skate stop with spray; a heartbeat thump under "bare face"
hd0, pk0, br0, fc0 = WT(0, 'hard'), WT(0, 'puck'), WT(0, 'bare'), WT(0, 'face')
arena(0.35, B_(1) + 0.1, 1.0, 0, 30.0, organ_=False, seed=0)   # 0-0.4 s: the end's rink bed wraps in (loop)
save(T_SAVE, 1.0, 0); roar(T_SAVE + 0.1, 0.35, 0, 1.8); stop(T_SAVE + 0.15, 0.5, 0); padhit(T_PAD2, 0.6, 1); whp(T_PAD2 - 0.2, 0.2, 0.35, -2)
place(thump(55, 0.25), br0, 0.4); place(thump(48, 0.22), br0 + 0.22, 0.28); place(thump(55, 0.25), fc0 + 0.3, 0.35)
# ---- 1950s (a dolly along the boards past bare-faced goalies; "scared": teammates at the bench laugh at a mask on a hook,
# one flaps his arms): the rink with the organ, skates and pad saves in the track-past, laughs and a "bawk" on "scared"
ni1, ev1, gl1, ma1, sc1 = WT(1, 'nineteen'), WT(1, 'every'), WT(1, 'goalie'), WT(1, 'mask'), WT(1, 'scared')
whp(B_(1) - 0.05, 0.25, 0.6, 0)
arena(B_(1) - 0.1, B_(2) + 0.1, 1.0, 2, 5.0, seed=1)
skates(ni1, ma1, 0.35, 0.45, 1); padhit(ni1 + 0.5, 0.45, 1); save(ev1 + 0.1, 0.5, 2); padhit(gl1 + 0.2, 0.45, 3)
laughs(sc1 - 0.1, 0.35, 9); bawk(sc1 + 0.25, 0.28)
# ---- PLANTE (Plante skating out of his net with the puck, the camera tracking; the Montreal crowd cheering; a trophy-shelf
# flash on "best"; then the practice rink: the pale mask, pucks flying at him): skates and stick taps, a cheer on
# "montreal", a glint on "best", then the empty practice rink (hum, echoing pucks off his pads and glove)
ja2, pl2, mo2, be2, he2, wr2, ms2, on2, pr2 = (WT(2, 'jacques'), WT(2, 'plays'), WT(2, 'montreal'), WT(2, 'best'), WT(2, "he's"),
                                               WT(2, 'wearing'), WT(2, 'mask'), WT(2, 'only'), WT(2, 'practice'))
arena(B_(2) - 0.1, he2, 1.0, 3, 18.0, seed=2); skates(ja2, mo2 + 0.4, 0.45, 0.4, 3)
for j in range(4): tap(pl2 + j * 0.19, 0.25, 950 + 40 * j)
roar(mo2, 0.4, 2, 1.8); place(ding(2640, 0.3, 0.6), be2 + 0.1, 0.14)
whp(he2 - 0.1, 0.25, 0.6, 1)
bedf('hum', 2, he2 - 0.1, B_(3) + 0.1, 0.6, 60, 1200, 4.0, 0.3); skates(he2, wr2, 0.25, 0.45, 5)
for j, t_ in enumerate((wr2, ms2 + 0.1, on2 + 0.05, pr2 + 0.1)):
    slap(t_ - 0.3, 0.3, 10 + j); (save if j % 2 else padhit)(t_, 0.5, 10 + j); place(reverb(thump(90, 0.1), SR, 1.6, 0.4)[: SR], t_, 0.15)
# ---- 1959 (New York: the clock reads 3:00 counting; the shooter winds up; the puck streaks; Plante's head snaps back): the
# New York crowd and organ, the clock flipping on "three", skates in the wind-up, the SLAP on "slap", the puck's whoosh and a
# DULL hard thud on "smashes" (not gory), the crowd's gasp
no3, ny3, th3, mi3, sl3, sm3, fc3 = WT(3, 'november'), WT(3, 'new'), WT(3, 'three'), WT(3, 'minutes'), WT(3, 'slap'), WT(3, 'smashes'), WT(3, 'face')
whp(B_(3) - 0.05, 0.3, 0.7, 2)
arena(B_(3) - 0.1, B_(4) + 0.1, 1.0, 4, 40.0, seed=3); flips(th3, 0.6, 2); flips(mi3 + 0.2, 0.5, 2)
skates(mi3, sl3 - 0.1, 0.45, 0.35, 7); slap(sl3, 1.0, 3)
place(thump(105, 0.25), sm3 + 0.02, 0.8); place(knock(310, 0.15), sm3 + 0.02, 0.5); hitf('impact', 2, sm3 + 0.02, 0.35, 0.25, 60, 2500, pre=0.01)
gasp(sm3 + 0.15, 0.6, 9, 5); padhit(fc3 + 0.2, 0.35, 8)   # he drops to the ice
# ---- NOSE (Plante on the ice holding his face, a referee whistling, the crowd on its feet; the trainer helps him off down
# the corridor; a stitch cutaway): the REFEREE WHISTLE on "nose", a murmuring crowd, skates helping him off on "rushed",
# corridor footsteps, the needle's soft ticks on "stitched"
no4, br4, ru4, of4, st4 = WT(4, 'nose'), WT(4, 'breaks'), WT(4, 'rushed'), WT(4, 'off'), WT(4, 'stitched')
arena(B_(4) - 0.1, of4 + 0.3, 0.9, 5, 12.0, organ_=False, seed=4); bedf('crowd', 2, B_(4), of4 + 0.3, 0.45, 120, 3000, 50.0, 0.4)
whistle(no4 - 0.05, 0.55, 0.45); whistle(no4 + 0.5, 0.5, 0.3, seed=1)
skates(ru4, of4 + 0.3, 0.3, 0.5, 9); steps(of4, B_(5), 0.3, 0, 6.0, 1.2)
bedf('hum', 0, of4, B_(5) + 0.1, 0.4, 60, 1200, 3.0, 0.3); stitch(st4 + 0.05, 0.6)
# ---- NO BACKUP (the bench: an empty spot, a "?"; the dressing room: Plante, plaster on his nose, holds up the pale mask to
# Blake): the bench by the rink (a "?" pop on "backup"), the DRESSING-ROOM DOOR on "so", the room, the MASK on "mask"
ba5, so5, co5, bk5, ms5 = WT(5, 'backup'), WT(5, 'so'), WT(5, 'coach'), WT(5, 'back'), WT(5, 'mask')
arena(B_(5) - 0.1, so5, 0.8, 0, 60.0, organ_=False, seed=5); place(pop(560, 0.12), ba5 + 0.15, 0.3)
door(so5 - 0.15, 0.6); room(so5 + 0.1, B_(7) - 0.2, 1.3, 0.0)
maskknock(ms5 - 0.05, 0.7)
# ---- BLAKE (Blake furious, fedora, red face, arms waving; then he sighs and waves a hand "fine", a plaster): a LOCKER slam
# and a grumble on "furious", a sigh on "gives in", the room's clock under "just until the cut heals"
fu6, gv6, ju6 = WT(6, 'furious'), WT(6, 'gives'), WT(6, 'just')
locker(fu6, 0.8); grumble(fu6 + 0.3, 0.35); sigh(gv6 - 0.1, 0.35)
# ---- RETURN (Plante skates out of the tunnel in the mask, the camera tracking backwards ahead of him; the crowd stares;
# a save; the scoreboard flips to 3-1; teammates mob him): the tunnel DOOR and skates on "skates", the crowd's murmur and a
# hush on "stares", the SAVE on "montreal", the BUZZER on "wins", a roar, the ORGAN "charge!", stick taps
pl7, sk7, ms7, cr7, st7, mo7, wi7 = WT(7, 'plante'), WT(7, 'skates'), WT(7, 'mask'), WT(7, 'crowd'), WT(7, 'stares'), WT(7, 'montreal'), WT(7, 'wins')
door(B_(7) - 0.3, 0.5, slam=True)
arena(sk7 - 0.2, cr7, 1.1, 1, 25.0, organ_=False, seed=7); skates(sk7, cr7, 0.5, 0.38, 11); stop(ms7 + 0.2, 0.45, 2)
bedf('crowd', 3, cr7 - 0.1, mo7, 0.45, 150, 2500, 4.0, 0.3); gasp(st7, 0.4, 9, 12)   # the hush
arena(mo7 - 0.2, B_(8) + 0.1, 1.0, 1, 34.0, organ_=False, seed=8); slap(mo7 - 0.35, 0.5, 4); save(mo7 + 0.1, 0.9, 4)
flips(wi7, 0.6, 3); buzzer(wi7 + 0.05, 0.3); roar(wi7 + 0.1, 0.6, 1, 2.6); charge(wi7 + 0.5, 0.7); sticktaps(wi7 + 0.2, 0.4, 12, 1.0)
# ---- STREAK (*18 GAMES*: a montage of wins, a counter climbing 1..18 as fast saves flash, the camera orbiting the masked
# goalie): a roaring crowd and the organ, a SAVE / PAD hit on most words, the counter's flip ticks, a roar on "loss"
th8, kp8, wn8, ei8, ga8, wo8, lo8 = WT(8, 'then'), WT(8, 'keep'), WT(8, 'winning'), WT(8, 'eighteen'), WT(8, 'games'), WT(8, 'without'), WT(8, 'loss')
arena(B_(8) - 0.1, B_(9) + 0.1, 1.15, 0, 45.0, organ_=False, seed=9); bedf('cheer', 2, B_(8), B_(9) + 0.1, 0.4, 150, 3500, 3.0, 0.3)
organ_phr(kp8, [62, 66, 69, 74, 0, 69, 74], 0.13, 0.5)
for j, t_ in enumerate((th8, kp8, wn8, wn8 + 0.3, ei8, ga8, wo8)): (save if j % 2 == 0 else padhit)(t_ + 0.05, 0.55, 20 + j); whp(t_ - 0.1, 0.18, 0.3, -1 - j % 2)
t = ei8; j = 0
while t < lo8: flips(t, 0.35, 1); t += (lo8 - ei8) / 18; j += 1
roar(lo8, 0.5, 4, 2.2)
# ---- MYSTERY (Blake in the stands, arms folded, scowling while the crowd celebrates around him; a "?" pop): the crowd's
# cheering, lower, a grumble on "coach", a "?" pop on "gone"
co9, go9 = WT(9, 'coach'), WT(9, 'gone')
arena(B_(9) - 0.1, E__(9) + 0.2, 0.7, 0, 52.0, organ_=False, seed=10); grumble(co9, 0.3, 17); place(pop(560, 0.12), go9 + 0.1, 0.3)
# near-silence before "You see"
# ---- SEE (Blake's POV: the puck at Plante's skates, the mask's chin edge, a dotted blind-spot cone; then one night in March:
# Blake points, Plante takes off the mask and hands it over): a zoom whoosh on "see", the puck tapped on the ice on "puck",
# soft cone beeps on "feet", then the March rink and the mask coming off on "off"
ys, pk10, ft10, on10, mk10, of10 = WT(10, 'see'), WT(10, 'puck'), WT(10, 'feet'), WT(10, 'one'), WT(10, 'makes'), WT(10, 'off')
whp(ys - 0.05, 0.3, 0.7, 1)
bedf('crowd', 0, ys, on10, 0.35, 120, 2500, 70.0, 0.4); tap(pk10, 0.4, 1000); tap(pk10 + 0.25, 0.3, 980)
for j in range(3): place(ding(1480 * (1 + 0.12 * (j == 2)), 0.2, 0.18), ft10 + j * 0.15, 0.12)
whp(on10 - 0.1, 0.25, 0.6, 0); arena(on10 - 0.1, B_(11) + 0.05, 0.85, 2, 80.0, seed=11); skates(on10 + 0.2, mk10, 0.25, 0.5, 13)
maskknock(of10, 0.7)
# ---- ANALOGY (a sunny building site: a foreman tells a builder to take off his yellow hard hat; a brick drops nearby):
# the site (traffic, machinery, birds, hammers), the plastic hard hat knocked on "hat", a slide whistle and a BRICK on "down"
ha11, sl11, dn11 = WT(11, 'hat'), WT(11, 'slowing'), WT(11, 'down')
whp(B_(11) - 0.05, 0.3, 0.7, 2)
site(B_(11) - 0.1, B_(12) + 0.05, 1.0, 5.0); place(modal([780, 1650], [0.02, 0.012], [1, 0.4], 0.1), ha11, 0.35)
slide(sl11 + 0.1, 1.0, max(0.25, dn11 - sl11 - 0.1)); brick(dn11 + 0.05, 0.9)
# ---- LOSS (a Detroit-style team scores, the scoreboard flips to 0-3; Plante snaps the mask back on in the dressing room,
# Blake sheepish): the rink, the SLAP on "montreal", the puck into the net and a soft BUZZER on "loses", a crowd GROAN, the
# scoreboard flipping on "three" and "nil"; then the DOOR on "mask" and the mask snapped on on "back"
mo12, lo12, th12, nl12, ms12, bk12, gd12 = WT(12, 'montreal'), WT(12, 'loses'), WT(12, 'three'), WT(12, 'nil'), WT(12, 'mask'), WT(12, 'back'), WT(12, 'good')
whp(B_(12) - 0.05, 0.25, 0.6, 1)
arena(B_(12) - 0.1, ms12, 0.9, 4, 90.0, organ_=False, seed=12); slap(mo12, 0.8, 5); net(mo12 + 0.4, 0.8)
buzzer(lo12, 0.28, 0.8, 140.0); groan(lo12 + 0.1, 0.55); flips(th12, 0.55, 2); flips(nl12, 0.55, 2)
door(ms12 - 0.2, 0.6, slam=True); room(ms12 + 0.25, B_(13) + 0.05, 1.2, 10.0); maskknock(bk12, 0.8); place(pop(700, 0.06), bk12 + 0.25, 0.3)
# ---- EVERY GOALIE (a fast track along a line of goalies in many colours, all in masks, getting more modern): the crowd
# growing into the modern arena, a whoosh and a SAVE per goalie on the words, a roar on "one"
wi13, fi13, ye13, ne13, ev13, lg13, on13 = WT(13, 'within'), WT(13, 'fifteen'), WT(13, 'years'), WT(13, 'nearly'), WT(13, 'every'), WT(13, 'league'), WT(13, 'one')
whp(B_(13) - 0.05, 0.3, 0.7, 0)
arena(B_(13) - 0.1, ev13, 0.9, 3, 100.0, organ_=False, seed=13); modern(ev13 - 0.2, B_(14) + 0.1, 0.9, 10.0)
for j, t_ in enumerate((wi13, fi13, ye13, ne13, ev13, lg13)): whp(t_ - 0.05, 0.2, 0.35, -1 - j % 2); (save if j % 2 else padhit)(t_ + 0.12, 0.5, 30 + j)
roar(on13, 0.45, 5, 2.0)
# ---- LOOP ("Today": a modern goalie in a modern mask in a bright arena, the camera orbiting; "Back then": back to the 1950s
# rink, the final ~1.2 s = the hook's framing, the puck starting its flight at the bare-faced goalie): the modern arena and a
# SAVE on "goal"; a whoosh into the 1950s rink on "back"; the SLAP just before the end and the puck's whoosh running across
# the loop point into the hook (the end wraps onto the start below)
to14, go14, bk14 = WT(14, 'today'), WT(14, 'goal'), WT(14, 'back')
modern(B_(14) - 0.1, bk14 + 0.2, 1.0, 20.0); save(go14 + 0.1, 0.6, 40); slap(go14 - 0.25, 0.35, 41)
whp(bk14 - 0.05, 0.3, 0.7, 1); arena(bk14 - 0.1, D_ + 0.8, 1.0, 0, 26.0, organ_=False, seed=14)
SL_END = D_ + T_STICK; slap(SL_END, 0.5, 6); whp(D_ - 0.3, 0.35, 0.3 + T_SAVE + 0.05, 0)   # the shot; the puck's whoosh runs over the loop point into the save
# ---- LOOP SEAM: everything placed past the video's end (beds, the whoosh, ring-outs) wraps onto the start, so the end flows into the hook
_e0 = int(D_ * SR); _W = int(2.5 * SR); fx[:_W] += fx[_e0:_e0 + _W]; fx[_e0:] = 0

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
mix = pad(voice) + pad(m) * 0.0 * duck + sfx   # music dropped (george 28 Dec 17:42): effects and ambience only
end = int(D_ * SR); k = int(0.01 * SR); mix[end - k:end] *= np.linspace(1, 0, k); mix[end:] = 0   # the video ends 0.3 s after the last word (10 ms anti-click only: the Short loops)
mix[:int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))   # and 5 ms in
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
