"""Original chiptune score for the Gila monster Short. Music arm: chiptune.
Pulse-wave lead, triangle bass and fast arpeggios (band-limited additive synthesis, tonal only, no noise), with
drums from the GeneralUser GS soundfont. Cues follow the story: a rising hook, a sly desert tune, a sleepy burrow,
a bright lab groove, a comic stop on "No thanks", an upbeat 2005, a driving explanation with a chomp, and a finish.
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
TIMP, SNARE, HIT = 47, 116, 55
mtof = lambda k: 440.0 * 2 ** ((k - 69) / 12)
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
def note(t, kind, key, dur, g, duty=0.5, slide=0):
    d = max(0.03, dur); y = wave(kind, mtof(key), d + 0.03, duty); n = len(y)
    env = np.ones(n); a = int(0.004 * SR); r = int(0.03 * SR); env[:a] = np.linspace(0, 1, a); env[-r:] = np.linspace(1, 0, r)
    env *= np.exp(-np.arange(n) / SR * (1.5 if kind == 'tri' else 2.2))
    put(t, y * env * g)
def drum(t, prog, key, vel, dur, g):
    if 0 <= t <= T_END: put(t, F.note(prog, key, vel, dur) * g)
def kick(t, g=1.0): drum(t, TIMP, 36, 115, 0.15, 0.6 * g)
def snare(t, g=1.0): drum(t, SNARE, 38, 100, 0.1, 0.35 * g)
def hit(t, g=1.0):
    drum(t, TIMP, 38, 125, 0.8, 0.8 * g); drum(t, HIT, 50, 115, 0.5, 0.3 * g)
    for k in [50, 57, 62]: note(t, 'pulse', k + 12, 0.35, 0.09 * g, 0.25)
def groove(a, b, bpm, prog, g=1.0, lead=None, drums=True, arp=True):
    beat = 60 / bpm; t = a; i = 0
    while t < b - 0.05:
        ch = prog[(i // 8) % len(prog)]; e = min(1, (b - t) / 0.2, (t - a) / 0.05 + 1)
        if i % 2 == 0: note(t, 'tri', ch[0] - 12, beat * 0.9, 0.34 * g * e)
        if arp: note(t, 'pulse', ch[i % 3] + 12, beat / 2 * 0.8, 0.07 * g * e, 0.125)
        if drums:
            if i % 4 == 0: kick(t, 0.8 * g * e)
            if i % 4 == 2: snare(t, 0.7 * g * e)
        t += beat / 2; i += 1
    if lead:
        for j, k in enumerate(lead):
            if k and a + 0.1 + j * beat < b - 0.1: note(a + 0.1 + j * beat, 'pulse', k, beat * 0.85, 0.13 * g, 0.25)
Am = [57, 60, 64]; F_ = [53, 57, 60]; G = [55, 59, 62]; E = [52, 56, 59]; C = [48, 52, 55]; Dm = [50, 53, 57]
# hook: a rising arpeggio, a hit on "monster", a blip on "jabs"
t = 0.05; k = 0
while t < WT(0, 'monster'):
    note(t, 'pulse', 57 + [0, 3, 7, 12][k % 4] + (k // 4) * 2, 0.07, 0.09, 0.125); t += 0.075; k += 1
hit(WT(0, 'monster'), 1.1); groove(WT(0, 'monster') + 0.2, B[1]['start'] - 0.05, 132, [Am, F_], 0.7, drums=True)
hit(WT(0, 'jabs'), 0.7)
# desert: a sly minor tune (Arizona, the lizard)
a1, b1 = B[1]['start'] - 0.05, WT(2, 'underground')
groove(a1, b1, 132, [Am, F_, G, E], 0.9, lead=[69, 0, 72, 71, 69, 0, 64, 0, 65, 0, 64, 62, 64, 0, 0, 0, 69, 0, 72, 74, 76, 0, 72, 0, 71, 0, 68, 0, 69])
for j in range(3): note(WT(2, 'big') + j * 0.06, 'pulse', 81 + j * 4, 0.1, 0.12, 0.25)
# burrow: sleepy, slow triangle and soft high notes
a2, b2 = WT(2, 'underground'), B[3]['start'] - 0.05
for j, kk in enumerate([45, 52, 48, 52]): note(a2 + j * 0.5, 'tri', kk, 0.48, 0.3)
for j, kk in enumerate([76, 0, 72, 0]):
    if kk: note(a2 + 0.25 + j * 0.5, 'pulse', kk, 0.3, 0.05, 0.5)
# the lab: bright major groove; a sparkle on "strikingly"
a3, b3 = B[3]['start'] - 0.05, B[5]['start'] - 0.05
groove(a3, b3, 138, [C, G, Am, F_], 0.85, lead=[72, 0, 76, 0, 79, 0, 77, 76, 74, 0, 72, 0, 74, 0, 76, 0, 77, 0, 79, 0, 81, 0, 79, 0, 77, 76, 74, 0, 72, 0, 0, 0, 76, 0, 79, 0, 84])
for j in range(6): note(WT(4, 'strikingly') + j * 0.05, 'pulse', 84 + j * 2, 0.08, 0.08, 0.125)
# the patent: groove, a comic stop on "No thanks", a fanfare blip on "himself"
a5, b5 = B[5]['start'] - 0.05, WT(5, 'No') - 0.05
groove(a5, b5, 138, [F_, G], 0.8)
note(WT(5, 'No'), 'tri', 43, 0.25, 0.4); note(WT(5, 'thanks'), 'tri', 36, 0.5, 0.45); drum(WT(5, 'thanks'), TIMP, 33, 110, 0.4, 0.5)
for j, kk in enumerate([72, 76, 79, 84]): note(WT(5, 'himself') + j * 0.07, 'pulse', kk, 0.12, 0.13, 0.25)
groove(WT(5, 'himself') + 0.3, B[6]['start'] - 0.05, 138, [C], 0.6, drums=False)
# 2005: upbeat, rising; hits on "door" and "Ozempic"
a6, b6 = B[6]['start'] - 0.05, B[7]['start'] - 0.05
groove(a6, b6, 144, [C, F_, G, C], 0.95, lead=[72, 74, 76, 79, 0, 76, 79, 81, 0, 79, 84, 0, 81, 79, 76, 0, 79])
hit(WT(6, 'door'), 0.6); hit(WT(6, 'Ozempic'), 0.7)
# the question: a held arpeggio, unresolved
a7 = B[7]['start']; t = a7
while t < B[8]['start'] - 0.1: note(t, 'pulse', [62, 65, 69, 74][int((t - a7) / 0.1) % 4], 0.09, 0.07, 0.125); t += 0.1
note(a7, 'tri', 38, B[8]['start'] - a7 - 0.1, 0.35)
# "You see,": a driving explanation; blips on insulin and full, a falling chomp on "destroys", a fanfare on "hours"
a8, b8 = B[8]['start'] - 0.05, B[9]['start'] - 0.05
groove(a8, b8, 144, [Am, F_, C, G], 0.85)
for j in range(4): note(WT(8, 'insulin') + j * 0.06, 'pulse', 79 + j * 3, 0.09, 0.1, 0.25)
for j in range(3): note(WT(8, "you're") + j * 0.08, 'pulse', 84 - j * 5 + 10, 0.1, 0.1, 0.25)
for j in range(8): note(WT(8, 'destroys') + j * 0.05, 'pulse', 72 - j * 3, 0.06, 0.12, 0.5)
drum(WT(8, 'destroys') + 0.35, TIMP, 33, 120, 0.5, 0.6)
for j, kk in enumerate([72, 76, 79, 84, 88]): note(WT(8, 'hours') + j * 0.08, 'pulse', kk, 0.14, 0.12, 0.25)
# the phone: notification-like arps, then a quick repeating figure for the lizard that keeps sending
a9, b9 = B[9]['start'] - 0.05, B[10]['start'] - 0.05
groove(a9, b9, 144, [F_, C], 0.6, drums=False)
note(WT(9, 'deletes'), 'pulse', 60, 0.2, 0.12, 0.5); note(WT(9, 'deletes') + 0.2, 'pulse', 55, 0.3, 0.12, 0.5)
kit_t = WT(9, 'while')
while kit_t < b9: kick(kit_t, 0.6); kit_t += 60 / 144
# payoff: the full tune, a cadence on "year"
a10, end = B[10]['start'] - 0.05, WT(10, 'year')
groove(a10, end, 138, [Am, F_, G, E], 0.9, lead=[69, 0, 72, 71, 69, 0, 64, 0, 65, 0, 64, 62, 64, 0, 76, 0])
hit(end, 1.0)
for kk in [57, 64, 69, 72, 76, 81]: note(end, 'pulse', kk, 0.9, 0.06, 0.25)
note(end, 'tri', 33, 1.0, 0.4)

mix = reverb(out, SR, 1.0, 0.12)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
