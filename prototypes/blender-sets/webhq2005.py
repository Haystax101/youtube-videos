"""The engineering floor of a giant social-network start-up in 2005, at night, in a panic (a worm has spread to a million profiles),
cut open at the front: an open-plan office with two rows of white desks (two blocks of two desks each side of a central aisle,
angled a little toward the camera) with beige CRT monitors, beige keyboards, desk phones, coffee mugs, takeaway cartons,
energy-drink cans, sticky notes, desk toys and cables; office chairs (no armrests); a big projector screen on the purple back wall
(plain white face for live content) with the projector hanging from the ceiling; beside it a big red EMERGENCY POWER switch box
on the wall (the lever is NOT baked: the page draws it so the boss can pull it) and a glass wall into the server room (racks of
blinking lights, a red beacon over the open glass door); big windows on the left wall onto a night city skyline; an orange right
wall with a whiteboard of invented scribbled diagrams, a pinboard of invented printouts and a clock at 3:10; a foosball table, a
beanbag, a water cooler and plants; exposed ducts, steel beams, cable trays and hanging strip lights under a dark ceiling;
carpet tiles with a teal aisle stripe. No real brands or logos anywhere: all text is invented and generic.

  /tmp/bpyv/bin/python webhq2005.py -- preview /tmp/hq.png wide,desks,screen,server,window 45 12
  /tmp/bpyv/bin/python webhq2005.py -- bake /tmp/bk_hq 2048 1024 22 ; python3 pack.py /tmp/bk_hq sets/webhq2005

Baked 30 Dec 2026 at 2048 1024 22 in 1193 s (shared 4-core container). All original geometry, no pack models: no credits owed.

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; room x -3.8..3.8, floor y 0, back wall face z -5.5,
ceiling underside y 2.8 from z -0.9 back, beams/ducts/strip lights hang down to y ~2.3). Facings are unit vectors in x/z. A preview prints every MARK.
  wall_screen      centre (-1.25, 1.62, -5.453), 2.50 w x 1.40 h, faces +z; plain white face: put the live traffic graph / SITE OFFLINE plane at z -5.445
                   (projector hangs from the ceiling at (-1.25, 2.27, -3.25); speakers either side; MOVE FAST painted above at y 2.6)
  power switch     steel box front centre (0.62, 1.30, -5.35), 0.34 w x 0.5 h, faces +z, on a yellow/black hazard board 0.62 x 0.8;
                   red lever hub on the box's right side: PIVOT (0.845, 1.38, -5.42), axis +x. The LEVER IS NOT BAKED: the page draws a red arm
                   0.34 long (grip at (0.865, 1.72, -5.42) when ON, pointing up) and swings it about x down through +z to OFF (grip ~(0.865, 1.04, -5.42)).
                   Red beacon above it (glow mesh glow_redl_glowbeacon) at (0.62, 2.55, -5.40): flash / spin a light there.
  server door      opening x 1.3..2.2, y 0..2.1 in the glass wall at z -5.61; glass door open ~72 deg into the server room (leaf x 1.34..1.6,
                   z -5.7..-6.4); SERVER ROOM sign above, card reader + AUTHORISED STAFF ONLY beside it at x 2.3
  glass wall       x 1.0..3.8 at z -5.61 (open panes: frames, frit dots at y 1.12 / 1.52, faint glints); racks behind: front row x 2.1..3.33,
                   fronts at z -6.46 facing +z; back row x 1.25..3.74 at z -7.27; AC unit at x 3.5. Server room is decor: a person fits only in
                   x 1.6..2.1, z -5.8..-6.4 (just inside the door). LEDs: glow_ledg / glow_ledb / glow_leda / glow_redl _glowled0..3 (four meshes
                   per colour so the page can blink them out of phase). bakedset.js only knows bulb/bulbc/redl: ledg, ledb, leda load WARM WHITE
                   unless the page recolours them (e.g. ledg #3cff6a, ledb #3aa8ff, leda #ffb028).
  desks (top y 0.74, 1.03 x 0.72, sitter behind each desk facing the camera; L = left block, R = right, 1 = front row, 2 = back row,
         a = outer, b = aisle side).  desk top centre / CRT screen centre (0.32 w x 0.24 h, faces the sitter) / chair (seat top y 0.51, facing):
     L1a (-2.72, 0.74, -0.94)  screen (-2.999, 1.055, -0.858) faces (0.282, 0, -0.960)  chair (-2.84, 0, -1.56) faces (0.03, 0, 1.00)
     L1b (-1.68, 0.74, -1.06)  screen (-1.957, 1.055, -0.983) faces (0.282, 0, -0.960)  chair (-1.79, 0, -1.70) faces (0.17, 0, 0.99)
     R1b ( 1.68, 0.74, -1.06)  screen ( 1.957, 1.055, -0.983) faces (-0.282, 0, -0.960) chair ( 1.72, 0, -1.68) faces (-0.14, 0, 0.99)
     R1a ( 2.72, 0.74, -0.94)  screen ( 2.999, 1.055, -0.858) faces (-0.282, 0, -0.960) chair ( 2.76, 0, -1.59) faces (0.03, 0, 1.00)
     L2a (-2.72, 0.74, -2.39)  screen (-2.999, 1.055, -2.308) faces (0.282, 0, -0.960)  chair (-2.78, 0, -2.99) faces (0.10, 0, 0.99)
     L2b (-1.68, 0.74, -2.51)  screen (-1.957, 1.055, -2.433) faces (0.282, 0, -0.960)  chair (-1.72, 0, -3.17) faces (0.01, 0, 1.00)
     R2b ( 1.68, 0.74, -2.51)  screen ( 1.957, 1.055, -2.433) faces (-0.282, 0, -0.960) chair ( 1.73, 0, -3.14) faces (-0.22, 0, 0.98)
     R2a ( 2.72, 0.74, -2.39)  screen ( 2.999, 1.055, -2.308) faces (-0.282, 0, -0.960) chair ( 2.83, 0, -3.04) faces (0.05, 0, 1.00)
                   Each CRT stands at the block's OUTER end of its desk, so a seated face is clear from the front; screens face away from the
                   camera (a reverse shot over a sitter's shoulder sees them, and looks out through the open front: frame tight or add a backdrop).
                   Hero monitors: R1b, L1b, L2b (aisle side). Chairs have no armrests.
  floor            clear: central aisle x -0.95..0.95, z -0.4..-3.4 (teal stripe; a few flat papers on it); back area x -1.4..1.4, z -3.3..-5.35
                   (joins the aisle, 2.8 x 2.05), widening to x -2.55..2.95 for z -3.6..-5.3. Bins at (+-1.1, 0, -0.25).
                   stand spots: BOSS (0.75, 0, -4.95) at the switch (lever at their right hand; turn to +z to shout); engineers (-1.3, 0, -4.4) under the
                   screen, (-0.3, 0, -3.85) mid-floor, (1.85, 0, -4.45) by the server door
  window           left wall x -3.8, z -0.45..-5.15, y 0.8..2.5, four panes (third blind half down), faces +x; night skyline beyond (x -13..-66)
  whiteboard       right wall centre (3.745, 1.50, -1.40), 1.84 w x 1.04 h, faces -x; pinboard (3.75, 1.45, -3.35) 1.04 x 0.74; clock (3:10) above it
  props            foosball centre (-3.0, 0.84, -4.72) along the left wall (0.7 x 1.2, rods along x); water cooler (3.45, 0, -4.35); beanbag (3.3, 0, -0.45);
                   plants (-3.45, 0, -0.35), (3.5, 0, -5.15), (-3.5, 0, -3.6)
  avoid            above y 3.0 (dollhouse: slab top, open sides), the open front from any reverse angle (sky colour), x beyond +-3.8, and the
                   server room interior beyond the doorway. The city shows only through the windows; wide shots from far out see the sky above the slab.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
reset(); S = Set(); r = random.Random(2005); pi = math.pi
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
def face(fx, fy): return math.atan2(fx, -fy)       # rz that turns a part's local -y front toward (fx, fy)

# ---- palette: cool office white, purple back wall, orange right wall, teal accents, dark navy exposed ceiling
WALL = mat('wall', '#eef1f6', wear='#ffffff', wearamt=.25, grime=.3, var=.05); FEAT = mat('feat', '#6a3cd0', wear='#a07af0', wearamt=.25, grime=.25, var=.06)
ORW = mat('orw', '#f2762a', wear='#ffb070', wearamt=.25, grime=.25, var=.06); TEALW = mat('tealw', '#14b2aa', wear='#8af0e8', wearamt=.3, var=.05)
TRIM = mat('trim', '#fbfaf6', wear='#ffffff', wearamt=.3, var=.03); CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25); CONC = mat('conc', '#b9b2a6', 'concrete', var=.12)
CEIL = mat('ceil', '#2c3458', var=.06, grime=.2); BEAM = mat('beam', '#3a4470', wear='#7a86b8', wearamt=.3, var=.06)
CARP = mat('clcarp', '#3a4a72', 'cloth', var=.1, grime=.25); CARPB = mat('clcarpb', '#46598a', 'cloth', var=.1, grime=.2); CARPT = mat('clcarpt', '#18b6ae', 'cloth', var=.08, grime=.1)
CARPO = mat('clcarpo', '#f2762a', 'cloth', var=.08, grime=.1)
WHITE = mat('white', '#f3f4f2', wear='#c0c4c8', wearamt=.4, var=.04); OFFW = mat('offw', '#e8e4da', var=.05, grime=.3); ALU = mat('alu', '#c3cad3', wear='#f2f6fa', var=.07)
CHROME = mat('chrome', '#d8dee6', wear='#ffffff', wearamt=.5, var=.05); DALU = mat('dalu', '#6c7581', wear='#b0b8c2', var=.1)
BLACK = mat('black', '#25262c', wear='#6a6c74', wearamt=.4, var=.08); PLAS = mat('plas', '#3a3d46', wear='#7a7e88', wearamt=.3, var=.06); RUB = mat('rub', '#2e2f36', var=.14)
BEIGE = mat('beige', '#e2d8bc', wear='#f6f0dc', wearamt=.35, var=.05, grime=.4); BEIGED = mat('beiged', '#c4b896', wear='#e0d6b8', wearamt=.3, var=.06, grime=.4)
OAK = mat('oak', '#dba66a', 'wood', wear='#f4d09c', wearamt=.4, col2='#b07a44'); OAKD = mat('oakd', '#8d5a30', 'wood', wear='#c08a54', wearamt=.4, col2='#5f3a1e')
TOPW = mat('topw', '#f6f6f2', wear='#ffffff', wearamt=.3, var=.03, grime=.25)
SEATS = [mat('clseat%d' % i, c, 'cloth', var=.08) for i, c in enumerate(('#14b2aa', '#7a3cd8', '#f2762a', '#2a62d8'))]
PANS = [mat('pan%d' % i, c, wear='#ffffff', wearamt=.3, var=.05) for i, c in enumerate(('#f2762a', '#14b2aa', '#7a3cd8', '#f4c22a'))]
PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15); INK = mat('ink', '#1f2030', 'flat', grime=0); CARD = mat('card', '#d8b07a', 'concrete', wear='#f0d0a0', wearamt=.4, var=.1, grime=.25)
SCR = mat('scr', '#2457c8', 'flat', grime=0); SCRW = mat('scrw', '#f4f6fa', 'flat', grime=0); BOARD = mat('board', '#f8fafb', 'flat', grime=.1)
MK = [mat('mk%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#1f4fd8', '#e0261e', '#1e9a4a', '#1f2030'))]
STK = [mat('stk%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#ffe45a', '#ff9ed0', '#9ee8ff', '#b8f07a'))]
TEAL = mat('teal', '#17b3a6', wear='#7ae8dc', wearamt=.3, var=.05); PURP = mat('purp', '#8a3ad8', wear='#c8a0f4', wearamt=.3, var=.05)
YEL = mat('yel', '#f6c623', wear='#fff0b0', wearamt=.3); RED = mat('red', '#e63a32', wear='#ff9a8a', wearamt=.35); GRN = mat('grn', '#2ec05a', wear='#a0f0b0', wearamt=.3)
REDB = mat('redb', '#d8201c', wear='#ff8a7a', wearamt=.4, var=.05); HAZY = mat('hazy', '#f6c80f', 'flat', grime=.1); HAZK = mat('hazk', '#1c1c20', 'flat', grime=.1)
MUGS = [mat('mug%d' % i, c, wear='#ffffff', wearamt=.3, var=.04) for i, c in enumerate(('#e8392f', '#f4f4f0', '#2f6fd8', '#f2b51e', '#14b2aa', '#7a3cd8'))]
COFFEE = mat('coffee', '#3a2014', 'flat', grime=0)
CANS = [mat('can%d' % i, c, wear='#e8eef4', wearamt=.5, var=.05) for i, c in enumerate(('#2ad04a', '#f23a8a', '#1e6ef0', '#f4d21e', '#141418'))]
CANL = mat('canl', '#d8dee6', wear='#ffffff', wearamt=.5)
BOXW = mat('boxw', '#f6f2e8', var=.05, grime=.3); FOOD = mat('food', '#e8a03a', var=.12); NOOD = mat('nood', '#f2d48a', var=.1)
LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); LEAF2 = mat('leaf2', '#2d7a3c', var=.16, grime=.2); SOIL = mat('soil', '#4a3326', 'concrete', var=.2); POTT = mat('pott', '#f2762a', wear='#ffb070', wearamt=.4)
POTW = mat('potw', '#f2f2ee', wear='#ffffff', wearamt=.3)
CORK = mat('cork', '#c48a52', 'concrete', var=.22, grime=.25)
PINS = [mat('pin%d' % i, c, var=.05, grime=0) for i, c in enumerate(('#e8302a', '#2a62d8', '#f2c21e', '#2ec05a'))]
BAG = mat('clbag', '#f2762a', 'cloth', var=.1); BAGD = mat('clbagd', '#c85a1a', 'cloth', var=.1)
RACK = mat('rack', '#22252c', wear='#5a606c', wearamt=.4, var=.06); SRV = [mat('srv%d' % i, c, wear='#e8eef4', wearamt=.35, var=.05) for i, c in enumerate(('#9aa3b0', '#c3cad3', '#5c6470', '#d8dde4'))]
RFL = mat('rfl', '#c8ccd6', var=.05, grime=.3); RFL2 = mat('rfl2', '#b0b6c4', var=.05, grime=.3); SRVW = mat('srvw', '#2a3a6a', wear='#5a6a9a', wearamt=.3, var=.06)
CAB = [mat('cab%d' % i, c, var=.06, grime=.1) for i, c in enumerate(('#2a62d8', '#f2c21e', '#e8502a', '#2ec05a', '#9aa3b0'))]
SKY = mat('sky', '#1a1d5c', 'flat', grime=0); SKY2 = mat('sky2', '#4a2a86', 'flat', grime=0); SKY3 = mat('sky3', '#8a3a8a', 'flat', grime=0)
BLDS = [mat('bld%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#2a3470', '#35407e', '#1f2858', '#40357a', '#283c6c'))]
BLDT = mat('bldt', '#4a5aa0', 'flat', grime=0); DARKW = mat('darkw', '#151a40', 'flat', grime=0)
GRNL = mat('grnl', '#3cff7a', 'flat', grime=0); AMBL = mat('ambl', '#ffb23a', 'flat', grime=0)
WATER = mat('water', '#7ec8f0', 'flat', grime=0); FELT = mat('felt', '#1e9a4a', var=.1, grime=.2)
BULB = mat('bulb', '#fff0c4', glow=4); BULBC = mat('bulbc', '#eef6ff', glow=4); REDL = mat('redl', '#ff3a2a', glow=3)
LEDG = mat('ledg', '#3cff6a', glow=4); LEDB = mat('ledb', '#3aa8ff', glow=4); LEDA = mat('leda', '#ffb028', glow=4)
HX, D, H = 3.8, 5.5, 2.8
CY0 = .9                                   # ceiling slab starts here (open in front)
WT = .22
SX = 1.0                                   # back wall solid from -HX to SX, glass into the server room from SX to HX
DX0, DX1, DH = 1.3, 2.2, 2.1               # server room door opening in the glass wall
SD = D + WT + 2.5                          # server room back wall
SCX, SCZ, SCW, SCH = -1.25, 1.62, 2.5, 1.4  # projector screen centre x, z, size
PWX, PWZ = .62, 1.32                        # emergency power box centre x, z on the back wall
WY0, WY1, WZ0, WZ1 = .45, 5.15, .8, 2.5     # windows in the left wall

# =============================================================== SHELL: floor, carpet tiles, walls, ceiling
S.group('shell')
S.box((2 * HX + .5, SD + .4, .14), (0, SD / 2 + .1, -.07), CONC, bev=0)
S.box((2 * HX + .5, .04, .15), (0, .0, -.07), CUT, bev=.004)
S.box((2 * HX, D, .014), (0, D / 2, .007), CARP, bev=0)
for i in range(15):        # carpet tiles: two blues in a check, a teal aisle stripe, a few orange accent tiles
    for j in range(11):
        x = -HX + .25 + i * .5 + .003; y = .25 + j * .5
        if abs(x) < .3: m = CARPT
        elif (i * 7 + j * 3) % 11 == 0: m = CARPO
        elif (i + j) % 2: m = CARPB
        else: continue
        S.box((.494, .494, .004), (x, y, .016), m, bev=0, seg=1)
S.box((2 * HX + .3, .03, .025), (0, .015, .012), DALU, bev=.004)
# back wall: solid from the left wall to SX (purple), then the glass partition (frames in 'back')
S.box((SX + HX + .25, WT, 3.4), ((-HX - .25 + SX) / 2, D + WT / 2, 1.5), FEAT, bev=0)
S.box((HX + .25 - SX, WT, .38), ((SX + HX + .25) / 2, D + WT / 2, 2.98), WALL, bev=0)                       # header over the glass
# right wall (orange, white above the dado line)
S.box((.24, SD + .24, 3.4), (HX + .12, SD / 2, 1.5), WALL, bev=0)
S.box((.012, D - .02, 1.75), (HX - .006, D / 2, .875 + .1), ORW, bev=0)
S.box((.02, D - .02, .05), (HX - .012, D / 2, 1.85), TEALW, bev=.004)
# left wall with the windows
S.box((.24, D + .24, WZ0 + .2), (-(HX + .12), D / 2, (WZ0 - .2) / 2), WALL, bev=0)
S.box((.24, D + .24, 3.2 - WZ1), (-(HX + .12), D / 2, (WZ1 + 3.2) / 2), WALL, bev=0)
S.box((.24, WY0, WZ1 - WZ0), (-(HX + .12), WY0 / 2, (WZ0 + WZ1) / 2), WALL, bev=0)
S.box((.24, D + .24 - WY1, WZ1 - WZ0), (-(HX + .12), (WY1 + D + .24) / 2, (WZ0 + WZ1) / 2), WALL, bev=0)
for sx in (-1, 1):
    S.box((.25, .03, 3.4), (sx * (HX + .12), -.015, 1.5), CUT, bev=.004); S.box((.05, .035, 3.4), (sx * (HX + .03), -.02, 1.5), TRIM, bev=.004)
# skirting
S.box((SX + HX, .03, .1), ((SX - HX) / 2, D - .015, .05), TRIM, bev=.006)
S.box((.03, D, .1), (-(HX - .015), D / 2, .05), TRIM, bev=.006); S.box((.03, D, .1), (HX - .028, D / 2, .05), TRIM, bev=.006)
# ceiling slab in section, dark painted underside (exposed services hang below)
S.box((2 * HX + .5, SD - CY0 + .3, .16), (0, (SD + CY0) / 2 + .15, H + .08), CONC, bev=0)
S.box((2 * HX + .5, .03, .16), (0, CY0 - .015, H + .08), CUT, bev=.004)
S.box((2 * HX, D - CY0, .02), (0, (D + CY0) / 2, H - .01), CEIL, bev=0)

# =============================================================== CEILING SERVICES: beams, ducts, cable tray, strip lights, sprinklers, projector
S.group('ceil')
for y in (1.75, 3.35, 4.95):       # steel I-beams across the room
    S.box((2 * HX, .16, .03), (0, y, H - .035), BEAM, bev=.006); S.box((2 * HX, .02, .2), (0, y, H - .14), BEAM, bev=.004); S.box((2 * HX, .16, .03), (0, y, H - .255), BEAM, bev=.006)
DUX = -2.15
S.cyl(.2, D - CY0 - .1, (DUX, (D + CY0) / 2 + .05, H - .48), ALU, 'y', 28, bev=.01)        # big round supply duct along the room
for k in range(5): S.cyl(.212, .04, (DUX, CY0 + .45 + k * 1.0, H - .48), DALU, 'y', 28, bev=.006)
for k in range(3):     # round diffusers off the duct
    y = 1.35 + k * 1.5; S.cyl(.06, .1, (DUX, y, H - .7), ALU, seg=16); S.cyl(.16, .03, (DUX, y, H - .76), WHITE, seg=24); S.cyl(.12, .012, (DUX, y, H - .78), DALU, seg=24)
    for q in range(3): S.cyl(.14 - q * .035, .008, (DUX, y, H - .785 - q * .006), WHITE, seg=22, bev=0)
for y in (CY0 + .2, D - .1): S.cyl(.04, .3, (DUX, y, H - .2), DALU, seg=8)                  # hangers
S.box((2 * HX - .2, .5, .3), (0, 4.15, H - .32), ALU, bev=.012)                            # rectangular return duct across the back
for k in range(8): S.box((.04, .52, .32), (-HX + .5 + k * 1.0, 4.15, H - .32), DALU, bev=.006)
for k in range(3): S.box((.4, .02, .2), (-1.6 + k * 1.6, 3.89, H - .34), mat('grille', '#9aa3b0', var=.04), bev=.004); [S.box((.38, .012, .012), (-1.6 + k * 1.6, 3.882, H - .42 + q * .035), DALU, bev=0, seg=1) for q in range(5)]
TRX = 1.7
S.box((.34, D - CY0, .02), (TRX, (D + CY0) / 2, H - .22), DALU, bev=.004)                   # yellow cable tray with bundles
for sx in (-1, 1): S.box((.012, D - CY0, .07), (TRX + sx * .17, (D + CY0) / 2, H - .19), HAZY, bev=0)
for k, c in enumerate(CAB):
    S.pipe([(TRX - .12 + k * .06, CY0, H - .2), (TRX - .12 + k * .06, D + .4, H - .2)], .014, c, seg=6, fil=.12)
for k in range(9): S.cyl(.012, .2, (TRX + J(.1), CY0 + .3 + k * .5, H - .1), DALU, seg=6)
for (x, y) in [(-.6, 1.4), (.6, 2.8), (-.6, 4.0), (2.6, 1.4), (-3.0, 2.8), (3.0, 4.6), (-1.2, 5.2)]:     # sprinkler heads (red)
    S.pipe([(x, y, H - .02), (x, y, H - .13)], .01, REDB, seg=6); S.cyl(.02, .02, (x, y, H - .14), CHROME, seg=10); S.cyl(.028, .004, (x, y, H - .155), CHROME, seg=10, bev=0)
STRIPS = [(-2.2, 1.0), (2.2, 1.0), (-2.2, 2.5), (2.2, 2.5), (-1.2, 4.5), (1.2, 4.5)]
def strip(x, y, rz=0):    # hanging fluorescent fixture: wires, housing, two glowing tubes
    with S.at(x, y, H - .5, rz=rz):
        for sx in (-1, 1): S.pipe([(sx * .55, 0, .07), (sx * .55, 0, .5)], .003, DALU, seg=4); S.cyl(.02, .015, (sx * .55, 0, .49), DALU, seg=8)
        S.box((1.36, .2, .07), (0, 0, .035), WHITE, bev=.012); S.box((1.38, .025, .02), (0, -.1, .0), ALU, bev=.004); S.box((1.38, .025, .02), (0, .1, .0), ALU, bev=.004)
        for q in range(5): S.box((.012, .19, .012), (-.6 + q * .3, 0, -.006), ALU, bev=0, seg=1)
        S.group('glowstrip')
        for sy in (-1, 1): S.cyl(.016, 1.28, (0, sy * .05, -.012), BULBC, 'x', 10, bev=0)
        S.group('ceil')
for x, y in STRIPS: strip(x, y)
with S.at(SCX, 3.25, H):                   # ceiling projector aimed at the screen (lens toward +y)
    S.pipe([(0, 0, -.02), (0, 0, -.45)], .025, DALU, seg=8); S.box((.2, .2, .02), (0, 0, -.45), DALU, bev=.004)
    S.box((.36, .3, .12), (0, .0, -.53), WHITE, bev=.025); S.box((.34, .02, .1), (0, -.15, -.53), PLAS, bev=.006)
    for q in range(6): S.box((.005, .2, .06), (-.14 + q * .02, -.0, -.53), DALU, bev=0, seg=1) if False else S.box((.02, .006, .06), (.08 + q * .03 - .09, -.153, -.53), BLACK, bev=0, seg=1)
    S.cyl(.05, .05, (.09, .17, -.53), BLACK, 'y', 18, bev=.01); S.cyl(.038, .01, (.09, .2, -.53), mat('lens', '#9ad8ff', 'flat', grime=0), 'y', 18, bev=0)
    S.sph(.005, (-.12, .152, -.5), GRNL, seg=6)
    S.pipe([(-.1, 0, -.47), (-.15, -.05, -.3), (-.2, -.08, -.02)], .006, BLACK, seg=5, fil=.06)

# =============================================================== BACK WALL: projector screen, emergency power switch, glass wall + door into the server room
S.group('back')
with S.at(SCX, D, SCZ):                    # projector screen: black border, white face (plain, for live content)
    S.box((SCW + .12, .04, SCH + .12), (0, -.02, 0), BLACK, bev=.01)
    S.box((SCW, .006, SCH), (0, -.043, 0), SCRW, bev=0, seg=1)
    mark('wall_screen', (0, -.047, 0), (0, -1, 0), f'{SCW:.2f} w x {SCH:.2f} h, plain white face for the traffic graph / SITE OFFLINE')
    S.box((SCW + .3, .1, .1), (0, -.05, SCH / 2 + .14), WHITE, bev=.02)       # roller housing above
    for sx in (-1, 1): S.box((.04, .08, .08), (sx * (SCW / 2 + .13), -.04, SCH / 2 + .14), DALU, bev=.008)
    S.box((SCW + .02, .03, .03), (0, -.05, -SCH / 2 - .07), DALU, bev=.008)
    S.pipe([(SCW / 2 - .1, -.055, -SCH / 2 - .085), (SCW / 2 - .1, -.06, -SCH / 2 - .3)], .003, BLACK, seg=4); S.sph(.012, (SCW / 2 - .1, -.06, -SCH / 2 - .31), BLACK, seg=8)
# wall speakers each side of the screen
for sx in (-1, 1):
    with S.at(SCX + sx * (SCW / 2 + .35), D - .1, SCZ + .35):
        S.box((.2, .16, .3), (0, 0, 0), BLACK, bev=.02); S.cyl(.06, .01, (0, -.082, -.04), PLAS, 'y', 18, bev=.004); S.cyl(.03, .01, (0, -.082, .09), PLAS, 'y', 14, bev=.004)
        S.box((.06, .1, .03), (0, .04, .17), DALU, bev=.006)
# invented company slogan painted big above the screen
S.text('MOVE FAST', .16, (SCX, D - .004, 2.6), TRIM, font='impact', sp=1.1)
# EMERGENCY POWER switch box (hero prop): steel box with a hazard frame, labels; the lever is drawn live by the page
with S.at(PWX, D, PWZ):
    S.box((.62, .006, .8), (0, -.003, 0), HAZY, bev=0, seg=1)                   # hazard-striped backboard
    for q in range(12):
        t = -.62 + q * .12
        for (x0, z0, x1, z1) in ((t, -.4, t + .06, -.34), ):
            pass
    for q in range(-7, 8):    # black diagonal stripes on the frame (clipped to the border band by placing short pieces)
        for (bx, bz, w_, h_) in ((0, .37, .62, .06), (0, -.37, .62, .06), (.28, 0, .06, .8), (-.28, 0, .06, .8)):
            cx = bx + (q * .09 if w_ > .1 else 0); cz = bz + (q * .09 if h_ > .1 else 0)
            if abs(cx) > .3 or abs(cz) > .39: continue
            S.box((.022, .002, .075), (cx, -.0075, cz), HAZK, bev=0, seg=1, rot=(0, .785, 0))
    S.box((.46, .006, .64), (0, -.009, 0), mat('hzw', '#e8eaee', 'flat', grime=.1), bev=0, seg=1)
    S.box((.34, .14, .5), (0, -.08, -.02), mat('swg', '#8c96a6', wear='#d8dee6', wearamt=.5, var=.05), bev=.02)
    S.box((.3, .01, .44), (0, -.152, -.02), mat('swg2', '#a4aebc', wear='#e8eef4', wearamt=.4, var=.05), bev=.006)
    for sx in (-1, 1): S.box((.02, .02, .06), (sx * .12, -.16, -.02), DALU, bev=.004)        # door latches
    S.box((.26, .006, .1), (0, -.158, .14), REDB, bev=.002); S.text('EMERGENCY\nPOWER OFF', .032, (0, -.163, .14), TRIM, font='din', line=.95)
    S.box((.2, .006, .06), (0, -.158, -.17), mat('swy', '#f6c80f', 'flat', grime=.05), bev=.002); S.text('ALL SERVERS', .022, (0, -.163, -.17), INK, font='din')
    with S.at(.17, -.08, .06):     # lever hub on the right side of the box: red boss, ON / OFF labels on the side face
        S.cyl(.055, .03, (.015, 0, 0), REDB, 'x', 22, bev=.006); S.cyl(.025, .03, (.04, 0, 0), BLACK, 'x', 14, bev=.004)
        S.box((.003, .06, .03), (.002, .0, .1), GRN, bev=0, seg=1); S.text('ON', .02, (.004, 0, .1), TRIM, rot=(pi / 2, 0, pi / 2), font='din')
        S.box((.003, .06, .03), (.002, -.0, -.1), RED, bev=0, seg=1); S.text('OFF', .02, (.004, 0, -.1), TRIM, rot=(pi / 2, 0, pi / 2), font='din')
        mark('lever_pivot', (.055, 0, 0), (1, 0, 0), 'pivot axis = +x (the lever arm swings in the y/z plane: up = ON, swung down through +z = OFF)')
        mark('lever_grip_on', (.075, 0, .34), note='where the grip is when the lever stands up (ON): arm 0.34 long from the pivot')
    S.pipe([(-.1, -.08, .23), (-.1, -.08, .5), (-.1, -.05, H - PWZ - .05)], .025, DALU, seg=8, fil=.08)                  # conduit up to the ceiling
    S.box((.1, .03, .04), (-.1, -.07, .62), DALU, bev=.006); S.box((.1, .03, .04), (-.1, -.06, 1.1), DALU, bev=.006)
    mark('power_box', (0, -.15, -.02), (0, -1, 0), 'front of the steel box, 0.34 w x 0.5 h')
with S.at(PWX, D - .1, 2.5):    # red rotating beacon on a bracket above the switch (page can spin / flash a light here)
    S.box((.12, .2, .03), (0, .05, -.06), DALU, bev=.006); S.cyl(.07, .04, (0, 0, -.03), BLACK, seg=18)
    S.group('glowbeacon'); S.lathe([(.06, 0), (.062, .08), (.04, .12), (0, .13)], (0, 0, -.01), REDL, 18); S.group('back')
    mark('beacon', (0, 0, .05))
S.box((.5, .02, .34), (-.0, D - .012, 1.05), mat('fsign', '#f4f4ee', 'flat', grime=.05), bev=.004) if False else None
with S.at(.05, D - .012, 1.0):    # fire-exit style notice (invented): 'IN CASE OF EMERGENCY' and a pictogram
    S.box((.26, .01, .34), (0, 0, 0), mat('note', '#f4f4ee', 'flat', grime=.05), bev=.004); S.box((.24, .012, .07), (0, -.002, .12), RED, bev=0, seg=1)
    S.text('IN CASE OF\nEMERGENCY', .024, (0, -.01, .12), TRIM, font='din', line=.95)
    for q in range(5): S.box((.18 - q * .02, .012, .008), (0, -.002, .04 - q * .035), INK, bev=0, seg=1)
    S.box((.06, .012, .06), (.07, -.002, -.13), RED, bev=0, seg=1)
# glass partition: aluminium posts and rails, glass shown by its frit dots and two thin edge glints (the panes themselves are open)
GP = [SX, DX0, DX1, 2.95, HX]
with S.at(0, D + WT / 2, 0):
    for x in GP: S.box((.07, .12, H), (x if x < HX else HX - .035, 0, H / 2), ALU, bev=.01)
    S.box((HX - SX, .12, .08), ((SX + HX) / 2, 0, H - .04), ALU, bev=.01)
    for (a, b) in ((SX, DX0), (DX1, 2.95), (2.95, HX)):
        S.box((b - a, .08, .06), ((a + b) / 2, 0, .03), ALU, bev=.008)                       # bottom track
        n = int((b - a - .1) / .07)
        for q in range(n): S.box((.035, .006, .035), (a + .07 + q * .07, -.01, 1.12), mat('frit', '#bfe8ec', 'flat', grime=0), bev=0, seg=1)
        for q in range(n): S.box((.035, .006, .035), (a + .07 + q * .07, -.01, 1.52), mat('frit', '#bfe8ec', 'flat', grime=0), bev=0, seg=1) if q % 2 == 0 else None
        if b - a > .5:
            S.box((.012, .004, .7), (a + .25, -.012, 1.95), mat('glint', '#dff6ff', 'flat', grime=0), bev=0, seg=1, rot=(0, .5, 0))
            S.box((.006, .004, .45), (a + .33, -.012, 1.95), mat('glint', '#dff6ff', 'flat', grime=0), bev=0, seg=1, rot=(0, .5, 0))
    S.box((DX1 - DX0 + .14, .14, .1), ((DX0 + DX1) / 2, 0, DH + .05), ALU, bev=.01)             # door head
    with S.at((DX0 + DX1) / 2, -.075, DH + .3):      # SERVER ROOM sign over the door
        S.box((.62, .02, .16), (0, 0, 0), mat('srs', '#1f2030', 'flat', grime=0), bev=.006); S.text('SERVER ROOM', .06, (0, -.012, 0), mat('srt', '#ffffff', 'flat', grime=0), font='din')
    with S.at(DX1 + .1, -.07, 1.25):                # card reader beside the door (red LED)
        S.box((.07, .03, .11), (0, 0, 0), PLAS, bev=.008); S.box((.05, .01, .03), (0, -.016, -.02), BLACK, bev=0, seg=1); S.sph(.006, (0, -.017, .035), REDL, seg=6)
    with S.at(DX1 + .1, -.07, 1.55):
        S.box((.2, .006, .12), (0, 0, 0), mat('auth', '#f6c80f', 'flat', grime=.05), bev=.002); S.text('AUTHORISED\nSTAFF ONLY', .022, (0, -.005, 0), INK, font='din', line=.95)
    A = 1.25        # glass door leaf open ~72 deg into the server room, hinged at DX0
    with S.at(DX0 + .04, .05, 0, rz=A):
        LW = DX1 - DX0 - .08
        for z in (.05, DH - .06): S.box((LW, .05, .1), (LW / 2, 0, z), ALU, bev=.008)
        for x in (.03, LW - .03): S.box((.06, .05, DH - .02), (x, 0, DH / 2), ALU, bev=.008)
        for q in range(int(LW / .07)): S.box((.035, .006, .035), (.08 + q * .07, -.03, 1.12), mat('frit', '#bfe8ec', 'flat', grime=0), bev=0, seg=1)
        S.box((.012, .004, .6), (.2, -.03, 1.6), mat('glint', '#dff6ff', 'flat', grime=0), bev=0, seg=1, rot=(0, .5, 0))
        S.box((.03, .05, .7), (LW - .1, -.06, 1.05), CHROME, bev=.012)                          # pull handle
        S.pipe([(LW - .1, -.03, 1.35), (LW - .1, -.09, 1.35), (LW - .1, -.09, .75), (LW - .1, -.03, .75)], .014, CHROME, seg=8, fil=.04)
    mark('server_door', ((DX0 + DX1) / 2, 0, 0), (0, -1, 0), f'opening x {DX0}..{DX1}, {DH} h; glass door open ~72 deg into the server room')

# =============================================================== SERVER ROOM behind the glass: raised floor, racks with blinking lights
S.group('server')
SY0 = D + WT
S.box((HX - SX + .2, SD - SY0, .1), ((SX + HX) / 2, (SY0 + SD) / 2, .05 - .02), RFL2, bev=0)
for i in range(6):
    for j in range(5): S.box((.44, .44, .012), (SX + .25 + i * .47, SY0 + .25 + j * .5, .036), (RFL, RFL2)[(i + j) % 2], bev=.004, seg=1)
for i in range(3): S.box((.44, .44, .013), (SX + .25 + (2 + i) * .47, SY0 + .25 + 2 * .5, .037), mat('perf', '#8a92a2', var=.05), bev=.004, seg=1) if i != 1 else None
S.box((.24, SD - SY0 + .2, 3.2), (SX - .12, (SY0 + SD) / 2, 1.5), SRVW, bev=0)             # its left wall (behind the purple wall)
S.box((HX - SX + .4, .24, 3.2), ((SX + HX) / 2, SD + .12, 1.5), SRVW, bev=0)
S.box((HX - SX, SD - SY0, .02), ((SX + HX) / 2, (SY0 + SD) / 2, H - .01), mat('srvc', '#3a4470', var=.05), bev=0)
def rack(x, y, seed, h=2.0, w=.6, dep=.9):
    rr = random.Random(seed)
    with S.at(x, y, .042):
        S.box((w, dep, h), (0, dep / 2, h / 2), RACK, bev=.012)
        for sx in (-1, 1): S.box((.03, .02, h - .1), (sx * (w / 2 - .03), -.005, h / 2), DALU, bev=.004)
        z = .12; k = 0
        while z < h - .14:
            u = rr.choice((.045, .045, .09, .09, .135)); m = SRV[rr.randrange(4)]
            if rr.random() < .12: z += u; continue                     # a gap
            S.box((w - .08, .02, u - .006), (0, -.005, z + u / 2), m, bev=.004, seg=1)
            if u > .05: S.box((w - .2, .004, u - .03), (-.03, -.016, z + u / 2), mat('vent', '#3a3f4a', 'flat', grime=.1), bev=0, seg=1)
            S.box((.04, .004, .012), (-(w - .08) / 2 + .05, -.016, z + u / 2), BLACK, bev=0, seg=1)
            S.group('glowled%d' % (k % 4))
            for q in range(rr.randint(2, 5)):
                S.box((.012, .006, .01), ((w - .08) / 2 - .03 - q * .022, -.018, z + u / 2), (LEDG, LEDG, LEDB, LEDA, LEDG, REDL)[rr.randrange(6)], bev=0, seg=1)
            S.group('server'); z += u; k += 1
        S.box((w, .02, .08), (0, -.01, h - .06), PLAS, bev=.006)
        S.box((w + .02, dep + .02, .03), (0, dep / 2, h + .015), DALU, bev=.006)
for k, x in enumerate((2.4, 3.03)): rack(x, SY0 + .75, 10 + k)
for k, x in enumerate((1.55, 2.18, 2.81, 3.44)): rack(x, SY0 + 1.55, 20 + k, h=2.1, dep=.8)
rack(1.75 if False else 3.6, SY0 + .75, 31, h=1.4, w=.36, dep=.6) if False else None
mark('rack_front', (2.71, SY0 + .74, 1.0), (0, -1, 0), 'front row of racks x 2.1..3.33, fronts face the office')
with S.at(2.4, SY0 + .75, 2.06):     # cable bundles over the racks into the overhead tray
    S.box((2.4, .3, .02), (.2, .3, .6), DALU, bev=.004)
    for k, c in enumerate(CAB): S.pipe([(-1.2, .2 + k * .04, .6), (.6, .2 + k * .04, .6), (.75 + k * .05, .2 + k * .04, .35), (.75 + k * .05, .2 + k * .04, .02)], .012, c, seg=6, fil=.1)
with S.at(HX - .3, SY0 + .45, 0):    # air-conditioning unit, grille and a little status panel
    S.box((.5, .6, 1.9), (0, .3, .95), mat('crac', '#e8ecf0', wear='#ffffff', wearamt=.3, var=.04), bev=.02)
    for q in range(10): S.box((.4, .01, .02), (0, -.005, .3 + q * .1), DALU, bev=0, seg=1)
    S.box((.16, .01, .1), (0, -.006, 1.55), mat('crs', '#1a3a4a', 'flat', grime=0), bev=0, seg=1); S.box((.08, .006, .03), (0, -.012, 1.56), GRNL, bev=0, seg=1)
with S.at(1.25, SD - .02, 1.4):      # fire extinguisher + phone on the far wall
    S.box((.5, .01, .3), (0, 0, .6), mat('srvb', '#f4f4ee', 'flat', grime=.05), bev=.004); S.text('RACK MAP', .04, (0, -.008, .66), INK, font='din')
for q in range(3): S.box((.12, .006, .08), (1.12 + q * .13, SD - .03, 1.9), (LEDG, LEDA, REDL)[q] if False else CAB[q], bev=0, seg=1)
with S.at(SX + .2, SD - .2, 0):
    S.cyl(.08, .5, (0, 0, .35), REDB, seg=16, bev=.03); S.cyl(.03, .06, (0, 0, .63), BLACK, seg=10); S.pipe([(0, 0, .66), (.06, -.04, .7), (.1, -.08, .5)], .012, BLACK, seg=6, fil=.04)
S.group('glowsrv')
for y in (SY0 + .35, SY0 + 1.2, SY0 + 2.1): S.box((HX - SX - .5, .1, .02), ((SX + HX) / 2, y, H - .03), BULBC, bev=0)

# =============================================================== WINDOWS in the left wall + night city
S.group('back')
with S.at(-HX, 0, 0):
    n = 4; ys = [WY0 + (WY1 - WY0) * q / n for q in range(n + 1)]
    for y in ys: S.box((.12, .08, WZ1 - WZ0 + .08), (.0, y, (WZ0 + WZ1) / 2), DALU, bev=.01)
    for z in (WZ0, WZ1): S.box((.14, WY1 - WY0 + .08, .08), (.0, (WY0 + WY1) / 2, z), DALU, bev=.01)
    S.box((.26, WY1 - WY0 + .16, .04), (.1, (WY0 + WY1) / 2, WZ0 - .06), TRIM, bev=.01)                          # sill
    for k in range(n):       # roller blinds pulled most of the way up, one stuck half down
        y0, y1 = ys[k] + .05, ys[k + 1] - .05; down = .62 if k == 2 else .12
        S.cyl(.035, y1 - y0, (.1, (y0 + y1) / 2, WZ1 - .08), WHITE, 'y', 12)
        S.box((.008, y1 - y0 - .02, down), (.13, (y0 + y1) / 2, WZ1 - .1 - down / 2), mat('blind', '#e8eef4', var=.03, grime=.1), bev=0, seg=1)
        S.box((.02, y1 - y0 - .02, .025), (.13, (y0 + y1) / 2, WZ1 - .1 - down), DALU, bev=.004)
    mark('window', (0, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2), (1, 0, 0), f'left wall, y-depth {WY0}..{WY1}, height {WZ0}..{WZ1}')
S.group('far'); S.box = _box      # far city: plain boxes (no tiling)
S.box((.1, 260, 120), (-95, 40, 20), SKY, bev=0)
S.box((.1, 260, 18), (-94.8, 40, -2), SKY2, bev=0); S.box((.1, 260, 6), (-94.6, 40, -8), SKY3, bev=0)
S.box((180, 260, .1), (-60, 40, -45), mat('grnd', '#12153a', 'flat', grime=0), bev=0)
for k in range(84):
    ring = k % 7; x = -13 - ring * 7.5 - r.uniform(0, 4); y = -4 + (k // 7) * 3.6 + J(1.6)
    w = r.uniform(2.6, 5.5); d = r.uniform(3, 6)
    top = r.uniform(-9, 3) + ring * 1.6 + (r.uniform(6, 16) if k % 9 == 4 else 0); bot = -45
    m = BLDS[k % 5]
    S.box((d, w, top - bot), (x, y, (top + bot) / 2), m, bev=0)
    S.box((d + .25, w + .25, .3), (x, y, top + .15), BLDT, bev=0)
    if k % 4 == 0:     # rooftop mast with a red light
        S.cyl(.1, 2.4, (x, y, top + 1.2), DALU, seg=6); S.group('glowant'); S.sph(.28, (x, y, top + 2.5), REDL, seg=8); S.group('far')
    elif k % 4 == 2: S.box((d * .45, w * .5, 1.4), (x, y, top + .7), BLDT, bev=0)
    fx = x + d / 2 + .05      # lit windows on the face toward us (+x): bands of small windows
    for zz in [top - .8 - q * .9 for q in range(int((top + 16) / .9))]:
        for yy in [y - w / 2 + .45 + q * .62 for q in range(int((w - .5) / .62))]:
            v = r.random()
            if v < .38: S.group('glowwin'); S.box((.05, .42, .5), (fx, yy, zz), BULB if v < .24 else BULBC, bev=0, seg=1); S.group('far')
            elif v < .6: S.box((.05, .42, .5), (fx, yy, zz), DARKW, bev=0, seg=1)
S.group('glowsky')
S.sph(2.2, (-90, 14, 13), BULBC, seg=16)
for k in range(60): S.box((.12, .12, .12), (-93, r.uniform(-30, 70), r.uniform(4, 40)), BULBC, bev=0, seg=1)
S.group('far'); S.box = _tbox

# =============================================================== RIGHT WALL: whiteboard, pinboard, clock, slogan
S.group('back')
RW = HX - .01
rot_r = (pi / 2, 0, -pi / 2)           # text on the right wall, readable from the room (faces -x)
with S.at(RW, 1.4, 1.5):               # whiteboard with invented scribbled diagrams
    S.box((.03, 1.9, 1.1), (-.015, 0, 0), ALU, bev=.01); S.box((.01, 1.84, 1.04), (-.034, 0, 0), BOARD, bev=0)
    S.box((.08, 1.7, .03), (-.05, 0, -.56), ALU, bev=.006)
    for q, c in enumerate(MK[:3]): S.cyl(.008, .11, (-.075, -.4 + q * .16, -.535), c, 'y', 8)
    S.box((.03, .12, .06), (-.07, .35, -.53), mat('eraser', '#2a62d8', var=.05), bev=.01)
    P = lambda y, z: (-.042, y, z)
    def rect(y, z, w_, h_, m):
        for (a, b) in (((y - w_ / 2, z - h_ / 2), (y + w_ / 2, z - h_ / 2)), ((y + w_ / 2, z - h_ / 2), (y + w_ / 2, z + h_ / 2)), ((y + w_ / 2, z + h_ / 2), (y - w_ / 2, z + h_ / 2)), ((y - w_ / 2, z + h_ / 2), (y - w_ / 2, z - h_ / 2))):
            S.pipe([P(*a), P(*b)], .004, m, seg=4)
    boxes = [(-.6, .25, 'WEB'), (-.05, .25, 'PROFILES'), (.55, .25, 'DB'), (-.05, -.2, 'CACHE'), (.55, -.2, 'DB 2')]
    for y, z, t in boxes: rect(y, z, .34, .17, MK[0]); S.text(t, .055, (-.044, y, z), MK[0], rot=rot_r, font='chalk')
    for (a, b) in (((-.43, .25), (-.22, .25)), ((.12, .25), (.38, .25)), ((-.05, .165), (-.05, -.11)), ((.55, .165), (.55, -.11))):
        S.pipe([P(*a), P(*b)], .004, MK[3], seg=4)
    S.pipe([P(.33, .22), P(.38, .25), P(.33, .28)], .004, MK[3], seg=4, fil=0)
    S.text('LAUNCH v2!!', .075, (-.044, -.45, .44), MK[1], rot=rot_r, font='chalk')
    S.text('scale??', .06, (-.044, .55, .44), MK[2], rot=rot_r, font='chalk')
    S.text('TODO: friends limit', .045, (-.044, -.45, -.38), MK[3], rot=rot_r, font='chalk')
    S.pipe([P(.2, -.42), P(.4, -.32), P(.6, -.4), P(.78, -.25)], .005, MK[1], seg=4, fil=.05)        # a little graph going up
    S.pipe([P(.2, -.45), P(.8, -.45)], .003, MK[3], seg=4); S.pipe([P(.2, -.45), P(.2, -.2)], .003, MK[3], seg=4)
    for q in range(3): S.box((.004, .09, .08), (-.042, -.8 + q * .1, -.1), STK[q], bev=0, seg=1, rot=(J(.15), 0, 0))
    mark('whiteboard', (-.045, 0, 0), (-1, 0, 0), '1.84 w x 1.04 h on the right wall')
with S.at(RW, 3.35, 1.45):             # cork pinboard with invented printouts (charts, a site map, photos, a menu)
    S.box((.03, 1.1, .8), (-.015, 0, 0), OAKD, bev=.01); S.box((.01, 1.04, .74), (-.033, 0, 0), CORK, bev=0)
    sheets = [(-.36, .18, .21, .28, 0), (-.1, .2, .21, .28, 1), (.2, .16, .28, .21, 2), (.4, -.15, .18, .24, 3), (-.32, -.17, .26, .2, 4), (.05, -.18, .21, .28, 5)]
    for i, (y, z, w_, h_, kind) in enumerate(sheets):
        with S.at(-.04, y, z, rx=J(.06)):
            S.box((.004, w_, h_), (0, 0, 0), PAPER, bev=0, seg=1)
            if kind in (0, 2):
                for q in range(5): bh = h_ * (.1 + .12 * q + J(.04)); S.box((.004, w_ * .1, bh), (-.003, -w_ * .35 + q * w_ * .16, -h_ * .4 + bh / 2), (TEAL, PURP, RED)[q % 3], bev=0, seg=1)
            elif kind == 1:
                S.box((.004, w_ * .8, .03), (-.003, 0, h_ * .38), PURP, bev=0, seg=1)
                for q in range(8): S.box((.004, w_ * (.4 + .4 * r.random()), .008), (-.003, 0, h_ * .25 - q * .025), INK, bev=0, seg=1)
            elif kind == 4:
                S.box((.004, w_ * .9, h_ * .8), (-.003, 0, 0), mat('photo', '#5a8ad8', 'flat', grime=0), bev=0, seg=1); S.box((.004, w_ * .5, h_ * .3), (-.005, w_ * .1, -h_ * .2), mat('photo2', '#f2762a', 'flat', grime=0), bev=0, seg=1)
            else:
                for q in range(6): S.box((.004, w_ * .7, .01), (-.003, 0, h_ * .3 - q * .035), INK, bev=0, seg=1)
                S.cyl(.025, .004, (-.003, w_ * .25, -h_ * .3), RED, 'x', 12, bev=0)
            S.sph(.01, (-.008, 0, h_ / 2 - .02), PINS[i % 4], seg=8)
    S.text('10,000 USERS!', .04, (-.046, .2, .33), RED, rot=rot_r, font='din')
    mark('pinboard', (-.04, 0, 0), (-1, 0, 0), '1.04 w x 0.74 h')
with S.at(RW, 3.35, 2.3):              # wall clock at 3:10 in the morning
    S.cyl(.15, .04, (-.02, 0, 0), WHITE, 'x', 28, bev=.01); S.cyl(.13, .006, (-.042, 0, 0), BOARD, 'x', 28, bev=0)
    for q in range(12): a = q * pi / 6; S.box((.004, .008, .022), (-.046, .1 * math.sin(a), .1 * math.cos(a)), INK, bev=0, seg=1, rot=(-a, 0, 0))
    ha = (3 + 10 / 60) * pi / 6; ma = 10 / 60 * math.tau
    S.box((.004, .012, .06), (-.048, -.03 * math.sin(ha), .03 * math.cos(ha)), INK, bev=0, seg=1, rot=(ha, 0, 0))
    S.box((.004, .008, .09), (-.05, -.045 * math.sin(ma), .045 * math.cos(ma)), INK, bev=0, seg=1, rot=(ma, 0, 0))
S.text('SHIP IT', .2, (RW - .004, 1.4, 2.4), PURP, rot=rot_r, font='impact', sp=1.1)
with S.at(RW, 4.9, 1.2):               # light switch + thermostat by the glass corner
    S.box((.02, .08, .12), (-.01, 0, 0), WHITE, bev=.006); S.box((.02, .1, .14), (-.01, 0, .35), WHITE, bev=.01); S.box((.01, .06, .04), (-.022, 0, .37), mat('thd', '#2a6a5a', 'flat', grime=0), bev=0, seg=1)

# =============================================================== DESKS, CHAIRS and their clutter
S.group('desks')
def mug(x, y, z, k=0):
    with S.at(x, y, z, rz=J(pi)):
        S.lathe([(0, 0), (.036, 0), (.04, .095), (.036, .095), (.032, .01), (0, .01)], (0, 0, 0), MUGS[k % 6], 18); S.cyl(.034, .004, (0, 0, .08), COFFEE, seg=14, bev=0)
        S.pipe([(.036, 0, .075), (.065, 0, .07), (.065, 0, .03), (.036, 0, .025)], .007, MUGS[k % 6], seg=6, fil=.02)
def can(x, y, z, k, tilt=0, rz=0):
    with S.at(x, y, z, rx=tilt, rz=rz):
        S.lathe([(0, 0), (.028, 0), (.031, .01), (.031, .14), (.026, .155), (0, .155)], (0, 0, 0), CANS[k % 5], 16)
        S.cyl(.026, .003, (0, 0, .156), CANL, seg=12, bev=0); S.box((.03, .004, .08), (0, -.031, .075), (YEL, CANL, YEL, CANS[4], CANS[0])[k % 5], bev=0, seg=1)
def noodles(x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.box((.1, .08, .11), (0, 0, .055), BOXW, bev=.006, taper=1.25); S.pipe([(-.05, 0, .12), (0, 0, .17), (.05, 0, .12)], .002, ALU, seg=4, fil=.03)
        S.box((.11, .09, .01), (0, 0, .11), NOOD, bev=.004) if False else None
        S.box((.006, .16, .006), (.02, .02, .15), OAKD, bev=0, rot=(.4, .2, 0)); S.box((.006, .16, .006), (.03, .02, .15), OAKD, bev=0, rot=(.45, .1, 0))
        S.box((.06, .03, .004), (0, -.0405, .06), RED, bev=0, seg=1, rot=(-.1, 0, 0))
def pizza(x, y, z, a=0, n=1):
    for q in range(n):
        with S.at(x + J(.02), y + J(.02), z + q * .045, rz=a + J(.1)):
            S.box((.36, .36, .043), (0, 0, .022), CARD, bev=.006); S.box((.26, .26, .002), (0, 0, .045), mat('pzpr', '#e63a32', 'flat', grime=.05), bev=0, seg=1)
            S.text('HOT', .06, (0, 0, .047), TRIM, rot=(0, 0, 0))
def papers(x, y, z, n=4, a=0):
    for q in range(n): S.box((.21, .297, .002), (x + J(.03), y + J(.03), z + .001 + q * .0025), PAPER, bev=0, seg=1, rot=(0, 0, a + J(.25)))
def duck(x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.sph(.04, (0, 0, .035), YEL, sc=(1, 1.25, .85), seg=14); S.sph(.026, (0, -.035, .08), YEL, seg=12); S.box((.025, .025, .01), (0, -.062, .078), mat('beak', '#f2762a', var=.05), bev=.004)
        for sx in (-1, 1): S.sph(.005, (sx * .012, -.055, .088), INK, seg=6)
def robot(x, y, z, a=0, m=None):
    m = m or TEAL
    with S.at(x, y, z, rz=a):
        S.box((.05, .035, .06), (0, 0, .05), m, bev=.008); S.box((.04, .035, .035), (0, 0, .1), m, bev=.008)
        for sx in (-1, 1): S.sph(.006, (sx * .01, -.019, .103), GRNL, seg=6); S.box((.012, .012, .05), (sx * .02, 0, .015), m, bev=.003); S.box((.01, .01, .045), (sx * .033, 0, .055), m, bev=.003)
        S.cyl(.002, .03, (0, 0, .13), DALU, seg=4); S.sph(.006, (0, 0, .146), RED, seg=6)
def phone(x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.box((.18, .2, .05), (0, 0, .025), BEIGE, bev=.015, taper=.85); S.box((.2, .055, .045), (0, .05, .075), BEIGED, bev=.018)
        for i in range(3):
            for j in range(4): S.box((.022, .018, .008), (-.03 + i * .03, -.07 + j * .026, .052), BEIGED, bev=.002, seg=1)
        S.box((.05, .03, .004), (.055, -.06, .052), mat('lcd', '#9ab08a', 'flat', grime=0), bev=0, seg=1); S.sph(.005, (.07, -.02, .053), REDL, seg=6)
        S.pipe([(-.1, .05, .07)] + [(-.12 - .01 * math.sin(q * 1.6), .05 - q * .015, .05 - .004 * q + .012 * math.cos(q * 1.6)) for q in range(1, 10)] + [(-.13, -.11, .002)], .004, BEIGED, seg=5, fil=.01)
def keyboard(x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.box((.44, .16, .022), (0, 0, .011), BEIGE, bev=.006, taper=.97)
        for i in range(14):
            for j in range(4): S.box((.025, .025, .01), (-.205 + i * .0315, -.05 + j * .032, .025 + j * .002), BEIGED if (i + j * 3) % 9 else OFFW, bev=.003, seg=1)
        S.box((.15, .025, .01), (0, -.075, .025), BEIGED, bev=.003, seg=1) if False else None
        S.pipe([(0, .08, .012), (.02, .14, .006), (-.05, .25, .004)], .003, BEIGED, seg=4, fil=.04)
def mouse(x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.box((.22, .19, .003), (0, 0, .0015), (PURP, TEAL, mat('mpo', '#f2762a', var=.05))[r.randrange(3)], bev=.001, seg=1)
        S.sph(.03, (.0, .0, .006), BEIGE, sc=(.7, 1, .55), seg=12); S.pipe([(0, .03, .01), (.01, .1, .005), (-.05, .18, .004)], .0025, BEIGED, seg=4, fil=.04)
def crt(x, y, z, a, name, notes=True):
    """beige 17-inch CRT, screen toward local -y (rotate with a)"""
    with S.at(x, y, z, rz=a):
        S.cyl(.12, .02, (0, .12, .01), BEIGED, seg=18, bev=.006); S.box((.16, .16, .05), (0, .12, .04), BEIGE, bev=.02)
        zc = .3
        S.box((.42, .06, .4), (0, 0, zc), BEIGE, bev=.02)                                        # front bezel
        S.box((.37, .32, .3), (0, .03 + .16, zc + .01), BEIGE, bev=.02, rot=(-pi / 2, 0, 0), taper=.62)   # tube housing, tapering backward
        S.box((.18, .02, .16), (0, .38, zc + .01), BEIGED, bev=.01)
        for q in range(6): S.box((.004, .2, .01), (-.13 + q * .052, .25, zc + .16), BEIGED, bev=0, seg=1) if False else S.box((.15, .004, .008), (0, .3 + q * .0, zc - .07 + q * .03), BEIGED, bev=0, seg=1) if False else None
        S.box((.34, .006, .26), (0, -.031, zc + .015), mat('crtb', '#1c1e24', 'flat', grime=0), bev=0, seg=1)       # dark glass edge
        S.box((.32, .004, .24), (0, -.034, zc + .015), SCR, bev=0, seg=1)                                         # screen face (live content)
        mark(name, (0, -.037, zc + .015), (0, -1, 0), '0.32 w x 0.24 h')
        S.box((.05, .008, .012), (.14, -.032, zc - .17), BEIGED, bev=.002); S.sph(.005, (.18, -.034, zc - .17), GRNL, seg=6)
        S.box((.12, .008, .02), (-.08, -.032, zc - .17), BEIGED, bev=.003)
        if notes:
            for q in range(r.randint(2, 4)):
                side = q % 2; S.box((.055, .004, .055), ((-.2 + .03 * q) if side else (.17 - .025 * q), -.032, zc + .17 - q * .06 - (.05 if side else 0)), STK[(q + r.randrange(4)) % 4], bev=0, seg=1, rot=(0, J(.25), 0))
        S.pipe([(.05, .38, zc - .05), (.08, .45, -.02), (.0, .5, -.02)], .006, BEIGED, seg=5, fil=.06)
def tower(x, y, a=0):
    with S.at(x, y, 0, rz=a):
        S.box((.2, .45, .42), (0, 0, .215), BEIGE, bev=.012)
        for q in range(3): S.box((.16, .006, .045), (0, -.226, .36 - q * .05), BEIGED, bev=.002)
        S.cyl(.015, .008, (0, -.228, .18), BEIGED, 'y', 12, bev=.002); S.sph(.005, (.05, -.229, .18), GRNL, seg=6)
        S.box((.16, .006, .1), (0, -.226, .07), mat('grl', '#d6ccae', var=.04), bev=.002)
def chair(name, x, y, rz, col):
    """office chair without armrests; sitter faces local -y"""
    with S.at(x, y, 0, rz=rz):
        for k in range(5):
            a = k * math.tau / 5 + .3; S.pipe([(0, 0, .1), (.28 * math.cos(a), .28 * math.sin(a), .07)], .018, BLACK, seg=8, fil=0); S.sph(.028, (.3 * math.cos(a), .3 * math.sin(a), .03), RUB, seg=8)
        S.cyl(.05, .07, (0, 0, .1), BLACK, seg=12); S.cyl(.022, .3, (0, 0, .28), CHROME, seg=10); S.box((.24, .2, .05), (0, 0, .42), BLACK, bev=.015)
        S.box((.48, .46, .07), (0, 0, .475), col, bev=.03, seg=3)
        S.pipe([(0, .15, .44), (0, .27, .5), (0, .27, .62)], .025, BLACK, seg=8, fil=.06)
        with S.at(0, .27, .88, rx=.12): S.box((.44, .07, .5), (0, 0, 0), col, bev=.035, seg=3); S.box((.38, .02, .44), (0, .04, 0), BLACK, bev=.01)
        mark(name, (0, 0, .51), (0, -1, 0), 'seat top y 0.51')
def desk(tag, x, y, k, mside, stuff):
    """a desk in a block's frame: sitter on local +y facing -y (the camera), monitor at the outer end turned to the sitter"""
    with S.at(x, y, 0):
        w, d = 1.03, .72
        S.box((w, d, .03), (0, 0, .725), TOPW, bev=.006); S.box((w + .006, d + .006, .012), (0, 0, .706), PANS[k % 4], bev=.004)
        for sx in (-1, 1):
            S.box((.05, d - .06, .04), (sx * (w / 2 - .05), 0, .02), DALU, bev=.01); S.box((.05, .05, .68), (sx * (w / 2 - .05), .0, .36), DALU, bev=.01)
        S.box((w - .14, .02, .34), (0, -d / 2 + .05, .49), PANS[k % 4], bev=.006)                          # modesty panel toward the camera
        S.box((.5, .05, .05), (0, -d / 2 + .1, .66), DALU, bev=.008)
        top = .74
        mx = mside * .3
        crt(mx, -.08, top, face(-mx, .62 + .08), f'monitor_{tag}')
        keyboard(mside * -.02, .16, top, J(.08)); mouse(-mside * .3, .17, top, J(.2))
        S.pipe([(mx + mside * .08, .2, top + .002), (mx + mside * .2, -.2, top + .002), (mside * .5, -.34, top), (mside * .5, -.37, .5), (mside * .42, -.33, .1)], .006, BEIGED, seg=5, fil=.06)   # cable over the desk edge
        phone(-mside * .38, -.18, top, mside * .5 + J(.15))
        mug(-mside * .1, -.22, top, k)
        tower(mside * .32, -.08)
        S.pipe([(mside * .32, .14, .3), (mside * .25, .28, .1), (mside * .1, .25, .01)], .008, BLACK, seg=5, fil=.06)
        if 'cans' in stuff:
            for q in range(3): can(-mside * (.2 + q * .07) + J(.02), -.3 + J(.03), top, k + q)
            can(-mside * .35, .05, .02, k + 3, tilt=pi / 2, rz=J(pi))             # one on the floor under the desk
        if 'noodles' in stuff: noodles(mside * .05, -.27, top, J(.4))
        if 'pizza' in stuff: pizza(-mside * .2, -.05, top, J(.3))
        if 'papers' in stuff: papers(mside * .02, -.18, top, 3, J(.3))
        if 'duck' in stuff: duck(mx - mside * .02, -.24, top, J(.6))
        if 'robot' in stuff: robot(-mside * .45, .0, top, J(.6), PANS[(k + 1) % 4])
        if 'plant' in stuff:
            with S.at(-mside * .44, -.26, top):
                S.lathe([(0, 0), (.05, 0), (.06, .09), (0, .09)], (0, 0, 0), POTW, 14)
                for q in range(9):
                    with S.at(J(.02), J(.02), .08, rz=q * 2.4, ry=J(.4)): S.grid(lambda u, v: ((u - .5) * .03 * (1 - v * .6), .01 * math.sin(u * pi), v * .16), 2, 4, LEAF if q % 2 else LEAF2)
        if 'lamp' in stuff:
            with S.at(-mside * .42, -.25, top):
                S.cyl(.05, .015, (0, 0, .008), BLACK, seg=14); S.pipe([(0, 0, .01), (0, .02, .28), (.12 * -mside, .0, .34)], .008, BLACK, seg=6, fil=.06)
                S.lathe([(.05, 0), (.03, .05), (0, .06)], (.13 * -mside, .0, .28), PANS[(k + 2) % 4], 14)
        if 'stack' in stuff:
            for q in range(4): S.box((.12, .16, .02), (-mside * .25, .02, top + .01 + q * .022), (PURP, TEAL, RED, YEL)[q], bev=.004, rot=(0, 0, J(.2)))    # stack of CD cases
        for q in range(r.randint(1, 3)): S.box((.07, .07, .002), (J(.4), -.32 + J(.02), top + .001), STK[r.randrange(4)], bev=0, seg=1, rot=(0, 0, J(.4)))
        mark(f'desk_{tag}', (0, 0, top), note='desk top centre (1.03 x 0.72)')
SIT = .64            # chair distance behind the desk centre (local +y)
BLK = [('L1', -2.2, 1.0, face(.12, -1), -1), ('R1', 2.2, 1.0, face(-.12, -1), 1), ('L2', -2.2, 2.45, face(.12, -1), -1), ('R2', 2.2, 2.45, face(-.12, -1), 1)]
STUFF = [('cans', 'duck', 'papers'), ('noodles', 'plant', 'robot'), ('pizza', 'lamp'), ('cans', 'stack', 'papers'),
         ('noodles', 'duck', 'lamp'), ('cans', 'plant', 'papers'), ('robot', 'stack', 'noodles'), ('cans', 'pizza', 'duck')]
kk = 0
for tag, bx, by, rz, side in BLK:
    with S.at(bx, by, 0, rz=rz):
        for j, lx in enumerate((-.525, .525)):
            outer = side if (lx > 0) == (side > 0) else -side      # monitor at the outer end of each desk? keep all monitors on the block's outer side
            t = f'{tag}{"ab"[j] if side < 0 else "ba"[j]}'          # 'a' = desk nearer the aisle
            desk(t, lx, 0, kk, side, STUFF[kk]); chair(f'chair_{t}', lx + J(.05), SIT + J(.04), J(.2), SEATS[kk % 4]); kk += 1
        S.box((2.08, .03, .3), (0, -.355, .9), PANS[(kk // 2) % 4], bev=.008) if False else None
# panic clutter on the floor: dropped papers, a fallen can
for q in range(7): S.box((.21, .297, .002), (r.uniform(-.8, .8), r.uniform(.3, 3.2), .021 + q * .0005), PAPER, bev=0, seg=1, rot=(0, 0, J(pi)))
can(.5, 2.0, .05, 2, tilt=pi / 2, rz=.6)

# =============================================================== PROPS: foosball, beanbag, water cooler, plants, bins
S.group('props')
def plant(x, y, s=1.0, pot=POTT):
    with S.at(x, y, 0, sc=s):
        S.lathe([(0, 0), (.15, 0), (.19, .45), (.2, .47), (.17, .47), (.0, .44)], (0, 0, 0), pot, 22); S.cyl(.165, .02, (0, 0, .43), SOIL, seg=18)
        for k in range(22):
            a = k * 2.4 + J(.3); h_ = .55 + (k / 22) * .95 + J(.06); rr = .08 + .22 * (1 - k / 26)
            p = (rr * math.cos(a), rr * math.sin(a), h_)
            S.pipe([(0, 0, .44), (p[0] * .5, p[1] * .5, h_ * .7), p], .007, OAKD, seg=5, fil=.2)
            with S.at(*p, rz=a, ry=-.6 + J(.3)):
                S.grid(lambda u, v: ((u - .5) * .09 * math.sin(v * pi) * 1.4, v * .2, .02 * math.sin(v * pi) - .03 * v * v), 4, 6, LEAF if k % 3 else LEAF2)
plant(-3.45, .35, .95); plant(3.5, 5.15, 1.0, POTW); plant(-3.5, 3.6, .8, POTW)
with S.at(-3.0, 4.72, 0):         # foosball table along the left wall (rods along x, goals at the y ends)
    S.box((.7, 1.2, .2), (0, 0, .8), mat('fbody', '#7a3cd8', wear='#c0a0f4', wearamt=.4, var=.05), bev=.02)
    S.box((.62, 1.12, .01), (0, 0, .72), FELT, bev=0, seg=1)
    for q in range(5): S.box((.62, .006, .002), (0, -.5 + q * .25, .726), TRIM, bev=0, seg=1) if q in (2,) else None
    S.cyl(.08, .003, (0, 0, .726), TRIM, seg=20, bev=0) if False else None
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.08, .08, .72), (sx * .3, sy * .55, .36), BLACK, bev=.01)
    for sy in (-1, 1): S.box((.2, .03, .08), (0, sy * .585, .75), BLACK, bev=.004)            # goal mouths
    for q in range(8):
        y = -.49 + q * .14; tm = (RED, mat('blu', '#2a62d8', wear='#a0c0ff', wearamt=.3))[q % 2]
        S.cyl(.008, 1.1, (0, y, .84), CHROME, 'x', 8)
        for sx in (-1, 1): S.cyl(.022, .1, (sx * .58, y, .84), BLACK, 'x', 10, bev=.008)
        for p in range((1, 2, 3, 5, 5, 3, 2, 1)[q]):
            px = -.25 + (p + .5) * .5 / (1, 2, 3, 5, 5, 3, 2, 1)[q]
            S.box((.03, .02, .1), (px, y, .8), tm, bev=.006); S.sph(.016, (px, y, .865), tm, seg=8)
    S.sph(.017, (.05, .1, .737), TRIM, seg=10)
    S.box((.18, .02, .05), (0, -.61, .87), TRIM, bev=.004); [S.box((.012, .022, .03), (-.07 + q * .015, -.61, .87), RED, bev=0, seg=1) for q in range(3)]
    mark('foosball', (0, 0, .84), note='0.7 w (x) x 1.2 long (z); rods along x at y 0.84')
with S.at(3.3, .45, 0):            # beanbag (front right)
    S.grid(lambda u, v: ((.42 + .04 * math.sin(u * 13)) * math.cos(u * math.tau) * math.sin(v * pi * .95 + .05) * (1 + .1 * (1 - v)),
                         (.42 + .04 * math.sin(u * 13)) * math.sin(u * math.tau) * math.sin(v * pi * .95 + .05),
                         .02 + .62 * (1 - math.cos(v * pi)) / 2 * (1 - .35 * math.exp(-((u - .25) ** 2) / .02) * v)), 24, 10, BAG)
    S.cyl(.05, .01, (0, 0, .62), BAGD, seg=10) if False else None
with S.at(3.45, 4.35, 0):          # water cooler with a blue bottle, cups
    S.box((.32, .32, 1.0), (0, 0, .5), WHITE, bev=.03); S.box((.2, .01, .25), (0, -.16, .78), DALU, bev=.004)
    for sx in (-1, 1): S.box((.04, .04, .06), (sx * .05, -.17, .84), (RED, mat('blu2', '#2a62d8', var=.05))[sx > 0], bev=.01)
    S.box((.2, .12, .02), (0, -.12, .66), DALU, bev=.004)
    S.lathe([(0, 1.0), (.12, 1.04), (.14, 1.12), (.14, 1.42), (.1, 1.5), (.03, 1.52), (0, 1.52)], (0, 0, 0), WATER, 22)
    S.box((.08, .08, .2), (.0, .2, .1), WHITE, bev=.01) if False else None
    for q in range(4): S.lathe([(0, 0), (.025, 0), (.035, .08), (0, .08)], (.22, -.05 + q * .002, .0 + q * .07), PAPER, 10) if False else None
    with S.at(-.25, .0, .0):
        S.lathe([(0, 0), (.13, 0), (.15, .35), (.14, .35), (.12, .02), (0, .02)], (0, 0, 0), mat('binb', '#14b2aa', wear='#8af0e8', wearamt=.3), 18)
        for q in range(4): S.lathe([(0, 0), (.022, 0), (.03, .08), (0, .08)], (J(.05), J(.05), .3 + q * .01), PAPER, 10, rot=(J(.4), J(.4), 0))
    mark('water_cooler', (0, 0, 0), note='0.32 x 0.32, bottle top y 1.52')
for (x, y) in ((-1.1, .25), (1.1, .25)):    # bins at the aisle mouth, overflowing with cans and cartons
    with S.at(x, y, 0):
        S.lathe([(0, 0), (.15, 0), (.17, .4), (.16, .4), (.14, .02), (0, .02)], (0, 0, 0), DALU, 18)
        can(.03, 0, .32, 1, tilt=.6); can(-.05, .04, .34, 3, tilt=-.5); noodles(.0, -.05, .34, .4)
with S.at(-.3, 5.15, 0) if False else S.at(.45, 3.7, 0):
    pass
with S.at(-3.55, 2.0, 0):           # radiator-style perimeter heater under the windows
    S.box((.12, 3.6, .3), (0, 0, .2), WHITE, bev=.02); [S.box((.01, .02, .22), (.065, -1.75 + q * .1, .2), OFFW, bev=0, seg=1) for q in range(36)]

# =============================================================== LIGHT: cool strip lights, front keys, screen glow, server blue + red, moonlight
world('#b8c4f0', .42)
area((-1.5, -5.6, 5.0), (0, 2.4, 1.1), 2.6, 520, '#fff2e4'); area((5.0, -3.6, 2.8), (0, 2.4, 1.2), 2.6, 170, '#e8ecff'); area((-5.0, -3.0, 2.4), (0, 2.4, 1.2), 2.2, 120, '#ffe8f4')
for x, y in STRIPS: area((x, y, H - .56), (x, y, 0), 1.2, 55, '#eef4ff', sy=.25)
area((SCX, D - .6, SCZ), (SCX, 1.0, 1.0), 2.0, 70, '#dfe8ff', sy=1.1)                     # screen glow into the room
area((2.4, SY0 + 1.2, H - .1), (2.4, SY0 + 1.2, 0), 1.6, 140, '#7ab8ff')                  # server room, cool blue
area((2.0, SY0 + .3, 2.2), (1.5, D - 1.0, .8), .8, 30, '#ff4a3a')                         # red emergency spill through the glass
area((PWX, D - .4, 2.4), (PWX, D - .1, 1.2), .3, 6, '#ff4a3a')                           # beacon on the switch wall
area((-8.0, 2.8, 4.0), (0, 2.8, .6), 5, 520, '#6a7cff'); area((-30, 2.8, 10), (-30, 2.8, 0), 30, 4000, '#5a6ad8')   # moonlight / city glow through the windows
area((0, 2.6, H + 1.6), (0, 2.6, H), 4, 140, '#fff4e4')
VIEWS = {'wide': ((0, -9.6, 2.3), (0, 2.6, 1.2), 7.6), 'high': ((0, -8.0, 5.4), (0, 2.6, .8), 7.8),
         'desks': ((-.2, -1.6, 1.5), (-2.0, 1.6, .9), 2.6), 'screen': ((.2, 1.8, 1.6), (-.4, D, 1.4), 3.4),
         'server': ((1.0, 2.6, 1.6), (2.6, D + 1.2, 1.2), 2.6), 'window': ((1.0, 1.8, 1.6), (-HX, 3.0, 1.6), 3.2),
         'mon': ((-2.0, 2.4, 1.3), (-2.5, .9, .95), 1.2), 'rwall': ((-.8, 1.0, 1.6), (HX, 2.4, 1.6), 3.4)}
ATLAS = {'a': ['shell', 'ceil'], 'b': ['back', 'server'], 'c': ['desks'], 'd': ['props'], 'e': ['far']}
EYES = [(x, y, z) for x in (-3.2, -1.6, 0, 1.6, 3.2) for y in (-6.5, -2.5) for z in (.6, 1.5, 2.4, 5.0)] + \
       [(x, y, z) for x in (-.6, 0, .6) for y in (.4, 1.8, 3.2) for z in (.9, 1.5, 1.9)] + \
       [(x, y, z) for x in (-2.6, -1.4, -.2, 1.0, 2.2) for y in (3.7, 4.4, 5.1) for z in (1.0, 1.6, 2.0)] + \
       [(x, y, z) for x in (-2.8, -1.6, 1.6, 2.8) for y in (1.9, 3.35) for z in (1.35, 1.9)] + \
       [(2.6, D + 1.15, 1.5), (1.6, D + .7, 1.4), (-1, -1, 6.0), (1, -1, 6.0), (0, -1.6, -.12), (-1.5, -1.3, -.15), (1.5, -1.3, -.15), (-3.2, .2, 1.5), (3.2, .2, 1.5)]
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
SMALL = ('e', 'd')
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
bset.main(S, VIEWS, 'webhq2005', ATLAS, EYES)
