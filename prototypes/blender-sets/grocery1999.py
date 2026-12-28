"""A packed Californian discount grocery, 1999 (episode 055): lino floor, gondola aisles, dessert wall with an empty 3.2 m bay (the live pudding wall
goes in at three (4.6, 0, -3.72)), freezers, fruit bins under a long shop window (open: the page puts the car park outside), two checkout lanes.
Everything is invented; there is no lettering in the bake (the page hangs crisp live signs). Blender axes: x = x, y = -z(three), z = y(three).

  PY=/opt/bpyenv/bin/python;  $PY grocery1999.py -- preview OUT.png wide,hook,win,wall 40 12   |   nice $PY grocery1999.py -- bake /tmp/gb 2048 1024 64
  then  $PY pack.py /tmp/gb sets/grocery1999
Runs on the bpy module (CPU). On a Mac with Blender: blender -b --factory-startup -P grocery1999.py -- ...
Atlases: a shell + ceiling, f floor, b aisles, c dessert wall + fridges + freezers, d checkouts + fruit + racks."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset
from bset import *
def cycles_cpu(samples):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 4; return s
def denoise_np(px):
    """edge-keeping smoother for the light atlas (the compositor's denoiser needs a GPU, which this machine lacks): fireflies out, then 3 bilateral passes"""
    ok = px.max(-1, keepdims=True) > 1e-5; sh = lambda a, i, j: np.roll(np.roll(a, i, 0), j, 1); lum = lambda a: a.mean(-1, keepdims=True)
    N = np.stack([np.where(sh(ok, i, j), lum(sh(px, i, j)), lum(px)) for i in (-1, 0, 1) for j in (-1, 0, 1)]); md = np.median(N, 0); px = px * np.minimum(1, np.maximum(md, 1e-4) * 1.35 / np.maximum(lum(px), 1e-4))
    for rad, sg in ((2, .22), (2, .16), (1, .12)):
        L = np.log(lum(px) + .02); acc, w = np.zeros_like(px), np.zeros_like(lum(px))
        for i in range(-rad, rad + 1):
            for j in range(-rad, rad + 1): k = sh(ok, i, j) * np.exp(-(sh(L, i, j) - L) ** 2 / (2 * sg * sg) - (i * i + j * j) / (rad * rad * 1.2)); acc += sh(px, i, j) * k; w += k
        px = np.where(ok, acc / np.maximum(w, 1e-6), px)
    return px.astype(np.float32)
if sys.platform != 'darwin':
    import inspect; bset.cycles, bset.denoise = cycles_cpu, denoise_np
    _mat = bset.mat; BASEC = {}
    def mat(name, col, *a, **k): m = _mat(name, col, *a, **k); BASEC[m.name] = lin(col); return m
    CUT = []
    def plain(on):
        """light pass: flat base colours (the bevel and AO nodes cost ten times the light itself); albedo pass: the full materials again"""
        if on:
            for m in bpy.data.materials:
                bs = next((n for n in (m.node_tree.nodes if m.node_tree else []) if n.type == 'BSDF_PRINCIPLED'), None)
                if bs and m.name in BASEC and bs.inputs['Base Color'].is_linked: l = bs.inputs['Base Color'].links[0]; CUT.append((m, l.from_socket, l.to_socket)); m.node_tree.links.remove(l); bs.inputs['Base Color'].default_value = tuple(q * .92 for q in BASEC[m.name][:3]) + (1,)
        else:
            for m, a, b in CUT: m.node_tree.links.new(a, b)
            CUT.clear()
    bset.plain = plain; src = inspect.getsource(bset.bake)
    for a, b in (("('albedo', size, 12)", "('albedo', size, 4)"), ("            sc.cycles.samples = smp;", "            plain(kind == 'light'); sc.cycles.samples = smp;")): assert a in src; src = src.replace(a, b)
    exec(src, bset.__dict__)      # flat paint needs few samples; 12 takes hours on 4 shared cores
reset(); S = Set(); r = random.Random(21); pi = math.pi
def J(a): return r.uniform(-a, a)
# ================================================================ palette
CREAM = mat('cream', '#fbf1d8', var=.04, grime=.25); WHITE = mat('white', '#fbfaf4', var=.03, grime=.3); SHELF = mat('shelf', '#f4efe2', var=.04, grime=.35); BACK = mat('back', '#e6dcc4', var=.05, grime=.5)
TEAL = mat('teal', '#1fa39a', var=.06, grime=.3); GRN = mat('grn', '#2f9a52', wear='#bfe0b8', wearamt=.25, grime=.3); GRND = mat('grnd', '#1f7340', grime=.3); YEL = mat('yel', '#ffc928', var=.05, grime=.25); RED = mat('red', '#e23a2c', var=.05, grime=.25); ORG = mat('org', '#f58a22', var=.05, grime=.25)
BLUE = mat('blue', '#2a72d4', var=.05, grime=.25); STEEL = mat('steel', '#c3ccd6', wear='#eef2f6', wearamt=.3, var=.05, grime=.3); DARK = mat('dark', '#33323e', var=.08, grime=.3); BELT = mat('belt', '#2b2a34', var=.08, grime=.2); BASE = mat('base', '#5b5a68', grime=.3)
LA = mat('la', '#f3ecd9', var=.03, grime=.12); LB = mat('lb', '#9acfc6', var=.04, grime=.12); LC = mat('lc', '#f7c95a', var=.04, grime=.12); TILE = mat('tile', '#f4f3ec', var=.03, grime=.3); TRIM = mat('trim', '#d9d6c8', grime=.3); ICE = mat('ice', '#dff2fb', var=.04, grime=.2); BLK = mat('blk', '#1d1c26', 'flat', grime=0)
WOOD = mat('wood', '#d79a55', 'wood', wear='#eec48a', wearamt=.4, col2='#a86f35')
P = {k: mat('p_' + k, c, 'flat', grime=.12) for k, c in dict(r='#e2352b', o='#f7851f', y='#ffcc2e', g='#3aa84a', lg='#9ed04a', t='#1fa8a0', b='#2b6fd6', lb='#7cc4f2', n='#24407e', p='#8a4ab8', k='#ef6aa0', w='#fbf8ee', c='#f3e2b6', br='#8a4f2a', s='#cbd3db', dk='#2c2a36').items()}
BULB = mat('bulbc', '#f4fbff', glow=3.2)
# ================================================================ fast parts (few faces: no backs, no undersides)
def slab(x0, x1, y0, y1, z0, z1, m, faces='fltr', M=None):
    V = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    F = dict(f=[0, 1, 5, 4], r=[1, 2, 6, 5], b=[2, 3, 7, 6], l=[3, 0, 4, 7], t=[4, 5, 6, 7], u=[3, 2, 1, 0]); S.add(V, [F[k] for k in faces], m, M)
def quad(x0, x1, z0, z1, y, m): S.add([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], [[0, 1, 2, 3]], m)
def disc(x, z, a, b, y, m, n=12): S.add([(x + a * math.cos(i * math.tau / n), y, z + b * math.sin(i * math.tau / n)) for i in range(n)], [list(range(n))], m)
def tube(x, y, prof, m, n=9, mids=None):
    V, F, I = [], [], []
    for (q, z) in prof: V += [(x + q * math.cos(k * math.tau / n + pi / n), y + q * math.sin(k * math.tau / n + pi / n), z) for k in range(n)]
    for j in range(len(prof) - 1):
        for k in range(n): F.append([j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k]); I.append(mids[j] if mids else 0)
    F.append([(len(prof) - 1) * n + k for k in range(n)]); I.append(mids[-1] if mids else 0); S.add(V, F, m, smooth=[True] * (len(F) - 1) + [False], mids=I)
COMB = [('r', 'y', 'w'), ('b', 'w', 'y'), ('g', 'y', 'w'), ('y', 'r', 'n'), ('o', 'w', 'n'), ('t', 'w', 'y'), ('p', 'y', 'w'), ('k', 'w', 'r'), ('w', 'b', 'r'), ('n', 'y', 'w'), ('lb', 'n', 'w'), ('c', 'r', 'g'), ('lg', 'g', 'w'), ('br', 'c', 'y'), ('w', 'g', 'y'), ('r', 'w', 'n')]
def item(kind, x, y, z, w, h, c, pat, det=2):
    """one product: front at y, base at z, x centre; det 2 near, 1 mid, 0 far"""
    a, b, d = (P[k] for k in c); D = .16
    if kind == 'box':
        slab(x - w / 2, x + w / 2, y, y + D, z, z + h, a)
        if det:
            e = y - .0015
            if pat == 0: quad(x - w / 2, x + w / 2, z + h * .62, z + h * .86, e, b); disc(x, z + h * .33, w * .32, h * .2, e, d)
            elif pat == 1: disc(x, z + h * .5, w * .4, h * .3, e, b); disc(x, z + h * .5, w * .26, h * .19, e - .001, d)
            elif pat == 2: quad(x - w / 2, x + w / 2, z, z + h * .34, e, b); quad(x - w * .36, x + w * .36, z + h * .56, z + h * .82, e, d)
            else: S.add([(x - w / 2, e, z + h * .2), (x + w / 2, e, z + h * .5), (x + w / 2, e, z + h * .82), (x - w / 2, e, z + h * .52)], [[0, 1, 2, 3]], b); disc(x - w * .16, z + h * .8, w * .2, h * .1, e - .001, d)
    elif kind == 'tin':
        q = w * .47; n = 9 if det > 1 else 7; tube(x, y + q, [(q * .94, z), (q, z + .006), (q, z + h * .3), (q, z + h * .62), (q, z + h - .012), (q * .94, z + h)], [P['s'], a, b], n, [0, 1, 2, 1, 0, 0])
        if det > 1: disc(x, z + h * .46, w * .2, h * .13, y - .003, d, 10)
    elif kind == 'bot':
        q = w * .43; n = 9 if det > 1 else 7; tube(x, y + q, [(q, z), (q, z + h * .2), (q, z + h * .55), (q * .96, z + h * .64), (q * .4, z + h * .82), (q * .4, z + h * .9), (q * .46, z + h * .9), (q * .46, z + h)], [a, b, d], n, [0, 1, 0, 0, 0, 2, 2, 2])
    elif kind == 'jar':
        q = w * .46; n = 9 if det > 1 else 7; tube(x, y + q, [(q, z), (q, z + h * .2), (q, z + h * .68), (q * .84, z + h * .78), (q * .9, z + h * .78), (q * .9, z + h)], [a, b, d], n, [0, 1, 0, 2, 2, 2])
    elif kind == 'bag':
        V = [(x - w * .46, y + .02, z), (x + w * .46, y + .02, z), (x + w * .5, y, z + h * .45), (x + w * .43, y + .035, z + h * .93), (x - w * .43, y + .035, z + h * .93), (x - w * .5, y, z + h * .45), (x + w * .5, y + .05, z + h), (x - w * .5, y + .05, z + h)]
        S.add(V, [[0, 1, 2, 5], [5, 2, 3, 4], [4, 3, 6, 7]], a, smooth=False)
        if det: disc(x, z + h * .5, w * .3, h * .2, y - .004, b); disc(x, z + h * .5, w * .19, h * .12, y - .006, d)
def shelf_run(x0, x1, y, z, hmax, det=2, dens=1.0):
    """a shelf's worth of products between x0 and x1, front at y"""
    x = x0 + .01
    while x < x1 - .09:
        kind = r.choice(['box', 'box', 'box', 'tin', 'tin', 'bot', 'jar', 'bag']); w = {'box': r.uniform(.13, .2), 'tin': .105, 'bot': .1, 'jar': .1, 'bag': r.uniform(.19, .24)}[kind]
        h = min(hmax * .94, {'box': r.uniform(.2, .31), 'tin': .125, 'bot': r.uniform(.24, .3), 'jar': r.uniform(.14, .18), 'bag': r.uniform(.24, .3)}[kind]); c = r.choice(COMB); pat = r.randrange(4); n = max(1, min(r.randint(2, 6), int((x1 - x) / (w + .008)))); lay = max(1, int(hmax * .96 / h)) if kind in ('tin', 'jar') else 1
        for _ in range(n):
            if x + w > x1 + .01: break
            if r.random() < .965 * dens:
                for q in range(lay): item(kind, x + w / 2, y + J(.008) + .012, z + q * h * 1.005, w, h, c, pat, det)
            x += w + .008
        x += .012
def bay(x0, x1, y, zs, det=2, top=True, dep=.42, head=None):
    """shelving seen from -y: back panel, shelves, price strips, products"""
    H = zs[-1]; slab(x0, x1, y + dep, y + dep + .03, 0, H + .02, BACK, 'f'); slab(x0, x1, y - .02, y + dep, 0, zs[0] - .02, BASE, 'ft')
    for i, z in enumerate(zs[:-1]):
        slab(x0, x1, y, y + dep, z - .026, z, SHELF, 'ftu'); slab(x0, x1, y - .012, y, z - .046, z + .004, r.choice([YEL, YEL, WHITE]) if det else YEL, 'ftu')
        if det:
            q = x0 + .1
            while q < x1 - .1: quad(q, q + .07, z - .04, z - .002, y - .0135, r.choice([P['w'], P['w'], P['r'], P['y']])); q += r.uniform(.16, .32)
        shelf_run(x0 + .01, x1 - .01, y, z, zs[i + 1] - z - .05, det)
    if top: slab(x0, x1, y - .01, y + dep, H, H + .03, SHELF, 'ftu')
    for q in (x0, x1): slab(q - .016, q + .016, y - .006, y + dep, 0, H + .05, STEEL, 'flrt')
ZS = [.14, .5, .86, 1.22, 1.58, 1.95]
# ================================================================ SHELL. room x -7.6..7.8, y -3.4 (open) .. 10
X0, X1, Y0, Y1, HC = -7.6, 7.8, -3.4, 10.0, 4.3
S.group('floor'); T_ = .6
for i in range(int((X1 - X0) / T_) + 1):
    for j in range(int((Y1 - Y0) / T_) + 1):
        x, y = X0 + i * T_, Y0 + j * T_; m = LB if (i + j) % 2 else LA
        if i % 6 == 3 and j % 6 == 3: m = LC
        S.add([(x, y, 0), (x + T_ - .006, y, 0), (x + T_ - .006, y + T_ - .006, 0), (x, y + T_ - .006, 0)], [[0, 1, 2, 3]], m)
S.add([(X0, Y0, -.004), (X1, Y0, -.004), (X1, Y1, -.004), (X0, Y1, -.004)], [[0, 1, 2, 3]], TRIM)
S.group('shell')
def wall(pts, m): S.add(pts, [[0, 1, 2, 3]], m)
wall([(X0, Y1, 0), (X1, Y1, 0), (X1, Y1, HC), (X0, Y1, HC)], CREAM); wall([(X1, Y1, 0), (X1, Y0, 0), (X1, Y0, HC), (X1, Y1, HC)], CREAM)
for z0, z1, m in ((2.75, 3.0, TEAL), (3.0, 3.1, YEL), (3.1, 3.2, RED)): slab(X0, X1, Y1 - .03, Y1, z0, z1, m, 'ftu'); slab(X1 - .03, X1, Y0, Y1, z0, z1, m, 'ltu')
# window wall x = X0: sill, piers, header; the glass is open
WZ0, WZ1, WY0, WY1 = .55, 3.25, -3.0, 5.6
def wx(y0, y1, z0, z1, m, d=.16): slab(X0 - d, X0, y0, y1, z0, z1, m, 'frbtu')
wx(Y0, Y1, 0, WZ0, CREAM); wx(Y0, Y1, WZ1, HC, CREAM); wx(WY1, Y1, WZ0, WZ1, CREAM); wx(Y0, WY0, WZ0, WZ1, CREAM)
slab(X0 - .2, X0 + .1, WY0, WY1, WZ0 - .02, WZ0 + .03, TEAL, 'frtbu'); slab(X0, X0 + .03, Y0, Y1, 3.32, 3.6, TEAL, 'rtu'); slab(X0, X0 + .03, Y0, Y1, 3.6, 3.7, YEL, 'rtu'); slab(X0, X0 + .03, Y0, Y1, 3.7, 3.8, RED, 'rtu')
for k in range(6): y = WY0 + k * (WY1 - WY0) / 5; slab(X0 - .1, X0 + .03, y - .045, y + .045, WZ0, WZ1, GRN, 'frb')
slab(X0 - .1, X0 + .03, WY0, WY1, 2.62, 2.7, GRN, 'rtu'); slab(X0 - .1, X0 + .03, WY0, WY1, WZ1 - .08, WZ1, GRN, 'ru')
# ceiling: tiles, light panels, ducts
S.group('ceil'); q = 1.2
for i in range(13):
    for j in range(12):
        x, y = X0 + i * q, Y0 + j * q; lampy = i % 3 == 1 and j % 2 == 0
        if lampy: S.add([(x + .08, y + .12, HC - .03), (x + .08, y + q - .12, HC - .03), (x + q - .08, y + q - .12, HC - .03), (x + q - .08, y + .12, HC - .03)], [[0, 1, 2, 3]], BULB); slab(x + .03, x + q - .03, y + .06, y + .12, HC - .05, HC, STEEL, 'fbulr'); slab(x + .03, x + q - .03, y + q - .12, y + q - .06, HC - .05, HC, STEEL, 'fbulr'); slab(x + .03, x + .08, y + .06, y + q - .06, HC - .05, HC, STEEL, 'rlu'); slab(x + q - .08, x + q - .03, y + .06, y + q - .06, HC - .05, HC, STEEL, 'rlu')
        S.add([(x + .015, y + .015, HC), (x + .015, y + q - .015, HC), (x + q - .015, y + q - .015, HC), (x + q - .015, y + .015, HC)], [[0, 1, 2, 3]], TILE)
S.add([(X0, Y0, HC + .01), (X0, Y1, HC + .01), (X1 + 1, Y1, HC + .01), (X1 + 1, Y0, HC + .01)], [[0, 1, 2, 3]], TRIM)
S.pipe([(1.5, Y0, 3.95), (1.5, Y1, 3.95)], .17, STEEL, seg=14); [S.cyl(.19, .05, (1.5, Y0 + .6 + k * 1.6, 3.95), STEEL, 'y', 14, bev=0) for k in range(9)]
# ================================================================ AISLES: gondolas along y, end caps facing the checkouts
S.group('aisles')
GX = [-5.1, -2.45, .2]
for gx in GX:
    for side in (-1, 1):
        # side bays are shelving turned a quarter: local x runs along the aisle
        with S.at(gx, 0, 0, rz=side * pi / 2):
            a, b = (4.5, 8.5) if side > 0 else (-8.5, -4.5)
            for k in range(4): x0 = a + k; bay(x0, x0 + 1.0, -.46, ZS, 1 if (k > 1 if side > 0 else k < 2) else 2, dep=.44)
    bay(gx - .5, gx + .5, 4.02, ZS, 2, dep=.44)                                                        # end cap
    slab(gx - .52, gx + .52, 4.0, 4.06, 1.98, 2.32, r.choice([RED, BLUE, ORG]), 'flrt'); disc(gx, 2.15, .13, .13, 3.998, YEL, 16)
for x, m in ((-6.6, BLUE), (-3.78, RED), (-1.12, GRN)):    # floor stacks of cartons at the aisle mouths
    for q in range(3): S.box((.5, .36, .3), (x + J(.02), 8.9 + J(.02), .15 + q * .305), r.choice([WOOD, m]), bev=.01, rot=(0, 0, J(.06)))
# ================================================================ DESSERT WALL (y 4.2) with the empty bay x 3..6.2, fridges on the back wall, freezers on the right
S.group('dessert')
bay(1.72, 2.94, 3.72, ZS, 2, dep=.46); bay(6.26, 7.6, 3.72, ZS, 2, dep=.46)
slab(2.94, 6.26, 4.24, 4.28, 0, 2.6, BACK, 'f'); slab(2.94, 6.26, 3.8, 4.24, 0, .02, BASE, 't'); slab(1.7, 7.62, 4.2, 4.32, 0, 3.05, CREAM, 'flrt')
slab(1.7, 7.62, 3.92, 4.2, 2.3, 2.92, BLUE, 'flrtu'); slab(1.68, 7.64, 3.9, 4.2, 2.24, 2.31, YEL, 'flrtu'); slab(1.68, 7.64, 3.9, 4.2, 2.9, 2.97, YEL, 'flrtu')
for k in range(12): S.sph(.045, (1.95 + k * .49, 3.89, 2.935), BULB, seg=8)
S.group('cold')
for k in range(9):    # dairy fridges
    x = -6.9 + k * 1.15
    if x > 1.6 and False: break
    slab(x, x + 1.13, 9.3, 9.95, 0, .16, DARK, 'f'); slab(x, x + 1.13, 9.9, 9.94, .16, 2.3, ICE, 'f'); slab(x, x + 1.13, 9.25, 9.95, 2.2, 2.6, WHITE, 'fu'); slab(x + .06, x + 1.07, 9.245, 9.25, 2.3, 2.5, r.choice([BLUE, TEAL]), 'f'); S.add([(x + .1, 9.3, 2.195), (x + .1, 9.42, 2.195), (x + 1.03, 9.42, 2.195), (x + 1.03, 9.3, 2.195)], [[0, 1, 2, 3]], BULB)
    for q in (0, 1.13): slab(x + q - .035, x + q + .035, 9.24, 9.9, 0, 2.2, STEEL, 'flr')
    for i, z in enumerate((.18, .66, 1.14, 1.62)):
        slab(x, x + 1.13, 9.42, 9.9, z - .02, z, STEEL, 'ftu'); c = [('w', 'b', 'b'), ('w', 'r', 'r'), ('y', 'w', 'g'), ('o', 'w', 'g'), ('w', 'g', 'g'), ('k', 'w', 'r')][(k + i) % 6]
        for j in range(9): item('bot' if (k + i) % 3 else 'box', x + .1 + j * .116, 9.44, z, .11, .34, c, 2, 1)
for k in range(5):    # chest freezers along the right wall
    y = -2.6 + k * 1.25
    with S.at(7.28, y, 0, rz=-pi / 2):
        S.box((1.2, .86, .74), (0, 0, .41), WHITE, bev=.03); slab(-.6, .6, -.436, -.43, .34, .52, [BLUE, TEAL, RED, BLUE, TEAL][k], 'f'); slab(-.6, .6, -.425, .42, 0, .05, DARK, 'f'); S.box((1.16, .06, .08), (0, -.4, .81), STEEL, bev=.012); slab(-.55, .55, -.34, .36, .7, .72, ICE, 't')
        for a in range(7):
            for b in range(3): S.box((.13, .2, .05), (-.46 + a * .155, -.22 + b * .24, .75 + r.random() * .03), P[r.choice('r o y g b lb w k t'.split())], bev=0, rot=(J(.3), J(.2), J(.3)))
with S.at(7.62, 0, 0, rz=-pi / 2): [(slab(-3.4 + .0 + k * 1.25, -2.2 + k * 1.25, -.16, 0, 1.4 + j * .38, 1.42 + j * .38, SHELF, 'ftu'), slab(-3.4 + k * 1.25, -2.2 + k * 1.25, -.17, -.16, 1.385 + j * .38, 1.425 + j * .38, YEL, 'f'), shelf_run(-3.38 + k * 1.25, -2.22 + k * 1.25, -.16, 1.42 + j * .38, .33, 1)) for k in range(6) for j in range(3)]
# ================================================================ CHECKOUTS: lane 1 at x 0 (live belt), lane 2 at x -3.2; the belt runs toward the camera
S.group('check')
def lane(cx, live, col):
    with S.at(cx, 0, 0):
        yb = 2.3; S.box((.8, yb + .55, .78), (0, (yb - .55) / 2, .43), col, bev=.02); slab(-.38, .38, -.52, yb - .02, 0, .06, DARK, 'flr'); slab(-.404, -.4, -.5, yb - .05, .52, .62, YEL, 'l'); slab(.4, .404, -.5, yb - .05, .52, .62, YEL, 'r'); slab(-.38, .38, -.554, -.55, .52, .62, YEL, 'f')
        for q in (-1, 1): S.box((.07, yb + .55, .075), (q * .37, (yb - .55) / 2, .855), STEEL, bev=.014)
        slab(-.335, .335, -.55, yb, .815, .83, BELT, 't')
        if not live:
            slab(-.33, .33, -.5, yb - .05, .83, .862, BELT, 'ft'); [slab(-.32, .32, -.4 + k * .3, -.385 + k * .3, .862, .864, BASE, 't') for k in range(9)]
            for k in range(9): item(r.choice(['box', 'tin', 'bag']), J(.18), .2 + k * .22, .864, .16, .2, r.choice(COMB), r.randrange(4), 2)
        S.box((.78, .62, .52), (0, -.87, .3), col, bev=.02); slab(-.36, .36, -1.15, -.58, .56, .572, STEEL, 't'); [S.box((.03, .62, .1), (q * .375, -.87, .6), STEEL, bev=.008) for q in (-1, 1)]; S.box((.78, .03, .1), (0, -1.165, .6), STEEL, bev=.008); slab(-.38, .38, -1.185, -1.182, .3, .4, YEL, 'f')
        # cashier's pod on the right
        S.box((.62, .5, .92), (.74, .62, .47), CREAM, bev=.02); S.box((.68, .56, .04), (.74, .62, .95), WOOD, bev=.012); slab(.45, 1.04, .365, .37, .52, .62, YEL, 'f'); slab(.45, 1.04, .366, .371, .1, .46, TEAL, 'f')
        S.box((.3, .3, .03), (.0, .62, .872), STEEL, bev=.006) if not live else None
        S.pipe([(1.5, 2.2, 0), (1.5, 2.2, 2.62)], .026, STEEL, seg=10); S.cyl(.12, .03, (1.5, 2.2, .015), STEEL); S.box((.34, .16, .4), (1.5, 2.2, 2.76), YEL if live else RED, bev=.03); slab(1.35, 1.65, 2.115, 2.12, 2.6, 2.92, WHITE, 'f')
lane(0, True, GRN); lane(-3.2, False, RED)
S.group('racks')
def rack(x, y, rz=0, w=.62):      # sweets by the tills
    with S.at(x, y, 0, rz=rz):
        for q in (-1, 1): slab(q * w / 2 - .015, q * w / 2 + .015, -.02, .3, 0, 1.24, TEAL, 'flrt')
        slab(-w / 2, w / 2, .28, .3, 0, 1.24, BACK, 'f'); S.box((w + .04, .06, .16), (0, .12, 1.3), RED, bev=.02)
        for j, z in enumerate((.1, .32, .54, .76, .98)):
            slab(-w / 2, w / 2, 0, .28, z - .02, z, SHELF, 'ft'); slab(-w / 2, w / 2, -.012, 0, z - .03, z + .045, YEL, 'ft')
            for k in range(6): c = COMB[(j * 5 + k // 2 * 3 + int(x * 7)) % 16]; item('box', -w / 2 + .055 + k * .102, .03, z, .092, .14, c, k // 2 % 4, 2); item('box', -w / 2 + .055 + k * .102, .13, z, .092, .17, c, k // 2 % 4, 1)
rack(-1.72, .55); rack(-1.72, 1.4, 0, .62); rack(-4.75, .7); rack(1.95, 1.2, -.35)
# ================================================================ FRUIT under the window
S.group('fruit')
FR = [mat('f_org', '#ff9420', var=.05, grime=.3), mat('f_app', '#dc2f2a', var=.08, grime=.3), mat('f_lem', '#ffd832', var=.05, grime=.3), mat('f_lime', '#6cc040', var=.06, grime=.3), mat('f_mel', '#5fa845', var=.1, grime=.3), mat('f_tom', '#ef4a2c', var=.06, grime=.3)]
for k in range(5):
    y = -2.2 + k * 1.35
    with S.at(-6.72, y, 0, rz=pi / 2):     # front (-y local) faces the shop (+x)
        S.box((1.24, .86, .5), (0, 0, .27), WOOD, bev=.02); [S.box((1.26, .02, .1), (0, -.435, .1 + q * .15), WOOD, bev=.006) for q in range(3)]
        for q in (-1, 1): S.box((.03, .9, .3), (q * .61, 0, .66), GRN, bev=.008, rot=(.25, 0, 0))
        S.box((1.24, .03, .16), (0, -.44, .56), GRN, bev=.008); R0 = .115 if k == 4 else .052; nx = int(1.16 / (R0 * 2)); ny = int(.8 / (R0 * 1.8))
        for a in range(nx):
            for b in range(ny):
                u = b / max(1, ny - 1); S.sph(R0 * r.uniform(.94, 1.05), (-.58 + R0 + a * R0 * 2.0 + (b % 2) * R0 * .6 - .01, -.37 + u * .72, .58 + u * .24 + R0 * .5 + J(.012)), FR[(k * 2 + (a > nx / 2)) % 6 if k < 4 else 4], seg=10, sc=(1, 1, .95))
# ================================================================ lights
world('#dfeeff', .55)
for x in (-5.8, -2.2, 1.4, 5.0):
    for y in (-2, .6, 3.2, 6.2, 8.8): area((x, y, HC - .12), (x, y, 0), 1.2, 36, '#fff6e6', 1.6)
area((-10.5, 0.5, 5.2), (-1, 1.5, .4), 6, 1500, '#ffe3b0')                       # sunny window
area((1, -8, 4.5), (0, 3, 1.2), 7, 520, '#fff4e4')                              # soft fill from the open side
VIEWS = {'wide': ((1.5, -9, 3.4), (0, 3, 1.5), 9), 'hook': ((.4, -4.2, 2.0), (0, 1, 1.5), 3.2), 'win': ((3.4, -2.2, 1.9), (-4, 1.6, 1.5), 7), 'wall': ((4.4, -2.6, 1.7), (4.6, 4, 1.3), 5.4), 'aisle': ((-1.1, -1.5, 1.8), (-1.1, 8, 1.3), 6)}
EYES = [(0, -4.4, 1.9), (.4, -7, 3.4), (-1.2, -3.2, 2.4), (3.4, -2.6, 1.8), (1.2, -5, 5 * .6), (5, -1.5, 1.6), (6.4, -2, 1.8), (3.0, 1.2, 1.5), (4.6, 1.6, 1.6), (-1.1, 2.2, 1.7), (-3.7, 2.4, 1.8), (2.2, -1, 3.6), (-3, -2.5, 1.8), (1.2, 3, 1.8)]
ATLAS = {'a': ['shell', 'ceil'], 'f': ['floor'], 'b': ['aisles'], 'c': ['dessert', 'cold'], 'd': ['check', 'racks', 'fruit']}
main(S, VIEWS, 'grocery1999', ATLAS, EYES)
