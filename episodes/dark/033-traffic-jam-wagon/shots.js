// 033 traffic jam wagon (Sluth), all 9 beats. Sets are Blender bakes: bridge (berlin_bridge2020, HOME; the suv2015_cabin stands in its street for the
// grumpy driver), office (office2020, the map company, with a live glass front), flat (cityflat2020, the artist's studio), plus the wagon2020 cart that
// moves between them, a live classroom (jam2020.classroom) and a backdrop for the drawn boards. Every event is keyed to words (T(beat, word)); every
// value is a pure function of t. Weight (weight.js): the artist's body leans into the pull and trails on stops (carry), the cart lags the pull (drag),
// rocks over the bridge joints and rolls by distance; strong actions (wheel slap, packing, SIM push, cards) use act().
import { loadBakedSet } from '../../../prototypes/blender-sets/bakedset.js';
import { pivotParts } from '../../../prototypes/blender-sets/pivots2015.js';
import * as CR from '../../../prototypes/ricks-look/car2015.js';
import * as J from '../../../prototypes/ricks-look/jam2020.js';
import * as A from '../../../prototypes/ricks-look/assets.js';
import { phone } from '../../../prototypes/ricks-look/crime2020.js';
import { card } from '../../../prototypes/ricks-look/web2005.js';
import { E as EZ, track, ring, drag, act, carry } from '../../../prototypes/ricks-look/weight.js';
export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, wp, shot, hold, makeSticky, fx, cam, talk, D2R } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  const T = (b, w, n) => WT(b, w, n), k01 = (a, b, t) => clamp((t - a) / (b - a)), r15 = (t) => Math.round(t * 15) / 15, hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  // ---------------------------------------------------------------- sets
  const SD = '../../../prototypes/blender-sets/sets/';
  const BR = await loadBakedSet(THREE, SD + 'berlin_bridge2020/');
  const CAB = await loadBakedSet(THREE, SD + 'suv2015_cabin/'), P = await pivotParts(THREE, CAB, SD + 'suv2015_cabin/');
  const WG = await loadBakedSet(THREE, SD + 'wagon2020/'), WP = await pivotParts(THREE, WG, SD + 'wagon2020/');
  const OF = await loadBakedSet(THREE, SD + 'office2020/'), OP = await pivotParts(THREE, OF, SD + 'office2020/');
  const FL = await loadBakedSet(THREE, SD + 'cityflat2020/');
  const skyW = () => CR.skyBall(THREE, { seed: 33, top: '#4a72a8', mid: '#7896bc', horizon: '#a8b6c6', low: '#9aa8b8' });
  const SKB = skyW(), SKO = skyW(); BR.add(SKB); OF.add(SKO);
  BR.add(CAB); CAB.rotation.y = -Math.PI / 2; CAB.position.set(-100, 0.45, 2.0);
  BR.add(WG);
  { const M = BR.userData.mats; for (const [k, m] of Object.entries(CAB.userData.mats)) M['cab_' + k] = m; for (const [k, m] of Object.entries(WG.userData.mats)) M['wg_' + k] = m;
    Object.assign(BR.userData, { indoors: true, baked: true, marks: {}, mirror: [], castAtlas: [], classes: { grit: [M.a, M.t].filter(Boolean), stone: [M.b, M.c].filter(Boolean), cloth: [M.cab_c], paint: [M.cab_a, M.cab_b, M.wg_body, M.wg_handle].filter(Boolean), metal: [M.cab_w, M.cab_l, M.cab_r, M.cab_g, M.wg_wFL, M.wg_wFR, M.wg_wRL, M.wg_wRR].filter(Boolean) },
      skipTone: [BR.getObjectByName('atlas_f'), SKB].filter(Boolean) }); }
  X.addSet('bridge', BR);
  { const M = OF.userData.mats; Object.assign(OF.userData, { indoors: true, baked: true, marks: {}, mirror: [], castAtlas: [], classes: { grit: [M.a], stone: [M.c], paint: [M.b], metal: [M.door] }, skipTone: [SKO] }); }
  X.addSet('office', OF);
  { const M = FL.userData.mats; Object.assign(FL.userData, { indoors: true, baked: true, marks: {}, mirror: [], castAtlas: [], classes: { wood: [M.a], wall: [M.b], paper: [M.c] }, skipTone: [FL.getObjectByName('atlas_o')].filter(Boolean) }); }
  X.addSet('flat', FL);
  const CL = await J.classroom(THREE, A), DESKS = CL.userData.marks.desks; Object.assign(CL.userData, { indoors: true, marks: {}, mirror: [], classes: CL.userData.mats, skipTone: [] });
  X.addSet('class', CL);
  const PLT = X.addSet('plate', new THREE.Group()); Object.assign(PLT.userData, { indoors: true, marks: {}, mirror: [] });
  const Bp = (x, y, z) => wp(BR, V(x, y, z)), Cb = (x, y, z) => CAB.localToWorld(V(x, y, z)), Op = (x, y, z) => wp(OF, V(x, y, z)), Fp = (x, y, z) => wp(FL, V(x, y, z)), Kp = (x, y, z) => wp(CL, V(x, y, z)), Pp = (x, y, z) => wp(PLT, V(x, y, z));
  // the glass front of the office (not baked): tones the bright interiors down
  { const g1 = J.glass(THREE, 36, 26.6), g2 = J.glass(THREE, 22, 26.6); g1.position.set(2, 13.3, -7.99); g2.position.set(20.01, 13.3, -19); g2.rotation.y = Math.PI / 2; OF.add(g1, g2); OF.userData.skipTone.push(g1, g2); }
  // the wagon: a soft dark contact patch, a live sun shadow, the 99 screens on their own atlas
  const WBLOB = CR.blob(THREE, 0.95, 1.55, { opacity: 0.62 }); WG.add(WBLOB);
  WG.traverse(q => { if (q.isMesh && q !== WBLOB) q.castShadow = true; });
  const PHS = J.screenCanvas(THREE, 1000, 2100), PHM = new THREE.MeshBasicMaterial({ map: PHS.t, toneMapped: false });
  WG.getObjectByName('glow_scrw_glowphones').traverse(q => { if (q.isMesh) { q.material = PHM; q.castShadow = false; q.userData.noInk = true; } });
  let phKey = null; const phones = (key, o) => { if (key === phKey) return; phKey = key; J.drawPhones(PHS.x, 1000, 2100, o); PHS.t.needsUpdate = true; };
  const TBS = J.screenCanvas(THREE, 1000, 2100), TBM = new THREE.MeshBasicMaterial({ map: TBS.t, toneMapped: false });
  FL.getObjectByName('glow_scrw_glowtable').traverse(q => { if (q.isMesh) q.material = TBM; });
  let tbKey = null; const table = (key, o) => { if (key === tbKey) return; tbKey = key; J.drawPhones(TBS.x, 1000, 2100, { ...o, n: 40 }); TBS.t.needsUpdate = true; };
  { const s = J.screenCanvas(THREE, 512, 320); s.t.flipY = true; J.drawMapBig(s.x, 512, 320, { red: 0.9, t: 3 }); const lm = new THREE.MeshBasicMaterial({ map: s.t, toneMapped: false }); FL.getObjectByName('glow_scrw_glowlaptop').traverse(q => { if (q.isMesh) q.material = lm; }); }
  // the driver's screens: the baked glow plates are hidden; live planes sit just in front (032's plate)
  const plate = (G, c, n, w, h, px = 768, o = {}) => { const s = J.screenCanvas(THREE, px, Math.round(px * h / w)); s.t.flipY = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: s.t, toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(o.k ?? 1) }));
    const off = o.off || 0.004; m.position.set(c[0] + n[0] * off, c[1] + n[1] * off, c[2] + n[2] * off); G.add(m); G.updateMatrixWorld(true); m.lookAt(G.localToWorld(V(c[0] + n[0], c[1] + n[1], c[2] + n[2]))); m.userData.noInk = m.userData.noCheck = m.userData.noFit = true; m.userData.noTone = true;
    let last = null; return { m, s, draw(key, fn) { if (key === last) return; last = key; fn(s.x, s.c.width, s.c.height); s.t.needsUpdate = true; } }; };
  CAB.children.filter(c => /^glow_scrw_/.test(c.name)).forEach(c => (c.visible = false));
  const TOUCH = plate(CAB, [-0.003, 0.850, -0.475], [-0.118, 0.169, 0.978], 0.245, 0.150, 768, { off: 0.006 }), CLUS = plate(CAB, [-0.370, 0.899, -0.631], [0, 0.371, 0.929], 0.34, 0.12, 512, { off: 0.006 });
  // his phone in a windscreen mount above the dials, showing the same map (so the medium shot holds his face and the map together)
  const MNT_C = [-0.27, 1.03, -0.57], MNT_N = new THREE.Vector3(0.4, 0.02, 0.92).normalize().toArray();   // on the windscreen above the dials
  const MNT = plate(CAB, MNT_C, MNT_N, 0.24, 0.13, 640, { off: 0.008 });
  { const bz = new THREE.Mesh(new THREE.BoxGeometry(0.256, 0.146, 0.012), new THREE.MeshStandardMaterial({ color: '#15171c', roughness: 0.35, metalness: 0.2 })); bz.position.set(...MNT_C); CAB.add(bz); CAB.updateMatrixWorld(true); bz.lookAt(CAB.localToWorld(V(MNT_C[0] + MNT_N[0], MNT_C[1] + MNT_N[1], MNT_C[2] + MNT_N[2])));
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.09, 10), new THREE.MeshStandardMaterial({ color: '#22252c', roughness: 0.5 })); arm.position.set(MNT_C[0], MNT_C[1] + 0.09, MNT_C[2] - 0.025); arm.scale.y = 0.5; CAB.add(arm);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.012, 16), arm.material); cup.position.set(MNT_C[0], MNT_C[1] + 0.114, MNT_C[2] - 0.04); cup.rotation.x = -0.477; CAB.add(cup);
    [bz, arm, cup].forEach(q => { q.userData.noCheck = true; q.castShadow = true; }); }
  const nav = (t, o) => { const k = 'n' + r15(t) + JSON.stringify(o); TOUCH.draw(k, (x, w, h) => J.drawNav(x, w, h, { t, ...o })); MNT.draw(k, (x, w, h) => J.drawNav(x, w, h, { t, ...o })); };
  const PB = plate(PLT, [0, 1.6, 0], [0, 0, 1], 2.4, 4.27, 1080);
  const CLB = J.screenCanvas(THREE, 1024, 416); CLB.t.flipY = true; CL.userData.board.material.map = CLB.t; CL.userData.board.material.needsUpdate = true;
  let clKey = null; const chalk = (key, o) => { if (key === clKey) return; clKey = key; J.drawTally(CLB.x, 1024, 416, o); CLB.t.needsUpdate = true; };
  // litter blowing along the bridge and the pavement
  const LIT = J.litter(THREE, 10); BR.add(LIT);
  // ---------------------------------------------------------------- cast
  const RICH = X.RICH, mkC = (s) => X.addCast(makeSticky(THREE, { rich: RICH, ...s }));
  const ART = mkC({ steam: false, seed: 601, costume: { base: '#2a7f9a', collar: '#f6f2ea', buttons: '#ffd23a', trousers: '#2a3048' }, sleeve: '#2a7f9a', legC: '#2a3048', hat: 'beanie', hatC: '#e8a23a', hair: '#6a3a1e', hairStyle: 'side', stubble: true, brows: 'thick' });
  const DRV = mkC({ seed: 602, rich: J.withTache(RICH, { color: '#d4cec4', dark: '#8a847c' }), costume: { base: '#8a5a3a', collar: '#e8e0d0', buttons: '#3a2a1e', trousers: '#3a3a44' }, sleeve: '#8a5a3a', legC: '#3a3a44', hat: 'flatcap', hatC: '#5e5248', hatK: [1.102, 1.102, 1.102, 0.045], hair: '#c4c0b8', hairStyle: 'side', brows: 'bushy', browC: '#9a948c', stubble: true, steam: false });
  const TCH = mkC({ steam: false, seed: 603, costume: { base: '#b04a6a', collar: '#f4f0e6', buttons: '#ffd23a', trousers: '#3a3048' }, sleeve: '#b04a6a', legC: '#3a3048', hat: 'none', hair: '#3a2416', hairStyle: 'bun', glasses: true });
  const WK1 = mkC({ steam: false, seed: 604, costume: { base: '#f0a030', collar: '#ffffff', trousers: '#2a2e3a' }, sleeve: '#f0a030', legC: '#2a2e3a', hat: 'none', hair: '#2a1a14', hairStyle: 'bowl' });
  const WK2 = mkC({ steam: false, seed: 605, costume: { base: '#5a9ad8', collar: '#ffffff', trousers: '#3a3040' }, sleeve: '#5a9ad8', legC: '#3a3040', hat: 'none', hair: '#c88a3a', hairStyle: 'bob', glasses: true });
  DRV.root.scale.setScalar(0.72); X.carried = [DRV];
  DRV.setTalk(talk('driver')); ART.setTalk(talk('artist'));
  const SCARF = J.scarf(THREE, { color: '#e8402a', stripe: '#ffd23a' }); ART.body.add(SCARF); SCARF.position.set(0, 1.3, 0.0);
  // ---------------------------------------------------------------- props
  const prop = (o, cls) => { o.userData.cls = cls; o.traverse(q => { q.userData.noCheck = true; }); return X.addProp(o); };
  const PH = prop(phone(THREE, { w: 360, color: '#2a62c8' }), 'metal'), SIM = prop(J.simCard(THREE), 'paper');
  const CG = prop(card(THREE, { w: 0.34, h: 0.22, px: 512, back: '#2fc060', glow: 0.25 }), 'paper'), CP = prop(card(THREE, { w: 0.34, h: 0.22, px: 512, back: '#e8261c', glow: 0.25 }), 'paper');
  CG.userData.draw((x, w, h) => J.drawCard(x, w, h, 'GENIUS ART', '#2fc060'), 'g'); CP.userData.draw((x, w, h) => J.drawCard(x, w, h, 'DANGEROUS PRANK', '#e8261c'), 'p');
  const CHALK = prop(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 8), new THREE.MeshStandardMaterial({ color: '#f4f0e6' })), 'paper');
  // ---------------------------------------------------------------- helpers
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
  const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
  const face = (p, off = 0) => X.yawTo(p, cam.position) + off;
  const rx = (t0, list, step = 0.38) => list.map((e, i) => [t0 + i * step, e]);
  const inHand = (m, c, s, rot = [0, 0, 0], sc = 1, off = [0, 0, 0]) => { m.visible = true; m.position.copy(c.handWorld(s, V(0, 0, 0))).add(V(...off)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateX(rot[0]); m.rotateY(rot[1]); m.rotateZ(rot[2]); m.scale.setScalar(sc); };
  // world point -> pose hand value (the bean figure's arm map, from weight.js heavy())
  const handPose = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x); return [ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13, p.z / 0.55]; };
  // lean the body toward a world direction (metres of offset at head height, like carry())
  const leanW = (c, dx, dz) => { const a = c.root.rotation.y, lx = dx * Math.cos(a) - dz * Math.sin(a), lz = dx * Math.sin(a) + dz * Math.cos(a); c.body.rotation.z -= lx / 1.6; c.body.rotation.x += lz / 1.6; c.head.rotation.z -= 0.4 * lx / 1.6; c.head.rotation.x += 0.3 * lz / 1.6; c.root.updateMatrixWorld(true); };
  // re-pose with hands at world points, keeping the body and head where place/carry put them
  const handsTo = (c, t, name, o, WL, WR) => { c.root.updateMatrixWorld(true); const bp = c.body.position.clone(), br = c.body.rotation.clone(), hp = c.head.position.clone(), hr = c.head.rotation.clone();
    const q = { ...o }; if (WL) q.hl = handPose(c, WL); if (WR) q.hr = handPose(c, WR); c.pose(name, t, q); c.body.position.copy(bp); c.body.rotation.copy(br); c.head.position.copy(hp); c.head.rotation.copy(hr); c.root.updateMatrixWorld(true); };
  const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // walking with the legs phased by distance (walkTo's moving branch, with our own speed)
  const walker = (c, p, yaw, dist, ex, t, o = {}) => { c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, yaw + (o.yawOff || 0), 0); c.face2cam(cam, o.k2cam ?? 0.8); const dir = wrapA(yaw - c.root.rotation.y);
    c.pose('walk', t, { ...o, dir, dist }); c.face(E(ex), t, 0, o); return { dir, dist }; };
  const mouth = (c) => () => { const h = c.head.getWorldPosition(V(0, 0, 0)), d = cam.position.clone().sub(h).setY(0).normalize(); return h.addScaledVector(d, 0.16 * c.root.scale.x).add(V(0, -0.15 * c.root.scale.x, 0)); };
  const breath = (c, a, b, step = 1.5, ph = 0) => { for (let q = a + 0.3 + ph; q < b - 0.3; q += Math.max(step, 2.6)) fx(q, 'steam', mouth(c), 0.34); };
  // the screen light on a face: the glowing phones tint the nearest side (k 0..1 how near, red 0..1 the map's colour)
  const glowCast = (base, k, red) => () => { const B = X.LOOK[base].cast, rim = red > 0.5 ? '#ff7a6a' : '#9ad8ff'; return { ...B, tint: [B.tint[0] * (1 + 0.06 * k * red), B.tint[1] * (1 - 0.05 * k * red), B.tint[2] * (1 - 0.04 * k * red + 0.05 * k * (1 - red))], rim: k > 0.3 ? rim : B.rim }; };
  // ---------------------------------------------------------------- the wagon and the pull
  const LC = 1.75, D35 = 35 * D2R, JOINTS = [-28, -9.3, 9.3, 28];
  const gripLocal = (a) => V(0.51 + 1.04 * Math.cos(D35 - a), 0.18 + 1.04 * Math.sin(D35 - a), 0);
  const line = (x0, z, sg = 1) => (d) => ({ x: x0 + sg * d, z, yaw: sg > 0 ? Math.PI / 2 : -Math.PI / 2 });
  // cart at path distance sc; rock = extra pitch (rad); bumps over the joints for both axles
  const cartAt = (G, sc, path, rock, y0 = 0, o = {}) => { if (WG.parent !== G) G.add(WG); WG.visible = true; const p = path(sc); let dy = 0, pit = rock;
    if (o.joints) for (const Jx of o.joints) for (const [ax, sg] of [[0.42, 1], [-0.42, -1]]) { const xw = path(sc + ax * 1).x, d = (p.yaw > 0 ? 1 : -1) * (xw - Jx); if (d > 0 && d < 0.5) { const b = 0.016 * Math.exp(-d / 0.09) * Math.abs(Math.sin(d * 28)); dy += b; pit += sg * b * 1.6; } }
    WG.position.set(p.x, y0 + dy, p.z); WG.rotation.set(0, p.yaw - Math.PI / 2, pit); ['wFL', 'wFR', 'wRL', 'wRR'].forEach(k => WP[k].userData.turn(sc / 0.15)); WP.handle.userData.turn(o.handle ?? 0); WG.updateMatrixWorld(true); return p; };
  // the artist pulls: sF(t) distance along the path; the cart trails (drag) and rocks back when he speeds up; hand on the grip
  const pull = (G, t, sF, path, ex, o = {}) => { const y0 = o.y ?? 0, sA = sF(t), sCd = drag(sF, t, o.lag ?? 0.16) - LC, v = (sF(t + 0.04) - sF(t - 0.04)) / 0.08;
    const acc = drag(sF, t, 0.3) - sA;   // < 0 while speeding up
    const pc = cartAt(G, sCd, path, clamp(-0.5 * acc, -0.05, 0.05) + 0.012 * Math.sin(t * 7.1) * Math.min(1, v), y0, { joints: o.joints ? JOINTS : null, handle: o.handle ?? 0 });
    const p = path(sA), W0 = wp(G, V(p.x, y0, p.z)), moving = Math.abs(v) > 0.03 || o.walk;
    if (moving) walker(ART, W0, p.yaw, sA, ex, t, { k2cam: o.k2cam ?? 0.8, yawOff: o.yawOff || 0 }); else pl(ART, W0, o.ry ?? p.yaw, 'idle', ex, t, { k2cam: o.k2cam ?? 0.8, still: true });
    carry(ART, t, (q) => { const pp = path(sF(q)), w = wp(G, V(pp.x, 0, pp.z)); return { x: w.x, z: w.z }; }, { gain: 1.4 });
    const lean = (o.lean ?? 0.2) * clamp(Math.abs(v) / 0.6); leanW(ART, Math.sin(p.yaw) * lean, Math.cos(p.yaw) * lean);
    if (o.free !== true) { const g = WG.localToWorld(gripLocal(o.handle ?? 0)); const side = o.hand || 'l';
      const st = moving ? { dir: wrapA(p.yaw - ART.root.rotation.y), dist: sA } : {}; handsTo(ART, t, moving ? 'walk' : 'idle', { ...st, ...(o.other || {}) }, side === 'l' ? g : o.otherW || null, side === 'r' ? g : o.otherW || null);
      fitGrip(side, path, sCd); }
    SCARF.userData.flap(t, 0.3 + 0.5 * clamp(Math.abs(v))); return { sA, v, pc, sc: sCd }; };
  // the cart follows the hand along its heading (up to 0.35 m) and the handle turns so the grip meets the hand's height
  const fitGrip = (side, path, sc) => { const hw = ART.handWorld(side, V(0, 0, 0)), yaw = WG.rotation.y, hd = V(Math.cos(yaw), 0, -Math.sin(yaw));
    const g = WG.localToWorld(gripLocal(0)), dl = clamp(hw.clone().sub(g).dot(hd), -0.35, 0.35); WG.position.addScaledVector(hd, dl); ['wFL', 'wFR', 'wRL', 'wRR'].forEach(k => WP[k].userData.turn((sc + dl) / 0.15)); WG.updateMatrixWorld(true);
    const h = WG.worldToLocal(hw), aa = clamp(D35 - Math.asin(clamp((h.y - 0.18) / 1.04, -0.9, 0.99)), -0.6, 0.6); WP.handle.userData.turn(aa); WG.updateMatrixWorld(true); X.dbg = { h: h.toArray().map(v => +v.toFixed(2)), g: gripLocal(aa).toArray().map(v => +v.toFixed(2)), dl }; };
  // the times in a shot when an axle crosses a joint: dust and grit there
  const jointFx = (t0, t1, sF, path, G, lag = 0.16) => { let last = null; for (let t = t0; t < t1; t += 1 / 30) { const sc = drag(sF, t, lag) - LC; for (const Jx of JOINTS) for (const ax of [0.42, -0.42]) { const x = path(sc + ax).x, key = Jx + '|' + ax, prev = path(drag(sF, t - 1 / 30, lag) - LC + ax).x;
    if ((prev - Jx) * (x - Jx) < 0 && last !== key + Math.round(t * 3)) { last = key + Math.round(t * 3); const pz = path(sc).z; fx(t, 'dust', () => wp(G, V(Jx, 0.05, pz + 0.35)), 0.5); } } } };
  // cameras: set coords -> world
  const cw = (G, p, l, fov = 40) => ({ p: wp(G, V(...p)), l: wp(G, V(...l)), fov });
  const camG = (G, p, l, fov = 40) => ({ oy: 0, ...X.fromCam(G, { p: V(...p), l: V(...l) }, fov) });
  const tr = (t0, t1, fn) => (un) => fn(t0 + un * (t1 - t0));   // tracking camera: fn(t) -> { p, l, fov }
  const arcAbout = (c, deg) => { const d = c.p.clone().sub(c.l).applyAxisAngle(V(0, 1, 0), deg * D2R); c.p.copy(c.l).add(d); return c; };
  // the wagon screens: on(i), red(i)
  const wscreens = (t, on, red, tag = '') => phones(tag + r15(t) + '|' + Math.round(on(50) * 20) + '|' + Math.round(red(50) * 20), { on, red, t });
  // ---------------------------------------------------------------- the driver in his car (032's rig)
  const reach2 = (c, WL, WR, placeFn, hl0, hr0) => { let hl = [...hl0], hr = [...hr0]; const q = new THREE.Quaternion(), s = c.root.scale.x;
    for (let i = 0; i < 5; i++) { placeFn(hl, hr); c.root.getWorldQuaternion(q); q.invert();
      if (WL) { const e = WL.clone().sub(c.handWorld('l', V(0, 0, 0))).applyQuaternion(q).divideScalar(s); hl = [hl[0] + e.x / 0.8, hl[1] + e.y, hl[2] + e.z / 0.55]; }
      if (WR) { const e = WR.clone().sub(c.handWorld('r', V(0, 0, 0))).applyQuaternion(q).divideScalar(s); hr = [hr[0] + e.x / 0.8, hr[1] + e.y, hr[2] + e.z / 0.55]; } }
    placeFn(hl, hr); return [hl, hr]; };
  P.w.userData.turn(0); P.w.updateMatrixWorld(true);
  const GRIP = { l: P.w.worldToLocal(Cb(-0.529, 0.885, -0.445)), r: P.w.worldToLocal(Cb(-0.211, 0.885, -0.445)) };
  const grip = (s) => P.w.localToWorld(GRIP[s].clone());
  const DRY = Math.PI / 2;
  const drv = (t, ex, o = {}) => { const p = Cb(-0.35, 0, 0.1); const k2 = o.k2cam ?? 0.55;
    const placeD = (hl, hr) => { pl(DRV, p, DRY + (o.ry ?? 0), 'sit', ex, t, { seat: 0.52, edge: 0.2, tuck: true, k2cam: k2, still: o.still ?? true, hl, hr }); DRV.body.rotation.x += o.lean ?? 0.1; DRV.body.rotation.z += o.roll ?? 0; DRV.head.rotation.z += o.hz ?? 0; DRV.head.rotation.x += o.hx ?? 0; DRV.root.updateMatrixWorld(true); };
    const WL = o.hl ? null : (o.wl === undefined ? grip('l') : o.wl), WR = o.hr ? null : (o.wr === undefined ? grip('r') : o.wr);
    reach2(DRV, WL, WR, placeD, o.hl || [-0.22, 1.05, 0.55], o.hr || [0.22, 1.05, 0.55]); X.SEAT.set(DRV, CAB); };
  // the car on the street: s.car(t) -> { x, z, yaw (0 = nose toward +x), wheel }
  const setCar = (t, s) => { const c = s.car ? s.car(t) : { x: -100, z: 2, yaw: 0, wheel: 0 }; CAB.position.set(c.x, 0.45, c.z); CAB.rotation.set(0, -Math.PI / 2 + c.yaw, 0); P.w.userData.turn(c.wheel || 0); CAB.updateMatrixWorld(true); };
  const cabCam = (s, p, l, fov, o = {}) => (un) => { const t = s.t0 + un * (s.t1 - s.t0); setCar(t, s); const k = o.push ? o.push * un : 0; const P0 = V(...p), L0 = V(...l); P0.lerp(L0, k); const a = (o.arc ?? 3) * (un - 0.5) * D2R, d = P0.clone().sub(L0).applyAxisAngle(V(0, 1, 0), a); return { p: Cb(...L0.clone().add(d).toArray()), l: Cb(...L0.toArray()), fov }; };
  // ---------------------------------------------------------------- per-set updates
  BR.userData.update = (t, s) => { PHM.color.setScalar(s.phk || 1); CAB.visible = !!s.cabin; if (s.cabin) setCar(t, s); WG.visible = false; if (s.wag !== false && WG.parent === BR) WG.visible = true;
    LIT.userData.set(t, s.lit || [-30, 30, -3, 4.8, 0]); if (s.screens) s.screens(t); else wscreens(t, () => 1, () => 0.9);
    if (s.nav) s.nav(t); else nav(t, { red: 0.9 }); CLUS.draw('c' + Math.round((s.speed ? s.speed(t) : 8)), (x, w, h) => CR.drawCluster(x, w, h, { speed: s.speed ? s.speed(t) : 8, t })); };
  OF.userData.update = (t, s) => { PHM.color.setScalar(s.phk || 1); OP.door.userData.turn(t * 0.55); if (s.screens) s.screens(t); else wscreens(t, () => 1, () => 0.95); };
  FL.userData.update = (t, s) => { PHM.color.setScalar(1); if (s.screens) s.screens(t); };
  CL.userData.update = (t, s) => { CL.userData.clockHand.rotation.z = -t * 0.3; if (s.chalk) s.chalk(t); };
  PLT.userData.update = (t, s) => { PLT.children.forEach(q => { q.visible = q === PB.m; }); if (s.board) s.board(t); };
  const SH = [];   // shot boundaries, in order, so tracking cameras know their own length
  const add = (t0, t1, env, camf, act, o) => { shot(t0, env, camf, act, o); SH.push([t0, t1]); };

  // ================================================================ 0 hook: on the empty bridge; the wagon's screens all red
  { const a = 0, b = 1.55, c = 3.0, d = T(1, 'And') - 0.06;
    // A: low front three-quarter, tracking back ahead of him: the artist pulls the wagon toward us on the empty road
    const sA = track([[-1, 0], [0, 0.9], [d, 0.9 + 0.95 * d]]), sF = (t) => t < 0 ? 0.9 * (t + 1) : 0.9 + 0.95 * t, pathA = line(-14, 2.0, 1);
    add(a, b, 'bridge', tr(a, b, (t) => { const x = pathA(sF(t)).x; return arcAbout({ p: Bp(x + 3.3, 2.15, 4.6), l: Bp(x - 0.7, 1.0, 2.0), fov: 46 }, (t - 0.8) * 4); }), (u, t) => {
      pull(BR, t, sF, pathA, [[0, 'grin'], [0.4, 'scheme'], [0.8, 'grin'], [1.2, 'smug']], { joints: true, hand: 'l' }); }, S_('bridge', { live: 0, phk: 1.5, focusOn: ART, dofType: 'ms', lit: [-20, 0, 0, 4.8, 0], screens: (t) => wscreens(t, () => 1, (i) => 0.35 + 0.02 * (i % 7)),
      bkAt: (t) => ({ key: [pathA(sF(t)).x - 0.6, 1.0, 2.0] }), cast: glowCast('bridge', 0.3, 0.5) }));
    jointFx(a, b, sF, pathA, BR);   // no breath here: seen face-on, the puff sat on his face
    // B: side, a little behind and above: rows of glowing map screens, his face beyond
    add(b, c, 'bridge', tr(b, c, (t) => { const x = pathA(sF(t)).x; return arcAbout({ p: Bp(x - 2.5, 1.95, 4.9), l: Bp(x - 0.4, 0.85, 2.0), fov: 48 }, (t - b) * -4); }), (u, t) => {
      pull(BR, t, sF, pathA, rx(b, ['grin', 'smug', 'scheme', 'grin'], 0.36), { joints: true, hand: 'l', k2cam: 0.85, yawOff: -0.5 }); }, S_('bridge', { live: 0, focusOn: ART, dofType: 'ms', screens: (t) => wscreens(t, () => 1, (i) => 0.4 + 0.02 * (i % 7)),
      bkAt: (t) => ({ key: [pathA(sF(t)).x - 0.6, 1.0, 2.0] }), cast: glowCast('bridge', 0.6, 0.5) }));
    jointFx(b, c, sF, pathA, BR); breath(ART, b, c, 1.4, 0.5);
    // C: over the screens: on "map" every map goes red at once, a red pulse
    const rd = (t) => ease(T(0, 'map') - 0.05, T(0, 'jam') + 0.1, t);
    add(c, d, 'bridge', tr(c, d, (t) => { const x = pathA(sF(t)).x - LC + 0.05, k = ease(c, d, t); return { p: Bp(x - 0.95 + 0.25 * k, 1.55 - 0.2 * k, 2.42), l: Bp(x + 0.02, 0.5, 2.0), fov: 40 - 4 * k }; }), (u, t) => {
      pull(BR, t, sF, pathA, 'grin', { joints: true, hand: 'l' }); }, S_('bridge', { live: 0, dofType: 'insert', focusAt: () => WG.localToWorld(V(0, 0.55, 0)), screens: (t) => { const r = rd(t); wscreens(t, () => 1, (i) => clamp(0.4 + r * 0.7 - 0.05 * (i % 5) * (1 - r))); PHM.color.setScalar(1 + 0.18 * r * (0.6 + 0.4 * Math.sin(t * 7))); } }));
    fx(T(0, 'huge') + 0.05, 'glow', () => WG.localToWorld(V(0, 0.75, 0)), 0.7); }

  // ================================================================ 1 stakes: the driver's screen: heavy traffic, faster route; he swerves away. The empty bridge.
  { const a = T(1, 'And') - 0.06, ch = T(1, 'checking'), se = T(1, 'sent'), b = T(1, 'around') - 0.12, c = T(2, 'He') - 0.02;
    const yaw = (t) => act(t, se + 0.05, 0, 0.55, { wind: 0.05, go: 0.5, over: 0.1, settle: 0.4 }), xx = (t) => -104 + 7 * (t - a);
    const s = { t0: a, t1: b, cabin: true, car: (t) => ({ x: xx(t) + Math.sin(yaw(t)) * 0, z: 2 - 2.8 * yaw(t) * k01(se, se + 1.2, t), yaw: yaw(t), wheel: act(t, se, 0, 1.4, { wind: 0.1, go: 0.22, over: 0.2, settle: 0.35 }) - 1.3 * k01(se + 0.8, b, t) }) };
    const card_ = (t) => k01(ch - 0.25, ch + 0.2, t), goP = (t) => k01(se - 0.35, se - 0.2, t) * (1 - k01(se + 0.1, se + 0.3, t));
    add(a, b, 'cabin', cabCam(s, [0.47, 1.07, 0.31], [-0.42, 0.84, -0.2], 86, { push: 0.04, arc: 2 }), (u, t) => {
      const lk = k01(ch - 0.1, ch + 0.15, t) * (1 - k01(se - 0.5, se - 0.3, t)), tap = goP(t);
      drv(t, [[0, 'stern'], [a + 0.35, 'sceptical'], [ch, 'surprised'], [ch + 0.3, 'angry'], [ch + 0.65, 'sceptical'], [se - 0.2, 'stern'], [se + 0.05, 'angry'], [se + 0.4, 'focus'], [se + 0.8, 'stern']], { k2cam: 0.85, ry: -0.2, hx: 0.08 * lk, lean: 0.1 + 0.03 * lk,
        wr: tap > 0 ? Cb(-0.02, lerp(0.88, 0.86, tap), lerp(-0.35, -0.46, tap)) : undefined, roll: -0.06 - 0.06 * k01(se, se + 0.3, t) * (1 - k01(se + 0.9, b, t)) }); },
      S_('bridge', { ...s, live: 0, xf: true, focusOn: DRV, dofType: 'fs', half: 2.6, wag: false, bkAt: (t) => ({ key: [xx(t), 1.2, 2] }), nav: (t) => nav(t, { red: 1, card: card_(t), go: goP(t), route: k01(se - 0.1, se + 0.6, t), turn: yaw(t) }),
        cast: (t) => { const B = X.LOOK.cabin.cast, k = card_(t); return { ...B, tint: [B.tint[0] * (1 + 0.05 * k), B.tint[1] * (1 - 0.04 * k), B.tint[2]], rim: k > 0.3 ? '#ff9a8a' : B.rim }; } }));
    // the bridge he avoided: empty, the wagon crawling across far off, and his map still red (inset)
    const sF = (t) => 3 + 0.8 * (t - b), path = line(-6, 2.0, 1);
    add(b, c, 'bridge', hold(b, camG(BR, [18, 0.5, -1.2], [2, 0.9, 1.5], 36), [{ T: T(1, 'wasn\'t') - 0.1, f: 14, w: camG(BR, [17, 0.5, -1.2], [2, 0.9, 1.5], 33).w }], { push: 0.0015, type: 'fs' }), (u, t) => {
      pull(BR, t, sF, path, rx(b, ['grin', 'smug', 'grin', 'happy'], 0.4), { joints: true, hand: 'l' }); }, S_('bridge', { xf: true, focusAt: () => Bp(2, 1, 2), dofType: 'fs', lightAt: Bp(4, 1, 2), half: 10, bkAt: () => ({ key: [1, 1, 1], r: 16 }), inset: true }));
    jointFx(b, c, sF, path, BR);
    // overlay: the red map inset in the top right
    const ov = document.getElementById('ovl'), ox = ov.getContext('2d');
    X.overlay = (t, s_) => { ox.clearRect(0, 0, 1080, 1920); if (!s_.inset) return; const k = ease(s_.t, s_.t + 0.25, t), y = 520 + 40 * (1 - k); ox.save(); ox.globalAlpha = k; ox.translate(690, y); ox.rotate(0.05);
      ox.fillStyle = 'rgba(0,0,0,0.3)'; ox.beginPath(); ox.roundRect(10, 14, 320, 560, 40); ox.fill(); ox.fillStyle = '#17121c'; ox.beginPath(); ox.roundRect(0, 0, 320, 560, 40); ox.fill();
      ox.save(); ox.beginPath(); ox.roundRect(16, 16, 288, 528, 28); ox.clip(); ox.translate(16, 16); J.drawMapBig(ox, 288, 528, { red: 1, t }); ox.restore(); ox.restore(); }; }

  // ================================================================ 2 setting: the studio flat; packing phones into the wagon; own cards; all on the same map
  { const a = T(2, 'He') - 0.02, b = T(2, 'his') - 0.2, n99 = T(2, 'ninety-nine'), c = T(2, 'Every') - 0.1, ca = T(2, 'card'), d = T(2, 'and', 2) - 0.1, sa = T(2, 'same'), e = T(3, 'He') - 0.02;
    const WX = -2.0, WZ = -0.75, APOS = [-0.75, 0, -0.85];
    const parkWagon = () => { cartAt(FL, 0, () => ({ x: WX, z: WZ, yaw: -Math.PI / 2 }), 0, 0, { handle: -0.7 }); };
    const off = () => 0, lit = (t) => (i) => clamp((t - sa + 0.12 - 0.002 * i) / 0.12);
    const scr = (t) => { const on = t < sa - 0.2 ? off : lit(t); wscreens(t, on, () => 0.05, 'f'); table('t' + r15(t) + '|' + Math.round(clamp((t - sa + 0.2) / 0.3) * 10), { on: t < sa - 0.2 ? (i) => (i % 3 === 0 ? 0.5 : 0) : (i) => clamp((t - sa + 0.1) / 0.15), red: () => 0.05, t }); };
    // F: wide, the studio: he takes a phone off the table, turns and loads it into the wagon
    const pack = (t, t0, per = 1.25) => { const q = ((t - t0) % per + per) % per, k = act(q, 0.55, 0, 1, { wind: 0.1, go: 0.25, over: 0.1, settle: 0.3 }); return { q, k }; };
    const packer = (t, t0, ex, o = {}) => { const { q, k } = pack(t, t0), turn = act(q, 0.45, 0, 1, { wind: 0.08, go: 0.3, over: 0.08, settle: 0.3 }) * (1 - act(q, 1.1, 0, 1, { wind: 0.05, go: 0.12, over: 0.05, settle: 0.1 }));
      const p = Fp(...APOS), ry = lerp(face(p, 0) + 0.6, -Math.PI / 2 - 0.3, turn); pl(ART, p, ry, 'idle', ex, t, { still: true, k2cam: o.k2cam ?? 0.55 });
      carry(ART, t, (qq) => ({ x: p.x - 0.12 * pack(qq, t0).k, z: p.z })); const bend = Math.sin(Math.PI * clamp(q / 1.25)) * 0.25; ART.body.rotation.x += 0.18 * k + 0.1 * bend; ART.root.updateMatrixWorld(true);
      const hTab = Fp(-0.55 + 0.05 * Math.sin(q), 0.82, -1.5), hCart = Fp(-1.55, 0.72 + 0.1 * (1 - k), -0.78), W = hTab.clone().lerp(hCart, turn);
      handsTo(ART, t, 'idle', {}, null, W); ART.root.updateMatrixWorld(true); inHand(PH, ART, 'r', [-1.2, 0, 0.2], 1.05, [0, 0.02, 0]); PH.userData.draw((x, w, h) => { x.fillStyle = '#0c0e14'; x.fillRect(0, 0, w, h); }, 'off');
      SCARF.userData.flap(t, 0.2 + 0.4 * turn); };
    add(a, b, 'flat', hold(a, camG(FL, [1.3, 1.5, 1.3], [-1.4, 1.12, -1.1], 46), [{ T: T(2, 'Berlin') - 0.05, f: 12, w: camG(FL, [1.2, 1.5, 1.1], [-1.4, 1.12, -1.1], 44).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      parkWagon(); packer(t, a - 0.2, rx(a, ['happy', 'grin', 'happy', 'scheme', 'grin'], 0.4)); }, S_('flat', { xf: true, focusOn: ART, dofType: 'ms', lightAt: Fp(-0.8, 1, -1.3), half: 3.5, screens: scr }));
    // G: closer at the wagon: ninety-nine phones, packed in rows; he lowers one more in
    add(b, c, 'flat', hold(b, camG(FL, [0.9, 1.52, 1.9], [-1.15, 1.15, -0.9], 44), [{ T: n99 - 0.1, f: 10, w: camG(FL, [0.8, 1.48, 1.65], [-1.15, 1.05, -0.9], 42).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      parkWagon(); packer(t, b - 0.6, rx(b, ['happy', 'grin', 'scheme', 'happy', 'grin', 'smug'], 0.38), { k2cam: 0.7 }); }, S_('flat', { focusOn: ART, dofType: 'ms', lightAt: Fp(-1.6, 0.8, -0.8), half: 2.5, screens: scr, arc: 0.7 }));
    // H: behind the table he holds a phone up and pushes its own SIM card in; the screen wakes: SIM OK
    add(c, d, 'flat', hold(c, camG(FL, [0.2, 1.42, -0.9], [-0.05, 1.3, -2.85], 40), [{ T: ca - 0.1, f: 8, w: camG(FL, [0.18, 1.4, -1.15], [-0.05, 1.3, -2.85], 38).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      parkWagon(); const p = Fp(-0.05, 0, -2.85), push_ = act(t, ca - 0.02, 0, 1, { wind: 0.3, wt: 0.3, go: 0.12, over: 0.08, settle: 0.25 }), onK = k01(ca + 0.15, ca + 0.4, t);
      pl(ART, p, face(p), 'idle', [[0, 'focus'], [c + 0.4, 'scheme'], [ca - 0.3, 'focus'], [ca + 0.1, 'surprised'], [ca + 0.4, 'grin'], [ca + 0.8, 'happy']], t, { still: true, k2cam: 0.9 });
      carry(ART, t, () => ({ x: p.x, z: p.z })); ART.head.rotation.x += 0.12 * (1 - onK); ART.root.updateMatrixWorld(true);
      const ph0 = ART.root.localToWorld(V(-0.12, 1.12, 0.42)); handsTo(ART, t, 'idle', {}, ph0.clone().add(V(0, -0.06, 0)), ART.root.localToWorld(V(0.2 - 0.09 * push_, 1.1, 0.43)));
      PH.visible = true; PH.position.copy(ph0); PH.quaternion.copy(ART.root.getWorldQuaternion(new THREE.Quaternion())); PH.rotateZ(-0.15); PH.scale.setScalar(1.6);
      PH.userData.draw((x, w, h) => { x.fillStyle = '#0c0e14'; x.fillRect(0, 0, w, h); if (onK > 0) { x.globalAlpha = onK; J.drawMapCell(x, 0, 0, w, h, { red: 0.1, t: 2, seed: 3 }); x.fillStyle = '#2fc060'; x.beginPath(); x.roundRect(w * 0.12, h * 0.42, w * 0.76, h * 0.14, 30); x.fill(); x.font = `800 ${w * 0.13}px Poppins`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('SIM OK', w / 2, h * 0.52); x.globalAlpha = 1; } }, 'sim' + Math.round(onK * 10));
      const sw = ART.handWorld('r', V(0, 0, 0)).add(V(-0.02, 0.03, 0.02)); SIM.visible = true; SIM.position.copy(sw); SIM.quaternion.copy(PH.quaternion); SIM.rotateX(Math.PI / 2); SIM.scale.setScalar(2.2); if (push_ > 0.95 && t > ca + 0.2) SIM.visible = false; },
      S_('flat', { focusOn: ART, dofType: 'ms', lightAt: Fp(0.3, 1.1, -2.8), half: 2.2, screens: scr, cast: (t) => glowCast('flat', k01(ca + 0.15, ca + 0.4, t), 0.1)() }));
    // I: all the screens light up at once with the same map; he grins over them
    add(d, e, 'flat', hold(d, camG(FL, [0.6, 1.55, 1.8], [-1.7, 1.2, -1.1], 46), [{ T: sa - 0.05, f: 8, w: camG(FL, [0.45, 1.53, 1.55], [-1.7, 1.2, -1.1], 44).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      parkWagon(); const p = Fp(-1.9, 0, -1.6), up = act(t, sa + 0.05, 0, 1, { wind: 0.2, go: 0.2, over: 0.15, settle: 0.35 });
      pl(ART, p, face(p, 0.3), 'idle', [[0, 'happy'], [d + 0.35, 'scheme'], [sa - 0.05, 'surprised'], [sa + 0.25, 'grin'], [sa + 0.6, 'laugh'], [sa + 0.95, 'grin']], t, { still: true, k2cam: 0.8 });
      ART.body.rotation.x -= 0.06 * up; ART.root.updateMatrixWorld(true); const rub = Math.sin(t * 14) * 0.03 * (1 - up);
      handsTo(ART, t, 'idle', {}, ART.root.localToWorld(V(-0.12 - 0.3 * up, 1.0 + 0.55 * up + rub, 0.35)), ART.root.localToWorld(V(0.1 + 0.3 * up, 1.0 + 0.55 * up - rub, 0.35))); }, S_('flat', { focusOn: ART, dofType: 'ms', lightAt: Fp(-1.4, 0.8, -1.0), half: 2.8, screens: scr,
      cast: (t) => glowCast('flat', clamp((t - sa) / 0.2), 0.1)() }));
    fx(sa + 0.02, 'glow', () => Fp(-2.0, 0.8, -0.75), 0.8); }

  // ================================================================ 3 trick: up and down the bridge; the map goes red; the driver turns back; past the map company's office; "Wow, terrible traffic!"
  { const a = T(3, 'He') - 0.02, b = T(3, 'down') - 0.12, c = T(3, 'road') - 0.15, d = T(3, 'a', 2) - 0.1, he = T(3, 'Here'), fo = T(3, 'Forget'), ro = T(3, 'round'), e = T(3, 'So') - 0.06, of = T(3, 'office'), f = T(3, 'Wow') - 0.14, g = T(4, 'So') - 0.06;
    // J: side, across the road: he walks slowly up the bridge (+x)
    const sJ = (t) => 0.75 * (t - a), pJ = line(-12, 2.0, 1);
    add(a, b, 'bridge', tr(a, b, (t) => { const x = pJ(drag(sJ, t, 0.3)).x; return arcAbout({ p: Bp(x - 0.3, 1.25, 7.9), l: Bp(x - 0.55, 0.95, 1.6), fov: 50 }, (t - a) * 4); }), (u, t) => {
      pull(BR, t, sJ, pJ, rx(a, ['happy', 'focus', 'smug', 'happy'], 0.45), { joints: true, hand: 'l', k2cam: 0.75 }); }, S_('bridge', { live: 0, xf: true, focusOn: ART, dofType: 'fs', screens: (t) => wscreens(t, () => 1, () => 0.15),
      bkAt: (t) => ({ key: [pJ(sJ(t)).x - 0.5, 1.0, 2.0] }) }));
    breath(ART, a, b, 1.4, 0.4); jointFx(a, b, sJ, pJ, BR);
    // K: and down: back the other way in the far lane, toward the three-quarter camera
    const sK = (t) => 0.75 * (t - b) + 1.0, pK = line(10, -1.8, -1);
    add(b, c, 'bridge', tr(b, c, (t) => { const x = pK(drag(sK, t, 0.3)).x; return arcAbout({ p: Bp(x - 5.5, 1.5, 2.4), l: Bp(x + 0.9, 0.9, -1.8), fov: 40 }, (t - b) * -3); }), (u, t) => {
      pull(BR, t, sK, pK, rx(b, ['focus', 'happy', 'smug', 'grin'], 0.4), { joints: true, hand: 'r', k2cam: 0.8 }); }, S_('bridge', { live: 0, focusOn: ART, dofType: 'ms', screens: (t) => wscreens(t, () => 1, () => 0.2 + 0.3 * k01(b, c, t)),
      bkAt: (t) => ({ key: [pK(sK(t)).x + 0.5, 1.0, -1.8] }), cast: glowCast('bridge', 0.3, 0.3) }));
    breath(ART, b, c, 1.3, 0.2); jointFx(b, c, sK, pK, BR);
    // L: the driver's touchscreen: the bridge road goes green, orange, red
    const red = (t) => ease(T(3, 'turned') - 0.1, T(3, 'red') + 0.2, t);
    const sL = { t0: c, t1: d, cabin: true, car: (t) => ({ x: -96 + 2.5 * (t - c), z: 2, yaw: 0, wheel: 0.02 * Math.sin(t) }) };
    add(c, d, 'cabin', cabCam(sL, [-0.1, 1.0, -0.18], [-0.01, 0.85, -0.47], 40, { push: 0.3, arc: 2 }), (u, t) => { drv(t, 'sceptical', { k2cam: 0.3 }); DRV.root.visible = true;
      const tapK = act(t, T(3, 'red') + 0.1, 0, 1, { wind: 0.1, go: 0.15, over: 0.05, settle: 0.2 }) * 0; }, S_('bridge', { ...sL, live: 0, xf: true, dofType: 'insert', focusAt: () => Cb(-0.003, 0.85, -0.47), half: 2.2, wag: false, nav: (t) => nav(t, { red: red(t) }), speed: () => 12, bkAt: () => ({ key: [-96, 1.2, 2], r: 3 }) }));
    fx(T(3, 'red') + 0.05, 'glow', () => Cb(-0.003, 0.86, -0.46), 0.5);
    // M: his own line: "A traffic jam? Here? Forget it, I'm going round!" slap on "Here", wheel yanked on "round"
    const yk = (t) => act(t, ro - 0.1, 0, 0.6, { wind: 0.06, go: 0.5, over: 0.1, settle: 0.5 });
    const sM = { t0: d, t1: e, cabin: true, car: (t) => ({ x: -95 + 3 * (t - d), z: 2 - 1.5 * yk(t), yaw: yk(t), wheel: act(t, ro - 0.15, 0, 1.6, { wind: 0.15, go: 0.25, over: 0.2, settle: 0.3 }) + 0.09 * ring(t, he + 0.05, 5, 0.22) }) };
    add(d, e, 'cabin', cabCam(sM, [0.47, 1.07, 0.31], [-0.42, 0.84, -0.2], 86, { push: 0.08, arc: 3 }), (u, t) => {
      const sl = act(t, he + 0.02, 0, 1, { wind: 0.45, wt: 0.22, go: 0.08, over: 0.15, settle: 0.25 }) * (1 - k01(he + 0.5, he + 0.7, t)), wv = k01(fo - 0.1, fo + 0.1, t) * (1 - k01(fo + 0.6, fo + 0.8, t)), shake = ring(t, he + 0.1, 5, 0.18);
      drv(t, [[0, 'sceptical'], [d + 0.2, 'surprised'], [d + 0.5, 'shock'], [he - 0.15, 'angry'], [he + 0.2, 'angry'], [he + 0.45, 'stern'], [fo - 0.05, 'angry'], [fo + 0.4, 'sceptical'], [ro - 0.2, 'angry'], [ro + 0.3, 'stern']], { k2cam: 0.85, ry: -0.45, roll: -0.06 + 0.04 * shake, hz: 0.05 * Math.sin(t * 6) + 0.06 * shake, hx: -0.05 * sl, lean: 0.1 + 0.08 * sl,
        wr: sl > 0.01 ? grip('r').add(V(0, 0.22 * (1 - sl), 0.08 * (1 - sl))) : wv > 0 ? Cb(-0.18, lerp(0.9, 1.15, wv), -0.15 + 0.06 * Math.sin(t * 12) * wv) : undefined }); }, S_('bridge', { ...sM, live: 0, focusOn: DRV, dofType: 'fs', half: 2.6, wag: false, speed: () => 8, nav: (t) => nav(t, { red: 1, card: 1, route: 1, turn: yk(t) }),
      bkAt: (t) => ({ key: [-95 + 3 * (t - d), 1.2, 2] }), cast: () => { const B = X.LOOK.cabin.cast; return { ...B, tint: [B.tint[0] * 1.05, B.tint[1] * 0.96, B.tint[2] * 0.96], rim: '#ffa090' }; } }));
    // N: the office: he pulls the wagon along the pavement right past the map company's door; a worker inside looks up
    const sN = (t) => 0.85 * (t - e), pN = line(0.2, -4.95, 1);
    add(e, f, 'office', tr(e, f, (t) => { const x = pN(drag(sN, t, 0.3)).x; return arcAbout({ p: Op(x + 3.0, 1.15, -2.0), l: Op(x + 0.3, 2.0, -6.0), fov: 50 }, (t - e) * 2.5); }), (u, t) => {
      pull(OF, t, sN, pN, rx(e, ['smug', 'scheme', 'grin', 'smug', 'happy', 'scheme', 'grin', 'smug'], 0.38), { y: 0.14, hand: 'l', k2cam: 0.75 });
      const wp_ = Op(-2.0, 0.15, -9.3), lk = k01(of - 0.4, of, t); pl(WK1, wp_, face(wp_, -0.2), 'idle', [[0, 'focus'], [of - 0.35, 'surprised'], [of, 'shock'], [of + 0.3, 'surprised']], t, { k2cam: 0.6 });
      WK1.body.rotation.x += -0.08 * lk; WK1.root.updateMatrixWorld(true); }, S_('office', { live: 0, xf: true, focusOn: ART, dofType: 'ms', bkAt: (t) => ({ key: [pN(sN(t)).x, 1.2, -5] }) }));
    breath(ART, e, f, 1.5, 0.6);
    // O: THUMBNAIL. He stops by the door, turns back to us with a cheeky grin over the wagon of red maps: "Wow, terrible traffic out here today!"
    const stop = f + 0.35, sO = track([[f - 1, 0.85 * (f - e) - 0.85], [f, 0.85 * (f - e)], [stop, 0.85 * (f - e) + 0.24, EZ.out], [stop + 0.28, 0.85 * (f - e) + 0.18], [stop + 0.55, 0.85 * (f - e) + 0.2]]);
    const show = act(0, 0, 0, 0), pres = (t) => act(t, T(3, 'terrible') - 0.05, 0, 1, { wind: 0.15, go: 0.22, over: 0.12, settle: 0.4 });
    X.THUMB = +(T(3, 'out') + 0.1).toFixed(2);
    add(f, g, 'office', (un) => { const t = f + un * (g - f), x = pN(sO(f + 0.5)).x - LC; const k = ease(f, g, t); return arcAbout({ p: Op(x - 2.0 + 0.15 * k, 1.5, -1.9), l: Op(x + 1.35, 1.25, -4.95), fov: 34 - 2 * k }, 1.5 * (un - 0.5)); }, (u, t) => {
      const R_ = pull(OF, t, sO, pN, [[0, 'smug'], [f + 0.2, 'grin'], [f + 0.55, 'smug'], [f + 0.95, 'scheme'], [f + 1.6, 'laugh'], [f + 1.9, 'grin']], { y: 0.14, hand: 'l', k2cam: 0.95, ry: face(Op(pN(sO(t)).x, 0, -4.95), 0), other: {}, otherW: null, free: false });
      const pr = pres(t); handsTo(ART, t, 'idle', {}, WG.localToWorld(gripLocal(0)), ART.root.localToWorld(V(0.32 + 0.12 * pr, 0.95 + 0.35 * pr, 0.25 + 0.15 * pr)));
      fitGrip('l', null, R_.sc);
      ART.head.rotation.z += 0.08 * Math.sin((t - f) * 2.2); ART.root.updateMatrixWorld(true); }, S_('office', { live: 0, focusOn: ART, dofType: 'cu', bkAt: () => ({ key: [pN(sO(f + 0.5)).x, 1.0, -5], r: 6 }), cast: glowCast('bridge', 0.8, 1), screens: (t) => wscreens(t, () => 1, () => 1) }));
  }

  // ================================================================ 4 mystery: he stops on the bridge and looks down at the phones, thinking
  { const a = T(4, 'So') - 0.06, b = T(5, 'You') - 0.1, wg = T(4, 'wagon'), fo = T(4, 'fool');
    const sP = track([[a - 1, 0], [a, 0.75], [a + 0.9, 1.35], [a + 1.35, 1.52, EZ.out], [a + 1.6, 1.5]]), pP = line(-3, 2.0, 1);
    add(a, b, 'bridge', hold(a, camG(BR, [-4.2, 2.0, 5.8], [-1.9, 1.0, 2.0], 46), [{ T: wg - 0.05, f: 12, w: camG(BR, [-4.1, 1.95, 5.55], [-1.85, 1.02, 2.0], 44).w }, { T: fo, f: 14, w: camG(BR, [-4.0, 1.9, 5.3], [-1.8, 1.08, 2.0], 42).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const look = act(t, a + 1.5, 0, 1, { wind: 0.1, go: 0.3, over: 0.1, settle: 0.4 }), chin = k01(wg + 0.1, wg + 0.35, t) * (1 - k01(fo + 0.6, fo + 0.85, t)), tap = act(t, T(4, 'biggest'), 0, 1, { wind: 0.1, go: 0.2, over: 0.1, settle: 0.3 }) * (1 - k01(T(4, 'world') + 0.2, b, t));
      const R_ = pull(BR, t, sP, pP, [[0, 'happy'], [a + 1.1, 'focus'], [a + 1.6, 'sceptical'], [wg, 'focus'], [wg + 0.4, 'sceptical'], [fo, 'scheme'], [fo + 0.4, 'focus'], [T(4, 'world'), 'realise'], [T(4, 'world') + 0.4, 'grin']], { joints: true, hand: 'l', ry: face(Bp(pP(sP(t)).x, 0, 2)) + 0.9 * look, k2cam: 0.7, yawOff: -0.6 });
      ART.head.rotation.x += 0.22 * look; ART.body.rotation.x += 0.12 * look; ART.root.updateMatrixWorld(true);
      if (chin > 0 || tap > 0) handsTo(ART, t, 'idle', {}, WG.localToWorld(gripLocal(0)), chin > tap ? ART.head.localToWorld(V(0.05, -0.28, 0.2)).lerp(ART.root.localToWorld(V(0.3, 0.9, 0.2)), 1 - chin) : WG.localToWorld(V(0.3, 0.62, 0.1)).lerp(ART.root.localToWorld(V(0.3, 0.9, 0.2)), 1 - tap));
      fitGrip('l', null, R_.sc); },
      S_('bridge', { xf: true, focusOn: ART, dofType: 'ms', lightAt: Bp(-1.5, 0.8, 2), half: 4, screens: (t) => wscreens(t, () => 1, () => 1), bkAt: () => ({ key: [-2.2, 1.0, 2.0], r: 7 }), cast: glowCast('bridge', 0.7, 1) }));
    }   // no breath: face-on

  // ================================================================ 5 see: the board: the map counts phones, not cars; slow dots together = red road
  { const a = T(5, 'You') - 0.1, ca = T(5, 'cars'), ph = T(5, 'phones'), b = T(5, 'When') - 0.1, cr = T(5, 'crawl'), c = T(5, 'it', 2) - 0.1, st = T(5, 'stuck'), pa = T(5, 'paints'), d = T(6, "It's") - 0.08;
    const D_ = (t) => PB.draw('d' + r15(t), (x, w, h) => J.drawDiagram(x, w, h, { t, cars: k01(ca - 0.05, ca + 0.3, t), phones: k01(ph - 0.05, ph + 0.35, t), crawl: k01(cr - 0.2, cr + 0.8, t), stuck: k01(st - 0.15, st + 0.4, t), paint: k01(pa - 0.05, pa + 0.9, t) }));
    add(a, b, 'board', hold(a, { oy: 0, tg: Pp(0, 2.2, 0), w: 2.42, yaw: 0, elev: 0, fov: 34 }, [{ T: ca - 0.1, f: 12, w: 2.36, tg: Pp(0, 2.3, 0) }, { T: ph - 0.1, f: 12, w: 2.4, tg: Pp(0, 2.25, 0) }], { push: 0, type: 'insert' }), (u, t) => {}, S_('plate', { live: 0, xf: true, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0), board: D_ }));
    fx(ca + 0.1, 'impact', () => Pp(-0.5, 2.45, 0.05), 0.5); fx(ph + 0.1, 'sparkle', () => Pp(0.55, 2.55, 0.05), 0.55);
    add(b, c, 'board', hold(b, { oy: 0, tg: Pp(0, 1.15, 0), w: 2.42, yaw: 0, elev: 0, fov: 34 }, [{ T: cr - 0.1, f: 14, w: 2.36, tg: Pp(0, 1.05, 0) }, { T: T(5, 'together') - 0.1, f: 14, w: 2.42, tg: Pp(0, 1.1, 0) }], { push: 0, type: 'insert' }), (u, t) => {}, S_('plate', { live: 0, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0), board: D_ }));
    fx(cr + 0.1, 'sparkle', () => Pp(-0.3, 1.05, 0.05), 0.5);
    add(c, d, 'board', hold(c, { oy: 0, tg: Pp(0, 1.5, 0), w: 2.42, yaw: 0, elev: 0, fov: 34 }, [{ T: st - 0.1, f: 12, w: 2.38, tg: Pp(0, 1.35, 0) }, { T: pa - 0.05, f: 12, w: 2.42, tg: Pp(0, 1.25, 0) }], { push: 0, type: 'insert' }), (u, t) => {}, S_('plate', { live: 0, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0), board: D_ }));
    fx(st + 0.1, 'impact', () => Pp(0, 1.0, 0.05), 0.5); fx(pa + 0.1, 'glow', () => Pp(-0.3, 1.2, 0.05), 0.7); }

  // ================================================================ 6 analogy: a teacher counts the school bags on the desks (no children), tallies them: a full class
  { const a = T(6, "It's") - 0.08, bg = T(6, 'bags'), ch = T(6, 'children'), b = T(6, 'so') - 0.12, n99 = T(6, 'ninety-nine'), fu = T(6, 'full'), c = T(7, 'And') - 0.06;
    const D = DESKS; const route = [[-2.0, -4.55], [-0.1, -4.55], [1.8, -4.55], [1.8, -3.2], [-0.1, -3.2], [-2.0, -3.2]];
    // she walks along the back row, pointing at each desk's bags; the tally grows
    const legs = track([[a, 0], [a + 0.4, 0], [a + 1.2, 1], [a + 1.6, 1], [a + 2.4, 2], [a + 2.9, 2]]);
    const at = (q) => { const L = legs(q), i = Math.min(Math.floor(L), 1), k = L - i; return [lerp(route[i][0], route[i + 1][0], k), lerp(route[i][1], route[i + 1][1], k)]; };
    const count = (t) => Math.round(99 * k01(a + 0.2, n99 + 0.1, t) ** 1.3);
    const cc = (t) => chalk('c' + count(t) + '|' + Math.round(k01(ch, ch + 0.3, t) * 10) + '|' + Math.round(k01(fu - 0.05, fu + 0.35, t) * 10) + '|' + r15(t), { n: count(t), kids: k01(ch, ch + 0.3, t), full: k01(fu - 0.05, fu + 0.35, t), t });
    add(a, b, 'class', tr(a, b, (t) => { const [x, z] = at(drag(legs, t, 0.3) === undefined ? t : t); const k = ease(a, b, t); const tx = at(t)[0]; return { p: Kp(tx + 1.25, 1.55, -1.75), l: Kp(tx + 0.1, 1.22, -4.5), fov: 46 }; }), (u, t) => {
      const [x, z] = at(t), moving = Math.abs(legs(t + 0.04) - legs(t - 0.04)) > 0.01, p = Kp(x, 0, z), dist = legs(t) * 1.9;
      if (moving) walker(TCH, p, Math.PI / 2, dist, [[0, 'focus'], [a + 0.5, 'stern'], [bg, 'focus'], [bg + 0.4, 'sceptical'], [ch, 'focus'], [ch + 0.35, 'stern']], t, { k2cam: 0.75 });
      else pl(TCH, p, face(p, -0.6), 'idle', [[0, 'focus'], [a + 0.5, 'stern'], [bg, 'focus'], [bg + 0.4, 'sceptical'], [ch, 'focus'], [ch + 0.35, 'stern']], t, { still: true, k2cam: 0.75 });
      carry(TCH, t, (q) => { const [xx, zz] = at(q), w = Kp(xx, 0, zz); return { x: w.x, z: w.z }; });
      const pts = [1.6 + a - 0.2, a + 2.6, a + 3.0]; let pk = 0, tgt = null; for (const [j, q] of [[0, a + 0.45], [1, a + 1.65], [2, a + 2.95]]) { const k = act(t, q, 0, 1, { wind: 0.12, go: 0.14, over: 0.1, settle: 0.25 }) * (1 - k01(q + 0.55, q + 0.75, t)); if (k > pk) { pk = k; tgt = Kp(D[j][0], 1.15, D[j][2] + 0.1); } }
      if (pk > 0) handsTo(TCH, t, moving ? 'walk' : 'idle', moving ? { dir: wrapA(Math.PI / 2 - TCH.root.rotation.y), dist } : {}, null, TCH.root.localToWorld(V(0.3, 1.0, 0.2)).lerp(tgt, 0.55 * pk)); },
      S_('class', { xf: true, live: 0, focusOn: TCH, dofType: 'ms', lightAt: Kp(0, 1, -3.5), half: 5, chalk: cc }));
    // at the board: she ticks the tally and writes FULL CLASS, pleased
    add(b, c, 'class', hold(b, camG(CL, [2.3, 1.72, -2.6], [1.8, 1.38, -5.6], 46), [{ T: n99 - 0.1, f: 10, w: camG(CL, [2.28, 1.72, -2.75], [1.78, 1.4, -5.6], 44).w }, { T: fu - 0.05, f: 10, w: camG(CL, [2.25, 1.72, -2.9], [1.7, 1.42, -5.6], 42).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const p = Kp(1.9, 0, -5.35), wr = act(t, fu - 0.08, 0, 1, { wind: 0.15, go: 0.18, over: 0.08, settle: 0.3 }), sc = Math.sin((t - b) * 11) * 0.04 * k01(b, n99, t) * (1 - k01(n99 + 0.6, fu - 0.2, t));
      pl(TCH, p, face(p, -0.4), 'idle', [[0, 'focus'], [b + 0.35, 'stern'], [n99, 'sceptical'], [n99 + 0.4, 'focus'], [fu, 'happy'], [fu + 0.35, 'smug'], [fu + 0.7, 'grin']], t, { still: false, k2cam: 0.75 });
      carry(TCH, t, () => ({ x: p.x, z: p.z })); const chalkW = Kp(1.35 - 0.55 * wr + sc, 1.35 + 0.35 * Math.sin(Math.PI * k01(b, b + 0.6, t)) * 0 + 0.06 * Math.sin(t * 9) * (1 - wr), -5.9);
      handsTo(TCH, t, 'idle', {}, null, chalkW); inHand(CHALK, TCH, 'r', [0, 0, 1.2], 1); }, S_('class', { focusOn: TCH, dofType: 'fs', lightAt: Kp(0.5, 1.5, -5.2), half: 3, chalk: cc, arc: 0.8 }));
     }

  // ================================================================ 7 payoff: the office workers at the glass laughing; the company's answer: car, cart, or camel
  { const a = T(7, 'And') - 0.06, an = T(7, 'angry'), b = T(7, 'It') - 0.1, lo = T(7, 'loved'), ca = T(7, 'car'), ct = T(7, 'cart'), cm = T(7, 'camel'), c = T(8, 'Genius') - 0.08;
    add(a, b, 'office', hold(a, camG(OF, [-0.4, 1.55, -5.3], [-2.9, 1.45, -9.3], 42), [{ T: an - 0.05, f: 10, w: camG(OF, [-0.5, 1.55, -5.6], [-2.9, 1.45, -9.3], 40).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const p1 = Op(-2.4, 0.15, -9.0), p2 = Op(-3.6, 0.15, -9.4), sl = Math.max(0, Math.sin((t - a) * 7)) * k01(an - 0.2, an, t), pt = act(t, a + 0.3, 0, 1, { wind: 0.1, go: 0.2, over: 0.1, settle: 0.3 });
      pl(WK1, p1, face(p1, 0.2), 'idle', [[0, 'surprised'], [a + 0.3, 'grin'], [a + 0.65, 'laugh'], [an, 'laugh'], [an + 0.35, 'grin'], [an + 0.7, 'laugh']], t, { k2cam: 0.8 });
      WK1.body.rotation.x += 0.12 * sl; WK1.head.rotation.z += 0.08 * Math.sin(t * 9) * k01(an - 0.2, an, t); WK1.root.updateMatrixWorld(true); handsTo(WK1, t, 'idle', {}, WK1.root.localToWorld(V(-0.28, 0.95 - 0.1 * sl, 0.25)), WK1.root.localToWorld(V(0.3 + 0.2 * pt, 0.95 + 0.6 * pt, 0.3 + 0.3 * pt)));
      pl(WK2, p2, face(p2, -0.2), 'idle', [[0, 'focus'], [a + 0.45, 'surprised'], [a + 0.8, 'laugh'], [an + 0.1, 'happy'], [an + 0.45, 'laugh']], t, { k2cam: 0.8 }); WK2.head.rotation.z -= 0.07 * Math.sin(t * 8 + 1) * k01(a + 0.8, a + 1, t); WK2.root.updateMatrixWorld(true);
      handsTo(WK2, t, 'idle', {}, WK2.root.localToWorld(V(-0.1, 1.38 + 0.03 * Math.sin(t * 13), 0.3)), null);
      cartAt(OF, 0, () => ({ x: 1.0, z: -4.95, yaw: Math.PI / 2 }), 0, 0.14, { handle: -0.6 }); }, S_('office', { xf: true, focusOn: WK1, dofType: 'ms', lightAt: Op(0, 1, -9), half: 4, bkAt: () => ({ key: [0, 1.5, -9], r: 6 }) }));
    const D_ = (t) => PB.draw('p' + r15(t), (x, w, h) => J.drawPayoff(x, w, h, { t, bubble: k01(lo - 0.5, T(7, 'maps') + 0.1, t), car: k01(ca - 0.05, ca + 0.45, t), cart: k01(ct - 0.05, ct + 0.45, t), camel: k01(cm - 0.05, cm + 0.45, t) }));
    add(b, c, 'board', hold(b, { oy: 0, tg: Pp(0, 2.0, 0), w: 2.42, yaw: 0, elev: 0, fov: 34 }, [{ T: lo - 0.1, f: 14, w: 2.36, tg: Pp(0, 2.1, 0) }, { T: ca - 0.15, f: 14, w: 2.42, tg: Pp(0, 1.6, 0) }, { T: cm + 0.2, f: 14, w: 2.38, tg: Pp(0, 1.55, 0) }], { push: 0, type: 'insert' }), (u, t) => {}, S_('plate', { live: 0, xf: true, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0), board: D_ }));
    for (const [q, x] of [[ca, -0.72], [ct, 0], [cm, 0.72]]) { fx(q + 0.06, 'sparkle', () => Pp(x, 1.55, 0.05), 0.55); fx(q + 0.04, 'impact', () => Pp(x, 1.5, 0.04), 0.46); } }

  // ================================================================ 8 cta: on the bridge, GENIUS ART in one hand, DANGEROUS PRANK in the other, the wagon beside him
  { const a = T(8, 'Genius') - 0.08, pr = T(8, 'dangerous'), te = T(8, 'Tell'), end = X.DUR;
    const pC = line(0, 2.0, -1);
    add(a, end, 'bridge', hold(a, camG(BR, [-0.6, 1.5, 6.4], [-0.7, 1.15, 2.4], 58), [{ T: te - 0.1, f: 12, w: camG(BR, [-0.62, 1.5, 6.1], [-0.7, 1.18, 2.4], 56).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      cartAt(BR, 2.1, pC, 0.01 * Math.sin(t * 2), 0, { handle: -0.55 });
      const p = Bp(-0.6, 0, 2.7), g = act(t, a + 0.08, 0, 1, { wind: 0.15, go: 0.2, over: 0.15, settle: 0.35 }), i = act(t, pr - 0.05, 0, 1, { wind: 0.15, go: 0.2, over: 0.15, settle: 0.35 }), bo = Math.sin((t - te) * 6) * k01(te, te + 0.2, t);
      pl(ART, p, face(p), 'idle', [[0, 'happy'], [a + 0.15, 'grin'], [a + 0.5, 'smug'], [pr, 'worried'], [pr + 0.35, 'sceptical'], [te, 'grin'], [te + 0.4, 'laugh'], [te + 0.8, 'grin']], t, { still: false, k2cam: 0.9 });
      carry(ART, t, () => ({ x: p.x, z: p.z })); ART.head.rotation.z += 0.1 * (g - i) * (1 - k01(te, te + 0.3, t));
      const hl = ART.root.localToWorld(V(-0.33, lerp(0.95, 1.42, g) - 0.18 * (i - 0) * (1 - k01(te, te + 0.2, t)) + 0.04 * bo, 0.35)), hr = ART.root.localToWorld(V(0.33, lerp(0.95, 1.42, i) - 0.0 + 0.04 * -bo, 0.35));
      handsTo(ART, t, 'idle', {}, hl, hr); SCARF.userData.flap(t, 0.35);
      inHand(CG, ART, 'l', [0, 0, 0.08], 1.0, [0, 0.15, 0.03]); inHand(CP, ART, 'r', [0, 0, -0.08], 1.0, [0, 0.15, 0.03]); const cw = cam.position.clone(); CG.lookAt(cw); CP.lookAt(cw); CG.rotateZ(0.08 - 0.1 * g); CP.rotateZ(-0.08 + 0.1 * i); },
      S_('bridge', { xf: true, focusOn: ART, dofType: 'ms', lightAt: Bp(-1, 1, 2.2), half: 4, bkAt: () => ({ key: [-1.2, 1.1, 2.2], r: 7 }), screens: (t) => wscreens(t, () => 1, () => 1), cast: glowCast('bridge', 0.3, 1) }));
    }   // no breath: face-on
  X.labelAt = { 3: 'walked', 7: 'whether' };
}
