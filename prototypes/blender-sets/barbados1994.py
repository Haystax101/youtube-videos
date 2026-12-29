"""A small sunny Caribbean football ground, Bridgetown 1994 (the "own goal on purpose" story). Original set: every advert, sign and flag is invented.
Blender axes: x = x, y = -z(three), z = y(three). Pitch x -30..30, y -18..18. BARBADOS goal line x -30, GRENADA goal line x +30. Main stand y 21..30 (three z -21..-30).
Live three.js parts (grass, white lines, goals, nets, digits, flags) are in barbados1994.js.

  /tmp/bl.sh barbados1994.py preview /tmp/b.png home,away,stand,wide 35 8   |   bake OUTDIR 4096 2048 32
Atlases: h home end, a away end, s main stand + scoreboard + dugouts, b hills / houses / sea, n near side (hide it when the camera stands behind it), e f stand crowd, u v home crowd, w x away crowd.
Each end has its own sun (light linking), so both terraces are sunlit from upper left / right front instead of one being a dark back-lit wall."""
import sys, os, inspect; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud, bset
from bset import *
reset(); S = Set(); r = random.Random(94); pi = math.pi
_text = S.text; S.text = lambda *a, **k: _text(*a, **{'ext': 0, **k})
def J(a): return r.uniform(-a, a)
def B(size, loc, m, rot=(0, 0, 0)): S.box(size, loc, m, bev=0, rot=rot)
def hang(fn, nu, nv, m, mids=None): S.grid(lambda u, v: fn(1 - u, v), nu, nv, m, (lambda u, v: mids(1 - u, v)) if mids else None)
# =============================================================== palette: sun-washed Caribbean paint
P_ = lambda n, c, w='#f4ead2', a=.3, **k: mat(n, c, wear=w, wearamt=a, **{'var': .07, 'grime': .3, **k})
WHITE = P_('white', '#fbf6ea', '#b9b0a0'); CREAM = P_('cream', '#ffe9bd', '#c9a97a'); BLUE = P_('blue', '#1f56c8', '#8fb0ea'); NAVY = P_('navy', '#17337c', '#6a86c0'); YEL = P_('yel', '#ffc727', '#fff0b8'); RED = P_('red', '#e0322c', '#f3a890'); GRN = P_('grn', '#1f9a56', '#a8dcb0')
TURQ = P_('turq', '#25b5b0', '#c8f0e4'); CORAL = P_('coral', '#ff7a55', '#ffd0b8'); PINK = P_('pink', '#ff8fb0', '#ffe0ea'); LILAC = P_('lilac', '#a98be0', '#e2d6fa'); LIME = P_('lime', '#a8d63a', '#e8f6b8'); ORNG = P_('orng', '#ff9a2b', '#ffe0a8'); SKYB = P_('skyb', '#6cc4f2', '#dcf2ff')
STEEL = P_('steel', '#c3cbd2', '#eef2f4'); DST = P_('dst', '#5c6570', '#a8b0b8'); BLACK = P_('black', '#26252d', '#6a6a74'); INK = mat('ink', '#211f28', 'flat', grime=0); DARK = mat('dark', '#17161f', 'flat', grime=0); PAPER = mat('paper', '#fff6dc', var=.04, grime=.15)
CONC = mat('conc', '#e3d8c4', 'concrete', wear='#fff6e4', wearamt=.4, var=.08, grime=.4); WOOD = mat('wood', '#c98a4c', 'wood', wear='#eac08a', col2='#94602f', grime=.35); PLANK = mat('plank', '#e8bd80', 'wood', col2='#c08e55', grime=.3); TRUNK = mat('trunk', '#b08a62', 'wood', col2='#7f5d3e', grime=.3); TRUNKD = mat('trunkd', '#8c6a48', 'flat', grime=.2)
TIN = P_('tin', '#ff6a4a', '#ffd6c0', var=.08); TINW = P_('tinw', '#fff2dc', '#cbbba0', var=.06); TINB = P_('tinb', '#2f9fd8', '#d0ecfa', var=.08)
CLP = [mat('clpalm%d' % i, c, 'flat', grime=0) for i, c in enumerate(['#52bd48', '#3fae4c', '#7ccc48', '#b4dc58'])]; COCO = mat('coco', '#8f5a2c', 'flat', grime=.3)
CL = lambda n, c: mat('cl' + n, c, 'cloth', grime=.15, var=.05)
CLB, CLY, CLR, CLG, CLW, CLT, CLO, CLK = CL('b', '#2460d6'), CL('y', '#ffcb2e'), CL('r', '#e6332d'), CL('g', '#22a35a'), CL('w', '#fffaf0'), CL('t', '#2fc0b8'), CL('o', '#ff8a34'), CL('k', '#ff86b0')
BULB = mat('bulb', '#fff0c4', glow=4)
SAND = mat('sand', '#f7dca0', 'concrete', grime=0, var=.05); HG = [mat('hg%d' % i, c, grime=0, var=.1) for i, c in enumerate(['#6fbf4a', '#58ad4a', '#469a4c', '#7cc850'])]; TREE = [mat('tree%d' % i, c, grime=.25, var=.08) for i, c in enumerate(['#3f9a48', '#2f8745', '#56ad49', '#78bf45', '#e8563c'])]
def patches(m, cols, sc=.5):
    nt = m.node_tree; N, L = nt.nodes, nt.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); src = bs.inputs['Base Color'].links[0].from_socket; tc = N.new('ShaderNodeAttribute'); tc.attribute_name = 'tc'
    for i, (c, a) in enumerate(cols):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc * (1 + i * .8); n.inputs['Detail'].default_value = 2; mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (i * 7.3, i * 3.1, 0); L.new(tc.outputs['Vector'], mp.inputs['Vector']); L.new(mp.outputs[0], n.inputs['Vector'])
        g = N.new('ShaderNodeMapRange'); g.inputs[1].default_value, g.inputs[2].default_value, g.inputs[3].default_value, g.inputs[4].default_value = .5, .56, 0, a; L.new(n.outputs[0], g.inputs[0]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(g.outputs[0], x.inputs[0]); L.new(src, x.inputs[6]); x.inputs[7].default_value = lin(c); src = x.outputs[2]
    L.new(src, bs.inputs['Base Color'])
patches(HG[0], [('#4fa84c', .8), ('#8ccc52', .7), ('#3f9450', .6)], .3)
SEA = [mat('sea%d' % i, c, 'flat', grime=0) for i, c in enumerate(['#8af0dc', '#45dccf', '#1fc2cc', '#12a4c6', '#0f86bb'])]; FOAM = mat('foam', '#ffffff', 'flat', grime=0)
BUNT = [CLB, CLY, CLR, CLG, CLW, CLO]
def tfit(t, w, h, loc, m, font='impact', sp=1.02):
    """text as large as fits in w x h"""
    c = bpy.data.curves.new('q', 'FONT'); c.body = t; c.size = 1; c.space_character = sp; c.font = bpy.data.fonts.load(bset.FONTS[font], check_existing=True); o = bpy.data.objects.new('q', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); d = o.dimensions.copy(); bpy.data.objects.remove(o); bpy.data.curves.remove(c); S.text(t, min(w / d.x, h / d.y), loc, m, font=font, sp=sp)
def tri(P, m, y): S.add([(x, y, z) for x, z in P], [list(range(len(P)))], m, tc=[(x, z, 0) for x, z in P])
def disc(x, z, a, b, m, y, n=20): tri([(x + a * math.cos(i * math.tau / n), z + b * math.sin(i * math.tau / n)) for i in range(n)], m, y)
def star(x, z, R0, m, y, n=5, k=.42): tri([(x + (R0 if i % 2 == 0 else R0 * k) * math.sin(-i * pi / n), z + (R0 if i % 2 == 0 else R0 * k) * math.cos(i * pi / n)) for i in range(2 * n)], m, y)
# =============================================================== small kit
def palm(x, y, h=9, lean=(0, 0), n=11, L=3.4, seed=0, z0=0, lod=0):
    q = random.Random(seed or r.random()); T = lambda t: Vector((x + lean[0] * t ** 1.8, y + lean[1] * t ** 1.8, z0 + h * t)); ns = 9 if lod == 0 else 5
    S.pipe([T(i / ns) for i in range(ns + 1)], .15, TRUNK, seg=9 if lod == 0 else 5, fil=0); S.lathe([(.3, 0), (.24, .25), (.15, .7)], (x, y, z0 - .02), TRUNK, 9)
    if lod == 0:
        for i in range(int(h / .42)):
            t = (i + .7) * .42 / h
            if t < .97: p = T(t); S.lathe([(.152, -.05), (.185, .03), (.15, .05)], p, TRUNKD, 9)
    c = T(1)
    for k in range(5 if lod == 0 else 0): a = k * 1.26 + q.random(); S.sph(.15, c + Vector((math.cos(a) * .24, math.sin(a) * .24, -.2)), COCO, seg=8)
    for k in range(n):
        a = k * math.tau / n + q.uniform(-.2, .2); up = q.choice([.55, .3, .75, .1]); l = L * q.uniform(.85, 1.1); d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)); m = CLP[k % 3 if lod == 0 else k % 2]
        C = lambda t: c + d * l * (t - .12 * t * t) + Vector((0, 0, l * (up * t - (up + .62) * t * t))); nl = 13 if lod == 0 else 7
        V, F = [], []
        for i in range(nl):
            t = (i + .35) / nl; p, p2 = C(t), C(min(1, t + .75 / nl)); w = l * .3 * math.sin(pi * min(1, .14 + .86 * t)) ** .7 + .03
            for sd in (-1, 1):
                tip = p2 + s * sd * w + Vector((0, 0, -w * .5)) + d * l * .07; b = len(V); V += [p, p2, tip]; F.append([b, b + 1, b + 2] if (p2 - p).cross(tip - p).z > 0 else [b + 1, b, b + 2])      # lit side up
        S.add([tuple(v) for v in V], F, m)
        if lod == 0: S.pipe([C(i / 6) + Vector((0, 0, .015)) for i in range(7)], .022, CLP[3], seg=4, fil=0)
def pennants(a, b, sag=.5, n=20, size=.34):
    A, Bv = Vector(a), Vector(b); P = lambda t: A + (Bv - A) * t - Vector((0, 0, sag * 4 * t * (1 - t))); S.pipe([P(i / 10) for i in range(11)], .012, CLW, seg=4, fil=0); u = (Bv - A).normalized(); o = r.randrange(6)
    for k in range(n): p = P((k + .5) / n); w = (Bv - A).length / n * .4; S.add([tuple(v) for v in (p - u * w, p + u * w, p + Vector((J(.05), J(.05), -size)))], [[0, 1, 2]], BUNT[(k + o) % 6])
def parasol(x, y, z, rad=1.0, ms=(CLR, CLW), h=2.1):
    S.cyl(.025, h, (x, y, z + h / 2), WHITE, seg=6, bev=0); n = 8
    for k in range(n):
        a0, a1 = k * math.tau / n, (k + 1) * math.tau / n; c = (x, y, z + h + .32); p = lambda a, q, zz: (x + math.cos(a) * rad * q, y + math.sin(a) * rad * q, z + h + zz)
        S.add([c, p(a0, .6, .2), p(a1, .6, .2), p(a0, 1, 0), p(a1, 1, 0), p(a0, 1, -.12), p((a0 + a1) / 2, 1, -.18), p(a1, 1, -.12)], [[0, 1, 2], [1, 3, 4, 2], [3, 5, 6, 7, 4]], ms[k % 2])
    S.sph(.05, (x, y, z + h + .35), YEL, seg=6)
def ball(x, y, z=.11, R0=.11):
    S.sph(R0, (x, y, z), WHITE, seg=14)
    for a, b in ((0, 0), (1.25, .35), (-1.25, .35), (0, 1.15), (.6, -.8), (-.7, -.7), (2.4, .1)):
        d = Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b))); s = Vector((0, 0, 1)).cross(d).normalized() if abs(d.z) < .95 else Vector((1, 0, 0)); t = d.cross(s); S.add([tuple(Vector((x, y, z)) + (d * .94 + (s * math.cos(k * math.tau / 5) + t * math.sin(k * math.tau / 5)) * .36).normalized() * (R0 * 1.012)) for k in range(5)], [[4, 3, 2, 1, 0]], INK)
# ---- painted adverts (invented): local frame looks along -y
def i_coco(x, z, y): disc(x, z, .26, .24, COCO, y); disc(x, z, .2, .18, WHITE, y - .004); disc(x, z, .1, .09, SKYB, y - .008); tri([(x + .05, z + .1), (x + .09, z + .1), (x + .24, z + .4), (x + .2, z + .4)], RED, y - .012)
def i_sun(x, z, y): star(x, z, .32, ORNG, y, 10, .66); disc(x, z, .18, .18, YEL, y - .005)
def i_fish(x, z, y): disc(x, z, .27, .15, SKYB, y); tri([(x + .22, z), (x + .4, z + .17), (x + .4, z - .17)], SKYB, y); disc(x - .14, z + .03, .035, .035, INK, y - .005, 8)
def i_mango(x, z, y): disc(x, z - .03, .22, .25, ORNG, y); disc(x + .06, z + .02, .12, .14, YEL, y - .004); tri([(x, z + .2), (x + .2, z + .3), (x + .08, z + .18)], GRN, y - .005)
def i_wave(x, z, y): [tri([(x - .3 + k * .2, z - .15), (x - .1 + k * .2, z - .15), (x - .14 + k * .2, z + .16)], TURQ if k % 2 else WHITE, y - .004 * k) for k in range(3)]
def i_tyre(x, z, y): disc(x, z, .3, .3, INK, y); disc(x, z, .17, .17, STEEL, y - .004); disc(x, z, .06, .06, INK, y - .008)
def i_star(x, z, y): star(x, z, .32, YEL, y)
def i_leaf(x, z, y): tri([(x, z - .3), (x + .2, z), (x, z + .32), (x - .2, z)], LIME, y); tri([(x - .012, z - .32), (x + .012, z - .32), (x + .012, z + .2), (x - .012, z + .2)], GRN, y - .005)
ADS = [('COCO FIZZ', TURQ, WHITE, i_coco, 'impact'), ('SUNNY BUN', RED, YEL, i_sun, 'din'), ('MANGO MAX', LIME, NAVY, i_mango, 'impact'), ('REEF PAINTS', NAVY, SKYB, i_fish, 'din'), ('PALM FM 94', CORAL, WHITE, i_leaf, 'impact'), ('TURTLE TYRES', YEL, INK, i_tyre, 'din'), ('BIG WAVE ICE', BLUE, WHITE, i_wave, 'din'), ('GOLD TEETH GUM', PINK, NAVY, i_star, 'din'), ('ISLE HOPPER', ORNG, NAVY, i_wave, 'impact'), ('HOT PEPPER SOAP', GRN, YEL, i_sun, 'din')]
def advert(x, y, k, w=2.76, h=.92, z0=.1):
    t, bg, fg, ic, f = ADS[k % 10]
    with S.at(x, y, 0):
        S.box((w, .07, h + .08), (0, .05, z0 + h / 2), fg if fg is not INK else WHITE, bev=.012); B((w - .1, .02, h - .04), (0, .008, z0 + h / 2), bg); tfit(t, w - 1.0, h * .56, (.34, -.008, z0 + h / 2 - .01), fg, 'impact' if f == 'din' else f); ic(-w / 2 + .44, z0 + h / 2, -.01)
        [B((.07, .3, .06), (q * (w / 2 - .3), .22, z0 - .06), DST) for q in (-1, 1)]; [B((.06, .05, h * .9), (q * (w / 2 - .3), .11, z0 + h * .45), DST) for q in (-1, 1)]
# =============================================================== THE CROWD: pearly round heads, dot eyes, sunhats, team shirts, horns, drums, flags
HEADS = [mat('hd%d' % i, c, var=.012, grime=.12) for i, c in enumerate(['#fffaf3', '#f9f4f4', '#fff7ea'])]
SHIRT = {k: mat('co' + k, c, 'cloth', grime=.22, var=.035) for k, c in dict(b='#2460d6', y='#ffc62a', r='#e4322c', g='#1f9c55', w='#fff8ea', t='#2bbab4', o='#ff8a34', p='#ff7fa8', l='#9b78dc', s='#5cbcf0', n='#1d3f96', c='#ff6d4d').items()}
HR = [mat('hr%d' % i, c, 'flat', grime=.2) for i, c in enumerate(['#211a1c', '#2e2020', '#46291c', '#7a4522', '#b8b4b4'])]; STRAW = mat('straw', '#f6d482', 'wood', col2='#dcb25c', grime=.2); TONG = mat('tong', '#e0574f', 'flat', grime=0); HORN = mat('horn', '#ff3f8a', 'flat', grime=0)
MIX = {'home': 'bbbbbyyynsw', 'away': 'rrrrrggyygw', 'any': 'bbyyrrggwtoplsc'}
hx, hy, hz = .255, .175, .24
CN = [0, 0, 0]
def person(lod, team='any', stand=0, pose=None, hat=None, face=None, legs=False, coat=None):
    """fan, feet on z 0, looks along -y; stand = extra height of a standing one"""
    CN[lod] += 1; pal = MIX[team]; seg = [16, 12, 9][lod]; co = SHIRT[coat or r.choice(pal)]; tr = SHIRT[r.choice([c for c in pal if SHIRT[c] is not co])]; hd = r.choice(HEADS); hr = r.choice(HR); z = 1.24 + J(.035) + stand; tilt = J(.12); fem = r.random() < .45; ps = [6, 5, 4][lod]
    sh = z - .3; b0 = .36 + stand * .85; w = r.uniform(.185, .215); sv = lod < 2
    S.lathe([(w * .8, b0 - .1), (w * 1.06, b0 + .1), (w * 1.0, b0 + .28), (w * .9, sh - .06), (w * .55, sh + .04), (.07, sh + .1)], (0, .06, 0), co, [12, 9, 7][lod], sc=(1, .78, 1))
    if sv and r.random() < .6: S.lathe([(w * 1.09, b0 + .13), (w * 1.045, b0 + .24)], (0, .06, 0), tr, [12, 9, 7][lod], sc=(1, .785, 1))
    if legs:
        tm = SHIRT[r.choice('nwyt')]
        for q in (-1, 1): S.pipe([(q * .09, .06, b0 + .05), (q * .1, .05, b0 * .5)], .07, tm, seg=ps); S.pipe([(q * .1, .05, b0 * .5), (q * .1, .05, .02)], .035, hd, seg=ps); S.box((.1, .2, .07), (q * .1, .0, .035), INK, bev=.02, seg=1)
    with S.at(0, 0, z, ry=tilt, rx=J(.06)):
        S.sph(1, (0, 0, 0), hd, sc=(hx, hy, hz), seg=[20, 16, 12][lod])
        def on(x, zz, o=.006): return (x, -hy * math.sqrt(max(.05, 1 - (x / hx) ** 2 - (zz / hz) ** 2)) - o, zz)
        def blob(x, zz, a, b, m, n=[10, 8, 6][lod], o=.006): S.add([on(x + a * math.cos(i * math.tau / n), zz + b * math.sin(i * math.tau / n), o) for i in range(n)], [list(range(n))], m)
        gx = J(.03); e = 1 if lod < 2 else 1.25; f = face or r.choice(['smile', 'smile', 'grin', 'shout', 'shout', 'joy', 'o'])
        for q in (-1, 1):
            if f == 'joy': V = [on(gx + q * .078 + .032 * t, .0 + .022 * (1 - t * t) + o) for t in (-1, 0, 1) for o in (-.007 * e, .007 * e)]; S.add(V, [[0, 2, 3, 1], [2, 4, 5, 3]], INK)
            else: blob(gx + q * .078, .0, .021 * e, .029 * e, INK)
        if f == 'smile':
            n = 5 if lod < 2 else 3; ww = .06; V = [on(gx + ww * (2 * i / n - 1), -.108 + .038 * (2 * i / n - 1) ** 2 + o) for i in range(n + 1) for o in (-.007 * e, .007 * e)]; S.add(V, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(n)], INK)
        elif f == 'o': blob(gx, -.105, .026, .034, INK)
        elif f in ('grin', 'joy'): n = 7; V = [on(gx + .066 * math.cos(pi + i * pi / (n - 1)), -.078 + .066 * math.sin(pi + i * pi / (n - 1))) for i in range(n)]; S.add(V, [list(range(n))], INK); blob(gx, -.118, .028, .015, TONG, o=.011)
        else: blob(gx, -.105, .052, .045, INK); blob(gx, -.124, .03, .018, TONG, o=.011)
        if lod == 0:
            for q in (-1, 1): Q = [on(gx + q * (.05 + .05 * t), .068 + .012 * math.sin(pi * t) + dz) for t in (0, .5, 1) for dz in (0, .011)]; S.add(Q, [[0, 2, 3, 1], [2, 4, 5, 3]], HR[0])
        if r.random() < .14: [blob(gx + q * .15, -.05, .034, .012, tr) for q in (-1, 1)]; [blob(gx + q * .15, -.08, .034, .012, co) for q in (-1, 1)]     # face paint
        def cap(m, k=1.06, tb=-.42, zs=1.03, up=.0): S.lathe([(math.cos(a), math.sin(a)) for a in [i * pi / 2 / 4 for i in range(5)]], (0, .012, .035 + up), m, seg, rot=(tb, 0, 0), sc=(hx * k, hy * k * 1.1, hz * zs * .9))
        h = hat or r.choice(['none', 'afro', 'straw', 'straw', 'wrap', 'bun', 'cap', 'braid', 'visor'] if fem else ['none', 'none', 'cap', 'cap', 'cap', 'bucket', 'bucket', 'straw', 'afro', 'band', 'wig']); hm = SHIRT[r.choice(pal)]
        if h == 'afro': S.lathe([(math.cos(a), math.sin(a)) for a in [-.35 + i * (pi / 2 + .35) / 5 for i in range(6)]], (0, .06, .075), hr, seg, rot=(-.42, 0, 0), sc=(hx * 1.28, hy * 1.35, hz * 1.15))
        elif h == 'wig': [S.sph(.115, (math.cos(a) * .2, .05 + (k % 2) * .03, .12 + math.sin(a) * .15), [co, tr][k % 2], seg=[10, 8, 6][lod]) for k, a in enumerate([-.35 + i * (pi + .7) / 6 for i in range(7)])]
        elif h != 'wrap':
            cap(hr)
            if fem: [S.sph(1, (q * hx * .93, .05, -.06), hr, sc=(.07, .1, .16), seg=[8, 6, 6][lod]) for q in (-1, 1)]
        if h == 'cap': S.lathe([(1.0, 0), (1.05, .05), (.93, .12), (.5, .17), (0, .18)], (0, .02, .09), hm, seg, sc=(.265, .22, 1), rot=(-.1, 0, 0)); S.lathe([(0, .0), (1, -.01), (1, .014), (0, .02)], (0, -.14, .1), tr, seg, sc=(.17, .15, 1), rot=(.16, 0, 0))
        elif h == 'visor': S.lathe([(1.0, 0), (1.02, .06)], (0, .012, .09), hm, seg, sc=(.262, .2, 1), rot=(-.1, 0, 0)); S.lathe([(0, .0), (1, -.01), (1, .014), (0, .02)], (0, -.14, .1), hm, seg, sc=(.18, .15, 1), rot=(.14, 0, 0))
        elif h == 'straw':
            with S.at(0, .0, .12, rx=-.12): S.lathe([(0, -.012), (1.0, -.02), (1.03, .0), (.66, .016), (.62, .08), (.5, .18), (.3, .205), (0, .2)], (0, .01, 0), STRAW, seg + 2, sc=(.42, .34, 1)); lod < 2 and S.lathe([(.665, .016), (.64, .07)], (0, .01, 0), hm, seg + 2, sc=(.425, .345, 1))
        elif h == 'bucket':
            with S.at(0, .01, .1, rx=-.1): S.lathe([(1.0, -.05), (.74, .03), (.68, .15), (.6, .18), (0, .19)], (0, 0, 0), hm, seg, sc=(.36, .29, 1)); lod < 2 and S.lathe([(.755, .03), (.735, .07)], (0, 0, 0), tr, seg, sc=(.36, .29, 1))
        elif h == 'wrap': S.lathe([(math.cos(a), math.sin(a)) for a in [-.2 + i * (pi / 2 + .2) / 5 for i in range(6)]], (0, .05, .06), hm, seg, rot=(-.45, 0, 0), sc=(hx * 1.1, hy * 1.25, hz * 1.12)); S.sph(1, (.0, .07, .33), tr, sc=(.12, .1, .1), seg=[10, 8, 6][lod])
        elif h == 'bun': S.sph(.11, (0, .06, .29), hr, seg=[10, 8, 6][lod]); S.lathe([(.08, 0), (.085, .03)], (0, .06, .21), hm, 8)
        elif h == 'braid': [S.pipe([(q * .22, .04, .02), (q * .27, .02, -.14), (q * .25, .0, -.28)], .03, hr, seg=ps, fil=.05, arc=2) for q in (-1, 1)]; [S.sph(.035, (q * .25, .0, -.29), hm, seg=6) for q in (-1, 1)]
        elif h == 'band': S.lathe([(1.03, 0), (1.03, .055)], (0, .012, .085), tr, seg, sc=(.262, .195, 1), rot=(-.12, 0, 0))
    if r.random() < .4 and sv: S.lathe([(.12, -.05), (.155, -.01), (.15, .04), (.1, .07)], (0, .03, sh + .03), tr, seg, sc=(1, .85, 1)); B((.075, .03, .28), (.06, -.13, sh - .13), tr, rot=(-.12, 0, J(.1)))
    p = pose or r.choice(['lap', 'clap', 'clap', 'cup', 'up', 'up', 'up', 'flag', 'shout', 'one', 'one', 'horn', 'sway'])
    def A(q, e, h_):
        a = Vector((q * w * .8, .05, sh - .03)); e = Vector(e); m_ = a.lerp(e, .62); S.pipe([a, m_], .055, co, seg=ps, fil=0); S.pipe([a.lerp(e, .5), e, h_], .032, hd, seg=ps, fil=.07, arc=2); S.sph(.046, h_, hd, seg=[8, 6, 4][lod])
    if p == 'up': [A(q, (q * .36, .0, sh + .05), (q * .36 + J(.06), -.03, sh + .44 + J(.07))) for q in (-1, 1)]
    elif p == 'sway': s_ = r.choice((-1, 1)); [A(q, (q * .3 + s_ * .1, .0, sh + .12), (q * .22 + s_ * .3, -.05, sh + .46)) for q in (-1, 1)]
    elif p == 'clap': [A(q, (q * .29, -.1, sh - .28), (q * .035, -.3, sh - .1)) for q in (-1, 1)]
    elif p == 'shout': [A(q, (q * .36, -.12, sh - .15), (q * .15, -.22, sh + .13)) for q in (-1, 1)]
    elif p == 'drum':
        [A(q, (q * .32, -.12, sh - .2), (q * .16, -.36, sh - .16 + (q > 0) * .14)) for q in (-1, 1)]; S.cyl(.2, .26, (0, -.4, sh - .42), tr, seg=14, bev=.01); [S.cyl(.206, .035, (0, -.4, sh - .42 + d), YEL, seg=14, bev=0) for d in (-.12, .12)]; S.cyl(.19, .01, (0, -.4, sh - .283), PAPER, seg=14, bev=0); [S.pipe([(q * .16, -.38, sh - .15 + (q > 0) * .14), (q * .04, -.44, sh - .26 + (q > 0) * .16)], .012, WOOD, seg=4) for q in (-1, 1)]
    else:
        A(-1, (-.29, -.03, sh - .3), (-.1, -.27, sh - .36))
        if p == 'lap': A(1, (.29, -.03, sh - .3), (.1, -.27, sh - .36))
        elif p == 'one': A(1, (.37, .0, sh + .02), (.4, -.05, sh + .4))
        elif p == 'cup': A(1, (.3, -.08, sh - .28), (.14, -.3, sh - .12)); S.sph(.075, (.14, -.33, sh - .06), COCO, seg=8); S.pipe([(.14, -.33, sh), (.17, -.33, sh + .13)], .01, SHIRT['r'], seg=4)
        elif p == 'horn': A(1, (.34, -.14, sh + .06), (.1, -.34, sh + .2)); S.lathe([(.02, 0), (.025, .2), (.045, .34), (.1, .42)], (.0, -.2, sh + .19), tr if lod else HORN, 10, rot=(pi / 2 - .45, 0, .2))
        elif p == 'flag': fx = .38 + J(.04); A(1, (.36, .0, sh + .0), (fx, -.06, sh + .34)); S.pipe([(fx, -.06, sh + .2), (fx + .03, -.07, sh + 1.0)], .012, STRAW, seg=4); hang(lambda u, v: (fx + .03 + u * .55, -.07 + .05 * math.sin(u * 5), sh + .98 - v * .36 + .04 * math.sin(u * 4 + 1)), 6, 3, [co, tr], lambda u, v: 1 if .33 < v < .66 else 0)
# =============================================================== ONE END (local frame: x along the goal line, -y looks at the pitch, y = depth behind the goal line)
WE, V0, DR, ZR, Z0, NRE = 11.2, 5.2, .95, .56, 1.0, 5
def end(side):
    home = side == 'home'; g = 'h' if home else 'a'; C1, C2, C3 = (BLUE, YEL, NAVY) if home else (RED, GRN, YEL); K1, K2 = (CLB, CLY) if home else (CLR, CLG); nm = 'BARBADOS' if home else 'GRENADA'; ef = 'uv' if home else 'wx'
    with S.at(-30 if home else 30, 0, 0, rz=pi / 2 if home else -pi / 2):
        S.group('end_' + g)
        for i in range(8): B((2.8, 7.0, .02), (-9.8 + i * 2.8, 6.6, -.004), CONC)          # concrete apron
        for i in range(8): advert(-9.8 + i * 2.8, 3.3, i * 3 + (0 if home else 5))
        # terrace: coloured parapet, steps, back wall with a painted sunburst
        for i in range(8):
            x = -9.8 + i * 2.8; S.box((2.78, .16, Z0 + .5), (x, V0 - .08, (Z0 + .5) / 2), [C1, WHITE][i % 2], bev=.02); S.box((2.8, .26, .09), (x, V0 - .08, Z0 + .54), C2, bev=.02); [(disc(x + d, 1.24, .19, .19, [C2, C1][i % 2], V0 - .168, 18), star(x + d, 1.24, .15, WHITE if i % 2 == 0 else C2, V0 - .173)) for d in (-.9, 0, .9)]
            for k in range(NRE): B((2.78, DR, ZR + .02), (x, V0 + (k + .5) * DR, Z0 + k * ZR - ZR / 2), CONC); S.box((2.7, .34, .07), (x, V0 + (k + .72) * DR, Z0 + k * ZR + .4), [C1, C2, WHITE][(k + i) % 3], bev=.015); B((2.7, .05, .34), (x, V0 + (k + .72) * DR, Z0 + k * ZR + .2), DST)
        yb = V0 + NRE * DR + .1; zt = Z0 + NRE * ZR
        for i in range(8):
            x = -9.8 + i * 2.8; B((2.8, .12, 2.6 + zt), (x, yb, zt / 2 + .3 + .9), [WHITE, C1][i % 2] if False else CREAM); B((2.8, .06, .4), (x, yb - .08, zt + 2.2), C1); B((2.8, .07, .1), (x, yb - .085, zt + 1.95), C2); S.box((2.82, .3, .12), (x, yb, zt + 2.55), WHITE, bev=.03)
            [tri([(x + d - .35, zt + 2.38), (x + d, zt + 2.05), (x + d + .35, zt + 2.38)][::-1], C2, yb - .118) for d in (-1.05, -.35, .35, 1.05)]
            S.box((.2, .2, zt + 2.9), (x - 1.4, yb - .06, zt / 2 + 1.4), C3 if home else WHITE, bev=.03); S.sph(.16, (x - 1.4, yb - .06, zt + 2.95), C2, seg=12)
        S.box((.2, .2, zt + 2.9), (WE, yb - .06, zt / 2 + 1.4), C3 if home else WHITE, bev=.03); S.sph(.16, (WE, yb - .06, zt + 2.95), C2, seg=12)
        for q in (-1, 1): S.prism([(V0 - .16, 0), (yb + .06, 0), (yb + .06, zt + 1.0), (V0 - .16, Z0 + .6)], -.09, .09, CREAM) if False else [B((.18, DR, Z0 + (k + 1) * ZR + .55), (q * (WE + .1), V0 + (k + .5) * DR, (Z0 + (k + 1) * ZR + .55) / 2), [C1, WHITE][k % 2]) for k in range(NRE)]
        S.pipe([(-WE, V0 - .08, Z0 + .95), (WE, V0 - .08, Z0 + .95)], .03, WHITE, seg=8); [S.pipe([(-WE + k * 1.4, V0 - .08, Z0 + .55), (-WE + k * 1.4, V0 - .08, Z0 + .95)], .024, WHITE, seg=6) for k in range(17)]
        for k in range(9): z = zt + 2.55; [S.pipe([(-WE + 2.8 * k, yb, z), (-WE + 2.8 * k, yb, z + 2.6)], .03, WHITE, seg=6), S.sph(.06, (-WE + 2.8 * k, yb, z + 2.62), YEL, seg=8)] if k % 2 == 0 else None
        for k in range(4): pennants((-WE + 5.6 * k, yb - .1, zt + 4.0), (-WE + 5.6 * k + 5.6, yb - .1, zt + 4.0), .6, 16, .42)
        # the big name sign on its own frame right behind the net
        for q in (-1, 1): S.box((.16, .16, 4.75), (q * 2.75, 2.75, 2.37), WHITE, bev=.02); [S.box((.17, .17, .3), (q * 2.75, 2.75, .5 + k * .6), C1, bev=.01) for k in range(4)]; S.pipe([(q * 2.75, 2.85, 3.0), (q * 2.75, 4.1, .05)], .05, DST, seg=8); S.sph(.14, (q * 2.75, 2.75, 4.85), C2, seg=12)
        S.box((5.8, .16, 1.42), (0, 2.68, 3.95), C2, bev=.03); S.box((5.58, .05, 1.2), (0, 2.59, 3.95), C1, bev=.01); tfit(nm, 5.0, 1.0, (0, 2.558, 3.94), WHITE)
        [S.sph(.055, (-2.8 + k * 5.6 / 15, 2.6, z), BULB, seg=6) for k in range(16) for z in (3.3, 4.6)]
        # corners of the end: drink kiosk, crates, bins, photographers, balls
        for q in (-1, 1):
            with S.at(q * 14.0, 6.2, 0, rz=q * -.35):
                a, b, t = ((CORAL, CREAM, 'COCO WATER') if q < 0 else (TURQ, YEL, 'MANGO ICE')) if home else ((PINK, CREAM, 'FISH CAKES') if q < 0 else (LILAC, YEL, 'SHAVE ICE'))
                S.box((3.2, 2.2, 1.0), (0, 0, .5), a, bev=.02); [B((.06, .03, .9), (-1.4 + k * .4, -1.105, .5), b) for k in range(8)]; S.box((3.5, 2.5, .1), (0, -.1, 1.05), WHITE, bev=.03); [S.box((.12, .12, 1.4), (x, y, 1.75), WHITE, bev=.01) for x in (-1.5, 1.5) for y in (-1, 1)]; B((3.0, .08, 1.4), (0, 1.0, 1.75), b)
                [B((2.8, .3, .05), (0, .85, z), WOOD) for z in (1.55, 2.0)]; [S.cyl(.07, .24, (-1.2 + k * .22, .82, z + .14), [SHIRT[c] for c in 'orygtp'][(k + j) % 6], seg=8, bev=.02) for j, z in enumerate((1.55, 2.0)) for k in range(12)]
                for k in range(7): S.sph(.13, (-1.2 + (k % 4) * .27 + .12 * (k // 4), -.9, 1.22 + (k // 4) * .2), [COCO, CLP[3]][k % 2] if q < 0 else SHIRT['o'], seg=10)
                S.cyl(.18, .4, (1.0, -.75, 1.3), STEEL, seg=14); S.sph(.17, (1.0, -.75, 1.5), WHITE, seg=12)
                n = 9; [S.add([(-1.9 + 3.8 * k / n, 1.3, 3.05), (-1.9 + 3.8 * (k + 1) / n, 1.3, 3.05), (-1.9 + 3.8 * (k + 1) / n, -1.75, 2.45), (-1.9 + 3.8 * k / n, -1.75, 2.45), (-1.9 + 3.8 * (k + 1) / n, -1.76, 2.25), (-1.9 + 3.8 * (k + .5) / n, -1.765, 2.18), (-1.9 + 3.8 * k / n, -1.76, 2.25)], [[3, 2, 1, 0], [6, 5, 4, 2, 3]], [a, WHITE][k % 2]) for k in range(n)]
                S.box((3.0, .1, .62), (0, -1.0, 3.15), b, bev=.02); S.text(t, .5, (0, -1.06, 3.14), NAVY, font='impact')
                S.group(ef[q > 0]); 
                with S.at(.1, .2, .12): person(1, stand=.42, hat='straw', pose='one', coat='w')
                S.group('end_' + g)
            for k in range(3): S.box((.6, .42, .34), (q * (11.9 + .02 * k), 5.0, .17 + k * .35), [YEL, RED, TURQ][k], bev=.02); [B((.5, .01, .05), (q * (11.9 + .02 * k), 4.785, .1 + k * .35 + d), DARK) for d in (0, .12)]
        S.box((.9, .6, .5), (6.5, 2.55, .25), GRN, bev=.03); [ball(6.2 + .22 * (k % 3), 2.42 + .22 * (k // 3), .57 + .0 * k) for k in range(6)]; ball(5.6, 2.3); ball(-6.4, 2.5)
        # palms behind the terrace
        for k, (x, y, h, lx, ly) in enumerate([(-13.2, 11.5, 11, 1.4, -.6), (-8.4, 12.2, 10.2, -1.0, -.4), (-3.4, 13.0, 11.6, .8, -.3), (1.8, 12.4, 9.8, -.9, -.6), (6.8, 13.2, 11.8, 1.2, 0), (12.6, 11.8, 10.6, -1.2, -.8), (16.8, 8.6, 8.6, 1.2, -.6), (-17.2, 8.8, 8.8, -1.0, -.6)]): palm(x, y, h, (lx, ly), seed=k + 11 + 20 * home)
        for q in (-1, 1): palm(q * 12.6, 3.6, 7.0, (q * 1.2, -.3), seed=31 + q)
        # hibiscus bushes along the edges
        for k in range(10): x = (-1 if k % 2 else 1) * (11.7 + .55 * (k // 2)); S.sph(1, (x, 3.4 + J(.3), .3), TREE[k % 3], sc=(.42, .4, .42), seg=14); [S.sph(.06, (x + J(.3), 3.1 + J(.1), .35 + J(.2)), [HORN, YEL][k % 2], seg=5) for _ in range(5)]
        # fans
        n = 28
        for k in range(NRE):
            for i in range(n + k % 2):
                if r.random() > .965: continue
                x = -WE + .42 + i * (2 * WE - .84) / n - (.36 if k % 2 else 0); 
                if abs(x) > WE - .3: continue
                S.group(ef[(i + k) % 2])
                with S.at(x + J(.05), V0 + (k + .55) * DR + J(.04), Z0 + k * ZR - .02, rz=-x * .035 + J(.18)): person(1 if k < 2 else 2, side, stand=.42 if r.random() < .55 else 0, pose='drum' if k == 0 and i in (7, 8, 20, 21) else None)
        S.group('end_' + g)
        for x, y in ((-6.6, 1), (4.2, 3), (8.8, 2)): parasol(x, V0 + (y + .55) * DR, Z0 + y * ZR + .3, 1.05, (K1, K2), 2.3)
        S.group(ef[0])
        for q, x in ((-1, -8.3), (1, 8.6)):       # photographers kneeling by the boards
            with S.at(x, 2.55, 0, rz=-q * .45): person(1, stand=.0, legs=True, pose='shout', hat='cap', coat='w', face='flat'); S.box((.2, .16, .15), (0, -.32, .97), INK, bev=.02); S.cyl(.06, .26, (0, -.5, .97), DST, 'y', 12); S.cyl(.066, .03, (0, -.63, .97), INK, 'y', 12)
end('home'); end('away')
# the two far corners: picket fence, bushes, parasols and strolling fans between terrace and stand
for q, g, tm in ((-1, 'h', 'home'), (1, 'a', 'away')):
    S.group('end_' + g); A, Z = Vector((q * 33.4, 17.6, 0)), Vector((q * 28.9, 20.9, 0)); L = (Z - A).length; an = math.atan2(Z.y - A.y, Z.x - A.x)
    for i in range(22): p = A.lerp(Z, (i + .5) / 22); S.box((.15, .035, .8), (p.x, p.y, .42), WHITE, bev=.01, rot=(0, 0, an)); S.sph(.075, (p.x, p.y, .82), WHITE, seg=6)
    m = A.lerp(Z, .5); [B((L, .05, .08), (m.x, m.y, z), WHITE, rot=(0, 0, an)) for z in (.26, .62)]
    for i in range(7): p = A.lerp(Z, i / 6); S.sph(1, (p.x - q * -.45, p.y + .55, .25), TREE[i % 3], sc=(.42, .42, .5), seg=12); [S.sph(.06, (p.x + q * .45 + J(.3), p.y + .3 + J(.15), .4 + J(.2)), [HORN, YEL][i % 2], seg=5) for _ in range(5)]
    for i, (x, y) in enumerate(((36.4, 20.4), (33.6, 23.6), (39.6, 24.2), (37.0, 27.8))):
        S.group('end_' + g); parasol(q * x, y, 0, 1.35, [(CLO, CLW), (CLT, CLW), (CLK, CLY), (CLB, CLY) if q < 0 else (CLR, CLY)][i], 2.5); S.cyl(.5, .06, (q * x, y, .82), WHITE, seg=16, bev=.01); S.cyl(.05, .8, (q * x, y, .4), DST, seg=8, bev=0); [S.sph(.09, (q * x + d, y - .2, .94), COCO, seg=8) for d in (-.2, .15)]
        for d in (-1.0, 1.0):
            S.group(('uv' if q < 0 else 'wx')[d > 0])
            with S.at(q * x + d, y - .35 + J(.3), 0, rz=J(.5) + q * -.4): person(2, tm, stand=.42, legs=True)
# =============================================================== MAIN STAND
S.group('stand'); X0, X1, Y0, SD, SR, SZ, NR = -28, 28, 21.6, .9, .52, 1.15, 8; BAYS = [(X0 + i * 2.8, X0 + (i + 1) * 2.8) for i in range(20)]; YB = Y0 + NR * SD + .1; ZTOP = SZ + NR * SR
AIS = [-21, -7, 7, 21]; PAL = [BLUE, YEL, TURQ, WHITE, CORAL, WHITE, TURQ, GRN, YEL, RED]
for i, (a, b) in enumerate(BAYS):
    x = (a + b) / 2; advert(x, 20.75, i * 7 + 2); pc = PAL[i // 2]
    S.box((2.78, .2, SZ + .55), (x, Y0 - .1, (SZ + .55) / 2), pc, bev=.02); S.box((2.8, .32, .1), (x, Y0 - .1, SZ + .6), WHITE, bev=.025); [B((.5, .03, .5), (x + d, Y0 - .21, 1.35), CREAM if pc is not WHITE else CORAL, rot=(0, pi / 4, 0)) for d in (-.7, .7)]
    for k in range(NR): B((2.8, SD, SR + .02), (x, Y0 + (k + .5) * SD, SZ + k * SR - SR / 2), CONC); B((2.8, .06, .06), (x, Y0 + k * SD + .02, SZ + k * SR - .02), [YEL, WHITE][k % 2])
    for k in range(NR):
        if min(abs(x - s) for s in AIS) > 1.5: S.box((2.72, .32, .06), (x, Y0 + (k + .72) * SD, SZ + k * SR + .4), PAL[(i // 2 + k) % 10], bev=.012); [B((.06, .26, .38), (x + d, Y0 + (k + .72) * SD, SZ + k * SR + .2), DST) for d in (-1.1, 1.1)]
    # back wall: louvres and arches with sky-blue inside, painted band
    B((2.8, .15, 3.6), (x, YB, ZTOP + 1.4), [TURQ, SKYB][i % 2] if False else TURQ); B((2.8, .05, .5), (x, YB - .1, ZTOP + .2), WHITE); B((2.8, .05, .16), (x, YB - .11, ZTOP + .55), CORAL)
    n = 10; tri([(x - .85, ZTOP + .8), (x + .85, ZTOP + .8)] + [(x + .85 * math.cos(q * pi / n), ZTOP + 1.7 + .7 * math.sin(q * pi / n)) for q in range(n + 1)], NAVY, YB - .09); [B((1.7, .06, .09), (x, YB - .14, ZTOP + .92 + q * .21), WHITE, rot=(.5, 0, 0)) for q in range(5)]; S.pipe([(x + .9 * math.cos(q * pi / n), YB - .12, ZTOP + 1.7 + .75 * math.sin(q * pi / n)) for q in range(n + 1)], .06, WHITE, seg=6, fil=0); [S.pipe([(x + q * .9, YB - .12, ZTOP + .75), (x + q * .9, YB - .12, ZTOP + 1.7)], .06, WHITE, seg=6) for q in (-1, 1)]
for s in AIS:
    for k in range(NR): S.box((1.2, .45, .26), (s, Y0 + k * SD + .7, SZ + k * SR + .13), CONC, bev=.012); [B((1.2, .05, .03), (s, y, z), YEL) for y, z in ((Y0 + k * SD + .47, SZ + k * SR + .262),)]
    for q in (-1, 1): S.pipe([(s + q * .66, Y0 + .1, SZ + .95), (s + q * .66, Y0 + NR * SD - .2, SZ + (NR - 1) * SR + 1.0)], .028, WHITE, seg=6); [S.pipe([(s + q * .66, Y0 + .1 + k * SD * 1.0, SZ + k * SR), (s + q * .66, Y0 + .1 + k * SD, SZ + k * SR + .96)], .022, WHITE, seg=6) for k in range(0, NR, 2)]
S.pipe([(X0, Y0 - .1, SZ + 1.05), (X1, Y0 - .1, SZ + 1.05)], .03, WHITE, seg=6); [S.pipe([(X0 + 1.4 * k, Y0 - .1, SZ + .6), (X0 + 1.4 * k, Y0 - .1, SZ + 1.05)], .022, WHITE, seg=5) for k in range(41)]
for q in (-1, 1):     # stepped side walls
    for k in range(NR): B((.24, SD, SZ + (k + 1) * SR + .55), (q * 28.12, Y0 + (k + .5) * SD, (SZ + (k + 1) * SR + .55) / 2), [CORAL, CREAM][k % 2]); S.box((.34, SD + .02, .1), (q * 28.12, Y0 + (k + .5) * SD, SZ + (k + 1) * SR + .58), WHITE, bev=.02)
    B((.24, .3, ZTOP + 3.4), (q * 28.12, YB, (ZTOP + 3.4) / 2), CORAL)
# tin roof with rafters, posts, scalloped fascia
YF, ZF, ZBK = 23.4, 9.35, 8.7; zr = lambda y: ZF + (ZBK - ZF) * (y - YF) / (YB + .7 - YF)
for i in range(80): x = -28.6 + i * 57.2 / 80 + .3575; m = [TIN, TINW][(i // 2) % 2]; S.add([(x - .3575, YF - .25, ZF + .02), (x, YF - .25, ZF + .1), (x + .3575, YF - .25, ZF + .02), (x - .3575, YB + .7, ZBK + .02), (x, YB + .7, ZBK + .1), (x + .3575, YB + .7, ZBK + .02)], [[0, 1, 4, 3], [1, 2, 5, 4]], m); S.add([(x - .3575, YF - .25, ZF), (x + .3575, YF - .25, ZF), (x + .3575, YB + .7, ZBK), (x - .3575, YB + .7, ZBK)], [[3, 2, 1, 0]], TINW)
for i in range(20):
    x = X0 + 2.8 * i + 1.4; S.box((2.8, .12, .5), (x, YF - .28, ZF - .14), WHITE, bev=.02); B((2.8, .03, .12), (x, YF - .35, ZF + .02), CORAL)
    for k in range(4): xx = x - 1.05 + .7 * k; tri([(xx - .35, ZF - .38)] + [(xx + .35 * math.cos(pi + q * pi / 8), ZF - .38 + .34 * math.sin(pi + q * pi / 8)) for q in range(9)], [BLUE, YEL, RED, GRN][k], YF - .345)
for i in range(21): x = X0 + 2.8 * i; S.add([(x - .07, YF, ZF - .02), (x + .07, YF, ZF - .02), (x + .07, YB, ZBK - .02), (x - .07, YB, ZBK - .02), (x - .07, YF, ZF - .22), (x + .07, YF, ZF - .22), (x + .07, YB, ZBK - .24), (x - .07, YB, ZBK - .24)], [[4, 5, 6, 7][::-1], [0, 4, 7, 3], [5, 1, 2, 6], [0, 1, 5, 4]], CORAL)
for x in (-28, -19.6, -11.2, -2.8 - 1.4, 4.2, 11.2, 19.6, 28):
    k = 2; z0 = SZ + k * SR; y = Y0 + k * SD + .12; S.cyl(.085, ZF - z0 - .2, (x, y, (ZF + z0 - .2) / 2), WHITE, seg=12, bev=0); S.cyl(.14, .5, (x, y, z0 + .25), CORAL, seg=12, bev=.02); [S.pipe([(x, y, ZF - 1.15), (x + q * .9, y, ZF - .28)], .05, CORAL, seg=6) for q in (-1, 1)]; S.cyl(.16, .12, (x, y, ZF - 1.2), YEL, seg=12, bev=.02)
for i in range(8): pennants((-28 + 7 * i, YF - .5, ZF - .45), (-21 + 7 * i, YF - .5, ZF - .45), .75, 20, .42)
BAN = [(-24.5, 'PLAY UP', 'home'), (-17.5, 'GO BLUE', 'home'), (-10.5, 'WE LOVE GOALS', 'home'), (10.5, 'SPICE UP', 'away'), (17.5, 'GO RED', 'away'), (24.5, 'RED HOT', 'away')]
for x, t, tm in BAN:       # fan banners over the front wall
    m1, m2, m3 = (CLB, CLY, WHITE) if tm == 'home' else (CLR, CLG, WHITE); hang(lambda u, v: (x + (u - .5) * 3.6, Y0 - .3 - .05 * math.sin(u * 14) * v, SZ + .72 - v * 1.05), 24, 6, [m1, m2], lambda u, v: 1 if v < .12 or v > .88 else 0); S.text(t, .62 if len(t) < 9 else .46, (x, Y0 - .375, SZ + .19), m3, font='impact')
# ---- scoreboard: blank plates, live digits come from barbados1994.js
S.group('board'); SBY, SBZ = 22.6, 12.35
S.box((13.0, .5, 4.9), (0, SBY + .27, SBZ), NAVY, bev=.05); [S.box((13.3, .7, .22), (0, SBY + .2, SBZ + d), YEL, bev=.05) for d in (-2.5, 2.5)]; [S.box((.22, .7, 5.1), (d, SBY + .2, SBZ), YEL, bev=.05) for d in (-6.55, 6.55)]
for q, m, t in ((-1, BLUE, 'BARBADOS'), (1, RED, 'GRENADA')):
    x = q * 4.1; S.box((4.5, .06, 4.4), (x, SBY - .02, SBZ), m, bev=.02); tfit(t, 4.0, .85, (x, SBY - .055, SBZ + 1.55), WHITE); S.box((2.5, .1, 3.0), (x, SBY - .05, SBZ - .55), WHITE, bev=.03); S.box((2.26, .06, 2.76), (x, SBY - .1, SBZ - .55), DARK, bev=0)
S.text('MINUTE', .56, (0, SBY - .012, SBZ + 1.3), YEL, font='impact'); S.box((3.0, .1, 1.5), (0, SBY - .05, SBZ + .15), WHITE, bev=.03); S.box((2.8, .06, 1.3), (0, SBY - .1, SBZ + .15), DARK, bev=0); ADS[4][3](0, SBZ - 1.35, SBY - .03); [star(q * .95, SBZ - 1.35, .3, YEL, SBY - .03) for q in (-1, 1)]
[S.sph(.075, (-6.4 + k * 12.8 / 29, SBY - .18, SBZ + d), BULB, seg=8) for k in range(30) for d in (-2.5, 2.5)]; [S.sph(.075, (d, SBY - .18, SBZ - 2.1 + k * .47), BULB, seg=8) for k in range(10) for d in (-6.55, 6.55)]
for x in (-5, -1.7, 1.7, 5): S.pipe([(x, SBY + .6, SBZ + 1.5), (x, SBY + 3.2, 9.2)], .07, WHITE, seg=6); S.box((.18, .18, 1.2), (x, SBY + .3, 9.6), WHITE, bev=.01)
for q in (-1, 1): S.pipe([(q * 7.6, SBY, 9.3), (q * 7.6, SBY, 15.4)], .05, WHITE, seg=8); S.sph(.1, (q * 7.6, SBY, 15.45), YEL, seg=10); S.lathe([(.05, 0), (.09, .25), (.3, .62), (.34, .64)], (q * 9.1, SBY + .2, 10.0), STEEL, 16, rot=(pi / 2 + .25, 0, 0)); S.lathe([(.05, 0), (.09, .25), (.3, .62), (.34, .64)], (q * 9.9, SBY + .2, 10.0), STEEL, 16, rot=(pi / 2 + .25, 0, q * .3)); S.pipe([(q * 9.1, SBY + .2, 9.3), (q * 9.1, SBY + .2, 10.0), (q * 9.9, SBY + .2, 10.0), (q * 9.9, SBY + .2, 9.3)], .04, DST, seg=6)
for x, sc in ((-14, 1), (14, 1), (-21.5, .9), (21.5, .9)):      # tin parrots?  no: painted sun rays along the roof ridge
    with S.at(x, 23.6, 9.35, sc=sc): S.prism([(1.5 * math.cos(q * pi / 16), 1.5 * math.sin(q * pi / 16)) for q in range(17)], -.05, .05, YEL); [S.prism([(1.6 * math.cos(a - .07), 1.6 * math.sin(a - .07)), (2.3 * math.cos(a), 2.3 * math.sin(a)), (1.6 * math.cos(a + .07), 1.6 * math.sin(a + .07))], -.04, .04, ORNG) for a in [pi * (q + .5) / 11 for q in range(11)]]; disc(0, .6, .55, .55, ORNG, -.056, 20) if False else None
# ---- dugouts at x -6 (home) and +6 (away)
S.group('dug')
for q, m1, m2, t in ((-1, BLUE, YEL, 'BARBADOS'), (1, RED, GRN, 'GRENADA')):
    with S.at(q * 6, 19.5, 0):
        W = 3.8; B((W, 1.3, .1), (0, 0, .05), CONC); S.box((W, .08, 1.75), (0, .62, .92), WHITE, bev=.015); [B((.08, .02, 1.6), (-1.6 + k * .4, .57, .9), m1) for k in range(9)]; [S.prism([(-.62, .1), (.62, .1), (.62, 2.1), (-.35, 1.95), (-.62, 1.2)], q2 * W / 2 - .04, q2 * W / 2 + .04, m1) if False else S.add([(q2 * W / 2, y, z) for y, z in ((-.6, .1), (.62, .1), (.62, 2.05), (-.55, 1.95), (-.6, 1.0))] + [(q2 * (W / 2 - .08), y, z) for y, z in ((-.6, .1), (.62, .1), (.62, 2.05), (-.55, 1.95), (-.6, 1.0))], [[0, 1, 2, 3, 4] if q2 > 0 else [4, 3, 2, 1, 0], [9, 8, 7, 6, 5] if q2 > 0 else [5, 6, 7, 8, 9], [0, 4, 9, 5], [4, 3, 8, 9]], m1) for q2 in (-1, 1)]
        for k in range(10): x = -W / 2 - .1 + (k + .5) * (W + .2) / 10; S.grid(lambda u, v: (x + (u - .5) * (W + .2) / 10, -.85 + v * 1.55, 2.02 + .28 * math.sin(pi * (.1 + .8 * v))), 1, 7, [m1, WHITE][k % 2]); B(((W + .2) / 10, .04, .16), (x, -.85, 2.04), m2)
        S.box((W - .3, .38, .07), (0, .3, .52), WOOD, bev=.015); S.box((W - .3, .06, .25), (0, .5, .85), WOOD, bev=.015); [B((.08, .3, .45), (x, .3, .28), DST) for x in (-1.5, 0, 1.5)]; S.box((2.6, .03, .5), (0, .55, 1.4), WHITE, bev=.01); tfit(t, 2.3, .34, (0, .53, 1.4), m1)
        for k in range(5): S.cyl(.045, .2, (-1.4 + k * .13, .25, .66), [SHIRT[c] for c in 'orygt'][k], seg=10, bev=.015); S.cyl(.02, .05, (-1.4 + k * .13, .25, .78), WHITE, seg=6, bev=0)
        S.box((.62, .42, .42), (1.35, -.25, .31), m2, bev=.04); S.box((.64, .44, .1), (1.35, -.25, .56), WHITE, bev=.03); S.grid(lambda u, v: (.4 + u * .3, .12 + v * .42 , .565 + .012 * math.sin(v * 9) - (.25 * (1 - v * 6) if v < .16 else 0)), 5, 9, CLW); S.box((.8, .34, .3), (-1.0, -.32, .25), NAVY, bev=.08); S.pipe([(-1.25, -.32, .38), (-1.2, -.32, .55), (-.8, -.32, .55), (-.75, -.32, .38)], .02, WHITE, seg=6)
# steel band on a small stage in the home corner, sound system in the away corner
for q in (-1, 1):
    with S.at(q * 25.2, 19.35, 0, rz=q * -.25):
        S.box((5.0, 1.9, .45), (0, .15, .22), [CORAL, TURQ][q > 0], bev=.03); [B((.42, .03, .34), (-2.1 + k * .6, -.81, .22), YEL, rot=(0, pi / 4, 0)) for k in range(8)]; S.box((5.1, 2.0, .06), (0, .15, .47), PLANK, bev=.01)
        for k in range(3):
            x = -1.6 + k * 1.6; S.cyl(.34, .42, (x, -.3, 1.05), STEEL, seg=20, bev=.02); S.cyl(.36, .06, (x, -.3, 1.26), [YEL, RED, BLUE][k], seg=20, bev=0); S.lathe([(.33, 0), (.2, -.06), (0, -.08)][::-1], (x, -.3, 1.295), DST, 18); [S.pipe([(x + a * .3, -.3, .5), (x + a * .3, -.3, 1.2)], .02, WHITE, seg=6) for a in (-1.3, 1.3)]
            S.group('ef'[k % 2])
            with S.at(x, .35, .5): person(1, 'any', stand=.42, pose='shout', legs=True, hat=['straw', 'afro', 'bucket'][k])
            S.group('dug')
        for d in (-1, 1): S.box((.62, .5, 1.1), (d * 2.15, .75, 1.05), BLACK, bev=.03); S.cyl(.21, .03, (d * 2.15, .49, .82), DST, 'y', 18); S.cyl(.12, .03, (d * 2.15, .49, 1.3), DST, 'y', 14); S.cyl(.08, .04, (d * 2.15, .48, .82), YEL, 'y', 12)
# =============================================================== STAND CROWD
n = 0
for k in range(NR):
    x = X0 + .45 + .37 * (k % 2); i = 0
    while x < X1 - .4:
        if min(abs(x - s) for s in AIS) > .88 and r.random() < .955:
            tm = 'any' if abs(x) < 3 or r.random() < .22 else 'home' if x < 0 else 'away'; S.group('ef'[(i + k) % 2])
            with S.at(x + J(.05), Y0 + (k + .55) * SD + J(.04), SZ + k * SR - .02, rz=-x * .02 + J(.2)): person(1 if k < 1 else 2, tm, stand=.42 if r.random() < .5 else 0, pose='drum' if k == 0 and i % 13 in (4, 5) else None)
        x += .76; i += 1
for s, k in ((-7, 3), (7, 1), (21, 4), (-21, 2)):      # sellers on the stairs
    S.group('e')
    with S.at(s, Y0 + k * SD + .25, SZ + k * SR): person(1, stand=.42, hat='straw', pose='shout', coat='w', legs=True); S.box((.56, .34, .1), (0, -.36, 1.08), YEL, bev=.012); [S.sph(.07, (-.2 + .13 * q, -.36, 1.19), COCO if q % 2 else SHIRT['o'], seg=7) for q in range(4)]
print('CROWD', CN)
# =============================================================== HILLS, HOUSES, SEA
S.group('back'); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
G_ = [(-32, 92, 24, 26, 25), (0, 100, 30, 28, 30), (34, 92, 24, 26, 26), (24, 64, 16, 13, 11), (-26, 66, 16, 13, 10), (-152, 58, 17, 36, 36), (154, 54, 17, 38, 37), (-158, -12, 13, 24, 27), (160, -20, 13, 26, 28), (-150, 118, 26, 24, 34), (150, 118, 26, 24, 34)]
def ht(x, y): return sum(h * math.exp(-(((x - a) / sx) ** 2 + ((y - b) / sy) ** 2)) for a, b, sx, sy, h in G_) * sm(34, 52, max(y, abs(x) - 8)) + .5 * math.sin(x * .13) * math.cos(y * .11) * sm(45, 60, math.hypot(x, y)) * sm(-14, -4, y)
def coast(y): return 60 + 4 * math.sin(y * .07) + 2 * math.sin(y * .19)
def sea(x, y): return abs(x) > coast(y) and ht(x, y) < 1.6 + 11.5 * max(0, (abs(x) - 62) / 106) ** 1.3
def gz(x, y): return -.08 + ht(x, y) - (1.4 if sea(x, y) else 0)
nx, ny = 96, 62; XS = [-170 + 340 * i / nx for i in range(nx + 1)]; YS = [-90 + 215 * j / ny for j in range(ny + 1)]
V = [(x, y, gz(x, y)) for y in YS for x in XS]; F, I = [], []
for j in range(ny):
    for i in range(nx):
        x, y = (XS[i] + XS[i + 1]) / 2, (YS[j] + YS[j + 1]) / 2; a = j * (nx + 1) + i
        if sea(x, y) and abs(x) > coast(y) + 9: continue
        F.append([a, a + 1, a + nx + 2, a + nx + 1]); d = abs(x) - coast(y); I.append(0 if -7 < d < 12 and ht(x, y) < 2.4 else 1)
S.add(V, F, [SAND] + HG, mids=I, smooth=True, tc=np.array(V) * .25)
for q in (-1, 1):       # sea: a gently tilted sheet (cheat: it climbs so low cameras still see turquoise)
    def sf(u, v, q=q): y = -90 + 212 * v; x0 = coast(y) - 1; return (q * (x0 + (168 - x0) * u ** 1.5), y, -.35 + 11.5 * u ** 1.9)
    S.grid(sf if q > 0 else (lambda u, v: sf(1 - u, v)), 22, 40, SEA, lambda u, v, q=q: min(4, int((u if q > 0 else 1 - u) * 6.2 + .35 * math.sin(v * 21))))
    for k in range(210):
        v, u = r.random(), r.random() ** .7 * .93 + .03; p = Vector(sf(u, v)); w = 1.2 + 3.5 * u; S.add([(p.x, p.y - w, p.z + .08), (p.x + q * .25, p.y, p.z + .1), (p.x, p.y + w, p.z + .08), (p.x + q * .12, p.y, p.z + .32)], [[0, 1, 2, 3], [3, 2, 1, 0]], FOAM)
    P = [Vector(sf(.045 + .008 * math.sin(k), k / 40)) + Vector((0, 0, .1)) for k in range(41)]; S.pipe(P, .28, FOAM, seg=5, fil=0)
    for y, u, m in ((-30, .5, CLW), (-8, .62, CLO), (12, .5, CLW), (-52, .55, CLY), (34, .42, CLO), (52, .58, CLW)):
        v = (y + 90) / 212; p = Vector(sf(u, v)); S.box((1.0, 3.6, .7), p + Vector((0, 0, .3)), [WHITE, RED][m is CLO], bev=.2); [S.add([(p.x + e, p.y - .2, p.z + 1), (p.x + e, p.y + 2.2, p.z + 1.1), (p.x + e, p.y - .2, p.z + 6)], [[0, 1, 2] if e > 0 else [2, 1, 0]], m) for e in (-.02, .02)]; S.add([(p.x - q * .1, p.y - .5, p.z + 1), (p.x - q * .1, p.y - 1.8, p.z + 1.1), (p.x - q * .1, p.y - .5, p.z + 4.6)], [[0, 1, 2], [2, 1, 0]], CLR); S.pipe([(p.x, p.y - .3, p.z + .5), (p.x, p.y - .3, p.z + 6.2)], .07, WOOD, seg=5)
HC = [CORAL, PINK, YEL, TURQ, SKYB, LILAC, LIME, CREAM, ORNG, WHITE]
def house(x, y, z, k, rz, sc=1):
    m = HC[k % 10]; rf = [TIN, TINW, TINB, RED][(k * 7) % 4]; tw = k % 3 == 0; h = 3.4 if tw else 2.2
    with S.at(x, y, z, rz=rz, sc=sc):
        B((4.4, 3.4, h + 1.6), (0, 0, h / 2 - .8), m); S.prism([(-2.7, h), (2.7, h), (0, h + 1.7)], -2.0, 2.0, rf, front=m); B((1.0, .08, 1.7), (-.9, -1.72, .85), WHITE); B((.78, .1, 1.5), (-.9, -1.74, .8), HC[(k + 3) % 10])
        for xx, zz in ([(1.0, 1.25)] + ([(-1.0, 2.75), (1.0, 2.75)] if tw else [])): B((1.0, .08, 1.0), (xx, -1.72, zz), WHITE); B((.72, .1, .74), (xx, -1.74, zz), NAVY); [B((.32, .08, .9), (xx + q * .7, -1.74, zz), HC[(k + 5) % 10]) for q in (-1, 1)]
        for q in (-1, 1): [B((.08, .9, .86), (q * 2.22, yy, 1.25), WHITE) for yy in (-.7, .8)]; [B((.1, .62, .6), (q * 2.22, yy, 1.25), NAVY) for yy in (-.7, .8)]
        S.add([(-2.4, -1.7, 2.1), (2.4, -1.7, 2.1), (2.4, -2.9, 1.75), (-2.4, -2.9, 1.75)], [[3, 2, 1, 0]], rf); [B((.1, .1, 1.8), (q * 2.2, -2.8, .85), WHITE) for q in (-1, 1)]; B((4.6, 1.3, .25), (0, -2.3, -.1), CONC)
k = 0; HS = []
def clear(x, y, d): return all((x - a) ** 2 + (y - b) ** 2 > d * d for a, b in HS)
for x, y in [(-47 - 1.2 * (i % 3), -16 + i * 6.6) for i in range(8)] + [(47 + 1.2 * (i % 3), -16 + i * 6.6) for i in range(8)] + [(-38 + i * 7.2, 39.5 + 1.6 * (i % 2)) for i in range(12)]:       # town round the ground
    HS.append((x, y)); house(x, y, gz(x, y) + .05, k, (pi / 2 if x < -44 else -pi / 2 if x > 44 else 0) + J(.12), 1.25); k += 1
t = 0
while k < 84 and t < 6000:
    t += 1; x, y = r.uniform(-128, 128), r.uniform(-60, 98)
    if not (abs(x) > 54 or y > 48) or sea(x, y) or abs(abs(x) - coast(y)) < 8 or not 1.2 < ht(x, y) < 24 or abs(x) > 128 or not clear(x, y, 7.5): continue
    HS.append((x, y)); house(x, y, gz(x, y) + .5, k, math.atan2(-x, y) * -1 + J(.3), 1.35); k += 1
nt = 0; t = 0
while nt < 760 and t < 9000:
    t += 1; x, y = r.uniform(-150, 150), r.uniform(-85, 118)
    if (abs(x) < 52 and y < 45 ) or sea(x, y) or abs(abs(x) - coast(y)) < 5 or not clear(x, y, 4.2): continue
    s = r.uniform(1.0, 2.1); m = TREE[4 if r.random() < .06 else r.randrange(4)]; [S.sph(1, (x + a * s, y + b * s, gz(x, y) - .3 * s), m, sc=(s * c, s * c, s * c * 1.45), seg=9, half=True) for a, b, c in ([(0, 0, 1), (.8, -.35, .7), (-.75, -.3, .62)] if nt % 2 else [(0, 0, 1.05)])]; nt += 1
for k in range(46):
    x, y = (r.choice((-1, 1)) * r.uniform(50, 63), r.uniform(-60, 90)) if k < 34 else (r.uniform(-60, 60), r.uniform(44, 52))
    if clear(x, y, 4): palm(x, y, r.uniform(8, 12), (J(2), J(2)), 9, 3.8, seed=500 + k, z0=gz(x, y), lod=1)
# =============================================================== NEAR SIDE (three z +21.5..): the page hides it when the camera stands behind it
S.group('near')
with S.at(0, -21.8, 0, rz=pi):
    for i in range(20): x = -26.6 + i * 2.8; advert(x, 0, i * 3 + 1); S.box((.1, .1, 1.5), (x + 1.4, .35, .75), WHITE, bev=.01)
    S.pipe([(-28, .35, 1.5), (28, .35, 1.5)], .03, WHITE, seg=6); B((56, 4, .02), (0, 2.4, -.01), SAND)
    for i in range(56):
        if r.random() < .8:
            with S.at(-27.4 + i + J(.12), .85 + J(.1), 0, rz=J(.3)): person(2, 'home' if i > 28 else 'away', stand=.42, legs=False)
        if i % 2 and r.random() < .8:
            with S.at(-27 + i, 1.75, .28, rz=J(.3)): person(2, 'any', stand=.42, legs=False)
    for k in range(9): palm(-29 + k * 7.2 + J(1), 5.2 + J(.8), r.uniform(7.5, 10.5), (J(1.4), -.8), seed=70 + k, lod=0)
    for k in range(8): house(-27 + k * 7.6, 10.5 + 1.2 * (k % 2), .05, k * 3 + 1, J(.1), 1.2)
    for k in range(7): parasol(-24 + k * 8, 3.0 + J(.3), 0, 1.4, [(CLR, CLW), (CLB, CLY), (CLO, CLW), (CLT, CLW)][k % 4], 2.5)
# =============================================================== LIGHT: blue sky plus three linked suns
world('#a8ccff', .62)
SUN = {'home': (.5, -.62, .74), 'mid': (-.34, -.68, .72), 'away': (-.5, -.62, .74)}     # direction to the sun (blender); three = (x, z, -y)
REC = {'home': ['end_h', 'u', 'v'], 'away': ['end_a', 'w', 'x'], 'mid': ['stand', 'board', 'dug', 'e', 'f', 'back', 'near']}
def suns(O):
    for k, d in SUN.items():
        l = bpy.data.lights.new('sun' + k, 'SUN'); l.energy = 3.5; l.angle = .02; l.color = lin('#fff0d4')[:3]; o = bpy.data.objects.new('sun' + k, l); o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
        c = bpy.data.collections.new('rec_' + k); [c.objects.link(O[n]) for n in REC[k] if n in O]; o.light_linking.receiver_collection = c
if '--' in sys.argv and 'preview' in sys.argv:        # stand-ins for the live grass, goals and nets
    S.group('back'); GR = [mat('gr0', '#4fae45', grime=0), mat('gr1', '#43a03f', grime=0)]; [B((3.33, 39, .02), (-31.6 + i * 3.33, -.6, -.0), GR[i % 2]) for i in range(20)]
    for q in (-1, 1):
        for a in (-3.5, 3.5): S.cyl(.07, 2.6, (q * 30, a, 1.3), WHITE)
        S.cyl(.07, 7.14, (q * 30, 0, 2.6), WHITE, 'y'); m = CLB if q < 0 else CLR
        [S.pipe([(q * 30, y, 2.6), (q * 31, y, 2.55), (q * 32, y, 0)], .012, m, seg=4, fil=0) for y in np.linspace(-3.5, 3.5, 36)]; [S.pipe([(q * (31 + t), -3.5, 2.55 * (1 - t)), (q * (31 + t), 3.5, 2.55 * (1 - t))], .012, m, seg=4, fil=0) for t in np.linspace(0, 1, 14)]
VIEWS = {'home': ((-20.5, -4, 1.7), (-30, .6, 1.9), 5.2), 'homew': ((-8, -9, 3.4), (-30, 1, 3.0), 12), 'away': ((14, -8, 2.4), (30, .6, 2.6), 9), 'stand': ((-2, -10, 2.0), (-4, 22, 4.2), 13), 'crowd': ((-9, 6, 2), (-12, 22, 3.0), 6), 'score': ((0, -14, 2), (0, 22, 8.2), 15), 'wide': ((10, -46, 17), (-3, 6, 3), 34), 'dug': ((-3, 9, 1.7), (-6, 19.5, 1.5), 5), 'corner': ((-14, -4, 2.2), (-28, 18, 3), 9), 'near': ((0, 6, 2), (3, -22, 2.4), 9), 'sea': ((-14, 9, 3), (-31, -9, 2.6), 11), 'seaw': ((14, -34, 11), (-24, -2, 3), 24), 'cornw': ((-6, -26, 6), (-30, 10, 5), 18), 'homel': ((-14, -3, 1.5), (-30, 0, 3.6), 7.5), 'crowdh': ((-24, -2, 2), (-37, 1.5, 3.0), 5), 'aerial': ((40, -80, 48), (0, 10, 0), 90)}
ATLAS = {'h': ['end_h'], 'a': ['end_a'], 's': ['stand', 'board', 'dug'], 'b': ['back'], 'n': ['near'], 'e': ['e'], 'f': ['f'], 'u': ['u'], 'v': ['v'], 'w': ['w'], 'x': ['x']}
EYES = [(x, y, z) for x in (-27, -18, -9, 0, 9, 18, 27) for y in (-19, -6, 6, 15) for z in (1.2, 3.4)] + [(0, -45, 15), (-20, -40, 12), (20, -40, 12), (-26, -12, 6), (26, -12, 6), (-31.5, 2, 1.2), (31.5, 2, 1.2)]
# =============================================================== bake: bset.bake with a cheap facing test for crowds and sharper texels near the cameras
def cull2(O, eyes):
    near = [e for e in eyes if e[1] > -21]
    bset_cull([O[k] for k in ('end_h', 'end_a', 'stand', 'board', 'dug')], eyes); E = np.array(eyes, float)
    for k in ('back', 'near', 'e', 'f', 'u', 'v', 'w', 'x'):       # hidden only if it faces away from every eye
        me = O[k].data; n = len(me.polygons); c = np.empty(n * 3); nn = np.empty(n * 3); me.polygons.foreach_get('center', c); me.polygons.foreach_get('normal', nn); c = c.reshape(-1, 3); nn = nn.reshape(-1, 3); ok = np.zeros(n, bool); mi = np.empty(n, int); me.polygons.foreach_get('material_index', mi); two = np.array([m.name.startswith('cl') for m in me.materials])
        for e in (E if k != 'near' else np.array(near, float)): ok |= ((e - c) * nn).sum(1) > 0
        ok |= two[mi]; bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.nonzero(~ok)[0]], context='FACES'); bm.to_mesh(me); bm.free(); print('FACING', k, n, '->', len(me.polygons))
src = inspect.getsource(bset.bake); cs = inspect.getsource(bset.cull); W_ = open(os.path.join(HERE, 'rink1959.py')).read(); W_ = W_[W_.index('def weigh(o):'):W_.index('cs = inspect')]        # reuse rink1959's island weighting, with this ground's camera zone
a = W_.index('    h = np.sqrt('); b = W_.index('; w = np.clip('); W_ = W_[:a] + "    h = np.sqrt(np.maximum(0, np.abs(C[:, 0]) - 23) ** 2 + np.maximum(0, np.abs(C[:, 1]) - 2) ** 2 + np.maximum(0, np.maximum(C[:, 2] - 3, 1 - C[:, 2])) ** 2)" + W_[b:].replace('np.clip(5.5 / (h + 2.5), .2, 1.15)', 'np.clip(9 / (h + 2), .07, 1.1)'); assert '9 / (h + 2)' in W_; exec(W_)
for a, b in (('if not ok: bad', 'if not ok and not (p.area > .3 and any((e - c).dot(nn) > 0 for e in E)): bad'),): assert a in cs; cs = cs.replace(a, b)
exec(cs, bset.__dict__); bset_cull = bset.cull
KS = {'h': .875, 'a': .75, 's': .875, 'b': .5625, 'n': .4375, 'e': .5, 'f': .5, 'u': .375, 'v': .375, 'w': .375, 'x': .375}
def ksize(k): a = sys.argv[sys.argv.index('--') + 3:]; return [int(float(a[i] if len(a) > i else d) * KS[k]) for i, d in ((0, 4096), (1, 2048))]
for a, b in (('cull(list(O.values()), eyes)', 'cull2(O, eyes)'), ('obs = [O[n] for n in names]', 'obs = [O[n] for n in names]; size, lsize = ksize(key)'), ('bpy.ops.uv.average_islands_scale();', 'bpy.ops.uv.average_islands_scale(); weigh(o);')): assert a in src; src = src.replace(a, b)
src = src.replace("(('albedo', size, 12)", "(('albedo', size, 8)"); assert "size, 8)" in src
bset.cull2, bset.weigh, bset.ksize = cull2, weigh, ksize; exec(src, bset.__dict__)
_build = S.build
def build2(): O = _build(); suns(O); return O
S.build = build2
def cpu_denoise():
    """bset.denoise renders through EEVEE, which needs EGL; a headless cloud box has none and Blender aborts. Cycles runs the same compositor on the CPU."""
    d = inspect.getsource(bset.denoise); q = "sc.render.engine = 'BLENDER_EEVEE'"; assert q in d; exec(d.replace(q, "sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.device = 'CPU'; sc.render.compositor_device = 'CPU'"), bset.__dict__)
if sys.platform != 'darwin': cpu_denoise()
if __name__ == '__main__': bset.main(S, VIEWS, 'barbados1994', ATLAS, EYES)
