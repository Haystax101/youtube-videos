"""A snowy clearing cut open at the front: layered snow with a leg-deep hole, a log cabin, pines and a sled (snowshoe analogy, episode 044)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bset import *
reset(); S = Set(); r = random.Random(5); pi = math.pi
def J(a): return r.uniform(-a, a)
SNOW = mat('snow', '#eef4ff', 'flat', grime=.3); SN2 = mat('sn2', '#d3e2f8', 'flat', grime=.3); SN3 = mat('sn3', '#b4cbec', 'flat', grime=.3); ICEB = mat('iceb', '#86aede', 'flat', grime=.3); EARTH = mat('earth', '#7a5236', 'concrete', grime=.5); STONE = mat('stone', '#8d8f98', 'concrete')
LOG = mat('log', '#a5683a', 'wood', wear='#d9a672', wearamt=.4, col2='#6b3f20'); LOGE = mat('loge', '#e0b070', 'wood', col2='#b8834a'); OAKD = mat('oakd', '#7c4a28', 'wood', col2='#54301a'); PINE = mat('pine', '#d9a865', 'wood', col2='#b1803f')
RED = mat('red', '#cf2f27', wear='#e8d6b4', wearamt=.5); TEAL = mat('teal', '#1f6f73', wear='#cfc3a2'); BLACK = mat('black', '#2a2830'); STEEL = mat('steel', '#a9b0b8', wear='#e4e8ec'); YEL = mat('yel', '#f0b62c'); INK = mat('ink', '#26222b', 'flat', grime=0); CREAM = mat('cream', '#f3e8cc', wear='#b9a988'); WIN = mat('bulbw', '#ffd27a', glow=3)
G1 = mat('g1', '#1f6b46', 'cloth', grime=.5); G2 = mat('g2', '#2c8455', 'cloth', grime=.5); G3 = mat('g3', '#174f3c', 'cloth', grime=.5); MT = mat('mt', '#6f8fc4', 'flat', grime=0); MT2 = mat('mt2', '#93b0dc', 'flat', grime=0); BLUE = mat('blue', '#2a5fa8', 'cloth')
def hill(x, y): return .05 * math.sin(x * 1.3 + 1) * min(1, y / 2) + .10 * max(0, y - 2.2) + .05 * math.sin(x * .7 + y * 1.1) * min(1, y / 2) + (.0 if y < 1 else 0)
S.group('ground')
# ---- the cut face: snow layers with a leg-shaped hole (x -1.35 .. -.55, .8 deep), boots stand on its floor
HX0, HX1, HD, YB = -1.3, -.5, .8, .95
S.prism([(-5, -3.2), (5, -3.2), (5, -1.12), (-5, -1.12)], -.04, 1.2, EARTH)
def layer(z0, z1, m, wob, yf=0):
    for a, b in ((-5, HX0), (HX1, 5)) if z1 > -HD + .01 else ((-5, 5),):
        n = max(2, int((b - a) / .25)); top = [(a + (b - a) * i / n, z1 + (0 if z1 == 0 else wob * math.sin((a + (b - a) * i / n) * 2.3 + z1 * 9))) for i in range(n + 1)]
        S.prism([(a, z0), (b, z0)] + top[::-1], yf, YB, m)
layer(-1.2, -.8, ICEB, 0, -.0); layer(-.86, -.5, SN3, .03, .03); layer(-.6, -.22, SN2, .025, .06); layer(-.3, 0, SNOW, 0, .09)
for q in range(4):
    for x in (HX0 + .006, HX1 - .006): S.box((.012, YB - .1 + .0, .2), (x, YB / 2 + .05, -.1 - q * .2), (SNOW, SN2, SN2, SN3)[q], bev=0)
S.box((HX1 - HX0 + .2, .06, .9), ((HX0 + HX1) / 2, YB, -.4), SN2, bev=0); S.box((HX1 - HX0, YB, .04), ((HX0 + HX1) / 2, YB / 2, -HD - .0), SN3, bev=0)
for i in range(26): z = -1.25 - r.random() * 1.5; S.sph(r.uniform(.03, .1), (-4.6 + i * .37, -.05, z), STONE if i % 3 else EARTH, sc=(1.3, .5, .8), seg=8)
for i in range(60): S.sph(r.uniform(.008, .02), (J(4.6), .05, -.1 - r.random() * .4), SNOW, sc=(1.4, .4, 1), seg=6)
S.grid(lambda u, v: (-14 + 28 * u, YB - .001 + 17 * v * v, hill(-14 + 28 * u, YB + 17 * v * v)), 120, 60, SNOW)
S.box((2.4, YB, .004), (-3.8 + .0, YB / 2, .0), SNOW, bev=0) if False else None
for k in range(9):   # a trail of deep holes behind the sunk man, and flat snowshoe prints behind the other
    S.cyl(.1, .01, (-1.5 - k * .34, 1.35 + (k % 2) * .24 + k * .1, hill(-1.5 - k * .34, 1.5) + .012 + k * .004), ICEB, seg=14); S.lathe([(.11, 0), (.15, .035), (.19, 0)], (-1.5 - k * .34, 1.35 + (k % 2) * .24 + k * .1, hill(-1.5 - k * .34, 1.5) + .004), SNOW, 12)
# ---- cabin
S.group('cabin')
with S.at(1.9, 6.2, .42, rz=-.22):
    W, DP, H = 3.6, 2.6, 2.1
    for i in range(11):
        z = .1 + i * .19
        for y in (-DP / 2, DP / 2):
            for a, b in (((-W / 2 - .18, -1.42), (-.62, -.42), (.42, W / 2 + .18)) if y < 0 and .7 < z < 1.7 else ((-W / 2 - .18, -.42), (.42, W / 2 + .18)) if y < 0 and z < 1.9 else ((-W / 2 - .18, W / 2 + .18),)):
                S.cyl(.1, b - a, ((a + b) / 2, y, z), LOG, 'x', 12)
                for e in (a, b): S.cyl(.082, .012, (e, y, z), LOGE, 'x', 12)
        for x in (-W / 2, W / 2): S.cyl(.1, DP + .36, (x, 0, z + .095), LOG, 'y', 12); S.cyl(.082, .012, (x, -DP / 2 - .185, z + .095), LOGE, 'y', 12)
    S.box((.84, .06, 1.8), (0, -DP / 2, .95), RED); [S.box((.17, .03, 1.7), (-.3 + q * .2, -DP / 2 - .04, .95), RED, bev=.008) for q in range(4)]; S.sph(.03, (.3, -DP / 2 - .08, .95), YEL, seg=8); S.box((1.0, .14, .1), (0, -DP / 2 - .02, 1.9), OAKD)
    S.box((.8, .02, .98), (-1.02, -DP / 2 + .02, 1.2), WIN, bev=0); [S.box((.05, .08, 1.0), (-1.02 + q * .39, -DP / 2 - .03, 1.2), CREAM) for q in (-1, 0, 1)]; [S.box((.84, .08, .05), (-1.02, -DP / 2 - .03, 1.2 + q * .48), CREAM) for q in (-1, 0, 1)]; S.box((.95, .16, .06), (-1.02, -DP / 2 - .06, .68), SNOW, bev=.03)
    for s in (-1, 1): S.box((W + .8, 1.75, .09), (0, s * .78, 2.72), OAKD, rot=(-s * .62 * -1 if False else s * -.62, 0, 0)); S.box((W + .95, 1.82, .2), (0, s * .76, 2.86), SNOW, bev=.09, rot=(s * -.62, 0, 0), seg=3)
    for s in (-1, 1): S.prism([(-DP / 2, 0), (DP / 2, 0), (0, .95)], 0, .08, LOG) if False else None
    for i in range(16): S.lathe([(0, -.1 - r.random() * .2), (.012, -.05), (.022, 0)], (-2.1 + i * .28, -1.56, 2.18), ICEB, 7)
    S.box((.5, .5, 1.5), (1.05, .2, 3.1), STONE, bev=.03); [S.box((.24, .03, .13), (.93 + (q % 2) * .24, -.06, 2.6 + (q // 2) * .16), STONE, bev=.02) for q in range(14)]; S.box((.62, .62, .14), (1.05, .2, 3.92), SNOW, bev=.05)
    for a in range(5):
        for b in range(7 - a): S.cyl(.075, .5, (.72 + b * .16 + a * .08, -DP / 2 - .36, .08 + a * .135), LOG, 'y', 10); S.cyl(.062, .01, (.72 + b * .16 + a * .08, -DP / 2 - .615, .08 + a * .135), LOGE, 'y', 10)
    S.box((1.3, .5, .1), (1.2, -DP / 2 - .36, .82), SNOW, bev=.045, seg=3); S.box((1.4, .7, .12), (0, -DP / 2 - .4, .02), PINE)
# ---- pines, near and far
S.group('trees')
def pine(x, y, h, m):
    z = hill(x, y); S.cyl(h * .045, h * .3, (x, y, z + h * .12), OAKD, seg=10); n = 5
    for i in range(n):
        t = i / n; rr = h * .3 * (1 - t * .78); zz = z + h * (.2 + t * .66); hh = h * .27
        q = [(rr * .55, zz * 0 + .0), (rr, -.03 * h), (rr * .5, hh * .45), (.012, hh)]
        S.lathe(q, (x, y, zz), m, 14, rot=(J(.05), J(.05), J(3)))
        nn = 22; S.grid(lambda u, v, rr=rr, hh=hh, zz=zz, ph=J(9): ((lambda a, k: (x + math.cos(a) * rr * k, y + math.sin(a) * rr * k, zz + hh * (1 - k) * .9 + .022 * h))(pi * 2 * u, .06 + (.52 + .2 * math.sin(u * math.tau * 5 + ph) + .1 * math.sin(u * math.tau * 11 + ph)) * v)), 44, 5, SNOW)
for i, (x, y, h) in enumerate([(-2.6, 4.2, 3.4), (-4.1, 5.4, 4.4), (-1.3, 7.2, 4.8), (-5.8, 7.5, 5.2), (4.7, 5.2, 4.3), (5.9, 7.6, 5.2), (-3.2, 9, 5.4), (.4, 10, 5.6), (3.8, 10.4, 5.8), (-7.6, 10, 6), (7.8, 10.5, 6), (-.9, 12.5, 6), (6.0, 13, 6.4), (-5.4, 13, 6.4), (2.4, 13.6, 6.2)]): pine(x, y, h, (G1, G2, G3)[i % 3])
# ---- props
S.group('props')
for k in range(6):   # rail fence
    x = -5.2 + k * .95; y = 2.9; z = hill(x, y); S.box((.11, .11, .9), (x, y, z + .4), OAKD, bev=.02, rot=(J(.05), J(.06), 0)); S.box((.17, .17, .07), (x, y, z + .88), SNOW, bev=.03, seg=3)
    if k < 5: [(S.box((.98, .05, .09), (x + .47, y - .06, z + q), PINE, bev=.015, rot=(0, J(.04), 0)), S.box((.94, .07, .035), (x + .47, y - .06, z + q + .06), SNOW, bev=.015)) for q in (.35, .66)]
with S.at(3.0, 2.4, hill(3.0, 2.4), rz=-.35):   # sled with logs and a lantern
    for s in (-.26, .26): S.pipe([(-.75, s, .05), (.6, s, .05), (.85, s, .16), (.8, s, .36)], .022, STEEL, fil=.12); [S.cyl(.018, .2, (q, s, .15), OAKD, seg=8) for q in (-.55, 0, .5)]
    for q in range(4): S.box((1.45, .13, .03), (-.02, -.23 + q * .155, .26), RED, bev=.01)
    for q in range(3): S.cyl(.09, .9, (-.1, -.18 + q * .18, .37), LOG, 'x', 12); S.cyl(.076, .012, (-.555, -.18 + q * .18, .37), LOGE, 'x', 12)
    S.cyl(.09, .9, (-.1, -.09, .52), LOG, 'x', 12)
with S.at(2.35, 1.75, hill(2.35, 1.75)):   # signpost
    S.box((.1, .1, 1.55), (0, 0, .7), OAKD, bev=.02); S.box((.95, .05, .3), (.12, -.07, 1.22), CREAM, bev=.02, rot=(0, .04, 0)); S.text('DEEP SNOW', .17, (.12, -.098, 1.215), INK, rot=(pi / 2, .04, 0)); S.box((1.0, .13, .07), (.12, -.05, 1.41), SNOW, bev=.03, seg=3)
for x, y in ((-2.0, 2.3), (.2, 3.4), (1.0, 2.6), (-3.2, 1.7), (3.8, 3.3)): S.sph(r.uniform(.14, .28), (x, y, hill(x, y)), SNOW, sc=(1.6, 1, .6), seg=14)
S.group('far')
for k, (h, y, m) in enumerate([(7.5, 30, MT2), (5.2, 24, MT)]):
    p = [(-26, -1)] + [(26, -1)] + [(26 - i * 2.6, 1.5 + h * (.45 + .55 * abs(math.sin(i * 1.7 + k * 2)))) for i in range(21)]; S.prism(p, y, y + .2, m)
    for i in range(21):
        q = .45 + .55 * abs(math.sin(i * 1.7 + k * 2)); x = 26 - i * 2.6; z = 1.5 + h * q
        if q > .85: S.prism([(x - .8, z - .85), (x - .3, z - .6), (x, z - .95), (x + .4, z - .62), (x + .85, z - .9), (x, z + .02)], y - .1, y, SNOW)
world('#a8ccff', .75); area((-6, -7, 9), (0, 3, 0), 3.5, 1500, '#fff0d4'); area((5, -9, 5), (0, 2, 0), 8, 260, '#cfe0ff')
VIEWS = {'wide': ((0, -9, 1.5), (0, 1, 1.0), 4.2), 'mid': ((.2, -7, 1.1), (-.2, 1, .7), 2.6)}
ATLAS = {'a': ['ground'], 'b': ['cabin', 'far'], 'c': ['trees', 'props']}
EYES = [(0, -9, 1.5), (-2, -7, 1), (2, -7, 1.4), (0, -5, 2.4), (0, -5, .2), (-1, -3, .3)]
if __name__ == '__main__': main(S, VIEWS, 'snow1959', ATLAS, EYES)
