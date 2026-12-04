// Ep 027 shots, beats 8-13 (33.31 s to the end). Owner: agent C. build(X) pushes this part's shots with X.shot() in time order.
// v2 (george 4 Dec: "poor camera angles, lack of movement"): every narrated verb is acted on its word, faces front
// three-quarter, subjects big, ~2 shots a sentence (shotplan.md, Agent C).
import * as PR from '../../prototypes/ricks-look/props.js';
import { makeFlag } from '../../prototypes/ricks-look/flags.js';
export function build(X) {
const { THREE, cam, DUR, V, clamp, lerp, ease, WT, TB, D2R, RY, makeSticky, GD, SR, GM, AT, AN, ST, M_, wp, mk,
  MAC2, beast, std, KID, VENIZ, CONST, CROWD, SOLD, CHURCH, DOCS,
  place, walkTo, S, shot, hold, fromCam, fx, yawTo, headOf } = X;
const PTOP = mk(GD, 'perchTop');
const edge = (yawDeg, d = 0.3) => PTOP.clone().add(V(Math.sin(yawDeg * D2R) * d, 0, Math.cos(yawDeg * D2R) * d));   // the platform's edge toward a camera at yawDeg (the pole stays behind the monkey)
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
// a world point -> the hand target place() wants (o.hl / o.hr are in body space, z squashed by .55, y bent by handY)
const handFor = (c, p) => { c.root.updateMatrixWorld(true); const l = c.body.worldToLocal(p.clone()), sx = Math.sign(l.x) || 1;
  const y = l.y < 0.9 ? l.y - 0.01 : (l.y < 1.27 ? (l.y - 0.29) / 0.7 : l.y + 0.13); return [Math.abs(l.x) > 0.12 ? sx * (Math.abs(l.x) - 0.1) / 0.8 : l.x * 0.1 / 0.12 / 0.8, y, l.z / 0.55]; };
// sit facing ry but only partly turned to the camera (k), so the bent legs read in three-quarter instead of pointing at the lens
const sitAt = (c, p, ry, expr, t, o = {}, k = 0.35) => { c.place(null, p, ry, 'sit', expr, t, o); c.face2cam(cam, k); c.pose('sit', t, o); c.face(expr, t, o.talk || 0, o); c.root.updateMatrixWorld(true); };
const faceCam = (o) => { o.rotation.y = Math.atan2(cam.position.x - o.position.x, cam.position.z - o.position.z); };

// ---------------- one-off props (hidden every frame unless a shot shows them) ----------------
// germs: lumpy green blobs with angry little eyes (the cut-away's germs, in 3D, swarming the monkey's teeth)
const GERMS = [];
{ const gm = std('#6ad04a', { roughness: 0.55, emissive: '#1a4a10', emissiveIntensity: 0.35 }), km = new THREE.MeshBasicMaterial({ color: '#17121c' }), wm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (let i = 0; i < 16; i++) { const g = new THREE.Group(), geo = new THREE.IcosahedronGeometry(0.03, 1), P = geo.attributes.position;
    for (let j = 0; j < P.count; j++) { const v = V(P.getX(j), P.getY(j), P.getZ(j)), n = 1 + 0.22 * Math.sin(v.x * 190 + i) * Math.sin(v.y * 170 + i * 2); P.setXYZ(j, v.x * n, v.y * n, v.z * n); } geo.computeVertexNormals();
    const b = new THREE.Mesh(geo, gm); g.add(b);
    for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), wm); w.position.set(sx * 0.011, 0.006, 0.026); const k = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 4), km); k.position.set(sx * 0.011, 0.005, 0.034); g.add(w, k); }
    for (let s = 0; s < 6; s++) { const a = s / 6 * Math.PI * 2, sp = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.02, 5), gm); sp.position.set(Math.cos(a) * 0.032, Math.sin(a) * 0.032, -0.005); sp.rotation.z = a - Math.PI / 2; g.add(sp); }
    g.traverse(o => { o.userData.noCheck = true; }); GERMS.push(X.addProp(g)); } }
// the empty medicine cabinet against the sickroom's back wall, right of the bed
const CAB = X.addProp(PR.medicineCabinet(THREE, {})); CAB.position.copy(wp(SR, V(3.05, 0, -3.27))); CAB.traverse(o => { o.userData.noCheck = true; });
// the kid's red finger tip and a bucket of water on the bench
const TIP = X.addProp(new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), std('#ffffff', { emissive: '#ff2a10', emissiveIntensity: 0 })));
const BUCK = X.addProp(PR.bucket(THREE, { water: true })); BUCK.traverse(o => { o.userData.noCheck = true; });
// ballots and the result sheet
const paperTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const BALLOT_M = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, map: paperTex(128, 192, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#1660b8'; x.fillRect(0, 0, w, 26);
  x.fillStyle = '#2a2a34'; for (let i = 0; i < 5; i++) x.fillRect(16, 44 + i * 26, w - 52, 7); x.strokeStyle = '#d42a2a'; x.lineWidth = 8; x.beginPath(); x.moveTo(w - 30, 96); x.lineTo(w - 12, 116); x.moveTo(w - 12, 96); x.lineTo(w - 30, 116); x.stroke(); }) });
const BALLOTS = [0, 1].map(() => { const m = X.addProp(new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.19), BALLOT_M)); m.userData.noCheck = true; return m; });
const SHEET_M = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, map: paperTex(512, 680, (x, w, h) => { x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#17121c'; x.lineWidth = 10; x.strokeRect(14, 14, w - 28, h - 28);
  x.fillStyle = '#17121c'; x.textAlign = 'center'; x.font = '800 54px Poppins, sans-serif'; x.fillText('RESULT', w / 2, 100); x.fillRect(60, 124, w - 120, 6);
  x.font = '800 66px Poppins, sans-serif'; x.fillText('VENIZELOS', w / 2, 270); x.fillStyle = '#d42a2a'; x.font = '800 150px Poppins, sans-serif'; x.save(); x.translate(w / 2, 500); x.rotate(-0.12); x.fillText('LOST', 0, 50);
  x.strokeStyle = '#d42a2a'; x.lineWidth = 12; x.strokeRect(-200, -80, 400, 160); x.restore(); x.strokeStyle = '#d42a2a'; x.lineWidth = 14; x.beginPath(); x.moveTo(50, 205); x.lineTo(w - 50, 290); x.stroke(); }) });
const RSHEET = X.addProp(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.66), SHEET_M)); RSHEET.userData.noCheck = true;
// hand flags: Greek for the crowd, the Union Flag and the tricolore for the allies
const GFLAGS = [0, 1, 2, 3, 4, 5].map(i => { const F = makeFlag(THREE, { kind: 'greek', w: 0.5, h: 0.33, pole: true, seed: i + 1, wind: 1.2 }); F.root.traverse(o => { o.userData.noCheck = true; }); X.addProp(F.root); return F; });
const UKF = makeFlag(THREE, { kind: 'union', w: 0.42, h: 0.21, pole: true, seed: 3 }), FRF = makeFlag(THREE, { kind: 'french', w: 0.42, h: 0.28, pole: true, seed: 5 });
for (const F of [UKF, FRF]) { F.root.traverse(o => { o.userData.noCheck = true; }); X.addProp(F.root); }
const holdFlag = (F, c, t, s = 'r') => { F.root.visible = true; F.root.position.copy(hw(c, s)).add(V(0, 0.34, 0)); faceCam(F.root); F.root.rotation.y -= Math.PI / 2 * 0.6; F.update(t); };
// the allies: a British and a French diplomat in top hats
const BRIT = X.addCast(makeSticky(THREE, { seed: 71, costume: { base: '#f4f2ee', coat: '#1e1e26', vest: '#8a8a92', tie: '#2a2a34', buttons: '#c8c4bc' }, hat: 'topper', hatC: '#1e1c22', tache: true, boots: '#141216' }));
const FREN = X.addCast(makeSticky(THREE, { seed: 72, costume: { base: '#f4f2ee', coat: '#22305a', vest: '#e8e4dc', tie: '#a8322c', buttons: '#e2b456' }, hat: 'topper', hatC: '#24242c', beard: true, boots: '#141216' }));
// Churchill's pen, cigar and the page he writes (its ink revealed word by word)
const PEN = X.addProp(PR.fountainPen(THREE, { scale: 1.05 })), CIG = X.addProp(PR.cigar(THREE, { scale: 1.6 }));
const QUOTE = [['a quarter of', 0], ['a million', 1], ['persons died of', 0], ["this monkey's bite.", 0]];
const pageC = document.createElement('canvas'); pageC.width = 640; pageC.height = 860; const pageX = pageC.getContext('2d'), pageT = new THREE.CanvasTexture(pageC); pageT.colorSpace = THREE.SRGBColorSpace; pageT.anisotropy = 8;
let pageK = -1; const LINE_Y = (i) => 250 + i * 150;
function drawPage(k) { k = Math.round(k * 200) / 200; if (k === pageK) return; pageK = k; const x = pageX, w = pageC.width, h = pageC.height;
  x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,120,200,.35)'; x.lineWidth = 2; for (let y = 120; y < h - 30; y += 50) { x.beginPath(); x.moveTo(40, y); x.lineTo(w - 30, y); x.stroke(); }
  x.strokeStyle = 'rgba(210,60,60,.5)'; x.beginPath(); x.moveTo(90, 0); x.lineTo(90, h); x.stroke();
  x.fillStyle = 'rgba(40,40,60,.55)'; for (let i = 0; i < 2; i++) for (let j = 0; j < 7; j++) x.fillRect(110 + j * 70 + (i * 23) % 30, 72 + i * 50 - 14, 40 + (j * 17 + i * 11) % 24, 4);
  const total = QUOTE.reduce((a, [s]) => a + s.length, 0); let left = k * total;
  x.fillStyle = '#16203a'; x.textBaseline = 'alphabetic';
  QUOTE.forEach(([s, big], i) => { if (left <= 0) return; const n = Math.min(s.length, Math.ceil(left)); left -= s.length; x.font = `italic 700 ${big ? 100 : 74}px Georgia, 'Times New Roman', serif`;
    const txt = s.slice(0, n), y = LINE_Y(i); x.fillText(txt, 110, y);
    if (big && n === s.length && i === 1) { x.strokeStyle = '#c8261c'; x.lineWidth = 7; x.beginPath(); x.moveTo(104, y + 20); x.quadraticCurveTo(320, y + 34, 560, y + 16); x.stroke(); } });
  pageT.needsUpdate = true; }
// where the nib is when k of the quote is written (canvas px)
function nibAt(k) { const total = QUOTE.reduce((a, [s]) => a + s.length, 0); let left = k * total;
  for (let i = 0; i < QUOTE.length; i++) { const [s, big] = QUOTE[i]; if (left <= s.length || i === QUOTE.length - 1) { pageX.font = `italic 700 ${big ? 100 : 74}px Georgia, 'Times New Roman', serif`; return [110 + pageX.measureText(s.slice(0, Math.max(0, Math.ceil(left)))).width, LINE_Y(i) - 10]; } left -= s.length; } return [110, LINE_Y(0)]; }
drawPage(0);
const PAGE = X.addProp(new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34 * 860 / 640), new THREE.MeshStandardMaterial({ map: pageT, roughness: 0.92, color: '#d6d0c2' }))); PAGE.userData.noCheck = true;
const PAGEP = mk(ST, 'page').add(V(0, 0.032, 0)); PAGE.position.copy(PAGEP); PAGE.rotation.set(-Math.PI / 2, 0, 0.04);   // on top of the manuscript stack, 3 cm up so it covers the set's own pen lying there (one pen on screen)
const pageW = (px, py) => PAGE.localToWorld(V((px / 640 - 0.5) * 0.34, (0.5 - py / 860) * 0.34 * 860 / 640, 0.004));

// ---- C1 "a monkey's mouth is full of germs": low close-up, the macaque throws open its mouth, germs swarm its teeth
{ const t0 = TB(8), Tm = WT(8, 'mouth'), Tf = WT(8, 'full'), Tg = WT(8, 'germs'), CY = -24, MP = edge(CY, 0.3);
  const mouthW = () => MAC2.localToWorld(MAC2.userData.marks.mouth.clone());
shot(t0, 'day', hold(t0, { tg: MP.clone().add(V(0, 0.36, 0)), w: 1.0, yaw: CY, elev: 3, fov: 40 }, [{ T: Tm - 0.05, f: 12, w: 0.62, tg: MP.clone().add(V(0.0, 0.47, 0.1)) }, { T: Tg, f: 14, wMul: 0.88 }], { push: 0.002, type: 'cu' }),
  (u, t) => { const thr = t > Tm - 0.12; beast(MAC2, MP, RY(CY), thr ? 'threat' : 'sit', t, thr ? { mouth: 1, brow: -1 } : { look: RY(t < t0 + 0.6 ? 40 : 0) });
    const m = mouthW(), fw = cam.getWorldDirection(V(0, 0, 0)), rt = fw.clone().cross(V(0, 1, 0)).normalize(), upv = rt.clone().cross(fw).normalize();
    GERMS.forEach((g, i) => { const st = Tf - 0.1 + i * 0.05; if (t < st) return; const k = ease(st, st + 0.25, t), a = t * (1.6 + (i % 4) * 0.35) + i * 2.4, r = 0.06 + (i % 5) * 0.022, ph = i * 1.7;
      g.visible = true; g.position.copy(m).addScaledVector(rt, Math.cos(a) * r * 1.2).addScaledVector(upv, Math.sin(a * 1.3 + ph) * r * 0.7 - 0.01).addScaledVector(fw, -0.07 - (i % 3) * 0.02); g.scale.setScalar(k * (0.7 + (i % 3) * 0.18)); faceCam(g); g.rotation.z = Math.sin(t * 6 + i) * 0.4; }); },
  { place: 'garden', sunYaw: 40, dofType: 'cu', noFit: true });
  fx(Tm, 'impact', () => mouthW(), 0.45); fx(Tg, 'sparkle', () => mouthW().add(V(0, 0.08, 0)), 0.5); }

// ---- C2 "They got into his blood": the cut-away: germs pour through the bite and stream along the vessel
{ const t0 = WT(8, 'They'), Tb = WT(8, 'blood'), t1 = WT(8, 'in');
shot(t0, 'day', hold(t0, fromCam(GM, GM.userData.cams.bite, 40, 1.0), [{ T: Tb - 0.25, f: 22, ...fromCam(GM, GM.userData.cams.wide, 40, 0.8) }], { push: 0.0018, type: 'insert' }),
  (u, t) => { GM.userData.update(t, { k: lerp(0.05, 0.95, ease(t0, t1 + 0.1, t)) }); },
  { place: 'germ', xf: true, dofType: 'insert', noFit: true });
  fx(t0 + 0.15, 'impact', () => mk(GM, 'bite').add(V(0, 0.1, 0.3)), 0.5); fx(Tb, 'glow', () => mk(GM, 'vessel').add(V(0, 0.1, 0.5)), 0.9); }

// ---- C3 "in nineteen twenty there were no antibiotics": the doctor throws open the medicine cabinet: bare shelves; he shrugs
{ const t0 = WT(8, 'in'), To = WT(8, 'nineteen'), Tn = WT(8, 'no'), Ta = WT(8, 'antibiotics');
  const DP = wp(SR, V(1.8, 0, -2.35)), CT = wp(SR, V(2.6, 1.25, -2.85));   // he stands left of the cabinet, clear of the bedside table and the icon lamp
shot(t0, 'in', hold(t0, { tg: CT, w: 2.1, yaw: -10, elev: 1, fov: 40 }, [{ T: Tn - 0.05, f: 16, wMul: 0.74, tg: CT.clone().add(V(-0.3, 0.2, 0.3)) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { CAB.visible = true; const ko = ease(To - 0.05, To + 0.4, t); CAB.userData.setOpen(ko);
    const reach = t > To - 0.3 && t < To + 0.45, knob = CAB.userData.doors[0].localToWorld(V(0.405, 0.545, 0.04));
    const sh = t > Tn - 0.1; place(DOCS[0], DP, sh ? RY(0) : RY(100), sh ? 'shrug' : (reach ? 'grab' : (t > To + 0.45 ? 'chin' : 'idle')), sh ? 'sad' : (t > To + 0.3 ? 'shock' : 'focus'), t,
      sh ? { hl: [-0.56, 1.42, 0.42], hr: [0.56, 1.42, 0.42], still: true } : { k: ease(To - 0.25, To, t) });
    if (reach) place(DOCS[0], DP, RY(100), 'idle', t > To + 0.3 ? 'shock' : 'focus', t, { hr: handFor(DOCS[0], knob), still: true }); },
  { place: 'sick', xf: true, focusOn: DOCS[0], dofType: 'ms' });
  fx(To + 0.15, 'dust', () => CAB.localToWorld(V(0, 1.2, 0.3)), 0.7); fx(Ta, 'dust', () => CAB.localToWorld(V(0, 0.98, 0.25)), 0.5); }

// ---- C4 "It's like a cut that turns red and hot": the kid on the garden bench lifts his finger to his face; it glows red, then steams
const BENCH = mk(GD, 'bench'), BY = M_(GD, 'benchYaw');
const tipAt = (t, k) => { TIP.visible = true; TIP.position.copy(KID.handWorld('r', V(0, 0, 0))).add(V(0, 0.035, 0)); TIP.scale.setScalar(0.8 + 0.5 * k + 0.08 * k * Math.sin(t * 14)); TIP.material.emissiveIntensity = 1.8 * k; TIP.material.color.setRGB(1, 1 - 0.8 * k, 1 - 0.85 * k); };
const kidHand = (t, expr, P, o = {}) => { sitAt(KID, BENCH, BY, expr, t, { seat: 0.47, still: true, ...o }); sitAt(KID, BENCH, BY, expr, t, { seat: 0.47, still: true, ...o, hr: handFor(KID, P) }); };
{ const t0 = TB(9), Tc = WT(9, 'cut'), Tr = WT(9, 'red'), Th = WT(9, 'hot');
  const FIN = BENCH.clone().add(V(0.42, 1.2, 0.0)), REST = BENCH.clone().add(V(0.18, 0.62, -0.25));
shot(t0, 'day', hold(t0, { tg: BENCH.clone().add(V(0.25, 0.95, 0.0)), w: 1.75, yaw: 48, elev: 4, fov: 40 }, [{ T: Tr - 0.05, f: 14, wMul: 0.66, tg: FIN.clone().add(V(-0.1, 0.12, 0)) }], { push: 0.002, type: 'ms' }),
  (u, t) => { const up = ease(t0 + 0.05, Tc + 0.1, t); kidHand(t, [[t0, 'neutral'], [Tc, 'surprised'], [Tr, 'worried'], [Th, 'pain']], REST.clone().lerp(FIN, up)); tipAt(t, ease(Tr - 0.15, Th, t)); },
  { place: 'garden', sunYaw: 40, focusOn: KID, xf: true, dofType: 'ms', noFit: true });
  fx(Tr, 'glow', () => TIP.position.clone(), 0.6); fx(Th, 'glow', () => TIP.position.clone(), 0.8); fx(Th + 0.1, 'steam', () => TIP.position.clone().add(V(0, 0.05, 0)), 0.35); }

// ---- C5 "except nothing could cool it down": he blows on it, then plunges it into a bucket of water: it steams, still burning
{ const t0 = WT(9, 'except'), Tn = WT(9, 'nothing'), Tc = WT(9, 'cool'), Td = WT(9, 'down');
  const BP = BENCH.clone().add(V(-0.02, 0.47, -0.6)), FIN = BENCH.clone().add(V(0.42, 1.2, 0.0)), MOUTH = BENCH.clone().add(V(0.38, 1.33, 0.05)), IN = BP.clone().add(V(0, 0.22, 0));
shot(t0, 'day', hold(t0, { tg: BENCH.clone().add(V(0.2, 0.95, -0.25)), w: 2.0, yaw: 112, elev: 6, fov: 40 }, [{ T: Tc - 0.05, f: 16, wMul: 0.82, tg: BENCH.clone().add(V(0.1, 0.85, -0.35)) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { BUCK.visible = true; BUCK.position.copy(BP); BUCK.rotation.set(0, 0.3, 0);
    const blow = ease(t0, t0 + 0.25, t), dunk = ease(Tc - 0.3, Tc + 0.02, t);
    const P = FIN.clone().lerp(MOUTH, blow).lerp(IN, dunk);
    kidHand(t, [[t0, 'worried'], [Tn, 'focus'], [Tc, 'pain'], [Td, 'angry']], P, { talk: blow > 0.5 && t < Tc - 0.3 ? 0.25 : 0 });
    tipAt(t, 1); if (dunk > 0.85) TIP.visible = false; },
  { place: 'garden', sunYaw: 40, focusOn: KID, dofType: 'ms', noFit: true });
  for (const T of [t0 + 0.25, t0 + 0.55, t0 + 0.85]) fx(T, 'dust', () => TIP.position.clone().add(V(0.05, 0.02, 0)), 0.22);
  fx(Tc + 0.02, 'splash', () => BP.clone().add(V(0, 0.3, 0)), 0.35); fx(Tc + 0.3, 'steam', () => BP.clone().add(V(0, 0.4, 0)), 0.55); fx(Td, 'steam', () => BP.clone().add(V(0, 0.45, 0)), 0.6); }

// ---- C6 "With no king, Greece votes": voters step up one after another and drop their ballots in the box
const TBLM = mk(AT, 'table'), BOX = mk(AT, 'ballot');   // TBLM: the official's spot behind the polling table; BOX: the slot
{ const t0 = TB(10), Tv = WT(10, 'votes'), t1 = WT(10, 'prime'), D1 = t0 + 0.3, D2 = Tv + 0.15;
  const slot = BOX.clone().add(V(0.05, 0, 0.78)).setY(0), off = slot.clone().add(V(1.6, 0, -0.3)), q1 = slot.clone().add(V(-0.95, 0, 0.05)), q2 = slot.clone().add(V(-1.95, 0, 0.3));
  const V1 = CROWD[1], V2 = CROWD[2], V3 = CROWD[4];
shot(t0, 'day', hold(t0, { tg: BOX.clone().add(V(0.35, 0.18, 0.55)), w: 2.2, yaw: 62, elev: 5, fov: 40 }, [{ T: D2 - 0.3, f: 14, wMul: 0.8, tg: BOX.clone().add(V(0.15, 0.25, 0.45)) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { const ballot = (b, c, Td) => { if (t > Td + 0.14) return; b.visible = true; b.scale.set(1.3, 1.3, 1.3); if (t < Td - 0.06) { b.position.copy(hw(c)).add(V(0, 0.1, 0)); faceCam(b); b.rotation.z = 0.12; }
      else { const k = ease(Td - 0.06, Td + 0.14, t); b.position.copy(BOX).add(V(0, 0.14 - 0.24 * k, 0)); b.rotation.set(0, Math.PI / 2, 0); b.scale.y = 1.3 * (1 - 0.85 * k); } };
    const raise = (c, Td) => handFor(c, BOX.clone().add(V(0.02, 0.22 - 0.18 * ease(Td - 0.1, Td + 0.05, t), 0.12)).lerp(c.root.position.clone().add(V(0.15, 1.05, 0.25)), 1 - ease(Td - 0.5, Td - 0.15, t)));
    // voter 1 at the box: drops it, then walks off left
    if (t < D1 + 0.05) { place(V1, slot, Math.PI, 'idle', 'smug', t); place(V1, slot, Math.PI, 'idle', 'smug', t, { hr: raise(V1, D1), still: true }); }
    else walkTo(V1, slot, off, ease(D1 + 0.05, D1 + 0.6, t), 0, 1, yawTo(slot, off), 'idle', 'happy', t);
    ballot(BALLOTS[0], V1, D1);
    // voter 2 steps up from the queue and drops his on 'votes'
    const hold2 = { hr: [0.22, 1.05, 0.3] };
    if (t < D1 + 0.15) place(V2, q1, RY(150), 'idle', 'neutral', t, hold2); else if (t < D1 + 0.55) walkTo(V2, q1, slot, ease(D1 + 0.15, D1 + 0.55, t), 0, 1, Math.PI, 'idle', 'focus', t, hold2);
    else { place(V2, slot, Math.PI, 'idle', 'grin', t); place(V2, slot, Math.PI, 'idle', 'grin', t, { hr: raise(V2, D2), still: true }); }
    ballot(BALLOTS[1], V2, D2);
    if (t < D1 + 0.5) place(V3, q2, RY(120), 'idle', 'neutral', t, { calm: true }); else walkTo(V3, q2, q1, ease(D1 + 0.5, D1 + 1.05, t), 0, 1, RY(150), 'idle', 'neutral', t);
    place(CROWD[3], TBLM.clone().add(V(-1.35, 0, 0.45)), RY(45), t > D1 && t < D1 + 0.5 || t > D2 ? 'point' : 'hips', t > D2 ? 'grin' : 'focus', t, { calm: true }); },
  { place: 'athens', sunYaw: 40, focusOn: CROWD[2], xf: true, dofType: 'ms' });
  fx(D1 + 0.06, 'sparkle', () => BOX.clone().add(V(0, 0.2, 0)), 0.45); fx(D2 + 0.06, 'impact', () => BOX.clone().add(V(0, 0.15, 0)), 0.45); }

// ---- C7 "the prime minister loses his own seat": the clerk holds up the result; Venizelos reels, then slumps
{ const t0 = WT(10, 'prime'), Tl = WT(10, 'loses'), To = WT(10, 'own'), t1 = WT(10, 'and');
  const CP = TBLM.clone().add(V(-1.35, 0, 0.5)), VP = TBLM.clone().add(V(0.5, 0, 1.6));
shot(t0, 'day', hold(t0, { tg: TBLM.clone().add(V(-0.25, 1.45, 1.0)), w: 2.5, yaw: 14, elev: 3, fov: 40 }, [{ T: To - 0.08, f: 16, w: 1.2, tg: VP.clone().add(V(0, 1.5, 0)), yaw: 20 }], { push: 0.0018, type: 'ms' }),
  (u, t) => { const up = ease(t0, t0 + 0.45, t); place(CROWD[3], CP, RY(20), 'idle', t > Tl ? 'grin' : 'focus', t, { hl: [-0.2, lerp(1.0, 1.95, up), 0.55], hr: [0.2, lerp(1.0, 1.95, up), 0.55], still: true });
    RSHEET.visible = true; RSHEET.scale.setScalar(1.35); RSHEET.position.copy(CROWD[3].handWorld('l', V(0, 0, 0)).lerp(CROWD[3].handWorld('r', V(0, 0, 0)), 0.5)).add(V(0, 0.1, 0.12)); faceCam(RSHEET);
    place(VENIZ, VP, RY(-30), t > To - 0.1 ? 'slump' : (t > Tl - 0.05 ? 'head' : 'hips'), [[t0, 'smug'], [Tl, 'shock'], [To, 'sad']], t, { still: t > Tl - 0.05 });
    place(CROWD[5], TBLM.clone().add(V(-1.9, 0, 1.2)), RY(120), t > Tl ? 'point' : 'idle', t > Tl ? 'grin' : 'neutral', t, { calm: true }); },
  { place: 'athens', sunYaw: 40, focusOn: VENIZ, dofType: 'ms' });
  fx(Tl, 'impact', () => headOf(VENIZ)().add(V(0, 0.32, 0)), 0.5); S.at(-1).kicks = [[Tl, 0.4]]; }

// ---- C8 "and the old exiled king comes home": Constantine walks up the street toward us through a cheering, flag-waving crowd
{ const t0 = WT(10, 'and'), Te = WT(10, 'exiled'), Th = WT(10, 'home'), t1 = TB(11);
  const A = wp(AT, V(0.35, 0, -12.6)), B = wp(AT, V(0.3, 0, -9.4));
  const SPOTS = [[-1.25, -9.6], [1.35, -10.3], [-1.4, -11.0], [1.45, -11.7], [-1.2, -12.5], [1.3, -13.3], [-1.5, -13.9], [1.7, -14.6], [-0.6, -15.0], [0.6, -15.6]].map(([x, z]) => wp(AT, V(x, 0, z)));
shot(t0, 'day', hold(t0, { tg: A.clone().add(V(0, 1.3, 0)), w: 2.3, yaw: 6, elev: 2, fov: 40 }, [{ T: t0 + 0.05, dur: Th - t0 - 0.05, tg: B.clone().add(V(0, 1.3, 0)), w: 1.9 }, { T: Th - 0.05, f: 14, wMul: 0.82, tg: B.clone().add(V(0, 1.5, 0)) }], { push: 0.0012, type: 'fs' }),
  (u, t) => { walkTo(CONST, A, B, ease(t0, Th - 0.1, t), 0, 1, 0, t > Th - 0.1 ? 'wave' : 'salute', [[t0, 'smug'], [Th, 'grin']], t);
    const P = CONST.root.position;
    CROWD.forEach((c, i) => { const sp = SPOTS[i], ry = yawTo(sp, P), cheer = t > Te + (i % 3) * 0.12;
      place(c, sp, ry, cheer ? (i % 2 ? 'cheer' : 'wave') : (i % 3 ? 'point' : 'raise'), cheer ? (i % 2 ? 'grin' : 'happy') : 'surprised', t + i * 0.37, { calm: true, ph: i });
      if (i < GFLAGS.length) holdFlag(GFLAGS[i], c, t + i * 0.3); }); },
  { place: 'athens', sunYaw: 40, focusOn: CONST, dofType: 'fs' });
  fx(Th, 'sparkle', () => headOf(CONST)().add(V(0, 0.4, 0)), 0.8); fx(Te + 0.2, 'sparkle', () => hw(CROWD[1]).add(V(0, 0.4, 0)), 0.6); }

// ---- C9 "Greece's allies walk away": the British and French diplomats stick their noses up, turn their backs and walk off; the king reaches after them
{ const t0 = TB(11), Ta = WT(11, 'allies'), Tw = WT(11, 'walk'), t1 = WT(11, 'two');
  const KP = wp(GD, V(0.9, 0, 2.0)), BP0 = wp(GD, V(0.35, 0, 3.4)), FP0 = wp(GD, V(1.45, 0, 3.55)), BP1 = wp(GD, V(2.3, 0, 5.3)), FP1 = wp(GD, V(3.2, 0, 4.8));   // he stands behind; they walk off toward us and out right
shot(t0, 'day', hold(t0, { tg: wp(GD, V(0.95, 1.25, 3.0)), w: 2.3, yaw: 4, elev: 4, fov: 40 }, [{ T: Ta - 0.05, f: 14, wMul: 0.9 }], { push: 0.0016, type: 'fs' }),
  (u, t) => { const k = ease(Tw - 0.05, t1 + 0.15, t);
    place(CONST, KP, RY(10), t > Tw ? 'offer' : 'hips', [[t0, 'grin'], [Ta, 'surprised'], [Tw + 0.1, 'worried']], t, { k: ease(Tw, Tw + 0.3, t) });
    const flagH = [-0.34, 1.25, 0.2];
    const go = (c, P0, P1, F, d) => { if (t < Tw + d) place(c, P0, t > Ta + 0.1 ? RY(25) : yawTo(P0, KP) * 0.75, 'idle', t > Ta ? 'smug' : 'neutral', t, { still: t > Ta, hl: flagH });
      else walkTo(c, P0, P1, ease(Tw + d, t1 + 0.15, t), 0, 1, yawTo(P0, P1), 'idle', 'smug', t, { hl: flagH }); holdFlag(F, c, t, 'l'); };
    go(BRIT, BP0, BP1, UKF, 0); go(FREN, FP0, FP1, FRF, 0.1); },
  { place: 'garden', sunYaw: 40, focusOn: CONST, xf: true, dofType: 'fs' });
  fx(Ta, 'dust', () => BRIT.root.position.clone().add(V(0, 0.1, 0)), 0.4); }

// ---- C10 "two years later its army is crushed in Turkey": Greek soldiers run back down the road toward us; shells burst behind
{ const t0 = WT(11, 'two'), Tc = WT(11, 'crushed'), t1 = TB(12), hAt = AN.userData.heightAt, rX = AN.userData.roadX;
  const gp = (x, z) => wp(AN, V(x, hAt(x, z), z));
  const RUN = [[-0.2, -2.0, 2.2], [1.1, -2.8, 1.6], [-1.3, -3.6, 1.0], [0.4, -4.6, 0.2], [1.6, -5.6, -0.6]].map(([dx, z0, z1]) => [gp(rX(z0) + dx, z0), gp(rX(z1) + dx, z1)]);
  const CT = gp(rX(0) + 0.2, 0).add(V(0, 1.15, 0)), BLAST = [gp(rX(-15) - 2.5, -15), gp(rX(-12) + 2.8, -12), gp(rX(-18) + 0.5, -18)];
shot(t0, 'dust', hold(t0, { tg: CT, w: 2.5, yaw: 8, elev: -2, fov: 40 }, [{ T: Tc - 0.05, f: 14, wMul: 0.82 }], { push: 0.0018, type: 'fs' }),
  (u, t) => { SOLD.forEach((c, i) => { const [a, b] = RUN[i]; walkTo(c, a, b, ease(t0 - 0.2, t1 + 0.4, t) * 0.999, 0, 1, yawTo(a, b), 'idle', t > Tc + 0.05 ? 'shock' : 'worried', t + i * 0.2, { run: true }); }); },
  { place: 'anatolia', sunYaw: 40, xf: true, dofType: 'fs', noFit: true, smoke: true });
  fx(t0 + 0.35, 'impact', () => BLAST[2].clone().add(V(0, 1.2, 0)), 2.2); fx(t0 + 0.4, 'smoke', () => BLAST[2].clone().add(V(0, 0.8, 0)), 2.0);
  fx(Tc, 'impact', () => BLAST[0].clone().add(V(0, 1.2, 0)), 2.8); fx(Tc + 0.04, 'smoke', () => BLAST[0].clone().add(V(0, 0.8, 0)), 2.4); fx(Tc + 0.05, 'dust', () => BLAST[0].clone().add(V(1, 0.4, 3)), 2.0);
  fx(Tc + 0.45, 'impact', () => BLAST[1].clone().add(V(0, 1.0, 0)), 2.2); fx(Tc + 0.5, 'smoke', () => BLAST[1].clone().add(V(0, 0.7, 0)), 2.0);
  S.at(-1).kicks = [[Tc, 1.0], [Tc + 0.45, 0.6]]; }

// ---- C11 "Winston Churchill later wrote": Churchill at his desk, cigar going, pen scratching across the page
const DESK = mk(ST, 'desk');
const CHP = DESK.clone().add(V(0, 0, 0.16));
// a modesty board across the desk's knee hole, so his dangling shins don't show under the desk
const KNEE = X.addProp(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.62, 0.03), std('#7a3424', { roughness: 0.6 }))); KNEE.position.copy(wp(ST, V(0, 0.38, -0.53))); KNEE.userData.noCheck = true;
// Churchill writes: his right hand rides just above the nib, which sits on the page where the ink has got to; cigar in the left hand by his mouth
const churchill = (t, expr, k, o = {}) => { const [px, py] = nibAt(k), nib = pageW(px + Math.sin(t * 23) * 4, py), base = { seat: 0.5, still: o.still, look: 0.4 };
  place(CHURCH, CHP, 0, 'sit', expr, t, base); const head = headOf(CHURCH)();
  const HR = o.up ? head.clone().add(V(0.3, -0.55, 0.3)) : nib.clone().add(V(0.1, 0.08, 0.06)), HL = head.clone().add(V(-0.24, -0.34, 0.24));
  place(CHURCH, CHP, 0, 'sit', expr, t, { ...base, hr: handFor(CHURCH, HR), hl: handFor(CHURCH, HL) });
  PEN.visible = true; if (o.up) { PEN.position.copy(hw(CHURCH, 'r')).add(V(0, -0.05, 0)); PEN.rotation.set(0.3, 0, -0.3); } else { PEN.position.copy(nib); PEN.quaternion.setFromUnitVectors(V(0, 1, 0), hw(CHURCH, 'r').sub(nib).normalize()); }
  CIG.visible = true; CIG.position.copy(hw(CHURCH, 'l')).add(V(0.0, 0.01, 0.02)); CIG.rotation.set(-0.15, 0.7, 0); };
{ const t0 = TB(12), Tc = WT(12, 'Churchill'), Tw = WT(12, 'wrote'), t1 = WT(12, 'quarter');
shot(t0, 'in', hold(t0, { tg: DESK.clone().add(V(0.1, 1.12, 0.6)), w: 1.4, yaw: 16, elev: 22, fov: 40 }, [{ T: Tw - 0.05, f: 14, wMul: 0.85, tg: DESK.clone().add(V(0.14, 1.04, 0.7)) }], { push: 0.002, type: 'ms' }),
  (u, t) => { PAGE.visible = KNEE.visible = true; drawPage(0.04 * ease(Tw, t1 + 0.1, t)); const look = t > Tc && t < Tw - 0.1;
    churchill(t, look ? 'smug' : 'focus', 0.04 * ease(Tw, t1 + 0.1, t), { up: look }); },
  { place: 'study', focusOn: CHURCH, xf: true, dofType: 'ms' });
  for (const T of [t0 + 0.2, t0 + 1.0]) fx(T, 'steam', () => CIG.localToWorld(CIG.userData.tip.clone()).add(V(-0.12, 0.16, 0.05)), 0.25); }

// ---- C12 "a quarter of a million people died": insert on the page, the words write themselves under his pen
{ const t0 = WT(12, 'quarter'), Tm = WT(12, 'million'), t1 = WT(12, "monkey's"), k0 = 0.04;
  const kAt = (t) => lerp(k0, 1, ease(t0 - 0.05, t1 + 0.3, t));
shot(t0, 'in', hold(t0, { tg: PAGEP.clone().add(V(0.0, 0.0, 0.03)), w: 0.48, yaw: 28, elev: 74, fov: 40 }, [{ T: Tm - 0.05, f: 14, wMul: 0.92 }], { push: 0.0016, type: 'insert' }),
  (u, t) => { PAGE.visible = true; const k = kAt(t); drawPage(k); const [px, py] = nibAt(k), nib = pageW(px, py);
    churchill(t, 'focus', k, { still: true }); CIG.visible = false; },
  { place: 'study', dofType: 'insert', noFit: true });
  fx(Tm + 0.25, 'sparkle', () => pageW(330, LINE_Y(1)), 0.12); }

// ---- C13 "this monkey's bite." + CTA: back to the perch: the culprit bares its teeth at us, then sits back grinning and scratching
{ const t0 = WT(12, "monkey's") - 0.1, Tb = WT(12, 'bite'), Tc = WT(13, 'Comment');
const MP = edge(18, 0.3);
shot(t0, 'day', hold(t0, { tg: MP.clone().add(V(0.0, 0.45, 0)), w: 0.95, yaw: 18, elev: 5, fov: 40 }, [{ T: Tc + 0.1, f: 30, w: 1.1, tg: MP.clone().add(V(0.0, 0.4, 0.0)) }], { push: 0.0024, type: 'cu' }),
  (u, t) => { const thr = t < Tc - 0.1; beast(MAC2, MP, RY(18), thr ? 'threat' : 'sit', t, thr ? { mouth: 1, brow: -1 } : { mouth: 0.35, brow: 0.6, look: t < Tc + 0.9 ? RY(0) : undefined }); },
  { place: 'garden', sunYaw: 40, xf: true, dofType: 'cu', noFit: true });
  fx(Tb, 'impact', () => MAC2.localToWorld(MAC2.userData.marks.mouth.clone()), 0.6); S.at(-1).kicks = [[Tb, 0.5]]; }
}
