"""Realistic people in Blender Cycles: Microsoft Rocketbox (MIT) bodies, motion capture, FACS faces and real lip shapes (visemes).
Everything is a function of time, so any frame can be rendered on any machine. Needs `pip install bpy` (Python 3.13) and a checkout of
github.com/microsoft/microsoft-rocketbox in $ROCKETBOX. See README.md."""
import bpy, glob, io, contextlib, math, os
from mathutils import Vector, Matrix, Quaternion, Euler
RB = os.environ.get('ROCKETBOX', '/tmp/rb/RB'); ANIM = RB + '/Assets/Animations/all_animations_max_motextr_static/'
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
def ease(a, b, t): x = clamp((t - a) / max(b - a, 1e-6)); return x * x * (3 - 2 * x)
def quiet(f, *a, **k):
    with contextlib.redirect_stdout(io.StringIO()): return f(*a, **k)

# ---------------------------------------------------------------- materials
def image(p, cs): i = bpy.data.images.load(p, check_existing=True); i.colorspace_settings.name = cs; return i
def mat_person(m, D, part):
    tex = lambda k: (glob.glob(f'{D}/Textures/*{part}_{k}.tga') or [None])[0]
    m.use_nodes = True; n = m.node_tree; n.nodes.clear(); L = n.links.new; N = n.nodes.new
    o = N('ShaderNodeOutputMaterial'); b = N('ShaderNodeBsdfPrincipled'); L(b.outputs[0], o.inputs[0])
    c = N('ShaderNodeTexImage'); c.image = image(tex('color'), 'sRGB'); L(c.outputs[0], b.inputs['Base Color'])
    if tex('normal'):
        t = N('ShaderNodeTexImage'); t.image = image(tex('normal'), 'Non-Color'); q = N('ShaderNodeNormalMap'); L(t.outputs[0], q.inputs['Color']); L(q.outputs[0], b.inputs['Normal'])
    if part == 'opacity': L(c.outputs['Alpha'], b.inputs['Alpha']); b.inputs['Roughness'].default_value = 0.55; b.inputs['Specular IOR Level'].default_value = 0.25
    elif part == 'body': b.inputs['Roughness'].default_value = 0.82; b.inputs['Sheen Weight'].default_value = 0.15
    else:   # skin: light goes a few millimetres in and comes out red; fine pores break up the shine
        b.inputs['Subsurface Weight'].default_value = 0.35; b.inputs['Subsurface Radius'].default_value = (1, .35, .2); b.inputs['Subsurface Scale'].default_value = 0.008
        b.inputs['Specular IOR Level'].default_value = 0.42; z = N('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 420; r = N('ShaderNodeMapRange'); r.inputs['To Min'].default_value = 0.42; r.inputs['To Max'].default_value = 0.62
        g = N('ShaderNodeTexCoord'); L(g.outputs['UV'], z.inputs['Vector']); L(z.outputs[0], r.inputs['Value']); h = N('ShaderNodeMapRange'); h.inputs['From Min'].default_value = 0.035; h.inputs['From Max'].default_value = 0.11; h.inputs['To Min'].default_value = 1.0; h.inputs['To Max'].default_value = 0.0; bw = N('ShaderNodeRGBToBW')   # cropped hair is dark in the picture: keep it matt
        mx = N('ShaderNodeMix'); L(c.outputs[0], bw.inputs[0]); L(bw.outputs[0], h.inputs['Value']); L(h.outputs[0], mx.inputs[0]); L(r.outputs[0], mx.inputs[2]); mx.inputs[3].default_value = 0.8 if '_Male_' in D else 0.5; L(mx.outputs[0], b.inputs['Roughness'])
def mat_eye(D):
    m = bpy.data.materials.new('eye'); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; c = n.nodes.new('ShaderNodeTexImage'); c.image = image(glob.glob(f'{D}/Textures/*head_color.tga')[0], 'sRGB')
    n.links.new(c.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.35; b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = 0.03; b.inputs['Coat IOR'].default_value = 1.4
    b.inputs['Subsurface Weight'].default_value = 0.1; b.inputs['Subsurface Scale'].default_value = 0.004; return m

# ---------------------------------------------------------------- motion capture
CLIPS = {}
def clip(name):
    """bone -> list of rotations relative to its parent, one per 30 fps frame, plus the hip position. "xy:name": the version that travels (walks, runs)"""
    if name in CLIPS: return CLIPS[name]
    before = set(bpy.data.objects); quiet(bpy.ops.import_scene.fbx, filepath=(ANIM.replace('_static/', '_xy/') + name[3:] if name.startswith('xy:') else ANIM + name) + '.max.fbx'); new = set(bpy.data.objects) - before
    a = next(o for o in new if o.type == 'ARMATURE'); f0, f1 = (int(x) for x in a.animation_data.action.frame_range); sc = bpy.context.scene; out = {'n': f1 - f0 + 1, 'rot': {}, 'hip': []}
    names = [b.name for b in a.pose.bones if not any(k in b.name for k in ('Nub', 'Footsteps', 'Eye', 'Jaw', 'Lip', 'Tongue', 'Mouth', 'Masseter', 'Caninus', 'Cheek', 'brow', 'Nose', 'Ponytail', 'Prop'))]
    for f in range(f0, f1 + 1):
        sc.frame_set(f)
        for b in names:
            p = a.pose.bones[b]; m = (p.parent.matrix.inverted() @ p.matrix) if p.parent else p.matrix; out['rot'].setdefault(b, []).append(m.to_quaternion())
        out['hip'].append((a.matrix_world @ a.pose.bones['Bip01 Pelvis'].matrix).translation.copy())
    for o in new: bpy.data.objects.remove(o, do_unlink=True)
    CLIPS[name] = out; return out

# ---------------------------------------------------------------- a person
class Person:
    def __init__(s, name, pos=(0, 0), yaw=0.0, seed=1):
        s.D = glob.glob(f'{RB}/Assets/Avatars/*/{name}')[0]; before = set(bpy.data.objects); quiet(bpy.ops.import_scene.fbx, filepath=f'{s.D}/Export/{name}_facial.fbx', use_anim=False)
        new = set(bpy.data.objects) - before; s.me = next(o for o in new if o.type == 'MESH'); s.arm = s.me.parent; s.name = name; s.seed = seed
        parts = [m.name.split('_', 1)[1].split('.')[0] for m in s.me.data.materials]
        for m, p in zip(list(s.me.data.materials), parts): mat_person(m, s.D, p)
        s.me.data.materials.append(mat_eye(s.D)); ei = len(s.me.data.materials) - 1; vg = {s.me.vertex_groups[g].index for g in ('Bip01 REye', 'Bip01 LEye')}
        eye = {v.index for v in s.me.data.vertices if any(g.group in vg and g.weight > 0.9 for g in v.groups)}
        for p in s.me.data.polygons:
            if all(i in eye for i in p.vertices) and parts[p.material_index] == 'head': p.material_index = ei
            p.use_smooth = True
        u = s.me.modifiers.new('sub', 'SUBSURF'); u.levels = u.render_levels = 2
        s.K = {}
        for k in s.me.data.shape_keys.key_blocks: s.K[k.name] = k; s.K.setdefault(k.name.split('_', 2)[-1] if k.name.startswith('AK') else k.name, k)
        s.base = s.arm.matrix_world.copy(); s.stand(*pos, yaw)
        s.restL = {}; s.order = []
        def walk(b): s.order.append(b.name); s.restL[b.name] = (b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local.copy(); [walk(c) for c in b.children]
        for b in s.arm.data.bones:
            if not b.parent: walk(b)
        bpy.context.view_layer.update(); hb = s.arm.data.bones['Bip01 Head']; s.fwd = (s.arm.matrix_world.to_3x3() @ hb.matrix_local.to_3x3()).normalized().inverted() @ (Matrix.Rotation(yaw, 3, 'Z') @ Vector((0, -1, 0)))
    def stand(s, x, y, yaw):
        s.pos, s.yaw = Vector((x, y, 0)), yaw; s.arm.matrix_world = Matrix.Translation(s.pos) @ Matrix.Rotation(yaw, 4, 'Z') @ s.base
    held = ()
    def attach(s, o, side, at=(0, 0, 0), rot=(0, 0, 0)):
        """put an object in a hand: `at` and `rot` are in the hand's own axes (x along the fingers), metres and radians"""
        s.held = (*s.held, (o, f'Bip01 {side} Hand', Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4()))
    def mouth_bag(s, col=(.10, .018, .016)):
        """some heads are hollow behind the teeth and an open mouth is a black hole: put dark red flesh there"""
        k, b0 = s.K['AU_25_LipsPart'], s.me.data.shape_keys.key_blocks[0]; d = [((k.data[v].co - b0.data[v].co).length, v) for v in range(len(b0.data))]; m = max(d)[0]; P = [s.me.matrix_world @ b0.data[v].co for q, v in d if q > .5 * m]; c = sum(P, Vector()) / len(P)
        fw = Matrix.Rotation(s.yaw, 3, 'Z') @ Vector((0, -1, 0)); bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=24, ring_count=12, location=(0, 0, 0)); o = bpy.context.object; o.scale = (.026, .022, .024); bpy.ops.object.transform_apply(); [setattr(f, 'use_smooth', True) for f in o.data.polygons]
        t = bpy.data.materials.new('flesh'); t.use_nodes = True; q = t.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value = (*col, 1); q.inputs['Roughness'].default_value = .5; q.inputs['Emission Color'].default_value = (*col, 1); q.inputs['Emission Strength'].default_value = .55; o.data.materials.append(t)
        head = s.arm.matrix_world @ s.arm.data.bones['Bip01 Head'].matrix_local; hn = head.to_3x3().normalized().to_4x4(); hn.translation = head.translation; w = Matrix.Rotation(s.yaw, 4, 'Z'); w.translation = c - fw * .040; s.held = (*s.held, (o, 'Bip01 Head', hn.inverted() @ w)); return o
    hipk = 1.0   # children on adult chairs: scale the hip height
    up = 0.0     # metres to raise the hips, so that someone sitting is on the seat and not in it
    ground = 0.0   # without feet=, no shoe may go under this height (None: no limit)
    def pose(s, layers, look=None, lookw=1.0, nod=(0, 0, 0), lean=(0, 0), desk=None, reach=None, feet=None):
        """layers: [(clip, frame, weight)], look: a world point the head turns to, nod: extra (pitch down, yaw, roll), lean: spine (forward, side), reach: {'L' or 'R': (world point for the wrist, weight[, how straight the wrist is held 0..1])},
        feet: the floor's height for someone sitting: both soles go flat on it and the knees come up to suit (the clips were filmed on another chair, and sank 15 cm into ours)"""
        R, hip, W = {}, Vector(), 0.0
        for name, f, w in layers:
            if w <= 0: continue
            c = clip(name); f = f % (2 * (c['n'] - 1)); f = f if f <= c['n'] - 1 else 2 * (c['n'] - 1) - f; i = min(int(f), c['n'] - 2); k = f - i; W += w; q = w / W
            for b, L in c['rot'].items(): r = L[i].slerp(L[i + 1], k); R[b] = R[b].slerp(r, q) if b in R else r
            h = c['hip'][i].lerp(c['hip'][i + 1], k); hip = hip.lerp(h, q) if W > w else h
        rz = Matrix.Rotation(s.yaw, 3, 'Z'); Awi = s.arm.matrix_world.inverted(); A3 = s.arm.matrix_world.to_3x3().normalized()
        def world_turn(m, q):   # turn a bone's matrix by a world rotation about its own head
            t = m.to_translation(); r = A3.inverted() @ q.to_matrix() @ A3 @ m.to_3x3(); r = r.to_4x4(); r.translation = t; return r
        def rot(ax, a): return Quaternion(rz @ Vector(ax), a)
        def compute(lean):
            M = {}
            for b in s.order:
                bo = s.arm.data.bones[b]; L = s.restL[b]
                loc = L.to_translation(); q = R.get(b, L.to_quaternion())
                m = (M[bo.parent.name] if bo.parent else Matrix.Identity(4)) @ (Matrix.Translation(loc) @ q.to_matrix().to_4x4())
                if b == 'Bip01 Pelvis': m.translation = Awi @ (s.pos + rz @ Vector((hip.x, hip.y, hip.z * s.hipk + s.up)))
                if b in ('Bip01 Spine', 'Bip01 Spine1', 'Bip01 Spine2'): m = world_turn(m, rot((1, 0, 0), lean[0] / 3) @ rot((0, 1, 0), lean[1] / 3))
                if b in ('Bip01 Neck', 'Bip01 Head'):
                    w = 0.4 if b.endswith('Neck') else 1.0
                    if look is not None:
                        if b.endswith('Neck'): hm = m @ s.restL['Bip01 Head'].to_quaternion().to_matrix().to_4x4() if 'Bip01 Head' not in R else m @ (Matrix.Translation(s.restL['Bip01 Head'].to_translation()) @ R['Bip01 Head'].to_matrix().to_4x4())
                        else: hm = m
                        cur = (A3 @ hm.to_3x3().normalized() @ s.fwd).normalized(); hp = s.arm.matrix_world @ hm.to_translation() + Vector((0, 0, 0.09)); d = (Vector(look) - hp).normalized()
                        q2 = cur.rotation_difference(d); m = world_turn(m, Quaternion().slerp(q2, w * lookw))
                    if any(nod): m = world_turn(m, Quaternion().slerp(rot((1, 0, 0), nod[0]) @ rot((0, 0, 1), nod[1]) @ rot((0, 1, 0), nod[2]), 0.4 if w < 1 else 0.6))
                M[b] = m
            return M
        M = compute(lean)
        if any(lean) or desk or reach:   # leaning must not drag the hands off (or through) the desk: put them back where they were and bend the arms to suit
            M0 = compute((0, 0)) if any(lean) else dict(M); loc = lambda b: s.restL[b].to_translation()
            if desk:   # the lowest finger rests on the top; both hands move together, so clasped hands stay clasped
                z = lambda b: (s.arm.matrix_world @ M0[b].to_translation()).z
                up = max(max(desk + .009 - z(b) for b in M0 if ' Finger' in b), max(desk + .030 - z(f'Bip01 {S} Hand') for S in 'LR')); lift = A3.inverted() @ Vector((0, 0, up / s.arm.matrix_world.to_scale().x))
                for b in M0:
                    if ' Finger' in b or b.endswith(' Hand'): M0[b] = M0[b].copy(); M0[b].translation += lift
            for S, (wp, k, *_) in (reach or {}).items():
                go = (Awi @ Vector(wp) - M0[f'Bip01 {S} Hand'].to_translation()) * k
                for b in M0:
                    if b.startswith(f'Bip01 {S} Finger') or b == f'Bip01 {S} Hand': M0[b] = M0[b].copy(); M0[b].translation += go
            for S in ('L', 'R'):
                U, F, H = (f'Bip01 {S} {n}' for n in ('UpperArm', 'Forearm', 'Hand')); tgt = M0[H].to_translation(); p = M[U].to_translation(); la, lb = loc(F).length, loc(H).length
                d = tgt - p; D = min(d.length, (la + lb) * .998); d.normalize(); x = (la * la - lb * lb + D * D) / (2 * D); h = math.sqrt(max(0, la * la - x * x)); el = M[F].to_translation() - p; pole = (el - d * el.dot(d)).normalized(); E = p + d * x + pole * h
                q = (M[F].to_translation() - p).normalized().rotation_difference((E - p).normalized()); mu = (q.to_matrix() @ M[U].to_3x3()).to_4x4(); mu.translation = p
                mf = (mu @ (M[U].inverted() @ M[F])); q = ((mf @ (M[F].inverted() @ M[H])).to_translation() - mf.to_translation()).normalized().rotation_difference((p + d * D - mf.to_translation()).normalized()); t0 = mf.to_translation(); mf = (q.to_matrix() @ mf.to_3x3()).to_4x4(); mf.translation = t0
                mh = M0[H].copy(); mh.translation = p + d * D; st = (reach or {}).get(S, (0, 0, 0))[2:]
                if st and st[0]:   # hold the hand in line with the forearm
                    hd = M0[f'Bip01 {S} Finger2'].to_translation() - M0[H].to_translation(); q = Quaternion().slerp(hd.normalized().rotation_difference((p + d * D - mf.to_translation()).normalized()), st[0]); mh = (q.to_matrix() @ mh.to_3x3()).to_4x4(); mh.translation = p + d * D
                dl = mh @ M0[H].inverted(); M[U], M[F], M[H] = mu, mf, mh
                for b in s.order:
                    if b.startswith(f'Bip01 {S} Finger'): M[b] = dl @ M0[b]
        low = {S: 0 if feet is not None or s.ground is None else s.sunk(M, S) for S in 'LR'}
        if feet is not None or max(low.values()) > .001:
            up = A3.inverted() @ Vector((0, 0, 1)); fw = A3.inverted() @ (rz @ Vector((0, -1, 0)))
            for S in ('L', 'R'):
                if feet is None and low[S] <= .001: continue
                U, F, H = (f'Bip01 {S} {n}' for n in ('Thigh', 'Calf', 'Foot')); flat = s.arm.data.bones[H].matrix_local; w = s.arm.matrix_world @ M[H].to_translation(); w.z = feet + (s.base @ flat.to_translation()).z if feet is not None else w.z + low[S]; tgt = Awi @ w
                old = M[H].copy(); p = M[U].to_translation(); la, lb = s.restL[F].to_translation().length, s.restL[H].to_translation().length; d = tgt - p; D = min(d.length, (la + lb) * .995); d.normalize(); x = (la * la - lb * lb + D * D) / (2 * D); h = math.sqrt(max(0, la * la - x * x))
                side = M[F].to_translation() - p; side = side - fw * side.dot(fw) - up * side.dot(up); pole = fw + up * .6 + side.normalized() * min(.35, side.length / la); pole = (pole - d * pole.dot(d)).normalized(); E = p + d * x + pole * h; T = p + d * D; kids_ = {b: M[F].inverted() @ M[b] for b in s.order if b.startswith(f'Bip01 {S} Toe')}
                q = (M[F].to_translation() - p).normalized().rotation_difference((E - p).normalized()); mu = (q.to_matrix() @ M[U].to_3x3()).to_4x4(); mu.translation = p; cur = (q.to_matrix() @ (M[H].to_translation() - M[F].to_translation())).normalized(); q2 = cur.rotation_difference((T - E).normalized())
                mf = (q2.to_matrix() @ q.to_matrix() @ M[F].to_3x3()).to_4x4(); mf.translation = E; mh = (flat if feet is not None else M[H]).to_3x3().to_4x4(); mh.translation = T; M[U], M[F], M[H] = mu, mf, mh
                for b in kids_: bo = s.arm.data.bones[b]; M[b] = M[bo.parent.name] @ (s.restL[b] if feet is not None else old.inverted() @ M[b])
        for b in s.order: bo = s.arm.data.bones[b]; s.arm.pose.bones[b].matrix_basis = s.restL[b].inverted() @ ((M[bo.parent.name].inverted() if bo.parent else Matrix.Identity(4)) @ M[b])
        s.hands = [s.arm.matrix_world @ M[f'Bip01 {S} {n}'].to_translation() for S in 'LR' for n in ('Hand', 'Finger12', 'Finger22', 'Finger42', 'Forearm')]
        for o, b, m in s.held:
            w = s.arm.matrix_world @ M[b]; q = w.to_3x3().normalized().to_4x4(); q.translation = w.to_translation(); o.matrix_world = q @ m
        s.at = lambda b: s.arm.matrix_world @ M['Bip01 ' + b].to_translation()   # where a bone is right now, in the world
        s.head = s.arm.matrix_world @ M['Bip01 Head'].to_translation() + Vector((0, 0, 0.09))
    def sunk(s, M, S):
        """how far this foot is under the ground (metres), measured on the shoe itself"""
        if not hasattr(s, 'shoe'):
            A = s.me.matrix_parent_inverse @ s.me.matrix_basis; g = {x.index: x.name for x in s.me.vertex_groups}; s.shoe = {'L': [], 'R': []}
            for v in s.me.data.vertices:
                b = g[max(v.groups, key=lambda q: q.weight).group] if v.groups else ''
                for Z in 'LR':
                    if b.startswith((f'Bip01 {Z} Foot', f'Bip01 {Z} Toe')) and b in s.arm.data.bones: s.shoe[Z].append((b, s.arm.data.bones[b].matrix_local.inverted() @ (A @ v.co)))
        return s.ground - min(((s.arm.matrix_world @ (M[b] @ v)).z for b, v in s.shoe[S]), default=s.ground)
    def face(s, w):
        for k in s.me.data.shape_keys.key_blocks: k.value = 0.0
        for n, v in w.items(): k = s.K[n]; k.slider_max = 2.0; k.slider_min = -2.0; k.value = v

# ---------------------------------------------------------------- the face, as muscle groups (FACS)
B = lambda n, v: {n + 'Left': v, n + 'Right': v}
def add(*ds):
    o = {}
    for d in ds:
        for k, v in d.items(): o[k] = o.get(k, 0) + v
    return o
FACES = {
    'neutral': {'AU_24_LipPressor': 0.05},
    # smiles: the corners only turn up if the frown shape is run backwards and the lips press a little (checked on renders, 30 Dec)
    'polite': {'AU_12_LipCornerPuller': 1.1, 'AU_06_CheekRaiser': 0.6, 'AU_01_InnerBrowRaiser': 0.15, **B('MouthFrown', -0.75), **B('MouthPress', 0.4)},
    'smile': {'AU_12_LipCornerPuller': 1.2, 'AU_06_CheekRaiser': 0.85, 'AU_25_LipsPart': 0.6, 'AU_07_LidTightener': 0.2, **B('MouthFrown', -0.95), **B('MouthPress', 0.15)},
    'puzzled': {'AU_04_BrowLowerer': 0.6, 'AU_02_L_OuterBrowRaiser': 0.6, 'AU_12_LipCornerPuller': 0.2, 'AU_25_LipsPart': 0.25},
    'alarm': {'AU_05_UpperLidRaiser': 1.2, 'AU_01_InnerBrowRaiser': 1.0, 'AU_02_OuterBrowRaiser': 0.9, 'AU_26_JawDrop': 0.6, 'AU_20_LipStretcher': 0.25},
    'gulp': {'AU_05_UpperLidRaiser': 0.75, 'AU_01_InnerBrowRaiser': 1.0, 'AU_02_OuterBrowRaiser': 0.35, 'AU_24_LipPressor': 0.7, 'AU_15_LipCornerDepressor': 0.35},
    'brave': {**B('MouthFrown', -0.7), 'AU_12_LipCornerPuller': 1.0, 'AU_06_CheekRaiser': 0.25, 'AU_01_InnerBrowRaiser': 0.8, 'AU_05_UpperLidRaiser': 0.45, 'AU_25_LipsPart': 0.35, 'AU_14_Dimpler': 0.2},
    'ask': {**B('MouthFrown', -0.35), 'AU_12_LipCornerPuller': 0.5, 'AU_06_CheekRaiser': 0.2, 'AU_01_InnerBrowRaiser': 0.45, 'AU_02_OuterBrowRaiser': 0.45},
}
def acting(seq, t, move=0.22):
    """[(time, face name or {face: amount})]: each new face takes `move` seconds"""
    val = lambda e: FACES[e] if isinstance(e, str) else add(*[{k: v * a for k, v in FACES[n].items()} for n, a in e.items()])
    cur = val(seq[0][1])
    for T, e in seq[1:]:
        k = ease(T, T + move, t)
        if k > 0: n = val(e); cur = add({a: v * (1 - k) for a, v in cur.items()}, {a: v * k for a, v in n.items()})
    return cur
VIS = {'sil': 'AA_VI_00_Sil', 'p': 'AA_VI_01_PP', 'b': 'AA_VI_01_PP', 'm': 'AA_VI_01_PP', 'f': 'AA_VI_02_FF', 'v': 'AA_VI_02_FF', 'th': 'AA_VI_03_TH', 't': 'AA_VI_04_DD', 'd': 'AA_VI_04_DD', 'k': 'AA_VI_05_KK', 'ch': 'AA_VI_06_CH', 'j': 'AA_VI_06_CH',
       's': 'AA_VI_07_SS', 'z': 'AA_VI_07_SS', 'n': 'AA_VI_08_nn', 'l': 'AA_VI_08_nn', 'r': 'AA_VI_09_RR', 'aa': 'AA_VI_10_aa', 'e': 'AA_VI_11_E', 'i': 'AA_VI_12_I', 'o': 'AA_VI_13_O', 'u': 'AA_VI_14_U', 'w': 'AA_VI_14_U'}
AMT = {'aa': 0.44, 'o': 0.65, 'e': 0.75, 'i': 0.75, 'p': 1.0, 'b': 1.0, 'm': 1.0, 'f': 0.95, 'v': 0.95}
def speech(phones, t, loud=None):
    """phones: [(sound, start, end)]. Lips start moving a little before the sound, and neighbouring shapes overlap."""
    w = {}
    for p, a, b in phones:
        a2, b2 = a - 0.055, b + 0.045; m0, m1 = a - 0.005, max(a, b - 0.04)
        k = ease(a2, m0, t) * (1 - ease(m1, b2, t))
        if k > 0: n = VIS[p]; w[n] = max(w.get(n, 0), k * AMT.get(p, 0.8))
    tot = sum(w.values()); return {k: v / max(1.0, tot) for k, v in w.items()}
def blink(times, t):
    k = max([0] + [ease(b - 0.07, b, t) * (1 - ease(b + 0.03, b + 0.17, t)) for b in times]); return B('EyeBlink', k)
def gaze(x, y):
    """eyes: x -1..1 to the person's own left, y up"""
    w = {}
    if x > 0: w['EyeLookOutLeft'] = w['EyeLookInRight'] = x
    else: w['EyeLookInLeft'] = w['EyeLookOutRight'] = -x
    w.update(B('EyeLookUp', y) if y > 0 else B('EyeLookDown', -y)); return w
