"""A bright 2017 county jail records and booking office, cut open at the front: a desk island with two computer workstations
(one with a desk phone on a coiled cord), a back wall of shelves packed with fat paper binders and filing drawers (the hand-kept
records), a side desk on the right with one fat binder lying open under a bank of CCTV monitors, a release board, a bulletin
board, keys on hooks, a water cooler, and a big sliding barred gate at the back right that looks down a corridor onto two cells
(bars, bunks, a cell door). Mint walls, yellow safety lines, navy accents. Agency names and signs are invented.

  /tmp/bpyv/bin/python countyjail.py -- preview /tmp/j.png wide,desk,gate,binder,ots 45 12
  /tmp/bpyv/bin/python countyjail.py -- bake /tmp/bk_jail 2048 1024 32 ; python3 pack.py /tmp/bk_jail sets/countyjail

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; room x -3..3, floor y 0, back wall face z -4.2,
ceiling underside y 2.9 from z -0.8 back). Facings are unit vectors in three.js x/z. (Run a preview: the script prints MARK lines.)
  front_floor      clear standing floor in front of the desk island and the shelves: x -2.6..0.4, z -0.1..-0.85;
                   in front of the gate: x 0.5..2.2, z -2.9..-3.7 (the copier stands at x 0.13..0.63, z -3.45..-3.95) (stand at (1.45, 0, -3.3) facing +z, the gate behind you)
  wsA (hero, phone) chair (-1.85, 0, -1.35), seat top y 0.51, sitter faces +x (profile from the front, turn the head to camera)
      monitor A screen centre (-1.080, 1.07, -1.329), 0.53 w x 0.31 h, faces (-0.906, 0, 0.423)  (toward the sitter and the camera)
      desk phone base (-1.20, 0.755, -1.03) (handset lies on it, coiled cord hangs off the desk front-left toward the sitter)
  wsB              chair (-0.05, 0, -2.15), seat top y 0.51, sitter faces -x
      monitor B screen centre (-0.820, 1.07, -2.189), 0.53 w x 0.31 h, faces (0.906, 0, 0.423)
  desk island      top y 0.755, x -1.35..-0.55, z -0.95..-2.55
  side desk (records check, right wall) top y 0.76, x 2.22..2.92, z -0.6..-1.9; guard stands at (1.8, 0, -1.25) facing +x
      (or sits on the stool there, seat top y 0.62); OPEN BINDER centre (2.5, 0.805, -1.25), pages 0.56 wide (along z) x 0.3 deep,
      faces up; a desk lamp lights it
  CCTV bank        right wall, 2 rows x 3, each screen 0.36 w x 0.25 h, faces (-1, 0, 0), plane x 2.915:
      c00 (2.915, 2.20, -0.75)  c01 (2.915, 2.20, -1.15)  c02 (2.915, 2.20, -1.55)
      c10 (2.915, 1.92, -0.75)  c11 (2.915, 1.92, -1.15)  c12 (2.915, 1.92, -1.55)
  release board    left wall, whiteboard centre (-2.955, 1.62, -1.75), 1.5 w x 0.95 h, faces +x (ruled table: page may draw names/dates)
  bulletin board   left wall centre (-2.95, 1.55, -0.5), faces +x;  clock on the back wall above the shelves (-1.4, 2.75, -4.15) faces +z, r 0.12
  keys on hooks    right wall board centre (2.95, 1.5, -3.2), faces -x;  water cooler (2.7, 0, -2.45); wet-floor sign (2.35, 0, -2.75);
                   file cart (left wall) x -2.7..-2.3, z -1.9..-2.6;  public chair (-2.35, 0, -1.0) seat y 0.485 facing +z
  shelves          back wall x -2.9..0.15, binders y 0.1..2.25, front faces z -3.87; filing drawers (left wall) x -2.75, z -2.9..-3.95
  GATE             sliding barred gate in the back wall, opening x 0.55..2.35, y 0..2.25, plane z -4.06, in front of the wall (HALF OPEN: the gate
                   leaf is slid 0.8 m right, over the steel pocket at x 2.35..2.95, so x 0.55..1.35 is an open walk-through gap); hazard stripes on the floor z -3.75..-4.15. Through it: corridor floor z -4.44..-5.6,
                   cell fronts (bars) at z -5.6, cell A x -0.2..1.45 (bunk bed, its barred DOOR x 0.35..1.15 with lock box),
                   cell B x 1.45..3.2 (bunk, steel sink). A person can stand in the corridor at (1.45, 0, -5.0).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bset import *
reset(); S = Set(); r = random.Random(23); pi = math.pi
def J(a): return r.uniform(-a, a)
# ---- big boxes become tiles so the cull keeps big wall faces whose centre is hidden (as in copsroom.py)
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
MARKS = []
def mark(name, p=(0, 0, 0), n=None, note=''):
    """record a point (local frame) in three.js axes"""
    w = S.M @ Vector(p); s = f'MARK {name:14s} ({w.x:.3f}, {w.z:.3f}, {-w.y:.3f})'
    if n: d = S.M.to_3x3() @ Vector(n); s += f'  faces ({d.x:.3f}, {d.z:.3f}, {-d.y:.3f})'
    MARKS.append(s + ('  ' + note if note else ''))

# ---- palette: institutional made cheerful
MINT = mat('mint', '#a9e2c4', wear='#d8f4e4', wearamt=.25, grime=.3, var=.05); MINTD = mat('mintd', '#3f9f7a', wear='#8fd8b4', wearamt=.35, var=.07)
CREAM = mat('cream', '#f2ead0', wear='#fff8e4', wearamt=.25, grime=.35, var=.06); BLOCK = mat('block', '#efe3b8', 'concrete', wear='#fff4d0', wearamt=.3, var=.06, grime=.4)
NAVY = mat('navy', '#25427f', wear='#6a86c0', wearamt=.35, var=.08); YEL = mat('yel', '#f6c623', wear='#fff0b0', wearamt=.3); HAZK = mat('hazk', '#26262c', var=.06)
CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25); CONC = mat('conc', '#b9b2a6', 'concrete', wear='#d8d2c6', wearamt=.5, var=.12)
TILE1 = mat('tile1', '#e9e4d2', 'concrete', var=.06, grime=.3); TILE2 = mat('tile2', '#9fd6bd', 'concrete', var=.06, grime=.3); CFLOOR = mat('cfloor', '#a9b0b4', 'concrete', var=.1, grime=.4)
WHITE = mat('white', '#f3f4f2', wear='#b8bcc2', wearamt=.4, var=.04); OFFW = mat('offw', '#e8e6df', var=.05, grime=.3); ALU = mat('alu', '#b9c1ca', wear='#eef2f6', var=.08); DALU = mat('dalu', '#6c7581', wear='#b0b8c2', var=.1)
STEEL = mat('steel', '#7f98a8', wear='#d4e0e8', wearamt=.5, var=.08); BARS = mat('bars', '#4f7f9a', wear='#b8d4e2', wearamt=.55, var=.06); BARD = mat('bard', '#355d76', wear='#9cc0d4', wearamt=.5, var=.06); CBAR = mat('cbar', '#e8d9a8', wear='#fff6d8', wearamt=.4, var=.06); CBARD = mat('cbard', '#2f3f6a', wear='#8090c0', wearamt=.4, var=.06)
BLACK = mat('black', '#25262c', wear='#6a6c74', wearamt=.4, var=.08); PLAS = mat('plas', '#3a3d46', wear='#7a7e88', wearamt=.3, var=.06); RUB = mat('rub', '#2e2f36', var=.14)
BEIGE = mat('beige', '#d9cfb4', wear='#f2ead4', wearamt=.35, var=.06)    # 1990s computer plastic
OAK = mat('oak', '#d39a5c', 'wood', wear='#f0c890', wearamt=.4, col2='#a5703c'); OAKD = mat('oakd', '#8d5a30', 'wood', wear='#c08a54', wearamt=.4, col2='#5f3a1e')
LAM = mat('lam', '#e6d6b0', wear='#fff4da', wearamt=.3, var=.05)          # laminate desk top
CHN = mat('clchn', '#2a4f9a', 'cloth', var=.1); CHK = mat('clchk', '#2a2c35', 'cloth', var=.1); CHR = mat('clchr', '#c8392f', 'cloth', var=.1)
CORK = mat('cork', '#c48a52', 'concrete', var=.22, grime=.25); PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15); PAGE = mat('clpage', '#fbf8ee', var=.03, grime=.1); INK = mat('ink', '#1f2030', 'flat', grime=0)
BOARD = mat('board', '#f8fafb', 'flat', grime=.1); CARD = mat('card', '#c39a62', 'concrete', wear='#e0c090', wearamt=.4, var=.12, grime=.3)
REDW = mat('redw', '#d0342c', wear='#f0c0b0', wearamt=.4); RED = mat('red', '#e0302a', 'flat', grime=0); BLUEI = mat('bluei', '#2a5fd0', 'flat', grime=0); GRNI = mat('grni', '#2f9a52', 'flat', grime=0)
SCR = mat('scr', '#16336f', 'flat', grime=0); SC1 = mat('sc1', '#4fc3ff', 'flat', grime=0); SC2 = mat('sc2', '#7cf0a0', 'flat', grime=0); GRNL = mat('grnl', '#3cff7a', 'flat', grime=0)
PINR = mat('pinr', '#e8302a', var=.05, grime=0); PINB = mat('pinb', '#2a62d8', var=.05, grime=0); PINY = mat('piny', '#f2c21e', var=.05, grime=0)
BRASS = mat('brass', '#d8a83a', wear='#fff0a0', wearamt=.5, var=.08); KEYS = mat('keys', '#c9ced4', wear='#ffffff', wearamt=.5)
MAT1 = mat('clmat1', '#3a5a9a', 'cloth', var=.1); BLANK = mat('clblank', '#e8873a', 'cloth', var=.12); SHEET = mat('clsheet', '#eef0f0', 'cloth', var=.06)
GLASSB = mat('glassb', '#7fb8e8', var=.05, grime=.1); SKYN = mat('skyn', '#5f8fd8', 'flat', grime=0); LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); LEAF2 = mat('leaf2', '#2d7a3c', var=.16, grime=.2)
SOIL = mat('soil', '#4a3326', 'concrete', var=.2); POTT = mat('pott', '#d0603a', wear='#f0a070', wearamt=.4)
BINDS = [mat('bind%d' % i, c, wear='#ffffff', wearamt=.25, var=.06) for i, c in enumerate(('#d8382e', '#2a5fc0', '#f0b020', '#2f9a52', '#30323a', '#e86a1e', '#7a3fb0', '#1f8f9a'))]
MUGS = [mat('mug%d' % i, c, wear='#ffffff', wearamt=.3, var=.04) for i, c in enumerate(('#e8392f', '#f4f4f0', '#2f6fd8', '#f2b51e', '#2a2c34'))]
COFFEE = mat('coffee', '#3a2014', 'flat', grime=0)
NOTES = [mat('note%d' % i, c, 'flat', grime=.05) for i, c in enumerate(('#ffe45a', '#ff9ec4', '#9ee8ff', '#b8f08a'))]
BULBC = mat('bulbc', '#eef6ff', glow=3); REDL = mat('redl', '#ff3a2a', glow=3)

HX, D, H = 3.0, 4.2, 2.9      # room half width, back wall face, ceiling underside
CY0 = .8
GX0, GX1, GH = .55, 2.35, 2.25  # gate opening
WT = .24                        # back wall thickness
CB = D + WT                     # corridor starts
CF, CE = 5.6, 7.2               # cell fronts, cell back wall
CXL, CXR = -.3, 3.3             # corridor side walls (inner faces)
# =============================================================== SHELL: floor, walls, ceiling in section
S.group('shell')
S.box((2 * HX + .5, CE + .4, .12), (0, CE / 2 + .1, -.06), CONC, bev=0)
T_ = .5
for i in range(12):
    for j in range(9):
        x0, y0 = -HX + i * T_, j * T_
        if y0 >= D: continue
        S.box((T_ - .006, min(T_, D - y0) - .006, .02), (x0 + T_ / 2, y0 + min(T_, D - y0) / 2, .01 + J(.0008)), TILE2 if (i + j) % 2 else TILE1, bev=.003, seg=1)
# yellow safety lines: around the desk island and in front of the gate
def floorline(x0, y0, x1, y1, w=.05, m=YEL):
    L = math.hypot(x1 - x0, y1 - y0); S.box((L, w, .004), ((x0 + x1) / 2, (y0 + y1) / 2, .022), m, bev=0, seg=1, rot=(0, 0, math.atan2(y1 - y0, x1 - x0)))
for a, b in (((-2.3, .7), (.55, .7)), ((.55, .7), (.55, 2.85)), ((-2.3, .7), (-2.3, 2.85)), ((-2.3, 2.85), (.55, 2.85))): floorline(*a, *b)
S.text('STAND BEHIND YELLOW LINE', .07, (-.9, .48, .024), NAVY, rot=(0, 0, 0))
for k in range(14):    # hazard stripes at the gate
    with S.at(GX0 - .1 + k * .15, 3.95, .022): S.box((.07, .4, .004), (0, 0, 0), YEL if k % 2 == 0 else HAZK, bev=0, seg=1, rot=(0, 0, .5))
S.box((GX1 - GX0 + .4, .03, .006), ((GX0 + GX1) / 2, 3.73, .024), YEL, bev=0, seg=1); S.box((GX1 - GX0 + .4, .03, .006), ((GX0 + GX1) / 2, 4.17, .024), YEL, bev=0, seg=1)
# slab section at the cut: concrete with rebar ends
S.box((2 * HX + .5, .04, .13), (0, .0, -.06), CUT, bev=.004)
for i in range(22): S.cyl(.008, .005, (-HX + .1 + i * .28, -.022, -.07), DALU, 'y', 8, bev=0)
S.box((2 * HX + .3, .03, .025), (0, .015, .012), NAVY, bev=.004)
# back wall around the gate opening, side walls
S.box((GX0 + HX + .25, WT, 3.75), ((-HX - .25 + GX0) / 2, D + WT / 2, 1.5 + .0), MINT, bev=0)
S.box((HX + .25 - GX1, WT, 3.75), ((GX1 + HX + .25) / 2, D + WT / 2, 1.5), MINT, bev=0)
S.box((GX1 - GX0, WT, 3.75 - GH - .375), ((GX0 + GX1) / 2, D + WT / 2, GH + (3.75 - .375 - GH) / 2), MINT, bev=0)
for sx in (-1, 1): S.box((.24, D + .24, 3.75), (sx * (HX + .12), D / 2, 1.5), MINT, bev=0)
for sx in (-1, 1):   # cut face of the side walls: block wall with plaster skin
    S.box((.25, .03, 3.75), (sx * (HX + .12), -.015, 1.5), CUT, bev=.004); S.box((.05, .035, 3.75), (sx * (HX + .03), -.02, 1.5), MINTD, bev=.004)
    for z in range(9): S.box((.2, .036, .012), (sx * (HX + .14), -.022, .2 + z * .4), DALU, bev=.002, seg=1)
# dado, pinstripe, skirting (mint walls with deep-green dado)
for (x0, x1) in ((-HX, GX0), (GX1, HX)):
    S.box((x1 - x0, .02, 1.0), ((x0 + x1) / 2, D - .01, .5), MINTD, bev=.004); S.box((x1 - x0, .025, .04), ((x0 + x1) / 2, D - .012, 1.02), YEL, bev=.004)
    S.box((x1 - x0, .03, .1), ((x0 + x1) / 2, D - .02, .05), NAVY, bev=.006)
for sx in (-1, 1):
    S.box((.02, D, 1.0), (sx * (HX - .01), D / 2, .5), MINTD, bev=.004); S.box((.025, D, .04), (sx * (HX - .012), D / 2, 1.02), YEL, bev=.004); S.box((.03, D, .1), (sx * (HX - .02), D / 2, .05), NAVY, bev=.006)
# ceiling slab in section, grid tiles under it (over the room and the corridor)
S.box((2 * HX + .5, CE - CY0 + .4, .12), (0, (CE + CY0) / 2 + .2, H + .19), CONC, bev=0)
S.box((2 * HX + .5, .03, .12), (0, CY0 - .015, H + .19), CUT, bev=.004)
LIT = {(1, 1), (1, 4), (4, 1), (4, 4), (8, 1), (8, 4), (6, 2)}
for i in range(10):
    for j in range(6):
        y0 = CY0 + j * .6
        if y0 + .3 > D: continue
        S.box((.58, .58, .02), (-HX + .3 + i * .6, y0 + .3, H + .012), OFFW, bev=.003, seg=1)
for i in range(11): S.box((.022, D - CY0, .025), (-HX + i * .6, (D + CY0) / 2, H), ALU, bev=.003, seg=1)
for j in range(7): S.box((2 * HX, .022, .025), (0, CY0 + j * .6, H), ALU, bev=.003, seg=1)
S.box((2 * HX + .3, .035, .06), (0, CY0, H - .01), WHITE, bev=.006)
S.group('plenum')
for x in (-1.6, 1.4):
    S.box((.5, D - CY0, .26), (x, (D + CY0) / 2, H + .42), ALU, bev=.02, seg=2)
    for j in range(6): S.box((.52, .03, .28), (x, CY0 + .3 + j * .55, H + .42), DALU, bev=.008)
    S.box((.52, .02, .28), (x, CY0 + .02, H + .42), CUT, bev=.004)
S.pipe([(-2.6, CY0 + .02, H + .36), (-2.6, CE, H + .36)], .05, REDW, seg=12); S.pipe([(.2, CY0 + .02, H + .34), (.2, CE, H + .34)], .035, NAVY, seg=10)
S.pipe([(2.6, CY0 + .02, H + .33), (2.6, CE, H + .33)], .03, YEL, seg=10)

S.group('metal')   # troffers
for (i, j) in LIT:
    x = -HX + .3 + i * .6; y = CY0 + j * .6 + .3
    S.box((.6, .6, .03), (x, y, H - .012), WHITE, bev=.008); S.box((.54, .54, .01), (x, y, H - .03), BULBC, bev=.002, seg=1)
    for q in (-1, 1): S.box((.56, .02, .012), (x, y + q * .09, H - .036), ALU, bev=.002, seg=1)
# sprinkler heads, smoke detector, exit sign
for x, y in ((-1.8, 1.7), (.6, 1.7), (-1.8, 3.5), (.6, 3.5), (2.2, 2.6)): S.cyl(.02, .04, (x, y, H - .02), BRASS, seg=8); S.cyl(.035, .006, (x, y, H - .045), BRASS, seg=10)
S.cyl(.07, .03, (-.6, 2.6, H - .015), WHITE, seg=16); S.cyl(.01, .004, (-.6, 2.6, H - .032), REDL, seg=8, bev=0)

# =============================================================== GATE and the cell block behind it
S.group('gate')
# steel jamb frame and the track housing over the opening
for x in (GX0 - .06, GX1 + .06): S.box((.12, WT + .06, GH + .06), (x, D + WT / 2, GH / 2), STEEL, bev=.01)
S.box((GX1 - GX0 + .24, WT + .06, .12), ((GX0 + GX1) / 2, D + WT / 2, GH + .03), STEEL, bev=.01)
S.box((3.0 - GX0 + .25, .2, .22), ((GX0 + 3.0) / 2 + .1, D - .12, GH + .2), NAVY, bev=.012)
for k in range(12): S.cyl(.008, .005, (GX0 + .05 + k * .2, D - .222, GH + .2), ALU, 'y', 8, bev=0)
S.box((1.0, .01, .14), ((GX0 + GX1) / 2, D - .226, GH + .2), YEL, bev=.002); S.text('CELL BLOCK B', .085, ((GX0 + GX1) / 2, D - .232, GH + .2), INK, sp=1.1)
# pocket panel the gate slides over (right of the opening), gate control box left of the opening
with S.at(2.65, D - .025, 0):
    S.box((.62, .05, GH), (0, 0, GH / 2), STEEL, bev=.012)
    for q in range(4): S.box((.58, .008, .5), (0, -.028, .3 + q * .55), DALU, bev=.003)
with S.at(.3, D, 1.45):
    S.box((.18, .06, .26), (0, -.03, 0), YEL, bev=.01); S.box((.12, .02, .12), (0, -.065, .03), BLACK, bev=.008)
    S.cyl(.025, .02, (-.03, -.08, .05), RED, 'y', 12, bev=.004); S.cyl(.025, .02, (.03, -.08, .05), GRNI, 'y', 12, bev=.004)
    S.box((.16, .005, .05), (0, -.062, -.09), PAPER, bev=0); S.pipe([(0, -.03, .13), (0, -.03, .5), (.1, -.03, .7)], .01, DALU, seg=6, fil=.08)
# the sliding gate itself, slid 0.8 m to the right (half open), plane y = D - .14 in front of the wall
GY = D - .14; GOPEN = .8
with S.at((GX0 + GX1) / 2 + GOPEN, GY, 0):
    W = GX1 - GX0 + .1
    for z in (.08, 1.05, 2.12): S.box((W, .05, .07), (0, 0, z), BARD, bev=.01)
    for sx in (-1, 1): S.box((.08, .06, 2.2), (sx * (W / 2 - .04), 0, 1.1), BARD, bev=.012)
    n = 15
    for k in range(n): S.cyl(.017, 2.1, (-W / 2 + .1 + k * (W - .2) / (n - 1), 0, 1.1), BARS, seg=10, bev=.004)
    S.box((.2, .1, .3), (-W / 2 + .16, -.02, 1.05), STEEL, bev=.012); S.cyl(.022, .02, (-W / 2 + .16, -.075, 1.1), BRASS, 'y', 12)   # lock box
    S.box((.04, .05, .14), (-W / 2 + .16, -.08, .98), BLACK, bev=.01)
    for sx in (-.6, .6): S.cyl(.04, .03, (sx, 0, 2.27), DALU, 'y', 14); S.box((.03, .03, .08), (sx, 0, 2.2), DALU, bev=.006)
S.box((.06, .1, .3), (GX0 - .03, D - .08, 1.05), STEEL, bev=.01)     # strike plate on the left jamb
S.box((GX1 - GX0 + 1.3, .06, .02), ((GX0 + GX1) / 2 + .55, GY, .01), STEEL, bev=.004)   # floor rail
# corridor: floor, block walls, light
S.group('cells')
S.box((CXR - CXL, CF - CB, .02), ((CXL + CXR) / 2, (CB + CF) / 2, .01), CFLOOR, bev=0)
S.box((CXR - CXL, .02, .004), ((CXL + CXR) / 2, CF - .1, .022), YEL, bev=0, seg=1)
for x in (CXL - .1, CXR + .1): S.box((.2, CE - CB, 2.9), (x, (CB + CE) / 2, 1.45), BLOCK, bev=0)
for k in range(13):    # block courses
    for x in (CXL, CXR): S.box((.006, CE - CB, .008), (x + (.003 if x == CXL else -.003), (CB + CE) / 2, .2 * k + .2), mat('mortar', '#d9cfa8', 'flat', grime=.2), bev=0, seg=1)
S.box((CXR - CXL, CE - CB, .1), ((CXL + CXR) / 2, (CB + CE) / 2, 2.65), CREAM, bev=0)
for x in (.7, 2.2):
    with S.at(x, (CB + CF) / 2, 2.6):     # caged ceiling lights
        S.box((.5, .16, .05), (0, 0, -.02), WHITE, bev=.01); S.box((.44, .1, .02), (0, 0, -.05), BULBC, bev=.004, seg=1)
        for q in range(5): S.pipe([(-.22 + q * .11, -.09, -.02), (-.22 + q * .11, -.09, -.1), (-.22 + q * .11, .09, -.1), (-.22 + q * .11, .09, -.02)], .004, DALU, seg=4, fil=.02)
S.box((.5, .03, .32), (CXR - .02, 5.0, 1.6), CREAM, bev=0) if False else None
with S.at(CXR - .01, 5.0, 1.45, rz=pi / 2):   # corridor sign
    S.box((.5, .02, .3), (0, 0, 0), NAVY, bev=.006); S.text('B1 - B2', .09, (0, -.012, .04), WHITE); S.text('HEADCOUNT 0600', .04, (0, -.012, -.07), YEL)
# cell fronts: posts, rails, bars, two doors
DOORS = [(.35, 1.15), (2.0, 2.8)]
with S.at(0, CF, 0):
    for x in (CXL + .03, 1.45, CXR - .03): S.box((.1, .12, 2.65), (x, 0, 1.325), CBARD, bev=.012)
    for z in (.06, 2.0, 2.6): S.box((CXR - CXL, .08, .07), ((CXL + CXR) / 2, 0, z), CBARD, bev=.01)
    for (a, b) in DOORS:
        for x in (a, b): S.box((.07, .1, 2.0), (x, -.01, 1.0), CBARD, bev=.01)
        S.box((b - a, .08, .07), ((a + b) / 2, -.015, 1.0), CBARD, bev=.01)
        S.box((.32, .05, .12), ((a + b) / 2, -.03, 1.0), STEEL, bev=.01)     # food slot
        S.box((.14, .1, .26), (b - .1, -.05, 1.05), STEEL, bev=.012); S.cyl(.02, .02, (b - .1, -.105, 1.1), BRASS, 'y', 12)    # lock box
        for z in (.4, 1.6): S.box((.04, .06, .1), (a - .02, -.02, z), BLACK, bev=.008)     # hinges
        S.box((.32, .01, .1), ((a + b) / 2, -.04, 2.25), PAPER, bev=.002)
    S.text('B1', .07, (.75, -.046, 2.25), INK); S.text('B2', .07, (2.4, -.046, 2.25), INK)
    xs = [CXL + .1 + k * .11 for k in range(int((CXR - CXL - .2) / .11) + 1)]
    for x in xs:
        if abs(x - 1.45) < .07: continue
        S.cyl(.018, 1.94 if any(a - .02 < x < b + .02 for a, b in DOORS) else 2.55, (x, 0, .99 if any(a - .02 < x < b + .02 for a, b in DOORS) else 1.3), CBAR, seg=8, bev=.004)
    for (a, b) in DOORS:     # transom bars over the doors
        for x in xs:
            if a < x < b: S.cyl(.016, .55, (x, 0, 2.3), CBAR, seg=8, bev=.004)
# cells: walls, bunks, sink, window
S.box((CXR - CXL, .2, 2.9), ((CXL + CXR) / 2, CE + .1, 1.45), BLOCK, bev=0)
S.box((.16, CE - CF, 2.65), (1.45, (CF + CE) / 2, 1.325), BLOCK, bev=0)
for (x0, x1) in ((CXL, 1.37), (1.53, CXR)):
    S.box((x1 - x0, CE - CF, .02), ((x0 + x1) / 2, (CF + CE) / 2, .012), CFLOOR, bev=0)
    S.box((x1 - x0, .02, .9), ((x0 + x1) / 2, CE - .01, .45), MINTD, bev=.004)
def bunk(x, y, double=True, rz=0):
    with S.at(x, y, 0, rz=rz):
        L, W = 1.9, .75
        for sx in (-1, 1):
            for sy in (-1, 1): S.box((.05, .05, 1.7 if double else .5), (sx * (L / 2 - .03), sy * (W / 2 - .03), (1.7 if double else .5) / 2), STEEL, bev=.01)
        for z in ((.42, 1.42) if double else (.42,)):
            S.box((L, W, .05), (0, 0, z), STEEL, bev=.012)
            S.box((L - .08, W - .08, .12), (0, 0, z + .085), MAT1, bev=.04, seg=3)
            S.grid(lambda u, v, z=z: ((u - .3) * L * .55 + L * .02, (v - .5) * (W - .02), z + .15 + .035 * math.sin(u * 7 + v * 3) * math.sin(v * pi) + .02), 10, 6, BLANK)
            S.box((.38, .26, .09), (-L / 2 + .26, 0, z + .19), SHEET, bev=.04, seg=3)
        if double:
            for k in range(5): S.box((.03, .03, .02), (L / 2 - .03, -W / 2 + .03, .55 + k * .2), STEEL, bev=.006) if False else S.box((.04, .3, .03), (L / 2 + .01, 0, .6 + k * .2), STEEL, bev=.008)
bunk(.55, CE - .42, True); bunk(2.35, CE - .42, False)
with S.at(3.05, 6.2, 0):    # steel sink, shelf, towel in cell B
    S.box((.36, .4, .26), (0, 0, .78), STEEL, bev=.03, seg=3); S.box((.26, .3, .04), (-.02, 0, .9), DALU, bev=.01); S.cyl(.015, .12, (.1, 0, 1.0), STEEL, seg=8)
    S.box((.12, .4, .5), (.1, 0, .4), STEEL, bev=.02); S.box((.2, .5, .03), (.05, 0, 1.4), STEEL, bev=.008)
    S.box((.06, .14, .2), (.0, .1, 1.5), mat('soapb', '#e8f4ff', var=.05), bev=.02); S.box((.08, .1, .07), (.0, -.12, 1.45), BINDS[2], bev=.01)
for x in (.55, 2.35):       # high slit windows on the cell back wall, snowy blue light
    S.box((.6, .24, .14), (x, CE + .1, 2.2), SKYN, bev=0)
    for q in range(4): S.cyl(.01, .14, (x - .2 + q * .13, CE, 2.2), BARS, seg=6, bev=.002)
    S.box((.7, .08, .2), (x, CE - .02, 2.2), STEEL, bev=.01) if False else S.box((.68, .06, .03), (x, CE - .02, 2.12), STEEL, bev=.008)
with S.at(.55, 5.95, 0):    # cell A: shoes, cup, book on the floor / ledge
    S.box((.12, .28, .08), (-.55, 0, .05), BLACK, bev=.03); S.box((.12, .28, .08), (-.4, .05, .05), BLACK, bev=.03)
    S.lathe([(0, 0), (.04, 0), (.045, .1), (0, .1)], (.6, .15, 0), BINDS[5], 14)
    S.box((.16, .22, .04), (.45, -.15, .03), BINDS[1], bev=.008, rot=(0, 0, .4))

# =============================================================== BACK WALL LEFT: shelves of binders, filing drawers, clock
S.group('shelves')
SX0, SX1, SD = -2.9, .15, .34
def binder(x, y, z, w, h, c, lean=0, rz=0, label=True):
    with S.at(x, y, z, rz=rz, ry=lean):
        S.box((w, .28, h), (0, 0, h / 2), c, bev=.01)
        S.box((w - .02, .26, h - .03), (0, .015, h / 2 + .0), PAGE, bev=.004) if False else None
        if label: S.box((w * .7, .004, .1), (0, -.141, h * .62), PAPER, bev=0, seg=1); S.box((w * .5, .003, .008), (0, -.144, h * .64), INK, bev=0, seg=1)
        S.cyl(.012, .006, (0, -.141, h * .2), BLACK, 'y', 10, bev=0)
with S.at(0, D - SD / 2 - .01, 0):
    bays = [(-2.9, -1.9, 'full'), (-1.9, -.9, 'full'), (-.9, .15, 'drawers')]
    for k, (x0, x1, kind) in enumerate(bays):
        for x in (x0, x1): S.box((.03, SD, 2.3), (x, 0, 1.15), STEEL, bev=.006)
        S.box((x1 - x0, .01, 2.3), ((x0 + x1) / 2, SD / 2 - .005, 1.15), DALU, bev=0)
        levels = [.05, .5, .95, 1.4, 1.85, 2.28] if kind == 'full' else [1.0, 1.42, 1.85, 2.28]
        for z in levels: S.box((x1 - x0 - .03, SD, .025), ((x0 + x1) / 2, 0, z), STEEL, bev=.006); S.box((x1 - x0 - .03, .012, .04), ((x0 + x1) / 2, -SD / 2, z), YEL if z < .1 else STEEL, bev=.004)
        for zi in range(len(levels) - 1):
            z0 = levels[zi] + .0125; x = x0 + .04; gap = levels[zi + 1] - z0 - .03
            while x < x1 - .08:
                rnd = r.random()
                if rnd < .06 and x < x1 - .4:        # a gap with a leaning binder
                    w = .075; binder(x + .1, -.02, z0, w, min(.32, gap), BINDS[r.randrange(8)], lean=.32); x += .2; continue
                if rnd < .1 and x < x1 - .4:          # an archive box
                    S.box((.3, .3, min(.25, gap)), (x + .15, -.0, z0 + min(.25, gap) / 2), CARD, bev=.01); S.box((.12, .004, .06), (x + .15, -.152, z0 + .12), PAPER, bev=0, seg=1)
                    S.box((.08, .004, .03), (x + .15, -.152, z0 + .18), BLACK, bev=0, seg=1); x += .32; continue
                w = r.choice((.06, .075, .09, .1)); hh = min(.32 + J(.02), gap); c = BINDS[r.choice((0, 1, 1, 2, 3, 4, 5, 1, 7, 6))]
                binder(x + w / 2, -.02 + J(.01), z0, w - .006, hh, c); x += w
        if kind == 'drawers':   # two 3-drawer lateral files under the shelves
            for q in range(2):
                cx = x0 + .27 + q * .52
                S.box((.5, SD, .96), (cx, 0, .48), MINTD, bev=.012)
                for d in range(3):
                    S.box((.47, .012, .28), (cx, -SD / 2 - .005, .17 + d * .31), MINT, bev=.006); S.box((.16, .025, .025), (cx, -SD / 2 - .02, .26 + d * .31), ALU, bev=.008)
                    S.box((.1, .004, .045), (cx, -SD / 2 - .012, .2 + d * .31), PAPER, bev=0, seg=1)
                S.box((.5, .02, .3), (cx, -SD / 2 - .15, .79), MINT, bev=.006, rot=(0, 0, 0)) if (q == 0 and False) else None
    # archive boxes on top of the shelving
    for k, x in enumerate((-2.65, -2.25, -1.6, -1.25, -.6, -.2)):
        S.box((.36, .3, .28), (x, 0, 2.43), CARD, bev=.01); S.box((.38, .32, .05), (x, 0, 2.56), CARD, bev=.008)
        S.box((.2, .004, .08), (x, -.161, 2.43), PAPER, bev=0, seg=1); S.text(('2014', '2015', '2016', '2016', '2017', 'MISC')[k], .05, (x, -.165, 2.43), INK)
S.group('wall')
# sign above the shelves and a clock (between sign and ceiling)
with S.at(-1.4, D - .02, 2.75):
    S.cyl(.13, .05, (0, 0, 0), WHITE, 'y', 28, bev=.012); S.cyl(.115, .006, (0, -.028, 0), BOARD, 'y', 28, bev=0); S.cyl(.135, .03, (0, .005, 0), BLACK, 'y', 28, bev=.006)
    for q in range(12): a = q * pi / 6; S.box((.008, .004, .02), (.095 * math.sin(a), -.032, .095 * math.cos(a)), INK, bev=0, seg=1, rot=(0, a, 0))
    S.box((.012, .004, .065), (.02, -.034, .02), INK, bev=0, seg=1, rot=(0, .9, 0)); S.box((.008, .004, .09), (-.03, -.036, .03), INK, bev=0, seg=1, rot=(0, -.75, 0)); S.box((.004, .004, .1), (.04, -.038, -.02), RED, bev=0, seg=1, rot=(0, 2.1, 0))
    mark('clock', (0, -.03, 0), (0, -1, 0))
for sx in (-1, 1):
    with S.at(-1.4 + sx * .85, D - .03, 2.72):
        S.box((.55, .04, .2), (0, 0, 0), NAVY, bev=.01); S.box((.52, .01, .015), (0, -.022, -.07), YEL, bev=0, seg=1)
        S.text('RECORDS' if sx < 0 else 'BOOKING', .1, (0, -.024, .01), WHITE, sp=1.1)
# left wall: filing cabinets at the back, release board, bulletin board, fire extinguisher
S.group('shelves')
for k, y in enumerate((3.12, 3.68)):
    with S.at(-HX + .26, y, 0, rz=-pi / 2):
        S.box((.52, .5, 1.32), (0, 0, .66), (MINTD, NAVY)[k], bev=.012)
        for d in range(4):
            S.box((.48, .012, .3), (0, -.255, .17 + d * .32), (MINT, STEEL)[k], bev=.006); S.box((.14, .025, .025), (0, -.27, .27 + d * .32), ALU, bev=.008)
            S.box((.1, .004, .045), (0, -.262, .21 + d * .32), PAPER, bev=0, seg=1)
        if k == 0: S.box((.48, .3, .3), (0, -.4, .17 + 2 * .32), (MINT,)[0], bev=.006); S.box((.44, .26, .05), (0, -.4, .36 + 2 * .32), PAGE, bev=.004)   # one drawer pulled out with files
        S.box((.4, .32, .02), (0, 0, 1.33), PAPER, bev=.002, rot=(0, 0, .1)) if k else binder(0, 0, 1.32, .09, .3, BINDS[1], lean=.0, label=True)
        if k: binder(-.1, .0, 1.33, .09, .3, BINDS[0]); binder(.0, .0, 1.33, .09, .3, BINDS[3]); binder(.12, .02, 1.33, .09, .29, BINDS[2], lean=-.25)
S.group('wall')
with S.at(-HX + .02, 1.75, 1.62):    # release board
    S.box((.03, 1.56, 1.01), (0, 0, 0), ALU, bev=.01); S.box((.01, 1.5, .95), (.017, 0, 0), BOARD, bev=0); S.box((.08, 1.4, .03), (.04, 0, -.5), ALU, bev=.006)
    mark('releaseboard', (.025, 0, 0), (1, 0, 0))
    S.box((.006, 1.5, .1), (.022, 0, .42), NAVY, bev=0, seg=1); S.text('RELEASE SCHEDULE', .06, (.026, 0, .42), WHITE, rot=(pi / 2, 0, pi / 2))
    for q in range(7): S.box((.005, 1.44, .006), (.022, 0, .33 - q * .11), INK, bev=0, seg=1)
    for y in (-.3, .25): S.box((.005, .006, .78), (.022, y, -.03), INK, bev=0, seg=1)
    for q in range(6):
        S.box((.005, .32 + .15 * r.random(), .02), (.023, -.5, .27 - q * .11), BLUEI, bev=0, seg=1)
        S.box((.005, .25, .02), (.023, -.02, .27 - q * .11), INK, bev=0, seg=1); S.box((.005, .2 + .1 * r.random(), .02), (.023, .5, .27 - q * .11), RED if q == 2 else GRNI, bev=0, seg=1)
    for q, c in enumerate((REDW, NAVY, GRNI)): S.cyl(.008, .11, (.07, -.3 + q * .16, -.47), c, 'y', 8)
    for q in range(4): S.cyl(.016, .012, (.028, -.6 + q * .4, .47), [PINR, PINB, PINY, PINR][q], 'x', 10)
with S.at(-HX + .02, .5, 1.55):     # bulletin board
    S.box((.04, .8, .72), (0, 0, 0), OAK, bev=.012); S.box((.01, .74, .66), (.022, 0, 0), CORK, bev=0)
    for k, (u, v, w, h, c) in enumerate([(-.2, .16, .22, .28, PAPER), (.1, .18, .2, .24, NOTES[2]), (.26, .05, .14, .14, NOTES[0]), (-.22, -.17, .2, .22, NOTES[3]),
                                         (.05, -.12, .24, .3, PAPER), (.27, -.2, .14, .14, NOTES[1])]):
        with S.at(.03, u, v, rx=J(.08)):
            S.box((.006, w, h), (0, 0, 0), c, bev=.001, seg=1)
            for q in range(4): S.box((.004, w * .7, .008), (.004, 0, h * .3 - q * h * .18), INK if q else REDW, bev=0, seg=1)
            S.sph(.012, (.01, 0, h / 2 - .02), [PINR, PINB, PINY][k % 3], seg=8)
    mark('bulletin', (.03, 0, 0), (1, 0, 0))
    S.box((.006, .5, .07), (.025, 0, .3), NAVY, bev=0) if False else None
with S.at(-HX + .12, 2.75, 0):   # fire extinguisher on a bracket
    S.box((.04, .14, .3), (-.08, 0, .72), DALU, bev=.008); S.cyl(.075, .5, (0, 0, .55), REDW, seg=18, bev=.03); S.cyl(.03, .08, (0, 0, .84), BLACK, seg=10); S.box((.09, .03, .02), (.02, 0, .9), BLACK, bev=.006)
    S.pipe([(.03, 0, .86), (.08, 0, .82), (.09, 0, .5)], .012, BLACK, seg=6, fil=.05); S.box((.006, .1, .12), (.074, 0, .58), PAPER, bev=0)
    S.box((.01, .2, .26), (-.09, 0, 1.25), REDW, bev=.004); S.text('FIRE', .05, (-.083, 0, 1.28), WHITE, rot=(pi / 2, 0, pi / 2))

# =============================================================== DESK HELPERS (copied from copsroom.py, beige 2017 county kit)
def monitor(x, y, z, a=0, w=.56, h=.34, name=None):
    with S.at(x, y, z, rz=a):
        S.box((.24, .18, .014), (0, .05, .007), PLAS, bev=.004); S.box((.06, .035, .3), (0, .08, .16), PLAS, bev=.008)
        S.box((w, .03, h), (0, .04, .14 + h / 2), BLACK, bev=.01); S.box((w - .03, .004, h - .03), (0, .024, .14 + h / 2 + .005), SCR, bev=0, seg=1)
        S.box((w * .7, .05, h * .6), (0, .07, .14 + h / 2), PLAS, bev=.02)     # back hump
        S.box((.03, .004, .006), (w / 2 - .04, .024, .152), GRNL, bev=0, seg=1)
        if name: mark(name, (0, .022, .14 + h / 2 + .005), (0, -1, 0), f'{w - .03:.2f} w x {h - .03:.2f} h')
def tower(x, y, rz=0):
    with S.at(x, y, 0, rz=rz):
        S.box((.2, .45, .44), (0, 0, .22), BEIGE, bev=.012); S.box((.17, .01, .1), (0, -.226, .36), PLAS, bev=.004); S.box((.12, .01, .02), (0, -.228, .28), BLACK, bev=.002)
        S.cyl(.012, .01, (.05, -.228, .14), GRNL, 'y', 8, bev=0); S.box((.02, .01, .1), (-.05, -.228, .14), DALU, bev=.002)
def keyboard(x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.box((.44, .15, .018), (0, 0, .009), BEIGE, bev=.006)
        for i in range(13):
            for j in range(4): S.box((.026, .026, .01), (-.195 + i * .0325, -.05 + j * .033, .021), OFFW, bev=.003, seg=1)
        S.sph(.03, (.3, -.01, .006), BEIGE, sc=(.7, 1, .5), seg=10); S.box((.24, .2, .003), (.3, 0, .0015), NAVY, bev=.001, seg=1)
def mug(x, y, z, k=0):
    with S.at(x, y, z, rz=J(pi)):
        S.lathe([(0, 0), (.036, 0), (.04, .095), (.036, .095), (.032, .01), (0, .01)], (0, 0, 0), MUGS[k % 5], 18); S.cyl(.034, .004, (0, 0, .08), COFFEE, seg=14, bev=0)
        S.pipe([(.036, 0, .075), (.065, 0, .07), (.065, 0, .03), (.036, 0, .025)], .007, MUGS[k % 5], seg=6, fil=.02)
def papers(x, y, z, n=4, a=0):
    for q in range(n): S.box((.21, .297, .002), (x + J(.03), y + J(.03), z + .001 + q * .0025), PAPER, bev=0, seg=1, rot=(0, 0, a + J(.25)))
def tray(x, y, z, a=0, n=2):
    with S.at(x, y, z, rz=a):
        for q in range(n):
            S.box((.26, .34, .012), (0, 0, .006 + q * .08), BLACK, bev=.004)
            for sx in (-1, 1): S.box((.012, .34, .07), (sx * .125, 0, .04 + q * .08), BLACK, bev=.003)
            papers(0, 0, .012 + q * .08, 2, 0)
def chair(x, y, rz, col=CHK, back=-.12):
    """office chair, sitter faces local +y, seat top .51"""
    with S.at(x, y, 0, rz=rz):
        for k in range(5):
            a = k * math.tau / 5 + .3; S.pipe([(0, 0, .1), (.28 * math.cos(a), .28 * math.sin(a), .07)], .018, BLACK, seg=8, fil=0); S.sph(.028, (.3 * math.cos(a), .3 * math.sin(a), .03), RUB, seg=8)
        S.cyl(.05, .07, (0, 0, .1), BLACK, seg=12); S.cyl(.022, .3, (0, 0, .28), ALU, seg=10); S.box((.24, .2, .05), (0, 0, .42), BLACK, bev=.015)
        S.box((.5, .48, .07), (0, .02, .475), col, bev=.03, seg=3)
        S.pipe([(0, -.15, .44), (0, -.27, .5), (0, -.27, .62)], .025, BLACK, seg=8, fil=.06)
        with S.at(0, -.27, .9, rx=back): S.box((.46, .07, .55), (0, 0, 0), col, bev=.035, seg=3); S.box((.4, .02, .5), (0, -.04, 0), BLACK, bev=.01)
        for sx in (-1, 1): S.pipe([(sx * .22, -.05, .44), (sx * .26, -.05, .5), (sx * .26, .0, .64)], .014, BLACK, seg=6, fil=.04); S.box((.06, .26, .03), (sx * .26, .02, .655), BLACK, bev=.012)
def phone(x, y, z, a=0):
    """desk phone, handset on the cradle, coiled cord to the left side"""
    with S.at(x, y, z, rz=a):
        S.box((.2, .22, .045), (0, 0, .025), BLACK, bev=.015, rot=(-.18, 0, 0)); S.box((.22, .06, .05), (0, .07, .065), BLACK, bev=.015)
        for i in range(3):
            for j in range(4): S.box((.026, .02, .01), (-.02 + i * .034, -.07 + j * .028, .052 - j * .005), WHITE, bev=.003, seg=1)
        S.box((.05, .1, .006), (-.075, -.03, .052), mat('lcd', '#9fd0a0', 'flat', grime=0), bev=.002); S.cyl(.008, .005, (.07, .085, .093), REDL, 'z', 8, bev=0)
        with S.at(0, .06, .1):   # handset
            S.box((.24, .055, .035), (0, 0, 0), BLACK, bev=.016, seg=3)
            for sx in (-1, 1): S.box((.065, .07, .045), (sx * .1, -.005, -.015), BLACK, bev=.018, seg=3)
        pts = []; s0, s1 = Vector((-.13, .06, .08)), Vector((-.11, -.06, -.05)); N = 70
        for k in range(N + 1):   # coiled cord: helix around a sagging path from the handset to the base, over the desk edge
            t = k / N; c = s0.lerp(Vector((-.3, -.12, -.12)), t) if t < .5 else Vector((-.3, -.12, -.12)).lerp(Vector((-.12, -.08, .0)), (t - .5) * 2)
            c.z -= .06 * math.sin(t * pi); ang = t * 22 * math.tau; pts.append(c + Vector((0, .014 * math.cos(ang), .014 * math.sin(ang))))
        S.pipe(pts, .0035, BLACK, seg=5, fil=.002, arc=1)
        mark('phone', (0, 0, 0))

# =============================================================== DESK ISLAND with two workstations
S.group('desks')
IX0, IX1, IY0, IY1 = -1.35, -.55, .95, 2.55
icx, icy = (IX0 + IX1) / 2, (IY0 + IY1) / 2
S.box((IX1 - IX0, IY1 - IY0, .035), (icx, icy, .7375), LAM, bev=.008); S.box((IX1 - IX0 + .01, IY1 - IY0 + .01, .03), (icx, icy, .71), OAKD, bev=.006)
for yy in (IY0 + .04, IY1 - .04): S.box((IX1 - IX0 - .04, .04, .7), (icx, yy, .35), NAVY, bev=.008)     # end panels
S.box((.03, IY1 - IY0 - .1, .45), (icx, icy, .45), NAVY, bev=.006)                                     # central modesty panel
S.box((IX1 - IX0, .03, .5), (icx, IY0 + .015, .45), YEL, bev=.006) if False else None
S.box((IX1 - IX0 - .06, .012, .08), (icx, IY0 + .015, .62), YEL, bev=.004)                                 # yellow stripe on the front end
with S.at(icx, IY0 + .005, .38):
    S.box((.5, .01, .16), (0, 0, 0), WHITE, bev=.004); S.text('BOOKING', .08, (0, -.007, 0), NAVY, sp=1.1)
for (px, py) in ((IX0 + .2, IY1 - .35), (IX1 - .2, IY0 + .55)):     # drawer pedestals
    S.box((.36, .5, .6), (px, py, .31), MINT, bev=.012)
    for q in range(3): S.box((.012, .46, .17), (px + (.185 if px > icx else -.185), py, .13 + q * .19), MINTD, bev=.004); S.box((.02, .12, .015), (px + (.195 if px > icx else -.195), py, .2 + q * .19), ALU, bev=.005)
TOP = .755
# workstation A (hero): sitter on the left side facing +x, monitor angled 25 degrees toward the camera, phone in front
chair(-1.85, 1.35, -pi / 2, CHN); monitor(-1.1, 1.32, TOP, -1.134, name='monitorA'); keyboard(-1.18, 1.62, TOP, -pi / 2 + .08)
phone(-1.2, 1.03, TOP, -pi / 2 + .25); mug(-1.25, 2.02, TOP, 0); tower(-1.12, 2.15, pi / 2) if False else None
papers(-1.0, 1.95, TOP, 4, .3); S.box((.08, .14, .01), (-1.26, 1.86, TOP + .005), NOTES[0], bev=.002, rot=(0, 0, .2))
for q in range(3): S.box((.06, .004, .06), (-1.1 + .07 * (q - 1), 1.355, TOP + .45 + J(.03)), NOTES[q % 3], bev=0, seg=1, rot=(0, 0, -1.134 + J(.1))) if False else None
# workstation B: sitter on the right side facing -x
chair(-.05, 2.15, pi / 2, CHK); monitor(-.8, 2.18, TOP, 1.134, name='monitorB'); keyboard(-.72, 1.92, TOP, pi / 2 - .08)
mug(-.65, 2.45, TOP, 2); tray(-.85, 1.45, TOP, .1, 2); papers(-.7, 1.2, TOP, 3, -.2)
S.cyl(.03, .1, (-.95, 2.42, TOP + .05), BLACK, seg=12); [S.cyl(.004, .14, (-.95 + J(.015), 2.42 + J(.015), TOP + .09), (REDW, NAVY, BLUEI)[q], seg=6) for q in range(3)]   # pen pot
tower(-1.15, 2.3, 0); tower(-.75, 1.0, pi) if False else None
S.box((.2, .14, .06), (-.95, 1.75, TOP + .03), DALU, bev=.012); S.box((.15, .01, .02), (-.95, 1.68, TOP + .05), BLACK, bev=.003)   # stamp pad / label printer
with S.at(-.95, 1.75, TOP + .06): S.cyl(.03, .1, (0, 0, .05), OAKD, seg=12) if False else None
# floor: towers under the desk, bin
tower(-1.1, 2.3, pi / 2) if False else None
def bin_(x, y):
    S.lathe([(0, 0), (.12, 0), (.14, .34), (.13, .34), (.11, .02), (0, .02)], (x, y, 0), DALU, 18); S.grid(lambda u, v: (x + .13 * math.cos(u * math.tau) * (1 + .05 * math.sin(u * 30)), y + .13 * math.sin(u * math.tau), .3 + v * .06 + .01 * math.sin(u * 17)), 18, 2, PAPER)
bin_(-1.6, 2.4); bin_(.35, 1.25)
with S.at(icx, icy, 0): mark('deskisland', (0, 0, TOP))

# =============================================================== RIGHT WALL: side desk with the open binder, CCTV bank, keys, cooler
S.group('props')
SDX0, SDX1, SDY0, SDY1 = 2.22, 2.92, .6, 1.9
with S.at((SDX0 + SDX1) / 2, (SDY0 + SDY1) / 2, 0):
    w, d = SDX1 - SDX0, SDY1 - SDY0
    S.box((w, d, .035), (0, 0, .7425), OAK, bev=.008)
    for sy in (-1, 1): S.box((w - .06, .04, .72), (0, sy * (d / 2 - .04), .36), STEEL, bev=.008)
    S.box((.04, d - .1, .5), (w / 2 - .06, 0, .45), STEEL, bev=.006)
    S.box((.45, .4, .6), (0, -d / 2 + .3, .31), MINTD, bev=.012); [S.box((.01, .36, .17), (-.23, -d / 2 + .3, .13 + q * .19), MINT, bev=.004) for q in range(3)]
STOP = .76
with S.at(2.5, 1.25, STOP):   # the fat open binder (the paper records), pages along y
    S.box((.34, .3, .006), (0, -.15, .003), BINDS[1], bev=.003, rot=(0, 0, 0)); S.box((.34, .3, .006), (0, .15, .003), BINDS[1], bev=.003)
    S.box((.34, .03, .01), (0, 0, .005), BINDS[1], bev=.003)
    for sy in (-1, 1):   # thick page blocks, curved
        S.grid(lambda u, v, sy=sy: (((u if sy > 0 else 1 - u) - .5) * .3, sy * (.01 + v * .27), .006 + .085 * (1 - v ** 2.5) * (1 - .3 * v) + .004 * math.sin(v * pi)), 6, 10, PAGE)
        S.box((.3, .26, .05), (0, sy * .145, .028), PAGE, bev=.006) if False else None
        for q in range(8): S.box((.22, .004, .003), (0, sy * (.06 + q * .025), .057 - .045 * ((.06 + q * .025) / .28) ** 2.5 + .003), INK if not (sy > 0 and q == 3) else RED, bev=0, seg=1, rot=(0, 0, pi / 2) if False else (0, 0, 0)) if False else None
    for sy in (-1, 1):
        for q in range(9):
            v = (.06 + q * .022) / .28; zz = .006 + .085 * (1 - v ** 2.5) * (1 - .3 * v) + .004 * math.sin(v * pi) + .002
            S.box((.2 if q % 3 else .12, .005, .002), (-.01, sy * (.01 + v * .27), zz), INK, bev=0, seg=1)
    v = (.06 + 4 * .022) / .28; zz = .006 + .085 * (1 - v ** 2.5) * (1 - .3 * v) + .004 * math.sin(v * pi) + .0025
    S.box((.24, .016, .002), (0, .01 + v * .27, zz), mat('hilite', '#fff04a', 'flat', grime=0), bev=0, seg=1)    # highlighted entry on the right page
    for q in range(3): S.lathe([(.022, -.012), (.026, 0), (.022, .012)], (-.09 + q * .09, 0, .04), ALU, 12, rot=(0, pi / 2, 0)) if False else S.cyl(.022, .006, (-.1 + q * .1, 0, .05), ALU, 'x', 12, bev=0)
    PE = mat('clpagee', '#efe6cc', var=.05, grime=.2)
    for sy in (-1, 1):
        for ex in (-1, 1):   # page edges; flip u where needed so every face's normal points out (the light bake is one-sided)
            S.grid(lambda u, v, sy=sy, ex=ex: (ex * .15, sy * (.01 + (u if sy * ex > 0 else 1 - u) * .27), .006 + v * (.085 * (1 - (u if sy * ex > 0 else 1 - u) ** 2.5) * (1 - .3 * (u if sy * ex > 0 else 1 - u)) + .004 * math.sin((u if sy * ex > 0 else 1 - u) * pi))), 8, 2, PE)
    mark('openbinder', (0, 0, .045), (0, 0, 1), '0.30 x 0.56 (pages along z)')
with S.at(2.5, 1.25, STOP): pass
binder(2.75, .78, STOP, .1, .3, BINDS[0], rz=pi / 2 + .2) if False else None
with S.at(2.78, .8, STOP):    # a short stack of closed binders, pen, mug, desk lamp
    for q in range(3): S.box((.3, .26, .07), (0, 0, .035 + q * .072), BINDS[(q * 3) % 8], bev=.01, rot=(0, 0, J(.15)))
S.cyl(.005, .14, (2.38, 1.55, STOP + .007), NAVY, 'x', 8, rot=(0, pi / 2, .6)); mug(2.7, 1.72, STOP, 3)
with S.at(2.8, 1.62, STOP):
    S.cyl(.07, .02, (0, 0, .01), YEL, seg=16); S.pipe([(0, 0, .02), (0, 0, .3), (-.12, -.1, .42)], .012, YEL, seg=8, fil=.06)
    with S.at(-.14, -.12, .42, ry=.9, rz=.7): S.lathe([(0, 0), (.08, -.0), (.07, .06), (.03, .1), (0, .1)], (0, 0, -.05), YEL, 18, rot=(pi, 0, 0)); S.cyl(.06, .006, (0, 0, -.052), BULBC, seg=14, bev=0)
with S.at(1.85, 1.25, 0):     # stool for the records check
    S.cyl(.18, .05, (0, 0, .6), CHR, seg=18, bev=.02); S.cyl(.03, .5, (0, 0, .33), ALU, seg=10)
    for k in range(4): a = k * pi / 2 + .4; S.pipe([(0, 0, .08), (.2 * math.cos(a), .2 * math.sin(a), .02)], .016, BLACK, seg=6, fil=0)
    S.lathe([(.15, 0), (.16, .02)], (0, 0, .3), ALU, 16) if False else S.pipe([(.15 * math.cos(t * math.tau / 24), .15 * math.sin(t * math.tau / 24), .28) for t in range(25)], .008, ALU, seg=6, fil=0)
S.group('wall')
with S.at(HX - .02, 1.15, 2.06):     # CCTV bank: steel rack, 2 x 3 monitors facing -x
    S.box((.06, 1.36, .66), (0, 0, 0), BLACK, bev=.01)
    for q in (-1, 1): S.box((.08, .04, .7), (-.02, q * .7, 0), STEEL, bev=.008)
    for i, z in enumerate((.14, -.14)):
        for j, y in enumerate((-.4, 0, .4)):
            S.box((.04, .39, .27), (-.04, y, z), PLAS, bev=.01); S.box((.004, .36, .25), (-.062, y, z), SCR, bev=0, seg=1)
            S.box((.004, .03, .008), (-.063, y + .16, z - .123), GRNL, bev=0, seg=1)
            mark(f'cctv{i}{j}', (-.065, y, z), (-1, 0, 0), '0.36 w x 0.25 h')
    S.box((.05, .5, .07), (-.02, 0, .42), NAVY, bev=.006); S.text('CCTV', .05, (-.047, 0, .42), WHITE, rot=(pi / 2, 0, -pi / 2))
    S.cyl(.008, .006, (-.05, .22, .42), REDL, 'x', 8, bev=0)
with S.at(HX - .02, 3.2, 1.5):       # keys on hooks
    S.box((.03, .62, .46), (0, 0, 0), OAK, bev=.01); S.box((.006, .56, .06), (-.018, 0, .17), YEL, bev=0); S.text('KEYS', .045, (-.022, 0, .17), INK, rot=(pi / 2, 0, -pi / 2))
    for i in range(2):
        for j in range(5):
            y = -.22 + j * .11; z = .04 - i * .2; S.cyl(.006, .04, (-.03, y, z), BRASS, 'x', 6, bev=0)
            if (i * 5 + j) in (3, 7): continue   # empty hooks
            S.pipe([(-.05 + .01 * math.cos(t * math.tau / 10), y + .025 * math.sin(t * math.tau / 10), z - .03 + .025 * math.cos(t * math.tau / 10)) for t in range(11)], .003, KEYS, seg=5, fil=0)
            for q in range(2 + (i + j) % 2):
                with S.at(-.05, y + J(.02), z - .07 - q * .005, rx=J(.4)): S.box((.006, .016, .06), (0, 0, 0), (KEYS, BRASS)[q % 2], bev=.002); S.cyl(.012, .006, (0, 0, .035), (KEYS, BRASS)[q % 2], 'x', 8, bev=0)
            S.box((.004, .03, .025), (-.04, y, z - .12), (RED, BLUEI, GRNI, PINY)[(i + j) % 4], bev=.002)
    mark('keys', (-.03, 0, 0), (-1, 0, 0))
S.group('props')
with S.at(2.7, 2.45, 0):   # water cooler
    S.box((.3, .3, .9), (0, 0, .45), WHITE, bev=.03, seg=3); S.box((.2, .02, .16), (0, -.155, .7), DALU, bev=.01); [S.box((.03, .03, .05), (q * .06, -.17, .74), [REDW, BLUEI][q > 0], bev=.006) for q in (-1, 1)]
    S.lathe([(0, 0), (.13, 0), (.14, .05), (.14, .3), (.12, .36), (.04, .4), (.04, .44), (0, .44)], (0, 0, .9), GLASSB, 22)
    for q in range(3): S.lathe([(.142, 0), (.142, .012)], (0, 0, .97 + q * .09), GLASSB, 22)
    S.box((.22, .02, .1), (0, -.151, .3), DALU, bev=.006); S.cyl(.03, .25, (.19, 0, .65), ALU, seg=10)
with S.at(2.35, 2.75, 0, rz=.5):  # yellow wet-floor sign
    for sy in (-1, 1): S.box((.28, .015, .6), (0, sy * .08, .3), YEL, bev=.01, rot=(sy * .27, 0, 0))
    S.text('CAUTION', .045, (0, -.17, .4), INK, rot=(pi / 2 - .27, 0, 0))
with S.at(HX - .02, .35, 1.6):     # notice: visiting hours (faces -x)
    S.box((.01, .34, .46), (0, 0, 0), PAPER, bev=.002); S.box((.012, .3, .08), (-.002, 0, .16), NAVY, bev=0); S.text('VISITING', .045, (-.009, 0, .16), WHITE, rot=(pi / 2, 0, -pi / 2))
    for q in range(5): S.box((.012, .24 - q * .02, .012), (-.002, 0, .05 - q * .05), INK, bev=0, seg=1)
# front left: plant, chairs for the public, printer
def plant(x, y, s=1.0):
    with S.at(x, y, 0, sc=s):
        S.lathe([(0, 0), (.15, 0), (.19, .45), (.2, .47), (.17, .47), (.0, .44)], (0, 0, 0), POTT, 22); S.cyl(.165, .02, (0, 0, .43), SOIL, seg=18)
        for k in range(16):
            a = k * 2.4; rr = .03 + .07 * r.random(); h_ = .45 + .5 * r.random()
            with S.at(rr * math.cos(a), rr * math.sin(a), .44, rz=a, ry=J(.2)):
                S.grid(lambda u, v, h_=h_: ((u - .5) * .07 * (1 - v * .8), .03 * math.sin(u * pi), v * h_), 3, 6, LEAF if k % 2 else LEAF2)
plant(-2.7, .3, .8)
with S.at(-.3, 3.85, 0):   # printer / fax on a cabinet beside the shelves (front of the drawers is free)
    pass
with S.at(.38, 3.7, 0):    # copier between shelves and gate
    S.box((.5, .5, .85), (0, 0, .425), OFFW, bev=.02)
    for q in range(3): S.box((.46, .01, .2), (0, -.255, .15 + q * .23), WHITE, bev=.004); S.box((.14, .015, .02), (0, -.263, .23 + q * .23), ALU, bev=.004)
    S.box((.5, .46, .14), (0, .02, .92), WHITE, bev=.02); S.box((.4, .3, .02), (0, .05, 1.0), DALU, bev=.006); S.box((.14, .06, .03), (.16, -.2, .97), BLACK, bev=.006)
    S.box((.04, .005, .02), (.13, -.232, .98), GRNL, bev=0); papers(-.05, -.05, .99, 2, .1)
with S.at(-2.35, 1.0, 0):      # a public chair by the line
    for sx in (-1, 1):
        for sy in (-1, 1): S.cyl(.014, .44, (sx * .2, sy * .2, .22), ALU, seg=8)
    S.box((.48, .46, .05), (0, 0, .46), BLUEI, bev=.02); S.box((.46, .04, .4), (0, .22, .72), BLUEI, bev=.02, rot=(-.1, 0, 0))
    S.box((.3, .22, .06), (.0, -.02, .52), mat('clbag', '#7a3a2a', 'cloth', var=.1), bev=.03) if False else None
with S.at(-2.5, 2.25, 0, rz=pi / 2):     # file cart loaded with folders
    for z in (.18, .55, .9): S.box((.7, .4, .025), (0, 0, z), STEEL, bev=.006)
    for sx in (-1, 1):
        for sy in (-1, 1): S.cyl(.014, .9, (sx * .33, sy * .18, .52), ALU, seg=8); S.sph(.035, (sx * .33, sy * .18, .04), RUB, seg=8)
    S.pipe([(-.33, .18, .97), (-.33, .18, 1.05), (.33, .18, 1.05), (.33, .18, .97)], .012, ALU, seg=6, fil=.04)
    for zi, z in enumerate((.19, .56, .91)):
        x = -.32
        while x < .3:
            w = r.choice((.03, .04, .05)); c = r.choice((mat('fold', '#f0c86a', var=.06), mat('fold2', '#e8a8a0', var=.06), BINDS[1], mat('fold', '#f0c86a', var=.06)))
            S.box((w - .004, .3, .24 if zi < 2 else .2), (x + w / 2, 0, z + .012 + (.12 if zi < 2 else .1)), c, bev=.004, rot=(0, J(.08), 0)); x += w


# =============================================================== LIGHT
world('#d0e4f0', .45)
area((-1.5, -4.8, 5.0), (0, 2.0, 1.2), 2.4, 440, '#fff2e0'); area((4.2, -3.2, 2.6), (0, 2.2, 1.4), 2.5, 160, '#e4f0ff'); area((-4.2, -2.6, 2.2), (0, 2.0, 1.2), 2.0, 100, '#f0f6ff')
for (i, j) in LIT:
    x = -HX + .3 + i * .6; y = CY0 + j * .6 + .3; area((x, y, H - .06), (x, y, 0), .55, 34, '#f4fbff')
for x in (.7, 2.2): area((x, (CB + CF) / 2, 2.5), (x, (CB + CF) / 2, 0), .5, 40, '#fff6e4')
for x in (.55, 2.35): area((x, 6.4, 2.3), (x, 6.4, 0), .7, 30, '#dfeaff')
area((1.45, 3.0, 2.0), (1.45, 6.4, 1.0), 1.6, 70, '#fff4e0')          # into the cell block through the gate
area((2.2, 1.25, 1.7), (2.5, 1.25, .76), .4, 14, '#ffe8b0')            # desk lamp on the open binder
area((0, 2.0, H + 1.6), (0, 2.0, H), 4, 160, '#fff4e4')
VIEWS = {'wide': ((0, -9.4, 2.3), (0, 2.2, 1.35), 6.5), 'high': ((0, -8.2, 5.6), (0, 2.6, 1.0), 6.8), 'desk': ((-2.1, -.6, 1.35), (-1.2, 1.6, 1.0), 1.9),
         'gate': ((.9, .2, 1.55), (1.5, 5.6, 1.2), 2.6), 'binder': ((1.6, .3, 1.55), (2.6, 1.3, 1.0), 1.4), 'ots': ((-2.25, 1.9, 1.35), (-1.1, 1.3, 1.05), 1.0),
         'shelves': ((-1.0, .3, 1.45), (-1.4, 4.0, 1.3), 3.0)}
ATLAS = {'a': ['shell', 'plenum', 'metal'], 'b': ['gate', 'cells'], 'c': ['shelves', 'wall'], 'd': ['desks', 'props']}
EYES = [(x, y, z) for x in (-3, -1.5, 0, 1.5, 3) for y in (-6, -2.5) for z in (.6, 1.6, 2.6, 5.0)] + \
       [(x, y, z) for x in (-2.2, -1.0, .2, 1.4, 2.2) for y in (.3, 1.3, 2.4, 3.4) for z in (.9, 1.25, 1.7)] + \
       [(x, y, z) for x in (.7, 1.45, 2.2) for y in (4.7, 5.3) for z in (1.0, 1.7)] + [(.75, 6.4, 1.5), (2.35, 6.3, 1.5)] + \
       [(-1, -1, 6.5), (1, -1, 6.5), (0, -1.6, -.15), (-2, -1.4, -.2), (2, -1.4, -.2)]
for m_ in MARKS: print(m_)
# ---- Linux / no-GPU fixes (as in copsroom.py): CPU denoise, dense cull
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
bset.main(S, VIEWS, 'countyjail', ATLAS, EYES)
