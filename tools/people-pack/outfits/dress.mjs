// Put an outfit (garment.py save()) on a packed person, keeping the skeleton, face shapes and skin weights untouched.
//   DEPS=DEPS node tools/people-pack/outfits/dress.mjs PERSON.glb OUTFIT_DIR OUT.glb        (DEPS: see ../pack.mjs)
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { pathToFileURL } from 'url';
const req = createRequire(path.resolve(process.env.DEPS || '.', 'x.js')), imp = (m) => import(pathToFileURL(req.resolve(m)).href);
const { NodeIO } = await imp('@gltf-transform/core'), { prune, sparse } = await imp('@gltf-transform/functions');
const [, , src, dir, out] = process.argv, io = new NodeIO(), doc = await io.read(src), root = doc.getRoot(), M = JSON.parse(fs.readFileSync(dir + '/outfit.json')), bin = fs.readFileSync(dir + '/outfit.bin');
const buffer = root.listBuffers()[0], skin = root.listSkins()[0], J = skin.listJoints().map((j) => j.getName()), jmap = M.bones.map((b) => J.indexOf(b));
const acc = (type, a) => doc.createAccessor().setType(type).setArray(a).setBuffer(buffer);
// vertices are stored in the mesh node's own space (Rocketbox: z up): world -> that space
const host = root.listNodes().find((n) => n.getSkin()), Wm = host.getWorldMatrix(), sc2 = Wm[0] ** 2 + Wm[1] ** 2 + Wm[2] ** 2;
const local = (a, dir) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i += 3) { const v = [0, 1, 2].map((k) => a[i + k] - (dir ? 0 : Wm[12 + k])); for (let c = 0; c < 3; c++) o[i + c] = (Wm[c * 4] * v[0] + Wm[c * 4 + 1] * v[1] + Wm[c * 4 + 2] * v[2]) / (dir ? Math.sqrt(sc2) : sc2); } return o; };
// the body under the clothes goes: nothing left to poke through
for (const node of root.listNodes()) { const m = node.getMesh(); if (!m) continue; const keep = M.keep[node.getName()] || M.keep[m.getName()]; if (!keep) { if (m.listPrimitives().some((p) => p.getAttribute('JOINTS_0'))) throw new Error('no keep list for ' + node.getName()); continue; }
  const set = new Set(); for (const c of keep) set.add([...local(c)].map((x) => Math.round(x * 50)).join());
  const has = (c) => { const r = c.map((x) => Math.round(x * 50)); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) if (set.has([r[0] + a, r[1] + b, r[2] + d].join())) return true; return false; };
  for (const p of m.listPrimitives()) { const I = p.getIndices().getArray(), P = p.getAttribute('POSITION').getArray(), o = []; for (let i = 0; i < I.length; i += 3) { const c = [0, 1, 2].map((k) => (P[I[i] * 3 + k] + P[I[i + 1] * 3 + k] + P[I[i + 2] * 3 + k]) / 3); if (has(c)) o.push(I[i], I[i + 1], I[i + 2]); } console.log(node.getName(), I.length / 3, '->', o.length / 3); p.setIndices(acc('SCALAR', new Uint16Array(o))); } }
const parent = root.listNodes().find((n) => n.listChildren().includes(host)) || null, scene = root.listScenes()[0], mats = {};
const tex = (f) => doc.createTexture(f).setImage(new Uint8Array(fs.readFileSync(path.join(dir, f)))).setMimeType('image/jpeg');
for (const [n, m] of Object.entries(M.materials)) { const x = doc.createMaterial(n).setRoughnessFactor(m.rough).setMetallicFactor(0).setDoubleSided(true);   // you can see up a sleeve
  if (m.flat) x.setBaseColorFactor([...m.flat, 1]); else x.setBaseColorTexture(tex(m.color)).setNormalTexture(tex(m.normal)); mats[n] = x; }
for (const it of M.items) { const get = (k, T) => { const [o, l] = it[k]; return new T(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + l)); }, joints = Uint16Array.from(get('joints', Uint16Array), (j) => jmap[j]); if (jmap.some((x) => x < 0)) throw new Error('bone missing');
  const w = get('weights', Float32Array); joints.forEach((_, i) => { if (!w[i]) joints[i] = 0; });
  const p = doc.createPrimitive().setMaterial(mats[it.mat]).setIndices(acc('SCALAR', it.n < 65536 ? new Uint16Array(get('index', Uint32Array)) : get('index', Uint32Array))).setAttribute('POSITION', acc('VEC3', local(get('position', Float32Array)))).setAttribute('NORMAL', acc('VEC3', local(get('normal', Float32Array), true))).setAttribute('JOINTS_0', acc('VEC4', joints)).setAttribute('WEIGHTS_0', acc('VEC4', w));
  if (!M.materials[it.mat].flat) p.setAttribute('TEXCOORD_0', acc('VEC2', get('uv', Float32Array)));
  const n = doc.createNode('wear_' + it.name).setMesh(doc.createMesh('wear_' + it.name).addPrimitive(p)).setSkin(skin).setTranslation(host.getTranslation()).setRotation(host.getRotation()).setScale(host.getScale()); (parent || scene).addChild(n); }
await doc.transform(prune({ keepLeaves: true }), sparse({ ratio: 0.5 })); const b = await io.writeBinary(doc); fs.writeFileSync(out, b); console.log(out, (b.length / 1e6).toFixed(2), 'MB');
