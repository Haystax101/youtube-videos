"""Share of a video where nothing is happening: no person or prop moving, and no real camera move.

  python3 tools/check_still.py VIDEO [--json] [--sheet OUT.jpg] [--captions 0.80,0.89]

george, 29 Dec 2026: "our motion check should probably consider characters and [props], not just camera ... obviously there'll always be
still elements." How it works, on pairs of pictures 0.2 s apart, 10 a second:
  1. Work out how the camera moved and undo it, so what is left is movement inside the scene. Near and far things also slide apart when a
     camera glides: layers that slide as one piece, no faster than the camera explains, are taken out too.
  2. ACTION = the parts still moving (over about 25 px a second at 1080 wide, in solid patches: shimmer, noise and thin edges drop out)
     cover at least AREA % of the frame. One waving arm is enough; everything else may stand still. Eye blinks and captions don't count.
  3. TRAVEL = the camera itself crosses at least TRAVEL % of the frame width a second. A slow drift or arc alone is not something happening.
  4. A moment is quiet when it has neither. Pauses under 0.5 s are natural and don't count. A cut or crossfade is not movement: it takes the value before it.
Limits from 21 of our videos (29 Dec 2026): Shorts 046-058 1-17% quiet, tech news clip 9%, 040 29%, 043 38%, Sluth 026-029 37-48%, where the
flagged moments showed people standing like statues. Moving water, flames and crowds count as movement, so still look at the video yourself.
Returns the share of quiet time, the quiet stretches, and for information how much of the time the camera barely moves.
--sheet draws the longest quiet stretches with what it saw moving in pink. Needs opencv-python-headless (setup.sh installs it)."""
import json, os, subprocess, sys
import numpy as np

W, H, FPS, GAP = 216, 384, 10, 2
AREA, TRAVEL, PAUSE = 0.4, 12.5, 0.5     # % of the frame, % of the width a second, seconds
AIM, LIMIT, LONGEST = 20, 30, 3.0        # % quiet to aim for, % that fails, seconds for one quiet stretch
CAPTIONS = (0.63, 0.75)                  # rows the word captions sit in


def frames(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps={FPS},scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True)
    f = np.frombuffer(r.stdout, np.uint8); f = f[:len(f) // (W * H) * W * H].reshape(-1, H, W)
    if len(f) <= GAP: raise RuntimeError(f'no frames decoded from {path}')
    return f


def measure(F, captions=CAPTIONS):
    """for each pair: (moving area %, camera speed in % of the width a second, is it a cut, mask of what moves)"""
    import cv2
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); ker = np.ones((5, 5), np.uint8)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); G = (slice(4, H, 6), slice(4, W, 6)); c0, c1 = (int(v * H) for v in captions)
    cv2.setRNGSeed(1); out = []

    def fit(sx, sy, dx, dy, how=cv2.estimateAffinePartial2D):
        M = how(np.stack([sx, sy], 1), np.stack([sx + dx, sy + dy], 1), method=cv2.RANSAC, ransacReprojThreshold=0.8)[0] if len(sx) >= 20 else None
        return None if M is None else ((M[0, 0] * xx + M[0, 1] * yy + M[0, 2] - xx).astype(np.float32), (M[1, 0] * xx + M[1, 1] * yy + M[1, 2] - yy).astype(np.float32))
    for a, b in zip(F[:-GAP], F[GAP:]):
        fl = dis.calc(a, b, None); fx, fy = fl[..., 0], fl[..., 1]
        tex = cv2.boxFilter(np.abs(cv2.Laplacian(cv2.GaussianBlur(a, (3, 3), 0), cv2.CV_32F)), -1, (9, 9)) > 1.0; tex[c0:c1] = False
        t = tex[G]; sx, sy, dx, dy = xx[G][t], yy[G][t], fx[G][t], fy[G][t]
        p = fit(sx, sy, dx, dy)
        px, py = p if p is not None else (np.zeros((H, W), np.float32),) * 2
        slide = float(np.hypot(px, py).mean()); res = np.hypot(fx - px, fy - py)
        # what the camera move does not explain has to be a real change in the picture, not a guess of the tracker on a flat wall
        diff = cv2.GaussianBlur(np.abs(cv2.remap(b, xx + px, yy + py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32) - a), (5, 5), 0)
        followed = cv2.remap(b, xx + fx, yy + fy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        cut = float(np.abs(followed.astype(np.float32) - a).mean()) > 14
        cam = slide
        for _ in range(4):                                    # nearer and farther scenery sliding past because the camera moves
            if cut: break
            left = res[G][t] > 0.8; lx, ly = sx[left], sy[left]; q = fit(lx, ly, dx[left], dy[left], cv2.estimateAffine2D)
            if q is None: break
            r2 = np.hypot(fx - q[0], fy - q[1]); on = (r2[G][t] < 0.8)[left]
            if on.sum() < 20: break
            ox, oy = lx[on], ly[on]; xi, yi = ox.astype(int), oy.astype(int)
            edges = sum(e > 0.04 * on.sum() for e in ((ox < 20).sum(), (ox > W - 20).sum(), (oy < 20).sum(), (oy > H - 20).sum()))
            scenery = on.sum() > 0.08 * t.sum() and (edges >= 2 or np.ptp(np.percentile(ox, [3, 97])) > 0.75 * W)
            if not scenery and float(np.hypot(q[0] - px, q[1] - py)[yi, xi].mean()) > 1.5 * cam + 0.2: break
            if scenery: cam = max(cam, float(np.hypot(q[0], q[1])[yi, xi].mean()))
            res = np.minimum(res, r2)
        m = ((res > 1.1 + 0.2 * cam) & (diff > 6)).astype(np.uint8); m[c0:c1] = 0
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, ker)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m)
        for k in range(1, n):
            if st[k, cv2.CC_STAT_AREA] < 0.0015 * W * H: m[lab == k] = 0
        out.append((100 * float(m.mean()), cam / W * 100 * FPS / GAP, cut, m))
    return out


def quiet_runs(mv, pause=PAUSE):
    """[(start, end) s] where neither people, props nor the camera move, for longer than a natural pause"""
    alive, last, cuts = [], False, 0
    for area, cam, cut, _ in mv:
        cuts = cuts + 1 if cut else 0
        if not cut: last = area >= AREA or cam >= TRAVEL
        elif cuts > 5: last = True                            # half a second of change is a wipe or an effect, not a cut
        alive.append(last)
    runs, a = [], None
    for i, v in enumerate([*alive, True]):
        if not v and a is None: a = i
        elif v and a is not None:
            if i - a > pause * FPS: runs.append((a / FPS, i / FPS))
            a = None
    return runs


def check(path, captions=CAPTIONS):
    """{'quiet_pct', 'runs', 'longest', 'camera_slow_pct'} plus the frames and masks for the sheet"""
    F = frames(path); mv = measure(F, captions); runs = quiet_runs(mv); n = len(mv) / FPS
    return {'quiet_pct': round(100 * sum(b - a for a, b in runs) / n, 1), 'runs': sorted(((round(a, 1), round(b, 1)) for a, b in runs), key=lambda r: r[0] - r[1]),
            'longest': round(max((b - a for a, b in runs), default=0), 1), 'camera_slow_pct': round(100 * float(np.mean([m[1] < TRAVEL for m in mv])), 1)}, F, mv


def verdict(r):
    """PASS, WARN or FAIL (the caller softens FAIL for videos made before the rule)"""
    return 'FAIL' if r['quiet_pct'] > LIMIT else ('WARN' if r['quiet_pct'] > AIM or r['longest'] > LONGEST else 'PASS')


def sheet(path, r, F, mv, out, times=None):
    import cv2
    tiles = []
    for t in times or [x for a, b in r['runs'][:8] for x in (a, (a + b) / 2, b - 0.1)]:
        i = min(int(round(t * FPS)), len(mv) - 1); im = cv2.cvtColor(F[i], cv2.COLOR_GRAY2BGR); im[mv[i][3] > 0] = (200, 60, 255)
        cv2.putText(im, f'{t:.1f}s {mv[i][0]:.1f}% c{mv[i][1]:.0f}', (4, 14), 0, 0.42, (0, 255, 255), 1); tiles.append(im)
    if not tiles: return False
    while len(tiles) % 9: tiles.append(np.zeros_like(tiles[0]))
    return cv2.imwrite(out, np.vstack([np.hstack(tiles[i:i + 9]) for i in range(0, len(tiles), 9)]))


if __name__ == '__main__':
    av = sys.argv[1:]
    if not av or av[0] in ('-h', '--help'): print(__doc__); sys.exit(0)
    opt = lambda k: av[av.index(k) + 1] if k in av else None
    cap = tuple(float(v) for v in opt('--captions').split(',')) if opt('--captions') else CAPTIONS
    r, F, mv = check(av[0], cap)
    if opt('--sheet'): sheet(av[0], r, F, mv, opt('--sheet'), [float(v) for v in opt('--at').split(',')] if opt('--at') else None)
    print(json.dumps({'video': os.path.basename(av[0]), **r}) if '--json' in av else
          f"{verdict(r)}: nothing happens for {r['quiet_pct']}% of the time (aim under {AIM}, at most {LIMIT}); longest quiet stretch {r['longest']} s; camera barely moves {r['camera_slow_pct']}%. Quiet: "
          + (', '.join(f'{a}-{b}s' for a, b in r['runs'][:8]) or 'nowhere'))
