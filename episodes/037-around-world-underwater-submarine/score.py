"""Original EPIC score for "They sailed around the world underwater in a submarine" (037, music arm: epic). A grand naval
adventure in D minor that opens into D major: a driving strings ostinato, low brass carrying the NAVAL THEME (D A D' C' A G
A . F G A D' C'), timpani and choir (GeneralUser GS soundfont, as 029-035) over tone-built parts (additive sines only, never
noise). Every cue is keyed to the narration's word times (WT), so it follows the Chatterbox voice when timeline.json is
replaced: just re-run. A word the voice spells differently falls back to its beat's start with a warning, never a crash.
HOOK (the deep): a low D drone, a dark choir pad and harp shimmer, a cello ostinato that starts to move; a timpani swell
on "world", a stab on "ever", a high celesta question on "one person", a soft horn on "sees you".
1960: the grand theme: a hit on "nineteen", the strings ostinato and low brass (trombone and tuba) with the theme from
"sailor", a brass chord on "giant", a timpani roll into "nuclear submarine".
SECRET: the ostinato drops to hushed pizz; a mysterious celesta and tremolo from "almost", a low horn on "real plan".
NONSTOP: a snare and timpani roll from "captain" to "announces", silence for a beat, then the rousing swell: a big hit on
"around", the full orchestra in D major with the theme on trumpets and horns and the choir from "nonstop", a crash on
"underwater".
MAGELLAN: the exploring motif (flute and horn) over harp arpeggios and a lighter ostinato; a glock glint on "Magellan".
AWFUL DAY: D minor again: a dark stab on "awful", tension stabs (brass clusters, timpani) on "stones", "breaks" and
"dies", a tremolo bed rising between them.
SOUTH AMERICA: a driving rowing ostinato (low strings, tom-like timpani), a rising horn line, a hit on "warship".
MYSTERY: a suspended pad, a two-note celesta question on "how", a soft timpani roll fading to near-silence before "You see".
SEE: one low note and a thin pad, a curious harp/pizz figure, a warm rising flute on "fresh air".
SNORKEL: a playful bassoon and pizz oom-pah, xylophone, a tone "boing" glide on "snorkel".
MACTAN (DAY 37): tropical warmth with a hint of mystery: marimba and vibes in G, a harp, a low drone on "killed", a celesta
shimmer on "fisherman", a tremolo sting on "spots" and "periscope".
PHOTOGRAPH: a glock ping on "photograph"; the COMIC STING on "sea monster" (tuba and bassoon lumbering down, a trombone wah).
HOMECOMING (DAY 60): a snare roll into a big D-major hit on "home", the theme as a triumphant trumpet fanfare, choir and
crash, a brass chord on "president", a final rising run on "world".
IRONY: a warm swell with the theme on strings and horn, a soft glow on "witness", and the wry button: the comic tuba and
bassoon figure again on "sea monster", lighter.
CTA: light pizz and glock under the question, a button on "months" ringing over the 0.3 s tail.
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
MARIMBA = 12
PIANO, CELESTA, GLOCK, VIB, XYL, HARP, STR, TREM, PIZZ, CELLO, CBASS = 0, 8, 9, 11, 13, 46, 48, 44, 45, 42, 43
TPT, TBN, TUBA, HORN, BRASS, CLAR, BASSOON, PICC, FLUTE, TIMP, HIT, CHOIR = 56, 57, 58, 60, 61, 71, 70, 72, 73, 47, 55, 52
TRIM = {PIANO: 0.2, HARP: 0.22, CBASS: 0.3, FLUTE: 0.12, PICC: 0.45, CHOIR: 0.35, TUBA: 1.6, TREM: 2.0, PIZZ: 1.4,
        GLOCK: 1.5, XYL: 0.45, CELLO: 0.6, MARIMBA: 0.3}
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
BPM = 100; beat = 60 / BPM
TOM = 45   # GM low tom (bank 128)
# chords: D minor for the deep and the danger, D major for the triumph, G major for Mactan and the snorkel
Dm = [38, 50, 53, 57]; Bb = [34, 50, 53, 58]; Gm = [43, 50, 55, 58]; A7 = [33, 49, 52, 55]; C_ = [36, 48, 52, 55]
F_ = [41, 48, 53, 57]; D = [38, 50, 54, 57]; G = [43, 50, 55, 59]; A = [45, 52, 57, 61]; Bm = [35, 50, 54, 59]
Em = [40, 52, 55, 59]
THEME = [62, 69, 74, 72, 69, 67, 69, 0, 65, 67, 69, 74, 72, 0, 0, 0]           # D A D' C' A G A . F G A D' C'  (minor)
THEMEM = [62, 69, 74, 73, 69, 67, 69, 0, 66, 67, 69, 74, 76, 0, 74, 0]          # its D-major, homecoming shape
EXPLORE = [69, 71, 74, 76, 78, 76, 74, 0, 71, 74, 79, 78, 0, 0]                # the exploring motif (Magellan's route)
def ostinato(a, b, prog, g=1.0, st_=None, low=True, timp=True, snare=False, octave=12):
    """the strings ostinato: driving spiccato strings in eighths (root-fifth-octave), cellos and basses on 1 and 3,
    timpani on the downbeat, a snare on 2 and 4 when it marches"""
    t = a; i = 0; st = st_ or beat / 2
    while t < b - 0.04:
        e = env(t, a, b, 0.12); ch = prog[(i // 8) % len(prog)]; p = i % 8
        n(t, STR, ch[[0, 2, 1, 2, 0, 3, 1, 2][p]] + octave, 100 if p % 2 == 0 else 82, st * 0.8, 0.17 * g * e)
        if low and p in (0, 4): n(t, CELLO, ch[0] + 12, 108, beat * 0.8, 0.45 * g * e); n(t, CBASS, ch[0], 105, beat * 0.8, 0.45 * g * e)
        if timp and p == 0: n(t, TIMP, ch[0] + 12 if ch[0] < 41 else ch[0], 100, 0.5, 0.35 * g * e)
        if snare and p in (2, 6): d(t, SNARE, 95, 0.25 * g * e, 0.15)
        t += st; i += 1
def fanfare(t, keys, step, g=1.0, prog=TPT, vel=112, hold=1.2, b=1e9):   # a trumpet call doubled by horn an octave down
    run(t, keys, step, prog, 0.6 * g, vel, b, hold); run(t, [k - 12 if k else 0 for k in keys], step, HORN, 0.35 * g, vel - 5, b, hold)
def brass(t, keys, step, g=1.0, b=1e9, hold=1.3, low=False):   # the theme on horns (+ trombones an octave down if low)
    run(t, keys, step, HORN, 0.55 * g, 105, b, hold)
    if low: run(t, [k - 12 if k else 0 for k in keys], step, TBN, 0.4 * g, 100, b, hold)
def pad(a, b, keys, g=1.0, prog=STR, vel=78): chord(a, prog, keys, vel, max(0.1, b - a), g)
def choir(a, b, keys, g=1.0): chord(a, CHOIR, keys, 85, max(0.1, b - a), g)
def alarmstab(t, g=1.0):   # the danger stab: a low brass cluster, a high tremolo, a timpani hit, a short falling glide
    chord(t, BRASS, [50, 51, 57, 58], 120, 0.35, 0.3 * g); chord(t, TREM, [74, 75, 80], 110, 0.7, 0.22 * g)
    n(t, TIMP, 38, 122, 0.7, 0.6 * g); d(t, BDRUM, 115, 0.45 * g, 0.4); sweep(t + 0.08, 81, 69, 0.4, 0.05 * g, 0.8)
def comic(t, g=1.0):   # the comic sea-monster sting: tuba and bassoon lumbering down, a trombone "wah-wah"
    for j, k in enumerate([45, 44, 43, 38]): n(t + j * 0.16, TUBA, k, 110, 0.22 if j < 3 else 0.6, 0.5 * g); n(t + j * 0.16, BASSOON, k + 12, 100, 0.2 if j < 3 else 0.5, 0.35 * g)
    sweep(t + 0.7, 58, 52, 0.45, 0.06 * g, 1.2); n(t + 0.7, TBN, 58, 100, 0.25, 0.4 * g); n(t + 0.95, TBN, 52, 95, 0.5, 0.4 * g)
    n(t + 0.66, XYL, 86, 100, 0.15, 0.3 * g)
S_ = lambda i: B[i]['start'] - 0.05
E_ = lambda i: B[i]['words'][-1]['e']

# ---- HOOK (the deep): a low D drone, a dark choir pad and harp shimmer, a cello ostinato that starts to move; timpani swell
# on "world", a stab on "ever", a high celesta question on "one person", a soft horn on "sees you"
wd0, nv0, cm0, on0, ps0, se0 = WT(0, 'world'), WT(0, 'ever'), WT(0, 'coming'), WT(0, 'one'), WT(0, 'person'), WT(0, 'sees')
drone(0.03, S_(1) + 0.5, 26, 1.0); choir(0.05, S_(1) + 0.2, [50, 57, 62], 0.3); pad(0.05, S_(1) + 0.2, [38, 45, 50], 0.25)
run(0.1, [74, 77, 81, 86, 81, 77], 0.12, HARP, 0.35, 90)
t = 0.3; i = 0
while t < S_(1):   # the cello ostinato: eighths on D, rising a step every bar
    n(t, CELLO, [38, 38, 45, 38, 41, 38, 45, 50][i % 8], 95 if i % 2 == 0 else 75, beat * 0.45, 0.35 * env(t, 0.3, S_(1), 0.4)); t += beat / 2; i += 1
troll(wd0 - 0.6, wd0, 38, 0.6, 50, 110); n(wd0, TIMP, 38, 120, 0.8, 0.6); chord(wd0, STR, [50, 57, 62, 65], 100, nv0 - wd0 + 0.4, 0.18)
chord(nv0, BRASS, [50, 53, 57], 112, 0.6, 0.25); n(nv0, TIMP, 33, 118, 0.6, 0.45)
chord(cm0, HORN, [53, 57], 90, on0 - cm0, 0.3)
run(on0, [81, 0, 86], 0.18, CELESTA, 0.4, 105); n(ps0, GLOCK, 86, 100, 0.8, 0.25)
n(se0, HORN, 62, 98, 0.5, 0.45); n(se0 + 0.45, HORN, 69, 95, E_(0) - se0 + 0.3, 0.4)
# ---- 1960: the grand theme: a hit on "nineteen", the strings ostinato and low brass with the theme from "sailor", a
# brass chord on "giant", a timpani roll into "nuclear submarine"
ni1, sl1, gi1, nu1, sb1 = WT(1, 'nineteen'), WT(1, 'sailor'), WT(1, 'giant'), WT(1, 'nuclear'), WT(1, 'submarine')
hit(ni1, 0.9, 26); chord(ni1, BRASS, [50, 57, 62], 115, 0.5, 0.3)
ostinato(ni1 + 0.05, E_(1) + 0.35, [Dm, Bb, F_, C_], 1.0)
brass(sl1, THEME, beat / 2, 0.9, E_(1) + 0.3, low=True)
chord(gi1, BRASS, [53, 57, 62], 110, 0.6, 0.22); d(gi1, CRASH, 90, 0.15, 1.0)
troll(nu1 - 0.3, sb1, 38, 0.5, 60, 115); hit(sb1, 0.7, 26, crash=False); chord(sb1, STR, [62, 65, 69, 74], 105, E_(1) - sb1 + 0.4, 0.15)
# ---- SECRET: hushed pizz; a mysterious celesta and tremolo from "almost", a low horn on "real plan"
cr2, nm2, al2, kn2, rl2, pl2 = WT(2, 'crew'), WT(2, 'normal'), WT(2, 'almost'), WT(2, 'knows'), WT(2, 'real'), WT(2, 'plan')
t = S_(2) + 0.05; i = 0
while t < al2 - 0.05:   # the relaxed pizz (they think it's a normal trip)
    ch = [Dm, Bb][(i // 8) % 2]; n(t, PIZZ, ch[[1, 3, 2, 3][i % 4]] + 12, 92, 0.2, 0.35); t += beat / 2; i += 1
n(cr2, CBASS, 26, 95, al2 - cr2, 0.35); n(nm2, GLOCK, 81, 90, 0.5, 0.2)
chord(al2, TREM, [62, 65, 69], 85, E_(2) - al2 + 0.3, 0.16); drone(al2, E_(2) + 0.3, 26, 0.8)
run(al2 + 0.05, [81, 77, 80, 0, 81, 0, 86], beat / 2, CELESTA, 0.32, 100, E_(2))
n(kn2, TIMP, 38, 90, 0.4, 0.3); n(rl2, HORN, 50, 100, 0.4, 0.5); n(pl2, HORN, 49, 100, E_(2) - pl2 + 0.4, 0.5)
# ---- NONSTOP: a snare and timpani roll from "captain" to "announces", a breath, then the rousing swell: a hit on "around",
# the full orchestra in D major with the theme on trumpets and horns and the choir from "nonstop", a crash on "underwater"
th3, cp3, an3, it3, ar3, ns3, en3, uw3 = (WT(3, 'then'), WT(3, 'captain'), WT(3, 'announces'), WT(3, 'it'), WT(3, 'around'),
                                          WT(3, 'nonstop'), WT(3, 'entirely'), WT(3, 'underwater'))
n(th3, TIMP, 33, 100, 0.5, 0.4); drone(th3, an3 + 0.3, 33, 0.7)
sroll(cp3, it3 + 0.2, 0.55, 40, 115); troll(cp3, it3 + 0.2, 33, 0.5, 50, 118)
hit(ar3, 1.1, 26); chord(ar3, BRASS, [50, 57, 62, 66], 118, 0.6, 0.32)
ostinato(ar3 + 0.05, E_(3) + 0.4, [D, D, G, A], 1.2, snare=True)
fanfare(ns3, THEMEM[:13], beat / 2, 0.85, b=E_(3) + 0.3); choir(ns3, E_(3) + 0.4, [62, 66, 69, 74], 0.4)
hit(ns3, 0.9, 26, crash=False); d(en3, CRASH, 95, 0.18, 1.2); hit(uw3, 1.0, 26); chord(uw3, STR, [62, 66, 69, 74, 78], 110, E_(3) - uw3 + 0.5, 0.18)
# ---- MAGELLAN: the exploring motif (flute and horn) over harp arpeggios and a lighter ostinato; a glock glint on "Magellan"
fo4, rt4, ex4, mg4 = WT(4, 'follow'), WT(4, 'route'), WT(4, 'explorer'), WT(4, 'magellan')
ostinato(S_(4) + 0.05, E_(4) + 0.3, [D, G, Bm, A], 0.7, timp=False)
run(fo4, EXPLORE, beat / 2, FLUTE, 0.5, 100, E_(4) + 0.2); run(fo4, [k - 12 if k else 0 for k in EXPLORE], beat / 2, HORN, 0.25, 95, E_(4) + 0.2)
gliss(rt4, rt4 + 0.5, 62, 90, root=2); chord(mg4, GLOCK, [78, 81, 86], 105, 0.9, 0.3); n(mg4, TIMP, 38, 105, 0.5, 0.35)
# ---- AWFUL DAY: D minor again: a dark stab on "awful", tension stabs on "stones", "breaks" and "dies", a tremolo bed
th5, aw5, sn5, st5, rc5, br5, dp5, di5 = (WT(5, 'then'), WT(5, 'awful'), WT(5, 'sailor'), WT(5, 'stones'), WT(5, 'reactor'),
                                          WT(5, 'breaks'), WT(5, 'depth'), WT(5, 'dies'))
chord(th5, STR, [38, 45, 50], 90, aw5 - th5 + 0.2, 0.2); drone(th5, E_(5) + 0.3, 26, 0.9)
alarmstab(aw5, 0.8); chord(aw5, TREM, [62, 63, 69], 95, di5 - aw5, 0.14)
t = aw5 + 0.4; i = 0
while t < di5 - 0.1:   # a tense low pulse, quickening
    n(t, CBASS, 26 + (i % 2), 105, 0.2, 0.4); n(t, TIMP, 38, 85, 0.2, 0.2); t += beat / 2 * (1 - 0.3 * (t - aw5) / max(0.1, di5 - aw5)); i += 1
alarmstab(st5, 0.9); alarmstab(br5, 1.0); n(dp5, CELESTA, 86, 90, 0.3, 0.3)
alarmstab(di5, 1.15); sweep(di5 + 0.1, 74, 50, 0.9, 0.08, 0.6); chord(di5, STR, [37, 44, 49], 110, E_(5) - di5 + 0.6, 0.25)
# ---- SOUTH AMERICA: the driving rowing ostinato (low strings, toms), a rising horn line, a hit on "warship"
sa6, tw6, wv6, rw6, wr6 = WT(6, 'south'), WT(6, 'tower'), WT(6, 'waves'), WT(6, 'rowed'), WT(6, 'warship')
ostinato(S_(6) + 0.05, wr6 - 0.02, [Dm, C_, Bb, A7], 0.95, snare=False)
t = S_(6) + 0.05; i = 0
while t < wr6 - 0.05: d(t, TOM, 100 if i % 4 == 0 else 80, 0.25, 0.2) if i % 2 == 0 else None; t += beat / 2; i += 1
n(sa6, HORN, 62, 100, 0.6, 0.4); n(tw6, HORN, 65, 102, 0.6, 0.4); n(wv6, HORN, 69, 104, 0.7, 0.45)
gliss(wv6, wv6 + 0.4, 62, 86, down=True, root=2)
run(rw6, [62, 64, 65, 67, 69, 70, 72, 74], beat / 4, STR, 0.2, 100, wr6)
hit(wr6, 1.0, 26); chord(wr6, BRASS, [50, 57, 62, 65], 118, 0.7, 0.3); chord(wr6, STR, [50, 57, 62, 65], 100, E_(6) - wr6 + 0.4, 0.15)
# ---- MYSTERY: a suspended pad, a two-note celesta question on "how", a soft timpani roll fading to near-silence before "see"
so7, hw7, br7, mo7, sf7, ys = WT(7, 'so'), WT(7, 'how'), WT(7, 'breathe'), WT(7, 'months'), WT(7, 'surfacing'), WT(8, 'see')
pad(so7, E_(7) - 0.1, [50, 55, 57, 62], 0.14); n(so7, CBASS, 26, 90, E_(7) - so7, 0.3)
n(hw7, CELESTA, 81, 100, 0.4, 0.45); n(hw7 + 0.35, CELESTA, 85, 100, 0.8, 0.45)
n(br7, HARP, 69, 90, 0.8, 0.3); troll(mo7, sf7 + 0.3, 38, 0.35, 70, 40)
# near-silence: nothing is written from the end of the question to "see"
# ---- SEE: one low note and a thin pad, a curious harp/pizz figure, a warm rising flute on "fresh air"
nu8, na8, ni8, rs8, tb8, fr8 = WT(8, 'nuclear'), WT(8, 'no'), WT(8, 'night'), WT(8, 'raise'), WT(8, 'tube'), WT(8, 'fresh')
n(ys, CBASS, 26, 100, 1.4, 0.5); n(ys, PIANO, 38, 95, 1.4, 0.5); pad(ys, E_(8) + 0.2, [62, 67, 69], 0.1)
t = nu8; i = 0
while t < E_(8) + 0.1:   # the curious figure: pizz in G/D, a harp answering every other bar
    ch = [G, D, Em, D][(i // 8) % 4]; e = env(t, nu8, E_(8) + 0.1, 0.2)
    n(t, PIZZ, ch[[1, 2, 3, 2][i % 4]] + 12, 90, 0.2, 0.35 * e)
    if i % 8 == 4: n(t, HARP, ch[3] + 12, 90, 0.6, 0.3 * e)
    t += beat / 2; i += 1
chord(na8, VIB, [74, 79, 83], 90, 0.8, 0.25); n(ni8, CELESTA, 86, 85, 0.6, 0.3)
sweep(rs8, 67, 79, 0.5, 0.05, 0.8); run(fr8, [67, 71, 74, 79], 0.12, FLUTE, 0.5, 100); chord(fr8, STR, [67, 71, 74], 85, E_(8) - fr8 + 0.4, 0.14)
# ---- SNORKEL: a playful bassoon/pizz oom-pah, xylophone, a tone "boing" on "snorkel"
lk9, wh9, sh9, pp9, bt9, sk9 = WT(9, 'like'), WT(9, 'whole'), WT(9, 'ship'), WT(9, 'people'), WT(9, 'breathing'), WT(9, 'snorkel')
t = S_(9) + 0.05; i = 0
while t < sk9 - 0.05:   # oom-pah: bassoon/tuba on the beat, pizz chord on the offbeat
    e = env(t, S_(9), sk9); ch = [G, D][(i // 4) % 2]
    if i % 2 == 0: n(t, BASSOON, ch[0], 100, beat * 0.4, 0.4 * e); n(t, TUBA, ch[0] - 12, 100, beat * 0.4, 0.3 * e)
    else: chord(t, PIZZ, [k + 12 for k in ch[1:]], 85, 0.15, 0.25 * e)
    t += beat / 2; i += 1
run(wh9, [79, 83, 86], 0.1, XYL, 0.35, 100); run(pp9, [86, 83, 79, 83], 0.1, XYL, 0.3, 100)
for j in range(3): sweep(bt9 + j * 0.2, 72 + j * 2, 79 + j * 2, 0.15, 0.04)   # breaths in turn
sweep(sk9, 67, 79, 0.15, 0.07); sweep(sk9 + 0.15, 79, 70, 0.25, 0.06); n(sk9 + 0.1, BASSOON, 43, 100, 0.5, 0.4)
chord(sk9 + 0.4, PIZZ, [67, 71, 74], 105, 0.2, 0.4)
# ---- MACTAN (DAY 37): tropical warmth with a hint of mystery: marimba and vibes in G, a harp, a low drone on "killed", a
# celesta shimmer on "fisherman", tremolo stings on "spots" and "periscope"
hr10, kl10, tn10, fs10, cn10, sp10, pr10 = (WT(10, 'halfway'), WT(10, 'killed'), WT(10, 'teenage'), WT(10, 'fisherman'), WT(10, 'canoe'),
                                            WT(10, 'spots'), WT(10, 'periscope'))
gliss(S_(10) + 0.02, S_(10) + 0.6, 55, 86, g=0.3, root=7)
t = S_(10) + 0.4; i = 0
while t < sp10 - 0.05:   # the warm marimba figure, vibes on the bar, a soft bass
    ch = [G, Em, C_, D][(i // 8) % 4]; e = env(t, S_(10), sp10, 0.3)
    n(t, MARIMBA, ch[[1, 3, 2, 3, 1, 2, 3, 2][i % 8]] + 12, 95 if i % 2 == 0 else 75, 0.25, 0.5 * e)
    if i % 8 == 0: chord(t, VIB, [k + 12 for k in ch[1:]], 80, beat * 3.5, 0.18 * e); n(t, CBASS, ch[0], 90, beat * 1.8, 0.3 * e)
    t += beat / 2; i += 1
drone(kl10, tn10 + 0.2, 31, 0.8); chord(kl10, STR, [43, 50, 53], 85, tn10 - kl10 + 0.2, 0.18); n(kl10, TIMP, 31, 95, 0.6, 0.35)
run(fs10, [83, 86, 91, 86], 0.1, CELESTA, 0.3, 95)
chord(sp10, TREM, [74, 75, 81], 110, 0.8, 0.24); n(sp10, TIMP, 38, 115, 0.5, 0.45); drone(sp10, E_(10) + 0.4, 26, 0.7)
chord(pr10, TREM, [77, 78, 84], 112, E_(10) - pr10 + 0.4, 0.22); sweep(pr10, 74, 86, 0.6, 0.05, 1.4)
# ---- PHOTOGRAPH: a glock ping on "photograph"; the COMIC STING on "sea monster"
ph11, th11, mt11, sm11, mn11 = WT(11, 'photograph'), WT(11, 'thinks'), WT(11, 'met'), WT(11, 'sea'), WT(11, 'monster')
pad(S_(11), th11, [50, 57, 62], 0.12); n(ph11, GLOCK, 93, 115, 0.6, 0.35); n(ph11 + 0.05, CELESTA, 86, 100, 0.5, 0.3)
t = th11; i = 0
while t < sm11 - 0.05: n(t, PIZZ, [50, 53, 57, 53][i % 4] + 12, 90, 0.15, 0.3); t += beat / 2; i += 1   # tiptoe
n(mt11, BASSOON, 57, 100, 0.3, 0.35); comic(sm11, 1.0); d(mn11 + 0.2, CRASH, 70, 0.1, 0.8)
# ---- HOMECOMING (DAY 60): a snare roll into a big D-major hit on "home", the theme as a triumphant trumpet fanfare, choir
# and crash, a brass chord on "president", a rising run on "world"
tm12, lt12, hm12, pr12, tl12, wo12 = WT(12, 'two'), WT(12, 'later'), WT(12, 'home'), WT(12, 'president'), WT(12, 'tells'), WT(12, 'world')
sroll(tm12, hm12, 0.6, 40, 120); troll(tm12, hm12, 38, 0.5, 50, 120)
hit(hm12, 1.2, 26); ostinato(hm12 + 0.05, S_(13) + 0.1, [D, G, D, A], 1.2, snare=True)
fanfare(hm12, THEMEM, beat / 2 * 0.85, 0.9, b=E_(12) + 0.2); choir(hm12, E_(12) + 0.3, [62, 66, 69, 74], 0.45)
chord(pr12, BRASS, [50, 54, 57, 62, 66], 118, 0.7, 0.3); d(pr12, CRASH, 100, 0.2, 1.2)
run(wo12, [62, 66, 69, 74, 78, 81], 0.06, STR, 0.25, 110); hit(E_(12) - 0.05, 0.6, 26, crash=False)
# ---- IRONY: a warm swell with the theme on strings and horn, a glow on "witness", the comic figure again on "sea monster"
mo13, sc13, ea13, wi13, th13, sm13, mn13 = (WT(13, 'most'), WT(13, 'secret'), WT(13, 'earth'), WT(13, 'witness'), WT(13, 'thought'),
                                            WT(13, 'sea'), WT(13, 'monster'))
pad(S_(13), sm13, [50, 57, 62, 66], 0.16); choir(sc13, sm13, [62, 66, 69], 0.25); n(S_(13), CBASS, 26, 100, sm13 - S_(13), 0.35)
run(mo13, [k + 12 if k else 0 for k in THEMEM[:13]], beat / 2, STR, 0.2, 100, sm13 - 0.05, 1.6)
brass(sc13, THEMEM[:8], beat / 2, 0.6, sm13 - 0.05)
gliss(ea13, ea13 + 0.5, 62, 90, root=2); chord(wi13, GLOCK, [78, 81, 86], 105, 1.0, 0.3); n(wi13, TIMP, 38, 105, 0.6, 0.4)
n(th13, BASSOON, 62, 90, 0.3, 0.3); comic(sm13, 0.75); chord(mn13 + 0.9, PIZZ, [62, 66, 69, 74], 110, 0.2, 0.4)
# ---- CTA: light pizz and glock under the question, a button on "months" ringing over the 0.3 s tail
wd14, st14, uw14, mo14 = WT(14, 'would'), WT(14, 'stayed'), WT(14, 'underwater'), WT(14, 'months')
t = wd14; i = 0
while t < mo14 - 0.05:
    ch = [G, A][(i // 4) % 2]; n(t, PIZZ, ch[[1, 2, 3, 2][i % 4]] + 12, 90, 0.18, 0.3); t += beat / 2; i += 1
n(st14, GLOCK, 81, 95, 0.4, 0.25); n(uw14, GLOCK, 86, 95, 0.4, 0.25)
chord(mo14, STR, [62, 66, 69, 74], 100, D_ - mo14 + 0.3, 0.18); chord(mo14, HORN, [62, 69], 100, D_ - mo14 + 0.3, 0.3)
n(mo14, GLOCK, 86, 110, 0.8, 0.35); n(mo14, TIMP, 38, 112, 0.5, 0.5); d(mo14, CRASH, 80, 0.14, 1.0)

mix = reverb(out, SR, 1.8, 0.17)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('music RMS per beat (dB):', ' '.join(f'{i}:{db(mix[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
