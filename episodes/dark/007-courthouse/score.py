"""Original suspense score for dark story 007 "The Courthouse" (GeneralUser GS samples via pipeline/sf2.py). Music arm: suspense.
A sly heist theme (pizzicato walking bass, muted clarinet, brushed hi-hat) for the job and the break-in, night celesta and
low strings for the courthouse, a pulsing ostinato for the alarm and the wait, ominous low brass for the sheriff, a hit on
"arrested", a lonely cello in the cell, ticking pizz for the paperwork gap, a building ostinato for the lawsuit, a brass
lift on the settlement, and the heist theme resolving for the lesson.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
import sys, json, os, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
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
STR, TREM, PIZZ, CELLO, CBASS, TIMP, CHOIR, HORN, TBN, TPT, TUBA, CLAR, BSN, CELESTA, VIB, PIANO, FLUTE = 48, 44, 45, 42, 43, 47, 52, 60, 57, 56, 58, 71, 70, 8, 11, 0, 73
def n(t, prog, key, vel, dur, gain=1.0, bank=0):
    if t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur, bank=bank) * gain
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def drum(t, key, vel, g): n(t, 0, key, vel, 0.3, g, bank=128)
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
Dm = [50, 53, 57]; Bb = [46, 50, 53]; C = [48, 52, 55]; A = [45, 49, 52]; Gm = [43, 46, 50]; F_ = [41, 45, 48]; Em7b5 = [52, 55, 58]
def hit(t, g=1.0):
    n(t, TIMP, 38, 125, 0.9, 0.9 * g); drum(t, 36, 120, 0.5 * g)
    for k in [26, 38, 45]: n(t, TBN, k, 112, 0.8, 0.3 * g)
def stab(t, ch, g=1.0):
    for k in ch: n(t, TBN, k - 12, 110, 0.5, 0.26 * g); n(t, HORN, k, 105, 0.5, 0.22 * g); n(t, STR, k + 12, 105, 0.35, 0.18 * g)
def heist(a, b, bpm=112, g=1.0, mel=True):
    """sly walking pizz bass in D minor, brushed hi-hat, muted clarinet melody (original)"""
    q = 60 / bpm; t = a; i = 0
    walk = [38, 41, 43, 44, 45, 44, 43, 41, 38, 41, 43, 46, 45, 43, 41, 40]
    while t < b:
        e = env(t, a, b, 0.2)
        n(t, PIZZ, walk[i % 16], 105, q * 0.8, 0.45 * e * g); n(t, CBASS, walk[i % 16] - 12, 90, q * 0.7, 0.18 * e * g)
        drum(t + q / 2, 42, 70, 0.18 * e * g); drum(t, 42, 50 + (i % 2) * 30, 0.12 * e * g)
        if i % 4 == 3: drum(t + q * 0.75, 42, 60, 0.12 * e * g)
        t += q; i += 1
    if mel:
        mel_ = [(62, 1), (0, .5), (65, .5), (64, 1), (62, .5), (61, .5), (62, 2), (0, 1), (69, .5), (68, .5), (67, 1), (65, .5), (64, .5), (65, 1), (62, 2)]
        t = a + q * 2; k = 0
        while t < b - q:
            key, d = mel_[k % len(mel_)]
            if key: n(t, CLAR, key, 92, q * d * 0.95, 0.3 * env(t, a, b, 0.3) * g)
            t += q * d; k += 1
def pulse(a, b, bpm, keys, g=1.0, prog=STR):
    s = 60 / bpm / 2; t = a; i = 0
    while t < b:
        e = env(t, a, b, 0.1); k = keys[(i // 8) % len(keys)]
        n(t, prog, k, 95 if i % 2 == 0 else 70, s * 0.8, 0.26 * e * g)
        if i % 4 == 0: n(t, CBASS, k - 12, 100, s * 3, 0.3 * e * g)
        if i % 8 == 0: n(t, TIMP, k - 12 if k - 12 > 35 else k, 90, 0.3, 0.25 * e * g)
        t += s; i += 1
def pad(a, b, ch, prog=STR, g=1.0, oct=0):
    for k in ch: n(a, prog, k + oct, 80, max(0.3, b - a), 0.16 * g)
S_ = lambda i: B[i]['start']
# ---- 0 hook: a low hit and a choir under "paid to break in", a second hit on "arrested"
hit(0.05, 0.9); pad(0.05, S_(1) - 0.2, [38, 45, 50], TREM, 1.2); n(0.05, CHOIR, 50, 95, S_(1) - 0.3, 0.2)
hit(WT(0, 'arrested'), 1.0); stab(WT(0, 'arrested'), [50, 53, 56], 0.9)
# ---- 1-3 the job: the heist theme
heist(S_(1) - 0.05, S_(4) - 0.1, 112, 0.95)
n(WT(2, 'penetration'), VIB, 74, 90, 0.8, 0.25); n(WT(3, 'allowed'), CELESTA, 81, 95, 1.0, 0.3)
# ---- 4 night: celesta over low strings, a clock-like pizz tick
a4, b4 = S_(4) - 0.05, S_(5) - 0.05
pad(a4, b4, [38, 45, 50], STR, 1.0); n(a4, CHOIR, 57, 80, b4 - a4, 0.1)
for k, t in enumerate(np.arange(a4, b4, 0.5)): n(t, PIZZ, [62, 69][k % 2], 80, 0.2, 0.22 * env(t, a4, b4, 0.2))
for k, t in enumerate(np.arange(a4 + 0.25, b4, 1.0)): n(t, CELESTA, [74, 77, 76, 72, 74, 69][k % 6], 85, 0.9, 0.22)
stab(WT(4, 'unlocked'), [50, 53, 57], 0.5)
# ---- 5 the alarm: heist theme, then a hit and a pulsing wait
a5, w5, b5 = S_(5) - 0.05, WT(5, 'alarm', 2), S_(6) - 0.05
heist(a5, w5 - 0.1, 120, 0.8, mel=False); hit(w5, 0.9); stab(w5, [50, 56, 59], 0.8)
pulse(w5 + 0.3, b5, 132, [50, 50, 49, 50], 0.9, TREM)
# ---- 6 deputies: the pulse goes on, then relief on "checks out" and "free to go"
a6, c6, b6 = S_(6) - 0.05, WT(6, 'Everything'), S_(7) - 0.05
pulse(a6, c6, 132, [50, 48, 46, 45], 1.0)
pad(c6, b6 - 0.2, [50, 54, 57, 62], STR, 1.1); n(c6, CELESTA, 78, 95, 1.2, 0.25); n(WT(6, 'free'), VIB, 74, 90, 1.0, 0.25)
# ---- 7 the sheriff: ominous low brass
a7, b7 = S_(7) - 0.05, S_(8) - 0.05
hit(WT(7, 'sheriff'), 0.8)
for k, (t, ch) in enumerate([(WT(7, 'sheriff'), [38, 44]), (WT(7, 'Chad'), [37, 43]), (WT(7, 'This'), [36, 42]), (WT(7, 'nobody'), [35, 41])]):
    for key in ch: n(t, TBN, key, 100, 1.6, 0.26); n(t, TUBA, ch[0] - 12, 100, 1.6, 0.25)
pad(a7, b7, [38, 44, 50], TREM, 1.0)
# ---- 8 arrested: the big hit
a8, b8 = S_(8) - 0.05, S_(9) - 0.05
hit(WT(8, 'arrested'), 1.3); stab(WT(8, 'arrested'), [50, 53, 56, 59], 1.1); n(WT(8, 'arrested'), CHOIR, 50, 110, 1.5, 0.25)
pulse(WT(8, 'arrested') + 0.6, b8, 120, [50, 49], 0.7, TREM); stab(WT(8, 'kit'), [46, 50, 53], 0.6)
# ---- 9 jail: a lonely cello
a9, b9 = S_(9) - 0.05, S_(10) - 0.05
pad(a9, b9, [38, 45], STR, 0.8)
t = a9 + 0.2
for key, d in [(62, 1.0), (60, 0.5), (58, 0.5), (57, 1.5), (55, 0.5), (57, 1.0), (53, 1.5), (50, 2.0)]:
    if t < b9: n(t, CELLO, key, 95, d * 0.98, 0.42 * env(t, a9, b9, 0.3))
    t += d * 0.75
# ---- 10 the gap: ticking pizz, a question
a10, b10 = S_(10) - 0.05, S_(11) - 0.05
for k, t in enumerate(np.arange(a10, b10, 0.3)): n(t, PIZZ, [62, 65, 69, 65, 64, 67, 70, 67][k % 8], 85, 0.15, 0.3 * env(t, a10, b10, 0.1))
n(WT(10, 'state'), VIB, 74, 85, 0.6, 0.22); n(WT(10, 'county'), VIB, 70, 85, 0.6, 0.22)
# ---- 11 dropped: lighter, a little sour
a11, b11 = S_(11) - 0.05, S_(12) - 0.05
pad(a11, WT(11, 'But'), [50, 54, 57], STR, 0.9); n(WT(11, 'dropped'), CELESTA, 81, 95, 1.0, 0.28)
pad(WT(11, 'But'), b11, [50, 53, 56], TREM, 0.9)
# ---- 12 they sue: building ostinato
a12, b12 = S_(12) - 0.05, S_(13) - 0.05
pulse(a12, b12, 120, [50, 48, 46, 48], 1.0); stab(WT(12, 'sue'), [50, 53, 57], 0.7)
# ---- 13 the settlement: brass lift
a13, s13, b13 = S_(13) - 0.05, WT(13, 'Six'), S_(14) - 0.05
pulse(a13, s13 - 0.05, 132, [50, 52, 53, 55], 1.0)
hit(s13, 0.8); stab(s13, [50, 54, 57, 62], 1.2)
for k, key in enumerate([62, 66, 69, 74]): n(s13 + k * 0.18, TPT, key, 110, 0.8, 0.28)
pad(s13 + 0.6, WT(13, 'And') - 0.1, [50, 54, 57, 62], STR, 1.0); pad(WT(13, 'And'), b13, [50, 53, 56], TREM, 0.9)
# ---- 14 the lesson: the heist theme resolves
a14, end = S_(14) - 0.05, T_END - 1.0
heist(a14, end, 112, 0.85)
for key in [38, 50, 57, 62, 65]: n(end, STR, key, 100, 1.8, 0.24)
n(end, TIMP, 38, 110, 0.9, 0.6); n(end, CELESTA, 74, 95, 1.6, 0.3)

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
