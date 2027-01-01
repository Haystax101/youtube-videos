"""Holding and floating check for Blender Shorts (george, 1 Jan 2027: "characters not holding things properly, things floating").
Nothing is drawn: it poses every sampled frame and measures, on the real meshes, what the camera can see.
  PROP    a thing under LOOSE metres must be held, resting or fixed to something:
            held     the thumb AND two fingers touch it, from opposite sides, and no finger goes through it
            resting  something is right under it, on both sides of its middle (a page on one wrist is not resting)
            sliding  when it moves along a table, a hand is on it
            fixed    its back touches a wall, board or other big thing
  FEET    someone standing has a foot on the ground, someone sitting has both there; no foot under the floor. In the air for over AIR s (a run) counts
  SEAT    someone sitting is on the seat: not over it, not sunk through it
Use from a film.py:  import hold;  sys.exit(hold.run(sc, state, people, DUR, CUTS times, seated={person: bool or f(t)}, film=__file__))"""
import bpy, hashlib, json, math, os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import numpy as np
LOOSE, NEAR, SKIN, AIR, STEP, SIT, SUNK = .62, .010, .009, .30, 3, .03, .08   # metres, metres, metres, seconds, frames, metres, metres (a cushion gives)
DOWN = Vector((0, 0, -1))

def root(o):
    while o.parent: o = o.parent
    return o
def world(o, dg):
    e = o.evaluated_get(dg); m = e.to_mesh(); n = len(m.vertices); v = np.empty(n * 3, np.float32); m.vertices.foreach_get('co', v); M = np.array(o.matrix_world); v = v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
    m.calc_loop_triangles(); t = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('vertices', t); e.to_mesh_clear(); return v, t.reshape(-1, 3)
def tree(parts):
    V, T, n = [], [], 0
    for v, t in parts: V.append(v); T.append(t + n); n += len(v)
    return BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(T).tolist()) if V else None
def points(v, t, most=260):
    """corners and points spread over the faces, so a flat card has more than four"""
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1) + 1e-12; r = np.random.default_rng(3); i = r.choice(len(t), most, p=ar / ar.sum()); u, w = r.random((2, most, 1)); f = u + w > 1; u = np.where(f, 1 - u, u); w = np.where(f, 1 - w, w)
    return np.concatenate([a[i] + (b - a)[i] * u + (c - a)[i] * w, v if len(v) < 60 else v[r.choice(len(v), 60)]])
def straddles(P, c, slack=.012):
    """is c (x, y) inside the patch the contact points P cover?"""
    if len(P) < 3: return False
    d = P[:, :2] - c; return all((d @ np.array([math.cos(k), math.sin(k)])).max() > -slack for k in np.linspace(0, 2 * math.pi, 16, endpoint=False))

def through(pts, fingers, slack=.0025, rim=.007):
    """names of the fingers that go through a flat prop (phone, card, page): part of the finger on each side of it, both inside its outline"""
    c = pts.mean(0); ax = np.linalg.svd(pts - c, full_matrices=False)[2]; q = (pts - c) @ ax.T; lo, hi = q.min(0), q.max(0); e = hi - lo
    if e[2] > .025 or e[2] * 2.5 > e[1]: return []
    bad = []
    for name, v in fingers.items():
        k = (v - c) @ ax.T; k = k[((k[:, :2] > lo[:2] + rim) & (k[:, :2] < hi[:2] - rim)).all(1)]
        if len(k) and (k[:, 2] > hi[2] + slack).sum() >= 2 and (k[:, 2] < lo[2] - slack).sum() >= 2: bad.append(name)
    return bad

class Check:
    def __init__(s, sc, people, seated, skip=()):
        s.sc, s.people, s.seated, s.skip, s.fixed = sc, people, seated, set(skip), {}; s.last = {}
        for p in people:
            for m in p.me.modifiers:
                if m.type == 'SUBSURF': m.show_viewport = False
            g = {x.index: x.name for x in p.me.vertex_groups}; best = [max(v.groups, key=lambda q: q.weight).group if v.groups else -1 for v in p.me.data.vertices]; n = [g.get(b, '') for b in best]; pick = lambda *k: np.array([i for i, q in enumerate(n) if any(x in q for x in k)], int)
            p.part = {S + w: pick(*[f'Bip01 {S} {x}' for x in k]) for S in 'LR' for w, k in (('thumb', ['Finger0']), ('fingers', ['Finger1', 'Finger2', 'Finger3', 'Finger4']), ('palm', ['Hand']), ('foot', ['Foot', 'Toe']), ('thigh', ['Thigh']))}; p.part['seat'] = pick('Pelvis', 'Thigh')
            p.finger = {S: {k: pick(f'Bip01 {S} Finger{i}') for i, k in enumerate(('thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'))} for S in 'LR'}
    def groups(s, objs):
        G = {}
        for o in objs: G.setdefault(root(o), []).append(o)
        return G
    def seen(s, pts, mine):
        """share of the points the camera sees: inside the picture, and nothing but the thing itself in front"""
        cam = s.sc.camera; M = cam.matrix_world.inverted(); dg = bpy.context.evaluated_depsgraph_get(); c = cam.matrix_world.translation; r = s.sc.render; big = max(r.resolution_x, r.resolution_y); w, h = .5 * r.resolution_x / big, .5 * r.resolution_y / big; f = cam.data.lens / 36; n = k = 0
        for p in pts[:: max(1, len(pts) // 24)]:
            p = Vector(p); q = M @ p; n += 1
            if q.z > -.05 or abs(q.x / -q.z) * f > w or abs(q.y / -q.z) * f > h: continue
            d = p - c; at = c.copy(); left = d.length - .012; clear = True
            for _ in range(6):
                hit, loc, nor, i, ob, _m = s.sc.ray_cast(dg, at, d.normalized(), distance=left)
                if not hit: break
                if ob.original in mine or any(t.material and t.material.name.startswith(('glass', 'gl')) for t in ob.material_slots): left -= (loc - at).length + .002; at = loc + d.normalized() * .002; continue
                clear = False; break
            k += clear
        return k / max(1, n)
    def frame(s, t):
        vis = [o for o in s.sc.objects if o.type == 'MESH' and not o.hide_render and not any(c.hide_render for c in o.users_collection) and o not in s.skip]
        on = set(vis)
        for o in s.sc.objects:   # sight lines must not hit the other places: those are only switched off for the render
            if o.type == 'MESH' and o.hide_viewport == (o in on): o.hide_viewport = o not in on
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); folk = {p.me: p for p in s.people if not p.me.hide_render and p.me in vis}; own = {h[0]: p for p in s.people for h in p.held}; things = [o for o in vis if o not in folk and not (o in own and own[o].me in vis and 'flesh' in o.material_slots[0].name)] if vis else []
        geo = {}
        for o in things:
            k = tuple(round(x, 5) for r in o.matrix_world for x in r); old = s.fixed.get(o.name)   # kept until it moves
            if not old or old[0] != k: old = s.fixed[o.name] = (k, world(o, dg))
            geo[o] = old[1]
        body = {p: world(m, dg) for m, p in folk.items()}; G = s.groups(things); size = {}
        for r, os_ in G.items(): V = np.concatenate([geo[o][0] for o in os_]); size[r] = (V.min(0), V.max(0))
        loose = [r for r in G if (size[r][1] - size[r][0]).max() < LOOSE]; out = []
        key = tuple(sorted(o.name for r in G if r not in loose for o in G[r])); big = s.fixed.get(key) or s.fixed.setdefault(key, tree([geo[o] for r in G if r not in loose for o in G[r]]))
        trees = {r: tree([geo[o] for o in G[r]]) for r in loose}; flesh = {p: tree([b]) for p, b in body.items()}; near = lambda a, b: bool(((size[a][0] - .03) < size[b][1]).all() and ((size[b][0] - .03) < size[a][1]).all())
        for r in loose:
            nm = next((o.material_slots[0].name for o in G[r] if o.material_slots), r.name); pts = points(*[x for x in (np.concatenate([geo[o][0] for o in G[r]]), np.concatenate([geo[o][1] + sum(len(geo[q][0]) for q in G[r][:i]) for i, o in enumerate(G[r])]))]); mid = pts.mean(0); ok = False; why = []; handled = False; was = s.last.get(r.name); s.last[r.name] = (t, mid)
            if s.seen(pts, set(G[r])) < .08: continue
            others = [big] + [trees[q] for q in loose if q is not r and near(q, r)]
            # held
            for p, (v, f) in body.items():
                for S in 'LR':
                    H = {k: v[p.part[S + k]] for k in ('thumb', 'fingers', 'palm')}
                    if np.linalg.norm(H['palm'].mean(0) - mid) > .45: continue
                    T = {k: [(q := trees[r].find_nearest(Vector(x)))and (q[3], (Vector(x) - q[0]), q[1]) for x in X] for k, X in H.items()}; touch = {k: [x for x in X if x[0] is not None and x[0] < SKIN] for k, X in T.items()}
                    if not any(touch.values()): continue
                    handled = True
                    a = [x[2] * (1 if x[1].dot(x[2]) >= 0 else -1) for x in touch['thumb'] + touch['palm']]; b = [x[2] * (1 if x[1].dot(x[2]) >= 0 else -1) for x in touch['fingers']]
                    grip = touch['thumb'] and len(touch['fingers']) >= 2 and any(x.dot(y) < -.25 for x in a for y in b)
                    poke = through(pts, {k: v[i] for k, i in p.finger[S].items() if len(i)})
                    if poke: out.append((f'{p.name} {S} hand', f'{" and ".join(poke)} go through {nm} ({r.name})'))
                    if grip: ok = True
                    else: why.append(f'{p.name} {S} hand only touches it with ' + (' and '.join(k for k in touch if touch[k])) + ', no grip')
            # resting: on things, a lap, a hand
            C = []
            for x in pts:
                x = Vector(x)
                for q in others + list(flesh.values()):
                    if not q: continue
                    h = q.ray_cast(x + Vector((0, 0, .006)), DOWN, NEAR + .006)
                    if h[0]: C.append(x); break
            if C and straddles(np.array(C), mid[:2]): ok = True
            elif C: why.append('it only rests on one edge')
            if C and not handled and was and 0 < t - was[0] < .2 and np.linalg.norm((mid - was[1])[:2]) / (t - was[0]) > .05: out.append((f'{nm} ({r.name}) slides by itself', 'it moves along what it lies on and no hand is on it'))
            # fixed to something big
            if not ok and big and not C:
                q = [big.find_nearest(Vector(x), .02) for x in pts]; n = sum(1 for x in q if x[0] is not None)
                if n > .15 * len(pts): ok = True
            if not ok:
                gap = min([d for q in others + list(flesh.values()) if q for x in pts[::4] if (d := q.find_nearest(Vector(x))[3]) is not None] or [9]); out.append((f'{nm} ({r.name}) floats', f'{"; ".join(why) or "nothing holds it"}, {100 * gap:.1f} cm from the nearest thing', r.name if gap < .012 else None))
        # feet and seats
        floor = [big] + [trees[q] for q in loose]
        for p, (v, f) in body.items():
            sit = s.seated.get(p, False); sit = sit(t) if callable(sit) else sit; gaps = {}
            for S in 'LR':
                X = v[p.part[S + 'foot']]; low = X[X[:, 2] <= X[:, 2].min() + .012]
                h = [q.ray_cast(Vector(x) + Vector((0, 0, .15)), DOWN, 2.5) for x in low[::max(1, len(low) // 6)] for q in floor if q]; h = [x[3] - .15 for x in h if x[0]]; gaps[S] = (min(h) if h else 9, s.seen(X, {p.me}))
            vis_ = [S for S in 'LR' if gaps[S][1] > .08]
            for S in vis_:
                if gaps[S][0] < -.02: out.append((f'{p.name} {S} foot', f'goes {-100 * gaps[S][0]:.0f} cm into the floor'))
            up = [S for S in vis_ if gaps[S][0] > .02]
            if sit and up: out.append((f'{p.name} sitting: {" and ".join(up)} foot off the floor', f'{100 * max(gaps[S][0] for S in up):.0f} cm up'))
            if not sit and vis_ and min(g[0] for g in gaps.values()) > .02: out.append((f'{p.name} in the air', f'{100 * min(g[0] for g in gaps.values()):.0f} cm up'))
            if sit:
                X = v[p.part['seat']]; a, b = (np.array((p.at('L ' + k) + p.at('R ' + k)) / 2) for k in ('Thigh', 'Calf')); d = []   # the underside of the thighs against what is under them, from the hips towards the knees
                for k in (0, .2, .4):
                    c = a + (b - a) * k; N = X[(abs(X[:, 0] - c[0]) < .16) & (abs(X[:, 1] - c[1]) < .03)]; h = [q.ray_cast(Vector(c) + Vector((0, 0, .02)), DOWN, 1.5) for q in floor if q]; h = [x[0].z for x in h if x[0]]
                    if len(N) and h: d.append((N[:, 2].min() - max(h), c[2] - max(h)))
                d, bone = [x[0] for x in d], [x[1] for x in d]   # the bone as well: a tunic may hang down past the seat
                if d and s.seen(v[p.part['Lthigh']], {p.me}) > .05 and (min(d) > SIT or (sum(d) / len(d) < -SUNK and sum(bone) / len(bone) < .05)): out.append((f'{p.name} ' + ('floats over' if min(d) > SIT else 'sinks into') + ' the seat', f'{100 * abs(min(d) if min(d) > SIT else sum(d) / len(d)):.0f} cm'))
        return out

def run(sc, state, people, dur, cuts, seated, skip=(), times=None, film=None):
    """walk the film; print one line per fault with its worst moment. Returns 1 if anything fails. film: the film.py itself; a whole run then leaves hold.json beside it for tools/qa.py"""
    C = Check(sc, people, seated, skip); F = {}; n = 0; near, at, moved = {}, {}, set()
    for f in range(0, int(dur * 30), STEP) if times is None else [int(t * 30) for t in times]:
        t = f / 30
        if state(t) is False: continue
        n += 1; shot = sum(c <= t + 1e-6 for c in cuts)
        if shot != getattr(C, 'shot', None): C.shot = shot; C.last = {}   # across a cut a thing may jump
        for what, how, *still in C.frame(t):
            if still and still[0]: near.setdefault(still[0], set()).add((shot, what))
            F.setdefault((shot, what), []).append((t, how))
        for o in sc.objects:
            if not o.parent and o.type in ('MESH', 'EMPTY'):
                k = tuple(round(x, 4) for r in o.matrix_world for x in r)
                if at.setdefault(o.name, k) != k: moved.add(o.name)
    for o, K in near.items():   # part of the set, a few millimetres from its neighbour: nobody sees that. Things that move get no such grace
        if o not in moved: [F.pop(k, None) for k in K]
    bad, said = 0, []
    for (shot, what), L in sorted(F.items()):
        long = len(L) * STEP / 30
        if what.endswith('in the air') and long <= AIR and times is None: continue   # the moment in a stride when both feet are up
        bad += 1; said.append(f'{L[0][0]:.1f}-{L[-1][0]:.1f}s {what}: {L[len(L) // 2][1]}'); print('FAIL ' + said[-1], flush=True)
    if film and times is None:
        with open(film, 'rb') as q, open(os.path.join(os.path.dirname(os.path.abspath(film)), 'hold.json'), 'w') as o: json.dump({'film': hashlib.sha256(q.read()).hexdigest(), 'frames': n, 'faults': said}, o, indent=1)
    print(f'{bad} holding or floating fault(s) in {n} frames'); return 1 if bad else 0
