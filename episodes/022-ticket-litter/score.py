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
T_END = tl['duration'] + 1.8
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR); out = np.zeros(int((T_END + 4) * SR))
STR, PIZZ, CELLO, TIMP, HIT, HORN, TBN, CLAR, BSN, GLOCK, TAIKO = 48, 45, 42, 47, 55, 60, 57, 71, 70, 9, 116
def n(t, prog, key, vel, dur, gain=1.0):
    if t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur) * gain; s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
step = 60 / 132 / 2
# sneaky walk: pizzicato bass line + bassoon answer, glock sparkle
line = [41, 0, 44, 0, 48, 0, 47, 0, 46, 0, 44, 0, 43, 0, 40, 0]
t = 0.0; i = 0; t1 = WT('so') - 0.1
while t < t1:
    k = line[i % 16]
    if k: n(t, PIZZ, k, 105, step * 1.6, 0.5); n(t, PIZZ, k + 12, 80, step, 0.22)
    if i % 4 == 2: n(t, TAIKO, 38, 70, 0.2, 0.12)
    if i % 8 == 4: n(t, BSN, k + 12 if k else 56, 90, step * 1.5, 0.25)
    t += step; i += 1
n(WT('right') - 0.05, TBN, 41, 110, 0.4, 0.3); n(WT('right') - 0.05, HORN, 53, 105, 0.4, 0.25); n(WT('cop'), GLOCK, 77, 100, 0.6, 0.25)
# officer writes: tense tremolo pulse
t = WT('so') - 0.1
while t < WT('for') - 0.05:
    for k in [53, 56, 60]: n(t, STR, k, 75, step * 0.9, 0.12)
    n(t, PIZZ, 41, 100, step, 0.3); t += step
# sting on "littering"
tl_ = WT('littering')
n(tl_, HIT, 53, 120, 1.2, 0.35); n(tl_, TIMP, 41, 120, 0.8, 0.7)
for k in [41, 48, 53, 56]: n(tl_, TBN, k, 115, 0.9, 0.22); n(tl_, STR, k + 12, 110, 1.4, 0.15)
for j, k in enumerate([68, 67, 66, 65]): n(tl_ + 0.9 + j * 0.25, CLAR, k, 90, 0.3, 0.3)   # sad little slide down
mix = reverb(out, SR, 1.3, 0.18)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
