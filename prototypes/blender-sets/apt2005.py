"""A 19-year-old programmer's small Los Angeles apartment in 2005, sunny afternoon, cut open at the front (home set for the profile-worm
story: him typing at the desk, his "what have I done" reaction, agents raiding through the front door and carrying the computers out).
An L-shaped computer desk on the teal feature wall (left) with a big beige CRT, a second smaller CRT in the corner, a laptop on the return
under the window, beige keyboard and mouse, speakers, a ball webcam, CD/DVD spindles, sticky notes, energy-drink cans, a desk lamp, cables and a
power strip; a beige tower and a dark tower under the desk; a mesh-back office chair with no armrests. An orange futon with a crumpled blue
blanket and a games controller on the right wall, a coffee table with a pizza box and takeaway cups, a CRT TV with a games console on a low
cabinet, a guitar on a stand, a purple beanbag, a bookshelf of programming books (invented spines), invented posters (LASER MOTHS band poster,
PIXEL QUEST game poster with an original robot sprite, EAT SLEEP CODE). The front door (orange) in the back wall standing open into the room,
the window over the desk with venetian blinds half down; outside, a sunny LA street: walkway, palms, parked early-2000s hatchbacks (no badges),
a pastel two-storey block opposite (invented PALM VISTA sign), blue sky with flat clouds. Kitchenette in the back-right corner (teal cabinets,
sink with dishes, microwave, fridge with magnets). Warm sun comes in low through the window and the open door. No real brands or logos.

  /tmp/bpyv/bin/python apt2005.py -- preview /tmp/a.png wide,desk,crt,door,window,futon,kitchen,floor,out 45 12
  /tmp/bpyv/bin/python apt2005.py -- bake /tmp/bk_apt 2048 1024 22 ; python3 pack.py /tmp/bk_apt sets/apt2005

ATLAS 'd' holds ONLY the computers (both CRTs, laptop, keyboard, mouse, speakers, webcam, both towers, the floor drive): after the raid a page
can hide them all with G.getObjectByName('atlas_d').visible = false (their soft shadows stay baked on the desk). Screens are flat plain quads
(pale blue / TV blue) in atlas d: lay a live plane 2-3 mm in front along the normal.

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; room x -2.5..2.5, floor y 0, back wall face z -4.4,
ceiling underside y 2.6 from z -0.8 back; walls stand to y 3.2). Facings are unit vectors in three.js x/z. (A preview prints the MARK lines.)
  desk             L-shape, top y 0.74. Main leg along the left wall x -2.5..-1.7, z -1.5..-4.4; return along the back wall x -1.7..-1.1,
                   z -3.75..-4.4 (under the window). Front end panel at z -1.5.
  crt_main (HERO)  screen centre (-1.981, 1.053, -2.857), 0.38 w x 0.29 h, faces (0.940, 0, 0.342) (the sitter, and a little the camera);
                   bezel 0.50 w x 0.45 h, top y ~1.26, webcam on top at (-2.02, 1.35, -2.87)
  crt_second       screen centre (-2.113, 0.994, -3.974), 0.28 w x 0.21 h, faces (0.774, 0, 0.633)
  laptop_screen    centre (-1.398, 0.877, -4.146), 0.29 w x 0.19 h, faces (-0.142, 0.315, 0.939) (tilted back)
  keyboard         centre (-1.84, 0.77, -2.86), 0.46 long along z (turned 7 deg); mouse (-1.84, 0.76, -3.28) on a blue pad (his right hand)
  towers           tower_main (beige) under the desk, front at x -1.84, centre (-2.07, 0.24, -2.15); tower_second (dark) centre (-2.09, 0.23, -3.5);
                   both 0.19 w x 0.44 h x 0.45 deep, fronts face +x
  chair            (-1.28, 0, -2.85), seat top y 0.50, sitter faces (-0.989, 0, 0.149) (the big CRT); mesh back behind him at +x; no armrests
  futon            right wall x 1.62..2.48, z -0.3..-1.85, seat y 0.42, sitter faces -x:
      futon_seat1  (1.80, 0, -0.75)        futon_seat2 (1.80, 0, -1.45) (blanket + controller here; controller at (1.95, 0.46, -1.4))
  coffee_table     centre (1.15, 0, -1.08), 0.55 x 1.0, top y 0.40 (pizza box, cups, cans, remote)
  tv_screen        CRT TV on a cabinet on the left wall at the front: screen centre (-2.26, 0.76, -0.62), 0.46 w x 0.34 h, faces +x
  beanbag          (-1.15, 0, -0.78), sit height ~0.35;  guitar on a stand (-2.15, 0, -1.3);  bin (-0.95, 0, -2.35)
  bookshelf        back wall x -0.58..0.28, front face z -4.09, top y 1.82
  door (front)     back wall opening x 0.6..1.5 (centre (1.05, 1.02, -4.4)), 0.9 w x 2.05 h, faces +z; door OPEN 80 deg into the room,
                   hinge at x 0.6, leaf ends near (0.77, -3.46) (leaf lies along z at x 0.6..0.8; its room face looks toward -x).
      inside_door  stand spot (1.05, 0, -3.65);  outside_door on the walkway (1.05, -0.03, -5.2) (outside ground y -0.15 -> walkway top ~-0.03)
  window           back wall over the desk return, opening centre (-1.45, 1.6, -4.4), 1.4 w x 1.2 h, faces +z; blinds down to y 1.5
                   (slats over the top half, the lower half open); street outside (centre line z -14), block opposite from z -23.4
  kitchenette      right wall x 1.88..2.5, z -2.15..-3.72, counter top y 0.93 (sink z -2.65, microwave z -3.35); fridge in the back-right
                   corner (1.84..2.5, z -3.75..-4.4), front faces -x, top y 1.68
  floor            clear: x -0.95..1.8, z -1.85..-4.0 (rug x -0.7..1.4, z -2.0..-3.5) = the raid floor between desk and door;
                   also x -0.95..0.9, z -0.4..-1.85 (in front of the TV/beanbag, minus the floor pizza box at (-0.7, -1.4));
                   stand at the desk (-0.85, 0, -2.6); agents: (1.05, 0, -3.6) just inside the door, (0.3, 0, -3.0), (-0.45, 0, -2.3)
  sun              comes in from the back, high (direction (0.30, -0.60, 0.75) in three.js): a bright patch on the rug/floor around
                   x -1.4..0.0, z -2.4..-3.2 from the open lower window, stripes from the blinds in front of it, a patch inside the door
  avoid            the dollhouse view from above shows the ceiling slab top (y 2.74) and wall tops (y 3.2); outside, keep cameras low
                   (sky backdrop at z -38.4, top y ~26); ceiling fan blades at y ~2.3 over (0.2, -2.5); the front strip z 0..-0.8 has no ceiling.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bset import *
reset(); S = Set(); r = random.Random(2005); pi = math.pi
def J(a): return r.uniform(-a, a)
# ---- big boxes become tiles so the cull keeps big wall faces whose centre is hidden (as in hotelroom.py)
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
    w = S.M @ Vector(p); s = f'MARK {name:14s} ({w.x:.3f}, {w.z:.3f}, {-w.y:.3f})'
    if n: d = S.M.to_3x3() @ Vector(n); s += f'  faces ({d.x:.3f}, {d.z:.3f}, {-d.y:.3f})'
    MARKS.append(s + ('  ' + note if note else ''))

# ---- palette: cream walls, teal feature wall behind the desk, warm wood floor, orange futon, beige computers, pastel LA outside
WALL = mat('wall', '#f4e6c4', wear='#fff6e2', wearamt=.25, grime=.3, var=.05); FEAT = mat('feat', '#12a698', wear='#70e0d4', wearamt=.25, grime=.25, var=.06)
TRIM = mat('trim', '#fbfaf4', wear='#ffffff', wearamt=.3, var=.03); CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25); CONC = mat('conc', '#b9b2a6', 'concrete', var=.12)
CEIL = mat('ceil', '#f8f2e4', 'concrete', var=.04, grime=.15)
FLR = mat('floor', '#d8975a', 'wood', wear='#f4c890', wearamt=.35, col2='#a86a36'); FLR2 = mat('floor2', '#c98650', 'wood', wear='#eab47c', wearamt=.35, col2='#955a2c')
RUG = mat('clrug', '#f0702a', 'cloth', var=.1, grime=.15); RUG2 = mat('clrug2', '#13a898', 'cloth', var=.08, grime=.1); RUG3 = mat('clrug3', '#f6d24a', 'cloth', var=.08, grime=.1)
WHITE = mat('white', '#f3f4f2', wear='#c0c4c8', wearamt=.4, var=.04); OFFW = mat('offw', '#e8e4da', var=.05, grime=.3); ALU = mat('alu', '#c3cad3', wear='#f2f6fa', var=.07)
CHROME = mat('chrome', '#d8dee6', wear='#ffffff', wearamt=.5, var=.05); DALU = mat('dalu', '#6c7581', wear='#b0b8c2', var=.1)
BLACK = mat('black', '#25262c', wear='#6a6c74', wearamt=.4, var=.08); PLAS = mat('plas', '#3a3d46', wear='#7a7e88', wearamt=.3, var=.06); RUB = mat('rub', '#2e2f36', var=.14)
OAK = mat('oak', '#dba66a', 'wood', wear='#f4d09c', wearamt=.4, col2='#b07a44'); OAKD = mat('oakd', '#8d5a30', 'wood', wear='#c08a54', wearamt=.4, col2='#5f3a1e')
DESKW = mat('deskw', '#c98a4e', 'wood', wear='#ecb87c', wearamt=.4, col2='#9a6230'); DESKE = mat('deske', '#4a3a30', wear='#8a7060', wearamt=.4, var=.05)
GREY = mat('grey', '#6a6f86', wear='#a4a8bc', wearamt=.3, var=.06)
BEIGE = mat('beige', '#e6dab8', wear='#f8f0dc', wearamt=.35, var=.04, grime=.4); BEIGED = mat('beiged', '#c8bb96', wear='#e8dcbc', wearamt=.3, var=.05, grime=.4)
SILV = mat('silv', '#a9b0ba', wear='#e4e8ee', wearamt=.4, var=.05); CRTRIM = mat('crtrim', '#1e2228', 'flat', grime=0)
SCR = mat('scr', '#cfe2f4', 'flat', grime=0); SCR2 = mat('scr2', '#bfd8f0', 'flat', grime=0); TVS = mat('tvs', '#3a6ad8', 'flat', grime=0)
GRNL = mat('grnl', '#3cff7a', 'flat', grime=0); AMBL = mat('ambl', '#ffb02a', 'flat', grime=0)
TEAL = mat('teal', '#14b0a2', wear='#7ae8dc', wearamt=.3, var=.05); ORNG = mat('orng', '#f2782a', wear='#ffc08a', wearamt=.3, var=.05)
PURP = mat('purp', '#8a3ad8', wear='#c8a0f4', wearamt=.3, var=.05); YEL = mat('yel', '#f6c623', wear='#fff0b0', wearamt=.3)
RED = mat('red', '#e63a32', wear='#ff9a8a', wearamt=.35); GRN = mat('grn', '#2ec05a', wear='#a0f0b0', wearamt=.3); BLU = mat('blu', '#2a62d8', wear='#9ab8ff', wearamt=.3)
PINK = mat('pink', '#f25a9a', wear='#ffb0d0', wearamt=.3)
FUT = mat('clfut', '#f2702a', 'cloth', var=.08); FUTD = mat('clfutd', '#c8561c', 'cloth', var=.08)
BLANK = mat('clblank', '#1aa0d0', 'cloth', var=.08); BLANK2 = mat('clblank2', '#f6d24a', 'cloth', var=.06)
BEAN = mat('clbean', '#8a3ad8', 'cloth', var=.1); BEAN2 = mat('clbean2', '#6a2ab0', 'cloth', var=.1)
MESH = mat('clmesh', '#2a2c34', 'cloth', var=.18); SEATC = mat('clseatc', '#30333c', 'cloth', var=.08)
PIL = mat('clpil', '#fbf8f0', 'cloth', var=.04); CUSH = mat('clcush', '#14b0a2', 'cloth', var=.08)
PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15); INK = mat('ink', '#1f2030', 'flat', grime=0); CARD = mat('card', '#d8b07a', 'concrete', wear='#f0d0a0', wearamt=.4, var=.1, grime=.25)
STK = [mat('stk%d' % i, c, 'flat', grime=.05) for i, c in enumerate(('#fff06a', '#ff8ac0', '#8affb0', '#ffb46a'))]
CANS = [mat('can%d' % i, c, wear='#e8eef4', wearamt=.5, var=.05) for i, c in enumerate(('#2ad04a', '#f23a8a', '#1e6ef0', '#f4d21e', '#141418'))]
CANL = mat('canl', '#d8dee6', wear='#ffffff', wearamt=.5)
CD = mat('cd', '#dfe6f0', wear='#ffffff', wearamt=.5, var=.08); CDP = mat('cdp', '#c8a0f4', 'flat', grime=0)
BOOK = [mat('book%d' % i, c, var=.06, grime=.25) for i, c in enumerate(('#e63a32', '#2a62d8', '#f4c23a', '#14b0a2', '#f2782a', '#2a2c38', '#8a3ad8', '#f4f0e4', '#2ec05a'))]
FOOD = mat('food', '#e8a03a', var=.12); BOXW = mat('boxw', '#f6f2e8', var=.05, grime=.3); CRUST = mat('crust', '#e0a050', var=.1); PIZZA = mat('pizza', '#f0c040', var=.12); PEP = mat('pep', '#c8321e', var=.08)
CUPW = mat('cupw', '#f8f6f0', var=.04, grime=.2); CUPR = mat('cupr', '#e63a32', 'flat', grime=.05)
GTR = mat('gtr', '#e8501e', wear='#ffb070', wearamt=.4, var=.05); GTRB = mat('gtrb', '#f6e8c8', var=.04)
LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); POTT = mat('pott', '#d0603a', wear='#f0a070', wearamt=.4)
HOOD = mat('clhood', '#3a8ae8', 'cloth', var=.1); TEE = mat('cltee', '#30323a', 'cloth', var=.1); JEAN = mat('cljean', '#3a5a9a', 'cloth', var=.1); SOCK = mat('clsock', '#f2f2ee', 'cloth', var=.06)
SHADE = mat('clshade', '#f8ecd0', 'cloth', var=.04, grime=.1)
CAB = mat('cab', '#14b0a2', wear='#80e8dc', wearamt=.35, var=.05); CABU = mat('cabu', '#fbf4e2', wear='#ffffff', wearamt=.3, var=.04)
TOPK = mat('topk', '#f2e2b0', 'concrete', var=.06, grime=.2); STEEL = mat('steel', '#b8c0ca', wear='#eef2f6', wearamt=.4, var=.06)
FRIDGE = mat('fridge', '#f6f4ee', wear='#ffffff', wearamt=.3, var=.03, grime=.3)
# outside
SKY = mat('sky', '#5aaaf0', 'flat', grime=0); SKY2 = mat('sky2', '#9ad0fa', 'flat', grime=0); CLOUD = mat('cloud', '#ffffff', 'flat', grime=0)
ASPH = mat('asph', '#5a5e6e', 'concrete', var=.12); PAVE = mat('pave', '#d8d2c4', 'concrete', var=.08); KERB = mat('kerb', '#c8c2b4', 'concrete', var=.08)
LINEW = mat('linew', '#f4f4ee', 'flat', grime=.1); LINEY = mat('liney', '#f4c82a', 'flat', grime=.1); GRASS = mat('grass', '#5ab04a', var=.16, grime=.15); HEDGE = mat('hedge', '#2f8a42', var=.18, grime=.2)
STUC = mat('stuc', '#f4a8b4', 'concrete', wear='#ffd0d8', wearamt=.3, var=.06); STUC2 = mat('stuc2', '#9ad8d0', 'concrete', var=.06); STUC3 = mat('stuc3', '#f8e0a0', 'concrete', var=.06)
EXT = mat('ext', '#f2e2c0', 'concrete', var=.06, grime=.3)
WIN = mat('win', '#2a4a7a', 'flat', grime=0); WIN2 = mat('win2', '#8ab8e0', 'flat', grime=0)
PALM = mat('palm', '#8a6a48', 'wood', col2='#6a4a30', wear='#b09070', wearamt=.3); FROND = mat('frond', '#3a9a3a', var=.18, grime=.15); FROND2 = mat('frond2', '#5ab84a', var=.16, grime=.1)
ROOFT = mat('rooft', '#c8584a', 'concrete', var=.1)
CARC = [mat('car%d' % i, c, wear='#ffffff', wearamt=.3, var=.05) for i, c in enumerate(('#d83a3a', '#2a6ad8', '#f2f2ee', '#f4b02a', '#2eb07a', '#9a9ea8'))]
GLASS = mat('glass', '#2a4a78', 'flat', grime=0)
BULB = mat('bulb', '#fff0c4', glow=4)

HX, D, H = 2.5, 4.4, 2.6
CY0 = .8
WX0, WX1, WZ0, WZ1 = -2.15, -.75, 1.0, 2.2     # window opening in the back wall (over the desk's return)
DX0, DX1, DH = .6, 1.5, 2.05                    # front door opening in the back wall (hinged at DX0, opens into the room)
WT = .22
GZ = -.15                                       # outside ground
TOP = .74                                       # desk top

# =============================================================== SHELL: floor, rug, walls, ceiling
S.group('shell')
S.box((2 * HX + .5, D + .4, .12), (0, D / 2 + .1, -.06), CONC, bev=0)
S.box((2 * HX + .5, .04, .13), (0, .0, -.06), CUT, bev=.004)
for i in range(int(2 * HX / .18) + 1):       # laminate planks running front to back, staggered joints
    x = -HX + .09 + i * .18
    if x > HX: break
    off = (i * .37) % 1.2; y = 0
    while y < D:
        L = min(1.2 if y else 1.2 - off + .01, D - y)
        if L > .02: S.box((.176, L - .004, .012), (x, y + L / 2, .006), (FLR, FLR2)[(i + int(y * 3)) % 2], bev=.002, seg=1)
        y += L
S.box((2 * HX + .3, .03, .025), (0, .015, .012), OAKD, bev=.004)
# rug in the clear floor (teal border, orange field, yellow stripes)
with S.at(.35, 2.75, .012):
    S.box((2.1, 1.5, .012), (0, 0, .006), RUG2, bev=.004, seg=1); S.box((1.9, 1.3, .006), (0, 0, .013), RUG, bev=0, seg=1)
    for q in range(5): S.box((1.9, .05, .004), (0, -.5 + q * .25, .017), RUG3, bev=0, seg=1)
# back wall around the window and the door
S.box((WX0 + HX + .25, WT, 3.4), ((-HX - .25 + WX0) / 2, D + WT / 2, 1.5), WALL, bev=0)
S.box((DX0 - WX1, WT, 3.4), ((WX1 + DX0) / 2, D + WT / 2, 1.5), WALL, bev=0)
S.box((HX + .25 - DX1, WT, 3.4), ((DX1 + HX + .25) / 2, D + WT / 2, 1.5), WALL, bev=0)
S.box((WX1 - WX0, WT, WZ0 + .2), ((WX0 + WX1) / 2, D + WT / 2, (WZ0 - .2) / 2), WALL, bev=0)
S.box((WX1 - WX0, WT, 3.2 - WZ1), ((WX0 + WX1) / 2, D + WT / 2, (WZ1 + 3.2) / 2), WALL, bev=0)
S.box((DX1 - DX0, WT, 3.2 - DH), ((DX0 + DX1) / 2, D + WT / 2, (DH + 3.2) / 2), WALL, bev=0)
# side walls; the left one is the teal feature wall behind the desk
S.box((.24, D + .24, 3.4), (-(HX + .12), D / 2, 1.5), WALL, bev=0); S.box((.012, D, 3.0), (-HX + .006, D / 2, 1.5), FEAT, bev=0)
S.box((.24, D + .24, 3.4), (HX + .12, D / 2, 1.5), WALL, bev=0)
for sx in (-1, 1):
    S.box((.25, .03, 3.4), (sx * (HX + .12), -.015, 1.5), CUT, bev=.004); S.box((.05, .035, 3.4), (sx * (HX + .03), -.02, 1.5), TRIM, bev=.004)
# skirting
S.box((WX0 + HX, .03, .1), ((WX0 - HX) / 2, D - .015, .05), TRIM, bev=.006); S.box((DX0 - WX1, .03, .1), ((WX1 + DX0) / 2, D - .015, .05), TRIM, bev=.006)
S.box((HX - DX1, .03, .1), ((DX1 + HX) / 2, D - .015, .05), TRIM, bev=.006)
S.box((.03, D, .1), (-(HX - .027), D / 2, .05), TRIM, bev=.006); S.box((.03, D, .1), (HX - .015, D / 2, .05), TRIM, bev=.006)
# ceiling slab in section, popcorn plaster underside, coving
S.box((2 * HX + .5, D - CY0 + .3, .14), (0, (D + CY0) / 2 + .15, H + .07), CONC, bev=0)
S.box((2 * HX + .5, .03, .14), (0, CY0 - .015, H + .07), CUT, bev=.004)
S.box((2 * HX, D - CY0, .02), (0, (D + CY0) / 2, H - .01), CEIL, bev=0)
S.box((2 * HX, .05, .06), (0, CY0, H - .03), TRIM, bev=.008)
S.box((2 * HX, .06, .06), (0, D - .03, H - .03), TRIM, bev=.02)
for sx in (-1, 1): S.box((.06, D - CY0, .06), (sx * (HX - .03), (D + CY0) / 2, H - .03), TRIM, bev=.02)
with S.at(.2, 2.5, H):      # ceiling fan with a light bowl
    S.cyl(.07, .05, (0, 0, -.025), WHITE, seg=16); S.cyl(.015, .22, (0, 0, -.15), WHITE, seg=8); S.cyl(.12, .12, (0, 0, -.3), WHITE, seg=20, bev=.03)
    for q in range(4):
        a = q * pi / 2 + .4
        with S.at(0, 0, -.27, rz=a): S.box((.05, .1, .015), (.16, 0, 0), CHROME, bev=.004); S.box((.6, .14, .012), (.5, 0, -.005), OAK, bev=.005, rot=(.12, 0, 0))
    S.sph(.12, (0, 0, -.38), mat('bowl', '#fff4dc', 'flat', grime=0), sc=(1, 1, .6), seg=16)
    for q in range(2): S.cyl(.003, .2 + q * .05, (.05 - q * .1, 0, -.48 - q * .025), CHROME, seg=4)
with S.at(-.9, 1.5, H):     # smoke detector
    S.cyl(.065, .03, (0, 0, -.025), WHITE, seg=18); S.cyl(.05, .015, (0, 0, -.045), OFFW, seg=18)
mark('ceiling_fan', (.2, 2.5, H - .4), note='fan blades y 2.31, light bowl bottom y ~2.15: keep big heads below')

# =============================================================== WINDOW (back wall, over the desk): frame, sill, blinds half down, slats tilted open
S.group('wall')
with S.at(0, D, 0):
    for x in (WX0, WX1): S.box((.08, .1, WZ1 - WZ0 + .08), (x, -.01, (WZ0 + WZ1) / 2), TRIM, bev=.012)
    for z in (WZ0, WZ1): S.box((WX1 - WX0 + .08, .1, .07), ((WX0 + WX1) / 2, -.01, z), TRIM, bev=.012)
    S.box((.05, .06, WZ1 - WZ0), ((WX0 + WX1) / 2 + .1, .03, (WZ0 + WZ1) / 2), ALU, bev=.008)              # sliding sash meeting rail
    S.box((WX1 - WX0 + .2, .2, .04), ((WX0 + WX1) / 2, -.08, WZ0 - .05), TRIM, bev=.012)                  # sill
    BZ = 1.5        # blinds come down to here; slats tilted open so the sun stripes through
    S.box((WX1 - WX0 - .02, .06, .05), ((WX0 + WX1) / 2, -.06, WZ1 - .06), WHITE, bev=.01)                 # head rail
    nsl = int((WZ1 - .1 - BZ) / .06)
    for k in range(nsl + 1):
        z = WZ1 - .11 - k * .06
        S.box((WX1 - WX0 - .04, .046, .004), ((WX0 + WX1) / 2, -.06, z), WHITE if k % 9 else OFFW, bev=.0015, seg=1, rot=(.05, 0, 0))
    S.box((WX1 - WX0 - .03, .055, .018), ((WX0 + WX1) / 2, -.06, BZ - .02), WHITE, bev=.006)                 # bottom rail
    for x in (WX0 + .2, WX1 - .2): S.cyl(.0025, WZ1 - BZ, (x, -.06, (WZ1 + BZ) / 2), OFFW, seg=4)             # ladder cords
    S.cyl(.003, .9, (WX1 - .08, -.09, WZ1 - .5), OFFW, seg=4); S.cyl(.012, .04, (WX1 - .08, -.09, WZ1 - .97), WHITE, seg=8)   # pull cord
    S.cyl(.004, .7, (WX1 - .14, -.09, WZ1 - .42), CHROME, seg=4)                                             # tilt wand
    mark('window', ((WX0 + WX1) / 2, 0, (WZ0 + WZ1) / 2), (0, -1, 0), f'{WX1 - WX0:.1f} w x {WZ1 - WZ0:.1f} h opening; blinds down to y {BZ}, slats open')
    with S.at(-.75 + .05, -.08, WZ0 - .03): S.lathe([(0, 0), (.06, 0), (.07, .09), (0, .09)], (0, 0, 0), POTT, 12) if False else None

# =============================================================== OUTSIDE: sunny LA street, palms, pastel two-storey block opposite, parked hatchbacks
S.group('far')
_box((60, .1, 30), (0, D + 34, 11), SKY, bev=0)
_box((60, .1, 3.5), (0, D + 33.9, GZ + 1.6), SKY2, bev=0)
for k in range(7):         # flat cartoon clouds
    x = -18 + k * 6 + J(1.5); z = 9 + J(2.5)
    for q in range(4): S.sph(1.2 + .5 * r.random(), (x + q * 1.1 - 1.6, D + 33.7, z + J(.3)), CLOUD, sc=(1.4, .15, .6), seg=10)
_box((60, 32, .06), (0, D + 16, GZ - .03), ASPH, bev=0)
S.box((40, 2.0, .1), (0, D + 1.0, GZ + .02), PAVE, bev=0)              # concrete walkway along our building
for k in range(14): S.box((.02, 2.0, .004), (-13 + k * 2, D + 1.0, GZ + .072), CONC, bev=0, seg=1)
S.box((40, .8, .12), (0, D + 2.4, GZ + .02), GRASS, bev=0)              # parkway strip
S.box((40, 1.8, .14), (0, D + 3.7, GZ + .04), PAVE, bev=0)              # sidewalk
for k in range(28): S.box((.02, 1.8, .004), (-13.5 + k, D + 3.7, GZ + .112), CONC, bev=0, seg=1)
S.box((40, .18, .18), (0, D + 4.68, GZ + .04), KERB, bev=.02)
S.box((40, .14, .01), (0, D + 9.5, GZ + .005), LINEY, bev=0, seg=1); S.box((40, .14, .01), (0, D + 9.75, GZ + .005), LINEY, bev=0, seg=1)
S.box((40, .18, .18), (0, D + 14.3, GZ + .04), KERB, bev=.02)
S.box((40, 1.8, .14), (0, D + 15.3, GZ + .04), PAVE, bev=0)
for k in range(28): S.box((.02, 1.8, .004), (-13.5 + k, D + 15.3, GZ + .112), CONC, bev=0, seg=1)
S.box((40, 2.6, .1), (0, D + 17.5, GZ + .02), GRASS, bev=0)
for x in (-5.0, 4.2): S.box((1.2, .6, .5), (x, D + 1.95, GZ + .3), HEDGE, bev=.15, seg=3)
for x in (-3.2, 3.0): S.box((.8, .5, .7), (x, D + 1.95, GZ + .4), HEDGE, bev=.18, seg=3)
def car(x, y, rz, k, plate='4KDW218'):
    with S.at(x, y, GZ, rz=rz):     # early-2000s hatchback, generic (no badges)
        B = CARC[k]; L, W = 3.9, 1.7
        S.box((W, L, .5), (0, 0, .48), B, bev=.1, seg=3)
        S.box((W - .16, 2.3, .5), (0, .45, .95), GLASS, bev=.08, seg=2, taper=.8)
        S.box((W - .44, 1.6, .06), (0, .5, 1.22), B, bev=.025)
        for sx in (-1, 1):
            for yy in (-.7, .45, 1.55): S.box((.06, .07, .46), (sx * (W / 2 - .18), yy, .97), B, bev=.02, rot=(.3 if yy < 0 else (-.25 if yy > 1 else 0), 0, 0))
            S.box((.02, 3.2, .06), (sx * (W / 2 + .005), .1, .55), BLACK, bev=.01)            # rubbing strip
            for yy in (-1.25, 1.25): S.cyl(.3, .2, (sx * (W / 2 - .1), yy, .3), RUB, 'x', 18, bev=.04); S.cyl(.17, .212, (sx * (W / 2 - .1), yy, .3), SILV, 'x', 14, bev=.02)
            S.box((.1, .14, .08), (sx * (W / 2 + .03), -.6, .92), B, bev=.02)
        S.box((W - .3, .06, .46), (0, -.75, .95), GLASS, bev=0, rot=(.9, 0, 0))
        S.box((W - .2, .06, .2), (0, -L / 2 - .005, .36), PLAS, bev=.03); S.box((W - .4, .06, .14), (0, L / 2 + .005, .38), PLAS, bev=.03)
        S.box((.32, .02, .16), (0, -L / 2 - .03, .36), mat('plate', '#f8f8f4', 'flat', grime=.05), bev=.01); S.text(plate, .08, (0, -L / 2 - .045, .36), BLU, font='din')
        S.box((.32, .02, .16), (0, L / 2 + .03, .45), mat('plate', '#f8f8f4', 'flat', grime=.05), bev=.01); S.text(plate, .08, (0, L / 2 + .045, .45), BLU, rot=(pi / 2, 0, pi), font='din')
        for sx in (-1, 1): S.box((.3, .03, .12), (sx * (W / 2 - .3), -L / 2 - .01, .62), mat('headl', '#fff6d8', 'flat', grime=0), bev=.02); S.box((.22, .03, .16), (sx * (W / 2 - .2), L / 2 + .01, .7), mat('taill', '#e8302a', 'flat', grime=0), bev=.02)
car(-4.2, D + 5.8, pi / 2, 1, '5MXR442'); car(.8, D + 5.85, pi / 2 + .02, 3, '4KDW218'); car(5.6, D + 5.8, pi / 2, 4, '3TQB907')
car(-1.8, D + 13.2, -pi / 2, 0, '6BLN125'); car(3.6, D + 13.15, -pi / 2, 2, '4PVA330'); car(-7.5, D + 13.2, -pi / 2, 5, '2HZK768'); car(9.0, D + 5.8, pi / 2, 0, '5GEN611')
def palm(x, y, h, lean=(0, 0), seed=0):
    rr = random.Random(seed); n = 12; P = []
    for k in range(n + 1):
        t = k / n; P.append((x + lean[0] * t * t * h, y + lean[1] * t * t * h, GZ + t * h))
    for k in range(n):
        a, b = Vector(P[k]), Vector(P[k + 1]); m = (a + b) / 2; d = b - a; rad = .2 - .07 * k / n
        S.cyl(rad, d.length * 1.02, tuple(m), PALM, seg=10, bev=.01, r2=rad * .92, rot=d.to_track_quat('Z', 'Y').to_euler())
        S.cyl(rad * 1.08, .04, tuple(a + d * .05), (PALM, mat('palm2', '#a08060', var=.1))[k % 2], seg=10, bev=.01, rot=d.to_track_quat('Z', 'Y').to_euler())
    tx, ty, tz = P[-1]; S.sph(.32, (tx, ty, tz), mat('palmh', '#6a8a3a', var=.12), sc=(1, 1, .8), seg=10)
    for f in range(14):        # fronds: arched chains of flat leaves drooping out from the crown
        a = f * math.tau / 14 + rr.uniform(-.15, .15); up = rr.uniform(.2, .7); L = rr.uniform(2.0, 2.7); pts = []
        for k in range(7):
            t = k / 6; rr_ = L * t; pts.append((tx + math.cos(a) * rr_, ty + math.sin(a) * rr_, tz + up * L * t - 1.6 * L * t * t * .45))
        for k in range(6):
            p0, p1 = Vector(pts[k]), Vector(pts[k + 1]); m = (p0 + p1) / 2; d = p1 - p0; w = .55 * math.sin(pi * (k + .5) / 6.5) + .08
            q = d.to_track_quat('Y', 'Z').to_euler(); S.box((w, d.length * 1.05, .02), tuple(m), (FROND, FROND2)[(f + k) % 2], bev=0, seg=1, rot=q)
for k, (x, y, h, l) in enumerate(((-6.5, D + 2.6, 8.5, (.05, .02)), (-1.2, D + 3.2, 9.5, (-.04, .03)), (4.2, D + 3.0, 8.0, (.06, 0)), (9.5, D + 2.8, 9.0, (-.03, 0)),
                                   (-9.0, D + 15.8, 10.5, (.04, -.02)), (-2.8, D + 15.9, 11.5, (.03, .02)), (2.4, D + 15.7, 10.0, (-.05, 0)), (7.6, D + 15.9, 11.0, (.02, .03)), (13, D + 15.8, 10.5, (0, 0)))):
    palm(x, y, h, l, k)
# the pastel two-storey apartment block across the street: stucco, windows with frames, a walkway balcony with railings, an outside stair
BYB = D + 19.0
with S.at(0, BYB, GZ):
    _box((26, 6, 6.4), (0, 3, 3.2), STUC, bev=0)
    S.box((26.4, 6.4, .25), (0, 3, 6.5), TRIM, bev=.03)
    S.box((26, .3, .25), (0, -.1, 3.2), TRIM, bev=.02)
    S.box((26, 1.4, .18), (0, -.7, 3.1), EXT, bev=.02)                     # upper walkway slab
    for k in range(53): S.cyl(.018, .95, (-13 + k * .5, -1.35, 3.65), WHITE, seg=6)
    S.box((26, .06, .06), (0, -1.35, 4.12), WHITE, bev=.01)
    for k in range(9): S.box((.18, .18, 3.0), (-12 + k * 3, -1.3, 1.55), TRIM, bev=.02)
    for fl in range(2):
        for k in range(10):
            x = -11.7 + k * 2.6; z = .9 + fl * 3.2
            S.box((1.0, .06, .9), (x, -.02, z + .55), TRIM, bev=.02); S.box((.88, .05, .78), (x, -.04, z + .55), (WIN, WIN2)[(k + fl) % 3 == 0], bev=0)
            S.box((.02, .055, .78), (x, -.05, z + .55), TRIM, bev=0)
            S.box((.85, .06, 1.95), (x + 1.1, -.02, z + .98), (STUC2, STUC3, CAB, ORNG)[(k + fl) % 4], bev=.02)
    with S.at(-.5, -1.6, 0):   # outside stair up to the walkway
        for q in range(14): S.box((1.0, .26, .2), (0, -q * .0 + 0, .1 + q * .22), EXT, bev=.01) if False else S.box((1.0, .26, .06), (q * .26 - 1.8, 0, .2 + q * .22), EXT, bev=.01)
        S.pipe([(-1.9, -.5, .9), (1.8, -.5, 4.0)], .025, WHITE, seg=6)
    S.box((4.0, .3, 1.1), (6.5, -.2, 7.2), STUC3, bev=.04)                 # invented generic sign on the roof parapet
    S.text('PALM VISTA', .55, (6.5, -.36, 7.2), ORNG, font='impact')
for k in range(9): S.sph(1.6 + .5 * r.random(), (-14 + k * 3.6 + J(.8), BYB + 6.6, GZ + 6.8 + J(.5)), HEDGE, sc=(1.2, 1, 1), seg=10)
for k in range(5): S.box((1.6, .8, .9), (-10 + k * 5, BYB - 1.9, GZ + .45), HEDGE, bev=.25, seg=3)
mark('street', (0, D + 9.6, GZ), note='street centre line outside')

# =============================================================== FRONT DOOR in the back wall: open ~80 deg into the room
S.group('door')
with S.at(0, D, 0):
    for x in (DX0 - .04, DX1 + .04): S.box((.08, .1, DH + .06), (x, -.03, DH / 2), TRIM, bev=.012)
    S.box((DX1 - DX0 + .16, .1, .08), ((DX0 + DX1) / 2, -.03, DH + .03), TRIM, bev=.012)
    S.box((DX1 - DX0, WT + .04, .03), ((DX0 + DX1) / 2, WT / 2, .015), ALU, bev=.004)
    S.box((.03, .02, .1), (DX1 - .005, -.01, 1.0), CHROME, bev=.004)                                     # strike plate
    S.box((.08, .02, .08), (DX1 + .2, -.015, 1.3), WHITE, bev=.008); S.box((.03, .01, .045), (DX1 + .2, -.025, 1.3), OFFW, bev=.004)   # light switch
    with S.at(DX1 + .22, -.02, 1.55): S.box((.1, .03, .08), (0, 0, 0), BEIGE, bev=.01); S.box((.05, .01, .03), (0, -.016, .005), mat('lcd', '#9ad08a', 'flat', grime=0), bev=0)   # thermostat
    with S.at(DX0 - .25, -.01, 1.55):    # key hooks with keys and a lanyard
        S.box((.24, .02, .06), (0, 0, 0), OAK, bev=.006)
        for q in range(3): S.pipe([(-.08 + q * .08, 0, -.01), (-.08 + q * .08, -.03, -.02), (-.08 + q * .08, -.03, .0)], .004, CHROME, seg=4, fil=.01)
        S.cyl(.015, .003, (-.08, -.032, -.06), CHROME, 'y', 10); S.box((.008, .004, .05), (-.08, -.034, -.1), ALU, bev=0)
        S.pipe([(0, -.03, -.02), (-.02, -.035, -.25), (.02, -.035, -.3), (.03, -.03, -.02)], .004, RED, seg=4, fil=.05)
    A = 1.4     # leaf angle (80 deg) about the hinge at x DX0
    with S.at(DX0 + .02, -.05, 0, rz=-A):
        LW = DX1 - DX0 - .03
        S.box((LW, .045, DH - .02), (LW / 2, 0, (DH - .02) / 2), mat('doorp', '#f2782a', wear='#ffc08a', wearamt=.3, var=.04), bev=.01)
        for z in (.5, 1.42): S.box((LW - .24, .008, .66), (LW / 2, -.025, z), mat('doorp2', '#f48a40', var=.04), bev=.006); S.box((LW - .24, .008, .66), (LW / 2, .025, z), mat('doorp2', '#f48a40', var=.04), bev=.006)
        with S.at(LW - .08, -.03, 1.0):     # knob, deadbolt thumb-turn, chain slide (room side)
            S.cyl(.028, .05, (0, -.02, 0), CHROME, 'y', 14, bev=.01); S.cyl(.022, .02, (0, -.01, .2), CHROME, 'y', 12)
            S.box((.012, .008, .3), (-.06, 0, .48), CHROME, bev=.002)
        S.cyl(.028, .05, (LW - .08, .05, 1.0), CHROME, 'y', 14, bev=.01)        # outside knob
        S.cyl(.012, .02, (LW / 2, -.03, 1.55), CHROME, 'y', 10)                  # peephole
        with S.at(LW / 2, -.03, 1.18):     # a flyer taped to the door (invented)
            S.box((.2, .004, .27), (0, 0, 0), PAPER, bev=0, rot=(0, .04, 0)); S.text('LAN\nPARTY', .045, (0, -.003, .04), BLU, font='impact', line=.9)
            for q in range(4): S.box((.15, .004, .006), (0, -.003, -.05 - q * .02), INK, bev=0, seg=1)
            for sx in (-1, 1): S.box((.04, .005, .015), (sx * .08, -.003, .13), mat('tape', '#f4f0d8', 'flat', grime=.1), bev=0, rot=(0, sx * .4, 0))
        for z in (.25, 1.0, 1.75): S.box((.02, .05, .1), (0, 0, z), CHROME, bev=.004)
    mark('door_open', ((DX0 + DX1) / 2, 0, 0), (0, -1, 0), f'opening {DX1 - DX0:.1f} w x {DH} h in the back wall (outside walkway behind)')
    mark('door_hinge', (DX0, 0, 0))
    mark('door_leaf_end', (DX0 + .02 + (DX1 - DX0) * math.cos(A), -.05 - (DX1 - DX0) * math.sin(A), 1.0))
    with S.at(DX1 + .35, WT + .012, 1.75, rz=pi):   # outside: unit number plaque and a porch light
        S.box((.18, .02, .2), (0, 0, 0), OAKD, bev=.006); S.text('2B', .12, (0, -.012, 0), TRIM, font='impact')
    with S.at(DX0 - .3, WT + .03, 2.05):
        S.box((.14, .05, .2), (0, 0, 0), BLACK, bev=.01); S.box((.1, .06, .14), (0, .03, -.02), mat('lampg', '#fff2c8', 'flat', grime=0), bev=.01)
    S.box((.7, .45, .015), ((DX0 + DX1) / 2, WT + .3, GZ + .085), mat('clmat', '#8a5a30', 'cloth', var=.15), bev=.004)     # doormat outside
    S.text('HI', .2, ((DX0 + DX1) / 2, WT + .3, GZ + .095), mat('clmat2', '#f4c23a', 'cloth', var=.1), rot=(0, 0, pi))
mark('inside_door', ((DX0 + DX1) / 2, 3.65, 0), note='stand spot just inside the door')
mark('outside_door', ((DX0 + DX1) / 2, D + .8, GZ + .12), note='on the walkway outside')

# =============================================================== DESK (L-shaped, left wall + return under the window), chair, desk clutter
S.group('desk')
QX0, QX1, QY0, QY1 = -HX, -1.7, 1.5, D           # main leg along the left wall
RX0, RX1, RY0 = -1.7, -1.1, 3.75                  # return along the back wall, under the window
for (x0, x1, y0, y1) in ((QX0, QX1, QY0, QY1 - .02), (RX0, RX1, RY0, QY1 - .02)):
    S.box((x1 - x0, y1 - y0, .03), ((x0 + x1) / 2, (y0 + y1) / 2, TOP - .015), DESKW, bev=.006)
S.box((.02, RY0 - QY0, .03), (QX1 + .005, (QY0 + RY0) / 2, TOP - .015), DESKE, bev=.005)
S.box((RX1 - RX0 + .01, .02, .03), ((RX0 + RX1) / 2, RY0 - .005, TOP - .015), DESKE, bev=.005)
S.box((.02, QY1 - RY0, .03), (RX1 + .005, (RY0 + QY1) / 2, TOP - .015), DESKE, bev=.005)
S.box((QX1 - QX0 - .04, .025, TOP - .04), ((QX0 + QX1) / 2, QY0 + .02, (TOP - .04) / 2), DESKW, bev=.005)    # end panel (front)
S.box((.025, QY1 - RY0 - .04, TOP - .04), (RX1 - .02, (RY0 + QY1) / 2, (TOP - .04) / 2), DESKW, bev=.005)    # end panel under the return
S.box((.02, QY1 - QY0 - .1, .35), (QX0 + .05, (QY0 + QY1) / 2, TOP - .2), DESKW, bev=.004)                  # modesty panel
S.box((.05, .05, TOP - .04), (QX1 - .04, RY0 - .03, (TOP - .04) / 2), DESKE, bev=.008)                     # corner leg
with S.at(-HX + .14, 2.0, 1.4):     # wall shelf over the front end: CD wallet, books, a figure, a router with lights
    S.box((.26, .9, .025), (0, 0, 0), DESKW, bev=.005)
    for sy in (-1, 1): S.box((.2, .02, .12), (-.02, sy * .38, -.07), DESKE, bev=.004)
    for q, c in enumerate((0, 1, 6, 3, 4)): S.box((.17, .045, .22 - (q % 3) * .02), (0, -.35 + q * .05, .125 - (q % 3) * .01), BOOK[c], bev=.006)
    S.box((.17, .05, .2), (.0, -.08, .11), BOOK[2], bev=.006, rot=(.25, 0, 0))
    S.box((.15, .2, .04), (0, .12, .035), BLACK, bev=.01); [S.box((.004, .01, .008), (.077, .05 + q * .025, .035), GRNL, bev=0, seg=1) for q in range(5)]
    for q in range(2): S.cyl(.005, .14, (-.04, .06 + q * .12, .12), BLACK, seg=6)
    S.sph(.05, (0, .33, .07), YEL, seg=12); S.sph(.035, (0, .33, .15), WHITE, seg=10); S.box((.1, .1, .02), (0, .33, .03), PLAS, bev=.005)
# sticky notes on the wall around the monitor
for k, (y, z) in enumerate(((2.35, 1.12), (2.45, 1.2), (3.3, 1.15), (3.38, 1.06), (3.25, 1.27), (2.4, 1.34))):
    S.box((.003, .075, .075), (-HX + .015, y, z), STK[k % 4], bev=0, rot=(J(.15), 0, 0))
# poster over the mouse side: an invented band poster
def poster(x, y, z, w, h, kind, rz=0, tilt=0):
    with S.at(x, y, z, rz=rz):
        with S.at(0, 0, 0, ry=tilt):
            S.box((w, .006, h), (0, 0, 0), WHITE, bev=.001, seg=1)
            if kind == 'band':
                S.box((w - .03, .004, h - .03), (0, -.004, 0), mat('pb1', '#2a2c8a', 'flat', grime=.05), bev=0, seg=1)
                for q in range(6): S.box((w * .8, .004, .02), (0, -.008, -h * .1 - q * .035), (mat('pb2', '#f2782a', 'flat', grime=0), mat('pb3', '#f25a9a', 'flat', grime=0))[q % 2], bev=0, seg=1, rot=(0, q * .05 - .12, 0))
                S.text('LASER\nMOTHS', w * .17, (0, -.01, h * .25), mat('pb4', '#f6d24a', 'flat', grime=0), font='impact', line=.85)
                S.text('LIVE  -  ONE NIGHT ONLY', w * .045, (0, -.01, -h * .38), WHITE, font='din')
                S.cyl(w * .12, .004, (w * .25, -.007, -h * .05), mat('pb3', '#f25a9a', 'flat', grime=0), 'y', 18, bev=0)
            elif kind == 'game':
                S.box((w - .03, .004, h - .03), (0, -.004, 0), mat('pg1', '#141a3a', 'flat', grime=.05), bev=0, seg=1)
                pix = ['....xx....', '...xxxx...', '..xoxxox..', '..xxxxxx..', '...xBBx...', '.xxxxxxxx.', '.x.xxxx.x.', '.x.xBBx.x.', '...xxxx...', '..xx..xx..']   # an original little robot
                s_ = w * .065; cols = {'x': mat('pg2', '#2ec05a', 'flat', grime=0), 'o': mat('pg3', '#ffffff', 'flat', grime=0), 'B': mat('pg4', '#f6d24a', 'flat', grime=0)}
                for j, row in enumerate(pix):
                    for i, ch in enumerate(row):
                        if ch in cols: S.box((s_, .004, s_), ((i - 4.5) * s_, -.009, h * .2 - j * s_ + s_ * 4), cols[ch], bev=0, seg=1)
                S.text('PIXEL\nQUEST', w * .15, (0, -.011, -h * .3), mat('pg5', '#f6d24a', 'flat', grime=0), font='impact', line=.85)
                for q in range(9): S.box((.012, .004, .012), (w * J(.42), -.009, h * (.3 + J(.12))), WHITE, bev=0, seg=1)
            else:          # 'code': a cheeky motivational print
                S.box((w - .03, .004, h - .03), (0, -.004, 0), mat('pc1', '#f6d24a', 'flat', grime=.05), bev=0, seg=1)
                S.text('EAT\nSLEEP\nCODE', w * .17, (0, -.01, 0), mat('pc2', '#141a3a', 'flat', grime=0), font='impact', line=.85)
            for sx in (-1, 1): S.sph(.008, (sx * (w / 2 - .02), -.008, h / 2 - .02), RED, seg=6)
poster(-HX + .01, 3.3, 1.78, .52, .74, 'band', rz=pi / 2, tilt=.03)
poster(HX - .01, 1.1, 1.62, .6, .84, 'game', rz=-pi / 2, tilt=-.02)
poster(-.1, D - .01, 2.15, .4, .5, 'code', tilt=.04)
# desk clutter
def can(x, y, z, k, tilt=0, rz=0):
    with S.at(x, y, z, rx=tilt, rz=rz):
        S.lathe([(0, 0), (.028, 0), (.031, .01), (.031, .14), (.026, .155), (0, .155)], (0, 0, 0), CANS[k % 5], 16)
        S.cyl(.026, .003, (0, 0, .156), CANL, seg=12, bev=0); S.box((.03, .004, .08), (0, -.031, .075), (YEL, CANL, YEL, CANS[1], CANS[0])[k % 5], bev=0, seg=1)
        S.box((.004, .03, .05), (.031, 0, .09), (CANL, YEL, CANL, CANS[0], CANS[2])[k % 5], bev=0, seg=1)
for k, (x, y) in enumerate(((-1.82, 1.68), (-1.9, 1.8), (-1.78, 2.15), (-2.3, 3.75), (-1.25, 3.88))): can(x, y, TOP, k)
can(-1.95, 1.62, TOP + .0, 2, tilt=pi / 2, rz=.6) if False else None
def spindle(x, y, n, top=None):
    with S.at(x, y, TOP):
        S.cyl(.065, .012, (0, 0, .006), BLACK, seg=20); S.cyl(.006, .02 + n * .0035, (0, 0, .01 + n * .00175), BLACK, seg=8)
        for q in range(n): S.cyl(.06, .0022, (0, 0, .014 + q * .0035), CD if q % 6 else CDP, seg=22, bev=0)
        if top: S.lathe([(.068, 0), (.068, .14), (.05, .15), (0, .15)], (0, 0, .012), mat('spcl', '#cfe8f4', 'flat', grime=0), 20) if False else None
spindle(-2.3, 1.75, 28); spindle(-2.38, 2.0, 14)
for k, (x, y, a) in enumerate(((-2.05, 1.95, .3), (-1.95, 2.1, 1.1), (-1.25, 4.15, .5))):   # loose CDs and a jewel case
    S.cyl(.06, .0022, (x, y, TOP + .002 + k * .0001), CD, seg=22, bev=0); S.cyl(.008, .0024, (x, y, TOP + .0022), BLACK, seg=8, bev=0)
with S.at(-2.15, 1.72, TOP, rz=.2): S.box((.14, .125, .01), (0, 0, .005), mat('jewel', '#d8e8f4', 'flat', grime=.1), bev=.002); S.box((.12, .11, .002), (0, 0, .011), BOOK[3], bev=0, seg=1)
with S.at(-1.95, 2.35, TOP, rz=.15):   # printouts and a spiral notebook
    S.box((.21, .29, .004), (0, 0, .002), PAPER, bev=0); S.box((.21, .29, .004), (.02, .03, .006), PAPER, bev=0, rot=(0, 0, .2))
    for q in range(9): S.box((.15, .004, .002), (.02, -.1 + q * .025, .009), INK, bev=0, seg=1, rot=(0, 0, .2))
with S.at(-1.35, 4.22, TOP, rz=-.2):
    S.box((.16, .22, .012), (0, 0, .006), RED, bev=.004)
    for q in range(10): S.cyl(.006, .02, (-.08, -.1 + q * .022, .012), CHROME, 'y', 6, bev=0)
# desk lamp (anglepoise) on the return, head over the laptop
with S.at(-1.2, 4.3, TOP):
    S.cyl(.07, .025, (0, 0, .012), TEAL, seg=18, bev=.008); S.pipe([(0, 0, .02), (.03, -.05, .38)], .01, TEAL, seg=6); S.pipe([(.03, -.05, .38), (-.05, -.25, .5)], .01, TEAL, seg=6)
    S.sph(.02, (.03, -.05, .38), DALU, seg=8)
    with S.at(-.05, -.25, .5, rx=.9): S.lathe([(0, .0), (.04, .0), (.08, -.12), (.075, -.12), (.035, -.005), (0, -.005)], (0, 0, 0), TEAL, 18)
# cables behind the desk down to the floor, a power strip
for q, c in enumerate((BLACK, BEIGED, PLAS, BLACK)): S.pipe([(-HX + .07, 2.9 - q * .12, TOP), (-HX + .06, 2.85 - q * .12, .45), (-HX + .12, 2.7 - q * .2, .03), (-2.1, 2.45 - q * .2, .02)], .007, c, seg=6, fil=.12)
S.box((.07, .4, .05), (-2.32, 2.55, .03), WHITE, bev=.01); [S.box((.012, .02, .006), (-2.32, 2.4 + q * .07, .057), BLACK, bev=0, seg=1) for q in range(5)]; S.box((.012, .02, .01), (-2.32, 2.73, .058), mat('redsw', '#ff3a2a', 'flat', grime=0), bev=0)
# office chair: five-star base, gas lift, cushion, MESH back, no armrests; sitter faces -x (toward the big CRT)
CHX, CHY = -1.28, 2.85
with S.at(CHX, CHY, 0, rz=-pi / 2 + .15):
    for k in range(5):
        a = k * math.tau / 5 + .3; S.pipe([(0, 0, .1), (.29 * math.cos(a), .29 * math.sin(a), .07)], .02, BLACK, seg=8, fil=0); S.sph(.03, (.31 * math.cos(a), .31 * math.sin(a), .032), RUB, seg=8)
    S.cyl(.05, .08, (0, 0, .1), BLACK, seg=12); S.cyl(.022, .26, (0, 0, .27), CHROME, seg=10); S.box((.24, .22, .05), (0, 0, .41), BLACK, bev=.015)
    S.box((.48, .46, .07), (0, -.02, .465), SEATC, bev=.03, seg=3)
    S.pipe([(-.17, .2, .44), (-.17, .27, .5), (-.2, .26, 1.08), (.2, .26, 1.08), (.17, .27, .5), (.17, .2, .44)], .018, BLACK, seg=8, fil=.08)    # back frame
    with S.at(0, .262, .78):
        S.grid(lambda u, v: ((u - .5) * .38, .012 * math.sin(u * pi), (v - .5) * .58), 8, 8, MESH)
        for q in range(9): S.box((.38, .006, .004), (0, .002, -.26 + q * .065), PLAS, bev=0, seg=1)
        for q in range(7): S.box((.004, .006, .56), (-.18 + q * .06, .002, 0), PLAS, bev=0, seg=1)
    S.box((.3, .06, .1), (0, .24, .58), BLACK, bev=.02)           # lumbar bar
    mark('chair', (0, 0, .5), (0, -1, 0), 'seat top y 0.50; sitter faces mostly -x (toward the big CRT); no armrests')
with S.at(-.95, 2.35, 0): S.lathe([(0, 0), (.13, 0), (.15, .32), (.14, .32), (.12, .02), (0, .02)], (0, 0, 0), GREY, 18)    # bin by the desk
for q in range(5): S.sph(.045, (-.95 + J(.06), 2.35 + J(.06), .32 + q * .012), PAPER, sc=(1, 1, .7), seg=8)
can(-1.0, 2.6, 0, 3, tilt=pi / 2, rz=.8)

# =============================================================== COMPUTERS (own atlas 'd' so a page can hide them all after the raid)
S.group('comp')
def crt(x, y, z, a, W, Hh, Dp, sw, sh, name, col=BEIGE, cold=BEIGED, scr=SCR, foot=True):
    """CRT, front (screen) toward local -y, foot on z"""
    with S.at(x, y, z, rz=a):
        z0 = .0
        if foot:
            S.cyl(W * .3, .02, (0, Dp * .4, .01), cold, seg=22, bev=.006); S.box((W * .36, Dp * .4, .06), (0, Dp * .4, .05), col, bev=.02, taper=.85); z0 = .07
        zc = z0 + Hh / 2
        S.box((W, .08, Hh), (0, .04, zc), col, bev=.022, seg=3)                                                  # front bezel, face at y 0
        S.box((W * .93, Hh * .9, Dp - .08), (0, .08 + (Dp - .08) / 2, zc - Hh * .02), col, bev=.02, rot=(-pi / 2, 0, 0), taper=.58)
        for q in range(6): S.box((W * .4, .012, .006), (0, Dp * .55 + q * .03, zc + Hh * .4 - q * .02), cold, bev=0, seg=1)  # vents on top
        S.box((sw + .05, .006, sh + .05), (0, -.002, zc + Hh * .04), CRTRIM, bev=.004, seg=1)
        S.box((sw, .004, sh), (0, -.0075, zc + Hh * .04), scr, bev=0, seg=1)
        S.box((W * .5, .004, .018), (W * .12, -.002, z0 + .03), cold, bev=.002, seg=1)                             # control strip
        for q in range(4): S.box((.012, .006, .008), (W * .02 + q * .025, -.004, z0 + .03), BEIGED, bev=.002, seg=1)
        S.cyl(.011, .008, (W * .4, -.003, z0 + .03), cold, 'y', 10, bev=.002); S.box((.008, .004, .006), (W * .4 - .025, -.004, z0 + .03), GRNL, bev=0, seg=1)
        mark(name, (0, -.0095, zc + Hh * .04), (0, -1, 0), f'{sw:.2f} w x {sh:.2f} h, flat plain quad')
        return zc + Hh / 2
# big CRT on the main leg, faces the sitter and a little toward the camera
MA = 1.222   # screen normal (0.94, -0.34)
ht = crt(-1.99, 2.86, TOP, MA, .5, .45, .47, .38, .29, 'crt_main')
with S.at(-1.99, 2.86, TOP, rz=MA):
    with S.at(0, .1, ht + .002):     # webcam: a ball on a little clip
        S.box((.06, .08, .012), (0, 0, .006), PLAS, bev=.004); S.cyl(.008, .05, (0, -.02, .035), PLAS, seg=8)
        S.sph(.035, (0, -.03, .085), WHITE, seg=14); S.cyl(.014, .01, (0, -.064, .085), BLACK, 'y', 12, bev=.002); S.sph(.006, (0, -.07, .085), mat('lens', '#3a6aa0', 'flat', grime=0), seg=6)
        S.sph(.003, (.022, -.06, .1), GRNL, seg=4)
        mark('webcam', (0, -.065, .085))
    for k, (x, z) in enumerate(((-.27, .32), (.26, .25), (-.25, .1))): S.box((.065, .003, .065), (x, -.002, TOP * 0 + z + .07), STK[k], bev=0, rot=(0, J(.2), 0))   # sticky notes on the bezel edge
# second smaller CRT in the corner, faces the chair / camera diagonally
crt(-2.12, 3.98, TOP, pi / 4 + .1, .38, .34, .38, .28, .21, 'crt_second', scr=SCR2)
# laptop open on the return
with S.at(-1.42, 4.0, TOP, rz=-.15):
    S.box((.33, .24, .022), (0, 0, .011), SILV, bev=.006); S.box((.29, .12, .003), (0, -.02, .023), PLAS, bev=0, seg=1)
    for i in range(12):
        for j in range(4): S.box((.019, .019, .003), (-.13 + i * .0235, -.065 + j * .025, .025), BLACK, bev=.001, seg=1)
    S.box((.1, .06, .002), (0, -.095, .023), DALU, bev=0, seg=1)
    with S.at(0, .12, .02, rx=-.32):
        S.box((.33, .015, .23), (0, 0, .115), SILV, bev=.006); S.box((.29, .004, .19), (0, -.009, .12), SCR2, bev=0, seg=1)
        mark('laptop_screen', (0, -.011, .12), (0, -1, 0), '0.29 w x 0.19 h, tilted back ~18 deg')
# keyboard and mouse in front of the big CRT (keyboard long axis along z in three.js)
with S.at(-1.84, 2.86, TOP, rz=pi / 2 - .12):
    S.box((.46, .16, .025), (0, 0, .0125), BEIGE, bev=.008); S.box((.42, .12, .004), (0, -.005, .026), BEIGED, bev=0, seg=1)
    for i in range(15):
        for j in range(5): S.box((.024, .019, .01), (-.19 + i * .027, -.05 + j * .023, .032 - j * .001), BEIGE if j else BEIGED, bev=.003, seg=1)
    S.box((.14, .019, .01), (-.02, -.073, .031), BEIGE, bev=.003, seg=1)
    S.pipe([(.0, .08, .02), (.0, .14, .01), (.1, .2, .0)], .004, BEIGED, seg=4, fil=.04)
    mark('keyboard', (0, 0, .03), note='keyboard centre (0.46 long, along the desk)')
with S.at(-1.86, 3.28, TOP):
    S.box((.2, .23, .004), (0, 0, .002), mat('mpad', '#2a62d8', 'flat', grime=.1), bev=.001, seg=1)
    with S.at(.02, 0, .004, rz=pi / 2 - .2): S.sph(.032, (0, 0, .0), BEIGE, sc=(1.0, 1.7, .55), seg=12); S.box((.003, .03, .004), (0, .025, .016), BEIGED, bev=0, seg=1)
    S.pipe([(.02, .05, .02), (-.1, .1, .02), (-.2, .05, .02)], .003, BEIGED, seg=4, fil=.05)
    mark('mouse', (.02, 0, .02))
for y in (2.4, 3.36):     # beige speakers either side of the CRT
    with S.at(-2.22, y, TOP, rz=MA):
        S.box((.1, .12, .19), (0, 0, .095), BEIGE, bev=.015); S.cyl(.035, .006, (0, -.061, .12), BEIGED, 'y', 16, bev=.002); S.cyl(.018, .006, (0, -.061, .05), BEIGED, 'y', 12, bev=.002)
def tower(x, y, a, col=BEIGE, cold=BEIGED, h=.44, d=.45, w=.19, name=None):
    with S.at(x, y, 0, rz=a):     # front toward local -y
        S.box((w, d, h), (0, d / 2, h / 2 + .015), col, bev=.012)
        for k in range(3): S.box((w - .03, .006, .042), (0, -.002, h - .04 - k * .048), cold, bev=.003, seg=1)
        S.box((w - .06, .004, .006), (0, -.006, h - .04), BLACK, bev=0, seg=1)                                 # CD tray slot
        S.box((w - .08, .006, .028), (0, -.002, h - .2), cold, bev=.003, seg=1); S.box((w - .11, .004, .004), (0, -.006, h - .2), BLACK, bev=0, seg=1)   # floppy
        S.cyl(.016, .01, (0, -.004, .13), cold, 'y', 14, bev=.003); S.box((.01, .004, .006), (-.04, -.004, .1), GRNL, bev=0, seg=1); S.box((.01, .004, .006), (.04, -.004, .1), AMBL, bev=0, seg=1)
        for q in range(5): S.box((w - .05, .004, .006), (0, -.002, .05 + q * .012), cold, bev=0, seg=1)
        for sx in (-1, 1):
            for sy in (0, 1): S.box((.03, .03, .015), (sx * (w / 2 - .03), .03 + sy * (d - .06), .0075), RUB, bev=.004)
        if name: mark(name, (0, d / 2, h / 2 + .015), note=f'{w:.2f} w x {h:.2f} h x {d:.2f} deep, front faces the room')
tower(-1.84, 2.15, pi / 2, name='tower_main')
tower(-1.86, 3.5, pi / 2, col=mat('twr2', '#3a3d46', wear='#8a8e98', wearamt=.35, var=.05), cold=SILV, h=.42, name='tower_second')
with S.at(-1.6, 1.75, 0, rz=.4):     # an external drive / old box on the floor beside the desk
    S.box((.16, .24, .06), (0, 0, .03), BEIGE, bev=.01); S.box((.12, .004, .01), (0, -.121, .04), BLACK, bev=0, seg=1)
for q, c in enumerate((BLACK, BEIGED)): S.pipe([(-1.98, 2.15 + q * .03, .3), (-2.2, 2.2 + q * .04, .12), (-2.3, 2.45, .03)], .006, c, seg=6, fil=.1)

# =============================================================== LIVING: futon, coffee table, CRT TV + console, beanbag, guitar, bookshelf
S.group('living')
FX0, FX1, FY0, FY1 = 1.62, HX - .02, .3, 1.85     # futon against the right wall, faces -x
fcx, fcy = (FX0 + FX1) / 2, (FY0 + FY1) / 2
for y in (FY0 + .03, FY1 - .03):     # wooden arm frames
    S.box((FX1 - FX0, .06, .5), (fcx, y, .25), OAK, bev=.012)
    S.box((FX1 - FX0 + .04, .08, .05), (fcx, y, .52), OAK, bev=.015)
S.box((FX1 - FX0 - .05, FY1 - FY0 - .1, .05), (fcx, fcy, .2), OAKD, bev=.008)
for q in range(6): S.box((.05, FY1 - FY0 - .1, .03), (FX0 + .08 + q * .13, fcy, .24), OAK, bev=.006)
S.box((FX1 - FX0 - .1, FY1 - FY0 - .14, .16), (fcx - .02, fcy, .33), FUT, bev=.05, seg=3)          # mattress seat
S.box((.18, FY1 - FY0 - .14, .55), (FX1 - .13, fcy, .62), FUT, bev=.06, seg=3, rot=(0, .18, 0))    # mattress folded up as the back
for q in range(4): S.box((.012, .01, .012), (fcx - .3 + q * .2, fcy - .4, .415), FUTD, bev=0, seg=1) if False else None
for q, y in enumerate((FY0 + .4, FY0 + 1.15)): S.cyl(.02, .008, (fcx - .05, y, .412), FUTD, seg=8, bev=0)      # tufts
with S.at(FX1 - .28, FY1 - .28, .6, ry=.3, rz=.2): S.box((.12, .36, .34), (0, 0, 0), CUSH, bev=.06, seg=3)
def blanket(u, v):    # crumpled blanket half on the seat, spilling over the front edge
    x = FX0 - .06 + u * (FX1 - FX0 - .2); y = FY0 + .1 + v * .8
    z = .43 + .05 * (1 + math.sin(u * 6.2 + v * 9) * math.sin(v * 5.1 + 1)) + .03 * math.sin(u * 13 + v * 3)
    if u < .2: f = (.2 - u) / .2; z -= f * .3; x -= f * .03
    if v > .8: z += .06 * math.sin((v - .8) / .2 * pi)
    return (x, y, max(z, .06))
S.grid(blanket, 16, 14, BLANK)
S.grid(lambda u, v: (lambda p: (p[0], p[1], p[2] + .008))(blanket(.4 + u * .04, v)), 1, 14, BLANK2)
with S.at(fcx - .1, FY1 - .45, .43, rz=.6):     # games controller on the seat (generic)
    S.box((.12, .06, .025), (0, 0, .015), PLAS, bev=.012); [S.sph(.02, (sx * .055, -.02, .012), PLAS, sc=(1, 1.4, .7), seg=8) for sx in (-1, 1)]
    for q, c in enumerate((RED, GRN, BLU, YEL)): S.cyl(.006, .006, (.03 + (q % 2) * .012, .005 + (q // 2) * .012 - .006, .03), c, seg=8, bev=0)
    S.cyl(.008, .008, (-.03, .0, .03), BLACK, seg=8, bev=0)
    S.pipe([(0, .03, .02), (-.1, .2, .0), (-.6, .3, -.15), (-1.2, .1, -.42)], .004, BLACK, seg=4, fil=.15) if False else None
    mark('controller', (0, 0, .03))
mark('futon_seat1', (FX0 + .18, FY0 + .45, .42), (-1, 0, 0), 'seat height 0.42')
mark('futon_seat2', (FX0 + .18, FY0 + 1.15, .42), (-1, 0, 0), 'seat height 0.42 (the blanket and controller are here)')
# coffee table: pizza box, takeaway cups, cans, remote, a magazine
CTX, CTY = 1.15, 1.08
with S.at(CTX, CTY, 0):
    S.box((.55, 1.0, .04), (0, 0, .38), OAK, bev=.012); S.box((.5, .95, .02), (0, 0, .12), OAKD, bev=.006)
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.04, .04, .38), (sx * .23, sy * .45, .19), OAKD, bev=.008)
    with S.at(-.02, -.18, .4, rz=.25):   # open pizza box, two slices left
        S.box((.4, .4, .025), (0, 0, .0125), CARD, bev=.005); S.box((.4, .02, .4), (0, .22, .2), CARD, bev=.005, rot=(-.4, 0, 0))
        S.text('HOT  PIZZA', .045, (0, .245, .26), PEP, rot=(pi / 2 - .4, 0, 0), font='impact')
        for q in range(2):
            with S.at(0, 0, .025, rz=q * .8 + .3): S.prism([(0, 0), (.17, -.045), (.17, .045)], -.0, .012, PIZZA, front=PIZZA) if False else S.box((.15, .09, .012), (.08, 0, .006), PIZZA, bev=.004, taper=None)
        for q in range(5): S.cyl(.014, .004, (.05 + .02 * q, J(.04), .043), PEP, seg=8, bev=0)
        S.box((.4, .02, .015), (0, -.19, .03), CRUST, bev=.006) if False else None
    for k, (x, y) in enumerate(((.15, .2), (-.12, .3))):    # takeaway cups with lids and straws
        with S.at(x, y, .4):
            S.lathe([(0, 0), (.04, 0), (.05, .16), (0, .16)], (0, 0, 0), (CUPW, CUPR)[k], 14); S.cyl(.052, .012, (0, 0, .165), CUPW, seg=14, bev=.004)
            S.cyl(.005, .14, (.01, 0, .22), (RED, BLU)[k], seg=6, rot=(0, .2, 0))
            S.box((.004, .1, .05), (.045, 0, .08), (ORNG, TEAL)[k], bev=0, seg=1) if False else None
    can(.17, -.4, .4, 2); can(-.15, .42, .4, 4, tilt=pi / 2, rz=.4)
    with S.at(.12, .05, .4, rz=-.4): S.box((.05, .18, .02), (0, 0, .01), BLACK, bev=.007); [S.box((.01, .01, .004), (-.012 + (q % 2) * .024, -.04 + (q // 2) * .02, .02), GREY, bev=.002, seg=1) for q in range(6)]
    with S.at(-.1, .05, .4, rz=.15): S.box((.21, .28, .006), (0, 0, .003), mat('mag', '#f25a9a', 'flat', grime=.1), bev=.001); S.box((.17, .1, .002), (0, .05, .007), mat('mag2', '#f6d24a', 'flat', grime=0), bev=0, seg=1)
    mark('coffee_table', (0, 0, .4), note='0.55 x 1.0 top, y 0.4')
# TV cabinet on the left wall at the front, CRT TV facing the futon, games console, game cases
with S.at(-HX + .225, .68, 0):
    S.box((.45, .9, .5), (0, 0, .25), OAKD, bev=.012); S.box((.42, .86, .2), (.02, 0, .12), mat('cabin', '#3a2a1e', var=.05), bev=0)
    S.box((.43, .03, .5), (.02, 0, .25), OAKD, bev=.006)
    with S.at(.09, -.22, .04):    # games console on the shelf (generic box, disc tray line, two ports)
        S.box((.26, .3, .07), (0, 0, .035), PLAS, bev=.012); S.box((.004, .26, .004), (.13, 0, .05), BLACK, bev=0, seg=1)
        S.box((.004, .03, .012), (.131, -.1, .02), GRNL, bev=0, seg=1); [S.box((.004, .03, .015), (.131, .05 + q * .05, .02), BLACK, bev=0, seg=1) for q in range(2)]
    for q in range(6): S.box((.18, .015, .2), (.05, .1 + q * .018, .14), BOOK[q % 9], bev=.003)       # game cases
crt(-HX + .23, .62, .5, pi / 2, .6, .48, .44, .46, .34, 'tv_screen', col=mat('tvg', '#4a4e5a', wear='#9a9ea8', wearamt=.3, var=.05), cold=PLAS, scr=TVS, foot=False)
S.pipe([(-2.15, .45, .55), (-1.95, .5, .03), (-.8, .5, .02), (.4, .9, .02), (1.62, 1.25, .2), (1.82, 1.4, .43)], .004, BLACK, seg=4, fil=.2) if False else None
with S.at(-2.2, .2, .52): S.box((.04, .08, .2), (0, 0, .1), PLAS, bev=.01, rot=(0, .15, 0))       # a little rabbit-ear aerial base
S.pipe([(-2.2, .2, .7), (-2.25, .1, 1.0)], .004, CHROME, seg=4, fil=0); S.pipe([(-2.2, .2, .7), (-2.1, .34, .98)], .004, CHROME, seg=4, fil=0)
# guitar on a stand between the TV and the desk
with S.at(-2.15, 1.3, 0, rz=pi / 2):
    for sx in (-1, 1): S.pipe([(0, 0, .02), (sx * .16, -.12, .01)], .01, BLACK, seg=6, fil=0); S.pipe([(0, 0, .02), (sx * .16, .14, .01)], .01, BLACK, seg=6, fil=0)
    S.pipe([(0, .05, .02), (0, .1, .62)], .01, BLACK, seg=6, fil=0)
    with S.at(0, -.0, .08, rx=-.2):
        S.sph(.2, (0, 0, .22), GTR, sc=(1, .4, 1.05), seg=18); S.sph(.16, (0, 0, .47), GTR, sc=(1, .4, .9), seg=18)
        S.cyl(.05, .01, (0, -.08, .38), BLACK, 'y', 16, bev=0); S.box((.09, .02, .025), (0, -.08, .17), BLACK, bev=.005)
        S.box((.18, .01, .24), (.05, -.081, .3), mat('pick', '#2a2a30', 'flat', grime=0), bev=.004, rot=(0, .3, 0)) if False else None
        S.box((.05, .03, .55), (0, -.02, .85), OAKD, bev=.008); S.box((.08, .035, .16), (0, -.02, 1.19), OAKD, bev=.012)
        for q in range(6): S.cyl(.0012, .8, (-.017 + q * .007, -.088, .6), CHROME, seg=4, bev=0)
        for q in range(3): [S.cyl(.008, .03, (sx * .05, -.02, 1.14 + q * .04), CHROME, 'x', 6, bev=0) for sx in (-1, 1)]
    mark('guitar', (0, 0, .5))
# beanbag in front of the TV
with S.at(-1.15, .78, 0):
    S.sph(.4, (0, 0, .22), BEAN, sc=(1, 1, .6), seg=18); S.sph(.3, (.05, .12, .38), BEAN2, sc=(1, .9, .55), seg=16)
    S.sph(.36, (-.04, -.06, .3), BEAN, sc=(1, 1, .45), seg=16)
    mark('beanbag', (0, 0, .35), note='seat height ~0.35')
# bookshelf against the back wall between the window and the door: programming books (plain invented spines), binders, a plant
BSX = -.15
with S.at(BSX, D - .16, 0):
    W_, Hs = .86, 1.82
    for sx in (-1, 1): S.box((.025, .3, Hs), (sx * (W_ / 2 - .0125), 0, Hs / 2), OAK, bev=.005)
    S.box((W_, .01, Hs), (0, .145, Hs / 2), OAKD, bev=0)
    for q in range(6): S.box((W_ - .05, .3, .022), (0, 0, .03 + q * .355), OAK, bev=.004)
    titles = ['HTML', 'C', 'PERL', 'CSS', 'SQL', 'UNIX', 'PHP', 'WEB', 'CODE', 'NET', 'DATA', 'JS']
    tk = 0
    for row in range(4):
        x = -W_ / 2 + .04; z0 = .045 + row * .355 + (.355 if row else 0) * 0
        z0 = .041 + row * .355
        while x < W_ / 2 - .1:
            t = .03 + .02 * r.random(); h = .22 + .07 * r.random(); c = BOOK[r.randrange(9)]
            if row == 3 and x > .05: break
            lean = .2 if r.random() < .08 else 0
            S.box((t, .2, h), (x + t / 2, -.04, z0 + h / 2), c, bev=.004, rot=(0, lean, 0))
            if t > .042 and h > .25 and tk < len(titles): S.text(titles[tk], .022, (x + t / 2, -.141, z0 + h * .55), (WHITE, INK)[c in (BOOK[2], BOOK[7])], rot=(pi / 2, -pi / 2, 0), font='din'); tk += 1
            else: S.box((t * .7, .003, .015), (x + t / 2, -.141, z0 + h * .8), (WHITE, YEL)[r.random() < .5], bev=0, seg=1)
            x += t + .003
    with S.at(.25, -.04, .041 + 3 * .355):      # a stack of CDs and a little plant on the top row
        for q in range(8): S.box((.14, .125, .01), (0, 0, .005 + q * .011), (mat('jewel', '#d8e8f4', 'flat', grime=.1), BOOK[q % 9])[q % 2], bev=.002)
    with S.at(-.2, -.02, .041 + 4 * .355):
        S.lathe([(0, 0), (.07, 0), (.09, .14), (0, .14)], (0, 0, 0), POTT, 14)
        for q in range(9): S.box((.03, .015, .28), (J(.04), J(.04), .26), LEAF, bev=.008, rot=(J(.6), J(.6), q))
        S.box((.24, .2, .16), (.3, 0, .08), CARD, bev=.008); S.text('CABLES', .03, (.3, -.102, .1), INK, font='din')
    for q in range(3): S.box((.06, .24, .28), (-.38 + q * .065, -.02, .041 + 4 * .355 + .14), (RED, BLU, YEL)[q], bev=.008)          # binders
    mark('bookshelf', (0, -.15, Hs), note=f'{W_} w, top y {Hs}')

# =============================================================== KITCHENETTE: right wall at the back (counter, sink, microwave, wall cabinets, fridge)
S.group('kitchen')
KX0, KX1, KY0, KY1 = HX - .62, HX, 2.15, 3.72
kcx, kcy = (KX0 + KX1) / 2, (KY0 + KY1) / 2
S.box((KX1 - KX0 - .04, KY1 - KY0, .84), (kcx + .02, kcy, .42 + .05), CAB, bev=.01)
S.box((KX1 - KX0 - .08, KY1 - KY0 - .04, .08), (kcx + .04, kcy, .04), BLACK, bev=.004)                    # toe kick
for q in range(3):
    y0 = KY0 + .02 + q * (KY1 - KY0 - .04) / 3; w = (KY1 - KY0 - .04) / 3 - .02
    S.box((.02, w, .62), (KX0 + .01, y0 + w / 2 + .01, .45), CAB, bev=.006); S.box((.02, w, .14), (KX0 + .01, y0 + w / 2 + .01, .82), CAB, bev=.006)
    S.box((.03, .1, .02), (KX0 - .005, y0 + w / 2 + .01, .82), CHROME, bev=.006); S.box((.03, .02, .1), (KX0 - .005, y0 + w - .05, .62), CHROME, bev=.006)
S.box((KX1 - KX0 + .03, KY1 - KY0 + .02, .04), (kcx - .015, kcy, .91), TOPK, bev=.01)
S.box((.012, KY1 - KY0, .45), (HX - .006, kcy, 1.15), mat('splash', '#f4f8fa', wear='#ffffff', wearamt=.2, var=.03), bev=0)    # tiled splashback
for k in range(6): S.box((.004, KY1 - KY0, .006), (HX - .014, kcy, .99 + k * .075), OFFW, bev=0, seg=1)
for k in range(15): S.box((.004, .006, .45), (HX - .014, KY0 + k * .11, 1.15), OFFW, bev=0, seg=1)
with S.at(kcx - .02, 2.65, .93):    # sink with stacked dirty dishes, tap
    S.box((.45, .5, .012), (0, 0, -.004), STEEL, bev=.004); S.box((.38, .42, .16), (0, 0, -.09), mat('sinkin', '#8a929e', var=.05), bev=.01)
    S.pipe([(.2, 0, -.01), (.2, 0, .22), (.05, 0, .26)], .014, CHROME, seg=10, fil=.08); S.box((.04, .06, .03), (.2, .1, .01), CHROME, bev=.008)
    for q in range(5): S.cyl(.11 - q * .004, .012, (-.02 + J(.01), -.06, -.12 + q * .016), (WHITE, BOOK[3], WHITE, BOOK[4], WHITE)[q], seg=20, bev=.004)
    for k, (x, y) in enumerate(((.07, .14), (-.1, .12))): S.lathe([(0, 0), (.04, 0), (.045, .09), (.04, .09), (.036, .01), (0, .01)], (x, y, -.03), (ORNG, TEAL)[k], 14, sc=(1, 1, 1))
    S.box((.05, .3, .012), (-.05, .1, .02), CHROME, bev=.004, rot=(.4, 0, .3)); S.cyl(.03, .14, (-.1, -.2, .07), mat('soapb', '#2ec05a', 'flat', grime=0), seg=10)
with S.at(kcx - .02, 3.35, .93, rz=-pi / 2):    # microwave (white, dark window, dial)
    S.box((.48, .36, .28), (0, 0, .14), WHITE, bev=.015); S.box((.3, .006, .2), (-.06, -.181, .14), mat('mwin', '#2a2e36', 'flat', grime=0), bev=0, seg=1)
    S.box((.1, .006, .22), (.17, -.181, .14), OFFW, bev=0, seg=1); S.cyl(.02, .015, (.17, -.188, .2), OFFW, 'y', 12, bev=.004); S.box((.05, .004, .015), (.17, -.185, .12), mat('mled', '#4aff8a', 'flat', grime=0), bev=0)
    for q in range(6): S.box((.012, .006, .012), (.15 + (q % 2) * .03, -.185, .06 + (q // 2) * .02), OFFW, bev=0, seg=1)
with S.at(kcx - .05, 2.3, .93):    # dish rack and a cereal box
    S.box((.3, .2, .02), (0, 0, .01), WHITE, bev=.005)
    for q in range(5): S.cyl(.1, .008, (0, -.07 + q * .035, .11), (WHITE, BOOK[2])[q % 2], 'y', 18, bev=.003)
S.box((.08, .2, .3), (HX - .1, 3.0, 1.08), mat('cereal', '#f4c23a', var=.05), bev=.008); S.box((.004, .14, .12), (HX - .141, 3.0, 1.12), RED, bev=0)
S.box((.06, .2, .26), (HX - .1, 3.15, 1.06), mat('cereal2', '#2a62d8', var=.05), bev=.008)
for k in range(3): S.lathe([(0, 0), (.03, 0), (.03, .16), (.012, .2), (.012, .23), (0, .23)], (kcx - .1 + k * .04, 3.62 - k * .03, .93), (mat('oil', '#e8c040', 'flat', grime=0), RED, GRN)[k], 10)
# wall cabinets above
S.box((.34, KY1 - KY0, .62), (HX - .17, kcy, 1.85), CABU, bev=.012)
for q in range(3):
    w = (KY1 - KY0) / 3 - .02; y0 = KY0 + .01 + q * (KY1 - KY0) / 3
    S.box((.02, w, .58), (HX - .345, y0 + w / 2, 1.85), CABU, bev=.006); S.box((.03, .02, .1), (HX - .36, y0 + (w - .04 if q % 2 else .04), 1.62), CHROME, bev=.006)
S.box((.36, KY1 - KY0 + .02, .02), (HX - .18, kcy, 1.535), OFFW, bev=.004)
# fridge in the back corner, magnets, a takeout menu and a photo-strip
FRX, FRY = HX - .33, D - .33
with S.at(FRX, FRY, 0):
    S.box((.64, .64, 1.66), (0, 0, .85), FRIDGE, bev=.03, seg=3)
    S.box((.025, .6, .002), (-.32, 0, 1.18), OFFW, bev=0)
    for z, h_ in ((.55, 1.0), (1.4, .48)): S.box((.02, .6, h_ - .02), (-.325, 0, z), FRIDGE, bev=.012)
    for z in (.95, 1.25): S.box((.04, .03, .25), (-.35, -.25, z + (-.1 if z < 1 else .05)), OFFW, bev=.01)
    for q, (y, z, c) in enumerate(((.05, 1.5, RED), (.18, 1.42, YEL), (-.1, 1.3, BLU), (.1, .9, GRN), (-.05, .75, PINK), (.2, 1.05, ORNG), (-.15, 1.0, TEAL), (.0, 1.58, PURP))):
        S.box((.012, .035, .035), (-.342, y, z), c, bev=.004)
    S.box((.003, .2, .28), (-.338, .02, .85), PAPER, bev=0, rot=(.05, 0, 0)); S.text('MENU', .035, (-.341, .02, .95), RED, rot=(pi / 2, 0, -pi / 2), font='impact')
    for q in range(5): S.box((.003, .14, .008), (-.341, .02, .9 - q * .03), INK, bev=0, seg=1)
    S.box((.003, .05, .18), (-.338, -.2, 1.3), mat('phstrip', '#3a3a48', 'flat', grime=0), bev=0); [S.box((.003, .04, .035), (-.341, -.2, 1.37 - q * .045), mat('phs%d' % q, ('#f8c090', '#f0a070', '#f8c090')[q], 'flat', grime=0), bev=0) for q in range(3)]
    for q in range(3): S.box((.25, .18, .3 - q * .05), (-.05 + q * .05, -.1 + q * .17, 1.83 + (.3 - q * .05) / 2), (mat('cereal', '#f4c23a', var=.05), RED, mat('cereal2', '#2a62d8', var=.05))[q], bev=.008)
    mark('fridge', (-.33, 0, .85), (-1, 0, 0), 'front door faces -x; top y 1.68')

# =============================================================== PROPS: floor clutter (clothes, shoes, cans, backpack, a pizza box)
S.group('props')
def heap(x, y, s, m, seed, z0=.015):
    rr = random.Random(seed); ph = [rr.uniform(0, 6) for _ in range(4)]
    S.grid(lambda u, v: (x + (u - .5) * s * (1 + .2 * math.sin(v * 5 + ph[0])), y + (v - .5) * s * .8 * (1 + .2 * math.sin(u * 4 + ph[1])),
                         z0 + max(0, .06 * math.sin(u * pi) * math.sin(v * pi) + .025 * math.sin(u * 9 + ph[2]) * math.sin(v * 7 + ph[3]))), 10, 8, m)
heap(1.35, 2.1, .45, HOOD, 1, .02); heap(-.55, .35, .4, JEAN, 2, .015); heap(2.1, 2.0, .2, SOCK, 3, .02)
for k, (x, y, a) in enumerate(((1.0, 3.95, .3), (1.25, 4.05, -.4))):     # trainers by the door
    with S.at(x, y, 0, rz=a): S.box((.11, .29, .08), (0, 0, .055), WHITE, bev=.035, seg=3); S.box((.115, .295, .03), (0, 0, .025), BLU, bev=.01); S.box((.09, .12, .05), (0, -.06, .1), WHITE, bev=.02)
with S.at(-.3, 3.95, 0, rz=.2):    # backpack slumped against the bookshelf
    S.box((.32, .2, .42), (0, 0, .21), mat('clpack', '#e8502a', 'cloth', var=.1), bev=.07, seg=3, rot=(-.2, 0, 0)); S.box((.26, .06, .18), (0, -.12, .12), mat('clpack2', '#2a3a6a', 'cloth', var=.1), bev=.03)
for k, (x, y, t) in enumerate(((-1.55, 1.25, 0), (-1.7, 1.15, pi / 2), (.55, 1.3, pi / 2), (2.1, 2.25, 0))): can(x, y, .015, k + 2, tilt=t, rz=J(pi))
with S.at(-.7, 1.4, .015, rz=.5):    # an empty pizza box on the floor (generic)
    S.box((.4, .4, .045), (0, 0, .023), CARD, bev=.006); S.box((.3, .3, .002), (0, 0, .047), mat('pzpr', '#e63a32', 'flat', grime=.05), bev=0, seg=1); S.text('HOT', .07, (0, 0, .049), TRIM, rot=(0, 0, 0), font='impact')
with S.at(-.55, 4.15, 0):   # a stack of computer magazines on the floor by the shelf
    for q in range(6): S.box((.22, .29, .008), (J(.01), J(.01), .004 + q * .009), (mat('mag', '#f25a9a', 'flat', grime=.1), PAPER, BOOK[1], BOOK[2], BOOK[3], BOOK[4])[q], bev=.001, rot=(0, 0, J(.1)))

# =============================================================== LIGHT: warm sun through the blinds and the open door, sunny sky, front keys, screen glow
world('#e4eefc', .05)
sl = bpy.data.lights.new('sun', 'SUN'); sl.energy = 7.0; sl.angle = .02; sl.color = lin('#ffe2b0')[:3]
so = bpy.data.objects.new('sun', sl); so.rotation_euler = Vector((.3, -.75, -.6)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(so)
area((-1.5, -4.8, 5.0), (0, 2.0, 1.1), 2.4, 105, '#fff2e0'); area((4.4, -3.2, 2.6), (0, 2.0, 1.2), 2.5, 36, '#eef2ff'); area((-4.4, -2.6, 2.2), (0, 2.0, 1.2), 2.0, 25, '#fff0e4')
area((.2, 2.5, H - .5), (.2, 2.5, 0), .5, 8, '#fff2dc')                             # fan light (on, faint)
area((-1.75, 2.75, 1.05), (-.8, 2.75, 1.05), .3, 9, '#bcd8ff')                       # CRT glow onto the sitter
area((-2.0, .62, .75), (1.5, 1.0, .5), .4, 8, '#8ab0ff')                             # TV glow toward the futon
area(((WX0 + WX1) / 2, D + 1.2, 1.9), ((WX0 + WX1) / 2, D - 1.5, .9), 1.3, 22, '#d8ecff')   # sky light in through the window
area(((DX0 + DX1) / 2, D + 1.2, 1.8), ((DX0 + DX1) / 2, D - 1.2, .8), .9, 14, '#fff0d8')    # bright walkway in through the door
area((0, D + 20, 12), (0, D + 34, 11), 30, 18000, '#ffffff')                        # light on the sky backdrop (the sun is behind it)
area((0, BYB - 9, 4), (0, BYB, 3), 16, 5200, '#fff4e4')                             # bounce light on the block opposite
area((0, D + 5, 6), (0, D + 9, 0), 14, 1800, '#fff4e0')                              # street fill
VIEWS = {'wide': ((0, -9.4, 2.2), (0, 2.2, 1.2), 6.4), 'high': ((0, -8.0, 5.4), (0, 2.4, .8), 6.8),
         'desk': ((-.55, 1.75, 1.3), (-2.0, 3.0, 1.0), 1.9), 'crt': ((-1.15, 2.4, 1.15), (-1.99, 2.86, 1.05), .9),
         'door': ((-.6, .8, 1.5), (1.05, D, 1.1), 2.6), 'window': ((-1.0, 2.2, 1.45), (-1.45, D, 1.4), 2.0), 'futon': ((-.6, .2, 1.3), (1.9, 1.3, .6), 2.6),
         'floor': ((.3, .2, 2.2), (-.8, 3.0, 0), 3.0), 'kitchen': ((-.4, 1.2, 1.5), (2.2, 3.4, 1.1), 2.6), 'out': ((1.05, D + 2.5, 1.5), (1.05, D, 1.1), 2.4)}
ATLAS = {'a': ['shell', 'door', 'kitchen'], 'b': ['wall', 'living'], 'c': ['desk', 'props'], 'd': ['comp'], 'e': ['far']}
EYES = [(x, y, z) for x in (-2.5, -1.25, 0, 1.25, 2.5) for y in (-6.5, -2.5) for z in (.6, 1.5, 2.4, 5.0)] + \
       [(x, y, z) for x in (-1.0, -.3, .4, 1.1, 1.6) for y in (.3, 1.2, 2.1, 3.0, 3.8) for z in (.9, 1.3, 1.7)] + \
       [(-1.6, 2.2, 1.2), (-1.6, 3.5, 1.2), (-1.3, 2.0, .8), (-1.1, 3.4, 1.0), (-1.75, 1.2, 1.4), (1.3, .6, 1.0), (-1.9, .3, 1.2), (1.9, 2.0, 1.4),
        (-1, -1, 6.0), (1, -1, 6.0), (0, -1.6, -.12), (-1.5, -1.3, -.15), (1.5, -1.3, -.15), (1.05, D + .8, 1.5), (1.05, D + 2.5, 1.6), (-.2, D + 3, 1.7), (2.2, D + 2.2, 1.4)]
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
# ---- faster bake for the shared 4-core container (albedo 6 samples, far atlas at half size), glow groups exported plain
SMALL = ()
def glow_parts(O, atlas, sc):
    out = []
    for g in [k for k in list(O) if k.startswith('glow') and not any(k in v for v in atlas.values())]:
        me = O[g].data
        for i, m in enumerate(me.materials):
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != i], context='FACES')
            if bm.faces: m2 = bpy.data.meshes.new('g'); bm.to_mesh(m2); q = bpy.data.objects.new(f'glow_{m.name}_{g}', m2); sc.collection.objects.link(q); out.append(q)
            bm.free()
    return out
def bake_fast(O, out, atlas, eyes, size, lsize, spp):
    denoise = bset.denoise
    os.makedirs(out, exist_ok=True); t0 = time.time(); T = lambda m: print('T', m, round(time.time() - t0, 1), 's', flush=True)
    bset.cull(list(O.values()), eyes); T('cull'); sc = bset.cycles(16)
    vl = bpy.context.view_layer; sc.render.bake.margin = 6; sc.render.bake.margin_type = 'EXTEND'; sc.cycles.sample_clamp_indirect = 4
    for key, names in atlas.items():
        obs = [O[n] for n in names]
        with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
        o = obs[0]; me = o.data; vl.objects.active = o
        for q in vl.objects: q.select_set(q == o)
        me.uv_layers['UVMap'].active_render = True; lm = me.uv_layers.new(name='LM'); me.uv_layers.active = lm
        k2 = 2 if key in SMALL else 1
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, area_weight=.3, scale_to_bounds=False)
        bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=1.6 / (size // k2), shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT'); T('uv ' + key)
        for kind, sz, smp in (('albedo', size // k2, 6), ('light', lsize // k2, spp)):
            img = bpy.data.images.new(key + kind, sz, sz, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
            for m in {m for m in me.materials if m}:
                nd = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); nd.name = 'BAKE'; nd.image = img; nd.select = True; m.node_tree.nodes.active = nd
            sc.cycles.samples = smp; b = sc.render.bake; b.use_pass_color = kind == 'albedo'; b.use_pass_direct = b.use_pass_indirect = kind == 'light'
            bpy.ops.object.bake(type='DIFFUSE', uv_layer='LM', use_clear=True); px = np.empty(sz * sz * 4, np.float32); img.pixels.foreach_get(px); bpy.data.images.remove(img); px = px.reshape(sz, sz, 4)[..., :3]
            if kind == 'light': px = denoise(px)
            np.save(f'{out}/{key}_{kind}.npy', px[::-1].astype(np.float16)); T(kind + ' ' + key)
        o.name = 'atlas_' + key; O[key] = o
    exp = []
    for key in atlas:
        o = O[key]; me = o.data; idx = [i for i, m in enumerate(me.materials) if m and m.name.startswith(('bulb', 'redl'))]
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
bset.main(S, VIEWS, 'apt2005', ATLAS, EYES)
