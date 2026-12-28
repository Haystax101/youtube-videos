"""A 1959 hockey dressing room under the grandstand, cut open like a doll's house: seats above, ice plant below, rink through the door.
Original set for a Jacques Plante / first goalie mask story; team, numbers and signs are invented."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bset import *
reset(); S = Set(); r = random.Random(3); pi = math.pi
def J(a): return r.uniform(-a, a)
# ---- palette
CREAM = mat('cream', '#efe3c4', wear='#b9a988', wearamt=.35); TEAL = mat('teal', '#1f6f73', wear='#cfc3a2', wearamt=.6); REDW = mat('redw', '#c8322b', wear='#e8d6b4', wearamt=.5)
RED = mat('red', '#cf2f27', wear='#8a8f96'); BLUE = mat('blue', '#2a5fa8', wear='#aab4c2'); YEL = mat('yel', '#f0b62c', wear='#7a6a4a'); GRN = mat('grn', '#4f8a63', wear='#c8cdbb'); SAGE = mat('sage', '#93ad8b', wear='#e0e0cc')
WHITE = mat('white', '#f4f0e4', wear='#6b6258', wearamt=.5); ENAM = mat('enam', '#f6f5ee', wear='#3b3a40', wearamt=.7, var=.04); BLACK = mat('black', '#24232a', wear='#6a6a72', wearamt=.4); RUB = mat('rub', '#34333b', var=.16, wear='#5a5a62', wearamt=.4)
STEEL = mat('steel', '#a9b0b8', wear='#e4e8ec', var=.12); DSTEEL = mat('dsteel', '#5b626c', wear='#a8aeb6', var=.14); GALV = mat('galv', '#c3c8ca', wear='#8d9296', var=.13); COP = mat('cop', '#c9743c', wear='#f0b080', var=.14); BRASS = mat('brass', '#d9a63c', wear='#f6dc92', var=.12); RUST = mat('rust', '#7d5a45', wear='#a9a9a9', var=.2)
OAK = mat('oak', '#c98d4e', 'wood', wear='#e6bd85', wearamt=.5, col2='#96602f'); OAKD = mat('oakd', '#8d5a30', 'wood', wear='#c08a54', wearamt=.5, col2='#5f3a1e'); PINE = mat('pine', '#dcb077', 'wood', wear='#f0d6a8', wearamt=.3, col2='#b98850'); ASH = mat('ash', '#e3c48e', 'wood', col2='#c39f66')
CONC = mat('conc', '#b9b2a6', 'concrete', wear='#d8d2c6', wearamt=.5, var=.12); CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25); MORT = mat('mort', '#cfc6b4', 'concrete', grime=.3); BRICK = mat('brick', '#b5523a', 'concrete', wear='#d58a6a', var=.2); EARTH = mat('earth', '#6a4a38', 'concrete', var=.25); TILER = mat('tiler', '#9c4a3c', wear='#6b2a24', wearamt=.4, var=.12); TILEC = mat('tilec', '#e2d6b8', wear='#a89878', wearamt=.5, var=.1)
LEA = mat('lea', '#a5622f', 'leather', wear='#d8a06a', wearamt=.6, var=.16); LEAD = mat('lead', '#6b3f25', 'leather', wear='#a8744a', var=.16); LEAB = mat('leab', '#2c2628', 'leather', wear='#6a5a50', wearamt=.5)
CLR = mat('clr', '#c62d2f', 'cloth'); CLB = mat('clb', '#23437f', 'cloth'); CLW = mat('clw', '#f1ead8', 'cloth', grime=.35); CLG = mat('clg', '#8b8f8c', 'cloth'); CANV = mat('canv', '#c9b78e', 'cloth'); CLT = mat('clt', '#e9e4d6', 'cloth', grime=.4)
INK = mat('ink', '#211f28', 'flat', grime=0); PAPER = mat('paper', '#f5ecd2', var=.05, grime=.2); CHALK = mat('chalk', '#eef2ec', 'flat', grime=0); SLATE = mat('slate', '#2f4a43', var=.18, grime=.3); GLASSD = mat('glassd', '#9fc4cf', var=.06, grime=.2); MIRR = mat('mirr', '#bcd6de', var=.08, grime=.35); AMBER = mat('amber', '#8a4a1e', 'flat'); BOTB = mat('botb', '#2c5f9a', 'flat'); BOTG = mat('botg', '#3f8a5a', 'flat')
ICE = mat('ice', '#e6f2f8', var=.04, grime=0); FROST = mat('frost', '#e2eff5', 'concrete', var=.07, grime=.2); NAVY = mat('navy', '#1c2f5c', var=.12, grime=.35); NAVYL = mat('navyl', '#2e4a86', wear='#5a78b0', var=.12)
BULB = mat('bulb', '#fff0c4', glow=9); BULBC = mat('bulbc', '#eaf4ff', glow=7); REDL = mat('redl', '#ff4a32', glow=2.2)

HX, D = 2.1, 3.2
under = lambda x: 2.75 + (HX - x) * .40          # underside of the grandstand
# =============================================================== FLOOR and foundation
S.group('shell')
T_ = .3; S.box((2 * HX + .5, D + .3, .22), (0, D / 2 + .15, -.14), CONC, bev=.0)
for i in range(14):
    for j in range(11): S.box((T_ - .006, T_ - .006, .03), (-HX + T_ / 2 + i * T_, T_ / 2 + j * T_, -.015 + J(.0015)), TILEC if (i + j) % 2 else TILER, bev=.004, seg=1)
# rubber walkway from the door toward the camera (skates walk on it)
for j in range(5):
    S.box((1.0, .62, .016), (.82, .34 + j * .63, .008), RUB, bev=.005)
    for q in range(16): S.box((.026, .57, .012), (.82 - .45 + q * .06, .34 + j * .63, .019), RUB, bev=.003, seg=1)
S.cyl(.13, .012, (-.75, 1.15, .004), DSTEEL, seg=28); [S.box((.2 - abs(k) * .035, .012, .006), (-.75, 1.15 + k * .028, .012), BLACK, bev=0) for k in range(-3, 4)]   # drain
# cut edge of the floor: screed, slab, hollow tile
S.box((2 * HX + .7, .05, .045), (0, -.02, -.028), REDW, bev=.006); S.box((2 * HX + .7, .07, .2), (0, -.03, -.152), CUT, bev=.01)
for i in range(17): S.cyl(.022, .012, (-2.25 + i * .28, -.068, -.2), RUST, 'y', 10)
# ---- the ice plant crawlspace under the floor
S.group('below'); zb = -1.32
S.box((2 * HX + .7, D, .1), (0, D / 2, zb - .05), CONC); S.box((2 * HX + .7, .1, 1.1), (0, 2.1, -.8), CONC, bev=.0)
for i in range(16):
    for j in range(5): S.box((.285, .03, .195), (-2.3 + i * .3 + (j % 2) * .15 - .05, 2.035, zb + .1 + j * .2), CONC, bev=.012)
for sx in (-1, 1):
    S.box((.24, .5, 1.1), (sx * (HX + .23), .22, -.8), CUT, bev=.012)
    for j in range(13): 
        for q in range(2): S.box((.1, .03, .062), (sx * (HX + .23) - .055 + q * .11, -.035, zb + .09 + j * .08), BRICK, bev=.008)
S.box((2 * HX + .7, .5, .12), (0, .22, zb - .1), CUT, bev=.012)
for i in range(26): S.sph(r.uniform(.04, .11), (-2.4 + i * .19, .0 + J(.03), zb - .2 + J(.03)), EARTH, sc=(1.3, .8, .7), seg=8)
for k, (z, c, rr) in enumerate([(-.6, FROST, .062), (-.77, FROST, .062), (-.95, RED, .045), (-1.08, BLUE, .045)]):   # frosted brine mains
    S.pipe([(-2.3, .9 + k * .05, z), (2.3, .9 + k * .05, z)], rr, c, seg=14)
    for x in (-1.75, -.62, .5, 1.62): S.cyl(rr * 1.55, .035, (x + k * .07, .9 + k * .05, z), DSTEEL, 'x', 14); S.cyl(rr * 1.55, .035, (x + k * .07 + .045, .9 + k * .05, z), DSTEEL, 'x', 14); S.dots([(x + k * .07 + .065, .9 + k * .05 + rr * 1.25 * math.cos(a), z + rr * 1.25 * math.sin(a)) for a in [i * pi / 3 for i in range(6)]], .009, STEEL, 'x', 6)
for i in range(9): S.pipe([(-2.0 + i * .5, .98, -.29), (-2.0 + i * .5, .98, -.6)], .026, FROST, seg=8)
for i in range(24): S.lathe([(.012 + J(.004), 0), (.007, -.05), (0, -.09 - r.random() * .1)][::-1], (-2.1 + r.random() * 4.2, .9 + J(.03), -.65), FROST, 6)    # icicles
def wheel(x, y, z, rad, m, axis='-y', stem=.09):
    rx = {'-y': (pi / 2, 0, 0), 'z': (0, 0, 0)}[axis]
    with S.at(x, y, z, rx=rx[0]):
        S.pipe([(rad * math.cos(a), rad * math.sin(a), stem) for a in [i * math.tau / 16 for i in range(16)]], rad * .13, m, closed=True, seg=8, fil=.0)
        for k in range(4): S.box((rad * 2, rad * .16, rad * .1), (0, 0, stem), m, bev=.002, rot=(0, 0, k * pi / 4), seg=1)
        S.cyl(rad * .22, .03, (0, 0, stem), BRASS, seg=10); S.cyl(rad * .12, stem, (0, 0, stem / 2), STEEL, seg=8)
def gauge(x, y, z, rad, a=0, lab='', body=BRASS, ry=0):
    with S.at(x, y, z):
        S.cyl(rad, .05, (0, 0, 0), body, 'y', 28, bev=.01); S.cyl(rad * .86, .006, (0, -.026, 0), PAPER, 'y', 28, bev=.001)
        for k in range(11): q = -2.2 + k * .44; S.box((.004 if k % 2 else .007, .002, rad * (.12 if k % 2 else .2)), (math.sin(q) * rad * .7, -.03, math.cos(q) * rad * .7), INK, bev=0, rot=(0, q, 0))
        S.box((rad * .05, .003, rad * .8), (math.sin(a) * rad * .28, -.033, math.cos(a) * rad * .28), REDW, bev=0, rot=(0, a, 0)); S.cyl(rad * .1, .012, (0, -.032, 0), INK, 'y', 10)
        if lab: S.text(lab, rad * .34, (0, -.031, -rad * .42), INK)
for x, c in ((-1.3, RED), (.05, RED), (1.2, YEL)):
    S.sph(.095, (x, .9, -.6), DSTEEL, seg=14); S.cyl(.045, .1, (x, .83, -.6), DSTEEL, 'y', 12); wheel(x, .8, -.6, .12, c)
gauge(-.55, .72, -.66, .11, -1.2, 'BRINE'); gauge(.6, .72, -.62, .1, .6, '°F'); S.pipe([(-.55, .75, -.66), (-.55, .95, -.66)], .012, BRASS, seg=6)
with S.at(-1.55, .55, zb):   # compressor
    S.box((.86, .46, .1), (0, 0, .05), DSTEEL); S.cyl(.17, .5, (-.13, 0, .3), GRN, 'x', 24, bev=.03); [S.cyl(.182, .014, (-.33 + q * .05, 0, .3), GRN, 'x', 24) for q in range(9)]
    S.cyl(.2, .045, (.25, 0, .3), BLACK, 'x', 28); S.cyl(.05, .06, (.27, 0, .3), STEEL, 'x', 12); S.cyl(.07, .2, (-.13, 0, .52), GRN, seg=16); S.box((.2, .012, .09), (-.13, -.172, .32), PAPER, bev=.002); S.text('ICE PLANT 2', .05, (-.13, -.18, .32), INK)
with S.at(1.55, .5, zb): S.cyl(.2, .62, (0, 0, .33), YEL, seg=26, bev=.02); [S.cyl(.207, .02, (0, 0, z), YEL, seg=26) for z in (.14, .33, .52)]; S.text('BRINE', .13, (0, -.205, .42), INK); S.box((.2, .004, .11), (0, -.2, .24), PAPER, bev=.001); S.text('DO NOT DRINK', .05, (0, -.204, .24), REDW)
S.box((.5, .3, .2), (.35, .6, zb + .1), PINE); S.text('SPARE VALVES', .075, (.35, .445, zb + .11), INK)
S.box((.36, .02, .16), (-.98, .8, -.93), YEL, bev=.006); S.text('KEEP THIS\nCOLD', .062, (-.98, .788, -.93), INK, line=.85)
# =============================================================== WALLS: painted block, brick core cut open
S.group('shell')
DX0, DX1, DH = .3, 1.34, 2.16      # doorway in the back wall
def blocks(place, L, top, hole=None, bw=.42, bh=.2):
    for j in range(23):
        z = (j + .5) * bh; x = -(j % 2) * bw / 2
        while x < L:
            a, b = max(x, 0), min(x + bw, L); x += bw
            if b - a < .03 or z - bh / 2 > top((a + b) / 2): continue
            segs = [(a, b)]
            if hole and z - bh / 2 < hole[2] - .02:
                segs = [q for q in ((a, min(b, hole[0])), (max(a, hole[1]), b)) if q[1] - q[0] > .02]
            for p, q in segs: place((p + q) / 2, z, q - p - .005, bh - .005, TEAL if z < 1.2 else REDW if z < 1.4 and z > 1.2 else CREAM)
blocks(lambda u, z, w, h, m: S.box((w, .06 + J(.002), h), (u - HX, D + .03, z), m, bev=.009), 2 * HX, lambda u: under(u - HX) + .1, (DX0 + HX - .06, DX1 + HX + .06, DH + .06))
blocks(lambda u, z, w, h, m: S.box((.06 + J(.002), w, h), (-HX - .03, u, z), m, bev=.009), D, lambda u: under(-HX))
blocks(lambda u, z, w, h, m: S.box((.06 + J(.002), w, h), (HX + .03, u, z), m, bev=.009), D, lambda u: under(HX))
S.box((2 * HX + .5, .04, 5), (0, D + .1, 2.2), MORT, bev=0) if False else None
for a, b, z0, z1 in ((-HX - .3, DX0 - .06, 0, 4.4), (DX1 + .06, HX + .3, 0, 3.0), (DX0 - .06, DX1 + .06, DH + .06, 3.4)): S.box((b - a, .1, z1 - z0), ((a + b) / 2, D + .11, (z0 + z1) / 2), MORT, bev=0)
for sx, top in ((-1, under(-HX) + .1), (1, under(HX) + .05)):
    S.box((.2, D + .1, top), (sx * (HX + .16), D / 2 + .05, top / 2), MORT, bev=0); S.box((.028, .06, top), (sx * (HX + .275), 0, top / 2), GALV, bev=.004)
    for j in range(int(top / .078)):
        z = .04 + j * .078
        if j % 2: S.box((.2, .05, .066), (sx * (HX + .16), -.012 + J(.004), z), BRICK, bev=.008)
        else: [S.box((.096, .05, .066), (sx * (HX + .16) + q * .052, -.012 + J(.004), z), BRICK, bev=.008) for q in (-1, 1)]
S.box((2 * HX, .035, .12), (0, D - .02, .06), OAKD, bev=.008) if False else None
for sx in (-1, 1): S.box((.03, D, .13), (sx * (HX - .015), D / 2, .065), BLACK, bev=.008)
S.box((DX0 - .1 + HX, .03, .13), ((DX0 - .1 - HX) / 2, D - .015, .065), BLACK, bev=.008); S.box((HX - DX1 - .1, .03, .13), ((HX + DX1 + .1) / 2, D - .015, .065), BLACK, bev=.008)
# =============================================================== GRANDSTAND overhead, in section
run, rise, x0, z0 = .8, .32, 2.75, 3.1; poly = [(-2.85, under(-2.85)), (x0, under(x0))]
for i in range(7): poly += [(x0 - i * run, z0 + i * rise), (x0 - (i + 1) * run, z0 + i * rise)]
poly[-1] = (-2.85, poly[-1][1]); poly = [p for i, p in enumerate(poly) if i == 0 or p != poly[i - 1]]
S.prism(poly, -.02, D + .3, CONC, CUT)
for i in range(7):   # red nosings, rebar in the cut
    xe = x0 - i * run; zt = z0 + i * rise
    S.box((.06, D + .3, .05), (xe - .02, D / 2 + .13, zt + .005), REDW, bev=.01); S.box((.1, .05, .06), (xe - .04, -.03, zt), REDW, bev=.008)
    for q in range(3):
        px = xe - .16 - q * .26
        if px > -2.8: S.cyl(.016, .012, (px, -.026, max(under(px) + .06, zt - .09)), RUST, 'y', 10)
S.pipe([(2.7, -.024, under(2.7) + .05), (-2.8, -.024, under(-2.8) + .05)], .009, RUST, seg=6)
an = math.atan(.40)
for y in (.35, 1.6, 2.85):   # riveted raking steel under the steps
    with S.at(0, y, under(0) - .1, ry=an):
        S.box((4.62, .012, .2), (0, 0, 0), GRN); [S.box((4.62, .11, .014), (0, 0, z), GRN) for z in (-.095, .095)]
        S.dots([(-2.2 + k * .16, -.008, z) for k in range(28) for z in (-.065, .065)], .011, GRN, '-y', 6)
        [S.box((.02, .05, .17), (-2.1 + k * .7, -.03, 0), GRN, bev=.003) for k in range(7)]
for x in (-1.5, -.4, .7, 1.7): S.box((.09, D, .012), (x, D / 2, under(x) - .008), GRN, bev=.003, rot=(0, an, 0))
# ---- seats on the steps
S.group('stand')
def seat(x, y, z, m, up=False, person=False):
    with S.at(x, y, z):   # faces +x (toward the rink)
        for k in range(4): S.box((.022, .42, .078), (-.17 - k * .014, 0, .43 + k * .088), m, bev=.008, rot=(0, -.16, 0))
        for k in range(4):
            if up: S.box((.022, .4, .072), (-.1 - k * .012, 0, .37 + k * .08), m, bev=.008, rot=(0, -.16, 0))
            else: S.box((.078, .4, .022), (-.1 + k * .088, 0, .37 - .006 * abs(k - 1.5)), m, bev=.008)
for i in range(1, 7):
    x = x0 - i * run - .36 if i < 7 else 0; z = z0 + i * rise
    if x < -2.55: continue
    for j in range(6):
        y = .28 + j * .5; seat(x, y, z, REDW if i % 3 else BLUE, up=r.random() < .3)
    for j in range(7):   # cast iron stanchions
        y = .03 + j * .5; S.box((.05, .02, .42), (x - .1, y, z + .2), BLACK, bev=.006); S.box((.34, .024, .035), (x + .02, y, z + .56), OAK, bev=.008); S.box((.035, .02, .52), (x - .18, y, z + .52), BLACK, bev=.006, rot=(0, -.16, 0)); S.box((.24, .03, .02), (x - .08, y, z + .01), BLACK, bev=.004); S.cyl(.055, .022, (x - .06, y, z + .34), BLACK, 'y', 12)
    S.text(chr(64 + i), .16, (x0 - i * run - .012 + .02, -.05, z - .13), INK) if i < 7 else None
for i, (px, ex) in enumerate([(-.6, 0), (1.05, 0)]): S.lathe([(.0, 0), (.035, 0), (.045, .1), (.04, .1), (.032, .01)], (px, .5 + i, z0 + (2 if i == 0 else 1) * rise + (0 if i == 0 else 0)), CLW, 12)   # paper cups
# front rail at the ice side
for y in (.05, 1.1, 2.15, 3.2): S.pipe([(2.55, y, z0), (2.55, y, z0 + .95)], .02, STEEL, seg=10)
for z in (.32, .63, .95): S.pipe([(2.55, .02, z0 + z), (2.55, 3.3, z0 + z)], .02, STEEL, seg=10)
S.box((.03, 3.2, .62), (2.6, 1.65, z0 - .28), NAVYL, bev=.006)
S.group('shell')
# =============================================================== DOOR to the ice
S.group('wood')
for x in (DX0 - .05, DX1 + .05): S.box((.1, .22, DH + .1), (x, D + .02, DH / 2 + .05), OAKD, bev=.012)
S.box((DX1 - DX0 + .3, .24, .13), ((DX0 + DX1) / 2, D + .02, DH + .1), OAKD, bev=.014)
def leaf(x, side, ang):   # half-glazed double doors with brass kick plates
    with S.at(x, D + .06, 0, rz=ang):
        w = .5; c = side * w / 2
        S.box((w, .045, .9), (c, 0, .47), TEAL, bev=.008); S.box((w, .045, .12), (c, 0, 2.08), TEAL, bev=.008); [S.box((.09, .045, 2.12), (c + q * (w / 2 - .045), 0, 1.07), TEAL, bev=.008) for q in (-1, 1)]
        S.box((w - .16, .012, .55), (c, -.026, .52), TEAL, bev=.01); S.box((w - .04, .008, .2), (c, -.026, .13), BRASS, bev=.003); S.box((w - .18, .03, .03), (c, 0, 1.5), TEAL)
        S.dots([(c + a, -.03, b) for a in (-.2, 0, .2) for b in (.05, .21)], .007, BRASS); S.box((.05, .012, .26), (c + side * .19, -.03, 1.0), BRASS, bev=.004); S.pipe([(c + side * .19, -.03, .92), (c + side * .19, -.08, .92), (c + side * .19, -.08, 1.08), (c + side * .19, -.03, 1.08)], .009, BRASS, seg=8, fil=.03)
leaf(DX0, 1, 1.32); leaf(DX1, -1, -1.42)
S.group('props')
S.box((.98, .035, .24), (.82, D - .06, 2.42), REDW, bev=.01); S.box((.94, .01, .2), (.82, D - .08, 2.42), WHITE, bev=.004); S.text('TO THE ICE', .19, (.78, D - .088, 2.405), REDW, sp=1.05); S.prism([(1.2, 2.36), (1.28, 2.42), (1.2, 2.48)], D - .09, D - .08, REDW)
S.box((.1, .06, .16), (.18, D - .03, 2.42), BLACK, bev=.01); S.sph(.05, (.18, D - .08, 2.42), REDL, seg=14); S.pipe([(.18, D - .04, 2.5), (.18, D - .04, 2.72), (-.1, D - .04, 2.72)], .01, GALV, seg=6)
# big clock and period bell
with S.at(.82, D - .05, 2.79): 
    S.cyl(.2, .08, (0, 0, 0), BLACK, 'y', 36, bev=.02); S.cyl(.175, .006, (0, -.042, 0), PAPER, 'y', 36, bev=.001)
    for k in range(12): a = k * pi / 6; S.box((.008 if k % 3 else .014, .003, .025 if k % 3 else .036), (math.sin(a) * .15, -.047, math.cos(a) * .15), INK, bev=0, rot=(0, a, 0))
    S.box((.013, .004, .1), (.035, -.05, .032), INK, bev=0, rot=(0, .82, 0)); S.box((.009, .004, .14), (-.05, -.053, .038), INK, bev=0, rot=(0, -.92, 0)); S.cyl(.012, .015, (0, -.052, 0), REDW, 'y', 10)
# tunnel and rink beyond the door
S.group('far')
S.box((1.4, 1.0, .06), (.82, D + .65, -.03), RUB, bev=0); [S.box((.08, .95, 2.5), (.82 + q * .72, D + .65, 1.2), CREAM, bev=.01) for q in (-1, 1)]; [S.box((.09, .95, 1.1), (.82 + q * .715, D + .65, .55), TEAL, bev=.01) for q in (-1, 1)]; S.box((1.5, 1.0, .08), (.82, D + .65, 2.44), CONC)
S.box((16, 13, .05), (.8, D + 7.8, -.045), ICE, bev=0)
for y, w, m in ((6.2, .3, CLB), (9.0, .3, CLR)): S.box((16, w, .004), (.8, y + D - .4, -.017), m, bev=0)
S.lathe([(1.1, 0), (1.16, 0), (1.16, .003), (1.1, .003)], (.2, D + 4.0, -.019), CLR, 48)
S.box((16, .1, 1.02), (.8, 14.6, .5), WHITE, bev=.02); S.box((16, .12, .2), (.8, 14.58, .1), YEL, bev=.01); S.box((16, .14, .06), (.8, 14.58, 1.03), RED, bev=.01)
for x, t, m in ((-1.4, 'MAPLE SODA', REDW), (.85, 'LUCKY PUCK GUM', CLB), (3.2, 'ACE TAPE', REDW)): S.text(t, .42, (x, 14.52, .62), m)
with S.at(.95, 12.2, -.02):     # goal and net
    S.pipe([(-.92, 0, 0), (-.92, 0, 1.22), (.92, 0, 1.22), (.92, 0, 0)], .035, RED, fil=.06); S.pipe([(-.92, 0, .03), (-.7, .9, .03), (.7, .9, .03), (.92, 0, .03)], .025, WHITE, fil=.3)
    for k in range(17): u = -.88 + k * .11; S.pipe([(u, 0, 1.2), (u * .85, .45, 1.1), (u * .78, .88, .03)], .007, CLW, seg=4, fil=.2, arc=2)
    for z, y0, w in ((.25, .8, .72), (.5, .72, .74), (.75, .62, .77), (1.0, .5, .8)): S.pipe([(-.92, 0, z), (-w, y0, z), (w, y0, z), (.92, 0, z)], .007, CLW, seg=4, fil=.1, arc=2)
SK = [mat('sk%d' % i, c, 'flat', grime=0) for i, c in enumerate(['#f0c8a8', '#d9a27c', '#8a5a40'])]; COATS = [mat('co%d' % i, c, 'flat', grime=0) for i, c in enumerate(['#8a3a34', '#3a4a6a', '#5a6a4a', '#c8a052', '#4a4048', '#a8a49a', '#2f6a6a'])]
for j in range(7):              # far crowd
    S.box((16, .8, .4), (.8, 15.2 + j * .8, 1.0 + j * .42), NAVY, bev=0)
    for i in range(24):
        if r.random() < .9:
            x = -5.4 + i * .55 + J(.1); S.sph(.24, (x, 15.1 + j * .8, 1.45 + j * .42), r.choice(COATS), sc=(1, .7, 1.35), seg=8); S.sph(.13, (x, 15.05 + j * .8, 1.9 + j * .42), r.choice(SK), seg=8)
            if r.random() < .6: S.cyl(.17, .02, (x, 15.05 + j * .8, 1.98 + j * .42), INK if i % 2 else COATS[2], seg=8); S.cyl(.11, .1, (x, 15.05 + j * .8, 2.03 + j * .42), INK if i % 2 else COATS[2], seg=8)
# arena around and above: dark wall, trusses, lamps, scoreboard, banners
S.group('arena'); YB = 7.2
S.box((13, .1, 7.5), (0, YB, 6.6), NAVY, bev=0)
for i in range(14): S.box((.05, .05, 7.5), (-6.2 + i * .95, YB - .07, 6.6), NAVYL, bev=.005)
for j in range(5): S.box((13, .06, .07), (0, YB - .08, 3.4 + j * 1.5), NAVYL, bev=.005)
def truss(y, z, x0=-5, x1=5, h=.55, m=NAVYL, rr=.045):
    for q in (0, h): S.pipe([(x0, y, z + q), (x1, y, z + q)], rr, m, seg=8)
    n = int((x1 - x0) / h)
    for i in range(n): a = x0 + i * h; S.pipe([(a, y, z + (h if i % 2 else 0)), (a + h, y, z + (0 if i % 2 else h))], rr * .6, m, seg=6)
truss(5.4, 7.6); truss(3.9, 8.35, m=REDW); truss(2.6, 9.0)
for x in (-2.9, 3.1): S.box((.3, .3, 9), (x, 5.9, 4.2), NAVYL, bev=.02); S.dots([(x + a, 5.745, .4 + k * .3) for k in range(28) for a in (-.1, .1)], .022, NAVYL, seg=6)
for x, y, z in ((-1.7, 3.6, 7.05), (.1, 3.6, 7.3), (1.9, 3.6, 7.05)):
    S.pipe([(x, y, z + .3), (x, y, z + 1.3)], .015, BLACK, seg=6); S.lathe([(.03, .32), (.07, .3), (.09, .2), (.27, .0), (.285, -.03), (.26, -.03), (.08, .17), (0, .18)][::-1], (x, y, z), GRN, 24); S.sph(.11, (x, y, z), BULB, seg=14)
with S.at(1.75, 4.6, 5.55, rz=-.12):  # hanging scoreboard
    S.box((2.2, .5, 1.25), (0, 0, 0), BLACK, bev=.03); S.box((2.3, .56, .1), (0, 0, .65), RED, bev=.02); S.box((2.3, .56, .1), (0, 0, -.65), RED, bev=.02); [S.pipe([(q, 0, .7), (q, 0, 2.6)], .02, STEEL, seg=6) for q in (-.9, .9)]
    for x, t, n in ((-.7, 'HOME', '0'), (.7, 'VISITOR', '0'), (0, 'PERIOD', '1')): S.text(t, .17, (x, -.256, .42), PAPER); S.box((.44, .02, .52), (x, -.25, 0), INK, bev=.01); S.text(n, .56, (x, -.266, -.02), YEL)
    S.text('NOV 1 1959', .16, (0, -.256, -.45), PAPER, sp=1.2)
for x, y, z, m, t in ((-2.2, 5.2, 6.2, CLR, '19\n28'), (-1.35, 5.2, 6.35, CLB, '19\n33'), (-.5, 5.2, 6.2, CLR, '19\n40')):
    S.grid(lambda u, v: (x + (u - .5) * .66, y + .03 * math.sin(u * 9 + v * 3), z + .6 - v * (1.2 - .22 * (1 - abs(2 * u - 1)) * v)), 12, 10, m); S.pipe([(x - .36, y, z + .61), (x + .36, y, z + .61)], .016, BRASS, seg=6); S.text('CHAMPIONS', .115, (x, y - .05, z + .44), CLW); S.text(t, .3, (x, y - .05, z + .04), CLW, line=.8)
# =============================================================== LOCKER STALLS along the back wall
S.group('wood'); SW, SD, SH = .76, .5, 2.12; SX = [-1.7, -.94, -.18]
def jersey(x, y, z, base, st, num, name=None, ry=0):
    with S.at(x, y, z, rz=ry):
        def body(u, v):
            a = u * math.tau; w = .115 + .125 * min(1, v / .13) ** .6 + .015 * v; d = .035 + .035 * min(1, v / .2); f = 1 + .10 * math.sin(a * 5 + v * 2) * v
            return (w * math.cos(a), d * math.sin(a) * f - .0, -.66 * v + .03 * (abs(math.cos(a)) * -1) * (1 - v))
        S.grid(body, 40, 26, [base, st, CLW], lambda u, v: 1 if (.62 < v < .72) else 2 if (.59 < v < .75 or v > .97) else 0)
        for sg in (-1, 1):
            def sl(u, v): a = u * math.tau; q = .062 - .012 * v; return (sg * (.19 + .12 * v ** .8) + q * math.cos(a), q * .75 * math.sin(a) * (1 + .12 * math.sin(4 * a + 9 * v)), -.05 - .5 * v)
            S.grid(sl, 14, 16, [base, st, CLW], lambda u, v: 1 if .58 < v < .74 else 2 if .53 < v < .79 else 0)
        S.text(num, .27, (0, -.078, -.25), CLW, ext=.002); S.pipe([(-.12, 0, .0), (0, 0, .04), (.12, 0, 0)], .008, STEEL, seg=6); S.pipe([(0, 0, .04), (0, 0, .09), (.03, 0, .11)], .005, STEEL, seg=6, fil=.02)
def skate(x, y, z, rz=0, m=LEAB, rx=0):
    with S.at(x, y, z, rz=rz, rx=rx):   # toe toward -y
        S.sph(.05, (0, -.02, .1), m, sc=(.9, 2.3, .85), seg=16); S.sph(.047, (0, -.095, .098), LEAD, sc=(.92, 1.15, .86), seg=14)
        S.lathe([(.043, 0), (.044, .08), (.05, .16), (.046, .165), (.04, .1)], (0, .055, .1), m, 16, sc=(.9, 1.15, 1)); S.sph(.043, (0, .06, .1), LEAD, sc=(.95, 1.1, 1), seg=12)
        [S.box((.055, .006, .007), (0, -.045 + k * .011, .148 + k * .018 + (k > 2) * .004), CLW, bev=0, rot=(.6, 0, 0)) for k in range(6)]
        S.box((.075, .25, .008), (0, -.02, .056), LEAD, bev=.003); [S.cyl(.011, .032, (0, q, .038), STEEL, seg=8) for q in (-.09, .06)]; S.box((.012, .27, .012), (0, -.02, .022), STEEL, bev=.002); S.box((.005, .31, .018), (0, -.025, .01), STEEL, bev=.001)
def gloves(x, y, z, m, rz=0):
    with S.at(x, y, z, rz=rz):
        S.lathe([(.05, 0), (.062, .03), (.06, .12), (.05, .13)], (0, .09, .055), m, 14, rot=(pi / 2, 0, 0), sc=(1.1, .75, 1)); S.box((.12, .1, .06), (0, -.06, .05), LEA, bev=.022); [S.cyl(.016, .1, (-.045 + k * .03, -.14, .045 + .004 * (k % 2)), LEA, 'y', 8, bev=.01) for k in range(4)]; S.cyl(.017, .09, (.075, -.08, .045), LEA, 'y', 8, bev=.01, rot=(pi / 2, 0, .5)); [S.box((.1, .03, .02), (0, -.03 - .035 * k, .085), m, bev=.008) for k in range(2)]
TEAMR = [(CLR, CLB, '1'), (CLR, CLB, '9'), (CLR, CLB, '4')]; NAMES = ['GOALIE', 'CAPTAIN', 'CENTRE']
for i, x in enumerate(SX):
    y1 = D - .02; yf = y1 - SD
    for q in (-1, 1): S.box((.035, SD, SH), (x + q * SW / 2, y1 - SD / 2, SH / 2), OAK, bev=.006)
    for k in range(6): S.box((SW / 6 - .008, .02, SH - .1), (x - SW / 2 + (k + .5) * SW / 6, y1 - .012, SH / 2), PINE, bev=.004)
    S.box((SW, SD + .03, .035), (x, y1 - SD / 2, SH), OAK, bev=.008); S.box((SW - .04, SD - .02, .028), (x, y1 - SD / 2, 1.72), OAK, bev=.006); S.box((SW - .03, .025, .13), (x, yf + .005, SH - .08), OAKD, bev=.008)
    S.box((.42, .01, .09), (x, yf - .012, SH - .08), PAPER, bev=.003); S.text(NAMES[i], .085, (x, yf - .019, SH - .087), INK); S.dots([(x + a, yf - .018, SH - .08) for a in (-.19, .19)], .006, BRASS)
    S.pipe([(x - SW / 2, y1 - .26, 1.6), (x + SW / 2, y1 - .26, 1.6)], .012, STEEL, seg=8)
    for hx in (-.28, .28): S.pipe([(x + hx, y1 - .025, 1.42), (x + hx, y1 - .09, 1.42), (x + hx, y1 - .09, 1.48)], .008, BRASS, seg=8, fil=.03)
    S.group('cloth'); jersey(x + (0 if i else .03), y1 - .27, 1.52, *TEAMR[i], ry=J(.12)); S.group('wood')
    # seat: slatted bench with a leather cushion, drawer front and kit space under
    S.box((SW, SD + .12, .04), (x, y1 - SD / 2 - .06, .45), OAKD, bev=.01); S.box((SW - .03, .024, .1), (x, yf - .1, .385), OAKD, bev=.006)
    S.group('cloth'); S.box((SW - .05, SD + .06, .075), (x, y1 - SD / 2 - .07, .505), LEA, bev=.03, seg=4); [S.cyl(.012, .012, (x + a, y1 - SD / 2 - .07 + b, .543), LEAD, seg=8) for a in (-.22, 0, .22) for b in (-.14, .12)]; S.pipe([(x - SW / 2 + .04, yf - .1, .505), (x + SW / 2 - .04, yf - .1, .505)], .006, LEAD, seg=5); S.group('wood')
S.box((3 * SW + .1, SD + .08, .05), (-.94, D - .02 - SD / 2, SH + .04), OAKD, bev=.012)
S.group('cloth')
for i, x in enumerate(SX):      # shelf: caps, folded woollens, gloves
    gloves(x - .2, D - .3, 1.735, CLR if i != 1 else CLB, .3); gloves(x - .06, D - .27, 1.735, CLR if i != 1 else CLB, .1)
    for k in range(3): S.box((.24, .22, .045), (x + .2, D - .22, 1.76 + k * .046), [CLW, CLB, CLR][(i + k) % 3], bev=.018, seg=3, rot=(0, 0, J(.06)))
    if i == 1: S.lathe([(.0, .09), (.06, .085), (.1, .05), (.105, 0)][::-1], (x + .2, D - .23, 1.9), CLG, 16); S.box((.12, .09, .012), (x + .2, D - .36, 1.905), CLG, bev=.005)
    # trousers, socks, towel hanging in the stalls
    S.grid(lambda u, v: (x + .27 + .06 * (u - .5) * 2 + .008 * math.sin(v * 7), D - .1 + .018 * math.sin(u * 12), 1.42 - .62 * v), 10, 12, [CLB, CLR, CLW], lambda u, v: 2 if int(v * 11) % 3 == 0 else 1 if int(v * 11) % 3 == 1 else 0)
    S.grid(lambda u, v: (x - .28 + .055 * (u - .5) * 2, D - .1 + .016 * math.sin(u * 10 + 1), 1.42 - .55 * v), 8, 8, CLT)
def pad(x, y, z, rz=0, lean=0):      # 1950s horsehair and leather goalie pad, face toward -y
    with S.at(x, y, z, rz=rz, rx=lean):
        S.box((.27, .06, .74), (0, .03, .42), CANV, bev=.025, seg=3); [S.cyl(.03, .4, (-.108 + k * .054, -.012, .27), LEA, seg=12, bev=.02) for k in range(5)]; [S.cyl(.036, .27, (0, -.016, .52 + k * .066), LEA, 'x', 12, bev=.02) for k in range(3)]; [S.cyl(.03, .1, (-.108 + k * .054, -.012, .755), LEA, seg=12, bev=.02) for k in range(5)]
        [S.cyl(.032, .72, (q * .142, .01, .42), LEAD, seg=12, bev=.02) for q in (-1, 1)]; S.box((.26, .14, .09), (0, -.05, .055), LEA, bev=.035, seg=3); [S.box((.3, .012, .022), (0, -.05, h), LEAD, bev=.003) for h in (.2, .4)]; [S.box((.03, .012, .034), (.1, -.058, h), STEEL, bev=.003) for h in (.2, .4)]
pad(-1.92, D - .78, 0, .25, -.14); pad(-1.58, D - .8, 0, -.06, -.14)
skate(-1.0, D - .42, .0, .15); skate(-.86, D - .43, 0, -.1); skate(-.3, D - .4, 0, .5); skate(-.16, D - .44, 0, .2); skate(-1.72, D - .3, .0, .1)
# kit bag, bucket of pucks, tape under and before the bench
S.group('props')
S.cyl(.16, .5, (-.62, D - .36, .17), CLB, 'x', 20, bev=.05); [S.cyl(.164, .03, (-.62 + q, D - .36, .17), LEAD, 'x', 20) for q in (-.14, .14)]; S.text('NO. 9', .12, (-.62, D - .528, .18), CLW)
with S.at(.1, D - .78, 0): 
    S.lathe([(0, .005), (.105, .005), (.135, .25), (.142, .25), (.142, .262), (.13, .262), (.102, .02), (0, .02)], (0, 0, 0), GALV, 28); S.cyl(.137, .012, (0, 0, .19), GALV, seg=28); S.pipe([(-.138, 0, .25), (-.12, -.1, .16), (0, -.15, .13), (.12, -.1, .16), (.138, 0, .25)], .006, STEEL, seg=6, fil=.08); [S.cyl(.038, .025, (.075 * math.cos(k * 1.1) * (k < 6), .075 * math.sin(k * 1.1) * (k < 6), .235 + (k % 3) * .012 + (k >= 6) * .03), BLACK, seg=18, bev=.004, rot=(J(.5), J(.5), 0)) for k in range(8)]; S.box((.13, .004, .07), (0, -.128, .14), PAPER, bev=.001, rot=(.12, 0, 0)); S.text('PUCKS', .055, (0, -.1325, .14), INK, rot=(pi / 2 + .12, 0, 0))
S.cyl(.038, .025, (.36, 1.75, .037), BLACK, seg=18); S.cyl(.038, .025, (-.2, 1.25, .013), BLACK, seg=18)
# high shelf over the stalls: suitcases, trophies, spare sticks, framed team photos, pennants, bunting
S.model('suitcases', (-1.45, D - .3, SH + .065), sc=.62); S.model('trophy', (-.5, D - .3, SH + .065), sc=.95); S.model('megaphone', (-.12, D - .3, SH + .065), rz=.6, sc=.8); S.model('film_camera', (-.8, D - .32, SH + .065), rz=.4, sc=1.4)
for x, z, w, h in ((-1.62, 3.06, .62, .4), (-.86, 3.02, .5, .4)):
    S.box((w, .03, h), (x, D - .02, z), BLACK, bev=.008); S.box((w - .06, .008, h - .06), (x, D - .036, z), PAPER, bev=.001); S.box((w - .12, .006, h - .15), (x, D - .042, z + .02), SAGE, bev=.0)
    n = int(w / .062); [(S.sph(.02, (x - w / 2 + .09 + k * .055, D - .046, z + .03 + row * .06), SK[(k + row) % 2], seg=8), S.box((.045, .008, .055), (x - w / 2 + .09 + k * .055, D - .047, z - .012 + row * .06), CLR if row else CLB, bev=.003)) for row in range(2) for k in range(n - 2)]; S.text('TEAM PHOTO 1958', .035, (x, D - .043, z - h / 2 + .055), INK)
S.group('cloth')
for x, z, m, t in ((-1.25, 3.62, CLR, 'HOME'), (-.1, 3.22, CLB, 'AWAY 21')):
    S.grid(lambda u, v: (x + (u - .3) * .9, D - .05 - .02 * math.sin(u * 8), z + (v - .5) * .34 * (1 - u) - .04 * u), 14, 4, m); S.box((.04, .015, .38), (x - .27, D - .06, z), CLW, bev=.003); S.text(t, .13, (x + .0, D - .085, z - .005), CLW)
# =============================================================== CEILING services: ducts, pipes, lamps
S.group('metal')
S.pipe([(-2.05, 2.7, under(-2.05) - .42), (-.15, 2.7, under(-.15) - .4), (-.15, 3.3, under(-.15) - .4)], .13, GALV, seg=20); [S.pipe([(x, 2.7, under(x) - .4), (x + .03, 2.7, under(x + .03) - .41)], .143, GALV, seg=20) for x in (-1.5, -.7)]
for y, rr, m, dz in ((.75, .035, RED, .27), (.9, .024, COP, .25), (1.0, .024, COP, .25), (2.2, .045, CREAM, .28), (2.05, .028, BLUE, .26)):
    S.pipe([(-2.09, y, under(-2.09) - dz), (2.09, y, under(2.09) - dz)], rr, m, seg=12)
    for x in (-1.6, -.5, .6, 1.6): S.box((.03, rr * 3, rr * 2.7), (x, y, under(x) - dz), STEEL, bev=.004, rot=(0, an, 0)); S.box((.012, .012, dz - .02), (x, y, under(x) - dz / 2), STEEL, bev=0)
S.sph(.06, (-.05, .75, under(-.05) - .27), RED); S.cyl(.02, .1, (-.05, .75, under(-.05) - .35), BRASS, seg=10); S.cyl(.045, .008, (-.05, .75, under(-.05) - .41), BRASS, seg=16)   # sprinkler
def lamp(x, y, z):
    S.pipe([(x, y, under(x) - .02), (x, y, z + .2)], .009, BLACK, seg=6); S.lathe([(0, .21), (.03, .21), (.05, .19), (.055, .13), (.2, .02), (.225, 0), (.215, -.006), (.19, .012), (.05, .11), (0, .12)][::-1], (x, y, z), GRN, 32); S.lathe([(.05, .1), (.186, .008)][::-1], (x, y, z - .004), ENAM, 32); S.sph(.055, (x, y, z + .035), BULB, seg=16)
lamp(-1.2, 1.35, 2.72); lamp(1.0, 1.35, 2.38)
# =============================================================== LEFT WALL: the doctor's corner (stitches)
S.group('props'); X = -HX
S.box((.2, .62, .72), (X + .1, 1.95, 1.72), ENAM, bev=.014); S.box((.012, .56, .64), (X + .2, 1.95, 1.73), GLASSD, bev=.0)     # cabinet, open front
for k in range(3): S.box((.022, .6, .02), (X + .205, 1.95, 1.4 + k * .215), ENAM, bev=.004)
for yy in (1.66, 1.95, 2.24): S.box((.03, .03, .7), (X + .208, yy, 1.72), ENAM, bev=.006)
for k in range(3):
    for q in range(8):
        yy = 1.7 + q * .066; m = r.choice([AMBER, BOTB, BOTG, WHITE, REDW]); h = r.uniform(.07, .13); S.cyl(.02, h, (X + .235, yy, 1.412 + k * .215 + h / 2), m, seg=10, bev=.008); S.cyl(.009, .025, (X + .235, yy, 1.422 + k * .215 + h), CLW, seg=8); S.box((.003, .024, .03), (X + .256, yy, 1.412 + k * .215 + h * .45), PAPER, bev=0)
S.box((.06, .6, .02), (X + .235, 1.95, 1.4), ENAM, bev=.004); S.box((.06, .6, .02), (X + .235, 1.95, 1.615), ENAM, bev=.004); S.box((.06, .6, .02), (X + .235, 1.95, 1.83), ENAM, bev=.004)
S.box((.012, .2, .06), (X + .215, 1.95, 2.04), REDW, bev=.004); S.box((.012, .06, .2), (X + .215, 1.95, 2.04), REDW, bev=.004)
# sink, mirror, towel roller
with S.at(X, 1.05, 0):
    S.box((.42, .56, .2), (.21, 0, .82), ENAM, bev=.05, seg=4); S.box((.3, .42, .02), (.22, 0, .918), DSTEEL, bev=.008); S.box((.05, .56, .22), (.03, 0, 1.0), ENAM, bev=.015); S.pipe([(.2, 0, .73), (.2, 0, .5), (.03, 0, .5)], .025, GALV, fil=.09)
    for q, m in ((-.12, REDW), (.12, BLUE)): S.pipe([(.05, q, 1.02), (.14, q, 1.02), (.14, q, .97)], .012, BRASS, seg=8, fil=.04); S.cyl(.022, .014, (.1, q, 1.05), m, seg=10)
    S.box((.03, .5, .62), (.02, 0, 1.55), OAKD, bev=.01); S.box((.008, .42, .54), (.036, 0, 1.55), MIRR, bev=.0); S.box((.1, .52, .015), (.06, 0, 1.2), GLASSD, bev=.004); [S.cyl(.022, .09, (.07, -.17 + k * .1, 1.253), [WHITE, BOTG, AMBER, REDW][k], seg=10) for k in range(4)]
    S.sph(.045, (.09, .2, .945), PINE, sc=(.7, 1, .5), seg=10)
S.group('cloth'); S.cyl(.045, .4, (X + .08, .45, 1.55), PINE, 'y', 14); S.grid(lambda u, v: (X + .13 + .012 * math.sin(v * 6), .28 + u * .34, 1.57 - .62 * v), 8, 14, [CLT, CLB], lambda u, v: 1 if .82 < v < .88 or .74 < v < .77 else 0)
# treatment table with leather top, gauze, kidney dish, scissors, needle and thread, lamp
S.group('props'); TX, TY = -1.52, .62
with S.at(TX, TY, 0, rz=.06):
    for a in (-.44, .44):
        for b in (-.22, .22): S.cyl(.02, .7, (a, b, .35), ENAM, seg=12); S.cyl(.026, .04, (a, b, .02), BLACK, seg=12)
    S.box((1.0, .52, .035), (0, 0, .71), ENAM, bev=.01); S.box((.94, .46, .02), (0, 0, .26), ENAM, bev=.008); S.group('cloth'); S.box((.98, .5, .09), (0, 0, .77), LEA, bev=.035, seg=4); S.pipe([(-.48, -.25, .77), (.48, -.25, .77)], .006, LEAD, seg=5); S.grid(lambda u, v: (-.18 + u * .36, -.262 + (v * .5 if v > .3 else .15 - (.3 - v) * .02) - .0, (.823 if v > .3 else .823 - (.3 - v) * .62) + .004 * math.sin(u * 20) * (v < .35)), 16, 14, CLT); S.group('props')
    S.lathe([(0, 0), (.1, 0), (.14, .035), (.15, .036), (.105, -.004)], (-.02, .02, .832), ENAM, 24, sc=(1.1, .7, 1)); S.pipe([(-.1, .02, .872), (.05, .03, .872)], .004, STEEL, seg=6); S.pipe([(-.07, -.03, .872), (.05, .06, .874)], .004, STEEL, seg=6); [S.pipe([(.05 + .02 * math.cos(a) + q, .045 + .02 * math.sin(a) + q, .874) for a in [i * math.tau / 10 for i in range(10)]], .004, STEEL, closed=True, seg=5, fil=0) for q in (0, .02)]
    for k in range(3): S.cyl(.035, .05, (.02 + (k % 2) * .075, .19 - (k // 2) * .02, .84 + (k // 2) * .05), CLW, seg=16, bev=.006); 
    S.cyl(.028, .045, (.13, -.13, .84), CLW, seg=14); S.cyl(.03, .02, (.06, -.17, .827), RED, seg=16)
    S.cyl(.03, .15, (-.42, .15, .89), AMBER, seg=14, bev=.012); S.cyl(.013, .05, (-.42, .15, .985), CLW, seg=8); S.box((.05, .003, .06), (-.42, .118, .885), PAPER, bev=0); S.text('IODINE', .022, (-.42, .115, .89), REDW); S.cyl(.028, .12, (-.3, .16, .875), BOTB, seg=14, bev=.012); S.cyl(.012, .04, (-.3, .16, .95), CLW, seg=8)
    S.model('goalie_mask_vintage', (-.31, -.06, .82), rz=.25, sc=1.0, tint='#efe2c6', tris=13000); S.model('first_aid_box', (.02, 0, .27), sc=.9)
    for k in range(4): S.box((.3, .26, .04), (-.3, 0, .295 + k * .042), CLT, bev=.016, seg=3, rot=(0, 0, J(.05)))
S.model('desk_lamp', (-1.92, .78, .82), rz=-1.1, sc=.8)
with S.at(-.42, .78, 0):   # enamel stool with a rolling base
    S.cyl(.16, .045, (0, 0, .5), LEAB, seg=26, bev=.018); S.cyl(.165, .015, (0, 0, .472), STEEL, seg=26); S.cyl(.02, .3, (0, 0, .33), STEEL, seg=12); S.cyl(.032, .12, (0, 0, .22), WHITE, seg=12); [S.pipe([(0, 0, .2), (.12 * math.cos(a), .12 * math.sin(a), .17), (.19 * math.cos(a), .19 * math.sin(a), .03)], .013, WHITE, seg=8) for a in [k * math.tau / 4 + .5 for k in range(4)]]; S.pipe([(.13 * math.cos(a), .13 * math.sin(a), .15) for a in [k * math.tau / 20 for k in range(20)]], .008, STEEL, closed=True, seg=6, fil=0)
# =============================================================== RIGHT WALL: brine panel, sticks, radiator, board
S.group('metal'); X = HX
with S.at(1.72, D - .08, 1.62):    # valve and gauge board beside the door
    S.box((.56, .06, .9), (0, 0, 0), SAGE, bev=.012); S.dots([(a, -.034, b) for a in (-.25, .25) for b in (-.42, 0, .42)], .012, STEEL); gauge(-.125, -.05, .27, .105, -.7, 'ICE °F', BLACK); gauge(.125, -.05, .27, .105, .9, 'STEAM', BLACK)
    for k in range(4): x = -.19 + k * .127; wheel(x, -.03, .06, .04, [RED, YEL, BLUE, RED][k], stem=.06); S.box((.085, .006, .03), (x, -.034, -.01), PAPER, bev=.001); S.text(['HOT', 'COLD', 'RINK', 'SHWR'][k], .026, (x, -.039, -.01), INK); S.pipe([(x, -.045, -.04), (x, -.045, -.16)], .008, COP, seg=6)
    S.pipe([(-.19, -.045, -.16), (.19, -.045, -.16)], .008, COP, seg=6)
    for k in range(4): x = -.19 + k * .127; S.box((.05, .02, .09), (x, -.04, -.26), BLACK, bev=.006); S.box((.016, .07, .02), (x, -.07, -.245 + .02 * (k % 2)), YEL if k != 2 else RED, bev=.004, rot=(.5 if k % 2 else -.5, 0, 0)); S.box((.085, .006, .03), (x, -.034, -.35), PAPER, bev=.001); S.text(['LAMP', 'FAN', 'BELL', 'HORN'][k], .024, (x, -.039, -.35), INK)
    for k in range(5): S.pipe([(-.2 + k * .1, 0, .45), (-.2 + k * .1, 0, .8)], .014, [GALV, COP, GALV, COP, RED][k], seg=8); S.pipe([(-.2 + k * .1, 0, -.45), (-.2 + k * .1, 0, -.62 - .04 * k), (.42, 0, -.62 - .04 * k)], .012, [COP, GALV, COP, GALV, COP][k], seg=8, fil=.05)
S.model('wall_telephone', (1.72, D - .1, .62), sc=.75, tint='#2a2830'); 
S.group('props')
for (y, z, w, h, m, t, fs, mm) in ((2.55, 1.85, .42, .3, REDW, 'NO SMOKING\nEXCEPT\nCOACHES', .085, WHITE), (.55, 1.95, .4, .46, PAPER, 'NOV 1\n1959', .15, INK), (.55, 1.48, .36, .26, YEL, 'STITCHES\nWHILE\nYOU WAIT', .075, INK)):
    S.box((.012, w, h), (X - .012, y, z), m, bev=.003, rot=(J(.03), 0, 0)); S.text(t, fs, (X - .021, y, z), mm, rot=(pi / 2, 0, -pi / 2), line=.85)
with S.at(X - .04, 1.55, 1.72):    # chalk board: the play
    S.box((.04, .95, .68), (0, 0, 0), OAKD, bev=.01); S.box((.01, .86, .59), (-.02, 0, 0), SLATE, bev=.0); S.box((.06, .8, .02), (-.04, 0, -.35), OAKD, bev=.005); [S.cyl(.007, .06, (-.055, q, -.333), CHALK, 'y', 6) for q in (-.2, .05)]; S.box((.035, .1, .04), (-.05, .25, -.32), CLG, bev=.008)
    P = lambda y, z: (-.027, y, z)
    S.pipe([P(.37 * math.cos(a), .22 * math.sin(a)) for a in [k * math.tau / 28 for k in range(28)]], .004, CHALK, closed=True, seg=4, fil=0); S.pipe([P(0, -.22), P(0, .22)], .003, CHALK, seg=4); S.pipe([P(-.3, .1), P(-.1, -.05), P(.12, .08), P(.3, 0)], .004, YEL, seg=4, fil=.08)
    for y, z, t in ((-.25, .12, 'X'), (-.12, -.1, 'X'), (.1, .13, 'X'), (.2, -.1, 'O'), (-.05, .1, 'O'), (.3, .03, 'O')): S.text(t, .07, P(y, z), CHALK, rot=(pi / 2, 0, -pi / 2), font='chalk')
    S.text('SHOOT LOW!', .05, P(0, .26), CHALK, rot=(pi / 2, 0, -pi / 2), font='chalk')
S.group('metal')
with S.at(X - .13, 1.55, 0):      # cast iron radiator
    for k in range(11): y = -.4 + k * .08; S.box((.15, .055, .56), (0, y, .4), CREAM, bev=.026, seg=3); S.box((.04, .06, .4), (-.045, y, .4), CREAM, bev=.018, seg=2)
    S.pipe([(0, -.44, .2), (0, -.52, .2), (0, -.52, 0)], .02, COP, seg=8); wheel(0, -.52, .22, .035, RED, 'z', .04); [S.box((.12, .04, .12), (0, q, .06), CREAM, bev=.012) for q in (-.4, .4)]
S.group('cloth'); S.grid(lambda u, v: (X - .13 + (-.095 if v < .5 else .02) * 1.0 + .01 * math.sin(u * 14), 1.3 + u * .3, .7 - abs(v - .42) * .62 + .0), 10, 14, [CLT, CLR], lambda u, v: 1 if .1 < v < .16 or .02 < v < .06 else 0)
def stick(x, y, z, lean, rz, tape=INK, tilt=0, m=ASH):
    with S.at(x, y, z, rz=rz, rx=tilt, ry=lean):
        S.box((.03, .02, 1.3), (0, 0, .69), m, bev=.005); S.box((.31, .013, .065), (.135, 0, .035), m, bev=.006, rot=(0, -.06, 0)); S.box((.2, .016, .07), (.17, 0, .036), tape, bev=.006, rot=(0, -.06, 0)); S.box((.033, .024, .14), (0, 0, 1.28), CLW if tape == INK else INK, bev=.005); S.cyl(.02, .025, (0, 0, 1.35), CLW if tape == INK else INK, 'x', 8); [S.box((.0315, .0215, .012), (0, 0, .85 + q * .06), REDW, bev=.0) for q in range(3)]
S.group('wood')
S.box((.5, .3, .04), (1.78, .42, .1), OAKD); S.box((.52, .03, .09), (1.78, .26, .5), OAKD, bev=.008); S.box((.52, .03, .09), (1.78, .56, .5), OAKD, bev=.008); [S.box((.035, .34, .85), (1.78 + q * .25, .41, .42), OAKD, bev=.008) for q in (-1, 1)]
for k in range(9): stick(1.6 + (k % 5) * .08, .33 + (k // 5) * .13, .12, J(.05), pi / 2 + J(.4), [INK, CLW][k % 2], J(.05), [ASH, PINE][k % 3 == 0])
stick(-1.28, D - .62, .53, .03, 2.9, CLW, .11)
S.group('metal')   # skate sharpener on a cast iron stand, front right of the bench
with S.at(1.62, 1.02, 0, rz=-.25):
    S.lathe([(.17, 0), (.17, .03), (.06, .08), (.045, .5), (.07, .62), (.0, .62)], (0, 0, 0), GRN, 20); S.box((.5, .3, .045), (0, 0, .64), GRN, bev=.012); S.cyl(.085, .2, (.12, .03, .77), GRN, 'x', 22, bev=.02); [S.cyl(.09, .01, (.06 + q * .03, .03, .77), GRN, 'x', 22) for q in range(5)]; S.cyl(.11, .03, (-.12, .03, .79), CLG, 'x', 32, bev=.006); S.cyl(.03, .06, (-.13, .03, .79), STEEL, 'x', 12); S.lathe([(.125, -.03), (.125, .03)], (-.12, .03, .79), GRN, 24, rot=(0, pi / 2, 0), a0=pi * .55, a1=pi * 1.45); S.box((.06, .16, .012), (-.12, -.14, .74), STEEL, bev=.003); S.box((.16, .006, .06), (.12, -.156, .645), PAPER, bev=.001); S.text('SHARP!', .05, (.12, -.161, .644), REDW)
    S.lathe([(0, 0), (.05, 0), (.06, .1), (.055, .1), (.045, .01)], (-.03, -.06, .663), RED, 14)
S.group('cloth'); skate(1.33, .92, .0, .6); skate(1.98, .78, 0, -.3)
S.group('props'); S.model('stopwatch', (.44, D - .06, 1.5), sc=1.4) if False else None
# laundry basket front left, bucket, crumpled towels, hose coil
S.model('barrel', (1.9, D - .62, 0), sc=.62)
with S.at(-.32, 1.95, 0): S.group('cloth'); [S.grid(lambda u, v, k=k: (.0 + (u - .5) * .34, (v - .5) * .24, .012 + .035 * abs(math.sin(u * 5 + k) * math.sin(v * 4 + 1))), 14, 10, CLT) for k in range(1)]
S.group('metal'); [S.pipe([(1.44 + 0 * k, D - .06 - k * .012, 1.05)] + [(1.44 + .0, D - .06 - k * .012, 1.05)], .01, RED) for k in range(0)]

world('#8296c8', .7)
area((-1.6, -4.2, 5.2), (0, 1.6, 1.4), 1.5, 380, '#fff0da'); area((3.6, -3.6, 2.5), (0, 1.8, 1.6), 2.5, 130, '#cfe0ff')   # key through the open front, cool fill
area((-1.2, 1.35, 2.7), (-1.2, 1.3, 0), .4, 42, '#ffd9a0'); area((1.0, 1.35, 2.36), (1.0, 1.3, 0), .4, 30, '#ffd9a0')                 # pendant lamps
area((.8, 8, 6.5), (.8, 9, 0), 6, 620, '#f0f7ff'); area((.8, 12, 5.5), (.8, 17, 2), 5, 260, '#ffeccc'); area((.82, D + 1.6, 1.7), (.82, 1.2, .3), .9, 30, '#dcecff')     # the bright rink spilling in
area((0, 1.2, 7.6), (-.4, 1.8, 4), 2.6, 150, '#fff2d8'); area((0, 0, 9), (0, 7, 6), 3, 190, '#b8ccff'); area((-1.5, -1.6, -.2), (-.2, 1.2, -.8), 1.0, 34, '#bfe0ff')          # stand, arena, crawlspace
VIEWS = {'wide': ((.0, -8.6, 2.6), (0, 1.0, 2.45), 4.9), 'mid': ((.25, -5.2, 1.9), (-.1, 1.8, 1.5), 3.1), 'left': ((.6, -1.6, 1.6), (-1.5, 1.6, 1.15), 1.9), 'right': ((-.4, -1.7, 1.7), (1.5, 2.0, 1.3), 1.9)}
ATLAS = {'a': ['shell', 'below'], 'b': ['wood', 'cloth'], 'c': ['metal', 'props'], 'd': ['stand', 'arena', 'far']}
EYES = [(x, y, z) for x in (-3, -1.2, 0, 1.2, 3) for y in (-5, -2) for z in (.7, 2.2, 4.5)] + [(x, y, z) for x in (-1.2, -.2, .9, 1.5) for y in (.2, 1.4, 2.0) for z in (.5, 1.3, 2.1)] + [(-1.2, -1, 6.5), (1.2, -1, 6.5), (0, -1.5, -.7), (1.6, -1.2, -.5), (-1.6, -1.2, -.5)]
import bset; bset.main(S, VIEWS, 'dressing1959', ATLAS, EYES)
