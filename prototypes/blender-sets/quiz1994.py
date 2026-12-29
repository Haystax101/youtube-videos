"""A small joyful 1994 TV quiz stage (the "next goal counts double" analogy). Original set, invented signs. Blender axes: x = x, y = -z(three), z = y(three).
Tall on purpose: podiums, then the x2 lamp board, then LAST QUESTION, then the valance and lamps fill a 9:16 frame. Live parts (lamps on/off, scores) are in quiz1994.js.

  /tmp/bl.sh quiz1994.py preview /tmp/q.png wide,mid,left 40 12   |   bake OUTDIR 3072 1536 48
Stage floor z 0, x -3.4..3.4, front edge y 0 (three z 0), back wall y 4.6. Stand marks: contestants behind the podiums (three x -1.45 / 1.45, y .22, z -2.05), host (0, 0, -2.6)."""
import sys, os, inspect; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud, bset
from bset import *
reset(); S = Set(); r = random.Random(4); pi = math.pi
_text = S.text; S.text = lambda *a, **k: _text(*a, **{'ext': 0, **k})
def J(a): return r.uniform(-a, a)
P_ = lambda n, c, w='#ffe9c8', a=.25, **k: mat(n, c, wear=w, wearamt=a, **{'var': .06, 'grime': .35, **k})
RED = P_('red', '#e2332f'); BLUE = P_('blue', '#2458d2', '#a8c0f4'); YEL = P_('yel', '#ffc72c', '#fff2c0'); PINK = P_('pink', '#ff6f9f'); PURP = P_('purp', '#5b2fa8', '#a88be0'); PURD = P_('purd', '#3a1d78', '#7a5cc0'); TEAL = P_('teal', '#1fb0ae', '#c0f0ea'); CREAM = P_('cream', '#fff0cf', '#d8b98a'); WHITE = P_('white', '#fffaf0', '#c8bfb0'); ORNG = P_('orng', '#ff8a30'); GOLD = P_('gold', '#f2b43a', '#ffe9a8', .5, var=.1); NAVY = P_('navy', '#1d2350', '#5a66a8')
BLACK = P_('black', '#25232e', '#6a6876'); DARK = mat('dark', '#15141d', 'flat', grime=0); STEEL = P_('steel', '#b8c0ca', '#eef2f6'); DST = P_('dst', '#59616e', '#a0a8b4'); OFF = mat('off', '#fff2c8', 'flat', grime=.2)
VEL = [mat('vel%d' % i, c, 'cloth', grime=.55, var=.05) for i, c in enumerate(['#d3202c', '#b81626'])]; FRN = mat('frn', '#ffc93c', 'cloth', grime=.4)
BA, BC, BX, RL, RR = mat('bulb_a', '#ffe9a8', glow=2.2), mat('bulb_c', '#ffe9a8', glow=2.2), mat('bulb_x', '#fff0b0', glow=1.4), mat('redl_l', '#ff4a32', glow=.9), mat('redl_r', '#ff4a32', glow=.9)
def tri(P, m, y): S.add([(x, y, z) for x, z in P], [list(range(len(P)))], m, tc=[(x, z, 0) for x, z in P])
def disc(x, z, a, m, y, n=40): tri([(x + a * math.cos(i * math.tau / n), z + a * math.sin(i * math.tau / n)) for i in range(n)], m, y)
def star(x, z, R0, m, y, n=5, k=.45): tri([(x + (R0 if i % 2 == 0 else R0 * k) * math.sin(-i * pi / n), z + (R0 if i % 2 == 0 else R0 * k) * math.cos(i * pi / n)) for i in range(2 * n)], m, y)
def tfit(t, w, h, loc, m, font='impact', sp=1.02):
    c = bpy.data.curves.new('q', 'FONT'); c.body = t; c.size = 1; c.space_character = sp; c.font = bpy.data.fonts.load(bset.FONTS[font], check_existing=True); o = bpy.data.objects.new('q', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); d = o.dimensions.copy(); bpy.data.objects.remove(o); bpy.data.curves.remove(c); S.text(t, min(w / d.x, h / d.y), loc, m, font=font, sp=sp)
CNT = [0]
def bulb(x, y, z, rad=.045, face=True):
    CNT[0] += 1; m = [BA, BC][CNT[0] % 2]
    if face: S.cyl(rad * 1.35, .02, (x, y + .012, z), GOLD, 'y', 12, bev=.004)
    S.sph(rad, (x, y - .012, z), m, seg=10)
def frame_bulbs(x0, x1, z0, z1, y, step, rad=.045):
    n = round((x1 - x0) / step); m = round((z1 - z0) / step); [bulb(x0 + (x1 - x0) * i / n, y, z1, rad) for i in range(n + 1)]; [bulb(x1, y, z1 - (z1 - z0) * i / m, rad) for i in range(1, m)]; [bulb(x1 - (x1 - x0) * i / n, y, z0, rad) for i in range(n + 1)]; [bulb(x0, y, z0 + (z1 - z0) * i / m, rad) for i in range(1, m)]
# =============================================================== FLOOR: painted sunburst round the host's star, steps with footlights
S.group('floor'); HXY = (0, 2.6); n = 44
def edge(a):
    dx, dy = math.cos(a), math.sin(a); t = 99
    for v, d, lo, hi in ((HXY[0], dx, -3.9, 3.9), (HXY[1], dy, 0, 4.7)):
        if abs(d) > 1e-6: t = min(t, ((hi if d > 0 else lo) - v) / d)
    return (HXY[0] + dx * t, HXY[1] + dy * t)
CORN = [math.atan2(y - HXY[1], x - HXY[0]) for x in (-3.9, 3.9) for y in (0, 4.7)]
for k in range(n):
    a0, a1 = k * math.tau / n - pi, (k + 1) * math.tau / n - pi; A = [a0] + sorted(c for c in CORN if a0 < c < a1) + [a1]; ring = [(HXY[0] + .62 * math.cos(a), HXY[1] + .62 * math.sin(a)) for a in (a1, a0)]; P = [edge(a) for a in A] + ring; S.add([(x, y, 0) for x, y in P], [list(range(len(P)))], [CREAM, ORNG][k % 2])
def fdisc(a, m, z): S.add([(HXY[0] + a * math.cos(i * math.tau / 48), HXY[1] + a * math.sin(i * math.tau / 48), z) for i in range(48)], [list(range(48))], m)
fdisc(.75, PURP, .002); fdisc(.68, YEL, .004); fdisc(.63, PURP, .006); S.add([(HXY[0] + (.56 if i % 2 == 0 else .25) * math.sin(-i * pi / 5), HXY[1] - (.56 if i % 2 == 0 else .25) * math.cos(i * pi / 5) * -1, .008) for i in range(10)], [list(range(10))], YEL)
for k, (z, y0, m, m2) in enumerate(((-.2, -.42, PURP, YEL), (-.4, -.84, PINK, YEL), (-.6, -1.26, PURP, YEL))):
    S.box((7.8, .43, .02), (0, y0 + .21, z), [CREAM, ORNG, CREAM][k], bev=0); S.box((7.8, .04, .2), (0, y0 + .42, z + .1), m, bev=0); S.box((7.8, .07, .05), (0, y0 + .41, z + .185), m2, bev=.012)
    for i in range(20): bulb(-3.7 + i * 7.4 / 19, y0 + .395, z + .085, .035)
S.box((7.8, .04, .2), (0, -1.26, -.7), PINK, bev=0); S.box((7.8, .07, .05), (0, -1.27, -.615), YEL, bev=.012); [bulb(-3.7 + i * 7.4 / 19, -1.285, -.715, .035) for i in range(20)]; S.box((12, 3.4, .02), (0, -2.9, -.81), NAVY, bev=0)
for k in range(60): S.add([(x + dx, y + dy, -.796) for x, y in [(J(3.6), -2.6 + J(1.2))] for dx, dy in ((0, 0), (.05, .01), (.04, .06), (-.01, .05))], [[0, 1, 2, 3]], [RED, YEL, TEAL, PINK, WHITE][k % 5])
# =============================================================== BACK WALL: rays, stars, lamp columns
S.group('wall'); YB = 4.6; c0 = (0, 3.2)
for k in range(36):
    a0, a1 = k * math.tau / 36, (k + 1) * math.tau / 36; R0 = 9.5; P = [(c0[0] + math.cos(a) * rr, c0[1] + math.sin(a) * rr) for a, rr in ((a0, 1.0), (a0, R0), (a1, R0), (a1, 1.0))]
    def clip(P, ax, v, s):
        out = []
        for i in range(len(P)):
            p, q = P[i], P[(i + 1) % len(P)]; ip, iq = s * (p[ax] - v) <= 0, s * (q[ax] - v) <= 0
            if ip: out.append(p)
            if ip != iq: t = (v - p[ax]) / (q[ax] - p[ax]); out.append(tuple(p[j] + (q[j] - p[j]) * t for j in (0, 1)))
        return out
    for ax, v, s in ((0, 3.9, 1), (0, -3.9, -1), (1, 8.4, 1), (1, 0, -1)): P = clip(P, ax, v, s) if P else P
    if len(P) > 2: tri(P, [TEAL, PURP][k % 2], YB)
S.box((7.8, .06, .5), (0, YB - .04, .25), PINK, bev=0); S.box((7.8, .1, .07), (0, YB - .06, .52), YEL, bev=.015); [disc(-3.6 + i * .6, .26, .14, [YEL, WHITE][i % 2], YB - .075, 20) for i in range(13)]
for q in (-1, 1):
    with S.at(q * 2.28, YB - .22, 0):        # lamp columns
        S.box((.62, .3, 5.9), (0, .02, 2.95), YEL, bev=.03); S.box((.46, .05, 5.7), (0, -.14, 2.95), RED if q > 0 else BLUE, bev=.01); [bulb(0, -.18, .35 + i * .37, .075) for i in range(15)]; S.box((.8, .44, .2), (0, 0, 5.95), PINK, bev=.04); S.box((.8, .44, .24), (0, 0, .12), PINK, bev=.04); S.sph(.26, (0, 0, 6.24), GOLD, seg=20)
    for k, (x, z, s, m) in enumerate([(1.5, 1.9, .2, YEL), (1.78, 3.1, .15, PINK), (1.3, .95, .14, WHITE), (.8, 1.55, .12, YEL)]): star(q * x, z, s, m, YB - .02)
# =============================================================== x2 LAMP BOARD (centre z 3.05) and the LAST QUESTION sign (z 5.05)
S.group('board'); BY = 3.95
S.cyl(1.12, .26, (0, BY + .13, 3.05), GOLD, 'y', 56, bev=.05); S.cyl(1.0, .06, (0, BY - .01, 3.05), PURD, 'y', 56, bev=.01); S.cyl(.84, .03, (0, BY - .05, 3.05), RED, 'y', 56, bev=.01)
[bulb(1.05 * math.cos(a), BY - .02, 3.05 + 1.05 * math.sin(a), .06) for a in [i * math.tau / 28 for i in range(28)]]
for q, pts in (('x', [((-.62, 2.72), (-.12, 3.24)), ((-.62, 3.24), (-.12, 2.72))]), ('2', [((.10, 3.30), (.13, 3.45), (.30, 3.54), (.48, 3.46), (.54, 3.28), (.46, 3.1), (.10, 2.66), (.58, 2.66))])):
    for ln in pts:        # channel letters: white tray, lamps inside
        S.pipe([(x, BY - .075, z) for x, z in ln], .105, GOLD, seg=10, fil=.05); S.pipe([(x, BY - .1, z) for x, z in ln], .085, OFF, seg=10, fil=.05); P = [Vector((x, 0, z)) for x, z in ln]; L = [(P[i + 1] - P[i]).length for i in range(len(P) - 1)]; T = sum(L); nb = max(2, round(T / .135))
        for i in range(nb + 1):
            d = T * i / nb
            for j, l in enumerate(L):
                if d <= l + 1e-6 or j == len(L) - 1: p = P[j].lerp(P[j + 1], min(1, d / l)); break
                d -= l
            S.sph(.052, (p.x, BY - .185, p.z), BX, seg=12)
for q in (-1, 1):       # arrows of lamps pointing at the board, hanging rods
    with S.at(q * 1.62, BY + .1, 3.05): tri([(q * -.34, 0), (q * .16, .34), (q * .16, -.34)][::1 if q < 0 else 1] if q > 0 else [(.34, 0), (-.16, .34), (-.16, -.34)][::1], YEL, -.03); S.prism([(-.4, 0), (.2, -.42), (.2, .42)] if q > 0 else [(.4, 0), (-.2, .42), (-.2, -.42)], 0, .1, PINK); [bulb(q * (-.22 + .1 * i), -.045, 0, .035) for i in range(4)]
    S.pipe([(q * .9, BY + .15, 3.7), (q * .9, BY + .15, 8.0)], .025, STEEL, seg=8)
SY = 3.55
with S.at(0, SY, 5.05):
    S.box((4.5, .24, 1.5), (0, .12, 0), GOLD, bev=.06); S.box((4.24, .06, 1.24), (0, -.01, 0), NAVY, bev=.02); tfit('LAST', 2.2, .5, (0, -.05, .29), YEL, sp=1.12); tfit('QUESTION', 3.8, .56, (0, -.05, -.29), WHITE, sp=1.12); [star(q * 1.5, .29, .22, RED, -.05) for q in (-1, 1)]; frame_bulbs(-2.17, 2.17, -.67, .67, -.02, .17, .045)
    S.prism([(.75 * math.cos(a), .7 + .55 * math.sin(a)) for a in [i * pi / 24 for i in range(25)]], .04, .2, GOLD); S.prism([(.66 * math.cos(a), .72 + .46 * math.sin(a)) for a in [i * pi / 24 for i in range(25)]], .01, .1, PINK); S.text('?', .62, (0, -.002, .94), WHITE, font='impact')
# =============================================================== CURTAINS: side legs, gold ties, swagged valance with fringe
S.group('curtain')
def leg(q):
    def fn(u, v):
        z = 7.6 * (1 - v); tie = math.exp(-((z - 1.9) / .75) ** 2); w = 1.35 - .55 * tie; x = 3.95 - w * u - .0 * tie; return (q * x, .85 + .14 * math.sin(u * 34) * (1 - .3 * tie) + .1 * u, z)
    S.grid((lambda u, v: fn(1 - u, v)) if q > 0 else fn, 90, 26, VEL, lambda u, v: 1 if math.sin((u if q < 0 else 1 - u) * 34) > .3 else 0)
    S.pipe([(q * 3.95, .62, 1.95), (q * 3.5, .66, 1.86), (q * 3.12, .74, 1.96), (q * 3.12, 1.1, 1.98)], .055, GOLD, seg=10, fil=.2); S.lathe([(0, 0), (.1, .02), (.07, .32), (.09, .4), (.05, .46), (0, .47)], (q * 3.35, .58, 1.36), GOLD, 14)
    for k in range(26): x = 3.95 - 1.32 * k / 25; S.box((.045, .05, .16), (q * x, .84 + .14 * math.sin(k / 25 * 34) + .1 * k / 25, .09), FRN, bev=0)
leg(-1); leg(1)
for k in range(5):
    x0 = -3.9 + k * 1.56; y = .42 + .05 * (k % 2)
    fn = lambda u, v, x0=x0, y=y: (x0 + 1.56 * u, y - .05 * math.sin(v * 22) - .12 * math.sin(pi * u) * v, 7.75 - v * (.5 + .62 * math.sin(pi * u) ** .8)); S.grid(lambda u, v: fn(u, 1 - v), 22, 26, VEL, lambda u, v: 1 if math.sin((1 - v) * 22) > .2 else 0)
    for i in range(24): u = (i + .5) / 24; p = fn(u, 1); S.box((.055, .03, .17), (p[0], p[1] - .02, p[2] - .06), FRN, bev=0)
for k in range(6): x = -3.9 + k * 1.56; S.lathe([(0, 0), (.1, .03), (.06, .42), (.12, .55), (.05, .66), (0, .67)], (x, .33, 6.55), GOLD, 14); S.sph(.13, (x, .33, 7.3), GOLD, seg=14); S.pipe([(x, .33, 7.2), (x, .36, 7.7)], .04, GOLD, seg=8)
S.box((8.2, .34, .5), (0, .3, 7.98), GOLD, bev=.06); S.box((8.0, .05, .32), (0, .1, 7.98), RED, bev=.01); [bulb(-3.8 + i * .4, .07, 7.98, .07) for i in range(20)]
# =============================================================== PODIUMS with buzzers and blank score plates
S.group('pod')
for q, m, m2 in ((-1, BLUE, YEL), (1, RED, YEL)):
    with S.at(q * 1.45, 1.35, 0):
        S.box((1.34, .66, .12), (0, 0, .06), m2, bev=.03); S.box((1.16, .5, .86), (0, .02, .53), m, bev=.05, taper=1.06); S.box((1.42, .72, .1), (0, 0, 1.0), m2, bev=.035); S.box((1.3, .6, .03), (0, 0, 1.055), WHITE, bev=.01)
        S.box((.86, .06, .5), (0, -.265, .6), GOLD, bev=.02); S.box((.76, .03, .4), (0, -.292, .6), DARK, bev=0); [star(d, .27, .075, m2, -.262) for d in (-.36, -.12, .12, .36)]; [bulb(d, -.375, 1.0, .03) for d in [-.6 + i * .15 for i in range(9)]]
        S.box((1.3, .8, .22), (0, .72, .11), PURP, bev=.02); S.box((1.34, .84, .04), (0, .72, .165), m2, bev=.012)      # riser for the contestant, top at .22
        S.cyl(.19, .06, (0, -.05, 1.1), BLACK, seg=28, bev=.015); S.cyl(.165, .04, (0, -.05, 1.14), STEEL, seg=28, bev=.01); S.sph(.135, (0, -.05, 1.155), RL if q < 0 else RR, sc=(1, 1, .72), seg=22, half=True)
        S.pipe([(q * .5, .1, 1.06), (q * .5, .1, 1.22), (q * .36, -.04, 1.34)], .014, BLACK, seg=8, fil=.06); S.sph(.04, (q * .35, -.05, 1.35), DST, seg=12); S.box((.22, .16, .012), (q * -.45, .02, 1.076), YEL, bev=.002, rot=(0, 0, .2)); S.cyl(.035, .12, (q * -.45, .2, 1.13), WHITE, seg=14, bev=.008)
# =============================================================== TV clutter at the edges: camera, spotlights, speakers, applause sign, balloons, prize
S.group('props')
with S.at(-3.1, -1.75, -.8, rz=.5):
    for a in (.5, 2.6, 4.7): S.pipe([(.5 * math.cos(a), .5 * math.sin(a), .07), (0, 0, .5)], .035, DST, seg=8); S.sph(.07, (.5 * math.cos(a), .5 * math.sin(a), .07), BLACK, seg=10)
    S.cyl(.06, .75, (0, 0, .8), STEEL, seg=14); S.box((.36, .72, .42), (0, 0, 1.38), PURP, bev=.05); S.box((.37, .5, .1), (0, 0, 1.38), YEL, bev=.01); S.cyl(.12, .3, (0, .48, 1.38), BLACK, 'y', 22, bev=.02); S.cyl(.15, .08, (0, .64, 1.38), DST, 'y', 22, bev=.02); S.box((.2, .26, .2), (0, -.3, 1.7), BLACK, bev=.03); [S.cyl(.17, .09, (0, d, 1.74), DST, 'x', 22, bev=.02) for d in (.02, .3)]; S.pipe([(.1, -.36, 1.3), (.2, -.7, 1.15)], .02, BLACK, seg=8); S.box((.05, .3, .16), (.21, .06, 1.52), WHITE, bev=.01); S.text('TV 1', .16, (.24, .06, 1.52), INK if False else NAVY, rot=(pi / 2, 0, pi / 2), font='impact')
for q in (-1, 1):      # side drapes, so a camera at an angle never looks past the set
    sd = lambda u, v, q=q: (q * (3.98 + .10 * math.sin(u * 60)), 4.65 - 4.0 * u, 7.9 * (1 - v)); S.grid(sd if q > 0 else (lambda u, v: sd(1 - u, v)), 100, 4, [PURP, PURD], lambda u, v, q=q: 1 if math.sin((u if q > 0 else 1 - u) * 60) * 1 > .3 else 0)
    S.box((3.5, .1, 9.4), (q * 5.7, .62, 3.9), PURD, bev=0); S.box((.34, .34, .3), (q * 3.05, 3.4, 1.16 + .12), PINK, bev=.03); S.box((.38, .38, 1.12), (q * 3.05, 3.4, .56), [TEAL, YEL][q > 0], bev=.03); [S.box((.4, .4, .09), (q * 3.05, 3.4, z), WHITE, bev=.02) for z in (.06, 1.1)]
    with S.at(q * 3.35, 2.45, 0): S.box((.7, .5, 1.5), (0, 0, .75), BLACK, bev=.04); [S.cyl(rr, .04, (0, -.26, z), DST, 'y', 26) for rr, z in ((.26, .42), (.17, 1.02))]; [S.cyl(rr, .05, (0, -.28, z), YEL, 'y', 20) for rr, z in ((.1, .42), (.07, 1.02))]
    for k in range(7): a = k * 1.7; x, y, z = q * (3.05 + .24 * math.cos(a)), 3.4 + .22 * math.sin(a), 2.0 + .26 * (k % 4); S.sph(.19, (x, y, z), [RED, YEL, TEAL, PINK, ORNG, BLUE, WHITE][k], sc=(1, 1, 1.18), seg=18); S.pipe([(x, y, z - .22), (q * 3.05, 3.4, 1.3)], .006, WHITE, seg=4, fil=0)
S.box((1.5, .12, .5), (2.75, .2, 5.72), NAVY, bev=.03); S.box((1.4, .02, .4), (2.75, .135, 5.72), RED, bev=.005); tfit('APPLAUSE', 1.25, .26, (2.75, .118, 5.72), WHITE); S.box((1.5, .12, .5), (-2.75, .2, 5.72), NAVY, bev=.03); S.box((1.4, .02, .4), (-2.75, .135, 5.72), RED, bev=.005); tfit('ON AIR', 1.0, .26, (-2.75, .118, 5.72), WHITE); [S.pipe([(q * 2.75 + d, .2, 5.95), (q * 2.75 + d, .2, 7.0)], .015, STEEL, seg=6) for q in (-1, 1) for d in (-.6, .6)]
S.pipe([(-3.8, 1.7, 7.0), (3.8, 1.7, 7.0)], .05, STEEL, seg=10)
for k, x in enumerate((-2.6, -1.3, 0, 1.3, 2.6)):
    with S.at(x, 1.7, 6.8, rx=-.5, ry=x * -.12): S.lathe([(0, .3), (.12, .28), (.15, .1), (.22, -.12), (.23, -.14), (.2, -.12), (.12, .1), (0, .12)][::-1], (0, 0, 0), BLACK, 22); S.sph(.11, (0, 0, .02), BA if k % 2 else BC, seg=14); [S.box((.02, .2, .22), (.23 * a, 0, -.2), BLACK, bev=0, rot=(0, a * -.3, 0)) for a in (-1, 1)]
# =============================================================== LIGHT
world('#b8a4ff', .5)
area((0, -6, 6.5), (0, 2.5, 1.6), 3.5, 620, '#fff0d8'); area((-5, -4, 5), (0, 3.5, 3), 3, 260, '#ffd8ec'); area((5, -4, 5), (0, 3.5, 3), 3, 260, '#d8e8ff'); area((0, 1.2, 6.6), (0, 3.6, 1.0), 2.5, 120, '#fff4dc'); area((0, 1.0, 2.2), (0, 4.6, 5), 3, 60, '#ffd0f0')
for o in bpy.data.objects:
    if o.type == 'LIGHT': o.visible_camera = False
VIEWS = {'wide': ((0, -13.2, 3.4), (0, 2, 3.2), 5.4), 'mid': ((-.4, -5.5, 2.0), (0, 2.4, 1.95), 3.7), 'left': ((.9, -3, 1.9), (-1.45, 1.8, 1.4), 2.4), 'x2': ((0, -3, 2.8), (0, 3.9, 3.4), 2.8), 'low': ((1.6, -4, .9), (-.4, 3, 2.9), 4.6)}
ATLAS = {'p': ['floor', 'pod', 'props'], 'q': ['wall', 'board', 'curtain']}
EYES = [(x, y, z) for x in (-2.6, 0, 2.6) for y in (-13, -6, -3, -.6) for z in (.6, 1.8, 3.6)] + [(0, 2.6, 1.7), (-1, 3.4, 1.8), (1, 3.4, 1.8)]
def cpu_denoise():
    """bset.denoise renders through EEVEE, which needs EGL; a headless cloud box has none and Blender aborts. Cycles runs the same compositor on the CPU."""
    d = inspect.getsource(bset.denoise); q = "sc.render.engine = 'BLENDER_EEVEE'"; assert q in d; exec(d.replace(q, "sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.device = 'CPU'; sc.render.compositor_device = 'CPU'"), bset.__dict__)
if sys.platform != 'darwin': cpu_denoise()
if __name__ == '__main__': bset.main(S, VIEWS, 'quiz1994', ATLAS, EYES)
