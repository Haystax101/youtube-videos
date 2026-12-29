"""Sound for 068, the Belgrade Porsche: the instruments, beds, levels and limiter of 060's mixep.py with this clip's own cues. No music.
Usage: python3 mixep.py EP_DIR -> audio.mix.wav, audio.sfx.wav, audio.voice.wav, mouth.json"""
import sys, os
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../episodes/060-own-country-sea-fort/mixep.py')).read()
_h, _b = _src.index('D_ = B[-1]'), _src.index('# ---- mouth.json')
_t0, _t1 = _src.index('# ---- tone-built'), _src.index('_SF2 = []')
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mixep.py')
exec(compile(_src[:_h], '060-helpers', 'exec'))
D_ = tl['duration']; B_ = lambda i: B[i]['start']; E__ = lambda i: B[i]['words'][-1]['e']
exec(compile(_src[_t0:_t1], '060-tones', 'exec'))
W = lambda b, w, n=0: WT(b, w, n) if n else WT(b, w)
def flat6(a, b, g, f0, ramp=0.0, seed=1):   # the Porsche: a flat-six built from harmonics, with a firing-order flutter and gear changes
    t = _t(b - a); n = 3 if b - a > 1.6 else 2; u = (t / (b - a) * n) % 1.0; f = f0 * (0.78 + 0.5 * u) * (1 + ramp * t / (b - a)); ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * h * ph + h * h * 0.7) / h ** 0.75 for h in range(1, 15)) * (1 + 0.35 * np.sin(2 * np.pi * ph / 2)) * (0.7 + 0.3 * u); place(fade(norm(band(np.tanh(y * 0.6), 60, 2600)), 0.06, 0.12), a, g * 0.4)
def putt(a, b, g, f0=62): t = _t(b - a); ph = np.cumsum(f0 * (1 + 0.04 * np.sin(2 * np.pi * 1.7 * t))) / SR; place(fade(norm(band(sum(np.sin(2 * np.pi * h * ph + h) / h for h in range(1, 12)) * (1 + 0.5 * np.sin(2 * np.pi * 14 * t)), 50, 1500)), 0.08, 0.15), a, g * 0.3)
def wail(a, b, g, per=0.52):   # a two-tone police horn, recorded sirens stay out of it: nee-naw
    t = a; j = 0
    while t < b - 0.05: d = min(per, b - t); x = _t(d); f = (435, 580)[j % 2]; place(fade(sum(np.sin(2 * np.pi * f * h * x) / h ** 1.3 for h in range(1, 7)), 0.02, 0.03), t, g * 0.09); t += per; j += 1
def squeal(at, g, dur=0.8, w=0, r=1.0): hitf('tyre', w, at, g, dur, 300, 3800, 0, r)

def chase(a, b, f0=108, g=1.1, sirens=0.7):
    flat6(a, b, g, f0, 0.15); wail(a, b, sirens); squeal(a + 0.1, 0.5, min(0.9, b - a), int(a) % 3); 
    if b - a > 1.5: squeal(a + 1.2, 0.4, 0.7, (int(a) + 1) % 3)
def crowdup(at, dur, g=0.7, w='678541', o=0): hitf('cheer', w, at, g, dur, 150, 3600, o, pre=0.1)
def rustle(at, g=0.3): place(fade(band(np.random.default_rng(int(at * 100)).standard_normal(int(0.16 * SR)), 500, 2600), 0.03, 0.09), at, g * 0.1)
# where each shot starts (the same words as shots_a.js)
S = dict(phone=W(0, 'announced') - .05, n1=W(0, 'For') - .05, n2=W(0, 'police') + .05, n3=W(0, 'And') - .04, knack=B_(1) - .05, race=W(1, 'borrow') - .12, back=W(1, 'then') - .05, gauge=W(1, 'full') - .35, star=B_(2) - .05, run=W(2, 'And') - .06,
  call=B_(3) - .05, host=W(3, 'calls') - .06, say=W(3, 'Tell') - .08, cops=W(3, 'at') - .04, first=B_(4) - .05, chase=W(4, 'But') - .05, shout=W(4, 'Come') - .1, chairs=B_(5) - .05, roses=W(5, 'Some') - .05, wild=B_(6) - .05, silly=W(6, 'The') - .05, stuck=B_(7) - .05,
  see=B_(8) - .05, told=W(8, 'He') - .06, plan=W(8, 'so') - .05, fly=B_(9) - .05, shut=W(9, 'You') - .05, bus=B_(10) - .05, um=B_(11) - .12, got=W(12, 'The') - .05, swarm=B_(13) - .05, hide=W(13, 'and') - .06, tip=B_(14) - .05, jail=W(14, 'and') - .05, out=B_(15) - .05, late=W(15, 'And') - .06, line=W(15, 'I') - .1, end=B_(16) - .05)
umE = W(11, 'new'); S7 = min(B_(12) - .08, umE + .5); HIT = S7 + .42
# beds: the square at night (crowd murmur and wind), rooms and the prison yard each get their own
def square(a, b, g=0.55): bedf('crowd', '264377', a, b, g, 150, 3000, 2 + a % 20); bedf('wind', 1, a, b, 0.3, 60, 1200, 10)
def room(a, b): bedf('hum', 0, a, b, 0.4, 60, 900, 3)
square(0, S['knack']); bedf('wind', 1, S['knack'], S['back'], 0.5, 60, 1200, 4); bedf('birds', 0, S['back'], S['star'], 0.5, 600, 4500, 2); bedf('wind', 1, S['star'], S['host'], 0.5, 60, 1200, 14)
room(S['host'], S['say']); bedf('wind', 1, S['say'], S['cops'], 0.5, 60, 1200, 18); room(S['cops'], S['first']); square(S['first'], S['stuck'], 0.7); room(S['stuck'], S['see']); square(S['see'], S['told']); room(S['told'], S['fly']); bedf('birds', 0, S['fly'], S['bus'], 0.4, 600, 4500, 9); room(S['fly'], S['bus'])
square(S['bus'], S['tip'], 0.6); room(S['tip'], S['jail']); bedf('birds', 0, S['jail'], S['end'], 0.35, 600, 4500, 20); bedf('wind', 1, S['jail'], S['end'], 0.5, 60, 1200, 25); square(S['end'], D_ + .3, 0.8)
# 0 hook
flat6(0, S['phone'] + .05, 1.3, 95, .1); squeal(.05, .6, 1.1, 0); squeal(.8, .45, .6, 2); wail(.1, S['phone'], .8); crowdup(.2, 1.2, .35, '480755')
place(tick(1500), S['phone'] + .03, .5); place(knock(420, .12), S['phone'] + .05, .4); putt(S['phone'], S['n1'], .5, 48)
for k in range(9): place(tick(1100 + 60 * (k % 3)), S['phone'] + .55 + .19 * k, .1)
for k, (a, b) in enumerate(((S['n1'], S['n2']), (S['n2'], S['n3']), (S['n3'], S['knack']))): chase(a, b, 100 + 8 * k); place(ding(880 + 220 * k, .5, .5), a + .02, .16)
crowdup(S['n3'], 1.8, .4)
# 1 one thump and it starts; the race; morning; the gauge
stt = W(1, 'start') + .12; rustle(S['knack'] + .2); place(tick(900), S['knack'] + .5, .3); place(tick(1200), stt - .45, .3); place(thump(85, .3), stt, 1.0); place(knock(260, .2), stt, .7); putt(stt + .1, S['race'], 1.1, 44)
flat6(S['race'], S['back'], .9, 74, .1); squeal(S['race'] + .05, .6, .8, 1); rustle(S['back'] + .15, .5); rustle(S['back'] + .4, .5); place(squeak(500, .25, .6), S['gauge'] + .15, .1); place(ding(1319, .5, .9), S['gauge'] + .72, .2)
# 2 the tennis star
go = W(2, 'tennis') + .15
for k in range(4): place(pop(300 + 20 * k, .08), S['star'] + .15 + .3 * k, .3)
putt(S['star'], go, .7, 48); flat6(go, S['run'], 1.3, 105, .3); squeal(go, .8, .6, 0); gasp(go + .3, .4); flat6(S['run'], S['call'], 1.0, 98, .1); steps(S['run'], S['call'], .7, 0)
# 3 the call
place(knock(420, .12), S['call'] + .05, .4); place(fade(np.sin(2 * np.pi * 425 * _t(.4)), .01, .05), S['call'] + .2, .12); place(clink(1900, .3), S['call'] + .75, .12); place(clink(2200, .3), S['call'] + .95, .1)
for d in (0, .06, .12, .18): place(clink(1500 + 300 * (d in (.06, .18)), .2), S['host'] + .02 + d, .09)
place(knock(380, .1), S['host'] + .35, .4); place(squeak(600, .2, .3), S['host'] + .75, .06); place(thump(90, .25), S['cops'] + .4, .7); place(squeak(420, .25, .8), S['cops'] + .36, .12); gasp(S['cops'] + .4, .5); place(knock(300, .15), S['cops'] + .75, .4)
# 4 night one
PF = S['first'] + .75; putt(S['first'], S['chase'], .6, 60); wail(S['first'], S['chase'], .5); flat6(PF - .5, PF + .5, 1.5, 122, -.35); hitf('whoosh', 0, PF, .9, .8, 60, 2600, pre=.3); chase(S['chase'], S['shout'], 112, 1.15); putt(S['chase'], S['shout'], .8, 70); place(squeak(700, .4, -.5), S['chase'] + 1.0, .14); hitf('powerdown', '66694', S['chase'] + 1.3, .35, .7, 80, 3000)
putt(S['shout'], S['chairs'], .9, 66); wail(S['shout'], S['chairs'], .5)
# 5 chairs, snacks, roses
for k in range(5): place(fade(band(np.random.default_rng(k).standard_normal(int(.07 * SR)), 900, 3800), .005, .05), S['chairs'] + .5 + .42 * k, .05)
place(knock(330, .15), S['chairs'] + .12, .4); crowdup(S['chairs'] + .2, 2.2, .3, '480755'); flat6(S['roses'], S['wild'], .9, 90); crowdup(S['roses'], 1.8, .6)
for k in range(6): hitf('whoosh', 0, S['roses'] + .15 + .22 * k, .16, .3, 300, 3000, pre=.1, r=1.4)
# 6 thousands
crowdup(S['wild'], S['silly'] - S['wild'] + .4, .95); crowdup(S['wild'] + .1, 1.8, .6, '480755'); flat6(S['wild'], S['silly'], 1.2, 104); squeal(S['wild'] + .1, .7, 1.4, 0); place(bub(120, .4) if 'bub' in globals() else thump(120, .2), S['silly'] + .1, .3); hitf('powerdown', '66694', S['silly'] + .1, .5, .9, 80, 3000); flat6(S['silly'] + .3, S['silly'] + 1.3, .8, 115, -.3); crowdup(S['silly'] + .2, 1.2, .4)
# 7, 8 the plan
for k in range(4): rustle(S['stuck'] + .2 + .4 * k, .6)
chase(S['see'], S['told'], 106, 1.0); place(knock(420, .12), S['told'] + .1, .4); place(ding(988, .5, .8), S['told'] + .95, .18)
putt(S['stuck'], S['see'], .14, 150); putt(S['told'], S['fly'], .14, 150)
for t0 in (S['plan'] + .35, S['plan'] + .7): place(squeak(300, .4, .2), t0, .07)
place(knock(500, .1), S['plan'] + .95, .5); place(knock(440, .1), W(8, 'block') + .1, .55)
# 9 the fly
t = _t(S['bus'] - S['fly']); buzz = np.sin(2 * np.pi * np.cumsum(190 + 25 * np.sin(2 * np.pi * 1.7 * t)) / SR); place(fade(band(np.tanh(3 * buzz) * (.6 + .4 * np.sin(2 * np.pi * 1.1 * t)), 150, 2600), .05, .1), S['fly'], .07)
shu = W(9, 'shut') + .18; k = np.pi / 2 / 6.2
for n in range(200):
    q = n * np.pi / 6.2 + k
    if S['fly'] < q < S['shut']: hitf('whoosh', 0, q, .4, .3, 200, 3000, pre=.15, r=1.3)
place(squeak(260, .2, -.2), shu - .2, .1); place(thump(80, .25), shu, .9); place(clink(900, .3), shu + .02, .15)
for d in (.35, .7): place(tick(700), shu + d, .3)
# 10 buses, 11 the face, 12 the crash
bs = W(10, 'buses'); putt(S['bus'], S['um'], 1.6, 34); squeal(bs - .1, .35, .6, 2, .7); place(thump(55, .4), bs + .1, .7); place(thump(50, .4), bs + .8, .6)
for d in (.15, .42): x = _t(.2); place(fade(np.sin(2 * np.pi * (2300 + 60 * np.sign(np.sin(2 * np.pi * 34 * x))) * x), .01, .04), S['bus'] + d, .09)
flat6(S['um'], S7, .7, 82, -.2); squeal(umE + .1, .8, .8, 0); squeal(S7, .9, HIT - S7 + .1, 1); place(thump(46, .7), HIT, 1.5); hitf('crash', '343164', HIT, 1.3, 1.4, 60, 4300, pre=.02); hitf('crash', '520720', HIT + .05, .8, 1.2, 80, 4300, pre=.02); place(clang(190, 1.0), HIT + .02, .45); gasp(HIT + .15, .5)
for i in range(4): place(clink(1700 + 210 * i, .4), HIT + .25 + i * .12, .08)
steps(S['got'], S['got'] + .75, .8, 0)
for i in range(4): place(clink(2100 + 260 * (i % 2), .25), S['got'] + .85 + i * .17, .1)
# 13 the crowd
steps(S['swarm'], S['swarm'] + 1.2, .9, 0); steps(S['swarm'] + .13, S['swarm'] + 1.5, .7, 1); crowdup(S['swarm'], S['hide'] - S['swarm'] + .5, .9); steps(S['hide'], S['hide'] + .9, .8, 0); hitf('whistle', 0, S['hide'] + .1, .25, .5, 300, 3800); place(pop(480, .12), S['hide'] + .85, .35); crowdup(S['hide'] + .95, .9, .5, '480755')
# 14 tip-off and prison
place(knock(420, .12), S['tip'] + .05, .4); x = _t(1.2); place(fade(band(np.sign(np.sin(2 * np.pi * 210 * x)) * (np.sin(2 * np.pi * 5.3 * x) > -.2), 300, 1900), .02, .05), S['tip'] + .2, .05); place(thump(100, .2), S['tip'] + 1.8, .4)
steps(S['jail'], S['jail'] + 1.4, .7, 0)
for i in range(6): place(clink(2100 + 200 * (i % 2), .2), S['jail'] + .1 + .22 * i, .06)
slm = S['jail'] + 1.75; place(squeak(180, .35, .4), slm - .35, .12); place(thump(52, .6), slm, 1.3); place(clang(150, 1.1), slm + .01, .45)
# 15 out and back
for i in range(6): rustle(S['out'] + .1 + .18 * i, .8)
kn = W(15, 'comes'); steps(S['late'], kn - .1, .7, 0)
for i in range(3): place(knock(210, .16), kn + .1 + .24 * i, .8)
place(squeak(200, .3, .4), kn + .45, .12); gasp(kn + .8, .35)
# 16
chase(S['end'], D_, 104, 1.1, .6); crowdup(S['end'] + .1, D_ - S['end'], .7)
fx *= float(os.environ.get('FXG', '0.56'))
exec(compile(_src[_b:], '060-master', 'exec'))
