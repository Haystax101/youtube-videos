// A 1714 warship hull ("galley" frigate) for the Ricks look (EP023): a pointed bow with a raked stem post and a
// figurehead, a sheer rising fore and aft, a V-to-round planked hull in warm wood (kit planks v3 with nails), a painted
// topside band over a proud wale stripe, a row of square gunports with hinged lids (red inside), a stern castle with
// raised quarter bulwarks, quarter-gallery windows and a flat transom with two rows of windows. Reads as a wooden
// sailing warship from every side, including bow-on. Damage state: scorch blotches, splintered shot holes, lids
// knocked off / hanging.
//
//   import { galleyHull } from '../../prototypes/ricks-look/ship.js';
//   const H = galleyHull(THREE, { Ls: 18, B: 2.9, deck: 1.5, keel: -1.6, band: '#1f3f78', wale: '#e8c04a', ports: [-5.6, -3.2, -0.8, 4.6], nPorts: 6, inside: plankTex });
//   ship.add(H);      // ship-local frame: bow toward +x, deck at y = deck, waterline y = 0, centreline z = 0
//   H.userData.hw(x)          half-beam at the gunwale (never below .16 m, so a deck outline inset by .12 stays valid)
//   H.userData.sheer(x)       sheer rise over the base gunwale height deck + .72 (fore and aft)
//   H.userData.top(x)         gunwale height at x;  .waleY(x) wale centre;  .castleX: castle front edge (x)
//   H.userData.ports          [{ x, s, lid (Group, rotation.x = open angle), pos (Vector3 port centre, outside) }]
//   H.userData.setDamage(k)   0 fresh .. 1 wreck: k > .2 scorch + shot holes, k > .5 lids off / hanging askew
//   H.userData.sternWindows   glass meshes (MeshStandard, emissive): set emissiveIntensity at night
// Options: { Ls 18, B 2.9, deck 1.5, keel -1.6, band (topside paint), wale (stripe), wood (planks base '#b8804a'),
//   ports (x list: every gun position gets a port), nPorts (fill to this many per side, evenly), castle true,
//   inside (a kit planks {map,normalMap} painted on the back faces = the bulwark seen from the deck), seed }
// Materials are MeshStandard (tone.js wraps them); custom surfaces carry no baked ink normals (silhouette + crease ink).

import * as K from './kit.js';

const TAU = Math.PI * 2;
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function galleyHull(THREE, o = {}) {
  const Ls = o.Ls ?? 18, B = o.B ?? 2.9, DECK = o.deck ?? 1.5, KEEL = o.keel ?? -1.6, TOPB = DECK + 0.72, seed = o.seed ?? 5;
  const g = new THREE.Group(); g.name = 'galleyHull';
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // ---- lines
  const hw = (x) => { const k = (x + Ls / 2) / Ls; let w; if (k > 0.58) { const b = Math.min(1, (k - 0.58) / 0.42); w = B * Math.pow(Math.max(0, 1 - Math.pow(b, 1.7)), 0.75); } else w = B * (0.78 + 0.22 * Math.sin(Math.min(1, k / 0.58) * Math.PI / 2)); return Math.max(0.16, w); };
  const sheer = o.sheer || ((x) => { const k = x / (Ls / 2); return 0.25 * k * k + (k < 0 ? 0.35 * k * k : 0.2 * k * k * k); });
  const top = (x) => TOPB + sheer(x);
  const bot = (x) => { const k = (x + Ls / 2) / Ls; let b = KEEL; if (k > 0.74) b += Math.pow((k - 0.74) / 0.26, 1.7) * (top(x) - KEEL) * 0.82; if (k < 0.05) b += (0.05 - k) / 0.05 * 0.5; return b; };
  // hull surface: station x, height y (bot..top) -> half-breadth z >= 0. Sharp V forward, round bilge amidships, slight tumblehome
  const half = (x, y) => { const k = (x + Ls / 2) / Ls, b = bot(x), t = top(x), v = Math.max(0, Math.min(1, (y - b) / Math.max(0.05, t - b))), sharp = sstep(0.55, 0.97, k);
    const round = Math.sqrt(Math.max(0, 1 - Math.pow(1 - v, 2.4))), vee = Math.pow(v, 0.85); return hw(x) * (round * (1 - sharp) + vee * sharp) * (1 - 0.07 * sstep(0.72, 1, v)); };
  const waleY = (x) => DECK - 0.22 + sheer(x) * 0.8;
  const NX = 80;
  const xs = []; for (let i = 0; i <= NX; i++) { const u = i / NX; xs.push(-Ls / 2 + (u < 0.5 ? u : 0.5 + (1 - Math.pow(1 - (u - 0.5) * 2, 1.6)) * 0.5) * Ls); }   // denser toward the bow
  // a strip of hull between y0(x) and y1(x) on one side (s = +1 / -1), push = outward offset (m); uv in metres (u along x, v up)
  function strip(y0f, y1f, s, { NV = 10, push = 0, uvS = [3, 2.24] } = {}) {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= NX; i++) { const x = xs[i], b = bot(x), t = top(x), y0 = Math.max(b, Math.min(t, y0f(x))), y1 = Math.max(y0, Math.min(t + (o._ext || 0), y1f(x)));
      for (let j = 0; j <= NV; j++) { const y = y0 + (y1 - y0) * j / NV, z = half(x, Math.min(y, t)) + push; pos.push(x, y, s * z); uv.push(x / uvS[0], y / uvS[1]); } }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, c = a + NV + 1; s > 0 ? idx.push(a, c, a + 1, c, c + 1, a + 1) : idx.push(a, a + 1, c, c, a + 1, c + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; }
  // ---- materials
  const NS = new THREE.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
  const tex = (base, sd, extra = {}) => K.planks(THREE, { base, n: 8, seed: sd, joists: 2, ...extra });
  const wood = new THREE.MeshStandardMaterial({ ...tex(o.wood || '#b8804a', seed + 1), roughness: 0.7, normalScale: NS, side: THREE.DoubleSide });
  const band = new THREE.MeshStandardMaterial({ ...tex(o.band || '#1f3f78', seed + 2, { vary: 0.08 }), roughness: 0.6, normalScale: NS, side: THREE.DoubleSide });
  if (o.inside) K.insideFace(THREE, band, o.inside, { repeat: [1, 1] });
  const waleM = new THREE.MeshStandardMaterial({ ...tex(o.wale || '#e8c04a', seed + 3, { vary: 0.06, nails: false }), roughness: 0.5, normalScale: NS });
  const dark = new THREE.MeshStandardMaterial({ color: '#6a4426', roughness: 0.7 }), gold = new THREE.MeshStandardMaterial({ color: o.wale || '#e8c04a', roughness: 0.45, metalness: 0.15 });
  const recess = new THREE.MeshStandardMaterial({ color: '#3a2416', roughness: 0.9 }), lidIn = new THREE.MeshStandardMaterial({ color: '#c0302a', roughness: 0.6 });
  const glass = new THREE.MeshStandardMaterial({ color: '#ffe2a0', emissive: '#ffb84a', emissiveIntensity: 0.15, roughness: 0.2 });
  const add = (geo, m, cast = true) => { const me = new THREE.Mesh(geo, m); me.castShadow = cast; me.receiveShadow = true; g.add(me); return me; };
  const box = (w, h, d, m, p = g) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.castShadow = me.receiveShadow = true; p.add(me); return me; };
  // ---- hull: wood below the wale, wale stripe (proud), painted topsides to the gunwale
  for (const s of [-1, 1]) {
    add(strip(bot, (x) => waleY(x) - 0.1, s, { NV: 14 }), wood);
    add(strip((x) => waleY(x) - 0.12, (x) => waleY(x) + 0.12, s, { NV: 3, push: 0.05 }), waleM);
    add(strip((x) => waleY(x) + 0.1, top, s, { NV: 6 }), band);
    // a thin second stripe at the gunwale (cap rail sits on it) and a dark waterline band
    add(strip((x) => top(x) - 0.08, top, s, { NV: 1, push: 0.025 }), gold);
    add(strip((x) => -0.06, (x) => 0.1, s, { NV: 1, push: 0.012 }), dark);
  }
  // ---- stem post with a cutwater, figurehead, head rails, catheads
  { const pts = []; for (let i = 0; i <= 14; i++) { const k = 0.8 + i / 14 * 0.2, x = -Ls / 2 + k * Ls; pts.push(V(x + 0.08, bot(x) + 0.05, 0)); }
    const x1 = Ls / 2; pts.push(V(x1 + 0.25, top(x1) + 0.35, 0), V(x1 + 0.42, top(x1) + 0.85, 0), V(x1 + 0.3, top(x1) + 1.05, 0));
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.13, 8), dark);
    const fh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), gold); fh.position.set(x1 + 0.38, top(x1) + 0.62, 0); fh.scale.set(1.2, 1, 0.9); fh.castShadow = true; g.add(fh);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.14, 10), gold); crown.position.set(x1 + 0.42, top(x1) + 0.86, 0); g.add(crown);
    for (const s of [-1, 1]) { const hx = Ls / 2 - 2.2, rp = [V(x1 + 0.3, top(x1) + 0.55, 0), V(x1 - 0.4, top(x1 - 0.4) + 0.15, s * (hw(x1 - 0.4) + 0.08)), V(hx, top(hx) - 0.2, s * (hw(hx) + 0.06))];
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 24, 0.035, 6), gold);
      const rp2 = rp.map((p, i) => p.clone().add(V(0, -0.35 - i * 0.05, 0))); rp2[0].y = top(x1) + 0.2; add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp2), 24, 0.03, 6), gold);
      const cx = Ls / 2 - 2.6, ch = box(0.2, 0.2, 0.55, dark); ch.position.set(cx, top(cx) - 0.05, s * (hw(cx) + 0.12)); ch.rotation.x = s * 0.15; } }
  // ---- gunports (square, with hinged lids, red inside) on the painted band
  const portY = (x) => DECK + 0.42 + sheer(x) * 0.15, ports = [], plist = [...(o.ports || [])].sort((a, b) => a - b);
  const want = Math.max(plist.length, o.nPorts ?? 6); for (let i = 0; plist.length < want && i < 40; i++) { const x = -Ls / 2 + 4.6 + ((i * 0.618) % 1) * (Ls - 8.4); if (plist.every(p => Math.abs(p - x) > 1.3)) plist.push(x); }
  const castleX = -Ls / 2 + 3.8;
  for (const x of plist) for (const s of [-1, 1]) { if (x < -Ls / 2 + 2.3) continue; const y = portY(x), z = half(x, y), dz = (half(x, y + 0.05) - half(x, y - 0.05)) / 0.1;
    const n = V(-(half(x + 0.05, y) - half(x - 0.05, y)) / 0.1 * 0, -dz * 0.3, 1).normalize(), pg = new THREE.Group(); pg.position.set(x, y, s * (z + 0.06)); pg.rotation.y = s > 0 ? 0 : Math.PI; pg.rotation.x = -Math.atan(dz) * 0.6; g.add(pg); void n;
    const fr = box(0.62, 0.56, 0.07, gold, pg); fr.position.z = 0.02; const rc = box(0.46, 0.4, 0.08, recess, pg); rc.position.z = 0.04;
    const lid = new THREE.Group(); lid.position.set(0, 0.27, 0.08); pg.add(lid); const lo = box(0.52, 0.46, 0.05, band, lid); lo.position.set(0, -0.23, 0.03); const li = box(0.46, 0.4, 0.02, lidIn, lid); li.position.set(0, -0.23, -0.005);
    lid.rotation.x = -1.05; lid.userData.open = -1.05; ports.push({ x, s, lid, pos: V(x, y, s * (z + 0.1)) }); }
  // ---- stern castle: raised quarter bulwarks, quarter galleries, a flat transom with two rows of windows, a tafrail
  const sternWindows = [];
  if (o.castle !== false) { const CH = 1.05, x0 = -Ls / 2, cz = (x) => hw(x) * 0.93;
    for (const s of [-1, 1]) { const pos = [], uv = [], idx = [], N = 16; for (let i = 0; i <= N; i++) { const x = x0 + (castleX - x0) * i / N, rise = CH * (1 - sstep(0.75, 1, i / N) * 0.75);
        for (const [yy, j] of [[top(x) - 0.02, 0], [top(x) + rise, 1]]) { pos.push(x, yy, s * cz(x)); uv.push(x / 3, yy / 2.24); void j; } }
      for (let i = 0; i < N; i++) { const a = i * 2, c = a + 2; s > 0 ? idx.push(a, c, a + 1, c, c + 1, a + 1) : idx.push(a, a + 1, c, c, a + 1, c + 1); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); add(geo, band);
      const rail = []; for (let i = 0; i <= N; i++) { const x = x0 + (castleX - x0) * i / N; rail.push(V(x, top(x) + CH * (1 - sstep(0.75, 1, i / N) * 0.75) + 0.03, s * cz(x))); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail), 40, 0.06, 6), gold);
      // quarter gallery: a box bulging from the side near the stern with three windows and a domed gold top
      const gx = x0 + 1.3, gy = top(gx) - 0.1, gz = hw(gx) + 0.18, qg = box(1.6, 1.1, 0.4, band); qg.position.set(gx, gy, s * gz);
      const qt = box(1.7, 0.12, 0.5, gold); qt.position.set(gx, gy + 0.6, s * gz); const qb = box(1.4, 0.12, 0.44, gold); qb.position.set(gx, gy - 0.6, s * gz);
      for (const dx of [-0.5, 0, 0.5]) { const w = box(0.3, 0.5, 0.06, glass); w.position.set(gx + dx, gy + 0.05, s * (gz + 0.2)); sternWindows.push(w); const f = box(0.38, 0.58, 0.04, gold); f.position.set(gx + dx, gy + 0.05, s * (gz + 0.19)); }
      // the castle's front: a carved post
      const fp = box(0.14, CH + 0.2, 0.14, gold); fp.position.set(castleX, top(castleX) + CH * 0.3, s * cz(castleX)); }
    // transom: the section outline at the stern from the keel up to the castle top, extruded thin
    const sh = new THREE.Shape(), b0 = bot(x0), t0 = top(x0), yTop = t0 + CH + 0.25, N = 14; sh.moveTo(0, b0);
    for (let i = 0; i <= N; i++) { const y = b0 + (t0 - b0) * i / N; sh.lineTo(half(x0, y), y); } sh.lineTo(cz(x0), t0 + CH); sh.quadraticCurveTo(cz(x0) * 0.6, yTop + 0.25, 0, yTop + 0.3); sh.quadraticCurveTo(-cz(x0) * 0.6, yTop + 0.25, -cz(x0), t0 + CH);
    for (let i = N; i >= 0; i--) { const y = b0 + (t0 - b0) * i / N; sh.lineTo(-half(x0, y), y); }
    const tg = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 }); const tuv = tg.attributes.uv; for (let i = 0; i < tuv.count; i++) tuv.setXY(i, tuv.getX(i) / 3, tuv.getY(i) / 2.24);
    const tm = add(tg, band); tm.rotation.y = -Math.PI / 2; tm.position.x = x0 + 0.06;
    // lower transom in wood (below the wale), a gold frieze, two rows of windows, the tafrail crest
    const wy = waleY(x0); { const ls = new THREE.Shape(); ls.moveTo(0, b0); for (let i = 0; i <= N; i++) { const y = b0 + (wy - b0) * i / N; ls.lineTo(half(x0, y) + 0.01, y); } for (let i = N; i >= 0; i--) { const y = b0 + (wy - b0) * i / N; ls.lineTo(-half(x0, y) - 0.01, y); }
      const lg = new THREE.ShapeGeometry(ls); const luv = lg.attributes.uv; for (let i = 0; i < luv.count; i++) luv.setXY(i, luv.getX(i) / 3, luv.getY(i) / 2.24); const lm = add(lg, wood, false); lm.rotation.y = -Math.PI / 2; lm.position.x = x0 - 0.092; }
    for (const yy of [wy, t0 + 0.05]) { const fz = box(0.08, 0.14, half(x0, Math.min(yy, t0 - 0.01)) * 2 + 0.06, gold); fz.position.set(x0 - 0.09, yy, 0); }
    for (const [yy, n, ww] of [[t0 - 0.42, 4, 0.36], [t0 + 0.62, 3, 0.4]]) for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * (ww + 0.22); const w = box(0.06, 0.5, ww, glass); w.position.set(x0 - 0.1, yy, z); sternWindows.push(w); const f = box(0.04, 0.6, ww + 0.1, gold); f.position.set(x0 - 0.08, yy, z); }
    // the castle's forward bulkhead (seen from the deck and bow-on): red planks with a door, two windows and a gold rail
    { const bx = castleX + 0.02, wz = cz(castleX), bh = top(castleX) + CH * 0.25 - DECK, red = new THREE.MeshStandardMaterial({ ...(o.inside || tex('#9a3a26', seed + 4)), roughness: 0.75, normalScale: NS });
      const bk = box(0.08, bh, wz * 2 - 0.1, red); bk.position.set(bx, DECK + bh / 2, 0);
      const dr = box(0.1, 1.25, 0.7, dark); dr.position.set(bx + 0.02, DECK + 0.63, 0); const df = box(0.09, 1.37, 0.84, gold); df.position.set(bx + 0.01, DECK + 0.68, 0);
      for (const s of [-1, 1]) { const w = box(0.1, 0.4, 0.42, glass); w.position.set(bx + 0.02, DECK + 1.1, s * wz * 0.55); sternWindows.push(w); const f = box(0.09, 0.5, 0.52, gold); f.position.set(bx + 0.01, DECK + 1.1, s * wz * 0.55); }
      const rl = box(0.14, 0.1, wz * 2, gold); rl.position.set(bx, DECK + bh + 0.04, 0); }
    const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 20), gold); crest.rotation.z = Math.PI / 2; crest.position.set(x0 - 0.1, yTop + 0.02, 0); crest.castShadow = true; g.add(crest);
    for (const s of [-1, 1]) { const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), gold); lp.position.set(x0 - 0.12, yTop - 0.15, s * cz(x0) * 0.85); g.add(lp); }
  }
  // ---- damage: scorch blotches and splintered shot holes (decals on the hull surface), lids knocked off
  const dmg = new THREE.Group(); dmg.visible = false; g.add(dmg);
  const scorchTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = K.rng(seed * 7 + 1);
    for (let i = 0; i < 26; i++) { const cx = 128 + (r() - 0.5) * 130, cy = 128 + (r() - 0.5) * 90, rr = 20 + r() * 50, gr = x.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, 'rgba(40,28,22,.42)'); gr.addColorStop(0.5, 'rgba(70,46,30,.2)'); gr.addColorStop(1, 'rgba(70,46,30,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const scorchM = new THREE.MeshStandardMaterial({ map: scorchTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 });
  const holeShape = (r0, sp, rs) => { const s = new THREE.Shape(), r = K.rng(rs); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, q = r0 * (i % 2 ? 0.7 + r() * 0.2 : 1 + r() * sp); i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.8) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q * 0.8); } return s; };
  const splM = new THREE.MeshStandardMaterial({ color: '#e0b884', roughness: 0.8, side: THREE.DoubleSide }), holeM = new THREE.MeshStandardMaterial({ color: '#2a1a12', roughness: 0.9, side: THREE.DoubleSide });
  const onHull = (m, x, y, s, off) => { const z = half(x, y), nz = V((half(x - 0.05, y) - half(x + 0.05, y)) / 0.1 * s, (half(x, y - 0.05) - half(x, y + 0.05)) / 0.1, 0); const nrm = V(nz.x, nz.y, s).normalize(); m.position.set(x, y, s * z).addScaledVector(nrm, off); m.lookAt(m.position.clone().add(nrm)); dmg.add(m); return m; };
  { const r = K.rng(seed * 13 + 3); for (let i = 0; i < 14; i++) { const x = -Ls / 2 + 2 + r() * (Ls - 5), s = r() < 0.5 ? -1 : 1, y = 0.4 + r() * (top(x) - 0.6); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4 + r() * 1.2, 0.9 + r() * 0.7), scorchM); m.renderOrder = 2; onHull(m, x, Math.min(y, top(x) - 0.3), s, 0.03); m.rotateZ(r() * 3); }
    for (let i = 0; i < 10; i++) { const x = -Ls / 2 + 3 + r() * (Ls - 6), s = i % 2 ? -1 : 1, y = 0.5 + r() * (top(x) - 1.0), rr = 0.13 + r() * 0.08; onHull(new THREE.Mesh(new THREE.ShapeGeometry(holeShape(rr * 1.6, 0.9, i + 1)), splM), x, y, s, 0.035); onHull(new THREE.Mesh(new THREE.ShapeGeometry(holeShape(rr, 0.3, i + 30)), holeM), x, y, s, 0.045); } }
  g.userData = { hw, sheer, top, waleY, bot, half, castleX, ports, sternWindows, Ls, B, deck: DECK,
    setDamage(k) { dmg.visible = k > 0.2; const r = K.rng(seed * 3); ports.forEach((p, i) => { const v = r(); p.lid.visible = !(k > 0.5 && v < 0.3); p.lid.rotation.x = k > 0.5 && v > 0.7 ? 0.35 : p.lid.userData.open; p.lid.rotation.z = k > 0.5 && v > 0.7 ? 0.5 : 0; }); } };
  return g;
}
