"""Original chiptune score for "Her heart stopped for hours under the ice" (036, music arm: chiptune). Dramatic chiptune:
band-limited pulse leads and arpeggios and a triangle bass (additive synthesis, tonal only, never noise), with drums and
timpani from the GeneralUser GS soundfont, as 030 / 032. Every cue is keyed to the narration's word times (WT), so it
follows the Chatterbox voice when timeline.json is replaced: just re-run. A word the voice spells differently falls back
to its beat's start with a warning, never a crash.
An ADVENTURE motif in D major (D E F# A F# E D . B D E F# E) carries the story: on the slope, at the restart, at the payoff.
HOOK: a cold E-minor pulse with a slow heartbeat blip, a long thin held note on "stopped" (the flat line), an icy glide down
on "ice"; a turn to D major on "back" with sparkle blips and a landing chord on "work".
SLOPE (1999): a chime on "nineteen", the bright adventurous groove with the motif from "mountains", a fanfare on "Norway",
quick sparkle runs on "skiing" and "steep".
FALL: the groove on until "loses", a wobbling lead on "control", a crash hit on "slams" and a falling sweep on "headfirst",
a crunchy stab on "breaks".
UNDER: the groove gone; a slow, tense E-minor pulse (triangle bass, a quiet heartbeat blip), a slow falling sweep on
"slide", a low cold drone, a sad two-note figure on "skis stick out".
AIR POCKET: the slow pulse with a rising semitone strain from "fights", stabs on "forty minutes".
HEART STOPS: everything drops out at "Then"; a single very quiet high note fades away: near-silence through "stops".
RESCUE: a driving minor rescue beat from "Rescuers" (kick, snare, eighth bass), a hit on "smash", stabs on "shovel" and
"eighty minutes".
HELICOPTER: urgency: sixteenth pulse arps, a two-note siren-like lead, a stab on "helicopter", icy falling blips on
"thirteen point seven".
SURGERY: a ticking groove (tick blips in sixteenths, steady bass, a minor pad), clock blips speeding up on "nine hours".
MYSTERY: a held breath (one thin note, a two-note question on "how"), then the BRIGHT RESOLUTION on "again": a hit, a
D-major chord and the motif's first phrase; it rings down to near-silence before "You see".
SEE: one low note, then a curious cool groove in G/D, icy sparkle blips on "icy", a falling glide on "cooled", a calm chord
on "brain", a soft bubble on "oxygen".
FRIDGE: a playful bouncy bit: oom-pah bass and blips, a "boing" on "fridge", a comic droop on "off".
WAKE: hopeful: a soft pad and a rising arp on "wakes", a held minor note on "paralysed", the lift back on "wears off".
PAYOFF: warm and sweet: the groove in D, the motif grand from "works", glows on "thawed" and "friends", a hit on "out".
CTA: the drums drop, light blips under the question, a ta-da button on "comments" ringing over the 0.3 s tail.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
import sys, json, os, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000
here = sys.argv[1]
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def _w(s): return s.replace('’', "'").strip('.,!?:;"“”').lower()
def WT(bi, word, n=1, end=False):
    """word time; a word the voice timeline spells differently falls back to the beat start (never a crash)"""
    c = 0; ws = B[bi]['words']
    for w in ws:
        if _w(w['w']) == word.lower():
            c += 1
            if c == n: return w['e'] if end else w['s']
    print(f'score: WARNING word {word!r} (n={n}) not in beat {bi}; using the beat start', file=sys.stderr)
    return ws[0]['s']
D_ = B[-1]['words'][-1]['e'] + 0.3   # the video ends 0.3 s after the last word
T_END = D_ + 0.2
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR))
TIMP, HIT = 47, 55
KICK, SNARE, CLAP, HAT, CRASH = 36, 38, 39, 42, 49   # GM percussion (bank 128)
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
def note(t, kind, key, dur, g, duty=0.5, decay=None, vib=0.0):
    d = max(0.03, dur); n_ = int((d + 0.03) * SR)
    if vib:   # a wobbling lead (pitch vibrato): phase-accumulated additive synthesis
        tt = np.arange(n_) / SR; f = mtof(key) * 2 ** (vib * np.sin(2 * np.pi * 7 * tt) / 12); ph = np.cumsum(f) / SR; y = np.zeros(n_); h = 1
        while h * f.max() < 7000: y += np.sin(np.pi * h * duty) / h * np.cos(2 * np.pi * h * ph); h += 1
        y /= np.abs(y).max() + 1e-9
    else: y = wave(kind, mtof(key), d + 0.03, duty); n_ = len(y)
    env = np.ones(n_); a = int(0.004 * SR); r = int(0.03 * SR); env[:a] = np.linspace(0, 1, a); env[-r:] = np.linspace(1, 0, r)
    env *= np.exp(-np.arange(n_) / SR * (decay if decay is not None else (1.5 if kind == 'tri' else 2.2)))
    put(t, y * env * g)
def sweep(t, k0, k1, dur, g, kind='pulse', duty=0.25, curve=1.0):   # a pitch glide (fall, slide, boing)
    n_ = int(dur * SR)
    if n_ < 10: return
    x = np.linspace(0, 1, n_) ** curve; f = mtof(k0 + (k1 - k0) * x)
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
def clap(t, g=1.0): drum(t, CLAP, 100, 0.22 * g, 0.2)
def hit(t, g=1.0, low=38, crash=True):
    timp(t, low, 125, 0.9, 0.8 * g); put(t, F.note(HIT, low + 12, 115, 0.5) * 0.3 * g) if t >= 0 else None
    for k in (low + 12, low + 19, low + 24): note(t, 'pulse', k + 12, 0.4, 0.08 * g, 0.25)
    note(t, 'tri', low, 0.9, 0.4 * g); kick(t, 0.8 * g)
    if crash: drum(t, CRASH, 105, 0.3 * g, 1.4)
def roll(a, b, g=1.0, v0=50, v1=120):
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); drum(t, SNARE, v0 + (v1 - v0) * f, (0.12 + 0.3 * f) * g, 0.1); t += 0.07 - 0.03 * f
def env_ab(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
BPM = 144; beat = 60 / BPM
def groove(a, b, prog, g=1.0, drums=True, arp=True, duty=0.125, hats=True, bass8=False, snr=True, claps=False, bar=8, sixteen=False):
    """triangle bass on the beat (eighths if bass8), pulse arpeggio in eighths (sixteenths if sixteen), kick 1+3, snare
    2+4, off-beat hats"""
    t = a; i = 0
    while t < b - 0.05:
        ch = prog[(i // bar) % len(prog)]; e = env_ab(t, a, b)
        if i % 2 == 0 or bass8: note(t, 'tri', ch[0] - 12 + (12 if bass8 and i % 2 else 0), beat * (0.45 if bass8 else 0.9), 0.34 * g * e)
        if arp:
            note(t, 'pulse', [ch[0], ch[1], ch[2], ch[1]][i % 4] + 12, beat / 2 * 0.8, 0.07 * g * e, duty)
            if sixteen: note(t + beat / 4, 'pulse', [ch[2], ch[0] + 12, ch[1] + 12, ch[2]][i % 4] + 12, beat / 4 * 0.8, 0.05 * g * e, duty)
        if drums:
            if i % 4 == 0: kick(t, 0.8 * g * e)
            if i % 4 == 2 and snr: snare(t, 0.7 * g * e)
            if claps and i % 4 == 2: clap(t, g * e)
            if hats and i % 2 == 1: hat(t, g * e)
        t += beat / 2; i += 1
def slow(a, b, prog, g=1.0, beatk=True):   # the tense slow pulse: triangle bass in quarters, a thin pulse on the offbeat
    t = a; i = 0
    while t < b - 0.05:
        ch = prog[(i // 4) % len(prog)]; e = env_ab(t, a, b, 0.3)
        note(t, 'tri', ch[0] - 12, beat * 0.8, 0.32 * g * e, decay=2.5)
        note(t + beat / 2, 'pulse', ch[2] + 12, beat * 0.25, 0.03 * g * e, 0.125, decay=4)
        if beatk and i % 4 == 0: timp(t, ch[0] - 12, 70, 0.4, 0.2 * g * e)
        t += beat; i += 1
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
def hb(a, b, g, bpm=60.0, key=86):   # a heartbeat blip (a monitor-like pulse note on each beat, a triangle thump under)
    t = a
    while t < b - 0.1: note(t, 'pulse', key, 0.07, 0.04 * g, 0.5, decay=10); note(t, 'tri', 38, 0.15, 0.25 * g, decay=12); t += 60 / bpm
D = [50, 54, 57]; A = [45, 49, 52]; Bm = [47, 50, 54]; G = [43, 47, 50]; Em = [40, 43, 47]; C = [48, 52, 55]
Am = [45, 48, 52]; B7 = [47, 51, 54]; Fsm = [42, 45, 49]
ADV = [74, 76, 78, 81, 78, 76, 74, 0, 71, 74, 76, 78, 76, 0, 0, 0]          # D E F# A F# E D . B D E F# E
ADVm = [71, 73, 74, 78, 74, 73, 71, 0, 66, 71, 73, 74, 73, 0, 0, 0]         # its B-minor shadow
S_ = lambda i: B[i]['start'] - 0.05
E = lambda i: B[i]['words'][-1]['e']

# ---- HOOK: a cold E-minor pulse and a slow heartbeat blip; a thin held note on "stopped" (the flat line), an icy glide on
# "ice"; the turn to D major on "back", sparkle blips, a landing chord on "work"
st0, ic0, bk0, wk0 = WT(0, 'stopped'), WT(0, 'ice'), WT(0, 'back'), WT(0, 'work')
note(0.03, 'tri', 40, bk0, 0.3, decay=0.4); hb(0.05, st0 + 0.05, 1.2, 70)
chord(0.03, [64, 67, 71], 0.5, 0.04, 0.5)
note(st0 + 0.05, 'pulse', 93, ic0 - st0 - 0.05, 0.03, 0.5, decay=0.2)            # the flat line
timp(st0, 40, 110, 0.6, 0.45); chord(st0, [52, 55, 58, 64], 0.4, 0.05, 0.5)       # a cold diminished stab
slow(st0 + 0.3, bk0 - 0.05, [Em, C], 0.8, beatk=False)
sweep(ic0, 96, 76, 0.6, 0.05, duty=0.125, curve=0.6); blips(ic0 + 0.1, [88, 91, 95], 0.07, 0.04)
hit(bk0, 0.7, 38, crash=False); chord(bk0, [62, 66, 69, 74], 0.5, 0.05, 0.25)
groove(bk0 + 0.05, wk0 + 0.2, [D, A], 0.85, bar=4); blips(bk0 + 0.1, [86, 90, 93, 98], 0.05, 0.06, echo=1)
hit(wk0, 0.8, 38); chord(wk0, [62, 66, 69, 74, 78], S_(1) - wk0 + 0.4, 0.05, 0.25, 1.4)
# ---- SLOPE (1999): chime on "nineteen", the bright adventurous groove with the motif, a fanfare on "Norway", sparkle runs
nt, mt, nw, sk, stp, fr1 = WT(1, 'nineteen'), WT(1, 'mountains'), WT(1, 'norway'), WT(1, 'skiing'), WT(1, 'steep'), WT(1, 'friends')
chord(nt, [66, 69, 74], 0.35, 0.06, 0.25); timp(nt, 38, 110, 0.5, 0.4); note(nt + 0.02, 'pulse', 98, 0.4, 0.05, 0.125)
groove(nt + 0.35, WT(2, 'loses') - 0.04, [D, Bm, G, A], 0.95, claps=True, sixteen=True)
tune(mt, ADV, beat / 2, 0.11, nw)
chord(nw, [74, 78, 81], 0.25, 0.06, 0.25); tune(nw, [74, 0, 78, 81, 86], beat / 2, 0.1, nw + 1.4); drum(nw, CRASH, 95, 0.18, 1.0)
blips(sk, [74, 78, 81, 86, 90], 0.05, 0.06, echo=1); sweep(stp, 86, 74, 0.4, 0.05, curve=0.7)
tune(WT(1, 'two'), ADV[8:13], beat / 2, 0.1, E(1) + 0.3)
# ---- FALL: the groove on until "loses", a wobbling lead on "control", crash hit on "slams", falling sweep on "headfirst",
# a crunchy stab on "breaks"
ls, ct, sl2, hf, fz, br2 = WT(2, 'loses'), WT(2, 'control'), WT(2, 'slams'), WT(2, 'headfirst'), WT(2, 'frozen'), WT(2, 'breaks')
groove(ls - 0.04, sl2 - 0.05, [D, Fsm], 0.75, drums=True, hats=False, bar=2)
note(ct - 0.05, 'pulse', 81, sl2 - ct, 0.08, 0.25, decay=0.6, vib=1.2)             # the wobble: losing control
sweep(WT(2, 'and'), 84, 70, sl2 - WT(2, 'and'), 0.05, curve=1.4)
hit(sl2, 1.5, 35); chord(sl2, [47, 53, 59, 65, 71], 0.6, 0.07, 0.5); sweep(hf, 90, 55, 0.6, 0.06, curve=0.5)
slow(hf + 0.4, br2 - 0.05, [Em], 0.7, beatk=False); note(fz, 'pulse', 88, 0.5, 0.04, 0.5, decay=3)
hit(br2, 1.1, 35, crash=False); chord(br2, [52, 58, 64, 70], 0.5, 0.07, 0.5); blips(br2 + 0.05, [96, 91, 88, 84, 79], 0.04, 0.05)
# ---- UNDER: the slow tense E-minor pulse, a quiet heartbeat blip, a slow falling sweep on "slide", a cold drone, a sad
# two-note figure on "skis stick out"
sd3, fw3, sk3, so3 = WT(3, 'slide'), WT(3, 'freezing'), WT(3, 'skis'), WT(3, 'out')
slow(S_(3) + 0.05, E(4) + 0.1, [Em, C, Am, B7], 1.0); hb(S_(3) + 0.3, E(4), 0.7, 96)
sweep(sd3, 76, 59, 0.9, 0.05, 'tri', curve=0.8); note(fw3, 'tri', 28, 1.8, 0.35, decay=0.8)
chord(fw3, [76, 79, 83], 0.9, 0.025, 0.5, 1.5)
note(sk3, 'pulse', 76, 0.25, 0.08, 0.25); note(so3, 'pulse', 72, 0.45, 0.08, 0.25, decay=2)
# ---- AIR POCKET: a rising semitone strain from "fights", stabs on "forty minutes"
fd4, ai4, fg4, ft4, mn4 = WT(4, 'finds'), WT(4, 'air'), WT(4, 'fights'), WT(4, 'forty'), WT(4, 'minutes')
note(ai4, 'pulse', 83, 0.35, 0.05, 0.25); note(ai4 + 0.18, 'pulse', 88, 0.5, 0.05, 0.25)   # a gasp of hope
t = fg4; i = 0
while t < ft4 - 0.05:   # the strain: an arp climbing a semitone every half beat
    note(t, 'pulse', [64, 67, 71, 76][i % 4] + 12 + i // 2, beat / 2 * 0.7, 0.05 + 0.01 * i, 0.125); t += beat / 2; i += 1
roll(fg4, ft4 - 0.02, 0.35, 40, 100)
chord(ft4, [52, 55, 59, 64], 0.3, 0.06, 0.25); timp(ft4, 40, 115, 0.5, 0.5)
chord(mn4, [51, 54, 59, 63], 0.6, 0.06, 0.5, 2.0); timp(mn4, 35, 115, 0.6, 0.5)
# ---- HEART STOPS: everything drops at "Then"; a single very quiet high note fades away: near-silence through "stops"
th5, hs5 = WT(5, 'then'), WT(5, 'stops')
note(th5, 'tri', 40, 0.6, 0.15, decay=3); note(hs5, 'pulse', 88, B[6]['start'] - hs5 - 0.1, 0.012, 0.5, decay=0.8)
# ---- RESCUE: a driving minor beat from "Rescuers", a hit on "smash", stabs on "shovel" and "eighty minutes"
rs6, sm6, sh6, ei6, mn6 = WT(6, 'rescuers'), WT(6, 'smash'), WT(6, 'shovel'), WT(6, 'eighty'), WT(6, 'minutes')
t = rs6 - 0.4
while t < rs6 - 0.03: timp(t, 40, 90, 0.15, 0.3); t += 0.07   # a timpani roll in (a snare roll here read as static)
sweep(rs6 - 0.4, 64, 76, 0.38, 0.04)
groove(rs6, S_(7) + 0.05, [Em, C, D, B7], 1.0, bass8=True, bar=4, claps=True)
tune(rs6 + beat * 2, [k - 3 if k else 0 for k in ADVm[:8]], beat / 2, 0.08, sm6)
hit(sm6, 1.2, 40); chord(sm6, [52, 55, 59, 64], 0.3, 0.06, 0.25)
hit(sh6, 0.8, 40, crash=False); chord(sh6, [54, 59, 63, 66], 0.3, 0.06, 0.25)
chord(ei6, [52, 55, 59], 0.25, 0.06, 0.25); timp(ei6, 40, 110, 0.4, 0.45); chord(mn6, [51, 54, 59, 63], 0.5, 0.07, 0.25)
# ---- HELICOPTER: sixteenth urgency, a two-note siren lead, a stab on "helicopter", icy falling blips on "thirteen"
pm7, hc7, tt7, sv7 = WT(7, 'pump'), WT(7, 'helicopter'), WT(7, 'thirteen'), WT(7, 'seven')
groove(S_(7) + 0.05, E(7) + 0.1, [Em, C, Am, B7], 0.9, bass8=True, bar=4, sixteen=True)
t = pm7; j = 0
while t < hc7 - 0.1: note(t, 'pulse', [83, 79][j % 2], 0.3, 0.04, 0.25, decay=0.6); t += 0.32; j += 1   # the urgent wail
hit(hc7, 0.9, 40); chord(hc7, [52, 59, 64, 67], 0.4, 0.06, 0.25)
blips(tt7, [96, 91, 88, 84, 79, 76], 0.07, 0.05, 0.5); chord(sv7, [76, 79, 83], 0.6, 0.04, 0.5, 2)
# ---- SURGERY: a ticking groove (tick blips in sixteenths, steady bass, a minor pad), clock blips speeding on "nine hours"
hd8, nn8, hr8 = WT(8, 'hundred'), WT(8, 'nine'), WT(8, 'hours')
t = S_(8) + 0.05; i = 0
while t < E(8) + 0.1:   # tick blips: steady, then racing through "nine hours" (the wall clock spinning)
    f = np.clip((t - nn8) / max(0.1, E(8) + 0.1 - nn8), 0, 1); note(t, 'pulse', 96 if i % 2 == 0 else 91, 0.03, 0.045, 0.5, decay=8)
    t += beat / 4 * (1 - 0.5 * f); i += 1
t = S_(8) + 0.05; i = 0
while t < E(8) + 0.1:   # a minor pad of soft pulse chords and a triangle bass, a kick on every beat
    ch = [Am, Em, C, B7][(i // 4) % 4]; e = env_ab(t, S_(8), E(8) + 0.1, 0.3)
    if i % 4 == 0: chord(t, [k + 24 for k in ch], beat * 3.8, 0.022 * e, 0.5, 0.5)
    note(t, 'tri', ch[0] - 12, beat * 0.8, 0.3 * e, decay=1.5); kick(t, 0.45 * e)
    t += beat; i += 1
chord(hd8, [69, 72, 76], 0.4, 0.05, 0.25); blips(hr8, [84, 88, 91, 96], 0.05, 0.05)
# ---- MYSTERY: a held breath (one thin note, a two-note question on "how"), the BRIGHT RESOLUTION on "again" (a hit, a
# D-major chord, the motif's first phrase), ringing down to near-silence before "You see"
so9, how9, hrt9, ag9, af9, ys = WT(9, 'so'), WT(9, 'how'), WT(9, 'heart'), WT(9, 'again'), WT(9, 'after'), WT(10, 'see')
note(so9, 'tri', 40, ag9 - so9, 0.22, decay=0.3); note(so9, 'pulse', 83, ag9 - so9 - 0.05, 0.02, 0.125, decay=0.3)
note(how9, 'pulse', 76, 0.25, 0.07, 0.25); note(how9 + 0.35, 'pulse', 80, 0.45, 0.07, 0.25)
hit(ag9, 1.1, 38); chord(ag9, [62, 66, 69, 74, 78], 0.9, 0.06, 0.25, 1.6)
tune(ag9 + 0.05, ADV[:7], beat / 2, 0.09, E(9) - 0.25)
note(ag9, 'tri', 38, E(9) - ag9 - 0.1, 0.3, decay=1.2)
# near-silence from the end of the question to "see": nothing is written there
# ---- SEE: one low note, then a cool curious groove in G/D, icy sparkle on "icy", a falling glide on "cooled", a calm chord
# on "brain", a soft bubble on "oxygen"
iy, cl, bn, nd, ox = WT(10, 'icy'), WT(10, 'cooled'), WT(10, 'brain'), WT(10, 'needed'), WT(10, 'oxygen')
note(ys - 0.05, 'tri', 31, 1.2, 0.4, decay=1.5); chord(ys, [67, 71, 74], 0.8, 0.035, 0.5, 1.5)
groove(iy, E(10) + 0.15, [G, D, Em, D], 0.7, duty=0.25, snr=False, hats=True, bar=4)
blips(iy, [91, 95, 98, 103], 0.06, 0.05, 0.5, echo=1); sweep(cl, 88, 72, 0.6, 0.05, 'tri', curve=0.7)
chord(bn, [62, 67, 71, 74], 0.7, 0.045, 0.25, 1.2)
note(nd, 'pulse', 79, 0.2, 0.05, 0.25); note(ox, 'pulse', 83, 0.1, 0.05, 0.5); sweep(ox + 0.15, 79, 91, 0.12, 0.05)
# ---- FRIDGE: a playful bouncy oom-pah, a "boing" on "fridge", a comic droop on "off"
lk, fd, fg, gf = WT(11, 'like'), WT(11, 'food'), WT(11, 'fridge'), WT(11, 'off')
t = lk; i = 0
while t < gf - 0.05:   # oom-pah: triangle bass on the beat, a pulse chord on the offbeat
    e = env_ab(t, lk, gf); ch = [G, D][(i // 4) % 2]
    if i % 2 == 0: note(t, 'tri', ch[0] - 12, beat * 0.4, 0.34 * e)
    else: chord(t, [k + 12 for k in ch], beat * 0.3, 0.035 * e, 0.25, 3)
    if i % 4 == 2: snare(t, 0.4 * e)
    t += beat / 2; i += 1
tune(fd, [79, 0, 83, 86], beat / 4, 0.07, fg)
sweep(fg, 67, 79, 0.12, 0.08); sweep(fg + 0.12, 79, 72, 0.15, 0.07, 'tri')   # boing
sweep(gf, 79, 67, 0.4, 0.06, curve=0.8); note(gf + 0.4, 'pulse', 66, 0.25, 0.05, 0.5)   # a comic droop
# ---- WAKE: a soft pad and a rising arp on "wakes", a held minor note on "paralysed", the lift on "wears off"
tn, wk12, pz, nk, sl12, wo12 = WT(12, 'ten'), WT(12, 'wakes'), WT(12, 'paralysed'), WT(12, 'neck'), WT(12, 'slowly'), WT(12, 'wears')
chord(tn, [62, 66, 69], 0.6, 0.04, 0.5, 1.5); timp(tn, 38, 95, 0.5, 0.3)
t = S_(12) + 0.1; i = 0
while t < pz - 0.05: note(t, 'tri', [D, G][(i // 4) % 2][0] - 12, beat * 0.8, 0.28, decay=1.5); t += beat; i += 1
blips(wk12, [74, 78, 81, 86], 0.09, 0.06)
note(pz, 'tri', 35, sl12 - pz, 0.3, decay=0.4); chord(pz, [59, 62, 66], sl12 - pz, 0.03, 0.5, 0.6)
note(nk, 'pulse', 71, 0.5, 0.045, 0.25, decay=2)
groove(sl12 - 0.05, E(12) + 0.15, [G, A], 0.65, snr=False, hats=False, bar=4)
tune(sl12, [69, 71, 74, 76, 78, 81], beat / 2, 0.07, E(12) + 0.2)
chord(wo12 + 0.15, [66, 69, 74, 78], 0.7, 0.045, 0.25, 1.2)
# ---- PAYOFF: warm and sweet: the groove in D, the motif grand from "works", glows on "thawed" and "friends", a hit on
# the last "out"
nw13, wk13, th13, en13, fr13, pl13, ot13 = (WT(13, 'now'), WT(13, 'works'), WT(13, 'thawed'), WT(13, 'ended'), WT(13, 'friends'),
                                            WT(13, 'pulled'), WT(13, 'out', 2))
groove(S_(13), S_(14) - 0.02, [D, Bm, G, A], 1.0, claps=True)
tune(wk13, ADV + ADV, beat / 2, 0.12, ot13)
tune(wk13, [k + 12 if k else 0 for k in ADV + ADV], beat / 2, 0.04, ot13, 0.125)
blips(th13, [86, 90, 93, 98], 0.05, 0.05, echo=1); chord(en13, [66, 69, 74], 0.5, 0.04, 0.25)
blips(fr13, [81, 86, 90, 93], 0.06, 0.06)
roll(pl13, ot13 - 0.02, 0.35, 40, 110)
hit(ot13, 1.1, 38); chord(ot13, [62, 66, 69, 74, 78], 0.6, 0.06, 0.25); blips(ot13 + 0.05, [86, 90, 93, 98, 102], 0.05, 0.06, echo=1)
# ---- CTA: the drums drop, light blips under the question, a ta-da button on "comments"
lk14, tg14, cm = WT(14, 'luckiest'), WT(14, 'toughest'), WT(14, 'comments')
t = lk14; i = 0
while t < cm - 0.05:
    ch = [G, A][(i // 4) % 2]; note(t, 'tri', ch[0] - 12, beat * 0.9, 0.25); note(t, 'pulse', [ch[0], ch[1], ch[2], ch[1]][i % 4] + 24, beat / 2 * 0.7, 0.04, 0.125)
    t += beat / 2; i += 1
note(lk14, 'pulse', 81, 0.15, 0.06, 0.25); note(tg14, 'pulse', 86, 0.2, 0.06, 0.25)
note(cm - 0.18, 'pulse', 81, 0.12, 0.1, 0.25); hit(cm, 1.1, 38)                      # ta-DA
chord(cm, [62, 66, 69, 74, 78, 86], D_ - cm + 0.4, 0.07, 0.25, 1.2); blips(cm + 0.02, [86, 90, 93, 98], 0.05, 0.06)

mix = reverb(out, SR, 1.2, 0.14)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('music RMS per beat (dB):', ' '.join(f'{i}:{db(mix[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
