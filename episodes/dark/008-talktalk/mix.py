"""Voice + score + sound effects for the TalkTalk hack, then the 1 s rewind after the hook (as in 002-video-poker).
Effects are built from tones, plus a few recorded ambience beds from assets/sfx (sfx-v1 release; each has a tone
fallback). NEVER filtered white noise (george heard static from noise-based effects); every recorded file used here
passed tools/hiss_scan.py. Every cue is tied to a beat start or a word (WT), so the final Chatterbox voice re-times it.
Levels: music ducked ~65% under the voice, effects through a soft tanh limit and ducked 35% under the voice so they
sit a little under the narration and come up in the gaps. Prints per-beat voice / music / sfx levels.
Usage: python3 mix.py EP_DIR -> EP_DIR/audio.mix.wav (video time) and EP_DIR/sfx.wav (the effects stem, voice time)"""
import sys, os, re, json, glob, subprocess, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from mix import SR, place as _place
EP = sys.argv[1]; rng = np.random.default_rng(15); RW = 1.0
MUSIC_G, MUSIC_DUCK, FX_G, FX_LIM, FX_DUCK = 0.30, 0.65, 0.30, 0.20, 0.35
tl = json.load(open(f'{EP}/timeline.json')); B = [b['start'] for b in tl['beats']]
words = [(b['i'], w) for b in tl['beats'] for w in b['words']]
def _k(s): return re.sub(r"[^a-z0-9]", '', s.lower())
def WT(bi, word, n=1):
    c = 0
    for i, w in words:
        if i == bi and _k(w['w']) == _k(word):
            c += 1
            if c == n: return w['s']
    raise KeyError(f'beat {bi}: {word}')
def WE(bi, word, n=1):  # word end
    c = 0
    for i, w in words:
        if i == bi and _k(w['w']) == _k(word):
            c += 1
            if c == n: return w['e']
    raise KeyError(f'beat {bi}: {word}')
voice, vsr = sf.read(f'{EP}/voice.wav'); voice = voice.mean(1) if voice.ndim > 1 else voice
if vsr != SR:
    import librosa; voice = librosa.resample(voice.astype(np.float32), orig_sr=vsr, target_sr=SR)
m, msr = sf.read(f'{EP}/music.wav'); assert msr == SR, msr
N = max(len(voice), len(m)) + SR; END = N / SR - 0.3; B.append(END)
def pad(x): return np.pad(x, (0, max(0, N - len(x))))[:N]
fx = np.zeros(N + 10 * SR)
SFX = os.path.join(REPO, 'assets', 'sfx'); cache = {}; used = []
def load(folder, k=0, maxlen=None, off=0.0):
    files = sorted(f for f in glob.glob(f'{SFX}/{folder}/**/*', recursive=True) if f.lower().endswith(('.wav', '.ogg', '.flac', '.mp3')) and not os.path.basename(f).startswith('._'))
    if not files: return None
    f = files[k % len(files)]
    if f not in cache:
        try:
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
            a = np.frombuffer(raw, np.float32).copy(); a -= a.mean(); a /= np.sqrt(np.mean(a ** 2)) * 4 + 1e-9  # RMS-normalised (beds sit at a known level)
            cache[f] = a; used.append(os.path.relpath(f, SFX))
        except Exception as e: print('sfx fail', f, e); return None
    a = cache[f][int(off * SR):]
    return a[: int(maxlen * SR)] * np.minimum(1, np.linspace(30, 0, min(len(a), int(maxlen * SR)))) if maxlen else a
def put(folder, at, g=1.0, k=0, maxlen=None, fallback=None):
    a = load(folder, k, maxlen) if folder else None
    if a is None:
        if fallback is None: return
        a = fallback()
    if at < 0: a = a[int(-at * SR):]; at = 0
    _place(fx, a, at, g)
def bed(folder, a, b, g, k=0, off=0.0, fallback=None, fade=0.4):  # an ambience under a stretch of time (looped, faded)
    if b - a < 0.2: return
    x = load(folder, k, off=off) if folder else None
    if x is None:
        if fallback is None: return
        x = fallback(min(8.0, b - a))
    L = int((b - a) * SR); y = np.tile(x, L // len(x) + 1)[:L]; f = min(L // 4, int(fade * SR)); env = np.ones(L); env[:f] = np.linspace(0, 1, f); env[-f:] = np.linspace(1, 0, f); _place(fx, y * env, a, g)

# ---- synthesised effects (tones only) ------------------------------------------------------------
def tt(d): return np.arange(int(SR * d)) / SR
def lpf(x, cut):  # cheap FFT low-pass (used on tones only)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[f > cut] *= np.exp(-(f[f > cut] - cut) / (cut * 0.3)); return np.fft.irfft(X, len(x))
def norm(x, p=1.0): return x / (np.abs(x).max() + 1e-9) * p
def env_ad(t, d, a=0.02, r=0.1): return np.minimum(1, np.minimum(t / a, np.maximum(0, d - t) / r))
def engine(d=2.0, f0=55, f1=110, harm=7):  # engine: a harmonic stack with firing ripple
    t = tt(d); f = f0 + (f1 - f0) * np.clip(t / d, 0, 1) ** 0.7; ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(ph * h) / h * (1 + 0.3 * np.sin(2 * np.pi * 23 * t * h)) for h in range(1, harm)); x = lpf(x, 900); return norm(x * env_ad(t, d, 0.3, 0.25), 0.9)
def keyclick(f=None, body=None, dk=300):  # one key: a bright tick plus a short plastic thock
    t = tt(0.04); f = f or rng.uniform(1400, 2600); body = body or rng.uniform(170, 320)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * dk) * 0.8 + np.sin(2 * np.pi * body * t) * np.exp(-t * 90) * 0.6
def typing(d=2.0, rate=9, f=(1400, 2600), body=(170, 320), space=0.08):
    out = np.zeros(int(d * SR) + SR); t = 0.0
    while t < d - 0.05:
        s = int(t * SR); k = keyclick(rng.uniform(*f), rng.uniform(*body)) * rng.uniform(0.5, 1)
        if rng.random() < space: k = keyclick(rng.uniform(900, 1200), 140, 200) * 1.1  # space bar
        out[s:s + len(k)] += k; t += rng.exponential(1 / rate) + 0.03
    return norm(out[: int(d * SR)], 0.7)
def murmur(d=8.0, voices=14, lo=110, hi=230):  # many voices talking: harmonic stacks with syllable gating
    t = tt(d); x = np.zeros(len(t))
    for _ in range(voices):
        f0 = rng.uniform(lo, hi); ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.06 * np.sin(2 * np.pi * rng.uniform(2, 5) * t + rng.random() * 6))) / SR
        x += sum(np.sin(ph * h) / h for h in (1, 2, 3)) * np.clip(np.sin(2 * np.pi * rng.uniform(1.5, 4) * t + rng.random() * 6), 0, 1)
    return norm(lpf(x, 900), 0.6)
def hum(d=8.0, f=100):  # mains hum (UK 50 Hz -> 100 Hz buzz)
    t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) + 0.25 * np.sin(2 * np.pi * 3 * f * t); return norm(x, 0.5)
def server(d=8.0):  # server room: fan blade tone with slow beating, a disk-whine, mains hum
    t = tt(d); x = np.zeros(len(t))
    for f, g in [(118, 1), (121.5, 0.8), (237, 0.5), (356, 0.3), (474, 0.25), (590, 0.15)]: x += g * np.sin(2 * np.pi * f * t + rng.random() * 6)
    x *= 1 + 0.25 * np.sin(2 * np.pi * 0.7 * t); x += 0.08 * np.sin(2 * np.pi * 3150 * t) * (1 + 0.5 * np.sin(2 * np.pi * 0.3 * t)) + 0.4 * hum(d, 100)
    return norm(x, 0.5)
def whirr(d=1.6):  # a server spinning up
    t = tt(d); f = 60 + 180 * (1 - np.exp(-t * 2.5)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(ph * h) / h for h in (1, 2, 3, 5)) + 0.15 * np.sin(2 * np.pi * np.cumsum(f * 14) / SR); return norm(x * env_ad(t, d, 0.2, 0.4), 0.7)
def fluoro(d=8.0):  # fluorescent tube: a harsh 100 Hz buzz with odd harmonics and the odd flicker
    t = tt(d); x = sum(np.sin(2 * np.pi * 100 * h * t) / h for h in (1, 3, 5, 7, 9, 11)); x = lpf(x, 2500)
    fl = np.ones(len(t))
    for _ in range(int(d / 2.5)):
        s = int(rng.uniform(0, d - 0.3) * SR); fl[s:s + int(0.12 * SR)] *= 0.3 + 0.7 * (np.sin(2 * np.pi * 25 * tt(0.12)) > 0)[: len(fl[s:s + int(0.12 * SR)])]
    return norm(x * fl, 0.4)
def creak(d=1.2, f0=28, f1=60):  # door creak: a stick-slip pulse train through wood resonances
    t = tt(d); rate = f0 + (f1 - f0) * (0.5 - 0.5 * np.cos(np.pi * t / d)) + 6 * np.sin(2 * np.pi * 3 * t); ph = np.cumsum(rate) / SR
    imp = np.zeros(len(t)); idx = np.nonzero(np.diff(np.floor(ph)) > 0)[0]; imp[idx] = rng.uniform(0.6, 1.0, len(idx))
    tk = tt(0.03); res = sum(np.sin(2 * np.pi * f * tk) * np.exp(-tk * dk) * g for f, dk, g in [(410, 160, 1), (930, 220, 0.6), (1720, 300, 0.35), (2600, 400, 0.15)])
    x = np.convolve(imp, res)[: len(t)]; return norm(x * env_ad(t, d, 0.1, 0.2), 0.8)
def bus(d=5.0):  # a London double-decker passing: low diesel stack, doppler swell
    t = tt(d); x = engine(d, 38, 46, 10); sw = np.exp(-((t - d * 0.55) / (d * 0.28)) ** 2); return norm(x * (0.25 + 0.75 * sw), 0.9)
def busbell():  # "ding ding"
    out = np.zeros(int(1.2 * SR))
    for s in (0.0, 0.22):
        tk = tt(0.9); y = sum(np.sin(2 * np.pi * 1560 * r * tk) * g for r, g in [(1, 1), (2.4, 0.35), (4.1, 0.15)]) * np.exp(-tk * 6); i = int(s * SR); out[i:i + len(y)] += y[: len(out) - i]
    return norm(out, 0.6)
def horn(): t = tt(0.35); return norm((np.sin(2 * np.pi * 392 * t) + np.sin(2 * np.pi * 494 * t) + 0.3 * np.sin(2 * np.pi * 784 * t)) * env_ad(t, 0.35, 0.02, 0.05), 0.6)
def traffic(d=8.0): return norm(engine(d, 50, 62) * 0.6 + hum(d, 90) * 0.2, 0.5)
def beep(f=1000, d=0.12): t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, (d - t) * 40) * np.exp(-t * 6) * 0.6
def alarm(d=3.0):  # monitoring alarm: alternating two-tone beeps
    out = np.zeros(int(d * SR)); k = 0; t0 = 0.0
    while t0 < d - 0.15:
        b = beep(1046 if k % 2 == 0 else 784, 0.13); i = int(t0 * SR); out[i:i + len(b)] += b[: len(out) - i]; t0 += 0.2; k += 1
    return norm(out, 0.6)
def blip(f=None):
    t = tt(0.05); f = f or rng.choice([1320, 1568, 1760, 2093, 2349]); x = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.minimum(1, (0.05 - t) * 80)
    return x * 0.5
def blips(d=2.0, gap0=0.22, gap1=0.22):  # data blips; gap glides from gap0 to gap1 (accelerating when gap1 < gap0)
    out = np.zeros(int(d * SR) + SR); t = 0.0
    while t < d:
        b = blip(); i = int(t * SR); out[i:i + len(b)] += b; t += gap0 + (gap1 - gap0) * (t / d)
    return out[: int(d * SR)]
def ding():  # new-mail notification
    t = tt(0.9); x = np.sin(2 * np.pi * 1318 * t) * np.exp(-t * 5); t2 = tt(0.7); y = np.sin(2 * np.pi * 1760 * t2) * np.exp(-t2 * 5)
    out = np.zeros(len(t) + int(0.12 * SR)); out[:len(t)] += x; out[int(0.12 * SR):int(0.12 * SR) + len(t2)] += y; return norm(out, 0.7)
def chime():  # social-media style notification: three quick rising tones
    out = np.zeros(int(0.8 * SR))
    for k, f in enumerate([988, 1319, 1976]):
        tk = tt(0.4); y = np.sin(2 * np.pi * f * tk) * np.exp(-tk * 9); i = int(k * 0.07 * SR); out[i:i + len(y)] += y
    return norm(out, 0.6)
def boom(d=2.2):  # low boom: a falling sub with a little body
    t = tt(d); f = 34 + 60 * np.exp(-t * 5); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 1.6) + 0.35 * np.sin(2 * ph) * np.exp(-t * 3) + 0.3 * np.sin(2 * np.pi * 70 * t) * np.exp(-t * 20); return norm(x, 1.0)
def ukring(d=4.0, f=(400, 450)):  # UK phone: double ring 0.4 on 0.2 off 0.4 on 2.0 off
    t = tt(d); x = np.sin(2 * np.pi * f[0] * t) + np.sin(2 * np.pi * f[1] * t); x = np.sign(x) * np.abs(x) ** 0.6
    ph = t % 3.0; gate = ((ph < 0.4) | ((ph > 0.6) & (ph < 1.0))).astype(float); gate = np.convolve(gate, np.ones(120) / 120, 'same')
    return norm(lpf(x, 3000) * gate, 0.55)
def trill(d=3.0, f=(1000, 1250)):  # office desk phone trill
    t = tt(d); fq = np.where((t * 16) % 1 < 0.5, f[0], f[1]); x = np.sin(2 * np.pi * np.cumsum(fq) / SR)
    ph = t % 3.0; gate = (ph < 1.0).astype(float); gate = np.convolve(gate, np.ones(120) / 120, 'same'); return norm(x * gate, 0.45)
def radio_squelch():  # police radio: a key-up chirp and two short tones
    out = np.zeros(int(0.5 * SR)); y = beep(1800, 0.06); out[:len(y)] += y; y = beep(1200, 0.08); i = int(0.1 * SR); out[i:i + len(y)] += y; return norm(out, 0.5)
def knock(f=320, dk=28):  # wood knock / gavel
    t = tt(0.35); x = np.sin(2 * np.pi * f * t) * np.exp(-t * dk) + 0.6 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t * (dk + 12)) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 25); return norm(x, 0.9)
def doorknock():  # three firm knocks on a front door
    out = np.zeros(int(1.2 * SR))
    for k, s in enumerate([0.0, 0.24, 0.48]): y = knock(185 + 10 * k, 22); i = int(s * SR); out[i:i + len(y)] += y * (1.0 if k < 2 else 1.1)
    return norm(out, 0.95)
def cardoor():  # car door shutting: a low panel thump, metal ring and a latch click
    t = tt(0.8); x = np.sin(2 * np.pi * 75 * t) * np.exp(-t * 14) * 1.2 + sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dk) * g for f, dk, g in [(233, 18, 0.4), (611, 26, 0.25), (1430, 40, 0.15)])
    c = np.sin(2 * np.pi * 2800 * tt(0.02)) * np.exp(-tt(0.02) * 300) * 0.5; i = int(0.012 * SR); x[i:i + len(c)] += c; return norm(x, 0.9)
def cuffs():
    out = np.zeros(int(0.7 * SR))
    for s in [0.0, 0.18, 0.3]:
        L = int(0.06 * SR); i = int(s * SR); out[i:i + L] += (np.sin(2 * np.pi * 2300 * tt(0.06)) + np.sin(2 * np.pi * 3470 * tt(0.06))) * np.exp(-tt(0.06) * 90)
    t = tt(0.7); out += np.sin(2 * np.pi * 3100 * t) * np.exp(-t * 14) * 0.2; return norm(out, 0.8)
def coin(f=None):
    t = tt(0.5); f = f or rng.uniform(2500, 3400); x = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 9); return norm(x, 0.5)
def coins(d=1.5, n=14):
    out = np.zeros(int((d + 0.6) * SR))
    for _ in range(n): c = coin(); s = int(rng.uniform(0, d) * SR); out[s:s + len(c)] += c * rng.uniform(0.3, 1)
    return norm(out, 0.8)
def drain(d=2.2, n=40):  # coins pouring away down a drain: falling pitch, thinning out
    out = np.zeros(int((d + 0.6) * SR))
    for k in range(n):
        u = (k / n) ** 0.7; c = coin(3400 - 2200 * u + rng.uniform(-150, 150)); s = int(u * d * SR); out[s:s + len(c)] += c * (1 - 0.6 * u) * rng.uniform(0.5, 1)
    return norm(out, 0.8)
def register():  # cash register: key clunks, bell, drawer slide
    out = np.zeros(int(1.4 * SR))
    for s in (0.0, 0.1, 0.2): y = knock(520, 45) * 0.5; i = int(s * SR); out[i:i + len(y)] += y
    tk = tt(1.0); bl = sum(np.sin(2 * np.pi * 2093 * r * tk) * g for r, g in [(1, 1), (2.7, 0.4)]) * np.exp(-tk * 4); i = int(0.3 * SR); out[i:i + len(bl)] += bl * 0.8
    tk = tt(0.35); dr = np.sin(2 * np.pi * np.cumsum(140 + 80 * tk / 0.35) / SR) * env_ad(tk, 0.35, 0.03, 0.05) * 0.5; i = int(0.35 * SR); out[i:i + len(dr)] += dr
    return norm(out, 0.85)
def thud():  # gavel-like thud: a falling sub under a low wood knock
    t = tt(0.9); x = np.sin(2 * np.pi * np.cumsum(55 + 40 * np.exp(-t * 15)) / SR) * np.exp(-t * 5); k = knock(150, 18); x[:len(k)] += 0.6 * k; return norm(x, 1.0)
def swish():
    t = tt(0.5); f = 900 * np.exp(-t * 4) + 120; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.5) ** 2, 0.5)
def tick(d=8.0, every=1.0):
    out = np.zeros(int(d * SR))
    for k in range(int(d / every)): c = np.sin(2 * np.pi * 2000 * tt(0.02)) * np.exp(-tt(0.02) * 350) * (0.8 if k % 2 else 0.5); i = int(k * every * SR); out[i:i + len(c)] += c
    return out
def office(d=8.0): return norm(murmur(d, 6, 100, 200) * 0.6 + hum(d, 100) * 0.15 + typing(d, 3) * 0.25, 0.5)
def court(d=8.0): return norm(murmur(d, 18, 95, 190) * 0.7 + hum(d, 100) * 0.1, 0.5)

# ---- placement (voice seconds) -------------------------------------------------------------------
# recorded beds that passed hiss_scan: street k=4 (k=3 alt), office k=2 / k=1, crowd k=0
# HOOK: a dark server room, keys clacking, a server whirring up
bed(None, 0, B[1] - 0.1, 0.35, fallback=server)
put(None, 0.0, 0.6, fallback=lambda: whirr(1.8))
put(None, 0.2, 0.5, fallback=lambda: typing(WT(0, 'robbed') - 0.3, 11))
put(None, WT(0, 'teenagers') + 0.3, 0.45, fallback=lambda: typing(WT(0, 'forgot') - WT(0, 'teenagers'), 9))
put(None, WT(0, 'website') - 0.05, 0.5, fallback=lambda: blips(0.8, 0.12, 0.12))
# LONDON 2015: street life (traffic hum, a bus with its bell, distant chatter), then the website floods: alarm beeps
xf = WT(1, 'starts') - 0.1
bed('street', B[1], xf + 1.0, 0.35, k=4, off=10, fallback=traffic)
bed(None, B[1], xf + 1.0, 0.18, fallback=lambda d: murmur(d, 8, 120, 240))
put(None, WT(1, 'TalkTalk') - 1.2, 0.4, fallback=lambda: bus(5.0)); put(None, WT(1, 'Britain\'s') - 0.1, 0.35, fallback=busbell)
put(None, WT(1, 'customers') + 0.2, 0.3, fallback=horn)
bed(None, xf, B[2] + 0.4, 0.22, fallback=server)
put(None, xf, 0.35, fallback=lambda: alarm(B[2] - xf + 0.3))
put(None, WT(1, 'flood') - 0.1, 0.4, fallback=lambda: blips(B[2] - WT(1, 'flood') + 0.2, 0.09, 0.05))
# THE INJECTION: an office in a panic (frantic typing, desk phones), then one teen typing quietly, data blips answering
xq = WT(2, 'someone') - 0.1
bed('office', B[2], xq + 0.5, 0.45, k=2, off=5, fallback=office)
put(None, B[2] + 0.05, 0.55, fallback=lambda: typing(xq - B[2] + 0.4, 16)); put(None, B[2] + 0.4, 0.4, fallback=lambda: typing(xq - B[2], 13, (1800, 3000)))
put(None, WT(2, 'fight'), 0.3, fallback=lambda: trill(2.5))
bed(None, xq, B[3], 0.2, fallback=lambda d: hum(d, 100))
put(None, WT(2, 'quietly'), 0.5, fallback=lambda: typing(WT(2, 'And') - WT(2, 'quietly'), 7, (1200, 1900), (150, 230)))
for k, w in enumerate(['commands', 'three', 'pages']): put(None, WT(2, w) + 0.05, 0.6, fallback=lambda: keyclick(900, 140, 200) * 0.8)  # enter key
put(None, WT(2, 'database'), 0.5, fallback=lambda: blips(B[3] - WT(2, 'database'), 0.16, 0.08))
# TISCALI and the old holes: an old server room (hum, fluorescent buzz), a creak, a clock ticking off the months
bed(None, B[3], B[5], 0.38, fallback=server); bed(None, B[3], B[5], 0.22, fallback=fluoro)
put(None, WT(3, 'Tiscali') - 0.1, 0.35, fallback=lambda: creak(1.4, 22, 45))
put(None, WT(3, 'date') - 0.1, 0.3, fallback=lambda: whirr(1.2))
put(None, WT(3, 'Nobody') - 0.05, 0.45, fallback=lambda: creak(1.0, 30, 70))
bed(None, B[4], WT(4, 'Nobody'), 0.3, fallback=lambda d: tick(d, 0.5))
for w in ['July', 'September']: put(None, WT(4, w), 0.4, fallback=lambda: beep(660, 0.25))
put(None, WT(4, 'watching') - 0.1, 0.35, fallback=lambda: creak(1.3, 25, 55))
# THE THEFT: data blips accelerating as the records pour out
x5 = WT(5, 'walk') - 0.1
bed(None, B[5], B[6], 0.25, fallback=server)
put(None, B[5] - 0.15, 0.5, fallback=swish)
put(None, x5, 0.35, fallback=lambda: blips(B[6] - x5, 0.2, 0.035))
put(None, WT(5, 'bank') - 0.05, 0.25, fallback=lambda: alarm(1.4))
# THE RANSOM: a quiet office, the email lands, a low boom on "Pay"
bed('office', B[6], B[7], 0.3, k=2, off=40, fallback=office)
put(None, WT(6, 'email') - 0.02, 0.75, fallback=ding)
put(None, WT(6, 'Pay') - 0.03, 1.0, fallback=boom)
put(None, WT(6, 'dump') - 0.05, 0.4, fallback=lambda: blips(0.9, 0.06, 0.04))
# THE POLICE: a busy police office, a phone ringing, the radio
bed('office', B[7], B[8] - 0.2, 0.45, k=1, off=8, fallback=office)
put(None, B[7] + 0.1, 0.45, fallback=lambda: ukring(WT(7, 'trail') - B[7]))
put(None, WT(7, 'trail'), 0.35, fallback=lambda: typing(1.6, 8)); put(None, WT(7, 'Not') - 0.2, 0.4, fallback=radio_squelch)
# THE ARREST: a car door, three knocks on "knock", the cuffs on "arrest"
bed('street', B[8] - 0.2, WT(8, 'Within'), 0.3, k=3, off=20, fallback=traffic)
put(None, B[8] + 0.1, 0.55, fallback=lambda: engine(1.4, 70, 40)); put(None, WT(8, 'officers') - 0.1, 0.8, fallback=cardoor)
put(None, WT(8, 'knock') - 0.02, 1.0, fallback=doorknock)
put(None, WT(8, 'arrest') + 0.25, 0.6, fallback=cuffs)
bed('office', WT(8, 'Within'), B[9], 0.35, k=1, off=30, fallback=office)
for w in ['six', 'arrested']: put(None, WT(8, w), 0.45, fallback=lambda: knock(240, 30))
# THE KIDS: a teen typing, a notification chime when he shows it off, then typing again (the blackmailer)
bed(None, B[9], B[10], 0.22, fallback=lambda d: hum(d, 100)); bed('street', B[9], B[10], 0.18, k=4, off=50, fallback=traffic)
put(None, B[9] + 0.1, 0.5, fallback=lambda: typing(WT(9, 'showed') - B[9], 8))
put(None, WT(9, 'online') - 0.05, 0.6, fallback=chime); put(None, WT(9, 'online') + 0.4, 0.4, fallback=chime)
put(None, WT(9, 'Wales'), 0.5, fallback=lambda: typing(WT(9, 'bitcoins') - WT(9, 'Wales'), 10))
put(None, WT(9, 'blackmailed') - 0.05, 0.55, fallback=ding)
put(None, WT(9, 'bitcoins'), 0.4, fallback=lambda: coins(0.8, 8))
# THE FALLOUT: phones ringing all over the office, the money drains away, a register, a thud on "record fine"
bed('office', B[10], B[11], 0.3, k=2, off=60, fallback=office)
xr = WT(10, 'Then')
put(None, B[10] + 0.05, 0.3, fallback=lambda: ukring(xr - B[10])); put(None, B[10] + 0.7, 0.25, fallback=lambda: trill(xr - B[10] - 0.7))
put(None, B[10] + 1.3, 0.3, fallback=lambda: ukring(xr - B[10] - 1.3, (420, 470))); put(None, WT(10, 'customers') - 0.4, 0.22, fallback=lambda: trill(xr - WT(10, 'customers'), (900, 1120)))
put(None, WT(10, 'sixty') - 0.15, 0.55, fallback=register); put(None, WT(10, 'million'), 0.4, fallback=lambda: drain(2.0, 36))
put(None, WT(10, 'record') - 0.02, 1.0, fallback=thud)
# THE COURT: a courtroom murmur, the gavel on "jailed", a few small coins on "pounds"
bed('crowd', B[11], B[12], 0.25, k=0, off=15, fallback=court)
bed(None, B[11], B[12], 0.25, fallback=court)
put(None, WT(11, 'jailed') - 0.02, 1.0, fallback=knock); put(None, WT(11, 'jailed') + 0.22, 0.8, fallback=knock)
put(None, WT(11, 'pounds'), 0.45, fallback=lambda: coins(0.5, 3))
# THE LESSON: back to the forgotten server room, a door creaks open on "websites"; the sting is in the score
bed(None, B[12], END, 0.5, fallback=server)
put(None, WT(12, 'websites') - 0.1, 0.5, fallback=lambda: creak(1.8, 22, 50))
put(None, WT(12, 'didnt') - 0.02, 0.8, fallback=boom)

# ---- mix --------------------------------------------------------------------------------------------
def compress(x, over=6.0, ratio=3.0, rel=0.1):  # voice compressor: peaks over (active RMS + over dB) are squeezed ratio:1
    BL = int(0.0025 * SR); nb = len(x) // BL + 1; xb = np.abs(np.pad(x, (0, nb * BL - len(x)))).reshape(nb, BL).max(1)
    act = x[np.abs(x) > 0.01]; thr = np.sqrt(np.mean(act ** 2)) * 10 ** (over / 20) if len(act) else 1.0
    want = np.where(xb > thr, (thr * (xb / thr) ** (1 / ratio)) / (xb + 1e-9), 1.0); want = np.minimum(want, np.minimum(np.r_[1, want[:-1]], np.r_[want[1:], 1]))
    g = want.copy(); r = np.exp(-BL / (rel * SR))
    for i in range(1, nb): g[i] = min(want[i], g[i - 1] * r + (1 - r))
    return x * np.interp(np.arange(len(x)), np.arange(nb) * BL + BL / 2, g)
_r0 = np.sqrt(np.mean(voice[np.abs(voice) > 0.01] ** 2)); voice = compress(voice); voice *= _r0 / np.sqrt(np.mean(voice[np.abs(voice) > 0.005] ** 2))  # make-up gain
v = pad(voice); venv = np.convolve(np.abs(v), np.ones(2400) / 2400, 'same'); vk = np.clip(venv / (venv.max() * 0.25), 0, 1)
mus = pad(m) * MUSIC_G * (1 - MUSIC_DUCK * vk)
sfx = FX_LIM * np.tanh(fx[:N] * FX_G / FX_LIM) * (1 - FX_DUCK * vk)
mix = v + mus + sfx
def kw(x):  # rough K-weighting: high-pass ~80 Hz, +4 dB above ~1.5 kHz
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= np.clip(f / 80, 0, 1) * np.where(f > 1500, 1.58, 1.0); return np.fft.irfft(X, len(x))
def db(x): return 20 * np.log10(np.sqrt(np.mean(kw(x) ** 2)) + 1e-9)
print('beat  voice  music   sfx  rest  voice-rest  (dB, K-ish, beat start to its last word; "talk" = only while the voice is speaking)')
VE = [b['words'][-1]['e'] for b in tl['beats']]; spk = vk > 0.5
for i in range(len(VE)):
    a, b = int(B[i] * SR), int(VE[i] * SR); vv, mm, ss = db(v[a:b]), db(mus[a:b]), db(sfx[a:b]); rr = db(mus[a:b] + sfx[a:b])
    sp = spk[a:b]; tk = db(v[a:b][sp]) - db((mus[a:b] + sfx[a:b])[sp])
    print(f'{i:4d} {vv:6.1f} {mm:6.1f} {ss:6.1f} {rr:5.1f} {vv - rr:6.1f}   talk {tk:5.1f}')
print(f' all {db(v):6.1f} {db(mus):6.1f} {db(sfx):6.1f} {db(mus + sfx):5.1f} {db(v) - db(mus + sfx):6.1f}')
# insert the rewind after the hook: reversed, pitched-up slice of the music + tape squeal
Hs = int((B[1] - 0.05) * SR); R = int(RW * SR)
src = pad(m)[max(0, Hs - 2 * R):Hs][::-1]; idx = np.linspace(0, len(src) - 1, R).astype(int); rw = src[idx] * 0.5
t = tt(RW); squeal = np.sin(2 * np.pi * np.cumsum(900 + 1400 * t) / SR) * 0.08 * np.sin(np.pi * t / RW); rw = rw + squeal
fade = np.linspace(1, 0, int(0.05 * SR)); rw[-len(fade):] *= fade
mix = np.concatenate([mix[:Hs], rw, mix[Hs:]])
# soft peak limiter so loudnorm can reach -14 LUFS under its -1.5 dBTP ceiling (hits and the sting are the peaks):
# true peaks above ~11 dB over the (ungated K-ish) mix level, about 12.5 dB over its LUFS, are pulled down with a 5 ms look-around and 80 ms release
L = db(mix); thr = 10 ** ((L + 11.0) / 20); BL = int(0.0025 * SR); nb = len(mix) // BL + 1
xp = np.pad(mix, (0, nb * BL - len(mix))); pk = np.zeros(nb); CH = 4000  # 4x oversampled true peaks, 10 s chunks
for c in range(0, nb, CH):
    seg = xp[c * BL:(c + CH) * BL]; up = np.fft.irfft(np.pad(np.fft.rfft(seg), (0, 3 * (len(seg) // 2))), 4 * len(seg)) * 4
    pk[c:c + CH] = np.abs(up).reshape(-1, 4 * BL).max(1); need = np.minimum(1, thr / (pk + 1e-9))
need = np.minimum(need, np.minimum(np.r_[1, need[:-1]], np.r_[need[1:], 1]))  # look-around one block each side
gb = need.copy(); r = np.exp(-BL / (0.08 * SR))
for i in range(1, nb): gb[i] = min(need[i], gb[i - 1] * r + (1 - r))  # instant attack, 80 ms release
gs = np.interp(np.arange(len(mix)), np.arange(nb) * BL + BL / 2, gb); mix = mix * gs
print(f'limiter: mix {L:.1f} dB, max gain reduction {-20 * np.log10(gs.min()):.1f} dB, {np.mean(gs < 0.89) * 100:.1f}% of samples over 1 dB')
mix /= np.abs(mix).max() * 1.05; sf.write(f'{EP}/audio.mix.wav', mix.astype(np.float32), SR)
sf.write(f'{EP}/sfx.wav', sfx.astype(np.float32), SR); sf.write(f'{EP}/music.mix.wav', mus.astype(np.float32), SR)
json.dump(used, open(f'{EP}/sfx-used.json', 'w'), indent=1)
print('audio', round(len(mix) / SR, 2), 's; recorded sfx files used:', len(used), used)
