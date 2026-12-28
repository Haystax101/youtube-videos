"""A 1910s ballplayer: cream flannel jersey with a stand-up collar, baggy knickers, striped wool stockings, leather belt and
boots, short-peaked cap.  python3 tools/people-pack/outfits/ballplayer.py BASE.glb OUT_DIR   then dress.mjs"""
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import garment as G
from mathutils import Vector

GLB, OUT = sys.argv[1:3]; B = G.Body(GLB); J = B.J; T0 = time.time()
log = lambda *a: print(f'[{time.time() - T0:5.0f}s]', *a, flush=True)
BELT, BAND, NECKZ = 101.0, 41.0, 152.0
lerp = lambda a, b, k: a + (b - a) * np.clip(k, 0, 1)
SH, EL, WR = J['L_UpperArm'], J['L_Forearm'], J['L_Hand']
def armpar(P):
    """(distance along the arm from the shoulder joint, radial vector) for points of either arm"""
    Q = np.abs(P * [1, 0, 0]) + P * [0, 1, 1]; a, b = EL - SH, WR - EL; la, lb = np.linalg.norm(a), np.linalg.norm(b); a, b = a / la, b / lb
    ta, tb = (Q - SH) @ a, (Q - EL) @ b; t = np.minimum(ta, la) + np.maximum(tb, 0)   # continuous across the elbow: textures and cuffs run along it
    c = np.where((t < la)[:, None], SH + a * t[:, None], EL + b * (t - la)[:, None]); return t, Q - c, la
LA = np.linalg.norm(EL - SH); LB = np.linalg.norm(WR - EL)
def is_arm(P): t, _, _ = armpar(P); return (t > 2) & (np.abs(P[:, 0]) > 19 + (142.8 - P[:, 2]).clip(0) * 0.12)
def arm_cut(t0, side):
    """plane across an arm, t0 cm from the shoulder"""
    a, b = (SH, EL) if t0 <= LA else (EL, WR); d = (b - a) / np.linalg.norm(b - a); p = a + d * (t0 if t0 <= LA else t0 - LA); m = np.array([side, 1, 1]); return p * m, d * m
collar_n = np.array([0, -0.32, 1]); collar_n /= np.linalg.norm(collar_n); collar_p = np.array([0, 0, NECKZ])

CACHE = os.environ.get('CLOTH_CACHE')   # a .npz of the settled cloth: skips the simulation while working on the rest
have = np.load(CACHE, allow_pickle=True) if CACHE and os.path.exists(CACHE) else None

# ---------- jersey ----------
SLEEVE = LA + 6
def off_jersey(P, N):
    t, _, _ = armpar(P); arm = is_arm(P); d = lerp(1.1, 2.6, (128 - P[:, 2]) / 24)
    d = np.where(P[:, 2] > 143, lerp(1.1, 0.5, (P[:, 2] - 143) / 7), d); da = lerp(1.3, 2.0, t / SLEEVE); return np.where(arm, da, d)
def pin_jersey(P): t, _, _ = armpar(P); return np.where((P[:, 2] < BELT) & ~is_arm(P), 1.0, np.where(((P - collar_p) @ collar_n > -1.6) & (np.abs(P[:, 0]) < 14), 1.0, 0))
# the waist is drawn in under the belt before the cloth settles: that is what makes the shirt blouse over it
def waist_in(o, z0, h, amt):
    P = G.co(o); k = np.clip(1 - np.abs(P[:, 2] - z0) / h, 0, 1) ; k = k * k * (3 - 2 * k); k[is_arm(P)] = 0
    for i in np.nonzero(k > 0)[0]:
        th = np.array([P[i, 0], P[i, 1] - 0.5, 0]); r = np.linalg.norm(th); th /= r; q = B.ray((0, 0.5, P[i, 2]), th, 26)   # 26: stay inside the hands
        if q: P[i, :2] += th[:2] * ((q + amt) - r) * k[i]
    G.set_co(o, P)
if have: jersey = G.new_obj('jersey', have['jP'], have['jF'])
else:
    jersey = G.shell(B, 'jersey', off_jersey, [((0, 0, BELT - 1.5), (0, 0, -1)), (collar_p, collar_n), arm_cut(SLEEVE, 1), arm_cut(SLEEVE, -1)], voxel=1.1, melt=14)
    waist_in(jersey, BELT - 1, 9, 1.0); G.drape(B, jersey, pin_jersey, frames=50, extra=0.09, bend=4)
HEM = LA + 4.5; G.cut(jersey, [arm_cut(HEM, 1), arm_cut(HEM, -1)]); G.keep_biggest(jersey)   # cloth grows as it settles: trim the sleeves to length
log('jersey')

# ---------- knickers ----------
def off_kn(P, N): inner = np.clip(-N[:, 0] * np.sign(P[:, 0]), 0, 1) * (P[:, 2] < 80); return (1 - 0.75 * inner) * lerp(lerp(1.0, 3.2, (BELT - P[:, 2]) / 22), 3.4, (70 - P[:, 2]) / 20)
def part_legs(P):
    k = P[:, 2] < 78; s = np.sign(P[:, 0]); s[s == 0] = 1; lim = lerp(0.4, 2.3, (78 - P[:, 2]) / 5); P[:, 0] = np.where(k & (np.abs(P[:, 0]) < lim), s * lim, P[:, 0]); return P
def band_in(o, z0, h, amt):
    P = G.co(o); k = np.clip(1 - (P[:, 2] - z0) / h, 0, 1) ; k = k * k * (3 - 2 * k)
    for i in np.nonzero(k > 0)[0]:
        s = 1 if P[i, 0] > 0 else -1; u = (49.7 - P[i, 2]) / 39.5; c = J['L_Calf'] + (J['L_Foot'] - J['L_Calf']) * u; c = np.array([c[0] * s, c[1] + 1, P[i, 2]]); d = P[i] - c; r = np.linalg.norm(d); q = B.ray(c, d / r, 14)
        if q: P[i] += d / r * ((q + amt) - r) * k[i]
    G.set_co(o, P)
if have: kn = G.new_obj('knickers', have['kP'], have['kF'])
else:
    kn = G.shell(B, 'knickers', off_kn, [((0, 0, BELT + 1.5), (0, 0, 1)), ((0, 0, BAND), (0, 0, -1))], voxel=1.1, melt=10, after=part_legs)
    G.cut_where(kn, is_arm); G.keep_biggest(kn); waist_in(kn, BELT + 1, 9, 0.6); band_in(kn, BAND, 8, 0.8)
    G.drape(B, kn, lambda P: np.where((P[:, 2] > BELT - 0.5) | (P[:, 2] < BAND + 1.3), 1.0, 0), frames=50, extra=0.09, bend=4)
    if CACHE: G.fix_normals(kn); f = lambda o: np.array(G.faces(o), dtype=object); np.savez(CACHE, jP=G.co(jersey), jF=f(jersey), kP=G.co(kn), kF=f(kn))
log('knickers')

# ---------- everything else is modelled straight onto the settled cloth ----------
from mathutils.bvhtree import BVHTree
def tree(*os): P = [Vector(p) for o in os for p in G.co(o)]; F, n = [], 0; [F.extend([[i + n0 for i in f] for f in G.faces(o)]) for o, n0 in zip(os, np.cumsum([0] + [len(o.data.vertices) for o in os[:-1]]))]; return BVHTree.FromPolygons(P, F)
def out(tr, o, d, far): d = Vector(d).normalized(); h = tr.ray_cast(Vector(o) + d * far, -d, far); return far - h[3] if h[0] else None
def tube(name, pts, r, n=8):
    P, R = np.array(pts, float), []
    for i in range(len(P)):
        d = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; d /= np.linalg.norm(d); a = np.cross(d, [0.3, 0.2, 0.93]); a /= np.linalg.norm(a); b = np.cross(d, a); th = np.arange(n) / n * 2 * np.pi; R.append(P[i] + r * (np.cos(th)[:, None] * a + np.sin(th)[:, None] * b))
    o = G.loft(name, R, cap0=True, cap1=True); G.fix_normals(o); return o
def join(name, os):
    P, F, n = [], [], 0
    for o in os: p = G.co(o); P.append(p); F += [[i + n for i in f] for f in G.faces(o)]; n += len(p); bpy.data.objects.remove(o)
    return G.new_obj(name, np.vstack(P), F)
def mirror(o): P = G.co(o) * [-1, 1, 1]; m = G.new_obj(o.name + '_m', P, [f[::-1] for f in G.faces(o)]); return m
import bpy
rnd = lambda a, n=96: np.array([np.interp(np.arange(n) / n, np.arange(len(a)) / len(a), a)]).ravel()
def smooth_ring(r, it=4):
    r = np.array(r, float)
    for _ in range(it): r = (np.roll(r, 1) + 2 * r + np.roll(r, -1)) / 4
    return r

# collar: a stand-up band, open at the throat
nk = [L for L in G.boundary(jersey) if G.co(jersey)[L][:, 2].mean() > 140][0]; JP = G.co(jersey); ring = JP[nk]; cen = ring.mean(0)
an = np.arctan2(ring[:, 0] - cen[0], -(ring[:, 1] - cen[1])); od = np.argsort(an); an, ring = an[od], ring[od]
NC = 72; gap = 0.10; th = np.linspace(gap, 2 * np.pi - gap, NC); thw = (th + np.pi) % (2 * np.pi) - np.pi
base = np.column_stack([np.interp(thw, an, ring[:, k], period=2 * np.pi) for k in range(3)])
for _ in range(3): base[1:-1] = (base[:-2] + 2 * base[1:-1] + base[2:]) / 4
def neck_r(z, t, c): return out(B.bvh, (c[0], c[1], z), (math.sin(t), -math.cos(t), 0), 16) or 7
top = []
for p, t in zip(base, thw):
    z = p[2] + 3.0; d = np.array([math.sin(t), -math.cos(t), 0]); r0 = np.linalg.norm((p - cen)[:2]); r = min(neck_r(z, t, cen) + 1.1, r0 - 0.4); top.append([cen[0] + d[0] * r, cen[1] + d[1] * r, z])
top = np.array(top); [top.__setitem__(slice(1, -1), (top[:-2] + 2 * top[1:-1] + top[2:]) / 4) for _ in range(6)]
rad = lambda R, k: R + (R - [cen[0], cen[1], 0]) * [1, 1, 0] / np.linalg.norm((R - cen)[:, :2], axis=1)[:, None] * k
low = rad(base, 0.55) - [0, 0, 0.7]; mid = rad((base + top) / 2, 0.45)
collar = G.loft('collar', [rad(base, 0.0) + [0, 0, 0.1], rad(top, -0.15), rad(top, 0.05) + [0, 0, 0.18], rad(top, 0.32), mid, low, rad(base, 0.1) - [0, 0, 0.9]], closed=False); G.fix_normals(collar)
log('collar')

# belt, loops, buckle
wt = tree(kn, jersey); NB = 96; bt = np.arange(NB) / NB * 2 * np.pi
def waist(z): return smooth_ring([(out(wt, (0, 0.5, z), (math.sin(t), -math.cos(t), 0), 26) or 17) for t in bt], 5)
wr = np.maximum(waist(99.6), waist(98.4)); wp = lambda r, z, t=bt: np.column_stack([np.sin(t) * r, 0.5 - np.cos(t) * r, np.full(len(t), z)])
zb0, zb1 = 97.4, 100.9
belt = G.loft('belt', [wp(wr - .3, zb0), wp(wr + .25, zb0), wp(wr + .42, zb0 + .3), wp(wr + .42, zb1 - .3), wp(wr + .25, zb1), wp(wr - .3, zb1)]); G.fix_normals(belt)
wat = lambda t: np.interp(t % (2 * np.pi), np.append(bt, 2 * np.pi), np.append(wr, wr[0])); L = []
for a in (0.55, 1.35, 2.35, np.pi, -2.35, -1.35, -0.55):
    t = np.linspace(a - .045, a + .045, 5); r = np.array([wat(x) for x in t]); L.append(G.loft('l', [wp(r + e, z, t) for e, z in ((-.2, 96.3), (.45, 96.3), (.85, 97.0), (.85, 101.2), (.45, 101.8), (-.2, 101.8))], closed=False)); G.fix_normals(L[-1])
loops = join('loops', L)
def slab(cx, cz, w, h, y, d): return [(cx + sx * w / 2, y0, cz + sz * h / 2) for y0 in (y, y - d) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
yb = 0.5 - wat(0) - .42; parts = [slab(-2.4, 99.15, .55, 4.4, yb + .1, .5), slab(2.4, 99.15, .55, 4.4, yb + .1, .5), slab(0, 97.2, 5.3, .5, yb + .1, .5), slab(0, 101.1, 5.3, .5, yb + .1, .5), slab(.3, 99.15, 4.4, .35, yb - .1, .35)]
buckle = join('buckle', [G.new_obj('s', *p) for p in parts]); G.fix_normals(buckle)
log('belt')

# buttons down the placket
jt = tree(jersey); btn = []
for z in np.linspace(142, 106, 6):
    y = 0.5 - out(jt, (0, 0.5, z), (0, -1, 0), 26); h = jt.ray_cast(Vector((0, y - 5, z)), Vector((0, 1, 0)), 20); n = np.array(h[1]); n = n if n[1] < 0 else -n; a = np.cross(n, [1, 0, 0]); a /= np.linalg.norm(a); b = np.cross(n, a); q = np.arange(14) / 14 * 2 * np.pi; c = np.array(h[0])
    btn.append(G.loft('b', [c + n * e + r * (np.cos(q)[:, None] * a + np.sin(q)[:, None] * b) for r, e in ((.75, -.1), (.78, .2), (.66, .34), (.5, .28), (.44, .2))], cap1=True)); G.fix_normals(btn[-1])
buttons = join('buttons', btn)

# navy undershirt sleeves and stockings: thin layers over the limbs
und = G.shell(B, 'undersleeves', lambda P, N: lerp(0.15, 0.55, (armpar(P)[0] - LA) / 5), [arm_cut(LA + LB - 1.2, 1), arm_cut(LA + LB - 1.2, -1)], voxel=0.8, melt=3, pieces=9)
G.cut_where(und, lambda C: ~(is_arm(C) & (armpar(C)[0] > LA - 1))); G.keep_biggest(und, 2); G.rim(und, .5)
sock = G.shell(B, 'stockings', lambda P, N: np.full(len(P), 0.4), [((0, 0, 47), (0, 0, 1)), ((0, 0, 9), (0, 0, -1))], voxel=0.8, melt=3, pieces=2)
log('undershirt, stockings')

# boots
fd = np.array([J['L_Toe0'][0] - J['L_Foot'][0], J['L_Toe0'][1] - J['L_Foot'][1], 0]); fd /= np.linalg.norm(fd); fs = np.array([-fd[1], fd[0], 0]); AK = np.array([J['L_Foot'][0], J['L_Foot'][1], 0])
def along(P): Q = P * [1, 1, 1]; Q[:, 0] = np.abs(Q[:, 0]); return (Q - AK) @ fd
boot = G.shell(B, 'boots', lambda P, N: lerp(0.85, 1.7, (along(P) - 10) / 6), [((0, 0, 14.5), (0, 0, 1))], voxel=0.62, melt=16, pieces=2)
P = G.co(boot); P[:, 2] = np.maximum(P[:, 2], 1.0); G.set_co(boot, G.smooth(boot, P, 2)); G.rim(boot, .45); BP_ = G.co(boot); tb = BVHTree.FromPolygons([Vector(p) for p in BP_], [f for f in G.faces(boot) if BP_[f[0], 0] > 0]); S = []; mid_ = AK + fd * 6
q = np.arange(72) / 72 * 2 * np.pi; dirs = np.cos(q)[:, None] * fd + np.sin(q)[:, None] * fs; r = smooth_ring([max(out(tb, mid_ + [0, 0, 1.6], d, 24) or 0, out(tb, mid_ + [0, 0, 2.6], d, 24) or 4) for d in dirs], 2)
S.append(G.loft('sole', [mid_ + dirs * (r + e)[:, None] + [0, 0, z] for e, z in ((-.4, .0), (.3, .0), (.42, .3), (.42, 1.15), (.1, 1.4), (-1.2, 1.4))], cap0=True)); G.fix_normals(S[0]); S.append(mirror(S[0])); soles = join('soles', S)
rows = []
for e in np.radians(np.linspace(-20, 48, 7)):
    d = fd * math.cos(e) + np.array([0, 0, math.sin(e)]); rows.append([(lambda o, k: np.array(o) + np.array(d) * (k + .12))(AK + [0, 0, 7.5] + fs * s, out(tb, AK + [0, 0, 7.5] + fs * s, d, 14) or 5) for s in (-1.5, 0, 1.5)])
rows = [w for w in rows if w[1][2] < 13.8]; lac = []
for i in range(len(rows) - 1):
    for a, b in ((0, 2), (2, 0)): m = (rows[i][1] + rows[i + 1][1]) / 2 + fd * .22 + [0, 0, .1]; lac.append(tube('t', [rows[i][a], (rows[i][a] + m) / 2 + fd * .08, m, (m + rows[i + 1][b]) / 2 + fd * .08, rows[i + 1][b]], .17, 6))
tp = rows[-1]; 
for s in (-1, 1): c = tp[1] + fd * .3; lac.append(tube('t', [c, c + fs * s * 1.6 + fd * .9 + [0, 0, .5], c + fs * s * 3.0 + fd * .6 - [0, 0, .5], c + fs * s * 2.2 + fd * .7 - [0, 0, 1.3], c + [0, 0, -.1]], .16, 6)); lac.append(tube('t', [c, c + fs * s * .9 + fd * .9 - [0, 0, 1.2], c + fs * s * 1.3 + fd * 1.7 - [0, 0, 2.8]], .15, 6))
L = join('laces', lac); laces = join('laces', [mirror(L), L]); log('boots')

# cap: six panels, button on top, short curved peak
RF, RB = np.array([0, -10.6, 174.0]), np.array([0, 8.5, 168.6]); hc = (RF + RB) / 2; fw = (RF - RB) / np.linalg.norm(RF - RB); up = np.cross([1, 0, 0], fw); up = up if up[2] > 0 else -up; X = np.array([1., 0, 0])
NH = 96; ht = np.arange(NH) / NH * 2 * np.pi; hd = np.cos(ht)[:, None] * fw + np.sin(ht)[:, None] * X
def hr(h): return smooth_ring([(out(B.bvh, hc + up * h, d, 18) or 0) for d in hd], 3)
H = max(out(B.bvh, hc, up, 20), 9) + 0.9; r0 = hr(0.3) + .55; R = []; seam = 1 - .014 * np.exp(-((np.abs(((ht + np.pi / 6) % (np.pi / 3)) - np.pi / 6)) / .05) ** 2)
prof = [(0, -.35), (0, 0)] + [(f, 0) for f in np.radians(np.linspace(6, 88, 17))]
for f, ex in prof: h = H * math.sin(f); need = (hr(min(h, H - 2)) + .5) if h < H - 2 else 0; bulge = 1 + .05 * math.sin(2 * f); R.append(hc + up * (h - (.0 if f else 0)) + hd * (np.maximum(r0 * math.cos(f) ** .62 * bulge, need * (h < H - 2.5)) * (seam if f > .05 else 1) + ex)[:, None])
crown = G.loft('cap', R, cap1=True); G.fix_normals(crown)
kb = hc + up * (H * math.sin(np.radians(88)) + .05); q = np.arange(12) / 12 * 2 * np.pi; bd = np.cos(q)[:, None] * fw + np.sin(q)[:, None] * X; knob = G.loft('knob', [kb + bd * r + up * z for r, z in ((.8, -.3), (.85, .2), (.6, .5))], cap1=True); G.fix_normals(knob)
tv = np.linspace(-1.12, 1.12, 41); rv = np.interp(tv % (2 * np.pi), np.append(ht, 2 * np.pi), np.append(r0, r0[0])); vb = hc + rv[:, None] * (np.cos(tv)[:, None] * fw + np.sin(tv)[:, None] * X); reach = 6.6 * np.clip(1 - (np.abs(tv) / 1.13) ** 2.6, 0, 1) ** .75; flat = np.array([0, -1., 0])
def peak(k, dz): return vb + flat * (reach * k)[:, None] - np.array([0, 0, 1.]) * ((reach / 6.6) * (2.5 * k ** 1.5) + (np.sin(tv) ** 2) * .9 * k - dz)[:, None] - fw * (.35 * (k == 0))
ks = np.linspace(0, 1, 8); visor = G.loft('visor', [peak(k, .38) for k in ks] + [peak(1.03, .19)] + [peak(k, 0) for k in ks[::-1]], closed=False); G.fix_normals(visor)
log('cap')

for o, d in ((jersey, .5), (kn, .4)): G.fix_normals(o); G.rim(o, d)

# ---------- textures: painted flat, in cm, then the folds' own soft shadow is baked in ----------
from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(7); rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
CREAM, NAVY, WHITE, DIRT = rgb('E6DABD'), rgb('25365F'), rgb('EFE8D6'), rgb('A98A5E')
def noise(sz, cells): a = rng.random((max(2, int(cells)),) * 2) * 255; return np.asarray(Image.fromarray(a.astype('uint8')).resize((sz, sz), Image.BICUBIC), float) / 255 - .5
class Tex:
    """a square map, `ppc` pixels per cm; col = colour, h = height in cm (becomes the normal map)"""
    def __init__(s, size, ppc, base, wool=1.0):
        s.n, s.ppc = size, ppc; s.col = np.ones((size, size, 3)) * base; g = rng.normal(0, 1, (size, size)); fib = np.asarray(Image.fromarray(np.uint8(np.clip(g * 40 + 128, 0, 255))).filter(ImageFilter.GaussianBlur(.8)), float) / 255 - .5
        s.col += (fib * 60 + noise(size, size / ppc / 5) * 14 + noise(size, size / ppc / 1.2) * 8)[..., None] * wool; s.h = fib * .02 * wool
    def mask(s, fn, soft=.6): m = Image.new('L', (s.n, s.n)); fn(ImageDraw.Draw(m)); return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)), float) / 255
    def paint(s, m, c, k=1, h=0): m = m * k; s.col = s.col * (1 - m[..., None]) + np.asarray(c) * m[..., None]; s.h = s.h + m * h
    def stitch(s, pts, c, step=.45, w=.09):
        P = np.array(pts, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; q = np.arange(0, L[-1] - step * .6, step); at = lambda x: np.column_stack([np.interp(x, L, P[:, k]) for k in (0, 1)]); a, b = at(q) * s.ppc, at(q + step * .6) * s.ppc
        m = s.mask(lambda d: [d.line([tuple(u), tuple(v)], fill=255, width=max(1, round(w * s.ppc))) for u, v in zip(a, b)], .5); s.paint(m, c, .8, .03)
    def line(s, pts, c, w, h=0, k=1): m = s.mask(lambda d: d.line([tuple(np.array(p) * s.ppc) for p in pts], fill=255, width=max(1, round(w * s.ppc)), joint='curve')); s.paint(m, c, k, h)
    def save(s, name, ao=None):
        c = s.col if ao is None else s.col * np.stack([1 - (1 - ao) * k for k in (.62, .70, .76)], -1)   # shadow stays a little warm
        Image.fromarray(np.uint8(np.clip(c, 0, 255))).save(f'{OUT}/{name}_color.jpg', quality=90)
        gy, gx = np.gradient(s.h * s.ppc); k = 1.6; n = np.dstack([-gx * k, gy * k, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2)[..., None]; Image.fromarray(np.uint8(n * 127.5 + 127.5)).save(f'{OUT}/{name}_normal.jpg', quality=90)
os.makedirs(OUT, exist_ok=True)

def loops_of(o): me = o.data; lv = np.array([l.vertex_index for l in me.loops]); lf = np.repeat(np.arange(len(me.polygons)), [p.loop_total for p in me.polygons]); P = G.co(o); C = np.array([p.center for p in me.polygons]); return P, C, lv, lf
near = lambda a, ref: ref + (a - ref + np.pi) % (2 * np.pi) - np.pi

# jersey: [size cm 128] front centred at (32, .), back at (96, .), sleeves below
SZ = 128.0; P, C, lv, lf = loops_of(jersey); az = lambda Q: np.arctan2(Q[:, 0], -(Q[:, 1] - 0.5))
tors = ~is_arm(P); zz = np.arange(98, 156, 2.0); aa = np.linspace(-np.pi, np.pi, 97); Rr = np.array([[out(jt, (0, .5, z), (math.sin(a), -math.cos(a), 0), 26) or np.nan for a in aa] for z in zz])
for row in Rr: ok = np.isfinite(row); row[~ok] = np.interp(aa[~ok], aa[ok], row[ok]) if ok.any() else 12
from numpy import trapezoid
Rr = np.minimum(Rr, 21); xy = np.stack([np.sin(aa) * Rr, -np.cos(aa) * Rr], -1); ds = np.linalg.norm(np.diff(xy, axis=1), axis=2); S_ = np.concatenate([np.zeros((len(zz), 1)), np.cumsum(ds, 1)], 1); S_ -= S_[:, 48:49]; HALF = S_[:, -1:]
def arc(a, z): f = np.clip((z - zz[0]) / 2, 0, len(zz) - 1.001); i = f.astype(int); k = f - i; g = np.clip((a + np.pi) / (2 * np.pi) * 96, 0, 95.999); j = g.astype(int); m = g - j; s = lambda ii: S_[ii, j] * (1 - m) + S_[ii, j + 1] * m; return s(i) * (1 - k) + s(i + 1) * k
fa = is_arm(C); front = np.abs(az(C)) < np.pi / 2; pl = P[lv]; al = az(pl); u = np.zeros(len(lv)); v = np.zeros(len(lv)); F_, A_ = front[lf], fa[lf]
u = np.where(F_, 32 + arc(np.clip(al, -np.pi, np.pi), pl[:, 2]), 0); ab = np.where(al >= 0, arc(al, pl[:, 2]) - S_.max(1).mean(), arc(al, pl[:, 2]) + S_.max(1).mean()); u = np.where(F_, u, 96 - ab); v = 56 - (pl[:, 2] - 98)
def arm_uv(pl, C, lf, r, ou, side_gap, ov):
    ax = np.array([(EL - SH), (WR - EL)]); t, rad_, _ = armpar(pl); tc, rc, _ = armpar(C); d = (EL - SH) / LA; e1 = np.array([0, -1., 0]); e2 = np.cross(d, e1); ang = lambda q: np.arctan2(q @ e1, q @ e2); a = near(ang(rad_), ang(rc)[lf]); return ou + np.where(C[lf][:, 0] > 0, 0, side_gap) + (a + np.pi) * r, ov + t
ua, va = arm_uv(pl, C, lf, 7.5, 6, 62, 64); u, v = np.where(A_, ua, u), np.where(A_, va, v); uvJ = np.column_stack([u / SZ, 1 - v / SZ])
T = Tex(2048, 16, CREAM); Z = lambda z: 56 - (z - 98); ink = CREAM * .72
T.paint(T.mask(lambda d: d.rectangle([(32 - 1.9) * 16, 0, (32 + 1.9) * 16, 58 * 16], fill=255), 2), CREAM * 1.0, .35, .10)
for x in (-1.55, 1.55): T.stitch([(32 + x, 0), (32 + x, 58)], ink)
T.line([(33.9, 0), (33.9, 58)], CREAM * .62, .12, -.05, .8)
for z in np.linspace(142, 106, 6): T.line([(32 - .1, Z(z) - .9), (32 - .1, Z(z) + .9)], ink, .18)
LET = {'R': [[(0, 0), (0, 6), (2.9, 6), (4, 5), (4, 4), (2.9, 3), (0, 3)], [(2, 3), (4, 0)]], 'O': [[(1, 0), (0, 1), (0, 5), (1, 6), (3, 6), (4, 5), (4, 1), (3, 0), (1, 0), (0, 1)]], 'V': [[(0, 6), (2, 0), (4, 6)]], 'E': [[(4, 0), (0, 0), (0, 6), (4, 6)], [(0, 3), (3, 3)]], 'S': [[(0, 1), (1, 0), (3, 0), (4, 1), (4, 2), (3, 3), (1, 3), (0, 4), (0, 5), (1, 6), (3, 6), (4, 5)]]}
SER = {'R': [(0, 0), (4, 0)], 'V': [(0, 6), (4, 6)]}
def letter(tx, ch, cx, cy, sc, rot, c, w=1.25):
    ca, sa = math.cos(rot), math.sin(rot); q = lambda p, o=(0, 0): ((cx + ((p[0] - 2) * ca * sc * .95 + (p[1] - 3) * sa * sc)) * tx.ppc, (cy + ((p[0] - 2) * sa * sc * .95 - (p[1] - 3) * ca * sc)) * tx.ppc); W = w * sc * tx.ppc
    def dr(d, W, k):
        for L in LET[ch]: d.line([q(p) for p in L], fill=255, width=round(W), joint='curve'); [d.regular_polygon((*q(p), W * .56), 4, rotation=-math.degrees(rot), fill=255) for p in (L[0], L[-1]) if ch != 'O']
        for p in SER.get(ch, []): d.line([q((p[0] - .95 * k, p[1])), q((p[0] + .95 * k, p[1]))], fill=255, width=round(W * .72))
    tx.paint(tx.mask(lambda d: dr(d, W, 1), 1.0), c, 1, .13); return dr, W, q
for i, ch in enumerate('ROVERS'):
    x = (-14.4, -9.0, -4.0, 4.3, 9.4, 14.4)[i]; dr, W, q = letter(T, ch, 32 + x, Z(131.5) + (x / 14.4) ** 2 * 2.6, .98, x / 14.4 * .20, NAVY)
m = T.mask(lambda d: d.rectangle([0, 0, 1, 1], fill=0)); 
for ox in (6, 68): yy = 64 + HEM; T.line([(ox - 5, yy - 1.4), (ox + 52, yy - 1.4)], NAVY, 2.0, .08); T.stitch([(ox - 5, yy - 2.7), (ox + 52, yy - 2.7)], ink); T.line([(ox - 5, 66.5), (ox + 52, 66.5)], CREAM * .8, .15, -.05, .6)
T.paint(np.clip(noise(2048, 7) * 1.4 + .02, 0, .3), DIRT, .5)
T.save('jersey', G.bake_ao(jersey, uvJ, 1024).repeat(2, 0).repeat(2, 1)); log('jersey painted')

# knickers: one leg each side, unrolled round the leg
P, C, lv, lf = loops_of(kn); pl = P[lv]; s = np.sign(C[:, 0]); s[s == 0] = 1; sl = s[lf]; ang = lambda Q, s: np.arctan2(Q[:, 0] * s - 9.3, -(Q[:, 1] - .3)); a = near(ang(pl, sl), 0.0); ac = ang(C, s); a = near(ang(pl, sl), near(ac, np.pi / 2)[lf]); RK = 9.5; SK = 128.0
uvK = np.column_stack([(32 + np.where(sl > 0, 0, 64) + (a - np.pi / 2) * RK * np.where(sl > 0, 1, 1)) / SK, 1 - (BELT + 4 - pl[:, 2]) / SK]); T = Tex(2048, 16, CREAM); ZK = lambda z: BELT + 4 - z
for ox in (32, 96):
    T.line([(ox, 0), (ox, 70)], NAVY, .9, .08); [T.stitch([(ox + x, 0), (ox + x, 70)], ink) for x in (-.8, .8)]; T.line([(ox - 31, ZK(BAND + 2.6)), (ox + 31, ZK(BAND + 2.6))], CREAM * .7, .2, -.06, .7); T.stitch([(ox - 31, ZK(BAND + 2.2)), (ox + 31, ZK(BAND + 2.2))], ink)
    yy, xx = np.mgrid[0:2048, 0:2048] / 16.0; kd = np.exp(-(((xx - (ox - np.pi / 2 * RK)) / 7) ** 2 + ((yy - ZK(52)) / 7) ** 2)); T.paint(np.clip(kd * (1 + noise(2048, 40) * 1.6) * .75, 0, .6), DIRT)
T.paint(np.clip(noise(2048, 9) * 1.5, 0, .35), DIRT, .6); T.save('knickers', G.bake_ao(kn, uvK, 1024).repeat(2, 0).repeat(2, 1)); log('knickers painted')

# undersleeves + stockings share a knitted navy map (64 cm): sleeves on top, stockings (with their stripes) below
knit = Tex(1024, 16, NAVY, .7); yy, xx = np.mgrid[0:1024, 0:1024] / 16.0; rib = np.sin(xx * 2 * np.pi / .42); knit.h += rib * .02; knit.col += (rib * 5)[..., None]
for z in (31, 26.5): m = np.clip(1 - (np.abs(yy - (28 + 47 - z)) - 1.1) * 12, 0, 1); knit.paint(m, rgb('E9DFC6') , 1); 
knit.save('knit')
P, C, lv, lf = loops_of(und); ua, va = arm_uv(P[lv], C, lf, 4.6, 1, 32, -LA + 2); uvU = np.column_stack([ua / 64, 1 - np.clip(va, 0, 27.5) / 64])
P, C, lv, lf = loops_of(sock); pl = P[lv]; s = np.sign(C[:, 0]); sl = s[lf]; cx = lambda Q: (Q[:, 0] - np.interp(Q[:, 2], [10.2, 49.7], [11.7, 10.9]) * np.sign(Q[:, 0])); ang = lambda Q: np.arctan2(cx(Q), -(Q[:, 1] + 0 - np.interp(Q[:, 2], [10.2, 49.7], [2.5, 0]))); a = near(ang(pl), ang(C)[lf]); uvS = np.column_stack([(16 + (sl < 0) * 32 + a * 4.6) / 64, 1 - (28 + 47 - pl[:, 2]) / 64])

# cap (cream flannel, six navy seams, a navy R) and its peak
P, C, lv, lf = loops_of(crown); q = lambda Q: (np.arctan2((Q - hc) @ X, (Q - hc) @ fw), (Q - hc) @ up); (al, hl), (acn, _) = q(P[lv]), q(C); a = near(al, acn[lf]); ph = np.arcsin(np.clip(hl / H, 0, 1)); tip = np.linalg.norm(np.cross(P[lv] - hc, up), axis=1) < .5; a = np.where(tip, acn[lf], a); CV = 14.0
uvC = np.column_stack([(32 + a * 9.6) / 64, 1 - (20 - ph / (np.pi / 2) * CV) / 64]); T = Tex(1024, 16, CREAM)
for k in (-3, -2, -1, 1, 2, 3): x = 32 + k * np.pi / 3 * 9.6; T.line([(x, 4), (x, 21)], NAVY, .42, .05, 1); [T.stitch([(x + e, 4), (x + e, 21)], ink, .35, .06) for e in (-.6, .6)]
letter(T, 'R', 32, 15.4, .78, 0, NAVY, 1.35); T.line([(0, 19.5), (64, 19.5)], NAVY, .9, .06); T.save('cap')

# plain parts: tiny flat maps
boots_t = Tex(256, 8, rgb('2A2422'), .35); boots_t.save('leather'); belt_t = Tex(256, 8, rgb('5B3720'), .5); belt_t.save('belt')
log('painted')

# ---------- skin weights ----------
W = lambda o, soften=6, **k: G.weights(B, o, soften, **k)
def follow(o, src, Ws):
    """trim takes the weights of the cloth it sits on, so it can never drift off it"""
    from mathutils.kdtree import KDTree
    P = G.co(src); kd = KDTree(len(P)); [kd.insert(p, j) for j, p in enumerate(P)]; kd.balance(); q = [kd.find_n(p, 4) for p in G.co(o)]; d, i = np.array([[x[2] for x in r] for r in q]), np.array([[x[1] for x in r] for r in q]); w = 1 / (d + .05) ** 2; w /= w.sum(1)[:, None]; return (Ws[i] * w[..., None]).sum(1)
wj, wk = W(jersey, 14), W(kn, 10)
def tie(o, w, ref, wref, z0, h):   # at the waist, shirt, knickers and belt all move as one
    k = np.clip(1 - np.abs(G.co(o)[:, 2] - z0) / h, 0, 1)[:, None]; k = k * k * (3 - 2 * k); k[is_arm(G.co(o))] = 0; return w * (1 - k) + follow(o, ref, wref) * k
wj = tie(jersey, wj, kn, wk, BELT - 2, 9)
A = lambda o, w, mat, uv=None: dict(obj=o, W=w, mat=mat, uv=uv); wb = W(boot, 6)
planar = lambda o: (lambda P, lv: np.column_stack([(P[lv][:, 0] + P[lv][:, 1]) / 32, P[lv][:, 2] / 32]))(G.co(o), np.array([l.vertex_index for l in o.data.loops]))
items = [A(jersey, wj, 'jersey', uvJ), A(kn, wk, 'knickers', uvK), A(collar, follow(collar, jersey, wj), 'navy'), A(buttons, follow(buttons, jersey, wj), 'pearl'), A(belt, follow(belt, kn, wk), 'belt', planar(belt)), A(loops, follow(loops, kn, wk), 'cream'), A(buckle, follow(buckle, kn, wk), 'brass'),
         A(und, W(und, 4), 'knit', uvU), A(sock, W(sock, 4), 'knit', uvS), A(boot, wb, 'leather', planar(boot)), A(soles, follow(soles, boot, wb), 'sole'), A(laces, follow(laces, boot, wb), 'lace'), A(crown, W(crown, only='Bip01_Head'), 'cap', uvC), A(knob, W(knob, only='Bip01_Head'), 'navy'), A(visor, W(visor, only='Bip01_Head'), 'navy')]
meta = G.save(B, OUT, items); hexs = lambda c: [float((x / 255) ** 2.2) for x in c]
meta['materials'] = {**{k: dict(color=f'{k}_color.jpg', normal=f'{k}_normal.jpg', rough=r) for k, r in dict(jersey=.95, knickers=.95, knit=.95, cap=.9, leather=.5, belt=.55).items()}, **{k: dict(flat=hexs(c), rough=r) for k, c, r in (('navy', NAVY * .95, .9), ('cream', CREAM * .92, .9), ('pearl', rgb('F2EDE0'), .4), ('brass', rgb('C79A45'), .4), ('sole', rgb('4A3524'), .8), ('lace', rgb('CDC2A8'), .9))}}
# what is left of the body: hands, neck, and the head below the cap (narrower than the collar, or the shoulder skin shows through when an arm goes up)
def keep_body(C): t, _, _ = armpar(C); return (is_arm(C) & (t > LA + LB - 3.2)) | ((C[:, 2] > 143) & (np.abs(C[:, 0]) < 7.8))
def keep_head(C): r = (C - hc) @ up; return ~((r > .9) & (np.linalg.norm(np.cross(C - hc, up), axis=1) > 0))
meta['keep'] = {}
for o in B.parts:
    C = np.array([o.matrix_world @ p.center for p in o.data.polygons]); k = keep_head(C) if 'head' in o.name else keep_body(C); F = C[k]; meta['keep'][o.name] = G.gl(F).round(3).tolist(); print(o.name, 'keeps', len(F), 'of', len(k), 'faces')
import json; json.dump(meta, open(OUT + '/outfit.json', 'w')); log('done')
