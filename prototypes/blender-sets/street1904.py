"""road1904: a seamless 40 m tile of a dusty St Louis main street, 30 Aug 1904 (Olympic marathon Short, episode 050).
Original set; every shop, sign and poster is invented. three axes: road along x, z -4..4; shops and spectators z -4..-16; open near side z 4..10.
  /tmp/bl.sh street1904.py preview /tmp/s.png side,down,up 45 12    |    bake OUTDIR 4096 2048 32    then pack.py OUTDIR sets/road1904
Everything repeats at 40 m (x -20..20): previews and light use copies at +-40 m, so shadows and bounce match across the edge.
Atlases: g ground + boardwalk, b buildings, c street props + signs + near side, e / f the crowd (alternate people: bob e against f)."""
import sys, os, inspect; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bset
reset(); S = Set(); r = random.Random(1904); pi = math.pi; TL = 40.0
_text = S.text; S.text = lambda *a, **k: _text(*a, **{'ext': 0, **k})
def J(a): return r.uniform(-a, a)
def raw(v, f, m, tc=None, rn=.5, smooth=None, mids=None):
    """faces with one continuous texture space (no random offset)"""
    S.add(v, f, m, tc=np.array(tc if tc is not None else v, float), smooth=smooth, mids=mids); b = S.g[S.cur]; b.tc[-1] = np.array(tc if tc is not None else v, float); b.rn[-1] = np.array(rn, float) if hasattr(rn, '__len__') else np.full(len(v), float(rn))
def hang(fn, nu, nv, m, mids=None): S.grid(lambda u, v: fn(1 - u, v), nu, nv, m, (lambda u, v: mids(1 - u, v)) if mids else None)
# =============================================================== palette
CREAM = mat('cream', '#f6ebcd', wear='#c2ae88', wearamt=.35); WHITE = mat('white', '#fbf6ea', wear='#b0a890', wearamt=.3, var=.05); RED = mat('red', '#cf3029', wear='#f0c0a0', wearamt=.3); BLUE = mat('blue', '#2c5aa8', wear='#aab4c2', wearamt=.35); YEL = mat('yel', '#f2b632', wear='#8a744a', wearamt=.35); GRN = mat('grn', '#2f7a55', wear='#c8cdbb', wearamt=.35); TEAL = mat('teal', '#1f7f82', wear='#cfc3a2', wearamt=.35); MAR = mat('mar', '#8a2b33', wear='#d8a88a', wearamt=.35); NAVY = mat('navy', '#26396e', wear='#7f8fb8', wearamt=.35); BLACK = mat('black', '#2a2830', wear='#6a6a72', wearamt=.4)
IRON = mat('iron', '#3b4149', wear='#8a9098', wearamt=.5); STEEL = mat('steel', '#a9b1b9', wear='#e4e8ec', var=.12); BRASS = mat('brass', '#dfab3e', wear='#f6dc92'); COP = mat('cop', '#c8743e', wear='#f0b080')
OAK = mat('oak', '#c98c4c', 'wood', wear='#e6bd85', wearamt=.4, col2='#94602f'); OAKD = mat('oakd', '#8a5932', 'wood', wear='#c08a54', wearamt=.4, col2='#5f3c20'); PINE = mat('pine', '#e2b880', 'wood', wear='#f2dab0', wearamt=.3, col2='#bd8f58'); GREYW = mat('greyw', '#bfa684', 'wood', wear='#e2d2b4', wearamt=.4, col2='#8f7759'); BARK = mat('bark', '#7c5a3e', 'wood', col2='#543a28')
INK = mat('ink', '#2a2530', 'flat', grime=0); DARK = mat('dark', '#1c2230', 'flat', grime=0); PAPER = mat('paper', '#f8efd4', var=.05, grime=.15); GLASS = mat('glass', '#3d5f78', 'flat', grime=.2); GLASS2 = mat('glass2', '#8fb9c9', 'flat', grime=0); WARM = mat('warm', '#d99a55', 'flat', grime=.35); GLOB = mat('glob', '#fff3cf', 'flat', grime=.1); MORT = mat('mort', '#d8c8ac', 'concrete')
CLR = mat('clr', '#d32f2c', 'cloth', grime=.25); CLB = mat('clb', '#2a529f', 'cloth', grime=.25); CLW = mat('clw', '#fbf5e6', 'cloth', grime=.2); CLY = mat('cly', '#f2b83a', 'cloth', grime=.25); CLG = mat('clg', '#2f8f62', 'cloth', grime=.25); CLT = mat('clt', '#2a8a90', 'cloth', grime=.25); CLP = mat('clp', '#ef9aa0', 'cloth', grime=.25)
LEAF = [mat('cllf%d' % i, c, 'flat', grime=.35) for i, c in enumerate(['#4f9a3c', '#6fb544', '#3c8240', '#8cc452'])]; LEAFD = mat('leafd', '#2f6a37', 'flat', grime=.4); GRS = [mat('clgr%d' % i, c, 'flat', grime=.2) for i, c in enumerate(['#8fb04a', '#b4b858', '#6e9c42', '#d2bd68'])]; HAY = mat('hay', '#e6bf55', 'cloth', col2='#b88f34', var=.2); STONE = mat('stone', '#b9ab98', 'concrete')
FL = [mat('fl%d' % i, c, 'flat', grime=.1) for i, c in enumerate(['#e8483f', '#f7f2ea', '#f3bf3e', '#e87fa0', '#7a6cc8'])]
GOOD = [RED, YEL, TEAL, CREAM, GRN, BLUE, COP, MAR]
def splice(m, fn):
    """fn(nodes, links, source socket) -> new colour socket for the base colour"""
    nt = m.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); nt.links.new(fn(nt.nodes, nt.links, bs.inputs['Base Color'].links[0].from_socket), bs.inputs['Base Color']); return m
def mixc(N, L, f, a, b, bt='MIX'):
    n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = bt
    for i, v in ((0, f), (6, a), (7, b)):
        if isinstance(v, (int, float, tuple)): n.inputs[i].default_value = v
        else: L.new(v, n.inputs[i])
    return n.outputs[2]
def rngn(N, L, v, a, b, c, d):
    n = N.new('ShaderNodeMapRange'); [setattr(n.inputs[i + 1], 'default_value', q) for i, q in enumerate((a, b, c, d))]; L.new(v, n.inputs[0]); return n.outputs[0]
def attr(N, name): n = N.new('ShaderNodeAttribute'); n.attribute_name = name; return n
def brick(name, c1, c2, mortar):
    m = mat(name, '#ffffff', var=.09, grime=.45)
    def f(N, L, src):
        t = N.new('ShaderNodeTexBrick'); L.new(attr(N, 'tc').outputs['Vector'], t.inputs['Vector'])
        for k, v in (('Color1', lin(c1)), ('Color2', lin(c2)), ('Mortar', lin(mortar)), ('Scale', 1.0), ('Mortar Size', .011), ('Mortar Smooth', .1), ('Brick Width', .34), ('Row Height', .125), ('Bias', -.1)): t.inputs[k].default_value = v
        return mixc(N, L, 1.0, src, t.outputs['Color'], 'MULTIPLY')
    return splice(m, f)
BR1 = brick('br1', '#c4523a', '#a83c2e', '#e2c3a0'); BR2 = brick('br2', '#e0a15c', '#cc8446', '#f4e0ba'); BR3 = brick('br3', '#a5483a', '#8a352f', '#cfa88c')
def ground():
    """rnd: 0 rut .. .5 dust .. 1 pale ridge .. 2 grass"""
    m = mat('ground', '#ffffff', 'concrete', var=.07, grime=.25)
    def f(N, L, src):
        a = attr(N, 'rnd').outputs['Fac']; tc = attr(N, 'tc').outputs['Vector']
        def ns(sc, d=4, ro=.6): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = d; n.inputs['Roughness'].default_value = ro; L.new(tc, n.inputs['Vector']); return n.outputs[0]
        ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(a, ad.inputs[0]); L.new(rngn(N, L, ns(1.7, 7, .72), .32, .68, -.42, .42), ad.inputs[1]); a2 = ad.outputs[0]
        c = mixc(N, L, rngn(N, L, a2, 0, .5, 0, 1), lin('#a87a4e'), lin('#d6aa72')); c = mixc(N, L, rngn(N, L, a2, .5, 1, 0, 1), c, lin('#f0d09c'))
        g = mixc(N, L, rngn(N, L, ns(1.1, 5), .38, .62, 0, 1), lin('#86a845'), lin('#b7b659')); c = mixc(N, L, rngn(N, L, a2, 1.3, 1.6, 0, 1), c, g)
        c = mixc(N, L, rngn(N, L, ns(26, 2), .64, .7, 0, .35), c, lin('#a97645')); return mixc(N, L, 1.0, src, c, 'MULTIPLY')
    return splice(m, f)
GND = ground()
# =============================================================== GROUND: inches-deep dust, two pairs of wheel ruts, hoof marks; everything periodic in x
S.group('ground'); W0 = math.tau / TL; RC = TL / math.tau
P3 = [(r.uniform(0, 6.28), k) for k in range(1, 9)]
def wob(x, s, a=1): return a * sum(math.sin(W0 * x * k + p * (s + 1)) / (k ** .7) for p, k in P3[:6]) * .22
def cyl3(x, y): return (RC * math.cos(x * W0), RC * math.sin(x * W0), y)
LANES = [(-1.55, .72, 1), (1.45, .72, 2), (.1, .72, 3), (-2.9, .66, 4), (2.75, .7, 5)]
def hgt(x, y):
    h, c = 0, .55
    for cy, hw, s in LANES:
        for q in (-1, 1):
            d = abs(y - (cy + q * hw + wob(x, s, .17) + wob(x, s + q * .2, .03))); k = (1, .9, .4, .55, .5)[s - 1] * (.8 + .2 * math.sin(W0 * x * 3 + s))
            if d < .095: h -= .045 * k * (1 - (d / .095) ** 2); c -= .55 * k * (1 - (d / .095) ** 2)
            elif d < .24: t = math.sin(pi * (d - .095) / .145); h += .02 * k * t; c += .5 * k * t
    h += .012 * math.sin(W0 * x * 7 + y * 1.3) * math.cos(y * 1.9 + W0 * x * 2) ; e = max(0, abs(y) - 3.4); return h + .05 * min(e, 1) ** 2, c + .12 * math.sin(W0 * x * 5 + y)
YS = [-4.8 + .0]; 
while YS[-1] < 4.95: YS.append(YS[-1] + (.066 if abs(YS[-1]) < 3.8 else .16))
NX = 120; TX = 20      # 2 m chunks: UV islands that pack well
for t in range(TX):
    xs = [-20 + (t * NX / TX + i) * TL / NX for i in range(NX // TX + 1)]; V, C, F = [], [], []
    for y in YS:
        for x in xs: h, c = hgt(x, y); V.append((x, y, h)); C.append(c)
    n = len(xs)
    for j in range(len(YS) - 1): F += [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for i in range(n - 1)]
    raw(V, F, GND, tc=[cyl3(v[0], v[1]) for v in V], rn=C, smooth=True)
def far(x, y): return .06 + .05 * math.sin(W0 * x * 3 + y * .7) * min(1, max(0, -y - 5) / 3) + .02 * max(0, -y - 12)
YN = [-4.79, -5.1, -5.5, -6.0, -6.6, -7.2, -8.4, -9.6, -11, -13, -16, -20, -26]
for t in range(5):
    xs = [-20 + t * 8 + i for i in range(9)]; V = [(x, y, hgt(x, y)[0] if y > -4.8 else far(x, y)) for y in YN[::-1] for x in xs]; C = [min(2, .55 + .12 * math.sin(W0 * v[0] * 5 + max(v[1], -4.8)) + max(0, -v[1] - 5.0 + .5 * math.sin(W0 * v[0] * 4) + .3 * math.sin(W0 * v[0] * 9)) * .8) for v in V]
    raw(V, [[j * 9 + i, j * 9 + i + 1, (j + 1) * 9 + i + 1, (j + 1) * 9 + i] for j in range(len(YN) - 1) for i in range(8)], GND, tc=[cyl3(v[0], v[1]) for v in V], rn=C, smooth=True)
raw([(-20, 7.3, .1), (20, 7.3, .1), (20, 26, .3), (-20, 26, .3)], [[0, 1, 2, 3]], GND, tc=[(-20, 7, 0), (20, 7, 0), (20, 26, 0), (-20, 26, 0)], rn=1.7)
def stone(x, y, s, z=0): S.sph(s, (x, y, z + s * .2), STONE, sc=(1.3, 1, .7), seg=6, rot=(0, 0, J(3)))
for k in range(150):
    y = r.uniform(-4.6, 4.3); stone(r.uniform(-19.8, 19.8), y, r.uniform(.012, .035), hgt(0, 9)[0] * 0)
for k in range(46): stone(r.uniform(-19.7, 19.7), r.choice([r.uniform(-6.6, -4.4), r.uniform(3.7, 4.7)]), r.uniform(.04, .09), .04)
for lane, dx in ((-1.55, 0), (1.45, .4)):    # hoof marks down the middle of each lane
    for k in range(100):
        x = -19.8 + k * .4 + dx * .5; y = lane + wob(x, LANES[0 if lane < 0 else 1][2], .17) + (.13 if k % 2 else -.13) + J(.04); a = J(.3); S.add([(x + .07 * math.cos(t) * math.cos(a), y + .055 * math.sin(t), .011 + hgt(x, y)[0]) for t in [i * math.tau * .82 / 7 + .6 for i in range(8)]] + [(x + .035 * math.cos(t) * math.cos(a), y + .028 * math.sin(t), .011 + hgt(x, y)[0]) for t in [i * math.tau * .82 / 7 + .6 for i in range(8)]], [[i, i + 1, 9 + i, 8 + i] for i in range(7)], mat('hoof', '#c08e5c', 'flat', grime=0))
S.group('verge')
def tuft(x, y, z, h, n=6):
    m = r.choice(GRS)
    for k in range(n):
        a = r.uniform(0, 6.28); l = h * r.uniform(.6, 1.1); b = l * r.uniform(.15, .5); w = .012 + .02 * h; c, s_ = math.cos(a), math.sin(a); bx, by = x + J(.05), y + J(.05)
        S.add([(bx - s_ * w, by + c * w, z), (bx + s_ * w, by - c * w, z), (bx + c * b * .5 + s_ * w * .6, by + s_ * b * .5 - c * w * .6, z + l * .65), (bx + c * b, by + s_ * b, z + l), (bx + c * b * .5 - s_ * w * .6, by + s_ * b * .5 + c * w * .6, z + l * .65)], [[0, 1, 2, 3, 4]], m)
for k in range(1000): y = -5.3 - 5.7 * r.random() ** 1.15; x = r.uniform(-19.8, 19.8); tuft(x, y, far(x, y) - .02, r.uniform(.07, .2), 4)
for k in range(130): tuft(r.uniform(-19.8, 19.8), -10.7 + J(.5), .06, r.uniform(.25, .5), 7)
for k in range(150):       # wild flowers
    x, y = r.uniform(-19.8, 19.8), r.uniform(-10.8, -6.2); h = r.uniform(.14, .3); z = far(x, y); S.pipe([(x, y, z), (x + .01, y, z + h)], .005, GRS[2], seg=3); S.sph(.026, (x + .01, y, z + h), FL[k * 7 % 5 if k % 3 else 1], seg=6, sc=(1, 1, .6))
SOLE = mat('sole', '#b88754', 'flat', grime=0); STRW = mat('clstrw', '#ecd08a', 'flat', grime=0)
for tr in range(9):        # boot prints wandering across and along the road
    x, y, a = r.uniform(-17, 17), r.uniform(-4, 3.4), r.uniform(0, 6.28)
    for k in range(16):
        a += J(.12); x += .33 * math.cos(a); y += .33 * math.sin(a); q = .075 if k % 2 else -.075; X, Y = x - q * math.sin(a), y + q * math.cos(a)
        if not (-4.3 < Y < 4.2 and abs(X) < 19.8) or hgt(X, Y)[0] < -.012: continue
        for o, l, w_ in ((.045, .075, .042), (-.075, .035, .034)): S.add([(X + (o + l * math.cos(t)) * math.cos(a) - w_ * math.sin(t) * math.sin(a), Y + (o + l * math.cos(t)) * math.sin(a) + w_ * math.sin(t) * math.cos(a), hgt(X, Y)[0] + .009) for t in [i * math.tau / 9 for i in range(9)]], [list(range(9))], SOLE)
for k in range(420):       # straw and chaff, thicker along both edges
    x, y = r.uniform(-19.8, 19.8), (r.gauss(4.0, .5) if k % 3 == 0 else r.gauss(-4.4, .6) if k % 3 == 1 else r.uniform(-4, 4)); a, l = r.uniform(0, 3.14), r.uniform(.04, .11)
    if y < 4.85: z = hgt(x, max(y, -4.75))[0] + .022; S.add([(x - l * math.cos(a) + .004 * math.sin(a), y - l * math.sin(a) - .004 * math.cos(a), z), (x + l * math.cos(a) + .004 * math.sin(a), y + l * math.sin(a) - .004 * math.cos(a), z + .01), (x + l * math.cos(a) - .004 * math.sin(a), y + l * math.sin(a) + .004 * math.cos(a), z + .01), (x - l * math.cos(a) - .004 * math.sin(a), y - l * math.sin(a) + .004 * math.cos(a), z)], [[0, 1, 2, 3]], STRW)
# =============================================================== BOARDWALK y 4.95..7.4, top z .3
S.group('walk'); DK = .3
for k in range(160): S.box((.241, 2.6, .05), (-20 + (k + .5) * .25, 6.2 - .02 * (k % 3), DK - .025), GREYW if k % 5 else PINE, bev=0)
for k in range(20): S.box((1.99, .06, .2), (-19 + k * 2, 4.93, DK - .15), OAKD, bev=.008); S.box((.13, .1, .3), (-20 + k * 2 + 1e-3, 4.93, .13), OAKD, bev=0)
raw([(-20, 5.0, .05), (20, 5.0, .05), (20, 4.99, .3), (-20, 4.99, .3)], [[0, 1, 2, 3]], DARK)
# =============================================================== BUILDING KIT (local frame: facade in the plane y 0, street toward -y, x centred)
YF = 7.4
def holesplit(a, b, z0, z1, holes):
    seg = [(a, b)]
    for hx0, hx1, hz0, hz1 in holes:
        if hz1 <= z0 + 1e-4 or hz0 >= z1 - 1e-4: continue
        out = []
        for p, q in seg:
            if hx1 <= p or hx0 >= q: out.append((p, q)); continue
            if hx0 > p + 1e-3: out.append((p, hx0))
            if hx1 < q - 1e-3: out.append((hx1, q))
        seg = out
    return seg
def wall(a, b, z0, z1, holes, m, clap=0, y=0):
    if clap:
        n = round((z1 - z0) / clap); h = (z1 - z0) / n; V, F, T = [], [], []
        for k in range(n):
            lo, hi = z0 + k * h, z0 + (k + 1) * h
            for p, q in holesplit(a, b, lo, hi, holes):
                i = len(V); V += [(p, y + .012, lo), (q, y + .012, lo), (p, y - .024, lo), (q, y - .024, lo), (q, y, hi), (p, y, hi)]; T += [(v[0], v[2] + k * 3.7, v[1]) for v in V[i:]]; F += [[i, i + 1, i + 3, i + 2], [i + 2, i + 3, i + 4, i + 5]]
        raw(V, F, m, tc=T)
    else:
        zs = sorted({z0, z1} | {z for q in holes for z in q[2:] if z0 < z < z1}); V, F = [], []
        for lo, hi in zip(zs, zs[1:]):
            for p, q in holesplit(a, b, lo, hi, holes): i = len(V); V += [(p, y, lo), (q, y, lo), (q, y, hi), (p, y, hi)]; F.append([i, i + 1, i + 2, i + 3])
        raw(V, F, m, tc=[(v[0], v[2], 0) for v in V])
def side(x, z0, z1, d, m, sgn, clap=0):
    with S.at(x, 0 if sgn < 0 else 0, 0, rz=-pi / 2 if sgn < 0 else pi / 2): wall(-d if sgn < 0 else 0, 0 if sgn < 0 else d, z0, z1, [], m, clap)
def poly(P, m, y): S.add([(x, y, z) for x, z in P], [list(range(len(P)))], m, tc=[(x, z, 0) for x, z in P])
def disc(x, z, a, b, m, y, n=20): poly([(x + a * math.cos(i * math.tau / n), z + b * math.sin(i * math.tau / n)) for i in range(n)], m, y)
def window(x, z, w, h, fr, trim, curt=CLW, hood='flat', panes=2, lamp=False):
    """z = sill height; the wall needs a hole (x-w/2, x+w/2, z, z+h)"""
    S.box((w, .02, h), (x, .2, z + h / 2), GLASS, bev=0)
    for q in (-1, 1): S.box((.03, .2, h), (x + q * (w / 2 - .001), .1, z + h / 2), trim, bev=0)
    S.box((w, .2, .03), (x, .1, z + h), trim, bev=0); poly([(x - w * .32, z + h * .1), (x - w * .1, z + h * .1), (x + w * .28, z + h * .92), (x + w * .06, z + h * .92)], GLASS2, .186)
    if curt:
        for q in (-1, 1): S.grid(lambda u, v, q=q: (x + q * w * (.5 - (.2 + .12 * (1 - v) ** 2 + .1 * v * v) * u), .165 + .012 * math.sin(u * 16), z + h * (1 - v)), 7, 5, curt) if q > 0 else hang(lambda u, v, q=q: (x + q * w * (.5 - (.2 + .12 * (1 - v) ** 2 + .1 * v * v) * u), .165 + .012 * math.sin(u * 16), z + h * (1 - v)), 7, 5, curt)
    for q in (-1, 1): S.box((.07, .05, h), (x + q * (w / 2 - .035), .12, z + h / 2), fr, bev=0)
    for zz in (z + .035, z + h / 2, z + h - .035): S.box((w - .1, .05, .06), (x, .115 if zz != z + h / 2 else .1, zz), fr, bev=0)
    if panes > 1: S.box((.035, .04, h), (x, .13, z + h / 2), fr, bev=0)
    for q in (-1, 1): S.box((.12, .05, h + .1), (x + q * (w / 2 + .05), -.03, z + h / 2), trim, bev=.008)
    S.box((w + .34, .16, .08), (x, -.05, z - .05), trim, bev=.012)
    if hood == 'flat': S.box((w + .36, .14, .16), (x, -.05, z + h + .1), trim, bev=.012); S.box((w + .46, .2, .05), (x, -.07, z + h + .2), trim, bev=.012)
    elif hood == 'arch': S.prism([(x - w / 2 - .2, z + h + .02), (x + w / 2 + .2, z + h + .02)] + [(x + (w / 2 + .2) * math.cos(a), z + h + .1 + .3 * math.sin(a)) for a in [i * pi / 8 for i in range(9)]], -.12, .02, trim); S.prism([(x - .08, z + h), (x + .08, z + h), (x + .12, z + h + .46), (x - .12, z + h + .46)], -.17, 0, trim)
    elif hood == 'gable': S.prism([(x - w / 2 - .24, z + h + .02), (x + w / 2 + .24, z + h + .02), (x, z + h + .42)], -.14, .02, trim)
def cornice(w, z, m, m2, h=.55, dep=.42, br=.55, dent=True):
    S.box((w + .06, dep, .1), (0, -dep / 2 + .02, z + h - .05), m, bev=.015); S.box((w + .02, dep * .75, .08), (0, -dep * .375 + .02, z + h - .14), m2, bev=.012); S.box((w, .1, h - .16), (0, -.03, z + (h - .16) / 2), m, bev=0); S.box((w + .02, .16, .07), (0, -.06, z + .02), m2, bev=.012)
    n = max(2, round(w / br))
    for i in range(n + 1): x = -w / 2 + .1 + i * (w - .2) / n; S.prism([(0, 0), (.12, 0), (.12, .28), (0, .28)], 0, .1, m2) if False else S.box((.11, dep * .62, h * .5), (x, -dep * .31, z + h * .5), m2, bev=.014, taper=1.0)
    if dent: [S.box((.07, .07, .07), (-w / 2 + .1 + (i + .5) * (w - .2) / (n * 3), -.1, z + .12), m2, bev=0) for i in range(n * 3)]
def signb(x, z, w, h, bg, edge, t, fs, fg, y=-.06, sub=None, font='slab', ss=.16, sp=1.05, off=0):
    S.box((w + .12, .07, h + .12), (x, y, z), edge, bev=.018); S.box((w, .03, h), (x, y - .033, z), bg, bev=.006); yy = y - .0515
    for q in (-1, 1): S.box((w - .1, .004, .014), (x, yy + .002, z + q * (h / 2 - .055)), fg, bev=0); S.box((.014, .004, h - .1), (x + q * (w / 2 - .055), yy + .002, z), fg, bev=0)
    S.text(t, fs, (x + off + .018, yy - .001, z + (.1 if sub else 0) - .018), edge, font=font, sp=sp); S.text(t, fs, (x + off, yy - .004, z + (.1 if sub else 0)), fg, font=font, sp=sp)
    if sub: S.text(sub, ss, (x + off, yy - .003, z - h * .3), fg, font='din', sp=1.15)
def awning(x, w, m1, m2, z0=3.5, z1=2.95, d=1.55, y=-.02, n=None):
    n = n or max(6, round(w / .34) // 2 * 2 + 1); f = lambda u, v: (x + (u - .5) * w, y - d * v, z0 + (z1 - z0) * v - .05 * math.sin(pi * v)); hang(f, n, 4, [m1, m2], lambda u, v: int(u * n) % 2)
    def val(u, v): k = abs(math.sin(u * n * pi)); return (x + (u - .5) * w, y - d - .01 - .01 * math.sin(u * 40), z1 - v * (.17 + .07 * k))
    hang(val, n * 4, 1, [m1, m2], lambda u, v: int(u * n) % 2)
    for q in (-1, 1): S.pipe([(x + q * w / 2, y, z0), (x + q * w / 2, y - d, z1 - .01)], .02, IRON, seg=6); S.pipe([(x + q * (w / 2 - .02), y, z1 - .55), (x + q * (w / 2 - .02), y - d, z1 - .02)], .016, IRON, seg=6)
    S.pipe([(x - w / 2, y - d, z1), (x + w / 2, y - d, z1)], .022, IRON, seg=6)
def swag(x, z, w, h, y, ms=(CLR, CLW, CLB)):
    hang(lambda u, v: (x + (u - .5) * w, y - .03 - .04 * math.sin(u * pi * 9) * v, z - h * v * math.sin(pi * (.06 + .88 * u)) ** .6), 16, 6, list(ms), lambda u, v: min(2, int(v * 3)))
    for q in (-1, 1): hang(lambda u, v, q=q: (x + q * w / 2 + (u - .5) * .2 * (.5 + v * .6), y - .05 - .02 * math.sin(u * 12), z - v * h * 1.15), 5, 4, list(ms), lambda u, v: int(u * 3)); S.sph(.05, (x + q * w / 2, y - .07, z), BRASS, seg=8)
def fan(x, z, rad, y, ms=(CLR, CLW, CLB)):
    """half-round pleated bunting, flat side up"""
    hang(lambda u, v: (x + rad * v * math.cos(pi + pi * u), y - .05 - .03 * (int(u * 24 + .5) % 2) * v, z + rad * v * math.sin(pi + pi * u)), 24, 6, list(ms), lambda u, v: 2 if v < .4 else 1 if v < .7 else 0); S.sph(.06, (x, y - .06, z - .02), BRASS, seg=8)
def flag(x, y, z, L_, rz=0, drop=1, pole=True):
    """45-star flag of 1904, hanging from a slanted pole"""
    with S.at(x, y, z, rz=rz):
        if pole: S.pipe([(0, 0, 0), (0, -L_ * .95, L_ * .62)], .02, PINE, seg=6); S.sph(.045, (0, -L_ * .97, L_ * .635), BRASS, seg=8)
        a = math.atan2(.62, .95); c, s_ = math.cos(a), math.sin(a); H = L_ * .62 * drop; W = L_ * .98
        f = lambda u, v: (.03 * math.sin(u * 8 + v * 4) * v + .02 * math.sin(v * 9), -(W * .12 + u * W) * c, (W * .12 + u * W) * s_ - v * H * (1 + .06 * math.sin(u * 7)))
        S.grid(f, 14, 13, [CLR, CLW, CLB], lambda u, v: 2 if u > .6 and v < 7 / 13 else int(v * 13) % 2)
        for i in range(6):
            for j in range(8 - i % 2):
                u, v = .97 - (j + .5 + .5 * (i % 2)) * .046, (i + .6) * (7 / 13) / 6.2; p = f(u, v)
                for q in (-1, 1): S.add([(p[0] + q * .008, p[1] + .017 * math.cos(t) * (L_ / 1.6), p[2] + .017 * math.sin(t) * (L_ / 1.6)) for t in [k * math.tau / 5 for k in range(5)]][::q], [[0, 1, 2, 3, 4]], CLW)
def jar(x, y, z, s, m, cap=BRASS): S.lathe([(0, 0), (.05, 0), (.058, .02), (.058, .1), (.035, .13), (.035, .15)], (x, y, z), m, 10, sc=(s, s, s)); S.cyl(.04 * s, .03 * s, (x, y, z + .16 * s), cap, seg=10, bev=0)
def hatp(x, y, z, k, m, s=1):
    if k == 0: S.lathe([(0, 0), (.17, 0), (.175, .012), (.1, .014), (.1, .1), (0, .105)], (x, y, z), m, 16, sc=(s, s, s)); S.lathe([(.102, .016), (.102, .05)], (x, y, z), CLR, 16, sc=(s, s, s))
    elif k == 1: S.lathe([(0, 0), (.14, 0), (.15, .025), (.1, .014), (.095, .06), (.06, .11), (0, .125)], (x, y, z), m, 16, sc=(s, s, s))
    else: S.lathe([(0, 0), (.14, 0), (.15, .02), (.09, .014), (.088, .17), (.1, .2), (0, .2)], (x, y, z), m, 16, sc=(s, s, s))
def bike(x, y, z, rz=0, m=RED, lean=.12, s=1):
    with S.at(x, y, z, rz=rz, rx=lean, sc=s):
        for q in (-1, 1): ring_(q * .52, 0, .34, .33, .018, INK); ring_(q * .52, 0, .34, .305, .007, STEEL); [S.pipe([(q * .52, 0, .34), (q * .52 + .3 * math.cos(a), 0, .34 + .3 * math.sin(a))], .0035, STEEL, seg=3) for a in [k * math.tau / 12 for k in range(12)]]; S.cyl(.03, .07, (q * .52, 0, .34), STEEL, 'y', 8)
        for P in ([(-.52, 0, .34), (-.05, 0, .3), (.38, 0, .74), (-.17, 0, .78), (-.05, 0, .3)], [(-.52, 0, .34), (-.17, 0, .78)], [(.52, 0, .34), (.37, 0, .8), (.35, 0, .95)]): S.pipe(P, .016, m, seg=6, fil=.01)
        S.pipe([(.22, -.2, .92), (.36, -.12, .97), (.36, .12, .97), (.22, .2, .92)], .013, STEEL, seg=6); S.box((.26, .13, .05), (-.2, 0, .87), LEA, bev=.02); S.cyl(.013, .1, (-.18, 0, .82), STEEL, seg=6); S.cyl(.09, .012, (-.05, -.03, .3), STEEL, 'y', 16); S.pipe([(-.05, -.06, .3), (.06, -.07, .18)], .01, STEEL, seg=5); S.box((.09, .06, .025), (.07, -.09, .17), INK, bev=.005)
LEA = mat('lea', '#a5622f', 'leather', wear='#d8a06a', var=.14)
def ring_(x, y, z, rad, th, m, seg=22, n=6): S.pipe([(x + rad * math.cos(a), y, z + rad * math.sin(a)) for a in [k * math.tau / seg for k in range(seg)]], th, m, closed=True, seg=n, fil=0)
def wheel(x, y, z, rad, m=RED, n=12, tyre=IRON):
    ring_(x, y, z, rad, .032, m, 26); S.lathe([(rad + .02, -.03), (rad + .035, -.03), (rad + .035, .03), (rad + .02, .03)], (x, y, z), tyre, 28, rot=(pi / 2, 0, 0)); S.lathe([(0, -.11), (.05, -.11), (.09, -.05), (.09, .05), (.05, .11), (0, .11)], (x, y, z), m, 12, rot=(pi / 2, 0, 0))
    for k in range(n): a = k * math.tau / n + .1; S.pipe([(x + .07 * math.cos(a), y, z + .07 * math.sin(a)), (x + rad * math.cos(a), y, z + rad * math.sin(a))], .02, m, seg=6)
def goods(kind, x, y, z, w):
    if kind == 'jars':
        for lv in range(3): S.box((w, .22, .03), (x, y + .1 - lv * .0, z + .0 + lv * .42), OAK, bev=0); [jar(x - w / 2 + .1 + i * .155, y + .07 + J(.02), z + .015 + lv * .42, r.uniform(1.35, 1.75), GOOD[(i * 3 + lv * 2) % 8]) for i in range(int(w / .155))]
    elif kind == 'hats':
        for i in range(int(w / .42)):
            for lv, h in enumerate((.12, .72)): X = x - w / 2 + .24 + i * .43 + .1 * lv; S.cyl(.018, h, (X, y - lv * -.14, z + h / 2), BRASS, seg=6); S.cyl(.08, .02, (X, y + lv * .14, z + .01), BRASS, seg=10); hatp(X, y + lv * .14, z + h, (i + lv) % 3, [PAPER, BLACK, OAKD, MAR][(i + lv * 2) % 4], 1.25)
    elif kind == 'bread':
        for lv in range(3):
            S.box((w, .26, .03), (x, y + .1, z + lv * .4), PINE, bev=0)
            for i in range(int(w / .24)): X = x - w / 2 + .14 + i * .24; (S.sph(.1, (X, y + .06, z + .06 + lv * .4), mat('bread', '#d08a3e', 'cloth', var=.2), sc=(1, 1.1, .75), seg=10) if (i + lv) % 3 else (S.lathe([(0, 0), (.07, 0), (.1, .06), (.06, .09), (0, .1)], (X, y + .05, z + .02 + lv * .4), CLP, 12), S.sph(.025, (X, y + .05, z + .14 + lv * .4), RED, seg=6)))
    elif kind == 'cloth':
        for i in range(int(w / .16)): S.cyl(.062, r.uniform(.7, 1.15), (x - w / 2 + .1 + i * .16, y + .1 + .06 * (i % 2), z + .45), [CLR, CLB, CLY, CLT, CLP, CLG, CLW][i % 7], seg=10, bev=.01, rot=(J(.05), J(.06), 0))
    elif kind == 'boots':
        for lv in range(3):
            S.box((w, .26, .03), (x, y + .1, z + lv * .42), OAK, bev=0)
            for i in range(int(w / .2)): X = x - w / 2 + .12 + i * .2; m = [LEA, BLACK, MAR][(i // 2 + lv) % 3]; S.box((.075, .1, .2), (X, y + .1, z + .12 + lv * .42), m, bev=.02, seg=1); S.box((.075, .2, .07), (X, y + .04, z + .05 + lv * .42), m, bev=.025, seg=1)
def shopfront(w, m, trim, good, door=.0, dw=1.25, m2=None, name=None):
    """ground floor z 0.3 .. 3.55 with two display windows and a recessed door"""
    m2 = m2 or trim; zb, zw, zt = .85, 2.72, 3.12; dep = .75; L_ = (-w / 2, door - dw / 2, good[0]), (door + dw / 2, w / 2, good[1])
    S.box((w, .02, 3.5), (0, dep + .02, 1.8), WARM, bev=0); S.box((w, .8, .03), (0, .4, 3.5), CREAM, bev=0); S.box((w, .8, .02), (0, .4, DK + .005), OAKD, bev=0)
    for a, b, g in L_:
        c, ww = (a + b) / 2, b - a; S.box((ww - .06, .1, zb - DK), (c, 0, (zb + DK) / 2), m, bev=0); n = max(1, round(ww / .7))
        for i in range(n): x = a + (i + .5) * ww / n; S.box((ww / n - .16, .04, zb - DK - .16), (x, -.055, (zb + DK) / 2), m2, bev=.012); S.box((ww / n - .3, .03, zb - DK - .3), (x, -.075, (zb + DK) / 2), m, bev=.012)
        S.box((ww + .02, .24, .07), (c, -.03, zb + .02), trim, bev=.012); S.box((ww - .1, .62, .04), (c, .36, zb), OAK, bev=0); goods(g, c, .3, zb + .06, ww - .34)
        for x in (a + .05, b - .05): S.box((.11, .14, 3.3 - DK), (x, -.01, (3.3 + DK) / 2), trim, bev=.014)
        S.box((ww, .1, .08), (c, 0, zw), trim, bev=.01); n = max(2, round(ww / .5))
        for i in range(n + 1): S.box((.04, .06, zt - zw), (a + i * ww / n, 0, (zt + zw) / 2), trim, bev=0)
        for i in range(n): S.box((ww / n, .01, zt - zw), (a + (i + .5) * ww / n, .03, (zt + zw) / 2), [GLASS2, CREAM][0] if (i % 2) else mat('amb', '#f0c46a', 'flat', grime=0), bev=0)
        for q in (.18, .3): poly([(a + ww * q, zb + .1), (a + ww * q + .06, zb + .1), (a + ww * q + .5, zw - .06), (a + ww * q + .44, zw - .06)], mat('shine', '#dfeef2', 'flat', grime=0), .02) if ww > 1.4 else None
    with S.at(door, .55, 0):
        S.box((dw, .08, 2.45), (0, .08, DK + 1.22), trim, bev=0); S.box((dw - .2, .05, 2.2), (0, .02, DK + 1.1), m2, bev=.01); S.box((dw - .5, .03, 1.15), (0, -.012, DK + 1.42), GLASS, bev=0); hang(lambda u, v: ((u - .5) * (dw - .5), -.035 - .01 * math.sin(u * 20), DK + 1.98 - .5 * v), 8, 2, CLW); S.box((dw - .5, .03, .5), (0, -.012, DK + .45), m, bev=.01); S.sph(.035, (dw / 2 - .17, -.05, DK + .95), BRASS, seg=8); S.box((.42, .012, .2), (0, -.05, DK + 1.2), PAPER, bev=0); S.text('OPEN', .13, (0, -.058, DK + 1.2), MAR)
        for q in (-1, 1): S.box((.03, .56, 3.1 - DK), (q * dw / 2, -.27, 1.7), trim, bev=0)
    S.box((w, .14, .12), (0, -.01, zt + .04), trim, bev=.014); S.box((w, .1, .42), (0, .02, zt + .3), m, bev=0)
    for q in (-1, 1): S.box((.22, .16, 3.6 - DK), (q * (w / 2 - .11), -.05, (3.6 + DK) / 2), trim, bev=.016); S.box((.28, .22, .1), (q * (w / 2 - .14), -.07, DK + .05), trim, bev=.014); S.box((.28, .22, .1), (q * (w / 2 - .14), -.07, 3.52), trim, bev=.014)
def shell(w, H, m, clap, holes, d=5.5, sides=(1, 1)):
    wall(-w / 2, w / 2, 3.5, H, holes, m, clap)
    for q, on in zip((-1, 1), sides):
        if on: side(q * w / 2, .1, H, d, m, q, clap)
    S.box((w, d, .1), (0, d / 2, H - .1), GREYW, bev=0)
hole = lambda x, z, w, h: (x - w / 2, x + w / 2, z, z + h)
def poster(kind, x, z, w, h, y, rot=0):
    with S.at(x, y, z, ry=rot):
        S.box((w, .008, h), (0, 0, 0), PAPER, bev=0); f = -.006
        if kind == 'fair':
            S.box((w * .92, .004, h * .5), (0, -.005, h * .16), CLT, bev=0); n = 18; R_ = h * .19; P = [(R_ * math.cos(k * math.tau / n), -.0095, h * .17 + R_ * math.sin(k * math.tau / n)) for k in range(n)]; S.pipe(P, h * .008, CREAM, closed=True, seg=4, fil=0); [S.pipe([(0, -.0095, h * .17), P[k]], h * .004, CREAM, seg=3) for k in range(0, n, 2)]; [S.box((h * .035, .004, h * .03), (P[k][0], -.013, P[k][2]), RED, bev=0) for k in range(0, n, 2)]
            [S.pipe([(q * h * .1, -.0095, -h * .07), (0, -.0095, h * .17)], h * .009, YEL, seg=4) for q in (-1, 1)]; S.text("WORLD'S FAIR", h * .125, (0, -.006, -h * .17), RED); S.text('ST. LOUIS 1904', h * .095, (0, -.006, -h * .29), NAVY); S.text('COME ONE  COME ALL', h * .05, (0, -.006, -h * .4), INK)
        elif kind == 'run':
            S.box((w * .92, .004, h * .3), (0, -.005, h * .29), RED, bev=0); S.text('TODAY!', h * .2, (0, -.009, h * .28), PAPER, font='impact'); S.text('THE GREAT', h * .1, (0, -.006, h * .06), INK); S.text('MARATHON', h * .165, (0, -.006, -h * .08), NAVY, font='impact'); S.text('OLYMPIC GAMES', h * .095, (0, -.006, -h * .24), RED); S.text('AUGUST 30  ·  3 PM', h * .07, (0, -.006, -h * .38), INK)
        elif kind == 'tonic':
            S.box((w * .92, .004, h * .92), (0, -.005, 0), YEL, bev=0); poly([(-.09 * h, -.3 * h), (.09 * h, -.3 * h), (.09 * h, .02 * h), (.035 * h, .1 * h), (.035 * h, .18 * h), (-.035 * h, .18 * h), (-.035 * h, .1 * h), (-.09 * h, .02 * h)], GRN, -.009); S.box((h * .15, .003, h * .12), (0, -.012, -.12 * h), PAPER, bev=0); S.text("DR. WIMBLE'S", h * .1, (0, -.0095, h * .36), MAR); S.text('PEP TONIC', h * .1, (0, -.0095, -h * .39), MAR)
        else:
            S.text('LOST', h * .22, (0, -.006, h * .3), INK, font='impact'); disc(0, 0, h * .14, h * .12, OAKD, -.007); disc(-.14 * h, .08 * h, h * .05, h * .08, OAKD, -.007, 10); disc(.14 * h, .08 * h, h * .05, h * .08, OAKD, -.007, 10); [disc(q * .05 * h, .03 * h, h * .015, h * .02, INK, -.009, 8) for q in (-1, 1)]; disc(0, -.03 * h, h * .03, h * .02, INK, -.009, 8); S.text('ONE DOG', h * .12, (0, -.006, -h * .24), INK); S.text('ANSWERS TO BUSTER', h * .06, (0, -.006, -h * .38), INK)
# =============================================================== THE SHOPS (tile x: B1 -20..-13, B2 -13..-8, B3 -8..0, B4 0..5, B5 5..11.5, alley 11.5..14.5, B6 14.5..20)
def bld(x0, x1): return S.at((x0 + x1) / 2, YF, 0)
S.group('b1')
with bld(-20, -13):     # HOBBLE & SONS: red brick, white trim
    w, H = 7, 7.7; WX = (-2.4, -.8, .8, 2.4); hs = [hole(x, 4.75, .95, 1.75) for x in WX]; shell(w, H, BR1, 0, hs); [window(x, 4.75, .95, 1.75, GRN, CREAM, [CLW, CLY][i % 2], 'arch') for i, x in enumerate(WX)]
    shopfront(w, GRN, CREAM, ('cloth', 'hats')); signb(0, 4.03, 6.3, .78, GRN, CREAM, 'HOBBLE & SONS', .52, CREAM, sub='DRY GOODS  ·  BONNETS  ·  BUTTONS', ss=.15); cornice(w, H - .1, CREAM, GRN, .7)
    awning(-1.95, 2.75, CLR, CLW); awning(1.95, 2.75, CLR, CLW); S.prism([(-1.3, H + .6), (1.3, H + .6), (1.1, H + 1.1), (0, H + 1.5), (-1.1, H + 1.1)], -.12, .1, CREAM); S.text('1887', .42, (0, -.13, H + .95), GRN, font='slab'); [S.sph(.13, (q * (w / 2 - .2), -.1, H + .72), CREAM, seg=10) for q in (-1, 1)]; [S.box((.3, .06, .3), (q * (w / 2 - .3), -.02, z), CREAM, bev=.02) for q in (-1, 1) for z in (4.9, 5.7, 6.5)]
S.group('b2')
with bld(-13, -8):      # PICKLE'S BARBER SHOP: yellow clapboard with a stepped false front
    w, H = 5, 5.9; hs = [hole(x, 4.5, .85, 1.15) for x in (-1.45, 0, 1.45)]; M = mat('clapy', '#f3c552', wear='#fbe6b0', wearamt=.3, var=.07); shell(w, H, M, .17, hs); [window(x, 4.5, .85, 1.15, WHITE, WHITE, CLR if x else CLW, 'gable') for x in (-1.45, 0, 1.45)]
    wall(-1.7, 1.7, H, H + .95, [], M, .17); S.box((3.6, .3, .1), (0, -.06, H + .98), WHITE, bev=.015); [S.box((.9, .3, .1), (q * 2.12, -.06, H + .02), WHITE, bev=.015) for q in (-1, 1)]; [S.box((.12, .14, 1.0), (q * 1.7, -.02, H + .48), WHITE, bev=.012) for q in (-1, 1)]; S.box((3.3, .3, .1), (0, .1, H + .5), GREYW, bev=0)
    signb(0, H + .42, 2.9, .62, MAR, CREAM, 'SHAVE 10¢', .4, CREAM, font='slab'); shopfront(w, MAR, WHITE, ('jars', 'boots'), door=-.4); signb(0, 3.98, 4.5, .62, WHITE, MAR, "PICKLE'S BARBERS", .42, MAR); awning(-.0, 4.3, CLB, CLW, z0=3.55)
    for q in (-1, 1): S.box((.18, .1, H - 3.6), (q * (w / 2 - .09), -.03, (H + 3.6) / 2), WHITE, bev=.012)
    with S.at(2.2, -.45, 1.85):      # barber pole
        S.cyl(.1, .9, (0, 0, 0), WHITE, seg=16); [S.pipe([(.104 * math.cos(a + k * .45), .104 * math.sin(a + k * .45), -.44 + k * .11) for k in range(9)], .02, [RED, BLUE][i % 2], seg=5, fil=0) for i, a in enumerate([j * math.tau / 4 for j in range(4)])]; [S.cyl(.13, .07, (0, 0, q * .48), BRASS, seg=16) for q in (-1, 1)]; S.sph(.12, (0, 0, .62), BRASS, seg=12); S.box((.06, .45, .06), (0, .22, .48), IRON, bev=.01); S.box((.06, .45, .06), (0, .22, -.48), IRON, bev=.01)
S.group('b3')
with bld(-8, 0):        # THE GOLDEN GOOSE hotel: blue clapboard, full-width balcony
    w, H = 8, 8.0; WX = (-3, -1.5, 1.5, 3); M = mat('clapb', '#5f93b8', wear='#cfe0e6', wearamt=.3, var=.07); hs = [hole(x, 4.55, .9, 2.1) for x in WX] + [hole(0, 4.0, 1.3, 2.75)]; shell(w, H, M, .18, hs); [window(x, 4.55, .9, 2.1, WHITE, CREAM, [CLR, CLW][i % 2], 'flat') for i, x in enumerate(WX)]
    S.box((1.3, .06, 2.75), (0, .2, 5.37), CREAM, bev=0); [S.box((.56, .05, 2.4), (q * .31, .16, 5.2), MAR, bev=.01) for q in (-1, 1)]; [S.box((.36, .03, 1.5), (q * .31, .13, 5.55), GLASS2, bev=0) for q in (-1, 1)]; [S.box((.14, .08, 2.85), (q * .7, -.03, 5.4), CREAM, bev=.01) for q in (-1, 1)]; S.box((1.7, .16, .18), (0, -.05, 6.88), CREAM, bev=.012)
    shopfront(w, MAR, CREAM, ('jars', 'bread'), dw=1.6); cornice(w, H - .1, CREAM, MAR, .75, .5)
    S.box((w - .1, 1.75, .1), (0, -.88, 3.82), GREYW, bev=0); S.box((w, .1, .26), (0, -1.76, 3.78), CREAM, bev=.012); S.box((w + .02, .14, .06), (0, -1.77, 3.94), MAR, bev=.01)
    PX = [-3.85, -1.95, 1.95, 3.85]
    for x in PX:
        S.lathe([(.1, 0), (.1, .1), (.06, .16), (.075, 1.2), (.055, 3.0), (.09, 3.1), (.09, 3.2)], (x, -1.72, DK), CREAM, 12); S.box((.09, .09, 1.05), (x, -1.72, 4.42), CREAM, bev=.01); S.sph(.075, (x, -1.72, 5.0), BRASS, seg=10)
        for q in (-1, 1):
            if abs(x + q * .5) < 4: S.pipe([(x, -1.72, 3.1), (x + q * .2, -1.72, 3.5), (x + q * .52, -1.72, 3.64)], .035, CREAM, seg=6, fil=.2); ring_(x + q * .17, -1.72, 3.56, .07, .014, CREAM, 10, 4)
    for z in (4.86, 4.06): S.box((w - .2, .08, .07), (0, -1.74, z), CREAM, bev=.012)
    for k in range(52): x = -3.8 + k * .149; S.box((.04, .04, .76), (x, -1.74, 4.46), CREAM, bev=0)
    for k, x in enumerate((-2.9, -1.0, 1.0, 2.9)): swag(x, 4.9, 1.75, .74, -1.79)
    signb(0, 7.28, 6.6, .62, MAR, CREAM, 'THE GOLDEN GOOSE HOTEL', .43, YEL)
    with S.at(3.55, -1.72, 3.0, rz=pi / 2):     # hanging goose sign, reads along the street
        S.box((.05, .05, .5), (0, 0, .5), IRON, bev=0)
S.group('b4')
with bld(0, 5):         # TWISTLE'S BICYCLES: teal clapboard
    w, H = 5, 6.7; hs = [hole(x, 4.75, 1.0, 1.35) for x in (-1.25, 1.25)]; M = mat('clapt', '#3f9e92', wear='#cfe6d8', wearamt=.3, var=.07); shell(w, H, M, .17, hs); [window(x, 4.75, 1.0, 1.35, CREAM, CREAM, CLY, 'gable') for x in (-1.25, 1.25)]
    shopfront(w, RED, CREAM, ('boots', 'jars'), door=.4); signb(0, 4.02, 4.5, .74, YEL, RED, "TWISTLE'S", .5, RED, sub='BICYCLES SOLD  ·  MENDED  ·  UNBENT', ss=.13); cornice(w, H - .1, CREAM, RED, .6); awning(0, 4.3, CLY, CLW, z0=3.5); [S.box((.18, .1, H - 3.6), (q * (w / 2 - .09), -.03, (H + 3.6) / 2), CREAM, bev=.012) for q in (-1, 1)]
    S.prism([(-1.2, H + .5), (1.2, H + .5), (0, H + 1.25)], -.1, .1, M); [S.box((1.46, .3, .09), (q * .63, -.04, H + .92), CREAM, bev=.012, rot=(0, q * .56, 0)) for q in (-1, 1)]; disc(0, H + .78, .17, .17, RED, -.11)
    bike(0, -.25, 5.0, m=RED, lean=0, s=.82); [S.box((.04, .3, .04), (q * .42, -.13, 5.28), IRON, bev=0) for q in (-1, 1)]     # a real bicycle hung on the front
S.group('b5')
with bld(5, 11.5):      # BUTTERWORTH'S BAKERY: honey brick
    w, H = 6.5, 7.2; WX = (-2.15, 0, 2.15); hs = [hole(x, 4.7, 1.15, 1.6) for x in WX]; shell(w, H, BR2, 0, hs); [window(x, 4.7, 1.15, 1.6, NAVY, WHITE, CLP, 'flat', panes=2) for x in WX]
    shopfront(w, NAVY, WHITE, ('bread', 'bread'), m2=TEAL); signb(0, 4.02, 5.8, .76, NAVY, WHITE, "BUTTERWORTH'S", .5, WHITE, sub='BAKERY  ·  PIES  ·  BUNS THE SIZE OF YOUR HEAD', ss=.13); cornice(w, H - .1, WHITE, NAVY, .7, .46); awning(-1.75, 2.6, CLP, CLW); awning(1.75, 2.6, CLP, CLW)
    [S.box((.34, .07, .22), (q * (w / 2 - .17), -.02, 3.75 + k * .44), WHITE, bev=.02) for q in (-1, 1) for k in range(8)]; S.box((w, .1, .07), (0, -.03, 4.55), WHITE, bev=.01)
    with S.at(1.1, .8, H): S.box((.9, .7, 2.0), (0, 1.2, .9), BR1, bev=0); S.box((1.05, .85, .14), (0, 1.2, 1.9), MORT, bev=.02); [S.lathe([(.12, 0), (.09, .4), (.12, .42), (.07, .42)], (q * .2, 1.2, 1.96), COP, 10) for q in (-1, 1)]
S.group('b6')
with bld(14.5, 20):     # FIZZ & FIG soda fountain: sage green clapboard, rounded top
    w, H = 5.5, 6.1; hs = [hole(x, 4.65, .9, 1.25) for x in (-1.7, 0, 1.7)]; M = mat('claps', '#f0a98f', wear='#fbe2d2', wearamt=.3, var=.07); shell(w, H, M, .17, hs); [window(x, 4.65, .9, 1.25, TEAL, WHITE, CLW, 'arch') for x in (-1.7, 0, 1.7)]
    shopfront(w, TEAL, WHITE, ('jars', 'jars')); signb(0, 4.0, 4.9, .7, TEAL, WHITE, 'SODA FOUNTAIN', .47, WHITE, sub='ICE CREAM  ·  PHOSPHATES  ·  COLD LEMONADE', ss=.12); awning(-1.35, 2.2, CLT, CLW); awning(1.35, 2.2, CLT, CLW)
    P = [(-w / 2, H), (w / 2, H), (w / 2, H + .4), (1.9, H + .4)] + [(1.9 * math.cos(a), H + .4 + 1.0 * math.sin(a)) for a in [i * pi / 14 for i in range(1, 14)]] + [(-1.9, H + .4), (-w / 2, H + .4)]; S.prism(P, -.03, .12, M); Q = P[2:]; S.pipe([(x, -.05, z) for x, z in Q], .07, WHITE, seg=8, fil=.02); S.text('FIZZ & FIG', .52, (0, -.04, H + .62), TEAL, font='slab'); S.text('EST. 1899', .2, (0, -.04, H + 1.05), RED, font='slab'); [S.box((.18, .1, H + .4 - 3.6), (q * (w / 2 - .09), -.04, (H + .4 + 3.6) / 2), WHITE, bev=.012) for q in (-1, 1)]
    S.box((w, .16, .1), (0, -.05, H), WHITE, bev=.012); S.box((w, .16, .1), (0, -.05, 4.45), WHITE, bev=.012)
# flags on the fronts
S.group('cloth')
for x, z, L_, rz in ((-16.5, 6.0, 1.9, .75), (-7.86, 6.0, 1.9, -.8), (4.86, 5.3, 1.6, .8), (8.25, 6.45, 1.8, -.75), (14.66, 5.5, 1.7, -.8)): flag(x, YF - .12, z, L_, rz)      # clear of the shop names
for x in (-19.0, -14.1): fan(x, 4.62 + 2.55, .5, YF - .02)
for x in (6.0, 10.5): fan(x, 6.85, .5, YF - .02)
for x, z in ((-11.22, 5.28), (-9.78, 5.28), (15.95, 5.6), (18.55, 5.6), (2.5, 4.95)): fan(x, z, .3, YF - .04)
# =============================================================== ALLEY: fence with posters, wagon, tree behind
S.group('wood')
for k in range(15): S.box((.19, .03, 2.1 + .06 * (k % 2)), (11.6 + k * .2, 9.6, 1.15), [OAK, GREYW, PINE][k % 3], bev=.006)
for z in (.6, 1.8): S.box((3.0, .06, .1), (13, 9.64, z), OAKD, bev=0)
S.group('signs'); poster('fair', 12.25, 1.5, .85, 1.25, 9.575, .03); poster('run', 13.2, 1.45, .8, 1.15, 9.575, -.03); poster('tonic', 14.02, 1.55, .6, .9, 9.575, .02)
S.group('wood')
def wagon(x, y, z, rz=0, m=RED, m2=YEL, load='barrels', s=1):
    with S.at(x, y, z, rz=rz, sc=s):
        for X, R_ in ((-.85, .5), (.85, .42)): [wheel(X, q * .68, R_ + .03, R_, m2, 12) for q in (-1, 1)]; S.cyl(.035, 1.3, (X, 0, R_ + .03), IRON, 'y', 8)
        S.box((2.5, 1.05, .08), (0, 0, .72), OAKD, bev=.01); [S.box((2.5, .05, .32), (0, q * .52, .92), m, bev=.012) for q in (-1, 1)]; [S.box((.05, 1.05, .32), (q * 1.24, 0, .92), m, bev=.012) for q in (-1, 1)]; [S.box((2.3, .012, .03), (0, q * .55, .92 + d), m2, bev=0) for q in (-1, 1) for d in (-.1, .1)]
        S.box((.4, 1.0, .07), (.75, 0, 1.38), LEA, bev=.03); S.box((.06, 1.0, .36), (.54, 0, 1.55), LEA, bev=.025); [S.pipe([(.75 + a * .16, q * .44, 1.05), (.75 + a * .16, q * .44, 1.36)], .016, IRON, seg=5) for a in (-1, 1) for q in (-1, 1)]; S.box((.06, 1.0, .4), (1.32, 0, 1.12), m, bev=.012, rot=(0, .35, 0)); [S.pipe([(1.2, q * .25, .6), (1.8, q * .3, .5), (2.6, q * .34, .18)], .03, m2, seg=6, fil=.3) for q in (-1, 1)]
        if load == 'barrels': [barrel(-.8 + .5 * (k % 3), -.22 + .46 * (k // 3), .76, .85) for k in range(5)]
        elif load == 'hay': [S.box((.62, .42, .36), (-.75 + .66 * (k % 2), -.24 + .48 * (k // 2 % 2), .95 + .37 * (k // 4)), HAY, bev=.04, rot=(0, 0, J(.08))) for k in range(6)]
def barrel(x, y, z, s=1, m=OAK, top=True, lid=OAKD):
    S.lathe([(0, 0), (.2, 0), (.24, .14), (.26, .33), (.24, .52), (.2, .66), (.185, .66), (.185, .62), (0, .62)], (x, y, z), m, 16, sc=(s, s, s)); [S.lathe([(q[0], q[1] - .025), (q[0] + .012, q[1] - .025), (q[0] + .012, q[1] + .025), (q[0], q[1] + .025)], (x, y, z), IRON, 16, sc=(s, s, s)) for q in ((.208, .05), (.252, .22), (.252, .44), (.208, .61))]
def crate(x, y, z, w=.55, h=.42, d=.4, rz=0, m=PINE, t=None):
    with S.at(x, y, z, rz=rz):
        S.box((w - .04, d - .04, h - .02), (0, 0, h / 2), OAKD, bev=0); [S.box((w, .025, h / 3 - .014), (0, -d / 2 + .01, (k + .5) * h / 3), m, bev=.004) for k in range(3)]; [S.box((.025, d, h / 3 - .014), (q * (w / 2 - .01), 0, (k + .5) * h / 3), m, bev=.004) for k in range(3) for q in (-1, 1)]; S.box((w, d, .025), (0, 0, h), m, bev=.004); [S.box((.05, .03, h), (q * (w / 2 - .03), -d / 2 - .008, h / 2), m, bev=.004) for q in (-1, 1)]
        if t: S.text(t, .11, (0, -d / 2 - .0055, h / 2), MAR)
S.group('props'); wagon(13.0, 8.45, .1, 0, GRN, YEL, 'barrels'); poster('fair', -12.72, 1.75, .01, .01, 7) if False else None
# =============================================================== KERB y 4.1..4.9: rails, trough, barrels, crates, lamps, poles
S.group('kerb')
def rail(x0, x1, y=4.55):
    n = max(2, round((x1 - x0) / 1.2) + 1)
    for i in range(n): x = x0 + (x1 - x0) * i / (n - 1); S.cyl(.055, 1.0, (x, y, .5), OAKD, seg=8, bev=.02); ring_(x, y - .07, .72, .045, .009, IRON, 10, 4)
    S.pipe([(x0 - .15, y, .95), (x1 + .15, y, .95)], .05, OAK, seg=8)
rail(-14.7, -12.4); rail(1.6, 4.0); rail(16.2, 18.4)
with S.at(-6.7, 4.5, 0):      # horse trough with a pump
    S.box((1.7, .55, .08), (0, 0, .12), OAKD, bev=.01); [S.box((1.7, .06, .42), (0, q * .26, .32), OAK, bev=.012, rot=(q * -.12, 0, 0)) for q in (-1, 1)]; [S.box((.06, .56, .44), (q * .82, 0, .31), OAK, bev=.012) for q in (-1, 1)]; S.box((1.58, .46, .02), (0, 0, .44), mat('water', '#79bcd0', 'flat', grime=.2), bev=0); poly([(0, 0)] * 3, WHITE, 0) if False else None; [S.box((.05, .62, .48), (q * .5, 0, .3), IRON, bev=.01) for q in (-1, 1)] if False else None; S.box((.8, .012, .2), (0, -.335, .33), PAPER, bev=0, rot=(-.12 * -1, 0, 0)) if False else None
    S.cyl(.07, .95, (1.08, 0, .47), GRN, seg=12); S.lathe([(.1, 0), (.1, .05), (.06, .12), (0, .16)], (1.08, 0, .95), GRN, 12); S.pipe([(1.08, 0, .82), (.86, 0, .84), (.78, 0, .7)], .035, GRN, seg=8, fil=.08); S.pipe([(1.08, 0, 1.0), (1.3, 0, 1.12), (1.52, 0, .72)], .02, GRN, seg=6, fil=.1); S.cyl(.12, .06, (1.08, 0, .04), IRON, seg=12)
for x, y, s in ((-19.0, 4.55, 1), (-18.45, 4.6, .9), (-1.75, 4.5, 1), (-1.2, 4.62, .85), (11.1, 4.5, 1), (11.65, 4.6, .92), (11.35, 4.5, .8)):
    if s != .8: barrel(x, y, .03, s)
S.group('apples'); 
for bx, by, bz, bs, m in ((-1.75, 4.5, .68, 1, RED), (11.1, 4.5, .68, 1, mat('applg', '#9cc044', 'flat', grime=.3))):
    [S.sph(.055, (bx + .13 * math.sqrt(k / 16) * math.cos(k * 2.4), by + .13 * math.sqrt(k / 16) * math.sin(k * 2.4), bz + .02 - k * .002), m, seg=8) for k in range(16)]
S.group('kerb')
crate(9.0, 4.55, .03, rz=.1, t='EGGS'); crate(9.62, 4.6, .03, .5, .36, rz=-.12, t='TEA'); crate(9.25, 4.6, .46, .5, .36, rz=-.05, t='PEARS'); crate(-10.9, 4.5, .03, .6, .45, rz=-.08, t='SOAP'); crate(19.4, 4.5, .03, .6, .42, rz=.06, t='FIGS')
[S.box((.75, .42, .38), (6.3 + .78 * k - .39 * (k == 2), 4.55 + J(.03), .22 + .38 * (k == 2)), HAY, bev=.04, rot=(0, 0, J(.06))) for k in range(3)]; [S.box((.02, .43, .39), (6.3 + .78 * (k // 2) - .39 * (k > 3) - .39 * (k > 3) + (.2 if k % 2 else -.2), 4.55, .22 + .38 * (k > 3)), LEA, bev=0) for k in range(6)] if False else None
wheel(-15.2, 4.72, .52, .5, YEL, 12) if False else None
def lamp(x, y=4.62):
    S.lathe([(.17, 0), (.17, .1), (.1, .18), (.12, .4), (.06, .5), (.045, 1.4), (.07, 1.45), (.045, 1.5), (.035, 2.9), (.08, 2.98), (.05, 3.05)], (x, y, 0), GRN, 12); S.pipe([(x - .3, y, 2.72), (x + .3, y, 2.72)], .018, GRN, seg=6); [S.sph(.035, (x + q * .3, y, 2.72), BRASS, seg=6) for q in (-1, 1)]
    S.lathe([(.09, 0), (.17, .42)], (x, y, 3.06), GLOB, 6); [S.pipe([(x + .092 * math.cos(a), y + .092 * math.sin(a), 3.06), (x + .175 * math.cos(a), y + .175 * math.sin(a), 3.48)], .013, GRN, seg=4) for a in [k * math.tau / 6 for k in range(6)]]; S.lathe([(.21, 0), (.2, .03), (.09, .17), (.05, .2), (.05, .26), (0, .3)], (x, y, 3.48), GRN, 6)
for x in (-16.6, -4.0, 5.3, 15.0): lamp(x)
for x, m1 in ((-4.0, CLR), (5.3, CLB), (15.0, CLR), (-16.6, CLB)): [S.pipe([(x + .062 * math.cos(k * .7 + p), 4.62 + .062 * math.sin(k * .7 + p), 1.5 + k * .075) for k in range(17)], .02, m, seg=4, fil=0) for p, m in ((0, m1), (pi, CLW))]
S.group('poles')
def tpole(x, y, H=8.6):
    S.lathe([(.14, 0), (.12, H * .5), (.095, H)], (x, y, 0), BARK, 10); S.lathe([(.095, 0), (0, .06)], (x, y, H), BARK, 10)
    for z in (H - .35, H - .95): S.box((.09, 1.7, .11), (x + .1, y, z), OAKD, bev=.012); [S.lathe([(.03, 0), (.045, .05), (.03, .1), (.0, .12)], (x + .1, y + q, z + .055), TEAL, 8) for q in (-.75, -.42, .42, .75)]
    [S.pipe([(x + .09 * (k % 2 * 2 - 1), y - .1, 1.2 + k * .35), (x + .16 * (k % 2 * 2 - 1), y - .1, 1.2 + k * .35)], .012, IRON, seg=4) for k in range(18)] if y > 0 else None
PY = 4.72; PH = 8.6
for x in (-10, 10): tpole(x, PY)
for z in (PH - .35 + .15, PH - .95 + .15):      # wires: poles every 20 m, cut at the tile edge at the lowest point
    for q in (-.75, -.42, .42, .75):
        for a, b, t0, t1 in ((-10, 10, 0, 1), (10, 30, 0, .5), (-30, -10, .5, 1)): S.pipe([(a + .1 + (b - a) * t, PY + q, z - .55 * 4 * t * (1 - t)) for t in [t0 + (t1 - t0) * i / 10 for i in range(11)]], .009, INK, seg=3, fil=0)
S.group('kerbposters'); poster('run', -10, 1.75, .5, .74, PY - .135, .03); poster('fair', 10, 1.8, .52, .78, PY - .135, -.03); 
with S.at(-10, PY, 0, rz=pi / 2): poster('fair', 0, 1.75, .5, .74, -.135)
with S.at(-10, PY, 0, rz=-pi / 2): poster('tonic', 0, 1.7, .46, .7, -.135)
with S.at(10, PY, 0, rz=pi / 2): poster('run', 0, 1.75, .5, .74, -.135)
with S.at(10, PY, 0, rz=-pi / 2): poster('lost', 0, 1.7, .46, .66, -.135)
# pennant strings over the road, pole to pole
S.group('cloth')
def string(x, y0, z0, y1, z1, sag, n, dx=0, sw=0):
    P = lambda t: (x + dx * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t - sag * 4 * t * (1 - t)); S.pipe([P(i / 24) for i in range(25)], .012, CLW, seg=4, fil=0); ms = [CLR, CLW, CLB]
    for i in range(n):
        a, b = P((i + .12) / n), P((i + .88) / n); c = [(a[k] + b[k]) / 2 for k in range(3)]; h = .52; w = J(.09) + .05
        S.add([a, b, (c[0] + w * .5, (a[1] * .25 + b[1] * .75), c[2] - h * .5), (c[0] + w, c[1], c[2] - h), (c[0] + w * .5, (a[1] * .75 + b[1] * .25), c[2] - h * .5)], [[0, 1, 2, 3, 4]], ms[i % 3])
YP = -10.75
for x in (-10, 10): string(x, PY, 6.6, YP, 6.3, .55, 30)
string(0, YF - .2, 7.6, YP, 6.3, .7, 34, 0)
S.group('poles'); 
for x in (-10, 0, 10): S.lathe([(.1, 0), (.08, 3), (.055, 6.4)], (x, YP, 0), WHITE, 10); S.sph(.1, (x, YP, 6.46), BRASS, seg=10); [S.pipe([(x + (.105 - .006 * k * .3) * math.cos(k * .8), YP + (.105 - .006 * k * .3) * math.sin(k * .8), .4 + k * .1) for k in range(30)], .02, CLR, seg=4, fil=0)]
# =============================================================== NEAR SIDE beyond z 10.4: picket fence, trees, two houses, spectators at the fence
S.group('fence')
for k in range(160):
    x = -20 + (k + .5) * .25
    if 3.0 < x < 4.4: continue
    S.prism([(x - .055, .12), (x + .055, .12), (x + .055, .86), (x, .96), (x - .055, .86)], -11.02, -10.99, WHITE)
for a, b in ((-20, -10), (-10, 0), (0, 3), (4.4, 12), (12, 20)): [S.box((b - a, .05, .08), ((a + b) / 2, -11.05, z), WHITE, bev=0) for z in (.32, .7)]
for x in [-19 + 2 * k for k in range(20)]:
    if not 2.9 < x < 4.5: S.box((.11, .11, 1.05), (x, -11.08, .52), WHITE, bev=.012); S.sph(.07, (x, -11.08, 1.09), WHITE, seg=8)
def tree(x, y, H, R_, seed=0, leaves=430, z0=0):
    q = random.Random(seed); S.group('trees'); S.pipe([(x, y, z0 - .1), (x + .08, y, z0 + H * .28), (x - .05, y + .05, z0 + H * .55)], .17 * H / 6, BARK, seg=9, fil=.6); L_ = []
    for k in range(7):
        a = k * math.tau / 6 + q.random(); d = R_ * .55 if k < 6 else 0; c = Vector((x + d * math.cos(a), y + d * math.sin(a), z0 + H * (.62 + .16 * q.random()) if k < 6 else z0 + H * .84)); rr = R_ * q.uniform(.5, .62); L_.append((c, rr)); S.pipe([(x, y, z0 + H * .42), tuple(c - Vector((0, 0, rr * .3)))], .05 * H / 6, BARK, seg=5); S.sph(rr * .86, tuple(c), LEAFD, seg=9)
    for k in range(leaves):
        c, rr = L_[k % 7]; n = Vector((q.gauss(0, 1), q.gauss(0, 1), q.gauss(.15, 1))).normalized(); p = c + n * rr * q.uniform(.86, 1.08); t = n.cross(Vector((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1)))).normalized(); b = n.cross(t); n = (n + Vector((0, 0, .2))).normalized(); s = q.uniform(.17, .3) * (R_ / 1.8) ** .5
        lit = n.z * .6 - n.x * .2 - n.y * .1; m = LEAF[3 if lit > .55 else 1 if lit > .2 else 0 if lit > -.2 else 2] if q.random() < .75 else q.choice(LEAF); S.add([tuple(p + v) for v in (t * s, b * s * .62 - n * s * .15, -t * s, -b * s * .62 - n * s * .15)] , [[0, 1, 2, 3]], m)
for i, (x, y, H, R_) in enumerate(((-17.2, -13.6, 6.2, 2.0), (-7.4, -13.2, 5.4, 1.75), (6.6, -13.4, 5.6, 1.8), (17.0, -13.8, 6.4, 2.0))): tree(x, y, H * 1.15, R_ * 1.12, i, 560)
for i, (x, y, H, R_) in enumerate(((-19.2, -16.5, 6.6, 2.1), (-5.4, -16.8, 7.0, 2.2), (6.4, -17.0, 7.2, 2.2), (17.6, -18, 7.2, 2.3))): tree(x, y, H, R_, 40 + i, 380)
for i, (x, y, H, R_) in enumerate(((13.4, 15.0, 7.6, 2.5), (10.6, 17.5, 8.8, 2.6), (16.6, 17.8, 8.2, 2.6), (-13.5, -21.5, 7, 2.6), (-4.0, -22.0, 7.5, 2.7), (3.6, -21.5, 6.8, 2.5), (18.6, -22, 7.4, 2.6))): tree(x, y, H, R_, 20 + i, 300)
S.group('trees')
for k in range(40):        # hedge line closes the view
    x = -20 + (k + .5); S.sph(1, (x, -24.2, .7), LEAFD, sc=(.75, .8, 1.1 + .25 * math.sin(k * 2.1)), seg=8)
    for j in range(11): a = r.uniform(0, pi); p = Vector((x + .75 * math.cos(a), -24.2 + .8 * math.sin(a) * .9 + .1, .3 + 1.6 * r.random())); s = r.uniform(.2, .34); t = Vector((r.gauss(0, 1), .3, r.gauss(0, 1))).normalized(); b = Vector((0, 1, .4)).cross(t).normalized(); S.add([tuple(p + v) for v in (t * s, b * s * .6, -t * s, -b * s * .6)], [[0, 1, 2, 3]], LEAF[(j + k) % 4])
for k in range(34):        # flower bushes behind the fence
    x = -19.5 + k * 1.17
    if 2.4 < x < 5: continue
    y = -11.9 + J(.15); S.sph(.38, (x, y, .3), LEAFD, seg=8); c = FL[k % 5]
    for j in range(16): a, b = r.uniform(0, 6.28), r.uniform(.1, 1.3); n = Vector((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b))); p = Vector((x, y, .3)) + n * .4; (S.sph(.055, tuple(p), c, seg=6) if j % 2 else S.add([tuple(p + v) for v in (Vector((.1, .03, .05)), Vector((0, .02, .1)), Vector((-.1, 0, .03)), Vector((0, 0, -.08)))], [[0, 1, 2, 3]], LEAF[j % 4]))
S.group('house')
def house(x, y, w, H, M, roof, trim=WHITE):
    with S.at(x, y, 0, rz=pi):         # front faces the road (+y)
        hs = [hole(q * w * .3, 1.1, .85, 1.3) for q in (-1, 1)] + [hole(q * w * .25, 3.6, .8, 1.15) for q in (-1, 1)]; wall(-w / 2, w / 2, .5, H, hs, M, .19); [window(q * w * .3, 1.1, .85, 1.3, trim, trim, CLW, 'flat') for q in (-1, 1)]; [window(q * w * .25, 3.6, .8, 1.15, trim, trim, CLR, 'gable') for q in (-1, 1)]; S.box((w + .1, .1, .5), (0, .02, .25), BR1, bev=0)
        [side(q * w / 2, .5, H, 5, M, q, .19) for q in (-1, 1)]; S.prism([(-w / 2, H), (w / 2, H), (0, H + w * .42)], 0, .1, M); a = math.atan2(w * .42, w / 2); LR = math.hypot(w * .42, w / 2) + .45
        for q in (-1, 1):
            for k in range(9): t = (k + .5) / 9; S.box((LR / 9 + .05, 5.8, .05), (q * (w / 2 + .32) * (1 - t) , 2.5, H - .22 + (w * .42 + .24) * t + .03), roof, bev=0, rot=(0, q * a * .92, 0))
            S.box((LR, .08, .2), (q * (w / 4 + .15), -.36, H + w * .21 - .02), trim, bev=.01, rot=(0, q * a, 0))
        disc(0, H + w * .16, .28, .28, trim, -.02); disc(0, H + w * .16, .2, .2, GLASS, -.035)
        S.box((w + .3, 1.7, .12), (0, -.85, .5), GREYW, bev=0); S.box((w + .3, .06, .4), (0, -1.66, .28), trim, bev=0); S.box((w + .6, 2.0, .1), (0, -.95, 3.0), roof, bev=.02, rot=(.12, 0, 0)); S.box((w + .4, .08, .2), (0, -1.68, 2.82), trim, bev=.01); [S.lathe([(.08, 0), (.05, .15), (.05, 2.1), (.08, 2.25)], (X, -1.6, .55), trim, 10) for X in (-w / 2, -w * .18, w * .18, w / 2)]
        for q in (-1, 1): S.box((w * .32, .05, .06), (q * w * .34, -1.6, 1.3), trim, bev=0); [S.box((.035, .035, .75), (q * (w * .18 + .1 + k * .15), -1.6, .93), trim, bev=0) for k in range(int(w * .3 / .15))]; swag(q * w * .34, 1.36, w * .28, .5, -1.64)
        S.box((.95, .06, 2.1), (0, -.02, 1.6), GRN, bev=.01); S.box((.55, .03, .9), (0, -.055, 2.0), GLASS2, bev=0); [S.box((1.4, .3, .17), (0, -1.85 - .3 * k, .38 - .17 * k), GREYW, bev=.01) for k in range(3)]; S.box((.7, .7, 2.2), (w * .3, 2.2, H + w * .3), BR1, bev=0); S.box((.85, .85, .14), (w * .3, 2.2, H + w * .3 + 1.12), MORT, bev=.02)
house(-12.2, -16.8, 6.0, 5.4, mat('claph', '#fbf4e2', wear='#e8dcc0', var=.05), mat('roofr', '#a8483c', 'wood', col2='#8a362f')); house(12.0, -17.0, 6.4, 5.4, mat('claph2', '#f2cf74', wear='#fbeac0', var=.05), mat('roofs', '#4f6f86', 'wood', col2='#3d5668'))
with S.at(.9, -15.2, 0):        # bandstand
    oc = [(2.0 * math.cos(pi / 8 + k * pi / 4), 2.0 * math.sin(pi / 8 + k * pi / 4)) for k in range(8)]; S.lathe([(2.2, 0), (2.2, .62), (2.3, .64), (2.3, .74), (0, .74)], (0, 0, 0), WHITE, 8, rot=(0, 0, pi / 8)); S.lathe([(2.55, 0), (2.62, .1), (1.3, 1.05), (.5, 1.35), (.42, 1.75), (.5, 1.8), (.0, 2.6)], (0, 0, 3.15), mat('roofg', '#3a8a72', 'wood', col2='#2c6f5c'), 8, rot=(0, 0, pi / 8)); S.lathe([(0, .1), (2.5, .02)], (0, 0, 3.12), CREAM, 8, rot=(0, 0, pi / 8)); S.sph(.14, (0, 0, 5.8), BRASS, seg=10)
    for k in range(8):
        a, b = oc[k], oc[(k + 1) % 8]; S.lathe([(.09, 0), (.06, .15), (.06, 2.2), (.1, 2.45)], (*a, .72), WHITE, 8); m_ = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); an = math.atan2(b[1] - a[1], b[0] - a[0])
        with S.at(*m_, 0, rz=an + pi if False else an):
            S.box((1.5, .06, .07), (0, 0, 1.55), WHITE, bev=0); S.box((1.5, .08, .3), (0, 0, 3.05), RED, bev=0); [S.box((.04, .04, .75), (-.6 + .2 * j, 0, 1.15), WHITE, bev=0) for j in range(7)]
        with S.at(*m_, 0, rz=an + pi): swag(0, 1.6, 1.35, .55, -.04) if m_[1] > -.5 else None
# path from the gate, low clutter near the fence
S.group('props')
with S.at(8.6, -10.2, .05): S.box((1.3, .4, .06), (0, 0, .45), GRN, bev=.012); [S.box((.07, .34, .45), (q * .5, 0, .22), IRON, bev=.01) for q in (-1, 1)]; S.box((1.3, .05, .1), (0, -.2, .62), GRN, bev=.012); S.box((1.3, .05, .1), (0, -.24, .78), GRN, bev=.012); [S.box((.05, .05, .42), (q * .5, -.21, .62), IRON, bev=0) for q in (-1, 1)]
barrel(-13.9, -10.3, .05, .95); crate(-14.6, -10.25, .06, .6, .42, rz=.2)
# =============================================================== THE CROWD: pearly round heads, dot eyes, 1904 summer best
HEADS = [mat('hd%d' % i, c, var=.012, grime=.1) for i, c in enumerate(['#fdf9f3', '#f8f3f4', '#fff7ea'])]
CO = [mat('co%d' % i, c, 'cloth', grime=.25, var=.035) for i, c in enumerate(['#b5302e', '#2d5296', '#2f7d58', '#d49a35', '#8a5a3c', '#7c3b52', '#2b8689', '#6b7488', '#5b4a78', '#d9643a', '#4a7fb8', '#3b4a63'])]
DR = [mat('dr%d' % i, c, 'cloth', grime=.25, var=.035) for i, c in enumerate(['#fbf3e2', '#f3b9b8', '#a9cfe6', '#f4d27a', '#b9dcb0', '#c9b3e0', '#e8584c', '#3f78b8', '#2f8f7a', '#fbf3e2'])]
HR = [mat('hr%d' % i, c, 'flat', grime=.2) for i, c in enumerate(['#2c211f', '#5a3420', '#a8622c', '#e0b050', '#c9c6c8', '#8a3a22'])]
STRAW = mat('straw', '#f0d08a', 'cloth', grime=.2, var=.05); FELT = [mat('felt%d' % i, c, 'cloth', grime=.15, var=.03) for i, c in enumerate(['#33303a', '#6a4630', '#5c5a66', '#3a4a6e'])]; TWEED = [mat('tw%d' % i, c, 'cloth', grime=.2) for i, c in enumerate(['#8a7452', '#6d7a5a', '#7a5a48', '#5f6b80'])]; TROU = [mat('tr%d' % i, c, 'cloth', grime=.2) for i, c in enumerate(['#3f4258', '#6a5444', '#7c8290', '#4a4038'])]; TONG = mat('tong', '#e0574f', 'flat', grime=0); SHOE = mat('shoe', '#2e2628', 'flat', grime=0)
hx, hy, hz = .255, .17, .24
def person(kind='man', lod=0, pose=None, hat=None, face=None, coat=None):
    """standing, feet on z 0, looks along -y; kind man | lady | boy | girl"""
    seg = [14, 10, 9][lod]; ps = [6, 5, 4][lod]; fem = kind in ('lady', 'girl'); kid = kind in ('boy', 'girl'); hr = r.choice(HR[:4] if kid else HR); hd = r.choice(HEADS); tilt = J(.09)
    sleeves = not fem and r.random() < .5; vest = r.choice(CO); co = coat or (r.choice(DR) if fem else CLW if sleeves else r.choice(CO)); acc = r.choice([c for c in CO[:4] + CO[8:11] if c is not co]); z = (1.6 if not fem else 1.56) + J(.04) - (.0 if not kid else .05); sh = z - .32; w = r.uniform(.17, .205); hip = .7
    if fem:
        L_ = .03 if not kid else .42; S.lathe([(.0, L_ + .01), (.33, L_), (.335, L_ + .05), (.27, L_ + .3), (.2, .62), (.125, .88)], (0, .04, 0), co, [18, 14, 9][lod], sc=(1, .82, 1))
        if lod < 2: S.lathe([(.336, L_ + .07), (.322, L_ + .13)], (0, .04, 0), acc, [18, 14, 9][lod], sc=(1.012, .84, 1))
        S.lathe([(.128, .86), (.132, .93)], (0, .04, 0), acc, seg, sc=(1.05, .87, 1)); S.lathe([(.125, .92), (.19, 1.04), (.19, sh - .08), (.13, sh + .04), (.065, sh + .1)], (0, .04, 0), co if r.random() < .6 else CLW, seg, sc=(1, .8, 1)); S.lathe([(.07, sh + .04), (.075, sh + .13)], (0, .03, 0), CLW, seg)
        if kid: [S.pipe([(q * .08, .04, .5), (q * .08, .04, .05)], .045, CLW, seg=ps) for q in (-1, 1)]
    else:
        body = vest if sleeves else co; S.lathe([(w * .8, hip - .08), (w * 1.04, hip + .04), (w * 1.0, hip + .28), (w * 1.0, sh - .1), (w * .6, sh + .03), (.065, sh + .1)], (0, .05, 0), body, seg, sc=(1, .8, 1)); tm = r.choice(TROU)
        for q in (-1, 1): (S.pipe([(q * .09, .05, hip + .02), (q * .1, .05, .06)], .068, tm, seg=ps) if not kid else (S.pipe([(q * .09, .05, hip + .02), (q * .1, .05, .36)], .08, tm, seg=ps), S.pipe([(q * .1, .05, .4), (q * .1, .05, .05)], .045, r.choice([INK, CLW]) if lod < 0 else INK, seg=ps)))
        if lod < 2: S.prism([(-.07, sh + .05), (0, sh - .2), (.07, sh + .05)], -.125 * (w / .19) - .005, -.06, CLW); (S.box((.034, .012, .17), (0, -.137 * (w / .19), sh - .06), acc, bev=0, rot=(-.08, 0, 0)) if r.random() < .55 else [S.prism([(0, sh + .02), (q * .065, sh + .055), (q * .065, sh - .015)][::q], -.15, -.13, acc) for q in (-1, 1)]); [S.sph(.012, (0, -.158 * (w / .19), sh - .23 - k * .08), BRASS, seg=6) for k in range(3 if lod == 0 else 0)]
        S.lathe([(.075, sh + .06), (.072, sh + .13)], (0, .04, 0), CLW, seg)
    for q in (-1, 1): S.sph(.062, (q * .1, .0, .0), SHOE, sc=(.9, 1.75, .9), seg=8, half=True) if not fem or kid else None
    with S.at(0, 0, z, ry=tilt, rx=J(.05)):
        S.sph(1, (0, 0, 0), hd, sc=(hx, hy, hz), seg=[20, 14, 12][lod])
        def on(x, zz, o=.006): return (x, -hy * math.sqrt(max(.05, 1 - (x / hx) ** 2 - (zz / hz) ** 2)) - o, zz)
        def blob(x, zz, a, b, m, n=[10, 8, 6][lod], o=.006): S.add([on(x + a * math.cos(i * math.tau / n), zz + b * math.sin(i * math.tau / n), o) for i in range(n)], [list(range(n))], m)
        gx = J(.035); e = 1 if lod < 2 else 1.2; f = face or r.choice(['smile', 'smile', 'o', 'shout', 'shout', 'grin'])
        for q in (-1, 1): blob(gx + q * .078, .0, .021 * e, (.029 if f != 'o' else .036) * e, INK)
        def arc(cz, ww, k, m, th=.007, x0=0): n = 5 if lod < 2 else 3; V = [on(gx + x0 + ww * (2 * i / n - 1), cz + k * (2 * i / n - 1) ** 2 + o) for i in range(n + 1) for o in (-th * e, th * e)]; S.add(V, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(n)], m)
        if f == 'smile': arc(-.105, .055, .035, INK)
        elif f == 'grin': P = [on(gx + .065 * math.cos(a), -.085 + .055 * math.sin(a), .006) for a in [pi + i * pi / 8 for i in range(9)]]; S.add(P, [list(range(9))], INK); P = [on(gx + .052 * math.cos(a), -.09 + .018 * math.sin(a), .011) for a in [pi + i * pi / 6 for i in range(7)]]; S.add(P, [list(range(7))], CLW)
        elif f == 'o': blob(gx, -.11, .026, .034, INK)
        else: blob(gx, -.105, .05, .045, INK); blob(gx, -.124, .03, .018, TONG, o=.011)
        if lod < 2: [arc(.075, .032, -.012, hr if hr is not HR[4] else INK, .005, q * .08) for q in (-1, 1)]
        if fem and lod < 2: [blob(gx + q * .125, -.06, .026, .017, mat('blush', '#f6b9ae', 'flat', grime=0), o=.004) for q in (-1, 1)]
        if kind == 'man' and r.random() < .42:      # moustache
            for q in (-1, 1): S.add([on(gx + q * a, b, .013) for a, b in ((0, -.045), (.035, -.042), (.075, -.056), (.105, -.044), (.085, -.078), (.03, -.076), (0, -.066))][::q], [[6, 5, 4, 3, 2, 1, 0]], hr)
        def cap(m, k=1.06, tb=-.42, zs=1.03): S.lathe([(math.cos(a), math.sin(a)) for a in [i * pi / 2 / 4 for i in range(5)]], (0, .012, .035), m, seg, rot=(tb, 0, 0), sc=(hx * k, hy * k * 1.1, hz * zs * .9))
        cap(hr)
        if fem: S.sph(.11, (0, .06, .2), hr, seg=[10, 8, 6][lod]) if not kid else [(S.pipe([(q * .24, .02, .02), (q * .3, .02, -.12), (q * .27, .02, -.26)], .042, hr, seg=ps), S.box((.11, .05, .06), (q * .26, -.02, .0), acc, bev=.015, seg=1)) for q in (-1, 1)]
        h = hat or r.choice({'man': ['boater', 'boater', 'bowler', 'bowler', 'topper', 'flat', 'flat', 'none'], 'lady': ['wide', 'wide', 'wide', 'plume', 'plume', 'boater', 'none'], 'boy': ['flat', 'flat', 'boater', 'none'], 'girl': ['bonnet', 'boater', 'none']}[kind]); sg = seg + 4
        if h == 'boater':
            with S.at(0, .0, .135, rx=-.09, ry=J(.07)): S.lathe([(0, -.012), (1.0, -.012), (1.0, .008), (.63, .01), (.63, .115), (0, .118)], (0, .01, 0), STRAW, sg, sc=(.36, .28, 1)); S.lathe([(.645, .012), (.645, .07)], (0, .01, 0), r.choice([CLR, CLB, FELT[0]]), sg, sc=(.36, .28, 1))
        elif h == 'bowler':
            m = r.choice(FELT)
            with S.at(0, .0, .12, rx=-.09): S.lathe([(0, -.012), (.93, -.01), (1.0, .035), (.96, .035), (.7, .012), (.69, .1), (.6, .19), (.36, .245), (0, .26)], (0, .01, 0), m, sg, sc=(.325, .255, 1)); S.lathe([(.705, .014), (.7, .06)], (0, .01, 0), INK if m is not FELT[0] else CO[0], sg, sc=(.327, .258, 1))
        elif h == 'topper':
            with S.at(0, .0, .13, rx=-.07): S.lathe([(0, -.012), (.95, -.012), (1.0, .03), (.96, .03), (.68, .012), (.65, .2), (.7, .36), (0, .365)], (0, .01, 0), FELT[0], sg, sc=(.32, .255, 1)); S.lathe([(.692, .014), (.675, .08)], (0, .01, 0), CO[0], sg, sc=(.325, .26, 1))
        elif h == 'flat': m = r.choice(TWEED); S.lathe([(.96, 0), (1.12, .04), (1.05, .1), (.55, .15), (0, .16)], (0, .025, .1), m, seg, sc=(.265, .22, 1), rot=(-.02, 0, 0)); S.lathe([(0, .0), (1, -.01), (1, .014), (0, .022)], (0, -.12, .11), m, seg, sc=(.18, .13, 1), rot=(.2, 0, 0)); S.sph(.022, (0, .03, .265), m, seg=6)
        elif h in ('wide', 'plume'):
            m = r.choice([STRAW, STRAW, CLW, DR[1], DR[2], CO[5], FELT[3], CO[0], CO[2]])
            with S.at(0, .0, .15, rx=-.1, ry=J(.12)):
                S.grid(lambda u, v: (.47 * (.3 + .7 * v) * math.cos(u * math.tau), .01 + .33 * (.3 + .7 * v) * math.sin(u * math.tau), .022 * math.sin(u * math.tau * 3) * v), sg + 4, 2, m) if False else S.lathe([(0, -.02), (.6, -.015), (1.0, .015), (1.0, .035), (.45, .02), (.43, .13), (.3, .17), (0, .175)], (0, .01, 0), m, sg + 4, sc=(.41, .31, 1)); S.lathe([(.46, .022), (.45, .08)], (0, .01, 0), acc, sg, sc=(.41, .31, 1))
                if h == 'wide': [S.sph(.068, (.18 * math.cos(a) , -.0 + .14 * math.sin(a), .075 + J(.012)), FL[(k + int(tilt * 90)) % 5], seg=[8, 7, 6][lod]) for k, a in enumerate([-2.9, -2.3, -1.75, -1.2, -.6])]; [S.sph(.04, (.25 * math.cos(a), .19 * math.sin(a), .05), LEAF[2], seg=6) for a in (-2.6, -1.5, -.8)] if lod < 2 else None
                else: [S.pipe([(.17, -.02, .06), (.26 + d, .0, .2 + d), (.16 + d, .06, .34 + d * .4), (.02 + d, .1, .33 + d * .3)], .035, r.choice([CLW, CLR, CLY]) if d else CLW, seg=5, fil=.1) for d in (0, .05)]
        elif h == 'bonnet': S.lathe([(math.cos(a), math.sin(a)) for a in [-.9 + i * (pi / 2 + .9) / 6 for i in range(7)]], (0, .08, .01), CLW, seg, rot=(-.2, 0, 0), sc=(hx * 1.16, hy * 1.25, hz * 1.17)); S.prism([(0, -.23), (.09, -.19), (.09, -.28)], -.12, -.08, acc); S.prism([(0, -.23), (-.09, -.28), (-.09, -.19)], -.12, -.08, acc)
    p = pose or r.choice(['up', 'up', 'one', 'hatwave', 'hanky', 'clap', 'clap', 'shout', 'flag', 'flag', 'hip'] + (['parasol'] * 2 if kind == 'lady' and lod == 0 else [])); sl = co if not fem else (co if r.random() < .5 else CLW); sx = w * .82 if not fem else .15
    def A(q, el, h_): S.pipe([(q * sx, .04, sh - .04), el, h_], .045 if not fem else .042, sl, seg=ps, fil=.07, arc=2); S.sph(.05, h_, hd, seg=[8, 6, 5][lod]); fem and S.sph(.085, (q * sx * 1.12, .03, sh - .06), sl, seg=[8, 7, 6][lod])
    rest = lambda q: A(q, (q * .32, .06, sh - .3), (q * .17, -.05, sh - .5))
    if p == 'up': [A(q, (q * .37, .0, sh + .06), (q * .37 + J(.05), -.03, sh + .5 + J(.06))) for q in (-1, 1)]
    elif p == 'clap': [A(q, (q * .29, -.1, sh - .27), (q * .035, -.29, sh - .1)) for q in (-1, 1)]
    elif p == 'shout': [A(q, (q * .36, -.12, sh - .15), (q * .15, -.22, sh + .13)) for q in (-1, 1)]
    elif p == 'hip': rest(-1); A(1, (.36, .05, sh - .28), (.19, -.05, sh - .46))
    else:
        rest(-1) if p != 'point' else A(-1, (-.33, .03, sh - .24), (-.18, -.06, sh - .44)); q = 1; hp = (.42, -.04, sh + .5)
        if p == 'point': hp = (.62, -.3, sh + .06); A(1, (.36, -.1, sh - .06), hp)
        else: A(1, (.38, .0, sh + .06), hp)
        X, Y, Z = hp
        if p == 'hatwave':
            with S.at(X + .02, Y, Z + .08, ry=.5): S.lathe([(0, -.01), (1.0, -.01), (1.0, .01), (.63, .012), (.63, .11), (0, .112)], (0, 0, 0), STRAW, seg, sc=(.27, .24, 1)); S.lathe([(.65, .014), (.65, .065)], (0, 0, 0), acc, seg, sc=(.27, .24, 1))
        elif p == 'hanky': S.grid(lambda u, v: (X + u * .26 * (.3 + v * .7), Y - .02 - .02 * math.sin(v * 8 + u * 5), Z + .1 - v * .3 + u * .06), 4, 5, CLW)
        elif p == 'flag': S.pipe([(X, Y, Z - .12), (X + .04, Y - .01, Z + .5)], .011, PINE, seg=4); S.grid(lambda u, v: (X + .035 + u * .4, Y - .01 - .025 * math.sin(u * 7) * u, Z + .48 - v * .24 - .03 * u), 6, 7, [CLR, CLW, CLB], lambda u, v: 2 if u < .42 and v < .55 else int(v * 7) % 2)
        elif p == 'parasol':
            m1 = r.choice([CLR, CLP, CLT, CLY]); S.pipe([(X, Y, Z - .25), (X - .08, Y + .02, Z + .55)], .012, OAKD, seg=5)
            with S.at(X - .08, Y + .02, Z + .56, ry=-.12): S.grid(lambda u, v: ((.02 + .5 * math.sin(v * 1.25)) * math.cos(-u * math.tau) * (1 - .05 * math.cos(u * math.tau * 8)), (.02 + .5 * math.sin(v * 1.25)) * math.sin(-u * math.tau) * (1 - .05 * math.cos(u * math.tau * 8)), .02 - .27 * (1 - math.cos(v * 1.25)) - .015 * math.cos(u * math.tau * 8) * v), 16, 4, [m1, CLW], lambda u, v: int(u * 8) % 2)
def put(g, x, y, z, rz=0, sc=1, **kw):
    S.group(g)
    with S.at(x, y, z, rz=rz, sc=sc): person(**kw)
rng_ = random.Random(77); N = [0]
def kindof(q): return 'lady' if q < .42 else 'man'
DOORS = [(-16.5, .75), (-10.9, .55), (2.9, .5), (8.25, .55), (17.25, .55), (-4.0, .55), (13.0, 1.0)]
def ok(x): return all(abs(x - a) > b for a, b in DOORS)
S.group('walk')
x = -19.55; k = 0
while x < 19.8:       # front row on the edge of the boardwalk
    if ok(x) and all(abs(x - q) > .3 for q in (-16.6, -10, -4, 5.3, 10, 15)): put('ef'[k % 2], x, 5.32 + J(.05), DK, J(.35), kind=kindof(rng_.random()), lod=0); N[0] += 1
    x += .8 + J(.05); k += 1
x = -19.2; k = 1
while x < 19.8:       # second row, on benches
    if ok(x) and all(abs(x - q) > .1 for q in ()): put('ef'[k % 2], x, 6.12 + J(.05), DK + .36, J(.3), kind=kindof(rng_.random()), lod=1, pose=r.choice(['up', 'one', 'clap', 'shout', 'flag', 'hatwave', 'hanky'])); N[0] += 1
    x += .8 + J(.06); k += 1
S.group('kerb')
for a, b in ((-19.7, -17.4), (-15.6, -11.6), (-10.2, -4.7), (-3.3, 2.3), (3.5, 7.6), (8.9, 11.9), (14.1, 16.6), (17.9, 19.7)):       # the benches
    S.box((b - a, .42, .05), ((a + b) / 2, 6.14, DK + .335), PINE, bev=.01); [S.box((.06, .36, .3), (X, 6.14, DK + .16), OAKD, bev=0) for X in (a + .15, (a + b) / 2, b - .15)]
for x, kd, ps_, g in ((-17.6, 'boy', 'up', 'e'), (-11.7, 'girl', 'flag', 'f'), (-8.3, 'boy', 'point', 'e'), (-2.7, 'girl', 'up', 'f'), (-.4, 'boy', 'hatwave', 'e'), (.6, 'girl', 'hanky', 'f'), (4.7, 'boy', 'shout', 'e'), (8.2, 'boy', 'up', 'f'), (12.6, 'girl', 'up', 'e'), (13.5, 'boy', 'flag', 'f'), (15.7, 'girl', 'clap', 'f')): put(g, x, 4.5 + J(.05), .02, J(.3), .72, kind=kd, lod=0, pose=ps_, face=r.choice(['shout', 'grin'])); N[0] += 1
for i, (x, kd, ps_) in enumerate(((-7.3, 'lady', 'hanky'), (-6.2, 'man', 'hatwave'), (-5.1, 'lady', 'flag'), (-3.2, 'man', 'up'), (-2.0, 'lady', 'up'), (-.9, 'man', 'shout'))): put('ef'[i % 2], x, 6.05, 3.87, J(.2), kind=kd, lod=1, pose=ps_, face=['shout', 'grin'][i % 2]); N[0] += 1     # hotel balcony
for i, (x, kd, ps_) in enumerate(((-18.4, 'man', 'one'), (-17.5, 'lady', 'hanky'), (-15.4, 'man', 'clap'), (-8.6, 'lady', 'flag'), (-5.0, 'man', 'hatwave'), (-4.2, 'lady', 'up'), (-.9, 'man', 'up'), (5.5, 'lady', 'parasol'), (7.4, 'man', 'shout'), (11.6, 'lady', 'hanky'), (12.7, 'man', 'hatwave'), (15.2, 'lady', 'up'), (18.3, 'man', 'one'), (-19.3, 'lady', 'up'), (-16.4, 'man', 'shout'), (-12.4, 'man', 'up'), (-11.4, 'lady', 'hanky'), (-6.9, 'man', 'point'), (1.6, 'lady', 'flag'), (-2.2, 'lady', 'clap'), (6.4, 'man', 'one'), (13.7, 'lady', 'flag'), (16.4, 'man', 'shout'), (19.4, 'man', 'clap'))): put('ef'[i % 2], x, -11.55, 0.08, pi + J(.2), kind=kd, lod=1, pose=ps_); N[0] += 1     # behind the picket fence
for i, (x, y) in enumerate(((.2, -14.5), (.95, -14.2), (1.7, -14.6))): put('ef'[i % 2], x, y, .74, pi + J(.2), kind='man', lod=1, pose='shout', hat='flat', face='o', coat=CO[0]); S.group('house'); S.lathe([(.02, 0), (.025, .25), (.05, .33), (.13, .4)], (x, y + .2, .74 + 1.42), BRASS, 12, rot=(-1.25, 0, 0))     # the band
print('CROWD', N)
# =============================================================== LIGHT: warm sun from the upper left front, blue sky
def sun(rot_dir, k, col, ang=.02):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = k; l.color = lin(col)[:3]; l.angle = ang; o = bpy.data.objects.new('sun', l); o.rotation_euler = Vector(rot_dir).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
world('#a9c4f2', .62); sun((.52, .62, -.78), 3.3, '#ffe9c4'); sun((-.5, -.6, -.5), .35, '#ffd9b0', .6)        # second: soft bounce so faces toward the houses are not dead
VIEWS = {'side': ((-1.0, -7.0, 1.6), (.4, 6, 2.4), 7.6), 'close': ((-11, -4.5, 1.6), (-10, 6, 1.7), 5), 'mid2': ((9, -8.0, 1.7), (8.5, 6, 2.6), 8), 'left': ((-15, -8.5, 1.8), (-15.5, 7, 3.2), 9), 'down': ((6, .8, 1.7), (-14, .9, 2.2), 11), 'up': ((-6, -.8, 1.7), (14, .3, 2.2), 11), 'near': ((0, 3.4, 1.7), (1.5, -11, 2.0), 9), 'near2': ((-14, 3.4, 1.7), (-12, -11, 2.0), 9), 'crowd': ((-3.0, -.5, 1.6), (-1.5, 5.3, 1.7), 3.4), 'three': ((5.0, -3.4, 1.5), (-8, 4, 2.0), 7), 'three2': ((-5.0, -3.4, 1.5), (8, 4, 2.0), 7), 'high': ((8, -9.5, 7), (-6, 4, 1.0), 17), 'road': ((0, -5, 1.2), (.5, 0, .2), 3)}
ATLAS = {'g': ['ground', 'walk'], 'b': ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'], 'c': ['verge', 'cloth', 'wood', 'signs', 'props', 'kerb', 'apples', 'poles', 'kerbposters'], 'd': ['fence', 'trees', 'house'], 'e': ['e'], 'f': ['f']}
KS = {'g': 1.25, 'b': .9, 'c': .75, 'd': .5, 'e': .56, 'f': .56}
EYES = [(x, y, z) for x in (-17, -10, -3, 4, 11, 18) for y, z in ((-9, 1.6), (-5, 3.4), (-1, 1.4), (3, 1.7))] + [(x, y, z) for x in (-46, -28, -23, 23, 28, 46) for y, z in ((-2, 1.5), (2, 2.4))] + [(x, -9.5, 5) for x in (-12, 0, 12)]
def cull2(O, eyes):
    """drop faces nobody can see, but keep them (and copies of the tile at +-40 m) as unbaked shadow casters"""
    sc = bpy.context.scene; full = {k: o.data.copy() for k, o in O.items()}; E = [Vector(e) for e in eyes]
    def ob(n, me, dx=0): q = bpy.data.objects.new(n, me); q.location.x = dx; sc.collection.objects.link(q)
    def tris(me): me.calc_loop_triangles(); c = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', c); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); return c.reshape(-1, 3), t.reshape(-1, 3)
    V, P, n = [], [], 0
    for k, me in full.items():
        c, t = tris(me); V.append(c); P.append(t + n); n += len(c)
    bvh = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(P).tolist())
    for k, o in O.items():
        me = o.data; co = [v.co for v in me.vertices]; bad = []; crowd = k in 'ef'
        for p in me.polygons:
            if k == 'ground': break
            c = p.center; nn = p.normal; two = me.materials[p.material_index].name.startswith(('cl', 'canv')); good = False; pts = [c] if p.area < .0004 else [c] + [c.lerp(co[i], .9) for i in p.vertices[:4]] if crowd else [c] + [c.lerp(co[i], .85) for i in p.vertices[:6]] + ([c.lerp(co[i], .97) for i in p.vertices[:6]] if p.area > .02 else [])
            for e in E:
                f = (e - c).dot(nn)
                if f <= 0 and not two: continue
                off = nn * (.003 if f > 0 else -.003)
                for q in pts:
                    st = q + off; d = e - st
                    if bvh.ray_cast(st, d.normalized(), d.length)[0] is None: good = True; break
                if good: break
            if not good and p.area > .05 and any((e - c).dot(nn) > 0 for e in E): good = True       # big, mostly hidden panes: keep, or the sky shows through
            if not good: bad.append(p.index)
        bs = set(bad)
        for me2, drop in ((me, bs), (full[k].copy(), set(range(len(me.polygons))) - bs)):
            bm = bmesh.new(); bm.from_mesh(me2); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.index in drop], context='FACES'); bm.to_mesh(me2); bm.free()
            if me2 is not me and len(me2.polygons): ob('occ_' + k, me2)
        for dx in (-TL, TL): ob(f'tile_{k}', full[k], dx)
        print('CULL', k, len(full[k].polygons), '->', len(me.polygons), flush=True)
def weigh(o):
    """scale every UV island by how close cameras get to it (zone: the road and the open near side)"""
    bpy.ops.object.mode_set(mode='OBJECT'); me = o.data; nl = len(me.loops); uv = np.empty(nl * 2, np.float32); lay = me.uv_layers['LM']; lay.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    vi = np.empty(nl, int); me.loops.foreach_get('vertex_index', vi); np_ = len(me.polygons); lt = np.empty(np_, int); me.polygons.foreach_get('loop_total', lt); c = np.empty(np_ * 3); me.polygons.foreach_get('center', c); c = c.reshape(-1, 3); ar = np.empty(np_); me.polygons.foreach_get('area', ar); par = list(range(np_)); seen = {}
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    key = np.round(uv * 2 ** 20).astype(np.int64); fl = np.repeat(np.arange(np_), lt)
    for f, v, a, b in zip(fl.tolist(), vi.tolist(), key[:, 0].tolist(), key[:, 1].tolist()):
        g = seen.setdefault((v, a, b), f)
        if g != f: x, y = find(g), find(f); par[y] = x
    root = np.array([find(i) for i in range(np_)]); _, isl = np.unique(root, return_inverse=True); n = isl.max() + 1; wa = np.bincount(isl, ar + 1e-9, n); C = np.stack([np.bincount(isl, (ar + 1e-9) * c[:, k], n) / wa for k in range(3)], 1)
    far_ = o.name.startswith(('ground', 'walk')); d = np.maximum(0, np.maximum(C[:, 1] - 6.6, -4.6 - C[:, 1])) + np.maximum(0, C[:, 2] - 3.6) * .8; w = np.clip(5.5 / (d + 4.5), .18, 1.1)
    w = np.where((np.abs(C[:, 1]) > 4.5) & (np.abs(C[:, 2]) < .15) & (wa > 2), w * .45, w)         # the big grass sheets
    li = isl[fl]; cu = np.stack([np.bincount(li, uv[:, k], n) / np.bincount(li, minlength=n) for k in (0, 1)], 1); uv = cu[li] + (uv - cu[li]) * w[li][:, None]; lay.data.foreach_set('uv', uv.astype(np.float32).ravel()); print('ISLANDS', o.name, n)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
def ksize(k): a = sys.argv[sys.argv.index('--') + 3:]; return [int(float(a[i] if len(a) > i else d) * min(KS[k], m)) for i, d, m in ((0, 4096, 9), (1, 2048, 1))]
src = inspect.getsource(bset.bake)
for a, b in (('cull(list(O.values()), eyes)', 'cull2(O, eyes)'), ('obs = [O[n] for n in names]', 'obs = [O[n] for n in names]; size, lsize = ksize(key)'), ('bpy.ops.uv.average_islands_scale();', 'bpy.ops.uv.average_islands_scale(); weigh(o);'), ("(('albedo', size, 12)", "(('albedo', size, 4)")): assert a in src, a; src = src.replace(a, b)
bset.cull2, bset.weigh, bset.ksize = cull2, weigh, ksize; exec(src, bset.__dict__)
src = inspect.getsource(bset.denoise); assert "'BLENDER_EEVEE'" in src       # no GPU in the cloud: run the denoise compositor from an empty CPU Cycles scene
if sys.platform != 'darwin': exec(src.replace("sc.render.engine = 'BLENDER_EEVEE'", "sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.compositor_device = 'CPU'"), bset.__dict__)
A_ = sys.argv[sys.argv.index('--') + 1:]
if A_[0] == 'preview':
    _b = S.build
    def build2():
        O = _b()
        for k, o in O.items():
            for i in (-2, -1, 1, 2): q = bpy.data.objects.new(k + str(i), o.data); q.location.x = i * TL; bpy.context.scene.collection.objects.link(q)
        return O
    S.build = build2
bset.main(S, VIEWS, 'road1904', ATLAS, EYES)
