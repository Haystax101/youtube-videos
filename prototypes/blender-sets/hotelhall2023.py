"""A guest corridor in a giant casino-hotel tower (2023), at night, cut open at the front and looking down its length: a bold teal-and-gold
patterned carpet with a burgundy border, dark wood wainscot with a chair rail and striped cream wallpaper above, room doors on both sides
(numbers 2101-2116, a brass number plate by each door, a lever handle and an electronic key-card lock with a small status LED beside each
handle), glass wall sconces between the doors, framed abstract prints, recessed downlights and smoke detectors, an ICE alcove on the left
with an ice machine and a snack machine, a room-service tray left on the floor, a brass luggage trolley piled with cases, and the fire-exit
door at the far end under a red EXIT sign. The hero door (2102) is the first on the right: a guest can stand facing it and try their card.
No real brands, hotel names or logos: all text is invented and generic.

  /tmp/bpyv/bin/python hotelhall2023.py -- preview /tmp/h.png wide,hero,lock,down,ice 45 12
  /tmp/bpyv/bin/python hotelhall2023.py -- bake /tmp/bk_hall 2048 1024 22 ; python3 pack.py /tmp/bk_hall sets/hotelhall2023

Baked 31 Dec 2026 at 2048 1024 22 in 371 s (shared 4-core container). All original geometry, no pack models: no credits owed.

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; corridor x -1.05..1.05 (walls), floor y 0, the corridor runs
from the open front z 0 to the end wall face z -16.0; ceiling underside y 2.7 from z -0.3 back (centre soffit x -0.45..0.45 down to y 2.62).
Facings are unit vectors (a preview prints every MARK line).
  doors            0.92 w x 2.1 h leaves on the wall planes x +-1.05 (door face x +-1.02), room numbers on brass plates at y 1.5 on the
                   hinge side. Right doors face -x, left doors face +x. Every lever + lock is on the door's FRONT edge (toward +z, the camera),
                   hinges on the far edge. door centre / lock LED / card slot / lever pivot (lever 0.13 long, pointing toward the hinge):
     R1 = HERO 2102  door (1.02, 0, -2.40)   LED (0.994, 1.155, -2.024)  slot (0.995, 1.130, -2.040)  lever (0.960, 0.950, -2.040)
     R2 2104         door (1.02, 0, -5.60)   LED (0.994, 1.155, -5.224)  slot (0.995, 1.130, -5.240)  lever (0.960, 0.950, -5.240)
     R3 2106         door (1.02, 0, -8.80)   LED (0.994, 1.155, -8.424)  slot (0.995, 1.130, -8.440)  lever (0.960, 0.950, -8.440)
     R4 2108         door (1.02, 0, -12.00)  LED (0.994, 1.155, -11.624) slot (0.995, 1.130, -11.640) lever (0.960, 0.950, -11.640)
     L1 2101         door (-1.02, 0, -3.60)  LED (-0.994, 1.155, -3.976) slot (-0.995, 1.130, -3.960) lever (-0.960, 0.950, -3.960)
     L2 2103         door (-1.02, 0, -6.80)  LED (-0.994, 1.155, -7.176) slot (-0.995, 1.130, -7.160) lever (-0.960, 0.950, -7.160)
     L3 2105         door (-1.02, 0, -10.20) LED (-0.994, 1.155, -10.576) slot (-0.995, 1.130, -10.560) lever (-0.960, 0.950, -10.560)
     L4 2107         door (-1.02, 0, -13.30) LED (-0.994, 1.155, -13.676) slot (-0.995, 1.130, -13.660) lever (-0.960, 0.950, -13.660)
     hero_stand      (0.50, 0, -2.24) facing +x (the hero door; card hand reaches the slot at y 1.13). A camera at about (-0.75, 1.5, -1.0)
                     sees the guest's face and the door ('hero' view); 'lock' view = close on the lock from (0.40, 1.15, -1.72).
  lock LEDs        each a separate 12 mm disc, glow_redl_glowlock<R1..L4> (bakedset.js shows it red): recolour green / red, blink, or hide.
                   It also sits in a baked dark lens, so hiding it leaves a dark LED. Steel lock escutcheons 0.07 w x 0.34 h, y 0.85..1.19.
                   Do-not-disturb hangers on 2103 and 2108.
  other glows      glow_bulb_glowsconce (9 wall sconces at y ~1.8), glow_bulb_glowdown (9 downlights), glow_redl_glowexit (EXIT letters),
                   glow_bulbc_glowice + glow_bulbc_glowvend (alcove light, snack-machine strip), glow_redl_a (smoke-detector pips).
  exit             fire-exit double door in the end wall, x -0.72..0.72, push bars at y 1.0; EXIT sign centre (0, 2.42, -15.895) faces +z;
                   STAIRS 21 sign, fire alarm and extinguisher cabinet beside it
  ice_alcove       left wall opening z -9.15..-7.85, 2.3 h, 1.0 deep (to x -2.25): ice machine (front at x -1.5, z -8.2) and red SNACKS machine (z -8.82)
  tray             room-service tray on the floor at (-0.75, 0.03, -4.38) by 2101 (cloche, plate, wine glass, bottle)
  trolley          brass luggage trolley against the left wall at (-0.63, 0, -11.7), 0.6 x 1.05, rail top y ~1.88, three cases + garment bag
  floor            clear: the whole middle x -0.7..0.7 for the length (the tray and trolley sit within 0.6 of the left wall)
  avoid            above y 2.9 (slab top), outside x +-1.25 (wall backs) except into the alcove, and looking back out of the open front.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
reset(); S = Set(); r = random.Random(2102); pi = math.pi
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
ROTL = (pi / 2, 0, pi / 2); ROTR = (pi / 2, 0, -pi / 2)

CONC = mat('conc', '#b9b2a6', 'concrete', var=.12); CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25)
CARP = mat('clcarp', '#0f6f86', 'cloth', var=.1, grime=.2); CARPB = mat('clcarpb', '#7a1430', 'cloth', var=.08, grime=.15); CARPG = mat('clcarpg', '#f0b428', 'cloth', var=.08, grime=.1)
CARPC = mat('clcarpc', '#f2604a', 'cloth', var=.08, grime=.1); CARPN = mat('clcarpn', '#16245e', 'cloth', var=.08, grime=.15); CARPL = mat('clcarpl', '#5ad8d0', 'cloth', var=.08, grime=.1)
PAPERW = mat('wallp', '#f2e2c0', var=.04, grime=.2); STRIPE = mat('stripe', '#e2c890', 'flat', grime=.1); STRIPE2 = mat('stripe2', '#c8a060', 'flat', grime=.1)
WAIN = mat('wain', '#6a2a1a', 'wood', wear='#b86a40', wearamt=.4, col2='#4a1a0e'); WAINL = mat('wainl', '#8a3a22', 'wood', wear='#c88050', wearamt=.4, col2='#5a2414')
TRIM = mat('trim', '#fbf6ea', wear='#ffffff', wearamt=.3, var=.03); CEIL = mat('ceil', '#f4ead6', var=.04, grime=.15)
DOOR = mat('door', '#3a1e14', 'wood', wear='#8a5a3a', wearamt=.35, col2='#24120a'); DOORL = mat('doorl', '#52301e', 'wood', wear='#9a6a44', wearamt=.35, col2='#36200f')
BRASS = mat('brass', '#d8a030', wear='#ffe8a0', wearamt=.6, var=.06, grime=.2); CHROME = mat('chrome', '#d8dee6', wear='#ffffff', wearamt=.5, var=.05)
BLACK = mat('black', '#202128', wear='#5a5c64', wearamt=.4, var=.06); PLAS = mat('plas', '#34363e', wear='#70747e', wearamt=.3, var=.06); DALU = mat('dalu', '#6c7581', wear='#b0b8c2', var=.1)
INK = mat('ink', '#1f2030', 'flat', grime=0); WHITE = mat('white', '#f3f4f2', wear='#c0c4c8', wearamt=.4, var=.04); WHP = mat('whp', '#f8f6ee', 'flat', grime=0)
ARTS = [mat('art%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#ff5a3a', '#2a8aff', '#f4c21e', '#1ec8b0', '#e04aa0', '#7a4aff'))]
ART2 = [mat('artb%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#ffffff', '#1a1a2e', '#ff9a3a', '#f8e8c0'))]
STEEL = mat('steel', '#b8c0ca', wear='#f0f4f8', wearamt=.4, var=.06); REDP = mat('redp', '#d8201c', wear='#ff8a7a', wearamt=.4, var=.05)
GREENP = mat('greenp', '#1a8a4a', 'flat', grime=0); SNOW = mat('snow', '#3aa8ff', 'flat', grime=0)
CLOTH = mat('clnap', '#f4f2ea', 'cloth', var=.05); CASES = [mat('case%d' % i, c, wear='#ffffff', wearamt=.3, var=.05) for i, c in enumerate(('#d8302a', '#1e4ab8', '#2a2a30', '#f2a81e', '#7a3ad0'))]
CARPR = mat('clcarpr', '#a8142a', 'cloth', var=.08); GLASS = mat('glass', '#cfeef8', 'flat', grime=0); WINE = mat('wine', '#7a1028', 'flat', grime=0)
FOOD = mat('food', '#e8a03a', var=.12); GREENS = mat('greens', '#4aa83a', var=.15); TOM = mat('tom', '#e8302a', var=.08)
SNACK = [mat('snk%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#ff3a3a', '#ffd23a', '#3a8aff', '#3ad06a', '#ff7ad0', '#ff8a1e'))]
BULB = mat('bulb', '#fff0c4', glow=4); BULBC = mat('bulbc', '#eef6ff', glow=3); REDL = mat('redl', '#ff3a2a', glow=3)
HW, L, H, WT, CY0 = 1.05, 16.0, 2.7, .2, .3
DW, DH = .92, 2.1
RDOORS = [('R1', 2102, 2.4), ('R2', 2104, 5.6), ('R3', 2106, 8.8), ('R4', 2108, 12.0)]
LDOORS = [('L1', 2101, 3.6), ('L2', 2103, 6.8), ('L3', 2105, 10.2), ('L4', 2107, 13.3)]
IY0, IY1, ID = 7.85, 9.15, 1.0                 # ice alcove in the left wall

# =============================================================== SHELL
S.group('shell')
S.box((2 * HW + 2 * WT + ID + .4, L + .4, .14), (-ID / 2, L / 2 + .1, -.07), CONC, bev=0)
S.box((2 * HW + 2 * WT + ID + .4, .04, .15), (-ID / 2, .0, -.07), CUT, bev=.004)
S.box((2 * HW, L, .014), (0, L / 2, .007), CARP, bev=0)
for sx in (-1, 1):                              # burgundy border with a gold line and a coral wave
    S.box((.26, L, .005), (sx * (HW - .13), L / 2, .016), CARPB, bev=0, seg=1); S.box((.03, L, .006), (sx * (HW - .29), L / 2, .017), CARPG, bev=0, seg=1)
    for j in range(int(L / .3)): S.box((.07, .07, .004), (sx * (HW - .13), .15 + j * .3, .019), CARPG if j % 2 else CARPC, bev=0, seg=1, rot=(0, 0, pi / 4))
for j in range(int(L / .8)):                    # field: gold rosettes, navy diamonds, aqua leaves, coral dots
    y = .4 + j * .8
    with S.at(0, y, .017):
        S.cyl(.17, .004, (0, 0, 0), CARPG, seg=20, bev=0); S.cyl(.11, .005, (0, 0, .001), CARPN, seg=16, bev=0); S.cyl(.05, .006, (0, 0, .002), CARPC, seg=12, bev=0)
        for q in range(8): a = q * pi / 4; S.box((.05, .12, .004), (.24 * math.cos(a), .24 * math.sin(a), 0), CARPL, bev=0, seg=1, rot=(0, 0, a + pi / 2))
    for sx in (-1, 1):
        S.box((.16, .16, .004), (sx * .5, y + .4, .017), CARPN, bev=0, seg=1, rot=(0, 0, pi / 4)); S.box((.07, .07, .005), (sx * .5, y + .4, .018), CARPG, bev=0, seg=1, rot=(0, 0, pi / 4))
        S.cyl(.03, .004, (sx * .55, y, .017), CARPC, seg=10, bev=0)
# walls (left wall in two pieces around the ice alcove)
def wall(x, y0, y1, side):
    S.box((WT, y1 - y0, H + .3), (x + side * WT / 2, (y0 + y1) / 2, (H + .3) / 2), PAPERW, bev=0)
wall(HW, 0, L, 1); wall(-HW, 0, IY0, -1); wall(-HW, IY1, L, -1)
S.box((WT, IY1 - IY0, H + .3 - 2.3), (-HW - WT / 2, (IY0 + IY1) / 2, (2.3 + H + .3) / 2), PAPERW, bev=0)
S.box((2 * HW + 2 * WT, WT, H + .3), (0, L + WT / 2, (H + .3) / 2), PAPERW, bev=0)
for sx in (-1, 1): S.box((WT + .02, .03, H + .3), (sx * (HW + WT / 2), -.015, (H + .3) / 2), CUT, bev=.004)
def dressing(x, y0, y1, side):
    """wainscot, chair rail, wallpaper stripes, skirting and crown on a wall segment (side -1 left, +1 right)"""
    f = x - side * .0
    S.box((.012, y1 - y0, .9), (f - side * .006, (y0 + y1) / 2, .45), WAIN, bev=0)
    n = max(1, int((y1 - y0) / .6))
    for q in range(n): S.box((.012, (y1 - y0) / n - .12, .52), (f - side * .014, y0 + (q + .5) * (y1 - y0) / n, .5), WAINL, bev=.004)
    S.box((.04, y1 - y0, .05), (f - side * .02, (y0 + y1) / 2, .92), TRIM, bev=.008); S.box((.03, y1 - y0, .12), (f - side * .015, (y0 + y1) / 2, .06), WAIN, bev=.006)
    S.box((.05, y1 - y0, .08), (f - side * .025, (y0 + y1) / 2, H - .04), TRIM, bev=.012); S.box((.03, y1 - y0, .04), (f - side * .04, (y0 + y1) / 2, H - .1), TRIM, bev=.008)
    for q in range(int((y1 - y0) / .16)): S.box((.003, .05 if q % 3 else .02, H - 1.1), (f - side * .0015, y0 + .08 + q * .16, (H + .95) / 2 - .03), STRIPE if q % 3 else STRIPE2, bev=0, seg=1)
# doors cut the dressing: dress the wall between openings
def segs(doors, y0, y1, extra=()):
    cuts = sorted([(y - DW / 2 - .1, y + DW / 2 + .1) for _, _, y in doors] + list(extra)); out = []; a = y0
    for c0, c1 in cuts: out.append((a, c0)); a = c1
    out.append((a, y1)); return [s for s in out if s[1] - s[0] > .05]
for a, b in segs(RDOORS, 0, L): dressing(HW, a, b, 1)
for a, b in segs(LDOORS, 0, L, [(IY0 - .02, IY1 + .02)]): dressing(-HW, a, b, -1)
S.box((2 * HW, .012, .9), (0, L - .006, .45), WAIN, bev=0)
S.box((2 * HW, .04, .05), (0, L - .02, .92), TRIM, bev=.008); S.box((2 * HW, .05, .08), (0, L - .025, H - .04), TRIM, bev=.012)
# ceiling slab
S.box((2 * HW + 2 * WT + ID + .4, L - CY0 + .3, .16), (-ID / 2, (L + CY0) / 2 + .15, H + .08), CONC, bev=0)
S.box((2 * HW + 2 * WT + ID + .4, .03, .16), (-ID / 2, CY0 - .015, H + .08), CUT, bev=.004)
S.box((2 * HW, L - CY0, .02), (0, (L + CY0) / 2, H - .01), CEIL, bev=0)
S.box((.9, L - CY0, .06), (0, (L + CY0) / 2, H - .05), CEIL, bev=.01)      # shallow centre soffit
S.group('glowdown')
for q in range(9): S.cyl(.055, .01, (0, 1.2 + q * 1.75, H - .085), BULB, seg=14, bev=0)
S.group('shell')
for q in range(9): S.cyl(.075, .02, (0, 1.2 + q * 1.75, H - .075), CHROME, seg=16, bev=.004)
for y in (3.0, 9.6, 14.6):                      # smoke detectors + sprinklers
    S.cyl(.07, .035, (.6, y, H - .03), WHITE, seg=18, bev=.01); S.sph(.006, (.64, y, H - .05), REDL, seg=6)
for y in (1.9, 6.4, 11.2): S.cyl(.02, .03, (-.6, y, H - .03), CHROME, seg=10); S.cyl(.03, .005, (-.6, y, H - .05), CHROME, seg=10, bev=0)

# =============================================================== DOORS
S.group('doors')
def door(tag, num, side, y, hero=False):
    """room door in a wall; local -y faces the corridor, handle and lock on local +x"""
    rz = -pi / 2 if side > 0 else pi / 2
    with S.at(side * HW, y, 0, rz=rz):
        for sx in (-1, 1): S.box((.08, .05, DH + .08), (sx * (DW / 2 + .04), -.02, (DH + .08) / 2), TRIM, bev=.01)
        S.box((DW + .24, .05, .1), (0, -.02, DH + .09), TRIM, bev=.01); S.box((DW + .3, .06, .04), (0, -.025, DH + .15), TRIM, bev=.008)
        S.box((DW, .045, DH), (0, -.0, DH / 2), DOOR, bev=.008)
        for z0, h_ in ((.18, .78), (1.08, .86)):
            S.box((DW - .24, .01, h_), (0, -.026, z0 + h_ / 2), DOORL, bev=.004)
            for (sz, loc) in (((DW - .24, .014, .025), (0, -.03, z0)), ((DW - .24, .014, .025), (0, -.03, z0 + h_)), ((.025, .014, h_), (-(DW - .24) / 2, -.03, z0 + h_ / 2)), ((.025, .014, h_), ((DW - .24) / 2, -.03, z0 + h_ / 2))):
                S.box(sz, loc, DOOR, bev=.005)
        S.box((DW - .04, .006, .2), (0, -.026, .12), BRASS, bev=.002)                          # kick plate
        S.cyl(.012, .02, (0, -.03, 1.52), BRASS, 'y', 12, bev=.003); S.cyl(.005, .01, (0, -.04, 1.52), INK, 'y', 8, bev=0)     # peephole
        S.box((.016, .006, .08), (-.32, -.027, 1.95), BRASS, bev=.002) if False else None
        hx = DW / 2 - .1
        S.box((.07, .025, .34), (hx, -.035, 1.02), STEEL, bev=.008)                            # lock escutcheon
        S.box((.05, .006, .09), (hx, -.049, 1.1), BLACK, bev=.004); S.box((.034, .008, .004), (hx, -.052, 1.13), INK, bev=0, seg=1)          # card reader face + slot
        S.cyl(.008, .004, (hx + .016, -.05, 1.155), PLAS, 'y', 10, bev=0)
        S.group('glowlock' + tag); S.cyl(.006, .004, (hx + .016, -.053, 1.155), REDL, 'y', 10, bev=0); S.group('doors')
        mark(f'lock_led_{tag}', (hx + .016, -.056, 1.155), (0, -1, 0), 'LED 12 mm; glow mesh glow_redl_glowlock' + tag)
        mark(f'card_slot_{tag}', (hx, -.055, 1.13), (0, -1, 0), 'slot 34 mm wide, card goes in downward')
        S.cyl(.03, .02, (hx, -.05, .95), CHROME, 'y', 16, bev=.006)                          # lever handle (points toward the hinge)
        S.pipe([(hx, -.06, .95), (hx, -.09, .95), (hx - .13, -.09, .95)], .011, CHROME, seg=8, fil=.02)
        mark(f'handle_{tag}', (hx, -.09, .95), (0, -1, 0), 'lever pivot; lever runs 0.13 toward the hinge side')
        if num % 5 == 3:                                                                       # do-not-disturb hanger on some handles
            S.box((.075, .004, .2), (hx - .07, -.1, .84), mat('dnd', '#e8302a', 'flat', grime=0), bev=.002); S.text('DO NOT\nDISTURB', .014, (hx - .07, -.104, .82), WHP, font='din', line=.95)
        with S.at(-(DW / 2 + .28), -.012, 1.5):                                                # number plate on the wall, hinge side
            S.box((.18, .012, .13), (0, 0, 0), BRASS, bev=.004); S.box((.16, .006, .11), (0, -.008, 0), mat('npl', '#1c1c24', 'flat', grime=0), bev=0, seg=1)
            S.text(str(num), .05, (0, -.013, .0), BRASS, font='din')
        mark(f'door_{tag}', (0, -.03, 0), (0, -1, 0), f'room {num}: {DW} w x {DH} h leaf, hinge on local -x')
        if hero:
            mark('hero_stand', (hx - .2, -.55, 0), (0, 1, 0), 'a guest stands here facing the door, card hand at the lock')
for t, n, y in RDOORS: door(t, n, 1, y, hero=(t == 'R1'))
for t, n, y in LDOORS: door(t, n, -1, y)
# end wall: fire-exit double door, EXIT sign, alarm, extinguisher, stairs sign
with S.at(0, L, 0):
    S.box((1.5, .05, 2.25), (0, -.03, 1.125), TRIM, bev=.01)
    for sx in (-1, 1):
        S.box((.68, .05, 2.12), (sx * .35, -.05, 1.06), mat('fdoor', '#c8ccd2', wear='#ffffff', wearamt=.3, var=.05), bev=.006)
        S.box((.24, .006, .5), (sx * .35, -.077, 1.6), GLASS, bev=0, seg=1); S.box((.26, .008, .52), (sx * .35, -.074, 1.6), DALU, bev=.002)
        S.box((.56, .06, .06), (sx * .35, -.1, 1.0), STEEL, bev=.01); S.box((.56, .02, .1), (sx * .35, -.08, 1.0), REDP, bev=.004)
    S.box((.02, .06, 2.1), (0, -.06, 1.05), DALU, bev=.004)
    S.box((.5, .01, .1), (0, -.08, .55), REDP, bev=.002); S.text('EMERGENCY EXIT ONLY', .022, (0, -.086, .55), WHP, font='din')
    with S.at(0, -.06, 2.42):
        S.box((.46, .08, .2), (0, 0, 0), WHITE, bev=.01)
        S.group('glowexit'); S.text('EXIT', .12, (0, -.042, 0), REDL, font='din', ext=.004); S.group('doors')
        mark('exit_sign', (0, -.045, 0), (0, -1, 0), 'red EXIT letters are glow_redl_glowexit')
    with S.at(1.0, -.02, 1.3):
        S.box((.1, .04, .14), (0, 0, 0), REDP, bev=.01); S.box((.06, .03, .03), (0, -.03, -.02), WHITE, bev=.006); S.text('FIRE', .018, (0, -.022, .045), WHP, font='din')
    with S.at(-.82, -.08, 0):
        S.box((.3, .14, .75), (0, 0, .95), REDP, bev=.01); S.box((.24, .01, .6), (0, -.071, .95), GLASS, bev=0, seg=1)
        S.cyl(.07, .42, (0, .0, .9), REDP, seg=14, bev=.03); S.text('FIRE\nEXTINGUISHER', .022, (0, -.08, 1.38), WHP, font='din', line=.95)
    with S.at(.85, -.015, 2.0):
        S.box((.32, .01, .14), (0, 0, 0), GREENP, bev=.003); S.text('STAIRS  21', .035, (0, -.008, 0), WHP, font='din')

# =============================================================== WALL DECOR: sconces, art, signs, evacuation map
S.group('decor')
def sconce(side, y):
    with S.at(side * HW, y, 1.72, rz=(-pi / 2 if side > 0 else pi / 2)):
        S.box((.1, .02, .16), (0, -.01, 0), BRASS, bev=.006); S.pipe([(0, -.02, -.02), (0, -.1, .0), (0, -.1, .05)], .008, BRASS, seg=6, fil=.03)
        S.lathe([(.04, 0), (.06, .02), (.08, .16), (.075, .17)], (0, -.11, .03), mat('shade', '#f4e8c8', var=.03), 18) if False else None
        S.group('glowsconce'); S.lathe([(.035, 0), (.055, .02), (.075, .16), (0, .165)], (0, -.11, .03), BULB, 18); S.group('decor')
        S.cyl(.03, .02, (0, -.11, .02), BRASS, seg=12)
def art(side, y, k, w=.62, h=.78):
    with S.at(side * HW, y, 1.65, rz=(-pi / 2 if side > 0 else pi / 2)):
        S.box((w + .08, .03, h + .08), (0, -.015, 0), BRASS, bev=.008); S.box((w, .035, h), (0, -.018, 0), WHP, bev=0)
        S.box((w - .14, .04, h - .14), (0, -.02, 0), ARTS[k % 6], bev=0, seg=1)
        for q in range(4):
            c = ART2[(k + q) % 4]; S.cyl(.05 + .04 * ((k + q) % 3), .005, (-.12 + q * .08, -.042, -.15 + .1 * math.sin(q * 1.7 + k)), c, 'y', 18, bev=0)
        S.box((.03, .005, h - .3), (.15, -.042, 0), ART2[k % 4], bev=0, seg=1, rot=(0, .4 + k * .2, 0))
allR = [y for _, _, y in RDOORS]; allL = [y for _, _, y in LDOORS]
for i, y in enumerate([1.0, 4.0, 7.2, 10.4, 13.7]): sconce(1, y)
for i, y in enumerate([2.0, 5.2, 11.75, 14.6]): sconce(-1, y)
for i, y in enumerate([7.2 + .0, 14.5]): art(1, y + (0 if i else .0), i * 2 + 1) if False else None
art(1, 3.95 + .0, 0, .5, .64) if False else None
art(1, 10.45, 2); art(1, 14.6, 4); art(-1, 5.25, 1); art(-1, 11.8, 3); art(-1, 1.6, 5, .5, .66)
with S.at(HW, 1.05, 0, rz=-pi / 2):                                     # evacuation map by the hero door (invented)
    S.box((.34, .02, .26), (0, -.01, 1.45), DALU, bev=.004); S.box((.3, .006, .22), (0, -.022, 1.45), WHP, bev=0, seg=1)
    for q in range(6): S.box((.24, .004, .012), (0, -.026, 1.38 + q * .026), (INK, GREENP)[q % 2 == 0 and q == 2], bev=0, seg=1)
    S.text('YOU ARE HERE', .014, (0, -.028, 1.54), REDP, font='din'); S.sph(.008, (.06, -.027, 1.42), REDP, seg=6)
with S.at(-HW, 4.6, 0, rz=pi / 2):                                      # room direction sign
    S.box((.42, .02, .2), (0, -.01, 1.6), BRASS, bev=.006); S.box((.4, .006, .18), (0, -.022, 1.6), mat('dsg', '#1a1a2a', 'flat', grime=0), bev=0, seg=1)
    S.text('2101 - 2107  >\n<  ELEVATORS', .026, (0, -.027, 1.6), BRASS, font='din', line=1.1)
# ICE alcove (left wall)
with S.at(-HW, (IY0 + IY1) / 2, 0):
    w = IY1 - IY0
    S.box((ID, w, .016), (-ID / 2 - WT / 2, 0, .008), mat('tile', '#d8dce0', 'concrete', var=.05), bev=0)
    for i in range(5):
        for j in range(6): S.box((.19, .19, .004), (-WT / 2 - .1 - i * .2, -w / 2 + .11 + j * .2, .018), mat('tile2', '#c4c8d0', var=.04), bev=0, seg=1) if (i + j) % 2 else None
    S.box((.2, w + .2, 2.6), (-ID - WT, 0, 1.3), mat('alw', '#dfe8ec', var=.04), bev=0)
    for sy in (-1, 1): S.box((ID, .2, 2.6), (-(ID / 2 + WT), sy * (w / 2 + .1), 1.3), mat('alw', '#dfe8ec'), bev=0); S.box((WT - .004, .012, 2.3), (-WT / 2, sy * (w / 2 - .006), 1.15), mat('alw', '#dfe8ec'), bev=0)
    S.box((ID + WT, w, .02), (-(ID + WT) / 2, 0, 2.3), mat('alc', '#f4f4f0', var=.03), bev=0)
    for sy in (-1, 1): S.box((.06, .06, 2.35), (-.02, sy * (w / 2 - .03), 1.17), TRIM, bev=.01)
    S.box((.08, w + .12, .1), (-.02, 0, 2.3), TRIM, bev=.01)
    with S.at(.03, 0, 2.48):                                            # ICE sign over the alcove
        S.box((.03, .5, .2), (0, 0, 0), BRASS, bev=.006); S.box((.01, .46, .16), (.016, 0, 0), mat('icesg', '#14244e', 'flat', grime=0), bev=0, seg=1)
        S.text('ICE', .1, (.024, .06, 0), WHP, rot=ROTL, font='din')
        for q in range(3): S.box((.006, .09, .012), (.024, -.13, 0), SNOW, bev=0, seg=1, rot=(q * pi / 3, 0, 0))
    with S.at(-ID - WT + .4, -.3, 0):                                   # ice machine: stainless body, bin door, dispenser
        S.box((.7, .55, 1.3), (0, 0, .65), STEEL, bev=.02); S.box((.02, .5, .02), (.36, 0, .8), DALU, bev=.004)
        S.box((.012, .44, .38), (.356, 0, .5), mat('stl2', '#cdd4dc', wear='#ffffff', wearamt=.3, var=.04), bev=.004); S.box((.03, .3, .04), (.37, 0, .67), BLACK, bev=.008)
        S.box((.15, .3, .3), (.28, 0, 1.0), BLACK, bev=.01); S.box((.012, .2, .12), (.356, 0, 1.12), mat('icep', '#e8f4ff', 'flat', grime=0), bev=0, seg=1)
        S.text('ICE', .05, (.364, 0, 1.12), SNOW, rot=ROTL, font='din')
        for q in range(6): S.box((.02, .02, .012), (.25 + J(.03), J(.1), .86 + J(.01)), GLASS, bev=.004)
    with S.at(-ID - WT + .4, .32, 0):                                   # snack machine with a lit glass front
        S.box((.7, .62, 1.85), (0, 0, .925), mat('vend', '#d8202a', wear='#ff8a7a', wearamt=.35, var=.05), bev=.02)
        S.box((.012, .42, 1.2), (.356, -.06, 1.1), mat('vnd', '#1a1c24', 'flat', grime=0), bev=0)
        for i in range(5):
            for j in range(5): S.box((.04, .06, .09), (.375, -.24 + j * .09, .62 + i * .22), SNACK[(i * 3 + j) % 6], bev=.01)
            S.box((.05, .42, .01), (.378, -.06, .57 + i * .22), DALU, bev=0, seg=1)
        for sz, loc in (((.06, .46, .03), (.38, -.06, 1.72)), ((.06, .46, .03), (.38, -.06, .49)), ((.06, .03, 1.26), (.38, -.29, 1.1)), ((.06, .03, 1.26), (.38, .17, 1.1))): S.box(sz, loc, DALU, bev=.004)
        S.box((.012, .12, .4), (.356, .23, 1.2), BLACK, bev=.004); S.box((.012, .3, .1), (.356, -.06, .3), BLACK, bev=.004)
        S.text('SNACKS', .06, (.364, -.06, 1.79), WHP, rot=ROTL, font='impact')
        S.group('glowvend'); S.box((.006, .4, .02), (.364, -.06, 1.7), BULBC, bev=0, seg=1); S.group('decor')
    S.group('glowice'); S.box((.6, .12, .03), (-ID / 2 - .1, 0, 2.28), BULBC, bev=0); S.group('decor')
    mark('ice_alcove', (0, 0, 0), (1, 0, 0), f'opening z {-IY1}..{-IY0}, 2.3 h, 1.0 deep')

# =============================================================== PROPS: room-service tray, luggage trolley
S.group('props')
with S.at(-HW + .3, LDOORS[0][2] + .78, 0, rz=.2):                       # room-service tray on the floor beside 2101
    S.box((.46, .34, .025), (0, 0, .0125), mat('trayp', '#2a2a30', wear='#6a6a74', wearamt=.4), bev=.008); S.box((.44, .32, .004), (0, 0, .027), CLOTH, bev=0, seg=1)
    S.cyl(.11, .012, (-.1, .02, .035), WHITE, seg=22, bev=.004); S.sph(.1, (-.1, .02, .04), CHROME, seg=18, half=True, sc=(1, 1, .7)); S.sph(.012, (-.1, .02, .115), CHROME, seg=8)
    S.cyl(.08, .01, (.1, -.06, .034), WHITE, seg=20, bev=.003)
    for q in range(5): S.box((.05, .02, .015), (.08 + J(.03), -.06 + J(.03), .045), (FOOD, GREENS, TOM)[q % 3], bev=.006, rot=(0, 0, J(pi)))
    S.lathe([(0, 0), (.03, 0), (.03, .004), (.004, .01), (.004, .08), (.035, .1), (.03, .16), (0, .16)], (.14, .1, .03), GLASS, 14); S.cyl(.025, .02, (.14, .1, .13), WINE, seg=12, bev=0)
    S.lathe([(0, 0), (.035, 0), (.035, .2), (.012, .26), (.012, .3), (0, .3)], (.05, .11, .03), mat('btl', '#1a5a2a', var=.05), 14)
    S.box((.12, .07, .02), (-.12, -.12, .04), CLOTH, bev=.008, rot=(0, 0, .3)); S.box((.12, .015, .004), (.12, -.13, .03), CHROME, bev=0, rot=(0, 0, .1))
    mark('tray', (0, 0, .03), note='room-service tray on the floor, 0.46 x 0.34')
with S.at(-HW + .42, 11.7, 0):                                          # brass luggage trolley piled with cases
    S.box((.6, 1.05, .06), (0, 0, .18), BRASS, bev=.02); S.box((.56, 1.0, .02), (0, 0, .22), CARPR, bev=.004)
    for sx in (-1, 1):
        for sy in (-1, 1): S.cyl(.06, .04, (sx * .24, sy * .42, .06), BLACK, 'x', 16, bev=.01); S.box((.05, .05, .08), (sx * .24, sy * .42, .12), BRASS, bev=.01)
    for sy in (-1, 1): S.pipe([(-.27, sy * .48, .2), (-.27, sy * .48, 1.6)], .02, BRASS, seg=10); S.pipe([(.27, sy * .48, .2), (.27, sy * .48, 1.6)], .02, BRASS, seg=10)
    S.pipe([(-.27, -.48, 1.6)] + [(-.27, .48 * math.cos(a), 1.6 + .25 * math.sin(a)) for a in [pi + q * pi / 10 for q in range(1, 10)]][::-1] * 0 + [(-.27, .48, 1.6)], .02, BRASS, seg=10) if False else None
    for sx in (-1, 1): S.pipe([(sx * .27, -.48 + .96 * t, 1.6 + .28 * math.sin(t * pi)) for t in [q / 12 for q in range(13)]], .02, BRASS, seg=10, fil=.02)
    S.pipe([(0, -.48 + .96 * t, 1.6 + .28 * math.sin(t * pi)) for t in [q / 12 for q in range(13)]], .016, BRASS, seg=10, fil=.02)
    S.box((.5, .78, .26), (0, -.05, .36), CASES[0], bev=.04); S.box((.06, .1, .02), (.0, -.44, .4), BLACK, bev=.006)
    S.box((.42, .6, .22), (.02, .0, .6), CASES[1], bev=.04); S.box((.36, .44, .2), (-.02, -.05, .81), CASES[3], bev=.04)
    S.box((.2, .3, .38), (.1, .3, 1.1), CASES[4], bev=.05) if False else None
    S.pipe([(0, .48, 1.72), (0, .52, 1.78)], .006, CHROME, seg=6); S.grid(lambda u, v: ((u - .5) * .48, .52 + .03 * math.sin(u * pi), 1.75 - v * 1.05 - .02 * math.sin(v * 9)), 6, 8, mat('clgarm', '#2a2a40', 'cloth', var=.06))
    S.box((.18, .3, .14), (.08, .1, .98), CASES[2], bev=.03)
    mark('trolley', (0, 0, 0), note='brass luggage trolley against the left wall, 0.6 x 1.05, rail top y ~1.88')

# =============================================================== LIGHT
world('#e8d8c0', .12)
area((0, -4.0, 2.0), (0, 6.0, 1.2), 1.6, 160, '#fff0dc')
for q in range(9): area((0, 1.2 + q * 1.75, H - .12), (0, 1.2 + q * 1.75, 0), .5, 26, '#ffe8c4')
for y in (1.0, 4.0, 7.2, 10.4, 13.7): area((HW - .2, y, 1.85), (0, y, 1.0), .25, 7, '#ffd8a0')
for y in (2.0, 5.2, 11.75, 14.6): area((-HW + .2, y, 1.85), (0, y, 1.0), .25, 7, '#ffd8a0')
area((0, L - .4, 2.4), (0, L - 2.0, 1.2), .4, 6, '#ff3a2a')
area((-HW - .5, (IY0 + IY1) / 2, 2.2), (-HW - .5, (IY0 + IY1) / 2, 0), .6, 25, '#e8f4ff')
VIEWS = {'wide': ((0, -1.8, 1.6), (0, 10.0, 1.3), 2.6), 'down': ((.3, 1.0, 1.55), (-.1, 12.0, 1.2), 2.4),
         'hero': ((-.75, 1.0, 1.5), (HW, 2.4, 1.1), 1.8), 'lock': ((.4, 1.72, 1.15), (HW, 2.04, 1.07), .5),
         'ice': ((.6, 7.2, 1.5), (-HW - .5, 8.5, 1.0), 2.0), 'tray': ((.5, 2.8, 1.0), (-HW + .3, 4.4, .2), 1.4),
         'end': ((.0, 10.5, 1.5), (0, L, 1.5), 2.6), 'trolley': ((.6, 9.6, 1.4), (-HW + .4, 11.7, 1.0), 2.0), 'hall2': ((-.6, 4.4, 1.5), (.9, 0, 1.3), 2.4)}
ATLAS = {'a': ['shell'], 'b': ['doors'], 'c': ['decor', 'props']}
SMALL_ATLAS = ()
EYES = [(x, y, z) for x in (-.7, 0, .7) for y in (-3, -1.2, .6, 2.5, 4.5, 6.5, 8.5, 10.5, 12.5, 14.5) for z in (.4, 1.1, 1.7, 2.3)] + \
       [(.4, 1.72, 1.15), (.45, 2.0, 1.15), (.5, 2.8, 1.0), (.6, 7.2, 1.5), (-.6, 4.4, 1.5), (0, -1.0, -.1), (-1.5, 8.5, 1.2), (-.2, 8.5, .6)]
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
bset.main(S, VIEWS, 'hotelhall2023', ATLAS, EYES)
