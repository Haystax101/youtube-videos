"""The hackers' den in a house basement (2015), for the car-hacked-on-the-highway story (episode dark/032), cut open at the front: a worn
orange corduroy sofa facing the camera with a throw and odd cushions, a low coffee table with two open laptops (screens toward the sofa,
stickered lids toward the camera), pizza boxes, cans and snacks, cables to a power strip; a big monitor on the back wall (right of the
sofa); a workbench on the left wall with a car dashboard radio wired to a bench power supply (their test rig), a multimeter and a
soldering iron; a small window high in the back wall with a shaft of late daylight falling into the room; string lights along the
joists, a floor lamp, a dart board, a metal shelf of boxes and old electronics, stairs up on the right wall, a water heater, a big rug.
Exposed joists, a silver duct and pipes overhead, painted block walls (teal back wall, warm wood panelling on the left).
No brands or logos: every label, sticker and poster is invented and generic.

  /tmp/bpyv/bin/python basement2015.py -- preview /tmp/bs.png wide,sofa,laptops,bench,tv,window 35 10
  /tmp/bpyv/bin/python basement2015.py -- bake /tmp/bk_bas 2048 1024 22 ; python3 pack.py /tmp/bk_bas sets/basement2015

All original geometry, no pack models: no credits owed.
Axes: three.js as loadBakedSet returns them: x right, y up, front +z (open); room x -3.2..3.2, floor y 0, back wall face z -4.6, joists
underside y 2.35 (subfloor 2.55). Marks (printed by preview/bake) are copied into sets/basement2015/NOTES.md.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bake2015 as B, bset
reset(); S = Set(); r = random.Random(2015); pi = math.pi
def J(a): return r.uniform(-a, a)
_box = B.tiled(S, .7); TB = S.box; mark = B.marker(S); MARKS = B.MARKS
ROTL = (pi / 2, 0, pi / 2); ROTR = (pi / 2, 0, -pi / 2)
HX, D, H, WT = 3.2, 4.6, 2.35, .2

FLOOR = mat('floor', '#8a98a4', 'concrete', var=.12, grime=.35); CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25)
BLOCKT = mat('blockt', '#1f9a9a', 'concrete', var=.08, grime=.35); BLOCKY = mat('blocky', '#f2d48a', 'concrete', var=.08, grime=.35)
MORT = mat('mort', '#167a7a', 'flat', grime=.2); MORTY = mat('morty', '#d8b468', 'flat', grime=.2)
PANEL = mat('panel', '#a8643a', 'wood', wear='#d89a64', wearamt=.35, col2='#7a4424'); JOIST = mat('joist', '#d8b07a', 'wood', wear='#f0d0a0', wearamt=.3, col2='#b8884e')
SUBF = mat('subf', '#c89a62', 'wood', var=.1, col2='#a87a44'); DUCT = mat('duct', '#c8d0d8', wear='#f4f8fc', wearamt=.4, var=.06); COPPER = mat('copper', '#d0803a', wear='#f2b07a', wearamt=.4)
CORD = mat('clcord', '#d8582a', 'cloth', var=.1, grime=.3); CORDD = mat('clcordd', '#b04420', 'cloth', var=.1, grime=.35); THROW = mat('clthrow', '#2a7ad8', 'cloth', var=.08, grime=.15)
CUSH = [mat('clcush%d' % i, c, 'cloth', var=.08, grime=.2) for i, c in enumerate(('#f2c22a', '#8a4ad8', '#2ab890', '#e83a6a'))]
RUG = mat('clrug', '#c83a4a', 'cloth', var=.08, grime=.2); RUGB = mat('clrugb', '#f2e0b0', 'cloth', var=.06, grime=.15); RUGN = mat('clrugn', '#1e3a7a', 'cloth', var=.08, grime=.15); RUGG = mat('clrugg', '#f2a81e', 'cloth', var=.06, grime=.1)
OAK = mat('oak', '#c88a4a', 'wood', wear='#f0c080', wearamt=.4, col2='#9a6230'); DWOOD = mat('dwood', '#6a4028', 'wood', wear='#a87048', wearamt=.35, col2='#4a2a18')
BLK = mat('blk', '#1e1f25', wear='#4e5058', wearamt=.3, var=.06); PLAS = mat('plas', '#34363e', wear='#70747e', wearamt=.3, var=.06); ALU = mat('alu', '#c3cad3', wear='#f2f6fa', var=.07)
SILV = mat('silv', '#aab2bc', wear='#e8eef4', wearamt=.35, var=.06); STEEL = mat('steel', '#8a929c', wear='#c8d0d8', wearamt=.4, var=.08); WHITE = mat('white', '#f2f2ee', wear='#c8c8c4', wearamt=.3, var=.04)
CARD = mat('card', '#c8965a', var=.1, grime=.3); CARDL = mat('cardl', '#dcb078', var=.08, grime=.25); PIZB = mat('pizb', '#e8d8b8', var=.06, grime=.3); PIZR = mat('pizr', '#d83a2a', 'flat', grime=0)
CHEESE = mat('cheese', '#f4c04a', var=.12); CRUST = mat('crust', '#d8903a', var=.1); PEPP = mat('pepp', '#b8281e', var=.08)
SCRW = mat('scrw', '#f4f6fa', 'flat', grime=0); SCRD = mat('scrd', '#0c0d12', 'flat', grime=0)
BULB = mat('bulb', '#fff0c4', glow=4); REDL = mat('redl', '#ff3a2a', glow=3); GRNL = mat('grnl', '#3cff7a', 'flat', grime=0)
CANS = [mat('can%d' % i, c, wear='#e8eef4', wearamt=.5, var=.04) for i, c in enumerate(('#e8262a', '#1ec85a', '#2a6ae8', '#f2d21e', '#e83ab0'))]
STK = [mat('stk%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#ff5a3a', '#3ad0ff', '#ffd23a', '#7a5aff', '#3aff8a', '#ff7ad0'))]
LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); SOIL = mat('soil', '#4a3326', 'concrete', var=.2); POT = mat('pot', '#e8603a', wear='#ffb070', wearamt=.4)
GLASSW = mat('glassw', '#dff2ff', 'flat', grime=0); OUTS = mat('outs', '#7ac85a', 'flat', grime=0); OUTS2 = mat('outs2', '#a8e0ff', 'flat', grime=0)
PAPER = mat('paper', '#f6f0dc', var=.05, grime=.15); INK = mat('ink', '#1f2030', 'flat', grime=0); CORK = mat('cork', '#b8845a', 'concrete', var=.15)
DARTB = mat('dartb', '#1a1a1e', 'flat', grime=.1); DARTC = mat('dartc', '#f2e6c8', 'flat', grime=.1); DARTR = mat('dartr', '#d8281e', 'flat', grime=0); DARTG = mat('dartg', '#1a9a4a', 'flat', grime=0)
WIRE = [mat('wire%d' % i, c, var=.05) for i, c in enumerate(('#1a1a1e', '#e8302a', '#f2d21e', '#2a6ae8', '#f2f2ee'))]
RADIO = mat('radio', '#22242c', wear='#5a5c66', wearamt=.3, var=.05)

# =============================================================== SHELL
S.group('shell')
S.box((2 * HX + .5, D + .5, .14), (0, D / 2 + .1, -.07), FLOOR, bev=0)
S.box((2 * HX + .5, .04, .15), (0, .0, -.07), CUT, bev=.004)
for q in range(6): S.box((r.uniform(.3, .8), r.uniform(.2, .6), .002), (r.uniform(-2.8, 2.8), r.uniform(.3, 4.3), .001), mat('fstain', '#7a8894', 'flat', grime=0), bev=0, seg=1)
def blockwall(x0, x1, y0, y1, face, m, mort, h=H + .2):
    """painted block wall (the face plane is where the room side is); face: +x/-x/-y direction of the room side"""
    if face == '-y':
        S.box((x1 - x0, WT, h), ((x0 + x1) / 2, y0 + WT / 2, h / 2), m, bev=0)
        for k in range(int(h / .2)): S.box((x1 - x0, .006, .012), ((x0 + x1) / 2, y0 - .002, .2 + k * .2), mort, bev=0, seg=1)
        for k in range(int(h / .2)):
            off = .2 if k % 2 else 0
            for q in range(int((x1 - x0) / .4)): S.box((.012, .006, .2), (x0 + off + q * .4, y0 - .002, .1 + k * .2), mort, bev=0, seg=1) if x0 + off + q * .4 < x1 else None
    else:
        sx = 1 if face == '+x' else -1; xf = x0
        S.box((WT, y1 - y0, h), (xf - sx * WT / 2, (y0 + y1) / 2, h / 2), m, bev=0)
        for k in range(int(h / .2)): S.box((.006, y1 - y0, .012), (xf + sx * .002, (y0 + y1) / 2, .2 + k * .2), mort, bev=0, seg=1)
        for k in range(int(h / .2)):
            off = .2 if k % 2 else 0
            for q in range(int((y1 - y0) / .4)): S.box((.006, .012, .2), (xf + sx * .002, y0 + off + q * .4, .1 + k * .2), mort, bev=0, seg=1) if y0 + off + q * .4 < y1 else None
# back wall with the window opening
WX0, WX1, WZ0, WZ1 = -2.45, -1.15, 1.7, 2.22
S.box((2 * HX + .4, WT, WZ0), (0, D + WT / 2, WZ0 / 2), BLOCKT, bev=0)
S.box((2 * HX + .4, WT, H + .2 - WZ1), (0, D + WT / 2, (WZ1 + H + .2) / 2), BLOCKT, bev=0)
S.box((WX0 + HX + .2, WT, WZ1 - WZ0), ((-HX - .2 + WX0) / 2, D + WT / 2, (WZ0 + WZ1) / 2), BLOCKT, bev=0); S.box((HX + .2 - WX1, WT, WZ1 - WZ0), ((HX + .2 + WX1) / 2, D + WT / 2, (WZ0 + WZ1) / 2), BLOCKT, bev=0)
for k in range(int((H + .2) / .2)):
    S.box((2 * HX, .006, .012), (0, D - .002, .2 + k * .2), MORT, bev=0, seg=1) if not (WZ0 - .02 < .2 + k * .2 < WZ1 + .02) else None
    off = .2 if k % 2 else 0
    for q in range(17):
        xq = -HX + off + q * .4
        if -HX < xq < HX and not (WX0 - .02 < xq < WX1 + .02 and WZ0 - .1 < .1 + k * .2 < WZ1 + .1): S.box((.012, .006, .2), (xq, D - .002, .1 + k * .2), MORT, bev=0, seg=1)
blockwall(HX, HX, 0, D, '-x', BLOCKY, MORTY)                                  # right wall (room side faces -x)
S.box((WT, D + WT, H + .2), (-HX - WT / 2, D / 2, (H + .2) / 2), BLOCKY, bev=0)   # left wall, behind the panelling
with S.at(-HX, 0, 0):                                                           # 70s wood panelling on the left wall
    S.box((.02, D, 2.2), (.01, D / 2, 1.1), PANEL, bev=0)
    for q in range(int(D / .3)): S.box((.006, .012, 2.2), (.022, .15 + q * .3, 1.1), DWOOD, bev=0, seg=1)
    S.box((.04, D, .1), (.03, D / 2, .05), DWOOD, bev=.008); S.box((.04, D, .06), (.03, D / 2, 2.2), DWOOD, bev=.008)
for sx in (-1, 1): S.box((WT + .02, .03, H + .2), (sx * (HX + WT / 2), -.015, (H + .2) / 2), CUT, bev=.004)
S.box((2 * HX + .5, D - .6, .2), (0, (D + .6) / 2, H + .3), SUBF, bev=0)         # subfloor above the joists
S.box((2 * HX + .5, .03, .25), (0, .6 - .015, H + .2), CUT, bev=.004)
S.group('ceil')
for q in range(11): S.box((2 * HX, .05, .2), (0, .8 + q * .4, H + .1), JOIST, bev=.006)
with S.at(.6, 0, 0):                                                            # silver duct along the room + round branch
    S.box((.5, D - .5, .22), (0, (D + .5) / 2, H - .02), DUCT, bev=.01)
    for q in range(7): S.box((.52, .02, .24), (0, .9 + q * .6, H - .02), SILV, bev=.004)
    S.cyl(.09, 1.2, (-.85, 2.6, H - .02), DUCT, 'x', 16)
    S.box((.3, .04, .12), (-1.45, 2.6, H - .14), WHITE, bev=.01)                  # register
for k, c in enumerate((COPPER, WHITE)): S.cyl(.022, D - .6, (-1.0 - k * .12, (D + .6) / 2, H + .04), c, 'y', 10)
with S.at(-.9, 1.9, H):                                                          # bare bulb with a pull chain
    S.cyl(.06, .05, (0, 0, -.02), WHITE, seg=14); S.group('glowbulb'); S.sph(.045, (0, 0, -.1), BULB, seg=12); S.group('ceil')
    S.pipe([(.03, 0, -.05), (.03, 0, -.45)], .002, SILV, seg=4); S.sph(.008, (.03, 0, -.46), SILV, seg=6)
# string lights zigzagging over the joists (front half)
S.group('ceil')
def cat(p0, p1, sag, n):
    return [tuple(Vector(p0).lerp(Vector(p1), t) + Vector((0, 0, -sag * 4 * t * (1 - t)))) for t in [i / n for i in range(n + 1)]]
runs = [((-2.9, .9, H - .02), (-.5, 1.7, H - .02)), ((-.5, 1.7, H - .02), (1.8, .9, H - .02)), ((1.8, .9, H - .02), (2.9, 2.4, H - .02)), ((-2.9, .9, H - .02), (-2.5, 3.8, H - .02)), ((-2.5, 3.8, H - .02), (.0, 3.2, H - .02))]
for p0, p1 in runs:
    pts = cat(p0, p1, .22, 14); S.pipe(pts, .004, WIRE[0], seg=4, fil=.02)
    for q, p in enumerate(pts[1:-1]):
        S.cyl(.008, .02, (p[0], p[1], p[2] - .012), BLK, seg=6)
        S.group('glowstring'); S.sph(.02, (p[0], p[1], p[2] - .035), BULB, sc=(1, 1, 1.3), seg=8); S.group('ceil')
mark('string_lights', (0, 1.3, H - .2), note='string-light bulbs: glow_bulb_glowstring (warm; flicker them gently)')

# =============================================================== WINDOW + the outside (bright daylight, grass at the sill)
S.group('walls')
with S.at(0, D, 0):
    for x in (WX0, WX1): S.box((.06, WT + .04, WZ1 - WZ0 + .06), (x, 0, (WZ0 + WZ1) / 2), WHITE, bev=.01)
    for z in (WZ0, WZ1): S.box((WX1 - WX0 + .06, WT + .04, .06), ((WX0 + WX1) / 2, 0, z), WHITE, bev=.01)
    S.box((.04, .04, WZ1 - WZ0), ((WX0 + WX1) / 2, -.0, (WZ0 + WZ1) / 2), WHITE, bev=.008)
    S.box((WX1 - WX0 + .2, .22, .04), ((WX0 + WX1) / 2, -.16, WZ0 - .04), WHITE, bev=.01)      # sill with a plant and cans
    S.lathe([(0, 0), (.06, 0), (.07, .1), (0, .1)], (-2.05, -.18, WZ0 - .02), POT, 14)
    for q in range(7):
        with S.at(-2.05 + J(.02), -.18 + J(.02), WZ0 + .07, rz=q * 2.4, ry=J(.5)): S.grid(lambda u, v: ((u - .5) * .04 * (1 - v * .6), .01 * math.sin(u * pi), v * .16), 2, 4, LEAF)
    for q, c in enumerate(CANS[:2]): S.cyl(.033, .12, (-1.6 + q * .09, -.18, WZ0 + .04), c, seg=14, bev=.004)
    S.box((2.6, 3.0, .05), (-1.8, 1.55, WZ0 + .02), OUTS, bev=0)                                # grass outside at sill level
    for q in range(30): S.box((.02, .02, r.uniform(.06, .16)), (r.uniform(-2.4, -1.2), r.uniform(.15, .5), WZ0 + .06), LEAF, bev=0, seg=1, rot=(J(.3), J(.3), 0))
    S.box((4, .1, 2.5), (-1.8, 3.0, WZ0 + 1.2), OUTS2, bev=0)                                    # bright sky/house card beyond
    mark('window', ((WX0 + WX1) / 2, 0, (WZ0 + WZ1) / 2), (0, -1, 0), f'basement window in the back wall, x {WX0}..{WX1}, y {WZ0}..{WZ1}; daylight comes in through it')

# =============================================================== FURNITURE: sofa, coffee table, laptops
S.group('sofa')
with S.at(0, 3.55, 0):
    S.box((2.3, .9, .3), (0, 0, .2), CORDD, bev=.04)                                           # base
    for sx in (-1, 1): S.box((.24, .92, .62), (sx * 1.05, 0, .36), CORD, bev=.08, seg=3)          # arms
    S.box((2.3, .28, .78), (0, .33, .5), CORD, bev=.08, seg=3)                                    # back
    for q, sx in enumerate((-.47, .47)):
        S.box((.9, .68, .17), (sx, -.08, .43), CORD, bev=.07, seg=3)                              # seat cushions (sagged)
        S.box((.88, .02, .12), (sx, -.43, .42), CORDD, bev=.01)
        with S.at(sx, .14, .8, rx=-.22): S.box((.88, .22, .5), (0, 0, 0), CORD, bev=.09, seg=3)   # back cushions
    for q in range(22): S.box((.006, .02, .12), (-1.0 + q * .095, -.435, .43), CORDD, bev=0, seg=1)   # corduroy wales on the front
    S.grid(lambda u, v: (1.15 - .05 * math.sin(v * 3), -.3 + .9 * u, .72 - .6 * v + .03 * math.sin(u * 9)), 8, 6, THROW)   # throw over the right arm
    S.grid(lambda u, v: (-.2 + .7 * u, .18 - .02 * math.sin(u * 7), 1.0 - .25 * v * v + .02 * math.sin(u * 11)), 8, 4, THROW)
    with S.at(-.95, .05, .62, ry=.35, rz=.3): S.box((.42, .14, .4), (0, 0, 0), CUSH[0], bev=.07, seg=3)
    with S.at(.92, .1, .64, ry=-.3, rz=-.25): S.box((.4, .13, .38), (0, 0, 0), CUSH[1], bev=.07, seg=3)
    with S.at(.05, .2, .7, rx=-.3, rz=.1): S.box((.36, .12, .34), (0, 0, 0), CUSH[2], bev=.06, seg=3)
    for sx in (-1, 1): S.box((.06, .06, .08), (sx * 1.05, -.35, .04), DWOOD, bev=.01)
    S.box((.2, .14, .03), (.7, -.2, .53), BLK, bev=.01, rot=(0, 0, .4))                           # a game controller on the seat
    for q in range(3): S.box((.04, .03, .02), (.66 + q * .04, -.2, .545), STK[q], bev=.004)
    mark('seat_L', (-.47, -.05, .5), (0, -1, 0), 'hip point of the left sitter, faces the camera (+z); seat top y ~0.52, feet on the rug at z ~-2.55')
    mark('seat_R', (.47, -.05, .5), (0, -1, 0), 'hip point of the right sitter')
S.group('table')
def laptop(tag, x, y, z, rz, lid=1.85, col=PLAS):
    """open laptop, the user sits on local +y; screen faces +y (tilted back)"""
    with S.at(x, y, z, rz=rz):
        S.box((.34, .24, .018), (0, 0, .009), col, bev=.006)
        S.box((.3, .11, .002), (0, .03, .019), BLK, bev=0, seg=1)
        for i in range(12):
            for j in range(4): S.box((.02, .018, .003), (-.13 + i * .0236, -.005 + j * .022, .0205), PLAS, bev=.001, seg=1)
        S.box((.09, .06, .002), (0, .09, .019), mat('pad', '#44464e', 'flat', grime=.1), bev=0, seg=1)
        with S.at(0, -.118, .018, rx=(lid - pi / 2)):                                           # lid hinged at the back edge
            S.box((.34, .012, .23), (0, .0, .115), col, bev=.006)
            S.box((.32, .003, .2), (0, .007, .118), SCRD, bev=0)
            S.group('glowscr' + tag); S.box((.3, .003, .185), (0, .0095, .12), SCRW, bev=0, seg=1); S.group('table')
            mark('laptop_' + tag, (0, .012, .12), (0, 1, 0), '0.30 w x 0.185 h laptop screen (glow_scrw_glowscr%s), faces the sitter' % tag)
            for k in range(5):                                                                    # stickers on the lid back (invented shapes)
                sx_, sz_ = (-.1, .07, -.04, .11, .0)[k], (.16, .17, .07, .05, .11)[k]
                if k % 2: S.cyl(.022, .002, (sx_, -.0065, sz_), STK[(k + len(tag)) % 6], 'y', 14, bev=0)
                else: S.box((.05, .002, .035), (sx_, -.0065, sz_), STK[(k + len(tag)) % 6], bev=0, seg=1, rot=(0, J(.4), 0))
with S.at(0, 2.2, 0):                                                                             # coffee table
    S.box((1.5, .62, .05), (0, 0, .4), OAK, bev=.01)
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.05, .05, .38), (sx * .68, sy * .26, .19), DWOOD, bev=.01)
    S.box((1.4, .52, .02), (0, 0, .1), DWOOD, bev=.006)                                           # lower shelf with magazines
    for q in range(3): S.box((.22, .3, .006), (-.4 + q * .06, J(.05), .115 + q * .007), (PAPER, STK[2], STK[1])[q], bev=0, seg=1, rot=(0, 0, J(.3)))
laptop('A', -.45, 2.28, .425, .12, col=mat('lapa', '#c8ccd2', wear='#ffffff', wearamt=.2, var=.04))
laptop('B', .45, 2.28, .425, -.1, col=mat('lapb', '#2a2c34', wear='#6a6c76', wearamt=.3, var=.05))
def pizza(x, y, z, a=0, open_=True, slices=5):
    with S.at(x, y, z, rz=a):
        S.box((.4, .4, .04), (0, 0, .02), PIZB, bev=.004); S.box((.2, .006, .03), (0, -.2, .025), PIZR, bev=0, seg=1)
        if open_:
            with S.at(0, .2, .04, rx=-1.9): S.box((.4, .4, .006), (0, .2, 0), PIZB, bev=.003); S.box((.2, .2, .002), (0, .2, -.004), PIZR, bev=0, seg=1)
            for k in range(slices):
                a0 = k * math.tau / 8; ps = [(0, 0)] + [(.17 * math.cos(a0 + t * math.tau / 8), .17 * math.sin(a0 + t * math.tau / 8)) for t in (0, .5, 1)]
                S.add([(p[0], p[1], .042) for p in ps] + [(p[0], p[1], .05) for p in ps], [[0, 1, 2, 3][::-1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], CHEESE)
                S.cyl(.014, .008, (.17 * math.cos(a0 + .4), .17 * math.sin(a0 + .4), .048), CRUST, seg=6) if False else None
                for q in range(2): S.cyl(.018, .004, (.1 * math.cos(a0 + .3 + q * .3), .1 * math.sin(a0 + .3 + q * .3), .052), PEPP, seg=10, bev=0)
            S.pipe([(.17 * math.cos(a), .17 * math.sin(a), .05) for a in [k * math.tau / 40 for k in range(int(40 * slices / 8) + 1)]], .014, CRUST, seg=6, fil=0)
pizza(0, 2.18, .425, .3, True, 5)
with S.at(0, 0, 0):
    for q, (x, y, a) in enumerate(((-.15, 2.35, 0), (.2, 2.05, 1.2), (-.7, 2.05, 0))): S.cyl(.033, .12, (x, y, .485), CANS[q], seg=14, bev=.004)
    with S.at(.15, 2.05, .425): S.cyl(.033, .12, (0, 0, .06), CANS[3], seg=14, bev=.004) if False else None
    with S.at(.72, 2.4, .425, rz=.5): S.box((.14, .06, .2), (0, 0, .1), mat('chips', '#f2b21e', var=.05), bev=.02, taper=.8)   # snack bag
    with S.at(-.3, 2.02, .425): S.lathe([(0, 0), (.04, 0), (.045, .1), (0, .1)], (0, 0, 0), WHITE, 14); S.cyl(.035, .004, (0, 0, .09), mat('coffee', '#3a2014', 'flat', grime=0), seg=12, bev=0)
# floor: second pizza box, cans, a power strip with cables to the laptops
pizza(-1.35, 1.9, 0, -.4, False); pizza(-1.33, 1.92, .04, -.2, False)
for q in range(4):
    with S.at(1.35 + J(.2), 1.55 + J(.2), .033, rx=pi / 2, rz=J(pi)): S.cyl(.033, .12, (0, 0, 0), CANS[(q + 1) % 5], seg=14, bev=.004)
with S.at(.0, 2.75, .0):
    S.box((.3, .06, .04), (0, 0, .02), WHITE, bev=.01); S.box((.02, .02, .01), (.12, 0, .045), REDL, bev=0, seg=1)
    for k in range(4): S.box((.025, .03, .006), (-.1 + k * .06, 0, .042), PLAS, bev=0, seg=1)
for k, (p1, c) in enumerate((((-.45, 2.2, .43), WIRE[0]), ((.45, 2.2, .43), WIRE[4]))):
    S.pipe([(-.1 + k * .12, 2.75, .02), (-.2 + k * .4, 2.6, .01), (p1[0] * .9, 2.45, .01), (p1[0], 2.45, .2), (p1[0] + .1 - k * .2, 2.36, .43)], .005, c, seg=5, fil=.1)
S.pipe([(.15, 2.75, .02), (.6, 3.0, .01), (1.4, 3.1, .01), (1.75, 3.4, .01), (1.85, 4.55, .9)], .006, WIRE[0], seg=5, fil=.2)      # to the wall monitor
# rug under it all
S.group('rug')
S.box((3.2, 2.6, .012), (-.1, 2.55, .006), RUG, bev=.003)
S.box((3.0, 2.4, .013), (-.1, 2.55, .0065), RUGB, bev=0) if False else None
for q in range(12): S.box((.16, 2.44, .004), (-1.5 + q * .255, 2.55, .014), (RUGB, RUGN, RUGG)[q % 3], bev=0, seg=1) if q % 2 == 0 else None
for sy in (-1, 1): S.box((3.04, .12, .005), (-.1, 2.55 + sy * 1.17, .0145), RUGN, bev=0, seg=1)
for q in range(30): S.box((.012, .06, .004), (-1.6 + q * .11, 1.22, .008), RUGB, bev=0, seg=1)          # fringe

# =============================================================== BACK WALL: monitor, poster, water heater, stairs, shelf
S.group('props')
with S.at(1.75, D - .02, 1.45):
    S.box((1.12, .05, .66), (0, -.025, 0), BLK, bev=.01); S.box((1.08, .005, .62), (0, -.052, 0), SCRD, bev=0)
    S.group('glowscrTV'); S.box((1.06, .004, .6), (0, -.056, 0), SCRW, bev=0, seg=1); S.group('props')
    S.box((.2, .03, .2), (0, -.0, 0), STEEL, bev=.01)
    mark('wall_monitor', (0, -.059, 0), (0, -1, 0), '1.06 w x 0.60 h big monitor on the back wall (glow_scrw_glowscrTV)')
    S.sph(.006, (.5, -.055, -.31), GRNL, seg=6)
with S.at(-.55, D - .01, 1.65):                                                                  # poster: invented retro car blueprint
    S.box((.62, .006, .86), (0, -.003, 0), mat('bpr', '#1e4ab8', 'flat', grime=.1), bev=0)
    W_ = mat('bpw', '#e8f0ff', 'flat', grime=0)
    S.pipe([(-.24, -.008, -.05), (-.2, -.008, .02), (-.08, -.008, .06), (.1, -.008, .06), (.2, -.008, .0), (.25, -.008, -.05), (-.24, -.008, -.05)], .003, W_, seg=4, fil=.02)
    for sx in (-.14, .15): S.pipe([(sx + .05 * math.cos(a), -.008, -.06 + .05 * math.sin(a)) for a in [k * math.tau / 16 for k in range(17)]], .003, W_, seg=4, fil=0)
    for q in range(6): S.box((.4, .002, .002), (0, -.008, -.2 - q * .035), W_, bev=0, seg=1)
    S.text('PROJECT 2015', .05, (0, -.009, .3), W_, font='din')
    for sx in (-1, 1): S.cyl(.008, .004, (sx * .28, -.009, .4), REDL if False else STK[0], 'y', 8, bev=0)
with S.at(2.75, D - .45, 0):                                                                     # water heater
    S.cyl(.26, 1.4, (0, 0, .72), WHITE, seg=22, bev=.03); S.cyl(.27, .04, (0, 0, 1.44), SILV, seg=22)
    S.pipe([(0, 0, 1.44), (0, 0, 1.7), (-.2, .1, H)], .03, STEEL, seg=8, fil=.1); S.pipe([(.12, 0, 1.44), (.12, .2, 1.8), (.12, .3, H)], .014, COPPER, seg=6, fil=.1)
    S.box((.12, .06, .14), (0, -.27, .35), PLAS, bev=.01); S.box((.02, .01, .02), (.0, -.3, .38), REDL, bev=0, seg=1)
with S.at(-2.93, 3.95, 0, rz=pi / 2):                                                             # metal shelf (left wall, back) with boxes and old electronics
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.03, .03, 1.5), (sx * .45, sy * .18, .75), STEEL, bev=.004)
    for z in (.1, .55, 1.0, 1.45): S.box((.95, .4, .02), (0, 0, z), STEEL, bev=.004)
    S.box((.4, .3, .28), (-.22, 0, .25), CARD, bev=.01); S.box((.36, .3, .3), (.24, 0, .26), CARDL, bev=.01)
    S.box((.42, .3, .14), (-.2, 0, .63), PLAS, bev=.01); [S.sph(.006, (-.05 - q * .03, -.15, .66), GRNL, seg=6) for q in range(4)]
    S.box((.3, .28, .3), (.25, 0, .71), mat('crt', '#d8d2c0', var=.05), bev=.03); S.box((.22, .01, .18), (.25, -.145, .73), mat('crtg', '#2a3a3a', 'flat', grime=0), bev=0)
    for q in range(5): S.box((.05, .22, .3), (-.38 + q * .06, 0, 1.17), STK[q], bev=.005)
    S.box((.35, .3, .2), (.25, 0, 1.11), CARD, bev=.01); S.box((.4, .32, .3), (0, 0, 1.61), CARDL, bev=.01)
# stairs up along the right wall (open risers), boxes under them
with S.at(2.78, 0, 0):
    N = 11; y0, y1 = 1.4, 4.45
    for sx in (-1, 1): S.box((.05, math.hypot(y1 - y0, H) + .1, .25), (sx * .38, (y0 + y1) / 2, H / 2), OAK, bev=.008, rot=(math.atan2(H, y1 - y0), 0, 0))
    for k in range(N):
        t = (k + .5) / N; S.box((.76, .26, .04), (0, y0 + t * (y1 - y0), t * H), OAK, bev=.008)
    S.pipe([(-.38, y0 - .05, .95), (-.38, y1, H + .9)], .02, DWOOD, seg=8)
    for k in range(0, N, 2): t = (k + .5) / N; S.cyl(.012, .9, (-.38, y0 + t * (y1 - y0), t * H + .47), DWOOD, seg=6)
    mark('stairs', (0, y0, 0), note='foot of the stairs (they rise toward the back wall along x ~2.78)')
for k, (x, y, s) in enumerate(((2.75, 3.6, .5), (2.7, 4.1, .55), (2.75, 3.65, .4))):
    S.box((s, s * .8, s * .7), (x, y, s * .35 + (.35 if k == 2 else 0)), (CARD, CARDL)[k % 2], bev=.01)
    S.box((s + .002, .06, s * .7 + .002), (x, y, s * .35 + (.35 if k == 2 else 0)), mat('tape', '#d8b880', 'flat', grime=.1), bev=0) if k < 2 else None
# right wall: dart board + darts, floor lamp, beanbag
with S.at(HX, 1.25, 1.65):
    S.cyl(.26, .04, (-.03, 0, 0), CORK, 'x', 28, bev=.006)
    for k, rr_ in enumerate((.22, .2, .14, .125, .03, .015)): S.cyl(rr_, .004, (-.052 - k * .0005, 0, 0), (DARTB, DARTR, DARTC, DARTG, DARTG, DARTR)[k], 'x', 28, bev=0)
    for k in range(10): a = k * pi / 10; S.box((.004, .43, .006), (-.056, 0, 0), SILV, bev=0, seg=1, rot=(a, 0, 0))
    for k, (dy, dz) in enumerate(((.05, .08), (-.09, -.02), (.02, -.12))):
        S.cyl(.004, .12, (-.11, dy, dz), STEEL, 'x', 6); S.box((.03, .003, .025), (-.18, dy, dz), STK[k + 1], bev=0); S.box((.03, .025, .003), (-.18, dy, dz), STK[k + 1], bev=0)
    mark('dartboard', (-.06, 0, 0), (-1, 0, 0), 'dart board on the right wall, radius 0.26')
with S.at(-1.45, 3.55, 0):                                                                       # floor lamp beside the sofa (lit)
    S.cyl(.15, .03, (0, 0, .015), BLK, seg=16); S.cyl(.012, 1.5, (0, 0, .76), BLK, seg=8)
    S.lathe([(.12, 1.42), (.2, 1.62), (.19, 1.63), (.11, 1.43)], (0, 0, 0), mat('clshade', '#f2d890', 'cloth', var=.05), 20)
    S.group('glowlamp'); S.sph(.05, (0, 0, 1.52), BULB, seg=10); S.group('props')
with S.at(1.75, 1.55, 0):                                                                        # beanbag
    S.sph(.42, (0, 0, .3), mat('clbean', '#7a3ad8', 'cloth', var=.1, grime=.2), sc=(1, 1, .72), seg=18)
with S.at(-2.75, .6, 0):                                                                          # mini fridge with stickers
    S.box((.5, .5, .85), (0, 0, .425), WHITE, bev=.02); S.box((.02, .04, .3), (.2, -.26, .6), SILV, bev=.006)
    for k in range(4): S.box((.08, .004, .06), (-.12 + k * .07, -.252, .3 + (k % 2) * .15), STK[k], bev=0, seg=1, rot=(0, J(.3), 0))
    for k in range(3): S.cyl(.033, .12, (-.12 + k * .1, 0, .91), CANS[k], seg=14, bev=.004)

# =============================================================== WORKBENCH on the left wall: the test rig
S.group('bench')
with S.at(-2.9, 2.2, 0):
    S.box((.62, 1.7, .05), (0, 0, .9), OAK, bev=.008)
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.05, .05, .88), (sx * .26, sy * .8, .44), DWOOD, bev=.006)
    S.box((.56, 1.6, .02), (0, 0, .2), DWOOD, bev=.004)
    S.box((.02, 1.7, .9), (-.31, 0, 1.4), mat('peg', '#d8c8a8', var=.05), bev=0)                   # pegboard with tools
    for k in range(18):
        for j in range(8): S.cyl(.004, .003, (-.298, -.8 + k * .094, 1.0 + j * .1), DWOOD, 'x', 6, bev=0)
    for k, (dy, dz, L) in enumerate(((-.6, 1.5, .25), (-.45, 1.45, .22), (-.3, 1.55, .3), (.5, 1.5, .2), (.65, 1.4, .26))):
        S.box((.02, .03, L), (-.28, dy, dz), (STEEL, STK[0], STEEL, STK[3], STEEL)[k], bev=.004)
    S.pipe([(-.28, .1, 1.7), (-.27, .0, 1.5), (-.27, .25, 1.3), (-.28, .35, 1.7)], .006, WIRE[1], seg=5, fil=.06)   # coiled wire
    # car dashboard radio (head unit) on the bench, wired up: the hero prop
    with S.at(.05, -.1, .925, rz=-pi / 2 + .25):
        S.box((.19, .17, .1), (0, 0, .05), RADIO, bev=.008)
        S.box((.18, .005, .09), (0, -.087, .05), BLK, bev=.004)
        S.group('glowscrRADIO'); S.box((.1, .003, .055), (-.02, -.09, .055), SCRW, bev=0, seg=1); S.group('bench')
        mark('radio_unit', (-.02, -.092, .055), (0, -1, 0), 'car head unit (the radio they hacked) on the bench; 0.10 x 0.055 screen glow_scrw_glowscrRADIO')
        for sx in (-1, 1): S.cyl(.013, .012, (sx * .075, -.094, .05), SILV, 'y', 14, bev=.003)
        for k in range(4): S.box((.012, .004, .008), (.05, -.091, .03 + k * .012), PLAS, bev=0, seg=1)
        for k, c in enumerate(WIRE[:4]): S.pipe([(-.06 + k * .04, .085, .03), (-.06 + k * .05, .25, .0), (.1 + k * .03, .35, .0)], .004, c, seg=5, fil=.05)
    with S.at(.05, .35, .925):                                                                    # bench power supply
        S.box((.2, .14, .12), (0, 0, .06), mat('psu', '#2a7ad8', var=.05), bev=.01); S.box((.13, .004, .04), (.0, -.072, .08), mat('lcd7', '#ff6a2a', 'flat', grime=0), bev=0)
        for sx in (-1, 1): S.cyl(.008, .012, (sx * .05, -.075, .03), (WIRE[1], WIRE[0])[sx > 0], 'y', 8, bev=0)
    with S.at(.1, -.55, .925, rz=.3):                                                              # multimeter + probes
        S.box((.09, .17, .035), (0, 0, .018), STK[2], bev=.01); S.box((.06, .05, .003), (0, .04, .037), mat('lcd8', '#b8c8b0', 'flat', grime=0), bev=0); S.cyl(.02, .008, (0, -.03, .04), BLK, seg=12, bev=.002)
        S.pipe([(-.02, -.08, .02), (-.1, -.2, .0), (-.05, -.3, .0)], .003, WIRE[1], seg=4, fil=.05); S.pipe([(.02, -.08, .02), (.1, -.18, .0), (.12, -.32, .0)], .003, WIRE[0], seg=4, fil=.05)
    with S.at(.12, .65, .925):                                                                    # soldering station
        S.box((.12, .14, .07), (0, 0, .035), RADIO, bev=.01); S.pipe([(0, -.03, .08), (.0, -.02, .15), (.05, -.1, .17)], .012, WIRE[4], seg=6, fil=.03)
        S.pipe([(.02, .07, .03), (.05, .15, .0), (.1, .1, .0)], .004, BLK, seg=4, fil=.03)
    for k in range(4): S.box((.21, .297, .002), (.1 + J(.04), .0 + J(.1), .926 + k * .002), PAPER, bev=0, seg=1, rot=(0, 0, J(.3)))
    S.cyl(.033, .12, (.2, .15, .985), CANS[4], seg=14, bev=.004)
    with S.at(.15, -.2, .926):                                                                    # a circuit board
        S.box((.12, .09, .004), (0, 0, .002), mat('pcb', '#1a8a4a', 'flat', grime=.1), bev=0)
        for k in range(6): S.box((.014, .014, .006), (-.04 + (k % 3) * .04, -.02 + (k // 3) * .04, .006), BLK, bev=.001)
    mark('bench', (0, 0, .95), note='workbench top centre (left wall), top y 0.95; radio test rig, power supply, multimeter, soldering station')
with S.at(-2.45, 2.0, 0):                                                                          # stool
    S.cyl(.17, .04, (0, 0, .66), mat('seat', '#e8392f', var=.05), seg=18, bev=.015)
    for k in range(3): a = k * math.tau / 3; S.pipe([(0, 0, .64), (.2 * math.cos(a), .2 * math.sin(a), .0)], .012, STEEL, seg=6)

# =============================================================== LIGHT
world('#c8d4f0', .35)
B.sun((-.25, 1.0, .85), 16, '#fff0cc', .6)                              # late sun through the window (back-left, high): the shaped beam
area((-1.8, D + 1.2, WZ1 + .6), (-1.6, D - 1.0, .6), 1.2, 180, '#e8f4ff')   # skylight through the window
area((1.5, -3.6, 3.4), (0, 2.6, .9), 2.2, 150, '#ffe8d0')                # soft front fill (dim: darker corners)
area((-3.6, -2.0, 2.0), (0, 2.6, 1.0), 1.6, 60, '#ffd8f0')
area((-1.45, 3.55, 1.45), (-1.45, 3.55, 0), .25, 18, '#ffe0a8')          # floor lamp
area((0, 2.0, 1.0), (0, 3.4, .8), .5, 5, '#c8dcff')                      # laptop glow on the sofa
area((-.9, 1.9, H - .2), (-.9, 1.9, 0), .2, 12, '#fff0c8')              # bare bulb
area((1.75, 4.3, 1.45), (1.75, 2.0, .8), .6, 10, '#c8dcff')             # wall monitor glow
VIEWS = {'wide': ((0, -2.6, 1.45), (0, 2.8, 1.0), 4.4), 'sofa': ((.2, .4, 1.05), (0, 3.4, .85), 2.2), 'laptops': ((0, 3.2, 1.15), (0, 2.1, .5), 1.2),
         'bench': ((-1.4, 1.2, 1.35), (-2.9, 2.2, .95), 1.5), 'tv': ((.2, 1.2, 1.3), (1.75, D, 1.45), 2.2), 'window': ((.3, .8, 1.2), (-1.8, D, 1.9), 2.6),
         'high': ((0, -3.5, 3.2), (0, 2.6, .5), 5.0), 'beam': ((-1.2, .6, 2.0), (-1.3, 2.6, 0), 2.6)}
ATLAS = {'a': ['shell', 'ceil'], 'b': ['walls', 'props'], 'c': ['sofa', 'rug'], 'd': ['table', 'bench']}
EYES = [(x, y, z) for x in (-2.4, -1.2, 0, 1.2, 2.4) for y in (-3.5, -1.5) for z in (.6, 1.4, 2.2, 3.5)] + \
       [(x, y, z) for x in (-1.0, 0, 1.0) for y in (.4, 1.2, 2.0) for z in (.7, 1.2, 1.7)] + \
       [(x, y, z) for x in (-.5, 0, .5) for y in (3.0, 3.3) for z in (1.0, 1.3)] + [(-1.4, 1.2, 1.35), (.2, 1.2, 1.3), (.3, .8, 1.2), (-2.0, 1.0, 1.2), (2.0, 1.0, 1.2), (0, -1.0, .2), (-1.8, 3.0, 1.0), (2.2, 2.6, 1.3)]
for m_ in MARKS: print(m_)
# the window beam: where the sun patch lands
sd = Vector((-.25, 1.0, .85)).normalized(); c0 = Vector(((WX0 + WX1) / 2, D, (WZ0 + WZ1) / 2)); t = c0.z / sd.z; hit = c0 - sd * t
print(f'MARK sun_beam         from ({c0.x:.3f}, {c0.z:.3f}, {-c0.y:.3f}) travelling ({-sd.x:.3f}, {-sd.z:.3f}, {sd.y:.3f})  lands on the floor about ({hit.x:.3f}, 0, {-hit.y:.3f})  (dust motes along it)')
B.install()
bset.main(S, VIEWS, 'basement2015', ATLAS, EYES)
