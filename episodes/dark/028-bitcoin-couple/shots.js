// 028 bitcoin couple (Sluth), all 14 beats. Sets are Blender bakes: loft (nycloft), cops (copsroom, the federal cyber office),
// court (uscourt). Every event is keyed to words; every value is a pure function of t.
import * as BP from '../../../prototypes/ricks-look/ballpark1938.js';
import { wordsTrack } from '../../../prototypes/ricks-look/sticky.js';
import * as CR from '../../../prototypes/ricks-look/crime2020.js';
import * as CY from '../../../prototypes/ricks-look/crypto2022.js';
import { gavel } from '../../../prototypes/ricks-look/props.js';
import { loadBakedSet } from '../../../prototypes/blender-sets/bakedset.js';
export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, hold, makeSticky, fx, cam, DUR, at } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  // ---------------------------------------------------------------- sets
  const LIGHT = (o = {}) => { const l = JSON.parse(JSON.stringify(BP.LIGHT_UMP)); return { ...l, head: [1, 0.97, 0.92], ...o }; };
  const load = async (name, dir, sun, fog, light) => { const G = await loadBakedSet(THREE, dir); Object.assign(G.userData, { indoor: true, noClouds: true, noSky: true, baked: true, marks: {}, skipTone: [G], sunDir: sun.normalize(), fog, light: LIGHT(light) }); G.userData.light.env.fog = fog; X.addSet(name, G); return G; };
  const LOFT = await load('loft', '../../../prototypes/blender-sets/sets/nycloft/', V(-1.2, 4.6, 4.2), ['#14204a', 60, 200], { head: [1, 0.95, 0.9] });
  const COPS = await load('cops', '../../../prototypes/blender-sets/sets/copsroom/', V(1.2, 5.2, 4.4), ['#1a2a55', 60, 200], { head: [1, 0.99, 0.97] });
  const COURT = await load('court', '../../../prototypes/blender-sets/sets/uscourt/', V(-1.4, 5.4, 4.6), ['#2a2230', 60, 200], { head: [1, 0.98, 0.93] });
  // the baked gaming chair stands between the camera and the desk monitor in every monitor shot: take its triangles out of the bake
  const cutBox = (G, a, b) => { G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(), v = V(0, 0, 0); let n = 0;
    G.traverse(m => { if (!m.isMesh || !m.geometry.index) return; const M = inv.clone().multiply(m.matrixWorld), pos = m.geometry.attributes.position, idx = m.geometry.index, keep = [];
      const inB = (i) => { v.fromBufferAttribute(pos, i).applyMatrix4(M); return v.x > a.x && v.x < b.x && v.y > a.y && v.y < b.y && v.z > a.z && v.z < b.z; };
      for (let i = 0; i < idx.count; i += 3) { const i0 = idx.getX(i), i1 = idx.getX(i + 1), i2 = idx.getX(i + 2); if (inB(i0) && inB(i1) && inB(i2)) { n++; continue; } keep.push(i0, i1, i2); }
      m.geometry.setIndex(keep); }); return n; };
  console.error('chair tris cut', cutBox(LOFT, V(-1.62, 0.004, -2.72), V(-0.78, 1.7, -1.78)));
  LOFT.userData.sky = '#0d1a4a'; COPS.userData.sky = '#9fb0d8'; COURT.userData.sky = '#a8b4d8';
  const Lf = (x, y, z) => wp(LOFT, V(x, y, z)), P = (x, y, z) => wp(COPS, V(x, y, z)), Q = (x, y, z) => wp(COURT, V(x, y, z));
  // ---------------------------------------------------------------- live screens
  const ink = '#17121c', BLUE = '#0f2453', NAVY = '#0b1838';
  const plate = (G, at, w, h, ry = 0, px = 1024) => { const s = CR.screenTex(THREE, px, Math.round(px * h / w)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: s.t, toneMapped: false })); m.position.set(...at); m.rotation.y = ry; m.userData.noInk = m.userData.noCheck = true; G.add(m); let last = null; return { m, s, draw(key, fn) { if (key === last) return; last = key; fn(s.x, s.c.width, s.c.height); s.t.needsUpdate = true; } }; };
  const MON = plate(LOFT, [-1.45, 1.22, -3.33], 0.86, 0.48, 0, 1024);                 // the big desk monitor
  const WALL = plate(COPS, [0, 1.89, -4.03], 3.33, 1.27, 0, 2048);                    // the cyber office video wall
  const EV = plate(COURT, [2.94 - 0.43 * 0.012, 1.55, -1.52 + 0.9 * 0.012], 1.0, 0.58, Math.atan2(-0.43, 0.9), 1024);   // court evidence screen
  const font = (x, s, c = '#fff') => { x.font = `800 ${s}px Poppins`; x.fillStyle = c; };
  const txt = (x, s, c, str, X0, Y0, al = 'center') => { font(x, s, c); x.textAlign = al; x.fillText(str, X0, Y0); };
  const R5 = (v, n = 20) => Math.round(v * n) / n;
  // --- monitor pages (1024 x 572) ---
  const monBalance = (k, lockK, hover = 0) => MON.draw('bal' + R5(k) + R5(lockK) + R5(hover), (x, w, h) => { x.fillStyle = NAVY; x.fillRect(0, 0, w, h);
    txt(x, 40, '#9fc0ff', 'WALLET BALANCE', w / 2, 74); CY.drawCoin(x, w * 0.2, h * 0.43, 86); txt(x, 118, '#3ee07a', '$4.5 BILLION', w * 0.6, h * 0.5);
    const bx = w * 0.27, by = h * 0.66, bw = w * 0.46, bh = 110; x.fillStyle = hover > 0 ? '#5a6a8a' : '#3a4a6a'; x.beginPath(); x.roundRect(bx, by, bw, bh, 22); x.fill(); txt(x, 70, '#c9d6ff', 'SPEND', w / 2, by + 80);
    if (lockK > 0) { x.globalAlpha = clamp(lockK * 2); x.fillStyle = 'rgba(255,40,40,.25)'; x.beginPath(); x.roundRect(bx, by, bw, bh, 22); x.fill(); CY.drawLock(x, bx + bw - 60, by + 52, 60); x.globalAlpha = 1; CY.drawStamp(x, w / 2, h * 0.47, 92, "CAN'T SPEND", lockK); } });
  const monTrace = (k, pol) => MON.draw('tr' + R5(k) + R5(pol), (x, w, h) => { x.fillStyle = NAVY; x.fillRect(0, 0, w, h); CY.drawCoin(x, w * 0.16, h * 0.48, 80, { lit: true });
    const hx = w * 0.8, hy = h * 0.52; x.strokeStyle = '#ff4a3a'; x.lineWidth = 12; x.setLineDash([26, 18]); x.beginPath(); x.moveTo(w * 0.25, h * 0.48); x.lineTo(lerp(w * 0.25, hx - 110, k), lerp(h * 0.48, hy, k)); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#f3e6c8'; x.beginPath(); x.moveTo(hx - 100, hy - 10); x.lineTo(hx, hy - 110); x.lineTo(hx + 100, hy - 10); x.fill(); x.fillRect(hx - 80, hy - 10, 160, 130); x.fillStyle = '#d0342c'; x.fillRect(hx - 25, hy + 40, 50, 80);
    txt(x, 48, '#fff', 'HIS DOOR', hx, h * 0.93); if (pol > 0) { const a = Math.sin(pol * 30) > 0; x.fillStyle = a ? '#ff2a2a' : '#2a6aff'; x.beginPath(); x.arc(hx + 130, hy - 120, 34, 0, 7); x.fill(); txt(x, 54, '#ffd23a', 'POLICE', w * 0.5, 90); } });
  const monBlocks = (sc, lit, fv) => MON.draw('bl' + R5(sc, 30) + R5(lit) + R5(fv), (x, w, h) => { x.fillStyle = NAVY; x.fillRect(0, 0, w, h); txt(x, 44, '#9fc0ff', 'PUBLIC RECORD', w / 2, 62);
    CY.drawBlocks(x, 40, 100, w - 80, 230, { n: 4, scroll: sc, lit: lit > 0 ? 2 : -1 });
    if (lit > 0) { const bwid = (w - 80) / (4 + 3 * 0.35), cx = 40 + (2 - sc % 1) * bwid * 1.35 + bwid * 0.5; x.strokeStyle = '#ff4a3a'; x.lineWidth = 10; x.beginPath(); x.moveTo(cx, 300); x.lineTo(cx, lerp(300, 420, lit)); x.stroke();
      x.globalAlpha = clamp(lit * 3 - 2); x.fillStyle = '#3a1622'; x.beginPath(); x.roundRect(cx - 190, 420, 380, 96, 18); x.fill(); txt(x, 54, '#ff6a5a', 'HIS WALLET', cx, 488); x.globalAlpha = 1; }
    CY.drawStamp(x, w / 2, h * 0.42, 110, 'FOREVER', fv, '#ffd23a', -0.08); });
  const monSplit = (k) => MON.draw('sp' + R5(k, 30), (x, w, h) => { x.fillStyle = NAVY; x.fillRect(0, 0, w, h); txt(x, 42, '#9fc0ff', 'TINY PIECES', w / 2, 58);
    if (k < 0.15) CY.drawCoin(x, w * 0.18, h * 0.55, 100);
    for (let i = 0; i < 12; i++) { const c = i % 4, r = Math.floor(i / 4), tx = w * (0.46 + c * 0.145), ty = h * (0.28 + r * 0.26), u = clamp((k - 0.1 - i * 0.04) / 0.35);
      x.fillStyle = '#1d3a7a'; x.beginPath(); x.roundRect(tx - 62, ty - 52, 124, 104, 14); x.fill(); x.fillStyle = '#9fc0ff'; x.beginPath(); x.arc(tx, ty - 12, 20, 0, 7); x.fill(); x.fillRect(tx - 28, ty + 10, 56, 22);
      if (k >= 0.1) CY.drawCoin(x, lerp(w * 0.18, tx + 40, u), lerp(h * 0.55, ty + 30, u) - Math.sin(u * Math.PI) * 60, u >= 1 ? 22 : 30); }
    txt(x, 40, '#ffd23a', 'FAKE ACCOUNTS', w * 0.68, h * 0.97); });
  const monMarket = (k) => MON.draw('mk' + R5(k, 30), (x, w, h) => { x.fillStyle = '#0c0c10'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1030'; x.fillRect(0, 0, w, 96); txt(x, 56, '#c86aff', 'DARK WEB MARKET', w / 2, 68);
    for (let i = 0; i < 6; i++) { const c = i % 3, r = Math.floor(i / 3), tx = 70 + c * 300, ty = 130 + r * 210; x.fillStyle = '#1c1c26'; x.beginPath(); x.roundRect(tx, ty, 270, 180, 16); x.fill(); x.fillStyle = ['#ff6a5a', '#7fe0a0', '#ffd23a'][(i * 2) % 3]; x.fillRect(tx + 20, ty + 20, 90, 90);
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(tx + 125, ty + 30, 120, 18); x.fillRect(tx + 125, ty + 62, 90, 18); CY.drawCoin(x, tx + 60, ty + 150, 20); }
    const u = clamp(k * 1.3); CY.drawCoin(x, lerp(-40, w * 0.5, u), h * 0.55, 60); });
  const monATM = (k) => MON.draw('atm' + R5(k, 30), (x, w, h) => { x.fillStyle = NAVY; x.fillRect(0, 0, w, h); CY.drawATM(x, w * 0.3, h * 0.55, 400, clamp(k * 1.4)); txt(x, 64, '#ffd23a', 'BITCOIN', w * 0.7, h * 0.42); txt(x, 64, '#ffd23a', 'CASH MACHINE', w * 0.7, h * 0.56);
    txt(x, 52, '#3ee07a', '$$$', w * 0.7, h * 0.74); });
  const monChart = (k, val) => MON.draw('ch' + R5(k, 40), (x, w, h) => { x.fillStyle = NAVY; x.fillRect(0, 0, w, h); txt(x, 42, '#9fc0ff', 'BITCOIN PRICE', w / 2, 58); CY.drawChart(x, 60, 90, w - 120, 330, k); txt(x, 92, '#3ee07a', CY.money(val), w / 2, h * 0.93); });
  const monCount = (val, k) => MON.draw('ct' + Math.round(val / 1e7) + R5(k), (x, w, h) => { x.fillStyle = NAVY; x.fillRect(0, 0, w, h); txt(x, 44, '#9fc0ff', 'THE STASH', w / 2, 90); CY.drawCoin(x, w / 2, h * 0.36, 64);
    txt(x, 108, '#3ee07a', CY.money(val), w / 2, h * 0.7); if (k > 0) CY.drawStamp(x, w / 2, h * 0.88, 60, '$4.5 BILLION', k, '#ffd23a', 0); });
  // --- hack laptop ---
  const LAP = X.addProp(CY.laptop(THREE, { px: 1024 }));
  const lapHack = (k, hk) => LAP.userData.draw((x, w, h) => { x.fillStyle = '#0c1424'; x.fillRect(0, 0, w, h); const n = Math.round(119754 * k);
    x.fillStyle = '#1d3a7a'; x.beginPath(); x.roundRect(40, 120, 300, 300, 26); x.fill(); txt(x, 46, '#fff', 'EXCHANGE', 190, 180); CY.drawCoin(x, 190, 290, 70); txt(x, 40, '#9fc0ff', (119754 - n).toLocaleString('en-US'), 190, 400);
    x.fillStyle = '#3a1622'; x.beginPath(); x.roundRect(w - 340, 120, 300, 300, 26); x.fill(); txt(x, 46, '#fff', 'HIS WALLET', w - 190, 180); CY.drawCoin(x, w - 190, 290, 70, { lit: true });
    for (let i = 0; i < 4; i++) { const u = (k * 9 + i / 4) % 1; if (k > 0 && k < 1) CY.drawCoin(x, lerp(340, w - 340, u), 270 - Math.sin(u * Math.PI) * 60, 26); }
    txt(x, 80, '#3ee07a', n.toLocaleString('en-US') + ' BTC', w / 2, h - 90); if (hk > 0) txt(x, 64, Math.sin(hk * 25) > 0 ? '#ff3b30' : '#ffd23a', 'HACKED', w / 2, 80); }, 'hk' + Math.round(k * 120) + R5(hk));
  const lapIdle = () => LAP.userData.draw((x, w, h) => { x.fillStyle = '#0c1424'; x.fillRect(0, 0, w, h); CY.drawCoin(x, w / 2, h * 0.45, 120, { lit: true }); txt(x, 80, '#3ee07a', '119,754 BTC', w / 2, h * 0.88); }, 'idle');
  // --- cops video wall (2048 x 781) ---
  const WD = (key, fn) => WALL.draw(key, fn);
  const NODES = [...Array(60)].map((_, i) => { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 17.3) * 12345.6; return [0.05 + 0.9 * (a - Math.floor(a)), 0.12 + 0.8 * (b - Math.floor(b))]; });
  const wallWeb = (t) => WD('web' + Math.floor(t * 6), (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); const n = Math.floor(t * 6);
    x.lineWidth = 5; NODES.forEach(([a, b], i) => { const j = (i * 7 + 3) % NODES.length, k2 = (i * 13 + n) % NODES.length; x.strokeStyle = i % 5 === n % 5 ? '#ff5a4a' : 'rgba(127,200,255,.55)'; x.beginPath(); x.moveTo(a * w, b * h); x.lineTo(NODES[j][0] * w, NODES[j][1] * h); x.lineTo(NODES[k2][0] * w, NODES[k2][1] * h); x.stroke(); });
    NODES.forEach(([a, b], i) => CY.drawCoin(x, a * w, b * h, i % 9 ? 16 : 28)); x.fillStyle = 'rgba(11,24,56,.85)'; x.fillRect(w * 0.3, h * 0.04, w * 0.4, 110); txt(x, 70, '#ffd23a', 'WHERE IS IT?', w / 2, h * 0.04 + 82); });
  const wallKeys = (k) => WD('keys' + R5(k), (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); CY.drawCoin(x, w * 0.22, h * 0.48, 200); CY.drawLock(x, w * 0.22 + 150, h * 0.48 + 120, 130);
    const kx = lerp(w * 0.62, w * 0.36, ease(0.2, 0.9, k)); CY.drawKey(x, kx, h * 0.5, 300); txt(x, 96, '#fff', 'SECRET KEY', w * 0.72, h * 0.36); txt(x, 80, '#ffd23a', '= PASSWORD', w * 0.72, h * 0.6); });
  const FILES = ['photos', 'notes', 'music', 'KEYS.txt', 'work', 'taxes'];
  const wallCloud = (hl, open) => WD('cl' + R5(hl) + R5(open), (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); x.fillStyle = '#e8eef6'; x.beginPath(); x.roundRect(w * 0.1, 40, w * 0.8, h - 80, 30); x.fill(); x.fillStyle = '#3a8af0'; x.fillRect(w * 0.1, 40, w * 0.8, 100);
    txt(x, 64, '#fff', '\u2601 ONLINE STORAGE', w / 2, 112);
    FILES.forEach((f, i) => { const fx0 = w * (0.2 + i * 0.12), on = f === 'KEYS.txt' && hl > 0; x.save(); if (on) { x.translate(fx0, h * 0.5); x.scale(1 + 0.25 * hl, 1 + 0.25 * hl); x.translate(-fx0, -h * 0.5); }
      CY.drawFile(x, fx0, h * 0.48, 170, f, { hl: on, col: on ? '#ffe9a0' : '#c9d6ea' }); x.restore(); });
    font(x, 44, ink); x.textAlign = 'center'; FILES.forEach((f, i) => { x.fillStyle = f === 'KEYS.txt' && hl > 0 ? '#c41a1a' : '#33415c'; x.fillText(f, w * (0.2 + i * 0.12), h * 0.8); });
    if (open > 0) { const a = clamp(open * 2); x.globalAlpha = a; x.fillStyle = '#0c1424'; x.beginPath(); x.roundRect(w * 0.2, 90, w * 0.6, h - 140, 24); x.fill(); txt(x, 62, '#ffd23a', 'KEYS.txt', w / 2, 170);
      font(x, 46, '#7fe0a0'); x.textAlign = 'left'; ['KEY 1: 5Kb8kLf9zgWQnogidDA76Mz', 'KEY 2: L1aW4aubDFB7yfras2S1mN3', 'KEY 3: KwdMAjGmerYanjeui5SHS7J', 'KEY 4: 5HueCGU8rMjxEXxiPuD5BDk'].forEach((s, i) => { if (open * 5 > i + 1) x.fillText(s, w * 0.25, 260 + i * 80); });
      if (open > 0.9) txt(x, 78, '#3ee07a', '\u{1F513} UNLOCKED', w / 2, h - 90); x.globalAlpha = 1; } });
  const wallPaint = (k) => WD('pt' + R5(k), (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); const pw = h * 0.62, ph = h * 0.8, px = w / 2 - pw / 2, py = h * 0.1; x.fillStyle = '#e2a62a'; x.fillRect(px - 26, py - 26, pw + 52, ph + 52);
    x.save(); x.translate(px, py); CY.drawPortrait(x, pw, ph); x.restore(); txt(x, 70, '#fff', 'WANTED', w * 0.17, h * 0.5); txt(x, 70, '#fff', 'WANTED', w * 0.83, h * 0.5); CY.drawStamp(x, w / 2, h * 0.5, 170, 'STOLEN', k); });
  const wallSeized = (k, val) => WD('sz' + R5(k) + Math.round(val / 2e7), (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) CY.drawCoin(x, w * (0.08 + (i % 11) * 0.084), h * (0.62 + Math.floor(i / 11) * 0.2), 64);
    txt(x, 170, '#3ee07a', CY.money(val), w / 2, h * 0.3); CY.drawStamp(x, w / 2, h * 0.62, 190, 'SEIZED', k); });
  const wallQ = () => WD('q', (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); CY.drawCoin(x, w * 0.22, h * 0.5, 230); txt(x, 120, '#fff', 'GIVE IT BACK?', w * 0.64, h * 0.42);
    for (const [i, s, c] of [[0, 'YES', '#2fae5a'], [1, 'NO', '#d0342c']]) { const bx = w * (0.47 + i * 0.2); x.fillStyle = c; x.beginPath(); x.roundRect(bx, h * 0.55, w * 0.15, 150, 30); x.fill(); txt(x, 100, '#fff', s, bx + w * 0.075, h * 0.55 + 112); } });
  const evSent = (k1, k2) => EV.draw('ev' + R5(k1) + R5(k2), (x, w, h) => { x.fillStyle = NAVY; x.fillRect(0, 0, w, h); txt(x, 50, '#9fc0ff', 'SENTENCE', w / 2, 80);
    if (k1 > 0) { x.globalAlpha = clamp(k1 * 2); txt(x, 52, '#fff', 'ILYA', w / 2, 170); txt(x, 120, '#ffd23a', '5 YEARS', w / 2, 290); x.globalAlpha = 1; }
    if (k2 > 0) { x.globalAlpha = clamp(k2 * 2); txt(x, 52, '#fff', 'HEATHER', w / 2, 390); txt(x, 110, '#ff8a5a', '18 MONTHS', w / 2, 500); x.globalAlpha = 1; } });
  // ---------------------------------------------------------------- cast and props
  const mk = (s) => X.addCast(makeSticky(THREE, s));
  const ILYA = mk({ seed: 91, costume: { base: '#8d939e', collar: '#6f7580', trousers: '#2a3350', belt: '#2a3350', buckle: '#2a3350' }, sleeve: '#8d939e', legC: '#2a3350', hat: 'none', hair: '#22160f', hairStyle: 'side', glasses: true, stubble: true });
  const HEA = mk({ seed: 92, costume: { base: '#ffd23a', coat: '#e8337a', trousers: '#1f2a44' }, sleeve: '#e8337a', legC: '#1f2a44', hat: 'none', hair: '#d0461f', hairStyle: 'bun' });
  const AG = mk({ seed: 93, costume: { base: '#f2efe8', coat: '#1f2c52', cravat: '#c62d2f', trousers: '#1f2c52' }, sleeve: '#1f2c52', legC: '#1f2c52', hat: 'none', hair: '#3a2416', hairStyle: 'bob' });
  const AG2 = mk({ seed: 94, costume: { base: '#e8eef6', coat: '#26304a', cravat: '#26304a', trousers: '#26304a' }, sleeve: '#26304a', legC: '#26304a', hat: 'none', hair: '#1a1214', hairStyle: 'side' });
  const TECH = mk({ seed: 95, costume: { base: '#5a8a4a', collar: '#f2efe8', trousers: '#3a3a44' }, sleeve: '#5a8a4a', legC: '#3a3a44', hat: 'none', hair: '#c8a060', hairStyle: 'bowl', glasses: true });
  const JUDGE = mk({ seed: 96, costume: { base: '#1e1a22', coat: '#1e1a22', cravat: '#f2efe8', trousers: '#1e1a22' }, sleeve: '#1e1a22', hat: 'none', hair: '#e8e4dc', hairStyle: 'side', glasses: true });
  const W = X.TL.beats.flatMap(b => b.words); ILYA.setTalk(wordsTrack(W, 'ilya')); HEA.setTalk(wordsTrack(W, 'heather')); AG.setTalk(wordsTrack(W, 'agent'));
  const prop = (o) => X.addProp(o);
  const GAV = prop(gavel(THREE)), PAINT = prop(CY.painting(THREE, { w: 0.4 })), POT = prop(CY.bigPot(THREE, { h: 0.72, r: 0.26 })), HEAP = prop(CY.coinHeap(THREE, { n: 30, r: 0.15, seed: 7 })), TROW = prop(CY.trowel(THREE));
  const DROP = [0, 1, 2].map(() => prop(CY.goldCoin(THREE, { r: 0.028 }))), CASH = [0, 1, 2].map(() => prop(CR.cash(THREE)));
  const CHAIN = CY.goldChain(THREE); CY.wearChain(HEA, CHAIN); CHAIN.visible = false;
  // ---------------------------------------------------------------- helpers
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
  const S_ = (place, o = {}) => ({ place, noFit: true, ...o }), k01 = (a, b, t) => clamp((t - a) / (b - a));
  const T = (b, w, n) => WT(b, w, n);
  const props0 = () => { CHAIN.visible = false; };
  const IX = -0.3, IZ = -2.35;                      // Ilya's spot beside the desk monitor
  const ilyaDesk = (t, ex, pose = 'idle', o = {}) => pl(ILYA, Lf(o.x ?? IX, 0, o.z ?? IZ), o.ry ?? -0.35, pose, ex, t, o.h || {});
  const sofa = (c, x, t, ex, o = {}) => pl(c, Lf(x, 0, -1.62), 0, 'sit', ex, t, { seat: 0.46, ...o });
  const lapOnLap = () => { LAP.visible = true; LAP.position.copy(Lf(0.75, 0.6, -1.2)); LAP.rotation.set(0, Math.PI, 0); };
  const inHand = (m, c, s, off = [0, 0, 0], rot = [0, 0, 0], sc = 1) => { m.visible = true; m.position.copy(c.handWorld(s, V(0, 0, 0))).add(V(...off)); m.rotation.set(...rot); m.scale.setScalar(sc); };
  const cashFan = (c) => { CASH.forEach((m, i) => { inHand(m, c, 'r', [0, 0.02 + i * 0.02, 0.02], [Math.PI / 2 - 0.3, 0, 0.5 + i * 0.35 - 0.35]); }); };

  // ================================================================ 0 hook: billions on the screen, and he can't spend any of it
  { const a = 0, bi = T(0, 'billions'), sp = T(0, 'spend');
    shot(a, 'in', hold(a, { tg: Lf(-0.95, 1.38, -2.8), w: 1.9, yaw: 20, elev: 5, fov: 38 }, [{ T: bi - 0.1, f: 10, w: 1.6, tg: Lf(-1.0, 1.34, -2.85) }, { T: sp - 0.1, f: 8, w: 1.75, tg: Lf(-0.92, 1.38, -2.8) }], { push: 0.002, type: 'ms' }), (u, t) => { props0();
      monBalance(1, k01(sp - 0.1, sp + 0.25, t)); ilyaDesk(t, [[0, 'worried'], [sp, 'angry']], t < sp - 0.1 ? 'head' : 'shrug'); }, S_('loft', { focusOn: ILYA, dofType: 'ms' }));
    fx(sp + 0.05, 'impact', () => Lf(-1.45, 1.22, -3.25), 0.45); }
  // ================================================================ 1 every coin leads the police to his door
  { const a = TB(1) - 0.05, po = T(1, 'police') - 0.16;
    shot(a, 'in', hold(a, { tg: Lf(-1.45, 1.22, -3.33), w: 0.98, yaw: 0, elev: 0, fov: 36 }, [{ T: T(1, 'coin') - 0.1, f: 10, w: 0.85 }], { push: 0.0022, type: 'cu' }), (u, t) => { props0(); monTrace(k01(T(1, 'coin'), po + 0.3, t), 0); }, S_('loft', { dofType: 'ws' }));
    shot(po, 'in', hold(po, { tg: Lf(0.2, 1.3, -1.5), w: 2.7, yaw: -14, elev: 6, fov: 40 }, [{ T: T(1, 'door') - 0.1, f: 12, w: 1.9, tg: Lf(-0.4, 1.4, -1.1) }], { push: 0.002, type: 'ws' }), (u, t) => { props0(); monTrace(1, t - po);
      const k = k01(po + 0.2, po + 1.2, t); if (k < 1) X.walkTo(ILYA, Lf(-0.7, 0, -2.3), Lf(-0.7, 0, -1.0), k, 0, 1, 1.3, 'idle', E('worried'), t); else pl(ILYA, Lf(-0.7, 0, -1.0), 1.3, 'idle', [[0, 'worried']], t, { still: true }); }, S_('loft', { focusOn: ILYA, dofType: 'ws' }));
  }
  // ================================================================ 2 2016: he breaks into the exchange and walks off with 119,754 bitcoin
  { const a = TB(2) - 0.05, hk = T(2, 'hacker'), ex = T(2, 'exchange') - 0.15, wk = T(2, 'walked'), th = T(2, 'bitcoin', 2);
    shot(a, 'in', hold(a, { tg: Lf(0.75, 1.1, -1.4), w: 2.0, yaw: 6, elev: 10, fov: 40 }, [{ T: hk - 0.1, f: 12, w: 1.5, tg: Lf(0.75, 1.15, -1.5) }], { push: 0.002, type: 'ws' }), (u, t) => { props0(); lapOnLap(); lapHack(0, 0);
      sofa(ILYA, 0.75, t, [[0, 'focus'], [hk, 'smug']], { hl: [-0.15 + 0.02 * Math.sin(t * 19), 0.72, 0.4], hr: [0.15 + 0.02 * Math.sin(t * 23 + 1), 0.72, 0.4] }); }, S_('loft', { focusOn: ILYA, dofSeq: [[0, 'ws'], [hk, 'ms']] }));
    // his view of the laptop (he is behind the lens)
    shot(ex, 'in', hold(ex, { tg: Lf(0.72, 0.66, -1.03), w: 0.45, yaw: 180, elev: 40, fov: 44 }, [], { push: 0.0025, type: 'insert' }), (u, t) => { props0(); lapOnLap(); lapHack(ease(wk, th + 0.2, t), k01(T(2, 'Bitfinex') - 0.2, T(2, 'Bitfinex') + 0.6, t)); }, S_('loft', { dofType: 'cu' }));
    fx(wk, 'sparkle', () => Lf(0.75, 0.8, -1.0), 0.35); fx(th, 'glow', () => Lf(0.75, 0.72, -1.0), 0.5); }
  // ================================================================ 3 years later he admitted it: Ilya, a tech guy in New York. "I'm rich!"
  { const a = TB(3) - 0.05, il = T(3, 'Ilya') - 0.1, im = T(3, "I'm") - 0.4;
    shot(a, 'in', hold(a, { tg: Lf(0.55, 1.3, -1.8), w: 2.8, yaw: -4, elev: 4, fov: 40 }, [{ T: il, f: 14, w: 1.6, tg: Lf(0.75, 1.2, -1.6) }], { push: 0.0015, type: 'ws' }), (u, t) => { props0(); lapOnLap(); lapIdle();
      sofa(ILYA, 0.75, t, [[0, 'smug'], [il, 'grin']], { hl: [-0.15, 0.72, 0.4], hr: [0.15, 0.72, 0.4] }); }, S_('loft', { focusOn: ILYA, dofSeq: [[0, 'ws'], [il, 'ms']] }));
    shot(im, 'in', hold(im, { tg: Lf(0.75, 1.3, -1.6), w: 1.45, yaw: 3, elev: 3, fov: 38 }, [], { push: 0.003, type: 'ms' }), (u, t) => { props0(); LAP.visible = true; LAP.position.copy(Lf(0.75, 0.42, -0.85)); LAP.rotation.set(0, Math.PI, 0); lapIdle();
      const b = Math.abs(Math.sin(t * 9)); sofa(ILYA, 0.75, t, [[0, 'grin']], { hl: [-0.55, 1.95 + b * 0.06, 0.12], hr: [0.55, 2.0 - b * 0.06, 0.12] }); ILYA.body.position.y += b * 0.04; ILYA.root.updateMatrixWorld(true); }, S_('loft', { focusOn: ILYA, dofType: 'ms' }));
    fx(im + 0.1, 'sparkle', () => ILYA.head.getWorldPosition(V(0, 0, 0)).add(V(0.4, 0.25, 0.1)), 0.5); fx(T(3, 'rich'), 'sparkle', () => ILYA.head.getWorldPosition(V(0, 0, 0)).add(V(-0.42, 0.2, 0.1)), 0.45); }
  // ================================================================ 4 the problem: a public record of every coin, forever
  { const a = TB(4) - 0.05, pu = T(4, 'public') - 0.15, fo = T(4, 'forever');
    shot(a, 'in', hold(a, { tg: Lf(-0.85, 1.4, -2.7), w: 1.85, yaw: 18, elev: 4, fov: 38 }, [{ T: T(4, 'problem') - 0.1, f: 10, w: 1.45, tg: Lf(-0.65, 1.45, -2.55) }], { push: 0.0025, type: 'ms' }), (u, t) => { props0(); monBlocks(t * 0.3, 0, 0); ilyaDesk(t, [[0, 'smug'], [T(4, 'problem'), 'worried']], 'chin'); }, S_('loft', { focusOn: ILYA, dofType: 'ms' }));
    shot(pu, 'in', hold(pu, { tg: Lf(-1.45, 1.22, -3.33), w: 0.98, yaw: 0, elev: 0, fov: 36 }, [{ T: fo - 0.1, f: 10, w: 0.86 }], { push: 0.002, type: 'cu' }), (u, t) => { props0(); monBlocks(Math.min(t, T(4, 'coin')) * 0.5 - pu * 0.5, k01(T(4, 'every'), T(4, 'coin') + 0.3, t), k01(fo - 0.05, fo + 0.25, t)); }, S_('loft', { dofType: 'ws' }));
    fx(fo + 0.05, 'impact', () => Lf(-1.45, 1.25, -3.25), 0.4); }
  // ================================================================ 5 tiny pieces: fake accounts, a dark web market, bitcoin cash machines
  { const a = TB(5) - 0.05, ti = T(5, 'tiny') - 0.1, fa = T(5, 'fake') - 0.15, dk = T(5, 'dark') - 0.1, bc = T(5, 'bitcoin') - 0.15;
    shot(a, 'in', hold(a, { tg: Lf(-0.9, 1.38, -2.8), w: 1.9, yaw: 20, elev: 5, fov: 38 }, [{ T: ti, f: 10, w: 1.55, tg: Lf(-1.05, 1.32, -2.9) }], { push: 0.002, type: 'ms' }), (u, t) => { props0(); monSplit(k01(ti, fa + 0.4, t)); ilyaDesk(t, [[0, 'focus'], [ti, 'smug']], 'idle', { h: { hl: [-0.5, 1.4, 0.4] } }); }, S_('loft', { focusOn: ILYA, dofType: 'ms' }));
    shot(fa, 'in', hold(fa, { tg: Lf(-1.45, 1.22, -3.33), w: 0.98, yaw: 0, elev: 0, fov: 36 }, [{ T: dk, f: 10, w: 0.88 }], { push: 0.002, type: 'cu' }), (u, t) => { props0(); if (t < dk) monSplit(1); else monMarket(k01(dk, bc, t)); }, S_('loft', { dofType: 'ws' }));
    shot(bc, 'in', hold(bc, { tg: Lf(-0.65, 1.35, -2.6), w: 1.55, yaw: 18, elev: 4, fov: 38 }, [{ T: T(5, 'cash') - 0.1, f: 10, w: 1.2, tg: Lf(-0.45, 1.4, -2.45) }], { push: 0.0025, type: 'ms' }), (u, t) => { props0(); monATM(k01(bc, bc + 1.2, t));
      ilyaDesk(t, [[0, 'happy'], [T(5, 'cash'), 'grin']], 'idle', { h: { hr: [0.3, 1.32, 0.42], hl: [-0.28, 1.0, 0.1] } }); cashFan(ILYA); }, S_('loft', { focusOn: ILYA, dofType: 'ms' }));
    fx(fa + 0.3, 'sparkle', () => Lf(-1.3, 1.3, -3.25), 0.3); fx(T(5, 'cash') + 0.1, 'sparkle', () => ILYA.handWorld('r', V(0, 0, 0)).add(V(0, 0.15, 0.05)), 0.45); }
  // ================================================================ 6 his wife helped; she rapped as Razzlekhan, "Shake it!"; gold coins buried
  { const a = TB(6) - 0.05, hp = T(6, 'helped') - 0.1, on = T(6, 'Online') - 0.1, sh = T(6, 'Shake') - 0.12, an = T(6, 'And') - 0.05, go = T(6, 'gold'), bu = T(6, 'buried');
    shot(a, 'in', hold(a, { tg: Lf(0.6, 1.3, -0.8), w: 2.6, yaw: -6, elev: 4, fov: 40 }, [{ T: hp, f: 12, w: 2.0, tg: Lf(0.2, 1.4, -0.6) }], { push: 0.002, type: 'ws' }), (u, t) => { props0();
      pl(ILYA, Lf(-0.55, 0, -0.45), 0.35, 'idle', [[0, 'happy']], t, { hr: [0.3, 1.32, 0.42], hl: [-0.28, 1.0, 0.1] }); cashFan(ILYA);
      const k = k01(a + 0.1, hp, t); if (k < 1) X.walkTo(HEA, Lf(2.45, 0, -0.4), Lf(0.5, 0, -0.4), k, 0, 1, -0.35, 'idle', E('happy'), t); else pl(HEA, Lf(0.5, 0, -0.45), -0.35, at(t, hp + 0.1) ? 'point' : 'idle', [[0, 'happy'], [hp, 'grin']], t, {}); }, S_('loft', { focusOn: HEA, dofType: 'ws' }));
    shot(on, 'in', hold(on, { tg: Lf(-2.3, 1.45, -1.7), w: 1.6, yaw: 4, elev: 3, fov: 38 }, [{ T: sh, f: 9, w: 1.05, tg: Lf(-2.3, 1.55, -1.7) }], { push: 0.0025, type: 'ms' }), (u, t) => { props0(); CHAIN.visible = true;
      const s1 = Math.sin(t * 8.5), s2 = Math.sin(t * 8.5 + 1.6); pl(HEA, Lf(-2.38, 0, -1.72), 0, 'idle', [[0, 'smug'], [sh, 'grin']], t, { hr: [0.32 + 0.06 * s1, 1.42 + 0.1 * s2, 0.4], hl: [-0.36, 1.2 + 0.08 * s1, 0.3] });
      HEA.body.rotation.z = 0.05 * s2; HEA.body.position.y = 0.02 * Math.abs(s1); HEA.root.updateMatrixWorld(true); }, S_('loft', { focusOn: HEA, dofType: 'ms' }));
    // the gold coins go into the big planter, then she buries them
    const PX = 2.45, PZ = -0.68;
    shot(an, 'in', hold(an, { tg: Lf(2.3, 1.2, -0.95), w: 1.55, yaw: -10, elev: 8, fov: 38 }, [{ T: go - 0.1, f: 10, w: 1.2, tg: Lf(2.35, 1.1, -0.85) }], { push: 0.0025, type: 'ms' }), (u, t) => { props0();
      POT.visible = true; POT.position.copy(Lf(PX, 0, PZ)); POT.rotation.set(0, 0, 0); const soil = POT.userData.soilY, kb = ease(bu - 0.1, bu + 0.4, t);
      HEAP.visible = true; HEAP.position.copy(Lf(PX, soil - 0.05 - kb * 0.1, PZ)); HEAP.scale.set(1, 1 - kb * 0.85, 1);
      const pat = t > bu - 0.1 ? Math.abs(Math.sin(t * 10)) : 0;
      pl(HEA, Lf(2.15, 0, -1.22), 0, 'idle', [[0, 'happy'], [go, 'smug'], [bu, 'grin']], t, { hl: [0.18, 1.02, 0.5], hr: [0.42, 0.93 + pat * 0.06, 0.56] }); HEA.body.rotation.x = 0.08; HEA.root.updateMatrixWorld(true);
      const hl = HEA.handWorld('l', V(0, 0, 0)); DROP.forEach((m, i) => { const t0 = go - 0.6 + i * 0.45, k = k01(t0, t0 + 0.35, t); if (t < t0 - 0.3 || k >= 1) return; m.visible = true; m.position.set(lerp(hl.x, Lf(PX, 0, PZ).x + (i - 1) * 0.05, k), lerp(hl.y - 0.04, Lf(0, soil + 0.05, 0).y, k * k), lerp(hl.z, Lf(0, 0, PZ).z, k)); m.rotation.set(1.2 + k * 4, i, 0.3); });
      inHand(TROW, HEA, 'r', [0, -0.02, 0.02], [0.6, 0, 0]); }, S_('loft', { focusOn: HEA, dofType: 'ms' }));
    fx(go + 0.05, 'sparkle', () => Lf(PX, 0.55, PZ), 0.4); fx(bu + 0.1, 'dust', () => Lf(PX, 0.48, PZ), 0.45); fx(sh + 0.1, 'sparkle', () => HEA.head.getWorldPosition(V(0, 0, 0)).add(V(0.42, 0.2, 0.1)), 0.45); }
  // ================================================================ 7 the price kept rising: $4.5 billion by 2022
  { const a = TB(7) - 0.05, by = T(7, 'By') - 0.1, fo = T(7, 'four') - 0.12, bi = T(7, 'billion');
    const val = (t) => lerp(0.7e9, 4.5e9, Math.pow(k01(a, bi, t), 1.6));
    shot(a, 'in', hold(a, { tg: Lf(-0.2, 1.4, -2.6), w: 2.5, yaw: 12, elev: 5, fov: 38 }, [{ T: by, f: 12, w: 2.0, tg: Lf(-0.2, 1.45, -2.5) }], { push: 0.002, type: 'ws' }), (u, t) => { props0(); monChart(k01(a, fo, t), val(t));
      ilyaDesk(t, [[0, 'surprised'], [by, 'grin']], 'idle', { ry: -0.2, h: { hl: [-0.5, 1.4, 0.4] } }); pl(HEA, Lf(0.65, 0, -2.4), -0.3, at(t, by) ? 'cheer' : 'idle', [[0, 'happy'], [by, 'grin']], t, {}); }, S_('loft', { focusOn: ILYA, dofType: 'ws' }));
    shot(fo, 'in', hold(fo, { tg: Lf(-1.45, 1.22, -3.33), w: 0.98, yaw: 0, elev: 0, fov: 36 }, [{ T: bi - 0.1, f: 9, w: 0.86 }], { push: 0.002, type: 'cu' }), (u, t) => { props0(); monCount(val(t), k01(bi, bi + 0.3, t)); }, S_('loft', { dofType: 'ws' }));
    fx(bi + 0.05, 'sparkle', () => Lf(-1.45, 1.35, -3.25), 0.4); fx(by + 0.2, 'sparkle', () => HEA.head.getWorldPosition(V(0, 0, 0)).add(V(0.4, 0.2, 0.1)), 0.4); }
  // ================================================================ 8 mystery: how do you find a fortune that lives on a computer?
  { const a = TB(8) - 0.05, fi = T(8, 'find') - 0.1;
    shot(a, 'in', hold(a, { tg: P(0.1, 1.7, -3.3), w: 3.4, yaw: 4, elev: 3, fov: 40 }, [{ T: T(8, 'computer') - 0.1, f: 12, w: 2.5, tg: P(-0.15, 1.65, -3.2) }], { push: 0.002, type: 'ws' }), (u, t) => { props0(); wallWeb(t);
      pl(AG, P(-0.4, 0, -3.0), at(t, fi) ? 0.15 : Math.PI * 0.95, at(t, fi) ? 'chin' : 'idle', [[0, 'focus'], [fi, 'sceptical']], t, {}); pl(TECH, P(1.05, 0, -2.85), -0.55, 'shrug', [[0, 'worried']], t, {}); }, S_('cops', { focusOn: AG, dofType: 'ws' }));
    fx(fi, 'glow', () => P(0, 1.9, -3.95), 0.8); }
  // ================================================================ 9 you see: secret keys, like passwords, saved in a file in his online storage. "Got it."
  { const a = TB(9) - 0.05, sk = T(9, 'secret') - 0.1, an = T(9, 'And') - 0.1, fl = T(9, 'file'), st = T(9, 'storage'), gi = T(9, 'Got') - 0.75;
    shot(a, 'in', hold(a, { tg: P(-0.45, 1.75, -3.5), w: 3.1, yaw: -5, elev: 2, fov: 38 }, [{ T: sk, f: 12, w: 2.2, tg: P(0.1, 1.8, -3.7) }], { push: 0.002, type: 'fs' }), (u, t) => { props0(); wallKeys(k01(T(9, 'keys') - 0.2, T(9, 'passwords'), t));
      pl(AG, P(-1.15, 0, -3.0), 0.75, 'point', [[0, 'focus'], [sk, 'smug']], t, { hr: [0.45, 1.6, 0.3] }); }, S_('cops', { focusOn: AG, dofType: 'fs' }));
    shot(an, 'in', hold(an, { tg: P(0, 1.89, -4.0), w: 2.0, yaw: 0, elev: 0, fov: 36 }, [{ T: fl - 0.1, f: 10, w: 1.55, tg: P(0.08, 1.85, -4.0) }], { push: 0.0025, type: 'cu' }), (u, t) => { props0(); wallCloud(k01(fl - 0.1, fl + 0.3, t), k01(st, gi + 0.1, t)); }, S_('cops', { dofType: 'ws' }));
    shot(gi, 'in', hold(gi, { tg: P(0.1, 1.55, -2.75), w: 1.3, yaw: 8, elev: 2, fov: 38 }, [], { push: 0.003, type: 'cu' }), (u, t) => { props0(); wallCloud(1, 1); pl(AG, P(0.1, 0, -2.9), 0, 'idle', [[0, 'smug']], t, { still: true, hl: [-0.2, 1.0, 0.1], hr: [0.32, 1.45, 0.35] }); }, S_('cops', { focusOn: AG, dofType: 'cu' }));
    fx(fl + 0.1, 'sparkle', () => P(0.0, 1.9, -3.95), 0.45); fx(st + 0.3, 'glow', () => P(0, 1.9, -3.95), 0.8); }
  // ================================================================ 10 like stealing a famous painting: you own it, but try to sell it and everyone knows
  { const a = TB(10) - 0.05, pa = T(10, 'painting') - 0.1, se = T(10, 'second') - 0.1, ev = T(10, 'everyone') - 0.5, sl = T(10, 'sell');
    shot(a, 'in', hold(a, { tg: Lf(0.0, 1.35, -0.45), w: 1.6, yaw: 4, elev: 4, fov: 38 }, [{ T: pa, f: 10, w: 1.25, tg: Lf(0.0, 1.3, -0.4) }, { T: sl - 0.1, f: 10, w: 1.5, tg: Lf(0.12, 1.35, -0.4) }], { push: 0.0025, type: 'ms' }), (u, t) => { props0();
      const k = ease(se, sl, t); pl(ILYA, Lf(0.0, 0, -0.45), 0, 'idle', [[0, 'smug'], [pa, 'happy'], [se, 'grin']], t, { hl: [-0.22 + 0.2 * k, 1.0 + 0.32 * k, 0.36 + 0.18 * k], hr: [0.22 + 0.2 * k, 1.0 + 0.32 * k, 0.36 + 0.18 * k] });
      const m = ILYA.handWorld('l', V(0, 0, 0)).add(ILYA.handWorld('r', V(0, 0, 0))).multiplyScalar(0.5); PAINT.visible = true; PAINT.position.copy(m).add(V(0, 0, 0.04)); PAINT.rotation.set(0, 0.25 * k, 0.03 * Math.sin(t * 2)); }, S_('loft', { focusOn: ILYA, dofType: 'ms' }));
    shot(ev, 'in', hold(ev, { tg: P(0, 1.7, -3.3), w: 3.4, yaw: 0, elev: 3, fov: 40 }, [], { push: 0.003, type: 'ws' }), (u, t) => { props0(); wallPaint(k01(ev + 0.1, ev + 0.4, t));
      pl(AG, P(-1.0, 0, -3.0), 0.55, 'point', [[0, 'surprised']], t, { hr: [0.5, 1.6, 0.3] }); pl(TECH, P(1.05, 0, -2.95), -0.55, 'point', [[0, 'shock']], t, { hr: [0.5, 1.6, 0.3] }); pl(AG2, P(-0.05, 0, -2.2), 0.1, 'pointup', [[0, 'surprised']], t, {}); }, S_('cops', { focusOn: AG2, dofType: 'ws' }));
    fx(ev + 0.15, 'impact', () => P(0, 1.9, -3.95), 0.6); fx(pa + 0.15, 'sparkle', () => PAINT.position.clone().add(V(0.2, 0.3, 0.05)), 0.4); }
  // ================================================================ 11 seized: $3.6 billion, the biggest seizure in Justice Department history
  { const a = TB(11) - 0.05, tk = T(11, 'took'), bi = T(11, 'billion'), the = T(11, 'the') - 0.12;
    const val = (t) => lerp(0, 3.6e9, Math.pow(k01(tk, T(11, 'dollars'), t), 0.7));
    shot(a, 'in', hold(a, { tg: P(0, 1.75, -3.3), w: 3.8, yaw: -4, elev: 2, fov: 38 }, [{ T: bi - 0.1, f: 12, w: 3.2, tg: P(0, 1.8, -3.5) }], { push: 0.002, type: 'fs' }), (u, t) => { props0(); wallSeized(k01(tk, tk + 0.3, t), val(t));
      pl(AG, P(-1.35, 0, -2.9), 0.55, at(t, bi) ? 'cheer' : 'idle', [[0, 'focus'], [tk, 'grin']], t, {}); pl(AG2, P(1.35, 0, -2.9), -0.55, 'idle', [[0, 'smug']], t, { hl: [-0.25, 1.0, 0.0], hr: [0.25, 1.0, 0.0] }); }, S_('cops', { focusOn: AG, dofType: 'fs' }));
    // agents at the loft door with the couple
    shot(the, 'in', hold(the, { tg: Lf(1.5, 1.35, -0.85), w: 3.0, yaw: -8, elev: 5, fov: 40 }, [{ T: T(11, 'seizure') - 0.1, f: 12, w: 2.5, tg: Lf(1.5, 1.4, -0.75) }], { push: 0.002, type: 'ws' }), (u, t) => { props0();
      const k = k01(the, the + 1.1, t); if (k < 1) X.walkTo(AG, Lf(3.55, 0, -0.5), Lf(2.35, 0, -0.85), k, 0, 1, -1.0, 'idle', E('angry'), t); else pl(AG, Lf(2.35, 0, -0.85), -1.0, 'stop', [[0, 'angry']], t, {});
      pl(AG2, Lf(3.75, 0, -1.4), -1.4, 'hips', [[0, 'focus']], t, {});
      pl(ILYA, Lf(1.05, 0, -0.32), 0.6, 'shrug', [[0, 'shock']], t, {}); pl(HEA, Lf(0.1, 0, -0.32), 0.5, 'cover', [[0, 'shock']], t, {}); }, S_('loft', { focusOn: ILYA, dofType: 'ws' }));
    fx(tk + 0.1, 'impact', () => P(0, 2.0, -3.95), 0.6); fx(bi + 0.1, 'sparkle', () => AG.head.getWorldPosition(V(0, 0, 0)).add(V(0.4, 0.2, 0.1)), 0.4); fx(the + 1.1, 'dust', () => Lf(2.35, 0.05, -0.85), 0.45); }
  // ================================================================ 12 court: five years, eighteen months; too scared to touch it
  { const a = TB(12) - 0.05, fv = T(12, 'five'), ei = T(12, 'eighteen'), ei0 = T(12, 'eighteen') - 0.5, he = T(12, 'He', 2) - 0.08, to = T(12, 'and', 2) - 0.1;
    const couple = (t, ex1, ex2, p1 = 'idle', p2 = 'idle') => { pl(HEA, Q(-0.45, 0, -1.5), -0.45, p2, ex2, t, {}); pl(ILYA, Q(0.5, 0, -1.5), 0.45, p1, ex1, t, {}); };
    const judge = (t, k) => { pl(JUDGE, Q(0, 0.7, -4.55), 0, 'sit', [[0, 'focus'], [fv, 'angry']], t, { seat: 0.52, hr: [0.28, 1.08 + 0.3 * (1 - k), 0.38], hl: [-0.22, 1.0, 0.3] }); inHand(GAV, JUDGE, 'r', [0, 0, 0], [0, 0, -1.2], 1.3); };
    const sh = ei0;
    shot(a, 'in', hold(a, { tg: Q(0.8, 1.6, -2.2), w: 3.6, yaw: 4, elev: 10, fov: 40 }, [{ T: fv - 0.1, f: 12, w: 3.0, tg: Q(0.9, 1.65, -2.2) }], { push: 0.002, type: 'ws' }), (u, t) => { props0(); evSent(k01(fv, fv + 0.3, t), 0);
      judge(t, Math.abs(Math.sin(k01(fv - 0.2, fv + 0.4, t) * Math.PI * 2))); couple(t, [[0, 'worried'], [fv, 'shock']], [[0, 'worried']]); }, S_('court', { focusOn: JUDGE, dofType: 'ws' }));
    shot(sh, 'in', hold(sh, { tg: Q(2.94, 1.55, -1.52), w: 1.35, yaw: -25, elev: 2, fov: 36 }, [{ T: ei - 0.1, f: 9, w: 1.15 }], { push: 0.0025, type: 'cu' }), (u, t) => { props0(); evSent(1, k01(ei, ei + 0.3, t)); }, S_('court', { dofType: 'ws' }));
    shot(he, 'in', hold(he, { tg: Q(0.5, 1.6, -1.5), w: 1.2, yaw: 10, elev: 3, fov: 38 }, [], { push: 0.003, type: 'cu' }), (u, t) => { props0(); couple(t, [[0, 'sad']], [[0, 'sad']], 'slump', 'idle'); }, S_('court', { focusOn: ILYA, dofType: 'cu' }));
    // callback: back at the monitor, his hand hovers over SPEND and pulls away
    shot(to, 'in', hold(to, { tg: Lf(-0.75, 1.35, -2.75), w: 1.6, yaw: 24, elev: 6, fov: 38 }, [{ T: T(12, 'touch') - 0.1, f: 10, w: 1.3, tg: Lf(-0.6, 1.35, -2.6) }], { push: 0.0025, type: 'ms' }), (u, t) => { props0();
      const r = Math.sin(k01(to, to + 1.4, t) * Math.PI); monBalance(1, 1, r); ilyaDesk(t, [[0, 'worried']], 'idle', { ry: -0.55, h: { hl: [-0.45 - 0.15 * r, 1.25, 0.35 + 0.25 * r] } }); }, S_('loft', { focusOn: ILYA, dofType: 'ms' }));
    fx(fv + 0.05, 'impact', () => Q(0.35, 1.85, -4.1), 0.5); fx(ei + 0.1, 'impact', () => Q(2.9, 1.6, -1.45), 0.4); fx(T(12, 'scared'), 'sparkle', () => ILYA.head.getWorldPosition(V(0, 0, 0)).add(V(0.35, 0.25, 0.1)), 0.3); }
  // ================================================================ 13 question
  { const a = TB(13) - 0.05;
    shot(a, 'in', hold(a, { tg: P(0.3, 1.65, -3.1), w: 2.3, yaw: 4, elev: 2, fov: 38 }, [], { push: 0.0035, type: 'fs' }), (u, t) => { props0(); wallQ(); pl(AG, P(0.6, 0, -2.95), -0.15, 'shrug', [[0, 'sceptical'], [T(13, 'bitcoin'), 'smug']], t, {}); }, S_('cops', { focusOn: AG, dofType: 'fs' })); }
  // crossfade only where the place changes
  X.S.forEach((s, i) => { if (i > 0 && s.place !== X.S[i - 1].place) s.xf = true; });
  // what goes into what (contact check)
  X.inside = [{ item: HEAP, container: POT }];
}
