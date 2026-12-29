"""mcg1981: repeatable stand segments and unique props for ../ricks-look/mcg1981.js, a 1981 oval cricket stadium.

  python mcg1981.py -- preview OUT.png a,b,c,score,tower,screen 40 12
  python mcg1981.py -- bake /tmp/mcgbk 4096 2048 32 ; python pack.py /tmp/mcgbk sets/mcg1981        (python with the bpy module, or blender -b -P)

Each segment is W = 15 m of straight stand (x along the fence, y = metres outside the boundary, z up); the page bends 28 of them round the
oval, so long parts are cut every 3.75 m. The bake holds sky light and bounce only: the sun is added live. Row numbers match PROFILE in mcg1981.js.
"""
import sys, os, math, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, bset as B
from bset import mat, lin
from mathutils import Matrix, Vector
LF = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
if sys.platform != 'darwin':
    B.FONTS = {k: LF for k in B.FONTS}
    def cycles(samples):
        s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 4; s.cycles.diffuse_bounces = 3; return s
    B.cycles = cycles
B.reset(); S = B.Set(); r = random.Random(1981); W = 15.0; H = W / 2; DEP = 1.15
# ------------------------------------------------ materials
def overlay(m, kind, scale, dark, w=.02):
    """multiply a brick / corrugation pattern into a bset material"""
    nt = m.node_tree; N, L = nt.nodes, nt.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); lk = bs.inputs['Base Color'].links[0]; src = lk.from_socket; tc = next(n for n in N if n.type == 'ATTRIBUTE' and n.attribute_name == 'tc')
    if kind == 'brick': t = N.new('ShaderNodeTexBrick'); t.inputs['Scale'].default_value = scale; t.inputs['Mortar Size'].default_value = w; t.inputs['Color1'].default_value = (1, 1, 1, 1); t.inputs['Color2'].default_value = (.72, .7, .7, 1); t.inputs['Mortar'].default_value = (*dark, 1); out = t.outputs['Color']
    else: t = N.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = scale; t.bands_direction = 'X'; cr = N.new('ShaderNodeMapRange'); cr.inputs[3].default_value = dark; cr.inputs[4].default_value = 1.1; L.new(t.outputs['Fac'], cr.inputs[0]); out = cr.outputs[0]
    L.new(tc.outputs['Vector'], t.inputs['Vector']); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L.new(src, mx.inputs[6]); L.new(out, mx.inputs[7]); L.new(mx.outputs[2], bs.inputs['Base Color']); return m
CON = mat('con', '#dccfb2', 'concrete', grime=.6); COND = mat('cond', '#b9a98c', 'concrete', grime=.6); CREAM = mat('cream', '#f6ebcf', 'paint', wear='#c9b48c', wearamt=.5); WHITE = mat('white', '#fdfaf0', 'paint', wear='#b8a88c', wearamt=.4)
GREEN = mat('green', '#1f7a4e', 'paint', wear='#c0a060', wearamt=.5); GREEND = mat('greend', '#175c3c', 'paint', wear='#7a9a6a', wearamt=.4); STEEL = mat('steel', '#2f8a62', 'paint', wear='#c87a3a', wearamt=.7); RED = mat('red', '#d8362a', 'paint', wear='#f0b89a', wearamt=.4); BLUE = mat('blue', '#2a62d0', 'paint', wear='#c8d4ea', wearamt=.4); YEL = mat('yel', '#ffc824', 'paint', wear='#c88a2a', wearamt=.4)
DARK = mat('dark', '#3a3444', 'paint'); GLASS = mat('glass', '#5a94cc', 'paint', var=.25); WOOD = mat('wood', '#b07a44', 'wood'); WOODD = mat('woodd', '#1f5a40', 'wood', col2='#123f2c'); COPPER = mat('copper', '#4fb09a', 'paint', wear='#c87a4a', wearamt=.6); STONE = mat('stone', '#ecdcb8', 'concrete'); GRASS = mat('ggrass', '#3f8a30', 'flat'); LAMP = mat('lamp', '#fff2c0', 'flat')
BRICK = overlay(mat('brick', '#cf6440', 'concrete', var=.16), 'brick', .85, (1.0, .84, .7), .028); ROOF = overlay(mat('roof', '#e6ecee', 'paint', wear='#c08a5a', wearamt=.5), 'wave', 1.1, .72); ROOFR = overlay(mat('roofr', '#d8452e', 'paint', wear='#f0a070', wearamt=.4, var=.16), 'wave', 1.1, .68); ROOFU = mat('roofu', '#f2e6cc', 'paint')
BUNT = [RED, YEL, BLUE, WHITE, GREEN]
for m in B.MATS.values():      # cheap wear and grime rays: a 4096 atlas bakes on a few CPU cores
    for n in m.node_tree.nodes:
        if n.type in ('AMBIENT_OCCLUSION', 'BEVEL'): n.samples = 3
        if n.type == 'AMBIENT_OCCLUSION': n.inputs['Distance'].default_value = .35
if sys.platform != 'darwin': B.bake = None or (lambda src: (exec(src, B.__dict__), B.__dict__['bake'])[1])(__import__('inspect').getsource(B.bake).replace("size, 12)", "size, 4)"))
# ------------------------------------------------ helpers
def xprism(poly, x0, x1, m, cuts=3.75, caps=True, mids=None):
    """polygon [(y, z)...] extruded along x, cut every 3.75 m so that it can be bent"""
    n = max(1, math.ceil((x1 - x0) / cuts - 1e-6)); k = len(poly); ar = sum(poly[i][0] * poly[(i + 1) % k][1] - poly[(i + 1) % k][0] * poly[i][1] for i in range(k)); P = poly if ar > 0 else poly[::-1]
    V = [(x0 + (x1 - x0) * i / n, y, z) for i in range(n + 1) for y, z in P]; F = [[i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j] for i in range(n) for j in range(k)]
    if caps: F += [list(range(k))[::-1], [n * k + j for j in range(k)]]
    # texture coords: x along, running length round the profile
    run = [0]; [run.append(run[-1] + math.dist(P[i], P[(i + 1) % k])) for i in range(k)]
    S.add(V, F, m, tc=[(x0 + (x1 - x0) * i / n, run[j], 0) for i in range(n + 1) for j in range(k)])
def lb(x0, x1, y0, y1, z0, z1, m): xprism([(y0, z0), (y1, z0), (y1, z1), (y0, z1)], x0, x1, m)
def rail(x0, x1, y, z, h, m=GREEN, n=None):
    n = n or max(2, round((x1 - x0) / 1.25)); [S.pipe([(x0 + (x1 - x0) * (i + .5) / n, y, z), (x0 + (x1 - x0) * (i + .5) / n, y, z + h)], .028, m, seg=5) for i in range(n)]
    for q in (h, h * .55): c = max(1, math.ceil((x1 - x0) / 3.75)); S.pipe([(x0 + (x1 - x0) * i / c, y, z + q) for i in range(c + 1)], .032, m, seg=5, fil=.001, arc=1)
def tier(d, y, n, rise, seats, vom=None):
    def seat_at(j, x): return seats[(int((x + H) // 5) + (j // 4)) % len(seats)]
    for j in range(n):
        a, z = d + j * DEP, y + j * rise; hole = vom and vom[0] <= j <= vom[1]
        for x0, x1 in ([(-H, -vom[2]), (vom[2], H)] if hole else [(-H, H)]):
            nx = max(1, math.ceil((x1 - x0) / 3.75)); xs = [x0 + (x1 - x0) * i / nx for i in range(nx + 1)]
            for u, v in zip(xs, xs[1:]): S.add([(u, a, z - rise), (v, a, z - rise), (v, a, z), (u, a, z), (v, a + DEP, z), (u, a + DEP, z)], [[0, 1, 2, 3], [3, 2, 4, 5]], CON if j % 2 else COND, tc=[(u, 0, 0), (v, 0, 0), (v, rise, 0), (u, rise, 0), (v, rise + DEP, 0), (u, rise + DEP, 0)])
        for i in range(25):     # seats: a back and a pan each
            x = -H + .3 + i * .6
            if abs(x) < .8 or (hole and abs(x) < vom[2] + .2): continue
            m = seat_at(j, x); S.box((.5, .07, .4), (x, a + .98, z + .62), m, bev=0, rot=(-.12, 0, 0)); S.box((.5, .42, .06), (x, a + .74, z + .42), m, bev=0)
        if not hole:            # aisle: half steps with yellow noses
            S.box((1.2, .5, rise / 2), (0, a + DEP - .25, z + rise / 4), CON, bev=0); S.box((1.2, .07, .03), (0, a + DEP - .5, z + rise / 2 + .01), YEL, bev=0); S.box((1.2, .07, .03), (0, a + .035, z + .012), YEL, bev=0)
    if vom:
        a0, a1, z0, z1 = d + vom[0] * DEP, d + (vom[1] + 1) * DEP, y + (vom[0] - 1) * rise, y + (vom[1] + 1) * rise; w = vom[2]
        for q in (-1, 1): S.prism([(q * w - .12, z0), (q * w + .12, z0), (q * w + .12, z0 + .1), (q * w - .12, z0 + .1)], a0, a1, CREAM); S.add([(q * w, a0, z0), (q * w, a1, z0), (q * w, a1, z1 + .1), (q * w, a0, z0 + rise + .1)], [[0, 1, 2, 3][::-q]], CREAM); S.pipe([(q * w, a0 + .1, z0 + rise + .1), (q * w, a0 + .1, z0 + rise + 1.0), (q * w, a1, z1 + 1.0), (q * w, a1, z1)], .035, YEL, seg=5, fil=.1, arc=2)
        S.add([(-w, a0, z0), (w, a0, z0), (w, a1, z0), (-w, a1, z0)], [[0, 1, 2, 3]], COND); S.box((2 * w + .5, .3, .5), (0, a1 + .02, z1 - .1), GREEN, bev=.03); S.box((2 * w - .5, .1, z1 - z0 - .5), (0, a1 - .02, (z0 + z1) / 2 - .2), DARK, bev=0); S.box((1.0, .08, .3), (0, a1 - .16, z1 - .1), WHITE, bev=.02); S.cyl(.12, .1, (0, a1 - .3, z1 - .55), LAMP, seg=10)
def bunting(y, z, m0=0):
    n = 30; P = lambda x: z - .22 * (1 - (2 * ((x / 3.75) % 1) - 1) ** 2)
    S.pipe([(-H + i * W / 16, y, P(-H + i * W / 16)) for i in range(17)], .014, WHITE, seg=3, fil=.001, arc=1)
    for i in range(n): x = -H + (i + .5) * W / n; S.add([(x - .17, y, P(x - .17)), (x + .17, y, P(x + .17)), (x, y - .03, P(x) - .46)], [[2, 1, 0]], BUNT[(i + m0) % 5])
def fascia(d, y, h, a=CREAM, b=GREEN):
    """front of an upper tier: panelled parapet with stripes, rail, brackets and lamps"""
    lb(-H, H, d - .22, d, y, y + h, a); lb(-H, H, d - .30, d - .2, y - .02, y + .24, b); lb(-H, H, d - .34, d + .06, y + h, y + h + .12, b); lb(-H, H, d - .25, d - .2, y + h * .5 - .06, y + h * .5 + .06, RED)
    for i in range(6): x = -H + (i + .5) * 2.5; S.box((.14, .12, h - .2), (x, d - .26, y + h / 2), b, bev=.02, seg=1)
    rail(-H, H, d - .12, y + h + .1, .55)
def truss(x, pts_top, pts_bot, r0=.08, m=STEEL):
    S.pipe([(x, *p) for p in pts_top], r0, m, seg=6, fil=.05, arc=1); S.pipe([(x, *p) for p in pts_bot], r0, m, seg=6, fil=.05, arc=1); at = lambda P, y: next(a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]) for a, b in zip(P, P[1:]) if a[0] <= y <= b[0] + 1e-6)
    y0, y1 = pts_top[0][0] + .05, pts_top[-1][0] - .05; n = 9
    for i in range(n): u, v, w = (y0 + (y1 - y0) * (i + q) / n for q in (0, .5, 1)); S.pipe([(x, u, at(pts_bot, u)), (x, v, at(pts_top, v)), (x, w, at(pts_bot, w))], r0 * .6, m, seg=5, fil=.001, arc=1)
def column(x, y, z0, z1, m=STEEL, w=.34):
    for q in (-1, 1): S.box((w, .05, z1 - z0), (x, y + q * w * .5, (z0 + z1) / 2), m, bev=0)
    S.box((.05, w, z1 - z0), (x, y, (z0 + z1) / 2), m, bev=0); S.box((w + .2, w + .25, .12), (x, y, z1 - .06), m, bev=.02, seg=1)
def front():
    lb(-H, H, 4.0, 4.5, 0, 2.28, BRICK); lb(-H, H, 3.93, 4.62, 2.26, 2.42, CREAM); rail(-H, H, 4.25, 2.4, .5, GREEN); lb(-H, H, 4.5, 4.92, 1.6, 1.75, CON)
    for x in (-5.4, 5.0): S.box((1.0, .5, .5), (x, 3.3, .25), RED if x < 0 else BLUE, bev=.05); S.box((1.06, .54, .12), (x, 3.3, .55), WHITE, bev=.03)      # drink coolers
    S.box((2.2, .4, .07), (1.4, 3.35, .45), WOOD, bev=.02); [S.box((.07, .36, .42), (1.4 + q, 3.35, .21), DARK, bev=0) for q in (-.9, .9)]
# ------------------------------------------------ A: three tiers of concrete and steel
def segA():
    front(); tier(4.9, 1.75, 10, .6, [BLUE, YEL], (4, 7, 1.7))
    # concourse behind the lower tier
    lb(-H, H, 16.4, 19.6, 7.0, 7.16, COND); lb(-H, H, 19.4, 19.6, 7.1, 13.0, CREAM); lb(-H, H, 19.34, 19.42, 7.1, 8.0, GREEN)
    for x in (-5.6, -1.9, 1.9, 5.6): S.box((1.5, .1, 2.0), (x, 19.36, 8.6), DARK, bev=.02); S.box((1.9, .6, .1), (x, 19.0, 9.75), BUNT[int(x) % 5], bev=.02, rot=(.3, 0, 0)); S.cyl(.14, .12, (x, 17.0, 9.1), LAMP, seg=8)
    fascia(13.4, 8.75, 1.65); tier(13.6, 10.0, 6, .66, [YEL, RED]); bunting(13.0, 8.95)
    xprism([(13.2, 8.75), (20.6, 12.9), (20.6, 12.5), (13.2, 8.35)], -H, H, CON); [xprism([(13.3, 8.5), (20.6, 12.6), (20.6, 11.6), (13.3, 7.95)], x - .16, x + .16, COND) for x in (-5, 0, 5)]
    lb(-H, H, 20.4, 20.6, 13.4, 18.0, CREAM); [S.box((1.7, .1, 1.3), (x, 20.36, 15.0), GLASS, bev=0) or S.box((1.95, .06, 1.55), (x, 20.38, 15.0), WHITE, bev=.02, seg=1) for x in (-6, -3.4, 3.4, 6)]
    fascia(19.2, 15.1, 1.7, WHITE, BLUE); tier(19.4, 16.4, 7, .7, [RED, BLUE]); bunting(18.75, 15.3, 2)
    xprism([(19.0, 15.1), (28, 20.6), (28, 20.2), (19.0, 14.7)], -H, H, CON); [xprism([(19.1, 14.9), (28, 20.4), (28, 19.3), (19.1, 14.3)], x - .16, x + .16, COND) for x in (-5, 0, 5)]
    # back wall with a louvred clerestory
    lb(-H, H, 28.0, 28.5, 0, 22.6, BRICK); lb(-H, H, 28.0, 28.5, 24.9, 26.0, CREAM); lb(-H, H, 28.3, 28.4, 22.6, 24.9, GLASS); [S.box((.14, .3, 2.4), (-H + .6 + i * 1.06, 28.1, 23.75), GREEN, bev=0) for i in range(14)]; lb(-H, H, 27.9, 28.1, 22.4, 22.64, GREEN)
    # roof
    xprism([(12.4, 27.1), (29.2, 26.1), (29.2, 25.95), (12.4, 26.92)], -H, H, ROOF); lb(-H, H, 12.2, 12.5, 26.45, 27.25, WHITE); lb(-H, H, 12.14, 12.22, 26.6, 26.85, GREEN); lb(-H, H, 12.02, 12.2, 27.2, 27.34, GREEN)
    [lb(-H, H, y, y + .12, 26.98 - (y - 12.4) * .0585 - .32, 26.98 - (y - 12.4) * .0585 - .1, ROOFU) for y in np.arange(13.6, 28, 1.6)]
    for i in range(20): x = -H + (i + .5) * .75; S.prism([(x - .36, 26.46), (x - .18, 26.12), (x, 26.02), (x + .18, 26.12), (x + .36, 26.46)], 12.24, 12.3, GREEN if i % 2 else WHITE)
    for x in (-5, 0, 5): truss(x, [(12.6, 26.55), (28, 25.65)], [(12.6, 26.2), (18.9, 24.0), (28, 24.7)])
    for x in (-5, 5): column(x, 18.9, 0, 24.0)
    for x in (-2.5, 2.5): S.box((.5, .5, .9), (x, 13.2, 25.6), DARK, bev=.04, rot=(-.35, 0, 0)); S.pipe([(x, 13.2, 26.5), (x, 13.2, 26.0)], .03, DARK, seg=4)
    [S.cyl(.2, .16, (x, y, 25.0), LAMP, seg=10) for x in (-2.5, 2.5) for y in (17, 22, 26)]
def endA():
    P = [(4.0, 0), (4.0, 2.9), (4.9, 2.9)] + [q for j in range(10) for q in ((4.9 + j * DEP, 1.75 + j * .6 + 1.0), (4.9 + (j + 1) * DEP, 1.75 + j * .6 + 1.0))][1:] + [(16.4, 8.3), (13.1, 8.3), (13.1, 11.0), (13.6, 11.0), (20.4, 14.9), (20.4, 14.6), (18.9, 14.6), (18.9, 17.4), (19.6, 17.4), (28.6, 22.6), (28.6, 25.9), (12.4, 26.9), (12.4, 26.2), (27.2, 25.2), (27.2, 22.9)]
    P = [(4.0, 0), (4.0, 2.9)] + [q for j in range(10) for q in ((4.9 + j * DEP, 2.75 + j * .6), (4.9 + (j + 1) * DEP, 2.75 + j * .6))] + [(16.4, 9.0), (28.6, 9.0), (28.6, 0)]
    slab(P, BRICK); slab([(13.1, 8.3), (13.1, 11.0), (13.8, 11.0), (20.6, 15.0), (20.6, 9.0), (28.6, 9.0), (28.6, 22.4), (19.4, 17.4), (18.9, 17.4), (18.9, 14.4), (20.6, 12.4), (13.6, 8.3)], CREAM); slab([(26.4, 21.0), (28.6, 22.4), (28.6, 26.0), (26.4, 26.1)], CREAM)
    slab([(12.3, 26.4), (12.3, 27.2), (29.2, 26.2), (29.2, 25.4)], GREEN); [S.box((.62, 1.3, 1.7), (0, y, z), GLASS, bev=.03) for y, z in ((23, 11.5), (26, 11.5), (23, 15.5), (26, 15.5), (26, 19))]; column(0, 18.9, 0, 26.0, STEEL, .5)
def slab(P, m, t=.26): xprism(P, -t, t, m)
# ------------------------------------------------ B: the old pavilion
def segB():
    front(); tier(4.9, 1.75, 10, .6, [GREEN, RED], (4, 7, 1.7)); lb(-H, H, 16.4, 21.8, 7.0, 7.16, COND); lb(-H, H, 21.6, 22.0, 0, 16.4, BRICK); lb(-H, H, 21.5, 21.62, 7.1, 8.1, CREAM)
    fascia(14.0, 8.95, 1.65, WHITE, GREEN); tier(14.2, 10.2, 6, .66, [RED, YEL]); bunting(13.6, 9.15, 1); xprism([(13.8, 8.95), (21.2, 13.0), (21.2, 12.6), (13.8, 8.6)], -H, H, WOOD)
    for i in range(24): x = -H + (i + .5) * W / 24; S.box((.07, .07, 1.0), (x, 13.72, 9.8), WHITE if i % 2 else CREAM, bev=0)
    for x in (-5.6, -1.9, 1.9, 5.6):
        S.box((1.4, .12, 1.3), (x, 21.54, 14.7), GLASS, bev=0); S.cyl(.7, .12, (x, 21.54, 15.3), GLASS, axis='y', seg=16); S.box((1.75, .1, .16), (x, 21.5, 14.0), STONE, bev=.02); S.box((.08, .08, 1.9), (x, 21.46, 14.9), WHITE, bev=0); S.lathe([(.72, -.06), (.92, -.06), (.92, .06), (.72, .06)], (x, 21.5, 15.3), STONE, 16, rot=(math.pi / 2, 0, 0), a0=0, a1=math.pi)
    # pitched roof, eave to the field, ridge, dormer gable
    xprism([(12.7, 15.6), (18.4, 19.4), (24.0, 15.8), (24.0, 15.5), (18.4, 19.1), (12.7, 15.3)], -H, H, ROOFR); lb(-H, H, 18.25, 18.55, 19.3, 19.62, CREAM); lb(-H, H, 12.5, 12.76, 15.2, 15.72, WHITE); xprism([(12.9, 15.25), (18.4, 18.9), (23.8, 15.4), (23.8, 15.3), (12.9, 15.15)], -H, H, ROOFU)
    for i in range(20): x = -H + (i + .5) * .75; S.prism([(x - .375, 15.24), (x - .375, 15.0), (x - .2, 14.92), (x, 14.55), (x + .2, 14.92), (x + .375, 15.0), (x + .375, 15.24)], 12.56, 12.62, WHITE)
    for i in range(15): S.cyl(.05, .5, (-H + .5 + i, 18.4, 19.8), CREAM, seg=6, r2=.01)
    S.prism([(-2.6, 15.7), (2.6, 15.7), (0, 18.7)], 12.62, 12.9, CREAM); S.prism([(-2.0, 15.9), (2.0, 15.9), (0, 18.2)], 12.56, 12.64, GREEN); S.cyl(.62, .1, (0, 12.54, 16.7), WHITE, axis='y', seg=20); S.cyl(.44, .1, (0, 12.5, 16.7), RED, axis='y', seg=16)
    for q in (-1, 1): S.add([(q * 2.95, 12.3, 15.45), (0, 12.3, 18.95), (0, 18.2, 18.95), (q * 2.95, 13.2, 15.45)], [[0, 1, 2, 3][::-q]], ROOFR); S.pipe([(q * 2.95, 12.3, 15.4), (0, 12.3, 18.95)], .1, WHITE, seg=6)
    S.cyl(.07, 1.5, (0, 12.3, 19.6), WHITE, seg=6, r2=.02); S.sph(.17, (0, 12.3, 19.4), YEL, seg=8)
    for x in (-5.6, -1.9, 1.9, 5.6):
        S.cyl(.12, 5.2, (x, 13.7, 12.7), WHITE, seg=10); S.cyl(.2, .3, (x, 13.7, 15.0), GREEN, seg=10); S.cyl(.2, 9, (x, 14.4, 4.5), CREAM, seg=8)
        for q in (-1, 1): S.pipe([(x, 13.7, 13.8), (x + q * .5, 13.7, 14.7), (x + q * 1.25, 13.7, 15.1)], .05, WHITE, seg=5, fil=.5, arc=3); S.lathe([(.16, -.03), (.23, -.03), (.23, .03), (.16, .03)], (x + q * .42, 13.7, 14.95), WHITE, 10, rot=(math.pi / 2, 0, 0))
    [S.cyl(.18, .16, (x, 17, 14.6), LAMP, seg=10) for x in (-3.7, 0, 3.7)]
def endB():
    slab([(4.0, 0), (4.0, 2.9)] + [q for j in range(10) for q in ((4.9 + j * DEP, 2.75 + j * .6), (4.9 + (j + 1) * DEP, 2.75 + j * .6))] + [(16.4, 9.0), (22, 9.0), (22, 0)], BRICK); slab([(13.7, 8.7), (13.7, 11.2), (14.4, 11.2), (21, 15.1), (21.9, 15.1), (21.9, 8.7)], CREAM); slab([(20.4, 14.8), (20.4, 16.8), (18.4, 18.9), (13.0, 15.4), (13.0, 15.2), (18.4, 17.8), (19.6, 16.8), (19.6, 14.4)], WHITE); slab([(12.6, 15.3), (18.4, 19.2), (18.4, 19.6), (12.6, 15.8)], WHITE, .32); slab([(18.4, 19.6), (18.4, 19.2), (24.0, 15.6), (24.0, 16.0)], WHITE, .32)
    [S.box((.62, 1.1, 1.6), (0, y, 11), GLASS, bev=.03) for y in (17.6, 19.8)]; S.cyl(.14, 6.5, (0, 13.7, 12.2), WHITE, seg=10)
# ------------------------------------------------ C: open terrace
def segC():
    front(); tier(4.9, 1.75, 13, .58, [YEL, GREEN, BLUE], (4, 7, 1.7)); lb(-H, H, 19.85, 22.4, 8.9, 9.05, COND); lb(-H, H, 22.2, 22.6, 0, 10.7, BRICK); lb(-H, H, 22.1, 22.7, 10.65, 10.85, CREAM)
    for k, x in enumerate((-5.2, -.2, 5.0)):      # kiosks with striped awnings along the top
        c = [RED, BLUE, GREEN][k]; S.box((3.3, 1.7, 2.5), (x, 21.3, 10.25), CREAM, bev=.03); S.box((2.7, .1, 1.1), (x, 20.44, 10.4), DARK, bev=0); S.box((3.0, .5, .1), (x, 20.3, 9.8), WOOD, bev=.02); S.box((3.6, 2.1, .16), (x, 21.3, 11.62), c, bev=.03)
        for i in range(7): S.box((.5, 1.0, .06), (x - 1.5 + i * .5, 20.0, 11.12), c if i % 2 == 0 else WHITE, bev=0, rot=(.5, 0, 0)); S.box((.5, .05, .25), (x - 1.5 + i * .5, 19.56, 10.76), c if i % 2 == 0 else WHITE, bev=0)
        S.box((2.4, .12, .6), (x, 20.4, 12.05), YEL, bev=.03); S.text(['PIES', 'DRINKS', 'ICES'][k], .5, (x, 20.32, 12.05), RED if k != 1 else BLUE)
        [S.cyl(.12, .3, (x - .9 + i * .45, 20.25, 10.0), BUNT[(i + k) % 5], seg=8) for i in range(5)]
    for x in (-7.2, 2.4): S.pipe([(x, 21.9, 9), (x, 21.9, 14.0), (x, 21.2, 14.4)], .07, GREEN, seg=6, fil=.4); S.cyl(.24, .2, (x, 21.1, 14.3), LAMP, seg=10)
def endC():
    slab([(4.0, 0), (4.0, 2.9)] + [q for j in range(13) for q in ((4.9 + j * DEP, 2.75 + j * .58), (4.9 + (j + 1) * DEP, 2.75 + j * .58))] + [(22.6, 10.6), (22.6, 0)], BRICK)
# ------------------------------------------------ fence and unique props
def hand(x, y, z, l, w, turn): a = turn * math.tau; S.box((w, .04, l), (x + math.sin(a) * l * .42, y, z + math.cos(a) * l * .42), DARK, bev=0, rot=(0, a, 0))
def fence():
    n = 72
    for i in range(n): x = -H + (i + .5) * W / n; S.prism([(x - .06, .04), (x + .06, .04), (x + .06, .8), (x, .9), (x - .06, .8)], -.03, .0, WHITE)
    for z in (.24, .64): lb(-H, H, 0, .05, z, z + .08, WHITE)
    for i in range(6): S.box((.11, .11, .98), (-H + (i + .5) * 2.5, .1, .49), WHITE, bev=.02, seg=1); S.sph(.08, (-H + (i + .5) * 2.5, .1, 1.02), WHITE, seg=8)
def score():
    w, h = 13.6, 7.4; z0 = 5.0 - h / 2; S.box((w + 1.8, 1.0, 10), (0, .1, 5.0), WOODD, bev=.05)
    for i in range(26): S.box((.56, .1, 9.8), (-7.45 + i * .596, -.42, 5), WOODD if i % 3 else GREEND, bev=.012, seg=1)
    for q in (-1, 1): S.box((.42, .5, h + .9), (q * (w / 2 + .22), -.6, 5.0), CREAM, bev=.05); S.box((w + .9, .5, .42), (0, -.6, 5.0 + q * (h / 2 + .22)), CREAM, bev=.05); S.box((.5, .6, 14.0), (q * 7.9, .1, 3.2), GREEN, bev=.05); S.cyl(.3, .3, (q * 7.9, .1, 10.4), CREAM, seg=12, bev=.05); S.sph(.28, (q * 7.9, .1, 10.75), YEL, seg=12)
    S.dots([(q * (w / 2 + .22), -.86, 1.6 + i * .85) for q in (-1, 1) for i in range(9)], .06, DARK)
    # gable with a clock
    S.prism([(-8.6, 10.0), (8.6, 10.0), (8.6, 10.35), (0, 13.6), (-8.6, 10.35)], -.55, .7, CREAM); S.prism([(-6.3, 10.45), (6.3, 10.45), (0, 12.85)], -.62, -.5, GREEN)
    for q in (-1, 1): S.box((9.4, 1.8, .24), (q * 4.4, .05, 12.12), RED, bev=.04, rot=(0, q * .361, 0))
    S.cyl(1.32, .2, (0, -.7, 11.55), CREAM, axis='y', seg=36); S.cyl(1.14, .1, (0, -.82, 11.55), WHITE, axis='y', seg=36); [S.box((.09 if i % 3 else .13, .04, .2 if i % 3 else .3), (.93 * math.sin(i * math.pi / 6), -.88, 11.55 + .93 * math.cos(i * math.pi / 6)), DARK, bev=0, rot=(0, i * math.pi / 6, 0)) for i in range(12)]
    hand(0, -.9, 11.55, .62, .13, 5.72 / 12); hand(0, -.92, 11.55, .9, .09, 43 / 60); S.cyl(.09, .1, (0, -.92, 11.55), RED, axis='y', seg=10); S.cyl(.08, 2.6, (0, 0, 14.6), WHITE, seg=8)
    # catwalk, ladder, legs, lamps
    S.box((16.6, 1.5, .14), (0, -1.0, .68), WOOD, bev=.03)
    with S.at(0, 0, 0): [S.pipe([(-8.2 + i * 1.49, -1.68, .7), (-8.2 + i * 1.49, -1.68, 1.12)], .035, YEL, seg=5) for i in range(12)]; S.pipe([(-8.2, -1.68, 1.12), (8.2, -1.68, 1.12)], .045, YEL, seg=6)
    for i in range(7): x = -7.5 + i * 2.5; S.box((.24, .24, 5.2), (x, -.3, -2.0), WOOD, bev=.02, seg=1); i < 6 and S.pipe([(x, -.4, .4), (x + 2.5, -.4, -2.6)], .06, WOOD, seg=5)
    for i in range(6): x = -6 + i * 2.4; S.pipe([(x, -.8, 9.3), (x, -1.5, 9.6), (x, -1.7, 9.35)], .035, DARK, seg=5, fil=.2); S.cyl(.2, .2, (x, -1.72, 9.25), GREEN, seg=10, r2=.08)
    for q in (-1, 1): S.box((.08, .08, 9.4), (8.6 + q * .22, -.3, 5), WOOD, bev=0)
    [S.box((.44, .07, .07), (8.6, -.3, .6 + i * .45), WOOD, bev=0) for i in range(20)]
def screen():
    for i in range(11): S.box((6.8, .07, .42), (0, -.02, .95 + i * .39), WHITE, bev=.015, seg=1, rot=(-.16, 0, 0))
    for x in (-3.5, 0, 3.5): S.box((.16, .22, 5.0), (x, .14, 2.75), GREEN if x else WHITE, bev=.02); S.pipe([(x, .2, 4.0), (x, 1.5, .5)], .06, GREEN, seg=6)
    for z in (.62, 5.22): S.box((7.3, .24, .16), (0, .05, z), GREEN, bev=.03)
    for x in (-2.9, 2.9):
        for y in (.1, 1.4): S.lathe([(.12, -.05), (.34, -.05), (.34, .05), (.12, .05)], (x, y, .34), DARK, 16, rot=(0, math.pi / 2, 0)); S.cyl(.12, .14, (x, y, .34), YEL, axis='x', seg=10)
        S.box((.16, 1.9, .14), (x, .75, .56), GREEN, bev=.02)
    S.box((9, .12, .06), (0, .1, .03), DARK, bev=0); S.box((9, .12, .06), (0, 1.4, .03), DARK, bev=0)
def tower():
    for a in range(4):
        with S.at(rz=a * math.pi / 2): S.add([(-3.5, -3.5, 0), (3.5, -3.5, 0), (3.5, -3.5, 27), (-3.5, -3.5, 27)], [[0, 1, 2, 3]], BRICK, tc=[(0, 0, 0), (7, 0, 0), (7, 27, 0), (0, 27, 0)])
    for x in (-1, 1):
        for y in (-1, 1): [S.box((.9 + .3 * (i % 2), .9 + .3 * (i % 2), .62), (x * 3.2, y * 3.2, 1 + i * .92), STONE, bev=.05, seg=1) for i in range(29)]
    for z, s in ((14.0, 7.7), (20.2, 7.7), (27.2, 8.6), (27.8, 9.0)): S.box((s, s, .5), (0, 0, z), STONE, bev=.08)
    for a in range(4):
        with S.at(rz=a * math.pi / 2):
            for x in (-1.5, 1.5): S.box((1.2, .2, 3.0), (x, -3.52, 16.6), GLASS, bev=0); S.cyl(.6, .2, (x, -3.52, 18.1), GLASS, axis='y', seg=16); S.lathe([(.62, -.1), (.9, -.1), (.9, .1), (.62, .1)], (x, -3.6, 18.1), STONE, 16, rot=(math.pi / 2, 0, 0), a0=0, a1=math.pi); S.box((1.7, .4, .2), (x, -3.6, 15.0), STONE, bev=.03); S.box((.1, .1, 3.2), (x, -3.6, 16.8), WHITE, bev=0)
            S.cyl(2.75, .3, (0, -3.6, 23.7), STONE, axis='y', seg=40); S.cyl(2.4, .2, (0, -3.75, 23.7), WHITE, axis='y', seg=40); S.lathe([(2.4, -.1), (2.62, -.1), (2.62, .1), (2.4, .1)], (0, -3.8, 23.7), GREEND, 40, rot=(math.pi / 2, 0, 0))
            for i in range(12): S.box((.2 if i % 3 else .3, .06, .45 if i % 3 else .7), (1.98 * math.sin(i * math.pi / 6), -3.88, 23.7 + 1.98 * math.cos(i * math.pi / 6)), DARK, bev=0, rot=(0, i * math.pi / 6, 0))
            hand(0, -3.92, 23.7, 1.35, .3, 5.72 / 12); hand(0, -3.95, 23.7, 1.95, .2, 43 / 60); S.cyl(.2, .2, (0, -3.95, 23.7), YEL, axis='y', seg=12)
            for x in (-2.2, 0, 2.2): S.cyl(.32, 4.2, (x, -3.0, 30.2), STONE, seg=12)
            S.prism([(-3.9, 32.2), (3.9, 32.2), (0, 34.2)], -3.7, -3.2, STONE)
            S.sph(.45, (4.0, -4.0, 28.6), STONE, seg=12); S.cyl(.3, 1.2, (4.0, -4.0, 29.4), STONE, seg=8, r2=.05)
    S.box((4.6, 4.6, 4.2), (0, 0, 30.1), DARK, bev=0); S.box((7.4, 7.4, .5), (0, 0, 32.2), STONE, bev=.08)
    S.lathe([(3.4, 32.4), (3.5, 33.2), (3.3, 34.6), (2.6, 36.0), (1.5, 37.2), (.7, 37.8), (.7, 39.0), (.9, 39.1), (.5, 39.9), (.1, 41.6), (0, 41.8)], (0, 0, 0), COPPER, 24); [S.pipe([(3.52 * math.cos(a), 3.52 * math.sin(a), 33.2), (3.33 * math.cos(a), 3.33 * math.sin(a), 34.6), (2.63 * math.cos(a), 2.63 * math.sin(a), 36.0), (1.53 * math.cos(a), 1.53 * math.sin(a), 37.2)], .08, YEL, seg=5) for a in [i * math.pi / 6 for i in range(12)]]
# ------------------------------------------------ assemble: parts of one atlas stand 100 m apart
PARTS = {'a': {'segA': 0, 'endA': 100}, 'b': {'segB': 200, 'endB': 300, 'segC': 400, 'endC': 500}, 'c': {'fence': 600, 'p_score': 700, 'p_screen': 800, 'p_tower': 900}}
FN = {'segA': segA, 'endA': endA, 'segB': segB, 'endB': endB, 'segC': segC, 'endC': endC, 'fence': fence, 'p_score': score, 'p_screen': screen, 'p_tower': tower}
ONLY = os.environ.get('ONLY'); ghosts = '--' in sys.argv
for k, ps in PARTS.items():
    for n, x in ps.items():
        S.group(k)
        with S.at(x): FN[n]()
        S.group('ghost'); S.add([(x - 40, -70, 0), (x + 40, -70, 0), (x + 40, 60, 0), (x - 40, 60, 0)], [[0, 1, 2, 3]], GRASS)
        if n.startswith('seg'):
            for q in (-W, W):
                with S.at(x + q): FN[n]()
B.world('#ffffff', 1.0); sun = bpy.data.lights.new('s', 'SUN')
VIEWS = {'a': ((3, -62, 2), (0, 12, 13), 24), 'a2': ((-6, -10, 3), (2, 14, 12), 18), 'b': ((203, -62, 2), (200, 12, 10), 22), 'b2': ((194, -12, 6), (202, 14, 13), 14), 'c': ((403, -62, 2), (400, 14, 8), 22), 'score': ((702, -40, 0), (700, 0, 6), 18), 'screen': ((803, -12, 2), (800, 0, 2.8), 8), 'tower': ((910, -90, 2), (900, 0, 22), 24)}
if 'preview' in sys.argv: sun.energy = 3.5; sun.angle = .01; o = bpy.data.objects.new('s', sun); o.rotation_euler = Vector((-.62, -.5, .66)).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
EYES = [(x0 + dx, y, z) for ps in PARTS.values() for x0 in ps.values() for dx, y, z in ((0, -62, 1.5), (-34, -45, 2), (34, -45, 2), (-22, -10, 1.6), (22, -10, 1.6), (0, -85, 30), (0, -14, 5), (-60, -30, 8), (60, -30, 8))]
_cull = B.cull
def cull(objs, eyes): _cull([o for o in objs if o.name != 'ghost'], eyes)
B.cull = cull
def denoise(px):
    """the compositor needs a GPU: denoise by rendering the atlas as an emissive plane through Cycles' own CPU denoiser"""
    h, w = px.shape[:2]; tmp = os.path.join(bpy.app.tempdir, 'dn_out.exr'); img = bpy.data.images.new('dn', w, h, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'; a = np.ones((h, w, 4), np.float32); a[..., :3] = px; img.pixels.foreach_set(a.ravel()); img.update()
    sc = bpy.data.scenes.new('dn'); me = bpy.data.meshes.new('dn'); me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [[0, 1, 2, 3]]); uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); m = bpy.data.materials.new('dn'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    t, e, o = nt.nodes.new('ShaderNodeTexImage'), nt.nodes.new('ShaderNodeEmission'), nt.nodes.new('ShaderNodeOutputMaterial'); t.image = img; t.interpolation = 'Closest'; nt.links.new(t.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0]); me.materials.append(m)
    ob = bpy.data.objects.new('dn', me); cd = bpy.data.cameras.new('dn'); cd.type = 'ORTHO'; cd.ortho_scale = 2; co = bpy.data.objects.new('dnc', cd); co.location = (0, 0, 1); sc.collection.objects.link(ob); sc.collection.objects.link(co); sc.camera = co
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = 1; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = False; c.denoising_input_passes = 'RGB'; c.pixel_filter_type = 'BOX'; c.filter_width = .01
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.view_settings.view_transform = 'Raw'; sc.render.filepath = tmp; bpy.ops.render.render(write_still=True, scene='dn')
    r_ = bpy.data.images.load(tmp, check_existing=False); r_.colorspace_settings.name = 'Non-Color'; q = np.empty(w * h * r_.channels, np.float32); r_.pixels.foreach_get(q); q = q.reshape(h, w, -1)[..., :3]; bpy.data.images.remove(r_); bpy.data.images.remove(img); bpy.data.scenes.remove(sc); return q
if sys.platform != 'darwin': B.denoise = denoise
if 'dntest' in sys.argv: g = np.random.rand(256, 256, 3) * .4 + np.linspace(0, 1, 256)[:, None, None]; q = B.denoise(g.astype(np.float32)); print('DN', abs(q[::, :, 0].mean(1) - g[..., 0].mean(1)).max(), g[60].std(), q[60].std()); sys.exit()
B.main(S, VIEWS, 'mcg1981', {k: [k] for k in PARTS}, EYES)
if 'bake' in sys.argv: json.dump(PARTS, open(os.path.join(sys.argv[sys.argv.index('bake') + 1], 'parts.json'), 'w'))
