// 031 casino phone call (Sluth), all 13 beats. Sets are Blender bakes: den (hackerden, the teenager's bedroom, home), cas (casino2023, the floor),
// desk (helpdesk2023, the IT help desk), hall (hotelhall2023, a guest corridor), plus a backdrop set for the drawn boards.
// Every event is keyed to words (T(beat, word)); every value is a pure function of t.
import { loadBakedSet } from '../../../prototypes/blender-sets/bakedset.js';
import * as WB from '../../../prototypes/ricks-look/web2005.js';
import * as CS from '../../../prototypes/ricks-look/casino2023.js';
import * as CY from '../../../prototypes/ricks-look/crypto2022.js';
import { screenTex, phone } from '../../../prototypes/ricks-look/crime2020.js';
export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, wp, shot, hold, makeSticky, fx, cam, LOOK, talk, SEAT } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  // ---------------------------------------------------------------- sets
  const SD = '../../../prototypes/blender-sets/sets/';
  const load = async (name, dir, look, classes, skip = ['e']) => { const G = await loadBakedSet(THREE, SD + dir + '/'); const M = G.userData.mats;
    Object.assign(G.userData, { indoors: true, baked: true, marks: {}, mirror: [], castAtlas: LOOK[look].castAtlas || [], classes: Object.fromEntries(Object.entries(classes).map(([k, l]) => [k, l.map(a => M[a]).filter(Boolean)])), skipTone: skip.map(k => G.getObjectByName('atlas_' + k)).filter(Boolean) });
    X.addSet(name, G); return G; };
  const DEN = await load('den', 'hackerden', 'den', { wall: ['b'], paint: ['a'], wood: ['c'], cloth: ['d'] });
  const CAS = await load('cas', 'casino2023', 'casino', { wall: ['a'], paint: ['b', 'c'], wood: ['d'] });
  const DSK = await load('desk', 'helpdesk2023', 'desk', { wall: ['a', 'b'], paint: ['c', 'd'] });
  const HAL = await load('hall', 'hotelhall2023', 'hall', { wall: ['a'], wood: ['b'], paint: ['c'] });
  const PLT = X.addSet('plate', new THREE.Group()); Object.assign(PLT.userData, { indoors: true, marks: {}, mirror: [] });
  const D = (x, y, z) => wp(DEN, V(x, y, z)), C = (x, y, z) => wp(CAS, V(x, y, z)), H = (x, y, z) => wp(DSK, V(x, y, z)), Hl = (x, y, z) => wp(HAL, V(x, y, z)), Pp = (x, y, z) => wp(PLT, V(x, y, z));
  // ---------------------------------------------------------------- live screens
  const plate = (G, c, n, w, h, px = 768, o = {}) => { const s = screenTex(THREE, px, Math.round(px * h / w)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: s.t, toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(o.k ?? 1) }));
    const off = o.off || 0.004; m.position.set(c[0] + n[0] * off, c[1] + n[1] * off, c[2] + n[2] * off); G.add(m); m.updateMatrixWorld(true); m.lookAt(wp(G, V(c[0] + n[0], c[1] + n[1], c[2] + n[2]))); m.userData.noInk = m.userData.noCheck = m.userData.noFit = true; m.userData.noTone = true;
    let last = null; return { m, s, c, n, draw(key, fn) { if (key === last) return; last = key; fn(s.x, s.c.width, s.c.height); s.t.needsUpdate = true; } }; };
  const glows = (G, re) => G.children.filter(c => re.test(c.name));
  const tint = (list, col, k = 1) => list.forEach(c => c.traverse(q => { if (q.isMesh) q.material.color.set(col).multiplyScalar(k); }));
  const r15 = (t) => Math.round(t * 15) / 15, k01 = (a, b, t) => clamp((t - a) / (b - a)), T = (b, w, n) => WT(b, w, n);
  // den monitors
  const DFc = [-2.173, 1.084, -1.428], DFn = [0.940, 0, 0.342], DBc = [-2.194, 1.084, -2.022], DBn = [0.995, 0, 0.099];
  const DF = plate(DEN, DFc, DFn, 0.56, 0.32, 896, { off: 0.006 }), DB = plate(DEN, DBc, DBn, 0.56, 0.32, 512, { off: 0.006 });
  // casino: slot screens, ATM, jackpot board (their white glow plates are hidden; live planes sit just in front)
  const SLOT = { A1: [-4.790, -1.372], A2: [-4.135, -1.620], A3: [-3.481, -1.869], A4: [-2.827, -2.117], A5: [-2.172, -2.366], B1: [2.172, -2.366], B2: [2.827, -2.117], B3: [3.481, -1.869], B4: [4.135, -1.620], B5: [4.790, -1.372],
    C1: [3.155, -6.439], C2: [3.750, -6.070], C3: [4.345, -5.701], C4: [4.940, -5.332] };
  const BANKN = { A: [0.355, 0, 0.935], B: [-0.355, 0, 0.935], C: [-0.527, 0, 0.850] };
  const SP = (tag) => { const n = BANKN[tag[0]]; return C(STOOL[tag][0] + n[0] * 0.45, 0, STOOL[tag][1] + n[2] * 0.45); };
  const STOOL = { A2: [-3.939, -1.072], A3: [-3.287, -1.291], A4: [-2.612, -1.586], A5: [-1.989, -1.839], B1: [1.934, -1.821], B2: [2.636, -1.581], B3: [3.308, -1.333], B4: [3.918, -1.048] };
  glows(CAS, /^glow_scrw_glowscr/).forEach(c => (c.visible = false));
  const SLP = Object.fromEntries(Object.entries(SLOT).map(([k, [x, z]]) => { const n = BANKN[k[0]], c = Math.cos(7 * Math.PI / 180), s7 = Math.sin(7 * Math.PI / 180); return [k, plate(CAS, [x, 1.273, z], [n[0] * c, s7, n[2] * c], 0.52, 0.46, 320, { off: 0.008 })]; }));
  const ATM = plate(CAS, [2.700, 1.307, -4.016], [0, 0.247, 0.969], 0.34, 0.25, 384, { off: 0.008 }), JP = plate(CAS, [-5.934, 1.600, -5.400], [1, 0, 0], 2.48, 0.5, 1280, { off: 0.07 });
  const NEON = { neonp: '#ff3ab0', neonc: '#3ae8ff', neong: '#ffc83a' };
  const BANKG = Object.fromEntries(['A', 'B', 'C'].map(b => [b, glows(CAS, new RegExp('^glow_.*_glow(top|btn|candle)' + b + '$'))]));
  const ROOMG = glows(CAS, /^glow_.*_glow(chand|cove|down|pil|marq|sign|cage|atm|lift)$/);
  const glowCol = (c) => { const m = c.name.split('_')[1]; return NEON[m] ? [NEON[m], 2.2] : m === 'redl' ? ['#ff3a2a', 2.4] : m === 'bulbc' ? ['#eef6ff', 2.4] : ['#fff0c4', 2.6]; };
  const glowSet = (c, k) => { const [col, i] = glowCol(c); c.traverse(q => { if (q.isMesh) q.material.color.set(col).multiplyScalar(i * k); }); };
  // casino state per shot: s.cas = 'on' (default) | 'hook' (bank A dies one machine at a time) | 'chaos' (the whole floor dies) | 'dark'
  const HOOKOFF = { A1: 1.3, A2: 1.5, A3: 1.75, A4: 2.2, A5: 2.65 };
  const offK = (mode, tag, t) => { if (mode === 'dark') return 1; if (mode === 'on' || !mode) return 0;
    if (mode === 'hook') { const t0 = HOOKOFF[tag] ?? 3.55; return k01(t0, t0 + 0.12, t); }
    const order = ['B5', 'A5', 'B4', 'A4', 'B3', 'A3', 'B2', 'A2', 'B1', 'A1', 'C1', 'C2', 'C3', 'C4'], i = order.indexOf(tag), t0 = T(5, 'slot') + 0.05 + i * 0.075; return k01(t0, t0 + 0.12, t); };
  const bankOff = (mode, b, t) => mode === 'dark' ? 1 : mode === 'hook' ? (b === 'A' ? k01(T(0, 'call'), T(0, 'call') + 0.1, t) : k01(T(0, 'call') + 0.1, T(0, 'call') + 0.2, t)) : mode === 'chaos' ? k01(T(5, 'dark') - 0.1, T(5, 'dark'), t) : 0;
  X.atmOff = () => 0; X.jp = null;
  CAS.userData.update = (t, s) => { const mode = s.cas || 'on';
    for (const [tag, P] of Object.entries(SLP)) { const k = offK(mode, tag, t), seed = tag.charCodeAt(0) * 7 + +tag[1], win = s.win && s.win(tag, t);
      P.draw(k >= 1 ? 'off' : 's' + r15(t) + '|' + k.toFixed(2) + (win ? 'w' : ''), (x, w, h) => CS.drawSlot(x, w, h, { t, seed, spin: 1, off: k, win: win ? 1 : 0 })); }
    for (const b of ['A', 'B', 'C']) { const k = bankOff(mode, b, t); BANKG[b].forEach((c, i) => { c.visible = k < 1; if (c.visible) glowSet(c, (1 - k) * (0.85 + 0.15 * Math.sin(t * 7 + i))); }); }
    const dim = mode === 'dark' ? 0.32 : mode === 'chaos' ? lerp(1, 0.32, k01(T(5, 'dark'), T(5, 'dark') + 0.3, t)) : 1; ROOMG.forEach(c => glowSet(c, dim));
    const ak = s.atm ? s.atm(t) : mode === 'dark' ? 1 : 0; ATM.draw('a' + (ak > 0.5 ? Math.floor(t * 4) % 2 : 'ok' + Math.floor(t * 3)), (x, w, h) => CS.drawATM(x, w, h, { off: ak, t }));
    const jp = s.jp ? s.jp(t) : (mode === 'dark' ? { off: true } : { t }); JP.draw('j' + JSON.stringify(jp).slice(0, 40) + (jp.loss != null ? Math.round(jp.loss / 1e5) : Math.floor(t * 4)), (x, w, h) => CS.drawJackpot(x, w, h, jp)); };
  // help desk: status wall W1-W6, the hero monitors, the other desks
  glows(DSK, /^glow_scrw_glowscr/).forEach(c => (c.visible = false));
  const WALLP = [['W1', 1.98, -1.55], ['W2', 1.98, -2.67], ['W3', 1.98, -3.79], ['W4', 1.32, -1.55], ['W5', 1.32, -2.67], ['W6', 1.32, -3.79]].map(([n, y, z]) => plate(DSK, [-3.331, y, z], [1, 0, 0], 0.96, 0.53, 512, { off: 0.006 }));
  const HA = plate(DSK, [0.279, 1.075, -1.346], [0.520, 0, -0.854], 0.55, 0.32, 896, { off: 0.006 }), HB = plate(DSK, [0.283, 1.060, -1.684], [0.921, 0, -0.390], 0.49, 0.29, 512, { off: 0.006 });
  const D2 = plate(DSK, [-2.269, 1.075, -1.595], [0.476, 0, -0.880], 0.55, 0.32, 896, { off: 0.006 }), D3 = plate(DSK, [-1.131, 1.075, -3.545], [-0.476, 0, -0.880], 0.55, 0.32, 384, { off: 0.006 }), D4 = plate(DSK, [1.669, 1.075, -3.595], [-0.476, 0, -0.880], 0.55, 0.32, 384, { off: 0.006 });
  const WLAB = ['SLOTS', 'HOTEL KEYS', 'CASH', 'BOOKINGS', 'CAMERAS', 'EMAIL'];
  // wall(t, f): f(i) -> { state, k } for each plate (default all OK)
  const wall = (t, f = () => ({ state: 'ok' })) => WALLP.forEach((P, i) => { const o = f(i); P.draw(o.state + (o.k ?? '') + (o.state === 'ok' || o.state === 'hacked' || o.state === 'ransom' ? Math.floor(t * 6) : ''), (x, w, h) => CS.drawStatus(x, w, h, { label: WLAB[i], t, seed: i, ...o })); });
  const ticket = (P, key, k = 0) => P.draw(key, (x, w, h) => { x.fillStyle = '#eef2fa'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d3f9e'; x.fillRect(0, 0, w, h * 0.14); x.fillStyle = '#c9d2e4'; for (let i = 0; i < 6; i++) x.fillRect(w * 0.05, h * (0.22 + i * 0.12), w * (0.85 - 0.1 * (i % 3)), h * 0.05); });
  ticket(D3, 'a'); ticket(D4, 'a');
  // hotel corridor lock LEDs
  const LEDS = glows(HAL, /^glow_redl_glowlock/), HEROLED = LEDS.find(c => /R1$/.test(c.name));
  X.heroLed = () => [0, '#000000'];
  HAL.userData.update = (t) => { LEDS.forEach((c, i) => { if (c === HEROLED) { const [k, col] = X.heroLed(t); tint([c], col, k); } else tint([c], '#ff2a1a', Math.sin(t * 9 + i * 1.7) > 0 ? 2.4 : 0.35); }); };
  // ---------------------------------------------------------------- cast
  const R = X.RICH, mk = (s) => X.addCast(makeSticky(THREE, { rich: R, ...s }));
  const TEEN = mk({ seed: 401, costume: { base: '#4a64a8', collar: '#3a5090', patch: '#3a5090', trousers: '#2a2a3a' }, sleeve: '#4a64a8', legC: '#2a2a3a', hat: 'beanie', hatC: '#d8261c', hair: '#3a2416', hairStyle: 'side', brows: 'thick' });
  const HELP = mk({ seed: 402, costume: { base: '#ffd23a', collar: '#e8b020', shirt: '#f4f1e8', trousers: '#3a3a6a' }, sleeve: '#ffd23a', legC: '#3a3a6a', hat: 'none', hair: '#8a3a1a', hairStyle: 'bun', glasses: true });
  const WORK = mk({ seed: 403, costume: { base: '#f2efe8', vest: '#8a1a2a', cravat: '#17121c', trousers: '#1e1a22' }, sleeve: '#f2efe8', legC: '#1e1a22', hat: 'none', hair: '#1a1214', hairStyle: 'bob' });
  const GUEST = mk({ seed: 404, costume: { base: '#ff6a3a', stripes: '#ffd23a', stripeN: 7, collar: '#e04a20', trousers: '#c8b890' }, sleeve: '#ff6a3a', legC: '#c8b890', hat: 'none', hair: '#6a5a50', hairStyle: 'side', tache: true });
  const DET = mk({ seed: 405, costume: { base: '#f2efe8', coat: '#3a3a44', cravat: '#1a1a22', trousers: '#2a2a30' }, sleeve: '#3a3a44', legC: '#2a2a30', hat: 'homburg', hatC: '#2a2a30', hair: '#7a7470', hairStyle: 'side', brows: 'thick' });
  const DET2 = mk({ seed: 406, costume: { base: '#f2efe8', coat: '#1e2a4a', cravat: '#1e2a4a', trousers: '#1e2a4a' }, sleeve: '#1e2a4a', legC: '#1e2a4a', hat: 'none', hair: '#2a1a14', hairStyle: 'bun' });
  const BOSS = mk({ seed: 407, costume: { base: '#f2efe8', coat: '#1a2440', cravat: '#c8261c', trousers: '#1a2440' }, sleeve: '#1a2440', legC: '#1a2440', hat: 'none', hair: '#b8b0a8', hairStyle: 'side', glasses: true });
  const GAM1 = mk({ seed: 408, costume: { base: '#e05aa0', collar: '#c04080', buttons: '#ffd23a', trousers: '#5a4a6a' }, sleeve: '#e05aa0', legC: '#5a4a6a', hat: 'none', hair: '#e8e4dc', hairStyle: 'bob', glasses: true });
  const GAM2 = mk({ seed: 409, costume: { base: '#2fa06a', collar: '#1a8050', trousers: '#3a3a4a' }, sleeve: '#2fa06a', legC: '#3a3a4a', hat: 'flatcap', hatC: '#5a4a3a', hair: '#3a2a20', hairStyle: 'side' });
  const GAM3 = mk({ seed: 410, costume: { base: '#7a4ae0', collar: '#5a30c0', trousers: '#2a3a5a' }, sleeve: '#7a4ae0', legC: '#2a3a5a', hat: 'none', hair: '#1a1214', hairStyle: 'bowl' });
  const GUARD = mk({ seed: 411, costume: { base: '#2a2e3a', collar: '#1a1e2a', buttons: '#ffd23a', belt: '#17121c', trousers: '#1e222c' }, sleeve: '#2a2e3a', legC: '#1e222c', hat: 'kepi', hatC: '#1e222c', hair: '#3a2a20', hairStyle: 'side' });
  TEEN.setTalk(talk('caller')); HELP.setTalk(talk('helpdesk')); GUEST.setTalk(talk('guest')); DET.setTalk(talk('detective'));
  { const hs = CS.headset(THREE, { R: 0.27 }); HELP.head.add(hs); }
  // ---------------------------------------------------------------- props
  const prop = (o, cls) => { o.userData.cls = cls; return X.addProp(o); };
  const PH = prop(phone(THREE, { w: 360 }), 'metal'), PHW = prop(phone(THREE, { w: 360, color: '#e8e4dc' }), 'metal');
  PH.traverse(o => { o.userData.noCheck = true; }); PHW.traverse(o => { o.userData.noCheck = true; });
  const CAMS = [0, 1].map(() => prop(CS.secCam(THREE), 'paint')), TORCH = prop(CS.torch(THREE, { len: 2.8, spread: 0.6 }), 'metal'), TORCH2 = prop(CS.torch(THREE, { len: 2.0, spread: 0.45 }), 'metal');
  TORCH.traverse(o => { o.userData.noCheck = true; }); TORCH2.traverse(o => { o.userData.noCheck = true; });
  const CLIP = prop(CS.clipboard(THREE), 'paper'), PEN = prop(CS.pen(THREE), 'paint'), KEYC = prop(CS.keycard(THREE), 'paint'); KEYC.traverse(o => { o.userData.noCheck = true; }); PEN.traverse(o => { o.userData.noCheck = true; });
  const BAGS = [prop(CS.suitcase(THREE, { color: '#d8261c' }), 'paint'), prop(CS.suitcase(THREE, { color: '#2a8ad8', h: 0.55 }), 'paint'), prop(CS.suitcase(THREE, { color: '#ffd23a', h: 0.5 }), 'paint')];
  const LAPS = [0, 1].map(i => prop(CY.laptop(THREE, { w: 0.4, px: 384, color: i ? '#3a404c' : '#2a6ad8' }), 'metal')); LAPS.forEach(l => { l.userData.lid.rotation.x = Math.PI / 2 - 0.08; l.userData.draw((x, w, h) => { x.fillStyle = '#0a0e1a'; x.fillRect(0, 0, w, h); }, 'off'); });
  const EBOX = prop(WB.evidenceBox(THREE, { w: 0.5, h: 0.3, d: 0.4 }), 'paper');
  const BAN = prop(WB.card(THREE, { w: 0.44, h: 0.34, px: 640 }), 'paper'); BAN.userData.draw((x, w, h) => CS.drawBan(x, w, h, 0), 'b0');
  const CPAY = prop(WB.card(THREE, { w: 0.36, h: 0.26, px: 512, back: '#2fb05a' }), 'paper'), CREF = prop(WB.card(THREE, { w: 0.36, h: 0.26, px: 512, back: '#e0362a' }), 'paper');
  CPAY.userData.draw((x, w, h) => CS.drawWord(x, w, h, 'PAY', '#2fb05a'), 'p'); CREF.userData.draw((x, w, h) => CS.drawWord(x, w, h, 'REFUSE', '#e0362a'), 'r');
  const LEVER = WB.lever(THREE, { len: 0.36 }); LEVER.position.set(-3.27, 1.32, -0.95); LEVER.rotation.y = Math.PI / 2; DSK.add(LEVER); LEVER.userData.cls = 'paint';
  const LEVB = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.5, 0.26), new THREE.MeshStandardMaterial({ color: '#e8e4dc', roughness: 0.6 })); LEVB.position.set(-3.33, 1.4, -0.95); DSK.add(LEVB);
  X.leverK = () => 0; DSK.userData.update = (t) => LEVER.userData.set(X.leverK(t));
  X.inside.push(...LAPS.map(l => ({ item: l, container: EBOX })));
  // ---------------------------------------------------------------- helpers
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
  const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
  const face = (p, off = 0) => X.yawTo(p, cam.position) + off;
  const rx = (t0, list, step = 0.38) => list.map((e, i) => [t0 + i * step, e]);
  const type = (t, y = 0.92, z = 0.42, w = 0.17) => ({ hl: [-w + 0.03 * Math.sin(t * 23), y + 0.03 * Math.max(0, Math.sin(t * 19)), z], hr: [w + 0.03 * Math.sin(t * 21 + 1), y + 0.03 * Math.max(0, Math.sin(t * 17 + 2)), z] });
  const ins = (G, p, n, w, o = {}) => ({ oy: 0, tg: wp(G, V(...p)), w, yaw: Math.atan2(n[0], n[2]) * 180 / Math.PI + (o.dy ?? 0), elev: o.elev ?? 0, fov: o.fov ?? 34 });
  const reach = (c, side, Wt, placeFn, h0) => { let h = [...h0]; const q = new THREE.Quaternion(); for (let i = 0; i < 4; i++) { placeFn(h); const e = Wt.clone().sub(c.handWorld(side, V(0, 0, 0))); c.root.getWorldQuaternion(q); e.applyQuaternion(q.invert()); h = [h[0] + e.x / 0.8, h[1] + e.y, h[2] + e.z / 0.55]; } placeFn(h); return h; };
  const inHand = (m, c, s, rot = [0, 0, 0], sc = 1, off = [0, 0, 0]) => { m.visible = true; m.position.copy(c.handWorld(s, V(0, 0, 0))).add(V(...off)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateX(rot[0]); m.rotateY(rot[1]); m.rotateZ(rot[2]); m.scale.setScalar(sc); };
  const between = (m, c, rot = [0, 0, 0], sc = 1, off = [0, 0, 0]) => { m.visible = true; const a = c.handWorld('l', V(0, 0, 0)), b = c.handWorld('r', V(0, 0, 0)); m.position.copy(a.lerp(b, 0.5)).add(V(...off)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateX(rot[0]); m.rotateY(rot[1]); m.rotateZ(rot[2]); m.scale.setScalar(sc); };
  const walkPath = (g, pts, t, t0, sp, ryEnd, pose, ex, o = {}) => { let tt = t0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]) / sp; if (t < tt + d || i === pts.length - 1) { X.walkTo(g, pts[i - 1], pts[i], (t - tt) / d, 0, 1, i === pts.length - 1 ? (ryEnd ?? face(pts[i])) : X.yawTo(pts[i - 1], pts[i]), pose, ex, t, o); return; } tt += d; } };
  const yawOf = (n) => Math.atan2(n[0], n[2]);
  // the phone at someone's ear: the hand is raised beside the head and the phone stands against the cheek
  const atEar = (c, side, m, k = 1) => { inHand(m, c, side, [0.05, side === 'r' ? -0.25 : 0.25, side === 'r' ? 0.3 : -0.3], 1.2, [0, 0.05, 0]); };
  const EAR = { r: [0.37, 1.56, 0.06], l: [-0.37, 1.56, 0.06] };
  // the teenager in his gaming chair: the chair faces the monitors (-x); he sits turned to the lens with the screen at his shoulder
  const CHR = [-1.45, 0, -1.75];
  // a phone held to the ear: it stands beside the head on the lens's side (side +1 = screen right), facing the lens a little turned, and the hand reaches it
  const CR_ = V(0, 0, 0), CU_ = V(0, 1, 0), CF_ = V(0, 0, 0);
  const phoneAt = (c, m, side, placeFn, h0, k = 1) => { const hd = c.head.getWorldPosition(V(0, 0, 0)); CR_.set(1, 0, 0).applyQuaternion(cam.quaternion); CF_.copy(cam.position).sub(hd).normalize();
    const pos = hd.clone().addScaledVector(CR_, side * 0.3).addScaledVector(CU_, -0.02).addScaledVector(CF_, 0.05);
    const rest = c.handWorld(side > 0 ? 'r' : 'l', V(0, 0, 0)); const tg = rest.clone().lerp(pos.clone().addScaledVector(CU_, -0.07), k);
    reach(c, side > 0 ? 'r' : 'l', tg, placeFn, h0);
    m.visible = true; m.position.copy(pos.clone().lerp(c.handWorld(side > 0 ? 'r' : 'l', V(0, 0, 0)).addScaledVector(CU_, 0.07), 1 - k)); m.quaternion.copy(cam.quaternion); m.rotateZ(-side * 0.25 * k); m.rotateY(side * 0.5 * k); m.rotateX(-1.2 * (1 - k)); m.scale.setScalar(1.25); };
  const teenSit = (t, ex, o = {}) => { const p = D(CHR[0] + (o.dx ?? 0), 0, CHR[2] + (o.dz ?? 0.3)), ry = o.ry ?? face(p, (o.off ?? -0.7) * 0.5);
    const placeT = (hr) => { pl(TEEN, p, ry, 'sit', ex, t, { seat: 0.52, edge: o.edge ?? 0.22, k2cam: o.k2cam ?? 0.75, ...type(t, o.ty ?? 0.9, 0.42), ...o.h, ...(hr ? { hr } : {}) }); if (o.lean) { TEEN.body.rotation.x += o.lean; TEEN.root.updateMatrixWorld(true); } };
    placeT(null); if (o.phone != null) phoneAt(TEEN, PH, 1, placeT, [0.3, 1.4, 0.2], o.phone); };
  const denScreens = (t, front, back) => { DF.draw(front[0], front[1]); DB.draw(back ? back[0] : 'b' + Math.floor(t * 3), back ? back[1] : (x, w, h) => CS.drawStatus(x, w, h, { label: 'CHAT', t, seed: 9 })); };
  const panel = (k) => ['pn' + Math.round(k * 30), (x, w, h) => CS.drawPanel(x, w, h, k)];
  // the help-desk worker at her desk (chair_H faces the camera); hero view from the front right
  const CHH = [0.758, 0, -2.16];
  const helpSit = (t, ex, o = {}) => { const p = H(CHH[0], 0, CHH[2]); pl(HELP, p, o.ry ?? face(p, o.off ?? 0.15), 'sit', ex, t, { seat: 0.51, edge: 0.1, tuck: true, k2cam: 0.8, ...type(t, o.ty ?? 0.9, 0.46, 0.18), ...o.h }); };
  const deskBase = (t) => { HB.draw('hb' + Math.floor(t * 2), (x, w, h) => CS.drawStatus(x, w, h, { label: 'TICKETS', t, seed: 3 })); D2.draw('d2', (x, w, h) => CS.drawLogin(x, w, h, { state: 'ok' })); };
  X.chipFn = null; X.labelAt = { 6: 'fifteen', 10: 'turned', 11: 'hundred' };

  // ================================================================ 0 hook: he is on the phone, flicks his remote switch; a bank of slots dies one by one
  { const a = 0, sl = T(0, 'slot') - 0.06, sw = T(0, 'switch');
    shot(a, 'den', hold(a, { tg: D(-1.75, 1.2, -1.6), w: 1.15, yaw: 10, elev: 4, fov: 34 }, [{ T: sw + 0.05, f: 8, w: 0.92, tg: D(-1.85, 1.15, -1.55), yaw: 14 }], { push: 0.002, type: 'ms' }), (u, t) => {
      const k = k01(sw + 0.08, sl + 0.05, t); denScreens(t, panel(k));
      const jab = k01(sw - 0.15, sw + 0.05, t) * (1 - k01(sw + 0.25, sw + 0.5, t));
      teenSit(t, [[0, 'smug'], [0.3, 'scheme'], [sw + 0.1, 'grin'], [sw + 0.5, 'laugh']], { off: -0.75, phone: 1, h: { hl: [-0.22 - 0.06 * jab, lerp(1.05, 0.86, jab), lerp(0.36, 0.5, jab)] } }); PH.userData.draw((x, w, h) => CS.drawCall(x, w, h, { name: 'HELP DESK', t: 12 + t }), 'c' + Math.floor(t)); }, S_('den', { focusOn: TEEN, dofType: 'ms', lightAt: D(-1.4, 1, -1.5) }));
    shot(sl, 'casino', hold(sl, { tg: C(-2.68, 1.45, -2.0), w: 2.0, yaw: 22, elev: 3, fov: 40 }, [{ T: T(0, 'giant'), f: 30, w: 1.85, tg: C(-2.55, 1.45, -2.0), yaw: 18 }, { T: T(0, 'call') - 0.05, f: 7, w: 1.6, tg: C(-2.5, 1.48, -2.0) }], { push: 0.0015, type: 'ms' }), (u, t) => {
      const p = C(-1.88, 0, -1.5), lk = T(0, 'with');
      pl(GAM3, p, face(p, lerp(-0.2, -1.1, k01(lk - 0.6, lk - 0.2, t))), 'idle', [[0, 'happy'], [lk - 0.6, 'surprised'], [lk - 0.2, 'shock'], [lk + 0.2, 'panic'], [lk + 0.6, 'shock']], t, { still: true, hr: t > lk - 0.6 ? [0.42, lerp(1.0, 1.62, k01(lk - 0.5, lk - 0.2, t)), 0.25] : [0.3, 1.1 + 0.04 * Math.sin(t * 8), 0.4], hl: t > lk ? [-0.42, 1.6, 0.25] : [-0.25, 0.95, 0.2] });
     }, S_('cas', { cas: 'hook', xf: true, focusOn: GAM3, dofType: 'ms', lightAt: C(-2.6, 1, -1.8) }));
    fx(T(0, 'call') + 0.02, 'impact', () => C(-3.0, 1.6, -2.0), 0.6); }

  // ================================================================ 1 stakes: he spins round in his chair to the lens: just fifteen
  { const a = T(1, 'And') - 0.06, po = T(1, 'police'), fi = T(1, 'fifteen');
    X.chipFn = (t) => t >= fi - 0.05 && t < fi + 1.3 ? ['AGE *15*', clamp((t - fi + 0.05) / 0.15) * clamp((fi + 1.3 - t) / 0.2)] : null;
    shot(a, 'den', hold(a, { tg: D(-1.55, 1.2, -1.7), w: 1.45, yaw: 8, elev: 4, fov: 34 }, [{ T: fi - 0.1, f: 7, w: 1.05, tg: D(-1.45, 1.3, -1.7), yaw: 6 }], { push: 0.002, type: 'ms' }), (u, t) => {
      denScreens(t, panel(1)); const sp = ease(po - 0.1, po + 0.55, t), p = D(...CHR);
      const ry = lerp(-Math.PI / 2 - 0.2, face(p, 0.05), sp) + (sp > 0 && sp < 1 ? 0 : 0) + 0.12 * Math.sin(Math.max(0, t - po - 0.6) * 3) * k01(po + 0.5, po + 0.8, t);
      teenSit(t, [[0, 'focus'], [po, 'surprised'], [po + 0.4, 'smug'], [fi - 0.3, 'grin'], [fi + 0.1, 'laugh'], [fi + 0.5, 'smug']], { ry, k2cam: lerp(0.5, 0.85, sp), h: sp > 0.5 ? { hl: [-0.3, 1.0, 0.36], hr: fi - 0.1 < t ? [0.42, 1.45 + 0.04 * Math.sin(t * 7), 0.3] : [0.3, 1.0, 0.36] } : {} }); }, S_('den', { xf: true, focusOn: TEEN, dofType: 'ms', lightAt: D(-1.4, 1, -1.5) })); }

  // ================================================================ 2 setting: the busy floor; cameras everywhere; a worker locked out rings the help desk
  { const a = T(2, 'Picture') - 0.06, th = T(2, 'thousands'), ca = T(2, 'cameras'), b = ca - 0.08, c = T(2, 'But') - 0.08, fo = T(2, 'forgets'), d = T(2, 'forgets') - 0.05, e = T(2, 'they') - 0.06, ri = T(2, 'ring');
    const gamblers = (t, o = {}) => { const p1 = SP('B2'), p2 = SP('B3'), p3 = SP('A5');
      const press = (ph) => [0.26, 1.02 + 0.07 * Math.max(0, Math.sin(t * 7 + ph)), 0.52];
      pl(GAM1, p1, 2.79 - 1.15, 'idle', rx(a, ['greedy', 'happy', 'greedy', 'grin', 'greedy'], 0.9), t, { still: true, k2cam: 0.85, hr: press(0), hl: [-0.2, 0.95, 0.3] });
      pl(GAM2, p2, 2.79 - 1.8, 'idle', rx(a + 0.4, ['focus', 'greedy', 'laugh', 'focus'], 1.1), t, { still: true, k2cam: 0.8, hr: [0.3, 1.25 - 0.3 * Math.max(0, Math.sin(t * 3.2)), 0.45], hl: [-0.2, 0.95, 0.3] });
      if (!o.noA) pl(GAM3, p3, -2.79 + 1.15, 'idle', rx(a + 0.2, ['happy', 'greedy', 'grin'], 1.2), t, { still: true, k2cam: 0.85, hr: press(2), hl: [-0.2, 0.95, 0.3] }); };
    shot(a, 'casino', hold(a, { tg: C(2.9, 1.4, -1.45), w: 2.0, yaw: -24, elev: 4, fov: 40 }, [{ T: th - 0.05, f: 24, w: 1.8, tg: C(3.0, 1.38, -1.4), yaw: -28 }], { push: 0.0018, type: 'fs' }), (u, t) => { gamblers(t);
      walkPath(WORK, [C(1.0, 0, -4.6), C(1.2, 0, -2.6), C(1.6, 0, -0.6)], t, a, 1.0, null, 'idle', rx(a, ['happy', 'kind', 'happy'], 1.0), { hr: [0.35, 1.0, 0.35] }); }, S_('cas', { xf: true, focusOn: WORK, dofType: 'fs', lightAt: C(0.5, 1, -2.4), win: (tag, t) => tag === 'B2' && t > a + 1.4 }));
    shot(b, 'casino', hold(b, { tg: C(-0.9, 2.55, -2.4), w: 1.3, yaw: 10, elev: -18, fov: 38 }, [{ T: ca + 0.35, f: 20, w: 1.6, tg: C(-0.7, 2.5, -2.6) }], { push: 0.002, type: 'cu' }), (u, t) => {
      CAMS[0].visible = true; CAMS[0].position.copy(C(-0.9, 3.2, -2.4)); CAMS[0].scale.setScalar(1.25); CAMS[0].userData.aim(0.9 * Math.sin((t - b) * 1.6) - 0.2, 0.45);
      CAMS[1].visible = true; CAMS[1].position.copy(C(1.6, 3.2, -4.2)); CAMS[1].scale.setScalar(1.25); CAMS[1].userData.aim(-0.8 + 0.7 * Math.sin((t - b) * 1.3 + 1), 0.5);
      gamblers(t, { noA: true }); }, S_('cas', { dofType: 'cu', focusAt: () => C(-0.9, 2.9, -2.4), arc: 0.6 }));
    // a casino worker at her desk: locked out, frowns, picks up her phone
    const CH2 = [-1.881, 0, -2.41], wk = (t, ex, o = {}) => { const p = H(CH2[0], 0, CH2[2]); pl(WORK, p, face(p, o.off ?? -0.2), 'sit', ex, t, { seat: 0.51, edge: 0.24, k2cam: 0.8, ...(o.h || type(t, 0.9, 0.46)) }); };
    const lock = (t, k) => D2.draw('l' + Math.round(k * 20) + Math.floor(t * 20) % 2, (x, w, h) => CS.drawLogin(x, w, h, { state: k > 0 ? 'locked' : 'ok', stars: Math.min(8, Math.floor((t - c) * 6)), k, shake: k > 0 && k < 1 ? 1 : 0, t }));
    shot(c, 'desk', hold(c, { tg: H(-1.95, 1.22, -2.2), w: 1.35, yaw: 18, elev: 3, fov: 34 }, [{ T: fo - 0.05, f: 7, w: 1.05, tg: H(-1.9, 1.32, -2.3) }], { push: 0.002, type: 'ms' }), (u, t) => { deskBase(t); wall(t); lock(t, k01(fo, fo + 0.2, t)); helpOff();
      wk(t, [[0, 'focus'], [fo - 0.1, 'sceptical'], [fo + 0.25, 'worried'], [fo + 0.6, 'angry']], { h: t > fo ? { hl: [-0.2, 0.92 + 0.08 * Math.max(0, Math.sin(t * 16)), 0.46], hr: [0.25, 0.92 + 0.08 * Math.max(0, Math.sin(t * 14 + 1)), 0.46] } : type(t, 0.9, 0.46) }); }, S_('desk', { xf: true, focusOn: WORK, dofType: 'ms', lightAt: H(-1.9, 1, -2.0) }));
    shot(d + 0.55, 'desk', hold(d + 0.55, { ...ins(DSK, [-2.269, 1.075, -1.595], [0.476, 0, -0.880], 0.46, { dy: -12, fov: 50 }) }, [{ T: e - 0.15, f: 8, w: 0.4 }], { push: 0.0015, type: 'insert' }), (u, t) => { deskBase(t); wall(t); lock(t, 1); helpOff();
 }, S_('desk', { dofType: 'insert', arc: 0.4 }));
    shot(e, 'desk', hold(e, { tg: H(-1.92, 1.3, -2.3), w: 1.2, yaw: 14, elev: 3, fov: 34 }, [{ T: ri + 0.1, f: 8, w: 1.0, tg: H(-1.9, 1.38, -2.35) }], { push: 0.002, type: 'cu' }), (u, t) => { deskBase(t); wall(t); lock(t, 1); helpOff();
      const up = ease(e, ri + 0.1, t); wk(t, [[0, 'angry'], [ri - 0.1, 'worried'], [ri + 0.35, 'focus']], { h: { hl: [-0.2, 0.92, 0.46], hr: [lerp(0.28, 0.3, up), lerp(0.95, 1.5, up), lerp(0.46, 0.16, up)] } });
      if (up > 0.6) atEar(WORK, 'r', PHW); else inHand(PHW, WORK, 'r', [-1.2, 0, 0], 1.35, [0, 0.02, 0.02]); PHW.userData.draw((x, w, h) => CS.drawCall(x, w, h, { name: 'HELP DESK', ring: 1, t: 0 }), 'hd'); }, S_('desk', { focusOn: WORK, dofType: 'cu', lightAt: H(-1.9, 1, -2.0) })); }
  function helpOff() { HA.draw('ha0', (x, w, h) => CS.drawStatus(x, w, h, { label: 'TICKETS', seed: 4 })); }

  // ================================================================ 3 trick: he finds a real worker's name online, rings, puts on a grown-up voice; she helps
  { const a = T(3, 'The') - 0.06, br = T(3, 'bragged'), nm = T(3, 'name'), b = T(3, 'found') - 0.1, c = T(3, 'rang') - 0.08, pr = T(3, 'pretended'), d = T(3, 'Hi') - 0.12, e = T(3, 'No') - 0.1, pw = T(3, 'password');
    shot(a, 'den', hold(a, { tg: D(-1.65, 1.25, -1.62), w: 1.3, yaw: 10, elev: 4, fov: 34 }, [{ T: br, f: 8, w: 1.05, tg: D(-1.55, 1.32, -1.62) }], { push: 0.002, type: 'ms' }), (u, t) => {
      denScreens(t, ['wp0' + r15(t), (x, w, h) => CS.drawWorkProfile(x, w, h, { hl: 0 })]);
      teenSit(t, rx(a, ['scheme', 'smug', 'laugh', 'smug'], 0.4), { off: -0.6, h: k01(br - 0.1, br + 0.1, t) * (1 - k01(br + 0.6, br + 0.8, t)) > 0 ? { hl: [-0.42, 1.48, 0.3], hr: [0.42, 1.48 + 0.05 * Math.sin(t * 9), 0.3] } : type(t, 0.9, 0.44) }); }, S_('den', { xf: true, focusOn: TEEN, dofType: 'ms', lightAt: D(-1.4, 1, -1.5) }));
    shot(b, 'den', hold(b, { ...ins(DEN, DFc, DFn, 0.66, { dy: -22 }) }, [{ T: nm - 0.08, f: 7, w: 0.48, tg: D(-2.17, 1.13, -1.47) }], { push: 0.0015, type: 'insert' }), (u, t) => {
      const sc = k01(b, b + 0.5, t); denScreens(t, ['wp' + r15(t), (x, w, h) => { CS.drawWorkProfile(x, w, h, { hl: k01(nm, nm + 0.35, t) }); const cx = lerp(w * 0.8, w * 0.52, ease(b, nm - 0.1, t)), cy = lerp(h * 0.8, h * 0.4, ease(b, nm - 0.1, t)); x.fillStyle = '#fff'; x.strokeStyle = '#17121c'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 20, cy + 52); x.lineTo(cx + 30, cy + 34); x.lineTo(cx + 50, cy + 40); x.closePath(); x.fill(); x.stroke(); }]); }, S_('den', { dofType: 'insert', arc: 0.4 }));
    shot(c, 'den', hold(c, { tg: D(-1.55, 1.3, -1.65), w: 1.2, yaw: 8, elev: 4, fov: 34 }, [{ T: pr - 0.05, f: 8, w: 1.0, tg: D(-1.5, 1.36, -1.65) }], { push: 0.002, type: 'cu' }), (u, t) => {
      denScreens(t, ['wp1', (x, w, h) => CS.drawWorkProfile(x, w, h, { hl: 1 })]); const up = ease(c, c + 0.4, t);
      teenSit(t, [[0, 'focus'], [c + 0.3, 'smug'], [pr - 0.1, 'scheme'], [pr + 0.3, 'stern'], [pr + 0.7, 'smug']], { off: -0.5, phone: up, h: { hl: t > pr ? [-0.4, 1.25 + 0.04 * Math.sin(t * 5), 0.36] : [-0.22, 0.92, 0.4] } });
      PH.userData.draw((x, w, h) => CS.drawCall(x, w, h, { name: 'HELP DESK', ring: 1, t: t - c }), 'r' + Math.floor((t - c) * 2));
      if (t > pr) { TEEN.head.rotation.x -= 0.08 * k01(pr, pr + 0.3, t); TEEN.root.updateMatrixWorld(true); } }, S_('den', { focusOn: TEEN, dofType: 'cu', lightAt: D(-1.4, 1, -1.5) }));
    // his own line: fake grown-up voice
    shot(d, 'den', hold(d, { tg: D(-1.48, 1.38, -1.68), w: 0.98, yaw: 6, elev: 3, fov: 34 }, [{ T: T(3, 'reset') - 0.08, f: 7, w: 0.86, tg: D(-1.46, 1.4, -1.68) }], { push: 0.003, type: 'cu' }), (u, t) => {
      denScreens(t, ['wp1', (x, w, h) => CS.drawWorkProfile(x, w, h, { hl: 1 })]);
      teenSit(t, [[0, 'kind'], [d + 0.45, 'sad'], [T(3, 'Can') - 0.05, 'kind'], [T(3, 'reset'), 'happy'], [T(3, 'login'), 'smug']], { off: -0.45, phone: 1, h: { hl: [-0.36 - 0.06 * Math.sin(t * 4), 1.18 + 0.1 * Math.sin(t * 3), 0.36] } }); PH.userData.draw((x, w, h) => CS.drawCall(x, w, h, { name: 'HELP DESK', t: t - c }), 'r' + Math.floor((t - c) * 2)); }, S_('den', { focusOn: TEEN, dofType: 'cu', lightAt: D(-1.4, 1, -1.5) }));
    // hers: beaming, typing
    shot(e, 'desk', hold(e, { tg: H(0.72, 1.32, -2.05), w: 1.25, yaw: 22, elev: 3, fov: 34 }, [{ T: T(3, "Here's") - 0.08, f: 7, w: 1.05, tg: H(0.72, 1.36, -2.08) }], { push: 0.003, type: 'cu' }), (u, t) => { wall(t); HB.draw('hb', (x, w, h) => CS.drawStatus(x, w, h, { label: 'TICKETS', t: 0, seed: 3 })); helpOff();
      const hp = T(3, "Here's"), sw = k01(T(3, 'problem') - 0.05, T(3, 'problem') + 0.15, t) * (1 - k01(hp - 0.1, hp + 0.05, t));
      helpSit(t, [[0, 'laugh'], [T(3, 'problem'), 'grin'], [hp, 'happy'], [hp + 0.35, 'laugh'], [pw + 0.1, 'grin']], { off: 0.1, h: sw > 0 ? { hl: [-0.2, 0.92, 0.46], hr: [0.45, lerp(1.0, 1.5, sw), 0.3] } : type(t, 0.9, 0.46, 0.18) }); }, S_('desk', { xf: true, focusOn: HELP, dofType: 'cu', lightAt: H(0.8, 1.1, -1.8) }));
    fx(nm + 0.05, 'sparkle', () => D(-2.1, 1.15, -1.35), 0.5); fx(T(3, 'problem') + 0.05, 'sparkle', () => H(1.2, 1.7, -1.9), 0.5); }

  // ================================================================ 4 inside: the password works; a red dot hops computer to computer; the boss pulls the big switch
  { const a = T(4, 'With') - 0.08, b = T(4, 'crept') - 0.15, cr = T(4, 'crept'), de = T(4, 'deeper'), c = T(4, 'To', 2) - 0.08, th = T(4, 'throw'), sw = T(4, 'switching');
    shot(a, 'den', hold(a, { ...ins(DEN, DFc, DFn, 0.62, { dy: -20 }) }, [{ T: T(4, 'password') - 0.05, f: 7, w: 0.5 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      const ty = k01(a + 0.05, a + 0.45, t), ok = k01(T(4, 'password') + 0.05, T(4, 'password') + 0.25, t);
      denScreens(t, ['lg' + Math.round(ty * 12) + Math.round(ok * 10), (x, w, h) => CS.drawLogin(x, w, h, { state: ok > 0 ? 'granted' : 'ok', stars: Math.round(ty * 9), k: ok, pw: null })]); }, S_('den', { xf: true, dofType: 'insert', arc: 0.4 }));
    shot(b, 'den', hold(b, { ...ins(DEN, DFc, DFn, 0.62, { dy: -18 }) }, [{ T: de - 0.1, f: 20, w: 0.5, tg: D(-2.17, 1.06, -1.43) }], { push: 0.0012, type: 'insert' }), (u, t) => {
      const k = k01(cr, c - 0.05, t); denScreens(t, ['net' + Math.round(k * 120), (x, w, h) => CS.drawNet(x, w, h, Math.pow(k, 0.9))]); }, S_('den', { dofType: 'insert', arc: 0.5 }));
    // the status wall goes red; the boss marches in and pulls the switch; the screens die one by one
    X.leverK = (t) => k01(sw - 0.05, sw + 0.2, t);
    shot(c, 'deskRed', hold(c, { tg: H(-2.95, 1.45, -1.35), w: 1.9, yaw: 80, elev: 3, fov: 36 }, [{ T: sw - 0.15, f: 8, w: 1.7, tg: H(-3.0, 1.42, -1.3), yaw: 78 }], { push: 0.002, type: 'ms' }), (u, t) => {
      wall(t, (i) => t > sw + 0.15 + i * 0.12 ? { state: 'off' } : { state: 'hacked' }); deskBase(t); helpOff();
      const p0 = H(-0.7, 0, -1.0), p1 = H(-2.72, 0, -1.25), arrive = th + 0.4;
      if (t < arrive) X.walkTo(BOSS, p0, p1, (t - c) / (arrive - c), 0, 1, X.yawTo(p0, p1), 'idle', [[0, 'angry']], t, {});
      else { const gr = k01(sw - 0.35, sw - 0.12, t), ex = [[0, 'angry'], [sw - 0.2, 'stern'], [sw + 0.1, 'angry'], [sw + 0.5, 'shock'], [sw + 0.9, 'stern']], ry = face(p1, 0.5);
        const placeB = (h) => pl(BOSS, p1, ry, 'idle', ex, t, { still: true, hr: t < sw - 0.4 ? [0.42, 1.5 + 0.05 * Math.sin(t * 9), 0.4] : [0.3, 1.0, 0.2], hl: h });
        if (gr <= 0) placeB([-0.42, 1.45, 0.4]); else { const g0 = LEVER.userData.grip(); placeB([-0.42, 1.45, 0.4]); const tg = g0.clone().lerp(BOSS.handWorld('l', V(0, 0, 0)), 1 - gr); reach(BOSS, 'l', tg, placeB, [-0.5, 1.4, 0.3]); } }
      pl(HELP, H(-2.62, 0, -2.5), face(H(-2.62, 0, -2.5), -0.8), 'idle', rx(c, ['panic', 'shock', 'worried', 'panic', 'shock', 'worried', 'shock'], 0.45), t, { still: true, hl: [-0.42, 1.6, 0.2], hr: [0.42, 1.6, 0.2] }); }, S_('desk', { xf: true, focusOn: BOSS, dofType: 'ms', lightAt: H(-2.6, 1.2, -1.8),
        dim: (t) => t > sw + 0.5 ? 0.7 : 1 }));
    fx(sw + 0.15, 'impact', () => H(-3.2, 1.3, -1.0), 0.6); }

  // ================================================================ 5 chaos: the slots die down the floor; the ATM errors; pen and paper; the room keys fail
  { const a = T(5, 'The') - 0.08, b = T(5, 'cash') - 0.1, st = T(5, 'stopped'), c = T(5, 'and') - 0.06, pe = T(5, 'pen'), d = T(5, 'Even') - 0.1, sk = T(5, 'stopped', 2), e = T(5, 'so') - 0.08, f = T(5, 'My') - 0.12, ag = T(5, 'Again');
    shot(a, 'casino', hold(a, { tg: C(2.6, 1.4, -2.2), w: 3.3, yaw: -26, elev: 4, fov: 38 }, [{ T: T(5, 'dark') - 0.05, f: 10, w: 2.7, tg: C(2.9, 1.35, -2.0) }], { push: 0.002, type: 'ms' }), (u, t) => {
      const dk = T(5, 'slot') + 0.3; const p1 = SP('B2'), p2 = SP('B3');
      pl(GAM1, p1, 2.79 - 1.15, 'idle', [[0, 'greedy'], [dk, 'shock'], [dk + 0.4, 'angry'], [dk + 0.8, 'panic'], [dk + 1.2, 'angry']], t, { still: true, k2cam: 0.9, hr: t > dk ? [0.45, 1.6, 0.2] : [0.26, 1.02 + 0.07 * Math.max(0, Math.sin(t * 7)), 0.52], hl: t > dk + 0.15 ? [-0.45, 1.6, 0.2] : [-0.2, 0.95, 0.3] });
      pl(GAM2, p2, 2.79 - 1.8, 'idle', [[0, 'focus'], [dk + 0.2, 'surprised'], [dk + 0.6, 'shock'], [dk + 1.0, 'sad']], t, { still: true, k2cam: 0.85, hr: t > dk + 0.2 ? [0.3, 1.5, 0.35] : [0.3, 1.25 - 0.3 * Math.max(0, Math.sin(t * 3.2)), 0.45], hl: [-0.2, 0.95, 0.3] });
      const p3 = C(1.15, 0, -1.25); pl(GAM3, p3, face(p3, 0.8 - 0.6 * k01(dk, dk + 0.4, t)), 'idle', rx(dk, ['surprised', 'shock', 'angry', 'shock']), t, { still: true, hl: t > dk ? [-0.45, 1.55, 0.3] : [-0.25, 1.0, 0.2], hr: t > dk + 0.2 ? [0.45, 1.6, 0.3] : [0.3, 1.0, 0.3] }); }, S_('cas', { cas: 'chaos', xf: true, focusOn: GAM1, dofType: 'ms', lightAt: C(2.6, 1, -1.8) }));
    shot(b, 'dark', hold(b, { tg: C(2.78, 1.32, -3.85), w: 1.25, yaw: -58, elev: 3, fov: 50 }, [{ T: st - 0.05, f: 7, w: 1.05, tg: C(2.88, 1.3, -3.85) }], { push: 0.002, type: 'ms' }), (u, t) => {
      }, S_('cas', { cas: 'dark', atm: (t) => k01(st - 0.1, st, t), focusOn: GAM3, dofType: 'ms', lightAt: C(2.6, 1.2, -3.4) }));
    shot(c, 'dark', hold(c, { tg: C(0.2, 1.3, -3.2), w: 1.6, yaw: 8, elev: 3, fov: 34 }, [{ T: pe - 0.05, f: 8, w: 1.25, tg: C(0.25, 1.22, -3.15) }], { push: 0.002, type: 'ms' }), (u, t) => {
      const p = C(0.15, 0, -3.25); pl(WORK, p, face(p, 0.25), 'idle', rx(c, ['worried', 'focus', 'sceptical', 'focus', 'worried'], 0.4), t, { still: true, hl: [-0.18, 0.92, 0.44], hr: [0.08 + 0.05 * Math.sin(t * 13), 0.98 + 0.03 * Math.sin(t * 17), 0.48] });
      inHand(CLIP, WORK, 'l', [-0.45, 0, 0.1], 1.5, [0.12, 0.06, 0.04]); CLIP.userData.draw((x, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#9ab0d8'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(20, 60 + i * 52); x.lineTo(w - 20, 60 + i * 52); x.stroke(); }
        const n = Math.floor((t - c) * 3.2); x.strokeStyle = '#1d3f9e'; x.lineWidth = 5; for (let i = 0; i < Math.min(8, n); i++) { x.beginPath(); for (let j = 0; j < 10; j++) x.lineTo(30 + j * 30, 50 + i * 52 - 10 * Math.abs(Math.sin(j * 1.7 + i))); x.stroke(); } }, 'c' + Math.floor((t - c) * 3.2));
      inHand(PEN, WORK, 'r', [0.4, 0, -0.5], 1.2, [0, 0, 0.02]);
      const q = C(-0.85, 0, -3.0); pl(GAM2, q, face(q, -0.7), 'idle', rx(c + 0.2, ['angry', 'sceptical', 'angry', 'sceptical'], 0.45), t, { still: true, hl: [-0.12, 1.15, 0.3], hr: [0.12, 1.15, 0.3] }); }, S_('cas', { cas: 'dark', focusOn: WORK, dofType: 'ms', lightAt: C(0.2, 1.2, -3.0) }));
    // the hotel: a card in the lock, the light blinks red
    X.heroLed = (t) => t < 39.0 ? [0.3, '#ffb020'] : t < sk - 0.05 ? [1.6, '#ffb020'] : [Math.sin(t * 18) > 0 ? 2.6 : 0.4, '#ff2a1a'];
    shot(d, 'hall', hold(d, { tg: Hl(0.95, 1.13, -2.08), w: 0.46, yaw: -64, elev: 2, fov: 34 }, [{ T: sk - 0.05, f: 6, w: 0.36, tg: Hl(0.98, 1.14, -2.04) }], { push: 0.0015, type: 'insert' }), (u, t) => {
      const p = Hl(0.5, 0, -2.24), ins_ = ease(d, d + 0.45, t) - 0.25 * Math.max(0, Math.sin((t - sk) * 14)) * k01(sk, sk + 0.1, t) * (1 - k01(sk + 0.9, sk + 1.1, t));
      const ct = Hl(lerp(0.85, 0.96, ins_), 1.13, -2.04); KEYC.visible = true; KEYC.position.copy(ct); KEYC.rotation.set(0, 0, Math.PI / 2); KEYC.rotateX(0); KEYC.scale.setScalar(1);
      const placeG = (h) => pl(GUEST, p, Math.PI / 2 - 0.2, 'idle', [[0, 'neutral'], [sk, 'angry']], t, { still: true, hl: [-0.25, 1.0, 0.2], hr: h, k2cam: 0.5 }); reach(GUEST, 'r', ct.clone().add(V(-0.05, 0, 0)), placeG, [0.3, 1.13, 0.45]);
      GUEST.root.visible = true; }, S_('hall', { xf: true, dofType: 'insert', arc: 0.4, focusAt: () => Hl(0.99, 1.15, -2.03) }));
    shot(e, 'hall', hold(e, { tg: Hl(0.05, 1.3, -5.4), w: 1.9, yaw: 4, elev: 4, fov: 38 }, [{ T: T(5, 'corridors') - 0.1, f: 20, w: 1.7, tg: Hl(0.1, 1.25, -5.8) }], { push: 0.002, type: 'fs' }), (u, t) => {
      const g2 = Hl(0.55, 0, -5.45); const placeG = (h) => pl(GAM1, g2, Math.PI / 2 - 0.5, 'idle', rx(e, ['angry', 'worried', 'angry', 'sad'], 0.45), t, { still: true, hl: [-0.3, 1.1, 0.2], hr: h, k2cam: 0.7 }); reach(GAM1, 'r', Hl(0.95, 1.13 + 0.04 * Math.sin(t * 10), -5.24), placeG, [0.3, 1.13, 0.45]);
      BAGS[0].visible = true; BAGS[0].position.copy(Hl(0.2, 0, -5.9)); BAGS[0].rotation.set(0, 0.4, 0);
      const g3 = Hl(-0.5, 0, -7.4); pl(GAM2, g3, face(g3, 0.3), 'sit', rx(e + 0.2, ['sad', 'resigned', 'sad', 'sleepy'], 0.5), t, { seat: 0.6, edge: 0.1, hl: [-0.15, 1.0, 0.3], hr: [0.15, 1.0 + 0.04 * Math.sin(t * 3), 0.3] });
      BAGS[1].visible = true; BAGS[1].position.copy(Hl(-0.5, 0, -7.5)); BAGS[1].rotation.set(0, 0.2, 0); SEAT.set(GAM2, BAGS[1]);
      const w0 = Hl(0.35, 0, -10.0), w1 = Hl(0.3, 0, -8.4); X.walkTo(GAM3, w0, w1, (t - e) / 1.9, 0, 1, X.yawTo(w0, w1), 'idle', [[0, 'angry'], [e + 1.0, 'worried']], t, { hr: [0.5, 0.86, 0.0] });
      BAGS[2].visible = true; BAGS[2].position.copy(GAM3.root.localToWorld(V(0.5, 0, -0.1))); BAGS[2].rotation.set(0, GAM3.root.rotation.y, 0); }, S_('hall', { focusOn: GAM1, dofType: 'fs', lightAt: Hl(0, 1.2, -5.0) }));
    // his own line
    shot(f, 'hall', hold(f, { tg: Hl(0.5, 1.45, -2.2), w: 1.0, yaw: -28, elev: 3, fov: 42 }, [{ T: ag - 0.08, f: 6, w: 0.85, tg: Hl(0.5, 1.5, -2.2) }], { push: 0.003, type: 'cu' }), (u, t) => {
      const p = Hl(0.5, 0, -2.24), bang = Math.max(0, Math.sin((t - f) * 9)), wave = t > ag - 0.1;
      pl(GUEST, p, face(p, 0.75), 'idle', [[0, 'angry'], [f + 0.3, 'panic'], [T(5, 'work') - 0.1, 'angry'], [ag - 0.05, 'panic'], [ag + 0.35, 'angry'], [ag + 0.7, 'panic']], t, { still: true, hl: wave ? [-0.42, 1.62 + 0.06 * Math.sin(t * 14), 0.3] : [-0.4, 1.45 + 0.08 * bang, 0.35], hr: [0.45, 1.25 + 0.12 * bang, 0.45 - 0.05 * bang] });
      inHand(KEYC, GUEST, 'l', [0, 0, 0.3 * Math.sin(t * 14)], 1.6, [0, 0.05, 0.02]);
      GUEST.head.rotation.z += 0.05 * Math.sin(t * 11); GUEST.root.updateMatrixWorld(true); }, S_('hall', { focusOn: GUEST, dofType: 'cu', lightAt: Hl(0.3, 1.3, -2.0) }));
    fx(T(5, 'dark') + 0.05, 'impact', () => C(3.0, 1.6, -2.0), 0.6); fx(st + 0.05, 'impact', () => C(2.7, 1.35, -3.9), 0.45); }

  // ================================================================ 6 demand: the ransom note; next door pays $15,000,000; this casino refuses
  { const a = T(6, 'Then') - 0.08, mo = T(6, 'money'), b = T(6, 'and') - 0.08, hi = T(6, 'hit'), pa = T(6, 'paid'), dl = T(6, 'dollars'), c = T(6, 'But') - 0.06, re = T(6, 'refused'), pn = T(6, 'penny');
    shot(a, 'deskRed', hold(a, { tg: H(-2.75, 1.5, -2.5), w: 1.8, yaw: 76, elev: 3, fov: 36 }, [{ T: mo - 0.1, f: 8, w: 1.45, tg: H(-2.8, 1.6, -2.4) }], { push: 0.002, type: 'ms' }), (u, t) => {
      wall(t, (i) => ({ state: 'ransom', k: k01(a + i * 0.1, a + i * 0.1 + 0.15, t) })); deskBase(t); HA.draw('rans' + Math.floor(t * 6), (x, w, h) => CS.drawRansom(x, w, h, { t }));
      const p = H(-2.75, 0, -2.4), sh = k01(mo - 0.2, mo, t); pl(HELP, p, face(p, -0.9 + 0.4 * sh), 'idle', [[0, 'focus'], [a + 0.3, 'surprised'], [mo - 0.2, 'shock'], [mo + 0.2, 'panic'], [mo + 0.6, 'worried']], t, { still: true, ...(sh > 0 ? { hl: [-0.42, 1.65, 0.2], hr: [0.42, 1.65, 0.2] } : { hl: [-0.3, 1.0, 0.2], hr: [0.3, 1.1 + 0.05 * Math.sin(t * 6), 0.4] }) }); }, S_('desk', { xf: true, focusOn: HELP, dofType: 'ms', lightAt: H(-2.6, 1.2, -2.4) }));
    const PB = plate(PLT, [0, 1.6, 0], [0, 0, 1], 2.4, 4.27, 1080); X.PB = PB;
    shot(b, 'board', hold(b, { oy: 0, tg: Pp(0, 1.6, 0), w: 2.5, yaw: 0, elev: 0, fov: 34 }, [{ T: pa - 0.1, f: 14, w: 2.38, tg: Pp(0.0, 1.62, 0) }], { push: 0.0012, type: 'insert' }), (u, t) => {
      const k = k01(pa, dl + 0.35, t), hit = k01(hi, hi + 0.5, t), stp = k01(dl + 0.4, dl + 0.55, t);
      PLT.children.forEach(q => { q.visible = q === PB.m; }); PB.draw('pb' + r15(t), (x, w, h) => { x.fillStyle = '#120a2a'; x.fillRect(0, 0, w, h); x.save(); x.translate(0, h * 0.27); CS.drawPayBoard(x, w, h * 0.6, k, { hit, stamp: stp }); x.restore(); }); }, S_('plate', { xf: true, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0) }));
    shot(c, 'dark', hold(c, { tg: C(0.0, 1.5, -2.6), w: 1.4, yaw: 6, elev: 3, fov: 34 }, [{ T: re - 0.05, f: 7, w: 1.15, tg: C(0.02, 1.55, -2.6) }], { push: 0.003, type: 'cu' }), (u, t) => {
      const p = C(0.0, 0, -2.6), fold = k01(re - 0.1, re + 0.25, t), shake = t > re && t < pn + 0.4 ? Math.sin((t - re) * 14) : 0;
      pl(BOSS, p, face(p, 0.12 * shake + 0.1 * Math.sin(t * 2)), 'idle', [[0, 'stern'], [re - 0.1, 'angry'], [re + 0.35, 'stern'], [pn, 'smug'], [pn + 0.4, 'stern']], t, { still: true, hl: [lerp(-0.3, 0.16, fold), lerp(1.0, 1.18, fold), lerp(0.2, 0.3, fold)], hr: [lerp(0.4, -0.16, fold), lerp(1.2, 1.12, fold), lerp(0.35, 0.33, fold)] });
      BOSS.head.rotation.y += 0.22 * shake; BOSS.root.updateMatrixWorld(true); }, S_('cas', { cas: 'dark', xf: true, focusOn: BOSS, dofType: 'cu', lightAt: C(0, 1.3, -2.4) })); }

  // ================================================================ 7 mystery: the dark floor; a guard walks the aisle with his torch
  { const a = T(7, 'So') - 0.06, end = T(8, 'You') - 0.08, len = end - a, z0 = -5.0, z1 = -2.4;
    const gz = (t) => lerp(z0, z1, clamp((t - a) / len));
    shot(a, 'dark', (un) => { const t = a + un * len, c = X.frame(C(0.05, 1.35, gz(t) + 0.1), 1.45, -16 + 10 * un, 5, 38); c.w = 1.45; return c; }, (u, t) => {
      X.walkTo(GUARD, C(0.05, 0, z0), C(0.05, 0, z1), (t - a) / len, 0, 1, 0, 'idle', [[0, 'focus'], [a + 0.9, 'sceptical'], [a + 1.8, 'worried'], [a + 2.5, 'focus']], t, { hr: [0.32, 1.12, 0.48] });
      inHand(TORCH, GUARD, 'r', [0.45, 0.6 + 0.45 * Math.sin((t - a) * 1.9), 0], 1.1, [0, 0, 0.03]); TORCH.userData.on(0.6); }, S_('cas', { cas: 'dark', xf: true, focusOn: GUARD, dofType: 'fs', lightAt: C(0, 1, -3.0) })); }

  // ================================================================ 8 see: the locks were strong; the help desk lets people back in; simply ask
  { const a = T(8, 'You') - 0.08, lo = T(8, 'locks'), b = T(8, 'but') - 0.08, ba = T(8, 'back'), c = T(8, 'Its') - 0.08, he = T(8, 'helpful'), d = T(8, 'so') - 0.08, as = T(8, 'ask');
    shot(a, 'desk', hold(a, { tg: H(-3.0, 1.45, -2.9), w: 1.6, yaw: 84, elev: 2, fov: 36 }, [{ T: lo - 0.05, f: 7, w: 1.35, tg: H(-3.0, 1.5, -2.85) }], { push: 0.002, type: 'ms' }), (u, t) => { deskBase(t); helpOff();
      wall(t, (i) => ({ state: 'lock', k: 0, col: ['#ffd23a', '#ff3ab0', '#3ae8ff', '#2fd06a', '#ff8a3a', '#9fb0ff'][i] }));
      const p = H(-2.5, 0, -3.2), knock = k01(lo, lo + 0.15, t); pl(WORK, p, face(p, -1.0), 'idle', rx(a, ['focus', 'sceptical', 'stern', 'smug'], 0.42), t, { still: true, hl: [-0.3, 1.0, 0.2], hr: [0.45, lerp(1.3, 1.55, knock) + 0.05 * Math.sin(t * 10), 0.3] }); }, S_('desk', { xf: true, focusOn: WORK, dofType: 'ms', lightAt: H(-2.8, 1.2, -2.6) }));
    shot(b, 'desk', hold(b, { tg: H(0.7, 1.25, -1.95), w: 1.55, yaw: 24, elev: 4, fov: 34 }, [{ T: ba - 0.05, f: 8, w: 1.25, tg: H(0.72, 1.3, -2.0) }], { push: 0.002, type: 'ms' }), (u, t) => { wall(t); deskBase(t); helpOff();
      const ring = t < b + 0.7, wel = k01(ba - 0.1, ba + 0.3, t);
      helpSit(t, [[0, 'surprised'], [b + 0.4, 'happy'], [b + 0.9, 'grin'], [ba, 'laugh'], [ba + 0.4, 'kind']], { off: 0.1, h: wel > 0 ? { hl: [-0.2, 0.92, 0.46], hr: [lerp(0.2, 0.55, wel), lerp(1.0, 1.25, wel), lerp(0.45, 0.4, wel)] } : ring ? { hl: [-0.2, 0.92, 0.46], hr: [0.38, 1.52, 0.18] } : type(t, 0.9, 0.46, 0.18) }); }, S_('desk', { focusOn: HELP, dofType: 'ms', lightAt: H(0.8, 1.1, -1.8) }));
    fx(b + 0.1, 'sparkle', () => H(1.2, 0.95, -1.35), 0.5);
    shot(c, 'desk', hold(c, { tg: H(0.72, 1.36, -2.08), w: 1.1, yaw: 18, elev: 3, fov: 34 }, [{ T: he - 0.05, f: 7, w: 0.95, tg: H(0.72, 1.4, -2.1) }], { push: 0.003, type: 'cu' }), (u, t) => { wall(t); deskBase(t); helpOff();
      const th = k01(he - 0.1, he + 0.1, t); helpSit(t, rx(c, ['kind', 'happy', 'grin', 'laugh', 'kind'], 0.36), { off: 0.0, h: th > 0 ? { hl: [-0.2, 0.92, 0.46], hr: [0.38, lerp(1.1, 1.5, th) + 0.03 * Math.sin(t * 8), 0.32] } : type(t, 0.9, 0.46, 0.18) }); HELP.head.rotation.z += 0.06 * Math.sin(t * 4); HELP.root.updateMatrixWorld(true); }, S_('desk', { focusOn: HELP, dofType: 'cu', lightAt: H(0.8, 1.1, -1.8) }));
    // over her shoulder: the caller's bubble, "Sure!", the lock opens
    shot(d, 'desk', hold(d, { ...ins(DSK, [0.279, 1.075, -1.346], [0.520, 0, -0.854], 0.62, { dy: -25, fov: 50 }) }, [{ T: as - 0.08, f: 7, w: 0.52 }], { push: 0.0015, type: 'insert' }), (u, t) => { wall(t); deskBase(t);
      const k = k01(d + 0.1, as + 0.35, t); HA.draw('ask' + Math.round(k * 40), (x, w, h) => CS.drawAsk(x, w, h, k)); HELP.root.visible = false; }, S_('desk', { dofType: 'insert', arc: 0.4 }));
    fx(as + 0.1, 'sparkle', () => H(0.2, 1.05, -1.4), 0.5); }

  // ================================================================ 9 analogy: a bank vault where the guard hands the key to a smiling stranger
  { const a = T(9, "It's") - 0.08, ba = T(9, 'bank'), gu = T(9, 'guard'), ke = T(9, 'key'), an = T(9, 'anyone'), fo = T(9, 'forgot'), th = T(9, 'theirs');
    const PV = plate(PLT, [0, 1.6, -0.02], [0, 0, 1], 2.4, 4.27, 1080);
    const kk = (t) => t < gu ? 0.3 * k01(a + 0.1, gu, t) : t < ke ? 0.3 + 0.2 * k01(gu, ke, t) : t < an + 0.2 ? 0.5 + 0.25 * k01(ke - 0.1, an + 0.2, t) : 0.75 + 0.25 * k01(fo - 0.2, th + 0.3, t);
    shot(a, 'board', hold(a, { oy: 0, tg: Pp(0, 1.6, 0), w: 2.3, yaw: 0, elev: 0, fov: 34 }, [{ T: ke - 0.1, f: 12, w: 2.0, tg: Pp(-0.1, 1.5, 0) }, { T: fo - 0.2, f: 16, w: 2.2, tg: Pp(0.05, 1.55, 0) }], { push: 0.0012, type: 'insert' }), (u, t) => {
      const k = kk(t); PV.draw('v' + r15(t), (x, w, h) => { x.fillStyle = '#ffd27a'; x.fillRect(0, 0, w, h); x.save(); x.translate(0, h * 0.18); CS.drawVault(x, w, h * 0.64, k); x.restore(); }); PLT.children.forEach(q => { q.visible = q === PV.m; }); }, S_('plate', { xf: true, dofType: 'insert', arc: 0, lightAt: Pp(0, 1.5, 0) }));
  }

  // ================================================================ 10 caught: detectives search the bedroom, pull out hidden laptops; "We know it was you."
  { const a = T(10, 'Detectives') - 0.08, tw = T(10, 'two'), b = T(10, 'found') - 0.15, la = T(10, 'laptops'), hd = T(10, 'hidden'), c = T(10, 'We') - 0.12, d = T(10, 'He') - 0.06, tu = T(10, 'turned'), e = T(10, 'and', 2) - 0.06, bn = T(10, 'banned'), ex = T(10, 'except');
    const offScreens = (t) => denScreens(t, ['off', (x, w, h) => CS.drawStatus(x, w, h, { state: 'off' })], ['off', (x, w, h) => CS.drawStatus(x, w, h, { state: 'off' })]);
    shot(a, 'denNow', hold(a, { tg: D(0.2, 1.3, -2.0), w: 2.9, yaw: 6, elev: 5, fov: 38 }, [{ T: tw - 0.1, f: 18, w: 2.5, tg: D(0.35, 1.25, -2.1) }], { push: 0.002, type: 'fs' }), (u, t) => { offScreens(t);
      const p1 = D(-0.9, 0, -1.2), p2 = D(0.7, 0, -1.25); pl(DET, p1, face(p1, -0.9 + 0.6 * Math.sin((t - a) * 1.4)), 'idle', rx(a, ['stern', 'focus', 'sceptical', 'stern', 'focus'], 0.42), t, { still: true, hr: [0.36, 1.25, 0.5], hl: [-0.3, 1.0, 0.2] });
      inHand(TORCH2, DET, 'r', [-0.15, -0.6 + 0.9 * Math.sin((t - a) * 1.4), 0], 1.0, [0, 0, 0.03]); TORCH2.userData.on(0.8);
      walkPath(DET2, [D(1.0, 0, -0.8), D(0.6, 0, -1.6), D(0.25, 0, -2.4)], t, a, 0.9, null, 'idle', rx(a, ['focus', 'stern', 'sceptical'], 0.6), { hr: [0.3, 1.0, 0.35] });
      const tp = D(-0.7, 0, -2.85); pl(TEEN, tp, face(tp, 0.4), 'idle', rx(a + 0.2, ['worried', 'sad', 'worried', 'shock', 'worried'], 0.45), t, { still: true, hl: [-0.15, 1.05, 0.25], hr: [0.15, 1.05 + 0.04 * Math.sin(t * 5), 0.25] }); }, S_('den', { xf: true, focusOn: DET, dofType: 'fs', lightAt: D(0, 1, -1.8) }));
    shot(b, 'denNow', hold(b, { tg: D(0.8, 0.95, -1.95), w: 1.85, yaw: -18, elev: 10, fov: 36 }, [{ T: hd - 0.05, f: 10, w: 1.7, tg: D(0.72, 1.05, -1.95) }], { push: 0.002, type: 'ms' }), (u, t) => { offScreens(t);
      const pk = D(0.6, 0, -1.95), pull = ease(la - 0.1, hd + 0.3, t), up = ease(hd + 0.3, c - 0.05, t);
      const bend = 1 - up; pl(DET, pk, face(pk, 0.8), 'idle', [[0, 'focus'], [la, 'sceptical'], [hd, 'smug'], [hd + 0.5, 'stern']], t, { still: true, hl: [-0.3, 0.95, 0.2], hr: [0.4, lerp(0.6, 1.2, up), lerp(0.5, 0.4, up)] }); DET.body.rotation.x += 0.35 * bend; DET.root.updateMatrixWorld(true);
      const L0 = LAPS[0]; L0.visible = true; const h0 = DET.handWorld('r', V(0, 0, 0)); if (pull < 0.5) { L0.position.copy(D(lerp(1.35, 1.0, pull * 2), 0.01, -2.0)); L0.rotation.set(0, -Math.PI / 2 + 0.2, 0); } else { L0.position.copy(h0).add(V(0.1, -0.03, 0)); L0.rotation.set(0.3 * up, -Math.PI / 2 + 0.2, 0); }
      L0.scale.setScalar(1);
      const p2 = D(-0.05, 0, -2.55); pl(DET2, p2, face(p2, -0.4), 'idle', [[0, 'focus'], [la + 0.3, 'surprised'], [hd + 0.4, 'stern']], t, { still: true, hl: [-0.42, 1.25, 0.45], hr: [0.42, 1.25, 0.45] });
      const L1 = LAPS[1]; L1.visible = true; L1.position.copy(DET2.handWorld('l', V(0, 0, 0)).lerp(DET2.handWorld('r', V(0, 0, 0)), 0.5)).add(V(0, 0.02, 0)); L1.rotation.set(-1.2 + 0.2 * Math.sin(t * 2), DET2.root.rotation.y, 0); }, S_('den', { focusOn: DET, dofType: 'ms', lightAt: D(0.8, 1, -1.8) }));
    // his own line: cold, leaning in
    shot(c, 'denNow', hold(c, { tg: D(0.4, 1.55, -1.55), w: 1.05, yaw: 14, elev: 2, fov: 34 }, [{ T: T(10, 'you') - 0.08, f: 9, w: 0.88, tg: D(0.4, 1.52, -1.5) }], { push: 0.003, type: 'cu' }), (u, t) => { offScreens(t);
      const p = D(0.4, 0, -1.6), lean = ease(c, c + 0.7, t); pl(DET, p, face(p, 0.1), 'idle', [[0, 'stern'], [c + 0.35, 'angry'], [T(10, 'you') - 0.05, 'stern'], [T(10, 'you') + 0.3, 'smug']], t, { still: true, hr: [0.3, lerp(1.0, 1.42, lean), lerp(0.3, 0.55, lean)], hl: [-0.3, 1.0, 0.2] });
      DET.body.rotation.x += 0.12 * lean; DET.root.updateMatrixWorld(true); inHand(LAPS[0], DET, 'r', [-1.2, 0, 0], 1, [0, 0, 0.06]); LAPS[0].rotation.set(0.2, 0, 0); }, S_('den', { focusOn: DET, dofType: 'cu', lightAt: D(0.3, 1.2, -1.4) }));
    shot(d, 'denNow', hold(d, { tg: D(-0.2, 1.45, -2.4), w: 1.3, yaw: 8, elev: 3, fov: 34 }, [{ T: tu + 0.2, f: 8, w: 1.1, tg: D(-0.2, 1.42, -2.4) }], { push: 0.002, type: 'cu' }), (u, t) => { offScreens(t);
      const p = D(-0.2, 0, -2.45), hu = ease(tu - 0.1, tu + 0.3, t); pl(TEEN, p, face(p, 0.2 * Math.sin(t * 1.5)), 'idle', [[0, 'worried'], [tu, 'sad'], [tu + 0.4, 'resigned'], [tu + 0.8, 'sad']], t, { still: true, hl: [lerp(-0.2, -0.45, hu), lerp(1.0, 1.45, hu), 0.3], hr: [lerp(0.2, 0.45, hu), lerp(1.0, 1.45, hu), 0.3] }); TEEN.head.rotation.x += 0.08 * hu; TEEN.root.updateMatrixWorld(true); }, S_('den', { focusOn: TEEN, dofType: 'cu', lightAt: D(-0.2, 1.2, -2.2) }));
    shot(e, 'denNow', hold(e, { tg: D(0.6, 1.15, -1.95), w: 2.1, yaw: -12, elev: 5, fov: 36 }, [{ T: ex - 0.1, f: 8, w: 1.75, tg: D(0.45, 1.2, -1.9) }], { push: 0.002, type: 'ms' }), (u, t) => { offScreens(t);
      const pb = D(1.2, 0, -2.2); pl(TEEN, pb, face(pb, -0.3), 'sit', rx(e, ['sad', 'resigned', 'sad', 'worried', 'sad', 'resigned', 'sad'], 0.5), t, { seat: 0.55, edge: 0.2, hl: [-0.12, 0.95, 0.32], hr: [0.12, 0.95 + 0.03 * Math.sin(t * 3), 0.32] }); TEEN.head.rotation.z += 0.05 * Math.sin(t * 1.3); TEEN.root.updateMatrixWorld(true);
      const pd = D(0.15, 0, -1.6), up = ease(bn - 0.1, bn + 0.3, t); pl(DET, pd, face(pd, -0.35), 'idle', [[0, 'stern'], [bn, 'stern'], [ex, 'smug'], [ex + 0.4, 'stern']], t, { still: true, hl: [-0.36, lerp(0.95, 1.08, up), 0.42], hr: [0.36, lerp(0.95, 1.08, up), 0.42] });
      BAN.userData.draw((x, w, h) => CS.drawBan(x, w, h, k01(ex, ex + 0.3, t)), 'b' + Math.round(k01(ex, ex + 0.3, t) * 10)); between(BAN, DET, [0, 0, 0], 1.55, [0, 0.0, 0.06]);
      const p2 = D(-0.6, 0, -2.5); pl(DET2, p2, face(p2, 0.6), 'hold', [[0, 'focus'], [bn + 0.5, 'stern']], t, { hl: [-0.3, 0.95, 0.5], hr: [0.3, 0.95, 0.5] }); EBOX.visible = true; EBOX.position.copy(DET2.root.localToWorld(V(0, 0.78, 0.5))); EBOX.rotation.set(0, DET2.root.rotation.y, 0); EBOX.scale.setScalar(1);
      LAPS.forEach((l, i) => { l.visible = true; l.position.copy(EBOX.position).add(V(0, 0.04 + i * 0.03, 0)); l.rotation.set(0, EBOX.rotation.y, 0); l.scale.setScalar(0.95); }); }, S_('den', { focusOn: DET, dofType: 'ms', lightAt: D(0.6, 1.2, -1.8) }));
    fx(hd + 0.1, 'sparkle', () => D(1.3, 0.3, -1.9), 0.5); }

  // ================================================================ 11 payoff: the board counts the losses to $100,000,000; the boss holds his head
  { const a = T(11, 'And') - 0.06, re = T(11, 'refused'), b = T(11, 'The', 2) - 0.08, co = T(11, 'cost'), hu = T(11, 'hundred'), dl = T(11, 'dollars');
    const loss = (t) => ({ loss: 1e8 * Math.pow(k01(co, dl + 0.2, t), 0.7) });
    shot(a, 'dark', hold(a, { tg: C(-1.0, 1.5, -3.2), w: 1.6, yaw: 14, elev: 3, fov: 34 }, [{ T: re - 0.05, f: 8, w: 1.3, tg: C(-1.0, 1.52, -3.2) }], { push: 0.002, type: 'ms' }), (u, t) => {
      const p1 = C(-1.0, 0, -3.2); pl(BOSS, p1, face(p1, 0.5 - 0.5 * k01(a, re, t)), 'idle', [[0, 'stern'], [re, 'smug'], [re + 0.5, 'stern']], t, { still: true, hl: [-0.36, 1.12, 0.3], hr: t > re ? [0.4, 1.45, 0.4] : [0.3, 1.0 + 0.1 * Math.sin(t * 5), 0.25] }); }, S_('cas', { cas: 'dark', xf: true, focusOn: BOSS, dofType: 'ms', lightAt: C(-1, 1.2, -3), jp: () => ({ loss: 0 }) }));
    shot(b, 'dark', hold(b, { tg: C(-5.1, 1.5, -4.62), w: 2.1, yaw: 80, elev: 3, fov: 50 }, [{ T: hu - 0.08, f: 7, w: 1.95, tg: C(-5.1, 1.52, -4.55) }], { push: 0.002, type: 'ms' }), (u, t) => {
      const p = C(-4.75, 0, -4.02), hd = k01(hu, hu + 0.25, t); pl(BOSS, p, face(p, -0.7), hd > 0.5 ? 'head' : 'idle', rx(b, ['stern', 'surprised', 'worried']).concat(rx(hu - 0.05, ['shock', 'panic', 'worried', 'pain'], 0.4)), t, { still: true, ...(hd <= 0.5 ? { hl: [-0.3, 1.05, 0.2], hr: [0.42, 1.45 - 0.1 * k01(co, co + 0.3, t), 0.4] } : {}) });
      BOSS.head.rotation.z += 0.05 * Math.sin(t * 3); BOSS.root.updateMatrixWorld(true); }, S_('cas', { cas: 'dark', arc: 0, focusOn: BOSS, dofType: 'ms', lightAt: C(-5, 1.4, -5), jp: loss }));
    fx(dl, 'impact', () => C(-5.8, 1.6, -5.4), 0.5); }

  // ================================================================ 12 cta: PAY in one hand, REFUSE in the other
  { const a = T(12, 'Pay') - 0.08, rf = T(12, 'refuse'), te = T(12, 'Tell');
    shot(a, 'casino', hold(a, { tg: C(0.0, 1.5, -2.6), w: 1.75, yaw: 4, elev: 3, fov: 34 }, [{ T: te - 0.1, f: 10, w: 1.95, tg: C(0.0, 1.5, -2.6) }], { push: 0.0025, type: 'ms' }), (u, t) => {
      const g = k01(a + 0.05, a + 0.3, t) * (1 - 0.5 * k01(rf - 0.2, rf, t)), i = k01(rf - 0.1, rf + 0.15, t), bo = k01(te, te + 0.3, t);
      const p = C(0.0, 0, -2.6); pl(BOSS, p, face(p, 0.15 * Math.sin(t * 2.5)), 'idle', [[0, 'sceptical'], [rf - 0.05, 'stern'], [te, 'happy'], [te + 0.5, 'grin']], t, { still: true, hl: [-0.5, lerp(1.0, 1.62, Math.max(g, bo)), 0.3], hr: [0.5, lerp(1.0, 1.62, Math.max(i, bo)), 0.3] });
      inHand(CPAY, BOSS, 'l', [0, 0, 0.08], 1, [-0.1, 0.1, 0.06]); inHand(CREF, BOSS, 'r', [0, 0, -0.08], 1, [0.1, 0.1, 0.06]); }, S_('cas', { xf: true, focusOn: BOSS, dofType: 'ms', lightAt: C(0, 1.2, -2.4) }));
    fx(a + 0.2, 'sparkle', () => BOSS.handWorld('l', V(0, 0, 0)).add(V(0, 0.3, 0.1)), 0.5); fx(rf + 0.1, 'sparkle', () => BOSS.handWorld('r', V(0, 0, 0)).add(V(0, 0.3, 0.1)), 0.5); }
}
