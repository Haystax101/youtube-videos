"""suburb2019 (episode dark/035, the NULL number plate): a sunny Southern California suburb, late afternoon, low golden sun, long shadows.
One script, three sets (env SET):
  SET=home  -> sets/suburb2019   HOME: a single-storey stucco ranch house with a red tile roof, the two-car garage open (workbench, pegboard,
             shelves, fridge, bike), a concrete driveway with his dark-red sedan parked nose-in (the rear plate recess is EMPTY: the page screws a
             live NULL plate on), lawn, flower beds, agaves, two palms, a mailbox on a post, bins; the street, neighbours both sides and across.
  SET=hall  -> sets/house2019    his entry hall seen from inside (cut-open front), the front-door OPENING in the back wall (the page hangs a live
             door leaf with a mail slot), doormat, console table, mirror, coat hooks, runner, sidelight; the sunny porch and yard outside.
             Plus (x +12) a family kitchen (cut open): breakfast table, chairs, counters, window over the sink, fridge, dog bed.
  SET=city  -> sets/downtown2019 a small-town California main street: Spanish-revival stucco shops with awnings and invented signs, palms in
             the sidewalk, parking meters along the kerb, parked generic cars (one with a mud-caked unreadable plate), hydrant, bench.
All original geometry, no pack models, no brands or logos, no real plate designs (plates are plain white with invented letters): no credits owed.

  SET=home /tmp/bpyv/bin/python suburb2019.py -- preview /tmp/sb.png plate,drive,garage,porch,across 35 10
  SET=home /tmp/bpyv/bin/python suburb2019.py -- bake /tmp/bk_sb 2048 1024 22 ; python3 pack.py /tmp/bk_sb sets/suburb2019
  SET=hall ... -> sets/house2019 ;  SET=city ... -> sets/downtown2019
Axes (three.js, as loadBakedSet returns them): x right, y up, z toward the camera side (three z = -blender y). Marks are printed by preview/bake.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bake2015 as B, bset
reset(); S = Set(); r = random.Random(35); pi = math.pi
def J(a): return r.uniform(-a, a)
_box = B.tiled(S, .9); TB = S.box; mark = B.marker(S); MARKS = B.MARKS
WHICH = os.environ.get('SET', 'home')

# ---------------------------------------------------------------- materials (warm California colours, nothing white: george, "too bright makes stuff look faded")
ASPH = mat('asph', '#4a4a50', 'concrete', var=.12, grime=.25); ASPHD = mat('asphd', '#3c3c42', 'concrete', var=.1, grime=.1); LINEY = mat('liney', '#d8b040', 'flat', grime=.2)
CONC = mat('conc', '#a49c8e', 'concrete', var=.12, grime=.45); CONCD = mat('concd', '#8e877a', 'concrete', var=.1, grime=.4); JOINT = mat('joint', '#5e5850', 'flat', grime=.1)
KERB = mat('kerb', '#b0a898', 'concrete', var=.1, grime=.5); OIL = mat('oil', '#4a4640', 'flat', grime=0)
GRASS = mat('grass', '#5a8a34', 'concrete', var=.25, grime=.15); GRASS2 = mat('grass2', '#6e9a3e', 'concrete', var=.25, grime=.1); SOIL = mat('soil', '#5a4030', 'concrete', var=.2, grime=.2)
MULCH = mat('mulch', '#6a4a30', 'concrete', var=.3, grime=.2); STONE = mat('stone', '#9a8e7e', 'concrete', var=.18, grime=.3)
STUC = mat('stuc', '#d8b896', 'concrete', var=.08, grime=.35); STUC2 = mat('stuc2', '#c8a0a0', 'concrete', var=.08, grime=.35); STUC3 = mat('stuc3', '#b8c0a0', 'concrete', var=.08, grime=.35)
STUC4 = mat('stuc4', '#d0a878', 'concrete', var=.08, grime=.35); STUC5 = mat('stuc5', '#a8b8c0', 'concrete', var=.08, grime=.35)
TRIM = mat('trim', '#d4ccbc', var=.05, grime=.35); TRIMD = mat('trimd', '#5a4a3a', wear='#8a7a6a', wearamt=.3, var=.06)
TILE = mat('tile', '#b0503a', 'concrete', var=.18, grime=.35); TILED = mat('tiled', '#8a3a2a', 'concrete', var=.15, grime=.3)
GLASS = mat('glassd', '#2a3a4a', 'flat', grime=0); GLASH = mat('glassh', '#6a88a8', 'flat', grime=0); CURT = mat('clcurt', '#c8b890', 'cloth', var=.08)
DOORR = mat('doorr', '#2a5a6a', wear='#5a8a9a', wearamt=.3, var=.05); BRASS = mat('brass', '#c8a040', wear='#f0d890', wearamt=.5, var=.05)
GDOOR = mat('gdoor', '#cfc6b4', var=.04, grime=.35); WOOD = mat('wood', '#9a6a40', 'wood', col2='#7a4a28'); WOODL = mat('woodl', '#b08458', 'wood', col2='#8a6038')
PEG = mat('peg', '#a88a5c', 'wood', col2='#8a6a40', grime=.3); METAL = mat('metal', '#7a8088', wear='#c0c8d0', wearamt=.4, var=.06); RED = mat('redt', '#c83a2a', wear='#f08a70', wearamt=.3)
BLUEP = mat('bluep', '#2a5a9a', wear='#7aa0d0', wearamt=.3); YELP = mat('yelp', '#e0a830', wear='#f8d890', wearamt=.3); GREENP = mat('greenp', '#3a7a4a', wear='#8ac09a', wearamt=.3)
CARD = mat('card', '#b08a5a', 'concrete', var=.15, grime=.3); PLAS = mat('plas', '#2a2b31', var=.08); RUB = mat('rub', '#1c1c20', var=.12)
BIN1 = mat('bin1', '#2a4a2a', var=.06, grime=.3); BIN2 = mat('bin2', '#2a3a5a', var=.06, grime=.3); BIN3 = mat('bin3', '#3a3a3e', var=.06, grime=.3)
LEAF = mat('leaf', '#3e7a3a', var=.2, grime=.1); LEAF2 = mat('leaf2', '#5a9a44', var=.2, grime=.1); LEAFD = mat('leafd', '#2e5a2a', var=.2, grime=.1)
AGAVE = mat('agave', '#6a9a8a', var=.15, grime=.1); FLOWR = mat('flowr', '#d8406a', 'flat', grime=.1); FLOWO = mat('flowo', '#e88a2a', 'flat', grime=.1); FLOWP = mat('flowp', '#8a5ad0', 'flat', grime=.1)
PALM = mat('palm', '#8a6a48', 'wood', col2='#6a4a30', wear='#b09070', wearamt=.3); PALM2 = mat('palm2', '#a08060', var=.1); FROND = mat('frond', '#3a8a3a', var=.18, grime=.15); FROND2 = mat('frond2', '#5aa84a', var=.16, grime=.1)
PALMH = mat('palmh', '#6a7a3a', var=.12); BARK = mat('bark', '#5a4a3a', 'wood', col2='#3a2e24')
HILL = mat('hill', '#8a8a5a', 'concrete', var=.2, grime=.1); HILL2 = mat('hill2', '#7a7e58', 'concrete', var=.2, grime=.1); HILLF = mat('hillf', '#a09a7a', 'concrete', var=.15, grime=0)
POLE = mat('pole', '#6a6e72', wear='#a8acb0', wearamt=.3, var=.05); LAMPG = mat('bulbsl', '#fff0c8', glow=2)
PLATEW = mat('platew', '#e8e6dc', 'flat', grime=.15); PLATEK = mat('platek', '#1e2a5a', 'flat', grime=0); MUD = mat('mud', '#6a4e34', 'concrete', var=.3, grime=.2); MUD2 = mat('mud2', '#8a6a48', 'concrete', var=.3, grime=.1)
CHROME = mat('chrome', '#c8ccd2', wear='#ffffff', wearamt=.5, var=.04); LAMPC = mat('lampc', '#e8e4d8', 'flat', grime=0); TAIL = mat('tail', '#c8201c', 'flat', grime=0); AMB = mat('amb', '#e89a2a', 'flat', grime=0)
BLK = mat('blk', '#1c1d22', wear='#4a4c54', wearamt=.2, var=.06); RIM = mat('rim', '#a8aeb6', wear='#e0e4e8', wearamt=.3, var=.05); TINT = mat('tint', '#1a2430', 'flat', grime=0)

# ---------------------------------------------------------------- shared pieces
def solid(poly, y0, y1, m):
    """(x, z) outline extruded across y from y0 to y1; normals out"""
    import bmesh as _bm
    bm = _bm.new(); vs = [bm.verts.new((x, y0, z)) for x, z in poly]; f = bm.faces.new(vs)
    ex = _bm.ops.extrude_face_region(bm, geom=[f]); nv = [e for e in ex['geom'] if isinstance(e, _bm.types.BMVert)]; _bm.ops.translate(bm, verts=nv, vec=(0, y1 - y0, 0))
    _bm.ops.recalc_face_normals(bm, faces=bm.faces[:]); _bm.ops.triangulate(bm, faces=[q for q in bm.faces if len(q.verts) > 4], quad_method='BEAUTY', ngon_method='EAR_CLIP')
    bm.verts.index_update(); V = [v.co[:] for v in bm.verts]; F = [[v.index for v in q.verts] for q in bm.faces]; bm.free(); S.add(V, F, m, tc=np.array(V))
def hull(pts, m):
    import bmesh as _bm
    bm = _bm.new(); [bm.verts.new(p) for p in pts]; _bm.ops.convex_hull(bm, input=bm.verts[:]); _bm.ops.recalc_face_normals(bm, faces=bm.faces[:])
    _bm.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts[:], edges=bm.edges[:]); bm.verts.index_update(); V = [v.co[:] for v in bm.verts]; F = [[v.index for v in q.verts] for q in bm.faces]; bm.free(); S.add(V, F, m, tc=np.array(V))
def arch_pts(xc, zc, R, n=10): return [(xc + R * math.cos(a), zc + R * math.sin(a)) for a in [pi - pi * i / n for i in range(n + 1)]]
CARM = {}
def car(col, plate='blank', text='', seed=0):
    """generic mid-size sedan, nose toward local +x, base on the ground, centre at the origin: 4.6 long (x -2.3..2.3), 1.8 wide. No badges.
    plate: 'blank' (invented letters in text), 'none' (the empty recess: the page adds a live plate), 'mud' (caked, unreadable)"""
    if col not in CARM: CARM[col] = mat('car' + col[1:], col, wear='#e8e0d8', wearamt=.1, var=.03, grime=.18)
    BD = CARM[col]; rr = random.Random(seed)
    prof = [(-2.3, .34)] + arch_pts(-1.42, .33, .42) + arch_pts(1.38, .33, .42) + [(2.3, .34), (2.36, .5), (2.34, .72), (2.2, .82), (1.2, .9), (-1.6, .92), (-2.22, .9), (-2.34, .74), (-2.36, .5)]
    solid(prof, -.89, .89, BD)
    hull([(1.15, -.82, .9), (1.15, .82, .9), (-1.62, -.82, .92), (-1.62, .82, .92), (.35, -.68, 1.42), (.35, .68, 1.42), (-1.1, -.68, 1.43), (-1.1, .68, 1.43)], TINT)
    S.box((1.4, 1.34, .05), (-.38, 0, 1.43), BD, bev=.02)                                       # roof
    for sy in (-1, 1):
        S.pipe([(1.15, sy * .84, .91), (.35, sy * .7, 1.43)], .04, BD, seg=8); S.pipe([(-1.62, sy * .84, .93), (-1.1, sy * .7, 1.44)], .05, BD, seg=8)
        S.box((.1, .05, .5), (-.4, sy * .76, 1.17), BD, bev=.02, rot=(sy * .25, 0, 0))
        S.box((2.7, .02, .025), (-.2, sy * .845, .92), CHROME, bev=.006)
        S.box((.6, .01, .1), (-.0, sy * .775, 1.2), GLASH, bev=0, seg=1, rot=(sy * .25, 0, 0))
        for xx in (1.02, -.38, -1.55): S.box((.01, .01, .5), (xx, sy * .895, .62), PLAS, bev=0, seg=1)
        for xx in (.65, -.85): S.box((.16, .025, .035), (xx, sy * .9, .78), CHROME, bev=.01)
        with S.at(1.0, sy * .95, .96, rz=-sy * .15): S.box((.1, .18, .12), (0, 0, 0), BD, bev=.03); S.box((.02, .15, .1), (-.04, 0, 0), BLK, bev=.008)
        S.box((3.2, .03, .08), (0, sy * .9, .4), BLK, bev=.015)
    S.box((.12, 1.78, .22), (2.32, 0, .42), BD, bev=.06); S.box((.12, 1.78, .22), (-2.32, 0, .44), BD, bev=.06)     # bumpers
    S.box((.04, .8, .16), (2.37, 0, .62), BLK, bev=.02)                                                # plain grille
    for q in range(4): S.box((.02, .76, .012), (2.39, 0, .56 + q * .04), CHROME, bev=.003)
    for sy in (-1, 1):
        S.box((.06, .34, .1), (2.33, sy * .62, .68), LAMPC, bev=.025); S.box((.05, .28, .12), (-2.34, sy * .64, .7), TAIL, bev=.02); S.box((.05, .08, .06), (-2.345, sy * .74, .62), AMB, bev=.01)
    S.box((.02, 1.0, .03), (-2.35, 0, .78), CHROME, bev=.006)                                          # boot lid chrome strip
    S.box((.03, .34, .19), (-2.375, 0, .5), BLK, bev=.01)                                              # rear plate recess (dark)
    if plate == 'blank':
        S.box((.012, .3, .15), (-2.392, 0, .5), PLATEW, bev=.004); S.text(text, .08, (-2.4, 0, .49), PLATEK, rot=(pi / 2, 0, -pi / 2), font='din')
        S.box((.012, .3, .15), (2.392, 0, .44), PLATEW, bev=.004); S.text(text, .08, (2.4, 0, .43), PLATEK, rot=(pi / 2, 0, pi / 2), font='din')
    elif plate == 'mud':
        S.box((.012, .3, .15), (-2.392, 0, .5), PLATEW, bev=.004)
        for k in range(9): S.sph(rr.uniform(.035, .07), (-2.4, rr.uniform(-.14, .14), .5 + rr.uniform(-.06, .06)), (MUD, MUD2)[k % 2], sc=(.25, 1.4, 1), seg=8)
        for k in range(14): S.sph(rr.uniform(.03, .09), (-2.33 + rr.uniform(-.05, .05), rr.uniform(-.8, .8), rr.uniform(.2, .55)), (MUD, MUD2)[k % 2], sc=(.2, 1.6, .9), seg=8)
        S.box((.012, .3, .15), (2.392, 0, .44), PLATEW, bev=.004)
        for k in range(8): S.sph(rr.uniform(.035, .07), (2.4, rr.uniform(-.14, .14), .44 + rr.uniform(-.06, .06)), (MUD, MUD2)[k % 2], sc=(.25, 1.4, 1), seg=8)
    S.box((3.6, 1.6, .2), (0, 0, .3), BLK, bev=.05)
    S.cyl(.035, .12, (-2.38, .5, .24), CHROME, 'x', 10)
    for x in (1.38, -1.42):
        for sy in (-1, 1):
            with S.at(x, sy * .8, .33):
                S.lathe([(0, -.1), (.2, -.11), (.31, -.1), (.33, -.06), (.33, .06), (.31, .1), (.2, .11), (0, .1)], (0, 0, 0), RUB, 24, rot=(pi / 2, 0, 0))
                S.cyl(.2, .02, (0, sy * .1, 0), RIM, 'y', 20, bev=.006); S.cyl(.06, .03, (0, sy * .11, 0), CHROME, 'y', 12, bev=.01)
                for k in range(5): a = k * math.tau / 5; S.box((.16, .015, .04), (math.cos(a) * .1, sy * .115, math.sin(a) * .1), RIM, bev=.005, rot=(0, -a, 0))
def palm(x, y, h, lean=(0, 0), seed=0, z0=0):
    rr = random.Random(seed); n = 12; P = []
    for k in range(n + 1):
        t = k / n; P.append((x + lean[0] * t * t * h, y + lean[1] * t * t * h, z0 + t * h))
    for k in range(n):
        a, b = Vector(P[k]), Vector(P[k + 1]); m = (a + b) / 2; d = b - a; rad = .22 - .08 * k / n
        S.cyl(rad, d.length * 1.02, tuple(m), PALM, seg=10, bev=.01, r2=rad * .92, rot=d.to_track_quat('Z', 'Y').to_euler())
        S.cyl(rad * 1.08, .04, tuple(a + d * .05), (PALM, PALM2)[k % 2], seg=10, bev=.01, rot=d.to_track_quat('Z', 'Y').to_euler())
    tx, ty, tz = P[-1]; S.sph(.34, (tx, ty, tz), PALMH, sc=(1, 1, .8), seg=10)
    for f in range(15):
        a = f * math.tau / 15 + rr.uniform(-.15, .15); up = rr.uniform(.2, .7); L = rr.uniform(2.1, 2.8); pts = []
        for k in range(7):
            t = k / 6; rr_ = L * t; pts.append((tx + math.cos(a) * rr_, ty + math.sin(a) * rr_, tz + up * L * t - 1.6 * L * t * t * .45))
        for k in range(6):
            p0, p1 = Vector(pts[k]), Vector(pts[k + 1]); m = (p0 + p1) / 2; d = p1 - p0; w = .6 * math.sin(pi * (k + .5) / 6.5) + .08
            S.box((w, d.length * 1.05, .02), tuple(m), (FROND, FROND2)[(f + k) % 2], bev=0, seg=1, rot=d.to_track_quat('Y', 'Z').to_euler())
def shrub(x, y, s=1, m=None, seed=0, z0=0):
    rr = random.Random(seed); m = m or (LEAF, LEAF2, LEAFD)[seed % 3]
    for k in range(5): S.sph(s * rr.uniform(.28, .42), (x + rr.uniform(-.35, .35) * s, y + rr.uniform(-.25, .25) * s, z0 + s * rr.uniform(.25, .45)), m, sc=(1.2, 1, .85), seg=10)
def agave(x, y, s=1, seed=0, z0=0):
    rr = random.Random(seed)
    for k in range(13):
        a = k * math.tau / 13 + rr.uniform(-.2, .2); el = rr.uniform(.5, 1.1)
        d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el))); L = s * rr.uniform(.45, .7)
        S.box((.1 * s, L, .025), tuple(Vector((x, y, z0 + .05)) + d * L / 2), AGAVE, bev=0, seg=1, taper=.2, rot=d.to_track_quat('Y', 'Z').to_euler())
def flowers(x0, x1, y, n, seed=0, z0=0):
    rr = random.Random(seed)
    for k in range(n):
        x = rr.uniform(x0, x1); yy = y + rr.uniform(-.3, .3); S.cyl(.01, .35, (x, yy, z0 + .17), LEAF, seg=5, bev=0)
        S.sph(.06, (x, yy, z0 + .37), (FLOWR, FLOWO, FLOWP)[k % 3], seg=8)
def tree_round(x, y, h=5.5, seed=0):
    rr = random.Random(seed); S.pipe([(x, y, 0), (x + .1, y + .05, h * .35), (x - .1, y, h * .55)], .16, BARK, fil=.5, seg=8)
    for k in range(9): S.sph(rr.uniform(.9, 1.4), (x + rr.uniform(-1.3, 1.3), y + rr.uniform(-1.1, 1.1), h * .6 + rr.uniform(-.4, 1.2)), (LEAF, LEAF2, LEAFD)[k % 3], sc=(1.1, 1, .8), seg=12)
def window(x, y, z, w, h, face=-1, shutters=None, frame=TRIM, rz=0):
    """a framed window in a wall whose face is at blender y (face -1: looks toward -y)"""
    with S.at(x, y, z, rz=rz):
        S.box((w, .06, h), (0, face * .01, 0), GLASS, bev=0, seg=1)
        S.box((w * .45, .02, h * .3), (-w * .2, face * .045, h * .2), GLASH, bev=0, seg=1)
        for sx in (-1, 1): S.box((.08, .14, h + .14), (sx * (w / 2 + .03), face * .05, 0), frame, bev=.015)
        S.box((w + .2, .14, .08), (0, face * .05, h / 2 + .03), frame, bev=.015); S.box((w + .28, .2, .07), (0, face * .08, -h / 2 - .04), frame, bev=.015)
        S.box((.04, .1, h), (0, face * .04, 0), frame, bev=.008); S.box((w, .1, .04), (0, face * .04, 0), frame, bev=.008)
        S.box((w - .06, .02, h * .35), (0, -face * .02, h * .3), CURT, bev=0, seg=1)
        if shutters:
            for sx in (-1, 1):
                S.box((w * .36, .05, h + .1), (sx * (w / 2 + w * .2 + .07), face * .05, 0), shutters, bev=.01)
                for q in range(8): S.box((w * .32, .02, .02), (sx * (w / 2 + w * .2 + .07), face * .08, -h / 2 + .1 + q * h / 8.5), shutters, bev=.004)
def roof_hip(x0, x1, y0, y1, z, rise, m=TILE, over=.6):
    """hipped tile roof over x0..x1, y0..y1 from eave height z, ridge along x; tile courses as ribs on the front and back slopes"""
    X0, X1, Y0, Y1 = x0 - over, x1 + over, y0 - over, y1 + over; ym = (Y0 + Y1) / 2; d = (Y1 - Y0) / 2
    hull([(X0, Y0, z), (X1, Y0, z), (X0, Y1, z), (X1, Y1, z), (X0 + d, ym, z + rise), (X1 - d, ym, z + rise)], m)
    S.box((X1 - X0 + .02, .18, .14), ((X0 + X1) / 2, Y0 - .02, z - .04), TRIMD, bev=.02); S.box((X1 - X0 + .02, .18, .14), ((X0 + X1) / 2, Y1 + .02, z - .04), TRIMD, bev=.02)
    ang = math.atan2(rise, d)
    for k in range(1, 8):
        f = k / 8; yy = Y0 + f * d; zz = z + f * rise; L = (X1 - X0) - 2 * f * d
        S.box((L, .05, .05), ((X0 + X1) / 2, yy - .02, zz + .02), TILED, bev=.015)
    S.box((X1 - X0 - 2 * d + .2, .2, .16), ((X0 + X1) / 2, ym, z + rise + .04), TILED, bev=.05)
def house(x0, x1, y0, dep, col, seed=0, wins=(), door=None, roofc=TILE, h=3.0):
    """a simple ranch house, facade at blender y0 facing -y, x0..x1"""
    rr = random.Random(seed); _box((x1 - x0, dep, h), ((x0 + x1) / 2, y0 + dep / 2, h / 2), col, bev=0)
    S.box((x1 - x0 + .04, .06, .28), ((x0 + x1) / 2, y0 - .02, .14), STONE, bev=.01)
    roof_hip(x0, x1, y0, y0 + dep, h, 1.6, roofc)
    for wx in wins: window(wx, y0, 1.55, 1.3, 1.1, shutters=(DOORR, GREENP, TRIMD)[seed % 3] if seed % 2 else None)
    if door is not None:
        S.box((1.0, .08, 2.1), (door, y0 - .03, 1.05), (DOORR, RED, TRIMD)[seed % 3], bev=.02); S.cyl(.03, .05, (door + .35, y0 - .1, 1.0), BRASS, 'y', 10)
        S.box((1.6, 1.0, .16), (door, y0 - .5, .08), CONC, bev=.02)
def ground_tile(x0, x1, y0, y1, m, z=0, t=.2):
    _box((x1 - x0, y1 - y0, t), ((x0 + x1) / 2, (y0 + y1) / 2, z - t / 2), m, bev=0)
def far_hills(y, x0=-90, x1=90, z0=0, seed=0, face=1):
    """rolling dry-grass hills with dark oak clumps, a backdrop at blender y"""
    rr = random.Random(seed); S.box((x1 - x0, .2, 9), ((x0 + x1) / 2, y + face * 3, 3.5), HILLF, bev=0, seg=1)
    for k in range(18):
        x = x0 + (k + rr.random()) * (x1 - x0) / 18; S.sph(rr.uniform(10, 18), (x, y, z0 - 4), (HILL, HILL2)[k % 2], sc=(1.6, .3, rr.uniform(.6, .9)), seg=16)
    for k in range(40): S.sph(rr.uniform(.8, 1.8), (rr.uniform(x0, x1), y - face * 2, z0 + rr.uniform(0, 6)), LEAFD, sc=(1.3, .5, .9), seg=8)
def mailbox(x, y, rz=0):
    with S.at(x, y, 0, rz=rz):
        S.box((.1, .1, 1.05), (0, 0, .52), WOODL, bev=.01); S.box((.22, .5, .24), (0, -.05, 1.15), BLK, bev=.03)
        S.cyl(.11, .5, (0, -.05, 1.27), BLK, 'y', 16, bev=.01); S.box((.02, .04, .2), (.13, .12, 1.3), RED, bev=.005)
def meter(x, y):
    with S.at(x, y, .14):
        S.cyl(.04, 1.15, (0, 0, .57), POLE, seg=10, bev=0); S.box((.2, .16, .3), (0, 0, 1.28), POLE, bev=.03)
        S.cyl(.1, .08, (0, -.08, 1.34), POLE, 'y', 16, bev=.02); S.box((.12, .02, .07), (0, -.125, 1.35), GLASH, bev=.005); S.box((.06, .02, .02), (0, -.09, 1.2), BLK, bev=.004)
        S.box((.14, .02, .08), (0, -.09, 1.52), mat('meterc', '#d8a030', 'flat', grime=.2), bev=.01)

VIEWS, EYES, ATLAS, KS, PIV = {}, [], {}, {}, {}

# ======================================================================================== HOME: house front, garage, driveway, car
if WHICH == 'home':
    HX0, HX1, HY, HD = -10.0, 4.0, 7.0, 10.0          # house body (blender)
    GX0, GX1 = 4.0, 10.6                               # garage
    S.group('ground')
    ground_tile(-40, 40, -13, -4.2, ASPH)                                                  # street
    for k in range(10): S.box((3.0, .12, .004), (-36 + k * 8, -8.6, .002), LINEY, bev=0, seg=1)
    for q in range(8): S.box((r.uniform(1, 3), r.uniform(.5, 1.4), .003), (r.uniform(-30, 30), r.uniform(-12, -5), .0025), ASPHD, bev=0, seg=1)
    for y0 in (-4.2, -13.0):
        for q in range(40):
            x = -40 + q * 2 + 1
            if y0 == -4.2 and 4.6 < x < 10.2: S.box((2.0 - .01, .3, .1), (x, y0 + .15 * (1 if y0 > -5 else -1), .05), KERB, bev=.02)
            else: S.box((2.0 - .01, .3, .16), (x, y0 + .15 * (1 if y0 > -5 else -1), .08), KERB, bev=.02)
    for x0, x1 in ((-40, 4.6), (10.2, 40)):                                                # sidewalk (ours) y -3.9..-2.3
        ground_tile(x0, x1, -3.9, -2.3, CONC, z=.14)
        for q in range(int((x1 - x0) / 1.6)): S.box((.02, 1.6, .006), (x0 + .8 + q * 1.6, -3.1, .142), JOINT, bev=0, seg=1)
    ground_tile(-40, -4.0, -2.3, HY, GRASS, z=.1); ground_tile(-2.6, 4.6, -2.3, HY, GRASS, z=.1); ground_tile(10.2, 40, -2.3, HY, GRASS2, z=.1)
    ground_tile(-4.0, -2.6, -2.3, HY - 1.0, STONE, z=.12)                                  # path to the porch
    for q in range(10): S.box((1.4, .02, .006), (-3.3, -2.0 + q * .9, .122), JOINT, bev=0, seg=1)
    ground_tile(4.6, 10.2, -3.9, HY, CONC, z=.12)                                          # driveway (the sidewalk runs through it)
    for q in range(6): S.box((5.6, .025, .006), (7.4, -3.0 + q * 2.0, .122), JOINT, bev=0, seg=1)
    S.box((.025, 10.8, .006), (7.4, 1.5, .122), JOINT, bev=0, seg=1)
    for k in range(4): S.cyl(r.uniform(.2, .45), .004, (7.4 + J(.6), 2.0 + k * .9 + J(.3), .123), OIL, seg=16, bev=0)
    for q in range(30): S.box((r.uniform(.2, .6), r.uniform(.1, .3), .004), (r.uniform(-30, 30), r.uniform(-2, 6), .102), GRASS2, bev=0, seg=1)
    ground_tile(HX0, HX1, HY - 1.2, HY, MULCH, z=.13); ground_tile(-40, -10.5, HY - 1.0, HY + .5, MULCH, z=.13)   # beds along the facade
    S.box((HX1 - HX0, .08, .12), ((HX0 + HX1) / 2, HY - 1.2, .16), STONE, bev=.02)
    ground_tile(-60, 60, HY, 60, GRASS2, z=.05); ground_tile(-60, 60, -60, -13.3, GRASS2, z=.05)
    # ---- the house
    S.group('house')
    _box((HX1 - HX0, HD, 3.0), ((HX0 + HX1) / 2, HY + HD / 2, 1.5), STUC, bev=0)
    S.box((HX1 - HX0 + .04, .08, .35), ((HX0 + HX1) / 2, HY - .04, .28), STONE, bev=.01)
    roof_hip(HX0, GX1, HY, HY + HD, 3.0, 1.8)
    for wx in (-8.3, -6.4): window(wx, HY, 1.6, 1.3, 1.2, shutters=DOORR)
    window(.6, HY, 1.6, 2.2, 1.3, shutters=DOORR)
    # porch: recessed entry with an arch, the front door (teal) with a brass mail slot, a lamp, house number, pots
    PX = -3.3
    S.box((2.6, 1.3, .22), (PX, HY - .55, .11), CONCD, bev=.03); S.box((2.2, .4, .12), (PX, HY - 1.35, .06), CONCD, bev=.02)
    for sx in (-1, 1): S.box((.35, .35, 2.6), (PX + sx * 1.25, HY - 1.0, 1.52), STUC, bev=.04)
    S.box((2.9, .4, .35), (PX, HY - 1.0, 2.9), STUC, bev=.04)
    S.box((1.0, .08, 2.1), (PX, HY - .02, 1.27), DOORR, bev=.02)
    for q in range(3): S.box((.8, .02, .5), (PX, HY - .07, .55 + q * .65), mat('doorp', '#255060', var=.04), bev=.01)
    S.box((.3, .02, .06), (PX, HY - .085, 1.15), BRASS, bev=.01); S.cyl(.03, .06, (PX + .38, HY - .1, 1.2), BRASS, 'y', 10)
    S.box((.16, .12, .3), (PX + .8, HY - .1, 2.0), BLK, bev=.03); S.box((.1, .04, .18), (PX + .8, HY - .17, 2.0), mat('bulbporch', '#ffd890', glow=1.5), bev=.01)
    S.text('1428', .14, (PX - .8, HY - .06, 2.0), BRASS, font='din')
    S.box((.85, .55, .02), (PX, HY - .6, .225), mat('clmat', '#8a5a3a', 'cloth', var=.2), bev=.005)
    for sx in (-1, 1): S.cyl(.22, .4, (PX + sx * .95, HY - .45, .42), mat('pot', '#b0603a', 'concrete', var=.1), seg=14, r2=.28); shrub(PX + sx * .95, HY - .45, .6, seed=3 + sx, z0=.55)
    # garage: open, its roll-up door in the top of the opening
    S.group('garage')
    _box((GX1 - GX0, HD, 3.0), ((GX0 + GX1) / 2, HY + HD / 2, 1.5), STUC, bev=0) if False else None
    for sx, xx in ((-1, GX0 + .2), (1, GX1 - .2)): S.box((.4, .3, 3.0), (xx, HY + .15, 1.5), STUC, bev=.02)
    S.box((GX1 - GX0, .3, .7), ((GX0 + GX1) / 2, HY + .15, 2.65), STUC, bev=.02)
    S.box((GX1 - GX0 - .8, .06, .45), ((GX0 + GX1) / 2, HY + .35, 2.08), GDOOR, bev=.01)       # the rolled-up door's bottom panel
    S.box((GX1 - GX0 - .8, 2.6, .04), ((GX0 + GX1) / 2, HY + 1.7, 2.32), GDOOR, bev=.005)       # door panels overhead
    for sx in (-1, 1): S.box((.06, 3.0, .08), ((GX0 + GX1) / 2 + sx * 2.7, HY + 1.6, 2.36), METAL, bev=.01)
    GY1 = HY + 6.0
    _box((GX1 - GX0, .2, 3.0), ((GX0 + GX1) / 2, GY1 + .1, 1.5), mat('gwall', '#b8ae9c', 'concrete', var=.06, grime=.5), bev=0)       # back wall
    for xx in (GX0 + .2, GX1 - .2): _box((.2, GY1 - HY, 3.0), (xx, (HY + GY1) / 2, 1.5), mat('gwall', '#b8ae9c', 'concrete'), bev=0)
    _box((GX1 - GX0, GY1 - HY, .1), ((GX0 + GX1) / 2, (HY + GY1) / 2, 2.62), mat('gceil', '#a8a090', 'concrete', var=.05, grime=.3), bev=0)
    ground_tile(GX0, GX1, HY, GY1, mat('gfloor', '#8a8478', 'concrete', var=.12, grime=.6), z=.12)
    S.box((.12, 1.4, .04), ((GX0 + GX1) / 2, HY + 3.0, 2.56), mat('bulbstrip', '#fff4dc', glow=2.5), bev=.01)
    # workbench along the back wall, pegboard with tools, shelves of boxes and paint tins, a fridge, a bike on the wall
    WB = (7.2, GY1 - .35)
    with S.at(*WB, 0):
        S.box((2.6, .7, .06), (0, 0, .92), WOODL, bev=.01)
        for sx in (-1, 1):
            for sy in (-1, 1): S.box((.07, .07, .9), (sx * 1.2, sy * .28, .45), WOOD, bev=.01)
        S.box((2.4, .6, .03), (0, 0, .25), WOOD, bev=.005)
        for q in range(3): S.box((.35, .3, .25), (-.8 + q * .5, 0, .4), CARD, bev=.01)
        S.box((2.6, .04, 1.2), (0, .33, 1.6), PEG, bev=.005)
        for q in range(14): S.dots([(-1.2 + q * .18, .3, 1.1 + k * .16) for k in range(8)], .008, BLK, axis='-y', seg=4)
        for q, (x, z, w, h, m) in enumerate(((-1.0, 1.75, .04, .35, METAL), (-.85, 1.75, .05, .3, RED), (-.7, 1.7, .03, .4, METAL), (-.45, 1.8, .22, .06, BLUEP), (-.2, 1.65, .05, .45, YELP),
                                              (.1, 1.75, .3, .2, METAL), (.45, 1.7, .04, .3, RED), (.6, 1.72, .04, .34, METAL), (.8, 1.8, .2, .05, GREENP), (1.0, 1.6, .06, .4, METAL))):
            S.box((w, .04, h), (x, .28, z), m, bev=.006)
        S.cyl(.12, .12, (1.0, .25, 1.95), BLK, 'y', 14, bev=.02)                      # a coil of cable
        S.box((.5, .3, .3), (-.9, .05, 1.1), RED, bev=.03); S.box((.3, .05, .05), (-.9, .05, 1.28), BLK, bev=.01)   # red toolbox
        S.box((.35, .25, .05), (.9, -.05, .96), mat('rag', '#6a7a9a', 'cloth'), bev=.01)
        for q in range(4): S.cyl(.045, .12, (.5 + q * .1, .15, 1.01), (BLUEP, YELP, RED, GREENP)[q], seg=10)
    with S.at(GX0 + .55, GY1 - 2.5, 0):                                             # shelving along the left wall
        for q in range(4): S.box((.5, 2.4, .04), (0, 0, .3 + q * .55), METAL, bev=.005)
        for sy in (-1, 1):
            for sx in (-1, 1): S.box((.04, .04, 2.0), (sx * .24, sy * 1.18, 1.0), METAL, bev=.005)
        for q in range(14): S.box((r.uniform(.3, .45), r.uniform(.3, .5), r.uniform(.2, .4)), (J(.05), -1.0 + (q % 5) * .5, .32 + (q // 5) * .55 + .12), (CARD, CARD, BLUEP, RED)[q % 4], bev=.01)
        for q in range(6): S.cyl(.09, .2, (.05, -.9 + q * .35, 1.98), (BLUEP, YELP, GREENP)[q % 3], seg=12)
    with S.at(GX1 - .6, GY1 - .6, 0): S.box((.7, .7, 1.75), (0, 0, .875), mat('fridge', '#c8c4b8', var=.03, grime=.3), bev=.05); S.box((.03, .04, .5), (-.36, -.2, 1.2), CHROME, bev=.01)
    with S.at(GX1 - .3, HY + 3.2, 1.2):                                              # bike on the right wall
        for yy in (-.55, .55): S.lathe([(.3, -.02), (.34, -.02), (.34, .02), (.3, .02)], (0, yy, 0), RUB, 24, rot=(0, pi / 2, 0))
        S.pipe([(0, -.55, 0), (0, 0, .3), (0, .55, 0)], .02, RED, seg=6); S.pipe([(0, 0, .3), (0, -.3, .35)], .02, RED, seg=6)
    for q in range(5): S.box((r.uniform(.4, .6), r.uniform(.4, .6), r.uniform(.3, .5)), (GX0 + .7 + q * .45, HY + 5.2 - (q % 2) * .5, .32), CARD, bev=.01)
    S.cyl(.3, .9, (GX1 - .5, HY + 1.2, .57), BIN3, seg=14, r2=.33)
    # ---- the hero car, parked nose-in (the page adds the live plate: rear recess centre MARK car_plate)
    S.group('car')
    CX, CY = 7.4, 1.35
    with S.at(CX, CY, .12, rz=pi / 2): car('#8a2224', plate='none', seed=1)
    # ---- yard: palms, a round tree, shrubs, agaves, flowers, mailbox, bins, sprinkler heads, a garden hose
    S.group('yard')
    palm(-7.5, 1.0, 9.5, (.04, .02), 1, .1); palm(13.5, 2.0, 10.5, (-.03, .02), 2, .1); palm(-22, 2, 11, (.02, 0), 3, .1)
    tree_round(-1.2, 3.2, 5.0, 4)
    for k, x in enumerate((-9.6, -8.6, -5.6, -1.6, -.4, 1.4, 2.8, 3.6)): shrub(x, HY - .6, .9 + .2 * (k % 2), seed=10 + k, z0=.13)
    for k, x in enumerate((-9.0, -7.0, -5.0)): agave(x, HY - .5, 1.0, 20 + k, .13)
    flowers(HX0 + .3, -4.8, HY - .85, 26, 1, .13); flowers(-1.6, 3.8, HY - .85, 22, 2, .13)
    for k in range(6): agave(-6 + k * 1.2 + J(.2), -1.8 + J(.2), .7, 30 + k, .1) if k % 2 == 0 else None
    shrub(-4.5, -1.6, .8, seed=41, z0=.1); shrub(-1.8, -1.4, .7, seed=42, z0=.1)
    mailbox(4.1, -2.0, 0)
    for k, m in enumerate((BIN1, BIN2, BIN3)):
        with S.at(GX1 + .6 + k * .72, HY - .5, .1): S.box((.62, .7, 1.05), (0, 0, .52), m, bev=.04, taper=.9); S.box((.66, .74, .05), (0, 0, 1.06), m, bev=.02)
    for k in range(4): S.cyl(.03, .05, (-6 + k * 2.5, 0.5 + (k % 2) * 2, .12), BLK, seg=8)
    S.pipe([(GX0 - .2, HY - .3, .14), (GX0 - 1.0, HY - 1.6, .14), (GX0 - .3, HY - 2.3, .14), (GX0 - 1.2, HY - 2.6, .14)], .02, GREENP, seg=6, fil=.3)
    S.cyl(.2, .1, (GX0 - .2, HY - .25, .55), GREENP, 'y', 14)
    with S.at(-12, -2.6, .14):                                                      # street lamp on our side
        S.cyl(.08, 6.0, (0, 0, 3.0), POLE, seg=10, r2=.05); S.pipe([(0, 0, 5.9), (0, -.8, 6.2), (0, -1.6, 6.1)], .05, POLE, seg=8, fil=.4); S.box((.3, .5, .15), (0, -1.7, 6.0), POLE, bev=.04)
    # ---- neighbours: either side and across the street (facing us), a neighbour's car on the street
    S.group('nbr')
    house(-26, -11.5, HY + .5, 10, STUC2, 1, wins=(-24, -21.5, -16, -13.5), door=-18.7, roofc=TILE)
    house(12.0, 26, HY + .8, 10, STUC3, 2, wins=(14, 16.2, 21.8, 24), door=19.0, roofc=mat('tileg', '#7a6a5a', 'concrete', var=.15))
    with S.at(0, -18.0, 0, rz=pi):
        house(-15, -1, 0, 10, STUC4, 3, wins=(-13, -11, -5, -3), door=-8, roofc=TILE); house(1.5, 16, 0, 10, STUC5, 4, wins=(3.5, 5.5, 11.5, 13.5), door=8.5)
        for k, x in enumerate((-12, -4, 4, 12)): palm(x, -3, 9 + k % 2, (0, 0), 10 + k, .05)
        ground_tile(-30, 30, -4.8, 0, GRASS, z=.08); ground_tile(-30, 30, -4.8 - 1.6, -4.8, CONC, z=.14)
        for k, x in enumerate((-14, -6, 2, 10)): shrub(x, -.6, 1.0, seed=60 + k, z0=.08)
    with S.at(-5.0, -5.4, 0): car('#c8b896', 'blank', '7GTR114', seed=2)
    with S.at(18.0, -11.8, 0, rz=pi): car('#3a5a7a', 'blank', '6KLM208', seed=3)
    with S.at(20.5, 3.0, .1, rz=pi / 2): car('#6a6e72', 'blank', '8BRX552', seed=4)
    far_hills(70, seed=1, face=1); far_hills(-80, seed=7, face=-1)
    world('#9ab4d4', .8)
    B.sun((-.62, -.58, .52), 4.2, '#ffd8a8', 1.0)                                     # low late-afternoon sun from the front-left: long shadows to the back-right
    area((7.4, HY + 3.0, 2.4), (7.4, HY + 3.0, 0), 1.4, 90, '#fff0d8', sy=.3)          # garage strip light
    area((7.4, HY + 1, 1.8), (7.4, GY1, 1.2), 4.0, 60, '#ffe0b8')                     # bounce into the garage
    mark('car', (CX, CY, .12), note='car node: ground point under the middle (driveway y 0.12); nose toward -z (into the garage), rear toward +z; 4.6 long, 1.8 wide')
    mark('car_plate', (CX, CY - 2.392, .62), (0, -1, 0), 'rear plate recess centre, 0.34 w x 0.19 h: hang the live plate 3 mm in front (+z)')
    mark('car_boot', (CX, CY - 2.25, 1.0), note='top of the boot lid at the back')
    mark('hero_at_plate', (CX + .2, CY - 3.0, .12), note='crouch here facing -z to screw the plate on (driveway)')
    mark('workbench', (WB[0], WB[1], .98), note='bench top y 0.98 (0.92 + driveway 0.06 under the floor slab), front edge z -(GY1-.7); laptop spot')
    mark('front_door', (PX, HY - .06, 1.27), (0, -1, 0), 'front door face, mail slot at y 1.15 (brass)')
    mark('porch', (PX, HY - .6, .22), note='doormat, porch top y 0.22')
    mark('mailbox', (4.1, -2.0, 1.2), note='mailbox on a post at the kerb end of the lawn, opening faces -x... (box along z)')
    mark('sidewalk', (0, -3.1, .14), note='our sidewalk, top y 0.14, z 2.3..3.9; street kerb z 4.2; street z 4.2..13')
    VIEWS = {'plate': ((CX + .8, CY - 5.5, .7), (CX, CY - 2.3, .7), 2.2), 'drive': ((2.0, -7.0, 1.4), (6.0, 3.0, 1.4), 14), 'garage': ((7.4, -1.0, 1.3), (7.4, GY1, 1.2), 7),
             'porch': ((-3.3, -2.0, 1.5), (-3.3, HY, 1.3), 6), 'across': ((3.0, 4.0, 1.6), (0, -18, 2.0), 30), 'low': ((5.0, -4.5, .4), (7.4, -1, .7), 4.5)}
    ATLAS = {'a': ['ground'], 'b': ['house', 'garage'], 'car': ['car'], 'c': ['yard'], 'd': ['nbr']}
    KS = {'a': 1.0, 'b': 1.2, 'car': .6, 'c': 1.0, 'd': .8}
    EYES = [(x, y, z) for x in (-6, -1, 4, 8, 12) for y in (-9, -5.5, -3.0, -.5) for z in (.35, 1.2, 2.4)] + [(CX + dx, CY - 3.2, .5) for dx in (-1.5, 0, 1.5)] + \
           [(7.4, HY + 1.0, 1.4), (6.0, HY + 3.0, 1.2), (8.8, HY + 3.0, 1.2), (-3.3, HY - 2.5, 1.5), (-3.3, HY - 1.5, .5), (CX + 1.6, CY + 1.5, 1.0), (CX - 1.6, CY, 1.0),
            (2, 4, 1.6), (-4, 2, 1.6), (0, -18, 6), (4, -14, 2)]

# ======================================================================================== HALL: inside the front door + the kitchen (x +12)
if WHICH == 'hall':
    RW, RD, RH = 2.1, 4.2, 2.6                       # hall: x -2.1..2.1, open front at y 0, back wall (front door) at y RD
    DX0, DX1 = .15, 1.05                              # door opening x (three: hinge side x 0.15)
    FLOOR = mat('floorw', '#8a5a36', 'wood', col2='#6a4226'); WALLH = mat('wallh', '#c8b49a', var=.05, grime=.25); WALLK = mat('wallk', '#9ab0a0', var=.05, grime=.25)
    BASEB = mat('baseb', '#e0d4c0', var=.04, grime=.3); RUG = mat('clrug', '#8a3a3a', 'cloth', var=.15); RUG2 = mat('clrug2', '#d8a040', 'cloth', var=.1)
    S.group('hall')
    ground_tile(-RW, RW, 0, RD, FLOOR, z=.0, t=.1)
    for q in range(12): S.box((.008, RD, .002), (-RW + .35 * q, RD / 2, .001), mat('fgap', '#4a2e1a', 'flat', grime=0), bev=0, seg=1)
    S.box((1.0, 3.0, .012), (.6, 1.9, .006), RUG, bev=.004); S.box((.9, 2.9, .013), (.6, 1.9, .007), RUG2, bev=0, seg=1) if False else None
    for q in range(9): S.box((.9, .04, .0135), (.6, .6 + q * .32, .0075), RUG2, bev=0, seg=1)
    # back wall with the door opening and a sidelight
    for x0, x1 in ((-RW, DX0 - .05), (DX1 + .05, 1.3), (1.62, RW)): _box((x1 - x0, .16, RH), ((x0 + x1) / 2, RD + .08, RH / 2), WALLH, bev=0)
    _box((.32, .16, .45), (1.46, RD + .08, .225), WALLH, bev=0); _box((.32, .16, .5), (1.46, RD + .08, RH - .25), WALLH, bev=0)   # sidelight opening x 1.3..1.62, y 0.45..2.1
    for xx in (1.28, 1.64): S.box((.05, .2, 1.7), (xx, RD + .02, 1.27), BASEB, bev=.008)
    for zz in (.43, 2.12): S.box((.4, .2, .05), (1.46, RD + .02, zz), BASEB, bev=.008)
    for zz in (.86, 1.29, 1.7): S.box((.3, .04, .025), (1.46, RD + .1, zz), BASEB, bev=.005)
    WAIN = mat('wain', '#7a5a44', 'wood', col2='#5a4030')
    for xs in (-RW + .012, RW - .012): S.box((.024, RD - .05, .9), (xs, RD / 2, .45), WAIN, bev=.004); S.box((.05, RD - .05, .05), (xs, RD / 2, .92), BASEB, bev=.01)
    for q in range(6):
        for xs in (-RW + .03, RW - .03): S.box((.01, .5, .6), (xs, .45 + q * .62, .45), mat('wainp', '#6a4a36', 'wood', col2='#4a3426'), bev=.004)
    for sx in (-1, 1): S.box((.12, .08, .22), (.6 + sx * .75, RD - .02, 1.75), BRASS, bev=.02); S.box((.1, .06, .14), (.6 + sx * .75, RD - .08, 1.88), mat('bulbsc', '#ffe0a0', glow=1.0), bev=.02)
    S.cyl(.12, .5, (-1.2, RD - .3, .25), mat('umb', '#3a3a3e', var=.05), seg=14); [S.pipe([(-1.2 + dx, RD - .3, .3), (-1.2 + dx * 1.5, RD - .3, .85)], .012, (RED, BLUEP, BLK)[i], seg=6) for i, dx in enumerate((-.04, 0, .05))]
    S.cyl(.18, .35, (1.85, RD - .35, .17), mat('pot', '#b0603a', 'concrete'), seg=14, r2=.22); [S.box((.08, .02, .7), (1.85 + .12 * math.cos(a), RD - .35 + .12 * math.sin(a), .65), (LEAF, LEAF2)[i % 2], bev=0, seg=1, rot=(.25 * math.sin(a), .25 * math.cos(a), a)) for i, a in enumerate([k * .9 for k in range(7)])]
    _box((DX1 - DX0 + .1, .16, RH - 2.1), ((DX0 + DX1) / 2, RD + .08, 2.1 + (RH - 2.1) / 2), WALLH, bev=0)
    for sx, xx in ((-1, DX0 - .04), (1, DX1 + .04)): S.box((.08, .2, 2.12), (xx, RD + .02, 1.06), BASEB, bev=.01)
    S.box((DX1 - DX0 + .16, .2, .08), ((DX0 + DX1) / 2, RD + .02, 2.14), BASEB, bev=.01)
    S.box((DX1 - DX0, .18, .03), ((DX0 + DX1) / 2, RD + .08, .015), BRASS, bev=.005)                 # threshold
    with S.at(1.55, RD, 0):                                                                          # sidelight window next to the door
        S.box((.4, .17, 1.7), (0, .08, 1.15), GLASS, bev=0) if False else None
    for side, x0, x1 in ((-1, -RW - .16, -RW), (1, RW, RW + .16)): _box((.16, RD, RH), ((x0 + x1) / 2, RD / 2, RH / 2), WALLH, bev=0)
    _box((2 * RW + .3, RD - .8, .12), (0, .8 + (RD - .8) / 2, RH + .06), mat('ceil', '#d0c4b0', var=.04, grime=.2), bev=0)
    for xs, y0, y1 in ((-RW, 0, RD), (RW, 0, RD)): S.box((.02, y1 - y0, .12), (xs + (.01 if xs < 0 else -.01), (y0 + y1) / 2, .06), BASEB, bev=.004)
    for x0, x1 in ((-RW, DX0 - .08), (DX1 + .08, RW)): S.box((x1 - x0, .02, .12), ((x0 + x1) / 2, RD - .01, .06), BASEB, bev=.004)
    # console table on the left wall: bowl with keys, a lamp, a plant, a framed mirror; coat hooks and a jacket on the right; shoe rack; pictures
    with S.at(-RW + .22, 2.4, 0):
        S.box((.4, 1.2, .04), (0, 0, .82), WOOD, bev=.01)
        for sy in (-1, 1):
            for sx in (-1, 1): S.box((.04, .04, .8), (sx * .16, sy * .55, .4), WOOD, bev=.006)
        S.box((.36, 1.1, .03), (0, 0, .25), WOOD, bev=.005)
        S.cyl(.12, .05, (.02, -.3, .86), mat('bowl', '#3a6a8a', var=.06), seg=16, r2=.14); S.box((.06, .03, .02), (.02, -.28, .89), BRASS, bev=.005)
        S.cyl(.07, .35, (0, .35, 1.02), mat('lampb', '#c8a070', var=.05), seg=12, r2=.05); S.cyl(.15, .2, (0, .35, 1.3), mat('clshade', '#e8dcc0', 'cloth'), seg=16, r2=.1)
        S.box((.03, .9, .7), (-.18, 0, 1.6), GLASH, bev=0, seg=1); S.box((.04, 1.0, .8), (-.2, 0, 1.6), WOODL, bev=.02)
        S.cyl(.1, .18, (0, .02, .35), mat('pot', '#b0603a', 'concrete'), seg=12); shrub(0, .02, .45, seed=7, z0=.35)
        for q in range(3): S.box((.25, .28, .1), (0, -.35 + q * .32, .3), (RED, BLUEP, TRIMD)[q], bev=.02)
    with S.at(RW - .05, 1.6, 0):
        S.box((.04, 1.0, .1), (0, 0, 1.75), WOOD, bev=.01)
        for q in range(4): S.cyl(.015, .1, (-.06, -.4 + q * .27, 1.72), BRASS, 'x', 8)
        S.box((.14, .45, .8), (-.1, -.25, 1.35), mat('cljack', '#3a4a6a', 'cloth', var=.1), bev=.06, taper=1.2); S.box((.1, .3, .5), (-.09, .25, 1.45), mat('clscarf', '#c8603a', 'cloth'), bev=.04)
        S.box((.32, .9, .35), (-.18, 0, .17), WOOD, bev=.01)
        for q in range(4): S.box((.12, .28, .1), (-.18, -.32 + q * .22, .4), (BLK, BLUEP, RED, TRIMD)[q], bev=.04)
    for q, (y, z, w, h, c) in enumerate(((.9, 1.7, .5, .4, '#3a6a9a'), (3.2, 1.5, .4, .55, '#c8703a'))):
        S.box((.03, w, h), (RW - .02, y, z), WOODL, bev=.01); S.box((.01, w - .08, h - .08), (RW - .04, y, z), mat('pic%d' % q, c, 'flat', grime=.1), bev=0, seg=1)
    for q, (y, z, w, h, c) in enumerate(((.9, 1.6, .45, .35, '#5a8a4a'),)):
        S.box((.03, w, h), (-RW + .02, y, z), WOODL, bev=.01); S.box((.01, w - .08, h - .08), (-RW + .04, y, z), mat('picl%d' % q, c, 'flat', grime=.1), bev=0, seg=1)
    S.box((.3, .3, .02), (0, RD - .3, 2.58), mat('bulbhall', '#fff0d0', glow=1.2), bev=.01)
    # outside the door: the porch, steps, the yard in sun, a palm, the street and a house across, hills
    S.group('out')
    ground_tile(-3, 4, RD + .16, RD + 2.0, CONCD, z=.0, t=.2)
    for sx in (-1, 1): S.box((.35, .35, 2.6), (.6 + sx * 1.3, RD + 1.6, 1.3), STUC, bev=.04)
    S.box((3.0, .4, .35), (.6, RD + 1.6, 2.7), STUC, bev=.04)
    ground_tile(-3, 4, RD + 2.0, RD + 2.4, CONCD, z=-.12)
    ground_tile(-20, 20, RD + 2.4, RD + 11, GRASS, z=-.14); ground_tile(-.2, 1.2, RD + 2.4, RD + 11, STONE, z=-.12)
    ground_tile(-20, 20, RD + 11, RD + 12.6, CONC, z=-.1); ground_tile(-30, 30, RD + 12.6, RD + 21, ASPH, z=-.24)
    for k in range(5): shrub(-3 + k * 1.6, RD + 2.8, .8, seed=80 + k, z0=-.14)
    palm(-3.5, RD + 6, 9.5, (.03, .02), 5, -.14); palm(5.5, RD + 8, 10, (0, 0), 6, -.14)
    with S.at(3.5, RD + 9.5, -.14): S.box((.1, .1, 1.05), (0, 0, .52), WOODL, bev=.01); S.box((.22, .5, .24), (0, 0, 1.15), BLK, bev=.03)
    with S.at(0, RD + 34, -.14, rz=pi): house(-9, 6, 0, 10, STUC2, 5, wins=(-7, -5, 1, 3), door=-2)
    with S.at(3.2, RD + 16.5, -.24, rz=0): car('#3a5a7a', 'blank', '6KLM208', seed=8)
    far_hills(RD + 60, seed=2, face=1)
    # ---- the kitchen (x + 12): cut-open family kitchen, late sun through the window over the sink
    S.group('kit')
    KX = 12.0; KW, KD = 3.2, 4.6
    with S.at(KX, 0, 0):
        ground_tile(-KW, KW, 0, KD, mat('ktile', '#b89a78', 'concrete', var=.1, grime=.3), z=0, t=.1)
        for q in range(17): S.box((.01, KD, .002), (-KW + q * .4, KD / 2, .001), JOINT, bev=0, seg=1)
        for q in range(12): S.box((2 * KW, .01, .002), (0, q * .4, .001), JOINT, bev=0, seg=1)
        _box((2 * KW, .16, RH), (0, KD + .08, RH / 2), WALLK, bev=0) if False else None
        for x0, x1 in ((-KW, -.9), (.9, KW)): _box((x1 - x0, .16, RH), ((x0 + x1) / 2, KD + .08, RH / 2), WALLK, bev=0)
        _box((1.8, .16, 1.05), (0, KD + .08, .52), WALLK, bev=0); _box((1.8, .16, .35), (0, KD + .08, RH - .17), WALLK, bev=0)
        for sx in (-1, 1): _box((.16, KD, RH), (sx * (KW + .08), KD / 2, RH / 2), WALLK, bev=0)
        _box((2 * KW + .3, KD - .8, .12), (0, .8 + (KD - .8) / 2, RH + .06), mat('ceil', '#d0c4b0'), bev=0)
        S.box((1.8, .1, .08), (0, KD + .03, 1.05), TRIM, bev=.01); S.box((1.8, .1, .08), (0, KD + .03, 2.25), TRIM, bev=.01)
        for sx in (-1, 0, 1): S.box((.06, .1, 1.2), (sx * .88, KD + .03, 1.65), TRIM, bev=.01)
        # counters along the back wall (sink under the window) and the right wall, upper cabinets, fridge, stove, backsplash tiles
        CAB = mat('cab', '#4a7a8a', wear='#8ab0c0', wearamt=.3, var=.04); TOP = mat('ctop', '#d8ccb4', 'concrete', var=.06, grime=.2)
        S.box((2 * KW - .1, .62, .88), (0, KD - .31, .44), CAB, bev=.02); S.box((2 * KW - .06, .66, .05), (0, KD - .33, .905), TOP, bev=.01)
        for q in range(8): S.box((.7, .02, .7), (-KW + .45 + q * .78, KD - .63, .45), CAB, bev=.015); S.box((.12, .03, .02), (-KW + .45 + q * .78, KD - .65, .75), CHROME, bev=.005)
        S.box((.6, .4, .04), (0, KD - .35, .92), METAL, bev=.01); S.pipe([(0, KD - .12, .93), (0, KD - .12, 1.25), (0, KD - .3, 1.3)], .015, CHROME, seg=6, fil=.08)
        for x0, x1 in ((-KW + .05, -.95), (.95, KW - .05)):
            S.box((x1 - x0, .35, .7), ((x0 + x1) / 2, KD - .18, 1.9), CAB, bev=.02)
            for q in range(int((x1 - x0) / .5)): S.box((.46, .02, .64), (x0 + .25 + q * .5, KD - .36, 1.9), CAB, bev=.01)
            for q in range(int((x1 - x0) / .15)):
                for k in range(3): S.box((.14, .01, .14), (x0 + .075 + q * .15, KD - .005, 1.0 + k * .15), mat('bsp%d' % ((q + k) % 3), ('#e0d8c8', '#8ab0b8', '#d8b07a')[(q + k) % 3], 'flat', grime=.2), bev=.004)
        with S.at(KW - .45, KD - .45, 0): S.box((.85, .75, 1.85), (0, 0, .925), mat('kfridge', '#b8b4ac', var=.03, grime=.3), bev=.05); S.box((.03, .04, .6), (-.4, -.38, 1.3), CHROME, bev=.01)
        for q in range(6): S.box((.08, .01, .08), (KW - .7 + (q % 3) * .12, KD - .83, 1.3 + (q // 3) * .15), (RED, BLUEP, YELP)[q % 3], bev=.005)
        with S.at(-KW + .8, KD - .35, 0): S.box((.76, .6, .06), (0, 0, .93), BLK, bev=.01); [S.cyl(.09, .01, (sx * .18, sy * .14, .965), METAL, seg=14) for sx in (-1, 1) for sy in (-1, 1)]
        S.cyl(.12, .14, (-KW + .62, KD - .35, 1.03), METAL, seg=14); S.cyl(.1, .08, (.6, KD - .4, .97), mat('fbowl', '#c8603a'), seg=14, r2=.14)
        for q in range(4): S.sph(.05, (.55 + q * .04, KD - .42 + (q % 2) * .04, 1.04), (RED, YELP, GREENP, FLOWO)[q], seg=8)
        S.cyl(.18, .02, (-1.6, KD - .02, 2.2), TRIMD, 'y', 20); S.cyl(.16, .01, (-1.6, KD - .035, 2.2), mat('clockf', '#e8dcc4', 'flat'), 'y', 20)
        # the breakfast table in the middle (round, top y 0.76), four chairs; the dog bed and bowls in the corner; a pendant lamp
        TX, TY = 0, 2.1
        S.cyl(.62, .04, (TX, TY, .76), WOODL, seg=32, bev=.01); S.cyl(.06, .72, (TX, TY, .38), WOOD, seg=12); S.cyl(.35, .04, (TX, TY, .02), WOOD, seg=20)
        for a in (pi * .25, pi * .75, pi * 1.25, pi * 1.75):
            with S.at(TX + .95 * math.cos(a), TY + .95 * math.sin(a), 0, rz=a + pi / 2):
                S.box((.42, .42, .04), (0, 0, .46), WOOD, bev=.01)
                for sx in (-1, 1):
                    for sy in (-1, 1): S.box((.035, .035, .46), (sx * .18, sy * .18, .23), WOOD, bev=.005)
                S.box((.42, .03, .45), (0, .2, .72), WOOD, bev=.01)
        S.cyl(.02, .9, (TX, TY, RH - .45), BLK, seg=6); S.cyl(.22, .2, (TX, TY, RH - .95), mat('lampk', '#c8603a', var=.05), seg=20, r2=.08)
        S.cyl(.1, .02, (TX, TY, RH - 1.06), mat('bulbk', '#fff0d0', glow=1.5), seg=14)
        with S.at(-KW + .6, .9, 0): S.cyl(.45, .14, (0, 0, .07), mat('cldogbed', '#8a5a9a', 'cloth'), seg=20, r2=.42); S.cyl(.32, .05, (0, 0, .14), mat('cldogbed2', '#c8b090', 'cloth'), seg=20)
        for q in range(2): S.cyl(.1, .06, (-KW + 1.3 + q * .25, .5, .03), (RED, BLUEP)[q], seg=14, r2=.12)
        # outside the window: the sunny back garden, a fence, a lemon tree
        ground_tile(-6, 6, KD + .16, KD + 8, GRASS, z=-.05)
        for q in range(30): S.box((.14, .04, 1.6), (-6 + q * .4, KD + 5.0, .8), WOODL, bev=.01)
        tree_round(1.6, KD + 3.0, 4.2, 9); tree_round(-2.4, KD + 4.0, 3.5, 10); palm(4.5, KD + 7, 9, (0, 0), 11)
        far_hills(KD + 40, -40, 40, seed=9, face=1)
    world('#a8c0d8', .7)
    B.sun((-.35, .78, .42), 4.0, '#ffd8a8', 1.0)                                     # toward the sun: behind the back wall (outside), low: it pours in through the door and window
    area((0, RD - .6, 2.4), (0, RD - .6, 0), 1.0, 40, '#ffe8c8')                     # hall ceiling light (warm, low)
    area((.6, RD + 1.2, 1.4), (.6, 1, .6), 1.2, 80, '#ffe4c0')                       # sun bounce from the porch into the hall
    area((KX, 2.1, 2.2), (KX, 2.1, 0), .8, 60, '#ffe0b8')                            # kitchen pendant
    area((KX, KD + 1.0, 1.6), (KX, 1, .8), 1.6, 120, '#ffe4c0')                      # window bounce
    mark('door_hinge', (DX0, RD, 0), note=f'door opening x {DX0}..{DX1} at z -{RD}, 2.1 high: hang the live leaf hinged at x {DX0} (it opens into the hall, toward +z)')
    mark('doormat', ((DX0 + DX1) / 2, RD - .45, 0), note='doormat / envelope pile spot (the live mat goes here), in the sun patch')
    mark('hall_floor', (.6, 1.9, 0), note='runner x 0.1..1.1, z -0.4..-3.4; clear floor x -1.6..1.9')
    mark('console', (-RW + .22, 2.4, .84), note='console table top y 0.84 on the left wall (x -1.88), z -1.8..-3.0')
    mark('kitchen', (KX, 0, 0), note=f'kitchen origin: room x {KX - KW}..{KX + KW}, back wall z -{KD}')
    mark('table', (KX, 2.1, .78), note='round breakfast table top y 0.78, radius 0.62; chairs at 45-degree corners, radius 0.95, seat y 0.48')
    mark('dogbed', (KX - KW + .6, .9, .14), note='dog bed (front-left)')
    VIEWS = {'hall': ((0, -2.6, 1.3), (.4, RD, 1.0), 4.4), 'door': ((.6, 1.0, .7), (.6, RD, .9), 2.4), 'kit': ((KX, -2.5, 1.4), (KX, 2.6, 1.0), 5.0), 'table': ((KX + .6, .2, 1.0), (KX, 2.1, .9), 2.4),
             'out': ((.6, 1.5, 1.4), (.6, RD + 10, 1.2), 6)}
    ATLAS = {'a': ['hall'], 'b': ['out'], 'c': ['kit']}
    KS = {'a': 1.2, 'b': .6, 'c': 1.2}
    EYES = [(x, y, z) for x in (-1.2, 0, .6, 1.4) for y in (-2.5, -.5, 1.0, 2.5) for z in (.3, 1.2, 1.9)] + [(.6, 3.5, .6), (.6, 3.8, 1.2), (.6, RD - .1, 1.5)] + \
           [(KX + x, y, z) for x in (-2, -.5, 1, 2.2) for y in (-2.2, -.3, 1.0) for z in (.5, 1.2, 1.9)] + [(KX, 2.1, 1.5), (KX + .8, 3.5, 1.2)]

# ======================================================================================== CITY: downtown main street, parking meters, the warden's street
if WHICH == 'city':
    SY0 = 0.0                                          # kerb line (blender y): road toward -y, our sidewalk y 0..4.2, shop facades at y 4.2
    S.group('street')
    ground_tile(-50, 50, -11.5, SY0, ASPH)
    for k in range(12): S.box((3.0, .12, .004), (-44 + k * 8, -5.8, .002), LINEY, bev=0, seg=1)
    for k in range(9): S.box((.1, 2.3, .004), (-21 + k * 6, -1.15, .002), mat('bayw', '#c8c4b8', 'flat', grime=.3), bev=0, seg=1)
    for q in range(10): S.box((r.uniform(1, 3), r.uniform(.5, 1.4), .003), (r.uniform(-40, 40), r.uniform(-11, -.5), .0025), ASPHD, bev=0, seg=1)
    for y0, s in ((SY0, 1), (-11.5, -1)):
        for q in range(50): S.box((2.0 - .01, .3, .16), (-50 + q * 2 + 1, y0 + .15 * s, .08), KERB, bev=.02)
        S.box((100, .06, .161), (0, y0 - .02 * s, .081), mat('redkerb', '#a83a2a', 'flat', grime=.3), bev=0, seg=1) if False else None
    ground_tile(-50, 50, SY0 + .3, SY0 + 4.2, CONC, z=.14); ground_tile(-50, 50, -15.6, -11.8, CONC, z=.14)
    for q in range(60): S.box((.02, 3.9, .006), (-47 + q * 1.6, SY0 + 2.25, .142), JOINT, bev=0, seg=1)
    for q in range(60): S.box((.02, 3.8, .006), (-47 + q * 1.6, -13.7, .142), JOINT, bev=0, seg=1)
    for x in (-21, -15, -9, -3, 3, 9, 15, 21): meter(x, SY0 + .55)
    for k, x in enumerate((-18, -6, 6, 18)):
        S.box((1.2, 1.2, .02), (x, SY0 + 1.2, .145), SOIL, bev=0, seg=1); palm(x, SY0 + 1.2, 10 + (k % 2) * 1.5, (.02 * (k - 1.5), 0), 40 + k, .14)
    with S.at(1.2, SY0 + .5, .14): S.cyl(.14, .5, (0, 0, .25), RED, seg=12); S.sph(.14, (0, 0, .5), RED, seg=10, half=True); S.cyl(.06, .16, (0, 0, .35), RED, 'y', 10)
    with S.at(-11.5, SY0 + 3.5, .14): S.box((1.6, .45, .05), (0, 0, .45), WOOD, bev=.01); S.box((1.6, .05, .45), (0, .2, .72), WOOD, bev=.01); [S.box((.05, .4, .45), (sx * .75, 0, .22), BLK, bev=.01) for sx in (-1, 1)]
    with S.at(12.5, SY0 + .7, .14): S.cyl(.28, .9, (0, 0, .45), mat('tcan', '#3a5a3a', var=.06), seg=16); S.cyl(.3, .06, (0, 0, .92), BLK, seg=16)
    with S.at(-2.5, SY0 + .6, .14): S.box((.5, .45, 1.0), (0, 0, .5), BLUEP, bev=.03); S.box((.4, .02, .3), (0, -.23, .75), GLASH, bev=.005)
    with S.at(24, SY0 + .6, .14):
        S.cyl(.07, 6.2, (0, 0, 3.1), POLE, seg=10, r2=.05); S.pipe([(0, 0, 6.1), (0, -.9, 6.4), (0, -1.8, 6.3)], .05, POLE, seg=8, fil=.4); S.box((.3, .5, .15), (0, -1.9, 6.2), POLE, bev=.04)
    # ---- parked cars in the bays (nose toward +x), one with a mud-caked plate at x 0 (the one the warden can't read)
    S.group('cars')
    for k, (x, col, pl, tx) in enumerate(((-18, '#3a6a9a', 'blank', '5PLM331'), (-12, '#c8b896', 'blank', '8TRA902'), (-6, '#8a2224', 'none', ''), (0, '#6a6e72', 'mud', ''),
                                          (6, '#e0a830', 'blank', '7WQN418'), (12, '#2a4a3a', 'blank', '4HXB776'), (18, '#a8acb0', 'blank', '9KEV120'))):
        with S.at(x, SY0 - 1.15, 0, rz=0 if k % 3 else .01): car(col, pl, tx, seed=20 + k)
    with S.at(-9, -8.5, 0, rz=pi): car('#4a4a6a', 'blank', '3MNB553', seed=31)
    with S.at(14, -8.6, 0, rz=pi): car('#d8d0c0', 'blank', '6ZZT019', seed=32)
    # ---- shops: Spanish-revival stucco, two storeys, arched windows, awnings, tile roof edges, invented signs
    S.group('shops')
    SIGN = mat('signb', '#f0e0c0', 'flat', grime=.2); SIGNK = mat('signk', '#2a2020', 'flat', grime=0); AWN = [mat('clawn%d' % i, c, 'cloth', var=.08) for i, c in enumerate(('#2a6a5a', '#b83a2a', '#d8a030', '#3a4a8a', '#8a3a6a'))]
    def shop(x0, w, col, name, k, y=SY0 + 4.2, face=-1, h=7.2):
        rr = random.Random(k)
        with S.at(x0 + w / 2, y, 0, rz=0 if face < 0 else pi):
            _box((w, 10, h), (0, 5, h / 2), col, bev=0)
            S.box((w + .02, .12, .25), (0, -.04, h - .1), TILE, bev=.02); S.box((w + .3, .5, .12), (0, .1, h + .04), TILED, bev=.02)
            for q in range(int(w / .3)): S.cyl(.07, .5, (-w / 2 + .15 + q * .3, .1, h + .12), TILE, 'y', 8, bev=0)
            S.box((w - .4, .12, 3.0), (0, -.02, 1.6), GLASS, bev=0, seg=1); S.box((w * .3, .02, 1.2), (-w * .2, -.08, 2.0), GLASH, bev=0, seg=1)
            S.box((w - .2, .16, .12), (0, -.05, .14), TRIMD, bev=.02); S.box((w - .2, .16, .1), (0, -.05, 3.1), TRIMD, bev=.02)
            for q in range(int(w / 2.2) + 1): S.box((.08, .16, 3.0), (-w / 2 + .1 + q * (w - .2) / max(1, int(w / 2.2)), -.05, 1.6), TRIMD, bev=.01)
            S.box((1.0, .18, 2.3), (w / 2 - .9, -.05, 1.15), (DOORR, TRIMD, RED)[k % 3], bev=.02)
            with S.at(0, -.6, 3.3): S.box((w - .3, 1.3, .06), (0, 0, 0), AWN[k % 5], bev=.01, rot=(-.35, 0, 0)); S.box((w - .3, .05, .35), (0, -.62, -.2), AWN[k % 5], bev=.01)
            S.box((min(w - 1, 4.0), .1, .7), (0, -.06, 4.05), SIGN, bev=.03); S.text(name, .42, (0, -.12, 4.05), SIGNK, font='slab')
            for q in range(max(1, int(w / 2.6))):
                xx = -w / 2 + (q + .5) * w / max(1, int(w / 2.6))
                S.box((1.0, .06, 1.1), (xx, -.01, 5.5), GLASS, bev=0, seg=1); S.cyl(.5, .06, (xx, -.01, 6.05), GLASS, 'y', 16, bev=0)
                S.box((1.2, .14, .08), (xx, -.05, 4.92), TRIM, bev=.01)
                if (q + k) % 2: S.box((1.3, .4, .06), (xx, -.25, 4.9), TRIMD, bev=.01); [S.cyl(.012, .4, (xx - .6 + j * .1, -.42, 5.1), BLK, seg=5, bev=0) for j in range(13)]
            for q in range(4): S.box((.35, .3, .4), (-w / 2 + .6 + q * .5, -.35, .34), (CARD, BLUEP, RED, YELP)[(q + k) % 4], bev=.02) if k % 2 == 0 and q < 2 else None
    x = -40
    for k, (w, col, name) in enumerate(((9, STUC2, 'LAUNDRY'), (7, STUC, 'TACOS'), (8, STUC4, 'BOOKS'), (6.5, STUC3, 'CAFE'), (9, STUC5, 'HARDWARE'), (7, STUC2, 'DONUTS'),
                                         (8.5, STUC, 'FLOWERS'), (7.5, STUC4, 'BARBER'), (9, STUC3, 'DINER'), (8, STUC5, 'SHOES'))):
        shop(x, w, col, name, k); x += w + .3
        if k % 3 == 2: S.box((.3, 10, 7.6), (x - .15, SY0 + 9.2, 3.8), STUC, bev=0);
    x = -40
    for k, (w, col, name) in enumerate(((10, STUC3, 'MARKET'), (8, STUC2, 'PHARMACY'), (9, STUC, 'THEATER'), (7, STUC5, 'BAKERY'), (9, STUC4, 'MUSIC'), (8, STUC2, 'TOYS'), (10, STUC, 'BANK'), (9, STUC3, 'OPTICIAN'))):
        shop(x, w, col, name, 20 + k, y=-15.8, face=1); x += w + .4
    far_hills(80, seed=3, face=1); far_hills(-90, seed=8, face=-1)
    world('#9ab4d4', .8)
    B.sun((-.55, -.62, .56), 4.2, '#ffd8a8', 1.0)
    mark('muddy_car', (0, SY0 - 1.15, 0), note='the car with the mud-caked plate: ground under the middle, nose +x; rear plate (x -2.39) at y 0.5')
    mark('muddy_plate', (-2.392, SY0 - 1.15, .5), (-1, 0, 0), 'its rear plate (faces -x)')
    mark('hero_car', (-6, SY0 - 1.15, 0), note='his dark-red sedan at a meter, rear recess empty: add the live NULL plate at x -8.39, y 0.5, facing -x')
    mark('meters', (-3, SY0 + .55, 1.35), note='parking meter heads at x -21..21 every 6 m, z -0.55, head y 1.42; our sidewalk top y 0.14, z -0.3..-4.2; shop glass z -4.2')
    mark('warden_spot', (-2.6, SY0 + .9, .14), note='warden stands on the sidewalk here facing the muddy car rear')
    VIEWS = {'warden': ((-5.5, SY0 + 2.6, 1.4), (-1.5, SY0 - 1.2, .9), 4.5), 'plate': ((-3.6, SY0 - 1.3, .6), (-2.4, SY0 - 1.15, .5), 1.0), 'street': ((-14, SY0 + 2.0, 1.5), (0, SY0 + 2.0, 2.2), 14),
             'across': ((0, SY0 - 2.5, 1.5), (0, -15.8, 3.0), 20), 'low': ((-8.5, SY0 - 3.0, .5), (-6, SY0 - 1.0, .8), 5)}
    ATLAS = {'a': ['street'], 'b': ['cars'], 'c': ['shops']}
    KS = {'a': 1.0, 'b': 1.0, 'c': 1.2}
    EYES = [(x, y, z) for x in (-16, -10, -5, 0, 5, 10, 16) for y in (SY0 - 4.0, SY0 - 2.5, SY0 + 1.0, SY0 + 3.0) for z in (.4, 1.3, 2.4)] + [(-3.6, SY0 - 1.3, .6), (-8.8, SY0 - 1.2, .6), (0, -8, 3), (-5, -9, 1.5)]

for m_ in MARKS: print(m_)
B.install(KS, PIV)
bset.main(S, VIEWS, {'home': 'suburb2019', 'hall': 'house2019', 'city': 'downtown2019'}[WHICH], ATLAS, EYES)
