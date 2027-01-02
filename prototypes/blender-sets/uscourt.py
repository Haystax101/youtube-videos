"""A US federal courtroom, cut open at the front like a doll's house: the judge's raised mahogany bench in front of a marble wall with a
large round generic eagle seal (no text), a US-style flag on a pole beside the bench, the witness stand, the clerk's desk and a court
reporter below the bench, two counsel tables facing the bench with a lectern between them, the wooden bar rail with a swing gate, two
short gallery pews at the front edge, mahogany panelling, tall windows with blinds onto a sunny Washington-style street of stone
buildings and trees. Reusable for any American trial or sentencing (seal invented; no real text anywhere).

  /tmp/bpyv/bin/python uscourt.py -- preview /tmp/u.png wide,bench,def,witness 45 12
  /tmp/bpyv/bin/python uscourt.py -- bake /tmp/bk_usc 2048 1024 20 ; python3 pack.py /tmp/bk_usc sets/uscourt   (15 min on the shared 4 cores)

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; room x -3.5..3.5, floor y 0, back wall face z -5):
  floor y 0; ceiling underside y 4.0 (from z -1.0 back; open in front of that)
  judge            seat (0, 1.22, -4.55): seat top height 1.22 (dais floor y 0.7), faces +z; bench desk top y 1.68 (x -1.75..1.75), bench front face z -3.77;
                   seal centre (0, 3.05, -4.93), radius 0.62, faces +z; flag pole on the floor at (-2.25, 0, -4.5), top y 3.36 + finial; the cloth hangs toward -x
  clerk            chair (0.95, 0, -3.42), seat top y 0.52, faces +z; clerk desk top centre (0.95, 0.78, -3.1) (its two monitors face the clerk)
  court reporter   chair (-0.95, 0, -3.3), seat top y 0.5, faces +z (steno machine in front of it at (-0.95, 0.69, -2.93))
  witness stand    chair (2.45, 0.3, -4.25) on a platform y 0.3, seat top y 0.82, faces -x/+z (rotate ~-35 deg from +z toward the lectern);
                   standing spot (2.45, 0.3, -4.0); rail y 1.35; box x 1.95..2.95, z -3.55..-4.6, steps at its front-left corner
  lectern          (0, 0, -2.25): speaker stands at (0, 0, -1.85) facing -z (toward the bench); lectern top y 1.1
  prosecution      table x -2.55..-0.75, z -1.8..-2.6, top y 0.76; chairs (-2.2, 0, -1.35) and (-1.1, 0, -1.35), seat top y 0.52, face -z
  defence          table x 0.75..2.55, z -1.8..-2.6, top y 0.76; DEFENDANT chair (1.3, 0, -1.35) (navy, seat top y 0.52, faces -z);
                   second chair (2.25, 0, -1.35) for the co-defendant or lawyer; a third person can stand at (0.85, 0, -1.3); turn chairs +z to show faces
  evidence screen  centre (2.94, 1.55, -1.52), 1.0 w x 0.58 h, on a wheeled stand by the right wall, faces +z turned ~26 deg toward -x (normal (-0.43, 0, 0.9))
  bar rail         z -0.92, rail top y 0.95, x -3.5..3.5; swing gate x -0.45..0.45 (open walking line x 0, z 0 .. -1.4 to the lectern)
  gallery pews     seat top y 0.46, z -0.38 (sitters face -z, backs to camera), x -3.2..-0.75 and 0.75..3.2; pew backs y 0.92
  open floor       well floor between bar and chairs z -0.95..-1.1 is tight (chair backs at z -1.1); clear standing room z -2.55..-3.6 in front of the bench at x -0.5..0.2 (between reporter and clerk); aisle x -0.6..0.6 from the front to the lectern
  windows          left wall x -3.5, z -1.1..-1.9, -2.3..-3.1, -3.5..-4.3, y 1.0..3.4 (blinds part closed; sunny street outside)
  door             right wall door to chambers centre (3.5, 0, -2.1), 1.0 w x 2.3 h (closed)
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
# ---- palette: rich mahogany, royal blue carpet, cream marble, gold, navy leather, flag red/white/blue
MAH = mat('mah', '#a0522d', 'wood', wear='#e09a68', wearamt=.45, col2='#6e3018'); MAHL = mat('mahl', '#b8683a', 'wood', wear='#f0b080', wearamt=.4, col2='#80401e')
MAHD = mat('mahd', '#783818', 'wood', wear='#b8704a', wearamt=.45, col2='#4e200c'); MAHX = mat('mahx', '#5e2a12', 'wood', wear='#9a5a38', wearamt=.4, col2='#3a1806')
CARP = mat('carp', '#2a4aa8', 'cloth', var=.1, grime=.3); CARP2 = mat('carp2', '#e0b040', 'cloth', var=.08, grime=.3); CARPR = mat('carpr', '#a8262e', 'cloth', var=.1, grime=.3)
MARB = mat('marb', '#efe6d4', 'concrete', var=.07, grime=.25); MARB2 = mat('marb2', '#d8c8a8', 'concrete', var=.08, grime=.3); PLAST = mat('plast', '#f3ead6', wear='#d4c6a8', wearamt=.25, var=.05, grime=.3)
CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25); CONC = mat('conc', '#b9b2a6', 'concrete', var=.12); STONE = mat('stone', '#e8dfca', 'concrete', var=.08, grime=.3)
LEAN = mat('lean', '#24366e', 'leather', wear='#7a90d0', wearamt=.5, var=.14); LEAB = mat('leab', '#2a2a32', 'leather', wear='#7a7a84', wearamt=.4, var=.12); LEAR = mat('lear', '#a8262e', 'leather', wear='#e07070', wearamt=.5, var=.14)
GOLD = mat('gold', '#e8b63a', wear='#fff0b0', wearamt=.5, var=.1); BRASS = mat('brass', '#d9a63c', wear='#f6dc92', var=.12); STEEL = mat('steel', '#b4bcc4', wear='#eef2f6', var=.1); BLACK = mat('black', '#25262c', wear='#6a6c74', wearamt=.4, var=.08)
SEALB = mat('sealb', '#1f3f9a', var=.06, grime=.15); SEALB2 = mat('sealb2', '#2f5ac0', var=.06, grime=.1); EAGLE = mat('eagle', '#8a5a2a', wear='#d8a060', wearamt=.4, var=.08); EAGW = mat('eagw', '#f4f0e4', var=.04, grime=.1)
REDF = mat('clredf', '#c8282e', 'cloth', var=.06, grime=.15); WHF = mat('clwhf', '#f4f2ec', 'cloth', var=.04, grime=.15); BLUF = mat('clbluf', '#1f3478', 'cloth', var=.06, grime=.15)
RED = mat('red', '#c8302c', wear='#f09080', wearamt=.3); WHT = mat('wht', '#f4f1e8', wear='#c0b8a8', wearamt=.3); FRINGE = mat('clfringe', '#e8b63a', 'cloth', var=.1, grime=.1)
PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15); YPAD = mat('ypad', '#f4e070', var=.04, grime=.1); INK = mat('ink', '#1f2030', 'flat', grime=0); SCR = mat('scr', '#1c3f80', 'flat', grime=0); SC1 = mat('sc1', '#4fc3ff', 'flat', grime=0); GRNL = mat('grnl', '#3cff7a', 'flat', grime=0)
GLASSW = mat('glassw', '#bfe0ee', var=.04, grime=.05); WATER = mat('water', '#8cc8e8', var=.04, grime=0); BLIND = mat('blind', '#f2ead8', var=.04, grime=.2)
BINDS = [mat('bind%d' % i, c, var=.06) for i, c in enumerate(('#c8302a', '#2a58b8', '#25262c', '#2f8a4e', '#e0a020', '#7a2a8a'))]
FOLD = [mat('fold%d' % i, c, var=.05) for i, c in enumerate(('#e8c070', '#d84a3a', '#4a8ad8', '#f0e0b0'))]
LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); LEAF2 = mat('leaf2', '#2d7a3c', var=.16, grime=.2); LEAF3 = mat('leaf3', '#6fbe4a', var=.16, grime=.2)
SKY = mat('sky', '#9fd0fa', 'flat', grime=0); SKY2 = mat('sky2', '#c8e6ff', 'flat', grime=0); BLDG = mat('bldg', '#ecdcbc', 'concrete', var=.1, grime=.3); BLDG2 = mat('bldg2', '#d8c49c', 'concrete', var=.1, grime=.3)
ROOFG = mat('roofg', '#5a8a7a', var=.1, grime=.3); WINB = mat('winb', '#3a5a8a', 'flat', grime=0); TRUNK = mat('trunk', '#6a4a30', 'wood', col2='#4a301c'); ROAD = mat('road', '#6a6a72', 'concrete', var=.1)
BULB = mat('bulb', '#fff0c4', glow=5); BULBC = mat('bulbc', '#eaf4ff', glow=5); REDL = mat('redl', '#ff3a2a', glow=3)

HX, D, H = 3.5, 5.0, 4.0
CY0 = 1.0
DZ = .7               # dais floor
# =============================================================== SHELL
S.group('shell')
S.box((2 * HX + .5, D + .4, .2), (0, D / 2 + .1, -.1), CONC, bev=0)
S.box((2 * HX, D, .012), (0, D / 2, .006), CARP, bev=0)
for i in range(14):        # gold star-and-diamond pattern woven in the carpet
    for j in range(9):
        if (i + j) % 2: continue
        S.box((.08, .08, .004), (-HX + .25 + i * .5, .3 + j * .52, .013), CARP2, bev=0, seg=1, rot=(0, 0, pi / 4))
S.box((2 * HX, .3, .005), (0, D - .3, .014), CARPR, bev=0) if False else None
S.box((2 * HX + .3, .035, .03), (0, .0, .0), BRASS, bev=.006); S.box((2 * HX + .5, .05, .2), (0, .02, -.1), CUT, bev=.006)
S.box((2 * HX + .5, .25, H + .7), (0, D + .125, (H + .7) / 2 - .1), PLAST, bev=0)
for sx in (-1, 1):
    S.box((.25, D + .25, H + .7), (sx * (HX + .125), D / 2, (H + .7) / 2 - .1), PLAST, bev=0)
    S.box((.26, .03, H + .7), (sx * (HX + .125), -.015, (H + .7) / 2 - .1), CUT, bev=.004); S.box((.05, .035, H + .7), (sx * (HX + .02), -.02, (H + .7) / 2 - .1), MAHD, bev=.004)
    for z in (.5, 1.5, 2.5, 3.5): S.box((.16, .036, .05), (sx * (HX + .13), -.022, z), STONE, bev=.006)
S.box((2 * HX + .5, D - CY0 + .1, .14), (0, (D + CY0) / 2 + .05, H + .07), CONC, bev=0); S.box((2 * HX + .5, .03, .14), (0, CY0 - .015, H + .07), CUT, bev=.004)

def panelrun(L, z0, z1, rows=2, pw=.6, deep=.05, m=MAH, frame=MAHD, cap=True, skip=None):
    """mahogany panelling in local coords: wall face y = 0, panels stand out toward -y, x from -L/2 to L/2"""
    h = z1 - z0; S.box((L, deep, h), (0, -deep / 2, z0 + h / 2), frame, bev=.006)
    n = max(1, round(L / pw)); w = L / n; rh = (h - .1) / rows
    for i in range(n):
        x = -L / 2 + (i + .5) * w
        if skip and skip(x): continue
        for j in range(rows):
            z = z0 + .06 + (j + .5) * rh; S.box((w - .1, .03, rh - .1), (x, -deep - .01, z), m, bev=.025, seg=2); S.box((w - .2, .012, rh - .2), (x, -deep - .03, z), MAHL, bev=.012, seg=1)
    if cap: S.box((L + .02, deep + .05, .07), (0, -deep / 2 - .02, z1 + .02), MAHD, bev=.015, seg=2); S.box((L + .02, deep + .07, .03), (0, -deep / 2 - .03, z1 + .07), MAHX, bev=.01)
    S.box((L, deep + .02, .12), (0, -deep / 2 - .01, z0 + .06), MAHX, bev=.008)
S.group('wall')
# back wall: mahogany wainscot full width, tall marble field behind the bench, pilasters and cornice
with S.at(0, D, 0): panelrun(2 * HX, 0, 2.2, 2, .7)
with S.at(-HX, D / 2, 0, rz=pi / 2): panelrun(D, 0, 1.0, 1, .62)
with S.at(HX, D / 2, 0, rz=-pi / 2): panelrun(D, 0, 2.2, 2, .62, skip=lambda x: abs(x - (D / 2 - 2.1)) < .6)
S.box((3.2, .06, H - 2.3), (0, D - .03, 2.3 + (H - 2.3) / 2), MARB, bev=0)
for k in range(5): S.box((3.2, .065, .012), (0, D - .035, 2.55 + k * .3), MARB2, bev=0)
for x in (-1.75, 1.75, -3.2, 3.2):
    S.box((.3, .14, H - 2.3), (x, D - .07, 2.3 + (H - 2.3) / 2), MAHD, bev=.02)
    for k in range(5): S.box((.04, .02, H - 2.6), (x - .1 + k * .05, D - .15, 2.3 + (H - 2.3) / 2), MAH, bev=.008)
    S.box((.38, .2, .12), (x, D - .1, 2.36), MAHX, bev=.02); S.box((.38, .2, .14), (x, D - .1, H - .3), MAHX, bev=.02)
for sx in (-1, 1): S.box((1.2, .06, H - 2.3), (sx * 2.47, D - .03, 2.3 + (H - 2.3) / 2), PLAST, bev=0)
S.box((2 * HX, .2, .16), (0, D - .1, H - .1), MAHD, bev=.02); S.box((2 * HX, .26, .05), (0, D - .13, H - .2), MAHX, bev=.012); S.box((2 * HX, .14, .05), (0, D - .07, 2.27), MAHX, bev=.012)
for sx in (-1, 1): S.box((.2, D, .16), (sx * (HX - .1), D / 2, H - .1), MAHD, bev=.02)
# the seal: gold rope ring, blue field, ring of stars, spread eagle with a striped shield, laurel branches (no text)
S.group('seal')
SX, SZ, SR = 0, 3.05, .62
with S.at(SX, D - .07, SZ):
    S.cyl(SR + .06, .05, (0, -.025, 0), MAHX, 'y', 48, bev=.012)
    S.lathe([(SR - .02, -.03), (SR + .03, -.03), (SR + .04, 0), (SR + .03, .03), (SR - .02, .03)], (0, -.06, 0), GOLD, 48, rot=(pi / 2, 0, 0))
    for k in range(60): a = k * math.tau / 60; S.box((.035, .03, .012), ((SR + .01) * math.cos(a), -.095, (SR + .01) * math.sin(a)), GOLD, bev=.004, seg=1, rot=(0, -a + .6, 0))   # rope twist
    S.cyl(SR - .02, .02, (0, -.07, 0), SEALB, 'y', 48, bev=.004); S.cyl(SR - .14, .01, (0, -.083, 0), SEALB2, 'y', 48, bev=.002)
    def star(cx, cz, rr, m, dy):
        P = [(cx + (rr if k % 2 == 0 else rr * .42) * math.sin(k * pi / 5), cz + (rr if k % 2 == 0 else rr * .42) * math.cos(k * pi / 5)) for k in range(10)]
        S.prism(P[::-1], dy - .008, dy, m)
    for k in range(13): a = pi / 2 + (k - 6) * .3; star((SR - .1) * math.cos(a), (SR - .1) * math.sin(a), .03, EAGW, -.085)
    for k in range(13): a = -pi / 2 + (k - 6) * .26; star((SR - .09) * math.cos(a), (SR - .09) * math.sin(a), .022, GOLD, -.085) if abs(k - 6) > 3 else None
    # wings
    for sx in (-1, 1):
        W = [(0, .02), (.08, .1), (.2, .2), (.32, .32), (.4, .38), (.42, .3), (.38, .18), (.34, .1), (.3, -.02), (.22, -.06), (.1, -.08), (0, -.1)]
        S.prism([(sx * u, v) for u, v in (W if sx < 0 else W[::-1])], -.11, -.09, EAGLE)
        for q in range(5): S.prism([(sx * (.12 + q * .055), .12 + q * .05), (sx * (.16 + q * .055), .2 + q * .05), (sx * (.18 + q * .055), .06 + q * .05), (sx * (.14 + q * .055), -.02 + q * .04)][::(-1 if sx > 0 else 1)], -.12, -.11, mat('eagd', '#6a3e1a', wear='#a8703a', var=.08))
    S.prism([(-.06, .12), (.06, .12), (.07, -.02), (.03, -.2), (-.03, -.2), (-.07, -.02)][::-1], -.115, -.09, EAGLE)   # body
    S.prism([(-.045, .12), (.045, .12), (.05, .22), (.0, .26), (-.05, .22)][::-1], -.12, -.095, EAGW)   # white head
    S.prism([(.03, .22), (.1, .2), (.05, .18)][::-1], -.12, -.1, GOLD)            # beak
    with S.at(0, -.125, -.03):          # shield: blue chief, red and white pales
        S.prism([(-.09, .07), (.09, .07), (.09, -.05), (0, -.15), (-.09, -.05)][::-1], -.01, 0, WHT)
        S.prism([(-.09, .07), (.09, .07), (.09, .02), (-.09, .02)][::-1], -.016, -.01, SEALB2)
        for k in range(4): x0 = -.075 + k * .045; S.prism([(x0, .02), (x0 + .02, .02), (x0 + .02, -.1 + .03 * abs(k - 1.5)), (x0, -.1 + .03 * abs(k - 1.5))][::-1], -.016, -.01, RED)
    for sx in (-1, 1):   # talons: laurel branch and arrows
        S.pipe([(sx * .03, -.13, -.2), (sx * .14, -.13, -.3), (sx * .26, -.13, -.33)], .008, GOLD if sx > 0 else LEAF2, seg=5, fil=.05)
        for q in range(5): S.sph(.022, (sx * (.07 + q * .045), -.135, -.26 - q * .015 + (q % 2) * .03), LEAF if sx < 0 else GOLD, sc=(1.4, .5, .7), seg=8)
# right wall: door to chambers and a clock (no numbers)
S.group('wall')
with S.at(HX - .05, 2.1, 0, rz=pi / 2):
    S.box((1.0, .08, 2.3), (0, 0, 1.15), MAHD, bev=.015)
    for sx in (-1, 1): S.box((.08, .12, 2.42), (sx * .5, -.02, 1.21), MAHX, bev=.015)
    S.box((1.12, .14, .14), (0, -.02, 2.42), MAHX, bev=.015)
    for k in range(2):
        for j in range(3): S.box((.32, .03, .58), (-.2 + k * .4, -.05, .45 + j * .66), MAH, bev=.02)
    S.cyl(.03, .05, (.38, -.08, 1.05), BRASS, 'y', 12); S.box((.025, .03, .16), (.38, -.06, 1.05), BRASS, bev=.006)
with S.at(HX - .03, 3.6, 2.95):
    S.cyl(.24, .06, (0, 0, 0), MAHD, 'x', 32, bev=.015); S.cyl(.2, .01, (-.035, 0, 0), WHT, 'x', 32, bev=0)
    for k in range(12): a = k * pi / 6; S.box((.006, .012 if k % 3 else .02, .03), (-.042, .16 * math.cos(a), .16 * math.sin(a)), INK, bev=0, seg=1, rot=(a, 0, 0))
    S.box((.006, .012, .1), (-.045, .02, .04), INK, bev=0, rot=(-.5, 0, 0)); S.box((.006, .008, .15), (-.046, -.04, .05), INK, bev=0, rot=(.7, 0, 0))
# left wall: three tall windows with blinds part-way down, deep reveals
for k in range(3):
    yc = 1.5 + k * 1.2
    S.group('shell'); S.box((.27, .8, 2.4), (-HX - .12, yc, 2.2), SKY, bev=0)
    S.group('wall')
    with S.at(-HX + .02, yc, 2.2):
        for q in (-1, 1): S.box((.12, .08, 2.5), (0, q * .44, 0), MAHD, bev=.015); S.box((.14, .96, .09), (0, 0, q * 1.24), MAHD, bev=.015)
        S.box((.05, .04, 2.4), (-.02, 0, 0), WHT, bev=.006); [S.box((.05, .8, .035), (-.02, 0, z), WHT, bev=.006) for z in (-.4, .4)]
        S.box((.22, 1.0, .06), (.07, 0, -1.25), MAHX, bev=.015)
        S.box((.1, .86, .08), (.08, 0, 1.17), BLIND, bev=.01)
        for q in range(int(1.0 / .06)):     # slats over the top half, tilted half open
            S.box((.055, .8, .006), (.07, 0, 1.1 - q * .06), BLIND, bev=.002, seg=1, rot=(0, .7, 0))
        S.box((.06, .8, .025), (.07, 0, 1.1 - int(1.0 / .06) * .06), BLIND, bev=.006)
        S.pipe([(.09, .34, 1.15), (.09, .34, .3)], .003, WHT, seg=4); S.cyl(.01, .05, (.09, .34, .27), WHT, seg=8)
# ceiling: coffers, recessed square lights
S.group('metal')
for i in range(8): S.box((.1, D - CY0, .16), (-HX + i * 1.0, (D + CY0) / 2, H - .08), PLAST, bev=.02)
for j in range(5): S.box((2 * HX, .1, .16), (0, CY0 + .05 + j * 1.0, H - .08), PLAST, bev=.02)
S.box((2 * HX, .12, .2), (0, CY0, H - .1), MAHD, bev=.02)
for i in range(7):
    for j in range(4):
        x, y = -HX + .5 + i * 1.0, CY0 + .55 + j * 1.0
        S.box((.8, .8, .04), (x, y, H - .02), mat('coffer', '#f0e4c8', grime=.3, var=.04), bev=.012)
        if (i + j) % 2 == 0: S.box((.36, .36, .01), (x, y, H - .045), BULBC, bev=.002, seg=1)
# =============================================================== JUDGE'S BENCH, CLERK, REPORTER
S.group('bench')
S.box((3.6, D - 3.85, DZ), (0, (D + 3.85) / 2, DZ / 2), MAHD, bev=.01)
S.box((3.6, D - 3.85, .015), (0, (D + 3.85) / 2, DZ + .008), CARPR, bev=0)
with S.at(0, 3.85, 0): panelrun(3.3, 0, 1.6, 2, .52, .06, MAH, MAHD, cap=False)
S.box((3.5, .6, .07), (0, 4.1, 1.645), MAH, bev=.02, seg=2); S.box((3.52, .62, .03), (0, 4.1, 1.6), MAHX, bev=.008)
S.box((3.3, .42, .012), (0, 4.16, 1.686), LEAN, bev=.004)
for sx in (-1, 1): S.box((.22, .22, 1.75), (sx * 1.75, 3.9, .875), MAHX, bev=.02); S.sph(.1, (sx * 1.75, 3.9, 1.82), MAHX, seg=12); S.box((.08, 1.1, 1.0), (sx * 1.78, 4.45, DZ + .5), MAHD, bev=.012)
S.box((1.2, .03, .2), (0, 3.78, 1.42), MAHX, bev=.008); S.box((1.0, .02, .12), (0, 3.765, 1.42), BRASS, bev=.006)   # blank brass plate
with S.at(0, 3.78, .85): S.cyl(.22, .03, (0, -.02, 0), GOLD, 'y', 32, bev=.008); S.cyl(.18, .02, (0, -.04, 0), SEALB, 'y', 32, bev=.004); star_ = None
for k in range(5): a = pi / 2 + (k - 2) * .45; P = [(.12 * math.cos(a) + (.03 if q % 2 == 0 else .013) * math.sin(q * pi / 5), .85 + .12 * math.sin(a) + (.03 if q % 2 == 0 else .013) * math.cos(q * pi / 5)) for q in range(10)]; S.prism(P[::-1], 3.72, 3.728, GOLD)
# judge's chair: tall navy leather, brass studs
def hichair(x, y, z, rz=0, col=LEAN, back=1.05):
    with S.at(x, y, z, rz=rz):
        for k in range(5):
            a = k * math.tau / 5 + .3; S.pipe([(0, 0, .1), (.3 * math.cos(a), .3 * math.sin(a), .06)], .02, BLACK, seg=8, fil=0); S.sph(.03, (.32 * math.cos(a), .32 * math.sin(a), .03), BLACK, seg=8)
        S.cyl(.03, .32, (0, 0, .28), STEEL, seg=10); S.box((.5, .5, .1), (0, .02, .47), col, bev=.04, seg=3)
        with S.at(0, -.24, .5 + back / 2, rx=-.1):
            S.box((.54, .12, back), (0, 0, 0), col, bev=.05, seg=3)
            for q in range(4): S.box((.4, .125, .015), (0, -.003, -back / 2 + .15 + q * back * .24), mat('leand', '#1a2858', 'leather', var=.1), bev=.005)
            S.dots([(sx * .26, -.062, -back / 2 + .1 + q * .1) for sx in (-1, 1) for q in range(int(back / .1) - 1)], .008, BRASS)
        for sx in (-1, 1): S.box((.08, .44, .1), (sx * .29, 0, .66), col, bev=.04, seg=3); S.box((.05, .05, .2), (sx * .29, .1, .54), STEEL, bev=.01)
hichair(0, 4.55, DZ, pi)
# bench props: gavel and block, monitor, microphone, files, water carafe, glasses case
S.group('props')
with S.at(0, 4.1, 1.69):
    S.cyl(.07, .025, (.3, -.1, .012), MAHX, seg=20, bev=.006)
    with S.at(.38, -.1, .035, rz=.5): S.cyl(.035, .12, (0, 0, .04), MAHD, 'y', 16, bev=.012); S.cyl(.012, .25, (0, -.0, .04), MAHD, 'x', 10, rot=(0, pi / 2, 0)); S.cyl(.014, .25, (.14, 0, .04), MAHD, 'x', 10)
    S.box((.42, .02, .28), (-.55, .12, .2), BLACK, bev=.01, rot=(-.2, 0, .25)); S.box((.38, .004, .24), (-.55 + .003, .108, .2), SCR, bev=0, rot=(-.2, 0, .25)); S.box((.1, .1, .05), (-.55, .2, .02), BLACK, bev=.01)
    S.pipe([(-.1, -.05, 0), (-.1, -.05, .05), (-.1, -.12, .3), (-.1, -.2, .34)], .006, BLACK, seg=6, fil=.06); S.box((.12, .08, .03), (-.1, -.05, .015), BLACK, bev=.01); S.cyl(.016, .05, (-.1, -.21, .34), BLACK, 'y', 10)
    for q in range(3): S.box((.22, .3, .012), (.0 + J(.03), .05 + J(.02), .007 + q * .013), FOLD[q], bev=.003, rot=(0, 0, J(.2)))
    S.box((.21, .29, .004), (.0, .05, .05), PAPER, bev=0, rot=(0, 0, .1))
    S.lathe([(0, 0), (.06, 0), (.07, .08), (.04, .2), (.035, .24), (0, .24)], (.75, .1, 0), WATER, 18); S.lathe([(0, 0), (.035, 0), (.04, .1), (0, .1)], (.85, -.02, 0), GLASSW, 14)
    binders_ = [S.box((.06, .28, .32), (-1.2 + q * .065, .15, .16), BINDS[q % 6], bev=.008) for q in range(6)]
# clerk's desk: L-shaped, two monitors, phone, in-trays
S.group('bench')
with S.at(.95, 3.1, 0):
    S.box((1.4, .7, .05), (0, 0, .755), MAH, bev=.012); S.box((1.4, .05, .73), (0, -.33, .37), MAHD, bev=.008)
    for sx in (-1, 1): S.box((.05, .66, .73), (sx * .68, 0, .37), MAHD, bev=.008)
    with S.at(0, -.36, .37): panelrun(1.3, -.3, .3, 1, .45, .02, MAH, MAHD, cap=False) if False else None
    for q in range(3): S.box((.38, .02, .5), (-.45 + q * .45, -.36, .4), MAH, bev=.02)
S.group('props')
with S.at(.95, 3.1, .78):
    for sx in (-1, 1):
        with S.at(sx * .3, .1, 0, rz=pi + sx * -.2): S.box((.2, .14, .012), (0, 0, .006), BLACK, bev=.004); S.box((.04, .03, .25), (0, -.04, .13), BLACK, bev=.006); S.box((.5, .025, .3), (0, -.04, .38), BLACK, bev=.008); S.box((.47, .004, .27), (0, -.054, .38), SCR, bev=0)
    S.box((.2, .16, .06), (-.55, -.15, .03), BLACK, bev=.015); S.box((.06, .18, .04), (-.6, -.15, .08), BLACK, bev=.015)
    for q in range(3): S.box((.3, .22, .012), (.5, -.15, .006 + q * .04), FOLD[(q + 1) % 4], bev=.003); S.box((.32, .24, .004), (.5, -.15, .03 + q * .04), STEEL, bev=0) if q < 2 else None
    S.box((.42, .14, .018), (0, -.2, .009), BLACK, bev=.006); S.lathe([(.035, 0), (.04, .1), (.036, .1), (.031, .01)], (-.35, -.22, 0), mat('mug', '#c8302c', wear='#ffffff'), 14)
S.group('counsel')
hichair(.95, 3.42, 0, pi, LEAB, .7)
# court reporter: small table with a steno machine on a tripod
with S.at(-.95, 2.95, 0):
    S.box((.7, .5, .04), (0, .12, .72), MAH, bev=.01); [S.box((.04, .04, .7), (sx * .32, .12 + sy * .2, .35), MAHD, bev=.008) for sx in (-1, 1) for sy in (-1, 1)]
    S.cyl(.012, .6, (0, -.02, .33), BLACK, seg=8); [S.pipe([(0, -.02, .1), (.18 * math.cos(a), -.02 + .18 * math.sin(a), .0)], .008, BLACK, seg=5) for a in (0, 2.1, 4.2)]
    S.box((.22, .2, .06), (0, -.02, .66), BLACK, bev=.015); [S.box((.025, .025, .01), (-.075 + i * .03, -.08 + j * .03, .695), WHT, bev=.003, seg=1) for i in range(6) for j in range(4)]
    S.box((.16, .02, .12), (0, .1, .72), BLACK, bev=.006, rot=(-.4, 0, 0)); S.box((.14, .004, .1), (0, .09, .72), SCR, bev=0, rot=(-.4, 0, 0))
hichair(-.95, 3.3, 0, pi, LEAB, .6)
# =============================================================== WITNESS STAND (right of the bench)
S.group('boxes')
WX0, WX1, WY0, WY1, WP = 1.95, 2.95, 3.55, 4.6, .3
S.box((WX1 - WX0, WY1 - WY0, WP), ((WX0 + WX1) / 2, (WY0 + WY1) / 2, WP / 2), MAHD, bev=.01)
S.box((WX1 - WX0 - .02, WY1 - WY0 - .02, .012), ((WX0 + WX1) / 2, (WY0 + WY1) / 2, WP + .006), CARPR, bev=0)
with S.at((WX0 + WX1) / 2 + .15, WY0, 0): panelrun(WX1 - WX0 - .3, 0, 1.3, 2, .35, .05, MAH, MAHD)
with S.at(WX0, (WY0 + WY1) / 2 + .1, 0, rz=-pi / 2): panelrun(WY1 - WY0 - .2, 0, 1.3, 2, .4, .05, MAH, MAHD)
for x, y in ((WX0, WY0), (WX1, WY0), (WX0, WY1)): S.box((.12, .12, 1.45), (x, y, .72), MAHX, bev=.02); S.sph(.06, (x, y, 1.48), MAHX, seg=10)
for k in range(2): S.box((.3, .2, WP * (k + 1) / 2), (WX0 + .15, WY0 - .1 - (1 - k) * .2, WP * (k + 1) / 4), MAHD, bev=.01)
S.box((WX1 - WX0, .05, .05), ((WX0 + WX1) / 2, WY0, 1.35), MAH, bev=.015)
hichair(2.45, 4.25, WP, pi - .6, LEAN, .75)
S.group('props')
with S.at(2.45, WY0 + .1, 1.38):
    S.box((.08, .06, .02), (.15, .05, .0), BLACK, bev=.006); S.pipe([(.15, .05, .01), (.15, .03, .2), (.08, -.0, .26)], .005, BLACK, seg=5, fil=.06); S.cyl(.014, .045, (.07, -.005, .265), BLACK, 'x', 8)
    S.lathe([(0, 0), (.035, 0), (.04, .1), (0, .1)], (-.25, .05, 0), GLASSW, 14); S.lathe([(0, 0), (.04, 0), (.045, .03), (0, .03)], (-.15, .06, 0), WATER, 14) if False else None
    S.box((.12, .18, .035), (-.1, .08, .018), mat('book', '#2a2a6a', var=.05), bev=.008)
# =============================================================== FLAG on its pole (left of the bench, on the dais edge)
S.group('flag')
FX, FY = -2.25, 4.5
S.cyl(.2, .06, (FX, FY, .03), GOLD, seg=24, bev=.01); S.lathe([(.14, 0), (.11, .06), (.04, .14), (.025, .16)], (FX, FY, .06), GOLD, 20)
S.cyl(.022, 3.2, (FX, FY, .16 + 1.6), MAHL, seg=10)
for z in (1.5, 2.6): S.cyl(.026, .04, (FX, FY, z), GOLD, seg=10)
TOP = 3.36
S.sph(.04, (FX, FY, TOP + .02), GOLD, seg=12); S.lathe([(.035, 0), (.05, .06), (.03, .14), (0, .24)], (FX, FY, TOP + .05), GOLD, 4)   # spear finial
# hanging cloth: fly runs toward +x and droops in folds; 13 stripes, blue canton with white stars (dots), gold fringe
def flagpt(u, v):
    fold = .1 * math.sin(u * 13) * (.3 + u)
    return (FX - .02 - u * .8 - fold * .2, FY + fold - .02 * v, TOP - .08 - v * .95 - u * u * .85)
S.grid(flagpt, 40, 26, [REDF, WHF, BLUF], lambda u, v: (0 if (int(v * 26) // 2) % 2 == 0 else 1) if not (u < .42 and v < 7 / 13) else (1 if int(u * 40) % 2 == 1 and int(v * 26) % 2 == 1 else 2))
S.pipe([flagpt(u / 20, 1.0) for u in range(21)], .012, FRINGE, seg=6)
S.pipe([(FX - .02, FY, TOP - .06), (FX - .03, FY, TOP - .2), flagpt(0, .0)], .005, FRINGE, seg=5, fil=.05)
S.pipe([(FX + .03, FY - .01, TOP - .3), (FX + .05, FY - .05, TOP - .7), (FX + .04, FY - .06, TOP - .9)], .006, FRINGE, seg=5, fil=.2)   # tasselled cord
S.sph(.03, (FX + .04, FY - .06, TOP - .93), FRINGE, sc=(1, 1, 1.6), seg=10)
# second short flag stand? no: one flag only. A potted fern on the other side of the bench
S.group('props')
with S.at(2.25, 4.75, 0) if False else S.at(-3.05, 4.6, 0):
    S.lathe([(0, 0), (.18, 0), (.22, .5), (.24, .52), (.2, .52), (0, .5)], (0, 0, 0), mat('urn', '#e8dcc0', 'concrete', wear='#ffffff', wearamt=.3), 22)
    for k in range(16):    # broad tropical leaves on arching stems
        a = k * 2.4 + J(.3); rr = .3 + J(.08); h_ = .95 + J(.2)
        S.pipe([(0, 0, .5), (rr * .5 * math.cos(a), rr * .5 * math.sin(a), h_), (rr * math.cos(a), rr * math.sin(a), h_ - .05)], .007, LEAF2, seg=5, fil=.1)
        with S.at(rr * math.cos(a), rr * math.sin(a), h_ - .05, rz=a - pi / 2, rx=-.9 + J(.3)):
            S.grid(lambda u, v: ((u - .5) * .34 * math.sin(v * pi), v * .36, .04 * math.sin(v * pi) - .2 * (u - .5) ** 2), 6, 6, LEAF if k % 2 else LEAF3)
# evidence display: big screen on a wheeled stand by the right wall, turned toward the room (page draws live content on it)
S.group('props')
with S.at(2.95, 1.55, 0, rz=-.45):
    for sx in (-1, 1):
        S.box((.06, .6, .05), (sx * .3, 0, .08), BLACK, bev=.012)
        for sy in (-1, 1): S.cyl(.035, .03, (sx * .3, sy * .26, .035), BLACK, 'x', 12)
    S.box((.66, .06, .05), (0, 0, .1), BLACK, bev=.012)
    for sx in (-1, 1): S.box((.05, .05, 1.2), (sx * .18, .02, .7), STEEL, bev=.01)
    S.box((.5, .35, .03), (0, -.05, .7), BLACK, bev=.01)
    S.box((1.04, .06, .62), (0, .0, 1.55), BLACK, bev=.015); S.box((1.0, .006, .58), (0, -.033, 1.55), SCR, bev=0, seg=1)
    S.box((.05, .006, .01), (.45, -.034, 1.275), GRNL if False else SC1, bev=0)
# upper walls: framed landscape paintings on the side walls, brass sconces on the back wall
for sx, ys in ((-1, (4.6,)), (1, (1.3, 4.3))):
    for y in ys:
        with S.at(sx * (HX - .03), y, 2.95, rz=0 if sx < 0 else pi):
            S.box((.05, .8, .62), (0, 0, 0), GOLD, bev=.02); S.box((.02, .68, .5), (.022, 0, 0), SKY2, bev=0)
            S.box((.024, .68, .2), (.024, 0, -.15), mat('hill', '#4f9a4a', 'flat', grime=0), bev=0); S.prism([(-.34, -.05), (.34, -.05), (.1, .12), (-.1, .04)], 0, 0, LEAF) if False else None
            S.box((.026, .3, .14), (.026, .12, -.05), mat('hill2', '#2f7a3c', 'flat', grime=0), bev=0, rot=(.3, 0, 0)); S.box((.026, .08, .08), (.028, -.18, .14), mat('sun', '#ffd060', 'flat', grime=0), bev=0, rot=(pi / 4, 0, 0))
            S.box((.026, .68, .08), (.026, 0, -.21), mat('field', '#d8b04a', 'flat', grime=0), bev=0)
for x in (-2.5, 2.5):
    with S.at(x, D - .07, 2.9):
        S.box((.14, .04, .24), (0, 0, 0), BRASS, bev=.012); S.pipe([(0, -.02, 0), (0, -.14, .05), (0, -.16, .12)], .012, BRASS, seg=6, fil=.05)
        S.lathe([(.04, 0), (.1, .12), (.11, .16), (.0, .16)], (0, -.16, .12), mat('shade', '#f4ead0', var=.04), 18)
S.group('glow'); [S.sph(.035, (x, D - .23, 3.07), BULB, seg=8) for x in (-2.5, 2.5)]
# =============================================================== COUNSEL TABLES, LECTERN, CHAIRS
S.group('counsel')
def ctable(xc, files=0):
    with S.at(xc, 2.2, 0):
        S.box((1.8, .8, .05), (0, 0, .735), MAH, bev=.012); S.box((1.82, .82, .02), (0, 0, .705), MAHX, bev=.006)
        S.box((1.72, .04, .55), (0, .36, .42), MAHD, bev=.008)           # modesty panel on the bench side
        for q in range(3): S.box((.5, .02, .4), (-.58 + q * .58, .385, .42), MAH, bev=.016)
        for sx in (-1, 1):
            for sy in (-1, 1): S.box((.07, .07, .7), (sx * .84, sy * .34, .35), MAHD, bev=.015)
            S.box((.07, .66, .06), (sx * .84, 0, .12), MAHD, bev=.012)
ctable(-1.65); ctable(1.65)
for x, c in ((-2.2, LEAB), (-1.1, LEAB), (1.3, LEAN), (2.25, LEAB)): hichair(x, 1.35, 0, 0, c, .65)
S.group('props')
def desk_stuff(xc, side):
    with S.at(xc, 2.2, .76):
        for q in range(2): S.box((.21, .3, .008), (-.55 + q * .9 + J(.03), -.15, .004), YPAD, bev=.002, rot=(0, 0, J(.2))); S.box((.21, .03, .012), (-.55 + q * .9, -.0 + .0, .008), mat('padtop', '#c8302c'), bev=.003) if False else None
        S.box((.34, .24, .018), (side * .35, .05, .009), STEEL, bev=.006); S.box((.34, .02, .22), (side * .35, .17, .12), STEEL, bev=.006, rot=(-.25, 0, 0)); S.box((.31, .004, .19), (side * .35, .158, .12), SCR, bev=0, rot=(-.25, 0, 0))
        for q in range(5): S.box((.06, .28, .3), (-side * .55 + q * .065, .22, .15), BINDS[(q + (side > 0) * 2) % 6], bev=.008)
        for q in range(4): S.box((.24, .32, .02), (side * -.05 + J(.03), .08, .01 + q * .022), FOLD[q], bev=.004, rot=(0, 0, J(.15)))
        S.lathe([(0, 0), (.06, 0), (.07, .08), (.045, .2), (.04, .23), (0, .23)], (side * .78, .2, 0), WATER, 16)
        for q in range(2): S.lathe([(0, 0), (.032, 0), (.036, .1), (0, .1)], (side * .66 + q * .08, .25, 0), GLASSW, 12)
        S.pipe([(0, .2, 0), (0, .2, .05), (0, .12, .3), (0, .04, .34)], .005, BLACK, seg=5, fil=.06); S.box((.1, .07, .025), (0, .2, .012), BLACK, bev=.008); S.cyl(.014, .045, (0, .03, .34), BLACK, 'y', 8)
        S.cyl(.006, .14, (side * .2, -.2, .004), BLACK, 'x', 6, rot=(0, pi / 2, .4))
desk_stuff(-1.65, -1); desk_stuff(1.65, 1)
for x in (-2.0, 2.4): S.box((.42, .2, .3), (x, 2.75, .15), mat('briefc', '#5a3418', wear='#a8703a', var=.08), bev=.02); S.box((.14, .03, .03), (x, 2.75, .32), BRASS, bev=.01)
S.group('counsel')
with S.at(0, 2.25, 0):       # lectern facing the bench, with a gooseneck mic and a timer light
    S.box((.5, .38, .06), (0, 0, .03), MAHD, bev=.015); S.box((.4, .3, .95), (0, 0, .5), MAH, bev=.015)
    for q in range(2): S.box((.32, .02, .38), (0, -.16, .3 + q * .42), MAHL, bev=.015)
    with S.at(0, .02, 1.04, rx=.28): S.box((.6, .46, .04), (0, 0, 0), MAH, bev=.012); S.box((.6, .03, .04), (0, -.23, .03), MAHX, bev=.01); S.box((.4, .3, .006), (0, 0, .023), LEAN, bev=.002)
    S.pipe([(.22, .18, 1.1), (.22, .1, 1.3), (.18, -.02, 1.36)], .005, BLACK, seg=5, fil=.08); S.cyl(.014, .05, (.17, -.04, 1.36), BLACK, 'y', 8)
    S.box((.12, .05, .04), (-.2, .21, 1.12), BLACK, bev=.01)
S.group('glow'); [S.sph(.012, (-.24 + q * .04, 2.25 + .19, 1.14), BULB if q == 0 else BULBC, seg=6) for q in range(2)]
S.group('glowr'); S.sph(.012, (-.16, 2.25 + .19, 1.14), REDL, seg=6)
# =============================================================== BAR RAIL with swing gate, gallery pews
S.group('boxes')
BY = .92
for a, b in ((-HX, -.45), (.45, HX)):
    S.box((b - a, .1, .06), ((a + b) / 2, BY, .92), MAH, bev=.02); S.box((b - a, .12, .04), ((a + b) / 2, BY, .965), MAHD, bev=.015)
    S.box((b - a, .1, .08), ((a + b) / 2, BY, .05), MAHD, bev=.015); S.box((b - a, .06, .04), ((a + b) / 2, BY, .36), MAH, bev=.01)
    n = int((b - a) / .14)
    for k in range(n): x = a + (k + .5) * (b - a) / n; S.lathe([(.022, 0), (.03, .05), (.02, .12), (.03, .2), (.018, .3), (.026, .52), (.03, .6), (.02, .7), (.024, .78)], (x, BY, .09), MAHL, 10)
    for x in (a + .02, b - .02) if a > -HX else (b - .02,): S.box((.1, .12, 1.0), (x, BY, .5), MAHX, bev=.02); S.sph(.05, (x, BY, 1.02), MAHX, seg=10)
with S.at(-.43, BY, 0, rz=-.55):   # gate, swung a little open toward the well
    S.box((.82, .06, .05), (.41, 0, .9), MAH, bev=.015); S.box((.82, .06, .05), (.41, 0, .12), MAH, bev=.015); S.box((.82, .06, .03), (.41, 0, .45), MAH, bev=.01)
    for k in range(6): S.lathe([(.02, 0), (.026, .05), (.018, .15), (.026, .28), (.02, .4), (.024, .64), (.02, .74)], (.08 + k * .13, 0, .14), MAHL, 10)
    for z in (.3, .75): S.box((.05, .03, .08), (.0, 0, z), BRASS, bev=.008)
S.group('counsel')
def pew(x0, x1):
    L = x1 - x0; xc = (x0 + x1) / 2
    with S.at(xc, .38, 0):
        S.box((L, .42, .06), (0, 0, .43), MAH, bev=.015); S.box((L, .36, .02), (0, .0, .465), LEAN, bev=.006) if False else None
        S.box((L, .05, .5), (0, -.21, .68), MAH, bev=.015, rot=(-.08, 0, 0)); S.box((L + .02, .08, .04), (0, -.24, .94), MAHD, bev=.015)
        for q in range(int(L / .55)): S.box((.45, .02, .3), (-L / 2 + .3 + q * .55, -.24, .68), MAHL, bev=.014, rot=(-.08, 0, 0))
        for sx in (-1, 1): S.box((.06, .52, .62), (sx * (L / 2 + .03), 0, .31), MAHD, bev=.02); S.box((.06, .14, .42), (sx * (L / 2 + .03), -.2, .78), MAHD, bev=.02); S.sph(.05, (sx * (L / 2 + .03), -.2, 1.0), MAHX, seg=10)
        S.box((L - .1, .05, .12), (0, .15, .2), MAHD, bev=.01)
        S.box((L, .1, .2), (0, -.27, .88), MAHD, bev=.01) if False else None
pew(-3.2, -.75); pew(.75, 3.2)
S.group('props')
S.box((.32, .24, .03), (-2.6, .4, .475), mat('coat', '#3a3a4a', 'cloth'), bev=.01, rot=(0, 0, .2)); S.box((.12, .18, .1), (2.3, .42, .51), mat('purse', '#c8302c', wear='#ffb0a0'), bev=.03)
# =============================================================== OUTSIDE the windows: sunny street of stone buildings, trees
S.group('far')
S.box((.1, 8, 7), (-HX - 6.0, 2.5, 2.0), SKY, bev=0)
S.box((5, 9, .1), (-HX - 3.2, 2.5, -2.05), ROAD, bev=0)
for k in range(5):          # stone buildings with columns and pediments (generic)
    y = -1.2 + k * 1.6; h = 2.8 + (k % 3) * .7; x = -HX - 3.6 - (k % 2) * .6
    S.box((.8, 1.5, h), (x, y, -2 + h / 2), BLDG if k % 2 else BLDG2, bev=.03)
    for q in range(4): S.cyl(.06, h * .6, (x + .42, y - .55 + q * .37, -2 + h * .35), STONE, seg=10)
    S.box((.9, 1.6, .15), (x + .05, y, -2 + h * .68), STONE, bev=.02); S.prism([(y - .8, 0), (y + .8, 0), (y, .35)], 0, .9, BLDG, None) if False else None
    for j in range(3):
        for q in range(4): S.box((.02, .18, .32), (x + .41, y - .55 + q * .37, -1.2 + j * .8 + (h > 3.5) * .4), WINB, bev=0) if j > 0 else None
    S.box((.6, 1.3, .25), (x, y, -2 + h + .12), ROOFG, bev=.04)
for k in range(6):          # street trees
    y = -1 + k * 1.3; x = -HX - 1.6 - (k % 2) * .4
    S.cyl(.07, 2.2, (x, y, -1.0), TRUNK, seg=8)
    for q in range(7): S.sph(.45 + J(.1), (x + J(.3), y + J(.3), .2 + J(.4) + q * .08), LEAF if q % 2 else LEAF3, seg=10)
S.box((.3, 9, .3), (-HX - 1.0, 2.5, -1.95), STONE, bev=.02)
# =============================================================== LIGHT: bright daylight court, warm downlights
world('#dde6f4', .5)
area((-1.4, -5.5, 5.6), (0, 2.6, 1.4), 2.6, 560, '#fff2dc'); area((4.6, -3.6, 3.0), (0, 2.6, 1.4), 2.6, 180, '#e0eaff'); area((-4.6, -3.2, 2.6), (0, 2.6, 1.4), 2.2, 120, '#ffe8d0')
for k in range(3): area((-HX - 1.2, 1.5 + k * 1.2, 3.4), (0, 1.5 + k * 1.2 + .8, .3), 1.0, 260, '#fff4dc', sy=2.0)    # sun through the windows
for i in range(7):
    for j in range(4):
        if (i + j) % 2 == 0: area((-HX + .5 + i * 1.0, CY0 + .55 + j * 1.0, H - .1), (-HX + .5 + i * 1.0, CY0 + .55 + j * 1.0, 0), .36, 26, '#fff6e6')
area((0, 3.2, 3.2), (0, 4.6, 1.4), 1.6, 70, '#fff4e0'); area((0, 3.6, 2.0), (0, D, 3.0), 1.5, 50, '#fff0d8')   # on the judge, the seal
area((-HX - 4, 2.5, 5), (-HX - 3, 2.5, -1), 6, 2500, '#fff6e0'); area((-HX - 1, 2.5, 3), (-HX - 6, 2.5, 2), 6, 1600, '#e8f0ff')   # sun on the street, sky
VIEWS = {'wide': ((0, -10.6, 2.7), (0, 2.5, 1.8), 7.6), 'high': ((0, -9.2, 6.6), (0, 2.6, 1.1), 7.8), 'bench': ((.3, .6, 1.7), (0, 4.4, 2.0), 3.0),
         'def': ((2.4, -.4, 1.5), (1.4, 2.4, .9), 2.2), 'witness': ((.6, 1.4, 1.6), (2.45, 4.2, 1.2), 1.9), 'flag': ((-.6, 1.4, 2.0), (-1.8, 4.5, 2.4), 2.2)}
ATLAS = {'a': ['shell', 'metal', 'far'], 'b': ['wall', 'seal'], 'c': ['bench', 'counsel', 'boxes'], 'd': ['props', 'flag']}
EYES = [(x, y, z) for x in (-3.4, -1.7, 0, 1.7, 3.4) for y in (-6.5, -2.8) for z in (.6, 1.7, 2.9, 6.2)] + \
       [(x, y, z) for x in (-2.4, -1.0, .4, 1.6, 2.6) for y in (.2, 1.3, 2.4, 3.3) for z in (1.0, 1.8)] + \
       [(-1, -1, 7), (1, -1, 7), (0, 4.5, 2.2), (2.45, 4.0, 1.8), (-1.2, 4.3, 1.9), (1.0, 3.5, 1.4)]
# ---- Linux / no-GPU fixes from copsroom.py: CPU denoise and the dense cull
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
# ---- faster bake for the shared 4-core container (albedo 6 samples, far atlas at half size)
SMALL = ('e',) if 'e' in ATLAS else ()
def glow_parts(O, atlas, sc):
    """groups named glow* that sit in no atlas (lit windows, bulbs) become plain glow_<material>_<group> meshes for bakedset.js"""
    out = []
    for g in [k for k in list(O) if k.startswith('glow') and not any(k in v for v in atlas.values())]:
        me = O[g].data
        for i, m in enumerate(me.materials):
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != i], context='FACES')
            if bm.faces: m2 = bpy.data.meshes.new('g'); bm.to_mesh(m2); q = bpy.data.objects.new(f'glow_{m.name}_{g}', m2); sc.collection.objects.link(q); out.append(q)
            bm.free()
    return out
def bake_fast(O, out, atlas, eyes, size, lsize, spp):
    """bset.bake with 6 albedo samples and a per-atlas scale (SMALL: atlases baked at half size), to fit the CPU budget"""
    denoise = bset.denoise
    import json; os.makedirs(out, exist_ok=True); t0 = time.time(); T = lambda m: print('T', m, round(time.time() - t0, 1), 's', flush=True)
    bset.cull(list(O.values()), eyes); T('cull'); sc = bset.cycles(16); glow = {}
    vl = bpy.context.view_layer; sc.render.bake.margin = 6; sc.render.bake.margin_type = 'EXTEND'; sc.cycles.sample_clamp_indirect = 4
    for key, names in atlas.items():
        obs = [O[n] for n in names]
        with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
        o = obs[0]; me = o.data; vl.objects.active = o
        for q in vl.objects: q.select_set(q == o)
        me.uv_layers['UVMap'].active_render = True; lm = me.uv_layers.new(name='LM'); me.uv_layers.active = lm
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, area_weight=.3, scale_to_bounds=False)
        bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=1.6 / (size // (2 if key in SMALL else 1)), shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT'); T('uv ' + key)
        uv = np.empty(len(me.loops) * 2); me.uv_layers['LM'].data.foreach_get('uv', uv); tri = 0
        for kind, sz, smp in (('albedo', size // (2 if key in SMALL else 1), 6), ('light', lsize // (2 if key in SMALL else 1), spp)):
            img = bpy.data.images.new(key + kind, sz, sz, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
            for m in {m for m in me.materials if m}:
                nd = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); nd.name = 'BAKE'; nd.image = img; nd.select = True; m.node_tree.nodes.active = nd
            sc.cycles.samples = smp; b = sc.render.bake; b.use_pass_color = kind == 'albedo'; b.use_pass_direct = b.use_pass_indirect = kind == 'light'
            bpy.ops.object.bake(type='DIFFUSE', uv_layer='LM', use_clear=True); px = np.empty(sz * sz * 4, np.float32); img.pixels.foreach_get(px); bpy.data.images.remove(img); px = px.reshape(sz, sz, 4)[..., :3]
            if kind == 'light': px = denoise(px)
            np.save(f'{out}/{key}_{kind}.npy', px[::-1].astype(np.float16)); T(kind + ' ' + key)
        o.name = 'atlas_' + key; O[key] = o; o['glowpending'] = 1
        # glowing parts leave the atlas mesh and keep a plain colour
    exp = []
    for key in atlas:
        o = O[key]; me = o.data; idx = [i for i, m in enumerate(me.materials) if m and m.name.startswith(('bulb', 'redl'))]; del o['glowpending']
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
if 'glowonly' in sys.argv:     # glowonly OUTDIR: export just the glow parts (patch for bakes made before glow_parts existed)
    O = S.build(); bset.cull(list(O.values()), EYES); sc = bpy.context.scene; exp = glow_parts(O, ATLAS, sc)
    for o in exp:
        o.data.materials.clear()
        for n in ('tc', 'rnd'):
            if n in o.data.attributes: o.data.attributes.remove(o.data.attributes[n])
    bpy.context.view_layer.update()
    for q in bpy.context.view_layer.objects: q.select_set(q in exp)
    print('SEL', [(q.name, len(q.data.polygons)) for q in bpy.context.selected_objects])
    out = sys.argv[sys.argv.index('glowonly') + 1]; os.makedirs(out, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=out + '/glow.glb', use_selection=True, export_materials='NONE', export_animations=False, export_yup=True, export_apply=False); print('GLOW', [o.name for o in exp])
else: bset.main(S, VIEWS, 'uscourt', ATLAS, EYES)
