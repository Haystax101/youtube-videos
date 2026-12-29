"""bset: small kit for scripting dense, cut-open 3D sets in Blender and baking them for our three.js renderer.

  blender -b --factory-startup -P SET.py -- preview OUT.png [scale] | bake OUTDIR [size]

Units metres, z up, x right, y = depth (the camera looks along +y, the room is cut open at y = 0). A set script adds parts to
named groups with S.box / cyl / lathe / pipe / prism / text / model. Everything in a group becomes one mesh with one atlas:
albedo (procedural paint, wood grain, edge wear, grime) and light (soft shadows and bounced light), see bake().
"""
import bpy, bmesh, math, random, sys, os, time
import numpy as np
from mathutils import Matrix, Vector, Euler
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
PACK = os.path.join(HERE, '../ricks-look/models/pack')
FD = '/System/Library/Fonts/Supplemental/'
FONTS = {'din': FD + 'DIN Condensed Bold.ttf', 'chalk': FD + 'Chalkduster.ttf', 'slab': FD + 'Rockwell.ttc', 'impact': FD + 'Impact.ttf', 'brush': FD + 'Brush Script.ttf'}
def _linux_fonts():   # no macOS fonts (Linux container): nearest bold faces fc-list finds, Mac paths stay first
    import subprocess, glob
    def find(*names):
        for n in names:
            try: out = subprocess.run(['fc-match', '-f', '%{file}', n], capture_output=True, text=True).stdout.strip()
            except Exception: out = ''
            if out and os.path.exists(out): return out
        g = glob.glob('/usr/share/fonts/**/*Bold*.ttf', recursive=True); return g[0] if g else None
    sans = find('Liberation Sans Narrow:bold', 'DejaVu Sans Condensed:bold', 'Liberation Sans:bold', 'DejaVu Sans:bold')
    alt = {'din': sans, 'impact': sans, 'chalk': find('DejaVu Sans:bold') or sans, 'slab': find('DejaVu Serif:bold', 'Liberation Serif:bold') or sans, 'brush': find('DejaVu Serif:italic', 'Liberation Serif:italic') or sans}
    for k, v in alt.items():
        if not os.path.exists(FONTS[k]) and v: FONTS[k] = v
if not os.path.isdir(FD): _linux_fonts()
R = random.Random(7)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1.0,)

# ------------------------------------------------------------------ materials
MATS = {}
def mat(name, col, kind='paint', wear=None, wearamt=.6, grime=.45, var=.1, glow=0, col2=None):
    """kind: paint | wood | concrete | leather | cloth | flat. wear: colour that shows through on convex edges."""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); MATS[name] = m; m.use_nodes = True
    nt = m.node_tree; N, L = nt.nodes, nt.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    bs.inputs['Metallic'].default_value = 0; bs.inputs['Roughness'].default_value = .7; bs.inputs['Specular IOR Level'].default_value = .2
    def new(t, **k):
        n = N.new(t)
        for a, b in k.items(): setattr(n, a, b)
        return n
    def noise(scale, stretch=(1, 1, 1), detail=4, rough=.6):
        mp = new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L.new(tc.outputs['Vector'], mp.inputs['Vector'])
        n = new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
        L.new(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
    def rng(v, a, b, c, d):
        n = new('ShaderNodeMapRange'); n.inputs[1].default_value, n.inputs[2].default_value, n.inputs[3].default_value, n.inputs[4].default_value = a, b, c, d; L.new(v, n.inputs[0]); return n.outputs[0]
    def math_(op, a, b):
        n = new('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    def mix(f, a, b):
        n = new('ShaderNodeMix', data_type='RGBA'); L.new(f, n.inputs[0]) if not isinstance(f, (int, float)) else setattr(n.inputs[0], 'default_value', f)
        for i, v in ((6, a), (7, b)):
            if isinstance(v, tuple): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[2]
    def shade(c, f):   # multiply colour by a scalar socket
        n = new('ShaderNodeVectorMath', operation='SCALE'); L.new(c, n.inputs[0]) if not isinstance(c, tuple) else setattr(n.inputs[0], 'default_value', c[:3]); L.new(f, n.inputs[3]); return n.outputs[0]
    tc = new('ShaderNodeAttribute', attribute_name='tc'); rd = new('ShaderNodeAttribute', attribute_name='rnd')
    c = lin(col)
    if glow:
        bs.inputs['Emission Color'].default_value = c; bs.inputs['Emission Strength'].default_value = glow; bs.inputs['Base Color'].default_value = c; return m
    if kind == 'flat': out = shade(c, rng(rd.outputs['Fac'], 0, 1, .96, 1.04))
    elif kind == 'wood':
        g = noise(3.2, (.7, 14, 14), 5, .65); g2 = noise(9, (.5, 9, 9), 3)
        d = lin(col2) if col2 else tuple(x * .5 for x in c[:3]) + (1,)
        out = mix(rng(g, .36, .62, 0, 1), d, c); out = shade(out, rng(g2, .35, .65, .86, 1.1)); out = shade(out, rng(rd.outputs['Fac'], 0, 1, .82, 1.14))
    else:
        big = noise(2.2, detail=3); fine = noise({'concrete': 38, 'cloth': 60, 'leather': 26}.get(kind, 14), (1, 1, 1) if kind != 'paint' else (.35, 1.6, 1.6), 5, .7)
        out = shade(c, rng(big, .3, .7, 1 - var, 1 + var)); out = shade(out, rng(fine, .3, .7, 1 - var * .9, 1 + var * .7)); out = shade(out, rng(rd.outputs['Fac'], 0, 1, 1 - var * .6, 1 + var * .6))
        if kind == 'concrete':
            sp = noise(90, detail=1); out = mix(rng(sp, .66, .72, 0, .45), out, tuple(x * .45 for x in c[:3]) + (1,))
        if kind == 'leather':
            cr = noise(7, detail=6, rough=.75); out = mix(rng(cr, .485, .5, 0, .35), out, tuple(x * .55 for x in c[:3]) + (1,))
    ao = new('ShaderNodeAmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = .16
    if wear:
        bv = new('ShaderNodeBevel', samples=4); bv.inputs['Radius'].default_value = .012; ge = new('ShaderNodeNewGeometry')
        dt = new('ShaderNodeVectorMath', operation='DOT_PRODUCT'); L.new(bv.outputs[0], dt.inputs[0]); L.new(ge.outputs['True Normal'], dt.inputs[1])
        e = rng(dt.outputs['Value'], .985, .9, 0, 1); chip = rng(noise(11, detail=6, rough=.8), .46, .6, 0, 1); conv = rng(ao.outputs['AO'], .55, .8, 0, 1)
        f = math_('MULTIPLY', math_('MULTIPLY', math_('MULTIPLY', e, chip), conv), wearamt); out = mix(f, out, lin(wear))
        sc = rng(noise(5, (1, 1, 1), 8, .85), .66, .7, 0, .55 * wearamt); out = mix(sc, out, lin(wear))
    if grime:
        out = mix(math_('MULTIPLY', rng(ao.outputs['AO'], .15, .85, 1, 0), grime), out, shade(out, rng(ao.outputs['AO'], 0, 1, .25, .55)))
    L.new(out, bs.inputs['Base Color']); return m

# ------------------------------------------------------------------ geometry buffers
class Buf:
    def __init__(s): s.v, s.f, s.m, s.sm, s.tc, s.rn, s.n, s.mats = [], [], [], [], [], [], 0, []

class Set:
    def __init__(s): s.g = {}; s.cur = 'shell'; s.objs = {}; s.M = Matrix(); s.credits = []
    def group(s, name): s.cur = name; return s
    def at(s, x=0, y=0, z=0, rz=0, rx=0, ry=0, sc=1):
        """context: parts added inside use this local frame"""
        P = s
        class Ctx:
            def __enter__(c): c.old = P.M.copy(); P.M = P.M @ Matrix.Translation((x, y, z)) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ Matrix.Scale(sc, 4)
            def __exit__(c, *a): P.M = c.old
        return Ctx()
    def add(s, v, f, m, M=None, smooth=None, tc=None, mids=None):
        """v: local verts, f: faces, m: material (or list with mids per face). tc: texture coords (default local, long axis on x)"""
        b = s.g.setdefault(s.cur, Buf()); v = np.asarray(v, float); M = s.M @ (M or Matrix()); A = np.array(M)
        w = v @ A[:3, :3].T + A[:3, 3]
        if tc is None:
            o = np.argsort(-np.ptp(v, axis=0), kind='stable'); tc = v[:, o]
        off = np.array([R.uniform(-50, 50) for _ in range(3)]); ms = m if isinstance(m, list) else [m]; ix = []
        for q in ms:
            if q not in b.mats: b.mats.append(q)
            ix.append(b.mats.index(q))
        flip = np.linalg.det(A[:3, :3]) < 0
        b.v.append(w); b.tc.append(np.asarray(tc) + off); b.rn.append(np.full(len(v), R.random()))
        for i, q in enumerate(f):
            q = [j + b.n for j in q]; b.f.append(q[::-1] if flip else q); b.m.append(ix[mids[i]] if mids else ix[0]); b.sm.append(bool(smooth[i]) if isinstance(smooth, (list, tuple)) else bool(smooth))
        b.n += len(v)
    # ---- primitives. loc = centre unless said otherwise; rot = euler (radians)
    def box(s, size, loc, m, bev=.008, rot=(0, 0, 0), seg=2, taper=None):
        sx, sy, sz = size; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            k = 1 if taper is None or v.co.z < 0 else taper
            v.co = Vector((v.co.x * sx * k, v.co.y * sy * k, v.co.z * sz))
        b = min(bev, min(size) * .45)
        if b > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=.6, affect='EDGES')
        bm.verts.index_update(); V = [v.co[:] for v in bm.verts]; F = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
        s.add(V, F, m, Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4())
    def lathe(s, prof, loc, m, seg=24, rot=(0, 0, 0), a0=0, a1=math.tau, sc=(1, 1, 1)):
        """prof: [(r, z)...] bottom to top on the outside; corners over 35 degrees stay sharp"""
        P = [prof[0]]
        for i in range(1, len(prof) - 1):
            a, b, c = (Vector(prof[j]) for j in (i - 1, i, i + 1)); P.append(prof[i])
            if (b - a).length > 1e-6 and (c - b).length > 1e-6 and (b - a).angle(c - b) > .6: P.append(None); P.append(prof[i])
        P.append(prof[-1]); full = abs(a1 - a0 - math.tau) < 1e-4; n = seg if full else seg + 1; V, F, rows, prev = [], [], [], None
        for p in P:
            if p is None: prev = None; continue
            base = len(V)
            for k in range(n): a = a0 + (a1 - a0) * k / seg; V.append((p[0] * math.cos(a), p[0] * math.sin(a), p[1]))
            if prev is not None:
                for k in range(seg):
                    k2 = (k + 1) % n; q = [prev + k, prev + k2, base + k2, base + k]
                    pts = [V[i] for i in q]
                    if (Vector(pts[0]) - Vector(pts[1])).length < 1e-7: q = [q[0], q[2], q[3]]
                    elif (Vector(pts[2]) - Vector(pts[3])).length < 1e-7: q = [q[0], q[1], q[2]]
                    F.append(q)
            prev = base
        s.add(V, F, m, Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*sc, 1)), smooth=True)
    def cyl(s, r, h, loc, m, axis='z', seg=20, bev=.004, r2=None, rot=None):
        r2 = r if r2 is None else r2; b = min(bev, r * .4, r2 * .4 if r2 else 1, h * .4); q = [(0, -h / 2), (r - b, -h / 2), (r, -h / 2 + b), (r2, h / 2 - b), (max(r2 - b, 0), h / 2), (0, h / 2)]
        s.lathe(q, loc, m, seg, rot or {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[axis])
    def sph(s, r, loc, m, sc=(1, 1, 1), seg=16, half=False, rot=(0, 0, 0)):
        n = seg // 2; a0 = 0 if half else -math.pi / 2
        s.lathe([(max(r * math.cos(a), 0), r * math.sin(a)) for a in [a0 + (math.pi / 2 - a0) * i / n for i in range(n + 1)]], loc, m, seg, rot, sc=sc)
    def pipe(s, pts, r, m, fil=.08, seg=10, closed=False, arc=5):
        """tube along points, corners rounded with radius fil"""
        P = [Vector(p) for p in pts]; out = []
        n = len(P)
        for i in range(n):
            if not closed and i in (0, n - 1): out.append(P[i]); continue
            a, b, c = P[i - 1], P[i], P[(i + 1) % n]; d1, d2 = (a - b), (c - b); k = min(fil, d1.length * .48, d2.length * .48)
            if k < 1e-4 or d1.angle(d2) > 3.1: out.append(b); continue
            p, q = b + d1.normalized() * k, b + d2.normalized() * k
            for j in range(arc + 1): t = j / arc; out.append((1 - t) ** 2 * p + 2 * t * (1 - t) * b + t * t * q)
        V, F, tcs = [], [], []; m_ = len(out); T = [((out[(i + 1) % m_] if closed or i < m_ - 1 else out[i]) - (out[i - 1] if closed or i else out[i])).normalized() for i in range(m_)]
        up = Vector((0, 0, 1)) if abs(T[0].z) < .9 else Vector((1, 0, 0)); nrm = T[0].cross(up).normalized(); ln = 0
        for i in range(m_):
            nrm = (nrm - T[i] * nrm.dot(T[i])).normalized(); bi = T[i].cross(nrm); ln += (out[i] - out[i - 1]).length if i else 0
            for k in range(seg): a = math.tau * k / seg; V.append(tuple(out[i] + (nrm * math.cos(a) + bi * math.sin(a)) * r)); tcs.append((ln, r * math.cos(a), r * math.sin(a)))
        for i in range(m_ if closed else m_ - 1):
            j = (i + 1) % m_
            for k in range(seg): k2 = (k + 1) % seg; F.append([i * seg + k, i * seg + k2, j * seg + k2, j * seg + k])
        sm = [True] * len(F)
        if not closed: F += [list(range(seg))[::-1], [(m_ - 1) * seg + k for k in range(seg)]]; sm += [False, False]
        s.add(V, F, m, smooth=sm, tc=tcs)
    def prism(s, poly, y0, y1, m, front=None):
        """polygon [(x, z)...] (counter-clockwise seen from the front) extruded in depth from y0 to y1; front: material of the cut face"""
        n = len(poly); V = [(x, y0, z) for x, z in poly] + [(x, y1, z) for x, z in poly]
        F = [list(range(n)), [n + i for i in range(n)][::-1]] + [[(i + 1) % n, i, n + i, n + (i + 1) % n] for i in range(n)]
        s.add(V, F, [m, front or m], mids=[1] + [0] * (n + 1), tc=np.array(V))
    def text(s, t, size, loc, m, rot=(math.pi / 2, 0, 0), font='din', align='CENTER', ext=.0012, sp=1, line=1):
        c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = size; c.align_x = align; c.align_y = 'CENTER'; c.extrude = ext; c.resolution_u = 3; c.space_character = sp; c.space_line = line; c.font = bpy.data.fonts.load(FONTS[font], check_existing=True)
        o = bpy.data.objects.new('t', c); me = o.to_mesh(); V = [v.co[:] for v in me.vertices]; F = [list(p.vertices) for p in me.polygons]; o.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.curves.remove(c)
        if V: s.add(V, F, m, Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4())
    def dots(s, pts, r, m, axis='-y', seg=8):
        """rivet / bolt heads facing axis"""
        rot = {'-y': (math.pi / 2, 0, 0), 'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), '-x': (0, -math.pi / 2, 0)}[axis]
        for p in pts: s.lathe([(r, 0), (r * .85, r * .45), (r * .4, r * .7), (0, r * .75)], p, m, seg, rot)
    def grid(s, fn, nu, nv, m, mids=None, two=True, thick=0):
        """parametric sheet fn(u, v) -> (x, y, z); m may be a list with mids(u, v) -> index"""
        V = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; F, I = [], []
        for j in range(nv):
            for i in range(nu): a = j * (nu + 1) + i; F.append([a, a + 1, a + nu + 2, a + nu + 1]); I.append(mids((i + .5) / nu, (j + .5) / nv) if mids else 0)
        s.add(V, F, m if isinstance(m, list) else [m], smooth=True, mids=I)
    def model(s, name, loc, rz=0, sc=1, rx=0, ry=0, tint=None, tris=6000):
        """a model from the pack (front toward the camera), base on loc"""
        old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PACK}/{name}.glb'); new = [o for o in bpy.data.objects if o not in old]; bpy.context.view_layer.update()
        M = s.M @ Matrix.Translation(loc) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ Matrix.Scale(sc, 4); out = []
        for o in new:
            if o.type == 'MESH':
                me = o.data.copy(); me.transform(M @ o.matrix_world); q = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(q); out.append(q)
                for mt in me.materials:
                    b = next((n for n in mt.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None) if mt and mt.node_tree else None
                    if b:
                        for k, v in (('Metallic', 0), ('Alpha', 1), ('Transmission Weight', 0)):
                            for l in list(b.inputs[k].links): mt.node_tree.links.remove(l)
                            b.inputs[k].default_value = v
                        for l in list(b.inputs['Normal'].links): mt.node_tree.links.remove(l)
                        if tint: 
                            for l in list(b.inputs['Base Color'].links): mt.node_tree.links.remove(l)
                            b.inputs['Base Color'].default_value = lin(tint)
        for o in new: bpy.data.objects.remove(o)
        tot = sum(len(q.data.polygons) for q in out)
        if tot > tris:      # these are small in frame: thin them out
            for q in out:
                md = q.modifiers.new('d', 'DECIMATE'); md.ratio = tris / tot; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(q.evaluated_get(dg)); q.modifiers.clear(); q.data = me
        s.objs.setdefault(s.cur, []).extend(out); s.credits.append(name)
    # ---- to Blender meshes
    def build(s):
        res = {}
        for name in set(s.g) | set(s.objs):
            obs = list(s.objs.get(name, [])); b = s.g.get(name)
            if b:
                me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(b.v).tolist(), [], b.f); me.update()
                for q in b.mats: me.materials.append(q)
                me.polygons.foreach_set('material_index', b.m); me.polygons.foreach_set('use_smooth', b.sm)
                a = me.attributes.new('tc', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.concatenate(b.tc).ravel()); a = me.attributes.new('rnd', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.concatenate(b.rn))
                me.uv_layers.new(name='UVMap'); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); obs.insert(0, o)
            for o in obs:
                if o.data.uv_layers: o.data.uv_layers[0].name = 'UVMap'
            if len(obs) > 1:
                with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
            obs[0].name = name; res[name] = obs[0]
        return res

# ------------------------------------------------------------------ light, preview, bake, export
def area(loc, look, size, power, col='#ffffff', sy=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.size = size; l.color = lin(col)[:3]
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def world(col, k):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = lin(col); b.inputs[1].default_value = k
def cycles(samples):
    p = bpy.context.preferences.addons['cycles'].preferences; gpu = True
    try: p.compute_device_type = 'METAL'; p.get_devices(); gpu = any(d.type == 'METAL' for d in p.devices)
    except (TypeError, ValueError): gpu = False     # no Metal (Linux): Cycles on the CPU
    for d in p.devices: d.use = d.type == 'METAL'
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'GPU' if gpu else 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 4; return s
def camera(loc, look, width_at_look, res=(1080, 1920)):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = loc; d = Vector(look) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); c.sensor_fit = 'HORIZONTAL'; c.angle = 2 * math.atan(width_at_look / 2 / d.length); c.clip_start = .05
    s = bpy.context.scene; s.collection.objects.link(o); s.camera = o; s.render.resolution_x, s.render.resolution_y = res
def preview(path, scale=50, samples=24):
    s = cycles(samples); s.render.resolution_percentage = scale; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.render.filepath = path; t = time.time(); bpy.ops.render.render(write_still=True); print('PREVIEW', path, round(time.time() - t, 1), 's')

def cull(objs, eyes):
    """drop faces that no eye point can see (backs, insides, buried ends): smaller file, sharper atlas"""
    V, P, own, n = [], [], [], 0
    for k, o in enumerate(objs):
        me = o.data; me.calc_loop_triangles(); c = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', c); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t)
        V.append(c.reshape(-1, 3)); P.append(t.reshape(-1, 3) + n); n += len(me.vertices)
    bvh = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(P).tolist()); E = [Vector(e) for e in eyes]
    for o in objs:
        me = o.data; bad = []; co = [v.co for v in me.vertices]
        for p in me.polygons:
            c = p.center; nn = p.normal; pts = [c] if p.area < .0004 else [c] + [c.lerp(co[i], .85) for i in p.vertices[:8]]; two = me.materials[p.material_index].name.startswith(('cl', 'canv')); ok = False
            for e in E:
                for q in pts:
                    d = e - q; f = d.dot(nn)
                    if f <= 0 and not two: continue
                    st = q + nn * (.0025 if f > 0 else -.0025); d = e - st
                    if bvh.ray_cast(st, d.normalized(), d.length)[0] is None: ok = True; break
                if ok: break
            if not ok: bad.append(p.index)
        n0 = len(me.polygons); bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in bad], context='FACES'); bm.to_mesh(me); bm.free(); print('CULL', o.name, n0, '->', len(me.polygons))

def bake(O, out, atlas, eyes, size, lsize, spp):
    import json; os.makedirs(out, exist_ok=True); t0 = time.time(); T = lambda m: print('T', m, round(time.time() - t0, 1), 's', flush=True)
    cull(list(O.values()), eyes); T('cull'); sc = cycles(16); glow = {}
    vl = bpy.context.view_layer; sc.render.bake.margin = 6; sc.render.bake.margin_type = 'EXTEND'; sc.cycles.sample_clamp_indirect = 4
    for key, names in atlas.items():
        obs = [O[n] for n in names]
        with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
        o = obs[0]; me = o.data; vl.objects.active = o
        for q in vl.objects: q.select_set(q == o)
        me.uv_layers['UVMap'].active_render = True; lm = me.uv_layers.new(name='LM'); me.uv_layers.active = lm
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, area_weight=.3, scale_to_bounds=False)
        bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=1.6 / size, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT'); T('uv ' + key)
        uv = np.empty(len(me.loops) * 2); me.uv_layers['LM'].data.foreach_get('uv', uv); tri = 0
        for kind, sz, smp in (('albedo', size, 12), ('light', lsize, spp)):
            img = bpy.data.images.new(key + kind, sz, sz, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
            for m in {m for m in me.materials if m}:
                nd = m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage'); nd.name = 'BAKE'; nd.image = img; nd.select = True; m.node_tree.nodes.active = nd
            sc.cycles.samples = smp; b = sc.render.bake; b.use_pass_color = kind == 'albedo'; b.use_pass_direct = b.use_pass_indirect = kind == 'light'
            bpy.ops.object.bake(type='DIFFUSE', uv_layer='LM', use_clear=True); px = np.empty(sz * sz * 4, np.float32); img.pixels.foreach_get(px); bpy.data.images.remove(img); px = px.reshape(sz, sz, 4)[..., :3]
            if kind == 'light': px = denoise(px)
            np.save(f'{out}/{key}_{kind}.npy', px[::-1].astype(np.float16)); T(kind + ' ' + key)
        o.name = 'atlas_' + key; O[key] = o; o['glowpending'] = 1
        # glowing parts leave the atlas mesh and keep a plain colour
    exp = []
    for key in atlas:
        o = O[key]; me = o.data; idx = [i for i, m in enumerate(me.materials) if m and m.name.startswith(('bulb', 'redl'))]; del o['glowpending']
        for i in idx:
            nm = me.materials[i].name; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != i], context='FACES')
            if bm.faces: m2 = bpy.data.meshes.new('glow_' + nm); bm.to_mesh(m2); q = bpy.data.objects.new(f'glow_{nm}_{key}', m2); sc.collection.objects.link(q); exp.append(q)
            bm.free()
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in idx], context='FACES'); bm.to_mesh(me); bm.free(); exp.append(o)
    for o in exp:
        me = o.data; me.materials.clear()
        for n in [l.name for l in me.uv_layers if l.name != 'LM']: me.uv_layers.remove(me.uv_layers[n])
        for n in ('tc', 'rnd'):
            if n in me.attributes: me.attributes.remove(me.attributes[n])
    for q in vl.objects: q.select_set(q in exp)
    bpy.ops.export_scene.gltf(filepath=f'{out}/set.glb', use_selection=True, export_materials='NONE', export_animations=False, export_yup=True, export_apply=False); T('export')

def main(S, views, name, atlas, eyes):
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['preview', '/tmp/p.png']
    t = time.time(); O = S.build(); print('BUILD', round(time.time() - t, 1), 's', {k: len(o.data.polygons) for k, o in O.items()})
    if a[0] == 'preview':      # preview OUT.png view[,view] scale samples
        for v in (a[2] if len(a) > 2 else 'wide').split(','): camera(*views[v]); preview(a[1].replace('.png', f'_{v}.png'), int(a[3]) if len(a) > 3 else 50, int(a[4]) if len(a) > 4 else 24)
    if a[0] == 'bake':         # bake OUTDIR albedo_px light_px light_samples   then: python3 pack.py OUTDIR DEST
        bake(O, a[1], atlas, eyes, *(int(v) for v in (a[2:5] + ['4096', '2048', '256'][len(a) - 2:])))
        print('MODELS', sorted(set(S.credits)))

def denoise(px):
    """Open Image Denoise on a light atlas (HxWx3 float), through the compositor"""
    h, w = px.shape[:2]; img = bpy.data.images.new('dn', w, h, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
    a = np.ones((h, w, 4), np.float32); a[..., :3] = px; img.pixels.foreach_set(a.ravel()); img.update(); tmp = os.path.join(bpy.app.tempdir, 'dn_in.exr'); img.filepath_raw = tmp; img.file_format = 'OPEN_EXR'; img.save(); bpy.data.images.remove(img)
    sc = bpy.data.scenes.new('dn'); g = bpy.data.node_groups.new('dn', 'CompositorNodeTree'); g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); sc.compositing_node_group = g; sc.render.use_compositing = True
    im = g.nodes.new('CompositorNodeImage'); im.image = bpy.data.images.load(tmp); im.image.colorspace_settings.name = 'Non-Color'; dn = g.nodes.new('CompositorNodeDenoise'); out = g.nodes.new('NodeGroupOutput'); g.links.new(im.outputs[0], dn.inputs[0]); g.links.new(dn.outputs[0], out.inputs[0])
    c = bpy.data.objects.new('dnc', bpy.data.cameras.new('dnc')); sc.collection.objects.link(c); sc.camera = c; sc.render.engine = 'BLENDER_EEVEE' if sys.platform == 'darwin' else 'CYCLES'; sc.cycles.samples = 1; sc.cycles.device = 'CPU'; sc.render.compositor_device = 'GPU' if sys.platform == 'darwin' else 'CPU'; sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.view_settings.view_transform = 'Standard'; p = os.path.join(bpy.app.tempdir, 'dn_out.exr'); sc.render.filepath = p; bpy.ops.render.render(write_still=True, scene='dn')
    r = bpy.data.images.load(p, check_existing=False); r.colorspace_settings.name = 'Non-Color'; q = np.empty(w * h * r.channels, np.float32); r.pixels.foreach_get(q); q = q.reshape(h, w, -1)[..., :3]
    for i in (r, im.image): bpy.data.images.remove(i)
    bpy.data.scenes.remove(sc); return q
