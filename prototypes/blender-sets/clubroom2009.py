"""A modern (2009) rugby club dressing room under a stand, cut open: kit stalls, treatment table, taps, tactics board, corridor through the door.
Original set (episodes 049 and 048); the club, its colours and signs are generic. Blender axes: x = x, y = -z(three), z = y(three).

  BL/bin/python clubroom2009.py -- preview OUT.png wide,door 45 12   |   -- bake OUTDIR 4096 2048 48        (BL: see cpubake.py)
Room box x -3..3, y 0 (open front) .. 4.5, floor z 0, ceiling 3.0. Doorway x 0.9..1.9 in the back wall (no leaf: it is a live prop), 2.15 high."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset, cpubake
from bset import *
cpubake.fonts(); reset(); S = Set(); r = random.Random(31); pi = math.pi
_text = S.text; S.text = lambda *a, **k: _text(*a, **{'ext': 0, 'font': 'anton', **k})
def J(a): return r.uniform(-a, a)
def hang(fn, nu, nv, m, mids=None):
    """cloth whose lit side is the one you see (u mirrored against S.grid)"""
    S.grid(lambda u, v: fn(1 - u, v), nu, nv, m, (lambda u, v: mids(1 - u, v)) if mids else None)
WHITE = mat('white', '#f8f8f4', wear='#a8aeb8', wearamt=.3, var=.03, grime=.4); CREAM = mat('cream', '#f3ead2', var=.05, grime=.4); TILE = mat('tile', '#f2f6f8', wear='#c0ccd4', wearamt=.25, var=.04, grime=.35); TILET = mat('tilet', '#1b8f97', wear='#8ad0d4', wearamt=.3, var=.08, grime=.3); GROUT = mat('grout', '#b8c0c6', 'concrete', grime=.3)
NAVY = mat('navy', '#1d2f63', wear='#5a78b8', wearamt=.35, var=.08); NAVYL = mat('navyl', '#34509a', wear='#7a98d0', var=.08); TEAL = mat('teal', '#137f86', wear='#8accd0', wearamt=.35, var=.08); MAG = mat('mag', '#c81f6c', wear='#f09ac0', wearamt=.3, var=.05); SKYB = mat('skyb', '#5fb9ea', wear='#c4e6f8', wearamt=.3, var=.05); YEL = mat('yel', '#f6bf2c', wear='#7a6a4a', wearamt=.3, var=.05); RED = mat('red', '#dc2f2b', wear='#f0b0a0', wearamt=.3, var=.05); GRN = mat('grn', '#249a55', wear='#a0dcb8', wearamt=.3, var=.06); ORA = mat('ora', '#f58220', var=.05)
STEEL = mat('steel', '#bcc5ce', wear='#eef2f6', var=.08); DSTEEL = mat('dsteel', '#5f6975', wear='#a8b2bc', var=.1); GALV = mat('galv', '#c9d0d4', wear='#949ca2', var=.1); BLACK = mat('black', '#25262e', wear='#666873', wearamt=.4); RUB = mat('rub', '#3a4152', var=.12, wear='#5e6678', wearamt=.4); COP = mat('cop', '#cf7a40', wear='#f0b48a', var=.1)
OAK = mat('oak', '#dba765', 'wood', wear='#f0cd98', wearamt=.4, col2='#b47d40'); OAKD = mat('oakd', '#a86f3a', 'wood', wear='#d09a60', wearamt=.4, col2='#7c4c26'); PINE = mat('pine', '#efcb92', 'wood', wear='#f8e2b8', wearamt=.3, col2='#d2a268')
CONC = mat('conc', '#c2c4c4', 'concrete', wear='#e0e2e2', wearamt=.4, var=.09); CUT = mat('cut', '#cfc8ba', 'concrete', var=.08, grime=.25); CUTD = mat('cutd', '#a9a498', 'concrete', var=.1, grime=.4); BRICK = mat('brick', '#c2603f', 'concrete', wear='#e09a78', var=.18); EARTH = mat('earth', '#7a5a44', 'concrete', var=.2)
FLO = mat('flo', '#3f6aa8', wear='#7fa4d4', wearamt=.35, var=.07, grime=.35); FLO2 = mat('flo2', '#345a94', wear='#7fa4d4', wearamt=.35, var=.07, grime=.35); VIN = mat('vin', '#2f66c8', 'leather', wear='#8ab0f0', wearamt=.35, var=.06); LEAB = mat('leab', '#26262e', 'leather', wear='#666666', wearamt=.4)
CLW = mat('clw', '#fbf9f2', 'cloth', grime=.35, var=.04); CLT = mat('clt', '#eef2f4', 'cloth', grime=.35, var=.04); CLS = mat('cls', '#5fb9ea', 'cloth', grime=.3); CLM = mat('clm', '#c81f6c', 'cloth', grime=.3); CLBR = mat('clbr', '#5a3420', 'cloth', grime=.3); CLG = mat('clg', '#2f9a4e', 'cloth', grime=.3); CLGR = mat('clgr', '#9aa0aa', 'cloth', grime=.3); CLK = mat('clk', '#26272f', 'cloth', grime=.3); CLN = mat('cln', '#22386f', 'cloth', grime=.3); CLR = mat('clr', '#dc3431', 'cloth', grime=.3)
INK = mat('ink', '#1b1b24', 'flat', grime=0); DARK = mat('dark', '#14151d', 'flat', grime=0); PAPER = mat('paper', '#fdf8ea', var=.03, grime=.2); WBD = mat('wbd', '#fbfdff', var=.015, grime=.1); MIRR = mat('mirr', '#b4dbe8', var=.05, grime=.3); MIRL = mat('mirl', '#e4f5fa', var=.03, grime=.1); MK = [mat('mk%d' % i, c, 'flat', grime=0) for i, c in enumerate(['#1f5fd0', '#d8262c', '#1a1b24', '#1f9a50'])]
TUBE = mat('bulbc', '#f2f9ff', glow=3); REDL = mat('redl', '#ff4a32', glow=2)
HX, D, CZ, DX0, DX1, DH = 3.0, 4.5, 3.0, .9, 1.9, 2.15
# =============================================================== FLOOR: sheet vinyl squares, cut slab, service void below
S.group('shell'); T_ = .5
S.box((2 * HX + .7, D + .3, .2), (0, D / 2 + .15, -.14), CONC, bev=0)
for i in range(12):
    for j in range(9): S.box((T_ - .006, T_ - .006, .03), (-HX + T_ / 2 + i * T_, T_ / 2 + j * T_, -.015), FLO if (i + j) % 2 else FLO2, bev=.003, seg=1)
S.box((2 * HX + .7, .05, .045), (0, -.02, -.028), MAG, bev=.006); S.box((2 * HX + .7, .07, .2), (0, -.03, -.152), CUT, bev=.01); [S.cyl(.02, .012, (-3.1 + i * .3, -.068, -.2), COP, 'y', 10) for i in range(22)]
S.group('below'); zb = -1.5
S.box((2 * HX + .7, 2.6, .1), (0, 1.3, zb - .05), CONC, bev=0); S.box((2 * HX + .7, .1, 1.3), (0, 2.1, -.87), TEAL, bev=0)
for sx in (-1, 1):
    S.box((.28, .5, 1.3), (sx * (HX + .2), .22, -.88), CUT, bev=.012); [S.box((.12, .03, .066), (sx * (HX + .2) + q * .068, -.035, zb + .08 + j * .085), BRICK, bev=.008) for j in range(15) for q in (-1, 1)]
S.box((2 * HX + .7, .5, .12), (0, .22, zb - .1), CUT, bev=.012); [S.sph(r.uniform(.05, .12), (-3.3 + i * .21, J(.03), zb - .22 + J(.03)), EARTH, sc=(1.3, .8, .7), seg=8) for i in range(32)]
for k, (z, c, q) in enumerate(((-.5, RED, .055), (-.66, SKYB, .055), (-.86, YEL, .035), (-.98, GALV, .075))):
    S.pipe([(-3.2, .95 + k * .05, z), (3.2, .95 + k * .05, z)], q, c, seg=14); [S.cyl(q * 1.5, .05, (x + k * .13, .95 + k * .05, z), DSTEEL, 'x', 14) for x in (-2.6, -1.3, .1, 1.4, 2.7)]
def wheel(x, y, z, rad, m):
    with S.at(x, y, z, rx=pi / 2): S.pipe([(rad * math.cos(a), rad * math.sin(a), .09) for a in [i * math.tau / 16 for i in range(16)]], rad * .13, m, closed=True, seg=8, fil=0); [S.box((rad * 2, rad * .16, rad * .1), (0, 0, .09), m, bev=.002, rot=(0, 0, k * pi / 4), seg=1) for k in range(4)]; S.cyl(rad * .22, .03, (0, 0, .09), STEEL, seg=10); S.cyl(rad * .12, .1, (0, 0, .05), STEEL, seg=8)
for x, c in ((-1.9, RED), (-.4, SKYB), (2.0, YEL)): S.sph(.09, (x, .95, -.5 if c is RED else -.66), DSTEEL, seg=14); wheel(x, .88, -.5 if c is RED else -.66, .13, c)
with S.at(1.0, .75, zb):      # hot water tank on its side, feeding the taps
    S.cyl(.3, 1.3, (0, 0, .38), COP, 'x', 30, bev=.06); [S.cyl(.308, .04, (q * .45, 0, .38), STEEL, 'x', 30) for q in (-1, 1)]; [S.box((.08, .5, .16), (q * .45, 0, .08), DSTEEL, bev=.01) for q in (-1, 1)]; S.box((.5, .02, .18), (0, -.3, .4), PAPER, bev=.004); S.text('HOT WATER', .1, (0, -.312, .4), RED)
S.box((.7, .3, .4), (-2.4, .55, zb + .2), OAK, bev=.012); S.text('SPARE STUDS', .12, (-2.4, .395, zb + .22), INK); S.box((.5, .3, .3), (-1.6, .6, zb + .15), PINE, bev=.012); S.text('OLD SOCKS', .1, (-1.6, .445, zb + .15), INK); S.box((.45, .3, .26), (-1.62, .62, zb + .43), OAKD, bev=.012)
# =============================================================== WALLS: tiles to head height with a teal band, painted block above
S.group('shell')
def wall(place, L, holes=()):
    """tiles .3 x .15 up to 2.1, then cream blocks; holes: (u0, u1, z1)"""
    def row(z, w, h, m, o):
        x = -o
        while x < L - 1e-6:
            a, b = max(x, 0), min(x + w, L); x += w; seg = [(a, b)]
            for h0, h1, hz in holes:
                if z - h / 2 < hz - .02: seg = [q for p, q_ in seg for q in ((p, min(q_, h0)), (max(p, h1), q_)) if q[1] - q[0] > .015]
            for p, q in seg: place((p + q) / 2, z, q - p - .006, h - .006, m)
    for j in range(14): row(.075 + j * .15, .3, .15, TILET if j in (9, 13) else NAVYL if j == 0 else TILE, .15 * (j % 2))
    for j in range(5): row(2.1 + .1 + j * .2, .45, .2, CREAM, .22 * (j % 2))
wall(lambda u, z, w, h, m: S.box((w, .05, h), (u - HX, D + .025, z), m, bev=.007, seg=1), 2 * HX, [(DX0 + HX - .06, DX1 + HX + .06, DH + .06)])
wall(lambda u, z, w, h, m: S.box((.05, w, h), (-HX - .025, u, z), m, bev=.007, seg=1), D); wall(lambda u, z, w, h, m: S.box((.05, w, h), (HX + .025, u, z), m, bev=.007, seg=1), D)
for a, b, z0, z1 in ((-HX - .3, DX0 - .06, 0, 3.1), (DX1 + .06, HX + .3, 0, 3.1), (DX0 - .06, DX1 + .06, DH + .06, 3.1)): S.box((b - a, .1, z1 - z0), ((a + b) / 2, D + .1, (z0 + z1) / 2), GROUT, bev=0)
for sx in (-1, 1):
    S.box((.26, D + .1, 3.05), (sx * (HX + .18), D / 2 + .05, 1.52), GROUT, bev=0)
    for j in range(38): z = .04 + j * .08; [S.box((.125 if j % 2 else .06, .05, .068), (sx * (HX + .18) + q * (.068 if j % 2 else .1), -.012 + J(.004), z), BRICK, bev=.008) for q in (-1, 1)]; j % 2 or S.box((.125, .05, .068), (sx * (HX + .18), -.012, z), BRICK, bev=.008)
    S.box((.03, .06, 3.05), (sx * (HX + .035), 0, 1.52), STEEL, bev=.004)
# door frame through the wall
for x in (DX0 - .04, DX1 + .04): S.box((.08, .26, DH + .04), (x, D + .06, DH / 2), NAVY, bev=.012)
S.box((DX1 - DX0 + .16, .26, .09), ((DX0 + DX1) / 2, D + .06, DH + .045), NAVY, bev=.012); S.box((DX1 - DX0, .24, .02), ((DX0 + DX1) / 2, D + .06, .008), STEEL, bev=.004); [S.box((.012, .06, .12), (DX0 + .006, D - .03, z), STEEL, bev=0) for z in (.3, 1.1, 1.9)]
# =============================================================== CEILING, ducts and lights; the stand above in section
S.group('top')
S.box((2 * HX + .6, D + .2, .06), (0, D / 2 + .1, CZ + .03), CREAM, bev=0)
for i in range(1, 10): S.box((.03, D, .012), (-HX + i * .6, D / 2, CZ - .006), GALV, bev=0)
for j in range(1, 8): S.box((2 * HX, .03, .014), (0, j * .6, CZ - .007), GALV, bev=0)
S.box((2 * HX + .9, .1, .3), (0, -.03, CZ + .17), CUT, bev=.012); S.box((2 * HX + .92, .05, .07), (0, -.07, CZ + .03), MAG, bev=.008); [S.cyl(.022, .012, (-3.2 + i * .32, -.085, CZ + .2), COP, 'y', 10) for i in range(21)]; S.box((2 * HX + .9, D + .3, .22), (0, D / 2 + .15, CZ + .2), CONC, bev=0)
S.group('lights')
def strip(x, y, L=1.5):
    S.box((L, .2, .05), (x, y, CZ - .08), WHITE, bev=.012); [S.box((L, .02, .07), (x, y + q * .1, CZ - .11), WHITE, bev=.004) for q in (-1, 1)]; [S.cyl(.021, L - .1, (x, y + q * .045, CZ - .125), TUBE, 'x', 10) for q in (-1, 1)]; [S.box((.03, .16, .06), (x + q * (L / 2 - .03), y, CZ - .125), WHITE, bev=.006) for q in (-1, 1)]; [S.cyl(.008, .06, (x + q * .5, y, CZ - .03), DSTEEL, seg=6) for q in (-1, 1)]
for x in (-1.7, 1.2): strip(x, 1.3); strip(x, 3.1)
S.group('top'); S.pipe([(-2.98, 3.98, 2.72), (2.98, 3.98, 2.72)], .13, GALV, seg=20); [S.cyl(.142, .04, (-2.4 + k * .95, 3.98, 2.72), GALV, 'x', 20) for k in range(6)]; [S.box((.34, .03, .15), (-1.95 + k * 1.9, 3.845, 2.7), DSTEEL, bev=.01) for k in range(2)]; [S.pipe([(-2.98, 4.34 - k * .06, 2.82 - k * .05), (2.98, 4.34 - k * .06, 2.82 - k * .05)], .018, [RED, SKYB][k], seg=8) for k in range(2)]
# stepped terrace over the room, blue seats, crowd backs are left out (nobody faces away from the lens)
S.group('stand'); z0 = CZ + .34
poly = [(-3.45, z0 - .02), (3.45, z0 - .02)]
steps = 6; run, rise = 1.15, .36
for i in range(steps): poly += [(3.45 - i * run, z0 + .35 + i * rise), (3.45 - (i + 1) * run, z0 + .35 + i * rise)]
S.prism(poly, -.02, D + .3, CONC, CUT)
def seat(x, y, z, m):
    with S.at(x, y, z): S.box((.36, .42, .05), (-.02, 0, .42), m, bev=.02, seg=2); S.box((.05, .42, .42), (-.2, 0, .64), m, bev=.02, seg=2, rot=(0, -.18, 0)); S.box((.06, .06, .4), (-.08, 0, .2), DSTEEL, bev=.008)
for i in range(steps):
    x = 3.45 - i * run; z = z0 + .35 + i * rise; S.box((.07, D + .3, .05), (x - .03, D / 2 + .13, z + .004), YEL, bev=.01); S.box((.1, .05, .06), (x - .05, -.03, z), YEL, bev=.008); [S.cyl(.016, .012, (x - .2 - q * .3, -.026, z - .1), COP, 'y', 10) for q in range(3)]; S.text(chr(65 + i), .2, (x - .55, -.026, z - .16), INK)
    [seat(x - .62, .3 + j * .5, z, [SKYB, MAG, NAVYL][(i + j // 3) % 3]) for j in range(9)]
# store bays cut into the solid part of the terrace, under the steps
def bay(x0_, x1_, zt, fill):
    za = z0 + .22; w = x1_ - x0_; h = zt - za; cx = (x0_ + x1_) / 2
    S.box((w, .012, h), (cx, -.024, za + h / 2), DARK, bev=0); S.box((w - .06, .012, h - .06), (cx, -.029, za + h / 2 - .0), fill, bev=0)
    for a, b, c, d in ((cx, za, w + .12, .07), (cx, za + h, w + .12, .07), (x0_, za + h / 2, .07, h), (x1_, za + h / 2, .07, h)): S.box((c, .09, d), (a, -.05, b), CUTD, bev=.012)
    return cx, za + .04, w, h
def rb(x, y, z, m=MAG, rz=0, ry=0):
    with S.at(x, y, z, rz=rz, ry=ry): S.sph(.09, (0, 0, 0), WHITE, sc=(1.42, 1, 1), seg=18); [S.lathe([(.09 * math.cos(a) * 1.015, .128 * math.sin(a) * 1.015) for a in (.55 * q, .85 * q)][::q], (0, 0, 0), m, 18, rot=(0, pi / 2, 0)) for q in (-1, 1)]
cx, z_, w, h = bay(-3.2, -2.05, z0 + 1.95, TEAL)
for k in range(2): S.box((w - .08, .16, .03), (cx, -.1, z_ + .55 + k * .5), OAK, bev=.006)
[S.box((.26, .15, .2), (cx - .34 + k * .3, -.11, z_ + .1), [OAK, PINE, SKYB][k], bev=.01) for k in range(3)]; [rb(cx - .32 + k * .32, -.12, z_ + .66, [MAG, NAVY, GRN][k]) for k in range(3)]; [S.cyl(.05, .2, (cx - .4 + k * .13, -.11, z_ + 1.17), [WHITE, YEL, RED, WHITE, SKYB, ORA, WHITE][k], seg=12, bev=.01) for k in range(7)]
cx, z_, w, h = bay(-1.85, -.95, z0 + 1.55, NAVYL); [S.cyl(.2, .05, (cx, -.06 - .0, z_ + .35), YEL, 'y', 26, bev=.01), S.cyl(.12, .06, (cx, -.065, z_ + .35), NAVYL, 'y', 22, bev=0)]; [S.pipe([(cx + (.21 - .025 * k) * math.cos(a), -.1 - .02 * k, z_ + .35 + (.21 - .025 * k) * math.sin(a)) for a in [i * math.tau / 20 for i in range(20)]], .018, GRN, seg=6, closed=True, fil=0) for k in range(3)]; [S.lathe([(.12, 0), (.12, .015), (.03, .16), (0, .17)], (cx - .2 + k * .4, -.12, z_), ORA, 14) for k in range(2)]; S.text('HOSE', .14, (cx, -.04, z_ + .86), WHITE)
cx, z_, w, h = bay(-.75, .2, z0 + 1.18, MAG); [S.box((.36, .16, .24), (cx - .2 + k * .4, -.11, z_ + .12), [YEL, SKYB][k], bev=.03, seg=2) for k in range(2)]; S.box((.4, .16, .24), (cx, -.11, z_ + .37), WHITE, bev=.03, seg=2); S.text('KIT', .13, (cx, -.195, z_ + .37), NAVY); S.sph(.0001, (cx, 0, z_), INK, seg=4) if False else None
cx, z_, w, h = bay(.42, 1.35, z0 + .82, SKYB); [rb(cx - .3 + k * .3, -.12, z_ + .1, [NAVY, GRN, MAG][k]) for k in range(3)]; [rb(cx - .15 + k * .3, -.12, z_ + .27, [MAG, NAVY][k]) for k in range(2)]
for k in range(5): S.cyl(.07, .012, (1.7 + k * .34, -.026, z0 + .18), DARK, 'y', 18, bev=0); S.lathe([(.07, 0), (.085, .008), (.085, -.004)], (1.7 + k * .34, -.028, z0 + .18), CUTD, 18, rot=(pi / 2, 0, 0))
for y in (.05, 1.5, 3.0, 4.5): S.pipe([(3.3, y, z0 + .35), (3.3, y, z0 + 1.35)], .022, STEEL, seg=10)
for z in (.7, 1.02, 1.35): S.pipe([(3.3, .02, z0 + z), (3.3, 4.6, z0 + z)], .022, STEEL, seg=10)
S.group('arena'); YB_ = 6.2      # back of the stand: steel frame and boards
S.box((13, .1, 7), (0, YB_ + 1.4, 6.6), NAVY, bev=0); [S.box((.06, .06, 7), (-6.2 + i * .8, YB_ + 1.33, 6.6), NAVYL, bev=0) for i in range(17)]
def bar(a, b, q, m): S.pipe([a, b], q, m, seg=8, fil=0)
for y, z, m in ((5.6, 7.7, WHITE), (3.6, 8.4, WHITE)):
    for q in (0, .6): bar((-6, y, z + q), (6, y, z + q), .05, m)
    for i in range(20): a = -6 + i * .6; bar((a, y, z + (.6 if i % 2 else 0)), (a + .6, y, z + (0 if i % 2 else .6)), .032, m)
for x in (-2.8, 3.2): S.box((.24, .24, 5), (x, 6.9, 6), WHITE, bev=.02)
for k, (x, t, m) in enumerate(((-2.2, 'UP THE\nTEAM', CLM), (.0, 'OH WELL\nPLAYED', CLS), (2.2, 'BIG\nHEARTS', CLN))): hang(lambda u, v: (x + (u - .5) * 1.5, 6.0 + .04 * math.sin(u * 9 + v * 3), 7.5 - v * 1.15), 12, 8, m); S.text(t, .4, (x, 5.93, 6.92), CLW, line=.85); bar((x - .8, 6, 7.52), (x + .8, 6, 7.52), .02, STEEL)
# =============================================================== CORRIDOR through the door
S.group('far'); Y1 = D + .15; Y2 = 7.4
S.box((6.6, Y2 - Y1, .06), (1.4, (Y1 + Y2) / 2, -.03), RUB, bev=0); S.box((6.6, .5, .004), (1.4, 6.95, .003), YEL, bev=0); [S.box((.5, .03, .004), (-1.6 + k * .62, 5.1, .003), WHITE, bev=0) for k in range(11)]
for j in range(14):
    z = (j + .5) * .22
    for i in range(16): x = -1.9 + i * .44 + (j % 2) * .22; S.box((.434, .06, .214), (x, Y2 + .03, z), NAVY if j < 5 else MAG if j == 5 else CREAM, bev=.008, seg=1)
S.box((6.6, Y2 - Y1, .06), (1.4, (Y1 + Y2) / 2, 3.0), CREAM, bev=0); [S.box((.08, Y2 - Y1, 3.0), (x, (Y1 + Y2) / 2, 1.5), CREAM, bev=0) for x in (-1.9, 4.7)]
S.pipe([(-1.9, 7.15, 2.7), (4.7, 7.15, 2.7)], .07, RED, seg=12); S.pipe([(-1.9, 7.2, 2.5), (4.7, 7.2, 2.5)], .035, GALV, seg=10)
S.box((1.6, .22, .06), (1.4, 5.9, 2.92), WHITE, bev=.01); [S.cyl(.024, 1.5, (1.4, 5.9 + q * .05, 2.87), TUBE, 'x', 10) for q in (-1, 1)]
S.box((1.15, .03, .5), (1.05, Y2 - .02, 1.95), GRN, bev=.01); S.text('TO THE PITCH', .2, (1.05, Y2 - .04, 2.03), WHITE); S.prism([(.8, 1.78), (1.2, 1.78), (1.2, 1.72), (1.32, 1.81), (1.2, 1.9), (1.2, 1.84), (.8, 1.84)], Y2 - .045, Y2 - .036, WHITE)
S.cyl(.075, .42, (1.78, Y2 - .1, 1.12), RED, seg=16, bev=.03); S.cyl(.03, .08, (1.78, Y2 - .1, 1.37), BLACK, seg=10); S.pipe([(1.78, Y2 - .13, 1.38), (1.9, Y2 - .13, 1.3), (1.87, Y2 - .13, 1.05)], .013, BLACK, seg=6); S.box((.1, .01, .13), (1.78, Y2 - .18, 1.12), PAPER, bev=0)
for k, (x, c) in enumerate(((2.35, SKYB), (.25, ORA))): S.box((.52, .02, .72), (x, Y2 - .015, 1.75), WHITE, bev=.006); S.box((.46, .01, .66), (x, Y2 - .03, 1.75), c, bev=0); S.text(['BE\nON\nTIME', 'WIPE\nYOUR\nBOOTS'][k], .2, (x, Y2 - .038, 1.75), WHITE, line=.85)
# =============================================================== KIT STALLS along the back wall (hooks at z 1.62, bench 0.46)
S.group('wood'); SW, SD, SH, SX = .72, .5, 2.12, [-2.62, -1.90, -1.18, -.46]
QU = [(CLS, CLM, CLBR, CLG), (CLM, CLS, CLG, CLBR)]
def shirt(x, y, z, num, qk=0, ry=0):
    """a quartered rugby shirt on a hanger, front toward -y"""
    q4 = QU[qk % 2]
    with S.at(x, y, z, rz=ry):
        def body(u, v):
            a = u * math.tau; w = .11 + .135 * min(1, v / .14) ** .6 + .012 * v; d = .035 + .035 * min(1, v / .2); f = 1 + .08 * math.sin(a * 5 + v * 2) * v
            return (w * math.cos(a), d * math.sin(a) * f, -.66 * v - .03 * abs(math.cos(a)) * (1 - v))
        def mids(u, v): left = .25 < u % 1 < .75; return (0 if left else 1) if v < .52 else (2 if left else 3)
        hang(body, 40, 25, [*q4, CLK], lambda u, v: 4 if v > .97 else mids(u, v))
        for sg in (-1, 1):
            def sl(u, v): a = u * math.tau; q = .07 - .012 * v; return (sg * (.19 + .12 * v ** .8) + q * math.cos(a), q * .75 * math.sin(a) * (1 + .1 * math.sin(4 * a + 9 * v)), -.05 - .36 * v)
            hang(sl, 14, 12, [CLGR, CLK], lambda u, v: 1 if v > .86 else 0)
        S.lathe([(.075, -.02), (.09, .0), (.085, .035), (.07, .045)], (0, 0, -.005), CLK, 16, sc=(1, .6, 1)); S.text(num, .27, (0, -.084, -.3), CLW); S.pipe([(-.12, 0, .0), (0, 0, .05), (.12, 0, 0)], .008, STEEL, seg=6); S.pipe([(0, 0, .05), (0, 0, .11), (.0, .06, .13)], .006, STEEL, seg=6, fil=.02)
def boot(x, y, z, rz=0, m=BLACK, m2=WHITE, rx=0):
    with S.at(x, y, z, rz=rz, rx=rx):      # toe toward -y
        S.sph(.05, (0, -.03, .055), m, sc=(.88, 2.2, .85), seg=14); S.lathe([(.042, 0), (.045, .05), (.05, .1), (.046, .105), (.038, .05)], (0, .055, .05), m, 14, sc=(.9, 1.15, 1)); S.box((.08, .25, .014), (0, -.02, .022), m2, bev=.005); [S.box((.05, .006, .007), (0, -.05 + k * .016, .098 + k * .008), m2, bev=0) for k in range(4)]; [S.box((.004, .06, .012), (q * .046, .0, .06), m2, bev=0, rot=(.5, 0, 0)) for q in (-1, 1)]; [S.cyl(.009, .018, (a, b, .008), STEEL, seg=7, bev=0) for a in (-.025, .025) for b in (-.11, -.05, .06)]
NAMES = ['9', '10', '13', '14']; y1 = D - .005; yf = y1 - SD
for i, x in enumerate(SX):
    S.group('wood')
    for q in ((-1, 1) if i == 0 else (1,)): S.box((.035, SD, SH), (x + q * SW / 2, y1 - SD / 2, SH / 2), OAK, bev=.006)
    S.box((SW, .02, SH - .08), (x, y1 - .012, SH / 2), PINE, bev=0); [S.box((.012, .008, SH - .1), (x - SW / 2 + k * SW / 4, y1 - .025, SH / 2), OAKD, bev=0) for k in (1, 2, 3)]
    S.box((SW, SD + .02, .035), (x, y1 - SD / 2, SH), OAK, bev=.008); S.box((SW - .04, SD - .02, .028), (x, y1 - SD / 2, 1.76), OAK, bev=.006); S.box((SW - .03, .025, .14), (x, yf + .005, SH - .085), NAVY, bev=.008); S.text(NAMES[i], .12, (x, yf - .01, SH - .088), CLW); [S.box((.12, .006, .02), (x + q * .2, yf - .01, SH - .085), [SKYB, MAG][q > 0], bev=0) for q in (-1, 1)]
    S.box((SW - .06, .05, .06), (x, y1 - .05, 1.6), OAKD, bev=.01); [S.pipe([(x + h, y1 - .08, 1.6), (x + h, y1 - .15, 1.59), (x + h, y1 - .15, 1.65)], .009, STEEL, seg=8, fil=.03) for h in (-.24, 0, .24)]
    S.group('cloth'); shirt(x + J(.02), y1 - .2, 1.53, NAMES[i], i, ry=J(.12))
    S.group('wood'); [S.box((SW - .01, .1, .035), (x, yf - .08 + k * .115, .445), OAK, bev=.01) for k in range(5)]; S.box((SW, .025, .1), (x, yf - .1, .38), OAKD, bev=.006)
    S.group('cloth'); [S.box((.24, .22, .05), (x + .19, y1 - .22, 1.8 + k * .05), [CLT, CLS, CLT][(i + k) % 3], bev=.02, seg=3, rot=(0, 0, J(.05))) for k in range(3)]
    boot(x - .22, yf + .1, .0, J(.3), [BLACK, WHITE, ORA, BLACK][i], [WHITE, MAG, BLACK, YEL][i]); boot(x - .09, yf + .12, .0, J(.3), [BLACK, WHITE, ORA, BLACK][i], [WHITE, MAG, BLACK, YEL][i])
    if i != 2: S.box((.3, .22, .2), (x + .18, yf + .16, .11), [NAVY, MAG, TEAL, NAVY][i], bev=.05, seg=3); S.pipe([(x + .08, yf + .16, .2), (x + .1, yf + .16, .28), (x + .26, yf + .16, .28), (x + .28, yf + .16, .2)], .01, BLACK, seg=6)
    S.sph(.055, (x - .2, y1 - .3, 1.83), [WHITE, SKYB, WHITE, YEL][i], sc=(1.35, 1, 1), seg=12) if i in (0, 3) else S.cyl(.035, .19, (x - .2, y1 - .28, 1.87), [WHITE, SKYB][i % 2], seg=12, bev=.012)
    if i in (1, 3): S.grid(lambda u, v: (x + .2 + (u - .5) * .2, yf - .1 + (-.045 - .01 * math.sin(u * 12) if v < .55 else (v - .55) * .55), .1 + v / .55 * .37 if v < .55 else .475), 10, 14, [CLT, CLM], lambda u, v: 1 if .08 < v < .14 else 0)      # towel over the bench edge
S.group('wood'); S.box((4 * SW + .1, SD + .06, .05), (-1.54, y1 - SD / 2, SH + .04), OAKD, bev=.012)
S.group('props')
for x, c, w in ((-2.7, NAVY, .5), (-2.05, MAG, .42), (-.55, TEAL, .55)): S.box((w, .32, .26), (x, y1 - .26, SH + .2), c, bev=.07, seg=3); S.pipe([(x - .1, y1 - .28, SH + .32), (x - .08, y1 - .28, SH + .4), (x + .08, y1 - .28, SH + .4), (x + .1, y1 - .28, SH + .32)], .012, BLACK, seg=6); S.box((w * .6, .01, .08), (x, y1 - .425, SH + .2), WHITE, bev=0)
# trophies on top of the stalls
def cup(x, y, z, s, m=YEL):
    with S.at(x, y, z, sc=s): S.box((.16, .16, .08), (0, 0, .04), BLACK, bev=.01); S.lathe([(.05, .08), (.03, .11), (.018, .15), (.04, .19), (.1, .27), (.115, .38), (.108, .385), (.09, .28), (0, .22)], (0, 0, 0), m, 24); [S.pipe([(q * .1, 0, .35), (q * .17, 0, .35), (q * .16, 0, .26), (q * .09, 0, .25)], .012, m, seg=8, fil=.04) for q in (-1, 1)]
cup(-1.5, y1 - .26, SH + .065, 1.1); cup(-1.18, y1 - .3, SH + .065, .75, STEEL)
# =============================================================== TACTICS BOARD between the stalls and the door
with S.at(.38, D - .03, 1.5):
    S.box((.74, .03, 1.02), (0, 0, 0), STEEL, bev=.01); S.box((.68, .012, .96), (0, -.016, 0), WBD, bev=0); S.box((.6, .07, .025), (0, -.05, -.53), STEEL, bev=.008); [S.cyl(.011, .12, (-.18 + k * .14, -.06, -.51), MK[k], 'x', 8) for k in range(3)]; S.box((.1, .04, .04), (.22, -.055, -.5), NAVY, bev=.008)
    S.text('PLAN A', .13, (0, -.024, .39), MK[0], font='fredoka'); L2 = lambda pts, m, q=.006: S.pipe([(a, -.024, b) for a, b in pts], q, m, seg=4, fil=.02)
    L2([(-.3, .3), (.3, .3)], MK[3]); L2([(-.3, -.12), (.3, -.12)], MK[3], .004); L2([(-.3, -.42), (.3, -.42), (.3, .3)], MK[3], .004); L2([(-.3, .3), (-.3, -.42)], MK[3], .004); L2([(-.09, .3), (-.09, .37)], MK[2]); L2([(.09, .3), (.09, .37)], MK[2])
    for k, (a, b) in enumerate(((-.2, .16), (-.07, .2), (.07, .2), (.2, .16))): L2([(a - .025, b - .025), (a + .025, b + .025)], MK[1], .007); L2([(a - .025, b + .025), (a + .025, b - .025)], MK[1], .007)
    for k, (a, b) in enumerate(((-.21, -.2), (-.1, -.26), (.02, -.31), (.15, -.35))): S.pipe([(a + .028 * math.cos(q), -.024, b + .028 * math.sin(q)) for q in [i * math.tau / 12 for i in range(12)]], .006, MK[0], seg=4, closed=True, fil=0)
    L2([(-.21, -.16), (-.18, -.02), (.0, .02), (.01, .22)], MK[0], .008); L2([(-.03, .17), (.01, .23), (.05, .17)], MK[0], .008); [S.cyl(.022, .012, (a, -.028, b), m, 'y', 12) for a, b, m in ((-.3, .44, RED), (.3, .44, SKYB), (.28, .02, YEL))]
S.box((.5, .26, .3), (.38, D - .2, .16), OAK, bev=.012); S.text('MATCH BALLS', .085, (.38, D - .335, .17), INK); [rb(.38 + a, D - .2 + b, .37, m, q) for a, b, m, q in ((-.13, 0, MAG, .3), (.13, .02, NAVY, -.4))]
# clock, sign over the door
S.group('props')
with S.at(1.4, D - .03, 2.62):
    S.cyl(.2, .07, (-.0, 0, 0), NAVY, 'y', 36, bev=.02); S.cyl(.172, .006, (0, -.037, 0), PAPER, 'y', 36, bev=.001); [S.box((.01 if k % 3 else .017, .003, .025 if k % 3 else .04), (math.sin(k * pi / 6) * .145, -.043, math.cos(k * pi / 6) * .145), INK, bev=0, rot=(0, k * pi / 6, 0)) for k in range(12)]; S.box((.015, .004, .1), (.035, -.046, .032), INK, bev=0, rot=(0, .82, 0)); S.box((.01, .004, .14), (-.05, -.049, .038), INK, bev=0, rot=(0, -.92, 0)); S.cyl(.013, .015, (0, -.05, 0), RED, 'y', 10)
S.box((.62, .03, .2), (.52, D - .02, 2.34), MAG, bev=.012); S.text('HOME TEAM', .125, (.52, D - .042, 2.337), WHITE, sp=1.05); S.box((.7, .03, .2), (2.44, D - .02, 2.34), NAVY, bev=.012); S.text('NO MUDDY BOOTS', .1, (2.44, D - .042, 2.337), YEL, sp=1.05)
# =============================================================== FIRST AID CUPBOARD right of the door, bin, scales
S.group('props')
with S.at(2.45, D - .02, 1.55):
    S.box((.7, .2, .66), (0, -.1, 0), GRN, bev=.015); S.box((.62, .014, .58), (0, -.205, 0), WHITE, bev=.008); [S.box(q, (0, -.216, .05 + e), GRN, bev=0) for q, e in (((.3, .008, .1), 0), ((.1, .008, .1), .1), ((.1, .008, .1), -.1))]; S.text('FIRST AID', .11, (0, -.214, -.2), GRN, sp=1.05); S.box((.03, .03, .1), (.27, -.22, 0), STEEL, bev=.006); [S.box((.02, .02, .07), (-.32, -.21, z), STEEL, bev=0) for z in (-.2, .2)]
    [S.cyl(.055, .05, (-.24 + k * .13, -.1, .358), [CLW, SKYB, CLW][k], seg=18, bev=.006) for k in range(3)]; S.box((.16, .1, .1), (.2, -.1, .385), PAPER, bev=.006); S.text('PLASTERS', .042, (.2, -.152, .385), RED)
with S.at(2.72, D - .3, 0): S.cyl(.17, .5, (0, 0, .25), STEEL, seg=26, bev=.02, r2=.185); S.lathe([(.19, 0), (.19, .04), (.1, .1), (0, .11)], (0, 0, .5), YEL, 26); S.text('MUD', .16, (0, -.182, .28), INK)
with S.at(2.2, D - .28, 0): S.box((.36, .36, .07), (0, 0, .035), WHITE, bev=.02); S.box((.28, .3, .01), (0, 0, .074), RUB, bev=0); S.cyl(.025, .9, (0, .15, .5), STEEL, seg=10); S.cyl(.12, .05, (0, .12, 1.0), WHITE, 'y', 26, bev=.01); S.cyl(.1, .006, (0, .093, 1.0), PAPER, 'y', 26, bev=0); S.box((.008, .004, .08), (.02, .088, 1.02), RED, bev=0, rot=(0, .6, 0))
# =============================================================== RIGHT WALL: long bench, hooks with shirts, coats and towels
S.group('wood')
[S.box((.1, 3.3, .035), (HX - .06 - k * .115, 2.0, .445), OAK, bev=.01) for k in range(4)]; [S.box((.4, .05, .42), (HX - .22, y, .21), OAKD, bev=.01) for y in (.45, 1.45, 2.55, 3.55)]; S.box((.05, 3.4, .12), (HX - .03, 2.0, 1.66), OAKD, bev=.01); S.box((.3, 3.4, .03), (HX - .16, 2.0, 1.95), OAK, bev=.008)
for k in range(9): y = .45 + k * .39; S.pipe([(HX - .05, y, 1.66), (HX - .13, y, 1.65), (HX - .13, y, 1.71)], .009, STEEL, seg=8, fil=.03)
S.group('cloth')
for k, n in ((1, '4'), (3, '7'), (5, '15')): shirt(HX - .13, .45 + k * .39, 1.58, n, k // 2, ry=-pi / 2 + J(.15))
def towel(x, y, z, m, m2, rz=0, L=.75): 
    with S.at(x, y, z, rz=rz): S.grid(lambda u, v: ((.5 - u) * .24 * (.5 + .5 * v), -.02 - .025 * math.sin(u * 11) * (1 - v * .4), -L * v), 10, 10, [m, m2], lambda u, v: 1 if .8 < v < .88 or .7 < v < .74 else 0)
towel(HX - .13, .45 + 2 * .39, 1.66, CLT, CLM, -pi / 2); towel(HX - .13, .45 + 6 * .39, 1.66, CLS, CLW, -pi / 2); towel(HX - .13, .45 + 7 * .39, 1.66, CLT, CLN, -pi / 2)
for y, m, m2 in ((1.05, BLACK, YEL), (1.2, BLACK, YEL), (2.9, WHITE, SKYB), (3.06, WHITE, SKYB)): boot(HX - .3, y, .0, pi / 2 - pi + J(.2), m, m2)
S.group('props')
for y, c in ((1.9, NAVY), (2.45, MAG)): S.box((.3, .5, .28), (HX - .22, y, .15), c, bev=.07, seg=3); S.pipe([(HX - .22, y - .12, .27), (HX - .22, y - .1, .36), (HX - .22, y + .1, .36), (HX - .22, y + .12, .27)], .012, BLACK, seg=6)
S.box((.28, .4, .2), (HX - .22, .8, .57), SKYB, bev=.06, seg=3); [S.box((.24, .3, .05), (HX - .17, 3.0, 1.99 + k * .052), [CLT, CLS, CLT, CLM][k], bev=.02, seg=3) for k in range(4)]; [S.box((.24, .3, .05), (HX - .17, .8, 1.99 + k * .052), [CLT, CLM, CLT][k], bev=.02, seg=3) for k in range(3)]; S.sph(.1, (HX - .17, 1.5, 2.06), WHITE, sc=(1, 1.4, 1), seg=16); S.cyl(.1, .16, (HX - .17, 2.2, 2.05), YEL, seg=18, bev=.02)
def bottle(x, y, z, m=WHITE, c=MAG): S.cyl(.034, .16, (x, y, z + .08), m, seg=12, bev=.012); S.cyl(.02, .035, (x, y, z + .18), c, seg=10); S.cyl(.008, .025, (x, y, z + .2), WHITE, seg=6)
bottle(HX - .3, 1.6, .465); bottle(HX - .2, 1.72, .465, SKYB, NAVY)
# =============================================================== LEFT WALL: taps, basins, mirror, soap, towels
S.group('metal')
S.box((.05, 1.9, .75), (-HX + .025, 1.55, 1.72), STEEL, bev=.01); S.box((.012, 1.82, .67), (-HX + .055, 1.55, 1.72), MIRR, bev=0); [S.add([(-HX + .063, a, 1.42), (-HX + .063, a + .16, 1.42), (-HX + .063, a + .5, 2.02), (-HX + .063, a + .34, 2.02)], [[0, 1, 2, 3]], MIRL) for a in (.8, 1.5)]
S.box((.5, 1.95, .07), (-HX + .25, 1.55, .84), WHITE, bev=.02); S.box((.05, 1.95, .16), (-HX + .025, 1.55, .95), WHITE, bev=.01); S.box((.42, 1.85, .05), (-HX + .22, 1.55, .3), GALV, bev=.01); [S.box((.05, .05, .82), (-HX + .44, y, .41), STEEL, bev=.008) for y in (.65, 2.45)]
def basin(y):
    S.lathe([(.0, -.12), (.09, -.115), (.16, -.04), (.185, .03), (.2, .035), (.2, .02), (.17, -.06), (.1, -.14), (0, -.15)][::-1], (-HX + .27, y, .87), WHITE, 28); S.cyl(.02, .01, (-HX + .27, y, .755), DSTEEL, seg=12)
    for q, m in ((-1, RED), (1, SKYB)): S.cyl(.022, .1, (-HX + .1, y + q * .1, .93), STEEL, seg=12); S.pipe([(-HX + .1, y + q * .1, .98), (-HX + .1, y + q * .1, 1.04), (-HX + .2, y + q * .1, 1.04), (-HX + .2, y + q * .1, .99)], .016, STEEL, seg=10, fil=.04); [S.box((.075, .016, .016), (-HX + .1, y + q * .1, 1.075), STEEL, bev=.004, rot=(0, 0, a)) for a in (0, pi / 2)]; S.cyl(.013, .02, (-HX + .1, y + q * .1, 1.085), m, seg=10)
    S.pipe([(-HX + .27, y, .74), (-HX + .27, y, .55), (-HX + .1, y, .55), (-HX + .02, y, .6)], .025, WHITE, seg=10)
basin(1.05); basin(2.05)
for y, c in ((.72, MAG), (1.55, SKYB), (2.38, YEL)): S.box((.07, .07, .14), (-HX + .1, y, .95), c, bev=.015); S.cyl(.012, .05, (-HX + .1, y, 1.04), WHITE, seg=8); S.box((.06, .02, .015), (-HX + .12, y, 1.065), WHITE, bev=.004)
S.box((.14, .3, .36), (-HX + .07, 2.85, 1.55), WHITE, bev=.03); S.box((.02, .2, .03), (-HX + .142, 2.85, 1.42), DARK, bev=0); S.box((.004, .18, .12), (-HX + .15, 2.85, 1.35), PAPER, bev=0); S.text('HANDS', .07, (-HX + .143, 2.85, 1.62), NAVY, rot=(pi / 2, 0, pi / 2))
S.group('cloth'); towel(-HX + .1, 3.2, 1.62, CLT, CLS, pi / 2); towel(-HX + .1, 3.5, 1.62, CLM, CLW, pi / 2); S.group('metal'); S.box((.03, .75, .06), (-HX + .015, 3.35, 1.64), STEEL, bev=.008)
for y, z, m in ((.9, .37, CLT), (1.3, .37, CLS), (1.75, .37, CLT), (2.15, .37, CLM)): S.box((.32, .3, .09), (-HX + .22, y, z), m, bev=.035, seg=3)
# =============================================================== TREATMENT TABLE (centre -1.1, 2.2; top 0.82), clear top; trolley with tape
S.group('metal'); TX, TY = -1.1, 2.2
S.box((1.9, .66, .06), (TX, TY, .74), OAKD, bev=.012); S.group('cloth'); S.box((1.92, .68, .085), (TX, TY, .7775), VIN, bev=.03, seg=4); S.box((.34, .46, .05), (TX - .72, TY, .842), CLW, bev=.024, seg=3); S.group('metal')
for q in (-1, 1):
    x = TX + q * .72; S.pipe([(x, TY - .27, .71), (x + q * .12, TY - .29, .02), (x + q * .12, TY + .29, .02), (x, TY + .27, .71)], .021, STEEL, seg=10, fil=.04); S.pipe([(x + q * .06, TY - .28, .36), (x + q * .06, TY + .28, .36)], .014, STEEL, seg=8); S.pipe([(x + q * .05, TY, .38), (TX + q * .15, TY, .71)], .012, STEEL, seg=8); [S.cyl(.03, .02, (x + q * .12, TY + a * .24, .01), RUB, seg=10) for a in (-1, 1)]
S.cyl(.075, .56, (TX - 1.08, TY, .74), CLW, 'y', 22, bev=.01); S.pipe([(TX - .95, TY - .31, .74), (TX - 1.08, TY - .31, .74), (TX - 1.08, TY + .31, .74), (TX - .95, TY + .31, .74)], .01, STEEL, seg=6, fil=.0)
S.group('props'); S.box((.5, .3, .12), (TX + .1, TY, .1), GRN, bev=.03, seg=3); S.box((.16, .006, .05), (TX + .1, TY - .152, .1), WHITE, bev=0)
S.group('metal')
with S.at(-2.42, 2.98, 0, rz=.0):       # trolley
    for z in (.18, .52, .86): S.box((.5, .38, .02), (0, 0, z), STEEL, bev=.005); [S.box((.5, .012, .05), (0, q * .19, z + .025), STEEL, bev=0) for q in (-1, 1)]; [S.box((.012, .38, .05), (q * .25, 0, z + .025), STEEL, bev=0) for q in (-1, 1)]
    [S.cyl(.014, .92, (a * .24, b * .18, .5), STEEL, seg=8) for a in (-1, 1) for b in (-1, 1)]; [S.cyl(.035, .025, (a * .24, b * .18, .035), RUB, 'y', 14) for a in (-1, 1) for b in (-1, 1)]
    S.group('props')
    for k, (a, b, c, m) in enumerate(((-.17, -.08, 0, CLW), (-.17, -.08, 1, SKYB), (-.17, -.08, 2, CLW), (-.05, -.1, 0, YEL), (-.05, -.1, 1, CLW), (-.17, .07, 0, MAG), (-.05, .06, 0, CLW), (-.05, .06, 1, BLACK))): S.lathe([(.025, 0), (.055, 0), (.055, .046), (.025, .046), (.025, 0)], (a, b, .87 + c * .047), m, 18)
    S.box((.16, .12, .1), (.13, -.06, .92), PAPER, bev=.005); S.text('GAUZE', .05, (.13, -.122, .92), RED); bottle(.1, .1, .87, WHITE, RED); bottle(.18, .1, .87, SKYB, WHITE); [S.box((.36, .26, .05), (0, 0, .56 + k * .052), [CLT, CLS, CLT][k], bev=.02, seg=3) for k in range(3)]
    S.lathe([(0, 0), (.11, 0), (.14, .17), (.13, .17), (.1, .02)], (-.08, 0, .19), RED, 22); [S.box((.05, .05, .05), (-.08 + J(.08), J(.08), .33 + J(.02)), MIRL, bev=.008, rot=(J(1), J(1), J(1))) for _ in range(14)]; bottle(.13, .02, .19)
# front corners: laundry, ball bag, crate (kept out of the middle)
S.group('props')
with S.at(-2.62, .42, 0): S.box((.52, .42, .5), (0, 0, .26), SKYB, bev=.03); [S.box((.54, .02, .03), (0, q * .21, .47), WHITE, bev=.005) for q in (-1, 1)]; S.text('WASH ME', .13, (0, -.218, .27), WHITE); S.group('cloth'); [S.sph(.13, (-.14 + k * .14, J(.06), .5), [CLM, CLT, CLBR][k], sc=(1.2, 1, .7), seg=12) for k in range(3)]; hang(lambda u, v: (-.05 + u * .2, -.225 - .02 * math.sin(u * 9), .52 - v * .25), 8, 6, CLT)
S.group('props')
with S.at(2.45, .35, 0): S.box((.5, .34, .24), (0, 0, .13), YEL, bev=.012); [S.box((.4, .006, .04), (0, -.171, z), DARK, bev=0) for z in (.09, .17)]; [bottle(-.18 + (k % 5) * .09, -.08 + (k // 5) * .16, .1, [WHITE, SKYB][k % 2], [MAG, NAVY][k % 2]) for k in range(10)]
S.cyl(.055, .006, (.55, 2.0, .003), DSTEEL, seg=20); [S.box((.08, .01, .003), (.55, 2.0 + k * .02, .0075), DARK, bev=0) for k in (-1, 0, 1)]
# =============================================================== LIGHT
world('#8296c8', .55)
area((-2.4, -5.2, 5.0), (0, 1.8, 1.2), 1.6, 560, '#fff0dc'); area((4.2, -4.0, 2.8), (0, 2.2, 1.4), 2.5, 190, '#d4e4ff')
for x in (-1.7, 1.2): area((x, 1.3, CZ - .17), (x, 1.3, 0), 1.4, 42, '#f4f8ff', .25); area((x, 3.1, CZ - .17), (x, 3.1, 0), 1.4, 42, '#f4f8ff', .25)
area((0, 2.5, 2.75), (0, 4.5, 2.35), 5.0, 34, '#fff6e6', .3); area((1.4, 5.9, 2.8), (1.4, 5.9, 0), 1.6, 70, '#f4faff', .5); area((1.4, 5.0, 2.6), (1.4, 7.4, 1.4), 1.2, 50, '#fff4e0'); area((0, -1.0, 9), (0, 5, 5), 4, 420, '#fff4e0'); area((-1.5, -1.6, -.3), (0, 1.2, -.9), 1.4, 46, '#d0e6ff')
for q in bpy.data.objects:
    if q.type == 'LIGHT': q.visible_camera = False
def cam(tx, ty, tz, w, yaw, el, fov=38): hf = 2 * math.atan(math.tan(math.radians(fov) / 2) * 1080 / 1920); d = w / 2 / math.tan(hf / 2); a, e = math.radians(yaw), math.radians(el); return ((tx + d * math.sin(a) * math.cos(e), -(tz + d * math.cos(a) * math.cos(e)), ty + d * math.sin(e)), (tx, -tz, ty), w)
VIEWS = {'wide': cam(0, 1.9, -2.2, 6.4, 0, 6), 'ms': cam(-.4, 1.3, -2, 3, 0, 5), 'door': cam(1.3, 1.3, -4, 2.4, 0, 4), 'left': cam(-1.6, 1.2, -2.2, 3, 28, 7), 'right': cam(1.4, 1.2, -2.2, 3, -28, 7), 'stalls': cam(-1.4, 1.3, -4, 2.2, 8, 5)}
ATLAS = {'a': ['shell', 'below', 'top', 'far'], 'b': ['wood', 'cloth'], 'c': ['metal', 'props', 'lights'], 'd': ['stand', 'arena']}
EYES = [(x, y, z) for x in (-4.5, -1.5, 1.5, 4.5) for y in (-8, -3.5) for z in (.8, 2.4, 4.6)] + [(x, y, z) for x in (-1.6, 0, 1.5) for y in (-.5, 1.2, 2.9) for z in (.5, 1.4, 2.2)] + [(0, -2, -.8), (2, -2, -.8), (-2, -2, -.8), (0, -4, 7.5), (1.4, 4.0, 1.4), (1.1, 3.5, 1.8), (1.4, 5.2, 1.5)]
def weight(C):
    x, y, z = C.T; h = np.maximum(0, np.abs(z - 1.2) - 1.3) + np.maximum(0, y - 4.7) * .5; return np.clip(2.2 / (h + 1.8), .3, 1.2)
cpubake.main(S, VIEWS, ATLAS, EYES, weight, {'a': 1, 'b': 1, 'c': .75, 'd': .5})
