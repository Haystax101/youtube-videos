// Pack Microsoft Rocketbox people (MIT) and their motion clips for prototypes/ricks-look/people3d.js.
//   git clone --depth 1 --filter=blob:none --no-checkout https://github.com/microsoft/microsoft-rocketbox RB   (then check out the folders you want)
//   npm i --prefix DEPS @gltf-transform/core@4 @gltf-transform/functions@4 @gltf-transform/extensions@4        (DEPS: any scratch folder)
//   DEPS=DEPS node tools/people-pack/pack.mjs person RB/Assets/Avatars/Professions/Gardener_Male_01 OUT_DIR
//   node tools/people-pack/pack.mjs clips OUT_DIR walk=RB/.../m_walk_neutral_01.max.fbx idle=RB/...
// person -> OUT_DIR/Gardener_Male_01.glb: one skinned mesh per material, welded, 40 ARKit face shapes (sparse), JPEG maps at 1024.
// clips  -> OUT_DIR/clips.json + clips.bin: 30 fps local bone rotations (int16) and hip position. Face bones are left out:
//           the face is driven by the shapes.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { createRequire } from 'module'; import { pathToFileURL } from 'url';
globalThis.window = globalThis; globalThis.self = globalThis; globalThis.document = { createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) };
globalThis.FileReader = class { readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend(); }); } };
const T = new URL('../../node_modules/three/', import.meta.url).href;
const THREE = await import(T + 'build/three.module.js'), { FBXLoader } = await import(T + 'examples/jsm/loaders/FBXLoader.js');
console.warn = () => {};
const readFBX = (f) => { const b = fs.readFileSync(f); return new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), ''); };
const KEEP = ['BrowDownLeft', 'BrowDownRight', 'BrowInnerUp', 'BrowOuterUpLeft', 'BrowOuterUpRight', 'CheekSquintLeft', 'CheekSquintRight', 'EyeBlinkLeft', 'EyeBlinkRight', 'EyeLookDownLeft', 'EyeLookDownRight', 'EyeLookInLeft',
  'EyeLookInRight', 'EyeLookOutLeft', 'EyeLookOutRight', 'EyeLookUpLeft', 'EyeLookUpRight', 'EyeSquintLeft', 'EyeSquintRight', 'EyeWideLeft', 'EyeWideRight', 'JawOpen', 'MouthFrownLeft', 'MouthFrownRight', 'MouthFunnel', 'MouthLeft',
  'MouthLowerDownLeft', 'MouthLowerDownRight', 'MouthPressLeft', 'MouthPressRight', 'MouthPucker', 'MouthSmileLeft', 'MouthSmileRight', 'MouthStretchLeft', 'MouthStretchRight', 'MouthUpperUpLeft', 'MouthUpperUpRight', 'NoseSneerLeft', 'NoseSneerRight', 'MouthClose'];

async function person(dir, out) {
  const { GLTFExporter } = await import(T + 'examples/jsm/exporters/GLTFExporter.js');
  const req = createRequire(path.resolve(process.env.DEPS || '.', 'x.js')), imp = (m) => import(pathToFileURL(req.resolve(m)).href);
  const { NodeIO } = await imp('@gltf-transform/core'), { weld, sparse, prune } = await imp('@gltf-transform/functions');
  const name = path.basename(dir), g = readFBX(path.join(dir, 'Export', name + '_facial.fbx')); g.animations = [];
  const skins = []; g.traverse((o) => { if (o.isSkinnedMesh) skins.push(o); });
  const texDir = path.join(dir, 'Textures'), tex = fs.readdirSync(texDir), mats = [];
  for (const sk of skins) { const geo = sk.geometry, ml = [].concat(sk.material), dict = sk.morphTargetDictionary, short = Object.fromEntries(Object.keys(dict).map((k) => [k.replace(/^.*AK_\d+_/, ''), dict[k]]));
    const groups = geo.groups.length ? geo.groups : [{ start: 0, count: geo.attributes.position.count, materialIndex: 0 }];
    ml.forEach((m, mi) => { const gs = groups.filter((q) => (q.materialIndex || 0) === mi); if (!gs.length) return;
      const idx = gs.flatMap((q) => Array.from({ length: q.count }, (_, i) => q.start + i)), sub = (a) => { const r = new a.array.constructor(idx.length * a.itemSize); idx.forEach((v, i) => { for (let k = 0; k < a.itemSize; k++) r[i * a.itemSize + k] = a.array[v * a.itemSize + k]; }); return new THREE.BufferAttribute(r, a.itemSize); };
      const ng = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) ng.setAttribute(k, sub(geo.attributes[k]));
      { const uv = ng.attributes.uv.array; for (let i = 1; i < uv.length; i += 2) uv[i] = 1 - uv[i]; }   // glTF counts v from the top
      const part = m.name.split(':')[0].replace(/^.*?_/, ''), isHead = part.startsWith('head'), opac = part.includes('opacity');
      const nm = new THREE.MeshStandardMaterial({ name: part, roughness: 0.8, metalness: 0 }); if (opac) { nm.alphaTest = 0.4; nm.side = THREE.DoubleSide; }
      const me = new THREE.SkinnedMesh(ng, nm); me.name = name + '_' + part;
      // only the parts a shape actually moves carry shapes
      const mt = KEEP.filter((k) => short[k] !== undefined).map((k) => { const a = sub(geo.morphAttributes.position[short[k]]); a.name = k; return a; });
      if (mt.some((a) => a.array.some((v) => Math.abs(v) > 1e-3))) { ng.morphAttributes.position = mt; ng.morphTargetsRelative = true; me.updateMorphTargets(); me.morphTargetDictionary = Object.fromEntries(mt.map((a, i) => [a.name, i])); }
      sk.parent.add(me); me.position.copy(sk.position); me.quaternion.copy(sk.quaternion); me.scale.copy(sk.scale); me.bind(sk.skeleton, sk.bindMatrix);
      mats.push({ part, opac, isHead }); }); sk.removeFromParent(); }
  g.updateMatrixWorld(true);
  const glb = await new GLTFExporter().parseAsync(g, { binary: true, onlyVisible: false });
  const io = new NodeIO(), doc = await io.readBinary(new Uint8Array(glb)), tmp = fs.mkdtempSync('/tmp/pp-');
  await doc.transform(weld());   // no dedup(): it merges the still untextured head and body materials
  for (const m of doc.getRoot().listMaterials()) { const part = m.getName();
    const put = (kind, size) => { const f = tex.find((x) => new RegExp(`_${part}_${kind}\\.tga$`, 'i').test(x)); if (!f) return null; const alpha = part.includes('opacity') && kind === 'color', o = path.join(tmp, `${part}_${kind}.${alpha ? 'png' : 'jpg'}`);
      execFileSync('python3', ['-I', '-c', `import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]);im=im.convert("RGBA" if sys.argv[2].endswith("png") else "RGB");im.thumbnail((${size},${size}),Image.LANCZOS);im.save(sys.argv[2],quality=88)`, path.join(texDir, f), o]);
      return doc.createTexture(f).setImage(new Uint8Array(fs.readFileSync(o))).setMimeType(alpha ? 'image/png' : 'image/jpeg'); };
    const c = put('color', 1024), n = put('normal', 1024); if (c) m.setBaseColorTexture(c).setBaseColorFactor([1, 1, 1, 1]); else console.log('  no colour map for', part); if (n) m.setNormalTexture(n); }
  await doc.transform(prune({ keepLeaves: true }), sparse({ ratio: 0.5 }));
  fs.mkdirSync(out, { recursive: true }); const f = path.join(out, name + '.glb'), bytes = await io.writeBinary(doc); fs.writeFileSync(f, bytes); console.log(name, (bytes.length / 1e6).toFixed(2), 'MB', mats.map((m) => m.part).join(' '));
}

function clips(out, list) {
  const SKIP = /Footsteps|Nub|Eye|Jaw|Lip|Tongue|Mouth|Masseter|Caninus|Cheek|brow|Nose|Ponytail|Prop/i, meta = { fps: 30, bones: null, clips: {} }, chunks = []; let off = 0;
  for (const a of list) { const [k, f] = a.split(/=(.*)/s), g = readFBX(f), c = g.animations[0], tr = Object.fromEntries(c.tracks.map((t) => [t.name, t]));
    if (!meta.bones) meta.bones = Object.keys(tr).filter((n) => n.endsWith('.quaternion') && !SKIP.test(n)).map((n) => n.slice(0, -11));
    const N = Math.round(c.duration * 30) + 1, B = meta.bones.length, W = 4 * B + 3, d = new Int16Array(N * W);
    const it = meta.bones.map((n) => tr[n + '.quaternion'] && new THREE.QuaternionLinearInterpolant(tr[n + '.quaternion'].times, tr[n + '.quaternion'].values, 4)), pi = new THREE.LinearInterpolant(tr['Bip01.position'].times, tr['Bip01.position'].values, 3);
    const p = []; for (let i = 0; i < N; i++) { const t = Math.min(c.duration, i / 30); it.forEach((q, j) => { const v = q ? q.evaluate(t) : [0, 0, 0, 1]; for (let m = 0; m < 4; m++) d[i * W + j * 4 + m] = Math.round(v[m] * 32767); }); p.push([...pi.evaluate(t)]); }
    // travel: the straight-line drift of the hips (cm per clip) is taken out, so walkers move by the shot's own path
    const tz = Math.abs(p[N - 1][2] - p[0][2]) > 30 ? p[N - 1][2] - p[0][2] : 0; for (let i = 0; i < N; i++) { const v = [p[i][0], p[i][1], p[i][2] - tz * i / (N - 1)]; for (let m = 0; m < 3; m++) d[i * W + 4 * B + m] = Math.round(v[m] * 100); }
    meta.clips[k] = { off, frames: N, travel: +tz.toFixed(2), src: path.basename(f) }; off += d.length; chunks.push(Buffer.from(d.buffer)); }
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'clips.json'), JSON.stringify(meta)); const b = Buffer.concat(chunks); fs.writeFileSync(path.join(out, 'clips.bin'), b);
  console.log('clips', Object.entries(meta.clips).map(([k, c]) => `${k}:${c.frames}f/${c.travel}`).join(' '), 'bones', meta.bones.length, (b.length / 1e6).toFixed(2), 'MB');
}
const [mode, a, b, ...rest] = process.argv.slice(2);
if (mode === 'person') await person(a, b); else if (mode === 'clips') clips(a, [b, ...rest]); else console.log('see the header');
