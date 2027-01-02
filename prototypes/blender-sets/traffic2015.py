"""Vehicles for highway2015 (episode dark/032), baked with the highway's late-afternoon sun: a generic mid-size SUV in the same steel blue as
suv2015_cabin (the reporter's car), a semi truck (red long-nose tractor + white 16 m trailer) and a yellow box truck. Each body is its own
node (atlas_suv, atlas_semi, atlas_box) with its origin on the ground under the middle of the vehicle, nose toward +x; the wheels are
separate spinning nodes (atlas_wsuv, atlas_wsemi), one wheel each, symmetric, so the page clones one per wheel position and rolls it.
Original geometry only: no brand, badge, logo or real plate text anywhere (plain grilles, blank plates).

  /tmp/bpyv/bin/python traffic2015.py -- preview /tmp/tr.png suv,suvr,semi,box 35 10
  /tmp/bpyv/bin/python traffic2015.py -- bake /tmp/bk_trf 2048 1024 22 ; python3 pack.py /tmp/bk_trf sets/traffic2015

Use (pivots2015.js): const V = await loadBakedSet(THREE, './sets/traffic2015/'), P = await pivotParts(THREE, V, './sets/traffic2015/');
P.suv / P.semi / P.box are Groups to move (position = ground point under the middle, rotation.y = 0 drives toward +x, PI toward -x).
Wheels: clone P.wsuv / P.wsemi per WHEEL line below into the body Group, set its position (body-local) and quaternion from pivots.json,
then userData.turn(distance / R) rolls it forward. Marks (printed by preview/bake) are in NOTES.md.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bake2015 as B, bset, bmesh as _bm
reset(); S = Set(); pi = math.pi; r = random.Random(9)
_box = B.tiled(S, 1.2); TB = S.box; mark = B.marker(S); MARKS = B.MARKS

BODY = mat('body', '#3e6f9e', wear='#8ec0ea', wearamt=.15, var=.04, grime=.15)
RED = mat('redb', '#d42e26', wear='#ff8a78', wearamt=.15, var=.04, grime=.15); WHT = mat('whtb', '#f2f2ee', wear='#ffffff', wearamt=.1, var=.03, grime=.3)
YEL = mat('yelb', '#f2b618', wear='#ffe07a', wearamt=.15, var=.04, grime=.2); TEAL = mat('teal', '#14a8a0', 'flat', grime=.1); STRR = mat('strr', '#e84a2a', 'flat', grime=.1)
GLASS = mat('glassd', '#1c2a3c', 'flat', grime=0); GLASH = mat('glassh', '#5a7ea8', 'flat', grime=0)
BLK = mat('blk', '#1c1d22', wear='#4a4c54', wearamt=.2, var=.06); PLAS = mat('plas', '#2a2b31', var=.08); CHROME = mat('chrome', '#dfe4ea', wear='#ffffff', wearamt=.5, var=.04)
ALU = mat('alu', '#c4cad2', wear='#f0f4f8', wearamt=.3, var=.06); RUB = mat('rub', '#1a1a1e', var=.12); RIM = mat('rim', '#c8cdd4', wear='#ffffff', wearamt=.3, var=.05)
LAMP = mat('lamp', '#eef4fa', 'flat', grime=0); AMB = mat('amb', '#ffa82a', 'flat', grime=0); TAIL = mat('tail', '#d8201c', 'flat', grime=0)
PLATE = mat('plate', '#f4f4ee', 'flat', grime=.1); PLATEB = mat('plateb', '#2a5ab8', 'flat', grime=0); GREY = mat('greyt', '#8a9098', var=.06); DGREY = mat('dgrey', '#4a4e56', var=.06)
ASPH = mat('asph', '#64666e', 'concrete', var=.1)

def solid(poly, y0, y1, m):
    """(x, z) outline extruded across y from y0 to y1; normals out"""
    bm = _bm.new(); vs = [bm.verts.new((x, y0, z)) for x, z in poly]; f = bm.faces.new(vs)
    ex = _bm.ops.extrude_face_region(bm, geom=[f]); nv = [e for e in ex['geom'] if isinstance(e, _bm.types.BMVert)]; _bm.ops.translate(bm, verts=nv, vec=(0, y1 - y0, 0))
    _bm.ops.recalc_face_normals(bm, faces=bm.faces[:]); _bm.ops.triangulate(bm, faces=[q for q in bm.faces if len(q.verts) > 4], quad_method='BEAUTY', ngon_method='EAR_CLIP')
    bm.verts.index_update(); V = [v.co[:] for v in bm.verts]; F = [[v.index for v in q.verts] for q in bm.faces]; bm.free(); S.add(V, F, m, tc=np.array(V))
def hull(pts, m):
    bm = _bm.new(); [bm.verts.new(p) for p in pts]; _bm.ops.convex_hull(bm, input=bm.verts[:]); _bm.ops.recalc_face_normals(bm, faces=bm.faces[:])
    _bm.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts[:], edges=bm.edges[:]); bm.verts.index_update(); V = [v.co[:] for v in bm.verts]; F = [[v.index for v in q.verts] for q in bm.faces]; bm.free(); S.add(V, F, m, tc=np.array(V))
def arch_pts(xc, zc, R, n=12): return [(xc + R * math.cos(a), zc + R * math.sin(a)) for a in [pi - pi * i / n for i in range(n + 1)]]
def flare(xc, zc, R, y, w, m):
    S.lathe([(R, -w / 2), (R + .07, -w / 2), (R + .07, w / 2), (R, w / 2)], (xc, y, zc), m, 20, rot=(pi / 2, 0, 0), a0=-.15, a1=pi + .15)
def wheel(R, w, rimr, m_rim=RIM, spokes=6, dual=False):
    """symmetric wheel at the local origin, axle along y"""
    S.lathe([(0, -w / 2 + .02), (rimr, -w / 2 + .01), (R - .05, -w / 2), (R, -w / 2 + .05), (R, w / 2 - .05), (R - .05, w / 2), (rimr, w / 2 - .01), (0, w / 2 - .02)], (0, 0, 0), RUB, 32, rot=(pi / 2, 0, 0))
    for sy in (-1, 1):
        S.cyl(rimr, .02, (0, sy * (w / 2 - .02), 0), m_rim, 'y', 24, bev=.006)
        S.cyl(rimr * .3, .04, (0, sy * (w / 2 - .0), 0), CHROME, 'y', 16, bev=.01)
        for k in range(spokes):
            a = k * math.tau / spokes; S.box((rimr * .9, .02, rimr * .16), (math.cos(a) * rimr * .55, sy * (w / 2 + .005), math.sin(a) * rimr * .55), m_rim, bev=.006, rot=(0, -a, 0))
        for k in range(spokes): a = (k + .5) * math.tau / spokes; S.box((rimr * .5, .012, rimr * .22), (math.cos(a) * rimr * .62, sy * (w / 2 - .008), math.sin(a) * rimr * .62), PLAS, bev=.003, rot=(0, -a, 0))

# =============================================================== SUV (at Y = 0)
SUVR, SUVW = .36, .24
SUV_WHEELS = [(1.35, .8), (1.35, -.8), (-1.35, .8), (-1.35, -.8)]
S.group('suv')
prof = [(-2.3, .38)] + arch_pts(-1.35, .38, .44) + arch_pts(1.35, .38, .44) + [(2.3, .38), (2.4, .5), (2.42, .74), (2.32, .95), (1.9, 1.0), (1.0, 1.04), (-2.15, 1.04), (-2.33, .98), (-2.38, .62)]
solid(prof, -.92, .92, BODY)
hull([(x, y, z) for x, y, z in [(1.0, -.86, 1.02), (1.0, .86, 1.02), (-2.18, -.86, 1.02), (-2.18, .86, 1.02), (.12, -.72, 1.68), (.12, .72, 1.68), (-2.06, -.72, 1.68), (-2.06, .72, 1.68)]], GLASS)
S.box((2.2, 1.46, .05), (-.96, 0, 1.69), BODY, bev=.02)                                     # roof
for sy in (-1, 1):
    S.pipe([(1.0, sy * .87, 1.03), (.12, sy * .73, 1.69)], .05, BODY, seg=8)                    # A pillar
    S.box((.12, .06, .66), (-.55, sy * .81, 1.36), BODY, bev=.02, rot=(sy * .2, 0, 0))            # B pillar
    S.box((.2, .06, .66), (-1.5, sy * .81, 1.36), BODY, bev=.02, rot=(sy * .2, 0, 0))             # C pillar
    S.box((.16, .06, .66), (-2.1, sy * .8, 1.35), BODY, bev=.02, rot=(sy * .2, .06, 0))           # D pillar
    S.box((3.0, .03, .03), (-.5, sy * .865, 1.03), CHROME, bev=.008)                             # window chrome line
    S.box((.7, .012, .14), (-.2, sy * .775, 1.42), GLASH, bev=0, seg=1, rot=(sy * .2, 0, 0))       # sky glint on the side glass
    S.pipe([(.0, sy * .6, 1.72), (-.1, sy * .6, 1.76), (-1.85, sy * .6, 1.76), (-1.95, sy * .6, 1.72)], .02, BLK, seg=6, fil=.08)   # roof rails
    for xx in (.92, -.55, -1.5): S.box((.012, .012, .6), (xx, sy * .922, .7), PLAS, bev=0, seg=1)  # door gaps
    for xx in (.55, -.95): S.box((.18, .03, .04), (xx, sy * .935, .92), CHROME, bev=.012)
    with S.at(.82, sy * 1.0, 1.08, rz=-sy * .15):                                                # mirrors
        S.box((.1, .2, .14), (0, 0, 0), BODY, bev=.035); S.box((.03, .18, .12), (-.045, 0, 0), BLK, bev=.01); S.box((.06, .1, .02), (.02, sy * -.08, -.06), AMB, bev=.005)
    for xc in (1.35, -1.35): flare(xc, .38, .45, sy * .9, .08, BLK)
    S.box((1.8, .04, .12), (0, sy * .92, .42), BLK, bev=.02)                                      # side skirt
S.box((.08, 1.7, .32), (2.42, 0, .47), BLK, bev=.03)                                              # front bumper lower
with S.at(2.4, 0, .78):                                                                           # plain grille (no badge), lamps
    S.box((.05, 1.0, .26), (0, 0, 0), BLK, bev=.03)
    for q in range(5): S.box((.03, .96, .02), (.02, 0, -.1 + q * .05), CHROME, bev=.006)
    for sy in (-1, 1): S.box((.08, .36, .14), (-.03, sy * .66, .04), LAMP, bev=.03); S.box((.04, .3, .03), (.0, sy * .66, -.04), AMB, bev=.01)
    for sy in (-1, 1): S.cyl(.045, .04, (.02, sy * .6, -.27), LAMP, 'x', 14, bev=.01)
    S.box((.02, .32, .1), (.04, 0, -.24), PLATE, bev=.005); S.box((.022, .32, .02), (.045, 0, -.2), PLATEB, bev=0)
for sy in (-1, 1): S.box((.05, .16, .4), (-2.37, sy * .76, 1.08), TAIL, bev=.02)                   # tail lamps
S.box((.06, 1.2, .5), (-2.36, 0, 1.3), GLASS, bev=.02); S.box((.06, 1.7, .3), (-2.4, 0, .5), BLK, bev=.03)
S.box((.02, .32, .16), (-2.42, 0, .8), PLATE, bev=.005); S.box((.022, .32, .025), (-2.43, 0, .86), PLATEB, bev=0)
S.cyl(.04, .14, (-2.44, .45, .33), CHROME, 'x', 12)                                                # exhaust
S.box((1.6, 1.5, .02), (1.6, 0, 1.0), BODY, bev=.01) if False else None
S.box((1.25, .006, .012), (1.65, .3, 1.035), mat('hcrease', '#34618c', 'flat', grime=.1), bev=0, rot=(0, .04, 0)); S.box((1.25, .006, .012), (1.65, -.3, 1.035), mat('hcrease', '#34618c', 'flat', grime=.1), bev=0, rot=(0, .04, 0))
S.group('ctx')
S.box((12, 8, .2), (0, 0, -.1), ASPH, bev=0)
for x, y in SUV_WHEELS:
    with S.at(x, y, SUVR): wheel(SUVR, SUVW, .24)
mark('suv', (0, 0, 0), note='SUV node: ground point under the middle; 4.8 long (x -2.4..2.4), 1.84 wide, roof rails y ~1.78; nose +x')
for i, (x, y) in enumerate(SUV_WHEELS): MARKS.append(f'WHEEL suv{i}  at ({x}, {SUVR}, {-y}) body-local  (clone atlas_wsuv, R {SUVR})')

# =============================================================== SEMI: tractor + trailer (at Y = 40)
SEMR, SEMW = .52, .3
Y2 = 40.0
SEMI_WHEELS = [(4.75, 1.0), (4.75, -1.0)] + [(x, sy * d) for x in (.15, -1.2) for sy in (1, -1) for d in (.72, 1.06)] + [(x, sy * d) for x in (-9.3, -10.55) for sy in (1, -1) for d in (.72, 1.06)]
S.group('semi')
with S.at(0, Y2, 0):
    S.box((13.6, .22, .25), (-2.2, .42, 1.0), BLK, bev=.01); S.box((13.6, .22, .25), (-2.2, -.42, 1.0), BLK, bev=.01) if False else None
    for sy in (-1, 1): S.box((7.4, .2, .28), (2.3, sy * .42, .95), BLK, bev=.01)                  # tractor frame rails
    # long nose, cab, sleeper
    hull([(6.35, -.95, 1.05), (6.35, .95, 1.05), (6.35, -.85, 2.0), (6.35, .85, 2.0), (4.1, -1.15, .95), (4.1, 1.15, .95), (4.1, -1.05, 2.25), (4.1, 1.05, 2.25)], RED)
    with S.at(6.38, 0, 1.5):                                                                      # plain chrome grille
        S.box((.08, 1.3, .95), (0, 0, 0), CHROME, bev=.03)
        for q in range(11): S.box((.05, 1.2, .03), (.04, 0, -.4 + q * .08), BLK, bev=.004)
    S.box((.35, 2.5, .3), (6.5, 0, .85), CHROME, bev=.06)                                          # bumper
    for sy in (-1, 1):
        S.box((.5, .3, .2), (6.05, sy * 1.0, 1.55), LAMP, bev=.05, rot=(0, .2, 0)); S.box((.1, .12, .08), (6.2, sy * 1.08, 1.32), AMB, bev=.02)
        S.lathe([(.58, -.2), (.66, -.2), (.66, .2), (.58, .2)], (4.75, sy * 1.0, SEMR), RED, 18, rot=(pi / 2, 0, 0), a0=-.1, a1=pi * .75)    # front fenders
    hull([(4.1, -1.2, .95), (4.1, 1.2, .95), (4.1, -1.15, 3.0), (4.1, 1.15, 3.0), (2.4, -1.25, .95), (2.4, 1.25, .95), (2.4, -1.22, 3.1), (2.4, 1.22, 3.1), (3.95, -1.0, 3.05), (3.95, 1.0, 3.05)], RED)
    hull([(4.13, -1.05, 2.3), (4.13, 1.05, 2.3), (3.75, -1.0, 2.95), (3.75, 1.0, 2.95), (4.0, -1.05, 2.3), (3.6, -1.0, 2.95), (4.0, 1.05, 2.3), (3.6, 1.0, 2.95)], GLASS)   # windscreen
    S.box((.03, 1.9, .06), (3.98, 0, 2.63), RED, bev=.01)
    for sy in (-1, 1):
        S.box((.9, .03, .6), (3.2, sy * 1.235, 2.45), GLASS, bev=.01)                               # door window
        S.box((1.3, .02, .02), (3.2, sy * 1.25, 1.35), CHROME, bev=.005); S.box((.2, .04, .04), (2.75, sy * 1.26, 1.9), CHROME, bev=.01)
        S.pipe([(2.45, sy * 1.35, 1.0), (2.45, sy * 1.35, 4.0)], .09, CHROME, seg=12)               # exhaust stacks
        S.cyl(.11, .3, (2.45, sy * 1.35, 4.05), CHROME, seg=12)
        S.pipe([(4.0, sy * 1.25, 2.4), (4.35, sy * 1.55, 2.4), (4.35, sy * 1.55, 3.0)], .02, CHROME, seg=6, fil=.08); S.box((.08, .2, .45), (4.35, sy * 1.6, 2.7), BLK, bev=.02)   # mirrors
        S.cyl(.33, 1.4, (1.7, sy * 1.05, .85), ALU, 'x', 20, bev=.03)                               # fuel tanks
        for xx in (1.15, 2.25): S.cyl(.345, .06, (xx, sy * 1.05, .85), BLK, 'x', 20, bev=.01)
        S.box((.5, .12, .5), (3.0, sy * 1.28, .6), ALU, bev=.02)                                     # steps
    hull([(2.4, -1.25, .95), (2.4, 1.25, .95), (2.4, -1.22, 3.1), (2.4, 1.22, 3.1), (.6, -1.25, .95), (.6, 1.25, .95), (.6, -1.22, 3.55), (.6, 1.22, 3.55), (2.3, -1.15, 3.6), (2.3, 1.15, 3.6)], RED)   # sleeper
    S.box((1.6, 2.36, .02), (1.5, 0, 3.58), RED, bev=.01) if False else None
    S.box((.05, 2.2, .05), (3.95, 0, 3.1), AMB, bev=.01)                                            # cab marker lights
    for q in range(5): S.box((.06, .14, .05), (4.0, -.56 + q * .28, 3.08), AMB, bev=.01)
    S.box((1.4, 2.0, .12), (-.4, 0, 1.2), BLK, bev=.02); S.cyl(.6, .08, (-.5, 0, 1.3), DGREY, seg=20)   # fifth wheel
    for sy in (-1, 1): S.box((1.9, .5, .06), (-.55, sy * .95, 1.55), BLK, bev=.02)                 # drive axle mud flaps / fenders
    for sy in (-1, 1): S.box((.02, .5, .7), (-1.9, sy * .95, .9), RUB, bev=.005)
    # trailer: 16 m box
    S.box((16.0, 2.6, 2.8), (-9.0, 0, 2.65), WHT, bev=.03)
    for sy in (-1, 1):
        S.box((15.6, .02, .14), (-9.0, sy * 1.311, 1.7), TEAL, bev=0, seg=1); S.box((15.6, .02, .05), (-9.0, sy * 1.311, 1.55), STRR, bev=0, seg=1)
        for q in range(31): S.box((.05, .02, 2.76), (-16.9 + q * .52, sy * 1.305, 2.65), mat('rib', '#e2e2de', var=.03), bev=.005)       # side posts
        S.box((7.0, .03, .6), (-5.0, sy * 1.25, .95), WHT, bev=.01)                                  # side skirts
        for q in range(6): S.box((.1, .03, .06), (-2.0 - q * 2.6, sy * 1.312, 1.35), AMB, bev=.01)
        S.box((.6, .06, .05), (-10.0, sy * 1.3, 1.3), BLK, bev=.01)
    S.box((.04, 2.6, 2.8), (-17.02, 0, 2.65), WHT, bev=.01)                                          # rear doors
    S.box((.03, .02, 2.7), (-17.05, 0, 2.65), GREY, bev=0)
    for sy in (-1, 1):
        for zz in (1.6, 2.6, 3.6): S.box((.05, .15, .06), (-17.06, sy * 1.2, zz), GREY, bev=.01)
        for yy in (.3, .6): S.pipe([(-17.06, sy * yy, 1.4), (-17.06, sy * yy, 3.9)], .02, GREY, seg=6)
        S.box((.05, .2, .1), (-17.08, sy * 1.1, 1.18), TAIL, bev=.01)
    S.box((.15, 2.3, .15), (-16.6, 0, .55), GREY, bev=.02); [S.box((.08, .08, .65), (-16.6, sy * 1.0, .85), GREY, bev=.01) for sy in (-1, 1)]   # underride guard
    S.box((8.5, .2, .22), (-12.5, .45, 1.15), BLK, bev=.01); S.box((8.5, .2, .22), (-12.5, -.45, 1.15), BLK, bev=.01)
    for sy in (-1, 1): S.cyl(.05, 1.1, (-4.3, sy * .9, .68), GREY, seg=10); S.box((.25, .25, .04), (-4.3, sy * .9, .12), GREY, bev=.01)   # landing gear
    for sy in (-1, 1): S.box((2.6, .5, .06), (-9.9, sy * .9, 1.25), BLK, bev=.02) if False else None
S.group('ctx')
S.box((30, 8, .2), (-4.5, Y2, -.1), ASPH, bev=0)
for x, y in SEMI_WHEELS:
    with S.at(x, Y2 + y, SEMR): wheel(SEMR, SEMW, .3, ALU, 10)
mark('semi', (0, Y2, 0), note='semi node: origin on the ground at the tractor drive axles; rear of trailer x -17.1, nose x +6.6 (23.7 long), 2.6 wide, trailer top y 4.05, stacks 4.2; nose +x')
for i, (x, y) in enumerate(SEMI_WHEELS): MARKS.append(f'WHEEL semi{i}  at ({x}, {SEMR}, {-y}) body-local  (clone atlas_wsemi, R {SEMR})')

# =============================================================== BOX TRUCK (at Y = 80)
Y3 = 80.0
BOX_WHEELS = [(2.6, 1.0), (2.6, -1.0)] + [(-2.9, sy * d) for sy in (1, -1) for d in (.72, 1.06)]
S.group('box')
with S.at(0, Y3, 0):
    for sy in (-1, 1): S.box((7.6, .2, .25), (-.6, sy * .42, .9), BLK, bev=.01)
    hull([(4.1, -1.0, .9), (4.1, 1.0, .9), (4.1, -.9, 1.6), (4.1, .9, 1.6), (3.0, -1.1, .85), (3.0, 1.1, .85), (3.0, -1.05, 1.75), (3.0, 1.05, 1.75)], YEL)
    hull([(3.05, -1.15, .85), (3.05, 1.15, .85), (2.9, -1.1, 1.8), (2.9, 1.1, 1.8), (2.2, -1.05, 2.75), (2.2, 1.05, 2.75), (1.2, -1.15, .85), (1.2, 1.15, .85), (1.2, -1.1, 2.8), (1.2, 1.1, 2.8)], YEL)
    hull([(2.93, -1.0, 1.85), (2.93, 1.0, 1.85), (2.26, -.95, 2.68), (2.26, .95, 2.68), (2.85, -1.0, 1.85), (2.2, -.95, 2.68), (2.85, 1.0, 1.85), (2.2, .95, 2.68)], GLASS)
    with S.at(4.12, 0, 1.2):
        S.box((.05, 1.1, .5), (0, 0, 0), BLK, bev=.02)
        for q in range(5): S.box((.03, 1.0, .03), (.02, 0, -.18 + q * .09), CHROME, bev=.005)
        for sy in (-1, 1): S.box((.06, .28, .16), (-.02, sy * .78, .12), LAMP, bev=.03)
    S.box((.25, 2.3, .28), (4.2, 0, .75), DGREY, bev=.05)
    for sy in (-1, 1):
        S.box((.8, .03, .6), (1.9, sy * 1.12, 2.2), GLASS, bev=.01); S.box((.2, .04, .04), (1.55, sy * 1.135, 1.75), CHROME, bev=.01)
        S.pipe([(2.6, sy * 1.1, 2.1), (2.8, sy * 1.35, 2.1), (2.8, sy * 1.35, 2.6)], .02, CHROME, seg=6, fil=.06); S.box((.06, .16, .35), (2.8, sy * 1.4, 2.35), BLK, bev=.02)
        S.lathe([(.56, -.18), (.63, -.18), (.63, .18), (.56, .18)], (2.6, sy * 1.0, .52), YEL, 18, rot=(pi / 2, 0, 0), a0=-.1, a1=pi * .8)
        S.cyl(.25, .9, (.5, sy * 1.0, .7), ALU, 'x', 18, bev=.02)
    S.box((7.3, 2.5, 2.7), (-2.75, 0, 2.5), mat('boxw', '#eceae4', wear='#ffffff', wearamt=.1, var=.03, grime=.35), bev=.03)
    for sy in (-1, 1):
        S.box((7.1, .02, .3), (-2.75, sy * 1.262, 1.5), STRR, bev=0, seg=1); S.box((7.1, .02, .06), (-2.75, sy * 1.262, 1.72), mat('strb', '#1a4ab8', 'flat', grime=0), bev=0, seg=1)
        for q in range(4): S.box((.08, .03, .05), (-.4 - q * 2.1, sy * 1.265, 1.2), AMB, bev=.01)
    S.box((.04, 2.4, 2.5), (-6.42, 0, 2.45), mat('door', '#d8d6d0', var=.04), bev=.01)
    for q in range(9): S.box((.03, 2.4, .02), (-6.45, 0, 1.3 + q * .28), GREY, bev=0)
    for sy in (-1, 1): S.box((.05, .18, .1), (-6.44, sy * 1.1, 1.0), TAIL, bev=.01)
    S.box((.14, 2.2, .14), (-6.3, 0, .55), GREY, bev=.02)
S.group('ctx')
S.box((16, 8, .2), (-1, Y3, -.1), ASPH, bev=0)
for x, y in BOX_WHEELS:
    with S.at(x, Y3 + y, SEMR): wheel(SEMR, SEMW, .3, ALU, 10)
mark('box', (0, Y3, 0), note='box truck node: ground point mid-frame; 10.7 long (x -6.5..4.3), 2.5 wide, 3.85 high; nose +x')
for i, (x, y) in enumerate(BOX_WHEELS): MARKS.append(f'WHEEL box{i}  at ({x}, {SEMR}, {-y}) body-local  (clone atlas_wsemi, R {SEMR})')

# =============================================================== WHEELS (own spinning nodes, high up, no ground under them)
S.group('wsuv')
with S.at(0, 120, 30): wheel(SUVR, SUVW, .24)
S.group('wsemi')
with S.at(0, 130, 30): wheel(SEMR, SEMW, .3, ALU, 10)

world('#b8d4ff', .9)
B.sun((.45, -.77, .45), 4.5, '#fff0d4', .8)
VIEWS = {'suv': ((5, -6, 1.6), (0, 0, .9), 6.5), 'suvr': ((-6, 5, 1.2), (0, 0, .9), 6.5), 'semi': ((8, Y2 - 12, 2.0), (-4, Y2, 1.8), 26), 'box': ((7, Y3 - 9, 1.8), (-1, Y3, 1.6), 12),
         'wheels': ((3, 118, 30.3), (0, 125, 30), 12)}
ATLAS = {'suv': ['suv'], 'semi': ['semi'], 'box': ['box'], 'wsuv': ['wsuv'], 'wsemi': ['wsemi']}
KS = {'suv': 1.0, 'semi': 1.0, 'box': .5, 'wsuv': .25, 'wsemi': .25}
ID = lambda o: B.frame(o, (0, -1, 0), (0, 0, 1))
PIV = {'suv': ID((0, 0, 0)), 'semi': ID((0, Y2, 0)), 'box': ID((0, Y3, 0)), 'wsuv': B.frame((0, 120, 30), (0, 1, 0), (0, 0, 1)), 'wsemi': B.frame((0, 130, 30), (0, 1, 0), (0, 0, 1))}
def ring(c, rad, zs): return [(c[0] + rad * math.cos(a), c[1] + rad * math.sin(a), z) for a in [k * math.tau / 10 for k in range(10)] for z in zs]
EYES = ring((0, 0), 7, (.4, 1.5, 3.5)) + ring((-4, Y2), 16, (.5, 2.0, 5.0)) + ring((-1, Y3), 10, (.5, 2.0, 4.5)) + [(0, 0, 8), (-4, Y2, 12), (-1, Y3, 10)]
for m_ in MARKS: print(m_)
B.install(KS, PIV, CULL=('suv', 'semi', 'box'))
bset.main(S, VIEWS, 'traffic2015', ATLAS, EYES)
