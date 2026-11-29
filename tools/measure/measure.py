#!/usr/bin/env python3
"""Measure a Short frame by frame (every frame at 30 fps) so looks are compared with numbers, not opinions.

Usage: python3 tools/measure/measure.py VIDEO OUTDIR [--band 0.55,0.80] [--top 0.0] [--label NAME] [--no-sheets]

Per frame (360x640):  luma mean/std/p2/p5/p50/p98, HSV saturation, CIELAB chroma p50/p90, shadow and highlight
                      hue (a*, b*), colourfulness, camera motion (sparse LK flow -> similarity fit: tx, ty, zoom,
                      roll, plus phase correlation like the tutorial tool), hard cuts, flashes.
Every 10th frame (720x1280): ink coverage (thin near-black lines), share of edges backed by ink, ink line width
                      (px at 1080 wide), sharpness map -> depth-of-field index, background vs subject sharpness.
Outputs in OUTDIR: frames.csv, samples.csv, summary.json, sheets/sNN.jpg (2 s = 60 frames each), motion.png.
`--band` masks the burned-in caption rows (fractions of height) from every statistic; `--top` masks a top label.
"""
import argparse, json, os, subprocess, sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw
from skimage.color import rgb2lab
from skimage.morphology import skeletonize

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('out')
ap.add_argument('--band', default='0.55,0.80'); ap.add_argument('--top', type=float, default=0.0)
ap.add_argument('--label', default=None); ap.add_argument('--no-sheets', action='store_true')
ap.add_argument('--tmin', type=float, default=0); ap.add_argument('--tmax', type=float, default=0)
A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
label = A.label or os.path.splitext(os.path.basename(A.video))[0]
FPS = 30

def decode(w, h, every=1):
    vf = f'fps={FPS},scale={w}:{h}:flags=area' + (f",select='not(mod(n\\,{every}))'" if every > 1 else '')
    cmd = ['ffmpeg', '-v', 'error']
    if A.tmin: cmd += ['-ss', str(A.tmin)]
    cmd += ['-i', A.video]
    if A.tmax: cmd += ['-t', str(A.tmax - A.tmin)]
    cmd += ['-vf', vf] + (['-vsync', '0'] if every > 1 else []) + ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)

b0, b1 = (float(x) for x in A.band.split(',')) if A.band else (0, 0)
def mask_for(h, w):
    m = np.ones((h, w), bool)
    if b1 > b0: m[int(b0 * h):int(b1 * h)] = False
    if A.top: m[:int(A.top * h)] = False
    return m

# ---------------------------------------------------------------- per-frame pass (360x640)
W, H = 360, 640
F = decode(W, H)
n = len(F)
if n < 2: sys.exit('no frames decoded')
M = mask_for(H, W)
lw = np.array([0.2126, 0.7152, 0.0722], np.float32)
rows = []
gray_prev = None
feat_mask = M.astype(np.uint8) * 255
for i in range(n):
    f = F[i].astype(np.float32) / 255
    lin = f[M]
    Y = lin @ lw
    mx, mn = lin.max(1), lin.min(1)
    sat = np.where(mx > 0.06, (mx - mn) / np.maximum(mx, 1e-6), 0)
    small = F[i][::2, ::2][M[::2, ::2]].reshape(-1, 1, 3)
    lab = rgb2lab(small).reshape(-1, 3)
    C = np.hypot(lab[:, 1], lab[:, 2])
    sh = (lab[:, 0] > 12) & (lab[:, 0] < 40); hi = lab[:, 0] > 75
    rg = lin[:, 0] - lin[:, 1]; yb = 0.5 * (lin[:, 0] + lin[:, 1]) - lin[:, 2]
    colourful = math.hypot(rg.std(), yb.std()) + 0.3 * math.hypot(rg.mean(), yb.mean())
    r = dict(f=i, t=round(i / FPS, 3), luma=Y.mean(), lstd=Y.std(), p2=np.percentile(Y, 2), p5=np.percentile(Y, 5),
             p50=np.percentile(Y, 50), p98=np.percentile(Y, 98), sat=sat.mean(), C50=np.percentile(C, 50), C90=np.percentile(C, 90),
             sh_a=lab[sh, 1].mean() if sh.any() else 0, sh_b=lab[sh, 2].mean() if sh.any() else 0, sh_frac=sh.mean(),
             hi_a=lab[hi, 1].mean() if hi.any() else 0, hi_b=lab[hi, 2].mean() if hi.any() else 0, colourful=colourful * 100)
    g = cv2.cvtColor(F[i], cv2.COLOR_RGB2GRAY)
    r.update(tx=0.0, ty=0.0, zoom=0.0, roll=0.0, pc=0.0, inl=0.0, diff=0.0, hist=1.0)
    if gray_prev is not None:
        r['diff'] = float(np.abs(g.astype(np.int16) - gray_prev.astype(np.int16))[M].mean())
        h1 = cv2.calcHist([F[i]], [0, 1, 2], feat_mask, [8, 8, 8], [0, 256] * 3); h0 = cv2.calcHist([F[i - 1]], [0, 1, 2], feat_mask, [8, 8, 8], [0, 256] * 3)
        r['hist'] = float(cv2.compareHist(cv2.normalize(h0, h0), cv2.normalize(h1, h1), cv2.HISTCMP_CORREL))
        win = cv2.createHanningWindow((W, H), cv2.CV_32F)
        (dx, dy), _ = cv2.phaseCorrelate(gray_prev.astype(np.float32), g.astype(np.float32), win)
        r['pc'] = float(math.hypot(dx, dy) * 2)  # px/frame at 720 wide, like the tutorial tool
        p0 = cv2.goodFeaturesToTrack(gray_prev, 400, 0.01, 8, mask=feat_mask)
        if p0 is not None and len(p0) >= 8:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(gray_prev, g, p0, None, winSize=(21, 21), maxLevel=3)
            ok = st.ravel() == 1
            if ok.sum() >= 8:
                Mx, inl = cv2.estimateAffinePartial2D(p0[ok], p1[ok], method=cv2.RANSAC, ransacReprojThreshold=1.0)
                if Mx is not None:
                    s = math.hypot(Mx[0, 0], Mx[1, 0])
                    # translation of the frame centre (so a pure zoom about the centre reads as 0 pan)
                    cx, cy = W / 2, H / 2
                    tx = Mx[0, 0] * cx + Mx[0, 1] * cy + Mx[0, 2] - cx; ty = Mx[1, 0] * cx + Mx[1, 1] * cy + Mx[1, 2] - cy
                    r.update(tx=tx * 2, ty=ty * 2, zoom=(s - 1) * 100, roll=math.degrees(math.atan2(Mx[1, 0], Mx[0, 0])), inl=float(inl.mean()))
    gray_prev = g
    rows.append(r)

# cuts / flashes: frame diff spike vs local median and colour histogram break
d = np.array([r['diff'] for r in rows]); hc = np.array([r['hist'] for r in rows]); lu = np.array([r['luma'] for r in rows])
med = np.array([np.median(d[max(1, i - 8):i + 9]) for i in range(n)])
cuts, flashes = [], []
for i in range(1, n):
    if d[i] > max(14, 4 * med[i]) and hc[i] < 0.6:
        if i + 6 < n and abs(lu[i + 6] - lu[i - 1]) < 0.05 and abs(lu[i] - lu[i - 1]) > 0.15: flashes.append(i)
        else: cuts.append(i)
cuts = [c for k, c in enumerate(cuts) if k == 0 or c - cuts[k - 1] > 3]
for r in rows: r['cut'] = int(r['f'] in cuts)

# camera speed at 720p px/frame: pan + zoom (radial shift at the frame half-diagonal) + roll
half_diag = math.hypot(360, 640)
speed = np.array([0 if r['f'] in cuts else math.hypot(r['tx'], r['ty']) + abs(r['zoom']) / 100 * half_diag + abs(math.radians(r['roll'])) * half_diag for r in rows])
for r, s in zip(rows, speed): r['speed'] = s
# smooth a little (LK noise) for classifying moves; slow moves need a longer baseline, so also integrate over 10 frames
sm = np.convolve(speed, np.ones(5) / 5, 'same')
zoom = np.array([0 if r['f'] in cuts else r['zoom'] for r in rows]); zsm = np.convolve(zoom, np.ones(10) / 10, 'same')

# glides: runs of sm > 1 px/f; report duration and peak
glides, i = [], 0
while i < n:
    if sm[i] > 1.0:
        j = i
        while j < n and sm[j] > 1.0: j += 1
        seg = speed[i:j]; pk = int(np.argmax(seg))
        glides.append(dict(a=i, b=j, frames=j - i, peak=float(seg.max()), peak_at=pk / max(1, j - i - 1)))
        i = j
    else: i += 1

# ---------------------------------------------------------------- sampled pass (720x1280): ink, line width, DOF
W2, H2 = 720, 1280
S = decode(W2, H2, every=10)
M2 = mask_for(H2, W2)
samp = []
k7 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)); k3 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
for j, fr in enumerate(S):
    lab = rgb2lab(fr)
    L, C = lab[..., 0], np.hypot(lab[..., 1], lab[..., 2])
    dark = ((L < 22) & (C < 20)) & M2
    thin = dark & ~cv2.morphologyEx(dark.astype(np.uint8), cv2.MORPH_OPEN, k7).astype(bool)  # line-like dark pixels
    g = cv2.cvtColor(fr, cv2.COLOR_RGB2GRAY)
    E = cv2.Canny(cv2.GaussianBlur(g, (3, 3), 0), 50, 130).astype(bool) & M2 & ~dark
    near = cv2.dilate(thin.astype(np.uint8), k3).astype(bool)
    edge_ink = float((E & near).sum() / max(1, E.sum()))
    sk = skeletonize(thin)
    dt = cv2.distanceTransform(thin.astype(np.uint8), cv2.DIST_L2, 3)
    wv = 2 * dt[sk] * 1080 / W2
    lap = cv2.Laplacian(cv2.GaussianBlur(g, (3, 3), 0).astype(np.float32), cv2.CV_32F)
    tiles = []
    th, tw = H2 // 16, W2 // 9
    for ty in range(16):
        for tx in range(9):
            if not M2[ty * th:(ty + 1) * th, tx * tw:(tx + 1) * tw].all(): continue
            tiles.append(lap[ty * th:(ty + 1) * th, tx * tw:(tx + 1) * tw].var())
    tiles = np.array(tiles) if tiles else np.array([1.0])
    top = lap[:int(0.30 * H2)][M2[:int(0.30 * H2)]].var(); mid = lap[int(0.30 * H2):int(0.55 * H2)].var()
    samp.append(dict(f=j * 10, t=round(j * 10 / FPS, 3), ink=float(thin.sum() / M2.sum() * 100), dark=float(dark.sum() / M2.sum() * 100),
                     edge_ink=edge_ink * 100, ink_w50=float(np.median(wv)) if len(wv) > 30 else 0, ink_w90=float(np.percentile(wv, 90)) if len(wv) > 30 else 0,
                     sharp_p20_p90=float(np.percentile(tiles, 20) / max(1e-3, np.percentile(tiles, 90))), top_vs_mid=float(top / max(1e-3, mid)),
                     sharp_med=float(np.median(tiles)), nonink_p5=float(np.percentile(L[M2 & ~dark], 5)) / 100))

# ---------------------------------------------------------------- summary
def q(a, p): return float(np.percentile(a, p)) if len(a) else 0
keys = ['luma', 'lstd', 'p2', 'p5', 'p50', 'p98', 'sat', 'C50', 'C90', 'sh_a', 'sh_b', 'hi_a', 'hi_b', 'colourful']
summ = dict(label=label, video=A.video, frames=n, seconds=round(n / FPS, 2))
for k in keys: summ[k] = round(float(np.median([r[k] for r in rows])), 4)
shots = np.diff([0] + cuts + [n])
summ.update(cuts=len(cuts), cut_frames=cuts, flashes=flashes, cuts_per_min=round(len(cuts) / (n / FPS) * 60, 2),
            shot_len_med_s=round(float(np.median(shots)) / FPS, 2), shot_len_mean_s=round(float(np.mean(shots)) / FPS, 2))
summ.update(cam_still_pct=round(float((sm < 0.15).mean() * 100), 1), cam_drift_pct=round(float(((sm >= 0.15) & (sm < 1)).mean() * 100), 1),
            cam_move_pct=round(float(((sm >= 1) & (sm < 10)).mean() * 100), 1), cam_fast_pct=round(float((sm >= 10).mean() * 100), 1),
            pc_still_pct=round(float((np.array([r['pc'] for r in rows]) < 0.5).mean() * 100), 1),
            push_pct=round(float((zsm > 0.03).mean() * 100), 1), pull_pct=round(float((zsm < -0.03).mean() * 100), 1),
            push_rate_med=round(q(zsm[zsm > 0.03], 50), 3), speed_med=round(q(sm, 50), 3), speed_p90=round(q(sm, 90), 2),
            roll_abs_p90=round(q(np.abs([r['roll'] for r in rows]), 90), 3),
            glides=len(glides), glide_frames_med=q([g['frames'] for g in glides], 50), glide_peak_med=round(q([g['peak'] for g in glides], 50), 2),
            glide_peak_pos_med=round(q([g['peak_at'] for g in glides], 50), 2))
for k in ['ink', 'dark', 'edge_ink', 'ink_w50', 'ink_w90', 'sharp_p20_p90', 'top_vs_mid', 'nonink_p5']:
    summ[k] = round(float(np.median([s[k] for s in samp])), 4)
summ['dof_frames_pct'] = round(float(np.mean([s['sharp_p20_p90'] < 0.02 for s in samp]) * 100), 1)

import csv
with open(os.path.join(A.out, 'frames.csv'), 'w', newline='') as fh:
    w = csv.DictWriter(fh, rows[0].keys()); w.writeheader(); [w.writerow({k: (round(v, 4) if isinstance(v, float) else v) for k, v in r.items()}) for r in rows]
with open(os.path.join(A.out, 'samples.csv'), 'w', newline='') as fh:
    w = csv.DictWriter(fh, samp[0].keys()); w.writeheader(); [w.writerow(s) for s in samp]
summ['glide_list'] = glides
json.dump(summ, open(os.path.join(A.out, 'summary.json'), 'w'), indent=1, default=float)

# ---------------------------------------------------------------- motion plot + contact sheets
try:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(3, 1, figsize=(14, 7), sharex=True)
    t = np.arange(n) / FPS
    ax[0].plot(t, speed, lw=.6); ax[0].plot(t, sm, lw=1); ax[0].set_ylabel('cam px/f @720'); ax[0].set_yscale('symlog', linthresh=1)
    ax[1].plot(t, zsm, lw=1); ax[1].set_ylabel('zoom %/f')
    ax[2].plot(t, lu, lw=1, label='luma'); ax[2].plot(t, [r['sat'] for r in rows], lw=1, label='sat'); ax[2].legend()
    for c in cuts:
        for a in ax: a.axvline(c / FPS, color='r', lw=.6)
    fig.suptitle(label); fig.tight_layout(); fig.savefig(os.path.join(A.out, 'motion.png'), dpi=80)
except Exception as e: print('plot skipped', e)
if not A.no_sheets:
    sd = os.path.join(A.out, 'sheets'); os.makedirs(sd, exist_ok=True)
    tw, th = 108, 192
    for s0 in range(0, n, 60):
        sheet = Image.new('RGB', (tw * 10, th * 6), 'black'); dr = ImageDraw.Draw(sheet)
        for k in range(60):
            if s0 + k >= n: break
            im = Image.fromarray(F[s0 + k]).resize((tw, th)); x, y = (k % 10) * tw, (k // 10) * th
            sheet.paste(im, (x, y)); dr.text((x + 3, y + 2), str(s0 + k), fill=(255, 255, 0))
            if s0 + k in cuts: dr.rectangle([x, y, x + tw - 1, y + th - 1], outline=(255, 0, 0), width=3)
        sheet.save(os.path.join(sd, f's{s0 // 60:02d}.jpg'), quality=82)
print(json.dumps({k: v for k, v in summ.items() if k not in ('glide_list', 'cut_frames')}, default=float))
