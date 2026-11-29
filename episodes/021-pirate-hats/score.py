"""Original epic pirate score for the hat-thief Short (GeneralUser GS samples via pipeline/sf2.py). Music arm: epic.
One orchestra throughout: a brass-and-taiko stab under the hook, a swashbuckling 6/8 D-minor theme for Hornigold's crew,
a drunken fiddle-and-accordion jig for the night party, a hungover clarinet at dawn, a driving battle ostinato for the
raid, a sly pizzicato for the passenger, low tension for the vote, the theme turned heroic (F major) for the pardon,
a storm (timpani rolls, choir) for the reef with a hit on "wrecked", then a soft lament and the theme resolving.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
import sys, json, os, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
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
STR, TREM, PIZZ, CELLO, CBASS, TIMP, CHOIR, HIT, HORN, TBN, TPT, TUBA, FLUTE, CLAR, BSN, CELESTA, GLOCK, FIDDLE, ACCORD, TAIKO = 48, 44, 45, 42, 43, 47, 52, 55, 60, 57, 56, 58, 73, 71, 70, 8, 9, 40, 21, 116
def n(t, prog, key, vel, dur, gain=1.0):
    if t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur) * gain
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
Dm = [50, 53, 57]; Bb = [46, 50, 53]; C = [48, 52, 55]; A = [45, 49, 52]; Gm = [43, 46, 50]; F_ = [41, 45, 48]; D = [50, 54, 57]; G = [43, 47, 50]; Em = [52, 55, 59]
def hit(t, g=1.0):
    n(t, TIMP, 38, 125, 0.9, 0.9 * g); n(t, TAIKO, 38, 120, 0.4, 0.4 * g)
    for k in [38, 45, 50]: n(t, TBN, k, 115, 0.6, 0.33 * g)
def stab(t, ch, g=1.0):
    for k in ch: n(t, TBN, k - 12, 115, 0.45, 0.3 * g); n(t, HORN, k, 110, 0.45, 0.25 * g); n(t, STR, k + 12, 110, 0.3, 0.2 * g)
def tune(a, notes, step, prog_n=HORN, g=1.0, vel=105, hold=1.5):
    for i, k in enumerate(notes):
        if k: n(a + i * step, prog_n, k, vel, step * hold, 0.38 * g)
def sixeight(a, b, bpm, prog, g=1.0, oct=12):   # swashbuckling 6/8: low-high-high strings, cello on the downbeat, a timpani pulse
    e8 = 60 / bpm / 3; t = a; i = 0
    while t < b:
        e = env(t, a, b, 0.15); ch = prog[(i // 6) % len(prog)]
        n(t, STR, ch[[0, 2, 1, 0, 2, 1][i % 6]] + oct, 100 if i % 3 == 0 else 72, e8 * 0.9, 0.3 * e * g)
        if i % 6 == 0: n(t, CELLO, ch[0] - 12, 105, e8 * 5, 0.42 * e * g); n(t, TIMP, ch[0] - 12, 100, 0.3, 0.35 * e * g)
        if i % 6 == 3: n(t, TIMP, ch[0] - 12, 80, 0.2, 0.2 * e * g)
        t += e8; i += 1
def ost(a, b, bpm, prog, g=1.0):   # driving battle ostinato in 16ths with low brass pulses
    s = 60 / bpm / 4; t = a; i = 0
    while t < b:
        e = env(t, a, b, 0.08); ch = prog[(i // 16) % len(prog)]
        n(t, STR, ch[0] + 12 + (12 if i % 4 == 2 else 0), 98 if i % 4 == 0 else 70, s * 0.85, 0.28 * e * g)
        if i % 8 == 0: n(t, TBN, ch[0] - 12, 105, s * 3, 0.32 * e * g); n(t, TIMP, ch[0] - 12, 110, 0.25, 0.5 * e * g)
        if i % 4 == 2: n(t, TAIKO, 38, 90, 0.2, 0.25 * e * g)
        t += s; i += 1
T0 = 60 / 138 / 3   # one 6/8 eighth at 138 dotted-quarter... (fast)
# ---- hook: brass stab + taiko under "These pirates attacked a ship, just to steal hats"
stab(0.05, Dm, 1.0); n(0.05, CHOIR, 62, 100, 2.2, 0.18)
for k, t in enumerate(np.arange(0.4, B[1]['start'] - 0.3, 0.36)): n(t, TAIKO, 38, 100 + (k % 2) * 15, 0.2, 0.32)
hit(WT(0, 'steal'), 0.9); stab(WT(0, 'hats'), A, 0.8)
# ---- 1717: the swashbuckling theme
a1, b1 = B[1]['start'] - 0.05, B[2]['start'] - 0.05
sixeight(a1, b1, 138, [Dm, Dm, Bb, C, Dm, Gm, A, A], 1.0)
e8 = 60 / 138 / 3
theme = [62, 0, 65, 69, 0, 67, 65, 0, 64, 62, 0, 0, 58, 0, 62, 65, 0, 64, 62, 0, 61, 57, 0, 0]
tune(WT(1, 'Captain') - 0.05, theme + theme, e8, HORN, 1.0)
tune(WT(1, 'Captain') - 0.05, [k + 12 if k else 0 for k in theme], e8, STR, 0.45)
hit(WT(1, 'feared'), 0.7); stab(WT(1, 'Blackbeard'), Dm, 1.1); n(WT(1, 'Blackbeard'), CHOIR, 50, 110, 1.4, 0.25)
# ---- THAT NIGHT: the crew sing a drunken sea shanty on deck (george 29 Nov: sailors singing, playing tunes). The traditional
# (public domain) "Drunken Sailor" tune in D dorian, sung by a ragged male chorus (choir + oohs, low octave, loose timing),
# squeezebox on the off-beats, a fiddle doubling up an octave and a stumbling bassoon bass.
a2, b2 = B[2]['start'] - 0.25, B[3]['start'] - 0.1
VOX = 53
shanty = [(57,2),(57,1),(57,1),(57,2),(57,1),(57,1),(57,2),(50,2),(53,2),(57,2),
          (55,2),(55,1),(55,1),(55,2),(55,1),(55,1),(55,2),(48,2),(52,2),(55,2),
          (57,2),(57,1),(57,1),(57,2),(57,1),(57,1),(57,2),(59,2),(60,2),(62,2),
          (60,2),(57,2),(55,2),(52,2),(50,4),(50,4)]
e8s = 0.15; t = a2; rs = np.random.default_rng(7)
for bar, (k, d) in enumerate(shanty):
    if t >= b2: break
    e = env(t, a2, b2, 0.2)
    for v, (dk, g) in enumerate([(0, 0.34), (0, 0.26), (-12, 0.2), (0, 0.18)]):   # four drunk voices, a little apart
        n(t + rs.uniform(-0.03, 0.04), CHOIR if v % 2 else VOX, k + dk + (rs.random() < 0.06), 105, e8s * d * 1.05, g * e)
    n(t, FIDDLE, k + 12, 90, e8s * d, 0.14 * e)
    t += e8s * d
t = a2; i = 0
while t < b2:
    e = env(t, a2, b2, 0.15); ch = [Dm, Dm, C, C][(i // 8) % 4]
    if i % 2 == 1: n(t, ACCORD, ch[0] + 12, 90, e8s * 0.9, 0.13 * e); n(t, ACCORD, ch[2] + 12, 85, e8s * 0.9, 0.11 * e)
    if i % 4 == 0: n(t, BSN, ch[0] - 12, 95, e8s * 2, 0.3 * e)
    t += e8s; i += 1
n(WT(2, 'throws'), FLUTE, 84, 100, 0.5, 0.2); n(WT(2, 'sea') + 0.1, PIZZ, 50, 110, 0.4, 0.4)
# ---- NEXT MORNING: hungover clarinet over soft pizz
a3, b3 = B[3]['start'] - 0.05, B[4]['start'] - 0.05
tune(a3 + 0.1, [62, 0, 61, 0, 59, 0, 57, 0, 0, 55, 0, 54], 0.17, CLAR, 0.9, 95, 1.3)
for k, t in enumerate(np.arange(a3, b3, 0.34)): n(t, PIZZ, [38, 45][k % 2], 90, 0.2, 0.3)
n(WT(3, 'hats'), CELESTA, 74, 90, 0.8, 0.25)
# ---- OFF HONDURAS: the raid, driving battle music
a4, b4 = B[4]['start'] - 0.05, B[5]['start'] - 0.05
ost(a4, b4, 150, [Dm, Bb, Gm, A], 1.0)
tune(WT(4, 'swarm'), [62, 65, 69, 74, 0, 72, 70, 69, 0, 67, 69, 0], 60 / 150 / 2, TPT, 0.7)
hit(WT(4, 'So'), 0.8); hit(WT(4, 'swarm'), 0.7); stab(WT(4, 'take'), Dm, 0.8); stab(WT(4, 'Hats'), A, 0.6)
# ---- the passenger: a sly pizzicato and celesta
a5, b5 = B[5]['start'] - 0.05, B[6]['start'] - 0.05
for k, t in enumerate(np.arange(a5, b5, 0.2)): n(t, PIZZ, [62, 65, 69, 65, 64, 67, 70, 67][k % 8], 85, 0.15, 0.3 * env(t, a5, b5, 0.1))
n(WT(5, 'only'), CELESTA, 81, 95, 0.9, 0.28); n(WT(5, 'harm'), CELESTA, 77, 95, 0.9, 0.25)
# ---- MONTHS LATER: tension and the vote
a6, b6 = B[6]['start'] - 0.05, B[7]['start'] - 0.05
for k, t in enumerate(np.arange(a6, b6, 0.25)): n(t, TREM, [50, 49][(k // 4) % 2], 85, 0.25, 0.22 * env(t, a6, b6, 0.15))
n(a6, CBASS, 38, 100, b6 - a6, 0.3); stab(WT(6, 'votes'), [49, 52, 55, 58], 1.0); hit(WT(6, 'out'), 0.8)
# ---- 1718: the theme turned heroic in F major for the pardon and the hunt
a7, b7 = B[7]['start'] - 0.05, B[8]['start'] - 0.05
sixeight(a7, b7, 138, [F_, F_, Bb, C], 0.9)
themeF = [65, 0, 69, 72, 0, 70, 69, 0, 67, 65, 0, 0, 62, 0, 65, 69, 0, 67, 65, 0, 64, 65, 0, 0]
tune(a7 + 0.05, themeF, e8, TPT, 0.85); tune(a7 + 0.05, [k - 12 if k else 0 for k in themeF], e8, HORN, 0.7)
# ---- 1719: the storm and the reef
a8 = B[8]['start'] - 0.05; w8 = WT(8, 'hits'); p8 = WT(8, 'The'); b8 = B[9]['start'] - 0.05
for k, t in enumerate(np.arange(a8, w8, 0.07)): n(t, TIMP, 38, 70 + int(50 * (t - a8) / max(0.1, w8 - a8)), 0.1, 0.35)
n(a8, CHOIR, 50, 100, w8 - a8 + 0.4, 0.25); n(a8, CHOIR, 53, 100, w8 - a8 + 0.4, 0.22); n(a8, TREM, 38, 100, w8 - a8, 0.3)
hit(w8, 1.3); stab(w8, Dm, 1.1)
# lament over the floating hat
tune(p8, [69, 0, 0, 67, 0, 0, 65, 0, 0, 64, 0, 62], 0.2, CELLO, 0.9, 95, 1.6)
for ch, t in [(Dm, p8), (Bb, p8 + 1.2), (A, p8 + 2.4)]:
    for k in ch: n(t, STR, k, 80, 1.3, 0.16)
# ---- CTA: the theme resolving
a9 = B[9]['start'] - 0.05; end = T_END - 1.0
sixeight(a9, end, 138, [Dm, Bb, A, Dm], 0.7)
tune(a9, theme[:12], e8, HORN, 0.8)
for key in [38, 50, 57, 62, 65, 69]: n(end, STR, key, 105, 1.6, 0.28)
n(end, TIMP, 38, 115, 0.9, 0.75); n(end, TBN, 38, 110, 1.0, 0.3)

mix = reverb(out, SR, 1.5, 0.2)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
