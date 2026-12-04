"""Soundtrack for 004 dark web hitmen: score bed per section, stings on reveals, screened recorded sfx, -14 LUFS."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../../../prototypes/casefile2d'))
from audiolib import Track
EP = sys.argv[1]; tr = Track(EP); c = tr.cue; T = tr.T; nb = len(tr.tl['beats'])
st = lambda b: c(b, 0)
chapters = [(0, 'dread', 46), (4, 'investigate', 50), (8, 'tense', 48), (10, 'pulse', 48), (13, 'dread', 46), (17, 'investigate', 52),
            (20, 'tense', 48), (22, 'dread', 46), (23, 'tense', 46), (27, 'dread', 45), (29, 'pulse', 45), (30, 'investigate', 50),
            (34, 'tense', 48), (36, 'dread', 46), (39, 'pulse', 48), (40, 'tense', 48), (42, 'dread', 46), (44, 'warm', 50)]
chapters = [x for x in chapters if x[0] < nb]
for i, (b, mood, key) in enumerate(chapters):
    t1 = st(chapters[i + 1][0]) if i + 1 < len(chapters) else T
    tr.bed(max(0, st(b) - 0.3), t1, mood, key=key)
ding = lambda t, g=0.45: tr.chord(t, 11, [72, 76, 79], 90, 1.2, g)
timp = lambda t: tr.note(t, 47, 38, 100, 0.6, 0.6)
def fx(folder, b, w, dt=0.0, g=0.35, n=1, maxlen=2.5, which=None):
    try: t = c(b, w, n) if n > 1 else c(b, w)
    except Exception as e: print('fx: no cue', b, w, e); return
    tr.sfx(folder, t + dt, g * 0.55, which=which, maxlen=maxlen)
for b, w in [(0, 'cottage'), (1, 'dead'), (2, 'kill'), (3, 'prison'), (7, 'mafia'), (8, 'killing'), (12, 'victims'), (13, 'single'), (16, 'scam'),
             (18, 'except'), (21, 'four'), (24, 'kill'), (25, 'six'), (27, 'shot'), (28, 'same'), (29, 'guilty'), (29, 'life'), (32, 'sentenced'),
             (35, 'police'), (37, 'yura'), (39, 'arrested'), (39, 'not'), (41, 'scam'), (42, 'himself'), (44, 'killers')]:
    try: tr.sting(c(b, w), key=46, g=0.6)
    except Exception as e: print('sting: no cue', b, w, e)
for b, w in [(4, 0), (10, 0), (17, 0), (23, 0), (30, 0), (36, 0), (40, 0)]: timp(c(b, w) + 0.1); fx('paper', b, w, 0.0, 0.3, maxlen=1.0)
fx('siren', 1, 'he', 0.0, 0.16, maxlen=4.0)
fx('click', 2, 'website', 0.0, 0.45, maxlen=0.4)
fx('keyboard', 9, 'filled', 0.0, 0.22, maxlen=2.0); fx('click', 9, 'waited', -0.3, 0.45, maxlen=0.4)
fx('cash', 9, 'paid', 0.0, 0.25, maxlen=1.0)
fx('keyboard', 11, 'hacker', 0.0, 0.22, maxlen=2.0); fx('impact', 11, 'dumped', 0.0, 0.3, maxlen=1.2)
for w in ('usernames', 'emails', 'private', 'orders'): fx('whoosh', 12, w, -0.2, 0.18, maxlen=0.8)
fx('keyboard', 13, 'leak', 0.0, 0.2, maxlen=1.5)
for w in ('arrested', 'target', 'car', 'pay'): fx('click', 15, w, -0.2, 0.35, maxlen=0.4)
fx('stamp', 16, 'scam', 0.0, 0.4, maxlen=0.6)
fx('keyboard', 18, 'edited', -0.3, 0.22, maxlen=2.0)
fx('keyboard', 19, 'holes', 0.0, 0.2, maxlen=2.5)
fx('click', 21, 'passed', 0.0, 0.45, maxlen=0.4)
fx('click', 24, 'how', -0.2, 0.4, maxlen=0.4); fx('click', 25, 'five', -0.3, 0.4, maxlen=0.4); fx('cash', 25, 'paid', 0.0, 0.25, maxlen=1.0)
fx('siren', 27, 'november', 0.0, 0.15, maxlen=4.0)
fx('stamp', 28, 'same', 0.4, 0.35, maxlen=0.6)

fx('click', 32, 'handed', 0.0, 0.45, maxlen=0.4); fx('metal', 32, 'prison', 0.0, 0.25, maxlen=1.2)
fx('paper', 33, 'florida', 0.0, 0.3, maxlen=1.2)
fx('click', 35, 'refund', 0.0, 0.4, maxlen=0.4)
for w in ('camorra', 'crime', 'number'): fx('whoosh', 38, w, -0.2, 0.22, maxlen=0.8)
fx('siren', 39, 'romanian', 0.0, 0.15, maxlen=3.5); fx('truck', 39, 'romanian', 0.0, 0.2, maxlen=2.5); fx('footsteps_hard', 39, 'arrested', -0.5, 0.25, maxlen=1.8)
fx('cash', 39, 'half', 0.0, 0.25, maxlen=1.0)
fx('stamp', 41, 'scam', 0.0, 0.4, maxlen=0.6)
for w in ('written', "target's", 'payment'): fx('paper', 43, w, -0.1, 0.25, maxlen=1.0)
# action sfx (v2): gavel knocks, cell doors, camera, door kick, footsteps, coins, typing
at = lambda b, w, dt, folder, g, ml, which=None: tr.sfx(folder, c(b, w) + dt, g * 0.55, which=which, maxlen=ml)
at(1, 'he', -0.1 + 1.5, 'footsteps_hard', 0.3, 1.6); at(1, 'he', -0.1 + 2.9, 'click', 0.4, 0.4)
at(1, 'there', -0.1 + 1.2, 'camera', 0.45, 0.4, 2); at(1, 'there', -0.1 + 2.3, 'camera', 0.45, 0.4, 2)
at(2, 0, -0.05 + 0.1, 'footsteps_hard', 0.22, 1.0); at(2, 0, -0.05 + 1.15, 'keyboard', 0.25, 1.1)
at(3, 'and', -0.1 + 0.1, 'footsteps_hard', 0.25, 1.3); at(3, 'and', -0.1 + 2.0, 'metal', 0.45, 1.2)
at(18, 0, -0.05 + 0.1, 'footsteps_hard', 0.2, 1.6)
at(27, 0, -0.05 + 0.3, 'footsteps_hard', 0.2, 2.0)
at(28, 0, -0.05 + 0.55, 'paper', 0.4, 0.6)
at(29, 'guilty', 0.0, 'stamp', 0.6, 0.5); at(29, 'murder', 0.1, 'stamp', 0.6, 0.5)
at(29, 'he', -0.1 + 0.1, 'footsteps_hard', 0.22, 1.2); at(29, 'he', -0.1 + 1.85, 'metal', 0.45, 1.2)
at(32, 'to', -0.1 + 1.65, 'click', 0.45, 0.4)
at(33, 'convicted', 0.0, 'stamp', 0.6, 0.5); at(33, 0, -0.05 + 3.0, 'footsteps_hard', 0.22, 1.8)
for i in range(9): at(37, 0, -0.05 + i * 0.45 + 0.6, 'cash', 0.12, 0.35)
at(39, 'romanian', -0.1 + 0.75, 'impact', 0.5, 0.8)
at(45, 'and', -0.1 + 0.1, 'footsteps_hard', 0.2, 1.1); at(45, 'subscribe', 0.0, 'click', 0.5, 0.4)
ding(c(45, 'subscribe') + 0.2, 0.45)
tr.write(music_db=-8, duck=0.6)
