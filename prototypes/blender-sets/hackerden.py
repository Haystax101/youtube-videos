"""A hacker's small 2017 Michigan apartment bedroom, cut open at the front: a desk along the left wall with a glass-sided gaming PC
(RGB strips), two monitors, a boom mic and headset, a pile of energy-drink cans and an open pizza box; a red gaming chair; a bed with
a messy duvet against the right wall; a window in the back wall onto a snowy night street; posters (invented, no logos), string
lights, a mini fridge, clothes on the floor. Bright and saturated, lit warm with cool screen glow.

  /tmp/bpyv/bin/python hackerden.py -- preview /tmp/h.png wide,desk,window,bed 45 12
  /tmp/bpyv/bin/python hackerden.py -- bake /tmp/bk_den 2048 1024 32 ; python3 pack.py /tmp/bk_den sets/hackerden

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; room x -2.4..2.4, floor y 0, back wall face z -3.4,
ceiling underside y 2.6 from z -0.7 back). Facings are unit vectors in x/z. (A preview prints the MARK lines.)
  hacker_chair     gaming chair (-1.45, 0, -1.75), seat top y 0.52, sitter faces -x (toward the monitors on the left wall;
                   profile from the front, swivel to face +z for the camera). Headset hangs on the monitor arm, mic on a boom.
  monitors         desk along the left wall, top y 0.75, x -2.4..-1.7, z -0.95..-2.6
      front screen centre (-2.173, 1.084, -1.428), 0.56 w x 0.32 h, faces (0.940, 0, 0.342)
      back screen  centre (-2.194, 1.084, -2.022), 0.56 w x 0.32 h, faces (0.995, 0, 0.099)
      boom mic capsule (-1.92, 1.11, -1.55); headset on a stand (-1.9, 0.75, -2.32); energy-drink cans on the desk front end
  pc               glass-sided gaming tower on the desk's back end, glass side centre (-2.036, 1.01, -2.45), 0.44 x 0.44, faces +x
  bed              against the right wall x 1.3..2.35, z -1.25..-3.3, mattress top y 0.55; sit on its edge at (1.2, 0, -2.0) facing -x
                   (seat height 0.55) or lie along it, head at the back (pillow z -3.0)
  stand_centre     open floor x -0.9..1.0, z -0.6..-2.6 (rug); stand at (0, 0, -1.6)
  window           back wall, opening centre (-0.1, 1.55, -3.4), 1.3 w x 1.1 h, faces +z; snowy street beyond
  minifridge       (-2.05, 0, -0.55), top y 0.84 (cans on it);  door (closet) on the right wall at z -0.1..-0.95
  dresser          (0.95, 0, -3.15), top y 0.82 (console, controller, plant); laundry basket (1.0, 0, -0.32); can pile (-1.8, 0, -2.85)
  pizza box        open on the bed at (1.6, 0.69, -1.6); laptop open on the bed at (1.75, 0.7, -2.25)
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bset import *
reset(); S = Set(); r = random.Random(31); pi = math.pi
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
    w = S.M @ Vector(p); s = f'MARK {name:14s} ({w.x:.3f}, {w.z:.3f}, {-w.y:.3f})'
    if n: d = S.M.to_3x3() @ Vector(n); s += f'  faces ({d.x:.3f}, {d.z:.3f}, {-d.y:.3f})'
    MARKS.append(s + ('  ' + note if note else ''))

WALL = mat('wall', '#7d8de0', wear='#a8b4f0', wearamt=.25, grime=.3, var=.05); WALL2 = mat('wall2', '#5a68c4', wear='#8a96e0', wearamt=.3, var=.06)
TRIM = mat('trim', '#f3f0e6', wear='#ffffff', wearamt=.3, var=.04); CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25); CONC = mat('conc', '#b9b2a6', 'concrete', var=.12)
PLANK = mat('plank', '#c98a4e', 'wood', wear='#e8b47a', wearamt=.35, col2='#9a6234'); PLANK2 = mat('plank2', '#b87a42', 'wood', wear='#e0a870', wearamt=.35, col2='#8a5428')
RUG = mat('clrug', '#e2563a', 'cloth', var=.12); RUG2 = mat('clrug2', '#f4c23a', 'cloth', var=.1)
WHITE = mat('white', '#f3f4f2', wear='#b8bcc2', wearamt=.4, var=.04); OFFW = mat('offw', '#e8e6df', var=.05, grime=.3); ALU = mat('alu', '#b9c1ca', wear='#eef2f6', var=.08); DALU = mat('dalu', '#6c7581', wear='#b0b8c2', var=.1)
BLACK = mat('black', '#25262c', wear='#6a6c74', wearamt=.4, var=.08); PLAS = mat('plas', '#3a3d46', wear='#7a7e88', wearamt=.3, var=.06); RUB = mat('rub', '#2e2f36', var=.14)
OAK = mat('oak', '#d39a5c', 'wood', wear='#f0c890', wearamt=.4, col2='#a5703c'); OAKD = mat('oakd', '#8d5a30', 'wood', wear='#c08a54', wearamt=.4, col2='#5f3a1e')
DESKB = mat('deskb', '#2a2c38', wear='#6a6e80', wearamt=.4, var=.06)
CHR = mat('clchr', '#d8302a', 'leather', var=.08); CHK = mat('clchk', '#24252c', 'leather', var=.08)
DUV = mat('clduv', '#3fb8a8', 'cloth', var=.1); DUV2 = mat('clduv2', '#f2f0e8', 'cloth', var=.06); SHEETB = mat('clsheetb', '#2f4f9a', 'cloth', var=.08); PIL = mat('clpil', '#f6f2e6', 'cloth', var=.05)
HOOD = mat('clhood', '#e8902a', 'cloth', var=.1); JEAN = mat('cljean', '#3a5a9a', 'cloth', var=.1); SOCK = mat('clsock', '#f2f2ee', 'cloth', var=.06); TEE = mat('cltee', '#30323a', 'cloth', var=.1)
PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15); INK = mat('ink', '#1f2030', 'flat', grime=0); CARD = mat('card', '#d8b07a', 'concrete', wear='#f0d0a0', wearamt=.4, var=.1, grime=.25)
SCR = mat('scr', '#16336f', 'flat', grime=0); GRNL = mat('grnl', '#3cff7a', 'flat', grime=0)
RGBM = mat('rgbm', '#ff3ad8', 'flat', grime=0); RGBC = mat('rgbc', '#3ae8ff', 'flat', grime=0); RGBV = mat('rgbv', '#8a4aff', 'flat', grime=0); GLASSD = mat('glassd', '#1e2440', 'flat', grime=0)
CANS = [mat('can%d' % i, c, wear='#e8eef4', wearamt=.5, var=.05) for i, c in enumerate(('#2ad04a', '#f23a8a', '#1e6ef0', '#f4d21e', '#141418'))]
CANL = mat('canl', '#d8dee6', wear='#ffffff', wearamt=.5)
PIZZA = mat('pizza', '#f2b23a', var=.1); PEP = mat('pep', '#c8302a', var=.08); CRUST = mat('crust', '#d88a3a', var=.1)
SKY = mat('sky', '#203a8a', 'flat', grime=0); SNOW = mat('snow', '#f4f8ff', var=.04, grime=.05); HOUSE1 = mat('house1', '#b8503a', wear='#e08a6a', wearamt=.3); HOUSE2 = mat('house2', '#4a7a9a', wear='#8ab4d0', wearamt=.3)
HOUSE3 = mat('house3', '#e8c86a', wear='#fff0b0', wearamt=.3); WINY = mat('winy', '#ffd86a', 'flat', grime=0); ROAD = mat('road', '#4a4e60', 'concrete', var=.1); CARR = mat('carr', '#d83a3a', wear='#ff9a8a', wearamt=.4)
POST = [mat('post%d' % i, c, 'flat', grime=.05) for i, c in enumerate(('#ff5a8a', '#ffd23a', '#2ad0e8', '#1a1a40', '#7a3aff', '#3ae87a', '#ff8a2a'))]
BULB = mat('bulb', '#fff0c4', glow=3); BULBC = mat('bulbc', '#eef6ff', glow=3); REDL = mat('redl', '#ff3a2a', glow=3)
NAVY = mat('navy', '#25427f', wear='#6a86c0', wearamt=.35, var=.08); YEL = mat('yel', '#f6c623', wear='#fff0b0', wearamt=.3)
LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); POTT = mat('pott', '#d0603a', wear='#f0a070', wearamt=.4); SOIL = mat('soil', '#4a3326', 'concrete', var=.2)

HX, D, H = 2.4, 3.4, 2.6
CY0 = .7
WX0, WX1, WZ0, WZ1 = -.75, .55, 1.0, 2.1    # window opening in the back wall
WT = .22
# =============================================================== SHELL
S.group('shell')
S.box((2 * HX + .5, D + .4, .12), (0, D / 2 + .1, -.06), CONC, bev=0)
for k in range(int(2 * HX / .16) + 1):     # laminate planks along y, staggered
    x = -HX + .08 + k * .16; y = -(k * .37 % 1.2)
    while y < D:
        L = 1.2; y0, y1 = max(y, 0), min(y + L, D)
        if y1 - y0 > .02: S.box((.155, y1 - y0 - .004, .018), (x, (y0 + y1) / 2, .009), PLANK if (k + int(y * 3)) % 2 else PLANK2, bev=.003, seg=1)
        y += L
S.box((2 * HX + .5, .04, .13), (0, .0, -.06), CUT, bev=.004)
S.box((2 * HX + .3, .03, .025), (0, .015, .012), OAKD, bev=.004)
# back wall around the window, side walls
S.box((WX0 + HX + .25, WT, 3.4), ((-HX - .25 + WX0) / 2, D + WT / 2, 1.5), WALL, bev=0)
S.box((HX + .25 - WX1, WT, 3.4), ((WX1 + HX + .25) / 2, D + WT / 2, 1.5), WALL, bev=0)
S.box((WX1 - WX0, WT, WZ0 + .2), ((WX0 + WX1) / 2, D + WT / 2, (WZ0 - .2) / 2), WALL, bev=0)
S.box((WX1 - WX0, WT, 3.2 - WZ1), ((WX0 + WX1) / 2, D + WT / 2, (WZ1 + 3.2) / 2), WALL, bev=0)
for sx in (-1, 1): S.box((.24, D + .24, 3.4), (sx * (HX + .12), D / 2, 1.5), WALL, bev=0)
for sx in (-1, 1):
    S.box((.25, .03, 3.4), (sx * (HX + .12), -.015, 1.5), CUT, bev=.004); S.box((.05, .035, 3.4), (sx * (HX + .03), -.02, 1.5), TRIM, bev=.004)
    for z in range(8): S.box((.2, .036, .012), (sx * (HX + .14), -.022, .2 + z * .4), DALU, bev=.002, seg=1)
# skirting and a picture rail; accent wall behind the bed
S.box((2 * HX, .03, .1), (0, D - .015, .05), TRIM, bev=.006)
for sx in (-1, 1): S.box((.03, D, .1), (sx * (HX - .015), D / 2, .05), TRIM, bev=.006)
S.box((.012, 2.2, 2.0), (HX - .006, 2.2, 1.1), WALL2, bev=0)
# ceiling slab in section, plaster underside
S.box((2 * HX + .5, D - CY0 + .3, .14), (0, (D + CY0) / 2 + .15, H + .07), CONC, bev=0)
S.box((2 * HX + .5, .03, .14), (0, CY0 - .015, H + .07), CUT, bev=.004)
S.box((2 * HX, D - CY0, .02), (0, (D + CY0) / 2, H - .01), OFFW, bev=0)
S.box((2 * HX, .05, .06), (0, CY0, H - .03), TRIM, bev=.008)
S.group('metal')
with S.at(.2, 2.0, H):    # ceiling light (flush dome)
    S.cyl(.2, .03, (0, 0, -.025), WHITE, seg=24); S.sph(.17, (0, 0, -.04), BULBC, sc=(1, 1, .35), seg=20, rot=(pi, 0, 0))
S.cyl(.05, .02, (-1.0, 2.7, H - .015), WHITE, seg=14)    # smoke detector

# =============================================================== WINDOW and the snowy street outside
S.group('wall')
with S.at(0, D, 0):
    for x in (WX0, WX1): S.box((.08, .08, WZ1 - WZ0 + .1), (x, -.02, (WZ0 + WZ1) / 2), TRIM, bev=.01)
    for z in (WZ0, WZ1): S.box((WX1 - WX0 + .1, .08, .07), ((WX0 + WX1) / 2, -.02, z), TRIM, bev=.01)
    S.box((.05, .05, WZ1 - WZ0), ((WX0 + WX1) / 2, .02, (WZ0 + WZ1) / 2), TRIM, bev=.006); S.box((WX1 - WX0, .05, .05), ((WX0 + WX1) / 2, .02, (WZ0 + WZ1) / 2 + .1), TRIM, bev=.006)
    S.box((WX1 - WX0 + .2, .2, .04), ((WX0 + WX1) / 2, -.08, WZ0 - .04), TRIM, bev=.01)    # sill
    # snow piled on the outer sill and frost in the pane corners
    S.grid(lambda u, v: (WX0 + u * (WX1 - WX0), .12 + v * .08, WZ0 - .02 + .05 * math.sin(v * pi) * (1 - abs(u - .5)) + .01 * math.sin(u * 23)), 12, 3, SNOW)
    # curtains bunched both sides
    for sx, x in ((-1, WX0 - .18), (1, WX1 + .18)):
        S.grid(lambda u, v, x=x: (x + (u - .5) * .3, -.1 + .04 * math.sin(u * pi * 5), WZ1 - 1.25 + v * 1.5), 10, 6, mat("clcurt", '#f2a83a', 'cloth', var=.1))
    S.cyl(.012, WX1 - WX0 + .8, ((WX0 + WX1) / 2, -.12, WZ1 + .27), ALU, 'x', 8)
    mark('window', ((WX0 + WX1) / 2, 0, (WZ0 + WZ1) / 2), (0, -1, 0), '1.3 w x 1.1 h opening')
S.group('far')
S.box((8, .1, 5), (0, D + 5.0, 2.0), SKY, bev=0)
S.box((8, 4.6, .04), (0, D + 2.6, -.4), SNOW, bev=0)
S.box((8, 1.0, .04), (0, D + 2.0, -.37), ROAD, bev=0)
for k in range(9): S.box((.4, .08, .01), (-3.6 + k * .9, D + 2.0, -.345), YEL, bev=0, seg=1)
for k, (x, c, w, h) in enumerate(((-2.4, HOUSE1, 1.5, 1.4), (-.6, HOUSE2, 1.6, 1.6), (1.2, HOUSE3, 1.4, 1.3), (2.9, HOUSE1, 1.5, 1.5))):
    with S.at(x, D + 3.6, -.4):
        S.box((w, 1.0, h), (0, 0, h / 2), c, bev=.02)
        S.prism([(-w / 2 - .1, h), (w / 2 + .1, h), (0, h + .6)], -.55, .55, c) if False else None
        with S.at(0, 0, 0): S.prism([(-w / 2 - .12, h), (w / 2 + .12, h), (0, h + .55)], -.55, .55, SNOW, front=SNOW)
        for q in range(2): S.box((.28, .04, .3), (-w / 4 + q * w / 2, -.51, h * .55), WINY, bev=.005); S.box((.32, .05, .03), (-w / 4 + q * w / 2, -.52, h * .55 - .16), SNOW, bev=.005)
        S.box((.28, .04, .55), (0, -.51, .27), OAKD, bev=.005)
        S.box((w, .15, .1), (0, -.55, .05), SNOW, bev=.03)
for k, x in enumerate((-1.6, 1.9)):   # street lamps with a glowing head
    S.cyl(.03, 2.4, (x, D + 2.6, .8), BLACK, seg=8); S.box((.25, .12, .06), (x - .1, D + 2.6, 2.0), BLACK, bev=.01); S.box((.18, .08, .02), (x - .1, D + 2.6, 1.965), BULB, bev=0)
with S.at(.5, D + 1.9, -.36, rz=.05):     # parked car under snow
    S.box((1.6, .7, .4), (0, 0, .3), CARR, bev=.06, seg=3); S.box((.9, .62, .3), (-.1, 0, .62), CARR, bev=.06, seg=3)
    S.box((.85, .6, .08), (-.1, 0, .8), SNOW, bev=.04, seg=3); S.box((1.62, .72, .05), (.0, 0, .51), SNOW, bev=.02) if False else S.box((.4, .66, .05), (.6, 0, .52), SNOW, bev=.02)
    for sx in (-1, 1): S.cyl(.14, .1, (sx * .5, -.33, .14), BLACK, 'y', 14, bev=.02)
    S.box((.86, .005, .24), (-.1, -.312, .62), mat('carw', '#6aa0d8', 'flat', grime=0), bev=0)
for k in range(70):   # falling snow
    S.sph(.012 + .008 * r.random(), (J(2.8), D + .5 + 3 * r.random(), r.random() * 3.0), SNOW, seg=6)
for k in range(5):    # snowy shrubs along the street
    S.sph(.3, (-3 + k * 1.5 + J(.2), D + 2.9, -.3), SNOW, sc=(1.2, 1, .6), seg=10)

# =============================================================== DESK on the left wall: PC, monitors, mic, cans, pizza
S.group('desk')
DX0, DX1, DY0, DY1, TOP = -2.4, -1.7, .95, 2.6, .75
dcx, dcy = (DX0 + DX1) / 2, (DY0 + DY1) / 2
S.box((DX1 - DX0, DY1 - DY0, .035), (dcx, dcy, TOP - .0175), DESKB, bev=.008)
S.box((.02, DY1 - DY0 - .1, .02), (DX1 - .005, dcy, TOP - .01), RGBC, bev=0, seg=1)                  # LED strip on the desk edge
for y in (DY0 + .05, DY1 - .05):
    S.box((DX1 - DX0 - .1, .05, .05), (dcx, y, .03), BLACK, bev=.01); S.box((.05, .05, TOP - .06), (dcx + .2, y, (TOP - .06) / 2 + .03), BLACK, bev=.01)
    S.box((.05, .05, TOP - .06), (dcx - .2, y, (TOP - .06) / 2 + .03), BLACK, bev=.01)
S.box((.03, DY1 - DY0 - .1, .04), (dcx - .2, dcy, .1), BLACK, bev=.008)
S.box((.5, .6, .003), (dcx + .05, 1.65, TOP + .0015), mat('mousepad', '#2a2a40', 'flat', grime=.1), bev=.001, seg=1)
S.box((.5, .6, .004), (dcx + .05, 1.65, TOP + .002), RGBV, bev=0, seg=1) if False else None
def monitor(x, y, z, a=0, w=.58, h=.34, name=None):
    with S.at(x, y, z, rz=a):
        S.box((.26, .18, .012), (0, .05, .006), BLACK, bev=.004); S.box((.05, .03, .32), (0, .07, .17), BLACK, bev=.008)
        S.box((w, .025, h), (0, .04, .16 + h / 2), BLACK, bev=.008); S.box((w - .02, .004, h - .025), (0, .026, .16 + h / 2 + .004), SCR, bev=0, seg=1)
        S.box((w - .04, .006, .012), (0, .055, .16 + h / 2 - h / 2 + .01), RGBM, bev=0, seg=1)
        if name: mark(name, (0, .024, .16 + h / 2 + .004), (0, -1, 0), f'{w - .02:.2f} w x {h - .025:.2f} h')
MA = 1.222   # screen normal (0.94, -0.34): toward the sitter and a little toward the camera
monitor(-2.15, 1.42, TOP, MA, name='monitorF'); monitor(-2.17, 2.02, TOP, MA + .25, name='monitorR')
with S.at(-1.95, 1.72, TOP):   # keyboard with RGB underglow, mouse
    S.box((.15, .44, .02), (0, 0, .01), BLACK, bev=.006); S.box((.16, .45, .004), (0, 0, .002), RGBC, bev=0, seg=1)
    for i in range(4):
        for j in range(14): S.box((.028, .026, .012), (-.05 + i * .033, -.2 + j * .031, .026), (PLAS, RGBM if (i + j) % 7 == 0 else PLAS)[1], bev=.003, seg=1)
    S.sph(.032, (.02, .32, .01), BLACK, sc=(1.3, .8, .5), seg=10); S.box((.004, .02, .004), (.02, .32, .026), RGBC, bev=0, seg=1)
with S.at(-2.15, 2.45, TOP):   # gaming tower: glass side facing +x, RGB fans
    S.box((.48, .22, .5), (0, 0, .25), BLACK, bev=.012, rot=(0, 0, pi / 2))
    S.box((.006, .44, .44), (.113, 0, .26), GLASSD, bev=0)
    for k, z in enumerate((.12, .26, .4)):
        S.cyl(.06, .01, (.1, .14, z), BLACK, 'x', 18, bev=0); S.lathe([(.055, -.004), (.06, 0), (.055, .004)], (.105, .14, z), (RGBM, RGBC, RGBV)[k], 20, rot=(0, pi / 2, 0))
        for q in range(5): S.box((.004, .05, .012), (.106, .14, z), PLAS, bev=0, seg=1, rot=(q * pi / 5, 0, 0))
    S.box((.006, .02, .44), (.114, -.21, .26), RGBM, bev=0, seg=1); S.box((.006, .44, .02), (.114, 0, .47), RGBC, bev=0, seg=1)
    S.box((.1, .12, .1), (.04, -.05, .14), mat('gpu', '#3a3d46', var=.05), bev=.01); S.box((.004, .16, .02), (.105, -.06, .2), RGBV, bev=0, seg=1)
    S.box((.004, .04, .04), (.114, -.18, .06), GRNL, bev=0)
    mark('pc', (.114, 0, .26), (1, 0, 0), 'glass side 0.44 x 0.44')
with S.at(-2.3, 1.15, TOP):    # boom mic arm clamped to the desk front end, pop filter
    S.box((.06, .08, .06), (0, 0, .03), BLACK, bev=.008); S.pipe([(0, 0, .05), (.05, .02, .45), (.32, .25, .5), (.38, .38, .38)], .012, BLACK, seg=6, fil=.05)
    with S.at(.38, .4, .34, rz=.6): S.cyl(.03, .14, (0, 0, 0), DALU, 'z', 14, bev=.01); S.cyl(.032, .04, (0, 0, .05), mat('mesh', '#1a1a20', 'cloth', var=.2), 'z', 14, bev=.01)
    S.cyl(.07, .004, (.44, .46, .36), mat('clpop', '#20222a', 'cloth', var=.1), 'x', 18, bev=0) if False else None
    mark('mic', (.38, .4, .36))
with S.at(-1.9, 2.32, TOP):    # headset on a stand
    S.cyl(.06, .015, (0, 0, .008), BLACK, seg=14); S.cyl(.01, .28, (0, 0, .15), BLACK, seg=8)
    S.pipe([(0, -.09, .19), (0, -.09, .26), (0, 0, .33), (0, .09, .26), (0, .09, .19)], .012, BLACK, seg=6, fil=.06)
    for sy in (-1, 1): S.cyl(.05, .04, (0, sy * .095, .2), RGBM, 'y', 16, bev=.012); S.cyl(.042, .042, (0, sy * .098, .2), CHK, 'y', 16, bev=.01)
    S.pipe([(0, -.11, .19), (-.04, -.14, .12), (-.03, -.12, .08)], .004, BLACK, seg=4, fil=.03)
def can(x, y, z, k, tilt=0, rz=0):
    with S.at(x, y, z, rx=tilt, rz=rz):
        S.lathe([(0, 0), (.028, 0), (.031, .01), (.031, .105), (.026, .118), (0, .118)], (0, 0, 0), CANS[k % 5], 16)
        S.cyl(.026, .003, (0, 0, .119), CANL, seg=12, bev=0); S.box((.03, .004, .06), (0, -.031, .06), CANL if k % 5 != 4 else RGBC, bev=0, seg=1)
        S.box((.004, .03, .06), (.031, 0, .06), (YEL, CANL, YEL, CANS[4], CANS[0])[k % 5], bev=0, seg=1)
for k, (x, y) in enumerate(((-1.85, 1.08), (-1.95, 1.2), (-2.05, 1.06), (-1.83, 2.1))): can(x, y, TOP, k)
for k, (x, y) in enumerate(((-2.25, 1.75), (-2.28, 1.85))): can(x, y, TOP, k + 2, tilt=pi / 2, rz=J(1)) if False else can(x, y, TOP, k + 2)
with S.at(-1.92, 2.0, TOP, rz=.3): S.box((.28, .2, .02), (0, 0, .01), PAPER, bev=.002); [S.box((.2, .004, .006), (0, -.06 + q * .03, .021), INK, bev=0, seg=1) for q in range(4)] if False else S.box((.2, .14, .003), (0, 0, .022), POST[1], bev=0, seg=1)
# cables down the back
for q, c in enumerate((BLACK, PLAS, RGBC)): S.pipe([(-2.35, 2.3 - q * .08, TOP), (-2.37, 2.3 - q * .08, .4), (-2.3, 2.2 - q * .1, .03)], .008, c if q < 2 else BLACK, seg=6, fil=.15)
S.box((.35, .07, .05), (-2.2, 1.9, .03), BLACK, bev=.01); [S.box((.012, .006, .012), (-2.32 + q * .05, 1.864, .05), GRNL if q % 2 else REDL, bev=0, seg=1) for q in range(5)]   # power strip
with S.at(-2.25, 2.55, 1.35):   # wall shelf over the desk: router with lights, figures, books
    S.box((.25, .9, .025), (0, 0, 0), OAK, bev=.006); S.box((.02, .1, .1), (-.115, -.35, -.05), BLACK, bev=.004); S.box((.02, .1, .1), (-.115, .35, -.05), BLACK, bev=.004)
    S.box((.16, .26, .04), (0, -.25, .035), WHITE, bev=.01); [S.box((.006, .012, .008), (.083, -.35 + q * .04, .035), GRNL, bev=0, seg=1) for q in range(6)]
    for q in range(2): S.cyl(.005, .18, (-.04, -.35 + q * .2, .14), WHITE, seg=6)
    for q, c in enumerate((POST[0], POST[2], POST[4], POST[5])): S.box((.16, .04, .22 - q * .02), (0, .1 + q * .045, .135 - q * .01), c, bev=.008)
    S.sph(.05, (0, .38, .08), POST[1], seg=12); S.sph(.035, (0, .38, .16), WHITE, seg=10)     # a little figure
S.group('desk')
# the gaming chair (red and black bucket seat), sitter faces -x
with S.at(-1.45, 1.75, 0, rz=pi / 2):
    for k in range(5):
        a = k * math.tau / 5 + .3; S.pipe([(0, 0, .1), (.3 * math.cos(a), .3 * math.sin(a), .07)], .02, BLACK, seg=8, fil=0); S.sph(.03, (.32 * math.cos(a), .32 * math.sin(a), .032), RUB, seg=8)
    S.cyl(.055, .08, (0, 0, .1), BLACK, seg=12); S.cyl(.025, .28, (0, 0, .28), ALU, seg=10); S.box((.26, .22, .05), (0, 0, .42), BLACK, bev=.015)
    S.box((.52, .5, .08), (0, .02, .48), CHK, bev=.035, seg=3); S.box((.3, .46, .02), (0, .02, .525), CHR, bev=.008)
    for sx in (-1, 1): S.box((.08, .5, .06), (sx * .24, .02, .53), CHR, bev=.03, seg=3)
    with S.at(0, -.26, .52, rx=-.14, sc=.9):
        S.box((.52, .1, .9), (0, 0, .45), CHK, bev=.04, seg=3); S.box((.26, .03, .78), (0, .045, .43), CHR, bev=.012)
        for sx in (-1, 1): S.box((.09, .14, .6), (sx * .23, .02, .4), CHR, bev=.04, seg=3); S.box((.1, .12, .2), (sx * .2, .03, .85), CHK, bev=.04, seg=3)
        S.box((.24, .1, .12), (0, .08, .7), CHR, bev=.05, seg=3)      # head pillow
        S.box((.03, .06, .08), (0, .07, .1), CHR, bev=0) if False else None
    for sx in (-1, 1): S.pipe([(sx * .24, -.05, .44), (sx * .28, -.05, .52), (sx * .28, .0, .66)], .016, BLACK, seg=6, fil=.04); S.box((.08, .28, .04), (sx * .28, .02, .68), BLACK, bev=.015)
    mark('hacker_chair', (0, 0, .525), (0, 1, 0), 'seat top')

# =============================================================== BED on the right wall
S.group('bed')
BX0, BX1, BY0, BY1 = 1.3, 2.35, 1.25, 3.3
bcx, bcy = (BX0 + BX1) / 2, (BY0 + BY1) / 2
S.box((BX1 - BX0, BY1 - BY0, .26), (bcx, bcy, .2), OAKD, bev=.015)
for sx in (-1, 1):
    for sy in (-1, 1): S.box((.07, .07, .08), (bcx + sx * (BX1 - BX0 - .1) / 2, bcy + sy * (BY1 - BY0 - .1) / 2, .04), OAKD, bev=.01)
S.box((BX1 - BX0 + .04, .08, .85), (bcx, BY1 - .02, .43), OAK, bev=.02)                     # headboard
for q in range(5): S.box((.12, .02, .5), (BX0 + .15 + q * .19, BY1 - .07, .5), OAKD, bev=.006)
S.box((BX1 - BX0 - .04, BY1 - BY0 - .1, .2), (bcx, bcy - .03, .43), SHEETB, bev=.06, seg=3)  # mattress
mark('bed_edge', (BX0 - .1, 2.0, .55), (-1, 0, 0), 'sit on the edge, seat height 0.55')
for q, (x, y, a) in enumerate(((bcx - .22, BY1 - .25, .1), (bcx + .24, BY1 - .22, -.15))):
    with S.at(x, y, .6, rz=a): S.sph(.22, (0, 0, 0), PIL, sc=(1, .5, .32), seg=14)
def duv(u, v):     # messy duvet: thrown back on the left, lumpy, hanging over the near side
    x = BX0 - .12 + u * (BX1 - BX0 + .14); y = BY0 - .02 + v * (BY1 - BY0 - .5)
    z = .565 + .05 * (1 + math.sin(u * 5.3 + v * 7) * math.sin(v * 4.1 + 1)) + .02 * (1 + math.sin(u * 13 + v * 9)) + .04 * math.sin(u * pi)
    if u < .12: z = .57 - (.12 - u) / .12 * .45; x = BX0 - .04 - (.12 - u) * .25
    if v < .06: z -= (.06 - v) / .06 * .35
    if v > .8: z += (v - .8) * .5 * math.sin(u * 3)
    return (x, y, max(z, .04))
S.grid(duv, 22, 18, [DUV, DUV2], mids=lambda u, v: 1 if (int(u * 8) + int(v * 7)) % 2 == 0 and False else 0)
for k in range(7): S.box((.008, BY1 - BY0 - .6, .004), (BX0 + .15 + k * .14, bcy - .25, .56 + .05 * math.sin(k)), DUV2, bev=0, seg=1) if False else None
with S.at(1.75, 2.25, .7, rz=.4):    # laptop open on the bed
    S.box((.32, .22, .018), (0, 0, .01), DALU, bev=.006); S.box((.32, .015, .21), (0, .11, .115), DALU, bev=.006, rot=(-.3, 0, 0)); S.box((.29, .004, .17), (0, .1, .115), SCR, bev=0, rot=(-.3, 0, 0))
with S.at(1.6, 1.6, .69, rz=-.3):  # open pizza box on the bed
    S.box((.42, .42, .03), (0, 0, .015), CARD, bev=.005); S.box((.42, .02, .42), (0, .22, .22), CARD, bev=.005, rot=(-.35, 0, 0))
    S.cyl(.18, .015, (0, 0, .035), CRUST, seg=24, bev=.006); S.cyl(.165, .006, (0, 0, .045), PIZZA, seg=24, bev=0)
    S.prism([(0, 0), (.18, 0), (.18 * math.cos(1.0), .18 * math.sin(1.0))], -.05, -.03, CARD) if False else None
    for q in range(8): S.cyl(.022, .004, (.11 * math.cos(q * .8 + .3) * (.4 + .6 * (q % 2)), .11 * math.sin(q * .8 + .3) * (.4 + .6 * (q % 2)), .05), PEP, seg=10, bev=0)
    for q in range(2): S.box((.008, .36, .004), (0, 0, .052), CRUST, bev=0, seg=1, rot=(0, 0, q * pi / 2 + .4))
    S.text('PIZZA', .06, (0, .24, .24), PEP, rot=(pi / 2 - .35, 0, 0))
with S.at(2.2, .85, 0):    # bedside crate with lamp and phone charger, against the right wall in front of the bed
    S.box((.36, .3, .36), (0, 0, .18), OAK, bev=.01); [S.box((.37, .31, .02), (0, 0, .06 + q * .12), OAKD, bev=.004) for q in range(3)]
    S.cyl(.06, .02, (0, .03, .37), BLACK, seg=14); S.cyl(.01, .2, (0, .03, .47), BLACK, seg=8); S.lathe([(.13, 0), (.09, .14), (0, .14)], (0, .03, .52), mat('clshade', '#f4c23a', 'cloth', var=.06), 18)
    S.box((.07, .14, .01), (-.08, -.06, .365), BLACK, bev=.004)
    can(.1, -.05, .36, 0)

# =============================================================== WALLS: posters, string lights, door; floor: fridge, clothes, cans, rug
S.group('wall')
def poster(x, y, z, w, h, kind, rz=0, rot=0):
    with S.at(x, y, z, rz=rz):
        with S.at(0, 0, 0, ry=rot):
            S.box((w, .006, h), (0, 0, 0), WHITE, bev=.001, seg=1); S.box((w - .03, .004, h - .03), (0, -.004, 0), POST[3] if kind != 2 else POST[1], bev=0, seg=1)
            if kind == 0:     # synthwave sunset: sun with stripes, grid
                S.cyl(w * .3, .004, (0, -.008, h * .05), POST[0], 'y', 24, bev=0)
                for q in range(4): S.box((w * .62, .004, .012), (0, -.01, h * (-.02 - q * .05)), POST[3], bev=0, seg=1)
                for q in range(5): S.box((w * .9, .004, .006), (0, -.01, -h * .25 - q * .04), POST[4], bev=0, seg=1)
                S.text('NEON CITY', w * .11, (0, -.011, h * .38), POST[2], font='impact')
            elif kind == 1:   # pixel alien
                pix = ['..x...x..', '...x.x...', '..xxxxx..', '.xx.x.xx.', 'xxxxxxxxx', 'x.xxxxx.x', 'x.x...x.x', '...xx.xx.']
                s_ = w * .08
                for j, row in enumerate(pix):
                    for i, ch in enumerate(row):
                        if ch == 'x': S.box((s_, .004, s_), ((i - 4) * s_, -.009, h * .15 - j * s_), POST[5], bev=0, seg=1)
                S.text('GAME OVER', w * .13, (0, -.011, -h * .36), POST[1], font='impact')
            elif kind == 2:   # skate / band style: big lettering
                S.text('NO\nSIGNAL', w * .2, (0, -.01, 0), POST[3], font='impact', line=.9)
                S.box((w * .8, .004, .02), (0, -.009, -h * .35), POST[0], bev=0, seg=1)
            else:             # space shuttle / planet
                S.cyl(w * .26, .004, (w * .1, -.008, h * .1), POST[6], 'y', 24, bev=0); S.cyl(w * .4, .004, (w * .1, -.009, h * .1), POST[2], 'y', 24, bev=0) if False else None
                S.box((w * .7, .004, .012), (w * .1, -.009, h * .1), POST[2], bev=0, seg=1, rot=(0, .3, 0))
                for q in range(9): S.box((.01, .004, .01), (w * J(.4), -.009, h * J(.4)), WHITE, bev=0, seg=1)
                S.text('ORBIT', w * .14, (0, -.011, -h * .36), POST[1], font='impact')
            for sx in (-1, 1): S.sph(.008, (sx * (w / 2 - .02), -.008, h / 2 - .02), POST[0], seg=6)
poster(-HX + .005, 1.2, 1.75, .5, .7, 0, rz=pi / 2)       # over the desk
poster(-HX + .005, 2.0, 1.85, .42, .58, 1, rz=pi / 2, rot=.04)
poster(-1.35, D - .005, 1.65, .55, .75, 2, rot=-.03)        # back wall left of the window
poster(1.05, D - .005, 1.7, .45, .62, 3, rot=.05)           # back wall right of the window
poster(HX - .02, 2.3, 1.55, .6, .42, 0, rz=-pi / 2, rot=-.02)  # over the bed
# string lights: sagging along the back wall top and over the bed
def lights(pts):
    P = []
    for a, b in zip(pts[:-1], pts[1:]):
        a, b = Vector(a), Vector(b)
        for k in range(16): t = k / 16; p = a.lerp(b, t); p.z -= .12 * math.sin(t * pi); P.append(p)
    P.append(Vector(pts[-1])); S.pipe([tuple(p) for p in P], .003, BLACK, seg=4, fil=.01, arc=1)
    for k, p in enumerate(P[1:-1:2]): S.sph(.016, (p.x, p.y, p.z - .02), BULB, sc=(1, 1, 1.3), seg=8)
lights([(-HX + .1, D - .04, 2.45), (-.9, D - .04, 2.45), (.6, D - .04, 2.45), (HX - .1, D - .04, 2.45)])
lights([(HX - .04, 1.25, 2.4), (HX - .04, 2.3, 2.4), (HX - .04, 3.3, 2.4)])
with S.at(HX - .02, .52, 0):   # closet door on the right wall, front
    S.box((.06, .9, 2.08), (0, 0, 1.04), TRIM, bev=.012)
    S.box((.04, .8, 2.0), (-.03, 0, 1.0), WHITE, bev=.01)
    for q in range(2): S.box((.01, .62, .82), (-.05, 0, .55 + q * .95), OFFW, bev=.006)
    S.cyl(.025, .06, (-.07, -.3, 1.0), ALU, 'x', 12)
    S.box((.01, .3, .4), (-.06, .05, 1.6), POST[2], bev=0) if False else None
    S.pipe([(-.07, .1, 1.85), (-.12, .1, 1.82)], .008, ALU, seg=6) ; S.grid(lambda u, v: (-.14 - .05 * math.sin(v * pi), .1 + (u - .5) * .3, 1.82 - v * .55), 6, 6, HOOD)   # hoodie on a hook
S.group('props')
with S.at(-2.05, .55, 0):     # mini fridge with stickers and cans on top
    S.box((.48, .5, .84), (0, 0, .42), WHITE, bev=.025, seg=3); S.box((.02, .46, .78), (.25, 0, .43), OFFW, bev=.012)
    S.box((.03, .04, .3), (.27, -.18, .55), DALU, bev=.01)
    for q, (yy, zz, c) in enumerate(((.05, .6, POST[0]), (.12, .35, POST[2]), (-.05, .2, POST[1]))): S.box((.004, .12, .1), (.262, yy, zz), c, bev=0, rot=(J(.3), 0, 0))
    for q in range(3): can(-.12 + q * .1, J(.1), .84, q)
    mark('minifridge', (0, 0, .84))
# energy-drink can pile on the floor by the desk, more cans by the bin
pile = [(0, 0, 0), (.065, 0, 0), (.13, 0, 0), (.195, 0, 0), (.0325, 0, .118), (.0975, 0, .118), (.1625, 0, .118), (.065, 0, .236), (.13, 0, .236), (.0975, 0, .354)]
for k, (x, y, z) in enumerate(pile): can(-2.32 + y, 2.85 + x * .0 + x, z, k) if False else can(-1.95 + x, 2.85, z, k * 3)
for k in range(6): can(-1.1 + J(.25), 2.75 + J(.25), .0, k, tilt=pi / 2, rz=J(pi)) if k % 2 else can(-1.15 + J(.2), 2.85 + J(.15), .0, k + 1)
with S.at(-.95, 3.0, 0): S.lathe([(0, 0), (.13, 0), (.15, .32), (.14, .32), (.12, .02), (0, .02)], (0, 0, 0), BLACK, 18)
for q in range(4): S.sph(.05, (-.95 + J(.06), 3.0 + J(.06), .32 + q * .015), PAPER, sc=(1, 1, .7), seg=8)
# clothes on the floor: hoodie, jeans, tee, socks, sneakers
def heap(x, y, s, m, seed):
    rr = random.Random(seed)
    ph = [rr.uniform(0, 6) for _ in range(4)]
    S.grid(lambda u, v: (x + (u - .5) * s * (1 + .2 * math.sin(v * 5 + ph[0])), y + (v - .5) * s * .8 * (1 + .2 * math.sin(u * 4 + ph[1])),
                         .02 + max(0, .07 * math.sin(u * pi) * math.sin(v * pi) + .03 * math.sin(u * 9 + ph[2]) * math.sin(v * 7 + ph[3]))), 10, 8, m)
heap(-.55, 1.0, .55, HOOD, 1); heap(.55, .75, .5, JEAN, 2)
with S.at(-.55, 1.0, 0, rz=.5):      # hoodie sleeves and hood, jeans legs
    for sx in (-1, 1): S.pipe([(sx * .2, .05, .05), (sx * .38, -.1, .04), (sx * .42, -.32, .035)], .045, HOOD, seg=8, fil=.12)
    S.sph(.12, (0, .25, .06), HOOD, sc=(1, .8, .45), seg=12)
with S.at(.55, .75, 0, rz=-.7):
    for sx in (-1, 1): S.box((.15, .62, .05), (sx * .085, -.42, .03), JEAN, bev=.022, seg=3, rot=(0, 0, sx * .12))
    S.box((.06, .03, .02), (0, .1, .1), mat('brassb', '#d8a83a', var=.05), bev=.006); heap(.85, 2.9, .45, TEE, 3); heap(-.2, 2.2, .18, SOCK, 4); heap(.2, 1.9, .14, SOCK, 5)
for k, (x, y, a) in enumerate(((.9, 1.25, .4), (1.15, 1.05, -.2))):     # sneakers
    with S.at(x, y, 0, rz=a): S.box((.11, .28, .08), (0, 0, .05), WHITE, bev=.035, seg=3); S.box((.115, .285, .03), (0, 0, .015), POST[0], bev=.01); S.box((.09, .12, .05), (0, -.06, .1), WHITE, bev=.02)
# rug in the middle
S.box((1.8, 1.6, .012), (-.05, 1.85, .024), RUG, bev=.004)
for k in range(4): S.box((1.6 - k * .3, .04, .004), (-.05, 1.2 + k * .4, .032), RUG2, bev=0, seg=1)
with S.at(1.0, .32, 0):        # laundry basket overflowing, guitar case leaning
    S.lathe([(0, 0), (.2, 0), (.24, .45), (.22, .45), (.18, .02), (0, .02)], (0, 0, 0), mat('basket', '#3ac0e0', wear='#a0f0ff', wearamt=.3), 20)
    heap(0, 0, .4, DUV2, 9) if False else S.grid(lambda u, v: ((u - .5) * .44, (v - .5) * .44, .42 + .1 * math.sin(u * pi) * math.sin(v * pi) + .03 * math.sin(u * 11)), 8, 8, TEE)
with S.at(.15, D - .15, 0):     # radiator under the window
    for q in range(10): S.box((.07, .08, .6), (-.4 + q * .09, 0, .4), WHITE, bev=.02)
    S.pipe([(-.5, 0, .1), (.5, 0, .1)], .015, WHITE, seg=8); S.pipe([(.5, 0, .1), (.55, 0, .1), (.55, .05, 0)], .012, ALU, seg=6, fil=.03)
with S.at(.95, 3.15, 0):       # dresser: console, controller, lamp, plant, framed photo; a backpack and skateboard beside it
    S.box((.62, .42, .82), (0, 0, .41), mat('dress', '#f2f0e6', wear='#c8c4b8', wearamt=.4, var=.05), bev=.012)
    for q in range(3): S.box((.58, .012, .22), (0, -.213, .14 + q * .26), mat('dressf', '#3ac0e0', wear='#a0f0ff', wearamt=.35, var=.05), bev=.006); S.cyl(.018, .025, (0, -.23, .18 + q * .26), ALU, 'y', 10)
    S.box((.3, .2, .05), (-.08, 0, .845), BLACK, bev=.01); S.box((.004, .05, .006), (-.08, -.102, .85), RGBC, bev=0, seg=1)       # console
    with S.at(.12, -.08, .82, rz=.4): S.box((.13, .06, .03), (0, 0, .015), WHITE, bev=.012); [S.cyl(.014, .02, (sx * .045, .0, .03), BLACK, 'z', 8) for sx in (-1, 1)]
    S.lathe([(0, 0), (.06, 0), (.08, .12), (0, .12)], (.22, .1, .82), POTT, 14); [S.box((.012, .03, .2), (.22 + J(.03), .1 + J(.03), .98), LEAF, bev=.006, rot=(J(.4), J(.4), 0)) for q in range(6)]
    S.box((.12, .02, .16), (-.2, .12, .9), OAKD, bev=.006, rot=(-.15, 0, 0)); S.box((.09, .004, .12), (-.2, .108, .9), POST[2], bev=0, rot=(-.15, 0, 0))
    S.box((.3, .14, .4), (.5, .05, .2), mat('clpack', '#2a62d8', 'cloth', var=.1), bev=.06, seg=3); S.box((.22, .03, .16), (.5, -.03, .15), mat('clpack2', '#f2c21e', 'cloth', var=.1), bev=.03)
with S.at(-.58, 3.3, 0, rx=-.25):   # skateboard leaning on the back wall
    S.box((.2, .03, .78), (0, 0, .42), POST[0], bev=.012); S.box((.21, .005, .76), (0, -.017, .42), BLACK, bev=0, seg=1)
    for z in (.18, .66): S.box((.14, .04, .03), (0, .03, z), ALU, bev=.008); [S.cyl(.025, .025, (sx * .08, .055, z), YEL, 'x', 10) for sx in (-1, 1)]
with S.at(-1.0, 1.25, 0): S.box((.36, .3, .06), (0, 0, .03), mat('clshoebox', '#e23a3a', 'cloth', var=.1), bev=.02) if False else None
S.lathe([(0, 0), (.12, 0), (.15, .3), (.0, .28)], (-.65, 3.2, 0), POTT, 18) if False else None

# =============================================================== LIGHT
world('#c8d4f0', .45)
area((-1.2, -4.4, 4.4), (0, 1.8, 1.0), 2.2, 380, '#fff0dc'); area((3.6, -2.8, 2.4), (0, 1.8, 1.2), 2.2, 130, '#e0e8ff'); area((-3.6, -2.4, 2.0), (0, 1.8, 1.0), 1.8, 90, '#ffe8f4')
area((.2, 2.0, H - .1), (.2, 2.0, 0), .8, 60, '#fff4e4')                              # ceiling light
area((-1.85, 1.75, 1.2), (-2.4, 1.75, 1.1), .7, 30, '#6ad8ff')                          # monitor glow
area((-1.75, 2.45, .9), (-.5, 2.45, .5), .4, 14, '#ff4ae0')                             # PC RGB spill
area((-1.65, 1.75, .6), (-1.65, 1.75, 0), .9, 10, '#4af0ff')                            # under-desk strip
area((0, 2.9, 2.35), (0, 2.0, 1.0), 3.0, 30, '#ffd890'); area((HX - .2, 2.3, 2.3), (1.2, 2.3, .6), 1.6, 24, '#ffd890')   # string lights
area((-.1, D + 1.5, 2.5), (-.1, D, 1.5), 1.5, 50, '#9ab8ff')                            # cold moonlight through the window
area((0, D + 3.0, 4.5), (0, D + 3.0, 0), 6, 220, '#a8c0ff')                             # night street
for x in (-1.6, 1.9): area((x - .1, D + 2.6, 1.9), (x - .1, D + 2.6, 0), .5, 40, '#ffd890')
area((0, 1.7, H + 1.6), (0, 1.7, H), 3, 120, '#fff4e4')
VIEWS = {'wide': ((0, -8.0, 2.0), (0, 1.75, 1.25), 5.3), 'high': ((0, -7.0, 5.0), (0, 2.0, .8), 5.6), 'desk': ((-.6, .1, 1.35), (-2.0, 1.85, 1.0), 1.8),
         'window': ((.1, .2, 1.45), (-.1, D, 1.45), 2.4), 'bed': ((-.4, .0, 1.4), (1.8, 2.3, .7), 2.2), 'screens': ((-1.3, 1.0, 1.2), (-2.15, 1.8, 1.0), 1.2)}
ATLAS = {'a': ['shell', 'metal', 'far'], 'b': ['wall', 'bed'], 'c': ['desk'], 'd': ['props']}
EYES = [(x, y, z) for x in (-2.4, -1.2, 0, 1.2, 2.4) for y in (-5.5, -2.3) for z in (.6, 1.5, 2.4, 4.5)] + \
       [(x, y, z) for x in (-1.3, -.4, .5, 1.1) for y in (.3, 1.2, 2.1, 2.9) for z in (.9, 1.25, 1.7)] + \
       [(-1, -1, 5.5), (1, -1, 5.5), (0, -1.5, -.15), (-1.5, -1.3, -.2), (1.5, -1.3, -.2)]
for m_ in MARKS: print(m_)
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
bset.main(S, VIEWS, 'hackerden', ATLAS, EYES)
