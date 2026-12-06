"""Voice + epic score + recorded CC0 sound design for "The sport that keeps kicking people in the head" Short, at the
template levels (023 borrowed-ammo / 027): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4,
music 0.042 ducked 55 % under the voice. Only real recordings from the runners' library (release sfx-v1); never 'sea'
(empty on the runners) or car, crickets, cuffs, office, radio, steps, train, typing; no synthesised noise and no
ticking clocks. Any cue whose folder has no files is skipped (and listed at the end), never a crash.
Ambient life under every scene: an indoor pool hall (a big crowd murmuring under the roof, water lapping, small splashes)
and an underwater bed whenever the camera is under the surface. Spot effects on the words (WT): a foot whooshing past,
a punch, bubbles bursting and a surfacing splash in the hook; tile footsteps, a clip click, sparkle pings and a gelatin
squelch on DAY 1; a dive splash, gulp and bubbles on WEEK 1; kicks whooshing past underwater; the lift's swish, a burst of
water, the crowd's cheer and a big splash as she comes down; on "cracks" a punch, a bone crack and a metallic thud with a
bell ding ringing on, a slow heartbeat while the pool goes blurry; a surfacing splash, score cards flipping, then the
hall's applause on "music stops"; towel rustle and a penlight click for the doctor; one drip in the empty pool; swirling
kicks and a big splash for "throw a person out of the water"; a helmet clank; studio footsteps and hammer thumps for the
analogy; camera shutters at the press podium; cheers, applause and splashes for "they all keep smiling" to the end.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here, so no speakers).
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, EP_DIR/mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=29, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def WT(bi, word, n=1, end=False):
    c = 0
    for w in B[bi]['words']:
        if w['w'].strip('.,!?:;"').lower() == word.lower():
            c += 1
            if c == n: return w['e'] if end else w['s']
    raise KeyError(word)
def rd(path):
    x, sr = sf.read(path, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x
voice = rd(f'{here}/voice.wav'); m = rd(f'{here}/music.wav'); N = max(len(voice), len(m)) + SR // 2
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 12 * SR)
CUE = 1.25  # all cue gains: puts the voice about 8.5-9 LU over music + effects (george's balance)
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
    if x is None: return None
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    w = np.clip((f - lo * 0.7) / max(1, lo * 0.3), 0, 1) if lo else np.ones_like(f)
    w *= np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1); return np.fft.irfft(X * w, len(x))
MISSING = set()
def F(folder, which):   # one recording, or None (cue skipped) when the folder has no files on this machine
    fs = lib.files(folder)
    if not fs: MISSING.add(folder); return None
    return lib.load(fs[which % len(fs)])
def sl(folder, which, start, dur, fi=0.1, fo=0.2):   # a slice of one recording from `start` s (looped if short)
    x = F(folder, which)
    if x is None or not len(x): return None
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
def bedf(folder, which, a, b, g, lo=0, hi=SR / 2, start=0.0, xf=0.6):   # an ambience bed from one recording, beds x0.4
    if b <= a: return
    x = sl(folder, which, start, b - a, xf, xf)
    if x is None: return
    x = band(x, lo, hi) if (lo or hi < SR / 2) else x
    place(x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.25, a, g * 0.4)
def rate(x, r):   # play a recording faster (r > 1) or slower (r < 1): a quickening or slowing heartbeat
    if x is None: return None
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (0.3 s after the last word)
B_ = lambda i: B[i]['start']
def hall(a, b, g, start=6.0, crowd=1.0):   # the indoor pool hall: a big crowd murmuring under the roof, water lapping
    bedf('crowd', 0, a, b, g * crowd, 150, 3500, start, 0.6)
    bedf('splash', 1, a, b, g * 0.8, 80, 4000, start * 0.3, 0.6)
def uw(a, b, g, start=10.0):   # under the surface: a deep muffled water bed with soft bubbling
    bedf('underwater', 5, a, b, g, 30, 1500, start, 0.35)
    bedf('underwater', 1, a, b, g * 0.6, 30, 2500, start * 2, 0.35)
def splash(at, g, which=2, nth=0, dur=1.0, hi=6000): place(band(pk('splash', which, dur, nth=nth), 0, hi), at, g)
def bub(at, g, which=2, dur=1.2, start=None):
    place(band(pk('bubbles', which, dur) if start is None else sl('bubbles', which, start, dur, 0.05, 0.4), 0, 5000), at, g)
def whoosh(at, g, which=4, dur=0.7, hi=6000): place(band(pk('whoosh', which, dur), 0, hi), at - 0.12, g)
def cheer(at, dur, g, which=1, start=2.0, fi=0.3, fo=0.8): place(band(sl('crowd', which, start, dur, fi, fo), 100, 6000), at, g)
def applause(at, dur, g, start=3.0): place(band(sl('crowd', 2, start, dur, 0.15, 0.8), 100, 7000), at, g)
def shutter(at, g, which=2): place(pk('camera', which, 0.35), at, g)
# ---- HOOK (0-4.1): underwater, a heel swings into your head (whoosh, punch, bubbles burst); then legs rise out of the
# water to cheers and your dizzy face breaks the surface on "head"
ol, k0, hd = WT(0, 'olympic'), WT(0, 'kicking'), WT(0, 'head')
uw(0, ol + 0.3, 0.8, 4)
whoosh(WT(0, 'dare'), 0.25, 4, hi=2500); bub(0.4, 0.3, 0, 1.5, 2.0)
whoosh(WT(0, 'guess'), 0.2, 2, hi=2500); place(band(pk('impact', 0, 0.4), 0, 3000), WT(0, 'guess') + 0.15, 0.3)
bub(WT(0, 'guess') + 0.2, 0.35, 2)
hall(ol - 0.15, B_(1) + 0.4, 0.75, 8)
splash(ol - 0.05, 0.4, 1, 0, 1.2); cheer(ol, hd - ol + 0.6, 0.35, 1, 4.0)
whoosh(k0, 0.3, 4); place(pk('impact', 0, 0.45), k0 + 0.08, 0.45)
splash(hd - 0.05, 0.5, 2); place(band(sl('water', 2, 3.2, 1.0, 0.02, 0.4), 0, 6000), hd + 0.15, 0.3)
# ---- DAY 1 (4.3-10.2): the pool deck: tile footsteps, the team waving, a nose clip clicks on, sparkle pings, a gelatin squelch
hall(B_(1) - 0.2, B_(2) + 0.3, 0.8, 20)
place(band(sl('footsteps_hard', 2, 0.0, 1.6, 0.05, 0.4), 0, 7000), WT(1, 'you') - 0.05, 0.45)
place(band(sl('crowd', 3, 0.5, 1.3, 0.2, 0.6), 100, 6000), WT(1, 'team') - 0.1, 0.3)   # the team cheers you in
place(pk('click', 2, 0.4), WT(1, 'clip'), 0.45)
for j, w in enumerate(('sparkly', 'costume')): place(band(pk('ding', 3, 0.5), 0, 9000), WT(1, w) + 0.05, 0.16 - 0.04 * j)
place(band(sl('gulp', 0, 3.0, 0.8, 0.03, 0.3), 0, 4000), WT(1, 'glued'), 0.35)   # the gelatin goo brushed on
place(band(sl('gulp', 0, 7.0, 0.9, 0.03, 0.3), 0, 4000), WT(1, 'gelatin'), 0.4)
# ---- WEEK 1 (10.4-13.9): a dive splash and you're under: upside down, bubbles, cheeks puffed holding your breath
uw(B_(2) - 0.1, B_(4) + 0.2, 0.85, 30)
splash(B_(2) - 0.05, 0.45, 0, 0, 1.0); bub(B_(2) + 0.2, 0.4, 0, 1.6, 4.0)
whoosh(WT(2, 'upside'), 0.25, 2, hi=2500); bub(WT(2, 'down'), 0.3, 5, 1.0, 1.0)
place(band(pk('gulp', 2, 0.5), 0, 4000), WT(2, 'holding') - 0.15, 0.4)   # the held breath
# ---- UNDERWATER (14.1-19.1): eight swimmers twist and kick inches apart: whooshing legs, bubbles; a foot past your nose
for j, w in enumerate(('eight', 'twist', 'kick', 'inches', 'apart')): whoosh(WT(3, w), 0.28, [4, 2, 4, 5, 2][j], 0.6, hi=2200)
bub(WT(3, 'swimmers'), 0.3, 3, 1.4); bub(WT(3, 'kick') + 0.2, 0.3, 5, 1.0, 4.0)
bub(WT(3, 'nobody'), 0.35, 0, 1.8, 6.0); whoosh(WT(3, 'thing'), 0.35, 5, 0.7, hi=2500)
# ---- WEEK 6 LIFT (19.3-24.8): the hall again: the team swirls, a swish and a burst of water on "launch", the crowd cheers
# her up into the air, a whoosh down and a big splash on "feet first"
la, ai, ff = WT(4, 'launch'), WT(4, 'air'), WT(4, 'first')
hall(B_(4) - 0.2, ff + 0.3, 0.85, 40, 1.2)
place(band(sl('splash', 3, 66.0, 2.2, 0.2, 0.5), 0, 6000), WT(4, 'big'), 0.35)   # the team churning under the flyer
whoosh(la, 0.45, 5, 0.8); splash(la + 0.05, 0.6, 0, 0, 1.4)
cheer(la + 0.2, ff - la + 0.2, 0.55, 1, 10.0, 0.4, 0.6)
whoosh(WT(4, 'comes'), 0.3, 2); splash(ff, 0.55, 0, 1, 1.2)
# ---- HEEL STRIKE (25.0-29.5): under the surface: a punch, a bone crack and a metallic thud on "cracks", a bell ringing on,
# then a slow heartbeat and muffled bubbles while the pool goes blurry
ck = WT(5, 'cracks')
uw(ff + 0.1, B_(6) + 0.1, 0.9, 50)
whoosh(ck - 0.05, 0.35, 4); place(pk('impact', 0, 0.5), ck, 0.6); place(pk('bones', 2, 0.5), ck + 0.01, 0.35)
place(band(pk('impact', 1, 0.9), 0, 5000), ck + 0.02, 0.45); bub(ck + 0.1, 0.4, 2)
place(fade(pk('ding', 2, 2.4), 0.005, 1.2), ck + 0.15, 0.3); place(fade(pk('ding', 0, 1.9), 0.005, 1.0), WT(5, 'ring'), 0.22)
place(fade(band(sl('heart', 2, 4.0, B_(6) - WT(5, 'pool') + 0.4, 0.3, 0.6), 0, 900)), WT(5, 'pool') - 0.2, 0.55)
# ---- KEEP SMILING (29.7-33.9): you burst up through the surface; the judges flip score cards; applause on "music stops"
st = WT(6, 'stops')
hall(B_(6) - 0.2, B_(7) + 0.3, 0.75, 55)
splash(B_(6) + 0.02, 0.5, 2); place(band(sl('water', 2, 6.0, 1.0, 0.02, 0.4), 0, 6000), B_(6) + 0.2, 0.25)
place(pk('paper', 2, 0.5), WT(6, 'watching'), 0.35); place(pk('paper', 4, 0.5), WT(6, 'watching') + 0.3, 0.3)
splash(WT(6, 'smiling'), 0.3, 1, 1, 0.8)
applause(st + 0.1, B_(7) - st + 0.8, 0.55, 2.5)
# ---- DOCTOR (34.1-37.1): poolside: the towel rustles, a penlight clicks on, a slow heartbeat on "Concussion"
place(band(pk('sheets', 0, 0.8), 0, 7000), B_(7) + 0.05, 0.3)
place(pk('click', 3, 0.3), WT(7, 'checks'), 0.5); place(pk('click', 3, 0.3), WT(7, 'eyes') + 0.15, 0.35)
place(fade(band(sl('heart', 2, 12.0, 2.2, 0.2, 0.8), 0, 900)), WT(7, 'concussion'), 0.5)
# ---- MYSTERY (37.3-40.2): the empty, still pool after practice: quiet lapping, a far hall hum of voices, one drip on "hard"
bedf('splash', 1, B_(8) - 0.1, B_(9) + 0.2, 0.55, 80, 3500, 2.0)
bedf('crowd', 0, B_(8) - 0.1, B_(9) + 0.2, 0.25, 150, 2000, 30)
place(band(pk('water', 5, 0.6), 0, 6000), WT(8, 'hard'), 0.3)
# ---- YOU SEE (40.4-46.3): the formation overhead, the eggbeater kick swirling underwater, a swimmer thrown out of the water
th, wa = WT(9, 'throw'), WT(9, 'water')
place(band(pk('whoosh', 0, 0.8), 0, 3500), WT(9, 'see') - 0.15, 0.25)
hall(B_(9) - 0.1, WT(9, 'their'), 0.7, 66)
uw(WT(9, 'their') - 0.1, th, 0.75, 60)
for j, w in enumerate(('kicks', 'strong', 'enough')): whoosh(WT(9, w), 0.28, [4, 2, 4][j], 0.6, hi=2200)
hall(th - 0.1, B_(10) + 0.2, 0.75, 70, 1.2)
whoosh(th, 0.4, 5, 0.8); splash(WT(9, 'person'), 0.55, 0, 2, 1.3); cheer(WT(9, 'out'), B_(10) - WT(9, 'out') + 0.3, 0.45, 1, 14.0)
splash(wa + 0.15, 0.35, 2)
# ---- UNDER THE SURFACE (46.5-50.1): murky, bubbles, two faces nearly bump; a helmet clanks down on "no helmets"
uw(B_(10) - 0.1, B_(11) + 0.1, 0.9, 70)
bub(WT(10, 'surface'), 0.35, 0, 1.6, 3.0); whoosh(WT(10, 'see'), 0.3, 2, hi=2500)
place(band(pk('impact', 1, 0.9), 0, 4000), WT(10, 'helmets'), 0.45); bub(WT(10, 'helmets') + 0.2, 0.3, 3, 1.0)
# ---- ANALOGY (50.3-54.3): a dark dance studio: dancers' feet thudding on the boards, then mallet feet: a swish and hammer thumps
hm = WT(11, 'hammers'); bt = 0.5   # the score's 120 bpm stomp starts on "hammers"
bedf('footsteps_hard', 0, B_(11) - 0.1, hm + 0.2, 1.1, 60, 6000, 4.0, 0.2)   # dancers' feet on the boards
whoosh(WT(11, 'feet'), 0.35, 4)
for j in range(2): place(pk('fall', 4, 0.35, nth=j), hm + j * bt, 0.55); place(band(pk('impact', 1, 0.6), 0, 3000), hm + j * bt, 0.35)
place(pk('fall', 4, 0.35, nth=2), B_(12) - 0.15, 0.4)
# ---- PAYOFF (54.5-60.5): the press podium: camera shutters; then the team poolside with ice packs; cheers and applause
# and splashes as they all keep smiling, to the end
sm = WT(12, 'smiling')
bedf('crowd', 0, B_(12) - 0.2, WT(12, 'every'), 0.45, 150, 3000, 74)   # the press room murmur
for j, (w, dt) in enumerate((('boss', 0), ('boss', 0.22), ('said', 0.1), ('team', 0.15))): shutter(WT(12, w) + dt, 0.35, [2, 3, 2, 3][j])
hall(WT(12, 'every') - 0.1, D_ + 0.2, 0.75, 12)
place(band(pk('ding', 3, 0.5), 0, 9000), sm + 0.05, 0.16)
applause(sm - 0.1, D_ - sm + 0.6, 0.45, 2.0); cheer(sm - 0.05, D_ - sm + 0.5, 0.35, 3, 0.5, 0.2, 0.8)
splash(sm + 0.1, 0.4, 1, 0, 1.2)
# ---- CTA (60.6-end): the team holds the final pose; the crowd cheering on, a last splash on the final word
splash(WT(13, 'next'), 0.35, 2, 0, 0.8)
# ---- mouth.json: per-frame voice level for each speaker that has a moving mouth (narrator only here: no speakers)
FPS = 30; nfr = int(D_ * FPS) + 2; v = pad(voice); spk = {}
for b_ in B:
    for w in b_['words']:
        sp = w.get('speaker') or 'narrator'
        if sp == 'narrator': continue
        arr = spk.setdefault(sp, np.zeros(nfr))
        for fr in range(int(w['s'] * FPS), min(nfr, int(w['e'] * FPS) + 1)):
            a0, a1 = int(fr / FPS * SR), int((fr + 1) / FPS * SR); arr[fr] = float(np.sqrt(np.mean(v[a0:a1] ** 2))) if a1 > a0 else 0
mouth = {'fps': FPS, 'speakers': {}}
for sp, arr in spk.items():
    ref = np.percentile(arr[arr > 0], 95) if (arr > 0).any() else 1
    mouth['speakers'][sp] = [round(float(min(1, x / ref)), 3) for x in arr]
json.dump(mouth, open(f'{here}/mouth.json', 'w'))
# ---- level and mix
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
venv = lp(np.abs(pad(voice)), 2400); duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25), 0, 1)
sfx = 0.24 * np.tanh(fx[:N] * 0.15 / 0.24)   # george 29 Nov: effects a little under the narration
mix = pad(voice) + pad(m) * 0.042 * duck + sfx
end = int(D_ * SR); k = int(0.12 * SR); mix[end - k:end] *= np.linspace(1, 0, k); mix[end:] = 0   # the video ends 0.3 s after the last word
# a zero-latency peak limiter (on the few transient peaks, mostly voice plosives and hits) so loudnorm reaches -14 LUFS under -1.5 dBTP
thr = 0.4 * np.abs(mix).max(); W = int(0.004 * SR); ab = np.abs(mix)
pk_ = np.lib.stride_tricks.sliding_window_view(np.pad(ab, (W, W), mode='edge'), 2 * W + 1).max(1)[:len(mix)]   # look 4 ms both ways
gl = np.minimum(1, thr / (pk_ + 1e-9)); gl = np.minimum(gl, np.convolve(gl, np.ones(W) / W, 'same')); mix *= gl
g = 1 / (np.abs(mix).max() * 1.05); mix *= g
sf.write(f'{here}/audio.sfx.wav', (sfx * g).astype(np.float32), SR); sf.write(f'{here}/audio.voice.wav', (pad(voice) * g).astype(np.float32), SR)
sf.write(f'{here}/audio.mix.wav', mix.astype(np.float32), SR); print('audio', round(N / SR, 2), 's')
if MISSING: print('WARNING: no recordings in', ', '.join(sorted(MISSING)), f'under {lib.root}: those cues were skipped (does EP/assets.txt fetch sfx-v1?)')
