"""chemist1904: a small, dense chemist's shop counter, 1904 (analogy shot, episode 050). Original set; every label is invented.
three axes: x -2..2, back wall z -2, counter front z 0 (counter z -.62..0, top y 1.0), chemist stands at z -1.2, customer in front at z .55.
  /tmp/bl.sh chemist1904.py preview /tmp/c.png wide,mid 45 12   |   bake OUTDIR 2048 1024 32   then pack.py OUTDIR sets/chemist1904"""
import sys, os, inspect; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bset
reset(); S = Set(); r = random.Random(19); pi = math.pi
_text = S.text; S.text = lambda *a, **k: _text(*a, **{'ext': 0, **k})
def J(a): return r.uniform(-a, a)
WAL = mat('wal', '#8e4f2b', 'wood', wear='#c98a55', wearamt=.4, col2='#5f311b'); WALD = mat('wald', '#6b3a22', 'wood', wear='#a8693e', wearamt=.4, col2='#45241a'); OAK = mat('oak', '#d29a58', 'wood', wear='#ecc894', wearamt=.4, col2='#a56f38')
CREAM = mat('cream', '#f5ead0', wear='#c2ae88', wearamt=.3); WHITE = mat('white', '#fbf6ea', var=.04); TEALW = mat('tealw', '#2f8580', wear='#cfe0cc', wearamt=.3); GOLD = mat('gold', '#e3b040', wear='#fbe3a0', var=.1); BRASS = mat('brass', '#dba638', wear='#f8dd90', wearamt=.5, var=.12); IRON = mat('iron', '#3b4149', wear='#8a9098'); RED = mat('red', '#cf2f29', wear='#f0c0a0', wearamt=.3); BLACK = mat('black', '#2b2730', wear='#6a6a72', wearamt=.4); GRN = mat('grn', '#2f7a55'); BLUE = mat('blue', '#2c5aa8')
INK = mat('ink', '#2a2530', 'flat', grime=0); PAPER = mat('paper', '#f8efd4', var=.04, grime=.15); DARK = mat('dark', '#33202a', 'flat', grime=.3); TIN = mat('tin', '#ece5d2', wear='#b8b09a', wearamt=.25, var=.05); BULB = mat('bulb', '#fff0c4', glow=5); CORK = mat('cork', '#c9955c', 'concrete'); SKIN = mat('bone', '#fbf6e8', 'flat', grime=0)
GL = {k: mat('gl' + k, c, 'flat', grime=.2) for k, c in dict(amber='#b8621f', cobalt='#2a58c0', green='#2f9a5e', ruby='#c9303a', aqua='#7fcfd0', clear='#dcebe6', violet='#7a4fae', gold='#e8b032', pink='#ef8f9f', teal='#1f8a92').items()}; HI = mat('hi', '#ffffff', 'flat', grime=0)
def marble():
    m = mat('marble', '#f3eee6', var=.03, grime=.2); nt = m.node_tree; N, L = nt.nodes, nt.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); src = bs.inputs['Base Color'].links[0].from_socket; tc = N.new('ShaderNodeAttribute'); tc.attribute_name = 'tc'
    for sc, wd, col, am in ((1.6, .018, '#8d97a4', .75), (3.4, .012, '#b0a595', .6)):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 7; n.inputs['Roughness'].default_value = .62; L.new(tc.outputs['Vector'], n.inputs['Vector']); a = N.new('ShaderNodeMath'); a.operation = 'SUBTRACT'; a.inputs[1].default_value = .5; L.new(n.outputs[0], a.inputs[0]); b = N.new('ShaderNodeMath'); b.operation = 'ABSOLUTE'; L.new(a.outputs[0], b.inputs[0]); g = N.new('ShaderNodeMapRange'); [setattr(g.inputs[i + 1], 'default_value', q) for i, q in enumerate((0, wd, am, 0))]; L.new(b.outputs[0], g.inputs[0])
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(g.outputs[0], x.inputs[0]); L.new(src, x.inputs[6]); x.inputs[7].default_value = lin(col); src = x.outputs[2]
    L.new(src, bs.inputs['Base Color']); return m
MARB = marble()
def poly(P, m, y): S.add([(x, y, z) for x, z in P], [list(range(len(P)))], m, tc=[(x, z, 0) for x, z in P])
def disc(x, z, a, b, m, y, n=16): poly([(x + a * math.cos(i * math.tau / n), z + b * math.sin(i * math.tau / n)) for i in range(n)], m, y)
def ring_(x, y, z, rad, th, m, seg=22, n=6): S.pipe([(x + rad * math.cos(a), y, z + rad * math.sin(a)) for a in [k * math.tau / seg for k in range(seg)]], th, m, closed=True, seg=n, fil=0)
W, D, HT = 2.0, 2.0, 3.5
# =============================================================== SHELL: checker floor, panelled walls, pressed-tin ceiling edge
S.group('shell')
for i in range(12):
    for j in range(10):
        x, y = -2.4 + i * .4, -1.6 + j * .4; S.add([(x, y, 0), (x + .396, y, 0), (x + .396, y + .396, 0), (x, y + .396, 0)], [[0, 1, 2, 3]], [CREAM, TEALW][(i + j) % 2])
S.box((4.8, 4.0, .1), (0, .4, -.056), INK, bev=0)
S.box((4.8, .1, HT), (0, D + .06, HT / 2), TEALW, bev=0)
for q in (-1, 1):       # side walls with panels and a wallpaper stripe
    S.box((.1, 2.9, HT), (q * 2.35, .55, HT / 2), mat('wallp', '#e9d3a0', var=.05), bev=0); S.box((.05, 2.9, 1.1), (q * 2.29, .55, .55), WAL, bev=.01); S.box((.09, 2.9, .07), (q * 2.27, .55, 1.12), WALD, bev=.012); S.box((.08, 2.9, .16), (q * 2.28, .55, .09), WALD, bev=.01)
    for k in range(4): S.box((.03, .5, .7), (q * 2.262, -.5 + k * .66, .6), WALD, bev=.012); S.box((.035, .4, .6), (q * 2.262, -.5 + k * .66, .6), WAL, bev=.012)
    for k in range(11): S.box((.012, .06, 2.2), (q * 2.297, -.75 + k * .26, 2.25), RED if k % 2 else mat('wps', '#f6e7c0', var=.04), bev=0)
S.box((4.9, 3.0, .08), (0, .55, HT + .04), TIN, bev=0)
for i in range(9):
    for j in range(6): S.lathe([(.23, 0), (.2, -.03), (.13, -.03), (.1, -.055), (0, -.06)][::-1], (-1.9 + i * .475, -.6 + j * .475, HT), TIN, 4, rot=(0, 0, pi / 4))
# =============================================================== BACK SHELVES: full wall, cornice, gilt drawers with labels
S.group('wood'); YB = D - .02; DS = .34      # shelf depth; front at y 1.64
COLS = [(-2.24, -1.2), (-1.2, -.42), (-.42, .42), (.42, 1.2), (1.2, 2.24)]; SH = [1.5, 1.86, 2.22, 2.58]
S.box((4.6, .03, 2.7), (0, D - .02, 1.75), WALD, bev=0)
for x in sorted({q for c in COLS for q in c}): S.box((.07, DS + .03, 2.4), (x, YB - DS / 2, 1.95), WAL, bev=.01); S.box((.11, .05, 2.1), (x, YB - DS - .02, 2.0), WAL, bev=.012); S.lathe([(.035, 0), (.035, .05), (.022, .09), (.028, 1.2), (.022, 1.5), (.04, 1.55), (.04, 1.62)], (x, YB - DS - .06, 1.32), WAL, 12); S.sph(.03, (x, YB - DS - .075, 1.24), GOLD, seg=8); S.box((.13, .1, .12), (x, YB - DS - .04, 3.0), GOLD, bev=.02)
for z in SH[1:]: S.box((4.5, DS, .035), (0, YB - DS / 2, z - .02), WAL, bev=0); S.box((4.5, .025, .05), (0, YB - DS - .005, z - .02), WAL, bev=.008); S.box((4.5, .008, .012), (0, YB - DS - .02, z - .02), GOLD, bev=0)
S.box((4.6, .5, .1), (0, YB - .24, 2.98), WAL, bev=.014); S.box((4.6, .56, .09), (0, YB - .27, 3.22), WAL, bev=.02); S.box((4.6, .06, .26), (0, YB - .44, 3.1), WALD, bev=.01); S.box((4.6, .62, .05), (0, YB - .3, 3.29), GOLD, bev=.012)
S.box((2.5, .05, .3), (0, YB - .5, 3.1), BLACK, bev=.016); S.box((2.56, .04, .36), (0, YB - .485, 3.1), GOLD, bev=.016); S.text('T. QUIGLEY  ·  CHEMIST', .185, (0, YB - .5265, 3.1), GOLD, font='slab')
S.box((4.5, .62, .05), (0, YB - .31, 1.3), WAL, bev=.012); S.box((4.5, .5, 1.28), (0, YB - .26, .64), WAL, bev=0)      # drawer unit below, top z 1.32
LAB = ['SALTS', 'SENNA', 'ROSE', 'CLOVE', 'MYRRH', 'SAGE', 'BORAX', 'MINT', 'GINGER', 'SULPHUR', 'ANISE', 'ALUM']
for j in range(3):
    for i in range(14): x = -2.05 + i * .315; z = 1.12 - j * .27; S.box((.285, .03, .235), (x, YB - .52, z), WAL, bev=.012); S.box((.17, .008, .07), (x, YB - .539, z + .04), PAPER, bev=0); S.text(LAB[(i * 5 + j * 7) % 12], .043, (x, YB - .5445, z + .04), INK); S.sph(.02, (x, YB - .548, z - .05), BRASS, seg=8)
# =============================================================== JARS AND BOTTLES
S.group('jars')
NAMES = ['PEPPERMINT', 'QUININE', 'IODINE', 'CAMPHOR', 'LAVENDER', 'EPSOM', 'ARNICA', 'GINGER', 'SQUILLS', 'BITTERS', 'COD OIL', 'TONIC', 'ROSE W.', 'ETHER', 'SODA', 'MAGNESIA']
def label(x, y, z, w, h, t, rad=0, m=PAPER):
    """label hugging a round bottle"""
    n = 6; a = min(1.1, w / 2 / max(rad, .01)); P = lambda i, e: (x + (rad + e) * math.sin(-a + 2 * a * i / n), y - (rad + e) * math.cos(-a + 2 * a * i / n))
    S.add([(*P(i, .002), z + q * h / 2) for i in range(n + 1) for q in (-1, 1)], [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(n)], m)
    if t: S.text(t, min(h * .42, 3.0 * rad / len(t)), (x, y - rad - .0035, z), INK)
def shine(x, y, z0, z1, rad): a = -.95; w = .16; S.add([(x + (rad + .0015) * math.sin(a), y - (rad + .0015) * math.cos(a), z0), (x + (rad + .0015) * math.sin(a + w), y - (rad + .0015) * math.cos(a + w), z0), (x + (rad + .0015) * math.sin(a + w), y - (rad + .0015) * math.cos(a + w), z1), (x + (rad + .0015) * math.sin(a), y - (rad + .0015) * math.cos(a), z1)], [[0, 1, 2, 3]], HI)
def bottle(x, y, z, R_, h, m, t='', stop=None, seg=16):
    S.lathe([(0, 0), (R_ * .92, 0), (R_, .01), (R_, h * .66), (R_ * .8, h * .75), (R_ * .36, h * .82), (R_ * .36, h * .96), (R_ * .5, h * .97), (R_ * .5, h), (0, h)], (x, y, z), m, seg); label(x, y, z + h * .33, R_ * 1.7, h * .3, t, R_); shine(x, y, z + h * .06, z + h * .62, R_)
    if stop: S.lathe([(R_ * .28, 0), (R_ * .5, .012), (R_ * .5, .03), (R_ * .2, .05), (0, .055)], (x, y, z + h), stop, 10)
def crock(x, y, z, R_, h, m, t='', band=GOLD):
    """china drug jar with a domed lid"""
    S.lathe([(0, 0), (R_ * .8, 0), (R_ * .85, .015), (R_ * .72, .03), (R_, h * .2), (R_, h * .68), (R_ * .8, h * .74), (0, h * .74)], (x, y, z), m, 18); S.lathe([(R_ * .88, 0), (R_ * .9, .015), (R_ * .6, .05), (R_ * .15, .07), (R_ * .22, .09), (0, .11)], (x, y, z + h * .74), m, 18); [S.lathe([(R_ + .0015, k), (R_ + .0015, k + .008)], (x, y, z), band, 18) for k in (h * .24, h * .63)]; label(x, y, z + h * .44, R_ * 1.7, h * .22, t, R_); shine(x, y, z + h * .27, z + h * .6, R_)
def sweetjar(x, y, z, R_, h, ms):
    S.lathe([(0, 0), (R_, 0), (R_, h * .1)], (x, y, z), GL['clear'], 14); n = 3
    for k in range(n): S.lathe([(R_, h * (.1 + .22 * k)), (R_, h * (.1 + .22 * (k + 1)))], (x, y, z), ms[k % len(ms)], 14)
    S.lathe([(R_, h * .76), (R_ * .98, h * .82), (R_ * .7, h * .88)], (x, y, z), GL['clear'], 14); S.lathe([(R_ * .75, 0), (R_ * .8, .02), (R_ * .3, .05), (R_ * .3, .07), (0, .09)], (x, y, z + h * .87), BRASS, 14); shine(x, y, z + h * .08, z + h * .76, R_)
CK = list(GL.values()); n_ = 0
for ci, (a, b) in enumerate(COLS):
    for si, z in enumerate([1.325] + SH[1:]):
        if ci == 4 and si < 3: continue        # the poison cabinet
        top = (SH + [2.92])[si + (1 if si else 1)] if False else None; hh = {0: .44, 1: .3, 2: .3, 3: .32}[si]; x = a + .12; kind = (ci * 2 + si) % 4
        while x < b - .09:
            n_ += 1; nm = NAMES[(n_ * 7) % 16]; m = GL[['amber', 'cobalt', 'green', 'ruby', 'violet', 'teal'][(n_ // 2 if kind == 0 else n_ * 5) % 6]]
            if kind == 1: R_ = .066; crock(x, YB - .17 + J(.01), z, R_, hh * r.uniform(.8, .88), [WHITE, mat('chb', '#bcd8e8', 'flat', grime=.2), WHITE, mat('chg', '#cfe3b8', 'flat', grime=.2)][n_ % 4], nm, [GOLD, RED][n_ % 2]); x += .158
            elif kind == 3 and si: R_ = .062; sweetjar(x, YB - .17, z, R_, hh * .86, [GL[k] for k in (['ruby', 'gold', 'pink'], ['green', 'aqua', 'gold'], ['pink', 'violet', 'aqua'])[n_ % 3]]); x += .15
            else: R_ = r.choice([.042, .05, .058]); bottle(x, YB - .17 + J(.015), z, R_, hh * r.uniform(.68, .9), m, nm if R_ > .045 else '', [GL['clear'], CORK, GOLD][n_ % 3]); x += R_ * 2 + r.uniform(.022, .036)
    if ci != 4 and False: pass
for x, c in ((-1.72, 'ruby'), (1.72, 'green')):       # show globes on the cornice
    S.lathe([(.09, 0), (.09, .02), (.03, .05), (.03, .08)], (x, YB - .36, 1.33), BRASS, 14) if False else None
# =============================================================== POISON CABINET (right end of the shelves, x 1.2 .. 2.24, z 1.33 .. 2.58)
S.group('cab')
with S.at(1.72, YB - DS - .02, 1.95):
    S.box((.98, .1, 1.24), (0, .12, 0), BLACK, bev=0); S.box((.92, .02, 1.16), (0, .07, 0), mat('cabin', '#7c2430', 'flat', grime=.4), bev=0)
    for z in (-.6, -.12, .33): S.box((.92, .2, .025), (0, -.03, z), BLACK, bev=0)
    for k in range(6): x = -.36 + k * .145; bottle(x, -.02, -.585, .052, .33 + .04 * (k % 2), [GL['green'], GL['cobalt'], GL['amber']][k % 3], '', GOLD if k % 2 else CORK); 
    for k in range(6): x = -.36 + k * .145; bottle(x, -.02, -.105, .05, .33 + .04 * ((k + 1) % 2), [GL['cobalt'], GL['ruby'], GL['green']][k % 3], '', CORK)
    def skull(x, z, s, y=-.1, bones=True):
        if bones: [S.box((s * 2.3, .003, s * .26), (x, y + .003, z - s * .55), SKIN, bev=0, rot=(0, q * .5, 0)) for q in (-1, 1)]; [disc(x + a * s * 1.05, z - s * .55 + b * s * .57 + c * s * .1, s * .2, s * .2, SKIN, y + .001, 8) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
        disc(x, z + s * .15, s * .72, s * .66, SKIN, y); poly([(x - s * .4, z - s * .75), (x + s * .4, z - s * .75), (x + s * .46, z - s * .2), (x - s * .46, z - s * .2)], SKIN, y - .0005); [disc(x + q * s * .29, z + s * .08, s * .2, s * .22, INK, y - .002, 12) for q in (-1, 1)]; poly([(x - s * .09, z - s * .28), (x + s * .09, z - s * .28), (x, z - s * .1)], INK, y - .002); [S.box((s * .035, .002, s * .24), (x + q * s * .17, y - .0015, z - s * .62), INK, bev=0) for q in (-1, 0, 1)]
    for lv, z in ((0, -.585), (1, -.105)):
        for k in range(6): S.box((.062, .003, .085), (-.36 + k * .145, -.0745, z + .115), PAPER, bev=0); skull(-.36 + k * .145, z + .117, .022, -.0775, True)
    S.box((1.0, .035, .27), (0, -.11, .49), RED, bev=.01); S.box((.94, .006, .21), (0, -.129, .49), BLACK, bev=0); S.text('POISON', .2, (.0, -.134, .487), mat('ylw', '#f7c531', 'flat', grime=0), font='slab', sp=1.08); [skull(q * .405, .5, .055, -.135) for q in (-1, 1)]
    for q in (-1, 1): S.box((.05, .05, 1.0), (q * .475, -.1, -.13), BLACK, bev=.01); S.box((.03, .045, .96), (q * .0 + q * .022, -.1, -.13), BLACK, bev=.006)
    for z in (-.61, .345): S.box((1.0, .05, .05), (0, -.1, z), BLACK, bev=.01)
    S.box((.12, .045, .13), (0, -.14, -.16), BRASS, bev=.016); S.pipe([(-.035, -.14, -.1), (-.035, -.14, -.03), (.035, -.14, -.03), (.035, -.14, -.1)], .012, IRON, seg=6, fil=.03); disc(0, -.15, .014, .014, INK, -.164, 10); S.box((.01, .003, .03), (0, -.164, -.175), INK, bev=0)
    [S.box((.05, .02, .09), (q * .46, -.13, z), BRASS, bev=.005) for q in (-1, 1) for z in (-.5, .22)]
# =============================================================== COUNTER: marble top y 0 .. .62, z 1.0
S.group('counter'); CX = 1.95
S.box((CX * 2, .54, .92), (0, .33, .46), WAL, bev=0)
for i in range(6):
    x = -CX + (i + .5) * CX / 3
    S.box((.54, .03, .66), (x, .055, .5), WALD, bev=.012); S.box((.44, .035, .56), (x, .045, .5), WAL, bev=.02); poly([(x, .68), (x - .13, .5), (x, .32), (x + .13, .5)], GOLD, .026); poly([(x, .655), (x - .11, .5), (x, .345), (x + .11, .5)], TEALW, .0245)
for i in range(7): x = -CX + .03 + i * (CX * 2 - .06) / 6; S.lathe([(.06, 0), (.06, .06), (.035, .1), (.045, .4), (.035, .68), (.055, .72), (.055, .8)], (x, .03, .1), WAL, 12); S.sph(.02, (x, -.03, .86), GOLD, seg=8)
S.box((CX * 2 + .04, .1, .1), (0, .05, .05), WALD, bev=.014); S.box((CX * 2 + .04, .12, .06), (0, .05, .9), WAL, bev=.014); S.box((CX * 2 + .02, .03, .02), (0, -.005, .875), GOLD, bev=.006)
S.box((CX * 2 + .12, .7, .055), (0, .31, .9725), MARB, bev=.018, seg=3)
S.pipe([(-CX, -.13, .22), (CX, -.13, .22)], .022, BRASS, seg=10); [S.pipe([(x, .05, .16), (x, -.13, .22)], .014, BRASS, seg=6) for x in (-1.8, -.9, 0, .9, 1.8)]; [S.sph(.036, (q * CX, -.13, .22), BRASS, seg=10) for q in (-1, 1)]
# ---- on the counter: left scales, right till + sweets. Clear: x -.62 .. .62
S.group('ctop'); T = 1.0
with S.at(-1.12, .32, T):      # brass scales
    S.box((.46, .2, .06), (0, 0, .03), WAL, bev=.014); S.box((.5, .24, .02), (0, 0, .01), WALD, bev=.006); S.lathe([(.06, 0), (.05, .03), (.018, .07), (.022, .3), (.014, .5), (.03, .53), (.012, .57), (0, .6)], (0, 0, .06), BRASS, 14)
    with S.at(0, 0, .56, ry=.1):
        S.pipe([(-.27, 0, .0), (-.12, 0, .035), (0, 0, .015), (.12, 0, .035), (.27, 0, 0)], .012, BRASS, seg=8, fil=.08)
    for q in (-1, 1):
        zz = .56 - q * .027; [S.pipe([(q * .268, 0, zz), (q * .268 + .085 * math.cos(a), .085 * math.sin(a), zz - .3)], .003, BRASS, seg=4) for a in (.4, 2.5, 4.6)]; S.lathe([(0, 0), (.05, .004), (.1, .03), (.105, .035), (.1, .038), (.045, .012), (0, .008)], (q * .268, 0, zz - .335), BRASS, 18)
    [S.sph(.018, (-.268 + .03 * math.cos(k * 1.3), .03 * math.sin(k * 1.3), .27), GL['ruby'], seg=6) for k in range(5)]; S.cyl(.026, .045, (.268, 0, .23), BRASS, seg=12); S.sph(.012, (.268, 0, .258), BRASS, seg=6)
for k, (h, rr) in enumerate(((.075, .034), (.06, .028), (.045, .022), (.032, .017))): S.cyl(rr, h, (-.84 + .0 * k + k * .055 * (1 - k * .06), .14 , T + h / 2), BRASS, seg=12); S.sph(rr * .42, (-.84 + k * .055 * (1 - k * .06), .14, T + h + .006), BRASS, seg=8)
bottle(-1.62, .4, T, .075, .4, GL['cobalt'], 'SALTS', GL['clear']); bottle(-1.8, .27, T, .06, .32, GL['amber'], 'COUGH', CORK); crock(-1.62, .16, T, .062, .22, WHITE, 'LEECHES', RED)
with S.at(-.78, .47, T): S.lathe([(0, 0), (.05, 0), (.055, .012), (.045, .03), (.085, .13), (.088, .14), (.078, .14), (.04, .04), (0, .035)], (0, 0, 0), WHITE, 18); S.pipe([(.02, 0, .05), (.1, .02, .2)], .014, WHITE, seg=8); S.sph(.022, (.102, .02, .205), OAK, seg=8)
with S.at(1.28, .36, T):       # till
    S.box((.5, .36, .12), (0, 0, .06), WAL, bev=.015); S.box((.4, .01, .07), (0, -.183, .06), WALD, bev=.004); S.sph(.014, (0, -.192, .06), BRASS, seg=6); S.prism([(-.23, .12), (.23, .12), (.23, .34), (.2, .4), (-.2, .4), (-.23, .34)], -.02, .17, BRASS); S.box((.46, .2, .03), (0, -.07, .15), BRASS, bev=.008, rot=(.5, 0, 0))
    for j in range(3): [S.cyl(.019, .03, (-.17 + i * .068, -.15 + j * .055, .165 + j * .03), [WHITE, WHITE, RED][j], 'z', 10, bev=.004) for i in range(6)]
    S.box((.36, .03, .12), (0, .07, .46), BLACK, bev=.01); S.box((.42, .1, .15), (0, .1, .46), BRASS, bev=.02); [S.box((.075, .006, .095), (-.115 + k * .115, .047, .46), PAPER, bev=0) for k in range(3)]; [S.text(t, .085, (-.115 + k * .115, .0435, .46), INK) for k, t in enumerate(('0', '5', '¢'))]; [S.sph(.028, (q * .2, .1, .55), BRASS, seg=8) for q in (-1, 1)]; S.box((.4, .006, .05), (0, -.024, .3), GOLD, bev=0); [disc(-.15 + k * .075, .3, .016, .016, WAL, -.029, 8) for k in range(5)]
    S.pipe([(.25, .06, .2), (.32, .06, .2), (.32, -.06, .3)], .012, BRASS, seg=6, fil=.03); S.sph(.028, (.32, -.07, .31), BLACK, seg=8)
sweetjar(.92, .44, T, .075, .27, [GL['ruby'], WHITE, GL['ruby']]); sweetjar(1.72, .3, T, .08, .3, [GL['gold'], GL['green'], GL['pink']]); S.box((.2, .13, .012), (.9, .13, T + .006), PAPER, bev=0, rot=(0, 0, .2)); [S.box((.14, .003, .003), (.9 + .0 * k, .1 + k * .025, T + .0135), INK, bev=0, rot=(0, 0, .2)) for k in range(3)]; S.pipe([(.85, .06, T + .02), (.97, .16, T + .02)], .005, RED, seg=5)
# =============================================================== WALLS AND HANGING THINGS
S.group('props')
for lx in (-1.18, 1.18):
  with S.at(lx, .75, 0):       # green tin lamps over the counter, clear of the shop name
    S.pipe([(0, 0, HT), (0, 0, 3.0)], .012, BRASS, seg=6); S.lathe([(.08, 0), (.05, -.05), (0, -.06)][::-1], (0, 0, HT), BRASS, 12); S.lathe([(0, .24), (.05, .24), (.06, .2), (.09, .16), (.25, .03), (.28, 0), (.26, -.01), (.08, .13), (0, .14)][::-1], (0, 0, 2.8), GRN, 24); S.lathe([(.075, .125), (.25, .008)][::-1], (0, 0, 2.797), WHITE, 24); S.sph(.06, (0, 0, 2.84), BULB, seg=12)
for q in (-1, 1):              # posters on the side walls, read from the front
    with S.at(q * 2.285, .1, 2.05, rz=-q * pi / 2):
        S.box((.86, .03, 1.1), (0, 0, 0), WALD, bev=.012); S.box((.78, .01, 1.02), (0, -.018, 0), PAPER, bev=0)
        if q < 0: S.box((.72, .004, .3), (0, -.024, .32), RED, bev=0); S.text("WIMBLE'S", .17, (0, -.028, .37), PAPER, font='slab'); S.text('PEP TONIC', .11, (0, -.028, .24), PAPER); S.text('PUTS THE\nHOP IN YOUR\nHOBBLE', .13, (.0, -.026, -.12), BLUE, line=.95); S.text('50¢', .13, (0, -.026, -.42), RED, font='slab')
        else: S.text('ONE DROP', .17, (0, -.026, .36), INK, font='impact'); S.text('WAKES YOU UP', .1, (0, -.026, .22), RED); S.text('THE BOTTLE', .15, (0, -.026, -.02), INK, font='impact'); S.text('DOES NOT', .12, (0, -.026, -.16), RED); skull(0, -.34, .085, -.027)
with S.at(-1.93, .02, 0): pass
with S.at(-1.98, 1.0, 0):      # tall palm / umbrella stand at the back left, behind the counter end
    S.lathe([(0, 0), (.13, 0), (.15, .02), (.13, .06), (.15, .42), (.17, .44), (.15, .46), (0, .44)], (0, 0, 0), mat('chb', '#bcd8e8'), 18); [S.pipe([(.05 * math.cos(k * 2), .05 * math.sin(k * 2), .3), (.08 * math.cos(k * 2), .07 * math.sin(k * 2), .85), (.13 * math.cos(k * 2), .07 * math.sin(k * 2), .93), (.16 * math.cos(k * 2), .07 * math.sin(k * 2), .85)], .012, [WAL, OAK, BLACK][k], seg=6, fil=.03) for k in range(3)]
with S.at(2.0, -.35, 0):       # sack and stool, front right
    S.cyl(.19, .05, (0, 0, .62), RED, seg=20, bev=.018); S.cyl(.195, .018, (0, 0, .59), BRASS, seg=20); S.cyl(.025, .5, (0, 0, .33), IRON, seg=10); S.lathe([(.17, 0), (.16, .03), (.05, .07), (.025, .12)], (0, 0, 0), IRON, 18); S.pipe([(.12 * math.cos(a), .12 * math.sin(a), .24) for a in [k * math.tau / 16 for k in range(16)]], .01, BRASS, closed=True, seg=5, fil=0)
with S.at(-1.98, -.4, 0):      # crate of bottles front left
    [S.box((.5, .02, .1), (0, q * .17, .07 + k * .115), OAK, bev=.004) for q in (-1, 1) for k in range(3)]; [S.box((.02, .34, .1), (q * .24, 0, .07 + k * .115), OAK, bev=.004) for q in (-1, 1) for k in range(3)]; S.box((.48, .34, .02), (0, 0, .02), WAL, bev=0); S.text('TONIC', .11, (0, -.1815, .185), RED)
    for i in range(4): [bottle(-.165 + i * .11, -.08 + j * .16, .03, .045, .4, [GL['green'], GL['amber']][(i + j) % 2], '', CORK, 12) for j in range(2)]
world('#8fa4d8', .36)
area((-2.2, -3.6, 4.0), (0, 1.0, 1.2), 1.0, 330, '#ffe9c6'); area((2.8, -3.2, 2.2), (0, 1.4, 1.5), 2.4, 80, '#cfe0ff'); area((-1.18, .75, 2.76), (-1.18, .75, 0), .4, 22, '#ffd694'); area((1.18, .75, 2.76), (1.18, .75, 0), .4, 22, '#ffd694'); area((0, .3, 3.3), (0, 2.2, 2.0), 2.6, 60, '#ffe6bf', .4)
VIEWS = {'wide': ((0, -5.2, 1.9), (0, .6, 1.75), 4.2), 'mid': ((.1, -3.6, 1.65), (0, .4, 1.5), 2.4), 'right': ((-.5, -2.0, 1.7), (1.5, 1.6, 1.75), 1.9), 'left': ((.5, -2.0, 1.6), (-1.4, 1.2, 1.5), 1.9), 'cup': ((0, -1.7, 1.35), (0, .3, 1.15), 1.2)}
ATLAS = {'a': ['shell', 'wood'], 'b': ['jars', 'cab'], 'c': ['counter', 'ctop', 'props']}
EYES = [(x, y, z) for x in (-1.6, -.6, .6, 1.6) for y in (-4.5, -1.8) for z in (1.0, 1.7, 2.4)] + [(x, -.6, z) for x in (-1.2, 0, 1.2) for z in (1.3, 1.9)] + [(0, .3, 1.7)]
src = inspect.getsource(bset.denoise); assert "'BLENDER_EEVEE'" in src       # no GPU in the cloud: run the denoise compositor from an empty CPU Cycles scene
if sys.platform != 'darwin': exec(src.replace("sc.render.engine = 'BLENDER_EEVEE'", "sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.compositor_device = 'CPU'"), bset.__dict__)
cs = inspect.getsource(bset.cull); q = 'if not ok: bad'; assert q in cs; exec(cs.replace(q, 'if not ok and not (p.area > .03 and any((e - c).dot(nn) > 0 for e in E)): bad'), bset.__dict__)
sb = inspect.getsource(bset.bake); q = "('albedo', size, 12)"; assert q in sb; exec(sb.replace(q, "('albedo', size, 4)"), bset.__dict__)
bset.main(S, VIEWS, 'chemist1904', ATLAS, EYES)
