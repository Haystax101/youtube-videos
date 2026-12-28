"""Share of near-still frames and the longest still stretch, per video (george, 28 Dec 2026: something visibly happening in every shot; under about 40 % still).
Usage: python3 tools/check_motion.py VIDEO [shot,start,times]. A frame is still when under 1.2 % of its pixels changed since the previous frame (captions band ignored)."""
import sys, subprocess, numpy as np
W, H, F = 180, 320, 30
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', sys.argv[1], '-vf', f'fps={F},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
A = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16).copy(); A[:, int(H * .66):int(H * .76)] = 0
d = np.array([0.0] + [float((np.abs(A[i] - A[i - 1]) > 8).mean()) for i in range(1, len(A))]); still = d < .012
run = best = at = 0
for i, s in enumerate(still):
    run = run + 1 if s else 0
    if run > best: best, at = run, i - run + 1
print(f'still frames {100 * still.mean():.0f} %   longest still {best / F:.1f} s at {at / F:.1f} s')
if len(sys.argv) > 2:
    T = [float(x) for x in sys.argv[2].split(',')] + [len(A) / F]
    for a, b in zip(T, T[1:]): q = still[int(a * F) + 1:int(b * F)]; print(f'{a:6.2f}-{b:6.2f}  still {100 * q.mean() if len(q) else 0:3.0f} %')
