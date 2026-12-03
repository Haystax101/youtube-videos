"""Original epic score for the Snow Cruiser Short (GeneralUser GS samples via pipeline/sf2.py). Music arm: epic.
An orchestral polar-expedition score, adventurous and a little comic. A heroic horn motif (C G C E D C G) that keeps
tripping: the hook states it and it stumbles into a bassoon on "snow"; Chicago gets the full motif in brass with an
oom-pah brass-band hint under the crowd; the bridge slides down a trombone into a pizzicato splash; a sting on the ramp
smash; a churning ostinato for the throttle that collapses into a falling tuba on "spun"/"sank"; a sting and drop-out on
"nothing worked"; a hush of high strings and celesta for the mystery; a quiet rising ostinato under "You see"; the motif
RETROGRADE (G C D E C G C, played backwards) in triumphant brass when the wheels bite in reverse and as a backwards march
for the ninety-mile trip; a cheeky pizzicato with a slipping trombone for the socks analogy; low war drums and a warm
horn when they dig it out; then a big swelling timpani roll and full orchestra on "broke off" that ends unresolved
(a suspended chord with no tonic) as the car is lost.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
import sys, json, os, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000
here = sys.argv[1]
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def WT(bi, word, n=1, end=False):
    c = 0
    for w in B[bi]['words']:
        if w['w'].strip('.,!?:;').lower() == word.lower():
            c += 1
            if c == n: return w['e'] if end else w['s']
    raise KeyError(word)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the video ends 0.3 s after the payoff word (CTA none)
T_END = D_ + 0.2
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR))
STR, TREM, PIZZ, CELLO, CBASS, TIMP, CHOIR, HORN, TBN, TPT, TUBA, FLUTE, CLAR, BSN, CELESTA, GLOCK, TAIKO, PICC, OBOE = \
    48, 44, 45, 42, 43, 47, 52, 60, 57, 56, 58, 73, 71, 70, 8, 9, 116, 72, 68
def n(t, prog, key, vel, dur, gain=1.0):
    if t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur) * gain
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
C = [48, 52, 55]; G = [43, 47, 50]; F_ = [41, 45, 48]; Am = [45, 48, 52]; Dm = [50, 53, 57]; E = [40, 44, 47]
Bb = [46, 50, 53]; Ab = [44, 48, 51]; Fm = [41, 44, 48]; Cm = [48, 51, 55]; Eb = [51, 55, 58]
MOTIF = [60, 55, 60, 64, 62, 60, 55]   # the heroic expedition motif: C G C E D C G
RETRO = MOTIF[::-1]                   # backwards: G C D E C G C
MRH = [2, 1, 1, 2, 1, 1, 3]           # rhythm in eighths
def tune(a, notes, step, prog, g=1.0, vel=105, hold=1.3, rh=None):
    t = a
    for i, k in enumerate(notes):
        d = step * (rh[i] if rh else 1)
        if k: n(t, prog, k, vel, d * hold, 0.38 * g)
        t += d
    return t
def motif(a, step, g=1.0, notes=MOTIF, rh=MRH, brass=True, oct=0):
    t = tune(a, [k + oct for k in notes], step, HORN, g, 108, 1.3, rh)
    if brass: tune(a, [k + oct + 12 for k in notes], step, TPT, 0.55 * g, 100, 1.1, rh)
    tune(a, [k + oct - 12 for k in notes], step, CELLO, 0.5 * g, 100, 1.2, rh)
    return t
def chord(t, ch, dur, g=1.0, brass=True):
    for k in ch:
        n(t, STR, k + 12, 100, dur, 0.18 * g); n(t, STR, k, 95, dur, 0.15 * g)
        if brass: n(t, HORN, k, 100, dur, 0.18 * g)
    n(t, CBASS, ch[0] - 12, 100, dur, 0.3 * g)
def hit(t, g=1.0, key=36):
    n(t, TIMP, key, 125, 1.0, 0.9 * g); n(t, TAIKO, 36, 120, 0.5, 0.45 * g)
def stab(t, ch, g=1.0):
    for k in ch: n(t, TBN, k - 12, 118, 0.5, 0.32 * g); n(t, HORN, k, 112, 0.5, 0.25 * g); n(t, STR, k + 12, 112, 0.35, 0.22 * g)
def roll(a, b, key=36, v0=60, v1=120, g=0.3, step=0.09):
    for t in np.arange(a, b, step): n(t, TIMP, key, v0 + int((v1 - v0) * (t - a) / max(0.1, b - a)), 0.12, g)
def trem(a, b, keys, g=1.0, vel=95):
    for k in keys: n(a, TREM, k, vel, b - a, 0.2 * g)
def pizz(a, b, notes, step, g=1.0):
    for k, t in enumerate(np.arange(a, b, step)):
        if notes[k % len(notes)]: n(t, PIZZ, notes[k % len(notes)], 92, step * 0.9, 0.34 * g * env(t, a, b, 0.1))
def ost(a, b, bpm, prog, g=1.0, drum=True):   # driving adventure ostinato in 8ths with low brass on the bar
    s = 60 / bpm / 2; t = a; i = 0
    while t < b:
        e = env(t, a, b, 0.1); ch = prog[(i // 8) % len(prog)]
        n(t, STR, ch[[0, 2, 1, 2][i % 4]] + 12, 100 if i % 2 == 0 else 74, s * 0.85, 0.27 * e * g)
        if i % 8 == 0: n(t, TBN, ch[0] - 12, 105, s * 6, 0.25 * e * g); n(t, CBASS, ch[0] - 12, 100, s * 7, 0.28 * e * g)
        if drum and i % 4 == 0: n(t, TIMP, ch[0] - 12 if ch[0] - 12 >= 36 else ch[0], 100, 0.25, 0.32 * e * g)
        if drum and i % 4 == 2: n(t, TAIKO, 38, 85, 0.2, 0.2 * e * g)
        t += s; i += 1
def oompah(a, b, bpm, prog, g=1.0):   # a 1939 brass-band hint: tuba on 1 and 3, cornet chords on 2 and 4
    q = 60 / bpm; t = a; i = 0
    while t < b:
        e = env(t, a, b, 0.2); ch = prog[(i // 4) % len(prog)]
        if i % 2 == 0: n(t, TUBA, ch[0] - 12 + (7 if i % 4 == 2 else 0), 100, q * 0.8, 0.32 * e * g)
        else:
            for k in ch: n(t, TPT, k + 12, 85, q * 0.45, 0.09 * e * g)
        t += q; i += 1
def stumble(t, g=1.0, start=50):   # the motif trips: a falling bassoon and tuba, a slide down the trombone
    for i, k in enumerate([start, start - 1, start - 2, start - 5]):
        n(t + i * 0.13, BSN, k, 100, 0.2 if i < 3 else 0.6, 0.4 * g); n(t + i * 0.13, TUBA, k - 12, 100, 0.2 if i < 3 else 0.6, 0.3 * g)
S_ = lambda i: B[i]['start'] - 0.05
# ---- HOOK: wind-blown high strings, the motif starts bold in the horns and trips over on "snow?"
a0 = 0.0; b0 = S_(1)
trem(a0, b0, [72, 79], 0.6, 80); n(a0, CBASS, 36, 100, b0, 0.3); roll(0.05, 0.9, 36, 50, 110, 0.28)
hit(0.9, 0.9); motif(0.95, 0.15, 0.9, MOTIF[:5], MRH[:5])
n(WT(0, 'Antarctica'), GLOCK, 84, 95, 0.6, 0.25); n(WT(0, 'Antarctica'), CHOIR, 60, 95, 1.0, 0.15)
stumble(WT(0, 'snow') - 0.05, 1.0, 50)
# ---- 1939 CHICAGO: the full motif in brass over strings, an oom-pah brass band under the crowd
a1 = S_(1); b1 = S_(2)
oompah(a1, b1, 120, [C, C, G, C, F_, C, G, C], 0.9)
motif(WT(1, 'Snow'), 0.17, 1.0); chord(WT(1, 'Snow'), C, 1.6, 0.8)
n(WT(1, 'red'), STR, 72, 105, 0.6, 0.2); hit(WT(1, 'monster'), 0.6)
tune(WT(1, 'plane'), [84, 88, 91, 96], 0.09, GLOCK, 0.8, 100, 1.5); tune(WT(1, 'plane'), [79, 84, 88, 91], 0.09, FLUTE, 0.5)
# ---- the bridge: a jaunty march that loses its footing on "failed", a trombone slide off the bridge, a pizz splash
a2 = S_(2); b2 = S_(3); fl = WT(2, 'failed'); rl = WT(2, 'rolled'); st = WT(2, 'stream')
pizz(a2, fl, [48, 55, 52, 55, 50, 55, 53, 55], 0.2, 0.9); tune(a2 + 0.2, [72, 74, 76, 79, 77, 76], 0.2, CLAR, 0.6)
n(fl, BSN, 45, 110, 0.5, 0.45); n(fl, BSN, 44, 110, 0.5, 0.0)
for i, k in enumerate(range(58, 44, -1)): n(rl + i * 0.07, TBN, k, 100, 0.12, 0.25)
stab(st, [41, 44, 47], 0.6); tune(st + 0.15, [84, 0, 79, 0, 76], 0.08, PIZZ, 0.9)
# ---- 1940 ANTARCTICA, the ramp: low tremolo and rising brass, a sting on "smashed"
a3 = S_(3); b3 = S_(4); sm = WT(3, 'smashed')
trem(a3, sm, [36, 43, 48], 1.0); n(a3, CHOIR, 55, 90, sm - a3, 0.16); tune(a3 + 0.3, [55, 60, 62, 64, 67], 0.42, HORN, 0.7)
roll(sm - 1.0, sm, 36, 60, 120, 0.3); hit(sm, 1.2); stab(sm, [44, 48, 51, 54], 1.0); n(sm + 0.05, TUBA, 32, 115, 1.0, 0.35)
# ---- throttle: a churning ostinato that collapses; a falling tuba on "spun" and "sank"
a4 = S_(4); th = WT(4, 'throttle'); sp = WT(4, 'spun'); sk = WT(4, 'sank'); b4 = S_(5)
ost(a4, sp, 152, [C, Eb, F_, G], 0.95); n(th, TPT, 72, 110, 0.6, 0.25); n(th, HORN, 67, 110, 0.6, 0.25)
stumble(sp, 1.0, 52); motif(sp + 0.6, 0.13, 0.5, MOTIF[:3], MRH[:3], brass=False)
for i, k in enumerate([48, 46, 44, 41, 36]): n(sk + i * 0.16, TUBA, k - 12 if k - 12 >= 24 else k, 105, 0.35, 0.35); n(sk + i * 0.16, CBASS, k - 12, 100, 0.35, 0.25)
trem(sk, b4, [36, 42], 0.6, 80)
# ---- chains: a dogged low ostinato (they keep trying), each idea answered by a deflating horn; sting on "nothing worked"
a5 = S_(5); nw = WT(5, 'nothing'); wk = WT(5, 'worked'); b5 = S_(6)
ost(a5, nw - 0.1, 132, [Cm, Ab, Cm, G], 0.7)
for w in ('Spare', 'chains'): tune(WT(5, w) + 0.35, [64, 63], 0.18, HORN, 0.5)
hit(nw, 1.0); stab(nw, [42, 48, 51, 54], 0.9); n(wk, TUBA, 30, 110, 1.2, 0.35); n(wk, CBASS, 30, 100, 1.4, 0.3)
tune(WT(5, 'snow', 1) - 0.1, [60, 55, 0, 58, 54], 0.2, BSN, 0.7); n(WT(5, 'snow', 2), CELESTA, 76, 85, 0.7, 0.18)
# ---- the mystery: a hush of high strings and celesta, a suspended question
a6 = S_(6); b6 = S_(7)
n(a6, TREM, 76, 80, b6 - a6, 0.15); n(a6, TREM, 81, 80, b6 - a6, 0.12); n(a6, CBASS, 38, 80, b6 - a6, 0.15)
n(WT(6, 'move'), CELESTA, 84, 95, 1.0, 0.28); n(WT(6, 'forwards'), CELESTA, 83, 95, 1.0, 0.24); n(WT(6, 'forwards') + 0.3, CELESTA, 86, 90, 1.0, 0.2)
# ---- "You see": a quiet rising ostinato under the explanation; a glint on "smooth", a thump on "grip"
a7 = S_(7); b7 = S_(8)
ost(a7, b7, 116, [Am, Am, F_, F_, C, C, G, G], 0.5, drum=False)
n(WT(7, 'smooth'), GLOCK, 88, 95, 0.8, 0.25); n(WT(7, 'smooth'), CHOIR, 64, 90, 1.2, 0.12)
n(WT(7, 'nothing'), PIZZ, 40, 110, 0.4, 0.45); n(WT(7, 'grip'), TIMP, 40, 110, 0.6, 0.45)
# ---- "Try it backwards!": a pause, then the motif RETROGRADE in triumphant brass as the wheels bite
a8 = S_(8); rv = WT(8, 'reverse'); bt = WT(8, 'bit'); b8 = S_(9)
n(a8, TREM, 67, 85, WT(8, 'And') - a8, 0.14); roll(WT(8, 'And') - 0.1, bt, 36, 60, 115, 0.25)
motif(rv - 0.1, 0.13, 0.75, RETRO[:4], [1, 1, 1, 1]); chord(bt, C, 1.6, 0.9); hit(bt, 1.0)
motif(bt, 0.15, 1.0, RETRO, MRH[::-1])
# ---- the analogy: a cheeky pizz, a slipping trombone on "slipping", a clarinet tiptoe backwards
a9 = S_(9); b9 = S_(10)
pizz(a9, b9, [60, 64, 67, 64, 62, 65, 67, 65], 0.19, 0.85)
for i, k in enumerate([67, 66, 65, 63, 60, 55]): n(WT(9, 'slipping') + 0.05 + i * 0.06, TBN, k - 12, 100, 0.12, 0.25)
n(WT(9, 'socks'), BSN, 43, 105, 0.5, 0.4); tune(WT(9, 'backwards'), RETRO[:5], 0.12, CLAR, 0.8)
# ---- the trip: a backwards march, the retrograde motif in full brass over an ostinato
a10 = S_(10); b10 = S_(11)
ost(a10, b10, 126, [C, C, F_, G, Am, F_, G, C], 0.8)
motif(WT(10, 'backwards') - 0.05, 0.16, 0.85, RETRO, MRH[::-1]); motif(WT(10, 'ninety'), 0.16, 0.7, RETRO, MRH[::-1], oct=-5)
n(WT(10, 'reverse'), GLOCK, 91, 100, 0.6, 0.25); chord(WT(10, 'reverse'), C, 1.0, 0.6)
# ---- the war and the dig: low war drums, then a warm horn chorale as they dig it out
a11 = S_(11); wr = WT(11, 'war'); ab = WT(11, 'abandoned'); dg = WT(11, 'dug'); b11 = S_(12)
for t in np.arange(wr - 0.1, WT(11, 'In'), 0.42): n(t, TAIKO, 36, 105, 0.4, 0.35); n(t, TIMP, 36, 95, 0.4, 0.3)
stab(wr, [41, 44, 48], 0.6); n(ab, CHOIR, 53, 85, 1.6, 0.16); n(ab, TREM, 41, 85, 1.6, 0.16)
for ch, t in [(F_, WT(11, 'In')), (Am, WT(11, 'fifty')), (G, dg), (C, WT(11, 'twenty'))]: chord(t, ch, 1.4, 0.55)
motif(dg, 0.17, 0.55, MOTIF[:5], MRH[:5], brass=False)
# ---- payoff: a long timpani roll and swelling strings into "broke off", full orchestra, then an unresolved ending
a12 = S_(12); bk = WT(12, 'broke'); sea = WT(12, 'sea'); fd = WT(12, 'find'); end = T_END
roll(a12, bk, 36, 50, 125, 0.32, 0.075); trem(a12, bk, [36, 43, 48, 55], 1.2, 90); n(a12, CHOIR, 48, 90, bk - a12, 0.18)
hit(bk, 1.4); stab(bk, Ab, 1.0); chord(bk, [44, 48, 51, 55], 2.2, 1.1)
for k in [32, 44]: n(bk, TUBA, k, 118, 2.0, 0.3)
motif(sea, 0.18, 1.0, MOTIF[:4], MRH[:4])
# the last line: the motif reaches for home but stops on a suspended chord (C sus4 over Bb), no tonic
cl = WT(12, 'The'); trem(cl, end, [46, 53, 60, 65, 67], 0.9, 92); n(cl, CHOIR, 65, 95, end - cl, 0.2); n(cl, CBASS, 34, 100, end - cl, 0.3)
tune(WT(12, 'nobody'), [60, 55, 60, 64, 65], 0.16, HORN, 0.9, 105, 1.6)
hit(fd, 0.8, 34); n(fd, HORN, 65, 110, end - fd + 1, 0.3); n(fd, TPT, 72, 105, end - fd + 1, 0.15); n(fd, GLOCK, 89, 95, 1.2, 0.2)

mix = reverb(out, SR, 1.8, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
