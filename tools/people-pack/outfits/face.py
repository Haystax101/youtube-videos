"""Repaint a Rocketbox head so it reads as a drawn character, not an almost-real person (george, 28 Dec 2026: "the 3d one is a
little eerie"): patchy stubble off, photo pores to painted planes, clean eyes.   python3 face.py TEXTURE_DIR OUT_DIR   then face.mjs
The areas below are for m021 (Sports_Male_01), in 1100ths of the map: another head needs its own."""
import sys, glob, os
import numpy as np, cv2
from PIL import Image
SRC, OUT = sys.argv[1:3]; N = 1024; k = N / 1100
rd = lambda s: cv2.resize(np.array(Image.open(glob.glob(f'{SRC}/*_head_{s}.tga')[0]).convert('RGB'))[:, :, ::-1], (N, N), interpolation=cv2.INTER_AREA)
C, NM = rd('color').astype(np.float32), rd('normal').astype(np.float32)
def poly(pts, soft): m = np.zeros((N, N), np.float32); cv2.fillPoly(m, [np.int32(np.array(pts) * k)], 1); return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
def ell(c, r, soft, ang=0): m = np.zeros((N, N), np.float32); cv2.ellipse(m, tuple(int(x * k) for x in c), tuple(int(x * k) for x in r), ang, 0, 360, 1, -1); return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
mix = lambda a, b, m: a * (1 - m[..., None]) + np.asarray(b, np.float32) * m[..., None]
# 1. beard off: the area is filled in smoothly from the clean skin round it
BEARD = poly([(352, 505), (420, 480), (440, 420), (490, 396), (612, 396), (660, 420), (682, 480), (760, 500), (740, 560), (650, 640), (550, 660), (440, 640), (370, 570)], 0); LIPS = ell((550, 445), (66, 20), 3)
s = 4; hole = cv2.resize(BEARD, (N // s, N // s)) > .02; small = cv2.resize(C, (N // s, N // s), interpolation=cv2.INTER_AREA); f = small.copy(); f[hole] = small[~hole & (cv2.dilate(hole.astype(np.uint8), np.ones((25, 25))) > 0)].mean(0)
for _ in range(1500): b = cv2.blur(f, (3, 3)); f[hole] = b[hole]
f[hole] *= 1.05; C = mix(mix(C, cv2.resize(f, (N, N), interpolation=cv2.INTER_CUBIC), cv2.GaussianBlur(BEARD, (0, 0), 5)), C, LIPS)
# 2. painted planes instead of pores, an even complexion, a little colour in the cheeks, nose and lips
P = C.astype(np.uint8)
for _ in range(5): P = cv2.bilateralFilter(P, 11, 26, 7)
P = P.astype(np.float32); FACE = ell((550, 390), (230, 260), 30); low = cv2.GaussianBlur(P, (0, 0), 26); P = mix(P, P * .62 + low * .38, FACE * (1 - np.clip(ell((478, 290), (75, 50), 8) + ell((625, 290), (75, 50), 8) + LIPS + ell((550, 385), (60, 24), 8), 0, 1)))
for c, r, a in (((432, 385), (52, 40), .26), ((668, 385), (52, 40), .26), ((550, 362), (30, 26), .14)): P = mix(P, (104, 118, 226), ell(c, r, 20) * a)
P = mix(P, (92, 88, 190), LIPS * .42); P = mix(P, P * .35, ell((550, 443), (54, 2), 1.2) * .6)
# dark hollows round the eyes lifted towards the cheek tone, the photo's own brows with them
SOCK = np.clip(ell((478, 296), (66, 46), 9) + ell((622, 296), (66, 46), 9), 0, 1) * (1 - np.clip(ell((473, 312), (32, 15), 3) + ell((627, 312), (32, 15), 3), 0, 1)); P = mix(P, P * .3 + np.array((128, 168, 226), np.float32) * .7, SOCK * .8)
# stronger, simpler brows: a brow has to act at phone size
for sgn in (-1, 1): pts = [(550 + sgn * x, y) for x, y in ((36, 283), (62, 271), (94, 268), (126, 284), (125, 288), (94, 277), (64, 281), (38, 292))]; P = mix(P, (44, 62, 92), poly(pts, 2.0) * .8)
# 3. eyes: bigger dark iris, clean whites, a catchlight
ex, ey = 289.5 * k, 1025 * k; yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); r = np.hypot(xx - ex, yy - ey); R = 25 * k
disc = lambda rad, soft=1.0: np.clip((rad - r) / soft + .5, 0, 1)
P = mix(P, (232, 238, 240), disc(62 * k, 10)); P = mix(P, (18, 28, 44), disc(R)); P = mix(P, (38, 72, 116), disc(R * .86)); P = mix(P, (66, 118, 176), disc(R * .8) * np.clip((yy - ey) / R, 0, 1) * .8); P = mix(P, (16, 12, 12), disc(R * .46))
P = mix(P, (255, 255, 255), np.clip((R * .2 - np.hypot(xx - ex + R * .32, yy - ey + R * .36)) / 1 + .5, 0, 1))
os.makedirs(OUT, exist_ok=True); P = P * 1.03; cv2.imwrite(OUT + '/head_color.jpg', np.clip(P, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
flat = np.array([255, 128, 128], np.float32); hair = 1 - np.clip(FACE * 1.4 + poly([(0, 480), (1100, 480), (1100, 1100), (0, 1100)], 10), 0, 1); NM = cv2.GaussianBlur(NM, (0, 0), 2.5); NM = NM * .35 + flat * .65; cv2.imwrite(OUT + '/head_normal.jpg', NM.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
