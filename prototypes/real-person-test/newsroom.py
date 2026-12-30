"""A television news studio, built in code. build() returns the things that move."""
import bpy, math, random, os, tempfile
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont, ImageFilter
TMP = tempfile.mkdtemp(); FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'font.ttf')
def pbr(name, col, rough=0.5, metal=0.0, coat=0.0, emit=None, e=0.0, tex=None, wear=0.0, alpha=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; L = n.links.new
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.05
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = e
    if tex:
        t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(tex)
        if e: L(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = e; b.inputs['Base Color'].default_value = (0.01, 0.01, 0.01, 1)
        else: L(t.outputs[0], b.inputs['Base Color'])
    if wear:   # smears and fine scratches in the shine: what makes a floor or desk look real
        z = n.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 3.0; z.inputs['Detail'].default_value = 8; r = n.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = 0.35; r.inputs['From Max'].default_value = 0.7; r.inputs['To Min'].default_value = rough; r.inputs['To Max'].default_value = rough + wear
        g = n.nodes.new('ShaderNodeTexCoord'); L(g.outputs['Object'], z.inputs['Vector']); L(z.outputs[0], r.inputs['Value']); L(r.outputs[0], b.inputs['Roughness'])
    return m
def put(o, m, parent=None):
    o.data.materials.append(m)
    if parent: o.parent = parent
    return o
def box(p, s, m, bevel=0.006, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False)
    if bevel: q = o.modifiers.new('b', 'BEVEL'); q.width = min(bevel, min(s) * 0.45); q.segments = 3
    for f in o.data.polygons: f.use_smooth = False
    return put(o, m, parent)
def cyl(p, r, h, m, rot=(0, 0, 0), parent=None, r2=None, seg=48):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation=rot); o = bpy.context.object; q = o.modifiers.new('b', 'BEVEL'); q.width = min(0.004, r * 0.2, h * 0.2); q.segments = 2; q.limit_method = 'ANGLE'
    for f in o.data.polygons: f.use_smooth = len(f.vertices) == 4
    return put(o, m, parent)
def slab(outline, z0, z1, m, bevel=0.01):
    n = len(outline); v = [(x, y, z0) for x, y in outline] + [(x, y, z1) for x, y in outline]; f = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new('s'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('s', me); bpy.context.collection.objects.link(o); q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = 3; q.limit_method = 'ANGLE'; q.angle_limit = 0.9
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    return put(o, m)
def plane(p, w, h, m, rot):
    bpy.ops.mesh.primitive_plane_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = (w, h, 1); return put(o, m)
def area(p, tg, size, e, col, shape=None):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = e; l.color = col
    if shape: l.shape = 'RECTANGLE'; l.size_y = shape
    o = bpy.data.objects.new('a', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(tg) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
def arc(R, cy, a0, a1, n=40): return [(R * math.sin(a), cy - R * math.cos(a)) for a in [a0 + (a1 - a0) * i / n for i in range(n + 1)]]

# ---------------------------------------------------------------- printed things
def skyline(p):
    W, H = 2400, 1200; im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); r = random.Random(4)
    for y in range(H): k = y / H; d.line([(0, y), (W, y)], fill=(int(10 + 150 * k ** 2.2), int(26 + 88 * k ** 1.6), int(78 + 90 * k)))
    for layer, (base, col) in enumerate([(520, (30, 52, 104)), (660, (18, 34, 74)), (800, (9, 18, 42))]):
        x = -40
        while x < W:
            w = r.randint(60, 170); h = r.randint(80, 420) * (1 if layer else 1.2); y0 = H - (H - base) - h + 200; d.rectangle([x, y0, x + w, H], fill=col)
            if r.random() < 0.25: d.polygon([(x, y0), (x + w / 2, y0 - w * 0.9), (x + w, y0)], fill=col)
            for wy in range(int(y0) + 14, H, 22):
                for wx in range(int(x) + 8, int(x + w) - 10, 18):
                    if r.random() < 0.20: d.rectangle([wx, wy, wx + 7, wy + 10], fill=tuple(int(c * q + b * (1 - q)) for c, b, q in zip(r.choice([(255, 196, 120), (255, 216, 160), (150, 180, 235)]), col, [r.uniform(.15, .8)] * 3)))
            x += w + r.randint(-6, 26)
    im = im.filter(ImageFilter.GaussianBlur(3)); d = ImageDraw.Draw(im, 'RGBA'); d.rectangle([0, 960, W, 1090], fill=(176, 14, 30, 235)); f = ImageFont.truetype(FONT, 104)
    for i in range(4): d.text((90 + i * 760, 948), 'NEWS LIVE', font=f, fill=(255, 255, 255, 240))
    im.save(p); return p
def cv(p):
    W, H = 1240, 1754; im = Image.new('RGB', (W, H), (246, 245, 240)); d = ImageDraw.Draw(im); F = lambda s: ImageFont.truetype(FONT, s); d.text((110, 100), 'MY CV', font=F(150), fill=(24, 28, 40)); d.rectangle([110, 300, 1130, 312], fill=(30, 80, 170))
    d.rectangle([860, 96, 1130, 280], fill=(196, 206, 218)); d.ellipse([945, 112, 1045, 216], fill=(110, 122, 140)); d.pieslice([900, 210, 1090, 380], 180, 360, fill=(110, 122, 140)); r = random.Random(2); y = 360
    for h in ('EXPERIENCE', 'SKILLS', 'HOBBIES'):
        d.text((110, y), h, font=F(56), fill=(30, 80, 170)); y += 92
        for _ in range(6): d.rounded_rectangle([110, y, 110 + r.randint(560, 1000), y + 15], 6, fill=(120, 124, 134)); y += 42
        y += 60
    im.save(p); return p
def notes(p):
    W, H = 1000, 1400; im = Image.new('RGB', (W, H), (240, 240, 238)); d = ImageDraw.Draw(im); r = random.Random(6); d.text((80, 70), 'RUNNING ORDER', font=ImageFont.truetype(FONT, 70), fill=(150, 16, 30))
    for i in range(24): d.rounded_rectangle([80, 210 + i * 46, 80 + r.randint(420, 830), 224 + i * 46], 6, fill=(90, 92, 100))
    im.save(p); return p
def screen(p, still=None):
    im = Image.new('RGB', (960, 540), (16, 40, 96)); d = ImageDraw.Draw(im)
    if still and os.path.exists(still): q = Image.open(still).convert('RGB'); s = 960 / q.width; q = q.resize((960, int(q.height * s))); im.paste(q.crop((0, 60, 960, 600)))
    else:
        for y in range(540): d.line([(0, y), (960, y)], fill=(16 + y // 14, 40 + y // 12, 110 + y // 9))
    d.rectangle([0, 430, 960, 500], fill=(176, 14, 30)); d.text((24, 432), 'LIVE', font=ImageFont.truetype(FONT, 54), fill='white'); im.save(p); return p

def build(still=None):
    J = lambda n: os.path.join(TMP, n)
    blk = pbr('black', (.012, .012, .015), .42, wear=.15); dk = pbr('darkmetal', (.05, .052, .06), .32, .8, wear=.2); wh = pbr('white', (.72, .73, .75), .22, coat=.6, wear=.12); glass = pbr('desktop', (.018, .024, .042), .07, coat=1, wear=.12)
    floor = pbr('floor', (.022, .026, .038), .09, wear=.22, coat=.4); wood = pbr('slat', (.17, .085, .04), .42, wear=.15); led = pbr('led', (1, 1, 1), emit=(.35, .62, 1), e=9); ledw = pbr('ledw', (1, 1, 1), emit=(1, .82, .6), e=2.2); red = pbr('tally', (.3, 0, 0), emit=(1, .03, .02), e=24)
    wall = pbr('wall', (.035, .045, .075), .6); rub = pbr('seat', (.03, .03, .034), .55, wear=.2)
    box((0, 0, -.05), (16, 16, .1), floor, 0)
    # desk: a curved glass top over a white body with a light line
    o, i = arc(3.2, 2.32, -.60, .60), arc(2.52, 2.32, -.60, .60)   # front edge at y -0.88, back edge at y -0.20
    slab(o + i[::-1], .69, .725, glass, .012); o2, i2 = arc(3.06, 2.32, -.57, .57), arc(2.98, 2.32, -.57, .57); slab(o2 + i2[::-1], .10, .64, wh, .008); o3, i3 = arc(3.10, 2.32, -.575, .575), arc(2.96, 2.32, -.575, .575); slab(o3 + i3[::-1], .645, .672, led, .004); slab(o3 + i3[::-1], .03, .055, led, .004)
    o4, i4 = arc(3.075, 2.32, -.3, .3), arc(3.05, 2.32, -.3, .3); slab(o4 + i4[::-1], .20, .52, pbr('panel', (.02, .05, .16), .2, coat=.8, emit=(.03, .10, .42), e=.5), .004)
    # video wall and its surround
    W = J('sky.png'); skyline(W); scr = pbr('screen', (0, 0, 0), .25, tex=W, e=1.25); plane((0, 3.3, 1.95), 5.6, 2.8, scr, (math.pi / 2, 0, 0)); fr = dk
    for k in range(1, 4): box((-2.8 + 1.4 * k, 3.295, 1.95), (.008, .01, 2.8), blk, 0)
    box((0, 3.295, 1.95), (5.6, .01, .008), blk, 0)
    for z in (.5, 3.4): box((0, 3.28, z), (5.8, .14, .1), fr)
    for sx in (-1, 1):
        box((sx * 2.88, 3.28, 1.95), (.1, .14, 3), fr)
        for k in range(9): box((sx * (3.12 + .13 * k), 3.2 - .10 * k, 1.8), (.07, .06, 3.6), wood, .006, (0, 0, -sx * .65))
        box((sx * 3.02, 3.12, 1.8), (.03, .03, 3.4), ledw, 0); box((sx * 4.25, 2.35, 1.8), (.04, .04, 3.5), led, 0); box((sx * 5.0, .5, 1.8), (.1, 4.2, 3.6), wall, 0)
        for k in range(4): box((sx * 4.93, -1 + k * 1.0, 1.8), (.03, .03, 3.4), led if k % 2 else ledw, 0)
    box((0, 3.45, 2), (14, .1, 5), wall, 0)
    # lighting grid
    for y in (-1.6, .2, 1.9): cyl((0, y, 3.72), .03, 9, dk, (0, math.pi / 2, 0)); cyl((0, y, 3.95), .03, 9, dk, (0, math.pi / 2, 0))
    for y in (-1.6, .2, 1.9):
        for k in range(18): box((-4.25 + k * .5, y, 3.83), (.016, .016, .3), dk, 0, (0, .7 * (-1) ** k, 0))
    lampf = pbr('lampface', (1, 1, 1), emit=(1, .93, .82), e=14)
    for x, y in ((-2.0, -1.6), (-.7, -1.6), (.7, -1.6), (2.0, -1.6), (-1.6, 1.9), (0, 1.9), (1.6, 1.9)):
        e = bpy.data.objects.new('lamp', None); bpy.context.collection.objects.link(e); e.location = (x, y, 3.45); t = -.6 if y < 0 else .6; e.rotation_euler = (t, 0, 0)
        box((0, 0, 0), (.52, .36, .10), blk, .01, parent=e); box((0, 0, -.056), (.47, .31, .01), lampf, 0, parent=e); cyl((0, 0, .16), .014, .24, dk, parent=e)
        for s in (-1, 1): box((s * .30, 0, -.12), (.01, .36, .16), blk, 0, (0, s * .5, 0), parent=e)
    # chairs
    for x, yaw in ((-.62, 14), (.62, -14)):
        a = math.radians(yaw); f = lambda q: (x + q[0] * math.cos(a) - q[1] * math.sin(a), q[0] * math.sin(a) + q[1] * math.cos(a), q[2])
        box(f((0, .03, .43)), (.50, .50, .09), rub, .03, (0, 0, a)); box(f((0, .33, .80)), (.46, .06, .46), rub, .028, (-.12, 0, a)); box(f((0, .33, .5)), (.07, .025, .3), dk, .005, (-.12, 0, a)); cyl(f((0, .03, .24)), .03, .34, dk)
        for k in range(5): q = k * 2 * math.pi / 5; box(f((.15 * math.cos(q), .03 + .15 * math.sin(q), .06)), (.32, .04, .03), dk, .006, (0, 0, a + q))
    # what lies on the desk
    P1 = pbr('cv', (1, 1, 1), .75, tex=cv(J('cv.png'))); P2 = pbr('notes', (1, 1, 1), .75, tex=notes(J('n.png'))); pap = pbr('paper', (.85, .85, .83), .8)
    def sheet(p, rz, m, n=4):
        for k in range(n): box((p[0] + .003 * math.sin(k * 5), p[1] + .003 * math.cos(k * 3), .7265 + k * .0009), (.21, .297, .0007), pap, 0, (0, 0, rz + .02 * math.sin(k * 7)))
        plane((*p, .7268 + n * .0009), .21, .297, m, (0, 0, rz))
    sheet((-.465, -.665), .14, P1, 3); sheet((.44, -.60), -.22, P2, 12); mug = pbr('mug', (.62, .63, .66), .18, coat=1); cof = pbr('coffee', (.03, .012, .006), .05)
    for x, y in ((-.98, -.56), (.98, -.52)):
        c = cyl((x, y, .775), .041, .095, mug); cyl((x, y, .8226), .036, .001, cof)
        bpy.ops.mesh.primitive_torus_add(location=(x + .05 * (1 if x > 0 else -1), y, .775), major_radius=.027, minor_radius=.0065, rotation=(math.pi / 2, 0, 0)); put(bpy.context.object, mug)
        for q in bpy.context.object.data.polygons: q.use_smooth = True
    gl = pbr('glass', (1, 1, 1), 0.0); gl.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 1; gl.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.33; cyl((-.05, -.62, .785), .03, .115, gl)
    # a studio camera in front, filming them
    C = bpy.data.objects.new('studiocam', None); bpy.context.collection.objects.link(C); C.location = (.17, -3.0, -.46); C.rotation_euler = (0, 0, .16)
    box((0, 0, 1.36), (.20, .46, .25), blk, .02, parent=C); box((0, .30, 1.36), (.26, .2, .26), dk, .02, parent=C); cyl((0, .47, 1.36), .1, .2, blk, (math.pi / 2, 0, 0), parent=C); box((0, .60, 1.38), (.36, .02, .30), blk, .008, parent=C)
    box((.0, -.20, 1.60), (.34, .06, .22), blk, .012, parent=C); V = plane((0, -.2315, 1.60), .31, .185, pbr('vf', (0, 0, 0), .2, tex=screen(J('vf.png'), still), e=1.6), (math.pi / 2, 0, 0)); V.parent = C; box((0, .02, 1.53), (.07, .05, .1), dk, .005, parent=C)
    box((.13, -.20, 1.735), (.07, .04, .035), red, .008, parent=C); cyl((0, .05, .78), .055, .95, dk, parent=C); cyl((0, .05, .32), .10, .5, blk, parent=C); box((0, .05, 1.21), (.16, .3, .05), dk, .01, parent=C)
    for k in range(3): q = k * 2 * math.pi / 3 + .5; box((.28 * math.cos(q), .05 + .28 * math.sin(q), .10), (.56, .09, .06), blk, .012, (0, 0, q), parent=C); cyl((.5 * math.cos(q), .05 + .5 * math.sin(q), .05), .05, .04, rub, (math.pi / 2, 0, q), parent=C)
    # light: a soft key from the front, cool light from the wall behind, a low fill
    area((1.5, -2.7, 2.9), (0, 0, 1.2), 1.1, 135, (1, .93, .84)); area((-2.4, -2.0, 2.0), (0, 0, 1.1), 1.6, 38, (.72, .84, 1)); area((-1.9, 1.9, 2.9), (-.5, 0, 1.2), .7, 80, (.62, .78, 1)); area((1.9, 1.9, 2.9), (.5, 0, 1.2), .7, 80, (.68, .82, 1))
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.012, .016, .03, 1)
    return {'camera': C}
