"""A packed British electrical shop, 1992 (and `street`: the red-brick high street in front of it). Original, invented, no brands.

  /opt/bpyenv/bin/python shop1992.py -- preview OUT.png hook,wide,left,right 40 12   |   -- bake OUTDIR 2048 1024 32       (bpy module, CPU)
  SET=street | works | home  ... the same way: the street, the vacuum factory, and home = four small places side by side (x 0 post room, 14 hall, 28 garage, 42 doorstep, 56 small-ads board)
Three axes: x = x, z = -y, y = z. Room x -3.7..4.3, back wall with the shop window at z -4.2, open front. Lettering, price stars, TV pictures, the hero
banner and the box pyramid are live three.js props (episodes/054 shots_a.js): the bake has blank plates only.
Atlases: a shell + ceiling, b vacuums + window display, c counter, TVs, washers, shelves, d outside."""
import sys, os, inspect; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset
from bset import *
FT = '/usr/share/fonts/truetype/liberation/'; bset.FONTS.update({k: FT + 'LiberationSans-Bold.ttf' for k in ('din', 'impact', 'slab')})
def cycles_cpu(samples):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 3; s.cycles.diffuse_bounces = 3; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('THR', '3')); return s
def denoise_cpu(px):
    """Open Image Denoise without the compositor (which needs a GPU): the noisy atlas is an emissive plane that Cycles renders 1:1 and denoises"""
    h, w = px.shape[:2]; img = bpy.data.images.new('dn', w, h, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'; a = np.ones((h, w, 4), np.float32); a[..., :3] = px; img.pixels.foreach_set(a.ravel()); img.update(); img.pack()
    sc = bpy.data.scenes.new('dn'); me = bpy.data.meshes.new('dn'); me.from_pydata([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [], [[0, 1, 2, 3]]); uv = me.uv_layers.new(); uv.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); m = bpy.data.materials.new('dn'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; t.interpolation = 'Closest'; e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(t.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0]); me.materials.append(m); sc.collection.objects.link(bpy.data.objects.new('dn', me))
    cd = bpy.data.cameras.new('dn'); cd.type = 'ORTHO'; cd.ortho_scale = 1; c = bpy.data.objects.new('dnc', cd); c.location = (0, 0, 1); sc.collection.objects.link(c); sc.camera = c; r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; q = sc.cycles; q.device = 'CPU'; q.samples = 1; q.use_adaptive_sampling = False; q.use_denoising = True; q.denoiser = 'OPENIMAGEDENOISE'; q.denoising_input_passes = 'RGB'; q.pixel_filter_type = 'BOX'; q.filter_width = .01
    r.image_settings.file_format = 'OPEN_EXR'; sc.view_settings.view_transform = 'Raw'; p = os.path.join(bpy.app.tempdir, 'dn_out.exr'); r.filepath = p; bpy.ops.render.render(write_still=True, scene='dn')
    z = bpy.data.images.load(p, check_existing=False); z.colorspace_settings.name = 'Non-Color'; b = np.empty(w * h * z.channels, np.float32); z.pixels.foreach_get(b); b = b.reshape(h, w, -1)[..., :3].copy(); bpy.data.images.remove(z); bpy.data.images.remove(img); bpy.data.scenes.remove(sc); print('DENOISE mean', px.mean(), b.mean(), 'std', px.std(), b.std()); return b
if sys.platform != 'darwin':
    bset.cycles = cycles_cpu; bset.denoise = lambda px: denoise_cpu(px)
CUT = []
def simple(on):
    """light pass: grime (AO) and edge wear (bevel) nodes switched off: they do not change the light and cost most of the CPU time"""
    for m in bpy.data.materials:
        if not m.node_tree: continue
        L = m.node_tree.links
        if on:
            for l in [l for l in L if l.from_node.type == 'AMBIENT_OCCLUSION' or (l.from_node.type == 'VECT_MATH' and l.from_node.operation == 'DOT_PRODUCT')]: CUT.append((m, l.from_socket, l.to_socket)); q = l.to_socket; L.remove(l); q.default_value = 1
        for n in m.node_tree.nodes:
            if n.type == 'AMBIENT_OCCLUSION': n.samples = 3
            if n.type == 'BEVEL': n.samples = 2
    if not on: [m.node_tree.links.new(a, b) for m, a, b in CUT]; CUT.clear()
bset.simple = simple; exec(inspect.getsource(bset.bake).replace("('albedo', size, 12)", "('albedo', size, 4)").replace("            sc.cycles.samples = smp;", "            simple(kind == 'light'); sc.cycles.samples = smp;"), bset.__dict__); from bset import bake; bset.main.__globals__['bake'] = bset.bake
if SETT := os.environ.get('DNTEST'):
    n = np.random.rand(256, 256, 3).astype(np.float32) * .6; n[:, 128:] += .8; b = denoise_cpu(n); print('L', b[:, :100].mean(), b[:, :100].std(), 'R', b[:, 156:].mean(), 'row', b[128, 120:136, 0].round(2)); sys.exit()
reset(); S = Set(); r = random.Random(19); pi = math.pi; SET = os.environ.get('SET', 'shop'); STREET = SET == 'street'
def J(a): return r.uniform(-a, a)
# =============================================================== palette: bright early nineties
WHITE = mat('white', '#fbf9f2', var=.04, grime=.25); CREAM = mat('cream', '#fff0cf', var=.05, grime=.3); AQUA = mat('aqua', '#8fdcd8', var=.05, grime=.3); AQUAD = mat('aquad', '#4cb8b8', var=.06, grime=.3)
RED = mat('red', '#e4261f', var=.05, grime=.3); REDD = mat('redd', '#a81a18', var=.05); YEL = mat('yel', '#ffca28', var=.05, grime=.3); BLUE = mat('blue', '#2a62d0', var=.06, grime=.3); NAVY = mat('navy', '#223f86', var=.08); TEAL = mat('teal', '#12a09a', var=.06); PINK = mat('pink', '#f0609a', var=.05); PURP = mat('purp', '#7b4fc4', var=.06); GRN = mat('grn', '#3ba55c', var=.08); ORG = mat('org', '#ff8a2a', var=.05)
BLK = mat('blk', '#2f2d38', var=.1, wear='#6a6a78', wearamt=.3); GREY = mat('grey', '#9298aa', var=.06); GREYD = mat('greyd', '#686d80', var=.08); STEEL = mat('steel', '#cfd4dc', var=.06, wear='#f2f4f6'); OAK = mat('oak', '#e2ae6a', 'wood', col2='#c08444'); OAKD = mat('oakd', '#a86f3a', 'wood', col2='#7a4a26'); KRAFT = mat('kraft', '#cf9f62', var=.08); GLASSY = mat('glassy', '#a8dcec', 'flat', grime=.1); DARK = mat('dark', '#1f2230', 'flat', grime=0); SCR = mat('scr', '#23405e', 'flat', grime=0)
CPA = mat('cpa', '#3566c4', 'cloth', var=.08, grime=.35); CPB = mat('cpb', '#2f59b0', 'cloth', var=.08, grime=.35); CPY = mat('cpy', '#ffce3e', 'cloth', var=.08, grime=.3); VINYL = mat('vinyl', '#f3e9d2', var=.04, grime=.3)
BRK = mat('brk', '#e0714e', var=.2, grime=.35); BRKD = mat('brkd', '#cf5f42', var=.2); STONE = mat('stone', '#e9dcc0', 'concrete', var=.08); SLATE = mat('slate', '#7e88aa', var=.15); PAVE = mat('pave', '#d3cabb', 'concrete', var=.1); TAR = mat('tar', '#6b6c78', 'concrete', var=.1); GRASS = mat('grass', '#6fc04a', 'cloth', var=.16); LEAF = mat('leaf', '#4aa845', 'cloth', var=.2); PANE = mat('pane', '#5d8fb8', 'flat', grime=.1); PANEL = mat('panel', '#cfe9f5', 'flat', grime=.1); LAWN = mat('lawn', '#8ad05c', 'cloth', var=.1)
BULB = mat('bulbc', '#f4f9ff', glow=3.2)
def brick(name, a, b, mortar):
    m = mat(name, a, var=.12, grime=.25); nt = m.node_tree; N, L = nt.nodes, nt.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeAttribute'); tc.attribute_name = 'tc'; t = N.new('ShaderNodeTexBrick'); L.new(tc.outputs['Vector'], t.inputs['Vector'])
    t.inputs['Color1'].default_value = lin(a); t.inputs['Color2'].default_value = lin(b); t.inputs['Mortar'].default_value = lin(mortar); t.inputs['Scale'].default_value = 1; t.inputs['Mortar Size'].default_value = .012; t.inputs['Brick Width'].default_value = .3; t.inputs['Row Height'].default_value = .1; L.new(t.outputs['Color'], bs.inputs['Base Color']); return m
BRICK = brick('brick', '#cc5a3e', '#b2472f', '#e2c3a2'); BRICK2 = brick('brick2', '#d97a4a', '#c25f36', '#ecd2ae')
def quad(pts, m, tc=None): S.add(pts, [[0, 1, 2, 3]], m, tc=np.array(tc if tc is not None else pts, float))
def wall(x0, x1, z0, z1, y, m, n=1):     # faces the camera (-y)
    for i in range(n): a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; quad([(a, y, z0), (b, y, z0), (b, y, z1), (a, y, z1)], m, [(a, z0, 0), (b, z0, 0), (b, z1, 0), (a, z1, 0)])
def bx(x0, x1, y0, y1, z0, z1, m, bev=.008): S.box((x1 - x0, y1 - y0, z1 - z0), ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, bev=bev)
def vac(x, y, z=0, rz=0, col=RED, sc=1, bag=GREY):
    with S.at(x, y, z, rz=rz, sc=sc):
        S.prism([(-.21, .036), (.21, .036), (.21, .12), (.17, .15), (-.17, .15), (-.21, .12)], -.2, .15, col); S.box((.43, .06, .036), (0, -.215, .045), BLK, bev=.012); S.box((.21, .02, .04), (0, -.205, .112), YEL, bev=.008)
        for q in (-1, 1): S.cyl(.05, .03, (q * .222, .08, .05), BLK, 'x', 14)
        S.sph(.115, (0, .06, .165), col, sc=(1.25, .95, .75), seg=14); S.box((.25, .07, .6), (0, .115, .56), col, bev=.03); S.box((.21, .12, .05), (0, .06, .29), col, bev=.02); S.box((.2, .1, .05), (0, .075, .845), col, bev=.02)
        S.lathe([(0, -.275), (.055, -.262), (.095, -.2), (.112, -.05), (.106, .1), (.085, .21), (.045, .265), (0, .275)], (0, .035, .57), bag, 16, sc=(1, .8, 1)); S.box((.13, .02, .225), (0, -.055, .56), WHITE, bev=.008); S.box((.1, .014, .19), (0, -.064, .56), GLASSY, bev=.004)
        S.cyl(.013, .26, (0, .115, .95), STEEL, seg=8); S.pipe([(0, .115 + .05 * math.cos(a), 1.075 + .05 * math.sin(a)) for a in [i * math.tau / 10 for i in range(10)]], .018, BLK, closed=True, seg=7, fil=0)
VC = [RED, TEAL, BLUE, RED, PURP, RED, GRN]
if SET == 'shop':
    X0, X1, YB, H = -3.7, 4.3, 4.2, 3.9; WX0, WX1, WZ0, WZ1 = -2.95, 2.6, .5, 2.62
    # =========================================================== SHELL
    S.group('shell'); T_ = .5
    for i in range(16):
        for j in range(19):
            x, y = X0 + i * T_, YB - (j + 1) * T_; walk = i in (6, 7) and False; edge = (i % 8 == 0 and j % 2 == 0); quad([(x, y, 0), (x + T_ - .004, y, 0), (x + T_ - .004, y + T_ - .004, 0), (x, y + T_ - .004, 0)], CPA if (i + j) % 2 else CPB)
            if (i + 2 * j) % 5 == 0: S.box((.13, .13, .003), (x + .25, y + .25, .001), CPY, bev=0, rot=(0, 0, .78))
    quad([(X0, -5.3, -.004), (X1, -5.3, -.004), (X1, YB, -.004), (X0, YB, -.004)], NAVY)
    # back wall round the window and door
    wall(X0, WX0, 0, H, YB, AQUA); wall(WX1, 2.95, 0, H, YB, AQUA); wall(4.1, X1, 0, H, YB, AQUA); wall(WX0, WX1, 0, WZ0, YB, CREAM, 2); wall(WX0, WX1, WZ1, H, YB, AQUA, 2); wall(2.95, 4.1, 2.45, H, YB, AQUA)
    bx(X0, X1, YB - .03, YB, 3.62, 3.9, YEL); bx(X0, X1, YB - .05, YB, 3.56, 3.62, RED)
    for x in (WX0, -1.1, .75, WX1): bx(x - .04, x + .04, YB - .06, YB + .06, WZ0, WZ1, WHITE)
    bx(WX0 - .06, WX1 + .06, YB - .09, YB + .06, WZ0 - .06, WZ0 + .02, WHITE); bx(WX0 - .06, WX1 + .06, YB - .07, YB + .06, WZ1 - .03, WZ1 + .06, WHITE)
    for x in (2.97, 4.08): bx(x - .04, x + .04, YB - .06, YB + .05, 0, 2.45, WHITE)       # door frame; the glass door stands open outward (left) 
    bx(2.93, 4.12, YB - .06, YB + .05, 2.4, 2.48, WHITE); bx(3.0, 4.06, YB - .75, YB - .1, .001, .02, BLK, .006)
    # side walls: cream slatwall over an aqua base
    for x, s in ((X0, 1), (X1, -1)):
        for k in range(26): z = .5 + k * .12; S.box((.02, 9.5, .112), (x + s * .01, -.55, z), CREAM if k < 23 else AQUA, bev=.004); 
        S.box((.03, 9.5, .45), (x + s * .015, -.55, .225), AQUAD, bev=.004); S.box((.05, 9.5, .09), (x + s * .025, -.55, .045), WHITE, bev=.01); S.box((.05, 9.5, .3), (x + s * .025, -.55, 3.75), YEL, bev=.004); S.box((.06, 9.5, .06), (x + s * .03, -.55, 3.57), RED, bev=.004)
    # ceiling: tiles, strip lights
    S.group('ceil')
    for i in range(8):
        for j in range(10): S.box((.985, .985, .03), (X0 + .5 + i, YB - .5 - j, H + .015), WHITE, bev=.008, seg=1)
    for x in (-2.7, .3, 3.3):
        for y in (3.1, .9, -1.3, -3.5): S.box((.34, 1.6, .06), (x, y, H - .04), WHITE, bev=.012); [S.cyl(.024, 1.5, (x + q * .08, y, H - .085), BULB, 'y', 8) for q in (-1, 1)]
    for x in (-1.2, 1.8):
        for y in (2, -1): S.box((.5, .5, .012), (x, y, H - .012), GREY, bev=0); [S.box((.44, .02, .01), (x, y - .18 + k * .09, H - .022), WHITE, bev=0) for k in range(5)]
    # =========================================================== WINDOW DISPLAY, rows of vacuums
    S.group('disp'); bx(WX0 + .1, WX1 - .1, YB - .85, YB - .1, 0, .42, WHITE, .02); bx(WX0 + .1, WX1 - .1, YB - .87, YB - .84, .3, .42, RED, .004); bx(WX0 + .1, WX1 - .1, YB - .87, YB - .84, .0, .08, NAVY, .004)
    for i, x in enumerate((-2.5, -1.7, .0 - .75, 1.05 - .75 + .1, 1.35, 2.15)): S.cyl(.32, .06, (x, YB - .47, .45), YEL if i % 2 else TEAL, seg=26, bev=.012); vac(x, YB - .47, .48, .35 * (1 if x < 0 else -1), [RED, TEAL, RED, RED, BLUE, RED][i], .92)
    S.group('rows')
    # left: three-step plinth of vacuums along the wall
    for k in range(3): bx(X0 + .05, X0 + 1.5 - k * .48, -4.4, .55, k * .3, (k + 1) * .3, WHITE, .015); bx(X0 + 1.485 - k * .48, X0 + 1.51 - k * .48, -4.4, .55, k * .3 + .2, k * .3 + .29, [RED, YEL, BLUE][k], .004)
    for k in range(3):
        for i in range(7): vac(X0 + 1.24 - k * .48, .22 - i * .68, .3 * (k + 1), pi / 2 + J(.12), VC[(i * 2 + k * 3) % 7], .95 if k else .92)
    # centre-back gondola (low) with vacuums, seen between people
    bx(-2.45, -1.2, 1.35, 2.0, 0, .3, WHITE, .02); bx(-2.46, -1.19, 1.33, 1.36, .19, .3, YEL, .004)
    for i in range(3): vac(-2.2 + i * .42, 1.68, .3, .12 + J(.1), [BLUE, RED, TEAL][i])
    bx(.95, 2.75, 1.75, 2.45, 0, .3, WHITE, .02); bx(.94, 2.76, 1.73, 1.76, .19, .3, RED, .004)
    for i in range(4): vac(1.2 + i * .44, 2.1, .3, -.12 + J(.1), [RED, YEL, RED, PURP][i])
    def tub(x, y, m, m2):      # cylinder vacuum: drum on castors with a hose
        with S.at(x, y, 0, rz=J(.6)): S.lathe([(0, .05), (.2, .05), (.22, .09), (.22, .3), (.235, .31), (.235, .34), (.17, .44), (0, .47)], (0, 0, 0), m, 20); S.lathe([(.222, .19), (.227, .2), (.227, .24), (.222, .25)], (0, 0, 0), m2, 20); S.pipe([(.1, -.18, .3), (.22, -.36, .34), (.42, -.32, .2), (.44, -.05, .05), (.3, .12, .04)], .026, BLK, seg=8, fil=.12); [S.sph(.032, (.17 * math.cos(a), .17 * math.sin(a), .032), BLK, seg=8) for a in (.8, 2.4, 4, 5.5)]; S.pipe([(-.07, 0, .46), (-.07, 0, .52), (.07, 0, .52), (.07, 0, .46)], .012, BLK, seg=6)
    tub(-.75, 2.9, TEAL, YEL); tub(-.1, 2.85, RED, WHITE); tub(3.0, 1.2, YEL, RED); tub(-1.9, .7, PURP, YEL); tub(2.95, -1.7, BLUE, YEL); tub(-1.75, -3.6, RED, YEL)
    for x, y, m in ((3.25, .2, YEL), (-2.0, 3.0, RED)):        # wire baskets of small goods
        S.cyl(.3, .5, (x, y, .32), m, seg=20, bev=.02); [S.box((.16, .1, .08), (x + J(.17), y + J(.17), .6 + J(.03)), q, bev=.01, rot=(J(.5), J(.5), J(3))) for q in (RED, TEAL, WHITE, PINK, BLUE, YEL, ORG, GRN)]
    # =========================================================== TVs on the left wall
    S.group('tvs')
    def tv(x, y, z, rz, w=.62, h=.5, body=BLK):
        with S.at(x, y, z, rz=rz): S.box((w, .16, h), (0, -.02, h / 2), body, bev=.025); S.box((w * .8, .3, h * .8), (0, .2, h * .48), body, bev=.06, taper=.9); S.box((w * .76, .02, h * .72), (-w * .07, -.1, h * .55), GREYD, bev=.012); S.box((w * .7, .02, h * .65), (-w * .07, -.108, h * .55), SCR, bev=.02); [S.cyl(.018, .02, (w * .41, -.105, h * (.75 - q * .14)), STEEL, 'y', 10) for q in range(2)]; S.box((w * .08, .01, h * .28), (w * .41, -.102, h * .28), GREY, bev=.003)
    for k in range(4):
        z = .5 + k * .62; bx(X0 + .02, X0 + .62, .8, 3.35, z - .05, z, WHITE, .012); bx(X0 + .6, X0 + .63, .8, 3.35, z - .055, z + .005, [RED, YEL, RED, YEL][k], .004)
        for i in range(3): tv(X0 + .42, 1.25 + i * .82, z, pi / 2, .7, .53, [BLK, GREYD, BLK][(i + k) % 3])
    # =========================================================== right wall: washers, small goods
    S.group('white')
    def wash(x, y, z=0, rz=0):
        with S.at(x, y, z, rz=rz): S.box((.62, .58, .84), (0, 0, .44), WHITE, bev=.02); S.box((.6, .02, .13), (0, -.29, .77), STEEL, bev=.006); S.cyl(.036, .03, (.2, -.31, .77), BLK, 'y', 14); [S.box((.045, .02, .03), (-.02 - q * .07, -.302, .77), [RED, BLUE, GREY][q], bev=.004) for q in range(3)]; S.pipe([(.185 * math.cos(a), -.295, .42 + .185 * math.sin(a)) for a in [i * math.tau / 20 for i in range(20)]], .032, STEEL, closed=True, seg=8, fil=0); S.lathe([(.16, 0), (.12, .035), (0, .05)], (0, -.285, .42), PANE, 22, rot=(pi / 2, 0, 0)); S.box((.05, .03, .08), (.215, -.31, .42), BLK, bev=.008)
    bx(X1 - .75, X1 - .03, -4.4, 3.1, 0, .12, NAVY, .01)
    for i in range(10): wash(X1 - .38, 2.72 - i * .72, .12, -pi / 2)
    def kettle(x, y, z, m):
        with S.at(x, y, z, rz=-pi / 2 + J(.5)): S.lathe([(0, 0), (.09, 0), (.095, .02), (.075, .17), (.05, .2), (0, .21)], (0, 0, 0), m, 16); S.sph(.016, (0, 0, .215), BLK, seg=8); S.pipe([(.07, 0, .04), (.14, 0, .06), (.14, 0, .18), (.05, 0, .2)], .012, BLK, seg=7); S.pipe([(-.07, 0, .12), (-.13, 0, .17)], .018, m, seg=7)
    def toaster(x, y, z, m):
        with S.at(x, y, z, rz=-pi / 2): S.box((.3, .17, .19), (0, 0, .1), m, bev=.035); [S.box((.22, .025, .01), (0, q, .194), DARK, bev=0) for q in (-.035, .035)]; S.box((.04, .02, .02), (.155, 0, .13), BLK, bev=.004)
    def ironb(x, y, z, m):
        with S.at(x, y, z, rz=-pi / 2 + J(.4)): S.prism([(-.1, 0), (.1, 0), (.07, .2), (0, .27), (-.07, .2)], -.02, .03, m, STEEL); S.pipe([(0, .03, .04), (0, .1, .05), (0, .1, .17), (0, .03, .2)], .016, BLK, seg=7)
    def radio(x, y, z, m):
        with S.at(x, y, z, rz=-pi / 2): S.box((.42, .12, .2), (0, 0, .1), m, bev=.02); [S.cyl(.065, .02, (q * .125, -.062, .09), BLK, 'y', 16) for q in (-1, 1)]; S.box((.1, .01, .06), (0, -.062, .13), STEEL, bev=.003); S.pipe([(-.18, 0, .19), (-.18, 0, .25), (.18, 0, .25), (.18, 0, .19)], .009, BLK, seg=6)
    for k in range(4):
        z = 1.35 + k * .5; bx(X1 - .45, X1 - .02, -4.4, 3.2, z - .035, z, WHITE, .008); bx(X1 - .465, X1 - .44, -4.4, 3.2, z - .045, z + .01, [YEL, RED, YEL, RED][k], .003); y = 3.0
        while y > -4.2: [kettle, toaster, ironb, radio][k](X1 - .25, y, z, r.choice([RED, YEL, TEAL, PINK, WHITE, BLUE, ORG])); y -= [.36, .42, .34, .52][k] + r.uniform(0, .05)
    # =========================================================== COUNTER with till (three x .62..2.9, z .25..0.85)
    S.group('counter'); CX0, CX1 = .72, 3.0; bx(CX0, CX1, -.85, -.25, .08, .9, WHITE, .015); bx(CX0 - .04, CX1 + .04, -.92, -.2, .9, .955, OAK, .015); bx(CX0 + .03, CX1 - .03, -.83, -.27, 0, .09, NAVY, .004)
    bx(CX0, CX1, -.87, -.845, .66, .78, RED, .004); bx(CX0, CX1, -.87, -.845, .58, .62, YEL, .004)
    for i in range(5): bx(CX0 + .06 + i * .45, CX0 + .45 + i * .45, -.862, -.846, .14, .53, AQUA, .01)
    with S.at(2.45, -.52, .955, rz=-.12): S.box((.44, .4, .12), (0, 0, .06), GREYD, bev=.02); S.box((.42, .3, .16), (0, .04, .19), GREY, bev=.03, taper=.86); S.box((.3, .05, .13), (0, .1, .37), BLK, bev=.015); S.box((.24, .01, .07), (0, .07, .38), SCR, bev=.003); [S.box((.032, .03, .012), (-.13 + a * .043, -.09 + b * .045, .272 - .0 * b), [WHITE, WHITE, YEL, RED][(a + b) % 4], bev=.004) for a in range(7) for b in range(4)]; S.box((.4, .01, .07), (0, -.203, .06), BLK, bev=.003); S.cyl(.022, .09, (.16, .1, .3), WHITE, 'x', 12)
    S.box((.2, .28, .01), (1.75, -.5, .96), WHITE, bev=0, rot=(0, 0, .2)); S.cyl(.045, .11, (2.02, -.33, 1.01), RED, seg=14); [S.cyl(.005, .16, (2.02 + J(.025), -.33 + J(.025), 1.07), m, seg=6, rot=(J(.25), J(.25), 0)) for m in (YEL, BLUE, GRN, BLK)]
    # shelf unit behind the counter, right of the window
    # =========================================================== OUTSIDE (seen through the window)
    S.group('out'); wall(-20, 24, -1.2, -.05, 9.4, STONE, 4)
    for i in range(22): quad([(-10 + i, YB + .1, -.02), (-9.01 + i, YB + .1, -.02), (-9.01 + i, YB + 2.2, -.02), (-10 + i, YB + 2.2, -.02)], PAVE)
    quad([(-25, YB + 2.2, -.12), (28, YB + 2.2, -.12), (28, 14, -.12), (-25, 14, -.12)], TAR); bx(-25, 28, YB + 2.15, YB + 2.3, -.14, -.01, STONE, .02); [bx(-14 + i * 2.6, -12.6 + i * 2.6, 10.2, 10.35, -.12, -.112, WHITE, 0) for i in range(12)]
    quad([(-60, 14, -.05), (62, 14, -.05), (110, 99, .3), (-110, 99, .3)], LAWN); bx(-40, 44, 14, 14.3, -.1, .35, STONE, .03)
    for i in range(70): S.cyl(.03, 1.0, (-26 + i * .75, 14.15, .85), NAVY, seg=6)
    for z in (.5, 1.25): bx(-40, 44, 14.12, 14.18, z, z + .06, NAVY, 0)
    def house(x, y, w, h, m, k):
        bx(x, x + w, y, y + 7, 0, h, m, 0); S.prism([(x - .2, h), (x + w + .2, h), (x + w + .2, h + .15), (x + w / 2 + .3, h + 2.0), (x + w / 2 - .3, h + 2.0), (x - .2, h + .15)], y - .3, y + 7, SLATE)
        for a in (.27, .73):
            for z in ((h * .3), (h * .72)): cx = x + w * a; bx(cx - .75, cx + .75, y - .12, y, z - .85, z + .85, WHITE, 0); bx(cx - .6, cx + .6, y - .16, y - .1, z - .7, z + .7, PANE, 0); bx(cx - .04, cx + .04, y - .19, y - .15, z - .7, z + .7, WHITE, 0); bx(cx - .6, cx + .6, y - .19, y - .15, z - .04, z + .04, WHITE, 0)
        bx(x + w * .5 - .5, x + w * .5 + .5, y - .15, y, 0, 2.1, [RED, BLUE, YEL, GRN][k % 4], 0); bx(x + w - .9, x + w + .2, y + 1.6, y + 2.6, h + .6, h + 3, m, 0); [S.cyl(.17, .6, (x + w - .7 + q * .5, y + 2.1, h + 3.3), ORG, seg=8) for q in range(2)]
    for i in range(20): house(-62 + i * 6.6, 96 + 2 * math.sin(i), 6.4, 5.0 + .5 * (i % 3), [BRK, BRKD, BRK][i % 3], i)
    for i, (x, y) in enumerate(((-17, 50), (-9.5, 62), (13, 60), (20, 46), (-26, 60), (29, 62), (6.5, 74))): S.cyl(.35, 3, (x, y, 1.5), OAKD, seg=8); [S.sph(1.5 + J(.3), (x + J(1.2), y + J(.8), 3.6 + J(.8)), LEAF, seg=10) for _ in range(5)]
    # pillar box and lamp on our pavement
    S.lathe([(0, 0), (.27, 0), (.27, .16), (.23, .2), (.23, 1.25), (.29, 1.28), (.29, 1.34), (.2, 1.44), (0, 1.5)], (-2.2, 6.0, 0), RED, 22); S.box((.22, .02, .05), (-2.2, 5.77, 1.12), DARK, bev=.004)
    def light():
        area((0.3, -1.0, 3.7), (0.3, -1.0, 0), 6.5, 250, '#fff6e6', 7.5); area((-1.5, -8.5, 4.2), (0.2, 1.5, 1.1), 4.0, 330, '#ffe9c8'); area((3, -7, 5), (-1, 2, 1), 3.0, 120, '#dfeaff')
        l = bpy.data.lights.new('sun', 'SUN'); l.energy = 3.6; l.color = lin('#ffeccc')[:3]; l.angle = .02; o = bpy.data.objects.new('sun', l); o.rotation_euler = Euler((math.radians(48), 0, math.radians(150))); bpy.context.scene.collection.objects.link(o); world('#a8ccff', .85)
    light()
    VIEWS = {'hook': ((.35, -7.4, .95), (.35, -.7, 1.3), 2.6), 'wide': ((.9, -9.0, 2.6), (.2, 1.0, 1.35), 6.4), 'left': ((2.4, -5.0, 1.8), (-2.6, .8, 1.3), 4.4), 'right': ((-2.2, -5.0, 1.8), (3.4, .4, 1.3), 4.4)}
    EYES = [(.35, -7.4, .95), (.35, -7.0, 1.8), (.9, -9, 2.6), (2.4, -5, 1.8), (-2.2, -5, 1.8), (-3, -7, 2.2), (3.6, -7, 2.0), (0, -4, 2.8), (.3, -3.0, .7), (-1, -2.6, 1.5), (2, -2.6, 1.7)]
    main(S, VIEWS, 'shop1992', {'a': ['shell', 'ceil'], 'b': ['disp', 'rows'], 'c': ['tvs', 'white', 'counter'], 'd': ['out']}, EYES)

if STREET:      # =============== the high street in front of the shop: facades face the camera at y 0, pavement y -3.2..0, road beyond
    def sash(cx, z, y=0, w=1.0, h=1.5, fr=WHITE):
        bx(cx - w / 2 - .12, cx + w / 2 + .12, y - .1, y, z - h / 2 - .16, z - h / 2, STONE, .01); bx(cx - w / 2 - .12, cx + w / 2 + .12, y - .07, y, z + h / 2, z + h / 2 + .22, STONE, .01); bx(cx - w / 2, cx + w / 2, y - .05, y, z - h / 2, z + h / 2, fr, .01)
        for q in (0, 1): z0 = z - h / 2 + .06 + q * (h / 2 - .02); bx(cx - w / 2 + .07, cx + w / 2 - .07, y - .06 + q * .012, y - .04, z0, z0 + h / 2 - .1, PANE, 0); bx(cx - .02, cx + .02, y - .075, y - .05, z0, z0 + h / 2 - .1, fr, 0)
        bx(cx - w / 2 + .07, cx - w / 2 + .25, y - .064, y - .05, z - h / 2 + .06, z + h / 2 - .06, CREAM, 0); bx(cx + w / 2 - .25, cx + w / 2 - .07, y - .064, y - .05, z - h / 2 + .06, z + h / 2 - .06, CREAM, 0)
    def shopf(x0, x1, col, trim, door, up=BRICK, h=7.4, wins=3, awn=None, goods=None, step=0):
        S.group('front'); w = x1 - x0; dx = x1 - 1.25 if door > 0 else x0 + .2; a, b = (x0 + .25, dx - .15) if door > 0 else (dx + 1.2, x1 - .25)
        wall(x0, x1, 3.5, h, step, up, 1); bx(x0, x1, step - .12, step + .1, 3.42, 3.56, STONE, .02); bx(x0, x1, step - .2, step, h, h + .16, STONE, .02); bx(x0, x1, step - .3, step, h + .16, h + .28, WHITE, .02)
        bx(x0 + .02, x1 - .02, step - .22, step + .02, 2.75, 3.42, col, .02); bx(x0 + .1, x1 - .1, step - .24, step - .2, 2.83, 3.34, trim, .01); [bx(q - .1, q + .1, step - .2, step + .05, 0, 3.42, col, .015) for q in (x0 + .12, x1 - .12)]
        bx(a, b, step - .12, step + .1, 0, .55, col, .015); bx(a + .1, b - .1, step - .135, step - .1, .1, .45, trim, .01); bx(a, b, step - .1, step + .1, .55, .63, WHITE, .01); bx(a, b, step - .06, step + .1, 2.66, 2.75, WHITE, .01); n = max(2, round((b - a) / 1.5)); [bx(a + (b - a) * i / n - .035, a + (b - a) * i / n + .035, step - .08, step + .08, .6, 2.7, WHITE, .008) for i in range(n + 1)]
        bx(x0 + .1, x1 - .1, step + 1.35, step + 1.4, 0, 2.8, CREAM, 0); bx(x0 + .1, x1 - .1, step + .1, step + 1.35, .5, .55, OAK, 0); bx(x0 + .1, x1 - .1, step + .05, step + 1.35, 2.72, 2.78, WHITE, 0); [bx(q - .03, q + .03, step + .05, step + 1.4, 0, 2.8, AQUA, 0) for q in (x0 + .08, x1 - .08)]; [S.box((.9, .1, .04), (a + (b - a) * (i + .5) / 3, step + .5, 2.7), BULB, bev=0) for i in range(3)]
        if door: bx(dx, dx + 1.05, step + .02, step + .06, 0, 2.7, WHITE, .01) if door < 2 and door > -2 else None; (door in (1, -1)) and (bx(dx + .1, dx + .95, step, step + .03, .5, 2.2, PANEL, 0), bx(dx + .1, dx + .95, step, step + .03, .1, .42, col, .01), bx(dx + .12, dx + .17, step - .05, step, 1.0, 1.4, BLK, .01))
        for i in range(wins): cx = x0 + w * (i + .5) / wins; sash(cx, 5.35, step, min(1.0, w / wins * .55))
        S.group('roof'); S.prism([(x0 - .05, h + .25), (x1 + .05, h + .25), (x1 + .05, h + .3), (x1 + .05, h + 2.4), (x0 - .05, h + 2.4)], step + .3, step + .5, SLATE); [S.box((.6, .5, 1.7), (q, step + 1.2, h + 2.9), up, bev=.02) for q in (x0 + .4,)]; [S.cyl(.12, .5, (x0 + .25 + k * .3, step + 1.2, h + 3.95), ORG, seg=10) for k in range(2)]
        if awn:
            S.group('awn'); n = max(6, round(w / .38)); d = 1.35
            for i in range(n):
                u0, u1 = x0 + .15 + (w - .3) * i / n, x0 + .15 + (w - .3) * (i + 1) / n; m = awn[i % 2]; S.add([(u0, step - .24, 2.86), (u1, step - .24, 2.86), (u1, step - .24 - d, 2.38), (u0, step - .24 - d, 2.38)], [[3, 2, 1, 0]], m); S.add([(u0, step - .24, 2.84), (u1, step - .24, 2.84), (u1, step - .24 - d, 2.36), (u0, step - .24 - d, 2.36)], [[0, 1, 2, 3]], m)
                V = [(u0, step - .245 - d, 2.38), (u1, step - .245 - d, 2.38)] + [(u1 + (u0 - u1) * k / 8, step - .245 - d, 2.2 - .07 * math.sin(pi * k / 8)) for k in range(9)]; S.add(V, [[0] + list(range(10, 1, -1)) + [1]], m) if False else S.add(V, [list(range(len(V)))[::-1]], m)
            for q in (x0 + .16, x1 - .16): S.pipe([(q, step - .22, 2.3), (q, step - .24 - d, 2.38)], .016, STEEL, seg=6)
        S.group('goods'); goods and goods(a, b, step)
    def g_vac(a, b, y):
        for i in range(6): vac(a + .35 + (b - a - .7) * i / 5, y + .55, .56, J(.25), VC[i], .95)
        for i in range(4): bx(a + .3 + i * .95, a + .85 + i * .95, y + .95, y + 1.3, 1.65, 2.2, [KRAFT, WHITE][i % 2], .01)
    def g_bread(a, b, y):
        for k in range(3):
            bx(a, b, y + .15 + k * .35, y + .5 + k * .35, .55 + k * .35, .6 + k * .35, WHITE, .005); x = a + .2
            while x < b - .2: q = r.random(); S.sph(.13, (x, y + .32 + k * .35, .64 + k * .35), r.choice([OAK, KRAFT, ORG]), sc=(1.25, .8, .6), seg=10) if q < .6 else S.cyl(.1, .1, (x, y + .32 + k * .35, .66 + k * .35), r.choice([PINK, WHITE, YEL]), seg=14, bev=.02); x += .32
    def g_veg(a, b, y):
        g_bread(a, b, y)
    def crate(x, y, z, cols):
        S.box((.62, .42, .2), (x, y, z), OAK, bev=.01, rot=(-.32, 0, 0)); [S.sph(.075, (x + (i % 5 - 2) * .118, y - .03 + (i // 5 - 1) * .125, z + .13 + .04 * (i // 5 - 1)), r.choice(cols), seg=8) for i in range(15)]
    def g_dress(a, b, y):
        for i in range(4): x = a + .4 + (b - a - .8) * i / 3; m = [PINK, YEL, PURP, TEAL][i]; S.lathe([(.05, 0), (.3, 0), (.2, .5), (.12, .75), (.17, 1.0), (.15, 1.2), (.04, 1.26), (0, 1.27)], (x, y + .6, .85), m, 16, sc=(1, .65, 1)); S.cyl(.02, .35, (x, y + .6, .7), BLK, seg=8); S.sph(.1, (x, y + .6, 2.24), CREAM, seg=12, sc=(.85, .9, 1.15))
    shopf(-3.6, 3.6, RED, CREAM, 2, BRICK, 7.6, 4, (RED, WHITE), g_vac)
    shopf(-9.2, -3.7, TEAL, CREAM, 1, BRICK2, 7.0, 3, (TEAL, WHITE), g_bread); shopf(3.7, 9.0, NAVY, YEL, -1, BRICK2, 7.2, 3, (YEL, WHITE), g_dress); shopf(-14.8, -9.3, PURP, WHITE, 1, BRICK, 7.6, 3, None, g_dress); shopf(9.1, 14.6, GRN, CREAM, 1, BRICK, 7.0, 3, (GRN, WHITE), g_bread); shopf(-20, -14.9, BLUE, CREAM, 1, BRICK2, 7.0, 3, None, g_bread); shopf(14.7, 20, RED, WHITE, 1, BRICK2, 7.6, 3, None, g_dress)
    S.group('goods')
    for i in range(4): crate(-8.6 + i * .8, -.75, .55, [[RED, RED, ORG], [ORG, YEL], [GRN, LEAF], [PURP, PINK]][i]); crate(-8.6 + i * .8, -.42, .85, [[YEL, YEL], [GRN], [RED, ORG], [ORG]][i])
    bx(-9.05, -5.75, -1.0, -.2, 0, .42, OAKD, .02); bx(-9.05, -5.75, -.6, -.2, .4, .75, OAKD, .02)
    # street furniture
    S.group('kerb'); T = .8
    for i in range(50):
        for j in range(4): quad([(-20 + i * T, -(j + 1) * T, 0), (-20.012 + (i + 1) * T, -(j + 1) * T, 0), (-20.012 + (i + 1) * T, -j * T - .012, 0), (-20 + i * T, -j * T - .012, 0)], PAVE)
    quad([(-20, -3.3, -.01), (20, -3.3, -.01), (20, .1, -.01), (-20, .1, -.01)], GREYD); [bx(-20 + i * 1.6, -18.42 + i * 1.6, -3.42, -3.2, -.14, .005, STONE, .02) for i in range(25)]
    for i in range(10): quad([(-20 + i * 4, -12, -.13), (-16 + i * 4, -12, -.13), (-16 + i * 4, -3.4, -.13), (-20 + i * 4, -3.4, -.13)], TAR)
    for o in (-3.62, -3.8): bx(-20, 20, o - .04, o + .04, -.13, -.124, YEL, 0)
    [bx(-19 + i * 2.4, -17.6 + i * 2.4, -7.3, -7.15, -.13, -.124, WHITE, 0) for i in range(16)]
    S.lathe([(0, 0), (.3, 0), (.3, .17), (.26, .22), (.26, 1.3), (.32, 1.33), (.32, 1.4), (.22, 1.52), (0, 1.58)], (4.3, -2.6, 0), RED, 26); S.box((.24, .03, .055), (4.3, -2.86, 1.18), DARK, bev=.004); S.box((.2, .02, .26), (4.3, -2.86, .85), WHITE, bev=.004)
    def lamp(x, y): S.lathe([(0, 0), (.16, 0), (.15, .1), (.08, .3), (.075, .8), (.05, .9), (.045, 3.6), (.09, 3.65), (.05, 3.72)], (x, y, 0), NAVY, 14); S.lathe([(.07, 3.72), (.17, 4.15), (.17, 4.2), (.05, 4.38), (0, 4.42)], (x, y, 0), CREAM, 10); S.cyl(.2, .04, (x, y, 4.2), NAVY, seg=14); S.pipe([(x - .4, y, 3.3), (x + .4, y, 3.3)], .02, NAVY, seg=6); [S.sph(.24, (x + q * .42, y, 3.0), m, seg=12) for q, m in ((-1, LEAF), (1, LEAF))]; [S.sph(.07, (x + q * .42 + J(.2), y + J(.2), 3.03 + J(.18)), r.choice([RED, PINK, YEL, WHITE]), seg=7) for q in (-1, 1) for _ in range(12)]
    for x in (-4.6, 7.8, -12.5, 13.5): lamp(x, -2.75)
    # red phone box
    with S.at(-6.6, -2.4, 0): S.box((.95, .95, .14), (0, 0, .07), REDD, bev=.01); [S.box((.1, .1, 2.2), (a * .4, b * .4, 1.2), RED, bev=.01) for a in (-1, 1) for b in (-1, 1)]; S.box((.95, .95, .3), (0, 0, 2.42), RED, bev=.02); S.sph(.62, (0, 0, 2.5), RED, sc=(.76, .76, .32), seg=16, half=True); S.box((.6, .02, .14), (0, -.48, 2.42), WHITE, bev=.004); S.box((.72, .72, 2.0), (0, 0, 1.2), PANEL, bev=0); [S.box((.72, .02, .03), (0, -.375, .35 + k * .27), RED, bev=0) for k in range(8)]; [S.box((.03, .02, 2.0), (q * .15, -.375, 1.2), RED, bev=0) for q in (-1, 1)]; [S.box((.02, .72, .03), (q * .375, 0, .35 + k * .27), RED, bev=0) for k in range(8) for q in (-1, 1)]
    for x in (-10.5, 10.5): S.cyl(.28, .8, (x, -2.4, .4), BLK, seg=16, bev=.03); S.cyl(.3, .08, (x, -2.4, .8), YEL, seg=16)
    with S.at(6.2, -2.3, 0): [S.box((1.5, .1, .035), (0, -.2 + k * .13, .45), OAK, bev=.008) for k in range(4)]; [S.box((1.5, .03, .1), (0, .24, .62 + k * .14), OAK, bev=.008) for k in range(3)]; [S.box((.05, .5, .45), (q * .6, 0, .22), NAVY, bev=.01) for q in (-1, 1)]
    # bunting across the street front
    S.group('awn')
    for a, b in ((-12.5, -4.6), (-4.6, 7.8 - 3.2), (4.6, 13.5)):
        n = round((b - a) / .42); P = [(a + (b - a) * i / n, -2.6, 3.95 - .45 * math.sin(pi * i / n)) for i in range(n + 1)]; S.pipe(P, .012, WHITE, seg=5, fil=0)
        for i in range(n): x, y, z = P[i]; m = [RED, WHITE, BLUE, YEL][i % 4]; S.add([(x + .04, y, z - .01), (x + .38, y, z - .01), (x + .21, y - .02, z - .4)], [[2, 1, 0], [0, 1, 2]], m)
    S.cyl(.05, 4.2, (4.6, -2.6, 2.1), NAVY, seg=10)
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = 4.2; l.color = lin('#ffeccc')[:3]; l.angle = .02; o = bpy.data.objects.new('sun', l); o.rotation_euler = Euler((math.radians(46), 0, math.radians(-38))); bpy.context.scene.collection.objects.link(o); world('#a8ccff', .95)
    VIEWS = {'street': ((1.6, -11.5, 1.9), (0, -1.0, 1.9), 5.4), 'wide': ((2.5, -14, 3.2), (0, -1, 2.6), 9)}
    EYES = [(1.6, -11.5, 1.9), (2.5, -14, 3.2), (-3, -11, 2), (5, -11, 2), (0, -7, 1.4), (-6, -9, 2.5), (8, -9, 2.5)]
    main(S, VIEWS, 'street1992', {'a': ['front'], 'b': ['kerb', 'roof', 'awn'], 'c': ['goods']}, EYES)

def tubes(x, y, z, l=1.6, ax='y'):
    S.box((.34, l, .06) if ax == 'y' else (l, .34, .06), (x, y, z), WHITE, bev=.012); [S.cyl(.024, l - .1, (x + (q * .08 if ax == 'y' else 0), y + (0 if ax == 'y' else q * .08), z - .045), BULB, ax, 8) for q in (-1, 1)]
def window(x0, x1, z0, z1, y, nx=2, nz=2, out=PANEL, fr=WHITE):
    bx(x0, x1, y - .02, y, z0, z1, out, 0); [bx(x0 + (x1 - x0) * i / nx - .03, x0 + (x1 - x0) * i / nx + .03, y - .06, y, z0, z1, fr, .008) for i in range(nx + 1)]; [bx(x0, x1, y - .058, y, z0 + (z1 - z0) * i / nz - .03, z0 + (z1 - z0) * i / nz + .03, fr, .008) for i in range(nz + 1)]; bx(x0 - .1, x1 + .1, y - .14, y, z0 - .08, z0 - .03, fr, .01)
def parcel(x, y, z, sx, sy, sz, rz=0):
    with S.at(x, y, z, rz=rz): S.box((sx, sy, sz), (0, 0, sz / 2), KRAFT, bev=.006); S.box((sx + .004, .035, sz + .004), (0, 0, sz / 2), CREAM, bev=0); S.box((.12, .006, .07), (sx * .2, -sy / 2 - .002, sz * .6), WHITE, bev=0)
def plant(x, y, z=0, sc=1):
    with S.at(x, y, z, sc=sc):
        S.lathe([(0, 0), (.13, 0), (.17, .26), (.19, .27), (.19, .31), (.15, .31), (0, .28)], (0, 0, 0), ORG, 16)
        for i in range(16): a = i * 2.4; l = .5 + .25 * r.random(); S.grid(lambda u, v, a=a, l=l: ((v - .5) * .13 * math.sin(pi * min(1, u + .08)) * -math.sin(a) + math.cos(a) * u * l * .6, (v - .5) * .13 * math.sin(pi * min(1, u + .08)) * math.cos(a) + math.sin(a) * u * l * .6, .28 + l * (1.5 * u - .9 * u * u)), 5, 2, LEAF)
if SET == 'works':      # =============== the vacuum factory: two belts run along x (tops z .86 at y 0 and y 2.6), overhead hook rail at y 1.3, z 3.0
    S.group('shell'); FL = mat('fl', '#9fb0b8', 'concrete', var=.08); MINT = mat('mint', '#a9e0cf', var=.05); FOREST = mat('forest', '#2f8f7c', var=.07)
    for i in range(12):
        for j in range(12): quad([(-9 + i * 1.5, -8 + j * 1.5, 0), (-7.51 + i * 1.5, -8 + j * 1.5, 0), (-7.51 + i * 1.5, -6.51 + j * 1.5, 0), (-9 + i * 1.5, -6.51 + j * 1.5, 0)], FL)
    for y in (-1.45, 4.0): bx(-9, 9, y - .05, y + .05, .001, .006, YEL, 0)
    wall(-9, 9, 0, 1.5, 6, FOREST, 4); wall(-9, 9, 1.5, 7, 6, MINT, 4); bx(-9, 9, 5.96, 6, 1.46, 1.56, CREAM, .01); [window(x, x + 2.6, 2.3, 4.9, 6, 4, 4, PANEL, CREAM) for x in (-8.4, -4.9, -1.4, 2.1, 5.6)]
    for x in (-5.2, -1.7, 1.8, 5.3): bx(x - .12, x + .12, 5.7, 5.98, 0, 6.6, RED, .01)
    S.group('roofs'); 
    for i in range(6): bx(-9 + i * 3, -6.02 + i * 3, -8, 6, 6.3, 6.4, CREAM, .01)
    for y in (4.6, 1.3, -2):
        S.box((18, .12, .16), (0, y, 5.0), RED, bev=.01); S.box((18, .12, .16), (0, y, 6.1), RED, bev=.01); [S.pipe([(-9 + i * 1.0, y, 5.0 if i % 2 else 6.1), (-8 + i * 1.0, y, 6.1 if i % 2 else 5.0)], .035, RED, seg=6) for i in range(18)]
    for x in (-6, -3, 0, 3, 6):
        for y in (3.4, -.4): S.cyl(.01, 1.0, (x, y, 4.75), BLK, seg=5); S.lathe([(.06, .3), (.1, .26), (.42, 0), (.4, .0), (.08, .22)][::-1], (x, y, 4.1), TEAL, 20); S.sph(.13, (x, y, 4.12), BULB, seg=10)
    S.box((18, .1, .14), (0, 1.3, 3.55), YEL, bev=.01); [S.box((.06, .06, 1.5), (x, 1.3, 4.3), GREYD, bev=0) for x in (-7, -3.5, 0, 3.5, 7)]
    S.group('belts')
    for y, m in ((0, BLUE), (2.6, ORG)):
        bx(-9, 9, y - .36, y + .36, .8, .855, BLK, .01); [bx(-9, 9, y + q * .42 - .05, y + q * .42 + .05, .7, .92, m, .012) for q in (-1, 1)]; [S.cyl(.05, .72, (-8.8 + i * .5, y, .76), STEEL, 'y', 10) for i in range(36)]
        for i in range(10): x = -8.5 + i * 1.9; [S.box((.08, .08, .74), (x, y + q * .36, .37), m, bev=.008) for q in (-1, 1)]; S.box((.05, .72, .05), (x, y, .25), m, bev=.005); S.box((.2, .012, .1), (x + .9, y - .476, .81), [YEL, WHITE][i % 2], bev=.003)
    def gauge(x, z): S.cyl(.13, .05, (x, 4.92, z), WHITE, 'y', 20); S.box((.012, .02, .1), (x + .02, 4.88, z + .03), RED, bev=0, rot=(0, .5, 0))
    for x, m in ((-6.6, TEAL), (-2.6, YEL), (3.9, PURP), (7.2, TEAL)):      # machines at the back
        S.box((1.7, 1.0, 1.9), (x, 5.3, .95), m, bev=.05); S.box((1.2, .1, .6), (x, 4.8, 1.3), GREYD, bev=.02); [S.cyl(.05, .04, (x - .4 + q * .2, 4.74, 1.42), [RED, YEL, GRN, WHITE, BLUE][q], 'y', 12) for q in range(5)]; gauge(x - .3, 1.72); gauge(x + .3, 1.72); S.pipe([(x + .5, 5.3, 1.9), (x + .5, 5.3, 3.1), (x + .5, 5.95, 3.1)], .1, STEEL, seg=12); S.box((1.8, 1.1, .1), (x, 5.3, .05), BLK, bev=.01)
    for x, y in ((-3.6, -2.6), (4.6, -2.3), (6.5, 1.3), (-6.6, 1.3), (.8, 4.7)):      # parts bins on pallets
        S.box((1.1, .8, .1), (x, y, .06), OAK, bev=.01); S.box((1.0, .72, .5), (x, y, .38), r.choice([YEL, BLUE, RED]), bev=.03); m = r.choice([RED, TEAL, GREY]); [S.box((.26, .16, .1), (x + J(.36), y + J(.24), .66 + J(.04)), m, bev=.03, rot=(J(.5), J(.5), J(3))) for _ in range(14)]
    area((0, -3, 6), (0, 1, 0), 9, 620, '#fff3dc', 6); area((-3, -9, 4), (0, 1, 1), 4, 420, '#ffe6c2'); area((0, 5.6, 4), (0, 0, 1), 10, 260, '#d6ecff', 2.5); world('#bcd6ff', .7)
    VIEWS = {'belt': ((-2.4, -7.0, 2.1), (.2, .8, 1.3), 4.4), 'wide': ((-3, -8.5, 3.4), (0, 1.5, 1.8), 7)}
    main(S, VIEWS, 'works1992', {'a': ['shell', 'roofs'], 'b': ['belts']}, [(-2.4, -7, 2.1), (-3, -8.5, 3.4), (2.5, -7, 2), (0, -5, 1.2), (0, -7, 3), (4, -4, 2), (-5, -4, 2)])
if SET == 'home':
    WP = mat('wp', '#ffe2a0', var=.04, grime=.25); LINO = mat('lino', '#e8d6b0', var=.05); ROSE = mat('rose', '#f2a7a0', var=.05); MINT = mat('mint', '#a9e0cf', var=.05); TERRA = mat('terra', '#cf7046', var=.12); MAROON = mat('maroon', '#a8344a', 'cloth', var=.1)
    # ---------------- post room, x -3.4..3.4, back wall y 3.4, doorway x 1.5..2.7
    S.group('post'); 
    for i in range(14):
        for j in range(15): quad([(-3.5 + i * .5, 3.4 - (j + 1) * .5, 0), (-3.005 + i * .5, 3.4 - (j + 1) * .5, 0), (-3.005 + i * .5, 3.395 - j * .5, 0), (-3.5 + i * .5, 3.395 - j * .5, 0)], LINO if (i + j) % 2 else TEAL)
    wall(-3.4, 1.5, 0, 3.2, 3.4, ROSE, 2); wall(2.7, 3.4, 0, 3.2, 3.4, ROSE); wall(1.5, 2.7, 2.35, 3.2, 3.4, ROSE); wall(.8, 3.4, 0, 3.2, 5.6, CREAM); bx(1.5, 2.7, 3.4, 5.6, -.01, 0, OAK, 0)
    for x in (1.5, 2.7): bx(x - .07, x + .07, 3.33, 3.5, 0, 2.42, WHITE, .01)
    bx(1.41, 2.79, 3.315, 3.5, 2.35, 2.49, WHITE, .01); bx(-3.4, 1.43, 3.36, 3.4, 0, .16, WHITE, .008); bx(-3.4, 3.4, 3.34, 3.4, 2.95, 3.08, WHITE, .01)
    for x, q in ((-3.4, 1), (3.4, -1)): S.box((.04, 9, 3.2), (x, -1.1, 1.6), ROSE, bev=0); S.box((.06, 9, .16), (x + q * .03, -1.1, .08), WHITE, bev=.008)
    [quad([(-3.5 + i * 1.0, -5, 3.2), (-3.5 + i * 1.0, 3.4, 3.2), (-2.51 + i * 1.0, 3.4, 3.2), (-2.51 + i * 1.0, -5, 3.2)], WHITE) for i in range(7)]
    # pigeonholes full of letters
    bx(-3.1, 1.1, 3.0, 3.38, .85, 2.75, OAK, .01)
    for i in range(9):
        for j in range(5):
            x, z = -2.87 + i * .465, 1.07 + j * .36; S.box((.42, .02, .31), (x, 2.99, z), OAKD, bev=0); n = r.randint(1, 5); [S.box((.3 - .03 * r.random(), .16, .014), (x + J(.03), 2.93, z - .14 + k * .022), r.choice([WHITE, CREAM, PANEL, WHITE, YEL]), bev=0, rot=(0, J(.05), 0)) for k in range(n)]
    for i in range(10): bx(-3.1 + i * .465 - .012, -3.1 + i * .465 + .012, 2.9, 3.05, .88, 2.72, OAK, .003)
    for j in range(6): bx(-3.1, 1.1, 2.9, 3.05, .88 + j * .36 - .012, .88 + j * .36 + .012, OAK, .003)
    bx(-3.1, 1.1, 2.8, 3.38, .74, .86, OAKD, .012); [parcel(-2.8 + i * .52, 3.05, 0, .42, .4, [.5, .36, .62, .42, .56, .3, .5, .44][i]) for i in range(8)]
    for k, x in enumerate((-3.05, -3.05)): S.box((.6, .5, 1.35), (x, 1.6 - k * .56, .675), [GREY, TEAL][k], bev=.012); [S.box((.012, .44, .38), (x + .306, 1.6 - k * .56, .24 + q * .43), [STEEL, AQUA][k], bev=.008) for q in range(3)]; [S.box((.03, .14, .03), (x + .325, 1.6 - k * .56, .34 + q * .43), BLK, bev=.005) for q in range(3)]
    plant(-3.0, 1.3, 1.35, .9); parcel(-3.05, 1.9 - .15, 1.35, .3, .3, .22, .3); [tubes(x, y, 3.12) for x in (-1.6, 1.4) for y in (1.6, -1.4)]
    for i in range(3): S.box((.44, .02, .56), (3.36, 1.4 - i * .7, 1.75 + J(.05)), [YEL, AQUA, WHITE][i], bev=.003, rot=(0, 0, pi / 2))
    # the desk: x -1.3..0.9, y 0..0.75 (three z -0.75..0), top z .78
    bx(-1.35, .95, -.05, .75, .73, .78, OAK, .012); [bx(a, a + .55, 0, .7, 0, .73, OAKD, .012) for a in (-1.28, .33)]; [bx(a + .04, a + .51, -.02, 0, .06 + k * .22, .25 + k * .22, OAK, .008) for a in (-1.28, .33) for k in range(3)]; bx(-.73, .33, .5, .53, .2, .73, OAKD, 0)
    S.cyl(.045, .11, (.75, .55, .835), RED, seg=14); [S.cyl(.005, .16, (.75 + J(.02), .55 + J(.02), .9), m, seg=5, rot=(J(.25), J(.25), 0)) for m in (YEL, BLUE, GRN)]
    # ---------------- hall, centre x 14: front door in the back wall (y 2.4) x 13.45..14.55, letterbox z 1.02; stairs on the left
    S.group('hall'); O = 14
    for i in range(9):
        for j in range(14): x, y = O - 1.9 + i * .44, 2.4 - (j + 1) * .44; quad([(x, y, 0), (x + .436, y, 0), (x + .436, y + .436, 0), (x, y + .436, 0)], TERRA if (i + j) % 2 else CREAM)
    for a, b, z0, z1 in ((O - 1.9, O - .62, 0, 3.1), (O + .62, O + 2.0, 0, 3.1), (O - .62, O + .62, 2.72, 3.1)): wall(a, b, z0, z1, 2.4, WP)
    for i in range(13):
        x = O - 1.8 + i * .3
        if abs(x - O) > .75: bx(x - .05, x + .05, 2.388, 2.4, 1.0, 3.1, ORG if i % 2 else CREAM, 0)
    for a, b in ((O - 1.9, O - .7), (O + .7, O + 2.0)): bx(a, b, 2.36, 2.4, 0, .9, WHITE, .006); bx(a, b, 2.34, 2.4, .9, .97, WHITE, .01); [bx(a + .1 + k * .58, a + .52 + k * .58, 2.345, 2.365, .18, .78, CREAM, .01) for k in range(2)]
    quad([(O - 1.9, -5, 3.1), (O - 1.9, 2.4, 3.1), (O + 2, 2.4, 3.1), (O + 2, -5, 3.1)], WHITE); bx(O - 1.9, O + 2, 2.33, 2.4, 2.98, 3.1, WHITE, .01); S.box((.04, 7, 3.1), (O + 2.0, -1, 1.55), WP, bev=0); S.box((.07, 7, .9), (O + 1.98, -1, .45), WHITE, bev=.006); S.box((.1, 7, .07), (O + 1.97, -1, .93), WHITE, bev=.01)
    bx(O - .7, O - .55, 2.3, 2.44, 0, 2.72, WHITE, .015); bx(O + .55, O + .7, 2.3, 2.44, 0, 2.72, WHITE, .015); bx(O - .72, O + .72, 2.285, 2.44, 2.6, 2.76, WHITE, .015); bx(O - .55, O + .55, 2.36, 2.4, 2.12, 2.6, PANEL, 0); [bx(O - .02 + q, O + .02 + q, 2.33, 2.4, 2.12, 2.6, WHITE, 0) for q in (-.28, 0, .28)]; bx(O - .55, O + .55, 2.32, 2.42, 2.06, 2.14, WHITE, .01)
    bx(O - .55, O + .55, 2.35, 2.42, .01, 2.06, BLUE, .012); [bx(O + q - .19, O + q + .19, 2.335, 2.355, .2, .82, NAVY, .015) for q in (-.26, .26)]; [bx(O + q - .19, O + q + .19, 2.335, 2.355, 1.25, 1.92, m, .01) for q, m in ((-.26, YEL), (.26, YEL))]; [S.box((.36, .012, .02), (O + q, 2.33, 1.58), WHITE, bev=0, rot=(0, a, 0)) for q in (-.26, .26) for a in (.95, -.95)]
    bx(O - .2, O + .2, 2.32, 2.35, .97, 1.09, STEEL, .012); bx(O - .15, O + .15, 2.31, 2.33, 1.0, 1.05, DARK, .004); S.sph(.04, (O + .44, 2.3, 1.05), STEEL, seg=12)
    bx(O - .55, O + .55, 1.45, 2.15, .002, .03, BLK, .01); bx(O - .48, O + .48, 1.52, 2.08, .03, .034, OAK, 0)
    for k in range(9): bx(O - 1.9, O - 1.05, -1.6 + k * .3, 2.4, k * .2, (k + 1) * .2, WHITE, .008); bx(O - 1.78, O - 1.17, -1.62 + k * .3, -1.3 + k * .3, (k + 1) * .2 - .19, (k + 1) * .2 + .012, MAROON, .01)
    S.box((.12, .12, 1.15), (O - 1.0, -1.65, .57), WHITE, bev=.02); S.sph(.085, (O - 1.0, -1.65, 1.2), OAKD, seg=12); S.pipe([(O - 1.0, -1.65, 1.05), (O - 1.0, 1.0, 2.85)], .04, OAKD, seg=8, fil=0); [S.cyl(.018, .85, (O - 1.0, -1.45 + k * .3, .2 * (k + 1) + .43), WHITE, seg=8) for k in range(9)]
    bx(O + 1.4, O + 1.95, .7, 1.5, .7, .75, OAKD, .01); [S.box((.05, .05, .7), (O + 1.45 + a * .44, .76 + b * .66, .35), OAKD, bev=.008) for a in (0, 1) for b in (0, 1)]; plant(O + 1.7, 1.25, .75, .6); S.box((.24, .2, .07), (O + 1.65, .9, .785), RED, bev=.02); S.pipe([(O + 1.56, .9, .84), (O + 1.58, .9, .88), (O + 1.74, .9, .88), (O + 1.76, .9, .84)], .025, RED, seg=8)
    bx(O + .85, O + 1.7, 2.34, 2.37, 1.75, 1.85, OAKD, .01); [S.pipe([(O + .95 + k * .2, 2.34, 1.8), (O + .95 + k * .2, 2.24, 1.78), (O + .95 + k * .2, 2.22, 1.86)], .012, STEEL, seg=6) for k in range(4)]; S.lathe([(.06, 0), (.22, -.15), (.24, -.75), (.2, -.8), (0, -.8)][::-1], (O + 1.15, 2.2, 1.8), GRN, 14, sc=(1, .5, 1)); S.lathe([(.05, 0), (.2, -.13), (.22, -.6), (.18, -.65), (0, -.65)][::-1], (O + 1.5, 2.2, 1.8), PINK, 14, sc=(1, .5, 1))
    # ---------------- garage, centre x 28: brick walls, open front, shelves; the middle is kept clear for the live stack of boxes
    S.group('gar'); O = 28; quad([(O - 2.6, -5, 0), (O + 2.6, -5, 0), (O + 2.6, 2.6, 0), (O - 2.6, 2.6, 0)], PAVE); wall(O - 2.6, O + 2.6, 0, 3, 2.6, BRICK2, 1)
    for x in (O - 2.6, O + 2.6): quad([(x, -5, 0), (x, 2.6, 0), (x, 2.6, 3), (x, -5, 3)], BRICK2, [(0, 0, 0), (7.6, 0, 0), (7.6, 3, 0), (0, 3, 0)])
    [bx(O - 2.6, O + 2.6, -1.2 + k * 1.2, -1.08 + k * 1.2, 2.86, 3.02, OAK, .01) for k in range(4)]; bx(O - 2.6, O + 2.6, -5, 2.6, 3.02, 3.06, CREAM, 0); tubes(O, .4, 2.84, 1.6, 'x'); window(O + 1.05, O + 2.2, 1.55, 2.4, 2.58, 2, 1)
    for k in range(3):
        z = .7 + k * .68; bx(O - 2.58, O - 2.1, -1.6, 2.5, z, z + .04, OAK, .006)
        for i in range(9): y = 2.2 - i * .42; q = r.random(); m = r.choice([RED, YEL, BLUE, GRN, WHITE, TEAL, ORG]); (S.cyl(.1, .22, (O - 2.33, y, z + .15), m, seg=14, bev=.012), S.cyl(.104, .015, (O - 2.33, y, z + .24), STEEL, seg=14)) if q < .55 else S.box((.28, .3, .24), (O - 2.33, y, z + .16), m, bev=.015)
    bx(O + .9, O + 2.35, 2.5, 2.57, .85, 1.45, OAK, .008); [S.box((.03, .03, .34), (O + 1.05 + k * .2, 2.47, 1.18), [RED, YEL, BLUE, RED, GRN, YEL][k], bev=.008) for k in range(6)]; [S.box((.13, .02, .06) if k % 2 else (.05, .02, .16), (O + 1.05 + k * .2, 2.465, 1.0), STEEL, bev=.004) for k in range(6)]
    for x, y in ((O + 2.25, 1.2),): [S.pipe([(x, y + q + .33 * math.cos(a), .35 + .33 * math.sin(a)) for a in [i * math.tau / 20 for i in range(20)]], .025, BLK, closed=True, seg=7, fil=0) for q in (0, -1.05)]; S.pipe([(x, y, .35), (x, y - .4, .75), (x, y - .85, .72), (x, y - 1.05, .35)], .022, RED, seg=8); S.pipe([(x, y, .35), (x, y - .5, .33), (x, y - .85, .72), (x, y - .8, .95)], .022, RED, seg=8); S.pipe([(x, y - .4, .75), (x, y - .38, .9)], .018, STEEL, seg=8); S.box((.13, .24, .06), (x, y - .38, .93), BLK, bev=.02)
    # ---------------- doorstep, centre x 42: brick front, red door, step z .16 (y -0.95..0), path
    S.group('step'); O = 42; wall(O - 3, O - .62, -.0, 5, 0, BRICK); wall(O + .62, O + 3, 0, 5, 0, BRICK); wall(O - .62, O + .62, 2.62, 5, 0, BRICK); quad([(O - 8, -9, -.02), (O + 8, -9, -.02), (O + 8, 0, -.02), (O - 8, 0, -.02)], LAWN)
    [S.box((.66, .56, .05), (O - .36 + (k % 2) * .7, -1.3 - (k // 2) * .6, .005), [PAVE, STONE, PAVE][k % 3], bev=.012) for k in range(16)]; bx(O - .95, O + .95, -.95, .05, 0, .16, STONE, .02); bx(O - .8, O + .8, -.42, .04, .16, .28, STONE, .02)
    bx(O - .66, O - .5, -.06, .12, .28, 2.66, WHITE, .015); bx(O + .5, O + .66, -.06, .12, .28, 2.66, WHITE, .015); bx(O - .68, O + .68, -.075, .12, 2.52, 2.69, WHITE, .015); bx(O - .5, O + .5, .04, .1, .28, 2.52, GRN, .01); [bx(O + q - .17, O + q + .17, .02, .045, .45, 1.1, TEAL, .015) for q in (-.23, .23)]; [bx(O + q - .17, O + q + .17, .02, .045, 1.5, 2.3, YEL, .012) for q in (-.23, .23)]; bx(O - .17, O + .17, .0, .04, 1.22, 1.33, STEEL, .01); S.sph(.04, (O + .4, 0, 1.3), STEEL, seg=12)
    window(O + 1.2, O + 2.5, .95, 2.3, 0, 3, 2, PANE); window(O - 2.5, O - 1.2, .95, 2.3, 0, 3, 2, PANE); [S.sph(.42, (O + q * (1.25 + .5 * k), -.45 + J(.1), .32), LEAF, seg=12) for q in (-1, 1) for k in range(4)]; [S.sph(.07, (O + r.choice([-1, 1]) * r.uniform(1.0, 2.9), -.82 + J(.08), .3 + r.random() * .32), r.choice([RED, PINK, YEL, WHITE]), seg=8) for _ in range(46)]
    [S.lathe([(0, 0), (.055, 0), (.055, .19), (.03, .26), (.032, .3), (0, .3)], (O - .68 + k * .14, -.62 + .08 * k, .16), WHITE, 14) for k in range(2)]; [S.cyl(.034, .02, (O - .68 + k * .14, -.62 + .08 * k, .46), [RED, STEEL][k], seg=12) for k in range(2)]
    for q in (-1, 1): S.pipe([(O + q * .95, -.05, 2.35), (O + q * .95, -.4, 2.35), (O + q * .95, -.4, 2.2)], .014, BLK, seg=6); S.sph(.22, (O + q * .95, -.4, 1.95), OAKD, sc=(1, 1, .7), seg=14); [S.sph(.1, (O + q * .95 + J(.2), -.4 + J(.18), 2.02 + J(.08)), r.choice([PINK, RED, LEAF, LEAF, WHITE]), seg=8) for _ in range(16)]
    # ---------------- small-ads board, centre x 56: cork x 54.7..57.3, z 0.75..2.65, front at y -0.02
    S.group('board'); O = 56; wall(O - 3.5, O + 3.5, 0, 5, .1, BRICK, 1); [quad([(O - 3 + i, -5 + j, 0), (O - 2.01 + i, -5 + j, 0), (O - 2.01 + i, -4.01 + j, 0), (O - 3 + i, -4.01 + j, 0)], PAVE) for i in range(6) for j in range(6)]
    CORK = mat('cork', '#e3b070', 'concrete', var=.1, grime=.2); bx(O - 1.3, O + 1.3, 0, .1, .75, 2.65, CORK, 0); [bx(a, b, -.05, .1, c, d, RED, .015) for a, b, c, d in ((O - 1.4, O - 1.3, .65, 2.75), (O + 1.3, O + 1.4, .65, 2.75), (O - 1.3, O + 1.3, .65, .75), (O - 1.3, O + 1.3, 2.65, 2.75))]; bx(O - 1.5, O + 1.5, -.35, .1, 3.3, 3.42, TEAL, .015)
    [plant(O + q * 1.95, -.25, 0, 1.0) for q in (-1, 1)]
    for x, yy in ((0, 1.2), (14, 0), (28, .3)): area((x + .3, -2.2 if x else -.5, 2.95), (x, yy, 0), 3.2, 110 if x else 150, '#fff3dc', 4); area((x - .8, -6.5, 3.2), (x + .2, yy, 1.1), 2.6, 170, '#ffe6c2')
    for x in (42, 56): area((x - 4, -5, 7), (x, 0, 1), 1.6, 640, '#ffecc8'); area((x + 3, -8, 4), (x, 0, 1.3), 6, 260, '#cfe4ff')
    world('#bcd6ff', .42)
    VIEWS = {'post': ((.3, -6.4, 1.8), (-.1, .8, 1.35), 3.6), 'hall': ((14.3, -5.6, 1.6), (14, 1.4, 1.35), 3.0), 'gar': ((28.2, -6.6, 1.7), (28, .8, 1.35), 3.6), 'step': ((41.4, -5.6, 1.6), (42, -.3, 1.2), 2.6), 'board': ((56.4, -6, 1.8), (56, 0, 1.6), 3.4)}
    E = [];  [E.extend([(x + a, y, z)]) for x in (0, 14, 28, 42, 56) for a, y, z in ((0, -6.2, 1.7), (.9, -4.8, 1.5), (-.9, -4.8, 2.2), (0, -3, 1.0))]
    main(S, VIEWS, 'home1992', {'a': ['post'], 'b': ['hall'], 'c': ['gar', 'step', 'board']}, E)
