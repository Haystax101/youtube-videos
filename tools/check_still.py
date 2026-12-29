"""Share of a video that hardly moves (george, 28 Dec 2026: "clearly it's the lack of motion which is holding us back").

  python3 tools/check_still.py VIDEO [--json]

A frame counts as nearly still when the whole picture moves under 3 px a frame at 720 wide (pan + zoom + roll, tracked with optical
flow; captions masked): the same number as `speed` in tools/measure/measure.py, without its slow colour and sharpness passes. A cut counts as still.
Because it follows the whole picture, people moving in front of a locked camera still count as still: give every hold a slow arc, push or
track. Reference: the 12.4M-view mayor Short 18%, our 040 75%. Needs opencv-python-headless (setup.sh installs it)."""
import json, math, subprocess, sys
import numpy as np

W, H, FPS, LIMIT = 360, 640, 30, 3.0


def still_share(path):
    """(percent of nearly still frames, [(start, end) still runs of 2 s or more])"""
    import cv2
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps={FPS},scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    mask = np.full((H, W), 255, np.uint8); mask[int(0.55 * H):int(0.80 * H)] = 0
    half = math.hypot(360, 640); prev = small = None; speeds = []
    while True:
        raw = p.stdout.read(W * H * 3)
        if len(raw) < W * H * 3: break
        g = cv2.cvtColor(np.frombuffer(raw, np.uint8).reshape(H, W, 3), cv2.COLOR_RGB2GRAY); s = 0.0
        cut = prev is not None and float(np.abs(g.astype(np.int16) - prev.astype(np.int16))[mask > 0].mean()) > 45
        if prev is not None and not cut:
            p0 = cv2.goodFeaturesToTrack(prev, 400, 0.01, 8, mask=mask)
            if p0 is not None and len(p0) >= 8:
                p1, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None, winSize=(21, 21), maxLevel=3); ok = st.ravel() == 1
                M = cv2.estimateAffinePartial2D(p0[ok], p1[ok], method=cv2.RANSAC, ransacReprojThreshold=1.0)[0] if ok.sum() >= 8 else None
                if M is not None:
                    cx, cy = W / 2, H / 2
                    tx = M[0, 0] * cx + M[0, 1] * cy + M[0, 2] - cx; ty = M[1, 0] * cx + M[1, 1] * cy + M[1, 2] - cy
                    s = 2 * math.hypot(tx, ty) + abs(math.hypot(M[0, 0], M[1, 0]) - 1) * half + abs(math.atan2(M[1, 0], M[0, 0])) * half
        speeds.append(s); prev = g
    p.wait()
    still = np.array(speeds) < LIMIT; runs, a = [], None
    for i, v in enumerate([*still, False]):
        if v and a is None: a = i
        elif not v and a is not None:
            if i - a >= 2 * FPS: runs.append((round(a / FPS, 1), round(i / FPS, 1)))
            a = None
    if not len(still): raise RuntimeError(f'no frames decoded from {path}')
    return round(100 * float(still.mean()), 1), runs


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] in ('-h', '--help'): print(__doc__); sys.exit(0)
    pct, runs = still_share(sys.argv[1])
    print(json.dumps({'still_pct': pct, 'runs': runs}) if '--json' in sys.argv else f'{pct}% nearly still; longest still runs: ' + (', '.join(f'{a}-{b}s' for a, b in sorted(runs, key=lambda r: r[0] - r[1])[:8]) or 'none of 2 s or more'))
