// "Sticky" characters (george, 29 Nov: get as close as we can to @heymiloq's look): a tall pill torso in a detailed
// costume, long thin ink stick legs and arms, a big pearly-white egg head with a drawn face, 3D hair and real hats.
// The 3D parts are toon-shaded with ink outlines so they read as drawn figures standing in a lit 3D set.
//
//   import { makeSticky } from '../../prototypes/sticky-look/sticky.js';
//   const p = makeSticky(THREE, { costume: { base: '#7a1f22', vest: '#e0b04a', buttons: '#f2d27a' }, hat: 'tricorn', hair: '#3a2416' });
//   scene.add(p.root);  each frame: p.pose('walk', t, { speed }); p.face('grin', t, talk); p.look(camera);
//   p.hat is the hat Group (or null). p.dropHat(scene) detaches it into the world (keeps its world transform).
//   p.hand('r') is a Group at the right hand for props.
//
// Units: metres, about 1.85 tall without a hat (feet at y = 0, facing +z). Head radius 0.235.

import { drawFace, inkMaterial, addInk } from '../smol-look/bighead.js';

const G = {};
function grad(THREE, key, stops) {   // soft 4-step toon ramp
  if (G[key]) return G[key];
  const d = new Uint8Array(stops.length * 4); stops.forEach((v, i) => d.set([v, v, v, 255], i * 4));
  const t = new THREE.DataTexture(d, stops.length, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return (G[key] = t);
}
// cloth/hat toon: a soft ramp (light shapes the form, like the reference's figures) and a little self-light so shadows stay coloured
export function cloth(THREE, color, extra = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: grad(THREE, 'c', [120, 150, 205, 238, 255]), emissive: new THREE.Color(color).multiplyScalar(0.10), ...extra });
}
const INK = '#1a1316';

// ---------- costume texture (front of the torso is u = 0.5 after the lathe is turned round) ----------
function costumeTex(THREE, c) {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const rnd = (() => { let s = c.seed || 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  x.fillStyle = c.base; x.fillRect(0, 0, S, S);
  // woven cloth grain
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${0.025 + rnd() * 0.03})`; x.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 5, 1); }
  if (c.stripes) { x.fillStyle = c.stripes; const n = c.stripeN || 9; for (let i = 0; i < n; i++) x.fillRect(0, (i + 0.5) * S / n, S, S / n * 0.42); }
  if (c.vstripes) { x.fillStyle = c.vstripes; for (let u = 0; u < S; u += 34) x.fillRect(u, 0, 10, S); }
  const cx = S / 2;
  if (c.shirt) { x.fillStyle = c.shirt; x.beginPath(); x.moveTo(cx - 70, 0); x.lineTo(cx, 170); x.lineTo(cx + 70, 0); x.fill(); }   // open neck
  if (c.vest) {   // waistcoat panels with a V neck
    x.fillStyle = c.vest; x.beginPath(); x.moveTo(cx - 150, 0); x.lineTo(cx - 20, 150); x.lineTo(cx - 20, S); x.lineTo(cx - 150, S); x.fill();
    x.beginPath(); x.moveTo(cx + 150, 0); x.lineTo(cx + 20, 150); x.lineTo(cx + 20, S); x.lineTo(cx + 150, S); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 20, 150); x.lineTo(cx - 20, S); x.moveTo(cx + 20, 150); x.lineTo(cx + 20, S); x.stroke();
    if (c.vestStripe) { x.fillStyle = c.vestStripe; for (const s of [-1, 1]) for (const o of [60, 110]) x.fillRect(cx + s * o - 7, 120, 14, S); }
  }
  if (c.coat) {   // long coat over everything: panels either side, open front showing the base (waistcoat)
    x.fillStyle = c.coat; x.fillRect(0, 0, cx - 46, S); x.fillRect(cx + 46, 0, S - cx - 46, S);
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - 46, 0); x.lineTo(cx - 46, S); x.moveTo(cx + 46, 0); x.lineTo(cx + 46, S); x.stroke();
    if (c.trim) { x.fillStyle = c.trim; x.fillRect(cx - 58, 0, 12, S); x.fillRect(cx + 46, 0, 12, S); x.fillRect(0, S - 26, S, 10); }
    if (c.cuffs) { x.fillStyle = c.cuffs; x.fillRect(cx - 200, 250, 40, 70); x.fillRect(cx + 160, 250, 40, 70); }
    if (c.lapels) { x.fillStyle = c.lapels; x.beginPath(); x.moveTo(cx - 46, 0); x.lineTo(cx - 46, 150); x.lineTo(cx - 110, 0); x.fill(); x.beginPath(); x.moveTo(cx + 46, 0); x.lineTo(cx + 46, 150); x.lineTo(cx + 110, 0); x.fill(); }
  }
  if (c.braces) { x.fillStyle = c.braces; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 70, 0); x.lineTo(cx + s * 90, 0); x.lineTo(cx + s * 70, S); x.lineTo(cx + s * 50, S); x.fill(); } }
  if (c.sash) { x.fillStyle = c.sash; x.fillRect(0, 330, S, 62); x.fillStyle = 'rgba(0,0,0,.18)'; for (let u = 0; u < S; u += 26) x.fillRect(u, 330, 6, 62); }
  if (c.belt) { x.fillStyle = c.belt; x.fillRect(0, 380, S, 40); x.fillStyle = c.buckle || '#d8b04a'; x.fillRect(cx - 30, 374, 60, 52); x.fillStyle = c.belt; x.fillRect(cx - 16, 388, 32, 24); }
  if (c.buttons) { x.fillStyle = c.buttons; const bx = c.coat ? cx - 0 : cx; for (let y = 190; y < 370; y += 46) { x.beginPath(); x.arc(bx, y, 10, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 3; x.stroke(); }
    if (c.coat) for (const s of [-1, 1]) for (let y = 60; y < 330; y += 54) { x.beginPath(); x.arc(cx + s * 90, y, 9, 0, 7); x.fill(); } }
  if (c.patch) { x.fillStyle = c.patch; x.save(); x.translate(cx + 120, 300); x.rotate(0.2); x.fillRect(-30, -24, 60, 48); x.strokeStyle = 'rgba(0,0,0,.4)'; x.setLineDash([6, 5]); x.lineWidth = 3; x.strokeRect(-30, -24, 60, 48); x.restore(); }
  if (c.neckerchief) { x.fillStyle = c.neckerchief; x.beginPath(); x.moveTo(cx - 90, 0); x.lineTo(cx + 90, 0); x.lineTo(cx, 120); x.fill(); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 3; x.stroke(); }
  if (c.cravat) { x.fillStyle = c.cravat; x.beginPath(); x.ellipse(cx, 50, 46, 60, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx, 130, 30, 44, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = 3; x.stroke(); }
  // soft hem shadow and a light seam down the sides
  const gr = x.createLinearGradient(0, S - 60, 0, S); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = gr; x.fillRect(0, S - 60, S, 60);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- two-bone IK ----------
function ik2(THREE, A, T, l1, l2, pole, outMid) {
  const d = new THREE.Vector3().subVectors(T, A); let L = d.length(); L = Math.min(L, (l1 + l2) * 0.999); L = Math.max(L, Math.abs(l1 - l2) + 1e-3);
  d.normalize(); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();
  outMid.copy(A).addScaledVector(d, a).addScaledVector(p, h);
  return new THREE.Vector3().copy(A).addScaledVector(d, L);
}

export function makeSticky(THREE, spec = {}) {
  spec = { skin: '#e9e6df', costume: { base: '#3f5a7a' }, hat: 'none', hatC: '#2a2226', trimC: '#d9b24a', hair: null, shoe: '#1e1719', boots: null, legC: '#1a1416', ...spec };
  spec.costume = { seed: spec.seed || 3, ...spec.costume };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const add = (m, x, y, z, p = body) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const R = 0.235, HIP = 0.84, TOP = 1.36;
  // torso: a pill (capsule lathe), slightly fuller low down
  const prof = []; const tw = spec.wide || 1;
  for (let i = 0; i <= 20; i++) { const v = i / 20, y = HIP - 0.06 + v * (TOP - HIP + 0.1); const capB = Math.sin(Math.min(1, v / 0.16) * Math.PI / 2), capT = Math.sin(Math.min(1, (1 - v) / 0.2) * Math.PI / 2);
    prof.push(new THREE.Vector2(Math.max(0.002, (0.175 + 0.012 * Math.sin(v * Math.PI)) * tw * Math.min(capB, capT) ** 0.55), y)); }
  const torsoGeo = new THREE.LatheGeometry(prof, 40);
  const torso = add(new THREE.Mesh(torsoGeo, cloth(THREE, '#ffffff', { map: costumeTex(THREE, spec.costume) })), 0, 0, 0); torso.rotation.y = Math.PI; torso.scale.z = 0.82;
  // a skirted coat tail (pirate captains) hangs below the torso
  if (spec.costume.coat && spec.tails === true) { const tg = new THREE.CylinderGeometry(0.17 * tw, 0.2 * tw, 0.26, 32, 1, true, Math.PI * 0.62, Math.PI * 1.76);
    const tail = add(new THREE.Mesh(tg, cloth(THREE, spec.costume.coat, { side: THREE.DoubleSide })), 0, HIP - 0.1, 0); tail.scale.z = 0.85; }
  // legs: long ink sticks, little boots
  const legM = new THREE.MeshToonMaterial({ color: spec.legC, gradientMap: grad(THREE, 'c', [120, 150, 205, 238, 255]) });
  const seg = (r, m, p = body) => add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), m), 0, 0, 0, p);
  const joint = (r, m, p = body) => add(new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m), 0, 0, 0, p);
  const shoeM = cloth(THREE, spec.shoe), bootM = spec.boots ? cloth(THREE, spec.boots) : null;
  const legs = [-1, 1].map((s) => ({ s, hip: new THREE.Vector3(s * 0.07, HIP + 0.02, 0), th: seg(0.021, legM), sh: seg(0.019, legM), kn: joint(0.021, legM),
    boot: bootM ? add(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.2, 14), bootM), 0, 0, 0) : null,
    shoe: add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.9, 0.75, 1.55), bootM || shoeM), 0, 0, 0) }));
  // arms: ink sticks with round pearly hands
  const handM = new THREE.MeshToonMaterial({ color: spec.skin, gradientMap: grad(THREE, 'h', [175, 205, 240, 255]), emissive: new THREE.Color(spec.skin).multiplyScalar(0.22) });
  const sleeveM = spec.sleeve ? cloth(THREE, spec.sleeve) : null;
  const arms = {}; for (const s of ['l', 'r']) { const sg = s === 'l' ? -1 : 1;
    const up = seg(sleeveM ? 0.03 : 0.017, sleeveM || legM), lo = seg(0.016, legM), el = joint(sleeveM ? 0.03 : 0.017, sleeveM || legM);
    const hand = add(new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 10), handM), 0, 0, 0); const grip = new THREE.Group(); hand.add(grip);
    arms[s] = { up, lo, el, hand, grip, sh: new THREE.Vector3(sg * 0.165 * tw, TOP - 0.12, 0), sg }; }
  // head: a slightly tall egg with a pearly toon ramp (cool grey core shadow, like the reference)
  const head = new THREE.Group(); head.position.set(0, TOP + R * 0.92, 0); body.add(head);
  const hg = new THREE.SphereGeometry(R, 56, 40); hg.scale(1, 1.06, 0.94);
  const headM = new THREE.MeshToonMaterial({ color: spec.skin, gradientMap: grad(THREE, 'hd', [150, 196, 236, 250, 255]), emissive: new THREE.Color(spec.skin).multiplyScalar(spec.glow ?? 0.1) });
  const headMesh = add(new THREE.Mesh(hg, headM), 0, 0, 0, head); headMesh.receiveShadow = false;   // a clean pearly head: no cast-shadow blotches across the face
  const FS = 1024, fc = document.createElement('canvas'); fc.width = fc.height = FS; const fx = fc.getContext('2d');
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  const dg = new THREE.SphereGeometry(R * 1.004, 48, 34, Math.PI / 2 - 1.05, 2.1, 0.02, Math.PI * 0.8); dg.scale(1, 1.06, 0.94);
  const decal = add(new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ map: ftex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })), 0, 0, 0, head);
  decal.castShadow = false; decal.renderOrder = 2;
  const faceSpec = { skin: spec.skin, brows: spec.brows || 'thick', tache: spec.tache, tacheC: spec.tacheC, glasses: spec.glasses, stubble: spec.stubble };
  const extraFace = spec.drawExtra;   // (ctx, S) extra drawing on the face decal (beards, scars, eye patch)

  // hair: chunky spiky clumps round the back and sides (3D, toon, inked)
  if (spec.hair) { const hm = cloth(THREE, spec.hair); const n = spec.hairN || 11;
    for (let i = 0; i < n; i++) { const a = Math.PI * 0.55 + (i / (n - 1)) * Math.PI * 0.9; const sp = add(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.17, 7), hm), Math.sin(a) * R * 0.92, -0.02 + Math.sin(i * 2.3) * 0.03, Math.cos(a) * R * 0.86 - 0.02, head);
      sp.lookAt(head.position.clone().set(Math.sin(a) * 3, -0.6, Math.cos(a) * 3)); sp.rotateX(Math.PI / 2); }
    const cap = add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.035, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), hm), 0, 0.005, -0.035, head); cap.rotation.x = -0.5; cap.scale.set(1, 1.06, 0.96); }
  // periwig: rows of white curls down both sides and the back (period gentlemen and captains)
  if (spec.wig) { const wm = cloth(THREE, spec.wig);
    for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) add(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.026, 8, 14), wm), s * (R * 0.98 + c * 0.03), -0.02 - r * 0.075, -0.04 - c * 0.07, head).rotation.y = Math.PI / 2;
    add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.45), wm), 0, 0.01, -0.03, head).rotation.x = -0.45;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.2, 8), wm), 0, -0.2, -R * 0.95, head); }
  // beard (3D mass under the jaw, the mouth stays drawn on the face)
  if (spec.beard) { const bm = cloth(THREE, spec.beard); const b = add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.78, 30, 16, Math.PI / 2 - 1.2, 2.4, Math.PI * 0.55, Math.PI * 0.45), bm), 0, -0.02, 0.02, head); b.scale.set(1.05, 1.5, 1.08);
    for (const s of [-0.5, 0.5]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.01, 0.14, 8), bm), s * 0.1, -R * 1.22, R * 0.36, head);
    for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8).scale(0.7, 1.4, 0.8), bm), s * R * 0.9, -0.04, 0.0, head); }

  // ---------- hats ----------
  const hatM = cloth(THREE, spec.hatC), trimM = cloth(THREE, spec.trimC, { emissive: new THREE.Color(spec.trimC).multiplyScalar(0.18) });
  let hat = null;
  const hatG = () => { hat = new THREE.Group(); hat.position.set(0, R * 0.78, -0.01); head.add(hat); hat.userData.isHat = true; return hat; };
  const hAdd = (m, x, y, z) => add(m, x, y, z, hat);
  if (spec.hat === 'tricorn' || spec.hat === 'captain') { hatG();
    hAdd(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.7, R * 0.82, 0.15, 32).translate(0, 0.07, 0), hatM), 0, 0, 0);
    hAdd(new THREE.Mesh(new THREE.SphereGeometry(R * 0.7, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1), hatM), 0, 0.15, 0);
    // three cocked brim walls: each a curved strip bent up from the crown
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 3; const bg = new THREE.CylinderGeometry(R * 1.25, R * 1.12, 0.14, 24, 1, true, -0.95, 1.9);
      const wall = hAdd(new THREE.Mesh(bg, cloth(THREE, spec.hatC, { side: THREE.DoubleSide })), 0, 0.03, 0); wall.rotation.y = a + Math.PI; wall.position.set(Math.sin(a) * -0.0, 0.06, 0);
      wall.scale.set(1, 1, 1); wall.rotation.x = 0; wall.userData.brim = true;
      const edge = hAdd(new THREE.Mesh(new THREE.TorusGeometry(R * 1.25, 0.012, 6, 30, 1.9), trimM), 0, 0.13, 0); edge.rotation.set(Math.PI / 2, 0, -(a + Math.PI) - 0.95 + Math.PI / 2); edge.rotation.order = 'XZY'; }
    hAdd(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.83, R * 0.83, 0.03, 32), trimM), 0, 0.015, 0);
    if (spec.hat === 'captain') { // gold cockade + a big plume
      hAdd(new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), trimM), -0.12, 0.1, R * 1.0).rotation.y = -0.4;
      const pl = hAdd(new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10).scale(0.6, 0.6, 3.2), cloth(THREE, spec.plume || '#f4efe6')), -0.16, 0.2, -0.05); pl.rotation.set(-0.7, -0.5, 0.3); }
  }
  if (spec.hat === 'bandana') { hatG(); hat.position.y = R * 0.12;
    const c = hAdd(new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 40, 18, 0, Math.PI * 2, 0, Math.PI * 0.46), hatM), 0, 0, -0.01); c.rotation.x = -0.25; c.scale.set(1, 1.08, 0.98);
    const k = hAdd(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), hatM), 0, 0.02, -R * 1.0);
    for (const s of [-1, 1]) { const tl = hAdd(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 6), hatM), s * 0.05, -0.06, -R * 1.02); tl.rotation.set(0.5, 0, s * 0.4 + Math.PI); }
    if (spec.dots) { const dm = cloth(THREE, spec.dots); for (let i = 0; i < 14; i++) { const a = i * 2.4, b = 0.25 + (i % 4) * 0.18; const d = hAdd(new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), dm), 0, 0, 0);
      const n = new THREE.Vector3(Math.sin(a) * Math.sin(b * 1.4), Math.cos(b * 1.4), Math.cos(a) * Math.sin(b * 1.4)).normalize(); d.position.copy(n).multiplyScalar(R * 1.07); d.position.y -= 0.0; d.lookAt(d.position.clone().multiplyScalar(2)); } } }
  if (spec.hat === 'knit') { hatG(); hat.position.y = R * 0.3;
    hAdd(new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 36, 16, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 1.25, 1), hatM), 0, 0, 0);
    hAdd(new THREE.Mesh(new THREE.TorusGeometry(R * 1.02, 0.05, 10, 40).rotateX(Math.PI / 2), hatM), 0, 0.0, 0);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; hAdd(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.1, 0.012), cloth(THREE, new THREE.Color(spec.hatC).multiplyScalar(0.8))), Math.sin(a) * R * 1.07, 0.0, Math.cos(a) * R * 1.07); }
    hAdd(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), cloth(THREE, spec.trimC)), 0, R * 1.28, 0); }
  if (spec.hat === 'straw') { hatG(); hat.position.y = R * 0.55;
    const sm = cloth(THREE, spec.hatC, { side: THREE.DoubleSide });
    hAdd(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.72, R * 0.86, 0.17, 30).translate(0, 0.085, 0), sm), 0, 0, 0);
    const brim = new THREE.LatheGeometry([new THREE.Vector2(R * 0.85, 0), new THREE.Vector2(R * 1.35, -0.015), new THREE.Vector2(R * 1.75, 0.03)], 40); hAdd(new THREE.Mesh(brim, sm), 0, 0.005, 0);
    hAdd(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.865, R * 0.865, 0.05, 30), cloth(THREE, spec.trimC)), 0, 0.03, 0); }
  if (spec.hat === 'cocked') { hatG(); hat.position.y = R * 0.7;   // gentleman's black tricorn without the trim of a captain: reuse tricorn
  }

  // ---------- ink ----------
  const noInk = new Set([decal, headMesh]); legs.forEach((l) => { noInk.add(l.th); noInk.add(l.sh); noInk.add(l.kn); }); Object.values(arms).forEach((a) => { if (!sleeveM) { noInk.add(a.up); noInk.add(a.el); } noInk.add(a.lo); });
  addInk(THREE, root, 0.006, noInk);
  { const sh = new THREE.Mesh(hg, inkMaterial(THREE, 0.008, 4.0)); sh.userData.noInk = sh.userData.ink = true; headMesh.add(sh); }

  // ---------- rig ----------
  const Y = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), mid = new THREE.Vector3();
  function bone(m, a, b) { tmp.subVectors(b, a); const L = tmp.length(); m.position.copy(a).addScaledVector(tmp, 0.5); m.scale.set(1, Math.max(0.001, L), 1); m.quaternion.setFromUnitVectors(Y, tmp.normalize()); }
  const THI = 0.43, SHIN = 0.43, UP = 0.3, LO = 0.29;
  function leg(i, foot, lift = 0) {   // foot: [x, y, z] of the ankle in body space
    const l = legs[i], T = new THREE.Vector3(...foot); const end = ik2(THREE, l.hip, T, THI, SHIN, new THREE.Vector3(0, 0, 1), mid);
    bone(l.th, l.hip, mid); bone(l.sh, mid, end); l.kn.position.copy(mid);
    l.shoe.position.set(end.x, end.y - 0.035, end.z + 0.03); l.shoe.rotation.set(-lift, 0, 0);
    if (l.boot) { l.boot.position.copy(end).lerp(mid, 0.25); l.boot.quaternion.copy(l.sh.quaternion); }
  }
  function arm(s, hand, pole = [0, -1, -0.4]) { const A = arms[s]; const T = new THREE.Vector3(...hand); const p = new THREE.Vector3(...pole); p.x += A.sg * 0.8;
    const end = ik2(THREE, A.sh, T, UP, LO, p.normalize(), mid); bone(A.up, A.sh, mid); bone(A.lo, mid, end); A.el.position.copy(mid); A.hand.position.copy(end); }
  let lastFace = '';
  const api = {
    root, body, head, arms, legs, spec, decal, R, TOP,
    get hat() { return hat; },
    hand: (s) => arms[s].grip,
    handWorld(s, v = new THREE.Vector3()) { root.updateMatrixWorld(true); return arms[s].hand.getWorldPosition(v); },
    // detach the hat into another parent, keeping where it is in the world
    dropHat(parent) { if (!hat) return null; const h = hat; parent.attach(h); hat = null; return h; },
    putHat(h) { head.attach(h); h.position.set(0, R * 0.78 + (h.userData.dy || 0), -0.01); h.rotation.set(0, 0, 0); hat = h; },
    face(expr, t = 0, talk = 0) { const tq = Math.round(talk * 6); const key = expr + '|' + Math.floor(t * 15) + '|' + tq; if (key === lastFace) return; lastFace = key;
      drawFace(fx, FS, faceSpec, expr, t, tq / 6); if (extraFace) extraFace(fx, FS, expr); ftex.needsUpdate = true; },
    look(cam, max = 0.7) { root.updateMatrixWorld(true); const local = root.worldToLocal(cam.position.clone()); const ang = Math.atan2(local.x, local.z);
      head.rotation.y = THREE.MathUtils.clamp(ang, -max, max) * 0.85; head.rotation.x = THREE.MathUtils.clamp(-Math.atan2(local.y - TOP - 0.2, Math.hypot(local.x, local.z)) * 0.3, -0.22, 0.22); },
    // poses. t in seconds. o.k = progress 0..1 for one-shot actions, o.ph = phase offset
    pose(name, t = 0, o = {}) {
      const ph = o.ph || 0, br = Math.sin(t * 2.1 + ph);
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); head.position.set(0, TOP + R * 0.92, 0);
      let fl = [-0.09, 0.05, 0.0], fr = [0.09, 0.05, 0.0], hl = [-0.27, 0.95 + br * 0.01, 0.03], hr = [0.27, 0.95 + br * 0.01, 0.03];
      body.position.y = br * 0.004; let lift = [0, 0];
      if (name === 'walk' || name === 'run') { const f = (name === 'run' ? 9.5 : 6.4) * (o.speed || 1), a = t * f + ph, st = name === 'run' ? 0.2 : 0.14;
        for (const [i, s] of [[0, 1], [1, -1]]) { const c = Math.sin(a * 1 + (i ? Math.PI : 0)); const up = Math.max(0, Math.cos(a + (i ? Math.PI : 0))) * (name === 'run' ? 0.12 : 0.07);
          const f3 = [s * -0.085, 0.05 + up, c * st]; if (i === 0) fl = f3; else fr = f3; lift[i] = up * 2; }
        body.position.y = Math.abs(Math.sin(a)) * (name === 'run' ? 0.04 : 0.02); body.rotation.x = name === 'run' ? 0.12 : 0.03;
        const sw = Math.sin(a) * (name === 'run' ? 0.2 : 0.13); hl = [-0.26, 0.98, -sw]; hr = [0.26, 0.98, sw]; }
      if (name === 'jig') { const a = t * 9 + ph; fl = [-0.12, 0.05 + Math.max(0, Math.sin(a)) * 0.2, Math.max(0, Math.sin(a)) * 0.1]; fr = [0.12, 0.05 + Math.max(0, -Math.sin(a)) * 0.2, Math.max(0, -Math.sin(a)) * 0.1];
        body.position.y = Math.abs(Math.sin(a)) * 0.04; body.rotation.z = Math.sin(a * 0.5) * 0.06; hl = [-0.36, 1.45 + Math.sin(a) * 0.08, 0.05]; hr = [0.36, 1.45 - Math.sin(a) * 0.08, 0.05]; }
      if (name === 'cheer') { const a = Math.sin(t * 7 + ph); hl = [-0.32, 1.72 + a * 0.05, 0.06]; hr = [0.32, 1.72 - a * 0.05, 0.06]; body.position.y += Math.max(0, a) * 0.03; }
      if (name === 'raise') { hr = [0.24, 1.78 + Math.sin(t * 5 + ph) * 0.03, 0.12]; if (o.both) hl = [-0.26, 1.74, 0.1]; }   // something held high in the right hand (a mug, a hat, a cutlass)
      if (name === 'drink') { hr = [0.07, 1.48, 0.2]; head.position.y += 0; }
      if (name === 'point') hr = [0.3, 1.32, 0.42];
      if (name === 'wave') hr = [0.38 + Math.sin(t * 9) * 0.06, 1.66, 0.08];
      if (name === 'shrug') { hl = [-0.36, 1.2, 0.14]; hr = [0.36, 1.2, 0.14]; }
      if (name === 'hold') { hl = [-0.1, 1.06, 0.24]; hr = [0.1, 1.06, 0.24]; }
      if (name === 'hips') { hl = [-0.3, 0.98, -0.02]; hr = [0.3, 0.98, -0.02]; }
      if (name === 'head') { hl = [-0.17, 1.82, 0.04]; hr = [0.17, 1.82, 0.04]; }   // both hands on the (bare) head
      if (name === 'brow') { hr = [0.09, 1.76, 0.2]; }                                  // shading the eyes from the sun
      if (name === 'grab') { const k = o.k ?? 1; hr = [0.14, 1.3 + k * 0.38, 0.22 + k * 0.28]; hl = [-0.2, 1.1, 0.25]; body.rotation.x = 0.1 * k; }
      if (name === 'throw') { const k = o.k ?? 0; const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1);   // wind up over the shoulder, then fling forward
        hr = [0.24 - b * 0.05, 1.5 + a * 0.35 - b * 0.25, -0.15 * a + b * 0.6]; body.rotation.x = -0.12 * a + 0.22 * b; }
      if (name === 'clutch') { hl = [-0.07, 1.24, 0.22]; hr = [0.07, 1.27, 0.22]; body.rotation.x = 0.08; }
      if (name === 'sword') { hr = [0.3, 1.55 + Math.sin(t * 6 + ph) * 0.06, 0.3]; hl = [-0.3, 1.0, 0.05]; }
      if (name === 'climb') { const a = Math.sin(t * 6); hl = [-0.24, 1.8 + a * 0.1, 0.16]; hr = [0.24, 1.8 - a * 0.1, 0.16]; fl = [-0.09, 0.25 + a * 0.12, 0.16]; fr = [0.09, 0.25 - a * 0.12, 0.16]; }
      if (name === 'sway') { const a = Math.sin(t * 1.7 + ph); body.rotation.z = a * 0.09; body.position.x = a * 0.03; hr = [0.22, 1.45, 0.22]; hl = [-0.3, 0.98, 0.0]; }   // drunk, mug up
      if (name === 'slump') { body.rotation.x = 0.16; hl = [-0.22, 0.84, 0.08]; hr = [0.22, 0.84, 0.08]; head.rotation.x = 0.25; }
      if (name === 'sit') { body.position.y = (o.seat ?? 0.45) - HIP + 0.04; fl = [-0.11, 0.05 - body.position.y, 0.4]; fr = [0.11, 0.05 - body.position.y, 0.4]; }
      if (o.hl) hl = o.hl; if (o.hr) hr = o.hr;
      leg(0, fl, lift[0]); leg(1, fr, lift[1]); arm('l', hl); arm('r', hr);
    },
  };
  api.face('neutral'); api.pose('idle');
  return api;
}
