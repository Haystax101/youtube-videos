"""A busy six-lane urban highway at the edge of a big American city (2015), late afternoon, for the car-hacked-on-the-highway story
(episode dark/032). Built for a MOVING car: the road is one seamless 48 m tile (node atlas_a) that the page repeats and scrolls along x;
the overhead sign gantry (atlas_gantry) and the overpass (atlas_over) are their own nodes, placed once and moved with the road; the
far city, trees and houses (atlas_f) are a static backdrop 600 m long that can slide slowly for parallax.
No hard shoulder on either side of our carriageway: a concrete barrier right at the yellow line (driver's side, median) and another at
the white edge line over an elevated section with a drop behind it. All sign text is invented; no real road numbers, brands or logos.

  /tmp/bpyv/bin/python highway2015.py -- preview /tmp/hw.png side,chase,front,left,right,gantry,over 35 10
  /tmp/bpyv/bin/python highway2015.py -- bake /tmp/bk_hwy 2048 1024 22 ; python3 pack.py /tmp/bk_hwy sets/highway2015

All original geometry, no pack models: no credits owed. Moving vehicles: sets/traffic2015 (traffic2015.py), baked with the same sun.

Axes: three.js as loadBakedSet returns them: x along the road, y up (road surface y 0), z across. OUR carriageway (traffic toward +x)
is on +z, the opposite one (traffic toward -x) on -z, the median barrier on z 0. Marks: printed by preview/bake, copied in NOTES.md.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bake2015 as B, bset
reset(); S = Set(); pi = math.pi
_box = B.tiled(S, 4.0); TB = S.box; mark = B.marker(S); MARKS = B.MARKS
TL = 48.0                 # tile length (x -24..24)
GX, OX = 600.0, 700.0     # where the gantry and the overpass are built (then exported with their node origin there: the page moves them)

ASPH = mat('asph', '#64666e', 'concrete', var=.13, grime=.2); ASPHD = mat('asphd', '#54565d', 'concrete', var=.12, grime=.1)
ASPHL = mat('asphl', '#74767d', 'concrete', var=.1, grime=.1); TRACK = mat('track', '#5a5c63', 'flat', grime=0)
SEAL = mat('seal', '#2c2d32', 'flat', grime=0); SEALL = mat('seall', '#4a4c53', 'flat', grime=0); WHITEP = mat('whitep', '#f2f2ec', 'concrete', var=.05, grime=0); YELP = mat('yelp', '#f2c22e', 'concrete', var=.05, grime=0)
CONC = mat('conc', '#d2ccbe', 'concrete', var=.1, grime=.45); CONCD = mat('concd', '#b8b1a2', 'concrete', var=.12, grime=.5); CONCW = mat('concw', '#c4bcae', 'concrete', var=.14, grime=.55)
GALV = mat('galv', '#aab1b8', wear='#e4e8ec', wearamt=.3, var=.08); DGALV = mat('dgalv', '#7e868e', wear='#c0c6cc', wearamt=.3, var=.08)
LENS = mat('lens', '#e8eef2', 'flat', grime=0); BLK = mat('blk', '#222329', var=.06); RUBR = mat('rubr', '#1a1b1f', var=.15)
GRASS = mat('clgrass', '#6fa23c', 'cloth', var=.16, grime=.15); GRASSD = mat('clgrassd', '#58883a', 'cloth', var=.16, grime=.15); DIRT = mat('dirt', '#9a8462', 'concrete', var=.18, grime=.2)
SIGNG = mat('signg', '#0f7a44', var=.04, grime=.1); SIGNW = mat('signw', '#f8f8f2', 'flat', grime=0); SIGNY = mat('signy', '#ffd21e', var=.04, grime=.1)
REFL = mat('refl', '#ffcc2a', 'flat', grime=0); REFW = mat('refw', '#f4f6f8', 'flat', grime=0); REDR = mat('redr', '#e0302a', 'flat', grime=0)
FENCE = mat('clfence', '#9aa2aa', 'cloth', var=.06, grime=.1); LEAF = mat('leaf', '#4f9a3a', var=.18, grime=.15); LEAF2 = mat('leaf2', '#3e7e34', var=.18, grime=.15); LEAF3 = mat('leaf3', '#7aae3a', var=.16, grime=.1)
BARK = mat('bark', '#5a4030', 'wood', var=.1); TIRE = mat('tire', '#1c1c20', var=.1)
BLDC = ['#e8d8c0', '#c8d8e8', '#f2e6d0', '#d8c0a8', '#b8c8d8', '#e0e0e8', '#c86a4a', '#8aa8c8', '#f0c890', '#a8b8a0']
BLDS = [mat('bld%d' % i, c, 'concrete', var=.06, grime=.25) for i, c in enumerate(BLDC)]
WINB = mat('winb', '#5a7a9a', 'flat', grime=0); WING = mat('wing', '#8ab4d8', 'flat', grime=0); WINW = mat('winw', '#f0e8d8', 'flat', grime=0)
ROOF = [mat('roof%d' % i, c, var=.1, grime=.3) for i, c in enumerate(('#8a4a3a', '#5a5e66', '#a86a4a', '#6a7078', '#4a5a6a'))]
HOUSE = [mat('house%d' % i, c, var=.06, grime=.2) for i, c in enumerate(('#f2e8d4', '#d8e4ee', '#f4d8b0', '#e8d0d0', '#d4e0c8'))]
BRICK = mat('brick', '#b05a3e', 'concrete', var=.12, grime=.3); RUST = mat('rust', '#a85a30', wear='#d8904a', wearamt=.4, var=.12)

def extrude(prof, x0, x1, m, caps=False):
    """profile [(y, z)...] round the section, extruded along x from x0 to x1; faces point outward"""
    n = len(prof); V = [(x0, y, z) for y, z in prof] + [(x1, y, z) for y, z in prof]; cy = sum(p[0] for p in prof) / n; cz = sum(p[1] for p in prof) / n; F = []
    for i in range(n):
        j = (i + 1) % n; q = [i, j, n + j, n + i]; a, b, c = (Vector(V[k]) for k in q[:3]); nn = (b - a).cross(c - a)
        mid = Vector((0, (prof[i][0] + prof[j][0]) / 2 - cy, (prof[i][1] + prof[j][1]) / 2 - cz))
        F.append(q if nn.dot(mid) > 0 else q[::-1])
    tc = np.array([(v[0], v[1] + v[2], v[2]) for v in V])
    S.add(V, F, m, tc=tc)
JERSEY = [(-.3, 0), (.3, 0), (.3, .08), (.18, .33), (.08, .81), (-.08, .81), (-.18, .33), (-.3, .08)]

def tree(x, y, z, s=1.0, k=0, rnd=None, seg=14):
    rr = rnd or random
    with S.at(x, y, z, sc=s):
        S.cyl(.18, 3.0, (0, 0, 1.5), BARK, seg=8, r2=.12)
        for q in range(5):
            S.sph(1.6 + rr.uniform(-.3, .4), (rr.uniform(-.9, .9), rr.uniform(-.9, .9), 3.6 + rr.uniform(0, 1.4)), (LEAF, LEAF2, LEAF3)[(q + k) % 3], seg=seg)

# =============================================================== ROAD TILE (atlas a) + context copies either side
def road_tile(x0, grp):
    rt = random.Random(48)
    S.group(grp)
    with S.at(x0, 0, 0):
        S.box((TL, 24.4, .4), (0, 0, -.2), ASPH, bev=0)
        for ys in (-1, 1):
            for yc in (2.4, 6.0, 9.6):                                  # tyre tracks (darker) in each lane
                for dy in (-.9, .9): _box((TL, .55, .002), (0, ys * (yc + dy), .002), TRACK, bev=0, seg=1)
            for yy in (.75, 11.3): _box((TL, .15, .005), (0, ys * yy, .0035), YELP if yy < 1 else WHITEP, bev=0, seg=1)
            for yy in (4.2, 7.8):
                for q in range(4):
                    xd = -24 + 1.5 + q * 12; _box((3.0, .15, .005), (xd, ys * yy, .0035), WHITEP, bev=0, seg=1)
                    _box((.1, .1, .02), (xd - 2.0, ys * yy, .01), REFW if ys < 0 else REFW, bev=.004)          # raised markers
            for yy in (4.2 + .5, 7.8 + .4):                              # sealed cracks, lengthwise near the lane lines (not across tile ends)
                pts = [(-22 + i * 4.4, ys * (yy + rt.uniform(-.15, .15))) for i in range(11)]
                for i_, ((xa, ya), (xb, yb)) in enumerate(zip(pts, pts[1:])):
                    if rt.random() < .45: continue                       # broken runs, not a continuous line
                    _box((math.hypot(xb - xa, yb - ya) + .04, .022, .003), ((xa + xb) / 2, (ya + yb) / 2, .0025), SEALL, bev=0, seg=1, rot=(0, 0, math.atan2(yb - ya, xb - xa)))
            for q in range(5):                                           # patches
                w_, d_ = rt.uniform(1.2, 3.5), rt.uniform(.8, 2.2); xx = rt.uniform(-22 + w_ / 2, 22 - w_ / 2); yy = ys * rt.uniform(1.2, 10.8)
                _box((w_, d_, .003), (xx, yy, .0025), (ASPHD, ASPHL)[q % 2], bev=0, seg=1)
                for sx_, sy_ in ((0, 1), (0, -1)): _box((w_ + .03, .02, .002), (xx, yy + sy_ * d_ / 2, .0045), SEALL, bev=0, seg=1)
                for sx_ in (-1, 1): _box((.02, d_ + .03, .002), (xx + sx_ * w_ / 2, yy, .0045), SEALL, bev=0, seg=1)
            for q in range(3):                                           # oil stains in the lane centres
                S.cyl(rt.uniform(.3, .6), .002, (rt.uniform(-20, 20), ys * rt.choice((2.4, 6.0, 9.6)), .006), SEALL, seg=14, bev=0)
        for q in range(2):                                               # skid marks (flat, curving)
            x0_, y0_ = rt.uniform(-18, 6), rt.choice((-1, 1)) * rt.uniform(2, 10); a0 = rt.uniform(-.06, .06)
            for sd in (-.8, .8):
                for i in range(8): _box((1.6, .2, .002), (x0_ + i * 1.55, y0_ + sd + (i * 1.55) ** 2 * a0 * .05, .003 + q * .0004), mat('skid', '#3e3f45', 'flat', grime=0), bev=0, seg=1, rot=(0, 0, i * 1.55 * a0 * .1))
        with S.at(0, -6.0, 0):                                           # bridge expansion joint across our carriageway (steel plates), at tile x 0
            _box((.3, 11.0, .008), (0, 0, .004), mat('joint', '#44464c', 'flat', grime=0), bev=0, seg=1)
            for q in range(10): _box((.22, 1.0, .012), (0, -5 + q * 1.1, .006), DGALV, bev=.004)
        # median jersey barrier with joints, scuffs and reflectors
        extrude(JERSEY, -TL / 2, TL / 2, CONC)
        for q in range(8):
            xj = -24 + q * 6; S.box((.02, .64, .82), (xj + .01, 0, .41), CONCD, bev=0, seg=1) if q else None
            for ys in (-1, 1): _box((rt.uniform(1, 3), .01, .12), (xj + 3 + rt.uniform(-1, 1), ys * .305, .07), mat('scuff', '#4a4a4e', 'flat', grime=0), bev=0, seg=1)
        for q in range(4):
            xr = -24 + 6 + q * 12
            for ys in (-1, 1): S.box((.02, .1, .08), (xr, ys * .09, .76), REFL, bev=.004, rot=(ys * -.2, 0, 0))
        # right barriers: ours over the drop (y -), the opposite one at grade (y +)
        for ys in (-1, 1):
            with S.at(0, ys * 11.9, 0): extrude(JERSEY, -TL / 2, TL / 2, CONC)
            for q in range(1, 8): S.box((.02, .64, .82), (-24 + q * 6 + .01, ys * 11.9, .41), CONCD, bev=0, seg=1)
            for q in range(4): S.box((.06, .06, .1), (-18 + q * 12, ys * 11.9, .86), REFW, bev=.01); S.box((.065, .02, .05), (-18 + q * 12, ys * 11.9 + ys * -.031, .88), REFL if ys > 0 else REDR, bev=0)
            for q in range(4): S.box((.4, .05, .15), (-12 + q * 12, ys * 11.6, .06), mat('drain', '#3a3a40', 'flat', grime=0), bev=0)
        S.box((TL, .5, .6), (0, -12.45, -.3), CONCW, bev=0)                       # deck edge
        S.box((TL, .4, 6.2), (0, -12.9, -3.1), CONCW, bev=0)                     # retaining wall face down to the ground
        for q in range(9): S.box((.03, .02, 6.0), (-24 + q * 6, -13.11, -3.2), CONCD, bev=0, seg=1) if 0 < q < 8 else None
        for q in range(12): S.box((rt.uniform(.3, 1.2), .012, rt.uniform(1, 3)), (rt.uniform(-22, 22), -13.106, -3.2 + rt.uniform(-1.5, 1.5)), mat('stain', '#9a9486', 'flat', grime=0), bev=0, seg=1)
        S.box((TL, 8.0, .2), (0, -17.0, -6.1), GRASS, bev=0)                     # ground under the drop
        S.box((TL, .8, .21), (0, -14.2, -6.08), DIRT, bev=0)
        for q in range(9): S.cyl(.03, 1.8, (-24 + 3 + q * 6 - 3, -19.5, -5.1), GALV, seg=6) if 0 < q < 9 else None
        S.box((TL, .02, 1.7), (0, -19.5, -5.15), FENCE, bev=0)
        for q in range(4): tree(-18 + q * 12 + rt.uniform(-3, 3), -18.0 + rt.uniform(-1, 1), -6.0, rt.uniform(.6, .9), q, rt)
        # opposite verge at grade
        S.box((TL, 8.0, .3), (0, 16.2, -.15), GRASS, bev=0); S.box((TL, .4, .31), (0, 12.4, -.14), DIRT, bev=0)
        for q in range(8): S.cyl(.03, 1.8, (-21 + q * 6, 18.5, .9), GALV, seg=6)
        S.box((TL, .02, 1.7), (0, 18.5, .9), FENCE, bev=0)
        for q in range(6): S.sph(rt.uniform(.5, .9), (rt.uniform(-22, 22), rt.uniform(14, 19.5), .2), (LEAF, LEAF2, LEAF3)[q % 3], sc=(1.4, 1, .7), seg=10)
        for q in range(3): tree(-16 + q * 16 + rt.uniform(-3, 3), 20.5 + rt.uniform(0, 1), 0, rt.uniform(.7, 1.0), q + 1, rt)
        # light poles on the median (double arm), at x 0
        with S.at(0, 0, .81):
            S.box((.5, .5, .04), (0, 0, .02), DGALV, bev=.01); S.dots([(sx * .18, sy * .18, .05) for sx in (-1, 1) for sy in (-1, 1)], .025, GALV, 'z')
            S.cyl(.13, 11.5, (0, 0, 5.8), GALV, seg=14, r2=.08)
            for ys in (-1, 1):
                S.pipe([(0, 0, 10.6), (0, ys * 1.0, 11.3), (0, ys * 3.0, 11.6)], .05, GALV, seg=8, fil=1.0)
                with S.at(0, ys * 3.4, 11.55):
                    S.box((.36, .8, .2), (0, 0, 0), GALV, bev=.06, taper=.8); S.box((.3, .6, .02), (0, 0, -.1), LENS, bev=.01)
        mark('median_pole', (0, 0, .81), note='light pole base on the median barrier at tile x 0 (arms over both carriageways, lamps y ~12.3)')
        # small roadside debris on our narrow edge strip
        for q in range(3):
            with S.at(rt.uniform(-20, 20), -11.45, .02, rz=rt.uniform(0, pi)): S.box((rt.uniform(.3, .6), .12, .02), (0, 0, 0), TIRE, bev=.01)
road_tile(0, 'road'); road_tile(-TL, 'ctx'); road_tile(TL, 'ctx')
S.group('road')
mark('tile', (0, 0, 0), note=f'road tile centre; the tile spans x -24..24 (48 m) and chains seamlessly: copies at x + k*48')

# =============================================================== GANTRY (own node, built at x = GX)
S.group('gantry'); S.box = _box
with S.at(GX, 0, 0):
    for yc in (-12.35, .0):                                               # two truss legs: on our deck edge and on the median
        with S.at(0, yc, 0):
            S.box((1.2, 1.2, .9), (0, 0, .45), CONCD, bev=.03)
            for sx in (-1, 1):
                for sy in (-1, 1): S.cyl(.12, 7.2, (sx * .4, sy * .3, 4.5), GALV, seg=10)
            for q in range(9): S.pipe([(-.4, -.3 * (-1) ** q, 1.0 + q * .75), (.4, .3 * (-1) ** q, 1.0 + q * .75 + .75)], .04, GALV, seg=6)
            for q in range(9): S.pipe([(.4, -.3, 1.0 + q * .75), (.4, .3, 1.0 + q * .75)], .035, GALV, seg=6)
    for zc in (7.0, 8.2):                                                 # box truss along y
        for sx in (-1, 1): S.cyl(.11, 13.4, (sx * .5, -6.2, zc), GALV, 'y', 10)
    for q in range(23):
        yq = -12.6 + q * .58; S.pipe([(-.5, yq, 7.0), (-.5, yq + .58, 8.2)], .035, GALV, seg=6); S.pipe([(.5, yq, 8.2), (.5, yq + .58, 7.0)], .035, GALV, seg=6)
        S.pipe([(-.5, yq, 7.0), (.5, yq, 7.0)], .03, GALV, seg=6)
    S.box((1.2, 13.2, .04), (0, -6.2, 6.88), DGALV, bev=.01)                 # catwalk grating
    for q in range(12): S.cyl(.02, 1.0, (-.55, -12.0 + q * 1.15, 7.4), GALV, seg=6)
    S.cyl(.03, 13.2, (-.55, -6.2, 7.9), GALV, 'y', 8)
    def sign(yc, w, lines, arrow=None, exitbox=None):
        """green sign facing -x (toward our oncoming traffic), centre yc, w wide"""
        h = 2.9
        with S.at(-.75, yc, 7.6):
            S.box((.08, w, h), (0, 0, 0), SIGNG, bev=.03); S.box((.02, w - .14, h - .14), (-.045, 0, 0), SIGNG, bev=0)
            S.box((.01, w - .1, .05), (-.058, 0, h / 2 - .09), SIGNW, bev=0); S.box((.01, w - .1, .05), (-.058, 0, -h / 2 + .09), SIGNW, bev=0)
            for sy in (-1, 1): S.box((.01, .05, h - .14), (-.058, sy * (w / 2 - .09), 0), SIGNW, bev=0)
            for i, (t, sz, dz) in enumerate(lines): S.text(t, sz, (-.06, 0, dz), SIGNW, rot=(pi / 2, 0, -pi / 2), font='din', ext=.004)
            if arrow:
                for q, yy in enumerate(arrow):
                    S.box((.012, .16, .55), (-.062, yy, -.95), SIGNW, bev=0); S.box((.012, .45, .3), (-.062, yy, -.62), SIGNW, bev=0, rot=(pi / 4, 0, 0)) if False else None
                    S.prism([(-.25, 0), (.25, 0), (0, .35)], -.068, -.056, SIGNW) if False else None
            if exitbox:
                with S.at(0, exitbox[0], h / 2 + .32):
                    S.box((.08, exitbox[1], .6), (0, 0, 0), SIGNG, bev=.02); S.text(exitbox[2], .34, (-.05, 0, 0), SIGNW, rot=(pi / 2, 0, -pi / 2), font='din', ext=.004)
            for sy in (-1, 1): S.box((.2, .12, .4), (.15, sy * (w / 2 - .5), h / 2 - .2), GALV, bev=.02)
    sign(-9.6, 5.6, [('Riverside Pkwy', .5, .45), ('EXIT 1/2 MILE', .42, -.35)], exitbox=(1.6, 2.0, 'EXIT 31B'))
    sign(-4.2, 5.8, [('DOWNTOWN', .62, .45), ('Lake St  Elm Ave', .38, -.35)])
    for yy, t in ((-9.6, 'EXIT ONLY'),):
        with S.at(-.78, yy, 5.9): S.box((.06, 5.6, .42), (0, 0, 0), SIGNY, bev=.01); S.text(t, .3, (-.04, 0, 0), mat('signk', '#1a1a1e', 'flat', grime=0), rot=(pi / 2, 0, -pi / 2), font='din', ext=.003)
    S.group('ctx'); S.box((60, 40, .3), (0, 0, -.15), ASPH, bev=0); S.group('gantry')
mark('gantry', (GX, 0, 0), note='gantry node origin (put it at any x on the road); legs at z +12.35 (our deck edge) and z 0 (median), so it spans OUR carriageway only; signs face -x, bottom y ~6.15')
S.box = TB

# =============================================================== OVERPASS (own node, built at x = OX)
S.group('over'); S.box = _box
with S.at(OX, 0, 0):
    S.box((11.0, 56, 1.4), (0, 0, 6.3), CONCW, bev=.05)                         # deck
    for q in range(6): S.box((.5, 54, 1.0), (-4.2 + q * 1.7, 0, 5.2), CONC, bev=.03)   # girders under
    for sx in (-1, 1):
        S.box((.35, 56, 1.05), (sx * 5.35, 0, 7.5), CONC, bev=.03)              # parapets
        for q in range(29): S.cyl(.03, 1.8, (sx * 5.35, -28 + q * 2, 8.9), GALV, seg=6)
        S.grid(lambda u, v, sx=sx: (sx * (5.35 + .25 * v * v), -28 + 56 * u, 8.0 + 1.6 * v), 56, 3, FENCE)
        S.box((.02, 56, .2), (sx * 5.55 + sx * .01, 0, 6.35), mat('stripeo', '#8a8478', 'flat', grime=.1), bev=0)
    for yc in (0, -14.0, 14.0):                                                  # piers: a row of columns on the median and beyond each barrier
        with S.at(0, yc, 0):
            S.box((9.5, 1.3, .9), (0, 0, 4.35), CONC, bev=.04)
            for xq in (-3.2, 0, 3.2): S.cyl(.45, 4.2, (xq, 0, 2.1 + (-6 if yc < -1 else 0) / 2 * 0), CONCD, seg=16)
    for yc in (-14.0,): S.box((9.5, 1.3, 6.0), (0, yc, -3.0), CONCD, bev=.02)      # the drop side: column footing down to the low ground
    for ys in (-1, 1): S.box((11, 4, 7.5), (0, ys * 29.5, 3.5), CONCW, bev=.05)   # abutments
    S.box((.02, 8, 1.0), (-5.52, 0, 6.2), mat('plaque', '#2a6a3a', 'flat', grime=0), bev=0); S.text('Oak Hill Rd', .55, (-5.54, 0, 6.2), SIGNW, rot=(pi / 2, 0, -pi / 2), font='din', ext=.004)
    S.group('ctx'); S.box((60, 60, .3), (0, 0, -.15), ASPH, bev=0); S.group('over')
mark('overpass', (OX, 0, 0), note='overpass node origin (put it at any x on the road); deck underside y ~4.7 (girders), 11 m wide along x; piers at z 0, +-14')
S.box = TB

# =============================================================== FAR BACKDROP (atlas f, static): city on -z, houses + trees below the drop on +z
S.group('far'); S.box = _box; rf = random.Random(77)
S.box((800, 380, .2), (0, 210, -.12), GRASSD, bev=0)
S.box((800, 300, .2), (0, -170, -6.12), GRASSD, bev=0)
for q in range(70):                                                              # tree belt along the far verge (left) and below the drop (right)
    tree(rf.uniform(-380, 380), rf.uniform(24, 34), 0, rf.uniform(.9, 1.5), q, rf, 10)
    tree(rf.uniform(-380, 380), rf.uniform(-34, -24), -6, rf.uniform(.9, 1.6), q + 1, rf, 10)
S.box((800, 7, .22), (0, -40, -6.0), mat('froad', '#6a6c72', 'concrete', var=.1), bev=0)   # frontage road below
for q in range(34):                                                              # power line poles along the frontage road
    S.cyl(.14, 11, (-390 + q * 24, -44.5, -.5), mat('pole', '#7a5a3a', 'wood'), seg=8); S.box((.15, 2.4, .15), (-390 + q * 24, -44.5, 4.4), mat('pole', '#7a5a3a', 'wood'), bev=.02)
for sy in (-1, 0, 1): S.cyl(.02, 800, (0, -44.5 + sy * 1.0, 4.55), BLK, 'x', 5)
for q in range(90):                                                              # houses below the drop (right side)
    x = -390 + q * 8.8 + rf.uniform(-1.5, 1.5); y = rf.uniform(-75, -52); w_ = rf.uniform(7, 10); d_ = rf.uniform(8, 11); h_ = rf.uniform(3, 5.5)
    S.box((w_, d_, h_), (x, y, -6 + h_ / 2), HOUSE[q % 5], bev=0)
    S.box((w_ + .6, d_ / 2 + .6, .3), (x, y - d_ / 4, -6 + h_ + 1.0), ROOF[q % 5], bev=0, rot=(.45, 0, 0)); S.box((w_ + .6, d_ / 2 + .6, .3), (x, y + d_ / 4, -6 + h_ + 1.0), ROOF[q % 5], bev=0, rot=(-.45, 0, 0))
    for k in range(int(w_ / 2.5)): S.box((1.0, .05, 1.2), (x - w_ / 2 + 1.3 + k * 2.5, y + d_ / 2 + .02, -6 + h_ * .55), WINW if k % 3 else WING, bev=0, seg=1)
    if q % 3 == 0: tree(x + rf.uniform(-5, 5), y + d_ / 2 + 3, -6, rf.uniform(.7, 1.2), q, rf, 10)
for q in range(60):                                                              # mid-rise city, left side
    x = -390 + q * 13 + rf.uniform(-3, 3); y = rf.uniform(55, 140); w_ = rf.uniform(10, 22); d_ = rf.uniform(10, 22); h_ = rf.uniform(8, 38) * (1.6 if q % 9 == 4 else 1)
    m = BLDS[q % 10]; S.box((w_, d_, h_), (x, y, h_ / 2), m, bev=0)
    fy = y - d_ / 2 - .05
    for k in range(int(h_ / 3.4)):
        S.box((w_ - 1.2, .08, 1.3), (x, fy, 2.2 + k * 3.4), (WINB, WING)[(q + k) % 2], bev=0, seg=1)
    S.box((w_ * .3, d_ * .3, 2.0), (x + rf.uniform(-2, 2), y, h_ + 1.0), ROOF[q % 5], bev=0)
    if q % 7 == 2: S.box((6, .3, 3), (x, fy - .4, h_ + 3.2), SIGNW, bev=0); S.box((6.2, .4, .3), (x, fy - .4, h_ + 1.6), DGALV, bev=0)    # blank billboard frame
for q in range(26):                                                              # downtown skyline, far left
    x = -300 + q * 24 + rf.uniform(-6, 6); y = rf.uniform(240, 330); w_ = rf.uniform(16, 32); h_ = rf.uniform(45, 150) * (1.3 if q % 5 == 2 else 1)
    m = BLDS[(q * 3) % 10]; S.box((w_, w_, h_), (x, y, h_ / 2), m, bev=0)
    fy = y - w_ / 2 - .1
    for k in range(int(h_ / 6)): S.box((w_ - 2, .2, 2.6), (x, fy, 4 + k * 6), (WINB, WING, WINB)[(q + k) % 3], bev=0, seg=1)
    if q % 4 == 1: S.box((w_ * .6, w_ * .6, h_ * .12), (x, y, h_ + h_ * .06), m, bev=0); S.cyl(.5, 18, (x, y, h_ * 1.12 + 9), DGALV, seg=6)
S.cyl(5, 6, (120, 80, 34), mat('wtank', '#5aa8d8', var=.05), seg=20); [S.cyl(.4, 31, (120 + 4 * math.cos(a), 80 + 4 * math.sin(a), 15.5), DGALV, seg=6) for a in (0, 2.1, 4.2)]   # water tower (blank)
S.box = TB

# =============================================================== LIGHT: late-afternoon sun from the right-ahead (three +z, +x), hard shadows
world('#b8d4ff', .9)
SUN = (.45, -.77, .45)
B.sun(SUN, 4.5, '#fff0d4', .8)

VIEWS = {'side': ((0, -16.5, 2.3), (0, -2, 1.4), 16), 'chase': ((-11, -9.6, .55), (20, -8.5, 1.4), 7), 'front': ((14, -7.8, .7), (-10, -9.2, 1.2), 7),
         'left': ((0, -8.9, 1.25), (0, 30, 3), 26), 'right': ((0, -10.2, 1.25), (0, -45, -3), 26), 'gantry': ((GX - 45, -6.0, 1.3), (GX, -6.0, 5.5), 16),
         'over': ((OX - 70, -6, 1.3), (OX, -2, 5), 30), 'high': ((-30, -40, 14), (10, 0, 0), 50)}
ATLAS = {'a': ['road'], 'gantry': ['gantry'], 'over': ['over'], 'f': ['far']}
KS = {'gantry': .5, 'over': .5, 'f': 1.0}
PIV = {'gantry': B.frame((GX, 0, 0), (0, -1, 0), (0, 0, 1)), 'over': B.frame((OX, 0, 0), (0, -1, 0), (0, 0, 1))}
EYES = [(x, y, z) for x in (-50, -14, 14, 50) for y in (-16.5, -9.6, -2.4, 6, 16) for z in (.4, 2.2)] + [(x, y, 14) for x in (-40, 40) for y in (-40, 10)] + [(0, -11.2, .5), (0, -.7, .5), (-20, -30, 20)]
for m_ in MARKS: print(m_)
EYES += [(X + dx, y, z) for X in (GX, OX) for dx in (-60, -20, 15) for y in (-9.6, -2.4, 6) for z in (1.2, 3)] + [(GX - 8, -6, 7.5), (OX - 8, -30, 6)]
B.install(KS, PIV, NOCULL=('far',), CULL=('gantry', 'over'))
bset.main(S, VIEWS, 'highway2015', ATLAS, EYES)
