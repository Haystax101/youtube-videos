"""A big modern rugby ground on a bright day: mown grass, posts, two dugouts, ad boards, a packed two-tier bowl, truss roof, big screens.
Original set (episodes 048 and 049); the ground, sponsors and signs are invented. Blender axes: x = x, y = -z(three), z = y(three).

  BL/bin/python rugby_stadium.py -- preview OUT.png wide,ms 45 12   |   -- bake OUTDIR 4096 2048 40        (BL: see cpubake.py)
Atlases: a grass + lines, b stands + roof, c posts + dugouts + boards + kit + screens, e / f the crowd (one baked person per variant, seats in
crowd.json), n grass tufts (same trick)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset, cpubake
from bset import *
cpubake.fonts(); reset(); S = Set(); r = random.Random(23); pi = math.pi
_text = S.text; S.text = lambda *a, **k: _text(*a, **{'ext': 0, 'font': 'anton', **k})
def J(a): return r.uniform(-a, a)
def hang(fn, nu, nv, m, mids=None):
    """cloth whose lit side is the one you see (u mirrored against S.grid)"""
    S.grid(lambda u, v: fn(1 - u, v), nu, nv, m, (lambda u, v: mids(1 - u, v)) if mids else None)
SUN = Vector((-.5, -.62, .95)).normalized()            # toward the sun: front left high. Page: (-0.5, 0.95, 0.62)
# =============================================================== palette
WHITE = mat('white', '#fbfbf8', wear='#b8bcc6', wearamt=.2, var=.03, grime=.3); PALE = mat('pale', '#dfe6ee', wear='#f8fafc', var=.05, grime=.3); GREY = mat('grey', '#9aa6b4', wear='#d4dce4', var=.08); DGREY = mat('dgrey', '#55606e', wear='#9aa4b0', var=.1); BLACK = mat('black', '#23252d', wear='#5c606c', wearamt=.4)
CONC = mat('conc', '#c9ccd0', 'concrete', wear='#eceef0', wearamt=.4, var=.07); CONCD = mat('concd', '#8f98a6', 'concrete', var=.08); NAVY = mat('navy', '#16306e', wear='#5478c0', wearamt=.25, var=.06); NAVYD = mat('navyd', '#0f2150', var=.08, wear='#3a5a9a', wearamt=.2); BLUE = mat('blue', '#1c6fe0', wear='#9cc4f8', wearamt=.25, var=.05); SKYB = mat('skyb', '#58b4f4', var=.05)
RED = mat('red', '#e0302c', wear='#f8a898', wearamt=.25, var=.05); YEL = mat('yel', '#ffc91f', wear='#fff0a0', wearamt=.25, var=.05); ORA = mat('ora', '#ff7a1c', var=.05); GRN = mat('grn', '#12935a', wear='#8ad8b0', wearamt=.25, var=.05); TEAL = mat('teal', '#0fa3a0', var=.05); PUR = mat('pur', '#6a3fc0', var=.05); PINK = mat('pink', '#f04c8c', var=.05); LIME = mat('lime', '#b8e02c', var=.05)
STEEL = mat('steel', '#c6ced8', wear='#f4f6f8', var=.06); GLASS = mat('glass', '#8fcdee', var=.06, grime=.25); GLASSD = mat('glassd', '#3c6f9e', var=.12, grime=.2); GLASSL = mat('glassl', '#d6f0fc', var=.04, grime=.15); CREAMW = mat('creamw', '#f4ead0', var=.04, grime=.1); WARM = mat('warm', '#ffdf9a', var=.05, grime=.1); RUB = mat('rub', '#363a44', var=.12, wear='#5c626e', wearamt=.4); TRACK = mat('track', '#b9523c', 'concrete', var=.06, grime=.25)
INK = mat('ink', '#1a1b24', 'flat', grime=0); DARK = mat('dark', '#12131b', 'flat', grime=0); PAPER = mat('paper', '#fffbee', var=.03, grime=.15); PAINT = mat('paint', '#ffffff', 'concrete', grime=0, var=.035); SCR = mat('scr', '#0d1630', 'flat', grime=0); HIVIS = mat('hivis', '#d8f02a', 'cloth', grime=.2, var=.04); HIVO = mat('hivo', '#ff8a1e', 'cloth', grime=.2, var=.04)
CLW = mat('clw', '#fbfaf4', 'cloth', grime=.25, var=.04); CLR = mat('clr', '#e03230', 'cloth', grime=.25); CLB = mat('clb', '#1e6fdc', 'cloth', grime=.25); CLG = mat('clg', '#129a58', 'cloth', grime=.25); CLY = mat('cly', '#ffc928', 'cloth', grime=.25); CLN = mat('cln', '#1b2f6b', 'cloth', grime=.25)
BULB = mat('bulbc', '#f4faff', glow=2.4); BULBW = mat('bulb', '#fff0c4', glow=2.2)
def grass_mat(name, c1, c2, sw=3.0):
    """two greens in mown bands across x, with clumps, blades and a few worn patches"""
    m = mat(name, c1, var=.1, grime=0); nt = m.node_tree; N, L = nt.nodes, nt.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    def new(t, **k):
        n = N.new(t); [setattr(n, a, b) for a, b in k.items()]; return n
    tc = new('ShaderNodeAttribute', attribute_name='tc'); sep = new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Vector'], sep.inputs[0])
    def noise(sc, st, d=4, ro=.6):
        mp = new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = st; L.new(tc.outputs['Vector'], mp.inputs['Vector']); n = new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = d; n.inputs['Roughness'].default_value = ro; L.new(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
    def rng(v, a, b, c, d): n = new('ShaderNodeMapRange'); [setattr(n.inputs[i + 1], 'default_value', q) for i, q in enumerate((a, b, c, d))]; L.new(v, n.inputs[0]); return n.outputs[0]
    def M(op, a, b=0.0):
        n = new('ShaderNodeMath', operation=op); [L.new(v, n.inputs[i]) if not isinstance(v, (int, float)) else setattr(n.inputs[i], 'default_value', v) for i, v in enumerate((a, b))]; return n.outputs[0]
    def mix(f, a, b):
        n = new('ShaderNodeMix', data_type='RGBA'); L.new(f, n.inputs[0]); [L.new(v, n.inputs[i]) if not isinstance(v, tuple) else setattr(n.inputs[i], 'default_value', v) for i, v in ((6, a), (7, b))]; return n.outputs[2]
    x = M('ADD', sep.outputs[0], M('MULTIPLY', M('SUBTRACT', noise(1.4, (1, 1, 1), 3), .5), .16)); band = rng(M('PINGPONG', M('ADD', x, 60 + sw / 2), sw), sw / 2 - .05, sw / 2 + .05, 0, 1); out = mix(band, lin(c1), lin(c2))
    def shade(c, f): n = new('ShaderNodeVectorMath', operation='SCALE'); L.new(c, n.inputs[0]); L.new(f, n.inputs[3]); return n.outputs[0]
    out = shade(out, rng(noise(.8, (1, 1, 1), 3), .3, .7, .93, 1.07)); out = mix(rng(noise(1.1, (1, 1, 1), 6, .7), .6, .74, 0, .28), out, lin('#a9c65a')); out = shade(out, rng(noise(9, (1.6, 1, 1), 5, .75), .3, .7, .84, 1.16)); out = shade(out, rng(noise(34, (2.2, .5, 1), 3, .7), .32, .68, .8, 1.2))
    L.new(out, bs.inputs['Base Color']); return m
GRASS = grass_mat('grass', '#78c44c', '#4fa643')
def flat(v, f, m, tc=None): S.add(v, f, m, tc=np.array(tc if tc is not None else v, float)); b = S.g[S.cur]; b.tc[-1] = np.array(tc if tc is not None else v, float); b.rn[-1][:] = .5
# =============================================================== the line of the stand: a chain of straight fronts with cut corners
X0, X1, YB, CH, YN = -38.0, 24.0, 13.0, 4.0, -17.0
P = [Vector(p) for p in ((X0, YN), (X0, YB - CH), (X0 + CH, YB), (X1 - CH, YB), (X1, YB - CH), (X1, YN))]
SG = [(P[i], P[i + 1], (P[i + 1] - P[i]).normalized()) for i in range(5)]; NN = [Vector((-t.y, t.x)) for _, _, t in SG]        # outward normals
def off(j, d):
    """corner j of the front line, pushed out by d (mitred)"""
    if j == 0: return P[0] + NN[0] * d
    if j == 5: return P[5] + NN[4] * d
    a, b = NN[j - 1], NN[j]; m = (a + b).normalized(); return P[j] + m * (d / m.dot(a))
class Seg:
    def __init__(s, i, straight=False): s.i, s.n, s.t, s.st = i, NN[i], SG[i][2], straight
    def ends(s, d): return (P[s.i] + s.n * d, P[s.i + 1] + s.n * d) if s.st else (off(s.i, d), off(s.i + 1, d))
LOW = [Seg(i) for i in range(5)]; UP = [Seg(i, True) for i in (0, 2, 4)]
def sweep(segs, prof, m, mids=None, piece=3.0, down=False):
    """profile [(d, z)...] pulled along the fronts; faces look at the pitch (and up, or down)"""
    for sg in segs:
        e = [sg.ends(d) for d, _ in prof]; L_ = (e[0][1] - e[0][0]).length; n = max(1, round(L_ / piece))
        for i in range(n):
            V, F, tc, l = [], [], [], 0
            for k, (d, z) in enumerate(prof):
                l += math.dist(prof[k - 1], prof[k]) if k else 0
                for q in (i / n, (i + 1) / n): p = e[k][0].lerp(e[k][1], q); V.append((p.x, p.y, z)); tc.append(((p - P[sg.i]).dot(sg.t), l, 0))
            for k in range(len(prof) - 1):
                f = [2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2]; a, b, c = (Vector(V[f[q]]) for q in (0, 1, 2)); nn = (b - a).cross(c - a); want = Vector((-sg.n.x, -sg.n.y, -1.2 if down else 1.2)); F.append(f if nn.dot(want) > 0 else f[::-1])
            S.add(V, F, m, mids=mids, tc=np.array(tc))
def at(sg, u, d, z=0, turn=0):
    """local frame u metres along front sg (from its left end as seen from the pitch), d out: -y looks at the pitch"""
    p = P[sg.i] + sg.t * u + sg.n * d; return S.at(p.x, p.y, z, rz=math.atan2(-sg.n.x, sg.n.y) + turn)
flen = lambda sg: (P[sg.i + 1] - P[sg.i]).length
def spots(sg, d, pitch, pad=0):
    """evenly spaced u along the front at depth d"""
    a, b = sg.ends(d); u0, u1 = (a - P[sg.i]).dot(sg.t) + pad, (b - P[sg.i]).dot(sg.t) - pad; n = int((u1 - u0) / pitch); return [u0 + (u1 - u0) * (i + .5) / n for i in range(n)]
# =============================================================== GRASS and lines
S.group('grass')
xs = [X0 + i * 2 for i in range(int((X1 - X0) / 2) + 1)]; ys = [-22 + i * 2 for i in range(17)] + [11.6]
for a, b in zip(xs, xs[1:]):
    for c, d in zip(ys, ys[1:]):
        flat([(a, c, 0), (b, c, 0), (b, d, 0), (a, d, 0)], [[0, 1, 2, 3]], GRASS)
for sx, a, b in ((-1, X0 - 2, X0), (1, X1, X1 + 2)): flat([(a, -22, -.002), (b, -22, -.002), (b, 13, -.002), (a, 13, -.002)], [[0, 1, 2, 3]], CONC)
for i in range(31): a = X0 + i * 2; flat([(a, 11.6, 0), (a + 2, 11.6, 0), (a + 2, 13.0, 0), (a, 13.0, 0)], [[0, 1, 2, 3]], TRACK)
S.group('lines'); LW = .13
PAINTED = []
def line(x0, y0, x1, y1, w=LW, z=.004):
    PAINTED.append((min(x0, x1) - w / 2, max(x0, x1) + w / 2, min(y0, y1) - w / 2, max(y0, y1) + w / 2))
    z += .0018 if x0 == x1 else 0      # crossing lines must not share a plane
    a, b = Vector((x0, y0)), Vector((x1, y1)); L_ = (b - a).length; t = (b - a) / L_; q = Vector((-t.y, t.x)) * w / 2; n = max(1, math.ceil(L_ / 2.5))
    for i in range(n):
        c, d = a + t * L_ * i / n, a + t * L_ * (i + 1) / n; V = [(p.x, p.y, z) for p in (c - q, d - q, d + q, c + q)]; S.add(V, [[0, 1, 2, 3]], PAINT, tc=V)
TL, TR = -30.0, 16.0
for x in (TL, TR): line(x, -9, x, 9)
for x in (-7.0, 6.5, -20.5): line(x, -9, x, 9)
for x in (-34.5, 20.5): line(x, -9, x, 9)
for y in (-9, 9): line(-34.5, y, 20.5, y)
for x in (-1.0, -13.0): [line(x, y, x, y + .9) for y in [-8.5 + 1.8 * k for k in range(10)]]           # ten metre lines, dashed
for y in (-6.4, 6.4): [line(x, y, x + .9, y) for x in [-29 + 2.8 * k for k in range(16)]]
for x in (18.25, -32.25): S.text('MAUL\nFIELD', 2.15, (x, -.2, .0075), PAINT, rot=(0, 0, 0), line=.86)
# =============================================================== POSTS, flags
S.group('posts')
def hposts(x, sgn):
    for q in (-1, 1):
        y = q * 2.8; S.cyl(.062, 9.0, (x, y, 4.5), WHITE, seg=18, bev=.02); S.cyl(.075, .05, (x, y, 9.0), YEL, seg=14)
        S.lathe([(.0, 0), (.30, 0), (.31, .03), (.31, .42), (.31, .42), (.31, 1.5), (.31, 1.5), (.30, 1.9), (.27, 1.95), (.07, 1.96)], (x, y, .0), BLUE, 8, rot=(0, 0, pi / 8))
        for z, h, m in ((.42, .1, WHITE), (1.5, .1, WHITE), (.0, .12, NAVY)): S.lathe([(.318, z), (.318, z + h)], (x, y, 0), m, 8, rot=(0, 0, pi / 8))
        S.lathe([(.18, 2.0), (.18, 1.955)][::-1], (x, y, 0), NAVY, 8, rot=(0, 0, pi / 8))
        for a, rz in ((-1, -pi / 2), (1, pi / 2)):
            with S.at(x + a * .292, y, 0, rz=rz): S.text('MUD', .27, (0, -.004, 1.17), WHITE); S.text('PIES', .27, (0, -.004, .82), YEL)
        with S.at(x, y - .292, 0): S.text('MUD', .27, (0, -.004, 1.17), WHITE); S.text('PIES', .27, (0, -.004, .82), YEL)
        S.cyl(.09, .06, (x, y, 3.0), WHITE, seg=16)
    S.cyl(.052, 5.6, (x, 0, 3.0), WHITE, 'y', 16, bev=0)
hposts(TR, 1); hposts(TL, -1)
def flagpole(x, y, m, h=1.35):
    S.cyl(.022, h, (x, y, h / 2), WHITE, seg=10); S.sph(.032, (x, y, h), YEL, seg=10); S.cyl(.05, .04, (x, y, .02), RUB, seg=10)
    hang(lambda u, v: (x + .02 + u * .42, y + .035 * math.sin(u * 7 + v), h - .05 - v * .3 - .03 * u), 8, 4, m)
for x in (TL, TR): [flagpole(x, y, CLR) for y in (-9.12, 9.12)]
for x in (-20.5, -7, 6.5): flagpole(x, 9.7, CLY)
for x in (-34.5, 20.5): flagpole(x, 9.12, CLR)
# =============================================================== AD BOARDS (LED style panels all the way round)
S.group('boards')
def poly(Q, m, y=-.012): S.add([(x, y, z) for x, z in Q], [list(range(len(Q)))], m, tc=[(x, z, 0) for x, z in Q])
def oval(x, z, a, b, m, y=-.012, n=22, rot=0): poly([(x + a * math.cos(q) * math.cos(rot) - b * math.sin(q) * math.sin(rot), z + a * math.cos(q) * math.sin(rot) + b * math.sin(q) * math.cos(rot)) for q in [i * math.tau / n for i in range(n)]], m, y)
def ic_ball(m, m2):
    def f(x, z): oval(x, z, .3, .19, m, rot=.4); poly([(x - .16, z - .09), (x - .14, z - .12), (x + .17, z + .075), (x + .15, z + .105)], m2, -.016)
    return f
def ic_star(m): return lambda x, z: poly([(x + (.27 if i % 2 == 0 else .115) * math.sin(-i * pi / 5), z + (.27 if i % 2 == 0 else .115) * math.cos(i * pi / 5)) for i in range(10)], m)
def ic_bolt(m): return lambda x, z: poly([(x - .02, z - .29), (x + .19, z + .07), (x + .04, z + .05), (x + .1, z + .29), (x - .16, z - .05), (x - .0, z - .03)], m)
def ic_pie(m, m2):
    def f(x, z): oval(x, z + .02, .3, .13, m2); poly([(x - .3, z + .02), (x - .22, z - .2), (x + .22, z - .2), (x + .3, z + .02)], m); [poly([(x + q * .11 - .012, z + .02), (x + q * .11 + .012, z + .02), (x + q * .11 + .012, z + .1), (x + q * .11 - .012, z + .1)], m, -.017) for q in (-1, 0, 1)]
    return f
def ic_cup(m):
    def f(x, z): poly([(x - .15, z - .22), (x + .15, z - .22), (x + .21, z + .1), (x - .21, z + .1)], m); [poly([(x + d, z + .14), (x + d + .035, z + .14), (x + d + .06, z + .29), (x + d + .025, z + .29)], m) for d in (-.13, -.02, .09)]
    return f
ADS = [('MUDDY BOOT TEA', NAVY, WHITE, YEL, ic_cup(WHITE)), ('SCRUMPTIOUS PIES', YEL, NAVYD, RED, ic_pie(ORA, RED)), ('DROPKICK DOORS', RED, WHITE, YEL, ic_ball(WHITE, RED)), ('ZOOMFIZZ', TEAL, WHITE, YEL, ic_bolt(YEL)), ('BIG TACKLE BEDS', WHITE, BLUE, RED, ic_star(RED)), ('LINEOUT LADDERS', GRN, WHITE, YEL, ic_star(YEL)), ('KNOCK-ON WOOD', ORA, WHITE, NAVY, ic_ball(NAVY, WHITE)), ('SOGGY SOCK CO', PUR, WHITE, LIME, ic_bolt(LIME)), ('OVAL EGGS', SKYB, NAVYD, WHITE, ic_ball(WHITE, NAVY)), ('TRY JAM', PINK, WHITE, YEL, ic_star(WHITE))]
def adboard(k, w):
    t, bg, fg, ed, ic = ADS[k % len(ADS)]; h = .95; z = .1 + h / 2
    with S.at(0, 0, 0, rx=-.06):
        S.box((w - .04, .1, h), (0, .055, z), bg, bev=.012); S.box((w - .04, .016, .055), (0, -.0, .16), ed, bev=0); S.box((w - .04, .016, .055), (0, -.0, .1 + h - .06), ed, bev=0)
        n = len(t); sz = min(.62, (w - 1.7) / n * 2.15); S.text(t, sz, (0, -.012, z - .01), fg, sp=1.04); [ic(q * (w / 2 - .42), z) for q in (-1, 1)]
    for q in (-1, 1): S.box((.05, .5, .05), (q * (w / 2 - .3), .3, .05), DGREY, bev=0); S.pipe([(q * (w / 2 - .3), .5, .05), (q * (w / 2 - .3), .13, .85)], .018, DGREY, seg=6)
W_ = 4.05; k = 0
for i in range(14): 
    with S.at(-34.4 + i * W_ + W_ / 2, 11.75, 0): adboard(i, W_)
for i in range(6):
    with S.at(22.7, 9.2 - i * W_, 0, rz=-pi / 2): adboard(i * 3 + 2, W_)
    with S.at(-36.7, -11.05 + i * W_, 0, rz=pi / 2): adboard(i * 3 + 1, W_)
for x, y, a, q in ((21.7, 11.0, -pi / 4, 1), (-35.7, 11.0, pi / 4, 7)):
    with S.at(x, y, 0, rz=a): adboard(q, 2.7) if False else S.box((2.2, .1, .95), (0, 0, .57), NAVY, bev=.012); S.text('MAULFIELD', .5, (0, -.056, .57), WHITE)
# =============================================================== DUGOUTS (bench edge y 10.35, seat z .46)
S.group('dugout')
def dugout(x, main, dk, word):
    with S.at(x, 0, 0):
        w = 4.3; yb = 11.35; yf = 10.0
        S.box((w + .1, 1.55, .06), (0, 10.68, .03), RUB, bev=.01); S.box((w + .1, .05, .07), (0, 9.93, .035), YEL, bev=.01)
        S.box((w, .09, .82), (0, yb, .45), main, bev=.015); S.box((w, .05, 1.0), (0, yb + .0, 1.36), GLASS, bev=.01); [S.box((.05, .08, 1.0), (-w / 2 + k * w / 5, yb - .02, 1.36), WHITE, bev=.01) for k in range(6)]
        for q in (-1, 1):       # sloping side cheeks with a window
            S.prism([(0, 0), (.01, 0), (.01, 1), (0, 1)], 0, 0, main) if False else None
            V = [(q * w / 2, yb, 0), (q * w / 2, 10.35, 0), (q * w / 2, 10.05, 1.95), (q * w / 2, yb, 1.85)]; V2 = [(v[0] + q * .07, v[1], v[2]) for v in V]; F = [[0, 1, 2, 3], [7, 6, 5, 4], [1, 5, 6, 2], [0, 4, 5, 1], [2, 6, 7, 3], [3, 7, 4, 0]]; S.add(V + V2, F if q < 0 else [f[::-1] for f in F], main)
            for s_ in (-.006, .076): S.add([(q * w / 2 + q * s_, a, b) for a, b in ((yb - .12, .85), (10.4, .85), (10.27, 1.72), (yb - .12, 1.68))], [[0, 1, 2, 3] if q * s_ > 0 else [3, 2, 1, 0]], GLASSL)
        rf = [(yf - .12, 2.06), (10.45, 2.2), (yb + .08, 1.88)]       # folded roof
        for a, b in zip(rf, rf[1:]):
            V = [(-w / 2 - .12, a[0], a[1]), (w / 2 + .12, a[0], a[1]), (w / 2 + .12, b[0], b[1]), (-w / 2 - .12, b[0], b[1])]; V += [(p[0], p[1], p[2] - .07) for p in V]; S.add(V, [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [2, 6, 7, 3], [1, 5, 6, 2], [3, 7, 4, 0]], [WHITE, GLASSL], mids=[0, 1, 0, 0, 0, 0])
        S.box((w + .28, .07, .32), (0, yf - .14, 2.02), dk, bev=.02); S.text(word, .25, (0, yf - .18, 2.015), WHITE, sp=1.15); [S.box((.3, .02, .07), (q * (w / 2 - .3), yf - .185, 2.02), YEL, bev=0) for q in (-1, 1)]
        for k in range(5):      # moulded bucket seats
            u = -w / 2 + .52 + k * .815
            with S.at(u, 10.66, .06):
                S.box((.1, .3, .28), (0, .1, .15), DGREY, bev=.01); S.box((.62, .56, .1), (0, 0, .35), dk, bev=.04, seg=3); S.box((.5, .5, .06), (0, -.01, .405), main if main is not NAVY else RED, bev=.025, seg=3); S.box((.62, .1, .82), (0, .27, .78), dk, bev=.045, seg=3, rot=(-.1, 0, 0)); S.box((.46, .05, .62), (0, .215, .8), main if main is not NAVY else RED, bev=.02, seg=3, rot=(-.1, 0, 0)); S.box((.3, .06, .16), (0, .25, 1.2), dk, bev=.03, seg=3, rot=(-.1, 0, 0)); [S.box((.07, .5, .18), (q * .3, .02, .44), dk, bev=.03, seg=2) for q in (-1, 1)]
dugout(-4.0, NAVY, NAVYD, 'HOME'); dugout(4.0, BLUE, NAVY, 'AWAY')
S.group('kit')
def bottle(x, y, z, m=WHITE, cap=BLUE): S.cyl(.036, .17, (x, y, z + .085), m, seg=12, bev=.014); S.cyl(.022, .035, (x, y, z + .19), cap, seg=10); S.cyl(.009, .03, (x, y, z + .215), WHITE, seg=6)
def carrier(x, y, m, rz=0, n=(4, 2)):
    with S.at(x, y, 0, rz=rz):
        a, b = n; w, d = a * .1 + .04, b * .1 + .04; S.box((w, d, .02), (0, 0, .03), m, bev=.005); [S.box((w, .015, .11), (0, q * d / 2, .09), m, bev=.004) for q in (-1, 1)]; [S.box((.015, d, .11), (q * w / 2, 0, .09), m, bev=.004) for q in (-1, 1)]; S.pipe([(-w / 2, 0, .1), (-w / 2, 0, .36), (w / 2, 0, .36), (w / 2, 0, .1)], .011, m, seg=8, fil=.04); [bottle(-w / 2 + .07 + i * .1, -d / 2 + .07 + j * .1, .04, [WHITE, SKYB][(i + j) % 2], [BLUE, RED][i % 2]) for i in range(a) for j in range(b)]
def medbag(x, y, m, rz=0, s=1):
    with S.at(x, y, 0, rz=rz, sc=s):
        S.box((.62, .34, .32), (0, 0, .19), m, bev=.05, seg=3); S.box((.64, .36, .03), (0, 0, .25), BLACK, bev=.01); S.box((.44, .03, .18), (0, -.17, .15), m, bev=.012); S.cyl(.075, .012, (0, -.19, .15), WHITE, 'y', 20, bev=0); [S.box(q, (0, -.199, .15 + e), RED, bev=0) for q, e in (((.1, .006, .032), 0), ((.032, .006, .034), .033), ((.032, .006, .034), -.033))]; S.pipe([(-.16, -.05, .34), (-.14, -.05, .47), (.14, -.05, .47), (.16, -.05, .34)], .014, BLACK, seg=8); [S.box((.05, .355, .325), (q * .23, 0, .19), BLACK, bev=.01) for q in (-1, 1)]
def rball(x, y, z=.1, rz=0, m=WHITE, m2=BLUE, ry=0): 
    with S.at(x, y, z, rz=rz, ry=ry): S.sph(.1, (0, 0, 0), m, sc=(1.45, 1, 1), seg=20); [S.lathe([(.1 * math.cos(a) * 1.012, .145 * math.sin(a) * 1.012) for a in (s_ * .75, s_ * .95)][::s_], (0, 0, 0), m2, 20, rot=(0, pi / 2, 0)) for s_ in (-1, 1)]
def cone(x, y, m=ORA): S.lathe([(.13, 0), (.13, .012), (.045, .06), (.03, .06), (.03, .05)], (x, y, 0), m, 16)
medbag(-1.05, 10.3, RED, .15); medbag(7.0, 10.5, GRN, -.2, .92); carrier(.35, 10.1, YEL, .1); carrier(1.0, 10.45, BLUE, -.25); carrier(-6.75, 10.2, RED, .3); carrier(-7.5, 10.5, YEL, -.1, (3, 2))
with S.at(-.2, 10.95, 0): S.box((.9, .5, .46), (0, 0, .25), BLUE, bev=.04, seg=3); S.box((.94, .54, .1), (0, 0, .5), WHITE, bev=.03, seg=3); S.text('COLD BITS', .17, (0, -.256, .26), WHITE); [S.box((.03, .2, .05), (q * .47, 0, .33), DGREY, bev=.01) for q in (-1, 1)]
with S.at(1.15, 11.15, 0):      # tactics board on an easel
    [S.pipe([(q * .33, 0, 0), (q * .3, .05, 1.55)], .016, STEEL, seg=8) for q in (-1, 1)]; S.pipe([(0, .4, 0), (0, .06, 1.5)], .014, STEEL, seg=6); S.box((.9, .03, .72), (0, .01, 1.12), DGREY, bev=.012, rot=(-.04, 0, 0)); S.box((.82, .012, .64), (0, -.008, 1.12), PAPER, bev=0, rot=(-.04, 0, 0)); [S.box((.74, .004, .008), (0, -.02, z), GRN, bev=0) for z in (.92, 1.12, 1.32)]; [oval(-.28 + k * .14, 1.02 + .05 * (k % 2), .025, .025, [RED, BLUE][k % 2], -.024, 10) for k in range(5)]; [oval(-.22 + k * .13, 1.22 + .04 * (k % 2), .025, .025, [BLUE, RED][k % 2], -.024, 10) for k in range(4)]
for k, (x, y) in enumerate(((-1.75 + .0, 10.4), (-1.5, 10.62), (-1.35, 10.32))): rball(x, y, .1, r.uniform(0, 3), WHITE, [BLUE, RED, GRN][k])
with S.at(-8.6, 10.75, 0, rz=.1):       # net of match balls
    S.cyl(.33, .5, (0, 0, .26), NAVY, seg=20, bev=.03); S.text('BALLS', .2, (0, -.335, .28), WHITE); [rball(.17 * math.cos(a), .17 * math.sin(a), .56, a, WHITE, [BLUE, RED][int(a) % 2], .5) for a in (0, 1.6, 3.1, 4.7)]
for x, y in ((8.2, 10.2), (8.55, 10.35), (8.4, 10.6), (-10.2, 10.3)): cone(x, y)
[S.lathe([(.12, .012 * k), (.12, .012 * k + .008), (.04, .05 + .012 * k)], (9.1, 10.4, 0), [ORA, YEL, LIME][k % 3], 14) for k in range(7)]
def tvcam(x, y, rz):
    with S.at(x, y, 0, rz=rz):
        for a in (.5, 2.6, 4.7): S.pipe([(.42 * math.cos(a), .42 * math.sin(a), 0), (0, 0, 1.05)], .024, BLACK, seg=8); S.cyl(.04, .03, (.42 * math.cos(a), .42 * math.sin(a), .015), RUB, seg=10)
        S.cyl(.05, .2, (0, 0, 1.1), DGREY, seg=12); S.box((.3, .62, .34), (0, 0, 1.38), DGREY, bev=.03); S.box((.32, .3, .2), (0, .06, 1.62), BLACK, bev=.03); S.cyl(.12, .36, (0, -.45, 1.4), BLACK, 'y', 20); S.cyl(.155, .1, (0, -.66, 1.4), DGREY, 'y', 20, bev=.02); S.cyl(.12, .012, (0, -.712, 1.4), GLASSD, 'y', 20); S.box((.2, .012, .1), (.0, -.316, 1.25), RED, bev=0); S.pipe([(.12, .3, 1.3), (.2, .62, 1.18)], .014, STEEL, seg=6); S.pipe([(0, .3, 1.3), (.1, .5, .6), (.3, .6, .02), (1.6, .75, .02)], .018, BLACK, seg=6, fil=.2)
tvcam(10.6, 10.6, -.25); tvcam(-12.2, 10.6, .3)
for k, x in enumerate((13.2, 14.2, -15.3, -16.4)):      # photographers' stools, camera bags
    S.cyl(.17, .05, (x, 10.7, .42), BLACK, seg=16, bev=.015); [S.pipe([(x + .17 * math.cos(a), 10.7 + .17 * math.sin(a), 0), (x + .06 * math.cos(a), 10.7 + .06 * math.sin(a), .41)], .013, STEEL, seg=6) for a in (.3, 2.4, 4.5)]; S.box((.36, .22, .26), (x + .45, 10.85, .13), [BLACK, DGREY][k % 2], bev=.04, seg=2)
# =============================================================== STANDS
S.group('stand'); DR, ZR, N1, D0, Z0 = .82, .44, 13, .55, 1.15; UR, UZ, N2, U0, V0 = .82, .58, 11, 8.7, 10.1
dl = lambda i: D0 + i * DR; zl = lambda i: Z0 + i * ZR; du = lambda i: U0 + i * UR; zu = lambda i: V0 + i * UZ; DE = dl(N1) + .6
sweep(LOW, [(.1, 1.2), (.1, .0)], NAVY); sweep(LOW, [(.16, 1.3), (.04, 1.3), (.04, 1.16), (.1, 1.16)], WHITE); sweep(LOW, [(.085, .34), (.085, .22)], RED); sweep(LOW, [(D0, Z0), (.1, Z0)], CONC)
prof = [(DE + 1.0, zl(N1 - 1)), (dl(N1 - 1), zl(N1 - 1))]
for i in range(N1 - 1, 0, -1): prof += [(dl(i), zl(i - 1)), (dl(i - 1), zl(i - 1))]
sweep(LOW, prof, [CONC, CONCD], mids=[0] + [1, 0] * (N1 - 1))
prof = [(du(N2) + .3, zu(N2 - 1)), (du(N2 - 1), zu(N2 - 1))]
for i in range(N2 - 1, 0, -1): prof += [(du(i), zu(i - 1)), (du(i - 1), zu(i - 1))]
sweep(UP, prof, [CONC, CONCD], mids=[0] + [1, 0] * (N2 - 1))
# rail on the front wall, and between the wall panels: section numbers
for sg in LOW:
    a, b = sg.ends(.1); L_ = (b - a).length; n = max(2, round(L_ / 2.05))
    for i in range(n + 1): p = a.lerp(b, min(max(i / n, .004), .996)); S.cyl(.02, .62, (p.x, p.y, 1.6), STEEL, seg=8)
    for z in (1.62, 1.9): S.pipe([(*a, z), (*a.lerp(b, .5), z), (*b, z)], .022, STEEL, seg=8, fil=0)
# back of the lower tier: hospitality boxes behind glass, on every front; open walkway with a rail in the corners
ZT = zl(N1 - 1)
MID = [Seg(i, True) for i in (0, 2, 4)]
sweep(MID, [(DE - .2, V0 - .35), (DE - .2, ZT)], GLASSD); sweep(MID, [(DE - .26, ZT + .55), (DE - .26, ZT)], WHITE); sweep(MID, [(U0 + .15, V0 - .36), (DE - .1, V0 - .36)], PALE, down=True)
for sg in MID:
    n = round(flen(sg) / 1.55)
    for i in range(n + 1):
        with at(sg, flen(sg) * i / n, DE - .24): S.box((.09, .1, 2.9), (0, 0, ZT + 1.45), WHITE, bev=0)
        if i < n:       # lit rooms behind the glass: back wall, lamp row, somebody's table
            with at(sg, flen(sg) * (i + .5) / n, DE - .205): c = [WARM, WARM, GLASS, CREAMW][r.randrange(4)]; S.box((1.42, .008, 1.72), (0, 0, ZT + 1.6), c, bev=0); S.box((1.42, .01, .1), (0, -.006, ZT + 2.3), WHITE, bev=0); S.box((r.uniform(.4, .7), .01, .46), (J(.2), -.008, ZT + 1.86), [NAVY, RED, TEAL, BLUE][r.randrange(4)], bev=0); S.add([(-.62, -.02, ZT + .8), (-.44, -.02, ZT + .8), (.05, -.02, ZT + 2.46), (-.13, -.02, ZT + 2.46)], [[0, 1, 2, 3]], GLASSL)
CORN = [LOW[1], LOW[3]]
sweep(CORN, [(DE + 1.05, ZT + 1.1), (DE + 1.05, ZT)], NAVY); sweep(CORN, [(DE + 1.1, ZT + 1.2), (DE + .98, ZT + 1.2), (DE + .98, ZT + 1.08)], WHITE)
# fascia of the upper tier: ribbon board
sweep(UP, [(U0 - .16, V0 + .55), (U0 - .16, V0 - .42)], NAVYD); sweep(UP, [(U0 + .02, V0 + .66), (U0 - .2, V0 + .66), (U0 - .2, V0 + .54), (U0 - .16, V0 + .54)], WHITE); sweep(UP, [(U0 - .16, V0 - .36), (U0 - .22, V0 - .36), (U0 - .22, V0 - .5), (U0 + .1, V0 - .5)], RED)
S.group('signs'); RIB = [('MAULFIELD', WHITE), ('SCRUMPTIOUS PIES', YEL), ('MAKE SOME NOISE', WHITE), ('ZOOMFIZZ', LIME), ('MIND YOUR EARS', SKYB), ('MUDDY BOOT TEA', YEL)]
for sg in UP:
    L_ = flen(sg); n = round(L_ / 5.6)
    for i in range(n):
        t, m = RIB[(i + sg.i) % 6]
        with at(sg, L_ * (i + .5) / n, U0 - .172): S.text(t, .72, (0, -.004, V0 + .06), m, sp=1.06); [poly([(q * L_ / n / 2 + a, V0 + .36), (q * L_ / n / 2 + a - .14, V0 + .36), (q * L_ / n / 2 + a - .34, V0 - .25), (q * L_ / n / 2 + a - .2, V0 - .25)], [RED, YEL][k], -.006) for q in (-1,) for k, a in enumerate((.17, .47))]
S.group('stand')
for sg in UP:       # rail on the upper front; stepped cheek walls at the open ends
    n = round(flen(sg) / 2.0)
    for i in range(n + 1):
        with at(sg, min(max(flen(sg) * i / n, .05), flen(sg) - .05), U0 - .08): S.cyl(.02, .75, (0, 0, V0 + 1.0), STEEL, seg=8)
    with at(sg, 0, U0 - .08): S.pipe([(0, 0, V0 + 1.38), (flen(sg) / 2, 0, V0 + 1.38), (flen(sg), 0, V0 + 1.38)], .024, STEEL, seg=8, fil=0); S.pipe([(0, 0, V0 + 1.05), (flen(sg) / 2, 0, V0 + 1.05), (flen(sg), 0, V0 + 1.05)], .016, STEEL, seg=6, fil=0)
    for q, u in ((-1, 0), (1, flen(sg))):
        with at(sg, u, 0):
            pts = [(U0 - .2, V0 - .5), (U0 - .2, V0 + 1.0), (du(N2) + .3, zu(N2) + .9), (du(N2) + .3, V0 - 3.6), (DE, V0 - 3.6), (DE - .3, V0 - .5)]; V = [(0, d, z) for d, z in pts] + [(q * .3, d, z) for d, z in pts]; n6 = 6; F = [list(range(6)), [11, 10, 9, 8, 7, 6]] + [[(i + 1) % 6, i, 6 + i, 6 + (i + 1) % 6] for i in range(6)]
            S.add(V, F if q < 0 else [f[::-1] for f in F], [WHITE, NAVY], mids=[0, 0, 0, 1, 0, 0, 0, 0]); S.add([(q * .306, d, z) for d, z in ((U0 + .3, V0 - .1), (U0 + .3, V0 + .5), (du(N2), zu(N2) + .1), (du(N2), zu(N2) - .6))], [[0, 1, 2, 3] if q < 0 else [3, 2, 1, 0]], RED)
# aisles
AW = .62; AISLES = {}
def aisles(sg, upper):
    L_ = flen(sg); k = max(1, round(L_ / 9)); return [L_ * (i + .5) / k for i in range(k)] if L_ > 8 else [L_ / 2]
TUN = {}      # tunnel mouths in the lower tier: (front, u) covering rows 5..8
for sg in LOW:
    A = aisles(sg, 0); AISLES[('l', sg.i)] = A
    for u in A:
        for i in range(N1 - 1):
            with at(sg, u, dl(i), zl(i)): S.box((1.05, DR / 2, ZR / 2), (0, DR * .75, ZR / 4), CONC, bev=0); S.box((1.05, .06, .02), (0, DR / 2 + .03, ZR / 2 + .008), YEL, bev=0); S.box((1.05, .06, .02), (0, .03, .008), YEL, bev=0)
        with at(sg, u, 0): S.text(chr(65 + (sg.i * 5 + int(u / 9)) % 26), .55, (0, .094, .74), WHITE); [S.pipe([(q * .6, dl(j) + .1, zl(j)), (q * .6, dl(j) + .1, zl(j) + .95), (q * .6, dl(j + 2) + .1, zl(j + 2) + .95), (q * .6, dl(j + 2) + .1, zl(j + 2))], .02, STEEL, seg=6, fil=.08, arc=2) for q in (-1, 1) for j in (0, 3, 9)]
    if flen(sg) > 8: TUN[sg.i] = [(a + b) / 2 for a, b in zip(A, A[1:])][::2]
    for u in TUN.get(sg.i, []):
        with at(sg, u, dl(5), zl(4)):
            w = 2.3; h = 2.05; S.box((.16, 3.4, 2.7), (-w / 2, 1.5, 1.0), PALE, bev=.02); S.box((.16, 3.4, 2.7), (w / 2, 1.5, 1.0), PALE, bev=.02); S.box((w + .3, 3.3, .16), (0, 1.62, h + .24), PALE, bev=.02); S.box((w, .04, h), (0, 1.2, h / 2), DARK, bev=0); S.box((w - .16, 1.2, .04), (0, .6, .02), CONCD, bev=0)
            S.box((w + .32, .1, .42), (0, -.06, h + .23), GRN, bev=.015); S.text('WAY OUT', .33, (-.12, -.116, h + .23), WHITE, sp=1.08); poly([(.86, h + .13), (1.04, h + .23), (.86, h + .33)], WHITE, -.117); S.pipe([(-w / 2, 0, h + 1.2), (w / 2, 0, h + 1.2)], .022, STEEL, seg=6); [S.pipe([(q * w / 2, 0, h + .3), (q * w / 2, 0, h + 1.2)], .02, STEEL, seg=6) for q in (-1, 0, 1)]
for sg in UP:
    A = aisles(sg, 1); AISLES[('u', sg.i)] = A
    for u in A:
        for i in range(N2 - 1):
            with at(sg, u, du(i), zu(i)): S.box((1.05, DR / 2, UZ / 2), (0, DR * .75, UZ / 4), CONC, bev=0); S.box((1.05, .06, .02), (0, DR / 2 + .03, UZ / 2 + .008), YEL, bev=0); S.box((1.05, .06, .02), (0, .03, .008), YEL, bev=0)
# seats: a back and a cushion each, in big blocks of colour
S.group('seats'); SEATS = []; SP = .74
def blocked(sg, u, i, up):
    if any(abs(u - a) < AW + .28 for a in AISLES[('u' if up else 'l', sg.i)]): return True
    return not up and 5 <= i <= 8 and any(abs(u - a) < 1.62 for a in TUN.get(sg.i, []))
def rows(sg, up):
    for i in range(N2 if up else N1):
        d, z = (du(i), zu(i)) if up else (dl(i), zl(i))
        for k, u in enumerate(spots(sg, d + .5, SP, .32 if up else .05)):
            u += .37 * (i % 2) - .18
            if not blocked(sg, u, i, up): SEATS.append((sg, u, d + .5, z, i, up, k))
for sg in LOW: rows(sg, 0)
for sg in UP: rows(sg, 1)
for sg, u, d, z, i, up, k in SEATS:
    m = [BLUE, NAVY, RED][(int(u / 6.1) + (i // 5) + up) % 3]
    with at(sg, u, d, z): S.add([(-.29, .3, .46), (.29, .3, .46), (.27, .34, .9), (-.27, .34, .9), (-.29, -.12, .43), (.29, -.12, .43)], [[0, 1, 2, 3], [4, 5, 1, 0]], m)
# =============================================================== ROOF: white trusses reaching out over the fans, clear leading edge, floodlights
S.group('roof'); RB, RF, ZB_, ZF = du(N2) + .5, 3.2, zu(N2) + 4.4, zu(N2) + 5.6; ZW = zu(N2 - 1)
rz_ = lambda d: ZB_ + (ZF - ZB_) * (RB - d) / (RB - RF); RC_ = RF + 4.2
sweep(UP, [(du(N2) + .28, ZB_), (du(N2) + .28, ZW + 1.9)], NAVY); sweep(UP, [(du(N2) + .26, ZW + 2.0), (du(N2) + .26, ZW)], PALE); sweep(UP, [(du(N2) + .2, ZW + 2.1), (du(N2) + .2, ZW + 1.95)], RED)
sweep(UP, [(RB, rz_(RB) - .02), (RC_, rz_(RC_) - .02)], PALE, down=True); sweep(UP, [(RC_, rz_(RC_) - .02), (RF, rz_(RF) - .02)], GLASSL, down=True)
sweep(UP, [(RF, rz_(RF) + .5), (RF, rz_(RF) - .55)], NAVY); sweep(UP, [(RF + .1, rz_(RF) + .62), (RF - .06, rz_(RF) + .62), (RF - .06, rz_(RF) + .46)], WHITE); sweep(UP, [(RF - .0, rz_(RF) - .5), (RF - .06, rz_(RF) - .5), (RF - .06, rz_(RF) - .66)], RED)
sweep(UP, [(RF, rz_(RF) - .54), (RF + .6, rz_(RF) - .3)], NAVYD, down=True)
def bar(a, b, w, m): 
    """square bar"""
    a, b = Vector(a), Vector(b); d = b - a; L_ = d.length; q = d.to_track_quat('X', 'Z').to_matrix().to_4x4(); h = w / 2; V = [(x, y, z) for x in (0, L_) for y, z in ((-h, -h), (h, -h), (h, h), (-h, h))]; S.add(V, [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], m, Matrix.Translation(a) @ q)
for sg in UP:
    L_ = flen(sg); n = round(L_ / 4.6)
    for i in range(n + 1):
        with at(sg, min(max(L_ * i / n, .12), L_ - .12), 0):
            q = 7; D_ = lambda j: RF + (RB - RF) * j / q; dep = lambda j: .55 + 1.75 * (j / q); lo = lambda j: (0, D_(j), rz_(D_(j)) - dep(j)); hi = lambda j: (0, D_(j), rz_(D_(j)) - .12)
            for j in range(q): bar(lo(j), lo(j + 1), .17, WHITE); bar(hi(j), hi(j + 1), .14, WHITE); bar(lo(j) if j % 2 else hi(j), hi(j + 1) if j % 2 else lo(j + 1), .1, WHITE); bar(lo(j + 1), hi(j + 1), .08, WHITE)
            bar((0, RB - .1, ZW), (0, RB - .1, rz_(RB)), .26, WHITE); bar((0, RB - 2.6, ZW - .9), (0, RB - .1, ZB_ - 1.9), .13, WHITE) if False else None
        if i < n:
            for f_ in (.2, .5, .8):     # floodlight banks under the leading edge
                with at(sg, L_ * (i + f_) / n, RF + .85, rz_(RF) - .72):
                    if f_ == .5: S.box((1.7, .16, .62), (0, 0, 0), DGREY, bev=.02, rot=(.5, 0, 0)); 
                if f_ == .5:
                    with at(sg, L_ * (i + f_) / n, RF + .85, rz_(RF) - .72):
                        with S.at(0, 0, 0, rx=.5): [S.cyl(.12, .03, (-.6 + a * .3, -.085, b * .15), BULB, 'y', 10, bev=0) for a in range(5) for b in (-1, 1)]
    for d in (RC_, (RC_ + RB) / 2, RB - 1.5):
        with at(sg, 0, d): [bar((L_ * i / n, 0, rz_(d) - .16), (L_ * (i + 1) / n, 0, rz_(d) - .16), .16, STEEL) for i in range(n)]
S.group('signs')
for sg, ws in ((UP[1], ['MAULFIELD STADIUM', 'HOME OF THE BIG SHOVE', 'MAULFIELD STADIUM']), (UP[0], ['WEST STAND']), (UP[2], ['EAST STAND'])):
    for i, t in enumerate(ws):
        with at(sg, flen(sg) * (i + .5) / len(ws), RF - .012): S.text(t, .86, (0, -.004, rz_(RF) - .02), WHITE, sp=1.18)
for sg in UP:       # flags along the roof
    n = round(flen(sg) / 4.6)
    for i in range(n + 1):
        with at(sg, min(max(flen(sg) * i / n, .15), flen(sg) - .15), RF + .4):
            z = rz_(RF) + .5; S.cyl(.045, 3.0, (0, 0, z + 1.5), WHITE, seg=8); S.sph(.08, (0, 0, z + 3.05), YEL, seg=8); c = [[CLR], [CLW], [CLB], [CLG], [CLY]][(i + sg.i) % 5]; ph = r.uniform(0, 6)
            hang(lambda u, v: (.05 + u * 1.9, .16 * math.sin(u * 6 + ph) * u, z + 2.9 - v * 1.15 - .12 * u * u), 10, 3, c)
# ---- banners tied over the front wall and the upper rail
S.group('banners')
def bann(sg, u, d, z, w, h, t, m, fg, edge=None):
    with at(sg, u, d): hang(lambda a, b: ((a - .5) * w, -.03 - .03 * math.sin(a * 11 + u) * b, z - b * h + .02 * math.sin(a * 9)), 14, 4, [m, edge or m], lambda a, b: 1 if b > .75 or b < .25 else 0) ; S.text(t, h * .62, (0, -.085, z - h / 2), fg, sp=1.05)
for u, w, t, m, fg, e in ((7, 3.4, 'HEAVE!', CLG, CLW, None), (16.5, 4.2, 'UP THE MIDDLE', CLW, CLN, None), (34.5, 4.0, 'MIND THE GAP', CLB, CLW, None), (45, 3.6, 'MUM I AM HERE', CLY, CLN, None), (52, 2.6, 'SHOVE!', CLR, CLW, None)): bann(LOW[2], u, .03, 1.96, w, .74, t, m, fg, e)
for u, w, t, m, fg in ((5, 3.4, 'BIG SHOVERS', CLR, CLW), (14, 3.2, 'NICE BALL', CLW, CLB), (22, 3, 'OOF!', CLG, CLW)): bann(LOW[4], u, .03, 1.96, w, .74, t, m, fg); bann(LOW[0], u, .03, 1.96, w, .74, t, m, fg)
# =============================================================== CORNER TOWERS with the big screens (plates.js)
S.group('screens'); SCW, SCH, SCZ, SCD = 10.0, 5.625, 12.6, DE + 3.4
for sg in CORN:
    with at(sg, flen(sg) / 2, SCD):
        for q in (-1, 1):
            for y in (.55, 1.75): bar((q * 3.6, y, 0), (q * 3.6, y, SCZ + 4.0), .26, WHITE)
            for k in range(8): z = 1 + k * 1.9; bar((q * 3.6, .55, z), (q * 3.6, 1.75, z + 1.9), .11, WHITE); bar((q * 3.6, .55, z), (q * 3.6, 1.75, z), .11, WHITE)
        for k in range(6): a = -3.6 + k * 1.2; bar((a, .55, SCZ + 3.4 + .8 * (k % 2)), (a + 1.2, .55, SCZ + 3.4 + .8 * ((k + 1) % 2)), .11, WHITE)
        [bar((-3.6, .55, z), (3.6, .55, z), .2, WHITE) for z in (SCZ - 3.3, SCZ + 3.4, SCZ + 4.2)]
        S.box((SCW + .5, .5, SCH + .5), (0, .1, SCZ), NAVYD, bev=.06); [S.box((SCW + .56, .56, .14), (0, .1, SCZ + q * (SCH / 2 + .2)), WHITE, bev=.03) for q in (-1, 1)]; [S.box((.14, .56, SCH + .5), (q * (SCW / 2 + .2), .1, SCZ), WHITE, bev=.03) for q in (-1, 1)]; S.box((SCW, .02, SCH), (0, -.155, SCZ), SCR, bev=0)
        S.box((SCW + .56, .3, .95), (0, -.02, SCZ - SCH / 2 - .85), RED, bev=.03); S.text('MAULFIELD', .8, (0, -.175, SCZ - SCH / 2 - .85), WHITE, sp=1.3); S.box((4.6, .3, .95), (0, .2, SCZ + SCH / 2 + .85), YEL, bev=.03) if False else None
        with S.at(0, .3, SCZ + 4.3):     # floodlight mast head
            S.box((6.4, .3, 1.5), (0, 0, .75), DGREY, bev=.04); [S.cyl(.24, .05, (-2.75 + a * .61, -.17, .42 + b * .66), BULB, 'y', 14, bev=0) for a in range(10) for b in range(2)]
# trees and town roofs seen through the corner gaps
S.group('beyond'); LEAF = [mat('leaf%d' % i, c, 'concrete', grime=.2, var=.12) for i, c in enumerate(['#4fa344', '#3a8a48', '#7ab648'])]; WALLM = [mat('hw%d' % i, c, var=.06) for i, c in enumerate(['#d98a5a', '#e8d0a8', '#c96a4a', '#cfd8e0'])]; TILE = [mat('ht%d_' % i, c, var=.1) for i, c in enumerate(['#8a4a3c', '#5a6478', '#a8584a'])]
for cx, s_ in ((34, 1), (-48, -1)):
    for k in range(16):
        a = -1.0 + k * .16; rad = 26 + 5 * (k % 3); x, y = (24 if s_ > 0 else -38) + s_ * rad * math.cos(a), 6 + rad * math.sin(a) + 6; w = r.uniform(5, 7); h = r.uniform(6, 10)
        with S.at(x, y, 0, rz=-s_ * (pi / 2 - a)): S.box((w, 5, h), (0, 0, h / 2), WALLM[k % 4], bev=.05); V = [(-w / 2 - .3, -2.9, h), (w / 2 + .3, -2.9, h), (w / 2 + .3, 2.9, h), (-w / 2 - .3, 2.9, h), (-w / 2 - .3, 0, h + 2.4), (w / 2 + .3, 0, h + 2.4)]; S.add(V, [[0, 1, 5, 4], [2, 3, 4, 5], [1, 2, 5], [3, 0, 4]], TILE[k % 3]); [S.box((.9, .06, 1.2), (-w / 2 + 1.1 + j * 1.6, -2.52, h - 1.6), GLASSD, bev=0) for j in range(int((w - 1) / 1.6))]
        if k % 2: 
            with S.at(x - s_ * 4.5 * math.cos(a), y - 4.5 * math.sin(a), 0): [S.sph(r.uniform(1.3, 2.0), (J(1.2), J(1), 6.4 + j * 1.1 + J(.3)), LEAF[(k + j) % 3], sc=(1.1, 1.1, .85), seg=8) for j in range(4)]; S.cyl(.25, 6, (0, 0, 3), mat('bark', '#7a5236', 'wood'), seg=8)
# =============================================================== TUFTS of grass (atlas n): light band, dark band, white paint
TG = [mat('tg%d' % i, c, 'flat', grime=0) for i, c in enumerate(['#86cf5a', '#6fbc48', '#98d868', '#5bb04c', '#4a9c40', '#6abc58', '#ffffff', '#f0f4ec'])]
NT = 5
def tuft(kind):
    n = 9
    for k in range(n):
        a = r.uniform(0, math.tau); d = r.uniform(.0, .055); x, y = d * math.cos(a), d * math.sin(a); h = r.uniform(.022, .042); w = r.uniform(.0045, .008); b = r.uniform(-.5, .5); lx, ly = J(.022), J(.016); m = TG[{0: 0, 1: 3}.get(kind, 6) + (r.randrange(3) if kind < 2 else r.randrange(2))]
        c, s_ = math.cos(b) * w, math.sin(b) * w; S.add([(x - c, y - s_, 0), (x + c, y + s_, 0), (x + lx * .45 + c * .7, y + ly * .45 + s_ * .7, h * .62), (x + lx * .45 - c * .7, y + ly * .45 - s_ * .7, h * .62), (x + lx, y + ly, h)], [[0, 1, 2, 3], [3, 2, 4]], m)
for kind in range(3):
    for j in range(NT): S.group(f'v_n_{kind * NT + j:03d}'); tuft(kind)
# =============================================================== THE CROWD: pearly round heads, modern colours, both teams
HEADS = [mat('hd%d' % i, c, var=.012, grime=.1) for i, c in enumerate(['#fdf9f4', '#f8f4f6', '#fff8ee'])]
CO = [mat('co%d' % i, c, 'cloth', grime=.25, var=.035) for i, c in enumerate(['#e23b3b', '#2f7de0', '#1fa565', '#ffb92e', '#ff7f35', '#8a4fd0', '#14b0ae', '#98a4b8', '#ef5f97', '#2b3f78', '#6cc3f2', '#fdf3dc', '#3c4350', '#c4d838'])]
ENG, ENG2, ITA, ITA2 = mat('eng', '#fdfdfb', 'cloth', grime=.22, var=.03), mat('eng2', '#d8262c', 'cloth'), mat('ita', '#1f74e4', 'cloth', grime=.22, var=.03), mat('ita2', '#fdfdfb', 'cloth')
HR = [mat('hr%d' % i, c, 'flat', grime=.15) for i, c in enumerate(['#241c1c', '#5a3420', '#a8622c', '#e8b850', '#c4c2c6', '#b0441e', '#3a2a24'])]; TROU = [mat('tr%d' % i, c, 'cloth', grime=.2) for i, c in enumerate(['#34446e', '#4a5468', '#a88f6a', '#26282f'])]; TONG = mat('tong', '#f05a56', 'flat', grime=0); FOAM = [mat('fo%d' % i, c, var=.03, grime=.2) for i, c in enumerate(['#ffcf28', '#ff5a3c', '#2f8df0'])]
hx, hy, hz = .262, .18, .245
def fan(k, team, pose, hat, face, stand=0, special=None):
    """one person on a seat: feet on z 0, looks along -y"""
    seg = 16; fem = k % 5 in (1, 3); hd = HEADS[k % 3]; hr = HR[(k * 5 + k // 7) % 7]; z = 1.25 + J(.035) + stand; tilt = J(.1); sh = z - .3; b0 = .36 + stand * .85; w = r.uniform(.19, .215)
    co, tr = {'e': (ENG, ENG2), 'i': (ITA, ITA2)}.get(team, (CO[(k * 7 + k // 5) % len(CO)], CO[(k * 3 + 4) % len(CO)])); tr = CO[(k * 3 + 5) % len(CO)] if tr is co else tr
    if special == 'steward': co, tr = HIVIS, BLACK
    if special == 'photo': co, tr = HIVO, BLACK
    prof = [(w * .8, b0 - .1), (w * 1.06, b0 + .1), (w * 1.0, b0 + .28), (w * .9, sh - .06), (w * .55, sh + .04), (.07, sh + .1)]; S.lathe(prof, (0, .06, 0), co, 14, sc=(1, .78, 1))
    def band(z0, z1, m, o=.006):      # a stripe round the body
        def rad(q):
            for (a, x), (b, y) in zip(prof, prof[1:]):
                if x <= q <= y: return a + (b - a) * (q - x) / (y - x)
            return prof[-1][0]
        S.lathe([(rad(q) + o, q) for q in (z0, (z0 + z1) / 2, z1)], (0, .06, 0), m, 14, sc=(1, .78, 1))
    if special: band(sh - .3, sh - .24, WHITE); band(sh - .2, sh - .15, WHITE)
    elif team == 'e': band(sh - .15, sh - .105, ENG2)
    elif team == 'i': band(sh - .22, sh - .19, ITA2); band(sh - .15, sh - .12, ITA2)
    elif k % 4 == 0: [band(sh - .42 + j * .12, sh - .36 + j * .12, tr) for j in range(4)]
    elif k % 4 == 1: band(sh - .24, sh - .13, tr)
    elif k % 4 == 2: S.prism([(-.02, b0 + .02), (.02, b0 + .02), (.02, sh), (-.02, sh)], -.115, -.108, tr) if False else S.box((.028, .012, .34), (0, -.104, sh - .2), tr, bev=0, rot=(-.06, 0, 0))
    S.lathe([(.115, -.03), (.13, .0), (.12, .035), (.09, .05)], (0, .045, sh + .035), tr if team else tr, 14, sc=(1, .85, 1))     # collar
    tm = TROU[k % 4]
    for q in (-1, 1):
        if stand: S.pipe([(q * .09, .06, b0 + .05), (q * .1, .05, -.06)], .062, tm, seg=7)
        else: S.pipe([(q * .1, .02, .46), (q * .12, -.3, .5), (q * .12, -.32, -.06)], .07, tm, seg=7, fil=.08, arc=2)
    with S.at(0, 0, z, ry=tilt, rx=J(.06)):
        S.sph(1, (0, 0, 0), hd, sc=(hx, hy, hz), seg=20)
        def on(x, zz, o=.006): return (x, -hy * math.sqrt(max(.05, 1 - (x / hx) ** 2 - (zz / hz) ** 2)) - o, zz)
        def blob(x, zz, a, b, m, n=12, o=.006, rot=0): S.add([on(x + a * math.cos(i * math.tau / n), zz + b * math.sin(i * math.tau / n), o) for i in range(n)], [list(range(n))], m)
        gx = J(.03)
        if face == 'joy':      # eyes shut with laughter
            for q in (-1, 1): V = [on(gx + q * .085 + .034 * t, .012 + .026 * (1 - t * t) + o, .007) for t in (-1, -.5, 0, .5, 1) for o in (-.007, .007)]; S.add(V, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(4)], INK)
        else: [blob(gx + q * .085, .012, .023, .034, INK) for q in (-1, 1)]
        if face == 'smile': V = [on(gx + .066 * t, -.105 + .045 * t * t + o) for t in (-1, -.6, -.2, .2, .6, 1) for o in (-.008, .008)]; S.add(V, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(5)], INK)
        elif face in ('grin', 'joy'): S.add([on(gx + .08 * math.cos(a), -.07 + .085 * math.sin(a)) for a in [pi + i * pi / 9 for i in range(10)]], [list(range(10))], INK); S.add([on(gx + .066 * x, -.075 + zz, .011) for x, zz in ((-1, 0), (1, 0), (.93, -.022), (-.93, -.022))], [[3, 2, 1, 0]], WHITE); blob(gx, -.132, .036, .015, TONG, o=.011)
        elif face == 'o': blob(gx, -.11, .028, .037, INK)
        elif face == 'shout': blob(gx, -.11, .062, .055, INK); blob(gx, -.134, .038, .022, TONG, o=.011)
        else: V = [on(gx + .05 * t, -.105 + o) for t in (-1, 0, 1) for o in (-.007, .007)]; S.add(V, [[0, 2, 3, 1], [2, 4, 5, 3]], INK)
        bt = {'shout': -.5, 'o': .5, 'flat': -.2}.get(face, .25)
        for q in (-1, 1): Q = [on(gx + q * (.05 + .058 * t), .078 + .014 * math.sin(pi * t) - bt * .045 * (t - .5) + dz) for t in (0, .5, 1) for dz in (0, .014)]; S.add(Q, [[0, 2, 3, 1], [2, 4, 5, 3]] if q > 0 else [[1, 3, 2, 0], [3, 5, 4, 2]], hr if hr is not HR[4] else DGREY)
        if k % 9 == 4 and team:     # face paint: three stripes on both cheeks
            for q in (-1, 1): [blob(gx + q * .155 + (j - 1) * .024 * 1.0, -.05, .011, .034, ([CLR, WHITE, CLR] if team == 'e' else [CLG, WHITE, CLR])[j], 8, .005) for j in range(3)]
        if k % 8 == 6: [S.pipe([on(gx + q * .085 + .052 * math.cos(a), .01 + .05 * math.sin(a), .012) for a in [i * math.tau / 10 for i in range(10)]], .007, BLACK, seg=4, closed=True, fil=0) for q in (-1, 1)]; S.pipe([on(gx - .034, .015, .014), on(gx + .034, .015, .014)], .006, BLACK, seg=4)
        def cap(m, kk=1.06, tb=-.42, zs=1.03, up=.0): S.lathe([(math.cos(a), math.sin(a)) for a in [i * pi / 2 / 5 for i in range(6)]], (0, .012, .035 + up), m, 18, rot=(tb, 0, 0), sc=(hx * kk, hy * kk * 1.1, hz * zs * .9))
        hm = {'e': [ENG2, ENG, CO[9]], 'i': [ITA, CLG, CLR]}.get(team, [CO[(k * 11) % 14], CO[(k * 5 + 3) % 14], CO[k % 14]])[k % 3]; hm2 = CO[11] if hm is not CO[11] else CO[0]
        cap(hr)
        if fem: [S.sph(1, (q * hx * .95, .05, -.09), hr, sc=(.075, .1, .2), seg=10) for q in (-1, 1)]
        if hat == 'cap': S.lathe([(1.0, 0), (1.04, .06), (.9, .14), (.5, .185), (0, .195)], (0, .02, .095), hm, 18, sc=(.268, .225, 1), rot=(-.1, 0, 0)); S.lathe([(0, .0), (1, -.012), (1, .014), (0, .024)], (0, -.14, .1), hm, 14, sc=(.19, .16, 1), rot=(.2, 0, 0)); S.sph(.016, (0, .02, .29), hm2, seg=6)
        elif hat == 'bobble':
            S.lathe([(1.0, 0), (1.0, .07), (.86, .15), (.5, .22), (0, .245)], (0, .015, .085), hm, 18, sc=(.268, .2, 1), rot=(-.12, 0, 0)); S.lathe([(1.0, -.03), (1.09, .0), (1.09, .045), (1.0, .07)], (0, .015, .085), hm2, 18, sc=(.268, .2, 1), rot=(-.12, 0, 0)); S.lathe([(1.01, .085), (.955, .115)], (0, .015, .085), hm2, 18, sc=(.268, .2, 1), rot=(-.12, 0, 0)); S.sph(.068, (0, .045, .35), hm2, seg=10)
        elif hat == 'bucket': S.lathe([(1.28, -.03), (1.3, -.015), (1.02, .06), (.86, .2), (.6, .215), (0, .215)], (0, .02, .1), hm, 18, sc=(.258, .215, 1), rot=(-.1, 0, 0)); S.lathe([(1.035, .058), (.985, .095)], (0, .02, .1), hm2, 18, sc=(.258, .215, 1), rot=(-.1, 0, 0))
        elif hat == 'jester':
            S.lathe([(1.0, 0), (1.03, .07), (.7, .16), (0, .19)], (0, .015, .09), hm, 18, sc=(.266, .2, 1), rot=(-.1, 0, 0)); [S.pipe([(q * .1, .02, .22), (q * .24, .0, .4), (q * .4, -.02, .3)], .05, [hm, hm2][q > 0], seg=8, fil=.12) or S.sph(.045, (q * .41, -.02, .285), FOAM[0], seg=8) for q in (-1, 1)]
        elif hat == 'phones': S.pipe([(-.27, .02, .02), (-.25, .02, .24), (0, .02, .3), (.25, .02, .24), (.27, .02, .02)], .016, BLACK, seg=6, fil=.12); [S.sph(.06, (q * .272, .0, .0), BLACK, sc=(.6, 1, 1.2), seg=8) for q in (-1, 1)]
        elif hat == 'curls': [S.sph(.085, (.21 * math.cos(a), .03 + .05 * math.sin(a * 2), .12 + .13 * math.sin(a)), hr, seg=8) for a in [i * pi / 6 for i in range(7)]]
        elif hat == 'wig': [S.sph(.1, (.23 * math.cos(a), .04, .06 + .2 * math.sin(a)), [CLR, CLW, CLG][min(2, int((a + .3) / 1.25))] if team == 'i' else [CLR, CLW][i % 2] if team == 'e' else CO[8], seg=8) for i, a in enumerate([-.3 + i * (pi + .6) / 8 for i in range(9)])]
    def scarfm(j): return ({'e': [ENG2, ENG], 'i': [CLG, CLW, CLR]}.get(team, [co if j else tr, tr, hm2]))[j % (3 if team == 'i' else 2)]
    A = lambda q, e, h_, hand=True: (S.pipe([(q * w * .8, .05, sh - .03), e, h_], .045, co, seg=7, fil=.07, arc=2), hand and S.sph(.05, h_, hd, seg=8))
    if k % 3 == 0 and pose != 'scarf' and not special:      # striped scarf round the neck
        S.lathe([(.13, -.05), (.17, -.01), (.165, .045), (.11, .075)], (0, .035, sh + .035), scarfm(0), 16, sc=(1, .88, 1)); [S.box((.085, .03, .075), (.065, -.13 - .004 * j, sh - .04 - j * .073), scarfm(j + 1), bev=0, rot=(-.08, 0, .06)) for j in range(4)]
    P_ = pose
    if P_ == 'up': [A(q, (q * .36, .0, sh + .05), (q * .36 + J(.05), -.04, sh + .44 + J(.07))) for q in (-1, 1)]
    elif P_ == 'clap': [A(q, (q * .29, -.1, sh - .26), (q * .038, -.31, sh - .08)) for q in (-1, 1)]
    elif P_ == 'shout': [A(q, (q * .38, -.12, sh - .12), (q * .17, -.23, sh + .14)) for q in (-1, 1)]
    elif P_ == 'scarf':     # scarf stretched overhead
        [A(q, (q * .36, .0, sh + .1), (q * .42, -.05, sh + .55)) for q in (-1, 1)]; n = 11
        for j in range(n): x0, x1 = -.52 + j * 1.04 / n, -.52 + (j + 1) * 1.04 / n; g = lambda x: sh + .56 - .06 * (1 - (x / .52) ** 2); S.add([(x0, -.085, g(x0) - .15), (x1, -.085, g(x1) - .15), (x1, -.085, g(x1) + .03), (x0, -.085, g(x0) + .03)], [[0, 1, 2, 3]], scarfm(j) if team == 'i' or team == 'e' else [co, tr][j % 2])
    elif P_ == 'fold': [A(q, (q * .31, -.06, sh - .27), (-q * .09, -.23, sh - .2 - .02 * q), False) for q in (-1, 1)]
    elif P_ == 'head': [A(q, (q * .42, .0, sh + .16), (q * .2, -.1, sh + .5)) for q in (-1, 1)]     # hands on head
    else:
        A(-1, (-.3, -.03, sh - .3), (-.1, -.27, sh - .34))
        if P_ == 'one': A(1, (.38, .0, sh + .04), (.42, -.06, sh + .46))
        elif P_ == 'point': A(1, (.32, -.16, sh - .04), (.3, -.42, sh + .1))
        elif P_ == 'cup': A(1, (.3, -.08, sh - .28), (.15, -.3, sh - .1)); S.cyl(.042, .13, (.15, -.33, sh - .03), [WHITE, FOAM[1], FOAM[2]][k % 3], seg=10, bev=0, r2=.054); S.cyl(.05, .012, (.15, -.33, sh + .04), FOAM[0], seg=10, bev=0)
        elif P_ == 'pie': A(1, (.3, -.08, sh - .28), (.12, -.29, sh - .12)); S.cyl(.07, .05, (.1, -.33, sh - .06), HR[2], seg=12, bev=.01, r2=.085); S.cyl(.088, .016, (.1, -.33, sh - .03), FOAM[0], seg=12, bev=0)
        elif P_ == 'phone': A(1, (.32, -.1, sh - .1), (.17, -.33, sh + .1)); S.box((.09, .014, .17), (.16, -.36, sh + .17), BLACK, bev=.012, seg=1, rot=(.1, 0, 0))
        elif P_ == 'foam':
            c = [ENG2, FOAM[0], FOAM[2]][k % 3] if team != 'i' else FOAM[2]; A(1, (.38, .0, sh + .04), (.42, -.05, sh + .4)); 
            with S.at(.42, -.07, sh + .56, ry=J(.2)): S.box((.27, .09, .24), (0, 0, 0), c, bev=.04, seg=2); S.box((.095, .085, .36), (-.06, 0, .26), c, bev=.04, seg=2); [S.box((.075, .08, .1), (.02 + j * .075, 0, .13), c, bev=.03, seg=1) for j in range(2)]; S.box((.1, .08, .1), (.16, 0, -.03), c, bev=.035, seg=1); S.text('1', .19, (0, -.05, .0), WHITE)
        elif P_ in ('flag', 'cross', 'tri'):
            fx = .4 + J(.03); A(1, (.37, .0, sh + .02), (fx, -.06, sh + .4)); S.pipe([(fx, -.06, sh + .22), (fx + .03, -.07, sh + 1.12)], .013, HR[2], seg=5); u0 = fx + .03; Wf, Hf = .62, .4; zt = sh + 1.1; fl = lambda u, v, o=0: (u0 + u * Wf, -.075 - .045 * math.sin(u * 5.5) * u - o, zt - v * Hf - .05 * u)
            if P_ == 'tri': S.grid(lambda u, v: fl(u, 1 - v), 9, 2, [CLG, CLW, CLR], lambda u, v: min(2, int(u * 3)))
            elif P_ == 'cross': S.grid(lambda u, v: fl(u, 1 - v), 10, 5, [CLW, CLR], lambda u, v: 1 if .4 < u < .6 or .4 < v < .6 else 0)
            else: a, b = [(CLB, CLW), (CLR, CLW), (CLG, CLW), (CLY, CLN)][k % 4]; S.grid(lambda u, v: fl(u, 1 - v), 8, 3, [a, b], lambda u, v: 1 if .34 < v < .66 else 0)
        elif P_ == 'lens': A(1, (.3, -.12, sh - .1), (.12, -.3, sh + .12)); A(-1, (-.3, -.12, sh - .1), (-.1, -.42, sh + .1)); S.box((.22, .12, .16), (0, -.27, sh + .24), BLACK, bev=.02, seg=1); S.cyl(.065, .34, (0, -.48, sh + .24), DGREY, 'y', 12); S.cyl(.08, .05, (0, -.66, sh + .24), BLACK, 'y', 12)
        else: A(1, (.3, -.03, sh - .3), (.1, -.27, sh - .34))
# ---- 144 people: sitting or standing, dealt round so neighbours differ
NV = 72; KEYS = {'sit': [], 'stand': [], 'steward': [], 'photo': []}
POSE1 = ['lap', 'clap', 'cup', 'shout', 'one', 'pie', 'fold', 'phone', 'clap', 'point', 'lap', 'head']; POSE2 = ['up', 'scarf', 'tri', 'one', 'foam', 'up', 'shout', 'cross', 'scarf', 'flag', 'up', 'foam']; FACE = ['smile', 'shout', 'grin', 'o', 'joy', 'grin', 'smile', 'shout', 'flat', 'joy']; HAT = ['none', 'cap', 'none', 'bobble', 'none', 'bucket', 'none', 'cap', 'curls', 'none', 'bobble', 'wig', 'none', 'phones', 'none', 'jester', 'cap']
kk = 0
for a in 'ef':
    for v in range(NV):
        S.group(f'v_{a}_{v:03d}'); sp = 'steward' if v == NV - 1 else 'photo' if v == NV - 2 else None; st = kk % 5 in (0, 3); team = [None, 'e', 'i', None, 'e', None, 'i', None, 'e', 'i'][(kk * 3 + kk // 10) % 10]; pose = (POSE2 if st else POSE1)[(kk // 2 + kk // 12) % 12]
        if pose == 'tri': team = 'i'
        if pose == 'cross': team = 'e'
        if sp: fan(kk, None, 'fold' if sp == 'steward' else 'lens', 'cap', 'flat' if sp == 'steward' else 'smile', .0 if sp == 'photo' else .42, sp); KEYS[sp].append((a, v))
        else: fan(kk, team, pose, HAT[(kk * 5 + kk // 17) % 17], 'shout' if pose == 'shout' else 'o' if pose == 'head' else FACE[(kk * 3 + kk // 10) % 10], .42 if st else 0); KEYS['stand' if st else 'sit'].append((a, v))
        kk += 1
def crowd(O):
    """seat everybody; choose one well lit seat per variant as the one that is baked"""
    solid = cpubake.bvh_of([O[n] for n in ('roof', 'stand')]); fr = [Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * 6 + Vector((0, 0, .9)) for a in (-1.25, -.8, -.4, 0, .4, .8, 1.25) for e in (-.25, .1, .5)]
    for k, o in O.items():
        if k[:4] in ('v_e_', 'v_f_'): cpubake.cull([o], fr, quiet=True, big=9)
    print('PERSON faces', sum(len(o.data.polygons) for k, o in O.items() if k[:4] in ('v_e_', 'v_f_')) / (2 * NV), flush=True)
    PL, reps = [], {}; bag = {}; LITSEAT = set()
    def deal(kind, parity):
        q = bag.setdefault((kind, parity), [])
        if not q: q += [x for x in KEYS[kind] if x[0] == 'ef'[parity]]; r.shuffle(q)
        return q.pop()
    def tint(p):
        lit = solid.ray_cast(p, SUN)[0] is None; j = r.uniform(.95, 1.03); return (j, j, j) if lit else (.60 * j, .66 * j, .82 * j)
    for sg, u, d, z, i, up, k in SEATS:
        if r.random() > .975: continue
        kind = 'stand' if r.random() < (.36 if not up else .3) else 'sit'; a, v = deal(kind, (i + k) % 2); p = P[sg.i] + sg.t * (u + J(.03)) + sg.n * (d + J(.03)); aim = Vector((-6 if sg.i in (1, 2, 3) else p.x, -2 if sg.i in (1, 2, 3) else 0)); aim = Vector((0 + p.x * .55, -3)) - p; h = (-sg.n).lerp(aim.normalized(), .45).normalized()
        S1 = r.uniform(.95, 1.06); flip = r.random() < .5 and a + str(v) not in TXT; pz = Vector((p.x, p.y, z)); M = Matrix.Translation(pz) @ Euler((0, 0, math.atan2(h.x, -h.y) + J(.18))).to_matrix().to_4x4() @ Matrix.Diagonal((-S1 if flip else S1, S1, S1, 1)); t = tint(pz + Vector((0, 0, 1.3))); PL.append(dict(a=a, v=v, M=M, tint=t))
        if sg.i == 2 and not up and 0 <= i <= 8 and t[2] == t[0] and 6 < u < 50:
            LITSEAT.add(len(PL) - 1)
            if (a, v) not in reps and not flip: reps[(a, v)] = len(PL) - 1
    def one(kind, j, x, y, z, a=0.0): q = KEYS[kind][j % len(KEYS[kind])]; PL.append(dict(a=q[0], v=q[1], M=Matrix.Translation((x, y, z)) @ Euler((0, 0, a)).to_matrix().to_4x4(), tint=(1, 1, 1))); reps.setdefault(q, len(PL) - 1)
    for j, x in enumerate((13.2, 14.2, -15.3, -16.4)): one('photo', j, x, 10.66, 0, J(.3))
    for j, x in enumerate((-9.4, 9.8, -19.5, -27, 18.6)): one('steward', j, x, 12.35, 0, J(.2))
    miss = [q for kd in KEYS.values() for q in kd if q not in reps]; print('variants without a baked seat', miss, flush=True)
    used = set(reps.values()); free = [j for j, p in enumerate(PL) if j in LITSEAT and j not in used and p['M'].determinant() > 0]
    for q in miss:          # give each variant that never got a sunny seat one (somebody else moves out)
        kd = next(k for k, L in KEYS.items() if q in L); j = next(n for n in free if PL[n]['a'] == q[0] and (PL[n]['a'], PL[n]['v']) in KEYS[kd]); free.remove(j); PL[j]['v'] = q[1]; reps[q] = j
    for (a, v), j in reps.items(): PL[j]['tint'] = (1, 1, 1)
    # grass tufts, dense where characters stand, thin outwards; white ones on the paint
    def on_line(x, y, e): return any(a - e < x < b + e and c - e < y < d + e for a, b, c, d in PAINTED)
    rr = random.Random(4)
    for _ in range(26000):
        x, y = rr.gauss(0, 6.5), rr.gauss(-1, 4.4)
        if not (-17 < x < 21 and -13 < y < 9.9): continue
        ln = on_line(x, y, -.03)
        if not ln and on_line(x, y, .05): continue
        kind = 2 if ln else (0 if ((x + 60 + 1.5) % 6.0) < 1.5 or ((x + 60 + 1.5) % 6.0) > 4.5 else 1); v = kind * NT + rr.randrange(NT); s_ = rr.uniform(.8, 1.35); g = rr.uniform(.9, 1.08)
        PL.append(dict(a='n', v=v, M=Matrix.Translation((x, y, 0)) @ Euler((0, 0, rr.uniform(-.7, .7))).to_matrix().to_4x4() @ Matrix.Scale(s_, 4), tint=(g, g, g))); reps.setdefault(('n', v), len(PL) - 1) if abs(x) < 9 and -5 < y < 5 else None
    print('SEATED', sum(p['a'] != 'n' for p in PL), 'TUFTS', sum(p['a'] == 'n' for p in PL)); return PL, reps
TXT = {a + str(v) for v in range(NV) for a in 'ef' if S.g.get(f'v_{a}_{v:03d}') and any(m.name.startswith('fo') for m in S.g[f'v_{a}_{v:03d}'].mats)}
# =============================================================== LIGHT: clear sun, blue sky
l_ = bpy.data.lights.new('sun', 'SUN'); l_.energy = 4.1; l_.angle = .02; l_.color = lin('#fff3dc')[:3]; o_ = bpy.data.objects.new('sun', l_); o_.rotation_euler = SUN.to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o_)
world('#a9c8f4', .62)
def cam(tx, ty, tz, w, yaw, el, fov=38):      # the page's frame(): target in PAGE coordinates (x, y up, z)
    hf = 2 * math.atan(math.tan(math.radians(fov) / 2) * 1080 / 1920); d = w / 2 / math.tan(hf / 2); a, e = math.radians(yaw), math.radians(el); return ((tx + d * math.sin(a) * math.cos(e), -(tz + d * math.cos(a) * math.cos(e)), ty + d * math.sin(e)), (tx, -tz, ty), w)
for x in (-4, 4): area((x, 10.05, 1.8), (x, 11.0, .6), 3.8, 42, '#eaf4ff', .3); [setattr(q, 'visible_camera', False) for q in bpy.data.objects if q.type == 'LIGHT']      # bounce into the dugouts
def before(key):
    l_.angle, l_.energy = (.75, 5.0) if key in 'ef' else (.02, 4.1)      # softer light on faces packed shoulder to shoulder
VIEWS = {'wide': cam(0, 3, -2, 9, 0, 7), 'ms': cam(0, 1.2, 0, 3, 0, 5), 'right': cam(4, 2.5, -1, 7, -40, 8), 'left': cam(-4, 2.5, -1, 7, 45, 8), 'posts': cam(15, 2.6, 0, 7, -30, 4), 'dug': cam(4, 1.2, -10, 4.6, 8, 8), 'screen': cam(27, 11, -20.2, 13, -45, -6), 'high': cam(0, 0, 0, 9, 10, 25), 'crowd': cam(-6, 4.5, -16, 5, 5, 4), 'kit': cam(0, .5, -10.2, 3, 0, 14), 'ews': cam(-6, 6, -10, 16, -15, 4), 'grass': cam(0, .2, 0, 1.6, 0, 12)}
ATLAS = {'a': ['grass', 'lines'], 'b': ['stand', 'seats', 'roof', 'beyond'], 'c': ['posts', 'boards', 'dugout', 'kit', 'signs', 'banners', 'screens']}
EYES = [(x, y, z) for x in (-14, -5, 4, 12) for y in (-14, -6, 0) for z in (.6, 3, 8.5)] + [(2, 5, 1.2), (-2, 5, 1.2), (8, 6, 1.4), (-9, 6, 1.4), (12.5, 0, 1.5), (13, 6, 2), (12.5, -7, 2), (0, 8.2, .8), (4, 8, .7), (-4, 8, .7), (4, 9.2, 1.6), (-4, 9.2, 1.6), (8, -4, 6), (19.5, 0, 1.4), (19, -6, 2), (7, 9.5, 1), (-7, 9.5, 1)]
def weight(C):
    x, y, z = C.T; h = np.sqrt(np.maximum(0, np.abs(x - 1) - 9) ** 2 + np.maximum(0, np.maximum(y - 10.5, -6 - y)) ** 2 + np.maximum(0, z - 3) ** 2); w = np.clip(7.5 / (h + 4.5), .14, 1.5); return np.where(z < .02, w * 1.0, w)
cpubake.main(S, VIEWS, ATLAS, EYES, weight, {'a': 1, 'b': .75, 'c': 1, 'e': .5, 'f': .5, 'n': .125}, crowd, before)
