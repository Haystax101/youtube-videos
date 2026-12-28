"""Original EPIC score for "The biggest secret in baseball is mud" (043, music arm: epic). A big, warm Americana-ballpark
epic in D major (an 88 BPM half-time pulse: timpani, low-string ostinato, snare rolls, brass chorales, choir) carrying the
MUD THEME (D F# A . B A F# E D, a wide open pentatonic tune), GeneralUser GS soundfont as 029-038, over tone-built parts
(additive sines only, never noise). Every cue is keyed to the narration's word times (WT), so it follows the Chatterbox
voice when timeline.json is replaced: just re-run. A word the voice spells differently falls back to a prefix match,
then its beat's start, with a warning, never a crash.
HOOK: a string swell and timpani roll, the theme on brass from "major", a hit on "mud"; then sly pizz + celesta from "only".
1920: a respectful hush: a soft D-minor string pad, a lone horn, one soft timpani on "hit", a low choir on "dies".
NEW BALLS: a light pizzicato walk, a glock sparkle on "brand", a comic falling xylophone on "slippery", a stab on "can't".
MESS: a comic oom-pah (tuba, bassoon) plod, a stab on each remedy (tobacco, polish, dirt), a sour brass cluster on "stained".
1938: the Americana march: a hit on "nineteen", snare march, the theme on brass from "coach", a sad trombone slide on "moans".
CREEK: pastoral: strings, harp arpeggios, the theme on flute, a warm celesta on "chocolate".
TEST: a building string ostinato from "scoop", a hit on "rub", a rising run into a bright brass chord on "perfect".
EVERY TEAM: the full epic: drums, timpani, the theme on trumpets and horns, choir; a crash on "every" and "majors".
MYSTERY: everything cuts to a suspended pad, a sly celesta question on "special", near-silence before "You see".
SEE: a curious marimba pulse that builds, stabs on "sticky" and "grip".
ANALOGY: bright xylophone and pizz, a glock on "glue".
SECRET: the sly mysterious cue (sneaky pizz bass, muted trumpet, tiptoe celesta), a hush-hit on "secret", a warm swell on "tub".
IRONY: the epic theme rebuilt (drums, brass, choir) from "tracks", a drop on "but", a warm brass button on "mud".
CTA: the theme soft on horn and strings, the light sting (vibes, harp, glock) on "secret" ringing over the 0.3 s tail.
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
def gliss(a, b, lo, hi, prog=HARP, g=0.5, scale=(0, 2, 4, 5, 7, 9, 11), down=False, root=2):   # D major glissando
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
BPM = 88; beat = 60 / BPM
# chords: D major for the warm ballpark epic, D minor for 1920
D = [38, 50, 54, 57]; G = [43, 50, 55, 59]; A = [45, 52, 57, 61]; Bm = [47, 50, 54, 59]; Em = [40, 52, 55, 59]
Dm = [38, 50, 53, 57]; A7 = [45, 52, 55, 61]
THEME = [62, 66, 69, 0, 71, 69, 66, 64, 62, 0, 0, 0]       # D F# A . B A F# E D   (the mud theme)
THEME2 = [69, 71, 74, 0, 78, 76, 74, 71, 74, 0, 0, 0]      # its answering, higher phrase (A B D' . F#' E' D' B D')
def epic(a, b, prog, g=1.0, drums=True, strings=True, brass_=True, snare=True):
    """the epic pulse: timpani and kick on 1, snare on 3 (half time), a low tom on the 'and' of 4, a low-string ostinato
    in eighths (root root fifth root), horn / trombone / string chords held per bar"""
    t = a; i = 0; st = beat / 2
    while t < b - 0.04:
        e = env(t, a, b, 0.12); ch = prog[(i // 8) % len(prog)]; p = i % 8
        if drums:
            if p == 0: d(t, BDRUM, 120, 0.8 * g * e, 0.4); n(t, TIMP, ch[0] + 12 if ch[0] < 41 else ch[0], 115, 0.5, 0.55 * g * e)
            if p == 4 and snare: d(t, SNARE, 105, 0.45 * g * e, 0.2)
            if p == 7: d(t, LTOM, 95, 0.35 * g * e, 0.2)
            if p in (2, 6): d(t, RIDE, 70, 0.18 * g * e, 0.3)
        if strings: n(t, CELLO, [ch[0], ch[0], ch[0] + 7, ch[0]][p % 4] + 12, 105 if p % 4 == 0 else 85, st * 0.8, 0.45 * g * e)
        if p == 0:
            dur = min(st * 8, b - t)
            if brass_: chord(t, HORN, [k + 12 for k in ch[1:]], 92, dur, 0.18 * g * e); chord(t, TBN, ch[:2], 90, dur, 0.15 * g * e)
            if strings: chord(t, STR, [k + 12 for k in ch[1:]], 85, dur, 0.14 * g * e)
        t += st; i += 1
def stab(t, keys, g=1.0, dur=0.35): chord(t, BRASS, keys, 120, dur, 0.3 * g); chord(t, SBRASS, keys, 110, dur, 0.15 * g)
def brass(t, keys, step, g=1.0, b=1e9, hold=1.3, low=True):   # the theme on trumpets + horns (+ trombones an octave down)
    run(t, keys, step, TPT, 0.5 * g, 110, b, hold); run(t, keys, step, HORN, 0.45 * g, 105, b, hold)
    if low: run(t, [k - 12 if k else 0 for k in keys], step, TBN, 0.4 * g, 100, b, hold)
def pad(a, b, keys, g=1.0, prog=STR, vel=78): chord(a, prog, keys, vel, max(0.1, b - a), g)
def choir(a, b, keys, g=1.0): chord(a, CHOIR, keys, 85, max(0.1, b - a), g)
def sneak(a, b, g=1.0, keys=(38, 0, 41, 0, 44, 45, 0, 41)):   # the sly secret bass: staccato pizz, a soft hat
    t = a; i = 0
    while t < b - 0.04:
        k = keys[i % len(keys)]; e = env(t, a, b, 0.15)
        if k: n(t, PIZZ, k + 12, 100, 0.14, 0.5 * g * e)
        if i % 2 == 1: d(t, HAT, 60, 0.3 * g * e, 0.05)
        t += beat / 2; i += 1
S_ = lambda i: B[i]['start'] - 0.05
E__ = lambda i: B[i]['words'][-1]['e']

# ---- HOOK: a string swell and timpani roll, the theme on brass from "major", a hit on "mud"; sly pizz + celesta from "only"
ma0, md0, on0, kn0, cm0 = WT(0, 'major'), WT(0, 'mud'), WT(0, 'only'), WT(0, 'know'), WT(0, 'comes')
riser(0.02, ma0, 50, 62, 0.1); troll(0.05, ma0, 38, 0.5, 50, 115); drone(0.03, md0 + 0.4, 26, 0.8)
hit(ma0, 0.9); epic(ma0, md0 - 0.03, [D, G], 0.9); brass(ma0 + 0.05, THEME[:8], (md0 - ma0) / 8, 0.75, md0 - 0.02)
hit(md0, 1.1); stab(md0, [50, 57, 62, 66]); choir(md0, on0, [62, 66, 69], 0.3)
sneak(on0 - 0.05, S_(1) + 0.1, 0.9); chord(on0, TREM, [62, 63, 69], 80, S_(1) - on0, 0.1)
run(kn0, [81, 0, 84, 0, 81, 86], beat / 4, CELESTA, 0.35, 95, S_(1)); n(cm0, MTPT, 69, 90, 0.5, 0.35)
# ---- 1920: a respectful hush: a soft D-minor string pad, a lone horn, one soft timpani on "hit", a low choir on "dies"
ni1, ba1, ht1, dk1, se1, di1 = WT(1, 'nineteen'), WT(1, 'batter'), WT(1, 'hit'), WT(1, 'dark'), WT(1, 'see'), WT(1, 'dies')
n(ni1, TIMP, 38, 90, 0.8, 0.4); pad(ni1, ht1, [50, 53, 57], 0.12); n(ni1, CBASS, 26, 85, ht1 - ni1, 0.3)
run(ba1, [62, 65, 69, 0, 67], beat / 2, HORN, 0.3, 85, ht1)
n(ht1, TIMP, 38, 85, 1.0, 0.35); pad(ht1 + 0.1, di1, [46, 50, 53, 58], 0.09)   # no hit: a soft drum, the strings go quiet
n(dk1, CELLO, 50, 70, se1 - dk1, 0.25); n(se1, CELLO, 49, 65, di1 - se1, 0.22)
choir(di1, S_(2) + 0.25, [50, 53, 57], 0.22); pad(di1, S_(2) + 0.25, [38, 50, 53], 0.1); n(di1, HORN, 57, 70, 1.0, 0.25)
# ---- NEW BALLS: a light pizzicato walk, a glock sparkle on "brand", a falling xylophone on "slippery", a stab on "can't"
um2, bn2, sh2, sl2, pt2, ca2, gr2 = (WT(2, 'umpires'), WT(2, 'brand'), WT(2, 'shiny'), WT(2, 'slippery'),
                                     WT(2, 'pitchers'), WT(2, "can't"), WT(2, 'grip'))
t = um2; i = 0
while t < ca2 - 0.04:   # the walk: a pizz bass and a soft kick, D G A D
    ch = [D, G, A, D][(i // 4) % 4]; e = env(t, um2, ca2, 0.2)
    n(t, PIZZ, ch[[0, 2, 1, 3][i % 4]] + 12, 100, 0.15, 0.45 * e)
    if i % 2 == 0: d(t, BDRUM, 90, 0.35 * e, 0.2)
    t += beat / 2; i += 1
pad(um2, ca2, [62, 66, 69], 0.08); chord(bn2, GLOCK, [86, 90, 93], 105, 0.9, 0.35); n(sh2, CELESTA, 93, 100, 0.6, 0.35)
run(sl2, [84, 81, 78, 74, 71, 66], 0.07, XYL, 0.4, 105, pt2 + 0.3)
stab(ca2, [50, 56, 62], 0.8); n(gr2, TBN, 45, 100, 0.5, 0.4); n(gr2 + 0.25, TBN, 44, 95, 0.6, 0.35)
# ---- MESS: a comic oom-pah (tuba, bassoon) plod, a stab on each remedy, a sour brass cluster on "stained"
tb3, po3, di3, st3, sc3 = WT(3, 'tobacco'), WT(3, 'polish'), WT(3, 'dirt'), WT(3, 'stained'), WT(3, 'scratched')
t = S_(3) + 0.05; i = 0
while t < st3 - 0.04:   # oom (tuba) - pah (bassoon chord)
    ch = [D, A, D, A7][(i // 2) % 4]; e = env(t, S_(3), st3, 0.2)
    if i % 2 == 0: n(t, TUBA, ch[0], 105, beat * 0.45, 0.5 * e)
    else: chord(t, BSN, [ch[1], ch[2]], 90, beat * 0.3, 0.3 * e); d(t, WOOD, 70, 0.2 * e, 0.1)
    t += beat / 2; i += 1
for t_, k in ((tb3, 62), (po3, 64), (di3, 66)): n(t_, XYL, k + 12, 105, 0.2, 0.4); n(t_, HORN, k, 95, 0.3, 0.3)
stab(st3, [50, 51, 56, 57], 0.9, 0.5); stab(sc3, [49, 50, 55, 56], 0.8, 0.5); chord(sc3, TREM, [62, 63], 90, E__(3) - sc3 + 0.3, 0.12)
# ---- 1938: the Americana march: a hit on "nineteen", snare march, the theme on brass from "coach", a sad trombone slide
ni4, co4, bl4, um4, mo4, sp4 = WT(4, 'nineteen'), WT(4, 'coach'), WT(4, 'blackburne'), WT(4, 'umpire'), WT(4, 'moans'), WT(4, 'slippery')
hit(ni4, 1.0); stab(ni4, [50, 57, 62, 66]); epic(ni4 + 0.02, um4, [D, G, D, A], 1.0)
t = ni4 + beat * 2; i = 0
while t < um4 - 0.04: d(t, SNARE, 80 if i % 4 else 100, 0.3 * env(t, ni4, um4, 0.2), 0.1); t += beat / 4 if i % 4 == 3 else beat / 2; i += 1
brass(co4, THEME[:9], beat / 2, 0.8, um4 - 0.05); chord(bl4, GLOCK, [78, 81, 86], 100, 0.6, 0.25)
pad(um4, E__(4) + 0.3, [50, 54, 57], 0.1); n(um4, CBASS, 26, 85, E__(4) - um4, 0.3)
n(mo4, TBN, 50, 100, 0.35, 0.45); n(mo4 + 0.3, TBN, 49, 95, 0.35, 0.42); n(mo4 + 0.6, TBN, 48, 90, 0.8, 0.4)   # wah-wah-waah
run(sp4, [81, 78, 74], 0.08, XYL, 0.3, 100)
# ---- CREEK: pastoral: strings, harp arpeggios, the theme on flute, a warm celesta on "chocolate"
cr5, ch5, ne5, ch5b, pu5 = WT(5, 'creek'), WT(5, 'childhood'), WT(5, 'jersey'), WT(5, 'chocolate'), WT(5, 'pudding')
pad(S_(5), E__(5) + 0.4, [50, 57, 62, 66], 0.16); n(S_(5), CBASS, 26, 85, E__(5) - S_(5) + 0.3, 0.3); gliss(S_(5), cr5, 62, 86, g=0.3)
t = cr5; i = 0
while t < E__(5) + 0.3:   # harp arpeggio, D G Bm A
    ch = [D, G, Bm, A][(i // 8) % 4]; n(t, HARP, ch[[0, 1, 2, 3, 2, 1, 2, 3][i % 8]] + 12, 90, 0.6, 0.5 * env(t, cr5, E__(5) + 0.3, 0.3)); t += beat / 2; i += 1
run(ch5, [74, 78, 81, 0, 83, 81, 78, 76, 74], beat / 2, FLUTE, 0.5, 95, ne5 + 0.6, 1.6)
chord(ch5b, CELESTA, [78, 81, 86], 95, 0.8, 0.3); n(pu5, VIB, 74, 90, 0.8, 0.3)
# ---- TEST: a building string ostinato from "scoop", a hit on "rub", a rising run into a bright brass chord on "perfect"
sc6, ja6, rb6, sh6, go6, le6, pf6 = (WT(6, 'scoop'), WT(6, 'jar'), WT(6, 'rub'), WT(6, 'shine'), WT(6, 'gone'),
                                     WT(6, 'leather'), WT(6, 'perfect'))
t = sc6; i = 0
while t < pf6 - 0.04:   # D-E-F#-E sixteenths in the strings, growing
    f = (t - sc6) / max(0.1, pf6 - sc6); ch = [D, G, A, A][(i // 16) % 4]
    n(t, STR, [ch[0], ch[0] + 2, ch[0] + 4, ch[0] + 2][i % 4] + 24, 90, beat * 0.25, (0.12 + 0.18 * f))
    if i % 4 == 0: d(t, BDRUM, 95, 0.3 + 0.3 * f, 0.3)
    t += beat / 4; i += 1
n(ja6, GLOCK, 86, 100, 0.5, 0.3); hit(rb6, 0.7, crash=False); stab(rb6, [50, 57, 62], 0.6)
n(sh6, CELESTA, 90, 100, 0.5, 0.3); n(go6, PIZZ, 50, 100, 0.2, 0.4); troll(le6, pf6, 38, 0.4, 50, 115)
run(le6, [62, 66, 69, 74, 78], (pf6 - le6) / 5, STR, 0.28, 110)
hit(pf6, 1.0); stab(pf6, [50, 57, 62, 66, 69]); chord(pf6, STR, [66, 69, 74, 78], 105, E__(6) - pf6 + 0.6, 0.18)
chord(pf6, GLOCK, [86, 90, 93], 105, 0.9, 0.3)
# ---- EVERY TEAM: the full epic: drums, timpani, the theme on trumpets and horns, choir; crashes on "every" and "majors"
so7, ag7, wa7, ni7, ev7, mj7, do7 = WT(7, 'soon'), WT(7, 'american'), WT(7, 'wants'), WT(7, 'nineteen'), WT(7, 'every'), WT(7, 'majors'), WT(7, 'does')
hit(so7, 1.0); epic(so7 + 0.02, E__(7) + 0.3, [D, G, Bm, A], 1.2)
brass(ag7, THEME, beat / 2, 0.9, ni7); brass(ni7, THEME2, beat / 2, 0.9, E__(7) + 0.3)
choir(wa7, E__(7) + 0.3, [62, 66, 69, 74], 0.35); sroll(wa7 + 0.3, ni7, 0.4, 50, 110)
hit(ev7, 1.0); stab(ev7, [50, 57, 62, 66]); hit(mj7, 1.2); stab(mj7, [50, 57, 62, 66, 69]); gliss(mj7, mj7 + 0.6, 62, 93, g=0.3)
chord(do7, GLOCK, [86, 90, 93], 105, 0.8, 0.3)
# ---- MYSTERY: everything cuts to a suspended pad, a sly celesta question on "special", near-silence before "You see"
so8, ma8, cr8, sp8, ys = WT(8, 'so'), WT(8, 'makes'), WT(8, "creek's"), WT(8, 'special'), WT(9, 'see')
pad(so8 - 0.02, E__(8) - 0.05, [50, 55, 57, 62], 0.12); n(so8, CBASS, 26, 85, E__(8) - so8, 0.28)
run(ma8, [74, 0, 77, 0], beat / 2, PIZZ, 0.35, 95, sp8); n(cr8, MTPT, 69, 80, 0.4, 0.3)
n(sp8, CELESTA, 86, 100, 0.4, 0.5); n(sp8 + 0.3, CELESTA, 92, 100, 0.8, 0.5); n(sp8, HARP, 69, 85, 0.8, 0.3)
# near-silence: nothing is written from the end of the question to "see"
# ---- SEE: a curious marimba pulse that builds, stabs on "sticky" and "grip"
fi9, cl9, sa9, st9, ad9, gr9 = WT(9, 'fine'), WT(9, 'clay'), WT(9, 'sand'), WT(9, 'sticky'), WT(9, 'adds'), WT(9, 'grip')
n(ys, CBASS, 26, 100, 1.2, 0.45); n(ys, PIANO, 38, 95, 1.2, 0.5)
t = fi9; i = 0
while t < gr9 - 0.03:
    f = (t - fi9) / max(0.1, gr9 - fi9); ch = [D, Em, G, A][(i // 8) % 4]
    n(t, MARIMBA, ch[[1, 2, 3, 2][i % 4]] + 12, 95, 0.18, (0.25 + 0.3 * f)); n(t, PIZZ, ch[1] + 12, 85, 0.12, 0.25 * f)
    if i % 2 == 0: d(t, BDRUM, 90, 0.25 + 0.3 * f, 0.2)
    t += beat / 2; i += 1
n(cl9, VIB, 74, 90, 0.5, 0.3); run(sa9, [86, 88, 90], 0.06, GLOCK, 0.25, 95)
stab(st9, [50, 52, 57], 0.6, 0.4); n(st9, TIMP, 38, 105, 0.5, 0.4)
troll(ad9, gr9, 38, 0.35, 50, 110); hit(gr9, 0.9); stab(gr9, [50, 57, 62, 66], 0.9); chord(gr9, STR, [62, 69, 74], 100, E__(9) - gr9 + 0.4, 0.15)
# ---- ANALOGY: bright xylophone and pizz, a glock on "glue"
fi10, sp10, gl10 = WT(10, 'finest'), WT(10, 'sandpaper'), WT(10, 'glue')
t = S_(10) + 0.05; i = 0
while t < E__(10) + 0.2:
    e = env(t, S_(10), E__(10) + 0.2, 0.2); n(t, XYL, [74, 78, 81, 78][i % 4], 100, 0.12, 0.3 * e)
    if i % 2 == 0: n(t, PIZZ, [50, 57, 55, 57][(i // 2) % 4], 100, 0.15, 0.4 * e)
    if i % 4 == 2: d(t, WOOD, 75, 0.2 * e, 0.1)
    t += beat / 4 if i % 8 < 4 else beat / 2; i += 1
n(fi10, HORN, 62, 95, 0.6, 0.3); run(sp10, [74, 76, 78, 81], 0.06, MARIMBA, 0.5, 100); chord(gl10, GLOCK, [81, 86, 90], 105, 0.8, 0.35)
# ---- SECRET: the sly mysterious cue (sneaky pizz bass, muted trumpet, tiptoe celesta), a hush-hit on "secret", a warm swell
to11, fa11, dg11, se11, ev11, tb11 = WT(11, 'today'), WT(11, 'family'), WT(11, 'digs'), WT(11, 'secret'), WT(11, 'every'), WT(11, 'tub')
sneak(to11, ev11 - 0.05, 1.0); drone(to11, ev11, 26, 0.6); chord(to11, TREM, [62, 63, 69], 75, se11 - to11, 0.08)
run(fa11, [69, 0, 70, 69, 0, 0, 66, 0], beat / 2, MTPT, 0.35, 90, dg11 + 0.6)
run(dg11, [86, 0, 89, 0, 86, 91], beat / 4, CELESTA, 0.35, 95, se11)
n(se11, TIMP, 38, 105, 0.7, 0.45); stab(se11, [50, 56, 62], 0.55, 0.45); chord(se11, TREM, [74, 75], 90, ev11 - se11, 0.12)
pad(ev11, E__(11) + 0.4, [50, 57, 62, 66], 0.16); chord(ev11, HORN, [62, 66, 69], 95, E__(11) - ev11 + 0.4, 0.3)
n(tb11, GLOCK, 86, 100, 0.6, 0.3); n(tb11, HARP, 74, 90, 0.8, 0.3)
# ---- IRONY: the epic theme rebuilt from "tracks", a drop on "but", a warm brass button on "mud"
tr12, pi12, hi12, cm12, bu12, rp12, bk12, md12 = (WT(12, 'tracks'), WT(12, 'pitch'), WT(12, 'high'), WT(12, 'cameras'), WT(12, 'but'),
                                                  WT(12, 'replace'), WT(12, 'bucket'), WT(12, 'mud'))
hit(tr12, 0.9); epic(tr12 + 0.02, bu12 - 0.05, [D, G, A], 1.0); brass(pi12, THEME[:9], beat / 2, 0.8, bu12 - 0.05)
run(hi12, [86, 90, 93, 98], 0.05, GLOCK, 0.25, 100); stab(cm12, [50, 57, 62, 66], 0.8)
pad(bu12, md12, [50, 55, 59, 62], 0.12); n(bu12, CBASS, 31, 90, md12 - bu12, 0.3); n(rp12, HORN, 62, 90, 0.5, 0.3)
n(bk12, PIZZ, 50, 100, 0.2, 0.4); hit(md12, 0.7, crash=False); chord(md12, HORN, [62, 66, 69], 105, 1.0, 0.4)
chord(md12, TBN, [38, 50], 100, 1.0, 0.35); chord(md12, STR, [62, 66, 69, 74], 95, S_(13) - md12 + 0.3, 0.15)
# ---- CTA: the theme soft on horn and strings, the light sting (vibes, harp, glock) on "secret" ringing over the tail
wo13, se13 = WT(13, 'would'), WT(13, 'secret')
pad(S_(13), D_ + 0.3, [50, 57, 62, 66], 0.14); n(S_(13), CBASS, 26, 90, D_ - S_(13) + 0.3, 0.3)
run(wo13, [62, 66, 69, 0, 71, 69], (se13 - wo13) / 6, HORN, 0.35, 90, se13)
chord(se13, VIB, [66, 69, 74, 78], 100, 1.2, 0.35); gliss(se13, se13 + 0.45, 62, 93, g=0.3); n(se13, GLOCK, 90, 105, 0.8, 0.3)
n(se13, TIMP, 38, 95, 0.6, 0.3); chord(se13, STR, [62, 69, 74], 95, D_ - se13 + 0.3, 0.16)

mix = reverb(out, SR, 1.5, 0.16)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('music RMS per beat (dB):', ' '.join(f'{i}:{db(mix[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
