// 032 car from miles away (Sluth), all 10 beats. Sets are Blender bakes: road (highway2015 tile repeated and scrolled, with traffic2015's SUV /
// semis / box trucks and the suv2015_cabin interior placed in lane 3; our car stands still at x 0 and the world moves), base (basement2015,
// the hackers' den, home), plus a backdrop set for the drawn boards. Every event is keyed to words (T(beat, word)); every value is a pure function of t.
import { loadBakedSet } from '../../../prototypes/blender-sets/bakedset.js';
import { pivotParts, clonePart } from '../../../prototypes/blender-sets/pivots2015.js';
import * as CR from '../../../prototypes/ricks-look/car2015.js';
import * as CS from '../../../prototypes/ricks-look/casino2023.js';
import * as CY from '../../../prototypes/ricks-look/crypto2022.js';
import * as WB from '../../../prototypes/ricks-look/web2005.js';
import { screenTex, phone } from '../../../prototypes/ricks-look/crime2020.js';
export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, wp, shot, hold, makeSticky, fx, cam, LOOK, talk, SEAT } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  const T = (b, w, n) => WT(b, w, n), k01 = (a, b, t) => clamp((t - a) / (b - a)), r15 = (t) => Math.round(t * 15) / 15;
  // ---------------------------------------------------------------- sets
  const SD = '../../../prototypes/blender-sets/sets/';
  const HW = await loadBakedSet(THREE, SD + 'highway2015/'), HP = await pivotParts(THREE, HW, SD + 'highway2015/');
  const CAB = await loadBakedSet(THREE, SD + 'suv2015_cabin/'), P = await pivotParts(THREE, CAB, SD + 'suv2015_cabin/');
  const TR = await loadBakedSet(THREE, SD + 'traffic2015/'), TP = await pivotParts(THREE, TR, SD + 'traffic2015/');
  CR.road(THREE, HW, HP, { k0: -4, n: 16 });
  const SKY = CR.skyBall(THREE, { seed: 32 }); HW.add(SKY);
  HW.add(CAB); CAB.rotation.y = -Math.PI / 2; CAB.position.set(0, 0.45, 9.6);   // cabin -z (nose) = road +x, cabin +x = road +z (lane 3)
  HW.add(TR);
  { const M = HW.userData.mats; for (const [k, m] of Object.entries(CAB.userData.mats)) M['cab_' + k] = m; for (const [k, m] of Object.entries(TR.userData.mats)) M['tr_' + k] = m; }
  { const M = HW.userData.mats; Object.assign(HW.userData, { indoors: true, baked: true, marks: {}, mirror: [], castAtlas: [],
    classes: { grit: [M.a], stone: [M.over, M.gantry].filter(Boolean), cloth: [M.cab_c], paint: [M.cab_a, M.cab_b, M.tr_suv, M.tr_semi, M.tr_box].filter(Boolean), metal: [M.cab_w, M.cab_l, M.cab_r, M.cab_g, M.tr_wsuv, M.tr_wsemi].filter(Boolean) },
    skipTone: [HW.getObjectByName('atlas_f'), SKY].filter(Boolean) }); }
  X.addSet('road', HW);
  const BAS = await loadBakedSet(THREE, SD + 'basement2015/'); { const M = BAS.userData.mats; Object.assign(BAS.userData, { indoors: true, baked: true, marks: {}, mirror: [], castAtlas: [], classes: { wall: [M.a, M.b], cloth: [M.c], wood: [M.d] }, skipTone: [] }); }
  X.addSet('base', BAS);
  const PLT = X.addSet('plate', new THREE.Group()); Object.assign(PLT.userData, { indoors: true, marks: {}, mirror: [] });
  const R = (x, y, z) => wp(HW, V(x, y, z)), Cb = (x, y, z) => CAB.localToWorld(V(x, y, z)), B = (x, y, z) => wp(BAS, V(x, y, z)), Pp = (x, y, z) => wp(PLT, V(x, y, z));
  // ---------------------------------------------------------------- live screens (the baked glow plates are hidden; live planes sit just in front)
  const plate = (G, c, n, w, h, px = 768, o = {}) => { const s = screenTex(THREE, px, Math.round(px * h / w)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: s.t, toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(o.k ?? 1) }));
    const off = o.off || 0.004; m.position.set(c[0] + n[0] * off, c[1] + n[1] * off, c[2] + n[2] * off); G.add(m); G.updateMatrixWorld(true); m.lookAt(G.localToWorld(V(c[0] + n[0], c[1] + n[1], c[2] + n[2]))); m.userData.noInk = m.userData.noCheck = m.userData.noFit = true; m.userData.noTone = true;
    let last = null; return { m, s, c, n, draw(key, fn) { if (key === last) return; last = key; fn(s.x, s.c.width, s.c.height); s.t.needsUpdate = true; } }; };
  const glows = (G, re) => G.children.filter(c => re.test(c.name));
  glows(CAB, /^glow_scrw_/).forEach(c => (c.visible = false)); glows(BAS, /^glow_scrw_/).forEach(c => (c.visible = false));
  const TOUCH = plate(CAB, [-0.003, 0.850, -0.475], [-0.118, 0.169, 0.978], 0.245, 0.150, 768, { off: 0.006 }), CLUS = plate(CAB, [-0.370, 0.899, -0.631], [0, 0.371, 0.929], 0.34, 0.12, 768, { off: 0.006 });
  const TV = plate(BAS, [1.750, 1.450, -4.521], [0, 0, 1], 1.06, 0.60, 1024, { off: 0.02 }), RADIO = plate(BAS, [-2.944, 0.980, -2.097], [-0.969, 0, 0.247], 0.10, 0.055, 256, { off: 0.006 });
  const BL = plate(BAS, [-0.433, 0.562, -2.141], [-0.115, 0.276, -0.954], 0.30, 0.185, 384, { off: 0.006 }), BR = plate(BAS, [0.436, 0.562, -2.141], [0.096, 0.276, -0.956], 0.30, 0.185, 384, { off: 0.006 });
  BL.draw('c', (x, w, h) => CR.drawCode(x, w, h, { t: 3 })); BR.draw('c', (x, w, h) => CR.drawCode(x, w, h, { t: 7, title: 'BACKUP' }));
  const touch = (t, mode, k = 1) => TOUCH.draw(mode + (mode === 'faces' ? Math.round(k * 20) + '|' + r15(t) : mode === 'radio' ? Math.round(k * 30) + '|' + r15(t) : mode === 'off' ? '' : Math.floor(t * 4)), (x, w, h) => CR.drawTouch(x, w, h, { mode, t, k }));
  const cluster = (t, speed, warn = 0) => CLUS.draw('c' + Math.round(speed) + '|' + Math.round(warn * 10) + '|' + (warn > 0 ? Math.floor(t * 4) : ''), (x, w, h) => CR.drawCluster(x, w, h, { speed, warn, t }));
  const tv = (key, fn) => TV.draw(key, fn);
  // ---------------------------------------------------------------- vehicles
  const veh = (g, kind, n) => { const out = [g]; for (let i = 1; i < n; i++) { const c = g.clone(); g.parent.add(c); out.push(c); }
    return out.map(b => { const W = CR.wheels(THREE, TP, b, kind, clonePart); const L = kind === 'semi' ? [25, 3.0, -5.3] : kind === 'box' ? [11.6, 2.9, -1.1] : [5.2, 2.2, 0]; const sh = CR.blob(THREE, L[1], L[0], { opacity: 0.6 }); sh.position.x = L[2]; b.add(sh); b.visible = false; return { b, W }; }); };
  TP.wsuv.visible = TP.wsemi.visible = false;
  const SUV = veh(TP.suv, 'suv', 1)[0], SEMI = veh(TP.semi, 'semi', 3), BOX = veh(TP.box, 'box', 2);
  // the cabin's moving parts: wheel hand grips follow the rim
  P.w.userData.turn(0); P.w.updateMatrixWorld(true);
  const GRIP = { l: P.w.worldToLocal(Cb(-0.529, 0.885, -0.445)), r: P.w.worldToLocal(Cb(-0.211, 0.885, -0.445)) };
  const grip = (s) => P.w.localToWorld(GRIP[s].clone());
  // air, washer, fluid, rings
  const AIR = [[-0.192, 0.851, -0.491], [0.185, 0.851, -0.446], [-0.62, 0.832, -0.472]].map(p => { const a = CR.airBlast(THREE, { len: 0.62, n: 16 }); a.position.set(...p); CAB.add(a); a.visible = false; return a; });
  const SPR = [[-0.25, 0.96, -1.2], [0.25, 0.96, -1.2]].map(p => { const s = CR.spray(THREE, { len: 0.3, n: 12 }); s.position.set(...p); CAB.add(s); s.visible = false; return s; });
  const FLUID = CR.glassFluid(THREE, 1.38, 0.8); FLUID.material.side = THREE.DoubleSide; FLUID.position.set(0, 1.125, -0.64); CAB.add(FLUID); CAB.updateMatrixWorld(true); FLUID.lookAt(Cb(0, 1.125 + 0.89, -0.64 - 0.46)); FLUID.position.add(V(0, 0.01, -0.005));
  const RINGS = [[-0.62, 0.45, -0.55], [0.62, 0.45, -0.55]].map(p => { const r = CR.rings(THREE, { r1: 0.12, len: 0.1 }); r.position.set(...p); r.rotation.y = p[0] < 0 ? Math.PI / 2 : -Math.PI / 2; CAB.add(r); r.visible = false; return r; });
  const KROT = (() => { const g = new THREE.Group(); const k = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.012, 20), new THREE.MeshStandardMaterial({ color: '#c8ccd8', metalness: 0.6, roughness: 0.3 })); k.rotation.x = Math.PI / 2; g.add(k);
    const mk = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.012, 0.004), new THREE.MeshBasicMaterial({ color: '#ff6a3a' })); mk.position.set(0, 0.013, 0.007); g.add(mk); g.position.set(-0.137, 0.725, -0.452); CAB.add(g); g.lookAt(Cb(-0.137 - 0.118, 0.725 + 0.169, -0.452 + 0.978)); g.position.add(V(-0.118, 0.169, 0.978).multiplyScalar(0.004)); g.traverse(q => { q.userData.noCheck = true; }); return g; })();
  const kq0 = KROT.quaternion.clone(); const knob = (a) => { KROT.quaternion.copy(kq0); KROT.rotateZ(a); };
  // ---------------------------------------------------------------- the road: per shot s.dr = drive profile, s.mode 'in' | 'out', s.traffic, s.over
  const LANE = [2.4, 6.0, 9.6];
  HW.userData.update = (t, s) => { const dr = s.dr || DR_FAST, d = dr.d(t) + (s.d0 || 0); HW.userData.set(d);
    CAB.visible = s.mode !== 'out'; SUV.b.visible = s.mode === 'out'; SUV.b.position.set(0, 0, 9.6); SUV.W.roll(-dr.w(t, 0.36));
    [...SEMI, ...BOX].forEach(v => (v.b.visible = false));
    for (const q of s.traffic || []) { const v = (q.k === 'semi' ? SEMI : BOX)[q.i || 0], x = q.x0 + q.v * (t - q.t0) - (dr.d(t) - dr.d(q.t0)); v.b.visible = x > -160 && x < 420; v.b.position.set(x, 0, q.z ?? LANE[q.lane ?? 1]); v.b.rotation.y = 0; v.W.roll(-Math.min(q.v / 0.52, 7.5) * t); }
    HW.userData.place('over', s.over ? s.over[0] - (dr.d(t) - dr.d(s.over[1])) : null); HW.userData.place('gantry', s.gantry ? s.gantry[0] - (dr.d(t) - dr.d(s.gantry[1])) : null);
    const v = dr.v(t); P.w.userData.turn(0.04 * Math.sin(t * 0.9) + 0.02 * Math.sin(t * 2.3) * Math.min(1, v / 20)); const wp_ = s.wipe ? s.wipe(t) : 0; P.l.userData.turn(wp_); P.r.userData.turn(wp_);
    P.g.userData.turn(s.pedal ? s.pedal(t) : 0.08 * Math.min(1, v / 25)); knob(s.knob ? s.knob(t) : 0);
    AIR.forEach(a => (a.visible = false)); SPR.forEach(a => (a.visible = false)); RINGS.forEach(a => (a.visible = false)); FLUID.userData.set(s.fluid ? s.fluid(t) : 0, wp_, wp_, t);
    if (s.air) { const k = s.air(t); AIR.forEach((a, i) => { a.lookAt(HEADW ? HEADW : Cb(-0.37, 1.0, 0.1)); a.userData.set(t + i * 0.3, k); }); }
    if (s.spray) { const k = s.spray(t); SPR.forEach((a, i) => a.userData.set(t + i * 0.37, k)); }
    if (s.rings) { const k = s.rings(t); RINGS.forEach((a, i) => a.userData.set(t + i * 0.2, k)); }
    if (s.touch) s.touch(t); else touch(t, 'nav'); if (s.cluster) s.cluster(t); else cluster(t, v * 2.237); };
  let HEADW = null;
  const drive = CR.drive, DR_FAST = drive([[0, 31]]);
  // ---------------------------------------------------------------- basement
  BAS.userData.update = (t, s) => { if (s.tv) s.tv(t); else tv('tr' + r15(t), (x, w, h) => CR.drawTrack(x, w, h, { t, speed: 72 }));
    RADIO.draw('r' + (s.radio ? Math.round(s.radio(t) * 4) : 0) + Math.floor(t * 4), (x, w, h) => CR.drawRadioUnit(x, w, h, { hack: s.radio ? s.radio(t) : 0, t }));
    glows(BAS, /glowstring/).forEach(c => c.traverse(q => { if (q.isMesh) q.material.color.set('#fff0c4').multiplyScalar(2.2 + 0.3 * Math.sin(t * 3)); })); SHAFT.visible = true; MOTES.visible = true; MOTES.userData.set(t, BEAM0, BEAMD, 3.0, 0.22, cam); };
  const BEAM0 = V(-1.8, 1.96, -4.6), BEAMD = V(0.187, -0.636, 0.748).normalize();
  const SHAFT = CR.shaft(THREE, 3.05, 0.34, 0.6, { k: 0.13 }); SHAFT.position.set(-1.8, 1.96, -4.55); SHAFT.quaternion.setFromUnitVectors(V(0, -1, 0), V(0.187, -0.636, 0.748).normalize()); BAS.add(SHAFT);
  const MOTES = CR.motes(THREE, 70); BAS.add(MOTES); BAS.userData.skipTone.push(SHAFT, MOTES);
  // ---------------------------------------------------------------- cast
  const RICH = X.RICH, mkC = (s) => X.addCast(makeSticky(THREE, { rich: RICH, ...s }));
  const DRV = mkC({ seed: 501, costume: { base: '#7fa8e0', collar: '#6a94d0', trousers: '#2a3048' }, sleeve: '#7fa8e0', legC: '#2a3048', hat: 'none', hair: '#4a2e1c', hairStyle: 'side', brows: 'thick', stubble: true });
  const BRD = mkC({ seed: 502, costume: { base: '#2f9a5a', collar: '#24804a', patch: '#24804a', trousers: '#3a3a4a' }, sleeve: '#2f9a5a', legC: '#3a3a4a', hat: 'none', hair: '#6a3a1e', hairStyle: 'side', beard: '#6a3a1e', brows: 'thick' });
  const GLS = mkC({ seed: 503, costume: { base: '#3a6ad8', collar: '#2a52b0', buttons: '#ffd23a', trousers: '#4a4038' }, sleeve: '#3a6ad8', legC: '#4a4038', hat: 'none', hair: '#2a1a14', hairStyle: 'bowl', glasses: true });
  const SC = 0.72; DRV.root.scale.setScalar(SC);   // the cabin is a real car and the cast has big heads: the driver sits at 0.72 so he fits under the roof
  DRV.setTalk(talk('driver')); BRD.setTalk(talk('hacker'));
  const TIE = CR.tie(THREE, { len: 0.2 }); DRV.body.add(TIE); TIE.position.set(0, 1.33, 0.17); TIE.scale.setScalar(0.85);
  // ---------------------------------------------------------------- props
  const prop = (o, cls) => { o.userData.cls = cls; return X.addProp(o); };
  const PH = prop(phone(THREE, { w: 360 }), 'metal'); PH.traverse(o => { o.userData.noCheck = true; });
  const LAPS = [0, 1].map(i => prop(CY.laptop(THREE, { w: 0.34, px: 512, color: i ? '#3a404c' : '#c8ccd4', tilt: 0.35 }), 'metal'));
  LAPS.forEach(l => l.traverse(o => { o.userData.noCheck = true; }));
  const SHOE = prop(CR.shoe(THREE), 'cloth'); SHOE.traverse(o => { o.userData.noCheck = true; });
  const CHER = prop(WB.card(THREE, { w: 0.3, h: 0.2, px: 512, back: '#2fb05a' }), 'paper'), CREK = prop(WB.card(THREE, { w: 0.3, h: 0.2, px: 512, back: '#e0362a' }), 'paper');
  CHER.userData.draw((x, w, h) => CS.drawWord(x, w, h, 'HEROES', '#2fb05a'), 'h'); CREK.userData.draw((x, w, h) => { CS.drawWord(x, w, h, 'TOO RECKLESS', '#e0362a'); }, 'r');
  [CHER, CREK].forEach(c => c.traverse(o => { o.userData.noCheck = true; }));
  const PB = plate(PLT, [0, 1.6, 0], [0, 0, 1], 2.4, 4.27, 1080);
  // ---------------------------------------------------------------- helpers
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
  const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
  const face = (p, off = 0) => X.yawTo(p, cam.position) + off;
  const rx = (t0, list, step = 0.38) => list.map((e, i) => [t0 + i * step, e]);
  const inHand = (m, c, s, rot = [0, 0, 0], sc = 1, off = [0, 0, 0]) => { m.visible = true; m.position.copy(c.handWorld(s, V(0, 0, 0))).add(V(...off)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateX(rot[0]); m.rotateY(rot[1]); m.rotateZ(rot[2]); m.scale.setScalar(sc); };
  // both hands to world targets (null = leave that hand at its pose value); a few passes of the pose's own hand targets
  const reach2 = (c, WL, WR, placeFn, hl0, hr0) => { let hl = [...hl0], hr = [...hr0]; const q = new THREE.Quaternion(), s = c.root.scale.x;
    for (let i = 0; i < 5; i++) { placeFn(hl, hr); c.root.getWorldQuaternion(q); q.invert();
      if (WL) { const e = WL.clone().sub(c.handWorld('l', V(0, 0, 0))).applyQuaternion(q).divideScalar(s); hl = [hl[0] + e.x / 0.8, hl[1] + e.y, hl[2] + e.z / 0.55]; }
      if (WR) { const e = WR.clone().sub(c.handWorld('r', V(0, 0, 0))).applyQuaternion(q).divideScalar(s); hr = [hr[0] + e.x / 0.8, hr[1] + e.y, hr[2] + e.z / 0.55]; } }
    placeFn(hl, hr); return [hl, hr]; };
  // the driver in his seat: hips on hip_driver, facing the nose; o.wl / o.wr world targets for the hands (default the wheel grips), o.hl / o.hr pose values instead
  const DRY = Math.PI / 2;
  const drv = (t, ex, o = {}) => { const p = Cb(-0.37, 0, 0.1 + (o.dz ?? 0)); const k2 = o.k2cam ?? 0.55;
    const placeD = (hl, hr) => { pl(DRV, p, DRY + (o.ry ?? 0), 'sit', ex, t, { seat: 0.52, edge: 0.2, tuck: true, k2cam: k2, still: o.still ?? true, hl, hr }); DRV.body.rotation.x += o.lean ?? 0.1; DRV.body.rotation.z += o.roll ?? 0; DRV.head.rotation.z += o.hz ?? 0; DRV.head.rotation.x += o.hx ?? 0;
      if (o.shiver) { DRV.body.position.x += 0.012 * Math.sin(t * 17) * o.shiver; DRV.head.rotation.z += 0.04 * Math.sin(t * 15) * o.shiver; } DRV.root.updateMatrixWorld(true); };
    const WL = o.hl ? null : (o.wl === undefined ? grip('l') : o.wl), WR = o.hr ? null : (o.wr === undefined ? grip('r') : o.wr);
    reach2(DRV, WL, WR, placeD, o.hl || [-0.22, 1.05, 0.55], o.hr || [0.22, 1.05, 0.55]);
    TIE.userData.flap(t, o.tie ?? 0.05 * Math.sin(t * 1.3)); HEADW = DRV.head.getWorldPosition(V(0, 0, 0)); };
  // cameras: cabin coords (p, look) -> a hold() base; road coords likewise
  const camC = (p, l, fov = 60) => ({ oy: 0, ...X.fromCam(CAB, { p: V(...p), l: V(...l) }, fov) }), camR = (p, l, fov = 40) => X.fromCam(HW, { p: V(...p), l: V(...l) }, fov), camB = (p, l, fov = 38) => X.fromCam(BAS, { p: V(...p), l: V(...l) }, fov);
  // the hackers on the sofa: hips on seat_L / seat_R, laptops on their laps (o.lap false = no laptop)
  const SEATS = { BRD: [-0.47, -3.08], GLS: [0.47, -3.08] };
  const lapAt = (who) => { const [x, z] = SEATS[who]; return B(x, 0.66, z + 0.36); };
  const type = (t, y = 0.74, z = 0.5, w = 0.15, ph = 0) => ({ hl: [-w + 0.02 * Math.sin(t * 23 + ph), y + 0.03 * Math.max(0, Math.sin(t * 19 + ph)), z], hr: [w + 0.02 * Math.sin(t * 21 + 1 + ph), y + 0.03 * Math.max(0, Math.sin(t * 17 + 2 + ph)), z] });
  const sofa = (c, who, t, ex, o = {}) => { const [x, z] = SEATS[who], p = B(x, 0, z); pl(c, p, face(p, o.off ?? 0) * (o.k ?? 0.35), 'sit', ex, t, { seat: 0.52, edge: 0.14, k2cam: o.k2cam ?? 0.8, still: true, ...(o.h || type(t, 0.74, 0.5, 0.15, who === 'GLS' ? 1.3 : 0)) });
    if (o.lean) { c.body.rotation.x += o.lean; } if (o.hz) c.head.rotation.z += o.hz; c.root.updateMatrixWorld(true);
    if (o.lap !== false) { const L = LAPS[who === 'BRD' ? 0 : 1]; L.visible = true; L.position.copy(lapAt(who)); L.rotation.set(0, Math.PI, 0); L.scale.setScalar(1); if (o.scr) L.userData.draw(o.scr[1], o.scr[0]); } };
  const LAPCAM = (() => { const L = LAPS[0]; L.position.copy(lapAt('BRD')); L.rotation.set(0, Math.PI, 0); L.scale.setScalar(1); L.updateMatrixWorld(true); return { c: L.userData.scr.getWorldPosition(V(0, 0, 0)), n: L.userData.scr.getWorldDirection(V(0, 0, 0)) }; })();
  const lapScr = (who, key, fn) => LAPS[who === 'BRD' ? 0 : 1].userData.draw(fn, key);
  Object.assign(X, { Cb, R, B, CAB, HW, BAS });
  X.chipFn = null; X.labelAt = { 4: 'cut', 8: 'one' };

  // ================================================================ 0 hook: at the wheel, the screen flips to two grinning faces and the car dies; the hackers hit ENTER; the car slows among trucks
  { const a = 0, flip = 0.3, b = 1.55, c = 3.05, en1 = 1.78, en2 = 1.98;
    const DRH = drive([[0, 24], [0.35, 24], [1.55, 17]]);
    shot(a, 'cabin', hold(a, camC([0.34, 1.18, 0.48], [-0.15, 0.93, -0.16], 68), [{ T: flip + 0.15, f: 8, w: camC([0.33, 1.18, 0.45], [-0.15, 0.93, -0.16], 66).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const sh = k01(flip, flip + 0.15, t); drv(t, [[0, 'happy'], [flip + 0.05, 'surprised'], [flip + 0.35, 'shock'], [flip + 0.7, 'panic'], [flip + 1.05, 'shock']], { k2cam: 0.85, ry: -0.2 - 0.35 * sh, roll: -0.1 - 0.12 * sh, hx: -0.05 * sh, lean: 0.1 - 0.08 * sh, tie: 0.1 }); }, S_('road', { live: 0, mode: 'in', dr: DRH, focusOn: DRV, dofType: 'ms', lightAt: Cb(-0.2, 1.0, -0.1), half: 2.2, arc: 0.3,
      touch: (t) => t < flip ? touch(t, 'nav') : touch(t, 'faces', k01(flip, flip + 0.45, t)), cluster: (t) => cluster(t, DRH.v(t) * 2.237, k01(flip + 0.1, flip + 0.2, t)) }));
    fx(flip + 0.02, 'impact', () => Cb(0.0, 0.92, -0.45), 0.5);
    shot(b, 'base', hold(b, camB([0, 1.25, 0.4], [0, 1.08, -3.5], 46), [{ T: en1 - 0.05, f: 8, w: camB([0, 1.25, 0.1], [0, 1.08, -3.5], 46).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const j1 = k01(en1 - 0.18, en1, t) - k01(en1 + 0.05, en1 + 0.3, t), j2 = k01(en2 - 0.18, en2, t) - k01(en2 + 0.05, en2 + 0.3, t);
      sofa(BRD, 'BRD', t, [[0, 'scheme'], [en1 - 0.2, 'focus'], [en1 + 0.05, 'grin'], [en1 + 0.45, 'laugh'], [en1 + 0.85, 'grin']], { off: 0.1, h: { hl: [-0.15, 0.74, 0.5], hr: [0.18, lerp(1.05, 0.74, j1), lerp(0.42, 0.52, j1)] } });
      sofa(GLS, 'GLS', t, [[0, 'focus'], [en2 - 0.1, 'scheme'], [en2 + 0.1, 'grin'], [en2 + 0.5, 'laugh']], { off: -0.1, h: { hl: [lerp(-0.18, -0.1, j2), lerp(1.05, 0.74, j2), lerp(0.42, 0.52, j2)], hr: [0.15, 0.74, 0.5] } }); }, S_('base', { xf: true, focusOn: BRD, dofType: 'ms', lightAt: B(0, 1, -3.2),
      tv: (t) => tv('h' + r15(t) + (t > en2 ? 'o' : ''), (x, w, h) => CR.drawTrack(x, w, h, { t, speed: t > en2 ? lerp(70, 40, k01(en2, c, t)) : 70, off: t > en2 })) }));
    fx(en1 + 0.02, 'sparkle', () => B(-0.3, 0.85, -2.9), 0.5);
    const DR2 = drive([[c, 15], [4.75, 7]]);
    shot(c, 'road', hold(c, camR([8.5, 0.42, 11.15], [0, 0.95, 8.9], 40), [{ T: T(0, 'miles') - 0.1, f: 20, w: camR([7.6, 0.42, 11.1], [0, 0.95, 8.9], 40).w }], { push: 0.0015, type: 'fs' }), (u, t) => {}, S_('road', { xf: true, mode: 'out', dr: DR2, d0: 20, focusAt: () => R(0, 1, 9.6), dofType: 'fs', lightAt: R(0, 1, 8), half: 14, arc: 0.5,
      traffic: [{ k: 'semi', i: 0, lane: 1, x0: -40, v: 24, t0: c }, { k: 'box', i: 0, lane: 1, x0: -95, v: 22, t0: c }, { k: 'semi', i: 1, lane: 0, x0: -20, v: 27, t0: c }] })); }

  // ================================================================ 1 stakes: still inside it; a trailer slides past his window; then from the road, a semi roars past the crawling car
  { const a = T(1, 'And') - 0.06, tr = T(1, 'trucks'), b = tr - 0.66;
    const DRS = drive([[0, 4]]);
    shot(a, 'cabin', hold(a, camC([0.4, 1.08, 0.34], [-0.36, 0.98, 0.02], 70), [{ T: T(1, 'inside') - 0.05, f: 10, w: camC([0.38, 1.08, 0.3], [-0.36, 0.98, 0.02], 66).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const pass = T(1, 'inside') + 0.1, lk = ease(pass, pass + 0.4, t) * (1 - ease(pass + 1.1, pass + 1.5, t));
      drv(t, rx(a, ['worried', 'shock', 'worried', 'panic', 'shock', 'worried'], 0.36), { k2cam: lerp(0.7, 0.35, lk), ry: 0.35 * lk, hz: 0.06 * Math.sin(t * 5), tie: 0.1 }); }, S_('road', { live: 0, mode: 'in', dr: DRS, d0: 7, focusOn: DRV, dofType: 'ms', lightAt: Cb(-0.2, 1.0, 0), half: 2.2, arc: 0.3,
      traffic: [{ k: 'semi', i: 0, lane: 1, x0: -37, v: 26, t0: a }, { k: 'box', i: 0, lane: 1, x0: -90, v: 23, t0: a }], touch: (t) => touch(t, 'faces', 1), cluster: (t) => cluster(t, 9, 1) }));
    shot(b, 'road', hold(b, camR([-6.5, 0.34, 7.75], [3, 1.05, 8.9], 44), [{ T: tr, f: 10, w: camR([-6.0, 0.34, 7.75], [3, 1.1, 8.9], 40).w }], { push: 0.0015, type: 'fs' }), (u, t) => {}, S_('road', { mode: 'out', dr: DRS, d0: 30, focusAt: () => R(0, 1, 9.6), dofType: 'fs', lightAt: R(0, 1, 8), half: 14, arc: 0.4,
      traffic: [{ k: 'semi', i: 1, z: 5.55, x0: -24, v: 27, t0: b }, { k: 'semi', i: 2, z: 2.4, x0: -70, v: 28, t0: b }] }));
    fx(tr + 0.35, 'dust', () => R(-2, 0.3, 7.2), 0.6); }

  // ================================================================ 2 setting: (before) cheerful at 70; the hackers on their sofa; on the phone with them; "don't panic!"
  { const a = T(2, 'The') - 0.08, ag = T(2, 'agreed'), b = T(2, 'while') - 0.37, ha = T(2, 'hackers'), at_ = T(2, 'attacked'), c = T(2, 'But') - 0.1, te = T(2, 'tell'), d = T(2, 'Remember') - 0.13, pn = T(2, 'panic');
    shot(a, 'cabin', hold(a, camC([-0.3, 1.9, -2.3], [-0.37, 1.04, 0.08], 24), [{ T: ag - 0.1, f: 12, w: camC([-0.31, 1.85, -2.15], [-0.37, 1.04, 0.08], 24).w }], { push: 0.0015, type: 'ms' }), (u, t) => {
      const th = k01(ag - 0.1, ag + 0.15, t) * (1 - k01(ag + 0.9, ag + 1.1, t)), tg = k01(T(2, 'reporter'), T(2, 'reporter') + 0.2, t) * (1 - k01(T(2, 'reporter') + 0.6, T(2, 'reporter') + 0.8, t));
      drv(t, [[0, 'happy'], [a + 0.4, 'grin'], [T(2, 'reporter'), 'smug'], [ag - 0.15, 'worried'], [ag + 0.2, 'grin'], [ag + 0.7, 'happy']], { k2cam: 0.7, still: false,
        wr: th > 0 ? Cb(-0.15, lerp(0.9, 1.1, th), -0.2) : tg > 0 ? Cb(-0.36, lerp(0.9, 1.07, tg), -0.02) : undefined, hz: 0.05 * Math.sin(t * 2.2) }); }, S_('road', { live: 0, xf: true, mode: 'in', dr: DR_FAST, d0: 100, focusOn: DRV, dofType: 'ms', lightAt: Cb(-0.2, 1.0, -0.3), half: 2.6, arc: 0.4,
      traffic: [{ k: 'semi', i: 0, lane: 1, x0: 30, v: 26, t0: a }, { k: 'box', i: 0, lane: 0, x0: 70, v: 27, t0: a }] }));
    fx(ag + 0.05, 'sparkle', () => Cb(-0.1, 1.15, -0.25), 0.5);
    shot(b, 'base', hold(b, camB([0.6, 1.3, 0.6], [0, 1.08, -3.5], 48), [{ T: ha - 0.05, f: 10, w: camB([0.5, 1.28, 0.2], [0, 1.08, -3.5], 48).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const kn = k01(at_ - 0.1, at_ + 0.1, t) * (1 - k01(at_ + 0.6, at_ + 0.8, t)), wv = k01(ha, ha + 0.2, t) * (1 - k01(ha + 0.8, ha + 1.0, t));
      sofa(BRD, 'BRD', t, rx(b, ['focus', 'scheme', 'grin', 'smug', 'grin', 'scheme'], 0.4), { off: 0.1, h: kn > 0 ? { hl: [-0.08, lerp(0.74, 1.05, kn), 0.45], hr: [0.08, lerp(0.74, 1.05, kn), 0.45] } : undefined });
      sofa(GLS, 'GLS', t, rx(b + 0.2, ['focus', 'happy', 'grin', 'focus', 'smug'], 0.45), { off: -0.1, h: wv > 0 ? { hl: [-0.15, 0.74, 0.5], hr: [0.42 + 0.05 * Math.sin(t * 12), lerp(0.8, 1.55, wv), 0.3] } : undefined }); }, S_('base', { xf: true, focusOn: BRD, dofType: 'ms', lightAt: B(0, 1, -3.2) }));
    fx(at_ + 0.05, 'sparkle', () => B(-0.45, 1.1, -3.0), 0.5);
    shot(c, 'cabin', hold(c, camC([0.35, 1.18, 0.49], [-0.2, 0.94, -0.14], 68), [{ T: te - 0.05, f: 10, w: camC([0.34, 1.18, 0.47], [-0.2, 0.94, -0.14], 65).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const sh = k01(te - 0.1, te + 0.15, t) * (1 - k01(T(2, 'do') - 0.1, T(2, 'do') + 0.15, t));
      drv(t, [[0, 'kind'], [c + 0.35, 'sceptical'], [te, 'worried'], [te + 0.4, 'sceptical'], [te + 0.8, 'worried'], [T(2, 'do'), 'sad']], { k2cam: 0.85, ry: -0.5 - 0.1 * sh, roll: -0.2, hz: 0.1 * sh,
        hl: sh > 0 ? [-0.36, lerp(1.0, 1.2, sh), 0.42] : null, hr: sh > 0 ? [0.36, lerp(1.0, 1.2, sh), 0.42] : null }); }, S_('road', { live: 0, xf: true, mode: 'in', dr: DR_FAST, d0: 160, focusOn: DRV, dofType: 'ms', lightAt: Cb(-0.2, 1.0, -0.1), half: 2.2, arc: 0.3,
      touch: (t) => touch(t - c + 14, 'call'), traffic: [{ k: 'box', i: 1, lane: 1, x0: 10, v: 26, t0: c }] }));
    // his own line, on speaker, trying not to laugh; his friend snorts behind his hand
    shot(d, 'base', hold(d, camB([0.05, 1.32, -0.95], [-0.22, 1.22, -3.45], 44), [{ T: T(2, 'matter') - 0.05, f: 8, w: camB([0.0, 1.32, -1.25], [-0.25, 1.22, -3.45], 44).w }], { push: 0.0025, type: 'cu' }), (u, t) => {
      const up = ease(d, d + 0.25, t); sofa(BRD, 'BRD', t, [[0, 'grin'], [d + 0.3, 'kind'], [T(2, 'what', 2) - 0.05, 'scheme'], [T(2, 'happens'), 'grin'], [pn - 0.05, 'laugh'], [pn + 0.35, 'grin']], { off: 0.05, k2cam: 0.9, lap: false, h: { hl: [-0.2, 0.8, 0.45], hr: [0.12, lerp(0.8, 1.28, up), lerp(0.45, 0.42, up)] }, hz: 0.04 * Math.sin(t * 5) });
      inHand(PH, BRD, 'r', [-1.0, 0, 0.25], 1.3, [0, 0.03, 0.03]); PH.userData.draw((x, w, h) => CS.drawCall(x, w, h, { name: 'DRIVER', t: 60 + t }), 'c' + Math.floor(t));
      sofa(GLS, 'GLS', t, rx(d, ['grin', 'laugh', 'grin', 'laugh', 'happy', 'laugh'], 0.36), { off: -0.2, lap: false, h: { hl: [-0.06, 1.42 + 0.02 * Math.sin(t * 14), 0.36], hr: [0.2, 0.8, 0.45] }, hz: 0.06 * Math.sin(t * 9) }); }, S_('base', { xf: true, focusOn: BRD, dofType: 'cu', lightAt: B(-0.4, 1.1, -3.2), arc: 0.6 }));
    fx(pn + 0.05, 'sparkle', () => B(-0.15, 1.6, -3.2), 0.45); }

  // ================================================================ 3 trick (THE TEST): freezing air; radio at full volume ("I can't turn it down!"); wipers and washer fluid; the faces on the screen
  { const a = T(3, 'First') - 0.13, bl = T(3, 'blasted'), b = T(3, 'radio') - 0.17, fv = T(3, 'full'), c = T(3, 'Hey') - 0.16, d = T(3, 'Then') - 0.08, wi = T(3, 'wipers'), sq = T(3, 'squirting'), e = T(3, 'and', 2) - 0.2, gr = T(3, 'grinning');
    const wipe = (t) => t < wi ? 0 : 0.875 * (1 - Math.cos(Math.PI * 2 * (t - wi) / 1.25));
    const fluid = (t) => clamp(k01(sq + 0.1, sq + 0.6, t) * (1 - 0.35 * k01(sq + 1.5, sq + 3.5, t)));
    const vol = (t) => ease(b + 0.1, fv + 0.15, t);
    const common = { live: 0, mode: 'in', dr: DR_FAST, focusOn: DRV, half: 2.2 };
    shot(a, 'cabin', hold(a, camC([0.36, 1.16, 0.5], [-0.2, 0.92, -0.2], 66), [{ T: bl - 0.05, f: 10, w: camC([0.34, 1.15, 0.44], [-0.2, 0.92, -0.2], 63).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const k = k01(bl - 0.1, bl + 0.15, t); drv(t, [[0, 'neutral'], [bl, 'surprised'], [bl + 0.35, 'shock'], [bl + 0.7, 'pain'], [bl + 1.05, 'worried'], [bl + 1.4, 'pain']], { k2cam: 0.85, ry: -0.5, roll: -0.2, shiver: k, tie: 0.9 * k, hx: -0.06 * k,
        hl: k > 0 ? [-0.3, 1.15, 0.34] : null, hr: k > 0 ? [0.3, 1.15, 0.34] : null, lean: 0.1 - 0.12 * k }); if (k > 0) { DRV.body.rotation.y += 0; } }, S_('road', { ...common, xf: true, d0: 240, dofType: 'ms', lightAt: Cb(-0.2, 1.0, -0.1), arc: 0.3, air: (t) => k01(bl - 0.2, bl + 0.1, t) }));
    fx(bl + 0.5, 'steam', () => Cb(-0.3, 1.05, -0.15), 0.4);
    // the radio: volume bars climb to MAX, rings from the door speakers
    shot(b, 'cabin', hold(b, camC([-0.14, 0.98, -0.12], [-0.04, 0.8, -0.5], 50), [{ T: fv - 0.05, f: 8, w: camC([-0.12, 0.95, -0.2], [-0.05, 0.8, -0.5], 50).w }], { push: 0.0015, type: 'insert' }), (u, t) => {
      drv(t, 'shock', { k2cam: 0.3 }); }, S_('road', { ...common, d0: 330, dofType: 'insert', focusAt: () => Cb(-0.05, 0.82, -0.47), lightAt: Cb(0, 0.9, -0.4), arc: 0.3, air: () => 0.6, rings: (t) => vol(t), knob: (t) => 3 * vol(t),
      touch: (t) => touch(t, 'radio', vol(t)) }));
    fx(fv + 0.1, 'impact', () => Cb(-0.05, 0.86, -0.42), 0.4);
    // his own line: jabbing the knob, shouting over the music
    shot(c, 'cabin', hold(c, camC([0.36, 1.16, 0.5], [-0.2, 0.88, -0.22], 66), [{ T: T(3, 'turn') - 0.05, f: 8, w: camC([0.34, 1.15, 0.44], [-0.2, 0.88, -0.22], 63).w }], { push: 0.0025, type: 'ms' }), (u, t) => {
      const jab = Math.max(0, Math.sin((t - c) * 11)), kn = Cb(-0.137, 0.725, -0.44).add(V(0, 0, 0));
      drv(t, [[0, 'panic'], [T(3, 'Hey') + 0.25, 'angry'], [T(3, "can't") - 0.05, 'panic'], [T(3, 'turn') + 0.05, 'angry'], [T(3, 'down') - 0.05, 'panic'], [T(3, 'down') + 0.4, 'angry']], { k2cam: 0.85, ry: -0.5, roll: -0.2, shiver: 0.4, tie: 0.7,
        wr: Cb(-0.137 - 0.02 * jab, 0.725 + 0.03 * jab, -0.43 + 0.06 * jab), hz: 0.05 * Math.sin(t * 7) }); }, S_('road', { ...common, d0: 420, dofType: 'ms', lightAt: Cb(-0.2, 1.0, -0.1), arc: 0.3, air: () => 0.6, rings: () => 1, knob: (t) => 3 + 0.5 * Math.sin(t * 8),
      touch: (t) => touch(t, 'radio', 1) }));
    // the wipers and the washer fluid, from the bonnet
    shot(d, 'cabin', hold(d, camC([-0.28, 1.95, -2.3], [-0.36, 1.02, 0.08], 32), [{ T: sq - 0.05, f: 10, w: camC([-0.29, 1.9, -2.15], [-0.36, 1.02, 0.08], 30).w }], { push: 0.0015, type: 'ms' }), (u, t) => {
      const duck = k01(sq + 0.1, sq + 0.3, t) * (1 - k01(sq + 1.2, sq + 1.5, t));
      drv(t, [[0, 'worried'], [wi, 'surprised'], [wi + 0.4, 'shock'], [sq + 0.1, 'panic'], [sq + 0.5, 'shock'], [sq + 0.9, 'angry'], [sq + 1.3, 'worried'], [sq + 1.7, 'shock']], { k2cam: 0.7, lean: 0.1 - 0.12 * duck, hx: -0.05 * duck, shiver: 0.3, tie: 0.5 }); }, S_('road', { ...common, d0: 520, dofType: 'ms', lightAt: Cb(-0.2, 1.0, -0.3), half: 2.8, arc: 0.3, wipe, fluid, spray: (t) => k01(sq - 0.05, sq + 0.05, t) * (1 - k01(sq + 1.1, sq + 1.3, t)), touch: (t) => touch(t, 'radio', 1),
      traffic: [{ k: 'semi', i: 2, lane: 1, x0: 60, v: 27, t0: d }] }));
    // THUMBNAIL SHOT (28.9-30.6 s): his panicked face beside the touchscreen with the two grinning faces, held
    const pop = gr - 0.02;
    X.THUMB = e + 2.55;
    shot(e, 'cabin', hold(e, camC([0.33, 1.2, 0.5], [-0.11, 0.92, -0.2], 68), [{ T: pop + 0.05, f: 9, w: camC([0.33, 1.2, 0.48], [-0.11, 0.92, -0.2], 64).w }], { push: 0.0006, type: 'ms' }), (u, t) => {
      drv(t, [[0, 'worried'], [pop + 0.08, 'surprised'], [pop + 0.4, 'shock'], [pop + 0.75, 'panic'], [pop + 1.1, 'shock'], [pop + 1.45, 'panic']], { k2cam: 0.9, tie: 0.35, lean: 0.06, hz: -0.03, ry: -0.6, roll: -0.26, dz: -0.08,
        hl: t > pop + 0.6 ? [-0.3, 1.85, 0.12] : null, hr: t > pop + 0.6 ? [0.3, 1.85, 0.12] : null }); }, S_('road', { ...common, d0: 640, dofType: 'ms', lightAt: Cb(-0.2, 1.0, -0.1), arc: 0.08, live: 0, wipe, fluid, touch: (t) => t < pop ? touch(t, 'radio', 1) : touch(t, 'faces', k01(pop, pop + 0.5, t)) }));
    fx(pop + 0.05, 'impact', () => Cb(0.05, 0.93, -0.45), 0.45); }

  // ================================================================ 4 cut (NO POWER): mid-highway, power to the wheels cut; the pedal does nothing; a crawl beside the barrier; "Make it go!"
  { const a = T(4, 'Then') - 0.06, cu = T(4, 'cut'), b = T(4, 'they') - 0.0, pr = T(4, 'pressed'), c = T(4, 'He') - 0.02, d = T(4, 'happened') - 0.1, e = T(4, 'Guys') - 0.12, fu = T(4, 'funny'), go = T(4, 'go');
    const DRC = drive([[0, 31], [cu + 0.1, 31], [cu + 3.5, 12], [cu + 6.5, 3], [99, 3]]);
    const wipe = () => 0;
    shot(a, 'road', hold(a, camR([-8.5, 0.42, 7.9], [6, 1.0, 9.1], 40), [{ T: T(4, 'highway') - 0.05, f: 20, w: camR([-7.5, 0.42, 7.9], [6, 1.0, 9.1], 38).w }], { push: 0.0015, type: 'fs' }), (u, t) => {}, S_('road', { xf: true, mode: 'out', dr: DRC, d0: 900, focusAt: () => R(0, 1, 9.6), dofType: 'fs', lightAt: R(0, 1, 8), half: 14, arc: 0.5, over: [120, a], gantry: [-30, a],
      traffic: [{ k: 'box', i: 0, lane: 1, x0: 40, v: 25, t0: a }, { k: 'semi', i: 0, lane: 0, x0: 70, v: 29, t0: a }] }));
    shot(b, 'cabinRed', hold(b, camC([-0.2, 1.0, -0.1], [-0.03, 0.84, -0.48], 46), [{ T: cu + 0.05, f: 7, w: camC([-0.17, 0.97, -0.18], [-0.03, 0.84, -0.48], 46).w }], { push: 0.0015, type: 'insert' }), (u, t) => {
      drv(t, 'shock', { k2cam: 0.2 }); DRV.root.visible = false; }, S_('road', { live: 0, mode: 'in', dr: DRC, d0: 900, dofType: 'insert', focusAt: () => Cb(-0.03, 0.85, -0.47), lightAt: Cb(0, 0.9, -0.4), half: 2.2, arc: 0.3, touch: (t) => { const sp = DRC.v(t) * 2.237, wn = k01(cu, cu + 0.12, t); TOUCH.draw('w' + Math.round(sp) + '|' + Math.round(wn * 10) + '|' + (wn > 0 ? Math.floor(t * 4) : ''), (x, w, h) => CR.drawCluster(x, w, h, { speed: sp, warn: wn, t })); }, cluster: (t) => cluster(t, DRC.v(t) * 2.237, k01(cu, cu + 0.12, t)) }));
    fx(cu + 0.05, 'impact', () => Cb(-0.03, 0.9, -0.45), 0.4);
    // footwell: his shoe stamps the pedal, again and again; nothing
    shot(c, 'cabinLow', hold(c, camC([-0.62, 0.32, -0.3], [-0.25, 0.12, -0.62], 52), [{ T: T(4, 'nothing') - 0.05, f: 8, w: camC([-0.58, 0.31, -0.35], [-0.25, 0.12, -0.62], 50).w }], { push: 0.0015, type: 'insert' }), (u, t) => {
      const pm = Math.max(0, Math.sin((t - pr + 0.05) * 9)) * k01(pr - 0.1, pr, t); drv(t, 'panic', { k2cam: 0.3 }); DRV.root.visible = false;
      SHOE.visible = true; SHOE.position.copy(Cb(-0.25, 0.1 + 0.05 * (1 - pm) - 0.03 * pm, -0.48 - 0.05 * pm)); SHOE.quaternion.copy(CAB.getWorldQuaternion(new THREE.Quaternion())); SHOE.rotateY(Math.PI); SHOE.rotateX(0.5 - 0.35 * pm); SHOE.scale.setScalar(1); }, S_('road', { live: 0, mode: 'in', dr: DRC, d0: 900, dofType: 'insert', focusAt: () => Cb(-0.25, 0.15, -0.68), lightAt: Cb(-0.3, 0.3, -0.6), half: 1.6, arc: 0.3,
      pedal: (t) => 0.3 * Math.max(0, Math.sin((t - pr + 0.05) * 9)) * k01(pr - 0.1, pr, t), touch: (t) => touch(t, 'faces', 1), cluster: (t) => cluster(t, DRC.v(t) * 2.237, 1) }));
    // outside: crawling beside the barrier, nowhere to go, trucks close
    shot(d, 'road', hold(d, camR([7.2, 0.4, 11.05], [0, 0.95, 9.3], 42), [{ T: T(4, 'crawl') - 0.05, f: 14, w: camR([6.4, 0.4, 11.05], [0, 0.95, 9.3], 40).w }, { T: T(4, 'nowhere'), f: 20, w: camR([5.8, 0.4, 11.05], [0, 1.0, 9.0], 40).w }], { push: 0.0015, type: 'fs' }), (u, t) => {}, S_('road', { mode: 'out', dr: DRC, d0: 900, focusAt: () => R(0, 1, 9.6), dofType: 'fs', lightAt: R(0, 1, 8), half: 14, arc: 0.4,
      traffic: [{ k: 'semi', i: 1, z: 5.7, x0: -28, v: 25, t0: d }, { k: 'box', i: 1, lane: 1, x0: -85, v: 24, t0: d }, { k: 'semi', i: 2, lane: 0, x0: -40, v: 28, t0: d }] }));
    fx(T(4, 'over') + 0.1, 'dust', () => R(3.5, 0.2, 7.0), 0.55);
    // his own line: begging the screen
    shot(e, 'cabinRed', hold(e, camC([0.33, 1.18, 0.47], [-0.2, 0.94, -0.14], 68), [{ T: T(4, 'Make') - 0.05, f: 8, w: camC([0.33, 1.18, 0.45], [-0.2, 0.94, -0.14], 64).w }], { push: 0.0025, type: 'ms' }), (u, t) => {
      const beg = 0.5 + 0.5 * Math.sin((t - e) * 7);
      drv(t, [[0, 'panic'], [T(4, "it's") - 0.05, 'sad'], [fu - 0.05, 'panic'], [fu + 0.35, 'worried'], [T(4, 'Make') - 0.05, 'panic'], [go - 0.05, 'shock'], [go + 0.35, 'panic']], { k2cam: 0.85, ry: -0.5, roll: -0.2,
        hl: [-0.1, 1.42 + 0.06 * beg, 0.45], hr: [0.1, 1.42 + 0.06 * beg, 0.45], hz: 0.05 * Math.sin(t * 6), tie: 0.2 }); }, S_('road', { live: 0, mode: 'in', dr: DRC, d0: 900, focusOn: DRV, dofType: 'ms', lightAt: Cb(-0.2, 1.0, -0.1), half: 2.2, arc: 0.3, touch: (t) => touch(t, 'faces', 1), cluster: (t) => cluster(t, DRC.v(t) * 2.237, 1),
      traffic: [{ k: 'semi', i: 0, lane: 1, x0: -30, v: 24, t0: e }] })); }

  // ================================================================ 5 mystery: the hackers typing in the basement; one shrugs
  { const a = T(5, 'So') - 0.13, how = T(5, 'how');
    shot(a, 'base', hold(a, camB([-0.5, 1.28, 0.55], [0, 1.08, -3.5], 46), [{ T: T(5, 'racing') - 0.05, f: 14, w: camB([-0.45, 1.26, 0.15], [0, 1.08, -3.5], 46).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const sh = k01(how, how + 0.25, t) * (1 - k01(how + 1.4, how + 1.7, t));
      sofa(BRD, 'BRD', t, rx(a, ['focus', 'scheme', 'focus', 'smug', 'focus', 'scheme', 'focus', 'grin'], 0.42), { off: 0.1 });
      sofa(GLS, 'GLS', t, [[0, 'focus'], [how, 'smug'], [how + 0.4, 'grin'], [how + 0.8, 'smug'], [how + 1.6, 'focus']], { off: -0.1, h: sh > 0 ? { hl: [lerp(-0.15, -0.5, sh), lerp(0.74, 1.3, sh), 0.45], hr: [lerp(0.15, 0.5, sh), lerp(0.74, 1.3, sh), 0.45] } : undefined, hz: 0.12 * sh }); }, S_('base', { xf: true, focusOn: GLS, dofType: 'ms', lightAt: B(0, 1, -3.2),
      tv: (t) => tv('m' + r15(t), (x, w, h) => CR.drawTrack(x, w, h, { t, speed: 70, pos: 0.2 + 0.03 * (t - a), label: ['radio unit: OK', 'engine link: OK', 'brakes link: OK'] })) })); }

  // ================================================================ 6 see: the board (radio <-> phone mast; wires to engine and brakes); the bench radio; red everywhere
  { const a = T(6, 'You') - 0.09, sc = T(6, 'screen'), co = T(6, 'connected'), ma = T(6, 'maps'), b = T(6, 'But') - 0.08, wr = T(6, 'wired'), en = T(6, 'engine'), br = T(6, 'brakes'), c = T(6, 'so') - 0.06, ra = T(6, 'radio', 3), d = T(6, 'they', 1) - 0.09, ev = T(6, 'everything');
    const board = (key, fn) => { PLT.children.forEach(q => { q.visible = q === PB.m; }); PB.draw(key, fn); };
    const D_ = (t, o) => board('d' + r15(t) + JSON.stringify(o), (x, w, h) => { x.fillStyle = '#14244a'; x.fillRect(0, 0, w, h); x.save(); x.translate(0, h * 0.12); CR.drawDiagram(x, w, h * 0.76, { t, ...o }); x.restore(); });
    shot(a, 'board', hold(a, { oy: 0, tg: Pp(0, 1.6, 0), w: 2.34, yaw: 0, elev: 0, fov: 34 }, [{ T: co - 0.05, f: 14, w: 2.3, tg: Pp(0.1, 1.62, 0) }, { T: ma - 0.1, f: 14, w: 2.2, tg: Pp(0.25, 1.75, 0) }], { push: 0.0012, type: 'insert' }), (u, t) => {
      D_(t, { wave: k01(co - 0.1, co + 0.3, t), icons: k01(ma - 0.3, T(6, 'music') + 0.3, t) }); }, S_('plate', { live: 0, xf: true, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0) }));
    fx(co + 0.05, 'sparkle', () => Pp(0.3, 1.55, 0.05), 0.5);
    shot(b, 'board', hold(b, { oy: 0, tg: Pp(-0.1, 1.55, 0), w: 2.1, yaw: 0, elev: 0, fov: 34 }, [{ T: en - 0.08, f: 10, w: 1.95, tg: Pp(0.05, 1.5, 0) }, { T: br - 0.05, f: 10, w: 2.2, tg: Pp(-0.05, 1.5, 0) }], { push: 0.0012, type: 'insert' }), (u, t) => {
      D_(t, { wave: 1, wire: k01(wr - 0.1, br + 0.2, t) }); }, S_('plate', { live: 0, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0) }));
    // the bench: he clips a probe onto the car radio; its little screen turns into a grinning face
    shot(c, 'bench', hold(c, camB([-1.0, 1.45, -0.7], [-2.6, 1.3, -2.4], 48), [{ T: ra - 0.05, f: 8, w: camB([-1.12, 1.42, -0.85], [-2.62, 1.26, -2.38], 46).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const p = B(-2.32, 0, -2.62), k = ease(c + 0.1, ra - 0.2, t), pr = B(-2.9, 0.99, -2.15);
      const placeB = (hl, hr) => pl(BRD, p, face(p, 0.35), 'idle', [[0, 'focus'], [c + 0.5, 'scheme'], [ra - 0.05, 'surprised'], [ra + 0.3, 'grin'], [ra + 0.7, 'laugh']], t, { still: true, k2cam: 0.6, hl, hr });
      reach2(BRD, null, pr.clone().lerp(BRD.root.localToWorld(V(0.3, 1.0, 0.3)), 1 - k), placeB, [-0.25, 1.0, 0.3], [0.3, 1.0, 0.4]); }, S_('base', { xf: true, focusOn: BRD, dofType: 'ms', lightAt: B(-2.6, 1.1, -2.2), radio: (t) => k01(ra - 0.05, ra + 0.1, t) }));
    fx(ra + 0.05, 'sparkle', () => B(-2.9, 1.08, -2.05), 0.45);
    shot(d, 'board', hold(d, { oy: 0, tg: Pp(0, 1.6, 0), w: 2.2, yaw: 0, elev: 0, fov: 34 }, [{ T: ev - 0.05, f: 12, w: 2.45, tg: Pp(0, 1.6, 0) }], { push: 0.0012, type: 'insert' }), (u, t) => {
      D_(t, { wave: 1, wire: 1, hack: k01(d, ev + 0.6, t) }); }, S_('plate', { live: 0, xf: true, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0) })); }

  // ================================================================ 7 analogy: a house whose letterbox opens straight into the safe; a hand posts itself in and takes the cash
  { const a = T(7, "It's") - 0.11, lb = T(7, 'letterbox'), sf = T(7, 'safe');
    shot(a, 'board', hold(a, { oy: 0, tg: Pp(0, 1.6, 0), w: 2.34, yaw: 0, elev: 0, fov: 34 }, [{ T: lb - 0.08, f: 12, w: 2.0, tg: Pp(-0.1, 1.5, 0) }, { T: sf - 0.2, f: 14, w: 2.2, tg: Pp(0.05, 1.5, 0) }], { push: 0.0012, type: 'insert' }), (u, t) => {
      PLT.children.forEach(q => { q.visible = q === PB.m; }); const o = { open: k01(lb, lb + 0.35, t), hand: k01(T(7, 'straight') - 0.1, sf + 0.35, t), t };
      PB.draw('h' + r15(t), (x, w, h) => { x.fillStyle = '#9fd8ff'; x.fillRect(0, 0, w, h); x.save(); x.translate(0, h * 0.18); CR.drawHouse(x, w, h * 0.64, o); x.restore(); }); }, S_('plate', { live: 0, xf: true, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0) })); }

  // ================================================================ 8 payoff: years of work; the report to the car maker first; the story comes out; 1,400,000 cars called back
  { const a = T(8, 'The') - 0.11, ye = T(8, 'years'), b = T(8, 'and') - 0.27, sh = T(8, 'shared'), fi = T(8, 'first'), c = T(8, 'Days') - 0.13, ca = T(8, 'came'), d = T(8, 'the', 4) - 0.05, cb = T(8, 'called'), mi = T(8, 'million'), fx_ = T(8, 'fix');
    shot(a, 'base', hold(a, camB([1.35, 1.32, 0.3], [1.1, 1.25, -3.8], 50), [{ T: ye - 0.05, f: 12, w: camB([1.35, 1.32, 0.0], [1.15, 1.27, -3.8], 50).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const st = k01(ye + 0.2, ye + 0.5, t) * (1 - k01(ye + 0.9, ye + 1.1, t));
      sofa(BRD, 'BRD', t, rx(a, ['focus', 'sleepy', 'focus', 'bored', 'focus'], 0.42), { off: 0.1, hz: 0.05 * Math.sin(t * 1.5) });
      sofa(GLS, 'GLS', t, rx(a + 0.2, ['bored', 'sleepy', 'focus', 'sleepy', 'focus'], 0.42), { off: -0.1, h: st > 0 ? { hl: [-0.42, lerp(0.74, 1.7, st), 0.2], hr: [0.42, lerp(0.74, 1.7, st), 0.2] } : undefined }); }, S_('base', { xf: true, focusOn: GLS, dofType: 'ms', lightAt: B(0.5, 1.1, -3.4),
      tv: (t) => tv('y' + Math.round(k01(a + 0.2, b - 0.1, t) * 60), (x, w, h) => CR.drawYears(x, w, h, { k: k01(a + 0.2, b - 0.1, t) })) }));
    // the report goes to the car maker: his laptop screen
    shot(b, 'base', (un) => { const c0 = LAPCAM.c.clone(), n = LAPCAM.n; const p = c0.clone().addScaledVector(n, 0.92).add(V(0, 0.02, 0)); const k = un * 0.06; return { p: p.addScaledVector(n, -k), l: c0.clone(), fov: 34, w: 0.34 }; }, (u, t) => {
      sofa(BRD, 'BRD', t, 'focus', { off: 0.1, scr: ['r' + Math.round(k01(b + 0.2, fi + 0.1, t) * 60) + '|' + Math.round(k01(fi - 0.6, c - 0.15, t) * 45), (x, w, h) => CR.drawReport(x, w, h, { k: k01(b + 0.2, fi + 0.1, t), up: k01(fi - 0.6, c - 0.15, t), t })] }); BRD.root.visible = false; GLS.root.visible = false; }, S_('base', { dofType: 'insert', focusAt: () => LAPCAM.c, lightAt: B(-0.4, 0.8, -3.0), arc: 0 }));
    // the story comes out: the news on the wall monitor; a high five
    shot(c, 'base', hold(c, camB([0.75, 1.3, 0.5], [0.5, 1.15, -3.7], 50), [{ T: ca - 0.05, f: 10, w: camB([0.7, 1.3, 0.2], [0.45, 1.15, -3.7], 50).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const hf = k01(ca - 0.1, ca + 0.15, t) * (1 - k01(ca + 0.55, ca + 0.8, t)), mid = B(0, 1.3, -3.15);
      sofa(BRD, 'BRD', t, [[0, 'focus'], [c + 0.3, 'surprised'], [ca - 0.1, 'grin'], [ca + 0.3, 'laugh'], [ca + 0.7, 'happy'], [ca + 1.1, 'grin']], { off: 0.25, k: 0.7, lap: false, h: hf > 0 ? null : { hl: [-0.2, 0.8, 0.45], hr: [0.2, 0.8, 0.45] } });
      sofa(GLS, 'GLS', t, [[0, 'focus'], [c + 0.45, 'surprised'], [ca - 0.05, 'laugh'], [ca + 0.4, 'grin'], [ca + 0.8, 'happy'], [ca + 1.2, 'laugh']], { off: -0.25, k: 0.7, lap: false, h: hf > 0 ? null : { hl: [-0.2, 0.8, 0.45], hr: [0.2, 0.8, 0.45] } });
      if (hf > 0) { const [x, z] = SEATS.BRD, [x2, z2] = SEATS.GLS, m1 = mid.clone().add(V(-0.03, 0.2 * (1 - hf), 0)), m2 = mid.clone().add(V(0.03, 0.2 * (1 - hf), 0));
        reach2(BRD, null, m1, (hl, hr) => pl(BRD, B(x, 0, z), face(B(x, 0, z), 0.25) * 0.7, 'sit', [[0, 'grin'], [ca + 0.3, 'laugh']], t, { seat: 0.52, edge: 0.14, k2cam: 0.8, still: true, hl: [-0.2, 0.8, 0.45], hr }), [-0.2, 0.8, 0.45], [0.3, 1.3, 0.3]);
        reach2(GLS, m2, null, (hl, hr) => pl(GLS, B(x2, 0, z2), face(B(x2, 0, z2), -0.25) * 0.7, 'sit', [[0, 'laugh'], [ca + 0.4, 'grin']], t, { seat: 0.52, edge: 0.14, k2cam: 0.8, still: true, hl, hr: [0.2, 0.8, 0.45] }), [-0.3, 1.3, 0.3], [0.2, 0.8, 0.45]); } }, S_('base', { focusOn: BRD, dofType: 'ms', lightAt: B(0.5, 1.1, -3.4),
      tv: (t) => tv('n' + Math.round(k01(c, ca + 0.3, t) * 30) + '|' + Math.floor(t * 8), (x, w, h) => CR.drawNews(x, w, h, { k: k01(c, ca + 0.3, t), views: 1000 + 9e5 * k01(ca, d + 0.5, t) })) }));
    fx(ca + 0.15, 'impact', () => B(0, 1.4, -3.05), 0.45);
    shot(d, 'board', hold(d, { oy: 0, tg: Pp(0, 1.6, 0), w: 2.34, yaw: 0, elev: 0, fov: 34 }, [{ T: mi - 0.1, f: 12, w: 2.38, tg: Pp(0, 1.62, 0) }], { push: 0.0012, type: 'insert' }), (u, t) => {
      PLT.children.forEach(q => { q.visible = q === PB.m; }); const k = k01(cb, T(8, 'cars') + 0.2, t), st = k01(fx_, fx_ + 0.25, t);
      PB.draw('rc' + r15(t), (x, w, h) => { x.fillStyle = '#ffd27a'; x.fillRect(0, 0, w, h); x.save(); x.translate(0, h * 0.14); CR.drawRecall(x, w, h * 0.72, { k, stamp: st, t }); x.restore(); }); }, S_('plate', { live: 0, xf: true, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0) }));
    fx(fx_ + 0.1, 'impact', () => Pp(0, 1.55, 0.05), 0.6); }

  // ================================================================ 9 cta: HEROES in one hand, TOO RECKLESS in the other, at the wheel
  { const a = T(9, 'Heroes') - 0.08, rk = T(9, 'reckless'), te = T(9, 'Tell');
    shot(a, 'cabin', hold(a, camC([0.33, 1.14, 0.46], [-0.24, 0.98, -0.1], 76), [{ T: te - 0.1, f: 12, w: camC([0.33, 1.14, 0.43], [-0.24, 0.98, -0.1], 73).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const g = k01(a + 0.05, a + 0.3, t) * (1 - 0.35 * k01(rk - 0.3, rk - 0.1, t)), i = k01(T(9, 'or') - 0.05, T(9, 'or') + 0.2, t) * (1 - 0.35 * k01(te - 0.1, te + 0.1, t)), bo = k01(te, te + 0.3, t);
      drv(t, [[0, 'sceptical'], [a + 0.1, 'happy'], [T(9, 'or'), 'sceptical'], [rk, 'worried'], [te, 'grin'], [te + 0.5, 'happy']], { k2cam: 0.85, ry: -0.75, roll: -0.1,
        hl: [-0.16, lerp(1.0, 1.5, Math.max(g, bo)), 0.45], hr: [0.16, lerp(1.0, 1.5, Math.max(i, bo)), 0.45], hz: 0.05 * Math.sin(t * 2.5) });
      inHand(CHER, DRV, 'l', [0, -Math.PI / 2, 0.06], 0.5, [0, 0.06, 0]); inHand(CREK, DRV, 'r', [0, -Math.PI / 2, -0.06], 0.5, [0, 0.06, 0]);
      const cw = Cb(0.33, 1.14, 0.44); CHER.lookAt(cw); CHER.rotateZ(0.08); CREK.lookAt(cw); CREK.rotateZ(-0.08); }, S_('road', { live: 0, xf: true, mode: 'in', dr: drive([[0, 0]]), d0: 1300, focusOn: DRV, dofType: 'fs', lightAt: Cb(-0.2, 1.0, -0.3), half: 2.6, arc: 0.3, touch: (t) => touch(t, 'faces', 1), cluster: (t) => cluster(t, 0, 0) }));
    fx(a + 0.2, 'sparkle', () => DRV.handWorld('l', V(0, 0, 0)).add(V(0, 0.15, 0)), 0.5); fx(T(9, 'or') + 0.15, 'sparkle', () => DRV.handWorld('r', V(0, 0, 0)).add(V(0, 0.15, 0)), 0.5); }
}
