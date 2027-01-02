// 029 hotel TV hack (Sluth), all 14 beats. Sets are Blender bakes: hotel (hotelroom), cops (copsroom, a UK police office),
// den (hackerden, a gamer's bedroom), court (crowncourt). Every event is keyed to words (T(beat, word)); every value is a pure function of t.
import * as BP from '../../../prototypes/ricks-look/ballpark1938.js';
import { wordsTrack } from '../../../prototypes/ricks-look/sticky.js';
import * as CR from '../../../prototypes/ricks-look/crime2020.js';
import * as CY from '../../../prototypes/ricks-look/crypto2022.js';
import * as HT from '../../../prototypes/ricks-look/hotel2022.js';
import { loadBakedSet } from '../../../prototypes/blender-sets/bakedset.js';
export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, hold, makeSticky, fx, cam, DUR, at } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  // ---------------------------------------------------------------- sets
  const LIGHT = (o = {}) => { const l = JSON.parse(JSON.stringify(BP.LIGHT_UMP)); return { ...l, head: [1, 0.97, 0.92], ...o }; };
  const load = async (name, dir, sun, fog, light) => { const G = await loadBakedSet(THREE, dir); Object.assign(G.userData, { indoor: true, noClouds: true, noSky: true, baked: true, marks: {}, skipTone: [G], sunDir: sun.normalize(), fog, light: LIGHT(light) }); G.userData.light.env.fog = fog; X.addSet(name, G); return G; };
  const SD = '../../../prototypes/blender-sets/sets/';
  const HOT = await load('hotel', SD + 'hotelroom/', V(-1.2, 4.6, 4.2), ['#14204a', 60, 200], { head: [1, 0.96, 0.92] });
  const COPS = await load('cops', SD + 'copsroom/', V(1.2, 5.2, 4.4), ['#1a2a55', 60, 200], { head: [1, 0.99, 0.97] });
  const DEN = await load('den', SD + 'hackerden/', V(1.2, 4.6, 4.2), ['#14204a', 60, 200]);
  const COURT = await load('court', SD + 'crowncourt/', V(-1.4, 5.4, 4.6), ['#2a2230', 60, 200], { head: [1, 0.98, 0.93] });
  // the baked desk chair faces the desk (its back would block the teen and the TV): lift its triangles into their own mesh and turn it to face the camera
  const turnBox = (G, a, b, c, ry, dst = c) => { G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(), v = V(0, 0, 0), piv = new THREE.Group(); piv.position.copy(dst); piv.rotation.y = ry; G.add(piv); let n = 0;
    const meshes = []; G.traverse(m => { if (m.isMesh && m.geometry.index) meshes.push(m); });
    for (const m of meshes) { const M = inv.clone().multiply(m.matrixWorld), pos = m.geometry.attributes.position, idx = m.geometry.index, keep = [], take = [];
      const inB = (i) => { v.fromBufferAttribute(pos, i).applyMatrix4(M); return v.x > a.x && v.x < b.x && v.y > a.y && v.y < b.y && v.z > a.z && v.z < b.z; };
      for (let i = 0; i < idx.count; i += 3) { const i0 = idx.getX(i), i1 = idx.getX(i + 1), i2 = idx.getX(i + 2); if (inB(i0) && inB(i1) && inB(i2)) { take.push(i0, i1, i2); n++; } else keep.push(i0, i1, i2); }
      if (!take.length) continue; m.geometry.setIndex(keep); const g2 = m.geometry.clone(); g2.setIndex(take); const m2 = new THREE.Mesh(g2, m.material); m2.matrixAutoUpdate = false;
      m2.matrix.copy(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z).premultiply(new THREE.Matrix4()).multiply(M)); m2.userData = { ...m.userData }; piv.add(m2); }
    return n; };
  console.error('chair tris turned', turnBox(HOT, V(-2.05, 0.004, -1.64), V(-1.38, 1.15, -0.96), V(-1.72, 0, -1.3), 1.57, V(-1.7, 0, -2.6)));
  const cutBox = (G, a, b) => { G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(), v = V(0, 0, 0); let n = 0;
    G.traverse(m => { if (!m.isMesh || !m.geometry.index) return; const M = inv.clone().multiply(m.matrixWorld), pos = m.geometry.attributes.position, idx = m.geometry.index, keep = [];
      const inB = (i) => { v.fromBufferAttribute(pos, i).applyMatrix4(M); return v.x > a.x && v.x < b.x && v.y > a.y && v.y < b.y && v.z > a.z && v.z < b.z; };
      for (let i = 0; i < idx.count; i += 3) { const i0 = idx.getX(i), i1 = idx.getX(i + 1), i2 = idx.getX(i + 2); if (inB(i0) && inB(i1) && inB(i2)) { n++; continue; } keep.push(i0, i1, i2); }
      if (n) m.geometry.setIndex(keep); }); return n; };
  // the dock's little glass glints sit at eye height and draw lines across the defendant's face
  console.error('dock glints cut', cutBox(COURT, V(-2.23, 1.78, -3.55), V(-2.17, 1.95, -1.15)));
  HOT.userData.sky = '#0d1a4a'; COPS.userData.sky = '#9fb0d8'; DEN.userData.sky = '#0d1a4a'; COURT.userData.sky = '#a8b4d8';
  const H = (x, y, z) => wp(HOT, V(x, y, z)), P = (x, y, z) => wp(COPS, V(x, y, z)), D = (x, y, z) => wp(DEN, V(x, y, z)), Q = (x, y, z) => wp(COURT, V(x, y, z));
  // ---------------------------------------------------------------- live screens
  const ink = '#17121c', BLUE = '#0f2453', NAVY = '#0b1838', GREEN = '#3ee07a', RED = '#ff4a3a', YEL = '#ffd23a';
  const plate = (G, at, w, h, rot = [0, 0, 0], px = 1024) => { const s = CR.screenTex(THREE, px, Math.round(px * h / w)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: s.t, toneMapped: false })); m.position.set(...at); m.rotation.set(...rot); m.userData.noInk = m.userData.noCheck = true; G.add(m); let last = null; return { m, s, draw(key, fn) { if (key === last) return; last = key; fn(s.x, s.c.width, s.c.height); s.t.needsUpdate = true; } }; };
  const onScreen = (c, n, w, h, px) => { const ry = Math.atan2(n[0], n[2]); return [[c[0] + n[0] * 0.006, c[1], c[2] + n[2] * 0.006], w, h, [0, ry, 0], px]; };
  const TVc = [-2.336, 1.070, -2.110], TVn = [0.940, 0, 0.342];
  const TV = plate(HOT, ...onScreen(TVc, TVn, 0.78, 0.44, 1024));
  const DFc = [-2.173, 1.084, -1.428], DFn = [0.940, 0, 0.342], DBc = [-2.194, 1.084, -2.022], DBn = [0.995, 0, 0.099];
  const DF = plate(DEN, ...onScreen(DFc, DFn, 0.56, 0.32, 1024)), DB = plate(DEN, ...onScreen(DBc, DBn, 0.56, 0.32, 512));
  const WALL = plate(COPS, [0, 1.89, -4.03], 3.33, 1.27, [0, 0, 0], 2048);
  const font = (x, s, c = '#fff') => { x.font = `800 ${s}px Poppins`; x.fillStyle = c; };
  const txt = (x, s, c, t, X0, Y0, al = 'center') => { font(x, s, c); x.textAlign = al; x.fillText(t, X0, Y0); };
  const outl = (x, s, c, t, X0, Y0, al = 'center') => { font(x, s, c); x.textAlign = al; x.lineWidth = s * 0.16; x.strokeStyle = ink; x.lineJoin = 'round'; x.strokeText(t, X0, Y0); x.fillText(t, X0, Y0); };
  const r2 = (v, n = 20) => Math.round(v * n) / n;
  const pill = (x, X0, Y0, w, h, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(X0, Y0, w, h, h * 0.3); x.fill(); };
  // --- hotel TV pages (1024 x 577) ---
  const tvBg = (x, w, h, c = '#0c1424') => { x.fillStyle = c; x.fillRect(0, 0, w, h); };
  const tvHead = (x, w, h, title, c = '#1b3a7a') => { x.fillStyle = c; x.fillRect(0, 0, w, h * 0.17); txt(x, h * 0.085, '#fff', title, w / 2, h * 0.115); };
  // the hack: a login box filling with dots, then ACCESS GRANTED
  const tvHack = (k, g) => TV.draw('hk' + r2(k) + r2(g), (x, w, h) => { tvBg(x, w, h, '#0a1420'); tvHead(x, w, h, 'ROCKSTAR GAMES  \u2014  TEAM CHAT', '#2a1a4a');
    x.fillStyle = 'rgba(62,224,122,.1)'; for (let i = 0; i < 16; i++) x.fillRect(0, h * 0.17 + i * h / 18, w, 2);
    pill(x, w * 0.18, h * 0.3, w * 0.64, h * 0.2, '#1c2a40'); txt(x, h * 0.07, '#9fc0ff', 'PASSWORD', w * 0.22, h * 0.27, 'left');
    const n = Math.round(10 * k); for (let i = 0; i < n; i++) { x.fillStyle = '#fff'; x.beginPath(); x.arc(w * 0.24 + i * w * 0.056, h * 0.4, h * 0.03, 0, 7); x.fill(); }
    if (g > 0) { x.globalAlpha = clamp(g * 3); x.fillStyle = 'rgba(10,60,30,.92)'; x.beginPath(); x.roundRect(w * 0.08, h * 0.55, w * 0.84, h * 0.34, 24); x.fill(); outl(x, h * 0.17 * (0.85 + 0.15 * clamp(g * 3)), GREEN, 'ACCESS GRANTED', w / 2, h * 0.79); x.globalAlpha = 1; }
    else txt(x, h * 0.08, '#6a7a9a', 'LOGGING IN...', w / 2, h * 0.75); });
  const tvOff = () => TV.draw('off', (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1a2030'); g.addColorStop(0.5, '#0a0c12'); g.addColorStop(1, '#141822'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.moveTo(w * 0.1, 0); x.lineTo(w * 0.35, 0); x.lineTo(w * 0.15, h); x.lineTo(0, h); x.fill(); });
  // switching off: the picture collapses to a line, then a dot (k 0..1)
  const tvSwitchOff = (k, page) => TV.draw('so' + r2(k, 30), (x, w, h) => { tvBg(x, w, h, '#05070c'); if (k >= 1) return; if (k <= 0) { page(x, w, h); return; }
    const sy = Math.max(0.006, 1 - k * 2.2), sx = k < 0.45 ? 1 : Math.max(0.01, 1 - (k - 0.45) * 2.2); x.save(); x.translate(w / 2, h / 2); x.scale(sx, sy); x.translate(-w / 2, -h / 2); page(x, w, h); x.restore();
    x.fillStyle = 'rgba(255,255,255,' + clamp(k * 2) * 0.9 + ')'; x.fillRect(w / 2 - w * sx / 2, h / 2 - Math.max(3, h * sy / 2), w * sx, Math.max(6, h * sy)); });
  const welcome = (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a2a8a'); g.addColorStop(1, '#1a4aa8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    txt(x, h * 0.16, '#fff', 'WELCOME', w / 2, h * 0.36); txt(x, h * 0.07, '#ffd23a', 'ROOM 12', w / 2, h * 0.5);
    ['TV', 'FILMS', 'MUSIC', 'INFO'].forEach((s, i) => { pill(x, w * (0.07 + i * 0.225), h * 0.64, w * 0.2, h * 0.22, i === 1 ? '#ffd23a' : 'rgba(255,255,255,.2)'); txt(x, h * 0.07, i === 1 ? ink : '#fff', s, w * (0.17 + i * 0.225), h * 0.78); }); };
  const tvWelcome = (k) => TV.draw('wl' + r2(k), (x, w, h) => { tvBg(x, w, h, '#05070c'); x.globalAlpha = clamp(k); welcome(x, w, h); x.globalAlpha = 1; });
  // the stick goes in: CONNECTED, then a row of film tiles
  const tvFilms = (cn) => TV.draw('fl' + r2(cn), (x, w, h) => { tvBg(x, w, h, '#101828'); tvHead(x, w, h, 'STREAMING STICK', '#7a2ad8');
    for (let i = 0; i < 4; i++) HT.drawThumb(x, w * (0.04 + i * 0.24), h * 0.25, w * 0.21, h * 0.4, i + 1);
    txt(x, h * 0.075, '#fff', 'FILMS  \u2022  SHOWS  \u2022  APPS', w / 2, h * 0.76);
    if (cn > 0) { x.globalAlpha = clamp(cn * 3); pill(x, w * 0.18, h * 0.81, w * 0.64, h * 0.15, GREEN); txt(x, h * 0.085, ink, '\u2714 CONNECTED', w / 2, h * 0.915); x.globalAlpha = 1; } });
  // his phone becomes a keyboard for the TV
  const tvKeys = (k) => TV.draw('ky' + r2(k), (x, w, h) => { tvBg(x, w, h, '#101828'); tvHead(x, w, h, 'PHONE = KEYBOARD', '#7a2ad8'); HT.drawPhoneIcon(x, w * 0.13, h * 0.55, h * 0.5);
    const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']; rows.forEach((r, j) => [...r].forEach((c, i) => { const kx = w * (0.28 + i * 0.068 + j * 0.03), ky = h * (0.3 + j * 0.17), hot = Math.floor(k * 30 + i * 3 + j * 7) % 11 === 0 && k > 0;
      pill(x, kx, ky, w * 0.058, h * 0.14, hot ? YEL : '#2a3a5a'); txt(x, h * 0.07, hot ? ink : '#fff', c, kx + w * 0.029, ky + h * 0.095); }));
    pill(x, w * 0.36, h * 0.82, w * 0.5, h * 0.12, '#2a3a5a'); });
  // the team chat: bubbles appear one by one (n)
  const CHAT = [['dev_jack', 'new trailer cut is up'], ['art_lead', 'city map looks amazing'], ['dev_mia', "don't share the clips!"], ['qa_tom', 'build 412 ready']];
  const tvChat = (n) => TV.draw('ch' + r2(n, 4), (x, w, h) => { tvBg(x, w, h, '#151b2a'); tvHead(x, w, h, 'ROCKSTAR GAMES  \u2014  TEAM CHAT', '#2a1a4a');
    x.fillStyle = '#1e2638'; x.fillRect(0, h * 0.17, w * 0.24, h); ['# general', '# art', '# trailers', '# builds'].forEach((s, i) => txt(x, h * 0.055, i === 2 ? YEL : '#9fb0d0', s, w * 0.025, h * (0.28 + i * 0.1), 'left'));
    CHAT.forEach(([who, msg], i) => { const a = clamp(n - i); if (a <= 0) return; x.globalAlpha = a; const y = h * (0.22 + i * 0.185); x.fillStyle = ['#e8337a', '#3a8af0', '#2fae5a', '#f07a1a'][i]; x.beginPath(); x.arc(w * 0.3, y + h * 0.07, h * 0.045, 0, 7); x.fill();
      txt(x, h * 0.05, '#9fb0d0', who, w * 0.35, y + h * 0.045, 'left'); pill(x, w * 0.34, y + h * 0.065, w * 0.6, h * 0.09, '#2a3450'); txt(x, h * 0.058, '#fff', msg, w * 0.36, y + h * 0.13, 'left'); x.globalAlpha = 1; }); });
  // the secret folder: NEXT GAME, six clips, a TOP SECRET stamp, then the clips play
  const tvFolder = (op, sec, play) => TV.draw('fd' + r2(op) + r2(sec) + r2(play, 6), (x, w, h) => { tvBg(x, w, h, '#151b2a'); tvHead(x, w, h, '\u{1F4C1}  NEXT GAME', '#2a1a4a');
    for (let i = 0; i < 6; i++) { const a = clamp(op * 6 - i); if (a <= 0) continue; x.globalAlpha = a; const c = i % 3, r = Math.floor(i / 3); HT.drawThumb(x, w * (0.05 + c * 0.31), h * (0.22 + r * 0.38), w * 0.28, h * 0.33, i, { play: play <= 0, carX: play > 0 ? 0.2 + ((play * 0.8 + i * 0.13) % 0.6) : 0.5 }); x.globalAlpha = 1; }
    CY.drawStamp(x, w / 2, h * 0.58, 120, 'TOP SECRET', sec, '#ff2a2a', -0.1); });
  // the fan forum: clips stack up, the counter climbs to 90
  const tvForum = (n, big) => TV.draw('fo' + Math.round(n) + r2(big), (x, w, h) => { tvBg(x, w, h, '#f2f4f8'); x.fillStyle = '#e8337a'; x.fillRect(0, 0, w, h * 0.17); txt(x, h * 0.09, '#fff', 'GAME FORUM', w * 0.04, h * 0.12, 'left'); txt(x, h * 0.06, '#fff', 'NEW POST', w * 0.96, h * 0.115, 'right');
    txt(x, h * 0.07, ink, 'LEAKED: THE NEXT GAME', w * 0.04, h * 0.27, 'left'); const m = Math.min(24, Math.ceil(n / 90 * 24));
    for (let i = 0; i < m; i++) { const c = i % 8, r = Math.floor(i / 8); HT.drawThumb(x, w * (0.04 + c * 0.117), h * (0.32 + r * 0.17), w * 0.105, h * 0.14, i, { edge: '#c3cde0' }); }
    pill(x, w * 0.3, h * 0.84, w * 0.4, h * 0.13, '#1b2a4a'); txt(x, h * 0.085, '#fff', Math.round(n) + ' CLIPS', w / 2, h * 0.935);
    if (big > 0) CY.drawStamp(x, w / 2, h * 0.58, 150, '90 CLIPS', big, '#ff2a2a', -0.08); });
  // the warning, typed out to the company
  const WARN = 'Talk to me in a day, or I leak your code!';
  const tvWarn = (k) => TV.draw('wn' + Math.round(k * WARN.length), (x, w, h) => { tvBg(x, w, h, '#151b2a'); tvHead(x, w, h, 'NEW MESSAGE', '#a8262e');
    txt(x, h * 0.07, '#9fb0d0', 'TO:', w * 0.06, h * 0.3, 'left'); pill(x, w * 0.16, h * 0.23, w * 0.6, h * 0.1, '#2a3450'); txt(x, h * 0.065, '#fff', 'ROCKSTAR GAMES', w * 0.19, h * 0.305, 'left');
    pill(x, w * 0.06, h * 0.4, w * 0.88, h * 0.42, '#fbfaf4'); const s = WARN.slice(0, Math.round(k * WARN.length)), i = s.indexOf(',');
    txt(x, h * 0.085, '#c41a1a', i < 0 ? s : s.slice(0, i + 1), w * 0.1, h * 0.55, 'left'); if (i >= 0) txt(x, h * 0.085, '#c41a1a', s.slice(i + 2), w * 0.1, h * 0.7, 'left'); });
  // the CTA: take away the TV?
  const tvQ = (k) => TV.draw('q' + r2(k), (x, w, h) => { tvBg(x, w, h, BLUE); txt(x, h * 0.12, '#fff', 'TAKE AWAY', w / 2, h * 0.28); txt(x, h * 0.12, YEL, 'THE TV?', w / 2, h * 0.47);
    [['YES', '#2fae5a'], ['NO', '#d0342c']].forEach(([s, c], i) => { const bx = w * (0.14 + i * 0.4); pill(x, bx, h * 0.6, w * 0.32, h * 0.26, c); txt(x, h * 0.13, '#fff', s, bx + w * 0.16, h * 0.78); }); });
  // --- den monitors (1024 x 585) ---
  const CONT = [[0.08, 0.2, 0.3, 0.32], [0.18, 0.55, 0.12, 0.3], [0.44, 0.18, 0.14, 0.18], [0.46, 0.4, 0.14, 0.34], [0.6, 0.15, 0.3, 0.32], [0.8, 0.62, 0.12, 0.16]];
  const PINGS = [...Array(26)].map((_, i) => { const c = CONT[i % CONT.length], a = Math.abs(Math.sin(i * 12.9)) , b = Math.abs(Math.sin(i * 78.2)); return [c[0] + a * c[2], c[1] + b * c[3]]; });
  const denWorld = (k) => DF.draw('wo' + r2(k, 30), (x, w, h) => { x.fillStyle = '#0c1a3a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a5aa8'; CONT.forEach(([a, b, c, d]) => { x.beginPath(); x.ellipse((a + c / 2) * w, (b + d / 2) * h, c * w / 2, d * h / 2, 0, 0, 7); x.fill(); });
    PINGS.forEach(([a, b], i) => { const u = clamp(k * 1.4 - i / 26); if (u <= 0) return; x.fillStyle = '#ff4a8a'; x.beginPath(); x.arc(a * w, b * h, 12, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,74,138,' + (1 - u) + ')'; x.lineWidth = 5; x.beginPath(); x.arc(a * w, b * h, 12 + u * 50, 0, 7); x.stroke(); });
    x.fillStyle = 'rgba(11,24,56,.88)'; x.fillRect(w * 0.18, h * 0.8, w * 0.64, h * 0.17); txt(x, h * 0.09, YEL, 'VIEWS: ' + Math.round(lerp(1200, 4800000, k * k)).toLocaleString('en-GB'), w / 2, h * 0.92); });
  const denLeak = (t) => DF.draw('lk' + Math.floor(t * 8), (x, w, h) => { x.fillStyle = '#f2f4f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8337a'; x.fillRect(0, 0, w, h * 0.15); txt(x, h * 0.09, '#fff', 'GAME FORUM', w * 0.04, h * 0.11, 'left');
    HT.drawThumb(x, w * 0.04, h * 0.2, w * 0.58, h * 0.72, 1, { carX: 0.2 + ((t * 0.25) % 0.6) }); txt(x, h * 0.06, '#c41a1a', 'LEAKED!', w * 0.06, h * 0.3, 'left');
    ['NO WAY', 'IS THIS REAL??', 'omg the city', 'LEGIT?!'].forEach((s, i) => { pill(x, w * 0.65, h * (0.2 + i * 0.19), w * 0.32, h * 0.15, '#dfe6f2'); txt(x, h * 0.06, ink, s, w * 0.67, h * (0.3 + i * 0.19), 'left'); }); });
  const denBack = () => DB.draw('bk', (x, w, h) => { x.fillStyle = '#101828'; x.fillRect(0, 0, w, h); HT.drawThumb(x, w * 0.05, h * 0.08, w * 0.9, h * 0.84, 2, { play: true }); });
  // --- cops video wall (2048 x 781) ---
  const WD = (key, fn) => WALL.draw(key, fn);
  const wallArrest = (k, st) => WD('ar' + r2(k) + r2(st), (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); txt(x, 90, YEL, 'HACKING TECH GIANTS', w / 2, 110);
    // the hacker (a hooded figure) on the left, three invented company towers on the right
    const hx = w * 0.18, hy = h * 0.6; x.fillStyle = '#f07a1a'; x.beginPath(); x.ellipse(hx, hy + 120, 120, 150, 0, Math.PI, 0); x.fill(); x.fillStyle = '#fbfbf8'; x.beginPath(); x.arc(hx, hy - 60, 95, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = ink; x.stroke();
    x.fillStyle = ink; x.beginPath(); x.arc(hx - 30, hy - 60, 10, 0, 7); x.arc(hx + 30, hy - 60, 10, 0, 7); x.fill();
    ['TECH GIANT', 'BIG APP CO', 'MEGA CLOUD'].forEach((s, i) => { const bx = w * (0.48 + i * 0.17), bh = 330 + i * 40, by = h - 60 - bh; x.fillStyle = ['#3a8af0', '#2fae5a', '#a8262e'][i]; x.fillRect(bx, by, 220, bh); x.fillStyle = 'rgba(255,255,255,.55)';
      for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) x.fillRect(bx + 25 + c * 65, by + 30 + r * 48, 40, 26); txt(x, 40, '#fff', s, bx + 110, by - 18);
      const u = clamp(k * 3 - i); if (u > 0) { x.strokeStyle = RED; x.lineWidth = 12; x.setLineDash([30, 18]); x.beginPath(); x.moveTo(hx + 140, hy); x.lineTo(lerp(hx + 140, bx + 110, u), lerp(hy, by + bh * 0.3, u)); x.stroke(); x.setLineDash([]); } });
    CY.drawStamp(x, w * 0.5, h * 0.55, 200, 'ARRESTED', st); });
  const ukMap = (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); x.fillStyle = '#2a4a8a'; x.beginPath(); x.ellipse(w * 0.5, h * 0.55, w * 0.42, h * 0.4, -0.05, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 8; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(w * (0.12 + i * 0.12), h * 0.2); x.bezierCurveTo(w * (0.2 + i * 0.1), h * 0.5, w * (0.08 + i * 0.13), h * 0.7, w * (0.15 + i * 0.12), h * 0.95); x.stroke(); }
    x.strokeStyle = 'rgba(255,210,58,.5)'; x.lineWidth = 14; x.beginPath(); x.moveTo(w * 0.1, h * 0.6); x.bezierCurveTo(w * 0.4, h * 0.4, w * 0.6, h * 0.8, w * 0.92, h * 0.5); x.stroke();
    for (let i = 0; i < 18; i++) { const a = Math.abs(Math.sin(i * 7.7)), b = Math.abs(Math.sin(i * 3.1)); x.fillStyle = '#5a7ac8'; x.fillRect(w * (0.15 + a * 0.7), h * (0.25 + b * 0.6), 60, 40); } };
  const wallWhere = (t) => WD('wh' + Math.floor(t * 4), (x, w, h) => { ukMap(x, w, h); const n = Math.floor(t * 4);
    [[0.25, 0.4], [0.7, 0.35], [0.45, 0.72], [0.82, 0.7], [0.15, 0.75]].forEach(([a, b], i) => outl(x, (i + n) % 3 === 0 ? 150 : 120, YEL, '?', a * w, b * h + 40));
    x.fillStyle = 'rgba(11,24,56,.88)'; x.fillRect(w * 0.3, 20, w * 0.4, 130); txt(x, 96, '#fff', 'WHERE IS HE?', w / 2, 118); });
  const wallFound = (pin, card, bk) => WD('fd' + r2(pin) + r2(card) + r2(bk), (x, w, h) => { ukMap(x, w, h); const px = w * 0.55, py = h * 0.62;
    // the hotel: a low block with a sign
    x.fillStyle = '#e8eef6'; x.fillRect(px - 150, py - 70, 300, 120); x.fillStyle = '#c2405a'; x.fillRect(px - 160, py - 95, 320, 34); for (let i = 0; i < 5; i++) { x.fillStyle = '#ffd23a'; x.fillRect(px - 130 + i * 56, py - 45, 34, 30); }
    HT.drawPin(x, px, py - 100, 120, '#ff2a2a', pin);
    if (card > 0) { x.globalAlpha = clamp(card * 3); x.fillStyle = '#fbfaf4'; x.beginPath(); x.roundRect(w * 0.06, h * 0.12, w * 0.36, h * 0.42, 26); x.fill(); x.lineWidth = 8; x.strokeStyle = ink; x.stroke(); txt(x, 100, ink, 'HOTEL', w * 0.24, h * 0.3); txt(x, 120, '#c41a1a', 'ROOM 12', w * 0.24, h * 0.47); x.globalAlpha = 1; }
    if (bk > 0) CY.drawStamp(x, w * 0.75, h * 0.3, 120, 'BOOKED BY POLICE', bk, '#ff2a2a', -0.08); });
  const wallKeys = (k, no) => WD('ks' + r2(k) + r2(no), (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); txt(x, 96, '#fff', 'CAR KEYS', w / 2, 120);
    // the keys sit big in the middle, then slide away into a police bag (a yellow arrow) and TAKEN stamps over them
    const u = ease(0.3, 1, k), kx = lerp(w * 0.44, w * 0.6, u); x.globalAlpha = 1 - 0.6 * u; HT.drawKeys(x, kx, h * 0.52, 330, -0.25 + 0.4 * u); x.globalAlpha = 1;
    if (k > 0.2) { x.strokeStyle = YEL; x.lineWidth = 22; x.beginPath(); x.moveTo(w * 0.36, h * 0.86); x.lineTo(w * 0.6, h * 0.86); x.stroke(); x.fillStyle = YEL; x.beginPath(); x.moveTo(w * 0.64, h * 0.86); x.lineTo(w * 0.6, h * 0.8); x.lineTo(w * 0.6, h * 0.92); x.fill(); }
    CY.drawStamp(x, w * 0.5, h * 0.55, 190, 'TAKEN', no); });
  const CARC = ['#e8262c', '#ffd23a', '#2ae07a', '#3a8af0', '#ffffff', '#f07a1a', '#a83aff'];
  const wallPark = (k) => WD('pk' + r2(k), (x, w, h) => { x.fillStyle = '#4a4e5a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f4f1e8'; x.lineWidth = 8;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 14; c++) { const cx = w * (0.04 + c * 0.071), cy = h * (0.22 + r * 0.56); x.beginPath(); x.moveTo(cx - 55, cy - 120); x.lineTo(cx - 55, cy + 120); x.stroke(); if (c % 5 !== 2 || r) HT.drawCarTop(x, cx + 15, cy, 200, CARC[(c * 3 + r * 5) % 7], r ? Math.PI : 0); }
    // the driver, alone in the middle lane, with all those cars
    const fx0 = w * 0.5, fy = h * 0.5, s = 1 + 0.1 * Math.sin(k * 12); x.fillStyle = 'rgba(255,210,58,.35)'; x.beginPath(); x.arc(fx0, fy, 110 * s, 0, 7); x.fill();
    x.fillStyle = '#3a8af0'; x.beginPath(); x.ellipse(fx0, fy + 30, 40, 55, 0, 0, 7); x.fill(); x.fillStyle = '#fbfbf8'; x.beginPath(); x.arc(fx0, fy - 35, 42, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = ink; x.stroke();
    x.fillStyle = 'rgba(11,24,56,.85)'; x.fillRect(w * 0.38, h * 0.02, w * 0.24, 130); txt(x, 90, YEL, 'ALONE...', w * 0.5, h * 0.02 + 100); });
  // ---------------------------------------------------------------- cast and props
  const mk = (s) => X.addCast(makeSticky(THREE, s));
  const HOOD = { base: '#f07a1a', collar: '#d8661a', trousers: '#3a3f4a' };
  const TEEN = mk({ seed: 121, costume: HOOD, sleeve: '#f07a1a', legC: '#3a3f4a', hat: 'none', hair: '#2a1c14', hairStyle: 'bowl' });
  const COP = { base: '#1c2333', vest: '#e6f03a', vestStripe: '#c9d2dc', trousers: '#1c2333', belt: '#111', buckle: '#9aa2b0' };
  const OFF = [0, 1].map(i => mk({ seed: 122 + i, costume: COP, sleeve: '#1c2333', legC: '#1c2333', hat: 'kepi', hatC: '#1a2030', trimC: '#d8dde6', hair: ['#3a2416', '#c88a40'][i], hairStyle: ['side', 'bob'][i], tache: i === 0 }));
  const GAMER = mk({ seed: 124, costume: { base: '#e8337a', collar: '#ffd23a', trousers: '#2a3a6a' }, sleeve: '#e8337a', legC: '#2a3a6a', hat: 'none', hair: '#6a2aa8', hairStyle: 'bob' });
  const JUDGE = mk({ seed: 125, costume: { base: '#a01e2a', coat: '#a01e2a', cravat: '#f2efe8', trousers: '#2a2a30' }, sleeve: '#a01e2a', hat: 'none', hair: '#e8e4dc', hairStyle: 'side', glasses: true });
  const JURY = [0, 1, 2].map(i => mk({ seed: 126 + i, costume: { base: ['#2f7a4a', '#5a6ad8', '#c2405a'][i], collar: '#f2efe8', trousers: '#2a2a3a' }, sleeve: ['#2f7a4a', '#5a6ad8', '#c2405a'][i], legC: '#2a2a3a', hat: 'none', hair: ['#1a1214', '#d8b060', '#7a4020'][i], hairStyle: ['side', 'bun', 'bob'][i], glasses: i === 1 }));
  const W = X.TL.beats.flatMap(b => b.words); TEEN.setTalk(wordsTrack(W, 'hacker')); OFF[0].setTalk(wordsTrack(W, 'officer')); GAMER.setTalk(wordsTrack(W, 'gamer'));
  const prop = (o) => X.addProp(o), PH = prop(CR.phone(THREE, { w: 360 })), LAP = prop(CY.laptop(THREE, { px: 512, color: '#3a404c' })), BAG = prop(HT.evidenceBag(THREE, { w: 0.46, h: 0.36, d: 0.06 }));
  const LED = HT.glowDot(THREE, { color: '#46d8ff', r: 0.007, halo: 0.08 }); LED.position.set(-2.505, 0.935, -1.62); HOT.add(LED);
  const BEAC = HT.beacon(THREE, { color: '#3a7aff', size: 1.1, spread: 0.3 }); BEAC.position.set(-1.3, 1.45, -7.6); HOT.add(BEAC);
  LAP.userData.lid.rotation.x = Math.PI / 2 - 0.04; LAP.userData.draw((x, w, h) => { x.fillStyle = '#0c1424'; x.fillRect(0, 0, w, h); }, 'k');
  const phoneKeys = () => PH.userData.draw((x, w, h) => { x.fillStyle = '#0e1622'; x.fillRect(0, 0, w, h); txt(x, w * 0.08, '#9fc0ff', 'TV REMOTE', w / 2, h * 0.12);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { pill(x, w * (0.06 + i * 0.18), h * (0.5 + j * 0.11), w * 0.16, h * 0.09, '#2a3a5a'); } pill(x, w * 0.15, h * 0.22, w * 0.7, h * 0.2, '#7a2ad8'); txt(x, w * 0.1, '#fff', 'KEYBOARD', w / 2, h * 0.34); }, 'keys');
  phoneKeys();
  // ---------------------------------------------------------------- helpers
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
  const S_ = (place, o = {}) => ({ place, noFit: true, ...o }), k01 = (a, b, t) => clamp((t - a) / (b - a));
  const T = (b, w, n) => WT(b, w, n);
  const ins = (base) => ({ oy: 0, ...base });
  const scr = (G, c, n, w, o = {}) => ins({ tg: wp(G, V(...c)), w, yaw: Math.atan2(n[0], n[2]) * 180 / Math.PI + (o.dy ?? 0), elev: o.elev ?? 0, fov: o.fov ?? 34 });
  const inHand = (m, c, s, rot = [0, 0, 0], sc = 1, off = [0, 0, 0]) => { m.visible = true; m.position.copy(c.handWorld(s, V(0, 0, 0))).add(V(...off)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateX(rot[0]); m.rotateY(rot[1]); m.rotateZ(rot[2]); m.scale.setScalar(sc); };
  // the phone held in both hands in front of the chest, screen tilted up to his face; thumbs tap
  const twoHand = (c, m, sc = 1.3) => { const a = c.handWorld('l', V(0, 0, 0)), b = c.handWorld('r', V(0, 0, 0)); m.visible = true; m.position.copy(a.add(b).multiplyScalar(0.5)).add(V(0, 0.03, 0)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateX(-1.05); m.scale.setScalar(sc); };
  const tap = (t, s = 1) => 0.012 * Math.sin(t * 17 * s);
  const props0 = () => { LED.userData.set(1); BEAC.userData.set(0); };
  // hotel marks: the desk chair beside the TV (the teen turns on it to the camera)
  const CH = H(-1.7, 0, -2.6), CHRY = 0.3;
  const teenChair = (t, ex, o = {}) => pl(TEEN, CH, o.ry ?? CHRY, 'sit', ex, t, { seat: 0.47, ...o.h });
  const phoneHands = (t) => ({ hl: [-0.09, 0.98 + tap(t), 0.36], hr: [0.09, 0.98 + tap(t, 1.3), 0.36] });
  const ledOn = (k) => LED.userData.set(k);

  // ================================================================ 0 hook: phone in hand beside the hotel TV; ACCESS GRANTED
  { const a = 0, vi = T(0, 'video') - 0.1, gm = T(0, 'companies'), us = T(0, 'using') - 0.1;
    shot(a, 'in', hold(a, { tg: H(-1.98, 1.15, -2.4), w: 1.55, yaw: 36, elev: 3, fov: 38 }, [{ T: vi, f: 8, ...scr(HOT, TVc, TVn, 0.95, { dy: -18 }) }, { T: us, f: 10, w: 1.5, tg: H(-1.95, 1.12, -2.42), yaw: 36, elev: 3 }], { push: 0.002, type: 'ms' }), (u, t) => { props0();
      tvHack(k01(0, vi + 0.3, t), k01(gm, gm + 0.3, t)); ledOn(0.7 + 0.3 * Math.sin(t * 6)); teenChair(t, [[0, 'focus'], [gm, 'grin'], [us, 'smug']], { h: phoneHands(t) }); twoHand(TEEN, PH); }, S_('hotel', { focusOn: TEEN, dofType: 'ms' }));
    fx(gm + 0.05, 'flash', () => H(...TVc).add(V(0.05, 0, 0.02)), 0.5); fx(T(0, 'hotel'), 'glow', () => LED.getWorldPosition(V(0, 0, 0)), 0.25); }
  // ================================================================ 1 police supposed to keep an eye on him: the police car outside, an officer yawning
  { const a = TB(1) - 0.05, ke = T(1, 'keeping') - 0.1;
    shot(a, 'in', hold(a, { tg: H(-0.5, 1.15, -6.8), w: 1.05, yaw: 0, elev: 2, fov: 26 }, [{ T: ke, f: 12, w: 0.72, tg: H(-0.38, 1.45, -6.6) }], { push: 0.0022, type: 'ms' }), (u, t) => { props0(); BEAC.userData.set(t); tvHack(1, 1);
      pl(OFF[1], H(-0.35, -0.15, -6.6), -0.15, 'idle', [[0, 'bored'], [ke, 'sleepy']], t, { hl: [-0.1, 1.0, 0.35], hr: [0.25, 1.55, 0.3] }); }, S_('hotel', { focusOn: OFF[1], dofType: 'ms' }));
  }
  // ================================================================ 2 already arrested for hacking tech giants; police take his laptop
  { const a = TB(2) - 0.05, ar = T(2, 'arrested'), so = T(2, 'So') - 0.1, tk = T(2, 'took'), lp = T(2, 'laptop');
    shot(a, 'in', hold(a, { tg: P(0, 1.7, -3.3), w: 3.0, yaw: 0, elev: 2, fov: 40 }, [{ T: T(2, 'hacking') - 0.1, f: 12, w: 2.4, tg: P(0.1, 1.75, -3.5) }], { push: 0.002, type: 'fs' }), (u, t) => { props0(); wallArrest(k01(T(2, 'hacking'), T(2, 'companies') + 0.3, t), k01(ar, ar + 0.3, t));
      pl(TEEN, P(-0.75, 0, -2.95), 0.35, 'idle', [[0, 'worried'], [ar, 'shock']], t, {}); pl(OFF[0], P(0.85, 0, -2.95), -0.4, 'point', [[0, 'angry']], t, { hr: [0.46, 1.55, 0.35] }); }, S_('cops', { focusOn: TEEN, dofType: 'fs' }));
    fx(ar + 0.05, 'impact', () => P(0, 1.9, -3.95), 0.6);
    shot(so, 'in', hold(so, { tg: P(0.1, 1.35, -0.45), w: 1.7, yaw: 4, elev: 4, fov: 38 }, [{ T: lp - 0.1, f: 10, w: 1.15, tg: P(0.45, 1.3, -0.4) }], { push: 0.0025, type: 'ms' }), (u, t) => { props0(); wallArrest(1, 1);
      pl(OFF[0], P(0.5, 0, -0.45), -0.2, 'idle', [[0, 'focus'], [lp, 'smug']], t, { still: true, hl: [-0.24, 1.22, 0.5], hr: [0.24, 1.22, 0.5] });
      const m = OFF[0].handWorld('l', V(0, 0, 0)).add(OFF[0].handWorld('r', V(0, 0, 0))).multiplyScalar(0.5); BAG.visible = true; BAG.position.copy(m).add(V(0, 0.02, 0.03)); BAG.quaternion.copy(OFF[0].root.getWorldQuaternion(new THREE.Quaternion()));
      const sl = ease(tk - 0.1, lp + 0.2, t); LAP.visible = true; LAP.quaternion.copy(BAG.quaternion); LAP.rotateX(Math.PI / 2); LAP.position.copy(BAG.position).add(V(lerp(0.5, 0, sl), lerp(-0.1, -0.02, sl), -0.018).applyQuaternion(BAG.quaternion));
      pl(TEEN, P(-0.5, 0, -0.55), 0.3, 'idle', [[0, 'sad'], [lp, 'worried']], t, { hl: [-0.42, 1.2 - 0.15 * sl, 0.45] }); }, S_('cops', { focusOn: OFF[0], dofType: 'ms' }));
    fx(lp + 0.1, 'impact', () => BAG.position.clone().add(V(0.15, 0.2, 0.05)), 0.4); }
  // ================================================================ 3 waiting for trial in a cheap hotel room, under police protection
  { const a = TB(3) - 0.05, ch = T(3, 'cheap') - 0.1, un = T(3, 'under') - 0.1;
    shot(a, 'in', hold(a, { tg: H(0.5, 1.3, -2.9), w: 2.8, yaw: -6, elev: 4, fov: 40 }, [{ T: ch, f: 14, w: 2.3, tg: H(0.2, 1.3, -2.7) }], { push: 0.002, type: 'ws' }), (u, t) => { props0(); tvOff(); ledOn(0);
      const k1 = k01(a + 0.1, a + 1.3, t), k2 = k01(a + 1.3, a + 2.5, t);
      if (k1 < 1) X.walkTo(TEEN, H(1.75, 0, -4.4), H(0.3, 0, -3.3), k1, 0, 1, -1.2, 'idle', E('bored'), t); else if (k2 < 1) X.walkTo(TEEN, H(0.3, 0, -3.3), H(-0.45, 0, -2.1), k2, 0, 1, -0.6, 'idle', E('bored'), t); else pl(TEEN, H(-0.45, 0, -2.1), 0.2, 'shrug', [[0, 'bored'], [ch, 'sceptical']], t, {});
      pl(OFF[0], H(2.25, 0, -3.3), -0.5, 'hips', [[0, 'focus']], t, {}); }, S_('hotel', { focusOn: TEEN, dofType: 'ws', xf: true }));
    shot(un, 'in', hold(un, { tg: H(-0.2, 1.3, -3.85), w: 2.2, yaw: 4, elev: 2, fov: 38 }, [{ T: T(3, 'protection') - 0.1, f: 10, w: 1.65 }], { push: 0.0025, type: 'ms' }), (u, t) => { props0(); BEAC.userData.set(t); tvOff(); ledOn(0);
      pl(TEEN, H(0.15, 0, -3.55), -0.35, 'idle', [[0, 'bored'], [T(3, 'protection'), 'sceptical']], t, {}); pl(OFF[1], H(-0.95, -0.15, -6.0), 0.1, 'idle', [[0, 'bored']], t, {}); }, S_('hotel', { focusOn: TEEN, dofType: 'ms' }));
    fx(T(3, 'protection'), 'glow', () => H(-0.75, 1.45, -4.45), 0.7); }
  // ================================================================ 4 but the room had a TV: stick in, phone out
  { const a = TB(4) - 0.05, tv = T(4, 'television'), pg = T(4, 'plugged') - 0.1, sk = T(4, 'stick'), ki = T(4, 'kind') - 0.15, gr = T(4, 'grabbed');
    shot(a, 'in', hold(a, { tg: H(-2.0, 1.12, -2.38), w: 1.6, yaw: 40, elev: 3, fov: 38 }, [{ T: tv - 0.1, f: 10, w: 1.25, tg: H(-2.15, 1.08, -2.2) }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); ledOn(0);
      if (t < tv) tvOff(); else tvWelcome(k01(tv, tv + 0.25, t)); teenChair(t, [[0, 'bored'], [tv, 'surprised'], [tv + 0.4, 'smug']], { h: { hl: [-0.2, 0.9, 0.3], hr: [0.42, 1.25, 0.4] } }); }, S_('hotel', { focusOn: TEEN, dofType: 'ms' }));
    // the stick in close-up: his hand pushes it home, the light comes on
    shot(pg, 'in', hold(pg, ins({ tg: H(-2.5, 0.93, -1.64), w: 0.34, yaw: 78, elev: 14, fov: 36 }), [{ T: sk - 0.1, f: 8, w: 0.26 }], { push: 0.002, type: 'cu' }), (u, t) => { props0(); tvWelcome(1); ledOn(k01(sk, sk + 0.15, t)); }, S_('hotel', { dofType: 'cu' }));
    fx(sk + 0.02, 'flash', () => LED.getWorldPosition(V(0, 0, 0)).add(V(0.03, 0.02, 0.03)), 0.3);
    shot(ki, 'in', hold(ki, { tg: H(-2.0, 1.12, -2.38), w: 1.45, yaw: 36, elev: 3, fov: 38 }, [{ T: gr - 0.1, f: 10, w: 1.15, tg: H(-1.75, 1.15, -2.45) }], { push: 0.002, type: 'ms' }), (u, t) => { props0();
      if (t < gr) tvFilms(1); else tvKeys(t - gr); const k = ease(gr - 0.05, gr + 0.4, t); const ph = phoneHands(t);
      teenChair(t, [[0, 'smug'], [gr, 'grin']], { h: { hl: [lerp(-0.25, ph.hl[0], k), lerp(0.75, ph.hl[1], k), lerp(0.25, ph.hl[2], k)], hr: [lerp(0.25, ph.hr[0], k), lerp(0.75, ph.hr[1], k), lerp(0.25, ph.hr[2], k)] } }); twoHand(TEEN, PH); }, S_('hotel', { focusOn: TEEN, dofType: 'ms' }));
    fx(gr + 0.1, 'sparkle', () => PH.position.clone().add(V(0.05, 0.12, 0.05)), 0.35); }
  // ================================================================ 5 into the team chat; the biggest secret: videos of the next game
  { const a = TB(5) - 0.05, br = T(5, 'broke'), te = T(5, 'team'), mk2 = T(5, 'makers') - 0.15, fo = T(5, 'found') - 0.1, se = T(5, 'secret'), vi = T(5, 'videos');
    shot(a, 'in', hold(a, scr(HOT, TVc, TVn, 0.95, { dy: -12 }), [{ T: te - 0.1, f: 8, w: 0.82 }], { push: 0.002, type: 'cu' }), (u, t) => { props0(); if (t < te) tvHack(1, k01(br, br + 0.3, t)); else tvChat(lerp(0, 4.5, k01(te, mk2, t))); }, S_('hotel', { dofType: 'ws' }));
    fx(te, 'sparkle', () => H(...TVc).add(V(0.05, 0.1, 0.05)), 0.4);
    shot(mk2, 'in', hold(mk2, { tg: H(-1.8, 1.18, -2.55), w: 1.3, yaw: 38, elev: 3, fov: 38 }, [{ T: T(5, 'Grand') - 0.1, f: 10, w: 1.1, tg: H(-1.72, 1.28, -2.55) }], { push: 0.0025, type: 'ms' }), (u, t) => { props0(); tvChat(4.5);
      teenChair(t, [[0, 'focus'], [T(5, 'Grand'), 'grin']], { h: phoneHands(t) }); twoHand(TEEN, PH); }, S_('hotel', { focusOn: TEEN, dofType: 'ms' }));
    shot(fo, 'in', hold(fo, scr(HOT, TVc, TVn, 0.95, { dy: -12 }), [{ T: se - 0.1, f: 8, w: 0.8 }, { T: vi - 0.1, f: 8, w: 0.9 }], { push: 0.002, type: 'cu' }), (u, t) => { props0(); tvFolder(k01(fo + 0.1, se, t), k01(se, se + 0.3, t) * (t < vi ? 1 : 0), t >= vi ? t - vi + 0.01 : 0); }, S_('hotel', { dofType: 'ws' }));
    fx(se + 0.05, 'impact', () => H(...TVc).add(V(0.05, 0, 0.03)), 0.45); }
  // ================================================================ 6 ninety clips on a fan forum; the warning; "Talk to me in a day, or I leak your code!"
  { const a = TB(6) - 0.05, po = T(6, 'posted'), fr = T(6, 'forum'), se = T(6, 'sent') - 0.1, ta = T(6, 'Talk') - 0.45;
    shot(a, 'in', hold(a, scr(HOT, TVc, TVn, 0.95, { dy: -12 }), [{ T: T(6, 'ninety') - 0.1, f: 8, w: 0.8 }], { push: 0.002, type: 'cu' }), (u, t) => { props0(); const n = lerp(0, 90, Math.pow(k01(po, fr + 0.2, t), 0.8)); tvForum(n, k01(fr + 0.25, fr + 0.5, t)); }, S_('hotel', { dofType: 'ws' }));
    fx(fr + 0.3, 'impact', () => H(...TVc).add(V(0.05, -0.02, 0.03)), 0.45);
    shot(se, 'in', hold(se, { tg: H(-2.0, 1.12, -2.38), w: 1.45, yaw: 38, elev: 3, fov: 38 }, [{ T: T(6, 'warning') - 0.1, f: 10, w: 1.2, tg: H(-2.15, 1.1, -2.2) }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); tvWarn(k01(se + 0.3, ta + 0.2, t));
      teenChair(t, [[0, 'smug'], [T(6, 'warning'), 'grin']], { h: phoneHands(t * 1.4) }); twoHand(TEEN, PH); }, S_('hotel', { focusOn: TEEN, dofType: 'ms' }));
    shot(ta, 'in', hold(ta, { tg: H(-1.7, 1.2, -2.55), w: 1.0, yaw: 32, elev: 2, fov: 38 }, [{ T: T(6, 'leak') - 0.1, f: 8, w: 0.85 }], { push: 0.003, type: 'cu' }), (u, t) => { props0(); tvWarn(1);
      teenChair(t, [[0, 'grin'], [T(6, 'leak'), 'smug']], { h: { hl: [-0.12, 0.98, 0.36], hr: [0.38, 1.3 + 0.04 * Math.sin(t * 8), 0.38] } }); inHand(PH, TEEN, 'l', [-0.9, 0, 0], 1.3); }, S_('hotel', { focusOn: TEEN, dofType: 'cu' }));
    fx(T(6, 'code'), 'sparkle', () => TEEN.head.getWorldPosition(V(0, 0, 0)).add(V(0.35, 0.22, 0.1)), 0.4); }
  // ================================================================ 7 gamers all over the world; "No way! Is that real?"
  { const a = TB(7) - 0.05, sa = T(7, 'saw') - 0.1, no = T(7, 'No') - 0.4;
    shot(a, 'in', hold(a, scr(DEN, DFc, DFn, 0.78, { dy: -24 }), [{ T: T(7, 'world') - 0.1, f: 8, w: 0.68 }], { push: 0.002, type: 'cu' }), (u, t) => { props0(); denWorld(k01(a, sa + 0.4, t)); denBack(); }, S_('den', { dofType: 'ws', xf: true }));
    fx(T(7, 'world'), 'glow', () => D(...DFc).add(V(0.05, 0, 0.05)), 0.5);
    shot(sa, 'in', hold(sa, { tg: D(-1.4, 1.32, -1.25), w: 1.5, yaw: 44, elev: 3, fov: 38 }, [{ T: T(7, 'years') - 0.1, f: 10, w: 1.15, tg: D(-1.25, 1.4, -1.2) }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); denLeak(t); denBack();
      pl(GAMER, D(-0.96, 0, -1.19), 0.75, 'idle', [[0, 'focus'], [T(7, 'years'), 'surprised']], t, { hl: [-0.46, 1.12, 0.4], hr: [0.25, 1.0, 0.3] }); }, S_('den', { focusOn: GAMER, dofType: 'ms' }));
    shot(no, 'in', hold(no, { tg: D(-0.98, 1.58, -1.2), w: 1.15, yaw: 40, elev: 2, fov: 38 }, [{ T: T(7, 'Is') - 0.1, f: 8, w: 0.95 }], { push: 0.003, type: 'cu' }), (u, t) => { props0(); denLeak(t); denBack();
      pl(GAMER, D(-0.96, 0, -1.19), 0.5, 'head', [[0, 'shock'], [T(7, 'Is'), 'surprised']], t, {}); }, S_('den', { focusOn: GAMER, dofType: 'cu' }));
    fx(T(7, 'No') + 0.05, 'sparkle', () => GAMER.head.getWorldPosition(V(0, 0, 0)).add(V(-0.38, 0.25, 0.1)), 0.45); }
  // ================================================================ 8 mystery: how do you find a hacker with no laptop?
  { const a = TB(8) - 0.05, fi = T(8, 'find') - 0.1;
    shot(a, 'in', hold(a, { tg: P(0.1, 1.8, -3.4), w: 3.0, yaw: 4, elev: 2, fov: 40 }, [{ T: T(8, 'laptop') - 0.1, f: 12, w: 2.4, tg: P(0.0, 1.75, -3.3) }], { push: 0.002, type: 'ws' }), (u, t) => { props0(); wallWhere(t);
      pl(OFF[0], P(-0.75, 0, -3.0), 0.4, at(t, fi) ? 'chin' : 'idle', [[0, 'focus'], [fi, 'sceptical']], t, {}); pl(OFF[1], P(0.95, 0, -2.9), -0.45, 'shrug', [[0, 'worried']], t, {}); }, S_('cops', { focusOn: OFF[0], dofType: 'ws', xf: true }));
    fx(fi, 'glow', () => P(0, 1.9, -3.95), 0.8); }
  // ================================================================ 9 you see: they put him there. Officers at the hotel door: "Hello again."
  { const a = TB(9) - 0.05, hi = T(9, 'hiding'), th = T(9, 'The') - 0.1, ex = T(9, 'exactly'), pu = T(9, 'put') - 0.1, he = T(9, 'Hello');
    shot(a, 'in', hold(a, { tg: P(0, 1.85, -3.8), w: 2.4, yaw: 0, elev: 2, fov: 38 }, [{ T: hi - 0.1, f: 10, w: 1.9, tg: P(0.2, 1.8, -3.9) }], { push: 0.0025, type: 'fs' }), (u, t) => { props0(); wallFound(k01(hi - 0.1, hi + 0.25, t), k01(T(9, 'all'), T(9, 'all') + 0.3, t), 0);
      pl(OFF[1], P(0.75, 0, -3.1), -0.6, 'point', [[0, 'surprised'], [hi, 'shock']], t, { hr: [0.46, 1.55, 0.35] }); }, S_('cops', { focusOn: OFF[1], dofType: 'fs' }));
    fx(hi + 0.15, 'impact', () => P(0.2, 1.85, -3.95), 0.5);
    // the hotel: officers walk in through the open door; he freezes on the bed with his phone
    shot(th, 'in', hold(th, { tg: H(0.7, 1.25, -2.8), w: 2.8, yaw: 0, elev: 4, fov: 40 }, [{ T: ex - 0.1, f: 12, w: 2.3, tg: H(0.75, 1.3, -2.8) }], { push: 0.002, type: 'ws' }), (u, t) => { props0(); tvForum(90, 1); ledOn(1);
      const k = k01(th + 0.1, th + 0.95, t), kb = k01(th + 0.95, th + 1.5, t); if (k < 1) X.walkTo(OFF[0], H(1.95, 0, -5.0), H(1.9, 0, -3.35), k, 0, 1, 0, 'idle', E('focus'), t); else if (kb < 1) X.walkTo(OFF[0], H(1.9, 0, -3.35), H(1.05, 0, -3.3), kb, 0, 1, -0.4, 'idle', E('focus'), t); else pl(OFF[0], H(1.05, 0, -3.3), -0.3, 'hips', [[0, 'smug']], t, {});
      const k2 = k01(th + 1.0, th + 2.2, t); if (k2 <= 0) {} else if (k2 < 1) X.walkTo(OFF[1], H(1.85, 0, -5.4), H(2.2, 0, -3.7), k2, 0, 1, -0.6, 'idle', E('focus'), t); else pl(OFF[1], H(2.2, 0, -3.7), -0.6, 'idle', [[0, 'angry']], t, {});
      pl(TEEN, H(0.42, 0, -2.1), -1.25, 'sit', [[0, 'grin'], [th + 0.9, 'shock']], t, { seat: 0.6, edge: 0.12, still: t > th + 0.9, ...phoneHands(t > th + 0.9 ? 0 : t) }); twoHand(TEEN, PH); }, S_('hotel', { focusOn: TEEN, dofType: 'ws', xf: true }));
    fx(pu + 0.2, 'impact', () => TEEN.head.getWorldPosition(V(0, 0, 0)).add(V(0.35, 0.22, 0.1)), 0.35);
    shot(pu, 'in', hold(pu, { tg: H(1.05, 1.66, -3.3), w: 1.1, yaw: -12, elev: 2, fov: 38 }, [{ T: he - 0.1, f: 8, w: 0.9 }], { push: 0.003, type: 'cu' }), (u, t) => { props0(); tvForum(90, 1);
      pl(OFF[0], H(1.05, 0, -3.3), -0.25, 'idle', [[0, 'smug'], [he, 'grin']], t, { hl: [-0.2, 1.0, 0.1], hr: [0.38, 1.4, 0.35] }); }, S_('hotel', { focusOn: OFF[0], dofType: 'cu' }));
    fx(he + 0.1, 'sparkle', () => OFF[0].head.getWorldPosition(V(0, 0, 0)).add(V(0.36, 0.25, 0.1)), 0.4); }
  // ================================================================ 10 like taking away someone's car keys, then leaving them alone in a car park
  { const a = TB(10) - 0.05, ky = T(10, 'keys'), tn = T(10, 'then') - 0.1, al = T(10, 'alone');
    shot(a, 'in', hold(a, { tg: P(0, 1.89, -4.0), w: 2.0, yaw: 0, elev: 0, fov: 36 }, [{ T: T(10, 'car') - 0.1, f: 10, w: 1.6 }], { push: 0.0025, type: 'cu' }), (u, t) => { props0(); wallKeys(k01(T(10, 'taking'), ky + 0.2, t), k01(ky + 0.1, ky + 0.4, t)); }, S_('cops', { dofType: 'ws', xf: true }));
    fx(ky + 0.15, 'impact', () => P(0, 1.85, -3.95), 0.5);
    shot(tn, 'in', hold(tn, { tg: P(-0.05, 1.6, -3.0), w: 2.6, yaw: 2, elev: 2, fov: 38 }, [{ T: al - 0.1, f: 12, w: 2.2, tg: P(-0.25, 1.65, -3.2) }], { push: 0.002, type: 'fs' }), (u, t) => { props0(); wallPark(k01(al, al + 1.2, t));
      pl(OFF[1], P(-0.5, 0, -2.45), 0.5, 'shrug', [[0, 'sceptical'], [al, 'smug']], t, {}); }, S_('cops', { focusOn: OFF[1], dofType: 'fs' }));
    fx(al + 0.1, 'glow', () => P(0, 1.9, -3.95), 0.7); }
  // ================================================================ 11 arrested again; a jury found he carried out the hacks
  { const a = TB(11) - 0.05, ju = T(11, 'jury') - 0.1, fo = T(11, 'found'), ha = T(11, 'hacks');
    shot(a, 'in', hold(a, { tg: Q(-2.55, 1.75, -2.64), w: 1.9, yaw: 80, elev: 4, fov: 40 }, [{ T: T(11, 'again') - 0.1, f: 12, w: 1.45, tg: Q(-2.7, 1.85, -2.64) }], { push: 0.002, type: 'ws' }), (u, t) => { props0();
      pl(JUDGE, Q(0, 0.75, -4.6), 0, 'sit', [[0, 'focus']], t, { seat: 0.52, hr: [0.28, 1.2, 0.35] }); pl(TEEN, Q(-2.75, 0.3, -2.64), 1.45, 'idle', [[0, 'worried']], t, { hl: [-0.12, 0.95, 0.12], hr: [0.12, 0.95, 0.12] }); }, S_('court', { focusOn: TEEN, dofType: 'ws', xf: true }));
    shot(ju, 'in', hold(ju, { tg: Q(2.75, 1.3, -1.95), w: 2.1, yaw: -55, elev: 3, fov: 38 }, [{ T: fo - 0.1, f: 10, w: 1.6, tg: Q(2.7, 1.45, -1.95) }], { push: 0.002, type: 'ms' }), (u, t) => { props0();
      const zs = [-1.25, -1.95, -2.65]; JURY.forEach((j, i) => { if (i === 1 && t > fo - 0.3) pl(j, Q(2.6, 0, zs[i]), -Math.PI / 2, 'nod', [[0, 'focus'], [fo, 'angry']], t, {}); else pl(j, Q(2.6, 0, zs[i]), -Math.PI / 2, 'sit', [[0, 'focus'], [ha, i ? 'sceptical' : 'angry']], t, { seat: 0.5, hl: [-0.15, 0.75, 0.3], hr: [0.15, 0.75, 0.3] }); }); }, S_('court', { focusOn: JURY[1], dofType: 'ms' }));
    fx(fo + 0.05, 'impact', () => JURY[1].head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.35, 0.05)), 0.45); }
  // ================================================================ 12 the judge: a secure hospital, no release date. Callback: the TV goes off, the stick still glows
  { const a = TB(12) - 0.05, ho = T(12, 'hospital') - 0.1, po = T(12, 'Police') - 0.1, tv = T(12, 'tee', 1);
    shot(a, 'in', hold(a, { tg: Q(0, 2.05, -4.5), w: 1.5, yaw: 0, elev: 3, fov: 38 }, [{ T: T(12, 'secure') - 0.1, f: 10, w: 1.2 }], { push: 0.003, type: 'ms' }), (u, t) => { props0();
      pl(JUDGE, Q(0, 0.75, -4.6), 0, 'sit', [[0, 'focus'], [T(12, 'sent'), 'angry']], t, { seat: 0.52, hr: [0.34, 1.35 + 0.08 * Math.sin(t * 5), 0.4], hl: [-0.22, 1.0, 0.3] }); }, S_('court', { focusOn: JUDGE, dofType: 'ms' }));
    shot(ho, 'in', hold(ho, { tg: Q(-2.72, 1.95, -2.64), w: 1.15, yaw: 90, elev: 3, fov: 38 }, [{ T: T(12, 'release') - 0.1, f: 9, w: 0.95 }], { push: 0.003, type: 'cu' }), (u, t) => { props0();
      pl(TEEN, Q(-2.75, 0.3, -2.64), 1.5, 'slump', [[0, 'worried'], [T(12, 'no'), 'sad']], t, {}); }, S_('court', { focusOn: TEEN, dofType: 'cu' }));
    shot(po, 'in', hold(po, { tg: H(-2.05, 1.0, -1.85), w: 1.6, yaw: 52, elev: 4, fov: 38 }, [{ T: tv - 0.1, f: 12, w: 0.6, tg: H(-2.48, 0.94, -1.66) }], { push: 0.0025, type: 'ms' }), (u, t) => { props0(); ledOn(0.75 + 0.25 * Math.sin(t * 5));
      tvSwitchOff(k01(tv, tv + 0.35, t), (x, w, h) => welcome(x, w, h)); }, S_('hotel', { dofType: 'ms', xf: true }));
    fx(tv + 0.4, 'glow', () => LED.getWorldPosition(V(0, 0, 0)), 0.2); }
  // ================================================================ 13 question: would you have thought to take away the TV?
  { const a = TB(13) - 0.05, ta = T(13, 'take');
    shot(a, 'in', hold(a, { tg: H(-1.75, 1.3, -1.8), w: 1.8, yaw: 30, elev: 2, fov: 38 }, [{ T: ta - 0.1, f: 10, w: 1.35, tg: H(-1.55, 1.42, -1.7) }], { push: 0.003, type: 'ms' }), (u, t) => { props0(); tvQ(1);
      pl(OFF[0], H(-1.3, 0, -1.6), 0.6, 'point', [[0, 'sceptical'], [ta, 'smug']], t, { hr: [-0.5, 1.4, 0.35] }); }, S_('hotel', { focusOn: OFF[0], dofType: 'ms' }));
    fx(ta + 0.1, 'sparkle', () => H(...TVc).add(V(0.08, 0.12, 0.06)), 0.35); }
  // crossfade only where the place changes
  X.S.forEach((s, i) => { if (i > 0 && s.place !== X.S[i - 1].place) s.xf = true; else if (i > 0) s.xf = false; });
  // what goes into what (contact check)
  X.inside = [{ item: LAP, container: BAG }];
}
