"""Sound for the blurred-flights test clip: the instruments, beds, levels and limiter of 043's mixep.py with this clip's own cues.
Each flight gets one soft air swell that peaks mid-flight (recorded whoosh, band-limited, well under the voice), the place bed
crossfades with the camera, and every on-screen action has its own hit. Usage: python3 mixep.py EP_DIR"""
import sys, os
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../episodes/043-baseball-secret-mud/mixep.py')).read()
_a, _b = _src.index('ba0, ma0, rb0'), _src.index('# ---- mouth.json')
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mixep.py')
exec(compile(_src[:_a], '043-helpers', 'exec'))
mo, slp, bl = WT(0, 'moans'), WT(0, 'slippery'), WT(0, 'balls'); yo, cr_, mu, cho, pu = WT(1, 'You'), WT(1, 'creek'), WT(1, 'mud'), WT(1, 'chocolate'), WT(1, 'pudding')
y2, sc, ja, ru, on, go, bu, pe = WT(2, 'You'), WT(2, 'scoop'), WT(2, 'jar'), WT(2, 'rub'), WT(2, 'on'), WT(2, 'gone'), WT(2, 'but'), WT(2, 'perfect')
F1, F2, F3, F4, F5 = (bl - 0.05, bl + 0.85), (mu - 0.62, mu + 0.02), (y2 - 0.25, y2 + 0.37), (ru - 0.02, ru + 0.5), (bu - 0.06, bu + 0.84)
catch = F5[1] - 0.02
def air(f, g, which=0, r=1.0): hitf('whoosh', which, f[0] + 0.45 * (f[1] - f[0]), g, 0.75, 60, 2600, 0, r, pre=0.3)
# place beds follow the camera
ballpark(0.0, F1[0] + 0.45, 1.1, 45.0, 3, seed=4); creek(F1[0] + 0.4, F5[0] + 0.55, 1.0, 0.0); ballpark(F5[0] + 0.45, D_ + 0.3, 1.2, 60.0, 3, pops=False, seed=5)
# the umpire moans, the ball squirts up twice and away; the crowd gasps as it goes over
grumble(mo - 0.05, 0.4); place(squeak(1500, 0.18, -0.35), slp + 0.06, 0.13); place(squeak(1250, 0.14, -0.4), slp + 0.32, 0.1); place(pop(520, 0.1), F1[0], 0.35); gasp(F1[0] + 0.08, 0.35)
air(F1, 0.55, 0, 0.9); cheer(F1[0] + 0.2, 0.25, 0, 0.8); splash(F1[1] + 0.02, 0.35, 1, 0.5)
# young YOU runs through the shallows, jumps, lands in the pudding mud
n = 13; a_, b_ = F1[0] + 0.3, mu - 0.5
for i in range(n): splash(a_ + (b_ - a_) * (i + 0.5) / n, 0.26 + 0.05 * (i % 2), 1 + i % 3, 0.28, i % 3, 1.15 + 0.1 * (i % 3))
place(laugh(0.7, 3, 11, (330, 420)), cr_ + 0.1, 0.12); air(F2, 0.35, 1, 1.0); splash(b_ + 0.02, 0.5, 1, 0.5)
squelch(mu - 0.02, 1.2, 1.9, 1); place(thump(80, 0.3), mu - 0.02, 0.7); squelch(cho, 0.6, 0.9, 2); squelch(pu, 0.6, 1.1, 3)
# YOU scoops a jar, rubs the ball
air(F3, 0.38, 2, 1.05); squelch(sc + 0.08, 0.9, 1.4, 0); place(clink(1900), ja + 0.02, 0.22); air(F4, 0.3, 1, 1.15); jar(ru + 0.2, 0.3)
rub(on - 0.08, go + 0.02, 0.95, 0.2, 0); place(ding(1760, 0.3, 0.6), go + 0.02, 0.1)
# the throw, back over the stand, the catch: a clean GLOVE POP and the crowd's roar
air(F5, 0.6, 0, 0.9); glove(catch, 0.95, 2); cheer(catch + 0.12, 0.5, 0, 1.6); place(ding(2640, 0.3, 0.6), pe + 0.05, 0.12)
fx *= 0.6   # no music any more, so effects alone set the balance: voice 8+ LU on top (tools/qa.py)
exec(compile(_src[_b:], '043-master', 'exec'))
