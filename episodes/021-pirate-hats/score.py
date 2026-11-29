"""Original hype score for the snake-from-the-sky Short (GeneralUser GS samples via pipeline/sf2.py). Music arm: hype.
A falling-whistle hook into a hit, a sunny bouncy groove for the mowing, a driving minor ostinato with drums for the
snake and the hawk (hits on every swoop), a triumphant lift when the snake is ripped away, then a light resolve.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
import sys, json, os, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000
here = sys.argv[1]
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def WT(bi, word, n=1):
    c = 0
    for w in B[bi]['words']:
        if w['w'].strip('.,!?:').lower() == word.lower():
            c += 1
            if c == n: return w['s']
    raise KeyError(word)
T_END = tl['duration'] + 0.8
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR))
STR, SLOW, TREM, PIZZ, CELLO, TIMP, CHOIR, HIT, HORN, BRASS, TBN, TPT, FLUTE, CELESTA, GLOCK, SNARE, CLAR = 48, 49, 44, 45, 42, 47, 52, 55, 60, 61, 57, 56, 73, 8, 9, 116, 71
def n(t, prog, key, vel, dur, gain=1.0):
    if t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur) * gain
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
Cm = [48, 51, 55]; Ab = [44, 48, 51]; G = [43, 47, 50]; Fm = [41, 44, 48]; C = [48, 52, 55]; F_ = [41, 45, 48]; Bb = [46, 50, 53]; Eb = [39, 43, 46]
Dm = [50, 53, 57]; Bb_ = [46, 50, 53]; Fq = [41, 45, 48]; Cq = [48, 52, 55]; D = [50, 54, 57]; Gq = [43, 47, 50]; A = [45, 49, 52]; Bm = [47, 50, 54]
def ost(a, b, bpm, prog, g=1.0, oct=12):
    beat = 60 / bpm / 2; t = a; i = 0
    while t < b:
        e = env(t, a, b, 0.1); ch = prog[(i // 8) % len(prog)]
        n(t, STR, ch[[0, 2, 1, 2][i % 4]] + oct, 95 if i % 4 == 0 else 75, beat * 0.9, 0.32 * e * g)
        if i % 4 == 0: n(t, CELLO, ch[0] - 12, 100, beat * 3.6, 0.45 * e * g)
        t += beat; i += 1
def pad_(a, b, prog, prog_n=CHOIR, g=1.0, bar=2.0):
    t = a; i = 0
    while t < b - 0.2:
        ch = prog[i % len(prog)]; d = min(bar, b - t)
        for k in ch: n(t, prog_n, k + 12, 80, d, 0.22 * g)
        t += bar; i += 1
def hit(t, g=1.0):
    n(t, TIMP, 38, 125, 0.8, 0.9 * g); n(t, HIT, 50, 115, 0.6, 0.45 * g)
    for k in [38, 45, 50]: n(t, TBN, k, 115, 0.5, 0.35 * g)
def tune(a, notes, step, prog_n=HORN, g=1.0):
    for i, k in enumerate(notes):
        if k: n(a + i * step, prog_n, k, 105, step * 1.6, 0.38 * g)
def kit(a, b, bpm, g=1.0):
    beat = 60 / bpm; t = a; i = 0
    while t < b:
        e = env(t, a, b, 0.05); n(t, TIMP, 36, 110, 0.12, 0.55 * e * g)
        if i % 2: n(t, SNARE, 38, 100, 0.1, 0.4 * e * g)
        n(t + beat / 2, SNARE, 42, 60, 0.05, 0.12 * e * g); t += beat; i += 1
Em = [52, 55, 59]; Cq2 = [48, 52, 55]; Am2 = [45, 48, 52]; B7 = [47, 51, 54]
# hook: a falling whistle (flute glissando down) into a hit as it lands on her arm
t = 0.05; k = 0
while t < WT(0, 'right'):
    n(t, FLUTE, 96 - k * 2, 90, 0.14, 0.25); t += 0.1; k += 1
hit(WT(0, 'right'), 1.1); n(WT(0, 'arm'), TREM, 64, 100, 0.6, 0.25)
# cue 1: mowing in the sun: bouncy pizzicato and glockenspiel in G
a1, b1 = B[1]['start'] - 0.05, B[2]['start'] - 0.05
beat = 60 / 132; t = a1; i = 0
while t < b1:
    ch = [Gq, Cq, D, Gq][(i // 4) % 4]; n(t, PIZZ, ch[i % 3] + 12, 95, 0.2, 0.35 * env(t, a1, b1, 0.1)); n(t, CELLO, ch[0] - 12, 90, 0.3, 0.3) if i % 2 == 0 else None
    if i % 2 == 0: n(t, GLOCK, ch[(i // 2) % 3] + 24, 80, 0.2, 0.15)
    t += beat / 2; i += 1
hit(WT(1, 'landed'), 0.8)
# cue 2: the snake and the hawk: driving E-minor ostinato with drums, hits on the strike and the dive
a2, b2 = B[2]['start'] - 0.05, WT(4, 'ripped')
ost(a2, b2, 160, [Em, Cq2, Am2, B7], 1.0); kit(a2, b2, 160, 0.9)
for w, bi in [('squeezed', 2), ('glasses', 2), ('dived', 3), ('back', 3), ('swooped', 4), ('claws', 4), ('until', 4)]:
    hit(WT(bi, w), 0.75)
tune(WT(3, 'Then'), [64, 0, 67, 0, 71, 0, 72, 71, 69, 0, 67, 0, 66, 67, 69, 71], 60 / 160, TPT, 0.7)
# cue 3: ripped away: triumphant lift into G major
hit(WT(4, 'ripped'), 1.2); a3, b3 = WT(4, 'ripped'), B[5]['start'] - 0.05
pad_(a3, b3 + 0.3, [Gq, D], CHOIR, 1.2, 0.6)
# cue 4: the hospital and the CTA: light, relieved groove to the end
a4 = B[5]['start'] - 0.05; end = T_END - 1.2
beat = 60 / 132; t = a4; i = 0
while t < end:
    ch = [Gq, Em, Cq, D][(i // 8) % 4]; e = env(t, a4, end, 0.2); n(t, PIZZ, ch[i % 3] + 12, 90, 0.2, 0.32 * e)
    if i % 4 == 0: n(t, STR, ch[0], 80, beat * 2, 0.25 * e)
    if i % 2 == 0: n(t, TIMP, 36, 80, 0.1, 0.25 * e)
    t += beat / 2; i += 1
for key in [43, 50, 55, 59, 62, 67]: n(end, STR, key, 100, 1.6, 0.3)
n(end, TIMP, 38, 110, 0.8, 0.7)

mix = reverb(out, SR, 1.4, 0.18)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
