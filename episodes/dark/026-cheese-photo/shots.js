// 026 cheese photo (Sluth), all 12 beats. Sets are Blender bakes: flat (flat2020), cops (copsroom), court (crowncourt).
// Every event is keyed to words; every value is a pure function of t.
import * as BP from '../../../prototypes/ricks-look/ballpark1938.js';
import { wordsTrack } from '../../../prototypes/ricks-look/sticky.js';
import * as CR from '../../../prototypes/ricks-look/crime2020.js';
import { gavel } from '../../../prototypes/ricks-look/props.js';
import { loadBakedSet } from '../../../prototypes/blender-sets/bakedset.js';
export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, hold, makeSticky, fx, cam, DUR } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  // ---------------------------------------------------------------- sets
  const LIGHT = (o = {}) => { const l = JSON.parse(JSON.stringify(BP.LIGHT_UMP)); return { ...l, head: [1, 0.97, 0.92], ...o }; };
  const load = async (name, dir, sun, fog, light) => { const G = await loadBakedSet(THREE, dir); Object.assign(G.userData, { indoor: true, noClouds: true, noSky: true, baked: true, marks: {}, skipTone: [G], sunDir: sun.normalize(), fog, light: LIGHT(light) }); G.userData.light.env.fog = fog; X.addSet(name, G); return G; };
  const FLAT = await load('flat', '../../../prototypes/blender-sets/sets/flat2020/', V(-1.2, 4.6, 4.2), ['#14204a', 60, 200]);
  const COPS = await load('cops', '../../../prototypes/blender-sets/sets/copsroom/', V(1.2, 5.2, 4.4), ['#1a2a55', 60, 200], { head: [1, 0.99, 0.97] });
  const COURT = await load('court', '../../../prototypes/blender-sets/sets/crowncourt/', V(-1.4, 5.4, 4.6), ['#2a2230', 60, 200], { head: [1, 0.98, 0.93] });
  FLAT.userData.sky = '#0d1a4a'; COPS.userData.sky = '#9fb0d8'; COURT.userData.sky = '#a8b4d8';
  const F = (x, y, z) => wp(FLAT, V(x, y, z)), P = (x, y, z) => wp(COPS, V(x, y, z)), Q = (x, y, z) => wp(COURT, V(x, y, z));
  // ---------------------------------------------------------------- live screens
  const ink = '#17121c', BLUE = '#0f2453';
  const plate = (G, at, w, h, ry = 0, px = 1024) => { const s = CR.screenTex(THREE, px, Math.round(px * h / w)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: s.t, toneMapped: false })); m.position.set(...at); m.rotation.y = ry; m.userData.noInk = m.userData.noCheck = true; G.add(m); let last = null; return { m, s, draw(key, fn) { if (key === last) return; last = key; fn(s.x, s.c.width, s.c.height); s.t.needsUpdate = true; } }; };
  // video wall: six screens 1.07 x 0.61, face z -4.034; drawn as ONE canvas spanning the 3 x 2 grid (gaps hidden by the bezels)
  const WALL = plate(COPS, [0, 1.89, -4.03], 3.33, 1.27, 0, 2048);
  const TVF = plate(FLAT, [-1.45, 1.32, -3.513], 1.19, 0.67, 0, 512);
  const font = (x, s, c = '#fff') => { x.font = `800 ${s}px Poppins`; x.fillStyle = c; };
  const bubble = (x, X0, Y0, w, h, txt, me, a = 1) => { x.globalAlpha = a; x.fillStyle = me ? '#3a8af0' : '#ffffff'; x.beginPath(); x.roundRect(X0, Y0, w, h, h * 0.35); x.fill(); font(x, h * 0.42, me ? '#fff' : ink); x.textAlign = 'left'; x.fillText(txt, X0 + h * 0.3, Y0 + h * 0.64); x.globalAlpha = 1; };
  // phone UI: the encrypted chat ("EncroChat"-like, no real branding)
  const chatUI = (x, w, h, o) => { x.fillStyle = '#0e1622'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b2a3e'; x.fillRect(0, 0, w, h * 0.11); font(x, w * 0.075, '#7fe0a0'); x.textAlign = 'center'; x.fillText('\u{1F512} ' + (o.title || 'SECURE CHAT'), w / 2, h * 0.07);
    (o.msgs || []).forEach((m, i) => { if (m.a <= 0) return; const y = h * 0.16 + i * h * 0.1; bubble(x, m.me ? w * 0.2 : w * 0.04, y, w * 0.76, h * 0.085, m.t, m.me, m.a); });
    if (o.photo) { const y = h * 0.5; x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(w * 0.12, y, w * 0.76, w * 0.76, 22); x.fill(); drawCheesePhoto(x, w * 0.15, y + w * 0.03, w * 0.7, w * 0.7, 0); }
    if (o.lock) { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, w, h); font(x, w * 0.32, '#ffd23a'); x.textAlign = 'center'; x.fillText('\u{1F512}', w / 2, h * 0.5); font(x, w * 0.085, '#fff'); x.fillText('ENCRYPTED', w / 2, h * 0.62); } };
  // the photo he sent: a palm under a block of blue Stilton, drawn flat; zoom 0..1 pushes in on the fingertips; ridges 0..1 reveals the prints
  function drawCheesePhoto(x, X0, Y0, w, h, zoom = 0, ridges = 0) { x.save(); x.beginPath(); x.rect(X0, Y0, w, h); x.clip(); const z = 1 + zoom * 1.5, fcx = X0 + w * 0.5, fcy = Y0 + h * 0.24; x.translate(lerp(X0 + w / 2, fcx, zoom), lerp(Y0 + h / 2, fcy, zoom)); x.scale(z, z); x.translate(-lerp(X0 + w / 2, fcx, zoom), -lerp(Y0 + h / 2, fcy, zoom));
    // kitchen worktop background
    x.fillStyle = '#e8d2a8'; x.fillRect(X0, Y0, w, h); x.fillStyle = '#d4b98a'; for (let i = 0; i < 7; i++) x.fillRect(X0, Y0 + i * h / 7, w, 4);
    const sk = '#f2c6a0', sd = '#c98a68';
    // open palm from below, four fingers spread up, thumb to the right
    x.fillStyle = sk; x.strokeStyle = sd; x.lineWidth = w * 0.008; x.beginPath(); x.ellipse(X0 + w * 0.5, Y0 + h * 0.86, w * 0.33, h * 0.3, 0, 0, 7); x.fill(); x.stroke();
    x.fillRect(X0 + w * 0.3, Y0 + h * 0.86, w * 0.4, h * 0.2);
    const tips = [];
    for (let i = 0; i < 4; i++) { const fx = X0 + w * (0.21 + i * 0.155), top = Y0 + h * (0.16 - (i === 1 || i === 2 ? 0.05 : 0) + (i === 3 ? 0.06 : 0)); x.fillStyle = sk; x.beginPath(); x.roundRect(fx, top, w * 0.13, h * 0.6, w * 0.065); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(170,110,80,.6)'; x.lineWidth = w * 0.004; for (const k of [0.33, 0.5]) { x.beginPath(); x.moveTo(fx + w * 0.02, top + h * 0.6 * k); x.lineTo(fx + w * 0.11, top + h * 0.6 * k); x.stroke(); } x.strokeStyle = sd; x.lineWidth = w * 0.008; tips.push([fx + w * 0.065, top + w * 0.07]); }
    x.fillStyle = sk; x.save(); x.translate(X0 + w * 0.86, Y0 + h * 0.66); x.rotate(0.6); x.beginPath(); x.roundRect(-w * 0.065, -h * 0.25, w * 0.13, h * 0.36, w * 0.065); x.fill(); x.stroke(); x.restore();
    if (ridges > 0) tips.forEach(([cx, cy]) => CR.drawPrint(x, cx, cy, w * 0.052, ridges, 'rgba(110,55,35,.9)'));
    // the cheese sits across the lower palm
    const cx0 = X0 + w * 0.2, cy0 = Y0 + h * 0.58, cw = w * 0.6, ch = h * 0.26; x.fillStyle = '#c9a56a'; x.fillRect(cx0, cy0 - h * 0.02, cw, h * 0.03); x.fillStyle = '#f4e6b4'; x.fillRect(cx0, cy0, cw, ch);
    x.strokeStyle = '#4f6fa8'; x.lineWidth = w * 0.012; x.lineCap = 'round'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(cx0 + cw * (0.38 + i * 0.07), cy0 + ch * 0.1); x.lineTo(cx0 + cw * (0.42 + i * 0.065) - w * 0.02, cy0 + ch * 0.5); x.lineTo(cx0 + cw * (0.4 + i * 0.07), cy0 + ch * 0.9); x.stroke(); }
    x.fillStyle = '#2f6b45'; x.fillRect(cx0, cy0, cw * 0.34, ch); x.fillStyle = '#f3ead2'; x.fillRect(cx0, cy0 + ch * 0.4, cw * 0.34, ch * 0.16); x.fillStyle = '#e2b64a'; x.beginPath(); x.arc(cx0 + cw * 0.17, cy0 + ch * 0.48, ch * 0.2, 0, 7); x.fill();
    x.strokeStyle = ink; x.lineWidth = w * 0.006; x.strokeRect(cx0, cy0, cw, ch);
    x.restore(); }
  // ---------------------------------------------------------------- cast and props
  const mk = (s) => X.addCast(makeSticky(THREE, s));
  const DEAL = mk({ seed: 71, costume: { base: '#1f4fb8', collar: '#ffffff', trousers: '#1c2240', belt: '#1c2240', buckle: '#1c2240' }, sleeve: '#1f4fb8', legC: '#1c2240', hat: 'none', hair: '#2a1c14', hairStyle: 'side', stubble: true });
  const MATE = mk({ seed: 72, costume: { base: '#3a3a44', collar: '#c62d2f', trousers: '#2a2a30' }, sleeve: '#3a3a44', legC: '#2a2a30', hat: 'knit', hatC: '#c62d2f', hair: '#6a4a2a' });
  const DET = mk({ seed: 73, costume: { base: '#f2efe8', coat: '#25335a', cravat: '#25335a', trousers: '#25335a' }, sleeve: '#25335a', legC: '#25335a', hat: 'none', hair: '#a8643a', hairStyle: 'bob' });
  const TECH = mk({ seed: 74, costume: { base: '#5a8a4a', collar: '#f2efe8', trousers: '#3a3a44' }, sleeve: '#5a8a4a', legC: '#3a3a44', hat: 'none', hair: '#1a1214', hairStyle: 'bowl', glasses: true });
  const OFF = [0, 1].map(i => mk({ seed: 75 + i, costume: { base: ['#e8e4dc', '#dfe6f0'][i], coat: ['#3a3a44', '#2a3a5a'][i], trousers: '#2a2a30' }, sleeve: ['#3a3a44', '#2a3a5a'][i], legC: '#2a2a30', hat: 'none', hair: ['#d8b060', '#3a2416'][i], hairStyle: ['side', 'bun'][i] }));
  const JUDGE = mk({ seed: 80, costume: { base: '#7a1a2a', coat: '#7a1a2a', cravat: '#f2efe8', trousers: '#2a2a30' }, sleeve: '#7a1a2a', hat: 'none', hair: '#e8e4dc', hairStyle: 'side', glasses: true });
  const COUN = mk({ seed: 81, costume: { base: '#f2efe8', coat: '#1e1a22', cravat: '#f2efe8', trousers: '#1e1a22' }, sleeve: '#1e1a22', hat: 'none', hair: '#e8e4dc', hairStyle: 'side' });
  const PCO = mk({ seed: 82, costume: { base: '#1a2238', collar: '#f2efe8', trousers: '#1a2238' }, sleeve: '#1a2238', legC: '#1a2238', hat: 'none', hair: '#3a2416', hairStyle: 'side' });
  const W = X.TL.beats.flatMap(b => b.words); DEAL.setTalk(wordsTrack(W, 'dealer')); DET.setTalk(wordsTrack(W, 'detective'));
  const prop = (o) => X.addProp(o), CHEESE = prop(CR.cheese(THREE)), PH = prop(CR.phone(THREE, { w: 360 })), PH2 = prop(CR.phone(THREE, { w: 360, color: '#2a2a34' })), GAV = prop(gavel(THREE));
  const BAG = prop(new THREE.Group()); { const m = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.012), new THREE.MeshStandardMaterial({ color: '#dfefff', transparent: true, opacity: 0.45, roughness: 0.2 })); const r = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.014), new THREE.MeshStandardMaterial({ color: '#d8261c' })); r.position.y = 0.085; BAG.add(m, r); BAG.traverse(o => { o.userData.noCheck = true; }); }
  const PEN = prop(new THREE.Group()); { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.14, 10), new THREE.MeshStandardMaterial({ color: '#111' })); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.04, 10), new THREE.MeshStandardMaterial({ color: '#d8261c' })); c.position.y = 0.06; PEN.add(m, c); PEN.traverse(o => { o.castShadow = true; o.userData.noCheck = true; }); }
  // signature decal on the cheese top (beat 9): a canvas plane, drawn progressively
  const SIG = CR.screenTex(THREE, 512, 256); { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.075), new THREE.MeshBasicMaterial({ map: SIG.t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(0.0, 0.0765, 0); m.userData.noInk = m.userData.noCheck = true; CHEESE.add(m); SIG.m = m; m.visible = false; }
  let sigK = -1; const sign = (k) => { k = Math.round(k * 40) / 40; if (k === sigK) return; sigK = k; const x = SIG.x; x.clearRect(0, 0, 512, 256); x.save(); x.beginPath(); x.rect(0, 0, 512 * k, 256); x.clip(); x.font = 'italic 800 120px Poppins'; x.fillStyle = '#16131c'; x.textAlign = 'center'; x.fillText('Toffee', 256, 120); x.fillText('Force', 256, 230); x.restore(); SIG.t.needsUpdate = true; };
  // ---------------------------------------------------------------- helpers
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
  const S_ = (place, o = {}) => ({ place, noFit: true, ...o }), k01 = (a, b, t) => clamp((t - a) / (b - a));
  const T = (b, w, n) => WT(b, w, n), end = (b) => (b + 1 < X.TL.beats.length ? TB(b + 1) : DUR);
  const inHand = (m, c, s, off = [0, 0, 0], rot = [0, 0, 0], sc = 1) => { m.visible = true; m.position.copy(c.handWorld(s, V(0, 0, 0))).add(V(...off)); m.rotation.set(...rot); m.scale.setScalar(sc); };
  const faceTo = (m) => { m.lookAt(cam.position); };
  const props0 = () => { SIG.m.visible = false; };
  // the dealer behind the island (flat: island top y 0.95 at z -1.4; stand spot (0.65, 0, -2.3))
  const DX = 0.65, DZ = -2.15;
  // phone content keys
  const MSGS = (t, t0, n, vanish) => [['need 2 by friday', 0], ['sorted mate', 1], ['usual place?', 0], ['10pm', 1]].slice(0, n).map(([s, me], i) => ({ t: s, me, a: vanish ? clamp(1 - (t - (t0 + i * 0.55)) / 0.4) : clamp((t - t0 - i * 0.35) / 0.2) }));
  const phoneChat = (ph, t, o) => ph.userData.draw((x, w, h) => chatUI(x, w, h, o), JSON.stringify(o, (k, v) => typeof v === 'number' ? Math.round(v * 20) / 20 : v));
  const WALLDRAW = (key, fn) => WALL.draw(key, fn);
  const wallChat = (t, t0) => WALLDRAW('chat' + Math.floor((t - t0) * 6), (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); const n = Math.floor((t - t0) * 6);
    for (let col = 0; col < 3; col++) { x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(col * w / 3 + 16, 16, w / 3 - 32, h - 32); font(x, 34, '#7fe0a0'); x.textAlign = 'left'; x.fillText(['\u{1F513} INTERCEPT 1', '\u{1F513} INTERCEPT 2', '\u{1F513} INTERCEPT 3'][col], col * w / 3 + 40, 64);
      const L = ['need 2 by friday', 'sorted', 'usual place?', '10pm', 'cash only', 'new phone who dis', 'on my way', 'wheres the van', 'keep it quiet', 'got 3 more', 'tomorrow', 'dont call me'];
      for (let r = 0; r < 7; r++) { const i = (n + r * 3 + col * 5) % L.length; bubble(x, col * w / 3 + (r % 2 ? 120 : 40), 96 + r * 66, w / 3 - 180, 52, L[i], r % 2 === 1, 1); } }
    font(x, 30, '#ffd23a'); x.textAlign = 'right'; x.fillText('MESSAGES READ: ' + (1200 + n * 37).toLocaleString('en-GB'), w - 30, h - 24); });
  const wallFlags = () => WALLDRAW('flags', (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); const fw = w * 0.22, fh = fw * 0.66, y = h * 0.22;
    [[w * 0.2, ['#0055a4', '#ffffff', '#ef4135'], 'v'], [w * 0.58, ['#ae1c28', '#ffffff', '#21468b'], 'h']].forEach(([X0, c, d]) => { c.forEach((col, i) => { x.fillStyle = col; d === 'v' ? x.fillRect(X0 + i * fw / 3, y, fw / 3, fh) : x.fillRect(X0, y + i * fh / 3, fw, fh / 3); }); x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(X0, y, fw, fh); });
    font(x, 110, '#7fe0a0'); x.textAlign = 'center'; x.fillText('\u{1F513} NETWORK HACKED', w / 2, h * 0.86); });
  const wallProfile = (k) => WALLDRAW('prof' + Math.round(k * 10), (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); x.fillStyle = '#1d3a7a'; x.fillRect(w * 0.2, h * 0.12, w * 0.6, h * 0.76);
    x.fillStyle = '#0a1430'; x.beginPath(); x.arc(w * 0.36, h * 0.42, h * 0.18, 0, 7); x.fill(); x.fillRect(w * 0.36 - h * 0.22, h * 0.6, h * 0.44, h * 0.2); font(x, h * 0.3, '#ffd23a'); x.textAlign = 'center'; x.fillText('?', w * 0.36, h * 0.52);
    x.textAlign = 'left'; font(x, 70, '#fff'); x.fillText('TOFFEEFORCE', w * 0.47, h * 0.36); font(x, 44, '#9fc0ff'); x.fillText('REAL NAME:', w * 0.47, h * 0.52); font(x, 60, '#ff5a4a'); x.fillText('UNKNOWN', w * 0.47, h * 0.64); });
  const wallPhoto = (zoom, ridges, match) => WALLDRAW('ph' + Math.round(zoom * 30) + '_' + Math.round(ridges * 30) + '_' + Math.round(match * 20), (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h);
    const s = h * 0.9, X0 = match > 0 ? w * 0.08 : (w - s) / 2; x.fillStyle = '#fff'; x.fillRect(X0 - 8, h * 0.05 - 8, s + 16, s + 16); drawCheesePhoto(x, X0, h * 0.05, s, s, zoom, ridges);
    if (match > 0) { const X1 = w * 0.62, s2 = s * 0.8, a = clamp(match * 2); x.globalAlpha = a; x.fillStyle = '#f7f2e4'; x.fillRect(X1, h * 0.1, s2 * 1.1, s2); CR.drawPrint(x, X1 + s2 * 0.55, h * 0.1 + s2 * 0.45, s2 * 0.32, 1, '#1d2a4a'); font(x, 34, ink); x.textAlign = 'center'; x.fillText('POLICE RECORDS', X1 + s2 * 0.55, h * 0.1 + s2 * 0.93);
      x.globalAlpha = clamp(match * 2 - 1); font(x, 120, '#3ee07a'); x.fillText('MATCH', w * 0.52, h * 0.55); font(x, 64, '#fff'); x.fillText(match > 0.8 ? 'CARL STEWART' : '', X1 + s2 * 0.55, h * 0.98 - 12); x.globalAlpha = 1; } });
  const tvMatch = (t) => TVF.draw('tv' + Math.floor(t * 4), (x, w, h) => { x.fillStyle = '#2f8a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 4; x.strokeRect(20, 20, w - 40, h - 40); x.beginPath(); x.arc(w / 2, h / 2, 40, 0, 7); x.moveTo(w / 2, 20); x.lineTo(w / 2, h - 20); x.stroke();
    for (let i = 0; i < 10; i++) { const a = t * 0.8 + i * 1.7; x.fillStyle = i < 5 ? '#1f4fb8' : '#d8261c'; x.beginPath(); x.arc(w / 2 + Math.sin(a) * (80 + i * 14), h / 2 + Math.cos(a * 1.3) * (50 + i * 5), 9, 0, 7); x.fill(); } font(x, 30); x.textAlign = 'left'; x.fillStyle = '#111'; x.fillRect(16, 12, 150, 40); font(x, 28); x.fillText('BLU 1-0 RED', 22, 42); });
  const deal = (t, ex, o = {}) => pl(DEAL, F(o.x ?? DX, 0, o.z ?? DZ), o.ry ?? 0, o.pose || 'idle', ex, t, { still: true, ...o.h });
  // cheese in his left palm, held up; phone in his right
  const cheeseUp = (t, k = 1) => ({ hl: [-0.14, lerp(1.0, 1.24, k), lerp(0.3, 0.64, k)], hr: [0.26, lerp(1.0, 1.32, k), lerp(0.3, 0.6, k)] });
  const placeCheese = () => { const h = DEAL.handWorld('l', V(0, 0, 0)); CHEESE.visible = true; CHEESE.position.copy(h).add(V(0.0, 0.03, 0.0)); CHEESE.rotation.set(0, -Math.PI / 2 + 0.35, 0); CHEESE.scale.setScalar(2.3); };
  const placePhone = (ph, c, s, aim) => { ph.visible = true; ph.position.copy(c.handWorld(s, V(0, 0, 0))).add(V(0, 0.06, 0)); if (aim) ph.lookAt(aim); else ph.rotation.set(-0.2, 0, 0); };
  const flashAt = (q) => fx(q, 'flash', () => PH.getWorldPosition(V(0, 0, 0)), 0.6);

  // ================================================================ 0 hook: he holds up a block of cheese and photographs it
  { const a = 0, sh = T(0, 'cheese') - 0.05;
    shot(a, 'in', hold(a, { tg: F(DX + 0.05, 1.42, DZ + 0.2), w: 1.3, yaw: 8, elev: 3, fov: 38 }, [{ T: sh - 0.1, f: 10, w: 1.0, tg: F(DX - 0.08, 1.38, DZ + 0.35) }], { push: 0.0022, type: 'ms' }), (u, t) => { props0(); tvMatch(t); const k = ease(0, 0.6, t); deal(t, [[0, 'smug'], [sh, 'grin']], { h: cheeseUp(t, k) }); placeCheese(); placePhone(PH, DEAL, 'r', CHEESE.position.clone().add(V(0, 0, -0.5)));
      phoneChat(PH, t, { msgs: [], title: 'SECURE CHAT' }); PH.rotation.y += Math.PI; }, S_('flat', { focusOn: DEAL, dofType: 'ms' }));
    flashAt(sh); fx(sh + 0.05, 'sparkle', () => CHEESE.position.clone().add(V(0, 0.08, 0.05)), 0.5); }
  // ================================================================ 1 stakes: the phone nobody can read (insert)
  { const a = TB(1) - 0.05, r = T(1, 'read');
    shot(a, 'in', hold(a, { tg: F(DX + 0.03, 1.4, DZ + 0.58), w: 0.24, yaw: 2, elev: 4, fov: 36 }, [{ T: r - 0.15, f: 12, w: 0.2 }], { push: 0.002, type: 'cu' }), (u, t) => { props0(); deal(t, [[0, 'smug']], { h: { hl: [-0.25, 1.0, 0.15], hr: [0.03, 1.3, 0.58] } }); placePhone(PH, DEAL, 'r'); PH.rotation.set(-0.08, 0, 0.04 * Math.sin(t * 2)); PH.scale.setScalar(1.7);
      phoneChat(PH, t, { msgs: MSGS(t, a + 0.3, 4), lock: t > r - 0.25 }); }, S_('flat', { dofType: 'cu' })); }
  // ================================================================ 2 gangs everywhere paid for secret phones; messages vanish
  { const a = TB(2) - 0.05, v = T(2, 'Messages') - 0.1, pd = T(2, 'thousands');
    shot(a, 'in', hold(a, { tg: F(-0.5, 1.2, -1.4), w: 3.0, yaw: 4, elev: 4, fov: 40 }, [{ T: pd - 0.1, f: 18, w: 2.5, tg: F(-0.95, 1.3, -1.2) }], { push: 0.002, type: 'ws' }), (u, t) => { props0(); tvMatch(t);
      pl(MATE, F(-1.75, 0, -0.75), 0.4, 'idle', [[0, 'happy'], [pd, 'grin']], t, { still: true, hr: [0.18, 1.3, 0.35], hl: [-0.3, 0.95, 0.1] }); placePhone(PH2, MATE, 'r'); PH2.rotation.set(-0.3, 0.4, 0); phoneChat(PH2, t, { msgs: MSGS(t, a, 3) });
      const k = ease(a, pd, t); pl(DEAL, F(lerp(1.3, -0.3, k), 0, -0.7), lerp(-1.2, -0.3, k), 'idle', [[0, 'smug'], [pd, 'happy']], t, { still: k >= 1, hr: [0.2, 1.3, 0.35] }); placePhone(PH, DEAL, 'r'); PH.rotation.set(-0.3, -0.3, 0); phoneChat(PH, t, { msgs: MSGS(t, a + 0.2, 4) }); }, S_('flat', { focusOn: MATE, dofType: 'ws' }));
    fx(pd, 'sparkle', () => PH2.getWorldPosition(V(0, 0, 0)).add(V(0, 0.1, 0.05)), 0.45);
    shot(v, 'in', hold(v, { tg: F(-1.52, 1.4, -0.25), w: 0.24, yaw: 23, elev: 4, fov: 36 }, [], { push: 0.003, type: 'cu' }), (u, t) => { props0(); pl(MATE, F(-1.75, 0, -0.75), 0.4, 'idle', [[0, 'smug'], [T(2, 'real'), 'sceptical']], t, { still: true, hr: [0.02, 1.3, 0.55], hl: [-0.3, 0.95, 0.1] }); placePhone(PH2, MATE, 'r'); PH2.rotation.set(-0.08, 0.4, 0); PH2.scale.setScalar(1.7);
      phoneChat(PH2, t, { msgs: MSGS(t, v + 0.35, 4, true), title: 'NO NAMES' }); }, S_('flat', { dofType: 'cu' })); }
  // ================================================================ 3 Liverpool; Toffee Force; "Nobody can touch us!"
  { const a = TB(3) - 0.05, tf = T(3, 'Toffee'), nb = T(3, 'Nobody') - 0.1;
    shot(a, 'in', hold(a, { tg: F(0.7, 1.62, -3.6), w: 1.5, yaw: 0, elev: 2, fov: 38 }, [{ at: 0.05, f: Math.round((tf - a - 0.3) * 30), w: 3.6, tg: F(-0.1, 1.45, -2.4), yaw: -6 }], { push: 0.001, type: 'ws' }), (u, t) => { props0(); tvMatch(t);
      pl(DEAL, F(-1.45, 0, -2.45), Math.PI, 'idle', [[0, 'happy']], t, { still: true, hl: [-0.5, 1.9, 0.1], hr: [0.5, 1.9, 0.1] }); DEAL.body.rotation.z = 0.06 * Math.sin(t * 6); DEAL.root.updateMatrixWorld(true); }, S_('flat', { focusOn: DEAL, dofSeq: [[0, 'fs'], [tf, 'ws']] }));
    shot(tf - 0.05, 'in', hold(tf - 0.05, { tg: F(-1.1, 1.42, -1.95), w: 1.6, yaw: 12, elev: 3, fov: 38 }, [{ T: nb, f: 10, w: 1.25, tg: F(-1.15, 1.55, -2.05) }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); tvMatch(t); const k = ease(nb, nb + 0.25, t);
      pl(DEAL, F(-1.2, 0, -2.2), 0.25, 'idle', [[0, 'smug'], [nb + 0.1, 'grin']], t, { still: true, hl: [lerp(-0.25, -0.6, k), lerp(1.0, 1.6, k), lerp(0.2, 0.3, k)], hr: [lerp(0.05, 0.6, k), lerp(1.32, 1.6, k), lerp(0.55, 0.3, k)] }); if (k < 0.5) { placePhone(PH, DEAL, 'r'); PH.rotation.set(-0.1, 0.25, 0); PH.scale.setScalar(1.5); phoneChat(PH, t, { msgs: [{ t: 'TOFFEEFORCE', me: 1, a: 1 }], title: 'MY ID' }); } }, S_('flat', { focusOn: DEAL, dofType: 'ms' }));
    fx(nb + 0.15, 'sparkle', () => DEAL.head.getWorldPosition(V(0, 0, 0)).add(V(0.3, 0.2, 0.1)), 0.45); }
  // ================================================================ 4 French and Dutch police hacked it: the wall lights up; "We're in."
  { const a = TB(4) - 0.05, rd = T(4, 'reading') - 0.1, wi = T(4, "We're") - 0.15;
    shot(a, 'in', hold(a, { tg: P(0, 1.55, -2.9), w: 3.6, yaw: 0, elev: 2, fov: 40 }, [{ T: rd, f: 16, w: 2.9, tg: P(0, 1.7, -3.1) }], { push: 0.0025, type: 'ws' }), (u, t) => { props0(); if (t < rd) wallFlags(); else wallChat(t, rd);
      { const k = clamp((t - a) / 1.6); if (k < 1) X.walkTo(DET, P(-1.7, 0, -3.1), P(-0.35, 0, -3.0), k, 0, 1, Math.PI * 0.95, 'idle', E('focus'), t); else pl(DET, P(-0.35, 0, -3.0), Math.PI * 0.95, 'idle', [[0, 'focus']], t, { still: true, hl: [-0.2, 1.0, 0.1], hr: [0.45, 1.6, 0.4] }); } pl(TECH, P(0.75, 0, -1.62), 0, 'sit', [[0, 'focus'], [rd, 'grin']], t, { seat: 0.51, hl: [-0.2, 0.82, 0.38], hr: [0.2, 0.82, 0.38] });
      pl(OFF[0], P(1.1, 0, -3.0), -Math.PI * 0.9, 'idle', 'surprised', t + 1); }, S_('cops', { focusOn: DET, dofType: 'ws' }));
    shot(wi, 'in', hold(wi, { tg: P(-0.2, 1.55, -2.7), w: 1.25, yaw: -8, elev: 2, fov: 38 }, [], { push: 0.003, type: 'cu' }), (u, t) => { props0(); wallChat(t, rd); pl(DET, P(-0.2, 0, -2.85), 0, 'idle', [[0, 'smug']], t, { still: true, hl: [-0.2, 1.0, 0.1], hr: [0.25, 1.05, 0.15] }); }, S_('cops', { focusOn: DET, dofType: 'cu' })); }
  // ================================================================ 5 just a nickname: nobody knew who he was
  { const a = TB(5) - 0.05, nb = T(5, 'Nobody') - 0.1;
    shot(a, 'in', hold(a, { tg: P(0, 1.75, -3.6), w: 3.3, yaw: 6, elev: 2, fov: 38 }, [{ T: nb, f: 14, w: 2.5, tg: P(-0.3, 1.7, -3.6) }], { push: 0.002, type: 'fs' }), (u, t) => { props0(); wallProfile(1);
      pl(DET, P(0.95, 0, -2.95), -0.75, 'idle', [[0, 'sceptical']], t, { still: true, hl: [-0.4, 1.7, 0.45] }); pl(TECH, P(-0.95, 0, -2.85), 0.7, 'shrug', [[0, 'worried']], t, {}); }, S_('cops', { focusOn: DET, dofType: 'fs' })); }
  // ================================================================ 6 he sends a photo: "Look at this beauty!"; the wall shows it
  { const a = TB(6) - 0.05, lk = T(6, 'Look') - 0.1, bl = T(6, 'A', 2) - 0.08;
    shot(a, 'in', hold(a, { tg: F(DX, 1.5, DZ), w: 1.35, yaw: -6, elev: 3, fov: 38 }, [{ T: lk, f: 10, w: 1.05, tg: F(DX - 0.05, 1.55, DZ) }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); tvMatch(t); const k = ease(a, a + 0.5, t); deal(t, [[0, 'happy'], [lk, 'grin']], { h: cheeseUp(t, k) }); placeCheese(); placePhone(PH, DEAL, 'r', CHEESE.position.clone().add(V(0, 0, -0.5))); PH.rotation.y += Math.PI; phoneChat(PH, t, { msgs: [], photo: t > lk }); }, S_('flat', { focusOn: DEAL, dofType: 'ms' }));
    flashAt(lk - 0.35); fx(lk + 0.2, 'sparkle', () => CHEESE.position.clone().add(V(0, 0.1, 0.06)), 0.5);
    shot(bl, 'in', hold(bl, { tg: P(0, 1.85, -3.8), w: 2.4, yaw: 0, elev: 2, fov: 38 }, [{ T: T(6, 'palm') - 0.15, f: 14, w: 1.7, tg: P(0, 1.75, -3.8) }], { push: 0.002, type: 'fs' }), (u, t) => { props0(); wallPhoto(0, 0, 0);
      pl(DET, P(-0.8, 0, -3.1), 0.75, 'idle', [[0, 'surprised'], [T(6, 'Stilton'), 'sceptical']], t, { still: true }); pl(TECH, P(0.8, 0, -3.1), -0.75, 'idle', [[0, 'laugh']], t, {}); }, S_('cops', { focusOn: DET, dofType: 'fs' })); }
  // ================================================================ 7 mystery: how can a cheese photo say who you are?
  { const a = TB(7) - 0.05, wh = T(7, 'who');
    shot(a, 'in', hold(a, { tg: P(-0.45, 1.6, -3.0), w: 1.4, yaw: -24, elev: 2, fov: 38 }, [{ T: wh - 0.1, f: 12, w: 1.15 }], { push: 0.0025, type: 'cu' }), (u, t) => { props0(); wallPhoto(0, 0, 0); pl(DET, P(-0.45, 0, -3.15), 0.5, 'chin', [[0, 'sceptical'], [wh, 'focus']], t, {}); }, S_('cops', { focusOn: DET, dofType: 'cu' })); }
  // ================================================================ 8 you see: fingers and palm, the ridges, "That's our man.", the match
  { const a = TB(8) - 0.05, fi = T(8, 'fingers') - 0.2, om = T(8, "That's") - 0.12, mt = T(8, 'matched') - 0.1, cs = T(8, 'Carl') - 0.1;
    shot(a, 'in', hold(a, { tg: P(0, 1.89, -4.0), w: 1.9, yaw: 0, elev: 0, fov: 36 }, [{ T: fi, f: 12, w: 1.45 }], { push: 0.0025, type: 'cu' }), (u, t) => { props0(); const z = ease(a + 0.3, fi + 0.4, t), r = k01(fi, om - 0.1, t); wallPhoto(z, r, 0); }, S_('cops', { dofType: 'ws' }));
    fx(fi + 0.3, 'sparkle', () => P(0.25, 1.9, -3.95), 0.5);
    shot(om, 'in', hold(om, { tg: P(0.1, 1.55, -2.75), w: 1.3, yaw: 10, elev: 2, fov: 38 }, [], { push: 0.003, type: 'cu' }), (u, t) => { props0(); wallPhoto(1, 1, k01(mt, cs + 0.3, t)); pl(DET, P(0.1, 0, -2.9), 0, 'point', [[0, 'grin']], t, { hr: [0.45, 1.55, 0.2] }); }, S_('cops', { focusOn: DET, dofType: 'cu' }));
    shot(mt, 'in', hold(mt, { tg: P(0, 1.8, -3.6), w: 3.0, yaw: -4, elev: 2, fov: 38 }, [{ T: cs, f: 12, w: 2.3 }], { push: 0.002, type: 'fs' }), (u, t) => { props0(); wallPhoto(1, 1, k01(mt, cs + 0.3, t)); pl(DET, P(-0.85, 0, -3.0), 0.7, 'idle', [[0, 'smug']], t, { still: true }); pl(TECH, P(0.85, 0, -3.0), -0.7, 'cheer', [[0, 'grin']], t, {}); pl(OFF[1], P(1.5, 0, -2.5), -Math.PI * 0.8, 'idle', 'surprised', t); }, S_('cops', { focusOn: DET, dofType: 'fs' }));
    fx(cs + 0.15, 'flash', () => P(0.9, 1.9, -3.95), 0.6); }
  // ================================================================ 9 like signing your name on the cheese
  { const a = TB(9) - 0.05, sg = T(9, 'signing') - 0.1, po = T(9, 'posting') - 0.1;
    shot(a, 'in', hold(a, { tg: F(0.3, 1.2, -1.5), w: 1.0, yaw: -6, elev: 24, fov: 36 }, [{ T: po, f: 14, w: 1.35, tg: F(DX, 1.42, -1.85), elev: 8 }], { push: 0.002, type: 'cu' }), (u, t) => { props0(); const sk = k01(sg, po - 0.2, t);
      deal(t, [[0, 'focus'], [po, 'happy']], { x: 0.3, z: -1.95, h: { hl: [-0.2, 1.0, 0.45], hr: [-0.02 + 0.03 * Math.sin(t * 18) * (sk > 0 && sk < 1), 1.02, 0.55] } }); CHEESE.visible = true; { const h = DEAL.handWorld('r', V(0, 0, 0)); CHEESE.position.set(h.x - 0.02, F(0, 0.95, 0).y, h.z + 0.04); } CHEESE.rotation.set(0, 0.0, 0); CHEESE.scale.setScalar(1.8); SIG.m.visible = true; sign(sk);
      PEN.visible = t < po; PEN.position.copy(DEAL.handWorld('r', V(0, 0, 0))).add(V(0, 0.05, 0)); PEN.rotation.set(0.5, 0, -0.4);
      if (t > po) { const k = ease(po, po + 0.5, t); CHEESE.position.y += 0.25 * k; CHEESE.position.z += 0.35 * k; } }, S_('flat', { focusOn: DEAL, dofType: 'cu' })); }
  // ================================================================ 10 payoff: thirteen and a half years
  { const a = TB(10) - 0.05, yr = T(10, 'years'), hid = T(10, 'He', 2) - 0.08, ch = T(10, 'cheese', 1) - 0.4;
    shot(a, 'in', hold(a, { tg: Q(-1.2, 1.8, -3.4), w: 4.3, yaw: -14, elev: 5, fov: 40 }, [{ T: yr - 0.2, f: 14, w: 3.2, tg: Q(-0.9, 2.0, -3.6) }], { push: 0.002, type: 'ws' }), (u, t) => { props0();
      pl(JUDGE, Q(0, 0.75, -4.6), 0, 'sit', [[0, 'focus'], [yr, 'angry']], t, { seat: 0.52, hr: [0.3, 1.25, 0.35] }); pl(DEAL, Q(-2.75, 0.3, -2.35), Math.PI / 2, 'idle', [[0, 'worried'], [yr, 'shock']], t, { still: true }); pl(PCO, Q(-3.15, 0.3, -1.6), Math.PI / 2, 'idle', 'bored', t);
      pl(COUN, Q(-0.65, 0, -2.3), Math.PI, 'idle', 'focus', t); }, S_('court', { focusOn: JUDGE, dofType: 'ws' }));
    fx(yr, 'impact', () => Q(0.35, 1.95, -4.2), 0.5);
    shot(hid, 'in', hold(hid, { tg: Q(-2.6, 1.85, -2.35), w: 1.2, yaw: 8, elev: 4, fov: 38 }, [], { push: 0.003, type: 'cu' }), (u, t) => { props0(); pl(DEAL, Q(-2.75, 0.3, -2.35), Math.PI / 2 - 0.4, 'slump', [[0, 'sad'], [ch, 'worried']], t, {}); }, S_('court', { focusOn: DEAL, dofType: 'cu' }));
    shot(ch, 'in', hold(ch, { tg: Q(0.3, 1.08, -2.62), w: 0.5, yaw: 0, elev: 30, fov: 36 }, [], { push: 0.004, type: 'cu' }), (u, t) => { props0(); BAG.visible = true; BAG.position.copy(Q(0.3, 1.035, -2.62)); BAG.rotation.set(-Math.PI / 2, 0, 0); BAG.scale.set(1.3, 1.6, 1); CHEESE.visible = true; CHEESE.position.copy(Q(0.3, 1.032, -2.62)); CHEESE.rotation.set(0, -Math.PI / 2 + 0.3, 0); CHEESE.scale.setScalar(1.9); }, S_('court', { dofType: 'cu' })); }
  // ================================================================ 11 question
  { const a = TB(11) - 0.05;
    shot(a, 'in', hold(a, { tg: P(0, 1.7, -3.2), w: 2.3, yaw: 4, elev: 2, fov: 38 }, [], { push: 0.0035, type: 'fs' }), (u, t) => { props0(); wallPhoto(1, 1, 1); pl(DET, P(0.55, 0, -3.0), -0.2, 'idle', [[0, 'sceptical'], [T(11, 'fingerprints'), 'smug']], t, { still: true, hl: [-0.35, 1.5, 0.3] }); }, S_('cops', { focusOn: DET, dofType: 'fs' })); }
  // extra effect sprites (target 10-20 a minute)
  fx(T(1, 'read') - 0.2, 'glow', () => PH.getWorldPosition(V(0, 0, 0)).add(V(0, 0.02, 0.06)), 0.35);
  fx(T(2, 'thousands') - 0.6, 'dust', () => F(0.2, 0.05, -0.7), 0.5);
  fx(T(4, 'reading'), 'glow', () => P(0, 1.9, -3.95), 0.9);
  fx(T(4, "We're") + 0.1, 'sparkle', () => P(-0.2, 2.2, -2.75), 0.45);
  fx(T(5, 'Nobody'), 'glow', () => P(0, 1.9, -3.95), 0.7);
  fx(T(8, 'matched'), 'impact', () => P(0, 1.9, -3.95), 0.6);
  fx(T(9, 'posting'), 'glow', () => F(0.2, 1.3, -1.0), 0.4);
  fx(T(10, 'years') + 0.1, 'dust', () => Q(0.2, 1.3, -4.1), 0.6);
  fx(T(11, 'fingerprints'), 'sparkle', () => P(0, 2.1, -3.9), 0.5);
  // what goes into what (contact check)
  X.inside = [{ item: CHEESE, container: BAG }];
}
