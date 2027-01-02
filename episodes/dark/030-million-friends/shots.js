// 030 million friends (Sluth), all 14 beats. Sets are Blender bakes: apt (apt2005, home), office (webhq2005), girl (flat2020), court (uscourt),
// plus a backdrop set for the locker drawing. Every event is keyed to words (T(beat, word)); every value is a pure function of t.
import { loadBakedSet } from '../../../prototypes/blender-sets/bakedset.js';
import * as WB from '../../../prototypes/ricks-look/web2005.js';
import * as CY from '../../../prototypes/ricks-look/crypto2022.js';
import { screenTex } from '../../../prototypes/ricks-look/crime2020.js';
import { gavel } from '../../../prototypes/ricks-look/props.js';
export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, wp, shot, hold, makeSticky, fx, cam, LOOK, talk, SEAT } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  // ---------------------------------------------------------------- sets
  const SD = '../../../prototypes/blender-sets/sets/';
  const load = async (name, dir, look, classes) => { const G = await loadBakedSet(THREE, SD + dir + '/'); const M = G.userData.mats;
    Object.assign(G.userData, { indoors: true, baked: true, marks: {}, mirror: [], castAtlas: LOOK[look].castAtlas || [], classes: Object.fromEntries(Object.entries(classes).map(([k, l]) => [k, l.map(a => M[a]).filter(Boolean)])), skipTone: [G.getObjectByName('atlas_e')].filter(Boolean) });
    X.addSet(name, G); return G; };
  const APT = await load('apt', 'apt2005', 'apt', { wall: ['a', 'b'], wood: ['c'], paint: ['d'] });
  const OFF = await load('office', 'webhq2005', 'office', { wall: ['a', 'b'], paint: ['c', 'd'] });
  const GRL = await load('girl', 'flat2020', 'girl', { wall: ['a'], wood: ['b'], cloth: ['c'] });
  const CRT_ = await load('court', 'uscourt', 'court', { wall: ['a', 'b'], wood: ['c'], paint: ['d'] });
  GRL.userData.skipTone = [GRL.getObjectByName('atlas_d')].filter(Boolean);
  const PLT = X.addSet('plate', new THREE.Group()); Object.assign(PLT.userData, { indoors: true, marks: {}, mirror: [] });
  const A = (x, y, z) => wp(APT, V(x, y, z)), O = (x, y, z) => wp(OFF, V(x, y, z)), Gf = (x, y, z) => wp(GRL, V(x, y, z)), Q = (x, y, z) => wp(CRT_, V(x, y, z)), Pp = (x, y, z) => wp(PLT, V(x, y, z));
  const COMPS = APT.getObjectByName('atlas_d');
  // ---------------------------------------------------------------- live screens
  const plate = (G, c, n, w, h, px = 768, o = {}) => { const s = screenTex(THREE, px, Math.round(px * h / w)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: s.t, toneMapped: false }));
    const off = o.off || 0.004; m.position.set(c[0] + n[0] * off, c[1] + n[1] * off, c[2] + n[2] * off); G.add(m); m.updateMatrixWorld(true); m.lookAt(wp(G, V(c[0] + n[0], c[1] + n[1], c[2] + n[2]))); m.userData.noInk = m.userData.noCheck = m.userData.noFit = true; m.userData.noTone = true;
    let last = null; return { m, s, c, n, draw(key, fn) { if (key === last) return; last = key; fn(s.x, s.c.width, s.c.height); s.t.needsUpdate = true; } }; };
  const CRTc = [-1.981, 1.053, -2.857], CRTn = [0.940, 0, 0.342];
  const CRT = plate(APT, CRTc, CRTn, 0.38, 0.29, 768), CRT2 = plate(APT, [-2.113, 0.994, -3.974], [0.774, 0, 0.633], 0.28, 0.21, 384), LAPA = plate(APT, [-1.398, 0.877, -4.146], [-0.142, 0.315, 0.939], 0.29, 0.19, 384);
  const WALL = plate(OFF, [-1.25, 1.62, -5.45], [0, 0, 1], 2.5, 1.4, 1280), L2A = plate(OFF, [-2.999, 1.055, -2.308], [0.282, 0, -0.96], 0.32, 0.24, 640);
  const OSCR = [[-2.72, -0.858, 1], [-1.957, -0.983, 1], [1.957, -0.983, -1], [2.999, -0.858, -1], [-1.957, -2.433, 1], [1.957, -2.433, -1], [2.999, -2.308, -1]].map(([x, z, s]) => plate(OFF, [x, 1.055, z], [0.282 * s, 0, -0.96], 0.32, 0.24, 256));
  const EVS = plate(CRT_, [2.94, 1.55, -1.52], [-0.43, 0, 0.9], 1.0, 0.58, 1024, { off: 0.045 });
  const LOCK = plate(PLT, [0, 1.6, 0], [0, 0, 1], 2.4, 4.0, 1080);
  const r15 = (t) => Math.round(t * 15) / 15, k01 = (a, b, t) => clamp((t - a) / (b - a)), T = (b, w, n) => WT(b, w, n);
  const SAMYAV = { hair: '#2a1a14', shirt: '#ff7a1a', bg: '#ffd23a' }, JESSAV = { hair: '#7a3a1a', shirt: '#e03a8a', bg: '#9fd0ff' };
  // friend count: 73 before, a few by the trick, 2,000 by lunch, a million by evening
  const pops = (t, t0, every, n, o = {}) => { const out = []; for (let i = 0; i < n; i++) { const tp = t0 + i * every, k = (t - tp) / 0.7; if (k > 0 && k < 1) out.push({ x: (o.x0 ?? 0.55) + 0.32 * WB_h(i), y: (o.y0 ?? 0.75) - 0.35 * k, k: k < 0.8 ? k * 2 : (1 - k) * 5, text: o.text || '+1 FRIEND' }); } return out; };
  const WB_h = (i) => { const v = Math.sin(i * 91.3 + 7.7) * 43758.5; return v - Math.floor(v); };
  // ---------------------------------------------------------------- office lights: LEDs blink out of step, the beacon spins once the power is off
  const LEDS = OFF.children.filter(c => /^glow_led[gba]_/.test(c.name)), REDL = OFF.children.filter(c => /^glow_redl_/.test(c.name)), STRIPS = OFF.children.filter(c => /^glow_bulbc?_glow(strip|srv)/.test(c.name));
  const LEDC = { g: '#3cff6a', b: '#3aa8ff', a: '#ffb028' };
  const LEVER = WB.lever(THREE); LEVER.position.set(0.845, 1.38, -5.42); OFF.add(LEVER); LEVER.userData.cls = 'paint';
  const BEAC = WB.beacon(THREE); BEAC.position.set(0.62, 2.6, -5.38); OFF.add(BEAC);
  const OFFT = T(6, 'Now') + 0.12;   // the moment the boss's lever hits OFF
  OFF.userData.update = (t) => { const off = t >= OFFT && t < 999; LEDS.forEach((c, i) => { const ch = c.name[8], ph = +c.name.slice(-1); const on = off ? 0 : (Math.sin(t * (5 + ph) + ph * 1.7 + i) > -0.2 ? 1 : 0.15);
      c.traverse(q => { if (q.isMesh) q.material.color.set(LEDC[ch]).multiplyScalar(0.3 + 1.6 * on); }); });
    REDL.forEach((c, i) => c.traverse(q => { if (q.isMesh) q.material.color.set('#ff3020').multiplyScalar(off ? 1.2 + 1.2 * Math.max(0, Math.sin(t * 11 + i)) : 0.9); }));
    STRIPS.forEach(c => c.traverse(q => { if (q.isMesh) q.material.color.set('#eaf4ff').multiplyScalar(off ? 0.15 : 2.2); }));
    BEAC.userData.spin(t, off ? 1 : 0); LEVER.userData.set(X.leverK ? X.leverK(t) : 0); };
  // ---------------------------------------------------------------- cast
  const R = X.RICH, mk = (s) => X.addCast(makeSticky(THREE, { rich: R, ...s }));
  const TEE = { base: '#ff7a1a', collar: '#e05a10', trousers: '#2a3a6a' };
  const SAMY = mk({ seed: 301, costume: TEE, sleeve: '#ff7a1a', legC: '#2a3a6a', hat: 'none', hair: '#2a1a14', hairStyle: 'side', brows: 'thick' });
  const SAMYS = mk({ seed: 301, costume: { base: '#f2efe8', coat: '#3a4258', cravat: '#2a5ab0', trousers: '#3a4258' }, sleeve: '#3a4258', legC: '#3a4258', hat: 'none', hair: '#2a1a14', hairStyle: 'side', brows: 'thick' });
  const JESS = mk({ seed: 302, costume: { base: '#e03a8a', collar: '#c02a70', trousers: '#3a3a8a' }, sleeve: '#e03a8a', legC: '#3a3a8a', hat: 'none', hair: '#7a3a1a', hairStyle: 'bun' });
  const BOSS = mk({ seed: 303, costume: { base: '#f2efe8', coat: '#3a4a6a', cravat: '#c8261c', trousers: '#2a3040' }, sleeve: '#3a4a6a', legC: '#2a3040', hat: 'none', hair: '#8a7a70', hairStyle: 'side', glasses: true, tache: true });
  const ENG = [['#2fb0a8', '#1a1214', 'bowl'], ['#7a5ae0', '#d8b060', 'bob'], ['#3a8a3a', '#5a3a20', 'side']].map(([c, h, s], i) => mk({ seed: 304 + i, costume: { base: c, collar: c, trousers: '#2a2a3a' }, sleeve: c, legC: '#2a2a3a', hat: 'none', hair: h, hairStyle: s, glasses: i === 1 }));
  const AGT = [0, 1, 2].map(i => mk({ seed: 310 + i, costume: { base: '#f2efe8', coat: '#1e2230', cravat: '#1e2230', trousers: '#1e2230' }, sleeve: '#1e2230', legC: '#1e2230', hat: 'none', hair: ['#2a1c14', '#d8b060', '#1a1214'][i], hairStyle: ['side', 'bob', 'bowl'][i], glasses: i !== 1 }));
  const JUDGE = mk({ seed: 320, costume: { base: '#1a1a1e', coat: '#1a1a1e', cravat: '#f2efe8', trousers: '#1a1a1e' }, sleeve: '#1a1a1e', legC: '#1a1a1e', hat: 'none', hair: '#e8e4dc', hairStyle: 'side', glasses: true });
  SAMY.setTalk(talk('samy')); JESS.setTalk(talk('girl')); BOSS.setTalk(talk('boss')); AGT[0].setTalk(talk('agent'));
  // ---------------------------------------------------------------- props
  const prop = (o, cls) => { o.userData.cls = cls; return X.addProp(o); };
  const GLAP = prop(CY.laptop(THREE, { w: 0.42, px: 768 }), 'metal');
  const BOX = [0, 1].map(() => prop(WB.evidenceBox(THREE, { w: 0.5, h: 0.3, d: 0.4 }), 'paper')), BCRT = prop(WB.crt(THREE, { w: 0.3 }), 'paint'), BTOW = prop(WB.tower(THREE), 'paint');
  const SHEET = prop(WB.card(THREE, { w: 0.3, h: 0.4, px: 512 }), 'paper'), CG = prop(WB.card(THREE, { w: 0.34, h: 0.26, px: 512, back: '#2fb05a' }), 'paper'), CI = prop(WB.card(THREE, { w: 0.34, h: 0.26, px: 512, back: '#e0362a' }), 'paper');
  const GAV = prop(gavel(THREE), 'wood'); GAV.traverse(o => { o.userData.noCheck = true; });
  BCRT.userData.draw((x, w, h) => { x.fillStyle = '#10182a'; x.fillRect(0, 0, w, h); }, 'off');
  SHEET.userData.draw((x, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d3f9e'; x.fillRect(0, 0, w, h * 0.12); x.font = `800 ${h * 0.06}px Poppins`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('MySpace', w / 2, h * 0.085);
    WB.drawAvatar(x, w / 2, h * 0.32, w * 0.16, SAMYAV); x.font = `800 ${h * 0.13}px Poppins`; x.lineWidth = h * 0.02; x.strokeStyle = '#17121c'; x.fillStyle = '#ffd23a'; x.strokeText('1,000,000', w / 2, h * 0.66); x.fillText('1,000,000', w / 2, h * 0.66);
    x.font = `800 ${h * 0.08}px Poppins`; x.fillStyle = '#1d2a4a'; x.fillText('FRIENDS', w / 2, h * 0.78); x.fillStyle = '#c3cde0'; for (let i = 0; i < 2; i++) x.fillRect(w * 0.15, h * (0.85 + i * 0.05), w * 0.7, h * 0.02); }, 's');
  CG.userData.draw((x, w, h) => { x.fillStyle = '#2fb05a'; x.fillRect(0, 0, w, h); x.font = `800 ${h * 0.3}px Poppins`; x.textAlign = 'center'; x.lineWidth = h * 0.05; x.strokeStyle = '#17121c'; x.fillStyle = '#fff'; x.strokeText('GENIUS', w / 2, h * 0.62); x.fillText('GENIUS', w / 2, h * 0.62); }, 'g');
  CI.userData.draw((x, w, h) => { x.fillStyle = '#e0362a'; x.fillRect(0, 0, w, h); x.font = `800 ${h * 0.3}px Poppins`; x.textAlign = 'center'; x.lineWidth = h * 0.05; x.strokeStyle = '#17121c'; x.fillStyle = '#fff'; x.strokeText('IDIOT?', w / 2, h * 0.62); x.fillText('IDIOT?', w / 2, h * 0.62); }, 'i');
  X.inside.push({ item: BCRT, container: BOX[0] }, { item: BTOW, container: BOX[1] });
  // ---------------------------------------------------------------- helpers
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
  const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
  const face = (p, off = 0) => X.yawTo(p, cam.position) + off;   // facing the lens, turned `off` rad toward something (features slide that way)
  const rx = (t0, list, step = 0.38) => list.map((e, i) => [t0 + i * step, e]);   // a reaction: a new face every 0.3-0.5 s, then the last one holds
  const type = (t, y = 0.92, z = 0.42, w = 0.17) => ({ hl: [-w + 0.03 * Math.sin(t * 23), y + 0.03 * Math.max(0, Math.sin(t * 19)), z], hr: [w + 0.03 * Math.sin(t * 21 + 1), y + 0.03 * Math.max(0, Math.sin(t * 17 + 2)), z] });
  const ins = (G, p, n, w, o = {}) => ({ oy: 0, tg: wp(G, V(...p)), w, yaw: Math.atan2(n[0], n[2]) * 180 / Math.PI + (o.dy ?? 0), elev: o.elev ?? 0, fov: o.fov ?? 34 });
  const reach = (c, side, Wt, placeFn, h0) => { let h = [...h0]; const q = new THREE.Quaternion(); for (let i = 0; i < 4; i++) { placeFn(h); const e = Wt.clone().sub(c.handWorld(side, V(0, 0, 0))); c.root.getWorldQuaternion(q); e.applyQuaternion(q.invert()); h = [h[0] + e.x / 0.8, h[1] + e.y, h[2] + e.z / 0.55]; } placeFn(h); return h; };
  const inHand = (m, c, s, rot = [0, 0, 0], sc = 1, off = [0, 0, 0]) => { m.visible = true; m.position.copy(c.handWorld(s, V(0, 0, 0))).add(V(...off)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateX(rot[0]); m.rotateY(rot[1]); m.rotateZ(rot[2]); m.scale.setScalar(sc); };
  const between = (m, c, rot = [0, 0, 0], sc = 1, off = [0, 0, 0]) => { m.visible = true; const a = c.handWorld('l', V(0, 0, 0)), b = c.handWorld('r', V(0, 0, 0)); m.position.copy(a.lerp(b, 0.5)).add(V(...off)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateX(rot[0]); m.rotateY(rot[1]); m.rotateZ(rot[2]); m.scale.setScalar(sc); };
  // walk a polyline of set points from t0 at `sp` m/s; before t0 stand at the first point, after the end stand at the last facing ryEnd (or the lens)
  const walkPath = (g, pts, t, t0, sp, ryEnd, pose, ex, o = {}) => { let tt = t0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]) / sp; if (t < tt + d || i === pts.length - 1) { X.walkTo(g, pts[i - 1], pts[i], (t - tt) / d, 0, 1, i === pts.length - 1 ? (ryEnd ?? face(pts[i])) : X.yawTo(pts[i - 1], pts[i]), pose, ex, t, o); return; } tt += d; } };
  const props0 = () => { COMPS.visible = CRT.m.visible = CRT2.m.visible = LAPA.m.visible = true; }, noComps = () => { COMPS.visible = false; CRT.m.visible = CRT2.m.visible = LAPA.m.visible = false; };
  // Samy at his desk: the chair faces the big CRT; he sits turned to the lens with the screen at his shoulder
  const CH = [-1.28, 0, -2.85];
  const samySit = (t, ex, o = {}) => { const p = A(CH[0] + (o.dx || 0), 0, CH[2] + (o.dz || 0)); pl(SAMY, p, face(p, o.off ?? -0.6), 'sit', ex, t, { seat: 0.5, edge: o.edge ?? 0.3, k2cam: o.k2cam ?? 0.8, ...type(t, o.ty ?? 0.9, 0.42), ...o.h }); if (o.lean) { SAMY.body.rotation.x += o.lean; SAMY.root.updateMatrixWorld(true); } };
  // the screen pages
  const profile = (scr, key, o) => scr.draw(key, (x, w, h) => WB.drawProfile(x, w, h, { name: 'samy', avatar: SAMYAV, ...o }));
  const hookN = (t) => { const k = k01(0.35, T(0, 'without'), t); return Math.round(73 + (1e6 - 73) * Math.pow(k, 3.2)); };
  const crtBg = (t) => { CRT2.draw('c2' + Math.floor(t * 2), (x, w, h) => WB.drawCounter(x, w, h, X.friendsAt(t), { label: 'FRIENDS' })); LAPA.draw('lap', (x, w, h) => WB.drawDown(x, w, h, { text: 'INBOX (3)', sub: 'new friend requests', t: 0 })); };
  X.friendsAt = (t) => t < T(3, 'added') ? 73 : t < T(5, 'By') ? 73 + Math.floor(k01(T(3, 'added'), T(5, 'By'), t) * 40) : t < T(5, 'By', 2) ? Math.round(lerp(2005, 2400, k01(T(5, 'By'), T(5, 'By', 2), t))) : Math.round(lerp(2400, 1e6, Math.pow(k01(T(5, 'By', 2), T(5, 'million') + 0.2, t), 2.4)));
  X.labelAt = { 5: 'million' };

  // ================================================================ 0 hook: he types, the friend count races; snap to the screen by 1.3 s
  { const a = 0, mi = T(0, 'million') - 0.12, wi = T(0, 'without') - 0.12, si = T(0, 'single');
    shot(a, 'apt', hold(a, { tg: A(-1.62, 1.22, -2.84), w: 1.0, yaw: 36, elev: 4, fov: 34 }, [{ T: mi, f: 8, w: 0.46, tg: A(...CRTc), yaw: 52, elev: 1 }, { T: wi, f: 10, w: 1.05, tg: A(-1.4, 1.32, -2.8), yaw: 30, elev: 3 }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); crtBg(t);
      profile(CRT, 'h' + r15(t), { friends: hookN(t), t, big: 0.16, pops: pops(t, 0.25, 0.27, 14, { y0: 0.8 }), visitor: null });
      samySit(t, [[0, 'grin'], [T(0, 'friends'), 'laugh'], [wi, 'scheme'], [si, 'smug']], { off: -1.0, k2cam: 0.6, edge: 0.22, h: t > wi ? { hr: [0.36, 1.12 + 0.05 * Math.sin(t * 6), 0.3] } : {} }); }, S_('apt', { focusOn: SAMY, focusAt: (t, c) => t >= mi && t < wi + 0.2 ? c.l : null, dofSeq: [[0, 'ms'], [mi, 'insert'], [wi, 'ms']], lightAt: A(-0.6, 1, -2.6) }));
    for (let i = 0; i < 3; i++) fx(0.5 + i * 0.9, 'sparkle', () => A(-1.85, 1.2, -2.7 + 0.1 * i), 0.5); }

  // ================================================================ 1 stakes: the wall graph spikes, the site goes offline, engineers jump up
  { const a = T(1, 'And') - 0.08, kn = T(1, 'knocked'), ea = T(1, 'Earth'), of = T(1, 'offline');
    shot(a, 'office', hold(a, { tg: O(-0.85, 1.5, -3.9), w: 2.7, yaw: 8, elev: 5, fov: 38 }, [{ T: of - 0.1, f: 10, w: 2.3, tg: O(-0.95, 1.55, -4.1) }], { push: 0.002, type: 'fs' }), (u, t) => {
      WALL.draw('g' + r15(t), (x, w, h) => WB.drawGraph(x, w, h, k01(a, of - 0.1, t), k01(of, of + 0.3, t)));
      OSCR.forEach((s, i) => s.draw('o' + (t > of ? 1 : 0), (x, w, h) => WB.drawScrub(x, w, h, t > of ? 0 : 0.3 + 0.1 * i, { title: 'SERVER ' + (i + 1) })));
      const jump = k01(of, of + 0.18, t);
      pl(ENG[0], O(-1.6, 0, -2.96), face(O(-1.6, 0, -2.96), 0.6), jump > 0 ? 'cheer' : 'lean', [[0, 'focus'], [kn + 0.2, 'worried'], [of, 'shock'], [of + 0.35, 'panic']], t, { still: true, ...(jump > 0 ? { hl: [-0.5, 1.7, 0.2], hr: [0.5, 1.72, 0.2] } : { hl: [-0.2, 0.96 + 0.03 * Math.sin(t * 20), 0.42], hr: [0.2, 0.96 + 0.03 * Math.sin(t * 18), 0.42] }) });
      if (jump > 0) { ENG[0].body.position.y += 0.08 * Math.sin(jump * Math.PI); ENG[0].root.updateMatrixWorld(true); }
      const sl = k01(ea - 0.25, ea, t), back = k01(ea + 0.1, ea + 0.4, t);
      pl(ENG[1], O(0.05, 0, -3.95), face(O(0.05, 0, -3.95), -0.7), 'idle', [[0, 'sceptical'], [ea - 0.3, 'angry'], [of, 'shock'], [of + 0.4, 'panic']], t, { still: true, hr: [0.35 - 0.3 * sl + 0.3 * back, 1.2 + 0.4 * (sl > 0 && back < 1 ? 1 - sl : 0), 0.45], hl: [-0.3, 1.0, 0.1] });
    }, S_('office', { xf: true, focusOn: ENG[0], dofType: 'fs', lightAt: O(-0.6, 1, -3.6) }));
    fx(T(1, 'offline') + 0.05, 'impact', () => O(-1.25, 1.65, -5.3), 0.7); }

  // ================================================================ 2 setting: everyone's pages; his page gets flashy as he clicks
  { const a = T(2, 'Back') - 0.06, ev = T(2, 'everyone'), b = T(2, 'he') - 0.3, co = T(2, 'cool');
    shot(a, 'apt', hold(a, { ...ins(APT, CRTc, CRTn, 0.46, { dy: -16 }) }, [{ T: ev, f: 14, w: 0.4 }], { push: 0.0015, type: 'insert' }), (u, t) => { props0(); crtBg(t);
      CRT.draw('e' + r15(t), (x, w, h) => WB.drawSpread(x, w, h, 0, { title: 'EVERYONE HAS A PAGE', reveal: k01(a, b - 0.2, t), cols: 5, rows: 4 })); }, S_('apt', { xf: true, dofType: 'insert', arc: 0.5 }));
    shot(b, 'apt', hold(b, { tg: A(-1.5, 1.22, -2.82), w: 1.55, yaw: 22, elev: 3, fov: 34 }, [{ T: co - 0.1, f: 9, w: 1.25, tg: A(-1.42, 1.28, -2.8) }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); crtBg(t);
      const clicks = [b + 0.5, b + 1.0, b + 1.4, co - 0.1]; const fl = clicks.filter(c => t > c).length / clicks.length;
      profile(CRT, 'f' + r15(t), { friends: 73, flashy: fl, t });
      const ck = clicks.some(c => t > c && t < c + 0.15) ? 1 : 0, lean = k01(co - 0.2, co + 0.3, t);
      samySit(t, [[0, 'focus'], [b + 0.55, 'happy'], [b + 1.05, 'grin'], [co, 'smug']], { off: -1.0, k2cam: 0.6, edge: 0.22, lean: -0.15 * lean, h: lean > 0 ? { hl: [-0.42, 1.55, -0.05], hr: [0.42, 1.55, -0.05] } : { hr: [0.22, 0.9 - 0.04 * ck, 0.44], hl: [-0.2, 0.92, 0.38] } }); }, S_('apt', { focusOn: SAMY, dofType: 'ms', lightAt: A(-0.6, 1, -2.6) }));
    fx(T(2, 'cool'), 'sparkle', () => A(-1.85, 1.25, -2.7), 0.6); }

  // ================================================================ 3 trick: he leans in and hides one line; a visitor looks, +1 FRIEND
  { const a = T(3, 'So') - 0.1, b = T(3, 'of') - 0.1, pg = T(3, 'page'), an = T(3, 'Anyone'), ad = T(3, 'added'), kn = T(3, 'knowing');
    shot(a, 'apt', hold(a, { tg: A(-1.4, 1.34, -2.8), w: 1.0, yaw: 32, elev: 4, fov: 34 }, [], { push: 0.003, type: 'cu' }), (u, t) => { props0(); crtBg(t);
      profile(CRT, 'c' + r15(t), { friends: 73, flashy: 1, t, code: k01(T(3, 'hid'), pg, t) * 0.4 });
      samySit(t, rx(a, ['scheme', 'focus', 'scheme', 'smug']), { off: -0.75, lean: 0.12, h: type(t, 0.95, 0.5, 0.15) }); }, S_('apt', { focusOn: SAMY, dofType: 'cu', lightAt: A(-0.6, 1, -2.6) }));
    shot(b, 'apt', hold(b, { ...ins(APT, CRTc, CRTn, 0.42, { dy: -14 }) }, [{ T: pg - 0.05, f: 6, w: 0.34, tg: A(-1.95, 1.02, -2.80) }, { T: an - 0.1, f: 10, w: 0.44, tg: A(...CRTc) }], { push: 0.0012, type: 'insert' }), (u, t) => { props0(); crtBg(t);
      const vk = k01(an, an + 0.4, t), vx = lerp(0.9, 0.62, ease(an, ad - 0.2, t)), vy = lerp(0.9, 0.5, ease(an, ad - 0.2, t)), v2 = k01(kn - 0.6, kn - 0.2, t);
      const ps = []; if (t > ad) ps.push({ x: 0.22, y: 0.7 - 0.25 * k01(ad, ad + 0.8, t), k: k01(ad, ad + 0.25, t), text: '+1 FRIEND' }); if (t > kn - 0.1) ps.push({ x: 0.75, y: 0.4, k: k01(kn - 0.1, kn + 0.15, t), text: '+1 FRIEND' });
      profile(CRT, 't' + r15(t), { friends: t > kn - 0.1 ? 75 : t > ad ? 74 : 73, flashy: 0.35, t, code: k01(b, pg, t) * 0.6 + 0.4, codeHL: 0.6 + 0.4 * Math.sin(t * 6), visitor: { x: t > kn - 0.6 ? lerp(0.95, 0.7, v2) : vx, y: t > kn - 0.6 ? lerp(0.2, 0.42, v2) : vy, k: Math.max(vk, v2) }, pops: ps }); }, S_('apt', { dofType: 'insert', arc: 0.4 }));
    fx(T(3, 'added') + 0.05, 'sparkle', () => A(-1.92, 1.0, -2.7), 0.5); }

  // ================================================================ 4 hero: her page writes "Sammy is my hero" and copies itself; she says her line
  const JX = 0.78, JZ = -2.2, LAPP = [0.12, 0.95, -1.45], LSC = [LAPP[0] - 0.092, LAPP[1] + 0.144, LAPP[2] - 0.15], LSN = [0.505, 0.257, 0.82];
  const lapOn = (t, fn, key) => { GLAP.visible = true; GLAP.position.copy(Gf(...LAPP)); GLAP.rotation.set(0, 0.55, 0); GLAP.scale.setScalar(1); GLAP.userData.draw(fn, key); };
  const jessPage = (t, o) => (x, w, h) => WB.drawProfile(x, w, h, { name: 'jess', avatar: JESSAV, friends: 212, about: ['dance class tues', 'my cat is called Pickle', 'add me!!'], t, ...o });
  { const a = T(4, 'It') - 0.06, li = T(4, 'line'), pa = T(4, 'page'), b = T(4, 'then') - 0.1, co = T(4, 'copied'), c = T(4, 'Sammy') - 0.1, wh = T(4, 'Who');
    shot(a, 'girl', hold(a, { tg: Gf(0.5, 1.25, -1.9), w: 1.85, yaw: 4, elev: 6, fov: 36 }, [{ T: li - 0.1, f: 12, w: 1.5, tg: Gf(0.42, 1.2, -1.75) }], { push: 0.002, type: 'ms' }), (u, t) => {
      lapOn(t, jessPage(t, { hero: k01(li, pa + 0.3, t) }), 'a' + r15(t));
      const p = Gf(JX, 0, JZ); pl(JESS, p, face(p, -0.55), 'idle', [[0, 'happy'], [li + 0.1, 'focus'], [pa, 'sceptical']], t, { still: true, ...type(t, 1.0, 0.45, 0.2), hl: [-0.42 + 0.02 * Math.sin(t * 9), 1.0, 0.5] }); }, S_('girl', { xf: true, focusOn: JESS, dofType: 'ms', lightAt: Gf(0.7, 1, -1.8) }));
    shot(b, 'girl', hold(b, { ...ins(GRL, LSC, LSN, 0.5, { elev: 12 }) }, [{ T: co + 0.1, f: 8, w: 0.42 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      lapOn(t, jessPage(t, { hero: 1, code: k01(co, co + 0.9, t), codeHL: 1, stamp: t > co + 0.5 ? ['COPIED!', k01(co + 0.5, co + 0.8, t), '#ff3b30'] : null }), 'b' + r15(t)); }, S_('girl', { dofType: 'insert', arc: 0.4 }));
    shot(c, 'girl', hold(c, { tg: Gf(JX - 0.02, 1.52, JZ + 0.1), w: 1.12, yaw: 2, elev: 4, fov: 34 }, [{ T: wh - 0.08, f: 7, w: 0.95, tg: Gf(JX - 0.04, 1.56, JZ + 0.1) }], { push: 0.003, type: 'cu' }), (u, t) => {
      lapOn(t, jessPage(t, { hero: 1, code: 1, codeHL: 0.4 }), 'c');
      const p = Gf(JX, 0, JZ), up = k01(wh - 0.15, wh + 0.1, t), dt = k01(T(4, 'hero') + 0.1, T(4, 'hero') + 0.35, t);
      pl(JESS, p, face(p, -0.35 + 0.5 * dt - 0.5 * up), up > 0 ? 'idle' : 'lean', rx(c + 0.05, ['sceptical', 'surprised', 'sceptical']).concat(rx(wh - 0.1, ['shock', 'angry', 'shock'], 0.4)), t, { still: true,
        ...(up > 0 ? { hl: [-0.5, lerp(1.0, 1.62, up), 0.3], hr: [0.5, lerp(1.0, 1.62, up), 0.3] } : { hl: [-0.46, 1.12, 0.5], hr: [0.24, 0.98, 0.2] }) }); }, S_('girl', { focusOn: JESS, dofType: 'cu', lightAt: Gf(0.6, 1, -2.0) }));
    fx(T(4, 'Who') + 0.1, 'impact', () => JESS.head.getWorldPosition(V(0, 0, 0)).add(V(0.4, 0.3, 0.1)), 0.5); }

  // ================================================================ 5 spread: it jumps page to page; 2,000 by lunch, a million by evening; "Oh no."
  { const a = T(5, 'Now') - 0.1, vi = T(5, 'visited'), ca = T(5, 'caught'), b = T(5, 'By') - 0.08, c = T(5, 'By', 2) - 0.06, mi = T(5, 'million'), d = T(5, 'Oh') - 0.12, wh = T(5, 'What');
    shot(a, 'girl', hold(a, { ...ins(GRL, LSC, LSN, 0.46, { elev: 12 }) }, [{ T: ca - 0.1, f: 16, w: 0.56 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      lapOn(t, (x, w, h) => WB.drawSpread(x, w, h, k01(vi - 0.2, b - 0.1, t), { cols: 7, rows: 4, seed: 10, title: 'VISIT A PAGE, CATCH IT' }), 's' + r15(t)); }, S_('girl', { dofType: 'insert', arc: 0.5 }));
    shot(b, 'apt', hold(b, { tg: A(-1.5, 1.24, -2.82), w: 1.45, yaw: 24, elev: 3, fov: 34 }, [{ T: T(5, 'two') - 0.1, f: 8, w: 0.62, tg: A(...CRTc), yaw: 48 }, { T: T(5, 'friends') - 0.1, f: 10, w: 1.35, tg: A(-1.45, 1.26, -2.8), yaw: 26 }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); crtBg(t);
      profile(CRT, 'l' + r15(t), { friends: X.friendsAt(t), t, big: 0.17, flashy: 0.5, pops: pops(t, b, 0.3, 9, { y0: 0.8 }) });
      const ch = k01(T(5, 'friends') - 0.2, T(5, 'friends'), t);
      samySit(t, rx(b, ['focus', 'surprised', 'happy', 'laugh']), { off: -0.6, h: ch > 0 ? { hl: [-0.5, 1.55 + 0.05 * Math.sin(t * 8), 0.2], hr: [0.5, 1.55 - 0.05 * Math.sin(t * 8), 0.2] } : {} }); }, S_('apt', { xf: true, focusOn: SAMY, focusAt: (t, c) => t >= T(5, 'two') - 0.1 && t < T(5, 'friends') + 0.2 ? c.l : null, dofSeq: [[0, 'ms'], [T(5, 'two') - 0.1, 'insert'], [T(5, 'friends') - 0.1, 'ms']], lightAt: A(-0.6, 1, -2.6) }));
    shot(c, 'dusk', hold(c, { ...ins(APT, CRTc, CRTn, 0.44, { dy: -12 }) }, [{ T: mi - 0.08, f: 6, w: 0.4 }], { push: 0.0008, type: 'insert' }), (u, t) => { props0(); crtBg(t);
      const n = X.friendsAt(t); CRT.draw('m' + r15(t), (x, w, h) => WB.drawCounter(x, w, h, n, { k: t > mi ? Math.max(0, 1 - (t - mi) * 3) : 0, pops: pops(t, c, 0.16, 10, { x0: 0.18, y0: 0.42 }) })); }, S_('apt', { xf: true, dofType: 'insert', arc: 0.4 }));
    shot(d, 'dusk', hold(d, { tg: A(-0.9, 1.52, -2.55), w: 1.25, yaw: 14, elev: 4, fov: 34 }, [{ T: wh - 0.08, f: 7, w: 1.0, tg: A(-0.88, 1.58, -2.55) }], { push: 0.003, type: 'cu' }), (u, t) => { props0(); crtBg(t);
      CRT.draw('m1', (x, w, h) => WB.drawCounter(x, w, h, 1e6, {}));
      const p = A(-0.88, 0, -2.6), hd = k01(d, d + 0.25, t); pl(SAMY, p, face(p, -0.45 + 0.25 * Math.sin(t * 2.2)), hd > 0.5 ? 'head' : 'idle', rx(d, ['realise', 'shock', 'worried']).concat(rx(wh - 0.1, ['panic', 'worried', 'panic'], 0.42)), t, { still: true, ...(hd < 0.5 ? { hl: [-0.3, lerp(0.9, 1.6, hd * 2), 0.2], hr: [0.3, lerp(0.9, 1.6, hd * 2), 0.2] } : {}) });
      SAMY.head.rotation.z += 0.06 * Math.sin(t * 3.1); SAMY.root.updateMatrixWorld(true); }, S_('apt', { focusOn: SAMY, dofType: 'cu', lightAt: A(-0.6, 1, -2.6) }));
    fx(T(5, 'million') + 0.05, 'flash', () => A(-1.9, 1.05, -2.8), 0.6); fx(T(5, 'Oh') + 0.05, 'impact', () => SAMY.head.getWorldPosition(V(0, 0, 0)).add(V(-0.4, 0.3, 0.1)), 0.45); }

  // ================================================================ 6 down: engineers scrub, one runs; the boss pulls the lever on "Now!"
  { const a = T(6, 'The') - 0.08, en = T(6, 'engineers'), b = T(6, 'scrubbed') - 0.07, c = T(6, 'Shut', 2) - 0.1, nw = T(6, 'Now');
    const wallOff = (t) => WALL.draw('off' + (Math.floor(t * 2.5) % 2), (x, w, h) => WB.drawGraph(x, w, h, 1, 1, { offText: Math.floor(t * 2.5) % 2 ? 'SITE OFFLINE' : 'SITE OFFLINE' }));
    const scrubAll = (t) => OSCR.forEach((s, i) => s.draw('s' + r15(t), (x, w, h) => WB.drawScrub(x, w, h, k01(a + i * 0.3, c + 1, t))));
    shot(a, 'office', hold(a, { tg: O(-0.1, 1.3, -3.3), w: 3.4, yaw: 0, elev: 8, fov: 38 }, [{ T: en - 0.1, f: 14, w: 3.0, tg: O(-0.3, 1.3, -3.4) }], { push: 0.002, type: 'fs' }), (u, t) => { wallOff(t); scrubAll(t);
      pl(ENG[0], O(-1.72, 0, -3.02), face(O(-1.72, 0, -3.02), 0.6), 'lean', rx(a, ['panic', 'focus', 'angry', 'focus'], 0.45), t, { still: true, hl: [-0.2, 0.96 + 0.04 * Math.sin(t * 26), 0.42], hr: [0.2, 0.96 + 0.04 * Math.sin(t * 23), 0.42] });
      pl(ENG[1], O(1.72, 0, -3.0), face(O(1.72, 0, -3.0), -0.6), 'lean', rx(a + 0.2, ['worried', 'focus', 'panic', 'focus'], 0.5), t, { still: true, hl: [-0.2, 0.96 + 0.04 * Math.sin(t * 24 + 1), 0.42], hr: [0.2, 0.96 + 0.04 * Math.sin(t * 27), 0.42] });
      X.walkTo(ENG[2], O(1.0, 0, -3.75), O(-0.9, 0, -4.05), (t - a) / (b - a), (en - 0.5 - a) / (b - a), (en + 0.9 - a) / (b - a), 0.3, 'idle', [[0, 'panic']], t, { run: true });
    }, S_('office', { xf: true, focusOn: ENG[2], dofType: 'fs', lightAt: O(0, 1, -3.6) }));
    shot(b, 'office', hold(b, { ...ins(OFF, [-2.999, 1.055, -2.308], [0.282, 0, -0.96], 0.42, { fov: 46 }) }, [{ T: T(6, 'million') - 0.1, f: 10, w: 0.36 }], { push: 0.0015, type: 'insert' }), (u, t) => { wallOff(t);
      L2A.draw('w' + r15(t), (x, w, h) => WB.drawScrub(x, w, h, k01(b, c, t), { title: 'SCRUBBING 1,000,000 PAGES' })); }, S_('office', { dofType: 'insert', arc: 0.4 }));
    const grip0 = (t) => { const k = X.leverK(t), ang = Math.PI * k; return O(0.865, 1.38 + 0.34 * Math.cos(ang), -5.42 + 0.34 * Math.sin(ang)); };
    X.leverK = (t) => k01(nw, nw + 0.22, t);
    shot(c, 'office', hold(c, { tg: O(0.55, 1.62, -4.98), w: 1.35, yaw: -6, elev: 4, fov: 34 }, [{ T: nw - 0.1, f: 6, w: 1.0, tg: O(0.62, 1.6, -5.0) }], { push: 0.003, type: 'cu' }), (u, t) => { wallOff(t); scrubAll(t);
      const p = O(0.36, 0, -4.98), gr = k01(nw - 0.35, nw - 0.1, t), off = t >= nw + 0.12; const base = { hl: [-0.36, 1.5 + 0.06 * Math.sin(t * 9), 0.45] };
      const placeB = (h) => pl(BOSS, p, face(p, -0.25), 'idle', rx(c, ['angry', 'stern', 'angry']).concat([[nw - 0.05, 'angry'], [nw + 0.35, 'shock'], [nw + 0.75, 'stern']]), t, { still: true, ...base, hr: h });
      if (gr <= 0) placeB([0.46, 1.36 + 0.05 * Math.sin(t * 7), 0.5]); else { const w0 = [0.46, 1.36, 0.5]; placeB(w0); const tgt = grip0(t).lerp(BOSS.handWorld('r', V(0, 0, 0)), 1 - gr); reach(BOSS, 'r', tgt, placeB, [0.5, 1.5, -0.6]); }
    }, S_('office', { focusOn: BOSS, dofType: 'cu', lightAt: O(0.6, 1.2, -4.6), dim: (t) => t >= nw + 0.12 ? 0.45 : 1, sunMul: (t) => t >= nw + 0.12 ? 0.6 : 1,
      lightFn: (t, P) => { if (t >= nw + 0.12) { const k = 0.7 + 0.3 * Math.max(0, Math.sin(t * 11)); P.sun = [1.8 * k, 0.3, 0.25]; P.amb = [[0.36, 0.1, 0.14], [0.16, 0.04, 0.07]]; } },
      cast: (t) => t >= nw + 0.12 ? LOOK.alarm.cast : LOOK.office.cast }));
    fx(nw + 0.15, 'impact', () => O(0.86, 1.2, -5.2), 0.6); fx(en + 0.2, 'dust', () => O(0.6, 0.05, -3.8), 0.5); }

  // ================================================================ 7 mystery: the site is down; he never took a penny; agents pass the window
  { const a = T(7, 'He') - 0.08, pe = T(7, 'penny'), b = T(7, 'So') - 0.07, ag = T(7, 'agents'), hi = T(7, 'him');
    shot(a, 'apt', hold(a, { tg: A(-1.5, 1.24, -2.82), w: 1.45, yaw: 24, elev: 3, fov: 34 }, [{ T: pe - 0.1, f: 8, w: 1.15, tg: A(-1.38, 1.32, -2.8) }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); crtBg(t);
      const clicks = [a + 0.25, a + 0.7, a + 1.05]; const ck = clicks.some(q => t > q && t < q + 0.12) ? 1 : 0;
      CRT.draw('d' + r15(t) + ck, (x, w, h) => WB.drawDown(x, w, h, { t, k: ck }));
      const sh = t > pe - 0.15;
      samySit(t, [[0, 'focus'], [a + 0.5, 'sceptical'], [pe - 0.15, 'worried'], [pe + 0.3, 'sad']], { off: -0.55, h: sh ? { hl: [-0.5, 1.28, 0.2], hr: [0.5, 1.28, 0.2] } : { hr: [0.22, 0.92 - 0.05 * ck, 0.44], hl: [-0.2, 0.92, 0.38] } });
      if (sh) { SAMY.head.rotation.z += 0.1; SAMY.root.updateMatrixWorld(true); } }, S_('apt', { xf: true, focusOn: SAMY, dofType: 'ms', lightAt: A(-0.6, 1, -2.6) }));
    shot(b, 'apt', hold(b, { tg: A(-0.2, 1.25, -3.6), w: 3.0, yaw: -4, elev: 3, fov: 38 }, [{ T: ag - 0.1, f: 16, w: 2.4, tg: A(0.35, 1.3, -4.0) }], { push: 0.002, type: 'fs' }), (u, t) => { props0(); crtBg(t);
      CRT.draw('d' + r15(t), (x, w, h) => WB.drawDown(x, w, h, { t }));
      samySit(t, rx(b, ['sad', 'sceptical', 'sad']), { off: -0.75 });
      // three agents come along the walkway outside the open door and turn in, one after another
      AGT.forEach((g, i) => { const SP = [[1.6, -3.1], [0.3, -3.6], [-0.3, -2.8]][i];
        walkPath(g, [A(-0.5 - 1.7 * i, -0.03, -5.25), A(1.05, -0.03, -5.25), A(1.05, 0, -4.0), A(1.1, 0, -3.25), A(SP[0], 0, SP[1])], t, b - 0.1 + 0.0, 1.45, null, 'idle', [[0, 'stern']], t > hi ? { hr: [0.46, 1.34, 0.48] } : {}); });
    }, S_('apt', { focusOn: AGT[0], dofType: 'fs', lightAt: A(0.3, 1, -3.4) })); }

  // ================================================================ 8 see: his code on a million strangers' pages, without asking: a crime
  { const a = T(8, 'You') - 0.08, pu = T(8, 'put'), wo = T(8, 'without'), b = wo - 0.15, cr = T(8, 'crime');
    shot(a, 'apt', hold(a, { ...ins(APT, CRTc, CRTn, 0.44, { dy: -14 }) }, [{ T: T(8, 'million') - 0.1, f: 12, w: 0.38 }], { push: 0.0015, type: 'insert' }), (u, t) => { props0(); crtBg(t);
      CRT.draw('s' + r15(t), (x, w, h) => WB.drawSpread(x, w, h, k01(pu, wo - 0.3, t), { cols: 8, rows: 6, seed: 27, counter: Math.round(lerp(1, 1e6, Math.pow(k01(pu, wo - 0.3, t), 3))) })); }, S_('apt', { dofType: 'insert', arc: 0.4 }));
    shot(b, 'apt', hold(b, { tg: A(-1.5, 1.24, -2.82), w: 1.45, yaw: 24, elev: 3, fov: 34 }, [{ T: cr - 0.1, f: 6, w: 1.0, tg: A(-1.36, 1.34, -2.8), yaw: 28 }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); crtBg(t);
      CRT.draw('w' + r15(t), (x, w, h) => WB.drawSpread(x, w, h, 1, { cols: 8, rows: 6, seed: 27, stamp: t > cr - 0.05 ? ['A CRIME', k01(cr - 0.05, cr + 0.2, t)] : ['WITHOUT ASKING', k01(wo, wo + 0.25, t)] }));
      samySit(t, rx(b + 0.2, ['sceptical', 'realise', 'worried']).concat(rx(cr - 0.05, ['shock', 'worried'], 0.4)), { off: -0.7 + 0.3 * k01(wo, wo + 0.5, t), lean: -0.08 * k01(cr - 0.1, cr + 0.2, t), h: { hl: [-0.25, 1.0, 0.35], hr: [0.08, 1.42 + 0.03 * Math.sin(t * 5), 0.36] } }); }, S_('apt', { focusOn: SAMY, dofType: 'ms', lightAt: A(-0.6, 1, -2.6) }));
    fx(T(8, 'without') + 0.05, 'impact', () => A(-1.9, 1.05, -2.75), 0.45); fx(cr + 0.05, 'impact', () => A(-1.9, 1.1, -2.75), 0.5); }

  // ================================================================ 9 analogy: a poster glued in one locker sneaks into the next, and the next
  { const a = T(9, "It's") - 0.08, gl = T(9, 'gluing'), sn = T(9, 'sneaks'), ne = T(9, 'locker', 2);
    shot(a, 'apt', hold(a, { oy: 0, tg: Pp(0, 1.6, 0), w: 1.7, yaw: 0, elev: 0, fov: 34 }, [{ T: sn - 0.1, f: 14, w: 1.62, tg: Pp(0.06, 1.63, 0) }], { push: 0.0012, type: 'insert' }), (u, t) => {
      const k = t < sn ? 0.18 * k01(gl, T(9, 'school'), t) : 0.18 + 0.82 * k01(sn - 0.1, ne + 0.3, t);
      LOCK.draw('k' + r15(t), (x, w, h) => { x.fillStyle = '#ffd27a'; x.fillRect(0, 0, w, h); x.save(); x.translate(w * 0.2, h * 0.17); WB.drawLockers(x, w * 0.6, h * 0.66, k, { n: 4, label: 'EVERY LOCKER' }); x.restore(); }); }, S_('plate', { xf: true, dofType: 'insert', arc: 0.3, lightAt: Pp(0, 1.5, 0) })); }

  // ================================================================ 10 caught: agents walk in, he spins round, the computers go out in boxes
  { const a = T(10, 'Months') - 0.08, ag = T(10, 'agents'), b = T(10, 'and') - 0.08, to = T(10, 'took'), c = T(10, 'owned') - 0.05;
    shot(a, 'apt', hold(a, { tg: A(-0.35, 1.25, -3.2), w: 3.1, yaw: 16, elev: 4, fov: 38 }, [{ T: ag + 0.3, f: 14, w: 2.7, tg: A(-0.2, 1.25, -3.25) }], { push: 0.002, type: 'fs' }), (u, t) => { props0(); crtBg(t);
      CRT.draw('pa', (x, w, h) => WB.drawProfile(x, w, h, { name: 'samy', avatar: SAMYAV, friends: 1e6, flashy: 0.4, t: 3 }));
      const sp = ease(ag - 0.1, ag + 0.35, t); samySit(t, [[0, 'focus'], [ag, 'surprised'], [ag + 0.35, 'shock'], [ag + 0.8, 'worried']], { off: lerp(-1.1, -0.2, sp), k2cam: lerp(0.5, 0.8, sp), h: sp > 0.5 ? { hl: [-0.42, 1.5, 0.3], hr: [0.42, 1.5, 0.3] } : {} });
      const spots = [[1.7, -2.4], [-0.2, -3.3], [0.6, -2.2]]; AGT.forEach((g, i) => walkPath(g, [A(1.05, -0.03, -5.4 - 1.1 * i), A(1.05, 0, -4.0), A(1.05, 0, -3.3), A(spots[i][0], 0, spots[i][1])], t, a - 0.6, 1.5, null, 'idle', [[0, 'stern']], i === 0 ? { hr: [0.46, 1.34, 0.48] } : {}));
    }, S_('apt', { xf: true, focusOn: SAMY, dofType: 'fs', lightAt: A(-0.3, 1, -3.0) }));
    shot(b, 'apt', hold(b, { tg: A(0.05, 1.2, -3.05), w: 2.8, yaw: 10, elev: 4, fov: 38 }, [{ T: to - 0.1, f: 12, w: 2.4, tg: A(0.25, 1.2, -3.2) }], { push: 0.002, type: 'fs' }), (u, t) => { noComps();
      const p = A(-0.75, 0, -2.3); pl(SAMY, p, face(p, 0.5), 'idle', rx(b, ['worried', 'sad', 'worried']), t, { still: true, hl: [-0.45, 1.6, 0.25], hr: [0.45, 1.6, 0.25] });
      // two agents carry the computers out in evidence boxes, toward the open door
      [[0, BOX[0], BCRT, [-0.3, -3.3], [1.6, -3.3]], [1, BOX[1], BTOW, [0.3, -2.0], [1.8, -2.0]]].forEach(([i, bx, it, p0, p1]) => { const g = AGT[i], k = (t - b - 0.5 * i) / 2.0; X.walkTo(g, A(p0[0], 0, p0[1]), A(p1[0], 0, p1[1]), k, 0.05, 1, Math.PI / 2, 'hold', [[0, 'stern']], t, { hl: [-0.3, 0.95, 0.78], hr: [0.3, 0.95, 0.78] });
        bx.visible = true; bx.position.copy(g.root.localToWorld(V(0, 0.78, 0.8))); bx.rotation.set(0, g.root.rotation.y, 0); bx.scale.setScalar(1);
        it.visible = true; it.rotation.copy(bx.rotation); it.scale.setScalar(i ? 0.8 : 0.85); it.position.copy(bx.position).add(V(0, 0.02, i ? 0.18 * 0.8 * 0 : 0.11).applyEuler(bx.rotation)); if (i) it.position.add(V(0, 0, -0.0)); });
    }, S_('apt', { focusOn: AGT[0], dofType: 'fs', lightAt: A(0, 1, -3.0) }));
    shot(c, 'apt', hold(c, { tg: A(-0.45, 1.6, -2.3), w: 1.05, yaw: 8, elev: 3, fov: 34 }, [{ T: T(10, 'keyboard') - 0.08, f: 6, w: 0.85, tg: A(-0.43, 1.62, -2.3) }], { push: 0.003, type: 'cu' }), (u, t) => { noComps();
      const p = A(-0.45, 0, -2.3); pl(AGT[0], p, face(p, 0.2), 'stop', rx(c, ['stern', 'angry', 'stern']), t, { still: true, hr: [0.34, 1.5 + 0.05 * Math.sin(t * 6), 0.55] }); }, S_('apt', { focusOn: AGT[0], dofType: 'cu', lightAt: A(-0.5, 1, -2.4) }));
    fx(ag + 0.1, 'impact', () => A(1.0, 1.4, -4.3), 0.5); fx(to + 0.1, 'dust', () => A(0.5, 0.05, -3.4), 0.55); }

  // ================================================================ 11 sentence: guilty; three years of probation, almost no computers
  { const a = T(11, 'He') - 0.08, gu = T(11, 'guilty'), b = T(11, 'years') + 0.1, c = T(11, 'with') - 0.08, cp = T(11, 'computers');
    const judge = (t, ex, k = 0) => { pl(JUDGE, Q(0, 0.7, -4.55), 0, 'sit', ex, t, { seat: 0.52, hr: [0.28, 1.08 + 0.3 * (1 - k), 0.38], hl: [-0.22, 1.0, 0.3] }); inHand(GAV, JUDGE, 'r', [0, 0, 0], 1.3, [0, 0, 0]); GAV.rotation.z -= 1.2; };
    const samyC = (t, ex, o = {}) => { const p = o.p || Q(0.85, 0, -1.3); pl(SAMYS, p, face(p, o.off ?? 0.9), o.pose || 'slump', ex, t, { still: true, ...o.h }); };
    const evs = (t) => EVS.draw('v' + r15(t), (x, w, h) => WB.drawSentence(x, w, h, k01(b, b + 0.6, t), k01(cp - 0.1, cp + 0.4, t)));
    shot(a, 'court', hold(a, { tg: Q(0.5, 1.6, -2.7), w: 2.6, yaw: 8, elev: 6, fov: 38 }, [{ T: gu - 0.1, f: 8, w: 2.2, tg: Q(0.35, 1.8, -3.3) }], { push: 0.002, type: 'fs' }), (u, t) => { evs(t);
      const g = Math.abs(Math.sin(k01(gu, gu + 0.5, t) * Math.PI * 2)); judge(t, [[0, 'stern'], [gu, 'angry'], [gu + 0.5, 'stern']], 1 - g);
      samyC(t, rx(a, ['sad', 'worried', 'sad']), { h: { hl: [-0.1, 1.05 + 0.04 * Math.sin(t * 4), 0.32], hr: [0.1, 1.05, 0.32] } }); SAMYS.head.rotation.x += 0.12 * Math.max(0, Math.sin(t * 4)); SAMYS.root.updateMatrixWorld(true); }, S_('court', { xf: true, focusOn: SAMYS, dofType: 'fs', lightAt: Q(0.3, 1, -2.6) }));
    shot(b, 'court', hold(b, { tg: Q(2.0, 1.55, -1.45), w: 2.7, yaw: -22, elev: 6, fov: 36 }, [{ T: c, f: 12, w: 2.4, tg: Q(2.15, 1.55, -1.45), yaw: -26 }, { T: cp - 0.1, f: 8, w: 1.95, tg: Q(1.72, 1.56, -1.38) }, { T: cp + 0.5, f: 12, w: 1.7, tg: Q(2.55, 1.5, -1.45), yaw: -24 }], { push: 0.002, type: 'ms' }), (u, t) => { evs(t);
      samyC(t, rx(b, ['worried', 'sad', 'resigned', 'sad']).concat(rx(c, ['sad', 'worried'])).concat(rx(cp, ['shock', 'sad', 'resigned'], 0.42)), { p: Q(1.25, 0, -1.3), off: t > c ? 0.35 : 0.5, pose: 'idle', h: t > cp ? { hl: [-0.42, 1.22, 0.2], hr: [0.42, 1.22, 0.2] } : t > c ? { hl: [-0.12, 1.05, 0.3], hr: [0.12, 1.05, 0.3] } : { hr: [0.46, 1.34, 0.48], hl: [-0.25, 0.95, 0.1] } }); }, S_('court', { focusOn: SAMYS, dofType: 'ms', lightAt: Q(1.5, 1, -1.6) }));
    fx(gu + 0.05, 'impact', () => Q(0.3, 1.75, -4.0), 0.5); fx(cp + 0.05, 'impact', () => Q(2.9, 1.6, -1.45), 0.4); }

  // ================================================================ 12 payoff: the empty desk; a printout of a million friends he can't log in and see
  { const a = T(12, 'He') - 0.08, b = T(12, 'million') - 0.08, wa = T(12, "wasn't"), lo = T(12, 'log');
    const futon = (t, ex, o = {}) => { const p = A(1.95, 0, -0.95); pl(SAMY, p, face(p, o.off ?? -0.5), 'sitHold', ex, t, { seat: 0.42, edge: 0.06, tuck: true, ...o.h }); between(SHEET, SAMY, [-0.25, 0, 0], 1, [0, o.sy ?? 0.12, 0.04]); };
    shot(a, 'dusk', hold(a, { tg: A(-1.6, 1.0, -2.8), w: 1.9, yaw: 30, elev: 6, fov: 40 }, [{ T: T(12, 'cooler') - 0.05, f: 26, w: 2.0, tg: A(1.65, 1.05, -1.0), yaw: -32, elev: 5 }], { push: 0.002, type: 'fs' }), (u, t) => { noComps();
      futon(t, rx(a, ['sad', 'sceptical', 'sad']), { off: -1.0 + 0.6 * k01(a + 0.4, a + 1.0, t) }); }, S_('apt', { xf: true, focusOn: SAMY, dofType: 'fs', lightAt: A(0.2, 1, -1.8) }));
    shot(b, 'dusk', hold(b, { tg: A(1.78, 1.12, -0.95), w: 1.15, yaw: -30, elev: 4, fov: 34 }, [{ T: wa - 0.1, f: 8, w: 0.95, tg: A(1.8, 1.18, -0.95) }], { push: 0.003, type: 'cu' }), (u, t) => { noComps();
      const sh = k01(lo - 0.1, lo + 0.25, t); futon(t, [[0, 'happy'], [T(12, 'friends'), 'kind'], [wa - 0.05, 'sad'], [wa + 0.4, 'worried'], [lo, 'resigned'], [lo + 0.45, 'sad']], { off: -0.3, sy: 0.12 - 0.25 * sh, h: sh > 0 ? { hl: [-0.11 - 0.3 * sh, 1.0 + 0.2 * sh, 0.32], hr: [0.11 + 0.3 * sh, 1.0 + 0.2 * sh, 0.32] } : { hl: [-0.11, 1.0 + 0.03 * Math.sin(t * 3), 0.32], hr: [0.11, 1.0 + 0.03 * Math.sin(t * 3), 0.32] } });
      if (sh > 0) { SAMY.head.rotation.z += 0.12 * sh; SAMY.root.updateMatrixWorld(true); } }, S_('apt', { focusOn: SAMY, dofType: 'cu', lightAt: A(1.4, 1, -1.2) })); }

  // ================================================================ 13 cta: GENIUS in one hand, IDIOT? in the other
  { const a = T(13, 'Genius') - 0.08, id = T(13, 'idiot'), te = T(13, 'Tell');
    shot(a, 'dusk', hold(a, { tg: A(-0.25, 1.5, -2.6), w: 1.7, yaw: 6, elev: 3, fov: 34 }, [{ T: te - 0.1, f: 10, w: 1.9, tg: A(-0.25, 1.5, -2.6) }], { push: 0.0025, type: 'ms' }), (u, t) => { noComps();
      const g = k01(a + 0.05, a + 0.3, t) * (1 - 0.5 * k01(id - 0.2, id, t)), i = k01(id - 0.1, id + 0.15, t), bo = k01(te, te + 0.3, t);
      const p = A(-0.25, 0, -2.6); pl(SAMY, p, face(p, 0.15 * Math.sin(t * 2.5)), 'idle', [[0, 'grin'], [id - 0.05, 'sceptical'], [te, 'happy'], [te + 0.5, 'grin']], t, { still: true,
        hl: [-0.5, lerp(1.0, 1.7, Math.max(g, bo)), 0.3], hr: [0.5, lerp(1.0, 1.7, Math.max(i, bo)), 0.3] });
      inHand(CG, SAMY, 'l', [0, 0, 0.08], 1, [-0.1, 0.1, 0.06]); inHand(CI, SAMY, 'r', [0, 0, -0.08], 1, [0.1, 0.1, 0.06]); }, S_('apt', { focusOn: SAMY, dofType: 'ms', lightAt: A(-0.3, 1, -2.6) }));
    fx(a + 0.2, 'sparkle', () => SAMY.handWorld('l', V(0, 0, 0)).add(V(0, 0.3, 0.1)), 0.5); fx(id + 0.1, 'sparkle', () => SAMY.handWorld('r', V(0, 0, 0)).add(V(0, 0.3, 0.1)), 0.5); }
}
