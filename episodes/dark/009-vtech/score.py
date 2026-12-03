"""Score for the TalkTalk hack (GeneralUser GS soundfont): a dark cyber-thriller with a synth-bass pulse.
Hook: a low drone and ticking pulse, a hit on "robbed", a riser into the rewind. London 2015: a calm, sparse piano
over a warm pad that tightens on the flood. The injection: a 16th-note synth-bass pulse with celesta pings on the
commands. Tiscali and the old holes: the pulse drops out, low strings and lonely piano, hits on each "Nobody".
The theft: the pulse comes back faster, four-on-the-floor kick, strings climbing to the ransom. The ransom: a hit on
"Pay", taiko under the threat. The police: a low drone and a heartbeat-slow pulse. The arrest: taiko build into a big
hit on "arrest". The kids: the pulse again, lighter. The fallout: low brass, a hit on "record fine". The court:
held strings, timpani on "jailed", a small celesta on "pounds". The lesson: the pulse thins out, a riser and a sting
on the last word ("didn't"), then the chord rings out.
Every cue is tied to a beat start or a word (WT), never fixed seconds, so the final Chatterbox voice re-times it.
Times are VOICE seconds (timeline.json); mix.py inserts the 1 s rewind after the hook.
Usage: python3 score.py EP_DIR  -> EP_DIR/music.wav"""
import sys, os, re, json, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000; EP = sys.argv[1]
tl = json.load(open(f'{EP}/timeline.json')); T = tl['duration'] + 0.8
B = [b['start'] for b in tl['beats']] + [T]; words = [(i, w) for i, b in enumerate(tl['beats']) for w in b['words']]
def _k(s): return re.sub(r"[^a-z0-9]", '', s.lower())
def WT(bi, word, n=1):
    c = 0
    for i, w in words:
        if i == bi and _k(w['w']) == _k(word):
            c += 1
            if c == n: return w['s']
    raise KeyError(f'beat {bi}: {word}')
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR); out = np.zeros(int((T + 4) * SR))
STR, SLOW, PIZZ, TREM, TIMP, CELESTA, VIBES, HIT, BRASS, HORN, TBN, CELLO, PIANO, CBASS, TAIKO = \
    48, 49, 45, 44, 47, 8, 11, 55, 61, 60, 57, 42, 0, 43, 116
SBASS, SBASS2, WARM, CHOIR, SWEEP, ATMOS = 38, 39, 89, 91, 95, 99
KICK, SNARE, SIDE, CLAP, HAT, OHAT, CRASH, TOM = 36, 38, 37, 39, 42, 46, 49, 41
def n(t, prog, key, vel, dur, gain=1.0, bank=0):
    if t < 0 or t > T: return
    a = F.note(prog, key, int(min(127, max(1, vel))), dur, bank=bank) * gain; s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[:e - s]
def d(t, key, vel, g=0.3): n(t, 0, key, vel, 0.6, g, bank=128)
def chord(t, prog, keys, vel, dur, gain=1.0):
    for k in keys: n(t, prog, k, vel, dur, gain)
def hit(t, root=38, g=1.0):  # orchestral stab: brass + timpani + low strings + a deep tom
    chord(t, BRASS, [root + 12, root + 15, root + 19], 118, 0.7, 0.45 * g); n(t, TIMP, root, 125, 1.2, 0.9 * g)
    n(t, CBASS, root, 115, 1.0, 0.6 * g); n(t, HIT, root + 12, 110, 0.6, 0.28 * g); d(t, TOM, 120, 0.35 * g)
def riser(t0, t1, root=50, g=0.4):
    for k, key in enumerate([root, root + 3, root + 7, root + 12]): n(t0, TREM, key, 60 + k * 10, t1 - t0, g)
    t = t0; s = 0.25
    while t < t1 - 0.03: d(t, SIDE, 60 + int(50 * (t - t0) / max(0.1, t1 - t0)), 0.12 * g / 0.4); t += s; s = max(0.06, s * 0.85)
def arp(t, keys, step=0.07, prog=CELESTA, vel=100, g=0.3):
    for k, key in enumerate(keys): n(t + k * step, prog, key, vel, 0.6, g)
# the pulse: an 8th/16th synth-bass ostinato over a chord loop, optional kick, hats and pad
Cm = [(36, [0, 3, 7]), (32, [0, 4, 7]), (31, [0, 4, 7]), (36, [0, 3, 7])]      # Cm  Ab  G  Cm
Cm2 = [(36, [0, 3, 7]), (39, [0, 4, 7]), (34, [0, 4, 7]), (31, [0, 4, 7])]     # Cm  Eb  Bb  G
Dark = [(36, [0, 3, 7]), (37, [0, 4, 7]), (36, [0, 3, 7]), (35, [0, 3, 6])]    # Cm  Db  Cm  Bdim (phrygian menace)
def pulse(t0, t1, bpm, prog, g=1.0, sub=2, kick=0, hats=True, pad=True, snare=False, bassg=0.42, padg=0.11):
    b = 60 / bpm; bar = 4 * b; t = t0; i = 0
    while t < t1 - 0.05:
        root, iv = prog[i % len(prog)]
        if pad: chord(t, WARM, [root + 24 + x for x in iv], 70, min(bar, t1 - t) + 0.3, padg * g)
        steps = 4 * sub
        for q in range(steps):
            tq = t + q * b / sub
            if tq >= t1 - 0.05: break
            key = root + (12 if (sub == 4 and q % 4 == 2) else 0) + (7 if q % 8 == 6 else 0)
            n(tq, SBASS, key, 100 if q % sub == 0 else 80, b / sub * 0.8, bassg * g)
            if hats and q % 2 == 1: d(tq, HAT, 60 + (15 if q % 4 == 3 else 0), 0.07 * g)
            if kick == 1 and q % (2 * sub) == 0: d(tq, KICK, 100, 0.32 * g)
            if kick == 2 and q % sub == 0: d(tq, KICK, 105, 0.3 * g)
            if snare and q % (2 * sub) == sub: d(tq, CLAP, 85, 0.16 * g)
        t += bar; i += 1
def drone(t0, t1, keys, g=0.22, prog=STR, vel=70):
    if t1 > t0: chord(t0, prog, keys, vel, t1 - t0, g)
def piano_line(t0, t1, notes, step, g=0.22, vel=80):
    t = t0; i = 0
    while t < t1 - 0.1: n(t, PIANO, notes[i % len(notes)], vel - (0 if i % 4 == 0 else 10), step * 1.6, g); t += step; i += 1
MOTIF = [72, 75, 74, 67, 72, 75, 79, 74]

# ---- HOOK (0..B1): drone, ticking pulse, a hit on "robbed", the website motif, a riser into the rewind
drone(0, B[1], [36, 43, 48], 0.2, SLOW); chord(0, SWEEP, [48, 51, 55], 60, B[1], 0.12)
t = 0.05; k = 0
while t < B[1] - 0.1: n(t, SBASS, 36, 95 if k % 4 == 0 else 75, 0.12, 0.35); d(t, HAT, 55, 0.06); t += 60 / 116 / 2; k += 1
x = WT(0, 'robbed'); hit(x, 36, 1.0); d(x, CRASH, 100, 0.2)
n(WT(0, 'teenagers'), CELESTA, 84, 100, 0.8, 0.3); n(WT(0, 'teenagers') + 0.18, CELESTA, 87, 95, 0.8, 0.25)
x = WT(0, 'website'); arp(x, [72, 75, 79, 84], 0.09, CELESTA, 95, 0.25)
x = WT(0, 'forgot'); chord(x, TREM, [48, 51, 54], 85, B[1] - x, 0.28); riser(WT(0, 'forgot'), B[1] - 0.05, 48, 0.35)

# ---- LONDON, 2015 (B1..B2): sparse piano over a warm pad, then the flood tightens it
x1 = WT(1, 'Wednesday') - 0.1
chord(B[1], WARM, [48, 51, 55, 60], 75, x1 - B[1] + 0.4, 0.16); n(B[1], CBASS, 36, 90, x1 - B[1], 0.3)
piano_line(B[1] + 0.1, x1, [72, 67, 75, 67, 74, 67, 72, 70], 0.52, 0.2)
n(WT(1, 'TalkTalk'), VIBES, 79, 100, 1.0, 0.28); n(WT(1, 'millions'), VIBES, 84, 100, 1.0, 0.25)
pulse(x1, B[2] - 0.05, 112, Cm, g=0.85, sub=2, kick=0)
x = WT(1, 'flood'); chord(x, TREM, [48, 51, 55, 60], 95, B[2] - x, 0.3); n(x, TIMP, 36, 110, 1.0, 0.5)

# ---- THE INJECTION (B2..B3): a 16th-note pulse, celesta pings on each command, the database answers
pulse(B[2], B[3] - 0.05, 112, Cm2, g=1.0, sub=4, kick=1)
for w, key in [('quietly', 79), ('typing', 82), ('commands', 84), ('three', 87), ('database', 91)]: n(WT(2, w), CELESTA, key, 105, 0.7, 0.3)
x = WT(2, 'answering'); arp(x, [84, 87, 91, 96, 99], 0.06, CELESTA, 110, 0.3); chord(x, SLOW, [48, 51, 55], 80, B[3] - x, 0.22)

# ---- TISCALI (B3..B5): the pulse drops out, low strings and a lonely piano, a hit on each "Nobody"
drone(B[3], B[5], [36, 43], 0.24, SLOW); chord(B[3], CHOIR, [60, 63, 67], 55, B[5] - B[3], 0.07)
piano_line(B[3] + 0.1, WT(3, 'Nobody') - 0.1, [84, 79, 75, 79], 0.75, 0.16, 75)
x = WT(3, 'Nobody'); hit(x, 37, 0.7); chord(x, TREM, [49, 52, 55], 80, B[4] - x, 0.25)
t = B[4]; k = 0
while t < WT(4, 'Nobody') - 0.1: n(t, SBASS, 36, 90 if k % 2 == 0 else 70, 0.25, 0.3); n(t, PIANO, [72, 75][k % 2], 70, 0.4, 0.1); t += 60 / 96; k += 1
for w in ['July', 'September']: n(WT(4, w), TIMP, 36, 105, 0.8, 0.45); n(WT(4, w), CELESTA, 79, 90, 0.6, 0.22)
x = WT(4, 'Nobody'); chord(x, TREM, [48, 51, 54, 57], 80, B[5] - x, 0.28)
x = WT(4, 'noticed'); hit(x, 35, 0.6); riser(x, B[5] - 0.05, 48, 0.3)

# ---- THE THEFT (B5..B6): the pulse returns faster, four-on-the-floor, strings climb on every figure
pulse(B[5], B[6] - 0.05, 124, Dark, g=1.0, sub=4, kick=2, snare=True)
for k, w in enumerate(['names', 'addresses', 'phone', 'thousand', 'bank']):
    chord(WT(5, w), STR, [60 + 2 * k, 63 + 2 * k, 67 + 2 * k], 90 + 4 * k, 0.9, 0.2 + 0.02 * k)
x = WT(5, 'customers'); n(x, TIMP, 36, 120, 1.0, 0.55); d(x, CRASH, 95, 0.18)
riser(WT(5, 'bank') - 0.4, B[6] - 0.05, 50, 0.4)

# ---- THE RANSOM (B6..B7): the email lands, a big hit on "Pay", taiko under the threat
x = B[6]; d(x, CRASH, 110, 0.25); chord(x, TREM, [48, 51, 54], 95, WT(6, 'Pay') - x, 0.3)
pulse(B[6], WT(6, 'Pay') - 0.05, 124, Dark, g=0.8, sub=4, kick=0, pad=False)
n(WT(6, 'email'), CELESTA, 91, 105, 0.8, 0.3)
x = WT(6, 'Pay'); hit(x, 36, 1.3); d(x, CRASH, 120, 0.3); chord(x, SLOW, [36, 48, 51, 55], 100, B[7] - x, 0.3)
t = WT(6, 'bitcoin'); b = 60 / 124 / 2; k = 0
while t < B[7] - 0.15: n(t, TAIKO, 45, 95 + min(25, k * 2), 0.3, 0.34); t += b * (2 if k % 4 == 3 else 1); k += 1
x = WT(6, 'data'); n(x, TIMP, 36, 120, 1.0, 0.5)

# ---- THE POLICE (B7..B8): a low drone and a heartbeat pulse, a turn on "kids"
drone(B[7], B[8], [36, 43, 48], 0.22, SLOW); chord(B[7], ATMOS, [60, 67], 60, B[8] - B[7], 0.1)
t = B[7] + 0.05
while t < WT(7, 'Not') - 0.1: n(t, SBASS, 36, 100, 0.18, 0.4); n(t + 0.22, SBASS, 36, 80, 0.15, 0.3); d(t, KICK, 85, 0.2); t += 60 / 70
x = WT(7, 'Not'); chord(x, TREM, [48, 51, 54, 57], 85, B[8] - x, 0.28)
x = WT(7, 'kids'); arp(x, [79, 84, 87, 91], 0.1, CELESTA, 95, 0.28); n(x, CBASS, 36, 100, 1.0, 0.4)

# ---- THE ARREST (B8..B9): taiko build to the door, a big hit on "arrest", then six arrests
x0 = B[8]; xa = WT(8, 'arrest')
chord(x0, TREM, [36, 43, 48, 51], 90, xa - x0, 0.32)
t = x0 + 0.05; b = 60 / 130; k = 0
while t < xa - 0.05: n(t, TAIKO, 45, 85 + min(35, k * 3), 0.3, 0.36); t += b / (2 if t > WT(8, 'door') else 1); k += 1
hit(xa, 36, 1.4); d(xa, CRASH, 120, 0.32); chord(xa + 0.3, STR, [36, 48, 51, 55], 100, WT(8, 'Within') - xa, 0.28)
pulse(WT(8, 'Within') - 0.05, B[9] - 0.05, 118, Cm, g=0.9, sub=4, kick=1)
for w in ['six', 'arrested']: n(WT(8, w), TIMP, 36, 110, 0.6, 0.45)
x = WT(8, 'Every'); chord(x, BRASS, [48, 51, 55], 105, 0.9, 0.3)

# ---- THE KIDS (B9..B10): the pulse again, lighter, celesta on the hole and the bitcoins
pulse(B[9], B[10] - 0.05, 118, Cm2, g=0.85, sub=2, kick=1)
for w, key in [('hole', 84), ('online', 87), ('Kelley', 79), ('blackmailed', 75), ('bitcoins', 91)]: n(WT(9, w), CELESTA, key, 100, 0.7, 0.28)
x = WT(9, 'blackmailed'); chord(x, TREM, [48, 51, 54], 90, B[10] - x, 0.22)

# ---- THE FALLOUT (B10..B11): low brass, timpani on the money, a hit on "record fine"
x = B[10]; chord(x, TBN, [36, 43], 95, 2.4, 0.38); n(x, TIMP, 36, 115, 1.0, 0.5); drone(x, B[11], [36, 43, 48], 0.22, SLOW)
t = B[10] + 0.05
while t < WT(10, 'record') - 0.1: n(t, SBASS, 36, 85, 0.2, 0.3); d(t, KICK, 80, 0.18); t += 60 / 104
for w in ['million', 'pounds', 'away']: n(WT(10, w), TIMP, 36, 105, 0.6, 0.4)
x = WT(10, 'record'); hit(x, 34, 1.1); d(x, CRASH, 105, 0.22); chord(x + 0.2, TREM, [46, 49, 53], 85, B[11] - x, 0.26)

# ---- THE COURT (B11..B12): held strings, timpani on "jailed", a small ironic celesta on "pounds"
x = B[11]; chord(x, SLOW, [36, 48, 51, 55], 75, B[12] - x, 0.28); n(x, CBASS, 36, 90, B[12] - x, 0.32)
x = WT(11, 'jailed'); n(x, TIMP, 36, 125, 1.2, 0.6); chord(x, BRASS, [48, 51, 55], 110, 0.8, 0.3)
x = WT(11, 'pounds'); arp(x, [96, 91, 87], 0.12, CELESTA, 85, 0.2)

# ---- THE LESSON (B12..): the pulse thins out, the motif, a riser and a sting on the last word
xs = WT(12, 'didnt')
pulse(B[12], WT(12, 'TalkTalk') - 0.05, 112, Cm, g=0.75, sub=2, kick=0)
piano_line(B[12] + 0.05, xs - 0.1, MOTIF, 0.535, 0.18)
x = WT(12, 'forgot'); chord(x, TREM, [48, 51, 54, 57], 90, xs - x, 0.28)
riser(WT(12, 'teenagers') - 0.4, xs - 0.02, 48, 0.4)
hit(xs, 36, 1.5); d(xs, CRASH, 125, 0.35); chord(xs, SLOW, [36, 48, 55, 60, 63], 105, T - xs + 1.5, 0.32); arp(xs + 0.05, [84, 87, 91, 96], 0.07, CELESTA, 110, 0.28)

mix = reverb(out, SR, 1.8, 0.22)[: int(T * SR)]; fo = int(0.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{EP}/music.wav', mix.astype(np.float32), SR); print('music', round(T, 1), 's')
