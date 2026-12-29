"""Sound for the Porsche chase test clip: the instruments, beds, levels and limiter of 060's mixep.py with this clip's own cues. No music.
Usage: python3 mixep.py EP_DIR -> audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../episodes/060-own-country-sea-fort/mixep.py')).read()
_h, _b = _src.index('D_ = B[-1]'), _src.index('# ---- mouth.json')
_t0, _t1 = _src.index('# ---- tone-built'), _src.index('_SF2 = []')
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mixep.py')
exec(compile(_src[:_h], '060-helpers', 'exec'))
D_ = tl['duration']; B_ = lambda i: B[i]['start']; E__ = lambda i: B[i]['words'][-1]['e']
exec(compile(_src[_t0:_t1], '060-tones', 'exec'))
then, every, an, thou, so, bus, um, new_, cr, but = WT(0, 'then'), B_(1), WT(1, 'and'), B_(2), B_(3), WT(3, 'buses'), B_(4), WT(4, 'new'), B_(5), WT(5, 'But')
S1, S2, S3, S4, S5, S6 = then - 0.05, every - 0.05, an - 0.05, thou - 0.05, so - 0.06, um - 0.12
umE = WT(4, 'new', end=True) if False else new_; S7 = min(cr - 0.08, umE + 0.42); HIT = max(S7 + 0.22, cr + 0.12); S8 = but - 0.04; PASS = S4 + 0.62
def flat6(a, b, g, f0, ramp=0.0, seed=1):   # the Porsche: a flat-six built from harmonics, with a firing-order flutter and gear changes
    t = _t(b - a); n = 3 if b - a > 1.6 else 2; u = (t / (b - a) * n) % 1.0; f = f0 * (0.78 + 0.5 * u) * (1 + ramp * t / (b - a)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h * h * 0.7) / h ** 0.75 for h in range(1, 15)) * (1 + 0.35 * np.sin(2 * np.pi * ph / 2)) * (0.7 + 0.3 * u); place(fade(norm(band(np.tanh(y * 0.6), 60, 2600)), 0.06, 0.12), a, g * 0.4)
def putt(a, b, g, f0=62): t = _t(b - a); ph = np.cumsum(f0 * (1 + 0.04 * np.sin(2 * np.pi * 1.7 * t))) / SR; place(fade(norm(band(sum(np.sin(2 * np.pi * h * ph + h) / h for h in range(1, 12)) * (1 + 0.5 * np.sin(2 * np.pi * 14 * t)), 50, 1500)), 0.08, 0.15), a, g * 0.3)
def wail(a, b, g, per=0.52):   # a two-tone police horn, recorded sirens stay out of it: nee-naw
    t = a; j = 0
    while t < b - 0.05: d = min(per, b - t); x = _t(d); f = (435, 580)[j % 2]; place(fade(sum(np.sin(2 * np.pi * f * h * x) / h ** 1.3 for h in range(1, 7)), 0.02, 0.03), t, g * 0.09); t += per; j += 1
def squeal(at, g, dur=0.8, w=0, r=1.0): hitf('tyre', w, at, g, dur, 300, 3800, 0, r)
# the square at night: a crowd murmur, wind; louder when they cheer
bedf('crowd', '264377', 0, D_ + 0.3, 0.55, 150, 3000, 2); bedf('wind', 1, 0, D_ + 0.3, 0.3, 60, 1200, 10)
# 0 sliding past
flat6(0, S1 + 0.05, 1.3, 95, 0.1); squeal(0.05, 0.6, 1.1, 0); squeal(0.8, 0.45, 0.6, 2); wail(0.1, S1, 0.8); hitf('cheer', '480755', 0.2, 0.35, 1.2, 150, 3500)
# 1 the phone box: a receiver click, a dial tone blip, idle engine
place(tick(1500), S1 + 0.03, 0.5); place(knock(420, 0.12), S1 + 0.05, 0.4); place(fade(np.sin(2 * np.pi * 425 * _t(0.35)), 0.01, 0.05), S1 + 0.1, 0.12); putt(S1, S2, 0.5, 48)
for k in range(5): place(clink(2300 + 90 * k, 0.15), S1 + 0.5 + 0.07 * k, 0.05)
# 2 a lap from above; 3 in front of him, the little cars wheeze and drop back
flat6(S2, S3, 1.05, 100, 0.12); squeal(S2 + 0.3, 0.45, 0.9, 2); squeal(S2 + 1.4, 0.4, 0.7, 0); wail(S2, S3, 0.8)
flat6(S3, S4, 1.25, 112, 0.25); putt(S3, S4, 0.8, 70); wail(S3, S4, 0.7); place(squeak(700, 0.4, -0.5), S3 + 0.95, 0.14); hitf('powerdown', '66694', S3 + 0.8, 0.35, 0.7, 80, 3000)
# 4 the crowd goes wild, he tears past
for w, g_, d in (('678541', 0.95, 0.0), ('480755', 0.7, 0.1)): hitf('cheer', w, S4 + 0.05 + d, g_, S5 - S4 + 0.3, 150, 3800, pre=0.1)
flat6(PASS - 0.35, PASS + 0.55, 1.4, 120, -0.35); hitf('whoosh', 0, PASS, 0.8, 0.8, 60, 2600, pre=0.3)
# 5 buses roll in: heavy engines, air brakes, a policeman's whistle
putt(S5, S6, 1.6, 34); drone_(S5, S6, 0.12, 52, 9, 3.0, 40, 900, -0.2); squeal(bus - 0.45, 0.35, 0.6, 2, 0.7); place(thump(55, 0.4), bus + 0.05, 0.7); place(thump(50, 0.4), bus + 0.4, 0.6)
for d in (0.15, 0.42): x = _t(0.2); place(fade(np.sin(2 * np.pi * (2300 + 60 * np.sign(np.sin(2 * np.pi * 34 * x))) * x), 0.01, 0.04), S5 + d, 0.09)
# 6 his face drops: the engine eases, then brakes lock
flat6(S6, S7, 0.8, 82, -0.2); squeal(new_ + 0.1, 0.8, 0.9, 0); heartbeat(um + 0.45, new_, 0.35, 100)
# 7 the crash
squeal(S7, 0.9, HIT - S7 + 0.1, 1); place(thump(46, 0.7), HIT, 1.5); hitf('crash', '343164', HIT, 1.3, 1.4, 60, 4300, pre=0.02); hitf('crash', '520720', HIT + 0.05, 0.8, 1.2, 80, 4300, pre=0.02); place(clang(190, 1.0), HIT + 0.02, 0.45); gasp(HIT + 0.15, 0.5)
for i in range(4): place(clink(1700 + 210 * i, 0.4), HIT + 0.25 + i * 0.12, 0.08)
# 8 the policeman runs past, the crowd covers for him, a cheer
steps(S8, S8 + 1.05, 0.8, 0); hitf('whistle', 0, S8 + 0.1, 0.25, 0.5, 300, 3800); place(pop(480, 0.12), S8 + 0.85, 0.35); hitf('cheer', '678541', S8 + 0.95, 0.7, 1.8, 150, 3800, 1, pre=0.15); place(ding(1319, 0.4, 0.9), S8 + 1.0, 0.12)
fx *= float(os.environ.get('FXG', '0.85'))
exec(compile(_src[_b:], '060-master', 'exec'))
