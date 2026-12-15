"""Voice + hype score + recorded CC0 sound design for "What if you had to fly faster than sound with two broken ribs?" (038),
at the template levels (023 / 030-037): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music
0.042 ducked 55 % under the voice. Recordings come from the runners' library (release sfx-v1 via EP/assets.txt; SFX_ROOT
overrides assets/sfx), picked by duration rank (0 = longest: ambiences; -1 = shortest: single hits) and hits by their
loudest moment, never by file name. A cue whose folders are empty is skipped (listed at the end), never a crash. Every cue
is keyed to the narration's words (WT), so a new timeline.json (the Chatterbox voice) just needs a re-run; a word the
voice spells differently falls back to a prefix match, then its beat's start, with a warning.
No synthesised noise: built sounds are tonal (the four-engine bomber drone, the radial prop engines, the rocket's low
roar body, rivet rattles, the lever and hatch clunks, the bomb-bay latch, the sonic-boom thumps, crickets, hooves, the
whinny, the radio squelch and chatter, the speedboat motor, the warm sting). Recorded beds are band-limited under 4.5 kHz.
Three signature motifs escalate through the story: the SHAKE (rivets rattling: the test plane in 1947, the rocket plane in
the hook, building in the cockpit from "shake" until it stops dead at MACH 1), the CLUNK (the heavy hatch lever: tried
and failed, shoved shut with the broom handle, the bomb-bay latch, the drawer slammed on the secret) and the ROAR / BOOM
(the rocket roar in the hook, ignition on "light", the double sonic BOOM after "Mach one").
Place beds: the desert air base (wind, distant prop engines, mechanics' tools, radio chatter), the night ranch (crickets,
hooves, a whinny), the doctor's office (clock), the cockpit (a hum, the hatch), the hangar (tools, the saw), the sky
(the bomber's drone, wind), the rocket flight, calm air after MACH 1, the sunny lake (speedboat), the records office.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here) and prints the effects level per beat.
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=38, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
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
def drone_(a, b, g, f0=55.0, nh=12, wob=0.3, lo=30, hi=1200, ramp=None):   # a machine drone: a harmonic stack, slow wobble
    if b - a < 0.2: return
    t = _t(b - a); f = f0 * (1 + 0.006 * np.sin(2 * np.pi * wob * t)) * (1 if ramp is None else 1 + ramp * t / (b - a)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) / h for h in range(1, nh + 1)); place(fade(norm(band(y, lo, hi)), 0.4, 0.4), a, g)
# ---- the three signature motifs (tone-built)
def rattle(a, b, g, d0=0.09, d1=0.035, seed=11, lo=500, hi=1600, grow=True):   # the SHAKE: rivets and panels rattling,
    # tiny metal knocks getting denser (and louder if grow) from a to b
    if b - a < 0.1: return
    rng = np.random.default_rng(seed); t = a
    while t < b:
        f = (t - a) / (b - a); amp = (0.4 + 0.6 * f) if grow else 1.0
        place(modal(list(rng.uniform(lo, hi, 3)), [0.012, 0.008, 0.005], [1, 0.6, 0.3], 0.05, False), t, g * amp * rng.uniform(0.5, 1.0))
        if rng.random() < 0.25: place(knock(rng.uniform(140, 240), 0.12), t, 0.5 * g * amp)
        t += d0 + (d1 - d0) * f * rng.uniform(0.7, 1.3)
def clunk(at, g, f=210.0, latch=True):   # the CLUNK: a heavy steel lever / hatch: a low struck body, a thump, a latch click
    place(modal([f, f * 2.3, f * 3.7, f * 5.1], [0.12, 0.07, 0.04, 0.025], [1, 0.6, 0.35, 0.2], 0.7), at, 0.6 * g)
    place(thump(75, 0.45), at, 0.7 * g); hitf('metal', -1, at, 0.35 * g, 0.4, 80, 4000)
    if latch: place(tick(1900.0), at + 0.07, 0.5 * g); place(knock(420, 0.12), at + 0.09, 0.35 * g)
def strain(at, g, f=150.0):   # the lever pushed and not moving: a grinding low tonal groan
    t = _t(0.6); fr = f * (1 + 0.03 * np.sin(2 * np.pi * 23 * t)); ph = np.cumsum(fr) / SR
    place(band(sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 14)) * np.sin(np.pi * t / 0.6), 80, 2500) / 4, at, g)
def roar(a, b, g=1.0, start=0.0, ramp=0.15):   # the rocket ROAR: four chambers of alcohol and oxygen: a recorded low fire
    # rumble and thunder body, band-limited, over a tone-built low harmonic roar that climbs a little
    bedf('fire', 0, a, b, 0.9 * g, 40, 2500, start, 0.15, r=0.6); bedf('thunder', 0, a, b, 0.8 * g, 30, 900, start + 5, 0.2)
    drone_(a, b, 0.10 * g, 46.0, 18, 3.1, 30, 1600, ramp); drone_(a, b, 0.05 * g, 69.3, 10, 4.3, 40, 1800, ramp)
def boom(at, g):   # the double sonic BOOM: two big falling thumps a fifth of a second apart, each with a recorded rumble
    for j, (dt, k) in enumerate(((0.0, 1.0), (0.2, 0.85))):
        place(thump(52, 0.9), at + dt, 1.1 * g * k); place(thump(95, 0.4), at + dt, 0.4 * g * k)
        hitf('thunder', -1 - j, at + dt, 0.6 * g * k, 1.6, 30, 1500); hitf('impact', -1, at + dt, 0.35 * g * k, 0.5, 40, 2500)
# ---- tone-built world sounds
def prop(a, b, g, f0=38.0, start=0.0):   # distant radial prop engines: a recorded plane far off and a low firing buzz
    bedf('plane', 0, a, b, 0.8 * g, 60, 1500, start, 0.5); drone_(a, b, 0.05 * g, f0, 14, 1.7, 40, 900)
def bomber(a, b, g=1.0, start=0.0):   # the four-engine bomber: four slightly detuned radial engines beating, a recorded plane
    for j, f0 in enumerate((37.6, 38.1, 38.9, 39.4)): drone_(a, b, 0.07 * g, f0, 16, 0.4 + 0.3 * j, 30, 1400)
    bedf('plane', 0, a, b, 0.9 * g, 40, 2500, start, 0.5)
def radio(at, g, n_=4, seed=7):   # radio chatter: a squelch beep, a few clipped voiced syllables band-limited like a radio
    t = _t(0.08); place(np.sin(2 * np.pi * 1450 * t) * np.sin(np.pi * t / 0.08), at, 0.25 * g)
    rng = np.random.default_rng(seed); t0 = at + 0.12
    for j in range(n_):
        dur = rng.uniform(0.1, 0.2); f0 = rng.uniform(115, 150)
        place(band(voiced(dur, (f0, f0 + 10), seed + j, 1, ((700, 200), (1500, 300)), 0.15, 0.2, 0.7), 400, 2600), t0, 0.5 * g); t0 += dur + rng.uniform(0.02, 0.08)
    t = _t(0.06); place(np.sin(2 * np.pi * 1200 * t) * np.sin(np.pi * t / 0.06), t0 + 0.05, 0.2 * g)
def tools(a, b, g, seed=21):   # mechanics' tools: a wrench clink, a hammer tap, a dropped spanner, now and then
    rng = np.random.default_rng(seed); t = a + 0.3
    while t < b - 0.2:
        r = rng.random()
        if r < 0.4: place(clink(rng.uniform(1300, 2200), 0.5), t, g * 0.5)
        elif r < 0.75: place(clang(rng.uniform(380, 520), 0.5), t, g * 0.35); place(clang(rng.uniform(380, 520), 0.4), t + 0.28, g * 0.25)
        else: hitf('metal', -2, t, g * 0.5, 0.4, 150, 4000)
        t += rng.uniform(0.9, 1.6)
def desert(a, b, g=1.0, start=0.0, radio_=True):   # the desert air base: wind over the dry lake, prop engines far off, tools
    bedf('wind', 0, a, b, 0.7 * g, 80, 2500, start, 0.5); prop(a, b, 0.6 * g, 38.0, start + 3); tools(a, b, 0.25 * g, int(start) + 21)
    if radio_ and b - a > 1.5: radio(a + 0.6, 0.35 * g, 4, int(start) + 3)
def crickets(a, b, g, seed=31):   # crickets: trains of short tonal chirps around 4 kHz, a few insects out of step
    rng = np.random.default_rng(seed)
    for v in range(3):
        f = rng.uniform(3800, 4300); per = rng.uniform(0.45, 0.7); t = a + rng.uniform(0, per)
        while t < b - 0.1:
            e = env_(t, a, b, 0.4)
            for p in range(3): tt = _t(0.018); place(np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / 0.018), t + p * 0.03, 0.12 * g * e)
            t += per * rng.uniform(0.9, 1.1)
def hooves(a, b, g, per=0.55, seed=41):   # horse hooves walking on hard desert ground: clip-clop pairs
    rng = np.random.default_rng(seed); t = a
    while t < b - 0.1:
        e = env_(t, a, b, 0.3); place(knock(rng.uniform(380, 460), 0.1), t, 0.45 * g * e); place(knock(rng.uniform(300, 360), 0.1), t + 0.13, 0.35 * g * e)
        place(thump(120, 0.08), t, 0.2 * g * e); t += per * rng.uniform(0.92, 1.08)
def whinny(at, g, dur=0.9):   # a horse's whinny: a high voiced glide with a fast whinnying vibrato, falling away
    t = _t(dur); f = 520 * (1 + 0.35 * np.sin(np.pi * np.clip(t / (dur * 0.5), 0, 1)) - 0.45 * t / dur) * (1 + 0.06 * np.sin(2 * np.pi * 13 * t)); ph = np.cumsum(f) / SR
    y = sum((1 / h) * (1 + 2 * np.exp(-((h * 520 - 1300) / 400) ** 2)) * np.sin(2 * np.pi * h * ph) for h in range(1, 8))
    place(band(y * np.clip(t / 0.05, 0, 1) * np.exp(-t / (dur * 0.6)), 200, 4000) / 3, at, g)
def saw(a, b, g, per=0.32):   # a hand saw through a broom handle: back-and-forth rasping strokes (recorded wood creak/rasp
    # slices, sped up and band-limited), a little wooden knock at each turn
    t = a; j = 0
    while t < b - 0.15:
        hitf('creak', -1 - (j % 2), t, 0.45 * g, per * 0.9, 300, 4000, j % 3, r=1.8); place(knock(600, 0.06), t, 0.12 * g); t += per; j += 1
def motor(a, b, g, f0=85.0, f1=135.0):   # a speedboat outboard: a buzzy odd-harmonic stack revving up, with a tonal bounce
    if b - a < 0.2: return
    t = _t(b - a); f = (f0 + (f1 - f0) * (t / (b - a)) ** 0.7) * (1 + 0.02 * np.sin(2 * np.pi * 5 * t)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 24, 2)) * (0.8 + 0.2 * np.sin(2 * np.pi * 2 * ph))
    place(fade(norm(band(y, 60, 2500)), 0.3, 0.3), a, g)
def sting(at, g):   # the light warm sting: a soft bell chord (major sixth), shimmering out
    for j, f in enumerate((659.3, 830.6, 987.8, 1318.5)): place(ding(f, 0.3, 1.6), at + j * 0.06, g * (0.5 if j < 3 else 0.35))
def calm(a, b, g, start=0.0):   # calm high air after MACH 1: a soft low wind and a gentle cockpit hum
    bedf('wind', 3, a, b, 0.6 * g, 80, 1500, start, 0.6); drone_(a, b, 0.03 * g, 110.0, 5, 0.2, 60, 1200)
def cockpit(a, b, g, start=0.0):   # the cockpit on the ground: a soft electrical hum, the wind outside
    bedf('hum', 0, a, b, 0.5 * g, 60, 1500, start, 0.4); bedf('wind', 1, a, b, 0.35 * g, 80, 1500, start + 6, 0.4)

# ---- HOOK (the orange rocket plane streaking across a deep blue sky with flames and a ripple cone; YOU in the cockpit
# wincing on "two broken ribs"): the rocket ROAR from the first word, a whoosh past on "faster", the SHAKE in the cockpit
# from "two" and a wince on "ribs"
fl0, fa0, so0, tw0, rb0 = WT(0, 'fly'), WT(0, 'faster'), WT(0, 'sound'), WT(0, 'two'), WT(0, 'ribs')
roar(0.0, B_(1) + 0.1, 0.9, 10.0, 0.1); whoosh(fa0, 0.5, 0, 1.2, 3000); hitf('whoosh', -2, so0, 0.25, 0.6, 0, 3000)
rattle(tw0 - 0.1, B_(1), 0.25, 0.07, 0.04, 11); wince(rb0 + 0.2, 0.35)
# ---- 1947 (the desert base on the dry lake; a silver test plane shaking hard; an engineer shaking his head): the base bed
# (wind, prop engines, tools, radio chatter), the test plane's engine whining up and the SHAKE on "shake"; a chalk tap
ni1, pl1, sh1, so1, th1, dn1 = WT(1, 'nineteen'), WT(1, 'planes'), WT(1, 'shake'), WT(1, 'some'), WT(1, 'think'), WT(1, 'done')
whoosh(B_(1) - 0.05, 0.25, 1, 0.8)
desert(B_(1) - 0.1, B_(3) + 0.2, 1.0, 0.0)
drone_(pl1 - 0.2, so1 + 0.2, 0.12, 62.0, 14, 2.5, 40, 2000, 0.35); whoosh(pl1, 0.3, 2, 0.9, 3000)
rattle(sh1 - 0.05, so1 + 0.1, 0.4, 0.06, 0.025, 12); clunk(sh1 + 0.25, 0.25, 300, False)
place(tick(2100.0), th1, 0.4); place(tick(2300.0), th1 + 0.18, 0.35); place(knock(260, 0.15), dn1, 0.25)   # chalk on the board
# ---- YOU (walking up to the orange plane, a mechanic waving): boots on the hardstand, a radio call, a wrench clink, the
# plane's fuel truck idling low
pk2, tr2, or2, ro2 = WT(2, 'picked'), WT(2, 'try'), WT(2, 'orange'), WT(2, 'rocket')
steps(B_(2) + 0.1, or2, 0.4, 0, 2.0); radio(pk2, 0.4, 3, 9); bedf('truck', 0, tr2, B_(3), 0.4, 40, 1500, 8.0, 0.4)
place(clink(1800, 0.5), or2, 0.25); place(knock(320, 0.2), ro2 + 0.2, 0.25)   # a hand slapped on the orange skin
# ---- 2 NIGHTS TO GO (the moonlit ranch: YOU and your WIFE riding; YOU tumbles off; sitting in the dust): crickets, a
# far farm bed, HOOVES walking from "riding", a whinny and the THUD on "fall off", a dust skid, an "oof" wince on "break"
tn3, ri3, fl3, hs3, br3, rb3 = WT(3, 'two'), WT(3, 'riding'), WT(3, 'fall'), WT(3, 'horse'), WT(3, 'break'), WT(3, 'ribs')
whoosh(B_(3) - 0.05, 0.25, 0, 0.8)
crickets(B_(3) - 0.1, B_(4) + 0.2, 1.0); bedf('farm', 0, B_(3) - 0.1, B_(4) + 0.2, 0.3, 100, 3000, 20.0, 0.5)
bedf('wind', 4, B_(3) - 0.1, B_(4) + 0.2, 0.3, 80, 1200, 15.0, 0.5)
hooves(tn3 + 0.2, fl3 + 0.1, 0.8, 0.5, 41); hooves(ri3 + 0.25, B_(4) - 0.3, 0.5, 0.58, 42)
whinny(fl3 - 0.1, 0.35); hitf('fall', 0, fl3 + 0.3, 0.3, 0.6, 0, 3000); place(thump(65, 0.5), hs3 - 0.05, 0.9)
hitf('impact', -1, hs3 - 0.05, 0.45, 0.4, 40, 2500); hitf('sheets', 1, hs3 + 0.1, 0.25, 0.5, 200, 3500)   # the dust skid
wince(br3, 0.4); place(voiced(0.5, (150, 170), 23, 1, glide=0.1, fall=0.35, decay=0.6), rb3 + 0.2, 0.25)
# ---- SECRET (the officer with the clipboard and the GROUNDED stamp; the doctor's office at night taping your ribs): a
# pencil scratch, the GROUNDED STAMP on "grounded"; from "doctor" a ticking wall clock, the TAPE torn off the roll on
# "tapes" (twice) and a soft "shh"-free finger to the lips (a hum of the lamp)
fi4, gr4, dc4, sc4, tp4, up4 = WT(4, 'finds'), WT(4, 'grounded'), WT(4, 'doctor'), WT(4, 'secretly'), WT(4, 'tapes'), WT(4, 'up')
whoosh(B_(4) - 0.05, 0.2, 1, 0.7)
desert(B_(4) - 0.1, dc4 - 0.1, 0.6, 30.0, False); hitf('paper', -1, fi4, 0.25, 0.4, 300, 4000)
hitf('stamp', -1, gr4 + 0.15, 0.7, 0.5, 60, 4000); place(thump(85, 0.3), gr4 + 0.15, 0.5)
whoosh(dc4 - 0.1, 0.18, 0, 0.6)
bedf('clock', 0, dc4 - 0.1, B_(5) + 0.2, 0.7, 300, 4000, 10.0, 0.3); bedf('hum', 2, dc4 - 0.1, B_(5) + 0.2, 0.25, 60, 1500, 2.0, 0.3)
hitf('paper', -2, tp4, 0.45, 0.45, 300, 4500, r=1.4); hitf('paper', -3, up4, 0.4, 0.4, 300, 4500, r=1.5)   # tape torn
place(squeak(1300, 0.12, 0.4), tp4 - 0.1, 0.12)
# ---- HATCH (YOU in the cockpit reaching across to the heavy hatch lever with the right arm, wincing): the cockpit hum,
# the lever STRAINING on "slamming", a half CLUNK that doesn't latch on "lever", a wince on "arm", a breath out on "can't"
lk5, sl5, lv5, ar5, yc5 = WT(5, 'locking'), WT(5, 'slamming'), WT(5, 'lever'), WT(5, 'arm'), WT(5, "can't")
whoosh(B_(5) - 0.05, 0.25, 1, 0.8)
cockpit(B_(5) - 0.1, B_(6) + 0.1, 1.0, 5.0); hitf('creak', -1, lk5 + 0.1, 0.25, 0.4, 150, 3000)
strain(sl5, 0.5); clunk(lv5, 0.55, 190, latch=False); wince(ar5, 0.45)
place(voiced(0.6, (140, 160), 25, 1, ((500, 200), (900, 300)), glide=0.05, fall=0.3, decay=0.6) * 0.6, yc5 + 0.2, 0.3)
# ---- BROOM (the hangar: FRIEND saws a broom handle short; hands it up; YOU shove the lever shut): the hangar (a big room
# hum, tools, distant engines), the SAW from "saws", the cut piece dropping (a wooden clack), the lever SHOVED SHUT with a
# full CLUNK and latch on "shut"
fr6, sw6, bm6, sv6, st6 = WT(6, 'friend'), WT(6, 'saws'), WT(6, 'broom'), WT(6, 'shove'), WT(6, 'shut')
whoosh(B_(6) - 0.05, 0.25, 0, 0.8)
bedf('hum', 1, B_(6) - 0.1, sv6, 0.5, 60, 1500, 8.0, 0.4); prop(B_(6) - 0.1, sv6, 0.3, 40.0, 30.0); tools(B_(6), sv6, 0.2, 77)
saw(sw6, bm6 + 0.5, 0.8); place(knock(700, 0.12), bm6 + 0.55, 0.4); place(knock(560, 0.12), bm6 + 0.7, 0.3)
cockpit(sv6 - 0.15, B_(7) + 0.1, 0.8, 20.0); strain(sv6 - 0.05, 0.3, 170); clunk(st6, 1.0, 200)
# ---- DROP (the silver four-engine bomber climbing with the orange plane under its belly; the bomb bay drops it): the
# BOMBER's four engines beating from the first word, the bomb-bay LATCH CLUNK on "drops", the WIND RUSH as you fall
bo7, ca7, dr7, bb7 = WT(7, 'bomber'), WT(7, 'carries'), WT(7, 'drops'), WT(7, 'bomb')
whoosh(B_(7) - 0.05, 0.3, 1, 0.9)
bomber(B_(7) - 0.15, dr7 + 1.4, 1.0, 10.0); bedf('wind', 2, B_(7) - 0.1, dr7, 0.3, 80, 2000, 25.0, 0.4)
clunk(dr7 - 0.05, 0.9, 240); place(clang(420, 0.8), dr7, 0.3)
bedf('wind', 2, dr7, B_(8) + 0.3, 1.0, 80, 3000, 40.0, 0.2, r=1.2); whoosh(dr7 + 0.15, 0.5, 0, 1.4, 3500); whoosh(bb7, 0.3, 1, 0.8, 3000)
# ---- ROCKETS (YOU flips the switches, rocket flames light out of the tail; the cockpit shakes): switch clicks on
# "light", the IGNITION (a thump and whoomph) and the ROAR building from "rockets", the SHAKE building from "shake"; it all
# cuts away into the near-silence before the mystery line
li8, ro8, al8, pl8, sh8 = WT(8, 'light'), WT(8, 'rockets'), WT(8, 'alcohol'), WT(8, 'plane'), WT(8, 'shake')
Q9 = B_(9) - 0.05
hitf('click', -1, li8 - 0.15, 0.35, 0.2, 200, 4500); hitf('click', -2, li8 + 0.05, 0.3, 0.2, 200, 4500)
place(thump(48, 0.8), ro8, 1.0); hitf('whoosh', 0, ro8 - 0.05, 0.5, 1.0, 0, 2500); hitf('fire', -1, ro8, 0.4, 0.5, 60, 3000)
roar(ro8, Q9, 1.1, 30.0, 0.2); place(thump(52, 0.6), al8, 0.6)
rattle(pl8 - 0.3, Q9, 0.5, 0.06, 0.02, 13); hitf('metal', -3, sh8, 0.35, 0.6, 100, 4000)
# ---- MYSTERY (YOU puzzled in the cockpit, a "?" pop): near-silence: only a faint high-air hum, a soft pop on "how"
hw9, sd9 = WT(9, 'how'), WT(9, 'sound')
drone_(B_(9) - 0.1, B[9]['words'][-1]['e'] + 0.2, 0.025, 92.0, 4, 0.2, 60, 900); place(pop(520, 0.12), hw9 + 0.1, 0.25)
# near-silence: nothing more from the question to "see"
# ---- SEE (the air wall piling up at the nose; the bullet nose slices through, the wall splits): the airflow swelling
# as the air "piles up", a pressure groan and the SHAKE again on "wall", then the slice: a sharp whoosh on "slices"
ys, ai10, pi10, wl10, bu10, sl10, th10 = (WT(10, 'see'), WT(10, 'air'), WT(10, 'piles'), WT(10, 'wall'), WT(10, 'bullet'),
                                          WT(10, 'slices'), WT(10, 'through'))
bedf('wind', 1, ai10 - 0.2, wl10 + 0.6, 0.8, 80, 2000, 50.0, 0.5); drone_(pi10, wl10 + 0.4, 0.07, 41.0, 14, 5.0, 30, 1200, 0.3)
rattle(pi10, wl10 + 0.3, 0.3, 0.07, 0.03, 14); strain(wl10, 0.25, 110)
roar(bu10 - 0.1, th10 + 0.9, 0.55, 60.0); whoosh(sl10, 0.55, 0, 1.0, 3500); whoosh(th10, 0.35, 2, 0.8, 3500)
# ---- ANALOGY (a sunny lake: a speedboat ramping over its own bow wave, a happy driver): lapping water, birds, the
# outboard MOTOR revving from "speedboat", the hull slapping the wave on "jumping", the SPLASH down on "wave"
sb11, jp11, wv11 = WT(11, 'speedboat'), WT(11, 'jumping'), WT(11, 'wave')
whoosh(B_(11) - 0.05, 0.3, 1, 0.9)
bedf('water', 0, B_(11) - 0.1, B_(12) + 0.2, 0.7, 60, 3000, 10.0, 0.4); bedf('birds', 0, B_(11) - 0.1, B_(12) + 0.2, 0.4, 600, 4500, 5.0, 0.4)
motor(B_(11), B_(12) + 0.1, 0.22, 80.0, 140.0); hitf('water', -1, jp11, 0.4, 0.4, 80, 3000)
splash(wv11 + 0.15, 0.6, 0, 1.0); splash(wv11 + 0.5, 0.25, 1, 0.6, 1)
# ---- MACH 1 (the Machmeter needle passes 1, the shaking stops, YOU smile in calm blue sky; on the ground the double
# BOOM rattles the hangar and people look up): the ROAR and the SHAKE from "needle", the needle's tick on "Mach", the
# shaking stops dead on "one" with the double BOOM, the hangar rattling and a murmur; then smooth calm air on "smooth"
ne12, mc12, on12, ri12, su12, sm12 = WT(12, 'needle'), WT(12, 'mach'), WT(12, 'one'), WT(12, 'ride'), WT(12, 'suddenly'), WT(12, 'smooth')
roar(B_(12) - 0.1, sm12, 1.0, 80.0, 0.1); rattle(B_(12) - 0.05, on12 + 0.05, 0.55, 0.04, 0.018, 15, grow=False)
place(tick(2500.0), mc12, 0.5); place(tick(2700.0), on12, 0.4)
boom(on12 + 0.15, 1.0); rattle(on12 + 0.25, on12 + 1.2, 0.3, 0.05, 0.12, 16, grow=False)   # the hangar windows rattling
bedf('crowd', 1, on12 + 0.5, su12 + 0.4, 0.35, 150, 3000, 6.0, 0.3)
calm(su12 - 0.3, B_(13) + 0.3, 1.0, 20.0)
# ---- MONTH 8 (a TOP SECRET folder shut in a drawer, an officer finger to lips; the newspaper SOUND BARRIER BROKEN): a
# quiet office (clock), the folder slid in, the DRAWER SLAMMED and locked on "secret", a key; the newspaper unfolded on
# "eight months"
tp13, sc13, nb13, ei13, mo13 = WT(13, 'top'), WT(13, 'secret'), WT(13, "nobody's"), WT(13, 'eight'), WT(13, 'months')
whoosh(B_(13) - 0.05, 0.25, 0, 0.8)
bedf('clock', 1, B_(13) - 0.1, B_(14) + 0.2, 0.5, 300, 4000, 3.0, 0.3)
hitf('paper', -4, tp13, 0.3, 0.4, 300, 4000); clunk(sc13 + 0.2, 0.8, 260); place(tick(3000.0), sc13 + 0.6, 0.4)
hitf('paper', 0, ei13 - 0.1, 0.45, 0.8, 200, 4000, 1)
# ---- IRONY (YOU with your WIFE in front of the nose art, the broom handle in hand, a bandage): the base bed, soft, a
# wooden tap of the broom handle on "broom", the light WARM STING on "wife"
br14, bm14, pl14, wf14 = WT(14, 'broken'), WT(14, 'broom'), WT(14, 'plane'), WT(14, 'wife')
whoosh(B_(14) - 0.05, 0.25, 1, 0.8)
desert(B_(14) - 0.1, B_(15) + 0.2, 1.0, 45.0); place(knock(640, 0.12), bm14 + 0.2, 0.35); place(knock(600, 0.1), bm14 + 0.35, 0.25)
sting(wf14, 0.3)
# ---- CTA (YOU in the cockpit turning to the lens, eyebrows up): the cockpit hum and calm air, a soft pop on "comments"
cm15 = WT(15, 'comments')
whoosh(B_(15) - 0.05, 0.2, 0, 0.7)
cockpit(B_(15) - 0.1, D_ + 0.3, 1.2, 30.0); calm(B_(15) - 0.1, D_ + 0.3, 0.6, 70.0); place(pop(620, 0.12), cm15 + 0.3, 0.2)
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
