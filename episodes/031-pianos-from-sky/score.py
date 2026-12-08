"""Original epic score for "Why would an army parachute pianos to its soldiers?" (music arm: epic; GeneralUser GS samples
via pipeline/sf2.py, as 029). Warm, rousing, wartime-hopeful orchestra in G major, never grim. Every cue is keyed to the
narration's word times (WT), so it follows the Chatterbox voice when timeline.json is replaced: just re-run.
A HOME motif (G B D E D . B A G E D) carries the story: bugle-like on the horns in the hook, a lonely clarinet in the
rain, a solo horn on "a piece of home", celesta in the care package, the full orchestra in the finale.
HOOK: a far snare roll and a bugle call on "army", a stern low-brass E-minor stab on "war", a rising harp glissando with
floating strings on "parachute", a sparkle (celesta, glock, a honky-tonk piano chord: the foreshadow) and a choir swell on
"pianos", a warm horn landing chord on "soldiers".
1943: rain music: plinking pizzicato raindrops over a soft E-minor / C / G / D string pad, a snare tap and a horn chord on
"nineteen forty three", the HOME motif on a lonely clarinet, a soggy falling bassoon on "raining for weeks".
PLANE: a timpani and low-brass crescendo into a big hit on "roars", then a floating descent (flute, harp, celesta, high
strings) on "floats down", and a comic timpani + pizzicato plop on "parachute" (the landing).
CRATE: heave stabs (tuba, low strings, timpani) on "drag" and "mud", a hit on "crack", a hushed rising tremolo on
"Inside is", the REVEAL on "piano" (harp glissando, choir, horns, strings, celesta sparkle), two glock dings on "tuning kit".
SING-ALONG (diegetic): a confused bassoon and pizzicato on "Nobody can read music", a hush on "but the cook"; from "play"
the score becomes the camp's upright: an original honky-tonk music-hall tune (intro run, stride left hand, melody), the
crowd joins on "sunset" humming the tune on vowels (choir oohs and aahs), claps and a tambourine, to the end of the beat.
MYSTERY: the orchestra back on "So why": a curious pizzicato walk and clarinet question, a low brass clonk on "metal", a
two-note harp question on "piano", a riser into "You see".
YOU SEE: a soft hit, a warm night string pad, the HOME motif on a solo horn on "homesick ... home", a swelling build on
"nothing lifts a crowd", brass and choir lift on "crowd", a honky-tonk fill and a joyful cadence on "sing along".
STEINWAY: a busy workshop groove (spiccato strings, woodblock, pizzicato bass, triangle); a falling ten-note glock run on
"a tenth", a harp ripple on "waterproof", piccolo flutters on "bug spray", a stab on "wood".
CARE PACKAGE: the HOME motif on celesta and warm strings; the tune stops on "except"; three heavy tuba + timpani steps on
"three grown men".
TWIST: a suspended tremolo on "twist", low drums on "war began", a huge G-minor hit on "banned" (the stamp), a determined
G-minor factory march, a soaring string run on "glider wings", a sombre trombone chord on "coffins".
PAYOFF: a snare roll and rising strings from "company", the full orchestra (horns, trumpets, choir, honky-tonk piano
doubling) plays the HOME motif grand in G from "parachuting", a final hit on "into" ringing over the 0.3 s tail.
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
        if w['w'].strip('.,!?:;"').lower() == word.lower():
            c += 1
            if c == n: return w['e'] if end else w['s']
    raise KeyError(word)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the video ends 0.3 s after the last word
T_END = D_ + 0.2
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR))
# GM programs
PIANO, HONKY, CELESTA, GLOCK, HARP, STR, TREM, PIZZ, CELLO, CBASS = 0, 3, 8, 9, 46, 48, 44, 45, 42, 43
CHOIR, OOHS, TPT, TBN, TUBA, BRASS, HORN, CLAR, BASSOON, PICC, FLUTE, TIMP, HIT = 52, 53, 56, 57, 58, 61, 60, 71, 70, 72, 73, 47, 55
# GM percussion (bank 128)
KICK, SNARE, CLAP, HAT, CRASH, TAMB, TRI, WBLK, WBLK2, BDRUM = 36, 38, 39, 42, 49, 54, 81, 76, 77, 35
def note(prog, key, vel, dur, bank=0): return F.note(prog, int(key), int(np.clip(vel, 1, 127)), dur, bank=bank)
def put(t, a, g=1.0):
    if t < 0 or t > T_END: return
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s] * g
def n(t, prog, key, vel, dur, g=1.0, bank=0): put(t, note(prog, key, vel, max(0.05, dur), bank), g)
def d(t, key, vel=100, g=1.0, dur=0.3): n(t, 0, key, vel, dur, g, bank=128)
def env(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
def hit(t, g=1.0, low=31, crash=True):
    n(t, TIMP, low + 12, 125, 0.9, 0.9 * g); n(t, HIT, low + 24, 112, 0.6, 0.3 * g)
    d(t, BDRUM, 120, 0.6 * g, 0.6)
    if crash: d(t, CRASH, 108, 0.3 * g, 1.5)
def chord(t, prog, keys, vel, dur, g):
    for k in keys: n(t, prog, k, vel, dur, g)
def run(a, keys, step, prog, g=1.0, vel=100, b=1e9, hold=1.5):
    for j, k in enumerate(keys):
        if a + j * step < b - 0.03: n(a + j * step, prog, k, vel, step * hold, g)
def tune(a, notes, step, prog, g=1.0, b=1e9, vel=105, hold=1.4):
    for i, k in enumerate(notes):
        if k and a + i * step < b - 0.05: n(a + i * step, prog, k, vel, step * hold, g)
def gliss(a, b, lo, hi, prog=HARP, g=0.2, scale=(0, 2, 4, 7, 9), down=False):   # harp-style glissando over a scale (G-based)
    ks = [lo + 12 * o + s for o in range(7) for s in scale if lo + 12 * o + s <= hi]
    if down: ks = ks[::-1]
    st = (b - a) / max(1, len(ks))
    for j, k in enumerate(ks): n(a + j * st, prog, k, 95, 0.6, g)
def roll(a, b, g=1.0, key=SNARE, v0=50, v1=120):
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); d(t, key, v0 + (v1 - v0) * f, (0.15 + 0.35 * f) * g, 0.1); t += 0.07 - 0.03 * f
def troll(a, b, key, g=1.0, v0=60, v1=122):   # timpani roll crescendo
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); n(t, TIMP, key, v0 + (v1 - v0) * f, 0.2, (0.2 + 0.5 * f) * g); t += 0.075
BPM = 100; beat = 60 / BPM
def pad(a, b, prog, g=1.0, bar=beat * 4, inst=STR, up=12, vel=85):
    t = a; i = 0
    while t < b - 0.1:
        ch = prog[i % len(prog)]; dd = min(bar, b - t) + 0.3; chord(t, inst, [k + up for k in ch], vel, dd, 0.16 * g)
        n(t, CELLO, ch[0], 95, dd, 0.3 * g); t += bar; i += 1
def drive(a, b, prog, g=1.0, kick=True, brass=False, minor_march=False):
    """warm epic drive: spiccato string ostinato in eighths, basses, cello + timpani on the bar, a march snare"""
    t = a; i = 0
    while t < b - 0.04:
        ch = prog[(i // 8) % len(prog)]; e = env(t, a, b, 0.08); on = i % 2 == 0; bt = i // 2
        n(t, STR, ch[[0, 2, 1, 2][i % 4]] + 12, 105 if i % 4 == 0 else 85, beat / 2 * 0.6, 0.28 * g * e)
        n(t, CBASS, ch[0] - 12, 100 if on else 80, beat / 2 * 0.8, 0.3 * g * e)
        if i % 8 == 0: n(t, CELLO, ch[0] - 12, 110, beat * 3.6, 0.35 * g * e); n(t, TIMP, ch[0] - 12 + (12 if ch[0] < 40 else 0), 112, 0.5, 0.45 * g * e)
        if kick and on and bt % 2 == 0: d(t, BDRUM, 110, 0.5 * g * e)
        if kick and (bt % 2 == 1 and on or (minor_march and i % 8 == 7)): d(t, SNARE, 100 if on else 75, 0.3 * g * e)
        if brass and i % 8 == 0: chord(t, BRASS, [k + 12 for k in ch], 105, beat * 3.5, 0.12 * g * e)
        t += beat / 2; i += 1
# chords (G major home key)
G = [43, 47, 50]; C = [48, 52, 55]; D = [50, 54, 57]; Em = [40, 43, 47]; Am = [45, 48, 52]; Bm = [47, 50, 54]
Eb = [39, 43, 46]; Fm = [41, 44, 48]; F_ = [41, 45, 48]; Gm = [43, 46, 50]; Cm = [48, 51, 55]; D7 = [50, 54, 60]
HOME = [67, 71, 74, 76, 74, 0, 71, 69, 67, 64, 62, 0]           # G B D E D . B A G E D
HOMEm = [64, 67, 71, 72, 71, 0, 67, 66, 64, 62, 59, 0]           # E minor colour of it (rain)
S_ = lambda i: B[i]['start'] - 0.05

# ---- HOOK: snare roll, bugle on "army", stern stab on "war", glissando on "parachute", sparkle on "pianos", land on "soldiers"
ar, wr, pc, pn, so, b0 = WT(0, 'army'), WT(0, 'war'), WT(0, 'parachute'), WT(0, 'pianos'), WT(0, 'soldiers'), S_(1)
roll(0.02, ar - 0.03, 0.45, v0=35, v1=95)
chord(0.02, TREM, [62, 67, 71], 80, ar, 0.14); n(0.02, CELLO, 43, 90, ar, 0.3)
tune(ar, [62, 67, 71, 74], (wr - ar) / 4, HORN, 0.35, wr, 112)             # bugle call (horns)
n(wr, TIMP, 40, 122, 0.7, 0.8); chord(wr, BRASS, [40, 47, 52, 55], 118, pc - wr + 0.1, 0.22); chord(wr, TBN, [40, 52], 115, pc - wr, 0.25)
gliss(pc - 0.05, pn - 0.02, 55, 91, HARP, 0.2)
chord(pc, STR, [60, 64, 67, 72], 100, pn - pc + 0.2, 0.18); n(pc, CELLO, 36, 105, pn - pc + 0.2, 0.35)
hit(pn, 0.9); chord(pn, CHOIR, [62, 67, 71, 74], 110, so - pn + 0.3, 0.2); chord(pn, HONKY, [67, 71, 74, 79], 110, 0.5, 0.35)
run(pn + 0.02, [86, 91, 95, 98, 103], 0.05, CELESTA, 0.22); n(pn + 0.05, GLOCK, 98, 100, 0.8, 0.14)
chord(pn, STR, [67, 71, 74, 79], 110, so - pn + 0.2, 0.18)
chord(so, HORN, [55, 62, 67, 71], 115, b0 - so + 0.5, 0.3); chord(so, STR, [55, 62, 67, 71, 74], 105, b0 - so + 0.6, 0.2)
n(so, CELLO, 31, 110, b0 - so + 0.6, 0.45); n(so, TIMP, 43, 115, 0.6, 0.6); d(so, CRASH, 95, 0.2, 1.2)
# ---- 1943: rain music: pizzicato raindrops, soft pad, date stab on "nineteen forty three", lonely clarinet, soggy bassoon
a1, nt, rn, b1 = S_(1), WT(1, 'nineteen'), WT(1, 'raining'), S_(2)
d(nt, SNARE, 105, 0.3); chord(nt, HORN, [52, 59, 64, 67], 105, 0.9, 0.2); n(nt, TIMP, 40, 110, 0.5, 0.4)
pad(nt + 0.4, b1 + 0.2, [Em, C, G, D], 0.9, beat * 4, STR, 12, 80)
rp = [76, 71, 79, 74, 83, 76, 71, 79, 74, 67, 76, 83, 79, 71, 74, 81]   # raindrop pizzicato (deterministic pattern)
t = a1 + 0.1; i = 0
while t < b1 - 0.1:
    n(t, PIZZ, rp[i % len(rp)], 85 + 15 * (i % 3 == 0), 0.3, 0.32 * env(t, a1, b1, 0.3)); t += beat / 2 * (1.0 if i % 3 else 0.75); i += 1
tune(WT(1, 'soldier'), HOMEm, beat / 2, CLAR, 0.28, rn - 0.05, 95)
run(rn, [64, 62, 59, 57, 55, 52], beat / 3, BASSOON, 0.35, 95, b1 + 0.2, hold=1.2)
# ---- PLANE: crescendo into a hit on "roars", a floating descent on "floats down", a comic plop on "parachute"
a2, th, ro, fl, pa, b2 = S_(2), WT(2, 'then'), WT(2, 'roars'), WT(2, 'floats'), WT(2, 'parachute'), S_(3)
troll(th - 0.05, ro - 0.02, 31, 0.8); roll(th, ro - 0.02, 0.5, v0=40, v1=120)
chord(th, TBN, [43, 50, 55], 100, ro - th, 0.2); chord(th, STR, [55, 62, 67], 95, ro - th, 0.15)
hit(ro, 1.3); chord(ro, BRASS, [43, 55, 62, 67, 71], 124, 0.9, 0.3); chord(ro, TPT, [67, 71, 74], 118, 0.7, 0.22)
drive(ro + 0.35, fl - 0.05, [G, D], 0.9, brass=True)
gliss(fl - 0.1, fl + 0.9, 62, 98, HARP, 0.16, down=True)
chord(fl, STR, [74, 79, 83], 90, pa - fl + 0.2, 0.17); tune(fl + 0.1, [83, 81, 79, 76, 74, 71], (pa - fl) / 6, FLUTE, 0.3, pa, 95, 1.6)
chord(fl, CHOIR, [67, 71, 74], 85, pa - fl, 0.1); run(fl + 0.4, [95, 91, 88, 86], 0.18, CELESTA, 0.15)
n(pa + 0.15, TIMP, 31, 125, 0.6, 0.9); chord(pa + 0.15, PIZZ, [43, 50, 55, 59], 120, 0.3, 0.5); d(pa + 0.15, BDRUM, 120, 0.6, 0.5)
n(pa + 0.15, TUBA, 31, 110, 0.5, 0.4)
# ---- CRATE: heaves on "drag" and "mud", a hit on "crack", a hushed tremolo on "Inside is", the REVEAL on "piano"
a3, dr, mu, ck, ins, pi, tk, b3 = S_(3), WT(3, 'drag'), WT(3, 'mud'), WT(3, 'crack'), WT(3, 'inside'), WT(3, 'piano'), WT(3, 'tuning'), S_(4)
for tt_, kk in ((dr, 31), (mu, 33)):
    n(tt_, TUBA, kk, 115, 0.5, 0.45); chord(tt_, STR, [kk + 12, kk + 19, kk + 24], 110, 0.35, 0.22); n(tt_, TIMP, kk + 12, 118, 0.4, 0.55); d(tt_, BDRUM, 110, 0.4)
t = dr + beat; i = 0
while t < ck - 0.1:   # the strain: pulsing low strings between the heaves
    n(t, CBASS, [31, 33, 35, 36][i % 4], 100, beat * 0.45, 0.3); n(t, STR, [55, 57, 59, 60][i % 4], 95, beat * 0.4, 0.14); t += beat / 2; i += 1
roll(ck - 0.4, ck - 0.02, 0.5, v0=60, v1=120)
hit(ck, 1.1); chord(ck, BRASS, [40, 47, 52, 59], 120, 0.4, 0.25)
chord(ins, TREM, [62, 66, 69], 70, pi - ins + 0.1, 0.12); chord(ins + 0.3, TREM, [66, 69, 74], 80, pi - ins - 0.2, 0.12)
n(ins, CELLO, 38, 90, pi - ins, 0.3)
gliss(pi - 0.35, pi, 55, 98, HARP, 0.22)
hit(pi, 0.7, crash=False); d(pi, CRASH, 85, 0.25, 2.0)
chord(pi, CHOIR, [55, 62, 67, 71, 74], 115, b3 - pi + 0.3, 0.22); chord(pi, HORN, [55, 62, 67, 71], 115, tk - pi + 0.4, 0.3)
chord(pi, STR, [43, 55, 62, 67, 71, 79], 112, b3 - pi + 0.3, 0.2); n(pi, CELLO, 31, 115, b3 - pi + 0.3, 0.45)
run(pi + 0.05, [91, 95, 98, 103, 98, 103], 0.07, CELESTA, 0.2)
n(tk, GLOCK, 91, 105, 0.6, 0.2); n(WT(3, 'kit'), GLOCK, 98, 105, 0.8, 0.2)
# ---- SING-ALONG: confused bassoon, a hush, then the diegetic honky-tonk upright from "play", the crowd humming from "sunset"
a4, nb, ck4, pl, ss, sg, b4 = S_(4), WT(4, 'nobody'), WT(4, 'cook'), WT(4, 'play'), WT(4, 'sunset'), WT(4, 'singing'), WT(5, 'so')
tune(nb, [55, 58, 54, 57, 53, 0, 50], beat / 3, BASSOON, 0.35, WT(4, 'but'), 100, 1.1)
tune(nb + 0.1, [71, 0, 70, 0, 69, 0], beat / 3, PIZZ, 0.3, WT(4, 'but'))
n(WT(4, 'music'), TIMP, 38, 90, 0.3, 0.25)
chord(WT(4, 'but'), STR, [62, 67, 71], 70, pl - WT(4, 'but'), 0.1)                     # a held breath under "but the cook"
n(ck4, HONKY, 79, 95, 0.15, 0.25); n(ck4 + 0.15, HONKY, 74, 90, 0.15, 0.2)              # he tries a key
HB = 60 / 132; hb = HB   # music-hall tempo
SG = 0.65   # the upright's level against the orchestra
run(pl - 0.02, [67, 71, 74, 79, 83, 86], 0.045, HONKY, 0.35, 112, hold=2.0)             # knuckle-crack intro run
# an original music-hall tune in G (quarter = HB): melody, then stride left hand (bass on 1 and 3, chord on 2 and 4)
MEL = [74, 0, 76, 74, 71, 72, 74, 0, 79, 0, 78, 76, 74, 0, 71, 72, 74, 76, 74, 71, 69, 0, 67, 0, 71, 72, 74, 79, 78, 76, 74, 0]
PRG = [G, G, D7, D7, G, C, D7, G]
st = pl + 0.32; t = st; i = 0
while t < b4 - 0.05:
    ch = PRG[(i // 4) % len(PRG)]; e = env(t, st, b4, 0.06)
    if i % 2 == 0: n(t, HONKY, ch[0] - 12 + (7 if i % 4 == 2 else 0), 110, hb * 0.8, SG * 0.3 * e)
    else: chord(t, HONKY, [k + 12 for k in ch], 100, hb * 0.5, SG * 0.18 * e)
    t += hb; i += 1
t = st; i = 0
while t < b4 - 0.1:
    k = MEL[(2 * i) % len(MEL)]
    if k: n(t, HONKY, k, 118, hb * 0.9, SG * 0.34 * env(t, st, b4, 0.06)); n(t, HONKY, k + 12, 95, hb * 0.6, SG * 0.1 * env(t, st, b4, 0.06))
    k2 = MEL[(2 * i + 1) % len(MEL)]
    if k2 and t + hb / 2 < b4 - 0.1: n(t + hb / 2, HONKY, k2, 110, hb * 0.45, SG * 0.28)
    t += hb; i += 1
# the camp joins on "sunset": voices humming the tune on vowels (oohs, then aahs), claps on 2 and 4, a tambourine
t = ss; i = 0; voc = OOHS
while t < b4 - 0.1:
    voc = OOHS if t < sg else CHOIR
    k = MEL[(2 * (i + int(round((ss - st) / hb)))) % len(MEL)]
    if k: chord(t, voc, [k, k - 12], 100, hb * 1.05, SG * 0.25 * env(t, ss, b4, 0.2))
    if i % 2 == 1: d(t, CLAP, 105, 0.22 * env(t, ss, b4, 0.1), 0.2)
    d(t + hb / 2, TAMB, 85, 0.13 * env(t, ss, b4, 0.1), 0.12)
    t += hb; i += 1
chord(sg, CHOIR, [55, 62, 67], 95, b4 - sg + 0.1, 0.14)                                 # everyone on "singing"
run(b4 - 0.3, [67, 71, 74, 79], 0.06, HONKY, 0.45, 115, hold=2.5)                        # the ta-daa as it ends
# ---- MYSTERY: the orchestra back on "So why": curious pizzicato walk, clarinet question, clonk on "metal", harp question
a5, mt, wa, p5, ys = WT(5, 'so'), WT(5, 'metal'), WT(5, 'waste'), WT(5, 'piano'), WT(6, 'see')
chord(a5, STR, [55, 62, 67, 71], 100, 0.6, 0.2); n(a5, TIMP, 43, 110, 0.5, 0.5); d(a5, CRASH, 80, 0.15, 1.0)
t = a5 + 0.4; i = 0; wk = [43, 47, 50, 52, 50, 47, 45, 50]
while t < p5 - 0.1:
    n(t, PIZZ, wk[i % 8], 100, 0.3, 0.45 * env(t, a5 + 0.4, p5, 0.2)); t += beat / 2; i += 1
tune(a5 + 0.6, [71, 0, 74, 72, 0, 71, 69], beat / 2, CLAR, 0.28, mt - 0.05, 95)
chord(mt, TBN, [38, 45], 110, 0.35, 0.3); n(mt, TUBA, 26, 110, 0.4, 0.35); n(mt + 0.02, GLOCK, 86, 90, 0.3, 0.08)
chord(wa, STR, [57, 62, 66], 90, p5 - wa, 0.13)
n(p5, HARP, 74, 105, 0.6, 0.35); n(p5 + 0.25, HARP, 81, 105, 0.9, 0.35); n(p5 + 0.25, CELESTA, 93, 100, 0.9, 0.15)
gliss(ys - 0.6, ys - 0.02, 50, 86, HARP, 0.15); roll(ys - 0.5, ys - 0.02, 0.3, v0=40, v1=100)
# ---- YOU SEE: warm night pad, the HOME motif on a solo horn, a build to "crowd", a joyful cadence on "sing along"
hs, hm, nl, cw, sa, b6 = WT(6, 'homesick'), WT(6, 'home'), WT(6, 'nothing'), WT(6, 'crowd'), WT(6, 'sing'), S_(7)
hit(ys, 0.6, crash=False); chord(ys, STR, [55, 62, 67, 71], 100, 0.8, 0.18)
pad(ys + 0.4, nl, [C, G, Am, D], 1.0, beat * 2.5, STR, 12, 85)
tune(hs - 0.1, HOME, (hm - hs + 0.3) / 10, HORN, 0.33, nl, 100, 1.5)
chord(hm, HARP, [67, 71, 74, 79], 95, 0.8, 0.2); n(hm, CELESTA, 86, 95, 0.8, 0.12)
troll(nl, cw - 0.02, 38, 0.6); t = nl; i = 0
while t < cw - 0.05: n(t, STR, [62, 64, 66, 67, 69, 71, 72, 74][min(i, 7)], 100, 0.22, 0.2); t += 0.12; i += 1
hit(cw, 0.9); chord(cw, BRASS, [43, 55, 62, 67, 71], 120, sa - cw + 0.4, 0.25); chord(cw, CHOIR, [62, 67, 71, 74], 110, b6 - cw + 0.3, 0.2)
drive(cw + 0.2, b6, [G, C, D, G], 0.9, brass=False)
run(sa, [74, 79, 83, 86], 0.06, HONKY, 0.45, 112, hold=2.5)
chord(WT(6, 'along'), HORN, [50, 57, 62, 66], 112, 0.3, 0.25); chord(WT(6, 'along') + 0.32, HORN, [55, 62, 67, 71], 115, 0.6, 0.28)
# ---- STEINWAY: a busy workshop groove; falling glock "tenth", harp ripple "waterproof", piccolo flutter "bug spray"
a7, tn, wp, bg, wd, b7 = S_(7) + 0.05, WT(7, 'tenth'), WT(7, 'waterproof'), WT(7, 'bug'), WT(7, 'wood'), S_(8)
t = a7; i = 0
while t < b7 - 0.05:
    ch = [G, C, D, G, Em, C, D, G][(i // 8) % 8]; e = env(t, a7, b7, 0.1)
    n(t, STR, ch[[0, 2, 1, 2][i % 4]] + 24, 100 if i % 4 == 0 else 80, beat / 2 * 0.4, 0.3 * e)
    if i % 2 == 0: n(t, PIZZ, ch[0] - 12 + (7 if i % 4 == 2 else 0), 105, 0.3, 0.6 * e)
    if i % 4 == 1: d(t, WBLK, 100, 0.32 * e, 0.1)
    if i % 4 == 3: d(t, WBLK2, 100, 0.26 * e, 0.1)
    if i % 8 == 0: d(t, TRI, 90, 0.15 * e, 0.6)
    t += beat / 2; i += 1
tune(a7 + 0.2, [79, 0, 78, 79, 81, 0, 79, 0], beat / 2, CLAR, 0.22, tn - 0.1, 95)
run(tn, [98, 96, 95, 93, 91, 90, 88, 86, 84, 83], 0.05, GLOCK, 0.16, 100)
gliss(wp, wp + 0.6, 67, 98, HARP, 0.14)
for j in range(5): n(bg + j * 0.07, PICC, [91, 93][j % 2], 100, 0.08, 0.16)
chord(wd, STR, [67, 71, 74, 79], 112, 0.3, 0.25); chord(wd, HORN, [55, 62, 67], 110, 0.4, 0.25); n(wd, TIMP, 43, 115, 0.4, 0.5)
# ---- CARE PACKAGE: the HOME motif on celesta + warm strings; stop on "except"; three heavy steps on "three grown men"
a8, ex, we, b8 = S_(8), WT(8, 'except'), WT(8, 'weighs'), S_(9)
pad(a8 + 0.05, ex, [G, Em, C, D], 1.0, beat * 2, STR, 12, 80)
tune(a8 + 0.1, HOME, (ex - a8 - 0.1) / 11, CELESTA, 0.3, ex, 100, 1.6)
tune(a8 + 0.1, HOME, (ex - a8 - 0.1) / 11, FLUTE, 0.16, ex, 90, 1.2)
n(we, BASSOON, 43, 100, 0.4, 0.3); n(we + 0.25, BASSOON, 38, 100, 0.4, 0.3)
for kw, kk in (('three', 31), ('grown', 29), ('men', 26)):
    tw = WT(8, kw); n(tw, TUBA, kk, 120, 0.4, 0.55); n(tw, TIMP, kk + 12, 122, 0.4, 0.6); d(tw, BDRUM, 115, 0.45); chord(tw, PIZZ, [kk + 12, kk + 24], 110, 0.3, 0.3)
# ---- TWIST: suspended tremolo, low drums on "war began", huge minor hit on "banned", factory march, glider swoop, coffins
a9, tw_, wb, bn, fa, gl, wi, co, b9 = S_(9), WT(9, 'twist'), WT(9, 'war'), WT(9, 'banned'), WT(9, 'factory'), WT(9, 'glider'), WT(9, 'wings'), WT(9, 'coffins'), S_(10)
chord(tw_, TREM, [62, 67, 70], 80, wb - tw_ + 0.1, 0.13); n(tw_, HARP, 74, 100, 0.5, 0.3); n(tw_ + 0.25, HARP, 73, 100, 0.8, 0.3)
n(wb, TIMP, 38, 110, 0.4, 0.5); n(wb + beat / 2, TIMP, 38, 100, 0.4, 0.4); troll(wb + beat, bn - 0.02, 38, 0.6)
chord(wb, CELLO, [31, 38], 100, bn - wb, 0.35)
hit(bn, 1.5); chord(bn, BRASS, [31, 43, 50, 55, 58], 125, 0.9, 0.3); chord(bn, TBN, [43, 50, 55], 122, 0.9, 0.25); chord(bn, STR, [55, 58, 62, 67], 115, 0.6, 0.2)
drive(bn + 0.6, b9, [Gm, Eb, Cm, D], 0.85, minor_march=True)
tune(fa, [67, 70, 74, 0, 72, 70, 69, 0], beat / 2, HORN, 0.22, gl - 0.05, 105)
run(gl, [62, 65, 67, 70, 72, 74, 77, 79, 82], (wi - gl + 0.2) / 9, STR, 0.25, 110)
chord(wi, BRASS, [51, 58, 63, 67], 118, 0.6, 0.22); n(wi, FLUTE, 87, 105, 0.5, 0.2)
chord(co, TBN, [36, 43, 48, 51], 115, b9 - co + 0.2, 0.3); n(co, TUBA, 24, 110, b9 - co + 0.2, 0.35); n(co, TIMP, 36, 112, 0.6, 0.5)
# ---- PAYOFF: a roll and rising strings from "company", the HOME motif grand from "parachuting", a final hit on "into"
a10, cm, pr, it_, last = S_(10), WT(10, 'company'), WT(10, 'parachuting'), WT(10, 'into'), B[-1]['words'][-1]['e']
chord(a10, STR, [51, 58, 63], 90, pr - a10, 0.15); n(a10, CELLO, 39, 100, pr - a10, 0.35)
t = cm; i = 0; up = [51, 53, 55, 58, 60, 62, 63, 65, 67, 70, 72, 74]
while t < pr - 0.1: n(t, STR, up[min(i, 11)] + 12, 95, beat * 0.5, 0.15); n(t, CBASS, [39, 41][(i // 4) % 2], 100, beat * 0.4, 0.25); t += beat / 2; i += 1
roll(WT(10, 'war') - 0.1, pr - 0.02, 0.6, v0=45, v1=122); troll(WT(10, 'war'), pr - 0.02, 38, 0.6)
gliss(pr - 0.35, pr, 55, 98, HARP, 0.2)
hit(pr, 1.2); drive(pr + 0.05, it_ - 0.02, [G, C, D, G], 1.0, brass=True)
tune(pr + 0.05, HOME, (it_ - pr - 0.05) / 10, HORN, 0.35, it_, 115, 1.4)
tune(pr + 0.05, HOME, (it_ - pr - 0.05) / 10, TPT, 0.18, it_, 110, 1.2)
tune(pr + 0.05, [k + 12 if k else 0 for k in HOME], (it_ - pr - 0.05) / 10, HONKY, 0.25, it_, 110, 0.9)
chord(pr, CHOIR, [62, 67, 71, 74], 110, it_ - pr, 0.18)
hit(it_, 1.4); chord(it_, BRASS, [43, 55, 62, 67, 71], 125, D_ - it_ + 0.4, 0.3); chord(it_, CHOIR, [62, 67, 71, 74, 79], 115, D_ - it_ + 0.4, 0.22)
chord(it_, STR, [55, 62, 67, 71, 74, 79], 115, D_ - it_ + 0.4, 0.22); n(it_, CELLO, 31, 115, D_ - it_ + 0.4, 0.45)
chord(it_, HONKY, [67, 71, 74, 79], 115, 0.6, 0.3); run(it_ + 0.02, [91, 95, 98, 103], 0.05, CELESTA, 0.2)

mix = reverb(out, SR, 1.6, 0.18)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
