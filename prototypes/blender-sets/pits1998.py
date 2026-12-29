"""The 1998 British Grand Prix pit lane: garage row (red hero garage at x 9..15), suites and balcony, pit wall with team stands, start gantry,
grandstand structure, barriers, far dressing. Original set, every board and team is invented. Blender x = x, y = -z(three), z = y(three).
Asphalt, finish line, crowd, rain, signs and screens are live in ../ricks-look/pits1998.js; their positions come from sets/pits1998/anchors.json, written here.

  nice PY pits1998.py -- preview OUT.png lane,hero 45 16     |   nice PY pits1998.py -- bake OUTDIR 4096 2048 28     then PY pack.py OUTDIR sets/pits1998
PY = a python with bpy (Linux, CPU) or `blender -b --factory-startup -P` on the Mac."""
import sys, os, inspect, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset
from bset import *
if sys.platform != 'darwin':
    FL = '/usr/share/fonts/opentype/inter/'; bset.FONTS.update({k: FL + 'InterDisplay-ExtraBold.otf' for k in bset.FONTS})
    def cycles(samples):
        s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 4; s.cycles.diffuse_bounces = 3; return s
    bset.cycles = cycles
reset(); S = Set(); r = random.Random(98); pi = math.pi
_text = S.text; S.text = lambda *a, **k: _text(*a, **{'ext': 0, 'rot': (pi / 2, 0, pi), **k})
FY = (pi / 2, 0, pi)        # text that faces +y (toward the track)
ANCH = {'sign': [], 'screen': [], 'stool': [], 'clock': [], 'flag': [], 'lamp': []}
def anchor(k, name, x, y, z, w, h, face='+y', **q):
    p = S.M @ Vector((x, y, z)); a = {'+y': (0, 1, 0), '-y': (0, -1, 0), '+x': (1, 0, 0), '-x': (-1, 0, 0)}[face] if isinstance(face, str) else face
    n = (S.M.to_3x3() @ Vector(a)).normalized(); ANCH[k].append({'n': name, 'p': [round(p.x, 4), round(p.z, 4), round(-p.y, 4)], 'd': [round(n.x, 4), round(n.z, 4), round(-n.y, 4)], 'w': w, 'h': h, **q})
def J(a): return r.uniform(-a, a)
# =============================================================== palette
M = {}
def P(n, c, kind='paint', **k):
    M[n] = mat(n, c, kind, **k); return M[n]
WHITE = P('white', '#f4f3ef', wear='#8d929a', wearamt=.25, var=.05, grime=.35); CREAM = P('cream', '#efe6cf', wear='#a59a84', wearamt=.3, var=.06); BLACK = P('black', '#26262d', wear='#6a6a74', wearamt=.35); RUB = P('rub', '#34333b', var=.12, grime=.35)
STEEL = P('steel', '#bcc4ce', wear='#eef2f6', var=.1); DST = P('dsteel', '#59616e', wear='#a8b0ba', var=.12); GALV = P('galv', '#ccd3da', wear='#8d969e', var=.08); CONC = P('conc', '#b9bcc4', 'concrete', wear='#dfe2e6', wearamt=.4, var=.08); CONCD = P('concd', '#878c99', 'concrete', wear='#b4b9c4', wearamt=.4, var=.1)
RED = P('red', '#dc1f26', wear='#f2b0a0', wearamt=.2, var=.07); REDD = P('redd', '#a3141f', wear='#d86a60', wearamt=.25, var=.08); YEL = P('yel', '#ffc71f', wear='#8a6a30', wearamt=.3, var=.06); BLUE = P('blue', '#1f5bd0', wear='#a8bce8', wearamt=.25, var=.07); GRN = P('grn', '#1f9a58', wear='#a8d8b8', wearamt=.25, var=.07)
ORG = P('org', '#ff7a1c', wear='#f8d0a8', wearamt=.25, var=.06); TEAL = P('teal', '#12a0a8', wear='#b0e0e0', wearamt=.25, var=.07); PUR = P('pur', '#6d3fc0', wear='#c8b0ea', wearamt=.25, var=.07); NAVY = P('navy', '#1c2f73', wear='#7a90d0', wearamt=.25, var=.1); SILV = P('silv', '#c3ccd8', wear='#f4f6fa', wearamt=.3, var=.05); PINK = P('pink', '#ff5b93', wear='#ffd0e0', wearamt=.25, var=.06); LIME = P('lime', '#8fce2c', wear='#e0f4b0', wearamt=.25, var=.06); SKYB = P('skyb', '#45a8f0', wear='#c8e6fb', wearamt=.25, var=.06)
GLASS = P('glass', '#3c6e9e', 'flat', grime=.2); GLASSL = P('glassl', '#86bfe6', 'flat', grime=0); DARK = P('dark', '#1b1b24', 'flat', grime=0); FLOOR = P('floor', '#d9dde3', var=.05, grime=.3); TIN = P('tin', '#8f9aa8', wear='#d8dee6', var=.1); OAK = P('oak', '#cf9250', 'wood', wear='#e6bd85', wearamt=.4, col2='#9a6230'); CARD = P('card', '#c79a63', 'cloth'); BRASS = P('brass', '#e0ac3c', wear='#f8e09a', var=.1); GREYF = P('greyf', '#9aa1ad', var=.07); GOLDF = P('goldf', '#f1b52c', 'flat', grime=.1)
BULBC = mat('bulbc', '#eaf4ff', glow=4.5); BULB = mat('bulb', '#fff0c4', glow=4); REDL = mat('redl', '#ff4a32', glow=2)
TREAD = {k: P('tr_' + k, c, 'flat', grime=.1) for k, c in (('y', '#ffc71f'), ('w', '#f4f3ef'), ('r', '#e2323a'))}
# =============================================================== small parts
B = S.box
def slab(x0, x1, y0, y1, z0, z1, m, bev=.008, seg=1): B((x1 - x0, y1 - y0, z1 - z0), ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, bev=bev, seg=seg)
def tyre(x, y, z, m='y', axis='z', w=.36, rr=.33, rim=None, seg=18):
    rot = {'z': (0, 0, 0), 'x': (0, pi / 2, 0), 'y': (pi / 2, 0, 0)}[axis]; h = w / 2
    S.lathe([(rr * .56, -h * .82), (rr * .8, -h * .98), (rr * .95, -h * .9), (rr, -h * .66), (rr, -h * .14), (rr * .965, -h * .12), (rr * .965, h * .12), (rr, h * .14), (rr, h * .66), (rr * .95, h * .9), (rr * .8, h * .98), (rr * .56, h * .82)], (x, y, z), RUB, seg, rot)
    for q in (-1, 1): S.lathe([(rr * .70, q * h * .965), (rr * .78, q * (h * .985 + .003))] if q > 0 else [(rr * .78, q * (h * .985 + .003)), (rr * .70, q * h * .965)], (x, y, z), TREAD[m], seg, rot)
    S.lathe([(0, -h * .62), (rr * .2, -h * .72), (rr * .5, -h * .6), (rr * .58, -h * .84), (rr * .58, h * .84), (rr * .5, h * .6), (rr * .2, h * .72), (0, h * .62)], (x, y, z), rim or SILV, seg, rot)
def stack(x, y, n, m='y', rim=None): [tyre(x + J(.015), y + J(.015), .03 + .19 + i * .37, m, rim=rim) for i in range(n)]
def tyrerack(x, y, w, col, m='y', rz=0, rows=2):
    with S.at(x, y, .03, rz):
        for q in (-1, 1): B((.05, .5, rows * .78 + .1), (q * w / 2, 0, (rows * .78 + .1) / 2), col, seg=1); B((.08, .62, .05), (q * w / 2, 0, .03), DST, seg=1)
        for i in range(rows):
            for q in (-.17, .17): S.cyl(.022, w, (0, q, .2 + i * .78), STEEL, 'x', 8)
            n = int((w - .1) / .42)
            for k in range(n): tyre(-w / 2 + .26 + k * (w - .5) / max(1, n - 1), 0, .5 + i * .78, m, 'x', .34, .32)
def toolcab(x, y, col, w=1.0, h=.98, rz=0, trim=None):
    with S.at(x, y, .03, rz):       # front faces +y
        B((w, .5, h), (0, 0, h / 2 + .09), col, bev=.016); B((w + .04, .54, .05), (0, 0, h + .115), BLACK, bev=.014, seg=1); n = 5; dz = (h - .12) / n
        for i in range(n):
            z = .15 + dz * (i + .5); B((w - .1, .022, dz - .03), (0, .255, z), trim or col, bev=.006, seg=1); B((w * .6, .03, .022), (0, .282, z + dz * .24), STEEL, bev=.006, seg=1)
        for a in (-1, 1):
            for b in (-1, 1): S.cyl(.055, .04, (a * w * .42, b * .18, .055), RUB, 'x', 10)
        for k in range(4): B((r.uniform(.08, .2), r.uniform(.06, .16), r.uniform(.05, .14)), (-w * .36 + k * w * .24, J(.1), h + .19), r.choice([STEEL, YEL, WHITE, DST, BLUE, ORG]), bev=.008, seg=1, rot=(0, 0, J(.5)))
def gasrig(x, y, col, rz=0):      # refuelling rig: tank on a frame, gauges, thick hose
    with S.at(x, y, .03, rz):
        B((.9, .8, .08), (0, 0, .12), DST, seg=1); [S.cyl(.08, .06, (a * .38, b * .34, .08), RUB, 'x', 12) for a in (-1, 1) for b in (-1, 1)]
        S.lathe([(0, .3), (.28, .3), (.33, .36), (.33, 1.5), (.28, 1.62), (.1, 1.7), (.1, 1.78), (0, 1.78)], (0, 0, 0), col, 22); [S.lathe([(.334, z), (.345, z + .01), (.345, z + .05), (.334, z + .06)], (0, 0, 0), STEEL, 22) for z in (.5, 1.34)]
        for a in (-1, 1): S.pipe([(a * .4, .3, .16), (a * .4, .3, 1.86), (a * .4, -.3, 1.86), (a * .4, -.3, .16)], .022, STEEL, .06, 8)
        S.cyl(.022, .8, (0, .3, 1.86), STEEL, 'x', 8); B((.36, .08, .3), (0, .36, 1.1), WHITE, seg=1); [S.cyl(.055, .03, (q * .085, .41, 1.14), m, 'y', 14) for q, m in ((-1, BLACK), (1, REDD))]
        S.pipe([(0, 0, 1.78), (0, 0, 2.05), (.2, .5, 2.05), (.55, .75, 1.3), (.6, .7, .25), (.35, .75, .1), (-.4, .85, .08)], .045, BLACK, .25, 9); S.cyl(.07, .3, (-.52, .88, .09), STEEL, 'x', 12)
def bottle(x, y, col, h=1.35, rr=.115): S.lathe([(0, .03), (rr, .03), (rr, h - .2), (rr * .6, h - .06), (.035, h), (.035, h + .08), (0, h + .08)], (x, y, 0), col, 14); S.cyl(.05, .03, (x, y, h + .1), BRASS, 'z', 8)
def extinguisher(x, y, z=.03): S.lathe([(0, 0), (.075, 0), (.08, .02), (.08, .38), (.03, .46), (.02, .5), (0, .5)], (x, y, z), RED, 12); B((.03, .09, .03), (x, y + .02, z + .52), BLACK, seg=1); S.pipe([(x, y + .04, z + .5), (x + .1, y + .06, z + .38), (x + .09, y + .06, z + .16)], .011, BLACK, .05, 6)
def crate(x, y, w, d, h, m, rz=0, z=.03):
    with S.at(x, y, z, rz): B((w, d, h), (0, 0, h / 2), m, bev=.02); [B((.05, d + .012, h + .012), (q * w * .36, 0, h / 2), STEEL, bev=.004, seg=1) for q in (-1, 1)]; B((w * .3, .02, .03), (0, d / 2 + .01, h * .7), STEEL, bev=.004, seg=1); B((w + .01, d + .01, .02), (0, 0, h * .8), DST, bev=.004, seg=1)
def cone(x, y): S.lathe([(0, 0), (.14, 0), (.14, .02), (.1, .03), (.066, .2)], (x, y, .0), ORG, 12); S.lathe([(.066, .2), (.05, .29)], (x, y, 0), WHITE, 12); S.lathe([(.05, .29), (.025, .43), (0, .43)], (x, y, 0), ORG, 12)
def nosecone(x, y, z, col, trim, rz=0):   # car nose and front wing on a trestle
    with S.at(x, y, z, rz):
        S.lathe([(0, -.55), (.05, -.54), (.1, -.42), (.15, -.1), (.19, .4), (.19, .5), (0, .5)], (0, 0, .34), col, 14, (pi / 2, 0, 0), sc=(1, 1, 1)); B((1.35, .3, .025), (0, .42, .16), trim, bev=.008, seg=1); B((1.35, .16, .02), (0, .3, .24), col, bev=.006, seg=1, rot=(.35, 0, 0)); [B((.03, .42, .24), (q * .68, .36, .2), col, bev=.008, seg=1) for q in (-1, 1)]; [B((.025, .2, .14), (q * .1, .38, .24), BLACK, bev=.004, seg=1) for q in (-1, 1)]
def rearwing(x, y, z, col, trim, rz=0):
    with S.at(x, y, z, rz): [B((1.0, .16, .022), (0, J(.0) - k * .1, k * .13), col if k else trim, bev=.006, seg=1, rot=(.3, 0, 0)) for k in range(3)]; [B((.025, .46, .46), (q * .51, -.08, .13), col, bev=.01, seg=1) for q in (-1, 1)]; [B((.008, .3, .16), (q * .526, -.08, .13), trim, bev=.003, seg=1) for q in (-1, 1)]
def engine(x, y, rz=0):
    with S.at(x, y, .03, rz):
        B((.75, .6, .05), (0, 0, .4), DST, seg=1); [B((.05, .05, .4), (a * .34, b * .26, .2), DST, seg=1) for a in (-1, 1) for b in (-1, 1)]; B((.62, .4, .3), (0, 0, .58), SILV, bev=.03)
        for q in (-1, 1): B((.6, .17, .24), (0, q * .2, .78), RED, bev=.03, rot=(-q * .6, 0, 0)); [S.pipe([(-.24 + k * .12, q * .28, .7), (-.24 + k * .12, q * .42, .6), (-.05 + k * .05, q * .44, .45), (.3, q * .4, .46)], .022, BRASS, .08, 7) for k in range(5)]
        [S.lathe([(.03, 0), (.045, .1), (.055, .12)], (-.24 + k * .12, q * .06, .84), STEEL, 10) for k in range(5) for q in (-1, 1)]
def fan(x, y, z):
    S.lathe([(.26, -.06), (.28, 0), (.26, .06)], (x, y, z), BLACK, 18, (pi / 2, 0, 0)); [B((.2, .015, .09), (x + math.cos(a) * .12, y, z + math.sin(a) * .12), GREYF, bev=.004, seg=1, rot=(.5, -a, 0)) for a in (0, pi / 2, pi, pi * 1.5)]; [S.pipe([(x + rr * math.cos(a / 14 * math.tau), y + .06, z + rr * math.sin(a / 14 * math.tau)) for a in range(14)], .006, STEEL, .01, 5, closed=True, arc=1) for rr in (.12, .2)]
def clock_(x, y, z, rr=.2): S.cyl(rr, .05, (x, y, z), BLACK, 'y', 24); S.cyl(rr * .88, .06, (x, y, z), WHITE, 'y', 24); [B((.012, .01, .035), (x + math.sin(a) * rr * .72, y + .031, z + math.cos(a) * rr * .72), BLACK, bev=0, rot=(0, a, 0)) for a in [k * pi / 6 for k in range(12)]]; B((.018, .01, rr * .5), (x + rr * .1, y + .034, z + rr * .18), BLACK, bev=0, rot=(0, .5, 0)); B((.012, .01, rr * .7), (x - rr * .25, y + .036, z + rr * .1), RED, bev=0, rot=(0, -1.2, 0))
def coil(x, y, z, m, rr=.22, axis='y'):
    for k in range(4): S.pipe([(x + (rr - k * .012) * math.cos(a / 16 * math.tau), y + .03 + k * .03, z + (rr - k * .012) * math.sin(a / 16 * math.tau)) for a in range(16)], .017, m, .02, 6, closed=True, arc=1)
def helmet(x, y, z, m, m2): S.sph(.13, (x, y, z + .13), m, (1, 1.12, 1), 16); B((.2, .1, .075), (x, y + .1, z + .14), DARK, bev=.03, seg=2); S.lathe([(.133, .16), (.131, .19)], (x, y, z), m2, 16, sc=(1, 1.12, 1))
def cabledrop(x, y, z0, z1): S.pipe([(x, y, z1), (x + J(.04), y, z0 + .3)] + [(x + .05 * math.cos(k * 1.6), y + .05 * math.sin(k * 1.6), z0 + .3 - k * .02) for k in range(8)], .012, YEL, .02, 6)
def monitor(x, y, z, w=.42, rz=0, rx=0, big=False):     # screen faces +y; the picture is live
    with S.at(x, y, z, rz, rx): B((w + .06, .3 if not big else .1, w * .75 + .06), (0, -.15 if not big else -.05, 0), BLACK, bev=.02); B((w + .02, .02, w * .75 + .02), (0, .0, 0), DST, bev=.006, seg=1); anchor('screen', 's', 0, .0165, 0, w - .02, w * .75 - .02)
# =============================================================== garage bays
BAYS = [('YELLOW', YEL, NAVY), ('NAVY', NAVY, YEL), ('LIME', LIME, WHITE), ('PURPLE', PUR, WHITE), ('SKY', SKYB, WHITE), ('ORANGE', ORG, BLACK), ('TEAL', TEAL, WHITE), ('RACE CONTROL', WHITE, BLACK), ('SILVER', SILV, BLACK), ('RED', RED, WHITE), ('BLUE', BLUE, WHITE), ('GREEN', GRN, YEL), ('PINK', PINK, WHITE), ('TYRES', BLACK, YEL), ('MEDICAL', WHITE, RED)]
W0 = 3.35                      # soffit height
def garage(i):
    nm, col, trim = BAYS[i]; cx = -42 + 6 * i; hero = nm == 'RED'; near = abs(cx - 10) < 9; S.group('hero' if near else 'gar'); base = col if nm not in ('RACE CONTROL', 'MEDICAL') else trim; SHUT = {2: 1.0, 6: .55, 13: .75}.get(i, 0)
    with S.at(cx, -12):
        # floor, painted border, drain
        slab(-3, 3, -6, 0, -.02, .03, FLOOR if near else GREYF, .004); [slab(q * 2.55 - .09, q * 2.55 + .09, -5.6, -.12, .028, .034, base, 0) for q in (-1, 1)]; slab(-2.64, 2.64, -5.78, -5.6, .028, .034, base, 0); slab(-2.9, 2.9, -.1, -.0, .028, .036, DST, 0)
        if hero: slab(-1.3, -1.24, -5.1, -.3, .03, .035, trim if trim != WHITE else RED, 0); slab(1.24, 1.3, -5.1, -.3, .03, .035, RED, 0)
        # side partitions: panels with battens, colour below, white above, trim line
        for q in (-1, 1):
            for k in range(5):
                y = -.6 - k * 1.1; hx = q * 2.93
                B((.07, 1.08, 1.5), (hx, y, .78), base, bev=.012, seg=1); B((.07, 1.08, 1.62), (hx, y, 2.42), WHITE, bev=.012, seg=1); B((.05, 1.08, .1), (hx - q * .02, y, 1.57), trim if trim != WHITE else SILV, bev=.006, seg=1)
                if near: B((.05, .06, 3.2), (hx - q * .02, y - .55, 1.63), STEEL, bev=.01, seg=1)
        for k in range(5): B((1.16, .07, 1.5), (-2.36 + k * 1.18, -5.93, .78), base, bev=.012, seg=1); B((1.16, .07, 1.62), (-2.36 + k * 1.18, -5.93, 2.42), WHITE, bev=.012, seg=1); B((1.16, .05, .1), (-2.36 + k * 1.18, -5.9, 1.57), trim if trim != WHITE else SILV, bev=.006, seg=1)
        slab(-3, 3, -6.12, -5.965, 0, W0 + .1, base, 0); [slab(q * 3 - .03, q * 3 + .03, -6, -.4, 0, W0 + .1, base, 0) for q in (-1, 1)]        # solid backing behind the panels
        # ceiling, joists, strip lights
        slab(-3, 3, -6, 0, W0, W0 + .1, WHITE, 0); [slab(-2.9, 2.9, -y - .05, -y + .05, W0 - .16, W0, GALV, .006) for y in (1.5, 3.2, 4.9)]
        for q in (-1.5, 1.5):
            slab(q - .11, q + .11, -5.2, -.6, W0 - .24, W0 - .17, WHITE, .01); slab(q - .055, q + .055, -5.1, -.7, W0 - .275, W0 - .235, BULBC, 0)
        # front pier (left side of each bay), roller shutter box and fascia
        slab(-3.24, -2.76, -.42, .06, 0, W0 + .1, CONC, .02); slab(-3.27, -2.73, .0, .09, 0, .5, base, .012); slab(-3.27, -2.73, .0, .085, .5, .58, trim, .006); B((.36, .03, .36), (-3, .075, 2.42), base, bev=.02, seg=1); anchor('sign', 'num' + str(i + 1), -3, .095, 2.42, .3, .3)
        S.pipe([(-3.16, .1, W0), (-3.16, .1, .12), (-3.16, .22, .05)], .045, GALV, .08, 8); [B((.12, .05, .03), (-3.16, .08, z), DST, bev=.004, seg=1) for z in (.9, 1.9, 2.9)]
        slab(-2.76, 2.76, -.34, -.04, W0 - .26, W0, TIN, .02)
        if SHUT:
            h = (W0 - .26) * SHUT; n = int(h / .11); [B((5.5, .035, .1), (0, -.16, W0 - .26 - .055 - k * .11), base if nm != 'TYRES' else TIN, bev=.012, seg=1) for k in range(n)]; B((5.52, .06, .08), (0, -.16, W0 - .28 - n * .11), BLACK, bev=.01, seg=1)
        slab(-3, 3, -.3, .14, W0, W0 + .86, base, .02); slab(-3, 3, .12, .17, W0 + .01, W0 + .08, trim, .008); slab(-3, 3, .12, .17, W0 + .78, W0 + .85, trim, .008); anchor('sign', nm, 0, .152, W0 + .43, 5.3, .62)
        for q in (-1.8, 0, 1.8): S.pipe([(q, .14, W0 + .8), (q, .5, W0 + .86), (q, .56, W0 + .74)], .018, BLACK, .06, 6); S.lathe([(.03, .06), (.09, -.03)], (q, .56, W0 + .7), BLACK, 10)
        # service boom over the pit box: a braced arm off the fascia with air lines, a lamp and a hanging hose
        if nm not in ('RACE CONTROL', 'TYRES', 'MEDICAL', 'LIME'):
            bx = -1.2 if i % 2 else 1.2; S.pipe([(bx, .1, W0 + .42), (bx, 3.1, W0 + .5)], .05, trim if trim != BLACK else YEL, 0, 8); S.pipe([(bx, .1, W0 + .8), (bx, 1.9, W0 + .5)], .022, STEEL, 0, 6); B((.1, .34, .16), (bx, 3.05, W0 + .44), base, bev=.02, seg=1)
            S.pipe([(bx + .07, .1, W0 + .46), (bx + .07, 1.6, W0 + .43), (bx + .07, 2.9, W0 + .5), (bx + .07, 3.02, W0 - .1), (bx - .05, 3.05, W0 - .62)], .026, BLACK, .3, 7); S.pipe([(bx - .07, .1, W0 + .46), (bx - .07, 1.4, W0 + .4), (bx - .07, 2.8, W0 + .5), (bx - .12, 2.86, W0 - .2), (bx - .2, 2.9, W0 - .44)], .016, RED, .3, 6)
            S.cyl(.045, .2, (bx - .05, 3.05, W0 - .72), STEEL, 'z', 10); S.cyl(.03, .14, (bx - .2, 2.9, W0 - .52), YEL, 'z', 8)
        if SHUT >= 1: return
        # ---- dressing
        rr = random.Random(100 + i)
        if hero:
            tyrerack(-2.6, -2.1, 2.5, RED, 'y', pi / 2); toolcab(-2.0, -5.45, RED, 1.15, 1.02, 0, REDD); toolcab(-.72, -5.45, RED, 1.15, 1.02, 0, REDD); toolcab(2.52, -3.3, RED, 1.2, .98, pi / 2, REDD); toolcab(2.52, -4.65, BLACK, 1.1, .98, pi / 2, RED)
            [monitor(-2.0 + k * .62, -5.6, 1.62 + .0, .46) for k in range(3)]; monitor(1.55, -5.8, 2.5, 1.15, big=True); gasrig(2.3, -1.1, REDD, pi); 
            nosecone(1.0, -5.3, .75, RED, WHITE, 0); B((.9, .5, .05), (1.0, -5.3, .74), DST, seg=1); [B((.04, .04, .72), (1.0 + a * .4, -5.3 + b * .2, .38), DST, seg=1) for a in (-1, 1) for b in (-1, 1)]
            with S.at(-2.86, -4.3, 2.35, -pi / 2): rearwing(0, .1, 0, RED, WHITE)
            engine(2.1, -5.4, .2); clock_(-.15, -5.87, 2.75, .24); fan(-2.45, -5.7, 2.6); extinguisher(-2.72, -.62); extinguisher(-2.72, -.42)
            # helmet shelf, wheel guns, coiled air hoses, overhead boom
            with S.at(2.86, -3.9, 0, pi / 2): B((1.6, .28, .04), (0, .1, 1.95), OAK, seg=1); [helmet(-.6 + k * .4, .1, 1.97, m, m2) for k, (m, m2) in enumerate(((RED, WHITE), (WHITE, RED), (YEL, RED), (RED, BLACK)))]
            with S.at(2.86, -1.9, 0, pi / 2): coil(-.3, 0, 2.2, RED); coil(.35, 0, 2.2, BLACK); B((1.4, .04, .06), (0, .02, 2.46), STEEL, seg=1); [S.cyl(.045, .2, (-.45 + k * .3, .12, 1.78), BRASS if k % 2 else STEEL, 'y', 10) for k in range(4)]; B((1.2, .16, .03), (0, .08, 1.7), OAK, seg=1)
            for q in (-1, 1): S.pipe([(q * .9, -.5, W0 - .3), (q * .9, -4.9, W0 - .3)], .035, STEEL, .05, 8); [cabledrop(q * .9, y, 2.05, W0 - .3) for y in (-1.5, -3.6)]
            S.cyl(.03, 1.9, (0, -1.5, W0 - .3), STEEL, 'x', 8); S.cyl(.03, 1.9, (0, -3.6, W0 - .3), STEEL, 'x', 8); [bottle(-2.62, -3.62 - k * .27, m) for k, m in enumerate((BLUE, BLACK, YEL))]
            crate(-2.3, -4.55, .7, .5, .45, RED); crate(-2.3, -4.55, .6, .42, .35, WHITE, .1, .48); [B((.24, .14, .34), (1.62 + k * .28, -4.62 + J(.05), .2), RED if k % 2 else YEL, bev=.03) for k in range(2)]
            B((1.1, .03, 1.1), (-1.35, -5.88, 2.62), BLACK, bev=.02, seg=1); anchor('sign', 'crest', -1.35, -5.862, 2.62, 1.0, 1.0); [(S.group('hero'), anchor('sign', 'poster' + str(k), 2.888, -2.75 - k * 1.1 - (1.1 if k else 0), 2.45 + 0 * k, .72, .95, '-x')) for k in range(2)]; [anchor('sign', 'poster' + str(2 + k), -2.888, -4.85 + k * 3.75, 2.45, .72, .95, '+x') for k in range(2)]
        elif nm == 'RACE CONTROL':
            B((3.6, .7, .06), (0, -3.6, .78), OAK, seg=1); B((3.5, .06, .74), (0, -3.28, .4), WHITE, seg=1); [monitor(-1.35 + k * .54, -3.75, 1.08, .42) for k in range(6)]; [monitor(-2 + k * 1.35, -5.75, 2.35, 1.1, big=True) for k in range(4)]; [toolcab(-2.4 + k * 1.2, -5.5, GREYF, 1.1, 1.0) for k in range(5)]
            clock_(-2.86 + .5, -5.86, 1.95, .2); extinguisher(-2.65, -.6); extinguisher(-2.45, -.6); [cone(2.3 + .3 * k, -.7) for k in range(2)]
        elif nm == 'TYRES' or nm == 'MEDICAL':
            if nm == 'TYRES': [stack(-2.4 + .72 * k, -4.6 + .75 * j, 4, 'yw'[(k + j) % 2]) for k in range(7) for j in range(2)]
            else: B((2.2, .8, .1), (-.8, -4, .75), WHITE, bev=.03); B((2.1, .74, .06), (-.8, -4, .82), SKYB, bev=.02); [S.cyl(.02, .7, (-.8 + a * .95, -4 + b * .3, .4), STEEL, 'z', 8) for a in (-1, 1) for b in (-1, 1)]; [toolcab(-2.3 + k * 1.2, -5.5, WHITE, 1.1, 1.0, 0, RED) for k in range(5)]; B((1.0, .03, .3), (0, -5.85, 2.4), RED, bev=0); B((.3, .03, 1.0), (0, -5.849, 2.4), RED, bev=0)
        else:
            f = rr.choice([-1, 1]); tyrerack(f * -2.58, -2.0 - rr.random() * .5, 2.1, base, 'yw'[i % 2], pi / 2); 
            for k in range(4): toolcab(-2.1 + k * 1.22, -5.45, base if (k + i) % 3 else BLACK, 1.1, 1.0, 0, trim if trim not in (WHITE, BLACK) else None)
            [monitor(-1.2 * f + k * .6 - .3, -5.6, 1.6, .44) for k in range(2)]; toolcab(f * 2.52, -2.6, base, 1.15, .96, f * pi / 2); toolcab(f * 2.52, -3.95, base, 1.15, .96, f * pi / 2); monitor(f * 1.4, -5.8, 2.5, 1.0, big=True)
            gasrig(f * 2.25, -1.0, base if base != BLACK else YEL, pi); nosecone(-f * 1.7, -4.35, .06, base, trim, 0); stack(-f * 2.35, -4.4, 3 + i % 2, 'yw'[i % 2]); extinguisher(-f * 2.68, -.5); clock_(f * -.5, -5.87, 2.75, .2); [bottle(f * 2.65, -4.75 - k * .26, m) for k, m in enumerate((BLUE, BLACK))]
            if near:
                with S.at(-f * 2.86, -4.2, 2.35, f * pi / 2 + pi * 0): coil(-.3, 0, .1, base); coil(.35, 0, .1, BLACK)
                [S.pipe([(q * .9, -.5, W0 - .3), (q * .9, -4.9, W0 - .3)], .035, STEEL, .05, 8) for q in (-1, 1)]; [cabledrop(q * .9, -2.4, 2.05, W0 - .3) for q in (-1, 1)]
for i in range(15): garage(i)
S.group('gar'); slab(44.76, 45.24, -12.42, -11.94, 0, W0 + .1, CONC, .02); slab(45, 45.3, -18.1, -12.2, 0, 7.2, CREAM, .02); slab(-45.3, -45, -18.1, -12.2, 0, 7.2, CREAM, .02)
# =============================================================== balcony, suites, roof
S.group('upper'); ZB = W0 + .86; ZR = 7.35
slab(-45.3, 45.3, -18.1, -10.95, ZB, ZB + .2, CONC, .02); slab(-45.35, 45.35, -11.0, -10.9, ZB - .06, ZB + .24, WHITE, .015)
for i in range(15):
    nm, col, trim = BAYS[i]; cx = -42 + 6 * i; base = col if nm not in ('RACE CONTROL', 'MEDICAL') else trim
    with S.at(cx, 0, ZB + .2):
        for k in range(4): B((.05, .05, 1.05), (-3 + k * 1.5, -11.02, .52), STEEL, seg=1)
        for z in (1.05, .55, .12): S.cyl(.026 if z > 1 else .016, 6, (0, -11.02, z), STEEL, 'x', 8)
        if i % 2 == 0 or nm == 'RED': B((4.2, .035, .72), (0, -10.975, .56), base, bev=.01, seg=1); B((4.2, .04, .07), (0, -10.972, .86), trim, bev=.004, seg=1); anchor('sign', 'bal' + str(i), 0, -10.95, .53, 3.9, .5)
        # suite wall: glazing with mullions, door, spandrel, blinds
        slab(-3, 3, -13.4, -13.2, 0, .42, base, .01); slab(-3, 3, -13.4, -13.2, 2.3, 2.95, WHITE, .01); slab(-3, 3, -13.2, -13.14, 2.32, 2.42, base, .008); slab(-3, 3, -13.36, -13.3, .42, 2.3, GLASS, 0)
        for k in range(5): B((.09, .16, 1.9), (-3 + k * 1.5 + (.0), -13.24, 1.36), WHITE, bev=.012, seg=1)
        for k in range(4):
            x = -2.25 + k * 1.5; S.add([(x - .5, -13.295, .5), (x - .25, -13.295, .5), (x + .35, -13.295, 2.25), (x + .1, -13.295, 2.25)], [[0, 1, 2, 3][::-1]], GLASSL); S.add([(x - .1, -13.295, .5), (x - .02, -13.295, .5), (x + .58, -13.295, 2.25), (x + .5, -13.295, 2.25)], [[0, 1, 2, 3][::-1]], GLASSL)
            if (k + i) % 3 == 0: [B((1.38, .03, .05), (x, -13.27, 2.24 - q * .075), CREAM, bev=.006, seg=1) for q in range(6 + (i % 3) * 3)]
        B((1.4, .05, .05), (0, -13.22, 1.3), WHITE, seg=1)
        # balcony life: parasol tables, plants
        if i % 3 == 1: S.cyl(.4, .04, (-1.4, -12.2, .74), WHITE, 'z', 18); S.cyl(.03, 2.1, (-1.4, -12.2, 1.05), STEEL, 'z', 8); S.lathe([(1.05, 1.82), (1.02, 1.86), (.04, 2.22), (0, 2.24)], (-1.4, -12.2, 0), base, 8)
        if i % 3 == 0: [(B((.5, .3, .32), (q, -12.95, .18), WHITE, bev=.02, seg=1), S.sph(.24, (q, -12.95, .5), GRN, (1.1, .8, .9), 10)) for q in (-2.3, 2.3)]
        # roof edge
        slab(-3, 3, -11.6, -11.46, 2.95, 3.35, base, .015); slab(-3, 3, -11.5, -11.42, 3.27, 3.37, WHITE, .01); [B((.1, .12, 2.95), (q, -11.62, 1.47), WHITE, bev=.015, seg=1) for q in (-3,)]
slab(-45.6, 45.6, -18.4, -11.55, ZR - .22, ZR + .02, GREYF, .02); slab(-45.3, 45.3, -18.1, -18.0, ZB, ZR, CREAM, .01); [slab(-45.3, 45.3, -11.75 - k * .9, -11.69 - k * .9, ZR - .3, ZR - .22, WHITE, 0) for k in range(2)]
for k in range(12):
    x = -41 + k * 7.6 + J(.8); y = -15.4 + J(1)
    if k % 3 == 0: B((1.9, 1.3, 1.0), (x, y, ZR + .55), GALV, bev=.04); [S.lathe([(.0, .02), (.36, .02), (.4, .0)], (x + q * .45, y, ZR + 1.06), DST, 16) for q in (-1, 1)]; [B((1.7, .03, .06), (x, y + .66, ZR + .25 + z * .13), DST, bev=.006, seg=1) for z in range(6)]
    elif k % 3 == 1: S.pipe([(x, y, ZR), (x, y, ZR + .9)], .05, GALV); S.lathe([(0, 0), (.3, .06), (.52, .2), (.62, .36), (.6, .36), (.5, .22), (0, .03)], (x, y, ZR + 1.0), WHITE, 18, (-.9, 0, J(.6))); S.cyl(.02, .6, (x, y + .3, ZR + 1.35), STEEL, 'y', 6, rot=(-.9, 0, 0))
    else: B((.12, .12, 3.2), (x, y, ZR + 1.6), GALV, seg=1); [B((.9 - q * .2, .04, .04), (x, y, ZR + 1.4 + q * .45), STEEL, seg=1) for q in range(4)]; B((2.2, 1.6, .7), (x + 1.8, y - .4, ZR + .37), CREAM, bev=.03, seg=1)
for k in range(16): S.cyl(.035, 3.0, (-45 + k * 6, -11.9, ZR + 1.5), WHITE, 'z', 8); S.sph(.07, (-45 + k * 6, -11.9, ZR + 3.03), GOLDF, seg=8); anchor('flag', str(k), -45 + k * 6, -11.9, ZR + 2.95, 1.7, 1.05)
# race control tower at the far end, stepped and glazed
S.group('upper')
with S.at(51.5, -15, 0):
    B((8, 7.5, 9.6), (0, 0, 4.8), WHITE, bev=.05); [B((8.1, 7.6, .28), (0, 0, z), RED, bev=.03, seg=1) for z in (3.4, 6.5)]; B((9.6, 9, .35), (0, 0, 9.7), GREYF, bev=.04); B((9.0, 8.4, 2.5), (0, 0, 11.1), WHITE, bev=.05); B((9.1, 8.5, 1.5), (0, 0, 11.2), GLASS, bev=.02, seg=1); [B((.14, 8.6, 1.56), (-4.55 + k * 1.3, 0, 11.2), WHITE, bev=.02, seg=1) for k in range(8)]; [B((9.2, .14, 1.56), (0, -4.25 + k * 1.7, 11.2), WHITE, bev=.02, seg=1) for k in range(6)]; B((10, 9.4, .3), (0, 0, 12.5), RED, bev=.05)
    for z in (1.9, 5.0, 8.0): [B((1.5, .06, 1.5), (-2.7 + k * 1.8, 3.76, z), GLASS, bev=.0) for k in range(4)]; [B((.06, 1.5, 1.5), (-4.01, -2.4 + k * 2.3, z), GLASS, bev=.0) for k in range(3)]; [B((1.7, .1, .1), (-2.7 + k * 1.8, 3.78, z - .8), CONC, bev=.01, seg=1) for k in range(4)]
    S.cyl(.06, 5, (2, 0, 15), GALV, 'z', 8); [B((1.6 - q * .3, .05, .05), (2, 0, 14.4 + q * .7), STEEL, seg=1) for q in range(4)]
# =============================================================== pit wall and team stands
S.group('wall'); YW = -3.6
for x0 in [-42 + 3 * k for k in range(35)]:
    x1 = x0 + 3; 
    for a, b in (((x0, -.6), (.6, x1)) if x0 < -.6 < x1 else ((x0, x1),)) if not (x0 >= -.6 and x1 <= .6) else ():
        if x0 == 0 and a < .6: a = .6
        if b - a < .05: continue
        slab(a + .006, b - .006, YW - .17, YW + .17, 0, 1.0, WHITE, .012); slab(a + .003, b - .003, YW - .21, YW + .21, 1.0, 1.1, CONC, .02); k = round((x0 + 42) / 3)
        slab(a, b, YW - .19, YW - .165, .0, .3, RED if k % 2 else WHITE, .004); slab(a, b, YW - .85, YW - .17, 0, .13, CONC, .02); slab(a, b, YW - .87, YW - .80, .0, .135, YEL, .01)
for x0 in [-41 + 6 * k for k in range(17)]:
    if abs(x0) > 1.5: anchor('sign', 'wall', x0 + 1.5, YW + .182, .54, 5.4 if abs(x0 + 1.5) > 3.4 else .01, .72)
def stand(x, col, trim, n=2, w=3.1, seed=1):
    rr = random.Random(seed)
    with S.at(x, YW):
        for a in (-1, 1): S.cyl(.032, 2.62, (a * w / 2, -.86, 1.31), STEEL, 'z', 10); S.cyl(.032, 1.75, (a * w / 2, .12, 1.95), STEEL, 'z', 10); S.cyl(.02, 1.0, (a * w / 2, -.36, 2.1), STEEL, 'y', 8)
        # canopy: pitched cloth in stripes with a scalloped valance
        n8 = 8
        for k in range(n8):
            m = col if k % 2 else trim; u0, u1 = -w / 2 - .12 + (w + .24) * k / n8, -w / 2 - .12 + (w + .24) * (k + 1) / n8; y0, y1, ym = -1.12, .34, -.3; z0, zm = 2.6, 2.98
            for p, q, zz0, zz1 in ((y0, ym, z0, zm), (ym, y1, zm, z0 + .1)):
                V = [(u0, p, zz0), (u1, p, zz0), (u1, q, zz1), (u0, q, zz1)]; V += [(a, b, c - .03) for a, b, c in V]; S.add(V, [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [2, 6, 7, 3], [1, 5, 6, 2], [3, 7, 4, 0]], m)
            for yy, zz, s_ in ((y0, z0, -1), (y1, z0 + .1, 1)):
                pts = [(u0, zz), (u0, zz - .2)] + [(u0 + (u1 - u0) * (.5 - .5 * math.cos(a)), zz - .2 - .07 * math.sin(a)) for a in [pi * j / 5 for j in range(1, 5)]] + [(u1, zz - .2), (u1, zz)]
                S.prism(pts, yy - .012, yy + .012, m)
        # desk over the wall, hooded screens facing the lane, stools, papers
        B((w - .3, .62, .05), (0, -.12, 1.14), OAK, bev=.012, seg=1); B((w - .3, .05, .72), (0, .16, 1.5), col, bev=.012, seg=1); B((w - .2, .46, .04), (0, -.03, 1.88), col, bev=.012, seg=1); [B((.04, .44, .72), (a * (w / 2 - .15), -.04, 1.5), col, bev=.01, seg=1) for a in (-1, 1)]
        k = int((w - .5) / .56); [monitor(-w / 2 + .5 + (w - 1.0) * j / (k - 1), -.17, 1.52, .44, pi) for j in range(k)]
        [B((.2, .26, .012), (-.9 + j * .75 + J(.1), -.3, 1.172), m, bev=0, rot=(0, 0, J(.4))) for j, m in enumerate((WHITE, CREAM, YEL))]; [S.cyl(.035, .09, (-.6 + j * 1.2, -.36, 1.21), m, 'z', 10) for j, m in enumerate((RED, BLUE))]
        for j in range(n):
            sx = (j - (n - 1) / 2) * 1.05; S.cyl(.16, .06, (sx, -.62, .78), col, 'z', 16); S.cyl(.03, .62, (sx, -.62, .45), STEEL, 'z', 8); S.lathe([(.17, .14), (.18, .16), (.05, .2)], (sx, -.62, 0), STEEL, 14); S.pipe([(sx + .13 * math.cos(a / 10 * math.tau), -.62 + .13 * math.sin(a / 10 * math.tau), .42) for a in range(10)], .01, STEEL, .01, 5, closed=True, arc=1); anchor('stool', str(x), sx, -.62, .81, 0, 0)
        B((w - .2, .03, .26), (0, -1.135, 2.42), col, bev=0) if False else None
        S.cyl(.02, 1.9, (w / 2 - .1, .1, 3.7), STEEL, 'z', 6); [B((.4 - q * .1, .02, .02), (w / 2 - .1, .1, 4.1 + q * .2), STEEL, bev=0) for q in range(3)]; anchor('lamp', 'st', 0, -.4, 2.5, 0, 0)
STANDS = [(-38, 0), (-32.5, 1), (-27, 3), (-21.5, 4), (-16, 5), (-10.5, 6), (12.4, 9), (18.5, 10), (24, 8), (30, 11), (36, 12)]
for k, (x, b) in enumerate(STANDS): stand(x, BAYS[b][1], BAYS[b][2] if BAYS[b][2] != BLACK else WHITE, 3 if b == 9 else 2, 3.9 if b == 9 else 3.1, k)
# signal boards racked against the wall, spare boards, cones, bins between stands
for x, m in ((-7.4, TEAL), (-6.7, WHITE), (6.6, SILV), (7.4, RED), (15.5, BLUE), (21.3, YEL), (-13.3, ORG), (-24.2, SKYB), (-35.2, YEL), (27, GRN), (33, PINK)):
    with S.at(x, YW - .42, .13, 0, .28): B((.62, .04, .9), (0, 0, .47), BLACK, bev=.012, seg=1); [B((.52, .012, .22), (0, -.024, .2 + q * .27), m if q == 1 else WHITE, bev=0) for q in range(3)]; S.cyl(.018, .5, (0, 0, 1.15), STEEL, 'z', 6)
for x in (-3.2, 3.4, 5.4, -18.8, 21.9): extinguisher(x, YW - .5, .13); extinguisher(x + .22, YW - .5, .13)
# working kit on the apron in front of the garages (kept off the x -3..8 line zone)
S.group('hero')
for x in (8.75, 15.25): stack(x, -11.35, 3, 'y')
for q in (-1, 1): crate(12 + q * 2.62, -11.55, .5, .4, .42, RED if q > 0 else BLACK, q * .2, 0)
S.group('gar')
for k in range(15):
    x = -45 + 6 * k
    if x in (9, 15, -3, 3): continue
    stack(x + .1, -11.4, 2 + k % 3, 'ywr'[k % 3]); cone(x + .75, -11.35); 
    if k % 2: B((.5, .6, .5), (x - .7, -11.45, .25), BAYS[min(14, k)][1], bev=.03); S.cyl(.03, .8, (x - .7, -11.2, .85), STEEL, 'x', 8)
# =============================================================== start gantry: open truss just past the line (x 1.2..1.8)
S.group('gantry'); XG = 1.55
for y in (YW, 10.6):
    for a in (-.28, .28):
        for b in (-.28, .28): S.cyl(.055, 7.0 if y > 0 else 5.9, (XG + a, y + b, 3.5 if y > 0 else 4.05), WHITE, 'z', 10)
    z0 = .1 if y > 0 else 1.15; n = 8
    for k in range(n):
        za = z0 + (6.2 - z0) * k / n; zb = z0 + (6.2 - z0) * (k + 1) / n
        for q in (-1, 1): S.pipe([(XG - .28 * (1 if k % 2 else -1), y + q * .28, za), (XG + .28 * (1 if k % 2 else -1), y + q * .28, zb)], .022, RED, .0, 6); S.pipe([(XG + q * .28, y - .28 * (1 if k % 2 else -1), za), (XG + q * .28, y + .28 * (1 if k % 2 else -1), zb)], .022, RED, .0, 6)
    B((.9, .9, .12), (XG, y, .06 if y > 0 else 1.14), DST, bev=.02, seg=1)
for a in (-.28, .28):
    for z in (6.2, 7.0): S.cyl(.055, 14.8, (XG + a, 3.5, z), WHITE, 'y', 10)
n = 20
for k in range(n):
    ya, yb = YW - .2 + 14.6 * k / n, YW - .2 + 14.6 * (k + 1) / n; f = 1 if k % 2 else -1
    for a in (-.28, .28): S.pipe([(XG + a, ya, 6.6 - .4 * f), (XG + a, yb, 6.6 + .4 * f)], .022, RED, 0, 6)
    S.pipe([(XG - .28 * f, ya, 6.2), (XG + .28 * f, yb, 6.2)], .02, RED, 0, 6)
for s_, q in ((-1, '-x'), (1, '+x')):
    B((.08, 9.4, 1.25), (XG + s_ * .42, 3.2, 6.72), NAVY, bev=.03, seg=1); B((.1, 9.6, .09), (XG + s_ * .42, 3.2, 7.38), YEL, bev=.01, seg=1); B((.1, 9.6, .09), (XG + s_ * .42, 3.2, 6.06), YEL, bev=.01, seg=1); anchor('sign', 'gantry', XG + s_ * .468, 3.2, 6.72, 9.1, 1.1, q)
B((.34, 3.6, .74), (XG - .5, 3.2, 5.55), BLACK, bev=.04); [anchor('lamp', 'start', XG - .685, 3.2 + (k - 2) * .66, 5.72 - q * .34, .14, 0, '-x') for k in range(5) for q in range(2)]; [S.lathe([(.15, 0), (.16, .1), (.15, .1)], (XG - .67, 3.2 + (k - 2) * .66, 5.72 - q * .34), DST, 14, (0, -pi / 2, 0)) for k in range(5) for q in range(2)]
B((.3, 2.7, .82), (XG - .52, 7.7, 6.0), BLACK, bev=.04); anchor('clock', 'track', XG - .675, 7.7, 6.0, 2.5, .64, '-x'); B((.3, 2.3, .72), (XG - .05, YW - 1.45, 5.7), BLACK, bev=.04); anchor('clock', 'pit', XG - .205, YW - 1.45, 5.7, 2.14, .56, '-x'); S.cyl(.04, 2.6, (XG, YW - 1.1, 6.2), WHITE, 'y', 8); [S.cyl(.025, .3, (XG, YW - q, 6.1), WHITE, 'z', 6) for q in (.7, 2.1)]
# =============================================================== grandstand, barriers
S.group('stand'); X0, X1, ROWS = -60, 60, 14; TR, DP = .48, .94; YS = 16.6
SEATC = [BLUE, RED, YEL, TEAL, ORG, BLUE, RED, YEL, GRN, BLUE, RED, YEL]
slab(X0, X1, 16.0, 16.35, 0, 1.55, CONC, .02); slab(X0, X1, 15.96, 16.4, 1.55, 1.66, WHITE, .015)
for k in range(20): anchor('sign', 'ad', X0 + 3 + k * 6, 15.99, .8, 5.8, 1.25, '-y')
for j in range(ROWS):
    y = YS + j * DP; z = 1.0 + j * TR; slab(X0, X1, y, y + DP + .02, z - .35, z, CONCD, .0)
    for k in range(12):
        xa = X0 + 10 * k + .7; slab(xa, xa + 8.6, y + .42, y + .8, z + .36, z + .42, SEATC[k], .01); slab(xa, xa + 8.6, y + .78, y + .83, z + .4, z + .8, SEATC[k], .01); 
for k in range(13):
    x = X0 + 10 * k
    for j in range(ROWS): slab(x - .55, x + .55, YS + j * DP - .3, YS + j * DP + .05, 1.0 + j * TR - .4, 1.0 + j * TR - TR / 2, YEL if j == 0 else WHITE, .0)
    S.pipe([(x, YS, 1.9), (x, YS + ROWS * DP, 1.9 + ROWS * TR)], .03, WHITE, 0, 6); [S.cyl(.022, .9, (x, YS + j * DP * 2 + .3, 1.45 + j * TR * 2), WHITE, 'z', 6) for j in range(7)]
    yb = YS + ROWS * DP + .5; B((.4, .4, 13.4), (x, yb, 6.7), WHITE, bev=.03, seg=1); S.pipe([(x, yb, 9.4), (x, yb - 6, 12.4)], .1, WHITE, 0, 8); B((.24, 14.6, .42), (x, yb - 6.6, 13.0), WHITE, bev=.02, seg=1, rot=(.05, 0, 0)); 
yb = YS + ROWS * DP + .5; slab(X0, X1, yb - .1, yb + .1, 0, 9.4, SKYB, .0); [slab(X0, X1, yb - .16, yb - .09, z, z + .5, WHITE, .0) for z in (8.4,)]
for k in range(24): B((4.96, 15.2, .09), (X0 + 2.5 + 5 * k, yb - 6.7, 13.32), WHITE if k % 2 else RED, bev=0, rot=(.05, 0, 0))
slab(X0 - .2, X1 + .2, yb - 14.45, yb - 14.25, 12.1, 12.85, RED, .02); slab(X0 - .2, X1 + .2, yb - 14.47, yb - 14.24, 12.05, 12.15, WHITE, .01); slab(X0 - .2, X1 + .2, yb - 14.47, yb - 14.24, 12.8, 12.92, WHITE, .01)
for k in range(13): S.cyl(.04, 3.0, (X0 + 10 * k, yb - 14.2, 14.3), WHITE, 'z', 6); anchor('flag', 'g' + str(k), X0 + 10 * k, yb - 14.2, 15.7, 2.0, 1.25)
for k in range(12):
    x = X0 + 5 + 10 * k; B((1.6, .3, .7), (x, yb - 14.0, 11.6), BLACK, bev=.03, seg=1); [B((.62, .05, .5), (x + q * .38, yb - 14.17, 11.6), BULBC, bev=0) for q in (-1, 1)]
for q, x in ((-1, X0 - .1), (1, X1 + .1)):
    for j in range(ROWS): slab(x - .1, x + .1, YS + j * DP, YS + ROWS * DP, 1.0 + j * TR - .4, 1.0 + j * TR + .5, SKYB if j % 2 else WHITE, 0)
# armco with posts, red-white tyre bundles, fence posts (the wire is live)
S.group('barrier')
for k in range(60):
    x = -60 + 2 * k; B((.1, .14, .95), (x, 10.12, .47), GALV, bev=.01, seg=1)
for z in (.28, .56, .84):
    S.prism([(-60, z - .11), (60, z - .11), (60, z + .11), (-60, z + .11)], 9.98, 10.05, GALV); [S.cyl(.035, 120, (0, 9.98, z + q * .065), STEEL, 'x', 6) for q in (-1, 1)]
for k in range(41): x = -60 + 3 * k; S.pipe([(x, 11.1, 0), (x, 11.1, 2.9), (x, 10.6, 3.5)], .045, GALV, .3, 7)
for z in (1.0, 2.0, 2.95): S.cyl(.016, 120, (0, 11.1, z), STEEL, 'x', 5)
for x0, n in ((-34, 9), (14, 9)):
    for k in range(n):
        for j in range(2): S.lathe([(.17, 0), (.33, .01), (.35, .1), (.35, .3), (.33, .39), (.17, .4)], (x0 + k * .72, 9.55, j * .4), RED if (k // 2) % 2 else WHITE, 14)
# marshal posts: orange huts on the grass, with a fire trolley
for x in (-22, 26):
    with S.at(x, 13.2, 0): B((2.2, 1.6, .5), (0, 0, .25), CONC, bev=.02, seg=1); [B((.1, .1, 2.1), (a, b, 1.5), WHITE, seg=1) for a in (-1, 1) for b in (-.7, .7)]; B((2.2, .08, .9), (0, -.7, .95), ORG, bev=.02, seg=1); B((2.0, .06, 2.0), (0, .7, 1.5), WHITE, bev=.02, seg=1); B((2.6, 2.0, .12), (0, 0, 2.6), ORG, bev=.03); anchor('sign', 'post', 0, -.745, .95, 1.9, .6, '-y')
# =============================================================== far dressing: footbridges, marquees, scoreboard
S.group('far')
for x, m, sg in ((-82, YEL, 'bridgeA'), (86, SKYB, 'bridgeB')):
    for y in (11.5, -13.5): B((2.2, 1.4, 6.2), (x, y, 3.1), WHITE, bev=.04, seg=1); [B((2.5, .3, .3), (x, y + (1 if y > 0 else -1) * (.9 + k * .32), 6 - k * .36), CONCD, bev=0) for k in range(16)]
    B((2.6, 27, .4), (x, -1, 6.2), CONC, bev=.03, seg=1); [B((.1, 27, 1.7), (x + q * 1.3, -1, 7.2), m, bev=.02, seg=1) for q in (-1, 1)]; B((3.2, 27.6, .16), (x, -1, 9.3), WHITE, bev=.03, seg=1); [B((.08, .08, 1.3), (x + q * 1.3, -14 + k * 2.6, 8.7), WHITE, bev=0) for q in (-1, 1) for k in range(11)]; [anchor('sign', sg, x + q * 1.365, -1, 7.2, 16, 1.4, '+x' if q > 0 else '-x') for q in (-1, 1)]
def marquee(x, y, w, d, m, m2, h=3.0):
    with S.at(x, y): 
        n = int(w / 2.5); [B((w / n - .02, d, h), (-w / 2 + w / n * (k + .5), 0, h / 2), m if k % 2 else m2, bev=0) for k in range(n)]
        for k in range(n): a, b = -w / 2 + w / n * k, -w / 2 + w / n * (k + 1); S.add([(a, -d / 2 - .3, h), (b, -d / 2 - .3, h), (b, 0, h + 2.4), (a, 0, h + 2.4), (b, d / 2 + .3, h), (a, d / 2 + .3, h)], [[0, 1, 2, 3], [3, 2, 4, 5]], m2 if k % 2 else m)
        [S.cyl(.05, 1.6, (-w / 2 + .2 + k * (w - .4) / 2, 0, h + 3.1), WHITE, 'z', 6) for k in range(3)]; [anchor('flag', 'm', -w / 2 + .2 + k * (w - .4) / 2, 0, h + 3.8, 1.8, 1.1) for k in range(3)]
for a in ((-72, 27, 16, 9, WHITE, RED), (76, 26, 18, 9, WHITE, BLUE), (98, 24, 14, 8, YEL, WHITE), (-66, -24, 15, 9, WHITE, GRN), (-88, -26, 14, 9, YEL, WHITE), (68, -26, 14, 9, WHITE, PUR), (90, -25, 16, 9, RED, WHITE), (-96, 25, 14, 8, WHITE, ORG)): marquee(*a)
with S.at(-54, 20.5): [B((.3, .3, 7), (q * 3.4, 0, 3.5), WHITE, seg=1) for q in (-1, 1)] if False else None
# =============================================================== LIGHT: bright overcast, cool sky, soft key from the track side, tubes in the garages
world('#dbe8fb', 1.05)
sl = bpy.data.lights.new('sun', 'SUN'); sl.energy = 1.15; sl.angle = 1.0; sl.color = lin('#fff3e0')[:3]; so = bpy.data.objects.new('sun', sl); so.rotation_euler = (Vector((0, 0, 0)) - Vector((-.35, .62, 1.0))).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(so)
def lite(loc, look, size, power, col='#ffffff', sy=None): area(loc, look, size, power, col, sy); o = [q for q in bpy.data.objects if q.type == 'LIGHT'][-1]; o.visible_camera = False
for i in range(15):
    if i != 2: lite((-42 + 6 * i, -14.6, 3.0), (-42 + 6 * i, -14.6, 0), 3.6, 125 if BAYS[i][0] == 'RED' else 95, '#fff6e8', 3.4); lite((-42 + 6 * i, -12.6, 1.6), (-42 + 6 * i, -18, 1.5), 3.6, 26, '#fff4e6', 1.8)
gp = bpy.data.meshes.new('gp'); gp.from_pydata([(-140, -12, -.03), (140, -12, -.03), (140, 40, -.03), (-140, 40, -.03)], [], [[0, 1, 2, 3]]); gm = bpy.data.materials.new('gpm'); gm.use_nodes = True; next(n for n in gm.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = lin('#6a7180'); gp.materials.append(gm); go = bpy.data.objects.new('gp', gp); bpy.context.scene.collection.objects.link(go)
VIEWS = {'lane': ((-9, -8.4, 1.5), (6, -9.4, 1.9), 7), 'hero': ((12, -5.0, 1.7), (12, -15, 1.8), 6.4), 'heroin': ((11.2, -11.4, 1.6), (12.3, -18, 1.5), 4.2), 'back': ((20, -7.5, 1.3), (0, -7.5, 1.9), 6), 'track': ((-8, 4, 1.4), (6, -8, 3.2), 8), 'wall': ((7, -9.5, 1.7), (12.5, -3.6, 1.5), 4), 'high': ((-14, 14, 17), (3, -4, 0), 17), 'stands': ((-6, -2, 2.2), (4, 22, 5), 14), 'gan': ((-13, 1, 1.4), (2, 2, 4), 10), 'far': ((0, 0, 3), (60, 0, 4), 30)}
ATLAS = {'a': ['hero'], 'b': ['gar'], 'c': ['upper'], 'd': ['wall'], 'e': ['stand', 'barrier', 'far'], 'k': ['gantry']}
EYES = [(x, y, z) for x in (-42, -30, -18, -9, -3, 4, 9, 14, 20, 32, 44) for y, z in ((-6, .5), (-9.6, 1.9), (3, 1.2), (-1, 6))] + [(12, -11, 1), (11, -13, 1.6), (13, -15, 1.5), (12, -16.5, 1.6), (0, -7, 25), (-16, 14, 18), (20, 14, 18), (-40, 6, 12), (40, 6, 12), (-10, -4.2, 2.4), (10, -4.2, 2.4), (16, -4.2, 2.2), (12, 0, 2), (-90, 0, 3), (80, -4, 3), (6, -13.5, 1.6), (18, -13.5, 1.6)]
# =============================================================== bake: bset.bake with per-atlas sizes and sharper texels near the cameras
def weigh(o):
    bpy.ops.object.mode_set(mode='OBJECT'); me = o.data; nl = len(me.loops); uv = np.empty(nl * 2, np.float32); lay = me.uv_layers['LM']; lay.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    vi = np.empty(nl, int); me.loops.foreach_get('vertex_index', vi); np_ = len(me.polygons); lt = np.empty(np_, int); me.polygons.foreach_get('loop_total', lt); c = np.empty(np_ * 3); me.polygons.foreach_get('center', c); c = c.reshape(-1, 3); ar = np.empty(np_); me.polygons.foreach_get('area', ar)
    par = list(range(np_)); seen = {}
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    key = np.round(uv * 2 ** 20).astype(np.int64); fl = np.repeat(np.arange(np_), lt)
    for f, v, a, b in zip(fl.tolist(), vi.tolist(), key[:, 0].tolist(), key[:, 1].tolist()):
        g = seen.setdefault((v, a, b), f)
        if g != f: x, y = find(g), find(f); par[y] = x
    root = np.array([find(i) for i in range(np_)]); _, isl = np.unique(root, return_inverse=True); n = isl.max() + 1; wa = np.bincount(isl, ar + 1e-9, n); C = np.stack([np.bincount(isl, (ar + 1e-9) * c[:, k], n) / wa for k in range(3)], 1)
    d = np.sqrt(np.maximum(0, np.abs(C[:, 0] - 5) - 13) ** 2 + np.maximum(0, np.maximum(C[:, 1] + 3.5, -12.5 - C[:, 1])) ** 2 + np.maximum(0, C[:, 2] - 2.6) ** 2); w = np.clip(5 / (d + 4), .16, 1.15)
    li = isl[fl]; cu = np.stack([np.bincount(li, uv[:, k], n) / np.bincount(li, minlength=n) for k in (0, 1)], 1); uv = cu[li] + (uv - cu[li]) * w[li][:, None]; lay.data.foreach_set('uv', uv.astype(np.float32).ravel()); print('ISLANDS', o.name, n, flush=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
KS = {'k': .5, 'c': .75, 'e': .75}
def ksize(k): a = sys.argv[sys.argv.index('--') + 3:]; return [int(float(a[i] if len(a) > i else d) * KS.get(k, 1)) for i, d in ((0, 4096), (1, 2048))]
src = inspect.getsource(bset.bake)
for a, b in (('obs = [O[n] for n in names]', 'obs = [O[n] for n in names]; size, lsize = ksize(key)'), ('bpy.ops.uv.average_islands_scale();', 'bpy.ops.uv.average_islands_scale(); weigh(o);'), ("('albedo', size, 12)", "('albedo', size, int(os.environ.get('ASPP', 5)))")): assert a in src; src = src.replace(a, b)
bset.weigh, bset.ksize = weigh, ksize; exec(src, bset.__dict__)
if sys.platform != 'darwin': exec(inspect.getsource(bset.denoise).replace("'BLENDER_EEVEE'", "'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.render.compositor_device = 'CPU'"), bset.__dict__)      # no GPU here: composite through Cycles
if os.environ.get('NOCULL'): bset.cull = lambda *a: None
dst = os.path.join(HERE, 'sets/pits1998'); os.makedirs(dst, exist_ok=True)
if 'bake' in sys.argv: json.dump(ANCH, open(os.path.join(dst, 'anchors.json'), 'w'))
bset.main(S, VIEWS, 'pits1998', ATLAS, EYES)
