"""Original epic score for the beaver-drop Short (GeneralUser GS samples via pipeline/sf2.py). Music arm: epic.
A rising tremolo hook, an adventurous minor ostinato for the town and the pack trail, a heroic horn march for the
test drops, the full orchestra and choir for the mass drop, and a warm resolve for the families.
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
# hook: tremolo strings rising into a brass hit on "box", another on "did"
t = 0.05; k = 0
while t < WT(0, 'box'):
    n(t, TREM, 62 + (k // 3), 80 + k * 2, 0.3, 0.2); n(t, TIMP, 38, 70 + k * 3, 0.15, 0.25); t += 0.16; k += 1
hit(WT(0, 'box')); n(WT(0, 'This'), TREM, 74, 90, 1.0, 0.2); hit(WT(0, 'did'), 1.1)
# cue 1: the town and the pack trail: adventurous minor ostinato
a1, b1 = B[1]['start'] - 0.05, B[3]['start'] - 0.05
ost(a1, b1, 140, [Dm, Bb_, Fq, Cq]); hit(WT(2, 'failed'), 0.9)
for i in range(4): n(WT(2, 'overheated') + i * 0.14, PIZZ, 74 - i * 3, 100, 0.2, 0.3)
# cue 2: the test drops: heroic horn march in D
a2, b2 = B[3]['start'] - 0.05, B[5]['start'] - 0.05
ost(a2, b2, 150, [D, Gq, A, D], 0.9)
beat = 60 / 150; t = a2; i = 0
while t < b2: n(t, SNARE, 38, 90 if i % 4 == 0 else 60, 0.1, 0.3); t += beat / 2; i += 1
tune(a2 + 0.2, [62, 66, 69, 0, 74, 0, 73, 71, 69, 0, 66, 0, 69, 71, 73, 74], beat)
tune(WT(4, 'They'), [74, 73, 71, 69, 71, 73, 74, 0, 78, 0, 76, 74, 73, 71, 69, 0], beat, TPT, 0.8)
hit(WT(3, 'Geronimo', 2), 1.0)
for i in range(3): n(WT(4, 'again') + i * 0.18, GLOCK, 86 + i * 2, 100, 0.2, 0.3)
# cue 3: the mass drop: full orchestra and choir
a3, b3 = B[5]['start'] - 0.05, B[6]['start'] - 0.05
hit(a3 + 0.05, 1.1); ost(a3, b3, 150, [D, Bm, Gq, A], 1.1); pad_(a3, b3, [D, Bm, Gq, A], CHOIR, 1.2, 60 / 150 * 4)
tune(a3 + 0.3, [74, 0, 78, 0, 81, 0, 79, 78, 76, 0, 74, 0, 76, 78, 79, 81, 83, 0, 81], 60 / 150, HORN, 1.0)
hit(WT(5, 'safely'), 1.0)
# cue 4: families: warm strings and horn to the end
a4 = B[6]['start'] - 0.05; end = T_END - 1.2
pad_(a4, end, [D, Gq, Bm, A, D], SLOW, 1.4, 1.4); tune(a4 + 0.2, [69, 0, 74, 0, 73, 71, 69, 0, 66, 0, 69, 71, 74], 0.35, HORN, 0.8)
for key in [50, 57, 62, 66, 69, 74]: n(end, STR, key, 100, 1.6, 0.3)
n(end, TIMP, 38, 110, 0.8, 0.7)

mix = reverb(out, SR, 1.6, 0.2)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
