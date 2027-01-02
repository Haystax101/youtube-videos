"""wagon2020 (episode dark/033): the artist's small red pull-handcart with 99 phones, a prop to put in berlin_bridge2020 / office2020.
Classic German 'Bollerwagen': red slatted wooden tub on a steel frame, four air-tyre wheels with grey rims, a drawbar handle with a T grip.
Inside: 98 phones standing in 14 rows of 7 on stepped grey foam (each row a little higher than the one behind it), leaning back 50 degrees
so their screens face up and to the REAR (-x); the 99th phone lies flat on top of the front foam, screen up. Phone cases in mixed colours.
All phone screens are ONE plain mesh, glow_scrw_glowphones, with its own UVs (a 10 x 10 cell atlas, see NOTES.md) so the page can paint
99 map screens onto it with one texture. No brands or logos anywhere.

  /tmp/bpyv/bin/python wagon2020.py -- preview /tmp/wg.png side,rear,front,top 35 10
  /tmp/bpyv/bin/python wagon2020.py -- bake /tmp/bk_wag 1024 512 22 ; python3 pack.py /tmp/bk_wag sets/wagon2020

Axes (three.js, as loadBakedSet returns them): origin on the ground under the middle of the tub, the cart travels toward +x (handle in front
at +x, screens face -x and up), y up, z across (three z = -blender y). Nodes (pivots2015.js): atlas_body (static, the whole cart and load),
wheels atlas_wFL / wFR / wRL / wRR (spin: turn(distance / 0.15) rolls FORWARD toward +x), atlas_handle (drawbar: turn(+a) LOWERS the grip,
turn(-a) raises it; baked raised 35 deg in the pulling pose, grip at about (1.36, 0.80, 0)). Baked with berlin_bridge2020's winter sun.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bset_cloud
from bset import *
import bake2015 as B, bset
reset(); S = Set(); r = random.Random(99); pi = math.pi
mark = B.marker(S); MARKS = B.MARKS

RED = mat('wred', '#c0271f', wear='#e8a08a', wearamt=.35, var=.06, grime=.35); REDD = mat('wredd', '#8e1c16', wear='#d07a66', wearamt=.3, var=.06, grime=.35)
STEEL = mat('steel', '#6e767e', wear='#c0c8d0', wearamt=.4, var=.06); GALV = mat('galvw', '#a8b0b6', wear='#e0e4e8', wearamt=.3, var=.05)
TYRE = mat('tyre', '#1b1c1f', var=.12, grime=.2); RIM = mat('rimw', '#c8ccd0', wear='#f0f2f4', wearamt=.3, var=.04, grime=.3); GRIP = mat('gripw', '#1e1f22', var=.1)
FOAM = mat('clfoam', '#5a5e66', 'cloth', var=.1, grime=.25); FOAMD = mat('clfoamd', '#44474e', 'cloth', var=.1, grime=.3)
CASE = [mat('case%d' % i, c, var=.05, grime=.15) for i, c in enumerate(('#18191d', '#1f2024', '#2b2d33', '#d8d4cc', '#3a5a9a', '#c84a6a', '#2a8a7a', '#e0b030', '#6a4a9a', '#9aa2aa'))]
BEZEL = mat('bezel', '#0e0f12', 'flat', grime=0); SCRW = mat('scrw', '#bcd2c6', 'flat', grime=0)
PAVE = mat('pave', '#8a8884', 'concrete', var=.12, grime=.3)
WR, WW = .15, .065            # wheel radius, tyre width
AX, AY = .42, .35             # axle half-spacing along x, wheel centre across (blender y)
TL, TW, TH, TZ = 1.16, .62, .26, .33   # tub outer length, width, side height, floor height

def wheel():
    S.lathe([(.0, -WW / 2), (WR - .03, -WW / 2), (WR - .012, -WW / 2 + .005), (WR, -WW / 4), (WR, WW / 4), (WR - .012, WW / 2 - .005), (WR - .03, WW / 2), (0, WW / 2)], (0, 0, 0), TYRE, 28, rot=(pi / 2, 0, 0))
    for k in range(14):
        a = k * math.tau / 14; S.box((.012, WW + .004, .008), ((WR - .002) * math.cos(a), 0, (WR - .002) * math.sin(a)), TYRE, bev=0, seg=1, rot=(0, -a, 0))   # tread blocks
    for sy in (-1, 1): S.cyl(WR - .045, .012, (0, sy * (WW / 2 - .002), 0), RIM, 'y', 24, bev=.004)
    for sy in (-1, 1):
        S.cyl(.03, .02, (0, sy * (WW / 2 + .006), 0), GALV, 'y', 14, bev=.004)
        S.dots([(.055 * math.cos(k * math.tau / 5), sy * (WW / 2 + .004), .055 * math.sin(k * math.tau / 5)) for k in range(5)], .008, STEEL, '-y' if sy < 0 else 'z')
    S.cyl(.008, .02, (.07, -WW / 2 - .005, .07), STEEL, 'y', 6, bev=0)   # valve: shows the wheel turning

# =============================================================== BODY (static node)
S.group('body')
# steel frame, axles and the turning plate for the front axle
for sy in (-1, 1): S.box((TL - .1, .035, .035), (0, sy * .22, TZ - .04), STEEL, bev=.006)
for x in (-AX, AX):
    S.cyl(.013, 2 * AY - WW, (x, 0, WR), GALV, 'y', 10, bev=0)
    for sy in (-1, 1): S.pipe([(x, sy * .22, TZ - .055), (x, sy * .25, WR + .04), (x, sy * .27, WR)], .012, STEEL, fil=.03, seg=6)
S.cyl(.11, .02, (AX, 0, TZ - .065), STEEL, seg=18, bev=.004); S.box((.08, .5, .03), (AX, 0, WR + .03), STEEL, bev=.006)
S.box((.06, .06, .03), (AX + .07, 0, WR + .03), STEEL, bev=.01)    # drawbar fork on the front axle
# tub: floor, slatted sides with rounded top rails, corner posts, rivets
S.box((TL, TW, .03), (0, 0, TZ + .015), REDD, bev=.006)
for sy in (-1, 1):
    with S.at(0, sy * (TW / 2 - .012), TZ):
        for q in range(3): S.box((TL - .02, .024, .07), (0, 0, .045 + q * .085), RED, bev=.008)
        S.cyl(.016, TL, (0, 0, TH + .015), RED, 'x', 10, bev=.004)
        S.dots([(x, -sy * .013, .07 + q * .085) for x in (-.5, -.17, .17, .5) for q in range(3)], .006, STEEL, '-y' if sy > 0 else 'z')
for sx in (-1, 1):
    with S.at(sx * (TL / 2 - .012), 0, TZ):
        for q in range(3): S.box((.024, TW - .04, .07), (0, 0, .045 + q * .085), RED, bev=.008)
        S.cyl(.016, TW, (0, 0, TH + .015), RED, 'y', 10, bev=.004)
    for sy in (-1, 1): S.box((.04, .04, TH + .04), (sx * (TL / 2 - .015), sy * (TW / 2 - .015), TZ + TH / 2), REDD, bev=.01)
# stepped foam: 14 rows, each .014 higher than the one behind; phones lean back 50 deg (screens to -x and up)
NR, NC, PW, PH, PT = 14, 7, .071, .145, .009
DX = (TL - .1) / NR; X0 = -TL / 2 + .05 + DX / 2; YS = [(-(NC - 1) / 2 + j) * (PW + .006) for j in range(NC)]
TILT = math.radians(50)
S.group('body')
for i in range(NR):
    S.box((DX + .002, TW - .05, .07 + i * .014), (X0 + i * DX, 0, TZ + .03 + (.07 + i * .014) / 2), FOAM if i % 2 else FOAMD, bev=.006)
QUADS = []
def phone(x, y, z, tilt, rz=0, k=0):
    """phone base centre (x, y, z); tilt about +y (0 = upright, screen facing -x)"""
    with S.at(x, y, z, ry=tilt, rz=rz):
        S.box((PT, PW, PH), (PT / 2, 0, PH / 2), CASE[k % len(CASE)], bev=.004)
        S.box((.002, PW - .006, PH - .006), (-.0005, 0, PH / 2), BEZEL, bev=0, seg=1)
        S.cyl(.007, .003, (PT + .001, PW / 2 - .016, PH - .018), BEZEL, 'x', 8, bev=0)           # camera bump on the back
        S.group('glowphones'); w, h, m = PW - .012, PH - .02, PH / 2
        S.add([(-.0022, w / 2, m - h / 2), (-.0022, -w / 2, m - h / 2), (-.0022, -w / 2, m + h / 2), (-.0022, w / 2, m + h / 2)], [[0, 1, 2, 3]], SCRW)
        QUADS.append(1); S.group('body')
n = 0
for i in range(NR):
    top = TZ + .03 + .07 + i * .014 - .012
    for j in range(NC):
        phone(X0 + i * DX - .01, YS[j], top, TILT + r.uniform(-.05, .05), r.uniform(-.04, .04), r.randrange(40)); n += 1
with S.at(X0 + (NR - 1) * DX - .02, -.05, TZ + .03 + .07 + (NR - 1) * .014 + .06):
    phone(0, 0, 0, pi / 2, .35, 3); n += 1                 # the 99th lies on top, screen up
S.pipe([(TL / 2 + .03, .2, TZ + TH - .1), (TL / 2 + .012, .2, TZ + TH + .02), (TL / 2 - .04, .22, TZ + TH + .02), (TL / 2 - .12, .24, TZ + TH - .04), (TL / 2 - .25, .25, TZ + TH - .06)], .004, mat('cable', '#e8e8e4', var=.04), fil=.04, seg=5)  # a charging cable over the front rail
print('PHONES', n)
# =============================================================== WHEELS (spinning nodes, built in place)
WHEELS = {'wFR': (AX, -AY), 'wFL': (AX, AY), 'wRR': (-AX, -AY), 'wRL': (-AX, AY)}   # R = three +z (right of the direction of travel)
for k, (x, y) in WHEELS.items():
    S.group(k)
    with S.at(x, y, WR): wheel()
# =============================================================== HANDLE (drawbar on the front axle)
HX, HZ, HA, HL = AX + .09, WR + .03, math.radians(35), .98
S.group('handle')
with S.at(HX, 0, HZ, ry=-HA):
    S.cyl(.016, .06, (0, 0, 0), GALV, 'y', 10, bev=.003)
    for sy in (-1, 1): S.box((.12, .008, .04), (.05, sy * .02, 0), STEEL, bev=.004)
    S.cyl(.014, HL, (HL / 2 + .04, 0, 0), RED, 'x', 10, bev=.004)
    S.cyl(.02, .06, (.09, 0, 0), STEEL, 'x', 10, bev=.004)
    with S.at(HL + .06, 0, 0, ry=HA):
        S.cyl(.016, .3, (0, 0, 0), STEEL, 'y', 10, bev=.004); S.cyl(.021, .22, (0, 0, 0), GRIP, 'y', 14, bev=.008)
GRIPP = Vector((HX + (HL + .06) * math.cos(HA), 0, HZ + (HL + .06) * math.sin(HA)))
mark('grip', tuple(GRIPP), note='centre of the T grip (pulling pose, hands at z +-0.08 from here); turn(+a) on atlas_handle lowers it')
mark('screens_top', (0, 0, TZ + .3), note='middle of the phone load (screens face -x and up: normal about (-0.77, 0.64, 0))')
mark('tub', (0, 0, TZ + TH), note=f'tub rim: x {-TL/2:.2f}..{TL/2:.2f}, z {-TW/2:.2f}..{TW/2:.2f}, rim height {TZ+TH+.03:.2f}')
S.group('ctx'); S.box((8, 8, .1), (0, 0, -.05), PAVE, bev=0)

# one UV cell per phone screen, in the order they were added: cell col = i % 10, row = i // 10 (row 0 = top of the image)
_build = S.build
def build():
    O = _build(); me = O['glowphones'].data; uv = me.uv_layers[0]; uv.name = 'LM'
    assert len(me.polygons) == n, (len(me.polygons), n)
    for i, p in enumerate(me.polygons):
        c, rw = i % 10, i // 10; u0, u1 = (c + .04) / 10, (c + .96) / 10; v1, v0 = 1 - (rw + .03) / 10, 1 - (rw + .97) / 10
        for li, (u, v) in zip(p.loop_indices, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))): uv.data[li].uv = (u, v)
    return O
S.build = build

world('#aebccf', 1.0)
B.sun((-.8, .35, .3), 3.6, '#ffe4c4', 1.2)
VIEWS = {'side': ((-.6, -3.2, 1.0), (0, 0, .4), 2.2), 'rear': ((-2.6, -1.4, 1.3), (0, 0, .4), 2.0), 'front': ((2.8, -1.6, .9), (.3, 0, .45), 2.4),
         'top': ((-1.2, -.6, 2.2), (0, 0, .45), 1.6), 'wheel': ((.42, -1.2, .3), (.42, -.35, .15), .6)}
ATLAS = {'body': ['body'], 'handle': ['handle'], **{k: [k] for k in WHEELS}}
KS = {'body': 1.0, 'handle': .25, **{k: .2 for k in WHEELS}}
PIV = {'body': B.frame((0, 0, 0), (0, -1, 0), (0, 0, 1)), 'handle': B.frame((HX, 0, HZ), (0, 1, 0), (0, 0, 1)),
       **{k: B.frame((x, y, WR), (0, 1, 0), (0, 0, 1)) for k, (x, y) in WHEELS.items()}}
def ring(rad, zs): return [(rad * math.cos(a), rad * math.sin(a), z) for a in [k * math.tau / 12 for k in range(12)] for z in zs]
EYES = ring(3.0, (.25, .9, 1.8)) + ring(1.6, (.5, 1.4)) + [(0, 0, 3), (-1, 0, 2.5), (1, 0, 2.5)]
for m_ in MARKS: print(m_)
B.install(KS, PIV, CULL=('body',))
bset.main(S, VIEWS, 'wagon2020', ATLAS, EYES)
