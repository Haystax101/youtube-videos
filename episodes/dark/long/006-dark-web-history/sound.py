"""Soundtrack for 006 The ENTIRE History of the Dark Web, Explained.
Calm, intriguing, not frantic (george 2 Dec): a quiet score whose mood follows the story (dread for crimes,
investigate for explanations, pulse for raids and hunts, warm for the few human moments), a recurring
"case file" motif on every part card, a crown motif whenever a king is pinned to the Wall of Kings, a stamp + timpani
on every verdict, soft stings on the big reveals, and a few real-world beds (library, crowds, servers, raids, sirens).
Effects stay well under the narration."""
import sys, os, json; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../../../prototypes/casefile2d'))
from audiolib import Track, CELESTA, GLOCK, HARP, PIANO, CBASS, TIMP
EP = sys.argv[1]; tr = Track(EP); c = tr.cue; T = tr.T; nb = len(tr.tl['beats'])
ids = [b['id'] for b in json.load(open(f'{EP}/script.json'))['beats']]
B = {x: i for i, x in enumerate(ids)}
st = lambda i: c(i, 0)
def safe(f, *a, **k):
    try: return f(*a, **k)
    except Exception as e: print('no cue', a, e)

# ---- score sections: (first beat id, mood, key) ----
sections = [('c1', 'pulse', 46), ('c5', 'dread', 46), ('c8', 'tense', 48),
            ('n1', 'investigate', 50), ('n5', 'warm', 53), ('n9', 'investigate', 48),
            ('s1', 'investigate', 50), ('s6', 'dread', 46), ('s9', 'tense', 48), ('s12', 'investigate', 50), ('s15', 'pulse', 46),
            ('h1', 'investigate', 50), ('h3', 'pulse', 46), ('h5', 'dread', 46), ('h7', 'tense', 48), ('h9', 'warm', 53), ('h10', 'pulse', 46), ('h12', 'tense', 48),
            ('k1', 'investigate', 50), ('k3', 'dread', 46), ('k6', 'pulse', 46),
            ('y1', 'dread', 46), ('y4', 'tense', 48), ('y6', 'pulse', 46),
            ('r1', 'dread', 46), ('r4', 'pulse', 46), ('r7', 'dread', 46), ('r11', 'tense', 48), ('r13', 'pulse', 46),
            ('e1', 'warm', 50), ('e3', 'tense', 48), ('e4', 'dread', 46)]
cards = [i for i, x in enumerate(ids) if x in ('p1', 'p2', 'p3', 'p4', 'p5', 'p6')]
marks = sorted([(B[s], m, k) for s, m, k in sections])
for j, (b, mood, key) in enumerate(marks):
    nxt = marks[j + 1][0] if j + 1 < len(marks) else None
    t0 = st(b) - 0.3; t1 = st(nxt) if nxt is not None else T
    for cb in cards:   # leave each part card to its motif
        if b < cb < (nxt if nxt is not None else nb):
            tr.bed(max(0, t0), st(cb) - 0.2, mood, key=key); t0 = st(cb + 1) - 0.4
    tr.bed(max(0, t0), t1, mood, key=key)

# ---- case-file motif on every part card: a low piano figure + a celesta answer, the numeral stamp lands on beat ----
FIG = [(0, 50, 1), (1, 53, 1), (2, 57, 1.5), (3.5, 56, 0.5), (4, 53, 2)]
def casefile(t, sh=0, g=1.0):
    b = 0.36
    for x, n, d in FIG: tr.note(t + x * b, PIANO, n + sh, 72, d * b * 1.5, 0.40 * g); tr.note(t + x * b, CELESTA, n + 24 + sh, 50, d * b, 0.10 * g)
    tr.note(t, CBASS, 38 + sh, 60, 2.8, 0.20 * g); tr.note(t + 0.5, TIMP, 34 + sh, 100, 0.6, 0.4 * g)
for n, cb in enumerate(cards):
    casefile(st(cb) - 0.1, [0, 2, -2, 0, 3, -1][n % 6]); safe(tr.sfx, 'stamp', st(cb) + 0.45, 0.22, maxlen=0.7); safe(tr.sfx, 'paper', st(cb) + 0.05, 0.12, maxlen=0.9)

# ---- crown motif: a bright, slightly sour glock chord whenever a king is crowned or pinned ----
crown = lambda t, g=0.3: (tr.chord(t, 9, [74, 78, 81], 80, 1.4, g), tr.note(t, HARP, 50, 60, 2.0, 0.18))
for bid, w in [('c5', 'first'), ('c6', 'crown'), ('s4', 'title'), ('s16', 'title'), ('h1', 'brand'), ('h7', 'biggest'), ('y1', 'hydra'), ('e5', 'started')]:
    safe(lambda: crown(c(B[bid], w)))

# ---- reveals: soft low stings, only on the big turns ----
for bid, w in [('c3', 'third'), ('c9', 'built'), ('n6', 'gave'), ('s8', 'none'), ('s11', 'robbing'), ('s13', 'ross'),
               ('h2', 'federal'), ('h11', 'dead'), ('h14', 'police'), ('k6', 'six'), ('y6', 'germany'), ('r4', 'belonged'),
               ('r6', 'named'), ('r11', 'day'), ('r12', 'cybercrime'), ('e2', 'pardon'), ('e5', 'home')]:
    safe(lambda: tr.sting(c(B[bid], w), key=46, g=0.55))

# ---- effects (quiet; motif-led) ----
def fx(folder, bid, w, dt=0.0, g=0.3, maxlen=1.5, which=None):
    try: t = c(B[bid], w)
    except Exception as e: print('fx: no cue', bid, w, e); return
    tr.sfx(folder, t + dt, g * 0.55, which=which, maxlen=maxlen)
ding = lambda t, g=0.3: tr.chord(t, 11, [76, 79, 84], 80, 1.0, g)
# verdicts and arrests: stamp + timpani
for bid, w in [('s16', 'two'), ('h3', 'arrested'), ('h11', 'dead'), ('k7', 'five'), ('y8', 'life'), ('r6', 'ten'), ('r14', 'thirty'), ('r15', 'arrested')]:
    safe(lambda: tr.note(c(B[bid], w), TIMP, 34, 115, 0.5, 0.5)); fx('stamp', bid, w, 0.0, 0.4, 0.6)
# e3 fates stamping one by one
for w in ('died', 'life', 'thirty', 'almost'): fx('stamp', 'e3', w, 0.05, 0.35, 0.6)
# money
for bid, w in [('n9', 'cash'), ('s3', 'paid'), ('s5', 'billion'), ('s7', 'eighty'), ('s10', 'bitcoin'), ('h5', 'twelve'), ('y4', 'five'), ('y7', 'seized'), ('r3', 'hundred'), ('r13', 'bitcoin')]:
    safe(lambda: ding(c(B[bid], w)))
for bid, w in [('s5', 'billion'), ('h5', 'vanished'), ('y4', 'billion'), ('y7', 'twenty')]: fx('cash', bid, w, 0.0, 0.22, 1.0)
# typing, screens, glitches
for bid, w in [('c1', 'typing'), ('s1', 'opened'), ('s14', 'searching'), ('s15', 'chat'), ('r5', 'secrets'), ('r9', 'posted')]: fx('keyboard', bid, w, -0.2, 0.22, 1.6)
for bid, w in [('r4', 'changed'), ('h1', 'shut'), ('y7', 'switched')]: fx('glitch', bid, w, 0.0, 0.22, 0.8)
for bid, w in [('h5', 'switched'), ('y7', 'off')]: fx('powerdown', bid, w, 0.0, 0.25, 1.2)
# real places, very low beds
fx('crowd', 'c2', 'arguing', 0.0, 0.18, 3.0)
fx('crowd', 'n6', 'crowd', 0.0, 0.18, 5.0)
fx('hum', 'k3', 'servers', 0.0, 0.22, 6.0)
fx('hum', 'y6', 'data', 0.0, 0.2, 4.0)
fx('siren', 'k6', 'stormed', -0.5, 0.18, 4.0)
fx('footsteps_hard', 'k6', 'officers', 0.0, 0.25, 2.5)
fx('footsteps_hard', 'h3', 'police', 0.0, 0.22, 2.0)
fx('footsteps_hard', 'r13', 'arrested', -0.6, 0.22, 2.0)
fx('crash', 'h10', 'reversing', 0.4, 0.22, 1.2)
fx('metal', 'h11', 'cell', 0.0, 0.22, 1.2)
fx('metal', 'c4', 'owner', 0.2, 0.18, 1.0)
fx('plane', 'r13', 'airport', 0.0, 0.16, 3.0)
fx('wind', 'y2', 'parks', 0.0, 0.16, 4.0)
fx('street', 'h8', 'bangkok', 0.0, 0.14, 4.0)
fx('street', 'e5', 'home', 0.0, 0.14, 4.0)
fx('impact', 'n10', 'shop', 0.0, 0.16, 0.6)
tr.write(music_db=-12, duck=0.55)
