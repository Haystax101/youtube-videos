"""The 10 second test: a man who came for a job interview ends up live on the news.
  python clip.py stills 0.5,2.1,... OUT_DIR [scale%] [samples]      python clip.py frames A B OUT_DIR [scale%] [samples]"""
import sys, os, json, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from realpeople import *
import newsroom
TL = json.load(open(os.environ.get('TL',HERE+'/timeline.json'))); BEATS = TL['beats']
def W(b, w, n=0, end=False):
    q = [x for x in BEATS[b]['words'] if x['w'].lower().strip('.,?!') == w][n]; return q['e' if end else 's']
def spread(word, phones):   # share one word's time out between its sounds; vowels get more
    a, e = word; wt = [2.0 if p in ('aa', 'e', 'i', 'o', 'u') else 1.0 for p in phones]; s = sum(wt); out = []; t = a
    for p, w in zip(phones, wt): d = (e - a) * w / s; out.append((p, t, t + d)); t += d
    return out
def talk(b, sounds):
    out = []
    for x, ph in zip(BEATS[b]['words'], sounds): out += spread((x['s'], x['e']), ph.split())
    return out
T_AND, T_EXP = W(0, 'and'), W(0, 'as'); ASK, ANS = BEATS[1]['words'][0]['s'], BEATS[2]['words'][0]['s']; ASKE, END = BEATS[1]['words'][-1]['e'], BEATS[2]['words'][-1]['e']
DUR = END + 0.95; T_PRES, T_MAN = ASK - 0.10, ASKE + 0.06
PH1 = talk(1, ['s o', 'w e', 'y u'.replace('y', 'i'), 's e p r aa i z d', 'b aa i', 't u d e i z', 'v e r d i k t']); PH2 = talk(2, ['i e s', 'aa i', 'aa m', 'v e r i', 'v e r i', 's e p r aa i z d'])

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
SET = newsroom.build(HERE + '/viewfinder.jpg')
man = Person('Business_Male_05', (-.62, 0), math.radians(12), 1); her = Person('Business_Female_01', (.62, 0), math.radians(-16), 2)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); sc.camera = co; cam.dof.use_dof = True
mix = lambda a, b, k: tuple(x + (y - x) * k for x, y in zip(a, b))
HM, HW = (-.57, -.27, 1.275), (.62, -.03, 1.29)
def camera(t):
    """-> position, target, lens, focus point, f-stop"""
    if t < T_EXP:
        k = ease(T_AND - 0.12, T_AND + 1.35, t); u = t / T_EXP
        a = ((-.36 - .05 * u, -1.66 + .20 * u, 1.46), (-.56, -.29, 1.085), 52); b = ((.30, -5.60, 1.92), (.0, -.6, 1.12), 43 + 2 * ease(T_AND + 1.2, T_EXP + .5, t))
        return mix(a[0], b[0], k), mix(a[1], b[1], k), a[2] + (b[2] - a[2]) * k, mix(HM, (0, -.3, 1.2), k), 2.2 + 3.5 * k
    if t < T_PRES: u = (t - T_EXP) / (T_PRES - T_EXP); return (-.30 - .04 * u, -1.55 + .16 * u, 1.31), (-.565, -.27, 1.235), 62, HM, 2.0
    if t < T_MAN: u = (t - T_PRES) / (T_MAN - T_PRES); return (.05 + .08 * u, -1.52 + .14 * u, 1.35), (.595, -.05, 1.20), 66, HW, 2.2
    u = (t - T_MAN) / (DUR - T_MAN); k = ease(W(2, 'very') - .1, W(2, 'very') + .35, t); return (-.10 - .06 * u, -1.52 + .08 * u + .16 * k, 1.31), (-.56, -.24, 1.175 + .02 * k), 59 + 7 * k, HM, 2.0
LENS = lambda t: camera(t)[0]
def state(t):
    look_lens, desk_cam = LENS(t), (.17, -2.5, 1.0)
    # him
    ivw = W(0, 'interview'); a = T_AND + .15
    L = [('m_sit_table_breathe_01', 40 + t * 30, 1.0)]
    if a < t < T_EXP + .1: L.append(('m_sit_table_idle_look_around', 20 + (t - a) * 45, ease(a, a + .4, t) * .8))
    o = ease(T_MAN + .1, T_MAN + .7, t)
    if o > 0: L.append(('m_sit_table_gestic_shrug_02', 4 + 34 * ease(ANS - .15, W(2, 'very') + .1, t) + 4 * math.sin(t * 2.6), o * .75))
    tgt = (-.15, -2.6, 1.34)
    tgt = mix(tgt, (1.6, -1.6, 1.7), ease(a, a + .35, t)); tgt = mix(tgt, (-1.7, -2.2, 1.9), ease(a + .75, a + 1.15, t)); tgt = mix(tgt, desk_cam, ease(T_EXP - .3, T_EXP + .05, t))
    tgt = mix(tgt, (.62, -.35, 1.30), ease(T_PRES - .28, T_PRES + .1, t)) if t < T_MAN else mix((.42, -1.25, 1.30), (-.10, -2.2, 1.34), ease(END + .18, END + .45, t))
    nod = [0, 0, 0]
    nod[0] += .15 * math.sin(math.pi * clamp((t - .62) / .42)) + .09 * math.sin(math.pi * clamp((t - 1.12) / .36)); nod[2] += .09 * (ease(.2, .6, t) - ease(1.3, 1.8, t)); nod[2] += .05 * math.sin(t * 1.3) * (t < T_AND)
    for w in (0, 1): q = W(2, 'very', w); nod[0] += .11 * math.sin(math.pi * clamp((t - q) / .32))
    q = W(2, 'yes'); nod[0] += .16 * math.sin(math.pi * clamp((t - q) / .4)); nod[2] += .07 * ease(ANS + .5, ANS + 1.0, t) * math.sin(t * 2)
    jolt = math.sin(math.pi * clamp((t - T_EXP - .28) / .5)); nod[0] -= .07 * jolt
    man.pose(L, desk=.725, look=tgt, lookw=.85, nod=nod, lean=(-.05 * ease(T_EXP + .25, T_EXP + .5, t) * (t < T_PRES) + .05 * ease(ANS, ANS + .4, t) + .10 * (ease(.35, .8, t) - ease(1.7, 2.1, t)), .012 * math.sin(t * 1.7)))
    F = acting([(-1, 'polite'), (W(0, 'job') - .1, 'smile'), (a + .1, {'polite': .5}), (a + .5, 'puzzled'), (T_EXP + .22, 'alarm'), (T_PRES - .15, 'gulp'), (T_MAN + .1, 'gulp'), (ANS - .12, 'brave'), (END + .05, 'smile'), (END + .42, {'brave': 1.0, 'gulp': .25})], t)
    g = gaze(0, 0)
    if a < t < T_EXP: g = gaze(.5 * math.sin((t - a) * 4.2), .15)
    elif T_EXP <= t < T_PRES: k = ease(T_EXP + .5, T_EXP + .58, t) - ease(T_EXP + .85, T_EXP + .93, t); g = gaze(.55 * k, 0)
    elif t >= T_MAN: k = ease(T_MAN + .02, T_MAN + .10, t) - ease(ANS - .25, ANS - .17, t); g = gaze(-.35 * k, -.18 * k)
    else: g = gaze(.10 * math.sin(math.floor(t * 1.6) * 2.4), 0)
    sp = speech(PH2, t); quietn = 1 - .55 * clamp(sum(sp.values())); F = {k: v * (quietn if k[:5] in ('AU_12', 'AU_25', 'AU_26', 'AU_24', 'AU_20', 'AU_10', 'AU_15', 'AU_14', 'Mouth') else 1) for k, v in F.items()}
    man.face(add(F, sp, g, blink([.62, 2.0, a + .72, T_EXP + .12, T_EXP + .98, T_EXP + 1.16, T_MAN + .14, W(2, 'very') - .06, END + .30, END + .52], t)))
    # her
    turn = ease(ASK - .30, ASK + .12, t); lens = LENS(t) if t >= T_PRES else desk_cam
    hn = [.05 * math.sin(math.pi * clamp((t - W(1, 'surprised')) / .4)) + .015 * math.sin(t * 2.1), 0, .05 * ease(ASK + .1, ASK + .6, t)]
    her.pose([('f_sit_table_breathe_01', 90 + t * 30, 1.0)], desk=.725, look=mix((.25, -2.6, 1.38), (-.42, -.80, 1.29), turn), lookw=.85, nod=hn, lean=(.05 * ease(ASK, ASK + .5, t), .01 * math.sin(t * 1.9)))
    F = acting([(-1, 'neutral'), (.1, {'polite': .6}), (ASK - .15, 'ask'), (ASKE + .02, 'polite')], t); sp = speech(PH1, t); her.face(add({k: v * (1 - .5 * clamp(sum(sp.values())) if k[:5] in ('AU_12', 'AU_25', 'Mouth') else 1) for k, v in F.items()}, sp, gaze(-.12 * turn, 0), blink([1.2, 3.1, ASK - .12, W(1, 'by'), ASKE + .1], t)))
    p, tg, ln, fo, fs = camera(t); p = Vector(p) + Vector((.004 * math.sin(t * 1.1), 0, .003 * math.sin(t * 1.6 + 1))); co.location = p; co.rotation_euler = (Vector(tg) - p).to_track_quat('-Z', 'Y').to_euler(); cam.lens = ln; cam.dof.focus_distance = (Vector(fo) - p).length - .07; cam.dof.aperture_fstop = fs
    bpy.context.view_layer.update()
def setup(scale, spp):
    r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 4; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
    c.use_light_tree = False; c.seed = 7; r.use_persistent_data = True; r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, scale; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .25; r.image_settings.file_format = 'PNG'; r.fps = 30
def shoot(t, path):
    a = time.time(); state(t); sc.render.filepath = path; bpy.ops.render.render(write_still=True); print(f'{path} {time.time() - a:.1f}s', flush=True)
if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'stills': setup(int(sys.argv[4]) if len(sys.argv) > 4 else 40, int(sys.argv[5]) if len(sys.argv) > 5 else 16); [shoot(float(t), f'{sys.argv[3]}/s_{t}.png') for t in sys.argv[2].split(',')]
    elif mode == 'dur': print(DUR)
    elif mode == 'hands':   # nothing may sink into the desk (top at 0.725 m)
        for f in range(0, int(DUR * 30) + 1, 3): state(f / 30); print(f, *[f'{n} ' + ' '.join(f'{v.z - .725:+.3f}' for v in p.hands) for n, p in (('him', man), ('her', her))])
    else: setup(int(sys.argv[5]) if len(sys.argv) > 5 else 100, int(sys.argv[6]) if len(sys.argv) > 6 else 48); [shoot(f / 30, f'{sys.argv[4]}/f_{f:04d}.png') for f in range(int(sys.argv[2]), min(int(sys.argv[3]), int(DUR * 30) + 1), int(os.environ.get('STEP', 1))) if not os.path.exists(f'{sys.argv[4]}/f_{f:04d}.png')]
