"""cityflat2020 (episode dark/033): the artist's small Berlin Altbau studio / workshop, winter 2020, cut open at the front like a doll's house.
High ceiling with a stucco cornice, worn wide floorboards, warm grey plaster walls and one wall of bare old brick; a tall double casement
window in the back wall (radiator under it) onto the street: a facade across the road, a bare tree. Low winter sun comes through the window
(the shaped light, a bright patch across the floor and the table), plus a hanging work lamp over the table.
The hero: a big work table (trestles + board) covered in phones lying in rows with their screens up (ONE screen mesh with a UV atlas, as in
wagon2020), power strips, a tangle of charging cables, SIM cards and SIM trays, an open laptop, a box of more phones. Around it: a tiled stove
in the corner (Berlin Kachelofen), shelves of boxes and electronics, a stool, framed abstract prints, a plant, a crate of phone boxes on the floor.
No brands or logos: every box and screen is blank or generic.

  /tmp/bpyv/bin/python cityflat2020.py -- preview /tmp/cf.png wide,table,window,top,stove 35 10
  /tmp/bpyv/bin/python cityflat2020.py -- bake /tmp/bk_cf 2048 1024 22 ; python3 pack.py /tmp/bk_cf sets/cityflat2020

All original geometry, no pack models: no credits owed.
Axes (three.js, as loadBakedSet returns them): x right, y up, front +z open (cut at z 0); room x -3.0..3.0, floor y 0, ceiling y 3.2,
back wall face z -4.4 (window in it). Marks printed by preview/bake, copied in NOTES.md.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bake2015 as B, bset
reset(); S = Set(); r = random.Random(2020); pi = math.pi
def J(a): return r.uniform(-a, a)
_box = B.tiled(S, .7); TB = S.box; S.box = _box; mark = B.marker(S); MARKS = B.MARKS
import berlin2020 as K; K.use(S)
HX, D, H = 3.0, 4.4, 3.2

BOARD = mat('board', '#9a6a40', 'wood', wear='#c8965e', wearamt=.35, col2='#6e4626'); PLAST = mat('plast', '#b8ae9e', 'concrete', var=.06, grime=.4)
PLASTD = mat('plastd', '#a0968a', 'concrete', var=.06, grime=.4); CORN = mat('corn', '#c4bcae', var=.04, grime=.35); BRICKW = mat('brickw', '#9a543c', 'concrete', var=.14, grime=.4)
MORT = mat('mort', '#a89a86', 'flat', grime=.3); CUT = mat('cut', '#d0c6b4', 'concrete', var=.06, grime=.2); SKIRT = mat('skirt', '#5e4a3a', 'wood', col2='#3e3024')
TABLE = mat('tableb', '#c89e6a', 'wood', wear='#e8c490', wearamt=.35, col2='#a07848'); TRES = mat('tres', '#6a6e72', wear='#b0b4b8', wearamt=.35, var=.06)
CASE = [mat('case%d' % i, c, var=.05, grime=.15) for i, c in enumerate(('#18191d', '#2b2d33', '#d8d4cc', '#3a5a9a', '#c84a6a', '#2a8a7a', '#e0b030', '#9aa2aa'))]
BEZEL = mat('bezel', '#0e0f12', 'flat', grime=0); SCRW = mat('scrw', '#bcd2c6', 'flat', grime=0); CABLEW = mat('cablew', '#e4e4e0', var=.04); CABLEB = mat('cableb', '#26272c', var=.05)
STRIP = mat('strip', '#e0ddd4', var=.04, grime=.2); SWR = mat('swr', '#d83a2a', 'flat', grime=0); SIMC = mat('simc', '#d8d2c0', 'flat', grime=.1); SIMG = mat('simg', '#c8a040', 'flat', grime=0)
BOXB = mat('boxb', '#c8a06a', var=.08, grime=.3); BOXW = mat('boxw', '#d6d0c4', var=.05, grime=.25); LAPT = mat('lapt', '#8a9098', wear='#c0c6cc', wearamt=.3, var=.05)
TILE = mat('tilek', '#2e6a78', wear='#8ac0c8', wearamt=.3, var=.06, grime=.3); TILEJ = mat('tilej', '#c8c0b0', 'flat', grime=.2); BRASS = mat('brass', '#b8903a', wear='#e8c878', wearamt=.4, var=.05)
RAD = mat('rad', '#d0ccc2', wear='#a8a498', wearamt=.3, var=.04, grime=.4); WFR = mat('wfr', '#e0d8c8', wear='#b8ae9a', wearamt=.35, var=.05, grime=.3)
SKY = mat('skyv', '#a8b8cc', 'flat', grime=0); ART = [mat('art%d' % i, c, 'flat', grime=.05) for i, c in enumerate(('#e0693e', '#1f8a84', '#e4b43a', '#6a4fa8', '#d8d0c0', '#2a3a5a'))]
FRAMEA = mat('framea', '#2a2a2e', var=.05); POT = mat('pot', '#b8643a', var=.06); LEAF = mat('leaf', '#3e7a3a', var=.2); RUGC = mat('clrugc', '#7a2e34', 'cloth', var=.08, grime=.2)
LAMPS = mat('lamps', '#2a2c30', wear='#6a6e74', wearamt=.3, var=.05); BULB = mat('bulb', '#fff0c4', glow=4); STOOL = mat('stool', '#e8392f', var=.05)
WX0, WX1, WZ0, WZ1 = -1.35, .15, .95, 2.75          # window opening in the back wall (blender x, z)

# =============================================================== SHELL
S.group('shell')
for q in range(int(2 * HX / .22)):                                        # wide floorboards running front to back
    x = -HX + .11 + q * .22; S.box((.215, D, .05), (x, D / 2, -.025), BOARD, bev=.004)
    if q % 3 == 1: S.box((.004, .02, .002), (x, r.uniform(.3, D - .3), .001), MORT, bev=0, seg=1)
S.box((2 * HX + .4, D + .2, .25), (0, D / 2, -.18), CUT, bev=0)
S.box((2 * HX + .4, .25, .2), (0, 0.0, -.15), CUT, bev=0)
# back wall with the window hole
for (x0, x1, z0, z1) in ((-HX, WX0, 0, H), (WX1, HX, 0, H), (WX0, WX1, 0, WZ0), (WX0, WX1, WZ1, H)):
    S.box((x1 - x0, .3, z1 - z0), ((x0 + x1) / 2, D + .15, (z0 + z1) / 2), PLAST, bev=0)
S.box((.3, D + .3, H), (-HX - .15, D / 2, H / 2), PLAST, bev=0)          # left wall, plaster
S.box((.3, D + .3, H), (HX + .15, D / 2, H / 2), BRICKW, bev=0)          # right wall: bare brick
for k in range(int(H / .075)):
    S.box((.004, D, .012), (HX - .002, D / 2, .0375 + k * .075), MORT, bev=0, seg=1)
    for q in range(int(D / .25)): S.box((.004, .012, .075), (HX - .002, .125 * (k % 2) + q * .25, .0375 + k * .075), MORT, bev=0, seg=1)
S.box((2 * HX + .3, D + .3, .2), (0, D / 2, H + .1), PLAST, bev=0)       # ceiling
for sx in (-1, 1): S.box((.18, D, .16), (sx * (HX - .09), D / 2, H - .08), CORN, bev=.02)
S.box((2 * HX, .18, .16), (0, D - .09, H - .08), CORN, bev=.02); S.box((2 * HX, .1, .05), (0, D - .16, H - .2), CORN, bev=.01)
S.cyl(.32, .06, (0, 2.0, H - .03), CORN, seg=28, bev=.02); S.cyl(.2, .04, (0, 2.0, H - .08), CORN, seg=24, bev=.01)   # ceiling rose
S.box((2 * HX, .02, .12), (0, D - .01, .06), SKIRT, bev=0); S.box((.02, D, .12), (-HX + .01, D / 2, .06), SKIRT, bev=0)
# cut faces at the front (wall ends)
S.box((.32, .02, H + .2), (-HX - .15, -.01, H / 2), CUT, bev=0); S.box((.32, .02, H + .2), (HX + .15, -.01, H / 2), CUT, bev=0)
S.box((2 * HX + .6, .02, .22), (0, -.01, H + .1), CUT, bev=0)
# window: deep reveal, double casement frames, sill, radiator, street outside
S.group('walls')
for x in (WX0, WX1): S.box((.02, .3, WZ1 - WZ0), (x + (.01 if x == WX0 else -.01), D + .15, (WZ0 + WZ1) / 2), PLASTD, bev=0)
S.box((WX1 - WX0, .3, .02), ((WX0 + WX1) / 2, D + .15, WZ1 - .01), PLASTD, bev=0)
S.box((WX1 - WX0 + .2, .36, .05), ((WX0 + WX1) / 2, D - .02, WZ0 - .02), WFR, bev=.01)
with S.at((WX0 + WX1) / 2, D + .22, 0):
    ww = WX1 - WX0
    S.box((ww, .07, .08), (0, 0, WZ0 + .04), WFR, bev=.01); S.box((ww, .07, .08), (0, 0, WZ1 - .04), WFR, bev=.01)
    for x in (-ww / 2 + .04, 0, ww / 2 - .04): S.box((.08 if x else .1, .085, WZ1 - WZ0), (x, -.004, (WZ0 + WZ1) / 2), WFR, bev=.01)
    S.box((ww, .07, .07), (0, 0, WZ0 + (WZ1 - WZ0) * .74), WFR, bev=.01)
    for x in (-ww / 4, ww / 4): S.box((.04, .055, (WZ1 - WZ0) * .74 - .1), (x, .004, WZ0 + (WZ1 - WZ0) * .37), WFR, bev=.005)
    for x in (-.06, .06): S.box((.02, .05, .12), (x, -.06, 1.55), BRASS, bev=.005)
with S.at((WX0 + WX1) / 2, D - .12, .2):                                   # ribbed radiator
    for k in range(14): S.box((.06, .14, .6), (-.45 + k * .07, 0, .3), RAD, bev=.02)
    S.cyl(.02, .5, (.55, 0, .25), RAD, seg=8, bev=0)
S.group('out')                                                             # outside: the facade across the street, a tree, sky
with S.at(-1.0, D + 24, -9.0): K.building(26, 5, 5, d=10, seed=77, detail=2, shops=[1, 4], balc=[1, 3, 5, 7], style='alt', graffiti=False)
S.box((40, 24, .2), (-1, D + 12, -9.1), mat('asph', '#4c4e55', 'concrete', var=.12), bev=0)
with S.at(3.0, D + 10.0, -9.0): K.tree(13, 5, 3)
S.box((60, .2, 40), (0, D + 60, 10), SKY, bev=0)
# =============================================================== TABLE + PHONES
S.group('table')
TX, TY, TT = 0.1, 2.0, .76
with S.at(TX, TY, 0):
    S.box((2.5, 1.25, .04), (0, 0, TT - .02), TABLE, bev=.008)
    for sx in (-1, 1):
        with S.at(sx * .95, 0, 0):
            for sy in (-1, 1): S.pipe([(0, sy * .5, 0), (0, sy * .12, TT - .05)], .022, TRES, fil=0, seg=6)
            S.box((.06, 1.0, .04), (0, 0, TT - .06), TRES, bev=.01); S.box((.03, .8, .03), (0, 0, .3), TRES, bev=.005)
QUADS = 0
def phone(x, y, z, rz, k):
    global QUADS
    PW, PH, PT = .071, .145, .009
    with S.at(x, y, z, rz=rz):
        S.box((PW, PH, PT), (0, 0, PT / 2), CASE[k % len(CASE)], bev=.004); S.box((PW - .006, PH - .006, .002), (0, 0, PT + .0005), BEZEL, bev=0, seg=1)
        S.group('glowtable'); w, h = PW - .012, PH - .02
        S.add([(-w / 2, -h / 2, PT + .0022), (w / 2, -h / 2, PT + .0022), (w / 2, h / 2, PT + .0022), (-w / 2, h / 2, PT + .0022)], [[0, 1, 2, 3]], SCRW); QUADS += 1
        S.group('table')
        S.pipe([(0, -PH / 2, .005), (J(.02), -PH / 2 - .05, .003), (J(.04), -PH / 2 - .12, .002)], .0025, CABLEW if k % 3 else CABLEB, fil=.02, seg=4)
for i in range(4):                                                         # 4 rows of 10 phones on the table, screens up, tops toward the back
    for j in range(10):
        phone(TX - .9 + j * .2 + J(.01), TY - .33 + i * .24 + J(.01), TT, J(.06), i * 10 + j + r.randrange(3))
for sx in (-1, 1):                                                         # power strips + the cable tangle to them
    with S.at(TX + sx * .55, TY - .52, TT):
        S.box((.42, .06, .04), (0, 0, .02), STRIP, bev=.01)
        for k in range(6): S.box((.03, .03, .012), (-.17 + k * .068, 0, .046), CABLEB if k % 2 else CABLEW, bev=.004); S.box((.012, .012, .004), (.2, 0, .042), SWR, bev=0, seg=1)
    S.pipe([(TX + sx * .78, TY - .52, TT + .02), (TX + sx * 1.1, TY - .5, TT + .01), (TX + sx * 1.24, TY - .45, TT - .1), (TX + sx * 1.3, TY - .4, .0), (TX + sx * 1.4, TY + .6, .0), (HX - .3 if sx > 0 else -HX + .3, D - .3, .25)], .006, CABLEB, fil=.1, seg=5)
for k in range(14):                                                        # SIM cards, trays and a pin
    with S.at(TX + .7 + J(.25), TY + .45 + J(.1), TT + .001 + k * .0003, rz=J(pi)):
        if k % 3: S.box((.025, .015, .001), (0, 0, 0), SIMC, bev=0, seg=1); S.box((.01, .008, .0012), (.004, 0, 0), SIMG, bev=0, seg=1)
        else: S.box((.05, .007, .0015), (0, 0, 0), TRES, bev=0, seg=1)
with S.at(TX + 1.0, TY + .4, TT, rz=.25):                                  # a card with punched-out SIMs
    S.box((.085, .054, .001), (0, 0, .0005), SIMC, bev=0, seg=1)
with S.at(TX - 1.0, TY + .42, TT, rz=-.3):                                 # open laptop (screen toward the artist, lid toward the camera)
    S.box((.34, .24, .016), (0, 0, .008), LAPT, bev=.006); S.box((.3, .11, .002), (0, -.02, .017), BEZEL, bev=0, seg=1)
    with S.at(0, .12, .016, rx=-1.85):
        S.box((.34, .22, .008), (0, .11, 0), LAPT, bev=.005)
        S.group('glowlaptop'); S.box((.3, .19, .002), (0, .11, -.005), SCRW, bev=0, seg=1); S.group('table')
with S.at(TX + .95, TY - .2, TT):                                          # open box of more phones
    S.box((.36, .26, .16), (0, 0, .08), BOXB, bev=.006)
    for k in range(5): S.box((.075, .15, .012), (-.15 + k * .075, 0, .17), CASE[k + 2], bev=.004, rot=(0, .3, 0))
with S.at(TX - .2, TY + .52, TT, rz=.2): S.cyl(.045, .1, (0, 0, .05), mat('mug', '#e8e2d4', var=.04), seg=16, bev=.01)
# hanging work lamp over the table
with S.at(TX, TY, H):
    S.cyl(.004, 1.0, (0, 0, -.5), CABLEB, seg=5, bev=0); S.lathe([(.03, 0), (.06, -.05), (.2, -.2), (.22, -.22)], (0, 0, -1.0), LAMPS, 24)
    S.group('glowlamp'); S.sph(.05, (0, 0, -1.18), BULB, seg=12); S.group('table')
# =============================================================== PROPS: stove, shelves, stool, prints, plant, rug, crate
S.group('props')
with S.at(-HX + .45, D - .45, 0, rz=pi / 4):                               # tiled stove in the corner
    S.box((.7, .6, .35), (0, 0, .175), TILE, bev=.02)
    for k in range(5):
        for q in range(3): S.box((.22, .6, .3), (-.23 + q * .23, 0, .5 + k * .32), TILE, bev=.025)
    S.box((.76, .66, .12), (0, 0, 2.18), TILE, bev=.03); S.box((.8, .7, .06), (0, 0, 2.27), CORN, bev=.02)
    S.box((.24, .02, .2), (0, -.31, .7), BRASS, bev=.01)
mark('stove', (-HX + .45, D - .45, 0), note='tiled stove in the back-left corner, top y 2.3')
with S.at(HX - .22, 1.5, 0):                                               # metal shelves on the brick wall
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.03, .03, 2.0), (sx * .16, sy * .55, 1.0), TRES, bev=.005)
    for k in range(5):
        S.box((.36, 1.14, .02), (0, 0, .15 + k * .45), TRES, bev=.005)
        for q in range(3): S.box((r.uniform(.2, .3), r.uniform(.2, .32), r.uniform(.12, .3)), (J(.03), -.38 + q * .37, .16 + k * .45 + .08), (BOXB, BOXW, CASE[3])[(k + q) % 3], bev=.006)
with S.at(TX + .2, TY + 1.05, 0):
    S.cyl(.18, .04, (0, 0, .62), STOOL, seg=18, bev=.015)
    for k in range(3): a = k * math.tau / 3; S.pipe([(0, 0, .6), (.2 * math.cos(a), .2 * math.sin(a), 0)], .012, TRES, seg=6)
for k, (x, z, w, h) in enumerate(((-2.2, 1.9, .6, .8), (-1.4, 2.05, .45, .45), (-2.9 + .02, 0, 0, 0))):
    if not w: continue
    with S.at(x, D - .02, z):
        S.box((w + .06, .03, h + .06), (0, 0, 0), FRAMEA, bev=.005); S.box((w, .032, h), (0, -.002, 0), ART[4], bev=0, seg=1)
        for q in range(4): S.box((r.uniform(.1, w * .7), .034, r.uniform(.08, h * .6)), (J(w * .25), -.004 - q * .001, J(h * .25)), ART[(k + q) % 4], bev=0, seg=1)
with S.at(-HX + .02, 1.8, 1.7, rz=pi / 2):                                  # big print on the left wall
    S.box((1.2, .03, .9), (0, 0, 0), FRAMEA, bev=.005); S.box((1.14, .032, .84), (0, .002, 0), ART[5], bev=0, seg=1)
    for q in range(5): S.pipe([(-.5 + q * .25, .02, -.3 + J(.1)), (-.4 + q * .25, .02, .2 + J(.1))], .02, ART[q % 4], seg=4)
with S.at(WX1 + .45, D - .35, 0):                                           # plant
    S.cyl(.16, .35, (0, 0, .175), POT, seg=14, r2=.13, bev=.02)
    for q in range(6): S.sph(.16 + J(.04), (J(.12), J(.12), .45 + q * .12), LEAF, sc=(1, 1, .8), seg=8)
S.box((1.6, 1.1, .012), (-1.9, 1.0, .006), RUGC, bev=.004)
with S.at(1.6, .8, 0, rz=.2):                                               # crate of phone boxes on the floor
    S.box((.5, .35, .28), (0, 0, .14), BOXB, bev=.01)
    for k in range(6): S.box((.09, .17, .05), (-.18 + (k % 3) * .12, -.05 + (k // 3) * .1, .3 + (k % 2) * .05), BOXW, bev=.004, rot=(0, 0, J(.2)))

# one UV cell per table phone screen (10 x 10 grid, as wagon2020)
_build = S.build
def build():
    O = _build(); me = O['glowtable'].data; uv = me.uv_layers[0]; uv.name = 'LM'
    for i, p in enumerate(me.polygons):
        c, rw = i % 10, i // 10; u0, u1 = (c + .04) / 10, (c + .96) / 10; v1, v0 = 1 - (rw + .03) / 10, 1 - (rw + .97) / 10
        for li, (u, v) in zip(p.loop_indices, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))): uv.data[li].uv = (u, v)
    return O
S.build = build
mark('table', (TX, TY, TT), note=f'work table top centre, top y {TT}, 2.5 wide (x) x 1.25 deep; 40 phones in 4 rows of 10, screens up, tops toward the back')
mark('stand', (TX, TY + 1.0, 0), (0, -1, 0), 'the artist stands behind the table facing the camera (+z); the red stool is just behind-right')
mark('window', ((WX0 + WX1) / 2, D, (WZ0 + WZ1) / 2), (0, -1, 0), f'window opening x {WX0}..{WX1}, y {WZ0}..{WZ1} (street facade, tree and sky outside)')
mark('laptop', (TX - 1.0, TY + .42, TT), note='open laptop, screen toward the artist (glow_scrw_glowlaptop)')

world('#aebccf', .4)
SUN = (-.35, 1.0, .6)                                                     # low winter sun through the window
B.sun(SUN, 9, '#ffe4c4', .8)
area(((WX0 + WX1) / 2, D + 1.2, (WZ0 + WZ1) / 2 + .5), ((WX0 + WX1) / 2, D - 1.0, .8), 1.4, 140, '#dce8ff')   # skylight through the window
area((1.5, -3.2, 2.8), (0, 2.2, .9), 2.2, 110, '#ffe8d0')                 # soft front fill (dim: darker corners)
area((TX, TY, H - 1.25), (TX, TY, 0), .3, 30, '#ffe0a8')                  # work lamp
VIEWS = {'wide': ((0, -3.0, 1.55), (0, 2.6, 1.1), 5.2), 'table': ((.6, .2, 1.45), (.1, 2.2, .8), 2.6), 'window': ((.5, 1.0, 1.4), ((WX0 + WX1) / 2, D, 1.8), 2.6),
         'top': ((.1, 1.0, 2.2), (.1, 2.0, .76), 1.6), 'stove': ((1.0, 1.2, 1.5), (-HX + .45, D - .45, 1.1), 2.4), 'ots': ((.6, 3.6, 1.6), (0, 1.5, .8), 2.2)}
ATLAS = {'a': ['shell'], 'b': ['walls', 'props'], 'c': ['table'], 'o': ['out']}
KS = {'o': .5}
EYES = [(x, y, z) for x in (-2.2, -1, 0, 1, 2.2) for y in (-3.0, -1.2) for z in (.6, 1.4, 2.4)] + [(x, y, z) for x in (-.8, .3, 1.2) for y in (.4, 1.2, 3.4) for z in (.9, 1.5, 2.2)] + [(.5, 1.0, 1.4), (1.0, 1.2, 1.5), (-1.5, 2.5, 1.5), (2, 3.5, 1.6)]
for m_ in MARKS: print(m_)
B.install(KS, None, NOCULL=('out',))
bset.main(S, VIEWS, 'cityflat2020', ATLAS, EYES)
