"""The finish of the 1904 Olympic marathon, St Louis: cinder track, finish posts and banner, packed wooden grandstand, castle gatehouse, World's Fair palace.
Original set (episode 050). Blender axes: x = x, y = -z(three), z = y(three). The race runs from -x to +x, finish line x 0, grandstand on the far side (y 6..17).

  blender -b --factory-startup -P stadium1904.py -- preview OUT.png finish,down,rev,podium 35 8   |   -- bake OUTDIR 4096 2048 32
Atlases: a ground, b grandstand + gatehouse + palaces + wheel, c props + signs + bunting, e / f the crowd (alternate people, nothing else; the page
bobs the meshes atlas_e and atlas_f UPWARD only, 0..0.12 m, out of step: position.y = 0.1 * Math.abs(Math.sin(t * 7)) and the same + 1.6 rad)."""
import sys, os, inspect; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud, bset
from bset import *
reset(); S = Set(); r = random.Random(4); pi = math.pi
_text = S.text; S.text = lambda *a, **k: _text(*a, **{'ext': 0, 'font': 'slab', **k})      # painted letters
def J(a): return r.uniform(-a, a)
def hang(fn, nu, nv, m, mids=None):
    """cloth sheet whose lit side faces -y (u mirrored against S.grid)"""
    if not mids or S.cur not in ('signs', 'finish', 'props', 'nearpost'): S.grid(lambda u, v: fn(1 - u, v), nu, nv, m, (lambda u, v: mids(1 - u, v)) if mids else None); return
    # one sheet per colour, so stripe edges are clean geometry and not stair-stepped texels
    P = [[fn(1 - i / nu, j / nv) for i in range(nu + 1)] for j in range(nv + 1)]
    for q in range(len(m)):
        ix, V, F, T_ = {}, [], [], []
        def at(i, j):
            if (i, j) not in ix: ix[i, j] = len(V); V.append(P[j][i]); T_.append((i / nu * 2, j / nv, 0))
            return ix[i, j]
        for j in range(nv):
            for i in range(nu):
                if mids(1 - (i + .5) / nu, (j + .5) / nv) == q: F.append([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)])
        if F: S.add(V, F, m[q], smooth=True, tc=T_)
MARKS = {}
def mark(n, x, y, z): MARKS[n] = (round(x, 2), round(z, 2), round(-y, 2))      # three axes
# =============================================================== palette
CREAM = mat('cream', '#f6ead0', wear='#b9a988', wearamt=.3, var=.06); WHITE = mat('white', '#fbf7ec', wear='#b0a698', wearamt=.3, var=.04, grime=.35); RED = mat('red', '#d6302b', wear='#f0b0a0', wearamt=.25); BLUE = mat('blue', '#2a5cb0', wear='#a4b4d0', wearamt=.3)
GRN = mat('grn', '#2f7d5b', wear='#a8c4a8', wearamt=.35); GRND = mat('grnd', '#22604a', var=.1); YEL = mat('yel', '#f5bd33', wear='#a07a3a', wearamt=.3); NAVY = mat('navy', '#22407e', var=.08); BLACK = mat('black', '#26242c', wear='#6a6a72', wearamt=.4)
GOLD = mat('gold', '#efb73c', wear='#fbe6a0', wearamt=.5, var=.1); STEEL = mat('steel', '#b4bbc3', var=.1); BRASS = mat('brass', '#f0b840', wear='#fff0b0', wearamt=.4, var=.1)
OAK = mat('oak', '#cf9250', 'wood', wear='#e6bd85', wearamt=.5, col2='#9a6230'); OAKD = mat('oakd', '#8d5a30', 'wood', wear='#c08a54', wearamt=.5, col2='#5f3a1e'); PINE = mat('pine', '#e6be86', 'wood', wear='#f0d6a8', wearamt=.3, col2='#c4925a'); ROOF = mat('roof', '#c86a4a', 'wood', col2='#9c4a34', grime=.3)
CLR = mat('clr', '#dc2f2e', 'cloth', grime=.3); CLB = mat('clb', '#2856a8', 'cloth', grime=.3); CLW = mat('clw', '#fbf6ea', 'cloth', grime=.2); CLY = mat('cly', '#f6bc36', 'cloth', grime=.3); CLG = mat('clg', '#2f9465', 'cloth', grime=.3)
INK = mat('ink', '#211f28', 'flat', grime=0); PAPER = mat('paper', '#fdf6e0', var=.03, grime=.15); LEAF = mat('leaf', '#3f8f45', 'flat', grime=.2); LEAFL = mat('leafl', '#6bb552', 'flat', grime=.2); LEAFD = mat('leafd', '#2a6e3c', 'flat', grime=.2)
LINE = mat('line', '#fdf9ee', 'concrete', grime=0, var=.05); KERB = mat('kerb', '#fbf6ea', wear='#c9b48e', wearamt=.5, grime=.3); FOOT = mat('foot', '#a25c42', 'flat', grime=0); FOOTL = mat('footl', '#e0a484', 'flat', grime=0); SANDD = mat('sandd', '#c9a672', 'flat', grime=0)
FL = [mat('fl%d' % i, c, 'flat', grime=.15) for i, c in enumerate(['#f2486a', '#ffcf3e', '#ffffff', '#f58a2e', '#b56ad6', '#ff9fc0'])]
def nodes(m): nt = m.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); return nt.nodes, nt.links, bs, bs.inputs['Base Color'].links[0].from_socket
def streak(m, layers):
    N, L, bs, src = nodes(m); tc = N.new('ShaderNodeAttribute'); tc.attribute_name = 'tc'
    for sx, sy, sc, lo, wd, col, amt in layers:
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sx, sy, 1); L.new(tc.outputs['Vector'], mp.inputs['Vector'])
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 4; n.inputs['Roughness'].default_value = .65; L.new(mp.outputs[0], n.inputs['Vector'])
        g = N.new('ShaderNodeMapRange'); [setattr(g.inputs[i + 1], 'default_value', v) for i, v in enumerate((lo, lo + wd, 0, amt))]; L.new(n.outputs[0], g.inputs[0])
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(g.outputs[0], x.inputs[0]); L.new(src, x.inputs[6]); x.inputs[7].default_value = lin(col); src = x.outputs[2]
    L.new(src, bs.inputs['Base Color']); return m
def bricks(m, bw, rh, c2, mortar, ms=.018):
    """masonry: courses along tc.x, height tc.y (metres)"""
    N, L, bs, src = nodes(m); tc = N.new('ShaderNodeAttribute'); tc.attribute_name = 'tc'; b = N.new('ShaderNodeTexBrick'); L.new(tc.outputs['Vector'], b.inputs['Vector']); b.inputs['Scale'].default_value = 1
    L.new(src, b.inputs['Color1']); b.inputs['Color2'].default_value = lin(c2); b.inputs['Mortar'].default_value = lin(mortar); b.inputs['Mortar Size'].default_value = ms; b.inputs['Mortar Smooth'].default_value = .2; b.inputs['Brick Width'].default_value = bw; b.inputs['Row Height'].default_value = rh
    L.new(b.outputs['Color'], bs.inputs['Base Color']); return m
CIN = streak(mat('cin', '#c87c5c', 'concrete', grime=0, var=.07), [(.35, 5, 1.6, .5, .16, '#d9946f', .7), (.5, 9, 1.3, .55, .1, '#b0644a', .5), (1, 1, 5, .6, .06, '#b96e50', .45)])
SAND = streak(mat('sand', '#ecd0a0', 'concrete', grime=.4, var=.07), [(1, 1, 1.3, .52, .16, '#dcb680', .6), (1, 1, 7, .62, .04, '#f8e4bc', .7)])
GRS = [streak(mat('grs%d' % i, c, 'concrete', grime=.2, var=.08), [(3, 3, 9, .5, .1, d, .7), (1, 1, 1.1, .5, .2, l, .5)]) for i, (c, d, l) in enumerate([('#7ab04e', '#5e9642', '#93c25e'), ('#68a048', '#50883c', '#7eb254')])]
STONE = bricks(mat('stone', '#e0a08c', 'concrete', grime=.35, var=.1), .95, .42, '#cb8474', '#a8695c', .022); LIME = mat('lime', '#f7e8cd', 'concrete', grime=.4, var=.05); GLASS = mat('glass', '#3f6c9c', var=.12, grime=.2); STUC = mat('stuc', '#fdf3df', var=.04, grime=.45); TURQ = mat('turq', '#3fae9f', var=.1, grime=.35, wear='#b8e8d8', wearamt=.3); SLATE = mat('slate', '#4c6a9a', var=.12)
hot = lambda x, y, z: math.sqrt(max(0, x - 11, -20 - x) ** 2 + max(0, y - 2.6, -10 - y) ** 2 + max(0, z - 3, 1 - z) ** 2)     # distance to where cameras are
def flat(v, f, m, tc=None):
    """faces that share one continuous texture space with their neighbours"""
    S.add(v, f, m, tc=np.array(tc if tc is not None else v, float)); b = S.g[S.cur]; b.tc[-1] = np.array(tc if tc is not None else v, float); b.rn[-1][:] = .5
def ribbon(P, w, m, z=.003, ph=0):
    n = len(P); V, F = [], []
    for i in range(n):
        a, b = P[max(i - 1, 0)], P[min(i + 1, n - 1)]; t = Vector((b[0] - a[0], b[1] - a[1])).normalized(); V += [(P[i][0] - t.y * w / 2, P[i][1] + t.x * w / 2, z), (P[i][0] + t.y * w / 2, P[i][1] - t.x * w / 2, z)]
    S.add(V, [[2 * i + 1, 2 * i + 3, 2 * i + 2, 2 * i] for i in range(n - 1)], m)
def quad(a, b, c, d, m, tc=None): S.add([a, b, c, d], [[0, 1, 2, 3]], m, tc=tc)
def sbox(sx, sy, sz, x, y, z, m, top=None):
    """masonry box, z = base; courses run round it"""
    X0, X1, Y0, Y1 = x - sx / 2, x + sx / 2, y - sy / 2, y + sy / 2
    for (ax, ay), (bx, by) in (((X0, Y0), (X1, Y0)), ((X1, Y0), (X1, Y1)), ((X1, Y1), (X0, Y1)), ((X0, Y1), (X0, Y0))):
        l = math.dist((ax, ay), (bx, by)); quad((ax, ay, z), (bx, by, z), (bx, by, z + sz), (ax, ay, z + sz), m, [(0, z, 0), (l, z, 0), (l, z + sz, 0), (0, z + sz, 0)])
    quad((X0, Y0, z + sz), (X1, Y0, z + sz), (X1, Y1, z + sz), (X0, Y1, z + sz), top or m)
def drum(r0, r1, z0, z1, x, y, m, seg=8, ph=pi / 8, smooth=False, cap=False):
    for k in range(seg):
        a, b = ph + k * math.tau / seg, ph + (k + 1) * math.tau / seg; P = lambda q, R_, z: (x + R_ * math.cos(q), y + R_ * math.sin(q), z); l = r0 * math.tau / seg
        S.add([P(a, r0, z0), P(b, r0, z0), P(b, r1, z1), P(a, r1, z1)], [[0, 1, 2, 3]], m, tc=[(k * l, z0, 0), (k * l + l, z0, 0), (k * l + l, z1, 0), (k * l, z1, 0)], smooth=smooth)
    if cap: S.add([(x + r1 * math.cos(ph + k * math.tau / seg), y + r1 * math.sin(ph + k * math.tau / seg), z1) for k in range(seg)], [list(range(seg))], m)
def poly(P, m, y): S.add([(x, y, z) for x, z in P], [list(range(len(P)))], m, tc=[(x, z, 0) for x, z in P])
# =============================================================== GROUND
S.group('ground'); BC, R0, R1 = (17, -14), 11, 17          # the bend after the straight
def tiles(x0, x1, y0, y1, s, m, z):
    nx, ny = max(1, round((x1 - x0) / s)), max(1, round((y1 - y0) / s)); dx, dy = (x1 - x0) / nx, (y1 - y0) / ny
    for i in range(nx):
        for j in range(ny): a, b = x0 + i * dx, y0 + j * dy; flat([(a, b, z), (a + dx, b, z), (a + dx, b + dy, z), (a, b + dy, z)], [[0, 1, 2, 3]], m(i, j) if callable(m) else m)
tiles(-34, 17, -3, 3, 3, CIN, 0); tiles(-76, -34, -3, 3, 6, CIN, 0)
for k in range(24):
    a, b = pi / 2 - k * 3.4 / 24, pi / 2 - (k + 1) * 3.4 / 24; P = lambda q, R_, z=0: (BC[0] + R_ * math.cos(q), BC[1] + R_ * math.sin(q), z); flat([P(a, R0), P(b, R0), P(b, R1), P(a, R1)], [[0, 1, 2, 3]], CIN)
GR = lambda i, j: GRS[i % 2]
tiles(-36, 18, -13, -3, 2, GR, -.02); tiles(-36, 18, -29, -13, 4, GR, -.02); tiles(18, 66, -45, 30, 6, GR, -.03); tiles(-84, -36, -45, 30, 6, GR, -.03); tiles(-36, 18, -45, -29, 8, GR, -.03); tiles(-36, 18, 17, 30, 9, GR, -.03)
tiles(-33, 18, 3, 6.4, 1.7, SAND, 0); tiles(18, 34, 3.2, 8, 4, SAND, -.012); tiles(-36, -33, 3, 6.4, 3, SAND, 0)
for y in (-2.86, -.98, .98, 2.86):
    for i in range(30): a = -34 + i * 1.7; quad((a, y - .045, .009), (a + 1.7, y - .045, .009), (a + 1.7, y + .045, .009), (a, y + .045, .009), LINE)
    for i in range(7): a = -76 + i * 6; quad((a, y - .05, .012), (a + 6, y - .05, .012), (a + 6, y + .05, .012), (a, y + .05, .012), LINE)
    ribbon([(BC[0] + (14 + y) * math.cos(pi / 2 - q * 3.4 / 40), BC[1] + (14 + y) * math.sin(pi / 2 - q * 3.4 / 40)) for q in range(41)], .1, LINE, .012)
CHK = [mat('chk0', '#fffaf0', var=.03, grime=0), mat('chk1', '#26242c', var=.05, grime=0)]
for i in range(20):      # finish line: chequered band between two white lines
    for j in range(2): a, b = -.3 + j * .3, -2.8 + i * .28; quad((a, b, .014), (a + .3, b, .014), (a + .3, b + .28, .014), (a, b + .28, .014), CHK[(i + j) % 2])
for x in (-.38, .38): quad((x - .07, -2.95, .014), (x + .07, -2.95, .014), (x + .07, 2.95, .014), (x - .07, 2.95, .014), LINE)
for i in range(26):      # kerb boards both sides
    a = -34 + i * 2; [S.box((1.97, .07, .13), (a + 1, q * 3.05, .045), KERB, bev=.012) for q in (-1, 1)]; [S.box((.06, .06, .17), (a + 1, q * 3.11, .06), OAKD, bev=0) for q in (-1, 1)]
def oval2(x, y, a, b, rot, m, z, n=8): S.add([(x + a * math.cos(i * math.tau / n) * math.cos(rot) - b * math.sin(i * math.tau / n) * math.sin(rot), y + a * math.cos(i * math.tau / n) * math.sin(rot) + b * math.sin(i * math.tau / n) * math.cos(rot), z) for i in range(n)], [list(range(n))], m)
used = []; free = lambda x, y, d: abs(x) > .5 and min(abs(abs(y) - q) for q in (.98, 2.86)) > .05 + d * .4 and all(abs(x - a) > d or abs(y - b) > d * .6 for a, b in used) and (used.append((x, y)) or True)
for k in range(34):      # footprints down the lanes, all toward +x
    x, y = r.uniform(-33, 10), r.choice([-1.9, 0, 1.9]) + J(.6)
    for q in range(r.randint(4, 9)):
        xx, yy = x + q * .62, y + (.09 if q % 2 else -.09) + J(.02)
        if not free(xx, yy, .19): continue
        oval2(xx, yy, .07, .034, J(.12), FOOT, .006); oval2(xx - .1, yy, .029, .028, 0, FOOT, .006, 6)
for k in range(260):
    x, y = r.uniform(-20, 16), r.uniform(-2.8, 2.8)
    if free(x, y, .13): oval2(x, y, r.uniform(.012, .035), r.uniform(.01, .022), J(1.5), r.choice([FOOT, FOOTL]), .006, 5)
for k in range(200): oval2(r.uniform(-14, 17), r.uniform(3.3, 6), r.uniform(.015, .05), r.uniform(.01, .03), J(1.5), SANDD, .008 + .00002 * k, 6)
def tuft(x, y, h, n=5):
    for q in range(n): a = r.uniform(0, math.tau); ln = r.uniform(.25, .6); c, s_ = math.cos(a), math.sin(a); w = .012; b = (x + J(.05), y + J(.05)); t = (b[0] + c * h * ln, b[1] + s_ * h * ln, h * r.uniform(.7, 1.1)); S.add([(b[0] - s_ * w, b[1] + c * w, -.02), (b[0] + s_ * w, b[1] - c * w, -.02), t], [[0, 1, 2]], r.choice([LEAF, LEAFL, LEAFL]))
def flower(x, y, h=.16, m=None): m = m or r.choice(FL); S.pipe([(x, y, -.02), (x + J(.02), y, h)], .006, LEAFD, seg=3); S.add([(x + (.045 if i % 2 else .028) * math.cos(i * pi / 5), y + (.045 if i % 2 else .028) * math.sin(i * pi / 5), h + .004) for i in range(10)], [list(range(10))], m); oval2(x, y, .014, .014, 0, FL[1] if m is not FL[1] else FL[3], h + .009, 5)
for k in range(330): tuft(r.uniform(-34, 17), -3.17 - abs(r.gauss(0, .16)), r.uniform(.07, .15))
for k in range(330): tuft(r.uniform(-18, 16), r.uniform(-13, -3.3), r.uniform(.05, .11), 4)
for k in range(90): flower(r.uniform(-20, 16), r.uniform(-9, -3.4), r.uniform(.05, .1), r.choice([FL[2], FL[1], FL[2]]))
# =============================================================== GRANDSTAND
S.group('stand'); X0, X1 = -31, 16.6; Y0, DR, Z0, ZR, NR = 6.1, .9, .95, .46, 12; yt = lambda i: Y0 + i * DR; zt = lambda i: Z0 + i * ZR; AIS = [-24.5, -14.2, -3.1, 9.6]; PW = 2.38; NP = 20; YB = yt(NR)
for i in range(NR):
    for k in range(NP):
        a = X0 + k * PW; b = a + PW - .008; z = zt(i); quad((a, yt(i), z), (b, yt(i), z), (b, yt(i + 1), z), (a, yt(i + 1), z), PINE)
        if i: quad((a, yt(i), z - ZR), (b, yt(i), z - ZR), (b, yt(i), z), (a, yt(i), z), OAK)
        S.box((PW - .01, .05, .05), (a + PW / 2, yt(i) + .01, z - .015), GRN if i % 2 else CREAM, bev=0)
        lo = i < 5
        S.box((PW - .02, .3, .045), (a + PW / 2, yt(i) + .52, z + .42), OAK, bev=.008 if lo else 0); 
        if lo: [S.box((.05, .24, .4), (a + q, yt(i) + .52, z + .2), OAKD, bev=0) for q in (.3, 1.9)]
for k in range(NP):       # front wall: green boards, cream panels, rail
    a = X0 + k * PW; c = a + PW / 2
    for q in range(8): S.box((PW / 8 - .008, .05, Z0), (a + (q + .5) * PW / 8, Y0 - .02, Z0 / 2), GRN if (q // 1) % 2 else GRND, bev=.004)
    S.box((PW, .1, .1), (c, Y0 - .04, .05), OAKD, bev=.012); S.box((PW, .13, .07), (c, Y0 - .03, Z0 + .03), CREAM, bev=.014); S.box((.1, .12, Z0 + .52), (a, Y0 - .05, (Z0 + .52) / 2), CREAM, bev=.015); S.sph(.07, (a, Y0 - .05, Z0 + .57), GOLD, seg=10)
    S.box((PW, .06, .06), (c, Y0 - .05, Z0 + .46), RED, bev=.012); S.box((PW, .035, .035), (c, Y0 - .05, Z0 + .25), CREAM, bev=.006)
S.box((.1, .12, Z0 + .52), (X1, Y0 - .05, (Z0 + .52) / 2), CREAM, bev=.015); S.sph(.07, (X1, Y0 - .05, Z0 + .57), GOLD, seg=10)
for ax in AIS:
    for i in range(NR):
        if i < NR - 1: S.box((.96, .4, ZR / 2), (ax, yt(i + 1) - .2, zt(i) + ZR / 4), PINE, bev=.01); S.box((.96, .04, .03), (ax, yt(i + 1) - .4, zt(i) + ZR / 2 - .01), RED, bev=0)
        if i % 2 == 0: [S.pipe([(ax + q * .52, yt(i) + .1, zt(i)), (ax + q * .52, yt(i) + .1, zt(i) + .85)], .022, CREAM, seg=6) for q in (-1, 1)]
    [S.pipe([(ax + q * .52, yt(0) + .1, zt(0) + .85), (ax + q * .52, yt(10) + .1, zt(10) + .85)], .026, RED, seg=6) for q in (-1, 1)]
for sx, X in ((-1, X0), (1, X1)):      # side walls and hand rails
    for i in range(NR): n = 3; [S.box((.06, DR / n - .008, zt(i)), (X + sx * .03, yt(i) + (q + .5) * DR / n, zt(i) / 2), CREAM if (i * n + q) % 2 else GRN, bev=.004) for q in range(n)]
    S.pipe([(X, yt(0), zt(0) + .95), (X, yt(11.6), zt(11) + 1.15)], .035, RED, seg=8); [S.box((.06, .06, 1.0), (X, yt(i) + .05, zt(i) + .5), CREAM, bev=0) for i in range(0, 12, 2)]
RF, RY0, RY1 = 9.5, 10.2, YB + .5          # roof
rz = lambda y: RF + .1 - (y - RY0) * .13
for k in range(NP): [S.box((PW / 5 - .01, .05, 10.6), (X0 + (k + (q + .5) / 5) * PW, YB + .04, 5.3), CREAM if (k // 2) % 2 else SLATE if False else CREAM, bev=0) for q in range(5)]
for k in range(NP): c = X0 + (k + .5) * PW; S.box((PW, .1, .2), (c, YB - .02, 7.35), RED, bev=0); (k % 2) and [S.box((.9, .06, .7), (c, YB - .01, 8.0), GLASS, bev=0), S.box((1.0, .08, .07), (c, YB - .03, 7.62), WHITE, bev=0), S.box((.05, .08, .7), (c, YB - .03, 8.0), WHITE, bev=0)]
for k in range(NP * 4): a = X0 - .5 + k * (X1 - X0 + 1) / (NP * 4); b = a + (X1 - X0 + 1) / (NP * 4) + .001; [quad((a, y0, rz(y0)), (a, y1, rz(y1)), (b, y1, rz(y1)), (b, y0, rz(y0)), ROOF) for y0, y1 in ((RY0, 13.7), (13.71, RY1))]; quad((a, RY0, rz(RY0) + .08), (b, RY0, rz(RY0) + .08), (b, RY1, rz(RY1) + .08), (a, RY1, rz(RY1) + .08), RED)
PX = [X0 + .2 + i * (X1 - X0 - .4) / 10 for i in range(11)]
for x in PX:
    zb = zt(4) + .02; y = yt(5) - .12; S.box((.2, .2, RF - zb), (x, y, (RF + zb) / 2), GRN, bev=.025); S.box((.3, .3, .5), (x, y, zb + .25), CREAM, bev=.03); S.box((.3, .3, .1), (x, y, RF - .75), GOLD, bev=.02); S.box((.14, RY1 - RY0, .24), (x, (RY0 + RY1) / 2, rz(13.9) - .14), GRN, bev=0, rot=(-math.atan(.13), 0, 0))
    for q in (-1, 1): S.pipe([(x, y, RF - 1.5), (x + q * .35, y, RF - .75), (x + q * 1.15, y, RF - .2)], .05, GRN, seg=7, fil=.3); S.pipe([(x + q * .12, y, RF - .62), (x + q * .55, y, RF - .25)], .025, CREAM, seg=6)
for i in range(27):
    x = X0 + 1.4 + i * 1.72; y = 12.2 + 1.5 * (i % 2); z = 8.35 - .25 * (i % 3); m = (YEL, RED, CREAM, BLUE)[i % 4]; S.pipe([(x, y, z + .3), (x, y, rz(y) - .02)], .012, BLACK, seg=4)
    S.lathe([(.08, -.3), (.2, -.2), (.27, 0), (.2, .2), (.08, .3)], (x, y, z), m, 14); [S.lathe([(.09, -.03), (.09, .03), (0, .03)][::q], (x, y, z + q * .3), GOLD, 10) for q in (1,)]; [S.lathe([(R_ + .004, h - .012), (R_ + .004, h + .012)], (x, y, z), CREAM if m is not CREAM else RED, 14) for R_, h in ((.27, 0), (.203, .2), (.203, -.2))]
S.group('signs')
def swag(x, y, z, w, h, nu=14, n3=True):
    with S.at(x, y, z):
        hang(lambda u, v: ((u - .5) * w, -.03 - .035 * math.sin(u * pi * 7) * v, -h * v * (.16 + .84 * math.sin(pi * (.03 + .94 * u)) ** .7)), nu, 6, [CLR, CLW, CLB], lambda u, v: min(2, int(v * 3)))
def rosette(x, y, z, R_=.13, m=(CLR, CLW, CLB)):
    for j, (k, mm) in enumerate(((1, m[0]), (.68, m[1]), (.36, m[2]))): poly([(x + R_ * k * (1.0 if i % 2 else .88) * math.cos(-i * math.tau / 20), z - R_ * k * (1.0 if i % 2 else .88) * math.sin(-i * math.tau / 20)) for i in range(20)], mm, y - .012 * j)
    [S.add([(x + q * .02, y + .004, z), (x + q * .1, y + .004, z - R_ * 2.1), (x + q * .02 + .0, y + .004, z - R_ * 2.2)][::(1 if q < 0 else -1)], [[0, 1, 2]], m[0]) for q in (-1, 1)]
for k in range(NP): swag(X0 + (k + .5) * PW, Y0 - .1, Z0 + .43, PW - .12, .62)
for k in range(NP + 1): rosette(X0 + k * PW, Y0 - .135, Z0 + .38, .15)
# roof fascia: cream board with scalloped valance, bunting, gables with the big signs
for k in range(NP): c = X0 + (k + .5) * PW; S.box((PW + .01, .1, .62), (c, RY0 - .06, RF + .16), CREAM, bev=0); S.box((PW + .01, .18, .1), (c, RY0 - .08, RF + .5), RED, bev=.015); S.box((PW + .01, .14, .08), (c, RY0 - .08, RF - .16), BLUE, bev=.012); swag(c, RY0 - .14, RF - .14, PW - .06, .85, 12); rosette(X0 + k * PW, RY0 - .19, RF - .12, .2)
def sign(x, y, z, w, h, t, size, bg, fg, edge, dep=.1, font='slab', sp=1.0, turn=0):
    with S.at(x, y, z, rz=turn): S.box((w + .16, dep, h + .16), (0, 0, 0), edge, bev=.02); S.box((w, .02, h), (0, -dep / 2 - .005, 0), bg, bev=0); S.text(t, size, (0, -dep / 2 - .02, 0), fg, font=font, sp=sp, line=.9)
def gable(x, w, t1, s1, t2, s2):
    z = RF - .2; h = 1.75
    with S.at(x, RY0 - .2, z):
        S.box((w, .16, h), (0, 0, h / 2), NAVY, bev=.02); S.prism([(-w / 2 - .25, h), (w / 2 + .25, h), (0, h + 1.25)], -.08, .1, CREAM); S.prism([(-w / 2 + .6, h + .1), (w / 2 - .6, h + .1), (0, h + .98)], -.1, -.07, CLR if False else RED)
        for a, b in (((-w / 2 - .3, h - .02), (0, h + 1.33)), ((0, h + 1.33), (w / 2 + .3, h - .02))): S.pipe([(a[0], -.06, a[1]), (b[0], -.06, b[1])], .075, GOLD, seg=8)
        S.box((w + .55, .26, .13), (0, -.03, h), GOLD, bev=.02); S.box((w + .2, .24, .12), (0, -.03, 0), GOLD, bev=.02); [S.box((.16, .24, h), (q * w / 2, -.03, h / 2), GOLD, bev=.02) for q in (-1, 1)]
        S.text(t1, s1, (0, -.095, h * (.66 if t2 else .5)), WHITE); t2 and S.text(t2, s2, (0, -.095, h * .25), YEL)
        S.cyl(.36, .06, (0, -.13, h + .46), GOLD, 'y', 24); poly([(.27 * (1 if i % 2 == 0 else .42) * math.sin(-i * pi / 5), h + .46 + .27 * (1 if i % 2 == 0 else .42) * math.cos(i * pi / 5)) for i in range(10)], WHITE, -.175)
gable(-.2, 7.6, 'OLYMPIC GAMES', .78, 'SAINT LOUIS  1904', .44); gable(-18.5, 8.2, "WORLD'S FAIR", .84, 'ST. LOUIS  1904', .5); gable(11.6, 5.4, "WORLD'S FAIR", .56, 'ST. LOUIS  1904', .4)
def flag(x, y, z, h, cols, w=1.0, fh=.6, ph=0, pole=.03, dirx=1, stripes=0):
    S.pipe([(x, y, z), (x, y, z + h)], pole, WHITE, seg=6); S.sph(pole * 2.2, (x, y, z + h + pole), GOLD, seg=8); F = lambda u, v: (x + dirx * (pole + u * w), y + .1 * math.sin(u * 6 + ph) * u, z + h - .06 - v * fh - .08 * u * u - .05 * math.sin(u * 5 + ph))
    (hang if dirx > 0 else S.grid)(F, 9, len(cols) * (1 if len(cols) > 2 else 2), cols, lambda u, v: min(len(cols) - 1, int(v * len(cols))))
FC = [[CLR, CLW, CLB], [CLB, CLY, CLB], [CLW, CLR, CLW], [CLG, CLW, CLR], [CLY, CLR], [CLB, CLW]]
for i in range(16): x = X0 + .8 + i * (X1 - X0 - 1.6) / 15; (abs(x + .2) > 4.2 and abs(x + 18.5) > 4.6 and abs(x - 11.6) > 3.1) and flag(x, RY0 + .2, RF + .4, 2.3, FC[i % 6], 1.15, .72, i)
for x in (-.2, -18.5, 11.6): flag(x, RY0 - .1, RF + 2.8, 2.2, FC[0], 1.5, .95, x, .04)
def pennants(a, b, sag=.7, n=22, w=.36, h=.34):
    A, B = Vector(a), Vector(b); P = lambda t: A + (B - A) * t - Vector((0, 0, sag * 4 * t * (1 - t))); S.pipe([P(i / 12) for i in range(13)], .012, CLW, seg=4, fil=0); u = (B - A).normalized()
    for k in range(n): p = P((k + .5) / n); q = (B - A).length / n * w; S.add([p - u * q, p + u * q, p + Vector((J(.04), J(.04), -h))], [[0, 1, 2]], [CLR, CLY, CLB, CLW, CLG][k % 5])
for i in range(10): pennants((PX[i], 10.3, RF - 1.2), (PX[i + 1], 10.3, RF - 1.2), .4, 13)
# =============================================================== FINISH POSTS + BANNER
S.group('finish'); FY, FH = 3.42, 5.0
for q in (-1, 1):
    S.group('finish' if q > 0 else 'nearpost'); y = q * FY; S.box((.62, .62, .16), (0, y, .08), CREAM, bev=.02); S.box((.46, .46, .3), (0, y, .3), BLUE, bev=.02); S.box((.52, .52, .06), (0, y, .47), GOLD, bev=.015); n = 60; tw = 5
    for k in range(4):      # barber-pole stripes
        m = (RED, WHITE, BLUE, WHITE)[k]; V, F, T_ = [], [], []
        for i in range(n + 1):
            for j in range(4): a = k * pi / 2 + j * pi / 6 + i / n * tw * math.tau; V.append((.11 * math.cos(a), y + .11 * math.sin(a), .5 + (FH - .5) * i / n)); T_.append((i * .07, j * .06, 0))
        S.add(V, [[4 * i + j, 4 * i + j + 1, 4 * i + j + 5, 4 * i + j + 4] for i in range(n) for j in range(3)], m, smooth=True, tc=T_)
    S.cyl(.17, .1, (0, y, FH + .03), GOLD, seg=20, bev=.02); S.sph(.17, (0, y, FH + .24), GOLD, seg=18); S.pipe([(0, y, FH + .4), (0, y, FH + 1.5)], .025, WHITE, seg=6)
    with S.at(0, y, FH + 1.45, rz=pi / 2 if q > 0 else pi / 2): hang(lambda u, v: (u * .95, .07 * math.sin(u * 7) * u, -v * .55 * (1 - .75 * u)), 8, 3, [CLR, CLW, CLB][::q], lambda u, v: min(2, int(v * 3)))
    [S.pipe([(0, y + .1, z), (0, y - q * .32, z)], .02, GOLD, seg=6) for z in (3.72, 4.78)]
S.group('finish'); BZ0, BZ1 = 3.66, 4.84
for f in (-1, 1):        # banner, readable from both sides
    with S.at(f * .03, 0, 0, rz=f * pi / 2):
        W = 6.3; hang(lambda u, v: ((u - .5) * W, -.0 - .045 * math.sin(u * pi * 5), BZ1 - .1 * math.sin(pi * u) - v * (BZ1 - BZ0)), 48, 10, [CLR, CLW, CLY], lambda u, v: 2 if v < .09 or v > .91 or u < .016 or u > .984 else 1 if v < .17 or v > .83 or u < .03 or u > .97 else 0)
        S.text('FINISH', 1.02, (0, -.09, (BZ0 + BZ1) / 2 - .07), CLW, sp=1.12, ext=.004)
        for q in (-1, 1): poly([(q * 2.62 + .24 * (1 if i % 2 == 0 else .42) * math.sin(-i * pi / 5), 4.17 + .24 * (1 if i % 2 == 0 else .42) * math.cos(i * pi / 5)) for i in range(10)], CLY, -.09)
        for k in range(42): x = -W / 2 + (k + .5) * W / 42; z = BZ0 - .1 * math.sin(pi * (k + .5) / 42); S.add([(x - .07, -.02, z), (x + .07, -.02, z), (x, -.02, z - .15)], [[0, 2, 1]] if False else [[2, 1, 0]], CLY)
pennants((0, FY, FH + .1), (-4.4, 10.2, 8.9), .5, 17); pennants((0, FY, FH + .1), (5.0, 10.2, 8.9), .5, 17)
mark('finish_post_far', 0, FY, 0); mark('finish_post_near', 0, -FY, 0); mark('tape_ends', 0, FY - .11, 1.15)
# =============================================================== PODIUM, carpet, winners' board, laurel table
S.group('props'); PXC, PYC = 5, 4.5; PH = {1: .78, 2: .52, 3: .34}
for n, x, m in ((2, -1.22, WHITE), (1, 0, WHITE), (3, 1.22, WHITE)):
    h = PH[n]; S.box((1.2, 1.15, h), (PXC + x, PYC, h / 2), m, bev=.02); S.box((1.21, 1.17, .07), (PXC + x, PYC, h - .02), (GOLD, BLUE, RED)[0 if n == 1 else n - 1] if True else GOLD, bev=.012); S.box((1.21, 1.17, .09), (PXC + x, PYC, .045), NAVY, bev=.012)
    c = .2 if n == 1 else .155; zz = h * .53; S.cyl(c, .03, (PXC + x, PYC - .58, zz), [GOLD, STEEL, mat('bronze', '#cf7f3e', var=.08)][n - 1], 'y', 28, bev=.008); S.text(str(n), c * 1.5, (PXC + x, PYC - .605, zz - .005), INK, font='slab'); mark('podium_%d' % n, PXC + x, PYC, h + .015)
    for q in range(5): S.box((.012, .02, h - .2), (PXC + x - .44 + q * .22, PYC - .575, h * .53), CREAM, bev=0) if False else None
quad((PXC - .7, 3.14, .012), (PXC + .7, 3.14, .012), (PXC + .7, 3.93, .012), (PXC - .7, 3.93, .012), CLR); [quad((PXC + q * .62 - .03, 3.14, .015), (PXC + q * .62 + .03, 3.14, .015), (PXC + q * .62 + .03, 3.93, .015), (PXC + q * .62 - .03, 3.93, .015), CLY) for q in (-1, 1)]
def planter(x, y, w=.7, m=WHITE, h=.34):
    S.box((w, .3, h), (x, y, h / 2), m, bev=.02); S.box((w + .05, .35, .05), (x, y, h), GOLD if m is WHITE else CREAM, bev=.012)
    for k in range(int(w * 26)): flower2(x + J(w / 2 - .04), y + J(.12), h, r.uniform(.12, .26))
def flower2(x, y, z, h):
    m = r.choice(FL[:4]); S.sph(.052, (x, y, z + h), m, sc=(1, 1, .75), seg=6); a = r.uniform(0, 6); [S.add([(x, y, z + h * .2), (x + .1 * math.cos(b) - .03 * math.sin(b), y + .1 * math.sin(b) + .03 * math.cos(b), z + h * .7), (x + .15 * math.cos(b), y + .15 * math.sin(b), z + h * .55)], [[0, 1, 2]], r.choice([LEAF, LEAFL])) for b in (a, a + 2, a + 4)]
for q in (-1, 1): planter(PXC + q * 2.35, 5.0, .6)
for q in (-1, 1): S.box((.12, .12, 4.4), (PXC + q * 2.2, 5.86, 2.2), WHITE, bev=.02); S.sph(.11, (PXC + q * 2.2, 5.86, 4.48), GOLD, seg=12)
sign(PXC, 5.8, 4.0, 4.2, .72, 'OLYMPIC GAMES', .44, BLUE, WHITE, GOLD, sp=1.02); swag(PXC - 1.05, 5.76, 3.58, 2.05, .4); swag(PXC + 1.05, 5.76, 3.58, 2.05, .4); rosette(PXC, 5.72, 3.58, .17)
def wreath(x, y, z, R_=.17, rx=0, rzz=0):
    with S.at(x, y, z, rx=rx, rz=rzz):
        S.pipe([(R_ * math.cos(a), R_ * math.sin(a), 0) for a in [k * math.tau / 18 for k in range(18)]], .016, LEAFD, closed=True, seg=5, fil=0)
        for k in range(44):
            a = (k // 2) / 22 * math.tau; sd = 1 if k % 2 else -1; b = a + pi / 2 * 1 + sd * .62; p = Vector((R_ * math.cos(a), R_ * math.sin(a), .008)); d = Vector((math.cos(b), math.sin(b), .25)); w = Vector((-math.sin(b), math.cos(b), 0)) * .022; S.add([p, p + d * .045 + w, p + d * .1, p + d * .045 - w], [[0, 3, 2, 1]], (LEAF, LEAFL, LEAF)[k % 3])
        [S.add([(0, -R_, .02), (q * .05, -R_ - .13, .02), (q * .1, -R_ - .1, .02)], [[0, 1, 2]] if q > 0 else [[0, 2, 1]], CLR) for q in (-1, 1)]; S.sph(.028, (0, -R_, .02), CLR, seg=8)
TX, TY = 8.7, 4.85
S.box((1.9, .75, .05), (TX, TY, .8), OAK, bev=.01); [S.box((.06, .06, .78), (TX + a * .85, TY + b * .3, .39), OAKD, bev=0) for a in (-1, 1) for b in (-1, 1)]
hang(lambda u, v: (TX + (u - .5) * 1.98, TY - .385 - .02 * v * math.sin(u * 40), .835 - .6 * v), 36, 6, [CLW, CLB], lambda u, v: 1 if v > .84 else 0); quad((TX - .99, TY - .385, .836), (TX + .99, TY - .385, .836), (TX + .99, TY + .385, .836), (TX - .99, TY + .385, .836), CLW)
for q in (-1, 1): S.grid(lambda u, v: (TX + q * .99, TY - .385 + (u if q > 0 else 1 - u) * .77, .835 - .6 * v), 6, 6, [CLW, CLB], lambda u, v: 1 if v > .84 else 0)
for i, x in enumerate((-.7, -.28)): S.box((.05, .05, .3), (TX + x, TY + .12, .98), OAKD, bev=0); wreath(TX + x, TY + .02, 1.06, .16, rx=1.25)
wreath(TX - .5, TY - .2, .845, .13)
with S.at(TX + .22, TY + .05, .84): S.box((.2, .2, .1), (0, 0, .05), BLACK, bev=.01); S.lathe([(0, .1), (.08, .1), (.05, .14), (.025, .2), (.03, .26), (.09, .32), (.14, .42), (.15, .55), (.16, .56), (.14, .56), (.12, .44), (0, .36)], (0, 0, 0), GOLD, 22); [S.pipe([(q * .14, 0, .5), (q * .24, 0, .5), (q * .22, 0, .38), (q * .1, 0, .34)], .013, GOLD, seg=6, fil=.05) for q in (-1, 1)]
with S.at(TX + .66, TY - .05, .84): S.box((.34, .26, .05), (0, 0, .03), NAVY, bev=.01); S.box((.3, .22, .02), (0, 0, .055), CLR, bev=0); S.cyl(.055, .015, (0, 0, .07), GOLD, seg=18)
mark('laurel_table', TX, TY, .84)
# =============================================================== JUDGES' STAND + CLOCK
JX, JY = -3.3, 4.75
with S.at(JX, JY, 0):
    for a in (-1, 1):
        for b in (-1, 1): S.box((.12, .12, 1.3), (a * 1.18, b * .75, .65), OAKD, bev=.015)
    for k in range(9): S.box((.285, .05, 1.12), (-1.16 + k * .29, -.8, .62), WHITE if k % 2 else GRN, bev=.008)
    for q in (-1, 1): [S.box((.05, .25, 1.12), (q * 1.24, -.66 + k * .27, .62), WHITE if k % 2 else GRN, bev=.008) for k in range(6)]
    for k in range(10): S.box((.26, 1.7, .06), (-1.17 + k * .26, 0, 1.27), PINE, bev=.008)
    S.box((2.62, .1, .1), (0, -.86, 1.22), CREAM, bev=.02); S.box((2.62, .1, .09), (0, -.82, 2.05), RED, bev=.02); [S.box((.08, .08, .8), (-1.22 + k * .61, -.82, 1.65), CREAM, bev=.01) for k in range(5)]
    for q in (-1, 1): S.box((.09, 1.6, .09), (q * 1.25, 0, 2.05), RED, bev=.02); S.box((.08, .08, .8), (q * 1.25, .1, 1.65), CREAM, bev=.01)
    swag(-.62, -.89, 2.02, 1.2, .5); swag(.62, -.89, 2.02, 1.2, .5); rosette(0, -.93, 1.98, .13)
    S.box((1.5, .05, .36), (0, -.85, .72), NAVY, bev=.01); S.box((1.6, .04, .46), (0, -.84, .72), GOLD, bev=.01); S.text('JUDGES', .27, (0, -.885, .715), WHITE, sp=1.1)
    for q in (-1, 1): S.box((.14, .14, 4.6), (q * 1.05, .72, 2.3), WHITE, bev=.02); S.sph(.12, (q * 1.05, .72, 4.68), GOLD, seg=12)
    # race clock
    CZ = 4.15; S.box((1.75, .3, 1.75), (0, .62, CZ), GRN, bev=.03); S.box((1.9, .36, .12), (0, .62, CZ + .9), GOLD, bev=.02); S.box((1.9, .36, .12), (0, .62, CZ - .9), GOLD, bev=.02); S.prism([(-.95, CZ + .96), (.95, CZ + .96), (0, CZ + 1.5)], .46, .78, CREAM); S.sph(.1, (0, .62, CZ + 1.56), GOLD, seg=12)
    S.cyl(.8, .08, (0, .46, CZ), GOLD, 'y', 44, bev=.02); S.cyl(.72, .04, (0, .425, CZ), PAPER, 'y', 44, bev=.004)
    for k in range(60): a = k * pi / 30; b5 = k % 5 == 0; S.box((.045 if b5 else .014, .006, .12 if b5 else .05), (math.sin(a) * (.62 if b5 else .655), .4, CZ + math.cos(a) * (.62 if b5 else .655)), INK, bev=0, rot=(0, a, 0))
    for k in range(12): a = (k + 1) * pi / 6; S.text(str(k + 1), .15, (math.sin(a) * .48, .4, CZ + math.cos(a) * .48), INK)
    for k in range(5): S.box((.5, .24, .05), (1.62, -.55 + k * .3, .2 + k * .25), PINE, bev=.01)
    [S.box((.05, 1.75, .12), (1.62 + q * .27, .05, .6), GRN, bev=.01, rot=(.69, 0, 0)) for q in (-1, 1)]
mark('clock_centre', JX, JY + .4, CZ); mark('judges_platform', JX, JY, 1.3)
# =============================================================== BANDSTAND
BX, BY = -9.3, 4.72
with S.at(BX, BY, 0):
    S.box((5.0, 2.15, .5), (0, 0, .25), WHITE, bev=.02); S.box((5.1, 2.25, .08), (0, 0, .52), RED, bev=.02); [S.box((.44, .03, .34), (-2.2 + k * .55, -1.085, .25), BLUE if k % 2 else RED, bev=.01) for k in range(9)]
    for a in (-1, 0, 1):
        for b in (-1, 1):
            if a == 0 and b < 0: continue
            S.cyl(.055, 2.75, (a * 2.35, b * .98, 1.9), WHITE, seg=14); S.cyl(.09, .1, (a * 2.35, b * .98, .62), GOLD, seg=14); S.cyl(.09, .08, (a * 2.35, b * .98, 3.2), GOLD, seg=14)
    nx = 20
    for k in range(nx):   # striped canopy with scallops
        a, b = -2.65 + k * 5.3 / nx, -2.65 + (k + 1) * 5.3 / nx; m = CLR if k % 2 else CLW; ap = lambda x, y, z: (x, y, z); ra, rb = max(-1.7, min(1.7, a)), max(-1.7, min(1.7, b))
        S.add([(a, -1.22, 3.3), (b, -1.22, 3.3), (rb, 0, 4.25), (ra, 0, 4.25)], [[0, 1, 2, 3]], m); S.add([(b, 1.22, 3.3), (a, 1.22, 3.3), (ra, 0, 4.25), (rb, 0, 4.25)], [[0, 1, 2, 3]], m)
        P = [(a, 3.3), (a, 3.12)] + [((a + b) / 2 - math.cos(i * pi / 5) * (b - a) / 2, 3.12 - .09 * math.sin(i * pi / 5)) for i in range(1, 5)] + [(b, 3.12), (b, 3.3)]; S.add([(x, -1.225, z) for x, z in P], [list(range(len(P)))], CLW if k % 2 else CLR)
    for q in (-1, 1): S.add([(q * 2.65, -1.22, 3.3), (q * 2.65, 1.22, 3.3), (q * 1.7, 0, 4.25)], [[0, 1, 2] if q > 0 else [1, 0, 2]], CLB); S.box((.03, 2.44, .2), (q * 2.65, 0, 3.22), CLB, bev=0); S.sph(.1, (q * 1.7, 0, 4.32), GOLD, seg=10)
    S.pipe([(-1.7, 0, 4.26), (1.7, 0, 4.26)], .035, GOLD, seg=6); sign(0, -1.27, 3.62, 2.0, .34, 'BRASS BAND', .25, NAVY, YEL, GOLD, .05)
    for x in (-1.75, -.55, .65): S.pipe([(x, -.72, .56), (x, -.72, 1.28)], .014, INK, seg=5); S.box((.3, .02, .22), (x, -.72, 1.34), INK, bev=.004, rot=(.5, 0, 0)); S.box((.26, .01, .19), (x, -.7, 1.352), PAPER, bev=0, rot=(.5, 0, 0))
# =============================================================== PRESS CORNER
CAMX = (11.5, 12.7, 13.9)
sign(12.7, 5.86, 2.25, 2.6, .46, 'PRESS', .36, CREAM, RED, GRN, .06, sp=1.2); [S.box((.08, .08, 2.5), (12.7 + q * 1.38, 5.9, 1.25), GRN, bev=.01) for q in (-1, 1)]
for i, x in enumerate(CAMX):       # box cameras on tripods, aimed at the finish and the podium
    with S.at(x, 4.35 + .25 * (i % 2), 0, rz=[-1.1, -.95, -1.2][i]):
        [S.pipe([(.34 * math.cos(a), .34 * math.sin(a), 0), (.05 * math.cos(a), .05 * math.sin(a), 1.12)], .02, OAKD, seg=6) for a in (pi / 2, pi / 2 + 2.1, pi / 2 - 2.1)]; S.box((.2, .2, .04), (0, 0, 1.13), BRASS, bev=.008)
        S.box((.3, .06, .3), (0, .16, 1.33), OAK, bev=.012); S.box((.26, .06, .26), (0, -.17, 1.33), OAK, bev=.012); [S.box((.235 - .01 * (k % 2) * 2, .036, .235 - .01 * (k % 2) * 2), (0, .115 - k * .036, 1.33), BLACK if k % 2 else mat('bell', '#8a2f2c', 'leather'), bev=0) for k in range(8)]
        S.cyl(.06, .12, (0, -.25, 1.33), BRASS, 'y', 18, bev=.01); S.cyl(.045, .01, (0, -.312, 1.33), GLASS, 'y', 16); hang(lambda u, v: ((u - .5) * (.36 + .1 * v) if True else 0, .21 + .12 * v + .04 * math.sin(u * 9), 1.5 - .62 * v), 8, 6, INK); S.grid(lambda u, v: ((u - .5) * .36, -.02 + v * .23, 1.5 + .012 * math.sin(u * 7)), 5, 3, INK)
S.box((.5, .36, .3), (14.75, 4.5, .15), LIME if False else mat('lea', '#a8612f', 'leather', wear='#d8a06a'), bev=.03); S.box((.4, .3, .22), (14.7, 4.5, .41), GRND, bev=.02); [S.box((.1, .02, .04), (14.75, 4.31, z), BRASS, bev=.005) for z in (.22, .44)]
# ---- ice cream kiosk by the stand's end, planters and tubs along the wall
with S.at(16.2, 4.6, 0, rz=-.35):
    S.box((1.7, 1.1, .95), (0, 0, .475), CREAM, bev=.02); [S.box((.2, .03, .8), (-.75 + k * .3, -.56, .47), FL[5], bev=.006) for k in range(6)]; S.box((1.9, 1.3, .06), (0, 0, .98), OAK, bev=.015); [S.cyl(.03, 1.3, (a * .78, b * .48, 1.6), WHITE, seg=10) for a in (-1, 1) for b in (-1, 1)]
    for k in range(12): a, b = k * math.tau / 12, (k + 1) * math.tau / 12; m = FL[5] if k % 2 else CLW; q = lambda t, R_, z: (R_ * 1.25 * math.cos(t), R_ * math.sin(t), z); S.add([q(a, 1.0, 2.2), q(b, 1.0, 2.2), (0, 0, 2.85)], [[0, 1, 2]], m); S.add([q(a, 1.0, 2.05), q(b, 1.0, 2.05), q(b, 1.0, 2.2), q(a, 1.0, 2.2)], [[0, 1, 2, 3]], m)
    S.text('ICE CREAM', .23, (0, -.59, .62), RED); [(S.lathe([(0, 0), (.055, .16), (0, .16)], (x, -.3, 1.05), PINE, 10), S.sph(.06, (x, -.3, 1.24), m, seg=10)) for x, m in ((-.6, FL[5]), (-.4, FL[2]), (-.2, FL[1]))]; S.cyl(.03, .05, (-.4, -.3, 1.03), BRASS, seg=8)
for x in (-5.6, -1.35, 2.0, 10.4, 14.9): planter(x, 5.72, .9, BLUE if x < 0 else WHITE)
# rope lines with standing spectators, far side and (well away from the cameras) near side
for x0, x1, y in ((-31.2, -13.2, 3.75), (-37.4, -23.4, -4.1)):
    n = round((x1 - x0) / 1.8); X = lambda i: x0 + (x1 - x0) * i / n
    for i in range(n + 1): S.cyl(.045, .92, (X(i), y, .46), WHITE, seg=8); S.sph(.075, (X(i), y, .96), GOLD, seg=8); S.cyl(.12, .05, (X(i), y, .025), NAVY, seg=12)
    for i in range(n): S.pipe([(X(i) + (X(i + 1) - X(i)) * t, y, .86 - .5 * t * (1 - t)) for t in [k / 8 for k in range(9)]], .025, RED, seg=5, fil=0)
# overhead pennants across the track, down by the gate
for x, dx, h, e, sg in ((-21, 2, 8.4, 9.2, 1.3), (-32, 1.6, 11.6, 11.2, 1.0)):
    S.cyl(.07, h, (x, -7.6, h / 2), WHITE, seg=8); S.sph(.15, (x, -7.6, h + .1), GOLD, seg=10); pennants((x, -7.6, h - .1), (x + dx, 10.4, e), sg, 30, .4, .5)
# =============================================================== GATEHOUSE (track runs through the arch), pink granite and limestone
S.group('far')
def lancet(x, z, w, h, y, trim=LIME):
    A = lambda k: [(-w / 2 * k, 0)] + [(w / 2 * k, 0), (w / 2 * k, h * .62)] + [(w / 2 * k * (1 - t ** 1.6), h * .62 + (h * .38 + (k - 1) * .2) * math.sin(t * pi / 2)) for t in (.35, .7)] + [(0, h + (k - 1) * .3)] + [(-w / 2 * k * (1 - t ** 1.6), h * .62 + (h * .38 + (k - 1) * .2) * math.sin(t * pi / 2)) for t in (.7, .35)] + [(-w / 2 * k, h * .62)]
    poly([(x + a, z + b - .0) for a, b in A(1.4)], trim, y - .05); poly([(x + a, z + .08 + b * .96) for a, b in A(1)], GLASS, y - .07); S.box((w * 1.6, .22, .14), (x, y - .06, z - .03), trim, bev=0); S.box((.06, .05, h * .85), (x, y - .08, z + h * .44), trim, bev=0)
def cren(x0, x1, y, z, d=.5, w=.7, h=.75):
    n = max(1, round((x1 - x0) / (w * 1.75))); p = (x1 - x0) / n; sbox(x1 - x0, d + .24, .3, (x0 + x1) / 2, y, z, LIME)
    for i in range(n): sbox(p * .57, d, h, x0 + (i + .5) * p, y, z + .3, STONE, LIME); S.box((p * .57 + .1, d + .1, .1), (x0 + (i + .5) * p, y, z + .3 + h), LIME, bev=0)
def tower(x, y, R_, H):
    drum(R_ + .25, R_ + .1, 0, 1.0, x, y, LIME); drum(R_, R_ * .97, 1.0, H, x, y, STONE); [drum(R_ + .1, R_ + .1, z, z + .22, x, y, LIME) for z in (H * .36, H * .66)]; drum(R_, R_ + .42, H, H + .55, x, y, LIME); drum(R_ + .42, R_ + .42, H + .55, H + 1.2, x, y, STONE, cap=True)
    for k in range(8):
        a = k * pi / 4
        with S.at(x + math.cos(a) * (R_ + .22), y + math.sin(a) * (R_ + .22), H + 1.2, rz=a - pi / 2 + pi): S.box((R_ * .44, .4, .85), (0, 0, .42), LIME if k % 2 else STONE, bev=0)
        for z, h in ((H * .12, 1.7), (H * .44, 1.8), (H * .73, 1.9)):
            if -pi * 1.2 < 0:
                with S.at(x + math.cos(a) * R_ * .915, y + math.sin(a) * R_ * .915, 0, rz=a + pi / 2): lancet(0, z, .55, h, 0)
with S.at(-42, 0, 0, rz=pi / 2):
    AW, SP_, AH = 4.0, 3.4, 11.2; n = 18; arc = [(-AW, 0)] + [(-AW * math.cos(i * pi / n), SP_ + AW * .92 * math.sin(i * pi / n)) for i in range(n + 1)] + [(AW, 0)]
    for y, s_ in ((0, 1), (4, -1)):
        for i in range(1, n + 1):
            a, b = arc[i], arc[i + 1] if i + 1 < len(arc) else arc[-1]
            if a[0] < b[0] - 1e-6: q = [(a[0], y, a[1]), (b[0], y, b[1]), (b[0], y, AH), (a[0], y, AH)]; quad(*(q if s_ > 0 else q[::-1]), STONE, [(p[0], p[2], 0) for p in (q if s_ > 0 else q[::-1])])
    for a, b in zip(arc, arc[1:]): quad((a[0], 0, a[1]), (a[0], 4, a[1]), (b[0], 4, b[1]), (b[0], 0, b[1]), LIME)
    for i in range(1, n + 1):       # voussoirs
        t0, t1 = (i - 1) * pi / n, i * pi / n; P = lambda t, R_: (-(AW + R_) * math.cos(t), SP_ + (AW * .92 + R_) * math.sin(t)); poly([P(t0 + .012, 0), P(t1 - .012, 0), P(t1 - .012, .75 if i % 2 else .95), P(t0 + .012, .75 if i % 2 else .95)], LIME, -.08)
    for q in (-1, 1): [S.box((.85 if k % 2 else .65, .16, .54), (q * (AW + .4), -.03, .3 + k * .56), LIME, bev=0) for k in range(6)]
    S.box((9.4, .2, .3), (0, -.06, 8.55), LIME, bev=0); sign(0, -.12, 9.75, 7.2, 1.5, 'OLYMPIC GAMES', .86, NAVY, WHITE, GOLD, .16); cren(-5, 5, .3, AH); cren(-5, 5, 3.7, AH); flag(0, 1.5, AH, 6.5, FC[0], 3.0, 1.9, .4, .08)
    for q in (-1, 1): tower(q * 6.3, 1.4, 2.0, 14.5); flag(q * 6.3, 1.4, 15.7, 4.2, FC[2 if q > 0 else 1], 2.2, 1.4, q, .06)
    for q in (-1, 1):        # wings
        cx = q * 15; sbox(14, 5, 7.6, cx, 3.2, 0, STONE); S.box((14.1, .3, .5), (cx, .62, .25), LIME, bev=0); S.box((14, .2, .24), (cx, .62, 3.7), LIME, bev=0); cren(cx - 7, cx + 7, .9, 7.6)
        for k in range(6): x = cx - 5.9 + k * 2.36; lancet(x, 1.0, 1.0, 2.2, .7); lancet(x, 4.4, .8, 2.3, .7); k and (sbox(.5, .7, 6.6, x - 1.18, .5, 0, STONE, LIME))
        tower(q * 23.2, 1.8, 1.7, 10); flag(q * 23.2, 1.8, 11.2, 3.6, FC[3 if q > 0 else 4], 1.9, 1.2, q, .06); sg = [(cx - 7, 7.6), (cx + 7, 7.6)]; S.add([(cx - 7, 1.6, 7.6), (cx + 7, 1.6, 7.6), (cx + 7, 4, 10.4), (cx - 7, 4, 10.4)], [[0, 1, 2, 3]], SLATE)
# =============================================================== EXHIBITION PALACES
def dome(x, y, z, R_, m=TURQ, ribs=16, lant=True):
    S.lathe([(R_ * 1.02, 0), (R_ * 1.02, R_ * .1), (R_ * .94, R_ * .14), (R_ * .94, R_ * .6), (R_ * 1.05, R_ * .64), (R_ * 1.05, R_ * .74)], (x, y, z), STUC, 32); [S.cyl(R_ * .06, R_ * .46, (x + R_ * .98 * math.cos(a), y + R_ * .98 * math.sin(a), z + R_ * .37), WHITE, seg=6, bev=0) for a in [k * math.tau / ribs for k in range(ribs)]]
    [S.box((R_ * .16, R_ * .04, R_ * .34), (x + R_ * .95 * math.cos(a), y + R_ * .95 * math.sin(a), z + R_ * .36), GLASS, bev=0, rot=(0, 0, a + pi / 2)) for a in [(k + .5) * math.tau / ribs for k in range(ribs)]]
    zd = z + R_ * .74; S.lathe([(R_ * math.cos(a), R_ * 1.08 * math.sin(a)) for a in [i * 1.42 / 9 for i in range(10)]], (x, y, zd), m, 32); [S.pipe([(x + R_ * 1.01 * math.cos(e) * math.cos(a), y + R_ * 1.01 * math.cos(e) * math.sin(a), zd + R_ * 1.09 * math.sin(e)) for e in [i * 1.42 / 7 for i in range(8)]], R_ * .028, GOLD, seg=4, fil=0) for a in [k * math.tau / ribs for k in range(ribs)]]
    zl = zd + R_ * 1.05; S.cyl(R_ * .2, R_ * .3, (x, y, zl + R_ * .15), STUC, seg=12, bev=0); S.lathe([(R_ * .24, 0), (R_ * .16, R_ * .16), (R_ * .03, R_ * .24), (R_ * .015, R_ * .6), (0, R_ * .6)], (x, y, zl + R_ * .3), GOLD, 12); return zl + R_ * .9
def palace(lo=0):
    W, H = 26, 8.6; S.box((2 * W, 8, H), (0, 5, H / 2), STUC, bev=0); [S.box((2 * W + 3 - k * .8, 1.2, .28), (0, -.8 + k * .5, .14 + k * .28), LIME, bev=0) for k in range(4)]
    for k in range(27):
        x = -W + 1 + k * 1.92
        if abs(x) > 6.6: S.cyl(.34, 5.6, (x, .4, 4.0), WHITE, seg=10, r2=.29, bev=0); S.box((.95, .95, .28), (x, .4, 6.9), GOLD, bev=0); S.box((.9, .9, .3), (x, .4, 1.25), WHITE, bev=0); k < 26 and poly([(x + .96 + a * .55, b) for a, b in [(-1, 1.4), (1, 1.4), (1, 4.6)] + [(math.cos(t), 4.6 + .55 * math.sin(t)) for t in (.8, 1.57, 2.34)] + [(-1, 4.6)]], GLASS, .97)
    for q in (-1, 1): cx = q * (W / 2 + 3.3); S.box((W - 6.4, 1.8, 1.1), (cx, .7, 7.6), STUC, bev=0); S.box((W - 6.2, 2.1, .3), (cx, .7, 8.3), LIME, bev=0); [S.box((.28, .3, .9), (cx - (W - 7) / 2 + k * (W - 7) / 22, .3, 8.9), WHITE, bev=0) for k in range(23)]; S.box((W - 6.4, .4, .2), (cx, .3, 9.4), LIME, bev=0); [flag(q * x, .8, 9.4, 3.2, FC[(i + (q > 0)) % 6], 1.7, 1.1, x, .05) for i, x in enumerate((9.5, 14.5, 19.5))]
    S.box((13, 4, 11.5), (0, 1.8, 5.75), STUC, bev=0); S.box((13.8, 5, .4), (0, 1.6, 11.6), LIME, bev=0); S.prism([(-6.9, 11.8), (6.9, 11.8), (0, 14.8)], -.9, 3, STUC); S.prism([(-5.4, 12.1), (5.4, 12.1), (0, 14.3)], -1.0, -.9, BLUE); S.cyl(.75, .2, (0, -1.0, 12.95), GOLD, 'y', 20)
    for q in (-1, 1): S.pipe([(q * 7.1, -1, 11.85), (0, -1, 14.95)], .16, GOLD, seg=5)
    for x in (-5.6, -3.5, 3.5, 5.6): S.cyl(.48, 9, (x, -.75, 5.7), WHITE, seg=12, r2=.4, bev=0); S.box((1.3, 1.3, .5), (x, -.75, 10.4), GOLD, bev=0); S.box((1.2, 1.2, .5), (x, -.75, 1.2), WHITE, bev=0)
    poly([(a, b) for a, b in [(-2.2, 1.2), (2.2, 1.2), (2.2, 6)] + [(2.2 * math.cos(t), 6 + 2.2 * math.sin(t)) for t in [i * pi / 8 for i in range(1, 8)]] + [(-2.2, 6)]], NAVY, -.25); [S.box((.14, .1, 6.6), (x, -.3, 4.5), GOLD, bev=0) for x in (-.75, .75)]
    zt_ = dome(0, 5, 12.0, 6.2); flag(0, 5, zt_ - 1.5, 5, FC[0], 3.4, 2.1, 0, .1)
    for q in (-1, 1): S.box((7, 7, 11), (q * (W - 1), 4, 5.5), STUC, bev=0); S.box((7.6, 7.6, .4), (q * (W - 1), 4, 11), LIME, bev=0); [S.box((.7, .2, 9.6), (q * (W - 1) + a, .45, 5.4), WHITE, bev=0) for a in (-2.9, -1.2, 1.2, 2.9)]; poly([(q * (W - 1) + a, b) for a, b in [(-.85, 1.4), (.85, 1.4), (.85, 7), (.6, 7.8), (0, 8.2), (-.6, 7.8), (-.85, 7)]], GLASS, .47); z = dome(q * (W - 1), 4, 11.2, 2.9, TURQ, 10); flag(q * (W - 1), 4, z - .8, 3, FC[4], 2, 1.3, q, .06)
with S.at(56, 1, -.02, rz=-pi / 2): palace()
with S.at(12, 47, 0, sc=1.45): palace()
# observation wheel behind the stand
with S.at(-17, 46, 0):
    HZ, WR = 21, 16
    for q in (-1, 1): [S.pipe([(a * 8, q * 2.2, 0), (0, q * 1.5, HZ)], .35, WHITE, seg=6) for a in (-1, 1)]; [S.pipe([((WR - d) * math.cos(a), q * 1.1, HZ + (WR - d) * math.sin(a)) for a in [k * math.tau / 36 for k in range(36)]], .14, RED if d == 0 else WHITE, closed=True, seg=5, fil=0) for d in (0, 1.6)]
    S.cyl(.9, 4.2, (0, 0, HZ), GOLD, 'y', 16)
    for k in range(18):
        a = k * math.tau / 18; c, s_ = math.cos(a), math.sin(a); [S.pipe([(0, q * 1.1, HZ), (WR * c, q * 1.1, HZ + WR * s_)], .05, WHITE, seg=4) for q in (-1, 1)]; m = [RED, YEL, BLUE][k % 3]
        with S.at((WR + .2) * c, 0, HZ + (WR + .2) * s_ - 1.1): S.box((1.9, 2.0, 1.5), (0, 0, 0), m, bev=.1); S.box((1.92, 2.05, .55), (0, 0, .2), GLASS, bev=0); S.box((2.1, 2.2, .16), (0, 0, .82), CREAM, bev=.04); S.box((.1, 2.4, .5), (0, 0, 1.0), GOLD, bev=0)
# =============================================================== TREES, tents, far fence
def tree(x, y, h, R_, lod=1):
    S.pipe([(x, y, -.1), (x + J(.1), y, h * .5), (x + J(.3), y, h * .75)], .17 * R_ / 1.6, OAKD, seg=7); C = [(0, 0, h * .72, R_)] + [(R_ * .62 * math.cos(a), R_ * .62 * math.sin(a), h * .6 + J(.2), R_ * .68) for a in [k * math.tau / 5 + J(.3) for k in range(5)]] + [(J(.4), J(.4), h * .72 + R_ * .62, R_ * .62)]
    for cx, cy, cz, q in C:
        for k in range(int(64 * lod * (q / 1.4) ** 1.0)):     # leafy clumps, light on top, dark below
            t = r.uniform(-1, 1); a = r.uniform(0, math.tau); e = math.sqrt(1 - t * t); n = Vector((e * math.cos(a), e * math.sin(a), t)); p = Vector((x + cx, y + cy, cz)) + n * q * r.uniform(.85, 1.05); u = n.cross(Vector((J(1), J(1), 1.2))).normalized(); v = n.cross(u); w = q * r.uniform(.16, .26); m = LEAFL if t > .35 else LEAF if t > -.35 else LEAFD
            S.add([p + n * .04 * q + (u * math.cos(i * math.tau / 6) + v * math.sin(i * math.tau / 6)) * w * (1 if i % 2 else .72) - n * .0 for i in range(6)], [list(range(6))], m)
        S.sph(q * .93, (x + cx, y + cy, cz), LEAF if cz > h * .65 else LEAFD, seg=10)
for x, y, h, q in ((-39, -26, 6.5, 2.4), (-39.5, -31, 7, 2.6), (-39, 27, 7.5, 2.7), (-52, -7.5, 5.6, 2.1), (-52, 7.5, 5.8, 2.1), (-61, -7.5, 6, 2.2), (-61, 7.5, 6, 2.2), (-70, -7, 6.4, 2.3), (-70, 7, 6.2, 2.3), (-80, 5.5, 6.4, 2.5), (-81, 0, 6, 2.5), (-80, -5.5, 6.4, 2.5), (-32, -20, 6, 2.2), (-24, -23, 6, 2.2), (-15, -24, 6.5, 2.4), (-5, -25, 6, 2.2), (6, -25, 6.5, 2.4), (30, 8, 5.5, 2.0), (36, 11, 6, 2.2), (43, 14, 6.5, 2.4), (40, -9, 5.5, 2.0), (46, -17, 6, 2.2), (43, -26, 6.5, 2.4), (20, 21, 7, 2.6)): tree(x, y, h, q, 1.0)
def tent(x, y, w, h, m1, m2, n=10):
    P = lambda k, R_, z: (x + R_ * math.cos(k * math.tau / n), y + R_ * math.sin(k * math.tau / n), z)
    for k in range(n): m = m1 if k % 2 else m2; S.add([P(k, w, h * .5), P(k + 1, w, h * .5), P(k + 1, w * .45, h * .78), P(k, w * .45, h * .78)], [[0, 1, 2, 3]], m); S.add([P(k, w * .45, h * .78), P(k + 1, w * .45, h * .78), (x, y, h * 1.05)], [[0, 1, 2]], m); S.add([P(k, w * .95, 0), P(k + 1, w * .95, 0), P(k + 1, w * .95, h * .5), P(k, w * .95, h * .5)], [[0, 1, 2, 3]], m); S.add([P(k, w * 1.03, h * .43), P(k + .5, w * 1.03, h * .39), P(k + 1, w * 1.03, h * .43), P(k + 1, w, h * .505), P(k, w, h * .505)], [[0, 1, 2, 3, 4]], m2 if k % 2 else m1)
    flag(x, y, h * 1.02, 1.3, FC[int(abs(x)) % 6], .9, .5, x, .03)
tent(26, 5.6, 2.3, 4.2, CLB, CLW); tent(33, 1.4, 2.1, 4, CLR, CLW); tent(37.5, -5.0, 1.9, 3.6, CLY, CLW); tent(-31, -12.5, 2.2, 4.2, CLR, CLW); tent(-33.5, -17.5, 2, 4, CLB, CLW)
for x0, x1, y in ((-37, 14, -19),):
    n = round((x1 - x0) / 1.7)
    for i in range(n): c = x0 + (i + .5) * 1.7; [S.box((1.7, .05, .1), (c, y, z), WHITE, bev=0) for z in (.35, .8)]; [S.box((.13, .04, 1.05), (c - .7 + k * .28, y + .05, .52), WHITE, bev=0) for k in range(6)]
for k in range(16): a = pi / 2 - k * 3.0 / 16; x, y = BC[0] + 18.6 * math.cos(a), BC[1] + 18.6 * math.sin(a); S.cyl(.05, .95, (x, y, .47), WHITE, seg=6); b = pi / 2 - (k + 1) * 3.0 / 16; S.pipe([(x, y, .85), (BC[0] + 18.6 * math.cos(b), BC[1] + 18.6 * math.sin(b), .85)], .035, WHITE, seg=5)
# =============================================================== THE CROWD (atlas e / f): pearly round heads, dot eyes, 1904 clothes and hats
HEADS = [mat('hd%d' % i, c, var=.012, grime=.12) for i, c in enumerate(['#fbf7f1', '#f8f2f2', '#fff6ea'])]
CM = [mat('cm%d' % i, c, 'cloth', grime=.3, var=.035) for i, c in enumerate(['#3d4a78', '#7a4a34', '#4f6f5c', '#8a8794', '#c9a26a', '#5a3f5e', '#2f6f8c', '#a8433a', '#dcc79c', '#46506a'])]          # men's suits
CF = [mat('cf%d' % i, c, 'cloth', grime=.3, var=.035) for i, c in enumerate(['#fff8ea', '#f7b9c6', '#8ccbe6', '#f3c94e', '#e8574a', '#a7d49a', '#c9a4e0', '#fff8ea', '#2f8f8a', '#f29a5c'])]          # women's dresses
HR = [mat('hr%d' % i, c, 'flat', grime=.2) for i, c in enumerate(['#2c211f', '#5a3420', '#a8622c', '#e0b050', '#c9c6c8', '#a8482a'])]
STRAW = mat('straw', '#f6d98c', 'cloth', grime=.2, var=.05); BWL = [mat('bw%d' % i, c, 'cloth', grime=.2, var=.03) for i, c in enumerate(['#2b2a33', '#5a4032', '#6f7280'])]; HT = [mat('ht%d' % i, c, 'cloth', grime=.2, var=.03) for i, c in enumerate(['#f7efe0', '#e9546a', '#4a86c8', '#f2b93c', '#3f9a78', '#8c5ab0', '#f7efe0'])]
TROU = [mat('tr%d' % i, c, 'cloth', grime=.2) for i, c in enumerate(['#3a3d50', '#5a4a40', '#8a8794', '#c4ab80'])]; TONG = mat('tong', '#e0574f', 'flat', grime=0); BAND = mat('band', '#23479c', 'cloth', grime=.25)
hx, hy, hz = .255, .17, .24
def boater(x, y, z, seg, rx=-.1, band=None, sc=1):
    with S.at(x, y, z, rx=rx, sc=sc): S.lathe([(0, -.008), (.31, -.008), (.315, .008), (.215, .012), (.205, .125), (.19, .135), (0, .135)], (0, 0, 0), STRAW, seg + 2, sc=(1, .86, 1)); S.lathe([(.2185, .014), (.2135, .07)], (0, 0, 0), band or r.choice([CLR, CLB, INK, CLG]), seg + 2, sc=(1.0, .86, 1))
def parasol(x, y, z, m1, m2, R_=.5):
    S.pipe([(x, y, z - .75), (x, y, z + .3)], .011, OAKD, seg=4); n = 10
    for k in range(n): a, b = k * math.tau / n, (k + 1) * math.tau / n; m = m1 if k % 2 else m2; P = lambda t, q, h: (x + R_ * q * math.cos(t), y + R_ * q * math.sin(t), z + h); S.add([P(a, 1, 0), P(b, 1, 0), P(b, .6, .17), P(a, .6, .17)], [[0, 1, 2, 3]], m); S.add([P(a, .6, .17), P(b, .6, .17), (x, y, z + .27)], [[0, 1, 2]], m)
def person(lod, stand=0, pose=None, coat=None, hat=None, face=None, legs=True, fem=None, ground=False, kid=1):
    """seated person, feet on z 0, looks along -y; stand = extra height of a standing one; returns mouth height"""
    seg = [15, 11, 8][lod]; fem = (r.random() < .45) if fem is None else fem; co = coat or r.choice(CF if fem else CM); sc_ = r.choice([CLR, CLB, CLY, CLG, CLW]); hd = r.choice(HEADS); hr = r.choice(HR); z = 1.24 + J(.035) + stand; tilt = J(.1); ps = [6, 5, 4][lod]
    sh = z - .3; b0 = .36 + stand * .85; w = r.uniform(.185, .215)
    S.lathe([(w * .8, b0 - .1), (w * (.8 if fem else 1.06), b0 + .1), (w * 1.0, b0 + .28), (w * .9, sh - .06), (w * .55, sh + .04), (.07, sh + .1)], (0, .06, 0), co, [12, 8, 6][lod], sc=(1, .78, 1))
    if legs:
        tm = r.choice(TROU) if hat != 'bandcap' else CLW
        if stand and fem: S.lathe([(.27, .02), (.25, .12), (w * .85, b0 + .1)], (0, .06, 0), co if r.random() < .6 else r.choice([CLB, TROU[0], CF[8], TROU[3]]), [14, 9, 7][lod], sc=(1, .85, 1))
        else:
            for q in (-1, 1):
                if stand: S.pipe([(q * .09, .06, b0 + .05), (q * .1, .05, .04)], .06, tm, seg=ps); S.box((.1, .22, .08), (q * .1, .0, .04), INK, bev=.02 if lod == 0 else 0, seg=1)
                elif not fem: S.pipe([(q * .1, .02, .46), (q * .12, -.3, .5), (q * .12, -.32, .02)], .068, tm, seg=ps, fil=.08, arc=2)
            if fem and not stand: S.pipe([(0, .0, .47), (0, -.27, .5), (0, -.3, .05)], .17, co, seg=ps + 1, fil=.12, arc=2)
    with S.at(0, 0, z, ry=tilt, rx=J(.05)):
        S.sph(1, (0, 0, 0), hd, sc=(hx, hy, hz), seg=[18, 13, 10][lod])
        def on(x, zz, o=.006): return (x, -hy * math.sqrt(max(.05, 1 - (x / hx) ** 2 - (zz / hz) ** 2)) - o, zz)
        def blob(x, zz, a, b, m, n=[10, 8, 6][lod], o=.006): S.add([on(x + a * math.cos(i * math.tau / n), zz + b * math.sin(i * math.tau / n), o) for i in range(n)], [list(range(n))], m)
        gx = J(.03); e = 1 if lod < 2 else 1.25
        for q in (-1, 1): blob(gx + q * .078, .0, .021 * e, .029 * e, INK)
        f = face or r.choice(['smile', 'smile', 'shout', 'shout', 'o', 'smile', 'shout']); tash = not fem and r.random() < .42 and f != 'play'
        if f == 'smile' or f == 'flat':
            n = 5 if lod < 2 else 3; k = .035 if f == 'smile' else .004; ww = .055; V = [on(gx + ww * (2 * i / n - 1), -.108 + k * (2 * i / n - 1) ** 2 + o) for i in range(n + 1) for o in (-.007 * e, .007 * e)]; S.add(V, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(n)], INK)
        elif f == 'o': blob(gx, -.115, .024, .03, INK)
        elif f == 'shout': blob(gx, -.115, .055, .046, INK); blob(gx, -.135, .032, .018, TONG, o=.011)
        if tash: [S.add([on(gx + q * a, b, .013) for a, b in ((0, -.052), (.045, -.05), (.085, -.066), (.1, -.05), (.07, -.085), (.02, -.075))][::(1 if q < 0 else -1)], [[0, 1, 2, 3, 4, 5]], hr if hr is not HR[3] else HR[2]) for q in (-1, 1)]
        if fem and lod < 2: [blob(gx + q * .125, -.06, .028, .02, FL[5]) for q in (-1, 1)]
        if lod == 0:
            bt = J(.25)
            for q in (-1, 1): P = [on(gx + q * (.05 + .05 * t), .066 + .012 * math.sin(pi * t) + q * bt * .03 + dz) for t in (0, .5, 1) for dz in (0, .012)]; S.add(P, [[0, 2, 3, 1], [2, 4, 5, 3]], hr if hr is not HR[4] else INK)
        S.lathe([(math.cos(a), math.sin(a)) for a in [i * pi / 2 / 4 for i in range(5)]], (0, .012, .035), hr, seg, rot=(-.42, 0, 0), sc=(hx * 1.06, hy * 1.166, hz * .93))
        h = hat or r.choice(['flower', 'flower', 'flower', 'flower', 'boater', 'bow', 'none', 'bonnet'] if fem else ['boater', 'boater', 'boater', 'boater', 'bowler', 'bowler', 'cap', 'top', 'none']); hm = r.choice(HT)
        if fem: S.sph(1, (0, .06, .2), hr, sc=(.13, .12, .1), seg=[10, 8, 6][lod]); [S.sph(1, (q * hx * .93, .05, -.03), hr, sc=(.06, .09, .12), seg=[8, 6, 6][lod]) for q in (-1, 1)]
        if h == 'boater': boater(0, .01, .16, seg)
        elif h == 'bowler':
            m = r.choice(BWL)
            with S.at(0, .01, .13, rx=-.1): S.lathe([(0, -.01), (.27, -.01), (.3, .02), (.3, .035), (.225, .02), (.225, .09), (.19, .17), (.1, .215), (0, .225)], (0, 0, 0), m, seg + 2, sc=(1, .82, 1)); lod < 2 and S.lathe([(.23, .022), (.23, .055)], (0, 0, 0), INK if m is not BWL[0] else CLW, seg + 2, sc=(1, .82, 1))
        elif h == 'top':
            with S.at(0, .01, .13, rx=-.1): S.lathe([(0, -.01), (.29, -.01), (.3, .015), (.21, .02), (.195, .2), (.215, .36), (.2, .37), (0, .37)], (0, 0, 0), BWL[0], seg + 2, sc=(1, .84, 1)); S.lathe([(.216, .022), (.211, .08)], (0, 0, 0), CLR if r.random() < .4 else BWL[2], seg + 2, sc=(1, .84, 1))
        elif h == 'cap': m = r.choice([BWL[1], CM[4], CM[3], CM[6]]); S.lathe([(1.0, 0), (1.08, .05), (.97, .11), (.5, .15), (0, .16)], (0, .02, .1), m, seg, sc=(.265, .23, 1), rot=(-.1, 0, 0)); S.lathe([(0, .0), (1, -.01), (1, .012), (0, .02)], (0, -.12, .1), m, seg, sc=(.17, .12, 1), rot=(.18, 0, 0))
        elif h == 'bandcap': S.lathe([(.98, 0), (.98, .07), (1.12, .13), (1.05, .16), (0, .17)], (0, .02, .1), BAND, seg, sc=(.262, .215, 1), rot=(-.08, 0, 0)); S.lathe([(.995, .015), (.995, .055)], (0, .02, .1), GOLD, seg, sc=(.262, .215, 1), rot=(-.08, 0, 0)); S.lathe([(0, .0), (1, -.01), (1, .012), (0, .02)], (0, -.13, .115), INK, seg, sc=(.17, .1, 1), rot=(.25, 0, 0)); S.sph(.03, (0, -.21, .2), GOLD, seg=6)
        elif h == 'flower':
            with S.at(0, .02, .16, rx=-.14, ry=J(.12)):
                S.lathe([(0, -.012), (.39, -.012), (.415, .012), (.39, .022), (.2, .028), (.19, .1), (.14, .14), (0, .145)], (0, 0, 0), hm, seg + 3, sc=(1, .8, 1)); S.lathe([(.206, .03), (.2, .065)], (0, 0, 0), sc_, seg + 2, sc=(1, .8, 1)); c1, c2 = r.sample(FL, 2); n = [7, 5, 4][lod]
                for k in range(n): a = -pi / 2 + (k - (n - 1) / 2) * .5; S.sph(.06 if k % 2 else .075, (.23 * math.cos(a), .2 * math.sin(a), .07), c1 if k % 2 else c2, seg=[8, 6, 5][lod], sc=(1, 1, .8))
                if r.random() < .45: s_ = r.choice((-1, 1)); S.pipe([(s_ * .17, .02, .06), (s_ * .26, .06, .3), (s_ * .44, .1, .34)], .045 if lod < 2 else .05, r.choice([CLW, FL[0], CLY]), seg=5, fil=.16, arc=3)
        elif h == 'bonnet': S.lathe([(math.cos(a), math.sin(a)) for a in [-.8 + i * (pi / 2 + .8) / 6 for i in range(7)]], (0, .07, .03), hm, seg, rot=(-.3, 0, 0), sc=(hx * 1.14, hy * 1.25, hz * 1.12)); S.pipe([(math.cos(a) * .29, -.09, .03 + math.sin(a) * .27) for a in [-.5 + i * (pi + 1) / 8 for i in range(9)]], .035, CLW, seg=5, fil=0)
        elif h == 'bow': [S.add([(0, -.06, .25), (q * .2, -.08, .37), (q * .23, -.05, .22)], [[0, 1, 2] if q < 0 else [0, 2, 1]], hm) for q in (-1, 1)]; S.sph(.04, (0, -.07, .26), hm, seg=6)
    # neck wear and buttons
    if hat == 'bandcap': [S.box((.2 - .02 * k, .012, .022), (0, -.142 - .008 * k, sh - .1 - .075 * k), GOLD, bev=0) for k in range(4)]; [S.box((.1, .16, .035), (q * w * .8, .05, sh + .02), GOLD, bev=0) for q in (-1, 1)]
    elif fem: S.lathe([(.1, -.03), (.135, .0), (.125, .05), (.09, .08)], (0, .03, sh + .03), CLW if co not in (CF[0], CF[7]) else sc_, seg, sc=(1, .85, 1)); S.box((.09, .02, .05), (0, -.1, sh + .02), sc_, bev=0); lod < 2 and S.lathe([(w * .84, b0 + .1), (w * .86, b0 + .15)], (0, .06, 0), sc_, 10, sc=(1.03, .8, 1))
    else: S.prism([(-.08, sh + .05), (0, sh - .2), (.08, sh + .05)], -.155, -.09, CLW); lod < 2 and S.box((.04, .012, .18), (0, -.16, sh - .06), sc_, bev=0, rot=(-.1, 0, 0)); [S.box((.075, .03, .035), (q * .035, -.155, sh + .04), sc_, bev=0) for q in (-1, 1)]
    if lod == 0 and not fem and hat != 'bandcap': [S.sph(.013, (0, -.165 - .004 * k, sh - .24 - k * .075), GOLD, seg=6) for k in range(2)]
    # arms
    p = pose or r.choice(['lap', 'clap', 'cup', 'up', 'up', 'flag', 'flag', 'shout', 'one', 'wave', 'wave', 'hanky'])
    A = lambda q, e, h_: (S.pipe([(q * w * .8, .05, sh - .03), e, h_], .042, co, seg=ps, fil=.07, arc=2), S.sph(.045, h_, hd, seg=[8, 6, 4][lod]))
    if p == 'up': [A(q, (q * .36, .0, sh + .05), (q * .36 + J(.05), -.03, sh + .46 + J(.06))) for q in (-1, 1)]
    elif p == 'clap': [A(q, (q * .29, -.1, sh - .28), (q * .035, -.3, sh - .1)) for q in (-1, 1)]
    elif p == 'shout': [A(q, (q * .36, -.12, sh - .15), (q * .15, -.24, sh + .11)) for q in (-1, 1)]
    elif p == 'horn': [A(q, (q * .3, -.16, sh - .12), (q * .05, -.42 - .06 * q, sh + .16)) for q in (-1, 1)]
    elif p == 'tuba': A(-1, (-.3, -.1, sh - .28), (-.12, -.34, sh - .22)); A(1, (.32, -.1, sh - .2), (.2, -.32, sh - .02))
    elif p == 'drum': A(-1, (-.36, -.1, sh - .24), (-.4, -.36, sh - .3)); A(1, (.38, -.08, sh - .1), (.42, -.34, sh + .04))
    elif p == 'none': pass
    else:
        A(-1, (-.29, -.03, sh - .3), (-.1, -.27, sh - .36))
        if p == 'lap': A(1, (.29, -.03, sh - .3), (.1, -.27, sh - .36))
        elif p == 'one': A(1, (.37, .0, sh + .02), (.4, -.05, sh + .4))
        elif p == 'cup': A(1, (.3, -.08, sh - .28), (.14, -.3, sh - .12)); S.lathe([(0, 0), (.04, .12), (0, .12)], (.14, -.33, sh - .14), PINE, 8); S.sph(.05, (.14, -.33, sh), FL[r.randrange(6)], seg=6)
        elif p == 'wave': A(1, (.37, .0, sh + .04), (.42, -.05, sh + .46)); boater(.44 + J(.03), -.07, sh + .52, max(seg - 3, 9), rx=.5 + J(.3), sc=.85)
        elif p == 'hanky': A(1, (.36, .0, sh + .02), (.38, -.05, sh + .42)); S.add([(.38, -.08, sh + .46), (.6, -.1, sh + .62), (.66, -.12, sh + .44), (.52, -.1, sh + .34)], [[0, 3, 2, 1]], CLW)
        elif p == 'parasol': A(1, (.3, -.06, sh - .2), (.24, -.16, sh + .06)); parasol(.24, -.16, sh + .75, *r.choice([(CLW, FL[5]), (CLY, CLW), (CLR, CLW), (CLB, CLW), (CLG, CLW)]))
        elif p == 'flag': fx = .38 + J(.04); A(1, (.36, .0, sh + .0), (fx, -.06, sh + .34)); S.pipe([(fx, -.06, sh + .2), (fx + .03, -.07, sh + .85)], .011, OAKD, seg=4); cc = r.choice(FC); [S.add([(fx + .03, -.07, sh + .84 - .1 * j), (fx + .03, -.07, sh + .74 - .1 * j), (fx + .4, -.09, sh + .7 - .1 * j), (fx + .4, -.09, sh + .8 - .1 * j)], [[0, 1, 2, 3]], cc[j % len(cc)]) for j in range(3)]
    return z - .105
CN = [0, 0, 0]; tgt = lambda x: Vector((max(-6, min(7, x * .35 + 1)), 0))
def lodof(x, y, z): h = hot(x, y, z + 1); return 0 if h < 5.6 else 1 if h < 10.5 else 2
def crowd(x, y, z, k, base=0, blend=.6, **kw):
    lod = lodof(x, y, z); t = (tgt(x) - Vector((x, y))).normalized(); v = Vector((0, -1 if base == 0 else 1)).lerp(t, blend).normalized(); a = math.atan2(v.x, -v.y); S.group('ef'[k % 2]); CN[lod] += 1
    with S.at(x, y, z, rz=a + J(.1), sc=kw.pop('sc', 1)): person(lod, **kw)
SP = .72
for i in range(NR):
    x = X0 + .45 + SP * .5 * (i % 2); k = 0
    while x < X1 - .35:
        if min(abs(x - a) for a in AIS) > .86 and r.random() < .97 and not (i in (0,) and min(abs(x - p) for p in PX) < 0):
            st = r.random() < (.34 if i > 1 else .12); po = 'parasol' if r.random() < .035 and i < 9 else None; crowd(x + J(.03), yt(i) + .46 + J(.02), zt(i), i + k, **({'stand': .4} if st else {}), **({'pose': po, 'fem': True} if po else {}))
        x += SP; k += 1
for x0, x1, ys, b in ((-31, -13.4, (4.25, 5.0, 5.7), 0), (-37.2, -23.6, (-4.7, -5.5, -6.3), 1)):      # standing behind the ropes
    for j, y in enumerate(ys):
        x = x0 + .36 * (j % 2); k = 0
        while x < x1: kid = r.random() < .12 and j == 0; crowd(x + J(.05), y + J(.06), 0, j + k, base=b, stand=.42, sc=.72 if kid else 1, **({'pose': 'parasol', 'fem': True} if r.random() < .05 and j else {})); x += .74; k += 1
def solo(x, y, z, g, turn=0, **kw):
    S.group(g); CN[0] += 1
    with S.at(x, y, z, rz=turn): return person(0, **kw)
solo(JX - .55, JY - .2, 1.3, 'e', .25, stand=.4, hat='top', coat=BWL[0], pose='one', face='shout', fem=False); solo(JX + .55, JY - .15, 1.3, 'f', .3, stand=.4, hat='bowler', coat=CM[4], pose='clap', face='smile', fem=False)      # judges
for x, kw, g in ((12.1, dict(hat='bowler', coat=CM[7], pose='shout'), 'e'), (13.3, dict(hat='cap', coat=CM[6], pose='one'), 'f'), (14.45, dict(hat='boater', coat=CM[8], pose='clap'), 'e')): solo(x, 5.15, 0, g, -.7, stand=.42, fem=False, **kw)      # newspaper men
solo(16.3, 5.0, 0, 'f', -.4, stand=.42, hat='boater', coat=CLW, pose='one', face='smile', fem=False)
def inst(kind):      # brass, player looks along -y, mouth at z 1.555
    M_ = 1.55
    if kind == 'cornet': S.pipe([(0, -.17, M_), (0, -.62, M_ + .05)], .016, BRASS, seg=8); S.pipe([(0, -.3, M_ + .01), (0, -.33, M_ - .1), (0, -.5, M_ - .08), (0, -.5, M_ + .03)], .015, BRASS, seg=6, fil=.04); S.lathe([(.016, 0), (.03, .1), (.06, .17), (.115, .22), (.115, .225), (.05, .17), (0, .1)], (0, -.6, M_ + .05), BRASS, 18, rot=(pi / 2 - .1, 0, 0)); [S.cyl(.013, .09, (0, -.38 - .04 * k, M_ + .06), WHITE, seg=6) for k in range(3)]
    if kind == 'trombone': [S.pipe([(q * .045 - .02, -.17, M_ - .01), (q * .045 - .02, -1.0, M_ - .16)], .013, BRASS, seg=6) for q in (-1, 1)]; S.pipe([(-.065, -1.0, M_ - .16), (-.02, -1.05, M_ - .17), (.025, -1.0, M_ - .16)], .013, BRASS, seg=6, fil=.03); S.pipe([(.09, .12, M_ + .06), (.09, -.5, M_ + .1)], .018, BRASS, seg=8); S.lathe([(.018, 0), (.035, .12), (.07, .2), (.14, .26), (.14, .265), (.06, .2), (0, .12)], (.09, -.48, M_ + .1), BRASS, 18, rot=(pi / 2 - .1, 0, 0)); S.pipe([(.025, -.2, M_ - .01), (.09, -.2, M_ + .08)], .012, BRASS, seg=5)
    if kind == 'tuba': S.pipe([(.17, -.24, .86), (-.2, -.24, .86), (-.2, -.24, 1.36), (.17, -.24, 1.36), (.17, -.24, .95), (-.06, -.26, .95), (-.06, -.26, 1.28)], .05, BRASS, seg=10, fil=.12); S.pipe([(0, -.18, M_), (-.02, -.28, M_ - .1), (-.06, -.28, 1.28)], .02, BRASS, seg=6, fil=.05); S.lathe([(.05, 0), (.07, .3), (.11, .52), (.2, .7), (.31, .78), (.31, .79), (.18, .68), (.05, .5), (0, .4)], (.27, -.2, 1.1), BRASS, 24, rot=(.22, .12, 0)); S.pipe([(.17, -.24, .9), (.27, -.22, .98), (.27, -.2, 1.12)], .05, BRASS, seg=10, fil=.06); [S.cyl(.02, .14, (-.13 + .06 * k, -.31, 1.14), WHITE, seg=8) for k in range(3)]
    if kind == 'drum':
        with S.at(0, -.42, 1.0): S.cyl(.4, .34, (0, 0, 0), RED, 'x', 28, bev=.01); [S.cyl(.415, .05, (q * .16, 0, 0), CREAM, 'x', 28, bev=.01) for q in (-1, 1)]; [S.cyl(.375, .012, (q * .186, 0, 0), PAPER, 'x', 28, bev=0) for q in (-1, 1)]; [S.pipe([((-.15 if k % 2 else .15), .407 * math.cos(a), .407 * math.sin(a)), ((.15 if k % 2 else -.15), .407 * math.cos(a + .39), .407 * math.sin(a + .39))], .008, CLW, seg=4) for k, a in enumerate([k * math.tau / 16 for k in range(16)])]
        for q, z in ((-1, 1.05), (1, 1.4)): S.pipe([(q * .41, -.34, z), (q * .27, -.5, z - .06)], .011, OAK, seg=5); S.sph(.05, (q * .27, -.5, z - .06), CLW, seg=8)
for i, (x, kind, po) in enumerate(((-1.75, 'drum', 'drum'), (-.92, 'tuba', 'tuba'), (0.0, 'trombone', 'horn'), (.9, 'cornet', 'horn'), (1.75, 'tuba', 'tuba'))):
    S.group('ef'[i % 2]); CN[0] += 1
    with S.at(BX + x, BY + (.3 if i % 2 == 0 else .18), .56, rz=[.25, .12, .1, -.0, -.15][i]): person(0, stand=.42, hat='bandcap', coat=BAND, pose=po, face='play' if kind != 'drum' else 'smile', fem=False); inst(kind)
print('CROWD', CN); print('MARKS', MARKS)
# =============================================================== LIGHT: warm sun from the upper left front, blue sky
world('#a9cdfa', .95)
SUN = Vector((-.42, -.72, .92)).normalized(); sl = bpy.data.lights.new('sun', 'SUN'); sl.energy = 4.3; sl.angle = .012; sl.color = lin('#fff0d2')[:3]; so = bpy.data.objects.new('sun', sl); so.rotation_euler = (-SUN).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(so)
def lite(loc, look, size, power, col='#ffffff', sy=None): area(loc, look, size, power, col, sy); [setattr(q, 'visible_camera', False) for q in bpy.data.objects if q.type == 'LIGHT']
lite((-24, -3, 17), (-42, 0, 6), 9, 5200, '#ffe9c8', 20)                      # bounce on the gatehouse front, which the sun misses
for x in (-23, -7, 9): lite((x, -1, 7.2), (x, 15, 5.4), 12, 900, '#fff0dc', 3)      # under the roof
R56 = (1080, 1920)
VIEWS = {'hicks': ((-20.6, -3.2, 1.7), (-24, 0, 1.75), 2.9), 'finish': ((1.2, -8, 1.7), (.3, 3, 2.2), 6.6), 'down': ((6, -.5, 1.55), (-8, .35, 2.0), 7.6), 'rev': ((-7, .4, 1.6), (8, -.2, 2.1), 8), 'podium': ((5, -2.2, 1.7), (5, 4.5, 1.75), 4.4), 'band': ((-8.6, -2.5, 1.7), (-9.3, 4.7, 1.9), 5), 'judges': ((-1.5, -2.4, 1.9), (-3.0, 4.7, 2.5), 4.6), 'press': ((9.8, -2, 1.8), (12.3, 4.8, 1.5), 5.4), 'wide': ((3, -13.5, 3), (-1, 6, 5.5), 15), 'crowd': ((2, 0, 2.2), (.8, 8, 3), 3.4), 'gate': ((-10, 0, 2), (-42, 0, 7), 24), 'left': ((8, -9, 2.2), (-9, 4, 2.6), 11), 'right': ((-8, -8, 2.2), (9, 5, 2.6), 11), 'table': ((8.2, 1.4, 1.6), (8.7, 4.8, 1.0), 2.4), 'top': ((-8, -10, 9), (-14, 6, 2), 20)}
# =============================================================== bake: rink1959's culling and texel weighting, for these cameras
ATLAS = {'p': ['nearpost'], 'a': ['ground'], 'b': ['stand'], 'd': ['far'], 'c': ['signs', 'finish', 'props'], 'e': ['e'], 'f': ['f']}
EYES = [(x, y, z) for x in (-12, -5, 1, 7, 12) for y in (-11, -5, -1.5) for z in (1.0, 2.8)] + [(6, -.5, 1.5), (6, 1.8, 1.2), (12, 0, 2.2), (-12, 1.6, 1.5), (-16, 0, 2), (3, 2.2, 1.6), (8, 2.4, 1.6), (-6, 2.2, 1.4), (-3.5, 1.8, 1.9), (0, -13.5, 4), (-8, -13, 6), (8, -13, 6), (-21, -2.8, 1.6), (-16, -3.4, 1.7), (-19, -1, 1.4), (-24, 1.5, 1.6)]
def cull2(O, eyes):
    bset_cull([o for k, o in O.items() if k not in 'ef'], eyes)
    # the crowd bobs upward 0..12 cm, e against f: a face goes only if no eye can see it in any bob state; neighbours of kept faces stay
    rr = random.Random(5); E = [Vector(e) for e in list(eyes)[::2]] + [Vector((rr.uniform(-21, 12), rr.uniform(-11, 2), rr.uniform(.9, 3))) for _ in range(20)]; En = np.array(E)
    def tris(o): me = o.data; me.calc_loop_triangles(); c = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', c); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); return c.reshape(-1, 3), t.reshape(-1, 3)
    geo = {k: tris(o) for k, o in O.items() if k in ('stand', 'signs', 'props', 'finish', 'e', 'f')}; keep = {k: np.zeros(len(O[k].data.polygons), bool) for k in 'ef'}
    for de, df in ((0, .12), (.12, 0)):
        V, P, n = [], [], 0
        for k, (c, t) in geo.items(): V.append(c + [0, 0, {'e': de, 'f': df}.get(k, 0)]); P.append(t + n); n += len(c)
        bvh = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(P).tolist())
        for k, dz in (('e', de), ('f', df)):
            me = O[k].data; up = Vector((0, 0, dz)); co = [v.co + up for v in me.vertices]; kp = keep[k]; two = [m.name.startswith('cl') for m in me.materials]; N_ = len(me.polygons); cc = np.empty(N_ * 3); me.polygons.foreach_get('center', cc); cc = cc.reshape(-1, 3) + [0, 0, dz]; nn_ = np.empty(N_ * 3); me.polygons.foreach_get('normal', nn_); nn_ = nn_.reshape(-1, 3)
            D = nn_ @ En.T - (nn_ * cc).sum(1)[:, None]
            for p in me.polygons:
                i = p.index
                if kp[i]: continue
                c = Vector(cc[i]); nn = p.normal; tw = two[p.material_index]; pts = [c] + ([c.lerp(co[j], .9) for j in p.vertices[:6]] if p.area > .0008 else [])
                for j in range(len(E)):
                    s_ = 1 if D[i, j] > 0 else -1
                    if s_ < 0 and not tw: continue
                    e = E[j]
                    if any(bvh.ray_cast(q + nn * .003 * s_, (e - q).normalized(), (e - q).length)[0] is None for q in pts): kp[i] = True; break
    for k in 'ef':
        me = O[k].data; bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); ok = set(np.nonzero(keep[k])[0].tolist())
        for i in list(ok):
            for ed in bm.faces[i].edges:
                for g in ed.link_faces:
                    if g.index not in ok and any((e - g.calc_center_median()).dot(g.normal) > 0 for e in E[:8]): ok.add(g.index)
        n = len(bm.faces); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.index not in ok], context='FACES'); bm.to_mesh(me); bm.free(); print('CULL', k, n, '->', len(me.polygons))
def weigh(o):
    """scale every UV island by how close cameras get to it"""
    bpy.ops.object.mode_set(mode='OBJECT'); me = o.data; nl = len(me.loops); uv = np.empty(nl * 2, np.float32); lay = me.uv_layers['LM']; lay.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    vi = np.empty(nl, int); me.loops.foreach_get('vertex_index', vi); np_ = len(me.polygons); lt = np.empty(np_, int); me.polygons.foreach_get('loop_total', lt); c = np.empty(np_ * 3); me.polygons.foreach_get('center', c); c = c.reshape(-1, 3); ar = np.empty(np_); me.polygons.foreach_get('area', ar)
    par = list(range(np_)); seen = {}
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    key = np.round(uv * 2 ** 20).astype(np.int64); fl = np.repeat(np.arange(np_), lt)
    for f, v, a, b in zip(fl.tolist(), vi.tolist(), key[:, 0].tolist(), key[:, 1].tolist()):
        g = seen.setdefault((v, a, b), f)
        if g != f: x, y = find(g), find(f); par[y] = x
    root = np.array([find(i) for i in range(np_)]); _, isl = np.unique(root, return_inverse=True); n = isl.max() + 1; wa = np.bincount(isl, ar + 1e-9, n); C = np.stack([np.bincount(isl, (ar + 1e-9) * c[:, k], n) / wa for k in range(3)], 1)
    h = np.array([hot(*q) for q in C]); w = np.clip(5.5 / (h + 2.5), .1, 1.15); w = np.where((C[:, 1] < -3.4) & (C[:, 2] < .3), w * .45, w)      # the grass lies under the cameras, seen flat or not at all
    li = isl[fl]; cu = np.stack([np.bincount(li, uv[:, k], n) / np.bincount(li, minlength=n) for k in (0, 1)], 1); uv = cu[li] + (uv - cu[li]) * w[li][:, None]; lay.data.foreach_set('uv', uv.astype(np.float32).ravel()); print('ISLANDS', o.name, n)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
cs = inspect.getsource(bset.cull)
for a, b in (('for i in p.vertices[:8]]', 'for i in p.vertices[:8]] + [c.lerp(co[i], .98) for i in p.vertices[:8]]'), ('if not ok: bad', 'if not ok and not (.06 < p.area and abs(c.x) < 34 and c.y < 18 and any((e - c).dot(nn) > 0 for e in E)): bad')): assert a in cs; cs = cs.replace(a, b)
exec(cs, bset.__dict__); bset_cull = bset.cull
KS = {'p': .25, 'a': 1, 'b': .75, 'c': 1.25, 'd': .625, 'e': .625, 'f': .625}      # atlas size relative to the command line
def ksize(k): a = sys.argv[sys.argv.index('--') + 3:]; return [int(float(a[i] if len(a) > i else d) * KS[k]) for i, d in ((0, 4096), (1, 2048))]
src = inspect.getsource(bset.bake)
for a, b in (('cull(list(O.values()), eyes)', 'cull2(O, eyes)'), ("in (('albedo', size, 12), ('light', lsize, spp)):", "in ((('albedo', size, 12), ('light', lsize, spp)) if key in ONLY else ()):"), ('obs = [O[n] for n in names]', 'obs = [O[n] for n in names]; size, lsize = ksize(key)'), ('bpy.ops.uv.average_islands_scale();', 'bpy.ops.uv.average_islands_scale(); weigh(o);')): assert a in src; src = src.replace(a, b)
bset.ONLY = os.environ.get('ONLY', 'pabdcef')      # ONLY=cp rebakes just those atlases (set.glb is always written: the others stay valid only if their UVs did not change)
bset.cull2, bset.weigh, bset.ksize = cull2, weigh, ksize; exec(src, bset.__dict__)
if sys.platform != 'darwin':      # headless Linux: EEVEE needs a GPU, so the denoise pass runs through Cycles on the CPU
    d = inspect.getsource(bset.denoise); assert "'BLENDER_EEVEE'" in d; exec(d.replace("sc.render.engine = 'BLENDER_EEVEE'", "sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.compositor_device = 'CPU'"), bset.__dict__)
bset.main(S, VIEWS, 'stadium1904', ATLAS, EYES)
