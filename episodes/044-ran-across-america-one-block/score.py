"""Original SUSPENSE score for "He ran across America without leaving one block" (044, music arm: suspense, upbeat and
dramatic). A driving running pulse in E minor at 162 BPM: one quarter note is one footfall (2.7 steps a second), on ONE
global grid that starts at t = 0 of the video, the same grid mixep.py puts the footsteps on, so feet and drums lock. Over it
the RUN THEME (E G B . A G F# D E, a climbing tune that always comes back to where it started, like the lap). GeneralUser GS
soundfont as 029-043, over tone-built parts (additive sines only, never noise). Every cue is keyed to the narration's word
times (WT): when the Chatterbox timeline.json lands, just re-run. A word the voice spells differently falls back to a prefix
match, then its beat's start, with a warning, never a crash.
HOOK: the pulse from frame one, the theme on brass from "across", a tense drop on "without", a hit on "block".
START: dawn: a held string pad and a lone horn, a low pulse waking up; a hit and the full drive on "join".
LAPS: the drive, a hit on "three"; it shrinks to pizz and celesta from "but" (only half a mile).
SAME: the theme's cell going round and round, the same stab on every "same", climbing under "five thousand times".
DAY: full drive; it winds down to "midnight", a tiny music box on "sleep", a hit on "go".
KIDS: tiptoe tension, a snare roll from "two", a scrambling xylophone and stabs as they "pour" out.
FOOD: a cheeky bounce (pizz, bassoon, wood block), a glock blip on each snack.
SHOES: half-time and heavy, a sour string cluster, stabs on "cut", "toes", "off", falling toms from "twenty".
TURN: the theme forwards to "turn", then the same notes backwards from "run"; it stops dead on "way".
MYSTERY: near-silence: one held low note and a celesta question on "survive". Nothing until "see".
SEE: a curious marimba in the pulse, one warm chord each for "kitchen", "bed" and "doctor", building.
ANALOGY: racing: synth bass and fast hats, a hit on "race", stabs on "pit" and "stop".
FINISH: the turn to E MAJOR: a roll into "farther", the theme in full brass, choir and bells, a peak on "trophy"; it drops out
on "but" with a small "wah-waah" on "money".
IRONY: the deflation: a tiptoeing pizz, a tuba, the theme's last bar on a music box, landing on the note it began on.
CTA: the pulse picks up again, warm horns, a bright ring on "trophy" over the 0.3 s tail.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
import sys, json, os, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000
here = sys.argv[1]
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def _w(s): return s.replace('’', "'").replace('-', '').strip('.,!?:;"“”').lower()
def WT(bi, word, n=1, end=False):
    """word time; a word the voice timeline spells differently falls back to a prefix match, then the beat start"""
    ws = B[bi]['words']
    for exact in (True, False):
        c = 0
        for w in ws:
            x = _w(w['w'])
            if x == word.lower() or (not exact and len(word) >= 4 and x.startswith(word.lower()[:5])):
                c += 1
                if c == n: return w['e'] if end else w['s']
    print(f'score: WARNING word {word!r} (n={n}) not in beat {bi}; using the beat start', file=sys.stderr)
    return ws[0]['s']
D_ = B[-1]['words'][-1]['e'] + 0.3   # the video ends 0.3 s after the last word
T_END = D_ + 0.2
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR))
PIANO, CELESTA, GLOCK, VIB, MARIMBA, XYL, HARP, STR, TREM, PIZZ, CELLO, CBASS = 0, 8, 9, 11, 12, 13, 46, 48, 44, 45, 42, 43
TPT, TBN, TUBA, MTPT, HORN, BRASS, SBRASS, TIMP, HIT, CHOIR = 56, 57, 58, 59, 60, 61, 62, 47, 55, 52
FLUTE, BSN, OBOE = 73, 70, 68
TRIM = {PIANO: 0.15, HARP: 0.18, MARIMBA: 0.18, CHOIR: 0.35, TREM: 2.0, PIZZ: 2.2, GLOCK: 2.5, XYL: 0.9, HORN: 0.6,
        CELLO: 0.6, CBASS: 0.3, FLUTE: 0.7, BSN: 0.8, TUBA: 0.6, MTPT: 0.8, OBOE: 0.7}
SNARE, CRASH, BDRUM, HAT, RIDE, TAMB, SPLASH_, WOOD, TOM, LTOM = 38, 49, 36, 42, 51, 54, 55, 76, 45, 41   # GM percussion
def note(prog, key, vel, dur, bank=0): return F.note(prog, int(key), int(np.clip(vel, 1, 127)), dur, bank=bank)
def put(t, a, g=1.0):
    if t < 0 or t > T_END: return
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s] * g
def n(t, prog, key, vel, dur, g=1.0, bank=0): put(t, note(prog, key, vel, max(0.05, dur), bank), g * (TRIM.get(prog, 1.0) if not bank else 1.0))
def d(t, key, vel=100, g=1.0, dur=0.3): n(t, 0, key, vel, dur, g, bank=128)
def env(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
def hit(t, g=1.0, low=26, crash=True):   # an epic hit: timpani, orchestra hit, kick, crash
    n(t, TIMP, low + 12, 125, 0.9, 0.9 * g); n(t, HIT, low + 24, 105, 0.6, 0.3 * g); d(t, BDRUM, 125, 0.9 * g, 0.6)
    if crash: d(t, CRASH, 110, 0.45 * g, 1.6)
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
        f = (t - a) / max(0.01, b - a); d(t, SNARE, v0 + (v1 - v0) * f, (0.25 + 0.7 * f) * g, 0.1); t += 0.06
def gliss(a, b, lo, hi, prog=HARP, g=0.5, scale=(0, 2, 4, 5, 7, 9, 11), down=False, root=2):   # a glissando up (or down) a scale
    ks = [root + 12 * o + s for o in range(10) for s in scale if lo <= root + 12 * o + s <= hi]
    if down: ks = ks[::-1]
    st = (b - a) / max(1, len(ks))
    for j, k in enumerate(ks): n(a + j * st, prog, k, 95, 0.5, g)
mtof = lambda k: 440.0 * 2 ** ((k - 69) / 12)
def riser(a, b, k0, k1, g):   # a tonal riser: three detuned glides swelling in
    if b - a < 0.15: return
    m = int((b - a) * SR); x = np.linspace(0, 1, m); y = np.zeros(m)
    for det in (0, 0.12, -0.12):
        ph = np.cumsum(mtof(k0 + det + (k1 - k0) * x ** 1.6)) / SR; y += sum(np.sin(2 * np.pi * h * ph) / h ** 1.3 for h in range(1, 7))
    put(a, y / 5 * x ** 1.5 * g)
def drone(a, b, key, g=1.0):   # a low sub drone of sine partials with a slow swell
    if b - a < 0.2: return
    t = np.arange(int((b - a) * SR)) / SR; f = mtof(key)
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.003 * f * t) + 0.25 * np.sin(2 * np.pi * 3.0 * f * t + 1)
    e = np.clip(t / 0.6, 0, 1) * np.clip((b - a - t) / 0.4, 0, 1); put(a, y / 1.8 * e * 0.5 * g)
BPM = 162; beat = 60 / BPM   # 162 BPM = 2.7 footfalls a second, on a grid from t = 0 (mixep.py's STEP)
Em = [40, 52, 55, 59]; C = [36, 52, 55, 60]; G = [43, 50, 55, 59]; D = [38, 50, 54, 57]; Am = [45, 52, 57, 60]; B7 = [47, 51, 54, 57]
E_ = [40, 52, 56, 59]; A_ = [45, 52, 57, 61]; B_ = [47, 51, 54, 59]; Csm = [37, 52, 56, 61]   # E major, for the finish
THEME = [64, 67, 71, 0, 69, 67, 66, 62, 64, 0, 0, 0]       # E G B . A G F# D E: up, round, and back to the start
THEMEJ = [64, 68, 71, 0, 73, 71, 76, 0, 75, 73, 71, 0, 76, 0, 0, 0]   # the finish: E G# B . C# B E' (major, and it gets away)
def grid(a): return int(np.ceil(a / (beat / 2) - 0.05))
def drive(a, b, prog, g=1.0, drums=2, strings=True, pads=True, lead=0.0):
    """the running pulse on the global grid: a string ostinato in eighths, a kick on every other footfall, a snare on the
    ones between (drums=2), hats on the off-steps; drums=1 is kick only, 0 none; `lead` grows it from quiet to full"""
    i = grid(a); st = beat / 2
    while i * st < b - 0.04:
        t = i * st; e = env(t, a, b, 0.12) * (1 if not lead else 1 - lead * (b - t) / max(0.1, b - a)); p = i % 8; ch = prog[(i // 8) % len(prog)]
        if drums:
            if p in (0, 4): d(t, BDRUM, 118, 0.7 * g * e, 0.3)
            if p == 0: n(t, TIMP, ch[0] if ch[0] >= 40 else ch[0] + 12, 105, 0.4, 0.35 * g * e)
        if drums > 1:
            if p in (2, 6): d(t, SNARE, 95, 0.35 * g * e, 0.15)
            if i % 2: d(t, HAT, 72, 0.3 * g * e, 0.05)
            if p == 7: d(t, LTOM, 90, 0.3 * g * e, 0.15)
        if strings:
            k = ch[0] + 12 + (0, 0, 12, 0, 7, 0, 12, 7)[p]; n(t, CELLO, k, 108 if p % 4 == 0 else 86, st * 0.75, 0.45 * g * e)
            if p % 2 == 0: n(t, PIZZ, k, 90, 0.12, 0.18 * g * e)
        if pads and (p == 0 or t - st < a):
            dur = min((8 - p) * st, b - t); chord(t, STR, [k + 12 for k in ch[1:]], 82, dur, 0.12 * g * e); chord(t, HORN, ch[1:], 84, dur, 0.12 * g * e)
        i += 1
def stab(t, keys, g=1.0, dur=0.3): chord(t, BRASS, keys, 120, dur, 0.3 * g); chord(t, SBRASS, keys, 110, dur, 0.15 * g)
def brass(t, keys, step, g=1.0, b=1e9, hold=1.3, low=True):   # the theme on trumpets + horns (+ trombones an octave down)
    run(t, keys, step, TPT, 0.5 * g, 110, b, hold); run(t, keys, step, HORN, 0.45 * g, 105, b, hold)
    if low: run(t, [k - 12 if k else 0 for k in keys], step, TBN, 0.4 * g, 100, b, hold)
def pad(a, b, keys, g=1.0, prog=STR, vel=78): chord(a, prog, keys, vel, max(0.1, b - a), g)
def choir(a, b, keys, g=1.0): chord(a, CHOIR, keys, 85, max(0.1, b - a), g)
def tiptoe(a, b, keys, g=1.0, prog=PIZZ, every=1):   # one plucked note per footfall
    i = int(np.ceil(a / beat - 0.05))
    while i * beat < b - 0.04:
        k = keys[(i // every) % len(keys)]
        if k and i % every == 0: n(i * beat, prog, k, 98, 0.14, 0.45 * g * env(i * beat, a, b, 0.12))
        i += 1
def snap(t): return round(t / (beat / 2)) * beat / 2   # the nearest eighth of the grid: melodies start in time with the feet
S_ = lambda i: B[i]['start'] - 0.05
E__ = lambda i: B[i]['words'][-1]['e']
MINOR = [Em, C, G, D]; TENSE = [Em, Em, C, B7]

# ---- HOOK: the pulse from frame one, the theme from "across", a tense drop on "without", a hit on "block"
ac0, wo0, bl0 = WT(0, 'across'), WT(0, 'without'), WT(0, 'block')
hit(0.02, 0.8); drive(0.0, wo0, MINOR, 1.0); riser(0.1, ac0, 52, 64, 0.08)
stab(ac0, [52, 59, 64, 67], 0.9); brass(snap(ac0), THEME[:9], beat, 0.7, wo0 + 0.1)
drive(wo0, bl0, [Em, B7], 0.75, 1, pads=False); chord(wo0, TREM, [63, 64, 71], 85, bl0 - wo0, 0.1); hit(bl0, 1.0); stab(bl0, [52, 59, 64, 71])
# ---- START: dawn: a pad and a lone horn, a low pulse waking up; a hit and the full drive on "join"
si1, qu1, jn1, lo1 = WT(1, 'six'), WT(1, 'queens'), WT(1, 'join'), WT(1, 'longest')
pad(S_(1), jn1, [52, 59, 64, 67], 0.13); drone(S_(1), jn1, 28, 0.7); run(si1, [64, 0, 67, 71, 0, 69], beat, HORN, 0.32, 88, jn1, 1.8)
drive(qu1, jn1, [Em], 0.55, 1, pads=False, lead=0.7); troll(max(qu1, jn1 - 1.0), jn1, 40, 0.4)
hit(jn1, 1.0); drive(jn1, S_(2), MINOR, 1.05); brass(snap(lo1), THEME, beat, 0.65, S_(2) + 0.1)
# ---- LAPS: the drive, a hit on "three"; it shrinks to pizz and celesta from "but"
th2, bu2, hf2 = WT(2, 'three'), WT(2, 'but'), WT(2, 'half')
hit(th2, 0.9); stab(th2, [52, 55, 60, 64]); drive(S_(2), bu2, [C, G, Am, B7], 1.0)
tiptoe(bu2, S_(3), [52, 59, 55, 59], 1.1); drive(bu2, S_(3), [Em, C], 0.45, 1, strings=False, pads=False)
run(snap(bu2), [76, 0, 79, 83, 0, 81, 79, 78], beat, CELESTA, 0.32, 92, hf2); chord(hf2, GLOCK, [83, 88], 100, 0.6, 0.28)
# ---- SAME: the cell going round and round, the same stab on every "same", climbing under "five thousand times"
fv3, tm3 = WT(3, 'five'), WT(3, 'times')
drive(S_(3), fv3, [Em], 1.0); run(snap(S_(3) + 0.1), [76, 79, 83, 79] * 12, beat / 2, XYL, 0.2, 90, fv3)
for j in (1, 2, 3): t = WT(3, 'same', j); stab(t, [52, 59, 64, 67], 0.75, 0.2); n(t, TIMP, 40, 110, 0.4, 0.45)
drive(fv3, S_(4), [C, D], 1.1); run(snap(fv3), [76, 79, 83, 84, 86, 88, 91, 95], beat / 2, XYL, 0.3, 105, tm3 + 0.3); sroll(fv3, tm3, 0.4)
# ---- DAY: full drive; it winds down to "midnight", a tiny music box on "sleep", a hit on "go"
mr4, ru4, mi4, sl4, go4 = WT(4, 'marathons'), WT(4, 'run'), WT(4, 'midnight'), WT(4, 'sleep'), WT(4, 'go')
hit(mr4, 0.9); drive(S_(4), ru4, MINOR, 1.1); brass(snap(mr4), THEME, beat, 0.6, ru4)
drive(ru4, mi4, [Am, Em], 0.75, 1); run(snap(ru4), [71, 69, 67, 66, 64], beat, CELLO, 0.3, 90, mi4)
n(mi4, TIMP, 40, 80, 1.0, 0.35); pad(mi4, go4, [52, 55, 59, 66], 0.07); run(sl4, [83, 0, 79, 76, 0, 78, 76], beat, CELESTA, 0.35, 85, go4, 2)
troll(max(mi4, go4 - 0.6), go4, 40, 0.4); hit(go4, 0.9); drive(go4, S_(5), [Em], 1.0)
# ---- KIDS: tiptoe tension, a snare roll from "two", a scrambling xylophone and stabs as they "pour" out
tw5, to5, sk5, po5, rt5 = WT(5, 'twice'), WT(5, 'two'), WT(5, 'school'), WT(5, 'pour'), WT(5, 'racetrack')
tiptoe(S_(5), to5, [40, 0, 43, 46], 1.2); chord(S_(5), TREM, [64, 67, 70], 78, to5 - S_(5), 0.09); drive(S_(5), to5, [Em, B7], 0.6, 1, pads=False)
n(tw5, MTPT, 70, 92, 0.4, 0.35); sroll(to5, po5, 0.55); drive(to5, po5, [C, B7], 0.9, 1, lead=0.5); riser(sk5, po5, 59, 71, 0.08)
hit(po5, 1.1); stab(po5, [52, 58, 64, 67]); drive(po5, S_(6), [Em, C, D], 1.15)
run(snap(po5), [88, 87, 86, 83, 84, 81, 79, 76, 78, 81, 83, 86], beat / 2, XYL, 0.35, 105, S_(6)); stab(rt5, [52, 59, 64, 67], 0.8)
# ---- FOOD: a cheeky bounce, a glock blip on each snack
tn6, so6, dn6, ic6, tk6, wh6 = WT(6, 'ten'), WT(6, 'so'), WT(6, 'donuts'), WT(6, 'ice'), WT(6, 'takeout'), WT(6, 'while')
drive(S_(6), so6, [G, D], 0.95); hit(tn6, 0.8); i = int(np.ceil(so6 / beat - 0.05))
while i * beat < S_(7):   # oom (bass pizz) - pah (bassoon), one per footfall
    t = i * beat; ch = [G, C, G, D][(i // 4) % 4]; e = env(t, so6, S_(7), 0.12)
    if i % 2 == 0: n(t, PIZZ, ch[0] + 12, 105, 0.15, 0.6 * e); d(t, BDRUM, 100, 0.5 * e, 0.2)
    else: chord(t, BSN, ch[2:], 92, 0.12, 0.3 * e); d(t, WOOD, 80, 0.22 * e, 0.1)
    d(t + beat / 2, HAT, 65, 0.22 * e, 0.05); i += 1
run(snap(so6), [79, 0, 78, 79, 83, 0, 81, 79], beat / 2, MARIMBA, 0.5, 98, dn6)
for t_, k in ((dn6, 86), (ic6, 88), (tk6, 91)): n(t_, GLOCK, k, 105, 0.5, 0.35); n(t_, XYL, k - 12, 105, 0.2, 0.35)
run(snap(wh6), [79, 81, 83, 86], beat / 2, TPT, 0.35, 100, S_(7))
# ---- SHOES: half-time and heavy, a sour cluster, stabs on "cut", "toes", "off", falling toms from "twenty"
bs7, cu7, te7, of7, we7, tw7 = WT(7, 'blistered'), WT(7, 'cut'), WT(7, 'toes'), WT(7, 'off'), WT(7, 'wear'), WT(7, 'twenty')
drive(S_(7), cu7, [Em, B7], 0.85, 1); chord(bs7, TREM, [64, 65, 71], 90, cu7 - bs7, 0.12); n(bs7, TBN, 40, 100, 0.8, 0.4)
for t_, ks in ((cu7, [52, 58, 64]), (te7, [53, 59, 65]), (of7, [54, 60, 66])): stab(t_, ks, 0.75, 0.2); n(t_, TIMP, 40, 110, 0.3, 0.4)
drive(we7, S_(8), [C, D], 1.0); run(tw7, [50, 48, 47, 45, 43, 41], 0.12, TIMP, 0.4, 110, S_(8)); brass(snap(we7), [64, 67, 71, 0, 74], beat, 0.5, S_(8))
# ---- TURN: the theme forwards to "turn", then the same notes backwards from "run"; it stops dead on "way"
ch8, tu8, ru8, wy8 = WT(8, 'change'), WT(8, 'turn'), WT(8, 'run'), WT(8, 'way') + 0.08
drive(S_(8), wy8 - 0.05, [Am, C, D, B7], 1.0); run(snap(ch8), THEME[:9], beat, HORN, 0.5, 100, tu8); run(snap(ch8), THEME[:9], beat, FLUTE, 0.4, 95, tu8)
gliss(tu8, tu8 + 0.35, 64, 95, g=0.35, scale=(0, 2, 3, 5, 7, 8, 10), root=4); hit(tu8, 0.7)
brass(snap(ru8), [k for k in THEME[:9] if k][::-1], beat / 2, 0.75, wy8); n(max(ru8, wy8 - 0.12), TIMP, 40, 118, 0.25, 0.6)
# ---- MYSTERY: near-silence: one held low note and a celesta question on "survive"; nothing until "see"
so9, sv9, ys = WT(9, 'so'), WT(9, 'survive'), WT(10, 'see')
n(so9, CBASS, 28, 75, E__(9) - so9, 0.22); run(sv9, [83, 0, 82], beat / 2, CELESTA, 0.4, 90, E__(9) + 0.3, 2); n(E__(9) - 0.1, CELESTA, 88, 85, 0.5, 0.3)
# ---- SEE: a curious marimba in the pulse, one warm chord each for "kitchen", "bed" and "doctor", building
tr10, kt10, bd10, dc10, nv10, la10 = WT(10, 'trick'), WT(10, 'kitchen'), WT(10, 'bed'), WT(10, 'doctor'), WT(10, 'never'), WT(10, 'lap')
n(ys, CBASS, 28, 100, 1.0, 0.45); n(ys, PIANO, 40, 95, 1.2, 0.5); i = grid(ys + 0.1)
while i * beat / 2 < nv10:
    t = i * beat / 2; f = (t - ys) / max(0.1, nv10 - ys); ch = [Em, C, G, D][(i // 8) % 4]
    n(t, MARIMBA, ch[[1, 2, 3, 2][i % 4]] + 12, 95, 0.16, 0.3 + 0.2 * f)
    if i % 2 == 0: n(t, PIZZ, ch[0] + 12, 88, 0.12, 0.2 + 0.25 * f)
    if i % 4 == 0: d(t, BDRUM, 95, 0.3 + 0.3 * f, 0.2)
    i += 1
chord(tr10, GLOCK, [83, 88], 100, 0.8, 0.3); n(tr10, TIMP, 40, 100, 0.5, 0.35)
for t_, u, ks in ((kt10, bd10, [55, 60, 64]), (bd10, dc10, [55, 59, 62]), (dc10, nv10, [54, 57, 62])): pad(t_, u, [k + 12 for k in ks], 0.16); chord(t_, HORN, ks, 92, u - t_, 0.25); n(t_, HARP, ks[2] + 12, 95, 0.6, 0.4)
drive(nv10, S_(11), [C, D], 1.0); brass(snap(nv10), [67, 71, 74, 0, 76, 74], beat, 0.5, S_(11) + 0.05); chord(la10, GLOCK, [83, 86, 91], 100, 0.6, 0.25)
# ---- ANALOGY: racing: synth bass and fast hats, a hit on "race", stabs on "pit" and "stop"
rc11, pt11, st11, ev11, la11 = WT(11, 'race'), WT(11, 'pit'), WT(11, 'stop'), WT(11, 'every'), WT(11, 'lap')
drive(S_(11), pt11, [Em, G], 1.15); drive(ev11, S_(12), [C, D], 1.15); i = grid(S_(11)) * 2
while i * beat / 4 < S_(12):   # sixteenths of synth bass
    t = i * beat / 4
    if t < pt11 or t > ev11: n(t, 38, 28 + (0, 0, 12, 0)[i % 4], 100, beat * 0.2, 0.22 * env(t, S_(11), S_(12), 0.1)); d(t, HAT, 60, 0.18, 0.04)
    i += 1
hit(rc11, 1.0); run(snap(rc11), [76, 79, 81, 82, 83], beat / 2, TPT, 0.45, 110, pt11)
stab(pt11, [52, 57, 62], 0.9, 0.2); stab(st11, [52, 58, 64], 1.0, 0.25); stab(la11, [50, 57, 62, 66], 0.9)
# ---- FINISH: E MAJOR: a roll into "farther", the theme in full brass, choir and bells, a peak on "trophy"; it drops on "but"
af12, sv12, fa12, wi12, tp12, bu12, nn12, my12 = (WT(12, 'after'), WT(12, 'seven'), WT(12, 'farther'), WT(12, 'win'), WT(12, 'trophy'), WT(12, 'but'), WT(12, 'no'), WT(12, 'money'))
drive(S_(12), fa12, [A_, B_], 1.05, 2, lead=0.4); troll(sv12, fa12, 47, 0.5); sroll(sv12, fa12, 0.5); riser(af12, fa12, 59, 71, 0.1)
hit(fa12, 1.3); stab(fa12, [52, 59, 64, 68, 71]); drive(fa12, bu12, [E_, A_, Csm, B_], 1.2)
brass(snap(fa12), THEMEJ, beat, 1.0, tp12 - 0.02); choir(fa12, bu12, [64, 68, 71, 76], 0.45); gliss(fa12, fa12 + 0.6, 64, 95, g=0.35, root=4)
hit(tp12, 1.2); stab(tp12, [52, 59, 64, 68, 76], 1.0, 0.5); chord(tp12, GLOCK, [88, 92, 95], 110, 1.0, 0.35); n(tp12, TPT, 76, 112, max(0.2, bu12 - tp12), 0.5)
n(bu12, PIZZ, 52, 95, 0.15, 0.4); n(nn12, MTPT, 64, 98, 0.28, 0.5); n(my12, MTPT, 63, 95, 0.7, 0.5); n(my12, TBN, 47, 90, 0.6, 0.35)   # wah-waah
# ---- IRONY: the deflation: a tiptoeing pizz, a tuba, the theme's last bar on a music box, landing on the note it began on
an13, ex13, sr13 = WT(13, 'and'), WT(13, 'exactly'), WT(13, 'started')
tiptoe(an13, sr13, [52, 56, 59, 56], 1.0, every=1); n(an13, TUBA, 40, 95, 0.4, 0.4); n(ex13, TUBA, 35, 95, 0.4, 0.4)
run(snap(ex13), [71, 69, 68, 66], beat, CELESTA, 0.4, 92, sr13); n(sr13, CELESTA, 64, 100, 0.8, 0.5); n(sr13, TUBA, 28, 105, 0.35, 0.55); n(sr13, PIZZ, 52, 105, 0.2, 0.5); d(sr13, WOOD, 90, 0.35, 0.1)
# ---- CTA: the pulse picks up again, warm horns, a bright ring on "trophy" over the tail
wo14, ru14, tp14 = WT(14, 'would'), WT(14, 'run'), WT(14, 'trophy')
drive(S_(14), tp14, [E_, A_], 0.7, 1); pad(S_(14), D_ + 0.3, [52, 59, 64, 68], 0.13); run(snap(ru14), [64, 68, 71, 0, 73], beat, HORN, 0.4, 95, tp14)
chord(tp14, VIB, [68, 71, 76, 80], 100, 1.2, 0.35); gliss(tp14, tp14 + 0.4, 64, 95, g=0.3, root=4); n(tp14, GLOCK, 92, 105, 0.8, 0.3)
n(tp14, TIMP, 40, 105, 0.6, 0.4); chord(tp14, HORN, [64, 68, 71], 100, D_ - tp14 + 0.3, 0.3); chord(tp14, STR, [64, 71, 76], 95, D_ - tp14 + 0.3, 0.16)

mix = reverb(out, SR, 1.5, 0.16)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('music RMS per beat (dB):', ' '.join(f'{i}:{db(mix[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
