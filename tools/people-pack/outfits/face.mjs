// Friendlier head geometry for a packed person, after face.py: eyes a fifth bigger, a softer nose, smiles and brows that read
// on a phone. Every face shape is reshaped with the head, so blinks and speech still close properly.
//   DEPS=DEPS node tools/people-pack/outfits/face.mjs IN.glb FACE_DIR OUT.glb [eyes=1.2]
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { pathToFileURL } from 'url';
const req = createRequire(path.resolve(process.env.DEPS || '.', 'x.js')), imp = (m) => import(pathToFileURL(req.resolve(m)).href);
const { NodeIO } = await imp('@gltf-transform/core'), { sparse } = await imp('@gltf-transform/functions');
const [, , src, dir, out, eyes = '1.2'] = process.argv, io = new NodeIO(), doc = await io.read(src), root = doc.getRoot(), EYE = +eyes;
const node = root.listNodes().find((n) => n.getMesh() && n.getMesh().listPrimitives()[0].listTargets().length), mesh = node.getMesh(), p = mesh.listPrimitives()[0];
const P = p.getAttribute('POSITION'), A = P.getArray().slice(), UV = p.getAttribute('TEXCOORD_0').getArray(), n = A.length / 3, names = mesh.getExtras().targetNames, T = p.listTargets().map((t) => t.getAttribute('POSITION').getArray().slice());
// eyeballs: their own island low on the left of the map. File space: x = side, -y = front, z = up, cm
const ball = [...Array(n).keys()].filter((i) => UV[i * 2] > 0.2 && UV[i * 2] < 0.36 && UV[i * 2 + 1] > 0.84), C = [-1, 1].map((s) => { const q = ball.filter((i) => A[i * 3] * s > 0); return [0, 1, 2].map((k) => q.reduce((a, i) => a + A[i * 3 + k], 0) / q.length); });
console.log('eyes at', C.map((c) => c.map((x) => x.toFixed(1)).join(' ')).join(' | '), 'targets', names.length);
const isBall = new Set(ball), sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, B = A.slice(), K = new Float32Array(n), tipY = Math.min(...[...Array(n).keys()].map((i) => A[i * 3 + 1])), tip = [...Array(n).keys()].find((i) => A[i * 3 + 1] === tipY);
for (let i = 0; i < n; i++) { const c = C[A[i * 3] > 0 ? 1 : 0], d = [0, 1, 2].map((k) => A[i * 3 + k] - c[k]), r = Math.hypot(d[0], d[2]) , f = isBall.has(i) ? 1 : d[1] > 2.2 ? 0 : sm((3.6 - r) / 2.0); K[i] = 1 + (EYE - 1) * f; for (const k of [0, 1, 2]) B[i * 3 + k] = c[k] + d[k] * K[i];
  // nose: a little shorter and rounder
  const e = [0, 1, 2].map((k) => A[i * 3 + k] - A[tip * 3 + k]), g = isBall.has(i) ? 0 : sm((2.6 - Math.hypot(...e)) / 2.6); B[i * 3 + 1] += 0.35 * g; B[i * 3 + 2] += 0.12 * g; }
const BOOST = [[/^MouthSmile/, 1.5], [/^BrowOuterUp|^BrowDown/, 1.35], [/^CheekSquint/, 1.25]];
T.forEach((t, j) => { const b = (BOOST.find(([r]) => r.test(names[j])) || [0, 1])[1]; for (let i = 0; i < t.length; i++) t[i] *= K[(i / 3) | 0] * b; p.listTargets()[j].getAttribute('POSITION').setArray(t); });
// the scan's two halves differ, so its smile is a smirk: every left/right pair is averaged with its mirror image, and the face too
const mir = new Int32Array(n).fill(-1); let miss = 0; for (let i = 0; i < n; i++) { let bd = 0.5, bi = -1; for (let j = 0; j < n; j++) { if (isBall.has(i) !== isBall.has(j)) continue; const d = Math.hypot(A[i * 3] + A[j * 3], A[i * 3 + 1] - A[j * 3 + 1], A[i * 3 + 2] - A[j * 3 + 2]) + 4 * Math.hypot(isBall.has(i) ? 0 : UV[i * 2] + UV[j * 2] - 1, UV[i * 2 + 1] - UV[j * 2 + 1]); if (d < bd) { bd = d; bi = j; } } mir[i] = bi; if (bi < 0) miss++; }
console.log('without a mirror vertex:', miss, 'of', n);
const half = (a, b) => { const o = a.slice(); for (let i = 0; i < n; i++) if (mir[i] >= 0) for (const k of [0, 1, 2]) o[i * 3 + k] = (a[i * 3 + k] + (k ? 1 : -1) * b[mir[i] * 3 + k]) / 2; return o; };
names.forEach((nm, j) => { if (/Look|(Left|Right)$/.test(nm) && !/Left$/.test(nm) || /Look|^MouthLeft/.test(nm)) return; const q = /Left$/.test(nm) ? names.indexOf(nm.replace(/Left$/, 'Right')) : j; if (q < 0) return; const [a, b] = [half(T[j], T[q]), half(T[q], T[j])]; T[j] = a; T[q] = b; p.listTargets()[j].getAttribute('POSITION').setArray(a); p.listTargets()[q].getAttribute('POSITION').setArray(b); });
B.set(half(B, B));
P.setArray(B); const m = p.getMaterial(); m.getBaseColorTexture().setImage(new Uint8Array(fs.readFileSync(dir + '/head_color.jpg'))).setMimeType('image/jpeg'); m.getNormalTexture().setImage(new Uint8Array(fs.readFileSync(dir + '/head_normal.jpg'))).setMimeType('image/jpeg');
await doc.transform(sparse({ ratio: 0.5 })); const b = await io.writeBinary(doc); fs.writeFileSync(out, b); console.log(out, (b.length / 1e6).toFixed(2), 'MB');
