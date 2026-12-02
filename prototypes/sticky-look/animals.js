// Sticky-look animals: a pink farm sow and a brown-and-white mutt, built to sit next to makeSticky() people.
// Same recipe as the people's bodies: bright 2-step toon (mostly self-lit colour, the sun adds one clean step), a
// painted canvas texture for patches and bristles, the one ink weight on every part, SMALL solid black oval eyes
// and a soft contact shadow. Heads are real 3D (animals read best in profile), so no billboarding is needed;
// face2cam(cam) only turns the head a little toward the camera.
//
//   import { makePig, makeDog } from '../../prototypes/sticky-look/animals.js';
//   const pig = makePig(THREE, { suit: true, rope: true }); scene.add(pig.root);
//   each frame: set pig.root position / rotation.y, then pig.pose('walk', t, { turn: 0.3 }); pig.face('worried', t); pig.face2cam(cam);
//
// Units: metres. Feet at y = 0, facing +z, origin under the middle of the body.
//   Pig: ~1.05 m long (snout to rump), back 0.56 m, head centre ~0.47 m.  Dog: ~0.75 m long, back 0.47 m, head ~0.62 m.
// Poses: stand (breathing, ear flicks, tail wiggle), walk, trot (legs cycle with t; the page moves root), sit, look.
//   o.turn (-1..1) turns the head (any pose); o.nod (-1..1) tips it down / up; o.speed scales the leg cycle.
// Expressions: neutral, worried, smug, blank (also happy, shock).
// pig.userData / pig.leadPoint: with rope:true, root-local point at the end of the lead (Vector3; use
//   pig.leadWorld() for its world position after the root is placed).

import { inkMaterial } from '../smol-look/bighead.js';

const INK_T = 0.0062, INK = '#1a1316';
const G = {};
function step2(THREE) { if (G.s2) return G.s2; const d = new Uint8Array([205, 205, 205, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return (G.s2 = t); }
function shadowTex(THREE) { if (G.sh) return G.sh; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return (G.sh = new THREE.CanvasTexture(c)); }
const flatM = (THREE, c, e = 0.8, extra = {}) => { const C = new THREE.Color(c); return new THREE.MeshToonMaterial({ color: C, gradientMap: step2(THREE), emissive: C.clone().multiplyScalar(e), ...extra }); };
// painted-texture toon (like the people's tunics): map + emissiveMap, so the colours stay rich in shade
function paintedM(THREE, draw, S = 512, e = 0.9) { const cv = document.createElement('canvas'); cv.width = cv.height = S; draw(cv.getContext('2d'), S);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  // same balance as the people's tunics (sticky.js): mostly self-lit, the sun adds one clean step
  return new THREE.MeshToonMaterial({ color: '#5a5a5a', map: t, emissive: new THREE.Color(e, e, e), emissiveMap: t, gradientMap: step2(THREE) }); }
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

function kit(THREE) {
  const INKM = inkMaterial(THREE, INK_T, 0.6);
  const inked = (m) => { const h = new THREE.Mesh(m.geometry, INKM); h.userData.noInk = h.userData.ink = true; h.castShadow = h.receiveShadow = false; m.add(h); return m; };
  const add = (p, geo, mat, x = 0, y = 0, z = 0, ink = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = false; p.add(m); return ink ? inked(m) : m; };
  const contact = (root, w, d, op = 0.38) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex(THREE), color: '#1a1420', transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.01; m.renderOrder = 1; m.castShadow = false; m.userData.noCheck = m.userData.noDepth = m.userData.noInk = true; root.add(m); return m; };
  return { INKM, inked, add, contact };
}
const ease = (k) => k * k * (3 - 2 * k);
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// blinks every 2-5 s, deterministic from t
function blinkAt(seed, t) { let tb = 0.7 + h01(seed * 3.1) * 2, n = 0; while (tb + 0.13 < t && n < 400) { tb += 2 + h01(seed * 7.7 + n) * 3; n++; } return t >= tb && t < tb + 0.13; }

// expression table for both animals: lid (top lid cover 0..1), brow [tilt (+ = inner end down), lift], mouth curve (+ smile), eye scale
const AFX = {
  neutral: { lid: 0, brow: [0.05, 0], mouth: 0.25, eye: 1 },
  happy: { lid: 0, brow: [-0.2, 0.012], mouth: 0.9, eye: 1 },
  worried: { lid: 0, brow: [-0.7, 0.014], mouth: -0.6, eye: 1.05, sweat: true },
  smug: { lid: 0.5, brow: [0.25, -0.006], mouth: 0.6, smirk: true, eye: 1 },
  blank: { lid: 0.35, brow: [0, -0.004], mouth: 0, eye: 0.9 },
  shock: { lid: 0, brow: [-0.2, 0.025], mouth: -0.3, eye: 1.35, o: true },
};

// ---------- the face parts shared by both animals (eyes, lids, brows, mouth) ----------
function faceParts(THREE, K, head, { eyeX, eyeY, eyeZ, eyeYaw, er = 0.018, lidC, mouthAt, mouthW = 0.05, mouthParent }) {
  const blackM = flatM(THREE, INK, 0.0, { emissive: new THREE.Color(INK) }), lidM = flatM(THREE, lidC, 0.62);
  const eyeG = new THREE.SphereGeometry(er, 14, 10).scale(0.78, 1.0, 0.45);
  const eyes = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * eyeX, eyeY, eyeZ); g.rotation.y = s * eyeYaw; head.add(g);
    const e = new THREE.Mesh(eyeG, blackM); e.castShadow = false; g.add(e);
    // a top lid: a skin-coloured half disc that slides down over the eye, with a lash line
    const lid = new THREE.Mesh(new THREE.CircleGeometry(er * 1.25, 18, 0, Math.PI), lidM); lid.position.z = er * 0.47; lid.castShadow = false; g.add(lid);
    const lash = new THREE.Mesh(new THREE.PlaneGeometry(er * 2.6, er * 0.38), blackM); lash.position.z = er * 0.48; lash.castShadow = false; g.add(lash);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(er * 0.32, er * 1.6, 3, 6).rotateZ(Math.PI / 2), blackM); brow.castShadow = false; g.add(brow);
    return { g, e, lid, lash, brow, s }; });
  // mouth: a thin dark tube along a curve we rebuild only when the expression changes
  const mp = mouthParent || head; let mouth = null, mkey = '';
  const setMouth = (curve, smirk, o) => { const key = curve.toFixed(2) + smirk + o; if (key === mkey) return; mkey = key; if (mouth) { mp.remove(mouth); mouth.geometry.dispose(); }
    if (o) { mouth = new THREE.Mesh(new THREE.SphereGeometry(mouthW * 0.32, 12, 8).scale(1, 1.2, 0.4), flatM(THREE, '#4a1a22', 0.6)); }
    else { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1; pts.push(new THREE.Vector3(u * mouthW, -curve * mouthW * 0.45 * (1 - u * u) + (smirk ? u * mouthW * 0.22 : 0) + curve * mouthW * 0.2, 0)); }
      mouth = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0042, 5), blackM); }
    mouth.position.copy(mouthAt); mouth.castShadow = false; mp.add(mouth); };
  let cur = 'neutral', from = 'neutral', since = 0, last = -1;
  const sweatM = flatM(THREE, '#9fd3f5', 0.7); const sweat = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8).scale(0.8, 1.3, 0.5), sweatM); sweat.visible = false; head.add(sweat);
  function face(expr = 'neutral', t = 0, seed = 1) {
    if (!AFX[expr]) expr = 'neutral';
    if (expr !== cur) { from = cur; cur = expr; since = t; } if (t < last) since = -9; last = t;
    const k = ease(Math.min(1, Math.max(0, (t - since) / 0.15))), A = AFX[from], B = AFX[cur], mix = (a, b) => a + (b - a) * k;
    const blink = blinkAt(seed, t);
    for (const E of eyes) { const sc = mix(A.eye, B.eye); E.e.scale.setScalar(sc);
      const lid = blink ? 1 : mix(A.lid, B.lid); E.lid.visible = E.lash.visible = lid > 0.02;
      // lid: the half disc's flat edge is the lash line, lowered from above the eye
      const y = er * (1.05 - 2.1 * lid); E.lid.position.y = y; E.lash.position.y = y; E.lid.scale.y = 1;
      const tilt = mix(A.brow[0], B.brow[0]), lift = mix(A.brow[1], B.brow[1]);
      E.brow.position.set(0, er * 1.55 + lift, er * 0.3); E.brow.rotation.z = E.s * tilt; }
    setMouth(mix(A.mouth, B.mouth), B.smirk && k > 0.5, B.o && k > 0.5);
    sweat.visible = !!B.sweat; if (sweat.visible) { const e = eyes[1].g.position; sweat.position.set(e.x + 0.05, e.y + 0.03 - ((t * 0.08) % 0.05), e.z - 0.01); }
  }
  return { face, eyes };
}

// ---------------------------------------------------------------------------------------------------------
export function makePig(THREE, opts = {}) {
  const o = { skin: '#f3b0b9', dark: '#e3909f', seed: 7, suit: false, rope: false, coat: '#25365e', ...opts };
  const K = kit(THREE), root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.name = 'pig';
  const r = rnd(o.seed * 97 + 13);
  // body texture: pink with soft darker patches, a few grey-brown spots and fine bristle strokes
  const pigSkin = (spots) => paintedM(THREE, (x, S) => { x.fillStyle = o.skin; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 18; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); const px = r() * S, py = r() * S, rr = 30 + r() * 70; x.save(); x.translate(px, py); x.scale(rr, rr * 0.7);
      g.addColorStop(0, 'rgba(225,120,140,.28)'); g.addColorStop(1, 'rgba(225,120,140,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); }
    if (spots) for (const [px, py, rx, ry] of [[0.30, 0.42, 46, 30], [0.68, 0.36, 34, 24], [0.12, 0.6, 22, 16]]) { x.fillStyle = 'rgba(150,104,96,.55)'; x.beginPath(); x.ellipse(px * S, py * S, rx, ry, r() * 3, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(160,80,96,.32)'; x.lineWidth = 1.6; for (let i = 0; i < 900; i++) { const px = r() * S, py = r() * S; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 3 + r() * 3, py - 4 - r() * 4); x.stroke(); }
    const gh = x.createLinearGradient(0, 0, 0, S); gh.addColorStop(0, 'rgba(255,255,255,.08)'); gh.addColorStop(0.6, 'rgba(0,0,0,0)'); gh.addColorStop(1, 'rgba(120,40,60,.16)'); x.fillStyle = gh; x.fillRect(0, 0, S, S); }, 512, 0.84);
  const bodyM = pigSkin(true), headSkinM = pigSkin(false);
  const skinM = flatM(THREE, o.skin, 0.62), darkM = flatM(THREE, o.dark, 0.62), hoofM = flatM(THREE, '#3a2a2e', 0.5), innerEar = flatM(THREE, '#e07a8e', 0.6);
  // torso: an egg, fuller at the rump; spine along z
  const BY = 0.35, BL = 0.43, BW = 0.25, BH = 0.21;
  const torsoG = new THREE.SphereGeometry(1, 36, 24); { const p = torsoG.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); const f = 1 + 0.06 * -z; p.setXYZ(i, p.getX(i) * BW * f, p.getY(i) * BH * f * (p.getY(i) < 0 ? 0.92 : 1), z * BL); } torsoG.computeVertexNormals(); }
  const torso = K.add(body, torsoG, bodyM, 0, BY, 0);
  // legs: short tapered cylinders from hip/shoulder pivots, dark trotters with a cleft
  const legG = new THREE.CylinderGeometry(0.052, 0.042, 0.2, 12).translate(0, -0.1, 0), hoofG = new THREE.CylinderGeometry(0.043, 0.047, 0.045, 12).translate(0, -0.0225, 0);
  const cleftG = new THREE.BoxGeometry(0.006, 0.046, 0.02).translate(0, -0.022, 0.04);
  const legs = []; for (const [sx, sz, front] of [[-1, 1, 1], [1, 1, 1], [-1, -1, 0], [1, -1, 0]]) {
    const piv = new THREE.Group(); piv.position.set(sx * 0.14, 0.245, sz * (front ? 0.25 : 0.27)); body.add(piv);
    const l = K.add(piv, legG, skinM); const hf = K.add(piv, hoofG, hoofM, 0, -0.2, 0); const cl = new THREE.Mesh(cleftG, hoofM); cl.material = flatM(THREE, '#18100f', 0.2); hf.add(cl);
    legs.push({ piv, sx, sz, front, phase: (sx > 0) === (sz > 0) ? 0 : Math.PI }); }
  // head: a round head on a neck pivot, snout disc, floppy ears
  const neck = new THREE.Group(); neck.position.set(0, 0.42, 0.33); body.add(neck);
  const head = new THREE.Group(); neck.add(head);
  const headG = new THREE.SphereGeometry(0.175, 28, 20).scale(1.0, 0.92, 0.95);
  K.add(head, headG, headSkinM, 0, 0.04, 0.1);
  // jowl/cheeks so the head isn't a ball
  K.add(head, new THREE.SphereGeometry(0.12, 18, 12).scale(1.25, 0.8, 1.0), skinM, 0, -0.03, 0.16);
  const snout = K.add(head, new THREE.CylinderGeometry(0.083, 0.09, 0.1, 22).rotateX(Math.PI / 2), skinM, 0, 0.0, 0.28);
  const disc = K.add(head, new THREE.CylinderGeometry(0.083, 0.083, 0.012, 22).rotateX(Math.PI / 2), flatM(THREE, '#f39aab', 0.6), 0, 0.0, 0.334, false);
  const nosM = flatM(THREE, '#7a3444', 0.55);
  for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8).scale(0.75, 1.15, 0.3), nosM); n.position.set(s * 0.03, 0.0, 0.341); n.castShadow = false; head.add(n); }
  // ears: flat triangles, base at the top of the head, flopping forward
  const earG = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.07, 0); sh.quadraticCurveTo(-0.075, 0.1, 0.0, 0.17); sh.quadraticCurveTo(0.075, 0.1, 0.07, 0); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -0.007); return g; })();
  const earInG = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.045, 0.015); sh.quadraticCurveTo(-0.05, 0.09, 0.0, 0.14); sh.quadraticCurveTo(0.05, 0.09, 0.045, 0.015); sh.closePath(); return new THREE.ShapeGeometry(sh, 8); })();
  const ears = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.1, 0.17, 0.06); head.add(p);
    const e = K.add(p, earG, darkM); e.rotation.set(0, 0, 0); const ei = new THREE.Mesh(earInG, innerEar); ei.position.z = 0.012; ei.castShadow = false; e.add(ei);
    p.rotation.set(0.9, s * 0.25, -s * 0.55); return { p, s }; });
  const F = faceParts(THREE, K, head, { eyeX: 0.088, eyeY: 0.085, eyeZ: 0.235, eyeYaw: 0.42, er: 0.019, lidC: o.skin, mouthAt: new THREE.Vector3(0, -0.075, 0.27), mouthW: 0.05 });
  // curly tail: a tube along a little helix at the rump
  const tailPiv = new THREE.Group(); tailPiv.position.set(0, 0.47, -0.42); body.add(tailPiv);
  { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * Math.PI * 3.2; pts.push(new THREE.Vector3(Math.sin(a) * 0.035 * (0.4 + u), 0.02 + u * 0.05 + Math.cos(a) * 0.03 * u, -0.02 - u * 0.06)); }
    K.add(tailPiv, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.011, 6), skinM); }
  K.contact(root, 0.7, 1.15, 0.38);

  // ---- options: a man's coat for the execution day, a rope lead ----
  if (o.suit) { const coatM = flatM(THREE, o.coat, 0.78, { side: THREE.DoubleSide });
    // a jacket over the front two thirds of the body: a band of a slightly bigger egg, open at the rump
    const cg = new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0.0, Math.PI * 0.6).rotateX(Math.PI / 2);
    { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), f = 1 + 0.06 * -z; p.setXYZ(i, p.getX(i) * BW * f * 1.06, p.getY(i) * BH * f * 1.07, z * BL * 1.04); } cg.computeVertexNormals(); }
    const coat = K.add(body, cg, coatM, 0, BY, 0); coat.userData.suit = true;
    // the coat's back hem (a thin ring where the coat ends) and tails flapping over the rump
    const hemZ = Math.cos(Math.PI * 0.6) * BL * 1.04;
    const hem = K.add(body, new THREE.TorusGeometry(1, 0.012, 6, 40), flatM(THREE, '#1a2440', 0.7), 0, BY, hemZ); hem.scale.set(BW * 1.12 * (1 - 0.06 * hemZ) * Math.sin(Math.PI * 0.6) * 0.98, BH * 1.13 * Math.sin(Math.PI * 0.6) * 0.98, 1); hem.position.z = hemZ;
    for (const s of [-1, 1]) { const tl = K.add(body, new THREE.BoxGeometry(0.09, 0.15, 0.012), coatM, s * 0.13, BY - 0.02, hemZ - 0.03); tl.rotation.set(-0.25, s * 0.5, 0); }
    // white shirt collar and a dark cravat at the neck, brass buttons down the chest
    const collar = K.add(body, new THREE.TorusGeometry(0.135, 0.028, 8, 28), flatM(THREE, '#f4f0e6', 0.85), 0, 0.42, 0.33); collar.rotation.x = -0.95; collar.scale.set(1.05, 1, 0.7);
    const crav = K.add(body, new THREE.SphereGeometry(0.035, 12, 8).scale(1.3, 0.8, 0.6), flatM(THREE, '#8a1e2c', 0.75), 0, 0.33, 0.42);
    const btnM = flatM(THREE, '#e8c86a', 0.8); for (let i = 0; i < 3; i++) K.add(body, new THREE.SphereGeometry(0.016, 10, 8), btnM, 0, 0.27 - i * 0.045, 0.39 - i * 0.03);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) K.add(body, new THREE.SphereGeometry(0.014, 10, 8), btnM, s * 0.205, BY + 0.04 - i * 0.07, -0.02 - i * 0.03);
    // sleeves on the front legs, breeches on the back legs
    const sleeveG = new THREE.CylinderGeometry(0.066, 0.06, 0.11, 12).translate(0, -0.05, 0), cuffG = new THREE.TorusGeometry(0.06, 0.012, 6, 16).rotateX(Math.PI / 2);
    const brM = flatM(THREE, '#5a4430', 0.78);
    for (const L of legs) { const m = K.add(L.piv, sleeveG, L.front ? coatM : brM); if (L.front) K.add(L.piv, cuffG, flatM(THREE, '#f4f0e6', 0.85), 0, -0.105, 0); }
  }
  let leadPoint = null, leadEnd = null, rope = null;
  if (o.rope) { const ropeM = flatM(THREE, '#b8925a', 0.78);
    const ring = K.add(body, new THREE.TorusGeometry(0.15, 0.014, 6, 28), ropeM, 0, 0.43, 0.34); ring.rotation.x = -1.0; ring.scale.set(1.0, 1, 0.75);
    leadPoint = new THREE.Vector3(0.0, 0.85, 0.95); leadEnd = new THREE.Vector3(0, 0.36, 0.42);
    rope = { m: null, mat: ropeM }; }
  function setLead(local) { if (!rope) return; if (local) leadPoint.copy(local);
    const a = leadEnd, b = leadPoint, mid = a.clone().lerp(b, 0.5); mid.y -= Math.min(0.18, a.distanceTo(b) * 0.12);
    if (rope.m) { root.remove(rope.m); rope.m.geometry.dispose(); }
    rope.m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 20, 0.01, 5), rope.mat); rope.m.castShadow = true; rope.m.userData.noCheck = true; root.add(rope.m); }
  if (rope) setLead();

  root.traverse((m) => { if (m.isMesh && !m.userData.ink && m.material !== undefined && !m.userData.noDepth) m.castShadow = true; });
  let camYaw = 0;
  const api = {
    root, head, body, kind: 'pig', leadPoint,
    leadWorld(out = new THREE.Vector3()) { return root.localToWorld(out.copy(leadPoint || new THREE.Vector3())); },
    setLead,
    pose(name = 'stand', t = 0, p = {}) {
      const sp = p.speed || 1; let bob = 0, pitch = 0, roll = 0;
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
      const breathe = Math.sin(t * 2.2 + o.seed) * 0.012; torso.scale.set(1 + breathe, 1 + breathe, 1);
      let nod = (p.nod || 0) * 0.3, turn = (p.turn || 0) * 0.65;
      if (name === 'walk' || name === 'trot') { const f = name === 'trot' ? 2.8 : 1.7, amp = name === 'trot' ? 0.55 : 0.36, ph = t * f * sp * Math.PI * 2;
        for (const L of legs) L.piv.rotation.set(Math.sin(ph + L.phase + (L.front ? 0 : 0.4)) * amp, 0, 0);
        bob = Math.abs(Math.sin(ph)) * (name === 'trot' ? 0.03 : 0.012); roll = Math.sin(ph) * 0.03; nod += Math.sin(ph * 2) * 0.04; }
      else if (name === 'sit') { pitch = -0.5;
        for (const L of legs) { if (L.front) L.piv.rotation.set(0.5, 0, 0); else L.piv.rotation.set(-1.35, 0, 0); }
        nod -= 0.35; }
      else { for (const L of legs) L.piv.rotation.set(0, 0, 0); if (name === 'look') turn = (p.turn ?? 0.8) * 0.75; }
      body.position.y = bob; body.rotation.z = roll;
      if (pitch) { // tip the body back round the hind hips, sliding it down so the rump sits on the ground
        body.rotation.x = pitch; body.position.y = -0.07; body.position.z = -0.08; }
      // head: idle look-around + requested turn + a little toward the camera
      const idle = name === 'stand' || name === 'look' ? Math.sin(t * 0.7 + o.seed) * 0.12 : 0;
      neck.rotation.set(nod + (pitch ? -pitch * 0.85 : 0) + Math.sin(t * 1.1) * 0.02, turn + idle + camYaw, 0);
      // ears flick now and then, flop with the gait
      for (const E of ears) { const fl = blinkAt(o.seed * 5 + E.s, t * 0.8) ? 0.35 : 0; E.p.rotation.set(0.9 - fl + bob * 4, E.s * 0.25, -E.s * 0.55); }
      tailPiv.rotation.set(0, Math.sin(t * (name === 'stand' ? 5 : 9)) * 0.35, Math.sin(t * 3) * 0.15);
    },
    face(expr, t = 0) { F.face(expr, t, o.seed); },
    // turn the head a little toward the camera (k 0..1); call after the camera is placed, before pose() of the next frame
    face2cam(cam, k = 0.35) { const P = root.getWorldPosition(new THREE.Vector3()), to = Math.atan2(cam.position.x - P.x, cam.position.z - P.z);
      let d = to - root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); camYaw = Math.max(-0.6, Math.min(0.6, d * k)); },
  };
  api.pose('stand', 0); api.face('neutral', 0); return api;
}

// ---------------------------------------------------------------------------------------------------------
export function makeDog(THREE, opts = {}) {
  const o = { fur: '#9a5e30', white: '#ebe2d0', dark: '#5a341c', seed: 3, ...opts };
  const K = kit(THREE), root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.name = 'dog';
  const r = rnd(o.seed * 31 + 5);
  const furM = paintedM(THREE, (x, S) => { x.fillStyle = o.fur; x.fillRect(0, 0, S, S);
    // a white belly/chest blaze (bottom of the texture after the sphere's v mapping) and a dark saddle
    x.fillStyle = o.white; x.beginPath(); x.moveTo(0, S * 0.66); for (let i = 0; i <= 12; i++) x.lineTo(i / 12 * S, S * (0.62 + 0.05 * Math.sin(i * 1.7))); x.lineTo(S, S); x.lineTo(0, S); x.fill();
    x.fillStyle = 'rgba(70,36,16,.45)'; x.beginPath(); x.ellipse(S * 0.5, S * 0.16, S * 0.36, S * 0.12, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(60,30,12,.25)'; x.lineWidth = 1.6; for (let i = 0; i < 700; i++) { const px = r() * S, py = r() * S * 0.62; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 4, py + 5 + r() * 4); x.stroke(); } });
  const brownM = flatM(THREE, o.fur, 0.45), whiteM = flatM(THREE, o.white, 0.55), darkM = flatM(THREE, o.dark, 0.6), noseM = flatM(THREE, '#1e1618', 0.3);
  const BY = 0.38;
  K.add(body, new THREE.SphereGeometry(1, 30, 20).scale(0.13, 0.13, 0.27), furM, 0, BY, 0);
  K.add(body, new THREE.SphereGeometry(0.115, 18, 12).scale(1, 1.15, 0.9), whiteM, 0, BY + 0.0, 0.2);   // white chest
  const legG = new THREE.CylinderGeometry(0.03, 0.025, 0.3, 10).translate(0, -0.15, 0), pawG = new THREE.SphereGeometry(0.034, 12, 8).scale(1, 0.6, 1.35).translate(0, -0.3, 0.012);
  const legs = []; for (const [sx, sz, front] of [[-1, 1, 1], [1, 1, 1], [-1, -1, 0], [1, -1, 0]]) {
    const piv = new THREE.Group(); piv.position.set(sx * 0.075, BY - 0.04, sz * (front ? 0.17 : 0.18)); body.add(piv);
    K.add(piv, legG, front ? whiteM : brownM); K.add(piv, pawG, whiteM); legs.push({ piv, sx, sz, front, phase: (sx > 0) === (sz > 0) ? 0 : Math.PI }); }
  const neck = new THREE.Group(); neck.position.set(0, BY + 0.1, 0.23); body.add(neck);
  K.add(neck, new THREE.CylinderGeometry(0.065, 0.085, 0.16, 12).rotateX(-0.6), brownM, 0, 0.02, 0.0);
  const head = new THREE.Group(); head.position.set(0, 0.11, 0.05); neck.add(head);
  K.add(head, new THREE.SphereGeometry(0.115, 24, 16).scale(1, 0.95, 1.0), furM, 0, 0, 0);
  const muz = K.add(head, new THREE.CylinderGeometry(0.058, 0.07, 0.12, 16).rotateX(Math.PI / 2), whiteM, 0, -0.035, 0.12);
  K.add(head, new THREE.SphereGeometry(0.03, 12, 8).scale(1.2, 0.85, 0.9), noseM, 0, -0.012, 0.185);
  const ears = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.085, 0.07, -0.01); head.add(p);
    const e = K.add(p, new THREE.SphereGeometry(0.05, 14, 10).scale(0.55, 1.35, 0.28).translate(0, -0.055, 0), darkM); p.rotation.set(0.1, 0, s * 0.35); return { p, s }; });
  // a white blaze up the face
  K.add(head, new THREE.SphereGeometry(0.03, 10, 8).scale(0.8, 1.9, 0.4), whiteM, 0, 0.04, 0.105, false);
  const F = faceParts(THREE, K, head, { eyeX: 0.052, eyeY: 0.03, eyeZ: 0.098, eyeYaw: 0.38, er: 0.016, lidC: o.fur, mouthAt: new THREE.Vector3(0, -0.085, 0.14), mouthW: 0.04 });
  const tailPiv = new THREE.Group(); tailPiv.position.set(0, BY + 0.06, -0.26); body.add(tailPiv);
  { const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.08, -0.06), new THREE.Vector3(0, 0.17, -0.07), new THREE.Vector3(0, 0.24, -0.03)];
    K.add(tailPiv, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.016, 6), brownM);
    K.add(tailPiv, new THREE.SphereGeometry(0.022, 10, 8), whiteM, 0, 0.24, -0.03); }
  // red collar
  const col = K.add(neck, new THREE.TorusGeometry(0.075, 0.012, 6, 20), flatM(THREE, '#c0302a', 0.8), 0, 0.03, 0.0); col.rotation.x = Math.PI / 2 - 0.6;
  K.contact(root, 0.45, 0.8, 0.36);
  let camYaw = 0;
  const api = {
    root, head, body, kind: 'dog',
    pose(name = 'stand', t = 0, p = {}) {
      const sp = p.speed || 1; let bob = 0, pitch = 0; body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
      let nod = (p.nod || 0) * 0.3, turn = (p.turn || 0) * 0.7;
      if (name === 'walk' || name === 'trot') { const f = name === 'trot' ? 3.0 : 1.9, amp = name === 'trot' ? 0.6 : 0.4, ph = t * f * sp * Math.PI * 2;
        for (const L of legs) L.piv.rotation.set(Math.sin(ph + L.phase) * amp, 0, 0); bob = Math.abs(Math.sin(ph)) * (name === 'trot' ? 0.035 : 0.015); nod += Math.sin(ph * 2) * 0.05; }
      else if (name === 'sit') { pitch = -0.6; for (const L of legs) L.piv.rotation.set(L.front ? 0.6 : -1.2, 0, 0); }
      else { for (const L of legs) L.piv.rotation.set(0, 0, 0); if (name === 'look') turn = (p.turn ?? 0.8) * 0.8; }
      body.position.y = bob; if (pitch) { body.rotation.x = pitch; body.position.y = -0.04; body.position.z = -0.1; }
      const idle = name === 'stand' || name === 'look' ? Math.sin(t * 0.8 + o.seed) * 0.15 : 0;
      neck.rotation.set(nod + (pitch ? -pitch * 0.9 : 0), turn + idle + camYaw, Math.sin(t * 0.9) * 0.08);
      for (const E of ears) E.p.rotation.set(0.1 + bob * 3, 0, E.s * (0.35 + (blinkAt(o.seed * 3 + E.s, t) ? 0.25 : 0)));
      tailPiv.rotation.set(-0.2, 0, Math.sin(t * (name === 'sit' ? 6 : 11)) * 0.5);
    },
    face(expr, t = 0) { F.face(expr, t, o.seed); },
    face2cam(cam, k = 0.35) { const P = root.getWorldPosition(new THREE.Vector3()), to = Math.atan2(cam.position.x - P.x, cam.position.z - P.z);
      let d = to - root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); camYaw = Math.max(-0.6, Math.min(0.6, d * k)); },
  };
  api.pose('stand', 0); api.face('neutral', 0); return api;
}
