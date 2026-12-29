"""A 1904 open touring car (invented make, "Comet"): red coachwork, brass lamps and radiator, wooden wheels, tufted leather. Hero prop of episode 050.
It moves, so it is lit neutrally and baked in three pieces (env PART): car, wheel (axle at the origin, axis = three z, outer face toward three +z), bonnet (hinge line at the origin,
lid runs toward +x; rotate about three z to open). Nose three +x, y 0 = road. car1904.js puts them together.

  PART=all    blender -b -P car1904.py -- preview OUT.png q,side 40 8        PART=car|wheel|bonnet blender ... -- bake OUTDIR 2048 1024 32"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
import bset
from bset import *
import inspect
def cpu_denoise():
    """bset.denoise renders its compositor scene with EEVEE, which needs a GPU context; Cycles does it on the CPU"""
    q = inspect.getsource(bset.denoise); assert "'BLENDER_EEVEE'" in q; exec(q.replace("sc.render.engine = 'BLENDER_EEVEE'", "sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.compositor_device = 'CPU'"), bset.__dict__)
if sys.platform != 'darwin': cpu_denoise()
def keep_leather():
    """the valleys of the buttoned leather hide from most eye points: never drop leather faces"""
    q = inspect.getsource(bset.cull); assert 'if not ok: bad' in q; exec(q.replace('if not ok: bad', "if not ok and me.materials[p.material_index].name != 'lea': bad"), bset.__dict__)
keep_leather()
PART = os.environ.get('PART', 'all'); reset(); S = Set(); r = random.Random(4); pi = math.pi
def J(a): return r.uniform(-a, a)
def gloss(name, col, hi, lo, streak=0, k=1, **kw):
    """paint or brass with a painted-on reflection: light band where the surface tips toward the sky, dark where it tips toward the road, slanting glints on flat panels"""
    m = mat(name, col, **{'var': .03, 'grime': .35, **kw}); nt = m.node_tree; N, L = nt.nodes, nt.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); src = bs.inputs['Base Color'].links[0].from_socket
    g = N.new('ShaderNodeNewGeometry'); sn = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], sn.inputs[0]); sp = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], sp.inputs[0])
    def ramp(v, stops):
        q = N.new('ShaderNodeValToRGB'); e = q.color_ramp.elements
        while len(e) > 1: e.remove(e[0])
        e[0].position = stops[0][0]; e[0].color = (stops[0][1],) * 3 + (1,)
        for p, a in stops[1:]: x = e.new(p); x.color = (a, a, a, 1)
        L.new(v, q.inputs[0]); return q.outputs[0]
    def mx(f, a, col):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(f, x.inputs[0]); L.new(a, x.inputs[6]); x.inputs[7].default_value = lin(col); return x.outputs[2]
    h = N.new('ShaderNodeMapRange'); h.inputs[1].default_value = -1; h.inputs[2].default_value = 1; L.new(sn.outputs[2], h.inputs[0])     # normal z -1..1 -> 0..1
    src = mx(ramp(h.outputs[0], [(0, .75), (.3, .75), (.44, .45), (.485, 0), (1, 0)]), src, lo)
    src = mx(ramp(h.outputs[0], [(0, 0), (.62, 0), (.66, .25 * k), (.685, .3 * k), (.70, 1.0 * k), (.755, 1.0 * k), (.775, .22 * k), (.95, .06 * k), (1, .14 * k)]), src, hi)
    if streak:
        a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = -.6; L.new(sp.outputs[2], a.inputs[0]); L.new(sp.outputs[0], a.inputs[2]); b = N.new('ShaderNodeMath'); b.operation = 'MULTIPLY'; b.inputs[1].default_value = 1.45; L.new(a.outputs[0], b.inputs[0]); c = N.new('ShaderNodeMath'); c.operation = 'FRACT'; L.new(b.outputs[0], c.inputs[0])
        s = ramp(c.outputs[0], [(0, 0), (.30, 0), (.315, streak), (.42, streak), (.435, 0), (.47, 0), (.48, streak), (.50, streak), (.51, 0), (1, 0)])
        f = ramp(h.outputs[0], [(0, 0), (.44, 0), (.47, 1), (.56, 1), (.6, 0), (1, 0)]); mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; L.new(s, mm.inputs[0]); L.new(f, mm.inputs[1]); src = mx(mm.outputs[0], src, hi)
    L.new(src, bs.inputs['Base Color']); return m
RED = gloss('red', '#c20f1c', '#ff8672', '#570613', streak=.42); REDD = gloss('redd', '#8c0f1b', '#f0705f', '#470611'); BRASS = gloss('brass', '#e0a02c', '#fff6c8', '#80480f'); BRF = gloss('brf', '#e3a631', '#fff3bd', '#80480f', streak=.55)
WOOD = gloss('wood', '#c8803a', '#ffd9a0', '#6e3c18', k=.45, kind='wood', col2='#94571f'); DASH = mat('dash', '#8d4c22', 'wood', col2='#5e2e12'); BLACK = gloss('black', '#2b2932', '#9aa0b4', '#141318', k=.6); RUB = mat('rub', '#37343c', var=.1); IRON = gloss('iron', '#4d4a55', '#aab0c0', '#24222a', k=.6)
LEA = gloss('lea', '#c06a30', '#f3b070', '#6b3012', k=.42, kind='leather', var=.06, grime=.7); LEAD = mat('lead', '#7d3c18', 'leather'); CREAM = mat('cream', '#fbeecb', 'flat', grime=.1); TYRE = mat('tyre', '#efe3c8', var=.03, grime=.45); TREAD = mat('tread', '#cdbf9f', var=.04)
GLASS = mat('glass', '#d9ecf0', 'flat', grime=0); GLASS2 = mat('glass2', '#ffffff', 'flat', grime=0); AMB = mat('amb', '#ffb52e', 'flat', grime=0); CORE = mat('core', '#4a3a2a', var=.08); CELL = mat('cell', '#a87a2c', 'flat', grime=.2); FLOOR = mat('floor', '#a5713d', 'wood', col2='#7c4f26')
WICK = mat('wick', '#dca456', var=.08, grime=.75); WICKD = mat('wickd', '#a86f2e', var=.08); STRAP = mat('strap', '#5c2c14', 'leather'); ENG = gloss('eng', '#4d8a74', '#c8ecd8', '#22463a', k=.5); COP = gloss('cop', '#d06a38', '#ffd0a8', '#6d2c12'); STEEL = gloss('steel', '#b9c0c8', '#ffffff', '#5a606a'); CLB = mat('clb', '#2e5da8', 'cloth'); CLW = mat('clw', '#f8f1df', 'cloth'); INK = mat('ink', '#26222b', 'flat', grime=0)
WR, WX0, WX1, WY = .42, 1.17, -1.13, .74       # wheel radius, front and rear axle x, half track
HG = (.62, 1.155)                                # bonnet hinge x, z

def tuft(fn, nrm, nu, nv, cu, cv, depth, m=None):
    """buttoned leather over fn(u, v): cu x cv diamonds, nrm(u, v) -> outward"""
    def f(u, v):
        a, b = u * cu, v * cv; h = abs(math.sin(pi * (a + b) / 1) * math.sin(pi * (a - b) / 1)) ** .42; e = min(1, 9 * min(v, 1 - v)) ** .5; n = nrm(u, v); p = fn(u, v); k = depth * (h * e + .0)
        return tuple(p[i] + n[i] * k for i in range(3))
    S.grid(f, nu, nv, m or LEA)
    for i in range(cu * 2 + 1):
        for j in range(cv * 2 + 1):
            if (i + j) % 2 == 0 and 0 < j < cv * 2: u, v = i / 2 / cu, j / 2 / cv; p = fn(u, v); n = nrm(u, v); S.sph(.011, tuple(p[q] + n[q] * .010 for q in range(3)), LEAD, seg=8)

def tubpath(xf, xb, hw, rad):
    """plan of a seat tub, open to the front: near side front end -> round the back -> far side; returns P(u) -> (x, y), outward normal, and the back-ness 0..1"""
    L1 = (xf - xb) - rad; La = rad * pi / 2; L2 = 2 * (hw - rad); T = 2 * L1 + 2 * La + L2
    def P(u):
        s = u * T
        if s < L1: return (xf - s, -hw), (0, -1)
        s -= L1
        if s < La: a = s / rad; return (xb + rad - rad * math.sin(a), -hw + rad - rad * math.cos(a)), (-math.sin(a), -math.cos(a))
        s -= La
        if s < L2: return (xb, -hw + rad + s), (-1, 0)
        s -= L2
        if s < La: a = s / rad; return (xb + rad - rad * math.cos(a), hw - rad + rad * math.sin(a)), (-math.cos(a), math.sin(a))
        s -= La; return (xb + rad + s, hw), (0, 1)
    return P, T

def tub(xf, xb, hw, rad, z0, zl, zh, xr0, xr1, belly=.05, th=.05, cu=9, cv=2, zs=.9):
    """coachwork tub with a high buttoned back: zl side height, zh back height, the rail climbs between x xr0 and xr1"""
    P, T = tubpath(xf, xb, hw, rad)
    def top(x): t = min(1, max(0, (xr0 - x) / (xr0 - xr1))); return zl + (zh - zl) * t * t * (3 - 2 * t)
    def off(v): return -.085 * (1 - v) ** 2.2 + belly * math.sin(pi * min(1, v * 1.15)) * .6 + .035 * v ** 3
    def out(u, v, d=0):
        (x, y), n = P(u); o = off(v) + d; return (x + n[0] * o, y + n[1] * o, z0 + (top(x) - z0) * v)
    S.grid(lambda u, v: out(1 - u, v), 110, 14, RED)
    for v, w in ((.60, .006), (.655, .003)): S.pipe([out(i / 90, v, .001) for i in range(91)], w, CREAM, seg=5, fil=0)       # coach lines
    inn = lambda u, v: (lambda q: (q[0], q[1], zs + (q[2] - zs) * v))((lambda pn, z1: (pn[0][0] - pn[1][0] * (th - .012), pn[0][1] - pn[1][1] * (th - .012), z1))(P(u), top(P(u)[0][0])))
    tuft(inn, lambda u, v: (-P(u)[1][0], -P(u)[1][1], 0), 132, 20, cu, cv, .042)
    S.grid(lambda u, v: (lambda pn: (pn[0][0] - pn[1][0] * (th - .012), pn[0][1] - pn[1][1] * (th - .012), z0 + (zs + .02 - z0) * v))(P(u)), 60, 1, LEAD)
    S.pipe([(lambda q: (q[0], q[1], q[2] + .0))((lambda pn: (pn[0][0] - pn[1][0] * .004, pn[0][1] - pn[1][1] * .004, top(pn[0][0]) + .005))(P(i / 100))) for i in range(101)], .037, LEA, seg=10, fil=0)
    S.pipe([out(i / 100, .945, .004) for i in range(101)], .009, BRASS, seg=6, fil=0)
    for u in (0, 1):     # front ends of the walls
        (x, y), n = P(u); sg = n[1]; pts = [out(u, v) for v in [i / 10 for i in range(11)]]; V = pts + [(x, y - sg * (th - .01), q[2]) for q in pts]; F = [[i, i + 1, 12 + i, 11 + i] for i in range(10)]; S.add([(a + .001, b, c) for a, b, c in V], F if sg > 0 else [f[::-1] for f in F], RED)
        S.sph(.04, (x, y - sg * .004, top(x) + .005), LEA, seg=10); S.pipe([(x + .004, out(u, i / 10)[1] - sg * .012, out(u, i / 10)[2]) for i in range(11)], .01, BRASS, seg=6, fil=0)
    return P, top, out

def cushion(x0, x1, hw, z, h, cu, cv):
    fr_ = LEA; S.box((x1 - x0, 2 * hw, h), ((x0 + x1) / 2, 0, z - h / 2), fr_, bev=.045, seg=4)
    tuft(lambda u, v: (x1 - .03 - (x1 - x0 - .06) * (1 - u) if False else x0 + .03 + (x1 - x0 - .06) * u, -hw + .03 + (2 * hw - .06) * v, z - .012), lambda u, v: (0, 0, 1), 40, 100, cu, cv, .045); S.pipe([(x1 - .003, -hw + .03, z - .035), (x1 - .003, hw - .03, z - .035)], .008, LEAD, seg=6); S.pipe([(x1 - .003, -hw + .03, z - h + .02), (x1 - .003, hw - .03, z - h + .02)], .008, LEAD, seg=6)

def fender(pts, y0, y1, m=RED):
    """mudguard: a crowned strip along pts [(x, z)] with a rolled edge"""
    P = [Vector((a, b)) for a, b in pts]; D = [0]; [D.append(D[-1] + (P[i] - P[i - 1]).length) for i in range(1, len(P))]
    def at(t):
        s = t * D[-1]; i = next((i for i in range(1, len(D)) if D[i] >= s - 1e-9), len(D) - 1); k = (s - D[i - 1]) / (D[i] - D[i - 1]); return P[i - 1].lerp(P[i], k)
    def f(t, v, up=0):
        p = at(t); d = (at(min(1, t + .01)) - at(max(0, t - .01))).normalized(); n = Vector((-d.y, d.x)); n = n if n.y > 0 or abs(n.y) < .02 and n.x > 0 else -n; o = .038 * (1 - (2 * v - 1) ** 2) + up; return (p.x + n.x * o, y0 + (y1 - y0) * v, p.y + n.y * o)
    rev = P[0].x > P[-1].x
    S.grid((lambda u, v: f(1 - u, v)) if rev else f, 40, 10, m); S.grid((lambda u, v: f(u, v, -.022)) if rev else (lambda u, v: f(1 - u, v, -.022)), 40, 10, BLACK)
    for v in (0, 1): S.pipe([f(i / 40, v) for i in range(41)], .012, BRASS, seg=6, fil=0)

def lamp(x, y, z, sc, m=BRASS):
    """acetylene headlamp looking along +x"""
    with S.at(x, y, z, sc=sc):
        R90 = (0, pi / 2, 0)
        S.lathe([(0, -.17), (.035, -.165), (.05, -.13), (.075, -.12), (.10, -.07), (.125, .0), (.13, .05), (.15, .06), (.156, .08), (.15, .10), (.132, .102), (.128, .085)], (0, 0, 0), m, 30, R90); S.lathe([(.13, .088), (.09, .098), (.0, .104)], (0, 0, 0), GLASS, 30, R90)
        S.lathe([(.032, .104), (.018, .113), (0, .115)], (0, 0, 0), AMB, 18, R90); S.lathe([(.066, .101), (.066, .1035), (.060, .1045), (.060, .1015)], (0, 0, 0), m, 28, R90)
        for a in range(10): c, s_ = math.cos(a * math.tau / 10), math.sin(a * math.tau / 10); S.pipe([(.1035, .068 * c, .068 * s_), (.0935, .124 * c, .124 * s_)], .0028, m, seg=4)
        for y0, w in ((-.075, .030), (-.028, .012)): S.add([(.1165, y0 - .045, -.055), (.1165, y0 - .045 + w, -.055), (.1165, y0 + .035 + w, .07), (.1165, y0 + .035, .07)], [[0, 1, 2, 3]], GLASS2)
        S.cyl(.05, .07, (-.03, 0, .15), m, seg=18, bev=.01); S.lathe([(.062, 0), (.066, .012), (.04, .05), (.02, .055), (.018, .07), (0, .075)], (-.03, 0, .185), m, 18); S.pipe([(-.03, -.09, .11), (-.03, -.085, .25), (-.03, 0, .30), (-.03, .085, .25), (-.03, .09, .11)], .008, m, seg=6, fil=.07)

# ================================================================= the car
def chassis():
    S.group('body')
    for q in (-1, 1):
        S.box((3.1, .06, .1), (-.02, q * .36, .53), IRON, bev=.012); S.pipe([(1.5, q * .36, .53), (1.66, q * .36, .50), (1.72, q * .36, .42)], .03, IRON, fil=.06, seg=8)
        for x in (WX0, WX1):     # leaf springs
            for k in range(4): L = .40 - k * .08; S.pipe([(x - L, q * .46, .52 - k * .022), (x, q * .46, .475 - k * .026), (x + L, q * .46, .52 - k * .022)], .014, STEEL if k % 2 else IRON, fil=.3, seg=6)
            for e in (-1, 1): S.cyl(.028, .07, (x + e * .4, q * .46, .52), BRASS, 'y', 12); S.box((.03, .03, .1), (x + e * .4, q * .42, .53), IRON, bev=.004)
    for x in (WX0, WX1): S.cyl(.028, 2 * WY - .12, (x, 0, WR), IRON, 'y', 12); S.cyl(.055, .1, (x, WY - .1, WR), IRON, 'y', 14); S.cyl(.055, .1, (x, -WY + .1, WR), IRON, 'y', 14)
    S.sph(.13, (WX1, 0, WR), IRON, sc=(1, .8, 1)); S.cyl(.03, 1.5, (-.4, 0, WR + .03), IRON, 'x', 10); S.box((.5, .3, .2), (.2, 0, .44), IRON, bev=.04)
    S.pipe([(1.0, -.25, .45), (.6, -.3, .38), (-1.2, -.3, .36), (-1.62, -.3, .34)], .026, STEEL, fil=.15, seg=10); S.cyl(.065, .5, (-.75, -.3, .37), STEEL, 'x', 16, bev=.02); S.cyl(.034, .03, (-1.61, -.3, .34), BLACK, 'x', 12)
    # crank handle
    S.cyl(.022, .22, (1.62, 0, .46), STEEL, 'x', 10); S.pipe([(1.72, 0, .46), (1.72, 0, .30), (1.80, 0, .30)], .014, STEEL, fil=.03, seg=8); S.cyl(.022, .09, (1.80, 0, .30), WOOD, 'x', 12, bev=.008); S.cyl(.03, 1.0, (1.6, 0, .50), IRON, 'y', 10)
    # running boards with a tool chest and a spare can
    for q in (-1, 1):
        S.box((1.42, .30, .035), (.02, q * .745, .40), BLACK, bev=.01); S.box((1.44, .02, .05), (.02, q * .90, .40), BRF, bev=.008); [S.box((1.36, .012, .012), (.02, q * (.64 + k * .035), .421), RUB, bev=.004, seg=1) for k in range(8)]
        for x in (-.5, 0, .5): S.pipe([(x, q * .36, .5), (x, q * .6, .39), (x, q * .8, .378)], .014, IRON, fil=.05, seg=6)
        S.box((1.5, .02, .2), (.02, q * .585, .52), REDD, bev=.006)
    with S.at(-.30, -.735, .42):        # wicker hamper strapped to the running board (near side)
        wicker(.44, .22, .23)
    with S.at(.34, .735, .42): S.box((.46, .2, .2), (0, 0, .1), DASH, bev=.012); [S.box((.03, .21, .21), (a, 0, .1), BRF, bev=.004) for a in (-.17, .17)]
    for q in (-1, 1):
        y0, y1 = (.62, .90) if q > 0 else (-.90, -.62); R1 = WR + .085
        a = [(WX0 + R1 * math.cos(t) * (1.02), WR + R1 * math.sin(t)) for t in [math.radians(28 + 118 * i / 14) for i in range(15)]]; a = a + [(.71, .42), (.66, .405)]; fender(a, y0, y1)
        b = [(WX1 + R1 * math.cos(t) * (1.02), WR + R1 * math.sin(t)) for t in [math.radians(34 + 132 * i / 15) for i in range(16)]]; b = [(-.64, .405), (-.67, .45)] + b; fender(b, y0, y1)
        for x, x2 in ((WX0, .06), (WX1, -.02)): S.pipe([(x + x2, q * .4, .56), (x + x2, q * .60, .93 if x > 0 else .93), (x + x2, q * .74, .955)], .012, BRASS, fil=.05, seg=6)

def wicker(w, d, h):
    n = 6
    for i in range(n):
        z = h * (i + .5) / n; k = .9 + .1 * i / n
        for sx, sy, lx, ly, rot in ((0, -1, w, .03, 0), (0, 1, w, .03, 0), (1, 0, .03, d, 0), (-1, 0, .03, d, 0)):
            c = max(1, round((lx if sy else ly) / .045))
            for j in range(c):
                p = (j + .5) / c - .5; o = .006 if (i + j) % 2 else -.004
                if sy: S.box((w * k / c * .98, .02, h / n * .92), (p * w * k, sy * (d / 2 * k + o), z), WICK if (i + j) % 2 else WICKD, bev=.007, seg=1)
                else: S.box((.02, d * k / c * .98, h / n * .92), (sx * (w / 2 * k + o), p * d * k, z), WICK if (i + j) % 2 else WICKD, bev=.007, seg=1)
    S.box((w * .97, d * .97, .01), (0, 0, h - .02), WICKD, bev=0)
    S.box((w + .03, d + .03, .035), (0, 0, h + .012), WICK, bev=.014, seg=2); [S.box((.012, d + .02, .008), (-w / 2 + w * j / 12, 0, h + .031), WICKD, bev=.003, seg=1) for j in range(13)]
    for a in (-w * .28, w * .28): S.box((.032, d + .05, .012), (a, 0, h + .036), STRAP, bev=.004); S.box((.032, .012, h * .8), (a, -d / 2 - .02, h * .62), STRAP, bev=.004); S.box((.045, .012, .04), (a, -d / 2 - .028, h * .62), BRASS, bev=.004)
    S.pipe([(-.07, 0, h + .035), (-.06, 0, h + .08), (.06, 0, h + .08), (.07, 0, h + .035)], .01, STRAP, fil=.03, seg=6)

def coachwork():
    S.group('body')
    S.box((2.2, .98, .04), (-.42, 0, .60), REDD, bev=.01); S.box((.42, 1.02, .03), (.40, 0, .63), FLOOR, bev=.006); [S.box((.4, .012, .008), (.40, -.42 + k * .12, .648), BRASS, bev=.002, seg=1) for k in range(8)]
    # front seat
    P, top, out = tub(.20, -.24, .58, .16, .60, 1.10, 1.40, .02, -.18, belly=.035, cu=7, cv=2, zs=.90)
    S.box((.42, 1.08, .3), (-.0, 0, .75), REDD, bev=.01); S.box((.02, 1.0, .2), (.215, 0, .74), RED, bev=.006); [S.box((.012, .3, .012), (.23, y, z), CREAM, bev=.002, seg=1) for y in (-.25, .25) for z in (.68, .80)]; [S.box((.012, .012, .13), (.23, y + e * .15, .74), CREAM, bev=.002, seg=1) for y in (-.25, .25) for e in (-1, 1)]
    cushion(-.185, .235, .515, .985, .12, 3, 7)
    # rear tonneau, raised, with a door on each side
    P, top, out = tub(-.36, -1.52, .63, .30, .62, 1.17, 1.56, -.98, -1.38, belly=.06, cu=13, cv=3, zs=.98)
    S.box((.64, 1.12, .34), (-1.18, 0, .80), LEAD, bev=.01); cushion(-1.45, -.86, .56, 1.085, .13, 3, 7); S.box((.55, 1.1, .02), (-.62, 0, .63), FLOOR, bev=.0)
    for q in (-1, 1):
        dn = lambda x, v, d=.004: (lambda s: (x, q * (.63 + s + d), .62 + .55 * v))(-.085 * (1 - v) ** 2.2 + .06 * math.sin(pi * min(1, v * 1.15)) * .6 + .035 * v ** 3)
        S.pipe([dn(-.44, .9), dn(-.44, .5), dn(-.44, .12), dn(-.60, .06), dn(-.80, .06), dn(-.86, .12), dn(-.86, .5), dn(-.86, .9)], .006, INK, fil=.04, seg=6)
        S.pipe([dn(-.50, .78, .03), dn(-.60, .78, .035)], .013, BRASS, seg=8); S.sph(.02, dn(-.50, .78, .012), BRASS, seg=10); S.sph(.016, dn(-.60, .78, .035), BRASS, seg=8); [S.cyl(.014, .07, dn(-.868, v, .008), BRASS, 'z', 8) for v in (.22, .8)]
    # rear rack with a wicker trunk
    for y in (-.3, .3): S.pipe([(-1.45, y, .60), (-1.80, y, .60), (-1.80, y, .72)], .014, BRASS, fil=.04, seg=6)
    S.box((.26, .76, .02), (-1.67, 0, .615), IRON, bev=.004)
    with S.at(-1.665, 0, .63, rz=-pi / 2): wicker(.72, .22, .34)
    # dashboard, bonnet sides, radiator
    S.prism([(-.0, .60), (.0, .60)], 0, 0, DASH) if False else None
    W2 = .50; q = [(-W2, .60), (W2, .60), (W2, 1.20)] + [(W2 - .12 + .12 * math.cos(a), 1.20 + .12 * math.sin(a)) for a in [i * pi / 12 for i in range(1, 7)]] + [(-W2 + .12 - .12 * math.sin(a), 1.20 + .12 * math.cos(a)) for a in [i * pi / 12 for i in range(0, 7)]]
    V = [(.575, a, b) for a, b in q] + [(.61, a, b) for a, b in q]; n = len(q); S.add(V, [list(range(n))[::-1], [n + i for i in range(n)]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)], DASH)
    S.pipe([(.592, a, b) for a, b in q[1:] + q[:1]], .014, BRASS, seg=8, fil=.0)
    for y, rr in ((-.02, .055), (.16, .042)): S.cyl(rr, .03, (.56, y, 1.12), BRASS, 'x', 20); S.cyl(rr * .8, .004, (.543, y, 1.12), CREAM, 'x', 18, bev=0); S.box((.003, .006, rr * .7), (.540, y, 1.12 + rr * .25), INK, bev=0, rot=(.5, 0, 0))
    bw = .33
    for q in (-1, 1):
        S.box((.84, .025, .40), (1.03, q * bw, .80), RED, bev=.008)
        for k in range(7): S.box((.022, .03, .22), (.76 + k * .075, q * (bw + .012), .78), REDD, bev=.009, rot=(0, .12, 0)); S.box((.008, .008, .22), (.772 + k * .075, q * (bw + .026), .78), BRASS, bev=.002, seg=1, rot=(0, .12, 0))
        S.box((.84, .012, .012), (1.03, q * (bw + .014), .925), CREAM, bev=.002, seg=1); S.box((.84, .012, .012), (1.03, q * (bw + .014), .635), CREAM, bev=.002, seg=1)
    S.box((.84, .62, .03), (1.03, 0, .60), IRON, bev=.004)
    # radiator: brass shell, honeycomb core, filler cap with a comet mascot
    RP = [(-.36, .56), (.36, .56), (.36, 1.02)] + [(.36 * math.cos(a), 1.02 + .17 * math.sin(a)) for a in [i * pi / 14 for i in range(1, 14)]] + [(-.36, 1.02)]; n = len(RP); k = .84
    IN = [(a * k, .80 + (b - .80) * k * .98) for a, b in RP]; F0 = [(1.46, a, b) for a, b in RP]; F1 = [(1.565, a, b) for a, b in RP]; F2 = [(1.565, a, b) for a, b in IN]; F3 = [(1.545, a, b) for a, b in IN]
    S.add(F0 + F1 + F2 + F3, [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)] + [[n + i, n + (i + 1) % n, 2 * n + (i + 1) % n, 2 * n + i] for i in range(n)] + [[2 * n + i, 2 * n + (i + 1) % n, 3 * n + (i + 1) % n, 3 * n + i] for i in range(n)], BRF); S.add(F0, [list(range(n))[::-1]], BRF); S.add(F3, [list(range(n))], CORE)
    S.pipe([(1.566, a, b) for a, b in RP], .016, BRASS, closed=True, seg=8, fil=0); S.pipe([(1.566, a, b) for a, b in IN], .008, BRASS, closed=True, seg=6, fil=0)
    for i in range(15):
        for j in range(17):
            y, z = -.27 + i * .0386 + (j % 2) * .019, .615 + j * .034
            if abs(y) < .285 and (z < 1.0 or (y / .29) ** 2 + ((z - 1.0) / .135) ** 2 < .9): S.box((.012, .024, .021), (1.549, y, z), CELL, bev=.004, seg=1, rot=(0, 0, 0))
    S.box((.012, .40, .085), (1.572, 0, .93), REDD, bev=.004); S.box((.008, .42, .1), (1.568, 0, .93), BRASS, bev=.004); S.text('Comet', .10, (1.58, 0, .935), CREAM, rot=(pi / 2, 0, pi / 2), font='brush', ext=.002)
    S.cyl(.055, .035, (1.51, 0, 1.205), BRASS, seg=20, bev=.008); S.cyl(.03, .04, (1.51, 0, 1.235), BRASS, seg=14); S.sph(.04, (1.51, 0, 1.285), BRASS, seg=14); [S.lathe([(.016, 0), (.012, .08), (0, .16)], (1.49, y, 1.285), BRASS, 8, rot=(0, -pi / 2 + a, 0)) for y, a in ((0, .25), (-.018, .02), (.018, .02))]
    # lamps, horn, levers, steering
    for q in (-1, 1):
        lamp(1.60, q * .53, .90, 1.0); S.pipe([(1.56, q * .34, .62), (1.58, q * .50, .62), (1.58, q * .53, .78)], .017, BRASS, fil=.06, seg=8); S.pipe([(1.58, q * .45, .77), (1.58, q * .45, .80)], .01, BRASS, seg=6)
        lamp(.66, q * .60, 1.13, .72); S.pipe([(.60, q * .49, 1.0), (.63, q * .60, .98), (.64, q * .60, 1.05)], .012, BRASS, fil=.04, seg=6)
    C0, C1 = Vector((.56, -.28, .72)), Vector((.36, -.28, 1.31)); d = (C1 - C0).normalized(); S.pipe([C0, C1], .020, BRASS, seg=10); S.pipe([C0 - d * .05, C0 + d * .1], .034, BRASS, seg=12)
    with S.at(*C1, ry=-.33):
        S.pipe([(.19 * math.cos(a), .19 * math.sin(a), 0) for a in [i * math.tau / 32 for i in range(32)]], .019, WOOD, closed=True, seg=10, fil=0); S.cyl(.045, .04, (0, 0, .0), BRASS, seg=18, bev=.012); [S.pipe([(.03 * math.cos(a), .03 * math.sin(a), 0), (.18 * math.cos(a), .18 * math.sin(a), 0)], .009, BRASS, seg=6) for a in [i * math.tau / 4 + pi / 4 for i in range(4)]]; S.pipe([(0, -.0, .02), (.05, -.10, .035)], .007, STEEL, seg=6); S.sph(.013, (.05, -.10, .035), BLACK, seg=8)
    # bulb horn on the near side, by the driver
    S.sph(.055, (.36, -.615, 1.12), BLACK, sc=(1.35, 1, 1), seg=16); S.cyl(.02, .04, (.44, -.615, 1.12), BRASS, 'x', 12); S.pipe([(.45, -.615, 1.12), (.56, -.63, 1.12), (.62, -.66, 1.06), (.54, -.68, .99), (.50, -.68, 1.04), (.58, -.70, 1.06), (.70, -.72, 1.0)], .013, BRASS, fil=.05, seg=8); S.lathe([(.013, 0), (.018, .06), (.035, .12), (.075, .165), (.078, .17), (.066, .16), (.0, .10)], (.69, -.72, 1.005), BRASS, 20, rot=(0, pi / 2 + .25, 0)); S.pipe([(.40, -.60, 1.08), (.42, -.5, 1.0), (.58, -.48, .98)], .009, BRASS, seg=6)
    for x, a, h in ((.33, .16, .72), (.42, .05, .62)):      # outside gear and brake levers with a brass quadrant
        S.pipe([(x, -.60, .52), (x - a * h, -.60, .52 + h * .75), (x - a * h * 1.4, -.605, .52 + h)], .012, STEEL, fil=.1, seg=8); S.cyl(.02, .12, (x - a * h * 1.45, -.605, .54 + h), BLACK, seg=12, bev=.01); S.sph(.02, (x - a * h * 1.5, -.605, .61 + h), BRASS, seg=10)
    S.pipe([(.24, -.61, .74), (.33, -.61, .80), (.45, -.61, .74)], .012, BRASS, fil=.06, seg=6); S.box((.28, .02, .12), (.36, -.595, .53), IRON, bev=.01)
    # engine (seen when the bonnet is up)
    S.box((.62, .26, .16), (1.05, 0, .70), IRON, bev=.02)
    for k in range(2): x = .90 + k * .29; S.box((.25, .22, .20), (x, 0, .86), ENG, bev=.03, seg=3); [S.box((.26, .235, .012), (x, 0, .80 + j * .035), ENG, bev=.004, seg=1) for j in range(4)]; S.box((.2, .16, .05), (x, 0, .975), ENG, bev=.02); [(S.cyl(.016, .05, (x + e * .06, 0, 1.015), CREAM, seg=10), S.cyl(.008, .03, (x + e * .06, 0, 1.045), BRASS, seg=8), S.pipe([(x + e * .06, 0, 1.05), (x + e * .06, .09, 1.07), (1.05, .17, 1.0), (.66, .17, .98)], .007, [RED, CLB, AMB, INK][k * 2 + (e > 0)], seg=6, fil=.05)) for e in (-1, 1)]
    S.pipe([(.86, -.12, .86), (.86, -.20, .86), (1.20, -.20, .84), (1.34, -.20, .72)], .024, COP, fil=.05, seg=10); S.pipe([(1.19, -.12, .86), (1.19, -.20, .86)], .022, COP, seg=10); S.pipe([(1.19, 0, .98), (1.30, 0, 1.04), (1.45, 0, 1.03)], .022, COP, fil=.05, seg=10); S.cyl(.06, .02, (.70, -.16, .9), BRASS, 'y', 18); S.cyl(.05, .1, (1.1, -.27, .70), BRASS, seg=16)
    S.cyl(.10, .015, (1.41, 0, .86), STEEL, 'x', 20); [S.box((.012, .05, .2), (1.425, 0, .86), STEEL, bev=.003, rot=(a, 0, 0)) for a in (.5, .5 + pi / 3, .5 + 2 * pi / 3)]
    # a little pennant on the far lamp bracket
    S.pipe([(1.56, .36, .62), (1.56, .40, 1.62)], .008, BRASS, seg=6); S.sph(.016, (1.56, .40, 1.63), BRASS, seg=8)
    S.grid(lambda u, v: (1.555 - .42 * u, .40 + .025 * math.sin(u * 7) * u, 1.49 + (v - .5) * .21 * (1 - .93 * u)), 14, 4, [CLB, CLW], lambda u, v: 1 if u < .1 or .2 < u < .3 else 0)

def bonnet():
    """lid only, in the hinge frame (origin = hinge line at the dashboard)"""
    S.group('bonnet'); hx, hz = HG if PART != 'all' else (0, 0)
    with S.at(-(HG[0]) if PART != 'all' else 0, 0, -HG[1] if PART != 'all' else 0):
        def sec(t): return -.345 + .69 * t
        prof = [(-.345, .985), (-.345, 1.0)] + [(.345 * math.cos(a), 1.0 + .16 * math.sin(a)) for a in [pi - i * pi / 18 for i in range(1, 18)]] + [(.345, 1.0), (.345, .985)]; n = len(prof) - 1
        def g(x0, x1, s=1, dz=0): 
            def f(u, v): i = min(n - 1, int(v * n)); k = v * n - i; a, b = prof[i], prof[i + 1]; return (x0 + (x1 - x0) * u, (a[0] + (b[0] - a[0]) * k) * s, 1.0 + (a[1] + (b[1] - a[1]) * k - 1.0) * s + dz)
            return f
        o = g(.625, 1.455); S.grid(o, 8, 40, RED); i_ = g(.625, 1.455, .96); S.grid(lambda u, v: i_(u, 1 - v), 4, 40, IRON)
        for x in (.625, 1.455): f = g(x, x); S.pipe([f(0, i / 40) for i in range(41)], .011, BRASS, seg=6, fil=0)
        S.pipe([(.625, 0, 1.166), (1.455, 0, 1.166)], .011, BRASS, seg=8); [S.pipe([(.64, q * .345, .985), (1.44, q * .345, .985)], .009, BRASS, seg=6) for q in (-1, 1)]
        for q in (-1, 1): S.pipe([(1.10, q * .345, .985), (1.12, q * .37, .97), (1.12, q * .375, .90)], .011, BRASS, fil=.02, seg=6); f = lambda x, a: (x, q * .347 * math.cos(a), 1.0 + .162 * math.sin(a)); [S.pipe([f(.68, a), f(1.40, a)], .004, CREAM, seg=5) for a in (.42, .52)]

def wheel():
    """axis along y, outer face toward -y"""
    S.group('wheel'); X = (pi / 2, 0, 0)        # lathe z -> -y
    S.lathe([(WR - .07, -.045), (WR - .045, -.056), (WR - .015, -.046), (WR - .004, -.02), (WR, 0), (WR - .004, .02), (WR - .015, .046), (WR - .045, .056), (WR - .07, .045)], (0, 0, 0), TYRE, 56, X)
    [S.box((.012, .06, .02), (math.cos(a) * (WR - .003), 0, math.sin(a) * (WR - .003)), TREAD, bev=.004, seg=1, rot=(0, -a, 0)) for a in [i * math.tau / 44 for i in range(44)]]
    S.lathe([(WR - .066, .03), (WR - .06, .044), (WR - .072, .05), (WR - .082, .044)], (0, 0, 0), BRASSW, 56, X); S.lathe([(WR - .082, -.044), (WR - .072, -.05), (WR - .06, -.044)], (0, 0, 0), BRASSW, 56, X)
    S.lathe([(WR - .125, -.034), (WR - .075, -.036), (WR - .075, .036), (WR - .125, .034), (WR - .125, -.034)], (0, 0, 0), REDW, 56, X)
    for i in range(12):
        a = i * math.tau / 12; c, s_ = math.cos(a), math.sin(a); W0 = .075; W1 = WR - .115
        with S.at(0, 0, 0, ry=-a): S.lathe([(.0, 0), (.027, 0), (.019, .06), (.017, .14), (.024, W1 - W0 - .015), (.026, W1 - W0)], (W0, 0, 0), WOODW, 10, (0, pi / 2, 0), sc=(1, 1.25, 1)); S.cyl(.026, .02, (W1 - .012, 0, 0), REDW, 'x', 10); S.sph(.008, (WR - .1, -.036, 0), BRASSW, seg=6); S.sph(.008, (.082, -.052, 0), STEELW, seg=6)
    S.lathe([(.10, -.045), (.10, -.03), (.10, .04), (.092, .05), (.058, .054), (.055, .085), (.048, .10), (.03, .108), (0, .11)], (0, 0, 0), BRASSW, 28, X); S.lathe([(0, -.06), (.07, -.06), (.10, -.045)], (0, 0, 0), IRON, 20, X); S.lathe([(.034, .108), (.03, .114), (0, .116)], (0, 0, 0), REDW, 20, X)
WOODW, REDW, BRASSW, STEELW = [gloss(*a, **k) for a, k in ((('woodw', '#d08a42', '#ffd9a0', '#d08a42'), {'k': 0, 'kind': 'wood', 'col2': '#a4642c'}), (('redw', '#b8141f', '#b8141f', '#b8141f'), {'k': 0}), (('brassw', '#e6a733', '#e6a733', '#e6a733'), {'k': 0}), (('steelw', '#c4cad2', '#c4cad2', '#c4cad2'), {'k': 0}))]
if PART in ('all', 'car'): chassis(); coachwork()
if PART in ('all', 'bonnet'): bonnet()
if PART == 'wheel': wheel()
if PART == 'all':
    for x in (WX0, WX1):
        for q in (-1, 1):
            with S.at(x, q * WY, WR, rz=0 if q < 0 else pi, ry=.2): wheel()
world('#e4ecff', .8 if PART != 'wheel' else .92)
if PART in ('all', 'car', 'bonnet'):
    zf = -1.155 if PART == 'bonnet' else 0; m = bpy.data.materials.new('gnd'); m.use_nodes = True; next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = lin('#d8b98a')
    me = bpy.data.meshes.new('gnd'); me.from_pydata([(-9, -9, zf), (9, -9, zf), (9, 9, zf), (-9, 9, zf)], [], [[0, 1, 2, 3]]); me.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new('gnd', me))
area((3, -6, 7), (0, 0, .7), 5, 420 if PART != 'wheel' else 0, '#fff0d8'); area((2, 6, 7), (0, 0, .7), 6, 200 if PART != 'wheel' else 0, '#fff4e4')
LAND = (1080, 760)
VIEWS = {'q': ((4.2, -5.2, 2.0), (0, 0, .85), 3.7), 'side': ((0, -8, 1.3), (0, 0, .85), 4.0), 'rear': ((-4.6, -4.4, 2.4), (-.1, 0, .85), 3.7), 'top': ((1.0, -3.6, 4.4), (0, 0, .9), 3.4), 'nose': ((3.6, -1.6, 1.3), (1.2, 0, .85), 1.9), 'cabin': ((1.2, -3.2, 2.4), (-.35, 0, 1.05), 1.9), 'far': ((4.2, 5.2, 2.0), (0, 0, .85), 3.7), 'w': ((1.2, -2, .5), (0, 0, 0), 1.0), 'b': ((1.4, -2, 1.2), (.4, 0, -.1), 1.2)}
ATLAS = {'a': ['body']} if PART == 'car' else {'a': [PART]}
ring = [(R_ * math.cos(a), R_ * math.sin(a), z) for R_, z, n in ((5, .35, 14), (4.6, 1.6, 14), (3.6, 3.4, 10)) for a in [i * math.tau / n + .1 for i in range(n)]]
EYES = {'car': ring + [(.1, .0, 2.4), (-1.0, 0, 2.6), (1.0, -.6, 2.0), (1.0, .6, 2.0), (.7, -.4, 1.9), (.4, 0, 1.5), (-.6, 0, 1.9), (-1.0, -.2, 1.5), (-1.0, .2, 1.5)], 'wheel': ring, 'bonnet': ring + [(1.5, 0, -1.5), (1, -1.5, -1), (1, 1.5, -1), (.4, 0, -.9)], 'all': ring}[PART]
if __name__ == '__main__':
    _c = bset.camera; bset.camera = lambda *a: _c(*a, res=LAND)
    bset.main(S, VIEWS, 'car1904', ATLAS, EYES)
