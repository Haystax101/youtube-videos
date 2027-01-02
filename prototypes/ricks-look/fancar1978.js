// READY: makeCar78 makeHelmet78 driverSpec78 bossSpec78 rivalSpec78 mechSpec78 vacuum78 rug78 rulebook78 pitdress78 papers78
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
function blurTex(col) { return canv(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h / 2, 14, w / 2, h / 2, 124); g.addColorStop(0, 'rgba(60,60,66,0.9)'); g.addColorStop(0.25, col); g.addColorStop(0.9, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = 0.55; x.fillStyle = g; x.beginPath(); x.arc(w / 2, h / 2, 124, 0, TAU); x.fill();
    x.globalAlpha = 0.35; x.strokeStyle = '#2a2830'; for (let i = 0; i < 10; i++) { x.lineWidth = 3 + (i % 3) * 2; x.beginPath(); x.arc(w / 2, h / 2, 40 + i * 8.5, 0, TAU); x.stroke(); } }); }
let TYRE = null; function tyreTex() { if (TYRE) return TYRE; TYRE = canv(512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = FONT(40); x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [word, a0] of [['ROADSTAR', -Math.PI / 2], ['ROADSTAR', Math.PI / 2]]) { const chars = word.split(''), R = 214, step = 0.115; chars.forEach((ch, i) => { const a = a0 + (i - (chars.length - 1) / 2) * step; x.save(); x.translate(w / 2 + R * Math.cos(a), h / 2 + R * Math.sin(a)); x.rotate(a + Math.PI / 2); x.fillText(ch, 0, 0); x.restore(); }); }
    x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h / 2, 180, 0, TAU); x.stroke(); }); return TYRE; }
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
  const soft = (shape, depth, bev = 0.04, taper = null) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 16 }); g.translate(0, 0, -depth / 2);
    if (taper) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, taper(a.getX(i), a.getY(i), a.getZ(i))); g.computeVertexNormals(); } return g; };
  // the tub: a wedge nose tapering to a narrow tip in plan, a hollow cockpit (floor 0.3, thin side walls), the engine bay tapering to the gearbox
  const tubW = (x) => x > 0.45 ? lerp(1, 0.36, ss(0.45, 2.2, x)) : x < -1.15 ? lerp(1, 0.78, ss(-1.15, -1.75, x)) : 1;
  k.mesh(soft(prof([[2.2, 0.1], [2.22, 0.17], [1.55, 0.31], [0.9, 0.44], [0.5, 0.55], [0.44, 0.3], [-0.36, 0.3], [-0.4, 0.6], [-1.6, 0.58], [-1.74, 0.5], [-1.74, 0.1]]), 0.62, 0.045, (x, y, z) => z * tubW(x)), M.paint, 0, 0, 0);
  for (const s of [1, -1]) k.mesh(soft(prof([[0.46, 0.28], [0.46, 0.5], [0.2, 0.53], [-0.38, 0.55], [-0.38, 0.28]]), 0.03, 0.012), M.paint, 0, 0, s * 0.37);   // cockpit side walls (flush with the tub sides)
  k.mesh(new THREE.SphereGeometry(1, 24, 14, 0, TAU, 0, Math.PI / 2).scale(0.42, 0.2, 0.25), M.paint, -0.78, 0.56, 0);   // curved engine cover / airbox hump behind the hoop
  k.mesh(new THREE.SphereGeometry(0.09, 16, 10).scale(1.6, 0.6, 1), M.paint, 2.2, 0.15, 0);   // rounded nose tip
  // stripe band along both sides of the tub (trim + accent), the number roundel on the nose and both sides
  const stripe = new THREE.MeshStandardMaterial({ map: stripeTex(S.body, S.trim, S.accent), roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const s of [1, -1]) k.mesh(new THREE.PlaneGeometry(3.4, 0.2), stripe, 0.35, 0.3, s * 0.366, { ink: 'none', cast: false, rot: [0, s > 0 ? 0 : Math.PI, 0] });
  const NT = new THREE.MeshStandardMaterial({ map: numberTex(S.number), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -3 });
  k.mesh(new THREE.CircleGeometry(0.15, 32), NT, 1.55, 0.345, 0, { ink: 'none', cast: false, rot: [-Math.PI / 2 + 0.2, 0, -Math.PI / 2] });
  for (const s of [1, -1]) k.mesh(new THREE.CircleGeometry(0.17, 32), NT, -0.95, 0.43, s * 0.372, { ink: 'none', cast: false, rot: [0, s > 0 ? 0 : Math.PI, 0] });
  // cockpit: dark opening, seat back, small screen
  k.box(0.78, 0.04, 0.6, M.seat, 0.04, 0.31, 0, { r: 0.01, cast: false });   // cockpit floor
  k.box(0.08, 0.34, 0.46, M.seat, -0.34, 0.5, 0, { r: 0.02 });
  const scr = new THREE.MeshPhysicalMaterial({ color: '#6a8ab0', transparent: true, opacity: 0.4, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  k.mesh(new THREE.PlaneGeometry(0.32, 0.12), scr, 0.52, 0.62, 0, { ink: 'none', cast: false, rot: [0, Math.PI / 2, -0.45] }).userData.noDepth = true;
  // sidepods with the sliding skirts underneath (the seal that holds the low pressure under the car)
  for (const s of [1, -1]) { k.mesh(soft(prof([[0.6, 0.08], [0.6, 0.24], [0.3, 0.35], [-0.9, 0.38], [-1.2, 0.3], [-1.22, 0.08]]), 0.36, 0.05, (x, y, z) => { const zin = -0.18 * s; return zin + (z - zin) * lerp(1, 0.4, ss(0.0, 0.6, x)); }), M.paint, 0, 0, s * 0.55);
    for (let i = 0; i < 5; i++) k.box(0.02, 0.1, 0.3, M.dark, 0.36 - i * 0.05, 0.2, s * 0.56, { r: 0.004, cast: false });   // radiator inlet slats
    k.box(1.72, 0.03, 0.44, M.trim, -0.32, 0.35, s * 0.55, { r: 0.008 });
    const sk = k.box(1.78, 0.08, 0.025, M.skirt, -0.33, 0.055, s * 0.775, { r: 0.006 }); sk.userData.skirt = true;
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.13, 0.06), GLOW); gl.position.set(-0.33, 0.06, s * 0.78); mark(gl, { noInk: true, noDepth: true, noCheck: true, noFit: true, noContact: true, noTone: true }); gl.renderOrder = 7; chassis.add(gl); }
  // (GLOW: the skirts light up for the explanation)
  // nose wings with end plates
  for (const s of [1, -1]) { k.box(0.46, 0.03, 0.5, M.accent, 1.98, 0.17, s * 0.5, { r: 0.012, rot: [0.0, s * 0.18, -0.14] }); k.box(0.38, 0.16, 0.022, M.dark, 1.96, 0.18, s * 0.76, { r: 0.01 }); k.box(0.3, 0.02, 0.36, M.trim, 1.9, 0.225, s * 0.52, { r: 0.008, rot: [0, s * 0.18, -0.24] }); }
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
  let FANG = null, BLADES = null, BLM = null, BLUR = null, BLURD = null;
  if (S.fan) { FANG = new THREE.Group(); FANG.position.set(...FAN); chassis.add(FANG); const kf = makeKit(THREE, FANG);
    kf.cyl(FANR + 0.06, FANR + 0.06, 0.2, M.paint, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 40, open: true }).material.side = THREE.DoubleSide;
    kf.mesh(new THREE.TorusGeometry(FANR + 0.06, 0.035, 10, 40), M.trim, -0.1, 0, 0, { rot: [0, Math.PI / 2, 0] });
    kf.mesh(new THREE.TorusGeometry(FANR + 0.06, 0.02, 8, 40), M.dark, 0.1, 0, 0, { rot: [0, Math.PI / 2, 0] });
    kf.mesh(new THREE.CircleGeometry(FANR + 0.05, 40), new THREE.MeshStandardMaterial({ color: '#1c1b22', roughness: 0.8, side: THREE.DoubleSide }), 0.09, 0, 0, { ink: 'none', rot: [0, -Math.PI / 2, 0] });   // the dark inside behind the blades
    BLADES = new THREE.Group(); FANG.add(BLADES); BLADES.position.x = -0.02;
    BLM = phys(S.accent, { transparent: true }); for (let i = 0; i < 10; i++) { const b = new THREE.Group(); b.rotation.x = i / 10 * TAU; BLADES.add(b); const m = new THREE.Mesh(new THREE.BoxGeometry(0.01, FANR * 0.84, 0.085), BLM); m.position.y = FANR * 0.52; m.rotation.y = 0.62; b.add(m); }
    BLUR = new THREE.MeshBasicMaterial({ map: blurTex(S.accent), transparent: true, opacity: 0, depthWrite: false }); { const d = new THREE.Mesh(new THREE.CircleGeometry(FANR + 0.02, 48), BLUR); d.position.x = -0.06; d.rotation.y = -Math.PI / 2; mark(d, { noInk: true, noCheck: true, noContact: true, noFit: true, noDepth: true }); d.renderOrder = 6; FANG.add(d); BLURD = d; }
    { const hub = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 10), M.metal); hub.scale.set(0.6, 1, 1); BLADES.add(hub); }
    for (let i = 0; i < 4; i++) { const g = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 2 * (FANR + 0.05)), M.grille); g.position.set(-0.11, (i - 1.5) * 0.15, 0); FANG.add(g); }   // a guard grille
    FANG.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; } });
    // the flat radiator deck over the engine (the "cooling" the team talked about)
    k.box(0.9, 0.05, 0.8, M.grille, -1.35, 0.64, 0, { r: 0.01 }); for (let i = 0; i < 9; i++) k.box(0.86, 0.012, 0.012, M.dark, -1.35, 0.668, -0.36 + i * 0.09, { r: 0, cast: false }); }
  else { k.box(0.34, 0.03, 1.02, M.accent, -2.05, 0.92, 0, { r: 0.008, rot: [0, 0, 0.18] }); for (const s of [1, -1]) k.box(0.42, 0.34, 0.02, M.paint, -2.05, 0.84, s * 0.52, { r: 0.005 }); k.box(0.06, 0.4, 0.06, M.dark, -1.98, 0.62, 0, { r: 0.01 }); }
  // ---- wheels (period: narrow fronts, fat rear slicks), yaw groups for steering
  const W = []; let LW = null;
  for (const [x, z, r, w, front] of [[FXW, FYW, FRR, 0.25, true], [RXW, RYW, RRR, 0.42, false]]) for (const s of [-1, 1]) { const yaw = new THREE.Group(); yaw.position.set(x, r, s * z); root.add(yaw); const roll = new THREE.Group(); yaw.add(roll);
    const kw = makeKit(THREE, roll); { const h = w / 2, P = [[r * 0.6, -h], [r - 0.06, -h], [r - 0.02, -h + 0.02], [r - 0.003, -h + 0.06], [r, -h + 0.09], [r, h - 0.09], [r - 0.003, h - 0.06], [r - 0.02, h - 0.02], [r - 0.06, h], [r * 0.6, h]];
      kw.lathe(P, M.tyre, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 36 });
      const lm = new THREE.MeshBasicMaterial({ map: tyreTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: '#d8d4c8' });
      const lw = new THREE.Mesh(new THREE.CircleGeometry(r * 0.97, 40), lm); LW = lw; lw.position.z = s * (h + 0.002); if (s < 0) lw.rotation.y = Math.PI; mark(lw, { noInk: true, noCheck: true, noContact: true, noFit: true }); roll.add(lw); } kw.cyl(r * 0.6, r * 0.6, w + 0.01, M.rim, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 24 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; kw.box(0.04, 0.04, w + 0.02, M.dark, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, 0, { r: 0.005, cast: false }); }   // wheel nuts / spokes: they show the roll
    roll.traverse(q => { q.userData.noCheck = true; }); W.push({ yaw, roll, r, front, s, lw: LW });
    // suspension arms from the tub to the upright
    const ze = s * (z - w / 2 - 0.02), zi = s * 0.3;
    for (const [dy, rr] of [[-0.07, 0.013], [0.09, 0.012]]) { k.tube([[x + 0.2, r + dy, zi], [x, r + dy * 0.8, ze]], rr, M.dark, { segs: 3 }); k.tube([[x - 0.2, r + dy, zi], [x, r + dy * 0.8, ze]], rr, M.dark, { segs: 3 }); }
    k.tube([[x, r - 0.06, ze - s * 0.03], [x + 0.05, r + 0.24, zi]], 0.01, M.metal, { segs: 3 }); }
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
  const spin = (dist, speed) => { for (const w of W) { const rate = Math.abs(speed) / w.r / 30, A = rate > 0.25 ? 0.25 * 30 * (dist / Math.max(0.01, Math.abs(speed))) : dist / w.r; w.roll.rotation.z = -A; if (w.lw) { const o = 1 - clamp((rate - 0.015) / 0.03); w.lw.material.opacity = o; w.lw.visible = o > 0.01; } } };   // the sidewall letters only while the wheel barely turns (turning text strobes)
  let st = 0; const steer = (a = 0) => { st = a; for (const w of W) if (w.front) w.yaw.rotation.y = a; swG.rotation.x = -a * 2.2; };
  const grip = (s, v = new THREE.Vector3()) => swG.localToWorld(v.set(-0.012, 0.03, s * 0.125));
  const U = root.userData; Object.assign(U, { spec: S, seat: new THREE.Vector3(...SEAT), chassis, mats: M, wheels: W, steer, grip, shadow: blob, fanAt: new THREE.Vector3(...FAN), rearAt: new THREE.Vector3(-3.2, 0.4, 0), airflow, stones,
    drive(t, q = {}) { const v = q.speed ?? 0; spin(q.dist ?? 0, v); steer(q.steer ?? 0); const sq = clamp(q.squat ?? 0), sh = (q.shake ?? 0) * 0.004 + Math.min(1, Math.abs(v) / 40) * 0.003;
      chassis.position.y = -0.085 * sq + sh * (Math.sin(t * 47) + Math.sin(t * 31 + 1)); chassis.rotation.z = (q.pitch ?? 0) + sh * 0.5 * Math.sin(t * 23); chassis.rotation.x = -(q.steer ?? 0) * Math.min(1, v / 30) * 0.04;
      if (BLADES) { BLADES.rotation.x = q.fan ?? t * 7.9; const bk = Math.max(clamp(((q.fanV ?? 0) - 4) / 14), clamp((Math.abs(v) - 4) / 14)); BLUR.opacity = 0.92 * bk; BLURD.visible = bk > 0.01; BLURD.rotation.x = (q.fan ?? t * 7.9) * 0.1; BLM.opacity = clamp(1 - 1.6 * bk); BLM.depthWrite = bk < 0.3; BLADES.visible = BLM.opacity > 0.02; }   // fast blades would strobe: the blur disc takes over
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

// ---------- pit dressing (082 v2): layered detail at every distance round the hero box / garage ----------
// pitdress78(T, items) -> Group in the pits1998 set's own coordinates (add it to the set). items: [[kind, x, y, z, ry]] with kind
// 'tyres' (a stack of 4 slicks with invented sidewall letters), 'cart' (a red tool cart with drawers and tools), 'fuel' (a fuel rig:
// tall drum on a trolley with a hose), 'jack' (a trolley jack), 'bottle' (an air bottle on a stand), 'bench' (a low parts bench with
// a gearbox on it), 'boards' (a pit board leaning on a stand).
export function pitdress78(T, items) { const g = new T.Group(); g.name = 'pitdress78'; const k = makeKit(T, g);
  const red = phys('#d42a22'), dk = std('#24232b'), tyre = std('#222129', { roughness: 0.9 }), chrome = phys('#c8ccd4', { metalness: 0.7, roughness: 0.25 }), yel = phys('#f2c21a'), wood = std('#8a6238'), grey = phys('#7a7e88', { metalness: 0.5, roughness: 0.4 });
  const tl = new T.MeshBasicMaterial({ map: tyreTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: '#d8d4c8' });
  for (const [kind, x, y, z, ry = 0] of items) { const q = k.group(x, y, z, ry, g), kq = makeKit(T, q);
    if (kind === 'tyres') for (let i = 0; i < 4; i++) { const r = 0.33, w = 0.38, h = w / 2, yy = h + i * (w + 0.005), P = [[r * 0.55, -h], [r - 0.06, -h], [r - 0.02, -h + 0.02], [r, -h + 0.08], [r, h - 0.08], [r - 0.02, h - 0.02], [r - 0.06, h], [r * 0.55, h]];
      kq.lathe(P, tyre, 0, yy, 0, { seg: 32 }); const d = new T.Mesh(new T.CircleGeometry(r * 0.97, 36), tl); d.rotation.x = -Math.PI / 2; d.position.y = yy + h + 0.002; d.rotation.z = i * 0.9; d.userData.noInk = true; q.add(d); }
    else if (kind === 'cart') { kq.box(0.7, 0.8, 0.45, red, 0, 0.5, 0, { r: 0.02 }); for (let i = 0; i < 5; i++) kq.box(0.66, 0.012, 0.01, dk, 0, 0.2 + i * 0.15, 0.228, { r: 0, cast: false }); for (let i = 0; i < 5; i++) kq.box(0.14, 0.02, 0.02, chrome, 0, 0.27 + i * 0.15, 0.24, { r: 0.006 });
      kq.box(0.74, 0.03, 0.49, dk, 0, 0.915, 0, { r: 0.008 }); for (const [sx, sz] of [[-0.3, -0.18], [0.3, -0.18], [-0.3, 0.18], [0.3, 0.18]]) kq.cyl(0.045, 0.045, 0.04, dk, sx, 0.045, sz, { rot: [Math.PI / 2, 0, 0] });
      kq.box(0.26, 0.03, 0.05, chrome, -0.12, 0.95, 0.05, { r: 0.01, rot: [0, 0.4, 0] }); kq.box(0.22, 0.025, 0.04, yel, 0.15, 0.945, -0.06, { r: 0.01, rot: [0, -0.3, 0] }); kq.tube([[-0.38, 0.7, -0.2], [-0.45, 0.85, -0.2], [-0.45, 0.85, 0.2], [-0.38, 0.7, 0.2]], 0.012, chrome, { segs: 10 }); }
    else if (kind === 'fuel') { kq.cyl(0.26, 0.26, 1.2, grey, 0, 0.75, 0, { seg: 28 }); kq.cyl(0.27, 0.27, 0.04, red, 0, 1.0, 0, { seg: 28 }); kq.cyl(0.27, 0.27, 0.04, red, 0, 0.5, 0, { seg: 28 }); kq.cyl(0.08, 0.08, 0.08, dk, 0, 1.38, 0);
      kq.box(0.7, 0.05, 0.6, dk, 0, 0.12, 0, { r: 0.01 }); for (const sx of [-0.28, 0.28]) kq.cyl(0.07, 0.07, 0.05, dk, sx, 0.07, 0.3, { rot: [Math.PI / 2, 0, 0] }); kq.tube([[0, 1.38, 0], [0.2, 1.55, 0.1], [0.45, 1.2, 0.2], [0.5, 0.5, 0.25], [0.35, 0.2, 0.32]], 0.03, dk, { segs: 24 }); }
    else if (kind === 'jack') { kq.box(0.7, 0.08, 0.26, red, 0, 0.1, 0, { r: 0.02 }); kq.tube([[-0.35, 0.14, 0], [-0.8, 0.75, 0]], 0.02, chrome, { segs: 4 }); kq.box(0.08, 0.04, 0.3, dk, -0.82, 0.77, 0, { r: 0.01 }); for (const sz of [-0.11, 0.11]) kq.cyl(0.05, 0.05, 0.04, dk, 0.28, 0.05, sz, { rot: [Math.PI / 2, 0, 0] }); }
    else if (kind === 'bottle') { kq.cyl(0.11, 0.11, 1.1, phys('#2a5ad0'), 0, 0.65, 0, { seg: 20 }); kq.sph(0.11, phys('#2a5ad0'), 0, 1.2, 0); kq.cyl(0.03, 0.03, 0.1, chrome, 0, 1.33, 0); kq.box(0.3, 0.06, 0.3, dk, 0, 0.05, 0, { r: 0.01 }); kq.tube([[0, 1.35, 0], [0.15, 1.2, 0.1], [0.2, 0.3, 0.15], [0.05, 0.05, 0.3]], 0.015, dk, { segs: 16 }); }
    else if (kind === 'bench') { kq.box(1.2, 0.05, 0.6, wood, 0, 0.75, 0, { r: 0.01 }); for (const [sx, sz] of [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]]) kq.box(0.05, 0.75, 0.05, dk, sx, 0.375, sz, { r: 0.005 });
      kq.box(0.45, 0.3, 0.32, grey, -0.15, 0.93, 0, { r: 0.04 }); kq.cyl(0.08, 0.08, 0.2, grey, 0.15, 0.9, 0, { rot: [0, 0, Math.PI / 2] }); kq.box(0.3, 0.02, 0.2, chrome, 0.35, 0.79, 0.1, { r: 0.005 }); }
    else if (kind === 'boards') { kq.box(0.05, 1.3, 0.05, dk, 0, 0.65, 0, { r: 0.01 }); kq.box(0.6, 0.45, 0.03, dk, 0, 1.1, 0.04, { r: 0.01 }); kq.box(0.5, 0.1, 0.01, yel, 0, 1.22, 0.06, { r: 0 }); kq.box(0.5, 0.1, 0.01, phys('#f4f1e6'), 0, 1.06, 0.06, { r: 0 }); kq.box(0.5, 0.06, 0.01, yel, 0, 0.94, 0.06, { r: 0 }); } }
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; q.userData.noCheck = true; } }); g.userData.cls = 'paint'; return g; }

// loose papers on the pit floor that the fan blows away: papers78(T, n) -> Group; userData.set(t, origin (Vector3, world), dir (Vector3, unit,
// the way the fan blows), blows [times]) : each blip lifts them, they tumble away along dir and settle (a pure function of t).
export function papers78(T, n = 6) { const g = new T.Group(); g.name = 'papers78'; const tex = canv(128, 180, (x, w, h) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, h); x.fillStyle = '#9a948a'; for (let i = 0; i < 9; i++) x.fillRect(14, 18 + i * 17, w - 28 - (i % 3) * 18, 5); });
  const m = new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide }); let q = 411; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const P = [...Array(n)].map(() => { const s = new T.Mesh(new T.PlaneGeometry(0.21, 0.297), m); s.userData.noInk = s.userData.noCheck = s.userData.noContact = s.userData.noFit = true; s.castShadow = true; g.add(s); return { s, a: rr(), b: rr(), c: rr(), d: rr() }; });
  g.userData.set = (t, o, dir, blows = []) => { const side = new T.Vector3(-dir.z, 0, dir.x);
    P.forEach(({ s, a, b, c, d }, i) => { let dist = 0, lift = 0, spin = 0; for (const T0 of blows) { const u = t - T0 - 0.05 - 0.08 * a; if (u <= 0) continue; const k = 1 - Math.exp(-u / 0.55); dist += (0.7 + 0.8 * b) * k; lift = Math.max(lift, (0.5 + 0.6 * c) * Math.sin(Math.PI * Math.min(1, u / (0.9 + 0.4 * d))) * (u < 0.9 + 0.4 * d ? 1 : 0)); spin += (3 + 5 * d) * k; }
      const p = o.clone().addScaledVector(dir, (a - 0.5) * 0.5 + dist).addScaledVector(side, (b - 0.5) * 0.9 + 0.25 * Math.sin(spin * 0.5)); p.y = 0.004 + 0.001 * i + lift; s.position.copy(p);
      s.rotation.set(-Math.PI / 2 + (lift > 0.01 ? Math.sin(spin) * 1.1 : 0), (a - 0.5) * 3 + spin * 0.6, lift > 0.01 ? Math.cos(spin * 0.8) * 0.7 : 0); }); g.updateMatrixWorld(true); }; return g; }
