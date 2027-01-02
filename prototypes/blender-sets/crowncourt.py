"""An English Crown Court room, cut open at the front like a doll's house: the judge's raised bench under a generic lion-and-unicorn crest,
the clerk's desk below it, two rows of counsel's benches with lever-arch files and microphones, a witness box, a two-tier jury box,
a glass-walled dock, oak panelling, green leather. Reusable for any trial scene (the crest is invented; no real text anywhere).

  blender -b --factory-startup -P crowncourt.py -- preview /tmp/k.png wide,judge,dock,bar,jury 45 12
  blender -b --factory-startup -P crowncourt.py -- bake /tmp/bk_court 2048 1024 32 ; python3 pack.py /tmp/bk_court sets/crowncourt

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; room x -3.5..3.5, floor y 0, back wall face z -5):
  floor y 0; ceiling underside y 3.8 (from z -1.0 back; open in front of that)
  judge            seat (0, 1.27, -4.6) = seat top height 1.27 (dais floor y 0.75), faces +z; bench desk top y 1.62 (green leather), bench front panels at about z -3.86; crest centre (0, 3.1, -4.92)
  clerk            chair (0.75, 0, -3.62), seat top y 0.5, faces +z; clerk desk top centre (0, 0.79, -3.25); second clerk chair (-0.75, 0, -3.62)
  witness_box      standing spot (2.38, 0.45, -4.05) (platform y 0.45), faces -x toward the bar (turn to +z for the camera);
                   box rail y 1.53; steps come up from z -3.05 to -3.55 at x 2.43
  dock             defendant standing spot (-2.75, 0.3, -2.35) (platform y 0.3), faces +x toward the bench side; dock bench seat
                   (-3.15, 0.77, -2.35) seat top y 0.77 (sitter faces +x); dock officer seat (-3.15, 0.77, -1.55); stair gate to the cells (-2.9, 0.3, -3.2)
                   glass panes (page may add a transparent plane): x = -2.2 from z -1.2 to -3.5 (faces +x) and z = -1.2 / z = -3.5
                   from x -3.4 to -2.2, glass y 1.3..2.45
  barrister        lectern on the front counsel's desk at (-0.65, 1.12, -2.62); barrister stands at (-0.65, 0, -2.3) facing -z
                   (toward the judge; turn to +x to address the jury), in the 0.26 m gap between bench and desk; second barrister (0.85, 0, -2.3)
  counsel seats    front bench seat top y 0.47 at z -1.95, x -1.8..1.8 (front desk z -2.43..-2.92, top y 1.02);
                   second bench seat z -0.75 (desk z -1.18..-1.67), seat top y 0.47
  jury             front row seats x 2.6, seat top y 0.50, z -1.25 -1.6 -1.95 -2.3 -2.65 -3.0; back row x 3.12 on a 0.35 tier
                   (seat top y 0.85), same z; jurors face -x; jury-box rail y 1.03 at x 2.23
  public / open    front strip z 0..-0.45 is clear floor (characters, walk-ons); aisle x -2.2..-1.85 between dock and benches
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bset import *
reset(); S = Set(); r = random.Random(5); pi = math.pi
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
# ---- palette: warm oak, green leather, burgundy carpet, cream plaster, gold crest
OAK = mat('oak', '#c98a4a', 'wood', wear='#ecc48a', wearamt=.45, col2='#93602e'); OAKL = mat('oakl', '#dba468', 'wood', wear='#f4d6a2', wearamt=.4, col2='#b07a42')
OAKD = mat('oakd', '#8a552b', 'wood', wear='#c08a54', wearamt=.45, col2='#5c361a'); OAKX = mat('oakx', '#6e4022', 'wood', wear='#a87048', wearamt=.4, col2='#4a2812')
LEAG = mat('leag', '#2f7a4c', 'leather', wear='#7fc08e', wearamt=.5, var=.14); LEAR = mat('lear', '#a8262e', 'leather', wear='#e07070', wearamt=.5, var=.14)
CARP = mat('carp', '#8e2a34', 'cloth', var=.1, grime=.3); CARP2 = mat('carp2', '#b8963c', 'cloth', var=.1, grime=.3); PLAST = mat('plast', '#f1e7d2', wear='#d4c6a8', wearamt=.25, var=.05, grime=.3)
CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25); CONC = mat('conc', '#b9b2a6', 'concrete', var=.12); REDW = mat('redw', '#c8322b', wear='#f0c0b0', wearamt=.4)
GOLD = mat('gold', '#e0b03a', wear='#fff0b0', wearamt=.5, var=.1); RED = mat('red', '#d0302c', wear='#f09080', wearamt=.3); ROY = mat('roy', '#2848a8', wear='#90a8e8', wearamt=.3); WHT = mat('wht', '#f4f1e8', wear='#c0b8a8', wearamt=.3)
BRASS = mat('brass', '#d9a63c', wear='#f6dc92', var=.12); STEEL = mat('steel', '#b4bcc4', wear='#eef2f6', var=.1); BLACK = mat('black', '#25262c', wear='#6a6c74', wearamt=.4, var=.08)
PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15); INK = mat('ink', '#1f2030', 'flat', grime=0); SCR = mat('scr', '#1c3f80', 'flat', grime=0); SC1 = mat('sc1', '#4fc3ff', 'flat', grime=0)
GLASSW = mat('glassw', '#bfe0ee', var=.04, grime=.05); WATER = mat('water', '#8cc8e8', var=.04, grime=0); SKY = mat('sky', '#bfe0fa', 'flat', grime=0); STONE = mat('stone', '#e6dcc6', 'concrete', var=.08, grime=.3)
BINDS = [mat('bind%d' % i, c, var=.06) for i, c in enumerate(('#c8302a', '#2a58b8', '#25262c', '#2f8a4e', '#e0a020', '#7a2a8a'))]
BULB = mat('bulb', '#fff0c4', glow=5); REDL = mat('redl', '#ff3a2a', glow=3)

HX, D, H = 3.5, 5.0, 3.8
CY0 = 1.0
# =============================================================== SHELL
S.group('shell')
S.box((2 * HX + .5, D + .4, .2), (0, D / 2 + .1, -.1), CONC, bev=0)
S.box((2 * HX, D, .012), (0, D / 2, .006), CARP, bev=0)
for i in range(15):   # gold diamond pattern woven in the carpet
    for j in range(10):
        if (i + j) % 2: continue
        S.box((.09, .09, .004), (-HX + .25 + i * .465, .25 + j * .5, .013), CARP2, bev=0, seg=1, rot=(0, 0, pi / 4))
S.box((2 * HX + .3, .035, .03), (0, -.0, .0), BRASS, bev=.006)                     # brass carpet edge at the cut
S.box((2 * HX + .5, .05, .2), (0, .02, -.1), CUT, bev=.006)
# walls
S.box((2 * HX + .5, .25, H + .7), (0, D + .125, (H + .7) / 2 - .1), PLAST, bev=0)
for sx in (-1, 1):
    S.box((.25, D + .25, H + .7), (sx * (HX + .125), D / 2 + .125 - .125, (H + .7) / 2 - .1), PLAST, bev=0)
    S.box((.26, .03, H + .7), (sx * (HX + .125), -.015, (H + .7) / 2 - .1), CUT, bev=.004); S.box((.05, .035, H + .7), (sx * (HX + .02), -.02, (H + .7) / 2 - .1), OAKD, bev=.004)
    for z in (.5, 1.5, 2.5, 3.5): S.box((.16, .036, .05), (sx * (HX + .13), -.022, z), STONE, bev=.006)
def panelrun(L, z0, z1, rows=2, pw=.6, deep=.05, m=OAK, frame=OAKD, cap=True, skip=None):
    """oak panelling in local coords: wall face y = 0, panels stand out toward -y, x from -L/2 to L/2"""
    h = z1 - z0; S.box((L, deep, h), (0, -deep / 2, z0 + h / 2), frame, bev=.006)
    n = max(1, round(L / pw)); w = L / n; rh = (h - .1) / rows
    for i in range(n):
        x = -L / 2 + (i + .5) * w
        if skip and skip(x): continue
        for j in range(rows):
            z = z0 + .06 + (j + .5) * rh; S.box((w - .1, .03, rh - .1), (x, -deep - .01, z), m, bev=.025, seg=2); S.box((w - .2, .012, rh - .2), (x, -deep - .03, z), m, bev=.012, seg=1)
    if cap: S.box((L + .02, deep + .05, .07), (0, -deep / 2 - .02, z1 + .02), OAKD, bev=.015, seg=2); S.box((L + .02, deep + .07, .03), (0, -deep / 2 - .03, z1 + .07), OAKX, bev=.01)
    S.box((L, deep + .02, .12), (0, -deep / 2 - .01, z0 + .06), OAKX, bev=.008)
S.group('wall')
with S.at(0, D, 0): panelrun(2 * HX, 0, 2.6, 2, .7, skip=lambda x: 2.55 < x < 3.35)
with S.at(-HX, D / 2, 0, rz=pi / 2): panelrun(D, 0, 2.4, 2, .62)
with S.at(HX, D / 2, 0, rz=-pi / 2): panelrun(D, 0, 2.4, 2, .62)
# judge's door at the back right (behind the witness box)
with S.at(2.95, D - .05, 0):
    S.box((.95, .08, 2.3), (0, 0, 1.15), OAKD, bev=.015)
    for sx in (-1, 1): S.box((.08, .12, 2.42), (sx * .47, -.02, 1.21), OAKX, bev=.015)
    S.box((1.04, .14, .12), (0, -.02, 2.42), OAKX, bev=.015)
    for k in range(2):
        for j in range(3): S.box((.3, .03, .58), (-.19 + k * .38, -.05, .45 + j * .66), OAK, bev=.02)
    S.cyl(.03, .05, (.36, -.08, 1.05), BRASS, 'y', 12); S.box((.025, .03, .16), (.36, -.06, 1.05), BRASS, bev=.006)
# upper walls: pilasters, cornice, clerestory windows on the left
for x in (-3.3, -1.9, 1.9, 3.3): S.box((.22, .1, H - 2.6), (x, D - .05, 2.6 + (H - 2.6) / 2), STONE, bev=.02)
S.box((2 * HX, .16, .14), (0, D - .08, H - .07), STONE, bev=.02); S.box((2 * HX, .22, .05), (0, D - .11, H - .17), STONE, bev=.012)
for sx in (-1, 1): S.box((.16, D, .14), (sx * (HX - .08), D / 2, H - .07), STONE, bev=.02)
S.group('shell')
for k in range(3):
    y = 1.3 + k * 1.3
    S.box((.27, .8, .8), (-HX - .12, y, 3.0), SKY, bev=0)
S.group('wall')
for k in range(3):
    y = 1.3 + k * 1.3
    with S.at(-HX + .02, y, 3.0):
        for q in (-1, 1): S.box((.07, .07, .9), (0, q * .43, 0), STONE, bev=.015); S.box((.1, .94, .07), (0, 0, q * .43), STONE, bev=.015)
        S.box((.04, .03, .8), (0, 0, 0), WHT, bev=.006); S.box((.04, .8, .03), (0, 0, .1), WHT, bev=.006)
        S.box((.14, .96, .05), (.05, 0, -.47), STONE, bev=.015)
# ceiling: cut slab, coffers, pendant lights
S.group('shell')
S.box((2 * HX + .5, D - CY0 + .1, .14), (0, (D + CY0) / 2 + .05, H + .07), CONC, bev=0); S.box((2 * HX + .5, .03, .14), (0, CY0 - .015, H + .07), CUT, bev=.004)
S.group('metal')
for i in range(7): S.box((.08, D - CY0, .12), (-HX + .5 + i * 1.0, (D + CY0) / 2, H - .06), PLAST, bev=.02)
for j in range(5): S.box((2 * HX, .08, .12), (0, CY0 + .05 + j * 1.0, H - .06), PLAST, bev=.02)
S.box((2 * HX, .1, .16), (0, CY0, H - .08), STONE, bev=.02)
for x in (-2.0, 0, 2.0):
    for y in (1.9, 3.6):
        S.cyl(.008, .4, (x, y, H - .2), BRASS, seg=6); S.cyl(.06, .05, (x, y, H - .02), BRASS, seg=14)
        S.lathe([(.0, 0), (.22, 0), (.26, .06), (.24, .14), (.06, .2), (0, .2)], (x, y, H - .62), WHT, 24); S.cyl(.2, .02, (x, y, H - .63), BULB, seg=24, bev=0)
        S.cyl(.03, .04, (x, y, H - .4), BRASS, seg=10)

# =============================================================== JUDGE'S BENCH, CREST, CLERK
S.group('bench')
DZ = .75                                    # dais floor height
S.box((4.4, D - 3.85, DZ), (0, (D + 3.85) / 2, DZ / 2), OAKD, bev=.01)
S.box((4.4, D - 3.85, .015), (0, (D + 3.85) / 2, DZ + .008), LEAR, bev=0)          # red carpet on the dais
with S.at(0, 3.92, 0): panelrun(4.0, 0, 1.55, 2, .5, .06, OAKL, OAK, cap=False)
S.box((4.1, .55, .06), (0, 4.12, 1.59), OAK, bev=.02, seg=2); S.box((4.12, .57, .02), (0, 4.12, 1.555), OAKX, bev=.006)
S.box((3.9, .4, .012), (0, 4.18, 1.626), LEAG, bev=.004)
for sx in (-1, 1): S.box((.2, .2, 1.7), (sx * 2.12, 3.97, .85), OAKX, bev=.02); S.sph(.09, (sx * 2.12, 3.97, 1.78), OAKX, seg=12)
# steps up to the dais at the left end
for k in range(3): S.box((.5, .3, DZ * (k + 1) / 3), (-2.45, 4.0 + k * .3, DZ * (k + 1) / 6), OAKD, bev=.01) if False else None
# judge's chair: tall green leather back, carved crest rail
with S.at(0, 4.6, DZ):
    S.box((.62, .58, .1), (0, 0, .47), LEAG, bev=.04, seg=3); S.box((.66, .6, .06), (0, 0, .41), OAKD, bev=.015)
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.06, .06, .4), (sx * .29, sy * .26, .2), OAKD, bev=.012)
        S.box((.08, .5, .06), (sx * .33, -.02, .68), OAKD, bev=.02); S.box((.06, .06, .26), (sx * .33, -.24, .54), OAKD, bev=.015)
    S.box((.66, .12, 1.05), (0, .3, 1.0), OAKD, bev=.03, seg=2); S.box((.54, .06, .9), (0, .24, .98), LEAG, bev=.04, seg=3)
    for i in range(4):
        for j in range(5): S.sph(.013, (-.18 + i * .12, .205, .62 + j * .17), BRASS, seg=8)
    S.box((.72, .14, .1), (0, .3, 1.56), OAKX, bev=.03, seg=2); S.box((.3, .12, .12), (0, .3, 1.66), OAKX, bev=.04, seg=3); S.sph(.06, (0, .3, 1.76), GOLD, seg=12)
    for sx in (-1, 1): S.sph(.05, (sx * .34, .3, 1.64), OAKX, seg=10)
# the bench top: judge's notebook, papers, laptop, water, microphone, the gavel-free English bench
def mic(x, y, z, rz=0, neck=.32):
    with S.at(x, y, z, rz=rz):
        S.cyl(.055, .022, (0, 0, .011), BLACK, seg=16, bev=.008); S.box((.03, .012, .006), (.0, -.05, .022), REDL, bev=0) if False else None
        S.pipe([(0, 0, .02), (0, .0, .12), (0, -.08, neck - .06), (0, -.16, neck - .1)], .006, BLACK, seg=6, fil=.1)
        S.cyl(.014, .07, (0, -.19, neck - .11), BLACK, 'y', 10, bev=.004, rot=(pi / 2 - .5, 0, 0)); S.cyl(.016, .012, (0, -.06, neck - .03), REDL, 'z', 10, bev=0) if False else None
        S.cyl(.02, .008, (0, -.04, .026), REDL, seg=10, bev=0)
def jug(x, y, z):
    S.lathe([(0, 0), (.06, 0), (.07, .1), (.055, .2), (.06, .22), (0, .2)], (x, y, z), GLASSW, 18); S.cyl(.062, .002, (x, y, z + .12), WATER, seg=16, bev=0)
    S.pipe([(x + .06, y, z + .18), (x + .1, y, z + .16), (x + .1, y, z + .06), (x + .065, y, z + .05)], .008, GLASSW, seg=6, fil=.03)
    for q in (-1, 1): S.lathe([(0, 0), (.032, 0), (.036, .1), (0, .1)], (x + q * .12, y + .05, z), GLASSW, 14); S.cyl(.032, .002, (x + q * .12, y + .05, z + .06), WATER, seg=12, bev=0)
def papers(x, y, z, n=4, a=0):
    for q in range(n): S.box((.21, .297, .002), (x + J(.03), y + J(.03), z + .001 + q * .0025), PAPER, bev=0, seg=1, rot=(0, 0, a + J(.25)))
def lever(x, y, z, rz=0, c=None, lie=False):
    c = c or BINDS[r.randrange(6)]
    with S.at(x, y, z, rz=rz):
        if lie:
            S.box((.32, .29, .08), (0, 0, .04), c, bev=.008); S.box((.3, .27, .074), (.012, 0, .04), PAPER, bev=.002); S.box((.008, .1, .03), (-.161, 0, .04), WHT, bev=0, seg=1)
        else:
            S.box((.08, .29, .32), (0, 0, .16), c, bev=.008); S.box((.074, .27, .3), (0, .012, .16), PAPER, bev=.002); S.box((.06, .006, .1), (0, -.146, .21), WHT, bev=0, seg=1); S.cyl(.016, .008, (0, -.147, .09), BLACK, 'y', 12, bev=0)
S.group('props')
TOP = 1.62
papers(-.55, 4.25, TOP, 5, .1); papers(.6, 4.2, TOP, 3, -.2)
S.box((.24, .32, .03), (.15, 4.28, TOP + .015), mat('notebk', '#2a3a6a', var=.05), bev=.008, rot=(0, 0, -.1)); S.cyl(.006, .16, (.3, 4.2, TOP + .006), BRASS, 'y', 6, rot=(0, pi / 2, .4))
with S.at(-.95, 4.22, TOP): S.box((.34, .24, .02), (0, 0, .01), STEEL, bev=.008); S.box((.34, .02, .22), (0, .12, .12), STEEL, bev=.008, rot=(-.25, 0, 0)); S.box((.3, .005, .18), (0, .107, .12), SCR, bev=0, rot=(-.25, 0, 0))
mic(0, 4.0, TOP, 0, .3); jug(1.05, 4.25, TOP); lever(1.5, 4.25, TOP, .1, BINDS[1], True); lever(1.52, 4.26, TOP + .08, -.1, BINDS[0], True); lever(-1.55, 4.25, TOP, 0, BINDS[2]); lever(-1.46, 4.25, TOP, 0, BINDS[3])
# the crest above the judge: round shield, crown, lion and unicorn (generic shapes), motto ribbon with no words
S.group('crest')
with S.at(0, D - .08, 3.1, sc=.75):
    S.cyl(.5, .06, (0, -.03, 0), GOLD, 'y', 40, bev=.015); S.cyl(.44, .02, (0, -.07, 0), ROY, 'y', 40, bev=.004)
    with S.at(0, -.08, 0):   # quartered shield
        sh = [(-.26, .3), (.26, .3), (.26, -.05), (.15, -.25), (0, -.33), (-.15, -.25), (-.26, -.05)]
        S.prism(sh, -.02, .01, GOLD); S.prism([(x * .9, z * .9 + .01) for x, z in sh], -.03, -.02, RED)
        S.box((.47, .012, .02), (0, -.033, .04), GOLD, bev=0); S.box((.02, .012, .58), (0, -.033, .0), GOLD, bev=0)
        for (u, v, m) in ((-.12, .17, ROY), (.12, -.1, ROY)): S.box((.2, .006, .22), (u, -.032, v), m, bev=0, seg=1)
        for (u, v) in ((.12, .17), (-.12, -.1)):
            for q in range(3): S.prism([(-.05, -.008), (.03, -.008), (.05, .0), (.03, .008), (-.05, .008)], -.04, -.034, GOLD) if False else S.box((.09, .006, .022), (u, -.04, v + .05 - q * .05), GOLD, bev=0, seg=1)
    with S.at(0, -.07, .52):   # crown
        S.prism([(-.2, 0), (.2, 0), (.24, .14), (.12, .08), (.06, .2), (0, .1), (-.06, .2), (-.12, .08), (-.24, .14)], -.02, .02, GOLD)
        S.box((.42, .045, .05), (0, -.01, .015), RED, bev=.01)
        for x in (-.24, -.06, .06, .24, 0): S.sph(.02, (x, -.02, .15 if abs(x) > .2 else (.21 if x else .11)), GOLD, seg=8)
    for sx in (-1, 1):       # rampant supporters: a lion left, a unicorn right, as plain stylised silhouettes
        m = GOLD if sx < 0 else WHT
        with S.at(sx * .62, -.04, -.05):
            S.prism([(x * sx, z) for x, z in [(-.1, -.45), (.05, -.45), (.08, -.2), (.16, .0), (.14, .2), (.2, .32), (.08, .42), (-.02, .38), (-.06, .2), (-.14, .02), (-.18, -.2)]][::(1 if sx > 0 else -1)], -.03, .03, m)
            S.sph(.1, (sx * .1, 0, .42), m, sc=(1.1, .6, .9), seg=12)
            if sx < 0:
                for q in range(6): a = q * pi / 5 - pi * .1; S.sph(.05, (sx * .1 + .1 * math.cos(a) * sx * -1, 0, .42 + .1 * math.sin(a)), mat('mane', '#c88a20', var=.1), sc=(1, .6, 1), seg=8)
                S.pipe([(sx * -.16, .0, -.2), (sx * -.28, 0, -.05), (sx * -.26, 0, .12)], .018, GOLD, seg=6, fil=.1)
            else:
                S.lathe([(.02, 0), (0, .16)], (sx * .14, 0, .5), GOLD, 8, rot=(0, -.6 * sx, 0))
                S.pipe([(sx * -.16, 0, -.15), (sx * -.3, 0, -.1), (sx * -.32, 0, .05)], .016, WHT, seg=6, fil=.1)
            S.pipe([(sx * .05, 0, .2), (sx * -.22, 0, .1)], .025, m, seg=6) if False else None
            S.pipe([(sx * .1, -.01, .18), (sx * -.2, -.01, .14)], .03, m, seg=8)         # forelegs on the shield
    with S.at(0, -.06, -.5):   # motto ribbon, no words
        S.grid(lambda u, v: ((u - .5) * 1.3, .03 * math.sin(u * pi * 3), (v - .5) * .1 + .06 * math.cos((u - .5) * pi * 1.6) - .06), 18, 2, WHT)
        for q in range(5): S.box((.12, .004, .012), (-.3 + q * .15, -.03, -.0), GOLD, bev=0, seg=1)
# canopy over the bench crest: dark oak hood with dentils
with S.at(0, D - .12, 2.6):
    S.box((4.2, .24, .16), (0, 0, 0), OAKX, bev=.02, seg=2); S.box((4.3, .3, .06), (0, -.03, .1), OAKD, bev=.015)
    for k in range(40): S.box((.05, .04, .05), (-2.05 + k * .105, -.13, -.06), OAKD, bev=.006, seg=1)
S.group('bench')
# clerk's desk below the bench, facing the court
with S.at(0, 3.25, 0):
    S.box((2.4, .55, .045), (0, 0, .76), OAK, bev=.012); S.box((2.36, .5, .012), (0, 0, .785), LEAG, bev=.004)
    with S.at(0, -.28, 0): panelrun(2.4, 0, .74, 1, .6, .04, OAKL, OAK, cap=False)
    for sx in (-1, 1): S.box((.06, .5, .74), (sx * 1.17, 0, .37), OAK, bev=.012)
S.group('props')
with S.at(.75, 3.2, .8):    # clerk's monitor turned to the clerk, keyboard, phone
    S.box((.2, .14, .012), (0, -.04, .006), BLACK, bev=.004); S.box((.04, .03, .25), (0, -.04, .13), BLACK, bev=.008)
    S.box((.5, .03, .3), (0, -.06, .38), BLACK, bev=.01, rot=(0, 0, 0)); S.box((.46, .005, .26), (0, -.04, .385), SCR, bev=0)
    for q in range(5): S.box((.3 - q * .03, .003, .012), (-.05, -.037, .47 - q * .035), SC1, bev=0, seg=1)
    S.box((.42, .14, .02), (0, .2, .01), BLACK, bev=.006)
papers(-.3, 3.25, .8, 4, .3); lever(-.85, 3.3, .8, 0, BINDS[4], True); lever(-.83, 3.31, .88, .15, BINDS[1], True); mic(.1, 3.15, .8, pi, .28)
S.box((.24, .18, .04), (-.6, 3.12, .82), BLACK, bev=.012) if False else None
# clerk's chair (behind the desk, facing the camera)
def cchair(x, y, rz, m=LEAG, back=.5, arms=False):
    """oak chair with leather seat and back; sitter faces local +y"""
    with S.at(x, y, 0, rz=rz):
        for sx in (-1, 1):
            for sy in (-1, 1): S.box((.045, .045, .44), (sx * .2, sy * .2, .22), OAKD, bev=.01)
        S.box((.48, .46, .07), (0, 0, .465), m, bev=.03, seg=3); S.box((.46, .44, .04), (0, 0, .42), OAKD, bev=.01)
        S.box((.46, .06, back), (0, -.22, .48 + back / 2), OAKD, bev=.02); S.box((.4, .05, back - .1), (0, -.19, .48 + back / 2), m, bev=.025, seg=3)
        for sx in (-1, 1): S.box((.045, .045, back + .05), (sx * .21, -.22, .45 + back / 2), OAKD, bev=.01)
        if arms:
            for sx in (-1, 1): S.box((.06, .44, .05), (sx * .24, -.0, .66), OAKD, bev=.015); S.box((.04, .04, .2), (sx * .24, .18, .56), OAKD, bev=.01)
S.group('bench')
cchair(.75, 3.62, pi, LEAG, .45, True); cchair(-.75, 3.62, pi, LEAG, .45, True)

# =============================================================== COUNSEL'S BENCHES
S.group('counsel')
def counsel_row(yd, ys, x0=-1.85, x1=1.85, lectern=None):
    L = x1 - x0; cx = (x0 + x1) / 2
    # desk: front panel toward the judge, sloped leather top, ledge
    S.box((L, .45, .05), (cx, yd, .99), OAK, bev=.015, seg=2, rot=(-.08, 0, 0)); S.box((L - .04, .4, .012), (cx, yd, 1.02), LEAG, bev=.004, rot=(-.08, 0, 0))
    S.box((L, .1, .04), (cx, yd + .27, 1.04), OAKD, bev=.012)
    with S.at(cx, yd + .25, 0, rz=pi): panelrun(L, 0, .97, 1, .62, .04, OAKL, OAK, cap=False)
    S.box((L, .4, .03), (cx, yd + .02, .58), OAKD, bev=.008)      # shelf under the desk
    for x in (x0 + .03, x1 - .03): S.box((.06, .5, .97), (x, yd + .02, .485), OAK, bev=.012)
    # bench seat behind, green leather, oak back
    S.box((L, .44, .06), (cx, ys, .44), LEAG, bev=.025, seg=3); S.box((L, .44, .04), (cx, ys, .395), OAKD, bev=.008)
    for k in range(int(L / .9) + 1): S.box((.06, .4, .38), (x0 + .05 + k * (L - .1) / int(L / .9), ys, .19), OAKD, bev=.01)
    S.box((L, .06, .5), (cx, ys - .25, .72), OAKD, bev=.015); S.box((L - .06, .04, .38), (cx, ys - .21, .7), LEAG, bev=.02, seg=3)
    S.box((L + .02, .1, .04), (cx, ys - .25, .98), OAKX, bev=.012)
S.box((7.0, .0, .0), (0, 0, 0), OAK) if False else None
counsel_row(2.65, 1.95); counsel_row(1.4, .75)
S.group('props')
with S.at(-.65, 2.62, 1.04, rx=-.08):    # lectern on the front desk
    S.box((.5, .36, .08), (0, 0, .06), OAKD, bev=.012, rot=(-.32, 0, 0)); S.box((.46, .3, .006), (0, -.01, .1), LEAG, bev=0, rot=(-.32, 0, 0)); S.box((.5, .03, .05), (0, -.18, .03), OAKX, bev=.008)
    papers(0, -.02, .1, 2, 0) if False else S.box((.21, .28, .004), (0, -.01, .105), PAPER, bev=0, rot=(-.32, 0, .04))
for x, n in ((-1.55, 3), (.3, 4), (1.4, 2)):           # lever-arch files, standing and stacked
    for q in range(n): lever(x + q * .085, 2.72, 1.04, J(.04))
for x in (-1.2, 1.0): lever(x, 2.64, 1.03, J(.3), None, True); lever(x + .01, 2.64, 1.11, J(.3), None, True)
for x in (-1.5, -.2, 1.2): lever(x, 1.47, 1.04, J(.3), None, True)
for x in (-.9, .6):
    for q in range(3): lever(x + q * .085, 1.49, 1.04, J(.04))
for x, y in ((-.1, 2.62), (.85, 2.6), (1.55, 1.35), (-1.0, 1.35)): papers(x, y, 1.035, 3, J(.3))
for x, y in ((-1.05, 2.55), (.85, 2.55), (-.2, 1.3), (1.2, 1.3)): mic(x, y + .12, 1.04, pi + J(.3), .3)
jug(1.6, 2.6, 1.04); jug(-1.55, 1.35, 1.04)
with S.at(.9, 1.95, .47):   # a wig tin and a red bag on the bench
    S.lathe([(0, 0), (.12, 0), (.13, .02), (.13, .16), (.12, .17), (0, .17)], (-.4, 0, 0), mat('tin', '#3a2a22', wear='#a08060', wearamt=.6, var=.1), 20, sc=(1.2, .9, 1))
    S.lathe([(0, 0), (.13, .02), (.135, .05), (0, .05)], (-.4, 0, .17), mat('tin', '#3a2a22'), 20, sc=(1.2, .9, 1)); S.box((.08, .004, .03), (-.4, -.11, .1), GOLD, bev=0)
    S.box((.34, .2, .2), (.2, 0, .1), LEAR, bev=.05, seg=3); S.pipe([(.1, 0, .2), (.2, 0, .28), (.3, 0, .2)], .01, LEAR, seg=6, fil=.08)
with S.at(-.95, 1.45, 1.04): S.box((.34, .24, .02), (0, 0, .01), STEEL, bev=.008); S.box((.34, .02, .22), (0, .12, .12), STEEL, bev=.008, rot=(-.25, 0, 0)); S.box((.3, .005, .18), (0, .107, .12), SCR, bev=0, rot=(-.25, 0, 0))

# =============================================================== WITNESS BOX (right of the bench)
S.group('boxes')
WXc, WYc = 2.38, 4.05
with S.at(WXc, WYc, 0):
    S.box((.8, .8, .45), (0, 0, .225), OAKD, bev=.01); S.box((.76, .76, .012), (0, 0, .456), LEAR, bev=.004)
    for k in range(3): S.box((.5, .22, .15 * (k + 1)), (-.05, -.5 - (2 - k) * .0 + .0 - k * 0, .075 * (k + 1)), OAKD, bev=.01) if False else None
    for k in range(3): S.box((.5, .24, .15 * (k + 1)), (.05, -.5 - (2 - k) * .2 + .0, .075 * (k + 1)), OAK, bev=.01)
    for side, (cx, cy, L, rz) in enumerate(((-.4, 0, .8, pi / 2), (0, .4, .8, pi), (.4, -.02, .76, -pi / 2))):
        with S.at(cx, cy, .45, rz=rz): panelrun(L, 0, 1.0, 2, .4, .04, OAKL, OAK, cap=False)
    S.box((.06, .3, 1.0), (-.13, -.38, .95), OAK, bev=.012); S.box((.34, .06, 1.0), (-.25, -.38, .95), OAK, bev=.012)
    for (cx, cy, sx, sy) in ((-.42, 0, .1, .9), (0, .42, .9, .1), (.42, 0, .1, .9)): S.box((sx, sy, .06), (cx, cy, 1.5), OAK, bev=.02, seg=2)
    S.box((.4, .1, .06), (-.22, -.42, 1.5), OAK, bev=.02, seg=2)
    for c in ((-.42, -.42), (-.42, .42), (.42, .42), (.42, -.42)): S.box((.1, .1, 1.18), (c[0], c[1], 1.0), OAKX, bev=.015); S.sph(.06, (c[0], c[1], 1.62), OAKX, seg=12)
    # book rest, microphone, water, the oath card
    with S.at(-.36, .1, 1.53, rz=pi / 2):
        S.box((.32, .2, .03), (0, 0, .02), OAKD, bev=.008, rot=(-.4, 0, 0)); S.box((.16, .22, .05), (-.06, -.01, .07), mat('book', '#3a1e5a', var=.06), bev=.01, rot=(-.4, 0, 0)); S.box((.14, .21, .01), (.1, 0, .05), PAPER, bev=.002, rot=(-.4, 0, 0))
    mic(-.36, -.2, 1.53, -pi / 2 + .5, .28); S.lathe([(0, 0), (.032, 0), (.036, .1), (0, .1)], (.36, .3, 1.53), GLASSW, 14)
S.group('boxes')
# =============================================================== JURY BOX (right side, two tiers)
JX0 = 2.25
S.box((HX - JX0 - .4, 2.45, .35), (3.12 + .05, 2.13, .175), OAKD, bev=.01)            # back tier
S.box((HX - JX0 - .4, 2.45, .012), (3.17, 2.13, .356), CARP, bev=0)
with S.at(JX0, 2.13, 0, rz=pi / 2): panelrun(2.5, 0, .98, 1, .5, .05, OAKL, OAK, cap=False)
S.box((.14, 2.54, .06), (JX0 - .02, 2.13, 1.0), OAK, bev=.02, seg=2)
for y in (.86, 3.4):
    with S.at(2.85, y, 0, rz=0 if y < 2 else pi): panelrun(1.2, 0, .98, 1, .4, .05, OAKL, OAK, cap=False)
    S.box((1.2, .14, .06), (2.85, y + (-.02 if y < 2 else .02), 1.0), OAK, bev=.02, seg=2)
with S.at(2.82, 2.13, .35, rz=pi / 2): panelrun(2.5, 0, .5, 1, .5, .04, OAKL, OAK, cap=False)    # riser between the rows
S.box((.1, 2.5, .04), (2.8, 2.13, .87), OAK, bev=.012)                                   # back-row ledge
JYS = (1.25, 1.6, 1.95, 2.3, 2.65, 3.0)
for y in JYS:
    cchair(2.6, y, pi / 2, LEAG, .42)                                                   # front row: face -x
    with S.at(0, 0, .35): cchair(3.12, y, pi / 2, LEAG, .42)
S.group('props')
for k, y in enumerate(JYS):    # jury notepads and pencils, a few bundles
    if k % 2: papers(2.32, y, 1.03, 2, pi / 2 + J(.3))
    S.cyl(.004, .14, (2.3, y + .1, 1.035), mat('pencil', '#f2c21e', var=.05), 'y', 6, rot=(pi / 2, 0, J(.6)))
for y in (1.5, 2.5): lever(2.32, y, 1.03, pi / 2 + J(.2), None, True)
jug(2.33, 2.05, 1.03)

# =============================================================== THE DOCK (left side, glass walled)
S.group('boxes')
DX0, DX1, DY0, DY1, DH = -3.4, -2.2, 1.2, 3.5, .3
S.box((DX1 - DX0, DY1 - DY0, DH), ((DX0 + DX1) / 2, (DY0 + DY1) / 2, DH / 2), OAKD, bev=.01); S.box((DX1 - DX0 - .04, DY1 - DY0 - .04, .012), ((DX0 + DX1) / 2, (DY0 + DY1) / 2, DH + .006), mat('carpd', '#4a5a6a', 'cloth', var=.1), bev=0)
with S.at(DX1, (DY0 + DY1) / 2, DH, rz=pi / 2): panelrun(DY1 - DY0, 0, 1.0, 1, .58, .06, OAKL, OAK, cap=True)
for y in (DY0, DY1):
    with S.at((DX0 + DX1) / 2, y, DH, rz=0 if y < 2 else pi): panelrun(DX1 - DX0, 0, 1.0, 1, .6, .06, OAKL, OAK, cap=True)
# glass frame above the panelling: brass-capped mullions, top rail; panes left open for the page
GZ0, GZ1 = DH + 1.0, 2.45
for k in range(5):
    y = DY0 + k * (DY1 - DY0) / 4; S.box((.06, .06, GZ1 - GZ0), (DX1, y, (GZ0 + GZ1) / 2), STEEL, bev=.01)
for x in (DX0 + .02, (DX0 + DX1) / 2):
    for y in (DY0, DY1): S.box((.06, .06, GZ1 - GZ0), (x, y, (GZ0 + GZ1) / 2), STEEL, bev=.01)
S.box((.07, DY1 - DY0 + .06, .07), (DX1, (DY0 + DY1) / 2, GZ1), BRASS, bev=.012)
for y in (DY0, DY1): S.box((DX1 - DX0, .07, .07), ((DX0 + DX1) / 2, y, GZ1), BRASS, bev=.012)
for k in range(4):     # thin pane edges (just the glass rims) so the panes read even without the page's glass
    y = DY0 + (k + .5) * (DY1 - DY0) / 4
    for z in (GZ0 + .03, GZ1 - .04): S.box((.02, (DY1 - DY0) / 4 - .07, .012), (DX1, y, z), GLASSW, bev=0, seg=1)
    for q in range(3): S.box((.012, .09, .012), (DX1, y - .1 + q * .1, GZ0 + .55), GLASSW, bev=0, seg=1)
S.box((.25, .5, .02), (DX1 + .1, 2.35, DH + 1.04), OAK, bev=.008) if False else None
# dock bench, officer's seat, the stair gate to the cells
S.box((.42, DY1 - DY0 - .2, .06), (-3.15, (DY0 + DY1) / 2, DH + .44), LEAG, bev=.025, seg=3); S.box((.4, DY1 - DY0 - .2, .4), (-3.15, (DY0 + DY1) / 2, DH + .2), OAKD, bev=.01)
S.box((.06, DY1 - DY0 - .2, .5), (-3.38, (DY0 + DY1) / 2, DH + .72), OAKD, bev=.015)
for k in range(9): S.box((.03, .03, .55), (-2.85, 3.0 + k * .055 - .2, DH + .27), STEEL, bev=.006) if False else None
S.box((.5, .5, .012), (-2.9, 3.2, DH + .007), BLACK, bev=0); [S.box((.5, .02, .015), (-2.9, 2.98 + q * .09, DH + .012), STEEL, bev=0, seg=1) for q in range(6)]
S.box((.07, .07, 1.0), (-2.62, 3.2, DH + .5), STEEL, bev=.01); S.box((.4, .04, .04), (-2.85, 2.97, DH + .95), STEEL, bev=.008)
with S.at(-2.2, 1.5, DH + 1.04): mic(0, 0, 0, pi / 2, .26)

# =============================================================== FRONT: public seating ends, clock, flags-free details
S.group('props')
with S.at(-HX + .02, 4.3, 2.75):   # wall clock over the dock end
    S.cyl(.2, .06, (0, 0, 0), OAKD, 'x', 30, bev=.015); S.cyl(.17, .006, (.032, 0, 0), WHT, 'x', 30, bev=0)
    for q in range(12): a = q * pi / 6; S.box((.004, .01, .03), (.036, .13 * math.cos(a), .13 * math.sin(a)), INK, bev=0, seg=1, rot=(a, 0, 0))
    S.box((.004, .014, .08), (.038, .03, .02), INK, bev=0, seg=1, rot=(-.9, 0, 0)); S.box((.004, .01, .12), (.039, -.01, .05), INK, bev=0, seg=1, rot=(.2, 0, 0))
with S.at(-HX + .02, 4.3, 1.7):     # screen for video evidence on the left wall
    S.box((.06, 1.0, .6), (0, 0, 0), BLACK, bev=.01); S.box((.006, .94, .54), (.032, 0, 0), SCR, bev=0)
    for q in range(4): S.box((.004, .5 - q * .08, .02), (.036, -.1, .15 - q * .07), SC1, bev=0, seg=1)
# lamps on the counsel's desks? no: brass reading lamps on the bench ends
for x in (-1.75, 1.75):
    with S.at(x, 4.25, TOP):
        S.cyl(.07, .02, (0, 0, .01), BRASS, seg=16); S.cyl(.01, .3, (0, 0, .16), BRASS, seg=8)
        S.lathe([(0, 0), (.13, 0), (.1, .1), (0, .1)], (0, -.02, .28), mat('lampg', '#2f7a4c', wear='#a0d8b0', wearamt=.4), 20, sc=(1, .7, 1))
        S.cyl(.09, .01, (0, -.02, .28), BULB, seg=16, bev=0)

S.group('metal')
for sx in (-1, 1):     # CCTV domes and speakers high in the back corners, a video-link screen on an arm for the jury
    with S.at(sx * (HX - .25), D - .25, H - .3):
        S.box((.16, .16, .04), (0, 0, .18), WHT, bev=.01); S.cyl(.012, .14, (0, 0, .1), WHT, seg=8); S.sph(.07, (0, 0, .0), BLACK, sc=(1, 1, .8), seg=14, half=False)
    with S.at(sx * (HX - .08), 2.6, H - .55, rz=sx * pi / 2):
        S.box((.32, .2, .48), (0, -.1, 0), BLACK, bev=.03, seg=3); S.cyl(.09, .01, (0, -.205, .06), mat('grill', '#45464e', 'cloth'), 'y', 20, bev=0); S.cyl(.05, .01, (0, -.205, -.14), mat('grill', '#45464e', 'cloth'), 'y', 16, bev=0)
with S.at(1.6, 4.62, 2.38, rz=.6):
    S.box((.1, .1, .16), (0, .3, 0), BLACK, bev=.01); S.pipe([(0, .3, 0), (0, .05, 0)], .02, BLACK, seg=8)
    S.box((.8, .05, .48), (0, 0, 0), BLACK, bev=.012); S.box((.75, .006, .43), (0, -.027, 0), SCR, bev=0)
    for q in range(3): S.box((.4 - q * .08, .004, .025), (-.1, -.031, .12 - q * .07), SC1, bev=0, seg=1)
# =============================================================== LIGHT
world('#d8e0f0', .45)
area((-1.4, -5.5, 5.4), (0, 2.4, 1.4), 2.6, 520, '#fff0d8'); area((4.6, -3.6, 3.0), (0, 2.6, 1.4), 2.6, 170, '#dde8ff'); area((-4.6, -3.2, 2.6), (0, 2.6, 1.4), 2.2, 110, '#ffe8d0')
for x in (-2.0, 0, 2.0):
    for y in (1.9, 3.6): area((x, y, H - .7), (x, y, 0), .5, 60, '#fff0d0')
for k in range(3): area((-HX - .8, 1.3 + k * 1.3, 3.0), (0, 1.3 + k * 1.3, 1.0), .8, 110, '#eaf4ff')
area((0, 3.0, 2.9), (0, 4.4, 1.4), 1.5, 60, '#fff4e0')        # on the judge
VIEWS = {'wide': ((0, -10.4, 2.6), (0, 2.5, 1.7), 7.4), 'high': ((0, -9.0, 6.4), (0, 2.6, 1.1), 7.6), 'judge': ((-.25, 2.75, 1.95), (0, 4.6, 1.9), 1.7),
         'dock': ((.2, .2, 1.7), (-2.75, 2.35, 1.4), 2.3), 'bar': ((-1.4, .4, 1.75), (-.5, 2.9, 1.25), 2.0), 'jury': ((-.4, -.3, 1.6), (2.8, 2.2, 1.0), 2.6), 'witness': ((.9, 2.0, 1.9), (2.4, 4.0, 1.5), 1.8)}
ATLAS = {'a': ['shell', 'metal'], 'b': ['wall', 'crest'], 'c': ['bench', 'counsel'], 'd': ['boxes', 'props']}
EYES = [(x, y, z) for x in (-3.4, -1.7, 0, 1.7, 3.4) for y in (-6.5, -2.8) for z in (.6, 1.7, 2.9, 6.0)] + [(x, y, z) for x in (-2.0, -.8, .4, 1.6) for y in (.3, 1.3, 2.4, 3.4) for z in (1.0, 1.9)] + [(-1, -1, 7), (1, -1, 7), (0, 4.4, 2.1), (2.3, 4.0, 1.9), (-2.7, 2.3, 1.9)]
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
import bset; bset.main(S, VIEWS, 'crowncourt', ATLAS, EYES)
