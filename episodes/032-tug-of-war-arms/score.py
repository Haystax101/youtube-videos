"""Original chiptune score for "Two men lost their arms in a tug of war" (music arm: chiptune). Bright, festive and
upbeat, dramatic at the snap, warm at the end: band-limited pulse leads and arpeggios, a triangle bass (additive
synthesis, tonal only, no noise) and drums from the GeneralUser GS soundfont, as 030-ship-frozen-ice. Every cue is keyed
to the narration's word times (WT), so it follows the Chatterbox voice when timeline.json is replaced: just re-run.
A FESTIVAL motif in C major pentatonic (C D E G E D C . A C D E D) carries the story: the party, the pull, the payoff.
HOOK: a quick bright arp, a crunchy hit on "lost" (the snap in the cold open), a falling pulse sweep on "arms", a tense
A-minor pulse to "war", then a turn to C major on "then" with sparkle blips on "sewn" and a landing chord on "on".
PARTY (1997): a stab and chime on "nineteen", a pentatonic sparkle on "Taipei", the festive groove with the motif from
"party", a little run on "river".
TUG EVENT: a fanfare on "tug of war", a swelling many-voice arp on "sixteen hundred", a stab on "rope".
YANG AND CHEN: a light bouncy groove with name blips on "Yang" and "Chen", giggling staccato blips on "laughing".
THE PULL: the music stops on "whistle" (the referee's whistle in the mix), then a heave pulse from "heaves": a rising
arpeggio climbing a semitone per bar, a snare roll and a held rising lead through "stretches tighter and tighter";
a HARD STOP at the end of the last "tighter" and near-silence (one thin, very quiet high note) until "crack".
SNAP: a huge hit on "crack", a stab on "snaps", a frantic A-minor groove with a falling sweep on "ripped", stab on "off".
RUSH: a tense D-minor drive, a two-note siren wail on the lead, stabs on "forty two" and "hurt", a lift on "hospital".
MYSTERY: near-silence, a two-note question, a stab on "tear", a riser into "You see".
EXPLAINER: a curious bouncy F/C groove: a stretching up-sweep on "stretches", a boing on "rubber band", a climbing arp on
"pour their strength", a hit on "breaks" and a fast down-sweep on "flies back", a stab on "once".
SLINGSHOT: a slow rising sweep from "pulling back" (the band drawn), a pause on "then", a whoosh down-sweep and a pop
chord on "letting go".
SURGERY: a hopeful clockwork cue: tick blips in sixteenths that speed up from "seven hours", a warm pad, a lift on
"use back".
PAYOFF: a build from "party", a hit on "Taiwan", the motif grand from "ended", a hit on "arms back too".
CTA: the drums drop, the motif soft under the question, a ta-da button on "again" ringing over the 0.3 s tail.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
import sys, json, os, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000
here = sys.argv[1]
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def WT(bi, word, n=1, end=False):
    """word time; a word the voice timeline spells differently falls back to its share of the beat (never a crash)"""
    c = 0; ws = B[bi]['words']
    for w in ws:
        if w['w'].strip('.,!?:;"').lower() == word.lower():
            c += 1
            if c == n: return w['e'] if end else w['s']
    print(f'score: WARNING word {word!r} (n={n}) not in beat {bi}; using the beat start', file=sys.stderr)
    return ws[0]['s']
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
def sweep(t, k0, k1, dur, g, kind='pulse', duty=0.25, curve=1.0):   # a pitch glide (stretch, boing, whoosh-down)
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
def hit(t, g=1.0, low=36, crash=True):
    timp(t, low, 125, 0.9, 0.8 * g); put(t, F.note(HIT, low + 12, 115, 0.5) * 0.3 * g) if t >= 0 else None
    for k in (low + 12, low + 19, low + 24): note(t, 'pulse', k + 12, 0.4, 0.08 * g, 0.25)
    note(t, 'tri', low, 0.9, 0.4 * g); kick(t, 0.8 * g)
    if crash: drum(t, CRASH, 105, 0.3 * g, 1.4)
def roll(a, b, g=1.0, v0=50, v1=120):
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); drum(t, SNARE, v0 + (v1 - v0) * f, (0.12 + 0.3 * f) * g, 0.1); t += 0.07 - 0.03 * f
def env_ab(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
BPM = 140; beat = 60 / BPM
def groove(a, b, prog, g=1.0, drums=True, arp=True, duty=0.125, hats=True, bass8=False, snr=True, claps=False, bar=8):
    """triangle bass on the beat (eighths if bass8), pulse arpeggio in eighths, kick 1+3, snare 2+4, off-beat hats"""
    t = a; i = 0
    while t < b - 0.05:
        ch = prog[(i // bar) % len(prog)]; e = env_ab(t, a, b)
        if i % 2 == 0 or bass8: note(t, 'tri', ch[0] - 12 + (12 if bass8 and i % 2 else 0), beat * (0.45 if bass8 else 0.9), 0.34 * g * e)
        if arp: note(t, 'pulse', [ch[0], ch[1], ch[2], ch[1]][i % 4] + 12, beat / 2 * 0.8, 0.07 * g * e, duty)
        if drums:
            if i % 4 == 0: kick(t, 0.8 * g * e)
            if i % 4 == 2 and snr: snare(t, 0.7 * g * e)
            if claps and i % 4 == 2: clap(t, g * e)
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
C = [48, 52, 55]; G = [43, 47, 50]; Am = [45, 48, 52]; F_ = [41, 45, 48]; Dm = [50, 53, 57]; E_ = [40, 44, 47]
Bb = [46, 50, 53]; Em = [40, 43, 47]
FEST = [72, 74, 76, 79, 76, 74, 72, 0, 69, 72, 74, 76, 74, 0, 0, 0]          # C D E G E D C . A C D E D
FESTm = [69, 71, 72, 76, 72, 71, 69, 0, 64, 69, 71, 72, 71, 0, 0, 0]         # its A-minor shadow
S_ = lambda i: B[i]['start'] - 0.05
E = lambda i: B[i]['words'][-1]['e']

# ---- HOOK: bright arp, crunchy hit on "lost" (the cold-open snap), falling sweep on "arms", tense pulse, turn on "then"
lo, ar, tg, wr, th, sw, on = WT(0, 'lost'), WT(0, 'arms'), WT(0, 'tug'), WT(0, 'war'), WT(0, 'then'), WT(0, 'sewn'), WT(0, 'on')
blips(0.03, [60, 64, 67, 72, 76, 79], 0.06, 0.07)
note(0.03, 'tri', 45, lo, 0.3, decay=0.6)
hit(lo, 1.1, 33); chord(lo, [57, 60, 63, 69], 0.5, 0.06, 0.5)                       # crunchy diminished stab
sweep(ar, 88, 64, 0.45, 0.07, duty=0.25, curve=0.7)                                  # the arm flying off
groove(ar + 0.35, th - 0.04, [Am, E_], 0.8, bass8=True, hats=True, bar=4)
tune(tg, [69, 72, 71, 68], (wr - tg + 0.2) / 4, 0.09, th)
hit(th, 0.6, 36, crash=False); chord(th, [60, 64, 67, 72], 0.5, 0.05, 0.25)
groove(th + 0.05, on - 0.02, [F_, G], 0.85, bar=4)
blips(sw, [84, 88, 91, 96], 0.05, 0.07, echo=1)
hit(on, 0.9, 36); chord(on, [60, 64, 67, 72, 76], S_(1) - on + 0.5, 0.05, 0.25, 1.2)
# ---- PARTY (1997): stab + chime on "nineteen", pentatonic sparkle on "Taipei", the festive groove + motif from "party"
nt, tp, pt, rv = WT(1, 'nineteen'), WT(1, 'taipei'), WT(1, 'party'), WT(1, 'river')
chord(nt, [64, 67, 72], 0.35, 0.06, 0.25); timp(nt, 36, 110, 0.5, 0.4); note(nt + 0.02, 'pulse', 96, 0.4, 0.05, 0.125)
groove(nt + 0.4, S_(3), [C, Am, F_, G], 0.9, claps=True)
blips(tp, [72, 74, 76, 79, 81, 84], 0.055, 0.07, echo=1)
tune(WT(1, 'whole'), FEST[:8], beat / 2, 0.11, pt)
tune(pt, FEST, beat / 2, 0.12, S_(2) + 0.3)
blips(rv, [79, 81, 84, 86, 88], 0.05, 0.06)
# ---- TUG EVENT: fanfare on "tug of war", swelling arp on "sixteen hundred", a stab on "rope"
tg2, wr2, sx, rp2 = WT(2, 'tug'), WT(2, 'war'), WT(2, 'sixteen'), WT(2, 'rope')
tune(WT(2, 'big'), [67, 0, 67, 72], beat / 2, 0.1, tg2)
chord(tg2, [67, 72, 76], 0.25, 0.06, 0.25); chord(wr2, [72, 76, 79, 84], 0.5, 0.07, 0.25); drum(wr2, CRASH, 100, 0.2, 1.0)
for j in range(int((rp2 - sx) / 0.07)):   # the swell: everyone picking up the rope
    k = [72, 76, 79, 84, 88, 91][j % 6] - (12 if j < 8 else 0); note(sx + j * 0.07, 'pulse', k, 0.09, 0.03 + 0.05 * j / max(1, (rp2 - sx) / 0.07), 0.125)
hit(rp2, 0.7, 36, crash=False); chord(rp2, [60, 64, 67, 72], 0.4, 0.06, 0.25)
# ---- YANG AND CHEN: name blips, giggles on "laughing"
yg, ch_, lg, fr = WT(3, 'yang'), WT(3, 'chen'), WT(3, 'laughing'), WT(3, 'friends')
note(yg, 'pulse', 79, 0.15, 0.1, 0.25); note(yg + 0.12, 'pulse', 84, 0.2, 0.1, 0.25)
note(ch_, 'pulse', 81, 0.15, 0.1, 0.25); note(ch_ + 0.12, 'pulse', 86, 0.2, 0.1, 0.25)
groove(S_(3), WT(4, 'whistle') - 0.08, [F_, C, G, C], 0.8, duty=0.25)
blips(lg, [88, 84, 88, 84, 86, 81], 0.075, 0.07, duty=0.5)
tune(fr, [76, 79, 84], 0.12, 0.08)
# ---- THE PULL: stop on "whistle"; heave pulse from "heaves", rising arp, snare roll, HARD STOP after "tighter", near-silence
wh, hv, st_, tt2, ck = WT(4, 'whistle'), WT(4, 'heaves'), WT(4, 'stretches'), WT(4, 'tighter', 2, end=True), WT(5, 'crack')
note(WT(4, 'blows') + 0.3, 'tri', 33, hv - WT(4, 'blows') - 0.3, 0.3, decay=0.3)          # a held low breath
timp(WT(4, 'everyone'), 33, 100, 0.4, 0.4)
t = hv; i = 0
while t < tt2 - 0.05:   # every bar a semitone higher: the strain
    f = (t - hv) / max(0.1, tt2 - hv); up = int(f * 6); root = 45 + up
    if i % 2 == 0: note(t, 'tri', root - 12, beat * 0.45, 0.4)
    note(t, 'pulse', [root, root + 3, root + 7, root + 12][i % 4] + 12, beat / 2 * 0.7, 0.06 + 0.05 * f, 0.125)
    if i % 4 == 0: kick(t, 0.9); timp(t, root - 12, 110, 0.3, 0.35)
    if i % 4 == 2: clap(t, 0.8)
    t += beat / 2; i += 1
for j, w_ in enumerate(('heaves', 'rope', 'stretches')): chord(WT(4, w_), [57 + 2 * j, 64 + 2 * j], 0.3, 0.05, 0.25)
sweep(st_, 69, 81, tt2 - st_, 0.07, 'pulse', 0.25)                                    # the held, rising lead
roll(st_, tt2, 0.6, 40, 122)
# near-silence: a single thin, very quiet high note from the stop to the crack
note(tt2 + 0.05, 'pulse', 93, ck - tt2 - 0.1, 0.012, 0.125, decay=0.2)
# ---- SNAP: huge hit on "crack", stab on "snaps", frantic A-minor groove, falling sweep on "ripped", stab on "off"
sn, rpd, off = WT(5, 'snaps'), WT(5, 'ripped'), WT(5, 'off')
hit(ck, 1.6, 33); chord(ck, [45, 51, 57, 63, 69], 0.7, 0.07, 0.5); sweep(ck + 0.05, 96, 60, 0.6, 0.06, curve=0.5)
hit(sn, 0.9, 33, crash=False); chord(sn, [57, 60, 63, 66], 0.3, 0.06, 0.5)
groove(sn + 0.3, S_(6), [Am, F_, E_, Am], 0.85, bass8=True, bar=4)
tune(WT(5, 'both'), FESTm[:7], beat / 4, 0.08, rpd)
sweep(rpd, 84, 60, 0.45, 0.08, curve=0.6)
hit(off, 1.0, 33); chord(off, [57, 60, 64, 69], 0.4, 0.06, 0.25)
# ---- RUSH: tense D-minor drive, siren wail on the lead, stabs on "forty two" and "hurt", lift on "hospital"
fo, hu, rs, hs = WT(6, 'forty'), WT(6, 'hurt'), WT(6, 'rescuers'), WT(6, 'hospital')
chord(fo, [50, 53, 57, 62], 0.3, 0.06, 0.25); timp(fo, 38, 110, 0.4, 0.45); chord(WT(6, 'two'), [50, 53, 57, 62], 0.3, 0.06, 0.25)
hit(hu, 0.7, 38, crash=False)
groove(rs - 0.05, E(6) + 0.1, [Dm, Bb, C, Am], 0.9, bass8=True, bar=4)
t = rs; j = 0
while t < hs - 0.1: note(t, 'pulse', [81, 77][j % 2], 0.32, 0.045, 0.25, decay=0.5); t += 0.34; j += 1   # the wail
chord(hs, [62, 65, 69, 74], 0.6, 0.06, 0.25); drum(hs, CRASH, 95, 0.2, 1.0)
# ---- MYSTERY: near-silence, a two-note question, stab on "tear", a riser into "You see"
so, te, ys = WT(7, 'so'), WT(7, 'tear'), WT(8, 'see')
note(so, 'tri', 41, te - so, 0.25, decay=0.4)
note(so + 0.1, 'pulse', 76, 0.25, 0.07, 0.25); note(so + 0.45, 'pulse', 80, 0.5, 0.07, 0.25)
note(WT(7, 'rope'), 'pulse', 72, 0.15, 0.04, 0.5); note(WT(7, 'people'), 'pulse', 74, 0.15, 0.04, 0.5)
chord(te, [56, 62, 68], 0.35, 0.06, 0.5); timp(te, 40, 105, 0.4, 0.4)
note(WT(7, 'arm'), 'pulse', 83, 0.4, 0.05, 0.25)
sweep(WT(7, 'arm') + 0.2, 60, 84, ys - WT(7, 'arm') - 0.2, 0.05, curve=1.5); roll(ys - 0.5, ys - 0.02, 0.35, 40, 100)
# ---- EXPLAINER: curious bouncy groove, stretch up-sweep, boing on "rubber band", climbing arp on "pour", hit on "breaks"
yu, ny, st8, rb, bd, px, pr, br, fl, oc = (WT(8, 'you'), WT(8, 'nylon'), WT(8, 'stretches'), WT(8, 'rubber'), WT(8, 'band'),
    WT(8, 'sixteen'), WT(8, 'pour'), WT(8, 'breaks'), WT(8, 'flies'), WT(8, 'once'))
hit(yu, 0.5, 41, crash=False)
groove(ys + 0.2, pr - 0.05, [F_, C, F_, G], 0.8, duty=0.25, snr=True, hats=True, bar=4)
tune(ny, [72, 0, 74, 76, 0, 72], beat / 2, 0.07, st8)
sweep(st8, 65, 79, 0.5, 0.07, curve=1.3)
sweep(rb, 67, 79, 0.15, 0.08); sweep(rb + 0.15, 79, 72, 0.12, 0.08); sweep(bd, 76, 64, 0.3, 0.08, 'tri')   # boing
note(px, 'pulse', 72, 0.12, 0.06); note(WT(8, 'hundred'), 'pulse', 74, 0.12, 0.06); note(WT(8, 'people'), 'pulse', 76, 0.12, 0.06)
t = pr; j = 0; ks = [60, 64, 67, 72, 76, 79, 84, 88, 91]
while t < br - 0.12:   # the energy pouring in: an arp that climbs and gets louder
    f = (t - pr) / max(0.1, br - pr); note(t, 'pulse', ks[j % 9] + int(f * 5), 0.08, 0.04 + 0.06 * f, 0.125)
    if j % 4 == 0: note(t, 'tri', 41 + int(f * 7), 0.3, 0.35); kick(t, 0.6)
    t += 0.075; j += 1
roll(br - 0.6, br - 0.02, 0.4, 50, 115)
hit(br, 1.2, 36); sweep(fl, 96, 55, max(0.2, oc - fl), 0.08, curve=0.5)
hit(oc, 0.8, 36, crash=False); chord(oc, [60, 65, 69, 72], 0.4, 0.06, 0.25)
# ---- SLINGSHOT: slow rising sweep from "pulling back", a held pause on "then", down-sweep + pop chord on "letting go"
tw, pl, th9, lt, go = WT(9, 'town'), WT(9, 'pulling'), WT(9, 'then'), WT(9, 'letting'), WT(9, 'go')
groove(WT(9, 'like') - 0.05, pl, [F_, G], 0.7, duty=0.25, snr=False, bar=4)
tune(tw, [72, 74, 76], beat / 2, 0.07, pl)
sweep(pl, 55, 72, th9 - pl, 0.06, 'tri', curve=1.2); sweep(pl, 67, 84, th9 - pl, 0.04, 'pulse', 0.25, 1.2)
roll(pl, th9 - 0.05, 0.35, 30, 90)
note(th9, 'pulse', 84, lt - th9, 0.04, 0.125, decay=0.3)                             # the held breath
sweep(lt, 96, 60, 0.45, 0.08, curve=0.5); hit(go, 1.2, 36); chord(go, [60, 64, 67, 72, 76, 79], 0.6, 0.06, 0.25)
blips(go + 0.15, [84, 88, 91, 96], 0.05, 0.05)
# ---- SURGERY: clockwork tick blips that speed up from "seven hours", a warm pad, a lift on "use back"
sg, sv, ex, us = WT(10, 'surgeons'), WT(10, 'seven'), WT(10, 'expect'), WT(10, 'use')
note(sg, 'tri', 41, 1.0, 0.35, decay=0.8); chord(sg, [65, 69, 72], 0.8, 0.04, 0.5, 0.8)
t = sg + 0.2; i = 0
while t < ex - 0.05:   # tick blips: steady, then accelerating through "seven hours sewing"
    f = np.clip((t - sv) / max(0.1, ex - sv), 0, 1); note(t, 'pulse', 96 if i % 2 == 0 else 91, 0.03, 0.05, 0.5, decay=8)
    t += beat / 2 * (1 - 0.6 * f); i += 1
t = sg + 0.2; i = 0
while t < E(10) + 0.2:   # a warm pad of soft pulse chords + triangle bass
    ch = [F_, C, Dm, G][(i // 2) % 4]; e = env_ab(t, sg, E(10) + 0.2, 0.3)
    chord(t, [k + 24 for k in ch], beat * 2.0, 0.025 * e, 0.5, 0.5); note(t, 'tri', ch[0] - 12, beat * 1.8, 0.3 * e, decay=0.6)
    if t > ex: kick(t, 0.5 * e)
    t += beat * 2; i += 1
tune(ex, [72, 74, 76, 79, 81, 79], beat / 2, 0.08, us)
chord(us, [64, 67, 72, 76], 0.7, 0.06, 0.25); blips(us + 0.1, [84, 88, 91, 96], 0.06, 0.06, echo=1)
# ---- PAYOFF: a build from "party", hit on "Taiwan", the motif grand from "ended", hit on "arms back too"
p11, tw11, en, am, too = WT(11, 'party'), WT(11, 'taiwan'), WT(11, 'ended'), WT(11, 'arms'), WT(11, 'too')
groove(S_(11), tw11, [F_, G], 0.8, claps=False, bar=4); roll(p11, tw11 - 0.02, 0.45, 40, 115)
hit(tw11, 1.1, 36); groove(tw11 + 0.05, S_(12) - 0.02, [C, Am, F_, G], 1.0, claps=True)
tune(tw11 + 0.05, FEST[:8], beat / 2, 0.12, en)
tune(en, FEST + FEST, beat / 2, 0.14, too)
tune(en, [k + 12 if k else 0 for k in FEST + FEST], beat / 2, 0.05, too, 0.125)
hit(too, 1.2, 36); chord(too, [60, 64, 67, 72, 76], 0.6, 0.06, 0.25); blips(too + 0.05, [84, 88, 91, 96, 100], 0.05, 0.06, echo=1)
# ---- CTA: drums drop, the motif soft under the question, a ta-da button on "again"
wo, ag = WT(12, 'would'), WT(12, 'again')
t = wo; i = 0
while t < ag - 0.05:
    ch = [F_, G][(i // 4) % 2]; note(t, 'tri', ch[0] - 12, beat * 0.9, 0.25); note(t, 'pulse', [ch[0], ch[1], ch[2], ch[1]][i % 4] + 24, beat / 2 * 0.7, 0.04, 0.125)
    t += beat / 2; i += 1
tune(wo, [79, 76, 74, 72, 74, 76], beat / 2, 0.07, ag)
note(ag - 0.18, 'pulse', 79, 0.12, 0.1, 0.25); hit(ag, 1.1, 36)                       # ta-DA
chord(ag, [60, 64, 67, 72, 76, 84], D_ - ag + 0.4, 0.07, 0.25, 1.2); blips(ag + 0.02, [84, 88, 91, 96], 0.05, 0.06)

mix = reverb(out, SR, 1.2, 0.14)[: int(T_END * SR)]
k = int(0.25 * SR); e0 = int(D_ * SR); mix[max(0, e0 - k):e0] *= np.linspace(1, 0.4, min(k, e0))   # ring out over the tail
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
