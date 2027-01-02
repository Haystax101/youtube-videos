"""Put a finished Short beside a top creator's Short, moment for moment, so the review is a direct comparison and not a feeling (RULEBOOK section 8).
  python3 tools/side_by_side.py OURS.mp4 [REF.mp4 ...] [--out DIR] [--n 12]
No REF given: three from /mnt/project-files/gary-tries-it/reference-videos (private: never commit these files or the sheets, the repo is public).
Writes DIR/side-N.jpg (top row ours, bottom row theirs, same moment of the story) and hook-N.jpg (the first 3 seconds, every 0.25 s), then prints
measurements with the references' range. A number outside the range is a place to look, not a verdict: the eyes decide, with the questions it prints."""
import sys, os, glob, subprocess, argparse, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('ours'); ap.add_argument('refs', nargs='*'); ap.add_argument('--out', default='/tmp/side'); ap.add_argument('--n', type=int, default=12); A = ap.parse_args()
refs = A.refs or sorted(glob.glob('/mnt/project-files/gary-tries-it/reference-videos/*.mp4'))[:3]; os.makedirs(A.out, exist_ok=True)
if not refs: sys.exit('no reference videos found')
W, H, FPS = 270, 480, 10
def read(p):
    b = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-vf', f'fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, H, W, 3)
def measure(v):
    y = (v @ np.array([.299, .587, .114])).astype('float32'); d = np.abs(np.diff(y, axis=0)).mean((1, 2)); cut = d > max(18, np.median(d) * 5); s = v.astype('float32'); mx, mn = s.max(3), s.min(3)
    gx = np.abs(np.diff(y, axis=2)).mean((1, 2)); edges = (np.abs(np.diff(y, axis=2)) > 12).mean((1, 2)); q = np.percentile(y[::3], [3, 50, 97], axis=(1, 2)).mean(1)
    flat = np.array([(np.array([b.std() for r in np.array_split(f, 16) for b in np.array_split(r, 9, 1)]) < 4).mean() for f in y[::5]]).mean()
    return {'movement (0-255 a step)': float(np.median(d[~cut])), 'detail (edges, % of picture)': 100 * edges.mean(), 'empty flat areas (%)': 100 * flat, 'darks (3rd pct)': q[0], 'middle brightness': q[1], 'highlights (97th pct)': q[2],
            'colour strength': float(((mx - mn) / (mx + 1)).mean() * 100), 'blown-out white (%)': float((mn > 250).mean() * 100), 'seconds per shot': len(v) / FPS / (1 + int((cut & ~np.r_[False, cut[:-1]]).sum()))}
def sheet(a, b, ia, ib, out):
    import subprocess as sp; row = lambda v, i: np.concatenate([np.pad(v[min(j, len(v) - 1)], ((3, 3), (3, 3), (0, 0))) for j in i], 1); im = np.concatenate([row(a, ia), row(b, ib)], 0)
    sp.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{im.shape[1]}x{im.shape[0]}', '-i', '-', '-frames:v', '1', '-q:v', '3', out], input=im.tobytes(), check=True)
o = read(A.ours); mo = measure(o); R = []
for k, r in enumerate(refs):
    v = read(r); R.append(measure(v)); idx = lambda q: [int((i + .5) / A.n * len(q)) for i in range(A.n)]; sheet(o, v, idx(o), idx(v), f'{A.out}/side-{k + 1}.jpg'); h = [int(i * .25 * FPS) for i in range(12)]; sheet(o, v, h, h, f'{A.out}/hook-{k + 1}.jpg'); print('sheet', k + 1, os.path.basename(r))
print(f'\n{"":32}{"ours":>8}   references')
for key in mo: lo, hi = min(m[key] for m in R), max(m[key] for m in R); print(f'{key:32}{mo[key]:8.1f}   {lo:.1f} to {hi:.1f}{"" if lo * .8 <= mo[key] <= hi * 1.25 else "   <- LOOK"}')
print('''
Open every sheet and answer, for each pair, which one you would keep watching and why. Write the answers in the episode's LOG row.
 1 FACES    can you name the feeling on ours with the caption covered? Is it as strong as theirs, and does it change?
 2 CAMERA   is it low, close and moving with a purpose, or parked at head height?
 3 SET      is there something to look at behind, beside and in front of the person, with real texture? Any empty flat area?
 4 LIGHT    is there one clear light, long shadows and real darks? Anything faded, glowing or grey?
 5 IMPACT   does every hit, step and fall throw something up, shake the picture and sound big on a phone?
 6 BODIES   do the people look dressed and solid, or like beans with sticks? Feet and hands right?
Any moment where theirs clearly wins is a fix, not a note: fix the worst three and run it again.''')
