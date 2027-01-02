"""A cheap UK budget hotel room at night, motel style (the door and the window both open onto the car park), cut open at the front:
a double bed with a teal upholstered headboard on a purple feature wall, white duvet thrown back with a purple runner, two bedside
tables with lamps; a long low desk on the left wall with the HERO flat TV (plain blue screen for live content, a streaming stick
plugged into its near side, a remote), a kettle tray with mugs and sachets, a hairdryer, a laminated room-info card and a mirror;
a desk chair; a coral armchair by the window; curtains half open onto a night car park (parked hatchbacks, lamp posts, a low
two-storey wing opposite with lit windows, and a police car parked nose-in outside with a blue light bar); the room door in the
back wall standing open with a door chain and a Do Not Disturb hanger; the bathroom door ajar on the right wall with the lit
bathroom behind; a luggage bench with an open backpack under a hanging rail; snacks, energy-drink cans and takeaway boxes; a
framed abstract print; smoke detector; patterned carpet. No real brands or logos: invented, generic signage only.

  /tmp/bpyv/bin/python hotelroom.py -- preview /tmp/hr.png wide,bed,tv,window,door 45 12
  /tmp/bpyv/bin/python hotelroom.py -- bake /tmp/bk_hotel 2048 1024 22 ; python3 pack.py /tmp/bk_hotel sets/hotelroom

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; room x -2.6..2.6, floor y 0, back wall face z -4.4,
ceiling underside y 2.5 from z -0.8 back). Facings are unit vectors in three.js x/z. (A preview prints the MARK lines.)
  bed              x 0.55..2.55 (headboard on the right wall at x 2.55), z -1.4..-2.8, mattress/duvet top y ~0.62
      bed_edge     sit on the foot-end corner/edge at (0.42, 0, -2.1) facing -x (toward the TV), seat height 0.6
      bed_side     sit on the near side at (1.5, 0, -1.28) facing +z (camera), seat height 0.6
      bed_lie      lie along x, head on the pillows at (2.2, 0.7, -2.1), feet toward -x (body centre (1.45, 0.64, -2.1))
  TV (HERO)        on the desk, screen centre (-2.336, 1.070, -2.110), 0.78 w x 0.44 h, faces (0.940, 0, 0.342) (bed and camera)
      stick        streaming stick plugged into the TV's near (+z) side edge, centre (-2.519, 0.920, -1.686), sticks out toward +z (and a little -x)
      remote       on the desk (-2.18, 0.735, -1.62)
  desk             along the left wall, top y 0.72, x -2.6..-2.08, z -0.8..-3.2 (kettle tray at z -2.95, hairdryer z -1.05,
                   room-info card z -1.4, mirror on the wall above z -0.95..-1.65)
  desk_chair       (-1.72, 0, -1.3), seat top y 0.47, sitter faces mostly -x (toward the desk), turned a little to camera
  armchair         (-2.05, 0, -3.85), seat top y 0.44, sitter faces (0.707, 0, 0.707) (front-right)
  window           back wall, opening centre (-0.75, 1.45, -4.4), 1.5 w x 1.2 h, faces +z; police car beyond, nose-in
                   at about (-1.3, 0, -7.6), light bar top y ~1.35 (outside ground y -0.15)
  door (room)      back wall opening x 1.4..2.3, y 0..2.05, plane z -4.4, door OPEN about 80 deg into the room (hinge x 1.4,
                   leaf ends near (1.57, -3.46); its room side faces the camera-left: DND hanger, chain track, fire notice); inside_door stand spot (1.95, 0, -3.75) facing -x / +z; outside step (1.85, -0.02, -4.9)
  bathroom door    right wall opening z -0.2..-1.0, y 0..2.03, open ~40 deg into the bathroom, hinged at the front jamb
                   (lit bathroom x 2.84..4.5, z -0.15..-2.4: vanity + mirror on its far wall, towels, shower curtain)
  floor            clear: x -1.35..0.4, z -0.25..-3.3 (main);  passage behind the bed x 0.4..1.9, z -2.95..-3.8;
                   stand at (-0.45, 0, -1.9) facing +z; officers fan out at (0.9, 0, -3.4), (0.0, 0, -2.9), (-0.6, 0, -2.4)
  luggage bench    against the back wall x 0.2..1.0, z -4.0..-4.35, top y 0.45 (open backpack); hanging rail above y 1.8
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bset import *
reset(); S = Set(); r = random.Random(41); pi = math.pi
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
    w = S.M @ Vector(p); s = f'MARK {name:14s} ({w.x:.3f}, {w.z:.3f}, {-w.y:.3f})'
    if n: d = S.M.to_3x3() @ Vector(n); s += f'  faces ({d.x:.3f}, {d.z:.3f}, {-d.y:.3f})'
    MARKS.append(s + ('  ' + note if note else ''))

# ---- palette: cream walls, purple feature wall, teal headboard, navy-and-coral carpet, mustard curtains, coral armchair
WALL = mat('wall', '#f2e6cc', wear='#fff6e4', wearamt=.25, grime=.3, var=.05); FEAT = mat('feat', '#7a3cc8', wear='#a678e8', wearamt=.25, grime=.25, var=.06)
TRIM = mat('trim', '#fbfaf4', wear='#ffffff', wearamt=.3, var=.03); CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25); CONC = mat('conc', '#b9b2a6', 'concrete', var=.12)
CEIL = mat('ceil', '#f6f3ec', var=.03, grime=.2)
CARP = mat('clcarp', '#24348a', 'cloth', var=.1, grime=.25); CARP2 = mat('clcarp2', '#f0583e', 'cloth', var=.08, grime=.1); CARP3 = mat('clcarp3', '#2ec0c4', 'cloth', var=.08, grime=.1)
CARP4 = mat('clcarp4', '#f4c23a', 'cloth', var=.08, grime=.1)
WHITE = mat('white', '#f3f4f2', wear='#c0c4c8', wearamt=.4, var=.04); OFFW = mat('offw', '#e8e4da', var=.05, grime=.3); ALU = mat('alu', '#c3cad3', wear='#f2f6fa', var=.07)
CHROME = mat('chrome', '#d8dee6', wear='#ffffff', wearamt=.5, var=.05); DALU = mat('dalu', '#6c7581', wear='#b0b8c2', var=.1)
BLACK = mat('black', '#25262c', wear='#6a6c74', wearamt=.4, var=.08); PLAS = mat('plas', '#3a3d46', wear='#7a7e88', wearamt=.3, var=.06); RUB = mat('rub', '#2e2f36', var=.14)
OAK = mat('oak', '#dba66a', 'wood', wear='#f4d09c', wearamt=.4, col2='#b07a44'); OAKD = mat('oakd', '#8d5a30', 'wood', wear='#c08a54', wearamt=.4, col2='#5f3a1e')
GREY = mat('grey', '#6a6f86', wear='#a4a8bc', wearamt=.3, var=.06)
HEAD = mat('clhead', '#17b3a6', 'leather', var=.07); HEADD = mat('clheadd', '#0f8a80', 'leather', var=.07)
DIVAN = mat('cldivan', '#3a3e5a', 'cloth', var=.08); SHEET = mat('clsheet', '#fbfbf6', 'cloth', var=.04, grime=.2); DUV = mat('clduv', '#ffffff', 'cloth', var=.04, grime=.35)
RUNNER = mat('clrunner', '#8a3ad8', 'cloth', var=.06); RUNB = mat('clrunb', '#f4c23a', 'cloth', var=.05); PIL = mat('clpil', '#fbf8f0', 'cloth', var=.04)
CUSH = mat('clcush', '#16b0a2', 'cloth', var=.08)
CURT = mat('clcurt', '#f0a428', 'cloth', var=.1); CURT2 = mat('clcurt2', '#d8862a', 'cloth', var=.1)
ARM = mat('clarm', '#ee5340', 'cloth', var=.08); ARMD = mat('clarmd', '#c23a2c', 'cloth', var=.08)
SEAT = mat('clseat', '#8a3ad8', 'cloth', var=.08)
PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15); INK = mat('ink', '#1f2030', 'flat', grime=0); CARD = mat('card', '#d8b07a', 'concrete', wear='#f0d0a0', wearamt=.4, var=.1, grime=.25)
SCR = mat('scr', '#2457c8', 'flat', grime=0); MIRR = mat('mirr', '#b4cfe8', 'flat', grime=0); MIRRH = mat('mirrh', '#e6f2fc', 'flat', grime=0)
TEAL = mat('teal', '#17b3a6', wear='#7ae8dc', wearamt=.3, var=.05); PURP = mat('purp', '#8a3ad8', wear='#c8a0f4', wearamt=.3, var=.05)
YEL = mat('yel', '#f6c623', wear='#fff0b0', wearamt=.3); RED = mat('red', '#e63a32', wear='#ff9a8a', wearamt=.35); GRN = mat('grn', '#2ec05a', wear='#a0f0b0', wearamt=.3)
CANS = [mat('can%d' % i, c, wear='#e8eef4', wearamt=.5, var=.05) for i, c in enumerate(('#2ad04a', '#f23a8a', '#1e6ef0', '#f4d21e', '#141418'))]
CANL = mat('canl', '#d8dee6', wear='#ffffff', wearamt=.5)
SNK = [mat('snk%d' % i, c, var=.06) for i, c in enumerate(('#e63a32', '#2a62d8', '#f4c23a', '#2ec05a', '#f0702a'))]
FOOD = mat('food', '#e8a03a', var=.12); FRY = mat('fry', '#f6d04a', var=.08); BOXW = mat('boxw', '#f6f2e8', var=.05, grime=.3)
SKY = mat('sky', '#1c2f86', 'flat', grime=0); ASPH = mat('asph', '#3c4262', 'concrete', var=.12); PAVE = mat('pave', '#a8a49c', 'concrete', var=.1)
LINEW = mat('linew', '#f4f4ee', 'flat', grime=.1); GRASS = mat('grass', '#2f8a4a', var=.16, grime=.2); HEDGE = mat('hedge', '#246f3c', var=.18, grime=.25)
BRICK = mat('brick', '#c45a3a', 'concrete', wear='#e48a6a', wearamt=.3, var=.1); BRICK2 = mat('brick2', '#a84a32', 'concrete', var=.1); ROOF = mat('roof', '#3a4058', var=.08)
DARKW = mat('darkw', '#1e2a5a', 'flat', grime=0); CURTW = mat('curtw', '#f0b85a', 'flat', grime=0)
GLASS = mat('glass', '#1f3a6e', 'flat', grime=0); BLUEL = mat('bluel', '#3a7cff', 'flat', grime=0); BLUEL2 = mat('bluel2', '#9cc4ff', 'flat', grime=0)
POLW = mat('polw', '#f4f6f8', wear='#ffffff', wearamt=.3, var=.04); BATY = mat('baty', '#e8e21e', 'flat', grime=0); BATB = mat('batb', '#1f4fd8', 'flat', grime=0)
CARC = [mat('car%d' % i, c, wear='#ffffff', wearamt=.3, var=.05) for i, c in enumerate(('#d83a3a', '#2a6ad8', '#f2f2ee', '#3a3d46', '#f4b02a', '#2eb07a'))]
TILE = mat('tile', '#f4f8fa', wear='#ffffff', wearamt=.2, var=.03, grime=.15); TILE2 = mat('tile2', '#bfe6ee', var=.04, grime=.15); FTILE = mat('ftile', '#8a90a6', 'concrete', var=.08)
TOWEL = mat('cltowel', '#ffffff', 'cloth', var=.05); SHOWC = mat('clshow', '#7ed4e6', 'cloth', var=.06)
LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); POTT = mat('pott', '#d0603a', wear='#f0a070', wearamt=.4)
PACK = mat('clpack', '#e8502a', 'cloth', var=.1); PACK2 = mat('clpack2', '#2a3a6a', 'cloth', var=.1); HOOD = mat('clhood', '#3a8ae8', 'cloth', var=.1); TEE = mat('cltee', '#30323a', 'cloth', var=.1)
JEAN = mat('cljean', '#3a5a9a', 'cloth', var=.1); SOCK = mat('clsock', '#f2f2ee', 'cloth', var=.06)
SHADE = mat('clshade', '#f8ecd0', 'cloth', var=.04, grime=.1)
BULB = mat('bulb', '#fff0c4', glow=4); BULBC = mat('bulbc', '#eef6ff', glow=4); REDL = mat('redl', '#ff3a2a', glow=3)
HX, D, H = 2.6, 4.4, 2.5
CY0 = .8
WX0, WX1, WZ0, WZ1 = -1.5, 0.0, .85, 2.05     # window opening in the back wall
DX0, DX1, DH = 1.4, 2.3, 2.05                  # room door opening in the back wall
BY0, BY1 = .2, 1.0                             # bathroom door opening in the right wall
WT = .22
GZ = -.15                                      # outside ground

# =============================================================== SHELL: floor, carpet, walls, ceiling
S.group('shell')
S.box((2 * HX + .5, D + .4, .12), (0, D / 2 + .1, -.06), CONC, bev=0)
S.box((2 * HX + .5, .04, .13), (0, .0, -.06), CUT, bev=.004)
S.box((2 * HX, D, .014), (0, D / 2, .007), CARP, bev=0)
for i in range(12):        # busy hotel carpet: coral diamonds, teal dots, a yellow fleck grid
    for j in range(10):
        x = -HX + .22 + i * .44; y = .22 + j * .44
        S.box((.15, .15, .004), (x, y, .016), CARP2 if (i + j) % 2 else CARP3, bev=0, seg=1, rot=(0, 0, pi / 4))
        S.box((.05, .05, .004), (x + .22, y + .22, .016), CARP4, bev=0, seg=1)
        S.box((.03, .03, .005), (x, y, .018), CARP, bev=0, seg=1, rot=(0, 0, pi / 4))
S.box((2 * HX + .3, .03, .025), (0, .015, .012), OAKD, bev=.004)
# back wall around the window and the door
S.box((WX0 + HX + .25, WT, 3.4), ((-HX - .25 + WX0) / 2, D + WT / 2, 1.5), WALL, bev=0)
S.box((DX0 - WX1, WT, 3.4), ((WX1 + DX0) / 2, D + WT / 2, 1.5), WALL, bev=0)
S.box((HX + .25 - DX1, WT, 3.4), ((DX1 + HX + .25) / 2, D + WT / 2, 1.5), WALL, bev=0)
S.box((WX1 - WX0, WT, WZ0 + .2), ((WX0 + WX1) / 2, D + WT / 2, (WZ0 - .2) / 2), WALL, bev=0)
S.box((WX1 - WX0, WT, 3.2 - WZ1), ((WX0 + WX1) / 2, D + WT / 2, (WZ1 + 3.2) / 2), WALL, bev=0)
S.box((DX1 - DX0, WT, 3.2 - DH), ((DX0 + DX1) / 2, D + WT / 2, (DH + 3.2) / 2), WALL, bev=0)
# left wall solid; right wall with the bathroom door opening
S.box((.24, D + .24, 3.4), (-(HX + .12), D / 2, 1.5), WALL, bev=0)
S.box((.24, BY0 + .02, 3.4), (HX + .12, BY0 / 2 - .01, 1.5), WALL, bev=0)
S.box((.24, D + .24 - BY1, 3.4), (HX + .12, (BY1 + D + .24) / 2, 1.5), WALL, bev=0)
S.box((.24, BY1 - BY0, 3.4 - 2.03), (HX + .12, (BY0 + BY1) / 2, (2.03 + 3.2) / 2), WALL, bev=0)
for sx in (-1, 1):
    S.box((.25, .03, 3.4), (sx * (HX + .12), -.015, 1.5), CUT, bev=.004); S.box((.05, .035, 3.4), (sx * (HX + .03), -.02, 1.5), TRIM, bev=.004)
S.box((.012, 2.5, 3.0), (HX - .006, 2.15, 1.5), FEAT, bev=0)                          # purple feature wall behind the bed
# skirting
S.box((WX0 + HX, .03, .1), ((WX0 - HX) / 2, D - .015, .05), TRIM, bev=.006); S.box((DX0 - WX1, .03, .1), ((WX1 + DX0) / 2, D - .015, .05), TRIM, bev=.006)
S.box((HX - DX1, .03, .1), ((DX1 + HX) / 2, D - .015, .05), TRIM, bev=.006)
S.box((.03, D, .1), (-(HX - .015), D / 2, .05), TRIM, bev=.006); S.box((.03, D - BY1, .1), (HX - .028, (BY1 + D) / 2, .05), TRIM, bev=.006)
S.box((.03, BY0, .1), (HX - .028, BY0 / 2, .05), TRIM, bev=.006)
# ceiling slab in section, plaster underside, coving
S.box((2 * HX + .5, D - CY0 + .3, .14), (0, (D + CY0) / 2 + .15, H + .07), CONC, bev=0)
S.box((2 * HX + .5, .03, .14), (0, CY0 - .015, H + .07), CUT, bev=.004)
S.box((2 * HX, D - CY0, .02), (0, (D + CY0) / 2, H - .01), CEIL, bev=0)
S.box((2 * HX, .05, .06), (0, CY0, H - .03), TRIM, bev=.008)
S.box((2 * HX, .06, .06), (0, D - .03, H - .03), TRIM, bev=.02)
for sx in (-1, 1): S.box((.06, D - CY0, .06), (sx * (HX - .03), (D + CY0) / 2, H - .03), TRIM, bev=.02)
S.group('metal')
with S.at(-.3, 2.4, H):     # flush ceiling light
    S.cyl(.22, .03, (0, 0, -.025), WHITE, seg=24); S.sph(.19, (0, 0, -.04), BULBC, sc=(1, 1, .3), seg=20, rot=(pi, 0, 0))
with S.at(.9, 1.6, H):      # smoke detector with a red LED
    S.cyl(.065, .03, (0, 0, -.025), WHITE, seg=18); S.cyl(.05, .015, (0, 0, -.045), OFFW, seg=18)
    for q in range(6): S.box((.04, .004, .006), (0, 0, -.054), OFFW, bev=0, seg=1, rot=(0, 0, q * pi / 6))
    S.sph(.006, (.03, -.02, -.05), REDL, seg=6)
with S.at(-1.6, D - .05, H - .25):   # air vent grille high on the back wall
    S.box((.45, .03, .18), (0, 0, 0), WHITE, bev=.008); [S.box((.41, .02, .012), (0, -.012, -.07 + q * .028), OFFW, bev=.003, seg=1, rot=(.5, 0, 0)) for q in range(6)]

# =============================================================== WINDOW: uPVC frame, sill, radiator, curtains half open
S.group('wall')
with S.at(0, D, 0):
    for x in (WX0, WX1): S.box((.09, .1, WZ1 - WZ0 + .1), (x, -.01, (WZ0 + WZ1) / 2), TRIM, bev=.012)
    for z in (WZ0, WZ1): S.box((WX1 - WX0 + .1, .1, .08), ((WX0 + WX1) / 2, -.01, z), TRIM, bev=.012)
    S.box((.06, .07, WZ1 - WZ0), ((WX0 + WX1) / 2, .02, (WZ0 + WZ1) / 2), TRIM, bev=.01)
    S.box((WX1 - WX0, .07, .06), ((WX0 + WX1) / 2, .02, WZ1 - .32), TRIM, bev=.01)                        # top opener transom
    for x in ((WX0 + WX1) / 2 - .07, (WX0 + WX1) / 2 + .07): S.box((.02, .04, .12), (x, -.04, (WZ0 + WZ1) / 2 + .05), CHROME, bev=.006)   # handles
    S.box((WX1 - WX0 + .24, .22, .04), ((WX0 + WX1) / 2, -.1, WZ0 - .06), TRIM, bev=.012)                  # sill
    S.box((.12, .07, .1), (WX0 + .2, -.13, WZ0 - .02), mat('clplantpot', '#f2f2ee', 'cloth', var=.04), bev=.02) if False else None
    # curtains: left panel drawn most of the way, right panel bunched; folds face the room
    def curtain(x0, x1, folds, m, gath=.06):
        S.grid(lambda u, v: (x0 + u * (x1 - x0), -.18 + gath * math.sin(u * pi * folds) + .015 * math.sin(v * 7 + u * 3), .05 + v * 2.3), 6 * folds, 8, m)
    curtain(-HX + .15, WX0 + .55, 7, CURT); curtain(WX1 - .18, WX1 + .55, 5, CURT2, .07)
    S.cyl(.016, WX1 - WX0 + 2.0, ((WX0 + WX1) / 2 - .2, -.2, 2.38), CHROME, 'x', 10)
    for x in (WX0 - 1.0, WX1 + .55): S.box((.03, .1, .04), (x, -.1, 2.38), CHROME, bev=.006)
    for k in range(18): S.cyl(.022, .012, (-HX + .2 + k * .15 if k < 12 else WX1 - .15 + (k - 12) * .12, -.2, 2.36), CHROME, 'x', 8, bev=.003, rot=(0, pi / 2, 0)) if False else None
    mark('window', ((WX0 + WX1) / 2, 0, (WZ0 + WZ1) / 2), (0, -1, 0), '1.5 w x 1.2 h opening onto the car park')
with S.at(-.75, D - .12, 0):   # panel radiator under the window, thermostatic valve
    S.box((1.2, .07, .55), (0, 0, .42), WHITE, bev=.02); [S.box((.012, .01, .5), (-.57 + q * .04, -.04, .42), OFFW, bev=.003, seg=1) for q in range(29)]
    S.box((1.2, .09, .03), (0, 0, .7), OFFW, bev=.01); S.pipe([(.66, 0, .18), (.66, 0, .02)], .012, CHROME, seg=8); S.cyl(.025, .06, (.66, 0, .2), WHITE, seg=12)
    for sx in (-1, 1): S.box((.04, .06, .05), (sx * .45, .05, .72), DALU, bev=.008)

# =============================================================== OUTSIDE: night car park, police car, lamp posts, the low wing opposite
S.group('far')
S.box((40, .1, 22), (0, D + 26, 8), SKY, bev=0)
S.box((40, 24, .06), (0, D + 13, GZ - .03), ASPH, bev=0)
S.box((40, 1.6, .1), (0, D + .2 + .8, GZ + .02), PAVE, bev=0)                 # paved walkway along our block
S.box((40, .15, .16), (0, D + 1.85, GZ + .03), PAVE, bev=.02)                  # kerb
for k in range(15): S.box((.08, 5.0, .01), (-10.5 + k * 2.6, D + 4.6, GZ + .005), LINEW, bev=0, seg=1)   # bays, nose to our block
for k in range(15): S.box((.08, 5.0, .01), (-10.5 + k * 2.6, D + 16.2, GZ + .005), LINEW, bev=0, seg=1)  # bays in front of the far wing
S.box((40, .1, .01), (0, D + 10.4, GZ + .005), LINEW, bev=0, seg=1)
for k in range(8): S.box((1.2, .12, .01), (-9 + k * 2.6, D + 10.4 - .5, GZ + .006), YEL, bev=0, seg=1) if k % 2 else None
for k in range(4): S.box((.12, .9, .01), (-5 + k * .3, D + 10.6, GZ + .006), LINEW, bev=0, seg=1) if False else None
# hedges and planters on the walkway
for x in (-3.4, -2.3, 3.6, 4.7): S.box((.9, .5, .55), (x, D + .9, GZ + .3), HEDGE, bev=.12, seg=3)
def car(x, y, rz, k, police=False, plate='HT17 XQR'):
    with S.at(x, y, GZ, rz=rz):
        B = POLW if police else CARC[k]; L, W = 4.1, 1.74
        S.box((W, L, .52), (0, 0, .46), B, bev=.09, seg=3)
        S.box((W - .2, 2.0, .48), (0, .35, .94), GLASS, bev=.06, seg=2, taper=.78)
        S.box((W - .5, 1.45, .05), (0, .42, 1.19), B, bev=.02)
        for sx in (-1, 1):
            for yy in (-.62, .4, 1.3): S.box((.06, .07, .45), (sx * (W / 2 - .22), yy, .95), B, bev=.02, rot=(.25 if yy < 0 else (-.3 if yy > 1 else 0), 0, 0))
        S.box((W - .3, .06, .46), (0, -.66, .95), GLASS, bev=0, rot=(.95, 0, 0))     # windscreen face
        for sx in (-1, 1):
            for yy in (-1.3, 1.25): S.cyl(.31, .22, (sx * (W / 2 - .1), yy, .31), RUB, 'x', 18, bev=.04); S.cyl(.17, .232, (sx * (W / 2 - .1), yy, .31), CHROME, 'x', 14, bev=.02)
            S.box((.1, .16, .08), (sx * (W / 2 + .03), -.55, .9), B, bev=.02)       # mirrors
        S.box((W - .2, .05, .16), (0, -L / 2 - .005, .38), BLACK, bev=.02)          # grille / bumper
        S.box((.5, .02, .12), (0, -L / 2 - .03, .3), mat('plate', '#f8f8f4', 'flat', grime=.05), bev=.01)
        S.text(plate, .07, (0, -L / 2 - .045, .3), INK, font='din')
        S.box((.52, .02, .12), (0, L / 2 + .03, .4), mat('plater', '#f6d23a', 'flat', grime=.05), bev=.01); S.text(plate, .07, (0, L / 2 + .045, .4), INK, rot=(pi / 2, 0, pi), font='din')
        S.group('glowc')
        for sx in (-1, 1): S.box((.32, .03, .1), (sx * (W / 2 - .3), -L / 2 - .01, .58), BULB, bev=.02); S.box((.28, .03, .1), (sx * (W / 2 - .28), L / 2 + .01, .6), REDL, bev=.02)
        S.group('far')
        if police:
            for sx in (-1, 1):     # battenburg checks along both sides, blue band on the bonnet front
                for q in range(12):
                    for row in range(2): S.box((.006, .33, .2), (sx * (W / 2 + .004), -1.85 + q * .335, .36 + row * .2), BATY if (q + row) % 2 else BATB, bev=0, seg=1)
                S.text('POLICE', .2, (sx * (W / 2 + .012), .2, .82), BATB, rot=(pi / 2, 0, sx * pi / 2), font='din')
            S.box((W - .06, .4, .02), (0, -L / 2 + .3, .72), BATY, bev=0, seg=1) if False else None
            S.text('POLICE', .2, (0, -L / 2 - .02, .58), BATB, font='din')
            with S.at(0, .45, 1.22):    # light bar
                S.box((1.2, .3, .06), (0, 0, .03), BLACK, bev=.015)
                for sx in (-1, 1): S.box((.48, .26, .1), (sx * .32, 0, .1), BLUEL, bev=.03, seg=2); S.box((.3, .04, .06), (sx * .32, -.13, .1), BLUEL2, bev=.01)
                S.box((.12, .24, .08), (0, 0, .09), POLW, bev=.02)
            S.box((.9, .006, .12), (0, -L / 2 - .01, .2), BATY, bev=0) if False else None
car(-1.3, D + 3.2, -.35, 0, police=True, plate='PX19 KJB')
car(1.6, D + 3.3, .04, 1, plate='LM66 RWT'); car(4.2, D + 3.25, -.03, 4, plate='YD18 HNA'); car(-4.1, D + 3.3, .06, 3, plate='BV15 OZP')
car(-6.8, D + 3.35, -.05, 5, plate='KR67 TFE')
car(-2.0, D + 15.6, pi + .05, 2, plate='GH16 MLU'); car(3.1, D + 15.7, pi - .04, 0, plate='WP65 DSA'); car(.6, D + 15.65, pi, 5, plate='NA20 CVX')
car(-7.4, D + 15.6, pi, 1, plate='SE17 ROK')
# lamp posts (glowing heads)
for k, (x, y) in enumerate(((-4.0, D + 8.5), (2.6, D + 8.5), (-9, D + 8.5), (8, D + 8.5))):
    S.cyl(.07, .4, (x, y, GZ + .2), DALU, seg=10); S.cyl(.045, 5.6, (x, y, GZ + 2.8), DALU, seg=10)
    S.pipe([(x, y, GZ + 5.5), (x + .1, y, GZ + 5.75), (x + .7, y, GZ + 5.8)], .035, DALU, seg=6, fil=.15)
    S.box((.62, .26, .1), (x + .8, y, GZ + 5.78), DALU, bev=.03)
    S.group('glowl'); S.box((.5, .2, .02), (x + .8, y, GZ + 5.72), BULB, bev=0); S.group('far')
# the low two-storey wing opposite (motel style: doors and windows, an open walkway with railings upstairs)
WY = D + 19.0
S.box((28, 5, 6.2), (0, WY + 2.5, GZ + 3.1), BRICK, bev=0)
S.box((28, .3, .25), (0, WY - .1, GZ + 3.1), TRIM, bev=.02)
S.box((28, 1.4, .18), (0, WY - .7, GZ + 3.0), CONC, bev=.02)            # upper walkway slab
for k in range(29): S.cyl(.02, 1.0, (-14 + k, WY - 1.35, GZ + 3.6), WHITE, seg=6)
S.box((28, .05, .06), (0, WY - 1.35, GZ + 4.1), WHITE, bev=.01)
for k in range(10): S.box((.2, .2, 3.0), (-13.5 + k * 3, WY - 1.3, GZ + 1.5), TRIM, bev=.02)
S.box((28.6, 5.6, .3), (0, WY + 2.5, GZ + 6.35), ROOF, bev=.04)
S.prism([(-14.3, GZ + 6.5), (14.3, GZ + 6.5), (13.3, GZ + 7.8), (-13.3, GZ + 7.8)], WY - .3, WY + 5.3, ROOF, front=ROOF)
S.box((4.0, .4, 1.2), (-.5, WY - .3, GZ + 7.0), BRICK2, bev=.02) if False else None
LITW = []
for fl in range(2):
    for k in range(13):
        x = -12.6 + k * 2.1; z = GZ + .9 + fl * 3.1
        S.box((.86, .05, .86), (x, WY - .02, z + .6), TRIM, bev=.02)
        if (k * 3 + fl * 5) % 7 in (0, 3, 5):
            S.group('glowwin'); S.box((.74, .04, .74), (x, WY - .05, z + .6), BULB, bev=0); S.group('far')
        else: S.box((.74, .04, .74), (x, WY - .05, z + .6), DARKW if k % 3 else CURTW, bev=0)
        S.box((.85, .06, 1.95), (x + .95, WY - .02, z + .98), [CARC[1], TRIM, CARC[5], TRIM][(k + fl) % 4], bev=.02)    # room doors
S.box((5, .3, 1.3), (-1, WY - 1.6, GZ + 4.9), TEAL, bev=.04)                      # invented generic sign
S.text('RECEPTION', .5, (-1, WY - 1.77, GZ + 4.9), TRIM, font='din')
for k in range(7): S.sph(1.3 + .4 * r.random(), (-13 + k * 4.3 + J(.8), WY + 6, GZ + 7 + J(.6)), HEDGE, sc=(1.2, 1, 1), seg=10)
S.group('glows')
S.sph(.55, (5.5, D + 25.8, 9.5), BULBC, seg=16)
for k in range(30): S.box((.05, .02, .05), (J(14), D + 25.9, 6 + 6 * r.random()), BULBC, bev=0, seg=1)
S.group('far')
for x in (-6.0, 6.5): S.box((1.4, .9, .7), (x, D + 10.8, GZ + .35), HEDGE, bev=.25, seg=3)
mark('police_car', (-1.3, D + 3.2, GZ), note='nose-in to the building, light bar top y ~1.35')

# =============================================================== ROOM DOOR in the back wall: open ~65 deg into the room, chain, DND hanger
S.group('door')
with S.at(0, D, 0):
    for x in (DX0 - .04, DX1 + .04): S.box((.08, .1, DH + .06), (x, -.03, DH / 2), TRIM, bev=.012)
    S.box((DX1 - DX0 + .16, .1, .08), ((DX0 + DX1) / 2, -.03, DH + .03), TRIM, bev=.012)
    S.box((DX1 - DX0, WT + .04, .03), ((DX0 + DX1) / 2, WT / 2, .015), ALU, bev=.004)        # threshold strip
    with S.at(DX1 + .1, -.012, 1.5):      # chain mount on the frame (latch side), chain hangs loose
        S.box((.05, .02, .08), (0, 0, 0), CHROME, bev=.006)
        P = [(-.0, -.012, 0)] + [(-.02 + .04 * math.sin(k * .5), -.02, -.04 - k * .03) for k in range(9)]
        for k, p in enumerate(P[1:]): S.lathe([(.006, -.007), (.009, 0), (.006, .007)], p, CHROME, 8, rot=(pi / 2 * (k % 2), 0, 0))
        S.sph(.012, P[-1], CHROME, seg=8)
    with S.at(DX1 + .18, -.015, 1.15):    # key-card power slot beside the door
        S.box((.09, .02, .13), (0, 0, 0), WHITE, bev=.008); S.box((.06, .01, .012), (0, -.01, .03), BLACK, bev=0, seg=1); S.sph(.006, (.03, -.012, -.04), mat('grl', '#3cff7a', 'flat', grime=0), seg=6)
    S.box((.08, .02, .08), (DX1 + .18, -.015, 1.35), WHITE, bev=.008); S.box((.03, .01, .045), (DX1 + .18, -.025, 1.35), OFFW, bev=.004)     # light switch
    A = 1.4     # leaf angle (80 deg) about the hinge at x DX0
    with S.at(DX0 + .02, -.05, 0, rz=-A):
        LW = DX1 - DX0 - .03
        S.box((LW, .045, DH - .02), (LW / 2, 0, (DH - .02) / 2), WHITE, bev=.01)
        for z in (.55, 1.45): S.box((LW - .24, .008, .7), (LW / 2, -.025, z), OFFW, bev=.006)      # panel mouldings (room side)
        S.box((LW - .1, .008, .14), (LW / 2, -.025, .1), CHROME, bev=.004)                         # kick plate
        with S.at(LW - .08, -.03, 1.0):     # lever handle (room side) with the Do Not Disturb hanger
            S.box((.05, .015, .18), (0, 0, 0), CHROME, bev=.006); S.pipe([(0, -.01, .04), (0, -.05, .04), (-.13, -.06, .04)], .012, CHROME, seg=8, fil=.02)
            with S.at(-.07, -.075, -.08):
                S.box((.1, .006, .26), (0, 0, 0), mat('dnd', '#e63a32', 'flat', grime=.05), bev=.004)
                S.cyl(.03, .008, (0, 0, .12), WHITE, 'y', 14, bev=0)
                S.text('DO NOT\nDISTURB', .022, (0, -.005, -.01), TRIM, font='din', line=.95)
        S.box((.012, .008, .3), (LW - .14, -.03, 1.5), CHROME, bev=.002); S.box((.025, .02, .025), (LW - .14, -.035, 1.36), CHROME, bev=.004)   # chain slide track
        S.cyl(.012, .02, (LW / 2, -.03, 1.55), CHROME, 'y', 10)                                     # peephole
        with S.at(LW / 2, -.03, 1.15):      # fire action notice (invented, generic)
            S.box((.24, .006, .32), (0, 0, 0), mat('firen', '#f4f4ee', 'flat', grime=.05), bev=.002)
            S.box((.22, .007, .06), (0, 0, .12), mat('fireg', '#2ec05a', 'flat', grime=0), bev=0); S.text('FIRE ACTION', .028, (0, -.006, .12), TRIM, font='din')
            for q in range(5): S.box((.16 - q * .02, .007, .008), (0, 0, .05 - q * .04), INK, bev=0, seg=1)
            S.box((.06, .007, .03), (.06, 0, -.12), mat('fireg', '#2ec05a', 'flat', grime=0), bev=0)
        S.box((.32, .04, .05), (.3, -.03, DH - .1), DALU, bev=.01); S.pipe([(.45, -.04, DH - .1), (.6, -.12, DH - .05), (.7, -.03, DH + .02)], .012, DALU, seg=6, fil=.05)   # closer arm
        for z in (.25, 1.0, 1.75): S.box((.02, .05, .1), (0, 0, z), CHROME, bev=.004)
    mark('door_open', ((DX0 + DX1) / 2, 0, 0), (0, -1, 0), 'opening 0.9 w x 2.05 h in the back wall (outside behind)')
    mark('door_leaf_end', (DX0 + .02 + (DX1 - DX0) * math.cos(A), -.05 - (DX1 - DX0) * math.sin(A), 1.0))
mark('inside_door', (1.95, 3.75, 0), note='stand spot just inside the door')
mark('outside_step', (1.85, D + .5, GZ + .13), note='on the walkway outside')

# =============================================================== BATHROOM door ajar on the right wall, lit bathroom behind
S.group('bath')
BX = HX + .24; BXE = HX + 1.9; BYE = 2.4
S.box((BXE - BX + .3, .12, 3.4), ((BX + BXE) / 2 + .1, .06, 1.5), WALL, bev=0)           # its front wall (closed off in section)
S.box((BXE - BX + .3, .03, 3.4), ((BX + BXE) / 2 + .1, -.015, 1.5), CUT, bev=.004)
S.box((.2, BYE + .2, 3.0), (BXE + .1, BYE / 2, 1.3), TILE, bev=0); S.box((BXE - BX + .3, .2, 3.0), ((BX + BXE) / 2 + .1, BYE + .1, 1.3), TILE, bev=0)
S.box((BXE - BX, BYE, .03), ((BX + BXE) / 2, BYE / 2, .015), FTILE, bev=0)
for i in range(7):
    for j in range(10): S.box((.22, .22, .006), (BX + .13 + i * .24, .14 + j * .24, .032), (FTILE, mat('ftile2', '#a4aac0', 'concrete', var=.06))[(i + j) % 2], bev=.003, seg=1)
S.box((BXE - BX, BYE, .05), ((BX + BXE) / 2, BYE / 2, H - .02), CEIL, bev=0)
for j in range(9):     # tile grid on the far wall (seen through the door), a teal band
    for k in range(10): S.box((.004, .2, .006), (BXE - .002, .1 + j * .25, .2 + k * .2), TILE2 if k == 5 else OFFW, bev=0, seg=1) if False else None
for k in range(11): S.box((.006, BYE, .008), (BXE - .002, BYE / 2, .2 + k * .2), OFFW, bev=0, seg=1)
for j in range(10): S.box((.006, .008, H), (BXE - .002, .12 + j * .24, H / 2), OFFW, bev=0, seg=1)
S.box((.01, BYE, .2), (BXE - .006, BYE / 2, 1.2), TILE2, bev=0)
for k in range(11): S.box((BXE - BX, .006, .008), ((BX + BXE) / 2, BYE - .002, .2 + k * .2), OFFW, bev=0, seg=1)
S.box((BXE - BX, .01, .2), ((BX + BXE) / 2, BYE - .006, 1.2), TILE2, bev=0)
with S.at(BXE - .25, 1.0, 0):   # basin on a vanity, mirror with a light strip, tumbler and soaps
    S.box((.45, .7, .75), (0, 0, .375), WHITE, bev=.02); S.box((.5, .74, .05), (0, 0, .78), TILE, bev=.02)
    S.lathe([(.0, .0), (.2, .0), (.23, .12), (.21, .12), (.18, .02), (0, .02)], (-.02, 0, .73), WHITE, 22, sc=(.8, 1, 1))
    S.pipe([(.12, 0, .82), (.12, 0, .95), (0, 0, .97)], .015, CHROME, seg=8, fil=.04)
    S.box((.03, .8, .9), (.08, 0, 1.55), MIRR, bev=.01); S.box((.035, .08, .7), (.06, -.2, 1.55), MIRRH, bev=0, rot=(.5, 0, 0))
    S.group('glowb'); S.box((.03, .7, .04), (.04, 0, 2.04), BULBC, bev=.005); S.group('bath')
    S.lathe([(0, 0), (.03, 0), (.035, .1), (0, .1)], (-.1, .28, .8), mat('tumb', '#9ad8ec', 'flat', grime=0), 10)
    S.box((.06, .04, .1), (-.1, -.28, .85), mat('soap', '#f0702a', var=.05), bev=.015)
with S.at(BX + .8, BYE - .06, 0):   # towel rail with white towels, shower curtain on the right
    S.pipe([(-.35, 0, 1.2), (.35, 0, 1.2)], .012, CHROME, seg=8)
    for q in range(2): S.box((.32, .04, .55), (-.18 + q * .36, -.03, .95), TOWEL, bev=.02)
    S.box((.5, .03, .7), (.0, -.04, .55), TOWEL, bev=.02) if False else None
S.grid(lambda u, v: (BX + .2 + .06 * math.sin(u * pi * 9), 1.55 + u * .8, .25 + v * 1.8), 30, 6, SHOWC)
S.cyl(.012, .9, (BX + .2, 1.95, 2.08), CHROME, 'y', 8)
with S.at(HX + .24, BY0, 0):        # the door leaf, hinged on the front jamb, swung into the bathroom (open ~50 deg, seen edge-on from the room)
    A2 = .7
    with S.at(.0, 0, 0, rz=A2):
        LW2 = BY1 - BY0 - .03
        S.box((LW2, .04, 2.0), (LW2 / 2, -.02, 1.0), WHITE, bev=.01)
        for z in (.5, 1.4): S.box((LW2 - .2, .008, .6), (LW2 / 2, -.045, z), OFFW, bev=.006)
        S.cyl(.03, .05, (LW2 - .08, -.06, 1.0), CHROME, 'y', 12); S.cyl(.03, .05, (LW2 - .08, .02, 1.0), CHROME, 'y', 12)
for y in (BY0 - .04, BY1 + .04): S.box((.1, .08, 2.08), (HX - .02, y, 1.04), TRIM, bev=.012)
S.box((.1, BY1 - BY0 + .16, .08), (HX - .02, (BY0 + BY1) / 2, 2.07), TRIM, bev=.012)
mark('bath_door', (HX, (BY0 + BY1) / 2, 0), (-1, 0, 0), 'opening 0.8 w x 2.03 h, ajar into the lit bathroom')

# =============================================================== BED: divan, mattress, messy duvet, purple runner, teal headboard
S.group('bed')
BX0, BX1, BYa, BYb = .55, 2.55, 1.4, 2.8
bcx, bcy = (BX0 + BX1) / 2, (BYa + BYb) / 2
S.box((BX1 - BX0 - .05, BYb - BYa, .34), (bcx - .025, bcy, .2), DIVAN, bev=.03, seg=2)
for sx in (-1, 1):
    for sy in (-1, 1): S.cyl(.03, .05, (bcx + sx * (BX1 - BX0 - .2) / 2, bcy + sy * (BYb - BYa - .15) / 2, .025), BLACK, seg=8)
S.box((BX1 - BX0 - .08, BYb - BYa - .04, .22), (bcx - .03, bcy, .48), SHEET, bev=.06, seg=3)                       # mattress in a sheet
with S.at(HX - .04, bcy, 0):        # tall upholstered headboard panel with channel tufting
    S.box((.06, 2.0, 1.05), (0, 0, .9), HEADD, bev=.02)
    for q in range(8): S.box((.08, .23, .98), (-.03, -.875 + q * .25, .9), HEAD, bev=.05, seg=3)
    S.box((.04, 2.04, .05), (-.01, 0, 1.44), OAK, bev=.01)
for q, (y, a) in enumerate(((bcy - .33, .12), (bcy + .33, -.1))):   # pillows against the headboard, a teal cushion
    with S.at(2.28, y, .7, rz=a, ry=-.45): S.sph(.3, (0, 0, 0), PIL, sc=(.38, 1, .62), seg=16) if False else S.sph(.3, (0, 0, 0), PIL, sc=(.3, 1.05, .55), seg=16)
with S.at(2.1, bcy - .05, .7, ry=-.3, rz=.2): S.box((.12, .36, .3), (0, 0, 0), CUSH, bev=.06, seg=3)
FB = 1.9       # the duvet is thrown back to here (x), leaving the sheet and the pillows bare
def duv(u, v):
    x = BX0 - .08 + u * (FB - BX0 + .08); y = BYa - .09 + v * (BYb - BYa + .18)
    z = .62 + .045 * (1 + math.sin(u * 5.1 + v * 6.3) * math.sin(v * 4.4 + 1.3)) + .02 * (1 + math.sin(u * 13 + v * 9))
    if u > .82: z += .12 * math.sin((u - .82) / .18 * pi) * (1 + .2 * math.sin(v * 6))                   # thick fold where it's thrown back
    if u < .05: f = (.05 - u) / .05; z -= f * .38; x = BX0 - .05 - f * .05                                 # over the foot
    if v < .06: f = (.06 - v) / .06; z -= f * .42; y = BYa - .05 - f * .06 - .03 * math.sin(u * 17) * f         # over the near side (camera)
    if v > .94: f = (v - .94) / .06; z -= f * .3; y = BYb + .05 + f * .05
    return (x, y, max(z, .06))
S.grid(duv, 26, 22, DUV)
def runner(u, v):
    x, y, z = duv(.1 + u * .2, v)
    if v < .06: y -= .01
    elif v > .94: y += .01
    else: z += .01
    return (x, y, z)
S.grid(runner, 6, 22, RUNNER)
S.grid(lambda u, v: (lambda p: (p[0], p[1] - (.012 if v < .06 else 0), p[2] + (.012 if .06 <= v <= .94 else 0)))(duv(.29 + u * .02, v)), 1, 22, RUNB)
mark('bed_edge', (BX0 - .13, bcy, .6), (-1, 0, 0), 'sit on the foot end facing the TV, seat height 0.6')
mark('bed_side', (1.5, BYa - .12, .6), (0, -1, 0), 'sit on the near side facing the camera, seat height 0.6')
mark('bed_lie', (2.2, bcy, .7), note='head on the pillows, lie along -x (body centre x 1.45, y 0.64)')
def bedside(y, phone=False):
    with S.at(HX - .25, y, 0):
        S.box((.42, .4, .5), (0, 0, .25), OAK, bev=.012); S.box((.38, .012, .16), (0, -.2, .38), OAKD, bev=.004); S.box((.12, .02, .02), (0, -.21, .38), CHROME, bev=.005)
        S.box((.38, .012, .2), (0, -.2, .13), OAKD, bev=.004)
        S.cyl(.07, .03, (.05, .02, .515), CHROME, seg=16); S.lathe([(.03, 0), (.045, .1), (.03, .2), (.012, .22), (.012, .3)], (.05, .02, .53), mat('lampb', '#2ec0c4', wear='#a0f0f0', wearamt=.3), 16)
        S.lathe([(.16, 0), (.11, .2), (0, .2)], (.05, .02, .78), SHADE, 22)
        S.group('glowlamp'); S.sph(.05, (.05, .02, .84), BULB, seg=10); S.group('bed')
        with S.at(-.1, .02, .5):   # socket panel on the wall behind with a USB charger
            S.box((.14, .02, .09), (.3, .02, .02) if False else (.0, .2, -.05), WHITE, bev=.006) if False else None
        if phone:   # hotel desk phone
            with S.at(-.08, .06, .5, rz=.3): S.box((.16, .2, .06), (0, 0, .03), WHITE, bev=.015, taper=.85); S.box((.05, .2, .04), (.0, -.0, .08), WHITE, bev=.015); S.box((.06, .07, .005), (.03, -.04, .062), GREY, bev=0)
bedside(BYa - .35); bedside(BYb + .35, phone=True)
S.box((.02, .12, .08), (HX - .012, BYa - .3, .58), WHITE, bev=.006); S.box((.012, .03, .015), (HX - .025, BYa - .32, .58), BLACK, bev=0, seg=1)     # wall socket + USB
S.pipe([(HX - .03, BYa - .33, .57), (HX - .1, BYa - .3, .52), (HX - .2, BYa - .1, .58), (2.1, BYa + .05, .66), (1.6, BYa + .22, .7), (1.3, BYa + .32, .71)], .005, WHITE, seg=6, fil=.12)   # phone charger cable onto the duvet
S.box((.03, .012, .012), (1.28, BYa + .33, .715), WHITE, bev=.004, rot=(0, 0, .3))
# framed abstract print above the headboard (invented)
with S.at(HX - .02, bcy, 1.95):
    S.box((.03, 1.1, .7), (0, 0, 0), BLACK, bev=.008); S.box((.03, 1.02, .62), (-.004, 0, 0), mat('printbg', '#fbf2dc', 'flat', grime=.05), bev=0)
    S.cyl(.18, .03, (-.01, -.22, .06), mat('pr1', '#f0583e', 'flat', grime=0), 'x', 24, bev=0); S.box((.03, .5, .1), (-.012, .18, -.12), mat('pr2', '#17b3a6', 'flat', grime=0), bev=0, rot=(.3, 0, 0))
    S.box((.03, .14, .42), (-.014, .32, .05), mat('pr3', '#f4c23a', 'flat', grime=0), bev=0); S.cyl(.07, .03, (-.016, -.02, -.18), mat('pr4', '#2a3a8a', 'flat', grime=0), 'x', 18, bev=0)
# snacks and takeaway on the bed: crisp packets, a burger box, fries, an energy drink
def crisps(x, y, z, k, a=0, tilt=0):
    with S.at(x, y, z, rz=a, ry=tilt):
        S.box((.17, .22, .045), (0, 0, .025), SNK[k % 5], bev=.02, seg=3)
        for sy in (-1, 1): S.box((.17, .025, .008), (0, sy * .12, .02), SNK[k % 5], bev=.003, seg=1)
        S.box((.11, .08, .004), (0, .01, .049), SNK[(k + 2) % 5], bev=.002, seg=1); S.cyl(.03, .004, (0, -.05, .049), mat('snkw', '#fbf6e8', 'flat', grime=0), seg=12, bev=0)
crisps(.95, 2.3, .69, 0, .4); crisps(1.25, 2.55, .7, 1, -.6, .2)
with S.at(.82, 1.75, .68, rz=.5):    # open polystyrene burger box with fries
    S.box((.16, .16, .05), (0, 0, .025), BOXW, bev=.012); S.box((.16, .02, .16), (0, .09, .09), BOXW, bev=.01, rot=(-.4, 0, 0))
    S.cyl(.055, .04, (0, -.01, .06), FOOD, seg=14, bev=.012)
    S.box((.07, .05, .08), (.15, -.06, .04), RED, bev=.008); [S.box((.008, .008, .07), (.13 + q * .012, -.06 + J(.015), .1), FRY, bev=0, seg=1, rot=(J(.3), J(.3), 0)) for q in range(5)]

# =============================================================== DESK along the left wall: HERO TV + stick, kettle tray, hairdryer, room card, mirror
S.group('desk')
QX0, QX1, QY0, QY1, TOP = -HX, -2.08, .8, 3.2, .72
qcx, qcy = (QX0 + QX1) / 2, (QY0 + QY1) / 2
S.box((QX1 - QX0, QY1 - QY0, .035), (qcx, qcy, TOP - .0175), OAK, bev=.008)
S.box((.02, QY1 - QY0, .035), (QX1 + .005, qcy, TOP - .0175), OAKD, bev=.006)
for y in (QY0 + .02, QY1 - .02): S.box((QX1 - QX0 - .02, .03, TOP - .035), (qcx, y, (TOP - .035) / 2), OAK, bev=.006)
S.box((QX1 - QX0 - .04, .6, TOP - .1), (qcx, QY1 - .34, (TOP - .1) / 2 + .02), OAK, bev=.008)                 # drawer column under the kettle
for q in range(3): S.box((.012, .56, .18), (QX1 - .008, QY1 - .34, .1 + q * .2), OAKD, bev=.004); S.box((.02, .1, .02), (QX1 - .002, QY1 - .34, .17 + q * .2), CHROME, bev=.005)
S.box((.02, QY1 - QY0 - .7, .1), (QX0 + .04, qcy - .3, TOP - .1), OAK, bev=.004)
TV_A = 1.222    # screen normal (0.94, -0.34): faces the bed, a little toward the camera
with S.at(-2.31, 2.1, TOP, rz=TV_A):
    TW, TH = .8, .46
    S.box((.34, .2, .016), (0, .02, .008), BLACK, bev=.006); S.box((.07, .035, .12), (0, .06, .07), BLACK, bev=.01)
    S.box((TW, .04, TH), (0, .05, .12 + TH / 2), BLACK, bev=.01); S.box((TW - .3, .03, TH - .12), (0, .085, .12 + TH / 2), PLAS, bev=.02)
    S.box((TW - .02, .004, TH - .02), (0, .029, .12 + TH / 2), SCR, bev=0, seg=1)
    S.box((.03, .003, .006), (.0, .029, .124), mat('tvled', '#ff3a2a', 'flat', grime=0), bev=0, seg=1)
    mark('tv_screen', (0, .028, .12 + TH / 2), (0, -1, 0), f'{TW - .02:.2f} w x {TH - .02:.2f} h')
    with S.at(-TW / 2, .055, .2):    # streaming stick in an HDMI port on the near side edge, its power lead looping down behind
        S.box((.016, .03, .02), (-.006, 0, 0), BLACK, bev=.003)
        S.box((.1, .028, .014), (-.06, 0, 0), mat('stick', '#1a1a22', wear='#5a5a6a', wearamt=.4, var=.05), bev=.006)
        S.box((.03, .029, .004), (-.08, 0, .008), mat('stickc', '#e8502a', 'flat', grime=0), bev=0, seg=1)
        S.sph(.003, (-.11, -.012, .0), mat('stickl', '#ffffff', 'flat', grime=0), seg=6)
        S.pipe([(-.11, 0, 0), (-.14, .02, -.02), (-.12, .05, -.08), (-.02, .1, -.2)], .003, BLACK, seg=5, fil=.03)
        mark('stick', (-.06, 0, 0), note='streaming stick, sticks out of the TV toward +z')
with S.at(-2.18, 1.62, TOP, rz=.25):   # remote
    S.box((.05, .17, .018), (0, 0, .009), BLACK, bev=.007)
    for q in range(4):
        for p in range(3): S.box((.009, .009, .004), (-.014 + p * .014, -.04 + q * .018, .019), PLAS, bev=.002, seg=1)
    S.cyl(.009, .004, (0, -.065, .019), RED, seg=8, bev=0); S.cyl(.016, .004, (0, .04, .019), GREY, seg=12, bev=0)
    mark('remote', (0, 0, .018))
with S.at(-2.42, 1.4, TOP, rz=-.3):    # laminated room-info tent card (invented hotel info)
    for sy in (-1, 1): S.box((.14, .004, .2), (0, sy * .03, .095), mat('rcard', '#17b3a6', 'flat', grime=.05), bev=.002, rot=(sy * .3, 0, 0))
    S.box((.12, .003, .04), (0, -.064, .15), TRIM, bev=0, rot=(-.3, 0, 0)); S.text('WIFI', .025, (0, -.07, .15), INK, rot=(pi / 2 - .3, 0, 0))
    for q in range(4): S.box((.1, .003, .006), (0, -.064 + q * .006, .1 - q * .02), TRIM, bev=0, seg=1, rot=(-.3, 0, 0))
with S.at(-2.3, 1.05, TOP, rz=.7):     # hairdryer lying on the desk, its curly lead
    S.cyl(.045, .2, (0, 0, .045), BLACK, 'y', 16, bev=.015); S.cyl(.05, .03, (0, .11, .045), PLAS, 'y', 16, bev=.008)
    S.box((.04, .05, .15), (0, -.05, .05), BLACK, bev=.015, rot=(-1.3, 0, 0)) if False else S.box((.04, .14, .05), (0, -.12, .02), BLACK, bev=.015, rot=(.0, 0, 0))
    S.pipe([(0, -.19, .02), (.04, -.24, .01), (.1, -.22, .005), (.15, -.3, .005)], .006, BLACK, seg=5, fil=.03)
with S.at(-2.33, 2.92, TOP):            # kettle tray: kettle, two mugs, a sachet caddy, milk pots, biscuits
    S.box((.42, .42, .015), (0, 0, .008), mat('tray', '#2a2c38', wear='#6a6e80', wearamt=.3), bev=.006)
    with S.at(.0, .1, .015):
        S.cyl(.08, .02, (0, 0, .01), BLACK, seg=16); S.lathe([(.0, .02), (.075, .02), (.085, .06), (.08, .2), (.06, .22), (0, .22)], (0, 0, 0), WHITE, 18)
        S.box((.04, .03, .15), (.08, 0, .14), WHITE, bev=.012); S.box((.05, .04, .03), (-.085, 0, .18), WHITE, bev=.01, rot=(0, -.4, 0))
        S.cyl(.03, .01, (0, 0, .225), GREY, seg=10)
    for k, (x, y) in enumerate(((.12, -.1), (-.02, -.13))):
        with S.at(x, y, .015):
            S.lathe([(0, 0), (.04, 0), (.045, .09), (.04, .09), (.036, .01), (0, .01)], (0, 0, 0), (TEAL, PURP)[k], 14)
            S.pipe([(.043, 0, .07), (.07, 0, .065), (.07, 0, .03), (.042, 0, .025)], .006, (TEAL, PURP)[k], seg=6, fil=.015)
    with S.at(-.13, -.1, .015):
        S.box((.1, .1, .07), (0, 0, .035), WHITE, bev=.008)
        for q in range(6): S.box((.025, .006, .05 + .015 * (q % 2)), (-.03 + (q % 3) * .03, -.02 + (q // 3) * .03, .08), SNK[q % 5], bev=.002, rot=(J(.15), 0, 0))
    for q in range(3): S.cyl(.014, .02, (.15, .1 + q * .035, .025), WHITE, seg=10)
    S.box((.08, .05, .02), (-.12, .08, .025), RED, bev=.008)
S.box((.03, .7, .85), (-HX + .015, 1.3, 1.55), WHITE, bev=.01); S.box((.005, .64, .79), (-HX + .033, 1.3, 1.55), MIRR, bev=0)   # mirror above the desk
for q in range(2): S.box((.006, .06 + q * .04, .9), (-HX + .036, 1.15 + q * .25, 1.55), MIRRH, bev=0, rot=(-.6, 0, 0))
S.box((.03, .12, .08), (-HX + .015, 2.5, .95), WHITE, bev=.006); S.pipe([(-HX + .03, 2.5, .93), (-HX + .06, 2.45, .8), (-HX + .09, 2.3, .72)], .004, BLACK, seg=5, fil=.05)   # TV socket
with S.at(-2.35, 2.92 - .55, TOP):   # takeaway noodle carton and an energy drink on the desk
    S.box((.1, .08, .11), (0, 0, .055), BOXW, bev=.006, taper=1.25); S.pipe([(-.05, 0, .12), (0, 0, .17), (.05, 0, .12)], .002, ALU, seg=4, fil=.03)
    S.box((.006, .14, .006), (.02, .02, .14), OAKD, bev=0, rot=(.4, .2, 0)); S.box((.006, .14, .006), (.03, .02, .14), OAKD, bev=0, rot=(.45, .1, 0))
def can(x, y, z, k, tilt=0, rz=0):
    with S.at(x, y, z, rx=tilt, rz=rz):
        S.lathe([(0, 0), (.028, 0), (.031, .01), (.031, .14), (.026, .155), (0, .155)], (0, 0, 0), CANS[k % 5], 16)
        S.cyl(.026, .003, (0, 0, .156), CANL, seg=12, bev=0); S.box((.03, .004, .08), (0, -.031, .075), (YEL, CANL, YEL, CANS[4], CANS[0])[k % 5], bev=0, seg=1)
can(-2.18, 2.55, TOP, 1); can(-2.2, 1.25, TOP, 0)
# desk chair: wooden legs, purple seat, sitter faces mostly -x (toward the desk)
def chair(x, y, rz):
    with S.at(x, y, 0, rz=rz):
        for sx in (-1, 1):
            for sy in (-1, 1): S.box((.035, .035, .45), (sx * .2, sy * .19, .225), OAKD, bev=.008, rot=(sy * -.06, sx * .06, 0))
        S.box((.46, .44, .06), (0, 0, .44), OAK, bev=.012); S.box((.46, .44, .05), (0, -.01, .48), SEAT, bev=.022, seg=3)
        for sx in (-1, 1): S.box((.035, .035, .45), (sx * .2, .2, .7), OAKD, bev=.008, rot=(-.1, 0, 0))
        S.box((.46, .06, .26), (0, .23, .82), SEAT, bev=.025, seg=3, rot=(-.1, 0, 0))
        mark('desk_chair', (0, 0, .47), (0, -1, 0), 'seat top')
chair(-1.72, 1.3, -1.32)
# armchair by the window (coral), facing front-right
with S.at(-2.05, 3.85, 0, rz=pi / 4):
    for sx in (-1, 1):
        for sy in (-1, 1): S.cyl(.02, .1, (sx * .3, sy * .3, .05), OAKD, seg=8, r2=.014)
    S.box((.78, .74, .26), (0, 0, .23), ARMD, bev=.04, seg=3); S.box((.6, .62, .1), (0, -.04, .4), ARM, bev=.05, seg=3)
    for sx in (-1, 1): S.box((.12, .74, .3), (sx * .33, 0, .5), ARM, bev=.05, seg=3)
    S.box((.78, .16, .48), (0, .31, .66), ARM, bev=.06, seg=3, rot=(-.12, 0, 0))
    S.box((.34, .1, .3), (.12, .18, .6), CUSH, bev=.06, seg=3, rot=(-.4, 0, .2))
    mark('armchair', (0, 0, .44), (0, -1, 0), 'seat top')
    with S.at(-.1, -.05, .45, rz=.5):    # a carrier bag of snacks on the seat
        S.box((.22, .12, .24), (0, 0, .12), mat('clbag', '#f6f2e8', 'cloth', var=.05), bev=.04, seg=3, taper=1.1); crisps(.05, .02, .27, 2, .3, .5)
# bin under the desk, with cans
with S.at(-2.3, .95, 0) if False else S.at(-2.25, 2.2, 0):
    S.lathe([(0, 0), (.13, 0), (.15, .32), (.14, .32), (.12, .02), (0, .02)], (0, 0, 0), GREY, 18)
    can(.02, .0, .2, 2, tilt=.7); can(-.05, .04, .22, 3, tilt=-.5)

# =============================================================== PROPS: luggage bench + backpack, hanging rail, floor clutter
S.group('props')
with S.at(.6, D - .22, 0):     # luggage bench against the back wall
    S.box((.8, .38, .04), (0, 0, .43), OAK, bev=.01)
    for q in range(4): S.box((.8, .02, .015), (0, -.15 + q * .1, .455), OAKD, bev=.004, seg=1)
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.04, .04, .41), (sx * .36, sy * .16, .205), CHROME, bev=.008)
    S.box((.76, .03, .03), (0, .0, .1), CHROME, bev=.006)
    with S.at(-.1, -.02, .45, rz=.15):     # open backpack, clothes spilling out
        S.box((.36, .22, .4), (0, 0, .2), PACK, bev=.07, seg=3); S.box((.3, .06, .2), (0, -.13, .12), PACK2, bev=.03)
        S.box((.32, .06, .22), (0, -.2, .43), PACK, bev=.03, rot=(-1.1, 0, 0))     # flap thrown open
        S.pipe([(-.12, .11, .38), (-.14, .2, .2), (-.1, .14, .02)], .018, PACK2, seg=6, fil=.08); S.pipe([(.12, .11, .38), (.14, .2, .2), (.1, .14, .02)], .018, PACK2, seg=6, fil=.08)
        S.grid(lambda u, v: (-.16 + u * .32, -.08 + v * .2, .38 + .05 * math.sin(u * pi) * math.sin(v * pi) + .02 * math.sin(u * 9)), 8, 6, HOOD)
        S.grid(lambda u, v: (.18 + u * .22, -.12 + v * .2, max(.0, .38 - u * .36) + .02 * math.sin(v * 7)), 6, 5, TEE)
    S.box((.07, .1, .02), (.3, 0, .46), mat('chg', '#f4f4ee', var=.04), bev=.01)
with S.at(.6, D - .1, 1.82):    # open hanging rail with hangers and a hoodie
    for sx in (-1, 1): S.box((.03, .2, .05), (sx * .42, 0, 0), CHROME, bev=.008)
    S.cyl(.012, .86, (0, -.1, 0), CHROME, 'x', 8)
    for k in range(4): S.pipe([(-.3 + k * .14, -.1, .0), (-.3 + k * .14, -.1, -.05), (-.3 + k * .14 - .0, -.25, -.16) if False else (-.3 + k * .14, -.1, -.06)], .004, OAKD, seg=4, fil=0); S.box((.02, .36, .02), (-.3 + k * .14, -.1, -.14), OAKD, bev=.006, rot=(0, 0, pi / 2)) if False else S.box((.02, .02, .02), (-.3 + k * .14, -.1, -.08), OAKD, bev=.006)
    S.grid(lambda u, v: (.15 + (u - .5) * .4 * (1 - .2 * v), -.11 - .04 * math.sin(u * pi), -.08 - v * .62), 8, 6, mat('clhood2', '#e8502a', 'cloth', var=.1))
    for sx in (-1, 1): S.pipe([(.15 + sx * .17, -.12, -.12), (.15 + sx * .24, -.13, -.4), (.15 + sx * .2, -.12, -.62)], .04, mat('clhood2', '#e8502a', 'cloth', var=.1), seg=8, fil=.1)
    S.sph(.1, (.15, -.06, -.06), mat('clhood2', '#e8502a', 'cloth', var=.1), sc=(1.1, .6, .7), seg=10); S.box((.24, .01, .1), (.15, -.155, -.45), mat('clhood3', '#f4f4ee', 'cloth', var=.05), bev=.004)
    S.box((.3, .3, .02), (-.1, -.1, .25), OAK, bev=.01); S.box((.26, .26, .03), (-.1, -.1, .28), mat('clspare', '#f4f6fa', 'cloth', var=.05), bev=.012)    # shelf with a spare blanket
# floor clutter: cans by the bed foot, trainers, a sock, a hoodie on the floor, a pizza box by the desk chair
for k, (x, y, t) in enumerate(((.25, 2.1, 0), (.3, 2.3, pi / 2), (.18, 2.45, 0), (-.05, 3.1, pi / 2))): can(x, y, .02, k + 1, tilt=t, rz=J(pi)) if t else can(x, y, .02, k + 1)
for k, (x, y, a) in enumerate(((.15, 1.0, .4), (.4, .85, -.2))):     # trainers
    with S.at(x, y, 0, rz=a): S.box((.11, .29, .08), (0, 0, .055), WHITE, bev=.035, seg=3); S.box((.115, .295, .03), (0, 0, .025), CARC[1], bev=.01); S.box((.09, .12, .05), (0, -.06, .1), WHITE, bev=.02)
def heap(x, y, s, m, seed, z0=.02):
    rr = random.Random(seed); ph = [rr.uniform(0, 6) for _ in range(4)]
    S.grid(lambda u, v: (x + (u - .5) * s * (1 + .2 * math.sin(v * 5 + ph[0])), y + (v - .5) * s * .8 * (1 + .2 * math.sin(u * 4 + ph[1])),
                         z0 + max(0, .06 * math.sin(u * pi) * math.sin(v * pi) + .025 * math.sin(u * 9 + ph[2]) * math.sin(v * 7 + ph[3]))), 10, 8, m)
heap(-.9, 3.6, .45, mat('cltee2', '#f4c23a', 'cloth', var=.1), 2); heap(.9, .55, .14, SOCK, 4)
with S.at(-1.1, .7, .02, rz=.3):    # pizza box (generic, no brand) on the floor
    S.box((.4, .4, .045), (0, 0, .023), CARD, bev=.006); S.box((.3, .3, .002), (0, 0, .047), mat('pzpr', '#e63a32', 'flat', grime=.05), bev=0, seg=1)
    S.text('HOT', .07, (0, 0, .049), TRIM, rot=(0, 0, 0))
crisps(-.35, 1.0, .03, 3, 1.2)
with S.at(-.6, .45, 0): S.lathe([(0, 0), (.04, 0), (.04, .2), (.015, .25), (.015, .28), (0, .28)], (0, 0, 0), mat('bott', '#5ad0f0', 'flat', grime=0), 12)   # water bottle
# a pot plant by the window (plastic hotel plant)
with S.at(-.0, D - .35, 0) if False else S.at(.15, D - .3, 0):
    S.lathe([(0, 0), (.1, 0), (.13, .25), (0, .25)], (0, 0, 0), POTT, 14)
    for q in range(8): S.box((.03, .02, .4), (J(.06), J(.06), .45), LEAF, bev=.01, rot=(J(.5), J(.5), q))

# =============================================================== LIGHT: warm lamps, bright front keys, cool night + police blue through the window
world('#c8d0f0', .45)
area((-1.5, -4.8, 5.0), (0, 2.0, 1.1), 2.4, 430, '#fff0dc'); area((4.4, -3.2, 2.6), (0, 2.0, 1.2), 2.5, 140, '#e8ecff'); area((-4.4, -2.6, 2.2), (0, 2.0, 1.2), 2.0, 95, '#ffe8f0')
area((-.3, 2.4, H - .1), (-.3, 2.4, 0), .9, 70, '#fff2dc')                          # ceiling light
for y in (BYa - .35, BYb + .35): area((HX - .2, y + .02, .82), (HX - .9, y, .3), .35, 22, '#ffd89a')   # bedside lamps
area((-2.0, 2.0, 1.1), (.5, 2.4, .7), .7, 30, '#5a9cff')                            # TV glow onto the bed
area((HX + 1.0, 1.1, H - .12), (HX + 1.0, 1.1, 0), 1.0, 150, '#f4faff'); area((HX + .5, .6, 1.4), (HX - 1.0, 1.0, .6), .5, 25, '#eaf4ff')   # bright bathroom
area((-.75, D + 2.0, 1.6), (-.75, D - 1.5, 1.2), 1.2, 60, '#4a6cff')                # police blue through the window
area((-1.3, D + 2.6, 2.0), (-1.3, D + 3.4, .5), 1.4, 90, '#4a6cff'); area((-1.3, D + 4.5, 2.2), (0, WY, 2), 2.0, 250, '#3a5cff')
area((1.85, D + 1.4, 2.2), (1.85, D - 1.0, .8), .9, 30, '#ffe4b0')                 # walkway lamp light in through the door
area((0, D + 10, 9), (0, D + 10, 0), 14, 2600, '#7f96ff'); area((0, WY - 4, 3), (0, WY, 3), 10, 900, '#9ab0ff')   # night sky, light on the far wing
for x in (-4.0, 2.6, -9, 8): area((x + .8, D + 8.5, GZ + 5.6), (x + .8, D + 8.5, 0), 1.2, 260, '#ffcf8a')
area((0, D + 3.0, 3.0), (0, D + 3.0, 0), 6, 220, '#a0b4ff')
area((0, 2.0, H + 1.6), (0, 2.0, H), 4, 140, '#fff4e4')
VIEWS = {'wide': ((0, -9.4, 2.2), (0, 2.2, 1.2), 6.4), 'high': ((0, -8.0, 5.4), (0, 2.4, .8), 6.8),
         'bed': ((-1.4, -.3, 1.45), (1.5, 2.1, .7), 2.4), 'tv': ((.2, .6, 1.25), (-2.3, 2.1, 1.0), 1.5),
         'window': ((-.6, 1.0, 1.5), (-.75, D, 1.4), 2.4), 'door': ((.4, .6, 1.5), (1.9, D, 1.1), 2.4), 'bath': ((.6, -.6, 1.4), (HX + 1, 1.3, 1.1), 2.2)}
ATLAS = {'a': ['shell', 'metal', 'door', 'bath'], 'b': ['wall', 'bed'], 'c': ['desk', 'props'], 'e': ['far']}
EYES = [(x, y, z) for x in (-2.6, -1.3, 0, 1.3, 2.6) for y in (-6.5, -2.5) for z in (.6, 1.5, 2.4, 5.0)] + \
       [(x, y, z) for x in (-1.3, -.4, .5, 1.2, 1.9) for y in (.3, 1.2, 2.1, 3.0, 3.8) for z in (.9, 1.3, 1.7)] + \
       [(-1, -1, 6.0), (1, -1, 6.0), (0, -1.6, -.12), (-1.5, -1.3, -.15), (1.5, -1.3, -.15), (1.85, D + .6, 1.5), (HX + .7, .6, 1.4)]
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
SMALL = ('e',)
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
bset.main(S, VIEWS, 'hotelroom', ATLAS, EYES)
