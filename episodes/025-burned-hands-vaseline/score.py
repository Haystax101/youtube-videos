"""Original suspense score for the Vaseline Short (GeneralUser GS samples via pipeline/sf2.py). Music arm: suspense.
One small orchestra throughout, D minor: a ticking pizzicato ostinato and a tremolo swell into the hook with hits on
"fire" and "crowds"; a sly 1850s cue (banjo, pizzicato, bassoon and a clarinet tune) for the oil field; ticking
celesta and harp drips in the lab; a small fanfare on "Vaseline" then a comic deflating stop on "But no shop";
a tremolo build into dramatic hits on "acid" and "flame" and a stab on "He's mad"; a bright rising D-major cue for
the 1,400 jars; a held, unresolved chord for the question; a driving low-string and timpani pulse for "You see,";
a light pizzicato for the avocado; and the tune resolving into a sting exactly on the last word, "day".
Tonal only (no synthesised noise). Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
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
STR, TREM, PIZZ, CELLO, CBASS, HARP, TIMP, CHOIR, HIT, TPT, TBN, TUBA, HORN, BRASS, CLAR, BSN, CELESTA, GLOCK, FIDDLE, BANJO, SNARE = \
    48, 44, 45, 42, 43, 46, 47, 52, 55, 56, 57, 58, 60, 61, 71, 70, 8, 9, 40, 105, 116
def n(t, prog, key, vel, dur, gain=1.0):
    if t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur) * gain
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
Dm = [50, 53, 57]; Bb = [46, 50, 53]; Gm = [43, 46, 50]; A = [45, 49, 52]; C = [48, 52, 55]; F_ = [41, 45, 48]
D = [50, 54, 57]; G = [43, 47, 50]; Em = [52, 55, 59]; Bm = [47, 50, 54]
def hit(t, g=1.0):
    n(t, TIMP, 38, 125, 0.9, 0.9 * g); n(t, HIT, 50, 115, 0.6, 0.4 * g)
    for k in [38, 45, 50]: n(t, TBN, k, 115, 0.6, 0.33 * g)
def stab(t, ch, g=1.0):
    for k in ch: n(t, TBN, k - 12, 112, 0.4, 0.28 * g); n(t, HORN, k, 108, 0.4, 0.24 * g); n(t, STR, k + 12, 108, 0.3, 0.2 * g)
def tune(a, notes, step, prog_n=CLAR, g=1.0, vel=100, hold=1.4, b=None):
    for i, k in enumerate(notes):
        t = a + i * step
        if b is not None and t > b - 0.1: break
        if k: n(t, prog_n, k, vel, step * hold, 0.36 * g)
def tick(a, b, step, keys, prog_n=PIZZ, g=1.0, vel=88, accent=4):   # the ticking clock-like ostinato
    t = a; i = 0
    while t < b - 0.03:
        n(t, prog_n, keys[i % len(keys)], vel + (18 if i % accent == 0 else 0), step * 0.8, 0.3 * g * env(t, a, b, 0.1)); t += step; i += 1
def pulse(a, b, bpm, prog, g=1.0):   # driving low strings in 8ths with timpani on the beat
    s = 60 / bpm / 2; t = a; i = 0
    while t < b - 0.03:
        e = env(t, a, b, 0.08); ch = prog[(i // 8) % len(prog)]
        n(t, CELLO, ch[0] - 12, 100 if i % 2 == 0 else 78, s * 0.9, 0.42 * e * g); n(t, CBASS, ch[0] - 24, 95, s * 0.9, 0.3 * e * g)
        n(t, STR, ch[(i // 2) % 3] + 12, 92 if i % 4 == 0 else 70, s * 0.8, 0.22 * e * g)
        if i % 4 == 0: n(t, TIMP, ch[0] - 12, 108, 0.3, 0.42 * e * g)
        t += s; i += 1
def swell(a, b, keys, prog_n=TREM, g=1.0):   # a crescendo built from short overlapping notes
    t = a
    while t < b - 0.05:
        k = (t - a) / max(0.1, b - a)
        for key in keys: n(t, prog_n, key, 55 + int(65 * k), 0.32, (0.08 + 0.22 * k) * g)
        t += 0.25
def timp_roll(a, b, key=38, g=1.0):
    t = a
    while t < b: n(t, TIMP, key, 60 + int(60 * (t - a) / max(0.1, b - a)), 0.1, 0.3 * g); t += 0.07

# ---- hook (0-5.1): ticking pizz, a tremolo swell into a hit on "fire"; low pulses; a swell and stab on "crowds"
tf, tc = WT(0, 'fire'), WT(0, 'crowds')
tick(0.05, tf, 0.18, [62, 74, 62, 72], g=1.0); swell(0.05, tf, [50, 57], TREM, 1.0); timp_roll(tf - 0.6, tf, 38, 0.9)
hit(tf, 1.1); stab(tf, Dm, 0.9); n(tf, CHOIR, 62, 100, 1.4, 0.18)
for j, t in enumerate(np.arange(tf + 0.45, tc, 0.45)): n(t, TIMP, [38, 38, 45, 38][j % 4], 100, 0.3, 0.4); n(t, CBASS, 26, 95, 0.4, 0.3)
tick(WT(0, 'sell'), tc, 0.18, [74, 69, 72, 69], g=0.8)
n(WT(0, 'jelly'), CELESTA, 86, 95, 0.6, 0.25); n(WT(0, 'jelly') + 0.1, CELESTA, 81, 90, 0.6, 0.22)
swell(WT(0, 'One'), tc, [50, 56, 59], TREM, 0.9); timp_roll(tc - 0.5, tc, 38, 0.9); hit(tc, 1.0); stab(tc, A, 0.9)
# ---- the oil field, 1859 (beats 1-3): a sly banjo-and-bassoon walk in D minor, a clarinet tune over it
a1, b1 = B[1]['start'] - 0.1, B[4]['start'] - 0.05
bpm1 = 112; e1 = 60 / bpm1 / 2; t = a1; i = 0; prog1 = [Dm, Dm, Gm, A, Dm, Bb, A, A]
cut = WT(3, 'cut')
while t < b1 - 0.03:
    e = env(t, a1, b1, 0.15); ch = prog1[(i // 8) % len(prog1)]; calm = 0.55 if cut - 0.1 <= t < WT(3, 'rub') else 1.0
    if i % 2 == 0: n(t, BSN, ch[0] - 12 + (7 if i % 4 == 2 else 0), 95, e1 * 1.6, 0.34 * e * calm)
    n(t, BANJO, ch[[0, 2, 1, 2][i % 4]] + 12, 90 if i % 2 == 0 else 72, e1 * 0.9, 0.18 * e * calm)
    if i % 2 == 1: n(t, PIZZ, ch[2] + 12, 85, e1, 0.2 * e * calm)
    t += e1; i += 1
sly = [62, 0, 65, 64, 62, 0, 57, 0, 58, 0, 57, 55, 57, 0, 0, 0, 62, 0, 65, 67, 69, 0, 65, 0, 64, 0, 61, 0, 62, 0, 0, 0]
tune(WT(1, 'chemist'), sly, e1, CLAR, 0.9, 98, 1.5, b=B[2]['start'])
n(WT(1, 'Pennsylvania'), FIDDLE, 74, 100, 0.5, 0.2); n(WT(1, 'Pennsylvania') + 0.18, FIDDLE, 78, 100, 0.5, 0.2); n(WT(1, 'Pennsylvania') + 0.36, FIDDLE, 81, 100, 0.8, 0.22)
tune(B[2]['start'] + 0.05, [69, 0, 67, 65, 64, 0, 65, 0, 62, 0, 0, 0, 69, 0, 72, 70, 69, 0, 67, 0, 65, 0, 64, 0], e1, FIDDLE, 0.55, 92, 1.3, b=B[3]['start'])
for j in range(3): n(WT(2, 'gunk') + j * 0.09, BSN, 45 - j * 2, 100, 0.2, 0.3)   # a sticky low "glop"
n(WT(2, 'wax'), CELESTA, 81, 90, 0.5, 0.2)
# the cut: everything thins, a tremolo sting, then a soft "ahh" when the gunk goes on
n(cut, TREM, 61, 110, 0.9, 0.3); n(cut, TREM, 62, 110, 0.9, 0.28); n(cut, TIMP, 37, 110, 0.4, 0.5)
n(WT(3, 'burn'), TREM, 64, 100, 0.6, 0.2)
for j, k in enumerate([74, 77, 81]): n(WT(3, 'rub') + j * 0.12, HARP, k, 95, 0.6, 0.3)
n(WT(3, 'wound'), CELESTA, 86, 95, 0.8, 0.24)
# ---- the Brooklyn lab (beat 4): ticking pizz, celesta and harp drips, a sparkle on "clear jelly"
a4, b4 = B[4]['start'] - 0.05, B[5]['start'] - 0.05
tick(a4, b4, 0.2, [62, 69, 65, 69], PIZZ, 1.4)
t = a4; i = 0
while t < b4 - 0.1: n(t, CELLO, [38, 38, 34, 33][(i // 2) % 4], 90, 0.75, 0.45 * env(t, a4, b4, 0.15)); t += 0.8; i += 1
for j, t in enumerate(np.arange(a4 + 0.3, WT(4, 'clear'), 0.6)): n(t, CELESTA, [81, 77, 74, 79, 76][j % 5], 85, 0.4, 0.3); n(t + 0.3, HARP, [86, 84][j % 2], 80, 0.3, 0.22)
for j in range(7): n(WT(4, 'clear') + j * 0.055, GLOCK, 81 + [0, 2, 4, 5, 7, 9, 12][j], 100, 0.35, 0.2)
n(WT(4, 'jelly'), STR, 74, 95, 0.6, 0.2); n(WT(4, 'jelly'), STR, 81, 95, 0.6, 0.15)
# ---- "He calls it Vaseline." a small fanfare; "But no shop wants..." a comic deflating stop
a5 = B[5]['start'] - 0.05; tv, tb = WT(5, 'Vaseline'), WT(5, 'But')
tick(a5, tb, 0.2, [62, 69, 65, 69], PIZZ, 1.3)
for j, k in enumerate([62, 66, 69, 74]): n(tv + j * 0.08, TPT, k, 105, 0.5 if j == 3 else 0.12, 0.28)
for k in D: n(tv + 0.24, STR, k + 12, 100, 0.5, 0.18)
n(tb, PIZZ, 50, 110, 0.2, 0.4); n(tb, TIMP, 38, 105, 0.3, 0.4)   # the stop
for j, (k, w) in enumerate([(52, 'no'), (51, 'shop'), (50, 'wants')]): n(WT(5, w), BSN, k - 12, 100, 0.28, 0.42); n(WT(5, w), TUBA, k - 12, 95, 0.28, 0.25)
n(WT(5, 'jelly'), TBN, 37, 100, 0.9, 0.34); n(WT(5, 'jelly'), BSN, 37, 95, 0.9, 0.3)   # the wah-wah-wahhh lands low
tick(WT(5, 'made'), B[6]['start'] - 0.05, 0.36, [50, 57], PIZZ, 0.9, 80)
# ---- the stage demo (beat 6): a tremolo build, hits on "acid" and "flame", relief on "spreads", a stab on "He's mad"
a6 = B[6]['start'] - 0.05; ta, tfl, tsp, tm = WT(6, 'acid'), WT(6, 'flame'), WT(6, 'spreads'), WT(6, "He's")
tick(a6, ta, 0.15, [62, 74, 63, 74], PIZZ, 1.0); swell(a6, ta, [50, 56, 62], TREM, 1.0); timp_roll(ta - 0.8, ta, 38, 1.0)
hit(ta, 1.2); stab(ta, [49, 52, 55, 58], 1.0); n(ta, CHOIR, 61, 110, 0.7, 0.2)
hit(tfl, 1.3); stab(tfl, Dm, 1.1); n(tfl, CHOIR, 62, 110, 1.0, 0.24); n(tfl, CHOIR, 69, 110, 1.0, 0.18)
for j in range(6): n(tfl + 0.05 + j * 0.04, STR, 62 + j * 3, 105, 0.2, 0.15)   # a rising string flare with the flame
for j, k in enumerate([62, 65, 69, 74, 77]): n(tsp + j * 0.1, HARP, k + 12, 95, 0.7, 0.28)
for k in F_: n(tsp + 0.1, STR, k + 12, 85, 1.2, 0.16)
stab(tm, [49, 52, 55, 58], 0.8); n(WT(6, 'mad'), TIMP, 33, 115, 0.6, 0.6); n(WT(6, 'mad'), BSN, 37, 100, 0.5, 0.3)
# ---- 1874 (beat 7): bright, rising D major; a stab on "day"
a7, b7 = B[7]['start'] - 0.05, B[8]['start'] - 0.05
pulse(a7, b7, 132, [D, G, A, D], 0.75)
tick(a7, b7, 60 / 132 / 2, [74, 78, 81, 78], PIZZ, 0.6)
tune(a7 + 0.1, [62, 66, 69, 74, 0, 74, 76, 78, 0, 78, 81, 0, 86], 60 / 132 / 2 * 0.95, TPT, 0.75, 105, 1.3, b=b7)
t = WT(7, 'fourteen'); k = 0
while t < WT(7, 'day'): n(t, GLOCK, 86 + [0, 2, 4, 7][k % 4] + (k // 4) * 2, 95, 0.2, 0.14); t += 0.11; k += 1
stab(WT(7, 'day'), D, 0.9); n(WT(7, 'day'), TIMP, 38, 115, 0.5, 0.6)
# ---- the question (beat 8): a held, unresolved chord (Bb with an added E, over A), a celesta question on "heal"
a8, b8 = B[8]['start'], B[9]['start'] - 0.08
for key, g in [(33, 0.32), (46, 0.2), (52, 0.2), (58, 0.18), (64, 0.16)]: n(a8, TREM if key > 40 else CBASS, key, 85, b8 - a8, g)
for key in [58, 62, 64]: n(a8, CHOIR, key + 12, 75, b8 - a8, 0.09)
n(WT(8, 'heal'), CELESTA, 81, 95, 0.6, 0.25); n(WT(8, 'heal') + 0.18, CELESTA, 76, 95, 0.8, 0.25)
# ---- "You see," (beat 9): a driving pulse, ticking pizz above, accents on the mechanism
a9, b9 = B[9]['start'] - 0.05, B[10]['start'] - 0.05
stab(WT(9, 'see'), Dm, 0.6)
pulse(WT(9, 'see') + 0.25, b9, 120, [Dm, Dm, Bb, A, Dm, Gm, A, A], 0.85)
tick(WT(9, 'see') + 0.25, b9, 0.125 * 2, [74, 69, 72, 69], PIZZ, 0.55)
for j in range(4): n(WT(9, 'crawl') + j * 0.12, CELESTA, 79 + j * 2, 90, 0.3, 0.2)
n(WT(9, 'dries'), TREM, 63, 100, 0.6, 0.18); n(WT(9, 'scab'), TIMP, 36, 115, 0.4, 0.5); n(WT(9, 'scab'), TBN, 36, 105, 0.4, 0.3)
n(WT(9, 'dig'), BSN, 43, 95, 0.25, 0.3); n(WT(9, 'under'), BSN, 41, 95, 0.4, 0.3)
for j, k in enumerate([74, 78, 81]): n(WT(9, 'jelly') + j * 0.07, GLOCK, k + 12, 100, 0.4, 0.2)
n(WT(9, "doesn't"), PIZZ, 50, 105, 0.3, 0.35)
stab(WT(9, 'stops'), D, 0.6)
t = WT(9, 'closes'); k = 0
while t < b9 - 0.05: n(t, STR, 74 + k * 2, 100, 0.18, 0.18); t += 0.09; k += 1
# ---- the avocado (beat 10): a light pizzicato in D major and a celesta, settling on "drying out"
a10, b10 = B[10]['start'] - 0.05, B[11]['start'] - 0.05
t = a10; i = 0
while t < b10 - 0.03:
    ch = [D, Bm, G, A][(i // 4) % 4]; e = env(t, a10, b10, 0.12)
    n(t, PIZZ, ch[i % 3] + 12, 90, 0.2, 0.46 * e)
    if i % 2 == 0: n(t, CELLO, ch[0] - 12, 85, 0.5, 0.4 * e)
    t += 0.25; i += 1
n(WT(10, 'avocado'), CELESTA, 86, 95, 0.6, 0.22); n(WT(10, 'fresher'), CELESTA, 81, 95, 0.5, 0.2); n(WT(10, 'drying'), HARP, 74, 95, 0.6, 0.25)
# ---- payoff (beat 11): the sly tune turned warm in D major over a growing pulse, resolving in a sting on "day"
a11 = B[11]['start'] - 0.05; tday = WT(11, 'day')
pulse(a11, tday - 0.02, 112, [D, G, D, A], 0.7)
tune(a11 + 0.1, [62, 0, 66, 64, 62, 0, 57, 0, 59, 0, 57, 55, 57, 0, 0, 0, 62, 0, 66, 67, 69, 0, 71, 0, 73, 0], 60 / 112 / 2, CLAR, 0.85, 100, 1.4, b=tday)
swell(WT(11, 'every') - 0.2, tday, [57, 61, 64], TREM, 0.8); timp_roll(tday - 0.45, tday, 38, 0.8)
hit(tday, 1.1)
for key in [38, 50, 57, 62, 66, 69, 74]: n(tday, STR, key, 110, 1.6, 0.26)
for key in [50, 57, 62, 66]: n(tday, BRASS, key, 112, 1.2, 0.22)
n(tday, GLOCK, 86, 110, 1.2, 0.25); n(tday, CHOIR, 74, 105, 1.4, 0.15)

mix = reverb(out, SR, 1.5, 0.2)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
