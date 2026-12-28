// Fit worn things (masks, helmets, hats, glasses) to our characters' heads. Our heads are wide, flat, painted ovals whose FACE slides
// sideways when they turn while the outline stays put, so a model made for a human head never fits by scaling: it has to be re-shaped to
// the outline, lined up with the eyes and mouth, flattened in front of the face, and slid with the face on every turn. This does that.
//   const w = fitWorn(THREE, await A.loadModel('goalie_mask_vintage'), { kind: 'mask', eye: [0.27, 0.6], mouth: 0.25 });  X.addProp(w);
//   each frame, after c.place(...):  wear(c, w);            // on the head, following the turn     (k = 0..1 lifts it off, see below)
//   in a hand / on a table:          w.userData.rest(); w.position...                       // its own undistorted shape, real depth
// kind: 'mask' (covers the face from hairline to chin), 'glasses' (lenses on the eyes, arms to the head's edge), 'hat' (rim round the head),
//       'helmet' (like a hat but open to the brow, may cover ears and chin: give `bottom`).
// Landmarks are fractions of the model's own bounding box seen from the front (x from its middle 0..0.5, y from the bottom 0..1):
//   eye: [x, y] centre of the right eye hole / lens,  mouth: y,  rim: y of a hat's inner rim,  crown: y of the shell's top (below a strap or knob).  model must face +z (rotate it first).
//   lens: outer edge of a glasses lens in eye distances from the middle (2): everything inside keeps its shape, only the arms stretch.
// Other options (metres, head centre = 0): top, bottom, pad (how far past the head's edge), depth (thickness on the head), cutBack (drop
//   the triangles behind this fraction of its depth: the back of a helmet would otherwise show through the eye holes), z.
// CHECK every new item with fit-test.js: five head turns in close-up (how-to in README.md, "Things people wear").
const OW = 1.06, OH = 0.95, OTOP = 0.065, RK = 1.08, HZ = 0.055;   // the painted head oval and face frame: same numbers as sticky.js
export const EYE = [0.275 * RK, -0.05 * RK], MOUTH = -0.36 * RK;       // eye centre and mouth height at rest (x R)
export const headHalf = (R, y) => { const s = Math.max(-1, Math.min(1, -y / (OH * R))); return OW * R * (1 - OTOP * s) * Math.sqrt(1 - s * s); };   // half-width of the head at height y
export const faceTurn = (c) => { const m = c.decal.material.map, rp = m.repeat.x; return { s: ((0.5 - m.offset.x) / rp - 0.5) * 0.76 * Math.PI * RK * c.R, q: 1 / rp }; };   // face slide (m) and its squeeze
// where a point of a worn thing goes at this turn: the middle moves exactly with the eyes, the edge stays on the outline
export function warpX(x, edge, s, q) { const r = Math.min(1, Math.abs(x) / Math.max(1e-4, edge)), lim = 0.3 * edge, d = Math.max(-lim, Math.min(lim, s)) + x * (q - 1); return x + d * (1 - r * r * r); }
// outline of something that covers the face: hairline arch on top, the head's own edge from the temples down round the chin
export function maskEdge(R, o = {}) { const top = o.top ?? 0.7 * R, y0 = -0.07 * R, bot = o.bottom ?? -OH * R - 0.01, pad = o.pad ?? 0.008, n = 2.3, k = (OH * R) / -bot, w0 = headHalf(R, y0 * k) + pad;
  return { top, bot, half: (y) => y >= top || y <= bot ? 0 : y > y0 ? w0 * Math.pow(1 - Math.pow((y - y0) / (top - y0), n), 1 / n) : headHalf(R, y * k) + pad * Math.min(1, (y - bot) / 0.02) }; }
// base: rest positions (Float32Array), edge: per-vertex edge half-width. Rewrites x for the head's turn; skips the work while nothing changed
export function turnGeo(parts, c) { const { s, q } = faceTurn(c); for (const p of parts) { const key = s.toFixed(4) + q.toFixed(3); if (p.key === key) continue; p.key = key; const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, warpX(p.fit[i * 3], p.edge[i], s * p.follow, q), p.fit[i * 3 + 1], p.fit[i * 3 + 2]); a.needsUpdate = true; } }
export function fitWorn(T, model, o = {}) {
  const R = o.R ?? 0.27, kind = o.kind || 'mask', root = new T.Group(), src = []; model.updateMatrixWorld(true); const inv = model.matrixWorld.clone().invert();
  model.traverse(q => { if (!q.isMesh || !q.visible) return; let g = q.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, q.matrixWorld)); src.push([g, q]); });
  const box = new T.Box3(); src.forEach(([g]) => { g.computeBoundingBox(); box.union(g.boundingBox); }); const mid = (box.min.x + box.max.x) / 2, w = box.max.x - box.min.x, h = box.max.y - box.min.y, d = box.max.z - box.min.z, Y = (f) => box.min.y + f * h;
  // the model's own outline: half-width per height, smoothed
  const NB = 48, S = new Float32Array(NB + 1); const bin = (x, y) => { const b = Math.round((y - box.min.y) / h * NB); S[b] = Math.max(S[b], Math.abs(x - mid)); };
  src.forEach(([g]) => { const p = g.attributes.position, ix = g.index ? g.index.array : null, n = ix ? ix.length : p.count, at = (i) => ix ? ix[i] : i; for (let i = 0; i < n; i += 3) for (let e = 0; e < 3; e++) { const a = at(i + e), b = at(i + (e + 1) % 3), xa = p.getX(a), ya = p.getY(a), xb = p.getX(b), yb = p.getY(b), m = 1 + Math.floor(Math.abs(yb - ya) / h * NB); for (let k = 0; k <= m; k++) bin(xa + (xb - xa) * k / m, ya + (yb - ya) * k / m); } });
  for (let k = 0; k < 2; k++) { const c = S.slice(); for (let i = 0; i <= NB; i++) S[i] = Math.max(c[i], ((c[i - 1] ?? c[i]) + (c[i + 1] ?? c[i])) / 2); }
  const srcHalf = (y) => { const f = Math.max(0, Math.min(NB, (y - box.min.y) / h * NB)), i = Math.min(NB - 1, Math.floor(f)); return S[i] + (S[i + 1] - S[i]) * (f - i); };
  const pw = (v, A, B) => { let i = 0; while (i < A.length - 2 && v > A[i + 1]) i++; return B[i] + (B[i + 1] - B[i]) * (v - A[i]) / (A[i + 1] - A[i]); };   // piecewise-linear through landmarks
  const eye = o.eye || [0.25, 0.58], ex = eye[0] * w, tx = EYE[0] * R, ty = EYE[1] * R, z0 = HZ + (o.z ?? 0.008), depth = o.depth ?? (kind === 'mask' ? 0.03 : 0.08);
  let mapY, half, mapX;
  if (kind === 'mask' || kind === 'helmet') { const E = maskEdge(R, kind === 'helmet' ? { top: o.top ?? OH * R + 0.05, bottom: o.bottom, pad: o.pad ?? 0.03 } : o), A = [box.min.y], B = [E.bot]; if (o.mouth) { A.push(Y(o.mouth)); B.push(MOUTH * R); } A.push(Y(eye[1]), Y(o.crown ?? 1)); B.push(ty, E.top);
    mapY = (y) => pw(y, A, B); half = (y) => Math.max(0.004, E.half(y)); mapX = (a, sh, th) => sh <= ex * 1.15 || th <= tx * 1.15 ? a * th / Math.max(1e-4, sh) : a <= ex ? a * tx / ex : tx + (a - ex) * (th - tx) / (sh - ex); }
  else if (kind === 'glasses') { const k = tx / ex, th0 = headHalf(R, ty) + (o.pad ?? 0.004), sh0 = w / 2, LE = o.lens ?? 2; mapY = (y) => ty + (y - Y(eye[1])) * k; half = () => th0; mapX = (a) => a <= ex * LE ? a * k : pw(a, [ex * LE, Math.max(ex * LE * 1.01, sh0)], [ex * LE * k, Math.max(ex * LE * 1.01 * k, th0)]); }
  else { const rim = o.rim ?? 0.15, ry = o.top ?? 0.42 * R, k = (headHalf(R, ry) + (o.pad ?? 0.03)) / srcHalf(Y(rim) + h * 0.12); mapY = (y) => ry + (y - Y(rim)) * k * (o.tall ?? 0.65); half = () => w / 2 * k; mapX = (a) => a * k; }
  const cut = box.min.z + d * (o.cutBack ?? (kind === 'glasses' ? -1 : kind === 'mask' ? 0.2 : 0.4)), parts = [];
  for (const [g0, q] of src) { let g = g0; if (g.index) { const p = g.attributes.position, ix = g.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) if (Math.max(p.getZ(ix[i]), p.getZ(ix[i + 1]), p.getZ(ix[i + 2])) >= cut || [0, 1, 2].some(e => Math.abs(p.getX(ix[i + e]) - mid) > 0.8 * srcHalf(p.getY(ix[i + e])))) keep.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(keep); }
    const p = g.attributes.position, n = p.count, fit = new Float32Array(n * 3), rest = new Float32Array(n * 3), edge = new Float32Array(n), kr = (headHalf(R, ty) * 2) / w, my = (box.min.y + box.max.y) / 2, mz = (box.min.z + box.max.z) / 2;
    for (let i = 0; i < n; i++) { const x = p.getX(i) - mid, y = p.getY(i), z = p.getZ(i), yy = mapY(y), th = half(yy), xx = Math.sign(x) * mapX(Math.abs(x), srcHalf(y), th), zf = Math.max(0, (z - Math.max(box.min.z, cut)) / (box.max.z - Math.max(box.min.z, cut)));
      fit.set([xx, yy, z0 + zf * depth], i * 3); edge[i] = Math.max(th, Math.abs(xx)); rest.set([x * kr, (y - my) * kr, (z - mz) * kr], i * 3); }
    const m = new T.Mesh(g, q.material); m.castShadow = true; m.frustumCulled = false; m.userData.noCheck = true; root.add(m); parts.push({ geo: g, fit, rest, edge, follow: kind === 'hat' ? 0.5 : 1, key: '' }); }
  root.userData.fit = (c) => turnGeo(parts, c); root.userData.rest = () => { for (const p of parts) { if (p.key === 'rest') continue; p.key = 'rest'; const a = p.geo.attributes.position; a.array.set(p.rest); a.needsUpdate = true; } }; root.userData.rest(); return root; }
// put a fitted thing on (after c.place). o.off [x, y, z] moves it, o.rot tilts it: use both only while it is being put on or knocked off
export function wear(c, w, o = {}) { if (w.parent !== c.head) c.head.add(w); w.visible = true; w.userData.fit(c); w.position.set(...(o.off || [0, 0, 0])); w.rotation.set(0, 0, o.rot || 0); w.scale.setScalar(1); }
