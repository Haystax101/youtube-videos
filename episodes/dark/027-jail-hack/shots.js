// 027 jail hack (Sluth), all 13 beats. Sets are Blender bakes: den (hackerden), jail (countyjail), cops (copsroom), court (uscourt).
// Every event is keyed to words (T(beat, word)); every value is a pure function of t.
import * as BP from '../../../prototypes/ricks-look/ballpark1938.js';
import { wordsTrack } from '../../../prototypes/ricks-look/sticky.js';
import * as CR from '../../../prototypes/ricks-look/crime2020.js';
import * as JL from '../../../prototypes/ricks-look/jail2017.js';
import { gavel } from '../../../prototypes/ricks-look/props.js';
import { loadBakedSet } from '../../../prototypes/blender-sets/bakedset.js';
export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, hold, makeSticky, fx, cam, DUR } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  // ---------------------------------------------------------------- sets
  const LIGHT = (o = {}) => { const l = JSON.parse(JSON.stringify(BP.LIGHT_UMP)); return { ...l, head: [1, 0.97, 0.92], ...o }; };
  const load = async (name, dir, sun, fog, light) => { const G = await loadBakedSet(THREE, dir); Object.assign(G.userData, { indoor: true, noClouds: true, noSky: true, baked: true, marks: {}, skipTone: [G], sunDir: sun.normalize(), fog, light: LIGHT(light) }); G.userData.light.env.fog = fog; X.addSet(name, G); return G; };
  const SD = '../../../prototypes/blender-sets/sets/';
  const DEN = await load('den', SD + 'hackerden/', V(1.2, 4.6, 4.2), ['#14204a', 60, 200]);
  const JAIL = await load('jail', SD + 'countyjail/', V(1.2, 5.2, 4.4), ['#1a2a55', 60, 200], { head: [1, 0.99, 0.97] });
  const COPS = await load('cops', SD + 'copsroom/', V(1.2, 5.2, 4.4), ['#1a2a55', 60, 200], { head: [1, 0.99, 0.97] });
  const COURT = await load('court', SD + 'uscourt/', V(-1.4, 5.4, 4.6), ['#2a2230', 60, 200], { head: [1, 0.98, 0.93] });
  DEN.userData.sky = '#0d1a4a'; JAIL.userData.sky = '#9fb0d8'; COPS.userData.sky = '#9fb0d8'; COURT.userData.sky = '#a8b4d8';
  const D = (x, y, z) => wp(DEN, V(x, y, z)), J = (x, y, z) => wp(JAIL, V(x, y, z)), P = (x, y, z) => wp(COPS, V(x, y, z)), Q = (x, y, z) => wp(COURT, V(x, y, z));
  // ---------------------------------------------------------------- live screens
  const ink = '#17121c', BLUE = '#0f2453', GREEN = '#3ee07a', RED = '#ff4a3a', YEL = '#ffd23a';
  const plate = (G, at, w, h, rot = [0, 0, 0], px = 1024) => { const s = CR.screenTex(THREE, px, Math.round(px * h / w)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: s.t, toneMapped: false })); m.position.set(...at); m.rotation.set(...rot); m.userData.noInk = m.userData.noCheck = true; G.add(m); let last = null; return { m, s, draw(key, fn) { if (key === last) return; last = key; fn(s.x, s.c.width, s.c.height); s.t.needsUpdate = true; } }; };
  const onScreen = (c, n, w, h, px) => { const ry = Math.atan2(n[0], n[2]); return [[c[0] + n[0] * 0.006, c[1], c[2] + n[2] * 0.006], w, h, [0, ry, 0], px]; };
  const DFc = [-2.173, 1.084, -1.428], DFn = [0.940, 0, 0.342], DBc = [-2.194, 1.084, -2.022], DBn = [0.995, 0, 0.099];
  const MAc = [-1.080, 1.07, -1.329], MAn = [-0.906, 0, 0.423];
  const DF = plate(DEN, ...onScreen(DFc, DFn, 0.56, 0.32, 1024)), DB = plate(DEN, ...onScreen(DBc, DBn, 0.56, 0.32, 512));
  const MA = plate(JAIL, ...onScreen(MAc, MAn, 0.53, 0.31, 1024));
  const BOARD = plate(JAIL, [-2.948, 1.62, -1.75], 1.5, 0.95, [0, Math.PI / 2, 0], 1024);
  const BINDER = plate(JAIL, [2.5, 0.845, -1.25], 0.30, 0.56, [-Math.PI / 2, 0, 0], 512);
  const WALL = plate(COPS, [0, 1.89, -4.03], 3.33, 1.27, [0, 0, 0], 2048);
  const font = (x, s, c = '#fff') => { x.font = `800 ${s}px Poppins`; x.fillStyle = c; };
  const txt = (x, s, c, t, X0, Y0, al = 'center') => { font(x, s, c); x.textAlign = al; x.fillText(t, X0, Y0); };
  const outl = (x, s, c, t, X0, Y0, al = 'center') => { font(x, s, c); x.textAlign = al; x.lineWidth = s * 0.16; x.strokeStyle = ink; x.lineJoin = 'round'; x.strokeText(t, X0, Y0); x.fillText(t, X0, Y0); };
  const r2 = (v) => Math.round(v * 20) / 20;
  // browser chrome with the address in a white pill; the address can be drawn in parts to highlight letters
  const browser = (x, w, h, addr, o = {}) => { x.fillStyle = o.bg || '#eef2f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#c3cde0'; x.fillRect(0, 0, w, h * 0.16);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(w * 0.035 + i * w * 0.035, h * 0.08, h * 0.022, 0, 7); x.fill(); });
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(w * 0.15, h * 0.03, w * 0.8, h * 0.1, h * 0.05); x.fill(); font(x, h * 0.07, '#27303f'); x.textAlign = 'left'; x.fillText(addr, w * 0.18, h * 0.106); };
  // the county site (real or fake copy): header, a building photo block, news rows; k 0..1 builds it up block by block
  const countySite = (x, w, h, addr, o = {}) => { const k = o.k ?? 1; browser(x, w, h, addr);
    if (k > 0.05) { x.fillStyle = '#1f4f8a'; x.fillRect(0, h * 0.16, w * Math.min(1, k * 4), h * 0.16); if (k > 0.2) txt(x, h * 0.085, '#fff', 'WASHTENAW COUNTY', w / 2, h * 0.27); }
    if (k > 0.35) { x.fillStyle = '#9fc0e8'; x.fillRect(w * 0.05, h * 0.37, w * 0.42, h * 0.42); x.fillStyle = '#e8eef8'; x.fillRect(w * 0.12, h * 0.5, w * 0.28, h * 0.29); x.fillStyle = '#5a7aa8'; for (let i = 0; i < 4; i++) x.fillRect(w * (0.14 + i * 0.065), h * 0.52, w * 0.03, h * 0.27); x.beginPath(); x.moveTo(w * 0.1, h * 0.5); x.lineTo(w * 0.26, h * 0.4); x.lineTo(w * 0.42, h * 0.5); x.fill(); }
    for (let i = 0; i < 4; i++) if (k > 0.5 + i * 0.12) { x.fillStyle = i ? '#c7d3e6' : '#1f4f8a'; x.fillRect(w * 0.53, h * (0.38 + i * 0.11), w * (i ? 0.4 : 0.3), h * 0.06); }
    if (o.button) { const bk = o.button; x.fillStyle = YEL; x.beginPath(); x.roundRect(w * 0.53, h * 0.72, w * 0.4, h * 0.16, h * 0.04); x.fill(); x.lineWidth = 6; x.strokeStyle = ink; x.stroke(); txt(x, h * 0.085, ink, bk === 2 ? 'OPENING...' : 'OPEN', w * 0.73, h * 0.83); }
    if (o.cursor) JL.drawCursor(x, o.cursor[0] * w, o.cursor[1] * h, h * 0.13, o.cursor[2] || 0);
    if (o.tag) { x.save(); x.translate(w * 0.78, h * 0.62); x.rotate(-0.12); x.fillStyle = o.tag[1]; x.beginPath(); x.roundRect(-w * 0.17, -h * 0.07, w * 0.34, h * 0.14, h * 0.03); x.fill(); txt(x, h * 0.09, '#fff', o.tag[0], 0, h * 0.033); x.restore(); } };
  // two addresses side by side (stacked): REAL with a w, FAKE with vv; kw / kv light the letters up
  const compare = (x, w, h, kw, kv) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); const rows = [['REAL', 'ewashtena', 'w', '.org', GREEN, kw], ['FAKE', 'ewashtena', 'vv', '.org', RED, kv]];
    rows.forEach(([tag, a, b, c, col, k], i) => { const y = h * (0.12 + i * 0.44), bh = h * 0.34; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(w * 0.04, y, w * 0.92, bh, bh * 0.25); x.fill();
      x.fillStyle = col; x.beginPath(); x.roundRect(w * 0.06, y + bh * 0.18, w * 0.17, bh * 0.64, bh * 0.15); x.fill(); txt(x, bh * 0.3, i ? '#fff' : ink, tag, w * 0.145, y + bh * 0.6);
      font(x, 100, '#27303f'); const S = Math.min(bh * 0.46, 100 * w * 0.64 / x.measureText(a + b + c).width); font(x, S, '#27303f'); const wa = x.measureText(a).width, wb = x.measureText(b).width; let X0 = w * 0.26;
      x.textAlign = 'left'; x.fillText(a, X0, y + bh * 0.68); X0 += wa; if (k > 0) { x.fillStyle = col; x.globalAlpha = clamp(k * 2); x.beginPath(); x.roundRect(X0 - 6, y + bh * 0.12, wb + 12, bh * 0.76, 14); x.fill(); x.globalAlpha = 1; }
      font(x, S * (1 + 0.25 * Math.sin(Math.min(1, k * 1.5) * Math.PI)), k > 0 ? '#fff' : '#27303f'); x.textAlign = 'left'; x.fillText(b, X0, y + bh * 0.68); font(x, S, '#27303f'); x.fillText(c, X0 + wb, y + bh * 0.68); });
    txt(x, h * 0.07, YEL, 'SPOT THE DIFFERENCE?', w / 2, h * 0.08); };
  const jailSys = (x, w, h, open, o = {}) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); x.fillStyle = '#1b3a7a'; x.fillRect(0, 0, w, h * 0.15); txt(x, h * 0.085, '#bfd4ff', o.title || 'COUNTY JAIL SYSTEM', w / 2, h * 0.105);
    const cw = h * 0.5; JL.drawCell(x, w / 2 - cw * 0.8, h * 0.2, cw * 1.6, h * 0.5, open); outl(x, h * 0.16, open > 0.3 ? GREEN : '#fff', o.big || 'RELEASE', w / 2, h * 0.9); };
  const releaseScr = (x, w, h, k) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); x.fillStyle = '#1b3a7a'; x.fillRect(0, 0, w, h * 0.15); txt(x, h * 0.085, '#bfd4ff', 'INMATE RECORD  B2', w / 2, h * 0.105);
    txt(x, h * 0.1, '#fff', 'SENTENCE', w * 0.06, h * 0.33, 'left'); txt(x, h * 0.1, '#fff', 'RELEASE', w * 0.06, h * 0.6, 'left');
    x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(w * 0.42, h * 0.22, w * 0.52, h * 0.15); x.fillRect(w * 0.42, h * 0.49, w * 0.52, h * 0.15);
    txt(x, h * 0.1, k > 0 ? GREEN : '#fff', k > 0 ? 'SERVED \u2714' : 'ACTIVE', w * 0.68, h * 0.33); txt(x, h * 0.1, k > 0 ? GREEN : '#fff', k > 0 ? 'TODAY' : '2018', w * 0.68, h * 0.6);
    if (k > 0) { x.globalAlpha = clamp(k * 3); x.fillStyle = '#1e8a44'; x.beginPath(); x.roundRect(w * 0.18, h * 0.72, w * 0.64, h * 0.2, h * 0.05); x.fill(); txt(x, h * 0.13, '#fff', 'TIME SERVED', w / 2, h * 0.865); x.globalAlpha = 1; } };
  const inside = (x, w, h, n, k) => { x.fillStyle = '#071a10'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(62,224,122,.12)'; for (let i = 0; i < 18; i++) x.fillRect(0, i * h / 18, w, 2);
    if (n === 0) { outl(x, h * 0.26 * (0.8 + 0.2 * clamp(k * 3)), GREEN, "YOU'RE IN", w / 2, h * 0.6); return; }
    txt(x, h * 0.09, GREEN, '\u{1F513} INSIDE THE JAIL NETWORK', w / 2, h * 0.13);
    ['WARRANTS', 'STAFF', 'INMATES'].forEach((nm, i) => { if (i >= n) return; const X0 = w * (0.05 + i * 0.32), Y0 = h * 0.24, fw = w * 0.26, fh = h * 0.45, a = clamp((k[i] || 1) * 3);
      x.globalAlpha = a; x.fillStyle = '#e6b23a'; x.beginPath(); x.roundRect(X0, Y0, fw * 0.45, fh * 0.2, 10); x.fill(); x.fillStyle = YEL; x.beginPath(); x.roundRect(X0, Y0 + fh * 0.12, fw, fh * 0.88, 14); x.fill(); x.lineWidth = 6; x.strokeStyle = ink; x.stroke();
      for (let r = 0; r < 3; r++) { x.fillStyle = '#fff'; x.fillRect(X0 + fw * 0.12, Y0 + fh * (0.3 + r * 0.2), fw * 0.76, fh * 0.1); }
      outl(x, h * 0.1, '#fff', nm, X0 + fw / 2, h * 0.86); x.globalAlpha = 1; }); };
  const fileScr = (x, w, h, open, ch) => { x.fillStyle = '#eef2f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f4f8a'; x.fillRect(0, 0, w, h * 0.15); txt(x, h * 0.085, '#fff', 'INMATE FILE', w / 2, h * 0.105);
    // mugshot: an orange jumpsuit, a plain head (no real face)
    x.fillStyle = '#c3cde0'; x.fillRect(w * 0.05, h * 0.2, w * 0.27, h * 0.5); x.fillStyle = '#f07a1a'; x.fillRect(w * 0.09, h * 0.52, w * 0.19, h * 0.18); x.fillStyle = '#fbfbf8'; x.beginPath(); x.ellipse(w * 0.185, h * 0.4, w * 0.07, h * 0.12, 0, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = ink; x.stroke();
    x.fillStyle = ink; x.beginPath(); x.arc(w * 0.16, h * 0.4, 6, 0, 7); x.arc(w * 0.21, h * 0.4, 6, 0, 7); x.fill();
    txt(x, h * 0.075, '#27303f', 'CELL  B2', w * 0.37, h * 0.3, 'left'); txt(x, h * 0.075, '#27303f', 'STATUS  IN CUSTODY', w * 0.37, h * 0.43, 'left');
    txt(x, h * 0.085, '#27303f', 'RELEASE DATE', w * 0.05, h * 0.84, 'left'); const bx = w * 0.5; x.fillStyle = ch > 0 ? '#d8f8e0' : '#fff'; x.fillRect(bx, h * 0.74, w * 0.45, h * 0.15); x.lineWidth = 6; x.strokeStyle = ch > 0 ? '#1e8a44' : '#8a96a8'; x.strokeRect(bx, h * 0.74, w * 0.45, h * 0.15);
    if (ch <= 0) txt(x, h * 0.1, '#27303f', 'MARCH 2018', bx + w * 0.225, h * 0.855); else { const s = 1 + 0.2 * Math.sin(Math.min(1, ch * 2) * Math.PI); txt(x, h * 0.11 * s, '#1e8a44', 'EARLY', bx + w * 0.225, h * 0.86); }
    if (open < 1) { x.fillStyle = 'rgba(238,242,248,' + (1 - open) + ')'; x.fillRect(0, h * 0.15, w, h); } };
  const gradeScr = (x, w, h, k) => { browser(x, w, h, 'school-grades.example'); x.fillStyle = '#6a3aa8'; x.fillRect(0, h * 0.16, w, h * 0.14); txt(x, h * 0.08, '#fff', 'SCHOOL COMPUTER', w / 2, h * 0.26);
    txt(x, h * 0.16, '#27303f', 'MATHS', w * 0.08, h * 0.62, 'left'); const s = 1 + 0.3 * Math.sin(Math.min(1, k * 2) * Math.PI); outl(x, h * 0.34 * s, k > 0 ? GREEN : RED, k > 0 ? 'A+' : 'F', w * 0.72, h * 0.72); if (k > 0) txt(x, h * 0.07, '#1e8a44', 'GRADE UPDATED \u2714', w / 2, h * 0.92); };
  const desktop = (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a6ad0'); g.addColorStop(1, '#5fb0f0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { x.fillStyle = YEL; x.fillRect(w * 0.05, h * (0.08 + i * 0.2), w * 0.07, h * 0.1); } txt(x, h * 0.1, '#fff', 'COUNTY JAIL', w * 0.6, h * 0.5); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, h * 0.9, w, h * 0.1); };
  const boardScr = (x, w, h, k) => { x.fillStyle = '#0d1a3a'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b3a7a'; x.fillRect(0, 0, w, h * 0.16); txt(x, h * 0.1, YEL, 'RELEASES TODAY', w / 2, h * 0.115);
    [['A1', 'J. MILLER'], ['A4', 'R. DAVIS'], ['B2', 'YOUR FRIEND'], ['C3', 'T. LEE']].forEach(([c, n], i) => { const y = h * (0.22 + i * 0.19); x.fillStyle = i === 2 ? 'rgba(62,224,122,' + (0.12 + 0.2 * k) + ')' : 'rgba(255,255,255,.06)'; x.fillRect(w * 0.04, y, w * 0.92, h * 0.16);
      txt(x, h * 0.09, '#bfd4ff', c, w * 0.08, y + h * 0.11, 'left'); txt(x, h * 0.09, '#fff', n, w * 0.22, y + h * 0.11, 'left'); txt(x, h * 0.1, GREEN, '\u2714 OK', w * 0.92, y + h * 0.115, 'right'); }); };
  // the hand-kept register in the open binder (canvas top toward -z, read from the front); k 0..1 rings the B2 line in red
  const binderScr = (x, w, h, k) => { x.fillStyle = '#fbf7e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8d0b8'; x.fillRect(0, h * 0.495, w, h * 0.01);
    x.strokeStyle = 'rgba(80,120,200,.35)'; x.lineWidth = 2; for (let i = 0; i < 18; i++) { const y = h * (0.04 + i * 0.054) + (i > 8 ? h * 0.02 : 0); x.beginPath(); x.moveTo(w * 0.04, y); x.lineTo(w * 0.96, y); x.stroke(); }
    const L = [['A1', 'Miller', 'today'], ['B1', 'Ortiz', 'June'], ['B2', 'friend', 'MAR 2018'], ['C3', 'Lee', 'today']];
    L.forEach(([c, n, d], i) => { const y = h * (0.2 + i * 0.1) + (i > 1 ? h * 0.33 : 0), big = i === 2, sz = w * (big ? 0.105 : 0.085); JL.drawPen(x, c + ' ' + n, w * 0.05, y, sz, '#1d3a9a', { seed: i, weight: 800 });
      JL.drawPen(x, d, w * 0.58, y, sz, '#1d3a9a', { seed: i + 9, weight: 800 }); });
    if (k > 0) { const y = h * (0.2 + 2 * 0.1) + h * 0.33 - w * 0.04; x.strokeStyle = '#e0241c'; x.lineWidth = 9; x.beginPath(); x.ellipse(w * 0.75, y, w * 0.21, w * 0.075, -0.05, 0, 6.28 * clamp(k)); x.stroke(); } };
  const wallSite = (x, w, h, nk) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); x.save(); x.translate(w * 0.03, h * 0.08); const sw = w * 0.45, sh = h * 0.84; x.beginPath(); x.rect(0, 0, sw, sh); x.clip(); countySite(x, sw, sh, 'ewashtenavv.org', { tag: ['FAKE', RED] }); x.restore();
    txt(x, 90, YEL, 'JAIL NETWORK BREACH', w * 0.74, h * 0.14); txt(x, 70, '#fff', 'TRACED TO:', w * 0.74, h * 0.28);
    x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(w * 0.52, h * 0.33, w * 0.44, h * 0.24); if (nk > 0) { x.globalAlpha = clamp(nk * 3); outl(x, 120, RED, 'KONRADS VOITS', w * 0.74, h * 0.5); x.globalAlpha = 1; } else txt(x, 110, '#9fc0ff', '? ? ?', w * 0.74, h * 0.5);
    font(x, 46, GREEN); x.textAlign = 'center'; x.fillText('ewashtenavv.org', w * 0.74, h * 0.9); };
  // paper faces
  const printSheet = (x, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f4f8a'; x.fillRect(0, 0, w, h * 0.1); txt(x, h * 0.05, '#fff', 'COMPUTER RECORD', w / 2, h * 0.068);
    for (let i = 0; i < 5; i++) { x.fillStyle = '#c7d3e6'; x.fillRect(w * 0.08, h * (0.16 + i * 0.07), w * 0.84, h * 0.03); }
    txt(x, h * 0.07, '#27303f', 'B2 RELEASE:', w / 2, h * 0.65); outl(x, h * 0.13, GREEN, 'TODAY', w / 2, h * 0.82); };
  const reportCard = (x, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); txt(x, h * 0.075, '#6a3aa8', 'REPORT CARD', w / 2, h * 0.1); x.strokeStyle = 'rgba(80,120,200,.4)'; x.lineWidth = 2; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(w * 0.06, h * (0.18 + i * 0.1)); x.lineTo(w * 0.94, h * (0.18 + i * 0.1)); x.stroke(); }
    JL.drawPen(x, 'Maths', w * 0.08, h * 0.45, w * 0.13, '#1d3a9a'); JL.drawPen(x, 'F', w * 0.6, h * 0.62, w * 0.42, '#e0241c', { weight: 800 }); x.strokeStyle = '#e0241c'; x.lineWidth = 8; x.beginPath(); x.ellipse(w * 0.72, h * 0.5, w * 0.2, h * 0.17, 0, 0, 7); x.stroke();
    JL.drawPen(x, 'in pen!', w * 0.12, h * 0.85, w * 0.12, '#e0241c'); };
  // ---------------------------------------------------------------- cast and props
  const mk = (s) => X.addCast(makeSticky(THREE, s));
  const HOOD = { base: '#2f7a4a', collar: '#245e3a', trousers: '#2a2a3a' };
  const HACK = mk({ seed: 91, costume: HOOD, sleeve: '#2f7a4a', legC: '#2a2a3a', hat: 'beanie', hatC: '#d8261c', hair: '#3a2416', hairStyle: 'side', stubble: true });
  const SUIT = { base: '#f07a1a', collar: '#f07a1a', trousers: '#f07a1a' };
  const HACKJ = mk({ seed: 91, costume: SUIT, sleeve: '#f07a1a', legC: '#f07a1a', hat: 'beanie', hatC: '#d8261c', hair: '#3a2416', hairStyle: 'side', stubble: true });
  const FRIEND = mk({ seed: 92, costume: SUIT, sleeve: '#f07a1a', legC: '#f07a1a', hat: 'none', hair: '#1a1214', hairStyle: 'bowl', beard: '#1a1214' });
  const CLERK = mk({ seed: 93, costume: { base: '#f2efe8', coat: '#c2405a', trousers: '#2a2a40' }, sleeve: '#c2405a', legC: '#2a2a40', hat: 'none', hair: '#7a4020', hairStyle: 'bun', glasses: true });
  const GUARD = mk({ seed: 94, costume: { base: '#1e2f5a', collar: '#c8d2e8', trousers: '#1a2238', belt: '#111', buckle: '#d8b04a' }, sleeve: '#1e2f5a', legC: '#1a2238', hat: 'none', hair: '#2a1c14', hairStyle: 'side', tache: true });
  const AG = [0, 1].map(i => mk({ seed: 95 + i, costume: { base: '#f2efe8', coat: '#1e1a22', cravat: ['#1a2a5a', '#5a1a22'][i], trousers: '#1e1a22' }, sleeve: '#1e1a22', legC: '#1e1a22', hat: 'none', hair: ['#d8b060', '#2a1c14'][i], hairStyle: ['bob', 'side'][i] }));
  const JUDGE = mk({ seed: 98, costume: { base: '#1a1a1e', coat: '#1a1a1e', cravat: '#f2efe8', trousers: '#1a1a1e' }, sleeve: '#1a1a1e', legC: '#1a1a1e', hat: 'none', hair: '#e8e4dc', hairStyle: 'side', glasses: true });
  const W = X.TL.beats.flatMap(b => b.words); HACK.setTalk(wordsTrack(W, 'hacker')); CLERK.setTalk(wordsTrack(W, 'clerk')); GUARD.setTalk(wordsTrack(W, 'guard'));
  const prop = (o) => X.addProp(o), PH = prop(CR.phone(THREE, { w: 360 })), HS = prop(JL.handset(THREE, { color: '#3a3a46' })), GAV = prop(gavel(THREE));
  const PRINT = prop(JL.paper(THREE, { w: 0.21, h: 0.297, px: 512 })), CARD = prop(JL.paper(THREE, { w: 0.24, h: 0.3, px: 512 }));
  GAV.traverse(o => { o.userData.noCheck = true; }); PRINT.userData.draw(printSheet, 'p'); CARD.userData.draw(reportCard, 'c');
  const phoneDial = (t, o = {}) => PH.userData.draw((x, w, h) => { x.fillStyle = '#0e1622'; x.fillRect(0, 0, w, h); txt(x, w * 0.09, '#9fc0ff', o.top || 'CALLING', w / 2, h * 0.2); outl(x, w * 0.12, '#fff', 'COUNTY JAIL', w / 2, h * 0.36);
    x.fillStyle = '#28c840'; x.beginPath(); x.arc(w / 2, h * 0.75, w * 0.14, 0, 7); x.fill(); txt(x, w * 0.14, '#fff', '\u260E', w / 2, h * 0.79); }, o.top || 'c');
  // ---------------------------------------------------------------- helpers
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
  const S_ = (place, o = {}) => ({ place, noFit: true, ...o }), k01 = (a, b, t) => clamp((t - a) / (b - a));
  const T = (b, w, n) => WT(b, w, n);
  const ins = (base) => ({ oy: 0, ...base });   // screen inserts: no head-room offset
  // straight-on framing of a screen: yaw from its normal
  const scr = (G, c, n, w, o = {}) => ins({ tg: wp(G, V(...c)), w, yaw: Math.atan2(n[0], n[2]) * 180 / Math.PI + (o.dy ?? (G === DEN ? -24 : 0)), elev: o.elev ?? 0, fov: o.fov ?? (G === JAIL ? 60 : 34) });
  // a hand put on a world point: re-place with corrected local targets (the pose maps local hand targets non-linearly)
  const reach = (c, side, Wt, placeFn, h0) => { let h = [...h0]; const q = new THREE.Quaternion(); for (let i = 0; i < 4; i++) { placeFn(h); const e = Wt.clone().sub(c.handWorld(side, V(0, 0, 0))); c.root.getWorldQuaternion(q); e.applyQuaternion(q.invert()); h = [h[0] + e.x / 0.8, h[1] + e.y, h[2] + e.z / 0.55]; } placeFn(h); return h; };
  const earPhone = (c, side = 'r') => { const s = side === 'r' ? 1 : -1; return { [side === 'r' ? 'hr' : 'hl']: [s * 0.44, 1.45, 0.32] }; };
  const atEar = (m, c, side = 'r', o = {}) => { m.visible = true; m.position.copy(c.handWorld(side, V(0, 0, 0))).add(V(0, 0.07, 0)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateY((side === 'r' ? 1 : -1) * 1.3); m.rotateZ((side === 'r' ? 1 : -1) * 0.25); m.scale.setScalar(o.s || 1.4); };
  const inHand = (m, c, s, rot = [0, 0, 0], sc = 1, off = [0, 0, 0]) => { m.visible = true; m.position.copy(c.handWorld(s, V(0, 0, 0))).add(V(...off)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateX(rot[0]); m.rotateY(rot[1]); m.rotateZ(rot[2]); m.scale.setScalar(sc); };
  // den marks
  const HX = -0.96, HZ = -1.19;                 // hacker's stand in front of the desk corner (monitors behind his right shoulder)
  // a phone hand put at the side of the head facing the lens (screen side s: 'r' = screen right); k 0..1 lifts it from h0
  const earW = (c, side) => { const hp = c.head.getWorldPosition(V(0, 0, 0)), tc = cam.position.clone().sub(hp).setY(0).normalize(), rt = V(tc.z, 0, -tc.x); return hp.addScaledVector(rt, (side === 'r' ? 1 : -1) * 0.36).add(V(0, -0.1, 0)).addScaledVector(tc, 0.14); };
  const withEar = (c, side, placeFn, k = 1, h0) => { placeFn(h0); const Wt = earW(c, side); if (k < 1) Wt.lerp(c.handWorld(side, V(0, 0, 0)), 1 - k); return reach(c, side, Wt, placeFn, h0); };
  const hackHook = (t, ex, o = {}) => withEar(HACK, 'l', (h) => pl(HACK, D(o.x ?? HX, 0, o.z ?? HZ), o.ry ?? 0.9, o.pose || 'idle', ex, t, { still: !!o.still, hr: [0.3, 0.98, 0.1], ...o.h, hl: h }), o.k ?? 1, o.h0 || [-0.3, 1.0, 0.3]);
  // jail marks
  const CL = J(-1.6, 0, -0.62), clerkSit = (t, ex, o = {}) => pl(CLERK, CL, o.ry ?? 0.3, 'idle', ex, t, { hl: [-0.28, 0.95, 0.12], hr: [0.28, 0.95, 0.12], ...o.h });   // she stands at workstation A (the chair has armrests)
  const handsetRest = () => { HS.visible = true; HS.position.copy(J(-1.2, 0.83, -1.03)); HS.rotation.set(-Math.PI / 2, 0, Math.PI / 2); HS.scale.setScalar(1.15); };
  const GX = 1.8, GZ = -1.25, GS = { seat: 0.62, edge: 0.12, k2cam: 0.45 };   // the guard sits on the stool at the side desk
  const friendCell = (t, ex, o = {}) => pl(FRIEND, J(o.x ?? 2.3, 0, o.z ?? -5.85), o.ry ?? Math.PI, o.pose || 'hold', ex, t, o.h || {});
  // screen content keys
  const hookScr = (t) => { const o = ease(T(0, 'jail') - 0.2, T(0, 'call') + 0.2, t); DF.draw('hk' + r2(o), (x, w, h) => jailSys(x, w, h, o)); DB.draw('db0', (x, w, h) => countySite(x, w, h, 'ewashtenavv.org')); };
  const fakeOn = (k = 1, o = {}) => DF.draw('fk' + r2(k) + JSON.stringify(o), (x, w, h) => countySite(x, w, h, 'ewashtenavv.org', { k, ...o }));
  const props0 = () => {};

  // ================================================================ 0 hook: phone to his ear, grinning; the cell on his screen slides open
  { const a = 0, jl = T(0, 'jail') - 0.12, cl = T(0, 'phone');
    shot(a, 'in', hold(a, { tg: D(-1.32, 1.36, -1.2), w: 1.45, yaw: 46, elev: 2, fov: 38 }, [{ T: jl, f: 9, w: 0.85, tg: D(-2.0, 1.12, -1.38), yaw: 40 }, { T: cl, f: 8, w: 1.3, tg: D(-1.3, 1.36, -1.2), yaw: 46 }], { push: 0.002, type: 'ms' }), (u, t) => { hookScr(t);
      hackHook(t, [[0, 'grin'], [jl, 'smug'], [cl, 'grin']], { h: { hr: [0.42, 1.2, 0.3] } }); atEar(PH, HACK, 'l'); phoneDial(t); }, S_('den', { focusOn: HACK, dofType: 'ms' })); fx(T(0, 'call'), 'sparkle', () => D(...DFc).add(V(0.12, 0.1, 0.08)), 0.45); }
  // ================================================================ 1 he never went near the jail; the jail computer says time served
  { const a = TB(1) - 0.05, it = T(1, 'its') - 0.1, tu = T(1, 'time');
    shot(a, 'in', hold(a, { tg: D(-0.4, 1.4, -1.9), w: 3.4, yaw: 18, elev: 4, fov: 40 }, [{ T: T(1, 'He', 2) - 0.1, f: 14, w: 2.8, tg: D(-0.7, 1.4, -1.7) }], { push: 0.002, type: 'ws' }), (u, t) => { hookScr(DUR);
      const k = clamp((t - a) / 1.3); X.walkTo(HACK, D(0.6, 0, -2.4), D(-0.75, 0, -1.35), k, 0, 1, 0.6, 'idle', E([[0, 'smug'], [T(1, 'He', 2), 'grin']]), t, {}); }, S_('den', { focusOn: HACK, dofType: 'ws' }));
    shot(it, 'in', hold(it, scr(JAIL, MAc, MAn, 0.9, { dy: 8, elev: 3 }), [{ T: tu - 0.1, f: 10, w: 0.66 }], { push: 0.002, type: 'cu' }), (u, t) => { const k = k01(tu, tu + 0.3, t); MA.draw('rel' + r2(k), (x, w, h) => releaseScr(x, w, h, k)); }, S_('jail', { dofType: 'ws', xf: true }));
    fx(tu + 0.1, 'sparkle', () => J(...MAc).add(V(-0.1, 0.05, 0.08)), 0.4); }
  // ================================================================ 2 Michigan 2017: the county jail; his friend locked up in cell B2
  { const a = TB(2) - 0.05, lk = T(2, 'locked') - 0.15;
    shot(a, 'in', hold(a, { tg: J(-0.5, 1.35, -1.9), w: 3.4, yaw: 14, elev: 5, fov: 42 }, [{ T: T(2, 'His') - 0.1, f: 16, w: 2.6, tg: J(1.3, 1.5, -2.9) }], { push: 0.0018, type: 'ws' }), (u, t) => { MA.draw('desk', desktop); handsetRest();
      clerkSit(t, 'focus'); const k = clamp((t - a) / 1.8); X.walkTo(GUARD, J(-0.5, 0, -3.1), J(1.45, 0, -3.3), k, 0, 1, 0, 'idle', E('bored'), t, {}); }, S_('jail', { focusOn: GUARD, dofType: 'ws', xf: true }));
    shot(lk, 'in', hold(lk, { tg: J(2.3, 1.5, -5.85), w: 1.25, yaw: 176, elev: 3, fov: 82 }, [{ T: T(2, 'county') - 0.1, f: 12, w: 1.1 }], { push: 0.0025, type: 'ms' }), (u, t) => { friendCell(t, [[0, 'sad'], [T(2, 'county'), 'worried']], { pose: 'idle' }); }, S_('jail', { focusOn: FRIEND, dofType: 'ms' })); }
  // ================================================================ 3 he builds a fake copy of the county site; w or vv?
  { const a = TB(3) - 0.05, fk = T(3, 'fake') - 0.1, rl = T(3, 'The') - 0.1, wq = T(3, 'w'), vv = T(3, "v's");
    shot(a, 'in', hold(a, { tg: D(-1.45, 1.32, -1.3), w: 1.5, yaw: 42, elev: 3, fov: 38 }, [{ T: fk, f: 9, w: 0.95, tg: D(-1.9, 1.15, -1.4), yaw: 40 }], { push: 0.002, type: 'ms' }), (u, t) => { const k = k01(T(3, 'built'), T(3, 'website'), t); fakeOn(k); DB.draw('db0', (x, w, h) => countySite(x, w, h, 'ewashtenaw.org'));
      pl(HACK, D(HX, 0, HZ), 0.7, 'idle', [[0, 'focus'], [fk, 'smug']], t, { hl: [-0.46, 1.15 + 0.03 * Math.sin(t * 9), 0.4], hr: [0.25, 1.0, 0.3] }); }, S_('den', { focusOn: HACK, dofType: 'ms', xf: true }));
    shot(rl, 'in', hold(rl, scr(DEN, DFc, DFn, 0.74), [{ T: wq - 0.12, f: 8, w: 0.7, tg: D(...DFc).add(V(0, 0.05, 0)) }, { T: vv - 0.15, f: 8, w: 0.68, tg: D(...DFc).add(V(0, -0.05, 0)) }], { push: 0.002, type: 'cu' }), (u, t) => { const kw = k01(wq - 0.05, wq + 0.25, t), kv = k01(vv - 0.05, vv + 0.25, t); DF.draw('cmp' + r2(kw) + r2(kv), (x, w, h) => compare(x, w, h, kw, kv)); }, S_('den', { dofType: 'ws' }));
    fx(wq, 'impact', () => D(...DFc).add(V(0.02, 0.07, 0.05)), 0.35); fx(vv, 'impact', () => D(...DFc).add(V(0.02, -0.06, 0.05)), 0.35); }
  // ================================================================ 4 the call: he dials; the jail desk phone rings; "Hi, it's I T..." / "Sure, no problem!"
  { const a = TB(4) - 0.05, rg = T(4, 'pretending') + 0.05, hi = T(4, 'Hi') - 0.15, su = T(4, 'Sure') - 0.15;
    shot(a, 'in', hold(a, { tg: D(-1.02, 1.52, -1.15), w: 1.4, yaw: 42, elev: 2, fov: 38 }, [{ T: T(4, 'phoned') - 0.1, f: 9, w: 0.85 }], { push: 0.0025, type: 'ms' }), (u, t) => { fakeOn(1, { button: 1 }); DB.draw('db0', (x, w, h) => countySite(x, w, h, 'ewashtenaw.org'));
      const k = ease(a + 0.1, a + 0.8, t); hackHook(t, [[0, 'focus'], [T(4, 'phoned'), 'smug']], { k, h0: [-0.2, 1.1, 0.5] }); if (k < 0.99) { inHand(PH, HACK, 'l', [-0.3, 0, 0], 1.4); } else atEar(PH, HACK, 'l'); phoneDial(t); }, S_('den', { focusOn: HACK, dofType: 'ms' }));
    shot(rg, 'in', hold(rg, { tg: J(-1.4, 1.3, -0.85), w: 1.35, yaw: -14, elev: 3, fov: 38 }, [{ T: T(4, 'computer') - 0.1, f: 10, w: 1.1, tg: J(-1.5, 1.45, -0.75) }], { push: 0.002, type: 'ms' }), (u, t) => { MA.draw('desk', desktop);
      const pk = T(4, "county's") + 0.1, k = ease(pk, pk + 0.6, t); const ring = t < pk ? 0.04 * Math.sin(t * 60) : 0;
      withEar(CLERK, 'r', (h) => clerkSit(t, [[0, 'focus'], [pk - 0.4, 'surprised'], [pk + 0.6, 'happy']], { h: { hr: h } }), k, [0.25, 0.85, 0.55]);
      if (k <= 0) { handsetRest(); HS.position.y += Math.abs(ring); HS.rotation.z += ring * 3; } else atEar(HS, CLERK, 'r', { s: 1.2 }); }, S_('jail', { focusOn: CLERK, dofType: 'ms', xf: true }));
    fx(rg + 0.1, 'impact', () => J(-1.2, 0.95, -1.03), 0.3);
    shot(hi, 'in', hold(hi, { tg: D(HX - 0.04, 1.58, HZ - 0.02), w: 1.2, yaw: 46, elev: 2, fov: 38 }, [{ T: T(4, 'open') - 0.1, f: 9, w: 1.0 }], { push: 0.003, type: 'cu' }), (u, t) => { fakeOn(1, { button: 1 }); hackHook(t, [[0, 'happy'], [T(4, 'open'), 'grin']], { h: { hr: [0.36, 1.25, 0.3] } }); atEar(PH, HACK, 'l'); }, S_('den', { focusOn: HACK, dofType: 'cu', xf: true }));
    shot(su, 'in', hold(su, { tg: J(-1.56, 1.6, -0.62), w: 1.05, yaw: -10, elev: 2, fov: 38 }, [{ T: T(4, 'problem') - 0.1, f: 8, w: 0.82 }], { push: 0.003, type: 'cu' }), (u, t) => { MA.draw('desk', desktop); withEar(CLERK, 'r', (h) => clerkSit(t, [[0, 'happy'], [T(4, 'problem'), 'grin']], { h: { hr: h, hl: [-0.3, 1.05, 0.35] } }), 1, [0.3, 1.2, 0.3]); atEar(HS, CLERK, 'r', { s: 1.2 }); }, S_('jail', { focusOn: CLERK, dofType: 'cu', xf: true }));
    fx(T(4, 'problem') + 0.1, 'sparkle', () => CLERK.head.getWorldPosition(V(0, 0, 0)).add(V(0.3, 0.2, 0.1)), 0.4); }
  // ================================================================ 5 one click: her screen opens the fake site; he is INSIDE; warrants, staff, inmates
  { const a = TB(5) - 0.05, ck = T(5, 'click'), pr = T(5, 'put') + 0.4, rd = T(5, 'search') - 0.1;
    shot(a, 'in', hold(a, scr(JAIL, MAc, MAn, 0.78, { dy: 6, elev: 2 }), [{ T: ck - 0.08, f: 6, w: 0.62 }], { push: 0.002, type: 'cu' }), (u, t) => { const dn = k01(ck, ck + 0.3, t), mv = ease(a, ck, t);
      MA.draw('mc' + r2(mv) + r2(dn), (x, w, h) => countySite(x, w, h, 'ewashtenavv.org', { button: dn > 0 ? 2 : 1, cursor: [lerp(0.3, 0.74, mv), lerp(0.45, 0.82, mv), dn] })); }, S_('jail', { dofType: 'ws', xf: true }));
    fx(ck + 0.02, 'flash', () => J(...MAc).add(V(-0.05, -0.05, 0.05)), 0.45);
    shot(pr, 'in', hold(pr, { tg: D(-1.5, 1.4, -1.15), w: 1.35, yaw: 50, elev: 2, fov: 38 }, [{ T: T(5, 'computer') - 0.05, f: 8, w: 1.05 }], { push: 0.002, type: 'ms' }), (u, t) => { const k = k01(pr, pr + 0.3, t); DF.draw('in0' + r2(k), (x, w, h) => inside(x, w, h, 0, k)); DB.draw('db1', (x, w, h) => inside(x, w, h, 0, 1));
      pl(HACK, D(HX, 0, HZ), 0.9, 'cheer', [[0, 'shock'], [pr + 0.3, 'grin']], t, {}); }, S_('den', { focusOn: HACK, dofType: 'ms', xf: true }));
    fx(pr + 0.35, 'sparkle', () => HACK.head.getWorldPosition(V(0, 0, 0)).add(V(-0.3, 0.25, 0.1)), 0.5); fx(pr + 0.15, 'glow', () => D(...DFc).add(V(0.08, 0, 0.05)), 0.6);
    const wa = T(5, 'warrants'), st = T(5, 'staff'), im = T(5, "inmate's");
    shot(rd, 'in', hold(rd, scr(DEN, DFc, DFn, 0.76), [{ T: wa - 0.1, f: 7, w: 0.72 }, { T: st - 0.1, f: 7, w: 0.7 }, { T: im - 0.12, f: 7, w: 0.68 }], { push: 0.002, type: 'cu' }), (u, t) => {
      const ks = [k01(wa - 0.05, wa + 0.3, t), k01(st - 0.05, st + 0.3, t), k01(im - 0.05, im + 0.3, t)], n = ks.filter(v => v > 0).length; DF.draw('fold' + ks.map(r2).join(','), (x, w, h) => inside(x, w, h, n || 0.001, ks)); }, S_('den', { dofType: 'ws' }));
    fx(im, 'impact', () => D(...DFc).add(V(0.08, 0, -0.15)), 0.3); }
  // ================================================================ 6 he opens his friend's file: RELEASE DATE -> EARLY
  { const a = TB(6) - 0.05, cg = T(6, 'changed') - 0.05, ea = T(6, 'early');
    shot(a, 'in', hold(a, { tg: D(-1.45, 1.32, -1.3), w: 1.4, yaw: 42, elev: 3, fov: 38 }, [], { push: 0.003, type: 'ms' }), (u, t) => { const o = k01(T(6, 'file') - 0.1, T(6, 'file') + 0.3, t); DF.draw('fl' + r2(o), (x, w, h) => fileScr(x, w, h, o, 0)); DB.draw('db1', (x, w, h) => inside(x, w, h, 0, 1));
      pl(HACK, D(HX, 0, HZ), 0.7, 'idle', [[0, 'focus'], [T(6, 'file'), 'smug']], t, { hl: [-0.46, 1.15, 0.4], hr: [0.25, 1.0, 0.3] }); }, S_('den', { focusOn: HACK, dofType: 'ms' }));
    shot(cg, 'in', hold(cg, scr(DEN, DFc, DFn, 0.72), [{ T: ea - 0.12, f: 7, w: 0.58, tg: D(...DFc).add(V(0, -0.05, 0)) }], { push: 0.002, type: 'cu' }), (u, t) => { const ch = k01(ea - 0.1, ea + 0.3, t); DF.draw('fc' + r2(ch), (x, w, h) => fileScr(x, w, h, 1, ch)); }, S_('den', { dofType: 'ws' }));
    fx(ea, 'flash', () => D(...DFc).add(V(0.043, -0.1, -0.118)), 0.35); }
  // ================================================================ 7 mystery: the jail's release board says all is fine
  { const a = TB(7) - 0.05, fi = T(7, 'fine') - 0.1;
    shot(a, 'in', hold(a, { tg: J(-2.55, 1.5, -1.25), w: 2.0, yaw: 78, elev: 3, fov: 38 }, [{ T: fi, f: 10, w: 1.55, tg: J(-2.7, 1.55, -1.5) }], { push: 0.002, type: 'fs' }), (u, t) => { BOARD.draw('bd' + r2(k01(fi, fi + 0.3, t)), (x, w, h) => boardScr(x, w, h, k01(fi, fi + 0.3, t)));
      pl(CLERK, J(-2.25, 0, -0.55), 1.6, 'point', [[0, 'happy'], [fi, 'grin']], t, { hr: [0.46, 1.5, 0.4] }); }, S_('jail', { focusOn: CLERK, dofType: 'fs', xf: true }));
    fx(fi + 0.1, 'sparkle', () => J(-2.9, 1.75, -1.5), 0.45); }
  // ================================================================ 8 you see: paper records; the guard checks the printout against the binder; "Wait. That's not right."
  { const a = TB(8) - 0.05, ck = T(8, 'checked') - 0.1, hd = T(8, 'hand'), wt = T(8, 'Wait') - 0.12;
    shot(a, 'in', hold(a, { tg: J(1.75, 1.45, -1.3), w: 2.2, yaw: 22, elev: 3, fov: 38 }, [{ T: T(8, 'go') - 0.1, f: 12, w: 1.8 }], { push: 0.002, type: 'fs' }), (u, t) => { BINDER.draw('b0', (x, w, h) => binderScr(x, w, h, 0));
      const k = clamp((t - a - 0.1) / 1.5); X.walkTo(GUARD, J(0.4, 0, -0.55), J(1.6, 0, -0.65), k, 0, 1, 1.2, 'idle', E([[0, 'bored'], [a + 1.4, 'focus']]), t, { hl: [-0.12, 1.12, 0.4] }); inHand(PRINT, GUARD, 'l', [-0.4, 0, 0], 1, [0, 0.08, 0.02]); }, S_('jail', { focusOn: GUARD, dofType: 'fs' }));
    shot(ck, 'in', hold(ck, ins({ tg: J(2.5, 0.85, -1.2), w: 0.55, yaw: 4, elev: 66, fov: 36 }), [{ T: hd - 0.15, f: 9, w: 0.42, tg: J(2.5, 0.85, -1.1) }], { push: 0.002, type: 'cu' }), (u, t) => { const k = k01(hd - 0.1, hd + 0.5, t); BINDER.draw('b' + r2(k), (x, w, h) => binderScr(x, w, h, k));
      const fy = 0.845 + 0.03; let s = 0; const Wt = J(2.44 + 0.012 * Math.sin(t * 3), fy, -1.18 + lerp(-0.12, 0, ease(ck, hd, t)));
      reach(GUARD, 'r', Wt, (h) => pl(GUARD, J(GX, 0, GZ), Math.PI / 2, 'sit', [[0, 'focus'], [hd, 'sceptical']], t, { ...GS, hr: h, hl: [-0.12, 1.12, 0.45] }), [0.25, 0.9, 0.6]); inHand(PRINT, GUARD, 'l', [-0.5, 0, 0], 1, [0, 0.08, 0.02]); }, S_('jail', { dofType: 'cu' }));
    fx(hd + 0.1, 'glow', () => J(2.5, 0.9, -1.3), 0.35);
    shot(wt, 'in', hold(wt, { tg: J(GX + 0.05, 1.36, GZ + 0.05), w: 1.0, yaw: 24, elev: 2, fov: 38 }, [{ T: T(8, "That's") - 0.1, f: 8, w: 0.82 }], { push: 0.003, type: 'cu' }), (u, t) => { BINDER.draw('b1', (x, w, h) => binderScr(x, w, h, 1));
      pl(GUARD, J(GX, 0, GZ), Math.PI / 2, 'sit', [[0, 'surprised'], [T(8, "That's"), 'angry']], t, { ...GS, hl: [-0.42, 1.05, 0.4], hr: [0.3, 1.0, 0.1] }); inHand(PRINT, GUARD, 'l', [-0.15, 0.25, 0], 1, [0, 0.1, 0.02]); }, S_('jail', { focusOn: GUARD, dofType: 'cu' }));
    fx(T(8, "That's"), 'impact', () => GUARD.head.getWorldPosition(V(0, 0, 0)).add(V(0.32, 0.22, 0.05)), 0.35); }
  // ================================================================ 9 like changing your grade on the school computer... when your teacher wrote it in pen
  { const a = TB(9) - 0.05, cg = T(9, 'changing'), wh = T(9, 'when') - 0.1, pn = T(9, 'pen');
    shot(a, 'in', hold(a, scr(JAIL, MAc, MAn, 0.78, { dy: 6, elev: 2 }), [{ T: T(9, 'grade') - 0.1, f: 8, w: 0.62 }], { push: 0.002, type: 'cu' }), (u, t) => { const k = k01(cg + 0.2, cg + 0.5, t); MA.draw('gr' + r2(k), (x, w, h) => gradeScr(x, w, h, k)); }, S_('jail', { dofType: 'ws' }));
    fx(cg + 0.3, 'sparkle', () => J(...MAc).add(V(-0.05, 0, 0.1)), 0.4);
    shot(wh, 'in', hold(wh, { tg: J(GX + 0.05, 1.3, GZ + 0.1), w: 1.1, yaw: 26, elev: 2, fov: 38 }, [{ T: pn - 0.12, f: 8, w: 0.88, tg: J(GX + 0.1, 1.25, GZ + 0.15) }], { push: 0.003, type: 'cu' }), (u, t) => { BINDER.draw('b1', (x, w, h) => binderScr(x, w, h, 1));
      pl(GUARD, J(GX, 0, GZ), Math.PI / 2, 'sit', [[0, 'smug'], [pn, 'sceptical']], t, { ...GS, hr: [0.32 + Math.sin(t * 11) * 0.06, 1.56, 0.32], hl: [-0.45, 1.05, 0.45] }); inHand(CARD, GUARD, 'l', [-0.1, 0.3, 0], 1.15, [0.04, 0.1, 0.03]); }, S_('jail', { focusOn: GUARD, dofType: 'cu' }));
    fx(pn, 'sparkle', () => CARD.getWorldPosition(V(0, 0, 0)).add(V(0.0, 0.2, 0.06)), 0.3); }
  // ================================================================ 10 the FBI; nobody got out; the hacker was Konrads Voits
  { const a = TB(10) - 0.05, nb = T(10, 'Nobody') - 0.1, nd = T(10, 'and') - 0.1, kv = T(10, 'Konrads') - 0.05;
    shot(a, 'in', hold(a, { tg: P(0, 1.65, -3.3), w: 3.5, yaw: 0, elev: 2, fov: 40 }, [{ T: T(10, 'eye') - 0.1, f: 10, w: 2.9 }], { push: 0.0025, type: 'ws' }), (u, t) => { WALL.draw('ws0', (x, w, h) => wallSite(x, w, h, 0));
      const k = clamp((t - a) / 1.3); X.walkTo(AG[0], P(-1.9, 0, -2.2), P(-0.8, 0, -3.0), k, 0, 1, 0.3, 'idle', E('focus'), t, {}); pl(AG[1], P(0.85, 0, -3.0), -0.3, 'chin', [[0, 'focus']], t, {}); }, S_('cops', { focusOn: AG[0], dofType: 'ws', xf: true }));
    fx(T(10, 'eye'), 'glow', () => P(0, 1.9, -3.95), 0.8);
    shot(nb, 'in', hold(nb, { tg: J(2.35, 1.45, -5.85), w: 1.2, yaw: 184, elev: 3, fov: 82 }, [], { push: 0.003, type: 'ms' }), (u, t) => { friendCell(t, [[0, 'worried'], [T(10, 'early'), 'sad']], { pose: 'slump' }); }, S_('jail', { focusOn: FRIEND, dofType: 'ms', xf: true }));
    shot(nd, 'in', hold(nd, { tg: P(0.1, 1.7, -3.4), w: 2.6, yaw: -6, elev: 2, fov: 38 }, [{ T: kv - 0.1, f: 9, w: 2.1, tg: P(0.8, 1.9, -3.7) }], { push: 0.002, type: 'fs' }), (u, t) => { const k = k01(kv, kv + 0.3, t); WALL.draw('ws' + r2(k), (x, w, h) => wallSite(x, w, h, k));
      pl(AG[0], P(-0.75, 0, -3.0), 0.4, 'point', [[0, 'focus'], [kv, 'smug']], t, { hr: [0.46, 1.55, 0.35] }); pl(AG[1], P(1.5, 0, -2.75), -0.5, 'idle', [[0, 'sceptical'], [kv + 0.1, 'grin']], t, {}); }, S_('cops', { focusOn: AG[0], dofType: 'fs', xf: true }));
    fx(kv + 0.1, 'flash', () => P(0.9, 1.9, -3.95), 0.6); }
  // ================================================================ 11 payoff: seven years; he ends up in a cell himself
  { const a = TB(11) - 0.05, sv = T(11, 'seven'), fr = T(11, 'He', 2) - 0.1, en = T(11, 'and') - 0.1;
    shot(a, 'in', hold(a, { tg: Q(0.55, 1.7, -2.8), w: 4.0, yaw: -20, elev: 4, fov: 40 }, [{ T: sv - 0.1, f: 12, w: 2.8, tg: Q(0.3, 1.9, -3.3) }], { push: 0.002, type: 'ws' }), (u, t) => {
      const gk = k01(sv - 0.35, sv + 0.25, t); pl(JUDGE, Q(0, 0.7, -4.62), 0, 'sit', [[0, 'focus'], [sv, 'angry']], t, { still: true, seat: 0.52, hr: [0.3, 1.25 + 0.25 * Math.abs(Math.sin(gk * Math.PI * 2)), 0.4] }); inHand(GAV, JUDGE, 'r', [0, 0, -0.3], 1.2);
      pl(HACK, Q(0.85, 0, -1.3), -0.4, 'idle', [[0, 'worried'], [sv, 'shock']], t, { still: true }); }, S_('court', { focusOn: JUDGE, dofType: 'ws', xf: true }));
    fx(sv + 0.05, 'impact', () => Q(0.35, 1.95, -4.2), 0.5);
    shot(fr, 'in', hold(fr, { tg: J(2.3, 1.5, -5.85), w: 1.25, yaw: 178, elev: 3, fov: 82 }, [{ T: T(11, 'cell') - 0.1, f: 9, w: 1.1 }], { push: 0.0025, type: 'ms' }), (u, t) => { friendCell(t, [[0, 'sad']], { pose: 'head' }); }, S_('jail', { focusOn: FRIEND, dofType: 'ms', xf: true }));
    shot(en, 'in', hold(en, { tg: J(1.4, 1.45, -5.8), w: 1.85, yaw: 0, elev: 3, fov: 90 }, [{ T: T(11, 'himself') - 0.1, f: 9, w: 1.25, tg: J(0.9, 1.55, -5.8) }], { push: 0.002, type: 'fs' }), (u, t) => {
      pl(HACKJ, J(0.75, 0, -5.85), 0, 'hold', [[0, 'worried'], [T(11, 'himself'), 'sad']], t, {}); friendCell(t, [[0, 'angry']], { pose: 'hips', x: 1.95, ry: 0 }); }, S_('jail', { focusOn: HACKJ, dofType: 'fs' }));
    fx(T(11, 'himself'), 'dust', () => J(0.8, 0.05, -5.8), 0.45); }
  // ================================================================ 12 question: would you have opened it?
  { const a = TB(12) - 0.05, op = T(12, 'opened');
    shot(a, 'in', hold(a, { tg: J(-1.4, 1.4, -0.85), w: 1.3, yaw: -16, elev: 2, fov: 38 }, [{ T: op - 0.1, f: 9, w: 1.05, tg: J(-1.52, 1.5, -0.7) }], { push: 0.003, type: 'ms' }), (u, t) => { MA.draw('mq', (x, w, h) => countySite(x, w, h, 'ewashtenavv.org', { button: 1, tag: ['FAKE', RED] })); handsetRest();
      clerkSit(t, [[0, 'sceptical'], [op, 'worried']], { h: { hl: [-0.3, 1.05, 0.35] } }); }, S_('jail', { focusOn: CLERK, dofType: 'ms', xf: true }));
    fx(op + 0.1, 'sparkle', () => J(...MAc).add(V(-0.08, 0.12, 0.08)), 0.4); }
  // what goes into what (contact check)
  X.inside = [];
}
