"""berlin_bridge2020 (episode dark/033, HOME SET): a Berlin river bridge street in winter 2020 (Schillingbruecke-like, generic), grey-bright
daylight with a low hazy sun. A stone-arched bridge carries a two-lane road (dashed centre line, painted bike lanes with bike symbols, granite
kerbs) between pavements of granite slabs and mosaic cobbles, a sandstone parapet with cast-iron railings and old green lantern lamps (one
with an orange bin). Under it a dark river runs between stone quays; tree-lined promenades and embankment streets on both banks, 5-6 storey
Berlin blocks in muted plaster colours (balconies, framed T windows, shops with awnings, graffiti on the ground floors, mansard roofs), a
moored river boat, a second bridge far down the river each way, a TV-tower silhouette far off. Bare winter trees. Nearly EMPTY: three
parked cars on the embankment streets, a few locked bikes, no traffic. No brands, logos or real shop names (generic CAFE / KIOSK signs).

  /tmp/bpyv/bin/python berlin_bridge2020.py -- preview /tmp/br.png side,wide,low,front,river,bank,street 35 10
  /tmp/bpyv/bin/python berlin_bridge2020.py -- bake /tmp/bk_br 2048 1024 22 ; python3 pack.py /tmp/bk_br sets/berlin_bridge2020

All original geometry, no pack models: no credits owed. Prop: sets/wagon2020 (baked with the same sun).
Axes (three.js, as loadBakedSet returns them): x along the road (bridge x -28..28, the river runs along z under it), y up (road surface y 0,
pavements y 0.12), z across the road: the camera-side pavement is +z (three z = -blender y).
MARKS (three coords; printed by preview/bake, copied in NOTES.md):
  walk line (artist + wagon, in the +z car lane, travelling +x) .. from (-45, 0, 2.0) to (45, 0, 2.0)   90 m, flat, clear; bridge part x -28..28
  kerb (+z side) z 5.0, pavement top y 0.12, pavement z 5.0..8.45, parapet railing z 8.6..8.9 (top y 1.2); the -z side mirrors it
  centre line z 0 (3 m dashes every 9 m); solid bike-lane lines z +-3.5; bike lanes z 3.5..5.0
  good cameras: see VIEWS and NOTES.md (three coords)
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bake2015 as B, bset
reset(); S = Set(); r = random.Random(2020); pi = math.pi
def J(a): return r.uniform(-a, a)
_box = B.tiled(S, .9); TB = S.box; S.box = _box; mark = B.marker(S); MARKS = B.MARKS
import berlin2020 as K; K.use(S)

ASPH = mat('asph', '#4c4e55', 'concrete', var=.12, grime=.2); ASPHD = mat('asphd', '#3e4046', 'concrete', var=.1, grime=.1); ASPHL = mat('asphl', '#5c5e64', 'concrete', var=.1, grime=.1)
TRACK = mat('track', '#44464c', 'flat', grime=0); SEAL = mat('seal', '#26272b', 'flat', grime=0); MARKW = mat('markw', '#d6d4ca', 'concrete', var=.08, grime=0)
KERB = mat('kerb', '#a8a6a0', 'concrete', var=.1, grime=.45); SLAB = mat('slab', '#96948e', 'concrete', var=.1, grime=.35); SLABD = mat('slabd', '#8a8882', 'concrete', var=.1, grime=.35)
COB = mat('cob', '#746d67', 'concrete', var=.22, grime=.3); COBJ = mat('cobj', '#645e58', 'flat', grime=.2); SAND = mat('sand', '#9a8e78', 'concrete', var=.14, grime=.25)
SANDST = mat('sandst', '#ad9072', 'concrete', var=.1, grime=.55); SANDSTD = mat('sandstd', '#8e745a', 'concrete', var=.12, grime=.55); QUAY = mat('quay', '#85806f', 'concrete', var=.12, grime=.55)
QUAYJ = mat('quayj', '#5e5a4e', 'flat', grime=0); VAULT = mat('clvault', '#6e685c', 'concrete', var=.1, grime=.5)
WATER = mat('water', '#2f4847', 'concrete', var=.08, grime=0); WATERL = mat('waterl', '#35504f', 'flat', grime=0); WATERD = mat('waterd', '#283f3e', 'flat', grime=0)
GRASS = mat('clgrass', '#5e6a44', 'cloth', var=.16, grime=.2); LEAVES = mat('leaves', '#6e5034', var=.2, grime=.1); GROUND = mat('ground', '#5a5648', 'concrete', var=.1)
SIGNBL = mat('signbl', '#1f4aa8', 'flat', grime=.1); SIGNWH = mat('signwh', '#e4e2da', 'flat', grime=.1)
STK = [mat('stk%d' % i, c, 'flat', grime=.2) for i, c in enumerate(('#e8c030', '#e05a8a', '#3ab0d0', '#f2f0e8', '#7ac040'))]
HULL = mat('hull', '#24344f', wear='#6a7a98', wearamt=.3, var=.05, grime=.3); CABIN = mat('cabin', '#cfc6ae', var=.05, grime=.35); BOATR = mat('boatr', '#a8322a', var=.05)
BX = 28.0                                         # bridge half length (quay walls at x +-28)
WZ = -3.6                                         # water level
PIERS = (-9.3, 9.3)
SPANS = [(-BX, PIERS[0]), (PIERS[0], PIERS[1]), (PIERS[1], BX)]

# =============================================================== BRIDGE DECK: road, pavements, parapets, lamps (atlas a)
S.group('bridge')
S.box((2 * BX, 10.0, .5), (0, 0, -.25), ASPH, bev=0)
for sy in (-1, 1):
    for yc in (1.75,):
        for dy in (-.75, .75): S.box((2 * BX, .5, .002), (0, sy * (yc + dy), .001), TRACK, bev=0, seg=1)
    S.box((2 * BX, .2, .004), (0, sy * 3.5, .002), MARKW, bev=0, seg=1)
    for q in range(8):                                                   # sealed cracks, tar patches
        w_, d_ = r.uniform(1, 3), r.uniform(.6, 1.6); xx = r.uniform(-BX + 2, BX - 2); yy = sy * r.uniform(.6, 4.2)
        if q % 2: S.box((w_, d_, .003), (xx, yy, .0025), (ASPHD, ASPHL)[q % 4 // 2], bev=0, seg=1)
        else:
            pts = [(xx + k * r.uniform(.6, 1.1), yy + J(.25)) for k in range(6)]
            for (xa, ya), (xb, yb) in zip(pts, pts[1:]): S.box((math.hypot(xb - xa, yb - ya) + .03, .025, .003), ((xa + xb) / 2, (ya + yb) / 2, .003), SEAL, bev=0, seg=1, rot=(0, 0, math.atan2(yb - ya, xb - xa)))
    for x in (-21, -7, 7, 21):                                            # drain grates by the kerb
        S.box((.5, .3, .006), (x + 3, sy * 4.82, .003), SEAL, bev=0)
        for k in range(6): S.box((.44, .02, .01), (x + 3, sy * 4.82 - .12 + k * .048, .006), K.STEEL, bev=0, seg=1)
    for x in (-15, 15):                                                   # bike symbols in the bike lanes (flat paint)
        with S.at(x, sy * 4.25, .004, rz=0 if sy < 0 else pi):
            for xx in (-.38, .38): S.pipe([(xx + .22 * math.cos(a), .22 * math.sin(a), 0) for a in [k * math.tau / 14 for k in range(14)]], .022, MARKW, fil=0, seg=4, closed=True, arc=1)
            S.pipe([(-.38, 0, 0), (-.05, 0, 0), (.15, .28, 0), (-.18, .28, 0), (-.05, 0, 0)], .02, MARKW, fil=0, seg=4, arc=1); S.pipe([(.15, .28, 0), (.38, 0, 0)], .02, MARKW, fil=0, seg=4)
            S.pipe([(.12, .38, 0), (.24, .38, 0)], .02, MARKW, fil=0, seg=4); S.pipe([(-.24, .36, 0), (-.1, .36, 0)], .02, MARKW, fil=0, seg=4)
for q in range(int(2 * BX / 9) + 1):                                     # dashed centre line
    x = -BX + 1.5 + q * 9
    if x + 1.5 < BX: S.box((3.0, .12, .004), (x, 0, .002), MARKW, bev=0, seg=1)
for x, y in ((-12.5, -1.9), (10.5, 1.6)):                                 # manhole covers
    S.cyl(.34, .01, (x, y, .003), K.IRON, seg=20, bev=.003)
    for k in range(5): S.box((.5 - abs(k - 2) * .1, .025, .004), (x, y - .2 + k * .1, .01), K.BLK, bev=0, seg=1)
for sy in (-1, 1):
    if True:
        # pavement body, kerb, cobbles, slabs, parapet plinth
        S.box((2 * BX, 3.95, .3), (0, sy * 6.975, -.05), SLABD, bev=0)
        for q in range(int(2 * BX)):
            S.box((1.0 - .012, .3, .34), (-BX + .5 + q, sy * 5.15, -.03), KERB, bev=.02)
        for y0, y1 in ((5.3, 6.0), (7.8, 8.45)):
            yc, wy = sy * (y0 + y1) / 2, y1 - y0
            S.box((2 * BX, wy, .02), (0, yc, .13), COB, bev=0)
            for k in range(1, int(wy / .09)): S.box((2 * BX, .014, .006), (0, sy * (y0 + k * .09), .142), COBJ, bev=0, seg=1)
            for k in range(int(2 * BX / .09)): S.box((.014, wy, .006), (-BX + k * .09 + (.045 if k % 2 else 0) * 0, yc, .142), COBJ, bev=0, seg=1)
        TB((2 * BX, 1.8, .05), (0, sy * 6.9, .125), SLAB, tile=.9)
        S.box((2 * BX, .5, .33), (0, sy * 8.7, .285), SANDST, bev=.02)
        S.box((2 * BX + .4, .12, 1.5), (0, sy * 9.0, -.35), SANDST, bev=.02)                       # deck fascia (outer face)
        S.box((2 * BX + .4, .3, .14), (0, sy * 9.02, .38), SANDSTD, bev=.03)                        # fascia cornice
        # stone posts every 7 m, cast-iron railing panels between them
        for q in range(9):
            x = -BX + q * 7
            with S.at(x, sy * 8.75, .45):
                S.box((.52, .52, .12), (0, 0, .06), SANDSTD, bev=.02); S.box((.44, .44, .72), (0, 0, .48), SANDST, bev=.02)
                S.box((.54, .54, .1), (0, 0, .88), SANDSTD, bev=.02); S.box((.36, .36, .1), (0, 0, .98), SANDST, bev=.03, taper=.6)
        for q in range(8):
            x0 = -BX + q * 7 + .25; x1 = x0 + 6.5
            with S.at(0, sy * 8.75, .45):
                S.box((x1 - x0, .05, .07), ((x0 + x1) / 2, 0, .7), K.IRONG, bev=.01); S.box((x1 - x0, .04, .05), ((x0 + x1) / 2, 0, .06), K.IRONG, bev=.01)
                S.box((x1 - x0, .035, .035), ((x0 + x1) / 2, 0, .22), K.IRONG, bev=.008)
                nb = int((x1 - x0) / .13)
                for k in range(nb + 1):
                    xb = x0 + k * (x1 - x0) / nb; S.box((.022, .022, .66), (xb, 0, .37), K.IRONG, bev=0, seg=1)
                    if k < nb: S.sph(.045, (xb + (x1 - x0) / nb / 2, 0, .14), K.IRONG, sc=(1, .3, 1), seg=6)
                    S.box((.03, .03, .05), (xb, 0, .76), K.IRONG, bev=.008, taper=.2)
    # lamps (one with an orange bin and stickers), leaves and litter at the kerb
    for x in (-21, -7, 7, 21):
        with S.at(x, sy * 8.0, .12): K.lamp_old(5.0)
        for k in range(3): S.box((.06, .004, .08), (x + J(.05), sy * 8.0 - sy * .102, .12 + 1.3 + k * .1 + J(.02)), STK[(k + x) % 5], bev=0, seg=1, rot=(0, J(.3), 0)) if sy < 0 else None
    for k in range(18):
        S.box((r.uniform(.03, .07), r.uniform(.03, .06), .004), (r.uniform(-BX, BX), sy * (5.02 - abs(J(.35))), .003), LEAVES, bev=0, seg=1, rot=(0, 0, J(3)))
with S.at(-7 + .0, -8.0 + .0, .12, rz=pi / 2): K.bin_(.85)
mark('lamp_bin', (-7, -8.0, .12), note='old lamp on the +z pavement with an orange bin; lamps at x -21, -7, 7, 21 on both sides (z +-8.0), lantern y ~5.6')
for x, sy in ((-26.5, -1), (26.5, 1)):                                    # blue bike-lane signs at the bridge ends
    with S.at(x, sy * 5.45, .12):
        S.cyl(.03, 2.6, (0, 0, 1.3), K.STEEL, seg=8, bev=0); S.cyl(.3, .02, (0, 0, 2.35), SIGNBL, 'x', 24, bev=.004)
        S.pipe([(.012, -.1 + .07 * math.cos(a), 2.3 + .07 * math.sin(a)) for a in [k * math.tau / 10 for k in range(10)]], .01, SIGNWH, fil=0, seg=4, closed=True, arc=1)
        S.pipe([(.012, .1 + .07 * math.cos(a), 2.3 + .07 * math.sin(a)) for a in [k * math.tau / 10 for k in range(10)]], .01, SIGNWH, fil=0, seg=4, closed=True, arc=1)
        S.pipe([(.012, -.1, 2.3), (.012, 0, 2.3), (.012, .05, 2.4), (.012, -.06, 2.4), (.012, 0, 2.3)], .01, SIGNWH, fil=0, seg=4, arc=1)
        S.cyl(.3, .02, (-.012, 0, 2.35), K.STEEL, 'x', 24, bev=.004)
with S.at(24.2, -7.55, .12):                                              # bike racks + locked bikes at the +x end, camera side
    for k, c in enumerate(('#2a5a8a', '#7a2a2a', '#3a6a4a')):
        with S.at(-k * 1.0, 0, 0, rz=pi / 2): K.rack()
        with S.at(-k * 1.0 + .12, 0, 0, rz=pi / 2 + J(.06)): K.bike(c, k)
with S.at(-24.8, 8.0, .12, rz=.1): K.bike('#c8a040', 7)                    # one leaning by the far railing
mark('bikes', (23.2, -7.55, .12), note='bike racks with three locked city bikes, camera-side pavement at the +x end of the bridge')

# =============================================================== BRIDGE STRUCTURE, RIVER, QUAYS, BANKS (atlas b)
S.group('near')
def arch_pts(x0, x1, zs, zc, n=16):
    return [(x0 + (x1 - x0) * k / n, zs + (zc - zs) * math.sin(pi * k / n) ** .8) for k in range(n + 1)]
for x0, x1 in SPANS:
    a0, a1 = x0 + (1.1 if x0 != -BX else 0), x1 - (1.1 if x1 != BX else 0)
    pts = arch_pts(a0, a1, WZ + .6, -1.3)
    for sy in (-1, 1):
        spand = [(a0, -.35)] + pts + [(a1, -.35)]
        S.prism(spand, -9.05 if sy < 0 else 8.78, -8.78 if sy < 0 else 9.05, SANDST)
        S.pipe([(x, sy * 9.08, z - .12) for x, z in pts], .16, SANDSTD, fil=.0, seg=4, arc=1)             # arch ring stones
    S.grid(lambda u, v, pts=pts: (pts[0][0] + (pts[-1][0] - pts[0][0]) * u, -9.0 + 18 * v, pts[0][1] + (-1.3 - pts[0][1]) * math.sin(pi * u) ** .8 - .12), 16, 6, VAULT)
for xp in PIERS:                                                          # piers with pointed cutwaters
    S.box((2.2, 18.6, 1.0), (xp, 0, WZ + .3), SANDSTD, bev=.03)
    for sy in (-1, 1): S.box((1.56, 1.56, 2.2), (xp, sy * 9.3, WZ + 1.1), SANDSTD, bev=.03, rot=(0, 0, pi / 4)); S.box((1.2, 1.2, .3), (xp, sy * 9.3, WZ + 2.35), SANDST, bev=.03, rot=(0, 0, pi / 4), taper=.5)
S.box((2 * BX + 4, 120, .3), (0, 0, WZ - .15), WATER, bev=0)
for k in range(0):                                                        # (streaks on the water read as black ribbons at grazing angles: none; animate water on the page)
    x = r.uniform(-BX + 1, BX - 1); y = r.uniform(-58, 58)
    if abs(y) < 9.5: continue
    S.box((r.uniform(.3, 1.2), r.uniform(8, 25), .004 + k * 1e-5), (x, y, WZ + .003 + k * 1e-5), WATERD if k % 4 else WATERL, bev=0, seg=1, rot=(0, 0, J(.15)))
def quay(sx, y0, y1, grp, detail=True):
    S.group(grp); yc, L = (y0 + y1) / 2, y1 - y0
    S.box((1.2, L, 4.2), (sx * (BX + .6), yc, WZ + 2.0 - .3), QUAY, bev=0)
    S.box((1.5, L, .3), (sx * (BX + .65), yc, -.05), SANDSTD, bev=.02)
    if detail:
        for k in range(1, 7): S.box((.02, L, .025), (sx * (BX - .005), yc, WZ + k * .55), QUAYJ, bev=0, seg=1)
        for q in range(int(L / 1.2)):
            S.box((.02, .025, .55), (sx * (BX - .006), y0 + q * 1.2 + (q % 2) * .6, WZ + .3 + (q % 6) * .55), QUAYJ, bev=0, seg=1)
        for q in range(int(L / 7)):
            yy = y0 + 3 + q * 7; S.box((.08, .8, 2.6), (sx * (BX - .04), yy, WZ + 1.3), mat('stain', '#5a584a', 'flat', grime=0), bev=0, seg=1) if q % 2 else None
            S.cyl(.03, 1.1, (sx * (BX + .3), yy, .65), K.IRON, seg=8, bev=0)
        S.cyl(.03, L, (sx * (BX + .3), yc, 1.15), K.IRON, 'y', 8, bev=0); S.cyl(.02, L, (sx * (BX + .3), yc, .6), K.IRON, 'y', 8, bev=0)
    else:
        S.cyl(.03, L, (sx * (BX + .3), yc, 1.15), K.IRON, 'y', 6, bev=0)
def bank(sx, sy, y0, y1, grp, detail=True):
    """promenade (x 28.5..35), embankment street (35..42), pavement (42..45) on one bank quarter, y from y0 to y1 (|y| growing)"""
    S.group(grp); lo, hi = min(y0, y1), max(y0, y1); yc, L = (lo + hi) / 2, hi - lo
    S.box((6.5, L, .3), (sx * 31.75, yc, -.03), SAND, bev=0)
    if detail: TB((1.6, L, .05), (sx * 33.6, yc, .125), SLAB, tile=.9)
    S.box((.3, L, .3), (sx * 35.15, yc, -.03), KERB, bev=.02)
    S.box((7, L, .3), (sx * 38.5, yc, -.15), ASPH, bev=0)
    plo, phi = (max(lo, 10.5), hi) if lo > 0 else (lo, min(hi, -10.5))
    if phi > plo: S.box((3.2, phi - plo, .3), (sx * 43.6, (plo + phi) / 2, -.03), SLABD, bev=0)
    S.box((.3, L, .3), (sx * 41.85, yc, -.03), KERB, bev=.02)
    if detail:
        for q in range(int(L / 9)): S.box((.12, 3.0, .004), (sx * 38.5, lo + 3 + q * 9, .002), MARKW, bev=0, seg=1)
S.group('near')
for sx in (-1, 1):
    for sy in (-1, 1):
        quay(sx, sy * 9.05 if sy > 0 else -60, 60 if sy > 0 else -9.05, 'near')
        bank(sx, sy, sy * 5.0, sy * 70, 'near')
        quay(sx, 60 if sy > 0 else -245, 245 if sy > 0 else -60, 'far', False)
        bank(sx, sy, sy * 70, sy * 245, 'far', False)
    S.group('near')
    # the road over the banks, out to x +-142: asphalt, kerbs, pavements with trees
    S.box((142 - BX, 10.0, .3), (sx * (BX + 142) / 2, 0, -.15), ASPH, bev=0)
    for q in range(int((142 - 30) / 9)):
        x = sx * (30 + 1.5 + q * 9)
        if not 34.5 < abs(x) < 42.5: S.box((3.0, .12, .004), (x, 0, .002), MARKW, bev=0, seg=1)
    for sy in (-1, 1):
        S.box((142 - 42, .2, .004), (sx * 92, sy * 3.5, .002), MARKW, bev=0, seg=1)
        S.box((142 - 42, .3, .3), (sx * 92, sy * 5.15, -.03), KERB, bev=.02); S.box((7 - .1, .3, .3), (sx * 31.5, sy * 5.15, -.03), KERB, bev=.02)
        S.box((142 - 42, 5.2, .3), (sx * 92, sy * 7.9, -.03), SLABD, bev=0)
        TB((60, 1.8, .05), (sx * 72, sy * 8.0, .125), SLAB, tile=.9)
        for q in range(int((140 - 48) / 10) + 1):
            x = sx * (48 + q * 10)
            S.group('trees' if abs(x) < 95 else 'far')
            S.box((1.2, 1.2, .02), (x, sy * 6.2, .125), K.IRON, bev=0); S.box((1.0, 1.0, .02), (x, sy * 6.2, .13), K.SOIL, bev=0)
            with S.at(x + J(.2), sy * 6.2, .12): K.tree(r.uniform(9, 12), int(abs(x)) * 3 + sy, 3 if abs(x) < 95 else 2)
            S.group('near')
        for x in (52, 86):
            with S.at(sx * x, sy * 5.6, .12, rz=pi / 2 if sy < 0 else -pi / 2): K.bin_(.85) if (x + sy) % 3 else K.bollard()
        with S.at(sx * 46.5, sy * 5.55, .12, rz=(-pi / 2 if sy > 0 else pi / 2)): K.lamp_new(7.5, 1.8)
        for k in range(3):
            with S.at(sx * (BX + .7), sy * (5.7 + k * 1.2), .12): K.bollard('#5a2a24')
    # promenade trees and benches
    for sy in (-1, 1):
        for q in range(14):
            y = sy * (14 + q * 8.5)
            S.group('trees' if abs(y) < 60 else 'far')
            with S.at(sx * 31.2 + J(.3), y, .12): K.tree(r.uniform(10, 14), q * 7 + (sx + 2) * 31 + sy, 3 if abs(y) < 60 else 2, 1.1)
        for q in range(12):
            y = sy * (100 + q * 11)
            S.group('far')
            with S.at(sx * 31.2, y, .12): K.tree(r.uniform(10, 14), q * 11 + (sx + 2) * 17 + sy, 2, 1.1)
        S.group('near')
        for y in (22, 40):
            with S.at(sx * 29.6, sy * y, .12, rz=(-pi / 2 if sx > 0 else pi / 2)): K.bench()
# parked cars (far only), a moored boat
S.group('near')
for x, y, c, rz in ((38.9 + 0, 30, '#6a7480', pi / 2), (38.9, 36.5, '#8a3a32', pi / 2), (-38.9, -44, '#3e5a72', -pi / 2)):
    with S.at(x + (1.3 if x > 0 else -1.3), y, 0, rz=rz): K.car(c, int(y))
with S.at(BX - 3.6, 58, WZ):                                              # moored river boat (generic, no name)
    S.box((5.6, 26, 1.6), (0, 0, .5), HULL, bev=.25, seg=3, taper=.9); S.box((5.0, 24, .1), (0, 0, 1.35), mat('deck', '#8a6a4a', 'wood'), bev=.02)
    S.box((5.7, 26.2, .18), (0, 0, 1.1), BOATR, bev=.05)
    S.box((4.2, 16, 2.2), (0, -1.5, 2.5), CABIN, bev=.15, seg=2)
    for k in range(9):
        for sx in (-1, 1): S.box((.04, 1.2, .9), (sx * 2.11, -8.5 + k * 1.75, 2.8), mat('boatg', '#2a3a4a', 'flat', grime=0), bev=0, seg=1)
    S.box((4.4, 16.2, .12), (0, -1.5, 3.65), HULL, bev=.04); S.box((2.4, 3, 1.2), (0, 9, 2.1), CABIN, bev=.1)
    for k in range(5): S.cyl(.3, .14, (-2.85, -8 + k * 4, 1.1), mat('fender', '#d8d0c0', var=.05), 'y', 10, bev=.04)
    S.cyl(.03, 2.5, (0, 11, 3.0), K.STEEL, seg=6, bev=0); S.box((.02, .8, .5), (0, 11.4, 4.0), mat('clflag', '#d83a2a', 'cloth'), bev=0)
mark('boat', (BX - 3.6, 58, WZ), note='moored tour boat on the river, against the +x quay, downriver of the bridge (toward -z)')

# =============================================================== BUILDINGS (near: atlas c; far: atlas f)
def row_road(sx, sy, grp):
    """road-facing blocks from the embankment corner x 45 out to x 142, facades at |blender y| 10.5"""
    S.group(grp); x = 45.0; i = 0
    while x < 141:
        w = min(r.choice((16, 18, 20, 22)), 142 - x); ci = r.randrange(12); fl = r.choice((4, 5, 5)); style = 'neu' if (i == 3 and sx > 0) else 'alt'
        xc = sx * (x + w / 2)
        rz = 0 if sy > 0 else pi
        endw = None
        if i == 0: endw = ('L' if sx > 0 else 'R') if sy > 0 else ('R' if sx > 0 else 'L')
        with S.at(xc, sy * 10.5, 0, rz=rz):
            K.building(w, fl + (1 if style == 'neu' else 0), ci, d=14, seed=int(x * 7 + sy * 3 + sx), detail=2 if x < 100 else 1, shops=[0, 2] if i % 2 == 0 else [1, 3],
                       balc=[1, 3, 5] if (i + sy) % 3 == 0 else None, end=endw, style=style, roof='flat' if style == 'neu' else 'mansard')
        x += w; i += 1
def row_river(sx, sy, y0, y1, grp, detail):
    """river-facing blocks along the embankment, facades at |blender x| 45, from |y| y0 to y1"""
    S.group(grp); y = y0; i = 0
    while y < y1:
        w = r.choice((15, 17, 19, 21, 24)); ci = r.randrange(12); fl = r.choice((4, 5, 5, 5)); style = 'neu' if r.random() < .15 else 'alt'
        yc = sy * (y + w / 2)
        rz = -pi / 2 if sx > 0 else pi / 2
        with S.at(sx * 45, yc, 0, rz=rz):
            K.building(w, fl + (1 if style == 'neu' else 0), ci, d=14, seed=int(y * 5 + sx * 11 + sy), detail=detail, shops=[0] if i % 3 == 0 else ([1, 2] if i % 3 == 1 else None),
                       balc=[0, 2, 4, 6] if (i + sx) % 2 == 0 else None, style=style, roof='flat' if style == 'neu' else 'mansard')
        y += w; i += 1
for sx in (-1, 1):
    for sy in (-1, 1):
        row_road(sx, sy, 'bld')
        row_river(sx, sy, 24.5, 95, 'bld', 2)
        row_river(sx, sy, 96, 250, 'far', 1)
    # corner filler: the road block's end wall covers y 10.5..24.5 at x 45
S.group('far')
for sx in (-1, 1):                                                        # closing facades at the road ends
    with S.at(sx * 142.2, 0, 0, rz=-pi / 2 if sx > 0 else pi / 2): K.building(48, 5, 4 + sx, d=14, seed=150 + sx, detail=1, shops=[1, 3, 5, 7, 9, 11, 13])
for sy in (-1, 1):                                                        # far bridges and the blocks closing the river view
    with S.at(0, sy * 250, 0):
        S.box((2 * BX + 2, 14, 1.2), (0, 0, -.6), SANDSTD, bev=0)
        for x0, x1 in SPANS:
            pts = arch_pts(x0 + (1 if x0 != -BX else 0), x1 - (1 if x1 != BX else 0), WZ + .5, -1.3, 10)
            S.prism([(pts[0][0], -1.15)] + pts + [(pts[-1][0], -1.15)], -7.0 if sy > 0 else 6.6, -6.6 if sy > 0 else 7.0, SANDST)
        for sx in (-1, 1): S.box((2 * BX + 2, .4, 1.1), (0, sx * 7, .55), SANDST, bev=.02)
        for xp in PIERS: S.box((2.2, 14, 3.5), (xp, 0, WZ + 1.6), SANDSTD, bev=0)
        for k in range(8): S.cyl(.06, 5, (-BX + 4 + k * 7.3, -sy * 7, 2.5), K.IRONG, seg=6, bev=0)
    for k in range(8):
        x = -98 + k * 24 + r.uniform(-2, 2)
        with S.at(x, sy * 266, 0, rz=0 if sy > 0 else pi): K.building(23, r.choice((4, 5, 6)), r.randrange(12), d=14, seed=900 + k * 3 + sy, detail=1, shops=[1, 4] if k % 2 else None, balc=[0, 2, 4] if k % 3 == 0 else None)
    S.box((220, 30, .3), (0, sy * 258, -.03), SLABD, bev=0)
    for k in range(4):                                                    # 1970s slab towers behind
        x = -160 + k * 105 + r.uniform(-10, 10)
        with S.at(x, sy * r.uniform(330, 420), 0, rz=0 if sy > 0 else pi): K.building(36, r.choice((10, 13, 16)), r.randrange(12), d=14, fh=2.8, seed=1000 + k, detail=0, style='neu', roof='flat', bay=2.0)
with S.at(-260, 1500, 0):                                                 # TV tower silhouette, far off (generic)
    S.cyl(5, 250, (0, 0, 125), mat('tvc', '#b8b6b0', 'concrete', var=.05), seg=20, r2=3.6, bev=0); S.sph(16, (0, 0, 212), mat('tvs', '#8a9098', var=.05), seg=24)
    S.cyl(2.2, 50, (0, 0, 250), mat('tvc', '#b8b6b0', 'concrete', var=.05), seg=12, r2=1.2, bev=0); S.cyl(.9, 75, (0, 0, 310), mat('tva', '#c83a2a', var=.05), seg=8, r2=.5, bev=0)
S.box((900, 500, .2), (0, 650, -.35), GROUND, bev=0); S.box((900, 500, .2), (0, -650, -.35), GROUND, bev=0)
S.box((400, 800, .2), (244, 0, -.35), GROUND, bev=0); S.box((400, 800, .2), (-244, 0, -.35), GROUND, bev=0)     # land beyond the quays (x > 44)
for sy in (-1, 1): S.box((60, 400, .3), (0, sy * 260, WZ - .16), WATER, bev=0)
for sy in (-1, 1): S.box((2 * BX, 14, .01), (0, sy * 244, WZ + .01), WATERD, bev=0)    # shade band under the far bridge

# =============================================================== LIGHT: low hazy winter sun from -x, a little from behind (+z three)
world('#aebccf', 1.0)
SUN = (-.8, .35, .3)
B.sun(SUN, 3.6, '#ffe4c4', 1.2)

VIEWS = {'side': ((0, -7.3, 1.15), (0, 2, 1.0), 7.5), 'wide': ((-16, -8.2, 2.4), (8, 3, 1.5), 24), 'low': ((-9, -2.6, .4), (6, -2.0, .7), 5.5),
         'front': ((7, -1.0, 1.35), (-6, -2.2, 1.0), 6), 'river': ((1, 8.0, 1.65), (0, 120, 4), 48), 'riverb': ((-1, -8.0, 1.65), (0, -120, 4), 48),
         'bank': ((31, -34.5, 2.2), (0, 0, 2.5), 30), 'street': ((20, -3, 1.5), (120, 0, 5), 34), 'streetb': ((-20, 3, 1.5), (-120, 0, 5), 34)}
ATLAS = {'a': ['bridge'], 'b': ['near'], 't': ['trees'], 'c': ['bld'], 'f': ['far']}
KS = {'a': 1.0, 'b': 1.0, 't': .5, 'c': 1.5, 'f': 1.0}
EYES = [(x, y, z) for x in (-45, -28, -12, 0, 12, 28, 45) for y in (-7.5, -2, 6.8) for z in (.4, 1.5)] + \
       [(x, y, z) for x in (-20, 0, 20) for y in (-8.2, 8.2) for z in (1.7, 3.5)] + \
       [(31, -34.5, 2.2), (-31, 34.5, 2.2), (31, 34.5, 2.2), (-31, -34.5, 2.2), (1, 8.0, 1.65), (-1, -8.0, 1.65), (-16, -8.2, 2.4), (20, -3, 1.5), (-20, 3, 1.5), (0, 0, 6), (60, 0, 1.6), (-60, 0, 1.6)]
mark('walk_start', (-45, -2.0, 0), note='walk line (artist + wagon, +z car lane, travelling +x), clear and flat from here...')
mark('walk_end', (45, -2.0, 0), note='...to here (bridge deck x -28..28, land beyond; crossing the embankment streets at |x| 35..42)')
mark('kerb_near', (0, -5.0, .12), note='camera-side kerb line z 5.0, pavement top y 0.12 (granite slabs z 6.0..7.8, cobbles either side)')
mark('railing_near', (0, -8.75, 1.2), note='camera-side parapet railing top (stone posts every 7 m at x -28 + 7k)')
for m_ in MARKS: print(m_)
B.install(KS, None, NOCULL=('far',))
bset.main(S, VIEWS, 'berlin_bridge2020', ATLAS, EYES)
