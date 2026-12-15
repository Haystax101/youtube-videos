"""Original HYPE score for "What if you had to fly faster than sound with two broken ribs?" (038, music arm: hype). A driving
1947 flight-test anthem in E minor that breaks into E major at MACH 1: four-on-the-floor kick, backbeat snare, eighth hats,
a pumping synth bass, overdriven power chords and big brass stabs carrying the TEST-PILOT THEME (E G A B . D' B A G A),
with timpani and choir (GeneralUser GS soundfont, as 029-037) over tone-built parts (additive sines only, never noise).
Every cue is keyed to the narration's word times (WT), so it follows the Chatterbox voice when timeline.json is replaced:
just re-run. A word the voice spells differently falls back to its beat's start with a warning, never a crash.
HOOK: a rising tone riser, a stab on "faster", a hit on "sound", the groove kicks in; stop-time hits on "two broken ribs".
1947: a big hit on "nineteen", the full groove, a tremolo rattle on "shake", a deflating stab on "can't be done".
YOU: the theme on brass and power chords from "test", a glock glint on "orange", a hit on "rocket".
2 NIGHTS: the groove thins to a moonlit gallop (low strings and pizz in a galloping rhythm, a celesta), a comic falling
glide on "fall off", two stabs on "break" and "ribs".
SECRET: a sneaky staccato pizz bass, a brass hit and timpani on "grounded", tiptoe celesta from "secretly", xylo on "tapes".
HATCH: tension: a low strings ostinato, a heavy hit on "slamming", a brass cluster on "lever", a stop on "can't".
BROOM: a hopeful bounce (pizz, xylophone), a rising run into a hit on "shut".
DROP: a snare and timpani roll from "bomber", a breath of silence on "drops", a hit on "bomb".
ROCKETS: the full hype drop on "light": drums, bass, power chords, brass theme, choir; a snare roll into "shake".
MYSTERY: everything cuts to a suspended pad, a celesta question on "how", near-silence before "You see".
SEE: a low pulse and a curious synth arpeggio that builds, a cluster stab on "wall", a rising run and a hit on "through".
ANALOGY: bright marimba and xylophone, a harp gliss up on "jumping", a splash cymbal on "wave".
MACH 1: a roll into a huge E-major hit on "Mach", the theme on trumpets, then on "smooth" the drums drop to a soaring
choir and string pad (calm air).
MONTH 8: a hush: a low stab on "top secret", tiptoe pizz and a ticking woodblock to "eight months".
IRONY: the theme warm on strings and horn, a glock on "broom", the light warm sting (vibes, harp, horn) on "wife" and
a soft button on "riding".
CTA: the groove light under the question, a button on "comments" ringing over the 0.3 s tail.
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
TPT, TBN, HORN, BRASS, SBRASS, TIMP, HIT, CHOIR = 56, 57, 60, 61, 62, 47, 55, 52
OVD, SYNB, SAW = 29, 38, 81   # overdriven guitar (power chords), synth bass, saw lead (used softly, doubled)
TRIM = {PIANO: 0.15, HARP: 0.18, MARIMBA: 0.18, CHOIR: 0.35, TREM: 2.0, PIZZ: 2.2, GLOCK: 2.5, XYL: 0.9, HORN: 0.6,
        CELLO: 0.6, CBASS: 0.3, SAW: 0.8, OVD: 1.0}
SNARE, CRASH, BDRUM, HAT, OHAT, CLAP, TAMB, SPLASH_, WOOD, TOM = 38, 49, 36, 42, 46, 39, 54, 55, 76, 45   # GM percussion
def note(prog, key, vel, dur, bank=0): return F.note(prog, int(key), int(np.clip(vel, 1, 127)), dur, bank=bank)
def put(t, a, g=1.0):
    if t < 0 or t > T_END: return
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s] * g
def n(t, prog, key, vel, dur, g=1.0, bank=0): put(t, note(prog, key, vel, max(0.05, dur), bank), g * (TRIM.get(prog, 1.0) if not bank else 1.0))
def d(t, key, vel=100, g=1.0, dur=0.3): n(t, 0, key, vel, dur, g, bank=128)
def env(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
def hit(t, g=1.0, low=28, crash=True):
    n(t, TIMP, low + 12, 125, 0.9, 0.9 * g); n(t, HIT, low + 24, 112, 0.6, 0.35 * g); d(t, BDRUM, 125, 0.9 * g, 0.6)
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
def gliss(a, b, lo, hi, prog=HARP, g=0.5, scale=(0, 2, 4, 5, 7, 9, 11), down=False, root=4):   # E major glissando
    ks = [root + 12 * o + s for o in range(10) for s in scale if lo <= root + 12 * o + s <= hi]
    if down: ks = ks[::-1]
    st = (b - a) / max(1, len(ks))
    for j, k in enumerate(ks): n(a + j * st, prog, k, 95, 0.5, g)
mtof = lambda k: 440.0 * 2 ** ((k - 69) / 12)
def sweep(t, k0, k1, dur, g, curve=1.0, harm=6):   # a pitch glide of a soft tone (riser, comic fall)
    m = int(dur * SR)
    if m < 10: return
    x = np.linspace(0, 1, m) ** curve; ph = np.cumsum(mtof(k0 + (k1 - k0) * x)) / SR
    y = sum(np.sin(2 * np.pi * h * ph) / h ** 1.5 for h in range(1, harm + 1)); e = np.ones(m); k = min(m // 4, int(0.02 * SR))
    e[:k] = np.linspace(0, 1, k); e[-k:] = np.linspace(1, 0, k); put(t, y / 1.6 * e * g)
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
BPM = 128; beat = 60 / BPM
# chords: E minor for the danger and the drive, E major for the triumph
Em = [40, 52, 55, 59]; C_ = [36, 48, 52, 55]; G_ = [43, 50, 55, 59]; D_c = [38, 50, 54, 57]; Am = [45, 52, 57, 60]
B7 = [35, 51, 54, 57]; E_ = [40, 52, 56, 59]; A_ = [45, 52, 57, 61]; Bc = [35, 51, 54, 59]; Cs = [37, 49, 52, 56]
THEME = [64, 67, 69, 71, 0, 74, 71, 69, 67, 69, 0, 0]          # E G A B . D' B A G A   (the test-pilot theme, minor)
THEMEM = [64, 68, 69, 71, 0, 76, 75, 71, 73, 71, 0, 0]         # its E-major, Mach-one shape
def groove(a, b, prog, g=1.0, bass=True, guitar=True, hats=True, snare=True, kick=True, half=False):
    """the hype groove: kick on every beat (half-time: 1 and 3), snare on 2 and 4, eighth hats, pumping synth bass
    eighths, power chords on the bar (re-struck on the 'and' of 4)"""
    t = a; i = 0; st = beat / 2
    while t < b - 0.04:
        e = env(t, a, b, 0.1); ch = prog[(i // 8) % len(prog)]; p = i % 8
        if kick and (p % 2 == 0 if not half else p in (0, 4)): d(t, BDRUM, 118 if p == 0 else 105, 0.8 * g * e, 0.3)
        if snare and p in ((2, 6) if not half else (4,)): d(t, SNARE, 108, 0.55 * g * e, 0.2); d(t, CLAP, 90, 0.25 * g * e, 0.2)
        if hats: d(t, HAT if p % 2 == 0 else OHAT, 85 if p % 2 == 0 else 70, 0.6 * g * e, 0.1)
        if bass: n(t, SYNB, ch[0] - 12 + (12 if p % 2 else 0), 110, st * 0.7, 0.5 * g * e)
        if guitar and p in (0, 7): chord(t, OVD, [ch[0] + 12, ch[0] + 19, ch[0] + 24], 105, st * (3.5 if p == 0 else 1.2), 0.22 * g * e)
        t += st; i += 1
def stab(t, keys, g=1.0, dur=0.35): chord(t, BRASS, keys, 120, dur, 0.3 * g); chord(t, SBRASS, keys, 110, dur, 0.15 * g)
def brass(t, keys, step, g=1.0, b=1e9, hold=1.3, low=True):   # the theme on trumpets + horns (+ trombones an octave down)
    run(t, keys, step, TPT, 0.55 * g, 112, b, hold); run(t, keys, step, HORN, 0.4 * g, 105, b, hold)
    if low: run(t, [k - 12 if k else 0 for k in keys], step, TBN, 0.4 * g, 100, b, hold)
def pad(a, b, keys, g=1.0, prog=STR, vel=78): chord(a, prog, keys, vel, max(0.1, b - a), g)
def choir(a, b, keys, g=1.0): chord(a, CHOIR, keys, 85, max(0.1, b - a), g)
S_ = lambda i: B[i]['start'] - 0.05
E__ = lambda i: B[i]['words'][-1]['e']

# ---- HOOK: a tonal riser, a stab on "faster", a hit on "sound", the groove kicks in; stop-time hits on "two broken ribs"
fa0, so0, tw0, bk0, rb0 = WT(0, 'faster'), WT(0, 'sound'), WT(0, 'two'), WT(0, 'broken'), WT(0, 'ribs')
riser(0.02, fa0, 52, 64, 0.12); drone(0.03, so0 + 0.3, 28, 0.9); sroll(0.2, fa0, 0.4, 40, 105)
stab(fa0, [52, 59, 64]); hit(so0, 0.9); groove(so0, tw0 - 0.02, [Em], 0.9, guitar=True)
for t_, ks in ((tw0, [52, 59, 64]), (bk0, [53, 60, 65]), (rb0, [52, 58, 64])):   # stop-time: three hits, no groove
    stab(t_, ks, 1.0); n(t_, TIMP, 40, 120, 0.5, 0.6); d(t_, BDRUM, 120, 0.7, 0.4)
chord(rb0, TREM, [64, 65, 71], 100, E__(0) - rb0 + 0.4, 0.18)
# ---- 1947: a big hit on "nineteen", the full groove, a tremolo rattle on "shake", a deflating stab on "can't be done"
ni1, pl1, sh1, ca1, dn1 = WT(1, 'nineteen'), WT(1, 'planes'), WT(1, 'shake'), WT(1, "can't"), WT(1, 'done')
hit(ni1, 1.0); stab(ni1, [52, 59, 64, 67]); groove(ni1 + 0.02, sh1, [Em, C_, G_, D_c], 1.0)
brass(pl1, THEME[:6], beat / 2, 0.6, sh1)
chord(sh1, TREM, [52, 53, 59, 60], 120, ca1 - sh1 + 0.2, 0.28); troll(sh1, ca1, 40, 0.5, 70, 115)
groove(sh1, ca1, [Em], 0.6, guitar=False)
stab(ca1, [52, 55, 58], 0.9); sweep(dn1, 64, 52, 0.5, 0.05, 0.8); n(dn1, TIMP, 40, 110, 0.6, 0.5)
# ---- YOU: the theme on brass and power chords from "test", a glock glint on "orange", a hit on "rocket"
te2, or2, ro2, pn2 = WT(2, 'test'), WT(2, 'orange'), WT(2, 'rocket'), WT(2, 'plane')
groove(S_(2) + 0.05, E__(2) + 0.25, [Em, G_, D_c, C_], 1.0)
brass(te2, THEME, beat / 2, 0.8, ro2); chord(or2, GLOCK, [76, 79, 83], 105, 0.8, 0.35)
hit(ro2, 0.8, crash=True); stab(ro2, [52, 59, 64, 71]); run(pn2, [64, 67, 71, 76], 0.07, STR, 0.25, 110)
# ---- 2 NIGHTS: a moonlit gallop (low strings and pizz galloping), a celesta, a comic falling glide on "fall off", two
# stabs on "break" and "ribs"
ri3, wf3, fl3, hs3, br3, rb3 = WT(3, 'riding'), WT(3, 'wife'), WT(3, 'fall'), WT(3, 'horse'), WT(3, 'break'), WT(3, 'ribs')
pad(S_(3), fl3, [52, 59, 64], 0.12); n(S_(3), CBASS, 28, 90, fl3 - S_(3), 0.3)
t = S_(3) + 0.05; i = 0
while t < fl3 - 0.05:   # the gallop: da-da-DUM in triplets
    ch = [Em, G_, Am, B7][(i // 6) % 4]; p = i % 3; e = env(t, S_(3), fl3, 0.3)
    n(t, CELLO, ch[0] + 12, 105 if p == 2 else 80, 0.12, 0.4 * e); n(t, PIZZ, ch[[1, 2, 3][p]] + 12, 90, 0.12, 0.3 * e)
    if p == 2: d(t, TOM, 85, 0.3 * e, 0.15)
    t += beat / 3; i += 1
run(ri3, [76, 79, 83, 0, 81, 79], beat / 2, CELESTA, 0.35, 95, fl3); n(wf3, VIB, 83, 90, 0.6, 0.3)
sweep(fl3, 76, 55, 0.6, 0.07, 0.7); n(fl3 + 0.1, XYL, 88, 100, 0.12, 0.3); n(fl3 + 0.22, XYL, 84, 100, 0.12, 0.3)
n(hs3, TIMP, 33, 110, 0.6, 0.5); d(hs3, BDRUM, 115, 0.6, 0.4)
stab(br3, [52, 53, 59], 0.8); stab(rb3, [51, 52, 58], 1.0); chord(rb3, TREM, [64, 65], 100, E__(3) - rb3 + 0.3, 0.14)
# ---- SECRET: a sneaky staccato pizz bass, a brass hit and timpani on "grounded", tiptoe celesta from "secretly", xylo
fi4, gr4, dc4, sc4, tp4 = WT(4, 'finds'), WT(4, 'grounded'), WT(4, 'doctor'), WT(4, 'secretly'), WT(4, 'tapes')
t = S_(4) + 0.05; i = 0
while t < E__(4) + 0.2:   # sneaky bass: E E G A# B . . on the beats, ducking around "grounded"
    if abs(t - gr4) > 0.25: n(t, PIZZ, [40, 40, 43, 46, 47, 0, 45, 43][i % 8] or 40, 100, 0.15, 0.5 * env(t, S_(4), E__(4) + 0.2))
    if i % 2 == 0: d(t, HAT, 70, 0.4, 0.05)
    t += beat / 2; i += 1
chord(fi4, TREM, [64, 70], 85, gr4 - fi4, 0.14)
hit(gr4, 0.9, crash=False); stab(gr4, [52, 58, 64], 1.1, 0.5); d(gr4, CRASH, 95, 0.25, 1.2)
n(dc4, HORN, 59, 95, 0.5, 0.35)
run(sc4, [83, 0, 86, 0, 83, 88], beat / 4, CELESTA, 0.35, 95, tp4 + 0.4); run(tp4, [76, 79, 83], 0.09, XYL, 0.4, 105)
# ---- HATCH: tension: a low strings ostinato, a heavy hit on "slamming", a brass cluster on "lever", a stop on "can't"
lk5, sl5, hv5, lv5, ra5, yc5 = WT(5, 'locking'), WT(5, 'slamming'), WT(5, 'heavy'), WT(5, 'lever'), WT(5, 'right'), WT(5, "can't")
t = S_(5) + 0.05; i = 0
while t < yc5 - 0.05:   # the tension ostinato: E-F-E-G sixteenths in cellos, a low drum pulse
    e = env(t, S_(5), yc5, 0.2); n(t, CELLO, [40, 41, 40, 43][i % 4] + 12, 100 if i % 4 == 0 else 80, beat * 0.22, 0.4 * e)
    if i % 4 == 0: d(t, BDRUM, 100, 0.5 * e, 0.25); n(t, SYNB, 28, 105, beat * 0.4, 0.35 * e)
    t += beat / 4; i += 1
groove(sl5, yc5 - 0.02, [Em], 0.5, guitar=False, bass=False, kick=False)
hit(sl5, 0.9); stab(hv5, [52, 53, 59], 0.6); stab(lv5, [40, 47, 52, 53], 1.1, 0.5); n(lv5, TIMP, 33, 120, 0.7, 0.6)
chord(ra5, TREM, [64, 65, 71], 110, yc5 - ra5, 0.2)
stab(yc5, [40, 46, 52], 0.9, 0.6); sweep(yc5 + 0.05, 59, 47, 0.6, 0.06, 0.6)   # "You can't." the stop
# ---- BROOM: a hopeful bounce (pizz, xylophone), a rising run into a hit on "shut"
fr6, sw6, bm6, sv6, st6 = WT(6, 'friend'), WT(6, 'saws'), WT(6, 'broom'), WT(6, 'shove'), WT(6, 'shut')
t = S_(6) + 0.05; i = 0
while t < st6 - 0.05:
    ch = [G_, D_c, Em, C_][(i // 4) % 4]; e = env(t, S_(6), st6, 0.2)
    n(t, PIZZ, ch[[0, 2, 1, 3][i % 4]] + 12, 100, 0.15, 0.4 * e)
    if i % 2 == 0: d(t, BDRUM, 95, 0.45 * e, 0.2)
    else: d(t, CLAP, 80, 0.2 * e, 0.1)
    t += beat / 2; i += 1
run(sw6, [79, 81, 79, 81], beat / 4, XYL, 0.35, 100); chord(bm6, GLOCK, [79, 83, 86], 100, 0.6, 0.3)
run(sv6, [55, 59, 62, 67, 71, 74], (st6 - sv6) / 6, STR, 0.3, 110); hit(st6, 0.9); stab(st6, [55, 62, 67, 71])
# ---- DROP: a snare and timpani roll from "bomber", a breath of silence on "drops", a hit on "bomb"
bo7, ca7, dr7, lk7, bb7 = WT(7, 'bomber'), WT(7, 'carries'), WT(7, 'drops'), WT(7, 'like'), WT(7, 'bomb')
groove(S_(7) + 0.05, dr7 - 0.05, [Em, D_c], 0.8, half=True); drone(bo7, dr7, 28, 0.9)
sroll(ca7, dr7 - 0.05, 0.7, 40, 122); troll(ca7, dr7 - 0.05, 40, 0.5, 50, 120); riser(ca7, dr7 - 0.05, 52, 71, 0.1)
sweep(dr7, 76, 52, 0.8, 0.06, 0.6)   # the fall
hit(bb7, 1.1); stab(bb7, [40, 47, 52, 59])
# ---- ROCKETS: the full hype drop on "light": drums, bass, power chords, brass theme, choir; a snare roll into "shake"
li8, ro8, bu8, pl8, sh8 = WT(8, 'light'), WT(8, 'rockets'), WT(8, 'burning'), WT(8, 'plane'), WT(8, 'shake')
hit(li8, 1.2); groove(li8 + 0.02, S_(9) + 0.05, [Em, C_, G_, B7], 1.25)
brass(ro8, THEME, beat / 2, 0.9, pl8); choir(ro8, sh8, [64, 71, 76], 0.35); run(bu8, [76, 79, 83, 88], 0.06, SAW, 0.15, 100)
sroll(pl8, sh8, 0.6, 60, 125); chord(sh8, TREM, [64, 65, 71, 72], 125, E__(8) - sh8 + 0.35, 0.3); hit(sh8, 0.8, crash=True)
# ---- MYSTERY: a suspended pad, a two-note celesta question on "how", near-silence before "You see"
so9, hw9, ou9, sd9, ys = WT(9, 'so'), WT(9, 'how'), WT(9, 'outrun'), WT(9, 'sound'), WT(10, 'see')
pad(so9, E__(9) - 0.05, [52, 57, 59, 64], 0.13); n(so9, CBASS, 28, 90, E__(9) - so9, 0.3)
n(hw9, CELESTA, 83, 100, 0.4, 0.5); n(hw9 + 0.32, CELESTA, 87, 100, 0.8, 0.5); n(sd9, HARP, 71, 85, 0.8, 0.3)
# near-silence: nothing is written from the end of the question to "see"
# ---- SEE: a low pulse and a curious synth arpeggio that builds, a cluster stab on "wall", a rising run and hit on "through"
ai10, pi10, wl10, bu10, sl10, th10 = WT(10, 'air'), WT(10, 'piles'), WT(10, 'wall'), WT(10, 'bullet'), WT(10, 'slices'), WT(10, 'through')
n(ys, CBASS, 28, 100, 1.2, 0.5); n(ys, PIANO, 40, 95, 1.2, 0.5)
t = WT(10, 'near'); i = 0
while t < wl10 - 0.03:   # the curious arpeggio, building as the air piles up
    f = (t - ys) / max(0.1, wl10 - ys); ch = [Em, Am][(i // 8) % 2]
    n(t, MARIMBA, ch[[1, 2, 3, 2][i % 4]] + 12, 95, 0.18, (0.25 + 0.3 * f)); n(t, PIZZ, ch[1] + 12, 85, 0.12, 0.25 * f)
    if i % 2 == 0: d(t, BDRUM, 90, 0.3 + 0.3 * f, 0.2)
    t += beat / 2; i += 1
chord(pi10, TREM, [52, 59, 64], 90, wl10 - pi10, 0.16); troll(pi10, wl10, 40, 0.35, 50, 110)
stab(wl10, [52, 53, 58, 59], 1.0, 0.5); n(wl10, TIMP, 33, 125, 0.8, 0.6)
groove(bu10, th10, [Em, G_], 0.9, guitar=False); run(sl10, [52, 55, 59, 64, 67, 71, 76], (th10 - sl10) / 7, STR, 0.3, 112)
hit(th10, 1.1); stab(th10, [52, 59, 64, 71]); chord(th10, STR, [64, 71, 76], 105, E__(10) - th10 + 0.4, 0.16)
# ---- ANALOGY: bright marimba and xylophone, a harp gliss up on "jumping", a splash cymbal on "wave"
sb11, jp11, ov11, wv11 = WT(11, 'speedboat'), WT(11, 'jumping'), WT(11, 'over'), WT(11, 'wave')
groove(S_(11) + 0.05, E__(11) + 0.2, [G_, D_c], 0.7, guitar=False)
t = S_(11) + 0.05; i = 0
while t < E__(11) + 0.2: n(t, MARIMBA, [67, 71, 74, 79][i % 4], 100, 0.18, 0.5 * env(t, S_(11), E__(11) + 0.2)); t += beat / 4; i += 1
n(sb11, XYL, 86, 105, 0.15, 0.4); gliss(jp11, ov11 + 0.2, 62, 91, g=0.4, root=7); d(wv11, SPLASH_, 110, 0.5, 1.2)
chord(wv11, GLOCK, [79, 83, 86], 100, 0.7, 0.3)
# ---- MACH 1: a roll into a huge E-major hit on "Mach", the theme on trumpets; on "smooth" the drums drop to a soaring
# choir and string pad (calm air)
ne12, pa12, mc12, on12, ri12, su12, sm12 = (WT(12, 'needle'), WT(12, 'passes'), WT(12, 'mach'), WT(12, 'one'), WT(12, 'ride'),
                                            WT(12, 'suddenly'), WT(12, 'smooth'))
sroll(ne12, mc12, 0.8, 50, 125); troll(ne12, mc12, 40, 0.6, 60, 125); riser(ne12, mc12, 59, 76, 0.12)
hit(mc12, 1.4); stab(mc12, [52, 56, 59, 64, 68]); chord(mc12, CHOIR, [64, 68, 71, 76], 95, sm12 - mc12, 0.4)
groove(mc12 + 0.02, sm12 - 0.03, [E_, A_], 1.25); brass(on12, THEMEM, beat / 2, 1.0, sm12)
n(sm12, TIMP, 40, 110, 1.0, 0.5); d(sm12, CRASH, 100, 0.35, 2.0)
pad(sm12, S_(13) + 0.3, [52, 59, 64, 68, 71], 0.2); choir(sm12, S_(13) + 0.3, [64, 68, 71, 76], 0.45)
gliss(sm12, sm12 + 0.8, 64, 95, g=0.3); n(sm12, CBASS, 28, 95, S_(13) - sm12 + 0.3, 0.35)
# ---- MONTH 8: a hush: a low stab on "top secret", tiptoe pizz and a ticking woodblock to "eight months"
tp13, sc13, nb13, ei13, mo13 = WT(13, 'top'), WT(13, 'secret'), WT(13, "nobody's"), WT(13, 'eight'), WT(13, 'months')
stab(tp13, [40, 46, 52], 0.7, 0.4); n(tp13, TIMP, 33, 110, 0.6, 0.5); drone(tp13, E__(13) + 0.3, 28, 0.7)
t = sc13 + 0.2; i = 0
while t < mo13 - 0.03:
    n(t, PIZZ, [64, 67, 70, 71][i % 4], 90, 0.12, 0.35); d(t, WOOD, 85, 0.35 if i % 2 == 0 else 0.2, 0.1); t += beat / 2; i += 1
chord(mo13, VIB, [64, 67, 71], 90, 0.8, 0.3)
# ---- IRONY: the theme warm on strings and horn, a glock on "broom", the light warm sting on "wife", a soft button on
# "riding"
fs14, br14, bm14, pl14, wf14, rd14 = WT(14, 'fastest'), WT(14, 'broken'), WT(14, 'broom'), WT(14, 'plane'), WT(14, 'wife'), WT(14, 'riding')
pad(S_(14), E__(14) + 0.3, [52, 59, 64, 68], 0.14); n(S_(14), CBASS, 28, 95, E__(14) - S_(14), 0.3)
groove(fs14, wf14 - 0.05, [E_, A_, Cs, Bc], 0.6, guitar=False, snare=True)
run(fs14, [k + 12 if k else 0 for k in THEMEM], beat / 2, STR, 0.2, 100, br14 + 1.2, 1.6); brass(br14, THEMEM[:8], beat / 2, 0.45, pl14, low=False)
n(br14, TIMP, 40, 95, 0.4, 0.3); chord(bm14, GLOCK, [76, 80, 83], 100, 0.6, 0.3)
chord(wf14, VIB, [68, 71, 76, 80], 100, 1.2, 0.35); gliss(wf14, wf14 + 0.5, 64, 92, g=0.3); chord(wf14, HORN, [56, 64], 95, 1.2, 0.35)
chord(rd14, PIZZ, [64, 68, 71, 76], 105, 0.2, 0.45); n(rd14, GLOCK, 88, 100, 0.6, 0.3)
# ---- CTA: the groove light under the question, a button on "comments" ringing over the 0.3 s tail
bv15, rk15, tl15, cm15 = WT(15, 'brave'), WT(15, 'reckless'), WT(15, 'tell'), WT(15, 'comments')
stab(bv15, [52, 56, 59], 0.5, 0.3); stab(rk15, [52, 55, 58], 0.5, 0.3)
groove(tl15, cm15 - 0.03, [E_, Bc], 0.55, guitar=False)
hit(cm15, 0.8); chord(cm15, STR, [52, 59, 64, 68], 100, D_ - cm15 + 0.3, 0.18); chord(cm15, HORN, [64, 71], 100, D_ - cm15 + 0.3, 0.3)
n(cm15, GLOCK, 88, 110, 0.8, 0.35)

mix = reverb(out, SR, 1.4, 0.14)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('music RMS per beat (dB):', ' '.join(f'{i}:{db(mix[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
