"""Original epic score for "The sport that keeps kicking people in the head" (GeneralUser GS samples via pipeline/sf2.py).
Music arm: epic. Every cue is keyed to the narration's word times (WT), so it follows the Chatterbox voice.
HOOK: glamorous synchro show music in D major (harp glissando, celesta sparkle, strings, a tight show beat), a brass
fanfare on "Olympic", a tom hit on "kicking" and a hit on "head" that flips the chord to D minor (the paradox).
DAY 1: a sparkly show groove (claps, tambourine, string stabs, harp arps), glock blips on "nose clip", a sparkle
glissando on "sparkly", a comic sliding pizzicato on "gelatin".
WEEK 1: the epic training montage in D minor (spiccato string ostinato, timpani, kick on every beat); a flipping harp
run on "upside down", then everything but a held tremolo drops out on "holding your breath".
UNDERWATER: a muffled (low-passed) pizzicato and tom pulse; a dark suspended pad on "nobody can see a thing".
WEEK 6 LIFT: a snare roll into a full epic groove (brass melody, choir); a huge hit on "launch", strings rocketing up to
"air", a falling run on "comes down feet first".
HEEL STRIKE: a hit on "cracks" and the music drops out to a ringing tinnitus tone and a high celesta ring; a woozy,
detuned, low-passed chord while "the pool goes blurry".
KEEP SMILING: a timid pizzicato for "the judges", then a brave, triumphant D-major swell; the music literally stops on "stops".
DOCTOR: a soft pad, a glock glint for the penlight, a sombre low-brass sting on "Concussion".
MYSTERY: a curious pizzicato and marimba question figure, a harp flourish on "graceful", a riser into "You see".
EXPLANATION: a driving D-minor groove; two tight staccato notes on "inches", a rocketing run on "throw" and a hit on "water";
muffled again under the surface, two brass clonks on "no helmets".
ANALOGY: a comic stomp (tuba oompah, tiptoeing bassoon), then STOMP STOMP CLAP with timpani on "hammers".
PAYOFF: a march build with a stab on each of "every single athlete", a minor hit on "concussion", then the ironic glam
finale in D major (choir, brass, harp, celesta) under "they all keep smiling" and the CTA, a final hit on "next"
ringing out over the 0.3 s tail.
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
SBASS, FBASS, SAW, SBRASS, STR, TREM, PIZZ, CELLO, TIMP, HIT, PAD, CHOIR = 38, 33, 81, 62, 48, 44, 45, 42, 47, 55, 89, 52
BRASS, TPT, HORN, TBN, TUBA, BASSOON, MARIMBA, GLOCK, CELESTA, FLUTE, HARP, VIBES = 61, 56, 60, 57, 58, 70, 12, 9, 8, 73, 46, 11
# GM percussion (bank 128)
KICK, SNARE, CLAP, HAT, OHAT, CRASH, TOML, TOMH, TAMB, RIDE, WHISTLE_S = 36, 38, 39, 42, 46, 49, 45, 50, 54, 51, 71
def note(prog, key, vel, dur, bank=0): return F.note(prog, int(key), int(np.clip(vel, 1, 127)), dur, bank=bank)
def put(t, a, g=1.0):
    if t < 0 or t > T_END: return
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s] * g
def n(t, prog, key, vel, dur, g=1.0, bank=0): put(t, note(prog, key, vel, dur, bank), g)
def d(t, key, vel=100, g=1.0, dur=0.3): n(t, 0, key, vel, dur, g, bank=128)
def env(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
def hit(t, g=1.0, low=38, crash=True):
    n(t, TIMP, low, 125, 0.9, 0.9 * g); n(t, HIT, low + 12, 115, 0.6, 0.4 * g)
    if crash: d(t, CRASH, 110, 0.35 * g, 1.5)
def chord(t, prog, keys, vel, dur, g):
    for k in keys: n(t, prog, k, vel, dur, g)
def run(a, keys, step, prog, g=1.0, vel=100, b=1e9):
    for j, k in enumerate(keys):
        if a + j * step < b - 0.03: n(a + j * step, prog, k, vel, step * 1.5, g)
def tune(a, notes, step, prog, g=1.0, b=1e9, vel=105, hold=1.4):
    for i, k in enumerate(notes):
        if k and a + i * step < b - 0.05: n(a + i * step, prog, k, vel, step * hold, g)
def gliss(a, b, lo, hi, prog=HARP, g=0.2, scale=(0, 2, 4, 7, 9), down=False):   # a harp-style glissando over a scale
    ks = [lo + 12 * o + s for o in range(6) for s in scale if lo + 12 * o + s <= hi]
    if down: ks = ks[::-1]
    st = (b - a) / max(1, len(ks))
    for j, k in enumerate(ks): n(a + j * st, prog, k, 95, 0.5, g)
def roll(a, b, g=1.0, key=SNARE, v0=50, v1=120):
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); d(t, key, v0 + (v1 - v0) * f, (0.15 + 0.35 * f) * g, 0.1); t += 0.07 - 0.03 * f
def band(x, lo=0, hi=SR / 2):   # FFT band limit with soft edges
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    w = np.clip((f - lo * 0.7) / max(1, lo * 0.3), 0, 1) if lo else np.ones_like(f)
    w *= np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1); return np.fft.irfft(X * w, len(x))
def muffle(a, b, hi=700, xf=0.15):   # "underwater": low-pass the music already written between a and b, crossfaded in and out
    s, e, k = int(a * SR), int(b * SR), int(xf * SR)
    seg = out[s:e].copy(); lp = band(seg, 0, hi) * 1.5; w = np.ones(len(seg))
    w[:k] = np.linspace(0, 1, min(k, len(seg)))[:len(w[:k])]; w[-k:] = np.minimum(w[-k:], np.linspace(1, 0, k))
    out[s:e] = seg * (1 - w) + lp * w
def woozy(x, depth=0.35, rate=0.9):   # detune with a slow seasick pitch wobble (variable-rate resampling, tonal only)
    t = np.arange(len(x)) / SR; r = 2 ** (depth / 12 * np.sin(2 * np.pi * rate * t))
    pos = np.cumsum(r); pos = pos[pos < len(x) - 1]; return np.interp(pos, np.arange(len(x)), x)
# keys: D major glam / D minor epic
D = [50, 54, 57]; G = [43, 47, 50]; A = [45, 49, 52]; Bm = [47, 50, 54]; Em = [52, 55, 59]
Dm = [50, 53, 57]; Bb = [46, 50, 53]; C = [48, 52, 55]; Gm = [43, 46, 50]; F_ = [41, 45, 48]
BPM = 120; beat = 60 / BPM
def show(a, b, prog, g=1.0, full=True):
    """glam synchro show groove: kick on 1 and 3, claps on 2 and 4, tambourine eighths, bass, string stabs, harp arps"""
    t = a; i = 0
    while t < b - 0.04:
        ch = prog[(i // 8) % len(prog)]; e = env(t, a, b, 0.08); on = i % 2 == 0; bt = i // 2
        if on and bt % 2 == 0: d(t, KICK, 108, 0.6 * g * e)
        if on and bt % 2 == 1: d(t, CLAP, 100, 0.4 * g * e)
        d(t, TAMB, 90 if not on else 70, 0.16 * g * e, 0.12)
        n(t, FBASS, ch[0] - 12 + (7 if i % 4 == 3 else 0), 105 if on else 85, beat / 2 * 0.85, 0.5 * g * e)
        if full and i % 8 in (0, 3, 6): chord(t, STR, [k + 12 for k in ch], 105, beat * 0.3, 0.13 * g * e)
        n(t, HARP, ch[[0, 1, 2, 1][i % 4]] + 24, 90, beat, 0.14 * g * e)
        t += beat / 2; i += 1
def epic(a, b, prog, g=1.0, kick=True, brass=False):
    """epic drive: spiccato string ostinato in eighths, cello and timpani on the bar, kick every beat, snare on 2 and 4"""
    t = a; i = 0
    while t < b - 0.04:
        ch = prog[(i // 8) % len(prog)]; e = env(t, a, b, 0.08); on = i % 2 == 0; bt = i // 2
        n(t, STR, ch[[0, 2, 1, 2][i % 4]] + 12, 105 if i % 4 == 0 else 85, beat / 2 * 0.6, 0.3 * g * e)
        n(t, SBASS, ch[0] - 12, 100 if on else 80, beat / 2 * 0.8, 0.35 * g * e)
        if i % 8 == 0: n(t, CELLO, ch[0] - 12, 110, beat * 3.6, 0.4 * g * e); n(t, TIMP, ch[0] - 12, 112, 0.5, 0.45 * g * e)
        if kick and on: d(t, KICK, 112, 0.65 * g * e)
        if kick and on and bt % 2 == 1: d(t, SNARE, 100, 0.35 * g * e)
        if kick and not on: d(t, HAT, 80, 0.14 * g * e, 0.1)
        if brass and i % 8 == 0: chord(t, BRASS, [k + 12 for k in ch], 105, beat * 3.5, 0.13 * g * e)
        t += beat / 2; i += 1
def pad(a, b, prog, g=1.0, bar=beat * 4, inst=STR, up=12):
    t = a; i = 0
    while t < b - 0.1:
        ch = prog[i % len(prog)]; dd = min(bar, b - t) + 0.25; chord(t, inst, [k + up for k in ch], 85, dd, 0.16 * g); t += bar; i += 1
S_ = lambda i: B[i]['start'] - 0.05
E_ = lambda i: B[i]['words'][-1]['e']

# ---- HOOK: glam show intro, fanfare on "Olympic", tom on "kicking", the paradox hit on "head" flips D major to D minor
hd = WT(0, 'head')
gliss(0.02, 0.6, 50, 86, HARP, 0.22); run(0.3, [86, 90, 93, 98], 0.07, CELESTA, 0.2)
pad(0.05, hd, [D, G], 1.0, 2.0, STR, 12)
show(WT(0, 'guess') - 0.05, hd - 0.03, [D, G, A, D], 0.85, full=False)
chord(WT(0, 'olympic'), TPT, [62, 66, 69, 74], 112, 0.45, 0.16); d(WT(0, 'olympic'), CRASH, 85, 0.15, 1.0)
k0 = WT(0, 'kicking'); n(k0, TIMP, 45, 120, 0.4, 0.5); d(k0, TOMH, 115, 0.45); d(k0 + 0.12, TOML, 115, 0.45)
roll(WT(0, 'people'), hd - 0.02, 0.7)
hit(hd, 1.2, 38); chord(hd, BRASS, [50, 53, 57, 62], 118, 0.7, 0.28); chord(hd, TREM, [62, 65, 69], 105, 1.0, 0.12)
# ---- DAY 1: the sparkly show groove; glock blips on "nose clip", a glissando on "sparkly", a sliding pizzicato on "gelatin"
a1, b1 = hd + 0.4, S_(2)
show(a1, b1, [D, Bm, G, A], 1.0)
n(WT(1, 'nose'), GLOCK, 86, 110, 0.3, 0.25); n(WT(1, 'clip'), GLOCK, 93, 110, 0.4, 0.25)
s1 = WT(1, 'sparkly'); gliss(s1, s1 + 0.45, 74, 98, CELESTA, 0.2); run(s1 + 0.45, [98, 102, 105], 0.06, GLOCK, 0.16)
ge = WT(1, 'gelatin'); run(ge, [62, 61, 59, 57, 54], 0.075, PIZZ, 0.45); n(ge + 0.42, BASSOON, 45, 100, 0.35, 0.3)
j1 = WT(1, 'join'); d(j1 - 0.1, WHISTLE_S, 118, 0.5, 0.15); d(j1 + 0.12, 72, 118, 0.5, 0.45)   # the coach's whistle
chord(WT(1, 'glued'), BRASS, [62, 66, 69], 100, 0.3, 0.12)
# ---- WEEK 1: the epic training montage in D minor; a flipping harp run on "upside down"; a held breath
a2, br = S_(2), WT(2, 'holding')
hit(a2 + 0.02, 0.7, 38, crash=True)
epic(a2, br, [Dm, Bb, C, A], 1.0, brass=True)
chord(WT(2, 'eight'), SBRASS, [62, 65, 69], 115, 0.25, 0.2); chord(WT(2, 'hours'), SBRASS, [62, 65, 69], 115, 0.25, 0.2)
up = WT(2, 'upside'); gliss(up, up + 0.5, 62, 93, HARP, 0.22, (0, 2, 3, 5, 7, 9, 10)); gliss(up + 0.5, up + 0.9, 62, 93, HARP, 0.18, (0, 2, 3, 5, 7, 9, 10), down=True)
n(br, TREM, 81, 95, S_(3) - br + 0.3, 0.13); n(br, TREM, 74, 95, S_(3) - br + 0.3, 0.1); n(br, CELLO, 38, 90, S_(3) - br + 0.3, 0.3)
# ---- UNDERWATER: a muffled pizzicato and tom pulse; toms on "twist" and "kick"; a dark suspended pad for "nobody can see"
a3, nb, b3 = S_(3), WT(3, 'nobody'), S_(4)
t = a3; i = 0
while t < nb - 0.05:
    ch = [Dm, Gm][(i // 8) % 2]; e = env(t, a3, nb)
    n(t, PIZZ, ch[[0, 2, 1, 2][i % 4]], 105, 0.25, 0.5 * e); n(t, SBASS, ch[0] - 12, 95, 0.2, 0.35 * e)
    if i % 4 == 0: d(t, TOML, 100, 0.4 * e)
    t += beat / 2; i += 1
for w in ('twist', 'kick'): d(WT(3, w), TOMH, 115, 0.32); d(WT(3, w) + 0.13, TOML, 115, 0.3); n(WT(3, w), TIMP, 38, 110, 0.4, 0.25)
pad(a3, nb + 0.2, [Dm, Gm], 0.9, beat * 4, PAD, 12)
chord(nb, PAD, [50, 55, 57, 62], 90, b3 - nb + 0.3, 0.16); n(nb, CELLO, 38, 95, b3 - nb, 0.3); n(nb, TREM, 75, 80, b3 - nb, 0.06)
muffle(a3 - 0.1, b3 + 0.05, 650)
# ---- WEEK 6, THE LIFT: snare roll into a full epic groove, a huge hit on "launch", strings rocket up to "air", fall on "feet first"
a4, lf, la, ai, cd, b4 = S_(4), WT(4, 'lift'), WT(4, 'launch'), WT(4, 'air'), WT(4, 'comes'), S_(5)
roll(WT(4, 'big') - 0.6, lf - 0.02, 0.9, SNARE, 60, 125)
t = a4
while t < lf - 0.1: n(t, TIMP, 38, 90 + 30 * (t - a4) / (lf - a4), 0.2, 0.35); t += beat / 2
hit(lf, 1.1, 38); chord(lf, BRASS, [50, 57, 62, 65], 118, 0.8, 0.26)
epic(lf + 0.05, la - 0.02, [Dm, Bb], 1.0, brass=True)
tune(lf + 0.1, [62, 0, 65, 69, 0, 74, 72, 69], beat / 2, HORN, 0.3, la)
hit(la, 1.3, 38); chord(la, SBRASS, [50, 57, 62, 65, 69], 122, 0.6, 0.28)
run(la + 0.05, [62, 65, 69, 74, 77, 81, 86], (ai - la) / 7, STR, 0.3, 110)
chord(ai, CHOIR, [62, 65, 69, 74], 110, cd - ai + 0.2, 0.25); chord(ai, STR, [74, 77, 81, 86], 110, cd - ai + 0.2, 0.14); d(ai, CRASH, 100, 0.28, 1.5)
epic(ai, cd, [Bb, C], 0.7, kick=False)
run(cd, [86, 84, 81, 77, 74, 72, 69, 65, 62, 57], (b4 - cd - 0.1) / 10, STR, 0.28, 110)
roll(cd, b4 - 0.05, 0.6, SNARE, 50, 115)
# ---- HEEL STRIKE: a hit on "cracks", the music drops out to a ringing tone; a woozy detuned chord on "the pool goes blurry"
ck, rg, bl, b5 = WT(5, 'cracks'), WT(5, 'ring'), WT(5, 'pool'), S_(6)
hit(ck, 1.5, 38); chord(ck, BRASS, [38, 50, 53, 56], 125, 0.5, 0.3); chord(ck, SBRASS, [62, 65, 68], 120, 0.3, 0.2)
tt = np.arange(int((bl - ck + 1.2) * SR)) / SR   # tinnitus: a pure high tone that swells then thins out (tonal, no noise)
ring = np.sin(2 * np.pi * 2350 * tt) * np.clip(tt / 0.04, 0, 1) * np.exp(-tt * 0.9) * 0.05
put(ck + 0.08, ring); n(ck + 0.1, CELESTA, 98, 100, 1.6, 0.16); n(rg, CELESTA, 98, 95, 1.2, 0.13); n(rg, GLOCK, 103, 90, 1.0, 0.1)
def stack(xs): L = max(len(x) for x in xs); return sum(np.pad(x, (0, L - len(x))) for x in xs)
wz = stack([note(PAD, k, 95, b5 - bl + 0.6) for k in (50, 53, 56, 62)] + [note(STR, k, 90, b5 - bl + 0.6) for k in (62, 65, 68)])
put(bl - 0.1, band(woozy(wz, 0.55, 0.8), 0, 1800), 0.3)
put(bl - 0.1, band(woozy(note(CELLO, 38, 100, b5 - bl + 0.6), 0.4, 0.6), 0, 1200), 0.4)
# ---- KEEP SMILING: a timid pizzicato for the judges, a brave triumphant D-major swell, the music stops on "stops"
a6, ks, st = S_(6), WT(6, 'keep'), WT(6, 'stops')
tune(a6 + 0.1, [57, 0, 62, 0, 66, 0, 64, 62], beat / 2, PIZZ, 0.45, ks)
n(WT(6, 'judges'), TIMP, 45, 100, 0.3, 0.35); n(WT(6, 'watching'), TIMP, 45, 100, 0.3, 0.35)
gliss(ks - 0.35, ks, 50, 86, HARP, 0.2)
show(ks, st - 0.02, [D, G, A], 1.05)
pad(ks, st, [D, G, A], 1.4, beat * 2, STR, 12); pad(ks, st, [D, G, A], 1.0, beat * 2, CHOIR, 12)
tune(ks, [74, 0, 78, 81, 0, 78, 81, 86], beat / 2, TPT, 0.22, st)
n(WT(6, 'smiling'), CELESTA, 98, 110, 0.4, 0.18); n(WT(6, 'smiling') + 0.08, CELESTA, 102, 110, 0.4, 0.16)
chord(st, BRASS, [50, 57, 62, 66], 122, 0.25, 0.3); chord(st, STR, [62, 66, 69, 74], 122, 0.2, 0.2); n(st, TIMP, 38, 125, 0.3, 0.6)
# ---- DOCTOR: a soft pad, a glock glint for the penlight, a sombre low-brass sting on "Concussion"
a7, cc, b7 = S_(7) + 0.1, WT(7, 'concussion'), S_(8)
pad(a7, cc, [Bm, G], 0.8, 1.6, STR, 12)
n(WT(7, 'checks'), GLOCK, 93, 90, 0.5, 0.16); n(WT(7, 'eyes'), VIBES, 86, 95, 0.9, 0.22)
roll(cc - 0.5, cc - 0.02, 0.5, TIMP, 60, 110)
chord(cc, TBN, [38, 45, 50, 53], 115, 1.6, 0.25); chord(cc, CELLO, [26, 38], 115, 1.6, 0.4); n(cc, TIMP, 38, 120, 1.0, 0.6)
chord(cc + 0.05, CHOIR, [62, 65, 69], 90, b7 - cc + 0.4, 0.12)
# ---- MYSTERY: a curious pizzicato walk and marimba question figure; a harp flourish on "graceful"; a riser into "You see"
a8, ys = S_(8), WT(9, 'see')
chord(a8, PAD, [50, 55, 57, 64], 85, ys - a8, 0.14)
t = a8; i = 0
while t < ys - 0.1:
    n(t, PIZZ, [38, 45, 41, 44, 38, 45, 46, 44][i % 8], 100, 0.25, 0.5 * env(t, a8, ys)); t += beat / 2; i += 1
tune(WT(8, 'how'), [74, 0, 77, 0, 76, 73], 0.15, MARIMBA, 0.3)
gr = WT(8, 'graceful'); gliss(gr, gr + 0.4, 62, 93, HARP, 0.2)
n(WT(8, 'hard'), TIMP, 38, 120, 0.4, 0.55); d(WT(8, 'hard'), TOML, 110, 0.4)
roll(WT(8, 'hard') + 0.3, ys - 0.02, 0.6, SNARE, 40, 110)
run(WT(8, 'hard') + 0.3, [62, 64, 65, 67, 69, 70, 72, 73], (ys - WT(8, 'hard') - 0.35) / 8, STR, 0.2)
# ---- EXPLANATION: a driving D-minor groove; tight staccato pair on "inches"; a rocketing run on "throw" and a hit on "water"
a9, b9 = ys, S_(10)
hit(ys, 0.7, 38)
epic(ys, b9 - 0.05, [Dm, Bb, F_, C], 0.95, brass=True)
ic = WT(9, 'inches'); n(ic, MARIMBA, 86, 120, 0.15, 0.35); n(ic + 0.09, MARIMBA, 87, 120, 0.15, 0.35)
chord(WT(9, 'strong'), SBRASS, [62, 65, 69], 118, 0.35, 0.22)
th, wa = WT(9, 'throw'), WT(9, 'water')
run(th, [62, 65, 69, 74, 77, 81, 86, 89], (wa - th) / 8, TPT, 0.18); roll(th, wa - 0.02, 0.6)
hit(wa, 1.0, 38); chord(wa, BRASS, [50, 57, 62, 65], 118, 0.5, 0.25)
# ---- UNDER THE SURFACE: muffled pulse, a suspended pad on "can't see", two brass clonks on "no helmets"
a10, b10, nh = S_(10), S_(11), WT(10, 'helmets')
t = a10; i = 0
while t < b10 - 0.05:
    e = env(t, a10, b10); n(t, SBASS, 38, 95, 0.2, 0.4 * e); n(t, PIZZ, [50, 57, 53, 57][i % 4], 100, 0.25, 0.4 * e)
    if i % 4 == 0: d(t, KICK, 105, 0.5 * e)
    t += beat / 2; i += 1
chord(a10, PAD, [50, 55, 57, 62], 90, b10 - a10 + 0.2, 0.15)
muffle(a10 - 0.05, WT(10, 'no') - 0.05, 700)
chord(WT(10, 'no'), TBN, [41, 50, 53], 118, 0.3, 0.25); n(WT(10, 'no'), TIMP, 41, 115, 0.3, 0.5)
chord(nh, TBN, [40, 49, 52], 118, 0.5, 0.25); n(nh, TIMP, 38, 120, 0.5, 0.5)
# ---- ANALOGY: a comic stomp, tuba oompah and a tiptoeing bassoon; STOMP STOMP CLAP with timpani on "hammers"
a11, hm, b11 = S_(11), WT(11, 'hammers'), S_(12)
t = a11; i = 0
while t < hm - 0.05:
    ch = [Dm, A][(i // 4) % 2]; e = env(t, a11, hm, 0.05)
    if i % 2 == 0: n(t, TUBA, ch[0] - 12, 115, beat * 0.45, 0.75 * e); d(t, KICK, 112, 0.7 * e)
    else: chord(t, PIZZ, [k + 12 for k in ch], 105, 0.15, 0.4 * e); d(t, CLAP, 95, 0.35 * e)
    t += beat; i += 1
tune(a11 + beat / 2, [62, 64, 65, 0, 69, 0, 68, 0, 69, 0, 65, 0, 62], beat / 2, BASSOON, 0.5, hm)
tune(WT(11, 'dark'), [74, 0, 73], 0.12, CELESTA, 0.16)
t = hm; j = 0
while t < b11 - 0.15:   # STOMP STOMP CLAP
    for k, (ky, g) in enumerate(((KICK, 0.9), (KICK, 0.9), (CLAP, 0.6))):
        if t + k * beat < b11 - 0.1:
            d(t + k * beat, ky, 127, g); n(t + k * beat, TIMP, 38 if k < 2 else 45, 125, 0.3, 0.55 if k < 2 else 0.3)
            if k < 2: n(t + k * beat, TUBA, 26, 120, 0.3, 0.5)
    t += beat * 4; j += 1
hit(hm, 1.0, 38, crash=False); chord(hm, BRASS, [50, 53, 57], 120, 0.3, 0.25)
# ---- PAYOFF: a march build, a stab on each of "every single athlete", a minor hit on "concussion"; the glam finale on "smiling"
a12, cn, an, sm, nx = S_(12), WT(12, 'concussion'), WT(12, 'and'), WT(12, 'smiling'), WT(13, 'next')
t = a12; i = 0
while t < cn - 0.05:
    e = env(t, a12, cn); d(t, SNARE, 90 if i % 2 else 110, 0.3 * e)
    if i % 4 == 0: n(t, TIMP, 38, 110, 0.3, 0.4 * e); d(t, KICK, 110, 0.5 * e)
    t += beat / 2; i += 1
pad(a12, cn, [Dm, Bb, Gm], 1.0, beat * 2, BRASS, 0)
for w in ('every', 'single', 'athlete'): chord(WT(12, w), SBRASS, [50, 57, 62], 120, 0.25, 0.22); n(WT(12, w), TIMP, 38, 120, 0.3, 0.45)
roll(WT(12, 'get'), cn - 0.02, 0.7)
hit(cn, 1.2, 38); chord(cn, BRASS, [38, 50, 53, 57], 122, 0.6, 0.28); chord(cn, CHOIR, [62, 65, 69], 105, an - cn, 0.18)
gliss(an - 0.4, an + 0.05, 50, 93, HARP, 0.22)
hit(sm, 1.2, 38); chord(sm, CHOIR, [62, 66, 69, 74], 110, 1.4, 0.24); chord(sm, BRASS, [50, 57, 62, 66], 122, 0.8, 0.28)
run(sm, [86, 90, 93, 98, 102], 0.06, CELESTA, 0.2)
fa = sm + 0.15
show(fa, nx - 0.03, [D, G, Bm, A], 1.15)
epic(fa, nx - 0.03, [D, G, Bm, A], 0.55, kick=False, brass=True)
pad(fa, nx, [D, G, Bm, A], 1.0, beat * 4, CHOIR, 12)
tune(fa + 0.1, [74, 0, 78, 81, 0, 78, 81, 86, 0, 85, 83, 0, 81, 78, 0, 81, 83, 85], beat / 2, TPT, 0.2, nx)
roll(WT(13, 'want') - 0.1, nx - 0.02, 0.8, SNARE, 60, 127)
gliss(WT(13, 'know'), nx - 0.02, 62, 98, HARP, 0.22)
hit(nx, 1.5, 38); chord(nx, SBRASS, [50, 62, 66, 69, 74], 125, 0.9, 0.3); chord(nx, CHOIR, [62, 66, 69, 74, 78], 110, 0.9, 0.22)
chord(nx, STR, [62, 69, 74, 78, 81], 110, 0.9, 0.2); n(nx, CELLO, 38, 115, 0.9, 0.45); run(nx, [86, 90, 93, 98], 0.05, CELESTA, 0.2)

mix = reverb(out, SR, 1.4, 0.16)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
