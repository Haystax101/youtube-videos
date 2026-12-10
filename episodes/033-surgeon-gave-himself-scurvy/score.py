"""Original suspense score for "This surgeon gave himself scurvy on purpose" (music arm: suspense). A 1939 hospital
thriller: a clock-like pizzicato ostinato in D minor with a woodblock tick, tremolo and low string pads (GeneralUser GS
soundfont, as 029 / 031) over a tone-built sub drone (additive sines, tonal only, no noise), timpani, celesta and
glockenspiel colour, clarinet and bassoon for the period and the comic moments. Every cue is keyed to the narration's
word times (WT), so it follows the Chatterbox voice when timeline.json is replaced: just re-run. A missing word (the
Chatterbox timeline spells some differently) falls back to its beat's start with a warning, never a crash.
DAY COUNTER: on every time label (DAY 1, DAY 41, DAY 90, DAY 161, MONTH 6, DAY 192) a ticking motif: three woodblock
ticks and a celesta/glock bell figure, a step higher and more urgent each time (DAY 192 lands in D major).
HOOK: tremolo + drone, the tick-tock ostinato, a timpani roll from "about" into a STING on "scurvy" (orchestra hit,
diminished tremolo cluster), a sly bassoon wink on "on purpose".
SETTING (1939): a soft stab and a clarinet period figure, the ostinato with a two-note question on "healing wound".
DAY 1: the drive; a pizz stab down on "cut", bouncy bassoon on "teenagers", a comic freeze-stab on "caught", a sly
falling clarinet on "orange juice".
DIET: a playful pizz march, a bassoon note per food climbing; tremolo strings turn serious on "operating".
DAY 41: a hollow low chord on "no vitamin", the ostinato thins; an ironic bright celesta chord on "feel fine".
DAY 90: a sharp spiccato stab on "cuts", a warm (false-hope) major resolve on "healed perfectly".
TIRED: the ostinato drags and sags in pitch on "tiredness"; on "treadmill" a running ostinato that speeds up; a stumble
(falling run) on "collapse", a timpani thud + low hit on "pass", a falling harp glissando on "out".
DAY 161: high tremolo, dissonant celesta plinks on "tiny", "bleeds", "hairs", "legs".
MONTH 6: the most urgent tick, a stab on "cut ... again", then NEAR-SILENCE from "ten" (one very quiet high harmonic)
until "hasn't", a dark low hit there and a dissonant chord on "all".
MYSTERY: a sparse two-note celesta question, a timpani roll + string swell into "You see".
EXPLAINER: a curious bouncy pizz/bassoon/clarinet groove with woodblock; a harp glissando closing on "glues ... shut",
a tonal boing on "collagen", the groove winds down (a falling sweep, a slowing ostinato) on "can't make" (the conveyor
stopping), a dull thunk on "without".
ANALOGY: pizz notes stacking up on "building", "brick", "wall"; a hollow chord on "mortar"; a tumbling descending run,
timpani and cymbal on "nothing holds".
FIX (DAY 192): celesta drip plinks from "drip", a warm D-major string and horn swell from "healing" (the resolve).
PAYOFF: a light comic D-major pizz bounce with clarinet, a vibraphone + celesta clink on "right idea", a button on "along".
CTA: soft pizz under the question: an up note on "genius", a down note on "reckless", a comic button on "comments"
ringing over the 0.3 s tail.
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
CELESTA, GLOCK, MBOX, XYL, HARP, STR, TREM, PIZZ, CELLO, CBASS = 8, 9, 10, 13, 46, 48, 44, 45, 42, 43
HORN, MUTE, CLAR, BASSOON, TIMP, HIT, WOOD = 60, 59, 71, 70, 47, 55, 115
TRIM = {XYL: 0.2, HARP: 0.3, CBASS: 0.3, WOOD: 0.22, TREM: 2.0}
SNARE, CRASH, WBLK, WBLK2, BDRUM, TRI = 38, 49, 76, 77, 35, 81   # GM percussion (bank 128)
def note(prog, key, vel, dur, bank=0): return F.note(prog, int(key), int(np.clip(vel, 1, 127)), dur, bank=bank)
def put(t, a, g=1.0):
    if t < 0 or t > T_END: return
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s] * g
def n(t, prog, key, vel, dur, g=1.0, bank=0): put(t, note(prog, key, vel, max(0.05, dur), bank), g * (TRIM.get(prog, 1.0) if not bank else 1.0))
def d(t, key, vel=100, g=1.0, dur=0.3): n(t, 0, key, vel, dur, g * (0.3 if key in (WBLK, WBLK2) else 1.0), bank=128)
def env(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
def hit(t, g=1.0, low=26, crash=True):
    n(t, TIMP, low + 12, 125, 0.9, 0.9 * g); n(t, HIT, low + 24, 112, 0.6, 0.3 * g); d(t, BDRUM, 120, 0.6 * g, 0.6)
    if crash: d(t, CRASH, 108, 0.25 * g, 1.5)
def chord(t, prog, keys, vel, dur, g):
    for k in keys: n(t, prog, k, vel, dur, g)
def run(a, keys, step, prog, g=1.0, vel=100, b=1e9, hold=1.5):
    for j, k in enumerate(keys):
        if a + j * step < b - 0.03: n(a + j * step, prog, k, vel, step * hold, g)
def troll(a, b, key, g=1.0, v0=60, v1=122):   # timpani roll crescendo
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); n(t, TIMP, key, v0 + (v1 - v0) * f, 0.2, (0.2 + 0.5 * f) * g); t += 0.075
def gliss(a, b, lo, hi, prog=HARP, g=0.5, scale=(0, 2, 3, 5, 7, 8, 10), down=False, root=2):   # D-minor glissando
    ks = [root + 12 * o + s for o in range(10) for s in scale if lo <= root + 12 * o + s <= hi]
    if down: ks = ks[::-1]
    st = (b - a) / max(1, len(ks))
    for j, k in enumerate(ks): n(a + j * st, prog, k, 95, 0.5, g)
# ---- tone-built parts (additive sines, tonal only)
mtof = lambda k: 440.0 * 2 ** ((k - 69) / 12)
def drone(a, b, key, g=1.0):   # a dark sub drone: a few sine partials of a low note, slow swell and a slight beating
    if b - a < 0.2: return
    t = np.arange(int((b - a) * SR)) / SR; f = mtof(key)
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.003 * f * t) + 0.25 * np.sin(2 * np.pi * 3.0 * f * t + 1) + 0.12 * np.sin(2 * np.pi * 4.01 * f * t)
    e = np.clip(t / 0.6, 0, 1) * np.clip((b - a - t) / 0.4, 0, 1) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.25 * t))
    put(a, y / 1.9 * e * 0.5 * g)
def sweep(t, k0, k1, dur, g, curve=1.0, harm=6):   # a pitch glide of a soft tone (boing, wind-down)
    m = int(dur * SR)
    if m < 10: return
    x = np.linspace(0, 1, m) ** curve; ph = np.cumsum(mtof(k0 + (k1 - k0) * x)) / SR
    y = sum(np.sin(2 * np.pi * h * ph) / h ** 1.5 for h in range(1, harm + 1)); e = np.ones(m); k = min(m // 4, int(0.02 * SR))
    e[:k] = np.linspace(0, 1, k); e[-k:] = np.linspace(1, 0, k); put(t, y / 1.6 * e * g)
BPM = 96; beat = 60 / BPM
# chords (D minor home key)
Dm = [38, 45, 50, 53]; Gm = [43, 46, 50]; A7 = [45, 49, 52, 55]; Bb = [46, 50, 53]; F_ = [41, 45, 48]; C = [48, 52, 55]
Edim = [40, 43, 46]; D_maj = [38, 45, 50, 54]; G = [43, 47, 50]; A = [45, 49, 52]
def tick(a, b, prog, g=1.0, pat=(0, 2, 1, 2), step=beat / 2, wood=True, bass=True, sag=0.0, accel=0.0):
    """the clock-like pizzicato ostinato in eighths (root-fifth-third-fifth), a woodblock tick-tock on the beats, contrabass
    on the bar. sag = semitones the pitch droops by the end (tiredness); accel = how much faster it gets (0..0.6)"""
    t = a; i = 0
    while t < b - 0.04:
        f = (t - a) / max(0.1, b - a); ch = prog[(i // 8) % len(prog)]; e = env(t, a, b, 0.1); dr = -int(round(sag * f))
        n(t, PIZZ, ch[pat[i % 4] % len(ch)] + 12 + dr, 100 if i % 4 == 0 else 82, 0.25, 0.42 * g * e)
        if wood and i % 2 == 0: d(t, WBLK if i % 4 == 0 else WBLK2, 90, 0.5 * g * e, 0.1)
        if bass and i % 8 == 0: n(t, CBASS, ch[0] - 12 + dr, 100, beat * 2, 0.5 * g * e)
        t += step * (1 - accel * f); i += 1
def pad(a, b, prog, g=1.0, bar=beat * 4, inst=TREM, up=12, vel=80):   # low string pad (tremolo by default) + cello
    t = a; i = 0
    while t < b - 0.1:
        ch = prog[i % len(prog)]; dd = min(bar, b - t) + 0.3; chord(t, inst, [k + up for k in ch[-3:]], vel, dd, 0.12 * g)
        n(t, CELLO, ch[0], 90, dd, 0.3 * g); t += bar; i += 1
LVL = [0]
def counter(t, lvl, major=False):   # the DAY counter: three ticks + a bell figure, a step higher each label
    r = 74 + [0, 2, 3, 5, 7, 7][lvl]; g = 0.8 + 0.08 * lvl
    for j in range(3): d(t + j * 0.13, WBLK if j < 2 else WBLK2, 100 + 5 * lvl, 0.9 * g, 0.1)
    fig = [r, r + 3, r + 7] if not major else [r - 2, r + 2, r + 5, r + 10]
    run(t + 0.4, fig, 0.1, CELESTA, 0.55 * g, 105, hold=3); run(t + 0.4, fig, 0.1, GLOCK, 0.22 * g, 100, hold=3)
    n(t, TIMP, 38 + (lvl if lvl < 5 else 0), 110, 0.5, 0.35 * g)
S_ = lambda i: B[i]['start'] - 0.05
E_ = lambda i: B[i]['words'][-1]['e']
LAB = {2: 0, 4: 1, 5: 2, 7: 3, 8: 4, 12: 5}   # beat -> counter level (DAY 1, 41, 90, 161, MONTH 6, DAY 192)
for bi, lv in LAB.items(): counter(B[bi]['start'] - 0.12, lv, major=(lv == 5))

# ---- HOOK: tremolo + drone, tick-tock ostinato, timpani roll from "about" into the STING on "scurvy", bassoon wink
sg, bo, ab, sc, pu, b1 = WT(0, 'surgeon'), WT(0, 'boston'), WT(0, 'about'), WT(0, 'scurvy'), WT(0, 'purpose'), S_(1)
drone(0.0, b1 + 0.3, 26, 1.0); chord(0.02, TREM, [62, 65, 69], 85, sc, 0.18); n(0.02, CELLO, 38, 95, sc, 0.35)
tick(0.05, ab, [Dm, Dm], 0.9)
run(sg, [74, 77], 0.18, CELESTA, 0.4, 100, hold=3); run(bo, [76, 73], 0.18, CELESTA, 0.4, 100, hold=3)
troll(ab, sc - 0.02, 38, 0.8)
chord(ab, TREM, [62, 65, 68, 71], 90, sc - ab, 0.16)                                   # rising tension cluster
hit(sc, 1.3, 26); chord(sc, TREM, [62, 65, 68, 71, 74], 120, pu - sc + 0.4, 0.25); chord(sc, STR, [50, 56, 62, 68], 120, 0.5, 0.25)
n(sc, CBASS, 26, 120, 1.2, 0.8)
n(pu - 0.12, BASSOON, 45, 100, 0.12, 0.5); n(pu + 0.05, BASSOON, 38, 105, 0.35, 0.55)    # the sly wink "on pur-POSE"
n(pu + 0.05, PIZZ, 62, 110, 0.3, 0.5)
# ---- SETTING (1939): soft stab, clarinet period figure, ostinato, a two-note question on "healing wound"
ni, dc, mi, bt, he, wo = WT(1, 'nineteen'), WT(1, 'doctors'), WT(1, 'missing'), WT(1, 'but'), WT(1, 'healing'), WT(1, 'wound')
chord(ni, PIZZ, [50, 57, 62, 65], 110, 0.4, 0.45); n(ni, TIMP, 38, 105, 0.5, 0.4); n(ni + 0.02, GLOCK, 86, 100, 0.6, 0.25)
for j, k in enumerate([69, 70, 69, 67, 65, 0, 64, 65]):   # a 1930s clarinet turn
    if k and ni + 0.4 + j * beat / 2 < dc: n(ni + 0.4 + j * beat / 2, CLAR, k, 95, beat / 2 * 1.2, 0.35)
tick(dc - 0.05, bt, [Dm, Gm, Dm, A7], 0.85); pad(dc - 0.05, E_(1) + 0.2, [Dm, Gm], 0.8)
drone(dc, E_(1) + 0.3, 26, 0.7)
n(mi, CELESTA, 77, 100, 0.5, 0.35)
n(he, CELESTA, 74, 100, 0.4, 0.45); n(wo, CELESTA, 80, 100, 0.8, 0.45); n(wo, TREM, 56, 90, 0.8, 0.2)   # question (tritone)
# ---- DAY 1: drive, pizz stab down on "cut", bouncy bassoon on "teenagers", comic freeze-stab on "caught", sly clarinet
ct, fr, tw, te, ca, oj = WT(2, 'cut'), WT(2, 'fruit'), WT(2, 'two'), WT(2, 'teenagers'), WT(2, 'caught'), WT(2, 'orange')
tick(S_(2) + 0.45, ca - 0.05, [Dm, Bb, Gm, A7], 1.0); pad(S_(2) + 0.45, ca, [Dm, Bb], 0.8)
run(ct, [74, 69, 62], 0.07, PIZZ, 0.55, 115); n(ct, CBASS, 26, 115, 0.5, 0.6)
n(fr, PIZZ, 81, 105, 0.2, 0.35); n(WT(2, 'vegetable'), PIZZ, 79, 105, 0.2, 0.35)
run(te, [50, 57, 53, 57, 50], 0.12, BASSOON, 0.45, 100, hold=0.9)
chord(ca, STR, [62, 65, 68, 71], 122, 0.18, 0.35); n(ca, TIMP, 38, 120, 0.3, 0.6); d(ca, CRASH, 90, 0.12, 0.8)   # freeze!
run(oj, [77, 76, 74, 73, 70, 69], 0.11, CLAR, 0.35, 95, hold=1.1)                       # sneaking away
n(oj, PIZZ, 45, 90, 0.2, 0.4); n(oj + 0.33, PIZZ, 41, 90, 0.2, 0.4)
# ---- DIET: playful pizz march, a bassoon note per food, tremolo turns serious on "operating"
cr, ch_, eg, co, op, pa = WT(3, 'crackers'), WT(3, 'cheese'), WT(3, 'eggs'), WT(3, 'chocolate'), WT(3, 'operating'), WT(3, 'patients')
tick(S_(3), op - 0.05, [F_, C, Dm, A7], 0.8, pat=(0, 1, 2, 1))
for j, w_ in enumerate((cr, ch_, eg, co)): n(w_, BASSOON, 53 + [0, 2, 4, 7][j], 105, 0.25, 0.5); n(w_, XYL, 77 + [0, 2, 4, 7][j], 100, 0.2, 0.6)
pad(op - 0.05, E_(3) + 0.2, [Dm, Gm], 1.1, inst=TREM); n(op, TIMP, 38, 110, 0.4, 0.45)
tick(op, E_(3) + 0.15, [Dm, Gm], 0.7, wood=False)
drone(op, E_(3) + 0.3, 26, 0.8)
# ---- DAY 41: hollow low chord on "no vitamin", thin ostinato; ironic bright celesta chord on "feel fine"
no_, fe, fi = WT(4, 'no'), WT(4, 'feel'), WT(4, 'fine')
tick(S_(4) + 0.45, no_, [Dm], 0.8)
chord(no_, STR, [38, 45, 50], 90, fe - no_, 0.25); drone(no_, fe, 26, 1.0); n(no_, CELESTA, 86, 100, 0.8, 0.3)
tick(no_ + 0.3, fe - 0.05, [Dm, Edim], 0.5, wood=True, bass=False)
chord(fi, CELESTA, [74, 78, 81, 86], 105, 0.8, 0.35); chord(fi, PIZZ, [50, 54, 57, 62], 110, 0.3, 0.45)   # "fine" (D major, ironic)
n(fi + 0.25, BASSOON, 45, 95, 0.3, 0.35)
# ---- DAY 90: sharp spiccato stab on "cuts", false-hope warm major resolve on "healed perfectly"
cu, bk, hd, pf = WT(5, 'cuts'), WT(5, 'back'), WT(5, 'healed'), WT(5, 'perfectly')
tick(S_(5) + 0.45, hd - 0.05, [Dm, Gm, A7, Dm], 0.9); pad(S_(5) + 0.45, hd, [Dm, A7], 0.8)
chord(cu, STR, [74, 77, 81], 122, 0.12, 0.4); n(cu, PIZZ, 86, 120, 0.2, 0.45); n(cu, TIMP, 38, 115, 0.3, 0.5)
chord(hd, STR, [62, 66, 69, 74], 95, E_(5) - hd + 0.4, 0.22); n(hd, HORN, 57, 95, E_(5) - hd + 0.3, 0.3); n(hd, CELLO, 38, 95, E_(5) - hd + 0.4, 0.35)
run(pf, [78, 81, 86], 0.09, CELESTA, 0.4, 100, hold=3)
# ---- TIRED: ostinato drags and sags on "tiredness"; running ostinato speeding up on "treadmill"; stumble, thud, fall
ti, tr, cl, ps, ou = WT(6, 'tiredness'), WT(6, 'treadmill'), WT(6, 'collapse'), WT(6, 'pass'), WT(6, 'out')
tick(S_(6), tr - 0.05, [Dm, Gm], 0.8, step=beat / 2 * 1.3, sag=3)
sweep(ti, 62, 55, 0.9, 0.12, 1.0)                                                         # a sagging yawn
drone(ti, cl, 26, 0.8)
t = tr; i = 0
while t < cl - 0.03:   # running: sixteenth pizz, accelerating and rising, woodblock steps
    f = (t - tr) / max(0.1, cl - tr); n(t, PIZZ, [62, 65, 69, 65][i % 4] + int(f * 4), 100, 0.15, 0.4); d(t, WBLK if i % 2 else WBLK2, 85, 0.35, 0.08)
    if i % 4 == 0: n(t, CBASS, 38 + int(f * 4), 105, 0.3, 0.5)
    t += 0.15 - 0.06 * f; i += 1
chord(tr, TREM, [62, 65, 69], 90, cl - tr, 0.2)
run(cl, [81, 77, 74, 72, 69, 65, 62, 57], 0.06, PIZZ, 0.5, 112); run(cl, [69, 65, 62, 57], 0.12, BASSOON, 0.4, 105)   # stumble
hit(ps, 1.0, 26, crash=False); n(ps, CBASS, 26, 120, 1.0, 0.7)
gliss(ou, ou + 0.6, 50, 86, HARP, 0.5, down=True); sweep(ou + 0.1, 74, 50, 0.7, 0.1, 0.7)
# ---- DAY 161: high tremolo, dissonant celesta plinks on "tiny", "bleeds", "hairs", "legs"
sk, ro, sa = WT(7, 'skin'), WT(7, 'rough'), WT(7, 'sandpaper')
pad(S_(7) + 0.45, E_(7) + 0.2, [Gm, Edim, Dm, A7], 1.0, inst=TREM, up=24, vel=75); drone(S_(7) + 0.4, E_(7) + 0.3, 26, 0.9)
tick(S_(7) + 0.45, E_(7) + 0.1, [Gm, Edim], 0.6)
n(ro, CBASS, 31, 110, 0.4, 0.5); n(sa, CELLO, 44, 100, 0.6, 0.35)
for j, w_ in enumerate(('tiny', 'bleeds', 'hairs', 'legs')): n(WT(7, w_), CELESTA, [87, 86, 88, 85][j], 105, 0.6, 0.45); n(WT(7, w_), GLOCK, [99, 98, 100, 97][j], 90, 0.4, 0.12)
# ---- MONTH 6: urgent ostinato, stab on "cut", then NEAR-SILENCE from "ten" to "hasn't", dark hit, dissonant chord on "all"
c8, ag, tn, hs, al = WT(8, 'cut'), WT(8, 'again'), WT(8, 'ten'), WT(8, 'hasn\'t'), WT(8, 'all')
tick(S_(8) + 0.45, tn - 0.2, [Dm, A7], 1.0, step=beat / 2 * 0.85); pad(S_(8) + 0.45, tn - 0.25, [Dm, Bb], 1.0)
chord(c8, STR, [74, 77, 80], 122, 0.12, 0.4); n(c8, TIMP, 38, 118, 0.3, 0.5); n(ag, PIZZ, 50, 110, 0.25, 0.45)
n(tn - 0.05, TREM, 93, 60, hs - tn, 0.08)                                                 # one very quiet high harmonic
hit(hs, 0.9, 26, crash=False); chord(hs, TREM, [50, 56, 59, 62], 110, E_(8) - hs + 0.5, 0.25); drone(hs, E_(8) + 0.5, 26, 1.2)
chord(al, STR, [49, 55, 62, 68], 112, 0.8, 0.28); n(al, CBASS, 25, 115, 0.9, 0.6)
# ---- MYSTERY: sparse two-note celesta question, timpani roll + string swell into "You see"
so, wh, cs, ys = WT(9, 'so'), WT(9, 'why'), WT(9, 'closing'), WT(10, 'see')
drone(so, ys, 26, 0.7); n(wh, CELESTA, 76, 100, 0.5, 0.45); n(wh + 0.35, CELESTA, 80, 100, 0.7, 0.45)
n(WT(9, 'stop'), PIZZ, 62, 95, 0.2, 0.4); n(cs, CELESTA, 81, 100, 0.6, 0.4)
troll(cs, ys - 0.02, 38, 0.6, 50, 115); chord(cs, STR, [57, 62, 65, 69], 80, ys - cs, 0.18)
# ---- EXPLAINER: curious bouncy groove; harp gliss on "glues ... shut", boing on "collagen", wind-down on "can't make"
yo, gl, sh, cg, cn, mk, wo10 = WT(10, 'you'), WT(10, 'glues'), WT(10, 'shut'), WT(10, 'collagen'), WT(10, "can't"), WT(10, 'make'), WT(10, 'without')
n(yo, TIMP, 38, 105, 0.4, 0.4); chord(yo, PIZZ, [50, 57, 62], 110, 0.3, 0.45)
t = ys + 0.2; i = 0
while t < cn - 0.05:   # bouncy: staccato bassoon bass, pizz off-beats, woodblock
    e = env(t, ys + 0.2, cn); ch = [F_, C, Dm, C][(i // 4) % 4]
    if i % 2 == 0: n(t, BASSOON, ch[0], 95, beat * 0.3, 0.45 * e)
    else: chord(t, PIZZ, [k + 12 for k in ch], 95, 0.2, 0.25 * e)
    if i % 4 == 1: d(t, WBLK, 85, 0.35 * e, 0.08)
    t += beat / 2; i += 1
for j, k in enumerate([72, 74, 76, 77, 76, 74, 72, 0, 69, 72]):   # a curious clarinet line
    if k and ys + 0.3 + j * beat / 2 < gl - 0.05: n(ys + 0.3 + j * beat / 2, CLAR, k, 95, beat / 2 * 1.1, 0.3)
gliss(gl, sh + 0.1, 53, 86, HARP, 0.5, scale=(0, 2, 4, 5, 7, 9, 11), root=5)            # the fibres zip the cut shut
chord(sh + 0.12, CELESTA, [77, 81, 84], 100, 0.5, 0.35)
sweep(cg, 60, 76, 0.16, 0.18); sweep(cg + 0.16, 76, 68, 0.14, 0.15); sweep(cg + 0.3, 72, 64, 0.25, 0.1)   # boing
n(cg, XYL, 84, 105, 0.2, 0.5)
sweep(cn, 72, 48, mk - cn + 0.5, 0.14, 0.8)                                              # the conveyor winding down
t = cn; j = 0
while t < wo10 - 0.05:   # the groove slowing, sagging
    f = (t - cn) / max(0.1, wo10 - cn); n(t, PIZZ, [65, 60, 62, 57][j % 4] - int(f * 3), 85, 0.2, 0.35 * (1 - 0.5 * f)); t += beat / 2 * (1 + 1.2 * f); j += 1
n(wo10, TIMP, 33, 110, 0.4, 0.45); n(wo10, CBASS, 33, 105, 0.6, 0.5)                       # a dull thunk
chord(WT(10, 'vitamin', 1), CELESTA, [74, 77, 81], 95, 0.8, 0.3)
# ---- ANALOGY: pizz stacking up on "building", "brick", "wall"; hollow chord on "mortar"; tumble on "nothing holds"
bl, br, wl, mo, bs, no11, ho = WT(11, 'building'), WT(11, 'brick'), WT(11, 'wall'), WT(11, 'mortar'), WT(11, 'bricks'), WT(11, 'nothing'), WT(11, 'holds')
tick(S_(11), no11 - 0.05, [Dm, Bb, F_, C], 0.7, pat=(0, 1, 2, 3))
for j, w_ in enumerate((bl, br, wl)): n(w_, PIZZ, 62 + [0, 5, 9][j], 110, 0.25, 0.5); n(w_, XYL, 74 + [0, 5, 9][j], 100, 0.2, 0.5)
chord(mo, STR, [50, 57, 62], 85, 0.9, 0.25); n(mo, CELLO, 38, 95, 0.9, 0.35)              # hollow (no third)
n(bs, PIZZ, 74, 100, 0.2, 0.4); n(WT(11, 'there'), PIZZ, 77, 100, 0.2, 0.4)
n(no11 - 0.05, TREM, 81, 70, ho - no11 + 0.05, 0.15)                                        # the wobble
run(ho, [86, 81, 77, 74, 69, 65, 62, 57, 53, 50], 0.055, XYL, 0.6, 110); hit(ho + 0.35, 0.8, 26)
# ---- FIX (DAY 192): celesta drip plinks from "drip"; warm D-major string + horn swell from "healing"
dp, ve, hl, nm = WT(12, 'drip'), WT(12, 'veins'), WT(12, 'healing'), WT(12, 'normally')
pad(S_(12) + 0.45, hl - 0.05, [Dm, Bb, G, A], 0.8, inst=STR, vel=75)
t = dp; j = 0
while t < hl - 0.1: n(t, CELESTA, [93, 90, 88, 90][j % 4], 95, 0.4, 0.3); t += 0.42; j += 1   # drips
n(ve, HARP, 62, 100, 0.6, 0.5)
chord(hl, STR, [62, 66, 69, 74, 78], 100, E_(12) - hl + 0.6, 0.28); n(hl, HORN, 62, 100, E_(12) - hl + 0.4, 0.35)
n(hl, CELLO, 38, 100, E_(12) - hl + 0.6, 0.4); n(hl, TIMP, 38, 100, 0.6, 0.35); gliss(hl, nm, 62, 86, HARP, 0.4, scale=(0, 2, 4, 7, 9))
run(nm, [74, 78, 81, 86], 0.08, CELESTA, 0.4, 105, hold=3)
# ---- PAYOFF: comic D-major pizz bounce, clarinet, vibraphone + celesta clink on "right idea", a button on "along"
tw13, rg, al13 = WT(13, 'two'), WT(13, 'right'), WT(13, 'along')
t = S_(13) + 0.1; i = 0
while t < al13 - 0.05:
    e = env(t, S_(13) + 0.1, al13); ch = [D_maj, G, A, D_maj][(i // 4) % 4]
    if i % 2 == 0: n(t, PIZZ, ch[0] + 12, 105, 0.2, 0.45 * e); n(t, CBASS, ch[0] - 12 + (12 if ch[0] < 40 else 0), 100, 0.3, 0.4 * e)
    else: chord(t, PIZZ, [k + 12 for k in ch[-3:]], 95, 0.15, 0.25 * e)
    if i % 2 == 1: d(t, WBLK2, 80, 0.3 * e, 0.08)
    t += beat / 2; i += 1
for j, k in enumerate([74, 78, 81, 78, 76, 0, 73, 76, 74]):   # a cheeky clarinet tune
    if k and tw13 + j * beat / 2 < rg - 0.05: n(tw13 + j * beat / 2, CLAR, k, 100, beat / 2 * 1.1, 0.33)
n(rg, 11, 86, 115, 1.0, 0.5); n(rg + 0.08, 11, 91, 110, 1.0, 0.4); n(rg, CELESTA, 86, 110, 0.8, 0.35)   # clink!
n(rg + 0.16, CELESTA, 91, 100, 0.6, 0.2)
chord(al13, PIZZ, [50, 57, 62, 66], 115, 0.3, 0.5); n(al13, TIMP, 38, 110, 0.4, 0.4)
# ---- CTA: soft pizz under the question; up note on "genius", down note on "reckless", button on "comments"
ge, rk, cm = WT(14, 'genius'), WT(14, 'reckless'), WT(14, 'comments')
tick(ge - 0.05, cm, [D_maj, G], 0.45, bass=False)
n(ge, CELESTA, 81, 105, 0.4, 0.4); n(ge, BASSOON, 57, 100, 0.25, 0.35)
n(rk, CELESTA, 75, 105, 0.4, 0.4); n(rk, BASSOON, 44, 100, 0.25, 0.35)                    # a dubious tritone
n(cm - 0.18, PIZZ, 69, 110, 0.12, 0.45)
chord(cm, PIZZ, [50, 57, 62, 66], 120, 0.4, 0.55); n(cm, TIMP, 38, 115, 0.5, 0.5); chord(cm, STR, [62, 66, 69, 74], 105, D_ - cm + 0.4, 0.22)
n(cm, 11, 86, 110, 0.8, 0.35); d(cm, WBLK, 100, 0.6, 0.1); d(cm + 0.12, WBLK2, 100, 0.5, 0.1)

mix = reverb(out, SR, 1.6, 0.16)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
