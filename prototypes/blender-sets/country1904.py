"""country1904: a seamless 40 m tile of country road through apple orchards and farms, 30 Aug 1904 (Olympic marathon Short, episode 050).
three axes: road along x, z -4..4 (same road as road1904); orchard and farm z -4.8..-60; open near side z 4..10.
  /tmp/bl.sh country1904.py preview /tmp/c.png side,tree,gap 45 8    |    bake OUTDIR 4096 2048 32    then pack.py OUTDIR sets/country1904
Everything repeats at 40 m. Atlases: g road and meadow, b farm buildings + hills, c fence, crops, props, t leaves, h grass and flowers (give atlas_h the ink class 'occluder': outlines darken thin blades), e / f people (alternate, may bob)."""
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
# =============================================================== palette
CREAM = mat('cream', '#f6ebcd', wear='#c2ae88', wearamt=.35); WHITE = mat('white', '#fbf6ea', wear='#b0a890', wearamt=.3, var=.05); RED = mat('red', '#cf3029', wear='#f0c0a0', wearamt=.3); BLUE = mat('blue', '#2c5aa8', wear='#aab4c2', wearamt=.35); YEL = mat('yel', '#f2b632', wear='#8a744a', wearamt=.35); GRN = mat('grn', '#2f7a55', wear='#c8cdbb', wearamt=.35); TEAL = mat('teal', '#1f7f82', wear='#cfc3a2', wearamt=.35); MAR = mat('mar', '#8a2b33', wear='#d8a88a', wearamt=.35); NAVY = mat('navy', '#26396e', wear='#7f8fb8', wearamt=.35); BLACK = mat('black', '#2a2830', wear='#6a6a72', wearamt=.4)
IRON = mat('iron', '#3b4149', wear='#8a9098', wearamt=.5); STEEL = mat('steel', '#a9b1b9', wear='#e4e8ec', var=.12); BRASS = mat('brass', '#dfab3e', wear='#f6dc92'); COP = mat('cop', '#c8743e', wear='#f0b080')
OAK = mat('oak', '#c98c4c', 'wood', wear='#e6bd85', wearamt=.4, col2='#94602f'); OAKD = mat('oakd', '#8a5932', 'wood', wear='#c08a54', wearamt=.4, col2='#5f3c20'); PINE = mat('pine', '#e2b880', 'wood', wear='#f2dab0', wearamt=.3, col2='#bd8f58'); GREYW = mat('greyw', '#bfa684', 'wood', wear='#e2d2b4', wearamt=.4, col2='#8f7759'); BARK = mat('bark', '#7c5a3e', 'wood', col2='#543a28')
INK = mat('ink', '#2a2530', 'flat', grime=0); DARK = mat('dark', '#1c2230', 'flat', grime=0); PAPER = mat('paper', '#f8efd4', var=.05, grime=.15); GLASS = mat('glass', '#3d5f78', 'flat', grime=.2); GLASS2 = mat('glass2', '#8fb9c9', 'flat', grime=0); WARM = mat('warm', '#d99a55', 'flat', grime=.35); GLOB = mat('glob', '#fff3cf', 'flat', grime=.1); MORT = mat('mort', '#d8c8ac', 'concrete')
CLR = mat('clr', '#d32f2c', 'cloth', grime=.25); CLB = mat('clb', '#2a529f', 'cloth', grime=.25); CLW = mat('clw', '#fbf5e6', 'cloth', grime=.2); CLY = mat('cly', '#f2b83a', 'cloth', grime=.25); CLG = mat('clg', '#2f8f62', 'cloth', grime=.25); CLT = mat('clt', '#2a8a90', 'cloth', grime=.25); CLP = mat('clp', '#ef9aa0', 'cloth', grime=.25)
LEAF = [mat('cllf%d' % i, c, 'flat', grime=.35) for i, c in enumerate(['#4f9a3c', '#6fb544', '#3c8240', '#8cc452'])]; LEAFD = mat('leafd', '#2f6a37', 'flat', grime=.4); GRS = [mat('clgr%d' % i, c, 'flat', grime=.2) for i, c in enumerate(['#8fb04a', '#b4b858', '#6e9c42', '#d2bd68'])]; HAY = mat('hay', '#e6bf55', 'cloth', col2='#b88f34', var=.2); STONE = mat('stone', '#b9ab98', 'concrete')
FL = [mat('fl%d' % i, c, 'flat', grime=.1) for i, c in enumerate(['#e8483f', '#f7f2ea', '#f3bf3e', '#e87fa0', '#7a6cc8'])]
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
def ground():
    """rnd: 0 rut .. .5 dust .. 1 pale ridge .. 2 grass"""
    m = mat('ground', '#ffffff', 'concrete', var=.07, grime=.25)
    def f(N, L, src):
        a = attr(N, 'rnd').outputs['Fac']; tc = attr(N, 'tc').outputs['Vector']
        def ns(sc, d=4, ro=.6): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = d; n.inputs['Roughness'].default_value = ro; L.new(tc, n.inputs['Vector']); return n.outputs[0]
        ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(a, ad.inputs[0]); L.new(rngn(N, L, ns(1.7, 7, .72), .32, .68, -.42, .42), ad.inputs[1]); a2 = ad.outputs[0]
        c = mixc(N, L, rngn(N, L, a2, 0, .5, 0, 1), lin('#a87a4e'), lin('#d6aa72')); c = mixc(N, L, rngn(N, L, a2, .5, 1, 0, 1), c, lin('#f0d09c'))
        g = mixc(N, L, rngn(N, L, ns(1.1, 5), .38, .62, 0, 1), lin('#6fa83c'), lin('#97c24b')); c = mixc(N, L, rngn(N, L, a2, 1.3, 1.6, 0, 1), c, g)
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
while YS[-1] < 4.95: YS.append(YS[-1] + (.055 if abs(YS[-1]) < 3 else .16))
NX = 160; TX = 20      # 2 m chunks: UV islands that pack well
for t in range(TX):
    xs = [-20 + (t * NX / TX + i) * TL / NX for i in range(NX // TX + 1)]; V, C, F = [], [], []
    for y in YS:
        for x in xs: h, c = hgt(x, y); V.append((x, y, h)); C.append(c)
    n = len(xs)
    for j in range(len(YS) - 1): F += [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for i in range(n - 1)]
    raw(V, F, GND, tc=[cyl3(v[0], v[1]) for v in V], rn=C, smooth=True)

# ---- country palette
GRS = [mat('clgg%d' % i, c, 'flat', grime=.2) for i, c in enumerate(['#5fa238', '#86ba46', '#4a8c34', '#b6cc5c'])]
def meadow(name, a, b, c, sc=1.0):
    m = mat(name, '#ffffff', 'concrete', var=.05, grime=.2)
    def f(N, L, src):
        tc = attr(N, 'tc').outputs['Vector']
        def ns(s_, d=4): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s_; n.inputs['Detail'].default_value = d; L.new(tc, n.inputs['Vector']); return n.outputs[0]
        g = mixc(N, L, rngn(N, L, ns(.5 * sc), .4, .6, 0, 1), lin(a), lin(b)); g = mixc(N, L, rngn(N, L, ns(2.6 * sc, 6), .5, .62, 0, .8), g, lin(c)); g = mixc(N, L, rngn(N, L, ns(13 * sc, 3), .56, .66, 0, .5), g, lin(a)); return mixc(N, L, 1.0, src, g, 'MULTIPLY')
    return splice(m, f)
MEAD = meadow('mead', '#6aa53a', '#8cbc45', '#a9cc58'); MEAD2 = meadow('mead2', '#83b244', '#9dc353', '#5f9a3c', .6); DIRT = meadow('dirt', '#c8955c', '#d8aa6e', '#e6c08a'); WHEAT = meadow('wheat', '#e2b548', '#efc960', '#d3a03c', .7); HILL2 = meadow('hill2', '#6fae5c', '#86bd62', '#5c9c58', .4); HILL3 = meadow('hill3', '#6ea88e', '#7cb596', '#62998a', .3)
LF = [mat('cllg%d' % i, c, 'flat', grime=.12, var=.05) for i, c in enumerate(['#3f8f35', '#58a83a', '#74bb42', '#2f7a36', '#98cc4e'])]; LFD = mat('lfd', '#2c6b30', 'flat', grime=.3)
OLF = [mat('cllo%d' % i, c, 'flat', grime=.12) for i, c in enumerate(['#4d9440', '#67a83f', '#83b94a', '#3a8040'])]; DLF = [mat('cllq%d' % i, c, 'flat', grime=.12) for i, c in enumerate(['#357a4c', '#4a8f50', '#2a6844', '#67a35a'])]
CORNL = [mat('cllc%d' % i, c, 'flat', grime=.2) for i, c in enumerate(['#4f9c3a', '#6fb347', '#8dc256'])]; TASS = mat('cltas', '#e7c46a', 'flat', grime=.1); APL = mat('apl', '#d92a22', var=.06, grime=.15); APL2 = mat('apl2', '#ee5a34', var=.05, grime=.15); APH = mat('aph', '#ffd9cc', 'flat', grime=0); APY = mat('apy', '#d9b437', var=.05, grime=.15); ROT = mat('rot', '#8a5a2c', var=.2, grime=.2)
BARN = mat('barn', '#c23a2c', 'wood', wear='#e6a080', wearamt=.35, col2='#9a2a22'); BARND = mat('barnd', '#8f2820', 'wood', col2='#701c18'); TRIM = mat('trim', '#fff8ea', wear='#cbbfa6', wearamt=.3); ROOFG = mat('roofg', '#6f7d8c', wear='#a8b4c0', var=.12); SHGL = mat('shgl', '#8a6248', 'wood', col2='#6a4634'); CLAP = mat('clap', '#fffaf0', var=.03, grime=.3); SHUT = mat('shut', '#2f7d62'); RAIL = mat('rail', '#c0a07a', 'wood', wear='#e6d2ae', wearamt=.5, col2='#8c6d4a'); LOGD = mat('logd', '#e6cfa2', 'flat'); WICK = mat('wick', '#dca456', var=.1, grime=.6); PUMP = mat('pump', '#ee8a2a', var=.08); COWB = mat('cowb', '#fdf6ea', var=.03); COWP = mat('cowp', '#7a4630', 'flat', grime=.1); PINKN = mat('pinkn', '#f0aa9a', 'flat', grime=.1); HAYD = mat('hayd', '#c9982f', 'cloth', var=.2)
def ss(x, a, b): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
GAP = (10.7, 13.3)                      # opening in the fence: a runner and a dog go through here, a trodden path leads up to the hill
def land(x, y):
    """ground height beyond the road (y > 4.6), periodic in x"""
    b = .02 + .16 * ss(y, 4.6, 6.0) + .03 * max(0, y - 7) + .35 * math.sin(W0 * x + .8) * ss(y, 11, 20) + .12 * math.sin(W0 * x * 3 + y * .35) * ss(y, 7.5, 13); return b
def pathx(y): return 12 + .5 * math.sin((y - 5) * .45) * ss(y, 5, 9)
S.group('ground2')
def verge_(x, y): return min(2, .8 + max(0, abs(y) - 5.0 + .35 * math.sin(W0 * x * 6) + .2 * math.sin(W0 * x * 17 + 1)) * 2.4)       # dust -> grass
YA = [YS[-1], 5.15, 5.5, 6, 6.6, 7.4, 8.4, 9.6, 11, 12.8, 15, 17.5, 20.5, 24, 28]
for t in range(10):
    xs = [-20 + t * 4 + i * .5 for i in range(9)]; V = [(x, y, hgt(x, y)[0] if y <= YS[-1] else land(x, y) + .012 * math.sin(x * W0 * 60 + y * 5)) for y in YA for x in xs]; n = 9
    F = [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(len(YA) - 1) for i in range(n - 1)]; raw(V, F, GND, tc=[cyl3(v[0], v[1]) for v in V], rn=[verge_(v[0], v[1]) for v in V], smooth=True)
def ribbon(P, w, m, dz=.02):
    n = len(P); V = []
    for i in range(n):
        a, b = P[max(0, i - 1)], P[min(n - 1, i + 1)]; d = Vector((b[0] - a[0], b[1] - a[1])).normalized(); ww = w(i / (n - 1)) / 2
        for q in (1, .55, -.55, -1): x, y = P[i][0] - d.y * ww * q, P[i][1] + d.x * ww * q; V.append((x, y, (land(x, y) if y > 4.8 else hgt(x, y)[0]) + (dz * min(1, i / 2) - (.012 if i == 0 and P[0][1] < 5 else 0) if abs(q) < .9 else -.03)))
    raw(V, [[4 * i + j + 1, 4 * i + 5 + j, 4 * i + 4 + j, 4 * i + j] for i in range(n - 1) for j in range(3)], m, smooth=True)
ribbon([(pathx(y), y) for y in [4.55 + i * .45 for i in range(46)]], lambda t: 1.7 - .7 * t + .12 * math.sin(t * 40), DIRT, .03)
ribbon([(x, 21.4 + .5 * math.sin(W0 * x * 2)) for x in [-20 + i for i in range(41)]], lambda t: 1.5, DIRT, .03)      # farm lane
# ---- near side: open and low
YB_ = [-4.79, -5.4, -6.4, -8, -10, -13, -17, -22]
def near(x, y): return hgt(x, y)[0] if y > -4.8 else .06 + .04 * math.sin(W0 * x * 3 + y) - .03 * ss(-y, 5, 7)
for t in range(5):
    xs = [-20 + t * 8 + i for i in range(9)]; V = [(x, y, near(x, y)) for y in YB_[::-1] for x in xs]; raw(V, [[j * 9 + i, j * 9 + i + 1, (j + 1) * 9 + i + 1, (j + 1) * 9 + i] for j in range(len(YB_) - 1) for i in range(8)], GND, tc=[cyl3(v[0], v[1]) for v in V], rn=[verge_(v[0], v[1]) for v in V], smooth=True)
def stone(x, y, s, z=0): S.sph(s, (x, y, z + s * .2), STONE, sc=(1.3, 1, .7), seg=6, rot=(0, 0, J(3)))
S.group('verge')
def tuft(x, y, z, h, n=6):
    m = r.choice(GRS)
    for k in range(n):
        a = r.uniform(0, 6.28); l = h * r.uniform(.6, 1.1); b = l * r.uniform(.15, .5); w = .012 + .02 * h; c, s_ = math.cos(a), math.sin(a); bx, by = x + J(.05), y + J(.05)
        S.add([(bx - s_ * w, by + c * w, z), (bx + s_ * w, by - c * w, z), (bx + c * b * .5 + s_ * w * .6, by + s_ * b * .5 - c * w * .6, z + l * .65), (bx + c * b, by + s_ * b, z + l), (bx + c * b * .5 - s_ * w * .6, by + s_ * b * .5 + c * w * .6, z + l * .65)], [[0, 1, 2, 3, 4]], m)

for k in range(150): stone(r.uniform(-19.8, 19.8), r.uniform(-4.6, 4.5), r.uniform(.012, .035), 0)
for k in range(50): x, y = r.uniform(-19.7, 19.7), r.choice([r.uniform(4.3, 5.2), r.uniform(-4.9, -4.2)]); stone(x, y, r.uniform(.04, .1), .03)
# =============================================================== HILLS: ridge sheets with fields, hedges and tree lines
S.group('hills')
def ridge(x, k): return [2.6 + 1.0 * math.sin(W0 * x * 2 + 2.2) + .5 * math.sin(W0 * x * 3 + .4), 5.6 + 1.5 * math.sin(W0 * x + .4) + .7 * math.sin(W0 * x * 3 + 2), 9.6 + 1.6 * math.sin(W0 * x * 2 + 4) + .8 * math.sin(W0 * x * 5)][k]
def hz_(x, y, k): y0, y1 = ((27.9, 38), (38, 52), (52, 68))[k]; t = ss(y, y0, y1 * 1.0); b = land(x, 27.9) if k == 0 else ridge(x, k - 1) - 1.4; return b + (ridge(x, k) - b) * t ** .8
def fieldm(u, v, k): c = int(u * 40 + 6 * v) % 40; return 0 if k == 2 else (1 if (k == 0 and 9 <= c < 21) or (k == 1 and (c < 7 or 27 <= c < 34)) else 2 if (c + k * 9) % 17 < 6 else 0)
for k in range(3):
    y0, y1 = ((27.9, 38), (38, 52), (52, 68))[k]; nu, nv = 80, 10; V = [(-20 + 40 * i / nu, y0 + (y1 - y0) * j / nv, hz_(-20 + 40 * i / nu, y0 + (y1 - y0) * j / nv, k)) for j in range(nv + 1) for i in range(nu + 1)]
    F, I = [], []
    for j in range(nv):
        for i in range(nu): a = j * (nu + 1) + i; F.append([a, a + 1, a + nu + 2, a + nu + 1]); I.append(fieldm((i + .5) / nu, (j + .5) / nv, k))
    raw(V, F, [[MEAD2, HILL2, HILL3][k], WHEAT, [MEAD, MEAD2, HILL3][k]], tc=[cyl3(v[0], v[1]) for v in V], smooth=True, mids=I)
# =============================================================== TREES: clusters of real leaf shapes over a dark core
def leaf(p, n, L_, w, m, roll=0):
    """one pointed, folded leaf at p, facing n"""
    n = n.normalized(); up = Vector((0, 0, 1)); t = up - n * up.dot(n); t = (t if t.length > .05 else Vector((1, 0, 0))).normalized(); t = -(Matrix.Rotation(roll, 3, n) @ t); b = n.cross(t); fold = n * w * .28
    S.add([p - t * L_ * .5, p - t * L_ * .12 + b * w * .5 - fold, p + t * L_ * .5, p - t * L_ * .12 - b * w * .5 - fold, p + t * L_ * .16 + b * w * .42 - fold, p + t * L_ * .16 - b * w * .42 - fold], [[0, 3, 5, 2, 4, 1]], m)
def cluster(c, R_, n, L_, mats, core=LFD, flat=.82, bot=-.75):
    c = Vector(c)
    if core: S.lathe([(0, -R_ * .62 * flat), (R_ * .55, -R_ * .5 * flat), (R_ * .84, 0), (R_ * .6, R_ * .58 * flat), (0, R_ * .82 * flat)], c, core, 9, rot=(J(.2), J(.2), J(3)))
    for i in range(n):
        z = bot + (1 - bot) * (i + .5) / n; a = i * 2.39996 + J(.25); q = math.sqrt(1 - z * z); d = Vector((q * math.cos(a), q * math.sin(a), z)); p = c + Vector((d.x, d.y, d.z * flat)) * R_ * r.uniform(.88, 1.1)
        k = min(len(mats) - 1, max(0, int((z * .5 + .5) * len(mats) * .75 + J(1.1)))); leaf(p, d + Vector((J(.45), J(.45), .25 + J(.4))), L_ * r.uniform(.8, 1.2), L_ * .56, mats[k], J(.9))
def branch(a, b, r0, r1, m=BARK, sag=.0, seg=8):
    a, b = Vector(a), Vector(b); P = [a.lerp(b, i / 5) + Vector((J(.03), J(.03), sag * math.sin(pi * i / 5))) for i in range(6)]; V, F = [], []; d = (b - a).normalized(); u = d.cross(Vector((0, 1, .1))).normalized(); w = d.cross(u)
    for i, p in enumerate(P):
        R_ = r0 + (r1 - r0) * i / 5
        for k in range(seg): t = k * math.tau / seg; V.append(p + (u * math.cos(t) + w * math.sin(t)) * R_ * (1 + .08 * math.sin(k * 2.7 + i)))
    for i in range(5):
        for k in range(seg): k2 = (k + 1) % seg; F.append([i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k])
    S.add(V, F, m, smooth=True, tc=[((i // seg) * (b - a).length / 5, .1 * math.cos(i % seg), .1 * math.sin(i % seg)) for i in range(len(V))])
def apple(p, s=.055, m=None, stem=True):
    m = m or (APL if r.random() < .75 else APL2); S.lathe([(0, -s * .86), (s * .5, -s * .84), (s * .93, -s * .25), (s * 1.02, s * .2), (s * .8, s * .72), (s * .35, s * .86), (0, s * .66)], p, m, 16 if stem else 12, rot=(J(.3), J(.3), J(3)))
    S.add([(p[0] - s * .45 + s * .2 * math.cos(t), p[1] - s * 1.03 + abs(math.cos(t)) * s * .02, p[2] + s * .38 + s * .26 * math.sin(t)) for t in [i * math.tau / 7 for i in range(7)]], [list(range(7))], APH)
    if stem: S.pipe([(p[0], p[1], p[2] + s * .6), (p[0] + s * .15, p[1], p[2] + s * 1.35)], s * .09, OAKD, seg=4)
def roundtree(x, y, z, h, R_, mats, core, n, L_, g='trees', apples=0, seed_leafg='leaves', parts=6):
    S.group(g); branch((x, y, z - .1), (x + J(.1), y, z + h * .55), .05 * h * .55, .03 * h * .55); [branch((x, y, z + h * .33), (x + q * R_ * .5, y + J(.3), z + h * .62), .02 * h * .6, .012 * h * .6) for q in (-1, 1)]
    S.group(seed_leafg); C = [(0, 0, h * .74, .72)] + [(math.cos(a) * R_ * .56, math.sin(a) * R_ * .5, h * (.6 + .07 * (i % 2)), .56) for i, a in enumerate([k * math.tau / parts + .4 for k in range(parts)])] + [(J(.2) * R_, J(.1), h * .74 + R_ * .52, .5)]
    for cx, cy, cz, k in C: cluster((x + cx, y + cy, z + cz), R_ * k, int(n * k), L_, mats, core)
    for i in range(apples): a = r.uniform(0, math.tau); zz = r.uniform(-.55, .5); q = math.sqrt(1 - zz * zz); d = Vector((math.cos(a) * q * R_ * 1.03, math.sin(a) * q * R_ * .98, zz * R_ * .8)); d.y = -abs(d.y); apple((x + d.x, y + d.y, z + h * .7 + d.z), .085, stem=False)
# ---- THE big apple tree at x 0: shade for the sleeping runner in front of the trunk (three z -6)
S.group('bigtree'); TX_, TY = .35, 7.5; tz = land(TX_, TY)
S.lathe([(.62, -.1), (.50, .03), (.36, .22), (.29, .6), (.26, 1.1), (.27, 1.5), (.30, 1.8), (.2, 2.05)], (TX_, TY, tz), BARK, 14); [branch((TX_ + .22 * math.cos(a), TY + .22 * math.sin(a), tz + .22), (TX_ + .95 * math.cos(a), TY + .85 * math.sin(a), tz - .04), .13, .03) for a in (-2.6, -1.9, -.9, -.2, 1.2, 2.7)]
LIMB = [(-2.3, -.7, 3.0), (2.2, -.8, 3.15), (-1.1, -1.5, 3.3), (1.2, -1.6, 3.2), (-1.2, 1.4, 3.7), (1.5, 1.3, 3.6), (0, 0, 4.4)]
for lx, ly, lz in LIMB: branch((TX_, TY, tz + 1.55), (TX_ + lx, TY + ly, tz + lz), .15, .05, sag=.12)
S.sph(.09, (TX_ - .08, TY - .275, tz + 1.15), OAKD, sc=(.8, .35, 1), seg=10); S.sph(.055, (TX_ - .08, TY - .30, tz + 1.15), DARK, sc=(.8, .3, 1), seg=10)       # knot hole
S.group('bigleaf')
for cx, cy, cz, R_ in ((-2.5, -.8, 3.35, 1.05), (-1.25, -1.6, 3.55, 1.05), (.15, -1.95, 3.75, 1.05), (1.5, -1.6, 3.55, 1.05), (2.6, -.7, 3.45, 1.05), (-2.0, .8, 3.9, 1.1), (2.2, .9, 3.9, 1.1), (-1.6, -.5, 4.6, 1.25), (0, -.9, 4.9, 1.3), (1.6, -.4, 4.6, 1.25), (0, 1.0, 4.7, 1.3), (-.8, .2, 5.5, 1.1), (.9, .1, 5.45, 1.1), (0, 0, 6.0, .95)): cluster((TX_ + cx, TY + cy, tz + cz), R_, int(215 * R_ * R_), .27, LF, bot=-.92)
for i in range(88):       # apples among the leaves, most on the side of the road
    cx, cy, cz, R_ = r.choice([(-2.5, -.8, 3.35, 1.05), (-1.25, -1.6, 3.55, 1.05), (.15, -1.95, 3.75, 1.05), (1.5, -1.6, 3.55, 1.05), (2.6, -.7, 3.45, 1.05), (-1.6, -.5, 4.6, 1.25), (0, -.9, 4.9, 1.3), (1.6, -.4, 4.6, 1.25)]); a = r.uniform(-pi, 0); zz = r.uniform(-.85, .45); q = math.sqrt(1 - zz * zz); apple((TX_ + cx + math.cos(a) * q * R_ * 1.06, TY + cy + math.sin(a) * q * R_ * 1.06, tz + cz + zz * .82 * R_ * 1.06), r.uniform(.075, .095))
S.group('apples')
def fallen(x, y, s=None, m=None): apple((x, y, (land(x, y) if y > 4.8 else hgt(x, y)[0]) + .05), s or r.uniform(.055, .075), m or r.choice([APL, APL, APL, APL2, APY, ROT]))
n = 0
while n < 62:
    a = r.uniform(0, math.tau); d = 3.3 * math.sqrt(r.random()); x, y = TX_ + d * math.cos(a), 6.9 + d * .72 * math.sin(a)
    if y < 4.75 or (abs(x) < 1.35 and 5.35 < y < 6.75) or math.hypot(x - TX_, y - TY) < .7: continue        # keep the sleeper's bed clear
    fallen(x, y); n += 1
for x, y in ((-1.7, 4.45), (1.9, 4.5), (.6, 4.3), (2.6, 4.7)): fallen(x, y, .065, APL)
def basket(x, y, z, R_=.24, h=.26, fill=APL):
    for i in range(6):
        for k in range(18): a = k * math.tau / 18 + (i % 2) * .17; q = R_ * (.78 + .22 * i / 5); S.box((.085 * q / .24, .022, h / 6 * .94), (x + q * math.cos(a), y + q * math.sin(a), z + h * (i + .5) / 6), WICK if (i + k) % 2 else OAK, bev=.007, seg=1, rot=(0, 0, a + pi / 2))
    S.pipe([(x + R_ * math.cos(a), y + R_ * math.sin(a), z + h) for a in [k * math.tau / 20 for k in range(20)]], .02, WICK, closed=True, seg=6, fil=0); S.pipe([(x - R_, y, z + h), (x - R_ * .8, y, z + h + .22), (x + R_ * .8, y, z + h + .22), (x + R_, y, z + h)], .014, WICK, seg=6, fil=.15)
    if fill: [apple((x + R_ * .62 * math.sqrt(k / 19) * math.cos(k * 2.4), y + R_ * .62 * math.sqrt(k / 19) * math.sin(k * 2.4), z + h + .07 - .05 * k / 19), .065, stem=k % 2 == 0) for k in range(19)]
basket(2.35, 6.0, land(2.35, 6.0) - .01); basket(-2.6, 6.6, land(-2.6, 6.6) - .01, .27, .3)
def ladder(x, y, z, h, w=.5, lean=.3, rz=0):
    with S.at(x, y, z, rz=rz, rx=-lean): [S.pipe([(q * w / 2, 0, 0), (q * w * .36, 0, h)], .028, PINE, seg=8) for q in (-1, 1)]; [S.cyl(.02, w * (1 - .28 * k * .3 / h) - .02, (0, 0, .25 + k * .3), OAK, 'x', 8) for k in range(int((h - .3) / .3) + 1)]
ladder(3.35, 6.2, land(3.35, 6.2), 3.0, rz=.35)
# ---- orchard rows, hill trees
ORCH = [(-16.6, 11.2), (-12.2, 10.2), (-7.6, 11.6), (-3.9, 12.6), (4.6, 12.4), (8.6, 10.6), (-14.4, 15.2), (-9.6, 15.6), (6.8, 15.4)]
for i, (x, y) in enumerate(ORCH): roundtree(x, y, land(x, y), 3.7 + J(.3), 1.5, LF, LFD, 230, .27, apples=34 if y < 13 else 22)
for i, (x, y, h, R_) in enumerate([(-18.2, 25.6, 6.4, 2.3), (-3.2, 25.8, 6.8, 2.5), (3.2, 26.8, 5.6, 2.1), (18.6, 25.6, 7.0, 2.5), (14.2, 27.0, 5.6, 2.0), (-6.8, 27.4, 5.4, 2.0)]): roundtree(x, y, land(x, y), h, R_, (OLF, DLF)[i % 2], LFD, 190, .52)
S.group('fartrees')
def poplar(x, y, z, h): S.group('trees'); S.cyl(.12, h * .3, (x, y, z + h * .1), BARK, seg=7); S.group('leaves'); [cluster((x, y, z + h * (.24 + .17 * k)), h * .13 * (1 - abs(k - 1.6) * .16), 46, .42, DLF, LFD, flat=1.25) for k in range(5)]
for x, y in ((-14.6, 25.4), (-13.4, 25.7), (-12.2, 25.5), (6.6, 25.9), (7.8, 25.6)): poplar(x, y, land(x, y), 7.4 + J(.6))
for k, step, sz in ((0, 1.9, 1.35), (1, 2.1, 1.7), (2, 2.4, 2.1)):       # tree lines on the ridges
    y = ((27.9, 38), (38, 52), (52, 68))[k][1] - .8; i = 0
    while i * step < 40 - .5 * step:
        x = -20 + i * step + step * .5 + J(.4); i += 1
        if math.sin(i * 2.1 + k * 2) < -.25: continue
        R_ = sz * r.uniform(.7, 1.15); cluster((x, y + J(.6), hz_(x, y, k) + R_ * .7), R_, 64, R_ * .42, [OLF, DLF, DLF][k], LFD, flat=.95, bot=-.6)
# ---- near side, far enough back for every camera: orchard row, meadow hill, telegraph poles
for i, (x, y) in enumerate([(-17, -14.5), (-11.5, -13.8), (-5.5, -14.8), (.5, -14), (6.5, -14.6), (12.5, -13.9), (17.6, -14.8)]): roundtree(x, y, near(x, y), 3.9 + J(.4), 1.6, LF, LFD, 130, .36, apples=0)
S.group('hills')
def nh(x, y): return near(x, y) + (4.2 + 1.2 * math.sin(W0 * x * 2 + 1) + .5 * math.sin(W0 * x * 3)) * ss(-y, 20, 36)
V = [(-20 + i, y, nh(-20 + i, y)) for y in (-36, -32, -28, -24, -21, -19.5) for i in range(41)]; raw(V, [[j * 41 + i, j * 41 + i + 1, (j + 1) * 41 + i + 1, (j + 1) * 41 + i] for j in range(5) for i in range(40)], [MEAD2, WHEAT, MEAD], tc=[cyl3(v[0], v[1]) for v in V], smooth=True, mids=[1 if 8 <= i < 21 and j < 3 else 0 for j in range(5) for i in range(40)])
for i in range(17): x = -18.8 + i * 2.35; cluster((x + J(.3), -35.4, nh(x, -36) + .9), 1.5 * r.uniform(.7, 1.1), 50, .62, DLF, LFD, bot=-.6)
S.group('fence')
PX = [-15, -5, 5, 15]
for x in PX:
    S.cyl(.11, 6.4, (x, -10.3, 3.1), OAKD, seg=9, r2=.08); [S.box((.09, 1.5, .1), (x, -10.3, z), OAKD, bev=.01) for z in (5.75, 5.3)]; [S.cyl(.035, .1, (x, -10.3 + q, z + .1), GLASS2, seg=7) for z in (5.75, 5.3) for q in (-.65, -.3, .3, .65)]
for x in PX:
    for z in (5.75, 5.3):
        for q in (-.65, .65): S.pipe([(x + 10 * i / 10, -10.3 + q, z + .13 - .28 * math.sin(pi * i / 10)) for i in range(11)], .012, IRON, seg=3, fil=0)
# =============================================================== FENCES: split rails, a bay round the big tree, a gap at x 12
S.group('fence')
def rail_fence(P, h=1.05, rails=3, sp=2.0):
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        n = max(1, round(math.dist((x0, y0), (x1, y1)) / sp)); a = math.atan2(y1 - y0, x1 - x0)
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n; z = land(x, y) if y > 0 else near(x, y); S.box((.13, .13, h + .3), (x, y, z + h / 2 - .1), RAIL, bev=.025, rot=(J(.03), J(.03), a + J(.1))); S.box((.115, .115, .012), (x, y, z + h + .055), LOGD, bev=0, rot=(0, 0, a))
            if i < n:
                x2, y2 = x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (i + 1) / n; z2 = land(x2, y2) if y2 > 0 else near(x2, y2); L_ = math.dist((x, y), (x2, y2))
                for k in range(rails): o = (-.03 if i % 2 else .03) + J(.01); S.box((L_ + .22, .055, .105), ((x + x2) / 2 - math.sin(a) * o, (y + y2) / 2 + math.cos(a) * o, (z + z2) / 2 + .28 + k * .3 + J(.015)), RAIL, bev=.02, rot=(J(.15), -math.atan2(z2 - z, L_) + J(.012), a))
FY = 5.75
rail_fence([(-20.0, FY), (-4.4, FY)]); rail_fence([(-4.4, FY), (-3.6, 9.2)]); rail_fence([(-3.6, 9.2), (4.2, 9.2)]); rail_fence([(4.2, 9.2), (4.8, FY)]); rail_fence([(4.8, FY), (GAP[0], FY)]); rail_fence([(GAP[1], FY), (20.0 - 2.2, FY)]); rail_fence([(17.8, FY), (20.0, FY)])
for q, x in ((-1, GAP[0]), (1, GAP[1])): S.box((.2, .2, 1.65), (x, FY, land(x, FY) + .72), RAIL, bev=.03); S.sph(.13, (x, FY, land(x, FY) + 1.6), TRIM, seg=12)
with S.at(GAP[1] + .35, FY - .16, land(GAP[1], FY) + 1.05, rz=J(.05)): S.box((.86, .04, .42), (0, 0, 0), TRIM, bev=.01, rot=(0, -.05, 0)); S.text('APPLES\n1 CENT', .17, (0, -.024, 0), RED, rot=(pi / 2, -.05, 0), line=.85)
rail_fence([(-20, -11), (20, -11)], rails=2, sp=2.5)
# =============================================================== CORN on both sides of the tile edge (x 14.6..20 and -20..-18.4), PUMPKINS
S.group('corn')
def corn(x, y, z, h):
    S.pipe([(x, y, z), (x + J(.04), y + J(.04), z + h)], .02, CORNL[0], seg=5)
    for k in range(7):
        a = k * 2.5 + J(.5); z0 = z + h * (.14 + .115 * k); l = .55 * (1 - .05 * k); c, s_ = math.cos(a), math.sin(a); w = .042; P = [(0, 0), (l * .35, .2), (l * .75, .16), (l, -.08)]
        V = [(x + c * p + s_ * w * k2 * e, y + s_ * p - c * w * k2 * e, z0 + q) for (p, q), k2 in zip(P, (.6, 1, .8, .05)) for e in (-1, 1)]; S.add(V, [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(3)], CORNL[k % 3], smooth=True)
    for a in range(5): S.pipe([(x, y, z + h), (x + .1 * math.cos(a * 1.256), y + .1 * math.sin(a * 1.256), z + h + .22)], .011, TASS, seg=3)
    if r.random() < .6: S.lathe([(.02, 0), (.045, .05), (.045, .15), (.015, .24)], (x + .04, y - .05, z + h * .45), CORNL[2], 7, rot=(.3, .2, 0)); S.sph(.035, (x + .09, y - .12, z + h * .45 + .23), TASS, seg=5)
for j in range(7):
    for i in range(12):
        x = 14.9 + i * .43 + J(.06); y = 7.4 + j * .62 + J(.08); x -= 40 if x > 20 else 0; corn(x, y, land(x, y) - .02, 2.05 + J(.2) + .06 * j)
for x, y, s in ((13.9, 6.5, .22), (14.4, 6.75, .17), (15.2, 6.55, .25), (16.4, 6.6, .2), (17.6, 6.55, .24), (18.7, 6.6, .19)): z = land(x, y); [S.sph(s * .55, (x + s * .5 * math.cos(a), y + s * .5 * math.sin(a), z + s * .62), PUMP, sc=(1, 1, 1.15), seg=10) for a in [k * math.tau / 7 for k in range(7)]]; S.pipe([(x, y, z + s), (x + .03, y, z + s * 1.6)], .025, GRN, seg=6)
# =============================================================== BARN and silo
S.group('barn')
with S.at(-11.6, 20.6, land(-11.6, 18.6) - .05, rz=.12):
    W, D_, H = 7.6, 7.0, 3.3; g = [(-W / 2, H), (-W / 2 + .75, H + 1.75), (0, H + 3.0), (W / 2 - .75, H + 1.75), (W / 2, H)]
    S.prism([(-W / 2, 0), (W / 2, 0)] + g[::-1], -D_ / 2, D_ / 2, BARND)
    def wall_top(x): 
        for (a, b), (c, d) in zip(g, g[1:]):
            if a <= x <= c: return b + (d - b) * (x - a) / (c - a)
        return H
    nb = 38
    for i in range(nb): x = -W / 2 + (i + .5) * W / nb; S.box((W / nb - .012, .05, wall_top(x) - .06), (x, -D_ / 2 - .02, (wall_top(x) - .06) / 2), BARN, bev=.008, seg=1)
    for q in (-1, 1):
        for i in range(34): y = -D_ / 2 + (i + .5) * D_ / 34; S.box((.05, D_ / 34 - .012, H), (q * (W / 2 + .02), y, H / 2), BARN, bev=.008, seg=1)
    for (a, b), (c, d) in zip(g, g[1:]):      # roof slabs with batten seams, white barge boards
        L_ = math.dist((a, b), (c, d)); t = math.atan2(d - b, c - a); S.box((L_ + .16, D_ + .9, .1), ((a + c) / 2 - math.sin(t) * .06, 0, (b + d) / 2 + math.cos(t) * .06), ROOFG, bev=.01, rot=(0, -t, 0)); [S.box((L_ + .1, .05, .05), ((a + c) / 2 - math.sin(t) * .13, -D_ / 2 - .2 + k * .62, (b + d) / 2 + math.cos(t) * .13), ROOFG, bev=.01, seg=1, rot=(0, -t, 0)) for k in range(13)]; S.box((L_ + .2, .07, .2), ((a + c) / 2, -D_ / 2 - .46, (b + d) / 2), TRIM, bev=.01, rot=(0, -t, 0))
    yf = -D_ / 2 - .07
    for q in (-1, 1):       # big doors with white X braces, one ajar
        with S.at(q * .02 + q * .92, yf - .02, 0): S.box((1.76, .06, 2.7), (0, 0, 1.38), BARN, bev=.01); [S.box((.13, .05, 2.7), (e * .82, -.05, 1.38), TRIM, bev=.01) for e in (-1, 1)]; [S.box((1.76, .05, .13), (0, -.052, z), TRIM, bev=.01) for z in (.1, 1.38, 2.66)]; [S.box((.12, .04, 2.02), (0, -.045, z), TRIM, bev=.01, rot=(0, e * .92, 0)) for z in (.74, 2.02) for e in (-1, 1)]
    S.box((4.6, .08, .1), (0, yf - .03, 2.86), IRON, bev=.01); S.box((1.5, .06, 1.3), (0, yf, 4.35), DARK, bev=0); [S.box((a, .07, b), (x, yf - .02, z), TRIM, bev=.01) for a, b, x, z in ((.13, 1.5, -.78, 4.35), (.13, 1.5, .78, 4.35), (1.7, .13, 0, 5.06), (1.7, .13, 0, 3.64))]; S.lathe([(0, 0), (.6, .02), (.5, .4), (0, .62)], (0, yf + .1, 3.7), HAY, 14)
    S.pipe([(0, -D_ / 2, 5.75), (0, -D_ / 2 - 1.1, 5.75)], .06, OAKD, seg=6); S.pipe([(0, -D_ / 2 - 1.0, 5.7), (0, -D_ / 2 - 1.0, 4.9)], .02, PINE, seg=5); [S.box((.62, .06, .62), (q * 2.75, yf, 1.9), GLASS2, bev=0) for q in (-1, 1)]; [S.box((a, .08, b), (q * 2.75 + dx, yf - .02, 1.9 + dz), TRIM, bev=.01) for q in (-1, 1) for a, b, dx, dz in ((.09, .8, -.35, 0), (.09, .8, .35, 0), (.8, .09, 0, .35), (.8, .09, 0, -.35), (.05, .7, 0, 0), (.7, .05, 0, 0))]
    S.box((.9, .9, .8), (0, 0, H + 3.3), TRIM, bev=.02); [S.box((.72, .02, .05), (0, -.46, H + 3.1 + k * .1), SHUT, bev=.005, seg=1, rot=(.5, 0, 0)) for k in range(6)]; S.lathe([(.82, 0), (.4, .4), (0, .75)], (0, 0, H + 3.7), ROOFG, 4, rot=(0, 0, pi / 4)); S.pipe([(0, 0, H + 4.4), (0, 0, H + 5.3)], .025, IRON, seg=5); S.pipe([(-.45, 0, H + 4.95), (.45, 0, H + 4.95)], .02, IRON, seg=5); S.prism([(.45, H + 4.85), (.7, H + 4.95), (.45, H + 5.05)], -.01, .01, IRON); S.prism([(-.3, H + 5.0), (.1, H + 5.0), (.22, H + 5.3), (.08, H + 5.18), (-.12, H + 5.16), (-.34, H + 5.42)], -.015, .015, BRASS)
with S.at(-6.3, 22.6, land(-6.3, 22)):      # silo
    S.cyl(1.25, 6.4, (0, 0, 3.2), CREAM, seg=28, bev=.02); [S.lathe([(1.255, -.05), (1.285, -.03), (1.285, .03), (1.255, .05)], (0, 0, .5 + k * .8), IRON, 28) for k in range(8)]; S.lathe([(1.36, 0), (1.3, .35), (.95, .9), (.45, 1.2), (0, 1.3)], (0, 0, 6.4), ROOFG, 28); [S.box((.3, .05, .04), (0, -1.29, .5 + k * .3), IRON, bev=0) for k in range(19)]
# =============================================================== WHITE FARMHOUSE
S.group('house')
with S.at(8.2, 21.6, land(8.2, 19.5), rz=-.1):
    W, D_, H = 6.4, 4.6, 4.6; S.box((W, D_, .4), (0, 0, .2), STONE, bev=.02); S.prism([(-W / 2, .3), (W / 2, .3), (W / 2, H), (-W / 2, H)], -D_ / 2, D_ / 2, CLAP)
    for i in range(24): S.box((W + .02, .03, .17), (0, -D_ / 2 - .012, .5 + i * .176), CLAP, bev=.006, seg=1, rot=(-.09, 0, 0)); [S.box((.03, D_, .17), (q * (W / 2 + .012), 0, .5 + i * .176), CLAP, bev=.006, seg=1, rot=(0, q * -.09, 0)) for q in (-1, 1)]
    for s_ in (-1, 1): S.box((W + .9, D_ * .5 / math.cos(.62) + .5, .12), (0, s_ * (D_ / 4 + .08), H + D_ / 4 * math.tan(.62) - .02), SHGL, bev=.015, rot=((.62 if s_ < 0 else -.62), 0, 0)); [S.box((W + .92, .06, .05), (0, s_ * (D_ / 2 + .3 - k * .33), H - .2 + k * .33 * math.tan(.62) + .10), SHGL, bev=.01, seg=1, rot=((.62 if s_ < 0 else -.62), 0, 0)) for k in range(8)]
    S.prism([(-.95, H - .35), (.95, H - .35), (.95, H + .55), (0, H + 1.5), (-.95, H + .55)], -D_ / 2 - .12, 0, CLAP); [S.box((1.5, 2.6, .1), (q * .56, -D_ / 2 + .95, H + 1.12), SHGL, bev=.01, rot=(0, q * .785, 0)) for q in (-1, 1)]; [S.box((1.62, .06, .14), (q * .56, -D_ / 2 - .36, H + 1.05), TRIM, bev=.01, rot=(0, q * .785, 0)) for q in (-1, 1)]
    def win(x, z, w=.72, h=1.05, y=-D_ / 2 - .04, sh=True): S.box((w, .05, h), (x, y, z), GLASS, bev=0); S.add([(x - w * .35, y - .028, z - h * .3), (x - w * .12, y - .028, z - h * .3), (x + w * .3, y - .028, z + h * .4), (x + w * .07, y - .028, z + h * .4)], [[0, 1, 2, 3]], GLASS2); [S.box((a, .08, b), (x + dx, y - .02, z + dz), TRIM, bev=.01) for a, b, dx, dz in ((.09, h + .18, -w / 2, 0), (.09, h + .18, w / 2, 0), (w + .24, .11, 0, h / 2 + .03), (w + .3, .1, 0, -h / 2 - .03), (.04, h, 0, 0), (w, .04, 0, 0))]; sh and [(S.box((.34, .05, h + .1), (x + q * (w / 2 + .25), y - .01, z), SHUT, bev=.01), [S.box((.26, .03, .05), (x + q * (w / 2 + .25), y - .045, z - h * .42 + k * .1), SHUT, bev=.008, seg=1, rot=(.5, 0, 0)) for k in range(9)]) for q in (-1, 1)]
    for q in (-1, 1):       # gable ends with an attic window and side windows
        zt = H + D_ / 2 * math.tan(.62) - .1; V = [(q * W / 2, -D_ / 2, H - .1), (q * W / 2, D_ / 2, H - .1), (q * W / 2, 0, zt)]; S.add(V, [[0, 1, 2] if q > 0 else [2, 1, 0]], CLAP)
        for i in range(9): z = H + i * .176; w = D_ * (1 - (z + .1 - H + .1) / (zt - H + .1)); w > .1 and S.box((.03, w, .17), (q * (W / 2 + .012), 0, z), CLAP, bev=.006, seg=1, rot=(0, q * -.09, 0))
        with S.at(q * W / 2, 0, 0, rz=q * pi / 2): win(0, H + .55, .55, .7, y=-.05, sh=False); [win(x, z, y=-.05) for x in (-1.15, 1.15) for z in (1.75, 3.45)]
        for e in (-1, 1): S.box((.08, D_ / 2 / math.cos(.62) + .3, .16), (q * (W / 2 + .42), e * (D_ / 4 + .08), H + D_ / 4 * math.tan(.62) - .06), TRIM, bev=.01, rot=(-e * .62, 0, 0))
    for x in (-2.2, 2.2): win(x, 3.45); win(x, 1.75)
    win(0, H + .35, .6, .75, y=-D_ / 2 - .16, sh=False); S.box((.95, .06, 2.0), (0, -D_ / 2 - .04, 1.45), RED, bev=.01); [S.box((.3, .04, .7), (q * .21, -D_ / 2 - .08, z), RED, bev=.02) for q in (-1, 1) for z in (.95, 1.85)]; S.sph(.05, (.36, -D_ / 2 - .12, 1.4), BRASS, seg=8)
    S.box((W + .4, 1.7, .14), (0, -D_ / 2 - .85, .33), GREYW, bev=.015); [S.box((1.5, .3, .15), (0, -D_ / 2 - 1.85 - k * .28, .25 - k * .13), GREYW, bev=.015) for k in range(2)]; S.box((W + .7, 1.95, .1), (0, -D_ / 2 - .9, 2.86), SHGL, bev=.015, rot=(.12, 0, 0)); S.box((W + .5, .1, .18), (0, -D_ / 2 - 1.68, 2.62), TRIM, bev=.01)
    for x in (-3.1, -1.05, 1.05, 3.1): S.cyl(.07, 2.2, (x, -D_ / 2 - 1.6, 1.5), TRIM, seg=10); S.box((.2, .2, .1), (x, -D_ / 2 - 1.6, 2.5), TRIM, bev=.02); [S.pipe([(x, -D_ / 2 - 1.6, 2.15), (x + q * .2, -D_ / 2 - 1.6, 2.3), (x + q * .34, -D_ / 2 - 1.6, 2.55)], .025, TRIM, seg=5) for q in (-1, 1)]
    for a, b in ((-3.1, -1.05), (1.05, 3.1)): S.box((b - a, .07, .07), ((a + b) / 2, -D_ / 2 - 1.6, 1.15), TRIM, bev=.01); [S.box((.045, .045, .7), (a + .1 + k * .205, -D_ / 2 - 1.6, .8), TRIM, bev=.006, seg=1) for k in range(10)]
    S.box((.62, .62, 1.9), (1.9, .5, H + 1.7), mat('br_', '#b5523c', 'concrete'), bev=.02); S.box((.76, .76, .14), (1.9, .5, H + 2.65), STONE, bev=.02); [S.cyl(.12, .3, (1.9 + q, .5, H + 2.85), COP, seg=10) for q in (-.15, .15)]
    for x in (-2.6, 2.6): [S.sph(.13, (x + J(.4), -D_ / 2 - 1.95 + J(.1), .3 + J(.1)), FL[(k + 1) % 5], seg=7) for k in range(9)]; S.box((1.3, .4, .3), (x, -D_ / 2 - 1.95, .1), LFD, bev=.1)
for i in range(26):       # picket fence and washing line in front of the house
    x = 4.9 + i * .26
    if 7.4 < x < 8.6: continue
    S.box((.12, .03, .75), (x, 17.6, land(x, 17.6) + .4), TRIM, bev=.01, seg=1); S.prism([(x - .06, land(x, 17.6) + .77), (x + .06, land(x, 17.6) + .77), (x, land(x, 17.6) + .87)], 17.585, 17.615, TRIM)
[S.box((b - a, .04, .06), ((a + b) / 2, 17.63, land(8, 17.6) + z), TRIM, bev=.008) for a, b in ((4.8, 7.4), (8.65, 11.4)) for z in (.25, .6)]
# =============================================================== WINDMILL, WATER TOWER
S.group('mill')
with S.at(15.6, 17.6, land(15.6, 17.6)):
    H = 7.6; L4 = [(q * 1.05, e * 1.05) for q, e in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; T4 = lambda k, z: (L4[k][0] * (1 - .84 * z / H), L4[k][1] * (1 - .84 * z / H), z)
    for k in range(4):
        S.pipe([T4(k, -.1), T4(k, H)], .05, OAK, seg=6)
        for j in range(5): z0, z1 = j * H / 5, (j + 1) * H / 5; S.pipe([T4(k, z0), T4((k + 1) % 4, z1)], .024, OAK, seg=5); S.pipe([T4((k + 1) % 4, z0), T4(k, z1)], .024, OAK, seg=5); S.pipe([T4(k, z1), T4((k + 1) % 4, z1)], .03, OAK, seg=5)
    S.box((.9, .9, .07), (0, 0, H - .5), PINE, bev=.01)
    with S.at(0, -.25, H + .55, rz=.25):
        S.cyl(.14, .8, (0, .1, 0), IRON, 'y', 12)
        for k in range(18): a = k * math.tau / 18; S.add([(math.cos(a + d) * q, -.38 + dy, math.sin(a + d) * q) for q, d, dy in ((.42, -.09, .05), (.42, .10, -.03), (1.55, .135, -.06), (1.55, -.09, .06))], [[0, 1, 2, 3]], [mat('clbl0', '#fbf5e6', 'flat', grime=.1), CLR][k % 2])
        [S.pipe([(q * math.cos(a), -.36, q * math.sin(a)) for a in [k * math.tau / 30 for k in range(30)]], .022, IRON, closed=True, seg=5, fil=0) for q in (.42, 1.05, 1.5)]; [S.pipe([(0, -.36, 0), (1.5 * math.cos(a), -.36, 1.5 * math.sin(a))], .02, IRON, seg=5) for a in [k * math.tau / 6 for k in range(6)]]; S.cyl(.16, .1, (0, -.42, 0), RED, 'y', 14)
        S.pipe([(0, .4, 0), (0, 1.9, .05)], .035, IRON, seg=6); S.add([(.0, 1.5, -.12), (.0, 2.7, -.5), (.0, 2.7, .62), (.0, 1.5, .3)], [[0, 1, 2, 3]], CLR)
    S.cyl(.8, .75, (1.9, -.6, .36), GREYW, seg=20); S.cyl(.74, .02, (1.9, -.6, .72), GLASS2, seg=20, bev=0); [S.lathe([(.81, -.03), (.825, 0), (.81, .03)], (1.9, -.6, z), IRON, 20) for z in (.15, .6)]
with S.at(.9, 23.6, land(.9, 23)):      # county water tower
    H = 5.6
    for q, e in ((-1, -1), (1, -1), (1, 1), (-1, 1)): S.pipe([(q * 1.5, e * 1.5, -.1), (q * 1.15, e * 1.15, H)], .1, OAKD, seg=8)
    for z0, z1 in ((0.2, 2.7), (2.7, 5.4)):
        for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((-1, -1), (-1, 1))):
            k0, k1 = 1.5 - .35 * z0 / H, 1.5 - .35 * z1 / H; S.pipe([(a[0] * k0, a[1] * k0, z0), (b[0] * k1, b[1] * k1, z1)], .04, OAK, seg=5); S.pipe([(b[0] * k0, b[1] * k0, z0), (a[0] * k1, a[1] * k1, z1)], .04, OAK, seg=5); S.pipe([(a[0] * k1, a[1] * k1, z1), (b[0] * k1, b[1] * k1, z1)], .05, OAK, seg=5)
    S.box((3.6, 3.6, .14), (0, 0, H + .05), OAKD, bev=.02); R_ = 1.62
    for k in range(34): a = k * math.tau / 34; S.box((.292, .07, 2.7), (R_ * math.cos(a), R_ * math.sin(a), H + 1.47), OAK, bev=.012, seg=1, rot=(0, 0, a + pi / 2))
    [S.lathe([(R_ + .035, -.05), (R_ + .065, -.03), (R_ + .065, .03), (R_ + .035, .05)], (0, 0, H + z), IRON, 34) for z in (.3, .85, 2.1, 2.65)]; S.lathe([(R_ + .32, 0), (R_ + .3, .06), (.12, 1.35), (0, 1.42)], (0, 0, H + 2.8), BARN, 26); S.sph(.13, (0, 0, H + 4.25), BRASS, seg=10); S.cyl(.13, H, (0, 0, H / 2), IRON, seg=10)
    with S.at(0, 0, H + 1.5): [S.text(c, .72, ((R_ + .075) * math.sin((i - 2) * .285), -(R_ + .075) * math.cos((i - 2) * .285), 0), TRIM, rot=(pi / 2, 0, (i - 2) * .285), font='slab') for i, c in enumerate('WATER')]
# =============================================================== HAYSTACKS, hay cart, cows, hens
S.group('hay')
def stack(x, y, R_, h):
    z = land(x, y); S.lathe([(R_ * .86, -.05), (R_ * 1.0, h * .16), (R_ * .98, h * .36), (R_ * .78, h * .64), (R_ * .42, h * .88), (.0, h)], (x, y, z), HAY, 22); S.pipe([(x, y, z + h * .9), (x, y, z + h + .35)], .035, OAKD, seg=6)
    for i in range(int(340 * R_)):
        t = r.random() ** .8; a = r.uniform(0, math.tau); zz = h * t; q = R_ * (1.0 if t < .36 else 1.0 - (t - .36) / .64 * .98) * 1.01 + .02; q = max(q, .05) if t > .36 else R_ * (.93 + .2 * t); l = r.uniform(.22, .42); w = .022; c, s_ = math.cos(a), math.sin(a); sl = .25 if t < .36 else .75
        S.add([(x + c * q - s_ * w, y + s_ * q + c * w, z + zz), (x + c * q + s_ * w, y + s_ * q - c * w, z + zz), (x + c * (q + l * sl) + s_ * w, y + s_ * (q + l * sl) - c * w, z + zz - l), (x + c * (q + l * sl) - s_ * w, y + s_ * (q + l * sl) + c * w, z + zz - l)], [[0, 1, 2, 3][::-1]], (CLH1, CLH2, CLH3)[i % 3])
CLH1, CLH2, CLH3 = (mat('clh%d' % i, c, 'flat', grime=.2) for i, c in enumerate(['#f0cd66', '#dcae45', '#fbe08a']))
stack(1.9, 14.8, 1.35, 2.5); stack(-1.4, 16.6, 1.2, 2.2); stack(12.9, 15.2, 1.3, 2.4); stack(-18.0, 17.2, 1.45, 2.7); stack(4.0, 18.2, 1.1, 2.0)
S.group('props')
def cow(x, y, rz=0, graze=False):
    with S.at(x, y, land(x, y), rz=rz):
        S.box((1.5, .62, .72), (0, 0, 1.0), COWB, bev=.2, seg=4); [S.box((.15, .15, .72), (q * .55, e * .2, .36), COWB, bev=.04) for q in (-1, 1) for e in (-1, 1)]; [S.box((.165, .165, .13), (q * .55, e * .2, .065), INK, bev=.03) for q in (-1, 1) for e in (-1, 1)]
        for px, pz, a, b in ((-.4, 1.12, .24, .2), (.2, 1.02, .2, .25), (.52, 1.2, .13, .11), (-.1, .84, .13, .1)): [S.add([(px + a * math.cos(t) * (1 + .15 * math.sin(3 * t)), e * .314, pz + b * math.sin(t)) for t in [k * math.tau / 14 for k in range(14)]][::-e], [list(range(14))], COWP) for e in (-1, 1)]
        hx_, hz2 = (1.12, .52) if graze else (1.05, 1.42); S.pipe([(.6, 0, 1.12), (hx_ - .1, 0, hz2)], .19, COWB, seg=10); S.box((.5, .34, .34), (hx_ + .08, 0, hz2), COWB, bev=.1, seg=3, rot=(0, .9 if graze else .25, 0)); a = .9 if graze else .25; mx, mz = hx_ + .08 + .25 * math.cos(a), hz2 - .25 * math.sin(a); S.box((.2, .37, .27), (mx, 0, mz), PINKN, bev=.08, seg=3, rot=(0, a, 0))
        for e in (-1, 1): S.sph(.045, (hx_ + .12, e * .165, hz2 + .07), INK, seg=8); S.sph(.13, (hx_ - .13, e * .26, hz2 + .1), COWP, sc=(.5, 1.1, .4), seg=8); S.pipe([(hx_ - .1, e * .1, hz2 + .17), (hx_ - .08, e * .2, hz2 + .3)], .025, CREAM, seg=5)
        S.pipe([(-.74, 0, 1.2), (-.88, 0, 1.0), (-.86, 0, .55)], .025, COWB, seg=5, fil=.08); S.sph(.06, (-.86, 0, .5), COWP, seg=6, sc=(.8, .8, 1.5)); S.sph(.14, (-.3, 0, .64), PINKN, seg=8, sc=(1.2, 1, .8))
cow(-15.0, 8.3, .25); cow(-12.7, 7.6, pi - .3, True); cow(5.6, 8.0, .1, True)
def hen(x, y, rz, m):
    with S.at(x, y, land(x, y) if y > 4.8 else .02, rz=rz): S.sph(.13, (0, 0, .2), m, sc=(1.25, .85, .95), seg=12); S.lathe([(.075, 0), (.05, .1), (.05, .14), (0, .19)], (.09, 0, .24), m, 9, rot=(0, .25, 0)); S.prism([(-.12, .2), (-.24, .38), (-.17, .4), (-.04, .27)], -.03, .03, m); S.prism([(.18, .37), (.26, .355), (.18, .335)], -.015, .015, YEL); S.prism([(.10, .42), (.12, .48), (.145, .43), (.17, .47), (.18, .41)], -.012, .012, RED); [S.sph(.012, (.17, e * .045, .385), INK, seg=6) for e in (-1, 1)]; [S.pipe([(0, e * .05, .1), (.01, e * .05, 0)], .009, YEL, seg=4) for e in (-1, 1)]
for x, y, a, m in ((7.0, 5.15, .3, COWB), (7.6, 5.3, 2.8, COWP), (6.3, 5.25, 1.2, COWB), (-6.0, 5.2, .5, COWP), (-5.4, 5.05, 2.2, COWB)): hen(x, y, a, m)
def wheel(x, y, z, R_, m=RED, n=10):
    S.pipe([(x + R_ * math.cos(a), y, z + R_ * math.sin(a)) for a in [k * math.tau / 28 for k in range(28)]], .04, m, closed=True, seg=8, fil=0); S.lathe([(R_ + .03, -.045), (R_ + .05, 0), (R_ + .03, .045)], (x, y, z), IRON, 28, rot=(pi / 2, 0, 0)); [S.pipe([(x, y, z), (x + R_ * math.cos(a), y, z + R_ * math.sin(a))], .025, m, seg=6) for a in [k * math.tau / n for k in range(n)]]; S.cyl(.09, .2, (x, y, z), OAKD, 'y', 12)
with S.at(-8.3, 7.5, land(-8.3, 7.5), rz=.06):      # cart of apple crates behind the fence
    [wheel(q * .85, e * .68, .52, .5) for q in (-1, 1) for e in (-1, 1)]; S.box((2.7, 1.1, .1), (0, 0, .72), GRN, bev=.015); [S.box((2.7, .05, .16), (0, e * .55, .86 + k * .2), SHUT, bev=.01) for e in (-1, 1) for k in range(2)]; [S.box((.05, 1.1, .16), (e * 1.35, 0, .86 + k * .2), SHUT, bev=.01) for e in (-1, 1) for k in range(2)]
    for q in range(3):
        for e in range(2):
            X_, Z_ = -.86 + q * .86, .78 + e * .42
            [S.box((.8, .03, .1), (X_, -.44, Z_ + .06 + k * .12), PINE, bev=.006, seg=1) for k in range(3)]; [S.box((.05, .9, .36), (X_ + s_ * .39, 0, Z_ + .18), PINE, bev=.006) for s_ in (-1, 1)]; S.box((.76, .86, .04), (X_, 0, Z_ + .24), OAKD, bev=0)
        [apple((-.86 + q * .86 - .3 + (k % 5) * .15, -.36 + (k // 5) * .17, 1.2 + .36 + J(.02)), .085, stem=False) for k in range(25)]
# scarecrow at the edge of the corn
with S.at(16.2, 6.95, land(16.2, 7)):
    S.box((.07, .07, 2.0), (0, 0, 1.0), RAIL, bev=.01); S.box((1.5, .06, .06), (0, 0, 1.45), RAIL, bev=.01); S.box((.5, .24, .62), (0, -.03, 1.25), CLB, bev=.06, seg=3); [S.box((.5, .17, .17), (q * .45, -.02, 1.45), CLB, bev=.05, rot=(0, q * .1, 0)) for q in (-1, 1)]; [S.pipe([(q * .7, -.02, 1.42), (q * .86 + J(.05), -.04 + J(.05), 1.42 + d)], .012, HAY, seg=4) for q in (-1, 1) for d in (-.08, -.03, .03, .08)]; S.box((.16, .02, .16), (.1, -.16, 1.2), CLR, bev=.0); S.sph(.22, (0, -.02, 1.85), WICK, seg=16); [S.sph(.03, (q * .08, -.225, 1.88), INK, seg=8) for q in (-1, 1)]; S.pipe([(-.09, -.22, 1.77), (0, -.235, 1.74), (.09, -.22, 1.77)], .01, INK, seg=4)
    S.lathe([(0, 0), (.36, 0), (.36, .02), (.2, .05), (.16, .24), (0, .3)], (0, -.0, 2.0), HAYD, 16, rot=(-.08, .1, 0)); S.lathe([(.205, .04), (.19, .1)], (0, -.0, 2.0), CLR, 16, rot=(-.08, .1, 0))
# =============================================================== GRASS and WILD FLOWERS
S.group('grass')
def G_(x, y): return (land(x, y) if y > 4.8 else near(x, y)) - .02
def pathclear(x, y): return abs(x - pathx(y)) < .75 and 4 < y < 24
def bed(x, y): return abs(x) < 1.5 and 5.2 < y < 6.8
for k in range(1500):
    x, y = r.uniform(-19.9, 19.9), 4.7 + 5.5 * r.random() ** 1.6
    if pathclear(x, y) or bed(x, y): continue
    tuft(x, y, G_(x, y), r.uniform(.12, .28) * (1.35 if abs(y - FY) < .35 and not -4.4 < x < 4.8 else 1), 6)
for k in range(700):      # short thick grass round the big tree, where the camera comes close
    x, y = r.uniform(-4.2, 4.8), r.uniform(4.85, 8.8)
    if bed(x, y) or math.hypot(x - TX_, y - TY) < .6: continue
    tuft(x, y, G_(x, y), r.uniform(.09, .19), 7)
for k in range(200): x, y = r.uniform(-1.5, 1.5), r.uniform(5.15, 6.85); tuft(x, y, G_(x, y), r.uniform(.05, .08), 5)
for k in range(420): x, y = r.uniform(-19.9, 19.9), r.uniform(10, 21); pathclear(x, y) or tuft(x, y, G_(x, y), r.uniform(.25, .45), 5)
for k in range(420): x, y = r.uniform(-19.9, 19.9), -4.75 - 6 * r.random() ** 1.5; tuft(x, y, G_(x, y), r.uniform(.1, .22), 5)
def flower(x, y, h, k):
    z = G_(x, y); a = J(.1); S.pipe([(x, y, z), (x + a, y - .02, z + h)], .007, GRS[2], seg=3); c = Vector((x + a, y - .02, z + h)); n = Vector((J(.4), -.75, .7)).normalized()
    if k == 3: S.lathe([(.0, -.03), (.03, -.02), (.026, .04), (0, .055)], c, FL[4], 6); return
    m = (FL[1], FL[2], FL[0], None, FL[3])[k]; R_ = (.055, .06, .06, 0, .055)[k]; u = n.orthogonal().normalized(); w = n.cross(u); np_ = 7 if k != 2 else 5; V = []
    for i in range(np_ * 2): t = i * pi / np_; V.append(c + (u * math.cos(t) + w * math.sin(t)) * (R_ if i % 2 == 0 else R_ * .55) + n * .008)
    S.add(V, [list(range(np_ * 2))], m); S.add([c + (u * math.cos(t) + w * math.sin(t)) * R_ * .36 + n * .016 for t in [i * math.tau / 6 for i in range(6)]], [list(range(6))], (FL[2], COWP, INK, None, FL[2])[k])
for i in range(46):       # drifts of one kind each
    cx, cy = r.uniform(-19.3, 19.3), r.choice([r.uniform(4.75, 5.5), r.uniform(6, 9.5), r.uniform(4.8, 6)]); kd = i % 5
    for q in range(r.randint(7, 15)):
        x, y = cx + r.gauss(0, .42), cy + r.gauss(0, .25)
        if y > 4.7 and not pathclear(x, y) and not bed(x, y) and abs(x) < 19.9: flower(x, y, r.uniform(.2, .42), kd)
for i in range(70): x, y = r.uniform(-19.8, 19.8), r.uniform(-9, -4.9); flower(x, y, r.uniform(.12, .22), i % 5)
# =============================================================== THE CROWD: pearly round heads, dot eyes, 1904 summer best
HEADS = [mat('hd%d' % i, c, var=.012, grime=.1) for i, c in enumerate(['#fdf9f3', '#f8f3f4', '#fff7ea'])]
CO = [mat('co%d' % i, c, 'cloth', grime=.25, var=.035) for i, c in enumerate(['#b5302e', '#2d5296', '#2f7d58', '#d49a35', '#8a5a3c', '#7c3b52', '#2b8689', '#6b7488', '#5b4a78', '#d9643a', '#4a7fb8', '#3b4a63'])]
DR = [mat('dr%d' % i, c, 'cloth', grime=.25, var=.035) for i, c in enumerate(['#fbf3e2', '#f3b9b8', '#a9cfe6', '#f4d27a', '#b9dcb0', '#c9b3e0', '#e8584c', '#3f78b8', '#2f8f7a', '#fbf3e2'])]
HR = [mat('hr%d' % i, c, 'flat', grime=.2) for i, c in enumerate(['#2c211f', '#5a3420', '#a8622c', '#e0b050', '#c9c6c8', '#8a3a22'])]
STRAW = mat('straw', '#f0d08a', 'cloth', grime=.2, var=.05); FELT = [mat('felt%d' % i, c, 'cloth', grime=.15, var=.03) for i, c in enumerate(['#33303a', '#6a4630', '#5c5a66', '#3a4a6e'])]; TWEED = [mat('tw%d' % i, c, 'cloth', grime=.2) for i, c in enumerate(['#8a7452', '#6d7a5a', '#7a5a48', '#5f6b80'])]; TROU = [mat('tr%d' % i, c, 'cloth', grime=.2) for i, c in enumerate(['#3f4258', '#6a5444', '#7c8290', '#4a4038'])]; TONG = mat('tong', '#e0574f', 'flat', grime=0); SHOE = mat('shoe', '#2e2628', 'flat', grime=0)
hx, hy, hz = .255, .17, .24
def person(kind='man', lod=0, pose=None, hat=None, face=None, coat=None):
    """standing, feet on z 0, looks along -y; kind man | lady | boy | girl"""
    seg = [16, 12, 9][lod]; ps = [6, 5, 4][lod]; fem = kind in ('lady', 'girl'); kid = kind in ('boy', 'girl'); hr = r.choice(HR[:4] if kid else HR); hd = r.choice(HEADS); tilt = J(.09)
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
        S.sph(1, (0, 0, 0), hd, sc=(hx, hy, hz), seg=[20, 16, 12][lod])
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
    p = pose or r.choice(['up', 'up', 'one', 'hatwave', 'hanky', 'clap', 'shout', 'flag', 'flag', 'point', 'hip'] + (['parasol'] * 2 if kind == 'lady' and lod == 0 else [])); sl = co if not fem else (co if r.random() < .5 else CLW); sx = w * .82 if not fem else .15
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

def put(g, x, y, z, rz=0, sc=1, **kw):
    S.group(g)
    with S.at(x, y, z, rz=rz, sc=sc): person(**kw)
for i, (x, y, kd, ps_, hat, rz) in enumerate(((-10.9, 6.25, 'man', 'hatwave', 'none', 0), (-10.05, 6.3, 'lady', 'hanky', 'wide', .15), (-6.3, 6.25, 'man', 'point', 'boater', .1), (-5.5, 6.3, 'lady', 'clap', 'bonnet', -.1), (6.0, 6.3, 'lady', 'up', 'wide', -.1), (6.85, 6.25, 'man', 'shout', 'boater', 0), (9.3, 6.25, 'man', 'one', 'flat', .1), (-17.6, 6.25, 'man', 'hatwave', 'none', .1), (-16.8, 6.3, 'lady', 'up', 'bonnet', -.1))): put('ef'[i % 2], x, y, land(x, y) - .02, rz, kind=kd, lod=0, pose=ps_, hat=hat, face=r.choice(['smile', 'shout', 'grin']))
for i, (x, kd, ps_, hat) in enumerate(((-9.2, 'boy', 'up', 'flat'), (-7.2, 'girl', 'flag', 'bonnet'), (7.75, 'boy', 'one', 'boater'), (9.95, 'girl', 'clap', 'none'), (-15.9, 'boy', 'shout', 'flat'))): put('fe'[i % 2], x, 6.2, land(x, 6.2) + .22, J(.2), .74, kind=kd, lod=0, pose=ps_, hat=hat, face='grin'); S.group('fence'); S.box((.6, .42, .26), (x, 6.2, land(x, 6.2) + .09), PINE, bev=.012)
# =============================================================== LIGHT: warm sun from the upper left front, blue sky
def sun(rot_dir, k, col, ang=.02):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = k; l.color = lin(col)[:3]; l.angle = ang; o = bpy.data.objects.new('sun', l); o.rotation_euler = Vector(rot_dir).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
world('#a9c4f2', .62); sun((.52, .62, -.78), 3.3, '#ffe9c4'); sun((-.5, -.6, -.5), .35, '#ffd9b0', .6)
VIEWS = {'housev': ((-4, 9, 4), (8, 21.6, 3.5), 9), 'house2': ((22, 9, 4), (8, 21.6, 3.5), 9), 'side': ((-1.0, -7.0, 1.6), (.4, 6, 2.4), 7.6), 'tree': ((-.3, -2.2, 1.5), (0, 6, 1.6), 4.6), 'bedv': ((.6, 1.2, 1.3), (0, 6.2, .6), 2.6), 'gap': ((10, -4.0, 1.6), (12, 6, 1.6), 5.2), 'barnv': ((-10, -6, 1.8), (-10.6, 6, 2.8), 7), 'right': ((7.5, -6.5, 1.7), (8, 6, 2.6), 7), 'down': ((6, .8, 1.7), (-14, .9, 2.2), 11), 'up': ((-6, -.8, 1.7), (14, .3, 2.2), 11), 'three': ((5.0, -3.4, 1.5), (-8, 4, 2.0), 7), 'high': ((0, -12, 8), (0, 12, 1.0), 22), 'near': ((0, 3.4, 1.7), (.5, -11, 1.8), 8), 'corn': ((15, -5, 1.7), (17, 7, 2), 6)}
ATLAS = {'g': ['ground', 'ground2'], 'b': ['hills', 'barn', 'house', 'mill'], 'c': ['fence', 'corn', 'hay', 'props', 'apples', 'bigtree', 'trees'], 't': ['bigleaf', 'leaves'], 'h': ['grass', 'verge'], 'e': ['e'], 'f': ['f']}
KS = {'g': 1, 'b': .625, 'c': .75, 't': .75, 'h': .5, 'e': .5, 'f': .5}
EYES = [(x, y, z) for x in (-17, -9, -1, 6, 12, 18) for y, z in ((-9, 1.6), (-4, 3.4), (0, 1.3), (3, 1.7))] + [(x, y, z) for x in (-46, -27, 27, 46) for y, z in ((-2, 1.5), (2, 2.4))] + [(-10, -9.5, 5), (10, -9.5, 5), (0, 4, .8), (-2.4, 3.6, 1.6), (2.4, 3.6, 1.6)]
def cull2(O, eyes):
    """drop faces nobody can see, but keep them (and copies of the tile at +-40 m) as unbaked shadow casters"""
    sc = bpy.context.scene; full = {k: o.data.copy() for k, o in O.items()}; E = [Vector(e) for e in eyes]
    def ob(n, me, dx=0): q = bpy.data.objects.new(n, me); q.location.x = dx; sc.collection.objects.link(q)
    def tris(me): me.calc_loop_triangles(); c = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', c); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); return c.reshape(-1, 3), t.reshape(-1, 3)
    V, P, n = [], [], 0
    for k, me in full.items():
        if k in 'ef': continue
        c, t = tris(me); V.append(c); P.append(t + n); n += len(c)
    bvh = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(P).tolist())
    for k, o in O.items():
        me = o.data; co = [v.co for v in me.vertices]; bad = []; crowd = k in 'ef'
        for p in me.polygons:
            if k.startswith('ground') or k == 'hills': break
            c = p.center; nn = p.normal; two = me.materials[p.material_index].name.startswith(('cl', 'canv')); good = False; pts = [c] if p.area < .0004 or crowd else [c] + [c.lerp(co[i], .85) for i in p.vertices[:6]] + ([c.lerp(co[i], .97) for i in p.vertices[:6]] if p.area > .02 else [])
            for e in E:
                f = (e - c).dot(nn)
                if f <= 0 and not two: continue
                off = nn * (.003 if f > 0 else -.003)
                for q in pts:
                    st = q + off; d = e - st
                    if bvh.ray_cast(st, d.normalized(), d.length)[0] is None: good = True; break
                if good: break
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
    far_ = o.name.startswith('ground'); d = np.maximum(0, np.maximum(C[:, 1] - 6.6, -4.6 - C[:, 1])) + np.maximum(0, C[:, 2] - 3.6) * .8; w = np.clip(5.5 / (d + 4.5), .18, 1.1)
    w = np.where((np.abs(C[:, 1]) > 4.5) & (np.abs(C[:, 2]) < .15) & (wa > 2), w * .45, w)         # the big grass sheets
    li = isl[fl]; cu = np.stack([np.bincount(li, uv[:, k], n) / np.bincount(li, minlength=n) for k in (0, 1)], 1); uv = cu[li] + (uv - cu[li]) * w[li][:, None]; lay.data.foreach_set('uv', uv.astype(np.float32).ravel()); print('ISLANDS', o.name, n)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
def ksize(k): a = sys.argv[sys.argv.index('--') + 3:]; return [int(float(a[i] if len(a) > i else d) * KS[k]) for i, d in ((0, 4096), (1, 2048))]
src = inspect.getsource(bset.bake)
for a, b in (('cull(list(O.values()), eyes)', 'cull2(O, eyes)'), ('obs = [O[n] for n in names]', 'obs = [O[n] for n in names]; size, lsize = ksize(key)'), ('bpy.ops.uv.average_islands_scale();', 'bpy.ops.uv.average_islands_scale(); weigh(o);'), ("(('albedo', size, 12)", "(('albedo', size, 6)")): assert a in src, a; src = src.replace(a, b)
bset.cull2, bset.weigh, bset.ksize = cull2, weigh, ksize; exec(src, bset.__dict__)
if sys.platform != 'darwin':       # bset.denoise renders its compositor scene with EEVEE, which needs a GPU context; Cycles does it on the CPU
    q = inspect.getsource(bset.denoise); assert "'BLENDER_EEVEE'" in q; exec(q.replace("sc.render.engine = 'BLENDER_EEVEE'", "sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.compositor_device = 'CPU'"), bset.__dict__)
A_ = sys.argv[sys.argv.index('--') + 1:]
if A_[0] == 'preview':
    _b = S.build
    def build2():
        O = _b()
        for k, o in O.items():
            for i in (-2, -1, 1, 2): q = bpy.data.objects.new(k + str(i), o.data); q.location.x = i * TL; bpy.context.scene.collection.objects.link(q)
        return O
    S.build = build2
bset.main(S, VIEWS, 'country1904', ATLAS, EYES)
