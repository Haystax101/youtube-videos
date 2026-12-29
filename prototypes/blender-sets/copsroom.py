"""A bright modern police cyber-crime operations room, cut open at the front like a doll's house: a 3x2 video wall on the back wall,
desks in rows with dual monitors, a pinboard with red string, a whiteboard, a glass meeting room at the back right, raised floor and
ceiling plenum in section. Reusable for any true-crime Short with detectives (agency names and signs are invented).

  blender -b --factory-startup -P copsroom.py -- preview /tmp/c.png wide,wall,desk,pin,meet 45 12
  blender -b --factory-startup -P copsroom.py -- bake /tmp/bk_cops 2048 1024 32 ; python3 pack.py /tmp/bk_cops sets/copsroom

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; the room is x -3..3, floor y 0, back wall face z -4.2):
  floor y 0; ceiling underside y 2.98 (from z -0.8 back; open in front of that)
  detective_wall   (0.0, 0, -3.15)   clear standing spot in front of the video wall (about x -0.9..1.7, z -2.6..-3.65 is free floor; console front z -3.68);
                                     a detective facing the wall points at the screens, or turns to face +z
  hero_desk        desk top centre (0.75, 0.755, -1.05), its chair at (0.75, 0, -1.62), chair seat top y 0.51, the sitter faces +z
                                     (toward the camera; its one monitor sits on the desk's right end at x 1.3, turned to the sitter, so the face is clear;
                                     a seized laptop in an evidence bag at (0.38, 0.76, -1.0) faces the camera)
  ops_desk_left    chairs (-1.98, 0, -1.0) and (-1.98, 0, -2.25), sitters face -x (monitors against the left wall)
  ops_desk_centre  chair (-0.95, 0, -1.55), sitter faces -z (toward the video wall, back to the camera)
  ops_desk_right   chairs (1.98, 0, -0.75) and (1.98, 0, -1.65), sitters face +x
  pinboard         centre (-2.42, 1.62, -4.17), 1.0 w x 1.0 h, faces +z;  whiteboard centre (-2.96, 1.55, -3.3), faces +x, 1.3 w x 0.94 h; window (blinds) x -3, z -0.35..-2.35, y 1.12..2.55
  meeting_room     glass partition panes (page may add a transparent plane): x = 1.85 from z -2.3 to -4.2 (faces -x) and
                   z = -2.3 from x 1.85 to 3.0 (faces +z), glass y 0.05..2.95; door gap z -2.3..-2.95 on the x=1.85 side;
                   table centre (2.45, 0.74, -3.45), chairs at (2.45, 0, -2.9) facing -z and (2.45, 0, -3.98) facing +z
  VIDEO WALL screens (face plane z -4.034, all facing +z, each 1.07 w x 0.61 h, plain dark-blue faces for live content):
    s00 top-left (-1.13, 2.22, -4.034)   s01 top-centre (0, 2.22, -4.034)   s02 top-right (1.13, 2.22, -4.034)
    s10 bot-left (-1.13, 1.56, -4.034)   s11 bot-centre (0, 1.56, -4.034)   s12 bot-right (1.13, 1.56, -4.034)
  meeting-room TV face (2.45, 1.555, -4.13), 0.9 w x 0.5 h, faces +z
  world map on the right wall: centre (2.96, 1.75, -1.25), 1.5 w x 0.85 h, faces -x; posters at z -0.35 and -2.05
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bset import *
reset(); S = Set(); r = random.Random(11); pi = math.pi
def J(a): return r.uniform(-a, a)
# ---- big boxes become tiles: bset.cull keeps a face only if an eye sees its centre or near its corners, so one huge wall face
# whose centre hides behind a video wall or panelling (and whose corners sit inside the side walls) would be dropped whole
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
# ---- palette: bright, cool modern office with navy and signal-yellow accents
WALL = mat('wall', '#e4ebf2', wear='#c3ccd6', wearamt=.25, grime=.3, var=.05); NAVYW = mat('navyw', '#23458a', wear='#6a86c0', wearamt=.3, var=.08); YELW = mat('yelw', '#f4c22b', wear='#fff0b0', wearamt=.3)
TEALW = mat('tealw', '#1f8f9a', wear='#9fe0e4', wearamt=.3); CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25); REDW = mat('redw', '#d0342c', wear='#f0c0b0', wearamt=.4)
CONC = mat('conc', '#b9b2a6', 'concrete', wear='#d8d2c6', wearamt=.5, var=.12); CARP1 = mat('carp1', '#3c5f95', 'cloth', var=.12, grime=.3); CARP2 = mat('carp2', '#33507f', 'cloth', var=.12, grime=.3)
WHITE = mat('white', '#f3f4f2', wear='#b8bcc2', wearamt=.4, var=.04); OFFW = mat('offw', '#e8e6df', var=.05, grime=.3); ALU = mat('alu', '#b9c1ca', wear='#eef2f6', var=.08); DALU = mat('dalu', '#6c7581', wear='#b0b8c2', var=.1)
BLACK = mat('black', '#25262c', wear='#6a6c74', wearamt=.4, var=.08); PLAS = mat('plas', '#3a3d46', wear='#7a7e88', wearamt=.3, var=.06); RUB = mat('rub', '#2e2f36', var=.14)
OAK = mat('oak', '#d39a5c', 'wood', wear='#f0c890', wearamt=.4, col2='#a5703c'); OAKD = mat('oakd', '#8d5a30', 'wood', wear='#c08a54', wearamt=.4, col2='#5f3a1e')
CHB = mat('clchb', '#2357b8', 'cloth', var=.1); CHK = mat('clchk', '#2a2c35', 'cloth', var=.1); CHR = mat('clchr', '#c8392f', 'cloth', var=.1); CHO = mat('clcho', '#f08a24', 'cloth', var=.1)
CORK = mat('cork', '#c48a52', 'concrete', var=.22, grime=.25); PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15); INK = mat('ink', '#1f2030', 'flat', grime=0); BOARD = mat('board', '#f8fafb', 'flat', grime=.1)
CARD = mat('card', '#c39a62', 'concrete', wear='#e0c090', wearamt=.4, var=.12, grime=.3); TAPE = mat('tape', '#d8302a', 'flat', grime=.1); TAPEY = mat('tapey', '#f3c32a', 'flat', grime=.1)
STR = mat('str', '#e0261e', 'flat', grime=0); PINR = mat('pinr', '#e8302a', var=.05, grime=0); PINB = mat('pinb', '#2a62d8', var=.05, grime=0); PINY = mat('piny', '#f2c21e', var=.05, grime=0)
SCR = mat('scr', '#16336f', 'flat', grime=0); VWALL = mat('vwall', '#0f2453', 'flat', grime=0); SC1 = mat('sc1', '#4fc3ff', 'flat', grime=0); SC2 = mat('sc2', '#7cf0a0', 'flat', grime=0); SC3 = mat('sc3', '#ffb03a', 'flat', grime=0); SC4 = mat('sc4', '#ff5a6a', 'flat', grime=0)
LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); LEAF2 = mat('leaf2', '#2d7a3c', var=.16, grime=.2); SOIL = mat('soil', '#4a3326', 'concrete', var=.2); POT = mat('pot', '#e9e4da', wear='#a8a090', wearamt=.4); POTT = mat('pott', '#d0603a', wear='#f0a070', wearamt=.4)
FROSTG = mat('frostg', '#dde9f0', var=.04, grime=.1); SKY = mat('sky', '#a9d4f5', 'flat', grime=0); BLD = mat('bld', '#8fb0cc', 'flat', grime=0); BLD2 = mat('bld2', '#b6cde0', 'flat', grime=0)
MUGS = [mat('mug%d' % i, c, wear='#ffffff', wearamt=.3, var=.04) for i, c in enumerate(('#e8392f', '#f4f4f0', '#2f6fd8', '#f2b51e', '#2a2c34'))]
COFFEE = mat('coffee', '#3a2014', 'flat', grime=0); GLASSB = mat('glassb', '#7fb8e8', var=.05, grime=.1); GRNL = mat('grnl', '#3cff7a', 'flat', grime=0)
BINDS = [mat('bind%d' % i, c, var=.06) for i, c in enumerate(('#d8382e', '#2a5fc0', '#f0b020', '#2f9a52', '#30323a', '#e86a1e'))]
BULBC = mat('bulbc', '#eef6ff', glow=3); BULBL = mat('bulbcled', '#9fd8ff', glow=4); REDL = mat('redl', '#ff3a2a', glow=3)

HX, D, H = 3.0, 4.2, 2.98      # room half width, depth (back wall face), ceiling underside
CY0 = .8                       # ceiling starts this far back from the cut
# =============================================================== SHELL: raised floor, walls, ceiling in section
S.group('shell')
S.box((2 * HX + .5, D + .4, .1), (0, D / 2 + .1, -.36), CONC, bev=0)
T_ = .6
for i in range(10):
    for j in range(7):
        x0, y0 = -HX + i * T_, j * T_
        S.box((T_ - .008, T_ - .008, .028), (x0 + T_ / 2, y0 + T_ / 2, -.014 + J(.001)), CARP1 if (i + j) % 2 else CARP2, bev=.004, seg=1)
# cut edge of the raised floor: panels, pedestals, cable bundles in the void
S.box((2 * HX + .3, .03, .03), (0, .015, -.045), WHITE, bev=.004); S.box((2 * HX + .3, .012, .012), (0, -.002, -.006), YELW, bev=.002)
for i in range(11):
    x = -HX + .3 + i * .6; S.cyl(.018, .28, (x, .3, -.2), ALU, seg=10); S.cyl(.05, .012, (x, .3, -.305), ALU, seg=12); S.box((.09, .09, .012), (x, .3, -.06), ALU, bev=.002)
for k, (c, z, rr) in enumerate([(YELW, -.17, .03), (NAVYW, -.24, .026), (REDW, -.2, .02), (TEALW, -.27, .02)]):
    S.pipe([(-HX - .1, .16 + k * .07, z), (HX + .1, .16 + k * .07 + J(.02), z + J(.01))], rr, c, seg=10)
S.box((2 * HX + .3, .05, .3), (0, .0, -.16), CUT, bev=0) if False else None
S.box((2 * HX + .5, .05, .1), (0, .02, -.36), CUT, bev=.006)
# walls (back face at y = D, side faces at x = +-HX)
S.box((2 * HX + .5, .24, 3.75), (0, D + .12, 1.5), WALL, bev=0)
for sx in (-1, 1): S.box((.24, D + .24, 3.75), (sx * (HX + .12), D / 2 + .12 - .12, 1.5), WALL, bev=0)
for sx in (-1, 1):   # cut face of the side walls: plaster, studs, insulation
    S.box((.25, .03, 3.75), (sx * (HX + .12), -.015, 1.5), CUT, bev=.004); S.box((.05, .035, 3.75), (sx * (HX + .03), -.02, 1.5), WHITE, bev=.004)
    S.box((.12, .036, 3.6), (sx * (HX + .14), -.022, 1.5), YELW, bev=.01)
    for z in (.4, 1.2, 2.0, 2.8): S.box((.14, .04, .04), (sx * (HX + .14), -.025, z), ALU, bev=.004)
# navy dado and yellow pinstripe, skirting
S.box((2 * HX, .02, .95), (0, D - .01, .475), NAVYW, bev=.004); S.box((2 * HX, .025, .035), (0, D - .012, .965), YELW, bev=.004)
for sx in (-1, 1): S.box((.02, D, .95), (sx * (HX - .01), D / 2, .475), NAVYW, bev=.004); S.box((.025, D, .035), (sx * (HX - .012), D / 2, .965), YELW, bev=.004)
S.box((2 * HX, .03, .09), (0, D - .02, .045), BLACK, bev=.006)
for sx in (-1, 1): S.box((.03, D, .09), (sx * (HX - .02), D / 2, .045), BLACK, bev=.006)
# ceiling slab in section, grid tiles under it, plenum above
S.box((2 * HX + .5, D - CY0 + .1, .1), (0, (D + CY0) / 2 + .05, H + .19), CONC, bev=0)
S.box((2 * HX + .5, .03, .1), (0, CY0 - .015, H + .19), CUT, bev=.004)
for i in range(10):
    for j in range(6):
        y0 = CY0 + j * .6
        if y0 + .3 > D: continue
        lit_ = (i in (2, 5, 7)) and j in (1, 3, 5)
        S.box((.58, .58, .02), (-HX + .3 + i * .6, y0 + .3, H + .012), OFFW if not lit_ else WHITE, bev=.003, seg=1)
for i in range(11): S.box((.022, D - CY0, .025), (-HX + i * .6, (D + CY0) / 2, H), ALU, bev=.003, seg=1)
for j in range(7): S.box((2 * HX, .022, .025), (0, CY0 + j * .6, H), ALU, bev=.003, seg=1)
S.box((2 * HX + .3, .035, .06), (0, CY0, H - .01), WHITE, bev=.006)
S.group('plenum')
for k, x in enumerate((-1.8, .3, 2.1)):     # ducts and pipes over the ceiling, seen from the high camera
    S.box((.55, D - CY0 - .1, .28), (x, (D + CY0) / 2, H + .4), ALU, bev=.02, seg=2)
    for j in range(6): S.box((.57, .03, .3), (x, CY0 + .3 + j * .55, H + .4), DALU, bev=.008)
    S.box((.57, .02, .3), (x, CY0 + .02, H + .4), CUT, bev=.004)
S.pipe([(-2.7, CY0 + .02, H + .36), (-2.7, D - .1, H + .36)], .05, REDW, seg=12); S.pipe([(-1.1, CY0 + .02, H + .33), (-1.1, D - .1, H + .33)], .035, ALU, seg=10)
S.pipe([(1.1, CY0 + .02, H + .34), (1.1, D - .1, H + .34)], .03, TEALW, seg=10)
for y in (1.3, 2.4, 3.5): S.cyl(.04, .03, (-2.7, y, H + .36), DALU, 'y', 14)
for k in range(8): S.box((.02, .02, .3), (-2.4 + k * .7, 1.6, H + .38), DALU, bev=.003, seg=1)

# =============================================================== LIGHTS AND CABLE TRAYS under the ceiling
S.group('metal')
for i in (2, 5, 7):
    for j in (1, 3, 5):
        x = -HX + .3 + i * .6; y = CY0 + j * .6 + .3
        if y > D - .2: continue
        S.box((.6, .6, .03), (x, y, H - .012), WHITE, bev=.008); S.box((.54, .54, .01), (x, y, H - .03), BULBC, bev=.002, seg=1)
def tray(p0, p1, z, w=.3):
    a, b = Vector((*p0, z)), Vector((*p1, z)); d = (b - a); L = d.length; ang = math.atan2(d.y, d.x)
    with S.at(*((a + b) / 2), rz=ang):
        for sy in (-1, 1): S.box((L, .012, .07), (0, sy * w / 2, .03), YELW, bev=.003, seg=1)
        for k in range(int(L / .12)): S.box((.01, w, .01), (-L / 2 + .06 + k * .12, 0, 0), YELW, bev=0, seg=1)
        for q, c in enumerate([BINDS[1], BINDS[0], BINDS[4], BINDS[3], BINDS[1], BINDS[2]]): S.pipe([(-L / 2, -w / 2 + .04 + q * .045, .02 + (q % 2) * .012), (L / 2, -w / 2 + .04 + q * .045 + J(.01), .02 + (q % 2) * .012)], .014, c, seg=8)
        for k in range(max(2, int(L / 1.2) + 1)):
            xx = -L / 2 + .1 + k * (L - .2) / max(1, int(L / 1.2))
            for sy in (-1, 1): S.cyl(.006, H - z + .02, (xx, sy * (w / 2 + .01), (H - z) / 2 + .02), ALU, seg=6)
            S.box((.03, w + .06, .025), (xx, 0, -.012), ALU, bev=.004, seg=1)
tray((-1.55, CY0 + .1), (-1.55, D - .1), 2.72); tray((-1.4, 3.45), (1.6, 3.45), 2.72); tray((1.4, CY0 + .1), (1.4, 2.25), 2.72)
for x, y in ((-1.55, 1.5), (-1.55, 2.6)):   # cables dropping to the desks
    S.pipe([(x, y, 2.74), (x - .1, y, 2.3), (x - .25, y + .05, 1.6)], .01, BINDS[1], seg=6, fil=.3) if False else None

# =============================================================== BACK WALL: the video wall
S.group('wall')
VX, VZ, SW, SH = (-1.13, 0, 1.13), (1.56, 2.22), 1.10, .64
S.box((3.55, .1, 1.5), (0, D - .05, 1.89), PLAS, bev=.01)
for k in range(4): S.box((.05, .04, 1.52), (-1.69 + k * 1.127, D - .1, 1.89), DALU, bev=.006)
for x in VX:
    for z in VZ:
        S.box((SW, .06, SH), (x, D - .13, z), BLACK, bev=.012, seg=2)
        S.box((SW - .03, .006, SH - .03), (x, D - .163, z), VWALL, bev=0)
        S.box((.03, .004, .01), (x + SW / 2 - .05, D - .162, z - SH / 2 + .008), GRNL, bev=0)
S.box((3.62, .14, .1), (0, D - .08, 1.17), DALU, bev=.012)   # frame foot
# sign above the wall (invented unit)
S.box((2.4, .05, .26), (0, D - .03, 2.76), NAVYW, bev=.01); S.box((2.36, .01, .02), (0, D - .06, 2.65), YELW, bev=0)
S.text('CYBER CRIME UNIT', .17, (0, D - .062, 2.765), WHITE, font='din', sp=1.12)
for sx in (-1, 1):
    with S.at(sx * 1.03, D - .06, 2.765):   # little shield badges each side of the sign
        S.prism([(-.09, .1), (.09, .1), (.09, -.01), (0, -.11), (-.09, -.01)], -.02, .0, YELW); S.prism([(-.065, .075), (.065, .075), (.065, -.005), (0, -.08), (-.065, -.005)], -.03, -.02, NAVYW)
        S.text('*', .09, (0, -.032, -.01), WHITE)
# console under the wall: low cabinets, kit, LED strips
S.group('metal')
with S.at(0, D - .27, 0):
    S.box((3.4, .5, .7), (0, 0, .35), WHITE, bev=.02, seg=3); S.box((3.44, .54, .04), (0, 0, .72), OAKD, bev=.012)
    for k in range(6):
        x = -1.42 + k * .568; S.box((.54, .01, .58), (x, -.252, .36), OFFW, bev=.004); S.box((.12, .02, .02), (x, -.262, .58), ALU, bev=.006)
        for q in range(5): S.box((.36, .008, .012), (x, -.258, .14 + q * .03), DALU, bev=0, seg=1)
    for k, x in enumerate((-1.25, -.55, .5, 1.2)):   # network switches, routers on the console
        S.box((.42, .3, .06), (x, .02, .77), BLACK, bev=.008)
        for q in range(8): S.box((.022, .01, .014), (x - .16 + q * .045, -.132, .77), GRNL if (q + k) % 3 else SC3, bev=0, seg=1)
    S.box((.34, .26, .2), (0, .03, .84), PLAS, bev=.02); S.box((.28, .01, .12), (0, -.105, .86), SCR, bev=0); S.box((.2, .006, .02), (0, -.112, .88), SC2, bev=0)
    S.pipe([(-1.7, .2, .74), (-1.7, .2, 1.1), (-1.6, .22, 1.2)], .012, BINDS[4], seg=6, fil=.1)
    for k in range(5): S.pipe([(-1.0 + k * .45, .2, .74), (-1.0 + k * .45 + .1, .23, 1.15)], .008, BINDS[k % 5], seg=6)

# =============================================================== BACK LEFT: pinboard with red string, filing cabinet, evidence
S.group('props')
PX, PZ = -2.42, 1.62
with S.at(PX, D - .03, PZ):
    S.box((1.06, .04, 1.06), (0, 0, 0), OAK, bev=.012); S.box((.98, .01, .98), (0, -.022, 0), CORK, bev=0)
    pins = []
    for k, (u, v, w, h, kind) in enumerate([(-.32, .3, .2, .25, 1), (.05, .33, .2, .25, 1), (.34, .28, .18, .22, 1), (-.3, -.08, .22, .16, 2), (.0, -.02, .16, .2, 1),
                                            (.3, -.05, .2, .26, 3), (-.18, -.36, .26, .17, 2), (.2, -.36, .2, .15, 3), (-.42, .02, .1, .1, 4), (.43, -.33, .1, .1, 4)]):
        a = J(.08)
        with S.at(u, -.03, v, ry=a):
            S.box((w, .006, h), (0, 0, 0), PAPER, bev=.001, seg=1)
            if kind == 1:      # mugshot: grey ground, head and shoulders, name strip
                S.box((w * .84, .004, h * .7), (0, -.004, h * .1), mat('photog%d' % (k % 3), ('#8ea3b8', '#b0a48e', '#9cb4a0')[k % 3], 'flat', grime=0), bev=0, seg=1)
                S.cyl(w * .2, .004, (0, -.007, h * .2), mat('skin%d' % (k % 3), ('#e8b48c', '#c98a5e', '#f0c8a8')[k % 3], 'flat', grime=0), 'y', 14, bev=0)
                S.prism([(-w * .34, -h * .25), (w * .34, -h * .25), (w * .2, 0), (-w * .2, 0)], -.009, -.005, mat('shirt%d' % (k % 3), ('#33405a', '#6a2a2a', '#2f5a3a')[k % 3], 'flat', grime=0))
                S.box((w * .8, .004, h * .1), (0, -.005, -h * .38), INK, bev=0, seg=1)
            elif kind == 2:    # map or bank statement
                for q in range(5): S.box((w * .8, .004, .008), (0, -.004, h * .35 - q * h * .16), INK if q else REDW, bev=0, seg=1)
            elif kind == 3:    # screenshot printout
                S.box((w * .86, .004, h * .6), (0, -.004, h * .1), SCR, bev=0, seg=1); [S.box((w * (.3 + .4 * r.random()), .003, .007), (-w * .1, -.007, h * .3 - q * .03), SC2 if q % 2 else SC1, bev=0, seg=1) for q in range(4)]
            else: S.box((w, .006, h), (0, -.002, 0), mat('note%d' % k, ('#ffe45a', '#ff9ec4')[k % 2], 'flat', grime=.1), bev=.001, seg=1)
        pins.append((u, -.045, v + (h / 2 - .02 if kind != 4 else 0)))
    for k, p in enumerate(pins): S.sph(.013, p, [PINR, PINB, PINY][k % 3], seg=8)
    for a_, b_ in ((0, 1), (1, 2), (0, 3), (3, 4), (4, 1), (4, 5), (5, 2), (3, 6), (6, 7), (7, 5), (4, 7), (8, 0)): S.pipe([pins[a_], pins[b_]], .0028, STR, seg=4)
    S.box((.6, .006, .1), (0, -.026, .45), PAPER, bev=.001); S.text('OPERATION ???', .05, (0, -.031, .45), INK)
with S.at(-2.42, D - .32, 0):   # filing cabinet with evidence boxes on top and on the floor
    S.box((.5, .6, .72), (0, 0, .36), DALU, bev=.012)
    for q in range(2): S.box((.46, .01, .32), (0, -.302, .19 + q * .35), ALU, bev=.004); S.box((.16, .025, .03), (0, -.31, .3 + q * .35), BLACK, bev=.006); S.box((.08, .005, .04), (0, -.308, .24 + q * .35), PAPER, bev=0)
def evbox(x, y, z, rz=0, w=.44, d=.32, h=.27, lid=True, label=True):
    with S.at(x, y, z, rz=rz):
        S.box((w, d, h), (0, 0, h / 2), CARD, bev=.01)
        if lid: S.box((w + .02, d + .02, .06), (0, 0, h - .02), CARD, bev=.008)
        S.box((w + .025, .06, .004), (0, 0, h + .012), TAPE, bev=0) if lid else None
        S.box((.012, .06, h * .7), (-w / 2 - .006, 0, h * .5), TAPE, bev=0) if False else None
        S.box((w * .55, .004, h * .3), (0, -d / 2 - .012, h * .5), PAPER, bev=.001); S.text('EVIDENCE', min(.045, w * .11), (0, -d / 2 - .016, h * .55), TAPE); S.box((w * .45, .003, .008), (0, -d / 2 - .016, h * .42), INK, bev=0)
        S.box((.1, .004, .04), (-w * .3, -d / 2 - .014, h * .82), INK, bev=0, rot=(0, 0, 0))   # hand hole
evbox(-2.42, D - .32, .72, .05, .44, .32, .26); evbox(-2.45, D - .33, 1.04 - .04, -.08, .36, .28, .2) if False else None
evbox(-2.55, D - .95, 0, .12); evbox(-2.52, D - .97, .29, -.06, .4, .3, .24); evbox(-2.0, D - .8, 0, -.25, .4, .3, .22)
# tall plant in the back corner left of the video wall
def plant(x, y, s=1.0, pot=POT, kind=0):
    with S.at(x, y, 0, sc=s):
        S.lathe([(0, 0), (.15, 0), (.19, .45), (.2, .47), (.17, .47), (.0, .44)], (0, 0, 0), pot, 22); S.cyl(.165, .02, (0, 0, .43), SOIL, seg=18)
        if kind == 0:     # rubber plant / ficus: stems with big leaves
            for k in range(22):
                a = k * 2.4 + J(.3); h_ = .55 + (k / 22) * .95 + J(.06); rr = .08 + .22 * (1 - k / 26)
                p = (rr * math.cos(a), rr * math.sin(a), h_)
                S.pipe([(0, 0, .44), (p[0] * .5, p[1] * .5, h_ * .7), p], .007, OAKD, seg=5, fil=.2)
                with S.at(*p, rz=a, ry=-.6 + J(.3)):
                    S.grid(lambda u, v: ((u - .5) * .09 * math.sin(v * pi) * 1.4, v * .2, .02 * math.sin(v * pi) - .03 * v * v), 4, 6, LEAF if k % 3 else LEAF2)
        else:              # snake plant: tall blades
            for k in range(16):
                a = k * 2.4; rr = .03 + .07 * r.random(); h_ = .45 + .5 * r.random()
                with S.at(rr * math.cos(a), rr * math.sin(a), .44, rz=a, ry=J(.2)):
                    S.grid(lambda u, v: ((u - .5) * .07 * (1 - v * .7), .02 * math.sin(u * pi), v * h_), 3, 6, LEAF2 if k % 2 else LEAF)
plant(-1.9, D - .32, 1.0, POTT, 0)

# =============================================================== LEFT WALL: window with blinds, whiteboard, clocks
S.group('shell')
WY0, WY1, WZ0, WZ1 = .35, 2.35, 1.12, 2.55
S.box((.26, WY1 - WY0 + .02, WZ1 - WZ0 + .02), (-HX - .12, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2), SKY, bev=0)      # opening, filled by sky (cull leaves only what shows)
S.group('wall')
with S.at(-HX + .01, 0, 0):
    for y in (WY0, WY1): S.box((.08, .06, WZ1 - WZ0 + .1), (0, y, (WZ0 + WZ1) / 2), WHITE, bev=.01)
    for z in (WZ0, WZ1): S.box((.12, WY1 - WY0 + .1, .06), (.0, (WY0 + WY1) / 2, z), WHITE, bev=.01)
    S.box((.06, .04, WZ1 - WZ0), (-.01, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2), WHITE, bev=.006)
    S.box((.2, WY1 - WY0 + .14, .04), (.08, (WY0 + WY1) / 2, WZ0 - .04), WHITE, bev=.01)   # sill
    for k in range(16):    # venetian blinds, top half closed, bottom tilted open
        z = WZ1 - .06 - k * .085
        if z < WZ0 + .3: break
        S.box((.05, WY1 - WY0 - .06, .006), (.04, (WY0 + WY1) / 2, z), OFFW, bev=.002, seg=1, rot=(0, .9 if k > 5 else .1, 0))
    S.box((.07, WY1 - WY0 - .04, .04), (.045, (WY0 + WY1) / 2, WZ1 - .03), WHITE, bev=.008)
    S.pipe([(.06, WY0 + .1, WZ1 - .03), (.06, WY0 + .1, WZ0 + .55)], .003, OFFW, seg=4); S.cyl(.01, .05, (.06, WY0 + .1, WZ0 + .52), WHITE, seg=8)
S.group('far')     # city outside the window
S.box((.02, 6, 4), (-HX - 1.6, 1.4, 1.8), SKY, bev=0)
for k in range(9):
    y = -1 + k * .6 + J(.1); h = 1.0 + r.random() * 1.6; w = .35 + r.random() * .3
    S.box((.3, w, h), (-HX - 1.3 - (k % 2) * .2, y, .6 + h / 2), BLD if k % 2 else BLD2, bev=.01)
    for q in range(int(h / .2)): S.box((.31, w * .7, .04), (-HX - 1.3 - (k % 2) * .2, y, .8 + q * .2), BLD2 if k % 2 else BLD, bev=0, seg=1)
S.group('props')
with S.at(-HX + .02, 3.3, 1.55):   # whiteboard: timeline, arrows, marker notes, magnets
    S.box((.03, 1.36, 1.0), (0, 0, 0), ALU, bev=.01); S.box((.01, 1.3, .94), (.017, 0, 0), BOARD, bev=0); S.box((.08, 1.2, .03), (.04, 0, -.5), ALU, bev=.006)
    for q, c in enumerate((REDW, NAVYW, TEALW)): S.cyl(.008, .11, (.07, -.3 + q * .16, -.47), c, 'y', 8)
    P = lambda y, z: (.024, y, z)
    S.pipe([P(-.58, -.05), P(.58, -.05)], .004, NAVYW, seg=4)
    for k in range(6):
        y = -.5 + k * .2; S.pipe([P(y, -.09), P(y, -.01)], .003, NAVYW, seg=4)
        S.box((.004, .14, .1), (.024, y, .14 if k % 2 else -.24), mat('wnote%d' % (k % 3), ('#ffe45a', '#9ee8ff', '#ffb0d0')[k % 3], 'flat', grime=0), bev=0, seg=1, rot=(J(.1), 0, 0))
        for q in range(3): S.box((.004, .1 - q * .02, .006), (.027, y, (.17 if k % 2 else -.21) - q * .025), INK, bev=0, seg=1)
    S.pipe([P(-.3, .3), P(.05, .38), P(.4, .3)], .004, REDW, seg=4, fil=.1); S.pipe([P(.36, .34), P(.4, .3), P(.35, .27)], .004, REDW, seg=4, fil=0)
    S.text('WHO IS IT?', .08, (.026, .0, .3), REDW, rot=(pi / 2, 0, pi / 2), font='chalk')
    for q in range(4): S.cyl(.016, .012, (.028, -.6 + q * .4, .44), [PINR, PINB, PINY, PINR][q], 'x', 10)
for k, (city, off) in enumerate((('LONDON', 0), ('NEW YORK', -5), ('MOSCOW', 3), ('SINGAPORE', 8))):   # world clocks
    with S.at(-HX + .02, 2.75 + k * .36, 2.42):
        S.cyl(.13, .04, (0, 0, 0), WHITE, 'x', 26, bev=.01); S.cyl(.11, .006, (.022, 0, 0), BOARD, 'x', 26, bev=0); S.cyl(.135, .03, (.0, 0, 0), BLACK, 'x', 26, bev=.006) if False else None
        for q in range(12): a = q * pi / 6; S.box((.004, .008, .02), (.026, .09 * math.cos(a), .09 * math.sin(a)), INK, bev=0, seg=1, rot=(a, 0, 0))
        hh = (10 + off) % 12 * pi / 6
        S.box((.004, .01, .055), (.028, .027 * math.sin(hh), .027 * math.cos(hh)), INK, bev=0, seg=1, rot=(-hh, 0, 0)); S.box((.004, .007, .08), (.029, .04 * math.sin(.7), .04 * math.cos(.7)), REDW, bev=0, seg=1, rot=(-.7, 0, 0))
        S.box((.006, .3, .045), (.01, 0, -.18), NAVYW, bev=.004); S.text(city, .03, (.016, 0, -.18), WHITE, rot=(pi / 2, 0, pi / 2))

# =============================================================== DESKS, CHAIRS, MONITORS
def monitor(x, y, z, a=0, w=.54, h=.33, content=0):
    with S.at(x, y, z, rz=a):
        S.box((.22, .16, .012), (0, .04, .006), PLAS, bev=.004); S.box((.05, .03, .3), (0, .07, .16), PLAS, bev=.008)
        S.box((w, .028, h), (0, .04, .14 + h / 2), BLACK, bev=.008); S.box((w - .03, .004, h - .03), (0, .025, .14 + h / 2 + .005), SCR, bev=0, seg=1)
        zc = .14 + h / 2 + .005; ww, hh = w - .03, h - .03
        if content == 0:      # code / chat log
            for q in range(9): S.box((ww * (.2 + .6 * r.random()), .003, .011), (-ww / 2 + .03 + ww * .3 * 0 + ww * (.1 + .6 * r.random()) / 2 - .01, .022, zc + hh / 2 - .03 - q * .028), [SC1, SC2, SC1, SC3][q % 4], bev=0, seg=1)
        elif content == 1:    # graph
            S.box((ww * .86, .003, .004), (0, .022, zc - hh * .32), SC1, bev=0, seg=1)
            for q in range(7): bh = hh * (.15 + .5 * r.random()); S.box((ww * .08, .003, bh), (-ww * .38 + q * ww * .12, .022, zc - hh * .32 + bh / 2), [SC2, SC1, SC3][q % 3], bev=0, seg=1)
        elif content == 2:    # map with red dots
            S.box((ww * .9, .003, hh * .8), (0, .022, zc), mat('mapg', '#2b5a8a', 'flat', grime=0), bev=0, seg=1)
            for q in range(5): S.box((ww * (.1 + .2 * r.random()), .002, hh * (.1 + .2 * r.random())), (ww * J(.3), .02, zc + hh * J(.25)), mat('mapl', '#5f9a6a', 'flat', grime=0), bev=0, seg=1)
            for q in range(4): S.cyl(.008, .003, (ww * J(.35), .018, zc + hh * J(.3)), SC4, 'y', 8, bev=0)
        else:                 # windows of a forum / market
            for q in range(2): S.box((ww * .42, .003, hh * .75), (-ww * .23 + q * ww * .46, .022, zc - .01), mat('win%d' % q, ('#e8eef6', '#26304a')[q], 'flat', grime=0), bev=0, seg=1); S.box((ww * .42, .002, .02), (-ww * .23 + q * ww * .46, .02, zc + hh * .37), SC4 if q else SC1, bev=0, seg=1)
        S.box((.03, .004, .006), (w / 2 - .04, .024, .14 + .012), GRNL, bev=0, seg=1)
def keyboard(x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.box((.44, .15, .018), (0, 0, .009), PLAS, bev=.006)
        for i in range(13):
            for j in range(4): S.box((.026, .026, .01), (-.195 + i * .0325, -.05 + j * .033, .021), BLACK, bev=.003, seg=1)
        S.box((.16, .026, .01), (0, -.06, .021), BLACK, bev=.003, seg=1) if False else None
        S.sph(.03, (.3, -.01, .006), PLAS, sc=(.7, 1, .5), seg=10); S.box((.24, .2, .003), (.3, 0, .0015), NAVYW, bev=.001, seg=1)
def mug(x, y, z, k=0):
    with S.at(x, y, z, rz=J(pi)):
        S.lathe([(0, 0), (.036, 0), (.04, .095), (.036, .095), (.032, .01), (0, .01)], (0, 0, 0), MUGS[k % 5], 18); S.cyl(.034, .004, (0, 0, .08), COFFEE, seg=14, bev=0)
        S.pipe([(.036, 0, .075), (.065, 0, .07), (.065, 0, .03), (.036, 0, .025)], .007, MUGS[k % 5], seg=6, fil=.02)
def papers(x, y, z, n=4, a=0):
    for q in range(n): S.box((.21, .297, .002), (x + J(.03), y + J(.03), z + .001 + q * .0025), PAPER, bev=0, seg=1, rot=(0, 0, a + J(.25)))
def phone(x, y, z, a=0):
    with S.at(x, y, z, rz=a):
        S.box((.18, .2, .05), (0, 0, .025), BLACK, bev=.015, rot=(-.2, 0, 0)); S.box((.2, .05, .04), (0, .05, .07), BLACK, bev=.015)
        for i in range(3):
            for j in range(3): S.box((.025, .02, .01), (-.035 + i * .035, -.05 + j * .03, .055 - j * .006), WHITE, bev=.003, seg=1)
def binders(x, y, z, n=5, a=0):
    with S.at(x, y, z, rz=a):
        for q in range(n): c = BINDS[r.randrange(6)]; S.box((.05, .26, .3), (q * .056, 0, .15), c, bev=.008); S.box((.03, .005, .06), (q * .056, -.132, .2), PAPER, bev=0, seg=1); S.cyl(.009, .006, (q * .056, -.133, .08), BLACK, 'y', 10)
def chair(x, y, rz, col=CHK, back=-.12):
    """office chair, sitter faces local +y"""
    with S.at(x, y, 0, rz=rz):
        for k in range(5):
            a = k * math.tau / 5 + .3; S.pipe([(0, 0, .1), (.28 * math.cos(a), .28 * math.sin(a), .07)], .018, BLACK, seg=8, fil=0); S.sph(.028, (.3 * math.cos(a), .3 * math.sin(a), .03), RUB, seg=8)
        S.cyl(.05, .07, (0, 0, .1), BLACK, seg=12); S.cyl(.022, .3, (0, 0, .28), ALU, seg=10); S.box((.24, .2, .05), (0, 0, .42), BLACK, bev=.015)
        S.box((.5, .48, .07), (0, .02, .475), col, bev=.03, seg=3)
        S.pipe([(0, -.15, .44), (0, -.27, .5), (0, -.27, .62)], .025, BLACK, seg=8, fil=.06)
        with S.at(0, -.27, .9, rx=back): S.box((.46, .07, .55), (0, 0, 0), col, bev=.035, seg=3); S.box((.4, .02, .5), (0, -.04, 0), BLACK, bev=.01)
        for sx in (-1, 1): S.pipe([(sx * .22, -.05, .44), (sx * .26, -.05, .5), (sx * .26, .0, .64)], .014, BLACK, seg=6, fil=.04); S.box((.06, .26, .03), (sx * .26, .02, .655), BLACK, bev=.012)
def desk(x, y, rz, w=1.4, d=.72, mons=2, content=(0, 1), ped=1, stuff=0, mon_side=0):
    """desk; sitter on local -y, monitors along the back (+y). mon_side shifts the monitor pair along x"""
    with S.at(x, y, 0, rz=rz):
        S.box((w, d, .035), (0, 0, .7375), OAK, bev=.008); S.box((w + .004, d + .004, .012), (0, 0, .718), WHITE, bev=.004)
        for sx in (-1, 1):
            S.box((.05, d - .1, .04), (sx * (w / 2 - .06), 0, .03), WHITE, bev=.012); S.box((.06, .04, .68), (sx * (w / 2 - .06), 0, .36), WHITE, bev=.012)
        S.box((w - .16, .02, .3), (0, d / 2 - .06, .5), WHITE, bev=.006)
        S.box((.5, .05, .06), (0, d / 2 - .03, .66), DALU, bev=.008)                     # cable tray under the top
        S.pipe([(-.1, d / 2 - .05, .64), (-.12, d / 2 - .05, .2), (-.05, d / 2 + .02, .02)], .01, BINDS[4], seg=6, fil=.15)
        if ped:
            px = ped * (w / 2 - .3); S.box((.4, .55, .6), (px, -.05, .31), OFFW, bev=.012)
            for q in range(3): S.box((.38, .01, .18), (px, -.327, .13 + q * .19), WHITE, bev=.004); S.box((.12, .02, .015), (px, -.336, .2 + q * .19), ALU, bev=.005)
            S.cyl(.026, .03, (px - .15, -.25, .02), RUB, 'x', 8)
        top = .755
        ms = mon_side
        if mons == 2: monitor(ms - .29, d / 2 - .2, top, .18, content=content[0]); monitor(ms + .29, d / 2 - .2, top, -.18, content=content[1])
        elif mons == 1: monitor(ms, d / 2 - .2, top, 0, content=content[0])
        if mons == 3:     # hero desk: one monitor on the end turned to the sitter, everything else low so the face is clear
            ex = -(w / 2 - .2); monitor(ex, .1, top, .97, content=content[0]); keyboard(ex + .3, -.14, top, .55); mug(-.2, -.24, top, 0)
            papers(-.02, .05, top, 5, .15); phone(.64, .22, top, .3)
            return
        keyboard(ms, -.12, top); mug(ms - .5 if ms <= 0 else ms + .48, -.12, top, r.randrange(5))
        if stuff == 0: papers(ms + .5 if ms <= 0 else ms - .5, .0, top, 4, .2); phone(ms - .52 if ms <= 0 else ms + .52, .14, top, -.2)
        elif stuff == 1: binders(ms + .38 if ms <= 0 else ms - .62, .1, top, 4, 0); papers(ms - .48, .05, top, 2, -.3)
        else: papers(ms + .48, .05, top, 3, .2); S.box((.2, .14, .012), (ms - .5, .12, top + .006), mat('padl', '#ffe45a', 'flat', grime=.1), bev=.002, rot=(0, 0, .2))
        for q in range(3): S.box((.06, .004, .06), (ms - .29 + q * .3, d / 2 - .19 - .02, top + .45 + J(.02)), mat('sticky%d' % (q % 2), ('#ffe45a', '#ff9ec4')[q % 2], 'flat', grime=0), bev=0, seg=1, rot=(0, J(.2), .18 if q == 0 else -.18)) if mons == 2 else None
S.group('desks')
# left wall: two desks under the window, sitters face the wall (-x)
desk(-2.62, 1.0, pi / 2, 1.3, .7, 2, (0, 2), 1, 0); chair(-1.98, 1.0, pi / 2, CHB)
desk(-2.62, 2.25, pi / 2, 1.3, .7, 2, (3, 1), -1, 1); chair(-1.98, 2.25, pi / 2, CHK)
# centre island desk facing the video wall (back to camera)
desk(-.95, 2.05, 0, 1.4, .72, 2, (2, 0), 1, 2); chair(-.95, 1.55, 0, CHR)
# right wall desks, sitters face +x
desk(2.62, .75, -pi / 2, 1.2, .7, 2, (1, 3), 1, 2); chair(1.98, .75, -pi / 2, CHO)
desk(2.62, 1.65, -pi / 2, 1.0, .7, 1, (0,), -1, 1); chair(1.98, 1.65, -pi / 2, CHB)
# hero desk facing the camera: monitors at its left end turned to the sitter, face clear
desk(.75, 1.05, pi, 1.5, .76, 3, (2,), 0, 0)
chair(.75, 1.62, pi, CHB, -.08)
S.group('props')
evbox(.05, .45, 0, .3, .46, .34, .28); evbox(.08, .48, .3, -.1, .4, .3, .22)   # evidence boxes by the hero desk
with S.at(.38, 1.0, .755):   # seized laptop in an evidence bag on the hero desk
    S.box((.34, .24, .02), (0, 0, .01), DALU, bev=.008); S.box((.34, .02, .22), (0, .12, .12), DALU, bev=.008, rot=(-.25, 0, 0)); S.box((.3, .005, .18), (0, .107, .12), SCR, bev=0, rot=(-.25, 0, 0))
    S.grid(lambda u, v: ((u - .5) * .42, (v - .5) * .34, .028 + .012 * math.sin(u * 9) * math.sin(v * 7)), 8, 8, mat('clbag', '#e8f0f4', 'cloth', var=.05, grime=0))
    S.box((.12, .004, .06), (-.12, -.172, .03), TAPE, bev=0)
# =============================================================== RIGHT: glass meeting room
S.group('glass')
GX, GY = 1.85, 2.3
for y in (GY, 2.95, 3.6, D - .02): S.box((.05, .05, H), (GX, y, H / 2), ALU, bev=.008)
for x in (GX + .55, HX - .02): S.box((.05, .05, H), (x, GY, H / 2), ALU, bev=.008)
S.box((.06, D - GY, .06), (GX, (GY + D) / 2, H - .03), ALU, bev=.008); S.box((HX - GX, .06, .06), ((GX + HX) / 2, GY, H - .03), ALU, bev=.008)
S.box((.06, D - 2.95, .04), (GX, (2.95 + D) / 2, .02), ALU, bev=.006); S.box((HX - GX, .06, .04), ((GX + HX) / 2, GY, .02), ALU, bev=.006)
S.box((.012, D - 2.95 - .05, .2), (GX, (2.95 + D) / 2, 1.12), FROSTG, bev=0); S.box((HX - GX - .05, .012, .2), ((GX + HX) / 2, GY, 1.12), FROSTG, bev=0)
for k in range(14): S.box((.014, .05, .05), (GX, 3.0 + k * .085, 1.12), NAVYW, bev=0, seg=1)
for k in range(13): S.box((.05, .014, .05), (GX + .06 + k * .085, GY, 1.12), NAVYW, bev=0, seg=1)
S.box((.02, .05, .25), (GX, 2.95, 1.0), ALU, bev=.006) if False else None
S.box((.03, .3, .03), (GX + .03, 2.88, 1.0), ALU, bev=.01)   # door pull
S.box((.05, .55, .05), (GX - .03, 2.62, 2.2), ALU, bev=.01) if False else None
S.box((.5, .03, .14), (GX + .3, GY - .03, 2.3), NAVYW, bev=.006); S.text('BRIEFING 2', .07, (GX + .3, GY - .047, 2.3), WHITE)
S.group('desks')
with S.at(2.45, 3.45, 0):    # meeting table, chairs, TV, plant
    S.box((.95, 1.3, .04), (0, 0, .73), WHITE, bev=.012); S.cyl(.06, .7, (0, 0, .36), ALU, seg=14); S.box((.5, .7, .03), (0, 0, .015), ALU, bev=.01)
    papers(-.2, -.3, .75, 3, .4); papers(.2, .25, .75, 2, -.3); mug(.3, -.35, .75, 2); mug(-.25, .3, .75, 0); S.box((.14, .14, .02), (0, 0, .76), BLACK, bev=.01)
    S.box((.34, .24, .02), (.1, -.05, .76), DALU, bev=.008); S.box((.34, .02, .22), (.1, .07, .87), DALU, bev=.008, rot=(-.3, 0, 0))
chair(2.45, 2.9, 0, CHR); chair(2.45, 3.98, pi, CHR); chair(2.08, 3.45, -pi / 2, CHK) if False else None
S.group('wall')
S.box((.95, .05, .55), (2.45, D - .04, 1.55), BLACK, bev=.01); S.box((.9, .005, .5), (2.45, D - .067, 1.555), VWALL, bev=0)
S.box((1.15, .02, .95), (2.45, D - .01, .475), NAVYW, bev=0) if False else None
S.group('props')
plant(2.85, D - .3, .85, POT, 1)
with S.at(2.72, 2.08, 0):   # water cooler beside the meeting room
    S.box((.3, .3, .9), (0, 0, .45), WHITE, bev=.03, seg=3); S.box((.2, .02, .16), (0, -.155, .7), DALU, bev=.01); [S.box((.03, .03, .05), (q * .06, -.17, .74), [REDW, NAVYW][q > 0], bev=.006) for q in (-1, 1)]
    S.lathe([(0, 0), (.13, 0), (.14, .05), (.14, .3), (.12, .36), (.04, .4), (.04, .44), (0, .44)], (0, 0, .9), GLASSB, 22)
    for q in range(3): S.lathe([(.142, 0), (.142, .012)], (0, 0, .97 + q * .09), GLASSB, 22)
    S.box((.22, .02, .1), (0, -.151, .3), DALU, bev=.006); S.box((.12, .12, .14), (0, -.27, .07), DALU, bev=.01) if False else None
with S.at(2.72, 2.08, 0):   # cup dispenser, bin
    S.cyl(.03, .25, (.19, 0, .65), ALU, seg=10)
S.lathe([(0, 0), (.15, 0), (.17, .38), (0, .38)], (2.45, .25, 0), DALU, 18) if False else None
plant(-2.7, .3, .7, POTT, 1)
with S.at(1.75, .25, 0):       # printer on a cabinet at the front right
    S.box((.62, .45, .6), (0, 0, .3), OFFW, bev=.015)
    for q in range(2): S.box((.58, .01, .26), (0, -.226, .16 + q * .29), WHITE, bev=.004); S.box((.14, .015, .02), (0, -.234, .25 + q * .29), ALU, bev=.004)
    S.box((.52, .4, .3), (0, 0, .75), WHITE, bev=.03, seg=3); S.box((.4, .3, .02), (0, .02, .91), DALU, bev=.008); S.box((.12, .03, .06), (.18, -.2, .82), BLACK, bev=.006); S.box((.04, .005, .02), (.15, -.217, .83), GRNL, bev=0)
    papers(-.05, .0, .92, 3, .1)
# right wall over the desks: world map with pins and red routes (a readable map), wanted posters
S.group('props')
with S.at(HX - .02, 1.25, 1.75):
    S.box((.03, 1.6, .95), (0, 0, 0), NAVYW, bev=.01); S.box((.01, 1.5, .85), (-.017, 0, 0), mat('ocean', '#3f8fd0', 'flat', grime=.05), bev=0)
    LAND = mat('clland', '#8fd07a', 'flat', grime=.05)   # 'cl' = two-sided for the cull
    CONT = [[(-.95, .75), (-.55, .85), (-.3, .7), (-.35, .45), (-.5, .25), (-.6, .05), (-.7, .2), (-.85, .4), (-.95, .55)],
            [(-.55, .0), (-.4, -.1), (-.35, -.3), (-.45, -.7), (-.52, -.75), (-.55, -.4), (-.62, -.15)],
            [(-.1, .75), (.1, .8), (.15, .6), (.05, .45), (-.1, .5), (-.12, .62)],
            [(-.12, .38), (.15, .4), (.25, .15), (.2, -.1), (.1, -.5), (.0, -.5), (-.05, -.1), (-.18, .15)],
            [(.15, .8), (.75, .85), (.9, .65), (.8, .35), (.6, .15), (.45, .2), (.3, .35), (.15, .45)],
            [(.62, -.3), (.85, -.3), (.88, -.5), (.7, -.6), (.6, -.48)], [(-.42, .9), (-.2, .92), (-.25, .78), (-.38, .78)]]
    for poly in CONT:
        with S.at(-.028, 0, 0, rz=pi / 2): S.prism([(-u * .7, v * .4) for u, v in poly], -.004, .004, LAND)
    pts = [(-.02 * .7, .62 * .4), (-.45 * .7, .45 * .4), (.25 * .7, .65 * .4), (-.02 * .7, .1 * .4), (.65 * .7, .05 * .4)]
    for k, (u, v) in enumerate(pts): S.sph(.016, (-.035, -u, v), [PINR, PINY, PINR, PINB, PINR][k], seg=8)
    for a_, b_ in ((0, 1), (0, 2), (0, 3), (2, 4)): S.pipe([(-.034, -pts[a_][0], pts[a_][1]), (-.04, -(pts[a_][0] + pts[b_][0]) / 2, (pts[a_][1] + pts[b_][1]) / 2 + .06), (-.034, -pts[b_][0], pts[b_][1])], .004, STR, seg=4, fil=.2)
    S.box((.012, .5, .08), (-.02, 0, .52), YELW, bev=.004); S.text('TRACE', .06, (-.027, 0, .52), INK, rot=(pi / 2, 0, -pi / 2))
for k, y in enumerate((.35, 2.05)):     # wanted / appeal posters either side
    with S.at(HX - .02, y, 1.75, rx=J(.03)):
        S.box((.008, .36, .5), (0, 0, 0), PAPER, bev=.002); S.box((.009, .32, .07), (-.002, 0, .19), REDW, bev=0, seg=1); S.text('WANTED' if k == 0 else 'APPEAL', .05, (-.008, 0, .19), WHITE, rot=(pi / 2, 0, -pi / 2))
        S.box((.009, .2, .22), (-.002, 0, .02), mat('photog%d' % k, ('#8ea3b8', '#b0a48e')[k], 'flat', grime=0), bev=0, seg=1); S.cyl(.05, .006, (-.006, 0, .05), mat('skin%d' % k, ('#e8b48c', '#c98a5e')[k], 'flat', grime=0), 'x', 14, bev=0)
        for q in range(3): S.box((.009, .26 - q * .05, .012), (-.002, 0, -.14 - q * .03), INK, bev=0, seg=1)
def bin_(x, y):
    S.lathe([(0, 0), (.12, 0), (.14, .34), (.13, .34), (.11, .02), (0, .02)], (x, y, 0), DALU, 18); S.grid(lambda u, v: (x + .13 * math.cos(u * math.tau) * (1 + .05 * math.sin(u * 30)), y + .13 * math.sin(u * math.tau), .3 + v * .06 + .01 * math.sin(u * 17)), 18, 2, PAPER)
bin_(-2.2, .45); bin_(-.3, 2.35); bin_(2.25, 1.2); bin_(1.35, 1.3)
with S.at(-HX + .12, 2.68, 0):   # fire extinguisher on a bracket
    S.box((.04, .14, .3), (-.08, 0, .72), DALU, bev=.008); S.cyl(.075, .5, (0, 0, .55), REDW, seg=18, bev=.03); S.cyl(.03, .08, (0, 0, .84), BLACK, seg=10); S.box((.09, .03, .02), (.02, 0, .9), BLACK, bev=.006)
    S.pipe([(.03, 0, .86), (.08, 0, .82), (.09, 0, .5)], .012, BLACK, seg=6, fil=.05); S.box((.006, .1, .12), (.074, 0, .58), PAPER, bev=0)
for x, y, a in ((-2.35, 1.35, 1.2), (2.4, .6, -1.6), (-.6, 1.85, .4)):   # headsets on desks
    with S.at(x, y, .757, rz=a):
        S.pipe([(-.08, 0, .015), (-.08, 0, .06), (0, 0, .11), (.08, 0, .06), (.08, 0, .015)], .008, BLACK, seg=6, fil=.06)
        for sx in (-1, 1): S.cyl(.04, .035, (sx * .08, 0, .03), PLAS, 'x', 14, bev=.01)


# =============================================================== LIGHT
world('#c8d8f0', .45)
area((-1.5, -4.8, 5.0), (0, 2.0, 1.2), 2.4, 420, '#fff2e0'); area((4.2, -3.2, 2.6), (0, 2.2, 1.4), 2.5, 150, '#d8e6ff'); area((-4.2, -2.6, 2.2), (0, 2.0, 1.2), 2.0, 90, '#e8f0ff')   # key, fills
for i in (2, 5, 7):
    for j in (1, 3, 5):
        x = -HX + .3 + i * .6; y = CY0 + j * .6 + .3
        if y < D - .2: area((x, y, H - .06), (x, y, 0), .55, 30, '#f4f8ff')
area((-HX - .8, 1.35, 1.9), (0, 1.35, .8), 1.6, 220, '#eaf4ff', sy=1.2)                     # window
area((0, D - .5, 1.9), (0, 1.0, 1.2), 3.4, 70, '#6aa8ff', sy=1.2)                          # video wall glow
area((0, 2.0, H + 1.6), (0, 2.0, H), 4, 160, '#fff4e4'); area((0, -1, -.2), (0, .3, -.2), 2, 30, '#d8e8ff')   # plenum, floor void
VIEWS = {'wide': ((0, -9.4, 2.3), (0, 2.0, 1.45), 6.5), 'high': ((0, -8.2, 5.6), (0, 2.1, 1.0), 6.6), 'wall': ((-.35, -2.2, 1.7), (0, 3.3, 1.65), 3.1),
         'desk': ((.6, -1.1, 1.3), (.75, 1.6, 1.0), 1.8), 'pin': ((-.9, .6, 1.6), (-2.3, 3.6, 1.45), 2.0), 'meet': ((.2, -.4, 1.7), (2.3, 2.9, 1.3), 2.4), 'right': ((-1.0, -.5, 1.6), (2.6, 1.3, 1.45), 2.2)}
ATLAS = {'a': ['shell', 'plenum', 'far'], 'b': ['wall', 'metal', 'glass'], 'c': ['desks'], 'd': ['props']}
EYES = [(x, y, z) for x in (-3, -1.5, 0, 1.5, 3) for y in (-6, -2.5) for z in (.6, 1.6, 2.6, 5.0)] + [(x, y, z) for x in (-2, -.8, .4, 1.4) for y in (.3, 1.3, 2.4, 3.3) for z in (.9, 1.7)] + [(-1, -1, 6.5), (1, -1, 6.5), (0, -1.6, -.15), (-2, -1.4, -.2), (2, -1.4, -.2), (2.4, 2.8, 1.5)]
# ---- Linux / no-GPU: bset.denoise renders through EEVEE, which needs OpenGL; this does the same with Cycles + the CPU compositor
def denoise_cpu(px):
    """bset.denoise without EEVEE (no GL on Linux): an empty 1-sample Cycles render drives the compositor's Open Image Denoise"""
    h, w = px.shape[:2]; img = bpy.data.images.new('dn', w, h, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
    a = np.ones((h, w, 4), np.float32); a[..., :3] = px; img.pixels.foreach_set(a.ravel()); img.update(); tmp = os.path.join(bpy.app.tempdir, 'dn_in.exr'); img.filepath_raw = tmp; img.file_format = 'OPEN_EXR'; img.save(); bpy.data.images.remove(img)
    sc = bpy.data.scenes.new('dn'); g = bpy.data.node_groups.new('dn', 'CompositorNodeTree'); g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); sc.compositing_node_group = g; sc.render.use_compositing = True; sc.render.compositor_device = 'CPU'
    im = g.nodes.new('CompositorNodeImage'); im.image = bpy.data.images.load(tmp); im.image.colorspace_settings.name = 'Non-Color'; dn = g.nodes.new('CompositorNodeDenoise'); out = g.nodes.new('NodeGroupOutput'); g.links.new(im.outputs[0], dn.inputs[0]); g.links.new(dn.outputs[0], out.inputs[0])
    c = bpy.data.objects.new('dnc', bpy.data.cameras.new('dnc')); sc.collection.objects.link(c); sc.camera = c
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.view_settings.view_transform = 'Standard'; p = os.path.join(bpy.app.tempdir, 'dn_out.exr'); sc.render.filepath = p; bpy.ops.render.render(write_still=True, scene='dn')
    r = bpy.data.images.load(p, check_existing=False); r.colorspace_settings.name = 'Non-Color'; q = np.empty(w * h * r.channels, np.float32); r.pixels.foreach_get(q); q = q.reshape(h, w, -1)[..., :3]
    for i in (r, im.image): bpy.data.images.remove(i)
    bpy.data.scenes.remove(sc); return q
import bset
if sys.platform != 'darwin': bset.denoise = denoise_cpu
# ---- denser visibility test for the cull: bset.cull tries the centre and 85% toward each corner, so a big face that is half hidden
# (a chair back behind its cushion, panelling behind the judge's chair) can be dropped and leave a hole. Here every face larger than
# a few cm2 is also tried at 30/60/90% toward each corner and near each edge midpoint.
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
import bset; bset.main(S, VIEWS, 'copsroom', ATLAS, EYES)
