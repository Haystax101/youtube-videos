"""Sound for the scene-light test clip: voice, a rain and wind bed that follows the weather of each shot, a crack per strike, fire, can, pour, steam.
All effects are recordings from assets/sfx (sfx-v1). No music. Usage: python3 mix.py OUT.wav (makes voice 8+ LU above the rest)"""
import sys, json, os, numpy as np, librosa, soundfile as sf
from scipy.signal import butter, sosfilt
H = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(H, '../../assets/sfx/'); SR = 48000
TL = json.load(open(H + '/timeline.json')); B = [b['start'] for b in TL['beats']]; W = [w for b in TL['beats'] for w in b['words']]
wt = lambda s: next(w['s'] for w in W if w['w'].lower().startswith(s))
hair, can, five = B[1], B[2], B[3]; D7 = (hair - 0.05) / 7; HIT = [max(0, i * D7 + (0.03 if i else -0.03)) for i in range(7)]
T5 = next(w['s'] for w in TL['beats'][3]['words'] if w['w'].startswith('five')) + 0.12; POUR = T5 + 0.62; OUT = POUR + 0.55; DUR = W[-1]['e'] + 1.75; N = int(DUR * SR)
fx = np.zeros(N + SR * 4); _c = {}
def rd(f):
    if f not in _c: _c[f] = librosa.load(S + f, sr=SR, mono=True, duration=40)[0]
    return _c[f]
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def onset(x, k=0):   # start of the k-th strongest sudden rise
    e = np.sqrt(np.convolve(x**2, np.ones(480) / 480, 'same'))[::480]; r = np.maximum(0, e[4:] - e[:-4]); out = []
    for i in np.argsort(-r):
        if all(abs(i - j) > 60 for j in out): out.append(i)
        if len(out) > k: break
    return max(0, out[k] * 480 - 200)
def put(x, t, g, fi=0.003, fo=0.1):
    x = x.copy(); a, b = int(fi * SR), int(fo * SR); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); x *= g / (np.abs(x).max() + 1e-9); i = int(t * SR); x = x[:len(fx) - i]; fx[i:i + len(x)] += x
def hit(f, t, g, d, k=0, rate=1.0, lo=40, hi=12000, fo=0.12):
    x = rd(f); i = onset(x, k); x = x[i:i + int(d * SR * rate)]; x = np.interp(np.arange(0, len(x), rate), np.arange(len(x)), x); put(band(x, lo, hi), t, g, 0.002, fo)
def bed(f, a, b, g, off=5, lo=60, hi=9000, f_=0.12):
    x = band(rd(f), lo, hi)[int(off * SR):]; n = int((b - a) * SR); x = np.tile(x, 1 + n // len(x))[:n]; x = x / (np.sqrt((x**2).mean()) * 4 + 1e-9); put(np.clip(x, -1, 1), a, g, f_, f_)
RAIN, WIND = 'rain/651676_14317641_hq.wav', 'wind/877970_19512113_hq.wav'; TH = ['thunder/865693_15375955_hq.wav', 'thunder/240664_1558130_hq.wav', 'thunder/553230_11107968_hq.wav']
bed(RAIN, 0, can, 0.20); bed(RAIN, can - 0.04, five, 0.03, 9, 60, 1500); bed(WIND, can - 0.1, five + 0.1, 0.10, 4, 60, 4000); bed(RAIN, five - 0.04, DUR + 0.2, 0.22, 14)
for i, h in enumerate(HIT):
    hit(TH[i % 3], h, 0.8 if i in (0, 6) else 0.6, 0.55, i // 3, 1.25 + 0.05 * i, 60, 11000, 0.3); hit('impact/' + sorted(os.listdir(S + 'impact'))[i % 3], h, 0.4, 0.25, 0, 1.1)
hit(TH[0], HIT[6] + 0.05, 0.45, 2.2, 0, 0.8, 30, 900, 1.2)
bed('fire/387128_7252788_hq.wav', hair, can, 0.45, 6, 120, 9000, 0.06); hit('fire/461083_9676039_hq.wav', hair, 0.6, 0.6)
for k in range(5): hit('footsteps_hard/' + sorted(os.listdir(S + 'footsteps_hard'))[0], can + 0.1 + k * 0.23, 0.22, 0.16, k)
hit('metal/453333_612689_hq.wav', wt('truck') + 0.02, 0.45, 0.6); bed('pour/377988_7006550_hq.wav', can + 0.05, wt('truck'), 0.10, 2, 200, 6000, 0.1)
hit(TH[0], T5, 1.0, 3.2, 0, 0.95, 35, 12000, 1.5); hit('impact/' + sorted(os.listdir(S + 'impact'))[1], T5, 0.6, 0.4)
bed('fire/387128_7252788_hq.wav', T5 + 0.05, OUT, 0.35, 12, 120, 9000, 0.05); bed('pour/361771_6512973_hq.wav', POUR, OUT + 0.4, 0.32, 1, 150, 11000, 0.06); hit('splash/' + sorted(os.listdir(S + 'splash'))[0], POUR + 0.18, 0.5, 0.5)
hit('sizzle/563892_12661081_hq.wav', OUT - 0.15, 0.28, 1.4, 0, 1.0, 400, 12000, 0.9)
fx = fx[:N]; v = librosa.load(H + '/voice.wav', sr=SR, mono=True)[0]; v = np.pad(v, (0, max(0, N - len(v))))[:N]
# duck the effects under the voice, not in the gaps
env = np.convolve(np.abs(v), np.ones(4800) / 4800, 'same'); duck = 1 - 0.5 * np.clip(env / (env.max() * 0.35), 0, 1)
import pyloudnorm as pl
M = pl.Meter(SR); vl = M.integrated_loudness(v); talk = env > env.max() * 0.12; f2 = fx * duck; fl = M.integrated_loudness(np.where(talk, f2, 0)); f2 *= 10**((vl - 16 - fl) / 20)
mix = v + f2; mix *= 10**((-14 - M.integrated_loudness(mix)) / 20); lim = 10**(-2.2 / 20)
pk = np.abs(mix); from scipy.ndimage import maximum_filter1d, uniform_filter1d
g = np.minimum(1, lim / (maximum_filter1d(pk, 480) + 1e-9)); g = uniform_filter1d(g, 240); mix = np.clip(mix * g, -lim, lim); print('voice', round(vl, 1), 'mix', round(M.integrated_loudness(mix), 1), 'fx 16 LU under the voice while it speaks, strikes', [round(h, 2) for h in HIT], round(T5, 2))
sf.write(sys.argv[1], mix, SR)
