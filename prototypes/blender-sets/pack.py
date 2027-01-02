"""python3 pack.py BAKEDIR DEST: npy atlases -> webp (albedo sRGB; light as sqrt(L / 4)), meshopt-compresses the glb (about 5x smaller). Needs numpy + pillow (.venv) and npx."""
import sys, os, subprocess, numpy as np
from PIL import Image
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not f.endswith('.npy'): continue
    a = np.clip(np.load(f'{src}/{f}').astype(np.float32), 0, None); k = f[:-4]
    if k.endswith('albedo'): a = np.clip(a, 0, 1); a = np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055)
    else: print(k, 'mean', a.mean().round(3), 'p99', np.percentile(a[::4, ::4], 99).round(2)); a = np.sqrt(np.clip(a / 4, 0, 1))
    Image.fromarray((a * 255 + .5).astype(np.uint8)).save(f'{dst}/{k}.webp', quality=90 if 'albedo' in k else 92, method=4)
import shutil
for j in ('crowd.json', 'pivots.json'):      # seats of baked people (cpubake.py), poses of moving parts (bake2015.py)
    if os.path.exists(f'{src}/{j}'): shutil.copy(f'{src}/{j}', dst)
subprocess.run(['npx', '--yes', '@gltf-transform/cli@4', 'meshopt', f'{src}/set.glb', f'{dst}/set.glb', '--level', 'high', '--quantize-position', '16', '--quantize-texcoord', '16', '--quantize-normal', '10'], check=True, capture_output=True); print({f: os.path.getsize(f'{dst}/{f}') // 1024 for f in os.listdir(dst)}, 'KB')
