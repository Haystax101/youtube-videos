"""A trendy Manhattan loft apartment at night, cut open at the front like a doll's house: a huge black steel factory window on the back
wall with a generic night skyline (lit towers, a wooden water tower on the next roof), exposed brick, a long walnut desk with a big
monitor and two laptops (screens left plain for live content), a pile of hardware wallets and USB sticks, a small open box of gold coins
half under the desk, a home recording corner (mic, pop filter, ring light, gold chain on a hook, wordless neon squiggle), a teal sofa
facing the camera, coffee table, cat tree, plants, a kitchen run, and the front door in the right wall, open onto a lit hallway.
No text, logos or real buildings anywhere.

  /tmp/bpyv/bin/python nycloft.py -- preview /tmp/n.png wide,desk,rec,door,sofa 45 12
  /tmp/bpyv/bin/python nycloft.py -- bake /tmp/bk_loft 2048 1024 20 ; python3 pack.py /tmp/bk_loft sets/nycloft   (34 min on the shared 4 cores)

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; room x -3..3, floor y 0, back wall face z -4):
  floor y 0; ceiling underside y 3.1 (from z -0.8 back; open in front of that); open walking strip z 0..-0.55 across the whole front
  desk             walnut top y 0.76, x -2.65..-0.25, z -2.85..-3.6 (front edge z -2.85); screens face +z (toward the camera)
    big monitor    centre (-1.45, 1.22, -3.35), 0.86 w x 0.48 h, faces +z
    laptop left    screen centre (-2.22, 0.90, -3.19), 0.33 w x 0.21 h, faces +z tilted back ~15 deg (normal (0, 0.26, 0.97))
    laptop right   screen centre (-0.70, 0.90, -3.19), 0.33 w x 0.21 h, faces +z tilted back ~15 deg
    gaming chair   (-1.2, 0, -2.25), seat top y 0.54, sitter faces -z turned ~17 deg toward +x (toward the right laptop; back to camera, the big monitor stays visible to its left)
    second person  stands at (-0.3, 0, -2.25) (beside the desk's right end, facing -x or +z)
    wallet pile    hardware wallets + USB sticks on the desk at (-1.02, 0.77, -2.98), faces +z
  coin box         small open shipping box of gold coins, half under the desk's right end: centre (-0.58, 0, -2.86), box 0.44 w x 0.36 d x 0.26 h,
                   coin heap top y ~0.33; a few coins spilled on the floor toward +z
  recording corner rapper stands at (-2.2, 0, -1.75) facing +z (mic head at (-1.98, 1.47, -1.48), just in front of and to camera-right of the mouth, pop filter toward the rapper);
                   ring light at (-2.62, 0, -0.75) aimed at the rapper; neon squiggle on the left wall centre (-2.97, 2.05, -1.9), faces +x;
                   gold chain on a hook (-2.96, 1.62, -0.85) on the left wall; foam panels left wall z -1.1..-2.7
  sofa             faces +z (toward the camera); seat top y 0.46, seat x -0.05..1.55 at z -1.7 (sitters at x 0.2, 0.75, 1.3); front edge z -1.38
  coffee table     top centre (0.75, 0.42, -0.8), 1.1 w x 0.55 d; arc floor lamp base (2.1, 0, -2.05)
  front door       opening in the right wall x 3.0, z -0.45..-1.4, y 0..2.15; door leaf (red) stands open inward, about 150 deg, toward the back (free edge near (2.5, -, -2.2)); hallway beyond is cut open at z 0 like the room (x 3.26..4.6, z 0..-2.25, floor y 0).
                   door spot (in the hallway) (3.55, 0, -0.92); inside landing spot (2.35, 0, -0.95) (clear floor x 1.9..2.8, z -0.5..-1.4)
  kitchen          back run x 1.45..3.0 (counter top y 0.92, front edge z -3.38), right run x 2.38..3.0 z -3.1..-3.38 + fridge z -2.42..-3.1;
                   stand at the counter (2.0, 0, -2.95) facing -z
  cat tree         (1.05, 0, -3.5), top platform y 1.55; big fiddle-leaf plant (0.2, 0, -3.6)
  roof             roof deck over the ceiling slab y 3.29 (parapet, skylight, AC unit, planters, string lights)
  window           back wall opening x -2.7..1.25, y 0.85..2.85 (steel grid, no glass); skyline behind
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bset import *
reset(); S = Set(); r = random.Random(23); pi = math.pi
def J(a): return r.uniform(-a, a)
# ---- big boxes become tiles (bset.cull tests a face's centre and corners only), as in copsroom.py / crowncourt.py
_box = S.box
def _tbox(size, loc, m, bev=.008, rot=(0, 0, 0), seg=2, taper=None, tile=.7):
    n = [max(1, math.ceil(d / tile)) if d > 1.0 else 1 for d in size]
    if taper is not None or bev > .012 or n == [1, 1, 1]: return _box(size, loc, m, bev, rot, seg, taper)
    Mr = Euler(rot).to_matrix(); ps = [size[a] / n[a] for a in range(3)]
    for i in range(n[0]):
        for j in range(n[1]):
            for k in range(n[2]):
                off = Vector([-size[a] / 2 + (q + .5) * ps[a] for a, q in enumerate((i, j, k))]); _box(ps, tuple(Vector(loc) + Mr @ off), m, bev, rot, seg)
S.box = _tbox
# ---- palette: red brick, walnut and honey oak, teal, mustard, hot pink neon, cool blue night outside
BRICK = mat('brick', '#bd5436', 'concrete', wear='#e09a78', wearamt=.5, var=.2); BRICKD = mat('brickd', '#93402c', 'concrete', wear='#c07a5e', var=.2); BRICKL = mat('brickl', '#d8774f', 'concrete', wear='#f0b090', var=.2)
MORT = mat('mort', '#d9cfbd', 'concrete', grime=.35); CUT = mat('cut', '#e4dccb', 'concrete', var=.07, grime=.25); CONC = mat('conc', '#b9b2a6', 'concrete', wear='#d8d2c6', wearamt=.5, var=.12)
PLAST = mat('plast', '#f2ece0', wear='#c8bfae', wearamt=.25, grime=.3, var=.04); TEALW = mat('tealw', '#1f7f86', wear='#8fd0d0', wearamt=.3, var=.06); CEIL = mat('ceil', '#eee8dc', 'concrete', grime=.35, var=.06)
FLOOR1 = mat('floor1', '#d79a58', 'wood', wear='#f2c890', wearamt=.4, col2='#a86a34'); FLOOR2 = mat('floor2', '#c4874a', 'wood', wear='#e8b880', wearamt=.4, col2='#8f5a2a')
WAL = mat('wal', '#8a5230', 'wood', wear='#c88a5a', wearamt=.45, col2='#5a3018'); OAK = mat('oak', '#d39a5c', 'wood', wear='#f0c890', wearamt=.4, col2='#a5703c')
BLACK = mat('black', '#26252c', wear='#6a6a74', wearamt=.4, var=.08); STEEL = mat('steel', '#b4bac2', wear='#eef0f4', var=.1); DSTEEL = mat('dsteel', '#4c525c', wear='#9aa2ac', wearamt=.5, var=.12)
CHROME = mat('chrome', '#d6dce2', wear='#ffffff', var=.06); BRASS = mat('brass', '#e0aa3c', wear='#fff0b0', var=.1); GOLD = mat('gold', '#f2c23a', wear='#fff4b8', wearamt=.6, var=.1); GOLDD = mat('goldd', '#d49a22', wear='#ffe08a', wearamt=.5, var=.1)
WHITE = mat('white', '#f4f2ec', wear='#9a968e', wearamt=.4, var=.04); PLAS = mat('plas', '#3a3d46', wear='#7a7e88', wearamt=.3, var=.06); RUB = mat('rub', '#2e2f36', var=.14); ALU = mat('alu', '#c2c8d0', wear='#eef2f6', var=.08)
CLT = mat('clt', '#1f8a8c', 'cloth', grime=.35); CLTD = mat('cltd', '#176a6c', 'cloth', grime=.4); CLM = mat('clm', '#f0b43a', 'cloth'); CLP = mat('clp', '#e8508a', 'cloth'); CLO = mat('clo', '#ec7a2a', 'cloth')
CLRUG = mat('clrug', '#e9dcc0', 'cloth', grime=.3); CLRUG2 = mat('clrug2', '#2a4a8a', 'cloth', grime=.3); CLRUG3 = mat('clrug3', '#d8502e', 'cloth', grime=.3); CLW = mat('clw', '#f4efe2', 'cloth', grime=.3)
CLK = mat('clk', '#2a2c35', 'cloth', var=.1); CLR = mat('clr', '#d0302c', 'cloth', var=.1); CLFOAM = mat('clfoam', '#3a3a8a', 'cloth', var=.14, grime=.3); CLFOAM2 = mat('clfoam2', '#2a2a5e', 'cloth', var=.14, grime=.3)
CLSISAL = mat('clsisal', '#d8b87a', 'cloth', var=.14, grime=.3); CLCARP = mat('clcarp', '#e8e0d0', 'cloth', var=.08, grime=.35); CLMESH = mat('clmesh', '#2a2a30', 'cloth', var=.05, grime=0)
CARD = mat('card', '#c99c62', 'concrete', wear='#e8c890', wearamt=.4, var=.12, grime=.3); TAPE = mat('tape', '#d8c08a', var=.05, grime=.1); PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15); INK = mat('ink', '#1f2030', 'flat', grime=0)
SCR = mat('scr', '#13306c', 'flat', grime=0); SCRL = mat('scrl', '#1a3c88', 'flat', grime=0); SC1 = mat('sc1', '#4fc3ff', 'flat', grime=0); SC2 = mat('sc2', '#7cf0a0', 'flat', grime=0); SC3 = mat('sc3', '#ffb03a', 'flat', grime=0)
GRNL = mat('grnl', '#3cff7a', 'flat', grime=0); NEON = mat('neon', '#ff4fb8', 'flat', grime=0); NEON2 = mat('neon2', '#5ff0ff', 'flat', grime=0); RINGW = mat('ringw', '#fffaf0', 'flat', grime=0)
LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); LEAF2 = mat('leaf2', '#2d7a3c', var=.16, grime=.2); LEAF3 = mat('leaf3', '#6fbe4a', var=.16, grime=.2); SOIL = mat('soil', '#4a3326', 'concrete', var=.2)
POT = mat('pot', '#e9e4da', wear='#a8a090', wearamt=.4); POTT = mat('pott', '#d0603a', wear='#f0a070', wearamt=.4); POTB = mat('potb', '#2a2c34', wear='#7a7e88', wearamt=.4)
MUGS = [mat('mug%d' % i, c, wear='#ffffff', wearamt=.3, var=.04) for i, c in enumerate(('#e8392f', '#f4f4f0', '#2f6fd8', '#f2b51e', '#2a2c34'))]
CANS = [mat('can%d' % i, c, wear='#ffffff', wearamt=.4, var=.05) for i, c in enumerate(('#2ad06a', '#2a6fe8', '#f23a6a', '#f2d02a'))]
BOOKS = [mat('book%d' % i, c, var=.06) for i, c in enumerate(('#d8382e', '#2a5fc0', '#f0b020', '#2f9a52', '#30323a', '#e86a1e', '#8a3ab8', '#f4f0e4'))]
COFFEE = mat('coffee', '#3a2014', 'flat', grime=0); FRIDGE = mat('fridge', '#e8ecee', wear='#a8b0b8', wearamt=.3, var=.04); KCAB = mat('kcab', '#26364f', wear='#7a8ab0', wearamt=.35, var=.06)
TILEW = mat('tilew', '#f3f1ea', wear='#b8b4aa', wearamt=.4, var=.05); MARB = mat('marb', '#efece6', 'concrete', var=.06, grime=.15)
# outside (atlas e): night blues and purples, warm lit windows (glow, kept out of the atlas)
SKY = mat('sky', '#2b3f8e', 'flat', grime=0); SKY2 = mat('sky2', '#4a5cb8', 'flat', grime=0); SKY3 = mat('sky3', '#7a5cb0', 'flat', grime=0)
TW1 = mat('tw1', '#3c4a7e', 'concrete', var=.1, grime=.3); TW2 = mat('tw2', '#54477e', 'concrete', var=.1, grime=.3); TW3 = mat('tw3', '#2e3a66', 'concrete', var=.1, grime=.3); TW4 = mat('tw4', '#6a6a94', 'concrete', var=.1, grime=.3)
TWG = mat('twg', '#24305a', var=.06, grime=.1); ROOF = mat('roof', '#5a5a70', 'concrete', var=.15, grime=.35); TANKW = mat('tankw', '#a8703e', 'wood', wear='#d8a070', wearamt=.4, col2='#74462a')
BULB = mat('bulb', '#fff0c4', glow=6); BULBC = mat('bulbc', '#eaf4ff', glow=6); REDL = mat('redl', '#ff4a32', glow=2.5)

HX, D, H = 3.0, 4.0, 3.1
CY0 = .8
WX0, WX1, WZ0, WZ1 = -2.7, 1.25, .85, 2.85        # back window opening
DY0, DY1, DZ1 = .45, 1.4, 2.15                     # front door opening in the right wall (blender y)

# =============================================================== SHELL: slab, plank floor, walls, ceiling in section
S.group('shell')
S.box((2 * HX + .6, D + .5, .3), (0, D / 2 + .15, -.17), CONC, bev=0)
S.box((2 * HX + .6, .04, .3), (0, -.02, -.17), CUT, bev=.004)
for j in range(int(D / .2) + 1):        # wide planks running left-right, staggered joints
    y = .1 + j * .2
    if y > D: break
    x = -HX - r.uniform(0, 1.2)
    while x < HX:
        L = r.uniform(1.1, 2.2); a, b = max(x, -HX), min(x + L, HX)
        if b - a > .08: S.box((b - a - .006, .194, .03), ((a + b) / 2, y, -.015 + J(.0015)), FLOOR1 if r.random() > .45 else FLOOR2, bev=.004, seg=1)
        x += L
S.box((2 * HX + .3, .05, .05), (0, .01, -.025), WAL, bev=.008)   # nosing on the cut floor edge
for i in range(9): S.box((.12, .03, .22), (-2.8 + i * .7, -.01, -.2), STEEL, bev=.006)   # joist ends in the slab cut

def bricks_x(x0, x1, y, z0, z1, face=-1):
    """brick skin on a wall facing the room along y (face=-1: faces -y)"""
    for j in range(int((z1 - z0) / .075)):
        z = z0 + .0375 + j * .075; x = x0 - (j % 2) * .115
        while x < x1:
            a, b = max(x, x0), min(x + .225, x1); x += .23
            if b - a > .03:
                q = r.random(); m = BRICK if q > .3 else (BRICKD if q > .12 else BRICKL)
                S.box((b - a - .008, .04, .066), ((a + b) / 2, y + face * .02 + J(.003), z), m, bev=.007, seg=1)
def bricks_y(y0, y1, x, z0, z1, face=1):
    for j in range(int((z1 - z0) / .075)):
        z = z0 + .0375 + j * .075; y = y0 - (j % 2) * .115
        while y < y1:
            a, b = max(y, y0), min(y + .225, y1); y += .23
            if b - a > .03:
                q = r.random(); m = BRICK if q > .3 else (BRICKD if q > .12 else BRICKL)
                S.box((.04, b - a - .008, .066), (x + face * .02 + J(.003), (a + b) / 2, z), m, bev=.007, seg=1)
S.group('brick')
# back wall: mortar mass around the window opening, brick skin inside
for a, b, z0, z1 in ((-HX - .3, WX0, 0, H + .3), (WX1, HX + .3, 0, H + .3), (WX0, WX1, 0, WZ0), (WX0, WX1, WZ1, H + .3)):
    S.box((b - a, .3, z1 - z0), ((a + b) / 2, D + .15, (z0 + z1) / 2), MORT, bev=0)
bricks_x(-HX, WX0, D, 0, H); bricks_x(WX1, HX, D, 2.3, H); bricks_x(WX0, WX1, D, WZ1, H); bricks_x(WX0, WX1, D, 0, WZ0)
S.box((HX - WX1, .02, 2.3), ((WX1 + HX) / 2, D - .01, 1.15), MORT, bev=0)                       # behind the kitchen: tile splashback added below
for x0, x1 in ((WX0 - .14, WX0), (WX1, WX1 + .14)): S.box((x1 - x0, .06, WZ1 - WZ0 + .1), ((x0 + x1) / 2, D - .05, (WZ0 + WZ1) / 2), CONC, bev=.01)   # stone reveals
S.box((WX1 - WX0 + .3, .32, .09), ((WX0 + WX1) / 2, D - .1, WZ0 - .045), CONC, bev=.012); S.box((WX1 - WX0 + .2, .1, .16), ((WX0 + WX1) / 2, D - .05, WZ1 + .08), CONC, bev=.012)   # sill, lintel
# left wall: full brick, cut face shows the wall thickness
S.box((.3, D + .3, H + .3), (-HX - .15, D / 2 + .15, (H + .3) / 2), MORT, bev=0)
bricks_y(0, D, -HX, 0, H, 1)
S.box((.32, .04, H + .3), (-HX - .15, -.02, (H + .3) / 2), CUT, bev=.004)
for j in range(int(H / .075)): S.box((.3, .042, .066), (-HX - .15, -.022, .0375 + j * .075), BRICK if j % 3 else BRICKD, bev=.006, seg=1)
S.group('shell')
# right wall: teal plaster with the door opening, cut face
for a, b, z0, z1 in ((-.15, DY0, 0, H + .3), (DY1, D + .3, 0, H + .3), (DY0, DY1, DZ1, H + .3)):
    S.box((.26, b - a, z1 - z0), (HX + .13, (a + b) / 2, (z0 + z1) / 2), MORT, bev=0)
for a, b, z0, z1 in ((0, DY0, 0, H), (DY1, D, 0, H), (DY0, DY1, DZ1, H)):
    S.box((.02, b - a, z1 - z0), (HX - .01, (a + b) / 2, (z0 + z1) / 2), TEALW, bev=0)
S.box((.27, .04, H + .3), (HX + .13, -.02, (H + .3) / 2), CUT, bev=.004); S.box((.06, .045, H), (HX - .02, -.024, H / 2), WHITE, bev=.004)
S.box((.03, D - DY1, .12), (HX - .025, (DY1 + D) / 2, .06), WHITE, bev=.006); S.box((.03, DY0, .12), (HX - .025, DY0 / 2, .06), WHITE, bev=.006)   # skirting
for y in (DY0 - .05, DY1 + .05): S.box((.05, .1, DZ1 + .05), (HX - .03, y, (DZ1 + .05) / 2), WHITE, bev=.012)    # door casing
S.box((.05, DY1 - DY0 + .2, .1), (HX - .03, (DY0 + DY1) / 2, DZ1 + .05), WHITE, bev=.012)
for y in (DY0, DY1): S.box((.24, .03, DZ1), (HX + .12, y + (.015 if y == DY0 else -.015), DZ1 / 2), WHITE, bev=.004)   # jambs
S.box((.24, DY1 - DY0, .03), (HX + .12, (DY0 + DY1) / 2, DZ1 - .015), WHITE, bev=.004)
S.box((.28, DY1 - DY0, .02), (HX + .12, (DY0 + DY1) / 2, .01), BRASS, bev=.004)   # threshold
# ceiling: concrete slab in section, steel beams, spiral duct, sprinkler pipe
S.box((2 * HX + .6, D - CY0 + .3, .14), (0, (D + CY0) / 2 + .15, H + .07), CEIL, bev=0)
S.box((2 * HX + .6, .03, .14), (0, CY0 - .015, H + .07), CUT, bev=.004)
S.group('roof')                  # roof deck over the slab: parapet, skylight, AC unit, vent stacks, string lights
RZ = H + .14
S.box((2 * HX + .6, D - CY0 + .3, .05), (0, (D + CY0) / 2 + .15, RZ + .025), mat('tar', '#5a5466', 'concrete', var=.12, grime=.4), bev=0)
S.box((2 * HX + .6, .25, .55), (0, D + .175, RZ + .3), MORT, bev=.01); bricks_x(-HX - .3, HX + .3, D + .05, RZ + .05, RZ + .55)
for sx in (-1, 1): S.box((.25, D - CY0 + .3, .45), (sx * (HX + .175), (D + CY0) / 2 + .15, RZ + .25), MORT, bev=.01)
S.box((2 * HX + .7, .32, .06), (0, D + .175, RZ + .58), CONC, bev=.012)
with S.at(-1.6, 2.4, RZ + .05):
    S.box((1.1, .9, .25), (0, 0, .125), DSTEEL, bev=.012)
    with S.at(0, 0, .25, rx=-.25): S.box((1.0, .8, .03), (0, 0, .12), mat('skyg', '#5f8fc8', var=.05), bev=.008); [S.box((.03, .82, .04), (-.5 + q * .25, 0, .14), BLACK, bev=.006) for q in range(5)]
with S.at(1.1, 2.9, RZ + .05):
    S.box((.9, .7, .6), (0, 0, .3), ALU, bev=.03); S.cyl(.26, .04, (0, 0, .62), DSTEEL, seg=24); [S.box((.5, .02, .015), (0, 0, .645), BLACK, bev=0, rot=(0, 0, q * pi / 3)) for q in range(3)]
    for q in range(6): S.box((.86, .01, .03), (0, -.355, .1 + q * .08), DSTEEL, bev=0, seg=1)
for x, y, hh in ((2.4, 3.4, .7), (2.2, 1.6, .45), (-2.6, 3.3, .55)): S.cyl(.07, hh, (x, y, RZ + .05 + hh / 2), DSTEEL, seg=12); S.lathe([(.12, 0), (.1, .06), (0, .1)], (x, y, RZ + .05 + hh + .04), DSTEEL, 14)
for x, y in ((-.2, 3.2), (.5, 3.4)): S.box((.5, .5, .5), (x, y, RZ + .3), mat('planter', '#a8703e', 'wood', col2='#74462a'), bev=.02); [S.sph(.12, (x + J(.12), y + J(.12), RZ + .62 + J(.05)), LEAF if q % 2 else LEAF3, seg=10) for q in range(6)]
for x in (-HX + .1, HX - .1): S.cyl(.02, 1.0, (x, D - .05, RZ + 1.0), BLACK, seg=8)
S.pipe([(-HX + .1, D - .05, RZ + 1.45), (-1, D - .05, RZ + 1.3), (1, D - .05, RZ + 1.3), (HX - .1, D - .05, RZ + 1.45)], .004, BLACK, seg=4, fil=1.5)
S.group('glow')
for k in range(17): x = -HX + .3 + k * .34; S.sph(.03, (x, D - .05, RZ + 1.28 + .12 * (abs(x) / HX) ** 2 - .03), BULB, seg=8)
S.group('metal')
for y in (1.2, 2.4, 3.55):       # black I-beams across the room
    S.box((2 * HX, .16, .02), (0, y, H - .01), BLACK, bev=.004); S.box((2 * HX, .02, .26), (0, y, H - .14), BLACK, bev=.004); S.box((2 * HX, .16, .02), (0, y, H - .27), BLACK, bev=.004)
    S.dots([(x, y - .015, H - .12) for x in (-2.6, -1.3, 0, 1.3, 2.6)], .012, DSTEEL)
S.cyl(.2, D - CY0, (-1.0, (D + CY0) / 2, H - .5), ALU, 'y', 24, bev=.0)
for k in range(int((D - CY0) / .14)): S.cyl(.205, .012, (-1.0, CY0 + .07 + k * .14, H - .5), STEEL, 'y', 24, bev=0)
S.cyl(.21, .03, (-1.0, CY0 + .01, H - .5), STEEL, 'y', 24)
for y in (1.7, 3.0): S.pipe([(-1.0, y, H - .29), (-1.0, y, H - .02)], .012, DSTEEL, seg=6); S.box((.3, .1, .08), (-1.0, y, H - .72), DSTEEL, bev=.01) if False else None
S.box((.36, .08, .12), (-1.0, 3.0, H - .76), DSTEEL, bev=.01); [S.box((.3, .01, .012), (-1.0, 2.96, H - .74 + q * .025), BLACK, bev=0, seg=1) for q in range(-1, 2)]   # vent grille
S.pipe([(1.8, CY0, H - .12), (1.8, D - .05, H - .12)], .025, mat('redp', '#d0342c', wear='#f0b0a0', wearamt=.4), seg=10)
for y in (1.6, 2.9): S.cyl(.012, .06, (1.8, y, H - .17), BRASS, seg=8)
S.pipe([(2.6, CY0, H - .07), (2.6, D - .05, H - .07)], .018, STEEL, seg=8)
# track light rail over the sofa and the desk
S.box((.04, 2.4, .03), (.75, 2.2, H - .3), BLACK, bev=.006)
for y in (1.4, 2.1, 2.8):
    with S.at(.75, y, H - .32, rx=.6): S.cyl(.035, .12, (0, 0, -.07), BLACK, seg=12, r2=.045)

# =============================================================== WINDOW: black steel factory grid, no glass
S.group('window')
NC, NR = 9, 5
for i in range(NC + 1):
    x = WX0 + i * (WX1 - WX0) / NC; w = .06 if i in (0, NC, 3, 6) else .028
    S.box((w, .07 if w > .03 else .05, WZ1 - WZ0), (x, D - .02, (WZ0 + WZ1) / 2), BLACK, bev=.006)
for j in range(NR + 1):
    z = WZ0 + j * (WZ1 - WZ0) / NR; w = .06 if j in (0, NR) else .028
    S.box((WX1 - WX0, .07 if w > .03 else .05, w), ((WX0 + WX1) / 2, D - .02, z), BLACK, bev=.006)
# an opening pane (tilted out) and its latch
z0 = WZ0 + 3 * (WZ1 - WZ0) / NR
with S.at(WX0 + 4.5 * (WX1 - WX0) / NC, D + .02, z0 + .2, rx=-.35):
    S.box(((WX1 - WX0) / NC - .02, .025, .4), (0, .0, -.0), BLACK, bev=.004) if False else None
S.box((.04, .04, .1), (WX0 + 3 * (WX1 - WX0) / NC + .04, D - .07, 1.6), BRASS, bev=.008)
# radiator under the window
with S.at(-.7, D - .14, .12):
    for k in range(16): S.box((.045, .08, .55), (-.4 + k * .053, 0, .3), WHITE, bev=.014)
    S.pipe([(-.45, 0, .07), (.45, 0, .07)], .016, WHITE, seg=8); S.pipe([(-.45, 0, .55), (.45, 0, .55)], .016, WHITE, seg=8); S.cyl(.02, .05, (.48, 0, .07), BRASS, 'x', 10)

# =============================================================== OUTSIDE (atlas e): next roof with a water tower, towers, sky
S.group('far')
S.box((14, 4, .3), (0, 7.0, -.35), ROOF, bev=.02)            # the neighbour's flat roof just below the sill
S.box((14, .25, .55), (0, 5.05, -.1), mat('parap', '#7a5a52', 'concrete', var=.15, grime=.35), bev=.02)   # parapet
for k in range(9): S.box((.2, .26, .08), (-5 + k * 1.2, 5.05, .2), CONC, bev=.01)
with S.at(-1.4, 6.6, -.2):       # wooden water tower on a steel stand
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.08, .08, 1.0), (sx * .42, sy * .42, .5), DSTEEL, bev=.01)
    for z in (.35, .8): S.box((1.0, 1.0, .05), (0, 0, z), DSTEEL, bev=.01) if False else None
    S.pipe([(-.42, -.42, .1), (.42, -.42, .9)], .015, DSTEEL, seg=6); S.pipe([(.42, -.42, .1), (-.42, -.42, .9)], .015, DSTEEL, seg=6)
    S.box((1.15, 1.15, .06), (0, 0, 1.02), DSTEEL, bev=.01)
    S.lathe([(.5, 0), (.53, .5), (.55, 1.1), (.55, 1.12), (0, 1.12)], (0, 0, 1.05), TANKW, 28)
    for z in (.1, .4, .72, 1.0): S.cyl(.545 + z * .04, .03, (0, 0, 1.05 + z), DSTEEL, seg=28, bev=.004)
    S.lathe([(.62, 0), (.6, .04), (.05, .55), (0, .58)], (0, 0, 2.15), mat('tankr', '#3a3a4a', var=.1), 28); S.sph(.05, (0, 0, 2.75), DSTEEL, seg=8)
    S.pipe([(.3, .3, 0), (.3, .3, 1.05)], .04, DSTEEL, seg=8); S.box((.04, .6, 1.6), (.6, -.1, 1.6), DSTEEL, bev=.005) if False else None
for x, y, w in ((1.2, 6.2, .9), (2.6, 7.4, .7), (-3.4, 6.0, .6)):   # rooftop AC boxes, vents
    S.box((w, .6, .45), (x, y, .05), ALU, bev=.03); S.cyl(.18, .03, (x, y - .31, .05), DSTEEL, 'y', 16)
    for q in range(4): S.box((w * .8, .01, .02), (x, y - .305, -.1 + q * .1), DSTEEL, bev=0, seg=1)
S.pipe([(-4.5, 5.4, .02), (-2.2, 5.4, .02), (-2.2, 6.0, .02)], .05, ALU, seg=8)
TOWERS = []
rt = random.Random(4)
for k in range(26):            # three bands of towers: near, mid, far; generic boxes with setbacks and crowns
    band = k % 3; y = (10, 15, 22)[band] + rt.uniform(-1, 1); x = -11 + (k // 3) * 2.6 + rt.uniform(-.8, .8) + band * .9
    w = rt.uniform(1.0, 2.0) * (1 + band * .3); h = rt.uniform(3.5, 8.5) * (1 + band * .35); TOWERS.append((x, y, w, h, band))
for x, y, w, h, band in TOWERS:
    m = (TW1, TW2, TW3, TW4)[rt.randrange(4)]; z0 = -3.0
    S.box((w, w * .8, h), (x, y, z0 + h / 2), m, bev=.03)
    if rt.random() < .6:      # setback tiers
        S.box((w * .72, w * .6, h * .18), (x, y, z0 + h + h * .09), m, bev=.03)
        if rt.random() < .5: S.box((w * .4, w * .35, h * .12), (x, y, z0 + h * 1.24), m, bev=.03)
        if rt.random() < .35: S.cyl(.03, h * .25, (x, y, z0 + h * 1.3 + h * .12), DSTEEL, seg=6)
    for q in range(int(h / .7)): S.box((w + .01, .02, .06), (x, y - w * .4 - .005, z0 + .5 + q * .7), TWG, bev=0, seg=1)   # floor bands
TOWERS2 = TOWERS
S.grid(lambda u, v: (-40 + 80 * u, 34 + 3 * math.sin(u * pi), -6 + v * 30), 10, 8, [SKY, SKY2, SKY3], lambda u, v: 2 if v < .14 else (1 if v < .32 else 0))
S.group('glow')
for x, y, w, h, band in TOWERS:     # lit windows (warm and cool), each a small quad on the tower's front
    nx = max(2, int(w / .32)); nz = int(h / .7)
    for q in range(nz):
        for i in range(nx):
            if rt.random() < .42: S.box((.13, .02, .2), (x - w / 2 + (i + .5) * w / nx, y - w * .4 - .02, -3.0 + .82 + q * .7), BULB if rt.random() < .75 else BULBC, bev=0)
for k in range(70): S.sph(.04 + rt.random() * .04, (rt.uniform(-30, 30), 33, 8 + rt.random() * 14), BULBC, seg=6)   # stars
S.sph(.9, (9, 32.5, 13), BULBC, seg=20)          # moon
S.group('glowr')
for x, y, w, h, band in TOWERS:
    if h > 7: S.sph(.06, (x, y, -3 + h + .05), REDL, seg=8)

# =============================================================== DESK: long walnut top on black steel frames, screens facing the camera
S.group('desk')
DX0, DX1, DY_0, DY_1, DT = -2.65, -.25, 2.85, 3.6, .76
S.box((DX1 - DX0, DY_1 - DY_0, .05), ((DX0 + DX1) / 2, (DY_0 + DY_1) / 2, DT - .025), WAL, bev=.01)
for x in (DX0 + .08, DX1 - .08, (DX0 + DX1) / 2):
    S.box((.05, DY_1 - DY_0 - .1, .04), (x, (DY_0 + DY_1) / 2, DT - .07), BLACK, bev=.008)
    for y in (DY_0 + .08, DY_1 - .08): S.box((.04, .04, DT - .09), (x, y, (DT - .09) / 2), BLACK, bev=.008)
    S.box((.05, DY_1 - DY_0 - .1, .04), (x, (DY_0 + DY_1) / 2, .03), BLACK, bev=.008)
S.box((DX1 - DX0 - .3, .3, .1), ((DX0 + DX1) / 2, DY_1 - .2, DT - .12), DSTEEL, bev=.01)        # cable tray
for k in range(5): S.pipe([((DX0 + DX1) / 2 - .8 + k * .4, DY_1 - .2, DT - .18), ((DX0 + DX1) / 2 - .8 + k * .4 + J(.1), DY_1 - .1, .02)], .008, (BLACK, CANS[1], BLACK, CANS[0], BLACK)[k], seg=6, fil=.2)
def monitor_big(x, y, z, w=.9, h=.52):
    S.box((.32, .2, .015), (x, y + .02, z + .008), BLACK, bev=.005); S.box((.06, .04, .36), (x, y + .08, z + .19), DSTEEL, bev=.01)
    S.box((w, .035, h), (x, y + .04, z + .2 + h / 2), BLACK, bev=.01); S.box((w - .04, .004, h - .04), (x, y + .021, z + .2 + h / 2 + .003), SCR, bev=0, seg=1)
    S.box((.04, .004, .008), (x + w / 2 - .05, y + .02, z + .21), GRNL, bev=0, seg=1)
def laptop(x, y, z, a=0, sc_=SCRL):
    with S.at(x, y, z, rz=a):
        S.box((.36, .25, .018), (0, 0, .009), ALU, bev=.006)
        for i in range(12):
            for j in range(4): S.box((.022, .022, .004), (-.14 + i * .0255, -.01 + j * .025, .019), BLACK, bev=.002, seg=1)
        S.box((.11, .06, .002), (0, -.085, .0185), DSTEEL, bev=.001, seg=1)
        with S.at(0, .118, .016, rx=-.26):
            S.box((.36, .012, .24), (0, .006, .12), ALU, bev=.006); S.box((.33, .002, .21), (0, -.001, .125), sc_, bev=0, seg=1)
def usb(x, y, z, a, m):
    with S.at(x, y, z, rz=a): S.box((.055, .02, .009), (0, 0, .0045), m, bev=.003); S.box((.014, .012, .005), (.034, 0, .0045), CHROME, bev=.001)
def hwallet(x, y, z, a, m, scr=True):
    with S.at(x, y, z, rz=a):
        S.box((.075, .04, .012), (0, 0, .006), m, bev=.004)
        if scr: S.box((.04, .025, .002), (-.01, 0, .0125), SCR, bev=0, seg=1); S.cyl(.007, .003, (.024, 0, .013), STEEL, seg=8)
monitor_big(-1.45, 3.33, DT)
laptop(-2.22, 3.04, DT, .0); laptop(-.70, 3.04, DT, .0)
# keyboard, mouse, mug, cans, sticky notes, desk lamp, phone, drives, router, notebook
with S.at(-1.45, 3.0, DT):
    S.box((.44, .14, .018), (0, 0, .009), PLAS, bev=.006)
    for i in range(14):
        for j in range(4): S.box((.025, .025, .01), (-.2 + i * .031, -.045 + j * .031, .021), (BLACK if (i + j) % 7 else CLP), bev=.003, seg=1)
    S.sph(.03, (.3, .0, .008), PLAS, sc=(.7, 1, .5), seg=10); S.box((.26, .22, .003), (.3, 0, .0015), mat('mpad', '#8a3ab8', var=.05), bev=.001, seg=1)
def mug(x, y, z, k=0):
    with S.at(x, y, z, rz=J(pi)):
        S.lathe([(0, 0), (.036, 0), (.04, .095), (.036, .095), (.032, .01), (0, .01)], (0, 0, 0), MUGS[k % 5], 18); S.cyl(.034, .004, (0, 0, .08), COFFEE, seg=14, bev=0)
        S.pipe([(.036, 0, .075), (.065, 0, .07), (.065, 0, .03), (.036, 0, .025)], .007, MUGS[k % 5], seg=6, fil=.02)
def can(x, y, z, k, lying=False):
    if lying: S.cyl(.032, .12, (x, y, z + .032), CANS[k % 4], 'x', 14, bev=.006, rot=(0, pi / 2, J(pi)))
    else: S.cyl(.032, .12, (x, y, z + .06), CANS[k % 4], seg=14, bev=.006); S.cyl(.026, .005, (x, y, z + .121), ALU, seg=12, bev=0)
mug(-2.52, 2.98, DT, 0); can(-.36, 3.1, DT, 0); can(-.42, 3.3, DT, 2); can(-2.0, 3.45, DT, 1); can(-1.95, 2.95, DT, 3, True)
S.group('props')
for k in range(4): S.box((.07, .004, .07), (-1.45 - .38 + k * .25, 3.335, DT + .22 + .52 + .01 * (k % 2)), mat('sticky%d' % (k % 3), ('#ffe45a', '#ff9ec4', '#9ee8ff')[k % 3], 'flat', grime=0), bev=0, seg=1, rot=(0, J(.2), 0))   # notes on the monitor top edge
# the pile: hardware wallets and USB sticks spilling from a little tray
with S.at(-1.02, 2.98, DT):
    S.box((.22, .15, .02), (0, 0, .01), WAL, bev=.006); S.box((.2, .13, .004), (0, 0, .021), mat('felt', '#2a6a4a', 'cloth', var=.05), bev=0)
    cols = [BLACK, mat('hwo', '#ec7a2a', wear='#ffffff'), mat('hwb', '#2a6fe8', wear='#ffffff'), CHROME, BLACK, mat('hwg', '#2ad06a', wear='#ffffff')]
    for k in range(9): hwallet(J(.06), J(.04), .022 + (k // 3) * .013, J(pi), cols[k % 6], k % 2 == 0)
    for k in range(7): usb(.14 + J(.05), J(.07), .002 + (k % 3) * .01, J(pi), cols[(k + 2) % 6])
    for k in range(3): usb(-.15 + J(.03), .05 + J(.04), .002, J(pi), cols[k])
with S.at(-2.55, 3.45, DT):    # desk lamp (arm lamp)
    S.cyl(.07, .02, (0, 0, .01), BLACK, seg=18); S.pipe([(0, 0, .02), (.05, .02, .3), (.22, -.05, .45)], .009, BLACK, seg=6, fil=.02)
    with S.at(.24, -.07, .43, rx=.7): S.lathe([(.02, 0), (.04, .02), (.07, .1), (.068, .1)], (0, 0, -.1), BLACK, 18)
S.group('glow'); S.sph(.025, (-2.55 + .24, 3.45 - .12, DT + .37), BULB, seg=8); S.group('props')
with S.at(-.45, 3.42, DT):     # router with LEDs and aerials, external drives stack
    S.box((.2, .12, .035), (0, 0, .018), BLACK, bev=.008); [S.box((.008, .004, .006), (-.07 + q * .025, -.061, .025), GRNL, bev=0, seg=1) for q in range(6)]
    for sx in (-1, 1): S.cyl(.006, .16, (sx * .08, .05, .1), BLACK, seg=6, rot=(0, sx * .2, 0))
    for q in range(3): S.box((.12, .08, .025), (-.24, .0, .013 + q * .027), (BLACK, DSTEEL, mat('hdd', '#d0342c', wear='#ffffff'))[q], bev=.006)
with S.at(-1.9, 2.98, DT):     # phone, notebook, pen
    S.box((.075, .15, .009), (0, 0, .005), BLACK, bev=.005, rot=(0, 0, .3)); S.box((.068, .14, .002), (0, 0, .0095), SCR, bev=0, rot=(0, 0, .3))
with S.at(-2.62 + .32, 3.02, DT): S.box((.15, .21, .012), (0, 0, .006), mat('nb', '#2a2c34', var=.05), bev=.004, rot=(0, 0, -.2)); S.box((.14, .2, .002), (0, 0, .0125), PAPER, bev=0, rot=(0, 0, -.2))
with S.at(-.95, 3.48, DT):     # a little stack of books and a succulent
    for q in range(4): S.box((.24, .17, .035), (J(.01), J(.01), .018 + q * .036), BOOKS[q + 2], bev=.006, rot=(0, 0, J(.15)))
    S.lathe([(.04, 0), (.05, .07), (.052, .075)], (0, 0, .145), POTT, 14); [S.sph(.025, (J(.02), J(.02), .23 + q * .01), LEAF3, sc=(1, .6, 1.3), seg=8) for q in range(4)]
# gaming chair pulled out in front of the desk (sitter faces the desk)
def gchair(x, y, rz, col=CLK, acc=CLR):
    with S.at(x, y, 0, rz=rz):
        for k in range(5):
            a = k * math.tau / 5 + .3; S.pipe([(0, 0, .1), (.3 * math.cos(a), .3 * math.sin(a), .07)], .02, BLACK, seg=8, fil=0); S.sph(.03, (.32 * math.cos(a), .32 * math.sin(a), .03), RUB, seg=8)
        S.cyl(.05, .08, (0, 0, .1), BLACK, seg=12); S.cyl(.024, .3, (0, 0, .29), CHROME, seg=10); S.box((.26, .22, .05), (0, 0, .43), BLACK, bev=.015)
        S.box((.54, .52, .09), (0, .02, .49), col, bev=.035, seg=3)
        for sx in (-1, 1): S.box((.08, .5, .1), (sx * .25, .02, .53), acc, bev=.035, seg=3)
        with S.at(0, -.28, .95, rx=-.12):
            S.box((.5, .1, .8), (0, 0, 0), col, bev=.04, seg=3); S.box((.14, .102, .7), (0, 0, 0), acc, bev=.03, seg=3)
            for sx in (-1, 1): S.box((.1, .14, .7), (sx * .24, .02, -.02), col, bev=.04, seg=3)
            S.box((.26, .08, .12), (0, .08, .28), acc, bev=.04, seg=3)
        for sx in (-1, 1): S.box((.04, .04, .2), (sx * .29, .02, .62), BLACK, bev=.01); S.box((.08, .26, .04), (sx * .29, .04, .73), BLACK, bev=.015)
S.group('desk')
gchair(-1.2, 2.25, -.3)
# =============================================================== COIN BOX half under the desk's right end
S.group('props')
GC = [GOLD, GOLDD, GOLD]
with S.at(-.58, 2.86, 0, rz=-.12):
    w, d, h = .44, .36, .26
    S.box((w, .012, h), (0, -d / 2, h / 2), CARD, bev=.004); S.box((w, .012, h), (0, d / 2, h / 2), CARD, bev=.004)
    for sx in (-1, 1): S.box((.012, d, h), (sx * w / 2, 0, h / 2), CARD, bev=.004)
    S.box((w, d, .01), (0, 0, .005), CARD, bev=.002)
    S.box((w, .012, .16), (0, -d / 2 - .07, h + .03), CARD, bev=.003, rot=(-1.1, 0, 0)); S.box((.012, d, .14), (-w / 2 - .06, 0, h + .03), CARD, bev=.003, rot=(0, .95, 0))   # open flaps
    S.box((.012, d, .14), (w / 2 + .055, 0, h + .02), CARD, bev=.003, rot=(0, -1.0, 0))
    S.box((w * .5, .004, .07), (.0, -d / 2 - .007, h * .55), mat('label', '#f4f0e4', 'flat', grime=.15), bev=0); S.box((w * .3, .003, .01), (0, -d / 2 - .01, h * .58), INK, bev=0)
    S.box((w + .01, .1, .003), (0, d / 2 - .05, h - .002), TAPE, bev=0) if False else None
    S.box((w - .03, d - .03, .2), (0, 0, .1), GOLDD, bev=.01)                       # the coin mass under the top layer
    for k in range(70):    # heaped top layer of coins
        u, v = J(w / 2 - .04), J(d / 2 - .04); hh = .2 + .1 * (1 - (u / (w / 2)) ** 2) * (1 - (v / (d / 2)) ** 2) + J(.01)
        S.cyl(.024, .006, (u, v, hh), GC[k % 3], seg=14, bev=.002, rot=(J(.5), J(.5), 0))
    for k in range(6): S.cyl(.024, .025 + .006 * k, (-.08 + k * .035, -.05, .3 + .003 * k), GOLD, seg=14, bev=.002) if k < 3 else None   # little stacks
for k in range(9):         # spilled coins rolling out toward the camera
    S.cyl(.024, .006, (-.6 + J(.35), 2.55 - r.random() * .4, .004), GC[k % 3], seg=14, bev=.002, rot=(J(.1), J(.1), 0))
S.cyl(.024, .006, (-.35, 2.4, .024), GOLD, seg=14, bev=.002, rot=(pi / 2, 0, .4))     # one on its edge

# =============================================================== RECORDING CORNER (left wall, front)
S.group('rec')
with S.at(-HX + .03, 0, 0):    # acoustic foam panels (pyramids) on the brick, in two colours
    for i in range(3):
        for j in range(2):
            y0, z0 = 1.15 + i * .52, 1.05 + j * .52
            S.box((.03, .5, .5), (.015, y0, z0), CLFOAM2, bev=.006)
            for p in range(4):
                for q in range(4): S.box((.1, .1, .05), (.05, y0 - .18 + p * .12, z0 - .18 + q * .12), CLFOAM if (p + q + i + j) % 2 else CLFOAM2, bev=.0, taper=.15, rot=(0, pi / 2, 0))
# neon squiggle (no words) on a clear acrylic backer, with its glow
with S.at(-HX + .04, 1.9, 2.05):
    S.dots([(.0, y, z) for y in (-.38, .38) for z in (-.15, .15)], .012, CHROME, axis='x')
    pts = [(.03, -.4 + k * .04, .12 * math.sin(k * .9) + .04 * math.cos(k * 2.1)) for k in range(21)]
    S.pipe(pts, .017, NEON, seg=8, fil=.05)
    S.pipe([(.03, -.3, -.16), (.03, -.1, -.08), (.03, .1, -.17), (.03, .32, -.09)], .015, NEON2, seg=8, fil=.06)
    S.sph(.03, (.03, .38, .14), NEON2, seg=10); S.pipe([(.01, .4, -.22), (.01, .4, -1.2), (.01, .2, -1.95)], .004, BLACK, seg=4, fil=.2)
# gold chain on a hook (big curb links)
with S.at(-HX + .04, .85, 1.62):
    S.cyl(.012, .06, (.03, 0, 0), BRASS, 'x', 10); S.sph(.016, (.065, 0, 0), BRASS, seg=8)
    for k in range(24):        # curb links hanging in a U from the hook, alternating planes
        t = k / 23; yy = -.15 * math.cos(pi * t); zz = -.4 * math.sin(pi * t); ty, tz = .15 * pi * math.sin(pi * t), -.4 * pi * math.cos(pi * t)
        tl = math.hypot(ty, tz); ty, tz = ty / tl, tz / tl
        u = (0, ty, tz); v = (1, 0, 0) if k % 2 else (0, -tz, ty)
        S.pipe([(.05 + .022 * u[0] * math.cos(a) + .011 * v[0] * math.sin(a), yy + .022 * u[1] * math.cos(a) + .011 * v[1] * math.sin(a), zz + .022 * u[2] * math.cos(a) + .011 * v[2] * math.sin(a)) for a in [q * math.tau / 8 for q in range(8)]], .005, GOLD, seg=6, fil=.006, closed=True)
    with S.at(.06, 0, -.45):   # medallion pendant
        S.cyl(.045, .012, (0, 0, 0), GOLD, 'x', 20, bev=.004); S.cyl(.03, .006, (.008, 0, 0), GOLDD, 'x', 6, bev=.002)
# mic on a stand with pop filter, cable to an interface on a little desk
with S.at(-2.1, 1.62, 0):
    for k in range(3): a = k * math.tau / 3 + .5; S.pipe([(0, 0, .3), (.32 * math.cos(a), .32 * math.sin(a), .01)], .01, BLACK, seg=6, fil=0); S.sph(.016, (.32 * math.cos(a), .32 * math.sin(a), .012), RUB, seg=6)
    S.cyl(.014, 1.15, (0, 0, .85), BLACK, seg=8); S.cyl(.025, .05, (0, 0, 1.42), BLACK, seg=10)
    S.pipe([(0, 0, 1.44), (.08, -.1, 1.47), (.12, -.14, 1.47)], .01, BLACK, seg=6, fil=.05)
    with S.at(.12, -.14, 1.47, rz=.68, sc=1.4):    # large-diaphragm mic in a shock mount, pointing toward the rapper's mouth
        S.lathe([(0, -.09), (.025, -.085), (.03, -.06), (.03, .04), (.028, .06), (0, .07)], (0, 0, 0), mat('mic', '#3a3a44', wear='#a0a0aa', var=.05), 16)
        S.lathe([(.031, 0), (.034, .002), (.034, .055), (.031, .06)], (0, 0, -.005), mat('micg', '#c8ccd4', wear='#ffffff', var=.06), 16)
        S.cyl(.05, .006, (0, 0, -.02), BLACK, seg=18, bev=.002); S.cyl(.05, .006, (0, 0, .04), BLACK, seg=18, bev=.002)
        S.lathe([(.06, -.003), (.065, 0), (.065, .006), (.06, .009)], (0, .14, .0), BLACK, 22, rot=(pi / 2, 0, 0))   # pop filter ring
        S.grid(lambda u, v: (.06 * v * math.cos(u * math.tau), .143, .06 * v * math.sin(u * math.tau) + .003), 16, 3, CLMESH)
        S.pipe([(0, .02, -.04), (0, .09, -.06), (0, .14, -.06)], .004, BLACK, seg=5, fil=.03)
S.pipe([(-2.1, 1.62, .4), (-2.25, 1.85, .05), (-2.55, 2.3, .01), (-2.7, 2.55, .45)], .006, BLACK, seg=5, fil=.2)
with S.at(-2.65, 2.55, 0):     # small side table with an audio interface, headphones, notebook of lyrics
    S.box((.42, .42, .03), (0, 0, .58), WAL, bev=.008)
    for sx in (-1, 1):
        for sy in (-1, 1): S.cyl(.016, .57, (sx * .17, sy * .17, .285), BLACK, seg=8)
    S.box((.42, .42, .02), (0, 0, .2), WAL, bev=.006)
    S.box((.2, .12, .05), (0, -.06, .62), mat('ifc', '#d0302c', wear='#ffb0a0'), bev=.01); [S.cyl(.014, .012, (-.06 + q * .06, -.12, .63), BLACK, 'y', 10) for q in range(3)]
    S.pipe([(-.12, .1, .62), (-.12, .1, .72), (0, .1, .78), (.12, .1, .72), (.12, .1, .62)], .01, BLACK, seg=6, fil=.06); [S.cyl(.045, .04, (sx * .12, .1, .63), PLAS, 'z', 14, bev=.01) for sx in (-1, 1)]
    S.box((.16, .22, .01), (.12, -.05, .6), PAPER, bev=.002, rot=(0, 0, .3)); S.box((.4, .3, .25), (0, 0, .33), mat('vinyl', '#2a2c34', var=.05), bev=.008) if False else None
    for q in range(8): S.box((.31, .006, .31), (.0, -.15 + q * .018, .38), BOOKS[q], bev=.002)   # records on the lower shelf
with S.at(-2.62, .75, 0):      # ring light on a tripod aimed at the rapper
    for k in range(3): a = k * math.tau / 3 + .2; S.pipe([(0, 0, .45), (.28 * math.cos(a), .28 * math.sin(a), .01)], .009, BLACK, seg=6, fil=0)
    S.cyl(.012, 1.1, (0, 0, .95), BLACK, seg=8)
    with S.at(0, 0, 1.55, rz=2.74):
        S.lathe([(.2, -.02), (.25, -.02), (.25, .02), (.2, .02)], (0, 0, 0), BLACK, 32, rot=(pi / 2, 0, 0))
        S.lathe([(.205, .021), (.245, .021), (.245, .026), (.205, .026)], (0, 0, 0), RINGW, 32, rot=(pi / 2, 0, 0))
        S.box((.07, .01, .14), (0, -.01, 0), BLACK, bev=.004); S.box((.06, .004, .12), (0, -.016, 0), SCR, bev=0)   # phone holder
with S.at(-2.75, 2.95, 0):      # studio monitor on a stand
    S.cyl(.12, .02, (0, 0, .01), BLACK, seg=16); S.cyl(.02, .8, (0, 0, .41), BLACK, seg=8); S.box((.2, .2, .02), (0, 0, .82), BLACK, bev=.005)
    S.box((.18, .22, .3), (0, 0, .98), mat('spk', '#2a2c34', wear='#80848e'), bev=.02); S.cyl(.065, .01, (.0, -.111, .94), mat('cone', '#f0b43a', var=.05), 'y', 18); S.cyl(.025, .01, (0, -.111, 1.07), CHROME, 'y', 12)

# =============================================================== SOFA, COFFEE TABLE, RUG, FLOOR LAMP, CAT TREE, PLANTS
S.group('cloth')
def sofa(w=2.0, d=.92):
    """seat faces -y (front at local y 0), x -w/2..w/2"""
    S.box((w - .1, d - .1, .2), (0, d / 2, .2), CLTD, bev=.03, seg=3)
    for sx in (-1, 1): S.box((.2, d, .6), (sx * (w / 2 - .1), d / 2, .32), CLT, bev=.07, seg=4); S.box((.22, d + .02, .06), (sx * (w / 2 - .1), d / 2, .6), CLT, bev=.03, seg=3)
    S.box((w - .02, .22, .78), (0, d - .11, .43), CLT, bev=.07, seg=4)
    for k in range(3): S.box(((w - .4) / 3 - .015, d - .3, .15), (-(w - .4) / 3 + k * (w - .4) / 3, (d - .3) / 2 + .02, .385), CLT, bev=.06, seg=4)
    for k in range(3): S.box(((w - .4) / 3 - .02, .18, .44), (-(w - .4) / 3 + k * (w - .4) / 3, d - .3, .68), CLT, bev=.07, seg=4, rot=(.18, 0, 0))
    for sx in (-1, 1):
        for sy in (.06, d - .06): S.cyl(.025, .1, (sx * (w / 2 - .06), sy, .05), BRASS, seg=10, r2=.018)
    S.box((.36, .14, .34), (-.62, d - .44, .64), CLM, bev=.08, seg=4, rot=(-.25, 0, .3)); S.box((.32, .13, .3), (.62, d - .44, .62), CLP, bev=.08, seg=4, rot=(-.3, 0, -.25)); S.box((.3, .12, .3), (.3, d - .46, .6), CLO, bev=.07, seg=4, rot=(-.3, 0, .1))
    # knitted throw over the left arm
    S.grid(lambda u, v: (-w / 2 + .1 + (v - .5) * .26 * 0 + (-.12 + .24 * u) * 0 - .02 + (u - .5) * .3, .1 + v * .6, .64 + .03 * math.sin(v * pi) - (abs(u - .5) > .35) * (abs(u - .5) - .35) * 2.6 + .01 * math.sin(v * 19)), 12, 10, [CLM, CLW], lambda u, v: int(v * 10) % 3 == 0)
with S.at(.75, 1.38, 0): sofa()
S.box((2.6, 1.7, .012), (.75, 1.2, .006), CLRUG, bev=.004)    # rug with a bold border pattern
for k, (ww, dd, c) in enumerate(((2.44, 1.54, CLRUG2), (2.36, 1.46, CLRUG), (2.0, 1.1, CLRUG3), (1.92, 1.02, CLRUG))): S.box((ww, dd, .004), (.75, 1.2, .014 + k * .001), c, bev=0)
for k in range(5): S.box((.12, .12, .004), (-.05 + k * .4, 1.2, .02), CLRUG2, bev=0, rot=(0, 0, pi / 4))
S.group('desk')
with S.at(.75, .8, 0):        # coffee table: walnut top on hairpin legs, with a magazine, pizza box, candle, remote, bowl of keys
    S.box((1.1, .55, .04), (0, 0, .4), WAL, bev=.012)
    for sx in (-1, 1):
        for sy in (-1, 1): S.pipe([(sx * .48, sy * .22, .38), (sx * .44, sy * .18, .02), (sx * .48, sy * .14, .38)], .007, BLACK, seg=6, fil=.03)
S.group('props')
with S.at(.75, .8, .42):
    S.box((.36, .36, .045), (-.25, .02, .022), mat('pizza', '#f2ece0', wear='#c8b890', wearamt=.4), bev=.006, rot=(0, 0, .2)); S.box((.34, .006, .05), (-.25 + .03, .2, .07), mat('pizza', '#f2ece0'), bev=.004, rot=(-1.2, 0, .2)) if False else None
    S.box((.12, .06, .004), (-.26, .02, .047), mat('pzl', '#d0342c', 'flat', grime=0), bev=0, rot=(0, 0, .2))
    S.box((.22, .28, .006), (.22, -.04, .003), mat('mag', '#e8508a', var=.05), bev=.002, rot=(0, 0, -.3)); S.box((.2, .12, .002), (.22, -.04, .0065), mat('magp', '#ffe45a', 'flat', grime=0), bev=0, rot=(0, 0, -.3))
    S.cyl(.04, .09, (.42, .12, .045), mat('cand', '#f4efe2', var=.03), seg=14); S.cyl(.042, .02, (.42, .12, .01), BRASS, seg=14)
    S.box((.15, .04, .018), (.05, .17, .009), BLACK, bev=.006, rot=(0, 0, .6))
    S.lathe([(0, 0), (.07, .0), (.1, .05), (.095, .05), (.065, .008), (0, .008)], (.08, -.12, 0), mat('bowl', '#2a6fe8', wear='#ffffff'), 18)
    mug(-.05, -.18, 0, 3)
S.group('glow'); S.sph(.008, (.75 + .42, .8 + .12, .42 + .1), BULB, seg=6); S.group('props')
with S.at(2.1, 2.05, 0):      # arc floor lamp behind the sofa's right end
    S.cyl(.15, .04, (0, 0, .02), MARB, seg=24); S.pipe([(0, 0, .04), (0, 0, 1.4), (-.3, -.1, 1.95), (-.85, -.25, 1.95), (-1.05, -.3, 1.8)], .014, BRASS, seg=8, fil=.5)
    S.lathe([(.02, 0), (.05, .02), (.15, .14), (.148, .14)], (-1.05, -.3, 1.64), BRASS, 20)
S.group('glow'); S.sph(.05, (2.1 - 1.05, 2.05 - .3, 1.7), BULB, seg=10); S.group('props')
def plant(x, y, s=1.0, pot=POT, kind=0):
    with S.at(x, y, 0, sc=s):
        S.lathe([(0, 0), (.15, 0), (.19, .45), (.2, .47), (.17, .47), (.0, .44)], (0, 0, 0), pot, 22); S.cyl(.165, .02, (0, 0, .43), SOIL, seg=18)
        if kind == 0:     # fiddle-leaf fig: a trunk with big leaves up top
            S.pipe([(0, 0, .44), (.02, .01, 1.0), (-.03, .0, 1.5), (0, .02, 1.9)], .02, mat('trunk', '#7a5434', 'wood', col2='#54361e'), seg=8, fil=.2)
            for k in range(30):
                a = k * 2.4 + J(.3); h_ = .95 + (k / 30) * 1.05 + J(.06); rr = .1 + .22 * math.sin(pi * k / 30)
                p = (rr * math.cos(a), rr * math.sin(a), h_)
                S.pipe([(0, 0, h_ - .05), p], .006, LEAF2, seg=5)
                with S.at(*p, rz=a - pi / 2, rx=-.4 + J(.3)):
                    S.grid(lambda u, v: ((u - .5) * .2 * math.sin(v * pi * .9 + .2) * 1.3, v * .26, .03 * math.sin(v * pi) - .04 * v * v + .02 * (u - .5) ** 2), 4, 6, LEAF if k % 3 else LEAF3)
        elif kind == 1:   # snake plant
            for k in range(16):
                a = k * 2.4; rr = .03 + .07 * r.random(); h_ = .45 + .5 * r.random()
                with S.at(rr * math.cos(a), rr * math.sin(a), .44, rz=a, ry=J(.2)):
                    S.grid(lambda u, v: ((u - .5) * .07 * (1 - v * .7), .02 * math.sin(u * pi), v * h_), 3, 6, LEAF2 if k % 2 else LEAF3)
        else:             # monstera bush
            for k in range(14):
                a = k * 2.4 + J(.3); rr = .25 + J(.08); h_ = .7 + J(.2)
                S.pipe([(0, 0, .44), (rr * .5 * math.cos(a), rr * .5 * math.sin(a), h_), (rr * math.cos(a), rr * math.sin(a), h_ - .05)], .006, LEAF2, seg=5, fil=.1)
                with S.at(rr * math.cos(a), rr * math.sin(a), h_ - .05, rz=a - pi / 2, rx=-.9 + J(.3)):
                    S.grid(lambda u, v: ((u - .5) * .3 * math.sin(v * pi), v * .3, .04 * math.sin(v * pi) - .05 * (u - .5) ** 2 * 4), 6, 6, LEAF if k % 2 else LEAF2)
plant(.2, 3.62, 1.0, POTB, 0); plant(-2.72, .45, .75, POTT, 2); plant(1.85, 2.35, .8, POT, 1)
with S.at(-.3, CY0 + .4, H - .02):      # hanging plant in a macrame cradle over the front left
    for k in range(3): a = k * math.tau / 3; S.pipe([(0, 0, 0), (.1 * math.cos(a), .1 * math.sin(a), -.6)], .004, CLW, seg=4)
    S.lathe([(0, 0), (.1, 0), (.12, .14), (0, .12)], (0, 0, -.72), POTT, 16)
    for k in range(10): a = k * .63; S.pipe([(.06 * math.cos(a), .06 * math.sin(a), -.58), (.16 * math.cos(a), .16 * math.sin(a), -.7), (.18 * math.cos(a), .18 * math.sin(a), -.95 - .2 * (k % 3))], .006, LEAF2, seg=4, fil=.08)
    for k in range(40): a = k * .63 * 1.3; t = (k % 4) / 4; S.sph(.025, ((.08 + .1 * t) * math.cos(a % math.tau), (.08 + .1 * t) * math.sin(a % math.tau), -.62 - t * .4), LEAF3 if k % 2 else LEAF, sc=(1, .4, 1.2), seg=6)
# cat tree: sisal posts, carpeted platforms, a hammock and a dangling toy
with S.at(1.05, 3.5, 0):
    S.box((.6, .5, .05), (0, 0, .025), CLCARP, bev=.015)
    for x, y, h in ((-.18, -.1, .7), (.18, .12, 1.15), (-.15, .14, 1.5)): S.cyl(.05, h, (x, y, h / 2 + .05), CLSISAL, seg=14, bev=.01)
    S.box((.42, .34, .04), (-.1, -.05, .72), CLCARP, bev=.015); S.box((.4, .36, .04), (.12, .08, 1.17), CLCARP, bev=.015)
    S.cyl(.2, .05, (-.12, .1, 1.53), CLCARP, seg=20, bev=.015); S.lathe([(.2, 0), (.21, .08), (.19, .1)], (-.12, .1, 1.55), CLCARP, 20)
    S.box((.34, .28, .3), (.1, .02, .38), CLCARP, bev=.04, seg=3); S.cyl(.08, .01, (.1, -.12, .38), mat('hole', '#4a4038', 'cloth'), 'y', 18, bev=0)   # cubby with a hole
    S.pipe([(.25, -.05, .7), (.25, -.05, .5)], .003, CLW, seg=4); S.sph(.03, (.25, -.05, .48), CLP, seg=10)
    S.grid(lambda u, v: (-.3 + u * .3, -.12 + v * .22, .95 - .07 * math.sin(u * pi)), 8, 4, CLM)   # hammock
# kitchen: dark navy units, white tile splashback, marble top, open shelves on the brick, fridge
S.group('kitchen')
def unit(x0, x1, y0, y1, h=.9, along='x'):
    S.box((x1 - x0, y1 - y0, h - .1), ((x0 + x1) / 2, (y0 + y1) / 2, (h - .1) / 2 + .1), KCAB, bev=.01)
    S.box((x1 - x0 - .04, y1 - y0 - .04, .1), ((x0 + x1) / 2, (y0 + y1) / 2, .05), BLACK, bev=.006)
    S.box((x1 - x0 + .03, y1 - y0 + .03, .04), ((x0 + x1) / 2, (y0 + y1) / 2, h + .02), MARB, bev=.008)
    if along == 'x':
        n = max(1, round((x1 - x0) / .5))
        for k in range(n):
            xc = x0 + (k + .5) * (x1 - x0) / n; S.box(((x1 - x0) / n - .02, .012, h - .16), (xc, y0 - .006, (h - .1) / 2 + .1), KCAB, bev=.006)
            S.box((.14, .02, .02), (xc, y0 - .02, h - .12), BRASS, bev=.008)
    else:
        n = max(1, round((y1 - y0) / .5))
        for k in range(n):
            yc = y0 + (k + .5) * (y1 - y0) / n; S.box((.012, (y1 - y0) / n - .02, h - .16), (x0 - .006, yc, (h - .1) / 2 + .1), KCAB, bev=.006)
            S.box((.02, .14, .02), (x0 - .02, yc, h - .12), BRASS, bev=.008)
unit(1.45, HX, 3.38, D - .02); unit(2.38, HX, 3.1, 3.38, along='y')
for i in range(int((HX - 1.45) / .15)):       # metro tile splashback
    for j in range(8): S.box((.145, .015, .072), (1.45 + .075 + i * .15 + (j % 2) * .075 * 0, D - .03, .96 + .0375 + j * .075), TILEW, bev=.006, seg=1)
for z in (1.75, 2.15):       # open shelves on black brackets
    S.box((HX - 1.5, .26, .04), ((1.5 + HX) / 2, D - .15, z), OAK, bev=.008)
    for x in (1.6, 2.85): S.box((.02, .22, .1), (x, D - .14, z - .06), BLACK, bev=.004)
S.group('props')
for k in range(6):  # jars, plates, plants on the shelves
    x = 1.62 + k * .23
    if k % 3 == 0: S.lathe([(0, 0), (.05, 0), (.05, .16), (.035, .18), (0, .18)], (x, D - .15, 1.77), mat('jar%d' % k, ('#f0c040', '#d0603a')[k % 2], var=.05), 14)
    elif k % 3 == 1: [S.cyl(.1, .015, (x, D - .14, 1.78 + q * .016), WHITE, 'z', 20, bev=.004) for q in range(4)]
    else: S.lathe([(.04, 0), (.05, .08), (.055, .085)], (x, D - .15, 1.77), POTT, 14); [S.sph(.04, (x + J(.03), D - .15 + J(.02), 1.88 + q * .02), LEAF3, sc=(1, .7, 1.4), seg=8) for q in range(4)]
    S.lathe([(0, 0), (.04, 0), (.045, .12), (.03, .14), (0, .14)], (x + .08, D - .15, 2.17), mat('jb%d' % k, ('#2a6fe8', '#f4f0e4', '#2ad06a')[k % 3], var=.05), 12)
with S.at(2.05, D - .3, .94):   # espresso machine, kettle, knife block, fruit bowl
    S.box((.3, .3, .34), (0, 0, .17), CHROME, bev=.03); S.box((.28, .06, .08), (0, -.16, .25), BLACK, bev=.01); S.cyl(.03, .05, (0, -.19, .2), BLACK, seg=10); S.box((.22, .2, .02), (0, -.05, .01), BLACK, bev=.006)
    S.lathe([(0, 0), (.08, 0), (.09, .1), (.07, .2), (.03, .22), (0, .22)], (.38, .02, 0), mat('kettle', '#e8392f', wear='#ffffff'), 18)
    S.box((.12, .1, .2), (.62, .04, .1), WAL, bev=.012); [S.cyl(.008, .08, (.6 + q * .02, .04, .24), BLACK, seg=6) for q in range(3)]
with S.at(2.7, 3.24, .94):
    S.lathe([(0, 0), (.1, .02), (.14, .08), (.13, .08), (.09, .03), (0, .02)], (0, 0, 0), WHITE, 18)
    for q, c in enumerate(('#f2c23a', '#e8392f', '#ec7a2a', '#7cc04a')): S.sph(.04, (J(.05), J(.05), .07 + (q // 3) * .04), mat('fruit%d' % q, c, var=.05), seg=10)
S.group('kitchen')
with S.at(2.69, 2.76, 0):       # tall fridge, its door facing -x into the room
    S.box((.6, .66, 1.9), (0, 0, .95), FRIDGE, bev=.03, seg=3)
    S.box((.012, .62, .02), (-.306, 0, 1.25), DSTEEL, bev=0); S.box((.04, .03, .5), (-.33, -.25, 1.5), CHROME, bev=.012); S.box((.04, .03, .4), (-.33, -.25, .9), CHROME, bev=.012)
    for q, c in enumerate(('#ffe45a', '#ff9ec4', '#9ee8ff', '#f4f0e4')): S.box((.004, .08, .1), (-.309, .1 - (q % 2) * .14, 1.6 - (q // 2) * .2), mat('fm%d' % q, c, 'flat', grime=0), bev=0, rot=(J(.15), 0, 0))
    S.box((.4, .4, .3), (0, 0, 2.05), CARD, bev=.01)
with S.at(2.2, 3.1, 0):         # two bar stools at the corner run
    pass
for x, y in ((1.85, 3.0), (2.15, 2.85)) if False else ():
    pass

# =============================================================== FRONT DOOR: open leaf, hallway outside
S.group('door')
ph = 150 * pi / 180; hx, hy = HX - .06, DY1 - .02
with S.at(hx, hy, 0, rz=3 * pi / 2 - ph):     # leaf rotated about the hinge on the back jamb; local +x runs from the hinge to the free edge
    S.box((.93, .045, 2.1), (.465, 0, 1.06), mat('doorw', '#c8302c', wear='#f0a090', wearamt=.4, var=.06), bev=.012)
    for zc, hh in ((1.5, .8), (.5, .7)):
        S.box((.7, .012, hh), (.465, -.026, zc), mat('doorw', '#c8302c'), bev=.008); S.box((.7, .012, hh), (.465, .026, zc), mat('doorw', '#c8302c'), bev=.008)
    for sy in (-1, 1): S.cyl(.03, .05, (.85, sy * .04, 1.0), BRASS, 'y', 12); S.box((.1, .02, .02), (.82, sy * .065, 1.0), BRASS, bev=.006)
    S.cyl(.01, .03, (.8, -.03, 1.35), BRASS, 'y', 10)       # spy hole
    for z in (.3, 1.8): S.box((.03, .06, .1), (.0, 0, z), BRASS, bev=.006)
    S.cyl(.01, .03, (.465, -.03, 1.65), BRASS, 'y', 10)
for k in range(3): S.box((.03, .04, .015 + 0), (HX - .04, DY0 - .07, 1.0 + k * .06), BRASS, bev=.004)   # deadbolts on the frame
S.pipe([(HX - .045, DY0 - .07, 1.42), (HX - .07, DY0 + .05, 1.3), (HX - .07, DY0 + .03, 1.2)], .004, CHROME, seg=4, fil=.05)   # dangling chain
# hallway: floor, opposite wall with a neighbour's door, sconce, ceiling
S.box((1.6, 2.25, .05), (HX + .26 + .8, 1.125, -.025), mat('hallf', '#b8a07a', 'wood', col2='#8a7454'), bev=0)
S.box((.06, 2.25, 2.7), (HX + 1.6, 1.125, 1.35), mat('hallw', '#f0d89a', wear='#c8b070', wearamt=.3, var=.05), bev=0)
S.box((.06, .95, 2.1), (HX + 1.56, .95, 1.05), mat('ndoor', '#2a4a8a', wear='#8aa0c8', wearamt=.4), bev=.012); S.cyl(.03, .04, (HX + 1.52, .6, 1.0), BRASS, 'x', 12)
S.box((1.6, 2.25, .05), (HX + 1.06, 1.125, 2.6), CEIL, bev=0); S.box((.04, 2.25, .12), (HX + 1.56, 1.125, .06), WHITE, bev=.006)
S.box((1.6, .06, 2.7), (HX + 1.06, 2.25, 1.35), mat('hallw', '#f0d89a'), bev=0)
S.box((.5, .8, .01), (HX + .9, .95, .006), mat('clmat', '#3a7a4a', 'cloth'), bev=.002)
S.group('glow'); S.sph(.06, (HX + 1.5, 1.85, 1.95), BULB, seg=10)
S.group('door'); S.lathe([(.07, 0), (.09, .06), (.06, .14), (0, .15)], (HX + 1.52, 1.85, 1.9), BRASS, 14, rot=(0, -pi / 2, 0))
# pendant bulbs (Edison) over the coffee table and the desk
S.group('metal')
for x, y, L in ((.45, 1.0, .9), (.75, .85, 1.05), (1.05, 1.0, .85), (-1.45, 3.05, .95)):
    S.pipe([(x, y, H - .02), (x, y, H - L)], .004, BLACK, seg=4); S.cyl(.02, .05, (x, y, H - L - .025), BRASS, seg=10)
    S.group('glow'); S.sph(.04, (x, y, H - L - .08), BULB, sc=(1, 1, 1.3), seg=10); S.group('metal')
S.cyl(.06, .02, (.75, .95, H - .01), BLACK, seg=14)
# framed art and a shelf with books / vinyl on the right wall between door and fridge
S.group('props')
with S.at(HX - .03, 1.9, 1.55):
    S.box((.03, .55, .7), (0, 0, 0), BLACK, bev=.006); S.box((.01, .48, .63), (-.017, 0, 0), mat('art', '#ffb03a', 'flat', grime=0), bev=0)
    S.cyl(.14, .01, (-.024, -.04, .08), mat('art2', '#e8508a', 'flat', grime=0), 'x', 20, bev=0); S.box((.01, .34, .12), (-.026, .03, -.16), mat('art3', '#2a4a8a', 'flat', grime=0), bev=0)
with S.at(-.95, D - .05, 2.0) if False else S.at(0, 0, 0): pass
# shoes and a bag by the door, umbrella, coat hooks
with S.at(HX - .2, DY0 - .25, 0):
    for q in range(2): S.box((.1, .26, .08), (-.05 + q * .12, 0, .04), (CLR, CLW)[q], bev=.03, seg=3)
with S.at(HX - .04, 2.25, 1.65):
    for q in range(3): S.cyl(.01, .07, (-.035, -.12 + q * .12, 0), BRASS, 'x', 8)
    S.box((.06, .26, .55), (-.08, -.12, -.3), mat('clcoat', '#2a4a8a', 'cloth'), bev=.03, seg=3); S.box((.05, .2, .45), (-.08, .12, -.25), mat('clcoat2', '#d8a040', 'cloth'), bev=.03, seg=3)

# =============================================================== LIGHT: warm interior, cool blue night through the window, pink neon, screen glow
world('#28366e', .42)
area((-1.5, -4.8, 5.0), (0, 2.0, 1.1), 2.4, 430, '#ffeed8'); area((4.4, -3.2, 2.6), (0, 2.0, 1.2), 2.5, 140, '#d8e2ff'); area((-4.4, -2.6, 2.2), (0, 2.0, 1.2), 2.0, 90, '#ffe8f0')   # key, fills
area(((WX0 + WX1) / 2, D + 1.0, 2.2), ((WX0 + WX1) / 2, 1.5, .8), 2.6, 210, '#7f9cff', sy=1.4)               # cool night through the window
area((-2.75, 1.9, 2.05), (-1.6, 1.6, 1.2), .6, 55, '#ff5ac0'); area((-2.85, 1.9, 2.05), (-2.85, 1.9, 2.05 - 1), .3, 6, '#ff7ad0')   # neon glow on the corner
area((-2.62 + .2, .75 + .2, 1.55), (-2.1, 1.75, 1.4), .45, 40, '#fff6ea')     # ring light on the rapper's spot
area((-1.45, 3.1, 1.15), (-1.45, 2.0, 1.0), 1.0, 30, '#6ab4ff', sy=.5)       # screen glow
for x, y, L in ((.45, 1.0, .9), (.75, .85, 1.05), (1.05, 1.0, .85), (-1.45, 3.05, .95)): area((x, y, H - L - .12), (x, y, 0), .2, 14, '#ffcf8a')
area((1.05, 1.75, 1.6), (1.05, 1.75, 0), .4, 20, '#ffd29a'); area((2.2, D - .4, 1.5), (2.2, D - .4, .9), .8, 25, '#fff0d0')   # floor lamp, under the shelves
area((HX + 1.3, 1.6, 2.3), (HX + .6, .9, .5), .8, 80, '#ffe0a0')               # hallway sconce through the door
area((0, 40, 10), (0, 30, 6), 30, 30000, '#7a8cff'); area((0, 6, 9), (0, 18, -2), 14, 6000, '#8a9cff'); area((-8, 4, 3), (0, 14, 1), 8, 1800, '#c09aff')   # sky, moonlight on the towers and roofs
area((-1.4, 4.6, 1.8), (-1.4, 6.6, 1.2), 1.2, 120, '#ffd8a0')                  # warm light spilling onto the water tower
VIEWS = {'wide': ((0, -9.6, 2.3), (0, 2.0, 1.5), 6.6), 'high': ((0, -8.4, 5.8), (0, 2.1, 1.0), 6.8),
         'desk': ((-1.2, .6, 1.45), (-1.45, 3.3, 1.0), 2.0), 'rec': ((-.6, -.4, 1.6), (-2.3, 1.8, 1.5), 1.9),
         'door': ((.2, -1.0, 1.6), (2.6, 1.0, 1.1), 2.6), 'sofa': ((.75, -1.6, 1.3), (.75, 1.7, .8), 2.6), 'coin': ((-.4, 1.4, .7), (-.58, 2.9, .2), .9)}
ATLAS = {'a': ['shell', 'metal', 'door', 'roof'], 'b': ['brick', 'window'], 'c': ['desk', 'cloth', 'kitchen'], 'd': ['props', 'rec'], 'e': ['far']}
EYES = [(x, y, z) for x in (-3, -1.5, 0, 1.5, 3) for y in (-6.5, -2.5) for z in (.6, 1.6, 2.6, 5.5)] + \
       [(x, y, z) for x in (-2.2, -1.0, .2, 1.4, 2.4) for y in (.2, 1.2, 2.3) for z in (.8, 1.6)] + \
       [(-1, -1, 6.5), (1, -1, 6.5), (0, -1.6, -.15), (-2, -1.4, -.2), (2, -1.4, -.2), (-1.45, 2.2, 1.3), (-.6, 2.3, .6), (2.4, 1.0, 1.6), (2.0, 3.0, 1.6), (-.8, 3.4, 1.7)]
# ---- Linux / no-GPU fixes from copsroom.py: CPU denoise and the dense cull
def denoise_cpu(px):
    h, w = px.shape[:2]; img = bpy.data.images.new('dn', w, h, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
    a = np.ones((h, w, 4), np.float32); a[..., :3] = px; img.pixels.foreach_set(a.ravel()); img.update(); tmp = os.path.join(bpy.app.tempdir, 'dn_in.exr'); img.filepath_raw = tmp; img.file_format = 'OPEN_EXR'; img.save(); bpy.data.images.remove(img)
    sc = bpy.data.scenes.new('dn'); g = bpy.data.node_groups.new('dn', 'CompositorNodeTree'); g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); sc.compositing_node_group = g; sc.render.use_compositing = True; sc.render.compositor_device = 'CPU'
    im = g.nodes.new('CompositorNodeImage'); im.image = bpy.data.images.load(tmp); im.image.colorspace_settings.name = 'Non-Color'; dn = g.nodes.new('CompositorNodeDenoise'); out = g.nodes.new('NodeGroupOutput'); g.links.new(im.outputs[0], dn.inputs[0]); g.links.new(dn.outputs[0], out.inputs[0])
    c = bpy.data.objects.new('dnc', bpy.data.cameras.new('dnc')); sc.collection.objects.link(c); sc.camera = c
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.view_settings.view_transform = 'Standard'; p = os.path.join(bpy.app.tempdir, 'dn_out.exr'); sc.render.filepath = p; bpy.ops.render.render(write_still=True, scene='dn')
    r_ = bpy.data.images.load(p, check_existing=False); r_.colorspace_settings.name = 'Non-Color'; q = np.empty(w * h * r_.channels, np.float32); r_.pixels.foreach_get(q); q = q.reshape(h, w, -1)[..., :3]
    for i in (r_, im.image): bpy.data.images.remove(i)
    bpy.data.scenes.remove(sc); return q
import bset
if sys.platform != 'darwin': bset.denoise = denoise_cpu
def cull_dense(objs, eyes):
    V, P, n = [], [], 0
    for o in objs:
        me = o.data; me.calc_loop_triangles(); c = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', c); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t)
        V.append(c.reshape(-1, 3)); P.append(t.reshape(-1, 3) + n); n += len(me.vertices)
    bvh = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(P).tolist()); E = [Vector(e) for e in eyes]
    for o in objs:
        me = o.data; bad = []; co = [v.co for v in me.vertices]
        for p in me.polygons:
            c = p.center; nn = p.normal; vs = p.vertices[:8]
            if p.area < .0004: pts = [c]
            else:
                pts = [c] + [c.lerp(co[i], .85) for i in vs]
                if p.area > .004:
                    pts += [c.lerp(co[i], f) for i in vs for f in (.3, .6, .95)] + [c.lerp((co[vs[k]] + co[vs[(k + 1) % len(vs)]]) / 2, f) for k in range(len(vs)) for f in (.5, .92)]
            two = me.materials[p.material_index].name.startswith(('cl', 'canv')); ok = False
            for q in pts:
                for e in E:
                    d = e - q; f = d.dot(nn)
                    if f <= 0 and not two: continue
                    st = q + nn * (.0025 if f > 0 else -.0025); d = e - st
                    if bvh.ray_cast(st, d.normalized(), d.length)[0] is None: ok = True; break
                if ok: break
            if not ok: bad.append(p.index)
        n0 = len(me.polygons); bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in bad], context='FACES'); bm.to_mesh(me); bm.free(); print('CULL', o.name, n0, '->', len(me.polygons))
bset.cull = cull_dense
# ---- faster bake for the shared 4-core container (albedo 6 samples, far atlas at half size)
SMALL = ('e',) if 'e' in ATLAS else ()
def glow_parts(O, atlas, sc):
    """groups named glow* that sit in no atlas (lit windows, bulbs) become plain glow_<material>_<group> meshes for bakedset.js"""
    out = []
    for g in [k for k in list(O) if k.startswith('glow') and not any(k in v for v in atlas.values())]:
        me = O[g].data
        for i, m in enumerate(me.materials):
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != i], context='FACES')
            if bm.faces: m2 = bpy.data.meshes.new('g'); bm.to_mesh(m2); q = bpy.data.objects.new(f'glow_{m.name}_{g}', m2); sc.collection.objects.link(q); out.append(q)
            bm.free()
    return out
def bake_fast(O, out, atlas, eyes, size, lsize, spp):
    """bset.bake with 6 albedo samples and a per-atlas scale (SMALL: atlases baked at half size), to fit the CPU budget"""
    denoise = bset.denoise
    import json; os.makedirs(out, exist_ok=True); t0 = time.time(); T = lambda m: print('T', m, round(time.time() - t0, 1), 's', flush=True)
    bset.cull(list(O.values()), eyes); T('cull'); sc = bset.cycles(16); glow = {}
    vl = bpy.context.view_layer; sc.render.bake.margin = 6; sc.render.bake.margin_type = 'EXTEND'; sc.cycles.sample_clamp_indirect = 4
    for key, names in atlas.items():
        obs = [O[n] for n in names]
        with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
        o = obs[0]; me = o.data; vl.objects.active = o
        for q in vl.objects: q.select_set(q == o)
        me.uv_layers['UVMap'].active_render = True; lm = me.uv_layers.new(name='LM'); me.uv_layers.active = lm
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, area_weight=.3, scale_to_bounds=False)
        bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=1.6 / (size // (2 if key in SMALL else 1)), shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT'); T('uv ' + key)
        uv = np.empty(len(me.loops) * 2); me.uv_layers['LM'].data.foreach_get('uv', uv); tri = 0
        for kind, sz, smp in (('albedo', size // (2 if key in SMALL else 1), 6), ('light', lsize // (2 if key in SMALL else 1), spp)):
            img = bpy.data.images.new(key + kind, sz, sz, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
            for m in {m for m in me.materials if m}:
                nd = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); nd.name = 'BAKE'; nd.image = img; nd.select = True; m.node_tree.nodes.active = nd
            sc.cycles.samples = smp; b = sc.render.bake; b.use_pass_color = kind == 'albedo'; b.use_pass_direct = b.use_pass_indirect = kind == 'light'
            bpy.ops.object.bake(type='DIFFUSE', uv_layer='LM', use_clear=True); px = np.empty(sz * sz * 4, np.float32); img.pixels.foreach_get(px); bpy.data.images.remove(img); px = px.reshape(sz, sz, 4)[..., :3]
            if kind == 'light': px = denoise(px)
            np.save(f'{out}/{key}_{kind}.npy', px[::-1].astype(np.float16)); T(kind + ' ' + key)
        o.name = 'atlas_' + key; O[key] = o; o['glowpending'] = 1
        # glowing parts leave the atlas mesh and keep a plain colour
    exp = []
    for key in atlas:
        o = O[key]; me = o.data; idx = [i for i, m in enumerate(me.materials) if m and m.name.startswith(('bulb', 'redl'))]; del o['glowpending']
        for i in idx:
            nm = me.materials[i].name; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != i], context='FACES')
            if bm.faces: m2 = bpy.data.meshes.new('glow_' + nm); bm.to_mesh(m2); q = bpy.data.objects.new(f'glow_{nm}_{key}', m2); sc.collection.objects.link(q); exp.append(q)
            bm.free()
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in idx], context='FACES'); bm.to_mesh(me); bm.free(); exp.append(o)
    exp += glow_parts(O, atlas, sc)
    vl.update()
    for o in exp:
        me = o.data; me.materials.clear()
        for n in [l.name for l in me.uv_layers if l.name != 'LM']: me.uv_layers.remove(me.uv_layers[n])
        for n in ('tc', 'rnd'):
            if n in me.attributes: me.attributes.remove(me.attributes[n])
    for q in vl.objects: q.select_set(q in exp)
    bpy.ops.export_scene.gltf(filepath=f'{out}/set.glb', use_selection=True, export_materials='NONE', export_animations=False, export_yup=True, export_apply=False); T('export')

bset.bake = bake_fast
if 'glowonly' in sys.argv:     # glowonly OUTDIR: export just the glow parts (patch for bakes made before glow_parts existed)
    O = S.build(); bset.cull(list(O.values()), EYES); sc = bpy.context.scene; exp = glow_parts(O, ATLAS, sc)
    for o in exp:
        o.data.materials.clear()
        for n in ('tc', 'rnd'):
            if n in o.data.attributes: o.data.attributes.remove(o.data.attributes[n])
    bpy.context.view_layer.update()
    for q in bpy.context.view_layer.objects: q.select_set(q in exp)
    print('SEL', [(q.name, len(q.data.polygons)) for q in bpy.context.selected_objects])
    out = sys.argv[sys.argv.index('glowonly') + 1]; os.makedirs(out, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=out + '/glow.glb', use_selection=True, export_materials='NONE', export_animations=False, export_yup=True, export_apply=False); print('GLOW', [o.name for o in exp])
else: bset.main(S, VIEWS, 'nycloft', ATLAS, EYES)
