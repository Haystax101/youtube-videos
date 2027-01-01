"""bake2015: the shared tail of the 2015 sets (suv2015_cabin.py, highway2015.py, traffic2015.py, basement2015.py, episode dark/032).

The same Linux/CPU bake as helpdesk2023.py (CPU denoise, dense cull, glow groups exported plain, albedo at 6 samples), plus:
  * KS {atlas key: size factor}: e.g. 0.5 bakes that atlas at half size (far backdrops, small props).
  * PIVOTS {atlas key: Matrix}: that atlas is exported as its own node whose origin and axes are the given Blender frame, so the page can
    turn or move it (steering wheel, wipers, pedal, whole vehicles, a road tile). Blender local -Y becomes three.js local +Z and Blender
    local +Z becomes three.js local +Y (glTF y-up), Blender +X stays +X. Pivot atlases are not culled (they move, so every side may show) unless listed in CULL.
  * groups that are in no atlas and do not start with 'glow' (e.g. 'ctx') light and shadow the bake but are NOT exported: use them for
    context copies (neighbouring road tiles, a ground under a prop).
  * helpers: mark() (prints three.js coordinates), tiled boxes, sun().
"""
import bpy, bmesh, math, os, sys, time, random
import numpy as np
from mathutils import Matrix, Vector, Euler
from mathutils.bvhtree import BVHTree
import bset

MARKS = []
def marker(S):
    def mark(name, p=(0, 0, 0), n=None, note=''):
        w = S.M @ Vector(p); s = f'MARK {name:16s} ({w.x:.3f}, {w.z:.3f}, {-w.y:.3f})'
        if n: d = S.M.to_3x3() @ Vector(n); d.normalize(); s += f'  faces ({d.x:.3f}, {d.z:.3f}, {-d.y:.3f})'
        MARKS.append(s + ('  ' + note if note else ''))
    return mark

def tiled(S, tile=.7):
    _box = S.box
    def _tbox(size, loc, m, bev=.008, rot=(0, 0, 0), seg=2, taper=None, tile=tile):
        n = [max(1, math.ceil(d / tile)) if d > 1.0 else 1 for d in size]
        if taper is not None or bev > .012 or n == [1, 1, 1]: return _box(size, loc, m, bev, rot, seg, taper)
        Mr = Euler(rot).to_matrix(); ps = [size[a] / n[a] for a in range(3)]
        for i in range(n[0]):
            for j in range(n[1]):
                for k in range(n[2]):
                    off = Vector([-size[a] / 2 + (q + .5) * ps[a] for a, q in enumerate((i, j, k))]); _box(ps, tuple(Vector(loc) + Mr @ off), m, bev, rot, seg)
    S.box = _tbox; return _box

def sun(direction, strength, col='#fff2dc', angle=1.2):
    """direction: Blender vector TOWARD the sun; angle in degrees (small = hard shadows)"""
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = strength; l.angle = math.radians(angle); l.color = bset.lin(col)[:3]
    o = bpy.data.objects.new('sun', l); o.rotation_euler = Vector(direction).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)

def frame(origin, axis_three_z, axis_blender_z=None):
    """pivot frame: origin (Blender), the axis that becomes three.js local +Z (Blender -Y of the frame), optional up (Blender +Z of the frame)"""
    a = Vector(axis_three_z).normalized(); up = Vector(axis_blender_z or ((0, 0, 1) if abs(a.z) < .9 else (1, 0, 0)))
    up = (up - a * up.dot(a)).normalized(); x = (-a).cross(up)     # columns: X, Y=-a, Z=up  (right-handed: X = Y x Z)
    x = (-a).cross(up).normalized(); M = Matrix(((x.x, -a.x, up.x, origin[0]), (x.y, -a.y, up.y, origin[1]), (x.z, -a.z, up.z, origin[2]), (0, 0, 0, 1)))
    return M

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

def cull_dense(objs, eyes, bvh_objs=None):
    V, P, n = [], [], 0
    for o in (bvh_objs or objs):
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
        n0 = len(me.polygons); bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in bad], context='FACES'); bm.to_mesh(me); bm.free(); print('CULL', o.name, n0, '->', len(me.polygons), flush=True)

def glow_parts(O, atlas, sc):
    out = []
    for g in [k for k in list(O) if k.startswith('glow') and not any(k in v for v in atlas.values())]:
        me = O[g].data
        for i, m in enumerate(me.materials):
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != i], context='FACES')
            if bm.faces: m2 = bpy.data.meshes.new('g'); bm.to_mesh(m2); q = bpy.data.objects.new(f'glow_{m.name}_{g}', m2); sc.collection.objects.link(q); out.append(q)
            bm.free()
    return out

def make_bake(KS=None, PIVOTS=None, NOCULL=(), CULL=()):
    KS = KS or {}; PIVOTS = PIVOTS or {}
    def bake_fast(O, out, atlas, eyes, size, lsize, spp):
        denoise = bset.denoise
        os.makedirs(out, exist_ok=True); t0 = time.time(); T = lambda m: print('T', m, round(time.time() - t0, 1), 's', flush=True)
        skip = {n for k in PIVOTS if k not in CULL for n in atlas[k]} | set(NOCULL)
        cull_dense([o for k, o in O.items() if k not in skip], eyes, list(O.values())); T('cull'); sc = bset.cycles(16)
        vl = bpy.context.view_layer; sc.render.bake.margin = 6; sc.render.bake.margin_type = 'EXTEND'; sc.cycles.sample_clamp_indirect = 4
        for key, names in atlas.items():
            obs = [O[n] for n in names]
            with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
            o = obs[0]; me = o.data; vl.objects.active = o
            for q in vl.objects: q.select_set(q == o)
            me.uv_layers['UVMap'].active_render = True; lm = me.uv_layers.new(name='LM'); me.uv_layers.active = lm
            f = KS.get(key, 1); sz_, ls_ = max(256, int(size * f)), max(128, int(lsize * f))
            bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, area_weight=.3, scale_to_bounds=False)
            bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=1.6 / sz_, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT'); T('uv ' + key)
            for kind, sz, smp in (('albedo', sz_, 6), ('light', ls_, spp)):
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
            if key in PIVOTS:
                P = PIVOTS[key]; me.transform(P.inverted()); o.matrix_world = P
        exp += glow_parts(O, atlas, sc)
        vl.update()
        for o in exp:
            me = o.data; me.materials.clear()
            for n in [l.name for l in me.uv_layers if l.name != 'LM']: me.uv_layers.remove(me.uv_layers[n])
            for n in ('tc', 'rnd'):
                if n in me.attributes: me.attributes.remove(me.attributes[n])
        for q in vl.objects: q.select_set(q in exp)
        bpy.ops.export_scene.gltf(filepath=f'{out}/set.glb', use_selection=True, export_materials='NONE', export_animations=False, export_yup=True, export_apply=False); T('export')
        PIVOTS and pivots_json(PIVOTS, out)
        for k, P in PIVOTS.items():
            t = P.to_translation(); a = P.to_3x3() @ Vector((0, -1, 0)); u = P.to_3x3() @ Vector((0, 0, 1))
            print(f'PIVOT atlas_{k:8s} origin ({t.x:.3f}, {t.z:.3f}, {-t.y:.3f})  local +Z axis ({a.x:.3f}, {a.z:.3f}, {-a.y:.3f})  local +Y ({u.x:.3f}, {u.z:.3f}, {-u.y:.3f})')
    return bake_fast

def pivots_json(PIVOTS, path):
    """three.js pose of every pivot node (pack.py quantizes meshes and folds that into the node transforms, so the glb alone loses it)"""
    import json
    C = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0))); out = {}
    for k, P in PIVOTS.items():
        t = P.to_translation(); q = (C @ P.to_3x3() @ C.inverted()).to_quaternion(); a = C @ (P.to_3x3() @ Vector((0, -1, 0)))
        out[k] = {'origin': [round(t.x, 4), round(t.z, 4), round(-t.y, 4)], 'quat': [round(q.x, 5), round(q.y, 5), round(q.z, 5), round(q.w, 5)], 'axis': [round(v, 4) for v in a]}
    os.makedirs(path, exist_ok=True); json.dump(out, open(os.path.join(path, 'pivots.json'), 'w'), indent=1)

def install(KS=None, PIVOTS=None, NOCULL=(), CULL=()):
    """NOCULL: groups never culled; CULL: pivot atlases that are culled anyway (they only slide, e.g. along the road)"""
    if sys.platform != 'darwin': bset.denoise = denoise_cpu
    bset.cull = cull_dense; bset.bake = make_bake(KS, PIVOTS, NOCULL, CULL)
    if PIVOTS and os.environ.get('PIVOTS_OUT'): pivots_json(PIVOTS, os.environ['PIVOTS_OUT'])
