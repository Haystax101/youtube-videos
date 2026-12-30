"""The other places of 080: the reception, the real expert's waiting room, the wrong classroom. Each is a collection that is only on while it is filmed."""
import bpy, math, os, random, contextlib, tempfile
from mathutils import Vector, Euler, Matrix
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import realpeople as RP
from newsroom import pbr, box, cyl, plane, area, put, slab, FONT
PH = os.environ.get('PH', '/tmp/ph'); TMP = tempfile.mkdtemp(); HERE = os.path.dirname(os.path.abspath(__file__)); PLACES = {}
@contextlib.contextmanager
def place(name):
    c = PLACES.get(name)
    if not c: c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c); PLACES[name] = c
    vl = bpy.context.view_layer; old = vl.active_layer_collection; vl.active_layer_collection = vl.layer_collection.children[name]
    yield c
    vl.active_layer_collection = old
def show(name):
    for n, c in PLACES.items():
        if c.hide_render == (n == name): c.hide_render = n != name
F = lambda s: ImageFont.truetype(FONT, s)
def surf(name, scale=1.0, tint=None, rough=None, bump=1.0, coat=0.0):
    """a photographed surface, laid by position so nothing has to be unwrapped"""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; L = n.links.new; N = n.nodes.new
    g = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3; geo = N('ShaderNodeNewGeometry'); L(geo.outputs['Position'], mp.inputs[0])
    def tex(k, cs):
        t = N('ShaderNodeTexImage'); t.image = RP.image(f'{PH}/{name}/{k}.jpg', cs); t.projection = 'BOX'; t.projection_blend = .1; L(mp.outputs[0], t.inputs[0]); return t
    c = tex('col', 'sRGB'); out = c.outputs[0]
    if tint: x = N('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; L(out, x.inputs[6]); x.inputs[7].default_value = (*tint, 1); out = x.outputs[2]
    L(out, b.inputs['Base Color']); r = tex('rough', 'Non-Color'); q = N('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = rough or 1; L(r.outputs[0], q.inputs[0]); L(q.outputs[0], b.inputs['Roughness'])
    h = N('ShaderNodeBump'); h.inputs['Strength'].default_value = .25 * bump; h.inputs['Distance'].default_value = .01; bw = N('ShaderNodeRGBToBW'); L(c.outputs[0], bw.inputs[0]); L(bw.outputs[0], h.inputs['Height']); L(h.outputs[0], b.inputs['Normal']); b.inputs['Coat Weight'].default_value = coat; return m
def model(name, p, rz=0.0, scale=1.0, only=None):
    """a Poly Haven model; repeated ones share their mesh. `only`: part of the names to keep"""
    before = set(bpy.data.objects); RP.quiet(bpy.ops.import_scene.gltf, filepath=f'{PH}/{name}/{name}.gltf'); new = [o for o in bpy.data.objects if o not in before]; col = bpy.context.collection
    e = bpy.data.objects.new(name, None); col.objects.link(e)
    for o in new:
        if only and o.type == 'MESH' and not any(k in o.name for k in only): bpy.data.objects.remove(o, do_unlink=True); continue
        for c in list(o.users_collection): c.objects.unlink(o)
        col.objects.link(o)
        if o.parent is None: o.parent = e
    e.location = p; e.rotation_euler = (0, 0, rz); e.scale = (scale,) * 3; return e
def pic(name, w, h, bg, draw):
    im = Image.new('RGB', (w, h), bg); draw(ImageDraw.Draw(im), im); p = f'{TMP}/{name}.png'; im.save(p); return p
def poster(p, w, h, img, face, frame, name):
    """framed picture on a wall. face: rotation about z (0 = looks towards -y)"""
    q = Matrix.Rotation(face, 3, 'Z'); f = lambda x, y, z: tuple(Vector(p) + q @ Vector((x, y, z)))
    box(f(0, 0, 0), (w + .05, .025, h + .05), frame, .004, (0, 0, face)); plane(f(0, -.0135, 0), w, h, pbr(name, (1, 1, 1), .35, tex=img, coat=.3), (math.pi / 2, 0, face))
def spot(p, tg, e, col, ang=.9, size=.06):
    l = bpy.data.lights.new('s', 'SPOT'); l.energy = e; l.color = col; l.spot_size = ang; l.spot_blend = .6; l.shadow_soft_size = size; o = bpy.data.objects.new('s', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(tg) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
def sunbeam(p, tg, e, col, w, h):   # daylight through one window: a hard-edged slab of light
    l = bpy.data.lights.new('d', 'AREA'); l.shape = 'RECTANGLE'; l.size = w; l.size_y = h; l.energy = e; l.color = col; l.spread = .5; o = bpy.data.objects.new('d', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(tg) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
def window(x, y0, y1, z0, z1, side, day, frame, blind=None, panes=3):
    """a window in the side wall at x (side -1 left, 1 right): a bright view behind, frame, optional slatted blind"""
    yc, w = (y0 + y1) / 2, y1 - y0; plane((x + side * .6, yc, (z0 + z1) / 2), w * 1.9, (z1 - z0) * 1.5, day, (math.pi / 2, 0, -side * math.pi / 2))
    for k in range(panes + 1): box((x, y0 + w * k / panes, (z0 + z1) / 2), (.09, .05, z1 - z0), frame, .006)
    for z in (z0, z1): box((x, yc, z), (.11, w + .05, .06), frame, .006)
    if blind:
        n = int((z1 - z0) / .06)
        for k in range(n): box((x - side * .07, yc, z1 - .05 - k * .06), (.045, w - .04, .002), blind, 0, (0, side * .5, 0))
def wall_with_hole(x, ya, yb, H, y0, y1, z0, z1, m, t=.12):   # a side wall with a window opening
    box((x, (ya + y0) / 2, H / 2), (t, y0 - ya, H), m, 0); box((x, (y1 + yb) / 2, H / 2), (t, yb - y1, H), m, 0); box((x, (y0 + y1) / 2, z0 / 2), (t, y1 - y0, z0), m, 0); box((x, (y0 + y1) / 2, (z1 + H) / 2), (t, y1 - y0, H - z1), m, 0)
def dayview(name, e, sky=((120, 170, 235), (225, 236, 250)), seed=3):
    def d(q, im):
        W, H = im.size
        for y in range(H): k = y / H; q.line([(0, y), (W, y)], fill=tuple(int(a + (b - a) * k) for a, b in zip(*sky)))
        r = random.Random(seed); x = 0
        while x < W:
            w = r.randint(70, 170); h = r.randint(int(H * .2), int(H * .55)); c = r.choice([(176, 168, 158), (150, 158, 172), (190, 176, 160), (132, 142, 158)]); q.rectangle([x, H - h, x + w, H], fill=c)
            for wy in range(H - h + 16, H, 30):
                for wx in range(x + 10, x + w - 14, 24): q.rectangle([wx, wy, wx + 12, wy + 17], fill=tuple(int(v * .62) for v in c))
            x += w
        for _ in range(26): x = r.randint(0, W); s = r.randint(30, 70); q.ellipse([x - s, H - s, x + s, H + s], fill=r.choice([(92, 128, 74), (76, 112, 66), (110, 142, 84)]))
        im.paste(im.filter(ImageFilter.GaussianBlur(16)))   # out of focus and overexposed, like a bright window behind an indoor shot
    return pbr(name, (0, 0, 0), 1, tex=pic(name, 1200, 700, (0, 0, 0), d), e=e)

def reception():
    with place('reception'):
        wall = surf('beige_wall_001', .4, (1.25, 1.27, 1.3), bump=.4); fl = surf('terrazzo_tiles', .55, (.95, .93, .9), .75, bump=.2, coat=.25); wood = surf('laminate_floor_02', .9, (.9, .72, .55), .8); dk = pbr('dkm', (.04, .042, .05), .35, .7, wear=.2); wh = pbr('whg', (.75, .75, .74), .25, coat=.6, wear=.1)
        frame = pbr('frame', (.10, .105, .115), .4, .5); blue = pbr('blue', (.02, .09, .32), .45, coat=.3); led = pbr('led2', (1, 1, 1), emit=(1, .90, .76), e=7); blind = pbr('blind', (.80, .78, .74), .5)
        box((0, 0, -.05), (9.2, 9, .1), fl, 0); box((0, 3.06, 1.5), (9.2, .12, 3), wall, 0); box((0, 0, 3.05), (9.2, 9, .1), pbr('ceil', (.8, .8, .78), .9), 0); box((0, 2.985, .05), (9.2, .025, .1), wh)
        wall_with_hole(-4.0, -4.4, 3.0, 3, -2.2, 2.2, .35, 2.65, wall); window(-4.0, -2.2, 2.2, .35, 2.65, -1, dayview('city', 4.2), frame, blind, 4)
        # oak slats behind the desk, with the sign
        for k in range(34): box((.35 + k * .105, 2.965, 1.5), (.055, .05, 3), wood, .004)
        def sign(d, im): d.text((512, 78), 'RECEPTION', font=F(130), fill=(255, 255, 255), anchor='mm')
        plane((2.05, 2.90, 2.38), 1.9, .29, pbr('sign', (0, 0, 0), .4, tex=pic('sign', 1024, 156, (7, 26, 82), sign), e=.8), (math.pi / 2, 0, 0)); box((0, -4.4, 1.5), (9.2, .12, 3), wall, 0); poster((.9, -4.33, 1.7), 1.5, 1.0, pic('a3', 900, 600, (226, 218, 200), lambda q, im: [q.rectangle([90 * k, 300 - 60 * ((k * 7) % 5), 90 * k + 70, 600], fill=c) for k, c in enumerate([(196, 84, 60), (232, 178, 92), (44, 84, 110), (120, 168, 176), (232, 190, 110), (38, 92, 120), (196, 84, 60), (44, 84, 110), (232, 178, 92), (120, 168, 176)])]), math.pi, dk, 'art3')
        box((2.05, 2.925, 2.38), (1.96, .045, .35), blue, .01)
        # the desk
        box((2.05, 1.72, .53), (2.5, .10, 1.06), wood, .01); box((2.05, 1.74, 1.085), (2.62, .42, .05), wh, .012); box((2.05, 1.99, .74), (2.5, .62, .04), wood, .006); box((2.05, 1.66, .03), (2.4, .03, .02), led, 0); box((.82, 1.95, .53), (.06, .6, 1.06), wood, .008); box((2.05, 1.665, .62), (.9, .02, .34), blue, .01)
        box((2.55, 1.99, 1.02), (.52, .03, .32), dk, .008, (0, 0, .25)); box((2.55, 2.0, .82), (.06, .05, .16), dk); plane((2.546, 2.008, 1.02), .49, .29, pbr('mon', (0, 0, 0), .2, emit=(.5, .7, 1), e=1.4), (-math.pi / 2, 0, math.pi + .25))
        model('stationery_supplies', (1.15, 1.72, 1.18)); model('potted_plant_04', (2.98, 1.70, 1.11), .4, 1.2); model('binder_notebook', (1.55, 1.70, 1.112), .3)
        # waiting corner
        model('modern_arm_chair_01', (-.95, .42, 0), .16); model('modern_arm_chair_01', (-2.05, .52, 0), -.02); model('modern_coffee_table_01', (-1.45, -.62, 0), math.pi / 2 + .06); model('potted_plant_02', (-3.05, 1.5, 0), .6, 1.7); model('potted_plant_02', (.05, 2.5, 0), 2.1, 1.5); model('wall_clock', (-.55, 2.99, 2.2), 0, 1.25)
        for k in range(5): box((-1.62 + .012 * k, -.62 + .01 * k, .395 + k * .006), (.21, .28, .005), pbr(f'mag{k}', random.Random(k).choice([(.6, .1, .1), (.1, .3, .5), (.7, .6, .3), (.2, .2, .2)]), .3), 0, (0, 0, .3 + .12 * k))
        mug = pbr('mug2', (.7, .7, .68), .2, coat=1); cyl((-1.22, -.52, .435), .04, .09, mug); cyl((-1.22, -.52, .4805), .034, .001, pbr('cof2', (.03, .012, .006), .05))
        def art(seed, cols):
            def d(q, im):
                r = random.Random(seed)
                for _ in range(9): x, y, s = r.randint(0, 600), r.randint(0, 800), r.randint(90, 300); q.ellipse([x - s, y - s, x + s, y + s], fill=r.choice(cols))
            return d
        poster((-2.55, 2.985, 1.72), .62, .84, pic('a1', 600, 800, (232, 222, 204), art(3, [(196, 84, 60), (232, 178, 92), (44, 84, 110), (222, 206, 180)])), 0, dk, 'art1'); poster((-1.62, 2.985, 1.72), .62, .84, pic('a2', 600, 800, (222, 226, 226), art(8, [(38, 92, 120), (120, 168, 176), (232, 190, 110), (240, 236, 224)])), 0, dk, 'art2')
        # glass doors on the right
        wall_with_hole(4.0, -4.4, 3.0, 3, -1.9, .9, 0, 2.5, wall); gl = pbr('gl', (.9, .97, 1), 0); b = gl.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value = .12
        for y in (-1.9, -.5, .9): box((4.0, y, 1.25), (.08, .06, 2.5), frame)
        box((4.0, -.5, 2.5), (.08, 2.86, .06), frame); plane((4.6, -.5, 1.5), 4, 3.4, dayview('cor', 2.4, ((190, 200, 215), (225, 226, 228)), 9), (math.pi / 2, 0, -math.pi / 2))
        for x in (-2.4, 0, 2.4):
            for y in (-1.6, 1.0): box((x, y, 2.985), (1.15, .32, .03), led, 0); box((x, y, 2.99), (1.22, .39, .03), dk, 0)
        sunbeam((-5.6, -1.5, 3.4), (-.9, .5, .6), 900, (1, .87, .68), 1.6, 1.6); area((-3.7, .0, 1.7), (0, 0, 1.0), 3.2, 90, (.82, .90, 1), 2); area((1.6, -3.2, 2.7), (-.4, .4, 1.0), 1.6, 75, (1, .94, .86)); area((2.6, .2, 2.8), (2.0, 2.2, 1.1), .9, 26, (1, .9, .78))
        area((-1.2, 2.4, 2.8), (-.9, .4, 1.2), .6, 30, (.8, .9, 1))

def waiting(tv):
    """returns the television's image texture node"""
    with place('waiting'):
        wall = surf('beige_wall_001', .4, (.34, .60, .56), bump=.4); fl = surf('herringbone_parquet', .75, (.85, .7, .55), .8, coat=.15); wh = pbr('wh3', (.72, .71, .68), .35); dk = pbr('dk3', (.02, .02, .024), .35, wear=.15); brass = pbr('brass', (.55, .38, .16), .28, 1); shade = pbr('shade', (.9, .75, .5), .8, emit=(1, .66, .34), e=2.6)
        box((0, 0, -.05), (6.4, 7, .1), fl, 0); box((0, 1.75, 1.4), (6.4, .12, 2.8), wall, 0); box((0, -3.3, 1.4), (6.4, .12, 2.8), wall, 0); box((2.9, -.8, 1.4), (.12, 5.2, 2.8), wall, 0); box((0, 0, 2.85), (6.4, 7, .1), pbr('ceil3', (.7, .69, .66), .9), 0)
        for y, s in ((1.68, 1), (-3.23, -1)): box((0, y, .06), (6.4, .02, .12), wh); box((0, y, 2.74), (6.4, .06, .08), wh)
        wall_with_hole(-2.9, -3.3, 1.75, 2.8, -1.6, .4, .8, 2.3, wall); window(-2.9, -1.6, .4, .8, 2.3, -1, dayview('garden', 2.2, seed=12), wh, None, 2)
        for y in (-1.95, .78): box((-2.78, y, 1.45), (.10, .42, 2.5), surf('poly_wool_herringbone', 2.2, (.75, .5, .35)), .03)
        rug = surf('poly_wool_herringbone', 1.4, (.55, .28, .22)); box((.0, -.75, .008), (2.6, 1.7, .016), rug, .006)
        model('sofa_02', (0, .28, 0), 0, 1.0); model('modern_coffee_table_01', (.1, -.95, 0), math.pi / 2); model('potted_plant_02', (-1.62, 1.1, 0), 1.2, 1.55); model('potted_plant_04', (.42, -.95, .39), 0, 1.1)
        cyl((1.35, .75, .015), .14, .03, brass); cyl((1.35, .75, .8), .011, 1.55, brass); cyl((1.35, .75, 1.62), .20, .26, shade, r2=.13)
        l = bpy.data.lights.new('lamp', 'POINT'); l.energy = 26; l.color = (1, .68, .38); l.shadow_soft_size = .1; o = bpy.data.objects.new('lamp', l); bpy.context.collection.objects.link(o); o.location = (1.35, .75, 1.42)
        def art(q, im):
            W, H = im.size
            for y in range(H): k = y / H; q.line([(0, y), (W, y)], fill=(int(226 - 70 * k), int(170 - 40 * k), int(110 + 40 * k)))
            for j, c in enumerate([(120, 108, 120), (84, 84, 104), (50, 56, 76)]):
                r = random.Random(j); pts = [(0, H)] + [(x, H * (.48 + .15 * j) + 40 * math.sin(x / (70 + 20 * j) + j * 2) + r.randint(-12, 12)) for x in range(0, W + 40, 40)] + [(W, H)]; q.polygon(pts, fill=c)
        poster((-.75, 1.685, 1.72), .95, .64, pic('hills', 950, 640, (0, 0, 0), art), 0, brass, 'hills'); poster((.35, 1.685, 1.72), .5, .64, pic('hills2', 500, 640, (0, 0, 0), art), 0, brass, 'hills2')
        # the television, on a low cabinet and the wall
        box((0, -3.0, .24), (1.9, .42, .42), surf('laminate_floor_02', 1.1, (.6, .42, .3), .8), .01); box((0, -3.21, 1.42), (1.50, .06, .88), dk, .012); t = plane((0, -3.177, 1.42), 1.44, .81, pbr('tv', (0, 0, 0), .15, tex=tv, e=1.7), (math.pi / 2, 0, math.pi)); model('potted_plant_04', (.72, -3.0, .45), 1, 1.2)
        area((-2.6, -.6, 1.7), (.2, 0, 1.0), 1.5, 90, (.84, .92, 1), 1.2); area((1.5, -2.4, 2.3), (0, .1, 1.1), .9, 30, (1, .86, .70)); area((0, -3.0, 1.45), (0, .2, 1.1), 1.2, 11, (.55, .7, 1), .7)
        return next(n for n in t.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE')

def classroom():
    with place('classroom'):
        wall = surf('beige_wall_001', .4, (1.3, 1.2, .92), bump=.4); fl = surf('laminate_floor_02', .7, (.95, .8, .62), .8, coat=.2); wood = surf('laminate_floor_02', 1.2, (.72, .5, .34), .8); wh = pbr('wh4', (.8, .8, .78), .4); green = pbr('board', (.018, .075, .05), .75)
        box((0, 0, -.05), (8, 9, .1), fl, 0); box((0, 3.0, 1.55), (8, .12, 3.1), wall, 0); box((0, 0, 3.15), (8, 9, .1), wh, 0); box((3.6, 0, 1.55), (.12, 9, 3.1), wall, 0); box((0, 2.93, .06), (8, .02, .12), wood)
        wall_with_hole(-3.4, -4.4, 3.0, 3.1, -1.8, 2.3, .9, 2.7, wall); window(-3.4, -1.8, 2.3, .9, 2.7, -1, dayview('school', 3.4, seed=21), wh, None, 4)
        def chalk(d, im):
            r = random.Random(2)
            for _ in range(60): x, y = r.randint(0, 1800), r.randint(0, 800); d.line([(x, y), (x + r.randint(60, 260), y + r.randint(-14, 14))], fill=(24, 62, 48), width=r.randint(8, 30))
            d.text((90, 60), 'A B C D E F G', font=F(120), fill=(226, 232, 224)); d.text((90, 250), '7 + 5 = 12', font=F(130), fill=(244, 226, 150)); d.text((90, 430), '9 - 4 = 5', font=F(130), fill=(226, 232, 224)); d.ellipse([1210, 260, 1480, 530], outline=(240, 170, 170), width=12); d.polygon([(1560, 540), (1690, 280), (1790, 540)], outline=(170, 210, 240), width=12)
        plane((0, 2.925, 1.75), 2.9, 1.25, pbr('chalk', (1, 1, 1), .8, tex=pic('chalk', 1856, 800, (18, 54, 41), chalk)), (math.pi / 2, 0, 0))
        for z in (1.10, 2.40): box((0, 2.92, z), (3.0, .06, .06), wood, .006)
        for x in (-1.48, 1.48): box((x, 2.92, 1.75), (.06, .06, 1.36), wood, .006)
        box((0, 2.87, 1.075), (2.9, .09, .02), wood, .004); [box((-.4 + .3 * k, 2.86, 1.092), (.07, .012, .012), wh, .004, (0, 0, .2 * k)) for k in range(3)]
        def kid(seed):
            def d(q, im):
                r = random.Random(seed); q.rectangle([0, 290, 400, 400], fill=(120, 190, 90)); q.ellipse([300, 20, 370, 90], fill=(250, 205, 60)); q.rectangle([90, 180, 230, 320], fill=r.choice([(220, 90, 80), (90, 130, 220), (240, 170, 80)])); q.polygon([(70, 185), (160, 100), (250, 185)], fill=(150, 80, 60)); q.rectangle([140, 250, 180, 320], fill=(90, 60, 50)); q.line([(300, 330), (300, 260)], fill=(40, 40, 40), width=6); q.ellipse([282, 220, 318, 258], outline=(40, 40, 40), width=6)
            return d
        for k in range(5):
            for j in range(2): plane((-2.75 + (k % 2) * .42 if k < 2 else 1.95 + (k - 2) * .42, 2.93, 1.5 + j * .46), .34, .34, pbr(f'k{k}{j}', (1, 1, 1), .8, tex=pic(f'k{k}{j}', 400, 400, (200, 226, 250), kid(k * 3 + j))), (math.pi / 2, (.06 if (k + j) % 2 else -.05), 0))
        for x in (-1.6, 1.6):
            for y in (-1.5, 1.2): box((x, y, 3.085), (1.3, .3, .03), pbr('tube', (1, 1, 1), emit=(1, .96, .88), e=5), 0)
        # desks: his at the front, the children's around it
        for x, y, r in ((0, -.45, 0), (-.76, .39, .08), (.78, .35, -.08), (-.40, 1.49, .02), (.42, 1.53, -.03)): model('SchoolDesk_01', (x, y, 0), r).scale.z = .87
        bk = [pbr(f'bk{k}', c, .5) for k, c in enumerate([(.6, .08, .06), (.05, .2, .5), (.75, .5, .08), (.08, .4, .2)])]
        for k in range(6): box((2.95, 2.55 - k * .001, .92 + .035 * k), (.32, .24, .034), bk[k % 4], .004, (0, 0, .15 * math.sin(k * 3)))
        box((2.95, 2.6, .45), (1.1, .5, .9), wood, .01)
        sunbeam((-5.4, -2.0, 3.6), (0, 0, .8), 900, (1, .88, .68), 1.6, 1.4); area((-3.1, .2, 1.9), (0, 0, 1), 3.4, 100, (.84, .92, 1), 1.6); area((1.7, -2.8, 2.7), (0, 0, 1), 1.4, 60, (1, .93, .84)); area((.6, 2.6, 2.9), (0, -.4, 1.2), .7, 32, (1, .9, .75))
