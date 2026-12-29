"""Repaint parts of a finished rugby_stadium bake without rendering again (set.glb and the light atlases stay as they are).

  BL/bin/python rugby_stadium_paint.py BAKEDIR DEST [signs] [club]
signs: hides the baked MAULFIELD letters (their texels take the colour behind them) and writes the replacement signs into crowd.json; bakedset.js
       draws those. Only needed for the bake of 28 Dec 2026: rugby_stadium.py itself now says RUGBY (plain letters, no balls).
club:  club_e_albedo.webp and club_f_albedo.webp: no national flags. St George and tricolore become quartered, light blue, magenta and green
       flags; the red in Italian scarves, wigs and face paint becomes light blue. Use: loadBakedSet(THREE, dir, { albedo: { e: 'club_e', f: 'club_f' } })."""
import sys, os, json, struct, math, numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); src, dst, *todo = sys.argv[1:]
def load(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; R = {}
    def acc(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; return np.frombuffer(B, {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
    for d in j['nodes']:
        if 'mesh' in d: p = j['meshes'][d['mesh']]['primitives'][0]; I = acc(p['indices']).reshape(-1, 3); R[d['name']] = (acc(p['attributes']['POSITION'])[I], acc(p['attributes']['TEXCOORD_0'])[I])
    return R
G = load(f'{src}/set.glb'); lin = lambda h: np.array([(lambda x: x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)], np.float32)
def raster(uv, S, pad=.75):
    """texels of a UV triangle (grown by pad px) -> rows, cols, barycentric"""
    q = uv * S - .5; lo = np.maximum(np.floor(q.min(0) - pad).astype(int), 0); hi = np.minimum(np.ceil(q.max(0) + pad).astype(int), S - 1); x, y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); a, b, c = q; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if abs(d) < 1e-9: return np.zeros(0, int), np.zeros(0, int), np.zeros((0, 3))
    w1 = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d; w2 = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; w0 = 1 - w1 - w2; L = [np.linalg.norm(q[(i + 1) % 3] - q[(i + 2) % 3]) / abs(d) for i in range(3)]; m = (w0 > -pad * L[0]) & (w1 > -pad * L[1]) & (w2 > -pad * L[2]); return y[m], x[m], np.stack([w0[m], w1[m], w2[m]], 1)
def coverage(names, S):
    im = Image.new('L', (S, S)); d = ImageDraw.Draw(im)
    for n in names:
        for t in G[n][1]: d.polygon([tuple(p * S - .5) for p in t], fill=1, outline=1)
    return np.array(im) > 0
def bleed(A, done, cov, n=5):
    """spread painted texels into the empty margin round their islands"""
    done = done.copy()
    for _ in range(n):
        for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)): k = np.roll(done, s, ax) & ~done & ~cov; A[k] = np.roll(A, s, ax)[k]; done |= k
def save(A, name): a = np.clip(A, 0, 1); a = np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055); Image.fromarray((a * 255 + .5).astype(np.uint8)).save(f'{dst}/.{name}.tmp.webp', quality=90, method=4); os.replace(f'{dst}/.{name}.tmp.webp', f'{dst}/{name}.webp'); print(name)
# ------------------------------------------------------------------ signs
if 'signs' in todo:
    X0, X1, YB, CH, YN = -38.0, 24.0, 13.0, 4.0, -17.0; q2 = math.sqrt(.5)       # same numbers as rugby_stadium.py
    FR = {0: ((X0, YN), (0, 1), (-1, 0), 26.0), 1: ((X0, 9.0), (q2, q2), (-q2, q2), CH * 2 ** .5), 2: ((X0 + CH, YB), (1, 0), (0, 1), 54.0), 3: ((20.0, YB), (q2, -q2), (q2, q2), CH * 2 ** .5), 4: ((X1, 9.0), (0, -1), (1, 0), 26.0)}
    DE = .55 + 13 * .82 + .6; UR, UZ = .82, .58; zu = lambda i: 10.1 + i * UZ; zf = zu(11) + 5.6
    SG = []      # centre (Blender), reading direction, outward normal, box to clear w x h, new sign (text, letter height, balls)
    def sign(f, u, d, z, w, h, new): P, t, n, _ = FR[f]; SG.append(((P[0] + t[0] * u + n[0] * d, P[1] + t[1] * u + n[1] * d, z), t, n, w, h, new))
    for i in (0, 2): sign(2, 54 * (i + .5) / 3, 3.2 - .016, zf - .02, 9.5, 1.0, (1.0, 'roof'))
    for f in (0, 2, 4):
        n = round(FR[f][3] / 5.6)
        for i in range(n):
            if (i + f) % 6 == 0: sign(f, FR[f][3] * (i + .5) / n, 8.7 - .176, 10.16, 3.6, .8, (.7, 'rib'))
    for f in (1, 3): sign(f, CH * 2 ** .5 / 2, DE + 3.4 - .175, 12.6 - 5.625 / 2 - .85, 6.5, .9, (.8, 'screen'))
    for x, y, a in ((21.7, 11.0, -math.pi / 4), (-35.7, 11.0, math.pi / 4)): n = (-math.sin(a), math.cos(a)); SG.append(((x - n[0] * .056, y - n[1] * .056, .57), (math.cos(a), math.sin(a)), n, 2.1, .7, (.3, 'board')))
    A = np.load(f'{src}/c_albedo.npy').astype(np.float32); LT = np.load(f'{src}/c_light.npy').astype(np.float32); S = A.shape[0]; P, U = G['atlas_c']; W = np.stack([P[..., 0], -P[..., 2], P[..., 1]], -1); C = W.mean(1); NN = np.cross(W[:, 1] - W[:, 0], W[:, 2] - W[:, 0]); NN /= np.linalg.norm(NN, axis=1)[:, None] + 1e-12; cov = coverage(['atlas_c'], S); done = np.zeros((S, S), bool); out = []
    BG = {'roof': '#16306e', 'rib': '#0f2150', 'screen': '#e0302c', 'board': '#16306e'}
    for c, t, n, w, h, (lh, kind) in SG:
        r = C - np.array(c); u = r[:, 0] * t[0] + r[:, 1] * t[1]; d = r[:, 0] * n[0] + r[:, 1] * n[1]; k = (abs(u) < w / 2) & (abs(r[:, 2]) < h / 2) & (abs(d) < .0022) & (abs(NN[:, 0] * n[0] + NN[:, 1] * n[1]) > .98); L = []
        for uv in U[k]: y, x, _ = raster(uv, S); A[y, x] = lin(BG[kind]); done[y, x] = True; L.append(LT[y * LT.shape[0] // S, x * LT.shape[0] // S])
        L = np.concatenate(L).mean(0); print(kind, [round(v, 2) for v in c], 'letters', k.sum(), 'light', L.round(2)); l = 1.06 * np.power(L, .74); l = np.where(l > .72, .72 + .3 * (1 - np.exp(-(l - .72) / .3)), l)
        out.append(dict(at=[round(c[0] - n[0] * .012, 3), round(c[2], 3), round(-(c[1] - n[1] * .012), 3)], ry=round(math.atan2(-n[0], n[1]), 4), h=lh, lit=[round(float(v), 3) for v in l]))
    bleed(A, done, cov); save(A, 'c_albedo')
    # the painted name in both in-goals: every letter texel takes the grass right under it
    A = np.load(f'{src}/a_albedo.npy').astype(np.float32); S = A.shape[0]; P, U = G['atlas_a']; y = P[..., 1].mean(1); cov = coverage(['atlas_a'], S); done = np.zeros((S, S), bool); lett = np.nonzero(abs(y - .0075) < .0006)[0]; gr = np.nonzero(abs(y) < .0004)[0]; lo, hi = P[gr].min(1), P[gr].max(1); GA = A.copy(); print('grass letters', len(lett))
    for i in lett:
        yy, xx, b = raster(U[i], S); W3 = b @ P[i]; todo_ = np.ones(len(yy), bool)
        for g in gr[(lo[:, 0] < W3[:, 0].max()) & (hi[:, 0] > W3[:, 0].min()) & (lo[:, 2] < W3[:, 2].max()) & (hi[:, 2] > W3[:, 2].min())]:
            a, b_, c = P[g][:, [0, 2]]; q = W3[:, [0, 2]]; D = (b_[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b_[1] - a[1]); w1 = ((q[:, 0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (q[:, 1] - a[1])) / D; w2 = ((b_[0] - a[0]) * (q[:, 1] - a[1]) - (q[:, 0] - a[0]) * (b_[1] - a[1])) / D; k = todo_ & (w1 > -1e-4) & (w2 > -1e-4) & (w1 + w2 < 1.0001)
            if k.any(): uv = (np.stack([1 - w1 - w2, w1, w2], 1)[k] @ U[g]) * S - .5; j = np.clip(np.round(uv).astype(int), 0, S - 1); A[yy[k], xx[k]] = GA[j[:, 1], j[:, 0]]; done[yy[k], xx[k]] = True; todo_ &= ~k
    bleed(A, done, cov); save(A, 'a_albedo')
    for x in (18.25, -32.25): out.append(dict(at=[x, .0095, .2], ry=0, flat=1, w=3.7, h=1.35, lit=[.96, .97, .93]))
    J = json.load(open(f'{dst}/crowd.json')); J['signs'] = out; json.dump(J, open(f'{dst}/.crowd.tmp', 'w'), separators=(',', ':')); os.replace(f'{dst}/.crowd.tmp', f'{dst}/crowd.json')
# ------------------------------------------------------------------ club flags
if 'club' in todo:
    import bpy
    from mathutils.bvhtree import BVHTree
    sys.argv = ['x']; code = open(f'{HERE}/rugby_stadium.py').read(); code = code[:code.index('def crowd(O):')]; ns = {'__file__': f'{HERE}/rugby_stadium.py', '__name__': 'x'}; exec(compile(code, 'rugby_stadium.py', 'exec'), ns); BF, NV = ns['S'].g, ns['NV']      # the people again, this time with their materials
    SKY, MAG, BRO, GRE, WHI = map(lin, ('#5fb9ea', '#c81f6c', '#5a3420', '#2f9a4e', '#fbfaf4')); kk = 0
    def design(i, u, v):
        o = np.empty((len(u), 3), np.float32); i %= 5
        if i in (0, 2): o[:] = np.where((v < .5)[:, None], np.where((u < .5)[:, None], SKY, MAG), np.where((u < .5)[:, None], BRO, GRE))
        else: o[:] = {1: SKY, 3: MAG, 4: GRE}[i]
        return o
    for a in 'ef':
        A = np.load(f'{src}/{a}_albedo.npy').astype(np.float32); S = A.shape[0]; cov = coverage([n for n in G if n.startswith(f'var_{a}_')], S); done = np.zeros((S, S), bool); nf = ns_ = 0
        for v in range(NV):
            st = kk % 5 in (0, 3); team = [None, 'e', 'i', None, 'e', None, 'i', None, 'e', 'i'][(kk * 3 + kk // 10) % 10]; pose = (ns['POSE2'] if st else ns['POSE1'])[(kk // 2 + kk // 12) % 12]; team = {'tri': 'i', 'cross': 'e'}.get(pose, team); kk += 1; b = BF[f'v_{a}_{v:03d}']; names = [b.mats[i].name for i in b.m]
            if v >= NV - 2 or not (pose in ('tri', 'cross') or team == 'i'): continue
            V = np.concatenate(b.v); T = BVHTree.FromPolygons(V.tolist(), b.f); P, U = G[f'var_{a}_{v:03d}']; W = np.stack([P[..., 0], -P[..., 2], P[..., 1]], -1); fl = [i for i, m in enumerate(names) if m in ('clg', 'clw', 'clr') and V[b.f[i], 0].min() > .39] if pose in ('tri', 'cross') else []
            if fl: Q = V[sorted({j for i in fl for j in b.f[i]})]; u0 = Q[:, 0].min(); zt = Q[Q[:, 0] < u0 + 1e-4, 2].max(); fl = set(fl)
            for w, uv in zip(W, U):
                _, _, i, dist = T.find_nearest(w.mean(0).tolist())
                if i is None or dist > .004: continue
                if fl and i in fl: y, x, bc = raster(uv, S); p = bc @ w; u = (p[:, 0] - u0) / .62; A[y, x] = design(v + v // 5, u, (zt - p[:, 2] - .05 * u) / .4); done[y, x] = True; nf += 1
                elif team == 'i' and names[i] == 'clr': y, x, _ = raster(uv, S); A[y, x] = SKY; done[y, x] = True; ns_ += 1
        print(a, 'flag triangles', nf, 'scarf / wig / paint', ns_); bleed(A, done, cov); save(A, f'club_{a}_albedo')
