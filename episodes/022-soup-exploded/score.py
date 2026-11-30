"""Original hype score for the exploding-soup Short (GeneralUser GS samples via pipeline/sf2.py). Music arm: hype.
A ticking tremolo hook into a hit on the bang, a snare-drum march for the beach, playful pizzicato for the magic tin,
a bouncy groove for the soup, stabs on every burst, a driving build under the explanation, and a brass finish.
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

Dm = [50, 53, 57]; Gm = [43, 46, 50]
def stab(t, g=1.0):
    for k in [50, 57, 62]: n(t, BRASS, k, 115, 0.25, 0.3 * g)
    n(t, TIMP, 38, 120, 0.4, 0.6 * g)
# hook: ticking tremolo rising into a hit on "blew"
t = 0.05; k = 0
while t < WT(0, 'blew'):
    n(t, TREM, 62 + k // 3, 80 + k, 0.2, 0.18); n(t, PIZZ, 74, 70, 0.08, 0.12); t += 0.15; k += 1
hit(WT(0, 'blew'), 1.2); n(WT(0, 'face'), TREM, 74, 100, 0.8, 0.2)
# cue 1: the beach: snare march and a minor ostinato
a1, b1 = B[1]['start'] - 0.05, B[2]['start'] - 0.05
ost(a1, b1, 150, [Dm, Bb_, Gm, A], 0.9); beat = 60 / 150; t = a1; i = 0
while t < b1: n(t, SNARE, 38, 95 if i % 4 == 0 else 62, 0.1, 0.3 * env(t, a1, b1, 0.1)); t += beat / 2; i += 1
tune(a1 + 0.3, [62, 0, 65, 0, 69, 0, 67, 65, 64, 0, 62, 0], beat, HORN, 0.7)
# cue 2+3: the magic tin and lighting it: playful pizzicato and glockenspiel in D
a2, b2 = B[2]['start'] - 0.05, B[4]['start'] - 0.05
beat = 60 / 140; t = a2; i = 0
while t < b2:
    ch = [D, Gq, A, D][(i // 4) % 4]; e = env(t, a2, b2, 0.1); n(t, PIZZ, ch[i % 3] + 12, 95, 0.2, 0.35 * e)
    if i % 2 == 0: n(t, CELLO, ch[0] - 12, 90, 0.3, 0.3 * e); n(t, GLOCK, ch[(i // 2) % 3] + 24, 80, 0.2, 0.13 * e)
    t += beat / 2; i += 1
for w in ['magic'] if False else []: pass
n(WT(2, 'itself'), CELESTA, 86, 100, 0.6, 0.3); stab(WT(3, 'punch'), 0.5); stab(WT(3, 'light'), 0.5)
for i in range(4): n(WT(3, 'hot') + i * 0.08, GLOCK, 86 + i * 3, 100, 0.3, 0.25)
# cue 4: the soldiers love it: bouncy major groove with drums and a trumpet tune
a4, b4 = B[4]['start'] - 0.05, B[5]['start'] - 0.05
ost(a4, b4, 150, [D, Gq, A, D], 0.9, 12); kit(a4, b4, 150, 0.7)
tune(a4 + 0.2, [69, 71, 73, 74, 0, 74, 73, 71, 69, 0, 66, 69], 60 / 150, TPT, 0.6)
# cue 5: that night: quiet, then the bang, then a comic pause for the two lines
a5 = B[5]['start'] - 0.05; T5 = WT(5, 'off')
pad_(a5, T5, [Dm, Bb_], SLOW, 0.8, 1.2); n(a5, CELESTA, 81, 70, 0.6, 0.2)
hit(T5, 1.3); stab(WT(5, 'sprays'), 0.6)
n(WT(5, 'Nope'), TBN, 38, 100, 0.5, 0.35); n(WT(5, 'Tomato'), TBN, 33, 100, 0.8, 0.4)
# cue 6: it keeps happening: stabs on every burst over a bouncy groove
a6, b6 = B[6]['start'] - 0.05, B[7]['start'] - 0.05
ost(a6, b6, 150, [D, Bm, Gq, A], 0.8); kit(a6, b6, 150, 0.6)
stab(WT(6, 'happening') + 0.15); stab(WT(6, 'France') + 0.1); hit(WT(6, 'self'), 0.8)
# cue 7: the mystery: a held tremolo question
n(B[7]['start'], TREM, 62, 90, 1.6, 0.25); n(B[7]['start'], TREM, 69, 90, 1.6, 0.2); n(B[7]['start'] + 0.6, CELESTA, 81, 90, 0.8, 0.25)
# cue 8: "You see,": a driving build that climbs to the burst
a8, b8 = B[8]['start'] - 0.05, WT(8, 'bursts')
ost(a8, b8, 156, [Dm, Dm, Bb_, A], 1.0); kit(WT(8, 'Forget'), b8, 156, 0.8)
t = WT(8, 'pressure'); k = 0
while t < b8: n(t, TREM, 62 + k, 100, 0.2, 0.22); t += 0.2; k += 1
hit(b8, 1.4)
# cue 9: the egg: ticking pizzicato, one note higher on every "fine", a hit on "isn't"
a9 = B[9]['start'] - 0.05; T9 = WT(9, "isn't")
t = a9; i = 0
while t < T9: n(t, PIZZ, 74, 85, 0.08, 0.25); t += 60 / 140; i += 1
for j in range(3): n(WT(9, 'fine', j + 1), CELESTA, 79 + j * 4, 100, 0.4, 0.3)
hit(T9, 1.0)
# cue 10: payoff: brass finish
a10 = B[10]['start'] - 0.05; end = T_END - 1.0
ost(a10, end, 150, [D, Gq, A, D], 0.9); kit(a10, end, 150, 0.6)
tune(a10 + 0.2, [62, 66, 69, 0, 74, 0, 73, 71, 69, 0, 74, 0, 78], 60 / 150, HORN, 0.8); hit(WT(10, 'lunch'), 1.0)
for key in [50, 57, 62, 66, 69, 74]: n(end, STR, key, 100, 1.2, 0.3)
n(end, TIMP, 38, 110, 0.8, 0.7)

mix = reverb(out, SR, 1.6, 0.2)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
