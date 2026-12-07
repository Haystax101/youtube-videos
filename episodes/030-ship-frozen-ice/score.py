"""Original chiptune score for "They froze their ship into the ice on purpose" (music arm: chiptune). Adventurous and
upbeat with a sense of cold wonder: band-limited pulse leads and arpeggios, a triangle bass (additive synthesis, tonal
only, no noise) and drums from the GeneralUser GS soundfont, as 027-king-monkey-bite. Every cue is keyed to the
narration's word times (WT), so it follows the Chatterbox voice when timeline.json is replaced.
An EXPEDITION motif (A D E F# . A F# E D E) carries the story in D major; it turns to B minor in the polar night.
HOOK: a rising icy arpeggio, a frost sparkle of falling high blips on "freeze", the motif on "Arctic ice", a stab on
"purpose" and a landing chord on "year".
DAY 1: a bouncy D-major expedition groove with the motif, which powers down (falling pulse and bass sweeps) on "switches
off the engines" and leaves a held low drone.
MONTH 1: a long falling arpeggio on "the sun sets", then cold wonder: a slow B-minor arp with echoing high bell blips
(the aurora), a low triangle drop on "forty below" and an icy glissando on "eyelashes freeze".
BEARS: a sneaky staccato E-minor tiptoe walk; a stab on "sixty", a rising flare-whistle sweep on "flare gun", the lead
"following" itself in echo on "follows you everywhere".
CRACKS: a big hit on "cracks", a fast tense E-minor groove with rising stabs on "split opens", heave stabs on "drag",
lifting to D major on "safety".
MYSTERY: near-silence, a two-note question and a riser into "You see".
YOU SEE: a steady mechanical D-major conveyor groove with clockwork blips on "conveyor belt".
ANALOGY: a bubbly G-major arp, a boing blip on "duck", a rippling run on "river", a little fanfare on "Your ship is the duck".
DAY 389: a triumphant march build with a timpani roll into a hit on "kilometres".
1893: the motif in G as an old-time 3/4 waltz-shanty (pulse oompah); a rising sweep and pop chord on "squeezed it up".
PAYOFF + CTA: drums drop for "The most high tech", a build, a hit on "wooden ship", the full motif grand in D under the
CTA and a final chord on "next" ringing over the 0.3 s tail.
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
TIMP, HIT = 47, 55
KICK, SNARE, CLAP, HAT, CRASH, TOML, TOMH = 36, 38, 39, 42, 49, 45, 50   # GM percussion (bank 128)
mtof = lambda k: 440.0 * 2 ** ((k - 69) / 12)
def put(t, a, g=1.0):
    if t < 0 or t > T_END: return
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s] * g
def wave(kind, f, dur, duty=0.5):   # band-limited pulse / triangle (additive, harmonics under 7 kHz)
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t); h = 1
    while h * f < 7000:
        if kind == 'pulse': y += np.sin(np.pi * h * duty) / h * np.cos(2 * np.pi * h * f * t)
        elif kind == 'tri' and h % 2: y += ((-1) ** ((h - 1) // 2)) / (h * h) * np.sin(2 * np.pi * h * f * t)
        h += 1
    return y / (np.abs(y).max() + 1e-9)
def note(t, kind, key, dur, g, duty=0.5, decay=None):
    d = max(0.03, dur); y = wave(kind, mtof(key), d + 0.03, duty); n_ = len(y)
    env = np.ones(n_); a = int(0.004 * SR); r = int(0.03 * SR); env[:a] = np.linspace(0, 1, a); env[-r:] = np.linspace(1, 0, r)
    env *= np.exp(-np.arange(n_) / SR * (decay if decay is not None else (1.5 if kind == 'tri' else 2.2)))
    put(t, y * env * g)
def sweep(t, k0, k1, dur, g, kind='pulse', duty=0.25, curve=1.0):   # a pitch glide (power-down, flare whistle, pop-up)
    n_ = int(dur * SR); x = np.linspace(0, 1, n_) ** curve; f = mtof(k0 + (k1 - k0) * x)
    ph = np.cumsum(f) / SR; y = np.zeros(n_); h = 1; fmax = f.max()
    while h * fmax < 6000:
        if kind == 'pulse': y += np.sin(np.pi * h * duty) / h * np.cos(2 * np.pi * h * ph)
        elif h % 2: y += ((-1) ** ((h - 1) // 2)) / (h * h) * np.sin(2 * np.pi * h * ph)
        h += 1
    y /= np.abs(y).max() + 1e-9; e = np.ones(n_); k = min(n_ // 4, int(0.02 * SR)); e[:k] = np.linspace(0, 1, k); e[-k:] = np.linspace(1, 0, k)
    put(t, y * e * g)
def drum(t, key, vel, g, dur=0.3): put(t, F.note(0, key, int(np.clip(vel, 1, 127)), dur, bank=128) * g) if 0 <= t <= T_END else None
def timp(t, key, vel, dur, g): put(t, F.note(TIMP, key, vel, dur) * g) if 0 <= t <= T_END else None
def kick(t, g=1.0): drum(t, KICK, 110, 0.6 * g)
def snare(t, g=1.0): drum(t, SNARE, 100, 0.32 * g)
def hat(t, g=1.0): drum(t, HAT, 75, 0.1 * g, 0.08)
def hit(t, g=1.0, low=38, crash=True):
    timp(t, low, 125, 0.9, 0.8 * g); put(t, F.note(HIT, low + 12, 115, 0.5) * 0.3 * g) if t >= 0 else None
    for k in (low + 12, low + 19, low + 24): note(t, 'pulse', k + 12, 0.4, 0.08 * g, 0.25)
    note(t, 'tri', low, 0.9, 0.4 * g)
    if crash: drum(t, CRASH, 105, 0.3 * g, 1.4)
def roll(a, b, g=1.0, v0=50, v1=120):
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); drum(t, SNARE, v0 + (v1 - v0) * f, (0.12 + 0.3 * f) * g, 0.1); t += 0.07 - 0.03 * f
def env_ab(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
BPM = 132; beat = 60 / BPM
def groove(a, b, prog, g=1.0, drums=True, arp=True, duty=0.125, hats=True, bass8=False, snr=True):
    """triangle bass on the beat (eighths if bass8), pulse arpeggio in eighths, kick 1+3, snare 2+4, off-beat hats"""
    t = a; i = 0
    while t < b - 0.05:
        ch = prog[(i // 8) % len(prog)]; e = env_ab(t, a, b)
        if i % 2 == 0 or bass8: note(t, 'tri', ch[0] - 12 + (12 if bass8 and i % 2 else 0), beat * (0.45 if bass8 else 0.9), 0.34 * g * e)
        if arp: note(t, 'pulse', [ch[0], ch[1], ch[2], ch[1]][i % 4] + 12, beat / 2 * 0.8, 0.07 * g * e, duty)
        if drums:
            if i % 4 == 0: kick(t, 0.8 * g * e)
            if i % 4 == 2 and snr: snare(t, 0.7 * g * e)
            if hats and i % 2 == 1: hat(t, g * e)
        t += beat / 2; i += 1
def tune(a, notes, step, g, b=1e9, duty=0.25, hold=0.85):
    t = a
    for k in notes:
        if k and t < b - 0.08: note(t, 'pulse', k, step * hold, g, duty)
        t += step
    return t
def blips(t, keys, step, g=0.08, duty=0.25, echo=0):   # fast sparkle runs; echo = repeats at 3/16 beat, quieter
    for r in range(echo + 1):
        for j, k in enumerate(keys): note(t + j * step + r * beat * 0.75, 'pulse', k, step * 1.3, g * 0.45 ** r, duty)
def chord(t, keys, dur, g, duty=0.125, decay=1.0):
    for k in keys: note(t, 'pulse', k, dur, g, duty, decay)
D = [50, 54, 57]; G = [43, 47, 50]; A = [45, 49, 52]; Bm = [47, 50, 54]; Em = [52, 55, 59]; C = [48, 52, 55]
Fs = [42, 46, 49]; E_ = [40, 44, 47]; Am = [45, 48, 52]
MOT = [69, 74, 76, 78, 0, 81, 78, 76, 74, 76, 0, 0]       # EXPEDITION: A D E F# . A F# E D E
MOTm = [66, 71, 73, 74, 0, 78, 74, 73, 71, 73, 0, 0]      # the same in B minor
MOTg = [62, 67, 69, 71, 0, 74, 71, 69, 67, 69, 0, 0]      # in G (the 1893 shanty)
S_ = lambda i: B[i]['start'] - 0.05
E = lambda i: B[i]['words'][-1]['e']

# ---- HOOK: a rising icy arpeggio, frost sparkle on "freeze", the motif on "Arctic ice", a stab on "purpose", land on "year"
fr, ar, pu, li, yr = WT(0, 'freeze'), WT(0, 'arctic'), WT(0, 'purpose'), WT(0, 'live'), WT(0, 'year')
blips(0.03, [62, 66, 69, 74, 78, 81, 86], 0.07, 0.07, 0.125, echo=1)
note(0.03, 'tri', 38, fr - 0.03, 0.35, decay=0.4)
chord(0.1, [74, 78, 81], fr - 0.1, 0.035, 0.125, 0.3)
hit(fr, 0.8, 38); blips(fr + 0.05, [98, 93, 90, 86, 81, 78], 0.06, 0.07, 0.125, echo=2)
groove(fr + 0.1, pu - 0.02, [D, G], 0.8, hats=True, snr=False)
tune(ar, MOT[:4], beat / 2, 0.12, pu)
hit(pu, 1.0, 43); chord(pu, [67, 71, 74, 79], 0.4, 0.06, 0.25)
groove(pu + 0.3, yr - 0.02, [Bm, A], 0.85)
tune(li, [78, 76, 74, 76], beat / 2, 0.11, yr)
hit(yr, 1.1, 38); chord(yr, [62, 66, 69, 74, 78], S_(1) - yr + 0.3, 0.05, 0.25, 1.2)
# ---- DAY 1: the bouncy expedition groove with the motif; it powers down on "switches off the engines"
a1, sw, b1 = S_(1) + 0.05, WT(1, 'switches'), S_(2)
roll(a1 - 0.35, a1, 0.5)
groove(a1, sw, [D, G, Bm, A], 1.0)
tune(a1 + 0.05, MOT + MOT, beat / 2, 0.12, sw)
blips(WT(1, 'scientist'), [86, 90, 93], 0.06, 0.06)
sweep(sw + 0.05, 74, 50, 0.9, 0.09, 'pulse', 0.25, 0.6); sweep(sw + 0.05, 38, 26, 1.1, 0.4, 'tri', curve=0.7)
timp(WT(1, 'engines'), 38, 100, 0.6, 0.4)
note(WT(1, 'engines') + 0.3, 'tri', 38, b1 - WT(1, 'engines') + 0.2, 0.3, decay=0.5)
chord(WT(1, 'engines') + 0.3, [62, 69], b1 - WT(1, 'engines'), 0.03, 0.125, 0.5)
# ---- MONTH 1: the sun sets (a long falling arpeggio), cold wonder in B minor, aurora bells, "forty below", "eyelashes freeze"
a2, su, fb, ey, b2 = S_(2), WT(2, 'sun'), WT(2, 'forty'), WT(2, 'eyelashes'), S_(3)
blips(su, [93, 90, 86, 81, 78, 74, 69, 66, 62, 57], (WT(2, 'months') - su) / 10, 0.07, 0.25)
t = WT(2, 'months'); i = 0
while t < b2 - 0.1:   # slow half-time arp with echoing bell blips
    ch = [Bm, G, D, A][(i // 8) % 4]; e = env_ab(t, WT(2, 'months'), b2, 0.3)
    note(t, 'pulse', [ch[0], ch[2], ch[1] + 12, ch[2]][i % 4] + 12, beat * 0.9, 0.065 * e, 0.125, 3.0)
    if i % 8 == 0: note(t, 'tri', ch[0] - 12, beat * 4, 0.3 * e, decay=0.6)
    if i % 4 == 2: note(t, 'pulse', ch[1] + 36, 0.5, 0.035 * e, 0.125, 5.0); note(t + beat * 0.75, 'pulse', ch[1] + 36, 0.4, 0.016 * e, 0.125, 5.0)
    t += beat; i += 1
tune(WT(2, 'months') + 0.2, MOTm[:6], beat, 0.06, fb)
timp(fb, 35, 115, 0.7, 0.5); note(fb, 'tri', 35, 1.0, 0.4, decay=1.0); chord(fb, [59, 62, 66], 1.0, 0.04, 0.125, 1.0)
blips(ey, [83, 86, 90, 95, 98, 102, 107], 0.07, 0.06, 0.125, echo=2)
# ---- BEARS: a sneaky staccato E-minor tiptoe walk; stab on "sixty", flare-whistle sweep, the lead follows itself in echo
a3, sx, fl, fo, b3 = S_(3), WT(3, 'sixty'), WT(3, 'flare'), WT(3, 'follows'), S_(4)
t = a3; i = 0; walk = [40, 43, 45, 47, 45, 43, 40, 38]
while t < b3 - 0.1:
    e = env_ab(t, a3, b3)
    if i % 2 == 0: note(t, 'tri', walk[(i // 2) % 8], beat * 0.4, 0.4 * e)
    if i % 2 == 1: note(t, 'pulse', [Em, C][(i // 16) % 2][(i // 2) % 3] + 24, 0.08, 0.06 * e, 0.25)
    if i % 8 == 0: kick(t, 0.6 * e)
    if i % 8 == 4: drum(t, CLAP, 90, 0.18 * e, 0.2)
    t += beat / 2; i += 1
chord(sx, [64, 67, 71, 76], 0.25, 0.08, 0.25); timp(sx, 40, 110, 0.4, 0.4)
sweep(fl - 0.05, 72, 96, 0.55, 0.05, 'pulse', 0.125, 1.5); blips(WT(3, 'gun'), [88, 91], 0.07, 0.06)
for j, k in enumerate([76, 79, 83, 79]):
    note(fo + j * beat / 2, 'pulse', k, beat * 0.4, 0.09, 0.25); note(fo + j * beat / 2 + beat / 4, 'pulse', k, beat * 0.3, 0.04, 0.25)
# ---- CRACKS: a big hit on "cracks", a fast tense groove, rising stabs on "split opens", heave stabs on "drag", lift on "safety"
ck, op, dr, sa, b4 = WT(4, 'cracks'), WT(4, 'opens'), WT(4, 'drag'), WT(4, 'safety'), S_(5)
roll(WT(4, 'ice') - 0.25, ck - 0.02, 0.6, 50, 120)
hit(ck, 1.5, 28); sweep(ck, 64, 40, 0.5, 0.06, 'pulse', 0.5)
groove(ck + 0.35, sa - 0.03, [Em, C, D, Bm], 1.05, bass8=True, duty=0.25)
for j, k in enumerate([[64, 67, 71], [66, 69, 74], [67, 71, 76]]): chord(op + j * 0.22, k, 0.18, 0.06, 0.25, 2.0)
chord(dr, [59, 64, 67], 0.25, 0.07, 0.25); chord(WT(4, 'tents'), [62, 66, 69], 0.25, 0.07, 0.25); timp(dr, 40, 110, 0.3, 0.35); timp(WT(4, 'tents'), 42, 110, 0.3, 0.35)
hit(sa, 0.9, 38); chord(sa, [62, 66, 69, 74], b4 - sa + 0.2, 0.05, 0.25, 1.2)
# ---- MYSTERY: near-silence, a two-note question, a riser into "You see"
a5, ys = S_(5), WT(6, 'see')
note(a5 + 0.2, 'tri', 47, ys - a5 - 0.2, 0.2, decay=0.4)
note(WT(5, 'trap'), 'pulse', 71, 0.5, 0.06, 0.125, 2.0); note(WT(5, 'go'), 'pulse', 76, 0.8, 0.07, 0.125, 1.5); note(WT(5, 'go') + 0.3, 'pulse', 78, 0.5, 0.04, 0.125, 2.0)
blips(ys - 0.75, [62, 66, 69, 74, 78, 81, 86, 90, 93], 0.075, 0.05, 0.125)
# ---- YOU SEE: a steady mechanical conveyor groove; clockwork blips on "conveyor belt"
a6, wi, cv, b6 = WT(6, 'you'), WT(6, 'wind'), WT(6, 'conveyor'), S_(7)
hit(ys, 0.7, 38, crash=False)
groove(a6 + 0.1, b6, [D, A, Bm, G], 0.9, bass8=True)
tune(WT(6, 'arctic'), MOT, beat / 2, 0.1, wi - 0.05)
sweep(wi, 62, 74, 0.5, 0.05, 'pulse', 0.25); sweep(WT(6, 'currents'), 50, 57, 0.6, 0.12, 'tri')
for j in range(8): note(cv + j * beat / 4, 'pulse', [86, 81, 86, 81, 88, 81, 86, 81][j], beat / 6, 0.05, 0.125)
# ---- ANALOGY: a bubbly G-major arp, a boing on "duck", a ripple on "river", a little fanfare on "Your ship is the duck"
a7, dk, rv, ysd, dk2, b7 = S_(7), WT(7, 'duck'), WT(7, 'river'), WT(7, 'your'), WT(7, 'duck', 2), S_(8)
groove(a7 + 0.05, ysd - 0.03, [G, C, G, D], 0.85, snr=False, duty=0.25)
sweep(dk, 72, 84, 0.18, 0.06, 'pulse', 0.25); sweep(dk + 0.18, 84, 79, 0.12, 0.05, 'pulse', 0.25)
blips(rv, [79, 83, 86, 91, 86, 83, 86, 91], 0.06, 0.05, 0.125)
tune(ysd, [67, 71, 74, 79], 0.14, 0.11, dk2); chord(dk2, [67, 71, 74, 79], 0.5, 0.07, 0.25, 2.0); kick(dk2, 0.7); drum(dk2, CRASH, 90, 0.18, 1.0)
note(dk2 + 0.05, 'tri', 43, b7 - dk2, 0.3, decay=1.0)
# ---- DAY 389: a triumphant march build, a timpani roll into a hit on "kilometres"
a8, km, b8 = S_(8), WT(8, 'kilometres'), S_(9)
groove(a8, km - 0.03, [D, G, A, D], 1.05)
tune(a8 + 0.05, MOT, beat / 2, 0.13, km)
roll(WT(8, 'three') - 0.15, km - 0.02, 0.7, 50, 125)
hit(km, 1.3, 38); chord(km, [62, 66, 69, 74, 78, 81], b8 - km + 0.2, 0.05, 0.25, 0.8); blips(km + 0.1, [86, 90, 93, 98], 0.06, 0.06, echo=1)
# ---- 1893: the motif in G as an old-time 3/4 shanty-waltz; round bounce on "round hull"; rising pop on "squeezed it up"
a9, rh, sq, up, b9 = S_(9) + 0.05, WT(9, 'round'), WT(9, 'squeezed'), WT(9, 'up'), S_(10)
bt3 = 60 / 150; t = a9; i = 0
while t < sq - 0.05:
    ch = [G, C, D, G][(i // 6) % 4]; e = env_ab(t, a9, sq)
    if i % 3 == 0: note(t, 'tri', ch[0] - 12, bt3 * 0.9, 0.38 * e); timp(t, ch[0] - 12, 85, 0.2, 0.18 * e)
    else: chord(t, [k + 12 for k in ch], bt3 * 0.4, 0.035 * e, 0.25, 3.0)
    t += bt3; i += 1
tune(WT(9, 'eighteen'), MOTg, bt3 / 2 * 1.5, 0.11, sq)
blips(rh, [67, 71, 74, 79, 74, 71], 0.07, 0.06, 0.5)
roll(sq - 0.05, up - 0.02, 0.45, 40, 110)
sweep(sq, 55, 79, up - sq + 0.1, 0.06, 'pulse', 0.25, 1.4); sweep(sq, 31, 43, up - sq + 0.1, 0.3, 'tri', curve=1.4)
hit(up, 1.0, 43); chord(up, [67, 71, 74, 79], b9 - up + 0.2, 0.05, 0.25, 1.2); blips(up + 0.05, [91, 95, 98], 0.06, 0.06, echo=1)
# ---- PAYOFF + CTA: drums out on "The most high tech", a build, a hit on "wooden ship", the full motif grand to the end
a10, wd, nx = S_(10), WT(10, 'wooden'), WT(11, 'next')
chord(a10 + 0.05, [62, 66, 69], WT(10, 'following') - a10, 0.035, 0.125, 0.4); note(a10 + 0.05, 'tri', 38, WT(10, 'following') - a10, 0.3, decay=0.4)
blips(WT(10, 'high'), [74, 78, 81, 86], 0.08, 0.05, echo=1)
t = WT(10, 'expedition');
while t < WT(10, 'following') - 0.05: note(t, 'tri', 45, beat * 0.4, 0.35); timp(t, 45, 95, 0.2, 0.25); t += beat / 2
roll(WT(10, 'following'), wd - 0.02, 0.7, 50, 125)
hit(wd, 1.4, 38); chord(wd, [62, 66, 69, 74, 78], 0.6, 0.06, 0.25)
groove(wd + 0.25, nx - 0.03, [D, G, A, D, Bm, G, A, D], 1.1, bass8=True)
tune(wd + 0.25, MOT + MOT, beat / 2, 0.14, nx)
chord(wd + 0.25, [74, 78, 81], nx - wd, 0.025, 0.125, 0.3)
hit(nx, 1.3, 38); chord(nx, [62, 66, 69, 74, 78, 81], D_ - nx + 0.4, 0.06, 0.25, 1.5); blips(nx + 0.02, [86, 90, 93, 98, 102], 0.05, 0.06)

mix = reverb(out, SR, 1.2, 0.14)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
