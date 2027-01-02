"""Too-bright / faded shots: scenes lit so brightly that they look washed out (george, 1 Jan 2027, on 074:
"there were a few scenes where things were lit too brightly ... too bright makes stuff look faded").

Usage: python3 tools/check_bright.py VIDEO.mp4 [--sheet OUT.jpg] [--json]

Samples 4 frames a second at low size. A frame looks faded when
  - nothing in it is dark: the darkest 5% of pixels are still at luma >= 70 (blacks lifted), the frame is bright
    overall (mean luma >= 145) and its colour is weak (mean saturation <= 0.40); or
  - big areas are blown to white (>= 12% of pixels over luma 240) while the colour is weak (saturation <= 0.30) and
    blacks are lifted (darkest 5% >= 25), which excludes high-contrast shots such as space or a lit screen in the dark.
Stretches of 1 s or more are reported. Thresholds are Claude's, set on 1 Jan 2027 from 074 (the college at 12-14.5 s and
the hazy pitch at 26 s, which george called too bright) and 072 (the washed-out garage and the car under the sign),
against 073's moon and 076's laptop screen, which are bright but not faded.
Fix: lower the set's exposure / env intensity for that shot, darken a white wall or sky, or add a dark object in front.
"""
import json, subprocess, sys
import numpy as np

FPS, W, H = 4, 108, 192
MIN_RUN = 1.0


def frames(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps={FPS},scale={W}:{H}', '-f', 'rawvideo',
                          '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)


def measure(f):
    Y = 0.2126 * f[..., 0] + 0.7152 * f[..., 1] + 0.0722 * f[..., 2]
    mx, mn = f.max(-1), f.min(-1)
    sat = float(np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0).mean())
    return {'mean': float(Y.mean()), 'p5': float(np.percentile(Y, 5)), 'sat': sat, 'clip': float((Y > 240).mean() * 100)}


def faded(m):
    if m['p5'] >= 70 and m['mean'] >= 145 and m['sat'] <= 0.40: return 'washed out'
    if m['clip'] >= 12 and m['sat'] <= 0.30 and m['p5'] >= 25: return 'blown white'
    return None


def check(path):
    F = frames(path); ms = [measure(f) for f in F]; runs = []; start = None
    for i, m in enumerate(ms + [None]):
        bad = m is not None and faded(m)
        if bad and start is None: start = i
        if not bad and start is not None:
            if (i - start) / FPS >= MIN_RUN:
                mid = (start + i) // 2
                runs.append({'start': round(start / FPS, 2), 'end': round(i / FPS, 2), 'why': faded(ms[mid]),
                             'at': round(mid / FPS, 2), **{k: round(v, 2) for k, v in ms[mid].items()}})
            start = None
    return runs, F


def sheet(path, runs, F, out):
    from PIL import Image, ImageDraw
    if not runs: return
    tiles = []
    for r in runs[:8]:
        im = Image.fromarray(F[int(r['at'] * FPS)].astype(np.uint8)).resize((216, 384))
        ImageDraw.Draw(im).text((6, 6), f"{r['start']}-{r['end']}s {r['why']}", fill=(255, 255, 0))
        tiles.append(im)
    s = Image.new('RGB', (216 * len(tiles), 384))
    for i, t in enumerate(tiles): s.paste(t, (216 * i, 0))
    s.save(out, quality=85)


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'): print(__doc__); sys.exit(0)
    runs, F = check(a[0])
    if '--sheet' in a: sheet(a[0], runs, F, a[a.index('--sheet') + 1])
    if '--json' in a: print(json.dumps(runs, indent=1))
    else:
        for r in runs: print(f"{r['start']:6.2f}-{r['end']:6.2f}s {r['why']:11} mean {r['mean']:.0f} darkest5% {r['p5']:.0f} sat {r['sat']:.2f} white {r['clip']:.1f}%")
        print(f"{len(runs)} faded stretch(es)")
