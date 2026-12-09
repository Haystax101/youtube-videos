"""Voice + chiptune score + recorded CC0 sound design for "Two men lost their arms in a tug of war", at the template
levels (023 borrowed-ammo / 030 / 031): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4,
music 0.042 ducked 55 % under the voice. Recordings come from the runners' library (release sfx-v1 via EP/assets.txt;
SFX_ROOT overrides assets/sfx). The local and runner libraries hold different files under the same folder names, so
recordings are picked by duration rank (0 = the longest file in the folder: ambiences; -1 = the shortest: single hits)
and hits by their loudest moment, never by file name. A cue whose folders are all empty is skipped (and listed at the
end), never a crash. Every cue is keyed to the narration's words (WT), so a new timeline.json just needs a re-run; a
word the voice spells differently falls back to its beat's start with a warning.
No synthesised noise: the built sounds are all tonal (a pea whistle with its trill, festival drums, the rope's
stick-slip strain, a rope CRACK built from inharmonic modes and a low boom, a cartoon arm "pop", a crowd gasp from
voiced vowels, a two-tone ambulance wail, monitor beeps, clock ticks, a rubber-band twang, an energy riser, firework
whistles, booms and tonal crackle). Recorded beds are band-limited under 4.5 kHz so nothing reads as static.
Ambient life under every scene: the riverside party (crowd, chatter, birds over the river, water lapping, distant
festival drums); the pull (a chanting crowd, rope creaking and straining louder and higher); near-silence for the
breath before the snap; the aftermath (a shaken crowd, the siren, running feet); the explainer (a quiet park); the
slingshot hill (a straining town, wood creaking); the operating theatre (hospital room tone, ventilation hum, monitor
beeps, a clock); the evening festival (fireworks, cheers, drums).
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here, so no speakers).
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, EP_DIR/mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=31, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def WT(bi, word, n=1, end=False):
    c = 0
    for w in B[bi]['words']:
        if w['w'].strip('.,!?:;"').lower() == word.lower():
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
voice = deess(voice) * 10 ** ((-22.0 - vlevel(voice)) / 20)
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
CUE = 0.45  # all cue gains: puts the voice about 9 LU over music + effects (george's balance; QA wants >= 8)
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
    for i, fo in enumerate(folder.split('|')):   # 'stamp|impact': the first folder that has files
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
def hitf(folder, which, at, g, dur=0.6, lo=0, hi=6000, nth=0, r=1.0, pre=0.04):   # a recorded hit, band-limited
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
def knock(f=180.0, dur=0.35): return modal([f, f * 2.27, f * 3.9, f * 5.4], [0.06, 0.035, 0.02, 0.012], [1, 0.6, 0.35, 0.2], dur)
def thump(f0=70.0, dur=0.5):   # a heavy low thud: a falling sine body
    t = _t(dur); fr = f0 * (1 + 1.5 * np.exp(-t / 0.03)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.12)
def whistle(dur=0.9, f0=2950.0):   # a referee's pea whistle: a bright tone warbled by the rattling pea (~32 Hz)
    t = _t(dur); fr = f0 * (1 + 0.035 * np.sin(2 * np.pi * 32 * t)); ph = np.cumsum(fr) / SR
    y = np.sin(2 * np.pi * ph) + 0.18 * np.sin(4 * np.pi * ph) + 0.4 * np.sin(2 * np.pi * ph * 1.09)
    env = np.clip(t / 0.02, 0, 1) * np.clip((dur - t) / 0.06, 0, 1) * (1 + 0.5 * np.sin(2 * np.pi * 32 * t))
    return band(y * env, 300, 4600)
def drum(f0=85.0, dur=0.6):   # a festival drum: a deep pitched membrane body + a wooden rim knock
    return thump(f0, dur) + 0.35 * modal([f0 * 1.5, f0 * 2.4, f0 * 3.3], [0.08, 0.05, 0.03], [1, 0.5, 0.3], dur, False)
def drums(a, b, g, bpm=118.0):   # distant festival drumming: a da-da-DUM pattern, deterministic
    per = 60 / bpm; t = a; j = 0
    while t < b - 0.2:
        place(drum(95 if j % 4 != 3 else 70, 0.5), t, g * (1.0 if j % 4 == 3 else 0.55)); t += per * (0.5 if j % 4 in (0, 1) else 1.0); j += 1
def strain(dur, r0=7.0, r1=26.0, seed=1):   # the rope straining: a stick-slip pulse train, its rate and pitch rising
    rng = np.random.default_rng(seed); t = _t(dur); x = t / dur
    rt = r0 + (r1 - r0) * x ** 1.3; y = np.zeros(len(t)); k = 0.0
    while k < dur - 0.05:   # each slip: a short creak burst of a few harmonics of a rising fundamental
        f = 140 + 220 * (k / dur) + rng.uniform(-15, 15); n_ = int(rng.uniform(0.03, 0.07) * SR); tt = _t(n_ / SR)
        p = sum(np.sin(2 * np.pi * h * f * tt + h) / h ** 0.7 for h in range(1, 16) if h * f < 3500) * np.sin(np.pi * tt / tt[-1]) ** 2
        s = int(k * SR); y[s:s + len(p)] += p[: len(y) - s] * rng.uniform(0.5, 1.0)
        k += 1 / np.interp(k, t, rt) * rng.uniform(0.7, 1.3)
    return fade(band(y * (0.4 + 0.6 * x), 100, 3500), 0.1, 0.05)
def crack(seed=2):   # the rope CRACK: a dense burst of inharmonic modes (bright, very short) over a deep boom
    rng = np.random.default_rng(seed); fs = rng.uniform(250, 5200, 48)
    y = modal(fs, rng.uniform(0.006, 0.03, 48), rng.uniform(0.3, 1.0, 48), 0.9, True) * 0.5
    y += 1.4 * thump(55, 0.9) + 0.6 * modal([120, 190, 310], [0.15, 0.1, 0.06], [1, 0.7, 0.4], 0.9, False)
    return y
def pop(f0=420.0, dur=0.18):   # a cartoon "bloop" (an arm popping off): a sine flicking up an octave and a half
    t = _t(dur); fr = f0 * (1 + 1.8 * (t / dur) ** 0.6); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / dur)
def gasp(dur=0.9, seed=3, n_=7):   # a crowd gasp "ohh!": several voices on an open vowel, rising then falling
    rng = np.random.default_rng(seed); t = _t(dur); y = np.zeros(len(t))
    for v in range(n_):
        f0 = rng.uniform(150, 320); fr = f0 * (1 + 0.25 * np.sin(np.pi * np.clip(t / dur, 0, 1)) - 0.15 * t / dur); ph = np.cumsum(fr) / SR
        d0 = rng.uniform(0, 0.08)
        for h in range(1, 18):
            fh = h * f0; a = (1 / h) * (1 + 3 * np.exp(-((fh - 600) / 180) ** 2) + 1.5 * np.exp(-((fh - 1000) / 220) ** 2))
            y += a * np.sin(2 * np.pi * h * ph + v) * np.clip((t - d0) / 0.04, 0, 1)
    return band(y * np.exp(-t / (dur * 0.45)), 100, 3500)
def wail(dur, lo=640.0, hi=1280.0, per=2.4):   # an ambulance siren's slow wail (sweeps up and down), harmonic
    t = _t(dur); fr = lo + (hi - lo) * (0.5 - 0.5 * np.cos(2 * np.pi * t / per)); ph = np.cumsum(fr) / SR
    y = sum(np.sin(2 * np.pi * h * ph) / h ** 1.4 for h in range(1, 5)); return fade(band(y, 300, 4500), 0.3, 0.6)
def beep(f=1000.0, dur=0.13): t = _t(dur); return np.sin(2 * np.pi * f * t) * np.clip(t / 0.005, 0, 1) * np.clip((dur - t) / 0.01, 0, 1)
def tick(f=2600.0): return modal([f, f * 1.5, f * 2.1], [0.008, 0.005, 0.004], [1, 0.5, 0.3], 0.05, False)
def twang(f0=110.0, dur=0.9, bend=-0.08):   # a rubber band plucked and let go: a buzzy string, its pitch wobbling down
    t = _t(dur); fr = f0 * (1 + bend * t / dur + 0.02 * np.sin(2 * np.pi * 9 * t)); ph = np.cumsum(fr) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) * np.exp(-t * (3 + h * 0.8)) / h ** 0.5 for h in range(1, 22) if h * f0 < 4000)
    return y * np.clip(t / 0.003, 0, 1)
def riser(dur, f0=110.0, f1=440.0):   # energy pouring in: a harmonic tone stack sliding up and swelling
    t = _t(dur); x = t / dur; fr = f0 * (f1 / f0) ** (x ** 1.4); ph = np.cumsum(fr) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h) / h for h in (1, 2, 3, 4, 6, 8)); return fade(band(y * x ** 1.5, 60, 4000), 0.1, 0.03)
def fw_whistle(dur=0.8, seed=4):   # a firework climbing: a sine sweeping up with a wobble
    rng = np.random.default_rng(seed); t = _t(dur); f0 = rng.uniform(900, 1300)
    fr = f0 * (1 + 1.6 * t / dur) * (1 + 0.02 * np.sin(2 * np.pi * 23 * t)); return fade(np.sin(2 * np.pi * np.cumsum(fr) / SR) * (1 - 0.6 * t / dur), 0.05, 0.08)
def fw_burst(seed=5, dur=1.6):   # the burst: a soft boom, then a sparse tonal crackle (tiny pings) fading out
    rng = np.random.default_rng(seed); y = np.zeros(int(dur * SR)); b = thump(48, 0.8) * 0.9; y[:len(b)] += b
    for _ in range(int(dur * 28)):
        s = int(dur * rng.uniform(0.05, 0.92) ** 1.3 * SR); p = modal([rng.uniform(1500, 4200)], [0.004], [1], 0.02, False)
        e_ = min(len(y), s + len(p)); y[s:e_] += p[: e_ - s] * rng.uniform(0.1, 0.35) * (1 - s / len(y))
    return y
# ---- helpers for the recorded sounds
def whoosh(at, g, which=-1, dur=0.7, hi=4500, nth=0): hitf('whoosh', which, at - 0.08, g, dur, 0, hi, nth)
def crowd(a, b, g, start=5.0, which=0): bedf('crowd', which, a, b, g, 120, 4000, start, 0.5)
def cheer(at, dur, g, which=0, start=1.0): place(band(sl('cheer', which, start, dur, 0.15, 0.6), 150, 4500), at, g)
def river(a, b, g, start=10.0):   # the riverside: birds over the water, water lapping (a calm water bed), a breeze in the trees
    bedf('birds', 0, a, b, g * 0.55, 700, 4500, start, 0.6); bedf('water', 0, a, b, g * 0.45, 80, 3000, start * 1.3, 0.6)
    bedf('palms', 0, a, b, g * 0.25, 100, 3500, start * 0.7, 0.6)
def feet(a, b, g, which=0, start=3.0, r=1.4):   # running feet on grass: forest footsteps sped up
    if b <= a: return
    x = sl('footsteps_forest', which, start, (b - a) * r + 0.1, 0.08, 0.3)
    if x is not None: place(fade(band(rate(x, r), 60, 4000)[: int((b - a) * SR)], 0.08, 0.3), a, g)
def party(a, b, g, start=10.0):   # the festival in the park: crowd chatter, river life, distant drums
    crowd(a, b, 0.75 * g, start); river(a, b, 0.6 * g, start * 1.7); drums(a + 0.2, b - 0.1, 0.09 * g)

# ---- HOOK (cold open on the snap): the straining rope and chanting crowd, a CRACK on "lost", an arm pops off on "arms"
# with a whoosh and gasp, people thud down; from "then" the bright ward: room tone, steady monitor beeps, a happy ding
lo, ar, th, sw, on = WT(0, 'lost'), WT(0, 'arms'), WT(0, 'then'), WT(0, 'sewn'), WT(0, 'on')
crowd(0, th + 0.2, 0.8, 3.0); river(0, th + 0.2, 0.4, 4.0)
place(strain(lo + 0.05, 14, 30, 7), 0.0, 0.35); bedf('rope', 0, 0, lo + 0.05, 0.6, 80, 3500, 6.0, 0.05)
place(crack(11), lo - 0.06, 0.8); hitf('bones', 0, lo - 0.04, 0.4, 0.4, 100, 5500); hitf('impact', -1, lo - 0.04, 0.4, 0.5, 0, 3000)
whoosh(lo + 0.05, 0.5, 0, 0.8); place(pop(440), ar, 0.3); place(pop(520), ar + 0.2, 0.25)
place(gasp(0.9, 3), ar + 0.05, 0.25)
hitf('fall', 0, ar + 0.5, 0.35, 0.5, 0, 3000); place(thump(75, 0.4), ar + 0.55, 0.3); place(thump(65, 0.4), ar + 0.8, 0.22)
whoosh(th, 0.25, 1, 0.6)
bedf('hospital', 0, th, B_(1) + 0.3, 0.5, 60, 3500, 20.0, 0.25); bedf('hum', 0, th, B_(1) + 0.3, 0.3, 40, 1500, 6.0, 0.25)
t = th + 0.15
while t < B_(1): place(beep(1000), t, 0.12); t += 0.75
place(modal([1760, 2640], [0.4, 0.25], [1, 0.4], 1.0, False), sw + 0.1, 0.13)          # a cheerful ding (sewn back on)
# ---- PARTY (1997): the riverside park: crowd chatter, birds over the river, water lapping, festival drums; a cheer on
# "party" and a lapping swell on "river"
pt, rv = WT(1, 'party'), WT(1, 'river')
whoosh(B_(1) - 0.05, 0.3, 0, 0.8)
party(B_(1) - 0.1, B_(4) + 0.3, 1.0, 12.0)
cheer(pt, 2.0, 0.35, 0, 2.0)
bedf('water', 0, rv - 0.2, B_(2) + 0.3, 0.4, 80, 3000, 60.0, 0.3)
# ---- TUG EVENT: a whoosh and a crowd swell on "tug of war"; 1,600 people pick up the rope: the rope drags on the grass,
# a big rising murmur; a heavy rope thump on "rope"
tg2, sx, gb, rp2 = WT(2, 'tug'), WT(2, 'sixteen'), WT(2, 'grab'), WT(2, 'rope')
cheer(tg2, 1.6, 0.3, 1, 3.0)
crowd(sx - 0.2, B_(3) + 0.3, 0.7, 40.0, 1)
place(band(sl('rope', 1, 4.0, rp2 - gb + 0.6, 0.1, 0.3), 60, 3500), gb - 0.1, 0.4)
place(knock(95, 0.4), rp2 + 0.05, 0.3); place(thump(80, 0.3), rp2 + 0.05, 0.25)
# ---- YANG AND CHEN: hands slap onto the rope on "take hold", laughter-like cheering on "laughing"
hd, lg = WT(3, 'hold'), WT(3, 'laughing')
place(knock(260, 0.2), hd, 0.2); place(knock(230, 0.2), hd + 0.15, 0.18)
cheer(lg, 1.4, 0.25, 2, 4.0)
# ---- THE PULL: a pea whistle on "blows"; from "heaves" the crowd chants and strains, feet dig into the grass, the rope
# creaks louder and higher through "tighter and tighter"; then NEAR-SILENCE until "crack" (only the rope's last groan)
wh, bl, hv, tt2, ck = WT(4, 'whistle'), WT(4, 'blows'), WT(4, 'heaves'), WT(4, 'tighter', 2, end=True), WT(5, 'crack')
place(whistle(0.25), wh + 0.05, 0.35); place(whistle(0.9), bl, 0.45); hitf('whistle', 0, bl, 0.2, 0.9, 500, 4500)
crowd(B_(4), tt2 + 0.1, 0.6, 70.0); crowd(hv - 0.1, tt2 + 0.05, 0.8, 30.0, 2)
cheer(hv, tt2 - hv, 0.3, 3, 2.0)
place(strain(tt2 - hv + 0.05, 5, 24, 9), hv, 0.5); bedf('rope', 0, hv, tt2 + 0.05, 0.9, 80, 3500, 20.0, 0.1)
bedf('creak', 0, WT(4, 'rope'), tt2 + 0.05, 0.6, 80, 3000, 10.0, 0.1, 0.8)
feet(hv, tt2, 0.35, 1, 6.0, 0.9)
place(thump(70, 0.3), hv, 0.3); place(thump(70, 0.3), hv + 0.55, 0.25)               # heave!
gr = strain(max(0.1, ck - tt2), 3, 4, 12); place(gr * np.linspace(0.3, 1, len(gr)), tt2 + 0.02, 0.2)   # the last groan
# ---- SNAP: the rope CRACKS on "crack" (the loudest effect), the broken ends whip back on "snaps" (whooshes), arms pop
# off on "arms" / "ripped", people thud to the grass like dominoes, a brief gasp and scream, then a shocked crowd
sn, arm5, rpd, off = WT(5, 'snaps'), WT(5, 'arms'), WT(5, 'ripped'), WT(5, 'off')
place(crack(2), ck - 0.02, 1.2); hitf('bones', 0, ck, 0.6, 0.5, 100, 5500); hitf('impact', -1, ck, 0.6, 0.6, 0, 3000)
hitf('crash', -1, ck + 0.02, 0.3, 0.5, 80, 4500)
whoosh(sn - 0.05, 0.6, 0, 1.0); whoosh(sn + 0.25, 0.45, 1, 0.8); place(crack(5) * 0.5, sn + 0.05, 0.5)
place(gasp(1.0, 6, 9), sn + 0.3, 0.32)
hitf('scream', -1, arm5 - 0.1, 0.18, 0.6, 200, 4000)
place(pop(400), arm5 + 0.05, 0.3); place(pop(480), rpd + 0.05, 0.28); whoosh(rpd, 0.4, 2, 0.6)
for j in range(6): place(thump(60 + 8 * (j % 3), 0.35), off - 0.3 + 0.17 * j, 0.28 - 0.025 * j)   # domino falls
hitf('fall', 0, off, 0.35, 0.6, 0, 3000); hitf('fall', 1, off + 0.4, 0.25, 0.6, 0, 3000)
crowd(ck + 0.4, B_(6) + 0.3, 0.6, 50.0, 1); river(ck + 0.6, B_(8), 0.3, 80.0)
# ---- RUSH: a hurt, murmuring crowd; from "rescuers" the siren wails in, running feet, a stretcher rattles; ambulance
# doors slam on "hospital" and the siren carries on into the next beat
fo, rs, ru, hs = WT(6, 'forty'), WT(6, 'rescuers'), WT(6, 'rush'), WT(6, 'hospital')
crowd(fo - 0.1, B_(7) + 0.3, 0.55, 90.0)
place(norm(wail(B_(7) - rs + 1.0)) * np.linspace(0.4, 1, int((B_(7) - rs + 1.0) * SR)), rs - 0.3, 0.3)
bedf('siren', 0, rs - 0.3, B_(7) + 0.6, 0.7, 200, 4000, 5.0, 0.5)
feet(rs, hs, 0.5, 0, 10.0, 1.5); feet(ru + 0.2, hs + 0.2, 0.35, 2, 4.0, 1.6)
hitf('metal', -1, ru + 0.1, 0.25, 0.4, 300, 5000); hitf('metal', -2, WT(6, 'arms'), 0.2, 0.4, 300, 5000)   # stretcher, cool box
hitf('impact', -2, hs, 0.45, 0.5, 0, 3000); place(knock(95, 0.4), hs, 0.35); place(knock(110, 0.4), hs + 0.25, 0.3)
# ---- MYSTERY: the quiet park after: a stunned murmur, birds, water; a frayed rope lifted on "rope", a whoosh on "tear"
r7, te = WT(7, 'rope'), WT(7, 'tear')
crowd(B_(7) - 0.1, B_(8) + 0.2, 0.45, 110.0, 1); river(B_(7), B_(8) + 0.2, 0.25, 120.0)
place(band(sl('rope', -1, 0.0, 0.6, 0.05, 0.2), 80, 3500), r7, 0.25)
whoosh(te, 0.35, -1, 0.5)
# ---- EXPLAINER: a quiet park bed; a stretching creak + twang on "stretches" / "rubber band"; an energy riser from
# "pour" into a CRACK on "breaks"; a whoosh on "flies back", the twang snapping home on "once"
ys, st8, rb, bd, pr, br, fl, oc = (WT(8, 'see'), WT(8, 'stretches'), WT(8, 'rubber'), WT(8, 'band'), WT(8, 'pour'),
    WT(8, 'breaks'), WT(8, 'flies'), WT(8, 'once'))
whoosh(ys, 0.3, -1); river(B_(8), B_(9) + 0.3, 0.6, 100.0); crowd(B_(8), B_(9) + 0.3, 0.35, 130.0)
place(strain(rb - st8 + 0.2, 6, 18, 13), st8, 0.3); bedf('creak', 1, st8, rb + 0.1, 0.4, 80, 3000, 5.0, 0.1)
place(twang(130, 0.8), bd, 0.35)
crowd(WT(8, 'sixteen'), pr + 0.3, 0.5, 20.0, 2)
place(riser(br - pr), pr, 0.22); place(strain(br - pr, 8, 28, 14), pr, 0.3)
place(crack(8), br - 0.02, 0.85); hitf('impact', -1, br, 0.4, 0.5, 0, 3000)
whoosh(fl - 0.05, 0.55, 0, 1.0); place(twang(90, 0.7, -0.2), oc, 0.4); place(thump(70, 0.4), oc, 0.3)
# ---- SLINGSHOT: a whole town on a hill: crowd effort, the band and the wooden frame creaking as it is drawn back from
# "pulling"; a held creak on "then"; on "letting go" the band twangs, a huge whoosh, the townsfolk tumble and cheer
pl, th9, lt, go = WT(9, 'pulling'), WT(9, 'then'), WT(9, 'letting'), WT(9, 'go')
whoosh(B_(9) - 0.05, 0.3, 1, 0.7)
river(B_(9) - 0.1, B_(10) + 0.2, 0.4, 140.0); crowd(B_(9) - 0.1, lt + 0.2, 0.7, 150.0, 2)
place(strain(lt - pl + 0.1, 4, 20, 15), pl, 0.45); bedf('creak', 0, pl, lt + 0.05, 0.8, 80, 3000, 30.0, 0.1, 0.7)
bedf('rope', 0, pl, lt + 0.05, 0.6, 80, 3500, 40.0, 0.1)
place(twang(75, 1.0, -0.1), lt + 0.05, 0.5); whoosh(lt, 0.75, 0, 1.4); hitf('whoosh', 1, go, 0.45, 1.0, 0, 4500)
for j in range(4): place(thump(70 + 6 * j, 0.35), go + 0.35 + 0.15 * j, 0.22)
cheer(go + 0.2, B_(10) - go + 0.2, 0.35, 4, 1.0)
# ---- SURGERY: the operating theatre: hospital room tone, a ventilation hum, monitor beeps; a wall clock that ticks
# faster and faster through "seven hours sewing"; instruments clink; a happy double beep on "use back"
sg, sv, ex, us = WT(10, 'surgeons'), WT(10, 'seven'), WT(10, 'expect'), WT(10, 'use')
whoosh(sg - 0.05, 0.3, 0, 0.8)
bedf('hospital', 1, sg - 0.1, B_(11) + 0.3, 0.7, 60, 3500, 30.0, 0.4); bedf('hum', 1, sg - 0.1, B_(11) + 0.3, 0.45, 40, 1500, 10.0, 0.4)
bedf('clock', 0, sv, ex, 0.3, 300, 4000, 5.0, 0.2)
t = sg + 0.2
while t < B_(11): place(beep(1000), t, 0.13); t += 0.8
t = sv; j = 0
while t < ex - 0.05:   # ticks speeding up: hours flying by
    f = (t - sv) / max(0.1, ex - sv); place(tick(2600 if j % 2 == 0 else 2000), t, 0.25); t += 0.42 * (1 - 0.8 * f) + 0.04; j += 1
hitf('metal', -1, WT(10, 'sewing') + 0.2, 0.15, 0.3, 400, 5000); hitf('metal', -2, WT(10, 'arms') + 0.1, 0.12, 0.3, 400, 5000)
place(beep(1320, 0.1), us, 0.15); place(beep(1760, 0.14), us + 0.14, 0.15)
# ---- PAYOFF: the festival at dusk by the river: crowd and cheers, drums, firework whistles and bursts over the water
# from "party"; a big burst on "Taiwan" and on "arms back too", with a cheer
p11, tw, en, too = WT(11, 'party'), WT(11, 'taiwan'), WT(11, 'ended'), WT(11, 'too')
whoosh(B_(11) - 0.05, 0.3, 1, 0.8)
crowd(B_(11) - 0.1, D_ + 0.3, 0.7, 160.0); river(B_(11) - 0.1, D_ + 0.3, 0.3, 170.0); drums(B_(11), B_(12), 0.1)
cheer(tw, 2.2, 0.35, 0, 6.0); cheer(too - 0.1, D_ - too + 0.3, 0.35, 1, 5.0)
for j, (tt_, sd) in enumerate(((p11 - 0.4, 21), (tw - 0.75, 22), (WT(11, 'back') - 0.5, 23), (en, 24), (WT(11, 'arms') - 0.75, 25))):
    place(fw_whistle(0.75, sd), tt_, 0.1); place(fw_burst(sd), tt_ + 0.75, 0.4 if j in (1, 4) else 0.28)
# ---- CTA: the park again, golden and calm: crowd, birds, water; a rope slaps into a hand on "play"; a last firework
pl12 = WT(12, 'play')
hitf('rope', -1, pl12, 0.25, 0.4, 80, 3500); place(knock(240, 0.2), pl12 + 0.05, 0.2)
place(fw_burst(31, 1.2), WT(12, 'again'), 0.18)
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
gl = np.minimum(1, thr / (pk_ + 1e-9)); gl = np.minimum(gl, np.convolve(gl, np.ones(W) / W, 'same')); mix *= gl
g = 1 / (tpk(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
if FELLBACK: print('fallbacks:', ', '.join(sorted(FELLBACK)))
if MISSING: print('WARNING: no recordings in', ', '.join(sorted(MISSING)), f'under {lib.root}: those cues were skipped (does EP/assets.txt fetch sfx-v1?)')
