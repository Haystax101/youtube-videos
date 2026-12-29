"""cpubake: bset.py on a CPU-only Linux box (bpy module, no Metal, no EEVEE), plus shared-texture people.

  python3 -m venv BL && BL/bin/pip install bpy pillow numpy      then     BL/bin/python SET.py -- preview OUT.png view 45 12   |   -- bake OUTDIR 4096 2048 40
Fonts: the repo's own @fontsource files (anton, poppins, fredoka) are unpacked to ttf in $RS_FONTS (default /tmp/rs_fonts; needs fonttools once).

What it adds to bset:
  * cycles() on the CPU, denoise() through Cycles' compositor, a vectorised cull().
  * near-weighted texels: weight(center xyz array) -> scale per UV island.
  * VARIANTS: groups called 'v_<atlas>_<nnn>' are modelled once in their own space, baked once on a real seat among their neighbours, and
    repeated by bakedset.js from crowd.json (atlas, variant, position, turn, mirror, tint). 4,000 people then cost the texture of 140."""
import bpy, bmesh, math, os, sys, json, time, subprocess
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import bset

HERE = os.path.dirname(os.path.abspath(__file__))
def fonts():
    d = os.environ.get('RS_FONTS', '/tmp/rs_fonts'); os.makedirs(d, exist_ok=True); fs = os.path.join(HERE, '../../node_modules/@fontsource')
    for n, f in (('anton', 'anton/files/anton-latin-400-normal.woff'), ('poppins', 'poppins/files/poppins-latin-800-normal.woff'), ('fredoka', 'fredoka/files/fredoka-latin-600-normal.woff')):
        p = f'{d}/{n}.ttf'
        if not os.path.exists(p):
            from fontTools.ttLib import TTFont
            t = TTFont(f'{fs}/{f}'); t.flavor = None; t.save(p)
        bset.FONTS[n] = p
    bset.FONTS.update(din=bset.FONTS['anton'], impact=bset.FONTS['anton'], slab=bset.FONTS['poppins'], chalk=bset.FONTS['fredoka'], brush=bset.FONTS['fredoka'])

def cycles(samples):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 4; s.cycles.diffuse_bounces = 3; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('RS_THREADS', 4)); return s

def denoise(px):
    h, w = px.shape[:2]; tmp = bpy.app.tempdir or '/tmp/'; a = np.ones((h, w, 4), np.float32); a[..., :3] = px
    img = bpy.data.images.new('dn', w, h, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'; img.pixels.foreach_set(a.ravel()); img.update(); p0 = os.path.join(tmp, 'dn_in.exr'); img.filepath_raw = p0; img.file_format = 'OPEN_EXR'; img.save(); bpy.data.images.remove(img)
    sc = bpy.data.scenes.new('dn'); g = bpy.data.node_groups.new('dn', 'CompositorNodeTree'); g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); sc.compositing_node_group = g; sc.render.use_compositing = True; sc.render.compositor_device = 'CPU'
    im = g.nodes.new('CompositorNodeImage'); im.image = bpy.data.images.load(p0); im.image.colorspace_settings.name = 'Non-Color'; dn = g.nodes.new('CompositorNodeDenoise'); out = g.nodes.new('NodeGroupOutput'); g.links.new(im.outputs[0], dn.inputs[0]); g.links.new(dn.outputs[0], out.inputs[0])
    c = bpy.data.objects.new('dnc', bpy.data.cameras.new('dnc')); sc.collection.objects.link(c); sc.camera = c; sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.view_settings.view_transform = 'Standard'; p = os.path.join(tmp, 'dn_out.exr'); sc.render.filepath = p; bpy.ops.render.render(write_still=True, scene='dn')
    r = bpy.data.images.load(p, check_existing=False); r.colorspace_settings.name = 'Non-Color'; q = np.empty(w * h * r.channels, np.float32); r.pixels.foreach_get(q); q = q.reshape(h, w, -1)[..., :3].copy()
    for i in (r, im.image): bpy.data.images.remove(i)
    bpy.data.scenes.remove(sc); return q

def geo(o, M=None):
    me = o.data; me.calc_loop_triangles(); c = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', c); c = c.reshape(-1, 3); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t)
    if M is not None: A = np.array(M); c = c @ A[:3, :3].T + A[:3, 3]
    return c, t.reshape(-1, 3)
def bvh_of(objs):
    V, P, n = [], [], 0
    for o in objs: c, t = geo(o); V.append(c); P.append(t + n); n += len(c)
    return BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(P).tolist())
def drop(me, bad):
    if not len(bad): return
    bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[int(i)] for i in bad], context='FACES'); bm.to_mesh(me); bm.free()
def cull(objs, eyes, bvh=None, quiet=False, big=.5):
    """drop faces no eye can see. Faces larger than `big` m2 stay whenever they face any eye."""
    bvh = bvh or bvh_of(objs); E = np.array(eyes, float)
    for o in objs:
        me = o.data; n = len(me.polygons)
        if not n: continue
        C = np.empty(n * 3); me.polygons.foreach_get('center', C); C = C.reshape(-1, 3); N = np.empty(n * 3); me.polygons.foreach_get('normal', N); N = N.reshape(-1, 3); A = np.empty(n); me.polygons.foreach_get('area', A); mi = np.empty(n, int); me.polygons.foreach_get('material_index', mi)
        two = np.array([m.name.startswith(('cl', 'canv')) for m in me.materials] or [False])[mi]; F = np.einsum('ij,kj->ik', N, E) - np.sum(N * C, 1)[:, None]; bad = []; co = me.vertices
        for i in range(n):
            f = F[i]; ks = np.nonzero(np.abs(f) > 1e-5 if two[i] else f > 1e-5)[0]
            if not len(ks): bad.append(i); continue
            if A[i] > big: continue
            c = Vector(C[i]); nn = Vector(N[i]); pts = [c] if A[i] < .0008 else [c] + [c.lerp(co[v].co, .9) for v in me.polygons[i].vertices[:6]]; ok = False
            for k in ks:
                e = Vector(E[k]); s = .003 if f[k] > 0 else -.003
                for q in pts:
                    st = q + nn * s; d = e - st
                    if bvh.ray_cast(st, d.normalized(), d.length)[0] is None: ok = True; break
                if ok: break
            if not ok: bad.append(i)
        drop(me, bad); quiet or print('CULL', o.name, n, '->', len(me.polygons), flush=True)

def weigh(o, fn):
    """scale every UV island by fn(centres Nx3) -> N"""
    bpy.ops.object.mode_set(mode='OBJECT'); me = o.data; nl = len(me.loops); uv = np.empty(nl * 2, np.float32); lay = me.uv_layers['LM']; lay.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    vi = np.empty(nl, int); me.loops.foreach_get('vertex_index', vi); P = len(me.polygons); lt = np.empty(P, int); me.polygons.foreach_get('loop_total', lt); c = np.empty(P * 3); me.polygons.foreach_get('center', c); c = c.reshape(-1, 3); ar = np.empty(P); me.polygons.foreach_get('area', ar); par = list(range(P)); seen = {}
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    key = np.round(uv * 2 ** 20).astype(np.int64); fl = np.repeat(np.arange(P), lt)
    for f, v, a, b in zip(fl.tolist(), vi.tolist(), key[:, 0].tolist(), key[:, 1].tolist()):
        g = seen.setdefault((v, a, b), f)
        if g != f: x, y = find(g), find(f); par[y] = x
    _, isl = np.unique(np.array([find(i) for i in range(P)]), return_inverse=True); n = isl.max() + 1; wa = np.bincount(isl, ar + 1e-9, n); C = np.stack([np.bincount(isl, (ar + 1e-9) * c[:, k], n) / wa for k in range(3)], 1); w = fn(C)
    li = isl[fl]; cu = np.stack([np.bincount(li, uv[:, k], n) / np.bincount(li, minlength=n) for k in (0, 1)], 1); uv = cu[li] + (uv - cu[li]) * w[li][:, None]; lay.data.foreach_set('uv', uv.astype(np.float32).ravel()); print('ISLANDS', o.name, n)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')

def join(obs):
    if len(obs) > 1:
        with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
    return obs[0]
def link(me, M, name='i'):
    o = bpy.data.objects.new(name, me); o.matrix_world = M; bpy.context.scene.collection.objects.link(o); return o
def tag(me, i):
    a = me.attributes.get('vid') or me.attributes.new('vid', 'INT', 'FACE'); a.data.foreach_set('value', np.full(len(me.polygons), i, np.int32))

def stage(O, places, reps):
    """put the crowd in the scene: every place is a linked copy; the representative seats get their own mesh (these are baked).
    places: [dict(a atlas, v variant, M Matrix, tint)], reps: {(a, v): index into places}. Returns {(a, v): (object, matrix)}"""
    out = {}; ri = {j: k for k, j in reps.items()}
    for j, p in enumerate(places):
        src = O[f"v_{p['a']}_{p['v']:03d}"]
        if j in ri: o = link(src.data.copy(), p['M'], 'rep'); out[ri[j]] = (o, p['M'].copy())
        else: link(src.data, p['M'])
    for k in [k for k in O if k.startswith('v_')]: bpy.data.objects.remove(O.pop(k))
    bpy.context.view_layer.update(); return out

def bake(O, out, atlas, eyes, size, lsize, spp, weight=None, ks={}, reps={}, places=[], before=None):
    """before(key) runs ahead of each atlas (e.g. a softer sun on the crowd). atlas {key: [group names]}; ks {key: size factor}; atlases of variants are taken from reps"""
    os.makedirs(out, exist_ok=True); t0 = time.time(); T = lambda m: print('T', m, round(time.time() - t0, 1), 's', flush=True)
    cull([O[n] for k in atlas for n in atlas[k]], eyes); T('cull'); sc = cycles(8); vl = bpy.context.view_layer; sc.render.bake.margin = 5; sc.render.bake.margin_type = 'EXTEND'; sc.cycles.sample_clamp_indirect = 4
    va = sorted({a for a, _ in reps}); inv = {}
    for a in va:
        obs = []
        for (b, v), (o, M) in sorted(reps.items(), key=lambda q: q[0]):
            if b == a: o.data.transform(M); o.matrix_world = Matrix(); tag(o.data, v); inv[(a, v)] = M.inverted(); obs.append(o)
        O['V' + a] = join(obs)
    todo = {**atlas, **{a: ['V' + a] for a in va}}
    for key, names in todo.items():
        before and before(key); obs = [O[n] for n in names if len(O[n].data.polygons)]; o = join(obs); me = o.data; f = ks.get(key, 1); sz_, ls_ = int(size * f), int(lsize * f)
        for q in vl.objects: q.select_set(False)
        o.select_set(True); vl.objects.active = o; lm = me.uv_layers.get('LM') or me.uv_layers.new(name='LM'); me.uv_layers['UVMap'].active_render = True; me.uv_layers.active = me.uv_layers['LM']
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, area_weight=.3, scale_to_bounds=False)
        bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); weight and key not in va and weigh(o, weight)
        bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=1.6 / sz_, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT'); T('uv ' + key)
        for kind, sz, smp in (('albedo', sz_, 6), ('light', ls_, spp)):
            img = bpy.data.images.new(key + kind, sz, sz, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
            for m in {m for m in me.materials if m}:
                nd = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); nd.name = 'BAKE'; nd.image = img; nd.select = True; m.node_tree.nodes.active = nd
            sc.cycles.samples = smp; b = sc.render.bake; b.use_pass_color = kind == 'albedo'; b.use_pass_direct = b.use_pass_indirect = kind == 'light'
            bpy.ops.object.bake(type='DIFFUSE', uv_layer='LM', use_clear=True); px = np.empty(sz * sz * 4, np.float32); img.pixels.foreach_get(px); bpy.data.images.remove(img); px = px.reshape(sz, sz, 4)[..., :3]
            if kind == 'light': px = denoise(px)
            np.save(f'{out}/{key}_{kind}.npy', px[::-1].astype(np.float16)); T(kind + ' ' + key)
        o.name = 'atlas_' + key; O['@' + key] = o
    exp = []
    for key in atlas:
        o = O['@' + key]; me = o.data; idx = [i for i, m in enumerate(me.materials) if m and m.name.startswith(('bulb', 'redl'))]
        for i in idx:
            nm = me.materials[i].name; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != i], context='FACES')
            if bm.faces: m2 = bpy.data.meshes.new('glow_' + nm); bm.to_mesh(m2); q = bpy.data.objects.new(f'glow_{nm}_{key}', m2); sc.collection.objects.link(q); exp.append(q)
            bm.free()
        mi = np.empty(len(me.polygons), int); me.polygons.foreach_get('material_index', mi); drop(me, np.nonzero(np.isin(mi, idx))[0]); exp.append(o)
    for a in va:                      # back to one mesh per variant, in its own space, sharing the atlas
        src = O['@' + a].data
        for v in sorted(v for b, v in inv if b == a):
            me = src.copy(); vid = np.empty(len(me.polygons), np.int32); me.attributes['vid'].data.foreach_get('value', vid); drop(me, np.nonzero(vid != v)[0]); me.transform(inv[(a, v)]); me.name = f'var_{a}_{v:03d}'; exp.append(link(me, Matrix(), me.name))
    for o in exp:
        me = o.data; me.materials.clear()
        for n in [l.name for l in me.uv_layers if l.name != 'LM']: me.uv_layers.remove(me.uv_layers[n])
        for n in ('tc', 'rnd', 'vid'):
            if n in me.attributes: me.attributes.remove(me.attributes[n])
    for q in vl.objects: q.select_set(q in exp)
    bpy.ops.export_scene.gltf(filepath=f'{out}/set.glb', use_selection=True, export_materials='NONE', export_animations=False, export_yup=True, export_apply=False)
    if places:
        R = lambda x: round(float(x), 3); L = []
        for p in places:   # three axes: (x, z, -y), turn about y
            M = p['M']; l = M.to_translation(); m3 = M.to_3x3(); sc_ = m3.col[1].length; fl = m3.determinant() < 0; x = m3.col[0] * (-1 if fl else 1); L.append([va.index(p['a']), p['v'], R(l.x), R(l.z), R(-l.y), R(math.atan2(x.y, x.x)), R(-sc_ if fl else sc_)] + [round(float(c), 2) for c in p['tint']])
        json.dump({'atlases': va, 'at': L}, open(f'{out}/crowd.json', 'w'), separators=(',', ':'))
    T('export')

def main(S, views, atlas, eyes, weight=None, ks={}, crowd=None, before=None):
    """crowd(O) -> (places, reps index map); called after build"""
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['preview', '/tmp/p.png']; t = time.time(); O = S.build(); print('BUILD', round(time.time() - t, 1), 's', sum(len(o.data.polygons) for o in O.values()), {k: len(o.data.polygons) for k, o in O.items() if not k.startswith('v_')}, flush=True)
    places, reps = crowd(O) if crowd else ([], {}); rp = stage(O, places, reps) if places else {}; print('CROWD', len(places), 'variants', len(rp), flush=True)
    if a[0] == 'preview':
        for v in (a[2] if len(a) > 2 else 'wide').split(','): bset.camera(*views[v]); bset.preview(a[1].replace('.png', f'_{v}.png'), int(a[3]) if len(a) > 3 else 50, int(a[4]) if len(a) > 4 else 24)
    else:
        z = [int(q) for q in (a[2:5] + ['4096', '2048', '40'][len(a) - 2:])]; bake(O, a[1], atlas, eyes, *z, weight=weight, ks=ks, reps=rp, places=places, before=before); print('MODELS', sorted(set(S.credits)))

bset.cycles, bset.denoise = cycles, denoise
