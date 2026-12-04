"""Voice + chiptune score + recorded CC0 sound design for the King Alexander monkey-bite Short, at the template levels
(023 borrowed-ammo / 026): effects 0.24*tanh(fx*0.15/0.24) (a little under the narration), beds x0.4, music 0.042 ducked
55 % under the voice. Only real recordings from assets/sfx, and only folders that are in the runners' library (release
sfx-v1); no synthesised noise and no ticking clocks. Ambient life under every scene: palace-garden birds and a distant
Athens crowd; gravel steps, monkey chatter (squirrel recordings) and screeches (parrot squawks) in the garden; a scuffle,
an impact and a yell on the bite; a creaking palace room, water poured and cloth rustling for the bandage; a heartbeat
that quickens through the fever with low wind at the shutters, then slows and stops with one bell toll; near-silence for
the mystery; bubbling and a low lab hum for the germs; a small sizzle for the analogy; a street crowd, paper and a ballot
thud for the election; far thunder, distant panic and a low engine rumble for the war; paper and a final impact on
"bite"; birds under the CTA. Spot effects sit on the words; the loudest moment of a long file is used for hits.
Also writes EP/mouth.json (per-frame voice level per speaker; narrator only here, so no speakers).
Usage: python3 mixep.py EP_DIR -> EP_DIR/audio.mix.wav, EP_DIR/mouth.json"""
import sys, os, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
from sfxlib import Sfx
here = sys.argv[1]; lib = Sfx(SR, seed=27, root=os.environ.get('SFX_ROOT') or os.path.join(REPO, 'assets', 'sfx'))
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def WT(bi, word, n=1, end=False):
    c = 0
    for w in B[bi]['words']:
        if w['w'].strip('.,!?:;').lower() == word.lower():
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
CUE = 1.3  # all cue gains: puts the voice about 8.5-9 LU over music + effects (george's balance)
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
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    w = np.clip((f - lo * 0.7) / max(1, lo * 0.3), 0, 1) if lo else np.ones_like(f)
    w *= np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1); return np.fft.irfft(X * w, len(x))
def F(folder, which): fs = lib.files(folder); return lib.load(fs[which % len(fs)])
def sl(folder, which, start, dur, fi=0.1, fo=0.2):   # a slice of one recording from `start` s (looped if short)
    x = F(folder, which); s = int(start * SR) % max(1, len(x)); n = int(dur * SR)
    if len(x) - s < n: x = np.tile(x, n // len(x) + 2)
    return fade(x[s:s + n], fi, fo)
def pk(folder, which, dur, pre=0.04, nth=0):   # a hit: start just before the loudest (or nth-loudest) moment of a recording
    x = F(folder, which); w = SR // 20; e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same'))
    order = np.argsort(e[::w])[::-1]; picks = []
    for i in order:
        if all(abs(i - p) > 20 for p in picks): picks.append(i)
        if len(picks) > nth: break
    i = picks[min(nth, len(picks) - 1)] * w; s = i
    while s > max(0, i - SR) and e[s] > 0.25 * e[i]: s -= w // 4
    s = max(0, s - int(pre * SR)); return fade(x[s:s + int(dur * SR)], 0.005, min(0.3, dur / 3))
def bedf(folder, which, a, b, g, lo=0, hi=SR / 2, start=0.0, xf=0.6):   # an ambience bed from one recording, beds x0.4
    if b <= a: return
    x = sl(folder, which, start, b - a, xf, xf); x = band(x, lo, hi) if (lo or hi < SR / 2) else x
    place(x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.25, a, g * 0.4)
def rate(x, r):   # play a recording faster (r > 1) or slower (r < 1): a quickening or slowing heartbeat
    if x is None: return None
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the page's DURATION (0.3 s after the last word)
B_ = lambda i: B[i]['start']
def wind(a, b, g, which=0, start=0): bedf('wind', which, a, b, g, 60, 900, start, 0.8)   # low, band-limited wind
def chatter(at, g, which=1, start=0.0, dur=1.2): place(band(sl('squirrel', which, start, dur, 0.05, 0.3), 300, 9000), at, g)   # monkey chatter
def screech(at, g, which=3, nth=0, dur=0.9): place(band(pk('parrot', which, dur, nth=nth), 400, 9000), at, g)   # a monkey shriek
def steps(at, n, gap, g, which=6, folder='footsteps_forest'):
    for i in range(n): place(band(pk(folder, which, 0.35, nth=i), 0, 6000), at + i * gap, g)
# ---- HOOK (0-3.4): the garden scuffle: birds, monkey chatter, a screech on "monkey", a scuffle and a royal gasp
bedf('birds', 0, 0, B_(1) + 0.4, 0.55, 0, 9000, 10)
chatter(0.1, 0.35, 1, 0.0, 1.5); place(pk('whoosh', 0, 0.6), WT(0, 'fight') - 0.1, 0.35)
steps(WT(0, 'fight'), 3, 0.14, 0.4); place(pk('impact', 3, 0.4), WT(0, 'pet'), 0.35)
screech(WT(0, 'monkey'), 0.55, 3); chatter(WT(0, 'monkey') + 0.3, 0.4, 2, 0.5, 0.9)
place(band(pk('scream', 5, 0.7), 0, 6000), WT(0, 'monkey', end=True) + 0.05, 0.3)   # the royal gasp
# ---- SETTING (3.4-7.9): Athens 1920, the palace: birds, a distant city crowd, a bell from the city, steps on stone
bedf('birds', 2, B_(1) - 0.2, B_(2) + 0.3, 0.55, 0, 9000, 20)
bedf('crowd', 1, B_(1) - 0.2, B_(2), 0.35, 0, 3000, 20)   # far-off city life, low-passed
place(pk('bell', 0, 2.2), WT(1, 'twenty') + 0.1, 0.3)
steps(WT(1, 'Alexander'), 4, 0.42, 0.3, 1, 'footsteps_hard')
place(pk('paper', 4, 0.5), WT(1, 'secret'), 0.2)   # a love letter tucked away
# ---- WALK (7.9-12.1): garden birds, gravel steps, the dog's collar jingling, monkey chatter in the trees, the fight
bedf('birds', 4, B_(2) - 0.2, B_(3) + 0.3, 0.6, 0, 9000)
place(sl('footsteps_forest', 6, 3, WT(2, 'picks') - B_(2), 0.2, 0.3), B_(2), 0.35)
chatter(WT(2, 'shepherd'), 0.3, 3, 0.0, 1.0)
place(pk('whoosh', 2, 0.7), WT(2, 'fight') - 0.1, 0.35); steps(WT(2, 'fight'), 4, 0.12, 0.35, 0)
screech(WT(2, 'monkey'), 0.5, 5); chatter(WT(2, 'monkey') + 0.25, 0.45, 1, 3.0, 1.2)
# ---- BITE (12.1-17.2): he dives in: a whoosh, a scuffle, monkey shrieks, an impact and crunch on "teeth", a yell on "leg"
bedf('birds', 4, B_(3), B_(4), 0.3, 0, 9000, 30)
place(pk('whoosh', 1, 0.8), WT(3, 'dives') - 0.15, 0.5); place(pk('fall', 0, 0.8), WT(3, 'in'), 0.5)
steps(WT(3, 'save'), 5, 0.13, 0.4, 3)
chatter(WT(3, 'dog'), 0.4, 2, 2.0, 1.0); screech(WT(3, 'monkey'), 0.6, 3, nth=1)
place(pk('impact', 2, 0.6), WT(3, 'teeth'), 0.6); place(pk('bones', 0, 0.4), WT(3, 'teeth') + 0.05, 0.35)
place(band(pk('scream', 0, 1.0), 0, 7000), WT(3, 'leg') - 0.05, 0.4)
screech(WT(3, 'leg') + 0.3, 0.35, 5, nth=1)
# ---- BANDAGE (17.2-22.0): the monkeys chased off, inside the palace: creaks, steps, water poured into a basin, cloth rustling
steps(B_(4), 5, 0.16, 0.4, 0, 'footsteps_hard'); chatter(WT(4, 'monkeys'), 0.3, 1, 6.0, 1.0); screech(WT(4, 'off'), 0.2, 3, nth=2)
bedf('creak', 4, WT(4, 'and'), B_(5) + 0.3, 0.35, 0, 5000, 5)   # the palace room: old timber settling
bedf('birds', 6, WT(4, 'and'), B_(5) + 0.3, 0.15, 0, 6000, 10)   # birds through the window
place(sl('pour', 3, 0.5, 1.4, 0.05, 0.4), WT(4, 'wash'), 0.45)
place(sl('sheets', 3, 0.0, 1.6, 0.05, 0.4), WT(4, 'bandage'), 0.45)
# v2 redo: broom swishes in the chase
for w in ('chase', 'monkeys', 'off'): place(pk('whoosh', 3, 0.5), WT(4, w) - 0.08, 0.3)
# ---- FEVER (22.0-27.0): a heartbeat that quickens, sheets as he tosses, low wind at the shutters, a metal tray clink
wind(B_(5) - 0.2, B_(7), 0.5, 0, 5)
hb = F('heart', 3); fa = WT(5, 'Surgeons')
place(fade(rate(hb, 1.0)[: int((fa - B_(5)) * SR)], 0.4, 0.1), B_(5), 0.5)
place(fade(rate(hb, 1.35)[: int((B_(6) - fa + 0.3) * SR)], 0.05, 0.3), fa, 0.6)
place(sl('sheets', 3, 1.5, 1.2, 0.1, 0.4), WT(5, 'burns'), 0.4)
place(pk('metal', 4, 0.5), WT(5, 'cutting'), 0.3); place(pk('creak', 2, 0.6), WT(5, 'nobody'), 0.25)
# ---- DIES (27.0-31.3): the heartbeat slows and stops; low wind; one bell toll on "dies", then near-silence
place(fade(rate(hb, 0.75)[: int((WT(6, 'dies') - B_(6) - 0.2) * SR)], 0.3, 0.8), B_(6), 0.5)
place(pk('creak', 3, 0.8), WT(6, 'arrives'), 0.2); steps(WT(6, 'grandmother'), 3, 0.4, 0.2, 1, 'footsteps_hard')
place(fade(pk('bell', 3, 2.2), 0.005, 1.2), WT(6, 'dies'), 0.35)
# v2 redo: the border barrier slams down on 'country'; the guard's boots step out on 'allowed'
place(pk('metal', 2, 0.6), WT(6, 'country') - 0.03, 0.4); steps(WT(6, 'allowed') - 0.3, 2, 0.2, 0.3, 2, 'footsteps_hard')
# ---- MYSTERY (31.3-33.3): near-silence, only the low wind (bed above) and the bell's tail
# ---- YOU SEE (33.3-39.2): germs bubbling and multiplying under a low lab hum, the heartbeat on "blood"
bedf('bubbles', 1, WT(8, "monkey's") - 0.3, B_(9), 0.5, 0, 4000, 2)
bedf('lab', 0, WT(8, 'see'), B_(9), 0.3, 50, 1500, 10)
place(pk('bubbles', 3, 0.8), WT(8, 'germs'), 0.4)
place(fade(rate(hb, 1.2)[: int(2.0 * SR)], 0.05, 0.6), WT(8, 'blood') - 0.1, 0.45)
place(pk('impact', 3, 0.4), WT(8, 'antibiotics'), 0.3)
place(pk('creak', 1, 0.7), WT(8, 'nineteen') - 0.05, 0.3)   # v2: the medicine cabinet swings open on bare shelves
# ---- ANALOGY (39.2-42.7): a small sizzle of heat on "red and hot", a glug of cool water that doesn't help
place(band(sl('sizzle', 9, 2.0, 1.8, 0.2, 0.6), 0, 4000), WT(9, 'red'), 0.25)
place(sl('pour', 3, 2.0, 1.0, 0.1, 0.4), WT(9, 'cool'), 0.3)
bedf('birds', 2, B_(9), B_(10), 0.2, 0, 6000, 40)
# ---- ELECTION (42.7-47.9): a street crowd, paper ballots, a ballot thud on "votes", a groan on "loses", a cheer for the old king
bedf('crowd', 6, B_(10) - 0.2, B_(11) + 0.3, 0.6, 0, 6000, 10)
bedf('street', 7, B_(10), B_(11), 0.35, 0, 2500, 12)
place(band(pk('paper', 1, 0.6), 0, 3500), WT(10, 'Greece'), 0.4); place(pk('impact', 3, 0.35), WT(10, 'votes') + 0.15, 0.45)
place(pk('paper', 2, 0.5), WT(10, 'minister'), 0.3); place(pk('crowd', 3, 1.2), WT(10, 'loses') + 0.2, 0.3)
place(fade(sl('cheer', 1, 0.5, 2.0, 0.2, 0.8)), WT(10, 'comes'), 0.45); place(pk('bell', 0, 1.5), WT(10, 'home'), 0.2)
# ---- WAR (47.9-51.8): far thunder like guns, wind, distant panic, a low engine rumble, big impacts on "crushed"
wind(B_(11) - 0.2, B_(12) + 0.3, 0.55, 5, 10)
bedf('tractor', 3, B_(11), B_(12), 0.3, 30, 700, 5)   # trucks and lorries on the move, low
place(pk('thunder', 7, 2.0), WT(11, 'walk'), 0.45); place(pk('thunder', 5, 2.0), WT(11, 'years'), 0.4)
bedf('scream', 4, WT(11, 'later'), B_(12) + 0.2, 0.35, 0, 3000, 20)   # far-off panic
place(pk('impact', 1, 2.0), WT(11, 'crushed'), 0.55); place(pk('thunder', 0, 3.0), WT(11, 'crushed') + 0.05, 0.45)
place(pk('crash', 1, 1.2), WT(11, 'crushed') + 0.1, 0.35)
# ---- PAYOFF (51.8-55.8): Churchill writes: paper, a pen scratch on the page; a final impact on "bite"
bedf('creak', 4, B_(12), WT(12, 'bite'), 0.3, 0, 5000, 25)
place(pk('paper', 0, 0.8), WT(12, 'Churchill'), 0.35); place(sl('paper', 3, 2.0, 1.2, 0.05, 0.3), WT(12, 'wrote'), 0.35)
place(pk('paper', 5, 0.6), WT(12, 'million'), 0.25)
bt = WT(12, 'bite'); place(pk('impact', 2, 0.8), bt, 0.7); place(pk('thunder', 1, 2.5), bt + 0.05, 0.5)
screech(bt + 0.35, 0.3, 5, nth=2)
# ---- CTA (55.8-57.6): the garden again, light: birds and a little monkey chatter
bedf('birds', 0, B_(13) - 0.2, D_ + 0.2, 0.45, 0, 9000, 40); chatter(WT(13, 'next') - 0.3, 0.25, 3, 4.0, 0.8)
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
