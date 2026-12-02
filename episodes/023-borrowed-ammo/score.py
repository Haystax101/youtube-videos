"""Original suspense score for the borrowed-ammo Short (GeneralUser GS samples via pipeline/sf2.py). Music arm: suspense.
One orchestra throughout (high-stakes, never soft): low string tremolo and a taiko heartbeat under the hook, a sly
pizzicato and clarinet for young Wessel and the lying flags, a tremolo build into a brass hit on "fire", a driving
battle ostinato that darkens at nightfall, choir and tremolo at dawn with a stab on "wrecks" and a drop-out on
"powder", a comic bassoon walk for the rowing boat, a warm horn chord for the toast, angry low brass for the king,
a suspended celesta question, a rising ostinato under the explanation, a pizzicato analogy and a brass payoff.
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
T_END = tl["duration"] + 0.8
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

Am = [45, 48, 52]; E = [40, 44, 47]; Fm = [41, 44, 48]
def trem(a, b, keys, g=1.0):
    for k in keys: n(a, TREM, k, 95, b - a, 0.2 * g)
def beat(a, b, step, g=1.0, key=38):   # a taiko / timpani heartbeat, getting faster when step shrinks
    t = a; i = 0
    while t < b: n(t, TAIKO, key, 95 + (i % 2) * 20, 0.2, 0.3 * g); n(t + step * 0.28, TAIKO, key, 80, 0.15, 0.18 * g) if i % 2 == 0 else None; t += step; i += 1
def pizz(a, b, notes, step, g=1.0):
    for k, t in enumerate(np.arange(a, b, step)): n(t, PIZZ, notes[k % len(notes)], 92, step * 0.9, 0.34 * g * env(t, a, b, 0.1))
S_ = lambda i: B[i]['start'] - 0.05
# ---- HOOK: low tremolo and a heartbeat, a hit on 'cannonballs'
trem(0.0, S_(1), [38, 45, 50], 1.0); n(0.0, CBASS, 26, 100, S_(1), 0.35); beat(0.3, S_(1) - 0.2, 0.5, 1.0)
n(WT(0, 'enemy'), CELESTA, 77, 95, 0.9, 0.25); hit(WT(0, 'cannonballs'), 1.0); stab(WT(0, 'cannonballs'), Dm, 0.7)
# ---- 1714: sly pizzicato and a clarinet tune for the young captain
pizz(S_(1), S_(2), [50, 57, 53, 57, 52, 57, 53, 57], 0.18, 1.0)
tune(WT(1, 'Peter'), [62, 0, 65, 64, 62, 0, 61, 62, 0, 57, 0, 0, 58, 0, 57, 55, 57], 0.16, CLAR, 0.9, 100, 1.2)
n(WT(1, 'small'), GLOCK, 81, 90, 0.6, 0.25)
# ---- the lying flags: tiptoe pizz with celesta winks
pizz(S_(2), S_(3), [50, 0 or 49, 50, 53, 52, 0 or 50, 49, 45], 0.2, 0.9)
n(WT(2, 'British'), CELESTA, 79, 95, 0.6, 0.25); n(WT(2, 'Dutch'), CELESTA, 76, 95, 0.6, 0.25); stab(WT(2, 'lying'), [49, 52, 55, 58], 0.6)
# ---- the flags swap and 28 guns fire: a tremolo build into a hit
a3 = S_(3); f3 = WT(3, 'fire')
for k, t in enumerate(np.arange(a3, f3, 0.12)): n(t, TIMP, 38, 70 + int(50 * (t - a3) / max(0.1, f3 - a3)), 0.1, 0.3)
trem(a3, f3, [50, 53, 56], 1.0); stab(WT(3, 'Swedish'), [49, 52, 55], 0.7); hit(f3, 1.3); stab(f3, Dm, 1.0)
# ---- battle ostinato all afternoon, darker into the night
a4 = S_(4); nt = WT(4, 'chases'); b4 = S_(5)
ost(a4, nt, 150, [Dm, Bb, Gm, A], 0.95); tune(WT(4, 'fights'), [62, 65, 69, 74, 0, 72, 70, 69], 0.2, TPT, 0.6)
ost(nt, b4, 132, [Dm, Dm, Bb, A], 0.6); n(nt, CHOIR, 50, 95, b4 - nt, 0.18); n(nt, FLUTE, 74, 80, 1.2, 0.12)
# ---- dawn: choir and tremolo, a stab on 'wrecks', the music drops out on 'powder'
a5 = S_(5); pw = WT(5, 'powder')
trem(a5, WT(5, 'Captain'), [50, 53, 57, 62], 1.0); n(a5, CHOIR, 57, 100, 2.2, 0.22); beat(a5, WT(5, 'Captain'), 0.42, 0.9)
hit(WT(5, 'wrecks'), 1.0); stab(WT(5, 'wrecks'), Dm, 0.9); n(pw + 0.15, PIZZ, 38, 110, 0.3, 0.45)
# ---- the rowing boat: a comic bassoon walk; Wessel's polite request over light pizz
a6 = S_(6); b6 = S_(7)
tune(a6 + 0.1, [50, 0, 53, 0, 57, 0, 55, 0, 53, 0, 52, 0, 50], 0.2, BSN, 1.0, 100, 1.2)
pizz(WT(6, 'Thanks'), b6, [62, 66, 69, 66, 67, 71, 69, 66], 0.22, 0.8); n(WT(6, 'ammo'), GLOCK, 86, 95, 0.5, 0.3)
# ---- the refusal and the toast: a stop on 'no', then warm horns and strings on 'health', fading as they sail away
a7 = S_(7); b7 = S_(8)
n(WT(7, 'no'), PIZZ, 45, 110, 0.3, 0.4); n(WT(7, 'no'), CBASS, 33, 100, 0.8, 0.3)
for ch, t in [(D, WT(7, 'drink')), (G, WT(7, 'health')), (D, WT(7, 'sail'))]:
    for k in ch: n(t, HORN, k, 95, 1.3, 0.2); n(t, STR, k + 12, 90, 1.4, 0.18)
tune(WT(7, 'health'), [74, 0, 73, 74, 76, 0, 78, 0, 74], 0.18, FLUTE, 0.6)
# ---- the furious king: low brass and timpani; a hit on 'trial'
a8 = S_(8); b8 = S_(9)
for ch, t in [(Dm, a8), (Bb, a8 + 1.0), (A, a8 + 2.0), (Dm, a8 + 3.0)]:
    if t < WT(8, 'trial'): stab(t, ch, 0.8)
n(WT(8, 'furious'), TIMP, 38, 125, 0.6, 0.8); trem(a8, b8, [38, 45], 0.8); hit(WT(8, 'trial'), 1.1)
# ---- the mystery: a held, suspended question
a9 = S_(9); b9 = S_(10)
n(a9, TREM, 74, 90, b9 - a9, 0.18); n(a9, TREM, 79, 90, b9 - a9, 0.14); n(WT(9, 'job'), CELESTA, 83, 100, 1.0, 0.3); n(WT(9, 'how'), CELESTA, 81, 95, 0.8, 0.22)
# ---- 'You see': a rising ostinato under the rule
a10 = S_(10); b10 = S_(11)
ost(a10, b10, 120, [Dm, Dm, F_, C, Bb, Bb, A, A], 0.6); n(WT(10, 'chase'), HORN, 62, 100, 0.8, 0.25); n(WT(10, 'cannonball'), GLOCK, 86, 100, 0.6, 0.3); stab(WT(10, 'cannonball'), A, 0.6)
# ---- the analogy: a cheeky pizz and a deflating trombone on 'fuel'
a11 = S_(11); b11 = S_(12)
pizz(a11, b11, [62, 65, 69, 65, 64, 67, 70, 67], 0.19, 0.9); tune(WT(11, 'fuel'), [52, 51, 50, 49], 0.22, TBN, 0.8, 100, 1.4)
# ---- payoff: the build and the brass on 'promoted'
a12 = S_(12); pr = WT(12, 'promoted'); end = T_END - 0.4
for k, t in enumerate(np.arange(a12, pr, 0.12)): n(t, TIMP, 38, 70 + int(45 * (t - a12) / max(0.1, pr - a12)), 0.1, 0.25)
trem(a12, pr, [50, 54, 57], 0.9); tune(WT(12, 'Two'), [62, 66, 69, 74], 0.25, HORN, 0.8)
hit(pr, 1.2)
for k in [38, 50, 57, 62, 66, 69, 74]: n(pr, BRASSK, k, 115, 1.6, 0.24) if False else (n(pr, TPT if k > 60 else TBN, k, 115, 1.6, 0.26), n(pr, STR, k, 110, 1.8, 0.2))
n(pr, CHOIR, 62, 110, 1.6, 0.25)

mix = reverb(out, SR, 1.5, 0.2)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
