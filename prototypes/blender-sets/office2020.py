"""office2020 (episode dark/033): outside a modern glass office block on a Berlin street corner, winter 2020, the same grey-bright low sun
as berlin_bridge2020. A seven-storey curtain wall (aluminium mullions every 1.5 m, dark spandrel bands at each floor) wraps the corner; the
glass itself is NOT baked (no transparency in a bake): every floor is open to view, lit from inside (ceiling light panels, desks in rows
with monitors and chairs, round columns, plants, coloured meeting-room walls at the back). A double-height lobby with a revolving door
(its wings turn: atlas_door), reception desk, lounge, a colourful art wall. Above the entrance an invented sign: three dots (teal, coral,
violet) on a dark panel, no letters; the same mark on a low stele by the door. Granite pavement with a cobble strip, bike hoops and bikes,
a bench, planters, two bare trees in grates, bollards, a modern street light, an orange bin; Berlin Altbau blocks either side and across.
No real brand, logo or company name anywhere.

  /tmp/bpyv/bin/python office2020.py -- preview /tmp/of.png across,walk,door,low,corner,lobby 35 10
  /tmp/bpyv/bin/python office2020.py -- bake /tmp/bk_of 2048 1024 22 ; python3 pack.py /tmp/bk_of sets/office2020

All original geometry, no pack models: no credits owed. Prop: sets/wagon2020.
Axes (three.js, as loadBakedSet returns them): x along the street, y up (road y 0, pavements y 0.12), z across: the camera side (opposite
pavement) is +z; the office facade (glass plane) is at z -8.0, facing +z; the corner and the side street are at +x (side facade x 20.0, facing +x).
Marks are printed by preview/bake and copied in NOTES.md.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bake2015 as B, bset
reset(); S = Set(); r = random.Random(33); pi = math.pi
def J(a): return r.uniform(-a, a)
_box = B.tiled(S, .9); TB = S.box; S.box = _box; mark = B.marker(S); MARKS = B.MARKS
import berlin2020 as K; K.use(S)

ASPH = mat('asph', '#4c4e55', 'concrete', var=.12, grime=.2); ASPHD = mat('asphd', '#3e4046', 'concrete', var=.1, grime=.1); MARKW = mat('markw', '#d6d4ca', 'concrete', var=.08, grime=0)
SEAL = mat('seal', '#26272b', 'flat', grime=0); KERB = mat('kerb', '#a8a6a0', 'concrete', var=.1, grime=.45); SLAB = mat('slab', '#96948e', 'concrete', var=.1, grime=.35)
SLABD = mat('slabd', '#8a8882', 'concrete', var=.1, grime=.35); COB = mat('cob', '#77706a', 'concrete', var=.22, grime=.3); COBJ = mat('cobj', '#6a645d', 'flat', grime=.2)
ALU = mat('alu', '#9aa3ab', wear='#d8dee2', wearamt=.25, var=.04, grime=.2); ALUD = mat('alud', '#5c646c', var=.05, grime=.2); SPAN = mat('span', '#2e3a46', var=.05, grime=.15)
SLABC = mat('slabc', '#9c9a94', 'concrete', var=.08, grime=.3); CARPET = mat('clcarpet', '#4a5866', 'cloth', var=.1, grime=.2); CARPET2 = mat('clcarpet2', '#5a4e62', 'cloth', var=.1, grime=.2)
CEIL = mat('ceil', '#979b9a', var=.04, grime=.25); COLW = mat('colw', '#c8c4bc', var=.05, grime=.2); DESK = mat('desk', '#d8d2c4', var=.04, grime=.2); DESKW = mat('deskw', '#b08458', 'wood', col2='#8a6038')
CHAIR = mat('chair', '#24262c', var=.06); CHAIRC = [mat('clchair%d' % i, c, 'cloth', var=.08) for i, c in enumerate(('#2a6a8a', '#c84a3a', '#3a3a44', '#d8a030'))]
MON = mat('mon', '#1a1b20', var=.05); MONS = [mat('mons%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#2a4a6a', '#3a6a8a', '#e8e4d8', '#4a7a5a', '#1e2a3a'))]
WALLC = [mat('wallc%d' % i, c, var=.05, grime=.2) for i, c in enumerate(('#1f8a84', '#e0693e', '#6a4fa8', '#e4b43a', '#2e5a8a', '#c8c2b6'))]
LIGHTP = mat('bulbc', '#eaf4ff', glow=5); POT = mat('pot', '#3a3a3e', var=.06); LEAF = mat('leaf', '#3e7a3a', var=.2, grime=.1); LEAF2 = mat('leaf2', '#5a9a44', var=.2, grime=.1)
WING = mat('wingg', '#7e96a6', 'flat', grime=0); MARBLE = mat('marble', '#b8b2a8', 'concrete', var=.06, grime=.2); SOFA = mat('clsofa', '#c8553a', 'cloth', var=.08)
DOT = [mat('dot%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#19a39a', '#f0674f', '#7650c0'))]; SIGNP = mat('signp', '#1c2128', var=.04, grime=.1)
WB = mat('whiteb', '#d4d6d2', 'flat', grime=.1)
FX0, FX1, FY = -16.0, 20.0, 8.0          # office facade x range, facade plane (blender y)
DEP = 22.0                                # office depth (y 8..30)
GF, FH, NF = 5.0, 3.6, 6                  # lobby height, upper floor height, upper floors
HT = GF + NF * FH

# =============================================================== STREET (atlas a): road, pavements, furniture
S.group('street')
S.box((110, 7.0, .4), (0, -.5, -.2), ASPH, bev=0)                         # main road y -4..3
S.box((5, 40, .4), (24.5, 23, -.2), ASPH, bev=0)                          # one-way side street x 22..27, y 3..43
for q in range(12):
    x = -50 + q * 9
    if not 21 < x < 28: S.box((3.0, .12, .004), (x, -.5, .002), MARKW, bev=0, seg=1)
for k in range(7): S.box((.4, 3.0, .004), (22.4 + k * .72, 5.5, .003), MARKW, bev=0, seg=1)   # zebra across the side street mouth
for q in range(6):
    w_, d_ = r.uniform(1, 3), r.uniform(.6, 1.6); S.box((w_, d_, .003), (r.uniform(-40, 40), r.uniform(-3.5, 2.5), .0025), ASPHD, bev=0, seg=1)
S.cyl(.34, .01, (-6, -2.2, .003), K.IRON, seg=20, bev=.003); S.cyl(.34, .01, (12, 1.3, .003), K.IRON, seg=20, bev=.003)
def pavement(x0, x1, y0, y1, kerb_y, cob_side):
    """pavement rectangle x0..x1, y0..y1 (top 0.14), granite kerb along kerb_y, cobble strip on the kerb side"""
    S.box((x1 - x0, y1 - y0, .3), ((x0 + x1) / 2, (y0 + y1) / 2, -.05), SLABD, bev=0)
    for q in range(int(x1 - x0)): S.box((1.0 - .012, .3, .34), (x0 + .5 + q, kerb_y, -.03), KERB, bev=.02)
    c0 = kerb_y + .15 * cob_side; c1 = c0 + .8 * cob_side; yc = (c0 + c1) / 2
    S.box((x1 - x0, .8, .02), ((x0 + x1) / 2, yc, .13), COB, bev=0)
    for k in range(1, 9): S.box((x1 - x0, .014, .006), ((x0 + x1) / 2, c0 + cob_side * k * .09, .142), COBJ, bev=0, seg=1)
    for k in range(int((x1 - x0) / .09)): S.box((.014, .8, .006), (x0 + k * .09, yc, .142), COBJ, bev=0, seg=1)
    s0 = c1 + .02 * cob_side; s1 = (y1 if cob_side > 0 else y0) - .05 * cob_side
    TB((x1 - x0, abs(s1 - s0), .05), ((x0 + x1) / 2, (s0 + s1) / 2, .125), SLAB, tile=.9)
pavement(-55, 22, 3.0, FY, 3.15, 1)                                       # office side
pavement(27, 55, 3.0, FY, 3.15, 1)
for x0, x1, kx in ((20, 22, 21.85), (27, 29, 27.15)):                      # side-street pavements
    S.box((x1 - x0, 35, .3), ((x0 + x1) / 2, FY + 17.5, -.05), SLABD, bev=0); S.box((.3, 35, .34), (kx, FY + 17.5, -.03), KERB, bev=.02)
    TB((x1 - x0 - .4, 35, .05), ((x0 + x1) / 2 + (-.15 if kx > x0 + 1 else .15), FY + 17.5, .125), SLAB, tile=.9)
pavement(-55, 55, -8.5, -4.0, -4.15, -1)                                  # opposite side
# furniture on the office pavement
for x in (-12, 14):                                                       # trees in grates
    S.box((1.3, 1.3, .02), (x, 4.2, .15), K.IRON, bev=0); S.box((1.1, 1.1, .02), (x, 4.2, .155), K.SOIL, bev=0)
    with S.at(x, 4.2, .14): K.tree(r.uniform(9, 11), x + 40, 3)
for k, c in enumerate(('#2a5a8a', '#d8d4cc', '#7a2a2a', '#3a6a4a')):       # bike hoops + bikes (left of the door)
    with S.at(-7.5 + k * 1.1, 4.0, .14, rz=pi / 2): K.rack()
    if k != 2:
        with S.at(-7.5 + k * 1.1 + .12, 4.0, .14, rz=pi / 2 + J(.05)): K.bike(c, k + 20)
with S.at(8.5, 7.3, .14): K.bench()
for x in (-3.0, 7.0, 17.5):
    with S.at(x, 7.4, .14): K.planter(1.4, .7, .6, int(x * 3 + 50))
for k in range(3):
    with S.at(21.5, 3.6 + k * 1.2, .14): K.bollard()
with S.at(-1.5, 3.5, .14, rz=-pi / 2): K.lamp_new(7.5, 1.8)
with S.at(11.0, 3.5, .14, rz=pi): K.bin_(.85)
mark('door_path', (2.0, 5.0, .14), note='in front of the revolving door (door centre x 2, z -9.4)')

# =============================================================== OFFICE SHELL, CURTAIN WALL (atlas b)
S.group('office')
S.box((FX1 - FX0, .4, .3), ((FX0 + FX1) / 2, FY + .2, HT + .15), ALUD, bev=.02)                           # roof edge
S.box((FX1 - FX0 - 3, DEP - 3, 2.6), ((FX0 + FX1) / 2 - 1, FY + DEP / 2 + 1, HT + 1.3), ALUD, bev=0)          # plant room on the roof
S.box((FX1 - FX0, DEP, .3), ((FX0 + FX1) / 2, FY + DEP / 2, HT), SLABC, bev=0)
def curtain(axis):
    """mullions / spandrels along the front (axis 'x', plane y FY) or the side (axis 'y', plane x FX1)"""
    if axis == 'x': n = int((FX1 - FX0) / 1.5); L0 = FX0
    else: n = int(DEP / 1.5); L0 = FY
    P = lambda u, z, sz, m, d=.24: S.box((sz[0], d, sz[1]), (u, FY - d / 2 + .02, z), m, bev=.005) if axis == 'x' else S.box((d, sz[0], sz[1]), (FX1 + d / 2 - .02, u, z), m, bev=.005)
    for k in range(n + 1):
        u = L0 + k * 1.5; P(u, HT / 2, (.08, HT), ALU)
    for f in range(NF + 1):
        z = GF + f * FH
        mid = (FX0 + FX1) / 2 if axis == 'x' else FY + DEP / 2; L = (FX1 - FX0) if axis == 'x' else DEP
        P(mid, z - .35, (L, .9), SPAN, .2); P(mid, z + .12, (L, .08), ALU, .26); P(mid, z - .82, (L, .06), ALU, .26)
    mid = (FX0 + FX1) / 2 if axis == 'x' else FY + DEP / 2; L = (FX1 - FX0) if axis == 'x' else DEP
    P(mid, .06, (L, .12), ALUD, .3); P(mid, 2.9, (L, .06), ALU, .26)                                     # lobby transom
curtain('x'); curtain('y')
S.box((.5, .5, HT), (FX1 - .25, FY + .25, HT / 2), ALUD, bev=.02)                                          # corner post
S.box((.6, DEP, HT + .3), (FX0 - .3, FY + DEP / 2, (HT + .3) / 2), mat('firewall', '#8a8a86', 'concrete', var=.08, grime=.4), bev=0)   # party wall
# floors: slab edge, carpet, ceiling + light panels, columns, desks, back wall
def floor(f):
    z0 = GF + (f - 1) * FH if f else 0; h = FH if f else GF
    S.box((FX1 - FX0, DEP, .3), ((FX0 + FX1) / 2, FY + DEP / 2, z0 - .15 if f else -.2), SLABC, bev=0) if f else None
    S.box((FX1 - FX0 - .4, DEP - .4, .02), ((FX0 + FX1) / 2, FY + DEP / 2, z0 + .01), (CARPET, CARPET2)[f % 2] if f else MARBLE, bev=0) if f else S.box((FX1 - FX0 - .4, DEP - .4, .3), ((FX0 + FX1) / 2, FY + DEP / 2, .0), MARBLE, bev=0)
    S.box((FX1 - FX0, DEP, .05), ((FX0 + FX1) / 2, FY + DEP / 2, z0 + h - .5), CEIL, bev=0) if f else S.box((FX1 - FX0, DEP, .05), ((FX0 + FX1) / 2, FY + DEP / 2, h - .3), CEIL, bev=0)
    zc = z0 + h - .53 if f else h - .33
    for i in range(int((FX1 - FX0 - 2) / 3.6)):
        for j in range(3):
            S.box((1.2, .3, .02), (FX0 + 2.0 + i * 3.6 + (j % 2) * 1.8, FY + 1.8 + j * 3.8, zc), LIGHTP, bev=0, seg=1)
    for i in range(6):
        for j in range(2): S.cyl(.28, h - .5, (FX0 + 3 + i * 6, FY + 3 + j * 8, z0 + (h - .5) / 2), COLW, seg=16, bev=.01)
    # back: meeting rooms with coloured walls and whiteboards
    for i in range(7):
        c = WALLC[(i + f) % len(WALLC)]; x = FX0 + 2.6 + i * 5.0
        S.box((4.9, .2, h - .5), (x, FY + 13.5, z0 + (h - .5) / 2), c, bev=0)
        if f and i % 2 == 0: S.box((1.8, .04, 1.0), (x, FY + 13.38, z0 + 1.5), WB, bev=.01)
    if not f: return
    for i in range(12):
        for j in range(2):
            x = FX0 + 1.8 + i * 2.9; y = FY + 2.4 + j * 4.6
            if abs(x - (FX0 + 3 + round((x - FX0 - 3) / 6) * 6)) < .9 and j == 0: continue
            with S.at(x, y, z0):
                S.box((1.6, .8, .04), (0, 0, .74), DESK if (i + f) % 3 else DESKW, bev=.01)
                for sx in (-1, 1): S.box((.04, .7, .72), (sx * .76, 0, .36), ALUD, bev=0)
                for sx in (-.4, .4):
                    S.box((.55, .03, .34), (sx, .18, 1.02), MON, bev=.01); S.box((.51, .005, .3), (sx, .163, 1.03), MONS[(i * 3 + j + f + int(sx * 5)) % 5], bev=0, seg=1)
                    S.box((.06, .06, .16), (sx, .22, .84), MON, bev=.01)
                    with S.at(sx + J(.1), -.55 + J(.08), 0, rz=J(.5)):
                        S.box((.48, .46, .08), (0, 0, .48), CHAIRC[(i + j + f) % 4], bev=.03); S.box((.46, .07, .55), (0, -.24, .82), CHAIRC[(i + j + f) % 4], bev=.03)
                        S.cyl(.03, .4, (0, 0, .25), CHAIR, seg=8, bev=0); S.cyl(.28, .04, (0, 0, .05), CHAIR, seg=5, bev=.01)
                if (i + j + f) % 4 == 0: S.cyl(.05, .1, (J(.5), J(.2), .81), WALLC[i % 5], seg=10, bev=.01)
    for i in range(0, 12, 3):
        with S.at(FX0 + 3.2 + i * 2.9, FY + .8, z0):
            S.cyl(.22, .45, (0, 0, .225), POT, seg=12, r2=.18, bev=.02)
            for q in range(5): S.sph(.22 + J(.06), (J(.15), J(.15), .6 + q * .16), (LEAF, LEAF2)[q % 2], sc=(1, 1, .8), seg=8)
for f in range(NF + 1): floor(f)
# lobby: reception, lounge, art wall, lifts, the revolving door (own node)
with S.at(8.0, FY + 7.5, 0):
    S.box((4.0, .9, 1.1), (0, 0, .55), MARBLE, bev=.02); S.box((4.2, 1.1, .06), (0, -.05, 1.13), DESKW, bev=.01)
    for q in range(3): S.box((.5, .03, .3), (-1.2 + q * 1.2, .35, 1.3), MON, bev=.01)
with S.at(-8.0, FY + 5.0, 0):
    S.box((3.0, .9, .45), (0, 0, .22), SOFA, bev=.08); S.box((3.0, .25, .5), (0, .35, .6), SOFA, bev=.08)
    S.box((1.2, .7, .4), (0, -1.2, .2), DESKW, bev=.02)
with S.at(-4.0, FY + 13.35, 0):                                           # art wall: big abstract coloured shapes
    for q in range(14):
        S.box((r.uniform(.6, 2.2), .03, r.uniform(.5, 2)), (r.uniform(-4, 4), -.02 - q * .002, r.uniform(1, 4)), WALLC[q % 5], bev=0, seg=1, rot=(0, r.uniform(0, pi), 0))
for k in range(3): S.box((1.2, .06, 2.4), (10 + k * 2.2, FY + 13.35, 1.2), mat('lift', '#a8b0b6', wear='#e0e4e8', wearamt=.3, var=.04), bev=.01)
DX, DYC, DR = 2.0, FY + 1.4, 1.45                                         # revolving door centre (blender), drum radius
with S.at(DX, DYC, 0):
    S.cyl(DR + .15, .45, (0, 0, 2.62), ALU, seg=32, bev=.02); S.cyl(DR + .2, .06, (0, 0, .03), ALUD, seg=32, bev=.01)
    for a0 in (pi * .22, pi * 1.22):                                      # curved drum side frames
        for k in range(7):
            a = a0 + k * pi * .56 / 6; S.box((.06, .06, 2.4), (DR * math.cos(a), DR * math.sin(a), 1.2), ALU, bev=.01)
S.group('door')
with S.at(DX, DYC, 0):
    S.cyl(.06, 2.4, (0, 0, 1.2), ALU, seg=10, bev=0)
    for k in range(4):
        a = k * pi / 2 + pi / 4
        with S.at(0, 0, 0, rz=a):
            S.box((DR - .08, .03, 2.3), ((DR - .08) / 2 + .04, 0, 1.2), WING, bev=0, seg=1)
            for z in (.08, 2.33): S.box((DR - .06, .06, .06), ((DR - .06) / 2 + .03, 0, z), ALU, bev=.01)
            S.box((.06, .06, 2.3), (DR - .04, 0, 1.2), ALU, bev=.01); S.box((.5, .04, .04), (DR * .55, 0, 1.0), ALUD, bev=.01)
S.group('office')
# invented sign: three dots on a dark panel over the entrance, and a low stele
with S.at(DX, FY - .14, 3.35):
    S.box((3.4, .12, .95), (0, 0, 0), SIGNP, bev=.03)
    for k, (dx, dz) in enumerate(((-.34, -.14), (0, .18), (.34, -.14))): S.prism([(dx + .2 * math.cos(t * math.tau / 40), dz + .2 * math.sin(t * math.tau / 40)) for t in range(40)], -.1, -.05, DOT[k])
with S.at(DX + 3.2, FY - 1.4, .14):
    S.box((.6, .3, 1.5), (0, 0, .75), SIGNP, bev=.03)
    for k, (dx, dz) in enumerate(((-.11, 1.15), (0, 1.27), (.11, 1.15))): S.prism([(dx + .07 * math.cos(t * math.tau / 24), dz + .07 * math.sin(t * math.tau / 24)) for t in range(24)], -.17, -.145, DOT[k])
mark('sign', (DX, FY - .2, 3.35), (0, -1, 0), 'invented three-dot sign over the entrance, 3.4 w x 0.95 h (no letters)')
mark('door', (DX, DYC, 0), note=f'revolving door centre (atlas_door turns about y); drum radius {DR}, wings 2.3 high; the entrance gap faces the street (+z)')
mark('glass_front', ((FX0 + FX1) / 2, FY, HT / 2), (0, -1, 0), f'front glass plane z -{FY:.1f}: x {FX0:.0f}..{FX1:.0f}, y 0..{HT:.1f} (NOT baked: add a faint live glass plane if wanted)')
mark('glass_side', (FX1, FY + DEP / 2, HT / 2), (1, 0, 0), f'side glass plane x {FX1:.0f}: z -{FY:.0f}..-{FY+DEP:.0f}, y 0..{HT:.1f}')

# =============================================================== NEIGHBOURS (atlas c): Altbau left, across the side street, opposite row
S.group('bld')
with S.at(FX0 - 11, FY, 0): K.building(22, 5, 1, d=16, seed=301, detail=2, shops=[1, 2], balc=[0, 2, 4, 6], end=None)
with S.at(FX0 - 32, FY, 0): K.building(20, 5, 7, d=16, seed=302, detail=2, shops=[0, 3], balc=None)
with S.at(29 + 10, FY, 0): K.building(20, 5, 3, d=16, seed=303, detail=2, shops=[0, 1, 3], balc=[1, 4], end='L')
with S.at(29 + 30, FY, 0): K.building(20, 5, 9, d=16, seed=304, detail=1, shops=[2])
x = -56
for k in range(6):
    w = r.choice((18, 20, 22)); ci = (k * 5 + 2) % 12
    with S.at(x + w / 2, -8.5, 0, rz=pi): K.building(w, r.choice((4, 5)), ci, d=14, seed=400 + k, detail=2 if -30 < x < 30 else 1, shops=[0, 2] if k % 2 else [1, 3], balc=[1, 3, 5] if k % 3 == 1 else None)
    x += w
with S.at(24.5, 46, 0): K.building(30, 5, 6, d=14, seed=500, detail=1, shops=[1, 3])              # closes the side street view
S.box((140, 120, .2), (0, 60, -.3), mat('ground', '#5a5648', 'concrete'), bev=0)

world('#aebccf', 1.0)
B.sun((-.6, -.55, .35), 3.6, '#ffe4c4', 1.2)                               # low winter sun from the front-left: the facade is half lit
for f in range(NF + 1):                                                   # interior fill: cool office light on every floor
    z = (GF + (f - 1) * FH + FH - .7) if f else GF - .5
    for x in (-10, 2, 14): area((x, FY + 5, z), (x, FY + 5, z - 2), 4.0, 160, '#eef4ff')

VIEWS = {'across': ((0, -6.5, 1.5), (2, 8, 5), 16), 'walk': ((-9, -1.5, 1.2), (4, 5, 1.6), 9), 'door': ((2, -.5, 1.4), (2, 8, 2.0), 7),
         'low': ((-14, 2.0, .4), (6, 4.8, 1.0), 6), 'corner': ((32, -7, 1.6), (12, 12, 8), 30), 'lobby': ((-2, 3.2, 1.6), (3, 14, 1.6), 9),
         'up': ((-4, 1.0, 1.4), (2, 8, 14), 14)}
ATLAS = {'a': ['street'], 'b': ['office'], 'door': ['door'], 'c': ['bld']}
KS = {'a': 1.0, 'b': 1.5, 'door': .25, 'c': 1.0}
PIV = {'door': B.frame((DX, DYC, 0), (0, 0, 1), (0, 1, 0))}
EYES = [(x, y, z) for x in (-30, -15, 0, 15, 30) for y in (-6.5, -1.5, 4.8) for z in (.4, 1.6, 3.5)] + [(32, -7, 1.6), (-2, 3.2, 1.6), (2, -.5, 1.4), (0, -6.5, 8), (23.5, -2, 1.6), (40, 5, 1.6)]
for m_ in MARKS: print(m_)
B.install(KS, PIV)
bset.main(S, VIEWS, 'office2020', ATLAS, EYES)
