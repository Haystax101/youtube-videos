"""berlin2020: shared street kit for the 2020 Berlin sets (episode dark/033: berlin_bridge2020.py, office2020.py, cityflat2020.py).

Import AFTER reset() and after `S = Set()` (materials are made at import):  import berlin2020 as K;  K.use(S)
Everything is modelled in a local frame you set with `with S.at(...)`; Blender axes (x right, y depth, z up).
  K.building(w, upper_floors, col, d, seed, ...)   Berlin Altbau / Neubau block: facade on local y 0 facing -y, x -w/2..w/2, base z 0
  K.tree(h, seed, depth)                           bare winter street tree (plane / lime), base at the origin
  K.bike(col, seed) / K.rack() / K.bollard() / K.lamp_old() / K.lamp_new() / K.bin() / K.bench() / K.planter() / K.car(col)
No real brands, logos or shop names: shop signs are generic words (CAFE, KIOSK, BAR...) or blank panels.
Colours are muted Berlin plaster (ochre, terracotta, sage, grey-blue, sand, lilac-grey), never white: white skies and walls wash out.
"""
import math, random
from bset import mat
pi = math.pi
S = None
def use(s):
    global S; S = s

FACC = ['#c48a52', '#b36a55', '#8ea392', '#cdb184', '#978aa6', '#7895aa', '#c29a70', '#a56f4a', '#cbbd9c', '#6f8f7e', '#b58f8a', '#9aa07a']
FAC = [mat('fac%d' % i, c, 'concrete', var=.07, grime=.35) for i, c in enumerate(FACC)]
def dk(h, f):
    h = h.lstrip('#'); return '#' + ''.join('%02x' % int(int(h[i:i + 2], 16) * f) for i in (0, 2, 4))
PLIN = [mat('plin%d' % i, dk(c, .78), 'concrete', var=.1, grime=.45) for i, c in enumerate(FACC)]
TRIM = [mat('trim%d' % i, dk(c, 1.12) if max(int(c[k:k + 2], 16) for k in (1, 3, 5)) < 220 else c, 'concrete', var=.05, grime=.3) for i, c in enumerate(FACC)]
FRAME = mat('wframe', '#e6e0d2', var=.04, grime=.3); FRAMED = mat('wframed', '#4a3a2e', 'wood', var=.08); FRAMEG = mat('wframeg', '#3e4a44', var=.06)
GL = [mat('glass%d' % i, c, 'flat', grime=0) for i, c in enumerate(('#27303c', '#34404e', '#4f6274', '#a2947c', '#6e8296', '#c7b48e'))]
ROOF = mat('roofs', '#4d535a', var=.08, grime=.35); ROOFR = mat('roofr', '#8a4a3a', var=.1, grime=.35); ZINC = mat('zinc', '#8c949b', wear='#c2c8cc', wearamt=.3, var=.06)
BRICK = mat('brick', '#9a4e38', 'concrete', var=.12, grime=.35); SHOPG = mat('shopg', '#1f262e', 'flat', grime=0); SHOPL = mat('shopl', '#d8c49a', 'flat', grime=0)
DOOR = mat('doorw', '#5a3a26', 'wood', wear='#8a6446', wearamt=.35, col2='#3a2416'); DOORG = mat('doorg', '#2e4a3e', wear='#6a8a7a', wearamt=.3)
AWN = [mat('clawn%d' % i, c, 'cloth', var=.08, grime=.25) for i, c in enumerate(('#2e6a5a', '#b23a2e', '#2a4a7a', '#c88a2a', '#5a3a6a'))]
SIGNB = [mat('signb%d' % i, c, var=.05, grime=.2) for i, c in enumerate(('#1e2a3a', '#7a2a22', '#2a4a3a', '#d8a84a'))]; SIGNT = mat('signt', '#efe6cc', 'flat', grime=0)
GRAF = [mat('graf%d' % i, c, 'flat', grime=.2) for i, c in enumerate(('#e0407a', '#38b0d8', '#f0c030', '#7ac040', '#f06a2a', '#2a2a30', '#c8c8d0'))]
IRON = mat('iron', '#2c3430', wear='#6a7a70', wearamt=.35, var=.06); IRONG = mat('irong', '#2f4a3c', wear='#6a8a74', wearamt=.35, var=.06)
BARK = mat('bark', '#4a443c', 'wood', var=.12, col2='#2e2a26'); BARKL = mat('barkl', '#6e6a5c', 'wood', var=.14, col2='#4a463c')
STEEL = mat('steel', '#8a929a', wear='#c8d0d6', wearamt=.35, var=.06); RUB = mat('rub', '#18191c', var=.1); BLK = mat('blk', '#202226', wear='#50545a', wearamt=.3, var=.06)
ORANGE = mat('orangebin', '#e0662a', wear='#f4a070', wearamt=.3, var=.05, grime=.3); LANT = mat('lant', '#d8d2b8', 'flat', grime=.1)
WOODB = mat('woodb', '#8a5a34', 'wood', wear='#c08a5a', wearamt=.3, col2='#5a3a20'); SOIL = mat('soil', '#3e3228', 'concrete', var=.15, grime=.2)
SHRUB = mat('shrub', '#3e5a34', var=.18, grime=.2); SHRUBB = mat('shrubb', '#5e4a36', var=.15, grime=.2); CONC = mat('concp', '#8c8a84', 'concrete', var=.1, grime=.4)
CARG = mat('cglass', '#1e2630', 'flat', grime=0); CLAMP = mat('clamp', '#e8e4d8', 'flat', grime=0); CTAIL = mat('ctail', '#a82a22', 'flat', grime=0); PLATE = mat('cplate', '#e8e6de', 'flat', grime=.1)

def building(w, fl, ci, d=13, fh=3.25, gf=4.2, seed=0, detail=2, shops=None, balc=None, roof='mansard', bay=None, end=None, style='alt', graffiti=None):
    """Berlin block in the current frame: facade plane y 0 facing -y, x -w/2..w/2, depth d into +y, base z 0.
    fl upper floors above a gf-high ground floor; ci palette index; detail 0 (far) .. 2 (near); shops: list of bay indexes with shop fronts;
    balc: bay indexes with balconies; end: 'L' / 'R' / 'LR' puts windows on the end walls too (corner buildings); style 'alt' (stucco
    surrounds, cornices) or 'neu' (plain 1960s-90s infill, flat roof)."""
    r = random.Random(seed); H = gf + fl * fh; F, P, T = FAC[ci % len(FAC)], PLIN[ci % len(FAC)], TRIM[ci % len(FAC)]
    bay = bay or (2.6 if style == 'alt' else 2.2); n = max(1, int(w / bay)); bw = w / n; xs = [-w / 2 + (i + .5) * bw for i in range(n)]
    S.box((w, d, H), (0, d / 2, H / 2), F, bev=0)
    S.box((w + .04, .12, gf), (0, -.04, gf / 2), P, bev=0)                                  # ground floor plinth
    if detail >= 1 and style == 'alt':
        for k in range(1, int(gf / .5)): S.box((w + .05, .02, .035), (0, -.105, k * .5), mat('groove', '#00000000'[:7] if False else dk(FACC[ci % len(FAC)], .55), 'flat', grime=0), bev=0, seg=1)
    if style == 'alt':
        S.box((w + .14, .3, .26), (0, -.1, gf + .02), T, bev=0)                                # ground floor cornice
        S.box((w + .34, .62, .34), (0, -.2, H - .12), T, bev=0); S.box((w + .2, .4, .16), (0, -.1, H - .36), T, bev=0)   # top cornice
        for k in range(1, fl): S.box((w + .06, .12, .14), (0, -.05, gf + k * fh - .02), T, bev=0)   # floor bands
    else:
        S.box((w + .1, .2, .3), (0, -.06, H + .1), STEEL if detail else F, bev=0)
    ww, wh = (1.15, 1.95) if style == 'alt' else (1.5, 1.45)
    gls = [0, 0, 1, 1, 1, 2, 4, 3, 5] if detail else [0, 1, 2, 4]
    for k in range(fl):
        z0 = gf + k * fh + (.85 if style == 'alt' else .95); zc = z0 + wh / 2
        for i, x in enumerate(xs):
            g = GL[r.choice(gls)]
            if detail == 0:
                S.box((ww, .05, wh), (x, -.025, zc), g, bev=0, seg=1); continue
            S.box((ww + .14, .05, wh + .12), (x, -.02, zc), FRAME if style == 'alt' else FRAMEG, bev=0, seg=1)
            S.box((ww, .07, wh), (x, -.03, zc), g, bev=0, seg=1)
            S.box((ww + .3, .16, .06), (x, -.08, z0 - .06), T, bev=0, seg=1)                     # sill
            if detail >= 2:
                S.box((.05, .08, wh), (x, -.04, zc), FRAME if style == 'alt' else FRAMEG, bev=0, seg=1)          # mullion
                S.box((ww, .08, .05), (x, -.04, z0 + wh * .72), FRAME if style == 'alt' else FRAMEG, bev=0, seg=1)  # transom (T window)
                if style == 'alt':
                    if k == 0: S.prism([(x - ww / 2 - .2, zc + wh / 2 + .12), (x + ww / 2 + .2, zc + wh / 2 + .12), (x, zc + wh / 2 + .55)], -.16, 0, T)   # pediment
                    else: S.box((ww + .3, .12, .16), (x, -.06, zc + wh / 2 + .16), T, bev=0, seg=1)                      # lintel
                    for sx in (-1, 1): S.box((.12, .06, wh + .1), (x + sx * (ww / 2 + .12), -.03, zc), T, bev=0, seg=1)      # surround
            if balc and i in balc and k < fl - 1 and k > 0 and detail >= 1:
                bz = gf + k * fh + .05
                S.box((bw * .8, 1.05, .16), (x, -.52, bz), CONC, bev=0)
                S.box((bw * .8, .03, .95), (x, -1.03, bz + .55), mat('clbal', '#2a3230', 'cloth', var=.05), bev=0, seg=1)
                S.box((bw * .8 + .04, .06, .05), (x, -1.03, bz + 1.03), IRON, bev=0, seg=1)
                for sx in (-1, 1): S.box((.03, 1.0, .95), (x + sx * bw * .4, -.52, bz + .55), mat('clbal', '#2a3230', 'cloth', var=.05), bev=0, seg=1)
                if detail >= 2 and r.random() < .5:
                    S.box((.5, .35, .3), (x + r.uniform(-.3, .3), -.5, bz + .23), mat('clbox%d' % (i % 3), ('#6a8a4a', '#a8502e', '#d8c8a0')[i % 3], 'cloth'), bev=.01)
    # ground floor: shop fronts or house entrance
    for i, x in enumerate(xs):
        if shops and i in shops:
            S.box((bw - .5, .06, gf - 1.5), (x, -.1, .2 + (gf - 1.5) / 2), SHOPG, bev=0, seg=1)
            S.box((bw - .3, .1, .08), (x, -.12, gf - 1.25), STEEL, bev=0, seg=1); S.box((.06, .1, gf - 1.5), (x + (bw - .5) / 2, -.12, .2 + (gf - 1.5) / 2), STEEL, bev=0, seg=1)
            if detail >= 1:
                for q in range(int(r.uniform(2, 5))): S.box((r.uniform(.2, .6), .02, r.uniform(.2, .8)), (x + r.uniform(-1, 1) * (bw / 2 - .6), -.14, r.uniform(.5, 1.6)), SHOPL if q % 2 else GL[3], bev=0, seg=1)   # goods / posters inside
                a = AWN[r.randrange(len(AWN))]
                S.box((bw - .2, 1.3, .05), (x, -.62, gf - .7), a, bev=0, rot=(-.32, 0, 0)); S.box((bw - .2, .03, .28), (x, -1.24, gf - 1.05), a, bev=0)
                t = r.choice(['CAFE', 'KIOSK', 'BAR', '', 'IMBISS', 'BLUMEN', '', 'FRISEUR'])
                sb = SIGNB[r.randrange(len(SIGNB))]; S.box((min(bw - .4, 2.6), .06, .42), (x, -.14, gf - .32), sb, bev=0)
                if t and detail >= 2: S.text(t, .28, (x, -.18, gf - .32), SIGNT, font='din', ext=.006)
        else:
            dw = 1.3 if i == n // 2 else 1.1
            S.box((dw + .3, .08, 2.9), (x, -.08, 1.45), T, bev=0, seg=1)
            S.box((dw, .1, 2.6), (x, -.1, 1.3), DOOR if (i + seed) % 2 else DOORG, bev=0, seg=1)
            if detail >= 2: S.box((dw - .3, .11, 1.0), (x, -.11, 1.8), GL[1], bev=0, seg=1); S.cyl(.03, .12, (x + dw / 2 - .15, -.16, 1.1), STEEL, 'y', 8, bev=0)
            if i != n // 2:
                S.box((dw, .1, 2.6), (x, -.1, 1.3), GL[0], bev=0, seg=1)       # low ground-floor window
                S.box((dw + .1, .12, .06), (x, -.12, .9), IRON, bev=0, seg=1)
    if (graffiti if graffiti is not None else detail >= 2 and r.random() < .75):
        for q in range(r.randint(2, 4)):
            x0 = r.uniform(-w / 2 + 1, w / 2 - 2); z0 = r.uniform(.4, 1.6); c = GRAF[r.randrange(len(GRAF))]; pts = []
            for j in range(7): pts.append((x0 + j * r.uniform(.12, .28), -.125, z0 + r.uniform(-.25, .35)))
            S.pipe(pts, r.uniform(.025, .05), c, fil=.08, seg=4, arc=3)
            if r.random() < .5: S.box((r.uniform(.6, 1.4), .01, r.uniform(.3, .7)), (x0 + .6, -.11, z0 + .1), GRAF[r.randrange(len(GRAF))], bev=0, seg=1)
    # end walls with windows (corner buildings)
    for side in (end or ''):
        sx = -1 if side == 'L' else 1
        m = max(1, int(d / bay))
        for k in range(fl):
            zc = gf + k * fh + .85 + wh / 2
            for j in range(m):
                y = (j + .5) * d / m
                S.box((.05, ww + .14, wh + .12), (sx * (w / 2 + .02), y, zc), FRAME if style == 'alt' else FRAMEG, bev=0, seg=1)
                S.box((.07, ww, wh), (sx * (w / 2 + .03), y, zc), GL[r.choice(gls)], bev=0, seg=1)
                if detail >= 2: S.box((.16, ww + .3, .06), (sx * (w / 2 + .08), y, zc - wh / 2 - .06), T, bev=0, seg=1)
        S.box((.12, d, gf), (sx * (w / 2 + .04), d / 2, gf / 2), P, bev=0)
    # roof
    if roof == 'mansard':
        S.box((w, d - .6, 2.8), (0, d / 2, H + 1.4), ROOF, bev=0, taper=.86)
        if detail >= 1:
            for i, x in enumerate(xs[::2] if detail < 2 else xs):
                with S.at(x, .62, H + .2):
                    S.box((1.0, 1.0, 1.5), (0, .4, .75), ZINC, bev=0); S.box((.7, .06, 1.0), (0, -.11, .7), GL[r.choice((0, 1, 4))], bev=0, seg=1)
                    S.box((1.15, 1.2, .12), (0, .35, 1.5), ROOF, bev=0, rot=(.2, 0, 0))
        for q in range(max(1, int(w / 7))):
            S.box((.7, .5, 1.8), (r.uniform(-w / 2 + 1, w / 2 - 1), d * r.uniform(.35, .7), H + 2.5), BRICK, bev=0)
    elif roof == 'flat':
        S.box((w + .1, d, .4), (0, d / 2, H + .2), F, bev=0)
        if detail >= 1:
            for q in range(2): S.box((r.uniform(1, 3), r.uniform(1, 3), 1.0), (r.uniform(-w / 3, w / 3), d * .6, H + .9), ZINC, bev=0)
    else:   # pitched, gable ends left/right
        S.prism([(-w / 2, H), (w / 2, H), (w / 2, H)], 0, d, ROOFR) if False else None
        a = math.atan2(3.0, d / 2)
        for sy in (-1, 1): S.box((w + .2, math.hypot(d / 2, 3.0) + .3, .2), (0, d / 2 + sy * d / 4, H + 1.5), ROOFR, bev=0, rot=(sy * -a, 0, 0))
        S.prism([(-w / 2 + .01, 0), (w / 2 - .01, 0), (0, 0)], 0, 0, ROOFR) if False else None
    if detail >= 1:
        S.cyl(.07, H - .2, (w / 2 - .25, -.12, H / 2), ZINC, seg=8, bev=0)                  # drainpipe
    return H

def tree(h=9.0, seed=0, depth=3, spread=1.0):
    """bare winter tree, base at the origin: trunk, forks, twigs (pipes)"""
    r = random.Random(seed); m = BARK if seed % 3 else BARKL
    def branch(p, d_, L, rad, lvl):
        q = (p[0] + d_[0] * L, p[1] + d_[1] * L, p[2] + d_[2] * L)
        mid = ((p[0] + q[0]) / 2 + r.uniform(-.08, .08) * L, (p[1] + q[1]) / 2 + r.uniform(-.08, .08) * L, (p[2] + q[2]) / 2)
        S.pipe([p, mid, q], rad, m, fil=L * .2, seg=6 if lvl < 2 else 4, arc=2)
        if lvl >= depth: return
        k = 3 if lvl < 2 else 2
        for j in range(k):
            a = r.uniform(0, math.tau) if lvl else j * math.tau / k + r.uniform(-.4, .4); up = r.uniform(.45, .85) if lvl else r.uniform(.55, .8)
            hz = math.sqrt(1 - up * up) * spread; nd = (d_[0] * .4 + math.cos(a) * hz, d_[1] * .4 + math.sin(a) * hz, d_[2] * .4 + up); l_ = math.sqrt(sum(c * c for c in nd))
            branch(q, tuple(c / l_ for c in nd), L * r.uniform(.55, .72), rad * .6, lvl + 1)
    tr = h * .38
    S.pipe([(0, 0, 0), (r.uniform(-.1, .1), r.uniform(-.1, .1), tr * .5), (r.uniform(-.2, .2), r.uniform(-.2, .2), tr)], h * .022, m, fil=.4, seg=9, arc=2)
    S.cyl(h * .03, .25, (0, 0, .1), m, seg=9, r2=h * .022, bev=0)
    branch((0, 0, tr - .05), (0, 0, 1), h * .3, h * .016, 0)

def bike(col='#2a5a8a', seed=0):
    """city bike standing upright along local x (front wheel +x), kickstand down; base on the ground"""
    r = random.Random(seed); F = mat('bike%s' % col[1:], col, wear='#d0d4d8', wearamt=.3, var=.05); R_ = .34
    for x in (-.52, .52):
        S.pipe([(x + R_ * math.cos(a), 0, R_ + R_ * math.sin(a)) for a in [k * math.tau / 20 for k in range(20)]], .018, RUB, fil=.0, seg=5, closed=True, arc=1)
        S.pipe([(x + (R_ - .03) * math.cos(a), 0, R_ + (R_ - .03) * math.sin(a)) for a in [k * math.tau / 20 for k in range(20)]], .006, STEEL, fil=.0, seg=4, closed=True, arc=1)
        for k in range(8): a = k * pi / 8; S.pipe([(x - (R_ - .04) * math.cos(a), 0, R_ - (R_ - .04) * math.sin(a)), (x + (R_ - .04) * math.cos(a), 0, R_ + (R_ - .04) * math.sin(a))], .0025, STEEL, seg=3, fil=0)
        S.cyl(.03, .07, (x, 0, R_), STEEL, 'y', 10, bev=.005)
    bb, st, hd = (-.04, 0, .3), (-.2, 0, .82), (.38, 0, .86)
    S.pipe([(-.52, 0, R_), bb, st], .016, F, fil=.02, seg=6); S.pipe([bb, hd], .02, F, seg=6); S.pipe([st, (.36, 0, .78)], .018, F, seg=6)
    S.pipe([(-.52, 0, R_), (-.2, 0, .8)], .012, F, seg=5); S.pipe([hd, (.52, 0, R_)], .016, F, seg=6)
    S.pipe([(.38, -.28, 1.0), (.4, 0, .98), (.38, .28, 1.0)], .012, STEEL, fil=.05, seg=5); S.pipe([hd, (.4, 0, .98)], .016, STEEL, seg=5)
    S.box((.24, .1, .05), (-.24, 0, .93), BLK, bev=.02); S.pipe([st, (-.24, 0, .91)], .012, STEEL, seg=5)
    S.box((.36, .14, .012), (-.42, 0, .62), STEEL, bev=.004); S.pipe([(-.55, .06, .62), (-.52, .06, R_)], .006, STEEL, seg=4)
    if r.random() < .6: S.box((.3, .26, .22), (.6, 0, .95), mat('basket', '#3a3a36', 'cloth', var=.1), bev=.02)   # front basket
    S.cyl(.045, .08, (bb[0], 0, bb[2]), STEEL, 'y', 10, bev=.004)

def rack():
    """Berlin 'Fahrradbuegel' bike hoop, along local x, 0.8 wide, 0.85 high"""
    S.pipe([(-.4, 0, 0), (-.4, 0, .75), (.4, 0, .75), (.4, 0, 0)], .027, STEEL, fil=.15, seg=8, arc=4)

def bollard(col=None):
    m = IRON if not col else mat('boll%s' % col[1:], col, wear='#c0c0c0', wearamt=.3, var=.05)
    S.cyl(.07, .95, (0, 0, .475), m, seg=12, bev=.01); S.sph(.075, (0, 0, .95), m, seg=10, half=True)
    S.cyl(.073, .07, (0, 0, .78), mat('bollw', '#d8d4c8', 'flat', grime=.2), seg=12, bev=0); S.cyl(.073, .07, (0, 0, .65), mat('bollr', '#b02a22', 'flat', grime=.2), seg=12, bev=0)

def lamp_old(h=5.2, lamp_mat=None):
    """old Berlin cast-iron lamp post (dark green), lantern head; base on the ground at the origin. Lantern centre at z h+0.45"""
    m = IRONG
    S.cyl(.2, .35, (0, 0, .175), m, seg=10, r2=.16, bev=.02); S.cyl(.16, .3, (0, 0, .5), m, seg=10, r2=.12, bev=.02)
    for q in range(8): a = q * pi / 4; S.box((.03, .03, 1.2), (.11 * math.cos(a), .11 * math.sin(a), 1.2), m, bev=0, seg=1, rot=(0, 0, a))   # fluting
    S.cyl(.1, 1.4, (0, 0, 1.2), m, seg=10, r2=.08, bev=.01); S.cyl(.065, h - 1.9, (0, 0, 1.9 + (h - 1.9) / 2), m, seg=10, r2=.05, bev=.005)
    S.cyl(.09, .08, (0, 0, 1.92), m, seg=10, bev=.02); S.cyl(.08, .06, (0, 0, h), m, seg=10, bev=.02)
    with S.at(0, 0, h):
        S.cyl(.12, .06, (0, 0, .06), m, seg=6, r2=.16, bev=.01)
        S.cyl(.2, .6, (0, 0, .4), lamp_mat or LANT, seg=6, r2=.26, bev=0)
        for q in range(6): a = q * pi / 3 + pi / 6; S.box((.02, .02, .64), (.23 * math.cos(a), .23 * math.sin(a), .4), m, bev=0, seg=1)
        S.cyl(.29, .08, (0, 0, .74), m, seg=6, r2=.18, bev=.01); S.cyl(.14, .14, (0, 0, .85), m, seg=6, r2=.05, bev=.01); S.sph(.04, (0, 0, .96), m, seg=8)
    S.box((.24, .03, .05), (0, 0, h - .9), m, bev=.01)                                      # ladder bar

def lamp_new(h=7.0, arm=1.6):
    """modern Berlin street light: grey mast with a flat head on an arm toward local +x"""
    S.cyl(.11, h, (0, 0, h / 2), STEEL, seg=12, r2=.06, bev=.005); S.pipe([(0, 0, h - .2), (arm * .5, 0, h + .15), (arm, 0, h + .2)], .04, STEEL, fil=.3, seg=8)
    S.box((.7, .26, .1), (arm + .2, 0, h + .18), STEEL, bev=.03); S.box((.6, .2, .02), (arm + .2, 0, h + .12), LANT, bev=.005)

def bin_(h=.9):
    """orange Berlin street bin, hung on a post (post included), top at z h+0.45"""
    S.cyl(.035, h + .6, (0, 0, (h + .6) / 2), STEEL, seg=8, bev=.004)
    with S.at(.19, 0, h):
        S.cyl(.18, .6, (0, 0, 0), ORANGE, seg=16, r2=.2, bev=.02); S.cyl(.205, .05, (0, 0, .3), ORANGE, seg=16, bev=.01)
        S.box((.18, .04, .12), (0, -.18, .16), BLK, bev=.01, rot=(0, 0, 0))

def bench(w=1.8):
    for sx in (-1, 1): S.box((.08, .55, .45), (sx * (w / 2 - .2), 0, .22), IRON, bev=.01); S.box((.08, .06, .45), (sx * (w / 2 - .2), .24, .65), IRON, bev=.01)
    for q in range(4): S.box((w, .11, .04), (0, -.2 + q * .13, .46), WOODB, bev=.01)
    for q in range(2): S.box((w, .04, .11), (0, .27, .62 + q * .15), WOODB, bev=.01, rot=(.15, 0, 0))

def planter(w=1.2, d=.6, h=.55, seed=0):
    r = random.Random(seed)
    S.box((w, d, h), (0, 0, h / 2), CONC, bev=.03); S.box((w - .1, d - .1, .02), (0, 0, h - .04), SOIL, bev=0)
    for q in range(5): S.sph(r.uniform(.14, .24), (r.uniform(-w / 2 + .2, w / 2 - .2), r.uniform(-.1, .1), h + .08), SHRUB if q % 3 else SHRUBB, sc=(1, 1, .8), seg=8)

def car(col='#5a6a7a', seed=0, kind='hatch'):
    """generic small car, nose toward local +x, base on the ground, centre at the origin (about 4.0 long, 1.75 wide). No badges."""
    B_ = mat('car%s' % col[1:], col, wear='#e0e4e8', wearamt=.12, var=.04, grime=.2); L = 4.0 if kind == 'hatch' else 4.5
    S.box((L, 1.74, .72), (0, 0, .62), B_, bev=.14, seg=3)
    S.box((L * .55 if kind == 'hatch' else L * .5, 1.56, .6), (-.2 if kind == 'hatch' else -.1, 0, 1.2), B_, bev=.12, seg=3, taper=.82)
    for sy in (-1, 1):
        S.box((L * .5 if kind == 'hatch' else L * .45, .02, .42), (-.2 if kind == 'hatch' else -.1, sy * .72, 1.2), CARG, bev=.02, seg=1, rot=(sy * .2, 0, 0))
        S.box((.18, .03, .1), (L / 2 - .2, sy * .6, .72), CLAMP, bev=.02); S.box((.05, .3, .12), (-L / 2 + .01, sy * .62, .76), CTAIL, bev=.01)
        for x in (L / 2 - .78, -L / 2 + .72):
            S.cyl(.31, .2, (x, sy * .78, .31), RUB, 'y', 16, bev=.04); S.cyl(.19, .21, (x, sy * .78, .31), STEEL, 'y', 12, bev=.01)
    S.box((.05, 1.4, .45), (L * .22 if kind == 'hatch' else L * .2, 0, 1.2), CARG, bev=.02, rot=(0, -.6, 0)); S.box((.05, 1.3, .38), (-L * .47 if kind == 'hatch' else -L * .34, 0, 1.2), CARG, bev=.02, rot=(0, .45, 0))
    S.box((.03, .5, .11), (L / 2 + .005, 0, .5), PLATE, bev=.01); S.box((.03, .5, .11), (-L / 2 - .005, 0, .62), PLATE, bev=.01)
    S.box((L - .2, 1.6, .22), (0, 0, .3), BLK, bev=.05)
