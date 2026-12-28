#!/usr/bin/env python3
"""Download third-party asset files that must not be committed (FreeStylized: "may not be redistributed as-is").

    python3 tools/fetch_ext_assets.py                 # every item in assets/ext-manifest.json -> assets/ext/<id>/
    python3 tools/fetch_ext_assets.py --only fs_sky_clouds_09,fs_anchor_01_m29
    python3 tools/fetch_ext_assets.py --list          # what is installed
    SKETCHFAB_TOKEN=... python3 tools/fetch_ext_assets.py   # also fetches the manifest's "sketchfab" entries (CC0 / CC-BY only)

assets/ext/ is git-ignored. Each item is checked against its sha256 (a changed upstream file is skipped, so a render never
silently changes look; --accept-changed takes it anyway and prints the new hash for the manifest), only the "keep" files are
extracted, and the licence is written next to them. assets/ext/index.json lists what is installed; the page library
(prototypes/ricks-look/assets.js) reads it and uses procedural assets for anything not listed, so a failed fetch never
breaks a render. Exit status is 0 unless --strict and something failed. Standard library only (runs on bare runners).
"""
import argparse, hashlib, html, io, json, os, re, shutil, sys, tempfile, time, urllib.parse, urllib.request, zipfile

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(REPO, 'assets', 'ext-manifest.json')
DEST = os.path.join(REPO, 'assets', 'ext')
UA = {'User-Agent': 'asset-fetch/1.0'}


def get(url, headers=None, tries=3):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={**UA, **(headers or {})})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read(), r.headers.get('Content-Type', '')
        except Exception as e:  # network blips on runners: retry
            if k == tries - 1: raise
            print(f'  retry {url[:60]}...: {e}'); time.sleep(3 * (k + 1))


def download(url):
    data, ctype = get(url)
    # Google Drive answers big files with a "can't scan for viruses" page holding a confirm form
    if 'drive.google.com' in url and 'text/html' in ctype:
        page = data.decode('utf8', 'replace')
        form = re.search(r'<form[^>]+id="download-form"[^>]+action="([^"]+)"(.*?)</form>', page, re.S)
        if not form: raise RuntimeError('Google Drive returned a page without a download form')
        fields = dict(re.findall(r'<input[^>]+name="([^"]+)"[^>]+value="([^"]*)"', form.group(2)))
        data, ctype = get(html.unescape(form.group(1)) + '?' + urllib.parse.urlencode(fields))
    return data


def safe_extract(zf, member, root):
    """Extract one zip member under root; refuses absolute paths and '..' (zip slip)."""
    name = member.replace('\\', '/')
    if name.startswith('/') or '..' in name.split('/'): raise RuntimeError(f'unsafe path in archive: {member}')
    out = os.path.join(root, *name.split('/'))
    if not os.path.realpath(out).startswith(os.path.realpath(root) + os.sep): raise RuntimeError(f'unsafe path in archive: {member}')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with zf.open(member) as s, open(out, 'wb') as d: shutil.copyfileobj(s, d)
    return name


def licence_text(it):
    return '\n'.join([f"{it.get('kind', 'asset')} '{it['id']}' by {it.get('author', '?')}", f"Source: {it.get('page') or it.get('url')}",
                      f"Licence: {it.get('licence', '?')} {it.get('licence_url', '')}".rstrip(),
                      'Fetched by tools/fetch_ext_assets.py into a git-ignored folder. Do not commit or redistribute these files.', ''])


def fetch_files(it, dest, force=False, accept_changed=False):
    """An item made of plain files (no archive): "files": [{"url", "path", "sha256"}]. CC0 / CC-BY sources such as Poly Haven."""
    root = os.path.join(dest, it['id'])
    if not force and all(os.path.exists(os.path.join(root, f['path'])) for f in it['files']):
        print(f"ok   {it['id']} (cached)"); return True
    print(f"get  {it['id']} ({len(it['files'])} files)")
    tmp = tempfile.mkdtemp(prefix='fa_', dir=dest)
    try:
        for f in it['files']:
            name = f['path'].replace('\\', '/')
            if name.startswith('/') or '..' in name.split('/'): raise RuntimeError(f'unsafe path: {name}')
            data = download(f['url']); h = hashlib.sha256(data).hexdigest()
            if h != f['sha256']:
                print(f"  sha256 changed upstream for {name}: {h}")
                if not accept_changed: print('  skipped: check the new file, then update the manifest or pass --accept-changed'); return False
            out = os.path.join(tmp, *name.split('/')); os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'wb').write(data)
        open(os.path.join(tmp, 'LICENSE.txt'), 'w').write(licence_text(it))
        shutil.rmtree(root, ignore_errors=True); os.replace(tmp, root)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f"ok   {it['id']} ({len(it['files'])} files)"); return True


def fetch_item(it, dest, force=False, accept_changed=False):
    if 'files' in it: return fetch_files(it, dest, force, accept_changed)
    root = os.path.join(dest, it['id']); stamp = os.path.join(root, '.sha256')
    if not force and os.path.exists(stamp) and open(stamp).read().strip() == it['sha256'] and all(os.path.exists(os.path.join(root, f)) for f in it.get('keep', [])):
        print(f"ok   {it['id']} (cached)"); return True
    print(f"get  {it['id']} <- {it['url'][:80]}")
    data = download(it['url']); h = hashlib.sha256(data).hexdigest()
    if h != it['sha256']:
        print(f"  sha256 changed upstream: {h} (manifest {it['sha256']})")
        if not accept_changed: print('  skipped: check the new file, then update the manifest or pass --accept-changed'); return False
    tmp = tempfile.mkdtemp(prefix='fa_', dir=dest)
    try:
        zf = zipfile.ZipFile(io.BytesIO(data)); names = [n for n in zf.namelist() if not n.endswith('/')]
        keep = it.get('keep') or names; missing = [k for k in keep if k not in names]
        if missing: raise RuntimeError(f'not in archive: {missing}')
        for k in keep: safe_extract(zf, k, tmp)
        open(os.path.join(tmp, 'LICENSE.txt'), 'w').write(licence_text(it))
        open(os.path.join(tmp, '.sha256'), 'w').write(it['sha256'] if not accept_changed else h)
        shutil.rmtree(root, ignore_errors=True); os.replace(tmp, root)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f"ok   {it['id']} ({len(keep)} files)"); return True


# ---------------- Sketchfab (stub: runs only with SKETCHFAB_TOKEN; not exercised yet) ----------------
SF_API = 'https://api.sketchfab.com/v3/models/'
SF_OK = {'cc0': 'CC0 1.0', 'by': 'CC BY 4.0'}


def fetch_sketchfab(it, dest, token, credits):
    """Download a Sketchfab model by uid through the download API (glTF zip). Only CC0 / CC-BY; records the author."""
    meta = json.loads(get(SF_API + it['uid'])[0])
    slug = ((meta.get('license') or {}).get('slug') or '').lower()
    if slug not in SF_OK: print(f"skip {it['id']}: licence '{slug}' is not CC0 or CC-BY"); return False
    if not meta.get('isDownloadable'): print(f"skip {it['id']}: not downloadable"); return False
    user = meta.get('user') or {}
    dl = json.loads(get(SF_API + it['uid'] + '/download', {'Authorization': 'Token ' + token})[0])
    src = (dl.get('gltf') or dl.get('glb') or {}).get('url')
    if not src: print(f"skip {it['id']}: no glTF download offered"); return False
    data = get(src)[0]; root = os.path.join(dest, it['id']); tmp = tempfile.mkdtemp(prefix='fa_', dir=dest)
    try:
        if data[:4] == b'glTF': open(os.path.join(tmp, 'model.glb'), 'wb').write(data)
        else:
            zf = zipfile.ZipFile(io.BytesIO(data))
            for n in zf.namelist():
                if not n.endswith('/'): safe_extract(zf, n, tmp)
        rec = {'id': it['id'], 'uid': it['uid'], 'title': meta.get('name'), 'author': user.get('displayName') or user.get('username'),
               'author_url': user.get('profileUrl'), 'url': meta.get('viewerUrl'), 'licence': SF_OK[slug],
               'credit': f"\"{meta.get('name')}\" by {user.get('displayName') or user.get('username')} ({meta.get('viewerUrl')}), {SF_OK[slug]}"}
        open(os.path.join(tmp, 'LICENSE.txt'), 'w').write(licence_text({**it, 'author': rec['author'], 'page': rec['url'], 'licence': rec['licence']}))
        open(os.path.join(tmp, 'CREDIT.json'), 'w').write(json.dumps(rec, indent=1))
        shutil.rmtree(root, ignore_errors=True); os.replace(tmp, root)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    credits[it['id']] = rec; print(f"ok   {it['id']} (Sketchfab, {rec['licence']}, by {rec['author']})"); return True


def write_index(man, dest):
    idx = {}
    for it in man.get('items', []) + man.get('sketchfab', []):
        root = os.path.join(dest, it['id'])
        if not os.path.isdir(root): continue
        files = sorted(os.path.relpath(os.path.join(d, f), root).replace(os.sep, '/') for d, _, fs in os.walk(root) for f in fs if not f.startswith('.'))
        idx[it['id']] = {'kind': it.get('kind', 'model'), 'author': it.get('author'), 'licence': it.get('licence'), 'files': files}
    open(os.path.join(dest, 'index.json'), 'w').write(json.dumps(idx, indent=1))
    return idx


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--only', help='comma-separated item ids'); ap.add_argument('--force', action='store_true')
    ap.add_argument('--accept-changed', action='store_true'); ap.add_argument('--strict', action='store_true')
    ap.add_argument('--list', action='store_true'); ap.add_argument('--dest', default=DEST)
    a = ap.parse_args(); man = json.load(open(MANIFEST)); os.makedirs(a.dest, exist_ok=True)
    if a.list:
        for k, v in write_index(man, a.dest).items(): print(k, v['kind'], len(v['files']), 'files')
        return 0
    only = set(a.only.split(',')) if a.only else None; fails = []
    for it in man.get('items', []):
        if only and it['id'] not in only: continue
        try:
            if not fetch_item(it, a.dest, a.force, a.accept_changed): fails.append(it['id'])
        except Exception as e:
            print(f"FAIL {it['id']}: {e}"); fails.append(it['id'])
    sf = [it for it in man.get('sketchfab', []) if not only or it['id'] in only]
    if sf:
        token = os.environ.get('SKETCHFAB_TOKEN')
        if not token: print(f'skip {len(sf)} Sketchfab item(s): SKETCHFAB_TOKEN is not set')
        else:
            cp = os.path.join(a.dest, 'CREDITS.json'); credits = json.load(open(cp)) if os.path.exists(cp) else {}
            for it in sf:
                try:
                    if not fetch_sketchfab(it, a.dest, token, credits): fails.append(it['id'])
                except Exception as e:
                    print(f"FAIL {it['id']}: {e}"); fails.append(it['id'])
            open(cp, 'w').write(json.dumps(credits, indent=1))
    idx = write_index(man, a.dest)
    print(f"{len(idx)} asset(s) installed in {os.path.relpath(a.dest, REPO)}; failed: {', '.join(fails) or 'none'}")
    return 1 if (fails and a.strict) else 0


if __name__ == '__main__':
    sys.exit(main())
