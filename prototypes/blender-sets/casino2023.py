"""A giant modern casino floor at night (2023), cut open at the front, for the casino-phone-call story: rows of tall video slot machines in
three banks angled toward the camera (each with a plain white screen the page lights or turns dark), padded stools, a loud red-and-gold
patterned carpet with a navy aisle runner, a low dark mirrored ceiling in gold coffers with cove lights and crystal chandeliers, gold-clad
pillars, a cash machine (ATM) against a pillar, a cashier cage with brass bars at the back behind a velvet-rope queue, a roulette table and a
card table in the middle distance, a JACKPOT marquee with a progressive-jackpot board on the left wall, a hanging PLAY sign, and an archway
to the HOTEL TOWERS lifts on the right. No real brands, casino names or logos: every game title and sign is invented and generic.

  /tmp/bpyv/bin/python casino2023.py -- preview /tmp/c.png wide,bankA,screens,atm,cage,table,arch 45 12
  /tmp/bpyv/bin/python casino2023.py -- bake /tmp/bk_cas 2048 1024 22 ; python3 pack.py /tmp/bk_cas sets/casino2023

Baked 31 Dec 2026 at 2048 1024 22 in 885 s (shared 4-core container). All original geometry, no pack models: no credits owed.

MARKS (three.js axes as loadBakedSet returns them: x right, y up, front +z; room x -6.0..6.0, floor y 0, back wall face z -9.0,
ceiling underside y 3.2 from z -1.0 back; gold beams hang to y ~2.96, chandeliers to y ~2.45 at x 0, z -2/-4/-6/-8 and x +-4.8, z -4).
Facings are unit vectors (a preview prints every MARK line).
  SLOT BANKS (5 + 5 + 4 machines, 0.70 apart, cabinet 0.66 w x 0.60 deep, top of the candle y ~2.45). Machine fronts face:
     bank A (front left, centre (-3.44, 0, -1.77)) (0.355, 0, 0.935);  bank B (front right, centre (3.44, 0, -1.77)) (-0.355, 0, 0.935);
     bank C (back right, centre (3.99, 0, -5.80)) (-0.527, 0, 0.850).  1 = the machine furthest from the aisle (A/B) or furthest left (C).
  screens (all 0.52 w x 0.46 h, tilted back 7 deg, so facing has y 0.120): centre, then the stool (seat top y 0.67, sitter faces the machine)
     A1 (-4.790, 1.273, -1.372)  stool (-4.598, 0, -0.848)      B1 (2.172, 1.273, -2.366)  stool (1.934, 0, -1.821)
     A2 (-4.135, 1.273, -1.620)  stool (-3.939, 0, -1.072)      B2 (2.827, 1.273, -2.117)  stool (2.636, 0, -1.581)
     A3 (-3.481, 1.273, -1.869)  stool (-3.287, 0, -1.291)      B3 (3.481, 1.273, -1.869)  stool (3.308, 0, -1.333)
     A4 (-2.827, 1.273, -2.117)  stool (-2.612, 0, -1.586)      B4 (4.135, 1.273, -1.620)  stool (3.918, 0, -1.048)
     A5 (-2.172, 1.273, -2.366)  stool (-1.989, 0, -1.839)      B5 (4.790, 1.273, -1.372)  stool (4.588, 0, -0.840)
     C1 (3.155, 1.273, -6.439)   stool (2.863, 0, -5.940)       C3 (4.345, 1.273, -5.701)  stool (4.026, 0, -5.188)
     C2 (3.750, 1.273, -6.070)   stool (3.432, 0, -5.547)       C4 (4.940, 1.273, -5.332)  stool (4.645, 0, -4.853)
     Hero pair for close shots: A4/A5 (aisle end of bank A; preview views 'bankA', 'screens', 'stool').
  SCREEN PLATES are separate plain-white meshes, NOT in the atlases: glow_scrw_glowscr<A1..C4>, glow_scrw_glowscrATM, glow_scrw_glowscrJP.
     bakedset.js gives them a glowing warm-white MeshBasicMaterial: swap the material for the page's live screen (or black when the
     systems go off). Each is a thin box; its front face is 2-4 mm in front of a black glass face, so a live plane can also sit on top.
  SWITCHABLE LIGHTS (separate glow meshes, names glow_<material>_<group>; bakedset.js only knows bulb / bulbc / redl, so neonp, neonc,
     neong and scrw load WARM WHITE unless the page recolours them: neonp #ff3ab0, neonc #3ae8ff, neong #ffc83a):
     per bank X in A/B/C: glow_*_glowtopX (topper frames, cabinet edge lights, the pink strip on the end caps; neonp/neonc/neong),
        glow_*_glowbtnX (button decks: bulb, neonc, neong, redl = SPIN), glow_*_glowcandleX (tower lights: redl lower, bulbc upper)
     -> "systems off": hide all glowtop/glowbtn/glowcandle meshes and blacken the screens. Their glow IS baked into the floor and
        cabinets around them (soft colour spill), so for the dark state also lower G.userData.lit a little.
     room lights (stay on, or flicker): glow_bulb_glowchand (chandelier bulbs), glow_bulb_glowcove + glow_neong_glowcove (coffer coves),
        glow_bulb_glowdown (downlights), glow_bulb_glowpil (pillar uplights), glow_bulb_glowmarq (JACKPOT marquee bulbs),
        glow_bulb_glowsign + glow_neonp_glowsign (HIT IT BIG bulbs, PLAY strips; the HOTEL TOWERS strip sits inside a ceiling
        beam and was culled), glow_neong_glowcage (CASHIER strips), glow_neonc/neong_glowatm (ATM card
        ring + header strip), glow_bulb_glowlift + glow_redl_glowlift (lift lobby ceiling, sconces, call buttons, red floor digits).
  atm              kiosk front centre (2.70, 0, -4.00), faces +z (0, 0, 1); 0.62 w x 1.83 h, CASH header; stand spot (2.70, 0, -3.55) facing -z
     atm_screen    centre (2.700, 1.307, -4.016), 0.34 w x 0.25 h, faces (0, 0.247, 0.969) (tilted back 14 deg); keypad below at y ~1.06,
                   card slot (2.89, 1.12, -3.74), cash slot (2.70, 0.82, -3.76). Against the front-right pillar (2.7, z -4.95, 0.7 square).
  roulette         table centre (0.30, 0.87, -6.10), 2.5 (x) x 1.2, felt y 0.87, wheel at its left end (x -0.65); three stools on the camera side
                   at z -5.15; dealer stand spot (0.10, 0, -6.95) facing +z
  card_table       half-moon blackjack table centre (-3.93, 0.83, -6.11), turned 14 deg; five chairs round the curve; dealer (-4.10, 0, -6.79) faces (0.247, 0, 0.969)
  cashier          counter top y 1.15, front face z -8.2, x -3.4..1.2; brass bars to y 2.4 with three arched windows at x -2.5, -1.1, 0.3;
                   CASHIER sign above (y 2.86); velvet-rope queue at z -7.75 from x -3.0 to 1.0 (rope height ~0.7-0.9)
  jackpot_board    left wall plate centre (-5.934, 1.600, -5.400), 2.48 w x 0.50 h, faces +x; JACKPOT marquee above (y 2.1..3.0)
  play_sign        hanging sign centre (3.90, 2.75, -5.22), faces +z; HIT IT BIG sign over bank A at (-3.55, 2.75, -2.6)
  arch             right wall opening z -8.5..-6.9, 2.5 h (HOTEL TOWERS sign above) into a lift lobby to x 8.2 with two lift doors (on its x 8.2 wall)
  pillars          0.7 square, gold, at (+-2.7, z -4.95) and (+-2.7, z -7.7)
  floor            clear: navy aisle runner x -1.35..1.35, z 0..-4.9 (the walking path; bins at (-1.55, -3.3) and (1.6, -5.3));
                   between the banks and the pillars z -3.0..-4.4; in front of the cashier queue z -5.2..-7.4 at x -2.0..-0.8 (left of the roulette)
  avoid            above y 3.4 (dollhouse: slab top), the front edge of the floor at z 0 from low angles (the world colour shows), behind the
                   banks (plain purple back panels), and looking out of the open front.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
reset(); S = Set(); r = random.Random(2023); pi = math.pi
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
ROTL = (pi / 2, 0, pi / 2); ROTR = (pi / 2, 0, -pi / 2)       # text on the left wall (faces +x) / right wall (faces -x)

# ---- palette: crimson + gold carpet, deep purple walls, gold trim, dark navy mirror ceiling, candy-coloured slot cabinets
CONC = mat('conc', '#b9b2a6', 'concrete', var=.12); CUT = mat('cut', '#d8d0c0', 'concrete', var=.08, grime=.25)
CARP = mat('clcarp', '#b8162e', 'cloth', var=.1, grime=.2); CARPG = mat('clcarpg', '#f2b41e', 'cloth', var=.08, grime=.1)
CARPT = mat('clcarpt', '#13a89e', 'cloth', var=.08, grime=.1); CARPN = mat('clcarpn', '#1c2470', 'cloth', var=.08, grime=.15)
CARPD = mat('clcarpd', '#6a0c22', 'cloth', var=.08, grime=.15); CARPP = mat('clcarpp', '#7a2ab8', 'cloth', var=.08, grime=.1)
WALL = mat('wall', '#4a1f86', wear='#8a5ad0', wearamt=.25, grime=.25, var=.06); WALL2 = mat('wall2', '#c8203a', wear='#ff7a8a', wearamt=.25, var=.06)
PANL = mat('panl', '#5c2aa0', wear='#9a6ae0', wearamt=.3, var=.05)
GOLD = mat('gold', '#e8b032', wear='#fff0a0', wearamt=.55, var=.07, grime=.15); GOLDD = mat('goldd', '#b07a1a', wear='#f0c860', wearamt=.5, var=.08)
BRASS = mat('brass', '#d8a030', wear='#ffe8a0', wearamt=.6, var=.06, grime=.2)
CEIL = mat('ceil', '#1a2050', var=.05, grime=.1); MIRR = mat('mirr', '#2c3a78', 'flat', grime=0); MIRR2 = mat('mirr2', '#4a5ab0', 'flat', grime=0)
CHROME = mat('chrome', '#d8dee6', wear='#ffffff', wearamt=.5, var=.05); DALU = mat('dalu', '#6c7581', wear='#b0b8c2', var=.1)
BLACK = mat('black', '#202128', wear='#5a5c64', wearamt=.4, var=.06); PLAS = mat('plas', '#34363e', wear='#70747e', wearamt=.3, var=.06)
WHITE = mat('white', '#f3f4f2', wear='#c0c4c8', wearamt=.4, var=.04); INK = mat('ink', '#1f2030', 'flat', grime=0)
CABS = [mat('cab%d' % i, c, wear='#ffffff', wearamt=.35, var=.05) for i, c in enumerate(('#d81e3a', '#1f5ad8', '#8a2ad0', '#e0a01a', '#14a8a0', '#e8407a'))]
ARTS = [mat('art%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#ff3a5a', '#2a8aff', '#b04aff', '#ffc21e', '#1ee0c8', '#ff5aa8'))]
ART2 = [mat('artb%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#ffe14a', '#ffffff', '#ffd84a', '#ff4a2a', '#ffffff', '#ffe84a'))]
SCRW = mat('scrw', '#f4f6fa', 'flat', grime=0); SCRD = mat('scrd', '#14161c', 'flat', grime=0)
SEAT = [mat('clseat%d' % i, c, 'cloth', var=.08) for i, c in enumerate(('#c8142e', '#1c2a8a', '#6a1aa8'))]
FELT = mat('clfelt', '#108a48', 'cloth', var=.08, grime=.15); FELTB = mat('clfeltb', '#1a5ad0', 'cloth', var=.08, grime=.15)
WOOD = mat('wood', '#8a3a1a', 'wood', wear='#d08050', wearamt=.4, col2='#5a2210'); WOODL = mat('woodl', '#d8984a', 'wood', wear='#f4c890', wearamt=.4, col2='#a86a2a')
LEATH = mat('leath', '#3a1a14', 'leather', wear='#8a5a40', wearamt=.4)
REDP = mat('redp', '#e0201e', 'flat', grime=0); BLKP = mat('blkp', '#1a1a1e', 'flat', grime=0); GRNP = mat('grnp', '#18a050', 'flat', grime=0); WHP = mat('whp', '#f8f6ee', 'flat', grime=0)
CHIPS = [mat('chip%d' % i, c, var=.04, grime=0) for i, c in enumerate(('#e8302a', '#1e5ae0', '#1ea04a', '#f4f4f0', '#1a1a1e', '#f2b51e', '#8a2ad8'))]
ROPE = mat('clrope', '#b0102a', 'cloth', var=.1); GLASS = mat('glass', '#bfe8f4', 'flat', grime=0); DRINK = mat('drink', '#ff7a3a', 'flat', grime=0)
CUP = mat('cup', '#f4f2ea', var=.04, grime=.1); PAPER = mat('paper', '#f7f3e6', var=.04, grime=.15)
LEAF = mat('leaf', '#3f9a4a', var=.16, grime=.2); FLW = [mat('flw%d' % i, c, var=.1, grime=0) for i, c in enumerate(('#ff3a6a', '#ffd23a', '#ffffff', '#c04aff'))]
STEEL = mat('steel', '#a8b0bc', wear='#e8eef4', wearamt=.4, var=.06); LIFT = mat('lift', '#c8ccd4', wear='#ffffff', wearamt=.4, var=.04)
BULB = mat('bulb', '#fff0c4', glow=4); BULBC = mat('bulbc', '#eef6ff', glow=3); REDL = mat('redl', '#ff3a2a', glow=3)
NEONP = mat('neonp', '#ff3ab0', glow=3); NEONC = mat('neonc', '#3ae8ff', glow=3); NEONG = mat('neong', '#ffc83a', glow=3)
HX, D, H = 6.0, 9.0, 3.2
CY0, WT = 1.0, .25

# =============================================================== SHELL: floor, carpet, walls
S.group('shell')
S.box((2 * HX + .5, D + .5, .14), (0, D / 2 + .1, -.07), CONC, bev=0)
S.box((2 * HX + .5, .04, .15), (0, .0, -.07), CUT, bev=.004)
S.box((2 * HX, D, .014), (0, D / 2, .007), CARP, bev=0)
AW = 1.35                                   # navy aisle runner x -AW..AW, from the front to the roulette
S.box((2 * AW, 4.9, .006), (0, 2.45, .017), CARPN, bev=0, seg=1)
for sx in (-1, 1): S.box((.06, 4.9, .007), (sx * (AW - .1), 2.45, .018), CARPG, bev=0, seg=1)
for j in range(17):                           # diamond lattice on the runner
    y = .3 + j * .3
    for sx in (-1, 1): S.box((.09, .09, .004), (sx * .8, y, .02), CARPT if j % 2 else CARPG, bev=0, seg=1, rot=(0, 0, pi / 4))
    S.box((.05, .05, .004), (0, y + .15, .02), CARPP, bev=0, seg=1, rot=(0, 0, pi / 4)) if j % 2 else None
for sx in (-1, 1): S.box((.025, 4.9, .007), (sx * (AW - .22), 2.45, .019), CARPT, bev=0, seg=1)
for j in range(9):                            # gold stars on the runner
    with S.at(0, .35 + j * .55, .021):
        for q in range(4): S.box((.05, .22, .004), (0, 0, 0), CARPG, bev=0, seg=1, rot=(0, 0, q * pi / 4))
        S.cyl(.04, .005, (0, 0, .001), CARPT, seg=12, bev=0)
for i in range(16):                           # crimson carpet: gold medallions, teal leaves, purple dots, dark red diamonds
    for j in range(12):
        x = -HX + .375 + i * .75; y = .375 + j * .75
        if abs(x) < AW + .1 and y < 4.9: continue
        with S.at(x, y, .017, rz=(pi / 4 if (i + j) % 2 else 0)):
            S.box((.3, .3, .004), (0, 0, 0), CARPG, bev=0, seg=1, rot=(0, 0, pi / 4)); S.box((.2, .2, .005), (0, 0, .001), CARPD, bev=0, seg=1, rot=(0, 0, pi / 4))
            S.cyl(.055, .006, (0, 0, .003), CARPG, seg=12, bev=0)
            for q in range(4): S.box((.07, .16, .004), (.24 * math.cos(q * pi / 2), .24 * math.sin(q * pi / 2), 0), CARPT, bev=0, seg=1, rot=(0, 0, q * pi / 2))
        S.cyl(.04, .004, (x + .375, y + .375, .017), CARPP, seg=10, bev=0)
# walls: back, left, right (with an archway to the lifts at y AY0..AY1)
AY0, AY1, AH = 6.9, 8.5, 2.5
S.box((2 * HX + .5, WT, 3.6), (0, D + WT / 2, 1.7), WALL, bev=0)
S.box((WT, D + WT, 3.6), (-HX - WT / 2, D / 2, 1.7), WALL, bev=0)
S.box((WT, AY0, 3.6), (HX + WT / 2, AY0 / 2, 1.7), WALL, bev=0)
S.box((WT, D - AY1 + WT, 3.6), (HX + WT / 2, (AY1 + D + WT) / 2, 1.7), WALL, bev=0)
S.box((WT, AY1 - AY0, 3.6 - AH), (HX + WT / 2, (AY0 + AY1) / 2, (AH + 3.5) / 2), WALL, bev=0)
for sx in (-1, 1): S.box((WT + .02, .03, 3.6), (sx * (HX + WT / 2), -.015, 1.7), CUT, bev=.004)
# dado: red lower panels with gold rails all round
for (sz, loc) in (((2 * HX, .02, .95), (0, D - .01, .48)), ((.02, D, .95), (-HX + .01, D / 2, .48)), ((.02, AY0, .95), (HX - .01, AY0 / 2, .48)), ((.02, D - AY1, .95), (HX - .01, (AY1 + D) / 2, .48))):
    S.box(sz, loc, WALL2, bev=0)
for (sz, loc) in (((2 * HX, .05, .05), (0, D - .03, .97)), ((.05, D, .05), (-HX + .03, D / 2, .97)), ((.05, AY0, .05), (HX - .03, AY0 / 2, .97)), ((.05, D - AY1, .05), (HX - .03, (AY1 + D) / 2, .97)),
                  ((2 * HX, .04, .1), (0, D - .02, .05)), ((.04, D, .1), (-HX + .02, D / 2, .05))):
    S.box(sz, loc, GOLD, bev=.008)
# ceiling slab in section and its dark mirrored underside
S.box((2 * HX + .5, D - CY0 + .3, .18), (0, (D + CY0) / 2 + .15, H + .09), CONC, bev=0)
S.box((2 * HX + .5, .03, .18), (0, CY0 - .015, H + .09), CUT, bev=.004)

# =============================================================== CEILING: gold coffers, mirror panels, cove lights, chandeliers, domes
S.group('ceil')
CXS = [-4.8, -2.4, 0, 2.4, 4.8]; CYS = [2.0, 4.0, 6.0, 8.0]
S.box((2 * HX, D - CY0, .02), (0, (D + CY0) / 2, H - .01), CEIL, bev=0)
for x in CXS:
    for y in CYS:
        w, d = 2.0, 1.62
        S.box((w, d, .01), (x, y, H - .025), MIRR, bev=0, seg=1)
        for q in range(3): S.box((.06 + q * .05, d * .9, .004), (x - .5 + q * .35, y, H - .032), MIRR2, bev=0, seg=1, rot=(0, 0, .35))      # streaks of reflected light
        S.group('glowcove')
        for sy in (-1, 1): S.box((w - .1, .03, .02), (x, y + sy * (d / 2 - .05), H - .2), NEONG if (CXS.index(x) + CYS.index(y)) % 2 else BULB, bev=0, seg=1)
        for sx in (-1, 1): S.box((.03, d - .1, .02), (x + sx * (w / 2 - .05), y, H - .2), NEONG if (CXS.index(x) + CYS.index(y)) % 2 else BULB, bev=0, seg=1)
        S.group('ceil')
for x in [c + 1.2 for c in CXS[:-1]] + [-HX + .1, HX - .1]:      # gold beams between the coffers
    S.box((.4, D - CY0, .24), (x, (D + CY0) / 2, H - .12), GOLD, bev=.012); S.box((.44, D - CY0, .04), (x, (D + CY0) / 2, H - .24), GOLDD, bev=.008)
for y in [c + 1.0 for c in CYS[:-1]] + [CY0 + .1]:
    S.box((2 * HX, .38, .24), (0, y, H - .12), GOLD, bev=.012); S.box((2 * HX, .42, .04), (0, y, H - .24), GOLDD, bev=.008)
S.group('glowdown')
for x in [c + 1.2 for c in CXS[:-1]]:          # downlight cans in the beams
    for y in (1.6, 2.6, 3.6, 4.6, 5.6, 6.6, 7.6, 8.5): S.cyl(.05, .01, (x, y, H - .265), BULB, seg=12, bev=0)
S.group('ceil')
for x in [c + 1.2 for c in CXS[:-1]]:
    for y in (1.6, 2.6, 3.6, 4.6, 5.6, 6.6, 7.6, 8.5): S.cyl(.07, .02, (x, y, H - .255), CHROME, seg=14, bev=.004)
for (x, y) in ((-3.6, 3.0), (3.6, 3.0), (1.2, 7.0), (-3.6, 7.0)):     # security camera domes (black)
    S.cyl(.12, .04, (x, y, H - .26), BLACK, seg=18); S.sph(.1, (x, y, H - .28), mat('dome', '#101018', 'flat', grime=0), seg=16, rot=(pi, 0, 0), half=True)
def chandelier(x, y, s=1.0):
    with S.at(x, y, H - .02, sc=s):
        S.cyl(.12, .04, (0, 0, -.02), GOLD, seg=20); S.pipe([(0, 0, -.03), (0, 0, -.3)], .012, GOLD, seg=6)
        for k, (rr, z, n) in enumerate(((.42, -.38, 18), (.3, -.52, 14), (.17, -.64, 10))):
            S.lathe([(rr, 0), (rr + .02, .03), (rr, .05)], (0, 0, z), GOLD, 28)
            for q in range(n):                    # hanging crystal drops
                a = q * math.tau / n + k * .2; px, py = rr * math.cos(a), rr * math.sin(a)
                S.pipe([(px, py, z), (px, py, z - .07)], .002, CHROME, seg=4); S.sph(.016, (px, py, z - .09), GLASS, sc=(1, 1, 1.6), seg=6)
            S.group('glowchand')
            for q in range(n // 3): a = q * math.tau / (n // 3); S.sph(.025, (rr * math.cos(a), rr * math.sin(a), z + .07), BULB, seg=8)
            S.group('ceil')
        for q in range(6): a = q * pi / 3; S.pipe([(0, 0, -.3), (.42 * math.cos(a), .42 * math.sin(a), -.36)], .008, GOLD, seg=5, fil=.03)
        S.sph(.05, (0, 0, -.74), GLASS, sc=(1, 1, 1.8), seg=10)
for y in (2.0, 4.0, 6.0, 8.0): chandelier(0, y, 1.0 if y < 7 else .8)
for x, y in ((-4.8, 4.0), (4.8, 4.0)): chandelier(x, y, .75)

# =============================================================== SLOT MACHINES: three banks angled toward the camera
S.group('slots')
TITLES = ['COMET\nCASH', 'FIRE\nCHERRY', 'GOLD\nCANYON', 'MOON\nBAR', 'LUCKY\nOWL', 'SUPER\n7s', 'ROCKET\nREELS', 'JUNGLE\nGOLD', 'STAR\nVAULT', 'BIG\nBUFFALO', 'TIKI\nTREASURE', 'ICE\nQUEEN', 'DRAGON\nCOINS', 'WILD\nRUBY']
SCREENS = []
def stool(x, y, rz, k):
    with S.at(x, y, 0, rz=rz):
        S.cyl(.22, .03, (0, 0, .015), CHROME, seg=22, bev=.01); S.cyl(.03, .56, (0, 0, .3), CHROME, seg=12)
        S.lathe([(.22, 0), (.18, .02), (0, .03)], (0, 0, .03), BLACK, 22) if False else None
        S.pipe([(0, 0, .3)] + [(.17 * math.cos(q * pi / 3), .17 * math.sin(q * pi / 3), .3) for q in range(0)], .01, CHROME, seg=6) if False else None
        S.lathe([(.16, 0), (.17, .2), (.16, .22)], (0, 0, .08), CHROME, 22) if False else None
        S.pipe([(.17 * math.cos(q * pi / 12), .17 * math.sin(q * pi / 12), .3) for q in range(24)], .008, CHROME, seg=6, closed=True)   # foot ring
        S.cyl(.2, .1, (0, 0, .62), SEAT[k % 3], seg=24, bev=.04); S.cyl(.21, .02, (0, 0, .565), GOLD, seg=24, bev=.006)
        S.pipe([(-.15, .15, .62), (-.17, .17, .85)], .012, CHROME, seg=6); S.pipe([(.15, .15, .62), (.17, .17, .85)], .012, CHROME, seg=6)
        with S.at(0, .19, .9, rx=-.15): S.box((.4, .06, .16), (0, 0, 0), SEAT[k % 3], bev=.03, seg=3)
def slot(tag, bank, k, title):
    """one video slot machine in the bank's frame: front toward local -y, centre of its footprint at the origin"""
    W, Dp = .66, .6; col = CABS[k % 6]
    S.box((W, Dp, .1), (0, 0, .05), BLACK, bev=.01); S.box((W + .005, .02, .08), (0, -Dp / 2 - .005, .05), CHROME, bev=.004)
    S.box((W, Dp, .72), (0, 0, .46), col, bev=.02)
    S.box((W - .12, .012, .42), (0, -Dp / 2 - .004, .46), ARTS[k % 6], bev=.004)                           # belly art
    S.cyl(.11, .012, (0, -Dp / 2 - .012, .5), ART2[k % 6], 'y', 22, bev=.003); S.text(('7', '$', 'X', 'W', '*', '7')[k % 6], .13, (0, -Dp / 2 - .02, .495), INK, font='impact')
    for q in range(5): S.box((.05, .006, .05), (-.24 + q * .12, -Dp / 2 - .012, .29), ART2[(k + 1) % 6], bev=0, seg=1, rot=(0, pi / 4, 0))
    for sx in (-1, 1): S.box((.02, .02, 1.5), (sx * (W / 2 + .004), -Dp / 2 + .01, .85), CHROME, bev=.006)
    with S.at(0, -Dp / 2 + .02, .86, rx=.22):                    # button deck, sloping toward the player
        S.box((W + .03, .34, .07), (0, -.08, 0), BLACK, bev=.015); S.box((W + .04, .03, .075), (0, -.25, 0), CHROME, bev=.008)
        S.box((.2, .1, .006), (.17, -.08, .037), mat('deckp', '#2a2c36', 'flat', grime=0), bev=0, seg=1)
        S.group('glowbtn' + bank)
        for q in range(5): S.box((.07, .045, .016), (-.25 + q * .085, -.17, .04), (NEONC, BULB, NEONC, NEONG, REDL)[q], bev=.006)
        S.box((.13, .07, .02), (.17, -.17, .042), REDL, bev=.008)                     # big SPIN button
        S.group('slots')
        S.text('SPIN', .025, (.17, -.17, .054), WHITE, rot=(0, 0, 0), font='din')
    S.box((W, .44, .7), (0, .06, 1.26), BLACK, bev=.02)                                 # screen housing
    for sx in (-1, 1): S.box((.03, .44, .7), (sx * (W / 2 - .01), .06, 1.26), col, bev=.01)
    with S.at(0, -.17, 1.27, rx=-.12):
        S.box((.6, .03, .56), (0, 0, 0), PLAS, bev=.01)
        S.box((.54, .006, .48), (0, -.016, 0), SCRD, bev=0, seg=1)
        S.group('glowscr' + tag); S.box((.52, .004, .46), (0, -.021, 0), SCRW, bev=0, seg=1); S.group('slots')
        mark('screen_' + tag, (0, -.024, 0), (0, -1, 0), '0.52 w x 0.46 h, tilted back 7 deg')
        SCREENS.append(tag)
    with S.at(.21, -.2, .98):                                    # ticket printer + bill acceptor + player-card reader
        S.box((.16, .03, .05), (0, 0, 0), BLACK, bev=.006); S.box((.1, .01, .008), (0, -.016, .005), INK, bev=0, seg=1)
    with S.at(-.21, -.2, .98):
        S.box((.14, .03, .05), (0, 0, 0), DALU, bev=.006); S.box((.04, .01, .005), (-.03, -.016, .008), INK, bev=0, seg=1)
        S.box((.05, .006, .025), (.035, -.016, 0), mat('lcdb', '#2a6ad8', 'flat', grime=0), bev=0, seg=1)
    S.box((W - .02, .34, .44), (0, .12, 1.83), col, bev=.02)                           # topper
    S.box((W - .1, .012, .32), (0, -.055, 1.83), ARTS[(k + 2) % 6], bev=.004)
    S.text(title, .1, (0, -.064, 1.84), ART2[(k + 3) % 6] if ART2[(k + 3) % 6] is not ARTS[(k + 2) % 6] else WHITE, font='impact', line=.9)
    S.box((W - .06, .26, .12), (0, .14, 2.09), col, bev=.03, taper=.7)
    S.group('glowtop' + bank)
    for sz, loc in (((W - .06, .02, .02), (0, -.065, 2.0)), ((W - .06, .02, .02), (0, -.065, 1.66)), ((.02, .02, .34), (-(W / 2 - .04), -.065, 1.83)), ((.02, .02, .34), ((W / 2 - .04), -.065, 1.83))):
        S.box(sz, loc, (NEONP, NEONC, NEONG)[k % 3], bev=0, seg=1)
    for sx in (-1, 1): S.box((.012, .012, 1.4), (sx * (W / 2 + .016), -Dp / 2 + .01, .85), (NEONC, NEONP, NEONG)[k % 3], bev=0, seg=1)     # edge lights
    S.group('glowcandle' + bank)
    S.cyl(.035, .12, (W / 2 - .1, .22, 2.24), REDL, seg=12, bev=.004); S.cyl(.035, .12, (W / 2 - .1, .22, 2.36), BULBC, seg=12, bev=.004)
    S.group('slots')
    S.cyl(.04, .02, (W / 2 - .1, .22, 2.17), CHROME, seg=12); S.sph(.035, (W / 2 - .1, .22, 2.43), CHROME, seg=10, half=True)
BANKS = [('A', (-3.55, 2.05), face(.38, -1), 5), ('B', (3.55, 2.05), face(-.38, -1), 5), ('C', (4.15, 6.05), face(-.62, -1), 4)]
kk = 0; STOOLS = []
for bank, (bx, by), rz, n in BANKS:
    with S.at(bx, by, 0, rz=rz):
        L = n * .7
        S.box((L + .2, .1, 1.9), (0, .36, .95), PANL, bev=.01)                                 # back panel of the bank
        S.box((L + .3, .14, .12), (0, .36, 1.96), GOLD, bev=.01)
        for i in range(n):
            lx = (i - (n - 1) / 2) * .7
            with S.at(lx, 0, 0): slot(f'{bank}{i + 1}', bank, kk, TITLES[kk % len(TITLES)])
            st = (lx + J(.03), -.78 + J(.03)); stool(st[0], st[1], J(.3), kk)
            with S.at(*st, 0): mark(f'stool_{bank}{i + 1}', (0, 0, .67), (0, 1, 0), 'seat top y 0.67; a sitter faces the machine')
            if kk % 3 == 1:     # drink + coin cup on the ledge of some machines
                with S.at(lx - .24, -.32, .9):
                    S.lathe([(0, 0), (.03, 0), (.03, .005), (.005, .01), (.005, .08), (.045, .14), (0, .14)], (0, 0, 0), GLASS, 14); S.cyl(.035, .03, (0, 0, .12), DRINK, seg=12, bev=0)
            if kk % 4 == 2:
                with S.at(lx + .26, -.36, .9): S.lathe([(0, 0), (.035, 0), (.045, .11), (0, .11)], (0, 0, 0), CUP, 14); S.cyl(.04, .01, (0, 0, .1), GOLD, seg=12, bev=0)
            kk += 1
        for sx in (-1, 1):                                      # end caps: tall gold columns with a SLOTS fin
            with S.at(sx * (L / 2 + .14), .05, 0):
                S.box((.16, .7, 2.3), (0, 0, 1.15), GOLD, bev=.02); S.box((.12, .72, .1), (0, 0, 2.35), GOLDD, bev=.01)
                S.box((.17, .5, .9), (0, -.02, 1.5), WALL2, bev=.01)
                S.text('SLOTS', .1, (sx * .09, -.02, 1.5), WHITE, rot=((pi / 2, 0, pi / 2) if sx > 0 else (pi / 2, 0, -pi / 2)), font='impact') if False else None
                S.text('S\nL\nO\nT\nS', .13, (0, -.37, 1.5), WHITE, font='impact', line=.82)
                S.group('glowtop' + bank); S.box((.02, .02, 2.1), (0, -.36, 1.1), NEONP, bev=0, seg=1); S.group('slots')
        mark(f'bank_{bank}', (0, -.3, 0), (0, -1, 0), f'{n} machines, 0.70 apart; machine fronts face this way')

# =============================================================== PROPS: pillars, ATM, tables, ropes, flowers, bins
S.group('props')
PIL = [(-2.7, 4.95), (2.7, 4.95), (-2.7, 7.7), (2.7, 7.7)]
for (x, y) in PIL:
    with S.at(x, y, 0):
        S.box((.7, .7, H), (0, 0, H / 2), GOLD, bev=.02)
        for q in range(4):
            with S.at(0, 0, 0, rz=q * pi / 2):
                S.box((.46, .012, 1.5), (0, -.356, 1.65), WALL2, bev=.004); S.box((.34, .014, 1.3), (0, -.358, 1.65), mat('pilm', '#3a4a90', 'flat', grime=0), bev=0, seg=1)
                S.box((.04, .015, 1.2), (-.1, -.36, 1.65), MIRR2, bev=0, seg=1, rot=(0, .3, 0))
                S.group('glowpil'); S.box((.4, .015, .02), (0, -.37, 2.5), BULB, bev=0, seg=1); S.group('props')
        S.box((.82, .82, .16), (0, 0, .08), GOLDD, bev=.02); S.box((.8, .8, .12), (0, 0, 2.85), GOLDD, bev=.02); S.box((.86, .86, .05), (0, 0, 2.94), GOLD, bev=.01)
        S.box((.78, .78, .04), (0, 0, .97), GOLDD, bev=.01)
# ATM against the front of the front-right pillar
ATX, ATY = 2.7, 4.95 - .35 - .3
with S.at(ATX, ATY, 0):
    S.box((.62, .56, 1.55), (0, .02, .775), mat('atm', '#2a3a6a', wear='#7a8ac0', wearamt=.35, var=.05), bev=.02)
    S.box((.64, .58, .06), (0, .02, .03), BLACK, bev=.01)
    S.box((.66, .5, .28), (0, .04, 1.69), mat('atmh', '#e8b032', wear='#fff0a0', wearamt=.4), bev=.02)
    S.text('CASH', .14, (0, -.215, 1.69), INK, font='impact', sp=1.1)
    S.group('glowatm'); S.box((.6, .01, .02), (0, -.215, 1.565), NEONG, bev=0, seg=1); S.group('props')
    S.box((.52, .14, .12), (0, -.3, 1.0), PLAS, bev=.02)                       # keypad shelf
    with S.at(0, -.3, 1.06, rx=.3):
        S.box((.5, .16, .02), (0, 0, 0), DALU, bev=.006)
        for i in range(3):
            for j in range(4): S.box((.035, .028, .012), (-.1 + i * .045, -.05 + j * .033, .012), (STEEL if j else STEEL), bev=.003, seg=1)
        for q, c in enumerate((REDP, mat('yelp', '#f2c21e', 'flat', grime=0), GRNP)): S.box((.05, .028, .012), (.1, -.05 + q * .045, .012), c, bev=.003, seg=1)
    with S.at(0, -.255, 1.3, rx=-.25):
        S.box((.44, .05, .32), (0, 0, 0), BLACK, bev=.01)
        S.group('glowscrATM'); S.box((.34, .004, .25), (0, -.027, 0), SCRW, bev=0, seg=1); S.group('props')
        mark('atm_screen', (0, -.03, 0), (0, -1, 0), '0.34 w x 0.25 h, tilted back 14 deg')
    with S.at(.19, -.26, 1.12):   # card slot with a glow ring
        S.box((.08, .03, .04), (0, 0, 0), PLAS, bev=.006); S.box((.06, .01, .006), (0, -.016, 0), INK, bev=0, seg=1)
        S.group('glowatm'); S.box((.07, .005, .004), (0, -.017, .012), NEONC, bev=0, seg=1); S.group('props')
    S.box((.3, .04, .05), (0, -.24, .82), PLAS, bev=.008); S.box((.26, .01, .012), (0, -.262, .82), INK, bev=0, seg=1)        # cash slot
    S.box((.12, .02, .05), (0, -.255, .7), DALU, bev=.004)
    mark('atm', (0, -.3, 0), (0, -1, 0), 'kiosk 0.62 w x 1.83 h; a user stands about 0.45 in front')
    mark('atm_stand', (0, -.75, 0), (0, 1, 0), 'stand here facing the ATM')
# roulette table
def chipstack(x, y, z, n, k):
    for q in range(n): S.cyl(.02, .007, (x + J(.002), y + J(.002), z + .004 + q * .0075), CHIPS[(k + (q // 4)) % 7], seg=14, bev=.002)
RX, RY = .3, 6.1
with S.at(RX, RY, 0):
    S.box((2.5, 1.2, .1), (0, 0, .8), WOOD, bev=.04); S.box((2.36, 1.06, .02), (0, 0, .855), FELT, bev=.004)
    S.pipe([(-1.25, -.6, .87), (1.25, -.6, .87), (1.25, .6, .87), (-1.25, .6, .87)], .04, LEATH, seg=8, fil=.15, closed=True)
    for sx in (-1, 1):
        for sy in (-1, 1): S.box((.12, .12, .75), (sx * 1.0, sy * .42, .375), WOOD, bev=.02)
    S.box((2.2, .9, .3), (0, 0, .6), WOOD, bev=.02)
    with S.at(.25, 0, .866):                 # number layout: 0 then 12 x 3 numbers, outside bets
        S.box((.12, .42, .002), (-.95, 0, 0), GRNP, bev=0, seg=1)
        for i in range(12):
            for j in range(3):
                n = i * 3 + j + 1; red = n in (1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36)
                S.box((.1, .13, .002), (-.83 + i * .105, -.14 + j * .14, 0), REDP if red else BLKP, bev=0, seg=1)
                S.text(str(n), .04, (-.83 + i * .105, -.14 + j * .14, .002), WHP, rot=(0, 0, pi / 2), font='din')
        for q in range(3): S.box((.41, .09, .002), (-.67 + q * .42, -.3, 0), FELT, bev=0, seg=1); S.pipe([(-.88 + q * .42, -.345, .001), (-.46 + q * .42, -.345, .001)], .002, WHP, seg=4)
        S.pipe([(-1.01, -.355, .002), (.45, -.355, .002), (.45, .22, .002), (-1.01, .22, .002)], .003, WHP, seg=4, closed=True, fil=0)
    with S.at(-.95, 0, .87):                 # the wheel
        S.lathe([(0, 0), (.32, 0), (.34, .06), (.3, .08), (.2, .05), (0, .05)], (0, 0, 0), WOOD, 36)
        for q in range(37): a = q * math.tau / 37; S.box((.04, .03, .006), (.24 * math.cos(a), .24 * math.sin(a), .055), (GRNP if q == 0 else (REDP if q % 2 else BLKP)), bev=0, seg=1, rot=(0, 0, a))
        S.cyl(.16, .02, (0, 0, .06), GOLDD, seg=24, bev=.004); S.cyl(.03, .12, (0, 0, .12), CHROME, seg=12); S.sph(.04, (0, 0, .18), CHROME, seg=10)
        for q in range(4): a = q * pi / 2; S.pipe([(0, 0, .16), (.09 * math.cos(a), .09 * math.sin(a), .16)], .008, CHROME, seg=5); S.sph(.015, (.1 * math.cos(a), .1 * math.sin(a), .16), CHROME, seg=8)
        S.sph(.011, (.27, .05, .06), WHITE, seg=8)
    for q in range(7): chipstack(-.3 + q * .22 + J(.03), -.1 + J(.25), .866, r.randint(3, 9), q)
    with S.at(.95, .38, .866):               # chip rack by the dealer
        S.box((.4, .16, .05), (0, 0, .025), WOOD, bev=.006)
        for q in range(6): S.cyl(.019, .3, (-.0, -.06 + q * .024, .045), CHIPS[q], 'x', 12, bev=.002)
    with S.at(1.0, -.42, .866):              # table limit sign: invented
        S.box((.18, .02, .12), (0, 0, .06), BRASS, bev=.004, rot=(-.3, 0, 0)); S.box((.15, .005, .09), (0, -.012, .062), BLKP, bev=0, seg=1, rot=(-.3, 0, 0))
        S.text('MIN 10\nMAX 500', .022, (0, -.03, .065), NEONG if False else GOLD, rot=(pi / 2 - .3, 0, 0), font='din', line=.95)
    mark('roulette', (0, 0, .87), note='table 2.5 (x) x 1.2, felt top y 0.87; wheel at the left end; dealer on the far (-z) side')
    for q, lx in enumerate((-.4, .3, 1.0)): stool(lx, -.95, J(.3) + pi, q)
mark('dealer_roulette', (RX - .2, RY + .85, 0), (0, -1, 0), 'stand spot for the dealer behind the table, facing the camera')
# card table (half moon) with chairs, back left
with S.at(-4.0, 6.4, 0, rz=.25):
    S.lathe([(0, 0), (1.0, 0), (1.0, .06), (0, .06)], (0, 0, .76), WOOD, 40, a0=pi, a1=2 * pi)
    S.lathe([(0, 0), (.96, 0), (.96, .01), (0, .01)], (0, 0, .82), FELTB, 40, a0=pi, a1=2 * pi)
    S.pipe([(1.0 * math.cos(a), 1.0 * math.sin(a), .83) for a in [pi + q * pi / 30 for q in range(31)]], .04, LEATH, seg=8)
    S.box((2.0, .1, .08), (0, .02, .79), WOOD, bev=.01)
    S.cyl(.1, .74, (0, -.3, .37), WOOD, seg=16)
    S.cyl(.45, .03, (0, -.3, .015), BLACK, seg=24)
    for q in range(5):
        a = pi + .35 + q * (pi - .7) / 4; px, py = .7 * math.cos(a), .7 * math.sin(a)
        S.pipe([(px + .06 * math.cos(t), py + .06 * math.sin(t), .831) for t in [z * math.tau / 20 for z in range(20)]], .004, GOLD, seg=4, closed=True, fil=0)
        chipstack(px, py, .83, r.randint(2, 6), q)
        for c in range(2): S.box((.06, .09, .002), (px * .78 + c * .03 - .015, py * .78 + J(.01), .832 + c * .002), WHP, bev=0, seg=1, rot=(0, 0, a + J(.2)))
        cx, cy = 1.35 * math.cos(a), 1.35 * math.sin(a)
        with S.at(cx, cy, 0, rz=a + pi / 2):          # chair, sitter faces the table
            S.cyl(.2, .1, (0, 0, .55), SEAT[(q + 1) % 3], seg=20, bev=.04)
            for t in range(4): u = t * pi / 2 + pi / 4; S.pipe([(.13 * math.cos(u), .13 * math.sin(u), .5), (.17 * math.cos(u), .17 * math.sin(u), 0)], .012, GOLD, seg=6)
            S.box((.38, .06, .45), (0, .2, .85), SEAT[(q + 1) % 3], bev=.03, seg=3); S.box((.4, .04, .04), (0, .22, 1.08), GOLD, bev=.01)
    with S.at(0, .05, .83):
        S.box((.5, .16, .06), (0, -.0, .03), WOOD, bev=.006)
        for q in range(7): S.cyl(.019, .14, (-.18 + q * .06, -.0, .07), CHIPS[q], 'y', 12, bev=.002)
        S.box((.14, .26, .1), (.42, -.1, .05), PLAS, bev=.01)        # card shoe
    mark('card_table', (0, -.3, .83), note='half-moon blackjack table, felt top y 0.83; dealer stands at the straight edge (back)')
    mark('dealer_cards', (0, .4, 0), (0, -1, 0), 'dealer stand spot')
# velvet rope queue in front of the cashier
def stanchion(x, y):
    with S.at(x, y, 0):
        S.lathe([(.16, 0), (.15, .03), (.04, .05), (0, .05)], (0, 0, 0), BRASS, 20); S.cyl(.022, .9, (0, 0, .5), BRASS, seg=12); S.sph(.04, (0, 0, .97), BRASS, seg=12)
QY = 7.75
STN = [(-3.0, QY), (-2.0, QY), (-1.0, QY), (0, QY), (1.0, QY)]
for x, y in STN: stanchion(x, y)
for (a, b) in zip(STN, STN[1:]):
    pts = [(a[0] + (b[0] - a[0]) * t, a[1], .9 - .22 * math.sin(t * pi)) for t in [q / 8 for q in range(9)]]; S.pipe(pts, .02, ROPE, seg=8, fil=.05)
for x in (-.7, 2.3): stanchion(x, 5.0)
S.pipe([(-.7 + 3 * t, 5.0, .9 - .3 * math.sin(t * pi)) for t in [q / 12 for q in range(13)]], .02, ROPE, seg=8, fil=.05) if False else None
# flowers in a big urn by the cage, bins, dropped tickets
def urn(x, y, s=1.0):
    with S.at(x, y, 0, sc=s):
        S.lathe([(0, 0), (.18, 0), (.2, .05), (.12, .2), (.25, .6), (.3, .75), (.26, .78), (0, .76)], (0, 0, 0), GOLD, 24)
        for q in range(26):
            a = q * 2.4; rr = .05 + .2 * (q / 26); h_ = .9 + .5 * (1 - q / 26) + J(.06); p = (rr * math.cos(a), rr * math.sin(a), h_)
            S.pipe([(0, 0, .75), (p[0] * .6, p[1] * .6, h_ - .2), p], .006, LEAF, seg=5, fil=.1)
            S.sph(.05, p, FLW[q % 4], seg=8, sc=(1, 1, .7))
            with S.at(*p, rz=a, ry=.8): S.grid(lambda u, v: ((u - .5) * .07 * math.sin(v * pi), v * .16, 0), 2, 4, LEAF)
urn(1.9, 8.55); urn(-4.7, 8.5, .9)
for (x, y) in ((-1.55, 3.3), (1.6, 5.3), (-1.6, 5.2)):
    with S.at(x, y, 0):
        S.lathe([(0, 0), (.15, 0), (.17, .7), (.19, .72), (.16, .74), (0, .74)], (0, 0, 0), BRASS, 18); S.cyl(.14, .01, (0, 0, .745), mat('sand', '#e8dcc0', 'concrete', var=.1), seg=16, bev=0)
for q in range(6): S.box((.07, .16, .002), (r.uniform(-4, 4), r.uniform(.4, 5.5), .022), PAPER, bev=0, seg=1, rot=(0, 0, J(pi)))

# =============================================================== WALLS: cashier cage, JACKPOT marquee + board, PLAY sign, lifts archway
S.group('back')
CG0, CG1 = -3.4, 1.2
with S.at(0, D, 0):
    S.box((CG1 - CG0, .7, 1.1), ((CG0 + CG1) / 2, -.45, .55), WOODL, bev=.02)                        # counter
    S.box((CG1 - CG0 + .1, .8, .06), ((CG0 + CG1) / 2, -.45, 1.12), mat('marb', '#f0e8e0', wear='#ffffff', wearamt=.3, var=.08), bev=.01)
    for q in range(int((CG1 - CG0) / .4)): S.box((.3, .01, .8), (CG0 + .2 + q * .4, -.805, .55), WOOD, bev=.004)
    S.box((CG1 - CG0, .06, .1), ((CG0 + CG1) / 2, -.78, .05), GOLD, bev=.008)
    for q in range(int((CG1 - CG0) / .09) + 1):                          # brass bars from counter to the header
        x = CG0 + q * .09
        if any(abs(x - w) < .3 for w in (-2.5, -1.1, .3)): S.cyl(.008, .5, (x, -.75, 2.3), BRASS, seg=6); continue
        S.cyl(.008, 1.25, (x, -.75, 1.78), BRASS, seg=6)
    for w in (-2.5, -1.1, .3):                                             # teller windows: arched openings with a brass frame, slot under
        S.pipe([(w - .28, -.75, 1.15), (w - .28, -.75, 1.85)] + [(w + .28 * math.cos(pi - a), -.75, 1.85 + .2 * math.sin(pi - a)) for a in [q * pi / 10 for q in range(11)]] + [(w + .28, -.75, 1.15)], .018, BRASS, seg=6, fil=0)
        S.box((.3, .05, .04), (w, -.82, 1.17), BRASS, bev=.006)
        S.box((.5, .1, .3), (w, -.15, 1.32), mat('tlr', '#30323c', var=.05), bev=.01)          # teller's screen behind
        S.box((.1, .02, .16), (w + .2, -.3, 1.26), DALU, bev=.004)
    S.box((CG1 - CG0 + .2, .9, .4), ((CG0 + CG1) / 2, -.45, 2.85), WOOD, bev=.02)               # header with the CASHIER sign
    S.box((CG1 - CG0 + .24, .05, .06), ((CG0 + CG1) / 2, -.92, 2.66), GOLD, bev=.01)
    S.box((2.2, .02, .3), ((CG0 + CG1) / 2, -.91, 2.86), WALL2, bev=.006)
    S.text('CASHIER', .2, ((CG0 + CG1) / 2, -.93, 2.86), GOLD, font='impact', sp=1.15)
    S.group('glowcage'); S.box((2.15, .01, .02), ((CG0 + CG1) / 2, -.93, 3.02), NEONG, bev=0, seg=1); S.box((2.15, .01, .02), ((CG0 + CG1) / 2, -.93, 2.7), NEONG, bev=0, seg=1); S.group('back')
    for q in range(10):                                                    # back room shelves with cash trays
        S.box((.5, .3, .02), (CG0 + .3 + (q % 5) * .9, -.15, 1.6 + (q // 5) * .35), WOODL, bev=.004)
        S.box((.3, .2, .06), (CG0 + .3 + (q % 5) * .9, -.15, 1.64 + (q // 5) * .35), mat('tray', '#2ec05a', var=.05), bev=.006)
    mark('cashier', ((CG0 + CG1) / 2, -.8, 1.15), (0, -1, 0), 'counter top y 1.15, front face z -8.2; windows at x -2.5, -1.1, 0.3')
LX = -HX
with S.at(LX, 5.4, 0):                                                    # JACKPOT marquee + progressive board (left wall)
    S.box((.08, 3.6, .9), (.04, 0, 2.55), WALL2, bev=.01); S.box((.1, 3.7, .05), (.05, 0, 3.02), GOLD, bev=.01); S.box((.1, 3.7, .05), (.05, 0, 2.08), GOLD, bev=.01)
    S.text('JACKPOT', .55, (.09, 0, 2.55), GOLD, rot=ROTL, font='impact', sp=1.05)
    S.group('glowmarq')
    for q in range(26): S.sph(.025, (.1, -1.75 + q * .14, 2.98), BULB, seg=8); S.sph(.025, (.1, -1.75 + q * .14, 2.12), BULB, seg=8)
    S.group('back')
    S.box((.06, 2.6, .62), (.03, 0, 1.6), BLACK, bev=.01)
    S.group('glowscrJP'); S.box((.004, 2.48, .5), (.062, 0, 1.6), SCRW, bev=0, seg=1); S.group('back')
    mark('jackpot_board', (.066, 0, 1.6), (1, 0, 0), '2.48 w x 0.50 h, plain white plate for the progressive meter digits')
    S.text('PROGRESSIVE', .07, (.07, 0, 1.97), WHITE, rot=ROTL, font='din')
with S.at(LX, 1.9, 0):                                                    # wall art panels with gold frames at the front left
    S.box((.05, 1.4, 1.2), (.025, 0, 1.8), GOLD, bev=.01); S.box((.06, 1.3, 1.1), (.03, 0, 1.8), mat('pnl', '#1a8ad0', 'flat', grime=0), bev=0)
    for q in range(5): S.cyl(.12 + q * .02, .01, (.065, -.4 + q * .2, 1.8 + .25 * math.sin(q)), ARTS[q], 'x', 18, bev=0)
S.group('signs')
with S.at(3.9, 5.3, 2.75):                                                # hanging PLAY sign over bank C (double sided)
    for sx in (-1, 1): S.pipe([(sx * .6, 0, .1), (sx * .6, 0, H - 2.75)], .006, CHROME, seg=4)
    S.box((1.5, .14, .5), (0, 0, 0), PANL, bev=.02); S.box((1.56, .16, .04), (0, 0, .25), GOLD, bev=.01); S.box((1.56, .16, .04), (0, 0, -.25), GOLD, bev=.01)
    S.text('PLAY', .32, (0, -.075, 0), NEONG if False else GOLD, font='impact', sp=1.1)
    S.group('glowsign'); S.box((1.42, .01, .02), (0, -.08, .19), NEONP, bev=0, seg=1); S.box((1.42, .01, .02), (0, -.08, -.19), NEONP, bev=0, seg=1); S.group('signs')
    mark('play_sign', (0, -.08, 0), (0, -1, 0))
with S.at(-3.55, 2.6, 2.75):                                              # hanging SLOTS sign over bank A
    for sx in (-1, 1): S.pipe([(sx * .5, 0, .1), (sx * .5, 0, H - 2.75)], .006, CHROME, seg=4)
    S.box((1.3, .12, .4), (0, 0, 0), WALL2, bev=.02); S.box((1.36, .14, .04), (0, 0, .2), GOLD, bev=.01); S.box((1.36, .14, .04), (0, 0, -.2), GOLD, bev=.01)
    S.text('HIT IT BIG', .17, (0, -.065, 0), WHITE, font='impact')
    S.group('glowsign'); [S.sph(.018, (-.6 + q * .1, -.07, .15), BULB, seg=6) for q in range(13)]; S.group('signs')
S.group('back')
with S.at(HX, (AY0 + AY1) / 2, 0):                                        # archway to the HOTEL TOWERS lifts (right wall)
    for sy in (-1, 1): S.box((.3, .14, AH), (-.05, sy * ((AY1 - AY0) / 2 + .07), AH / 2), GOLD, bev=.02)
    S.box((.3, AY1 - AY0 + .28, .16), (-.05, 0, AH + .08), GOLD, bev=.02)
    S.box((.06, 1.6, .3), (-.2, 0, AH + .32), PANL, bev=.01); S.text('HOTEL TOWERS  >', .12, (-.235, 0, AH + .32), GOLD, rot=ROTR, font='impact')
    S.group('glowsign'); S.box((.01, 1.5, .02), (-.235, 0, AH + .47), NEONC, bev=0, seg=1); S.group('back')
    LD = 2.2
    S.box((LD, AY1 - AY0, .02), (LD / 2, 0, .01), mat('lmarb', '#e8dcc8', wear='#ffffff', wearamt=.3, var=.1), bev=0)
    S.box((LD, AY1 - AY0, .02), (LD / 2, 0, AH - .01), mat('lceil', '#f4ecd8', var=.04), bev=0)
    S.box((.2, AY1 - AY0 + .4, AH + .2), (LD + .1, 0, AH / 2), mat('lwall', '#e8c88a', wear='#fff0c0', wearamt=.3, var=.05), bev=0)
    for sy in (-1, 1): S.box((LD, .2, AH + .2), (LD / 2, sy * ((AY1 - AY0) / 2 + .1), AH / 2), mat('lwall', '#e8c88a'), bev=0)
    for q, ly in enumerate((-.42, .42)):                                  # two lift doors
        S.box((.05, .74, 2.12), (LD - .03, ly, 1.06), GOLD, bev=.01); S.box((.03, .64, 2.05), (LD - .05, ly, 1.03), LIFT, bev=.004)
        S.box((.032, .006, 2.05), (LD - .052, ly, 1.03), DALU, bev=0, seg=1)
        S.box((.03, .3, .08), (LD - .06, ly, 2.25), BLACK, bev=.006); S.group('glowlift'); S.text(('12', '3')[q], .05, (LD - .08, ly, 2.25), REDL, rot=ROTR, font='din'); S.group('back')
        S.box((.03, .06, .12), (LD - .06, ly + .42 * (1 if ly < 0 else -1) * 0 + (.38 if ly < 0 else -.38), 1.15), BRASS, bev=.006) if q == 0 else None
    S.group('glowlift'); S.box((1.2, .5, .015), (LD / 2, 0, AH - .025), BULB, bev=0); S.group('back')
    S.box((1.6, 1.0, .006), (LD / 2 + .1, 0, .023), CARPN, bev=0, seg=1); S.box((1.4, .8, .007), (LD / 2 + .1, 0, .024), CARP, bev=0, seg=1)
    for q in range(3): S.box((.16, .16, .004), (LD / 2 - .4 + q * .5, 0, .028), CARPG, bev=0, seg=1, rot=(0, 0, pi / 4))
    S.box((.04, .1, .18), (LD - .06, 0, 1.15), BRASS, bev=.008); S.group('glowlift'); S.cyl(.014, .01, (LD - .085, 0, 1.19), BULB, 'x', 10, bev=0); S.cyl(.014, .01, (LD - .085, 0, 1.11), BULB, 'x', 10, bev=0); S.group('back')
    for sy in (-1, 1):
        with S.at(LD / 2 + .2, sy * ((AY1 - AY0) / 2 - .01), 0):          # side walls: framed art over a console table with flowers, sconces
            S.box((.8, .03, .6), (0, 0, 1.65), GOLD, bev=.01); S.box((.7, .035, .5), (0, 0, 1.65), ARTS[(sy + 1) % 6], bev=0, seg=1)
            for q in range(4): S.cyl(.05 + q * .02, .01, (-.2 + q * .14, -sy * .02, 1.6 + .1 * math.sin(q * 2)), ART2[q], 'y', 16, bev=0)
            S.box((.9, .32, .04), (0, -sy * .17, .78), WOODL, bev=.01)
            for sx in (-1, 1): S.box((.04, .04, .76), (sx * .4, -sy * .3, .38), GOLD, bev=.008)
            for sx in (-1, 1):
                S.box((.08, .05, .14), (sx * .62, -sy * .03, 1.75), GOLD, bev=.01)
                S.group('glowlift'); S.lathe([(.05, 0), (.07, .14), (0, .15)], (sx * .62, -sy * .08, 1.8), BULB, 14); S.group('back')
    urn(HX + LD / 2 + .2, (AY0 + AY1) / 2 - .62, .6) if False else None
    mark('arch', (-.05, 0, 0), (-1, 0, 0), f'opening z {-AY1}..{-AY0}, {AH} h; lift lobby behind to x {HX + LD}')

# =============================================================== LIGHT
world('#4a3a8a', .35)
area((-2.0, -7.0, 5.0), (0, 3.0, 1.1), 3.0, 900, '#fff0dc'); area((6.0, -4.0, 3.0), (0, 3.0, 1.2), 2.6, 260, '#ff8ad8'); area((-6.0, -3.5, 2.8), (0, 3.0, 1.2), 2.4, 230, '#7ad8ff')
for x in (-3.6, 3.6, 0):
    for y in (2.2, 4.4, 6.4): area((x, y, H - .35), (x, y, 0), 1.4, 60, '#fff0d4')
area((-.95 + RX, RY, 2.4), (RX, RY, .8), 1.2, 50, '#fff4e0')
area((-1.1, D - 1.6, 2.6), (-1.1, D - .4, 1.0), 2.0, 60, '#ffe4b0')
area((HX + 1.1, (AY0 + AY1) / 2, AH - .1), (HX + 1.1, (AY0 + AY1) / 2, 0), 1.0, 60, '#fff0d0')
area((0, 4.5, H + 2.0), (0, 4.5, H), 6, 200, '#fff4e4')
VIEWS = {'wide': ((0, -1.4, 1.7), (0, 4.5, 1.5), 5.0), 'front': ((0, -9.0, 2.0), (0, 4.0, 1.4), 6.4), 'high': ((0, -9.0, 6.0), (0, 4.0, .6), 11.0),
         'bankA': ((-.5, -.9, 1.45), (-3.5, 2.0, 1.25), 3.4), 'screens': ((-1.7, .5, 1.35), (-2.95, 1.75, 1.3), 1.3),
         'atm': ((.9, 2.75, 1.5), (ATX, ATY, 1.2), 1.7), 'cage': ((-.6, 3.2, 1.6), (-1.1, D, 1.6), 4.6),
         'table': ((-1.2, 3.0, 1.6), (RX, RY, .9), 3.2), 'arch': ((3.6, 7.95, 1.5), (HX + 1.5, 7.7, 1.3), 3.0), 'bankB': ((.6, -.9, 1.45), (3.5, 2.0, 1.25), 3.4),
         'stool': ((-2.0, .4, 1.1), (-2.6, 1.6, 1.0), 1.6)}
ATLAS = {'a': ['shell', 'ceil'], 'b': ['back', 'signs'], 'c': ['slots'], 'd': ['props']}
SMALL_ATLAS = ()
EYES = [(x, y, z) for x in (-4.5, -2.2, 0, 2.2, 4.5) for y in (-11, -6, -2.5) for z in (.6, 1.4, 2.4, 6.0)] + \
       [(x, y, z) for x in (-1.0, 0, 1.0) for y in (.0, 1.5, 3.0, 4.5) for z in (.9, 1.5, 2.1)] + \
       [(x, y, z) for x in (-2.0, -.8, .8, 2.0) for y in (.4, 1.2) for z in (1.0, 1.4, 1.9)] + \
       [(x, y, z) for x in (-5.2, -3.6, 3.6, 5.2) for y in (3.4, 5.0, 7.0) for z in (1.0, 1.7)] + \
       [(x, y, z) for x in (-2.2, -.6, 1.2) for y in (5.2, 7.0, 8.0) for z in (1.0, 1.6)] + \
       [(.9, 2.75, 1.5), (2.2, 3.5, 1.5), (3.2, 3.5, 1.5), (3.6, 7.95, 1.5), (4.5, 7.7, 1.5), (5.5, 7.7, 1.4), (-1.7, .5, 1.35), (1.7, .5, 1.35), (-3.0, 1.2, 1.2), (3.0, 1.2, 1.2), (0, -1.5, -.12), (0, .3, .3)]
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
bset.main(S, VIEWS, 'casino2023', ATLAS, EYES)
