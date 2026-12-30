#!/bin/bash
# Fetch furniture and surfaces (Poly Haven, all CC0) into $PH
set -e
P=${PH:-/tmp/ph}; mkdir -p "$P"; HERE="$(cd "$(dirname "$0")" && pwd)"
python3 - "$P" <<'PY'
import json, os, sys, time, urllib.request, concurrent.futures as cf
P = sys.argv[1]; UA = {'User-Agent': 'asset-fetch'}
M = 'sofa_02 modern_arm_chair_01 pachira_aquatica_01 potted_plant_02 potted_plant_04 modern_coffee_table_01 wall_clock SchoolDesk_01 SchoolChair_01 modern_ceiling_lamp_01 stationery_supplies binder_notebook'.split()
T = 'terrazzo_tiles laminate_floor_02 herringbone_parquet white_plaster_02 grey_plaster_02 beige_wall_001 poly_wool_herringbone'.split()
def get(u, f=None):
    for k in range(6):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
            if f: os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(d)
            return d
        except Exception as e:
            if k == 5: raise
            time.sleep(2 * k + 1)
jobs = []
for a in M:
    r = json.loads(get(f'https://api.polyhaven.com/files/{a}'))
    if 'gltf' not in r: print('no gltf:', a, list(r)); continue
    g = r['gltf']['1k']['gltf']; jobs.append((g['url'], f'{P}/{a}/{a}.gltf')); jobs += [(v['url'], f'{P}/{a}/{k}') for k, v in g['include'].items()]
for a in T:
    g = json.loads(get(f'https://api.polyhaven.com/files/{a}'))
    for k, n in (('Diffuse', 'col'), ('Rough', 'rough'), ('nor_gl', 'nor')): jobs.append((g[k]['1k']['jpg']['url'], f'{P}/{a}/{n}.jpg'))
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(lambda j: os.path.exists(j[1]) or get(*j), jobs))
print(len(jobs), 'files')
PY
