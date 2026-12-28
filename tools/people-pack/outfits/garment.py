"""Clothes for the 3D people (prototypes/ricks-look/people3d.js), made in headless Blender (`pip install bpy`).

A garment is grown from the wearer's own body, so it fits and bends with it:
  shell()    inflates a region of the body, melts the anatomy away and cuts the openings (hem, neck, cuffs)
  drape()    lets a cloth simulation settle it, with a bit more fabric than the body needs, so the folds are real ones
  weights()  copies the skin weights of the nearest body surface and smooths them: cloth follows the body under it
  save()     writes plain arrays for dress.mjs, which adds them to the person's .glb on the SAME skeleton (a Blender glTF
             round trip would change the bone axes and break every motion clip)
Units are cm, z up, the person faces -y, their left hand is at +x.  See ballplayer.py for a whole outfit.
"""
import bpy, bmesh, math, json, os
import numpy as np
from mathutils import Vector, Euler
from mathutils.bvhtree import BVHTree


class Body:
    def __init__(self, glb):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=glb)
        for o in list(bpy.data.objects):
            if o.type == 'MESH' and len(o.data.vertices) < 100: bpy.data.objects.remove(o)
        self.arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
        self.J = {b.name.replace('Bip01_', ''): np.array(self.arm.matrix_world @ b.head_local) for b in self.arm.data.bones}
        self.parts = [o for o in bpy.data.objects if o.type == 'MESH']
        P, F, W, self.bones = [], [], [], [b.name for b in self.arm.data.bones]
        bi = {n: i for i, n in enumerate(self.bones)}
        for o in self.parts:
            off, M = sum(len(p) for p in P), o.matrix_world
            P.append(np.array([M @ v.co for v in o.data.vertices])); names = [g.name for g in o.vertex_groups]
            w = np.zeros((len(o.data.vertices), len(self.bones)))
            for v in o.data.vertices:
                for g in v.groups: w[v.index, bi[names[g.group]]] = g.weight
            W.append(w); F += [[i + off for i in p.vertices] for p in o.data.polygons]
            o.modifiers.clear(); o.parent = None; o.matrix_world = M
        self.P, self.W, self.F = np.vstack(P), np.vstack(W), F
        # face bones follow the head: clothes never need them
        self.bvh = BVHTree.FromPolygons([Vector(p) for p in self.P], F)
        # one welded surface to grow garments from
        me = bpy.data.meshes.new('solid'); me.from_pydata([tuple(p) for p in self.P], [], F)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.02); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        self.solid = me

    def ray(self, o, d, far=60):
        """distance from o (inside) to the OUTERMOST body surface along d"""
        d = Vector(d).normalized(); h = self.bvh.ray_cast(Vector(o) + d * far, -d, far); return far - h[3] if h[0] else None


def new_obj(name, P, F):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in P], [], [tuple(map(int, f)) for f in F]); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o


def co(o): a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def set_co(o, P): o.data.vertices.foreach_set('co', np.asarray(P, float).ravel()); o.data.update()
def no(o): a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('normal', a); return a.reshape(-1, 3)
def faces(o): return [tuple(p.vertices) for p in o.data.polygons]
def edges(o): a = np.empty(len(o.data.edges) * 2, int); o.data.edges.foreach_get('vertices', a); return a.reshape(-1, 2)


def smooth(o, X, it, k=0.5, fixed=None):
    """Laplacian smoothing of per-vertex values X over the mesh"""
    E, X = edges(o), np.array(X, float); n = np.bincount(E.ravel(), minlength=len(X)).astype(float)[:, None]
    for _ in range(it):
        S = np.zeros_like(X); np.add.at(S, E[:, 0], X[E[:, 1]]); np.add.at(S, E[:, 1], X[E[:, 0]]); Y = X + k * (S / np.maximum(n, 1) - X)
        if fixed is not None: Y[fixed] = X[fixed]
        X = Y
    return X


def apply_mods(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); old = o.data; o.modifiers.clear(); o.data = me; bpy.data.meshes.remove(old)


def shell(body, name, offset, cuts, voxel=1.0, melt=12, after=None, pieces=1):
    """offset(P, N) -> cm to grow each body vertex.  cuts: [(point, normal)], everything on the normal's side is cut off."""
    o = bpy.data.objects.new(name, body.solid.copy()); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('s', 'SUBSURF'); m.levels = 1; apply_mods(o)
    P, N = co(o), smooth(o, no(o), 3); N /= np.linalg.norm(N, axis=1)[:, None]
    P = P + N * offset(P, N)[:, None]
    if after: P = after(P)
    R = np.array(Euler((0.5, 0.6, 0.7)).to_matrix())   # voxel grid off-axis, or the cloth folds line up with it
    set_co(o, P @ R.T); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; apply_mods(o)
    P = smooth(o, co(o), melt) @ R; set_co(o, P)
    cut(o, cuts); keep_biggest(o, pieces); return o


def cut(o, cuts):
    bm = bmesh.new(); bm.from_mesh(o.data)
    for p, n in cuts:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=p, plane_no=n, clear_outer=True, dist=0.05)
    bm.to_mesh(o.data); bm.free(); o.data.update()


def cut_where(o, test):
    """delete the faces whose centre passes test(P) -> bool array"""
    bm = bmesh.new(); bm.from_mesh(o.data); C = np.array([f.calc_center_median() for f in bm.faces]); k = test(C)
    bmesh.ops.delete(bm, geom=[f for f, x in zip(bm.faces, k) if x], context='FACES'); bm.to_mesh(o.data); bm.free(); o.data.update()


def keep_biggest(o, n=1):
    bm = bmesh.new(); bm.from_mesh(o.data); seen, L = set(), []
    for v in bm.verts:
        if v in seen: continue
        st, isl = [v], []; seen.add(v)
        while st:
            x = st.pop(); isl.append(x)
            for e in x.link_edges:
                y = e.other_vert(x)
                if y not in seen: seen.add(y); st.append(y)
        L.append(isl)
    L.sort(key=len, reverse=True); bmesh.ops.delete(bm, geom=[v for isl in L[n:] for v in isl], context='VERTS'); bm.to_mesh(o.data); bm.free(); o.data.update()


def boundary(o):
    """boundary vertex loops, ordered"""
    bm = bmesh.new(); bm.from_mesh(o.data); nxt = {}
    for e in bm.edges:
        if e.is_boundary: a, b = (v.index for v in e.verts); nxt.setdefault(a, []).append(b); nxt.setdefault(b, []).append(a)
    bm.free(); loops, seen = [], set()
    for s in nxt:
        if s in seen: continue
        L = [s]; seen.add(s)
        while True:
            c = [x for x in nxt[L[-1]] if x not in seen]
            if not c: break
            seen.add(c[0]); L.append(c[0])
        loops.append(np.array(L))
    return sorted(loops, key=len, reverse=True)


def drape(body, o, pin, frames=45, extra=0.05, gravity=1.0, stiff=8, bend=0.4, collider=None):
    """settle o as cloth on the body.  pin(P) -> 0..1 per vertex.  extra: how much more fabric than the shape needs."""
    sc = bpy.context.scene; sc.gravity = (0, 0, -9.81 * gravity)
    col = new_obj('_col', *((body.P, body.F) if collider is None else collider)); col.modifiers.new('c', 'COLLISION'); col.collision.thickness_outer = 0.4; col.collision.cloth_friction = 12
    S = 0.01   # the solver works in metres
    for x in (o, col): set_co(x, co(x) * S)
    col.collision.thickness_outer = 0.004
    g = o.vertex_groups.new(name='pin'); w = pin(co(o) / S)
    for i in np.nonzero(w > 0)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
    m = o.modifiers.new('cloth', 'CLOTH'); s = m.settings; s.quality = 8; s.mass = 0.25; s.tension_stiffness = s.compression_stiffness = stiff; s.shear_stiffness = stiff * 0.5; s.bending_stiffness = bend; s.air_damping = 2.5
    s.vertex_group_mass = 'pin'; s.pin_stiffness = 5; s.shrink_min = -extra; s.shrink_max = -extra
    m.collision_settings.distance_min = 0.004; m.collision_settings.collision_quality = 3; m.collision_settings.use_self_collision = False
    m.point_cache.frame_start = 1; m.point_cache.frame_end = frames
    for f in range(1, frames + 1): sc.frame_set(f)
    apply_mods(o); o.vertex_groups.clear(); set_co(o, smooth(o, co(o) / S, 2)); bpy.data.objects.remove(col); sc.frame_set(1)
    if not np.isfinite(co(o)).all(): raise RuntimeError(o.name + ': cloth blew up')


def rim(o, depth=0.5, only=None):
    """turn the open edges inwards, so a hem has thickness instead of a paper edge"""
    bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    E = [e for e in bm.edges if e.is_boundary]; N = {v: v.normal.copy() for e in E for v in e.verts}
    r = bmesh.ops.extrude_edge_only(bm, edges=E); nv = [g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)]
    kd = {tuple(round(c, 4) for c in v.co): n for v, n in N.items()}
    for v in nv: v.co -= kd[tuple(round(c, 4) for c in v.co)] * depth
    bm.to_mesh(o.data); bm.free(); o.data.update()


def loft(name, rings, closed=True, cap0=False, cap1=False):
    """rings: [k, n, 3] points -> a tube"""
    R = np.asarray(rings, float); k, n = R.shape[:2]; F = []
    for i in range(k - 1):
        for j in range(n if closed else n - 1): a, b = i * n + j, i * n + (j + 1) % n; F.append((a, b, b + n, a + n))
    P = R.reshape(-1, 3)
    for on, i in ((cap0, 0), (cap1, k - 1)):
        if on: P = np.vstack([P, R[i].mean(0)]); c = len(P) - 1; F += [((i * n + (j + 1) % n, i * n + j, c) if i == 0 else (i * n + j, i * n + (j + 1) % n, c)) for j in range(n)]
    return new_obj(name, P, F)


def fix_normals(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.update()


def weights(body, o, soften=6, bones=None, only=None):
    """skin weights from the nearest body surface.  only: a bone name for a rigid part (a cap)."""
    P = co(o); W = np.zeros((len(P), len(body.bones)))
    if only: W[:, body.bones.index(only)] = 1; o['_W'] = 0; return W
    for i, p in enumerate(P):
        q, _, fi, _ = body.bvh.find_nearest(Vector(p)); f = body.F[fi]; A = body.P[f]; d = np.linalg.norm(A - np.array(q), axis=1) + 1e-4; w = 1 / d ** 1.5
        # barycentric for triangles
        a, b, c = A[0], A[1], A[2]; v0, v1, v2 = b - a, c - a, np.array(q) - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; den = d00 * d11 - d01 * d01
        if len(f) == 3 and den > 1e-9: v = (d11 * d20 - d01 * d21) / den; u = (d00 * d21 - d01 * d20) / den; w = np.clip([1 - v - u, v, u], 0, 1)
        W[i] = (w[:, None] * body.W[f]).sum(0) / np.sum(w)
    if bones: k = np.array([any(b in n for b in bones) for n in body.bones]); W[:, ~k] = 0
    W = smooth(o, W, soften); return W / W.sum(1)[:, None]


def gl(P): return np.column_stack([P[:, 0], P[:, 2], -P[:, 1]])   # z up -> y up, the space dress.mjs starts from


def save(body, out, items):
    """items: [dict(obj, W, uv (per loop, 0-1, v up) or None, mat)] -> out/outfit.json + outfit.bin"""
    buf, meta = bytearray(), []
    for it in items:
        o, W = it['obj'], it['W']; me = o.data; me.calc_loop_triangles(); P, N = co(o), no(o)
        T = np.array([t.loops for t in me.loop_triangles]); lv = np.array([l.vertex_index for l in me.loops]); uv = it.get('uv')
        uv = np.zeros((len(lv), 2)) if uv is None else np.asarray(uv)
        key = np.column_stack([lv, np.round(uv * 16384).astype(int)]); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); vi = lv[first]
        idx = np.argsort(-W[vi], axis=1)[:, :4]; w = np.take_along_axis(W[vi], idx, 1); w[w < 0.004] = 0; w /= w.sum(1)[:, None]
        rec = dict(name=o.name, mat=it['mat'], n=len(vi), tris=len(T))
        for k, a, ty in (('position', gl(P[vi]), 'f4'), ('normal', gl(N[vi]), 'f4'), ('uv', np.column_stack([uv[first][:, 0], 1 - uv[first][:, 1]]), 'f4'), ('joints', idx, 'u2'), ('weights', w, 'f4'), ('index', inv[T], 'u4')):
            b = np.ascontiguousarray(a, dtype='<' + ty).tobytes(); buf += b'\0' * (-len(buf) % 4); rec[k] = [len(buf), len(b)]; buf += b
        meta.append(rec); print(f"{o.name}: {len(vi)} verts, {len(T)} triangles")
    os.makedirs(out, exist_ok=True); open(out + '/outfit.bin', 'wb').write(buf); return dict(bones=body.bones, items=meta)


def bake_ao(o, uv, size, dist=9.0, samples=48):
    """soft shadow in the folds, as a [size, size] array 0..1 on the garment's own UVs"""
    me = o.data; L = me.uv_layers.new(name='uv') if not me.uv_layers else me.uv_layers[0]; L.data.foreach_set('uv', np.asarray(uv, float).ravel())
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.light_settings.distance = dist
    im = bpy.data.images.new('ao', size, size, float_buffer=True); mt = bpy.data.materials.new('ao'); mt.use_nodes = True; nd = mt.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = im; mt.node_tree.nodes.active = nd
    old = list(me.materials); me.materials.clear(); me.materials.append(mt)
    hid = {x: x.hide_render for x in bpy.data.objects}
    for x in bpy.data.objects: x.hide_render = x is not o
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='AO', margin=12)
    for x, h in hid.items(): x.hide_render = h
    a = np.array(im.pixels[:]).reshape(size, size, 4)[::-1, :, 0]; me.materials.clear(); [me.materials.append(m) for m in old]
    # texels the bake missed (seam edges, slivers tucked into a fold) take their neighbours' shade instead of black
    for _ in range(40):
        z = a < 0.02
        if not z.any(): break
        s, n = np.zeros_like(a), np.zeros_like(a)
        for ax in (0, 1):
            for d in (1, -1): r = np.roll(a, d, ax); k = r >= 0.02; s += r * k; n += k
        a = np.where(z & (n > 0), s / np.maximum(n, 1), a)
    return np.maximum(np.where(a < 0.02, 1, a), 0.4)
