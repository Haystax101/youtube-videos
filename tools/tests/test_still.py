"""python3 tools/tests/test_still.py : tools/check_still.py counts people and props moving, and nothing else."""
import subprocess, sys, tempfile
from pathlib import Path
import cv2, numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import check_still as S

rng = np.random.default_rng(3); W, H, N = 216, 384, 40
def texture(w, h, seed, cell=12): return cv2.resize(np.random.default_rng(seed).integers(30, 220, (h // cell + 1, w // cell + 1), np.uint8), (w, h), interpolation=cv2.INTER_CUBIC)
BG, NEAR, MAN = texture(420, 600, 1), texture(420, 90, 2), texture(44, 90, 4, 9)
def view(img, x, y, z=1.0): return cv2.warpAffine(img, np.float32([[z, 0, -x], [0, z, -y]]), (W, H), flags=cv2.INTER_LINEAR)
def man(f, x, y=110):
    f = f.copy(); x = int(round(x)); f[y:y + 90, x:x + 44] = MAN; return f
sway = lambda i: 18 * np.sin(i * 0.7)
CLIPS = {   # name -> (picture i, quiet?)
    'frozen picture': (lambda i: man(view(BG, 40, 40), 90), True),
    'noise and flicker': (lambda i: np.clip(man(view(BG, 40, 40), 90) + rng.normal(0, 5, (H, W)) + 4 * (i % 2), 0, 255).astype(np.uint8), True),
    'slow camera drift past a statue': (lambda i: man(view(BG, 40 + 0.8 * i, 40), 90), True),
    'slow zoom': (lambda i: view(BG, 40, 40, 1 + 0.003 * i), True),
    'captions popping': (lambda i: cv2.putText(man(view(BG, 40, 40), 90), 'word' if i // 3 % 2 else 'other', (60, 268), 0, 1, 255, 3), True),
    'person moving, camera locked': (lambda i: man(view(BG, 40, 40), 90 + sway(i)), False),
    'small prop moving': (lambda i: cv2.circle(view(BG, 40, 40), (int(100 + 40 * np.sin(i * 0.5)), 150), 12, 255, -1), False),
    'person moving, camera drifting': (lambda i: man(view(BG, 40 + 0.8 * i, 40), 90 + sway(i)), False),
    'camera travelling fast': (lambda i: view(BG, 4 * i, 40), False)}
n = 0
def ok(name, cond, got=''):
    global n; n += 1
    if not cond: print(f'NOT OK {name}: {got}'); sys.exit(1)
quiet = lambda F: 100 * sum(b - a for a, b in S.quiet_runs(S.measure(F))) / ((len(F) - S.GAP) / S.FPS)
for name, (pic, still) in CLIPS.items():
    q = quiet(np.stack([pic(i) for i in range(N)])); ok(name, q > 80 if still else q < 20, f'{q:.0f}% quiet')
slides = quiet(np.stack([man(view(texture(420, 600, 10 + i // 10), 40, 40), 90) for i in range(N)])); ok('slideshow of still pictures', slides > 80, slides)
mv = lambda s: [(5 if c == 'x' else 0, 0, c == 'c', None) for c in s]
ok('short pause is natural', S.quiet_runs(mv('xxxx....xxxx')) == []); ok('long pause counts', S.quiet_runs(mv('xx........xx')) == [(0.2, 1.0)])
ok('cut keeps what was before', S.quiet_runs(mv('....cc....')) == [(0.0, 1.0)]); ok('a wipe is movement', S.quiet_runs(mv('xcccccccccx')) == [])
ok('verdicts', [S.verdict({'quiet_pct': q, 'longest': l}) for q, l in ((5, 1), (5, 9), (25, 1), (45, 1))] == ['PASS', 'WARN', 'WARN', 'FAIL'])
with tempfile.TemporaryDirectory() as d:
    v = str(Path(d, 'v.mp4')); subprocess.run(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'color=gray:s=270x480:r=30:d=2', v], check=True); ok('reads a video', S.check(v)[0]['quiet_pct'] > 90)
print(f'{n} motion tests passed')
