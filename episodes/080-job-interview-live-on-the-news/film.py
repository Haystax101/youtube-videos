"""080, every shot. Same commands as prototypes/real-person-test/clip.py:
  python film.py stills 0.5,2.1,... OUT_DIR [scale%] [samples]      python film.py frames A B OUT_DIR [scale%] [samples]      python film.py shots | hands | dur
The opening line and the man's first answer are the approved clip's own frames (render them with prototypes/real-person-test/clip.py): REUSED lists them."""
import sys, os, json, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, HERE + '/../../prototypes/real-person-test']
from realpeople import *
import newsroom, places
from places import place, show
CLIPDIR = HERE + '/../../prototypes/real-person-test'
TL = json.load(open(os.environ.get('TL', HERE + '/timeline.json'))); IDS = [b['id'] for b in json.load(open(HERE + '/script.json'))['beats']]; BE = dict(zip(IDS, TL['beats']))
def W(b, w, n=0, end=False):
    q = [x for x in BE[b]['words'] if x['w'].lower().strip('.,?!') == w][n]; return q['e' if end else 's']
def first(b): return BE[b]['words'][0]['s']
def last(b): return BE[b]['words'][-1]['e']
def talk(b, sounds, a=0):
    out = []
    for x, ph in zip(BE[b]['words'][a:], sounds):
        ph = ph.split(); wt = [2.0 if p in ('aa', 'e', 'i', 'o', 'u') else 1.0 for p in ph]; t = x['s']
        for p, w in zip(ph, wt): d = (x['e'] - x['s']) * w / sum(wt); out.append((p, t, t + d)); t += d
    return out
PH = {'ask': talk('ask', ['s o', 'w e', 'i u', 's e p r aa i z d', 'b aa i', 't u d e i z', 'v e r d i k t']),
      'ask2': talk('ask2', ['s o', 'w i l', 'm o r', 'p i p l', 'k e t', 'th e r', 'm i u z i k', 'o n l aa i n']),
      'ans2': talk('answer2', ['i e s', 'th e i', 'w i l', 'd aa u n l o d', 'e v r i th i n k', 'e v r i w e r', 'i u', 'k o']),
      'notme': talk('notme', ['aa n k', 'o n', 'th aa t s', 'n o t', 'm i']),
      'prod': talk('areyou', ['aa r', 'i u', 'k aa i', 'w i r', 'o n', 'e r', 'i n', 'f aa i v', 'm i n i t s']),
      'iam': talk('areyou', ['i e s', 'aa i', 'aa m', 'k aa i'], 9)}
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
with place('studio'):
    newsroom.build(CLIPDIR + '/viewfinder.jpg'); man = Person('Business_Male_05', (-.62, 0), math.radians(12), 1); her = Person('Business_Female_01', (.62, 0), math.radians(-16), 2)
    CV = [o for o in places.PLACES['studio'].objects if o.type == 'MESH' and o.data.materials and o.data.materials[0].name in ('cv', 'paper') and abs(o.location.x + .465) < .05 and abs(o.location.y + .665) < .05]; CV0 = [(o, o.location.copy(), o.rotation_euler.copy()) for o in CV]
places.reception()
with place('reception'):
    rman = Person('Business_Male_05', (-.95, .33), .16, 1); clerk = Person('Business_Female_03', (1.75, 2.42), .12, 3); prod = Person('Male_Adult_08', (3, -.4), -math.pi / 2, 4)
    prod.mouth_bag(); phones = [Person('Female_Adult_01', (.05, -.35), .30, 5), Person('Male_Adult_06', (.70, .0), .05, 6), Person('Male_Child_02', (1.32, -.30), -.3, 7)]
    lapcv = plane_cv = bpy.data.objects.new('lapcv', None); bpy.context.collection.objects.link(lapcv); cvm = bpy.data.materials['cv']; back = newsroom.pbr('cvback', (.85, .85, .83), .8)
    o = newsroom.box((0, 0, 0), (.21, .297, .002), back, 0); o.parent = lapcv; o = newsroom.plane((0, 0, .0016), .21, .297, cvm, (0, 0, 0)); o.parent = lapcv
    black = newsroom.pbr('phone', (.01, .01, .012), .15, coat=1); glow = newsroom.pbr('glow', (0, 0, 0), .2, emit=(.6, .78, 1), e=5)
    for p in phones:
        e = bpy.data.objects.new('ph', None); bpy.context.collection.objects.link(e); o = newsroom.box((0, 0, 0), (.072, .148, .009), black, .004); o.parent = e; o = newsroom.plane((0, 0, .0052), .064, .136, glow, (0, 0, 0)); o.parent = e; p.phone = e
TVN = places.waiting(HERE + '/tv/tv_000.jpg')
with place('waiting'): expert = Person('Male_Adult_03', (-.05, .22), .03, 8); expert.mouth_bag(); expert.up = -.05
places.classroom()
with place('classroom'):
    cman = Person('Business_Male_05', (0, -.02), 0, 1); kids = [Person('Male_Child_01', (-.76, .82), .08, 9), Person('Female_Child_01', (.78, .78), -.08, 10), Person('Male_Child_02', (-.40, 1.92), .02, 11), Person('Female_Child_02', (.42, 1.96), -.03, 12)]
    for p, (x, y, r) in zip([cman, *kids], ((0, .12, 0), (-.76, .96, .08), (.78, .92, -.08), (-.40, 2.06, .02), (.42, 2.03, -.03))): places.model('SchoolChair_01', (x, y, 0), r)
    for p, h in zip([cman, *kids], (.02, .07, .06, .07, .07)): p.up = h   # bottoms on the chairs, not in them
    apple = newsroom.cyl((0, 0, 0), .001, .001, black)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.dof.use_dof = True
mix = lambda a, b, k: tuple(x + (y - x) * k for x, y in zip(a, b)); bump = lambda t, a, d: math.sin(math.pi * clamp((t - a) / d)); S = math.sin
def shoot_cam(p, tg, lens, fo, fs, t, hand=1.0):
    p = Vector(p) + Vector((.004 * S(t * 1.1), 0, .003 * S(t * 1.6 + 1))) * hand; co.location = p; co.rotation_euler = (Vector(tg) - p).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.dof.focus_distance = (Vector(fo) - p).length - .07; cam.dof.aperture_fstop = fs
def hush(F, sp):   # the mouth belongs to the words while someone speaks
    q = 1 - .55 * clamp(sum(sp.values())); return {k: v * (q if k[:5] in ('AU_12', 'AU_25', 'AU_26', 'AU_24', 'AU_20', 'AU_15', 'AU_14', 'Mouth') else 1) for k, v in F.items()}
def face(p, seq, t, ph=None, g=(0, 0), bl=()):
    sp = speech(PH[ph], t) if ph else {}; p.face(add(hush(acting(seq, t), sp), sp, gaze(*g), blink(bl, t)))
FACES['cross'] = {'AU_04_BrowLowerer': 1.0, 'AU_05_UpperLidRaiser': .5, 'AU_10_UpperLipRaiser': .3, 'AU_15_LipCornerDepressor': .5, 'AU_25_LipsPart': .15}
FACES['sad'] = {'AU_01_InnerBrowRaiser': 1.0, 'AU_04_BrowLowerer': .3, 'AU_15_LipCornerDepressor': .7, 'AU_17_ChinRaiser': .5} if any('AU_17_ChinRaiser' == k for k in man.K) else {'AU_01_InnerBrowRaiser': 1.0, 'AU_04_BrowLowerer': .3, 'AU_15_LipCornerDepressor': .7}
FACES['notme'] = {**FACES['cross'], 'AU_05_UpperLidRaiser': .9, 'AU_10_UpperLipRaiser': .95, 'AU_25_LipsPart': .5}
FACES['rush'] = {'AU_10_UpperLipRaiser': .8, 'AU_05_UpperLidRaiser': .7, 'AU_01_InnerBrowRaiser': .7, 'AU_04_BrowLowerer': .35, 'AU_25_LipsPart': .5, 'AU_26_JawDrop': .2}
HM, HW = (-.57, -.27, 1.275), (.62, -.03, 1.29); LEN = (-.15, -2.6, 1.34)
# ---------------------------------------------------------------- the studio's two people, shared by most shots
GL = [o for o in places.PLACES['studio'].objects if o.type == 'MESH' and o.data.materials and o.data.materials[0].name == 'glass'][0]
def cv_at(dx=0, dy=0, rz=0):
    GL.hide_render = False
    for o, l, r in CV0: o.location = l + Vector((dx, dy, 0)); o.rotation_euler = (r.x, r.y, r.z + rz)
def him(t, seq, look, ph=None, g=(0, 0), bl=(), nod=(0, 0, 0), lean=0.0, gest=None, reach=None, lookw=.85):
    L = [('m_sit_table_breathe_01', 40 + t * 30, 1.0)]
    if gest and gest[2] > 0: L.append(gest)
    man.pose(L, desk=.729, look=look, lookw=lookw, nod=nod, lean=(lean, .012 * S(t * 1.7)), reach=reach); face(man, seq, t, ph, g, bl)
def she(t, seq, look, ph=None, g=(0, 0), bl=(), nod=(0, 0, 0), lean=0.0, gest=None):
    L = [('f_sit_table_breathe_01', 90 + t * 30, 1.0)]
    if gest and gest[2] > 0: L.append(gest)
    her.pose(L, desk=.725, look=look, lookw=.85, nod=nod, lean=(lean, .01 * S(t * 1.9)), ); face(her, seq, t, ph, g, bl)
ATHER, ATHIM = (.42, -1.25, 1.30), (-.42, -.80, 1.29)
# ---------------------------------------------------------------- shots: f(t, u, a, b) with u = 0..1 through the shot
def s_ask(t, u, a, b):
    T = first('ask'); shoot_cam((.05 + .10 * u, -1.60 + .10 * u, 1.36), (.58, -.05, 1.17), 58, HW, 2.4, t); turn = ease(T - .30, T + .12, t); k = ease(T + .02, T + .35, t)
    she(t, [(-1, 'polite'), (T - .15, 'ask'), (last('ask') + .02, 'polite')], mix((.25, -2.6, 1.38), ATHIM, turn), 'ask', (-.12 * turn, 0), (T - .12, W('ask', 'by'), last('ask') + .08), (.09 * bump(t, W('ask', 'surprised'), .4) + .05 * bump(t, W('ask', 'verdict'), .35), 0, .06 * ease(T + .1, T + .6, t)), .06 * k, ('f_sit_table_gestic_shrug_02', 6 + (t - T) * 38, .9 * k * (1 - ease(last('ask') - .05, last('ask') + .3, t))))
    him(t, [(-1, 'gulp')], (.62, -.35, 1.30))
def s_noidea(t, u, a, b):
    T = first('noidea'); shoot_cam((-.02 - .16 * u, -1.50 + .10 * u, 1.33), (-.55, -.24, 1.20), 62 + 4 * u, HM, 2.0, t); w = W('noidea', 'idea'); q = W('noidea', 'talking')
    k = ease(w - .1, w + .12, t) - ease(q, q + .15, t); m = ease(q + .1, q + .5, t)
    him(t, [(-1, 'brave'), (T + .15, 'smile'), (w - .05, 'puzzled'), (q + .05, 'gulp')], mix(ATHER, LEN, m), None, (-.6 * k + .5 * m * S((t - q) * 5), .1 * k), (T + .2, w + .3, q + .1), (.10 * bump(t, T + .1, .35) + .08 * bump(t, T + .5, .35), .10 * S(t * 2.6) * k, .10 * ease(w, w + .4, t) * (1 - m)), .03 * S(t * 2), ('m_sit_table_idle_look_around', 30 + (t - a) * 40, .45))
    she(t, [(-1, 'polite')], ATHIM, nod=(.05 * S(t * 3), 0, 0))
def s_office(t, u, a, b):   # over his CV: it is all he brought
    w = W('noidea', 'office'); shoot_cam((-.50 + .16 * u, -1.52 + .05 * u, 1.10 + .03 * u), (-.545, -.36, .985), 47 + 3 * u, HM, 3.4, t); d = ease(a - .1, a + .35, t) - ease(w + .25, w + .55, t)
    cv_at(0, -.055, .05); him(t, [(-1, 'gulp'), (w + .15, 'sad'), (w + .5, 'brave')], mix(LEN, (-.46, -.95, .60), d), None, (0, -.55 * d), (a + .1, w + .4), (.06 * d, 0, .06 * S(t * 2.2)), .07 * d - .02, ('m_sit_table_gestic_shrug_02', 6 + (t - a) * 30, .85 * ease(w, w + .35, t)))
    she(t, [(-1, 'polite')], ATHIM)
def s_cameras(t, u, a, b):   # behind the studio camera, its red light on
    shoot_cam((.55 - .34 * u, -5.3 + .5 * u, 1.98 - .06 * u), (.0, -.6, 1.13), 45, (0, -.3, 1.2), 5.6, t); him(t, [(-1, 'polite')], ATHER, nod=(.10 * S(t * 5), 0, .05 * S(t * 2.3)), gest=('m_sit_table_gestic_shrug_02', 4 + (t - a) * 30, .8 * bump(t, a + .1, b - a)))
    she(t, [(-1, 'ask')], ATHIM, nod=(.06 * S(t * 4.2), 0, 0), gest=('f_sit_table_gestic_shrug_02', 10 + (t - a) * 34, .8))
def s_polite(t, u, a, b):
    w = W('polite', 'polite'); shoot_cam((-.42 + .05 * u, -1.44 + .08 * u, 1.29), (-.565, -.26, 1.235), 64, HM, 2.0, t); m = ease(a + .1, a + .5, t)
    him(t, [(-1, 'gulp'), (a + .15, 'polite'), (w - .05, 'smile')], mix(ATHER, LEN, m) if t < w + .3 else mix(LEN, ATHER, ease(w + .3, w + .6, t)), None, (.25 * S(t * 4) * (1 - m), 0), (a + .2, w + .05, w + .5), (.16 * bump(t, a + .35, .4) + .14 * bump(t, w, .4), 0, .08 * m), .05 * m, ('m_sit_table_idle_look_around', 60 + (t - a) * 30, .35))
    she(t, [(-1, 'polite')], ATHIM)
def s_ask2(t, u, a, b):
    T = first('ask2'); shoot_cam((.14 + .10 * u, -1.46 + .06 * u, 1.33), (.60, -.05, 1.19), 62, HW, 2.2, t); w = W('ask2', 'music'); k = ease(T, T + .3, t) * (1 - ease(last('ask2'), last('ask2') + .3, t))
    she(t, [(-1, 'polite'), (T - .1, 'ask'), (last('ask2') + .02, 'smile')], ATHIM, 'ask2', (-.12, 0), (T + .1, w, last('ask2') + .1), (.10 * bump(t, W('ask2', 'more'), .4) + .09 * bump(t, w, .4), .05 * S(t * 2.2), -.07 * k), .07 * k, ('f_sit_table_gestic_shrug_02', 40 + (t - T) * 34, .95 * k)); him(t, [(-1, 'gulp')], (.62, -.35, 1.30))
def s_ans2(t, u, a, b):
    T = first('answer2'); w, x = W('answer2', 'everything'), W('answer2', 'everywhere'); k = ease(T - .1, T + .25, t); z = last('answer2'); h1 = ease(w - .25, w + .05, t) * (1 - ease(z, z + .35, t)); h2 = ease(x - .22, x + .06, t) * (1 - ease(z, z + .35, t)); shoot_cam((-.06 - .12 * u, -1.72 + .22 * ease(x - .15, x + .2, t), 1.32), (-.56, -.25, 1.15 + .02 * u), 55 + 6 * ease(x - .15, x + .2, t), HM, 2.4, t)
    him(t, [(-1, 'gulp'), (T - .12, 'brave'), (w - .1, 'smile'), (last('answer2') + .05, 'smile')], mix(ATHER, LEN, ease(x - .1, x + .2, t) * .7), 'ans2', (.12 * S(t * 4), .1), (T - .05, w - .1, x + .02, last('answer2') + .15), (.16 * bump(t, T, .35) + .13 * bump(t, w, .35) + .14 * bump(t, x, .4), .08 * S(t * 3.4), .08 * S(t * 2.7)), .10 * k, ('m_sit_table_gestic_shrug_02', 6 + (t - T + .1) * 26, .95 * k), {'R': ((-.90 - .05 * h2, -.52, .90 + .10 * h2 + .03 * S(t * 13)), h1), 'L': ((-.36 + .06 * h2, -.56, .90 + .12 * h2 + .03 * S(t * 13 + 1)), max(h2, h1 * .0))}); she(t, [(-1, 'smile')], ATHIM, nod=(.08 * S(t * 5), 0, 0))
def tvframe(t):
    n = int((max(0, t - CUTS[9][0]) * 15) % len(TV)); TVN.image = TV[n] if TV else TVN.image
def seated(p, t, seq, look, ph=None, g=(0, 0), bl=(), nod=(0, 0, 0), lean=0.0, clipn='m_sit_chair_breathe_01', reach=None, extra=None, lookw=.85):
    L = [(clipn, 40 + t * 30, 1.0)]
    if extra and extra[2] > 0: L.append(extra)
    if p is rman: p.stand(-.95, .33, .16); p.up = .03
    go = lambda q: p.pose(L, look=look, lookw=lookw, nod=nod, lean=(lean, .012 * S(t * 1.7)), reach=q, feet=.016 if p is expert else 0.0); go(reach); face(p, seq, t, ph, g, bl)
    if p is rman: lap(p, go)
TVP = (0, -3.17, 1.42)
def s_wait_tv(t, u, a, b):   # over the real expert's shoulder: a stranger is being him
    tvframe(t); shoot_cam((.62 - .16 * u, 1.42 - .25 * u, 1.36), (-.06, -1.6, 1.20), 36 + 4 * u, (0, -3.1, 1.4), 7, t); seated(expert, t, [(-1, 'puzzled')], TVP, nod=(0, 0, .12 * S(t * 1.8)), lean=.10 + .16 * ease(a + .5, b, t))
def s_wait_face(t, u, a, b):
    tvframe(t); w = W('meanwhile', 'stranger'); shoot_cam((.34 - .14 * u, -1.75 + .30 * u, 1.18), (-.03, .0, 1.10 - .02 * u), 58 + 4 * u, (-.05, -.05, 1.18), 2.6, t)
    seated(expert, t, [(-1, 'neutral'), (a + .15, 'puzzled'), (w, {'alarm': .9, 'notme': .35}), (last('meanwhile') - .1, 'cross')], TVP, None, (.18 * S(t * 3) * (1 - ease(w, w + .2, t)), 0), (a + .1, w - .08, w + .7), (-.05 * bump(t, w, .5), 0, .10 * ease(a + .1, a + .5, t) - .16 * ease(w + .2, w + .7, t)), .05 + .22 * ease(w - .1, w + .5, t), extra=('m_sit_chair_idle_nervous_01', 100 + t * 30, .6))
def s_notme(t, u, a, b):
    tvframe(t); T = first('notme'); w = W('notme', "that's"); shoot_cam((-.16 + .05 * u, -1.62 + .12 * u, 1.17), (-.03, -.04, 1.10), 58, (-.03, -.12, 1.17), 2.8, t); k = ease(w - .25, w + .08, t)
    seated(expert, t, [(-1, 'cross'), (T, {'alarm': .7, 'notme': .8}), (w - .05, 'notme'), (last('notme') + .1, 'cross')], TVP, 'notme', (0, 0), (T - .02, w - .15, last('notme') + .12), (.12 * bump(t, T, .3) + .12 * bump(t, W('notme', 'not'), .3), .07 * S(t * 9) * k, 0), .22 + .06 * k, reach={'R': ((-.24, -.56, 1.13 + .03 * S(t * 11) * k), k, k)}, extra=('m_sit_chair_idle_nervous_01', 100 + t * 30, .4))
def s_mystery(t, u, a, b):   # high over the desk: she carries on, he carries on
    shoot_cam((1.9 - .55 * u, -3.3 + .15 * u, 2.45 - .15 * u), (.0, -.35, 1.0), 40, (0, -.2, 1.2), 5, t); him(t, [(-1, 'smile')], ATHER, nod=(.12 * S(t * 6), 0, .05 * S(t * 3)), gest=('m_sit_table_gestic_shrug_01', 10 + (t - a) * 36, .95)); she(t, [(-1, 'smile')], ATHIM, nod=(.12 * S(t * 5 + 1), 0, 0), lean=.05, gest=('f_sit_table_gestic_shrug_02', 20 + (t - a) * 30, .7))
LAP = dict(up=.076, side=-.016, along=.70, tip=.12, hand=(-.052, -.020, .046))
def lap_pose(p):
    """his CV lies across both thighs: its place comes from the legs, so it cannot float"""
    a, b = (p.at(f'{S} Thigh').lerp(p.at(f'{S} Calf'), LAP['along']) for S in 'LR'); y = ((p.at('L Thigh') - p.at('L Calf')).normalized() + (p.at('R Thigh') - p.at('R Calf')).normalized()).normalized(); x = a - b; x = (x - y * x.dot(y)).normalized(); n = x.cross(y)
    if n.z < 0: n = -n
    return Matrix.Translation((a + b) / 2 + n * LAP['up'] + x * LAP['side']) @ Matrix((y.cross(n), y, n)).transposed().to_4x4() @ Matrix.Rotation(LAP['tip'], 4, 'X')   # the knees are lower than the hips
def lap(p, again):
    """put the CV down, then pose him once more with his right hand resting on it"""
    m = lap_pose(p); again({'R': (m @ Vector(LAP['hand']), 1.0)}); lapcv.matrix_world = m
def rec(who):
    for o in (rman, clerk, prod, *phones):
        h = o not in who
        for x in (o.me, *[q[0] for q in o.held], *([o.phone] if o in phones else [])): 
            for y in (x, *x.children): y.hide_render = h
    for y in lapcv.children: y.hide_render = rman not in who
def s_guy1(t, u, a, b):   # him in reception, before it all
    rec([rman]); rman.stand(-.95, .33, .16); w = W('yousee', 'men'); shoot_cam((-.44 - .10 * u, -1.55 + .10 * u, 1.16), (-.93, .15, 1.04), 50, (-.93, .05, 1.2), 2.6, t)
    seated(rman, t, [(-1, 'neutral'), (a + .1, 'polite')], mix((-.7, -2.0, .8), (-.45, -1.7, 1.2), ease(a + .1, a + .45, t)), None, (0, 0), (a + .15, w), (.08 * bump(t, w, .4), 0, .07 * S(t * 2)), .04 * S(t * 1.6), extra=('m_sit_chair_idle_nervous_01', 200 + t * 30, .5))
def s_guy2(t, u, a, b):
    tvframe(3.0); shoot_cam((.30 - .10 * u, -1.60 + .10 * u, 1.18), (-.04, .0, 1.08), 54, (-.05, 0, 1.18), 2.6, t); k = ease(a + .1, a + .45, t)
    seated(expert, t, [(-1, 'neutral'), (a + .15, 'polite')], mix((.3, -1.2, .4), (.2, -1.9, 1.2), k), None, (0, 0), (a + .15, a + .9), (.10 * bump(t, a + .45, .4), 0, .06 * S(t * 2)), .10 - .08 * k, extra=('m_sit_chair_idle_nervous_01', 400 + t * 30, .6))
def run_in(t, a, stop):
    """the producer: runs in from the doors, brakes beside the man's chair. Position comes from the motion capture, so the feet do not slide"""
    r, s = 'xy:m_run_slow_01', 'xy:m_run_stop'; R, Q = clip(r), clip(s); n = R['n'] - 1; d = -R['hip'][-1].y; f = (t - stop) * 30   # frame counted from the moment he starts to brake
    if f < 0: c = f / n; k = math.floor(c); return [(r, (c - k) * n, 1.0)], -d * k * 1.0, f
    return [(s, min(f, Q['n'] - 1.01), 1.0)], 0.0, f
def s_producer(t, u, a, b):
    rec([rman, clerk, prod]); clerk.stand(1.75, 2.42, .12); w = W('yousee', 'find'); STOP = a + .95; L, back, f = run_in(t, a, STOP); yw = -math.pi / 2 - .10; q0 = Vector((1.36, -.32, 0)) + Matrix.Rotation(yw, 3, 'Z') @ Vector((0, back, 0)); prod.stand(q0.x, q0.y, yw)
    L.append(('m_idle_breathe_01', t * 30, 0)); shoot_cam((-1.95 + .15 * u, -2.75 + .10 * u, 1.55), mix((1.9, .35, 1.12), (.28, .76, 1.06), ease(a + .35, a + 1.7, t)), 30, (.6, .6, 1.2), 5.6, t)
    look = mix((1.75, 2.4, 1.5), (-.9, .1, 1.2), ease(w - .1, w + .3, t)); prod.pose(L, look=look, lookw=.6 * ease(a + .2, a + .5, t)); face(prod, [(-1, 'rush')], t, None, (0, 0), (a + .5, w))
    k = ease(w - .45, w, t); clerk.pose([('f_idle_breathe_01', t * 30, 1.0)], look=mix((1.4, -.6, 1.5), (-.9, .1, 1.2), k * .8), lookw=.8, nod=(.08 * bump(t, w + .1, .4), 0, 0), lean=(.06 * k, 0), reach={"R": ((1.22, 1.98, 1.42), k, k)}); face(clerk, [(-1, 'polite'), (w - .3, 'ask')], t, None, (0, 0), (a + .4, w + .2))
    seated(rman, t, [(-1, 'neutral'), (w, 'puzzled')], mix((-.7, -1.4, .7), (1.2, -.5, 1.5), ease(a + .5, a + .9, t)), None, (0, 0), (a + .6,), (0, 0, .05 * S(t * 2)))
def lean_prod(t, k):
    prod.stand(-.02, -.56, -math.pi / 2 - .62); return [('m_gestic_talk_excited_01', 60 + t * 34, 1.0)]
def s_areyou(t, u, a, b):
    rec([rman, prod]); T = first('areyou'); w = W('areyou', 'five'); shoot_cam((-1.52 + .10 * u, .02 - .05 * u, 1.36), (-.12, -.50, 1.47), 45 + 3 * u, (-.05, -.55, 1.55), 2.8, t); L = lean_prod(t, 1)
    prod.pose(L, look=(-1.02, .02, 1.24), lookw=.95, nod=(.14 * bump(t, W('areyou', 'guy'), .35) + .14 * bump(t, w, .3) + .1 * bump(t, W('areyou', 'minutes'), .3), .05 * S(t * 6), .05 * S(t * 3)), lean=(.22 + .05 * S(t * 3), 0)); face(prod, [(-1, 'rush'), (W('areyou', "we're") - .1, {'alarm': .5, 'rush': .8})], t, 'prod', (0, 0), (T + .05, W('areyou', "we're") - .1, last('areyou') - .5))
    seated(rman, t, [(-1, 'puzzled')], (.0, -.55, 1.56), None)
def s_iam(t, u, a, b):
    rec([rman, prod]); T = W('areyou', 'yes'); shoot_cam((-.28 - .06 * u, -1.22 + .06 * u, 1.30), (-.90, .10, 1.13), 60, (-.92, .02, 1.22), 2.2, t); L = lean_prod(t, 1); prod.pose(L, look=(-1, 0, 1.2), lookw=.9, lean=(.18, 0)); face(prod, [(-1, 'rush')], t)
    seated(rman, t, [(-1, 'puzzled'), (T - .12, 'polite'), (last('areyou') + .02, 'smile')], (.0, -.62, 1.56), 'iam', (0, 0), (T - .1, last('areyou') + .1), (.17 * bump(t, T, .38) + .12 * bump(t, W('areyou', 'guy', 1), .35), 0, .08 * ease(T, T + .4, t)), .07 * ease(T - .1, T + .3, t), extra=('m_sit_chair_idle_nervous_01', 200 + t * 30, .4))
PUSH = (.045, .085, .776)   # his wrist over the page, so that the fingers lie on it while it slides
def s_strange(t, u, a, b):   # he slides his CV across to the newsreader
    w = W('strange', 'was'); k = ease(w - .15, w + .75, t); shoot_cam((-.08 + .16 * u, -2.62 + .12 * u, 1.72), (0, -.30, 1.02), 31 + 1.5 * u, (0, -.2, 1.2), 4.5, t); cv_at(.28 * k, .02 * k, .20 * k); GL.hide_render = True; pg = CV[0].location; r = ease(a, w - .2, t) * (1 - ease(w + .85, w + 1.25, t))
    him(t, [(-1, 'polite'), (w + .5, 'smile'), (W('strange', 'very'), 'puzzled')], mix((.0, -.9, .8), ATHER, ease(w + .2, w + .6, t)), None, (0, 0), (a + .2, w + .6, w + 1.4), (.14 * bump(t, w + .75, .4), 0, .08 * S(t * 2)), .10 * ease(a, w, t), reach={'L': ((pg.x + PUSH[0], pg.y + PUSH[1], PUSH[2] + .05 * math.sin(math.pi * r) * (r < 1)), r)}); q = ease(w + .5, w + .8, t)
    she(t, [(-1, 'neutral'), (w + .5, 'puzzled'), (W('strange', 'very') + .1, {'puzzled': .7, 'alarm': .4})], mix((-.1, -2.4, 1.35), (.05, -.75, .75), q * (1 - ease(w + 1.2, w + 1.5, t))) if t < w + 1.2 else mix((.05, -.75, .75), ATHIM, ease(w + 1.2, w + 1.5, t)), None, (0, 0), (w + .45, w + 1.3), (0, .06 * S(t * 3) * q, .10 * ease(w + 1.3, w + 1.6, t)), .06 * q, ('f_sit_table_gestic_shrug_02', 6 + (t - w) * 30, .8 * ease(w + 1.1, w + 1.5, t)))
def s_class(t, u, a, b):
    T = W('analogy', 'wrong'); w = W('analogy', "you're"); shoot_cam((.34 - .30 * u, -3.0 + .75 * ease(a, b, t), 1.38), (0, .1, 1.02), 40 + 4 * u, (0, -.2, 1.15), 4, t); cman.pose([('m_sit_table_breathe_01', 40 + t * 30, 1.0), ('m_sit_table_idle_look_around', 20 + (t - a) * 30, .5 * (1 - ease(w, w + .3, t)))], desk=.765, look=mix(mix((.1, -2.6, 1.3), (-1.0, .3, 1.1), ease(T, T + .3, t) - ease(T + .6, T + .9, t)), (.0, -2.6, 1.3), ease(w - .2, w + .1, t)), lookw=.8, lean=(-.06 * ease(w, w + .3, t), .01 * S(t * 2)), feet=0.0)
    face(cman, [(-1, 'polite'), (T, 'puzzled'), (w + .05, 'alarm'), (last('analogy') + .02, 'gulp')], t, None, (0, 0), (a + .3, T + .5, w, last('analogy')))
    for i, p in enumerate(kids):
        k = ease(T + .12 * i, T + .12 * i + .35, t); p.hipk = .93; p.pose([('m_sit_table_breathe_01' if i % 2 == 0 else 'f_sit_table_breathe_01', 70 * i + t * 30, 1.0)], look=mix((.3 * p.pos.x, -2.8, .95), (0, -.1, 1.2), k), lookw=.9, nod=(.05 * S(t * 3 + i), 0, .12 * S(i * 2) * k), lean=(.05 + .04 * S(t * 2 + i), 0), reach={'R': ((p.pos.x - .20, p.pos.y - .12, 1.34 + .03 * S(t * 9 + i)), (rk := ease(w - .05 + .12 * i, w + .3 + .12 * i, t)), rk)} if i in (0, 3) else None, feet=0.0); face(p, [(-1, 'neutral'), (T + .12 * i, 'puzzled'), (w + .1 * i, 'smile')], t, None, (0, 0), (a + .3 * i, T + .1 * i, w + .3 + .13 * i))
# the phone lies in the palm: fingers round its right edge, thumb base on its left. Per person: size, then where its middle is in the hand's own axes
# (towards the knuckles, little finger to index, out of the palm) and its tilt: fitted to the hand's real mesh so that it touches without cutting in
GRIPS = [((.066, .140), (.066, .045, .026), .35), ((.070, .146), (.0595, .0551, .024), .35), ((.058, .122), (.0456, .047, .0188), .35)]
def grip_phone(p, i):
    (w, h), at, ti = GRIPS[i]; g = lambda n: p.at('R ' + n); o, f1, f4 = g('Hand'), g('Finger1'), g('Finger4'); up = (f1 - f4).normalized(); ac = (f1 + f4) / 2 - o; ac = (ac - up * ac.dot(up)).normalized(); n = up.cross(ac)
    z = ac * -math.sin(ti) + n * math.cos(ti); x = up.cross(z); p.phone.matrix_world = Matrix.Translation(o + ac * at[0] + up * at[1] + n * at[2]) @ Matrix((x, up, z)).transposed().to_4x4() @ Matrix.Diagonal((w / .072, h / .148, 1, 1))
def s_phones(t, u, a, b):
    rec(phones); shoot_cam((-.30 + 1.25 * u, -2.30, 1.42), (.28 + .72 * u, -.15, 1.22), 44, (.3 + .7 * u, -.25, 1.4), 3.2, t)
    for i, p in enumerate(phones):
        p.pose([(('f' if i == 0 else 'm') + '_cell_phone_textmessage', 100 + 170 * i + t * 30, 1.0)], nod=(.05 * S(t * 2.4 + i), 0, .04 * S(t * 1.7 + 2 * i))); grip_phone(p, i)
        face(p, [(-1, 'neutral'), (a + .3 + .5 * i, 'smile'), (a + 1.6 + .4 * i, 'polite')], t, None, (.2 * S(t * 3 + i), -.3), (a + .4 * i, a + 1.3 + .3 * i))
def s_nojob(t, u, a, b):   # back at the desk with his CV, she shakes her head
    rec([rman, clerk]); w = W('payoff', 'job'); n = W('payoff', "didn't"); rman.stand(1.75, .95, math.pi - .10); rman.up = 0.0; clerk.stand(1.70, 2.20, .10); shoot_cam((2.58 - .06 * u, 2.92 - .04 * u, 1.68), (1.42 + .03 * u, 1.26, 1.43), 29 + 5 * u, (1.75, 1.0, 1.62), 3.2, t)
    rman.pose([('m_idle_breathe_01', t * 30, 1.0)], look=mix((1.75, 2.35, 1.55), (1.7, 1.75, 1.0), ease(w - .05, w + .4, t)), lookw=.9, nod=(.10 * bump(t, a + .1, .4), 0, .10 * ease(n, n + .5, t)), lean=(.03 + .10 * ease(w, w + .5, t), 0)); lapcv.location = (1.62, 1.62, 1.118); lapcv.rotation_euler = (0, 0, math.pi + .15)
    face(rman, [(-1, 'smile'), (n - .05, 'puzzled'), (w - .1, 'sad')], t, None, (0, -.25 * ease(w, w + .3, t)), (a + .3, n + .05, w + .25)); clerk.pose([('f_idle_breathe_01', t * 30, 1.0)], look=(1.62, 1.0, 1.6), lookw=.9, nod=(0, .34 * S((t - n) * 11) * ease(n - .2, n, t) * (1 - ease(w + .3, w + .6, t)), 0)); face(clerk, [(-1, 'sad')], t)
def s_question(t, u, a, b):
    T = first('question'); w = W('question', 'kept'); shoot_cam((-.36 + .06 * u, -1.52 + .14 * u, 1.31), (-.565, -.26, 1.22), 60 + 5 * u, HM, 2.0, t); m = ease(w - .1, w + .25, t)
    him(t, [(-1, 'gulp'), (T + .1, {'puzzled': 1}), (w, 'brave'), (last('question') + .05, 'smile')], (-.32, -2.4, 1.32), None, (.45 * (ease(T + .5, T + .6, t) - ease(T + .95, T + 1.05, t)), 0), (T + .15, w - .05, last('question') + .1, last('question') + .55), (.08 * bump(t, T, .4) + .12 * bump(t, last('question'), .4), 0, .13 * ease(T, T + .4, t) - .20 * m), .06 * m, ('m_sit_table_gestic_shrug_02', 4 + (t - w) * 30, .9 * m)); she(t, [(-1, 'polite')], ATHIM)
# ---------------------------------------------------------------- the edit: (start, place, shot)
e = lambda b, d=.06: first(b) - d
CUTS = [(0, 'studio', None), (e('ask', .10), 'studio', s_ask), (last('ask') + .06, 'studio', None), (last('answer') + .30, 'studio', s_noidea), (W('noidea', 'he', 1) - .06, 'studio', s_office), (e('polite'), 'studio', s_cameras), (W('polite', "he's") - .06, 'studio', s_polite), (e('ask2', .10), 'studio', s_ask2), (e('answer2', .12), 'studio', s_ans2),
        (e('meanwhile'), 'waiting', s_wait_tv), (W('meanwhile', 'watching') - .06, 'waiting', s_wait_face), (e('notme', .10), 'waiting', s_notme), (e('mystery'), 'studio', s_mystery), (e('yousee'), 'reception', s_guy1), (W('yousee', 'were') - .02, 'waiting', s_guy2), (W('yousee', 'and') - .08, 'reception', s_producer), (e('areyou', .10), 'reception', s_areyou), (W('areyou', 'yes') - .12, 'reception', s_iam),
        (e('strange'), 'studio', s_strange), (e('analogy'), 'classroom', s_class), (e('payoff'), 'reception', s_phones), (W('payoff', 'but') - .06, 'reception', s_nojob), (e('question'), 'studio', s_question)]
DUR = TL['duration']; REUSED = [(0, CUTS[1][0]), (CUTS[2][0], CUTS[3][0])]
import glob as _g
TV = [image(p, 'sRGB') for p in sorted(_g.glob(HERE + '/tv/tv_*.jpg'))]
def state(t):
    i = max(k for k, c in enumerate(CUTS) if t >= c[0] - 1e-6); a, pl, f = CUTS[i]; b = CUTS[i + 1][0] if i + 1 < len(CUTS) else DUR
    if not f: return False
    show(pl); cv_at(); f(t, (t - a) / (b - a), a, b); bpy.context.view_layer.update(); return True
def setup(scale, spp):
    r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 4; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
    c.use_light_tree = False; c.seed = 7; r.use_persistent_data = True; r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, scale; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .25; r.image_settings.file_format = 'PNG'; r.fps = 30
def shoot(t, path):
    a = time.time()
    if not state(t): return print(path, 'reused from the clip', flush=True)
    sc.render.filepath = path; bpy.ops.render.render(write_still=True); print(f'{path} {time.time() - a:.1f}s', flush=True)
if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'stills': setup(int(sys.argv[4]) if len(sys.argv) > 4 else 40, int(sys.argv[5]) if len(sys.argv) > 5 else 16); [shoot(float(t), f'{sys.argv[3]}/s_{t}.png') for t in sys.argv[2].split(',')]
    elif mode == 'dur': print(DUR)
    elif mode == 'shots': [print(round(a, 2), p, f.__name__ if f else 'clip') for a, p, f in CUTS]
    elif mode == 'tv':   # what the waiting room's television shows: him, talking, filmed wide
        setup(100, 12); sc.render.resolution_x, sc.render.resolution_y = 480, 270; sc.render.image_settings.file_format = 'JPEG'; os.makedirs(HERE + '/tv', exist_ok=True); T = first('answer2') - .1; show('studio')
        for k in range(int((CUTS[9][0] - T) * 15)):
            t = T + k / 15; state(t); shoot_cam((-.10, -1.9, 1.36), (-.52, -.2, 1.20), 62, HM, 2.8, t); sc.render.filepath = f'{HERE}/tv/tv_{k:03d}.jpg'; bpy.ops.render.render(write_still=True)
    elif mode == 'hold':   # props held, resting or fixed; feet on the floor (prototypes/real-person-test/hold.py)
        import hold; setup(100, 1); sit = {p: True for p in (man, her, expert, cman, *kids)}; sit[rman] = lambda t: t < first('payoff')
        sys.exit(hold.run(sc, state, [man, her, rman, clerk, prod, *phones, expert, cman, *kids], DUR, [c[0] for c in CUTS], sit, times=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else None, film=__file__))
    elif mode == 'where': [(state(float(t)), print(t, [(p.name, tuple(round(v, 2) for v in p.head), p.me.hide_render) for p in (rman, clerk, prod)])) for t in sys.argv[2].split(',')]
    else: setup(int(sys.argv[5]) if len(sys.argv) > 5 else 100, int(sys.argv[6]) if len(sys.argv) > 6 else 48); [shoot(f / 30, f'{sys.argv[4]}/f_{f:04d}.png') for f in range(int(sys.argv[2]), min(int(sys.argv[3]), int(DUR * 30) + 1), int(os.environ.get('STEP', 1))) if not os.path.exists(f'{sys.argv[4]}/f_{f:04d}.png')]
