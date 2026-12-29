"""A cosy-but-dodgy 2020 Liverpool top-floor flat, kitchen-living room cut open like a doll's house: loft and slate roof above,
the stair hall below, Liverpool rooftops and a lit waterfront through the back window. Kitchen island in the middle (hero spot: a man
behind it photographs a block of cheese with his phone), sofa with its back to the camera facing a big TV showing a blue-v-red football
match, Everton-blue scarf over the TV, cash bundles in a sports bag by the island, burner phones charging front left.
No real logos, crests or text on buildings; the tower is a generic twin-clock-tower silhouette.

MARKS (three.js axes as loadBakedSet returns them: x right, y up, z = -blender y, front of the room at z 0, back wall at z -3.6):
  counter (island) top centre ..... (0.65, 0.95, -1.40)   top 1.70 wide (x -0.20..1.50) x 0.72 deep (z -1.04..-1.76), height 0.95
  stand behind the counter ........ (0.65, 0, -2.30)      clear floor x -0.15..1.45, z -1.80..-2.95 (back counter front edge at z -2.98)
  hero cheese board on the island .. (0.75, 0.97, -1.36)   (leave the centre of the island clear for the live cheese and phone)
  sofa seat (centre, seat height) .. (-1.45, 0.46, -1.75)  sofa faces the TV (-z), back to camera; seat x -2.25..-0.65
  stand in front of the sofa ....... (-1.45, 0, -2.60)     clear floor x -2.3..-0.65, z -2.2..-3.0 (TV unit front at z -3.18)
  TV screen centre ................. (-1.45, 1.32, -3.52)  screen 1.19 x 0.67, faces +z (football baked on; overlay a live plane at z -3.515)
  window centre .................... (0.70, 1.64, -3.62)   opening x 0.0..1.4, y 1.08..2.20 (night rooftops + waterfront behind)
  phones table top ................. (-2.15, 0.62, -0.62)  5 phones on charge + extension lead
  sports bag with cash ............. (1.70, 0, -1.25)       half hidden behind the island's right end
  open walking floor ............... z 0..-1.0 across the whole front, x -2.4..2.0
  room: x -2.6..2.6, floor y 0, ceiling y 2.55, front open at z 0; loft/roof y 2.8..4.7; stair hall below y -2.6..-0.3

  blender -b --factory-startup -P flat2020.py -- preview /tmp/p.png wide,mid,hero,sofa 45 12
  blender -b --factory-startup -P flat2020.py -- bake /tmp/bk 4096 2048 40   (draft 2048 1024 32), then python3 pack.py /tmp/bk sets/flat2020
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bset import *
reset(); S = Set(); r = random.Random(11); pi = math.pi
def J(a): return r.uniform(-a, a)
# ---- palette
MUST = mat('must', '#e2a23e', wear='#f3d9a0', wearamt=.3, var=.08, grime=.5); CREAMW = mat('creamw', '#f2e6cc', wear='#c9b896', wearamt=.3, grime=.5); CEIL = mat('ceil', '#f3eee2', grime=.45, var=.05)
TILEW = mat('tilew', '#f3f1ea', wear='#b8b4aa', wearamt=.4, var=.05); GROUT = mat('grout', '#a9a294', 'concrete', grime=.4)
CREAM = mat('cream', '#efe2c3', wear='#b9a988', wearamt=.45); FGRN = mat('fgrn', '#2f6a55', wear='#c8cdbb', wearamt=.5); NAVY = mat('navy', '#233a73', wear='#8a9cc8', wearamt=.5)
BRASS = mat('brass', '#d9a63c', wear='#f6dc92', var=.12); RED = mat('red', '#cf2f27', wear='#e8d6b4', wearamt=.5); BLUE = mat('blue', '#1f52b8', wear='#9fb4e8', wearamt=.4); YEL = mat('yel', '#f2b62c', wear='#7a6a4a'); ORA = mat('ora', '#e8772a', wear='#f3c08a')
WHITE = mat('white', '#f4f2ec', wear='#8a867e', wearamt=.4, var=.04); UPVC = mat('upvc', '#f6f6f2', wear='#c8c8c0', wearamt=.3, var=.03, grime=.5); BLACK = mat('black', '#25242b', wear='#6a6a72', wearamt=.4); RUB = mat('rub', '#34333b', var=.16)
STEEL = mat('steel', '#b4bac2', wear='#eef0f4', var=.1); DSTEEL = mat('dsteel', '#5b626c', wear='#a8aeb6', var=.14); CHROME = mat('chrome', '#d6dce2', wear='#ffffff', var=.06); COP = mat('cop', '#c9743c', wear='#f0b080', var=.14)
OAK = mat('oak', '#c98d4e', 'wood', wear='#e6bd85', wearamt=.5, col2='#96602f'); OAKD = mat('oakd', '#7d4a28', 'wood', wear='#b8834a', wearamt=.5, col2='#54301a'); PINE = mat('pine', '#dcb077', 'wood', wear='#f0d6a8', wearamt=.3, col2='#b98850')
BOARD = mat('board', '#b9773f', 'wood', wear='#e0aa70', wearamt=.4, col2='#8a5226', grime=.55); JOIST = mat('joist', '#c79a5e', 'wood', col2='#9a6c3a', grime=.4)
BRICK = mat('brick', '#b5523a', 'concrete', wear='#d58a6a', var=.2); BRICKD = mat('brickd', '#8e3f30', 'concrete', wear='#b8705a', var=.2); MORT = mat('mort', '#cfc6b4', 'concrete', grime=.3); CUT = mat('cut', '#e4dccb', 'concrete', var=.07, grime=.25)
SLATE = mat('slate', '#3e4a63', wear='#7d8aa6', wearamt=.5, var=.15); INSUL = mat('insul', '#f0c64a', 'cloth', grime=.3, var=.18); CARD = mat('card', '#c49a62', var=.12, wear='#e2c08e', wearamt=.4)
LINO1 = mat('lino1', '#efe3c6', var=.05, grime=.5); LINO2 = mat('lino2', '#c24a36', var=.08, grime=.5)
CLT = mat('clt', '#2b7a83', 'cloth', grime=.4); CLTD = mat('cltd', '#1f5a62', 'cloth', grime=.4); CLO = mat('clo', '#e8772a', 'cloth'); CLR = mat('clr', '#c62d2f', 'cloth'); CLY = mat('cly', '#f0c040', 'cloth')
CLB = mat('clb', '#1f4fb4', 'cloth', grime=.25); CLW = mat('clw', '#f4efe2', 'cloth', grime=.3); CLRUG = mat('clrug', '#a8342c', 'cloth', grime=.4); CLRUG2 = mat('clrug2', '#e6b54a', 'cloth', grime=.4); CLG = mat('clg', '#8b8f8c', 'cloth'); CLN = mat('cln', '#22305e', 'cloth')
PAPER = mat('paper', '#f5ecd2', var=.05, grime=.2); INK = mat('ink', '#211f28', 'flat', grime=0); FOIL = mat('foil', '#d4d8dc', var=.14, wear='#ffffff', wearamt=.6)
PITCH = mat('pitch', '#3fae3c', 'flat', grime=0); PITCH2 = mat('pitch2', '#34953a', 'flat', grime=0); LINEW = mat('linew', '#f4f8ff', 'flat', grime=0); SCR = mat('scr', '#16203a', 'flat', grime=0)
CHEESE = mat('cheese', '#f5c43a', var=.06, grime=.25); RIND = mat('rind', '#e0a224', var=.1, grime=.3); WAX = mat('wax', '#c8202a', var=.05, grime=.2)
N20 = mat('n20', '#8f6fb8', var=.08, grime=.3); N50 = mat('n50', '#d0443a', var=.08, grime=.3); N10 = mat('n10', '#e08a3a', var=.08, grime=.3); BAND = mat('band', '#f4ead0', 'flat', grime=.2)
LEAF = mat('leaf', '#3f8f3a', var=.18, grime=.4); LEAF2 = mat('leaf2', '#5fae44', var=.18, grime=.4); POT = mat('pot', '#c8653a', 'concrete', wear='#e8a070')
SKY = mat('sky', '#2a3f86', 'flat', grime=0); SKY2 = mat('sky2', '#4a5fb0', 'flat', grime=0); ROOFN = mat('roofn', '#2e3558', var=.12, grime=.3); HOUSE = mat('house', '#5a3e4a', 'concrete', var=.15, grime=.3); HOUSE2 = mat('house2', '#463a58', 'concrete', var=.15, grime=.3)
TOWER = mat('tower', '#9a9cb4', 'concrete', var=.1, grime=.35); DOME = mat('dome', '#4f8a7a', var=.12, grime=.3); RIVER = mat('river', '#1b2b5a', 'flat', grime=0); QUAY = mat('quay', '#6a6680', 'concrete', grime=.3)
WALLP = mat('wallp', '#8fae8a', wear='#d0d8c0', wearamt=.3, var=.08); STAIR = mat('stair', '#7a3f2a', 'wood', col2='#54281a'); CARPET = mat('clcarp', '#7a2a3a', 'cloth', grime=.5)
BULB = mat('bulb', '#fff0c4', glow=9); BULBC = mat('bulbc', '#eaf4ff', glow=7); REDL = mat('redl', '#ff4a32', glow=2.2)

HX, D, H = 2.6, 3.6, 2.55          # room half width, depth, ceiling
WX0, WX1, WZ0, WZ1 = 0.0, 1.4, 1.08, 2.2   # back window
TVX, TVZ = -1.45, 1.32
IX0, IX1, IY0, IY1, IH = -.2, 1.5, 1.04, 1.76, .95   # island
def socket(x, y, z, axis='-y'):
    rot = {'-y': (0, 0, 0), '-x': (0, 0, pi / 2), 'x': (0, 0, -pi / 2), 'y': (0, 0, pi)}[axis]
    with S.at(x, y, z, rz=rot[2]):
        S.box((.15, .014, .088), (0, 0, 0), WHITE, bev=.005); [S.box((.012, .006, .022), (q, -.009, .012), INK, bev=0) for q in (-.035, .035)]; S.box((.022, .006, .014), (0, -.009, -.02), INK, bev=0); S.box((.02, .008, .012), (.055, -.01, .03), RED, bev=.002)
# =============================================================== FLOOR, cut floor slab and the stair hall below
S.group('shell')
for j in range(int(D / .14) + 1):        # floorboards in the living half
    y = .07 + j * .14; x = -HX + (j * .37) % .9 - .9
    while x < -.35:
        L = r.uniform(.9, 1.6); a, b = max(x, -HX), min(x + L, -.35); x += L
        if b - a > .05: S.box((b - a - .006, .134, .03), ((a + b) / 2, y, -.015 + J(.002)), BOARD, bev=.004, seg=1)
T_ = .3
for i in range(int((HX + .35) / T_) + 1):   # lino tiles in the kitchen half
    for j in range(12):
        x = -.35 + T_ / 2 + i * T_; w = min(T_, HX - (x - T_ / 2))
        if w > .02: S.box((w - .004, T_ - .004, .02), (x - T_ / 2 + w / 2, T_ / 2 + j * T_, -.01), LINO1 if (i + j) % 2 else LINO2, bev=.002, seg=1)
S.box((.06, D, .012), (-.35, D / 2, .006), STEEL, bev=.003)
# floor slab in section: boards, joists, lath ceiling of the hall below
S.box((2 * HX + .5, .05, .03), (0, -.02, -.045), BOARD, bev=.004)
for i in range(18): S.box((.06, D + .2, .2), (-2.55 + i * .3, D / 2, -.16), JOIST, bev=.008)
S.box((2 * HX + .5, D + .2, .02), (0, D / 2, -.27), PINE, bev=.0); S.box((2 * HX + .5, D + .2, .035), (0, D / 2, -.3), CUT, bev=.0)
for i in range(30): S.box((.17, .03, .012), (-2.75 + i * .19, -.005, -.276), PINE, bev=.002, seg=1)
for i in range(18): S.box((.065, .02, .2), (-2.55 + i * .3, -.012, -.16), mat('joistc', '#e0b67a', 'wood', col2='#b8864a'), bev=.006)
S.pipe([(-2.8, .25, -.2), (2.8, .25, -.2)], .015, COP, seg=8); S.pipe([(-2.8, .35, -.12), (2.8, .35, -.12)], .009, mat('cabl', '#e8e6de'), seg=6)
S.group('below'); ZB = -2.6
S.box((2 * HX + .5, D + .3, .1), (0, D / 2, ZB - .05), mat('hallfl', '#b08a5a', 'wood', col2='#7a5430'), bev=0)
for k in range(9): S.box((2 * HX + .5, .02, .26), (0, D + .0, ZB + .13 + k * .27), WALLP if k % 2 else mat('wallp2', '#a9c2a0', var=.08), bev=.0)   # striped wallpaper
S.box((2 * HX + .5, .03, .14), (0, D - .03, ZB + .07), OAKD, bev=.006)
with S.at(-1.2, 0, ZB):     # stairs climbing to our door (behind the left wall)
    for k in range(9):
        S.box((1.0, .26, .19), (0, 1.2 + k * .26, .095 + k * .19), STAIR, bev=.01); S.box((.9, .27, .012), (0, 1.2 + k * .26, .196 + k * .19), CARPET, bev=.004)
        S.box((.025, .025, .8), (.48, 1.2 + k * .26, .6 + k * .19), WHITE, bev=.005)
    S.prism([(-.5, 0), (.5, 0), (.5, 1.75), (-.5, 0.04)], 1.07, 3.5, STAIR)
    S.pipe([(.48, 1.05, .95), (.48, 3.5, 2.65)], .025, OAKD, seg=10)
with S.at(1.5, D - .05, ZB + 1.45):   # meter cupboard, the door open
    S.box((.9, .1, .8), (0, 0, 0), CREAM, bev=.01); S.box((.8, .03, .7), (0, -.05, 0), mat('mboard', '#5a4a3a', 'wood'), bev=.004)
    for k, c in enumerate((BLACK, CREAM, BLACK)): S.box((.18, .1, .26), (-.26 + k * .26, -.1, .12), c, bev=.012); S.box((.12, .01, .05), (-.26 + k * .26, -.155, .17), PAPER, bev=.002)
    for k in range(6): S.pipe([(-.3 + k * .12, -.1, -.05), (-.3 + k * .12, -.1, -.34)], .012, [RED, BLACK, CLG, RED, BLACK, CLG][k] if False else [RED, BLACK, DSTEEL, RED, BLACK, DSTEEL][k], seg=6)
    S.box((.04, .5, .8), (.47, -.27, 0), CREAM, bev=.01, rot=(0, 0, -.9))
for k in range(4): S.box((.13, .06, .2), (2.1 - k * .15, D - .05, ZB + .95), [RED, CREAM, BLUE, CREAM][k], bev=.01); S.box((.1, .01, .015), (2.1 - k * .15, D - .085, ZB + 1.0), INK, bev=0)   # letter boxes
S.box((.55, .3, .02), (2.0, D - .4, ZB + .01), mat('clmat', '#6a4a2a', 'cloth'), bev=.0)
for k in range(6): S.box((.24, .18, .005), (1.9 + J(.3), D - .45 + J(.3), ZB + .02 + k * .006), [PAPER, CREAM, YEL][k % 3], bev=.0, rot=(0, 0, J(1)))   # post on the mat
def wheel_(x, y, z, rr):
    S.pipe([(x + rr * math.cos(a), y, z + rr * math.sin(a)) for a in [k * math.tau / 24 for k in range(24)]], .018, BLACK, closed=True, seg=6, fil=0)
    for k in range(8): S.pipe([(x, y, z), (x + rr * math.cos(k * pi / 4), y, z + rr * math.sin(k * pi / 4))], .003, STEEL, seg=4)
    S.cyl(.03, .05, (x, y, z), STEEL, 'y', 10)
BY = 2.75; wheel_(1.0, BY, ZB + .33, .32); wheel_(2.05, BY, ZB + .33, .32)     # a bike against the wall
S.pipe([(1.00, BY, ZB + .33), (1.35, BY, ZB + .78), (1.85, BY, ZB + .8), (2.05, BY, ZB + .33)], .02, mat('bike', '#d83a7a', wear='#ffb0d0'), seg=8, fil=.02); S.pipe([(1.35, BY, ZB + .78), (1.45, BY, ZB + .35), (1.85, BY, ZB + .8)], .02, mat('bike', '#d83a7a'), seg=8, fil=.02); S.pipe([(1.45, BY, ZB + .35), (1.00, BY, ZB + .33)], .015, mat('bike', '#d83a7a'), seg=8)
S.box((.22, .08, .05), (1.32, BY, ZB + .9), BLACK, bev=.02); S.pipe([(1.85, BY, ZB + .8), (1.90, BY, ZB + 1.02)], .015, CHROME, seg=6); S.pipe([(1.90, BY - .22, ZB + 1.02), (1.90, BY + .22, ZB + 1.02)], .014, BLACK, seg=6)
with S.at(-HX + .12, 1.6, ZB):     # hall radiator and coats on hooks
    for k in range(8): S.box((.08, .055, .5), (0, -.21 + k * .06, .42), WHITE, bev=.025, seg=3)
S.box((.04, .9, .05), (-HX + .03, 2.3, ZB + 1.75), OAKD, bev=.01)
S.group('cloth')
for k, c in enumerate((CLR, CLN, mat('clcoat', '#c89a3a', 'cloth'))): S.box((.18, .32, .85), (-HX + .14, 2.0 + k * .28, ZB + 1.3), c, bev=.07, seg=3, taper=1.35)
S.group('below')
with S.at(.2, D - .03, ZB):      # front door with a glass panel and a fanlight
    S.box((1.0, .08, 2.1), (0, 0, 1.05), mat('door', '#1f4f9a', wear='#8ab0e8'), bev=.012); S.box((1.14, .1, .08), (0, 0, 2.14), WHITE, bev=.01)
    for q in ((-.25, 1.45), (.25, 1.45), (-.25, .6), (.25, .6)): S.box((.36, .02, .6), (q[0], -.045, q[1]), mat('door', '#1f4f9a'), bev=.01)
    S.box((.25, .02, .3), (0, -.05, 1.5), mat('glassd', '#9fc4cf', var=.06, grime=.2), bev=0); S.cyl(.03, .04, (.4, -.06, 1.05), BRASS if 'BRASS' in dir() else STEEL, 'y', 10)
S.group('glow'); S.sph(.05, (.4, 1.6, -.62), BULB, seg=10); S.group('below'); S.pipe([(.4, 1.6, -.3), (.4, 1.6, -.57)], .005, BLACK, seg=5); S.cyl(.03, .05, (.4, 1.6, -.58), BLACK, seg=10)
# =============================================================== WALLS: plaster skins, brick core cut open at the front
S.group('shell')
def wall_bricks(x0, x1, y, z0, z1, m=BRICK):
    for j in range(int((z1 - z0) / .075)):
        z = z0 + .0375 + j * .075; off = (j % 2) * .11
        x = x0 - off
        while x < x1:
            a, b = max(x, x0), min(x + .22, x1); x += .225
            if b - a > .03: S.box((b - a - .006, .04, .066), ((a + b) / 2, y + J(.003), z), m if r.random() > .15 else BRICKD, bev=.008, seg=1)
for sx in (-1, 1):   # side walls, inner plaster, cut face shows brick
    xi = sx * HX; xo = sx * (HX + .28)
    S.box((.28, D + .3, H + .3 - ZB), ((xi + xo) / 2, (D + .3) / 2 - .0, (H + .3 + ZB) / 2), MORT, bev=0)
    S.box((.025, D, H), (xi - sx * .0125, D / 2, H / 2), MUST if sx < 0 else CREAMW, bev=.0)
    S.box((.025, D, -ZB - .3), (xi - sx * .0125, D / 2, (ZB - .3) / 2), WALLP, bev=0)
    a, b = sorted((xi - sx * .03, xo)); wall_bricks(a, b, -.02, ZB, H + .3)
    S.box((.03, .045, H + .3 - ZB), (xi - sx * .015, -.02, (H + .3 + ZB) / 2), CUT, bev=.004)
# back wall with the window opening
YB = D
def backwall(x0, x1, z0, z1, m):
    S.box((x1 - x0, .025, z1 - z0), ((x0 + x1) / 2, YB - .0125, (z0 + z1) / 2), m, bev=0)
S.box((2 * HX + .56, .3, H + .3 - ZB), (0, YB + .15, (H + .3 + ZB) / 2), MORT, bev=0) if False else None
for a, b, z0, z1 in ((-HX - .28, WX0, ZB, H + .3), (WX1, HX + .28, ZB, H + .3), (WX0, WX1, ZB, WZ0), (WX0, WX1, WZ1, H + .3)):
    S.box((b - a, .28, z1 - z0), ((a + b) / 2, YB + .14, (z0 + z1) / 2), MORT, bev=0)
backwall(-HX, -.3, 0, H, MUST); backwall(-.3, WX0, 0, H, CREAMW); backwall(WX1, HX, 0, H, CREAMW); backwall(WX0, WX1, 0, WZ0, CREAMW); backwall(WX0, WX1, WZ1, H, CREAMW)
for sx, x0, x1 in ((-1, -HX, -.3),): pass
# skirting, coving, picture rail
for x0, x1 in ((-HX, -.32),): S.box((x1 - x0, .02, .14), ((x0 + x1) / 2, YB - .035, .07), WHITE, bev=.006)
S.box((.02, D, .14), (-HX + .035, D / 2, .07), WHITE, bev=.006)
for x0, x1 in ((-HX, HX),): S.box((x1 - x0, .06, .06), (0, YB - .05, H - .03), WHITE, bev=.02, seg=3)
for sx in (-1, 1): S.box((.06, D, .06), (sx * (HX - .05), D / 2, H - .03), WHITE, bev=.02, seg=3)
S.box((HX - .32, .02, .03), ((-HX - .32) / 2, YB - .03, 2.12), WHITE, bev=.006); S.box((.02, D, .03), (-HX + .03, D / 2, 2.12), WHITE, bev=.006)
# damp patch and a peeling corner of wallpaper (dodgy)

# ceiling slab in section (lath and plaster under joists), loft above
S.box((2 * HX + .56, D + .3, .03), (0, (D + .3) / 2, H + .015), CEIL, bev=0)
for i in range(18): S.box((.05, D + .3, .18), (-2.55 + i * .3, (D + .3) / 2, H + .12), JOIST, bev=.006); S.box((.055, .02, .18), (-2.55 + i * .3, -.012, H + .12), mat('joistc', '#e0b67a'), bev=.005)
S.box((2 * HX + .56, .03, .03), (0, -.012, H + .015), CUT, bev=.004)
# loft: insulation, rafters, slate roof (gable in section)
S.group('loft'); ZL = H + .21
for i in range(17): S.box((.25, D + .2, .1 + J(.02)), (-2.4 + i * .3, D / 2 + .05, ZL + .04), INSUL, bev=.04, seg=3)
RP = lambda x: ZL + 1.75 - abs(x) * .62     # underside of the roof
S.prism([(-HX - .4, ZL - .05), (-HX - .4, RP(-HX - .4)), (0, RP(0)), (HX + .4, RP(HX + .4)), (HX + .4, ZL - .05), (HX + .28, ZL - .05), (HX + .28, RP(HX + .28) - .05), (0, RP(0) - .12), (-HX - .28, RP(-HX - .28) - .05), (-HX - .28, ZL - .05)][::-1], -.03, D + .3, MORT, CUT) if False else None
an = math.atan(.62)
for sx in (-1, 1):
    with S.at(sx * 1.48, 0, RP(1.48) + .06, ry=sx * an):
        S.box((3.6, D + .4, .05), (0, D / 2 + .05, .0), PINE, bev=.0)   # sarking boards
        for k in range(24): S.box((3.62 - (k % 2) * .03, .3, .025), (0, -.15 + k * .165 + .07, .045 + (k % 2) * .012), SLATE, bev=.006, seg=1)
        for k in range(9): S.box((.25, .32, .02), (-1.5 + k * .38, .0, .04), SLATE, bev=.006, rot=(-.06, 0, J(.04)), seg=1)
    for k in range(9): S.box((.05, .1, 1.85 - abs(.0)), (0, 0, 0), JOIST, bev=0) if False else None
for y in (.08, .9, 1.7, 2.5, 3.3):
    for sx in (-1, 1): S.box((3.25, .05, .12), (sx * 1.46, y, RP(1.46) - .02), JOIST, bev=.008, rot=(0, sx * an, 0))
    S.box((.07, .06, 1.55), (0, y, ZL + .82), JOIST, bev=.006)
S.box((.08, D + .4, .18), (0, D / 2, RP(0) - .02), JOIST, bev=.01); S.box((.1, D + .4, .1), (0, D / 2, RP(0) + .1), mat('ridge', '#8a3a2a', wear='#b86a5a'), bev=.03, seg=3)
for k in range(26): S.box((.18, .04, .04), (-2.8 + k * .22, -.01, ZL - .02), CUT, bev=.004)
with S.at(1.9, 1.7, ZL + .02):   # chimney stack through the roof
    for j in range(int((RP(1.9) + 1.0 - ZL) / .075)):
        for q in range(2): S.box((.21, .5, .066), (-.11 + q * .225 + (j % 2) * .05 - .025, 0, .04 + j * .075), BRICK if r.random() > .2 else BRICKD, bev=.008, seg=1)
    zt = RP(1.9) + 1.0 - ZL; S.box((.55, .55, .06), (0, 0, zt + .03), CUT, bev=.01)
    for q in (-.13, .13): S.lathe([(.09, 0), (.08, .12), (.065, .3), (.075, .34), (.06, .36)], (q, 0, zt + .06), POT, 16)
with S.at(-1.2, 1.4, ZL + .08):   # loft junk: boxes, a fake christmas tree, old suitcase
    for k, (x, y, w, h) in enumerate(((0, 0, .5, .38), (.55, .1, .4, .3), (.25, .05, .36, .26))): S.box((w, .4, h), (x, y, h / 2 + (.38 if k == 2 else 0)), CARD, bev=.01); S.box((w * .9, .005, .05), (x, y - .203, h / 2 + (.38 if k == 2 else 0)), mat('tape', '#d8c08a'), bev=0)
    S.cyl(.12, .9, (-.6, .2, .1), mat('treebag', '#2a6a3a', 'cloth'), 'x', 14, bev=.04)
    S.box((.6, .25, .4), (1.4, .0, .2), mat('suitc', '#6a3a8a', wear='#b08ac8'), bev=.04, seg=3)
    S.cyl(.4, .7, (2.2, .5, .35), mat('tank', '#3a5a8a', wear='#8aa0c8'), seg=24, bev=.02)
S.group('glow'); S.sph(.04, (.3, 1.6, ZL + 1.0), BULB, seg=10)
S.group('loft'); S.pipe([(.3, 1.6, RP(.3) - .05), (.3, 1.6, ZL + 1.05)], .004, BLACK, seg=5)
# =============================================================== WINDOW (UPVC) with blind and sill clutter
S.group('kitchen')
for (a, b, z0, z1) in ((WX0 - .06, WX0, WZ0 - .02, WZ1 + .06), (WX1, WX1 + .06, WZ0 - .02, WZ1 + .06)): S.box((b - a, .14, z1 - z0), ((a + b) / 2, YB + .02, (z0 + z1) / 2), UPVC, bev=.01)
S.box((WX1 - WX0 + .12, .14, .06), ((WX0 + WX1) / 2, YB + .02, WZ1 + .03), UPVC, bev=.01); S.box((WX1 - WX0 + .2, .2, .04), ((WX0 + WX1) / 2, YB - .06, WZ0 - .02), UPVC, bev=.01)
for x in (WX0 + .02, (WX0 + WX1) / 2, WX1 - .02): S.box((.07, .1, WZ1 - WZ0), (x, YB + .05, (WZ0 + WZ1) / 2), UPVC, bev=.012)
S.box((WX1 - WX0, .1, .06), ((WX0 + WX1) / 2, YB + .05, WZ1 - .25), UPVC, bev=.012)
S.box(((WX1 - WX0) / 2 - .06, .015, .02), (WX0 + (WX1 - WX0) * .75, YB + .03, WZ0 + .4), CHROME, bev=.004)
S.box((.02, .03, .08), ((WX0 + WX1) / 2 + .05, YB + .0, WZ0 + .5), CHROME, bev=.006)
for k in range(9): S.box((WX1 - WX0 - .04, .045, .006), ((WX0 + WX1) / 2, YB - .03, WZ1 - .03 - k * .03), WHITE, bev=.002, rot=(.5, 0, 0), seg=1)   # venetian blind pulled up
S.box((WX1 - WX0, .06, .04), ((WX0 + WX1) / 2, YB - .03, WZ1 + .0), WHITE, bev=.008); S.pipe([(WX1 - .1, YB - .06, WZ1 - .02), (WX1 - .1, YB - .06, WZ1 - .55)], .003, CLW, seg=4)
S.group('props')
for k, x in enumerate((.12, .34, 1.18)):   # sill: plants, washing-up bottle, a sponge
    S.lathe([(.04, 0), (.05, .08), (.055, .085)], (x, YB - .08, WZ0), POT, 14)
    for q in range(5): S.sph(.035, (x + J(.03), YB - .08 + J(.03), WZ0 + .1 + q * .02), LEAF if q % 2 else LEAF2, sc=(1, .7, 1.4), seg=8)
S.cyl(.028, .17, (.9, YB - .09, WZ0 + .085), mat('fairy', '#4fb84a', wear='#c8f0a0'), seg=12, bev=.01); S.cyl(.01, .03, (.9, YB - .09, WZ0 + .18), RED, seg=8)
S.box((.09, .06, .04), (.65, YB - .07, WZ0 + .02), YEL, bev=.012); S.box((.09, .06, .012), (.65, YB - .07, WZ0 + .046), FGRN, bev=.004)
# =============================================================== KITCHEN units: back run, right-wall run, fridge
S.group('kitchen')
def unit(w, d=.6, h=.88, doors=2, col=CREAM, top=OAK, drawer=False, sink=False, hob=False, kick=BLACK):
    """base unit in the local frame: front face at y 0 facing -y, x -w/2..w/2, floor z 0"""
    S.box((w, d - .06, .1), (0, d / 2 + .03, .05), kick, bev=.004)
    S.box((w, d - .02, h - .12), (0, d / 2 + .01, .1 + (h - .12) / 2), col, bev=.004)
    dw = w / doors
    for i in range(doors):
        x = -w / 2 + dw * (i + .5); zt = h - .04 - (.18 if drawer else 0)
        S.box((dw - .008, .02, zt - .11), (x, -.0, .11 + (zt - .11) / 2), col, bev=.005)
        for (sx, sz, px, pz) in ((dw - .008, .05, 0, zt - .025), (dw - .008, .05, 0, .135), (.05, zt - .11, -dw / 2 + .029, .11 + (zt - .11) / 2), (.05, zt - .11, dw / 2 - .029, .11 + (zt - .11) / 2)):
            S.box((sx, .012, sz), (x + px, -.014, pz), col, bev=.004)
        hx = x + (dw / 2 - .07) * (1 if i % 2 == 0 else -1) if doors > 1 else x + dw / 2 - .07
        S.pipe([(hx, -.012, zt - .05), (hx, -.04, zt - .05), (hx, -.04, zt - .2), (hx, -.012, zt - .2)], .007, STEEL, seg=6, fil=.015)
        if drawer:
            S.box((dw - .008, .02, .16), (x, -.0, h - .13), col, bev=.005); S.pipe([(x - .07, -.012, h - .12), (x - .07, -.035, h - .12), (x + .07, -.035, h - .12), (x + .07, -.012, h - .12)], .007, STEEL, seg=6, fil=.015)
    S.box((w + .02, d + .03, .04), (0, d / 2 - .015, h + .02), top, bev=.008)
    if sink:
        S.box((.5, .42, .012), (0, d / 2 - .02, h + .041), CHROME, bev=.004); S.box((.42, .34, .02), (0, d / 2 - .02, h + .03), DSTEEL, bev=.01)
        S.cyl(.02, .012, (0, d / 2 - .02, h + .03), BLACK, seg=10)
        S.cyl(.022, .05, (0, d - .08, h + .065), CHROME, seg=12); S.pipe([(0, d - .08, h + .09), (0, d - .08, h + .32), (0, d - .26, h + .32), (0, d - .26, h + .26)], .014, CHROME, seg=10, fil=.06)
        S.box((.016, .07, .012), (.05, d - .08, h + .1), CHROME, bev=.004, rot=(.4, 0, 0))
    if hob:
        S.box((.58, .5, .01), (0, d / 2, h + .045), BLACK, bev=.003)
        for (px, py, rr) in ((-.14, .18, .09), (.14, .18, .07), (-.14, .42, .07), (.14, .42, .09)):
            S.cyl(rr, .012, (px, py, h + .055), DSTEEL, seg=20); S.pipe([(px + rr * .8 * math.cos(a), py + rr * .8 * math.sin(a), h + .065) for a in [k * math.tau / 4 + .4 for k in range(4)]], .006, BLACK, closed=True, seg=5, fil=.03); S.cyl(rr * .3, .02, (px, py, h + .065), BLACK, seg=10)
def wallunit(w, d=.32, h=.7, doors=2, col=CREAM):
    S.box((w, d - .02, h), (0, d / 2 + .01, 0), col, bev=.004)
    dw = w / doors
    for i in range(doors):
        x = -w / 2 + dw * (i + .5); S.box((dw - .008, .02, h - .01), (x, 0, 0), col, bev=.005)
        for (sx, sz, px, pz) in ((dw - .008, .05, 0, h / 2 - .03), (dw - .008, .05, 0, -h / 2 + .03), (.05, h - .1, -dw / 2 + .029, 0), (.05, h - .1, dw / 2 - .029, 0)): S.box((sx, .012, sz), (x + px, -.014, pz), col, bev=.004)
        hx = x + (dw / 2 - .06) * (1 if i % 2 == 0 else -1); S.pipe([(hx, -.012, -h / 2 + .06), (hx, -.035, -h / 2 + .06), (hx, -.035, -h / 2 + .2), (hx, -.012, -h / 2 + .2)], .007, STEEL, seg=6, fil=.015)
    S.box((w, d, .02), (0, d / 2, -h / 2 - .01), col, bev=.004)
# back run x -0.3 .. 2.0 (sink under the window)
for x0, w, kw in ((-.3, .6, dict(doors=1, drawer=True)), (.3, .8, dict(doors=2, sink=True)), (1.1, .9, dict(doors=2, drawer=True))):
    with S.at(x0 + w / 2, YB - .6, 0): unit(w, **kw)
# splashback tiles along the back run
def tiles(x0, x1, z0, z1, y, axis='y'):
    for j in range(int((z1 - z0) / .078)):
        z = z0 + .039 + j * .078; x = x0 - (j % 2) * .075
        while x < x1:
            a, b = max(x, x0), min(x + .15, x1); x += .152
            if b - a > .02:
                if axis == 'y': S.box((b - a - .006, .012, .07), ((a + b) / 2, y, z), TILEW, bev=.004, seg=1)
                else: S.box((.012, b - a - .006, .07), (y, (a + b) / 2, z), TILEW, bev=.004, seg=1)
tiles(-.3, WX0 - .06, .92, 1.52, YB - .03); tiles(WX1 + .06, 2.0, .92, 1.52, YB - .03); tiles(WX0 - .06, WX1 + .06, .92, WZ0 - .04, YB - .03)
backwall(-.3, 2.0, .92, 1.52, GROUT) if False else None
S.box((.24, .008, .6), (-.18, YB - .026, 1.22), GROUT, bev=0); S.box((.48, .008, .6), (1.76, YB - .026, 1.22), GROUT, bev=0); S.box((1.52, .008, .16), (.7, YB - .026, 1.0), GROUT, bev=0)
# open shelf above the back run right of the window
S.box((.5, .22, .03), (1.75, YB - .12, 1.75), OAK, bev=.006); [S.box((.02, .02, .14), (q, YB - .02, 1.69), BLACK, bev=.003) for q in (1.55, 1.95)]
# fridge-freezer in the back right corner
with S.at(2.3, YB - .66, 0):
    S.box((.6, .64, 1.86), (0, .32, .93), WHITE, bev=.03, seg=3); S.box((.58, .03, 1.1), (0, -.005, 1.31), WHITE, bev=.02, seg=3); S.box((.58, .03, .7), (0, -.005, .38), WHITE, bev=.02, seg=3)
    S.box((.58, .01, .01), (0, -.02, .755), DSTEEL, bev=0); S.box((.03, .04, .5), (-.24, -.035, 1.1), DSTEEL, bev=.01); S.box((.03, .04, .3), (-.24, -.035, .6), DSTEEL, bev=.01)
    S.box((.5, .03, .07), (0, .0, .04), BLACK, bev=.006)
S.group('props')
with S.at(2.3, YB - .69, 0):      # fridge door: menus, magnets, a calendar, a photo
    for k, (x, z, w, h, c) in enumerate(((-.12, 1.6, .16, .22, PAPER), (.1, 1.55, .14, .2, mat('menu1', '#e8d04a')), (.12, 1.25, .18, .13, mat('menu2', '#d8452a')), (-.08, 1.25, .1, .14, mat('photo', '#7aa8d8')), (0, .45, .22, .3, PAPER), (.12, 1.8, .1, .08, CREAM))):
        S.box((w, .004, h), (x, -.002, z), c, bev=.001, rot=(0, J(.12), 0)); S.cyl(.016, .012, (x + J(.03), -.008, z + h / 2 - .02), [RED, BLUE, YEL, ORA, FGRN, RED][k], 'y', 10)
    for k in range(7): S.box((.02, .003, .008), (-.0, -.0045, .52 - k * .03), INK, bev=0) if False else None
    S.text('BLUE\nNOODLE', .028, (.1, -.006, 1.56), RED, font='impact', line=.9); S.text('PIZZA\n2 FOR 1', .03, (.12, -.006, 1.25), YEL, font='impact', line=.9)
    S.text('DECEMBER', .03, (0, -.006, .57), RED, font='din')
    for i in range(5):
        for j in range(4): S.box((.03, .003, .03), (-.08 + i * .04, -.005, .5 - j * .045), CREAM if (i + j) % 3 else mat('calx', '#f5b0a0'), bev=0)
S.cyl(.04, .2, (2.4, YB - .4, 1.96), mat('botg', '#3a7a3a'), seg=12, bev=.01); S.box((.32, .24, .18), (2.2, YB - .35, 1.95), CARD, bev=.01)
# right-wall run (faces -x): cooker, drawers, wall units with an extractor
S.group('kitchen')
for y0, w, kw in ((1.35, .7, dict(doors=2, drawer=True)), (2.05, .6, dict(doors=1, hob=True)), (2.65, .3, dict(doors=1))):
    with S.at(HX - .6, y0 + w / 2, 0, rz=-pi / 2): unit(w, **kw) if False else None
for y0, w, kw in ((1.35, .7, dict(doors=2, drawer=True)), (2.05, .6, dict(doors=1, hob=True)), (2.65, .28, dict(doors=1))):
    with S.at(HX - .6, y0 + w / 2, 0, rz=pi / 2): unit(w, **kw)
tiles(1.35, 2.93, .92, 1.42, HX - .03, 'x'); S.box((.008, 1.6, .5), (HX - .026, 2.14, 1.17), GROUT, bev=0)
with S.at(HX - .33, 1.7, 1.85, rz=pi / 2): wallunit(.7)
with S.at(HX - .33, 2.66, 1.85, rz=pi / 2): wallunit(.54, doors=1)
with S.at(HX - .3, 2.35, 1.6):    # extractor hood over the hob
    S.box((.5, .6, .12), (0, 0, 0), STEEL, bev=.01, taper=.85); S.box((.24, .26, .75), (.13, 0, .45), STEEL, bev=.008); S.box((.35, .5, .01), (0, 0, -.065), DSTEEL, bev=0)
    for k in range(3): S.box((.01, .03, .015), (-.25, -.12 + k * .06, -.02), BLACK, bev=.003)
for (y, z) in ((1.5, 1.08), (2.9, 1.08)): socket(HX - .024, y, z, '-x')
for (x, z) in ((-.15, 1.1), (1.85, 1.1)): socket(x, YB - .04, z)
# =============================================================== THE ISLAND (hero counter)
with S.at((IX0 + IX1) / 2, IY0, 0):
    w = IX1 - IX0; d = IY1 - IY0
    S.box((w - .04, d - .1, .1), (0, d / 2, .05), BLACK, bev=.004); S.box((w - .02, d - .06, IH - .14), (0, d / 2, .1 + (IH - .14) / 2), FGRN, bev=.006)
    for k in range(9): S.box((w / 9 - .012, .02, IH - .2), (-w / 2 + (k + .5) * w / 9, 0.02, .1 + (IH - .2) / 2 + .02), FGRN, bev=.008)   # tongue and groove front
    S.box((w + .04, d + .04, .05), (0, d / 2, IH - .025), OAK, bev=.012)
    S.box((w - .06, .012, .03), (0, -.0, .115), STEEL, bev=.003)
    with S.at(0, d, 0, rz=pi): unit(.0001, d=.001, h=.0001) if False else None
    for k in range(3):   # back side: drawers (seen from behind)
        x = -w / 2 + (k + .5) * w / 3; S.box((w / 3 - .01, .02, .2), (x, d - .02, IH - .16), FGRN, bev=.005); S.pipe([(x - .08, d, IH - .14), (x - .08, d + .02, IH - .14), (x + .08, d + .02, IH - .14), (x + .08, d, IH - .14)], .007, STEEL, seg=6, fil=.01)
    S.box((.012, .012, .02), (0, 0, 0), STEEL) if False else None
    socket(w / 2 + .01, d / 2, .72, 'x')
# bar stools at the island's ends (front corners, out of the hero spot)
S.group('metal')
for x in (-.55, 1.85):
    with S.at(x, .95, 0):
        S.cyl(.17, .05, (0, 0, .66), mat('stool', '#c8322b', wear='#f0a080'), seg=24, bev=.02); S.cyl(.02, .4, (0, 0, .43), CHROME, seg=10); S.cyl(.03, .06, (0, 0, .25), BLACK, seg=10)
        for a in [k * math.tau / 4 + .6 for k in range(4)]: S.pipe([(0, 0, .25), (.2 * math.cos(a), .2 * math.sin(a), .0)], .012, CHROME, seg=6)
        S.pipe([(.14 * math.cos(a), .14 * math.sin(a), .22) for a in [k * math.tau / 20 for k in range(20)]], .007, CHROME, closed=True, seg=5, fil=0)
# =============================================================== LIVING: TV unit, TV with the match, scarf, shelves, sofa, rug, lamp
S.group('living')
with S.at(TVX, YB - .42, 0):   # low TV unit
    S.box((1.7, .4, .44), (0, .2, .26), OAKD, bev=.01); S.box((1.72, .42, .03), (0, .2, .495), OAKD, bev=.008)
    for k in range(3): S.box((.55, .02, .3), (-.57 + k * .57, -.01, .27), OAK if k != 1 else BLACK, bev=.006)
    for q in (-.8, .8): S.cyl(.02, .06, (q, .2, .03), BLACK, seg=8)
with S.at(TVX, YB - .05, TVZ):   # 55 inch TV on a wall bracket
    S.box((1.25, .05, .73), (0, 0, 0), BLACK, bev=.012); S.box((.3, .06, .2), (0, .04, 0), DSTEEL, bev=.006)
S.group('screen')
with S.at(TVX, YB - .08, TVZ):    # the match, baked onto the screen: blue v red, no crests
    S.box((1.19, .006, .67), (0, -.0, 0), PITCH, bev=0)
    for k in range(8): S.box((1.19 / 8, .004, .6), (-1.19 / 2 + (k + .5) * 1.19 / 8, -.004, -.02), PITCH2 if k % 2 else PITCH, bev=0)
    with S.at(0, -.008, -.02):
        S.pipe([(-.55, 0, -.28), (.55, 0, -.28), (.55, 0, .26), (-.55, 0, .26)], .003, LINEW, closed=True, seg=4, fil=0)
        S.pipe([(0, 0, -.28), (0, 0, .26)], .003, LINEW, seg=4); S.pipe([(.1 * math.cos(a), 0, .1 * math.sin(a)) for a in [k * math.tau / 20 for k in range(20)]], .003, LINEW, closed=True, seg=4, fil=0)
        S.pipe([(-.55, 0, -.12), (-.42, 0, -.12), (-.42, 0, .1), (-.55, 0, .1)], .003, LINEW, seg=4, fil=0); S.pipe([(.55, 0, -.12), (.42, 0, -.12), (.42, 0, .1), (.55, 0, .1)], .003, LINEW, seg=4, fil=0)
        for k, (x, z, c) in enumerate(((-.3, .05, BLUE), (-.15, -.12, BLUE), (-.05, .14, BLUE), (.12, -.03, BLUE), (.3, .1, BLUE), (.2, -.18, BLUE), (-.22, .2, RED), (.05, -.15, RED), (.18, .16, RED), (.38, -.06, RED), (-.4, -.05, RED), (.47, .02, YEL))):
            S.box((.022, .006, .05), (x, -.004, z), c, bev=.002); S.sph(.011, (x, -.006, z + .036), mat('skin', '#f0c8a0', 'flat'), seg=8); S.box((.022, .006, .018), (x, -.004, z - .03), WHITE if c == BLUE else CLW, bev=0) if False else None
        S.sph(.01, (.08, -.008, -.01), LINEW, seg=8)
    S.box((.34, .006, .06), (-.38, -.012, .28), SCR, bev=.002); S.box((.06, .006, .045), (-.49, -.016, .28), BLUE, bev=0); S.box((.06, .006, .045), (-.27, -.016, .28), RED, bev=0)
    S.text('1 - 0', .04, (-.38, -.017, .278), LINEW, font='din'); S.box((.1, .006, .05), (-.14, -.012, .28), YEL, bev=.002); S.text("67'", .035, (-.14, -.017, .278), INK, font='din')
S.group('living')
# shelves either side of the TV with clutter
for sx in (-1, 1):
    x = TVX + sx * 1.05
    for z in (1.0, 1.45, 1.9): S.box((.34, .24, .03), (x, YB - .12, z), OAK, bev=.006)
S.group('props')
for sx in (-1, 1):
    x = TVX + sx * 1.05
    for k in range(6): S.box((.03 + J(.008), .17, .19 + J(.04)), (x - .13 + k * .036, YB - .12, 1.115), [RED, BLUE, YEL, FGRN, CREAM, ORA][(k + (sx > 0) * 2) % 6], bev=.004, rot=(0, (.25 if k == 5 else 0), 0))
    S.lathe([(.05, 0), (.06, .1), (.065, .11)], (x + .05, YB - .12, 1.465), POT, 14); [S.sph(.05, (x + .05 + J(.04), YB - .12 + J(.03), 1.6 + J(.03)), LEAF if q % 2 else LEAF2, sc=(1, .7, 1.3), seg=8) for q in range(5)]
    S.box((.12, .02, .16), (x - .1, YB - .1, 1.545), BLACK, bev=.004, rot=(-.15, 0, 0)); S.box((.1, .01, .12), (x - .1, YB - .112, 1.545), mat('photo2', '#e8a868'), bev=0, rot=(-.15, 0, 0))
    S.cyl(.045, .12, (x - .08, YB - .12, 1.975), mat('trophy', '#e2b23c', wear='#fff0b0'), seg=14, r2=.06); S.cyl(.03, .04, (x - .08, YB - .12, 1.935), OAKD, seg=10)
    S.box((.12, .12, .12), (x + .08, YB - .12, 1.975), CARD, bev=.01)
S.model('boombox', (TVX - .55, YB - .25, .51), sc=.5) if False else None
for k in range(2): S.box((.12, .16, .3), (TVX + (k * 2 - 1) * .72, YB - .25, .66), BLACK, bev=.015); S.cyl(.04, .01, (TVX + (k * 2 - 1) * .72, YB - .33, .7), DSTEEL, 'y', 14); S.cyl(.025, .01, (TVX + (k * 2 - 1) * .72, YB - .33, .58), DSTEEL, 'y', 12)   # speakers
S.box((.36, .26, .07), (TVX + .1, YB - .25, .545), mat('console', '#f2f2f4', wear='#cccccc'), bev=.02); S.box((.3, .005, .005), (TVX + .1, YB - .38, .55), BLUE, bev=0)
for k in range(2): S.box((.13, .08, .035), (TVX - .25 + k * .17, YB - .3, .53), [BLACK, WHITE][k], bev=.015, rot=(0, 0, J(.4)))   # controllers
S.box((.26, .18, .03), (TVX + .45, YB - .2, .525), mat('dvd', '#3060c0'), bev=.004)
# the scarf: sagging between two nails above the TV, tails hanging, white bars near the ends
S.group('cloth')
SC0, SC1, SZ = TVX - .82, TVX + .82, 2.18
sag = lambda u: SZ - .07 * math.sin(pi * u)
stripe = lambda t: 1 if (t % .2) < .055 else 0
S.grid(lambda u, v: (SC0 + (SC1 - SC0) * u, YB - .052 - .012 * math.sin(pi * u) + .004 * math.sin(u * 40), sag(u) - .09 + v * .18 + .006 * math.sin(u * 23 + v * 3)), 40, 4, [CLB, CLW], lambda u, v: 0)
for sx, x0 in ((-1, SC0), (1, SC1)):
    S.grid(lambda u, v, x0=x0, sx=sx: (x0 - sx * .02 + (v - .5) * .17 + .01 * math.sin(u * 9), YB - .035 - .01 * u, SZ - .02 - u * .62), 4, 20, [CLB, CLW], lambda u, v: 1 if (.55 < v < .68 or .78 < v < .88) else 0) if False else None
    S.grid(lambda u, v, x0=x0, sx=sx: (x0 - sx * .02 + (.5 - u) * .17 + .006 * math.sin(v * 9), YB - .055 - .015 * v, SZ - .02 - v * .62), 4, 24, [CLB, CLW], lambda u, v: 1 if (.55 < v < .66 or .76 < v < .86) else 0)
    for k in range(9): S.pipe([(x0 - sx * .02 - .08 + k * .02, YB - .066, SZ - .64), (x0 - sx * .02 - .08 + k * .02 + J(.006), YB - .066, SZ - .71)], .004, CLW, seg=4)
    S.cyl(.008, .05, (x0, YB - .03, SZ + .02), BRASS, 'y', 8)
# sofa: back to the camera, facing the TV
def sofa():
    """local: seat faces -y (front at y 0), x -w/2..w/2"""
    w, d = 1.9, .9
    S.box((w - .1, d - .1, .2), (0, d / 2, .2), CLTD, bev=.03, seg=3)
    for sx in (-1, 1): S.box((.2, d, .6), (sx * (w / 2 - .1), d / 2, .32), CLT, bev=.07, seg=4); S.box((.22, d + .02, .06), (sx * (w / 2 - .1), d / 2, .6), CLT, bev=.03, seg=3)
    S.box((w - .02, .22, .78), (0, d - .11, .43), CLT, bev=.07, seg=4)
    for k in range(3): S.box(((w - .4) / 3 - .015, d - .3, .15), (-(w - .4) / 3 + k * (w - .4) / 3, (d - .3) / 2 + .02, .38), CLT, bev=.06, seg=4)
    for k in range(3): S.box(((w - .4) / 3 - .02, .18, .44), (-(w - .4) / 3 + k * (w - .4) / 3, d - .3, .66), CLT, bev=.07, seg=4, rot=(.18, 0, 0))
    for sx in (-1, 1):
        for sy in (.06, d - .06): S.cyl(.025, .1, (sx * (w / 2 - .06), sy, .05), OAKD, seg=10, r2=.018)
    S.box((.36, .14, .34), (-.55, d - .45, .62), CLO, bev=.08, seg=4, rot=(.25, 0, .3)); S.box((.32, .13, .3), (.6, d - .44, .6), CLY, bev=.08, seg=4, rot=(.3, 0, -.25)); S.box((.3, .12, .3), (-.25, d - .46, .58), CLB, bev=.07, seg=4, rot=(.3, 0, .1))
    # throw blanket draped over the back, hanging toward local +y (the camera side once turned round)
    S.grid(lambda u, v: (-.85 + u * .95, d - .2 + (.15 if v > .35 else v / .35 * .15) + (v - .35) * .02 * (v > .35) + (.0 if v < .35 else (v - .35) * .02), (.83 + .02 * math.sin(u * 6) if v < .35 else .83 - (v - .35) / .65 * .55) + .012 * math.sin(u * 17 + v * 4)), 24, 18, [CLRUG, CLW, CLRUG2], lambda u, v: 1 if (int(u * 10) % 3 == 0) else 2 if int(v * 9) % 4 == 0 else 0)
    for k in range(3): S.box(((w - .4) / 3 - .03, .025, .5), (-(w - .4) / 3 + k * (w - .4) / 3, d + .004, .5), CLT, bev=.012, seg=2)   # panels on the back (camera side)
    S.pipe([(-w / 2 + .02, d + .005, .8), (w / 2 - .02, d + .005, .8)], .012, CLTD, seg=6); S.pipe([(-w / 2 + .02, d + .005, .2), (w / 2 - .02, d + .005, .2)], .012, CLTD, seg=6)
    for sx in (-1, 1): S.pipe([(sx * (w / 2 - .01), -.0, .6), (sx * (w / 2 - .01), d, .6)], .012, CLTD, seg=6)
S.group('cloth')
with S.at(-1.45, 2.2, 0, rz=pi): sofa()
# rug in front of the TV and a crumpled pizza box on it; floor lamp; side tables
S.box((1.9, 1.15, .012), (-1.45, 2.6, .006), CLRUG, bev=.004)
for k in range(6): S.box((1.8 if k % 2 == 0 else 1.7, .03, .004), (-1.45, 2.08 + k * .2, .014), [CLRUG2, CLW, CLB][k % 3], bev=0)
for sx in (-1, 1): [S.box((.012, .06, .006), (-1.45 + sx * .97, 2.1 + k * .09, .01), CLW, bev=0) for k in range(12)]
S.group('props')
with S.at(-2.42, 2.65, 0):   # floor lamp with a fabric shade
    S.cyl(.14, .03, (0, 0, .015), BLACK, seg=24); S.cyl(.012, 1.45, (0, 0, .75), CHROME, seg=10); S.cyl(.2, .3, (0, 0, 1.55), mat('clshade', '#f3d9a0', 'cloth', grime=.2), seg=28, r2=.15, bev=.004)
S.group('glow'); S.sph(.05, (-2.42, 2.65, 1.5), BULB, seg=10); S.group('props')
with S.at(-.45, 2.9, 0):     # side table by the sofa arm: mugs, remote, cans
    S.cyl(.2, .03, (0, 0, .5), OAK, seg=24, bev=.01); S.cyl(.02, .48, (0, 0, .25), BLACK, seg=8); S.cyl(.15, .02, (0, 0, .01), BLACK, seg=20)
    S.lathe([(.035, 0), (.04, .09), (.036, .09), (.031, .01)], (-.05, .05, .515), mat('mug', '#e85a3a', wear='#ffffff'), 14); S.cyl(.032, .12, (.07, -.03, .575), mat('can', '#d02a2a', wear='#ffffff'), seg=14, bev=.006); S.box((.17, .045, .02), (0, -.1, .525), BLACK, bev=.008, rot=(0, 0, .5))
# =============================================================== ISLAND props: cheese board, takeaway boxes, scales, cash under a tea towel
S.group('props'); ZT = IH
with S.at(.78, 1.36, ZT):      # hero chopping board: a cut wheel of cheddar and a wedge (the live block goes in his hand)
    S.box((.44, .3, .025), (0, 0, .0125), PINE, bev=.008); S.cyl(.012, .03, (.24, 0, .012), PINE, 'x', 8) if False else None
    S.lathe([(.0, 0), (.13, 0), (.135, .01), (.135, .08), (.13, .09), (0, .09)], (-.05, .02, .025), CHEESE, 32, a0=.0, a1=math.tau * .8)
    S.prism([(0, 0), (.13, 0), (.13, .09), (0, .09)], 0, .001, CHEESE) if False else None
    for a in (0, math.tau * .8): S.box((.13, .004, .09), (-.05 + .065 * math.cos(a), .02 + .065 * math.sin(a), .07), CHEESE, bev=0, rot=(0, 0, a))
    S.lathe([(.136, 0), (.138, .09)], (-.05, .02, .025), RIND, 32, a0=0, a1=math.tau * .8)
    S.box((.16, .09, .08), (.13, -.06, .065), CHEESE, bev=.008, rot=(0, 0, .3)); S.box((.161, .091, .02), (.13, -.06, .06), WAX, bev=.004, rot=(0, 0, .3)) if False else None
    S.box((.2, .025, .006), (.12, .1, .03), CHROME, bev=.002, rot=(0, 0, -.4)); S.box((.09, .03, .02), (.0, .14, .035), BLACK, bev=.008, rot=(0, 0, -.4))
with S.at(-.05, 1.25, ZT):     # takeaway: pizza boxes, foil trays, a noodle carton
    for k in range(2): S.box((.36, .36, .045), (0, 0, .023 + k * .047), CARD, bev=.006, rot=(0, 0, k * .12 - .05))
    S.box((.2, .14, .004), (0, -.02, .096), mat('pzlabel', '#d84a2a'), bev=0, rot=(0, 0, .07))
    S.box((.22, .15, .05), (.08, .3, .025), FOIL, bev=.01); S.box((.23, .16, .006), (.08, .3, .053), mat('lid', '#e8e0d0'), bev=.002)
    S.lathe([(.045, 0), (.065, .12), (.06, .125)], (-.2, .25, 0), WHITE, 4, rot=(0, 0, pi / 4)); S.box((.004, .004, .2), (-.2, .25, .2), PINE, rot=(.2, 0, 0)); S.box((.004, .004, .2), (-.19, .25, .2), PINE, rot=(.3, .1, 0))
for k in range(3): S.cyl(.033, .12, (1.3 + (k % 2) * .08, 1.6 - k * .07, ZT + .06), mat('can2', '#2a5ad0', wear='#ffffff'), seg=14, bev=.006) if k < 2 else S.cyl(.033, .12, (1.36, 1.56, ZT + .0 + .033), mat('can2', '#2a5ad0'), 'x', 14, bev=.006)
with S.at(.25, 1.6, ZT):       # digital scales and a roll of food bags (dodgy)
    S.box((.18, .2, .03), (0, 0, .015), BLACK, bev=.01); S.box((.15, .15, .006), (0, .015, .033), CHROME, bev=.003); S.box((.08, .01, .02), (0, -.096, .02), mat('lcd', '#9ad86a', 'flat'), bev=0)
    S.cyl(.04, .14, (.2, -.02, .04), mat('bags', '#e6eef4', wear='#ffffff'), 'x', 14, bev=.01)
with S.at(1.2, 1.25, ZT):      # cash bundles peeking from under a tea towel
    for k in range(5): S.box((.15, .07, .025), (J(.06), J(.04) - .02, .013 + (k // 3) * .026), [N20, N50, N20, N10, N20][k], bev=.004, rot=(0, 0, J(.3))); S.box((.03, .072, .027), (J(.06), J(.04), .013), BAND, bev=0) if False else None
    S.group('cloth'); S.grid(lambda u, v: (-.18 + u * .3, -.1 + v * .26, .055 + .02 * math.sin(u * 7) * math.sin(v * 5) - (.045 if u > .85 else 0) * (u - .85) / .15), 14, 12, [CLW, CLR], lambda u, v: 1 if (int(v * 12) % 4 == 0 or int(u * 14) % 5 == 0) else 0); S.group('props')
# back counter: kettle, toaster, microwave, mugs, kitchen roll, sauces, dish rack
with S.at(-.1, YB - .3, .92):
    S.lathe([(.08, 0), (.09, .04), (.085, .2), (.06, .23), (0, .24)], (0, 0, .0), mat('kettle', '#e8eaee', wear='#ffffff'), 22); S.pipe([(.0, .07, .23), (.0, .11, .25), (.0, .14, .12), (0, .1, .06)], .014, BLACK, seg=8); S.lathe([(.02, 0), (.012, .06)], (0, -.09, .14), mat('kettle', '#e8eaee'), 10, rot=(-.9, 0, 0)); S.cyl(.1, .015, (0, 0, -.008), BLACK, seg=20)
with S.at(.3, YB - .32, .92): S.lathe([(.04, 0), (.045, .1), (.04, .1), (.035, .01)], (0, 0, 0), BLUE, 14); S.lathe([(.04, 0), (.045, .1), (.04, .1), (.035, .01)], (.1, .05, 0), CREAM, 14)
with S.at(1.25, YB - .32, .92):   # toaster
    S.box((.28, .16, .18), (0, 0, .09), RED, bev=.03, seg=3); [S.box((.2, .025, .01), (0, q, .181), BLACK, bev=.004) for q in (-.035, .035)]; S.box((.02, .03, .05), (.15, 0, .1), BLACK, bev=.006)
    S.box((.12, .015, .1), (-.03, -.035, .2), mat('toast', '#d89a4a', var=.15), bev=.01)
with S.at(1.72, YB - .32, .92):   # microwave
    S.box((.46, .34, .27), (0, 0, .135), mat('micro', '#2e2e36', wear='#777777'), bev=.012); S.box((.3, .01, .2), (-.05, -.172, .14), mat('microg', '#3e4a58'), bev=.004); S.box((.08, .01, .2), (.17, -.172, .14), DSTEEL, bev=.004); S.box((.05, .006, .015), (.17, -.18, .2), mat('lcd2', '#6ad8a0', 'flat'), bev=0)
with S.at(1.68, YB - .14, 1.77):  # shelf jars
    for k, c in enumerate((mat('jar1', '#e8c070'), mat('jar2', '#d8603a'), mat('jar3', '#e8e0c8'))): S.cyl(.045, .13, (-.15 + k * .11, 0, .065), c, seg=14, bev=.01); S.cyl(.047, .02, (-.15 + k * .11, 0, .14), [RED, BLACK, FGRN][k], seg=14)
S.cyl(.06, .24, (-.22, YB - .12, 1.04), CLW, seg=16, bev=.02); S.cyl(.012, .3, (-.22, YB - .12, 1.07), STEEL, seg=8)   # kitchen roll
with S.at(1.0, YB - .25, .92):    # dish rack with plates by the sink
    S.box((.3, .3, .02), (0, 0, .01), STEEL, bev=.005)
    for k in range(5): S.cyl(.11, .012, (0, -.1 + k * .05, .12), [WHITE, BLUE, WHITE, CREAM, WHITE][k], 'y', 24, bev=.004)
    S.lathe([(.035, 0), (.04, .1), (.036, .1), (.031, .01)], (.1, .1, .02), mat('mug3', '#f2c040'), 14)
for k, (c, hh) in enumerate(((RED, .2), (mat('brown', '#6a3a20'), .18), (YEL, .16))): S.cyl(.03, hh, (1.94 + k * .0, YB - .1 - k * .08, .92 + hh / 2), c, seg=12, bev=.012) if k else S.cyl(.03, hh, (1.98, YB - .2, .92 + hh / 2), c, seg=12, bev=.012)
with S.at(HX - .3, 1.6, .92):     # right counter: bread, a fruit bowl, a phone charger
    S.box((.16, .3, .12), (0, 0, .06), mat('bread', '#f4e8c8', var=.04), bev=.05, seg=3); S.box((.17, .05, .13), (0, .17, .06), mat('breadt', '#3a7ad8'), bev=.02)
    S.lathe([(0, 0), (.08, 0), (.13, .06), (.12, .065)], (0, .5, 0), BLUE, 20); [S.sph(.035, (J(.05), .5 + J(.05), .07 + q * .01), [ORA, YEL, RED, LEAF2][q], seg=10) for q in range(4)]
with S.at(HX - .3, 2.35, .97): S.cyl(.11, .1, (-.03, .1, .05), DSTEEL, seg=20, bev=.01); S.pipe([(-.14, .1, .09), (-.3, .1, .1)], .01, BLACK, seg=6)   # pan on the hob
# bin and a mop bucket
S.cyl(.15, .5, (2.2, .5, .25), mat('pedal', '#d8dce0', wear='#ffffff'), seg=20, bev=.02); S.cyl(.155, .03, (2.2, .5, .5), DSTEEL, seg=20); S.box((.1, .04, .02), (2.2, .34, .02), BLACK, bev=.006)
S.group('cloth'); S.lathe([(0, 0), (.2, .0), (.25, .15), (.22, .35), (.1, .45), (.04, .5), (.06, .56), (0, .57)], (2.38, .95, 0), mat('clbag', '#2a2a32', 'cloth', grime=.2), 14, sc=(1, .8, 1)); S.group('props')
# =============================================================== SPORTS BAG with cash, half hidden by the island's right end
S.group('cloth')
with S.at(1.7, 1.28, 0, rz=.35):
    S.box((.62, .32, .26), (0, 0, .13), CLN, bev=.1, seg=4)
    S.box((.64, .04, .04), (0, -.15, .13), CLW, bev=.015); S.box((.64, .04, .04), (0, .15, .13), CLW, bev=.015)
    S.box((.5, .2, .02), (0, 0, .265), mat('clinside', '#141a33', 'cloth'), bev=.0)
    S.pipe([(-.18, -.12, .26), (-.12, -.12, .45), (.12, -.12, .45), (.18, -.12, .26)], .015, CLN, seg=6, fil=.08); S.pipe([(-.18, .12, .26), (-.1, .2, .38), (.1, .2, .38), (.18, .12, .26)], .015, CLN, seg=6, fil=.08)
    S.pipe([(-.3, -.1, .26), (.3, -.1, .26)], .006, CHROME, seg=5); S.pipe([(-.3, .1, .26), (.3, .1, .26)], .006, CHROME, seg=5)
S.group('props')
with S.at(1.7, 1.28, .26, rz=.35):
    for k in range(9): S.box((.15, .07, .028), (-.18 + (k % 3) * .16 + J(.01), -.05 + (k // 3) * .06, .02 + (k % 2) * .015), [N20, N50, N20, N10][k % 4], bev=.004, rot=(J(.15), J(.15), J(.3)))
    S.box((.032, .072, .03), (-.18, -.05, .02), BAND, bev=.002)
for k in range(3): S.box((.15, .07, .028), (1.95 + k * .12, 1.02 + J(.05), .014 + (k == 1) * .028), [N20, N50, N20][k], bev=.004, rot=(0, 0, J(.8)))
# =============================================================== PHONES TABLE front left: extension lead, five cheap phones on charge
S.group('props')
with S.at(-2.15, .62, 0):
    S.box((.6, .42, .035), (0, 0, .6), OAK, bev=.008)
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.035, .035, .58), (sx * .26, sy * .17, .29), OAKD, bev=.006)
    S.box((.54, .36, .02), (0, 0, .16), OAK, bev=.006)
    S.box((.36, .07, .04), (0, .12, .637), WHITE, bev=.012)
    for k in range(5): S.box((.03, .03, .02), (-.14 + k * .07, .12, .663), BLACK, bev=.006); S.box((.01, .01, .006), (.16, .12, .66), REDL, bev=0) if k == 0 else None
    for k in range(5):
        x = -.22 + k * .11; c = [BLACK, mat('ph2', '#2a5ad0'), BLACK, mat('ph4', '#c0c4c8'), mat('ph5', '#d03a3a')][k]
        S.box((.065, .13, .012), (x, -.06 + J(.02), .624), c, bev=.006, rot=(0, 0, J(.15)))
        S.pipe([(-.14 + k * .07, .12, .665), (-.14 + k * .07, .06, .64), (x, .02, .63), (x, -.0, .625)], .003, CLW if k % 2 else BLACK, seg=4, fil=.03)
    S.pipe([(.18, .12, .63), (.28, .15, .61), (.32, .2, .3), (.3, .25, .0), (.0, .3, .006)], .006, WHITE, seg=6, fil=.08)
    S.box((.12, .1, .06), (-.08, -.08, .19), CARD, bev=.006); S.box((.08, .06, .03), (.14, -.05, .185), mat('sim', '#f0f0f0'), bev=.004)
S.group('glow')
with S.at(-2.15, .62, 0):
    for k in range(5):
        x = -.22 + k * .11
        if k in (0, 2, 4): S.box((.05, .09, .002), (x, -.065, .631), BULBC, bev=0)
for (x, y, z) in ((-2.15 + .16, .74, .665),): pass
S.group('shell'); socket(-HX + .024, .9, .3, 'x')
# wall clock above the kitchen door side, a framed print over the sofa side wall, radiator on the left wall with socks
S.group('props')
with S.at(-HX + .03, 1.8, 1.55, rz=-pi / 2):    # framed print on the left wall (abstract waterfront)
    S.box((.7, .03, .5), (0, 0, 0), BLACK, bev=.008); S.box((.64, .01, .44), (0, -.016, 0), mat('print', '#f3e6c4'), bev=0)
    S.box((.56, .006, .12), (0, -.022, -.12), mat('printb', '#2a6ab8'), bev=0); S.box((.1, .006, .26), (-.12, -.022, .03), mat('printr', '#d84a2a'), bev=0); S.box((.08, .006, .3), (.15, -.022, .05), mat('printy', '#e8b43a'), bev=0)
with S.at(-HX + .12, 1.0, 0):    # radiator under the print with socks drying
    for k in range(10): S.box((.08, .055, .55), (0, -.27 + k * .06, .45), WHITE, bev=.025, seg=3)
    S.box((.06, .62, .04), (0, 0, .73), WHITE, bev=.01); S.pipe([(0, -.32, .2), (0, -.32, .05)], .015, COP, seg=8)
S.group('cloth')
for k, c in enumerate((CLR, CLB, CLW, CLY)): S.grid(lambda u, v, k=k: (-HX + .12 + (.04 if v < .5 else -.04) + .0, .78 + k * .14 + u * .09, .78 - abs(v - .5) * .4), 4, 8, c)
S.group('props')
with S.at(.65, YB - .015, 2.36): S.cyl(.14, .03, (0, 0, 0), WHITE, 'y', 28, bev=.01); S.cyl(.12, .005, (0, -.017, 0), PAPER, 'y', 28); S.box((.008, .004, .09), (0, -.022, .03), INK, bev=0); S.box((.006, .004, .07), (.03, -.022, -.01), INK, bev=0, rot=(0, 1.0, 0))
# ceiling pendants
S.group('glow'); S.sph(.06, (.65, 1.4, 1.95), BULB, seg=12); S.sph(.05, (-1.45, 2.2, 2.15), BULB, seg=12)
S.group('props')
S.lathe([(.0, .0), (.04, .0), (.2, -.16), (.21, -.2), (.19, -.2), (.03, -.02)][::-1], (.65, 1.4, 2.2), mat('shade', '#1f4f9a', wear='#9ab8f0'), 28)
S.pipe([(.65, 1.4, H), (.65, 1.4, 2.2)], .005, BLACK, seg=5); S.pipe([(-1.45, 2.2, H), (-1.45, 2.2, 2.25)], .005, BLACK, seg=5)
S.lathe([(.11, -.12), (.1, .02), (.03, .08)], (-1.45, 2.2, 2.2), mat('shade2', '#f3d9a0', 'flat'), 20)
# =============================================================== OUTSIDE: rooftops, the river, a twin clock tower, the far bank
S.group('far')
for k in range(12):     # terraced backs right behind the window: walls, slate roofs, chimneys, lit windows
    x0 = -6 + k * 1.1; y0 = 5.2 + (k % 3) * .4; ht = -.45 + (k % 4) * .22; rl = r.uniform(.3, .55)
    S.box((1.06, 1.2, ht + 3), (x0, y0 + .6, ht / 2 - 1.5), HOUSE if k % 2 else HOUSE2, bev=.01)
    S.prism([(x0 - .55, ht), (x0 + .55, ht), (x0 + .4, ht + rl), (x0 - .4, ht + rl)], y0 - .05, y0 + 1.2, ROOFN)
    S.box((.25, .25, .45), (x0 + .3, y0 + .5, ht + rl + .1), BRICKD, bev=.01); [S.cyl(.04, .14, (x0 + .25 + q * .1, y0 + .5, ht + rl + .38), POT, seg=8) for q in range(2)]
S.group('glow')
for k in range(12):
    x0 = -6 + k * 1.1; y0 = 5.2 + (k % 3) * .4; ht = -.45 + (k % 4) * .22
    for q in range(2):
        if r.random() < .55: S.box((.2, .02, .26), (x0 - .25 + q * .5, y0 - .01, ht - .4 - (k % 2) * .5), BULB, bev=0)
S.group('far')
S.box((30, 4.5, .2), (0, 12.5, -2.3), RIVER, bev=0)            # the river
S.box((30, .9, 1.5), (0, 10.0, -2.95), QUAY, bev=.01); S.box((30, .9, 1.5), (0, 15.2, -2.95), QUAY, bev=.01)
for k in range(10): S.box((r.uniform(.6, 1.8), r.uniform(.4, 1.0), r.uniform(.6, 2.2)), (-12 + k * 2.6, 9.6, -.9), HOUSE2, bev=.02) if False else None
with S.at(1.4, 16.5, -1.7, sc=.8):       # twin-towered waterfront building (generic, after the Pier Head skyline)
    S.box((3.2, 1.8, 4.2), (0, 0, 2.1), TOWER, bev=.03)
    for j in range(9):
        for i in range(10): S.box((.16, .02, .22), (-1.4 + i * .31, -.91, .45 + j * .42), mat('twin', '#5a5a78', 'flat'), bev=0)
    for sx in (-1, 1):
        with S.at(sx * 1.05, 0, 4.2):
            S.box((.8, .8, 1.1), (0, 0, .55), TOWER, bev=.03); S.box((.7, .7, .6), (0, 0, 1.4), TOWER, bev=.03); S.lathe([(.32, 0), (.32, .1), (.26, .3), (.14, .5), (.05, .6), (.02, .8)], (0, 0, 1.7), DOME, 20)
            S.sph(.08, (0, 0, 2.55), DOME, seg=10); S.prism([(-.14, 2.62), (.0, 2.66), (.16, 2.75), (.04, 2.62), (.02, 2.56)], -.02, .02, DOME)
    S.box((3.4, 1.9, .2), (0, 0, 4.25), TOWER, bev=.02)
    S.cyl(.5, 3.6, (2.4, 0, 1.8), TOWER, seg=8) if False else None
with S.at(-2.6, 16.8, -2.2): S.box((2.4, 1.6, 2.8), (0, 0, 1.4), mat('cunard', '#8a8aa4', 'concrete'), bev=.03); S.box((2.0, 1.2, .5), (0, 0, 3.05), mat('cunard', '#8a8aa4'), bev=.03)
with S.at(4.6, 16.6, -2.2): S.box((2.0, 1.6, 3.2), (0, 0, 1.6), mat('port', '#7a8aa0', 'concrete'), bev=.03); S.lathe([(.6, 0), (.5, .4), (.2, .8), (0, .9)], (0, 0, 3.2), DOME, 16)
for k in range(8): S.box((r.uniform(1, 2), 1.2, r.uniform(1.5, 4)), (-9 + k * 2.4 + (k > 3) * 6, 18 + J(1), -2.2 + 1), HOUSE2, bev=.02)
for k, (x, y, w, h) in enumerate(((-4.2, 19.5, 1.4, 5.2), (-2.6, 20.5, 1.1, 4.0), (-1.0, 19.0, .9, 3.4), (5.8, 20, 1.2, 4.6))):   # city blocks behind the waterfront
    S.box((w, 1.2, h), (x, y, -1.7 + h / 2), mat('cityb', '#3e3c66', 'concrete', var=.12), bev=.02); S.box((w * .7, 1.0, .3), (x, y, -1.7 + h + .15), mat('cityb', '#3e3c66'), bev=.02)
    S.group('glow')
    for j in range(int(h / .42)):
        for i in range(int(w / .3)):
            if r.random() < .35: S.box((.14, .02, .2), (x - w / 2 + .15 + i * .3, y - .61, -1.4 + j * .42), BULB if r.random() < .8 else BULBC, bev=0)
    S.group('far')
with S.at(-4.6, 14.8, -1.8):   # a dockside crane
    S.box((.12, .12, 3.2), (0, 0, 1.6), YEL, bev=.01); S.box((2.6, .1, .12), (.6, 0, 3.2), YEL, bev=.01); S.box((.3, .3, .3), (-.5, 0, 3.0), YEL, bev=.02)
    S.pipe([(1.7, 0, 3.15), (1.7, 0, 2.2)], .01, BLACK, seg=4)
S.group('glowr'); S.sph(.05, (-4.6 + 1.9, 14.8, -1.8 + 3.3), REDL, seg=8); S.group('far')
S.box((40, 2, .8), (0, 24, -2.3), mat('wirral', '#24264a', 'flat'), bev=0)   # the far bank
S.grid(lambda u, v: (-30 + 60 * u, 30 + 2 * math.sin(u * pi), -3 + v * 16), 8, 6, [SKY, SKY2], lambda u, v: 1 if v < .25 else 0)
S.group('glow')
with S.at(1.4, 16.5, -1.7, sc=.8):
    for sx in (-1, 1): S.cyl(.28, .02, (sx * 1.05, -.41, 4.75), BULBC, 'y', 20); S.cyl(.28, .02, (sx * 1.05 - .41 * 0, -.41, 4.75), BULBC, 'y', 20) if False else None
    for j in range(9):
        for i in range(10):
            if r.random() < .3: S.box((.16, .02, .22), (-1.4 + i * .31, -.93, .45 + j * .42), BULB, bev=0)
for k in range(40): S.box((.08, .05, .08), (-14 + k * .7, 10.4, -2.1), BULB, bev=0)          # promenade lamps
for k in range(30): S.box((.04, .04, .28 + r.random() * .3), (-12 + k * .8 + J(.2), 11.5 + J(1.5), -2.19), BULB, bev=0)   # reflections
for k in range(60): S.box((.06, .04, .05), (-18 + k * .6 + J(.2), 23, -1.85 + J(.05)), BULB if k % 3 else BULBC, bev=0)   # far bank lights
for k in range(70): S.sph(.03 + r.random() * .03, (J(28), 29.5, 3 + r.random() * 11), BULBC, seg=6)   # stars
S.group('glowr'); [S.sph(.05, (1.4 + sx * 1.05 * .8, 16.5, -1.7 + 6.9 * .8), REDL, seg=8) for sx in (-1, 1)]

# =============================================================== LIGHTS (warm interior, cool window, TV glow)
world('#1c2a58', .35)
area((-1.8, -4.5, 4.6), (.2, 1.8, 1.0), 1.6, 430, '#ffe6c4'); area((3.8, -3.2, 2.2), (0, 1.8, 1.2), 2.5, 120, '#c8d8ff')     # key through the open front, cool fill
area((.65, 1.4, 1.92), (.65, 1.4, 0), .45, 55, '#ffcf8a'); area((-1.45, 2.2, 2.1), (-1.45, 2.2, 0), .4, 30, '#ffd29a'); area((-2.42, 2.65, 1.45), (-2.0, 2.4, .2), .4, 20, '#ffc884')   # pendants, floor lamp
area((.7, YB + .9, 1.8), (.7, 1.5, 1.0), 1.0, 70, '#6f94ff', sy=1.2)          # cool moonlight through the window
area((TVX, YB - .6, TVZ), (TVX, YB, TVZ), .9, 9, '#ffffff', sy=.5); area((TVX, YB - .2, TVZ), (TVX, 1.5, .6), .9, 22, '#7fb0ff', sy=.5)   # light the screen, TV glow on the room
area((HX - .4, 2.1, 1.48), (HX - .4, 2.1, .9), .5, 14, '#fff0d0')             # under the hood
area((0, 26, 6), (0, 31, 6), 12, 2200, '#8aa8ff'); area((1.4, 9, 2), (1.4, 16, 2.5), 4, 900, '#ffd8a0'); area((0, 3, 9), (0, 12, 0), 8, 900, '#5a74c8')   # sky, tower uplight, moon on the rooftops
area((0, 1.6, ZL + .9), (0, 1.6, ZL), 1.0, 25, '#ffd090'); area((0, 1.4, -.5), (0, 1.8, ZB), 1.4, 90, '#ffe0b0'); area((0, -3, -1.0), (0, 2, -1.8), 3, 120, '#ffe8cc')   # loft, stair hall
for o in bpy.data.objects:
    if o.type == 'LIGHT': o.visible_camera = False
VIEWS = {'wide': ((0, -9.4, 2.4), (0, 1.8, 1.2), 6.2), 'mid': ((.1, -5.0, 1.75), (0, 1.8, 1.2), 3.6), 'hero': ((.65, -1.25, 1.55), (.65, 1.6, 1.3), 1.7),
         'sofa': ((-.6, -1.4, 1.6), (-1.6, 3.2, 1.0), 2.4), 'win': ((.9, .2, 1.4), (.7, 3.6, 1.6), 1.6)}
ATLAS = {'a': ['shell', 'below', 'loft'], 'b': ['kitchen', 'metal', 'living', 'screen'], 'c': ['cloth', 'props'], 'd': ['far', 'glow', 'glowr']}
EYES = [(x, y, z) for x in (-2.2, -1.1, 0, 1.1, 2.2) for y in (-6, -2.5, -.8) for z in (.9, 1.6, 2.4)] + [(0, -9.5, 3.6), (-2, -9, 3), (2, -9, 3)] + \
       [(x, y, z) for x in (-1.6, -.3, .9, 2.0) for y in (.5, 1.0) for z in (1.0, 1.6)] + [(.65, 2.3, 1.6), (-1.45, 2.6, 1.5), (-1.45, 1.7, 1.1)] + [(0, -1.5, -1.3), (-1.5, -1.2, -1.6), (1.5, -1.2, -1.6), (0, -1.5, 3.4), (-1.8, -1, 3.5)]
import bset; bset.main(S, VIEWS, 'flat2020', ATLAS, EYES)
