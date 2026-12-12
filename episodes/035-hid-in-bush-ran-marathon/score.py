"""Original suspense score for "She hid in a bush to run the Boston Marathon" (music arm: suspense). A sneaky caper in
D minor that lifts into D major: a tiptoeing pizzicato ostinato with a woodblock tick and a low sub pulse (GeneralUser GS
soundfont, as 029 / 031 / 033 / 034) over tone-built parts (additive sines only, never noise). Every cue is keyed to the
narration's word times (WT), so it follows the Chatterbox voice when timeline.json is replaced: just re-run. A missing
word (the Chatterbox timeline spells some differently) falls back to its beat's start with a warning, never a crash.
HOOK: the sneaky pizz from the first word, a sub drone, a tremolo sting on "banned", celesta tiptoes on "hiding", a
timpani tap on "start". 1966: the pulse goes on, a dreamy flute line on "dream", a glock glint on "Boston". LETTER: low
strings, a dissonant stab on "women", a falling trombone "wah" on "able", a cluster on "far". BUS: a chugging spiccato
cello pulse building, a determined horn line on "four days", a hit on "anyway". BUSH: back to the tiptoe pizz, quieter,
a xylophone tick on "bush", a comic clarinet on "brother's". JOIN: snare and timpani roll from the beat start into a hit
on "jump", the racing groove from "join" (bass drum, driving sixteenth strings, brass). MEN: the groove lighter, a hopeful
horn on "promise". HOODIE: a rising glide on "pull", a big hit and brass on "wild", the full groove. BLISTERS: the groove
grinds in minor, a dissonant tremolo on "bleeding", a brave horn on "keep going". FINISH: a snare roll into a big D-major
hit and fanfare on "finish", a crash on "two thirds". MYSTERY: a suspended pad, a two-note celesta question, a timpani roll
that fades to near-silence just before "You see". SEE: one low piano note and a thin pad, a soft knock on "never", a
celesta question on "try". ANALOGY: a playful G-major bassoon/pizz/xylophone figure, glock bubbles on "fish", a button on
"water". DIRECTOR: the tense pizz again, low brass on "no such thing", a stab on "woman". IRONY: a warm D-major swell
(harp gliss on "sixty", strings, choir, horn melody) building to a soft hit on "statue" and a glow on "bush". CTA: light
pizz and glock under the question, a button on "comments" ringing over the 0.3 s tail.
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
BPM = 112; beat = 60 / BPM
WOOD, WOOD2 = 76, 77   # GM hi / low woodblock (bank 128)
# chords: D minor home key for the caper, D major for the triumph and the statue, G major for the fish analogy
Dm = [38, 50, 53, 57]; Bb = [34, 50, 53, 58]; Gm = [43, 50, 55, 58]; A7 = [33, 49, 52, 55]; C_ = [36, 48, 52, 55]
D = [38, 50, 54, 57]; G = [43, 50, 55, 59]; A = [45, 52, 57, 61]; Bm = [35, 50, 54, 59]; Em = [40, 52, 55, 59]
def sneak(a, b, prog, g=1.0, wood=True, cello=True):
    """the tiptoe ostinato: staccato pizz broken chords in eighths, a low cello/bass pulse on 1 and 3, a woodblock tick"""
    t = a; i = 0; st = beat / 2
    while t < b - 0.04:
        e = env(t, a, b, 0.1); ch = prog[(i // 8) % len(prog)]; p = i % 8
        n(t, PIZZ, ch[[1, 3, 2, 3, 1, 3, 2, 3][p]] + 12, 100 if p % 2 == 0 else 80, 0.18, 0.4 * g * e)
        if cello and p in (0, 4): n(t, CBASS, ch[0] + 12, 105, beat * 0.6, 0.5 * g * e); n(t, PIZZ, ch[0], 100, 0.25, 0.35 * g * e)
        if wood and p in (2, 6): d(t, WOOD, 85, 0.22 * g * e, 0.1)
        if wood and p == 7: d(t, WOOD2, 70, 0.15 * g * e, 0.1)
        t += st; i += 1
def race(a, b, prog, g=1.0, drums=1.0, brass=True):
    """the racing groove: driving sixteenth spiccato strings, bass drum on every beat, snare on 2 and 4, tuba/bass on the
    beat, offbeat brass stabs (the runners' rhythm)"""
    t = a; i = 0; st = beat / 4
    while t < b - 0.03:
        e = env(t, a, b, 0.06); ch = prog[(i // 16) % len(prog)]
        n(t, STR, ch[[1, 2, 3, 2][i % 4]] + 12, 100 if i % 4 == 0 else 80, st * 0.7, 0.15 * g * e)
        if i % 4 == 0: d(t, BDRUM, 116, 0.45 * g * e * drums, 0.3); n(t, CBASS, ch[0] + 12, 110, beat * 0.6, 0.5 * g * e)
        if i % 8 == 4: d(t, SNARE, 112, 0.4 * g * e * drums, 0.2)
        if i % 2 == 0: d(t, HAT, 95, 0.4 * g * e * drums, 0.08)
        if brass and i % 8 == 6: chord(t, BRASS, [k + 12 for k in ch[1:]], 95, st * 0.8, 0.16 * g * e)
        t += st; i += 1
def fanfare(t, keys, step, g=1.0, prog=TPT, vel=112, hold=1.2):   # a trumpet call doubled by horn an octave down
    run(t, keys, step, prog, 0.6 * g, vel, hold=hold); run(t, [k - 12 if k else 0 for k in keys], step, HORN, 0.35 * g, vel - 5, hold=hold)
def sting(t, g=1.0):   # the suspense sting: a high tremolo cluster, a low cluster stab, a falling glide
    chord(t, TREM, [74, 75, 81, 82], 112, 1.0, 0.28 * g); chord(t, STR, [38, 39, 45], 120, 0.4, 0.35 * g)
    n(t, TIMP, 38, 115, 0.6, 0.5 * g); sweep(t + 0.05, 86, 74, 0.7, 0.07 * g, 0.8)
S_ = lambda i: B[i]['start'] - 0.05
E_ = lambda i: B[i]['words'][-1]['e']

# ---- HOOK: the sneaky pizz from the first word, a sub drone; sting on "banned", celesta tiptoes on "hiding", tap on "start"
tr, ba, hd, bu0, st0 = WT(0, 'try'), WT(0, 'banned'), WT(0, 'hiding'), WT(0, 'bush'), WT(0, 'start')
sneak(tr, S_(1) + 0.05, [Dm, Dm, Bb, A7], 1.0); drone(0.05, S_(1) + 0.4, 26, 0.9)
chord(0.05, STR, [50, 57, 62], 70, ba, 0.12)
sting(ba, 1.1)
run(hd, [74, 77, 81, 77], 0.11, CELESTA, 0.4, 100); n(bu0, XYL, 86, 100, 0.2, 0.35)
n(st0, TIMP, 38, 110, 0.6, 0.5); chord(st0, PIZZ, [50, 57, 62], 115, 0.3, 0.5)
# ---- 1966: the pulse goes on, a dreamy flute line on "dream", a glock glint on "Boston"
ni, dr, bo1, ma1 = WT(1, 'nineteen'), WT(1, 'dream'), WT(1, 'boston'), WT(1, 'marathon')
sneak(S_(1) + 0.05, E_(1) + 0.25, [Dm, Gm, Bb, A7], 0.85, wood=False)
chord(ni, STR, [57, 62, 65], 70, dr - ni + 0.2, 0.15); n(ni, HARP, 74, 95, 0.8, 0.4)
for j, k in enumerate([69, 74, 77, 76, 74, 0, 72, 74]):   # a dreamy flute line
    if k and dr + j * beat / 2 < E_(1) + 0.1: n(dr + j * beat / 2, FLUTE, k + 12, 92, beat * 0.7, 0.45)
chord(bo1, GLOCK, [74, 78, 81], 105, 0.8, 0.3); chord(ma1, STR, [62, 66, 69], 85, E_(1) - ma1 + 0.5, 0.15)
# ---- LETTER: low strings, a dissonant stab on "women", a falling trombone on "able", a cluster on "far"
wr, wo, ab, fa = WT(2, 'writes'), WT(2, 'women'), WT(2, 'able'), WT(2, 'far')
chord(S_(2), STR, [38, 45, 50], 80, wo - S_(2), 0.25); n(S_(2), CBASS, 26, 95, wo - S_(2), 0.4)
t = S_(2) + 0.1
while t < wo - 0.1: d(t, WOOD2, 70, 0.15, 0.1); t += beat   # a clock-like tick while he writes
run(wr, [62, 61, 62, 64], 0.12, CLAR, 0.35, 90)
chord(wo, STR, [37, 38, 44, 50], 122, 0.4, 0.4); chord(wo, BRASS, [38, 44, 49], 120, 0.35, 0.4); n(wo, TIMP, 38, 120, 0.6, 0.6)
chord(wo + 0.2, TREM, [62, 63, 68], 95, ab - wo, 0.2)
n(ab, TBN, 57, 100, 0.25, 0.5); n(ab + 0.25, TBN, 56, 95, 0.25, 0.45); n(ab + 0.5, TBN, 55, 95, 0.6, 0.45); sweep(ab + 0.5, 55, 50, 0.5, 0.05)
chord(fa, TREM, [74, 75, 80], 105, E_(2) - fa + 0.5, 0.22); n(fa, CBASS, 25, 110, 1.0, 0.5)
# ---- BUS: a chugging spiccato cello pulse building, a determined horn line on "four days", a hit on "anyway"
ri, cr, fo, an3 = WT(3, 'ride'), WT(3, 'country'), WT(3, 'four'), WT(3, 'anyway')
t = S_(3); i = 0
while t < an3 - 0.05:   # a chugging road pulse (cello eighths, low woodblock on the offbeat, bass drum on 1)
    e = env(t, S_(3), an3, 0.1); f = (t - S_(3)) / max(0.1, an3 - S_(3)); ch = [Dm, Bb, C_, A7][(i // 8) % 4]
    n(t, CELLO, ch[0] + 12 + (7 if i % 2 else 0), 95 + 20 * f, beat * 0.45, (0.4 + 0.3 * f) * e)
    if i % 2: d(t, WOOD2, 70, 0.15 * e, 0.1)
    if i % 4 == 0: d(t, BDRUM, 100, (0.25 + 0.2 * f) * e, 0.3)
    t += beat / 2; i += 1
chord(cr, STR, [57, 62, 65], 85, an3 - cr, 0.18)
run(fo, [62, 65, 69, 74], (an3 - fo) / 4, HORN, 0.5, 110, hold=1.3)
hit(an3, 0.9, 26); chord(an3, BRASS, [50, 57, 62, 65], 118, 0.5, 0.4)
# ---- BUSH: back to the tiptoe pizz (quieter), a xylophone tick on "bush", a comic clarinet on "brother's"
rd, hi4, bu4, brt, ho4 = WT(4, 'race'), WT(4, 'hide'), WT(4, 'bush'), WT(4, "brother's"), WT(4, 'hoodie')
sneak(S_(4) + 0.1, E_(4) + 0.3, [Dm, Dm, Gm, A7], 0.8); drone(S_(4), S_(5) + 0.2, 26, 0.6)
run(hi4, [62, 65, 69], 0.1, CELESTA, 0.4, 100); n(bu4, XYL, 86, 105, 0.2, 0.4); n(bu4 + 0.12, XYL, 81, 100, 0.2, 0.35)
run(brt, [69, 70, 69, 67, 65], 0.09, CLAR, 0.4, 95); run(ho4, [50, 57, 62], 0.1, BASSOON, 0.45, 100)
# ---- JOIN: snare + timpani roll into a hit on "jump", the racing groove from "join"
wh5, ju, jo = WT(5, 'when'), WT(5, 'jump'), WT(5, 'join')
sroll(S_(5) + 0.05, ju - 0.02, 0.9, 50, 122); troll(S_(5) + 0.05, ju - 0.02, 38, 0.6)
chord(S_(5), TREM, [50, 57, 62], 80, ju - S_(5), 0.25); sweep(S_(5), 50, 74, ju - S_(5), 0.05, 1.6)
hit(ju, 1.2, 26); chord(ju, BRASS, [50, 57, 62, 65], 125, 0.4, 0.45)
race(jo - 0.05, E_(5) + 0.35, [Dm, Bb], 1.0); fanfare(jo, [62, 65, 69, 74], 0.12, 0.6)
# ---- MEN: the groove lighter, a hopeful horn on "promise"
no6, pr6, th6 = WT(6, 'notice'), WT(6, 'promise'), WT(6, 'throw')
race(S_(6) + 0.1, E_(6) + 0.2, [Dm, Bb, Gm, A7], 0.75, drums=0.6, brass=False)
n(no6, VIB, 81, 95, 0.6, 0.3); n(no6 + 0.2, VIB, 77, 95, 0.6, 0.3)
run(pr6, [62, 66, 69, 74], 0.16, HORN, 0.5, 108, hold=1.6); chord(pr6, STR, [62, 66, 69], 90, E_(6) - pr6 + 0.3, 0.18)
chord(th6, PIZZ, [50, 54, 57], 105, 0.2, 0.4)
# ---- HOODIE: a rising glide on "pull", a big hit + brass on "wild", the full groove
pu, wi = WT(7, 'pull'), WT(7, 'wild')
race(S_(7) + 0.05, pu + 0.1, [Dm], 0.8, drums=0.7, brass=False)
sroll(pu, wi - 0.02, 0.7, 60, 122); sweep(pu, 57, 81, wi - pu, 0.07, 1.5); chord(pu, TREM, [57, 62, 66], 90, wi - pu, 0.25)
hit(wi, 1.3, 26); chord(wi, BRASS, [50, 54, 57, 62, 66], 125, 0.6, 0.5); fanfare(wi + 0.05, [69, 74, 78, 81], 0.11, 0.9, hold=1.5)
race(wi + 0.2, E_(7) + 0.35, [D, G], 1.0)
# ---- BLISTERS: the groove grinds in minor, a dissonant tremolo on "bleeding", a brave horn on "keep going"
ri8, bl, kp, go8 = WT(8, 'rip'), WT(8, 'bleeding'), WT(8, 'keep'), WT(8, 'going')
race(S_(8) + 0.05, E_(8) + 0.3, [Dm, Bb, Gm, A7], 0.8, drums=0.8, brass=False)
chord(ri8, STR, [38, 39], 115, 0.3, 0.35); n(ri8, TIMP, 38, 110, 0.4, 0.4)
chord(bl, TREM, [62, 63, 69, 70], 115, kp - bl, 0.25); n(bl, CELLO, 38, 110, kp - bl, 0.45); n(bl, TIMP, 33, 115, 0.6, 0.5)
run(kp, [62, 65, 69, 74], 0.13, HORN, 0.55, 112, hold=1.6); chord(go8, BRASS, [50, 57, 62], 115, 0.4, 0.35)
# ---- FINISH: a snare roll into a big D-major hit and fanfare on "finish", a crash on "two thirds"
fi, hr, tw, mn = WT(9, 'finish'), WT(9, 'hours'), WT(9, 'two'), WT(9, 'men')
sroll(S_(9) + 0.05, fi - 0.02, 0.9, 60, 125); troll(S_(9) + 0.05, fi - 0.02, 33, 0.6)
hit(fi, 1.4, 26); chord(fi, CHOIR, [62, 66, 69, 74], 110, E_(9) - fi + 0.6, 0.5)
fanfare(fi + 0.05, [62, 66, 69, 74, 0, 69, 74, 78], 0.12, 1.1, hold=1.6)
race(fi + 0.3, E_(9) + 0.3, [D, G, A, D], 1.0)
chord(hr, GLOCK, [78, 81, 86], 110, 0.6, 0.3); hit(tw, 0.7, 26); d(tw, CRASH, 110, 0.35, 1.5); chord(mn, BRASS, [62, 66, 69, 74], 120, 0.5, 0.4)
# ---- MYSTERY: a suspended pad, a two-note celesta question, a timpani roll that fades to near-silence before "You see"
ho, bt, su, ys = WT(10, 'how'), WT(10, 'beat'), WT(10, 'supposedly'), WT(11, 'see')
chord(S_(10) + 0.05, STR, [50, 55, 57, 62], 70, E_(10) - S_(10) - 0.1, 0.2); n(S_(10) + 0.05, CBASS, 26, 85, E_(10) - S_(10) - 0.1, 0.35)
n(ho, CELESTA, 69, 100, 0.5, 0.5); n(ho + 0.35, CELESTA, 76, 100, 0.8, 0.5)
n(bt, PIZZ, 62, 95, 0.2, 0.4); n(su, PIZZ, 57, 95, 0.3, 0.4); n(su + 0.3, VIB, 81, 90, 0.8, 0.25)
troll(su, E_(10) - 0.25, 38, 0.45, 50, 95)   # the roll cuts off a beat early: near-silence into the turn
# near-silence from the end of the mystery question to "see": nothing is written there
# ---- SEE: one low piano note and a thin pad, a soft knock on "never", a celesta question on "try"
ne, te, nb, wom, tr11 = WT(11, 'never'), WT(11, 'tested'), WT(11, 'nobody'), WT(11, 'woman'), WT(11, 'try')
n(ys, PIANO, 38, 75, 2.0, 0.6); n(ys, PIANO, 50, 65, 2.0, 0.4); chord(ys + 0.1, STR, [57, 62, 65], 55, E_(11) - ys + 0.3, 0.13)
n(ne, TIMP, 38, 100, 0.5, 0.4); chord(ne, PIZZ, [50, 57], 110, 0.25, 0.4); n(te, PIANO, 62, 75, 0.8, 0.45)
for j, k in enumerate([69, 67, 65, 64]):   # a sparse falling piano line
    if nb + j * beat < tr11 - 0.1: n(nb + j * beat, PIANO, k, 70, beat * 1.2, 0.4)
n(tr11, CELESTA, 74, 100, 0.6, 0.45); n(tr11 + 0.3, CELESTA, 81, 100, 0.9, 0.45)
# ---- ANALOGY: a playful G-major bassoon/pizz/xylophone figure, glock bubbles on "fish", a button on "water"
li12, bn, fs, sw, nv, wa = WT(12, 'like'), WT(12, 'banning'), WT(12, 'fish'), WT(12, 'swimming'), WT(12, 'never'), WT(12, 'water')
t = li12; i = 0
while t < wa - 0.1:   # a cheeky oom-pah in G (bassoon on the beat, pizz on the offbeat)
    e = env(t, li12, wa); ch = [G, D][(i // 4) % 2]
    if i % 2 == 0: n(t, BASSOON, ch[0], 105, 0.22, 0.5 * e)
    else: chord(t, PIZZ, [k + 12 for k in ch[1:]], 95, 0.15, 0.35 * e)
    if i % 4 == 3: d(t, WOOD, 85, 0.2 * e, 0.1)
    t += beat / 2; i += 1
run(bn, [67, 66, 67, 71], 0.1, CLAR, 0.4, 95)
run(fs, [79, 83, 86, 91], 0.06, CELESTA, 0.4, 100); n(fs + 0.1, VIB, 83, 95, 0.4, 0.3)
run(sw, [71, 74, 76, 79, 81, 83], 0.05, XYL, 0.45, 105); n(nv, BASSOON, 43, 100, 0.35, 0.45)
chord(wa, PIZZ, [43, 55, 59, 62, 67], 120, 0.3, 0.55); n(wa, GLOCK, 86, 110, 0.6, 0.35); n(wa, TIMP, 43, 110, 0.4, 0.45)
# ---- DIRECTOR: the tense pizz again, low brass on "no such thing", a stab on "woman"
pa, nt, wm = WT(13, 'papers'), WT(13, 'no'), WT(13, 'woman')
sneak(S_(13) + 0.05, wm - 0.05, [Dm, Gm, Dm, A7], 0.9); drone(S_(13), wm + 0.6, 26, 0.7)
chord(pa, GLOCK, [86, 87], 100, 0.4, 0.2)
chord(nt, BRASS, [38, 45, 50], 110, wm - nt, 0.3); n(nt, TUBA, 26, 110, wm - nt, 0.5)
sting(wm, 1.0); chord(wm, BRASS, [37, 38, 44], 122, 0.4, 0.4)
# ---- IRONY: a warm D-major swell building to a soft hit on "statue" and a glow on "bush"
si, ye, stt, li14, sp, bu14 = WT(14, 'sixty'), WT(14, 'years'), WT(14, 'statue'), WT(14, 'line'), WT(14, 'steps'), WT(14, 'bush')
gliss(S_(14), si + 0.35, 62, 98, HARP, 0.5, scale=(0, 2, 4, 6, 7, 9, 11), root=2); n(si, GLOCK, 86, 100, 0.8, 0.3)
chord(si, STR, [50, 54, 57, 62], 85, stt - si, 0.22); n(si, CBASS, 38, 95, stt - si, 0.4)
troll(ye, stt - 0.02, 38, 0.45, 60, 115)
hit(stt, 0.9, 26, crash=False); d(stt, CRASH, 90, 0.2, 1.5); chord(stt, CHOIR, [62, 66, 69, 74], 110, E_(14) - stt + 0.5, 0.45)
chord(stt, STR, [50, 54, 57, 62, 66], 105, E_(14) - stt + 0.5, 0.28)
for j, k in enumerate([74, 78, 81, 0, 79, 78, 76, 74, 0, 76, 78]):   # a warm horn melody
    if k and stt + 0.2 + j * beat / 2 < E_(14): n(stt + 0.2 + j * beat / 2, HORN, k - 12, 105, beat * 0.8, 0.45)
t = li14; i = 0
while t < E_(14) + 0.2:   # a gentle harp arpeggio under the end of the line
    e = env(t, li14, E_(14) + 0.2, 0.2); ch = [D, G, D][(i // 8) % 3]
    n(t, HARP, ch[[1, 2, 3, 2][i % 4]] + 12 * (1 + (i % 8) // 4), 85, 0.5, 0.35 * e); t += beat / 2; i += 1
chord(bu14, GLOCK, [78, 81, 86], 105, 0.9, 0.3)
# ---- CTA: light pizz and glock under the question, a button on "comments" ringing over the tail
ru, he, cm = WT(15, 'rule'), WT(15, 'hero'), WT(15, 'comments')
t = ru; i = 0
while t < cm - 0.05:
    e = env(t, ru, cm); ch = [D, G][(i // 4) % 2]
    n(t, PIZZ, ch[[1, 2, 3, 2][i % 4]] + 12, 95, 0.2, 0.4 * e); d(t, WOOD, 75, 0.15 * e, 0.08); t += beat / 2; i += 1
run(he, [74, 78, 81], 0.08, XYL, 0.45, 105)
chord(cm, PIZZ, [38, 50, 54, 57, 62], 120, 0.4, 0.6); chord(cm, BRASS, [50, 54, 57, 62], 115, 0.35, 0.4)
n(cm, GLOCK, 86, 110, 0.8, 0.4); n(cm, TIMP, 38, 112, 0.5, 0.5); d(cm, CRASH, 85, 0.15, 1.0)

mix = reverb(out, SR, 1.6, 0.15)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('music RMS per beat (dB):', ' '.join(f'{i}:{db(mix[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
