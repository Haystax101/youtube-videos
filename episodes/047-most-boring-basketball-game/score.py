"""Original SUSPENSE score for "This goalie refused to play without a mask" (045, music arm: suspense). A tense D-minor
hockey thriller (96 BPM: a spiccato cello ostinato, low pizz, woodblock ticks, a sine sub drone, tremolo strings, timpani)
carrying the MASK MOTIF (D F E A, a tight minor question; in D major D F# E A . D' it becomes the triumph), GeneralUser GS
soundfont as 029-043, over tone-built parts (additive sines only, never noise). Every cue is keyed to the narration's word
times (WT), so it follows the Chatterbox voice when timeline.json is replaced: just re-run. A word the voice spells
differently falls back to a prefix match, then its beat's start, with a warning, never a crash.
LOOP (045 trial: the Short loops): the score opens on a hit at t=0 and its last bar, a timpani + snare crescendo on the
dominant (A7) whose grid is counted back from the video's end, lands exactly on the end, so the end flows into the hook's
first downbeat. No fade-out at the end.
HOOK: a hit at 0 (the glove save), the ostinato, a stab on "puck", a tremolo swell into a hit on "face".
1950s: the ostinato lighter, the motif on horn from "nineteen", a sly muted trumpet on "mask", a falling xylophone on "scared".
PLANTE: a hopeful lift (Bb - F), the motif on horn, a glock on "best", a hush pad on "only in practice".
1959: the ostinato drives into sixteenths from "november", a snare roll and timpani roll from "slap", a big HIT on "smashes".
NOSE: a low dissonant tremolo, a sour falling cello, a soft pulse (respectful, nothing scary).
NO BACKUP: the tense pizz pulse, a stab on "backup", a determined horn line from "go back", a hit on "mask".
BLAKE: low brass cluster stabs on "furious", a resigned falling bassoon on "gives in", a pizz clock-tick on "until the cut heals".
RETURN: a rising build from "skates", a hush on "stares", then the D-major TRIUMPH on "wins" (hit, brass motif).
STREAK: the full triumphant groove (drums, timpani, brass motif, choir), a crash on "eighteen", a button on "loss".
MYSTERY: cut to a suspended pad, a celesta question on "gone", near-silence before "You see".
SEE: a ticking suspense pulse that builds, a low note on "hides", a stab on "off".
ANALOGY: a comic pizz / xylophone / tuba plod, a bassoon plonk on "down".
LOSS: a sour cluster hit on "loses", a trombone wah-wah-waah on "three nil", a determined horn climb and a warm button on "good".
EVERY GOALIE: a climbing march (the motif in D major on brass), a crash on "every", a bright chord on "one".
LOOP: "Today": a warm modern D-major swell; "Back then": the D-minor ostinato returns, grid counted back from the end, a
timpani + snare crescendo on A7 to the very last sample -> the hook's hit at t=0.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav"""
import sys, json, os, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000
here = sys.argv[1]
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
def _w(s): return s.replace('’', "'").replace('-', '').strip('.,!?:;"“”').lower()
def WT(bi, word, n=1, end=False):
    """word time; a word the voice timeline spells differently falls back to a prefix match, then the beat start"""
    ws = B[bi]['words']
    for exact in (True, False):
        c = 0
        for w in ws:
            x = _w(w['w'])
            if x == word.lower() or (not exact and len(word) >= 4 and x.startswith(word.lower()[:5])):
                c += 1
                if c == n: return w['e'] if end else w['s']
    print(f'score: WARNING word {word!r} (n={n}) not in beat {bi}; using the beat start', file=sys.stderr)
    return ws[0]['s']
D_ = B[-1]['words'][-1]['e'] + 0.3   # the video ends 0.3 s after the last word
T_END = D_ + 3.0   # writes past the end ring out and wrap onto the start (loop)
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR))
PIANO, CELESTA, GLOCK, VIB, MARIMBA, XYL, HARP, STR, TREM, PIZZ, CELLO, CBASS = 0, 8, 9, 11, 12, 13, 46, 48, 44, 45, 42, 43
TPT, TBN, TUBA, MTPT, HORN, BRASS, SBRASS, TIMP, HIT, CHOIR = 56, 57, 58, 59, 60, 61, 62, 47, 55, 52
FLUTE, BSN, OBOE = 73, 70, 68
TRIM = {PIANO: 0.15, HARP: 0.18, MARIMBA: 0.18, CHOIR: 0.35, TREM: 2.0, PIZZ: 2.2, GLOCK: 2.5, XYL: 0.9, HORN: 0.6,
        CELLO: 0.6, CBASS: 0.3, FLUTE: 0.7, BSN: 0.8, TUBA: 0.6, MTPT: 0.8, OBOE: 0.7}
SNARE, CRASH, BDRUM, HAT, RIDE, TAMB, SPLASH_, WOOD, TOM, LTOM = 38, 49, 36, 42, 51, 54, 55, 76, 45, 41   # GM percussion
def note(prog, key, vel, dur, bank=0): return F.note(prog, int(key), int(np.clip(vel, 1, 127)), dur, bank=bank)
def put(t, a, g=1.0):
    if t < 0 or t > T_END: return
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s] * g
def n(t, prog, key, vel, dur, g=1.0, bank=0): put(t, note(prog, key, vel, max(0.05, dur), bank), g * (TRIM.get(prog, 1.0) if not bank else 1.0))
def d(t, key, vel=100, g=1.0, dur=0.3): n(t, 0, key, vel, dur, g, bank=128)
def env(t, a, b, f=0.15): return float(np.clip(min((t - a) / f + 1, (b - t) / f + 1), 0, 1))
def hit(t, g=1.0, low=26, crash=True):   # an epic hit: timpani, orchestra hit, kick, crash
    n(t, TIMP, low + 12, 125, 0.9, 0.9 * g); n(t, HIT, low + 24, 105, 0.6, 0.3 * g); d(t, BDRUM, 125, 0.9 * g, 0.6)
    if crash: d(t, CRASH, 110, 0.45 * g, 1.6)
def chord(t, prog, keys, vel, dur, g):
    for k in keys: n(t, prog, k, vel, dur, g)
def run(a, keys, step, prog, g=1.0, vel=100, b=1e9, hold=1.5):
    for j, k in enumerate(keys):
        if k and a + j * step < b - 0.03: n(a + j * step, prog, k, vel, step * hold, g)
def troll(a, b, key, g=1.0, v0=60, v1=122):   # timpani roll crescendo
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); n(t, TIMP, key, v0 + (v1 - v0) * f, 0.2, (0.2 + 0.5 * f) * g); t += 0.075
def sroll(a, b, g=1.0, v0=50, v1=120):   # snare roll crescendo
    t = a
    while t < b - 0.02:
        f = (t - a) / max(0.01, b - a); d(t, SNARE, v0 + (v1 - v0) * f, (0.25 + 0.7 * f) * g, 0.1); t += 0.06
def gliss(a, b, lo, hi, prog=HARP, g=0.5, scale=(0, 2, 4, 5, 7, 9, 11), down=False, root=2):   # D major glissando
    ks = [root + 12 * o + s for o in range(10) for s in scale if lo <= root + 12 * o + s <= hi]
    if down: ks = ks[::-1]
    st = (b - a) / max(1, len(ks))
    for j, k in enumerate(ks): n(a + j * st, prog, k, 95, 0.5, g)
mtof = lambda k: 440.0 * 2 ** ((k - 69) / 12)
def riser(a, b, k0, k1, g):   # a tonal riser: three detuned glides swelling in
    if b - a < 0.15: return
    m = int((b - a) * SR); x = np.linspace(0, 1, m); y = np.zeros(m)
    for det in (0, 0.12, -0.12):
        ph = np.cumsum(mtof(k0 + det + (k1 - k0) * x ** 1.6)) / SR; y += sum(np.sin(2 * np.pi * h * ph) / h ** 1.3 for h in range(1, 7))
    put(a, y / 5 * x ** 1.5 * g)
def drone(a, b, key, g=1.0):   # a low sub drone of sine partials with a slow swell
    if b - a < 0.2: return
    t = np.arange(int((b - a) * SR)) / SR; f = mtof(key)
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.003 * f * t) + 0.25 * np.sin(2 * np.pi * 3.0 * f * t + 1)
    e = np.clip(t / 0.6, 0, 1) * np.clip((b - a - t) / 0.4, 0, 1); put(a, y / 1.8 * e * 0.5 * g)
def stab(t, keys, g=1.0, dur=0.35): chord(t, BRASS, keys, 120, dur, 0.3 * g); chord(t, SBRASS, keys, 110, dur, 0.15 * g)
def brass(t, keys, step, g=1.0, b=1e9, hold=1.3, low=True):   # the theme on trumpets + horns (+ trombones an octave down)
    run(t, keys, step, TPT, 0.5 * g, 110, b, hold); run(t, keys, step, HORN, 0.45 * g, 105, b, hold)
    if low: run(t, [k - 12 if k else 0 for k in keys], step, TBN, 0.4 * g, 100, b, hold)
def pad(a, b, keys, g=1.0, prog=STR, vel=78): chord(a, prog, keys, vel, max(0.1, b - a), g)
def choir(a, b, keys, g=1.0): chord(a, CHOIR, keys, 85, max(0.1, b - a), g)
def sneak(a, b, g=1.0, keys=(38, 0, 41, 0, 44, 45, 0, 41)):   # the sly secret bass: staccato pizz, a soft hat
    t = a; i = 0
    while t < b - 0.04:
        k = keys[i % len(keys)]; e = env(t, a, b, 0.15)
        if k: n(t, PIZZ, k + 12, 100, 0.14, 0.5 * g * e)
        if i % 2 == 1: d(t, HAT, 60, 0.3 * g * e, 0.05)
        t += beat / 2; i += 1
S_ = lambda i: B[i]['start'] - 0.05
E__ = lambda i: B[i]['words'][-1]['e']
def epic(a, b, prog, g=1.0, drums=True, strings=True, brass_=True, snare=True):
    """the epic pulse: timpani and kick on 1, snare on 3 (half time), a low tom on the 'and' of 4, a low-string ostinato
    in eighths (root root fifth root), horn / trombone / string chords held per bar"""
    t = a; i = 0; st = beat / 2
    while t < b - 0.04:
        e = env(t, a, b, 0.12); ch = prog[(i // 8) % len(prog)]; p = i % 8
        if drums:
            if p == 0: d(t, BDRUM, 120, 0.8 * g * e, 0.4); n(t, TIMP, ch[0] + 12 if ch[0] < 41 else ch[0], 115, 0.5, 0.55 * g * e)
            if p == 4 and snare: d(t, SNARE, 105, 0.45 * g * e, 0.2)
            if p == 7: d(t, LTOM, 95, 0.35 * g * e, 0.2)
            if p in (2, 6): d(t, RIDE, 70, 0.18 * g * e, 0.3)
        if strings: n(t, CELLO, [ch[0], ch[0], ch[0] + 7, ch[0]][p % 4] + 12, 105 if p % 4 == 0 else 85, st * 0.8, 0.45 * g * e)
        if p == 0:
            dur = min(st * 8, b - t)
            if brass_: chord(t, HORN, [k + 12 for k in ch[1:]], 92, dur, 0.18 * g * e); chord(t, TBN, ch[:2], 90, dur, 0.15 * g * e)
            if strings: chord(t, STR, [k + 12 for k in ch[1:]], 85, dur, 0.14 * g * e)
        t += st; i += 1
BPM = 96; beat = 60 / BPM
# chords: D minor for the suspense, D major for the triumph
Dm = [38, 50, 53, 57]; Bb = [34, 50, 53, 58]; Gm = [43, 50, 55, 58]; A7 = [45, 52, 55, 61]; F_ = [41, 48, 53, 57]
C_ = [36, 48, 52, 55]; Eb = [39, 51, 55, 58]; D = [38, 50, 54, 57]; G = [43, 50, 55, 59]; A = [45, 52, 57, 61]
Bm = [47, 50, 54, 59]; Em = [40, 52, 55, 59]
MOTIF = [62, 65, 64, 57]                 # the mask motif: D F E A (the question)
MOTIF_M = [62, 66, 64, 57, 0, 62, 66, 69, 74, 0, 0, 0]   # in D major, answered: D F# E A . D F# A D' (the triumph)
def ost(a, b, prog, g=1.0, six=False, kick=True, tick=True, cello=True, grid0=None):
    """the suspense ostinato: spiccato cello eighths (root root m3 root 2 root 7 root, or sixteenths), a low pizz on the
    beat, a woodblock tick on the offbeats, a kick on 1 and the 'and' of 3; chords per bar. grid0 anchors the grid (a
    note lands on grid0 + k*step), so a section can be counted back from a fixed point"""
    st = beat / (4 if six else 2); per = 16 if six else 8
    t = a if grid0 is None else grid0 + np.ceil((a - grid0) / st - 1e-6) * st
    i = 0 if grid0 is None else int(round((t - grid0) / st))
    while t < b - 0.02:
        e = env(t, a, b, 0.1); ch = prog[(i // per) % len(prog)]; p = i % per; r = ch[0] + 12 if ch[0] < 43 else ch[0]
        if cello: n(t, CELLO, r + [0, 0, 3, 0, 2, 0, -1, 0][(p if not six else p // 2) % 8] + (0 if p % 2 == 0 or not six else 0), 110 if p % (4 if six else 2) == 0 else 88, st * 0.6, 0.5 * g * e)
        if p % (4 if six else 2) == 0: n(t, PIZZ, r - 12 if r > 40 else r, 105, 0.2, 0.55 * g * e)
        if tick and p % (4 if six else 2) == (2 if six else 1): d(t, WOOD, 70, 0.16 * g * e, 0.08)
        if kick and p in ((0, 10) if six else (0, 5)): d(t, BDRUM, 110, 0.55 * g * e, 0.3)
        if p == 0: chord(t, TREM, [k + 12 for k in ch[1:]], 80, min(st * per, b - t), 0.06 * g * e)
        t += st; i += 1
def sub(a, b, key=26, g=1.0): drone(a, b, key, g)
def question(t, g=1.0):   # the celesta "?": two notes rising a tritone
    n(t, CELESTA, 86, 100, 0.4, 0.45 * g); n(t + 0.28, CELESTA, 92, 100, 0.8, 0.45 * g); n(t, HARP, 62, 85, 0.8, 0.25 * g)
F_LOOP = 0.0   # the hook's downbeat (the glove save lands on the first bar)

# ---- HOOK: a hit at 0, the ostinato, a stab on "puck", a tremolo swell into a hit on "face"
pk0, hd0, br0, fc0 = WT(0, 'puck'), WT(0, 'hard'), WT(0, 'bare'), WT(0, 'face')
hit(F_LOOP + 0.01, 0.9); stab(0.01, [50, 53, 57, 62], 0.8); sub(0.0, S_(1) + 0.3, 26, 0.9)
ost(0.01, S_(1) + 0.1, [Dm, Dm, Bb, A7], 0.9, grid0=0.0)
n(hd0, TIMP, 45, 100, 0.4, 0.4); stab(pk0, [50, 53, 58], 0.7); chord(pk0, TREM, [62, 63, 69], 85, fc0 - pk0, 0.12)
riser(br0 - 0.4, fc0, 57, 69, 0.08); hit(fc0, 1.0); stab(fc0, [50, 57, 62, 65], 0.9)
# ---- 1950s: the ostinato lighter, the motif on horn from "nineteen", a sly muted trumpet on "mask", a falling xylophone
ni1, gl1, ma1, pe1, sc1 = WT(1, 'nineteen'), WT(1, 'goalie'), WT(1, 'mask'), WT(1, 'people'), WT(1, 'scared')
ost(S_(1) + 0.05, ma1 - 0.05, [Dm, Gm, Bb, A7], 0.7, kick=False, grid0=0.0)
run(ni1, MOTIF, beat, HORN, 0.4, 95, ma1); n(gl1, GLOCK, 81, 95, 0.5, 0.2)
pad(ma1 - 0.02, E__(1) + 0.2, [50, 53, 57], 0.1); n(ma1, CBASS, 26, 90, E__(1) - ma1, 0.3)
run(ma1, [69, 0, 70, 69], beat / 2, MTPT, 0.4, 92, sc1); run(sc1, [86, 82, 79, 74, 70, 65], 0.06, XYL, 0.35, 100)
n(sc1 + 0.4, TIMP, 38, 85, 0.5, 0.3)
# ---- PLANTE: a hopeful lift (Bb - F - C - A), the motif on horn, a glock on "best", a hush pad on "only in practice"
ja2, mo2, be2, he2, on2, pr2 = WT(2, 'jacques'), WT(2, 'montreal'), WT(2, 'best'), WT(2, "he's"), WT(2, 'only'), WT(2, 'practice')
ost(S_(2) + 0.05, he2 - 0.05, [Bb, F_, C_, A7], 0.75, kick=True, tick=False, grid0=0.0)
run(ja2, MOTIF + [0, 62, 65, 69], beat / 2, HORN, 0.45, 100, he2); chord(mo2, STR, [65, 69, 74], 85, be2 - mo2 + 0.6, 0.12)
chord(be2, GLOCK, [81, 86, 89], 105, 0.8, 0.3); n(be2, TIMP, 46, 95, 0.4, 0.35)
pad(he2 - 0.03, E__(2) + 0.3, [50, 55, 57], 0.1); n(he2, CBASS, 31, 85, E__(2) - he2, 0.25)
run(on2, [74, 0, 77, 0], beat / 2, PIZZ, 0.35, 95, pr2 + 0.3); n(pr2, CELESTA, 81, 95, 0.6, 0.3)
# ---- 1959: the ostinato drives into sixteenths from "november", snare + timpani roll from "slap", a big HIT on "smashes"
no3, ny3, th3, sl3, sm3, fc3 = WT(3, 'november'), WT(3, 'new'), WT(3, 'three'), WT(3, 'slap'), WT(3, 'smashes'), WT(3, 'face')
n(no3, TIMP, 38, 105, 0.6, 0.45); stab(no3, [50, 53, 57], 0.6); sub(no3, sm3, 26, 0.8)
ost(no3 + 0.02, th3 - 0.02, [Dm, Dm, Bb, A7], 0.85, grid0=0.0); ost(th3, sm3 - 0.03, [Gm, A7], 1.0, six=True, grid0=0.0)
n(ny3, MTPT, 69, 95, 0.5, 0.3); sroll(sl3 - 0.2, sm3, 0.5, 50, 115); troll(sl3 - 0.2, sm3, 45, 0.5, 60, 120)
riser(th3, sm3, 50, 68, 0.1); hit(sm3, 1.25); stab(sm3, [50, 51, 57, 62], 1.0, 0.5); chord(sm3, TREM, [62, 63, 68], 100, E__(3) - sm3 + 0.3, 0.14)
# ---- NOSE: a low dissonant tremolo, a sour falling cello, a soft heartbeat-ish pulse (respectful, nothing scary)
no4, br4, ru4, st4 = WT(4, 'nose'), WT(4, 'breaks'), WT(4, 'rushed'), WT(4, 'stitched')
chord(S_(4), TREM, [50, 51, 56], 80, E__(4) - S_(4) + 0.3, 0.1); n(S_(4), CBASS, 26, 90, E__(4) - S_(4) + 0.3, 0.3)
n(br4, CELLO, 53, 90, 0.4, 0.35); n(br4 + 0.35, CELLO, 52, 85, 0.4, 0.33); n(br4 + 0.7, CELLO, 50, 80, 0.9, 0.3)
t = ru4
while t < E__(4) + 0.2: n(t, TIMP, 38, 80, 0.3, 0.3); d(t, BDRUM, 85, 0.25, 0.2); t += beat
run(st4, [74, 0, 73, 0], beat / 4, PIZZ, 0.35, 90)
# ---- NO BACKUP: the tense pizz pulse, a stab on "backup", a determined horn line from "go back", a hit on "mask"
ba5, so5, co5, go5, bu5, ms5 = WT(5, 'backup'), WT(5, 'so'), WT(5, 'coach'), WT(5, 'go'), WT(5, 'but'), WT(5, 'mask')
ost(S_(5) + 0.03, ms5 - 0.03, [Dm, Bb, Gm, A7], 0.85, grid0=0.0); sub(S_(5), ms5, 26, 0.7)
stab(ba5, [50, 53, 56], 0.8); n(ba5, TIMP, 38, 105, 0.5, 0.4)
run(go5, [57, 62, 65, 0, 69], beat / 2, HORN, 0.45, 105, ms5); troll(bu5, ms5, 45, 0.35, 60, 110)
hit(ms5, 0.8, crash=False); stab(ms5, [50, 57, 62, 65], 0.8)
# ---- BLAKE: low brass cluster stabs on "furious", a resigned falling bassoon on "gives in", a pizz tick on "cut heals"
bl6, fu6, nb6, gv6, ju6, ct6, he6 = WT(6, 'blake'), WT(6, 'furious'), WT(6, 'nobody'), WT(6, 'gives'), WT(6, 'just'), WT(6, 'cut'), WT(6, 'heals')
n(bl6, CBASS, 26, 95, nb6 - bl6, 0.35); chord(fu6, TBN, [38, 39, 45], 115, 0.4, 0.45); chord(fu6 + 0.3, TBN, [38, 39, 45], 110, 0.5, 0.4)
chord(fu6, TUBA, [26], 110, 0.6, 0.5); d(fu6, BDRUM, 115, 0.6, 0.4); n(fu6, TIMP, 38, 115, 0.6, 0.5)
pad(nb6, ju6, [50, 53, 58], 0.1); run(gv6, [62, 60, 58, 57], beat / 2, BSN, 0.5, 90, ju6, 1.4)
t = ju6; i = 0
while t < E__(6) + 0.25: n(t, PIZZ, [74, 69][i % 2], 90, 0.12, 0.3); d(t, WOOD, 60, 0.12, 0.05); t += beat / 2; i += 1
chord(he6, CELESTA, [77, 81], 90, 0.6, 0.25)
# ---- RETURN: a rising build from "skates", a hush on "stares", then the D-major TRIUMPH on "wins"
sk7, pa7, ms7, cr7, st7, mo7, wi7 = (WT(7, 'skates'), WT(7, 'pale'), WT(7, 'mask'), WT(7, 'crowd'), WT(7, 'stares'), WT(7, 'montreal'),
                                     WT(7, 'wins'))
ost(S_(7), cr7 - 0.05, [Dm, Bb, Gm, A7], 0.9, grid0=0.0); riser(sk7, ms7, 50, 62, 0.08)
n(pa7, HORN, 62, 95, 0.5, 0.35); n(ms7, HORN, 65, 100, 0.6, 0.4); n(ms7, TIMP, 45, 100, 0.4, 0.35)
pad(cr7 - 0.03, mo7, [50, 55, 57, 62], 0.12); n(st7, CELESTA, 86, 95, 0.6, 0.35)   # the hush: a suspended pad, a glint
sroll(mo7 - 0.1, wi7, 0.5, 50, 118); troll(mo7 - 0.1, wi7, 45, 0.45, 60, 120)
hit(wi7, 1.2); stab(wi7, [50, 57, 62, 66], 1.0); brass(wi7 + 0.05, MOTIF_M[:9], beat / 2, 0.8, S_(8) + 0.25)
# ---- STREAK: the full triumphant groove, a crash on "eighteen", a button on "loss"
th8, kp8, ei8, ga8, lo8 = WT(8, 'then'), WT(8, 'keep'), WT(8, 'eighteen'), WT(8, 'games'), WT(8, 'loss')
epic(th8 - 0.03, E__(8) + 0.1, [D, G, Bm, A], 1.1); choir(kp8, E__(8) + 0.2, [62, 66, 69], 0.3)
brass(kp8, [69, 71, 74, 0, 78, 76, 74], beat / 2, 0.8, ei8 - 0.02); hit(ei8, 1.1); stab(ei8, [50, 57, 62, 66, 69])
gliss(ei8, ei8 + 0.5, 62, 93, g=0.3, root=2); brass(ga8, [74, 0, 78, 81], beat / 2, 0.7, lo8)
hit(lo8, 0.9, crash=False); chord(lo8, BRASS, [62, 66, 69, 74], 115, 0.45, 0.35); chord(lo8, GLOCK, [86, 90, 93], 105, 0.8, 0.3)
# ---- MYSTERY: cut to a suspended pad, a celesta question on "gone", near-silence before "You see"
so9, wi9, co9, ms9, go9 = WT(9, 'so'), WT(9, 'winning'), WT(9, 'coach'), WT(9, 'mask'), WT(9, 'gone')
pad(so9 - 0.02, E__(9) - 0.05, [50, 55, 57, 62], 0.11); n(so9, CBASS, 26, 85, E__(9) - so9, 0.28)
run(wi9, [74, 0, 77, 0, 74, 0], beat / 2, PIZZ, 0.33, 95, ms9); n(co9, MTPT, 69, 85, 0.4, 0.3); question(go9, 1.0)
# near-silence: nothing is written from the end of the question to "see"
# ---- SEE: a ticking suspense pulse that builds, a low note on "hides", a piano on "march", a stab on "off"
ys, hd10, pk10, ft10, on10, mr10, mk10, of10 = (WT(10, 'see'), WT(10, 'hides'), WT(10, 'puck'), WT(10, 'feet'), WT(10, 'one'),
                                               WT(10, 'march'), WT(10, 'makes'), WT(10, 'off'))
n(ys, CBASS, 26, 100, 1.2, 0.4); n(ys, PIANO, 38, 95, 1.2, 0.5)
t = ys + beat; i = 0
while t < of10 - 0.03:   # a clock-tick pulse: pizz + woodblock, growing, the cello joining from "one"
    f = (t - ys) / max(0.1, of10 - ys); d(t, WOOD, 75, 0.12 + 0.12 * f, 0.06)
    if i % 2 == 0: n(t, PIZZ, [50, 53, 50, 51][(i // 2) % 4], 95, 0.15, 0.25 + 0.2 * f)
    if t > on10 and i % 2 == 0: n(t, CELLO, 50, 100, beat * 0.4, 0.3 * f)
    t += beat / 2; i += 1
chord(hd10, TREM, [50, 51], 85, ft10 - hd10 + 0.3, 0.12); n(pk10, VIB, 74, 90, 0.5, 0.3)
n(mr10, PIANO, 62, 100, 0.8, 0.45); n(mr10, PIANO, 50, 95, 0.8, 0.4); troll(mk10, of10, 38, 0.35, 50, 110)
stab(of10, [50, 53, 56], 0.8); n(of10, TIMP, 38, 110, 0.6, 0.45)
# ---- ANALOGY: a comic pizz / xylophone / tuba plod, a bassoon plonk on "down"
bu11, ha11, sl11, dn11 = WT(11, 'builder'), WT(11, 'hard'), WT(11, 'slowing'), WT(11, 'down')
t = S_(11) + 0.05; i = 0
while t < dn11 - 0.03:   # oom (tuba) - pah (pizz + xylophone)
    ch = [F_, C_, F_, C_][(i // 2) % 4]; e = env(t, S_(11), dn11, 0.2)
    if i % 2 == 0: n(t, TUBA, ch[0], 100, beat * 0.4, 0.45 * e)
    else: chord(t, PIZZ, [ch[1] + 12, ch[2] + 12], 95, 0.15, 0.3 * e); n(t, XYL, ch[3] + 24, 95, 0.12, 0.25 * e)
    t += beat / 2; i += 1
n(bu11, GLOCK, 81, 95, 0.4, 0.25); chord(ha11, XYL, [77, 81], 100, 0.2, 0.3)
run(sl11, [72, 70, 69, 67, 65], 0.1, BSN, 0.4, 95, dn11); n(dn11, BSN, 41, 105, 0.7, 0.55); n(dn11, TUBA, 29, 105, 0.7, 0.4)
# ---- LOSS: a sour cluster hit on "loses", a trombone wah-wah-waah on "three nil", a determined climb, a warm button on "good"
ni12, lo12, th12, nl12, ms12, st12, bk12, gd12 = (WT(12, 'night'), WT(12, 'loses'), WT(12, 'three'), WT(12, 'nil'), WT(12, 'mask'),
                                                  WT(12, 'straight'), WT(12, 'back'), WT(12, 'good'))
ost(S_(12) + 0.03, lo12 - 0.03, [Dm, A7], 0.8, grid0=0.0)
hit(lo12, 0.9, crash=False); stab(lo12, [50, 51, 56, 57], 0.9, 0.6); chord(lo12, TREM, [62, 63], 90, ms12 - lo12, 0.12)
n(th12, TBN, 50, 100, 0.3, 0.45); n(th12 + 0.27, TBN, 49, 95, 0.3, 0.42); n(nl12, TBN, 48, 95, 0.4, 0.42); n(nl12 + 0.35, TBN, 47, 90, 0.8, 0.4)
troll(ms12, bk12, 45, 0.35, 60, 110); run(ms12, [57, 62, 65, 69], (bk12 - ms12) / 4, HORN, 0.45, 105, bk12)
hit(bk12, 0.8, crash=False); chord(bk12, STR, [62, 65, 69], 100, gd12 - bk12, 0.14)
chord(gd12, HORN, [62, 66, 69], 105, 1.0, 0.4); chord(gd12, TBN, [38, 50], 100, 1.0, 0.35); n(gd12, TIMP, 38, 100, 0.6, 0.4)
chord(gd12, STR, [62, 66, 69, 74], 95, S_(13) - gd12 + 0.25, 0.14)
# ---- EVERY GOALIE: a climbing march (the motif in D major on brass), a crash on "every", a bright chord on "one"
wi13, ye13, ev13, lg13, on13 = WT(13, 'within'), WT(13, 'years'), WT(13, 'every'), WT(13, 'league'), WT(13, 'one')
epic(S_(13) + 0.03, on13 - 0.03, [D, Bm, G, A], 0.95, brass_=False)
brass(wi13, MOTIF_M[:4] + [0] + [64, 66, 69], beat / 2, 0.7, ev13 - 0.02); hit(ev13, 0.9); stab(ev13, [50, 57, 62, 66])
brass(ev13 + 0.05, [69, 71, 74, 0, 76, 78], (on13 - ev13 - 0.05) / 6, 0.7, on13 - 0.02); sroll(lg13 - 0.1, on13, 0.35, 50, 110)
hit(on13, 1.0); stab(on13, [50, 57, 62, 66, 69]); chord(on13, STR, [66, 69, 74, 78], 105, 0.8, 0.16)
# ---- LOOP: "Today" warm modern D major; "Back then" the D-minor ostinato returns, grid counted back from the video's end,
# a timpani + snare crescendo on A7 to the last sample -> the hook's hit at t=0 (the video restarts)
to14, pl14, wo14, bt14, ru14 = WT(14, 'today'), WT(14, 'play'), WT(14, 'without'), WT(14, 'back'), WT(14, 'rule')
pad(to14 - 0.03, bt14, [50, 54, 57, 62], 0.12); chord(to14, HORN, [62, 66, 69], 95, bt14 - to14, 0.25); n(to14, CBASS, 26, 90, bt14 - to14, 0.3)
n(pl14, GLOCK, 86, 100, 0.6, 0.25); run(wo14, [74, 78, 81], 0.12, CELESTA, 0.3, 95)
G0 = D_   # the grid for the last section: the loop point is a downbeat
ost(bt14 - 0.02, D_ - 0.02, [Dm, A7], 0.95, grid0=G0); sub(bt14, D_ + 0.6, 26, 0.9)
n(bt14, TIMP, 38, 110, 0.6, 0.45); stab(bt14, [50, 53, 57], 0.6)
k0 = G0 - beat * max(2, int(np.floor((D_ - ru14) / beat)))   # the crescendo: whole beats back from the end
sroll(k0, D_ - 0.01, 0.55, 45, 120); troll(k0, D_ - 0.01, 45, 0.5, 55, 120); riser(k0, D_, 57, 69, 0.09)
chord(k0, TREM, [57, 61, 64, 67], 90, D_ - k0, 0.12)

mix = reverb(out, SR, 1.5, 0.16)
e0 = int(D_ * SR); W_ = min(int(2.5 * SR), len(mix) - e0)
mix[:W_] += mix[e0:e0 + W_]   # LOOP: the end's ring-out wraps onto the start, so the loop point is seamless
mix = mix[:e0 + int(0.2 * SR)]
mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's')
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('music RMS per beat (dB):', ' '.join(f'{i}:{db(mix[int(b_["start"] * SR):int(b_["end"] * SR)])}' for i, b_ in enumerate(B)))
