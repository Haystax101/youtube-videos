"""Original dramatic chiptune score for the King Alexander monkey-bite Short. Music arm: chiptune.
Pulse-wave lead, triangle bass and fast arpeggios (band-limited additive synthesis, tonal only, no noise), with
drums from the GeneralUser GS soundfont (as 023-lizard-venom-jabs). A ROYAL MARCH motif (G C E G, E C D B G) carries
the story: the hook states it in a rising fanfare and trips over "monkey"; a bouncy C-major march for 1920 Athens and
the palace garden, which skids to a stop on "fight"; a tense A-minor groove for the bite with a hit on "teeth"; a hollow
calm for the bandage that deflates on "nothing"; a rising chromatic bass and heartbeat kick for the fever; the drums
drop out and a slow falling tune for the death, then near-silence into the mystery line; a driving pulse for "You see";
a lighter bubbling arp for the analogy; the march turned MINOR for the election and war (a heavy hit on "crushed");
a build into a final hit on "monkey's bite", then a light major tail under the CTA.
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
D_ = B[-1]['words'][-1]['e'] + 0.3   # the video ends 0.3 s after the last word
T_END = D_ + 0.2
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR))
TIMP, SNARE, HIT = 47, 116, 55
mtof = lambda k: 440.0 * 2 ** ((k - 69) / 12)
_wc = {}
def wave(kind, f, dur, duty=0.5):
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t); h = 1
    while h * f < 7000:
        if kind == 'pulse': y += np.sin(np.pi * h * duty) / h * np.cos(2 * np.pi * h * f * t)
        elif kind == 'tri' and h % 2: y += ((-1) ** ((h - 1) // 2)) / (h * h) * np.sin(2 * np.pi * h * f * t)
        h += 1
    return y / (np.abs(y).max() + 1e-9)
def put(t, a):
    if t < 0 or t > T_END: return
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def note(t, kind, key, dur, g, duty=0.5, decay=None):
    d = max(0.03, dur); y = wave(kind, mtof(key), d + 0.03, duty); n = len(y)
    env = np.ones(n); a = int(0.004 * SR); r = int(0.03 * SR); env[:a] = np.linspace(0, 1, a); env[-r:] = np.linspace(1, 0, r)
    env *= np.exp(-np.arange(n) / SR * (decay if decay is not None else (1.5 if kind == 'tri' else 2.2)))
    put(t, y * env * g)
def drum(t, prog, key, vel, dur, g):
    if 0 <= t <= T_END: put(t, F.note(prog, key, vel, dur) * g)
def kick(t, g=1.0): drum(t, TIMP, 36, 115, 0.15, 0.6 * g)
def snare(t, g=1.0): drum(t, SNARE, 38, 100, 0.1, 0.35 * g)
def hit(t, g=1.0, low=38):
    drum(t, TIMP, low, 125, 0.8, 0.8 * g); drum(t, HIT, 50, 115, 0.5, 0.3 * g)
    for k in [50, 57, 62]: note(t, 'pulse', k + 12, 0.35, 0.09 * g, 0.25)
def env_ab(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
def groove(a, b, bpm, prog, g=1.0, lead=None, drums=True, arp=True, march=False, duty=0.125):
    """triangle bass on the beat, pulse arpeggio in eighths; march=True adds a snare roll-off on every 4th beat"""
    beat = 60 / bpm; t = a; i = 0
    while t < b - 0.05:
        ch = prog[(i // 8) % len(prog)]; e = env_ab(t, a, b)
        if i % 2 == 0: note(t, 'tri', ch[0] - 12 + (7 if march and i % 4 == 2 else 0), beat * 0.9, 0.34 * g * e)
        if arp: note(t, 'pulse', ch[i % 3] + 12, beat / 2 * 0.8, 0.07 * g * e, duty)
        if drums:
            if i % 4 == 0: kick(t, 0.8 * g * e)
            if i % 4 == 2: snare(t, 0.7 * g * e)
            if march and i % 8 == 6: snare(t + beat / 4, 0.45 * g * e)
        t += beat / 2; i += 1
    if lead: tune(a + 0.1, lead, beat, 0.13 * g, b)
def tune(a, notes, step, g, b=1e9, duty=0.25):
    t = a
    for k in notes:
        if k and t < b - 0.1: note(t, 'pulse', k, step * 0.85, g, duty)
        t += step
    return t
def blips(t, keys, step, g=0.1, duty=0.25):
    for j, k in enumerate(keys): note(t + j * step, 'pulse', k, step * 1.3, g, duty)
C = [48, 52, 55]; G = [43, 47, 50]; F_ = [41, 45, 48]; Am = [45, 48, 52]; Dm = [50, 53, 57]; E = [40, 44, 47]
Em = [40, 43, 47]; Bb = [46, 50, 53]; Ab = [44, 48, 51]; Cm = [48, 51, 55]; Fm = [41, 44, 48]
MARCH = [67, 72, 76, 79, 0, 76, 72, 74, 71, 67, 0, 0]     # royal march: G C E G . E C D B G
MINOR = [64, 69, 72, 76, 0, 72, 69, 71, 68, 64, 0, 0]     # the same march in A minor (E A C E . C A B G# E)
S_ = lambda i: B[i]['start'] - 0.05
# ---- HOOK: a rising fanfare arpeggio, a hit on "king", the march motif bright, then it trips over "monkey"
t = 0.05; k = 0
while t < WT(0, 'king') - 0.05:
    note(t, 'pulse', 60 + [0, 4, 7, 12][k % 4] + (k // 4) * 2, 0.07, 0.09, 0.125); t += 0.075; k += 1
hit(WT(0, 'king'), 1.1); tune(WT(0, 'king') + 0.05, [67, 72, 76, 79], 0.08, 0.13)
groove(WT(0, 'king') + 0.3, WT(0, 'monkey') - 0.05, 132, [C, G], 0.6, march=True)
mk = WT(0, 'monkey')
for j, kk in enumerate([79, 78, 77, 76, 72, 67, 60]): note(mk + j * 0.06, 'pulse', kk, 0.08, 0.12, 0.5)   # the fanfare trips
drum(mk + 0.42, TIMP, 33, 115, 0.4, 0.5); note(mk + 0.42, 'tri', 36, 0.35, 0.35)
# ---- 1920 ATHENS: a bouncy royal march in C, a sparkle on "secret"
a1, b1 = S_(1), S_(2)
groove(a1, b1, 120, [C, C, F_, G], 0.9, lead=MARCH + [72, 0, 76, 0, 74, 72, 71, 0, 72], march=True)
blips(WT(1, 'secret'), [84, 88, 91, 96], 0.06, 0.09, 0.125)
# ---- THE GARDEN WALK: the march continues lighter (no lead) and skids to a halt on "fight"; a sting on "monkey"
a2, fg = S_(2), WT(2, 'fight')
groove(a2, fg - 0.05, 120, [C, F_, C, G], 0.75, lead=[72, 0, 74, 76, 77, 0, 76, 74, 72, 0, 71, 0, 67, 0, 69, 71], march=True)
for j in range(6): note(fg + j * 0.05, 'pulse', 72 - j * 2, 0.06, 0.1, 0.5)
drum(fg, SNARE, 38, 120, 0.1, 0.45); note(fg + 0.05, 'tri', 43, 0.3, 0.3)
note(fg + 0.35, 'pulse', 63, 0.6, 0.06, 0.125); note(fg + 0.35, 'pulse', 66, 0.6, 0.06, 0.125)   # a wary tritone
hit(WT(2, 'monkey'), 0.7, 36)
# ---- THE BITE: a tense, quickening A-minor groove; rising pulses; a hit on "teeth", stab on "leg"
a3, b3 = WT(2, 'monkey') + 0.35, S_(4)
groove(a3, WT(3, 'teeth'), 144, [Am, Am, F_, E], 0.85, lead=[69, 0, 72, 0, 71, 0, 68, 0, 69, 72, 76, 0, 75, 0, 76, 0, 77, 0, 76])
for j in range(8): note(WT(3, 'second') + j * 0.09, 'pulse', 69 + j, 0.08, 0.06 + j * 0.008, 0.125)
hit(WT(3, 'teeth'), 1.3, 33)
for j in range(10): note(WT(3, 'teeth') + 0.1 + j * 0.04, 'pulse', 88 - j * 3, 0.05, 0.08, 0.5)
groove(WT(3, 'teeth') + 0.3, b3, 150, [Am, E], 0.6, drums=True)
hit(WT(3, 'leg'), 0.8, 36)
# ---- BANDAGE: a hollow calm (soft slow triangle and high pulses); deflates on "nothing"
a4, nt = S_(4), WT(4, 'nothing')
for j, kk in enumerate([45, 52, 48, 52, 45, 52, 47, 52]):
    if a4 + j * 0.5 < nt - 0.1: note(a4 + j * 0.5, 'tri', kk, 0.48, 0.3)
for j, kk in enumerate([76, 0, 72, 0, 74, 0, 71, 0]):
    if kk and a4 + 0.25 + j * 0.5 < nt: note(a4 + 0.25 + j * 0.5, 'pulse', kk, 0.3, 0.05, 0.5)
note(nt, 'pulse', 67, 0.18, 0.08, 0.5); note(nt + 0.2, 'pulse', 66, 0.45, 0.07, 0.5)   # a little doubt
# ---- FEVER: rising chromatic bass, a quickening heartbeat kick, a trembling high arp; a sting on "cutting"
a5, b5 = S_(5), S_(6)
L5 = b5 - a5
for j in range(16):
    tt = a5 + j * L5 / 16; note(tt, 'tri', 33 + j // 2, L5 / 16 * 0.9, 0.32)
t = a5; i = 0
while t < b5 - 0.1:
    bp = 0.62 - 0.3 * (t - a5) / L5
    kick(t, 0.55 + 0.3 * (t - a5) / L5); kick(t + 0.16, 0.35 + 0.2 * (t - a5) / L5); t += bp
t = a5; i = 0
while t < b5 - 0.1:
    note(t, 'pulse', [69, 72, 75, 72][i % 4] + (2 if t > WT(5, 'fever') else 0), 0.06, 0.05 + 0.04 * (t - a5) / L5, 0.125); t += 0.09; i += 1
hit(WT(5, 'fever'), 0.6, 36); hit(WT(5, 'cutting'), 0.8, 33)
note(WT(5, 'nobody'), 'pulse', 75, 0.9, 0.08, 0.25); note(WT(5, 'nobody'), 'pulse', 81, 0.9, 0.06, 0.25)
# ---- DIES: drums out; a slow falling minor tune; a final low note on "dies", then near-silence into the mystery
a6, dd = S_(6), WT(6, 'dies')
for j, kk in enumerate([45, 41, 40, 38]): note(a6 + j * 1.0, 'tri', kk, 1.0, 0.32)
tune(a6 + 0.1, [76, 0, 74, 72, 71, 0, 69, 0, 68, 0, 0, 0, 64, 0, 65, 64], 0.25, 0.08, dd - 0.1, 0.5)
note(dd, 'tri', 33, 1.0, 0.3, decay=2.5); note(dd, 'pulse', 57, 0.8, 0.04, 0.5, decay=3.0); note(dd, 'pulse', 60, 0.8, 0.03, 0.5, decay=3.0)
# ---- MYSTERY: near-silence; two faint high notes asking the question
a7 = B[7]['start']
note(WT(7, 'bite'), 'pulse', 81, 0.3, 0.025, 0.125); note(WT(7, 'king'), 'pulse', 83, 0.5, 0.03, 0.125)
# ---- "YOU SEE": a driving pulse; blips on "germs", a rising run on "blood", a hit on "antibiotics"
a8, b8 = WT(8, 'see'), S_(9)
groove(a8, b8, 144, [Am, F_, C, G], 0.85, duty=0.25)
blips(WT(8, 'germs'), [76, 79, 83, 86], 0.06, 0.1)
for j in range(8): note(WT(8, 'blood') + j * 0.05, 'pulse', 64 + j * 2, 0.06, 0.09, 0.25)
hit(WT(8, 'antibiotics'), 0.9, 36)
# ---- ANALOGY: a lighter, bubbling arp (no snare) climbing on "red and hot"; a cold drop on "nothing could cool it down"
a9, b9 = S_(9), S_(10)
groove(a9, b9, 144, [F_, C, Dm, E], 0.6, drums=False, duty=0.25)
blips(WT(9, 'red'), [72, 76, 79], 0.08, 0.1); blips(WT(9, 'hot'), [79, 84, 88], 0.07, 0.1)
for j, kk in enumerate([76, 72, 69, 64]): note(WT(9, 'nothing') + j * 0.15, 'pulse', kk, 0.14, 0.08, 0.5)
note(WT(9, 'down'), 'tri', 40, 0.4, 0.3)
# ---- ELECTION: the royal march turned minor, marching drums; a falling blip on "loses", the motif on "old exiled king"
a10, b10 = S_(10), S_(11)
groove(a10, b10, 120, [Am, Am, Dm, E], 0.9, lead=MINOR + [69, 0, 72, 0, 71, 69, 68, 0, 69], march=True)
for j, kk in enumerate([72, 69, 65, 60]): note(WT(10, 'loses') + j * 0.07, 'pulse', kk, 0.08, 0.1, 0.5)
note(WT(10, 'king'), 'pulse', 76, 0.5, 0.08, 0.25)
# ---- WAR: a heavier minor march with tom hits; a falling run and a big hit on "crushed"
a11, cr = S_(11), WT(11, 'crushed')
groove(a11, cr - 0.05, 132, [Am, F_, Dm, E], 1.0, march=True)
for tt in np.arange(a11, cr - 0.1, 60 / 132 * 2): drum(tt, TIMP, 31, 110, 0.4, 0.4)
tune(a11 + 0.1, [64, 0, 69, 0, 72, 0, 76, 0, 75, 0, 76, 77, 76, 0, 72, 0, 71, 0, 68], 60 / 132, 0.13, cr)
hit(cr, 1.3, 31)
for j in range(10): note(cr + 0.05 + j * 0.05, 'pulse', 76 - j * 3, 0.06, 0.09, 0.5)
note(cr, 'tri', 33, 1.0, 0.38)
# ---- PAYOFF: a steady build (rising arp over a timpani roll) into a final hit on "bite"
a12, bt = S_(12), WT(12, 'bite')
groove(a12, WT(12, 'this') - 0.05, 132, [Am, F_, G, E], 0.8, drums=False)
for tt in np.arange(WT(12, 'quarter'), bt - 0.03, 0.08):
    drum(tt, TIMP, 36, int(60 + 60 * (tt - WT(12, 'quarter')) / (bt - WT(12, 'quarter'))), 0.1, 0.25)
t = WT(12, 'this') - 0.05; k = 0
while t < bt - 0.03: note(t, 'pulse', 69 + [0, 3, 7, 12][k % 4] + (k // 4) * 2, 0.06, 0.1, 0.125); t += 0.06; k += 1
hit(bt, 1.5, 33)
for kk in [45, 52, 57, 60, 64, 69]: note(bt, 'pulse', kk + 12, 1.2, 0.06, 0.25)
note(bt, 'tri', 33, 1.4, 0.45)
# ---- CTA: a light major tail, the march's first notes softly, fading to the end
a13 = B[13]['start']
tune(a13 + 0.05, [67, 72, 76, 79], 0.14, 0.1)
for kk in [60, 64, 67, 72]: note(a13 + 0.6, 'pulse', kk, D_ - a13 - 0.6, 0.06, 0.125, decay=0.8)
note(a13 + 0.6, 'tri', 36, D_ - a13 - 0.6, 0.35, decay=0.8)
for j, kk in enumerate([72, 76, 79, 84]): note(WT(13, 'next') + j * 0.07, 'pulse', kk, 0.12, 0.07, 0.25)   # a light sparkle to close

mix = reverb(out, SR, 1.0, 0.12)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
