"""The IT help desk in a giant casino-resort's back offices (2023), at night, cut open at the front: a small open office with four desks
(the HERO desk in front for a cheerful help-desk worker in a headset, with two flat monitors, a desk phone, a headset stand, ticket
printouts, a mug and a little plant), mesh office chairs without armrests, low fabric partitions between the back desks, a wall of six
status screens on the left wall (plain plates for live dashboards), a long window strip on the back wall onto a generic lit desert-city
skyline at night (invented towers with neon trims, no real buildings), a whiteboard with invented scribbles, a clock at 2:10, a printer,
a water cooler, plants, a coat stand and the door to the corridor on the right wall. Suspended ceiling with LED panels.
No real brands, casino names or logos: all text is invented and generic.

  /tmp/bpyv/bin/python helpdesk2023.py -- preview /tmp/d.png wide,hero,screens,wall,window 45 12
  /tmp/bpyv/bin/python helpdesk2023.py -- bake /tmp/bk_desk 2048 1024 22 ; python3 pack.py /tmp/bk_desk sets/helpdesk2023

Baked 31 Dec 2026 at 2048 1024 22 in 512 s (shared 4-core container). All original geometry, no pack models: no credits owed.

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; room x -3.4..3.4, floor y 0, back wall face z -5.6,
suspended ceiling y 2.75 from z -0.8 back). Facings are unit vectors (a preview prints every MARK line).
  HERO desk        top centre (0.75, 0.74, -1.50), 1.5 x 0.78 (yellow modesty panel toward the camera)
     chair_H       (0.758, 0, -2.160), seat top y 0.51, sitter faces (-0.120, 0, 0.993) (the camera); mesh back, no armrests
     monitor_Ha    screen centre (0.279, 1.075, -1.346), 0.55 w x 0.32 h, faces (0.520, 0, -0.854) (toward the sitter)
     monitor_Hb    screen centre (0.283, 1.060, -1.684), 0.49 w x 0.29 h, faces (0.921, 0, -0.390)
                   Both stand at the desk's LEFT end, so the worker's face is clear from the front and front-right ('hero' view from
                   (1.7, 1.35, 0.3)); the screens read from behind / right of the chair ('screens' view from (1.7, 1.35, -1.75), status wall behind).
     phone_H       desk phone (1.20, 0.79, -1.35) on the right of the desk, handset on its left side, small baked LCD
     headset_spot  headset stand (1.33, 0.99, -1.55) (the headset on the stand is baked; draw the worn one on the worker)
                   also on the hero desk: keyboard (0.80, 0.75, -1.62), mouse on a blue pad (1.13, 0.75, -1.64), red mug, ticket printouts,
                   a little orange plant pot, a HELP DESK nameplate at the front edge, a red lanyard badge
  other desks      top y 0.74, 1.4 x 0.75, monitors 0.55 x 0.32:
     D2 (front left)  desk (-1.85, 0.74, -1.75)  monitor (-2.269, 1.075, -1.595) faces (0.476, 0, -0.880)  chair (-1.881, 0, -2.410)
     D3 (back left)   desk (-1.55, 0.74, -3.70)  monitor (-1.131, 1.075, -3.545) faces (-0.476, 0, -0.880) chair (-1.521, 0, -4.360)
     D4 (back right)  desk (1.25, 0.74, -3.75)   monitor (1.669, 1.075, -3.595) faces (-0.476, 0, -0.880)  chair (1.284, 0, -4.410)
                   chairs face +z; low blue fabric partitions on the front edges of D3/D4 (top y 1.22)
  status wall      left wall, six plates 0.96 w x 0.53 h facing +x at x -3.331 (SERVICE DESK sign above at y 2.58):
                   row 1 (y 1.98) z -1.55 W1, -2.67 W2, -3.79 W3;  row 2 (y 1.32) z -1.55 W4, -2.67 W5, -3.79 W6
  SCREEN PLATES    separate plain-white meshes glow_scrw_glowscr<Ha, Hb, D2a, D3a, D4a, W1..W6>; bakedset.js shows them glowing warm white:
                   give each the page's screen material (or black). Black glass behind each, so a live plane can sit 2-3 mm in front.
  other glows      glow_bulbc_glowpanel (5 lit ceiling LED panels; 3 more are baked as off), city: glow_bulb/bulbc/neong_glowwin (lit windows),
                   glow_neonp/neonc_glowneon (tower crowns), glow_redl_glowant (mast lights), glow_bulbc_glowsky (moon, stars),
                   glow_redl_b / _c (door card-reader pip, desk-phone pips)
  window           back wall strip x -3.1..3.1, y 0.95..2.25, faces +z, blinds partly down; generic towers from z -21 back, mountains, purple-orange sky
  whiteboard       right wall centre (3.345, 1.50, -1.75), 1.74 w x 0.99 h, faces -x (TICKETS TONIGHT tally, ON CALL: SAM / JO, calls/hr chart)
                   clock at 2:10 above (3.37, 2.2, -3.2); door to the corridor (closed, IT SUPPORT sign) z -3.9..-4.85 on the right wall
  props            printer (2.95, 0, -2.7), water cooler (2.9, 0, -0.6), coat stand with a red jacket (3.0, 0, -3.55), router stack under the
                   status wall, plants (-3.0, 0, -0.4), (3.0, 0, -5.2), (-3.05, 0, -5.15), bins (-0.5, 0, -1.1), (2.0, 0, -3.4)
  floor            clear: x -0.9..0.0 between the front desks, z -0.2..-3.2; x -0.3..0.4, z -2.6..-5.3 between the back desks; the front strip z 0..-0.9
  avoid            above y 3.0 (dollhouse slab), the open front from reverse angles (world colour shows: frame tight), x beyond +-3.4.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
reset(); S = Set(); r = random.Random(1123); pi = math.pi
def J(a): return r.uniform(-a, a)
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
    w = S.M @ Vector(p); s = f'MARK {name:16s} ({w.x:.3f}, {w.z:.3f}, {-w.y:.3f})'
    if n: d = S.M.to_3x3() @ Vector(n); d.normalize(); s += f'  faces ({d.x:.3f}, {d.z:.3f}, {-d.y:.3f})'
    MARKS.append(s + ('  ' + note if note else ''))
def face(fx, fy): return math.atan2(fx, -fy)
ROTL = (pi / 2, 0, pi / 2); ROTR = (pi / 2, 0, -pi / 2)

CONC = mat('conc', '#b9b2a6', 'concrete', var=.12); CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25)
CARP = mat('clcarp', '#3a4660', 'cloth', var=.1, grime=.2); CARPB = mat('clcarpb', '#4a5a7c', 'cloth', var=.1, grime=.2); CARPA = mat('clcarpa', '#e8a020', 'cloth', var=.08, grime=.1)
WALL = mat('wall', '#eef0f4', wear='#ffffff', wearamt=.25, grime=.3, var=.05); FEAT = mat('feat', '#1a8ab8', wear='#6ad0f0', wearamt=.25, grime=.25, var=.06)
ACC = mat('acc', '#f2b21e', wear='#fff0a0', wearamt=.3, var=.05); TRIM = mat('trim', '#fbfaf6', wear='#ffffff', wearamt=.3, var=.03)
TILE = mat('ctile', '#f2f2ee', 'concrete', var=.04, grime=.15); GRID = mat('grid', '#d8dade', var=.03)
TOPW = mat('topw', '#f2efe8', wear='#ffffff', wearamt=.3, var=.03, grime=.25); OAK = mat('oak', '#d8a468', 'wood', wear='#f4d09c', wearamt=.4, col2='#b07a44')
DALU = mat('dalu', '#6c7581', wear='#b0b8c2', var=.1); ALU = mat('alu', '#c3cad3', wear='#f2f6fa', var=.07); CHROME = mat('chrome', '#d8dee6', wear='#ffffff', wearamt=.5, var=.05)
BLACK = mat('black', '#202128', wear='#5a5c64', wearamt=.4, var=.06); PLAS = mat('plas', '#34363e', wear='#70747e', wearamt=.3, var=.06); RUB = mat('rub', '#2e2f36', var=.14)
WHITE = mat('white', '#f3f4f2', wear='#c0c4c8', wearamt=.4, var=.04); INK = mat('ink', '#1f2030', 'flat', grime=0)
SCRW = mat('scrw', '#f4f6fa', 'flat', grime=0); SCRD = mat('scrd', '#14161c', 'flat', grime=0); BOARD = mat('board', '#f8fafb', 'flat', grime=.1)
PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15); MESH = mat('clmesh', '#2a2c34', 'cloth', var=.08)
PART = [mat('clpart%d' % i, c, 'cloth', var=.08, grime=.15) for i, c in enumerate(('#2a7ab8', '#e8603a', '#7a5ac8'))]
MUGS = [mat('mug%d' % i, c, wear='#ffffff', wearamt=.3, var=.04) for i, c in enumerate(('#e8392f', '#f4f4f0', '#2f6fd8', '#f2b51e', '#14b2aa'))]
COFFEE = mat('coffee', '#3a2014', 'flat', grime=0)
STK = [mat('stk%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#ffe45a', '#ff9ed0', '#9ee8ff', '#b8f07a'))]
MK = [mat('mk%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#1f4fd8', '#e0261e', '#1e9a4a', '#1f2030'))]
LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); LEAF2 = mat('leaf2', '#2d7a3c', var=.16, grime=.2); SOIL = mat('soil', '#4a3326', 'concrete', var=.2)
POTW = mat('potw', '#f2f2ee', wear='#ffffff', wearamt=.3); POTT = mat('pott', '#e8603a', wear='#ffb070', wearamt=.4)
RED = mat('red', '#e63a32', wear='#ff9a8a', wearamt=.35); WATER = mat('water', '#7ec8f0', 'flat', grime=0)
SKY = mat('sky', '#1a1650', 'flat', grime=0); SKY2 = mat('sky2', '#5a2a80', 'flat', grime=0); SKY3 = mat('sky3', '#d8604a', 'flat', grime=0)
MTN = mat('mtn', '#2a1a48', 'flat', grime=0); GRND = mat('grnd', '#14123a', 'flat', grime=0)
BLDS = [mat('bld%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#2a2c6a', '#34307a', '#22285a', '#3a2a70', '#283a6a'))]
BLDT = mat('bldt', '#4a4a9a', 'flat', grime=0); DARKW = mat('darkw', '#141638', 'flat', grime=0)
BULB = mat('bulb', '#fff0c4', glow=4); BULBC = mat('bulbc', '#eef6ff', glow=3); REDL = mat('redl', '#ff3a2a', glow=3)
NEONP = mat('neonp', '#ff3ab0', glow=4); NEONC = mat('neonc', '#3ae8ff', glow=4); NEONG = mat('neong', '#ffc83a', glow=4); GRNL = mat('grnl', '#3cff7a', 'flat', grime=0)
HX, D, H, WT, CY0 = 3.4, 5.6, 2.75, .2, .8
WX0, WX1, WZ0, WZ1 = -3.1, 3.1, .95, 2.25          # window strip in the back wall
DOOR0, DOOR1 = 3.9, 4.85                          # door in the right wall (y range)

# =============================================================== SHELL
S.group('shell')
S.box((2 * HX + .5, D + .5, .14), (0, D / 2 + .1, -.07), CONC, bev=0)
S.box((2 * HX + .5, .04, .15), (0, .0, -.07), CUT, bev=.004)
S.box((2 * HX, D, .014), (0, D / 2, .007), CARP, bev=0)
for i in range(14):
    for j in range(11):
        x = -HX + .25 + i * .5; y = .25 + j * .5
        if (i * 5 + j * 3) % 13 == 0: m = CARPA
        elif (i + j) % 2: m = CARPB
        else: continue
        S.box((.494, .494, .004), (x, y, .016), m, bev=0, seg=1)
S.box((2 * HX + .3, .03, .025), (0, .015, .012), DALU, bev=.004)
# back wall around the window strip
S.box((2 * HX + .4, WT, WZ0), (0, D + WT / 2, WZ0 / 2), WALL, bev=0)
S.box((2 * HX + .4, WT, 3.2 - WZ1), (0, D + WT / 2, (WZ1 + 3.2) / 2), WALL, bev=0)
for sx in (-1, 1): S.box((HX + .2 - WX1, WT, WZ1 - WZ0), (sx * (WX1 + HX + .2) / 2, D + WT / 2, (WZ0 + WZ1) / 2), WALL, bev=0)
# left wall (blue feature), right wall with the door opening
S.box((WT, D + WT, 3.2), (-HX - WT / 2, D / 2, 1.6), FEAT, bev=0)
S.box((WT, DOOR0, 3.2), (HX + WT / 2, DOOR0 / 2, 1.6), WALL, bev=0)
S.box((WT, D + WT - DOOR1, 3.2), (HX + WT / 2, (DOOR1 + D + WT) / 2, 1.6), WALL, bev=0)
S.box((WT, DOOR1 - DOOR0, 3.2 - 2.1), (HX + WT / 2, (DOOR0 + DOOR1) / 2, 2.65), WALL, bev=0)
for sx in (-1, 1): S.box((WT + .02, .03, 3.2), (sx * (HX + WT / 2), -.015, 1.6), CUT, bev=.004)
S.box((2 * HX, .03, .1), (0, D - .015, .05), TRIM, bev=.006); S.box((.03, D, .1), (-HX + .015, D / 2, .05), TRIM, bev=.006); S.box((.03, DOOR0, .1), (HX - .015, DOOR0 / 2, .05), TRIM, bev=.006)
S.box((.012, D, .06), (-HX + .006, D / 2, 2.4), ACC, bev=0)
# suspended ceiling grid with LED panels (half on at night)
S.box((2 * HX + .5, D - CY0 + .3, .16), (0, (D + CY0) / 2 + .15, H + .3), CONC, bev=0)
S.box((2 * HX + .5, .03, .46), (0, CY0 - .015, H + .17), CUT, bev=.004)
S.box((2 * HX, D - CY0, .02), (0, (D + CY0) / 2, H + .01), TILE, bev=0)
S.group('ceil')
for q in range(int(2 * HX / .6) + 1): S.box((.025, D - CY0, .03), (-HX + q * .6 + .2, (D + CY0) / 2, H - .005), GRID, bev=0, seg=1)
for q in range(int((D - CY0) / .6) + 1): S.box((2 * HX, .025, .03), (0, CY0 + .1 + q * .6, H - .005), GRID, bev=0, seg=1)
PANELS = [(-2.2, 1.6), (.2, 1.6), (2.0, 1.6), (-1.0, 3.4), (1.4, 3.4), (-2.2, 4.6), (.2, 4.6), (2.6, 4.6)]
for k, (x, y) in enumerate(PANELS):
    S.box((.6, .6, .02), (x, y, H - .012), ALU, bev=.004)
    if k % 3 != 2: S.group('glowpanel'); S.box((.54, .54, .01), (x, y, H - .024), BULBC, bev=0, seg=1); S.group('ceil')
    else: S.box((.54, .54, .01), (x, y, H - .024), mat('pnloff', '#c8ccd4', 'flat', grime=0), bev=0, seg=1)
for (x, y) in ((-1.0, 2.4), (2.2, 3.0)): S.cyl(.07, .035, (x, y, H - .03), WHITE, seg=18, bev=.01)
for (x, y) in ((.8, 2.6), (-2.6, 3.6)): S.box((.4, .1, .02), (x, y, H - .02), WHITE, bev=.004); [S.box((.38, .006, .006), (x, y - .04 + q * .02, H - .032), DALU, bev=0, seg=1) for q in range(5)]

# =============================================================== WALLS: status screens, window strip, whiteboard, door
S.group('walls')
SW = [(-HX, 1.55 + c * 1.12, 1.98 - rr * .66) for rr in range(2) for c in range(3)]
for k, (x, y, z) in enumerate(SW):
    with S.at(x, y, z):
        S.box((.06, 1.06, .62), (.03, 0, 0), BLACK, bev=.01); S.box((.004, .98, .55), (.062, 0, 0), SCRD, bev=0, seg=1)
        S.group('glowscrW%d' % (k + 1)); S.box((.004, .96, .53), (.066, 0, 0), SCRW, bev=0, seg=1); S.group('walls')
        mark('status_W%d' % (k + 1), (.069, 0, 0), (1, 0, 0), '0.96 w x 0.53 h status screen (row %d, col %d)' % (k // 3 + 1, k % 3 + 1))
        S.sph(.006, (.065, .46, -.29), GRNL, seg=6)
with S.at(-HX, 2.67, 0):
    S.box((.04, 3.4, .06), (.04, 0, 2.38), DALU, bev=.008); S.box((.04, 3.4, .04), (.04, 0, .62), DALU, bev=.008)
    S.box((.012, 1.6, .16), (.02, 0, 2.58), INK, bev=0); S.text('SERVICE DESK', .1, (.03, 0, 2.58), ACC, rot=ROTL, font='impact', sp=1.1)
    S.box((.5, .6, .6), (.25, 0, .3), WHITE, bev=.02)                                     # low cabinet under the screens with a router stack
    for q in range(3): S.box((.4, .44, .06), (.25, 0, .64 + q * .07), PLAS, bev=.008); [S.sph(.005, (.46, -.15 + p * .03, .64 + q * .07), GRNL, seg=6) for p in range(5)]
# window strip: mullions, sill, half-open blinds
with S.at(0, D, 0):
    for q in range(7): S.box((.06, WT + .02, WZ1 - WZ0 + .04), (WX0 + q * (WX1 - WX0) / 6, .0, (WZ0 + WZ1) / 2), DALU, bev=.01)
    for z in (WZ0, WZ1): S.box((WX1 - WX0 + .06, WT + .02, .06), (0, 0, z), DALU, bev=.01)
    S.box((WX1 - WX0 + .2, .2, .04), (0, -.16, WZ0 - .04), TRIM, bev=.01)
    for q in range(6):
        x0 = WX0 + q * (WX1 - WX0) / 6 + .04; x1 = x0 + (WX1 - WX0) / 6 - .08; down = (.25, .5, .15, .3, .55, .2)[q]
        S.cyl(.03, x1 - x0, ((x0 + x1) / 2, -.13, WZ1 - .05), WHITE, 'x', 12)
        for s in range(int(down / .05)): S.box((x1 - x0, .04, .006), ((x0 + x1) / 2, -.13, WZ1 - .1 - s * .05), mat('slat', '#e8ecf2', var=.03, grime=.1), bev=0, seg=1, rot=(.5, 0, 0))
    for q in range(5): S.box((.012, .004, .4), (WX0 + .5 + q * 1.2, -.0, 1.5), mat('glint', '#dff6ff', 'flat', grime=0), bev=0, seg=1, rot=(0, .5, 0))
    mark('window', (0, 0, (WZ0 + WZ1) / 2), (0, -1, 0), f'strip x {WX0}..{WX1}, y {WZ0}..{WZ1}; city beyond')
# right wall: whiteboard, clock, door
RW = HX - .01
with S.at(RW, 1.75, 1.5):
    S.box((.03, 1.8, 1.05), (-.015, 0, 0), ALU, bev=.01); S.box((.01, 1.74, .99), (-.034, 0, 0), BOARD, bev=0)
    S.box((.08, 1.6, .03), (-.05, 0, -.53), ALU, bev=.006)
    for q, c in enumerate(MK[:3]): S.cyl(.008, .11, (-.075, -.4 + q * .16, -.51), c, 'y', 8)
    P = lambda y, z: (-.042, y, z)
    S.text('TICKETS TONIGHT', .06, (-.044, -.38, .38), MK[0], rot=ROTR, font='chalk')
    for q in range(7): S.pipe([P(-.75 + q * .06, .22), P(-.75 + q * .06, .1)], .004, MK[3], seg=4)
    S.pipe([P(-.8, .12), P(-.36, .2)], .004, MK[3], seg=4)
    S.text('PRINTER 3F jam', .045, (-.044, -.4, -.02), MK[3], rot=ROTR, font='chalk')
    S.text('WIFI GUEST - reboot', .045, (-.044, -.38, -.14), MK[3], rot=ROTR, font='chalk')
    S.text('ON CALL: SAM / JO', .05, (-.044, .45, .38), MK[1], rot=ROTR, font='chalk')
    S.pipe([P(.15, -.38), P(.3, -.25), P(.45, -.32), P(.62, -.12), P(.78, -.2)], .005, MK[2], seg=4, fil=.04)
    S.pipe([P(.12, -.42), P(.82, -.42)], .003, MK[3], seg=4); S.pipe([P(.12, -.42), P(.12, -.08)], .003, MK[3], seg=4)
    S.text('calls/hr', .035, (-.044, .45, -.02), MK[2], rot=ROTR, font='chalk')
    S.text(':)', .07, (-.044, .7, .2), MK[0], rot=ROTR, font='chalk')
    for q in range(3): S.box((.004, .09, .08), (-.042, -.8 + q * .1, -.3), STK[q], bev=0, seg=1, rot=(J(.15), 0, 0))
    mark('whiteboard', (-.045, 0, 0), (-1, 0, 0), '1.74 w x 0.99 h on the right wall')
with S.at(RW, 3.2, 2.2):                   # clock at 2:10
    S.cyl(.15, .04, (-.02, 0, 0), WHITE, 'x', 28, bev=.01); S.cyl(.13, .006, (-.042, 0, 0), BOARD, 'x', 28, bev=0)
    for q in range(12): a = q * pi / 6; S.box((.004, .008, .022), (-.046, .1 * math.sin(a), .1 * math.cos(a)), INK, bev=0, seg=1, rot=(-a, 0, 0))
    ha = (2 + 10 / 60) * pi / 6; ma = 10 / 60 * math.tau
    S.box((.004, .012, .06), (-.048, -.03 * math.sin(ha), .03 * math.cos(ha)), INK, bev=0, seg=1, rot=(ha, 0, 0))
    S.box((.004, .008, .09), (-.05, -.045 * math.sin(ma), .045 * math.cos(ma)), INK, bev=0, seg=1, rot=(ma, 0, 0))
with S.at(RW, 0, 0):                       # door to the corridor (closed), with a card reader
    for y in (DOOR0, DOOR1): S.box((.06, .06, 2.14), (-.01, y, 1.07), TRIM, bev=.01)
    S.box((.06, DOOR1 - DOOR0 + .06, .06), (-.01, (DOOR0 + DOOR1) / 2, 2.13), TRIM, bev=.01)
    S.box((.045, DOOR1 - DOOR0 - .02, 2.08), (.01, (DOOR0 + DOOR1) / 2, 1.04), OAK, bev=.008)
    S.box((.006, .14, .5), (-.016, (DOOR0 + DOOR1) / 2 + .2, 1.55), mat('dglass', '#bfe8f4', 'flat', grime=0), bev=0, seg=1)
    S.pipe([(-.02, DOOR0 + .1, 1.0), (-.08, DOOR0 + .1, 1.0), (-.08, DOOR0 + .25, 1.0)], .01, CHROME, seg=8, fil=.02)
    S.box((.03, .07, .11), (-.02, DOOR0 - .12, 1.25), PLAS, bev=.006); S.sph(.006, (-.036, DOOR0 - .12, 1.29), REDL, seg=6)
    S.box((.006, .32, .12), (-.016, (DOOR0 + DOOR1) / 2, 1.85), mat('dsg', '#1a1a2a', 'flat', grime=0), bev=0, seg=1); S.text('IT SUPPORT', .04, (-.02, (DOOR0 + DOOR1) / 2, 1.85), WHITE, rot=ROTR, font='din')
    mark('door', (0, (DOOR0 + DOOR1) / 2, 0), (-1, 0, 0), f'right wall, z {-DOOR1}..{-DOOR0}, 2.08 h (closed)')
with S.at(RW, 2.95, 1.45):                 # notice: invented
    S.box((.01, .3, .4), (-.005, 0, 0), PAPER, bev=0); S.box((.006, .26, .06), (-.012, 0, .14), mat('ntc', '#1a8ab8', 'flat', grime=0), bev=0, seg=1)
    for q in range(8): S.box((.006, .22 - (q % 3) * .04, .01), (-.012, 0, .06 - q * .03), INK, bev=0, seg=1)

# =============================================================== DESKS
S.group('desks')
def mug(x, y, z, k=0):
    with S.at(x, y, z, rz=J(pi)):
        S.lathe([(0, 0), (.036, 0), (.04, .095), (.036, .095), (.032, .01), (0, .01)], (0, 0, 0), MUGS[k % 5], 18); S.cyl(.034, .004, (0, 0, .08), COFFEE, seg=14, bev=0)
        S.pipe([(.036, 0, .075), (.065, 0, .07), (.065, 0, .03), (.036, 0, .025)], .007, MUGS[k % 5], seg=6, fil=.02)
def monitor(name, x, y, z, a, w=.56, h=.33):
    """modern flat monitor on a stand, screen toward local -y"""
    with S.at(x, y, z, rz=a):
        S.box((.24, .18, .012), (0, .05, .006), DALU, bev=.004); S.box((.05, .03, .3), (0, .1, .17), DALU, bev=.008)
        zc = .12 + h / 2 + .05
        S.box((w + .02, .03, h + .02), (0, .06, zc), BLACK, bev=.006); S.box((.18, .03, .14), (0, .09, zc), PLAS, bev=.01)
        S.group('glowscr' + name); S.box((w - .01, .004, h - .01), (0, .043, zc), SCRW, bev=0, seg=1); S.group('desks')
        mark('monitor_' + name, (0, .04, zc), (0, -1, 0), f'{w - .01:.2f} w x {h - .01:.2f} h')
        S.box((w - .1, .004, .008), (0, .044, zc - h / 2 + .002), DALU, bev=0, seg=1) if False else None
def keyboard(x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.box((.42, .13, .016), (0, 0, .008), BLACK, bev=.004)
        for i in range(14):
            for j in range(4): S.box((.024, .022, .006), (-.195 + i * .03, -.045 + j * .029, .018), PLAS, bev=.002, seg=1)
def mouse(x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.box((.24, .2, .003), (0, 0, .0015), mat('mpad', '#1a8ab8', var=.05), bev=.001, seg=1); S.sph(.03, (0, 0, .006), BLACK, sc=(.65, 1, .5), seg=12)
def phone(name, x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.box((.2, .2, .05), (0, 0, .025), BLACK, bev=.012, taper=.85); S.box((.06, .2, .045), (-.08, .0, .07), PLAS, bev=.018)
        for i in range(3):
            for j in range(4): S.box((.02, .016, .007), (.0 + i * .028, -.08 + j * .024, .052), DALU, bev=.002, seg=1)
        S.box((.08, .05, .004), (.03, .06, .053), mat('lcd', '#9ad0f0', 'flat', grime=0), bev=0, seg=1)
        S.sph(.005, (.085, -.08, .053), REDL, seg=6)
        S.pipe([(-.1, -.08, .06)] + [(-.12 - .01 * math.sin(q * 1.6), -.08 - q * .012, .05 - .004 * q + .012 * math.cos(q * 1.6)) for q in range(1, 9)] + [(-.12, -.2, .002)], .004, BLACK, seg=5, fil=.01)
        mark('phone_' + name, (0, 0, .05), note='desk phone, handset on its left (local -x)')
def headset_stand(x, y, z):
    with S.at(x, y, z):
        S.cyl(.05, .012, (0, 0, .006), BLACK, seg=16); S.cyl(.008, .24, (0, 0, .13), DALU, seg=8)
        S.pipe([(-.08 * math.cos(a), 0, .25 + .08 * math.sin(a)) for a in [q * pi / 10 for q in range(11)]], .012, BLACK, seg=8, fil=0)
        for sx in (-1, 1): S.cyl(.04, .03, (sx * .085, 0, .24), PLAS, 'x', 16, bev=.01)
        S.pipe([(-.085, 0, .22), (-.06, -.06, .17), (.0, -.08, .17)], .004, BLACK, seg=5, fil=.03); S.sph(.01, (.0, -.08, .17), PLAS, seg=8)
def tickets(x, y, z, n=4, a=0):
    for q in range(n):
        with S.at(x + J(.03), y + J(.03), z + .001 + q * .0025, rz=a + J(.25)):
            S.box((.21, .297, .002), (0, 0, 0), PAPER, bev=0, seg=1)
            if q == n - 1:
                S.box((.17, .03, .001), (0, .11, .0015), mat('tkh', '#1a8ab8', 'flat', grime=0), bev=0, seg=1)
                for p in range(7): S.box((.15 - (p % 3) * .03, .008, .001), (0, .07 - p * .022, .0015), INK, bev=0, seg=1)
def plant_small(x, y, z, k=0):
    with S.at(x, y, z):
        S.lathe([(0, 0), (.05, 0), (.06, .09), (0, .09)], (0, 0, 0), (POTW, POTT)[k % 2], 14)
        for q in range(9):
            with S.at(J(.02), J(.02), .08, rz=q * 2.4, ry=J(.4)): S.grid(lambda u, v: ((u - .5) * .03 * (1 - v * .6), .01 * math.sin(u * pi), v * .16), 2, 4, LEAF if q % 2 else LEAF2)
def chair(name, x, y, rz, col=MESH):
    with S.at(x, y, 0, rz=rz):
        for k in range(5):
            a = k * math.tau / 5 + .3; S.pipe([(0, 0, .1), (.28 * math.cos(a), .28 * math.sin(a), .07)], .018, BLACK, seg=8, fil=0); S.sph(.028, (.3 * math.cos(a), .3 * math.sin(a), .03), RUB, seg=8)
        S.cyl(.05, .07, (0, 0, .1), BLACK, seg=12); S.cyl(.022, .3, (0, 0, .28), CHROME, seg=10); S.box((.24, .2, .05), (0, 0, .42), BLACK, bev=.015)
        S.box((.48, .46, .07), (0, 0, .475), BLACK, bev=.03, seg=3)
        S.pipe([(0, .15, .44), (0, .27, .5), (0, .27, .62)], .025, BLACK, seg=8, fil=.06)
        with S.at(0, .27, .9, rx=.12):
            S.box((.46, .05, .56), (0, 0, 0), BLACK, bev=.02); S.box((.4, .02, .5), (0, -.02, 0), col, bev=.01)
            S.box((.3, .05, .1), (0, -.01, -.18), PLAS, bev=.02)
        mark('chair_' + name, (0, 0, .51), (0, -1, 0), 'seat top y 0.51; no armrests')
def desk(tag, x, y, k, w=1.4, dep=.75, hero=False, mside=-1):
    """sitter on local +y facing -y (the camera); two monitors at the mside end, turned to the sitter"""
    with S.at(x, y, 0):
        top = .74
        S.box((w, dep, .03), (0, 0, .725), TOPW, bev=.006); S.box((w + .006, dep + .006, .012), (0, 0, .706), (ACC, FEAT, PART[1], PART[2])[k % 4], bev=.004)
        for sx in (-1, 1): S.box((.05, dep - .06, .04), (sx * (w / 2 - .05), 0, .02), DALU, bev=.01); S.box((.06, .06, .68), (sx * (w / 2 - .05), .0, .36), DALU, bev=.01)
        S.box((w - .14, .02, .36), (0, -dep / 2 + .05, .48), (ACC, FEAT, PART[1], PART[2])[k % 4], bev=.006)
        S.box((w - .2, .12, .03), (0, dep / 2 - .12, .58), DALU, bev=.006)               # cable tray
        mx = mside * (w / 2 - .3)
        sit = (0, .62)
        monitor(f'{tag}a', mx, -.12, top, face(sit[0] - mx, sit[1] + .12))
        monitor(f'{tag}b', mx + -mside * .02, .2, top, face(sit[0] - mx, sit[1] - .2) + mside * .35, .5, .3) if hero else None
        keyboard(.05 * -mside, .12, top, J(.06)); mouse(-mside * .38, .14, top, J(.2))
        phone(tag, -mside * .45, -.15, top, J(.2) + mside * .4)
        mug(-mside * .2, -.22, top, k); tickets(mside * .02, -.15, top, 3 + k % 3, J(.3))
        for q in range(r.randint(1, 3)): S.box((.07, .07, .002), (J(.5), -.3 + J(.02), top + .001), STK[r.randrange(4)], bev=0, seg=1, rot=(0, 0, J(.4)))
        S.box((.18, .4, .42), (mside * (w / 2 - .25), .1, .215), PLAS, bev=.012); S.sph(.005, (mside * (w / 2 - .25), -.105, .38), GRNL, seg=6)
        if hero:
            headset_stand(-mside * .58, .05, top); plant_small(-mside * .6, -.27, top, 1)
            with S.at(.12, -.33, top):            # nameplate: invented
                S.box((.2, .02, .06), (0, 0, .03), mat('npw', '#1a8ab8', var=.04), bev=.004, rot=(.3, 0, 0)); S.text('HELP DESK', .02, (0, -.016, .032), WHITE, rot=(pi / 2 + .3, 0, 0), font='din')
            S.box((.09, .06, .01), (.25, .0, top + .005), mat('lanyard', '#e63a32', var=.05), bev=.003, rot=(0, 0, .3))   # badge on a lanyard
            mark('desk_' + tag, (0, 0, top), note=f'HERO desk top centre ({w} x {dep}), top y {top}')
            mark('headset_spot', (-mside * .58, .05, top + .25), note='headset stand on the desk (the worker wears its headset: page draws it on the head)')
        else:
            mark('desk_' + tag, (0, 0, top), note=f'desk top centre ({w} x {dep})')
        if k % 2: plant_small(-mside * .6, -.26, top, k)
    chair(tag, x + J(.04), y + .66, J(.15) if not hero else -.12)
desk('H', .75, 1.5, 0, 1.5, .78, hero=True, mside=-1)
desk('D2', -1.85, 1.75, 1, mside=-1)
desk('D3', -1.55, 3.7, 2, mside=1)
desk('D4', 1.25, 3.75, 3, mside=1)
for (x, y, w_) in ((-1.55, 3.35, 1.5), (1.25, 3.4, 1.5)):          # low fabric partitions on the front edge of the back desks
    S.box((w_, .05, .46), (x, y - .03, .98), PART[0], bev=.012); S.box((w_ + .03, .06, .03), (x, y - .03, 1.22), DALU, bev=.006)
    for sx in (-1, 1): S.box((.03, .06, .5), (x + sx * w_ / 2, y - .03, .98), DALU, bev=.006)
    for q in range(2): S.box((.21, .004, .28), (x - .4 + q * .5, y - .057, 1.0), PAPER, bev=0, seg=1, rot=(0, J(.1), 0)); S.sph(.008, (x - .4 + q * .5, y - .062, 1.12), RED, seg=6)

# =============================================================== PROPS: printer, water cooler, plants, coat stand, bins
S.group('props')
def plant(x, y, s=1.0, pot=POTT):
    with S.at(x, y, 0, sc=s):
        S.lathe([(0, 0), (.15, 0), (.19, .45), (.2, .47), (.17, .47), (.0, .44)], (0, 0, 0), pot, 22); S.cyl(.165, .02, (0, 0, .43), SOIL, seg=18)
        for k in range(22):
            a = k * 2.4 + J(.3); h_ = .55 + (k / 22) * .95 + J(.06); rr = .08 + .22 * (1 - k / 26)
            p = (rr * math.cos(a), rr * math.sin(a), h_)
            S.pipe([(0, 0, .44), (p[0] * .5, p[1] * .5, h_ * .7), p], .007, mat('stem', '#5a3a1e', var=.1), seg=5, fil=.2)
            with S.at(*p, rz=a, ry=-.6 + J(.3)): S.grid(lambda u, v: ((u - .5) * .09 * math.sin(v * pi) * 1.4, v * .2, .02 * math.sin(v * pi) - .03 * v * v), 4, 6, LEAF if k % 3 else LEAF2)
plant(-3.0, .4, .9); plant(3.0, 5.2, 1.0, POTW); plant(-3.05, 5.15, .8, POTW)
with S.at(2.95, 2.7, 0):                    # printer on a cabinet with paper reams
    S.box((.6, .5, .7), (0, 0, .35), WHITE, bev=.02); S.box((.56, .46, .34), (0, 0, .87), mat('prn', '#e8eaee', var=.04), bev=.03)
    S.box((.4, .3, .02), (-.02, -.05, 1.05), DALU, bev=.004); S.box((.16, .1, .06), (.18, -.2, 1.02), PLAS, bev=.008); S.box((.08, .006, .04), (.18, -.252, 1.02), mat('lcdp', '#9ad0f0', 'flat', grime=0), bev=0, seg=1)
    for q in range(3): S.box((.21, .297, .002), (-.05 + J(.01), -.05 + J(.01), 1.065 + q * .003), PAPER, bev=0, seg=1, rot=(0, 0, J(.1)))
    for q in range(3): S.box((.22, .3, .055), (-.1 + J(.01), J(.01), .73 + q * .056), mat('ream', '#f4f2e8', var=.04), bev=.004) if False else None
    S.box((.04, .02, .01), (.24, -.252, .98), REDL, bev=0, seg=1) if False else None
with S.at(2.9, .6, 0):                      # water cooler
    S.box((.32, .32, 1.0), (0, 0, .5), WHITE, bev=.03); S.box((.2, .01, .25), (0, -.16, .78), DALU, bev=.004)
    for sx in (-1, 1): S.box((.04, .04, .06), (sx * .05, -.17, .84), (RED, mat('blu2', '#2a62d8', var=.05))[sx > 0], bev=.01)
    S.lathe([(0, 1.0), (.12, 1.04), (.14, 1.12), (.14, 1.42), (.1, 1.5), (.03, 1.52), (0, 1.52)], (0, 0, 0), WATER, 22)
with S.at(3.0, 4.2 - .65, 0):               # coat stand with a jacket
    S.cyl(.18, .03, (0, 0, .015), BLACK, seg=18); S.cyl(.02, 1.75, (0, 0, .9), BLACK, seg=10)
    for q in range(4): a = q * pi / 2; S.pipe([(0, 0, 1.68), (.12 * math.cos(a), .12 * math.sin(a), 1.75)], .01, BLACK, seg=6)
    S.grid(lambda u, v: (.14 * math.cos(u * pi * 1.6 + 2.2), .14 * math.sin(u * pi * 1.6 + 2.2) * .7, 1.72 - v * .8 + .02 * math.sin(u * 7)), 8, 6, mat('cljkt', '#c8302a', 'cloth', var=.08))
for (x, y) in ((-.5, 1.1), (2.0, 3.4)):
    with S.at(x, y, 0):
        S.lathe([(0, 0), (.13, 0), (.15, .35), (.14, .35), (.12, .02), (0, .02)], (0, 0, 0), mat('binb', '#1a8ab8', wear='#8af0e8', wearamt=.3), 18)
        for q in range(3): S.sph(.04, (J(.05), J(.05), .3 + q * .02), PAPER, seg=8)

# =============================================================== FAR: generic desert-city skyline at night
S.group('far'); S.box = _box
S.box((260, .1, 120), (0, 95, 20), SKY, bev=0); S.box((260, .1, 16), (0, 94.8, -2), SKY2, bev=0); S.box((260, .1, 5), (0, 94.6, -7.5), SKY3, bev=0)
S.prism([(-130, -10), (130, -10), (130, -6), (60, -3), (30, -6.5), (0, -2.5), (-25, -5.5), (-55, -2), (-90, -6), (-130, -4)], 93.5, 94, MTN)
S.box((260, 180, .1), (0, 40, -45), GRND, bev=0)
for k in range(70):
    ring = k % 7; y = 16 + ring * 8 + r.uniform(0, 3); x = -30 + (k // 7) * 6.5 + J(2.0)
    w = r.uniform(3, 6); d = r.uniform(3, 6)
    top = r.uniform(-12, 2) + ring * 1.2 + (r.uniform(8, 22) if k % 6 == 3 else 0); bot = -45
    S.box((w, d, top - bot), (x, y, (top + bot) / 2), BLDS[k % 5], bev=0); S.box((w + .3, d + .3, .3), (x, y, top + .15), BLDT, bev=0)
    if k % 6 == 3:                          # tall towers get a neon crown strip
        S.group('glowneon'); S.box((w + .32, .1, .4), (x, y - d / 2 - .2, top - .6), (NEONP, NEONC, NEONG)[k % 3], bev=0); S.box((.1, d * .4, top - bot - 30), (x - w / 2 - .06, y, top - 15), (NEONC, NEONP, NEONG)[k % 3], bev=0) if k % 12 == 3 else None; S.group('far')
    if k % 5 == 0: S.cyl(.1, 2.4, (x, y, top + 1.2), DALU, seg=6); S.group('glowant'); S.sph(.3, (x, y, top + 2.5), REDL, seg=8); S.group('far')
    fy = y - d / 2 - .05
    for zz in [top - .8 - q * .9 for q in range(int((top + 14) / .9))]:
        for xx in [x - w / 2 + .45 + q * .62 for q in range(int((w - .5) / .62))]:
            v = r.random()
            if v < .42: S.group('glowwin'); S.box((.42, .05, .5), (xx, fy, zz), (BULB, BULB, BULBC, NEONG)[int(v * 9) % 4], bev=0, seg=1); S.group('far')
            elif v < .62: S.box((.42, .05, .5), (xx, fy, zz), DARKW, bev=0, seg=1)
S.group('glowsky')
S.sph(1.8, (25, 93, 22), BULBC, seg=16)
for k in range(50): S.box((.12, .12, .12), (r.uniform(-80, 80), 93, r.uniform(6, 40)), BULBC, bev=0, seg=1)
S.group('far'); S.box = _tbox

# =============================================================== LIGHT
world('#b8bcf0', .3)
area((-1.5, -5.4, 4.6), (0, 2.4, 1.1), 2.6, 380, '#fff2e4'); area((4.6, -3.4, 2.6), (0, 2.4, 1.2), 2.4, 120, '#e8ecff'); area((-4.6, -3.0, 2.2), (0, 2.4, 1.2), 2.2, 90, '#ffe8f4')
for k, (x, y) in enumerate(PANELS):
    if k % 3 != 2: area((x, y, H - .06), (x, y, 0), .55, 40, '#eef4ff')
area((-HX + .6, 2.67, 1.6), (0, 2.67, 1.2), 2.0, 40, '#8ac0ff', sy=1.0)
area((.0, D + 4, 3), (0, D - 1.0, .8), 6, 300, '#8a6aff')
area((.75 - .45, 1.4, 1.1), (.75, 2.2, 1.2), .3, 4, '#bcd8ff')
VIEWS = {'wide': ((0, -2.4, 1.6), (0, 3.0, 1.3), 4.4), 'front': ((0, -6.6, 1.9), (0, 2.6, 1.2), 5.6), 'hero': ((1.7, -.3, 1.35), (.6, 2.0, 1.0), 1.9),
         'screens': ((1.7, 1.75, 1.35), (.4, 1.62, 1.05), 1.05), 'wall': ((1.4, 1.2, 1.6), (-HX, 2.67, 1.6), 3.4),
         'window': ((-.4, 1.8, 1.4), (.4, D, 1.6), 3.4), 'rwall': ((-1.4, 1.0, 1.5), (HX, 2.4, 1.5), 3.2), 'close': ((1.05, .65, 1.15), (.75, 2.15, 1.05), .9)}
ATLAS = {'a': ['shell', 'ceil'], 'b': ['walls'], 'c': ['desks'], 'd': ['props'], 'e': ['far']}
SMALL_ATLAS = ('e', 'd')
EYES = [(x, y, z) for x in (-2.8, -1.4, 0, 1.4, 2.8) for y in (-6.5, -2.5) for z in (.6, 1.4, 2.3, 4.8)] + \
       [(x, y, z) for x in (-.4, .3, 1.0) for y in (-.5, .6, 2.6) for z in (.9, 1.3, 1.8)] + \
       [(x, y, z) for x in (-2.6, -.3, 2.4) for y in (2.7, 4.5, 5.1) for z in (1.0, 1.6, 2.1)] + \
       [(1.7, -.3, 1.35), (1.7, 1.75, 1.35), (1.35, 2.55, 1.4), (1.05, .65, 1.15), (0, -2.4, 1.6), (1.4, 1.2, 1.6), (-.4, 1.8, 1.4), (-1.4, 1.0, 1.5), (.55, .6, 1.12), (0, -1.6, -.12), (-1, -1, 5.5), (1, -1, 5.5), (-3.0, 2.6, 1.6), (3.0, 2.6, 1.6)]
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
SMALL = globals().get('SMALL_ATLAS', ('e', 'd'))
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
bset.main(S, VIEWS, 'helpdesk2023', ATLAS, EYES)
