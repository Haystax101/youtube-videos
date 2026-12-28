"""A 1959 indoor hockey arena: ice, one goal, painted boards, home bench, packed stands, balcony, trusses, hanging scoreboard.
Original set (first goalie mask story); every brand, banner and sign is invented. Blender axes: x = x, y = -z(three), z = y(three).

  blender -b --factory-startup -P rink1959.py -- preview OUT.png goal,wide,rev,bench 45 12   |   -- bake OUTDIR 4096 2048 40
Atlases: a ice + boards + goal, n the string net and chicken wire (set its ink class to 'occluder': outlines would turn the thin strings black), b stands + structure, c props + signs + bench, e / f the crowd (alternate people, nothing else)."""
import sys, os, inspect; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset
from bset import *
reset(); S = Set(); r = random.Random(11); pi = math.pi
_text = S.text; S.text = lambda *a, **k: _text(*a, **{'ext': 0, **k})      # painted letters: no side walls, far fewer faces
def J(a): return r.uniform(-a, a)
def hang(fn, nu, nv, m, mids=None):
    """cloth sheet whose lit side is the one you see (u mirrored against S.grid)"""
    S.grid(lambda u, v: fn(1 - u, v), nu, nv, m, (lambda u, v: mids(1 - u, v)) if mids else None)
# =============================================================== palette
CREAM = mat('cream', '#f3e8cb', wear='#b9a988', wearamt=.35); WHITE = mat('white', '#f7f3e8', wear='#8a8890', wearamt=.35, var=.05); TEAL = mat('teal', '#1c7a7c', wear='#cfc3a2', wearamt=.45)
RED = mat('red', '#d42f27', wear='#f0c0a0', wearamt=.3); REDP = mat('redp', '#dc2f28', wear='#8a8f96', wearamt=.4); BLUE = mat('blue', '#2b63b4', wear='#aab4c2', wearamt=.4); YEL = mat('yel', '#f4bb2e', wear='#7a6a4a', wearamt=.4); GRN = mat('grn', '#3f8f63', wear='#c8cdbb', wearamt=.4); SAGE = mat('sage', '#93ad8b', wear='#e0e0cc')
NAVY = mat('navy', '#27448a', var=.12, grime=.3); NAVYL = mat('navyl', '#3f63ad', wear='#7a98d0', var=.1); NAVYD = mat('navyd', '#1d3268', var=.1, wear='#5a78b0', wearamt=.3); BLACK = mat('black', '#24232a', wear='#6a6a72', wearamt=.4); RUB = mat('rub', '#3a3942', var=.16, wear='#5a5a62', wearamt=.4)
STEEL = mat('steel', '#b4bbc3', wear='#e4e8ec', var=.12); DSTEEL = mat('dsteel', '#5b626c', wear='#a8aeb6', var=.14); GALV = mat('galv', '#c8cdd0', wear='#8d9296', var=.1); BRASS = mat('brass', '#dfab3e', wear='#f6dc92', var=.12)
OAK = mat('oak', '#cf9250', 'wood', wear='#e6bd85', wearamt=.5, col2='#9a6230'); OAKD = mat('oakd', '#8d5a30', 'wood', wear='#c08a54', wearamt=.5, col2='#5f3a1e'); PINE = mat('pine', '#e0b47a', 'wood', wear='#f0d6a8', wearamt=.3, col2='#b98850'); ASH = mat('ash', '#e8ca94', 'wood', col2='#c39f66'); ROOF = mat('roof', '#b9824c', 'wood', col2='#8a5a34', grime=.3)
CONC = mat('conc', '#cdc5b6', 'concrete', wear='#e8e2d6', wearamt=.5, var=.1); LEA = mat('lea', '#b06a34', 'leather', wear='#d8a06a', var=.16); LEAB = mat('leab', '#2c2628', 'leather', wear='#6a5a50', wearamt=.5)
CLR = mat('clr', '#d02f30', 'cloth'); CLB = mat('clb', '#27509c', 'cloth'); CLW = mat('clw', '#f5efe0', 'cloth', grime=.3); CLT = mat('clt', '#efeadc', 'cloth', grime=.35); CLY = mat('cly', '#efb535', 'cloth'); CLG = mat('clg', '#2f8a5c', 'cloth')
INK = mat('ink', '#211f28', 'flat', grime=0); PAPER = mat('paper', '#f7efd6', var=.05, grime=.2); DARK = mat('dark', '#17161d', 'flat', grime=0); STR = mat('str', '#fbf8ee', 'flat', grime=.15); WIRE = mat('clwire', '#9aa3ad', 'flat', grime=0); BOTG = mat('botg', '#3f9a62', 'flat'); BOTB = mat('botb', '#2f6db4', 'flat'); AMBER = mat('amber', '#a85a22', 'flat')
LRED = mat('lred', '#d8322c', var=.06, grime=0); LBLUE = mat('lblue', '#2c62b8', var=.06, grime=0); CREASE = mat('crease', '#bcdcf0', var=.05, grime=0); SCUF = mat('scuf', '#8a8a94', 'flat', grime=0); SCRW = mat('scrw', '#fdfeff', 'flat', grime=0); SCRB = mat('scrb', '#9fbfd8', 'flat', grime=0); SNOW = mat('snow', '#f6fbff', 'concrete', grime=0, var=.03)
BULB = mat('bulb', '#fff0c4', glow=5); REDL = mat('redl', '#ff4a32', glow=2.0)
def ice_mat():
    m = mat('ice', '#e6f1fa', var=.03, grime=0); nt = m.node_tree; N, L = nt.nodes, nt.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); src = bs.inputs['Base Color'].links[0].from_socket
    tc = N.new('ShaderNodeAttribute'); tc.attribute_name = 'tc'
    for ang, sx, sy, sc, lo, col, amt in ((.25, .5, 26, 1.6, .64, '#ffffff', .8), (-.7, .45, 24, 1.5, .655, '#9dbfd9', .75), (1.35, .5, 26, 1.7, .65, '#ffffff', .8), (2.1, .4, 22, 1.4, .66, '#a6c6de', .75)):
        w = N.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = .5; L.new(tc.outputs['Vector'], w.inputs['Vector'])
        mx = N.new('ShaderNodeVectorMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = (.7, .7, .7); L.new(w.outputs[1], mx.inputs[0]); L.new(tc.outputs['Vector'], mx.inputs[2])
        mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, ang); L.new(mx.outputs[0], mp.inputs['Vector']); m2 = N.new('ShaderNodeMapping'); m2.inputs['Scale'].default_value = (sx, sy, 1); L.new(mp.outputs[0], m2.inputs['Vector'])
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 3; L.new(m2.outputs[0], n.inputs['Vector'])
        g = N.new('ShaderNodeMapRange'); g.inputs[1].default_value, g.inputs[2].default_value, g.inputs[3].default_value, g.inputs[4].default_value = lo, lo + .03, 0, amt; L.new(n.outputs[0], g.inputs[0])
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(g.outputs[0], x.inputs[0]); L.new(src, x.inputs[6]); x.inputs[7].default_value = lin(col); src = x.outputs[2]
    L.new(src, bs.inputs['Base Color']); return m
ICE = ice_mat()
# =============================================================== rounded-rectangle path round the rink: s along the boards, d outward
HX, YN, YF, RC = 6.5, 6.0, -20.0, 2.6
HE, HS, QA = HX - RC, (YN - YF) - 2 * RC, RC * pi / 2; LT = 4 * HE + 2 * HS + 4 * QA
SEG = [(HE, 'l', (0, YN), pi), (QA, 'a', (-HE, YN - RC), pi / 2), (HS, 'l', (-HX, YN - RC), -pi / 2), (QA, 'a', (-HE, YF + RC), pi), (2 * HE, 'l', (-HE, YF), 0), (QA, 'a', (HE, YF + RC), -pi / 2), (HS, 'l', (HX, YF + RC), pi / 2), (QA, 'a', (HE, YN - RC), 0), (HE, 'l', (HE, YN), pi)]
def ring(s):
    """-> point, outward normal, in a corner?"""
    s %= LT
    for ln, k, p, a in SEG:
        if s <= ln + 1e-9:
            if k == 'l': return Vector((p[0] + math.cos(a) * s, p[1] + math.sin(a) * s)), Vector((math.sin(a), -math.cos(a))), False
            b = a + s / RC; n = Vector((math.cos(b), math.sin(b))); return Vector(p) + n * RC, n, True
        s -= ln
    return ring(0)
sL = lambda y: HE + QA + (YN - RC - y)            # s of a point on the bench side (x = -6.5)
sR = lambda y: HE + QA + HS + QA + 2 * HE + QA + (y - YF - RC)   # s on the far side (x = +6.5)
sF = HE + QA + HS + QA + HE                       # middle of the far end
BR = [0]; [BR.append(BR[-1] + q[0]) for q in SEG]
def cuts(s0, s1, piece):
    P = [s0]
    for k in (-1, 0, 1): P += [b + k * LT for b in BR if s0 + .02 < b + k * LT < s1 - .02]
    P = sorted(set(round(p, 5) for p in P + [s1])); out = []
    for a, b in zip(P, P[1:]):
        n = max(1, math.ceil((b - a) / piece)); out += [(a + (b - a) * i / n, a + (b - a) * (i + 1) / n) for i in range(n)]
    return out
def strip(prof, s0, s1, m, piece=2.6, mids=None, n=5, closed=False):
    """sweep a profile [(d, z)...] along the boards; walk it from the back over the top and down the front (normals then face the rink)"""
    if closed: prof = prof + [prof[0]]
    for a, b in cuts(s0, s1, piece):
        c = ring((a + b) / 2)[2]; k = max(2, round(n * (b - a) / 2.0)) if c else 1; V, F, I, tc = [], [], [], []
        for i in range(k + 1):
            q = a + (b - a) * i / k; p, nn, _ = ring(min(max(q, a + 1e-6), b - 1e-6)); l = 0
            for j, (d, z) in enumerate(prof):
                l += math.dist(prof[j - 1], prof[j]) if j else 0; V.append((p.x + nn.x * d, p.y + nn.y * d, z)); tc.append((q * (1 + d / RC * c), l, 0))
        w = len(prof)
        for i in range(k):
            for j in range(w - 1): F.append([i * w + j, (i + 1) * w + j, (i + 1) * w + j + 1, i * w + j + 1]); I.append(mids[j] if mids else 0)
        S.add(V, F, m, mids=I if isinstance(m, list) else None, tc=np.array(tc))
def fr(s, d=0, z=0, turn=0, sc=1):
    """local frame on the boards line: -y looks at the rink, x reads left to right"""
    p, n, _ = ring(s); return S.at(p.x + n.x * d, p.y + n.y * d, z, rz=math.atan2(-n.x, n.y) + turn, sc=sc)
def flat(v, f, m, tc=None):
    """faces that share one continuous texture space with their neighbours"""
    S.add(v, f, m, tc=np.array(tc if tc is not None else v, float)); b = S.g[S.cur]; b.tc[-1] = np.array(tc if tc is not None else v, float); b.rn[-1][:] = .5
def ribbon(P, w, m, z=.003, closed=False):
    n = len(P); V, F = [], []
    for i in range(n):
        a, b = P[i - 1] if i or closed else P[0], P[(i + 1) % n] if i < n - 1 or closed else P[-1]; t = Vector((b[0] - a[0], b[1] - a[1])).normalized(); ww = w / 2 if not callable(w) else w(i / (n - 1)) / 2
        V += [(P[i][0] - t.y * ww, P[i][1] + t.x * ww, z), (P[i][0] + t.y * ww, P[i][1] - t.x * ww, z)]
    for i in range(n if closed else n - 1): j = (i + 1) % n; F.append([2 * i + 1, 2 * j + 1, 2 * j, 2 * i])
    S.add(V, F, m)
hot = lambda x, y, z: math.sqrt(max(0, abs(x) - 4) ** 2 + max(0, y - 2.6, -9 - y) ** 2 + max(0, z - 3, 1 - z) ** 2)   # distance to where cameras are
# =============================================================== ICE
S.group('ice'); T_ = 2.0
def inrink(x, y, e=.05): 
    q = max(abs(x) - HE, 0), max(y - (YN - RC), (YF + RC) - y, 0); return math.hypot(*q) <= RC - e if q[0] > 0 and q[1] > 0 else (abs(x) < HX - e and YF + e < y < YN - e)
for i in range(7):
    for j in range(13):
        x0, y0 = -7 + i * T_, -20 + j * T_; n = 1; flat([(x0, y0, 0), (x0 + T_, y0, 0), (x0 + T_, y0 + T_, 0), (x0, y0 + T_, 0)], [[0, 1, 2, 3]], ICE)
def line(y, w, m, x0=-HX, x1=HX, z=.002):
    for i in range(math.ceil((x1 - x0) / 2.6)): a = x0 + i * 2.6; b = min(a + 2.6, x1); S.add([(a, y - w / 2, z), (b, y - w / 2, z), (b, y + w / 2, z), (a, y + w / 2, z)], [[0, 1, 2, 3]], m)
line(2.0, .06, LRED, -5.88, 5.88); line(-5.0, .3, LBLUE); line(-13.0, .3, LBLUE); line(-17.0, .06, LRED, -5.6, 5.6)
for k in range(17): S.box((.52, .3, .002), (-6.2 + k * .775, -9, .0015), LRED, bev=0)
circ = lambda x, y, rad, n=48, a0=0, a1=math.tau: [(x + rad * math.cos(a0 + (a1 - a0) * i / n), y + rad * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + (a1 - a0 < 6.2))]
V = [(x, y, .0012) for x, y in circ(0, 2.0, 1.75, 30, pi, math.tau)]; S.add(V, [list(range(len(V)))], CREASE); ribbon(circ(0, 2.0, 1.75, 30, pi, math.tau), .05, LRED, .0022)       # crease
ribbon(circ(0, -9, 1.9), .05, LBLUE, .0026, True); S.lathe([(.14, 0), (.13, .002), (0, .002)], (0, -9, .003), LBLUE, 20)
for x, y in ((-3.6, -1.7), (3.6, -1.7), (-3.6, -16), (3.6, -16)):
    ribbon(circ(x, y, 1.5), .05, LRED, .0024, True); S.lathe([(.17, 0), (.16, .002), (0, .002)], (x, y, .001), LRED, 20)
    for a in (-1, 1): [S.box((.05, .3, .002), (x + a * .3, y + b * .38, .002), LRED, bev=0) for b in (-1, 1)]
for k in range(620):   # skate cuts: long arcs, tight turns, stops
    x, y = r.uniform(-6.2, 6.2), (r.uniform(-9, 5.6) if k < 500 else r.uniform(-19, -9)); a = r.uniform(0, math.tau); R0 = r.choice([1.2, 2.4, 5, 9]) * r.uniform(.7, 1.4); L_ = r.uniform(.5, 2.6); n = 9; P = []
    for i in range(n): b = a + (i / (n - 1)) * L_ / R0; P.append((x + R0 * (math.cos(b) - math.cos(a)), y + R0 * (math.sin(b) - math.sin(a))))
    if all(inrink(*p, .15) for p in P): w0 = r.uniform(.006, .013); ribbon(P, lambda t, w0=w0: w0 * (.25 + math.sin(pi * t)), r.choice([SCRW, SCRW, SCRB, SCRB]), .0032 + .0004 * (k % 3))
for k in range(26):    # stop marks: fans of short cuts with snow
    x, y, a = r.uniform(-5.5, 5.5), r.uniform(-8, 4.5), r.uniform(0, pi)
    for q in range(7): c, s_ = math.cos(a), math.sin(a); o = q * .035; ribbon([(x - s_ * o + c * t * .4, y + c * o + s_ * t * .4 + .03 * math.sin(3 * t)) for t in (0, .33, .66, 1)], .012, SCRW if q % 2 else SCRB, .0036)
for a, b in cuts(0, LT, 1.3):    # shaved snow against the boards
    p, n, c = ring((a + b) / 2)
    if r.random() < .75: ribbon([tuple(ring(a + (b - a) * t)[0] - ring(a + (b - a) * t)[1] * .06) for t in (0.02, .3, .6, .98)], r.uniform(.06, .14), SNOW, .006)
# =============================================================== BOARDS
S.group('boards'); BAY = (sL(-2.6), sL(-8.6)); BAYR = (sR(-10.6), sR(-6.4))      # home bench; timekeeper and penalty box
strip([(0, 1.035), (0, .17)], 0, LT, CREAM, 2.6, n=9); strip([(.1, .0), (.1, 1.035)], 0, LT, OAKD, 2.6, n=9)
strip([(.125, 1.035), (.135, 1.05), (.135, 1.085), (.12, 1.1), (-.015, 1.1), (-.03, 1.085), (-.03, 1.05), (-.02, 1.035), (0, 1.035)], 0, LT, REDP, 2.6, n=9)
strip([(0, .185), (-.014, .172), (-.014, 0)], 0, LT, BLUE, 2.6, n=9)
for a, b in cuts(0, LT, 2.6):
    if abs(ring(a)[0].x) > 1e-3 or True:
        with fr(a + 1e-4): S.box((.016, .006, .84), (0, -.001, .61), DARK, bev=0); [S.cyl(.016, .008, (q * .07, -.003, z), DSTEEL, 'y', 7, bev=0) for q in (-1, 1) for z in (.3, .62, .94)]; S.box((.07, .07, 1.0), (0, .14, .5), OAKD, bev=0)
def tri(P, m, y=-.012): S.add([(x, y, z) for x, z in P], [list(range(len(P)))], m, tc=[(x, z, 0) for x, z in P])
def star(x, z, R0, m, y=-.012, n=5, k=.42): tri([(x + (R0 if i % 2 == 0 else R0 * k) * math.sin(-i * pi / n), z + (R0 if i % 2 == 0 else R0 * k) * math.cos(i * pi / n)) for i in range(2 * n)], m, y)
def oval(x, z, a, b, m, y=-.012, n=20): tri([(x + a * math.cos(i * math.tau / n), z + b * math.sin(i * math.tau / n)) for i in range(n)], m, y)
def ad(s, bg, big, small, fg, fs, icon=None, w=2.36, font='din', edge=None, ss=.12, off=0):
    with fr(s):
        z = .605; S.box((w, .006, .76), (0, -.002, z), edge or fg, bev=0); S.box((w - .05, .006, .71), (0, -.004, z), bg, bev=0)
        S.text(big, fs, (off, -.011, z + (.09 if small else 0)), fg, font=font); small and S.text(small, ss, (off, -.011, z - .23), edge or fg, sp=1.1)
        if icon: icon(z)
def i_puck(z):
    for q in (-1, 1): oval(q * .98, z - .03, .13, .05, INK, -.012); tri([(q * .98 - .13, z - .03), (q * .98 + .13, z - .03), (q * .98 + .13, z + .06), (q * .98 - .13, z + .06)], INK); oval(q * .98, z + .06, .13, .05, DSTEEL, -.018)
def i_skate(z):
    for q in (-1, 1): x = q * .95; tri([(x - .11, z - .06), (x + .15, z - .06), (x + .14, z + .02), (x + .02, z + .06), (x + .0, z + .22), (x - .11, z + .22)], CREAM); tri([(x - .16, z - .15), (x + .2, z - .15), (x + .22, z - .11), (x - .16, z - .12)], STEEL); [tri([(x + d, z - .13), (x + d + .025, z - .13), (x + d + .025, z - .05), (x + d, z - .05)], STEEL) for d in (-.08, .09)]
def i_bottle(m):
    def f(z):
        for q in (-1, 1): x = q * .99; tri([(x - .08, z - .26), (x + .08, z - .26), (x + .08, z + .05), (x + .03, z + .15), (x + .03, z + .26), (x - .03, z + .26), (x - .03, z + .15), (x - .08, z + .05)], m); tri([(x - .075, z - .15), (x + .075, z - .15), (x + .075, z), (x - .075, z)], PAPER, -.017)
    return f
def i_star(m): return lambda z: [star(q * .98, z + .02, .17, m) for q in (-1, 1)]
def i_cup(z):
    for q in (-1, 1): x = q * .97; tri([(x - .1, z - .12), (x + .1, z - .12), (x + .13, z + .1), (x - .13, z + .1)], WHITE); oval(x, z - .15, .17, .025, WHITE); [tri([(x + d, z + .13), (x + d + .02, z + .13), (x + d + .035, z + .25), (x + d + .015, z + .25)], WHITE) for d in (-.07, 0, .06)]
ad(2.6, BLUE, 'LUCKY PUCK', 'BUBBLE GUM  ·  A PENNY A CHEW', WHITE, .36, i_puck, edge=YEL)
ad(0, RED, 'GLIDE-RITE', 'SKATES THAT NEVER SAY WHOA', WHITE, .36, i_skate, edge=CREAM)
ad(-2.6, TEAL, 'OLD MOOSE', 'LINIMENT  FOR ACHES & CHECKS', YEL, .37, i_bottle(AMBER), edge=CREAM)
ad(sL(2.1), YEL, 'FROSTY POP', 'COLDER THAN THE ICE', REDP, .36, i_bottle(BOTG), edge=REDP); ad(sL(-3.1 + 2.6), CREAM, 'ZIP TAPE', 'STICKS TO STICKS', BLUE, .4, i_star(REDP), edge=BLUE)
ad(sL(-5.7), GRN, 'SNOWCAP TEA', 'WARM HANDS  ·  WARM HEART', CREAM, .34, i_cup, edge=YEL); ad(sL(-10.9), RED, 'BUMPER PIES', 'ONE MORE SLICE', WHITE, .36, i_star(YEL), edge=YEL); ad(sL(-16.1), BLUE, 'DANDY MINTS', 'FRESH AS A FACE-OFF', WHITE, .35, i_star(YEL), edge=YEL)
ad(sR(2.1), BLUE, 'NORTH STAR', 'WOOLLEN MITTENS', WHITE, .36, i_star(YEL), edge=YEL); ad(sR(-.5), CREAM, 'HOTCHKINS', 'HAM IN A TIN', REDP, .37, i_star(BLUE), edge=REDP); ad(sR(-3.1), RED, 'WHIZZ WAX', 'FASTER FLOORS', YEL, .4, i_star(CREAM), edge=CREAM)
ad(sR(-5.7), TEAL, 'POLAR PETE', 'ICE CREAM BARS', CREAM, .37, i_cup, edge=YEL); ad(sR(-10.9), YEL, 'TIP-TIP TOFFEE', 'ASK MOTHER', REDP, .32, i_star(BLUE), edge=REDP); ad(sR(-16.1), GRN, 'MAPLE SODA', 'TWICE THE FIZZ', CREAM, .36, i_bottle(AMBER), edge=CREAM)
ad(sF - 2.6, YEL, 'BRIGGLE & SON', 'HATS', INK, .34, i_star(REDP), edge=REDP); ad(sF, BLUE, 'COLD SNAP', 'REFRIGERATORS', WHITE, .4, i_star(YEL), edge=CREAM); ad(sF + 2.6, RED, 'KNUCKLE CREAM', 'FOR TOUGH MITTS', CREAM, .32, None, edge=YEL)
for k in range(230):   # puck marks and scuffs
    s = r.gauss(0, 5) if k < 120 else r.uniform(0, LT); z = r.uniform(.2, 1.0) ** 1.2
    with fr(s):
        q = r.random()
        if q < .55 or ring(s)[2]: oval(0, z, r.uniform(.018, .04), r.uniform(.01, .03), r.choice([SCUF, DSTEEL]), -.0105, 9)
        else: a = J(.5); l = r.uniform(.03, .1); tri([(-l * math.cos(a), z - l * math.sin(a)), (l * math.cos(a), z + l * math.sin(a)), (l * math.cos(a), z + l * math.sin(a) + .008), (-l * math.cos(a), z - l * math.sin(a) + .008)], SCUF, -.0105)
for y0, y1, t in ((-3.2, -4.05, 'HOME'), (-7.35, -8.2, 'GATE')):   # bench gates
    for y in (y0, y1):
        with fr(sL(y)): S.box((.022, .012, 1.06), (0, -.004, .53), DARK, bev=0)
    with fr(sL((y0 + y1) / 2)): S.text(t, .2, (0, -.011, .74), BLUE); [S.box((.16, .02, .05), (-.36, -.01, z), DSTEEL, bev=.005) for z in (.35, .85)]; S.box((.13, .03, .04), (.34, -.015, .93), BRASS, bev=.006); S.box((.05, .05, .1), (.38, .0, 1.12), DSTEEL, bev=.01)
for y in (-7.3, -9.7):
    with fr(sR(y)): S.box((.022, .012, 1.06), (0, -.004, .53), DARK, bev=0)
# ---- goal: red pipes, white skirt, string net
S.group('goal'); GW, GH, PR = 1.15, 1.55, .045
S.pipe([(-GW, 2, 0), (-GW, 2, GH), (GW, 2, GH), (GW, 2, 0)], PR, REDP, fil=.09, seg=14)
S.pipe([(-GW, 2, .035), (-GW + .06, 2.7, .035), (-GW + .3, 2.98, .035), (-.12, 2.98, .035), (0, 2.8, .035), (.12, 2.98, .035), (GW - .3, 2.98, .035), (GW - .06, 2.7, .035), (GW, 2, .035)], .034, REDP, fil=.14, seg=10)
S.pipe([(-GW, 2, GH), (-GW + .12, 2.42, GH - .03), (GW - .12, 2.42, GH - .03), (GW, 2, GH)], .026, REDP, fil=.2, seg=10); S.pipe([(0, 2.8, .04), (0, 2.42, GH - .03)], .026, REDP, seg=10)
def plan(u, v):    # net wall: u 0..1 post, side, back, side, post; v 0 floor .. 1 top
    dep = .96 - .55 * v ** 1.5; w = GW - .05 - .07 * v; c = [(-GW, 0), (-w, dep * .75), (-w + .22, dep), (w - .22, dep), (w, dep * .75), (GW, 0)]; ln = [math.dist(c[i], c[i + 1]) for i in range(5)]; q = u * sum(ln)
    for i in range(5):
        if q <= ln[i] or i == 4: t = min(q / ln[i], 1); x, y = c[i][0] + (c[i + 1][0] - c[i][0]) * t, c[i][1] + (c[i + 1][1] - c[i][1]) * t; break
        q -= ln[i]
    return (x, 2 + y + .035 * math.sin(pi * v) * (y > .3), .04 + v * (GH - .06) - .02 * math.sin(u * pi * 5) ** 2 * (v > .1))
S.group('net'); NU, NV = 44, 16; sr = .0075
for i in range(1, NU): S.pipe([plan(i / NU, j / 7) for j in range(8)], sr, STR, seg=4, fil=0)
for j in range(1, NV): S.pipe([plan(i / 30, j / NV) for i in range(31)], sr, STR, seg=4, fil=0)
for i in range(1, 22): x = -GW + 2 * GW * i / 22; S.pipe([(x, 2, GH), (x * .97, 2.2, GH - .04), (x * .9, 2.42, GH - .03)], sr, STR, seg=4, fil=0)
for j in (1, 2, 3): S.pipe([(-GW + .03 * j, 2 + j * .105, GH - .015 - .008 * j), (0, 2 + j * .105, GH - .045), (GW - .03 * j, 2 + j * .105, GH - .015 - .008 * j)], sr, STR, seg=4, fil=0)
for q in (-1, 1): [S.pipe([(q * GW + .05 * math.cos(a), 2 + .05 * math.sin(a), .16 + k * .17) for a in [i * math.tau / 8 for i in range(8)]], .008, STR, closed=True, seg=4, fil=0) for k in range(8)]
for k in range(13): x = -1.02 + k * .17; S.pipe([(x, 2 + .05 * math.cos(a), GH + .05 * math.sin(a)) for a in [i * math.tau / 8 for i in range(8)]], .008, STR, closed=True, seg=4, fil=0)
# ---- chicken wire above the end boards
S.group('wire'); WT = 2.3
def wire(s0, s1, skip=()):
    n = round((s1 - s0) / 2.0); S.group('posts')
    for i in range(n + 1):
        s = s0 + (s1 - s0) * i / n
        with fr(s, .06): S.cyl(.026, WT - 1.08, (0, 0, (WT + 1.08) / 2), GRN, seg=10); S.sph(.04, (0, 0, WT + .02), GRN, seg=10)
    strip([(.085, WT - .02), (.075, WT + .005), (.045, WT + .005), (.035, WT - .02), (.045, WT - .04), (.075, WT - .04), (.085, WT - .02)], s0, s1, GRN, 2.0, n=6)
    S.group('wire'); c = .155; h = c * .5; nz = int((WT - 1.1) / h); k = 0
    for i in range(int((s1 - s0) / c) + 1):    # each wire zigzags; neighbours meet to make the hexagons
        s = s0 + i * c; V, F = [], []
        for j in range(nz + 1):
            o = (c * .26) * (1 if (j // 2 + i) % 2 else -1) if True else 0; p, nn, _ = ring(s + o); T = Vector((nn.y, -nn.x)) * .0045; z = 1.1 + j * h
            V += [(p.x + nn.x * .06 - T.x, p.y + nn.y * .06 - T.y, z), (p.x + nn.x * .06 + T.x, p.y + nn.y * .06 + T.y, z)]
            if j: a = 2 * j - 2; F.append([a + 1, a, a + 2, a + 3])
        S.add(V, F, WIRE)
wire(-HE - QA, HE + QA); wire(sF - HE - QA, sF + HE + QA)
# =============================================================== STANDS
D0, DR, Z0, ZR, NR = .55, .9, .4, .5, 7; DB, ZB = 6.3, 6.1; DW = 9.6; zt = lambda i: Z0 + i * ZR; dt = lambda i: D0 + i * DR
S.group('stand')
AIS = [sL(1.6), sL(-10.4), sL(-15.6), sR(-15.6), sR(-4.6), sR(1.6), sF, HE + QA / 2, -HE - QA / 2, sF - HE - QA / 2, sF + HE + QA / 2]; AW = .55
inr = lambda s, a, b: a <= s % LT <= b
def solid(s0, s1, i0):
    prof = [(8.62, zt(NR) + .0)]
    for i in range(NR, i0, -1): prof += [(dt(i), zt(i)), (dt(i), zt(i - 1))]
    prof += [(dt(i0), zt(i0)), (dt(i0), 0)]; ms = [0, 1] * ((len(prof)) // 2); strip(prof, s0, s1, [CONC, CREAM], 2.6, mids=ms, n=5)
    for i in range(i0, NR + 1): strip([(dt(i) + .05, zt(i) + .006), (dt(i) - .012, zt(i) + .006), (dt(i) - .012, zt(i) - .05)], s0, s1, REDP, 2.6, n=5)
solid(0, BAY[0], 0); solid(BAY[0], BAY[1], 2); solid(BAY[1], BAYR[0], 0); solid(BAYR[0], BAYR[1], 1); solid(BAYR[1], LT, 0)
strip([(D0 + .02, .15), (.1, .15)], 0, LT, RUB, 2.6, n=5)
strip([(D0 + .04, .4), (D0 + .04, .98), (D0 - .02, .98), (D0 - .02, .15)], 0, LT - 0, TEAL, 2.6, n=5) if False else None
for s in AIS:     # aisle steps, letters, rails
    for i in range(NR):
        with fr(s, dt(i), zt(i)): S.box((1.0, .45, .25), (0, DR - .225, .125), CONC, bev=.012); S.box((1.0, .05, .03), (0, DR - .45, .245), YEL, bev=.006); S.box((1.0, .05, .03), (0, .01, .004), YEL, bev=.006)
    with fr(s, 0, 0): [S.pipe([(q * .56, D0 + .1, Z0 + .95), (q * .56, D0 + 3 * DR, zt(3) + .95)], .022, STEEL, seg=8) for q in (-1, 1)]; [S.pipe([(q * .56, D0 + .1 + k * DR, zt(k)), (q * .56, D0 + .1 + k * DR, zt(k) + .97)], .02, STEEL, seg=8) for q in (-1, 1) for k in range(3)]
def step_len(s, d): return 1 + (d / RC if ring(s)[2] else 0)
SEATM = [REDP, BLUE, REDP, GRN]; SPOTS = []
def blocked(s, i):
    if i < 2 and inr(s, BAY[0] - .3, BAY[1] + .3): return True
    if i < 1 and inr(s, BAYR[0] - .3, BAYR[1] + .3): return True
    p = ring(s)[0]
    if i == 0 and p.y > 5.9 and .55 < p.x < 2.55: return True                     # goal judge
    if i in (0, 1, 2) and p.y > 4.5 and -5.1 < p.x < -3.45 : return True          # film camera platform
    return any(abs((s - a + LT / 2) % LT - LT / 2) * step_len(s, dt(i) + .5) < AW + .36 for a in AIS)
SP = .72
for i in range(NR):
    s = SP * .5 * (i % 2); k = 0
    while s < LT - .4:
        if not blocked(s, i): SPOTS.append((s, dt(i) + .5, zt(i), i, k))
        s += SP / step_len(s, dt(i) + .5); k += 1
def seat(m, near):
    if near: [S.box((.6, .03, .13), (0, .26 + q * .02, .55 + q * .16), m, bev=0) for q in range(3)]; [S.box((.03, .05, .9), (q * .33, .29, .45), BLACK, bev=0) for q in (-1, 1)]; S.box((.6, .42, .03), (0, .04, .42), m, bev=0); [S.box((.045, .34, .03), (q * .33, .08, .64), OAK, bev=0) for q in (-1, 1)]
    else: S.box((.6, .03, .46), (0, .28, .68), m, bev=0); S.box((.6, .42, .03), (0, .04, .42), m, bev=0)
for s, d, z, i, k in SPOTS:
    p, n, _ = ring(s)
    with fr(s, d, z): seat(SEATM[(int(s / 7.4)) % 4], hot(p.x + n.x * d, p.y + n.y * d, z) < 8)
# concourse behind the rows: wall, exits, posts; balcony with fascia; upper wall; roof
strip([(8.6, ZB), (8.6, 5.1)], 0, LT, CREAM, 2.6); strip([(8.59, 5.1), (8.59, zt(NR))], 0, LT, TEAL, 2.6); strip([(8.57, 5.14), (8.57, 5.06)], 0, LT, REDP, 2.6)
strip([(DB, ZB), (8.62, ZB)], 0, LT, SAGE, 2.6); strip([(DB + .1, ZB + 1.0), (DB, ZB + 1.0), (DB, ZB)], 0, LT, CREAM, 2.6, n=7)
for z0, z1, m, o in ((ZB, ZB + .13, REDP, .03), (ZB + .9, ZB + 1.02, REDP, .035), (ZB + .17, ZB + .2, BLUE, .02), (ZB + .83, ZB + .86, BLUE, .02)): strip([(DB + .05, z1), (DB - o, z1), (DB - o, z0), (DB + .05, z0)], 0, LT, m, 2.6, n=7)
strip([(DB + .12, ZB + 1.32), (DB + .1, ZB + 1.34), (DB + .08, ZB + 1.32), (DB + .1, ZB + 1.3), (DB + .12, ZB + 1.32)], 0, LT, BRASS, 2.6, n=6)
BD, BZ = lambda i: DB + .1 + i * .85, lambda i: ZB + .45 + i * .62
prof = [(DW, BZ(3))]
for i in range(3, 0, -1): prof += [(BD(i), BZ(i)), (BD(i), BZ(i - 1))]
strip(prof + [(BD(0), BZ(0))], 0, LT, [CONC, CREAM], 2.6, mids=[0, 1] * 4)
strip([(DW, 13.0), (DW, 9.6)], 0, LT, NAVY, 2.6); strip([(DW - .005, 9.6), (DW - .005, BZ(3))], 0, LT, TEAL, 2.6); strip([(DW - .02, 9.66), (DW - .06, 9.66), (DW - .06, 9.52), (DW - .02, 9.52)], 0, LT, CREAM, 2.6)
for a, b in cuts(0, LT, 2.6):
    with fr(a, DW - .05): S.box((.14, .1, 4.0), (0, 0, 11.4), NAVYL, bev=0)
for a, b in cuts(0, LT, 5.2):
    if abs(ring(a)[0].x) < .1: continue
    with fr(a, DB + .16): S.cyl(.07, ZB - 3.4, (0, 0, (ZB + 3.4) / 2), GRN, seg=12); S.box((.26, .26, .1), (0, 0, ZB - .05), GRN, bev=.02); S.cyl(.055, 10.6 - ZB, (0, .0, (ZB + 10.6) / 2), GRN, seg=10); [S.pipe([(0, 0, ZB - .55), (q * .45, 0, ZB - .06)], .028, GRN, seg=8) for q in (-1, 1)]
BSP = []
def bblock(s): p = ring(s)[0]; return p.y > 5.9 and 1.85 < abs(p.x)
for i in range(3):
    s = SP * .5 * (i % 2) + .2; k = 0
    while s < LT - .4:
        if not (i < 2 and bblock(s)): BSP.append((s, BD(i) + .45, BZ(i), 10 + i, k))
        s += SP * 1.04 / step_len(s, BD(i) + .5); k += 1
for s, d, z, i, k in BSP:
    with fr(s, d, z): S.box((.6, .03, .4), (0, .28, .68), BLUE if int(s / 7.4) % 2 else REDP, bev=0)
S.group('roof'); zr = lambda x: 12.9 - abs(x) * .15; XW, Y0, Y1 = HX + DW, YN + DW, YF - DW
for i in range(58):
    a, b = -XW + i * 2 * XW / 58, -XW + (i + 1) * 2 * XW / 58
    for j in range(10): y0, y1 = Y1 + j * (Y0 - Y1) / 10, Y1 + (j + 1) * (Y0 - Y1) / 10 - .01; S.add([(a, y0, zr(a)), (a, y1, zr(a)), (b - .012, y1, zr(b)), (b - .012, y0, zr(b))], [[0, 1, 2, 3]], ROOF, tc=[(y0, a, 0), (y1, a, 0), (y1, b, 0), (y0, b, 0)])
for x in (-12, -9, -6, -3, 0, 3, 6, 9, 12): [S.box((.14, 4.5, .2), (x, Y1 + 2.26 + j * 4.52, zr(x) - .12), OAKD, bev=0) for j in range(10)]
def truss(y):
    n = 24; X = lambda i: -XW + 2 * XW * i / n; zb = 10.35; s = 6 if y > -10 else 5
    for i in range(0, n, 3): S.pipe([(X(i), y, zb), (X(i + 3), y, zb)], .075, GRN, seg=s); S.pipe([(X(i), y, zr(X(i)) - .3), (X(i + 3), y, zr(X(i + 3)) - .3)], .07, GRN, seg=s)
    for i in range(n): S.pipe([(X(i), y, zb if i % 2 else zr(X(i)) - .3), (X(i + 1), y, zr(X(i + 1)) - .3 if i % 2 else zb)], .042, GRN, seg=5); S.box((.24, .05, .24), (X(i), y - .03, zb if i % 2 else zr(X(i)) - .3), GRN, bev=0)
for y in (12.5, 8.5, 4.5, .5, -3.5, -7.5, -11.5, -15.5, -19.5, -23.5): truss(y)
S.pipe([(-5.5, 15.4, 10.7), (-5.5, -28, 10.7)], .3, GALV, seg=14); [S.cyl(.33, .06, (-5.5, 14 - k * 2.6, 10.7), GALV, 'y', 14) for k in range(16)]     # air duct
# =============================================================== LAMPS
S.group('lamps')
def lamp(x, y, z, sc=1):
    S.pipe([(x, y, z + .3), (x, y, 10.35)], .014, BLACK, seg=5)
    with S.at(x, y, z, sc=sc): S.lathe([(0, .46), (.07, .46), (.1, .42), (.12, .28), (.44, .04), (.5, 0), (.48, -.02), (.42, .03), (.1, .24), (0, .25)][::-1], (0, 0, 0), GRN, 22); S.lathe([(.1, .235), (.42, .022)][::-1], (0, 0, -.004), WHITE, 22); S.sph(.14, (0, 0, .07), BULB, seg=12)
for y in (6.4, 2.6, -1.4, -5.6, -9.6, -13.6, -17.6):
    for x in (-4.3, 0, 4.3):
        if x or not -11.5 < y < -6.5: lamp(x, y, 8.7 if x else 9.0)
for a, b in cuts(0, LT, 5.2):      # small shades under the balcony
    with fr((a + b) / 2, 7.3): S.pipe([(0, 0, ZB), (0, 0, ZB - .2)], .012, BLACK, seg=5); S.lathe([(.03, .1), (.2, 0), (.21, -.015)][::-1], (0, 0, ZB - .3), GRN, 14); S.sph(.07, (0, 0, ZB - .29), BULB, seg=8)
# =============================================================== SIGNS, bunting, banners, scoreboard
S.group('signs')
def swag(s, w=1.25, h=.56):
    with fr(s, DB - .055, ZB + .93):
        hang(lambda u, v: ((u - .5) * w * (1 - .0 * v), -.03 - .03 * math.sin(u * pi * 7) * v, -h * v * math.sin(pi * (.06 + .88 * u)) ** .6), 14, 6, [CLR, CLW, CLB], lambda u, v: min(2, int(v * 3)))
        [S.sph(.045, (q * w / 2, -.04, 0), BRASS, seg=8) for q in (-1, 1)]
s = 0
while s < LT - .3:
    p = ring(s)[0]; st = step_len(s, DB)
    if not (p.y > 5.9 and abs(p.x) < 3.95) and not (p.y > 5 and abs(p.x) < 4.3) and not (p.y < -19.9 and abs(p.x) < 2.2): swag(s)
    s += 1.36 / st
def board(s, d, z, w, h, bg, t, size, fg, edge=REDP, font='din', sp=1.05, dep=.06):
    with fr(s, d, z): S.box((w + .1, dep, h + .1), (0, 0, 0), edge, bev=.015); S.box((w, .02, h), (0, -dep / 2 - .004, 0), bg, bev=.004); S.text(t, size, (0, -dep / 2 - .021, -.01), fg, font=font, sp=sp, line=.85)
board(0, DB - .1, ZB + .5, 3.1, .74, NAVYD, 'WINTER GARDEN', .37, YEL, font='slab', sp=1.0, dep=.1)
with fr(0, DB - .1, ZB + .5): [S.sph(.03, (-1.58 + k * 3.16 / 16, -.075, q * .4), BULB, seg=6) for k in range(17) for q in (-1, 1)]; [S.sph(.03, (q * 1.58, -.075, -.24 + k * .16), BULB, seg=6) for k in range(4) for q in (-1, 1)]
board(sF, DB - .1, ZB + .5, 3.9, .74, REDP, 'WELCOME HOCKEY FANS', .31, WHITE, edge=YEL, font='slab', sp=1.0, dep=.1)
for k, s in enumerate(AIS):       # exits and section letters
    with fr(s, DB + .35, ZB - .27): [S.pipe([(q * .3, 0, .15), (q * .3, 0, .27)], .012, BLACK, seg=5) for q in (-1, 1)]; S.box((.86, .12, .32), (0, 0, 0), BLACK, bev=.015); S.box((.78, .02, .25), (0, -.058, 0), REDL, bev=0); S.text('EXIT', .27, (0, -.074, -.008), WHITE, sp=1.1)
    with fr(s, 8.55, zt(NR)): S.box((1.3, .08, 2.0), (0, 0, 1.0), OAKD, bev=.02); [S.box((.54, .05, 1.8), (q * .29, -.04, .93), REDP, bev=.015) for q in (-1, 1)]; [S.box((.3, .02, .4), (q * .29, -.07, 1.35), CREAM, bev=.01) for q in (-1, 1)]
    with fr(s, dt(3) - .03, zt(3) + .2): S.box((.4, .02, .4), (0, 0, 0), WHITE, bev=.01) if False else None
S1 = [('ICE COLD\nFROSTY POP', YEL, REDP), ('NO THROWING\nOF HATS', CREAM, INK), ('HOT DOGS\n15 CENTS', REDP, WHITE), ('PEANUTS\n5 CENTS', BLUE, WHITE), ('SECTION\nNORTH', GRN, CREAM), ('PLEASE\nMIND THE PUCK', YEL, INK)]
for k in range(18):
    s = 1.9 + k * LT / 18
    if min(abs((s - a + LT / 2) % LT - LT / 2) for a in AIS) > 1.0: t, bg, fg = S1[k % 6]; board(s, 8.5, 5.68, 1.7, .66, bg, t, .29, fg, edge=OAKD)
def banner(x, y, z, w, h, m, m2, a, b, rz=0):
    with S.at(x, y, z, rz=rz):
        hang(lambda u, v: ((u - .5) * w, .05 * math.sin(u * 8 + v * 3), -v * (h - .3 * h * (1 - abs(2 * u - 1)) * v * .6)), 14, 10, [m, m2], lambda u, v: 1 if u < .09 or u > .91 or v < .07 else 0); S.pipe([(-w / 2 - .06, 0, .02), (w / 2 + .06, 0, .02)], .03, BRASS, seg=8); [S.pipe([(q * w / 2, 0, .02), (q * w / 2, 0, 10.35 - z)], .01, BLACK, seg=4) for q in (-1, 1)]
        S.text(a, w * .19, (0, -.085, -h * .19), CLW); S.text(b, w * .44, (0, -.085, -h * .47), CLW, line=.8)
for k, (x, y, a, b) in enumerate([(-5.2, 6.8, 'CHAMPIONS', '19\n28'), (-3.1, 7.2, 'CHAMPIONS', '19\n33'), (-1.05, 7.5, 'LEAGUE CUP', '19\n40'), (1.05, 7.5, 'CHAMPIONS', '19\n46'), (3.1, 7.2, 'LEAGUE CUP', '19\n51'), (5.2, 6.8, 'CHAMPIONS', '19\n57')]): banner(x, y, 10.1, 1.25, 1.75, [CLR, CLB][k % 2], CLY if k % 2 else CLW, a, b)
for k, y in enumerate((1.5, -2.5, -6.5, -12.5, -16.5)): banner(-7.6, y, 10.0, 1.2, 1.7, [CLB, CLG, CLR][k % 3], CLY, 'CHAMPIONS', '19\n%d' % (31 + k * 4), rz=pi / 2); banner(7.6, y, 10.0, 1.2, 1.7, [CLR, CLB, CLG][k % 3], CLW, 'LEAGUE CUP', '19\n%d' % (30 + k * 5), rz=-pi / 2)
for y0 in (-21.5,): [banner(x, y0, 10.1, 1.25, 1.75, m, CLW, 'CHAMPIONS', t, rz=pi) for x, m, t in ((-4.4, CLB, '19\n36'), (-2.2, CLR, '19\n44'), (0, CLG, '19\n48'), (2.2, CLR, '19\n53'), (4.4, CLB, '19\n55'))]
def pennants(a, b, sag=.7, n=22):
    A, B = Vector(a), Vector(b); P = lambda t: A + (B - A) * t - Vector((0, 0, sag * 4 * t * (1 - t))); S.pipe([P(i / 12) for i in range(13)], .009, CLW, seg=4, fil=0); u = (B - A).normalized()
    for k in range(n): p = P((k + .5) / n); w = (B - A).length / n * .36; S.add([p - u * w, p + u * w, p + Vector((J(.04), J(.04), -.36))], [[0, 1, 2]], [CLR, CLY, CLB, CLW, CLG][k % 5])
for y in (3.4, -4.6, -13.2): pennants((-14.5, y, 10.2), (0, y, 10.0)); pennants((0, y, 10.0), (14.5, y, 10.2))
# ---- hanging scoreboard with clock: home and visitor plates stay blank (live digits go there)
SBX, SBY, SBZ, SBD, SBS = 0, -9, 7.7, .55, .85       # centre, half depth
for f in (0, pi):
    with S.at(SBX, SBY, SBZ, rz=f, sc=SBS):
        S.box((3.9, SBD, 1.9), (0, -SBD / 2, 0), NAVYD, bev=.03); y = -SBD
        for a, b, c, d in ((0, .99, 4.02, .12), (0, -.99, 4.02, .12), (-1.98, 0, .1, 2.0), (1.98, 0, .1, 2.0)): S.box((c, .12, d), (a, y + .02, b), REDP, bev=.02)
        for x, t in ((-1.28, 'HOME'), (1.28, 'VISITOR')): S.text(t, .32, (x, y - .008, .67), PAPER, sp=1.05); S.box((1.04, .05, 1.14), (x, y - .01, -.14), BRASS, bev=.012); S.box((.94, .03, 1.04), (x, y - .025, -.14), DARK, bev=0)
        S.cyl(.44, .08, (0, y - .02, .4), REDP, 'y', 36, bev=.02); S.cyl(.39, .02, (0, y - .06, .4), PAPER, 'y', 36, bev=0)
        for k in range(12): a = k * pi / 6; S.box((.022 if k % 3 else .04, .006, .06 if k % 3 else .1), (math.sin(a) * .32, y - .073, .4 + math.cos(a) * .32), INK, bev=0, rot=(0, a, 0))
        S.box((.035, .008, .22), (-.07, y - .078, .47), INK, bev=0, rot=(0, -.8, 0)); S.box((.024, .008, .3), (.1, y - .084, .47), REDP, bev=0, rot=(0, .95, 0)); S.cyl(.03, .03, (0, y - .08, .4), BRASS, 'y', 10)
        S.text('PERIOD', .22, (0, y - .008, -.17), PAPER, sp=1.05); S.box((.52, .04, .56), (0, y - .006, -.58), BRASS, bev=.01); S.box((.46, .03, .5), (0, y - .018, -.58), DARK, bev=0); S.text('1', .5, (0, y - .04, -.59), YEL)
        for k in range(20): S.sph(.028, (-1.85 + k * 3.7 / 19, y - .05, 1.0), BULB, seg=6)
for q in (-1, 1):
    with S.at(0, SBY, SBZ, rz=q * pi / 2, sc=SBS): S.text('TIP-TIP\nTOFFEE', .36, (0, -1.965, .1), YEL, line=.85)
    [S.pipe([(q * 1.4, SBY + e, SBZ + .8), (q * 1.4, SBY + e, 10.4)], .02, STEEL, seg=6) for e in (-.3, .3)]
S.box((3.3, .93, .05), (0, SBY, SBZ + .82), NAVYD, bev=0); S.lathe([(0, 0), (.16, .02), (.22, .1), (.06, .3), (0, .3)], (0, SBY, SBZ - 1.16), BRASS, 16)   # bell horn under it
# =============================================================== BEHIND THE NET: goal judge, red lamp; film camera platform; radio booth; organ loft
S.group('props')
with fr(-1.55, .12, .15):
    for x in (-.72, .72): S.box((.06, 1.2, 2.3), (x, .62, 1.15), GRN, bev=.01) if False else [S.box((.07, .07, 2.3), (x, y, 1.15), GRN, bev=.01) for y in (.06, 1.22)]
    S.box((1.5, .05, .62), (0, .06, 1.2), GRN, bev=.01); S.box((1.42, .3, .04), (0, .2, 1.5), OAK, bev=.01); S.box((1.5, .06, .3), (0, -.02, 2.52), WHITE, bev=.01); S.text('GOAL JUDGE', .25, (0, -.056, 2.515), REDP); S.box((1.7, 1.4, .06), (0, .62, 2.32), REDP, bev=.012); S.box((1.7, .05, .12), (0, -.09, 2.3), REDP, bev=.01)
    for x in (-.74, .74): S.box((.03, 1.2, .7), (x, .62, 1.15), GRN, bev=0)
    S.box((.2, .14, .1), (.45, .2, 1.57), BLACK, bev=.015); S.cyl(.045, .05, (.45, .2, 1.64), REDL, seg=12); S.pipe([(.5, .27, 1.55), (.76, .3, 1.6), (.76, .3, 2.35), (-.9, .1, 2.36)], .012, BLACK, seg=5, fil=.05); S.cyl(.035, .1, (-.45, .2, 1.57), WHITE, seg=12); S.box((.24, .16, .02), (-.1, .18, 1.53), PAPER, bev=.003)
with S.at(.35, 6.2, 0):       # the red goal lamp
    S.cyl(.035, 2.6, (0, 0, 1.3), STEEL, seg=12); S.box((.3, .2, .05), (0, 0, 2.6), BLACK, bev=.012); S.sph(.14, (0, 0, 2.72), REDL, sc=(1, 1, 1.15), seg=16); S.cyl(.15, .05, (0, 0, 2.64), BLACK, seg=18); [S.pipe([(.17 * math.cos(a), .17 * math.sin(a), 2.62), (.17 * math.cos(a), .17 * math.sin(a), 2.8), (0, 0, 2.93)], .009, STEEL, seg=5, fil=.06) for a in [k * pi / 3 for k in range(6)]]; S.pipe([(.17 * math.cos(a), .17 * math.sin(a), 2.76) for a in [k * math.tau / 16 for k in range(16)]], .009, STEEL, closed=True, seg=5, fil=0)
with S.at(-4.25, 7.35, 0):    # film camera platform over the first rows
    for x in (-.75, .75):
        for y in (-.62, .62): S.cyl(.035, 3.1, (x, y, 1.55), YEL, seg=10)
        S.pipe([(x, -.62, .5), (x, .62, 2.0)], .02, YEL, seg=6)
    for z in (.9,): S.pipe([(-.75, -.62, z), (.75, -.62, z + 1.1)], .02, YEL, seg=6); S.pipe([(.75, -.62, z), (-.75, -.62, z + 1.1)], .02, YEL, seg=6)
    for k in range(6): S.box((1.7, .23, .05), (0, -.6 + k * .24, 2.12), PINE, bev=.008)
    S.box((1.7, .04, .34), (0, -.72, 1.86), NAVYD, bev=.01); S.text('NEWSREEL', .28, (0, -.745, 1.85), YEL, sp=1.08); [S.pipe([(-.75, y, 3.05), (.75, y, 3.05)], .025, YEL, seg=8) for y in (-.62,)]
    for a in (0.6, 2.7, 4.7): S.pipe([(.1 + .33 * math.cos(a), -.15 + .33 * math.sin(a), 2.15), (.1, -.15, 3.12)], .022, OAKD, seg=6)
    S.box((.16, .16, .07), (.1, -.15, 3.14), DSTEEL, bev=.01)
    with S.at(.1, -.15, 3.34, rz=.35):   # hand-cranked newsreel camera with two film magazines
        S.box((.24, .42, .3), (0, 0, 0), BLACK, bev=.025); [S.cyl(.15, .1, (0, q, .28), DSTEEL, 'x', 22, bev=.015) for q in (-.1, .19)]; [S.cyl(.05, .11, (0, q, .28), BRASS, 'x', 12) for q in (-.1, .19)]; S.cyl(.075, .16, (0, -.28, .02), DSTEEL, 'y', 18); S.cyl(.095, .05, (0, -.37, .02), BLACK, 'y', 18, bev=.01); S.cyl(.07, .01, (0, -.4, .02), BOTB, 'y', 18); S.pipe([(.13, .05, 0), (.2, .05, 0), (.2, .05, -.12), (.26, .05, -.12)], .012, BRASS, seg=6, fil=0)
with fr(3.1, DB - .95, ZB):    # radio booth hung on the balcony
    S.box((2.1, 1.0, .1), (0, .5, -.1), OAKD, bev=.02); S.box((2.1, .06, .85), (0, .03, .35), OAK, bev=.015); [S.box((.06, 1.0, 2.0), (q * 1.02, .5, .9), OAK, bev=.015) for q in (-1, 1)]; S.box((2.2, 1.1, .1), (0, .47, 1.95), OAKD, bev=.02); S.box((2.1, .05, .36), (0, -.02, 1.76), NAVYD, bev=.015); S.text('RADIO BOOTH', .28, (0, -.052, 1.755), YEL, sp=1.05); S.box((2.0, .04, 1.9), (0, .98, .9), SAGE, bev=0); S.box((2.1, .3, .04), (0, .12, .8), OAKD, bev=.01)
    S.box((.7, .1, .24), (0, -.04, .38), BLACK, bev=.015); S.box((.62, .02, .18), (0, -.092, .38), REDL, bev=0); S.text('ON AIR', .2, (0, -.108, .375), WHITE)
    for x in (-.82, .05): S.cyl(.06, .02, (x, .08, .83), BLACK, seg=12); S.pipe([(x, .08, .83), (x, .08, 1.0)], .01, STEEL, seg=6); S.box((.09, .06, .14), (x, .07, 1.06), GALV, bev=.02); [S.box((.092, .062, .008), (x, .07, 1.02 + k * .03), DSTEEL, bev=0) for k in range(3)]
with fr(-3.1, DB - .95, ZB):   # organ loft
    S.box((2.2, 1.0, .1), (0, .5, -.1), OAKD, bev=.02); S.box((2.2, .08, .78), (0, .03, .33), REDP, bev=.015); [S.box((.5, .02, .56), (q * .68, -.015, .33), CREAM, bev=.01) for q in (-1, 0, 1)]; S.text('ORGAN', .3, (0, -.03, .33), REDP); S.text('♪' if False else 'THE', .16, (-.68, -.03, .33), BLUE); S.text('LOFT', .16, (.68, -.03, .33), BLUE); S.box((2.3, .14, .06), (0, .02, .75), BRASS, bev=.015)
    for k in range(15): x = -.98 + k * .14; h = 1.5 + .75 * abs(math.cos(k * pi / 14)); S.cyl(.055, h, (x, .92, .3 + h / 2), BRASS if k % 2 else GALV, seg=12, bev=.01); S.lathe([(.058, 0), (.02, .1), (0, .1)], (x, .92, .3 + h), BRASS, 10); S.box((.06, .02, .05), (x, .862, .75), DARK, bev=0)
    S.box((1.0, .34, .7), (.0, .3, .45), OAK, bev=.02); [S.box((.85, .1, .03), (0, .42 + q * .09, .84 + q * .07), WHITE, bev=.005) for q in range(2)]; S.box((.5, .02, .25), (0, .2, .97), PAPER, bev=.004)
# =============================================================== HOME BENCH BAY (coach stands at x -7.2, z 3.5..7.5)
S.group('bench'); FB = .15
S.box((2.2, 6.0, .04), (-7.72, -5.6, FB - .02), RUB, bev=0); [S.box((.03, 5.9, .008), (-6.75 - k * .09, -5.6, FB + .003), RUB, bev=0) for k in range(22)]
bx = -HX - dt(2)      # back wall of the bay: x = -8.85
for k in range(20): y = -2.75 - k * .3; S.box((.04, .29, 1.02), (bx + .02, y, FB + .5), TEAL, bev=.008); S.box((.04, .29, .5), (bx + .02, y, 1.42), CREAM, bev=.008)
S.box((.08, 6.0, .06), (bx + .03, -5.6, 1.18), REDP, bev=.01); S.box((.12, 6.0, .06), (bx + .03, -5.6, 1.7), OAK, bev=.012); [S.box((.05, 5.95, .1), (bx + .05, -5.6, FB + .05), BLACK, bev=.01)]
S.pipe([(bx + .05, -2.6, 2.15), (bx + .05, -8.6, 2.15)], .025, STEEL, seg=8); [S.pipe([(bx + .05, y, 1.7), (bx + .05, y, 2.15)], .02, STEEL, seg=8) for y in (-2.65, -4.1, -5.6, -7.1, -8.55)]
for y in (-2.62, -8.58): S.box((2.0, .06, 1.35), (-7.62, y, FB + .62), TEAL, bev=.01); S.box((2.0, .1, .06), (-7.62, y, 1.46), REDP, bev=.012)
for k in range(3): S.box((.075, 4.6, .04), (-6.74 - k * .085, -5.85, .62), OAK, bev=.012)     # the players' bench
for y in (-3.8, -5.1, -6.6, -7.95): S.box((.24, .07, .46), (-6.82, y, .38), OAKD, bev=.012)
S.text('HOME BENCH', .3, (bx + .055, -5.6, 1.44), REDP, rot=(pi / 2, 0, pi / 2), sp=1.1)
def stick(tape, m=ASH, L=1.35):
    S.box((.03, .02, L), (0, 0, L / 2 + .04), m, bev=.005); S.box((.31, .015, .065), (.135, 0, .035), m, bev=.006, rot=(0, -.06, 0)); S.box((.2, .02, .07), (.17, 0, .036), tape, bev=.006, rot=(0, -.06, 0)); S.box((.034, .026, .14), (0, 0, L - .02), CLW if tape == INK else INK, bev=.005); [S.box((.032, .022, .014), (0, 0, .85 + q * .06), REDP, bev=0) for q in range(3)]
with S.at(bx + .22, -3.5, FB):    # stick rack
    [S.box((.3, .05, 1.25), (0, q * .62, .62), OAKD, bev=.01) for q in (-1, 1)]; [S.box((.05, 1.25, .08), (.13, 0, z), OAKD, bev=.01) for z in (.3, 1.05)]; S.box((.32, 1.25, .04), (0, 0, .06), OAKD, bev=.01)
    for k in range(9):
        with S.at(-.02 + .06 * (k % 2), -.52 + k * .13, .08, rz=pi / 2 + J(.25), rx=J(.04)): stick([INK, CLW][k % 2], [ASH, PINE][k % 3 == 0], 1.5)
def bottle(x, y, z, m, cap=REDP, h=.2): S.cyl(.042, h, (x, y, z + h / 2), m, seg=14, bev=.02); S.cyl(.018, .06, (x, y, z + h + .02), cap, seg=8); S.box((.004, .06, .07), (x + .042, y, z + h * .5), PAPER, bev=0)
with S.at(bx + .28, -5.2, FB):   # table: water bottles, tape, first aid
    S.box((.46, 1.5, .05), (0, 0, .72), OAK, bev=.012); [S.box((.05, .05, .7), (a * .18, b * .68, .35), OAKD, bev=.008) for a in (-1, 1) for b in (-1, 1)]; S.box((.4, 1.4, .035), (0, 0, .25), OAK, bev=.01)
    for k in range(7): bottle(.08 + .09 * (k % 2), .6 - k * .1, .745, [BOTG, WHITE, BOTB][k % 3], [REDP, BLACK][k % 2])
    for k in range(5): S.cyl(.05, .035, (.1, -.28 - (k % 3) * .11 , .765 + (k // 3) * .036), [CLW, INK, CLR][k % 3], seg=16, bev=.005)
    S.model('first_aid_box', (-.05, -.55, .745), sc=1.0, rz=pi / 2, tris=2500); [S.box((.34, .28, .05), (0, .4 - .33 * (k // 4), .3 + (k % 4) * .052), [CLT, CLW][k % 2], bev=.018, seg=2) for k in range(8)]
with S.at(bx + .32, -6.75, FB):  # skate sharpening box
    S.box((.5, .8, .55), (0, 0, .3), REDP, bev=.02); [S.box((.52, .04, .57), (0, q * .37, .3), DSTEEL, bev=.006) for q in (-1, 1)]; S.box((.54, .84, .05), (0, 0, .6), REDP, bev=.015); S.text('SKATES\nSHARPENED', .15, (.258, 0, .32), WHITE, rot=(pi / 2, 0, pi / 2), line=.85)
    S.cyl(.14, .05, (0, .12, .79), GALV, 'y', 26, bev=.008); S.cyl(.03, .3, (0, .05, .79), STEEL, 'y', 10); S.box((.26, .22, .2), (0, -.14, .73), GRN, bev=.03); S.cyl(.02, .02, (.13, -.14, .75), REDP, 'x', 10); S.box((.12, .16, .01), (.12, .12, .72), STEEL, bev=.002)
for y, m in ((-7.45, CLT), (-7.75, CLR), (-8.05, CLT), (-8.35, CLB)):    # towels on hooks
    S.cyl(.012, .08, (bx + .07, y, 1.4), BRASS, 'x', 8); hang(lambda u, v: (bx + .09 + .02 * math.sin(u * 11 + y), y + (u - .5) * .24 * (.55 + .45 * v), 1.4 - .72 * v), 9, 10, [m, CLB if m is CLT else CLW], lambda u, v: 1 if .8 < v < .88 or .7 < v < .74 else 0)
def bucket(x, y, z, m=GALV, inn='puck'):
    with S.at(x, y, z):
        S.lathe([(0, .005), (.115, .005), (.15, .27), (.158, .27), (.158, .285), (.145, .285), (.115, .02), (0, .02)], (0, 0, 0), m, 24); S.pipe([(-.152, 0, .27), (-.13, .1, .2), (0, .15, .16), (.13, .1, .2), (.152, 0, .27)], .007, STEEL, seg=5, fil=.08); S.cyl(.145, .02, (0, 0, .2), BOTB if inn == 'w' else m, seg=20)
        if inn == 'puck': [S.cyl(.042, .028, (.08 * math.cos(k * 1.1) * (k < 6), .08 * math.sin(k * 1.1) * (k < 6), .235 + (k % 3) * .014 + (k >= 6) * .03), INK, seg=14, bev=.004, rot=(J(.5), J(.5), 0)) for k in range(8)]
        else: S.grid(lambda u, v: (-.1 + u * .22, -.16 + .3 * v, .29 + .02 * math.sin(v * 9) - (.12 if v < .1 else 0)), 5, 8, CLT)
bucket(bx + .3, -7.75, FB); bucket(bx + .62, -8.2, FB, GALV, 'w'); bucket(-6.8, -3.35, FB, GALV, 'w')
for k in range(5): bottle(-6.79, -4.5 - k * .14, .64, [WHITE, BOTG][k % 2], REDP, .17)      # bottles on the bench
S.grid(lambda u, v: (-6.7 - u * .24, -6.2 - v * .4, .648 + .008 * math.sin(v * 15)), 5, 10, [CLT, CLR], lambda u, v: 1 if .1 < v < .2 or .8 < v < .9 else 0); S.grid(lambda u, v: (-6.7 - .02 * math.sin(u * 9), -7.0 - u * .3, .65 - v * .3), 8, 6, CLT)
with S.at(-6.66, -7.6, 1.1): S.box((.09, .16, .06), (.0, 0, .03), LEA, bev=.02)
for k, y in enumerate((-4.35, -4.5, -6.05, -7.25)):     # sticks leaning on the back rail over the wall
    with S.at(bx + .5, y, FB, rz=pi / 2, rx=.0, ry=0):
        with S.at(0, 0, 0, rx=-.2): stick([INK, CLW][k % 2], ASH, 1.5)
S.sph(.0001, (0, 0, -1), INK, seg=4) if False else None
# ---- opposite side: timekeeper's table and penalty box
S.group('bench')
with fr((BAYR[0] + BAYR[1]) / 2, .1, .15):
    S.box((4.2, 1.35, .04), (0, .68, -.0), RUB, bev=0); S.box((4.2, .05, 1.2), (0, 1.32, .6), TEAL, bev=.01); S.box((4.2, .09, .06), (0, 1.3, 1.22), REDP, bev=.012); [S.box((.06, 1.3, 1.25), (q * 2.08, .68, .62), TEAL, bev=.01) for q in (-1, 1)]; S.box((.05, 1.2, 1.1), (.55, .68, .55), CREAM, bev=.01)
    S.box((2.3, .45, .05), (-.75, .3, .78), OAK, bev=.012); S.box((2.3, .04, .7), (-.75, .52, .4), OAKD, bev=.01); S.box((1.2, .35, .06), (1.3, 1.0, .45), OAK, bev=.012); S.text('TIMEKEEPER', .26, (-.8, 1.29, 1.02), CREAM); S.text('PENALTY BOX', .22, (1.32, 1.29, 1.02), YEL); S.box((1.35, .03, .3), (1.32, 1.298, 1.02), INK, bev=0)
    S.lathe([(.11, 0), (.1, .04), (.05, .09), (0, .1)], (-1.45, .26, .84), BRASS, 18); S.cyl(.015, .04, (-1.45, .26, .95), BRASS, seg=8); S.box((.34, .24, .02), (-.7, .28, .815), PAPER, bev=.003); S.cyl(.035, .1, (-.35, .32, .855), WHITE, seg=12); S.model('desk_lamp', (.1, .32, .805), rz=.4, sc=.8, tris=2500)
    S.model('megaphone', (-1.05, .3, .805), rz=.5, sc=.8, tris=2500)
# =============================================================== THE CROWD (atlas e / f): pearly round heads, dot eyes, 1959 coats and hats
HEADS = [mat('hd%d' % i, c, var=.012, grime=.12) for i, c in enumerate(['#fbf7f1', '#f6f1f4', '#fff6ea'])]
CO = [mat('co%d' % i, c, 'cloth', grime=.3, var=.035) for i, c in enumerate(['#b5302e', '#2d5296', '#2f7d58', '#d49a35', '#c98f58', '#7c3b52', '#2b8689', '#8790a4', '#5b4a78', '#d9643a', '#4a7fb8', '#eadfc6', '#3b4a63', '#c55a78'])]
HR = [mat('hr%d' % i, c, 'flat', grime=.2) for i, c in enumerate(['#2c211f', '#5a3420', '#a8622c', '#e0b050', '#b9b6b8', '#8a3a22'])]
HT = [mat('ht%d' % i, c, 'cloth', grime=.2, var=.03) for i, c in enumerate(['#5c5a66', '#8a6240', '#34406a', '#c23330', '#3d7a5c', '#dcb050', '#a89c88', '#f0e8d8'])]; TROU = [mat('tr%d' % i, c, 'cloth', grime=.2) for i, c in enumerate(['#3a3d50', '#5a4a40', '#6a6f7e'])]; TONG = mat('tong', '#e0574f', 'flat', grime=0)
hx, hy, hz = .255, .17, .24
def person(lod, stand=0, pose=None, coat=None, hat=None, face=None, legs=True):
    """seated person, feet on z 0, looks along -y; stand = extra height of a standing one"""
    seg = [16, 12, 9][lod]; co = coat or r.choice(CO); sc_ = r.choice([c for c in CO if c is not co]); hd = r.choice(HEADS); hr = r.choice(HR); z = 1.24 + J(.035) + stand; tilt = J(.09); fem = r.random() < .42; ps = [6, 5, 4][lod]
    sh = z - .3; b0 = .36 + stand * .85; w = r.uniform(.185, .215)
    S.lathe([(w * .8, b0 - .1), (w * 1.06, b0 + .1), (w * 1.0, b0 + .28), (w * .9, sh - .06), (w * .55, sh + .04), (.07, sh + .1)], (0, .06, 0), co, [12, 8, 6][lod], sc=(1, .78, 1))
    if legs:
        tm = co if fem else r.choice(TROU)
        for q in (-1, 1):
            if stand: S.pipe([(q * .09, .06, b0 + .05), (q * .1, .05, -.08)], .06, tm, seg=ps)
            else: S.pipe([(q * .1, .02, .46), (q * .12, -.3, .5), (q * .12, -.32, -.08)], .068, tm, seg=ps, fil=.08, arc=2)
    with S.at(0, 0, z, ry=tilt, rx=J(.05)):
        S.sph(1, (0, 0, 0), hd, sc=(hx, hy, hz), seg=[20, 16, 12][lod])
        def on(x, zz, o=.006): return (x, -hy * math.sqrt(max(.05, 1 - (x / hx) ** 2 - (zz / hz) ** 2)) - o, zz)
        def blob(x, zz, a, b, m, n=[10, 8, 6][lod], o=.006): S.add([on(x + a * math.cos(i * math.tau / n), zz + b * math.sin(i * math.tau / n), o) for i in range(n)], [list(range(n))], m)
        gx = J(.02); e = 1 if lod < 2 else 1.2
        for q in (-1, 1): blob(gx + q * .078, .0, .021 * e, .029 * e, INK)
        f = face or r.choice(['smile', 'smile', 'o', 'shout', 'flat', 'smile'])
        if f == 'smile' or f == 'flat':
            n = 5 if lod < 2 else 3; k = .035 if f == 'smile' else .004; ww = .055; V = [on(gx + ww * (2 * i / n - 1), -.105 + k * (2 * i / n - 1) ** 2 + o) for i in range(n + 1) for o in (-.007 * e, .007 * e)]; S.add(V, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(n)], INK)
        elif f == 'o': blob(gx, -.105, .024, .03, INK)
        else: blob(gx, -.105, .05, .042, INK); blob(gx, -.122, .03, .018, TONG, o=.011)
        if lod == 0:
            bt = J(.25)
            for q in (-1, 1): P = [on(gx + q * (.05 + .05 * t), .062 + .012 * math.sin(pi * t) + q * bt * .03 + dz) for t in (0, .5, 1) for dz in (0, .011)]; S.add(P, [[0, 2, 3, 1], [2, 4, 5, 3]], hr if hr is not HR[4] else INK)
        # hair and hat
        def cap(m, k=1.06, tb=-.42, zs=1.03, up=.0): S.lathe([(math.cos(a), math.sin(a)) for a in [i * pi / 2 / 4 for i in range(5)]], (0, .012, .035 + up), m, seg, rot=(tb, 0, 0), sc=(hx * k, hy * k * 1.1, hz * zs * .9))
        h = hat or r.choice(['fedora', 'fedora', 'cap', 'toque', 'toque', 'scarf', 'beret', 'pill', 'none', 'none', 'cap'] if fem else ['fedora', 'fedora', 'fedora', 'cap', 'cap', 'toque', 'toque', 'none', 'none', 'flap']); hm = r.choice(HT)
        if fem and h in ('cap', 'fedora') and hat is None: h = 'beret'
        if h != 'scarf':
            cap(hr)
            if fem: [S.sph(1, (q * hx * .93, .05, -.06), hr, sc=(.07, .1, .15), seg=[8, 6, 6][lod]) for q in (-1, 1)]
        if h == 'fedora':
            with S.at(0, .0, .115, rx=-.1): S.lathe([(0, -.012), (1.0, -.012), (1.03, .01), (.7, .012), (.68, .06), (.6, .19), (.45, .215), (0, .185)], (0, .01, 0), hm, seg + 2, sc=(.34, .27, 1)); lod < 2 and S.lathe([(.7, .012), (.685, .055)], (0, .01, 0), INK if hm is not HT[0] else HT[3], seg + 2, sc=(.348, .277, 1))
        elif h == 'cap': S.lathe([(1.0, 0), (1.06, .05), (.95, .11), (.5, .15), (0, .16)], (0, .02, .1), hm, seg, sc=(.265, .23, 1), rot=(-.1, 0, 0)); S.lathe([(0, .0), (1, -.01), (1, .012), (0, .02)], (0, -.12, .1), hm, seg, sc=(.17, .12, 1), rot=(.18, 0, 0))
        elif h == 'toque':
            S.lathe([(1.0, 0), (1.0, .06), (.86, .14), (.5, .21), (0, .235)], (0, .015, .085), hm, seg, sc=(.262, .195, 1), rot=(-.12, 0, 0)); S.lathe([(1.0, -.03), (1.08, .0), (1.08, .035), (1.0, .06)], (0, .015, .085), r.choice(HT), seg, sc=(.262, .195, 1), rot=(-.12, 0, 0)); S.sph(.06, (0, .045, .34), HT[7], seg=8 if lod < 2 else 6)
        elif h == 'beret': S.lathe([(.8, 0), (1.1, .04), (1.0, .1), (.5, .14), (0, .15)], (.03, .03, .12), hm, seg, sc=(.25, .2, 1), rot=(-.15, .16, 0))
        elif h == 'pill': S.cyl(.15, .1, (0, .03, .23), hm, seg=seg, bev=.015, rot=(-.15, 0, 0))
        elif h == 'scarf': S.lathe([(math.cos(a), math.sin(a)) for a in [-1.0 + i * (pi / 2 + 1.0) / 6 for i in range(7)]], (0, .085, .0), hm, seg, rot=(-.2, 0, 0), sc=(hx * 1.12, hy * 1.2, hz * 1.13)); S.box((.12, .06, .06), (0, -.1, -.24), hm, bev=.02, seg=1)
        elif h == 'flap': S.lathe([(1.0, 0), (1.04, .08), (.8, .17), (0, .2)], (0, .015, .09), hm, seg, sc=(.262, .19, 1), rot=(-.1, 0, 0)); [S.box((.05, .12, .2), (q * .255, .02, .0), hm, bev=.02, seg=1) for q in (-1, 1)]; S.box((.32, .05, .09), (0, -.14, .15), HT[6], bev=.02, seg=1)
    # neck wear
    u = r.random()
    if u < .55: S.lathe([(.12, -.05), (.155, -.01), (.15, .04), (.1, .07)], (0, .03, sh + .03), sc_, seg, sc=(1, .85, 1)); S.box((.075, .035, .28), (.06, -.125, sh - .13), sc_, bev=.01 if lod < 2 else 0, seg=1, rot=(-.12, 0, J(.1)))
    elif lod < 2: S.prism([(-.075, sh + .05), (0, sh - .19), (.075, sh + .05)], -.155, -.09, HT[7]); S.box((.036, .012, .19), (0, -.16, sh - .07), sc_, bev=0, rot=(-.1, 0, 0))
    if lod == 0: [S.sph(.013, (0, -.165 - .004 * k, sh - .24 - k * .075), BRASS if co is not CO[3] else INK, seg=6) for k in range(2)]
    # arms
    p = pose or r.choice(['lap', 'lap', 'lap', 'clap', 'cup', 'up', 'flag', 'shout', 'corn', 'one'])
    A = lambda q, e, h_: (S.pipe([(q * w * .8, .05, sh - .03), e, h_], .042, co, seg=ps, fil=.07, arc=2), S.sph(.045, h_, hd if u > .3 else sc_, seg=[8, 6, 4][lod]))
    if p == 'up': [A(q, (q * .36, .0, sh + .05), (q * .36 + J(.05), -.03, sh + .42 + J(.06))) for q in (-1, 1)]
    elif p == 'clap': [A(q, (q * .29, -.1, sh - .28), (q * .035, -.3, sh - .1)) for q in (-1, 1)]
    elif p == 'shout': [A(q, (q * .36, -.12, sh - .15), (q * .15, -.22, sh + .13)) for q in (-1, 1)]
    else:
        A(-1, (-.29, -.03, sh - .3), (-.1, -.27, sh - .36))
        if p == 'lap': A(1, (.29, -.03, sh - .3), (.1, -.27, sh - .36))
        elif p == 'one': A(1, (.37, .0, sh + .02), (.4, -.05, sh + .4))
        elif p == 'cup': A(1, (.3, -.08, sh - .28), (.14, -.3, sh - .12)); S.cyl(.036, .1, (.14, -.33, sh - .07), HT[7], seg=8, bev=0, r2=.045)
        elif p == 'corn': A(1, (.3, -.08, sh - .3), (.1, -.28, sh - .24)); S.box((.14, .1, .18), (0, -.33, sh - .24), HT[3], bev=0); S.box((.05, .104, .184), (0, -.33, sh - .24), HT[7], bev=0); [S.sph(.036, (-.045 + .045 * (k % 3), -.35 + .04 * (k // 3), sh - .14), HT[5] if k % 2 else HT[7], seg=6) for k in range(5)]
        elif p == 'flag': fx = .38 + J(.04); A(1, (.36, .0, sh + .0), (fx, -.06, sh + .34)); S.pipe([(fx, -.06, sh + .2), (fx + .03, -.07, sh + .85)], .01, HT[5], seg=4); c = r.choice([CO[0], CO[1], CO[3], CO[2]]); V = [(fx + .03, -.07, sh + .84), (fx + .03, -.07, sh + .6), (fx + .44, -.1, sh + .74)]; S.add(V + [(a, b - .008, c_) for a, b, c_ in V], [[2, 1, 0], [3, 4, 5]], c)
CN = [0, 0, 0]
def crowd(s, d, z, i, k, **kw):
    p, n, _ = ring(s); X, Y = p.x + n.x * d, p.y + n.y * d; h = hot(X, Y, z + 1); lod = 0 if h < 7.6 else 1 if h < 12.5 else 2
    t = Vector((0 - X, -1.0 - Y)).normalized(); v = (-n).lerp(t, .55).normalized(); a = math.atan2(v.x, -v.y); S.group('ef'[(i + k) % 2]); CN[lod] += 1
    with S.at(X, Y, z, rz=a + J(.12)): person(lod, **kw)
for s, d, z, i, k in SPOTS + BSP:
    if r.random() < .965:
        st = r.random() < (.09 if i in (6, 12) else .025); crowd(s, d + J(.02), z, i, k, **({'stand': .42, 'pose': r.choice(['up', 'one', 'flag', 'shout'])} if st else {}))
def solo(s, d, z, g, face_rink=True, turn=0, **kw):
    p, n, _ = ring(s); S.group(g)
    with fr(s, d, z, turn=turn): person(0, **kw)
solo(-1.55, .75, .35, 'e', hat='cap', pose='lap', face='flat', coat=CO[1], stand=.27)                     # goal judge
solo(2.65, DB - .5, ZB - .15, 'f', hat='none', pose='shout', face='shout', coat=CO[4], legs=False); solo(3.6, DB - .5, ZB - .15, 'e', hat='none', pose='lap', face='smile', coat=CO[2], legs=False)   # radio
solo(-3.1, DB - .28, ZB - .1, 'f', hat='pill', pose='lap', coat=CO[13], face='smile', legs=False)                       # organist
S.group('e')
with S.at(-4.1, 7.75, 2.15, rz=.35): person(0, stand=.42, hat='cap', pose='clap', coat=CO[3], face='flat')     # newsreel cameraman
solo((BAYR[0] + BAYR[1]) / 2 + 1.25, .95, .15, 'f', hat='fedora', pose='lap', coat=CO[12], face='flat', stand=.1); solo((BAYR[0] + BAYR[1]) / 2 + .3, .95, .15, 'e', hat='none', pose='lap', coat=CO[0], stand=.1)
for s, d, z, g in ((AIS[7], dt(2) + .3, zt(2), 'e'), (AIS[1], dt(1) + .3, zt(1), 'f'), (AIS[8], dt(4) + .3, zt(4), 'f'), (AIS[4], dt(2) + .3, zt(2), 'e')):    # vendors on the aisle steps
    solo(s, d, z, g, stand=.42, hat='cap', pose='shout', coat=CO[11], face='shout')
    with fr(s, d, z): S.box((.5, .3, .1), (0, -.34, 1.12), CO[0], bev=.012); [S.box((.075, .07, .15), (-.19 + q * .095, -.38, 1.2), HT[7] if q % 2 else HT[5], bev=0) for q in range(5)]
print('CROWD', CN)
# =============================================================== LIGHT
def lite(loc, look, size, power, col='#ffffff', sy=None): area(loc, look, size, power, col, sy); o = [q for q in bpy.data.objects if q.type == 'LIGHT'][-1]; [setattr(q, 'visible_camera', False) for q in bpy.data.objects if q.type == 'LIGHT']
world('#8296c8', .6)
for y in (3, -4, -11, -17): lite((0, y, 8.6), (0, y, 0), 5, 400, '#f3f8ff')
lite((0, -5, 6.2), (0, 11, 3.6), 5, 820, '#fff0dc', 2.5); lite((0, -10, 6.2), (0, -26, 3.8), 5, 820, '#fff0dc', 2.5)          # stands from over the ice
for q in (-1, 1): lite((q * -2.5, 0, 6.2), (q * 10, 0, 3.4), 8, 700, '#fff0dc', 2.5); lite((q * -2.5, -11, 6.2), (q * 10, -11, 3.4), 9, 700, '#fff0dc', 2.5)
for y in (6, -5, -16): lite((0, y, 8.2), (0, y, 13), 8, 260, '#ffe2b8')                                                      # roof
VIEWS = {'goal': ((.6, -6.5, 1.7), (0, 2.0, 1.75), 4.6), 'close': ((-1.6, -3.0, 1.5), (.4, 3, 1.5), 3.4), 'low': ((2.5, -7, 1.0), (-.6, 4, 2.6), 6), 'rev': ((-.8, 2.6, 1.8), (.3, -9, 3.2), 7.5), 'bench': ((1.5, -5.4, 1.6), (-7.2, -5.6, 1.5), 4.6), 'right': ((-3, -5, 1.8), (6.5, -8, 2.2), 5.5), 'wide': ((0, -19, 7), (0, 2, 1), 13), 'crowd': ((0, 0, 2.2), (-2.5, 8.6, 3.0), 3.2), 'corner': ((2, -5, 2), (-6, 6, 2.6), 6.5), 'bay': ((-3.6, -4.6, 3.4), (-7.9, -5.7, .7), 4.6), 'top': ((0, -6, 2.0), (0, 11, 6.5), 9)}
ATLAS = {'a': ['ice', 'boards', 'goal', 'posts'], 'n': ['net', 'wire'], 'b': ['stand', 'roof'], 'c': ['props', 'signs', 'bench', 'lamps'], 'e': ['e'], 'f': ['f']}
EYES = [(x, y, z) for x in (-4, 0, 4) for y in (-9, -5.5, -2, 1.2) for z in (1, 3)] + [(-.9, 2.6, 1.2), (.9, 2.6, 2.5), (-1.8, 2.8, 1.8), (1.8, 2.8, 1.8), (0, -19, 7), (-1, -18, 6.6), (1, -18, 6.6), (3, -5.6, 1.6), (0, -13, 4.5), (-2.5, 3.2, .6), (2.5, 3.2, .6)]
# =============================================================== bake: same as bset.bake, with sharper texels near the cameras and a crowd that can bob
def cull2(O, eyes):
    bset_cull([o for k, o in O.items() if k not in 'ef'], eyes)
    # the crowd bobs (+-6 cm, e against f): a person's face goes only if no eye can see it in any of three bob states; neighbours of kept faces stay
    rr = random.Random(5); eyes = list(eyes) + [(rr.uniform(-4, 4), rr.uniform(-9, 1), rr.uniform(.8, 3.2)) for _ in range(26)] + [(rr.uniform(-1.5, 1.5), rr.uniform(-20, -11), rr.uniform(4, 7.2)) for _ in range(8)]
    def tris(o): me = o.data; me.calc_loop_triangles(); c = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', c); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); return c.reshape(-1, 3), t.reshape(-1, 3)
    geo = {k: tris(o) for k, o in O.items() if k not in ('net', 'wire')}; keep = {k: np.zeros(len(O[k].data.polygons), bool) for k in 'ef'}; E = [Vector(e) for e in eyes]
    for de, df in ((0, 0), (.06, -.06), (-.06, .06)):
        V, P, n = [], [], 0
        for k, (c, t) in geo.items(): V.append(c + [0, 0, {'e': de, 'f': df}.get(k, 0)]); P.append(t + n); n += len(c)
        bvh = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(P).tolist())
        for k, dz in (('e', de), ('f', df)):
            up = Vector((0, 0, dz)); co = [v.co + up for v in O[k].data.vertices]; kp = keep[k]
            for p in O[k].data.polygons:
                if kp[p.index]: continue
                c = p.center + up; nn = p.normal; pts = [c] + ([c.lerp(co[i], .9) for i in p.vertices[:8]] if p.area > .0006 else [])
                for e in E:
                    if (e - c).dot(nn) <= 0: continue
                    if any(bvh.ray_cast(q + nn * .003, (e - q).normalized(), (e - q).length)[0] is None for q in pts): kp[p.index] = True; break
    for k in 'ef':
        me = O[k].data; bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); ok = set(np.nonzero(keep[k])[0].tolist()); ok |= {g.index for i in list(ok) for ed in bm.faces[i].edges for g in ed.link_faces if any((Vector(e) - g.calc_center_median()).dot(g.normal) > 0 for e in eyes[:12])}
        n = len(bm.faces); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.index not in ok], context='FACES'); bm.to_mesh(me); bm.free(); print('CULL', k, n, '->', len(me.polygons))
def weigh(o):
    """scale every UV island by how close cameras get to it"""
    bpy.ops.object.mode_set(mode='OBJECT'); me = o.data; nl = len(me.loops); uv = np.empty(nl * 2, np.float32); lay = me.uv_layers['LM']; lay.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    vi = np.empty(nl, int); me.loops.foreach_get('vertex_index', vi); np_ = len(me.polygons); ls = np.empty(np_, int); lt = np.empty(np_, int); me.polygons.foreach_get('loop_start', ls); me.polygons.foreach_get('loop_total', lt); c = np.empty(np_ * 3); me.polygons.foreach_get('center', c); c = c.reshape(-1, 3); ar = np.empty(np_); me.polygons.foreach_get('area', ar)
    par = list(range(np_)); seen = {}
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    key = np.round(uv * 2 ** 20).astype(np.int64); fl = np.repeat(np.arange(np_), lt)
    for f, v, a, b in zip(fl.tolist(), vi.tolist(), key[:, 0].tolist(), key[:, 1].tolist()):
        g = seen.setdefault((v, a, b), f)
        if g != f: x, y = find(g), find(f); par[y] = x
    root = np.array([find(i) for i in range(np_)]); _, isl = np.unique(root, return_inverse=True); n = isl.max() + 1; wa = np.bincount(isl, ar + 1e-9, n); C = np.stack([np.bincount(isl, (ar + 1e-9) * c[:, k], n) / wa for k in range(3)], 1)
    h = np.sqrt(np.maximum(0, np.abs(C[:, 0]) - 4) ** 2 + np.maximum(0, np.maximum(C[:, 1] - 2.6, -9 - C[:, 1])) ** 2 + np.maximum(0, np.maximum(C[:, 2] - 3, 1 - C[:, 2])) ** 2); w = np.clip(5.5 / (h + 2.5), .2, 1.15)
    li = isl[fl]; cu = np.stack([np.bincount(li, uv[:, k], n) / np.bincount(li, minlength=n) for k in (0, 1)], 1); uv = cu[li] + (uv - cu[li]) * w[li][:, None]; lay.data.foreach_set('uv', uv.astype(np.float32).ravel()); print('ISLANDS', o.name, n)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
cs = inspect.getsource(bset.cull)
for a, b in (('for i in p.vertices[:8]]', 'for i in p.vertices[:8]] + [c.lerp(co[i], .98) for i in p.vertices[:8]]'), ('if not ok: bad', 'if not ok and not (p.area > .06 and any((e - c).dot(nn) > 0 for e in E)): bad')): assert a in cs; cs = cs.replace(a, b)
exec(cs, bset.__dict__); bset_cull = bset.cull
KS = {'a': 1, 'b': .75, 'c': .75, 'e': .625, 'f': .625, 'n': .25}      # atlas size relative to the command line
def ksize(k): a = sys.argv[sys.argv.index('--') + 3:]; return [int(float(a[i] if len(a) > i else d) * KS[k]) for i, d in ((0, 4096), (1, 2048))]
src = inspect.getsource(bset.bake)
for a, b in (('cull(list(O.values()), eyes)', 'cull2(O, eyes)'), ('obs = [O[n] for n in names]', 'obs = [O[n] for n in names]; size, lsize = ksize(key)'), ('bpy.ops.uv.average_islands_scale();', 'bpy.ops.uv.average_islands_scale(); weigh(o);')): assert a in src; src = src.replace(a, b)
bset.cull2, bset.weigh, bset.ksize = cull2, weigh, ksize; exec(src, bset.__dict__)
bset.main(S, VIEWS, 'rink1959', ATLAS, EYES)
