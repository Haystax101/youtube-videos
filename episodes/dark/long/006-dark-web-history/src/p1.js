// PART I "The Navy's hiding place" (beats p1, n1-n10): the 1990s Naval Research Lab, the return-address problem,
// onion routing on a world map, the onion logo, the lone spy who needs a crowd, Tor given away, hidden .onion sites,
// the first users, Satoshi and Bitcoin, and the hidden doorway where someone is about to open a shop.
import { W, H, INK, YEL, RED, PAPER, drawChar, camera, caption, dateTag, nameCard, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rng, rr, fillStroke, shade, cached, textOutlined } from '/prototypes/casefile2d/engine.js';
import { glowSpot, mapInsert } from '/prototypes/casefile2d/sets.js';
import { FLOOR, room, plant, tableSide, laptopSide, cabinet, serverRack, wallClock, frameArt } from '/prototypes/casefile2d/sets2.js';
import { bubble } from '/prototypes/casefile2d/sets3.js';
import { torchHold, mugHold } from '/prototypes/casefile2d/sets7.js';
import { NAVY, AGENT, CROWD, T, bg, deskBg, walkTo, idle, btc, stamp, cross, tick, onion, envelope, partCard } from './common.js';

// ================= cast for this part (ids 880+) =================
const SAILOR = { name: 'Sailor', hair: 'short', hairColor: '#4a3220', outfit: 'shirt', color: '#f4f2ea', legs: '#f4f2ea', shoes: '#15161a', id: 880 };
const SPY = { name: 'Spy', hair: 'short', hairColor: '#2a1c16', outfit: 'suit', color: '#b08a5a', legs: '#3a342c', tie: '#2a2a2a', shirt: '#e8e2d2', id: 881 };
const WATCHER = { name: 'Watcher', hair: 'short', hairColor: '#1e1612', outfit: 'suit', color: '#3b3f4a', legs: '#2a2c33', tie: '#7a2a2a', shirt: '#d8d2c4', stubble: true, id: 882 };
const OFFICER = { name: 'Officer', hair: 'short', hairColor: '#5a3a22', outfit: 'suit', color: '#1d2a44', legs: '#1d2a44', tie: '#15161a', shirt: '#f4f2ea', id: 883 };
const SATOSHI = { name: 'Satoshi', hair: 'bald', hairColor: '#111', outfit: 'hoodie', color: '#2a3040', legs: '#1c1f28', id: 884 };
const OPENER = { name: 'Opener', hair: 'bald', hairColor: '#111', outfit: 'hoodie', color: '#2f3a32', legs: '#1c1f22', id: 885 };
const THUG1 = { name: 'Thug1', hair: 'buzz', hairColor: '#2a1c16', outfit: 'hoodie', color: '#4a2f3a', legs: '#22232a', stubble: true, id: 886 };
const THUG2 = { name: 'Thug2', hair: 'beanie', capColor: '#2b3a2f', hairColor: '#111', outfit: 'hoodie', color: '#3a3f2a', legs: '#26262a', id: 887 };
const ACTIVIST = { name: 'Activist', hair: 'long', hairColor: '#b0602a', outfit: 'tee', color: '#c45a6a', legs: '#3a4a63', id: 888 };
const REPORTER = { name: 'Reporter', hair: 'side', hairColor: '#2a1c16', outfit: 'shirt', color: '#8fb0cf', legs: '#2f3440', glasses: false, stubble: true, id: 889 };
const BOFFIN = { name: 'Boffin', hair: 'messy', hairColor: '#8a5a32', outfit: 'shirt', color: '#f2f2ee', legs: '#3a3f4a', glasses: true, id: 890 };
const BANKER = { name: 'Banker', hair: 'side', hairColor: '#c9c4b8', outfit: 'suit', color: '#2f3440', legs: '#24262c', tie: '#8c2f2a', glasses: true, id: 891 };
const GRANNY = { name: 'Granny', hair: 'long', hairColor: '#d4d2cc', outfit: 'shirt', color: '#b56a8a', legs: '#4a4f5a', glasses: true, id: 892 };
const USER = CROWD(4);

// ================= small helpers =================
const typing = (t, sp = 26) => [1.2 + Math.sin(t * sp) * 0.09, 1.28 + Math.sin(t * sp + 1.7) * 0.09];
const headY = (o, t) => -236 - (o.walk ? Math.abs(Math.sin(o.walk * Math.PI)) * 6 : Math.sin(t * 1.7 + (o.id || 0)) * 1.2);
const bodyY = (o, t) => -(o.walk ? Math.abs(Math.sin(o.walk * Math.PI)) * 6 : Math.sin(t * 1.7 + (o.id || 0)) * 1.2);
function onHead(c, o, t, fn) { const s = o.s ?? 1, f = o.face ?? 0; c.save(); c.translate(o.x, o.y); c.scale(s, s); c.translate(f * 4, headY(o, t)); fn(c, f); c.restore(); }
function onBody(c, o, t, fn) { const s = o.s ?? 1, f = o.face ?? 0; c.save(); c.translate(o.x, o.y); c.scale(s, s); c.translate(0, bodyY(o, t)); fn(c, f); c.restore(); }
// screen position of a world point under camera(c0 -> c1, k)
const scr = (c0, c1, k, x, y) => { const e = easeInOut(k), cx = lerp(c0.x, c1.x, e), cy = lerp(c0.y, c1.y, e), z = lerp(c0.z, c1.z, e); return [W / 2 + (x - cx) * z, H / 2 + (y - cy) * z]; };
const tag = (c, s, x, y, k, o = {}) => { if (k <= 0) return; const p = pop(clamp(k / 0.35)); c.save(); c.translate(x, y); c.scale(p, p); c.rotate(o.rot || 0); const sz = o.size || 44; c.font = `${sz}px "Lilita One"`; const w = c.measureText(s).width + 48, h = sz + 30;
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -w / 2 + 5, -h / 2 + 6, w, h, 10); c.fill(); rr(c, -w / 2, -h / 2, w, h, 10); fillStroke(c, o.bg || '#fbf7ea', INK, 4); T(c, s, 0, 3, `${sz}px "Lilita One"`, o.color || INK); c.restore(); };
const qmark = (c, x, y, k, s = 1, col = '#fbf7ea') => { if (k <= 0) return; const p = pop(clamp(k / 0.35)); c.save(); c.translate(x, y + Math.sin(k * 3) * 6); c.scale(p * s, p * s); textOutlined(c, '?', 0, 0, { size: 110, fill: col, lw: 12 }); c.restore(); };

// ---------- held props (arm-local: hand at (0, 76)) ----------
const phoneHold = (c) => { c.save(); c.translate(0, 80); c.rotate(0.25); rr(c, -13, -26, 26, 52, 6); fillStroke(c, '#22262e', INK, 3); c.fillStyle = '#7fd0ff'; c.fillRect(-9, -21, 18, 38); c.restore(); };
const laptopHold = (c) => { c.save(); c.translate(0, 84); c.rotate(-0.4); rr(c, -34, -6, 68, 12, 3); fillStroke(c, '#9aa1a8', INK, 2.5); rr(c, -32, -48, 60, 42, 4); fillStroke(c, '#b8bec6', INK, 2.5); c.restore(); };
const briefHold = (c) => { c.save(); c.translate(0, 92); rr(c, -34, 0, 68, 50, 5); fillStroke(c, '#5a3a24', INK, 3); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, 2, 12, Math.PI, 0); c.stroke(); c.fillStyle = '#d8b65a'; c.fillRect(-26, 18, 8, 6); c.fillRect(18, 18, 8, 6); c.restore(); };
const signHold = (txt, col = '#fbf7ea') => (c) => { c.save(); c.translate(0, 66); rr(c, -5, 0, 10, 150, 3); fillStroke(c, '#8a5a34', INK, 2.5); c.translate(0, 205); c.rotate(Math.PI); rr(c, -115, -56, 230, 112, 6); fillStroke(c, col, INK, 3.5); T(c, txt[0], 0, -20, '40px "Lilita One"', RED); T(c, txt[1], 0, 24, '34px "Lilita One"', INK); c.restore(); };
const boxHold = (c) => { c.save(); c.translate(0, 90); c.rotate(-0.2); torBox(c, 0, 0, 0.42); c.restore(); };
const stampHold = (c) => { c.save(); c.translate(0, 70); rr(c, -9, 0, 18, 46, 6); fillStroke(c, '#8a5a34', INK, 3); rr(c, -34, 44, 68, 24, 4); fillStroke(c, '#3a3f48', INK, 3); rr(c, -38, 66, 76, 12, 3); fillStroke(c, RED, INK, 2.5); c.restore(); };
const glassHold = (c) => { c.save(); c.translate(0, 80); c.rotate(-0.5); rr(c, -6, 0, 12, 46, 4); fillStroke(c, '#5a3a24', INK, 2.5); c.beginPath(); c.arc(0, 74, 30, 0, 7); c.fillStyle = 'rgba(190,230,255,.45)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#c9a65a'; c.lineWidth = 4; c.stroke(); c.restore(); };

// ---------- hats and face props ----------
const fedora = (c) => { c.beginPath(); c.ellipse(0, -46, 86, 16, 0, 0, 7); fillStroke(c, '#5a4632', INK, 3.5); c.beginPath(); c.moveTo(-50, -48); c.lineTo(-44, -100); c.quadraticCurveTo(0, -114, 44, -100); c.lineTo(50, -48); c.closePath(); fillStroke(c, '#6a5238', INK, 3.5); c.fillStyle = '#2a2018'; c.fillRect(-49, -64, 98, 14); };
const shades = (c, f) => { [-18, 18].forEach(x => { rr(c, x + f * 10 - 15, -14, 30, 20, 6); fillStroke(c, '#16181c', INK, 2.5); }); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-3 + f * 10, -6); c.lineTo(3 + f * 10, -6); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; [-18, 18].forEach(x => c.fillRect(x + f * 10 - 10, -10, 8, 4)); };
const dixie = (c) => { c.beginPath(); c.moveTo(-42, -42); c.quadraticCurveTo(-40, -84, 0, -86); c.quadraticCurveTo(40, -84, 42, -42); c.closePath(); fillStroke(c, '#fbfaf4', INK, 3.5); rr(c, -52, -52, 104, 16, 8); fillStroke(c, '#f0eee4', INK, 3); };
const flatCap = (c, f) => { c.beginPath(); c.moveTo(-60, -22); c.quadraticCurveTo(-62, -74, 0, -76); c.quadraticCurveTo(62, -74, 60, -22); c.closePath(); fillStroke(c, '#4a4a52', INK, 3.5); c.beginPath(); c.ellipse(f * 26, -24, 50, 11, 0, 0, 7); fillStroke(c, '#3a3a42', INK, 3); };
const officerCap = (c, f) => { c.beginPath(); c.ellipse(0, -66, 70, 20, 0, 0, 7); fillStroke(c, '#fbfaf4', INK, 3.5); rr(c, -56, -64, 112, 26, 6); fillStroke(c, '#1d2a44', INK, 3); c.beginPath(); c.ellipse(f * 14, -36, 54, 9, 0, 0, 7); fillStroke(c, '#15161a', INK, 3); c.beginPath(); c.arc(0, -52, 9, 0, 7); fillStroke(c, '#d8b65a', INK, 2); };
const binos = (c, f) => { c.save(); c.translate(f * 12, -4); [-18, 18].forEach(x => { rr(c, x - 14, -16, 28, 34, 6); fillStroke(c, '#26292f', INK, 3); c.beginPath(); c.arc(x, -16, 12, 0, 7); fillStroke(c, '#5a7a9a', INK, 2.5); }); rr(c, -6, -8, 12, 14, 3); fillStroke(c, '#3a3d44', INK, 2); c.restore(); };
const sweat = (c, t) => { c.fillStyle = '#9fd8ff'; c.strokeStyle = INK; c.lineWidth = 2; [[52, -30, 0], [-58, -10, 1.3]].forEach(([x, y, ph]) => { const q = (t * 0.8 + ph) % 1, yy = y + q * 40; c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(x, yy - 12); c.quadraticCurveTo(x + 8, yy, x, yy + 6); c.quadraticCurveTo(x - 8, yy, x, yy - 12); c.fill(); c.stroke(); }); c.globalAlpha = 1; };
const pressBadge = (c) => { rr(c, -36, -150, 34, 40, 3); fillStroke(c, '#fbf7ec', INK, 2.5); T(c, 'PRESS', -19, -136, '900 9px "Nunito"', RED); c.fillStyle = '#7a8090'; c.fillRect(-32, -126, 26, 3); c.fillRect(-32, -120, 20, 3); c.strokeStyle = '#2a6fd5'; c.lineWidth = 3; c.beginPath(); c.moveTo(-24, -150); c.lineTo(-10, -182); c.stroke(); };
const flagPin = (c) => { rr(c, -36, -154, 24, 16, 2); c.fillStyle = '#efe6d2'; c.fill(); c.fillStyle = '#b3392e'; for (let i = 0; i < 3; i++) c.fillRect(-36, -154 + i * 6, 24, 3); c.fillStyle = '#2b3d6b'; c.fillRect(-36, -154, 10, 8); c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(-36, -154, 24, 16); };
const navyCollar = (c) => { c.beginPath(); c.moveTo(-30, -184); c.lineTo(30, -184); c.lineTo(0, -146); c.closePath(); fillStroke(c, '#22345e', INK, 2.5); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-22, -180); c.lineTo(0, -154); c.lineTo(22, -180); c.stroke(); c.fillStyle = '#15161a'; c.beginPath(); c.moveTo(-6, -150); c.lineTo(6, -150); c.lineTo(0, -132); c.closePath(); c.fill(); };
const labCoat = (c) => { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, -182); c.lineTo(-8, -110); c.moveTo(20, -182); c.lineTo(8, -110); c.stroke(); rr(c, 16, -120, 22, 26, 3); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fillStyle = '#3a6fd5'; c.fillRect(20, -126, 4, 12); };

// ---------- characters with extras ----------
const sailor = (c, o, t) => { const p = { ...SAILOR, ...o }; drawChar(c, p, t); onBody(c, p, t, navyCollar); onHead(c, p, t, dixie); };
const spy = (c, o, t) => { const p = { ...SPY, ...o }; drawChar(c, p, t); onBody(c, p, t, flagPin); onHead(c, p, t, (cc, f) => { shades(cc, f); fedora(cc); }); };
const watcher = (c, o, t, up = 1) => { const p = { ...WATCHER, ...o }; if (up) p.arms = [2.55 + Math.sin(t * 1.3) * 0.03, 2.6]; drawChar(c, p, t); onHead(c, p, t, (cc, f) => { flatCap(cc, f); if (up) binos(cc, f); }); };
const officer = (c, o, t) => { const p = { ...OFFICER, ...o }; drawChar(c, p, t); onBody(c, p, t, (cc) => { cc.fillStyle = '#d8b65a'; [-30, 30].forEach(x => cc.fillRect(x - 12, -180, 24, 6)); cc.fillStyle = '#d8b65a'; cc.fillRect(-40, -78, 22, 4); cc.fillRect(18, -78, 22, 4); }); onHead(c, p, t, officerCap); };
// hooded figure whose face stays in shadow (identity unknown)
function hooded(c, o, t, rim = 'rgba(120,200,255,.8)') {
  const p = { ...o }; drawChar(c, p, t);
  onHead(c, p, t, (cc, f) => {
    const col = p.color;
    const hood = () => { cc.beginPath(); cc.moveTo(-86, 84); cc.bezierCurveTo(-100, -6, -76, -84, f * 10, -100); cc.bezierCurveTo(76, -84, 100, -6, 86, 84); cc.quadraticCurveTo(0, 100, -86, 84); cc.closePath(); };
    cc.save(); hood(); cc.ellipse(f * 8, 12, 48, 56, 0, 0, 7); cc.fillStyle = shade(col, 1.12); cc.fill('evenodd'); cc.restore();
    hood(); cc.strokeStyle = INK; cc.lineWidth = 4; cc.stroke(); cc.save(); hood(); cc.clip(); cc.fillStyle = 'rgba(0,0,0,.18)'; cc.fillRect(30, -110, 80, 200); cc.restore();
    cc.beginPath(); cc.ellipse(f * 8, 10, 50, 56, 0, 0, 7); const g = cc.createRadialGradient(f * 8, 20, 4, f * 8, 10, 60); g.addColorStop(0, '#05070a'); g.addColorStop(1, '#141822'); cc.fillStyle = g; cc.fill(); cc.lineWidth = 3; cc.stroke();
    cc.strokeStyle = rim; cc.lineWidth = 4; cc.beginPath(); cc.ellipse(f * 8, 10, 46, 52, 0, -0.9 + (f >= 0 ? 0 : Math.PI), 0.9 + (f >= 0 ? 0 : Math.PI)); cc.stroke();
    cc.strokeStyle = 'rgba(0,0,0,.3)'; cc.lineWidth = 3; cc.beginPath(); cc.moveTo(f * 10, -98); cc.quadraticCurveTo(f * 6, -70, f * 8, -44); cc.stroke();
  });
}

// ================= props =================
function anchor(c, x, y, s = 1, col = '#d8b65a') {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  const path = () => { c.beginPath(); c.arc(0, -92, 16, 0, 7); c.moveTo(0, -76); c.lineTo(0, 86); c.moveTo(-46, -52); c.lineTo(46, -52); c.moveTo(-74, 30); c.quadraticCurveTo(-70, 92, 0, 92); c.quadraticCurveTo(70, 92, 74, 30); };
  c.strokeStyle = INK; c.lineWidth = 26; path(); c.stroke(); c.strokeStyle = col; c.lineWidth = 15; path(); c.stroke();
  [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(sd * 74, 6); c.lineTo(sd * 94, 46); c.lineTo(sd * 56, 40); c.closePath(); fillStroke(c, col, INK, 4); });
  c.restore();
}
function anchorPlaque(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.arc(0, 0, 110, 0, 7); fillStroke(c, '#d8b65a', INK, 5); c.beginPath(); c.arc(0, 0, 94, 0, 7); fillStroke(c, '#1d2a52', INK, 3);
  c.strokeStyle = 'rgba(216,182,90,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 84, 0, 7); c.stroke(); anchor(c, 0, 4, 0.62, '#e8c66a');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillStyle = '#e8c66a'; c.beginPath(); c.arc(Math.cos(a) * 102, Math.sin(a) * 102, 3, 0, 7); c.fill(); } c.restore(); }
// waving US flag, top-left at x,y, w wide
function usFlag(c, x, y, w, t) {
  const h = w * 0.58, n = 12, sw = w / n;
  for (let i = 0; i < n; i++) { const dy = Math.sin(t * 3 - i * 0.55) * (i / n) * w * 0.05, xx = x + i * sw;
    for (let s = 0; s < 13; s++) { c.fillStyle = s % 2 ? '#f4f0e6' : '#c0392e'; c.fillRect(xx, y + dy + s * h / 13, sw + 1, h / 13 + 1); }
    if (i < n * 0.42) { c.fillStyle = '#26386a'; c.fillRect(xx, y + dy, sw + 1, h * 7 / 13); c.fillStyle = '#fff'; for (let r = 0; r < 4; r++) if ((i + r) % 2 === 0) { c.beginPath(); c.arc(xx + sw / 2, y + dy + 8 + r * h * 0.13, Math.max(1.5, w * 0.012), 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(0,0,0,.10)'; if (Math.sin(t * 3 - i * 0.55) > 0.3) c.fillRect(xx, y + dy, sw + 1, h); }
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y + Math.sin(t * 3) * 0, w, h + Math.sin(t * 3 - n * 0.55) * w * 0.05);
}
function flagPole(c, x, y0, y1, t, w = 150) { rr(c, x - 5, y0, 10, y1 - y0, 4); fillStroke(c, '#c9a65a', INK, 2.5); c.beginPath(); c.arc(x, y0, 9, 0, 7); fillStroke(c, '#e8c66a', INK, 2.5); usFlag(c, x + 5, y0 + 8, w, t); }
function warship(c, x, y, s, t, col = '#8b96a2') {
  c.save(); c.translate(x, y); c.scale(s, s);
  // mast + radar
  rr(c, -46, -270, 10, 130, 3); fillStroke(c, shade(col, .7), INK, 2.5); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-74, -236); c.lineTo(-8, -236); c.moveTo(-64, -206); c.lineTo(-18, -206); c.stroke();
  const rw = 34 * Math.abs(Math.cos(t * 2)) + 4; c.beginPath(); c.ellipse(-41, -282, rw, 9, 0, 0, 7); fillStroke(c, '#d8dde2', INK, 2.5);
  c.fillStyle = '#c0392e'; c.beginPath(); c.moveTo(-36, -262); c.lineTo(-4 + Math.sin(t * 4) * 3, -256); c.lineTo(-36, -250); c.fill();
  // superstructure
  rr(c, -170, -150, 220, 112, 4); fillStroke(c, shade(col, 1.08), INK, 3.5); rr(c, -120, -196, 130, 50, 4); fillStroke(c, shade(col, 1.14), INK, 3.5);
  c.fillStyle = '#1e2a36'; for (let i = 0; i < 5; i++) c.fillRect(-110 + i * 24, -184, 16, 14); for (let i = 0; i < 7; i++) c.fillRect(-156 + i * 30, -126, 18, 12);
  rr(c, 70, -124, 54, 86, 4); fillStroke(c, shade(col, .9), INK, 3.5); c.fillStyle = '#2a3036'; c.fillRect(70, -124, 54, 14);
  // gun
  rr(c, 180, -70, 60, 30, 8); fillStroke(c, shade(col, 1.05), INK, 3); c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(230, -60); c.lineTo(300, -74); c.stroke(); c.strokeStyle = shade(col, .9); c.lineWidth = 5; c.stroke();
  // hull
  c.beginPath(); c.moveTo(-320, -42); c.lineTo(300, -42); c.lineTo(360, -78); c.lineTo(334, 6); c.lineTo(-290, 6); c.closePath(); fillStroke(c, col, INK, 4);
  c.save(); c.clip(); c.fillStyle = shade(col, .72); c.fillRect(-330, -12, 700, 30); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-330, -42, 700, 6); c.restore();
  T(c, '57', 250, -28, '30px "Lilita One"', '#f4f2ea');
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.beginPath(); for (let i = -300; i <= 330; i += 20) { const yy = 8 + Math.sin(i * 0.08 + t * 3) * 3; i === -300 ? c.moveTo(i, yy) : c.lineTo(i, yy); } c.stroke();
  c.restore();
}
function crt(c, x, y, s, screen) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -70, -18, 140, 18, 4); fillStroke(c, '#d6cdb4', INK, 3); rr(c, -40, -34, 80, 18, 3); fillStroke(c, '#cfc6ac', INK, 3);
  rr(c, -120, -226, 240, 194, 18); fillStroke(c, '#e6dec7', INK, 4); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(84, -214, 28, 172);
  rr(c, -100, -208, 200, 150, 16); fillStroke(c, '#0d1f17', INK, 3);
  c.save(); rr(c, -100, -208, 200, 150, 16); c.clip(); if (screen) screen(c, -100, -208, 200, 150); c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.ellipse(-40, -184, 100, 40, -0.3, 0, 7); c.fill(); c.restore();
  c.fillStyle = '#5fe08a'; c.beginPath(); c.arc(92, -46, 4, 0, 7); c.fill(); rr(c, -30, -52, 60, 8, 2); c.fillStyle = '#b8af96'; c.fill();
  c.restore();
}
const termScreen = (lines, col = '#7dffb0', bgc = '#0d1f17', size = 15) => (c, x, y, w, h) => { c.fillStyle = bgc; c.fillRect(x, y, w, h); glowSpot(c, x + w / 2, y + h / 2, w * 0.7, 'rgba(90,255,160,.12)'); lines.forEach((l, i) => T(c, l, x + 14, y + 22 + i * (size + 6), `${size}px "Special Elite"`, col, 'left')); };
function tower(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -46, -200, 92, 200, 6); fillStroke(c, '#e2dac2', INK, 3.5); rr(c, -34, -184, 68, 18, 2); fillStroke(c, '#cfc6ac', INK, 2); rr(c, -34, -158, 68, 18, 2); fillStroke(c, '#cfc6ac', INK, 2); rr(c, -24, -128, 48, 8, 2); fillStroke(c, '#9a927c', INK, 2); c.fillStyle = '#5fe08a'; c.beginPath(); c.arc(26, -30, 4, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.1)'; for (let i = 0; i < 6; i++) c.fillRect(-30, -90 + i * 10, 60, 4); c.restore(); }
function keyboard(c, x, top) { rr(c, x - 80, top - 12, 160, 12, 3); fillStroke(c, '#d8d0b8', INK, 2.5); }
function torBox(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -80, -100, 160, 200, 8); fillStroke(c, '#7d4698', INK, 4); rr(c, -80, -100, 160, 40, 8); fillStroke(c, '#5a2f72', INK, 3); T(c, 'TOR', 0, -79, '30px "Lilita One"', '#fff'); onion(c, 0, 18, 0.62); T(c, 'FREE', 0, 78, '26px "Lilita One"', YEL); c.restore(); }
// coloured encryption layers around a sealed message. ks[i] = appear 0..1 (0 = inner blue), peel[i] = 0..1 peeled away
const LAYER = ['#3a7bd5', '#3fae5e', '#d9483b'];
function padlock(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.arc(0, -8, 11, Math.PI, 0); c.stroke(); c.strokeStyle = '#e8e2d2'; c.lineWidth = 4; c.stroke(); rr(c, -16, -8, 32, 26, 4); fillStroke(c, YEL, INK, 3); c.fillStyle = INK; c.fillRect(-2, 0, 4, 9); c.restore(); }
function pkg(c, x, y, s, ks, peel = [0, 0, 0], o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 2; i >= 0; i--) { const a = clamp(ks[i] ?? 0); if (a <= 0) continue; const w = 300 + 96 * (i + 1), h = 200 + 78 * (i + 1), pl = clamp(peel[i] || 0); if (pl >= 1) continue;
    const draw = () => { rr(c, -w / 2, -h / 2, w, h, 34); fillStroke(c, LAYER[i], INK, 5); c.save(); rr(c, -w / 2, -h / 2, w, h, 34); c.clip(); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(-w / 2, -h / 2, w, 22); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-w / 2, h / 2 - 18, w, 18);
      c.fillStyle = 'rgba(255,255,255,.18)'; for (let j = 0; j < 14; j++) T(c, hash(j * 7 + i) > .5 ? '1' : '0', -w / 2 + 16 + hash(j + i * 13) * (w - 32), -h / 2 + 12 + ((j % 2) ? h - 30 : 0) + 4, '16px "Special Elite"', 'rgba(255,255,255,.4)'); c.restore();
      padlock(c, w / 2 - 26, -h / 2 + 26, 0.9); };
    if (pl > 0) { [-1, 1].forEach(sd => { c.save(); c.globalAlpha = 1 - pl; c.translate(sd * pl * 260, pl * 120 - pl * pl * 40); c.rotate(sd * pl * 0.8); c.beginPath(); c.rect(sd < 0 ? -w : 0, -h, w, h * 2); c.clip(); draw(); c.restore(); }); }
    else { c.save(); const p = pop(a); c.scale(p, p); draw(); c.restore(); }
  }
  if (!o.noEnv) envelope(c, 0, 0, 1, { sealed: true, label: o.label || '' });
  c.restore();
}
function browser(c, x, y, w, h, o = {}) {
  const tor = clamp(o.tor || 0), chrome = tor > 0.5 ? '#3b2457' : '#d8dce2';
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 12, y + 14, w, h, 14); c.fill(); rr(c, x, y, w, h, 14); fillStroke(c, '#f6f7f9', INK, 5);
  c.save(); rr(c, x, y, w, 128, 14); c.clip(); c.fillStyle = chrome; c.fillRect(x, y, w, 128); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 128); c.lineTo(x + w, y + 128); c.stroke();
  [['#e06a5a', 0], ['#e8c25a', 1], ['#6ab06a', 2]].forEach(([cc, i]) => { c.beginPath(); c.arc(x + 32 + i * 30, y + 30, 9, 0, 7); fillStroke(c, cc, INK, 2); });
  rr(c, x + 130, y + 10, 300, 42, 8); fillStroke(c, tor > 0.5 ? '#5a3f7a' : '#f6f7f9', INK, 2);
  if (tor > 0.5) { onion(c, x + 158, y + 32, 0.2); T(c, 'Tor Browser', x + 182, y + 32, '800 24px "Nunito"', '#fff', 'left'); } else T(c, 'New Tab', x + 150, y + 32, '800 24px "Nunito"', '#3a4050', 'left');
  rr(c, x + 24, y + 66, w - 48, 48, 24); fillStroke(c, '#fff', INK, 2.5);
  return [x + 8, y + 136, w - 16, h - 144];
}

// ================= sets =================
function sky(c, top, bot, y1) { const g = c.createLinearGradient(0, -400, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(-400, -400, W + 800, y1 + 400); }
function cloud(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); const sh = () => { c.beginPath(); c.arc(-50, 10, 34, 0, 7); c.moveTo(46, -8); c.arc(0, -8, 46, 0, 7); c.moveTo(88, 8); c.arc(52, 8, 36, 0, 7); c.rect(-84, 10, 170, 34); }; sh(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.fillStyle = '#fbfdff'; sh(); c.fill(); c.fillStyle = 'rgba(150,180,210,.25)'; c.fillRect(-84, 30, 170, 14); c.restore(); }
function gull(c, x, y, t, s = 1) { const f = Math.sin(t * 7) * 10; c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26, -f); c.quadraticCurveTo(-12, -14, 0, 0); c.quadraticCurveTo(12, -14, 26, -f); c.stroke(); c.restore(); }
function sea(c, t, y0, y1) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#3f8fbf'); g.addColorStop(1, '#2a6f9f'); c.fillStyle = g; c.fillRect(-400, y0, W + 800, y1 - y0); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const yy = y0 + 12 + i * (y1 - y0) / 14, ox = (t * 20 + i * 70) % 160; c.beginPath(); for (let x = -400 - ox; x < W + 400; x += 160) { c.moveTo(x, yy); c.lineTo(x + 50, yy); } c.stroke(); } }
// exterior: the lab building by the water, mid 1990s
function navalBase(c, t) {
  sky(c, '#6fb7e8', '#e3f0f2', 600); c.beginPath(); c.arc(420, 140, 50, 0, 7); c.fillStyle = '#fff2c0'; c.fill(); glowSpot(c, 420, 140, 240, 'rgba(255,240,190,.6)');
  [[180, 120, 0.9], [760, 70, 0.7], [1250, 140, 0.8]].forEach(([x, y, s], i) => cloud(c, x + ((t * 6 * (i + 1)) % 200) - 100, y, s));
  c.fillStyle = '#7fa38a'; c.beginPath(); c.moveTo(-400, 560); for (let x = -400; x <= 1100; x += 80) c.lineTo(x, 530 + Math.sin(x * 0.01) * 18); c.lineTo(1100, 600); c.lineTo(-400, 600); c.fill();
  sea(c, t, 560, 720);
  warship(c, 640, 600, 0.55, t + 1, '#9aa5b0'); warship(c, 380, 688, 0.95, t);
  // quay
  c.fillStyle = '#a49c8a'; c.fillRect(-400, 712, 1600, 40); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-400, 712, 1600, 40); for (let x = -300; x < 1200; x += 180) { rr(c, x, 696, 22, 20, 5); fillStroke(c, '#3a3d44', INK, 2.5); }
  // building
  const bx = 980, by = 210;
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(bx - 20, by + 20, 1400, FLOOR - by); rr(c, bx, by, 1400, FLOOR - by, 4); fillStroke(c, '#dccaa3', INK, 4);
  c.fillStyle = 'rgba(0,0,0,.07)'; for (let y = by + 20; y < FLOOR; y += 26) c.fillRect(bx, y, 1400, 2);
  rr(c, bx - 14, by - 26, 1428, 30, 3); fillStroke(c, '#bfae88', INK, 3);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const wx = bx + 60 + i * 150, wy = by + 50 + r * 130; if (wx > 1240 && wx < 1560 && r === 2) continue; rr(c, wx, wy, 96, 84, 3); fillStroke(c, '#5b8fb0', INK, 3); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(wx + 8, wy + 76); c.lineTo(wx + 40, wy + 8); c.lineTo(wx + 58, wy + 8); c.lineTo(wx + 26, wy + 76); c.fill(); c.strokeStyle = '#e8dcc0'; c.lineWidth = 5; c.beginPath(); c.moveTo(wx + 48, wy); c.lineTo(wx + 48, wy + 84); c.stroke(); }
  // entrance + sign
  rr(c, 1250, 560, 300, FLOOR - 560, 3); fillStroke(c, '#c4b28c', INK, 3.5); rr(c, 1300, 610, 200, FLOOR - 610, 3); fillStroke(c, '#5b8fb0', INK, 3); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(1400, 610); c.lineTo(1400, FLOOR); c.stroke();
  rr(c, 1080, 470, 640, 74, 6); fillStroke(c, '#1d2a52', INK, 4); T(c, 'NAVAL RESEARCH LABORATORY', 1400, 509, '40px "Lilita One"', '#e8c66a');
  anchorPlaque(c, 1170, 380, 0.6);
  // steps + plaza
  for (let i = 0; i < 3; i++) { rr(c, 1230 - i * 20, FLOOR - 10 + i * 0, 340 + i * 40, 10, 2); fillStroke(c, '#cfc6b2', INK, 2); }
  c.fillStyle = '#c8c0ae'; c.fillRect(-400, 752, W + 800, 500); c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 2; for (let y = 790; y < H + 100; y += 42) { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); } for (let x = -400; x < W + 400; x += 140) { c.beginPath(); c.moveTo(x, 752); c.lineTo(x - 80, H + 100); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(980, FLOOR, 1400, 16);
  flagPole(c, 1020, 120, FLOOR, t, 170);
  // hedges along the building
  for (let x = 1600; x < 2300; x += 110) { c.beginPath(); c.ellipse(x, FLOOR - 20, 64, 40, 0, Math.PI, 0); fillStroke(c, '#4f7f55', INK, 3); }
  gull(c, 200 + (t * 40) % 900, 260 + Math.sin(t) * 20, t, 0.9); gull(c, 600 + (t * 30) % 700, 200 + Math.sin(t * 1.3) * 16, t + 0.4, 0.7);
}
function seaWindow(c, x, y, w, h, t) {
  c.save(); rr(c, x, y, w, h, 4); c.clip(); sky(c, '#7fc4ee', '#e3f0f2', y + h * 0.55); c.fillStyle = '#7fa38a'; c.fillRect(x, y + h * 0.5, w, 16); sea(c, t, y + h * 0.55, y + h + 10); warship(c, x + w * 0.55, y + h * 0.82, 0.42, t); gull(c, x + 60 + (t * 30) % (w - 100), y + 50, t, 0.6); c.restore();
  c.lineWidth = 14; c.strokeStyle = '#e9e1cf'; c.strokeRect(x, y, w, h); c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(x - 7, y - 7, w + 14, h + 14); c.lineWidth = 8; c.strokeStyle = '#e9e1cf'; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
  // blinds
  c.fillStyle = 'rgba(240,236,224,.9)'; for (let i = 0; i < 5; i++) c.fillRect(x, y + i * 12, w, 7);
}
// the 1990s lab interior. o.wx window x, o.board whiteboard fn, o.plaque x
function lab(c, t, o = {}) {
  room(c, t, { wall: '#d5dfd4', wall2: '#7f9a8c', wainscot: 640, floor: '#8c8578', tiles: true, items: (cc) => {
    // ceiling with fluorescent panels
    cc.fillStyle = '#eceee8'; cc.fillRect(-400, -400, W + 800, 440); cc.strokeStyle = INK; cc.lineWidth = 3; cc.beginPath(); cc.moveTo(-400, 40); cc.lineTo(W + 400, 40); cc.stroke();
    [200, 760, 1320, 1880].forEach(x => { rr(cc, x - 120, 10, 240, 22, 4); fillStroke(cc, '#fffbe8', INK, 2.5); glowSpot(cc, x, 60, 260, 'rgba(255,250,220,.35)'); });
    // cable tray
    cc.fillStyle = '#9aa1a8'; cc.fillRect(-400, 62, W + 800, 14); cc.strokeRect(-400, 62, W + 800, 14); ['#3a6fd5', '#d9483b', '#e8c25a'].forEach((col, i) => { cc.strokeStyle = col; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(-400, 82 + i * 5); for (let x = -400; x < W + 400; x += 200) cc.quadraticCurveTo(x + 100, 96 + i * 5, x + 200, 82 + i * 5); cc.stroke(); });
    if (o.wx != null) seaWindow(cc, o.wx, 170, o.ww || 380, 300, t);
    if (o.plaque != null) anchorPlaque(cc, o.plaque, 270, 0.9);
    if (o.flagX != null) flagPole(cc, o.flagX, 150, FLOOR, t, 140);
    if (o.cork != null) { rr(cc, o.cork, 180, 300, 210, 4); fillStroke(cc, '#b08a5a', INK, 4); const r = rng(5); for (let i = 0; i < 6; i++) { const px = o.cork + 20 + (i % 3) * 92, py = 196 + Math.floor(i / 3) * 96; cc.save(); cc.translate(px + 36, py + 40); cc.rotate((r() - .5) * 0.2); rr(cc, -36, -40, 72, 80, 2); fillStroke(cc, i === 2 ? '#f3e08a' : '#fbf7ec', INK, 2); cc.fillStyle = 'rgba(60,70,90,.45)'; for (let l = 0; l < 4; l++) cc.fillRect(-26, -26 + l * 14, 30 + r() * 20, 4); cc.beginPath(); cc.arc(0, -36, 5, 0, 7); cc.fillStyle = RED; cc.fill(); cc.restore(); } }
    if (o.clock != null) wallClock(cc, o.clock, 230, 48, t, 9);
    if (o.board) o.board(cc);
    if (o.rack != null) { serverRack(cc, o.rack, 640, 170, 420, t, 3); }
    if (o.cab != null) cabinet(cc, o.cab, 640, 120, 250);
  } });
}
// a big dark empty hall with a spotlight
function emptyHall(c, t, o = {}) {
  const lit = clamp(o.lit || 0);
  c.fillStyle = mixc('#151b2e', '#2a3352', lit); c.fillRect(-400, -400, W + 800, H + 800);
  for (let x = -380; x < W + 400; x += 200) { c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(x, -400, 90, 1060); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 90, -400, 6, 1060); }
  c.fillStyle = mixc('#1c2338', '#3a4566', lit); c.fillRect(-400, 660, W + 800, 800); c.strokeStyle = 'rgba(140,170,230,.16)'; c.lineWidth = 2;
  for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(960 + i * 60, 660); c.lineTo(960 + i * 260, H + 300); c.stroke(); } for (let y = 680, d = 14; y < H + 300; y += d, d *= 1.32) { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, 660); c.lineTo(W + 400, 660); c.stroke();
  // ceiling rigs
  c.fillStyle = '#0e1220'; c.fillRect(-400, -400, W + 800, 450); for (let x = 140; x < W; x += 330) { rr(c, x - 36, 30, 72, 40, 6); fillStroke(c, '#2a2f3d', INK, 3); }
  if (lit > 0) { for (let x = 140; x < W; x += 330) glowSpot(c, x, 70, 320, `rgba(255,236,190,${0.35 * lit})`); }
}
function spotlight(c, x, y, r, a) { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, 40, 0, y); g.addColorStop(0, `rgba(255,250,215,${0.55 * a})`); g.addColorStop(1, `rgba(255,245,200,${0.18 * a})`); c.fillStyle = g; c.beginPath(); c.moveTo(x - 34, 50); c.lineTo(x + 34, 50); c.lineTo(x + r, y); c.lineTo(x - r, y); c.closePath(); c.fill(); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,248,210,${0.3 * a})`; c.beginPath(); c.ellipse(x, y, r, r * 0.18, 0, 0, 7); c.fill(); c.restore(); rr(c, x - 40, 26, 80, 34, 6); fillStroke(c, '#2a2f3d', INK, 3); c.fillStyle = `rgba(255,250,220,${a})`; c.beginPath(); c.ellipse(x, 60, 30, 8, 0, 0, 7); c.fill(); }
function mixc(a, b, k) { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], k))).join(',')})`; }
const brick = (key, w, h, base) => cached(key, w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(w + h); for (let y = 0, row = 0; y < h; y += 34, row++) for (let x = -(row % 2) * 40; x < w; x += 80) { g.fillStyle = `rgba(${r() > .5 ? '0,0,0' : '255,255,255'},${0.03 + r() * 0.07})`; g.fillRect(x + 2, y + 2, 76, 30); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2; g.strokeRect(x, y, 80, 34); } });
// night alley wall with lamp, pipes, bins
function alley(c, t, o = {}) {
  c.fillStyle = '#141826'; c.fillRect(-400, -400, W + 800, H + 800);
  c.drawImage(brick('p1brick', 2720, 1240, '#5a3a3a'), -400, -400);
  c.fillStyle = 'rgba(20,16,40,.45)'; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  // pipes + fire escape
  c.strokeStyle = INK; c.lineWidth = 16; c.beginPath(); c.moveTo(220, -400); c.lineTo(220, 600); c.lineTo(300, 680); c.lineTo(300, FLOOR); c.stroke(); c.strokeStyle = '#6a6f78'; c.lineWidth = 10; c.stroke();
  c.strokeStyle = '#2a2d34'; c.lineWidth = 6; for (let i = 0; i < 2; i++) { const y = 140 + i * 240; c.beginPath(); c.moveTo(1500, y); c.lineTo(1900, y); c.moveTo(1500, y); c.lineTo(1500, y - 90); c.moveTo(1500, y - 90); c.lineTo(1900, y - 90); c.stroke(); for (let x = 1520; x < 1900; x += 26) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 90); c.stroke(); } }
  // ground
  c.fillStyle = '#2a2d3a'; c.fillRect(-400, FLOOR, W + 800, 600); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; for (let y = FLOOR + 30; y < H + 100; y += 34) { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  // puddle reflections
  c.fillStyle = 'rgba(150,110,220,.18)'; c.beginPath(); c.ellipse(1000, FLOOR + 120, 260, 22, 0, 0, 7); c.fill();
  // lamp
  rr(c, 560, 120, 12, 120, 3); fillStroke(c, '#2a2d34', INK, 2); rr(c, 520, 230, 92, 30, 8); fillStroke(c, '#3a3d44', INK, 3); glowSpot(c, 566, 270, 380, 'rgba(255,200,130,.5)'); c.fillStyle = '#ffe2a8'; c.beginPath(); c.ellipse(566, 262, 34, 8, 0, 0, 7); c.fill();
  // bins
  if (o.bins !== false) [[1650, '#3f5a46'], [1780, '#4a4f5a']].forEach(([x, col]) => { rr(c, x - 60, FLOOR - 150, 120, 150, 6); fillStroke(c, col, INK, 3.5); rr(c, x - 68, FLOOR - 166, 136, 22, 6); fillStroke(c, shade(col, 1.2), INK, 3); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 50, FLOOR - 130, 10, 120); });
}

// ================= world map helpers =================
const VIEW = { lon: 0, lat: 20, span: 200 };
const merc = lat => Math.log(Math.tan(Math.PI / 4 + clamp(lat, -80, 84) * Math.PI / 360));
const P = ([lon, lat], v = VIEW) => { const s = W / v.span; return [W / 2 + (lon - v.lon) * s, H / 2 - (merc(lat) - merc(v.lat)) * 180 / Math.PI * s]; };
const bez = (A, B, q, lift = 0.28) => { const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - Math.hypot(B[0] - A[0], B[1] - A[1]) * lift; return [(1 - q) * (1 - q) * A[0] + 2 * (1 - q) * q * mx + q * q * B[0], (1 - q) * (1 - q) * A[1] + 2 * (1 - q) * q * my + q * q * B[1]]; };
function relayIcon(c, x, y, n, col, k) { if (k <= 0) return; const p = pop(clamp(k / 0.4)); c.save(); c.translate(x, y); c.scale(p, p); glowSpot(c, 0, -40, 110, 'rgba(255,255,255,.35)'); crt(c, 0, 10, 0.42, termScreen(['> relay', '> ok'], '#7dffb0', '#0d1f17', 26)); c.beginPath(); c.arc(54, -88, 24, 0, 7); fillStroke(c, col, INK, 3); T(c, String(n), 54, -86, '30px "Lilita One"', '#fff'); c.restore(); }
function pin(c, x, y, label, col, k) { if (k <= 0) return; const p = pop(clamp(k / 0.35)); c.save(); c.translate(x, y); c.scale(p, p); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-26, -30, -26, -62, 0, -62); c.bezierCurveTo(26, -62, 26, -30, 0, 0); fillStroke(c, col, INK, 3.5); c.beginPath(); c.arc(0, -40, 9, 0, 7); c.fillStyle = '#fff'; c.fill(); if (label) textOutlined(c, label, 0, -92, { size: 40, fill: '#f6efdd', lw: 8 }); c.restore(); }
// simple national flags (correct colours)
function natFlag(c, x, y, kind, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); const w = 120, h = 80;
  c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
  if (kind === 'br') { c.fillStyle = '#229e45'; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = '#f8e509'; c.beginPath(); c.moveTo(-w / 2 + 10, 0); c.lineTo(0, -h / 2 + 8); c.lineTo(w / 2 - 10, 0); c.lineTo(0, h / 2 - 8); c.closePath(); c.fill(); c.fillStyle = '#2b49a3'; c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(-4, 22, 26, -2.2, -1.0); c.stroke(); }
  else if (kind === 'de') { ['#111111', '#dd0000', '#ffce00'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-w / 2, -h / 2 + i * h / 3, w, h / 3 + 1); }); }
  else if (kind === 'in') { ['#ff9933', '#ffffff', '#138808'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-w / 2, -h / 2 + i * h / 3, w, h / 3 + 1); }); c.strokeStyle = '#000080'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); c.stroke(); } }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-w / 2, -h / 2, w, h); c.restore();
}
// one relay room panel
function relayPanel(c, t, cx, i, o) {
  const x0 = cx - 290, y0 = 120, w = 580, h = 840, walls = ['#e8c79a', '#c9d6e6', '#d9e6c4'], flags = ['br', 'de', 'in'];
  c.save(); rr(c, x0, y0, w, h, 14); c.clip();
  c.fillStyle = walls[i]; c.fillRect(x0, y0, w, h); c.fillStyle = shade(walls[i], .82); c.fillRect(x0, y0 + 560, w, 140); c.fillStyle = '#6b4a34'; c.fillRect(x0, y0 + 700, w, 200);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let y = y0 + 730; y < y0 + h; y += 34) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + w, y); c.stroke(); }
  natFlag(c, x0 + 110, y0 + 190, flags[i], 1.0); frameArt(c, x0 + 420, y0 + 150, 110, 80, i === 1 ? 'land' : 'seal'); plant(c, x0 + 520, y0 + 700, 0.8);
  // desk + crt
  const scrK = o.k;
  const lines = [[o.from ? 'STARTED AT:' : '', o.from || ''], [o.to ? 'ENDS UP AT:' : '', o.to || '']];
  crt(c, cx + 140, y0 + 562, 1.2, (cc, x, y, ww, hh) => { cc.fillStyle = '#0d1f17'; cc.fillRect(x, y, ww, hh); glowSpot(cc, x + ww / 2, y + hh / 2, 140, 'rgba(90,255,160,.15)');
    lines.forEach(([a, b], j) => { if (!a) return; T(cc, a, x + 14, y + 30 + j * 64, '18px "Special Elite"', '#7dffb0', 'left'); const good = b !== '???'; T(cc, b, x + 14, y + 58 + j * 64, `${good ? 22 : 26}px "Lilita One"`, good ? '#7dffb0' : '#ff6a5a', 'left'); }); });
  tableSide(c, x0 + 250, 340, y0 + 562 + 2, '#7a5638'); keyboard(c, cx + 120, y0 + 562);
  // operator
  const f = o.shrug ? 0 : 1, arms = o.shrug ? [0.95 + Math.sin(t * 3) * 0.05, 0.95 + Math.sin(t * 3 + 1) * 0.05] : typing(t + i, 22 + i * 3);
  drawChar(c, { ...CROWD([1, 3, 5][i]), x: x0 + 150, y: y0 + 740, s: 1.05, face: f, arms, mood: o.shrug ? 'worried' : 'neutral', glow: { color: 'rgba(110,255,170,.45)', side: 1 } }, t);
  c.restore();
  rr(c, x0, y0, w, h, 14); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
  rr(c, x0 + 150, y0 - 34, 280, 64, 12); fillStroke(c, LAYER[2 - i], INK, 4); T(c, 'COMPUTER ' + (i + 1), cx, y0 - 1, '40px "Lilita One"', '#fff');
}

// ================= the shots =================
export default function ({ add, B, nth, end }) {
  // ---------------- PART I card ----------------
  add(B('p1') - 0.1, 'p1 card', (c, t, k, L) => partCard(c, t, L, 'I', "The Navy's hiding place", (cc, tt, LL) => { const p = pop(clamp((LL - 1.0) / 0.5)); if (p <= 0) return; cc.save(); cc.scale(p, p); anchor(cc, -60, -10, 1.0, '#2b3d6b'); onion(cc, 60, 34, 1.05, Math.sin(tt * 1.5) * 0.05); cc.restore(); }), null, 0.04, 0.5);

  // ---------------- n1: the lab, mid 1990s ----------------
  const tRes = B('n1', 'researchers'), tProb = B('n1', 'problem');
  add(B('n1') - 0.1, 'nrl exterior', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1010, y: 540, z: 1.07 }, k); navalBase(c, t);
    const a = walkTo(L, 0.2, 5.0, -120, 1150), b = walkTo(L, 0.2, 5.0, -420, 820);
    sailor(c, { x: b.x, y: FLOOR + 190, s: 1.3, face: b.moving ? 1 : (Math.sin(t * 0.7) > 0.6 ? -1 : 1), walk: b.walk, arms: b.moving ? undefined : idle(t, 3).arms }, t);
    drawChar(c, { ...NAVY(0), x: a.x, y: FLOOR + 200, s: 1.3, face: a.moving ? 1 : -1, walk: a.walk, hold: briefHold, holdSide: -1, arms: a.moving ? undefined : [0.06, 0.25], talk: false }, t);
  }, (c, t, k, L) => { dateTag(c, 'MID 1990s · US NAVAL RESEARCH LAB', L - 0.3); }, 0.04, 0.5);

  const tSpies = B('n1', 'spies'), tSail = B('n1', 'sailors'), tUse = B('n1', 'internet');
  const LC0 = { x: 1000, y: 600, z: 1.28 }, LC1 = { x: 1030, y: 605, z: 1.34 };
  add(tProb - 0.1, 'nrl lab', (c, t, k, L) => { camera(c, LC0, LC1, k);
    lab(c, t, { wx: 1380, ww: 400, plaque: 620, flagX: 250, clock: 1050, cab: 1830 });
    const net = t > tUse - 0.2, scrA = net ? termScreen(['NAVY MAIL', 'TO: HQ', 'SEND >_'], '#9fd8ff', '#0e2340') : termScreen(['C:\\> _'], '#7dffb0');
    // sailor desk
    sailor(c, { x: 760, y: FLOOR, face: 1, arms: typing(t, 24), glow: { color: 'rgba(120,200,255,.55)', side: 1 }, mood: 'neutral' }, t);
    tableSide(c, 800, 400, FLOOR - 170, '#9a8a6a'); crt(c, 1000, FLOOR - 170, 1.0, scrA); keyboard(c, 880, FLOOR - 170); tower(c, 1140, FLOOR - 170, 0.7);
    // spy desk
    spy(c, { x: 1340, y: FLOOR, face: 1, arms: typing(t + 1, 20), glow: { color: 'rgba(120,200,255,.55)', side: 1 }, mood: 'smug' }, t);
    tableSide(c, 1380, 420, FLOOR - 170, '#9a8a6a'); crt(c, 1590, FLOOR - 170, 1.0, net ? termScreen(['NAVY MAIL', 'TO: AGENT', 'SEND >_'], '#9fd8ff', '#0e2340') : termScreen(['C:\\> _'])); keyboard(c, 1460, FLOOR - 170);
    // worried researcher with a mug
    const pr = t > tProb + 0.3; drawChar(c, { ...NAVY(1), x: 440, y: FLOOR, face: 1, mood: pr ? 'worried' : 'neutral', arms: [pr ? 2.45 : 0.12 + Math.sin(t) * 0.04, 0.9], hold: mugHold }, t);
    if (pr) onHead(c, { ...NAVY(1), x: 440, y: FLOOR, face: 1 }, t, (cc) => { cc.save(); cc.translate(16, 62); cc.beginPath(); cc.arc(0, 0, 11, 0, 7); fillStroke(cc, '#f6f1e7', INK, 3); cc.restore(); });
  }, (c, t, k, L) => { const c0 = LC0, c1 = LC1;
    const [sx, sy] = scr(c0, c1, k, 1340, FLOOR - 330), [ax, ay] = scr(c0, c1, k, 760, FLOOR - 330);
    tag(c, 'SPIES', sx, sy - 20, t - tSpies, { bg: '#26211f', color: YEL, size: 40 }); tag(c, 'SAILORS', ax, ay - 20, t - tSail, { bg: '#22345e', color: '#fff', size: 40 });
    caption(c, 'THE INTERNET', 960, 990, t - tUse, 1.6, { size: 70 }); }, 0.04, 0.5);

  const tAnd2 = nth('n1', 'and', 2), tTerr = B('n1', 'terrible'), tSec = B('n1', 'secrets');
  add(tAnd2 - 0.1, 'secrets leak', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 930, y: 545, z: 1.06 }, k);
    lab(c, t, { wx: 1240, ww: 520, plaque: 300, clock: 760 });
    c.fillStyle = 'rgba(30,40,50,.25)'; c.fillRect(-400, -400, W + 800, H + 800);
    rr(c, -400, 880, W + 800, 400, 0); fillStroke(c, '#9a8a6a', INK, 4); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(-400, 880, W + 800, 20);
    // copies of the email fly out
    const lk = t - tTerr; for (let i = 0; i < 7; i++) { const q = clamp((lk - i * 0.22) / 1.6); if (q <= 0) continue; const a = -2.6 + i * 0.55, d = 140 + q * 680; c.save(); c.globalAlpha = q < 0.85 ? 1 : (1 - q) / 0.15; envelope(c, 760 + Math.cos(a) * d * 1.2, 560 + Math.sin(a) * d * 0.8, 0.42, { rot: Math.sin(t * 3 + i) * 0.3, color: '#f3e6c8' }); c.restore(); }
    crt(c, 760, 900, 2.3, (cc, x, y, w, h) => { cc.fillStyle = '#0e2340'; cc.fillRect(x, y, w, h); cc.fillStyle = '#c9d6e6'; cc.fillRect(x, y, w, 22); T(cc, 'NAVY MAIL  v1.0', x + 10, y + 12, '13px "Special Elite"', '#0e2340', 'left');
      [['TO:', 'FLEET COMMAND'], ['FROM:', 'SAILOR, SHIP 57'], ['SUBJ:', 'SECRET']].forEach(([a, b], j) => { T(cc, a, x + 10, y + 42 + j * 22, '13px "Special Elite"', '#9fd8ff', 'left'); T(cc, b, x + 62, y + 42 + j * 22, '13px "Special Elite"', j === 2 ? '#ff8a7a' : '#fff', 'left'); });
      cc.fillStyle = 'rgba(159,216,255,.5)'; for (let j = 0; j < 3; j++) cc.fillRect(x + 10, y + 112 + j * 10, 120 + hash(j) * 50, 4); });
    sailor(c, { x: 1460, y: FLOOR + 10, s: 1.35, face: -1, mood: t > tTerr ? 'shock' : 'worried', arms: t > tTerr ? [0.3, 2.2] : [0.15, 0.2] }, t);
    rr(c, 1100, 880, 900, 400, 0); c.fillStyle = '#9a8a6a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-400, 880); c.lineTo(W + 400, 880); c.stroke();
  }, (c, t, k, L) => { if (t > tSec - 0.05) stamp(c, 'NOT SECRET', 760, 420, t - tSec + 0.05, -0.12, '#e0342a', 74); }, 0.04, 0.4);

  // ---------------- n2: the return address and the watcher ----------------
  const tRet = B('n2', 'return'), tSo2 = B('n2', 'so');
  add(B('n2') - 0.1, 'return address', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 940, y: 540, z: 1.05 }, k);
    c.fillStyle = '#8a5a3a'; c.fillRect(-400, -400, W + 800, H + 800); c.fillStyle = 'rgba(0,0,0,.08)'; for (let y = -400; y < H + 400; y += 46) c.fillRect(-400, y, W + 800, 3); glowSpot(c, 900, 500, 900, 'rgba(255,220,160,.2)');
    // desk clutter
    c.save(); c.translate(1640, 230); c.rotate(0.12); rr(c, -150, -110, 300, 220, 4); fillStroke(c, '#f3e08a', INK, 3); c.fillStyle = 'rgba(60,70,90,.4)'; for (let i = 0; i < 6; i++) c.fillRect(-120, -70 + i * 30, 200 - hash(i) * 70, 5); c.restore();
    c.save(); c.translate(260, 860); c.rotate(-0.4); rr(c, 0, 0, 320, 18, 4); fillStroke(c, '#2a4a8a', INK, 2.5); c.restore(); c.beginPath(); c.arc(280, 250, 80, 0, 7); fillStroke(c, '#e8e2d4', INK, 4); c.beginPath(); c.arc(280, 250, 60, 0, 7); fillStroke(c, '#4a2a1a', INK, 2);
    // the big envelope slides in
    const p = easeOut(clamp(L / 0.7)); c.save(); c.translate(lerp(1500, 940, p), lerp(900, 560, p)); c.rotate(lerp(0.3, -0.03, p));
    c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -480, -270, 980, 560, 12); c.fill(); rr(c, -500, -290, 1000, 560, 12); fillStroke(c, '#f3e6c8', INK, 5);
    c.strokeStyle = 'rgba(60,40,20,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-496, 266); c.lineTo(0, 0); c.lineTo(496, 266); c.stroke();
    T(c, 'FROM:', -450, -220, '700 44px "Caveat"', '#7a5a3a', 'left'); T(c, 'A sailor, Navy ship 57', -450, -168, '700 56px "Caveat"', '#2a3a7a', 'left');
    T(c, 'TO:', -120, 40, '700 44px "Caveat"', '#7a5a3a', 'left'); T(c, 'Navy HQ, Washington', -120, 96, '700 64px "Caveat"', '#2a3a7a', 'left');
    rr(c, 330, -250, 130, 150, 6); fillStroke(c, '#fbf7ec', INK, 3); anchor(c, 395, -175, 0.42, '#2b3d6b');
    const hk = clamp((t - tRet) / 0.5); if (hk > 0) { c.save(); c.strokeStyle = 'rgba(240,60,40,.9)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 40 * hk; i++) { const a = -2.2 + i / 40 * Math.PI * 2.1, rx = 330 + Math.sin(i) * 4, ry = 110; const xx = -230 + Math.cos(a) * rx, yy = -190 + Math.sin(a) * ry; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore(); }
    c.restore();
  }, (c, t, k, L) => { tag(c, 'RETURN ADDRESS', 620, 120, t - tRet - 0.3, { bg: RED, color: '#fff', size: 52 }); }, 0.04, 0.5);

  const tAny = B('n2', 'anyone'), tCame = B('n2', 'came'), tGoing = B('n2', 'going'), tEnd2 = end('n2');
  const poles = [[250, 330], [620, 300], [990, 310], [1360, 300], [1700, 330]];
  const wirePt = (q) => { const n = poles.length - 1, f = clamp(q) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, A = poles[i], Bp = poles[i + 1]; return [lerp(A[0], Bp[0], u) , lerp(A[1], Bp[1], u) + 18 + Math.sin(u * Math.PI) * 40 - 18]; };
  add(tSo2 - 0.1, 'wire watcher', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 560, z: 1.06 }, k);
    sky(c, '#6fb7e8', '#f1e7cf', 700); [[300, 120, 0.8], [1400, 90, 0.9]].forEach(([x, y, s], i) => cloud(c, x + Math.sin(t * 0.2 + i) * 30, y, s));
    sea(c, t, 590, 760); warship(c, 160, 660, 0.5, t);
    c.fillStyle = '#89b07a'; c.beginPath(); c.moveTo(380, 1300); c.lineTo(380, 760); c.quadraticCurveTo(470, 640, 640, 625); for (let x = 700; x <= W + 400; x += 100) c.lineTo(x, 600 + Math.sin(x * 0.004) * 30); c.lineTo(W + 400, 1300); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = '#7aa06c'; c.fillRect(-400, 760, 800, 600); c.beginPath(); c.moveTo(-400, 760); c.lineTo(400, 760); c.stroke();
    rr(c, 1540, 380, 330, 300, 4); fillStroke(c, '#dccaa3', INK, 4); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { rr(c, 1570 + i * 100, 420 + j * 100, 60, 64, 3); fillStroke(c, '#5b8fb0', INK, 2.5); } anchorPlaque(c, 1705, 340, 0.4); rr(c, 1600, 615, 210, 50, 6); fillStroke(c, '#1d2a52', INK, 3); T(c, 'NAVY HQ', 1705, 641, '36px "Lilita One"', '#e8c66a');
    // poles + wire
    poles.forEach(([x, y]) => { rr(c, x - 8, y - 10, 16, 700 - y + 30, 3); fillStroke(c, '#6b4a34', INK, 3); rr(c, x - 50, y - 6, 100, 12, 3); fillStroke(c, '#5a3f2c', INK, 2.5); });
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); for (let q = 0; q <= 1.0001; q += 0.01) { const [x, y] = wirePt(q); q ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.strokeStyle = '#2a2d34'; c.lineWidth = 2; c.stroke();
    // the envelope rides along the line
    const q = clamp((t - tAny + 0.2) / (tGoing - tAny + 0.6)); if (q > 0 && q < 1) { const [x, y] = wirePt(q); envelope(c, x, y - 34, 0.42, { color: '#f3e6c8', rot: Math.sin(t * 5) * 0.06, label: 'FROM: SHIP' }); }
    // bushes and the watcher
    [[300, 1040, 1.2], [1260, 1060, 1.4]].forEach(([x, y, s]) => { c.save(); c.translate(x, y); c.scale(s, s); [[-90, 0, 90], [0, -40, 110], [100, 0, 90]].forEach(([dx, dy, r], i) => { c.beginPath(); c.arc(dx, dy, r, 0, 7); fillStroke(c, i === 1 ? '#4f7f55' : '#3f6b47', INK, 4); }); c.restore(); });
    const look = t < tCame + 0.2 ? Math.sin(t * 0.8) * 0.4 : 0;
    watcher(c, { x: 820, y: 1090, s: 1.35, face: 1, mood: t > tCame ? 'smug' : 'neutral', lookY: -12 + look * 0 }, t, 1);
    c.save(); c.translate(820, 1190); [[-130, 0, 110], [50, 20, 120]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(dx, dy, r, 0, 7); fillStroke(c, '#4f7f55', INK, 4); }); c.restore();
  }, (c, t, k, L) => { const c0 = { x: 960, y: 540, z: 1.0 }, c1 = { x: 960, y: 560, z: 1.06 }, [hx, hy] = scr(c0, c1, k, 820, 1090 - 340);
    bubble(c, hx + 300, hy - 150, 'FROM: NAVY SHIP', t - tCame, { size: 44 }); bubble(c, hx + 330, hy - 10, 'TO: NAVY HQ', t - tGoing, { size: 44 }); }, 0.04, 0.4);

  // ---------------- n3: onion routing ----------------
  const tInv = B('n3', 'invented'), tRout = B('n3', 'routing'), tWrap = B('n3', 'wrapped'), tLay = B('n3', 'layers'), tEnc = B('n3', 'encryption');
  add(B('n3') - 0.1, 'whiteboard wrap', (c, t, k, L) => { camera(c, { x: 990, y: 590, z: 1.16 }, { x: 1020, y: 590, z: 1.22 }, k);
    lab(c, t, { clock: 1700, cork: 1300, board: (cc) => { cc.save(); cc.translate(170, 0);
      rr(cc, 110, 150, 700, 400, 6); fillStroke(cc, '#f6f8f6', INK, 4); rr(cc, 104, 548, 712, 14, 3); fillStroke(cc, '#b8bcc0', INK, 3);
      const s = 'ONION ROUTING', n = Math.floor(clamp((t - tInv + 0.2) / (tRout - tInv + 0.6)) * s.length + 0.999); T(cc, s.slice(0, n), 460, 270, '700 96px "Caveat"', '#2a4ab0');
      const dk = clamp((t - tRout - 0.4) / 1.2); [[200, 440], [360, 400], [520, 440], [680, 400]].forEach(([x, y], i) => { const a = clamp(dk * 4 - i); if (a <= 0) return; cc.save(); cc.globalAlpha = a; if (i) { cc.strokeStyle = '#3a6fd5'; cc.lineWidth = 5; cc.setLineDash([10, 8]); cc.beginPath(); cc.moveTo(x - 160, y + (i % 2 ? 40 : -40)); cc.lineTo(x, y); cc.stroke(); cc.setLineDash([]); } cc.beginPath(); cc.arc(x, y, 26, 0, 7); fillStroke(cc, '#fff', LAYER[(i + 2) % 3], 5); cc.restore(); });
      cc.restore(); } });
    const writing = t > tInv - 0.3 && t < tRout + 0.5;
    drawChar(c, { ...NAVY(0), x: 1050, y: FLOOR, face: writing ? -1 : 1, arms: writing ? [0.1, 2.25 + Math.sin(t * 9) * 0.12] : idle(t, 2).arms, mood: writing ? 'neutral' : 'smug' }, t);
    tableSide(c, 1230, 400, FLOOR - 170, '#9a8a6a');
    const lk = [clamp((t - tWrap) / 0.4), clamp((t - tLay) / 0.4), clamp((t - tEnc) / 0.4)];
    glowSpot(c, 1430, 480, 380, 'rgba(255,255,255,.35)');
    pkg(c, 1430, 480, 0.62 + 0.04 * Math.sin(t * 2), lk, [0, 0, 0], { label: 'MESSAGE' });
    drawChar(c, { ...NAVY(2), x: 1700, y: FLOOR, face: -1, arms: [1.15 + Math.sin(t * 2) * 0.05, 1.25 + Math.sin(t * 2.3) * 0.05], mood: 'smug' }, t);
  }, (c, t, k, L) => { caption(c, 'LAYERS OF ENCRYPTION', 1340, 990, t - tEnc, 1.6, { size: 60 }); }, 0.04, 0.5);

  const tBounce = B('n3', 'bounced'), tComp = B('n3', 'computers'), tPeel = B('n3', 'peels'), tLayer = B('n3', 'layer'), tNone = B('n3', 'none'), tKnows = B('n3', 'knows');
  const NODES = [[-77, 39], [-47, -12], [10, 51], [77, 22], [37, -1]].map(p => P(p));
  const ARR = [null, tComp, tPeel, tLayer, tNone + 0.5];
  add(tBounce - 0.1, 'onion map', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 540, z: 1.05 }, k);
    mapInsert(c, t, { view: VIEW, vivid: true, local: L });
    // routes drawn so far
    for (let i = 1; i < 5; i++) { const dep = i === 1 ? tBounce : ARR[i - 1] + 0.35, q = clamp((t - dep) / (ARR[i] - dep)); if (q <= 0) continue; c.save(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.setLineDash([16, 12]); c.beginPath(); for (let j = 0; j <= 40; j++) { const [x, y] = bez(NODES[i - 1], NODES[i], q * j / 40); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
    pin(c, NODES[0][0], NODES[0][1], 'SENDER', '#3a7bd5', L * 2);
    pin(c, NODES[4][0], NODES[4][1], t > ARR[4] - 0.2 ? 'RECEIVER' : '', '#f2a13a', t - ARR[4] + 0.3);
    [1, 2, 3].forEach(i => relayIcon(c, NODES[i][0], NODES[i][1] - 6, i, LAYER[3 - i], L * 2 - i * 0.3));
    // the package
    let pos = NODES[0], seg = 0; for (let i = 1; i < 5; i++) { const dep = i === 1 ? tBounce : ARR[i - 1] + 0.35; if (t >= dep) { seg = i; const q = clamp((t - dep) / (ARR[i] - dep)); pos = bez(NODES[i - 1], NODES[i], ease(q)); } }
    const peel = [clamp((t - ARR[3]) / 0.6), clamp((t - ARR[2]) / 0.6), clamp((t - ARR[1]) / 0.6)];
    pkg(c, pos[0], pos[1] - 40, 0.3, [1, 1, 1], peel);
  }, (c, t, k, L) => { const wk = clamp(L / 0.5); c.save(); c.globalAlpha = wk;
    const p = { x: 1700, y: 1170, s: 1.15, face: -1, mood: t > tPeel ? 'worried' : 'neutral', lookY: -14 }; watcher(c, p, t, 1); c.restore();
    qmark(c, 1560, 760, t - tLayer, 1); if (t > tPeel + 0.6) qmark(c, 1850, 720, t - tPeel - 0.6, 0.8); }, 0.04, 0.5);

  const tStart = B('n3', 'started'), tEnds = B('n3', 'ends');
  add(tKnows - 0.1, 'three relays', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 545, z: 1.04 }, k); deskBg(c, '#1e2836');
    const fk = t > tStart - 0.1, ek = t > tEnds - 0.1, sh = t > tEnds + 0.1;
    relayPanel(c, t, 340, 0, { from: fk ? 'SENDER' : '', to: ek ? '???' : '', shrug: sh });
    relayPanel(c, t, 960, 1, { from: fk ? '???' : '', to: ek ? '???' : '', shrug: sh });
    relayPanel(c, t, 1580, 2, { from: fk ? '???' : '', to: ek ? 'RECEIVER' : '', shrug: sh });
  }, (c, t, k, L) => { [340, 960, 1580].forEach((x, i) => { if (t > tEnds + 0.2) qmark(c, x - 40, 470, t - tEnds - 0.2 - i * 0.12, 0.7); }); }, 0.04, 0.5);

  // ---------------- n4: like an onion -> Tor ----------------
  const tOnion = B('n4', 'onion'), tTor = B('n4', 'tor'), tAnd4 = B('n4', 'and'), tLogo = B('n4', 'logo');
  add(B('n4') - 0.1, 'onion morph', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 990, y: 520, z: 1.06 }, k); deskBg(c, '#2b2340'); glowSpot(c, 1150, 450, 650, 'rgba(170,90,255,.3)');
    const m = clamp((t - tOnion + 0.15) / 0.5);
    if (m < 1) { c.save(); c.globalAlpha = 1 - m; pkg(c, 1150, 450, 0.85 * (1 - 0.4 * m), [1, 1, 1], [0, 0, 0], { label: '' }); c.restore(); }
    if (m > 0) { onion(c, 1150, 470, 3.1 * pop(m), Math.sin(t * 1.2) * 0.04); }
    drawChar(c, { ...NAVY(0), x: 360, y: FLOOR + 170, s: 1.3, face: 1, arms: m > 0 ? [0.12, 1.55 + Math.sin(t * 2) * 0.05] : idle(t, 1).arms, mood: m > 0 ? 'smug' : 'neutral' }, t);
  }, (c, t, k, L) => { const a = clamp((t - tTor) / 0.35); if (a <= 0) return; const p = pop(a); c.save(); c.translate(1150, 905); c.scale(p, p);
    c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -560, -64, 1130, 136, 16); c.fill(); rr(c, -570, -72, 1130, 136, 16); fillStroke(c, '#fbf7ea', INK, 5);
    const parts = [['TOR', '#7d4698'], [' = ', INK], ['T', RED], ['HE ', INK], ['O', RED], ['NION ', INK], ['R', RED], ['OUTER', INK]];
    c.font = '72px "Lilita One"'; let w = 0; parts.forEach(([s]) => w += c.measureText(s).width); let x = -w / 2 - 6; parts.forEach(([s, col]) => { T(c, s, x, 4, '72px "Lilita One"', col, 'left'); x += c.measureText(s).width; }); c.restore(); }, 0.04, 0.5);

  add(tAnd4 - 0.1, 'tor today', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.02 }, { x: 940, y: 540, z: 1.08 }, k);
    room(c, t, { wall: '#f0d9b5', wall2: '#d98c5f', wainscot: 660, floor: '#a8754e', items: (cc) => { rr(cc, 1220, 140, 420, 300, 4); fillStroke(cc, '#9fd0ea', INK, 4); cc.fillStyle = '#c9e7f4'; cc.fillRect(1226, 146, 408, 120); cc.strokeStyle = '#fff'; cc.lineWidth = 8; cc.strokeRect(1220, 140, 420, 300); cc.beginPath(); cc.moveTo(1430, 140); cc.lineTo(1430, 440); cc.stroke(); frameArt(cc, 200, 200, 200, 150, 'land'); plant(cc, 1820, 660, 1.0); rr(cc, 120, 430, 320, 16, 3); fillStroke(cc, '#7a5638', INK, 2.5); [140, 190, 230, 280, 320].forEach((x, i) => { rr(cc, x, 430 - 60 - (i % 2) * 14, 36, 60 + (i % 2) * 14, 3); fillStroke(cc, ['#c45a6a', '#3a7bd5', '#e8c25a', '#3fae5e', '#7d4698'][i], INK, 2); }); } });
    // laptop seen from the front
    const lx = 820, ly = 760; rr(c, 380, ly, 900, 26, 6); fillStroke(c, '#7a5638', INK, 4); rr(c, 420, ly + 26, 26, FLOOR - ly - 26, 3); fillStroke(c, '#5a3f2c', INK, 3); rr(c, 1210, ly + 26, 26, FLOOR - ly - 26, 3); fillStroke(c, '#5a3f2c', INK, 3);
    rr(c, lx - 330, ly - 420, 660, 410, 18); fillStroke(c, '#3a3f48', INK, 5); c.beginPath(); c.moveTo(lx - 360, ly - 10); c.lineTo(lx + 360, ly - 10); c.lineTo(lx + 390, ly + 6); c.lineTo(lx - 390, ly + 6); c.closePath(); fillStroke(c, '#9aa1a8', INK, 4);
    const [sx, sy, sw, sh] = [lx - 306, ly - 398, 612, 366]; c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip(); c.fillStyle = '#f4f2f8'; c.fillRect(sx, sy, sw, sh); c.fillStyle = '#3b2457'; c.fillRect(sx, sy, sw, 54); onion(c, sx + 30, sy + 28, 0.22); T(c, 'Tor Browser', sx + 54, sy + 28, '800 24px "Nunito"', '#fff', 'left');
    const lg = 1 + 0.08 * Math.sin((t - tLogo) * 8) * clamp((t - tLogo) / 0.2) * clamp((tLogo + 1.2 - t) / 0.3); onion(c, lx, sy + 200, 1.2 * lg, Math.sin(t * 1.3) * 0.04); T(c, 'Explore. Privately.', lx, sy + 330, '800 30px "Nunito"', '#5a3480'); c.restore();
    glowSpot(c, lx, ly - 220, 420, 'rgba(190,140,255,.18)');
    drawChar(c, { ...CROWD(2), x: 1470, y: FLOOR + 40, s: 1.05, face: -1, arms: [0.15, 1.15 + Math.sin(t * 6) * 0.04], mood: 'smug', glow: { color: 'rgba(190,140,255,.5)', side: -1 } }, t);
    rr(c, 1290, ly - 10, 60, 26, 12); fillStroke(c, '#e8e2d4', INK, 3);
  }, (c, t, k, L) => { dateTag(c, 'TODAY', L - 0.3); tag(c, 'STILL AN ONION', 820, 130, t - tLogo, { bg: '#7d4698', color: '#fff', size: 46 }); }, 0.04, 0.5);

  // ---------------- n5: the lone spy ----------------
  const tSecond = B('n5', 'second'), tOnly = B('n5', 'only'), tNet = B('n5', 'network'), tThen = B('n5', 'then'), tAnyone = B('n5', 'anyone'), tSpy = B('n5', 'spy');
  add(B('n5') - 0.1, 'lone spy', (c, t, k, L) => { camera(c, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 600, z: 1.1 }, k);
    emptyHall(c, t, { lit: 0 }); const sp = clamp((t - tSecond) / 0.35);
    spotlight(c, 960, 900, 320, sp);
    glowSpot(c, 1160, 640, 220, 'rgba(110,220,255,.35)');
    const glance = Math.sin(t * 1.4) > 0.55 ? -1 : 1;
    spy(c, { x: 960, y: 900, s: 1.3, face: t > tNet ? glance : 1, arms: t > tNet && glance < 0 ? [0.2, 0.3] : typing(t, 22), mood: t > tSecond ? 'worried' : 'neutral', glow: { color: 'rgba(110,220,255,.5)', side: 1 } }, t);
    tableSide(c, 1060, 300, 900 - 221, '#5a4a3a'); laptopSide(c, 1220, 900 - 221, t, { face: -1 });
  }, (c, t, k, L) => { const c0 = { x: 960, y: 560, z: 1.0 }, c1 = { x: 960, y: 600, z: 1.1 }, [hx, hy] = scr(c0, c1, k, 960, 900 - 340);
    tag(c, 'TOR USERS: 1', 960, 120, t - tOnly, { bg: '#7d4698', color: '#fff', size: 52 }); qmark(c, hx + 150, hy - 90, t - tNet, 1); }, 0.12, 0.5);

  add(tThen - 0.1, 'watcher points', (c, t, k, L) => { camera(c, { x: 960, y: 560, z: 1.0 }, { x: 1000, y: 560, z: 1.05 }, k);
    emptyHall(c, t, { lit: 0 }); spotlight(c, 1330, 880, 280, 1);
    spy(c, { x: 1330, y: 880, s: 1.0, face: t > tSpy - 0.2 ? 0 : 1, arms: t > tSpy - 0.2 ? [0.4, 0.4] : typing(t, 22), mood: t > tSpy - 0.2 ? 'shock' : 'worried' }, t);
    tableSide(c, 1400, 280, 880 - 170, '#5a4a3a'); laptopSide(c, 1560, 880 - 170, t, { face: -1 });
    const pt = t > tAnyone - 0.2; watcher(c, { x: 420, y: 960, s: 1.15, face: 1, mood: 'smug', arms: pt ? [0.12, 1.6 + Math.sin(t * 3) * 0.04] : undefined }, t, pt ? 0 : 1);
  }, (c, t, k, L) => { const c0 = { x: 960, y: 560, z: 1.0 }, c1 = { x: 1000, y: 560, z: 1.05 }, [sx, sy] = scr(c0, c1, k, 1330, 880 - 290);
    if (t > tSpy - 0.05) stamp(c, 'AMERICAN SPY', sx, sy - 190, t - tSpy + 0.05, -0.08, '#ff5a4a', 70); }, 0.12, 0);

  // ---------------- n6: a crowd to hide in; Tor given away ----------------
  const tHid = B('n6', 'hiding'), tCrowd = B('n6', 'crowd'), tIn6 = B('n6', 'in'), tSo6 = B('n6', 'so');
  const ROWS = [
    { y: 730, s: 0.72, L: [435, 645, 855], R: [1065, 1275, 1485], ids: [10, 11, 12, 13, 14, 15] },
    { y: 870, s: 0.85, L: [330, 540, 750], R: [1170, 1380, 1590], ids: [16, 17, 18, 19, 20, 21] },
    { y: 1010, s: 1.0, L: [225, 435, 645, 855], R: [1065, 1275, 1485, 1695], ids: [22, 23, 24, 25, 26, 27, 28, 29] },
  ];
  const special = { 24: GRANNY, 27: { ...REPORTER, name: 'Rep2' } };
  add(B('n6') - 0.1, 'crowd forms', (c, t, k, L) => { camera(c, { x: 960, y: 600, z: 1.04 }, { x: 960, y: 600, z: 1.0 }, k);
    const gk = clamp((t - tHid) / (tIn6 - tHid)); emptyHall(c, t, { lit: gk }); spotlight(c, 960, 880, 260, 1 - gk * 0.6);
    const DL = 1150, eL = ease(clamp((t - tHid + 0.2) / 1.9)), eR = ease(clamp((t - tHid - 0.05) / 1.9)), walkL = eL > 0 && eL < 1, walkR = eR > 0 && eR < 1;
    ROWS.forEach((row, ri) => {
      const draw = (x, i, side) => { const id = row.ids[i], who = special[id] || CROWD(id), mv = side < 0 ? walkL : walkR; const ph = id % 3;
        drawChar(c, { ...who, x, y: row.y, s: row.s, face: mv ? -side : (hash(id) > .5 ? 0 : -side), walk: mv ? (t - tHid) * 2.2 : 0, arms: mv ? undefined : (ph === 0 ? [0.1, 1.1] : ph === 1 ? [0.9, 0.9] : idle(t, id).arms), hold: mv ? null : (ph === 0 ? phoneHold : ph === 1 ? laptopHold : null), holdSide: ph === 1 ? 1 : 1, mood: hash(id * 3) > .6 ? 'smug' : 'neutral' }, t);
        if (id === 27 && !mv) onBody(c, { x, y: row.y, s: row.s, id }, t, pressBadge); };
      row.L.forEach((x, i) => draw(x - DL * (1 - eL), i, -1));
      if (ri === 1) spy(c, { x: 960, y: row.y, s: row.s, face: gk > 0.8 ? 0 : (Math.sin(t * 1.5) > 0 ? 1 : -1), arms: [0.9, 0.9], hold: laptopHold, mood: gk > 0.9 ? 'smug' : 'worried' }, t);
      row.R.forEach((x, i) => draw(x + DL * (1 - eR), row.L.length + i, 1));
    });
  }, (c, t, k, L) => { const rk = 1 - clamp((t - tIn6) / 0.5); if (rk > 0 && t > tHid - 0.5) { c.save(); c.globalAlpha = rk; tag(c, 'SPY', 960, 380, 1, { bg: YEL, size: 40 }); c.restore(); }
    caption(c, 'A CROWD TO HIDE IN', 960, 140, t - tCrowd, tSo6 - tCrowd + 0.3, { size: 72 }); }, 0.06, 0.4);

  const tRem = B('n6', 'remarkable'), tGave = B('n6', 'gave'), tFree = B('n6', 'free'), tEvery = B('n6', 'everyone'), tEarth = B('n6', 'earth');
  const FANS = [{ x: 280, who: CROWD(30), f: 1 }, { x: 560, who: GRANNY, f: 1 }, { x: 1360, who: { ...REPORTER, name: 'Rep3' }, f: -1 }, { x: 1640, who: CROWD(33), f: -1 }];
  const THROW = [tGave - 0.3, tGave + 0.25, tFree - 0.1, tFree + 0.45];
  const dots = (() => { const r = rng(91), d = []; const land = [[-100, 45], [-80, 35], [-60, -15], [-45, -10], [0, 48], [10, 50], [20, 45], [30, 55], [40, 55], [77, 22], [100, 30], [115, 35], [135, 35], [30, 0], [20, -25], [135, -25], [-100, 20], [-70, -30], [45, 25], [5, 10], [105, 15], [60, 50], [90, 60], [-120, 55]]; land.forEach(([lo, la]) => { for (let i = 0; i < 4; i++) d.push([lo + (r() - .5) * 14, la + (r() - .5) * 10, r()]); }); return d; })();
  add(tSo6 - 0.1, 'tor given away', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.03 }, { x: 960, y: 520, z: 1.0 }, k);
    room(c, t, { wall: '#2c3a5c', wall2: '#22304a', wainscot: 640, floor: '#5a5048', lamps: [[300, 40], [1620, 40]], items: (cc) => {
      // the big world screen
      const mx = 380, my = 60, mw = 1160, mh = 470; rr(cc, mx - 18, my - 18, mw + 36, mh + 36, 12); fillStroke(cc, '#1a1d24', INK, 5);
      cc.save(); cc.beginPath(); cc.rect(mx, my, mw, mh); cc.clip(); cc.translate(mx, my); cc.scale(mw / W, mh / H); mapInsert(cc, t, { view: { lon: 10, lat: 25, span: 330 }, vivid: true, local: L });
      const v = { lon: 10, lat: 25, span: 330 }, ek = clamp((t - tEvery + 0.1) / (tEarth - tEvery + 0.8)); dots.forEach(([lo, la, r]) => { const a = clamp((ek - r * 0.85) / 0.15); if (a <= 0) return; const [x, y] = P([lo, la], v); glowSpot(cc, x, y, 60, `rgba(255,230,120,${0.8 * a})`); cc.beginPath(); cc.arc(x, y, 11 * a, 0, 7); fillStroke(cc, '#ffe27a', INK, 3); });
      cc.restore();
      flagPole(cc, 180, 160, FLOOR, t, 120);
    } });
    // the table, crate and officer
    const hold = t > tRem - 0.2 && t < THROW[0];
    let thr = -1; THROW.forEach((tt, i) => { if (t > tt - 0.25 && t < tt + 0.25) thr = i; });
    const of = thr >= 0 ? (FANS[thr].x < 960 ? -1 : 1) : 0;
    officer(c, { x: 960, y: 800, face: of, arms: hold ? [2.7, 2.7] : thr >= 0 ? (of > 0 ? [0.2, 2.2] : [2.2, 0.2]) : idle(t, 4).arms, hold: hold ? boxHold : null, mood: 'smug' }, t);
    rr(c, 700, 700, 520, 34, 6); fillStroke(c, '#efe6d2', INK, 4); c.beginPath(); c.moveTo(710, 734); c.lineTo(1210, 734); c.lineTo(1230, 900); c.lineTo(690, 900); c.closePath(); fillStroke(c, '#7d4698', INK, 4); onion(c, 960, 820, 0.5); T(c, 'FREE FOR EVERYONE', 960, 880, '26px "Lilita One"', YEL);
    for (let i = 0; i < 4; i++) torBox(c, 760 + i * 46, 650 - (i % 2) * 6, 0.34); rr(c, 1060, 600, 130, 100, 6); fillStroke(c, '#c9955a', INK, 3.5); T(c, 'TOR', 1125, 650, '30px "Lilita One"', '#5a2f72');
    // flying boxes and the people catching them
    FANS.forEach((F, i) => { const got = t > THROW[i] + 0.55, fl = clamp((t - THROW[i]) / 0.55);
      drawChar(c, { ...F.who, x: F.x, y: 1010, s: 1.05, face: F.f, arms: got ? (F.f > 0 ? [0.2, 2.6] : [2.6, 0.2]) : (t > THROW[i] - 0.6 ? [1.6, 1.7] : idle(t, i).arms), hold: got ? boxHold : null, holdSide: F.f > 0 ? 1 : -1, mood: got ? 'smug' : 'neutral' }, t);
      if (fl > 0 && fl < 1) { const [x, y] = bez([960, 560], [F.x + F.f * 60, 760], fl, 0.5); c.save(); c.translate(x, y); c.rotate(fl * 6); torBox(c, 0, 0, 0.42); c.restore(); } });
  }, (c, t, k, L) => { caption(c, 'FREE', 960, 140, t - tFree, 1.6, { size: 100 }); }, 0.04, 0.5);

  // ---------------- n7: hidden websites ----------------
  const tWeb = B('n7', 'websites'), tVis = B('n7', 'visiting'), tSites = B('n7', 'sites');
  add(B('n7') - 0.1, 'hidden websites', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 530, z: 1.05 }, k); deskBg(c, '#1d2233'); glowSpot(c, 460, 600, 500, 'rgba(170,90,255,.22)'); glowSpot(c, 1400, 600, 500, 'rgba(90,180,255,.18)');
    c.fillStyle = '#262b3d'; c.fillRect(-400, 900, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, 900); c.lineTo(W + 400, 900); c.stroke();
    const shield = (x, y, rx, ry, a, pulse = 0) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(150,80,220,.22)'; c.beginPath(); c.ellipse(x, y, rx * (1 + pulse), ry * (1 + pulse), 0, 0, 7); c.fill(); c.setLineDash([22, 12]); c.strokeStyle = '#c69aff'; c.lineWidth = 7; c.lineDashOffset = -t * 40; c.stroke(); c.setLineDash([]); onion(c, x + rx * 0.72, y - ry * 0.72, 0.45); c.restore(); };
    const pv = t > tVis - 0.2 && t < tVis + 0.9 ? 0.04 * Math.sin((t - tVis) * 12) : 0;
    shield(500, 600, 380, 360, 1, pv);
    drawChar(c, { ...USER, x: 380, y: 900, s: 1.1, face: 1, arms: typing(t), mood: 'smug', glow: { color: 'rgba(110,220,255,.55)', side: 1 } }, t);
    tableSide(c, 440, 330, 900 - 187, '#5a4a3a'); laptopSide(c, 640, 900 - 187, t, { face: -1 });
    // the website on its server
    serverRack(c, 1270, 900, 230, 520, t, 7);
    c.save(); c.translate(1190, 160); rr(c, 0, 0, 420, 230, 12); fillStroke(c, '#f6f7f9', INK, 4); c.fillStyle = '#3a6fd5'; c.fillRect(2, 2, 416, 44); T(c, 'A WEBSITE', 210, 24, '30px "Lilita One"', '#fff'); c.fillStyle = '#d8dce2'; c.fillRect(24, 66, 150, 140); c.fillStyle = 'rgba(60,70,90,.4)'; for (let i = 0; i < 5; i++) c.fillRect(196, 70 + i * 28, 190 - hash(i) * 60, 10); c.restore();
    drawChar(c, { ...CROWD(8), x: 1690, y: 900, face: -1, arms: [0.2, 1.4 + Math.sin(t * 4) * 0.15], mood: 'neutral' }, t);
    const wk = clamp((t - tWeb) / 0.5); shield(1400, 520, 360 * (0.4 + 0.6 * easeOut(wk)), 420 * (0.4 + 0.6 * easeOut(wk)), wk);
  }, (c, t, k, L) => { tag(c, 'VISITORS: HIDDEN', 500, 980, L - 0.3, { bg: '#7d4698', color: '#fff', size: 40 }); tag(c, 'WEBSITES: HIDDEN', 1400, 980, t - tWeb - 0.2, { bg: '#7d4698', color: '#fff', size: 40 }); }, 0.06, 0.5);

  const tEnding = B('n7', 'ending'), tDot = B('n7', 'dot'), tWhich = B('n7', 'which'), tOpen7 = B('n7', 'open'), tThrough = B('n7', 'through'), tServ = B('n7', 'servers');
  const ADDR = 'http://xq7mzd4kpf2wl9ab', ONI = '.onion';
  add(tSites - 0.1, 'onion address', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 530, z: 1.05 }, k);
    room(c, t, { wall: '#3a3550', wall2: '#2a2640', wainscot: 700, floor: '#4a4038', items: (cc) => { rr(cc, 1560, 150, 260, 200, 4); fillStroke(cc, '#1d2a4a', INK, 4); cc.fillStyle = '#f2e7c0'; cc.beginPath(); cc.arc(1740, 200, 26, 0, 7); cc.fill(); cc.fillStyle = '#0e1428'; [[1570, 290, 60, 60], [1636, 260, 50, 90], [1692, 300, 70, 50], [1766, 280, 50, 70]].forEach(([a, b, w, h]) => cc.fillRect(a, b, w, h)); cc.strokeStyle = '#e9e1cf'; cc.lineWidth = 8; cc.strokeRect(1560, 150, 260, 200); cc.beginPath(); cc.moveTo(1690, 150); cc.lineTo(1690, 350); cc.stroke(); } });
    const [x, y, w, h] = [70, 60, 1380, 830]; rr(c, x - 22, y - 22, w + 44, h + 44, 16); fillStroke(c, '#22262e', INK, 5); rr(c, x + w / 2 - 50, y + h + 22, 100, 70, 4); fillStroke(c, '#3a3f48', INK, 3);
    const tor = clamp((t - tWhich) / 0.4); const [cx, cy, cw, ch] = browser(c, x, y, w, h, { tor });
    // address typing
    const n = Math.floor(clamp((t - tSites - 0.1) / Math.max(0.6, tDot - tSites - 0.3)) * ADDR.length + 0.999); c.font = '800 40px "Nunito"'; const aw = c.measureText(ADDR).width;
    T(c, ADDR.slice(0, n), x + 60, y + 91, '800 40px "Nunito"', '#3a4050', 'left');
    const dk = clamp((t - tDot) / 0.3); if (dk > 0) { const p = pop(dk); c.save(); c.translate(x + 66 + aw + 84, y + 90); c.scale(p, p); rr(c, -80, -24, 160, 48, 12); fillStroke(c, '#7d4698', INK, 3); T(c, ONI, 0, 2, '800 36px "Nunito"', '#fff'); c.restore(); }
    if (n < ADDR.length && Math.floor(t * 3) % 2) { c.fillStyle = '#3a4050'; c.fillRect(x + 64 + c.measureText(ADDR.slice(0, n)).width, y + 72, 4, 38); }
    // page
    c.save(); c.beginPath(); c.rect(cx, cy, cw, ch); c.clip();
    const ld = clamp((t - tOpen7) / 0.5);
    if (ld <= 0) { c.fillStyle = '#eef0f3'; c.fillRect(cx, cy, cw, ch); if (tor > 0) { c.save(); c.translate(cx + cw / 2, cy + ch / 2); c.rotate(t * 5); c.strokeStyle = '#7d4698'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 50, 0, 4.5); c.stroke(); c.restore(); } else { T(c, 'Search or type an address', cx + cw / 2, cy + ch / 2, '800 40px "Nunito"', '#a0a6b0'); } }
    else { c.fillStyle = '#1c1530'; c.fillRect(cx, cy, cw, ch); glowSpot(c, cx + cw / 2, cy + 200, 500, 'rgba(170,90,255,.35)'); c.globalAlpha = ld; onion(c, cx + cw / 2, cy + 210, 1.3, Math.sin(t) * 0.04); T(c, 'HIDDEN SITE', cx + cw / 2, cy + 400, '80px "Lilita One"', '#d9c8f0'); T(c, 'This page only exists inside Tor', cx + cw / 2, cy + 480, '800 34px "Nunito"', '#b9a8d6');
      for (let i = 0; i < 3; i++) { rr(c, cx + 180 + i * 360, cy + 540, 300, 120, 10); fillStroke(c, '#2a1f3a', '#7d4698', 3); c.fillStyle = 'rgba(217,200,240,.4)'; c.fillRect(cx + 210 + i * 360, cy + 570, 200, 12); c.fillRect(cx + 210 + i * 360, cy + 600, 150, 12); } }
    c.restore();
    // the user at his keyboard
    drawChar(c, { ...USER, x: 1680, y: 1010, s: 1.12, face: -1, arms: t < tWhich ? typing(t) : [0.2, 1.3], mood: ld > 0 ? 'smug' : 'neutral', glow: { color: 'rgba(170,140,255,.55)', side: -1 } }, t);
    rr(c, 1470, 925, 200, 18, 5); fillStroke(c, '#2a2e36', INK, 3);
    rr(c, 1440, 943, 760, 300, 0); c.fillStyle = '#5a4a3a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(1440, 943); c.lineTo(2200, 943); c.stroke();
  }, (c, t, k, L) => { tag(c, 'ONLY OPENS IN TOR', 760, 1000, t - tThrough, { bg: YEL, size: 48 }); }, 0.06, 0.4);

  const tNobody7 = B('n7', 'nobody'), tFind = B('n7', 'find'), tHidden = B('n7', 'hidden'), tDark = B('n7', 'dark');
  add(tServ - 0.15, 'hidden server', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1080, y: 520, z: 1.09 }, k);
    c.fillStyle = '#101320'; c.fillRect(-400, -400, W + 800, H + 800); c.drawImage(brick('p1brick2', 2720, 1240, '#4a4048'), -400, -400); c.fillStyle = 'rgba(10,12,30,.4)'; c.fillRect(-400, -400, W + 800, H + 800);
    // pipes
    c.strokeStyle = INK; c.lineWidth = 22; c.beginPath(); c.moveTo(-400, 70); c.lineTo(W + 400, 70); c.stroke(); c.strokeStyle = '#5a6068'; c.lineWidth = 14; c.stroke(); c.strokeStyle = INK; c.lineWidth = 14; c.beginPath(); c.moveTo(-400, 120); c.lineTo(900, 120); c.lineTo(900, 380); c.stroke(); c.strokeStyle = '#8a5a3a'; c.lineWidth = 8; c.stroke();
    c.fillStyle = '#23262f'; c.fillRect(-400, FLOOR, W + 800, 600); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
    rr(c, 540, 150, 12, 90, 3); fillStroke(c, '#2a2d34', INK, 2); rr(c, 500, 232, 92, 28, 8); fillStroke(c, '#3a3d44', INK, 3); glowSpot(c, 546, 300, 420, 'rgba(255,200,130,.32)');
    // hidden alcove with the server
    const dk = clamp((t - tDark + 0.3) / 0.6);
    rr(c, 1320, 260, 440, FLOOR - 260, 8); fillStroke(c, '#0a0c14', INK, 5); glowSpot(c, 1540, 560, 420, dk > 0 ? `rgba(170,90,255,${0.5 + 0.3 * dk})` : 'rgba(90,255,160,.35)');
    serverRack(c, 1430, FLOOR, 220, 480, t, 11); serverRack(c, 1560, FLOOR, 150, 400, t, 12);
    // half-open shelf hiding the alcove
    rr(c, 1180, 300, 160, FLOOR - 300, 4); fillStroke(c, '#5a3f2c', INK, 4); for (let i = 0; i < 4; i++) { rr(c, 1190, 340 + i * 130, 140, 12, 2); fillStroke(c, '#6b4b34', INK, 2); rr(c, 1200, 290 + i * 130, 40, 50, 3); fillStroke(c, ['#8c3b2e', '#2f4f6b', '#c79a3c', '#3e6b4a'][i], INK, 2); }
    // the searcher with a torch, looking the wrong way
    const w0 = walkTo(L, 0.1, 2.0, 60, 600), out = walkTo(t - tFind - 1.4, 0, 2.6, 600, -260), w = out.moving || out.done ? out : w0, sw = w.moving ? 1.55 : 1.5 + Math.sin(t * 1.6) * 0.35, fnd = t > tFind - 0.1 && t < tFind + 1.4;
    drawChar(c, { ...AGENT(0), x: w.x, y: FLOOR + 130, s: 1.25, face: fnd ? 0 : w.face === 1 && w0.moving ? 1 : -1, walk: w.walk, arms: fnd ? [0.9, 0.9] : w0.moving ? [0.15, sw] : [sw, 0.15], hold: fnd ? null : torchHold(1), holdSide: w0.moving ? 1 : -1, mood: fnd ? 'worried' : 'neutral' }, t);
  }, (c, t, k, L) => { const c0 = { x: 960, y: 540, z: 1.0 }, c1 = { x: 1080, y: 520, z: 1.09 }, [ax, ay] = scr(c0, c1, k, 600, FLOOR + 130 - 340), [sx, sy] = scr(c0, c1, k, 1540, 200);
    tag(c, 'LOCATION: ???', sx, sy, t - tNobody7, { bg: '#26211f', color: '#ff6a5a', size: 44 }); if (t < tFind + 1.5) qmark(c, ax + 140, ay - 60, t - tFind, 0.9);
    caption(c, 'THE DARK WEB', 760, 980, t - tDark, 3, { size: 110, fill: '#c69aff' }); }, 0.1, 0.5);

  // ---------------- n8: the first users, and the missing piece ----------------
  const tAct = B('n8', 'activists'), tJour = B('n8', 'journalists'), tNerv = B('n8', 'nervous'), tIt2 = nth('n8', 'it', 2), tCrim = B('n8', 'criminals'), tMoney = B('n8', 'money'), tMiss = B('n8', 'missing');
  add(B('n8') - 0.1, 'first users', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 545, z: 1.04 }, k); deskBg(c, '#1e2836');
    const P3 = [340, 960, 1580], cues = [tAct, tJour, tNerv];
    P3.forEach((cx, i) => { const x0 = cx - 290, y0 = 110, w = 580, h = 800, on = clamp((t - cues[i] + 0.2) / 0.4);
      c.save(); rr(c, x0, y0, w, h, 14); c.clip();
      if (i === 0) { c.drawImage(brick('p1brick3', 600, 820, '#b5674a'), x0, y0); [['#f2c86b', 'FREE', 'SPEECH'], ['#9fcf7a', 'PRIVACY', 'NOW']].forEach(([col, a, b], j) => { c.save(); c.translate(x0 + 120 + j * 300, y0 + 180); c.rotate(j ? 0.06 : -0.05); rr(c, -90, -70, 180, 140, 4); fillStroke(c, col, INK, 3); T(c, a, 0, -20, '30px "Lilita One"', INK); T(c, b, 0, 22, '30px "Lilita One"', RED); c.restore(); });
        c.fillStyle = '#8a8478'; c.fillRect(x0, y0 + 680, w, 200);
        drawChar(c, { ...ACTIVIST, x: x0 + 220, y: y0 + 770, s: 1.15, face: 1, arms: [0.15, 2.75 + Math.sin(t * 4) * 0.08], hold: signHold(['TOR', 'PROTECTS US']), mood: 'angry' }, t);
        rr(c, x0 + 360, y0 + 640, 170, 130, 4); fillStroke(c, '#c9955a', INK, 3); laptopSide(c, x0 + 445, y0 + 640, t, { face: -1 }); }
      else if (i === 1) { c.fillStyle = '#d9d2bf'; c.fillRect(x0, y0, w, h); for (let j = 0; j < 3; j++) { c.save(); c.translate(x0 + 110 + j * 180, y0 + 180); c.rotate((j - 1) * 0.06); rr(c, -70, -90, 140, 180, 3); fillStroke(c, '#fbf7ec', INK, 3); c.fillStyle = INK; c.fillRect(-56, -76, 112, 22); c.fillStyle = 'rgba(60,70,90,.4)'; for (let l = 0; l < 6; l++) c.fillRect(-56, -40 + l * 18, 112 - (l % 2) * 30, 6); c.restore(); }
        c.fillStyle = '#7a5638'; c.fillRect(x0, y0 + 680, w, 200);
        drawChar(c, { ...REPORTER, x: x0 + 180, y: y0 + 770, s: 1.15, face: 1, arms: typing(t, 28), mood: 'neutral', glow: { color: 'rgba(110,220,255,.5)', side: 1 } }, t); onBody(c, { x: x0 + 180, y: y0 + 770, s: 1.15, id: REPORTER.id }, t, pressBadge);
        tableSide(c, x0 + 250, 330, y0 + 572, '#5a3f2c'); laptopSide(c, x0 + 400, y0 + 572, t, { face: -1 }); rr(c, x0 + 480, y0 + 532, 60, 40, 4); fillStroke(c, '#e8e2d4', INK, 3); }
      else { c.fillStyle = '#26303f'; c.fillRect(x0, y0, w, h); [[x0 + 120, y0 + 180], [x0 + 300, y0 + 150], [x0 + 470, y0 + 190]].forEach(([mx, my], j) => { crt(c, mx, my + 160, 0.75, termScreen(['$ tor --start', '> ok', '> ...'].slice(0, 2 + j % 2), '#7dffb0', '#0d1f17', 20)); });
        c.fillStyle = '#3a3f4a'; c.fillRect(x0, y0 + 680, w, 200);
        const look = Math.sin(t * 2.2) > 0.4; const B3 = { ...BOFFIN, x: x0 + 260, y: y0 + 770, s: 1.15, face: look ? -1 : 1, arms: look ? [0.3, 0.2] : typing(t, 30), mood: 'worried', glow: { color: 'rgba(110,255,170,.45)', side: 1 } };
        drawChar(c, B3, t); onBody(c, B3, t, labCoat); onHead(c, B3, t, () => sweat(c, t)); tableSide(c, x0 + 330, 250, y0 + 572, '#5a4a3a'); laptopSide(c, x0 + 470, y0 + 572, t, { face: -1 }); }
      if (on < 1) { c.fillStyle = `rgba(10,14,24,${0.7 * (1 - on)})`; c.fillRect(x0, y0, w, h); }
      c.restore(); rr(c, x0, y0, w, h, 14); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
      tag(c, ['ACTIVISTS', 'JOURNALISTS', 'NERVOUS SCIENTISTS'][i], cx, y0 + h + 40, t - cues[i], { bg: ['#c45a6a', '#3a6fd5', '#3fae5e'][i], color: '#fff', size: i === 2 ? 38 : 44 }); });
  }, (c, t, k, L) => { dateTag(c, 'THE 2000s', L - 0.3); }, 0.04, 0.5);

  add(tIt2 - 0.1, 'missing money', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 520, z: 1.06 }, k); alley(c, t);
    // the closed shop
    rr(c, 700, 260, 760, FLOOR - 260, 6); fillStroke(c, '#3a2f2a', INK, 5); rr(c, 680, 230, 800, 50, 6); fillStroke(c, '#26211f', INK, 4);
    rr(c, 760, 360, 640, FLOOR - 360, 4); fillStroke(c, '#6a6f78', INK, 4); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; for (let y = 380; y < FLOOR; y += 24) { c.beginPath(); c.moveTo(760, y); c.lineTo(1400, y); c.stroke(); }
    c.save(); c.translate(1080, 500); c.rotate(-0.05); rr(c, -170, -50, 340, 100, 8); fillStroke(c, '#fbf7ec', INK, 4); T(c, 'CLOSED', 0, 4, '64px "Lilita One"', RED); c.restore();
    // jigsaw sign: onion piece + missing piece
    const mk = clamp((t - tMiss) / 0.4), mon = clamp((t - tMoney) / 0.3);
    c.save(); c.translate(1080, 170); rr(c, -300, -80, 280, 160, 12); fillStroke(c, '#7d4698', INK, 5); onion(c, -160, 4, 0.8);
    if (mk > 0) { c.save(); c.globalAlpha = mk; c.setLineDash([16, 10]); c.strokeStyle = mon > 0 ? YEL : '#fbf7ea'; c.lineWidth = 6; rr(c, 20, -80, 280, 160, 12); c.stroke(); c.setLineDash([]); if (mon > 0) { c.fillStyle = `rgba(255,214,80,${0.25 * mon})`; c.fill(); T(c, '$ ?', 160, 6, '80px "Lilita One"', YEL); } else T(c, '?', 160, 6, '90px "Lilita One"', '#fbf7ea'); c.restore(); }
    c.restore();
    // two crooks arrive with crates and wait
    const a = walkTo(L, 0.2, 2.2, 2150, 1530), b = walkTo(L, 0.4, 2.2, 2400, 1760);
    const crate = (cc) => { cc.save(); cc.translate(0, 96); rr(cc, -40, -26, 80, 52, 4); fillStroke(cc, '#a87a4a', INK, 3); cc.strokeStyle = 'rgba(0,0,0,.3)'; cc.lineWidth = 3; cc.beginPath(); cc.moveTo(-40, 0); cc.lineTo(40, 0); cc.stroke(); cc.restore(); };
    drawChar(c, { ...THUG1, x: a.x, y: FLOOR + 110, s: 1.2, face: a.moving ? -1 : (t > tMoney ? 0 : -1), walk: a.walk, arms: t > tMoney ? [0.9, 0.9] : [0.9, 0.95], hold: t > tMoney ? null : crate, mood: t > tMoney ? 'worried' : 'smug' }, t);
    drawChar(c, { ...THUG2, x: b.x, y: FLOOR + 110, s: 1.2, face: b.moving ? -1 : (Math.sin(t * 1.3) > 0.5 ? 1 : -1), walk: b.walk, arms: [0.9, 0.95], hold: crate, mood: 'angry' }, t);
  }, (c, t, k, L) => { const c0 = { x: 960, y: 540, z: 1.0 }, c1 = { x: 980, y: 520, z: 1.06 }, [hx, hy] = scr(c0, c1, k, 1530, FLOOR + 110 - 360);
    tag(c, 'CRIMINALS', hx + 100, hy - 60, t - tCrim, { bg: '#26211f', color: '#ff6a5a', size: 40 }); caption(c, 'MONEY', 640, 980, t - tMoney, 2.2, { size: 110 }); }, 0.1, 0.5);

  // ---------------- n9: Satoshi and Bitcoin ----------------
  const tMyst = B('n9', 'mysterious'), tSat = B('n9', 'satoshi'), tRel = B('n9', 'released'), tDig = B('n9', 'digital'), tBank = B('n9', 'bank'), tNames = B('n9', 'names'), tNob = B('n9', 'nobody');
  add(B('n9') - 0.1, 'satoshi', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 990, y: 520, z: 1.07 }, k);
    room(c, t, { wall: '#232a44', wall2: '#1a2036', wainscot: 660, floor: '#2e2a30', items: (cc) => {
      rr(cc, 160, 150, 420, 320, 4); fillStroke(cc, '#0e1428', INK, 5); cc.save(); cc.beginPath(); cc.rect(166, 156, 408, 308); cc.clip(); cc.fillStyle = '#16204a'; cc.fillRect(166, 156, 408, 308); cc.fillStyle = '#fff6cc'; cc.beginPath(); cc.arc(480, 230, 34, 0, 7); cc.fill(); glowSpot(cc, 480, 230, 140, 'rgba(255,240,190,.4)'); let xx = 160; const r = rng(8); while (xx < 600) { const bw = 40 + r() * 60, bh = 60 + r() * 150; cc.fillStyle = '#0a0f24'; cc.fillRect(xx, 470 - bh, bw, bh); for (let wy = 470 - bh + 10; wy < 460; wy += 20) for (let wx = xx + 6; wx < xx + bw - 8; wx += 14) if (r() > .6) { cc.fillStyle = '#f2c77a'; cc.fillRect(wx, wy, 6, 8); } xx += bw + 4; } cc.restore();
      cc.lineWidth = 6; cc.strokeStyle = '#2a3050'; cc.beginPath(); cc.moveTo(370, 150); cc.lineTo(370, 470); cc.stroke();
      rr(cc, 1340, 170, 340, 250, 4); fillStroke(cc, '#e8e2d2', INK, 4); T(cc, 'A → B', 1510, 240, '700 64px "Caveat"', '#2a3a7a'); T(cc, 'no bank?', 1510, 330, '700 56px "Caveat"', '#c7342a');
      cc.fillStyle = '#3a2f2a'; cc.fillRect(700, 200, 300, 14); [710, 750, 790, 840, 880, 930].forEach((x, i) => { rr(cc, x, 200 - 70 - (i % 3) * 10, 30, 70 + (i % 3) * 10, 3); fillStroke(cc, ['#5a6f86', '#8c3b2e', '#c79a3c', '#3e6b4a', '#6b4a7a', '#2f4f6b'][i], INK, 2); });
    } });
    glowSpot(c, 1120, 560, 460, 'rgba(110,200,255,.3)');
    const SAT = { ...SATOSHI, x: 800, y: FLOOR + 40, s: 1.2, face: 1, arms: typing(t, 24), glow: { color: 'rgba(110,200,255,.5)', side: 1 } };
    hooded(c, SAT, t);
    tableSide(c, 870, 460, FLOOR + 40 - 204, '#4a3a30'); laptopSide(c, 1020, FLOOR + 40 - 204, t, { face: -1 }); rr(c, 1230, FLOOR + 40 - 250, 50, 46, 6); fillStroke(c, '#c9c2b0', INK, 3); glowSpot(c, 1290, FLOOR - 300, 160, 'rgba(255,214,150,.4)');
    // the coin rises out of the laptop
    const rk = clamp((t - tRel) / 1.2); if (rk > 0) { const x = lerp(960, 1380, easeOut(rk)), y = lerp(600, 320, easeOut(rk)); glowSpot(c, x, y, 260 * rk, 'rgba(255,190,80,.65)'); c.save(); c.translate(x, y); c.scale(Math.max(0.15, Math.abs(Math.cos(t * 2.5))), 1); btc(c, 0, 0, 40 + 70 * easeOut(rk)); c.restore(); }
  }, (c, t, k, L) => { dateTag(c, '2009', L - 0.3); nameCard(c, 'SATOSHI NAKAMOTO', 'creator of Bitcoin (identity unknown)', t - tSat); const c0 = { x: 960, y: 540, z: 1.0 }, c1 = { x: 990, y: 520, z: 1.07 }, [hx, hy] = scr(c0, c1, k, 800, FLOOR + 40 - 290);
    qmark(c, hx - 10, hy - 140, t - tMyst, 0.9); caption(c, 'BITCOIN', 1380, 520, t - tRel - 0.4, 2.0, { size: 84 }); }, 0.06, 0.5);

  add(tDig - 0.1, 'digital cash', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 550, z: 1.04 }, k); deskBg(c, '#24405a'); glowSpot(c, 960, 620, 700, 'rgba(255,190,80,.18)');
    c.fillStyle = '#1c3248'; c.fillRect(-400, 1000, W + 800, 400);
    const icons = [['BANK', tBank], ['NAMES', tNames], ['IN CHARGE', tNob]];
    icons.forEach(([lab, tc], i) => { const x = 560 + i * 400, y = 270, a = clamp((L - 0.2 - i * 0.2) / 0.35); if (a <= 0) return; c.save(); c.translate(x, y); c.scale(pop(a), pop(a)); rr(c, -140, -150, 280, 300, 18); fillStroke(c, '#fbf7ea', INK, 5);
      if (i === 0) { c.beginPath(); c.moveTo(-90, -40); c.lineTo(0, -100); c.lineTo(90, -40); c.closePath(); fillStroke(c, '#c9d6e6', INK, 4); for (let j = 0; j < 4; j++) { rr(c, -76 + j * 44, -34, 20, 90, 3); fillStroke(c, '#e8e2d4', INK, 3); } rr(c, -100, 56, 200, 20, 3); fillStroke(c, '#c9d6e6', INK, 3); }
      else if (i === 1) { rr(c, -100, -80, 200, 130, 10); fillStroke(c, '#dfe9ef', INK, 4); c.beginPath(); c.arc(-50, -24, 26, 0, 7); fillStroke(c, '#f6f1e7', INK, 3); c.fillStyle = '#3a4050'; c.fillRect(-10, -50, 90, 10); c.fillRect(-10, -26, 70, 10); c.fillRect(-10, -2, 80, 10); }
      else { drawChar(c, { name: 'boss', x: 0, y: 70, s: 0.42, hair: 'side', hairColor: '#4a3220', outfit: 'suit', color: '#2f3440', tie: '#8c2f2a', qaSkip: true, mood: 'smug', arms: [0.1, 0.1], id: 893 }, t); c.save(); c.translate(0, -72); c.scale(0.4, 0.4); c.beginPath(); c.moveTo(-70, 40); c.lineTo(-80, -30); c.lineTo(-40, 5); c.lineTo(0, -50); c.lineTo(40, 5); c.lineTo(80, -30); c.lineTo(70, 40); c.closePath(); fillStroke(c, '#f2b632', INK, 8); c.restore(); }
      T(c, lab, 0, 112, `${lab.length > 6 ? 36 : 44}px "Lilita One"`, INK);
      const ck = clamp((t - tc) / 0.3); if (ck > 0) { c.save(); c.globalAlpha = 0.25 * ck; c.fillStyle = '#000'; rr(c, -140, -150, 280, 300, 18); c.fill(); c.restore(); cross(c, 0, -10, 1.6 * pop(ck)); }
      c.restore(); });
    // two people swap the coin phone to phone
    const A = [580, 760], Bq = [1340, 760]; const leg = (t - tDig - 0.2) / 1.5, n = Math.floor(leg), f = leg - n; let cp = null, from = A, to = Bq, q = 0;
    if (leg > 0) { from = n % 2 ? Bq : A; to = n % 2 ? A : Bq; q = ease(clamp(f / 0.85)); cp = bez(from, to, q, 0.4); }
    const ph = (who, x, fc, id) => drawChar(c, { ...who, x, y: 1070, s: 1.25, face: fc, arms: fc > 0 ? [0.15, 1.3 + Math.sin(t * 2 + id) * 0.05] : [1.3 + Math.sin(t * 2 + id) * 0.05, 0.15], hold: phoneHold, holdSide: fc, mood: 'smug' }, t);
    ph(CROWD(6), 400, 1, 0); ph(CROWD(9), 1520, -1, 1);
    if (cp) { c.save(); c.strokeStyle = 'rgba(255,214,120,.8)'; c.lineWidth = 6; c.setLineDash([6, 14]); c.lineCap = 'round'; c.beginPath(); for (let j = 0; j <= 30; j++) { const [x, y] = bez(from, to, q * j / 30, 0.4); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
      glowSpot(c, cp[0], cp[1], 180, 'rgba(255,190,80,.6)'); c.save(); c.translate(cp[0], cp[1]); c.scale(Math.max(0.2, Math.abs(Math.cos(t * 3))), 1); btc(c, 0, 0, 70); c.restore(); } else { glowSpot(c, A[0], A[1], 140, 'rgba(255,190,80,.5)'); btc(c, A[0], A[1], 50); }
  }, (c, t, k, L) => { caption(c, 'DIGITAL CASH', 960, 990, t - tDig, tBank - tDig + 0.2, { size: 76 }); }, 0.04, 0.4);

  // ---------------- n10: untraceable, unfreezable -> the hidden shop ----------------
  const tTrace = B('n10', 'trace'), tFreeze = B('n10', 'freeze'), tThe = B('n10', 'the'), tHide = B('n10', 'hideout'), tSome = B('n10', 'someone'), tOpen = B('n10', 'open'), tShop = B('n10', 'shop');
  add(B('n10') - 0.1, 'trace freeze', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 545, z: 1.04 }, k);
    // left: footprints vanish into the onion fog
    c.save(); c.beginPath(); c.rect(-400, -400, 1352, H + 800); c.clip(); alley(c, t, { bins: false });
    glowSpot(c, 120, 640, 420, 'rgba(170,90,255,.55)'); onion(c, 130, 520, 0.9, Math.sin(t) * 0.05);
    for (let i = 0; i < 9; i++) { const x = 820 - i * 80, y = FLOOR + 70 + (i % 2) * 22, fade = clamp((t - tTrace + 0.6 - (9 - i) * 0.07) / 0.3); c.save(); c.globalAlpha = 0.85 * (1 - fade) * clamp(1 - i * 0.08); c.fillStyle = '#c9b8e8'; c.beginPath(); c.ellipse(x, y, 22, 11, 0, 0, 7); c.fill(); c.restore(); }
    for (let i = 0; i < 5; i++) { c.save(); c.globalAlpha = 0.25; c.fillStyle = '#b48ae8'; c.beginPath(); c.ellipse(80 + Math.sin(t * 0.5 + i) * 60 + i * 50, 700 + i * 40, 260, 70, 0, 0, 7); c.fill(); c.restore(); }
    const lost = t > tTrace;
    drawChar(c, { ...AGENT(1), x: 640, y: FLOOR + 90, s: 1.05, face: lost ? 0 : -1, arms: lost ? [2.75, 0.1] : [1.1, 0.15], hold: lost ? null : glassHold, holdSide: -1, mood: lost ? 'worried' : 'neutral', lookY: lost ? 0 : 14 }, t);
    c.restore();
    // right: the freeze stamp misses the coin
    c.save(); c.beginPath(); c.rect(968, -400, 1400, H + 800); c.clip();
    c.fillStyle = '#e8dcc0'; c.fillRect(968, -400, 1400, H + 800); for (let i = 0; i < 4; i++) { rr(c, 1020 + i * 260, 80, 70, 620, 4); fillStroke(c, '#f4ecd8', INK, 3); rr(c, 1004 + i * 260, 60, 102, 30, 3); fillStroke(c, '#e2d6b8', INK, 3); }
    rr(c, 1060, 300, 520, 90, 6); fillStroke(c, '#1d2a44', INK, 4); T(c, 'BANK', 1320, 346, '56px "Lilita One"', '#e8c66a');
    const sk = t - tFreeze, down = sk > -0.35 && sk < 0.25;
    drawChar(c, { ...BANKER, x: 1640, y: 960, s: 1.2, face: -1, arms: [down ? 1.25 : 2.6, 0.15], hold: stampHold, holdSide: -1, mood: sk > 0.2 ? 'shock' : 'angry' }, t);
    rr(c, 968, 830, 1400, 40, 4); fillStroke(c, '#7a5638', INK, 4); c.fillStyle = '#5a3f2c'; c.fillRect(968, 870, 1400, 400);
    const hop = clamp((sk + 0.1) / 0.8), cx = 1380 - hop * 300, cy = 776 - Math.sin(hop * Math.PI) * 300; glowSpot(c, cx, cy, 160, 'rgba(255,190,80,.5)'); c.save(); c.translate(cx, cy); c.rotate(hop * 5); btc(c, 0, 0, 56); c.restore();
    if (sk > 0 && sk < 1.5) { c.save(); c.globalAlpha = clamp(1.5 - sk); c.translate(1420, 818); c.rotate(-0.08); c.strokeStyle = RED; c.lineWidth = 5; rr(c, -80, -16, 160, 32, 4); c.stroke(); T(c, 'FROZEN', 0, 2, '26px "Lilita One"', RED); c.restore(); }
    c.restore();
    c.fillStyle = INK; c.fillRect(952, -400, 16, H + 800);
  }, (c, t, k, L) => { tag(c, 'CAN\'T BE TRACED', 480, 130, t - tTrace, { bg: '#7d4698', color: '#fff', size: 48 }); tag(c, 'CAN\'T BE FROZEN', 1440, 130, t - tFreeze, { bg: '#f2a13a', color: INK, size: 48 }); }, 0.06, 0.5);

  add(tThe - 0.1, 'hidden shop', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1010, y: 540, z: 1.08 }, k); alley(c, t);
    // onion and coin drift together and become a doorway
    const mg = clamp((t - tHide + 0.9) / 1.0), dk = clamp((t - tHide) / 0.5);
    if (mg < 1) { const ox = lerp(420, 1060, ease(mg)), bx = lerp(1640, 1060, ease(mg)), y = lerp(330, 520, ease(mg)); c.save(); c.globalAlpha = 1 - clamp((mg - 0.8) / 0.2); glowSpot(c, ox, y, 200, 'rgba(170,90,255,.6)'); onion(c, ox, y, 1.2, Math.sin(t) * 0.06); glowSpot(c, bx, y, 200, 'rgba(255,190,80,.6)'); btc(c, bx, y, 70); c.restore(); }
    if (dk > 0) { c.save(); c.globalAlpha = dk; glowSpot(c, 1060, 620, 520 * dk, 'rgba(170,90,255,.55)');
      rr(c, 920, 380, 280, FLOOR - 380, 10); fillStroke(c, '#c69aff', INK, 6); rr(c, 940, 400, 240, FLOOR - 400, 6); fillStroke(c, '#5a3a2a', INK, 4);
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; rr(c, 960, 420, 200, 160, 4); c.stroke(); rr(c, 960, 600, 200, 200, 4); c.stroke();
      c.beginPath(); c.arc(1150, 640, 10, 0, 7); fillStroke(c, '#d8b65a', INK, 3); onion(c, 1060, 330, 0.55); rr(c, 1030, 690, 60, 12, 4); fillStroke(c, '#f2a13a', INK, 2.5);
      c.beginPath(); c.arc(1060, 430, 7, 0, 7); fillStroke(c, '#c9ced6', INK, 2); c.restore(); }
    // someone hangs an OPEN sign
    const w = walkTo(t - tSome + 0.2, 0, 1.6, -150, 800), hung = t > tOpen - 0.05;
    const signAt = hung ? [1060, 470 + Math.sin(clamp((t - tOpen) * 4, 0, 6) * 2) * 6 * Math.exp(-(t - tOpen) * 1.5)] : null;
    if (t > tSome - 0.3) hooded(c, { ...OPENER, x: w.x, y: FLOOR + 50, s: 1.2, face: w.moving ? 1 : (t > tShop ? 0 : 1), walk: w.walk, arms: w.moving ? [0.9, 0.9] : (hung ? (t > tShop ? idle(t, 5).arms : [0.15, 1.6]) : [0.9, 1.9]), hold: !hung ? (cc) => { cc.save(); cc.translate(0, 90); cc.rotate(-0.9); openSign(cc, 0, 30, 0.6, 0); cc.restore(); } : null }, t, 'rgba(200,140,255,.8)');
    if (signAt) openSign(c, signAt[0], signAt[1], 0.85, clamp((t - tOpen) / 0.3), t);
  }, (c, t, k, L) => { caption(c, 'THE PERFECT HIDEOUT', 960, 140, t - tHide, tSome - tHide + 0.2, { size: 70 }); }, 0.12, 0.5);
}

// neon OPEN sign hanging from a hook: lit 0..1
function openSign(c, x, y, s, lit, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-70, -40); c.lineTo(0, -80); c.lineTo(70, -40); c.stroke();
  rr(c, -150, -46, 300, 120, 14); fillStroke(c, '#22202a', INK, 5);
  if (lit > 0) glowSpot(c, 0, 14, 260, `rgba(255,80,120,${0.6 * lit})`);
  c.save(); c.font = '78px "Lilita One"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = lit > 0 ? `rgba(255,120,150,${lit})` : '#5a4a50'; c.lineWidth = 6; c.strokeText('OPEN', 0, 16); c.fillStyle = lit > 0 ? `rgba(255,235,240,${0.4 + 0.6 * lit})` : '#3a3440'; c.fillText('OPEN', 0, 16); c.restore();
  c.restore();
}
