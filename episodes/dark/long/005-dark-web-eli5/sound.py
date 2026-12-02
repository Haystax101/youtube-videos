"""Soundtrack for 005 The Dark Web Explained Like You're 5.
george 2 Dec: our sound "isn't intriguing" and the Shorts felt frantic. So: a quiet score that changes with each
idea (curious piano for explanations, warm harp for the playground analogies, low dread for the crimes), a
recurring dark music-box lullaby on every chapter card (the ELI5 signature), and FEW effects, each one a motif
that means something: paper for envelopes, a till for escrow and money, a stamp for every arrest or verdict.
No constant whooshes."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../../../prototypes/casefile2d'))
from audiolib import Track, CELESTA, GLOCK, HARP, PIANO, CBASS, TIMP
EP = sys.argv[1]; tr = Track(EP); c = tr.cue; T = tr.T; nb = len(tr.tl['beats'])
ids = [b['id'] for b in __import__('json').load(open(f'{EP}/script.json'))['beats']]
B = {x: i for i, x in enumerate(ids)}
st = lambda i: c(i, 0)
def safe(f, *a, **k):
    try: return f(*a, **k)
    except Exception as e: print('no cue', a, e)

# ---- score sections: (first beat id, mood, key) ----
sections = [('cold1', 'dread', 46), ('ice1', 'investigate', 50), ('tor1', 'warm', 53), ('navy1', 'investigate', 48), ('harv1', 'pulse', 46),
            ('mkt1', 'investigate', 50), ('esc1', 'warm', 53), ('esc5', 'dread', 46),
            ('pay1', 'investigate', 50), ('zh1', 'pulse', 46), ('zh5', 'tense', 48), ('mix1', 'investigate', 48),
            ('post1', 'investigate', 50), ('post5', 'pulse', 46),
            ('ex1', 'dread', 46), ('ex5', 'tense', 48),
            ('cau1', 'investigate', 50), ('han1', 'pulse', 46), ('han5', 'warm', 50),
            ('good1', 'warm', 53), ('end1', 'tense', 48), ('end6', 'pulse', 46), ('end9', 'dread', 46)]
cards = [i for i, x in enumerate(ids) if x.startswith('ch')]
marks = sorted([(B[s], m, k) for s, m, k in sections])
for j, (b, mood, key) in enumerate(marks):
    nxt = marks[j + 1][0] if j + 1 < len(marks) else None
    t0 = st(b) - 0.3; t1 = st(nxt) if nxt is not None else T
    # leave the chapter cards to the lullaby: stop the bed at a card and restart after it
    for cb in cards:
        if b < cb < (nxt if nxt is not None else nb):
            tr.bed(max(0, t0), st(cb) - 0.2, mood, key=key); t0 = st(cb + 1) - 0.4
    tr.bed(max(0, t0), t1, mood, key=key)

# ---- the lullaby: a little minor music-box tune, on the "explain it like you're five" line and every chapter card ----
TUNE = [(0, 74, 1), (1, 77, 1), (2, 81, 1.5), (3.5, 79, 0.5), (4, 77, 1), (5, 76, 1), (6, 74, 2)]
def lullaby(t, key_shift=0, g=1.0):
    b = 0.34
    for x, n, d in TUNE:
        tr.note(t + x * b, CELESTA, n + key_shift, 70, d * b * 1.6, 0.42 * g); tr.note(t + x * b, GLOCK, n + 12 + key_shift, 40, d * b, 0.07 * g)
    tr.note(t, HARP, 50 + key_shift, 60, 3.0, 0.25 * g); tr.note(t + 4 * b, HARP, 45 + key_shift, 55, 2.5, 0.2 * g)
    tr.note(t, CBASS, 38 + key_shift, 55, 2.6, 0.18 * g)
safe(lambda: lullaby(c(B['cold7'], 'explain') - 0.2, 0, 0.8))
for n, cb in enumerate(cards): lullaby(st(cb) - 0.15, [0, 0, -2, 1, 0, -2, 0, 3][n % 8]); safe(tr.sfx, 'paper', st(cb) + 0.25, 0.14, maxlen=1.0)

# ---- reveals: a soft low sting (few, only on the big turns) ----
for bid, w in [('cold3', 'never'), ('ice2', 'nonsense'), ('navy1', 'navy'), ('harv2', 'except'), ('zh4', 'somebody'), ('zh7', 'three'),
               ('ex3', 'gone'), ('cau2', 'people'), ('han1', 'run'), ('good4', 'same'), ('end5', 'cheers'), ('end10', 'cheers')]:
    safe(lambda: tr.sting(c(B[bid], w), key=46, g=0.55))

# ---- motif effects (quiet, ~20 dB under the voice) ----
def fx(folder, bid, w, dt=0.0, g=0.3, maxlen=1.5, which=None):
    try: t = c(B[bid], w)
    except Exception as e: print('fx: no cue', bid, w, e); return
    tr.sfx(folder, t + dt, g * 0.55, which=which, maxlen=maxlen)
ding = lambda t, g=0.35: tr.chord(t, 11, [76, 79, 84], 80, 1.0, g)      # vibraphone "till" ding for money and escrow
# envelopes (paper) as each one is named, the note being passed
for w in ('envelope', 'another', 'next'): fx('paper', 'tor2', w, 0.1, 0.35, 0.8)
for w in ('opens', 'passes'): fx('paper', 'tor3', w, 0.0, 0.3, 0.8)
# money / escrow: the till ding
for bid, w in [('esc3', 'pay'), ('esc3', 'releases'), ('esc4', 'cut'), ('zh2', 'paid'), ('zh3', 'fifty'), ('end2', 'tip')]:
    safe(lambda: ding(c(B[bid], w)))
for bid, w in [('esc3', 'pay'), ('zh3', 'walked'), ('end3', 'fifteen')]: fx('cash', bid, w, 0.0, 0.25, 1.0)
# the notebook: a pen scratch as codes are written
for bid, w in [('pay3', 'written'), ('pay4', 'code'), ('zh5', 'notebook'), ('end3', 'notebook')]: fx('paper', bid, w, 0.0, 0.25, 0.8)
# arrests and verdicts: the stamp (falls back to an impact until the stamp folder exists)
for bid, w in [('ice2', 'nonsense'), ('harv3', 'admitted'), ('mix3', 'sentenced'), ('han4', 'ten'), ('end8', 'sentenced')]:
    safe(lambda: tr.note(c(B[bid], w), TIMP, 34, 115, 0.5, 0.55)); fx('stamp', bid, w, 0.0, 0.4, 0.6); fx('impact', bid, w, 0.0, 0.18, 0.6)
# a few real-world places, very low
fx('crowd', 'cold1', 0, 0.0, 0.16, 6.0)
fx('typing', 'harv1', 'emails', -0.3, 0.22, 1.6)
fx('crowd', 'navy3', 'gave', 0.0, 0.2, 5.0)
fx('footsteps_hard', 'zh6', 'agents', -0.2, 0.25, 1.8)
fx('footsteps_hard', 'end6', 'come', 0.0, 0.2, 2.0)
fx('typing', 'end4', 'posts', 0.0, 0.18, 1.6)
fx('cuffs', 'end7', 0, 0.3, 0.3, 1.0)
tr.write(music_db=-12, duck=0.55)
