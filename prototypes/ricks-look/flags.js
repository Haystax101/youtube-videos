// Period flags for EP023 (1714): painted canvas textures and a waving cloth mesh that can be lowered and swapped on
// camera. The wave is computed on the CPU (sine travelling from the hoist to the fly, growing toward the fly) so the
// ink pre-pass and the shadow map see the same shape as the colour pass.
//
//   import { makeFlag, flagCanvas, FLAG_KINDS } from '../../prototypes/ricks-look/flags.js';
//   const F = makeFlag(THREE, { kind: 'british', w: 2.4, h: 1.5 });   // hoist edge at x = 0, flag extends to +x
//   mast.add(F.root); F.root.position.set(0, topY, 0);
//   each frame: F.update(t);            // wave (F.wind 0..1.5 scales it; F.droop 0..1 makes it hang)
//   F.setKind('swedish');               // swap the painting (e.g. hidden at the bottom of the halyard)
//   F.setHoist(k);                      // 0..1: slide the flag down / up a halyard of F.halyard metres (default h * 4)
//   F.mesh, F.material, F.kind;  F.root.userData.flag = F
// Options: { kind, w, h, seg: [24, 12], wind: 1, droop: 0, speed: 1, halyard: h * 4, pole: false (adds a staff + finial
//   on the hoist side, for hand-held / wall flags), seed }
// kinds (FLAG_KINDS):
//   'dannebrog'   Danish-Norwegian naval ensign (Orlogsflag): red, white Nordic cross, swallow-tail with a tongue
//   'dannebrogPlain'  the plain rectangular Dannebrog (merchant / court use)
//   'swedish'     Swedish naval ensign: blue, yellow Nordic cross, three-tailed (tretungad)
//   'dutch'       Dutch tricolour, red-white-blue horizontal
//   'british'     1707 red ensign: red field, canton of the 1707 Union flag (St George over St Andrew, no St Patrick)
//   'white'       plain white (truce / signal)
//   'greek'       Greece: nine blue and white stripes, white cross on a blue canton (ep 027, 1920)
//   'union'       the 1801 Union Flag (St George, St Andrew and St Patrick), for hand flags of British diplomats
//   'french'      French tricolore, blue-white-red vertical
// Shapes with tails are cut out with the texture alpha (alphaTest .5): the ink pass and the shadows respect it.

const CACHE = new WeakMap();
export const FLAG_KINDS = ['dannebrog', 'dannebrogPlain', 'swedish', 'dutch', 'british', 'white', 'greek', 'union', 'french'];
const COL = { grBlue: '#1660b8', frBlue: '#21468b', frRed: '#d8262e', dkRed: '#c8102e', white: '#f6f2ea', seBlue: '#1f62b0', seYellow: '#f6c41e', nlRed: '#b8202c', nlBlue: '#1f3c88', ukRed: '#c8202c', ukBlue: '#1f2f7a' };

// draw a flag of `kind` into a 2D context w x h (alpha outside the cloth); used for textures and for painted flags elsewhere
export function flagCanvas(kind, w = 512, h = 320, seed = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const clipTails = (n, depth) => { x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); const seg = h / n;
    for (let i = 0; i < n; i++) { const y0 = i * seg, y1 = (i + 1) * seg; x.lineTo(w, y0 + (i ? 0 : 0)); x.lineTo(w - depth, y0 + seg / 2); x.lineTo(w, y1); } x.lineTo(0, h); x.closePath(); x.clip(); };
  x.save();
  if (kind === 'dannebrog') { // swallow-tail: notch cut from the fly, a tongue in the middle (Orlogsflag)
    x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w * 0.72, h * 0.43); x.lineTo(w * 0.86, h * 0.43); x.lineTo(w * 0.86, h * 0.57); x.lineTo(w * 0.72, h * 0.57); x.lineTo(w, h); x.lineTo(0, h); x.closePath(); x.clip(); }
  if (kind === 'swedish') clipTails(3, w * 0.22);
  const cross = (bg, fg, cx, t) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.fillRect(cx - t / 2, 0, t, h); x.fillRect(0, h / 2 - t / 2, w, t); };
  if (kind === 'dannebrog' || kind === 'dannebrogPlain') cross(COL.dkRed, COL.white, h * 0.5 + h * 0.07, h * 0.14);
  else if (kind === 'swedish') cross(COL.seBlue, COL.seYellow, h * 0.5 + h * 0.08, h * 0.2);
  else if (kind === 'dutch') { const s = h / 3; x.fillStyle = COL.nlRed; x.fillRect(0, 0, w, s + 1); x.fillStyle = COL.white; x.fillRect(0, s, w, s + 1); x.fillStyle = COL.nlBlue; x.fillRect(0, 2 * s, w, s); }
  else if (kind === 'british') { x.fillStyle = COL.ukRed; x.fillRect(0, 0, w, h); const cw = w * 0.45, ch = h * 0.5; x.save(); x.beginPath(); x.rect(0, 0, cw, ch); x.clip();
    x.fillStyle = COL.ukBlue; x.fillRect(0, 0, cw, ch); x.strokeStyle = COL.white; x.lineWidth = ch * 0.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(cw, ch); x.moveTo(cw, 0); x.lineTo(0, ch); x.stroke();
    x.fillStyle = COL.white; x.fillRect(cw / 2 - ch * 0.17, 0, ch * 0.34, ch); x.fillRect(0, ch / 2 - ch * 0.17, cw, ch * 0.34); x.fillStyle = COL.ukRed; x.fillRect(cw / 2 - ch * 0.1, 0, ch * 0.2, ch); x.fillRect(0, ch / 2 - ch * 0.1, cw, ch * 0.2); x.restore(); }
  else if (kind === 'greek') { const s = h / 9; for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? COL.white : COL.grBlue; x.fillRect(0, i * s, w, s + 1); }
    const c = s * 5; x.fillStyle = COL.grBlue; x.fillRect(0, 0, c, c); x.fillStyle = COL.white; x.fillRect(c / 2 - s / 2, 0, s, c); x.fillRect(0, c / 2 - s / 2, c, s); }
  else if (kind === 'union') { x.fillStyle = COL.ukBlue; x.fillRect(0, 0, w, h); const d = Math.hypot(w, h);
    x.strokeStyle = COL.white; x.lineWidth = h * 0.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke();
    x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.strokeStyle = COL.ukRed; x.lineWidth = h * 0.066; const o = h * 0.033 * d / w;
    x.beginPath(); x.moveTo(0, -o); x.lineTo(w / 2, h / 2 - o); x.moveTo(w / 2, h / 2 + o); x.lineTo(w, h + o); x.moveTo(w, o); x.lineTo(w / 2, h / 2 + o); x.moveTo(w / 2, h / 2 - o); x.lineTo(0, h - o); x.stroke(); x.restore();
    x.fillStyle = COL.white; x.fillRect(w / 2 - h * 0.167, 0, h * 0.333, h); x.fillRect(0, h / 2 - h * 0.167, w, h * 0.333);
    x.fillStyle = COL.ukRed; x.fillRect(w / 2 - h * 0.1, 0, h * 0.2, h); x.fillRect(0, h / 2 - h * 0.1, w, h * 0.2); }
  else if (kind === 'french') { const s = w / 3; x.fillStyle = COL.frBlue; x.fillRect(0, 0, s + 1, h); x.fillStyle = COL.white; x.fillRect(s, 0, s + 1, h); x.fillStyle = COL.frRed; x.fillRect(2 * s, 0, s, h); }
  else { x.fillStyle = COL.white; x.fillRect(0, 0, w, h); }
  // painted cloth: soft fold shading bands, weave blotches, a hoist tape (sleeve) on the left edge
  let s = seed * 9301; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 7; i++) { const cx = (i + 0.5) * w / 7 + (r() - 0.5) * 20, g = x.createLinearGradient(cx - w / 14, 0, cx + w / 14, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, `rgba(0,0,0,${0.05 + r() * 0.05})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - w / 14, 0, w / 7, h); }
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; x.beginPath(); x.ellipse(r() * w, r() * h, 10 + r() * 30, 6 + r() * 12, r() * 3, 0, 7); x.fill(); }
  x.fillStyle = '#e8e0cc'; x.fillRect(0, 0, w * 0.03, h); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(w * 0.03, 0, 2, h);
  x.restore(); return c;
}

function texFor(THREE, kind) { let m = CACHE.get(THREE); if (!m) CACHE.set(THREE, (m = {})); if (m[kind]) return m[kind];
  const t = new THREE.CanvasTexture(flagCanvas(kind, 512, 320, kind.length)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (m[kind] = t); }

export function makeFlag(THREE, { kind = 'dannebrog', w = 2.4, h = 1.5, seg = [24, 12], wind = 1, droop = 0, speed = 1, halyard = null, pole = false, seed = 1 } = {}) {
  const root = new THREE.Group(); root.name = 'flag-' + kind; const holder = new THREE.Group(); root.add(holder);
  const geo = new THREE.PlaneGeometry(w, h, seg[0], seg[1]); geo.translate(w / 2, -h / 2, 0);   // hoist at x = 0, top at y = 0
  const base = Float32Array.from(geo.attributes.position.array);
  const material = new THREE.MeshStandardMaterial({ map: texFor(THREE, kind), side: THREE.DoubleSide, roughness: 0.9, alphaTest: 0.5 });
  material.userData.toneWarm = 0.5;
  const mesh = new THREE.Mesh(geo, material); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.inkClass = 'silhouette'; holder.add(mesh);
  if (pole) { const pm = new THREE.MeshStandardMaterial({ color: '#7a5030', roughness: 0.7 }), gm = new THREE.MeshStandardMaterial({ color: '#e4b24a', roughness: 0.4, metalness: 0.2 });
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, h * 2.2, 8), pm); p.position.set(-0.02, -h * 1.1 + 0.05, 0); p.castShadow = true; root.add(p);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), gm); f.position.set(-0.02, 0.1, 0); root.add(f); }
  const F = { root, mesh, material, kind, wind, droop, speed, halyard: halyard ?? h * 4, hoist: 1,
    update(t) { const P = geo.attributes.position, a = P.array, wd = F.wind * (1 - F.droop), dr = F.droop;
      for (let i = 0; i < P.count; i++) { const x0 = base[i * 3], y0 = base[i * 3 + 1], u = x0 / w, v = -y0 / h;
        const amp = (0.04 + 0.11 * u) * w * wd, ph = t * 5.2 * F.speed - u * 7.5 + seed;
        const z = Math.sin(ph) * amp + Math.sin(ph * 1.9 + v * 2.2) * amp * 0.25;
        // droop: the fly falls and swings in toward the staff (hanging cloth)
        const hang = dr * u * u, x = x0 * (1 - 0.55 * hang) - Math.sin(u * Math.PI * 0.5) * 0, y = y0 - hang * w * 0.55 + Math.sin(ph * 0.5) * 0.02 * w * wd;
        a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z + dr * Math.sin(u * 9 + v * 2) * 0.03 * w; }
      P.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); },
    setKind(k) { F.kind = k; material.map = texFor(THREE, k); material.needsUpdate = true; root.name = 'flag-' + k; },
    setHoist(k) { F.hoist = Math.max(0, Math.min(1, k)); holder.position.y = -(1 - F.hoist) * F.halyard; } };
  root.userData.flag = F; F.update(0); return F;
}
