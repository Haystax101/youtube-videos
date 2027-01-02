// READY: makeCar78 makeHelmet78 driverSpec78 bossSpec78 rivalSpec78 mechSpec78 vacuum78 rug78 rulebook78
// fancar1978.js: ep 082 "The Most Unbeatable Fan Car, Banned After One Race" (Swedish Grand Prix, 17 June 1978).
// A procedural late-1970s Formula One car (flat wedge tub, low sidepods with sliding skirts, small nose wings, fat rear slicks, tall roll
// hoop, open cockpit) in an INVENTED plain livery (no team name, logo or sponsor). With { fan: true } it carries a big round fan in a
// shroud at the tail (the BT46B idea), otherwise a rear wing. 1 unit = 1 m, nose toward +x at yaw 0, wheels on y = 0, about 4.3 x 2.1 m.
//
//   const car = X.addProp(await makeCar78(X, { body: '#1f55b8', trim: '#f2ecd8', accent: '#ffc21f', number: '1', fan: true }));
//   every frame, after placing it: car.userData.drive(t, { speed (m/s), dist (m driven), steer (rad), squat (0..1: the fan sucking the car
//     down on its springs), fan (fan angle in rad; default follows t), stones (0..1: grit and stones thrown out of the fan), skirt (0..1:
//     the sliding skirts glow, for the explanation), shake (0..1: engine shake while revved) })
//   car.userData.sitIn(c, t, expr, { helmet, look, turn, talk, hl, hr, k2cam, cam })   as f1car.js: face over the cockpit rim, hands on the wheel.
//   car.userData.seat (car space), car.userData.fanAt (car-space centre of the fan disc), car.userData.rearAt (car-space point behind the car)
//   car.userData.airflow(k, t) streaks of air pulled under the car and blown out of the fan (k 0..1)
// Props: vacuum78(T) an upright vacuum cleaner (grip = userData.grip local, head on y = 0; userData.run(t, k) spins and rattles it),
//        rug78(T) a patterned carpet (2.4 x 1.6 m, userData.pull(k) lifts its middle, as if sucked), rulebook78(T) a thick rule book
//        (userData.set({ open, stamp }) "NO FANS" stamp on the open page).
// Cast specs (makeSticky): driverSpec78(o) race overalls in the livery colours, bossSpec78() (the team boss: grey hair, glasses, dark
// shirt), rivalSpec78(i) (rival team bosses / drivers in their own colours), mechSpec78(i) (mechanics in blue overalls).
import * as THREE from 'three';
import { makeKit } from './interiors.js';
import { headHalf, warpX, faceTurn, wear } from './fit.js';
import { makeHelmet } from './f1car.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const INK = '#17121c', TAU = Math.PI * 2;
const FXW = 1.33, RXW = -1.28, FYW = 0.70, RYW = 0.74, FRR = 0.29, RRR = 0.33;   // wheel x, half-track z, radius (front, rear)
const SEAT = [-0.02, 0.2, 0], WHEEL = [0.34, 0.6, 0], TILT = 0.5;
const FAN = [-1.98, 0.44, 0], FANR = 0.3;
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const phys = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.12, ...o });
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const canv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const FONT = (s) => `800 ${s}px Poppins, "Arial Black", sans-serif`;

// racing gloves (once per character)
function gloves(c, col = '#f3f1ec') { if (c.f78Gloves) return; c.f78Gloves = true; const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }), k = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  for (const s of ['l', 'r']) { const g = new THREE.Group(), sg = s === 'l' ? 1 : -1; for (const [r, x, y, sx, sy] of [[0.031, 0, 0, 1, 1.12], [0.014, sg * 0.024, 0.020, 1, 1.4]]) for (const [mt, q] of [[m, 0], [k, 0.005]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(r + q, 18, 12).scale(sx, sy, 0.95), mt); o.position.set(x, y, 0); o.userData.noCheck = true; if (q) o.userData.ink = o.userData.noInk = true; g.add(o); } g.traverse(o => { o.userData.inkClass = 'occluder'; }); c.hand(s).add(g); } }

function numberTex(number, body, trim) { return canv(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = INK; x.beginPath(); x.arc(128, 128, 122, 0, TAU); x.fill(); x.fillStyle = '#f7f4ea'; x.beginPath(); x.arc(128, 128, 110, 0, TAU); x.fill();
  x.fillStyle = INK; x.font = FONT(String(number).length > 1 ? 130 : 170); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(number), 128, 140); }); }
function stripeTex(body, trim, accent) { return canv(512, 128, (x, w, h) => { x.fillStyle = body; x.fillRect(0, 0, w, h); x.fillStyle = trim; x.fillRect(0, 40, w, 30); x.fillStyle = accent; x.fillRect(0, 76, w, 12); }); }

let BLOB = null; function shadowBlob() { if (!BLOB) BLOB = canv(128, 128, (x) => { x.filter = 'blur(13px)'; x.fillStyle = '#000'; x.fillRect(26, 26, 76, 76); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.7), new THREE.MeshBasicMaterial({ map: BLOB, color: '#0c0a14', transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.renderOrder = 1; mark(m, { noInk: true, noDepth: true, noCheck: true, noFit: true, noContact: true }); return m; }

export async function makeCar78(X, o = {}) { const S = { body: '#1f55b8', trim: '#f2ecd8', accent: '#ffc21f', number: '1', fan: true, ...o };
  if (document.fonts) await document.fonts.load('800 40px Poppins').catch(() => {});
  const root = new THREE.Group(); root.name = 'car78'; const chassis = new THREE.Group(); root.add(chassis); const k = makeKit(THREE, chassis);
  const M = { paint: phys(S.body), trim: phys(S.trim), accent: phys(S.accent), dark: phys('#24232b', { roughness: 0.55, clearcoat: 0.3 }), tyre: std('#25242b', { roughness: 0.88 }), rim: phys('#c9ccd4', { metalness: 0.6, roughness: 0.3 }),
    metal: phys('#a9adb8', { metalness: 0.7, roughness: 0.32 }), skirt: std('#1b1a20', { roughness: 0.6, emissive: '#ff3a1c', emissiveIntensity: 0 }), seat: std('#3a3644', { roughness: 0.9 }), grille: std('#3c3b44', { roughness: 0.5, metalness: 0.4 }) };
  // ---- tub: a side profile extruded across the car (the wedge nose, the scuttle, the cockpit dip, the engine cover)
  const GLOW = new THREE.MeshBasicMaterial({ color: '#ffb02a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const prof = (pts) => { const sh = new THREE.Shape(); pts.forEach(([a, b], i) => i ? sh.lineTo(a, b) : sh.moveTo(a, b)); sh.closePath(); return sh; };
  k.ext(prof([[2.18, 0.1], [2.18, 0.2], [1.55, 0.33], [0.9, 0.46], [0.5, 0.56], [0.42, 0.52], [-0.38, 0.52], [-0.4, 0.62], [-1.6, 0.6], [-1.72, 0.52], [-1.72, 0.1]]), 0.66, M.paint, 0, 0, 0, { bevel: 0.03 });
  // stripe band along both sides of the tub (trim + accent), the number roundel on the nose and both sides
  const stripe = new THREE.MeshStandardMaterial({ map: stripeTex(S.body, S.trim, S.accent), roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const s of [1, -1]) k.mesh(new THREE.PlaneGeometry(3.4, 0.2), stripe, 0.35, 0.3, s * 0.366, { ink: 'none', cast: false, rot: [0, s > 0 ? 0 : Math.PI, 0] });
  const NT = new THREE.MeshStandardMaterial({ map: numberTex(S.number), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -3 });
  k.mesh(new THREE.CircleGeometry(0.15, 32), NT, 1.55, 0.345, 0, { ink: 'none', cast: false, rot: [-Math.PI / 2 + 0.2, 0, -Math.PI / 2] });
  for (const s of [1, -1]) k.mesh(new THREE.CircleGeometry(0.17, 32), NT, -0.95, 0.43, s * 0.372, { ink: 'none', cast: false, rot: [0, s > 0 ? 0 : Math.PI, 0] });
  // cockpit: dark opening, seat back, small screen
  k.box(0.78, 0.04, 0.5, M.seat, 0.02, 0.5, 0, { r: 0.01, cast: false });
  k.box(0.08, 0.34, 0.46, M.seat, -0.34, 0.5, 0, { r: 0.02 });
  const scr = new THREE.MeshPhysicalMaterial({ color: '#6a8ab0', transparent: true, opacity: 0.4, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  k.mesh(new THREE.PlaneGeometry(0.32, 0.12), scr, 0.52, 0.62, 0, { ink: 'none', cast: false, rot: [0, Math.PI / 2, -0.45] }).userData.noDepth = true;
  // sidepods with the sliding skirts underneath (the seal that holds the low pressure under the car)
  for (const s of [1, -1]) { k.ext(prof([[0.55, 0.08], [0.55, 0.3], [0.2, 0.36], [-1.0, 0.38], [-1.2, 0.3], [-1.2, 0.08]]), 0.42, M.paint, 0, 0, s * 0.55, { bevel: 0.02 });
    k.box(1.72, 0.03, 0.44, M.trim, -0.32, 0.35, s * 0.55, { r: 0.008 });
    const sk = k.box(1.78, 0.08, 0.025, M.skirt, -0.33, 0.055, s * 0.775, { r: 0.006 }); sk.userData.skirt = true;
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.13, 0.06), GLOW); gl.position.set(-0.33, 0.06, s * 0.78); mark(gl, { noInk: true, noDepth: true, noCheck: true, noFit: true, noContact: true, noTone: true }); gl.renderOrder = 7; chassis.add(gl); }
  // (GLOW: the skirts light up for the explanation)
  // nose wings with end plates
  for (const s of [1, -1]) { k.box(0.42, 0.025, 0.42, M.accent, 1.95, 0.17, s * 0.52, { r: 0.006, rot: [0, 0, -0.12] }); k.box(0.34, 0.14, 0.018, M.dark, 1.95, 0.17, s * 0.735, { r: 0.004 }); }
  // roll hoop and mirrors
  k.tube([[-0.42, 0.55, 0.16], [-0.42, 0.95, 0.1], [-0.42, 0.98, 0], [-0.42, 0.95, -0.1], [-0.42, 0.55, -0.16]], 0.026, M.metal, { segs: 20 });
  for (const s of [1, -1]) { k.tube([[0.5, 0.5, s * 0.3], [0.52, 0.66, s * 0.44]], 0.01, M.dark, { segs: 4 }); k.box(0.04, 0.07, 0.12, M.paint, 0.52, 0.68, s * 0.47, { r: 0.01 }); }
  // steering wheel
  const swG = new THREE.Group(); swG.position.set(...WHEEL); swG.rotation.z = TILT; chassis.add(swG);
  { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 28), M.dark); r.rotation.y = Math.PI / 2; swG.add(r); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 12), M.metal); hub.rotation.z = Math.PI / 2; swG.add(hub); for (const a of [0, 2.1, 4.2]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.012, 0.12), M.metal); sp.position.set(0, Math.cos(a) * 0.06, Math.sin(a) * 0.06); sp.rotation.x = -a; swG.add(sp); } swG.traverse(q => { q.userData.noCheck = true; }); }
  // engine/gearbox block behind, exhausts
  k.box(0.6, 0.26, 0.5, M.metal, -1.85, 0.28, 0, { r: 0.03 });
  for (const s of [1, -1]) k.tube([[-1.5, 0.36, s * 0.24], [-1.8, 0.4, s * 0.3], [-2.05, 0.3, s * 0.3]], 0.03, M.metal, { segs: 10 });
  // rear: the fan in its round shroud (fan car) or a rear wing
  let FANG = null, BLADES = null;
  if (S.fan) { FANG = new THREE.Group(); FANG.position.set(...FAN); chassis.add(FANG); const kf = makeKit(THREE, FANG);
    kf.cyl(FANR + 0.06, FANR + 0.06, 0.2, M.paint, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 40, open: true }).material.side = THREE.DoubleSide;
    kf.mesh(new THREE.TorusGeometry(FANR + 0.06, 0.035, 10, 40), M.trim, -0.1, 0, 0, { rot: [0, Math.PI / 2, 0] });
    kf.mesh(new THREE.TorusGeometry(FANR + 0.06, 0.02, 8, 40), M.dark, 0.1, 0, 0, { rot: [0, Math.PI / 2, 0] });
    kf.mesh(new THREE.CircleGeometry(FANR + 0.05, 40), new THREE.MeshStandardMaterial({ color: '#1c1b22', roughness: 0.8, side: THREE.DoubleSide }), 0.09, 0, 0, { ink: 'none', rot: [0, -Math.PI / 2, 0] });   // the dark inside behind the blades
    BLADES = new THREE.Group(); FANG.add(BLADES); BLADES.position.x = -0.02;
    for (let i = 0; i < 6; i++) { const b = new THREE.Group(); b.rotation.x = i / 6 * TAU; BLADES.add(b); const m = new THREE.Mesh(new THREE.BoxGeometry(0.012, FANR * 0.82, 0.13), M.accent); m.position.y = FANR * 0.5; m.rotation.y = 0.5; b.add(m); }
    { const hub = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 10), M.metal); hub.scale.set(0.6, 1, 1); BLADES.add(hub); }
    for (let i = 0; i < 4; i++) { const g = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 2 * (FANR + 0.05)), M.grille); g.position.set(-0.11, (i - 1.5) * 0.15, 0); FANG.add(g); }   // a guard grille
    FANG.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; } });
    // the flat radiator deck over the engine (the "cooling" the team talked about)
    k.box(0.9, 0.05, 0.8, M.grille, -1.35, 0.64, 0, { r: 0.01 }); for (let i = 0; i < 9; i++) k.box(0.86, 0.012, 0.012, M.dark, -1.35, 0.668, -0.36 + i * 0.09, { r: 0, cast: false }); }
  else { k.box(0.34, 0.03, 1.02, M.accent, -2.05, 0.92, 0, { r: 0.008, rot: [0, 0, 0.18] }); for (const s of [1, -1]) k.box(0.42, 0.34, 0.02, M.paint, -2.05, 0.84, s * 0.52, { r: 0.005 }); k.box(0.06, 0.4, 0.06, M.dark, -1.98, 0.62, 0, { r: 0.01 }); }
  // ---- wheels (period: narrow fronts, fat rear slicks), yaw groups for steering
  const W = [];
  for (const [x, z, r, w, front] of [[FXW, FYW, FRR, 0.25, true], [RXW, RYW, RRR, 0.42, false]]) for (const s of [-1, 1]) { const yaw = new THREE.Group(); yaw.position.set(x, r, s * z); root.add(yaw); const roll = new THREE.Group(); yaw.add(roll);
    const kw = makeKit(THREE, roll); kw.cyl(r, r, w, M.tyre, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 30 }); kw.cyl(r * 0.6, r * 0.6, w + 0.01, M.rim, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 24 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; kw.box(0.04, 0.04, w + 0.02, M.dark, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, 0, { r: 0.005, cast: false }); }   // wheel nuts / spokes: they show the roll
    roll.traverse(q => { q.userData.noCheck = true; }); W.push({ yaw, roll, r, front, s });
    // suspension arms from the tub to the upright
    k.tube([[x, r + 0.02, s * 0.32], [x, r + 0.02, s * (z - w / 2)]], 0.015, M.dark, { segs: 3 }); }
  const blob = shadowBlob(); root.add(blob);
  // ---- stones and grit out of the fan: a pure function of t
  const NS = 46, rs = (() => { let q = 917; return () => (q = (q * 16807) % 2147483647) / 2147483647; })(), SEED = [...Array(NS)].map(() => [rs(), rs(), rs(), rs()]);
  const stoneG = new THREE.Group(); root.add(stoneG); const stoneM = std('#4a4038', { roughness: 0.95 }), dustM = new THREE.MeshBasicMaterial({ color: '#b8a888', transparent: true, opacity: 0.5, depthWrite: false });
  const STONES = SEED.map(([a, b, c, d], i) => { const m = new THREE.Mesh(i % 3 ? new THREE.DodecahedronGeometry(0.035 + 0.045 * a, 0) : new THREE.SphereGeometry(0.09 + 0.09 * b, 8, 6), i % 3 ? stoneM : dustM); m.userData.noCheck = m.userData.noContact = m.userData.noFit = true; if (!(i % 3)) m.userData.noInk = m.userData.noDepth = true; stoneG.add(m); return m; });
  const stones = (t, kk) => { stoneG.visible = kk > 0.01; if (!stoneG.visible) return; STONES.forEach((m, i) => { const [a, b, c, d] = SEED[i], life = 0.5 + 0.4 * a, age = ((t / life + b) % 1 + 1) % 1, fw = i % 3 === 0;
    const vx = -(5 + 7 * c), vy = 0.6 + 2.2 * d, vz = (a - 0.5) * 3.0; m.position.set(FAN[0] - 0.1 + vx * age * life, FAN[1] + (b - 0.5) * 0.4 + vy * age * life - 4.9 * (age * life) ** 2, (c - 0.5) * 0.5 + vz * age * life);
    if (m.position.y < 0.02) m.position.y = 0.02; m.rotation.set(age * 20 * a, age * 14, age * 9 * d); const sc = (fw ? 1 + 2.5 * age : 1) * (age < 0.05 ? age / 0.05 : 1) * kk; m.scale.setScalar(Math.max(0.001, sc)); if (fw) m.material.opacity = 0.45 * (1 - age) * kk; }); };
  // ---- airflow streaks: pulled in along the ground under the car, blown out of the fan
  const NA = 30, AIR = new THREE.Group(); root.add(AIR); const AM = new THREE.MeshBasicMaterial({ color: '#2fb4ff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const AIRS = [...Array(NA)].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.08), AM); mark(m, { noInk: true, noDepth: true, noCheck: true, noFit: true, noContact: true, noTone: true }); m.renderOrder = 8; AIR.add(m); return m; });
  const ASEED = [...Array(NA)].map(() => [rs(), rs(), rs()]);
  const airflow = (kk, t = 0) => { AIR.visible = kk > 0.01; AM.opacity = 0.9 * kk; if (!AIR.visible) return; ASEED.forEach(([a, b, c], i) => { const u = ((t * 0.9 + a) % 1), under = i % 2 === 0, m = AIRS[i];
    if (under) m.position.set(lerp(1.4, -1.7, u), 0.05 + 0.03 * c, (b - 0.5) * 1.3); else m.position.set(FAN[0] - 0.3 - u * 2.4, FAN[1] + (b - 0.5) * 0.45, (c - 0.5) * 0.5); m.scale.x = 0.4 + Math.sin(Math.PI * u); }); };
  const spin = (dist, speed) => { for (const w of W) { const rate = Math.abs(speed) / w.r / 30, A = rate > 0.25 ? 0.25 * 30 * (dist / Math.max(0.01, Math.abs(speed))) : dist / w.r; w.roll.rotation.z = -A; } };
  let st = 0; const steer = (a = 0) => { st = a; for (const w of W) if (w.front) w.yaw.rotation.y = a; swG.rotation.x = -a * 2.2; };
  const grip = (s, v = new THREE.Vector3()) => swG.localToWorld(v.set(-0.012, 0.03, s * 0.125));
  const U = root.userData; Object.assign(U, { spec: S, seat: new THREE.Vector3(...SEAT), chassis, mats: M, wheels: W, steer, grip, shadow: blob, fanAt: new THREE.Vector3(...FAN), rearAt: new THREE.Vector3(-3.2, 0.4, 0), airflow, stones,
    drive(t, q = {}) { const v = q.speed ?? 0; spin(q.dist ?? 0, v); steer(q.steer ?? 0); const sq = clamp(q.squat ?? 0), sh = (q.shake ?? 0) * 0.004 + Math.min(1, Math.abs(v) / 40) * 0.003;
      chassis.position.y = -0.085 * sq + sh * (Math.sin(t * 47) + Math.sin(t * 31 + 1)); chassis.rotation.z = (q.pitch ?? 0) + sh * 0.5 * Math.sin(t * 23); chassis.rotation.x = -(q.steer ?? 0) * Math.min(1, v / 30) * 0.04;
      if (BLADES) BLADES.rotation.x = q.fan ?? t * 7.9;   // under 0.27 rad a frame even at full speed: the blades never strobe
      M.skirt.emissiveIntensity = 2.2 * clamp(q.skirt ?? 0); GLOW.opacity = 1.0 * clamp(q.skirt ?? 0); GLOW.visible = GLOW.opacity > 0.01; stones(t, q.stones ?? 0); if (q.air !== undefined) airflow(q.air, t); else airflow(0); },
    sitIn(c, t, expr = 'focus', q = {}) { gloves(c, q.gloves); const cam = q.cam || X.cam; root.updateMatrixWorld(true); const yaw = Math.atan2(root.matrixWorld.elements[0], root.matrixWorld.elements[2]) + (q.look || 0), R = c.root, T3 = THREE;
      const p = chassis.localToWorld(new T3.Vector3(SEAT[0] + (q.lean || 0) * 0.5, 0, 0)); R.visible = true; R.position.copy(p); R.rotation.set(0, yaw, 0);
      if (!c.f78Patch) { c.f78Patch = true; const f = c.face2cam; c.face2cam = (...a) => { for (const g of R.children) if (g !== c.body && g.isGroup) g.visible = true; return f(...a); }; }
      c.face2cam(cam, q.k2cam ?? 0.86);
      const sit = { seat: SEAT[1], tuck: true, hl: [-0.2, 1.0, 0.3], hr: [0.2, 1.0, 0.3] }; c.pose('sit', t, sit); R.updateMatrixWorld(true);
      const bw = (c.spec.bw ?? 0.184) - 0.135, iy = (y) => { let a = 0.2, b = 2.2; for (let i = 0; i < 26; i++) { const m = (a + b) / 2, h = m < 0.9 ? m + 0.02 * Math.max(0, (m - 0.5) / 0.4) : m + 0.02 - 0.15 * Math.min(1, (m - 0.9) / 0.5); if (h < y) a = m; else b = m; } return (a + b) / 2; };
      const inv = (w) => { const v = c.body.worldToLocal(w), s = Math.sign(v.x) || 1, a = Math.abs(v.x), e = 0.8 + bw / 0.2; return [s * (a < 0.2 * e ? a / e : (a - bw) / 0.8), iy(v.y), v.z / 0.55]; };
      const hand = (kk, s) => Array.isArray(kk) ? kk : kk === 'up' ? [s * 0.42, 1.95 + Math.sin(t * 9) * 0.03, 0.12] : kk === 'fist' ? [s * 0.40, 1.72 + Math.abs(Math.sin(t * 8)) * 0.12, 0.2] : inv(grip(-s));
      sit.hl = hand(q.hl, -1); sit.hr = hand(q.hr, 1); c.pose('sit', t, sit); const b = q.bob ?? 1; c.head.position.y += b * 0.004 * Math.sin(t * 2.3); c.head.rotation.z += b * 0.025 * Math.sin(t * 1.3 + 0.6) - st * 0.18;
      if (q.turn !== undefined) c.turn = q.turn; else if (c.turn !== null) c.turn = null; c.face(expr, t, q.talk || 0, q); for (const g of c.root.children) if (g !== c.body && g.isGroup) g.visible = false; if (q.helmet) wear(c, q.helmet); return c; } });
  chassis.traverse(q => { if (q.isMesh) { q.userData.noCheck = q.userData.noCheck ?? true; q.userData.cls = 'paint'; } });
  root.userData.cls = 'paint'; steer(0); spin(0, 0); stones(0, 0); airflow(0); return root; }

export const makeHelmet78 = (X, color, o = {}) => makeHelmet(X, color, o);
const suit = (seed, c, t, o = {}) => ({ bean: true, seed, hat: 'none', costume: { base: c, collar: t, belt: t, buckle: '#d9d9e2', trousers: c, seed }, sleeve: c, legC: c, shoe: '#f4f1ea', ...o });
export const driverSpec78 = (o = {}) => suit(7801, o.color || '#1f55b8', o.trim || '#f2ecd8', { hair: '#6a3a1e', hairStyle: 'side', brows: 'thick', browC: '#4a2a14', ...(o.rest || {}) });
export const bossSpec78 = (o = {}) => ({ bean: true, seed: 7802, hat: 'none', hair: '#d8d4cc', hairStyle: 'bowl', brows: 'thick', browC: '#9a968c', glasses: true, wide: 0.98, costume: { base: '#2a2c36', collar: '#f2f2f2', trousers: '#4a4e5c', buttons: '#d8d8d8', seed: 7802 }, sleeve: '#2a2c36', legC: '#4a4e5c', shoe: '#1a1414', ...o });
export const rivalSpec78 = (i = 0, o = {}) => { const C = [['#1e7a3e', '#f4f1e6'], ['#c8281e', '#f4f1e6'], ['#e07a1c', '#1a1a1e'], ['#5a2a8a', '#ffd23a']][i % 4];
  return { ...suit(7810 + i, C[0], C[1]), hair: ['#2a1a12', '#8a8a8a', '#5a3418', '#1a1414'][i % 4], hairStyle: ['side', 'bowl', 'side', 'bowl'][i % 4], brows: 'thick', browC: '#2a1a12', tache: i % 2 === 0, tacheC: '#2a1a12', wide: [1.08, 1.0, 1.04, 0.98][i % 4], ...o }; };
export const mechSpec78 = (i = 0, o = {}) => ({ ...suit(7830 + i, '#2c4a8a', '#f2ecd8', { shoe: '#1a1414' }), hair: ['#2a1a12', '#c88a3a', '#5a3622', '#1a1214', '#8a5a2a'][i % 5], hairStyle: i % 2 ? 'bowl' : 'side', tache: i % 3 === 1, tacheC: '#3a2416', brows: 'thick', wide: 0.96 + 0.04 * (i % 3), ...o });

// ---------- props ----------
export function vacuum78(T) { const g = new T.Group(); g.name = 'vacuum78'; const k = makeKit(T, g), red = phys('#d83a2a'), cream = phys('#f0e6cc'), dk = std('#2a2830'), chrome = phys('#c8ccd4', { metalness: 0.7, roughness: 0.25 });
  const head = new T.Group(); g.add(head); const kh = makeKit(T, head); kh.box(0.42, 0.09, 0.3, red, 0, 0.055, 0.02, { r: 0.03 }); kh.box(0.44, 0.02, 0.32, dk, 0, 0.012, 0.02, { r: 0.008 }); kh.cyl(0.03, 0.03, 0.3, dk, 0, 0.04, 0.17, { rot: [0, 0, Math.PI / 2] });
  const body = new T.Group(); body.position.set(0, 0.1, -0.08); g.add(body); const kb = makeKit(T, body); kb.box(0.24, 0.5, 0.16, cream, 0, 0.32, 0, { r: 0.05 }); kb.box(0.2, 0.2, 0.02, red, 0, 0.36, 0.085, { r: 0.01 }); kb.tube([[0, 0.55, 0], [0, 1.0, -0.02]], 0.016, chrome, { segs: 4 }); kb.box(0.2, 0.035, 0.035, dk, 0, 1.0, -0.02, { r: 0.015 });
  g.traverse(q => { q.userData.noCheck = true; }); g.userData.cls = 'paint'; g.userData.grip = new T.Vector3(0, 1.1, -0.1);
  g.userData.run = (t, kk) => { body.position.x = 0.004 * kk * Math.sin(t * 41); body.rotation.z = 0.01 * kk * Math.sin(t * 37); }; g.userData.body = body; return g; }
export function rug78(T) { const g = new T.Group(); g.name = 'rug78'; const tex = canv(1024, 680, (x, w, h) => { x.fillStyle = '#8a2a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8c070'; x.lineWidth = 22; x.strokeRect(40, 40, w - 80, h - 80); x.strokeStyle = '#1e3a6a'; x.lineWidth = 14; x.strokeRect(80, 80, w - 160, h - 160);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const cx = 180 + i * 110, cy = 180 + j * 110; x.fillStyle = (i + j) % 2 ? '#e8c070' : '#1e3a6a'; x.beginPath(); x.moveTo(cx, cy - 36); x.lineTo(cx + 36, cy); x.lineTo(cx, cy + 36); x.lineTo(cx - 36, cy); x.closePath(); x.fill(); }
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},.06)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  const geo = new T.PlaneGeometry(2.4, 1.6, 48, 32); geo.rotateX(-Math.PI / 2); const base = geo.attributes.position.array.slice(); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.95 })); m.position.y = 0.012; m.receiveShadow = true; g.add(m);
  g.traverse(q => { q.userData.noCheck = q.userData.noContact = true; }); g.userData.cls = 'cloth';
  g.userData.pull = (kk, cx = 0, cz = 0) => { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = base[i * 3], z = base[i * 3 + 2], d = Math.hypot(x - cx, z - cz); a.setY(i, kk * 0.09 * Math.exp(-(d * d) / 0.06)); } a.needsUpdate = true; geo.computeVertexNormals(); }; g.userData.pull(0); return g; }
export function rulebook78(T) { const g = new T.Group(); g.name = 'rulebook78'; const k = makeKit(T, g), cov = phys('#173a7a', { clearcoat: 0.3 }), W = 0.34, D = 0.46, H = 0.08;
  const page = canv(512, 700, (x, w, h) => { x.fillStyle = '#f2ead4'; x.fillRect(0, 0, w, h); x.fillStyle = INK; x.font = FONT(44); x.textAlign = 'center'; x.fillText('RULES 1979', w / 2, 80); x.fillStyle = '#9a9488'; for (let i = 0; i < 14; i++) x.fillRect(50, 130 + i * 34, w - 100 - (i % 3) * 60, 10); });
  const stamp = canv(512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#d8241c'; x.lineWidth = 18; x.strokeRect(20, 20, w - 40, h - 40); x.fillStyle = '#d8241c'; x.font = FONT(120); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NO FANS', w / 2, h / 2 + 6); });
  k.box(W * 2 + 0.02, H * 0.5, D, cov, 0, H * 0.25, 0, { r: 0.01 }); k.box(W * 2, H * 0.4, D - 0.02, std('#efe6cc'), 0, H * 0.5 + 0.01, 0, { r: 0.004 });
  const pm = new T.MeshStandardMaterial({ map: page, roughness: 0.8 }); for (const s of [-1, 1]) k.mesh(new T.PlaneGeometry(W - 0.02, D - 0.04), pm, s * W / 2, H * 0.72 + 0.012, 0, { ink: 'none', cast: false, rot: [-Math.PI / 2, 0, 0] });
  const sm = new T.MeshBasicMaterial({ map: stamp, transparent: true, opacity: 0, depthWrite: false }); const st = k.mesh(new T.PlaneGeometry(0.3, 0.15), sm, W / 2, H * 0.72 + 0.016, 0, { ink: 'none', cast: false, rot: [-Math.PI / 2, 0, 0.2] });
  g.traverse(q => { q.userData.noCheck = true; }); g.userData.cls = 'paper'; g.userData.set = ({ stamp: sk = 0 } = {}) => { sm.opacity = clamp(sk); st.scale.setScalar(1 + 0.6 * (1 - ss(0, 1, sk))); }; g.userData.set({}); return g; }
