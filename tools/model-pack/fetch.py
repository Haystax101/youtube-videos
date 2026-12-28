#!/usr/bin/env python3
"""Download the original models that pack.mjs shrinks: python3 tools/model-pack/fetch.py [--only sf_taxi,ph_barrel...]

Sketchfab sources (sf_*, uids in sources.json) need SKETCHFAB_TOKEN; only CC0 / CC-BY is accepted. Poly Haven sources (ph_*, CC0)
need nothing. Needed only to add or re-pack models: the packed .glb files are committed, so renders never run this.
Sketchfab answers 429 after about 15 downloads; this waits and carries on. Files land in assets/ext/<id>/ (git-ignored)."""
import argparse, json, os, shutil, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import fetch_ext_assets as F

ap = argparse.ArgumentParser(); ap.add_argument('--only'); a = ap.parse_args()
models = json.load(open(os.path.join(HERE, 'models.json'))); sf = json.load(open(os.path.join(HERE, 'sources.json')))
ids = sorted({m['src'] for m in models.values()} | set(sf))
if a.only: ids = [i for i in ids if i in a.only.split(',')]
os.makedirs(F.DEST, exist_ok=True); bad = []


def poly_haven(i):
    g = json.loads(F.get('https://api.polyhaven.com/files/' + i[3:])[0])['gltf']['1k']['gltf']; root = os.path.join(F.DEST, i); tmp = root + '.part'
    shutil.rmtree(tmp, ignore_errors=True)
    for rel, url in [('scene.gltf', g['url'])] + [(k, v['url']) for k, v in g['include'].items()]:
        if rel.startswith('/') or '..' in rel.split('/'): raise RuntimeError('unsafe path: ' + rel)
        out = os.path.join(tmp, rel); os.makedirs(os.path.dirname(out), exist_ok=True)
        with open(out, 'wb') as f: f.write(F.get(url)[0])
    shutil.rmtree(root, ignore_errors=True); os.replace(tmp, root); print('ok  ', i); return True


for i in ids:
    if os.path.exists(os.path.join(F.DEST, i, 'scene.gltf')): continue
    for k in range(8):
        try:
            if not (poly_haven(i) if i.startswith('ph_') else F.fetch_sketchfab({'id': i, 'uid': sf[i]['uid']}, F.DEST, os.environ['SKETCHFAB_TOKEN'], {})): bad.append(i)
            break
        except Exception as e:
            if '429' in str(e) and k < 7: time.sleep(15); continue
            print('FAIL', i, e); bad.append(i); break
print(len(ids) - len(bad), 'of', len(ids), 'sources present'); sys.exit(1 if bad else 0)
