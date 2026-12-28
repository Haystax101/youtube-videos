// Shrink downloaded Sketchfab / Poly Haven glTF models into the small .glb files of the Ricks-look model pack.
//   node tools/model-pack/pack.mjs [--only name,name] [--shard 0/3] [--out DIR], then once: node tools/model-pack/pack.mjs --catalog      (sources in assets/ext/<src>/scene.gltf; see README.md here)
// Per model (models.json): keeps the chosen nodes, bakes skins and animation poses away, turns it so its front faces +z
// (vehicles: nose toward +x), scales it to its real size in metres, puts the base on y = 0, caps triangles and texture size,
// and writes a meshopt-compressed .glb with WebP textures. --catalog then writes prototypes/ricks-look/models/catalog.js.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, flatten, join, textureCompress, meshopt, metalRough, dequantize } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '../..'), EXT = path.join(REPO, 'assets/ext');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(REPO, 'prototypes/ricks-look/models/pack'))), only = arg('only') && new Set(arg('only').split(','));
const DEFS = JSON.parse(fs.readFileSync(path.join(HERE, 'models.json')));
await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const META = path.join(EXT, 'pack-meta'); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(META, { recursive: true });

// exact bounds from the vertices (gltf-transform's getBounds sums rotated boxes, which made cars with turned wheels float)
function getBounds(scene) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity], v = [];
  scene.traverse((n) => { const m = n.getMesh(); if (!m) return; const w = n.getWorldMatrix(); for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION');
    for (let i = 0; i < a.getCount(); i++) { a.getElement(i, v); for (let k = 0; k < 3; k++) { const q = w[k] * v[0] + w[4 + k] * v[1] + w[8 + k] * v[2] + w[12 + k]; if (q < min[k]) min[k] = q; if (q > max[k]) max[k] = q; } } } });
  return { min, max };
}
function triCount(doc) { let t = 0; const seen = (n) => { const m = n.getMesh(); if (m) for (const p of m.listPrimitives()) t += (p.getIndices() || p.getAttribute('POSITION')).getCount() / 3; n.listChildren().forEach(seen); };
  doc.getRoot().listScenes()[0].listChildren().forEach(seen); return Math.round(t); }

async function pack(name, d) {
  const doc = await io.read(path.join(EXT, d.src, 'scene.gltf')), root = doc.getRoot(), scene = root.listScenes()[0];
  doc.setLogger({ debug() {}, info() {}, warn() {}, error: console.error });
  root.listAnimations().forEach((a) => a.dispose());
  root.listNodes().forEach((n) => n.setSkin(null));
  const re = (s) => new RegExp(s, 'i');
  if (d.keep) root.listNodes().forEach((n) => { if (!n.getMesh()) return; let q = n, hit = false; while (q) { if (re(d.keep).test(q.getName())) hit = true; q = q.getParentNode?.(); } if (!hit) n.setMesh(null); });
  if (d.drop) root.listNodes().forEach((n) => { if (re(d.drop).test(n.getName())) n.traverse((c) => c.setMesh(null)); });
  if (d.dropMat) root.listMeshes().forEach((m) => m.listPrimitives().forEach((p) => { if (p.getMaterial() && re(d.dropMat).test(p.getMaterial().getName())) p.dispose(); }));
  await doc.transform(metalRough());
  // the page's toLook clamps roughness and removes metal, so those maps only cost size; buildings also lose their normal maps
  for (const m of root.listMaterials()) { m.setMetallicRoughnessTexture(null).setOcclusionTexture(null).setRoughnessFactor(Math.max(0.6, m.getRoughnessFactor())).setMetallicFactor(0); if (d.group === 'buildings') m.setNormalTexture(null); }
  await doc.transform(prune(), dequantize(), flatten(), dedup(), join({ keepNamed: false }), weld());
  const cap = d.tris || 30000, t0 = triCount(doc);
  if (t0 > cap) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: cap / t0, error: d.err || 0.004, lockBorder: false }));
  // turn, scale, centre: one parent node, so the mesh data itself stays quantisable
  const holder = doc.createNode(name); for (const c of scene.listChildren()) holder.addChild(c); scene.addChild(holder);
  const [rx, ry, rz] = (d.rot || [0, 0, 0]).map((a) => a * Math.PI / 360), cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  holder.setRotation([sx * cy * cz + cx * sy * sz, cx * sy * cz - sx * cy * sz, cx * cy * sz + sx * sy * cz, cx * cy * cz - sx * sy * sz]);
  let b = getBounds(scene), dim = b.max.map((v, i) => v - b.min[i]);
  if (d.scale) holder.setScale([d.scale, d.scale, d.scale]);
  if (d.size) { const s = d.size[1] / dim['xyz'.indexOf(d.size[0])]; holder.setScale([s, s, s]); }
  b = getBounds(scene); dim = b.max.map((v, i) => v - b.min[i]);
  holder.setTranslation([-(b.min[0] + b.max[0]) / 2, -b.min[1], -(b.min[2] + b.max[2]) / 2]);
  const tx = d.tex || (d.group === 'props' || d.group === 'interior' || d.group === 'sport' ? 768 : 1024);
  await doc.transform(prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [tx, tx], quality: 76, slots: /^(baseColor|emissive)/ }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [tx / 2, tx / 2], quality: 70, slots: /^(?!baseColor|emissive)/ }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const f = path.join(OUT, name + '.glb'); await io.write(f, doc);
  return { size: dim.map((v) => +v.toPrecision(3)), tris: triCount(doc), kb: Math.round(fs.statSync(f).size / 1024) };
}

const shard = (arg('shard', '0/1')).split('/').map(Number), names = Object.keys(DEFS).filter((n, i) => (!only || only.has(n)) && i % shard[1] === shard[0]); let bad = 0;
if (!process.argv.includes('--catalog')) for (const name of names) {
  const d = DEFS[name];
  try { const r = await pack(name, d); if (!r.tris) throw new Error('empty (check keep)'); fs.writeFileSync(path.join(META, name + '.json'), JSON.stringify(r)); console.log(name.padEnd(22), r.size.join(' x ').padEnd(22), r.tris, 'tris', r.kb, 'KB'); }
  catch (e) { bad++; console.log('FAIL', name, e.message); }
} else {   // node pack.mjs --catalog: collect the per-model .json files into the page library's catalogue
  const lines = [];
  for (const [name, d] of Object.entries(DEFS)) {
    const j = path.join(META, name + '.json'); if (!fs.existsSync(j)) { bad++; console.log('MISSING', name); continue; }
    const r = JSON.parse(fs.readFileSync(j)), cr = path.join(EXT, d.src, 'CREDIT.json'), c = fs.existsSync(cr) ? JSON.parse(fs.readFileSync(cr)) : null;
    lines.push(`  ${name}: ${JSON.stringify({ group: d.group, size: r.size, note: d.note, body: d.body, licence: c ? c.licence : 'CC0 1.0', source: c ? c.url : 'https://polyhaven.com/a/' + d.src.slice(3), credit: c && c.licence !== 'CC0 1.0' ? `"${c.title.trim()}" by ${c.author} (${c.url}), ${c.licence}` : undefined })},`);
  }
  fs.writeFileSync(path.join(REPO, 'prototypes/ricks-look/models/catalog.js'), `// GENERATED by "node tools/model-pack/pack.mjs --catalog" from tools/model-pack/models.json. Do not edit.
// name -> { group, size [x, y, z] in metres (front faces +z; vehicles: nose toward +x), note, body (material name pattern that
// loadModel's color option repaints), licence, source, credit (must go in the video description) }
export const CATALOG = {\n${lines.join('\n')}\n};\n`); 
  const { CATALOG } = await import(path.join(REPO, 'prototypes/ricks-look/models/catalog.js'));
  fs.writeFileSync(path.join(OUT, 'CREDITS.txt'), 'Every model here was resized, simplified and re-encoded from the source listed.\nCC BY 4.0: https://creativecommons.org/licenses/by/4.0/   CC0: https://creativecommons.org/publicdomain/zero/1.0/\n\n' + Object.entries(CATALOG).map(([k, v]) => `${k}.glb: ${v.credit || 'CC0 1.0, Poly Haven, ' + v.source}`).join('\n') + '\n');
  console.log(lines.length, 'models in the catalogue');
}
process.exit(bad ? 1 : 0);
