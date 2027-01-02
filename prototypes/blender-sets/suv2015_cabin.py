"""The inside of a generic mid-size 2015 SUV (left-hand drive), for the car-hacked-on-the-highway story (episode dark/032): two-tone cabin with
a charcoal dashboard, a big central touchscreen, four air vents, radio and climate knobs, a three-spoke steering wheel (its own node, turns),
an instrument cluster screen, pedals (the accelerator is its own node, presses), caramel leather front seats and rear bench, door panels,
centre console with gear selector and cupholders, rear-view mirror, sun visors, the bonnet, cowl and the two wipers (own nodes, sweep) in
front of an EMPTY windscreen, and open side windows (no glass, nothing baked outside: the page shows the moving highway behind).
Outer door skins and pillars are in the body colour, so a close shot from just outside the driver's window works too (frame above the
door's lower edge). No brand, badge or logo anywhere: the wheel hub and grille are plain.

  /tmp/bpyv/bin/python suv2015_cabin.py -- preview /tmp/cab.png pass,feet,back,front,thumb 45 12
  /tmp/bpyv/bin/python suv2015_cabin.py -- bake /tmp/bk_cab 2048 1024 22 ; python3 pack.py /tmp/bk_cab sets/suv2015_cabin

All original geometry, no pack models: no credits owed.

Axes: three.js as loadBakedSet returns them: x right, y up, the car's nose toward -z. Cabin floor y 0 (the road is about 0.45 below it),
car centreline x 0, driver on the LEFT (x -0.37), passenger x +0.37. The marks (with every coordinate) are printed by a preview or bake
and copied into sets/suv2015_cabin/NOTES.md.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bake2015 as B, bset
reset(); S = Set(); r = random.Random(2015); pi = math.pi
def J(a): return r.uniform(-a, a)
_box = B.tiled(S); mark = B.marker(S); MARKS = B.MARKS

# ------------------------------------------------------------------ materials (bright, saturated two-tone)
DASH = mat('dash', '#34363f', 'leather', var=.08, grime=.35); DASHL = mat('dashl', '#4a4d58', 'leather', var=.08, grime=.3)
PLAS = mat('plas', '#26272e', wear='#5a5c66', wearamt=.3, var=.06); GLOSS = mat('gloss', '#15161b', 'flat', grime=.1)
TRIMC = mat('trimc', '#c8773a', wear='#f2b27a', wearamt=.4, var=.05)          # copper trim strip
SILV = mat('silv', '#c9ced6', wear='#ffffff', wearamt=.5, var=.05); CHROME = mat('chrome', '#dfe4ea', wear='#ffffff', wearamt=.6, var=.04)
LEATH = mat('leath', '#c47a3c', 'leather', var=.09, grime=.25); LEATHD = mat('leathd', '#9a5a28', 'leather', var=.09, grime=.3)
WHL = mat('whl', '#2a2b31', 'leather', var=.08, grime=.2)
LEATHP = mat('leathp', '#d89050', 'leather', var=.07, grime=.2)             # pleated inserts
HEAD = mat('clhead', '#ddd6c8', 'cloth', var=.05, grime=.2); CARP = mat('clcarp', '#3c404c', 'cloth', var=.1, grime=.25)
MAT = mat('clmat', '#2a2d36', 'cloth', var=.12, grime=.3); RUB = mat('rub', '#1c1d22', var=.12)
BODY = mat('body', '#3e6f9e', wear='#8ec0ea', wearamt=.18, var=.04, grime=.15)    # steel blue paint
BLK = mat('blk', '#18191e', wear='#44464e', wearamt=.2, var=.05); INK = mat('ink', '#101116', 'flat', grime=0)
SCRW = mat('scrw', '#f4f6fa', 'flat', grime=0); SCRD = mat('scrd', '#0c0d12', 'flat', grime=0)
WHITEI = mat('whitei', '#f2f2ee', 'flat', grime=0); AMBER = mat('amber', '#ffb43a', 'flat', grime=0)
BULB = mat('bulb', '#fff0c4', glow=4); REDL = mat('redl', '#ff3a2a', glow=3)
PAPER = mat('paper', '#f6f0dc', var=.05, grime=.15); CUPC = mat('cupc', '#e8392f', wear='#ffffff', wearamt=.3, var=.04)
PHONE = mat('phone', '#22242c', wear='#8a8c96', wearamt=.3, var=.04); CABLE = mat('cable', '#f2f2ee', var=.05)

XW = .74            # inner door face
def slab(p0, p1, w, t, m, xc=0, bev=.012, up=1):
    """a board from (y0, z0) to (y1, z1) in the side plane, w wide in x, t thick, centred on that line"""
    (y0, z0), (y1, z1) = p0, p1; L = math.hypot(y1 - y0, z1 - z0); a = math.atan2(z1 - z0, y1 - y0)
    c = Vector((xc, (y0 + y1) / 2, (z0 + z1) / 2))                  # centred on the line
    S.box((w, L, t), tuple(c), m, bev=bev, rot=(a, 0, 0))

# =============================================================== SHELL: floor, doors, roof, pillars, outer skins, bonnet
S.group('shell')
S.box((1.56, 2.9, .04), (0, -.45, -.02), CARP, bev=0)                       # floor
S.box((.26, 2.6, .16), (0, -.35, .08), CARP, bev=.03)                        # tunnel
slab((.72, 0), (.98, .33), 1.5, .04, CARP, bev=0)                            # toe board
S.box((1.5, .04, .3), (0, .99, .48), CARP, bev=0)                            # firewall
for xc in (-.37, .37):                                                       # floor mats with a rubber heel pad
    S.box((.5, .62, .012), (xc, .38, .006), MAT, bev=.004); S.box((.2, .16, .006), (xc + .02, .52, .014), RUB, bev=.002)
    slab((.69, .0), (.86, .21), .46, .012, MAT, xc=xc, bev=.003)
S.box((.5, .5, .012), (-.37, -.75, .006), MAT, bev=.004); S.box((.5, .5, .012), (.37, -.75, .006), MAT, bev=.004)
S.box((.2, .2, .012), (-.64, .74, .11), RUB, bev=.004, rot=(-.7, 0, 0))     # dead pedal (footrest)
# doors, inside (front y .62..-.62, rear -.70..-1.55)
def door(side, y0, y1, front):
    x = side * XW; ym = (y0 + y1) / 2; d = y0 - y1
    S.box((.06, d, .86), (x + side * .03, ym, .52), DASH, bev=.015)
    S.box((.025, d - .16, .3), (x - side * .005, ym - .02, .62), LEATHP if front else LEATH, bev=.01)          # insert
    for q in range(5): S.box((.03, d - .2, .006), (x - side * .014, ym - .02, .5 + q * .06), LEATHD, bev=0, seg=1)
    S.box((.1, d * .55, .05), (x - side * .04, ym - d * .1, .6), LEATHD, bev=.02)                     # armrest
    S.box((.08, d * .3, .03), (x - side * .07, ym - d * .05, .68), PLAS, bev=.012) if False else None
    S.box((.05, d - .04, .06), (x - side * .005, ym, .955), DASHL, bev=.02)                              # sill cap
    S.box((.02, d - .06, .14), (x - side * .006, ym, .2), PLAS, bev=.01)                                 # kick strip
    S.cyl(.07, .02, (x - side * .01, y0 - .2, .26), PLAS, 'x', 24, bev=.006)                            # speaker grille
    for q in range(5): S.cyl(.066 - q * .013, .004, (x - side * .021, y0 - .2, .26), GLOSS if q % 2 else PLAS, 'x', 24, bev=0)
    S.box((.03, .1, .035), (x - side * .02, y0 - .22, .8), CHROME, bev=.012)                             # inner handle
    S.box((.012, .14, .06), (x - side * .008, y0 - .22, .8), GLOSS, bev=.004)
    S.box((.02, d - .1, .012), (x - side * .012, ym, .9), TRIMC, bev=.004)                               # copper line
    if front and side < 0:   # driver's window switches on the armrest
        S.box((.07, .16, .02), (x - side * .06, ym + .1, .64), GLOSS, bev=.006)
        for q in range(4): S.box((.022, .026, .012), (x - side * .06 + (q % 2 - .5) * .03, ym + .05 + (q // 2) * .07, .655), PLAS, bev=.003)
    # outer skin in the body colour, door seals
    S.box((.04, d - .02, .72), (side * .88, ym, .58), BODY, bev=.015)
    S.box((.18, d - .02, .03), (side * .81, ym, .965), RUB, bev=.01)
    S.box((.02, .14, .035), (side * .905, y0 - .3, .82), CHROME, bev=.012)                              # outer handle
for sx in (-1, 1): door(sx, .62, -.62, True); door(sx, -.70, -1.55, False)
for sx in (-1, 1):
    S.box((.2, .08, 1.3), (sx * .8, -.66, .66), BODY, bev=.015)                                             # B pillar (outer)
    S.box((.06, .12, .4), (sx * .71, -.66, 1.1), HEAD, bev=.02)                                             # B pillar trim, seat-belt loop
    S.box((.03, .05, .06), (sx * .69, -.6, 1.18), SILV, bev=.01)
    S.pipe([(sx * .69, -.6, 1.15), (sx * .62, -.42, .82), (sx * .6, -.33, .46), (sx * .56, -.28, .3)], .006, mat('belt', '#2a2c34', 'cloth', var=.05), seg=5, fil=.05)
    S.box((.2, .06, .35), (sx * .8, -1.6, .95), BODY, bev=.015)                                             # C pillar
    # A pillar, inside and out
    with S.at(sx * .72, 0, 0):
        slab((1.0, .93), (.28, 1.31), .07, .07, HEAD, bev=.02); slab((1.03, .93), (.3, 1.34), .12, .03, BODY, xc=sx * .04, bev=.012)
    S.box((.2, 2.2, .03), (sx * .77, -.62, 1.325), BODY, bev=.012)                                          # roof rail
    S.box((.06, 2.0, .04), (sx * .73, -.62, 1.30), HEAD, bev=.015)                                          # headliner edge
    S.box((.03, 1.9, .02), (sx * .7, -.62, 1.37), SILV, bev=.006)                                           # roof bars on top
    S.box((.12, .12, .1), (sx * .82, .56, 1.0), BODY, bev=.02)                                              # mirror sail
    with S.at(sx * 1.0, .6, 1.03, rz=sx * .12):                                                             # outside mirrors
        S.box((.24, .09, .15), (0, 0, 0), BODY, bev=.03); S.box((.2, .006, .12), (0, -.047, 0), mat('mirr', '#c8dcf0', 'flat', grime=0), bev=0)
        S.box((.18, .02, .04), (-sx * .13, .0, -.03), BLK, bev=.01)
        S.box((.04, .09, .02), (sx * .1, .0, -.07), AMBER, bev=.006)
S.box((1.4, 2.0, .03), (0, -.62, 1.325), HEAD, bev=.01)                       # headliner
S.box((1.52, 2.12, .05), (0, -.62, 1.36), BODY, bev=.02)                       # roof skin
S.box((1.5, .08, .05), (0, .3, 1.31), HEAD, bev=.02)                          # header over the windscreen
for q in range(3): S.box((1.2, .01, .006), (0, -.2 - q * .6, 1.31), mat('hseam', '#cfc8b8', 'flat', grime=.1), bev=0, seg=1)
# dome light + sunroof-less grab handles
S.box((.2, .12, .03), (0, .08, 1.3), WHITEI, bev=.01); S.box((.06, .04, .02), (0, .08, 1.285), PLAS, bev=.006)
for sx in (-1, 1): S.box((.03, .2, .03), (sx * .68, -.25, 1.24), DASHL, bev=.012)
# rear: cargo bay and the tailgate (its window open, like the side windows)
S.box((1.56, .8, .05), (0, -2.0, .32), CARP, bev=0); S.box((1.5, .05, .62), (0, -2.35, .63), DASH, bev=.015)
S.box((1.5, .05, .12), (0, -2.35, 1.29), DASH, bev=.015)
for sx in (-1, 1): S.box((.05, .8, 1.0), (sx * .76, -1.95, .8), DASH, bev=.015); S.box((.05, .35, .35), (sx * .76, -1.55, 1.12), HEAD, bev=.01)
# bonnet, cowl and front wings seen through the windscreen
slab((1.03, .93), (1.9, .905), 1.66, .04, BODY, bev=.02); slab((1.9, .905), (2.45, .85), 1.62, .04, BODY, bev=.02)
for sx in (-1, 1):
    S.box((.05, 1.6, .02), (sx * .58, 1.75, .91), mat('crease', '#34618c', 'flat', grime=.1), bev=.004, rot=(-.03, 0, 0))   # bonnet creases
    S.box((.12, 1.9, .42), (sx * .86, 1.5, .7), BODY, bev=.03)                                                           # wings
S.box((1.62, .1, .04), (0, 1.03, .925), GLOSS, bev=.01)                       # cowl grille
for q in range(30): S.box((.03, .08, .006), (-.75 + q * .052, 1.035, .947), PLAS, bev=0, seg=1)
S.box((1.62, .06, .5), (0, 2.47, .6), BODY, bev=.03)                          # front fascia: plain grille + lamps (no badge)
S.box((1.0, .02, .22), (0, 2.5, .66), BLK, bev=.01)
for q in range(6): S.box((.96, .02, .014), (0, 2.51, .57 + q * .036), SILV, bev=.004)
for sx in (-1, 1): S.box((.34, .04, .12), (sx * .64, 2.49, .76), mat('lamp', '#e8f0f8', 'flat', grime=0), bev=.02); S.box((.3, .02, .04), (sx * .64, 2.51, .72), AMBER, bev=.006)
for sx in (-1, 1): S.cyl(.012, .02, (sx * .25, 1.2, .95), BLK, seg=8)         # washer jets
mark('washer_L', (-.25, 1.2, .96), (0, -.45, .89), 'washer jet on the bonnet (spray rises toward the glass)')
mark('washer_R', (.25, 1.2, .96), (0, -.45, .89))

# =============================================================== DASHBOARD, CENTRE STACK, CONSOLE
S.group('dash')
slab((.99, .93), (.66, .965), 1.48, .05, DASH, bev=.02)                       # top
slab((.66, .965), (.55, .915), 1.48, .06, DASH, bev=.02)                      # rounded nose
slab((.55, .915), (.52, .70), 1.48, .06, DASHL, bev=.02)                      # face
slab((.52, .70), (.57, .47), 1.48, .06, DASH, bev=.02)                        # knee face
slab((.57, .47), (.96, .5), 1.48, .04, PLAS, bev=.01, up=-1)                  # under-dash closeout
S.box((1.46, .015, .04), (0, .497, .785), TRIMC, bev=.008, rot=(-.15, 0, 0))   # copper strip across the face
S.box((1.3, .06, .01), (0, .93, .952), GLOSS, bev=.003)                       # demister slot
for q in range(20): S.box((.05, .05, .006), (-.6 + q * .063, .93, .958), PLAS, bev=0, seg=1)
# instrument cluster in a hood over the driver
with S.at(-.37, .64, .895, rx=-.38):
    S.box((.42, .1, .2), (0, .05, 0), PLAS, bev=.02); S.box((.36, .01, .14), (0, -.0, 0), SCRD, bev=0)
    S.group('glowscrCLUSTER'); S.box((.34, .004, .12), (0, -.007, 0), SCRW, bev=0, seg=1); S.group('dash')
    mark('cluster_screen', (0, -.01, 0), (0, -1, 0), '0.34 w x 0.12 h instrument screen (speed, warnings): glow_scrw_glowscrCLUSTER')
with S.at(-.37, .63, 1.0): S.box((.46, .16, .03), (0, 0, 0), DASH, bev=.015, rot=(-.15, 0, 0))   # cluster brow
# steering column shroud (fixed part)
with S.at(-.37, .52, .75, rx=.44):
    S.box((.11, .22, .1), (0, 0, 0), PLAS, bev=.03)
    for sx in (-1, 1): S.box((.08, .02, .018), (sx * .08, -.06, .02), PLAS, bev=.006, rot=(0, 0, sx * .2))         # stalks
    S.box((.02, .03, .02), (-.13, -.07, .025), SILV, bev=.004)
S.box((.02, .02, .006), (-.18, .56, .74), REDL, bev=0, seg=1)               # start button pip
S.cyl(.02, .02, (-.2, .55, .745), SILV, 'y', 16, bev=.005)
# centre stack, tilted back, turned a little toward the driver
STK = dict(rx=-.17, rz=-.12)
with S.at(0, .50, .8, **STK):
    S.box((.5, .08, .36), (0, .03, .01), DASHL, bev=.025)
    S.box((.27, .016, .175), (0, -.018, .045), GLOSS, bev=.01); S.box((.25, .004, .155), (0, -.027, .045), SCRD, bev=0)
    S.group('glowscrTOUCH'); S.box((.245, .004, .15), (0, -.031, .045), SCRW, bev=0, seg=1); S.group('dash')
    mark('touchscreen', (0, -.033, .045), (0, -1, 0), '0.245 w x 0.150 h centre touchscreen: glow_scrw_glowscrTOUCH (3 mm in front of black glass)')
    for sx in (-1, 1):                                              # centre vents flanking the screen
        with S.at(sx * .19, -.02, .045):
            S.box((.085, .02, .12), (0, 0, 0), GLOSS, bev=.008); S.box((.075, .006, .11), (0, .008, 0), INK, bev=0)
            S.box((.085, .008, .12), (0, -.012, 0), CHROME, bev=.004) if False else None
            for q in range(5): S.box((.07, .016, .007), (0, -.004, -.044 + q * .022), SILV, bev=.002, rot=(.25, 0, 0))
            S.box((.012, .02, .012), (.0, -.014, .0), SILV, bev=.003)
            mark('vent_C' + 'LR'[sx > 0], (0, -.02, 0), (0, -1, 0), 'centre vent 0.075 w x 0.11 h (air blows toward the cabin)')
    S.box((.27, .015, .012), (0, -.02, -.055), TRIMC, bev=.004)
    with S.at(0, -.02, -.085):                                      # radio row: volume + tune knobs, six preset buttons
        S.box((.32, .02, .045), (0, 0, 0), GLOSS, bev=.008)
        for sx, nm in ((-1, 'VOL'), (1, 'TUNE')):
            S.cyl(.02, .02, (sx * .13, -.015, 0), SILV, 'y', 20, bev=.004); S.cyl(.016, .006, (sx * .13, -.027, 0), PLAS, 'y', 20, bev=.002)
            S.box((.003, .004, .012), (sx * .13, -.031, .008), WHITEI, bev=0, seg=1)
            mark('knob_' + nm, (sx * .13, -.03, 0), (0, -1, 0), 'radio %s knob, radius 0.02' % ('volume' if sx < 0 else 'tuning'))
        for q in range(6): S.box((.026, .01, .018), (-.078 + q * .031, -.012, 0), PLAS, bev=.003); S.box((.01, .002, .002), (-.078 + q * .031, -.018, .004), WHITEI, bev=0, seg=1)
    with S.at(0, -.02, -.145):                                      # climate row: two temperature knobs + fan buttons
        S.box((.36, .02, .05), (0, 0, 0), GLOSS, bev=.008)
        for sx in (-1, 1):
            S.cyl(.026, .024, (sx * .14, -.016, 0), SILV, 'y', 22, bev=.005); S.cyl(.021, .006, (sx * .14, -.03, 0), PLAS, 'y', 22, bev=.002)
            S.box((.004, .004, .014), (sx * .14, -.034, .01), (mat('tred', '#ff4a3a', 'flat', grime=0) if sx > 0 else mat('tblu', '#3a9aff', 'flat', grime=0)), bev=0, seg=1)
        for q in range(4): S.box((.03, .01, .02), (-.055 + q * .037, -.012, 0), PLAS, bev=.003)
        S.box((.008, .003, .003), (-.018, -.018, .006), AMBER, bev=0, seg=1)
        mark('climate_row', (0, -.03, 0), (0, -1, 0), 'temperature knobs at x +-0.14 (blue cold left, red hot right), fan buttons between')
# outer vents at the dash ends
for sx in (-1, 1):
    with S.at(sx * .62, .492, .83, rx=-.12):
        S.box((.13, .03, .085), (0, .0, 0), GLOSS, bev=.01); S.box((.12, .006, .075), (0, .012, 0), INK, bev=0)
        for q in range(4): S.box((.115, .018, .007), (0, -.004, -.03 + q * .02), SILV, bev=.002, rot=(.25, 0, 0))
        mark('vent_O' + 'LR'[sx > 0], (0, -.02, 0), (0, -1, 0), 'outer vent 0.12 w x 0.075 h')
# glovebox, passenger airbag seam
S.box((.42, .015, .17), (.4, .508, .6), DASHL, bev=.01, rot=(.2, 0, 0)); S.box((.08, .02, .02), (.4, .497, .665), SILV, bev=.006)
S.box((.4, .006, .004), (.38, .625, .95), GLOSS, bev=0, seg=1, rot=(-.4, 0, 0))
# console: storage tray with a phone and a cable, gear selector, cupholders with a soda cup, armrest
S.box((.3, .5, .34), (0, .3, .35), DASHL, bev=.03); S.box((.26, .5, .14), (0, -.2, .3), DASHL, bev=.03)
S.box((.22, .14, .02), (0, .45, .5), GLOSS, bev=.006)
with S.at(.02, .45, .512, rz=.2):
    S.box((.07, .14, .009), (0, 0, 0), PHONE, bev=.004); S.box((.06, .125, .002), (0, 0, .005), SCRD, bev=0, seg=1)
S.pipe([(-.05, .5, .52), (-.06, .46, .515), (-.03, .4, .515), (.02, .39, .516)], .003, CABLE, seg=5, fil=.02)
with S.at(0, .2, .52):
    S.box((.2, .22, .03), (0, 0, 0), GLOSS, bev=.01); S.box((.16, .006, .006), (0, .11, .016), TRIMC, bev=0, seg=1)
    S.cyl(.025, .06, (0, 0, .04), LEATHD, seg=14, bev=.01); S.sph(.035, (0, 0, .09), LEATHD, sc=(1, 1.1, .8), seg=14); S.box((.012, .02, .012), (0, -.02, .12), SILV, bev=.004)
    for q, t in enumerate('PRND'): S.text(t, .013, (.06, .05 - q * .025, .017), WHITEI, rot=(0, 0, 0), font='din')
    mark('gear_lever', (0, 0, .1), note='gear selector knob')
for q in range(2):
    S.cyl(.04, .08, (-.05 + q * .1, .03, .485), INK, seg=18, bev=0); S.cyl(.045, .01, (-.05 + q * .1, .03, .525), SILV, seg=18, bev=.003)
S.lathe([(0, 0), (.036, 0), (.044, .14), (0, .14)], (-.05, .03, .45), CUPC, 16); S.cyl(.047, .012, (-.05, .03, .595), WHITEI, seg=16, bev=.004)
S.pipe([(-.045, .03, .6), (-.04, .02, .66)], .0035, mat('straw', '#ff4ab0', 'flat', grime=0), seg=6)
S.box((.24, .34, .08), (0, -.32, .6), LEATH, bev=.035); S.box((.2, .3, .012), (0, -.32, .645), LEATHP, bev=.005)
# rear-view mirror and sun visors
with S.at(0, .22, 1.2):
    S.box((.03, .04, .08), (0, .04, .06), PLAS, bev=.01); S.box((.25, .04, .07), (0, 0, 0), PLAS, bev=.02, rot=(.1, 0, .05))
    S.box((.23, .004, .055), (0, -.022, -.003), mat('mirr2', '#b8cce0', 'flat', grime=0), bev=0, rot=(.1, 0, .05))
for sx in (-1, 1): S.box((.36, .2, .025), (sx * .37, .2, 1.29), HEAD, bev=.012, rot=(-.15, 0, 0)); S.cyl(.008, .3, (sx * .37, .3, 1.3), SILV, 'x', 8)
# brake pedal (fixed) under the dash
S.box((.03, .03, .32), (-.44, .73, .33), SILV, bev=.008, rot=(-.35, 0, 0)); S.box((.13, .04, .09), (-.44, .64, .2), RUB, bev=.015, rot=(-.35, 0, 0))
mark('brake_pedal', (-.44, .62, .2), note='brake pad (fixed)')
# bits of wiring under the dash (the footwell shot looks up at them)
for q in range(4): S.pipe([(-.1 - q * .07, .85, .49), (-.15 - q * .08, .75, .43), (-.2 - q * .06, .65, .46)], .006, (RUB, mat('wire2', '#c8302a', var=.05), RUB, mat('wire3', '#3a7ad8', var=.05))[q], seg=5, fil=.05)

# =============================================================== STEERING WHEEL (own node) / WIPERS (own nodes) / ACCELERATOR (own node)
WHEEL_C = Vector((-.37, .405, .80)); WHEEL_A = Vector((0, -.906, .423))
PW = B.frame(WHEEL_C, WHEEL_A, (0, .423, .906))
S.group('wheel'); old = S.M; S.M = PW.copy()
S.pipe([(.185 * math.cos(a), 0, .185 * math.sin(a)) for a in [q * math.tau / 40 for q in range(40)]], .017, WHL, seg=10, closed=True, fil=0)
for a in (0, pi, -pi / 2):                                         # spokes: left, right, bottom
    c, s_ = math.cos(a), math.sin(a)
    S.box((.11, .03, .05), (.115 * c, .012, .115 * s_), PLAS, bev=.015, rot=(0, -a, 0))
S.cyl(.06, .05, (0, .0, 0), PLAS, 'y', 24, bev=.015); S.cyl(.052, .01, (0, -.028, 0), DASH, 'y', 24, bev=.006)     # hub, plain (no badge)
for sx in (-1, 1):
    S.box((.03, .01, .006), (sx * .1, -.008, .012), SILV, bev=.002)
    for q in range(3): S.cyl(.007, .006, (sx * (.085 + q * .018), -.012, -.01), PLAS, 'y', 10, bev=.002)
S.M = old
mark('wheel_centre', tuple(WHEEL_C), tuple(WHEEL_A), 'steering wheel hub; rim radius 0.185 (tube 0.017); facing = column axis toward the driver')
for nm, a in (('hand_L', pi * .83), ('hand_R', pi * .17)):          # ten-to-two
    p = PW @ Vector((.185 * math.cos(a), 0, .185 * math.sin(a))); MARKS.append(f'MARK {nm:16s} ({p.x:.3f}, {p.z:.3f}, {-p.y:.3f})  grip on the rim ({"10" if nm == "hand_L" else "2"} o\'clock)')
GLASS_U = Vector((0, -.89, .457)); GLASS_N = Vector((0, .457, .89))   # up the windscreen, out of it
WIPERS = {'wipL': (Vector((-.04, 1.0, .95)), .56), 'wipR': (Vector((.56, 1.0, .95)), .54)}
PIV = {'w': PW}
for k, (o_, L_) in WIPERS.items():
    P = B.frame(o_, GLASS_N, GLASS_U); PIV['l' if k == 'wipL' else 'r'] = P
    S.group(k); old = S.M; S.M = P.copy(); lift = .01 if k == 'wipL' else .022       # local x = rest direction (toward the driver's side)
    S.cyl(.022, .03, (0, .0, 0), BLK, 'y', 14, bev=.008); S.cyl(.012, .012, (0, -.02, 0), PLAS, 'y', 10, bev=.003)
    S.box((L_ - .08, .012, .022), ((L_ - .08) / 2, -lift, .012), BLK, bev=.005, rot=(0, -.035, 0))
    S.box((.5, .01, .01), (L_ - .2, -lift - .005, .024), BLK, bev=.003); S.box((.5, .006, .012), (L_ - .2, -lift + .002, .024), RUB, bev=.002)
    for q in range(4): S.box((.04, .014, .012), (L_ - .42 + q * .14, -lift - .008, .024), PLAS, bev=.003)
    S.M = old
    mark('pivot_' + k, tuple(o_), tuple(GLASS_N), f'wiper pivot; arm {L_:.2f} long resting toward -x; sweep = positive turn about its node local +Z')
# accelerator: hinged at the top under the dash
PG = B.frame((-.25, .8, .46), (1, 0, 0), (0, 0, 1)); PIV['g'] = PG
S.group('gas')
S.cyl(.014, .06, (-.25, .8, .46), PLAS, 'x', 10, bev=.004)
S.pipe([(-.25, .8, .46), (-.25, .74, .3), (-.25, .72, .16)], .008, SILV, seg=6, fil=.05)
S.box((.07, .025, .16), (-.25, .715, .15), RUB, bev=.012, rot=(-.32, 0, 0))
for q in range(5): S.box((.06, .006, .006), (-.25, .7, .09 + q * .028), PLAS, bev=0, seg=1, rot=(-.32, 0, 0))
mark('gas_pad', (-.25, .705, .15), (0, -.95, .31), 'accelerator pad (node atlas_g, hinge at its origin; press = positive turn about local +Z, about 0.3 rad full)')

# =============================================================== SEATS
S.group('seats')
def seat(xc, tag):
    with S.at(xc, 0, 0):
        S.box((.42, .5, .16), (0, -.02, .16), PLAS, bev=.02)                              # base + rails
        for sx in (-1, 1): S.box((.03, .6, .03), (sx * .17, -.02, .035), SILV, bev=.008)
        with S.at(0, -.02, .3, rx=.08):                                                  # cushion
            S.box((.5, .52, .12), (0, 0, 0), LEATH, bev=.04, seg=3)
            S.box((.3, .42, .03), (0, .0, .06), LEATHP, bev=.012)
            for q in range(6): S.box((.3, .01, .008), (0, -.18 + q * .07, .078), LEATHD, bev=0, seg=1)
            for sx in (-1, 1): S.box((.1, .5, .07), (sx * .2, 0, .075), LEATHD, bev=.03, seg=3)
        S.box((.06, .06, .08), (.24 if xc < 0 else -.24, -.22, .3), PLAS, bev=.02)        # buckle
        with S.at(0, -.28, .33, rx=.3):                                                  # back
            S.box((.52, .14, .66), (0, -.01, .34), LEATH, bev=.05, seg=3)
            S.box((.3, .03, .46), (0, -.075, .3), LEATHP, bev=.012)
            for q in range(7): S.box((.3, .008, .01), (0, -.092, .1 + q * .065), LEATHD, bev=0, seg=1)
            for sx in (-1, 1): S.box((.1, .12, .56), (sx * .22, -.06, .3), LEATHD, bev=.04, seg=3)
            for sx in (-1, 1): S.cyl(.008, .1, (sx * .08, 0, .71), CHROME, seg=8)
            S.box((.28, .1, .17), (0, .005, .82), LEATH, bev=.045, seg=3)                  # headrest
            S.box((.46, .006, .5), (0, .064, .32), LEATHD, bev=.004)                          # back shell
        mark('hip_' + tag, (0, -.12, .42), (0, 1, 0), 'H-point (hip joint), sitter faces the nose (three -z); cushion top about y 0.37, feet on the floor mat')
seat(-.37, 'driver'); seat(.37, 'passenger')
with S.at(0, -1.05, 0):                                                                  # rear bench
    S.box((1.36, .5, .18), (0, 0, .25), LEATH, bev=.05, seg=3)
    for q in range(3): S.box((.38, .42, .03), (-.45 + q * .45, .0, .345), LEATHP, bev=.012)
    with S.at(0, -.25, .34, rx=.22):
        S.box((1.36, .14, .62), (0, -.02, .31), LEATH, bev=.05, seg=3)
        for q in range(3): S.box((.38, .03, .46), (-.45 + q * .45, -.09, .3), LEATHP, bev=.012); S.box((.2, .09, .15), (-.45 + q * .45, -.02, .72), LEATH, bev=.04)
    S.box((.42, .2, .02), (.3, .05, .35), mat('clbag', '#2a8ad8', 'cloth', var=.08), bev=.01, rot=(0, 0, .3))            # a jacket on the back seat
    S.box((.3, .22, .12), (-.35, .05, .4), mat('clpack', '#e8572a', 'cloth', var=.08), bev=.04)                          # a backpack
    S.pipe([(-.45, .0, .46), (-.35, -.05, .52), (-.25, .0, .46)], .012, mat('clstrap', '#1e2026', 'cloth', var=.05), seg=6, fil=.05)
S.box((.2, .28, .003), (.35, -.05, .37), PAPER, bev=0, seg=1, rot=(.08, 0, .4))           # a notepad on the passenger seat

# =============================================================== LIGHT: late-afternoon sun from the front right, bright sky
world('#a8c8ff', 1.0)
B.sun((.77, .45, .45), 4.2, '#fff0d8', 1.0)
area((0, .6, 3.0), (0, 0, .6), 2.0, 60, '#e8f0ff')          # sky through the windscreen
area((-2.5, -.3, 1.3), (0, -.3, .8), 1.5, 50, '#d8e8ff'); area((-.62, .2, .5), (-.33, .7, .12), .4, 40, '#ffe8cc'); area((-.1, .3, .35), (-.4, .72, .15), .3, 16, '#e8f0ff')   # soft fill into the driver's footwell; area((2.5, -.3, 1.3), (0, -.3, .8), 1.5, 50, '#fff0e0')

VIEWS = {'pass': ((.36, -.22, 1.02), (-.42, .0, .95), 1.0),          # camera in the passenger seat, on the driver
         'feet': ((-.24, .25, .2), (-.33, .72, .16), .55),            # low in the footwell on the pedals
         'back': ((.05, -1.05, 1.12), (-.1, .8, .85), 1.6),           # from the back seat: dash, screen, wheel, windscreen
         'front': ((-.2, 2.3, 1.5), (-.37, -.1, 1.0), 1.7),          # outside over the bonnet, through the windscreen
         'thumb': ((.34, -.12, .98), (-.22, .22, .93), 1.05),              # face + screen (from the console toward the driver's side)
         'window': ((-1.6, .1, 1.1), (-.2, .15, .9), 1.5),            # outside the driver's window
         'screen': ((-.1, .15, .95), (0, .52, .84), .45), 'wipers': ((.3, 1.7, 1.35), (.2, 1.0, .95), 1.4)}             # over the driver's shoulder on the touchscreen
ATLAS = {'a': ['shell'], 'b': ['dash'], 'c': ['seats'], 'w': ['wheel'], 'l': ['wipL'], 'r': ['wipR'], 'g': ['gas']}
KS = {'w': .5, 'l': .25, 'r': .25, 'g': .25}
EYES = [(x, y, z) for x in (-.4, 0, .4) for y in (-1.2, -.6, -.1, .3) for z in (.6, 1.0, 1.2)] + \
       [(-.24, .25, .2), (-.3, .4, .15), (-.5, .35, .25), (-.1, .3, .3), (0, .3, .7)] + \
       [(x, y, z) for x in (-2.0, -1.2) for y in (-.6, .1, .6) for z in (1.0, 1.3, 1.6)] + [(x, y, z) for x in (1.2, 2.0) for y in (-.6, .1, .6) for z in (1.0, 1.3, 1.6)] + \
       [(x, 2.3, z) for x in (-.6, 0, .6) for z in (1.1, 1.4, 1.8)] + [(x, 3.5, z) for x in (-1.0, 0, 1.0) for z in (.5, 1.0, 1.6)] + [(0, -3.0, 1.2), (0, -2.0, 1.1)]
for m_ in MARKS: print(m_)
B.install(KS, PIV)
bset.main(S, VIEWS, 'suv2015_cabin', ATLAS, EYES)
