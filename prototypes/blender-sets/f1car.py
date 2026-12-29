"""f1car: a generic late-1990s open-wheel racing car (no real team, logo or livery) for prototypes/ricks-look/f1car.js.

  python f1car.py [OUT.glb]        (bpy module; or blender -b --factory-startup -P f1car.py -- OUT.glb)

Blender frame: x forward, y left, z up, metres, wheels on z = 0 (three.js: x, y = z, z = -y). Nodes: car (static), wheelF, wheelR (one of
each, outer face toward +y, axle through the origin), steer (steering wheel, axis x). Materials by name: paint (one texture that f1car.js draws: left side,
right side, top, colour swatches; see UV below), dark, tyre, metal, glass, lamp, lining. COLOR_0 = ambient occlusion. No textures in the file.
"""
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
PI = math.pi
OUT = (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]) or [os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sets/f1car/f1car.glb')]
bpy.ops.wm.read_factory_settings(use_empty=True)
MN = ['livery', 'body', 'trim', 'accent', 'dark', 'tyre', 'metal', 'glass', 'lamp', 'lining', 'white']
MATS = {n: bpy.data.materials.new(n) for n in MN}
GROUPS = {}

def put(bm, mat, group='car', smooth=40):
    """finish a bmesh part: one material (or keep per-face indices when mat is None), smooth with sharp edges"""
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if mat is not None:
        for f in bm.faces: f.material_index = MN.index(mat)
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free()
    for n in MN: me.materials.append(MATS[n])
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(smooth))
    o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o); GROUPS.setdefault(group, []).append(o); return o

def pchip(X, Y, q):
    X, Y = np.asarray(X, float), np.asarray(Y, float); h = np.diff(X); d = np.diff(Y) / h; m = np.zeros_like(Y); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(X) - 1):
        if d[i - 1] * d[i] > 0: a, b = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i])
    i = np.clip(np.searchsorted(X, q) - 1, 0, len(X) - 2); t = (q - X[i]) / h[i]
    return (2 * t**3 - 3 * t**2 + 1) * Y[i] + (t**3 - 2 * t**2 + t) * h[i] * m[i] + (-2 * t**3 + 3 * t**2) * Y[i + 1] + (t**3 - t**2) * h[i] * m[i + 1]

def ring(s, n):
    """superellipse section; s: x yc w zb zt e nt (top narrowing) lean"""
    x, yc, w, zb, zt, e, nt = s[:7]; P = []
    for k in range(n):
        a = 2 * PI * k / n; c, q = math.cos(a), math.sin(a); u = math.copysign(abs(c) ** (2 / e), c); v = math.copysign(abs(q) ** (2 / e), q)
        P.append(Vector((x, yc + u * w * (1 + (nt - 1) * (v + 1) / 2), (zb + zt) / 2 + v * (zt - zb) / 2)))
    return P

def skin(bm, rings, closed=True, caps=(True, True)):
    V = [[bm.verts.new(p) for p in r] for r in rings]; n = len(V[0]); F = []
    for a, b in zip(V, V[1:]):
        for k in range(n if closed else n - 1): F.append(bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k])))
    if caps[0]: bm.faces.new(V[0])
    if caps[1]: bm.faces.new(V[-1])
    return V, F

def loft(st, n=40, m=40, r0=0, r1=0, duct=None):
    """st: rows [x yc w zb zt e nt] in order of x. r0/r1: rounded ends. duct: (inset, depth) opens the first end as an air intake"""
    A = np.array(st, float); q = np.linspace(A[0, 0], A[-1, 0], m) if A[0, 0] < A[-1, 0] else np.linspace(A[-1, 0], A[0, 0], m)
    sg = A if A[0, 0] < A[-1, 0] else A[::-1]; C = np.stack([q] + [pchip(sg[:, 0], sg[:, k], q) for k in range(1, 7)], 1)
    if A[0, 0] > A[-1, 0]: C = C[::-1]
    dirx = 1 if C[-1, 0] > C[0, 0] else -1; rows = [list(c) for c in C]
    def rnd(row, r, d):
        out = []
        for k in range(1, 6):
            a = k / 5 * PI / 2 * 0.96; s = r * (1 - math.cos(a)); c = list(row); c[0] += d * r * math.sin(a); c[2] = max(0.004, c[2] - s); c[3] += min(s, (row[4] - row[3]) * .49); c[4] -= min(s, (row[4] - row[3]) * .49); out.append(c)
        return out
    if r0: rows = rnd(rows[0], r0, -dirx)[::-1] + rows
    if r1: rows += rnd(rows[-1], r1, dirx)
    bm = bmesh.new(); R = [ring(r, n) for r in rows]
    if duct:
        ins, dep = duct; a = rows[0]
        def inner(i, dx): c = list(a); c[0] += dirx * dx; c[2] -= i; c[3] += i; c[4] -= i; return ring(c, n)
        lip = [inner(ins, dep), inner(ins, .02), inner(ins * .8, -.012), inner(ins * .35, -.018), inner(ins * .08, -.008)]; V, F = skin(bm, lip + R)
        bm.faces.ensure_lookup_table(); di = MN.index('dark')
        for f in F[:n]: f.material_index = di
        for f in bm.faces:
            if len(f.verts) == n and abs(f.calc_center_median().x - (a[0] + dirx * dep)) < 1e-3: f.material_index = di
        return bm, True
    skin(bm, R); return bm, False

def setmat(bm, name, keep='dark'):
    i, k = MN.index(name), MN.index(keep)
    for f in bm.faces:
        if f.material_index != k: f.material_index = i

def box(c, s, mat, b=.008, rot=None, group='car', seg=None):
    seg = seg or (2 if min(s) > .035 else 1)
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.transform(bm, matrix=Matrix.Diagonal((*s, 1)), verts=bm.verts)
    if b: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(b, min(s) * .45), segments=seg, profile=.5, affect='EDGES')
    M = Matrix.Translation(c)
    if rot: M = M @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X')
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts); return put(bm, mat, group)

def tube(pts, r, mat, n=10, flat=1, group='car', closed=False, smooth=60):
    """round (or flattened: flat < 1 squashes the section along z) tube through points"""
    P = [Vector(p) for p in pts]; rings = []; L = len(P)
    for i, p in enumerate(P):
        d = (P[(i + 1) % L] - P[i - 1]) if closed else (P[min(i + 1, L - 1)] - P[max(i - 1, 0)]); d.normalize(); up = Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0)); s = d.cross(up).normalized(); u = s.cross(d)
        rr = r[i] if isinstance(r, (list, tuple)) else r
        rings.append([p + s * math.cos(2 * PI * k / n) * rr + u * math.sin(2 * PI * k / n) * rr * flat for k in range(n)])
    if closed: rings.append(rings[0])
    bm = bmesh.new(); skin(bm, rings, caps=(not closed, not closed)); return put(bm, mat, group, smooth)

def arm(a, b, w, mat='dark', th=.32):
    """suspension arm: a flat aerofoil blade"""
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); f = Vector((1, 0, 0)); f = (f - d * f.dot(d)).normalized(); u = d.cross(f); R = []
    for p in (a, a.lerp(b, .5), b): R.append([p + f * math.cos(2 * PI * k / 10) * w + u * math.sin(2 * PI * k / 10) * w * th for k in range(10)])
    bm = bmesh.new(); skin(bm, R); return put(bm, mat, 'car', 60)

def rounded(poly, rad, seg=4):
    out = []; n = len(poly)
    for i, p in enumerate(poly):
        p = np.array(p, float); r = rad[i] if isinstance(rad, (list, tuple)) else rad; a, b = np.array(poly[i - 1], float) - p, np.array(poly[(i + 1) % n], float) - p; la, lb = np.linalg.norm(a), np.linalg.norm(b); k = min(r, la * .48, lb * .48); p0, p1 = p + a / la * k, p + b / lb * k
        if k < 1e-4: out.append(tuple(p)); continue
        for j in range(seg + 1): t = j / seg; out.append(tuple((1 - t)**2 * p0 + 2 * t * (1 - t) * p + t * t * p1))
    return out

def plate(poly, y, th, mat, rad=.03, bev=.005, f=None, group='car', holes=None):
    """flat plate in the x-z plane, thickness along y; f(v) bends it"""
    pts = rounded(poly, rad); bm = bmesh.new(); A = [bm.verts.new((x, y - th / 2, z)) for x, z in pts]; fa = bm.faces.new(A)
    r = bmesh.ops.extrude_face_region(bm, geom=[fa]); bmesh.ops.translate(bm, verts=[g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)], vec=(0, th, 0))
    E = [e for e in bm.edges if abs(e.verts[0].co.y - e.verts[1].co.y) < 1e-6]
    bmesh.ops.bevel(bm, geom=E, offset=bev, segments=2, profile=.5, affect='EDGES')
    if f:
        xs = [v.co.x for v in bm.verts]; a, b = min(xs), max(xs)
        for k in range(1, 9): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(a + (b - a) * k / 9, 0, 0), plane_no=(1, 0, 0))
        for v in bm.verts: v.co = f(v.co)
    return put(bm, mat, group, 35)

def wing(x, z, chord, th, ang, span, mat, camber=.12, f=None, ns=10, y0=None, group='car'):
    """inverted aerofoil across y; leading edge at x (front), ang > 0 lifts the trailing edge"""
    n = 9; up = []; lo = []
    for k in range(n + 1):
        t = (1 - math.cos(PI * k / n)) / 2; h = th * (2.6 * math.sqrt(t) - 1.1 * t - 1.5 * t * t) * .72 + .0022; c = -camber * chord * 4 * t * (1 - t); up.append((t, c + h / 2)); lo.append((t, c - h / 2))
    P = up + lo[::-1][:-1]; ca, sa = math.cos(ang), math.sin(ang); R = []
    for j in range(ns + 1):
        y = (y0 if y0 is not None else -span / 2) + span * j / ns; r = []
        for t, h in P: X, Z = -t * chord, h; r.append(Vector((x + X * ca + Z * sa * .0 , y, z - X * sa + Z * ca)))
        R.append([f(p) for p in r] if f else r)
    bm = bmesh.new(); skin(bm, R); return put(bm, mat, group, 50)

def lathe(P, seg, mat, group, idx=None, smooth=38):
    """profile [(axial y, radius)] round the y axis; idx: material per profile segment"""
    bm = bmesh.new(); R = [[bm.verts.new((r * math.cos(2 * PI * k / seg), y, r * math.sin(2 * PI * k / seg))) for k in range(seg)] for y, r in P]
    for i, (a, b) in enumerate(zip(R, R[1:])):
        for k in range(seg): f = bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k])); f.material_index = MN.index(idx[i] if idx else mat)
    return put(bm, None, group, smooth)

MIR = lambda f: [f(s) for s in (1, -1)]
RIM = .70; SEAT = (-.02, 0, .21)          # cockpit rim height; hips of the driver

# ---------------------------------------------------------------- monocoque and nose
bm, _ = loft([[2.30, 0, .085, .315, .405, 2.4, .9], [2.05, 0, .125, .30, .455, 2.6, .9], [1.7, 0, .160, .285, .52, 2.9, .88], [1.3, 0, .195, .25, .59, 3.2, .86], [.9, 0, .255, .17, .645, 3.4, .86], [.55, 0, .325, .10, .69, 3.6, .87],
              [.2, 0, .365, .075, .70, 3.8, .88], [-.2, 0, .375, .07, .70, 3.8, .88], [-.6, 0, .36, .07, .69, 3.6, .88]], n=48, m=40, r0=.07)
tub = put(bm, 'livery', 'car', 45)
# cockpit: a rounded opening cut into the top (its walls are dark), a padded rim swept round it
def cock(o=0):   # outline (x, y), o = offset outwards
    P = []; xa, xb, wa, wb = -.335 - o, .43 + o, .235 + o, .17 + o
    for k in range(48):
        a = 2 * PI * k / 48; c, s = math.cos(a), math.sin(a); u = math.copysign(abs(c) ** .72, c); v = math.copysign(abs(s) ** .72, s); x = (xa + xb) / 2 + u * (xb - xa) / 2; t = (x - xa) / (xb - xa); P.append((x, v * (wa + (wb - wa) * t ** 1.6)))
    return P
bm = bmesh.new(); skin(bm, [[Vector((x, y, z)) for x, y in cock()] for z in (.11, .4, .95)]); cut = put(bm, 'lining', 'tmp')
md = tub.modifiers.new('b', 'BOOLEAN'); md.object = cut; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'; md.material_mode = 'INDEX'
bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(tub.evaluated_get(bpy.context.evaluated_depsgraph_get())); tub.modifiers.clear(); old = tub.data; tub.data = me; me.set_sharp_from_angle(angle=math.radians(45))
bvh = None
def topz(x, y):
    hw = .87 * .37; return .70 - .018 * (abs(y) / .3) ** 3 - max(0, x - .2) * .035
rim = [(x, y, topz(x, y) + .004) for x, y in cock(.008)]
tube(rim, .026, 'lining', n=10, closed=True)
tube([(x, y, topz(x, y) - .006) for x, y in cock(.036)], .012, 'accent', n=8, closed=True)
bpy.data.objects.remove(cut); GROUPS.pop('tmp')
# cockpit inside: seat back, belts are on the driver
box((-.27, 0, .38), (.05, .36, .5), 'lining', .02, (0, -.18, 0))
box((.0, 0, .125), (.6, .36, .03), 'lining', .01)
box((.40, 0, .60), (.05, .22, .09), 'dark', .012, (0, .35, 0))              # dash behind the wheel
# windscreen: a low tinted lip
def screen():
    bm = bmesh.new(); C = [p for p in cock(.022) if p[0] > .16]; C.sort(key=lambda p: p[1]); R = []
    for j, h in enumerate((0, .5, 1)):
        R.append([Vector((x - h * .045 - .0, y * (1 - .05 * h), topz(x, y) + .012 + h * .062 * max(0, min(1, (x - .16) / .16)) ** .6)) for x, y in C])
    skin(bm, R, closed=False, caps=(False, False)); put(bm, 'glass', 'car', 80)
    tube(R[-1], .0045, 'dark', n=6)
screen()
# steering wheel (own node: axis x, centre at the origin)
P = []
for k in range(36):
    a = 2 * PI * k / 36; c, s = math.cos(a), math.sin(a); P.append((0, .118 * math.copysign(abs(c) ** .8, c), max(-.062, .085 * s)))
tube(P, .0125, 'dark', n=8, group='steer', closed=True)
box((.004, 0, .004), (.022, .15, .085), 'dark', .012, group='steer'); box((-.010, 0, .02), (.008, .07, .032), 'glass', .003, group='steer')
for y, z, m in [(-.055, .02, 'accent'), (.055, .02, 'trim'), (-.05, -.022, 'trim'), (.05, -.022, 'accent'), (0, -.022, 'body')]: box((-.012, y, z), (.012, .015, .015), m, .004, group='steer')
MIR(lambda s: box((0, s * .118, 0), (.036, .032, .07), 'accent', .012, group='steer'))

# ---------------------------------------------------------------- airbox and engine cover
EC = [[-.40, 0, .325, .10, 1.135, 2.9, .50], [-.66, 0, .33, .10, 1.125, 2.8, .50], [-.9, 0, .31, .10, 1.24, 2.6, .24], [-1.1, 0, .275, .12, 1.12, 2.4, .20], [-1.4, 0, .20, .15, .86, 2.3, .22], [-1.7, 0, .135, .19, .66, 2.3, .3], [-1.92, 0, .09, .23, .55, 2.4, .45]]
bm, _ = loft(EC, n=48, m=32, r0=.03, r1=.04); put(bm, 'livery', 'car', 45)
bm, _ = loft([[-.385, 0, .118, 1.105, 1.40, 2.7, .74], [-.62, 0, .128, 1.09, 1.405, 2.7, .7], [-.86, 0, .10, 1.05, 1.335, 2.6, .55], [-1.12, 0, .045, .98, 1.15, 2.4, .6]], n=36, m=14, duct=(.026, .24), r1=.03); setmat(bm, 'trim'); put(bm, None, 'car', 45)
box((-.55, 0, 1.25), (.012, .008, .24), 'dark', .002)
# headrest: a padded horseshoe behind the head
for i, (w, z) in enumerate([(.195, .765), (.18, .855), (.155, .945), (.12, 1.03)]): box((-.408, 0, z), (.05, w * 2, .078), 'lining', .024, seg=3)
box((-.66, 0, 1.432), (.17, .07, .045), 'dark', .014); box((-.572, 0, 1.434), (.02, .05, .028), 'glass', .006); box((-.68, 0, 1.40), (.09, .02, .05), 'dark', .004)   # camera pod
tube([(-.95, 0, 1.17), (-1.0, 0, 1.36)], [.006, .003], 'dark', 6)
# louvres in the engine cover's flanks
for s in (1, -1):
    for k in range(5): box((-1.02 - k * .075, s * (.262 - k * .024), .42 - k * .004), (.05, .018, .11), 'dark', .005, (0, .42, s * -.22))

# ---------------------------------------------------------------- side pods
for s in (1, -1):
    SP = [[.36, s * .50, .205, .085, .60, 3.8, .93], [.15, s * .515, .215, .075, .615, 3.6, .93], [-.3, s * .50, .22, .07, .60, 3.4, .9], [-.7, s * .44, .215, .07, .53, 3.0, .86], [-1.05, s * .33, .19, .07, .44, 2.7, .8], [-1.38, s * .22, .13, .07, .34, 2.5, .8]]
    bm, _ = loft(SP, n=36, m=26, duct=(.034, .30), r1=.03); setmat(bm, 'livery'); put(bm, None, 'car', 42)
    for k in range(5): box((.27, s * .50, .165 + k * .085), (.10, .33, .012), 'metal', .003, (0, -.35, 0))          # radiator slats
    for y in (.41, .50, .59): box((.21, s * y, .34), (.02, .008, .42), 'metal', .002)
    for k in range(4): box((-.42 - k * .085, s * (.665 - k * .016), .33), (.05, .022, .20 - k * .015), 'dark', .006, (0, .42, s * -.16))   # gills
    # vertical turning vane in front of the pod, bargeboard, little pod winglet
    f = lambda v, s=s: Vector((v.x, s * (abs(v.y) + .16 * ((.98 - v.x) / .5) ** 2 * .9), v.z))
    plate([(1.02, .10), (1.0, .42), (.86, .47), (.60, .36), (.52, .09)], s * .36, .014, 'body', .05, .005, f)
    plate([(1.03, .085), (1.02, .115), (.52, .115), (.51, .085)], s * .36, .05, 'accent', .008, .006, f)
    arm((.92, s * .37, .26), (.88, s * .23, .30), .022)
    plate([(.60, .075), (.55, .34), (.50, .40), (.45, .40), (.43, .075)], s * .715, .014, 'accent', .03, .005); arm((.49, s * .712, .35), (.34, s * .69, .35), .018); arm((.51, s * .712, .20), (.34, s * .69, .20), .018)
    wing(-.98, .50, .17, .02, .38, .20, 'body', y0=s * .52 - .10, ns=2)
    plate([(-.95, .44), (-.97, .66), (-1.17, .66), (-1.17, .46)], s * .625, .010, 'trim', .02, .003)
    arm((-1.04, s * .46, .33), (-1.06, s * .47, .53), .02)
    # mirrors on stalks
    bm, _ = loft([[.64, s * .50, .062, .735, .810, 2.6, .95], [.58, s * .50, .078, .727, .818, 3, .95], [.515, s * .50, .078, .727, .818, 3.4, .95]], n=20, m=6, r0=.035); put(bm, 'body', 'car', 45)
    box((.512, s * .50, .772), (.006, .132, .074), 'metal', .002); arm((.55, s * .29, .655), (.575, s * .47, .745), .022)
    # exhaust pipes out of the rear deck
    tube([(-1.05, s * .22, .43), (-1.25, s * .20, .45), (-1.42, s * .185, .475)], [.042, .045, .045], 'metal', 14); tube([(-1.422, s * .185, .4755), (-1.426, s * .185, .476)], .037, 'dark', 14)

# ---------------------------------------------------------------- floor and diffuser
def floorplate():
    P = [(.80, .22), (.62, .60), (.42, .74), (-.95, .74), (-1.12, .56), (-1.62, .47), (-1.62, -.47), (-1.12, -.56), (-.95, -.74), (.42, -.74), (.62, -.60), (.80, -.22)]
    pts = rounded(P, .07); bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, .048)) for x, y in pts]); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)], vec=(0, 0, .03))
    bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6], offset=.008, segments=2, profile=.5, affect='EDGES'); put(bm, 'dark')
floorplate(); box((0, 0, .04), (2.6, .28, .022), 'accent', .004)
wing(-1.58, .055, .46, .012, .42, .92, 'dark', camber=-.06, ns=2)
for y in (-.46, -.31, -.155, 0, .155, .31, .46): plate([(-1.56, .06), (-1.62, .12), (-2.0, .265), (-2.03, .25), (-2.01, .125), (-1.9, .078)], y, .009, 'dark', .015, .003)

# ---------------------------------------------------------------- front wing
sweep = lambda p: Vector((p.x - .10 * (abs(p.y) / .8) ** 2, p.y, p.z + .030 * max(0, 1 - (p.y / .26) ** 2)))
wing(2.46, .105, .31, .030, .10, 1.66, 'body', f=sweep, ns=14)
MIR(lambda s: wing(2.235, .155, .17, .018, .42, .60, 'trim', f=sweep, ns=4, y0=.20 if s > 0 else -.80))
MIR(lambda s: wing(2.115, .235, .10, .012, .62, .56, 'accent', f=sweep, ns=4, y0=.235 if s > 0 else -.795))
for s in (1, -1):
    plate([(2.43, .045), (2.42, .19), (2.28, .27), (1.93, .345), (1.88, .30), (1.88, .045)], s * .835, .016, 'livery', [.02, .05, .08, .03, .03, .02], .005)
    plate([(2.44, .035), (2.44, .058), (1.86, .058), (1.86, .035)], s * .852, .07, 'dark', .006, .006)
    plate([(2.30, .15), (2.28, .185), (2.02, .235), (2.0, .20)], s * .852, .030, 'accent', .012, .005)
    plate([(2.34, .10), (2.27, .36), (2.10, .38), (2.13, .12)], s * .085, .016, 'body', .03, .006)     # pylons
    for x in (2.36, 2.22): tube([(x - .05, s * .842, .12), (x - .05, s * .848, .12)], .010, 'metal', 8)
    box((2.155, s * .235, .215), (.10, .016, .035), 'dark', .005, (0, .5, 0))
box((2.02, 0, .465), (.03, .03, .03), 'dark', .006); tube([(2.02, 0, .47), (2.03, 0, .565)], [.005, .003], 'metal', 6)

# ---------------------------------------------------------------- rear wing, gearbox, rain light
wing(-1.80, .955, .30, .032, .20, 1.03, 'body', ns=4); wing(-2.045, 1.045, .16, .018, .55, 1.03, 'trim', ns=4); wing(-1.86, .80, .17, .02, .10, 1.03, 'accent', ns=4)
wing(-1.90, .47, .22, .024, .18, 1.0, 'body', ns=3)
for s in (1, -1):
    plate([(-1.74, .62), (-1.77, 1.10), (-1.85, 1.17), (-2.24, 1.17), (-2.27, 1.12), (-2.27, .56), (-2.16, .28), (-1.98, .26), (-1.86, .42)], s * .525, .018, 'livery', [.05, .05, .04, .04, .03, .06, .05, .04, .06], .006)
    for k in range(3): box((-2.06, s * .536, .46 + k * .045), (.13, .012, .016), 'dark', .004, (0, .15, 0))
    tube([(-1.95, s * .536, .955), (-1.95, s * .545, .955)], .011, 'metal', 8); tube([(-2.1, s * .536, 1.06), (-2.1, s * .545, 1.06)], .011, 'metal', 8)
    arm((-1.98, s * .055, .46), (-1.98, s * .06, .80), .055, 'dark', .16)
box((-1.98, 0, .335), (.30, .20, .19), 'dark', .03); box((-2.135, 0, .35), (.04, .15, .115), 'metal', .015)
box((-2.165, 0, .355), (.05, .135, .095), 'dark', .012)
for i in range(4):
    for j in range(3): box((-2.192, (i - 1.5) * .029, .355 + (j - 1) * .026), (.012, .023, .020), 'lamp', .004)
for s in (1, -1): tube([(-2.05, s * .11, .28), (-2.12, s * .11, .27), (-2.14, s * .11, .29)], .007, 'metal', 6)

# ---------------------------------------------------------------- suspension
FX, RX, FY, RY, FR, RR, FW, RW = 1.45, -1.45, .735, .70, .345, .365, .30, .40
for s in (1, -1):
    for z0, z1 in ((.50, .455), (.31, .245)):
        arm((FX + .25, s * .15, z0), (FX, s * (FY - .10), z1), .026); arm((FX - .24, s * .18, z0), (FX - .01, s * (FY - .10), z1), .026)
    arm((FX + .03, s * .17, .52), (FX + .02, s * (FY - .13), .27), .020); arm((FX + .12, s * .16, .42), (FX + .11, s * (FY - .12), .36), .017)
    for z0, z1 in ((.47, .49), (.24, .25)):
        arm((RX + .30, s * .19, z0), (RX + .02, s * (RY - .15), z1), .028); arm((RX - .26, s * .11, z0), (RX - .02, s * (RY - .15), z1), .028)
    arm((RX + .08, s * .16, .55), (RX + .04, s * (RY - .17), .28), .020)
    tube([(RX, s * .12, .365), (RX, s * .24, .365), (RX, s * .25, .365), (RX, s * .42, .365), (RX, s * .43, .365), (RX, s * (RY - .1), .365)], [.045, .045, .026, .026, .045, .045], 'metal', 12)
    # uprights and brake ducts (static, inside the wheels)
    box((FX, s * (FY - .115), .345), (.13, .06, .26), 'metal', .02); box((RX, s * (RY - .165), .365), (.14, .06, .28), 'metal', .02)
    bm, _ = loft([[FX + .22, s * (FY - .19), .042, .28, .43, 3, 1], [FX + .08, s * (FY - .165), .05, .25, .46, 3, 1], [FX - .06, s * (FY - .15), .04, .26, .44, 3, 1]], n=20, m=8, duct=(.010, .10), r1=.02); setmat(bm, 'accent'); put(bm, None)
    bm, _ = loft([[RX + .25, s * (RY - .24), .045, .30, .47, 3, 1], [RX + .10, s * (RY - .215), .05, .26, .49, 3, 1], [RX - .06, s * (RY - .20), .04, .28, .46, 3, 1]], n=20, m=8, duct=(.010, .10), r1=.02); setmat(bm, 'accent'); put(bm, None)

# ---------------------------------------------------------------- wheels (outer face +y)
def wheel(g, R, W, NG, spokes=10):
    h = W / 2; seg = 44; ri = R * .665; P = [(-h * .80, ri), (-h * .93, ri + .018), (-h, R * .80), (-h * .985, R * .90), (-h * .93, R * .965), (-h * .84, R * .992)]; I = ['tyre'] * 5
    # tread with grooves
    tw = h * .84 * 2; gw = .016; gap = tw / (NG + 1)
    for k in range(NG):
        y = -h * .84 + gap * (k + 1); P += [(y - gw / 2 - .003, R), (y - gw / 2, R - .003), (y - gw / 2 + .002, R - .016), (y + gw / 2 - .002, R - .016), (y + gw / 2, R - .003), (y + gw / 2 + .003, R)]; I += ['tyre', 'tyre', 'dark', 'dark', 'dark', 'tyre']
    Q = [(h * .84, R * .992), (h * .93, R * .965), (h * .985, R * .90), (h * 1.0, R * .845), (h * 1.004, R * .822), (h * 1.0, R * .80), (h * .97, ri + .022), (h * .90, ri + .006), (h * .93, ri + .002)]
    P += Q; I += ['tyre'] * 4 + ['white', 'tyre', 'tyre', 'dark', 'metal']
    # rim lip, barrel, inner side
    P += [(h * .94, ri - .010), (h * .86, ri - .016), (h * .30, ri - .034), (-h * .75, ri - .026), (-h * .80, ri)]; I += ['metal', 'metal', 'dark', 'dark', 'dark']
    lathe(P, seg, None, g, I[:len(P) - 1], 32)
    # brake disc and dark back so the wheel is not see-through
    lathe([(-h * .55, ri - .03), (-h * .55, .02)], 32, 'dark', g); lathe([(-h * .05, ri * .74), (h * .06, ri * .74), (h * .06, .03)], 32, 'metal', g, ['metal', 'dark'])
    # spokes: tapered, dished blades
    for k in range(spokes):
        bm = bmesh.new(); rr = []
        for t in (0, .33, .7, 1):
            r = .045 + (ri - .022 - .045) * t; w = .020 - .006 * t + .010 * max(0, t - .7) / .3; y = h * (.74 + .06 * math.sin(t * PI) - .10 * (1 - t) ** 2 + .06 * t); d = .030
            rr.append([Vector((r, y, -w)), Vector((r, y + .008, -w * .45)), Vector((r, y + .008, w * .45)), Vector((r, y, w)), Vector((r, y - d, w * .8)), Vector((r, y - d, -w * .8))])
        skin(bm, rr); bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(2 * PI * k / spokes, 3, 'Y')); put(bm, 'metal', g, 35)
    lathe([(h * .40, .062), (h * .72, .058), (h * .80, .046), (h * .81, .034)], 24, 'metal', g); lathe([(h * .81, .036), (h * .98, .032), (h * 1.0, .022), (h * 1.0, .001)], 6, 'body', g, smooth=20)
wheel('wheelF', FR, FW, 4); wheel('wheelR', RR, RW, 4)

# ---------------------------------------------------------------- join, UV, ambient occlusion, export
TEX = 2048; PX = 420.0                       # canvas px (f1car.js draws in the same units), px per metre
def uvpx(co, n, kind):
    if kind != 'livery': k = {'body': 0, 'trim': 1, 'accent': 2, 'white': 3}[kind]; return (60 + 100 * k, 2006)
    x = (co.x + 2.38) * PX
    if n.z > .72: return (x, 1204 + (0.9 - co.y) * PX)
    if n.z < -.72: return (60 + 200, 2006)
    return (x, (1.42 - co.z) * PX + (0 if n.y > 0 else 600))
OBJ = {}
for g, parts in GROUPS.items():
    bm = bmesh.new()
    for o in parts:
        t = bmesh.new(); t.from_mesh(o.data); bmesh.ops.triangulate(t, faces=t.faces[:], quad_method='BEAUTY', ngon_method='BEAUTY'); m = bpy.data.meshes.new('t'); t.to_mesh(m); t.free(); [m.materials.append(MATS[k]) for k in MN]; o.data = m
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = o.data.name = g; OBJ[g] = o
def tree(objs, mats=None):
    V, F = [], []
    for o, M in objs:
        b = len(V); V += [M @ v.co for v in o.data.vertices]; F += [[b + i for i in p.vertices] for p in o.data.polygons if MN[p.material_index] != 'glass']
    return BVHTree.FromPolygons(V, F)
I4 = Matrix.Identity(4); T = lambda x, y, z, r=0: Matrix.Translation((x, y, z)) @ Matrix.Rotation(r, 4, 'Z')
G = bmesh.new(); 
scene = [(OBJ['car'], I4)] + [(OBJ['wheelF'], T(FX, s * FY, FR, 0 if s > 0 else PI)) for s in (1, -1)] + [(OBJ['wheelR'], T(RX, s * RY, RR, 0 if s > 0 else PI)) for s in (1, -1)]
rng = np.random.default_rng(3); D = rng.normal(size=(56, 3)); D /= np.linalg.norm(D, axis=1)[:, None]
def ao(o, bv, ground, reach=.55):
    me = o.data; at = me.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER'); nr = me.corner_normals; cache = {}; out = np.ones((len(me.loops), 4), np.float32)
    for i, l in enumerate(me.loops):
        n = nr[i].vector; key = (l.vertex_index, round(n.x, 1), round(n.y, 1), round(n.z, 1))
        if key not in cache:
            p = me.vertices[l.vertex_index].co + n * .004; h = 0
            for d in D:
                v = Vector(d); v = (v + n * 1.02).normalized(); hit = bv.ray_cast(p, v, reach)[3]
                if hit is not None: h += 1 - (hit / reach) ** 1.0 * .85
                elif ground and v.z < -.05 and -p.z / v.z < reach * 1.2: h += .55
            cache[key] = 1 - h / len(D)
        a = cache[key]; out[i, :3] = .30 + .70 * min(1, a * 1.12) ** 1.15
    at.data.foreach_set('color', out.ravel()); me.color_attributes.active_color = at; me.color_attributes.render_color_index = 0
bv = tree(scene)
ao(OBJ['car'], bv, True)
for g in ('wheelF', 'wheelR'): ao(OBJ[g], tree([(OBJ[g], I4)]), False, .30)
ao(OBJ['steer'], tree([(OBJ['steer'], I4)]), False, .1)
tot = 0
for g, o in OBJ.items():
    me = o.data; uv = me.uv_layers.new(name='UVMap').data
    for p in me.polygons:
        k = MN[p.material_index]
        if k in ('livery', 'body', 'trim', 'accent', 'white'):
            c = p.center; n = p.normal
            for li in p.loop_indices:
                q = uvpx(me.vertices[me.loops[li].vertex_index].co, n, k); uv[li].uv = (q[0] / TEX, 1 - q[1] / TEX)
            p.material_index = 0
    nt = len(me.polygons); tot += nt * (2 if g.startswith('wheel') else 1); print(g, nt, 'tris')
MATS['livery'].name = 'paint'
print('TOTAL', tot); os.makedirs(os.path.dirname(OUT[0]), exist_ok=True)
bpy.ops.object.select_all(action='DESELECT')
for o in OBJ.values(): o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT[0], use_selection=True, export_yup=True, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True)
print('GLB', os.path.getsize(OUT[0]) // 1024, 'KB')
