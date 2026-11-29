"""Original sneaky-comic score for the littering-ticket clip (GeneralUser GS via pipeline/sf2.py). Music arm: hype.
A sly pizzicato-and-bassoon walk in F minor under the throw, a brass stab when the ball lands, a tense string pulse
while the officer writes, then a sting on "littering". Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
import sys, json, os, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000; here = sys.argv[1]
tl = json.load(open(f'{here}/timeline.json')); W = [w for b in tl['beats'] for w in b['words']]
def WT(word, n=1):
    c = 0
    for w in W:
        if w['w'].strip('.,!?:').lower() == word.lower():
            c += 1
            if c == n: return w['s']
    raise KeyError(word)
T_END = tl['duration'] + 1.0
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR); out = np.zeros(int((T_END + 4) * SR))
STR, PIZZ, CELLO, TIMP, HIT, HORN, TBN, CLAR, BSN, GLOCK, TAIKO = 48, 45, 42, 47, 55, 60, 57, 71, 70, 9, 116
def n(t, prog, key, vel, dur, gain=1.0):
    if t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur) * gain; s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
step = 60 / 138 / 2
SQ, SAW, SBASS = 80, 81, 38   # chiptune arm: square lead, saw answer, synth bass
BT = lambda i: tl['beats'][i]['start']
line = [41, 0, 44, 0, 48, 0, 47, 0, 46, 0, 44, 0, 43, 0, 40, 0]
arp = [65, 68, 72, 77, 72, 68, 65, 60]
def walk(t0, t1, lead=0.0, drive=1.0):
    t = t0; i = 0
    while t < t1:
        k = line[i % 16]
        if k: n(t, SBASS, k, 105, step * 1.5, 0.42 * drive); n(t, SQ, k + 24, 80, step * 0.8, 0.12)
        if i % 4 == 2: n(t, TAIKO, 38, 70, 0.2, 0.12 * drive)
        if i % 2 == 1: n(t, GLOCK, 89, 50, 0.1, 0.05)
        if lead: n(t, SQ, arp[i % 8] + (12 if (i // 8) % 2 else 0), 90, step * 0.9, lead)
        if i % 8 == 4: n(t, SAW, (k or 44) + 12, 85, step * 1.5, 0.14)
        t += step; i += 1
# cold open: sly walk, a stab when the ball lands
walk(0.0, BT(1) - 0.1); n(WT('right') - 0.05, SAW, 41, 110, 0.4, 0.28); n(WT('right') - 0.05, SQ, 65, 105, 0.4, 0.2); n(WT('cop'), GLOCK, 77, 100, 0.6, 0.25)
# the chase: double-time arpeggio lead
walk(BT(1) - 0.1, WT('officer') - 0.2, lead=0.2, drive=1.2)
# pulled over, the hand-over, the scrunch: walk with a thinner lead
walk(WT('officer') - 0.2, BT(3) - 0.15, lead=0.07)
# "Ma'am. That's littering.": the band drops out except a held note
n(BT(3) - 0.1, STR, 53, 70, BT(4) - BT(3) + 0.2, 0.12)
# he writes: tense pulse
t = BT(4) - 0.1
while t < WT('one') - 0.1:
    for k in [53, 56, 60]: n(t, SQ, k + 12, 70, step * 0.5, 0.06)
    n(t, SBASS, 41, 100, step, 0.32); t += step
# sting on the price
tl_ = WT('seventy')
n(tl_, HIT, 53, 120, 1.2, 0.3); n(tl_, TIMP, 41, 120, 0.8, 0.6)
for k in [41, 48, 53, 56]: n(tl_, SAW, k + 12, 110, 0.9, 0.12); n(tl_, STR, k + 12, 110, 1.4, 0.12)
for j, k in enumerate([68, 67, 66, 65]): n(WT('dollars') + 0.25 + j * 0.2, SQ, k + 12, 90, 0.25, 0.2)   # sad little slide down
# it still counts: the walk comes back, brighter, then a button
walk(BT(5) - 0.05, BT(6) - 0.1, lead=0.1); walk(BT(6) - 0.1, T_END - 0.7, lead=0.18, drive=1.1)
for k in [53, 60, 65, 77]: n(T_END - 0.65, SQ, k, 110, 0.5, 0.18)
n(T_END - 0.65, TIMP, 41, 110, 0.6, 0.5)
mix = reverb(out, SR, 1.3, 0.18)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
