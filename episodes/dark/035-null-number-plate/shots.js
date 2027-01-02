// 035 null number plate (Sluth), all 9 beats. Sets are Blender bakes from prototypes/blender-sets/suburb2019.py: drive (suburb2019, HOME: his house,
// the open garage with the workbench, the driveway with his dark-red sedan; the live NULL plate goes on its empty rear recess), hall (house2019: inside his
// front door, where the envelopes pour through the mail slot and pile up; the same set's kitchen at x +12 for the dog called Nobody) and city
// (downtown2019: the main street with meters, where the warden can't read a mud-caked plate). Every event is keyed to words (T(beat, word)); every value
// is a pure function of t. Weight (weight.js): screwdriver turns, the plate settling, the stand-ups, the point, the shout and the pat use act(); walkers get
// carry(); envelopes fall with gravity (fall) and pile up. No camera kicks or shakes (Sluth's camera is calm). No floating dust anywhere.
import { loadBakedSet } from '../../../prototypes/blender-sets/bakedset.js';
import * as D from '../../../prototypes/ricks-look/domain2015.js';
import * as N from '../../../prototypes/ricks-look/null2019.js';
import { makeDog } from '../../../prototypes/sticky-look/animals.js';
import { act, carry, fall, drag, track } from '../../../prototypes/ricks-look/weight.js';
export async function build(X) {
  const { THREE, V, clamp, lerp, WT, wp, shot, hold, makeSticky, cam, talk, D2R } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  const T = (b, w, n) => WT(b, w.replace(/[^A-Za-z0-9'-]/g, ''), n), k01 = (a, b, t) => clamp((t - a) / (b - a)), r15 = (t) => Math.round(t * 15) / 15, hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  // ---------------------------------------------------------------- sets
  const SD = '../../../prototypes/blender-sets/sets/';
  const load = async (name, dir, classes, skip = []) => { const G = await loadBakedSet(THREE, SD + dir + '/'); const M = G.userData.mats;
    Object.assign(G.userData, { indoors: true, baked: true, marks: {}, mirror: [], castAtlas: [], classes: Object.fromEntries(Object.entries(classes).map(([k, l]) => [k, l.map(a => M[a]).filter(Boolean)])), skipTone: skip.map(k => G.getObjectByName('atlas_' + k)).filter(Boolean) });
    X.addSet(name, G); return G; };
  const DRV = await load('drive', 'suburb2019', { wall: ['b', 'd'], paint: ['car'] });
  const HAL = await load('hall', 'house2019', { wood: ['a'], wall: ['c'] });
  const CTY = await load('city', 'downtown2019', { wall: ['c'], paint: ['b'] });
  const Dp = (x, y, z) => wp(DRV, V(x, y, z)), Hp = (x, y, z) => wp(HAL, V(x, y, z)), Cp = (x, y, z) => wp(CTY, V(x, y, z)), Kp = (x, y, z) => wp(HAL, V(12 + x, y, z));
  for (const [G, k] of [[DRV, 0.8], [CTY, 0.8], [HAL, 0.72]]) { const sky = N.skyDome(THREE, { k }); G.add(sky); G.userData.skipTone.push(sky); }
  // ---------------------------------------------------------------- cast
  const RICH = X.RICH, mkC = (s) => X.addCast(makeSticky(THREE, { rich: RICH, steam: false, ...s }));
  const HERO = mkC({ seed: 351, costume: { base: '#2f6a5c', trousers: '#34405a' }, sleeve: '#2f6a5c', sleeveR: 0.032, sleeveTo: 0.86, handR: 1.7, limbC: '#e0c4aa', trousers: { c: '#3a4660' }, legC: '#3a4660', shoe: '#e8e4dc',
    hat: 'none', hair: '#2a1a12', hairStyle: 'side', brows: 'thick', browC: '#2a1a12', beard: '#3a2418', glasses: true });
  const WARD = mkC({ seed: 352, costume: { base: '#5a7ab0', collar: '#2a3a5a', buttons: '#e8e0c0', trousers: '#2a3448' }, sleeve: '#5a7ab0', sleeveR: 0.034, sleeveTo: 0.86, handR: 1.6, limbC: '#8a5a3a', trousers: { c: '#2a3448' }, legC: '#2a3448', shoe: '#1a1416',
    hat: 'kepi', hatC: '#1e2a48', hair: '#1a1210', hairStyle: 'bowl', brows: 'thick', tache: true, tacheC: '#1a1210', wide: 1.06 });
  const MUM = mkC({ seed: 353, costume: { base: '#c8503a', trousers: '#2a3a5a' }, sleeve: '#c8503a', sleeveR: 0.032, sleeveTo: 0.86, handR: 1.6, limbC: '#e8c8a8', trousers: { c: '#2e3e62' }, legC: '#2e3e62', shoe: '#3a2a22',
    hat: 'none', hair: '#6a3a20', hairStyle: 'bun', brows: 'thin', browC: '#5a3018' });
  const KID = mkC({ seed: 354, costume: { base: '#e8b020', trousers: '#2a5a9a' }, sleeve: '#e8b020', sleeveR: 0.03, sleeveTo: 0.86, handR: 1.6, limbC: '#e8c8a8', trousers: { c: '#2a5a9a' }, legC: '#2a5a9a', shoe: '#c83a2a',
    hat: 'none', hair: '#3a2416', hairStyle: 'bowl', brows: 'thin', browC: '#3a2416' });
  KID.root.scale.setScalar(0.68);
  const JOG = mkC({ seed: 356, costume: { base: '#e8402a', trousers: '#1e1e28' }, sleeve: '#e8402a', sleeveR: 0.03, sleeveTo: 0.5, handR: 1.6, limbC: '#a87050', trousers: { c: '#1e1e28' }, legC: '#a87050', shoe: '#f0f0ec',
    hat: 'none', hair: '#1a1210', hairStyle: 'bob', brows: 'thin' });
  D.hoodie(THREE, HERO, { col: '#2a5e52' });
  HERO.setTalk(talk('hacker'));
  const DOG = makeDog(THREE, { fur: '#c8843a', seed: 5 }); X.addBeast(DOG.root);
  const dogEars = DOG.head.children.filter(c => c.isGroup && Math.abs(Math.abs(c.position.x) - 0.085) < 1e-3), dogTail = DOG.body.children.find(c => c.isGroup && Math.abs(c.position.z + 0.26) < 1e-3);
  // ---------------------------------------------------------------- props
  const prop = (o, cls) => { o.userData.cls = cls; o.traverse(q => { q.userData.noCheck = true; }); return X.addProp(o); };
  const PLATE = prop(N.numberPlate(THREE), 'metal'), PLATE2 = prop(N.numberPlate(THREE), 'metal'), SDRV = prop(N.screwdriver(THREE), 'metal');
  const ENV = prop(N.envelopes(THREE, 420), 'paper');
  ENV.traverse(q => { if (q.isMesh) q.userData.wade = true; });   // a heap of loose letters: a seated person's legs sink into it
  const TK = [0, 1, 2].map(i => prop(N.ticket(THREE, { car: ['#e0a830', '#3a8ad8', '#4aa05a'][i], amt: [65, 48, 90][i] }), 'paper'));
  const TKW = prop(N.ticket(THREE, { car: '#8a2224', amt: 35, w: 0.09, h: 0.12 }), 'paper');
  const HH = prop(N.handheld(THREE), 'metal'), PH = prop(N.phone(THREE), 'metal'), CAKE = prop(N.cakePlate(THREE), 'paper');
  const LAP = prop(D.laptop(THREE, { w: 0.34, d: 0.235, px: 1024, col: '#5a6070' }), 'metal'), CUP = prop(D.mug(THREE, '#e8e0d0'), 'paper'), MUG = prop(D.mug(THREE, '#2a6ab0'), 'paint');
  const BOXP = prop(new THREE.Group(), 'paper');
  { const m = new THREE.MeshStandardMaterial({ color: '#b08a5a', roughness: 0.9, side: THREE.DoubleSide }); const W_ = 0.34, H_ = 0.24, D_ = 0.26;
    for (const [w, h, x, y, z, ry] of [[W_, H_, 0, H_ / 2, D_ / 2, 0], [W_, H_, 0, H_ / 2, -D_ / 2, 0], [D_, H_, W_ / 2, H_ / 2, 0, Math.PI / 2], [D_, H_, -W_ / 2, H_ / 2, 0, Math.PI / 2]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; BOXP.add(p); }
    const b = new THREE.Mesh(new THREE.PlaneGeometry(W_, D_), m); b.rotation.x = -Math.PI / 2; b.position.y = 0.002; BOXP.add(b);
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(W_, 0.12), m); f.position.set(0, H_ + 0.05, s * (D_ / 2 + 0.03)); f.rotation.x = s * 0.5; BOXP.add(f); } BOXP.traverse(q => { q.userData.noCheck = true; if (q.isMesh) q.castShadow = true; }); }
  const MAT = prop(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.012, 0.5), new THREE.MeshStandardMaterial({ color: '#6a4a30', roughness: 0.95 })), 'cloth');
  const RAG = prop(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.01, 0.12), new THREE.MeshStandardMaterial({ color: '#6a7a9a', roughness: 0.95 })), 'cloth');
  const SIGN = prop((() => { const s = N.screenCanvas(THREE, 512, 192, true); N.drawSign(s.x, 512, 192, 'NOBODY'); s.t.needsUpdate = true; const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.19, 0.02), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial(i === 4 ? { map: s.t, roughness: 0.8 } : { color: '#8a5a30', roughness: 0.8 }))); g.add(m); return g; })(), 'wood');
  // the live front door (hall): hinge x 0.15 in the back wall, mail slot and inner flap on the hall side
  const DOOR = D.doorLeaf(THREE, { face: 1, col: '#2a5a6a', col2: '#255060' }); DOOR.position.set(0.15, 0, -4.28); HAL.add(DOOR); DOOR.userData.cls = 'paint';
  const FLAP = DOOR.userData.leaf.children.find(c => c.isGroup && Math.abs(c.position.y - 1.035) < 1e-3);
  // ---------------------------------------------------------------- helpers (as 034)
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
  const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
  const face = (p, off = 0) => X.yawTo(p, cam.position) + off;
  const handPose = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x); return [ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13, p.z / 0.55]; };
  const handsTo = (c, t, name, o, WL, WR) => { c.root.updateMatrixWorld(true); const bp = c.body.position.clone(), br = c.body.rotation.clone(), hp = c.head.position.clone(), hr = c.head.rotation.clone();
    const q = { ...o }; if (WL) q.hl = handPose(c, WL); if (WR) q.hr = handPose(c, WR); c.pose(name, t, q); c.body.position.copy(bp); c.body.rotation.copy(br); c.head.position.copy(hp); c.head.rotation.copy(hr); c.root.updateMatrixWorld(true); };
  const reach = (c, t, name, o, WL, WR, it = 4) => { let wl = WL && WL.clone(), wr = WR && WR.clone(); for (let i = 0; i < it; i++) { handsTo(c, t, name, o, wl, wr); if (WL) wl.add(WL.clone().sub(c.handWorld('l', V(0, 0, 0)))); if (WR) wr.add(WR.clone().sub(c.handWorld('r', V(0, 0, 0)))); } };
  const loc = (c, x, y, z) => c.root.localToWorld(V(x, y, z));
  const faceCam = (m) => { m.updateMatrixWorld(true); m.lookAt(cam.position); m.updateMatrixWorld(true); };
  const SH = []; const add = (t0, t1, env, camf, actf, o) => { shot(t0, env, camf, actf, o); SH.push([t0, t1]); };
  const bz = (G, tg, w, yaw, elev = 4, fov = 40) => ({ oy: 0, tg: wp(G, V(...tg)), w, yaw, elev, fov });
  const yUp = new THREE.Vector3(0, 1, 0), qa = new THREE.Quaternion();
  // a tool along a direction: +y of the model toward dir, spun by spin about it
  const aim = (m, tip, dir, spin = 0, sc = 1.6) => { m.visible = true; m.position.copy(tip); m.quaternion.setFromUnitVectors(yUp, dir.clone().normalize()); qa.setFromAxisAngle(yUp, spin); m.quaternion.multiply(qa); m.scale.setScalar(sc); m.updateMatrixWorld(true); };
  // ---------------------------------------------------------------- the plate on his car (drive): rear recess centre (7.4, 0.62, 1.042) facing +z
  const PC = Dp(7.4, 0.62, 1.047);
  const plateOn = (P, tilt = 0, dz = 0) => { P.visible = true; P.position.copy(PC).add(V(0, 0, dz)); P.rotation.set(0, 0, tilt); P.scale.setScalar(1);
    if (tilt) { const pv = V(-0.118, 0.045, 0).applyAxisAngle(V(0, 0, 1), tilt); P.position.add(V(-0.118, 0.045, 0).sub(pv)); } P.updateMatrixWorld(true); };   // tilt pivots round the top-left screw
  const screwW = (P, i) => P.userData.screws[i].getWorldPosition(V(0, 0, 0));
  // the same plate on his car in the city (rear faces -x): centre (-8.392, 0.5, 1.15)
  const plateCity = (P) => { P.visible = true; P.position.copy(Cp(-8.395, 0.5, 1.15)); P.rotation.set(0, -Math.PI / 2, 0); P.scale.setScalar(1); P.updateMatrixWorld(true); };
  // ---------------------------------------------------------------- the envelope pile at his door (hall). Each envelope i leaves the slot at its own time,
  // keeps its horizontal speed, falls with gravity and lands flat on the pile surface (which rises as the count grows).
  const SLOT = Hp(0.6, 1.02, -4.2), MC = [0.6, -3.72];
  const landAt = (i) => { const r = Math.sqrt(hash(i + 11)) * (0.2 + 0.42 * Math.min(1, Math.sqrt(i / 260))), a = hash(i + 23) * 6.283; let x = MC[0] + r * Math.cos(a) * 1.15, z = MC[1] + r * Math.sin(a) * 0.75;
    z = Math.max(z, -4.12); const top = 0.012 + 0.62 * Math.pow(Math.min(i, 420) / 420, 0.7), rr_ = Math.hypot((x - MC[0]) / 1.15, (z - MC[1]) / 0.75) / 0.62; return [x, Math.max(0.008, top * (1 - 0.85 * rr_)) + 0.003 * (i % 3), z]; };
  const pile = (t, o) => { const { t0 = 0, n0 = 0, rate = 0, nmax = 400 } = o, L = []; let flap = 0; const poured = rate > 0 ? Math.min(nmax, n0 + Math.max(0, Math.floor((t - t0) * rate) + 1)) : n0;
    for (let i = 0; i < poured; i++) { const [lx, ly, lz] = landAt(i), rot = [-Math.PI / 2 + (hash(i + 7) - 0.5) * 0.35, 0, hash(i + 3) * 6.28];
      if (i < n0) { L.push({ p: Hp(lx, ly, lz), r: rot }); continue; }
      const ts = t0 + (i - n0) / rate, s = t - ts; if (s < 0) continue; const slide = 0.1, y0 = 1.02;
      if (s < slide) { flap = Math.max(flap, 1); const k = s / slide; L.push({ p: Hp(0.6 + (hash(i + 5) - 0.5) * 0.12, y0, -4.24 + 0.2 * k), r: [-Math.PI / 2, 0, (hash(i + 5) - 0.5) * 0.3] }); continue; }
      const q = s - slide, Tf = Math.sqrt(2 * (y0 - ly) / 9.8), k = Math.min(1, q / Tf), y = fall(q, y0, ly, [0.04]);
      if (q < 0.18) flap = Math.max(flap, 1 - q / 0.18);
      const sx = 0.6 + (hash(i + 5) - 0.5) * 0.12, sz = -4.04; const tum = (1 - k) * Math.sin(q * 9 + i) * 0.9;
      L.push({ p: Hp(lerp(sx, lx, k), y, lerp(sz, lz, k)), r: [rot[0] + tum, (1 - k) * (hash(i + 9) - 0.5) * 2, rot[2] * k + (1 - k) * (hash(i + 5) - 0.5)] }); }
    return { L, flap }; };
  const hallProps = (t, o, extra = []) => { const { L, flap } = pile(t, o); ENV.visible = true; ENV.userData.set([...L, ...extra]); MAT.visible = true; MAT.position.copy(Hp(0.6, 0.006, -3.75)); MAT.updateMatrixWorld(true);
    DOOR.userData.open(o.door ? o.door(t) : 0); if (FLAP) FLAP.rotation.x = -1.55 * clamp(flap + (o.flapX || 0)); return L.length; };
  // ---------------------------------------------------------------- per-set updates
  HAL.userData.update = (t, s) => {}; DRV.userData.update = (t, s) => {}; CTY.userData.update = (t, s) => {};
  // laptop on the workbench (drive: bench top y 0.95, front edge z -12.3)
  const LP = Dp(7.15, 0.95, -12.55); const lapAt = (code) => { LAP.visible = true; LAP.position.copy(LP); LAP.rotation.set(0, 0.35, 0); LAP.updateMatrixWorld(true); LAP.userData.draw('c' + code.n.toFixed(0) + '|' + (code.box ?? 0).toFixed(2), (x, w, h) => N.drawCode(x, w, h, code)); };
  const onLap = (x, y, z) => LAP.localToWorld(V(x, y, z));

  // ================================================================ 0 hook: he screws the NULL plate on, grinning; then the envelopes pour through his door
  { const a = 0, b = T(0, 'and') - 0.1, c = T(1, 'And') - 0.2, pla = T(0, 'plate'), tw = T(0, 'twelve');
    const turns = [0.06, 0.34, 0.62, 0.9, 1.18, 1.46], TW = { wind: 0.04, wt: 0.04, go: 0.11, over: 0.06, settle: 0.08 }, crank = (t) => turns.reduce((s, T0) => s + Math.sin(Math.PI * Math.min(1, act(t, T0, 0, 1, TW))), 0), th = (t) => turns.reduce((s, T0) => s + act(t, T0, 0, 1, { wind: 0.04, wt: 0.04, go: 0.11, over: 0.06, settle: 0.08 }), 0) * Math.PI / 2;
    const level = (t) => 0.16 * (1 - act(t, 0.95, 0, 1, { wind: 0.05, wt: 0.05, go: 0.12, over: 0.18, settle: 0.3 }));
    const HP0 = Dp(8.08, 0.12, 1.5);
    // A: low beside the bumper: his face big right beside the plate; the screwdriver turns the last screw; the plate drops level; he taps it and grins
    add(a, b, 'drive', hold(a, bz(DRV, [7.72, 1.22, 1.25], 1.95, 12, 2, 40), [{ T: pla - 0.1, f: 16, w: 1.75 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      plateOn(PLATE, level(t)); const spin = th(t), scr = screwW(PLATE, 1); PLATE.userData.screws[1].rotation.z = -spin; PLATE.userData.screws[3].rotation.z = -1.3;
      const back = act(t, pla - 0.25, 0, 1, { wind: 0.08, wt: 0.1, go: 0.25, over: 0.1, settle: 0.35 });
      pl(HERO, HP0, -Math.PI / 2 + 0.35, 'kneel', [[a, 'focus'], [0.5, 'scheme'], [0.95, 'surprised'], [1.2, 'grin'], [pla - 0.2, 'smug'], [pla + 0.15, 'laugh'], [pla + 0.45, 'grin']], t, { still: true, k2cam: 0.62 });
      carry(HERO, t, () => ({ x: HP0.x + 0.08 * back, z: HP0.z + 0.06 * back })); HERO.body.rotation.x += 0.16 - 0.2 * back; HERO.root.updateMatrixWorld(true);
      const dir = V(0.3, 0.6, 0.75).normalize(), tap = back > 0.05 ? act(t, pla + 0.05, 0, 1, { wind: 0.04, go: 0.1, over: 0.05, settle: 0.1 }) - act(t, pla + 0.25, 0, 1, { wind: 0.02, go: 0.1, over: 0.02, settle: 0.1 }) : 0;
      const cr = crank(t) * (1 - back), tip = scr.clone().lerp(V(PC.x + 0.24, PC.y + 0.22, PC.z + 0.32), back).add(V(0, 0, 0.004 - 0.02 * tap)), dir2 = tip.clone().addScaledVector(dir, 0.16).add(V(0.05 * cr, 0.06 * cr, 0.02 * cr)).sub(tip).normalize(), hR = tip.clone().addScaledVector(dir2, 0.26);
      HERO.body.rotation.z += 0.07 * cr; HERO.head.rotation.z -= 0.08 * cr; HERO.root.updateMatrixWorld(true);
      aim(SDRV, tip, dir2, spin); reach(HERO, t, 'kneel', { q: 1 }, PLATE.localToWorld(V(0.14, -0.065, 0.02)).lerp(loc(HERO, -0.2, 0.75, 0.2), back), hR); },
      S_('drive', { focusOn: HERO, dofType: 'ms', lightAt: Dp(7.6, 0.8, 1.2), half: 2.4 }));
    // B: inside his front door, low on the floor: envelopes pour through the mail slot and pile up on the mat in the sun
    add(b, c, 'hall', hold(b, bz(HAL, [0.62, 0.52, -3.9], 1.35, 6, 5, 40), [{ T: tw - 0.05, f: 18, w: 1.2 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      hallProps(t, { t0: b + 0.05, n0: 0, rate: 30 }); },
      S_('hall', { xf: true, dofType: 'ms', focusAt: () => Hp(0.6, 0.35, -3.8), lightAt: Hp(0.6, 0.5, -3.6), half: 2.2, arc: 0.6 }));
    }

  // ================================================================ 1 stakes: none of them were his: he tears one open; tickets for strangers' cars
  { const a = T(1, 'And') - 0.2, b = T(1, 'because') - 0.1, c = T(2, 'He') - 0.05, hs = T(1, "his,"), cs = T(1, 'cars'), sn = T(1, 'seen.');
    const KP = Hp(1.25, 0, -3.35);
    // C: kneeling by the pile he rips an envelope open and pulls the ticket out: not his car
    const rip = (t) => act(t, a + 0.25, 0, 1, { wind: 0.08, go: 0.22, over: 0.1, settle: 0.25 });
    add(a, b, 'hall', hold(a, bz(HAL, [1.1, 0.95, -3.4], 1.6, -14, 4, 40), [{ T: hs - 0.1, f: 14, w: 1.48 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      hallProps(t, { n0: 150, t0: a, rate: 4 }); const k = rip(t);
      pl(HERO, KP, -Math.PI / 2 - 0.2, 'kneel', [[a, 'focus'], [a + 0.35, 'sceptical'], [hs - 0.1, 'surprised'], [hs + 0.3, 'shock'], [hs + 0.7, 'sceptical']], t, { still: true, k2cam: 0.75 });
      carry(HERO, t, () => ({ x: KP.x, z: KP.z })); HERO.body.rotation.x += 0.12; HERO.root.updateMatrixWorld(true);
      const held = loc(HERO, 0.26, 0.74 + 0.08 * k, 0.42); TK[0].visible = true; TK[0].position.copy(held).add(V(0, 0.09 * k, 0)); faceCam(TK[0]); TK[0].rotateZ(0.08 - 0.08 * k); TK[0].updateMatrixWorld(true);
      reach(HERO, t, 'kneel', { q: 1 }, TK[0].localToWorld(V(-0.05, -0.05, 0.01)), TK[0].localToWorld(V(0.05, -0.04, 0.01))); },
      S_('hall', { focusOn: HERO, dofType: 'ms', lightAt: Hp(1.0, 0.9, -3.4), half: 2.2 }));
    // D: three tickets fanned in his hands, each for a different car; he flips through them, baffled (focus on the tickets, then his face)
    const flip = (i, t) => act(t, cs - 0.2 + i * 0.32, 0, 1, { wind: 0.05, go: 0.18, over: 0.12, settle: 0.2 });
    add(b, c, 'hall', hold(b, bz(HAL, [1.16, 0.98, -3.35], 1.25, -8, 2, 40), [{ T: sn - 0.1, f: 16, w: 1.15 }], { push: 0.0016, type: 'cu' }), (u, t) => {
      hallProps(t, { n0: 154, t0: b, rate: 3 });
      pl(HERO, KP, -Math.PI / 2 - 0.2, 'kneel', [[b, 'sceptical'], [cs, 'surprised'], [cs + 0.35, 'sceptical'], [cs + 0.7, 'worried'], [sn - 0.1, 'shock'], [sn + 0.3, 'surprised']], t, { still: true, k2cam: 0.78 });
      carry(HERO, t, () => ({ x: KP.x, z: KP.z })); HERO.body.rotation.x += 0.12; HERO.root.updateMatrixWorld(true);
      const base = loc(HERO, 0.0, 0.72, 0.46); let hl = null, hr = null;
      TK.forEach((m, i) => { const f = flip(i, t); m.visible = true; m.position.copy(base).add(V(-0.05 + 0.055 * i - 0.02 * f, 0.01 * i + 0.05 * f, 0.004 * i + 0.01 * f)); faceCam(m); m.rotateZ(0.22 - 0.12 * i + 0.1 * f); m.updateMatrixWorld(true); if (i === 0) hl = m.localToWorld(V(-0.04, -0.055, 0.01)); if (i === 2) hr = m.localToWorld(V(0.04, -0.05, 0.01)); });
      reach(HERO, t, 'kneel', { q: 1 }, hl, hr); },
      S_('hall', { focusOn: HERO, dofType: 'cu', dofSeq: [[b, 'insert'], [sn - 0.2, 'cu']], focusAt: (t) => t < sn - 0.2 ? TK[1].getWorldPosition(V(0, 0, 0)) : null, lightAt: Hp(1.1, 1.0, -3.4), half: 2.0 })); }

  // ================================================================ 2 setting: the security expert in his garage; California; null means empty
  { const a = T(2, 'He') - 0.05, b = T(2, 'in') - 0.15, c = T(2, 'In', 2) - 0.05, d = T(2, 'as') - 0.1, e = T(3, 'He') - 0.05, ex = T(2, 'expert'), ca = T(2, 'California,'), jk = T(2, 'joke.'), nu = T(2, 'null'), no = T(2, 'nothing');
    const WBP = Dp(7.2, 0.12, -11.75);
    // E: at the workbench, typing; he turns to us with a smug look on "expert"
    const turn = (t) => act(t, ex - 0.3, 0, 1, { wind: 0.08, go: 0.3, over: 0.1, settle: 0.35 });
    add(a, b, 'drive', hold(a, bz(DRV, [7.15, 1.25, -11.9], 1.8, 68, 3, 55), [{ T: ex - 0.1, f: 16, w: 1.6 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      lapAt({ n: 18 + (t - a) * 0, t, box: 0 }); const k = turn(t);
      pl(HERO, WBP, lerp(2.25, 1.35, k), 'idle', [[a, 'focus'], [a + 0.4, 'scheme'], [a + 0.8, 'focus'], [ex - 0.2, 'smug'], [ex + 0.3, 'grin'], [ex + 0.7, 'smug']], t, { still: true, k2cam: 0.25 + 0.5 * k });
      carry(HERO, t, () => ({ x: WBP.x, z: WBP.z })); HERO.body.rotation.x += 0.1 * (1 - k); HERO.root.updateMatrixWorld(true);
      const ty = (s) => onLap(s * 0.07 + 0.012 * Math.sin(t * 19 + s), 0.03 + 0.012 * Math.max(0, Math.sin(t * 17 + s * 2)), 0.02);
      reach(HERO, t, 'idle', {}, ty(-1).lerp(loc(HERO, -0.3, 0.95, 0.15), k), ty(1).lerp(loc(HERO, 0.34, 1.02, 0.3), k)); },
      S_('drive', { xf: true, focusOn: HERO, dofType: 'ms', lightAt: Dp(7.2, 1.0, -11.8), half: 2.4, bk: { key: [7.2, 1.2, -11.5], r: 3.2, dark: 0.35 } }));
    // F: the street outside, low on the sidewalk: palms, his house, the open garage; he walks down the drive with the plate and shows it; a jogger passes
    const wk = track([[b, 0], [b + 0.2, 0], [jk - 0.55, 1, (k) => k * k * (3 - 2 * k)]]), show = (t) => act(t, jk - 0.5, 0, 1, { wind: 0.1, wt: 0.15, go: 0.25, over: 0.12, settle: 0.35 });
    const A0 = Dp(10.3, 0.12, -4.6), A1 = Dp(9.3, 0.12, 0.9);
    add(b, c, 'drive', hold(b, bz(DRV, [9.1, 1.4, -1.6], 4.0, -30, -1, 40), [{ T: jk - 0.4, f: 20, w: 2.5, tg: Dp(8.95, 1.3, 0.6) }], { push: 0.0016, type: 'fs' }), (u, t) => {
      const k = wk(t), p = A0.clone().lerp(A1, k), s = show(t);
      if (k < 1) X.walkTo(HERO, A0, A1, k, 0, 1, 0, 'walk', 'grin', t, {}); else pl(HERO, A1, face(A1, 0.2), 'idle', [[b, 'grin'], [jk - 0.5, 'scheme'], [jk, 'grin'], [jk + 0.35, 'laugh']], t, { still: true, k2cam: 0.85 });
      carry(HERO, t, (q) => { const kk = wk(q); return { x: lerp(A0.x, A1.x, kk), z: lerp(A0.z, A1.z, kk) }; });
      const held = loc(HERO, 0, 1.0 + 0.3 * s, 0.32 + 0.1 * s); PLATE.visible = true; PLATE.position.copy(held); faceCam(PLATE); PLATE.rotateZ(0.05 * Math.sin(t * 3)); PLATE.updateMatrixWorld(true);
      reach(HERO, t, 'idle', {}, PLATE.localToWorld(V(-0.16, 0, 0.01)), PLATE.localToWorld(V(0.16, 0, 0.01)));
      const J0 = Dp(-2, 0.14, 3.3), J1 = Dp(12, 0.14, 3.0); X.walkTo(JOG, J0, J1, k01(b, c + 0.4, t), 0, 1, 0, 'walk', 'happy', t, { run: true }); carry(JOG, t, (q) => { const kk = k01(b, c + 0.4, q); return { x: lerp(J0.x, J1.x, kk), z: lerp(J0.z, J1.z, kk) }; }, { gain: 0.6 }); },
      S_('drive', { xf: true, focusOn: HERO, dofType: 'fs', lightAt: Dp(7.5, 1, -2), half: 7.5 }));
    // G: the laptop: he types  let plate = null;  the empty box
    const typed = (t) => (t - c) * 14;
    add(c, d, 'drive', hold(c, { oy: 0, tg: Dp(7.15, 1.08, -12.6), w: 0.55, yaw: 0.35 / D2R, elev: 6, fov: 40 }, [{ T: nu - 0.05, f: 14, w: 0.48 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      lapAt({ n: Math.min(80, 17 + typed(t) * 0.35), t, box: k01(T(2, 'empty,') - 0.1, d, t) }); },
      S_('drive', { dofType: 'insert', focusAt: () => onLap(0, 0.11, -0.12), lightAt: Dp(7.1, 1.0, -12.4), half: 1.4, arc: 0.5, bk: { key: [7.2, 1.2, -12], r: 2.2, dark: 0.3 } }));
    // H: he turns a cardboard box upside down at us: nothing falls out
    const tip = (t) => act(t, no - 0.25, 0, 1, { wind: 0.12, wt: 0.12, go: 0.3, over: 0.12, settle: 0.35 });
    add(d, e, 'drive', hold(d, bz(DRV, [7.2, 1.2, -11.5], 1.8, 12, 2, 40), [{ T: no + 0.2, f: 16, w: 1.62 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      lapAt({ n: 80, t, box: 1 }); const k = tip(t), p = Dp(7.2, 0.12, -11.5);
      pl(HERO, p, face(p), 'idle', [[d, 'scheme'], [no - 0.2, 'smug'], [no + 0.2, 'surprised'], [no + 0.5, 'grin'], [no + 0.9, 'laugh']], t, { still: true, k2cam: 0.9 });
      carry(HERO, t, () => ({ x: p.x, z: p.z })); const lq = t - no - 0.75, lg = lq > 0 ? Math.min(1, lq / 0.2) : 0; HERO.head.rotation.z += 0.12 * k; HERO.body.rotation.x += lg * (0.07 * Math.sin(lq * 15) - 0.06); HERO.head.rotation.x -= lg * 0.12; HERO.root.updateMatrixWorld(true);
      const bc = loc(HERO, 0.02, 0.82 + 0.1 * k, 0.42); BOXP.visible = true; BOXP.position.copy(bc); BOXP.rotation.set(0, HERO.root.rotation.y, 0); BOXP.rotateX(Math.PI * 0.92 * k); BOXP.scale.setScalar(1); BOXP.updateMatrixWorld(true);
      reach(HERO, t, 'idle', {}, BOXP.localToWorld(V(-0.18, 0.12, 0)), BOXP.localToWorld(V(0.18, 0.12, 0))); },
      S_('drive', { focusOn: HERO, dofType: 'ms', lightAt: Dp(7.2, 1.0, -11.4), half: 2.4, bk: { key: [7.2, 1.2, -11.2], r: 3.2, dark: 0.35 } })); }

  // ================================================================ 3 trick: the warden's scanner skips his car (his hope); "Null! Good luck..."; he pays one ticket;
  // his address is linked to null; the envelopes pile up at his door; "Whose car is this? That's not even mine!"
  { const a = T(3, 'He') - 0.05, ra = T(3, 'read'), sk = T(3, 'skip'), b = T(3, 'blank,') + 0.1, c = T(3, 'Null!') - 0.12, d = T(3, 'Then') - 0.05, pd = T(3, 'paid'), pk = T(3, 'parking'), e = pk + 0.45;
    const ln = T(3, 'linked'), f = T(3, 'And', 3) - 0.05, env = T(3, 'envelopes'), pu = T(3, 'piling'), g = T(3, 'started') - 0.3, h = T(3, 'Whose') - 0.12, no_ = T(3, 'not'), i_ = T(4, 'So') - 0.05;
    const WA = Cp(-14.2, 0.14, -1.0), WB = Cp(-10.1, 0.14, -1.0), wk = (t) => k01(a + 0.1, ra - 0.1, t);
    const wardWalk = (t, q0, q1, t0, t1, ex) => { const k = k01(t0, t1, t); if (k > 0 && k < 1) X.walkTo(WARD, q0, q1, k, 0, 1, 0, 'walk', ex, t, {}); else pl(WARD, k <= 0 ? q0 : q1, face(k <= 0 ? q0 : q1, 0.6), 'idle', ex, t, { still: true, k2cam: 0.7 });
      carry(WARD, t, (q) => { const kk = k01(t0, t1, q); return { x: lerp(q0.x, q1.x, kk), z: lerp(q0.z, q1.z, kk) }; }); };
    // I: the city: the warden walks along the meters to his car and points the scanner at the NULL plate
    const aimH = (t) => act(t, ra - 0.05, 0, 1, { wind: 0.08, go: 0.25, over: 0.1, settle: 0.3 });
    add(a, b, 'city', hold(a, bz(CTY, [-10.6, 1.1, -0.7], 2.8, 112, 3, 40), [{ T: ra, f: 18, w: 2.2, tg: Cp(-9.9, 1.15, -0.6) }], { push: 0.0016, type: 'ms' }), (u, t) => {
      plateCity(PLATE); const k = aimH(t);
      wardWalk(t, WA, WB, a + 0.1, ra - 0.1, [[a, 'bored'], [ra - 0.2, 'focus'], [ra + 0.4, 'sceptical']]);
      if (t > ra - 0.1) { WARD.root.rotation.y = lerp(WARD.root.rotation.y, face(WB, 0.9), 1); WARD.face2cam(cam, 0.55); WARD.root.updateMatrixWorld(true); }
      const hp = loc(WARD, 0.28, 1.12 + 0.2 * k, 0.32 + 0.12 * k); HH.visible = true; HH.scale.setScalar(1); HH.position.copy(hp); HH.lookAt(Cp(-8.39, 0.5, 1.15)); HH.rotateY(Math.PI); HH.updateMatrixWorld(true);
      HH.userData.draw('s' + Math.round(k01(ra, sk, t) * 20), (x, w, hh) => N.drawHand(x, w, hh, { mode: 'scan', k: k01(ra, sk + 0.2, t), t }));
      reach(WARD, t, 'idle', {}, loc(WARD, -0.3, 0.95, 0.12), HH.localToWorld(V(0.0, -0.08, -0.03))); },
      S_('city', { xf: true, focusOn: WARD, dofType: 'ms', lightAt: Cp(-9.2, 1, -0.4), half: 3.2 }));
    // I2: the scanner in his hand: NULL ... NO RECORD ... SKIP CAR; then he walks on
    add(b, c, 'city', hold(b, { oy: 0, tg: Cp(-10.35, 1.38, -0.75), w: 0.8, yaw: -55, elev: 6, fov: 40 }, [{ T: sk, f: 14, w: 0.66 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      plateCity(PLATE); const p = WB; pl(WARD, p, face(p, 0), 'idle', [[b, 'focus'], [sk, 'bored']], t, { still: true, k2cam: 0.9 }); carry(WARD, t, () => ({ x: p.x, z: p.z }));
      const hp = loc(WARD, 0.06, 1.28, 0.42); HH.visible = true; HH.scale.setScalar(1.3); HH.position.copy(hp); faceCam(HH); HH.rotateX(-0.25); HH.updateMatrixWorld(true);
      const press = act(t, sk - 0.3, 0, 1, { wind: 0.04, go: 0.08, over: 0.02, settle: 0.1 }) - act(t, sk - 0.1, 0, 1, { wind: 0.02, go: 0.08, over: 0.02, settle: 0.1 });
      HH.userData.draw('s' + Math.round(k01(ra, sk + 0.25, t) * 20), (x, w, hh) => N.drawHand(x, w, hh, { mode: 'scan', k: k01(ra, sk + 0.25, t), t }));
      reach(WARD, t, 'idle', {}, HH.localToWorld(V(0.0, -0.1, 0.03)), HH.localToWorld(V(0.03, -0.05 - 0.01 * press, 0.035 - 0.012 * press))); },
      S_('city', { dofType: 'insert', focusAt: () => HH.getWorldPosition(V(0, 0, 0)), lightAt: Cp(-9.0, 1.2, -0.6), half: 1.6, arc: 0.5 }));
    // K: he, with a coffee outside the cafe, shouts after the warden, who walks away down the street
    const sh = (t) => act(t, c + 0.05, 0, 1, { wind: 0.1, wt: 0.1, go: 0.2, over: 0.12, settle: 0.3 }), gl = (t) => act(t, T(3, 'Good') - 0.05, 0, 1, { wind: 0.08, go: 0.2, over: 0.1, settle: 0.3 });
    const HK = Cp(-12.6, 0.14, -2.5);
    add(c, d, 'city', hold(c, bz(CTY, [-12.55, 1.42, -2.45], 1.3, -76, 2, 40), [{ T: T(3, 'system!') - 0.1, f: 16, w: 1.18 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      plateCity(PLATE); const k = sh(t), g2 = gl(t);
      pl(HERO, HK, face(HK, -0.35), 'idle', [[c, 'scheme'], [c + 0.15, 'laugh'], [T(3, 'Good'), 'grin'], [T(3, 'finding'), 'smug'], [T(3, 'your'), 'laugh'], [T(3, 'system!') + 0.2, 'grin']], t, { still: true, k2cam: 0.85 });
      carry(HERO, t, () => ({ x: HK.x, z: HK.z })); HERO.body.rotation.x -= 0.06 * k; HERO.head.rotation.z += 0.1 * g2; HERO.root.updateMatrixWorld(true);
      CUP.visible = true; CUP.position.copy(loc(HERO, -0.28, 0.98 + 0.12 * g2, 0.26)); CUP.rotation.set(0, 0, 0); CUP.updateMatrixWorld(true);
      reach(HERO, t, 'idle', {}, CUP.localToWorld(V(0, 0.05, 0.03)), loc(HERO, 0.18 + 0.2 * g2, 1.5 - 0.3 * g2 + 0.0 * k, 0.32));
      wardWalk(t, WB, Cp(-3.0, 0.14, -2.4), c - 0.3, d + 1.2, 'bored'); },
      S_('city', { focusOn: HERO, dofType: 'ms', lightAt: Cp(-12.5, 1.2, -2.4), half: 3.0 }));
    // L: at his car: he pulls the one small ticket from under the wiper
    const pull = (t) => act(t, pd - 0.15, 0, 1, { wind: 0.1, wt: 0.12, go: 0.3, over: 0.1, settle: 0.3 });
    const HL = Cp(-4.75, 0.14, -0.4);
    add(d, e, 'city', hold(d, bz(CTY, [-4.7, 1.05, 0.0], 2.0, 150, 3, 40), [{ T: pk - 0.1, f: 14, w: 1.8 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      plateCity(PLATE); const k = pull(t);
      pl(HERO, HL, face(HL, 0.25), 'idle', [[d, 'bored'], [pd - 0.1, 'sceptical'], [pd + 0.3, 'bored'], [pk, 'sceptical']], t, { still: true, k2cam: 0.7 });
      carry(HERO, t, () => ({ x: HL.x, z: HL.z })); HERO.body.rotation.x += 0.22 * (1 - k); HERO.root.updateMatrixWorld(true);
      const w0 = Cp(-4.82, 0.95, 0.42), w1 = loc(HERO, 0.1, 1.15, 0.36), tp = w0.clone().lerp(w1, k); TKW.visible = true; TKW.position.copy(tp); TKW.rotation.set(-Math.PI / 2 * (1 - k) - 0.3 * (1 - k), HERO.root.rotation.y, 0); TKW.updateMatrixWorld(true);
      reach(HERO, t, 'idle', {}, loc(HERO, -0.3, 0.95, 0.12), tp.clone().add(V(0, -0.04, 0))); },
      S_('city', { focusOn: HERO, dofType: 'ms', lightAt: Cp(-4.8, 1, 0), half: 2.6 }));
    // M: his phone: pay the $35 fine (PAY -> PAID), then the plate NULL gets linked to his address
    add(e, f, 'city', hold(e, { oy: 0, tg: Cp(-4.6, 1.45, -0.8), w: 0.8, yaw: 160, elev: 8, fov: 40 }, [{ T: ln - 0.05, f: 16, w: 0.7 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      plateCity(PLATE); pl(HERO, HL, face(HL, 0.25), 'idle', [[e, 'bored'], [e + 0.5, 'smug'], [e + 0.9, 'happy'], [ln - 0.3, 'surprised'], [ln + 0.15, 'shock'], [ln + 0.6, 'worried']], t, { still: true, k2cam: 0.7 }); carry(HERO, t, () => ({ x: HL.x, z: HL.z }));
      const pull = act(t, ln - 0.35, 0, 1, { wind: 0.08, go: 0.25, over: 0.1, settle: 0.3 }), nq = t - e - 0.55, nod = nq > 0 ? 0.12 * Math.sin(nq * 9) * Math.max(0, 1 - nq / 0.9) : 0;
      HERO.body.rotation.x += 0.12 * pull; HERO.head.rotation.x += nod; HERO.head.rotation.z += 0.06 * Math.sin(t * 2.2); HERO.root.updateMatrixWorld(true);
      const tap = act(t, e + 0.25, 0, 1, { wind: 0.04, go: 0.08, over: 0.02, settle: 0.1 }) - act(t, e + 0.45, 0, 1, { wind: 0.02, go: 0.08, over: 0.02, settle: 0.1 });
      PH.visible = true; PH.scale.setScalar(1.25); PH.position.copy(loc(HERO, 0.08, 1.15 + 0.1 * pull - 0.03 * nod, 0.38 + 0.08 * pull)); faceCam(PH); PH.rotateX(-0.35 + 0.15 * pull); PH.rotateZ(0.08 * Math.sin(t * 2.6)); PH.updateMatrixWorld(true);
      const mode = t < ln - 0.45 ? 'pay' : 'link', k = mode === 'pay' ? k01(e + 0.25, e + 0.45, t) : k01(ln - 0.4, T(3, 'null', 2) + 0.1, t);
      PH.userData.draw(mode + Math.round(k * 24), (x, w, hh) => N.drawPhone(x, w, hh, { mode, k }));
      reach(HERO, t, 'idle', {}, PH.localToWorld(V(-0.02, -0.06, 0.0)), PH.localToWorld(V(0.0, -0.02 - 0.0 * tap, 0.02 - 0.012 * tap))); },
      S_('city', { dofType: 'insert', focusAt: () => PH.getWorldPosition(V(0, 0, 0)), lightAt: Cp(-4.7, 1.1, -0.1), half: 1.6, arc: 0.5 }));
    // N: his hall: envelopes stream through the mail slot and land on the mat (low, close on the door)
    add(f, g, 'hall', hold(f, bz(HAL, [0.6, 0.62, -3.95], 1.0, -12, 8, 40), [{ T: env, f: 18, w: 0.9 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      hallProps(t, { t0: f + 0.15, n0: 0, rate: 26 }); },
      S_('hall', { xf: true, dofType: 'ms', focusAt: () => Hp(0.6, 0.6, -4.05), lightAt: Hp(0.6, 0.6, -3.7), half: 2.0, arc: 0.7 }));
    // O: wider: the pile grows knee-high; he walks in with his coffee mug, stops dead, stares
    const HW0 = Hp(-1.5, 0, -0.9), HW1 = Hp(-0.15, 0, -2.7), wkO = track([[g, 0], [g + 0.2, 0], [pu + 0.25, 1, (k) => 1 - (1 - k) ** 2]]);
    add(g, h, 'hall', hold(g, bz(HAL, [0.2, 0.95, -3.0], 2.9, 14, 6, 40), [{ T: pu + 0.2, f: 18, w: 2.5 }], { push: 0.0016, type: 'ms' }), (u, t) => {
      const nPour = Math.min(260, 60 + (t - g) * 42); hallProps(t, { t0: g, n0: 60, rate: 42, nmax: 260 });
      const k = wkO(t); if (k > 0 && k < 1) X.walkTo(HERO, HW0, HW1, k, 0, 1, 0, 'walk', 'bored', t, {}); else pl(HERO, k <= 0 ? HW0 : HW1, face(HW1, 0.5), 'idle', [[g, 'bored'], [pu + 0.2, 'surprised'], [pu + 0.5, 'shock'], [pu + 0.9, 'panic'], [pu + 1.2, 'shock']], t, { still: true, k2cam: 0.8 });
      carry(HERO, t, (q) => { const kk = wkO(q); return { x: lerp(HW0.x, HW1.x, kk), z: lerp(HW0.z, HW1.z, kk) }; }, { gain: 1.3 });
      const dropJ = act(t, pu + 0.3, 0, 1, { wind: 0.05, go: 0.15, over: 0.15, settle: 0.3 });
      MUG.visible = true; MUG.position.copy(loc(HERO, 0.3, 1.0 - 0.06 * dropJ, 0.22)); MUG.rotation.set(0, 0, -0.5 * dropJ); MUG.updateMatrixWorld(true);
      reach(HERO, t, 'idle', {}, loc(HERO, -0.3, 0.95 + 0.25 * dropJ, 0.15 + 0.1 * dropJ), MUG.localToWorld(V(0.05, 0.05, 0))); },
      S_('hall', { focusOn: HERO, dofType: 'ms', lightAt: Hp(0.3, 0.8, -3.0), half: 3.0 }));
    // P: THUMBNAIL. Close: knee-deep in the pile, he holds a stranger's ticket up beside his face: "Whose car is this? That's not even mine!"
    const KP = Hp(1.18, 0, -3.3), up = (t) => act(t, h + 0.05, 0, 1, { wind: 0.08, wt: 0.1, go: 0.22, over: 0.12, settle: 0.3 }), shk = (t) => act(t, no_ - 0.08, 0, 1, { wind: 0.06, go: 0.14, over: 0.14, settle: 0.25 });
    add(h, i_, 'hall', hold(h, bz(HAL, [1.08, 1.0, -3.3], 0.98, -10, 2, 40), [{ T: no_ - 0.1, f: 16, w: 0.92 }], { push: 0.0012, type: 'cu' }), (u, t) => {
      hallProps(t, { n0: 230, t0: h, rate: 6, nmax: 300 }); const k = up(t), s = shk(t);
      pl(HERO, KP, -Math.PI / 2 - 0.25, 'kneel', [[h, 'angry'], [T(3, 'this?'), 'panic'], [T(3, "That's") - 0.05, 'shock'], [no_, 'angry'], [T(3, 'mine!'), 'panic']], t, { still: true, k2cam: 0.85 });
      carry(HERO, t, () => ({ x: KP.x, z: KP.z })); HERO.body.rotation.x -= 0.05 * s; HERO.head.rotation.z += 0.06 * s; HERO.root.updateMatrixWorld(true);
      TK[0].visible = true; TK[0].position.copy(loc(HERO, -0.36, 1.05 + 0.32 * k, 0.32)); faceCam(TK[0]); TK[0].rotateZ(-0.12 + 0.04 * Math.sin(t * 7) * s); TK[0].scale.setScalar(1.6); TK[0].updateMatrixWorld(true);
      reach(HERO, t, 'kneel', { q: 1 }, TK[0].localToWorld(V(0.0, -0.065, 0.01)), loc(HERO, 0.32, 1.2 + 0.2 * s, 0.34)); },
      S_('hall', { focusOn: HERO, dofType: 'cu', lightAt: Hp(1.0, 1.0, -3.3), half: 2.0 }));
    X.THUMB = +(T(3, 'this?') + 0.1).toFixed(2); }

  // ================================================================ 4 mystery: sitting on the pile, baffled; envelopes slide off it
  { const a = T(4, 'So') - 0.05, b = T(5, 'You') - 0.05, wh = T(4, 'why'), ev = T(4, 'every'), hi = T(4, 'him?');
    const SP = Hp(0.62, 0, -3.55);
    add(a, b, 'hall', hold(a, bz(HAL, [0.62, 0.9, -3.55], 1.5, 6, 6, 40), [{ T: hi - 0.2, f: 20, w: 1.3 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      const slides = []; for (let i = 0; i < 6; i++) { const T0 = a + 0.4 + i * 0.42, s = t - T0; if (s < 0) continue; const k = Math.min(1, s / 0.5), [lx, ly, lz] = landAt(300 + i * 7);
        slides.push({ p: Hp(lx + 0.35 * k * Math.sign(lx - 0.6 || 1), fall(Math.max(0, s - 0.25), ly + 0.2, 0.01, [0.03]), lz + 0.25 * k), r: [-Math.PI / 2, 0, hash(i) * 6 + k] }); }
      hallProps(t, { n0: 340, t0: a, rate: 0 }, slides);
      const ch = act(t, ev - 0.1, 0, 1, { wind: 0.1, go: 0.3, over: 0.1, settle: 0.35 });
      pl(HERO, SP, face(SP, 0.1), 'sit', [[a, 'sceptical'], [wh, 'worried'], [ev, 'sceptical'], [ev + 0.45, 'focus'], [hi - 0.1, 'worried'], [hi + 0.3, 'sceptical']], t, { seat: 0.42, edge: 0.18, still: true, k2cam: 0.85 });
      HERO.head.rotation.z += 0.1 * Math.sin(t * 1.3) * ch; HERO.root.updateMatrixWorld(true);
      TK[1].visible = true; TK[1].position.copy(loc(HERO, -0.2, 0.62, 0.4)); faceCam(TK[1]); TK[1].rotateZ(0.3); TK[1].scale.setScalar(1); TK[1].updateMatrixWorld(true);
      reach(HERO, t, 'sit', { seat: 0.42, edge: 0.18 }, TK[1].localToWorld(V(-0.03, -0.05, 0.01)), loc(HERO, 0.25, 0.62, 0.35).lerp(loc(HERO, 0.08, 1.42, 0.3), ch)); },
      S_('hall', { focusOn: HERO, dofType: 'ms', lightAt: Hp(0.6, 0.8, -3.5), half: 2.4 }));
    X.carried = [...(X.carried || [])]; }

  // ================================================================ 5 see: the warden can't read a mud-caked plate; the handheld fills the gap with NULL;
  // a real plate said null; OWNER FOUND: his address, the fine prints
  { const a = T(5, 'You') - 0.05, b = T(5, 'the') - 0.1, c = T(5, 'Now') - 0.24, d = T(5, 'so') - 0.15, e = T(6, "It's") - 0.05, rd = T(5, 'read'), fl = T(5, 'filled'), nu = T(5, 'null.'), mt = T(5, 'matched');
    const WK = Cp(-2.95, 0, 0.72), WKY = () => { const a1 = X.yawTo(WK, Cp(-2.39, 0, 1.15)), a2 = face(WK); return a1 + Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)) * 0.55; };
    // R: he crouches at the car's plate, squints, rubs at the mud with his thumb: nothing readable
    const rub = (t) => (t > rd ? 0.025 * Math.sin((t - rd) * 11) * Math.min(1, (t - rd) / 0.2) : 0);
    add(a, b, 'city', hold(a, bz(CTY, [-2.7, 0.72, 1.0], 1.7, -38, 3, 40), [{ T: rd - 0.1, f: 16, w: 1.5 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      const q = 1;
      pl(WARD, WK, WKY(), 'kneel', [[a, 'focus'], [rd - 0.2, 'sceptical'], [rd + 0.3, 'focus'], [rd + 0.7, 'stern']], t, { still: true, k2cam: 0.6, q });
      carry(WARD, t, () => ({ x: WK.x, z: WK.z })); WARD.body.rotation.x += 0.16 * q; WARD.root.updateMatrixWorld(true);
      HH.visible = true; HH.scale.setScalar(1); HH.position.copy(loc(WARD, -0.26, 0.55, 0.3)); HH.rotation.set(0, WARD.root.rotation.y, 0); HH.rotateX(-0.6); HH.updateMatrixWorld(true); HH.userData.print(0);
      HH.userData.draw('b0' + Math.floor(t * 3) % 2, (x, w, hh) => N.drawHand(x, w, hh, { mode: 'blank', fill: 0, t }));
      reach(WARD, t, 'kneel', { q }, HH.localToWorld(V(0, -0.08, -0.03)), Cp(-2.43, 0.52 + rub(t), 1.15 + rub(t) * 0.5)); },
      S_('city', { xf: true, focusOn: WARD, dofType: 'ms', lightAt: Cp(-2.8, 0.8, 1.2), half: 2.4 }));
    // S: the handheld in his hand, the muddy plate blurred behind: PLATE [ empty ] ... the computer fills the gap: NULL
    add(b, c, 'city', hold(b, { oy: 0, tg: Cp(-3.0, 0.95, 1.1), w: 0.85, yaw: -35, elev: 10, fov: 40 }, [{ T: fl + 0.3, f: 14, w: 0.72 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      pl(WARD, WK, WKY(), 'kneel', 'focus', t, { still: true, k2cam: 0.6 }); carry(WARD, t, () => ({ x: WK.x, z: WK.z })); WARD.body.rotation.x += 0.16; WARD.root.updateMatrixWorld(true);
      HH.visible = true; HH.scale.setScalar(1.3); HH.position.copy(loc(WARD, -0.02, 0.82, 0.4)); faceCam(HH); HH.rotateX(-0.2); HH.updateMatrixWorld(true); HH.userData.print(0);
      const fill = k01(fl + 0.35, fl + 0.45, t); HH.userData.draw('b' + Math.round(fill) + (Math.floor(t * 3) % 2), (x, w, hh) => N.drawHand(x, w, hh, { mode: 'blank', fill, t }));
      reach(WARD, t, 'kneel', { q: 1 }, HH.localToWorld(V(-0.01, -0.1, 0.02)), HH.localToWorld(V(0.03, -0.06, 0.03))); },
      S_('city', { dofType: 'insert', focusAt: () => HH.getWorldPosition(V(0, 0, 0)), lightAt: Cp(-3.0, 0.8, 1.3), half: 1.6, arc: 0.5 }));
    // T: his plate, real: NULL, in the low gold sun on his drive; he gives it a polish with a rag
    add(c, d, 'drive', hold(c, bz(DRV, [7.7, 0.95, 1.25], 1.5, 10, 2, 40), [{ T: T(5, 'null', 2) - 0.1, f: 14, w: 1.3 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      plateOn(PLATE, 0); PLATE.userData.screws.forEach(s => (s.rotation.z = 0)); const P0 = Dp(8.0, 0.12, 1.55);
      pl(HERO, P0, -Math.PI / 2 + 0.35, 'kneel', [[c, 'smug'], [c + 0.45, 'grin'], [c + 0.9, 'happy'], [c + 1.3, 'grin']], t, { still: true, k2cam: 0.62 }); carry(HERO, t, () => ({ x: P0.x, z: P0.z })); HERO.body.rotation.x += 0.12; HERO.root.updateMatrixWorld(true);
      const rp = PC.clone().add(V(0.19 + 0.03 * Math.cos(t * 7), 0.03 * Math.sin(t * 7), 0.012)); RAG.visible = true; RAG.position.copy(rp); RAG.rotation.set(Math.PI / 2, 0, 0.3 * Math.sin(t * 7)); RAG.updateMatrixWorld(true);
      reach(HERO, t, 'kneel', { q: 1 }, loc(HERO, -0.22, 0.6, 0.2), rp.clone().add(V(0, 0, 0.02))); },
      S_('drive', { xf: true, focusOn: HERO, dofType: 'ms', lightAt: Dp(7.6, 0.8, 1.2), half: 2.2 }));
    // U: back at the muddy car: the handheld finds the owner of NULL: 1428 PALM DRIVE; the fine prints out of the top
    add(d, e, 'city', hold(d, { oy: 0, tg: Cp(-3.2, 1.32, 1.55), w: 0.95, yaw: -30, elev: 6, fov: 40 }, [{ T: mt, f: 16, w: 0.8 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      const WS = Cp(-3.05, 0, 1.25); pl(WARD, WS, face(WS, 0.2), 'idle', [[d, 'bored'], [mt, 'focus'], [mt + 0.4, 'smug']], t, { still: true, k2cam: 0.6 }); carry(WARD, t, () => ({ x: WS.x, z: WS.z }));
      HH.visible = true; HH.scale.setScalar(1.3); HH.position.copy(loc(WARD, 0.0, 1.15, 0.42)); faceCam(HH); HH.rotateX(-0.2); HH.updateMatrixWorld(true);
      const k = k01(d + 0.1, mt + 0.35, t), pr = k01(mt + 0.1, e - 0.1, t); HH.userData.print(pr);
      HH.userData.draw('m' + Math.round(k * 20), (x, w, hh) => N.drawHand(x, w, hh, { mode: 'match', k }));
      reach(WARD, t, 'idle', {}, HH.localToWorld(V(-0.01, -0.1, 0.02)), HH.localToWorld(V(0.03, -0.06, 0.03))); },
      S_('city', { xf: true, dofType: 'insert', focusAt: () => HH.getWorldPosition(V(0, 0, 0)), lightAt: Cp(-3.0, 1.0, 1.3), half: 1.8, arc: 0.6 })); }

  // ================================================================ 6 analogy: the dog called Nobody; nobody ate the cake; Mum points at the dog
  { const a = T(6, "It's") - 0.05, b = T(6, 'then') - 0.12, c = T(7, 'He') - 0.05, nb = T(6, 'Nobody,'), bl = T(6, 'blamed'), sy = T(6, 'says'), ate = T(6, 'ate');
    const DB = Kp(-2.6, 0.12, -0.9), SG = Kp(-3.18, 0.95, -0.9), CK = Kp(-0.3, 0.8, -1.72);
    const dogAt = (t, ex, guilt = 0, wag = 1) => { DOG.root.visible = true; DOG.root.position.copy(DB); DOG.root.rotation.set(0, 0.7, 0); DOG.face2cam(cam, 0.4); DOG.pose('sit', t); DOG.face(ex, t);
      DOG.head.rotation.x = 0.25 * guilt; dogEars.forEach(e => { e.rotation.x = 0.1 + 0.9 * guilt; }); if (dogTail) dogTail.rotation.z = Math.sin(t * 11) * 0.5 * wag; DOG.root.updateMatrixWorld(true); };
    const kitProps = () => { SIGN.visible = true; SIGN.position.copy(SG); SIGN.rotation.set(0, Math.PI / 2, 0); SIGN.updateMatrixWorld(true); CAKE.visible = true; CAKE.position.copy(CK); CAKE.rotation.set(0, 0.4, 0); CAKE.updateMatrixWorld(true); };
    // V: low on the dog in its bed, the painted NOBODY sign over it; tail going
    add(a, b, 'kitchen', hold(a, bz(HAL, [12 - 2.75, 0.55, -0.9], 1.1, 58, 3, 40), [{ T: nb - 0.1, f: 16, w: 0.98 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      kitProps(); dogAt(t, t > nb ? 'happy' : 'neutral', 0, 1); },
      S_('hall', { xf: true, dofType: 'ms', focusAt: () => DOG.head.getWorldPosition(V(0, 0, 0)), lightAt: Kp(-2.6, 0.6, -0.9), half: 2.2 }));
    // W: Mum at the table with the empty cake plate; the kid (icing on his hand) shrugs "nobody"; Mum turns and points at the dog; the dog's ears drop
    const MP = Kp(-1.2, 0, -0.5), KP2 = Kp(-0.5, 0, -0.55), pt = (t) => act(t, ate - 0.35, 0, 1, { wind: 0.12, wt: 0.12, go: 0.22, over: 0.12, settle: 0.35 }), shr = (t) => act(t, sy - 0.15, 0, 1, { wind: 0.08, go: 0.2, over: 0.1, settle: 0.3 });
    add(b, c, 'kitchen', hold(b, bz(HAL, [12 - 1.6, 0.95, -1.0], 2.3, 35, 8, 40), [{ T: ate - 0.1, f: 20, w: 2.05, tg: Kp(-1.85, 0.9, -0.85) }], { push: 0.0016, type: 'ms' }), (u, t) => {
      kitProps(); const p = pt(t), s = shr(t);
      dogAt(t, p > 0.3 ? 'worried' : 'happy', clamp(p * 1.2), 1 - clamp(p * 1.5));
      pl(MUM, MP, face(MP, p > 0.2 ? -1.0 * p : 0.25), p > 0.1 ? 'idle' : 'hips', [[b, 'stern'], [bl, 'angry'], [sy, 'sceptical'], [ate - 0.2, 'angry'], [ate + 0.3, 'stern']], t, { still: true, k2cam: 0.75 });
      carry(MUM, t, () => ({ x: MP.x, z: MP.z }));
      if (p > 0.1) reach(MUM, t, 'idle', {}, loc(MUM, -0.25, 0.98, 0.0), DB.clone().add(V(0.6, 0.9, 0.1)).lerp(loc(MUM, 0.25, 0.98, 0.0), 1 - p));
      pl(KID, KP2, face(KP2, -0.2), s > 0.3 ? 'shrug' : 'idle', [[b, 'grin'], [sy - 0.1, 'happy'], [sy + 0.3, 'grin'], [ate, 'scheme'], [ate + 0.4, 'grin']], t, { still: true, k2cam: 0.85 });
      carry(KID, t, () => ({ x: KP2.x, z: KP2.z }), { gain: 0.6 }); if (s <= 0.3) reach(KID, t, 'idle', {}, loc(KID, -0.2, 0.95, 0.2), loc(KID, 0.1, 1.45 + 0.05 * Math.sin(t * 5), 0.3)); },
      S_('hall', { dofType: 'ms', focusOn: MUM, lightAt: Kp(-1.2, 0.9, -1.0), half: 3.4 })); }

  // ================================================================ 7 payoff: he could have changed it: screwdriver up... no. He pats the plate, grins; inside, the envelopes keep coming
  { const a = T(7, 'He') - 0.05, bt = T(7, 'But'), kp = T(7, 'kept'), b = T(7, 'tickets') - 0.3, c = T(8, 'Genius') - 0.05, ch = T(7, 'changed');
    const P0 = Dp(7.98, 0.12, 1.62);
    add(a, b, 'drive', hold(a, bz(DRV, [7.85, 1.3, 1.35], 1.85, 14, 3, 40), [{ T: kp - 0.1, f: 16, w: 1.65 }], { push: 0.0018, type: 'ms' }), (u, t) => {
      plateOn(PLATE, 0); PLATE.userData.screws.forEach(s => (s.rotation.z = 0));
      const up = act(t, ch - 0.3, 0, 1, { wind: 0.1, go: 0.3, over: 0.1, settle: 0.3 }), no = act(t, bt - 0.1, 0, 1, { wind: 0.08, go: 0.3, over: 0.1, settle: 0.3 }), pat = Math.max(0, Math.sin((t - kp) * 16)) * (t > kp && t < kp + 0.42 ? 1 : 0);
      pl(HERO, P0, -Math.PI / 2 + 0.5, 'idle', [[a, 'focus'], [ch, 'sceptical'], [bt - 0.1, 'focus'], [bt + 0.2, 'scheme'], [kp, 'grin'], [kp + 0.4, 'laugh'], [kp + 0.8, 'smug']], t, { still: true, k2cam: 0.7 });
      carry(HERO, t, () => ({ x: P0.x, z: P0.z })); HERO.body.rotation.x += 0.3 * up * (1 - no) + 0.25 * (act(t, kp - 0.28, 0, 1, { wind: 0.06, go: 0.25, over: 0.08, settle: 0.3 }) - act(t, kp + 0.55, 0, 1, { wind: 0.05, go: 0.35, over: 0.06, settle: 0.35 })); HERO.root.updateMatrixWorld(true);
      const tipP = screwW(PLATE, 1).add(V(0.0, 0.0, 0.006)), dir = V(0.7, 0.2, 0.68).normalize(), hold_ = loc(HERO, 0.3, 1.0, 0.3);
      const tp = hold_.clone().lerp(tipP, up * (1 - no)); aim(SDRV, tp, dir, 0); if (no > 0.5) { SDRV.position.copy(loc(HERO, -0.32, 0.95, 0.15)); SDRV.updateMatrixWorld(true); }
      const patP = PC.clone().add(V(0.06, 0.02, 0.03 + 0.05 * (1 - pat)));
      reach(HERO, t, 'idle', {}, no > 0.5 ? loc(HERO, -0.32, 0.95, 0.15) : loc(HERO, -0.3, 0.95, 0.12), no > 0.5 ? patP.lerp(loc(HERO, 0.3, 1.0, 0.3), clamp((t - kp - 0.6) / 0.4)) : tp.clone().addScaledVector(dir, 0.26)); },
      S_('drive', { xf: true, focusOn: HERO, dofType: 'ms', lightAt: Dp(7.8, 0.9, 1.3), half: 2.4 }));
    // Z: the hall: the pile at the door is bigger still, and the slot keeps on pouring; he strolls past with his mug, shaking his head, grinning
    const H0 = Hp(-1.6, 0, -1.2), H1 = Hp(-0.55, 0, -2.5), wk = track([[b, 0], [b + 0.1, 0], [c - 0.3, 1]]);
    add(b, c, 'hall', hold(b, bz(HAL, [-0.2, 0.95, -2.9], 3.0, 16, 5, 40), [{ T: T(7, 'coming.') - 0.1, f: 16, w: 2.7 }], { push: 0.0016, type: 'ms' }), (u, t) => {
      hallProps(t, { t0: b, n0: 340, rate: 28, nmax: 420 }); const k = wk(t);
      if (k > 0 && k < 1) X.walkTo(HERO, H0, H1, k, 0, 1, 0, 'walk', 'grin', t, {}); else pl(HERO, k <= 0 ? H0 : H1, face(H1, 0.4), 'idle', [[b, 'grin'], [c - 0.3, 'laugh']], t, { still: true, k2cam: 0.8 });
      carry(HERO, t, (q) => { const kk = wk(q); return { x: lerp(H0.x, H1.x, kk), z: lerp(H0.z, H1.z, kk) }; }); HERO.head.rotation.z += 0.08 * Math.sin(t * 6); HERO.root.updateMatrixWorld(true);
      MUG.visible = true; MUG.position.copy(loc(HERO, 0.3, 1.02, 0.22)); MUG.rotation.set(0, 0, 0); MUG.updateMatrixWorld(true); reach(HERO, t, 'idle', {}, loc(HERO, -0.3, 0.95, 0.12), MUG.localToWorld(V(0.05, 0.05, 0))); },
      S_('hall', { xf: true, focusOn: HERO, dofType: 'ms', lightAt: Hp(0.2, 0.8, -3.0), half: 3.0 })); }

  // ================================================================ 8 CTA: leaning on his car by the NULL plate: a grin, a wince, a shrug
  { const a = T(8, 'Genius') - 0.05, ge = T(8, 'Genius'), te = T(8, 'terrible'), tl = T(8, 'Tell'), b = X.DUR + 0.5;
    const P0 = Dp(8.45, 0.12, 1.35), M0 = Dp(6.0, 0.12, -1.2), M1 = Dp(5.3, 0.12, -6.4);
    add(a, b, 'drive', hold(a, bz(DRV, [7.8, 1.1, 1.0], 2.0, 22, 3, 40), [{ T: tl - 0.1, f: 20, w: 1.8 }], { push: 0.0016, type: 'ms' }), (u, t) => {
      plateOn(PLATE, 0); PLATE.userData.screws.forEach(s => (s.rotation.z = 0));
      const g = act(t, ge - 0.1, 0, 1, { wind: 0.1, go: 0.22, over: 0.1, settle: 0.3 }), s = act(t, te - 0.15, 0, 1, { wind: 0.1, go: 0.22, over: 0.12, settle: 0.3 });
      pl(HERO, P0, face(P0, -0.3), 'idle', [[a, 'smug'], [ge + 0.1, 'grin'], [te - 0.1, 'sceptical'], [te + 0.35, 'worried'], [tl, 'scheme'], [T(8, 'comments.'), 'laugh']], t, { still: true, k2cam: 0.9 });
      carry(HERO, t, () => ({ x: P0.x, z: P0.z })); HERO.head.rotation.z += 0.1 * g - 0.16 * s; HERO.root.updateMatrixWorld(true);
      reach(HERO, t, 'idle', {}, loc(HERO, -0.36, 1.05 + 0.45 * g - 0.1 * s, 0.3), loc(HERO, 0.36, 1.0 + 0.5 * s, 0.3));
      },
      S_('drive', { xf: true, focusOn: HERO, dofType: 'ms', lightAt: Dp(7.9, 1, 1.2), half: 3.0 })); }
  X.inside = X.inside.filter(Boolean);
  X.chipFn = (t) => { const ca = T(2, 'California,'); if (t >= ca - 0.05 && t < ca + 1.6) return ['CALIFORNIA', clamp((t - ca + 0.05) / 0.15) * clamp((ca + 1.6 - t) / 0.2)]; return null; };
}
