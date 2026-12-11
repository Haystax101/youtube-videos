"""Original hype score for "Olympics in a freezing sea" (music arm: hype). Athens 1896: a driving, triumphant 1890s
brass-band march in B-flat (trumpets, trombones, tuba oom-pah, snare and bass drum, piccolo, tremolo strings; GeneralUser
GS soundfont, as 029 / 031 / 033) over tone-built parts (additive sines only, never noise). Every cue is keyed to the
narration's word times (WT), so it follows the Chatterbox voice when timeline.json is replaced: just re-run. A missing
word (the Chatterbox timeline spells some differently) falls back to its beat's start with a warning, never a crash.
HOOK: snare roll + brass stabs into the hype march from "Olympic"; a cold dissonant STING on "freezing" (high tremolo
cluster, glass celesta seconds, a falling icy glide) and a storm roll (timpani, low brass swell) on "stormy sea".
1896: a trumpet fanfare on "Olympics", the march proper (oom-pah tuba, offbeat brass, snare); a proud horn call on
"Hungary". NO POOL: the band stops dead on "no pool" (a comic tuba "bwomp"), the march restarts on "boat"; a brass hit on
"beach". 13 C: a second cold sting on "thirteen degrees", a rising string/brass swell on "waves ... tall".
GREASE: a squelchy comic bassoon/tuba figure on "smear" and "grease", a sad deflating trombone slide on "barely helps".
MYTH: the march drops to a storybook cue (harp gliss, celesta, pizz, clarinet), a bassoon leap on "jumped", a scrambling
climb on "climbed ... back out"; a STAMP hit on "never" (orchestra hit, bass drum, timpani). RACE: a snare roll and string
swell build from the beat start into "dive" (big hit), a faster racing groove (driving sixteenth strings, double-time
snare, brass melody) through "fight the waves ... eighteen minutes", a triumphant hit and fanfare on "win", cymbals on
"hundred metres". MYSTERY: the band drops to a suspended pad and a two-note question, a timpani roll into "You see".
DANUBE: near-silence, then a soft sad G-minor piano and string pad (no groove, no drums), a low cello on "drowned"; the
rebuild from "decided": a timpani roll and horn line rising into a warm hit on "strong swimmer". WILL TO LIVE: a heroic
string + horn swell, a soft hit on "win". BEAR: a comic galop chase (xylophone, pizz, piccolo, snare), a tuba growl
on "bear", a running scale on "chasing". BANQUET: an elegant E-flat waltz (pizz oom-pah-pah, flute and strings), a
question figure on "asks", a tiny pause and a comic button on "water". POOL: the warm triumphant finale (full band, choir,
strings) building to a hit on "Budapest". CTA: light pizz and glock under the question, a button on "boat" ringing over
the 0.3 s tail.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
import sys, json, os, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000
here = sys.argv[1]
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def _w(s): return s.replace('’', "'").strip('.,!?:;"“”').lower()
def WT(bi, word, n=1, end=False):
    """word time; a word the voice timeline spells differently falls back to the beat start (never a crash)"""
    c = 0; ws = B[bi]['words']
    for w in ws:
        if _w(w['w']) == word.lower():
            c += 1
            if c == n: return w['e'] if end else w['s']
    print(f'score: WARNING word {word!r} (n={n}) not in beat {bi}; using the beat start', file=sys.stderr)
    return ws[0]['s']
D_ = B[-1]['words'][-1]['e'] + 0.3   # the video ends 0.3 s after the last word
T_END = D_ + 0.2
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR))
# GM programs (and a per-instrument trim: the soundfont's samples come at very different levels)
PIANO, CELESTA, GLOCK, VIB, XYL, HARP, STR, TREM, PIZZ, CELLO, CBASS = 0, 8, 9, 11, 13, 46, 48, 44, 45, 42, 43
TPT, TBN, TUBA, HORN, BRASS, CLAR, BASSOON, PICC, FLUTE, TIMP, HIT, CHOIR = 56, 57, 58, 60, 61, 71, 70, 72, 73, 47, 55, 52
TRIM = {PIANO: 0.2, HARP: 0.22, CBASS: 0.3, FLUTE: 0.12, PICC: 0.45, CHOIR: 0.35, TUBA: 1.6, TREM: 2.0, PIZZ: 1.4,
        GLOCK: 1.5, XYL: 0.45, CELLO: 0.6}
SNARE, SNARE2, CRASH, BDRUM, HAT, OHAT, CLAP, TAMB, TRI = 38, 40, 49, 36, 42, 46, 39, 54, 81   # GM percussion (bank 128)
def note(prog, key, vel, dur, bank=0): return F.note(prog, int(key), int(np.clip(vel, 1, 127)), dur, bank=bank)
def put(t, a, g=1.0):
    if t < 0 or t > T_END: return
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s] * g
def n(t, prog, key, vel, dur, g=1.0, bank=0): put(t, note(prog, key, vel, max(0.05, dur), bank), g * (TRIM.get(prog, 1.0) if not bank else 1.0))
def d(t, key, vel=100, g=1.0, dur=0.3): n(t, 0, key, vel, dur, g * (0.35 if key in (HAT, OHAT) else 1.0), bank=128)
def env(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
def hit(t, g=1.0, low=34, crash=True):
    n(t, TIMP, low + 12, 125, 0.9, 0.9 * g); n(t, HIT, low + 24, 112, 0.6, 0.35 * g); d(t, BDRUM, 120, 0.7 * g, 0.6)
    if crash: d(t, CRASH, 108, 0.3 * g, 1.5)
def chord(t, prog, keys, vel, dur, g):
    for k in keys: n(t, prog, k, vel, dur, g)
def run(a, keys, step, prog, g=1.0, vel=100, b=1e9, hold=1.5):
    for j, k in enumerate(keys):
        if k and a + j * step < b - 0.03: n(a + j * step, prog, k, vel, step * hold, g)
def troll(a, b, key, g=1.0, v0=60, v1=122):   # timpani roll crescendo
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); n(t, TIMP, key, v0 + (v1 - v0) * f, 0.2, (0.2 + 0.5 * f) * g); t += 0.075
def sroll(a, b, g=1.0, v0=50, v1=120):   # snare roll crescendo
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); d(t, SNARE, v0 + (v1 - v0) * f, (0.15 + 0.5 * f) * g, 0.1); t += 0.06
def gliss(a, b, lo, hi, prog=HARP, g=0.5, scale=(0, 2, 4, 5, 7, 9, 11), down=False, root=10):   # B-flat major glissando
    ks = [root + 12 * o + s for o in range(10) for s in scale if lo <= root + 12 * o + s <= hi]
    if down: ks = ks[::-1]
    st = (b - a) / max(1, len(ks))
    for j, k in enumerate(ks): n(a + j * st, prog, k, 95, 0.5, g)
# ---- tone-built parts (additive sines, tonal only)
mtof = lambda k: 440.0 * 2 ** ((k - 69) / 12)
def sweep(t, k0, k1, dur, g, curve=1.0, harm=6):   # a pitch glide of a soft tone (icy fall, deflating slide)
    m = int(dur * SR)
    if m < 10: return
    x = np.linspace(0, 1, m) ** curve; ph = np.cumsum(mtof(k0 + (k1 - k0) * x)) / SR
    y = sum(np.sin(2 * np.pi * h * ph) / h ** 1.5 for h in range(1, harm + 1)); e = np.ones(m); k = min(m // 4, int(0.02 * SR))
    e[:k] = np.linspace(0, 1, k); e[-k:] = np.linspace(1, 0, k); put(t, y / 1.6 * e * g)
def drone(a, b, key, g=1.0):   # a low sub drone of sine partials with a slow swell
    if b - a < 0.2: return
    t = np.arange(int((b - a) * SR)) / SR; f = mtof(key)
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.003 * f * t) + 0.25 * np.sin(2 * np.pi * 3.0 * f * t + 1)
    e = np.clip(t / 0.6, 0, 1) * np.clip((b - a - t) / 0.4, 0, 1); put(a, y / 1.8 * e * 0.5 * g)
BPM = 120; beat = 60 / BPM
# chords (B-flat major home key; G minor for the Danube; E-flat for the waltz)
Bb = [34, 50, 53, 58]; Eb = [39, 51, 55, 58]; F_ = [41, 53, 57, 60]; Gm = [43, 50, 55, 58]; Cm = [36, 51, 55, 60]
F7 = [41, 51, 57, 60]; Dm = [38, 50, 53, 57]; D7 = [38, 54, 57, 60]; Ab = [44, 51, 56, 60]
def march(a, b, prog, g=1.0, bar=beat * 4, hats=True, fill=True):
    """the 1890s brass-band hype march: tuba oom on 1 and 3, offbeat brass 'pah' chords, bass drum on 1 and 3, snare on 2
    and 4 (with a ghost note), driving hi-hat eighths and tremolo strings; a snare fill on the last bar's end"""
    t = a; i = 0; st = beat / 2
    while t < b - 0.04:
        e = env(t, a, b, 0.08); ch = prog[(i // 8) % len(prog)]; p = i % 8
        if p in (0, 4): n(t, TUBA, ch[0] - (12 if ch[0] > 40 else 0), 112, beat * 0.8, 0.55 * g * e); d(t, BDRUM, 115, 0.5 * g * e, 0.4)
        if p in (2, 6): d(t, SNARE, 112, 0.42 * g * e, 0.2); d(t, CLAP, 90, 0.18 * g * e, 0.2)
        if p in (1, 3, 5, 7): chord(t, BRASS, [k + 12 for k in ch[1:]], 100, st * 0.6, 0.18 * g * e)
        if p == 7: d(t, SNARE2, 70, 0.15 * g * e, 0.1)
        if hats: d(t, HAT, 95 if i % 2 else 70, 0.5 * g * e, 0.1)
        if p == 0: chord(t, TREM, [k + 12 for k in ch[1:]], 80, bar + 0.1, 0.1 * g * e)
        t += st; i += 1
    if fill and b - a > 1.2:
        for j in range(4): d(b - 0.5 + j * 0.12, SNARE, 90 + 8 * j, 0.35 * g, 0.1)
def race(a, b, prog, g=1.0):
    """the racing groove: driving sixteenth spiccato strings, double-time snare, bass drum on every beat, tuba on the beat"""
    t = a; i = 0; st = beat / 4
    while t < b - 0.03:
        e = env(t, a, b, 0.06); ch = prog[(i // 16) % len(prog)]; f = (t - a) / max(0.1, b - a)
        n(t, STR, ch[[1, 2, 3, 2][i % 4]] + 12, 100 if i % 4 == 0 else 80, st * 0.7, 0.16 * g * e)
        if i % 4 == 0: d(t, BDRUM, 118, 0.5 * g * e, 0.3); n(t, TUBA, ch[0] - (12 if ch[0] > 40 else 0), 115, beat * 0.6, 0.5 * g * e)
        if i % 8 == 4: d(t, SNARE, 118, 0.45 * g * e, 0.2)
        if i % 2 == 1: d(t, SNARE2, 60 + 40 * f, 0.15 * g * e, 0.08)
        if i % 2 == 0: d(t, HAT, 100, 0.45 * g * e, 0.08)
        t += st; i += 1
def fanfare(t, keys, step, g=1.0, prog=TPT, vel=112, hold=1.2):   # a trumpet call doubled by horn an octave down
    run(t, keys, step, prog, 0.6 * g, vel, hold=hold); run(t, [k - 12 if k else 0 for k in keys], step, HORN, 0.35 * g, vel - 5, hold=hold)
def sting_cold(t, g=1.0):   # the freezing sting: a high tremolo cluster, glass celesta seconds, an icy falling glide
    chord(t, TREM, [83, 84, 89, 90], 112, 1.2, 0.3 * g); chord(t, CELESTA, [95, 96, 101], 115, 1.2, 0.55 * g)
    n(t, GLOCK, 102, 110, 1.0, 0.4 * g); n(t, VIB, 89, 110, 1.4, 0.35 * g); sweep(t + 0.05, 96, 79, 0.9, 0.09 * g, 0.7)
    n(t, TIMP, 46, 100, 0.5, 0.3 * g); n(t + 0.02, CELESTA, 108, 110, 1.0, 0.3 * g)   # a glassy top, no cymbal
S_ = lambda i: B[i]['start'] - 0.05
E_ = lambda i: B[i]['words'][-1]['e']

# ---- HOOK: snare roll + brass stabs, the march from "Olympic"; cold STING on "freezing", storm roll on "stormy sea"
ol, bo, du, fr, stm, se = WT(0, 'olympic'), WT(0, 'boat'), WT(0, 'dumping'), WT(0, 'freezing'), WT(0, 'stormy'), WT(0, 'sea')
sroll(0.05, ol - 0.02, 0.8); chord(0.05, TREM, [58, 62, 65], 85, ol, 0.15)
hit(ol, 0.9); chord(ol, BRASS, [58, 62, 65, 70], 120, 0.35, 0.45); fanfare(ol + 0.05, [70, 74, 77, 82], 0.11, 0.8)
march(ol + 0.5, fr - 0.08, [Bb, F_], 1.0, fill=False)
chord(bo, BRASS, [57, 60, 65], 118, 0.25, 0.35); chord(du, BRASS, [56, 60, 63], 118, 0.25, 0.35); n(du, TUBA, 32, 115, 0.3, 0.6)
sting_cold(fr, 1.2)
troll(stm, E_(0) + 0.3, 34, 0.8); chord(stm, BRASS, [46, 49, 52], 95, E_(0) - stm + 0.4, 0.22); drone(stm, S_(1) + 0.4, 22, 0.9)
chord(se, TREM, [58, 61, 64, 67], 100, S_(1) - se + 0.3, 0.2); n(se, CBASS, 34, 115, 1.0, 0.6)
# ---- 1896: fanfare on "Olympics", the march, a proud horn call on "Hungary"
ei, oly, at, hu = WT(1, 'eighteen'), WT(1, 'olympics'), WT(1, 'athens'), WT(1, 'hungary')
hit(S_(1) + 0.02, 0.8); march(S_(1) + 0.1, E_(1) + 0.15, [Bb, Eb, F_, Bb], 1.0)
fanfare(oly - 0.05, [65, 70, 74, 77, 0, 74, 77, 82], 0.13, 0.9)
chord(at, GLOCK, [82, 86, 89], 110, 0.6, 0.3); d(at, CRASH, 85, 0.1, 1.0)
run(hu, [70, 77, 82], 0.16, HORN, 0.55, 112, hold=2); run(hu, [74, 81, 86], 0.16, TPT, 0.35, 110, hold=2)
# ---- NO POOL: the band stops dead on "no pool" (comic tuba bwomp), the march restarts on "boat", a brass hit on "beach"
no_, po, bt2, fa, be = WT(2, 'no'), WT(2, 'pool'), WT(2, 'boat'), WT(2, 'far'), WT(2, 'beach')
chord(no_, BRASS, [58, 62, 65], 120, 0.15, 0.4); d(no_, BDRUM, 115, 0.5, 0.3)
n(po, TUBA, 34, 115, 0.25, 0.7); n(po + 0.22, TUBA, 29, 110, 0.45, 0.7); sweep(po + 0.22, 53, 43, 0.4, 0.06)   # bwomp
march(bt2 - 0.1, be - 0.05, [Bb, Gm, Eb, F_], 0.95)
run(fa, [77, 79, 81, 82], 0.1, PICC, 0.5, 100)
hit(be, 0.8); chord(be, BRASS, [58, 62, 65, 70], 122, 0.6, 0.45); fanfare(be + 0.1, [82, 77, 82], 0.14, 0.7, hold=2)
march(be + 0.5, E_(2) + 0.15, [Bb], 0.7, fill=False)
# ---- 13 C: a second cold sting on "thirteen degrees", a rising swell on "waves ... tall"
th, dg, wa, ta = WT(3, 'thirteen'), WT(3, 'degrees'), WT(3, 'waves'), WT(3, 'tall')
chord(S_(3), TREM, [62, 65, 69], 75, th - S_(3), 0.15); n(S_(3), CBASS, 38, 95, th - S_(3), 0.4)
sting_cold(th, 1.0); sting_cold(dg, 0.7); drone(th, wa, 23, 0.8)
troll(wa, ta, 34, 0.7); chord(wa, TREM, [50, 55, 58], 80, ta - wa, 0.2); chord(wa, BRASS, [46, 50, 55], 90, ta - wa, 0.2)
sweep(wa, 46, 58, ta - wa + 0.1, 0.07, 1.4)
hit(ta, 0.9, 31); chord(ta, BRASS, [55, 58, 62, 67], 120, 0.7, 0.4); chord(ta, TREM, [67, 70, 74], 100, E_(3) - ta + 0.5, 0.2)
# ---- GREASE: a squelchy comic bassoon/tuba figure on "smear" and "grease", a deflating trombone on "barely helps"
sm, gr, co, ba, hp = WT(4, 'smear'), WT(4, 'grease'), WT(4, 'cold'), WT(4, 'barely'), WT(4, 'helps')
t = S_(4) + 0.1; i = 0
while t < ba - 0.1:   # a cheeky staccato oom-pah (lighter: no drums but a woodblock-ish clap)
    e = env(t, S_(4) + 0.1, ba); ch = [Bb, F_][(i // 4) % 2]
    if i % 2 == 0: n(t, TUBA, ch[0] - (12 if ch[0] > 40 else 0), 105, 0.2, 0.5 * e)
    else: chord(t, PIZZ, [k + 12 for k in ch[1:]], 95, 0.15, 0.35 * e)
    if i % 4 == 3: d(t, CLAP, 85, 0.2 * e, 0.1)
    t += beat / 2; i += 1
run(sm, [46, 53, 50, 58], 0.12, BASSOON, 0.55, 105, hold=0.9); sweep(sm + 0.05, 58, 64, 0.2, 0.05)
run(gr, [58, 55, 58, 62], 0.1, BASSOON, 0.5, 105, hold=0.9); sweep(gr, 52, 60, 0.25, 0.06); sweep(gr + 0.3, 60, 50, 0.2, 0.05)
chord(co, TREM, [83, 84], 90, 0.5, 0.15)
sweep(ba, 58, 49, hp - ba + 0.5, 0.08, 1.0); n(ba, TBN, 58, 100, 0.25, 0.5); n(ba + 0.25, TBN, 57, 95, 0.25, 0.45)
n(hp, TBN, 56, 95, 0.25, 0.45); n(hp + 0.25, TBN, 55, 90, 0.7, 0.45)                     # wah-wah-wah-waaah
# ---- MYTH: storybook cue (harp gliss, celesta, pizz, clarinet), a bassoon leap on "jumped", a scramble on "climbed",
# a STAMP hit on "never"
le, am, ju, cl, ou, hi_, pr, ne, ha = (WT(5, 'legend'), WT(5, 'american'), WT(5, 'jumped'), WT(5, 'climbed'), WT(5, 'out'),
    WT(5, 'historians'), WT(5, 'probably'), WT(5, 'never'), WT(5, 'happened'))
gliss(S_(5), le + 0.3, 58, 94, HARP, 0.5); chord(le, CELESTA, [82, 86, 89, 94], 100, 1.0, 0.45)
t = le + 0.2; i = 0
while t < hi_ - 0.1:   # a tiptoeing storybook pizz
    e = env(t, le + 0.2, hi_); ch = [Bb, Eb, Bb, F_][(i // 4) % 4]
    n(t, PIZZ, ch[[1, 3, 2, 3][i % 4]] + 12, 95, 0.2, 0.4 * e)
    if i % 4 == 0: n(t, PIZZ, ch[0] + 12, 100, 0.3, 0.45 * e)
    t += beat / 2; i += 1
run(am, [74, 75, 74, 72, 70], 0.11, CLAR, 0.4, 95)
run(ju, [46, 58, 70], 0.08, BASSOON, 0.5, 110); n(ju + 0.25, XYL, 89, 110, 0.2, 0.5)       # the leap ... splash
run(cl, [58, 60, 62, 63, 65, 67, 69, 70], 0.06, XYL, 0.5, 105); run(cl, [46, 48, 50, 51, 53, 55, 57, 58], 0.06, BASSOON, 0.45, 100)
chord(ou, PIZZ, [58, 62, 65], 110, 0.3, 0.5); n(ou, GLOCK, 94, 105, 0.5, 0.35)
chord(hi_, CLAR, [62, 65, 70], 85, ne - hi_, 0.18); n(pr, BASSOON, 45, 95, 0.3, 0.4)
hit(ne, 1.1, 34, crash=False); chord(ne, STR, [46, 52, 58, 64], 125, 0.25, 0.4); chord(ne, BRASS, [46, 52, 58], 125, 0.3, 0.45)
d(ne, SNARE, 125, 0.6, 0.3); n(ha, TUBA, 34, 105, 0.3, 0.5); n(ha + 0.25, TUBA, 29, 100, 0.5, 0.5)
# ---- RACE: build from the beat start into "dive" (big hit), the racing groove, triumphant hit + fanfare on "win"
dv, fi, mi, wi, hu6, me = WT(6, 'dive'), WT(6, 'fight'), WT(6, 'minutes'), WT(6, 'win'), WT(6, 'hundred'), WT(6, 'metres')
sroll(S_(6), dv - 0.02, 1.0, 60, 125); troll(S_(6), dv - 0.02, 41, 0.7)
chord(S_(6), TREM, [53, 57, 60], 85, dv - S_(6), 0.25); sweep(S_(6), 53, 77, dv - S_(6), 0.06, 1.6)
hit(dv, 1.3, 34); chord(dv, BRASS, [58, 62, 65, 70], 125, 0.4, 0.5)
race(dv + 0.15, wi - 0.04, [Bb, Gm, Eb, F_], 1.0)
for j, k in enumerate([70, 72, 74, 77, 74, 72, 70, 77, 79, 81, 82, 0]):   # a heroic brass line over the race
    if k and fi + j * beat / 2 < wi - 0.1: n(fi + j * beat / 2, TPT, k, 110, beat / 2 * 1.1, 0.4); n(fi + j * beat / 2, HORN, k - 12, 105, beat / 2 * 1.1, 0.25)
chord(mi, BRASS, [57, 60, 65], 118, 0.3, 0.4); d(mi, CRASH, 95, 0.2, 1.0)
hit(wi, 1.4, 34); fanfare(wi, [70, 74, 77, 82, 0, 77, 82], 0.12, 1.1, hold=1.6); chord(wi, CHOIR, [58, 62, 65, 70], 110, E_(6) - wi + 0.6, 0.5)
march(wi + 0.3, E_(6) + 0.2, [Bb, Eb], 1.0, fill=False); chord(hu6, BRASS, [62, 65, 70, 74], 120, 0.4, 0.4); d(me, CRASH, 105, 0.3, 1.5)
# ---- MYSTERY: the band drops to a suspended pad, a two-note question, a timpani roll into "You see"
ho, te, gm, ys = WT(7, 'how'), WT(7, 'teenager'), WT(7, 'grown'), WT(8, 'see')
chord(S_(7) + 0.05, STR, [53, 58, 60, 65], 70, ys - S_(7), 0.2); n(S_(7) + 0.05, CBASS, 34, 85, ys - S_(7), 0.35)
n(ho, CELESTA, 77, 100, 0.5, 0.5); n(ho + 0.35, CELESTA, 84, 100, 0.8, 0.5)
n(te, PIZZ, 70, 95, 0.2, 0.45); n(gm, PIZZ, 58, 95, 0.3, 0.45); n(WT(7, 'cold'), VIB, 89, 95, 0.8, 0.3)
troll(WT(7, 'cold'), ys - 0.02, 41, 0.6, 50, 110)
# ---- DANUBE: near-silence after "see", then a soft sad G-minor piano + string pad; a low cello on "drowned";
# the rebuild from "decided": timpani roll and a rising horn line into a warm hit on "strong swimmer"
wh, dr, da, de, stg, sw = WT(8, 'when'), WT(8, 'drowned'), WT(8, 'danube'), WT(8, 'decided'), WT(8, 'strong'), WT(8, 'swimmer')
n(ys, TIMP, 31, 85, 0.6, 0.3); n(ys, PIANO, 43, 70, 1.5, 0.5)
t = wh; i = 0; arp = [[43, 50, 55, 58, 62, 58, 55, 50], [39, 46, 51, 55, 58, 55, 51, 46], [36, 43, 48, 51, 55, 51, 48, 43], [38, 45, 50, 54, 57, 54, 50, 45]]
while t < de - 0.05:   # a slow broken-chord piano (Gm Eb Cm D)
    e = env(t, wh, de + 0.2, 0.3); a_ = arp[(i // 8) % 4]
    n(t, PIANO, a_[i % 8] + 12, 62 if i % 8 else 72, beat * 1.4, 0.55 * e); t += beat / 2; i += 1
pad = [(wh, dr, [55, 58, 62]), (dr, da + 0.3, [51, 55, 58]), (da + 0.3, de, [50, 54, 57])]
for a_, b_, ks in pad: chord(a_, STR, ks, 55, b_ - a_ + 0.3, 0.18)
for j, k in enumerate([74, 72, 70, 69, 67, 0, 70, 69]):   # a sad high piano melody
    if k and wh + 0.3 + j * beat < de - 0.1: n(wh + 0.3 + j * beat, PIANO, k, 70, beat * 1.2, 0.45)
n(dr, CELLO, 43, 85, da - dr + 0.8, 0.45); n(da, CELLO, 39, 80, 1.2, 0.4)
troll(de, stg - 0.02, 34, 0.6, 50, 115); run(de, [58, 62, 65, 70], (stg - de) / 4, HORN, 0.5, 105, hold=1.3)
chord(de, STR, [58, 62, 65], 80, stg - de, 0.2)
hit(stg, 0.9, 34); chord(stg, BRASS, [58, 62, 65, 70], 115, 0.6, 0.4); chord(stg, STR, [58, 62, 65, 70, 74], 105, E_(8) - stg + 0.6, 0.25)
fanfare(sw, [70, 77, 82], 0.15, 0.7, hold=2)
# ---- WILL TO LIVE: a heroic string + horn swell (the march back, lighter), a soft hit on "win"
li, cm9, wn = WT(9, 'live'), WT(9, 'completely'), WT(9, 'win')
march(S_(9) + 0.1, wn - 0.05, [Bb, Eb, Gm, F_], 0.75, hats=False)
chord(li, STR, [58, 62, 65, 70], 100, wn - li + 0.3, 0.22); n(li, HORN, 65, 105, cm9 - li + 0.2, 0.45); n(cm9, HORN, 70, 110, wn - cm9 + 0.2, 0.45)
hit(wn, 0.8, 34); chord(wn, BRASS, [58, 62, 65, 70], 118, 0.5, 0.4)
# ---- BEAR: a comic galop chase (xylophone, pizz, piccolo, snare), a tuba growl on "bear", a running scale on "chasing"
lk, rc, br, ch10 = WT(10, 'like'), WT(10, 'race'), WT(10, 'bear'), WT(10, 'chasing')
t = S_(10) + 0.1; i = 0; st = 60 / 150 / 2
while t < E_(10) + 0.2:   # galop: oom-pah at 150 bpm
    e = env(t, S_(10) + 0.1, E_(10) + 0.2, 0.08); ch = [Bb, F_][(i // 4) % 2]
    if i % 2 == 0: n(t, TUBA, ch[0] - (12 if ch[0] > 40 else 0), 110, st * 0.8, 0.5 * e); d(t, BDRUM, 105, 0.35 * e, 0.2)
    else: chord(t, PIZZ, [k + 12 for k in ch[1:]], 100, 0.12, 0.35 * e); d(t, SNARE, 95, 0.3 * e, 0.1)
    n(t, XYL, [82, 86, 89, 86, 84, 81, 77, 81][i % 8], 100, 0.12, 0.4 * e)
    t += st; i += 1
run(rc, [82, 84, 86, 87, 89], 0.07, PICC, 0.5, 100)
n(br, TUBA, 22, 120, 0.6, 0.9); n(br, TBN, 34, 118, 0.5, 0.5); sweep(br, 34, 30, 0.5, 0.08, 1.0)   # growl
run(ch10, [70, 72, 74, 75, 77, 79, 81, 82, 84, 86], 0.045, XYL, 0.5, 110); run(ch10, [58, 62, 65, 70], 0.09, PICC, 0.45, 100)
chord(E_(10), BRASS, [58, 62, 65], 118, 0.2, 0.35); d(E_(10), CRASH, 90, 0.18, 0.8)
# ---- BANQUET: an elegant E-flat waltz (pizz oom-pah-pah, flute, strings), a question on "asks", a button on "water"
di, cp, ak, sw11, an, wt = WT(11, 'dinner'), WT(11, 'crown'), WT(11, 'asks'), WT(11, 'swim'), WT(11, 'answer'), WT(11, 'water')
gliss(S_(11), di + 0.2, 63, 99, HARP, 0.45, root=3); n(di, GLOCK, 99, 100, 0.8, 0.3)
t = di; i = 0; wb = 60 / 150
while t < an - 0.15:   # 3/4 waltz: bass on 1, chord on 2 and 3
    e = env(t, di, an - 0.1, 0.1); ch = [Eb, Bb, Ab, Bb][(i // 3) % 4]
    if i % 3 == 0: n(t, CBASS, ch[0] + 12, 95, wb * 0.9, 0.5 * e); n(t, CELLO, ch[0] + 12, 85, wb * 0.9, 0.25 * e)
    else: chord(t, PIZZ, [k + 12 for k in ch[1:]], 85, 0.2, 0.32 * e)
    t += wb; i += 1
for j, k in enumerate([70, 75, 79, 82, 0, 80, 79, 77, 75, 0, 74, 75]):   # an elegant flute line
    if k and di + 0.1 + j * wb < an - 0.2: n(di + 0.1 + j * wb, FLUTE, k + 12, 90, wb * 1.1, 0.4)
chord(di, STR, [63, 67, 70], 70, an - di, 0.12)
run(ak, [79, 82], 0.25, CLAR, 0.4, 95, hold=1.4); n(sw11, VIB, 86, 100, 0.6, 0.25)
n(an, PIZZ, 63, 90, 0.2, 0.35)                                                        # a tiny pause before the punchline
chord(wt, PIZZ, [51, 58, 63, 67], 120, 0.3, 0.55); n(wt, GLOCK, 99, 110, 0.6, 0.35); n(wt, TIMP, 39, 110, 0.4, 0.45)
chord(wt + 0.25, BRASS, [63, 67, 70], 112, 0.2, 0.35); d(wt + 0.25, CRASH, 85, 0.15, 0.8)
# ---- POOL: the warm triumphant finale (full band, choir, strings) building to a hit on "Budapest"
bo12, fz, gu, ds, fm, pl, bu = (WT(12, 'boy'), WT(12, 'froze'), WT(12, 'grew'), WT(12, 'design'), WT(12, 'famous'), WT(12, 'pool'), WT(12, 'budapest'))
chord(S_(12), STR, [58, 62, 65], 75, gu - S_(12), 0.18); n(S_(12), HORN, 58, 90, gu - S_(12), 0.3); sting_cold(fz, 0.35)
march(gu - 0.05, bu - 0.05, [Bb, Eb, F_, Bb], 1.0); chord(gu, CHOIR, [58, 62, 65, 70], 95, bu - gu, 0.35)
fanfare(ds, [70, 74, 77, 82, 0, 81, 82, 86], 0.14, 0.8)
chord(pl, STR, [65, 70, 74, 77], 105, bu - pl + 0.3, 0.25); troll(pl, bu - 0.02, 34, 0.5, 70, 120)
hit(bu, 1.3, 34); chord(bu, BRASS, [58, 62, 65, 70, 74], 125, 0.9, 0.5); chord(bu, CHOIR, [58, 62, 65, 70], 115, E_(12) - bu + 1.0, 0.45)
chord(bu, TREM, [70, 74, 77, 82], 110, S_(13) - bu + 0.4, 0.25); n(bu, GLOCK, 94, 110, 0.8, 0.4)
# ---- CTA: light pizz and glock under the question, a button on "boat" ringing over the tail
wo, jp, bt13 = WT(13, 'would'), WT(13, 'jumped'), WT(13, 'boat')
t = wo; i = 0
while t < bt13 - 0.05:
    e = env(t, wo, bt13); ch = [Bb, Eb][(i // 4) % 2]
    n(t, PIZZ, ch[[1, 2, 3, 2][i % 4]] + 12, 95, 0.2, 0.4 * e); d(t, HAT, 80, 0.3 * e, 0.08); t += beat / 2; i += 1
run(jp, [70, 77, 82], 0.08, XYL, 0.45, 105)
chord(bt13, PIZZ, [46, 58, 62, 65, 70], 120, 0.4, 0.6); chord(bt13, BRASS, [58, 62, 65, 70], 115, 0.35, 0.4)
n(bt13, GLOCK, 94, 110, 0.8, 0.4); n(bt13, TIMP, 46, 112, 0.5, 0.5); d(bt13, CRASH, 85, 0.15, 1.0)

mix = reverb(out, SR, 1.6, 0.15)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('music RMS per beat (dB):', ' '.join(f'{i}:{db(mix[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
