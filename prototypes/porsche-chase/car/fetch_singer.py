"""Fetch the hero Porsche (Sketchfab, CC BY-NC 4.0: allowed only while the channels aren't monetised, always credited). Needs SKETCHFAB_TOKEN.
Kept apart from tools/fetch_ext_assets on purpose: that tool only takes CC0 and CC BY. Then slim it:
  npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
  node slim.mjs assets/ext/p_singer/scene.gltf assets/ext/p_singer/car.glb '.=0.35=0.001'     # 2.66M triangles down to about 1M"""
import io, json, os, urllib.request, zipfile
UID = '62213d5302e64feca76d2bff400b0769'; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/ext/p_singer')
q = urllib.request.Request(f'https://api.sketchfab.com/v3/models/{UID}/download', headers={'Authorization': 'Token ' + os.environ['SKETCHFAB_TOKEN']})
z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(json.load(urllib.request.urlopen(q))['gltf']['url'], timeout=120).read()))
assert not any(n.startswith('/') or '..' in n for n in z.namelist()); os.makedirs(OUT, exist_ok=True); z.extractall(OUT); print(open(os.path.join(OUT, 'license.txt')).read())
