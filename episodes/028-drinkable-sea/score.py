"""Original hype score for "The drinkable sea" Short (GeneralUser GS samples via pipeline/sf2.py). Music arm: hype.
Every cue is keyed to the narration's word times (WT), so it follows the Chatterbox voice.
HOOK: a pulsing A-minor synth bass and tremolo strings rising under the paradox, a hit on "drinkable".
SINKING: a driving four-on-the-floor hype groove (Am F C G), a low boom as the ship "sinks", thinning out as you drift.
THIRST: a tense half-time A-minor pulse, a double heartbeat kick on "pounding", a cold falling figure on "salt dries".
THE DARE: a snare roll and rising strings from "scoops" to "sips", near-silence on "doesn't spit it out", a rising
sweep on "grins", a run on "gulps", then a big hit on "It's sweet!" that flips the score to C MAJOR.
RESCUE: a celebratory samba-hype groove (agogo, shaker, congas, steel-drum tune, brass stabs), a samba whistle as
the fishing boat arrives, a hit on "pulls you out". MYSTERY: everything drops to a suspended pad and a question figure.
EXPLANATION: a bouncy curious groove (marimba, pizzicato, clap on 2 and 4), a swell on "Amazon", sparkles on "fifth",
a rising glide on "rides on top"; the coffee analogy lighter still (glockenspiel pour, a swirling arp on "mixes in").
HISTORY 1500: an epic A-minor ostinato with timpani and a brass fanfare that climbs as the caravel "followed it to land".
PAYOFF: a warm, big C-major finale (brass, strings, choir, samba kit), a hit on "Sweet Sea", a build into the final
hit on the last word "ocean", ringing out over the 0.3 s tail.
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
        if w['w'].strip('.,!?:;"').lower() == word.lower():
            c += 1
            if c == n: return w['e'] if end else w['s']
    raise KeyError(word)
D_ = B[-1]['words'][-1]['e'] + 0.3   # the video ends 0.3 s after the last word
T_END = D_ + 0.2
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR))
# GM programs
SBASS, SAW, SBRASS, STR, TREM, PIZZ, CELLO, TIMP, HIT, PAD, CHOIR = 38, 81, 62, 48, 44, 45, 42, 47, 55, 89, 52
BRASS, TPT, HORN, STEEL, MARIMBA, GLOCK, FLUTE, HARP = 61, 56, 60, 114, 12, 9, 73, 46
# GM percussion (bank 128)
KICK, SNARE, CLAP, HAT, OHAT, CRASH, TOML, TOMH, CONGA_H, CONGA_L, SHAKER, AGOGO_H, AGOGO_L, WHISTLE_L = \
    36, 38, 39, 42, 46, 49, 45, 50, 62, 64, 70, 67, 68, 72
def n(t, prog, key, vel, dur, g=1.0, bank=0):
    if t < 0 or t > T_END: return
    a = F.note(prog, int(key), int(np.clip(vel, 1, 127)), dur, bank=bank) * g
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def d(t, key, vel=100, g=1.0, dur=0.3): n(t, 0, key, vel, dur, g, bank=128)
def env(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
def hit(t, g=1.0, low=33, crash=True):
    n(t, TIMP, low + 12, 125, 0.9, 0.9 * g); n(t, HIT, 52, 115, 0.6, 0.4 * g)
    if crash: d(t, CRASH, 110, 0.35 * g, 1.5)
def chord(t, prog, keys, vel, dur, g):
    for k in keys: n(t, prog, k, vel, dur, g)
def tune(a, notes, step, prog, g=1.0, b=1e9, vel=105, hold=1.4):
    for i, k in enumerate(notes):
        if k and a + i * step < b - 0.05: n(a + i * step, prog, k, vel, step * hold, g)
Am = [45, 48, 52]; F_ = [41, 45, 48]; C = [48, 52, 55]; G = [43, 47, 50]; Dm = [50, 53, 57]; E = [40, 44, 47]
Em = [40, 43, 47]; Fmaj = [41, 45, 48]
def groove(a, b, bpm, prog, g=1.0, kick='four', hats=True, clap=False, bassline=True, stabs=False, samba=False, bar_beats=4):
    """hype kit: kick every beat ('four') or half-time ('half'), off-beat hats, pumping synth bass in eighths,
    synth-brass stabs; samba=True adds agogo, shaker and congas"""
    beat = 60 / bpm; t = a; i = 0
    while t < b - 0.04:
        ch = prog[(i // (bar_beats * 2)) % len(prog)]; e = env(t, a, b, 0.08); on = i % 2 == 0; bt = i // 2
        if kick == 'four' and on: d(t, KICK, 112, 0.75 * g * e)
        if kick == 'half' and on and bt % 4 in (0, 2) and (bt % 4 == 0 or i % 4 == 0): d(t, KICK, 108, 0.7 * g * e)
        if clap and on and bt % 2 == 1: d(t, CLAP, 100, 0.45 * g * e)
        if hats and not on: d(t, OHAT if (i // 2) % 4 == 3 else HAT, 85, 0.22 * g * e, 0.15)
        if bassline: n(t, SBASS, ch[0] - 12 + (12 if i % 4 == 3 else 0), 105 if on else 85, beat / 2 * 0.9, 0.45 * g * e)
        if stabs and i % 8 in (0, 3, 6): chord(t, SBRASS, [k + 12 for k in ch], 100, beat * 0.35, 0.12 * g * e)
        if samba:
            d(t, SHAKER, 70 if on else 95, 0.2 * g * e, 0.1)
            if i % 8 in (0, 3, 5): d(t, AGOGO_H if i % 8 != 5 else AGOGO_L, 95, 0.22 * g * e)
            if i % 4 == 2: d(t, CONGA_H, 95, 0.25 * g * e)
            if i % 8 == 7: d(t, CONGA_L, 100, 0.28 * g * e)
        t += beat / 2; i += 1
def pad(a, b, prog, g=1.0, bar=1.6, inst=STR, up=12):
    t = a; i = 0
    while t < b - 0.1:
        ch = prog[i % len(prog)]; dd = min(bar, b - t) + 0.25; chord(t, inst, [k + up for k in ch], 85, dd, 0.16 * g); t += bar; i += 1
def roll(a, b, g=1.0, key=SNARE, v0=50, v1=120):
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); d(t, key, v0 + (v1 - v0) * f, (0.15 + 0.35 * f) * g, 0.1); t += 0.07 - 0.03 * f
def run(a, keys, step, prog, g=1.0, vel=100):
    for j, k in enumerate(keys): n(a + j * step, prog, k, vel, step * 1.5, g)
S_ = lambda i: B[i]['start'] - 0.05
BPM = 128; beat = 60 / BPM
# ---- HOOK (0 - 3.9): a pulsing A-minor synth bass and tremolo strings that climb under the paradox; hit on "drinkable"
dk = WT(0, 'drinkable')
t = 0.05; i = 0
while t < dk - 0.05:
    n(t, SBASS, 33 + (12 if i % 4 == 3 else 0), 100, beat / 2 * 0.85, 0.4); i += 1
    if i % 2 == 1: d(t, KICK, 100, 0.5 + 0.25 * t / dk)
    t += beat / 2
for j, k in enumerate([64, 65, 67, 69]):
    if 0.1 + j * 0.85 < dk: n(0.1 + j * 0.85, TREM, k + 12, 95, 0.9, 0.16 + j * 0.03); n(0.1 + j * 0.85, TREM, k, 95, 0.9, 0.12)
roll(WT(0, 'ocean', 2), dk - 0.02, 0.8)
hit(dk, 1.1, 33); chord(dk, SBRASS, [57, 64, 69, 72], 115, 0.6, 0.22)
run(dk + 0.15, [69, 72, 76, 81], 0.06, SAW, 0.12)
# ---- SINKING (3.9 - 9.1): the driving hype groove; a low boom on "sinks"; it thins out as you drift away
a1, dr, b1 = S_(1), WT(1, 'drift'), S_(2)
groove(a1, dr, BPM, [Am, F_, C, G], 1.0, stabs=True)
hit(WT(1, 'sinks'), 0.9, 28); n(WT(1, 'sinks'), CELLO, 33, 110, 1.2, 0.5)
run(WT(1, 'sinks') + 0.1, [76, 74, 72, 69, 67, 64, 60, 57], 0.07, SAW, 0.1)
groove(dr, b1, BPM, [F_, C, G, Am], 0.7, kick='half', hats=True, stabs=False)
pad(dr, b1, [F_, C, G], 0.9, 60 / BPM * 4, PAD, 12)
n(WT(1, 'water'), SAW, 76, 95, 0.5, 0.1); n(WT(1, 'water') + 0.25, SAW, 75, 90, 0.6, 0.09)   # "no water": a sour drop
# ---- THIRST (9.1 - 17.3): a tense half-time pulse in A minor; hits on "cracked", heartbeat kicks on "pounding"
a2, b2 = S_(2), S_(4)
groove(a2, b2, BPM, [Am, Dm, Am, E], 0.85, kick='half', hats=False, bassline=True)
t = a2
while t < b2 - 0.1:   # high tremolo tension
    n(t, TREM, 76 if t < S_(3) else 77, 90, 1.9, 0.12); n(t, TREM, 69, 90, 1.9, 0.1); t += 1.875
hit(WT(2, 'cracked'), 0.7, 33, crash=False); run(WT(2, 'cracked'), [88, 84, 81], 0.05, GLOCK, 0.15)
p = WT(2, 'pounding')
for j in range(4): d(p + j * 0.42, KICK, 127, 0.8); d(p + j * 0.42 + 0.14, KICK, 110, 0.55); n(p + j * 0.42, TIMP, 33, 120, 0.3, 0.4)
n(WT(3, 'rule'), SBRASS, 57, 110, 0.4, 0.2); n(WT(3, 'rule'), SBRASS, 64, 110, 0.4, 0.15)
chord(WT(3, 'never'), BRASS, [52, 57, 60], 112, 0.5, 0.25); hit(WT(3, 'never'), 0.5, 33, crash=False)
run(WT(3, 'dries'), [81, 77, 76, 72, 69, 65, 64], 0.08, PIZZ, 0.35)   # the salt dries you out: a cold falling figure
n(WT(3, 'faster'), TIMP, 40, 115, 0.5, 0.5)
# ---- THE DARE (17.3 - 25.3): a snare roll and rising strings to "sips", near-silence on the spit, a sweep up to "It's sweet!"
a4, sc, sp = S_(4), WT(4, 'scoops'), WT(4, 'sips')
groove(a4, sc, BPM, [Dm, E], 0.7, kick='half', hats=False)
chord(WT(4, 'enough'), BRASS, [50, 57, 62], 110, 0.4, 0.22); d(WT(4, 'enough'), CRASH, 90, 0.2, 1.0)
roll(sc, sp, 0.9)
t = sc; k = 0
while t < sp:
    n(t, TREM, 64 + k, 100, 0.3, 0.14); n(t, TREM, 57 + k, 100, 0.3, 0.1); t += 0.25; k += 1
n(sp, TIMP, 33, 120, 1.2, 0.6); n(sp, TREM, 70, 80, 1.4, 0.08)   # the sip: a held, wary note, then almost nothing
a5, gr, gu, sw = S_(5), WT(5, 'grins'), WT(5, 'gulps'), WT(5, 'sweet')
n(a5 + 0.1, PAD, 57, 70, gr - a5, 0.12); n(a5 + 0.1, PAD, 63, 70, gr - a5, 0.08)   # a suspended tritone while he holds it
t = gr; k = 0
while t < gu:   # the grin: a rising harp sweep
    n(t, HARP, 60 + [0, 4, 7, 12][k % 4] + 12 * (k // 4), 95, 0.4, 0.22); t += 0.045; k += 1
for j in range(6): d(gu + j * 0.16, TOML if j % 2 else TOMH, 105, 0.35)   # glug glug glug
roll(WT(5, 'shouts') - 0.15, sw - 0.02, 1.0, SNARE, 70, 125)
t = gu; k = 0
while t < sw - 0.03: n(t, SAW, 64 + k, 100, 0.08, 0.08 + 0.004 * k); t += 0.06; k += 1
# ---- RESCUE (25.3 - 29.2): big hit and the flip to C major; a samba-hype groove; a whistle as the boat arrives
hit(sw, 1.4, 36); chord(sw, SBRASS, [60, 64, 67, 72], 120, 0.9, 0.3); chord(sw, CHOIR, [60, 64, 67, 72], 100, 1.2, 0.2)
run(sw + 0.1, [72, 76, 79, 84, 88], 0.05, GLOCK, 0.2)
a6, b6, po = sw + 0.3, S_(7), WT(6, 'pulls')
groove(a6, b6, BPM, [C, F_, G, C], 1.0, clap=True, stabs=True, samba=True)
STEEL_TUNE = [72, 0, 76, 79, 0, 76, 74, 72, 74, 0, 76, 0, 79, 81, 79, 0, 76, 74, 72, 0]
tune(a6 + 0.05, STEEL_TUNE, beat / 2, STEEL, 0.32, b6 - 0.1, hold=1.2)
d(WT(6, 'fishing'), WHISTLE_L, 110, 0.35, 0.4); d(WT(6, 'boat'), WHISTLE_L, 110, 0.3, 0.3)
hit(po, 0.9, 36); chord(po, BRASS, [60, 64, 67, 72], 115, 0.6, 0.25)
# ---- MYSTERY (29.2 - 32.75): everything drops; a suspended pad and a question figure; a riser into "You see"
a7, ys = S_(7) + 0.1, WT(8, 'see')
chord(a7, PAD, [50, 55, 60, 62], 90, ys - a7 + 0.2, 0.14); n(a7, CELLO, 38, 90, ys - a7, 0.25)
tune(WT(7, 'how'), [74, 0, 79, 0, 77, 76], 0.18, MARIMBA, 0.3)
tune(WT(7, 'land'), [72, 74, 0, 0, 79], 0.2, GLOCK, 0.18)
roll(WT(7, 'sight') + 0.1, ys - 0.02, 0.5, SNARE, 40, 100)
# ---- EXPLANATION (32.75 - 43.4): a bouncy, curious groove; a swell on "Amazon", sparkles on "fifth", a glide up on "rides on top"
a8, b9 = ys, S_(10)
hit(ys, 0.6, 36, crash=True)
groove(a8, b9, BPM, [F_, C, G, Am], 0.62, clap=True, stabs=False)
t = a8; i = 0
while t < b9 - 0.05:   # marimba ostinato
    ch = [F_, C, G, Am][(i // 8) % 4]; n(t, MARIMBA, ch[[0, 1, 2, 1, 2, 0, 1, 2][i % 8]] + 24, 100, 0.25, 0.26 * env(t, a8, b9)); t += beat / 2; i += 1
chord(WT(8, 'Amazon'), STR, [65, 69, 72, 77], 100, 1.0, 0.18); d(WT(8, 'Amazon'), CRASH, 90, 0.2, 1.2)
run(WT(8, 'fifth'), [84, 88, 91, 96], 0.06, GLOCK, 0.2)
run(WT(8, 'far'), [67, 69, 72, 74, 76, 79], 0.08, FLUTE, 0.2)
run(WT(9, 'lighter'), [72, 76, 79], 0.08, PIZZ, 0.35)
t = WT(9, 'rides'); k = 0
while t < WT(9, 'top') + 0.2: n(t, HARP, 60 + k * 2, 95, 0.35, 0.13); t += 0.05; k += 1
n(WT(9, 'layer'), GLOCK, 84, 100, 0.6, 0.2)
# ---- ANALOGY (43.4 - 48.1): lighter still: marimba and pizzicato, a glockenspiel pour, a swirling arp on "mixes in"
a10, b10 = S_(10), S_(11)
groove(a10, b10, BPM, [C, Am, F_, G], 0.55, kick='half', clap=True, hats=True)
t = a10; i = 0
while t < b10 - 0.05:
    ch = [C, Am, F_, G][(i // 8) % 4]; n(t, PIZZ, ch[i % 3] + 12, 95, 0.2, 0.3 * env(t, a10, b10)); t += beat / 2; i += 1
run(WT(10, 'poured'), [91, 88, 86, 84, 81, 79], 0.06, GLOCK, 0.2)
n(WT(10, 'sits'), MARIMBA, 79, 110, 0.5, 0.35); n(WT(10, 'top'), MARIMBA, 84, 110, 0.5, 0.35)
t = WT(10, 'mixes'); k = 0
while t < b10 - 0.05: n(t, HARP, [72, 76, 79, 83, 79, 76][k % 6], 90, 0.3, 0.2); t += 0.07; k += 1
# ---- HISTORY 1500 (48.1 - 53.4): an epic A-minor ostinato with timpani and a brass fanfare that climbs to "land"
a11, b11, fo = S_(11), S_(12), WT(11, 'followed')
hit(WT(11, 'five'), 0.7, 33)
t = a11; i = 0
while t < b11 - 0.05:
    ch = [Am, F_, G, E][(i // 8) % 4] if t < fo else [F_, G][(i // 8) % 2]; e = env(t, a11, b11, 0.1)
    n(t, STR, ch[[0, 2, 1, 2][i % 4]] + 12, 100 if i % 4 == 0 else 80, beat / 2 * 0.9, 0.3 * e)
    if i % 4 == 0: n(t, CELLO, ch[0] - 12, 105, beat * 1.8, 0.4 * e); n(t, TIMP, ch[0] - 12 + 12, 110, 0.4, 0.4 * e)
    if i % 2 == 0: d(t, KICK, 105, 0.55 * e)
    if i % 4 == 2: d(t, SNARE, 95, 0.35 * e)
    t += beat / 2; i += 1
tune(WT(11, 'Spanish'), [69, 0, 72, 76, 0, 74, 72, 71, 0, 69], beat / 2, TPT, 0.3, fo)
roll(fo, WT(11, 'land') - 0.02, 0.8)
run(fo, [64, 67, 69, 72, 74, 76], beat / 2, HORN, 0.35)
hit(WT(11, 'land'), 1.0, 36); chord(WT(11, 'land'), BRASS, [60, 64, 67, 72], 118, 0.6, 0.28)
# ---- PAYOFF (53.4 - end): a warm big C-major finale; a hit on "Sweet Sea"; a build into the final hit on "ocean"
a12, ss, oc = S_(12), WT(12, 'sweet'), WT(12, 'ocean')
groove(a12, ss, BPM, [C, G], 0.8, clap=True, samba=True)
hit(ss, 1.0, 36); chord(ss, BRASS, [60, 64, 67, 72], 118, 0.9, 0.3); chord(ss, CHOIR, [60, 64, 67, 72, 76], 100, 1.5, 0.22)
groove(ss + 0.35, oc - 0.03, BPM, [F_, G, C, F_, G], 1.0, clap=True, stabs=True, samba=True)
pad(ss + 0.35, oc, [F_, G, C, F_, G], 1.2, 60 / BPM * 4, STR, 12)
tune(WT(12, 'biggest'), [72, 0, 76, 79, 0, 81, 79, 76, 0, 77, 79, 0, 84], beat / 2, STEEL, 0.32, oc)
roll(WT(12, 'sailor'), oc - 0.02, 0.9, SNARE, 60, 127)
t = WT(12, 'sailor'); k = 0
while t < oc - 0.03: n(t, SAW, 67 + k, 100, 0.08, 0.08 + 0.004 * k); t += 0.06; k += 1
hit(oc, 1.5, 36); chord(oc, SBRASS, [48, 60, 64, 67, 72], 125, 1.0, 0.3); chord(oc, CHOIR, [60, 64, 67, 72, 76], 110, 1.0, 0.22)
chord(oc, STR, [60, 67, 72, 76, 79], 110, 1.0, 0.2); n(oc, CELLO, 36, 115, 1.0, 0.45)

mix = reverb(out, SR, 1.0, 0.12)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
