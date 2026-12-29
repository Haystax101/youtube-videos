"""Sound for the jump jet test clip: the instruments, beds, levels and limiter of 060's mixep.py with this clip's own cues. No music.
Usage: python3 mixep.py EP_DIR -> audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../episodes/060-own-country-sea-fort/mixep.py')).read()
_h, _b = _src.index('D_ = B[-1]'), _src.index('# ---- mouth.json')
_t0, _t1 = _src.index('# ---- tone-built'), _src.index('_SF2 = []')
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mixep.py')
exec(compile(_src[:_h], '060-helpers', 'exec'))
D_ = tl['duration']; B_ = lambda i: B[i]['start']; E__ = lambda i: B[i]['words'][-1]['e']
exec(compile(_src[_t0:_t1], '060-tones', 'exec'))
ship, bec, dead, an, fuel, then, st, made, but, sl_, van, so = WT(0, 'ship'), WT(0, 'because'), WT(1, 'dead'), WT(1, 'and'), WT(1, 'fuel'), WT(2, 'Then'), WT(2, 'stacked'), WT(3, 'made'), WT(3, 'But'), WT(3, 'slid'), WT(3, 'van'), WT(4, 'Sorry')
LAND0, LAND1, HIT = min(ship + 0.12, bec - 0.35), made + 0.02, van - 0.02; S2 = B_(1) - 0.04
def engine(a, b, g, f0, ramp=0.0, w=1): bedf('plane', w, a, b, g, 60, 2600, 20 + a, 0.15); drone_(a, b, g * 0.16, f0, 10, 5.0, 60, 1800, ramp)
def touch(t, g): place(thump(62, 0.45), t, 1.1 * g); hitf('metal', '453333', t, 0.7 * g, 0.7, 60, 3500); place(clang(150, 0.9), t, 0.3 * g); hitf('tyre', 1, t + 0.02, 0.35 * g, 0.4, 200, 3500)
# places: the deck (sea, wind, gulls), the cockpit up high (jet + wind), the deck again
bedf('sea', 1, 0, D_, 0.55, 80, 2600, 5); bedf('wind', 1, bec - 0.1, then + 1.4, 0.7, 60, 1500, 10); bedf('gulls', 1, 0, bec, 0.5, 500, 3800, 3); bedf('gulls', 2, st, D_, 0.5, 500, 3800, 12)
# 0 hover: the engine howl sinks, thud on the boxes
engine(0, LAND0 + 0.15, 1.5, 150, -0.25); engine(LAND0, bec, 0.8, 105, -0.2); touch(LAND0, 0.95)
place(voiced(0.3, (240, 260), 3, 1), 0.12, 0.2)
# 1-2 cockpit: steady engine; three thumps on the radio, a tone that dies
engine(bec - 0.05, an, 0.75, 120, 0, 2)
for i, d in enumerate((0.18, 0.52, 0.87)): place(knock(210 - 15 * i, 0.3), S2 + d, 0.9); hitf('metal', '453333', S2 + d, 0.35, 0.25, 150, 3500, r=1.4)
place(squeak(900, 0.45, -0.75), dead - 0.05, 0.22)
# 2b fuel: the needle ratchets down, a warning tone, the engine sags
engine(an - 0.05, then, 0.6, 110, -0.25, 2)
for i in range(9): place(tick(1500 - 70 * i), an + 0.12 + i * 0.12, 0.28)
for i in range(3): place(modal([880, 1760], [0.09, 0.05], [1, 0.3], 0.16, False), fuel + 0.05 + 0.2 * i, 0.22)
# 3 ship: the jet banks past; a far horn; it comes in over the boxes
engine(then - 0.05, st + 0.1, 0.85, 130, 0.15, 3); hitf('whoosh', 0, then + 0.35, 0.5, 0.9, 60, 2600, pre=0.3); place(fade(norm(sum(np.sin(2 * np.pi * 98 * h * _t(1.0)) / h for h in range(1, 8))), 0.12, 0.4), WT(2, 'ship') - 0.1, 0.1)
engine(st - 0.05, LAND1 + 0.1, 1.15, 160, -0.3); touch(LAND1, 1.0); place(ding(1175, 0.4, 0.8), LAND1 + 0.12, 0.14); place(ding(1568, 0.4, 0.9), LAND1 + 0.24, 0.14)
engine(LAND1, HIT, 0.6, 100, -0.3)
# 5 the slide: metal scraping, tyre squeals, rising to the crash
bedf('metal', 0, sl_ - 0.1, HIT, 1.0, 150, 3500, 4, 0.1); hitf('tyre', 0, sl_, 0.6, 0.8, 250, 3800); hitf('tyre', 2, sl_ + 0.75, 0.6, 0.8, 250, 3800); hitf('creak', '506665', HIT - 0.55, 0.5, 0.5, 100, 3500)
place(thump(48, 0.7), HIT, 1.5); hitf('crash', '343164', HIT, 1.3, 1.6, 60, 4300, pre=0.02); hitf('impact', -1, HIT, 1.0, 0.9, 50, 4000, pre=0.02); place(clang(230, 1.0), HIT + 0.04, 0.4); place(clink(1500, 0.7), HIT + 0.42, 0.2)
for i in range(9): place(pop(520 + 70 * (i * 5 % 9), 0.09), HIT + 0.12 + i * 0.075, 0.2)
for i in range(4): place(clink(2100 + 170 * i, 0.4), HIT + 0.3 + i * 0.17, 0.07)
hitf('creak', '590171', so + 0.9, 0.45, 0.6, 100, 3000); place(ding(1319, 0.4, 0.8), so + 1.0, 0.12)
fx *= float(os.environ.get('FXG', '0.6'))
exec(compile(_src[_b:], '060-master', 'exec'))
