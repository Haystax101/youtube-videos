"""Original suspense score for the pig-on-trial Short (GeneralUser GS samples via pipeline/sf2.py). Music arm: suspense.
Medieval flavour in D minor/Dorian: a timpani-and-tremolo cold open with a hit on 'murder' and a comic plonk on 'lost',
a harpsichord-and-lute town dance with a recorder tune and pig pizzicato, low-string dread for the crime, a jail march,
a choir pad for the court, a huge hit on 'GUILTY', a bell-tolling procession, a quiet church for the mural, a held
question, a driving build under 'You see', a bright brass sting for the football analogy, and a resolved D major ending
that lands on the last word 'gloves'.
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
T_GLOVES = WT(11, 'gloves')
T_END = tl['duration'] + 0.05          # the music stops with the video (tail 0.3 s after 'gloves')
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR))
STR, SLOW, TREM, PIZZ, CELLO, CBASS, TIMP, CHOIR, HIT, HORN, BRASS, TBN, TPT = 48, 49, 44, 45, 42, 43, 47, 52, 55, 60, 61, 57, 56
OBOE, BSN, RECORDER, HARPSI, LUTE, BELLS, GLOCK, CELESTA, TAIKO, WOOD = 68, 70, 74, 6, 24, 14, 9, 8, 116, 115
def n(t, prog, key, vel, dur, gain=1.0):
    if t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur) * gain
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
Dm = [50, 53, 57]; C = [48, 52, 55]; Bb = [46, 50, 53]; A = [45, 49, 52]; Gm = [43, 46, 50]; F_ = [41, 45, 48]; D = [50, 54, 57]; G = [43, 47, 50]
Am = [45, 48, 52]
def ost(a, b, bpm, prog, g=1.0, oct=0):   # low string ostinato, cello on the downbeats
    beat = 60 / bpm / 2; t = a; i = 0
    while t < b:
        e = env(t, a, b, 0.1); ch = prog[(i // 8) % len(prog)]
        n(t, STR, ch[[0, 2, 1, 2][i % 4]] + oct, 95 if i % 4 == 0 else 72, beat * 0.9, 0.3 * e * g)
        if i % 4 == 0: n(t, CELLO, ch[0] - 12, 100, beat * 3.6, 0.42 * e * g)
        t += beat; i += 1
def pad_(a, b, prog, prog_n=CHOIR, g=1.0, bar=2.0, oct=12):
    t = a; i = 0
    while t < b - 0.2:
        ch = prog[i % len(prog)]; d = min(bar, b - t)
        for k in ch: n(t, prog_n, k + oct, 80, d, 0.2 * g)
        t += bar; i += 1
def hit(t, g=1.0):
    n(t, TIMP, 38, 125, 0.9, 0.9 * g); n(t, HIT, 50, 115, 0.6, 0.4 * g)
    for k in [38, 45, 50]: n(t, TBN, k, 115, 0.6, 0.33 * g)
def stab(t, g=1.0, ch=(50, 57, 62)):
    for k in ch: n(t, BRASS, k, 115, 0.25, 0.28 * g)
    n(t, TIMP, 38, 120, 0.4, 0.55 * g)
def tune(a, notes, step, prog_n=OBOE, g=1.0, vel=100, b=None):
    for i, k in enumerate(notes):
        t = a + i * step
        if b is not None and t > b - 0.1: break
        if k: n(t, prog_n, k, vel, step * 1.5, 0.36 * g)
def plucks(a, b, bpm, prog, prog_n=HARPSI, g=1.0, oct=12):   # harpsichord/lute broken chords
    step = 60 / bpm / 2; t = a; i = 0
    while t < b:
        ch = prog[(i // 8) % len(prog)]; e = env(t, a, b, 0.1)
        n(t, prog_n, ch[[0, 1, 2, 1][i % 4]] + oct, 90 if i % 4 == 0 else 70, step * 1.4, 0.22 * e * g)
        t += step; i += 1
def drum(a, b, bpm, g=1.0, pattern=(1, 0, 1, 1)):   # tabor-like hand drum
    step = 60 / bpm / 2; t = a; i = 0
    while t < b:
        e = env(t, a, b, 0.05)
        if pattern[i % len(pattern)]: n(t, TAIKO, 38 if i % 4 == 0 else 41, 100 if i % 4 == 0 else 70, 0.12, 0.28 * e * g)
        t += step; i += 1
def oink(t, g=1.0):   # comic pizzicato for the pig: a quick low-high grunt
    n(t, PIZZ, 55, 110, 0.15, 0.4 * g); n(t + 0.09, PIZZ, 62, 100, 0.15, 0.35 * g); n(t, BSN, 43, 100, 0.25, 0.25 * g)
def bell(t, g=1.0, key=62): n(t, BELLS, key, 105, 2.0, 0.3 * g)
B_ = lambda i: B[i]['start']

# cue 0: hook: tremolo and timpani roll rising, a hit on 'murder', a deflating comic plonk on 'lost'
a0, T0 = 0.0, WT(0, 'murder')
n(a0, TREM, 38, 90, T0 - a0, 0.3); n(a0, TREM, 50, 90, T0 - a0, 0.22)
t = a0; k = 0
while t < T0 - 0.05: n(t, TIMP, 38, 50 + min(70, k * 4), 0.15, 0.35); t += 0.11; k += 1
hit(T0, 1.2); n(T0, CHOIR, 62, 110, 1.0, 0.25); n(T0, CHOIR, 65, 110, 1.0, 0.2)
TL = WT(0, 'lost'); n(TL, BSN, 50, 105, 0.3, 0.4); n(TL + 0.22, BSN, 45, 100, 0.5, 0.4); oink(TL + 0.05, 0.6)
# cue 1: the town: harpsichord + lute dance, tabor, recorder tune, pig pizzicato on 'pigs'
a1, b1 = B_(1) - 0.05, B_(2) - 0.05
plucks(a1, b1, 132, [Dm, C, Dm, Am], HARPSI, 1.0); plucks(a1, b1, 132, [Dm, C, Dm, Am], LUTE, 0.7, 0)
drum(a1, b1, 132, 0.8); n(a1, CELLO, 38, 90, b1 - a1, 0.25)
tune(a1 + 0.15, [69, 72, 74, 72, 69, 67, 69, 0, 69, 72, 74, 76, 74, 72, 69, 0, 67, 65, 64, 62], 60 / 132 / 2 * 1.0, RECORDER, 0.75, b=b1)
oink(WT(1, 'pigs'), 1.0); oink(WT(1, 'dogs'), 0.8)
# cue 2: the crime: the dance stops, low dread, a hit on 'attacks', a falling line on 'survive'
a2, b2 = B_(2) - 0.05, B_(3) - 0.05; T2 = WT(2, 'attacks')
n(a2, TREM, 38, 80, b2 - a2, 0.25); n(a2, CBASS, 26, 90, b2 - a2, 0.3)
t = a2 + 0.2; i = 0
while t < T2 - 0.1: n(t, PIZZ, [50, 51][i % 2], 80, 0.2, 0.25); t += 0.32; i += 1
hit(T2, 1.0); n(T2, TREM, 63, 100, b2 - T2, 0.18)
for j, k in enumerate([62, 61, 58, 57]): n(WT(2, 'survive') - 0.3 + j * 0.25, SLOW, k, 90, 0.6, 0.28)
# cue 3: the arrest: a jail march in low strings and timpani, an oboe, stabs on 'arrest' and 'jail'
a3, b3 = B_(3) - 0.05, B_(4) - 0.05
ost(a3, b3, 120, [Dm, Dm, Bb, A], 1.0); step = 60 / 120; t = a3; i = 0
while t < b3: n(t, TIMP, 38 if i % 2 == 0 else 45, 95, 0.25, 0.3 * env(t, a3, b3, 0.1)); t += step; i += 1
tune(a3 + 0.3, [62, 0, 65, 64, 62, 0, 61, 0, 62], step, OBOE, 0.7, b=b3)
stab(WT(3, 'arrest'), 0.7); stab(WT(3, 'jail'), 0.9, (45, 52, 57))
# cue 4: the court: choir pad and harpsichord, a tense held tremolo under the judge, a comic plonk on 'doesn't'
a4, b4 = B_(4) - 0.05, B_(5) - 0.05; TJ = WT(4, 'Anything'); TD = WT(4, "doesn't")
pad_(a4, b4 - 0.15, [Dm, Gm, A], CHOIR, 0.9, 1.6); plucks(a4, TJ - 0.1, 108, [Dm, Gm], HARPSI, 0.7)
n(TJ - 0.05, TREM, 57, 85, TD - TJ, 0.2); n(TJ - 0.05, TREM, 63, 85, TD - TJ, 0.14)
oink(TD + 0.1, 0.8); n(TD + 0.1, WOOD, 72, 90, 0.2, 0.25)
# cue 5: GUILTY: the biggest hit, choir, dark low strings, a second hit on 'hanged'
a5, b5 = B_(5) - 0.05, B_(6) - 0.05; TG = WT(5, 'Guilty')
hit(TG, 1.6); stab(TG, 1.0, (38, 50, 57, 62))
for k in [62, 65, 69]: n(TG, CHOIR, k, 115, 1.6, 0.3)
ost(TG + 0.6, b5, 112, [Dm, Bb, Gm, A], 0.85); n(TG + 0.6, CBASS, 26, 100, b5 - TG - 0.6, 0.3)
hit(WT(5, 'hanged'), 1.0)
# cue 6: execution day: a procession: timpani march, tolling bell, crumhorn-ish oboe+bassoon tune, crowd choir
a6, b6 = B_(6) - 0.05, B_(7) - 0.05
ost(a6, b6, 104, [Dm, C, Bb, A], 0.8); step = 60 / 104; t = a6; i = 0
while t < b6: n(t, TIMP, 38, 105 if i % 4 == 0 else 80, 0.3, 0.32 * env(t, a6, b6, 0.1)); t += step; i += 1
t = a6 + 0.1
while t < b6 - 0.3: bell(t, 0.8, 50); t += step * 2
tm = [62, 64, 65, 67, 69, 0, 67, 65, 64, 65, 62, 0]
tune(a6 + step, tm, step / 2 * 1.0, OBOE, 0.7, b=b6); tune(a6 + step, [k - 12 if k else 0 for k in tm], step / 2, BSN, 0.5, b=b6)
pad_(WT(6, 'whole'), b6, [Dm, A], CHOIR, 0.6, 1.4)
# cue 7: the mural: a quiet church: choir, soft harpsichord, recorder; a soft bell
a7, b7 = B_(7) - 0.05, B_(8) - 0.05
pad_(a7, b7, [F_, C, Dm], CHOIR, 0.85, 1.6); plucks(a7, b7, 96, [F_, C, Dm], HARPSI, 0.55)
tune(a7 + 0.4, [72, 0, 74, 72, 69, 0, 67, 69], 0.42, RECORDER, 0.55, b=b7); bell(WT(7, 'church'), 0.6, 62)
# cue 8: the mystery question: a held tremolo and a celesta
a8 = B_(8) - 0.02; b8 = B_(9) - 0.05
n(a8, TREM, 62, 90, b8 - a8, 0.24); n(a8, TREM, 69, 90, b8 - a8, 0.18); n(a8 + 0.5, CELESTA, 81, 90, 0.9, 0.25); oink(WT(8, 'pig'), 0.5)
# cue 9: "You see,": a driving build with choir that climbs
a9, b9 = B_(9) - 0.05, B_(10) - 0.05
ost(a9, b9, 132, [Dm, Bb, C, A], 1.0); drum(WT(9, 'death'), b9, 132, 0.8, (1, 0, 1, 0))
pad_(WT(9, 'death'), b9, [Dm, Bb, C, A], CHOIR, 0.7, 1.1)
t = WT(9, 'four'); k = 0
while t < b9 - 0.05: n(t, TREM, 62 + k, 100, 0.2, 0.2); t += 0.2; k += 1
# cue 10: the analogy: bright major sting on 'referee' and 'card', a comic pizz for the dog, brass for the crowd
a10, b10 = B_(10) - 0.05, B_(11) - 0.05
plucks(a10, b10, 140, [D, G, A, D], PIZZ, 1.0, 12); n(a10, CELLO, 38, 90, b10 - a10, 0.25)
stab(WT(10, 'referee'), 0.7, (62, 66, 69)); n(WT(10, 'referee'), GLOCK, 86, 100, 0.4, 0.2)
stab(WT(10, 'card'), 1.0, (62, 66, 69, 74)); n(WT(10, 'card'), GLOCK, 90, 110, 0.5, 0.25)
oink(WT(10, 'dog'), 0.7); n(WT(10, 'nothing'), BSN, 45, 100, 0.4, 0.35)
tune(WT(10, 'crowd'), [69, 74, 78, 81], 0.12, TPT, 0.9); n(WT(10, 'count'), BRASS, 74, 110, 0.6, 0.25)
# cue 11: payoff: the town dance resolved in D major, landing on 'gloves'
a11 = B_(11) - 0.05
plucks(a11, T_GLOVES - 0.05, 132, [Dm, C, Bb, A], HARPSI, 0.9); drum(a11, T_GLOVES - 0.05, 132, 0.7)
ost(a11, T_GLOVES - 0.05, 132, [Dm, C, Bb, A], 0.7)
tune(a11 + 0.2, [69, 72, 74, 72, 69, 67, 69, 0, 69, 67, 65, 64, 62, 64, 65, 67, 69, 0], 60 / 132, RECORDER, 0.7, b=T_GLOVES)
for key in [38, 50, 57, 62, 66, 69, 74]: n(T_GLOVES, STR, key, 105, 0.8, 0.3)
n(T_GLOVES, HARPSI, 74, 110, 0.6, 0.3); n(T_GLOVES, TIMP, 38, 115, 0.6, 0.6); n(T_GLOVES, GLOCK, 90, 100, 0.5, 0.18)

mix = reverb(out, SR, 1.6, 0.2)[: int(T_END * SR)]
k = int(0.25 * SR); mix[-k:] *= np.linspace(1, 0, k)   # stop with the video, no ring-out past it
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
