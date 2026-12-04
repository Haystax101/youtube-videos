// 006 PART VI "The kings turn on their own" (beats p6, r1-r15): ransomware kings, LockBit and its takeover by the
// NCA, LockBitSupp named, Incognito Market's extortion, Pharaoh unmasked (Rui-Siang Lin), the JFK arrest, 30 years,
// and Archetyp's fall. Every time is cued from the narration (B / nth / end), never absolute seconds.
import { W, H, INK, YEL, RED, drawChar, camera, caption, dateTag, nameCard, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rng, rr, fillStroke, shade, textOutlined, cached } from '/prototypes/casefile2d/engine.js';
import { mapInsert } from '/prototypes/casefile2d/sets.js';
import { FLOOR, room, windowFrame, plant, bookshelf, cabinet, wallClock, frameArt, flag, courtroom, serverRack } from '/prototypes/casefile2d/sets2.js';
import { wantedPoster, ransomWard } from '/prototypes/casefile2d/sets4.js';
import { airportGate } from '/prototypes/casefile2d/sets5.js';
import { policeVan, apartmentBlock } from '/prototypes/casefile2d/sets6.js';
import { judge, cuffsHold, flash, walkPath } from '/prototypes/casefile2d/sets7.js';
import { HOROSHEV, LIN, AGENT, COP, GERMAN, DUTCH, CROWD, T, bg, idle, btc, stamp, tick, photo, partCard, crown, wallOfKings, glowSpot } from './common.js';

// ---------- local cast (ids 680+) ----------
const KING = { ...HOROSHEV };                     // the LockBit boss: hooded, face in shadow until named
const BUYER = { name: 'Buyer', hair: 'beanie', capColor: '#3a2a4a', outfit: 'hoodie', color: '#4a3f6a', legs: '#2a2b33', id: 681 };
const NURSE = { name: 'Nurse', hair: 'long', hairColor: '#6b4a2a', outfit: 'tee', color: '#3fa0a0', legs: '#3a8f8f', id: 682 };
const TEACHER = { name: 'Teacher', hair: 'side', hairColor: '#8a5a32', outfit: 'shirt', color: '#c9783a', legs: '#3a4050', glasses: true, id: 683 };
const CLERK = { name: 'Clerk', hair: 'short', hairColor: '#2a1c16', outfit: 'suit', color: '#3a4a63', legs: '#2a2f3a', tie: '#c7342a', id: 684 };
const DOCTOR = { name: 'Doctor', hair: 'short', hairColor: '#c9a24a', outfit: 'shirt', color: '#f2f2ee', legs: '#3a4a63', glasses: true, id: 685 };
const AFF = { name: 'Affiliate', hair: 'beanie', capColor: '#1e2430', outfit: 'hoodie', color: '#2f3a4a', legs: '#1d2026', glasses: true, stubble: true, id: 686 };
const AFF2 = { name: 'Affiliate2', hair: 'messy', hairColor: '#5a3a22', outfit: 'hoodie', color: '#5a2f3a', legs: '#22242a', id: 687 };
const INKED = { name: 'Inked', hair: 'buzz', hairColor: '#2a1c16', outfit: 'tee', color: '#2f2f36', legs: '#2a2b33', stubble: true, id: 688 };
const ARTIST = { name: 'Artist', hair: 'long', hairColor: '#7a2a5a', outfit: 'tee', color: '#1d1f24', legs: '#1a1c22', id: 689 };
const NCA = (i) => ({ name: 'NCA' + i, hair: ['side', 'short', 'long'][i], hairColor: ['#2a1c16', '#8a5a32', '#c9a24a'][i], outfit: i === 1 ? 'suit' : 'shirt', color: ['#dfe6ee', '#2f3440', '#f2f2ee'][i], legs: '#2a2f3a', tie: '#2a4a7a', glasses: i === 2, id: 690 + i });
const PHARAOH = { name: 'Pharaoh', hair: 'short', hairColor: '#111214', outfit: 'shirt', color: '#1a1c24', legs: '#15161b', id: 694 };   // Lin in shadow
const SLP = (i) => ({ name: 'SLP' + i, hair: ['buzz', 'short', 'long', 'buzz', 'side'][i % 5], hairColor: '#1a1412', outfit: 'police', color: '#f4f4f0', legs: '#1d2a44', cap: i % 2 === 0, capColor: '#1d2a44', id: 740 + i });
const FORCES = [COP(1), GERMAN(1), DUTCH(1), { name: 'ForceSE', hair: 'side', hairColor: '#c9a24a', outfit: 'police', color: '#2b2f3a', legs: '#2b2f3a', cap: true, capColor: '#1a1d24', id: 751 },
  { name: 'ForceES', hair: 'short', hairColor: '#2a1c16', outfit: 'police', color: '#1d2a44', legs: '#1d2a44', cap: true, capColor: '#13203a', id: 752 }, { ...AGENT(1), name: 'ForceUS' }];
const SPCOP = (i) => ({ name: 'Policia' + i, hair: 'buzz', hairColor: '#1e1816', outfit: 'police', color: '#1d2a44', legs: '#1d2a44', cap: true, capColor: '#13203a', id: 760 + i });
const ABOSS = { name: 'ArchBoss', hair: 'short', hairColor: '#3a2a1e', outfit: 'hoodie', color: '#6a6f7a', legs: '#2a2b33', stubble: true, id: 765 };

// ---------- helpers ----------
const P = (c, who, o, t) => drawChar(c, { ...who, ...o }, t);
const I = (t, id, f) => { const d = idle(t, id); return { arms: d.arms, face: d.face === 0 ? 0 : f }; };
const hand = (x, y, s, f, arms, side) => { const ang = arms[side < 0 ? 0 : 1], th = (f === 0 ? -side * ang : -f * ang) - side * 0.1; return [x + s * (side * 38 - 76 * Math.sin(th)), y + s * (-160 + 76 * Math.cos(th))]; };
const headAt = (x, y, s = 1, f = 0) => [x + f * 4 * s, y - 236 * s];
const sky = (c, a, b, y1 = FLOOR) => { const g = c.createLinearGradient(0, -300, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-400, -400, W + 800, y1 + 400); };
const typeArms = (t, id = 0) => [0.32 + Math.abs(Math.sin(t * 13 + id)) * 0.12, 0.32 + Math.abs(Math.sin(t * 11 + id * 2)) * 0.12];
const clock = (sec) => { sec = Math.max(0, sec); const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60), s = Math.floor(sec % 60); return [d, h, m, s].map(v => String(v).padStart(2, '0')).join(':'); };
function cloud(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); [[0, 0, 50], [48, -20, 44], [96, 0, 46], [48, 14, 40]].forEach(([a, b, r]) => { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); }); c.fill(); c.restore(); }

// a hood around a character's head (call hoodBack before drawChar, hoodFront after). shadow 0..1 darkens the face
function hoodBack(c, x, y, s, f = 0, col = '#1b1e27') { const [hx, hy] = headAt(x, y, s, f); c.save(); c.translate(hx, hy); c.scale(s, s); c.beginPath(); c.ellipse(0, 8, 82, 88, 0, 0, 7); fillStroke(c, col, INK, 3.5); c.restore(); }
function hoodFront(c, x, y, s, f = 0, col = '#1b1e27', shadow = 0.9, t = 0) {
  const [hx, hy] = headAt(x, y, s, f); c.save(); c.translate(hx, hy); c.scale(s, s);
  if (shadow > 0) { c.save(); c.beginPath(); c.arc(0, 0, 59, 0, 7); c.clip(); c.fillStyle = `rgba(8,10,16,${shadow})`; c.fillRect(-62, -62, 124, 124); c.restore();
    if (shadow > 0.5) { const bl = (t % 3.7) < 0.12; c.fillStyle = '#dff1ff'; [-18, 18].forEach(ex => { c.save(); c.shadowColor = 'rgba(160,220,255,.9)'; c.shadowBlur = 12; c.beginPath(); c.ellipse(ex + f * 10, 0, 7, bl ? 1.2 : 4, 0, 0, 7); c.fill(); c.restore(); }); } }
  c.beginPath(); c.ellipse(0, 4, 82, 88, 0, Math.PI * 0.78, Math.PI * 2.22); c.ellipse(0, 14, 58, 64, 0, Math.PI * 2.18, Math.PI * 0.82, true); c.closePath(); fillStroke(c, col, INK, 3.5);
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 4, 74, 80, 0, Math.PI * 1.15, Math.PI * 1.6); c.stroke();
  c.restore();
}
// the Pharaoh's nemes headdress (Egyptian striped cloth) on a head; face shadowed for the unknown boss
function nemes(c, x, y, s, f = 0, shadow = 0.92, t = 0, a = 1) {
  const [hx, hy] = headAt(x, y, s, f); c.save(); c.translate(hx, hy); c.scale(s, s); c.globalAlpha = a;
  if (shadow > 0) { c.save(); c.beginPath(); c.arc(0, 0, 59, 0, 7); c.clip(); c.fillStyle = `rgba(14,12,22,${shadow})`; c.fillRect(-62, -62, 124, 124); c.restore();
    if (shadow > 0.5) { const bl = (t % 4.1) < 0.12; c.fillStyle = '#ffe9a8'; [-18, 18].forEach(ex => { c.save(); c.shadowColor = 'rgba(255,210,90,.9)'; c.shadowBlur = 12; c.beginPath(); c.ellipse(ex + f * 10, 2, 7, bl ? 1.2 : 4, 0, 0, 7); c.fill(); c.restore(); }); } }
  c.beginPath(); c.moveTo(-62, -26); c.quadraticCurveTo(-66, -84, 0, -86); c.quadraticCurveTo(66, -84, 62, -26); c.lineTo(72, 14); c.lineTo(96, 108); c.lineTo(52, 112); c.lineTo(46, 26); c.quadraticCurveTo(42, -30, 0, -32); c.quadraticCurveTo(-42, -30, -46, 26); c.lineTo(-52, 112); c.lineTo(-96, 108); c.lineTo(-72, 14); c.closePath();
  c.save(); c.clip(); c.fillStyle = '#e8b83a'; c.fillRect(-100, -90, 200, 210); c.fillStyle = '#24418f'; for (let yy = -90; yy < 120; yy += 20) { c.beginPath(); c.moveTo(-100, yy); c.lineTo(100, yy + 6); c.lineTo(100, yy + 15); c.lineTo(-100, yy + 9); c.fill(); } c.restore();
  c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
  rr(c, -50, -40, 100, 14, 5); fillStroke(c, '#f2c84a', INK, 3);
  c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(10, -50, 0, -38); c.quadraticCurveTo(-10, -50, 0, -60); fillStroke(c, '#f2c84a', INK, 2.5);
  c.restore();
}
// laptop seen from behind (its screen faces the person behind the desk); glow lights their face
function laptopBack(c, x, top, s = 1, glow = 'rgba(110,220,255,.32)', closed = 0) {
  c.save(); c.translate(x, top); c.scale(s, s);
  rr(c, -104, -8, 208, 10, 3); fillStroke(c, '#8a9198', INK, 3);
  const h = 92 * (1 - closed * 0.92);
  c.beginPath(); c.moveTo(-96, -6); c.lineTo(96, -6); c.lineTo(90, -6 - h); c.lineTo(-90, -6 - h); c.closePath(); fillStroke(c, '#c3c9d1', INK, 3.5);
  c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-80, -10); c.lineTo(-56, -10); c.lineTo(-62, -2 - h); c.lineTo(-84, -2 - h); c.fill();
  if (h > 30) { c.beginPath(); c.arc(0, -6 - h / 2, 10, 0, 7); fillStroke(c, '#e9edf2', 'rgba(0,0,0,.3)', 2); }
  c.restore(); if (glow && closed < 0.5) glowSpot(c, x, top - 150 * s, 190 * s, glow);
}
// desk front panel (hides legs); top y
function deskFront(c, x, w, top = 760, col = '#3a3f4a', trim = '#4a5160') {
  rr(c, x, top, w, 24, 4); fillStroke(c, trim, INK, 3.5); rr(c, x + 14, top + 24, w - 28, FLOOR + 400 - top, 3); fillStroke(c, col, INK, 3.5);
  c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(x + 24, top + 34, w - 48, 8);
}
// a person behind a desk, big in frame, laptop off to one side so the face stays clear
function bust(c, who, x, t, o = {}) {
  const s = o.s || 1.25, y = o.y || 960, top = y - 108 * s, side = o.side || 1;
  P(c, who, { x, y, s, face: o.face ?? 0, arms: o.arms || typeArms(t, who.id || 0), mood: o.mood, eyes: o.eyes, glow: o.glow }, t);
  deskFront(c, x - 200 * s, 400 * s, top, o.desk || '#4a3a30', o.trim || '#6a5240');
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; rr(c, x - 170 * s, top + 44, 150 * s, 60, 4); c.stroke(); rr(c, x + 20 * s, top + 44, 150 * s, 60, 4); c.stroke();
  c.fillStyle = '#c9a65a'; [x - 95 * s, x + 95 * s].forEach(hx => { c.beginPath(); c.arc(hx, top + 74, 5, 0, 7); c.fill(); });
  if (o.mug) { rr(c, x - side * 150 * s - 18, top - 40, 36, 40, 6); fillStroke(c, '#b2402e', INK, 3); }
  if (o.laptop !== false) laptopBack(c, x + side * 128 * s, top, 0.78 * s, o.screen === undefined ? 'rgba(110,220,255,.35)' : o.screen, o.closed || 0);
}
// handcuffs joining both hands (character facing front with arms [-0.3, -0.3])
function cuffs(c, x, y, s = 1) { const L0 = hand(x, y, s, 0, [-0.3, -0.3], -1), R0 = hand(x, y, s, 0, [-0.3, -0.3], 1); c.save(); c.lineWidth = 7 * s; c.strokeStyle = INK; [L0, R0].forEach(([a, b]) => { c.beginPath(); c.arc(a, b + 2 * s, 13 * s, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(L0[0] + 12 * s, L0[1]); c.lineTo(R0[0] - 12 * s, R0[1]); c.stroke(); c.strokeStyle = '#c9ced6'; c.lineWidth = 4 * s; [L0, R0].forEach(([a, b]) => { c.beginPath(); c.arc(a, b + 2 * s, 13 * s, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(L0[0] + 12 * s, L0[1]); c.lineTo(R0[0] - 12 * s, R0[1]); c.stroke(); c.restore(); }
// open laughing mouth over a drawn face
function laugh(c, x, y, s, f, t, id = 0) { const [hx, hy] = headAt(x, y, s, f), o = 0.6 + 0.4 * Math.abs(Math.sin(t * 9 + id)); c.save(); c.translate(hx + f * 10 * s, hy + 30 * s); c.scale(s, s); c.beginPath(); c.moveTo(-13, -4); c.quadraticCurveTo(0, -1, 13, -4); c.quadraticCurveTo(0, 10 + 14 * o, -13, -4); c.closePath(); fillStroke(c, '#6b2c2a', INK, 3); c.fillStyle = '#fff'; c.fillRect(-9, -3, 18, 4); c.restore(); }
// generic police badge (no real logos)
function badge(c, x, y, s = 1, col = '#2b4f8a', gold = '#d8b65a') {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -56); c.lineTo(44, -40); c.lineTo(40, 14); c.quadraticCurveTo(30, 46, 0, 60); c.quadraticCurveTo(-30, 46, -40, 14); c.lineTo(-44, -40); c.closePath(); fillStroke(c, col, INK, 3.5);
  c.beginPath(); c.arc(0, 0, 26, 0, 7); fillStroke(c, gold, INK, 2.5);
  c.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, r = j % 2 ? 7 : 17; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); fillStroke(c, col, INK, 1.5);
  c.restore();
}
function padlock(c, x, y, s = 1, col = YEL) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 16; c.beginPath(); c.arc(0, -30, 34, Math.PI, 0); c.stroke(); c.strokeStyle = col; c.lineWidth = 9; c.stroke(); rr(c, -52, -32, 104, 84, 10); fillStroke(c, col, INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); c.fillRect(-4, 0, 8, 22); c.restore(); }
// paper tag with a label
function tag(c, s, x, y, k = 1, col = '#f6efdd', size = 40, fill = INK) { if (k <= 0) return; const p = pop(clamp(k / 0.35)); c.save(); c.globalAlpha = clamp(k / 0.2); c.font = `${size}px "Lilita One"`; const w = c.measureText(s).width + 44; c.translate(x, y); c.rotate(-0.03); c.scale(p, p); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -w / 2 + 5, -size * 0.75 + 6, w, size * 1.5, 8); c.fill(); rr(c, -w / 2, -size * 0.75, w, size * 1.5, 8); fillStroke(c, col, INK, 3.5); T(c, s, 0, 3, `${size}px "Lilita One"`, fill); c.restore(); }
// browser chrome; returns nothing, content area is (x, y + 66, w, h - 66)
function browser(c, x, y, w, h, url, o = {}) {
  c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, x + 14, y + 18, w, h, 16); c.fill();
  rr(c, x, y, w, h, 16); fillStroke(c, o.bg || '#0d0f14', INK, 5);
  c.save(); rr(c, x, y, w, 66, 16); c.clip(); c.fillStyle = o.bar || '#2a2d36'; c.fillRect(x, y, w, 66); c.restore();
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y + 66); c.lineTo(x + w, y + 66); c.stroke();
  ['#e06a5a', '#e6c35a', '#7cc07a'].forEach((col, i) => { c.beginPath(); c.arc(x + 38 + i * 32, y + 33, 10, 0, 7); fillStroke(c, col, INK, 2); });
  rr(c, x + 150, y + 14, Math.min(w - 190, 900), 38, 19); fillStroke(c, '#16181f', INK, 2);
  c.save(); c.translate(x + 176, y + 34); c.beginPath(); c.ellipse(0, 3, 10, 12, 0, 0, 7); fillStroke(c, '#7d4698', null); c.strokeStyle = '#5a9a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -8); c.lineTo(-5, -14); c.moveTo(0, -8); c.lineTo(5, -14); c.stroke(); c.restore();
  T(c, url, x + 200, y + 34, '900 24px "Nunito"', '#c9cbd6', 'left');
}
function cursor(c, x, y, down = 0) { c.save(); c.translate(x, y); c.scale(1 - down * 0.15, 1 - down * 0.15); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 52); c.lineTo(14, 40); c.lineTo(24, 62); c.lineTo(34, 57); c.lineTo(24, 36); c.lineTo(42, 36); c.closePath(); fillStroke(c, '#fff', INK, 3.5); c.restore(); }
// a little file icon
function fileIcon(c, x, y, s = 1, col = '#f4f1ea', rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.beginPath(); c.moveTo(-28, -36); c.lineTo(14, -36); c.lineTo(28, -22); c.lineTo(28, 36); c.lineTo(-28, 36); c.closePath(); fillStroke(c, col, INK, 3); c.fillStyle = '#8a8f9a'; for (let i = 0; i < 4; i++) c.fillRect(-18, -16 + i * 12, 36 - (i % 2) * 10, 5); c.restore(); }
// generic drug packet (labelled zip bag) and pill bottle
function packet(c, x, y, s = 1, label = 'PILLS', col = '#e85a9a') { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -40, -48, 80, 96, 8); fillStroke(c, 'rgba(235,240,245,.92)', INK, 3); c.fillStyle = col; c.fillRect(-40, -48, 80, 12); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-40, -48, 80, 12);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-20 + (i % 3) * 20, 14 + Math.floor(i / 3) * 18, 8, 5, 0.3, 0, 7); fillStroke(c, col, INK, 1.5); } rr(c, -32, -28, 64, 22, 3); fillStroke(c, '#fff', INK, 2); T(c, label, 0, -17, '15px "Lilita One"', INK); c.restore(); }

// ---------- LockBit-style leak site (generic UI; the name only as text). rect in screen/world coords ----------
const VICTIMS = ['CITY HOSPITAL', 'OAKWOOD SCHOOL', 'GREEN LAW FIRM', 'RIVERSIDE CLINIC', 'NORTHGATE PLASTICS', 'TOWN COUNCIL', 'BLUE BAY SHIPPING', 'PINE DENTAL'];
function lockbitLogo(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -36, -36, 72, 72, 12); fillStroke(c, '#c8241c', INK, 3); c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(0, -8, 14, Math.PI, 0); c.stroke(); rr(c, -20, -8, 40, 30, 5); fillStroke(c, '#fff', null); c.fillStyle = '#c8241c'; c.fillRect(-3, 0, 6, 12); c.restore(); }
function lockbitPage(c, t, L, x, y, w, h, o = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.scale(w / 1600, h / 834);
  c.fillStyle = '#0c0e13'; c.fillRect(0, 0, 1600, 834);
  c.fillStyle = 'rgba(200,36,28,.06)'; for (let i = 0; i < 1600; i += 40) c.fillRect(i, 0, 2, 834);
  const tk = clamp(o.takeover || 0);
  // header
  c.fillStyle = '#14171f'; c.fillRect(0, 0, 1600, 104); c.fillStyle = '#c8241c'; c.fillRect(0, 100, 1600, 4);
  lockbitLogo(c, 64, 52, 1); T(c, 'LOCKBIT', 116, 44, '58px "Lilita One"', '#f4f1ea', 'left'); T(c, tk > 0.5 ? 'SEIZED' : 'LEAKED DATA', 120, 84, '900 20px "Nunito"', tk > 0.5 ? '#ff6a5a' : '#8b90a0', 'left');
  ['LEAKS', 'CONTACT', 'HOW TO BUY BITCOIN', 'AFFILIATE RULES'].forEach((s, i) => { const xx = 760 + [0, 130, 280, 560][i]; rr(c, xx - 12, 32, s.length * 15 + 24, 40, 20); fillStroke(c, '#1e222c', '#30364a', 2); T(c, s, xx, 52, '900 20px "Nunito"', '#c9cbd6', 'left'); });
  if (tk > 0) {
    // the takeover banner in LockBit's own layout
    c.save(); c.globalAlpha = tk; rr(c, 40, 126, 1520, 330, 14); fillStroke(c, '#151922', '#c8241c', 4);
    const lines = ['THIS SITE IS NOW UNDER THE CONTROL OF', 'THE NATIONAL CRIME AGENCY', 'OF THE UK'];
    lines.forEach((s, i) => T(c, s, 800, 180 + i * 72, `${i === 1 ? 70 : 54}px "Lilita One"`, i === 1 ? (o.hl ? '#ffd166' : '#ffffff') : '#f4f1ea'));
    if (o.hl) { const u = easeOut(o.hl); c.fillStyle = '#ffd166'; c.fillRect(800 - 420 * u, 290, 840 * u, 7); }
    for (let i = 0; i < 9; i++) badge(c, 248 + i * 138, 404, 0.56, ['#2b4f8a', '#1d2a44', '#3a5a3a', '#5a2f2f', '#2b4f8a', '#4a3a6a', '#1d2a44', '#2f5a6a', '#3a3f4a'][i]);
    c.restore();
  }
  // tiles
  const tiles = o.tiles || VICTIMS.map((n, i) => ({ title: n, clock: 120000 + hash(i * 3) * 400000, pub: o.pubIdx === i ? o.pubK : 0 }));
  const cols = 4, tw = 360, th = tk > 0 ? 170 : 300, gx = 26, y0 = tk > 0 ? 480 : 140;
  tiles.slice(0, tk > 0 ? 8 : 8).forEach((tl, i) => {
    const cx = 40 + (i % cols) * (tw + gx) + (1520 - cols * tw - (cols - 1) * gx) / 2, cy = y0 + Math.floor(i / cols) * (th + 22);
    if (cy + th > 834) return;
    const app = tl.at != null ? clamp((L - tl.at) / 0.3) : 1; if (app <= 0) return;
    c.save(); c.globalAlpha = app; rr(c, cx, cy, tw, th, 10); fillStroke(c, '#181b24', tl.pub > 0 ? '#c8241c' : '#2e3446', 3);
    if (tk === 0) { rr(c, cx + 16, cy + 16, tw - 32, 110, 6); fillStroke(c, '#222736', null); c.fillStyle = '#3a4258'; for (let r = 0; r < 4; r++) c.fillRect(cx + 34, cy + 34 + r * 22, 120 + hash(i * 7 + r) * 150, 9); }
    T(c, tl.title, cx + tw / 2, cy + (tk > 0 ? 50 : 156), `${tl.title.length > 16 ? 28 : 34}px "Lilita One"`, tl.revealed === false ? '#5a6076' : '#f4f1ea');
    if (tk === 0) { c.fillStyle = '#4a5066'; c.fillRect(cx + 40, cy + 186, tw - 80, 8); c.fillRect(cx + 70, cy + 202, tw - 140, 8); }
    const by = cy + th - 64; rr(c, cx + 24, by, tw - 48, 46, 8);
    if (tl.pub > 0) { fillStroke(c, '#c8241c', INK, 2); T(c, tl.pubText || 'PUBLISHED', cx + tw / 2, by + 24, '32px "Lilita One"', '#fff'); }
    else { fillStroke(c, '#0e1016', '#c8241c', 2); T(c, clock(tl.clock - L), cx + tw / 2, by + 24, '30px "Lilita One"', '#ff5a4a'); }
    c.restore();
  });
  // glitch while the site changes hands
  const gk = o.glitch || 0; if (gk > 0) { const fr = Math.floor(t * 24); for (let i = 0; i < 14 * gk; i++) { const yy = hash(i * 7 + fr) * 834, hh = 6 + hash(i * 3 + fr) * 40; c.fillStyle = hash(i + fr * 3) > 0.5 ? `rgba(255,40,40,${0.5 * gk})` : `rgba(80,220,255,${0.45 * gk})`; c.fillRect(hash(i * 11 + fr) * 300 - 150, yy, 1600, hh); } c.fillStyle = `rgba(255,255,255,${0.15 * gk * hash(fr)})`; c.fillRect(0, 0, 1600, 834); }
  c.restore();
}
// Incognito Market page (generic sleek UI, name as text)
function incogLogo(c, x, y, s = 1, col = '#fff') { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-34, -6); c.quadraticCurveTo(-30, -20, -12, -16); c.quadraticCurveTo(0, -10, 12, -16); c.quadraticCurveTo(30, -20, 34, -6); c.quadraticCurveTo(30, 14, 12, 10); c.quadraticCurveTo(0, 4, -12, 10); c.quadraticCurveTo(-30, 14, -34, -6); c.closePath(); fillStroke(c, col, INK, 2.5); c.fillStyle = '#2b1f4a'; c.beginPath(); c.ellipse(-16, -3, 7, 5, 0, 0, 7); c.ellipse(16, -3, 7, 5, 0, 0, 7); c.fill(); c.restore(); }
function incogHeader(c, w) { c.fillStyle = '#2b1f4a'; c.fillRect(0, 0, w, 96); incogLogo(c, 64, 48, 1.3); T(c, 'INCOGNITO', 120, 44, '52px "Lilita One"', '#fff', 'left'); T(c, 'MARKET', 124, 80, '900 18px "Nunito"', '#b9a8e8', 'left'); }

// pharaoh-headdress avatar icon (the boss's profile picture)
function pharaohAvatar(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.arc(0, 0, 120, 0, 7); fillStroke(c, '#1a1530', '#e8b83a', 8); c.save(); c.beginPath(); c.arc(0, 0, 116, 0, 7); c.clip(); glowSpot(c, 0, -10, 160, 'rgba(255,200,90,.35)'); P(c, PHARAOH, { x: 0, y: 196, s: 0.9, face: 0, qaSkip: true }, 0); nemes(c, 0, 196, 0.9, 0, 0.95, 0); c.restore(); c.restore(); }

// ---------- sets ----------
// slick dark room with a wall of monitors (the new kind of king)
function den(c, t, o = {}) {
  const g = c.createLinearGradient(0, -300, 0, FLOOR); g.addColorStop(0, '#0b0f1c'); g.addColorStop(1, '#1a2238'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  c.fillStyle = 'rgba(255,255,255,.035)'; for (let x = -400; x < W + 400; x += 120) c.fillRect(x, -400, 4, FLOOR + 400);
  // neon strip along the ceiling
  c.fillStyle = '#a23bff'; c.fillRect(-400, 46, W + 800, 8); glowSpot(c, 960, 50, 900, 'rgba(160,60,255,.18)');
  // wall of monitors
  const red = o.red ?? 0;
  for (let r = 0; r < 2; r++) for (let q = 0; q < 4; q++) {
    const i = r * 4 + q, mx = 250 + q * 420 - (r ? 0 : 0), my = 100 + r * 230, mw = 380, mh = 200;
    rr(c, mx - 10, my - 10, mw + 20, mh + 20, 8); fillStroke(c, '#141824', '#05070b', 4);
    const kind = i % 4, isRed = red > (i + 1) / 9;
    c.save(); c.beginPath(); c.rect(mx, my, mw, mh); c.clip(); c.fillStyle = isRed ? '#3a0c0c' : ['#06201a', '#0a1a30', '#1a0d26', '#081a2a'][kind]; c.fillRect(mx, my, mw, mh);
    if (kind === 0 || isRed) { c.fillStyle = isRed ? 'rgba(255,90,80,.9)' : 'rgba(90,255,160,.9)'; for (let l = 0; l < 9; l++) c.fillRect(mx + 16, my + 14 + l * 20, 40 + hash(i * 40 + l + Math.floor(t * 4 + l * 0.3)) * 250, 8); }
    else if (kind === 1) { c.fillStyle = '#1f4a6a'; [[40, 50, 90, 60], [150, 40, 70, 110], [250, 60, 90, 70], [300, 140, 40, 30]].forEach(([a, b, w2, h2]) => { rr(c, mx + a, my + b, w2, h2, 20); c.fill(); }); for (let d = 0; d < 12; d++) { const on = (t * 2 + d * 0.37) % 1 < 0.6; c.fillStyle = on ? '#ff4a3a' : '#7a2a2a'; c.beginPath(); c.arc(mx + 40 + hash(d * 5) * 300, my + 40 + hash(d * 9) * 120, 6, 0, 7); c.fill(); } }
    else if (kind === 2) { for (let b = 0; b < 8; b++) { const hh = 30 + hash(b * 3 + i) * 120 + Math.sin(t * 2 + b) * 8; c.fillStyle = b % 2 ? '#c84aff' : '#ff4a8a'; c.fillRect(mx + 30 + b * 42, my + mh - 20 - hh, 28, hh); } }
    else { padlock(c, mx + 110, my + 110, 0.9, '#ff5a4a'); c.fillStyle = 'rgba(255,255,255,.75)'; for (let l = 0; l < 4; l++) c.fillRect(mx + 200, my + 60 + l * 28, 140 - l * 20, 10); }
    c.restore(); glowSpot(c, mx + mw / 2, my + mh / 2, 280, isRed ? 'rgba(255,60,50,.16)' : ['rgba(80,255,160,.12)', 'rgba(80,160,255,.14)', 'rgba(200,80,255,.14)', 'rgba(255,90,80,.12)'][kind]);
  }
  // floor (glossy)
  c.fillStyle = '#0d111c'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  c.fillStyle = 'rgba(160,60,255,.1)'; for (let x = -400; x < W + 400; x += 160) c.fillRect(x, FLOOR + 10, 90, 300);
  // server racks at the sides
  serverRack(c, 20, FLOOR, 150, 340, t, 3); serverRack(c, 1750, FLOOR, 150, 340, t, 5);
}
// sleek black desk with a glowing keyboard edge
function denDesk(c, x, w, top, t) { deskFront(c, x, w, top, '#151925', '#232a3a'); c.fillStyle = 'rgba(160,80,255,.55)'; c.fillRect(x + 20, top + 2, w - 40, 4); rr(c, x + w / 2 - 150, top - 14, 300, 16, 4); fillStroke(c, '#202636', INK, 2.5); for (let i = 0; i < 14; i++) { c.fillStyle = hash(i + Math.floor(t * 10)) > 0.7 ? '#c9a8ff' : '#3a3f58'; c.fillRect(x + w / 2 - 140 + i * 20, top - 10, 14, 7); } }
// tattoo parlour
function tattooShop(c, t) {
  room(c, t, { wall: '#2a3a44', wall2: '#1f2a32', trim: '#3a4a56', floor: '#3a2f2a', wainscot: 640, items: (cc) => {
    // flash-art sheets
    [[140, 150], [420, 130], [1380, 150], [1640, 130]].forEach(([x, y], i) => { cc.save(); cc.translate(x, y); cc.rotate((i % 2 ? 0.03 : -0.03)); rr(cc, 0, 0, 220, 280, 4); fillStroke(cc, '#f3ecd8', INK, 3);
      cc.fillStyle = 'rgba(0,0,0,.25)'; cc.fillRect(8, 8, 220, 4);
      if (i === 0) { cc.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, r = j % 2 ? 24 : 60; cc.lineTo(110 + Math.cos(a) * r, 120 + Math.sin(a) * r); } cc.closePath(); fillStroke(cc, '#e8b83a', INK, 3); }
      if (i === 1) { cc.beginPath(); cc.moveTo(110, 200); cc.bezierCurveTo(20, 140, 50, 60, 110, 100); cc.bezierCurveTo(170, 60, 200, 140, 110, 200); fillStroke(cc, '#d9483b', INK, 3); }
      if (i === 2) { cc.strokeStyle = '#2b4f8a'; cc.lineWidth = 10; cc.beginPath(); cc.moveTo(110, 50); cc.lineTo(110, 210); cc.moveTo(60, 90); cc.lineTo(160, 90); cc.moveTo(50, 170); cc.quadraticCurveTo(110, 240, 170, 170); cc.stroke(); }
      if (i === 3) { cc.beginPath(); cc.arc(110, 130, 60, 0, 7); fillStroke(cc, '#3fae5e', INK, 3); cc.beginPath(); cc.arc(110, 130, 30, 0, 7); fillStroke(cc, '#d9483b', INK, 3); }
      T(cc, ['STARS', 'HEARTS', 'ANCHORS', 'ROSES'][i], 110, 250, '26px "Lilita One"', '#5a3e1c'); cc.restore(); });
    // neon sign
    const fl = 0.85 + 0.15 * Math.sin(t * 7) * Math.sin(t * 2.3); glowSpot(cc, 960, 150, 420, `rgba(255,70,180,${0.4 * fl})`);
    cc.save(); cc.shadowColor = '#ff4ab4'; cc.shadowBlur = 24; T(cc, 'TATTOO', 960, 150, '110px "Lilita One"', '#ffd6ef'); cc.restore();
    cc.strokeStyle = '#ff4ab4'; cc.lineWidth = 4; cc.strokeText && rr(cc, 700, 80, 520, 140, 30); cc.stroke();
  } });
  glowSpot(c, 960, 520, 600, 'rgba(255,220,170,.12)');
}
// London office of the National Crime Agency (generic)
function londonSky(c, x, y, w, h, t) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); sky(c, '#7fb0d8', '#f0d8b0', y + h);
  cloud(c, x + 40 + (t * 5) % 200, y + 40, 0.6);
  c.fillStyle = '#8796a8'; for (let i = 0; i < 8; i++) { const bw = 40 + hash(i * 3) * 50, bh = 60 + hash(i * 5) * 140; c.fillRect(x + i * (w / 8), y + h - bh, bw, bh); }
  // a clock tower and a glass spire
  const cx = x + w * 0.3; c.fillStyle = '#b89a6a'; c.fillRect(cx - 18, y + h - 250, 36, 250); c.beginPath(); c.moveTo(cx - 22, y + h - 250); c.lineTo(cx, y + h - 310); c.lineTo(cx + 22, y + h - 250); c.closePath(); c.fill(); c.beginPath(); c.arc(cx, y + h - 220, 13, 0, 7); fillStroke(c, '#f3ecd8', INK, 2);
  const sx = x + w * 0.72; c.fillStyle = '#9fb8cc'; c.beginPath(); c.moveTo(sx - 40, y + h); c.lineTo(sx, y + h - 290); c.lineTo(sx + 36, y + h); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.stroke();
  c.restore(); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(x, y, w, h); c.lineWidth = 4; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
}
function ncaOffice(c, t) {
  room(c, t, { wall: '#d6dde4', wall2: '#9aa8b6', trim: '#b8c4d0', floor: '#4f5a66', wainscot: 660, tiles: true, items: (cc) => {
    londonSky(cc, 60, 150, 400, 380, t); londonSky(cc, 1460, 150, 400, 380, t + 7);
    cabinet(cc, 1800, FLOOR - 0); plant(cc, 120, FLOOR, 1.1);
  } });
}
// tropical Saint Lucia exterior
function lucia(c, t, o = {}) {
  sky(c, '#4fb3e8', '#d8f2f6', 560); glowSpot(c, 1650, 90, 420, 'rgba(255,245,200,.6)');
  cloud(c, 200 + t * 6 % 300, 90, 1); cloud(c, 1100 + t * 4 % 200, 140, 0.8);
  // mountains (the Pitons-style peaks, generic)
  c.fillStyle = '#3f7a54'; c.beginPath(); c.moveTo(1200, 560); c.quadraticCurveTo(1330, 220, 1400, 200); c.quadraticCurveTo(1460, 240, 1560, 560); c.closePath(); fillStroke(c, '#3f7a54', INK, 3);
  c.beginPath(); c.moveTo(1480, 560); c.quadraticCurveTo(1580, 300, 1640, 290); c.quadraticCurveTo(1700, 320, 1820, 560); c.closePath(); fillStroke(c, '#4f8a5e', INK, 3);
  // turquoise sea
  const sg = c.createLinearGradient(0, 520, 0, 700); sg.addColorStop(0, '#2fb8c8'); sg.addColorStop(1, '#7ee0d8'); c.fillStyle = sg; c.fillRect(-400, 540, W + 800, 180);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const x = (hash(i) * 2400 + t * 20 * (i % 2 ? 1 : -1)) % 2400 - 300, y = 570 + hash(i * 3) * 120; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 20, y - 6, x + 40, y); c.stroke(); }
  // little sailing boat
  const bx = 300 + (t * 14) % 900; c.save(); c.translate(bx, 600); c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 0); c.lineTo(30, 14); c.lineTo(-30, 14); c.closePath(); fillStroke(c, '#f4f1ea', INK, 2.5); c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -70); c.lineTo(34, -8); c.closePath(); fillStroke(c, '#fff', INK, 2.5); c.restore();
  // sand / path
  c.fillStyle = '#f0dca8'; c.fillRect(-400, 700, W + 800, 600); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, 700); c.lineTo(W + 400, 700); c.stroke();
  c.fillStyle = '#e2c88a'; c.fillRect(-400, FLOOR - 10, W + 800, 90);
}
function palm(c, x, y, s = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-30, -200, 10, -380); c.lineTo(30, -378); c.quadraticCurveTo(-4, -200, 14, 0); c.closePath(); fillStroke(c, '#8a6a44', INK, 4);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(-18 + i * 1.5, -i * 31); c.lineTo(16 + i * 1.5, -i * 31 + 4); c.stroke(); }
  const sw = Math.sin(t * 1.3) * 0.05;
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.48 + sw; c.save(); c.translate(20, -380); c.rotate(a + Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-40, -90, 0, -190); c.quadraticCurveTo(30, -90, 0, 0); fillStroke(c, i % 2 ? '#3f8a4a' : '#4fa05a', INK, 3); c.restore(); }
  [[8, -372], [32, -368], [20, -356]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 12, 0, 7); fillStroke(c, '#6a4a2a', INK, 2.5); });
  c.restore();
}
function taiwanFlag(c, x, y, wave = 0) {
  c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#d8d8d8'; c.fillRect(x - 5, y, 10, FLOOR - y); c.strokeRect(x - 5, y, 10, FLOOR - y);
  c.save(); c.translate(x + 5, y + 8); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(70, -10 + wave, 150, 0); c.lineTo(150, 100); c.quadraticCurveTo(70, 90 + wave, 0, 100); c.closePath(); c.save(); c.clip();
  c.fillStyle = '#d0262a'; c.fillRect(0, -20, 160, 140); c.fillStyle = '#1f3a8a'; c.fillRect(0, -20, 76, 70);
  c.fillStyle = '#fff'; c.beginPath(); for (let j = 0; j < 24; j++) { const a = j * Math.PI / 12, r = j % 2 ? 9 : 18; c.lineTo(38 + Math.cos(a) * r, 16 + Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = '#1f3a8a'; c.beginPath(); c.arc(38, 16, 8, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(38, 16, 6.5, 0, 7); c.fill();
  c.restore(); c.stroke(); c.restore();
}
function embassy(c, t) {
  const x = 520, w = 900, top = 330;
  // building: white colonial-style, two storeys, red roof
  c.beginPath(); c.moveTo(x - 40, top); c.lineTo(x + w / 2, top - 110); c.lineTo(x + w + 40, top); c.closePath(); fillStroke(c, '#c8503a', INK, 4);
  rr(c, x, top, w, FLOOR - top, 4); fillStroke(c, '#f6f2e8', INK, 4);
  c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(x + w - 120, top, 120, FLOOR - top);
  for (let r = 0; r < 2; r++) for (let q = 0; q < 5; q++) { if (r === 1 && q === 2) continue; const wx = x + 50 + q * 170, wy = top + 40 + r * 200; rr(c, wx, wy, 120, 130, 4); fillStroke(c, '#8fc8dc', INK, 3); c.strokeStyle = '#f6f2e8'; c.lineWidth = 5; c.beginPath(); c.moveTo(wx + 60, wy); c.lineTo(wx + 60, wy + 130); c.stroke(); rr(c, wx - 12, wy - 4, 20, 140, 3); fillStroke(c, '#3f7a8a', INK, 2); rr(c, wx + 112, wy - 4, 20, 140, 3); fillStroke(c, '#3f7a8a', INK, 2); }
  // door + steps
  rr(c, x + w / 2 - 70, FLOOR - 210, 140, 210, 4); fillStroke(c, '#7a4a2a', INK, 4); c.beginPath(); c.arc(x + w / 2 + 44, FLOOR - 100, 6, 0, 7); fillStroke(c, '#d4b45a', INK, 2);
  // sign
  rr(c, x + 130, top + 186, w - 260, 46, 6); fillStroke(c, '#1f3a8a', INK, 3);
  T(c, 'EMBASSY OF THE REPUBLIC OF CHINA (TAIWAN)', x + w / 2, top + 210, '28px "Lilita One"', '#fff');
  taiwanFlag(c, x + w + 120, 260, Math.sin(t * 3) * 8);
}
// police classroom (Saint Lucia)
function classroom(c, t, L, o = {}) {
  room(c, t, { wall: '#efe4c8', wall2: '#c9b48c', trim: '#a8946a', floor: '#8a6a4a', wainscot: 640, items: (cc) => {
    // whiteboard
    rr(cc, 160, 110, 900, 440, 8); fillStroke(cc, '#b9bec6', INK, 4); rr(cc, 176, 126, 868, 408, 4); fillStroke(cc, '#fbfbf8', INK, 3);
    rr(cc, 180, 552, 860, 14, 3); fillStroke(cc, '#9aa1a8', INK, 2.5); ['#d9483b', '#2b4f8a', '#3fae5e'].forEach((col, i) => { rr(cc, 230 + i * 50, 540, 36, 10, 3); fillStroke(cc, col, INK, 1.5); });
    const tp = o.title ?? 1; if (tp > 0) { const s1 = 'CYBERCRIME', s2 = 'AND CRYPTOCURRENCY', n = Math.floor(clamp(tp) * (s1.length + s2.length) + 0.999);
      T(cc, s1.slice(0, Math.min(n, s1.length)), 610, 220, '88px "Lilita One"', '#2b4f8a'); if (n > s1.length) T(cc, s2.slice(0, n - s1.length), 610, 320, '60px "Lilita One"', '#d9483b'); }
    if ((o.scrib ?? 1) > 0) { cc.save(); cc.globalAlpha = o.scrib ?? 1; btc(cc, 330, 440, 44); cc.strokeStyle = '#2b4f8a'; cc.lineWidth = 6; cc.lineCap = 'round'; cc.beginPath(); cc.moveTo(390, 440); cc.lineTo(520, 440); cc.stroke(); cc.beginPath(); cc.moveTo(500, 425); cc.lineTo(522, 440); cc.lineTo(500, 455); cc.stroke(); rr(cc, 540, 400, 170, 80, 8); fillStroke(cc, '#fbfbf8', '#2b4f8a', 5); T(cc, 'WALLET', 625, 440, '34px "Lilita One"', '#2b4f8a'); cc.beginPath(); cc.moveTo(730, 440); cc.lineTo(840, 440); cc.stroke(); padlock(cc, 900, 448, 0.5, '#f2c84a'); cc.restore(); }
    // day card
    if ((o.day ?? 1) > 0) tag(cc, 'TRAINING COURSE · DAY 1 OF 4', 1430, 200, o.day ?? 1, '#f6efdd', 34);
    windowFrame(cc, 1260, 290, 360, 250, t, { sky0: '#4fb3e8', sky1: '#bfeff0', trees: true, light: 'rgba(255,240,200,.3)' });
    flag(cc, 1730, 300, 'none'); cc.save(); cc.translate(1734, 310); cc.beginPath(); cc.moveTo(0, 0); cc.quadraticCurveTo(60, -10, 120, 0); cc.lineTo(120, 80); cc.quadraticCurveTo(60, 70, 0, 80); cc.closePath(); fillStroke(cc, '#66c3e8', INK, 3); cc.beginPath(); cc.moveTo(60, 10); cc.lineTo(90, 70); cc.lineTo(30, 70); cc.closePath(); fillStroke(cc, '#f4f4f0', INK, 2); cc.beginPath(); cc.moveTo(60, 26); cc.lineTo(84, 70); cc.lineTo(36, 70); cc.closePath(); fillStroke(cc, '#1d1d1f', null); cc.beginPath(); cc.moveTo(60, 44); cc.lineTo(80, 70); cc.lineTo(40, 70); cc.closePath(); fillStroke(cc, '#f2c84a', null); cc.restore();
    wallClock(cc, 1150, 150, 44, t, 9.5);
  } });
}
// a stack of order slips
function slipStack(c, x, y, n, s = 1, seed = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < n; i++) { const dx = (hash(i * 7 + seed) - 0.5) * 14; rr(c, -90 + dx, -18 - i * 16, 180, 16, 2); fillStroke(c, i % 5 === 4 ? '#e8dcc0' : '#f6efdd', INK, 2); c.fillStyle = '#9a8f7a'; c.fillRect(-70 + dx, -12 - i * 16, 60 + hash(i + seed) * 70, 3); } c.restore(); }
// six-country seizure banner
function seizeBanner(c, x, y, k, title, n = 6) {
  const p = easeOut(clamp(k / 0.35)); if (p <= 0) return; c.save(); c.translate(x, y); c.scale(lerp(1.6, 1, p), lerp(1.6, 1, p)); c.globalAlpha = clamp(p * 1.5);
  c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, -604, -224, 1220, 460, 16); c.fill(); rr(c, -610, -230, 1220, 460, 16); fillStroke(c, '#f1ead8', INK, 5);
  rr(c, -610, -230, 1220, 70, 16); fillStroke(c, '#1d2a44', INK, 5); T(c, 'LAW ENFORCEMENT NOTICE', 0, -194, '40px "Lilita One"', '#f2c84a');
  T(c, 'THIS MARKET', 0, -100, '80px "Lilita One"', INK); T(c, 'HAS BEEN SEIZED', 0, -10, '80px "Lilita One"', '#c7342a'); if (title) T(c, title, 0, 62, '900 30px "Nunito"', '#5a5048');
  for (let i = 0; i < n; i++) badge(c, (i - (n - 1) / 2) * 150, 160, 0.72, ['#2b4f8a', '#2a3a30', '#26324a', '#3a3f4a', '#1d2a44', '#5a2f2f'][i % 6]);
  c.restore();
}

// ---------- part card icon: a crown with a dagger through it ----------
const crownDagger = (c, t, L) => { crown(c, 0, 0, 1.2, -0.08); c.save(); c.rotate(-0.75); rr(c, -10, -150, 20, 200, 3); c.beginPath(); c.moveTo(-12, -40); c.lineTo(12, -40); c.lineTo(0, -170); c.closePath(); fillStroke(c, '#dfe4ea', INK, 4); rr(c, -46, -44, 92, 18, 6); fillStroke(c, '#8a6a3c', INK, 3.5); rr(c, -11, -26, 22, 70, 6); fillStroke(c, '#4a2a1e', INK, 3.5); c.beginPath(); c.arc(0, 50, 13, 0, 7); fillStroke(c, '#c7342a', INK, 3); c.restore(); };

// a scatter of victim locations (lon, lat) for the LockBit map
const CITIES = [[-74, 40.7], [-87.6, 41.9], [-118.2, 34], [-122.4, 37.8], [-95.4, 29.8], [-80.2, 25.8], [-79.4, 43.7], [-73.6, 45.5], [-99.1, 19.4], [-46.6, -23.5], [-58.4, -34.6], [-70.6, -33.4], [-77, -12], [-0.1, 51.5], [2.35, 48.85], [13.4, 52.5], [12.5, 41.9], [-3.7, 40.4], [4.9, 52.4], [18.1, 59.3], [21, 52.2], [16.4, 48.2], [28.9, 41], [31.2, 30], [3.4, 6.5], [36.8, -1.3], [28, -26.2], [55.3, 25.2], [72.9, 19.1], [77.2, 28.6], [100.5, 13.75], [103.8, 1.35], [106.8, -6.2], [114.2, 22.3], [121.5, 25], [127, 37.5], [139.7, 35.7], [151.2, -33.9], [144.9, -37.8], [174.8, -36.8], [-43.2, -22.9], [-104.9, 39.7], [-112, 33.4], [-84.4, 33.7], [8.7, 50.1], [-6.3, 53.3], [24.9, 60.2], [-9.1, 38.7], [10.75, 59.9], [-71, 42.4]];

export default function ({ add, B, nth, end }) {
  // ==================== PART VI card ====================
  add(B('p6') - 0.1, 'p6 card', (c, t, k, L) => partCard(c, t, L, 'VI', 'The kings turn on their own', crownDagger), null, 0.02, 0.5);

  // r1a the new king: a hooded figure in a slick room of monitors; the crown settles on his hood
  { const t0 = B('r1') - 0.05, aK = B('r1', 'king') - t0;
    add(t0, 'new king den', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 520, z: 1.1 }, k); den(c, t);
      const x = 960, y = 1000, s = 1.45; glowSpot(c, x, y - 300 * s, 320, 'rgba(170,90,255,.35)');
      hoodBack(c, x, y, s); P(c, KING, { x, y, s, face: 0, arms: typeArms(t), glow: { color: 'rgba(160,90,255,.45)', side: 1 } }, t); hoodFront(c, x, y, s, 0, '#1b1e27', 0.9, t);
      denDesk(c, 500, 920, 850, t);
      const ck = easeOut(clamp((L - aK + 0.4) / 0.9)); if (ck > 0) { const [hx, hy] = headAt(x, y, s); crown(c, hx, lerp(hy - 320, hy - 118, ck), 0.85, Math.sin(L * 2) * 0.03, 1 - ck * 0.5); }
    }, (c, t, k, L) => { dateTag(c, 'THE 2020s', L - 0.3); }, 0.05, 0.5); }

  // r1b ... and the victims weren't just the people buying drugs
  { const t0 = B('r1', 'and') - 0.1, aV = B('r1', 'victims') - t0, aD = B('r1', 'drugs') - t0;
    add(t0, 'not just buyers', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.04 }, { x: 960, y: 560, z: 1.0 }, k);
      const g = c.createLinearGradient(0, -300, 0, FLOOR); g.addColorStop(0, '#1d2638'); g.addColorStop(1, '#2c3a52'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
      const xs = [330, 750, 1170, 1590], who = [BUYER, NURSE, TEACHER, CLERK], lbl = ['DRUG BUYER', 'NURSE', 'TEACHER', 'OFFICE WORKER'];
      xs.forEach((x, i) => { const on = i === 0 ? 1 : clamp((L - aV - 0.1 - (i - 1) * 0.45) / 0.3);
        // each person's own little backdrop panel
        rr(c, x - 190, 160, 380, 600, 10); fillStroke(c, ['#3a3350', '#2f5a5a', '#5a4a32', '#34465e'][i], INK, 4);
        c.fillStyle = 'rgba(255,255,255,.06)'; for (let j = 0; j < 5; j++) c.fillRect(x - 170, 170 + j * 110, 340, 4);
        if (i === 1) { c.save(); c.translate(x + 110, 230); rr(c, -34, -34, 68, 68, 8); fillStroke(c, '#fff', INK, 3); c.fillStyle = '#c7342a'; c.fillRect(-9, -26, 18, 52); c.fillRect(-26, -9, 52, 18); c.restore(); }
        if (i === 2) { rr(c, x - 150, 190, 150, 90, 4); fillStroke(c, '#2f4a3a', '#8a6a3c', 5); T(c, 'A B C', x - 75, 236, '34px "Caveat"', '#f4f1ea'); }
        if (i === 3) { for (let j = 0; j < 3; j++) { rr(c, x + 40 + j * 40, 200, 30, 70, 3); fillStroke(c, '#c9b48c', INK, 2); } }
        if (i === 0) onion2(c, x + 110, 240, 0.4);
        const red = i > 0 && on > 0, mood = red ? (L - aV > 0.6 + i * 0.45 ? 'shock' : 'worried') : 'neutral';
        bust(c, who[i], x, t, { s: 1.1, y: 880, side: 1, arms: red ? [0.5, 0.5] : typeArms(t, i), mood, glow: { color: red ? 'rgba(255,60,50,.5)' : 'rgba(110,220,255,.4)', side: 1 }, screen: red ? 'rgba(255,50,40,.45)' : 'rgba(110,220,255,.3)' });
        if (red) padlock(c, x + 141, 700, 0.4 * pop(clamp(on)), '#ff5a4a');
        tag(c, lbl[i], x, 120, i === 0 ? L - 0.2 : L - aV - (i - 1) * 0.45, i === 0 ? '#f6efdd' : '#ffd9d2', 34);
      });
    }, null, 0.05, 0.5); }

  // r2a ransomware breaks into hospitals, schools and businesses (each lands on its word)
  { const t0 = B('r2') - 0.05, at = ['hospitals', 'schools', 'businesses'].map(w => B('r2', w) - t0);
    add(t0, 'targets triptych', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.03 }, k); bg(c, '#1a1f2c'); c.fillStyle = 'rgba(255,255,255,.03)'; for (let x = -400; x < W + 400; x += 80) c.fillRect(x, -400, 3, H + 800);
      ['HOSPITALS', 'SCHOOLS', 'BUSINESSES'].forEach((lab, i) => { const p = clamp((L - at[i] + 0.15) / 0.4); if (p <= 0) return; const x = 380 + i * 580, y = 530, s = pop(p) * 0.95;
        c.save(); c.translate(x, y + (1 - easeOut(p)) * 60); c.rotate([-0.03, 0.02, -0.02][i]); c.scale(s, s);
        c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-268, -338, 556, 700); rr(c, -280, -350, 560, 700, 8); fillStroke(c, '#fbf7ec', INK, 4);
        c.save(); c.beginPath(); c.rect(-256, -326, 512, 560); c.clip(); building(c, i, t, clamp((L - at[i] - 0.6) / 0.4)); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-256, -326, 512, 560);
        T(c, lab, 0, 294, '56px "Lilita One"', INK); c.restore(); });
    }, null, 0.05, 0.5); }

  // r2b ... lock up every computer and demand millions
  { const t0 = B('r2', 'lock') - 0.1, aC = B('r2', 'computer') - t0, aM = B('r2', 'millions') - t0;
    add(t0, 'ward goes red', (c, t, k, L) => {
      camera(c, { x: 960, y: 520, z: 1.04 }, { x: 900, y: 540, z: 1.12 }, k); ransomWard(c, t, L, { at: 0.35 });
      [[520, NURSE, 1], [900, DOCTOR, -1]].forEach(([x, who, f], i) => { const red = L > 0.4 + i * 0.4; P(c, who, { x, y: FLOOR + 50, face: red ? 0 : f, arms: red ? [0.25, 1.2] : I(t, i, f).arms, mood: red ? (L > aC ? 'shock' : 'worried') : 'neutral', glow: red ? { color: 'rgba(255,60,50,.45)', side: f } : undefined }, t); });
    }, (c, t, k, L) => { caption(c, 'PAY MILLIONS', 1400, 330, L - aM, 3.2, { size: 84, fill: '#ffd166' }); }, 0.04, 0); }

  // r2c their own leak sites: the files of every victim who refuses to pay
  { const t0 = B('r2', 'on') - 0.1, aP = B('r2', 'publish') - t0, aF = B('r2', 'files') - t0, aW = B('r2', 'websites') - t0;
    add(t0, 'leak site', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 530, z: 1.05 }, k); bg(c, '#11141c'); glowSpot(c, 1100, 500, 900, 'rgba(200,40,40,.12)');
      browser(c, 520, 70, 1320, 900, 'leaks…………onion', {});
      const pubK = clamp((L - aP) / 0.3);
      c.save(); c.beginPath(); c.rect(525, 140, 1310, 825); c.clip(); c.fillStyle = '#0c0e13'; c.fillRect(525, 140, 1310, 825);
      c.fillStyle = '#14171f'; c.fillRect(525, 140, 1310, 90); T(c, 'LEAKED DATA', 570, 186, '52px "Lilita One"', '#f4f1ea', 'left'); T(c, 'THEY DID NOT PAY', 1800, 186, '900 24px "Nunito"', '#ff6a5a', 'right');
      VICTIMS.slice(0, 6).forEach((n, i) => { const y = 260 + i * 116, app = clamp((L - 0.2 - i * 0.18) / 0.3); if (app <= 0) return; c.save(); c.globalAlpha = app;
        rr(c, 560, y, 1240, 96, 10); fillStroke(c, '#181b24', i === 0 && pubK > 0 ? '#c8241c' : '#2e3446', 3);
        fileIcon(c, 610, y + 48, 0.8, '#d8dce6'); T(c, n, 660, y + 36, '38px "Lilita One"', '#f4f1ea', 'left'); c.fillStyle = '#4a5066'; c.fillRect(662, y + 66, 300, 8);
        rr(c, 1440, y + 22, 330, 52, 8);
        if (i === 0 && pubK > 0) { fillStroke(c, '#c8241c', INK, 2); T(c, 'PUBLISHED', 1605, y + 49, '34px "Lilita One"', '#fff'); }
        else { fillStroke(c, '#0e1016', '#c8241c', 2); const left = i === 0 ? Math.max(0, (aP - L) * 1.0) : 50000 + hash(i * 5) * 300000 - L; T(c, clock(left), 1605, y + 49, '32px "Lilita One"', '#ff5a4a'); }
        c.restore(); });
      c.restore();
      // files spilling out of the published row
      if (pubK > 0) for (let i = 0; i < 9; i++) { const q = clamp((L - aP - 0.1 - i * 0.12) / 1.2); if (q <= 0) continue; const x = lerp(1605, 900 + i * 110, easeOut(q)), y = lerp(308, 700 + Math.sin(i * 2.1) * 160, easeOut(q)) - Math.sin(q * Math.PI) * 140; fileIcon(c, x, y, 0.9, ['#f4f1ea', '#f6e7a8', '#d8ecd8'][i % 3], (hash(i) - 0.5) * 0.8 + q); }
      // the hooded gang member who presses the button
      const x = 280, y = 1150, s = 1.4, press = L > aP - 0.5 && L < aP + 0.4; glowSpot(c, x, y - 250 * s, 300, 'rgba(255,70,60,.4)');
      hoodBack(c, x, y, s); P(c, KING, { x, y, s, face: 0, arms: press ? [0.3, 1.3] : typeArms(t), glow: { color: 'rgba(255,70,60,.4)', side: 1 }, mood: 'smug' }, t); hoodFront(c, x, y, s, 0, '#1b1e27', 0.9, t);
    }, (c, t, k, L) => { caption(c, 'EVERY FILE, PUBLISHED', 1180, 1010, L - aF - 0.2, 2.6, { size: 64, fill: '#ffd166' }); }, 0.05, 0.5); }

  // r3a LockBit: more than 2,000 victims around the world
  { const t0 = B('r3') - 0.05, aL = B('r3', 'lock') - t0, aT = B('r3', 'two') - t0, aTh = B('r3', 'thousand') - t0, aW = B('r3', 'world') - t0;
    add(t0, 'lockbit world map', (c, t, k, L) => {
      mapInsert(c, t, { vivid: true, dimAll: true, view: { lon: lerp(5, 15, k), lat: 25, span: lerp(330, 300, k) }, local: L,
        pins: CITIES.map((p, i) => ({ at: p, t0: aT - 0.8 + hash(i * 13) * (aW - aT + 1.6), color: '#e0302a' })) });
      // the brand plate
      const p = pop(clamp((L - aL + 0.1) / 0.4)); if (p > 0) { c.save(); c.translate(330, 160); c.scale(p, p); c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, -196, -66, 400, 140, 14); c.fill(); rr(c, -200, -70, 400, 140, 14); fillStroke(c, '#0c0e13', '#c8241c', 5); lockbitLogo(c, -140, 0, 1.1); T(c, 'LOCKBIT', 48, 2, '64px "Lilita One"', '#f4f1ea'); c.restore(); }
      // victim counter
      const cp = clamp((L - aT + 0.2) / (aTh - aT + 0.8)); if (cp > 0) { c.save(); c.translate(1560, 160); c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, -226, -76, 460, 160, 14); c.fill(); rr(c, -230, -80, 460, 160, 14); fillStroke(c, '#0c0e13', '#c8241c', 5);
        T(c, 'VICTIMS', 0, -40, '900 30px "Nunito"', '#ff8a7a'); T(c, cp >= 1 ? '2,000+' : Math.round(easeOut(cp) * 2000).toLocaleString('en-US'), 0, 22, '80px "Lilita One"', '#fff'); c.restore(); }
    }, (c, t, k, L) => { caption(c, 'MORE THAN 2,000 VICTIMS', 960, 960, L - aTh, 3.0, { size: 76 }); }, 0.03, 0.5); }

  // r3b ... and more than $100 million in ransoms
  { const t0 = B('r3', 'and') - 0.1, aH = B('r3', 'hundred') - t0, aR = B('r3', 'ransoms') - t0;
    add(t0, 'ransom pile', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.06 }, { x: 990, y: 580, z: 1.14 }, k); den(c, t, { red: 1 });
      const x = 640, y = 960, s = 1.35, cheer = L > aH - 0.6; glowSpot(c, x, y - 250 * s, 320, 'rgba(255,90,70,.4)');
      hoodBack(c, x, y, s); P(c, KING, { x, y, s, face: 0, arms: cheer ? [2.4 + Math.sin(t * 5) * 0.1, 2.4 + Math.sin(t * 5 + 1) * 0.1] : I(t, 3, 0).arms, mood: 'smug' }, t); hoodFront(c, x, y, s, 0, '#1b1e27', 0.9, t);
      // coins pouring onto a growing pile
      const n = Math.floor(clamp(L / (aR + 0.6)) * 34), px = 1260;
      glowSpot(c, px, 780, 360, 'rgba(255,190,70,.3)');
      for (let i = 0; i < n; i++) { const row = i < 10 ? 0 : i < 18 ? 1 : i < 24 ? 2 : i < 29 ? 3 : i < 32 ? 4 : 5, inRow = [0, 10, 18, 24, 29, 32][row], cnt = [10, 8, 6, 5, 3, 2][row], j = i - inRow;
        btc(c, px + (j - (cnt - 1) / 2) * 58, 870 - row * 46, 32); }
      for (let i = 0; i < 6; i++) { const ph = (L * 0.9 + i / 6) % 1; if (L < 0.3) continue; btc(c, px - 120 + hash(i * 3) * 240, lerp(-60, 640, ph * ph), 28); }
    }, (c, t, k, L) => { caption(c, 'MORE THAN $100 MILLION', 1250, 230, L - aH, 3.2, { size: 80 }); }, 0.05, 0.5); }

  // r3c a thousand dollars to get its logo tattooed
  { const t0 = nth('r3', 'it', 2) - 0.1, aTh = nth('r3', 'thousand', 2) - t0, aLo = B('r3', 'logo') - t0, aB = B('r3', 'bodies') - t0;
    add(t0, 'tattoo parlour', (c, t, k, L) => {
      camera(c, { x: 900, y: 560, z: 1.08 }, { x: 920, y: 560, z: 1.14 }, k); tattooShop(c, t);
      // armrest
      const cx = 700, ax = 1000, y = FLOOR + 90, S = 1.3, carms = [0.1, 1.42], aarms = [0.25, 1.45 + Math.sin(t * 3) * 0.04];
      const [hx, hy] = hand(cx, y, S, 1, carms, 1);
      rr(c, hx - 90, hy + 18, 160, 24, 8); fillStroke(c, '#1d1f24', INK, 3); rr(c, hx - 8, hy + 42, 16, y - hy - 42, 3); fillStroke(c, '#5a5f66', INK, 3);
      P(c, INKED, { x: cx, y, s: S, face: 1, arms: carms, mood: L > aLo ? 'smug' : 'worried' }, t);
      // a tiny logo appearing on the arm
      if (L > aLo) { c.save(); c.translate(hx - 50, hy - 4); c.globalAlpha = clamp((L - aLo) / 1.2); rr(c, -14, -12, 28, 24, 4); c.fillStyle = INK; c.fill(); c.restore(); }
      const buzz = Math.sin(t * 60) * 1.5;
      P(c, ARTIST, { x: ax, y, s: S, face: -1, arms: aarms, mood: 'neutral', eyes: 'down', hold: (cc) => { cc.save(); cc.translate(buzz, 80); rr(cc, -14, -10, 28, 50, 6); fillStroke(cc, '#3a3f4a', INK, 3); rr(cc, -6, 40, 12, 24, 3); fillStroke(cc, '#c9ced6', INK, 2); cc.restore(); }, holdSide: 1 }, t);
      // close-up inset: the LockBit logo inked line by line
      const ip = easeOut(clamp((L - aLo + 0.8) / 0.5)); if (ip > 0) { c.save(); c.translate(1480, 340); c.scale(ip, ip); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(8, 10, 200, 0, 7); c.fill(); c.beginPath(); c.arc(0, 0, 200, 0, 7); fillStroke(c, '#2a1f22', '#fbf7ec', 10); c.save(); c.beginPath(); c.arc(0, 0, 194, 0, 7); c.clip();
        c.save(); c.rotate(-0.25); rr(c, -320, -110, 640, 220, 100); fillStroke(c, '#f6e6d6', INK, 4); c.fillStyle = 'rgba(232,120,120,.18)'; c.fillRect(-320, -20, 640, 60);
        const lp = clamp((L - aLo) / Math.max(0.8, aB - aLo + 0.4)); c.save(); c.beginPath(); c.rect(-170, -100, 340 * lp, 200); c.clip(); c.globalAlpha = 0.92; lockbitLogo(c, -110, 0, 1.0); T(c, 'LOCKBIT', 40, 2, '58px "Lilita One"', '#1d1a2a'); c.restore();
        c.save(); c.translate(-170 + 340 * lp, -30 + buzz); rr(c, -12, -70, 24, 60, 5); fillStroke(c, '#3a3f4a', INK, 3); rr(c, -3, -12, 6, 14, 2); fillStroke(c, '#c9ced6', INK, 1.5); c.restore();
        c.restore(); c.restore(); c.restore(); }
      // the offer, pinned on the wall
      const fp = pop(clamp((L - aTh + 0.2) / 0.4)); if (fp > 0) { c.save(); c.translate(320, 320); c.rotate(-0.05); c.scale(fp, fp); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-154, -124, 316, 260); rr(c, -160, -130, 320, 260, 6); fillStroke(c, '#fbf7ec', INK, 4); c.fillStyle = 'rgba(240,222,160,.9)'; c.fillRect(-40, -146, 80, 28);
        lockbitLogo(c, 0, -62, 0.8); T(c, 'GET OUR LOGO TATTOOED', 0, 4, '30px "Lilita One"', INK); T(c, '$1,000', 0, 70, '84px "Lilita One"', '#2f8a4e'); c.restore(); }
    }, null, 0.04, 0.5); }

  // r4a February 2024: LockBit's site suddenly changes
  { const t0 = B('r4') - 0.05, aS = B('r4', 'suddenly') - t0, aC = B('r4', 'changed') - t0;
    add(t0, 'site glitch', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 990, y: 530, z: 1.04 }, k); bg(c, '#11141c');
      browser(c, 470, 80, 1400, 900, 'lockbit…………onion');
      const gk = L > aS - 0.2 ? clamp((L - aS + 0.2) / 0.5) * (1 - clamp((L - aC - 0.5) / 0.4)) : 0;
      lockbitPage(c, t, L, 475, 146, 1390, 829, { glitch: gk, takeover: clamp((L - aC) / 0.5) });
      const x = 250, y = 1180, s = 1.45, ch = L > aC;
      P(c, AFF, { x, y, s, face: ch ? 0 : 1, arms: ch ? [1.6, 1.6] : typeArms(t, 2), mood: ch ? 'shock' : 'neutral', glow: { color: ch ? 'rgba(255,220,120,.4)' : 'rgba(255,70,60,.35)', side: 1 } }, t);
    }, (c, t, k, L) => { dateTag(c, 'FEBRUARY 2024', L - 0.3); }, 0.05, 0.5); }

  // r4b the gang's own leak site now belongs to Britain's National Crime Agency
  { const t0 = B('r4', 'the') - 0.1, aN = B('r4', 'national') - t0;
    add(t0, 'takeover page', (c, t, k, L) => {
      camera(c, { x: 960, y: 520, z: 1.0 }, { x: 960, y: 430, z: 1.1 }, k); bg(c, '#11141c'); glowSpot(c, 960, 400, 900, 'rgba(255,210,120,.1)');
      browser(c, 120, 50, 1680, 980, 'lockbit…………onion');
      lockbitPage(c, t, L, 125, 116, 1670, 909, { takeover: 1, hl: clamp((L - aN) / 0.5), tiles: [{ title: 'SEIZED' }, { title: 'SEIZED' }, { title: 'SEIZED' }, { title: 'SEIZED' }].map((x, i) => ({ ...x, pub: 1, pubText: 'NCA', clock: 0 })) });
    }, null, 0.04, 0); }

  // r5a NCA officers in London post it, keeping LockBit's style, layout and countdown clocks
  { const t0 = B('r5') - 0.05, aSt = B('r5', 'style') - t0, aLa = B('r5', 'layout') - t0, aCl = B('r5', 'clocks') - t0;
    add(t0, 'nca office', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.08 }, k); ncaOffice(c, t);
      // wall screen showing the taken-over site
      rr(c, 540, 110, 840, 470, 10); fillStroke(c, '#1d2028', INK, 5); lockbitPage(c, t, L, 556, 126, 808, 438, { takeover: 1, tiles: [0, 1, 2, 3].map(i => ({ title: '? ? ?', revealed: false, clock: 40000 + i * 9000 })) });
      glowSpot(c, 960, 340, 500, 'rgba(200,60,60,.15)');
      [['SAME STYLE', aSt], ['SAME LAYOUT', aLa], ['SAME COUNTDOWN CLOCKS', aCl]].forEach(([s, a], i) => { const p = clamp((L - a + 0.1) / 0.3); if (p <= 0) return; tag(c, s, 1630, 190 + i * 84, L - a + 0.1, '#f6efdd', 26); tick(c, 1630 + (s.length * 7.3) + 36, 190 + i * 84, 0.4 * pop(p)); });
      // officers: one posts at the keyboard, two laugh
      const xs = [560, 960, 1360];
      xs.forEach((x, i) => { const y = FLOOR + 50, typing = i === 1, lg = !typing && Math.sin(t * 0.9 + i) > -0.6, bob = lg ? Math.abs(Math.sin(t * 9 + i)) * 4 : 0;
        P(c, NCA(i), { x, y: y + bob, face: typing ? 0 : (i === 0 ? 1 : -1), arms: typing ? typeArms(t, 4) : (lg ? [0.5, 0.5] : I(t, i, 0).arms), mood: typing ? 'smug' : 'smug', eyes: lg ? 'closed' : undefined }, t);
        if (lg) laugh(c, x, y + bob, 1, i === 0 ? 1 : -1, t, i); });
      deskFront(c, 790, 340, 780, '#6a5a4a', '#8a7460'); laptopBack(c, 1060, 780, 0.8, 'rgba(255,120,90,.3)');
    }, (c, t, k, L) => { dateTag(c, 'FEBRUARY 2024 · LONDON', L - 0.3); }, 0.05, 0.5); }

  // r5b the countdowns reveal the gang's own secrets, one by one
  { const t0 = B('r5', 'but') - 0.1, rv = [B('r5', 'revealing'), B('r5', 'secrets'), B('r5', 'one') + 0.3].map(x => x - t0);
    add(t0, 'countdown reveals', (c, t, k, L) => {
      camera(c, { x: 960, y: 520, z: 1.0 }, { x: 960, y: 520, z: 1.03 }, k); bg(c, '#0c0e13'); c.fillStyle = 'rgba(200,36,28,.06)'; for (let i = -400; i < W + 400; i += 40) c.fillRect(i, -400, 2, H + 800);
      c.fillStyle = '#14171f'; c.fillRect(-400, -400, W + 800, 520); c.fillStyle = '#c8241c'; c.fillRect(-400, 116, W + 800, 5);
      lockbitLogo(c, 120, 60, 1); T(c, 'LOCKBIT', 176, 54, '62px "Lilita One"', '#f4f1ea', 'left'); T(c, 'SEIZED', 180, 96, '900 22px "Nunito"', '#ff6a5a', 'left');
      for (let i = 0; i < 6; i++) badge(c, 1100 + i * 130, 62, 0.62, ['#2b4f8a', '#1d2a44', '#3a5a3a', '#5a2f2f', '#2b4f8a', '#4a3a6a'][i]);
      ['AFFILIATES', 'DECRYPTION KEYS', 'SOURCE CODE'].forEach((s, i) => { const x = 360 + i * 600, y = 600, r = L - rv[i], rk = clamp(r / 0.3);
        c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, -262, -292, 540, 600, 16); c.fill(); rr(c, -270, -300, 540, 600, 16); fillStroke(c, '#181b24', rk > 0 ? '#ffd166' : '#c8241c', 5);
        if (rk > 0) { glowSpot(c, 0, -40, 300, `rgba(255,210,100,${0.3 * rk})`);
          if (i === 0) { c.save(); c.beginPath(); c.rect(-250, -280, 500, 330); c.clip(); for (let j = 0; j < 3; j++) { c.save(); c.translate(-150 + j * 150, 40); c.scale(pop(rk), pop(rk)); P(c, CROWD(j + 2), { x: 0, y: 60, s: 0.82, face: 0, qaSkip: true, mood: 'worried' }, t); c.restore(); } c.restore(); }
          if (i === 1) { c.save(); c.scale(pop(rk), pop(rk)); c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(-70, -60, 50, 0, 7); c.stroke(); c.strokeStyle = '#f2c84a'; c.lineWidth = 7; c.stroke(); rr(c, -24, -68, 150, 18, 4); fillStroke(c, '#f2c84a', INK, 3); rr(c, 80, -50, 16, 34, 3); fillStroke(c, '#f2c84a', INK, 2.5); rr(c, 106, -50, 16, 26, 3); fillStroke(c, '#f2c84a', INK, 2.5); c.restore(); }
          if (i === 2) { c.save(); c.scale(pop(rk), pop(rk)); rr(c, -170, -150, 340, 190, 10); fillStroke(c, '#0e1220', '#5ad1ff', 3); const cols = ['#5ad1ff', '#c9a8ff', '#ffd166', '#7cf0a0']; for (let l = 0; l < 6; l++) { c.fillStyle = cols[l % 4]; c.fillRect(-150 + (l % 3) * 20, -130 + l * 28, 80 + hash(l * 3) * 160, 10); } c.restore(); }
          T(c, s, 0, 120, `${s.length > 12 ? 50 : 58}px "Lilita One"`, '#fff'); rr(c, -200, 190, 400, 70, 10); fillStroke(c, '#c8241c', INK, 3); T(c, 'REVEALED', 0, 226, '44px "Lilita One"', '#fff');
        } else { T(c, '?', 0, -40, '220px "Lilita One"', '#3a4058'); T(c, 'COMING SOON', 0, 120, '44px "Lilita One"', '#8b90a0'); rr(c, -200, 190, 400, 70, 10); fillStroke(c, '#0e1016', '#c8241c', 3); T(c, clock(Math.max(0, -r) * 2600), 0, 226, '46px "Lilita One"', '#ff5a4a'); }
        c.restore(); flash(c, r, 0.35); });
    }, null, 0.04, 0.5); }

  // r6a "Who is LockBitSupp?" - every hacker watches the countdown
  { const t0 = B('r6') - 0.05, aW = B('r6', 'who') - t0, aAns = nth('r6', 'answered', 2) - t0;
    add(t0, 'who is lockbitsupp', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 990, y: 530, z: 1.05 }, k); den(c, t);
      // the big countdown tile on the wall screen
      c.save(); c.translate(1300, 400); c.scale(0.88, 0.88); c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, -462, -352, 940, 700, 18); c.fill(); rr(c, -470, -360, 940, 700, 18); fillStroke(c, '#0c0e13', '#c8241c', 6);
      const hl = L > aW ? 0.5 + 0.5 * Math.sin((L - aW) * 6) : 0;
      T(c, 'WHO IS LOCKBITSUPP?', 0, -290, '74px "Lilita One"', hl > 0 ? `rgb(255,${Math.round(209 + 46 * (1 - hl))},${Math.round(102 + 153 * (1 - hl))})` : '#fff');
      c.fillStyle = '#2a2f3d'; c.fillRect(-150, -220, 300, 300); c.fillStyle = '#11131a'; c.beginPath(); c.arc(0, -110, 82, 0, 7); c.fill(); c.beginPath(); c.moveTo(-130, 80); c.quadraticCurveTo(-120, -20, 0, -20); c.quadraticCurveTo(120, -20, 130, 80); c.closePath(); c.fill(); T(c, '?', 0, -104, '120px "Lilita One"', '#4a5266'); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-150, -220, 300, 300);
      rr(c, -330, 130, 660, 130, 14); fillStroke(c, '#0e1016', '#c8241c', 4); T(c, clock(Math.max(0, (aAns + 9 - L) * 5400)), 0, 198, '96px "Lilita One"', '#ff5a4a');
      c.restore();
      // hackers watching
      [[230, AFF2], [560, AFF]].forEach(([x, who], i) => bust(c, who, x, t, { s: 1.25, y: 1010, face: 1, side: -1, arms: L > aW ? [0.12, 0.12] : typeArms(t, i + 4), mood: L > aW ? 'worried' : 'neutral', glow: { color: 'rgba(255,70,60,.45)', side: 1 }, desk: '#151925', trim: '#232a3a', screen: 'rgba(255,70,60,.25)' }));
    }, null, 0.05, 0.5); }

  // r6b May: the police answer it. The Wall of Kings card turns into Dmitry Khoroshev
  { const t0 = nth('r6', 'in', 2) - 0.1, aN = B('r6', 'named') - t0, aH = B('r6', 'horoshev') - t0;
    add(t0, 'wall reveal', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 690, z: 1.12 }, k);
      wallOfKings(c, t, L, { upTo: 6, showFates: true, fates: { 5: clamp((L - aH - 0.7) / 0.3) }, pinAt: { 5: 0.15 }, silhouette: L < aN ? { 5: 1 } : {} });
      flash(c, L - aN, 0.6);
    }, (c, t, k, L) => { dateTag(c, 'MAY 2024', L - 0.3); nameCard(c, 'DMITRY KHOROSHEV', 'named by police as LockBitSupp', L - aH); }, 0.04, 0.5); }

  // r6c America puts a $10 million reward on his head
  { const t0 = B('r6', 'and') - 0.1, aR = B('r6', 'reward') - t0;
    add(t0, 'wanted poster', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 0.96 }, { x: 960, y: 520, z: 1.04 }, k);
      wantedPoster(c, t, L, { by: 'REWARD OFFERED BY THE USA', name: 'DMITRY KHOROSHEV', sub: 'ALIAS LOCKBITSUPP', face: (cc, tt) => P(cc, HOROSHEV, { x: 0, y: 150, s: 1.2, face: 0, qaSkip: true, mood: 'smug' }, tt) });
      stamp(c, '$10,000,000 REWARD', 960, 965, L - aR, -0.06, '#c7342a', 56);
    }, null, 0.04, 0.5); }

  // r7 meanwhile, the drug market slams its door on its own customers
  { const t0 = B('r7') - 0.05, aT = B('r7', 'turning') - t0, aC = B('r7', 'customers') - t0;
    add(t0, 'door slam', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.02 }, { x: 900, y: 560, z: 1.1 }, k);
      // night alley shopfront
      const g = c.createLinearGradient(0, -300, 0, FLOOR); g.addColorStop(0, '#141a2e'); g.addColorStop(1, '#2a3350'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, FLOOR + 400);
      c.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = -400, r = 0; yy < FLOOR; yy += 34, r++) for (let xx = -400 + (r % 2) * 40; xx < W + 400; xx += 80) if (hash(xx * 0.1 + r) > 0.6) c.fillRect(xx, yy, 76, 30);
      rr(c, 180, 160, 640, FLOOR - 160, 6); fillStroke(c, '#3a2f4a', INK, 5);
      rr(c, 220, 190, 560, 110, 10); fillStroke(c, '#1a1426', INK, 4); c.save(); c.shadowColor = '#c84aff'; c.shadowBlur = 20; T(c, 'DRUG MARKET', 500, 246, '66px "Lilita One"', '#f2d6ff'); c.restore(); glowSpot(c, 500, 246, 360, 'rgba(200,80,255,.3)');
      // doorway (open: warm light and the boss's silhouette; then the door swings shut)
      const dx = 330, dw = 340, dy = 340, dh = FLOOR - 340, sh = easeInOut(clamp((L - aT + 0.25) / 0.35));
      c.fillStyle = '#ffcf7a'; c.fillRect(dx, dy, dw, dh); glowSpot(c, dx + dw / 2, dy + dh / 2, 420, `rgba(255,200,120,${0.5 * (1 - sh)})`);
      if (sh < 1) { P(c, PHARAOH, { x: dx + dw / 2, y: FLOOR, face: 0, arms: [0.1, lerp(0.4, 1.4, sh)], qaSkip: true }, t); nemes(c, dx + dw / 2, FLOOR, 1, 0, 0.95, t); }
      const dwid = dw * lerp(0.12, 1, sh); rr(c, dx, dy, dwid, dh, 3); fillStroke(c, '#5a2a2a', INK, 4); if (sh > 0.6) { c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; rr(c, dx + 30, dy + 30, dwid - 60, dh * 0.4, 3); c.stroke(); rr(c, dx + 30, dy + dh * 0.5, dwid - 60, dh * 0.42, 3); c.stroke(); }
      if (sh >= 1) { const sp = pop(clamp((L - aT - 0.15) / 0.3)); c.save(); c.translate(dx + dw / 2, dy + 120); c.rotate(-0.05); c.scale(sp, sp); rr(c, -120, -40, 240, 80, 8); fillStroke(c, '#c7342a', INK, 4); T(c, 'CLOSED', 0, 3, '54px "Lilita One"', '#fff'); c.restore(); }
      // queue of customers
      [[1000, CROWD(1)], [1270, CROWD(4)], [1540, CROWD(8)]].forEach(([x, who], i) => { const jolt = L > aT ? Math.max(0, 1 - (L - aT) * 2.5) * 30 * (i === 0 ? 1 : 0.4) : 0;
        P(c, who, { x: x + jolt, y: FLOOR + 50, face: L > aC ? 0 : -1, arms: L > aT ? [0.6, 0.6] : [0.1, 0.9], mood: L > aT ? 'shock' : 'neutral', hold: L > aT ? undefined : (cc) => btc(cc, 0, 90, 22), holdSide: 1 }, t); });
      c.fillStyle = '#2a2e38'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
    }, null, 0.06, 0.5); }

  // r8a Incognito Market: $100 million of drugs, hundreds of thousands of buyers
  { const t0 = B('r8') - 0.05, aH = B('r8', 'hundred') - t0, aHs = B('r8', 'hundreds') - t0;
    add(t0, 'incognito site', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.06 }, k); bg(c, '#1a1530'); glowSpot(c, 960, 500, 900, 'rgba(160,120,255,.15)');
      browser(c, 90, 50, 1740, 980, 'incognito…………onion', { bg: '#f3f1f8' });
      c.save(); c.beginPath(); c.rect(95, 116, 1730, 909); c.clip(); c.translate(95, 116); c.fillStyle = '#f3f1f8'; c.fillRect(0, 0, 1730, 909); incogHeader(c, 1730);
      ['HOME', 'LISTINGS', 'VENDORS', 'WALLET'].forEach((s, i) => T(c, s, 1050 + i * 170, 48, '900 24px "Nunito"', '#d9cff5'));
      const items = [['PILLS', '#e85a9a', '$40'], ['POWDER', '#4a8ad5', '$90'], ['HERB', '#3fae5e', '$25'], ['PILLS', '#f2a13a', '$60'], ['POWDER', '#9a5ad5', '$120'], ['HERB', '#2f8a72', '$35']];
      items.forEach(([lab, col, pr], i) => { const x = 40 + (i % 3) * 290, y = 130 + Math.floor(i / 3) * 360; rr(c, x, y, 260, 330, 12); fillStroke(c, '#fff', '#d6d0e6', 3); rr(c, x + 20, y + 20, 220, 170, 8); fillStroke(c, '#ece8f6', null); packet(c, x + 130, y + 106, 1.3, lab, col); c.fillStyle = '#b9b2cc'; c.fillRect(x + 24, y + 214, 160, 12); c.fillRect(x + 24, y + 236, 110, 10); T(c, pr, x + 24, y + 286, '40px "Lilita One"', '#2b1f4a', 'left'); rr(c, x + 160, y + 262, 80, 46, 10); fillStroke(c, '#6a4ad5', null); T(c, 'BUY', x + 200, y + 286, '26px "Lilita One"', '#fff'); });
      // stats panel
      rr(c, 930, 130, 760, 330, 16); fillStroke(c, '#2b1f4a', INK, 3); T(c, 'TOTAL SALES', 1310, 180, '900 28px "Nunito"', '#b9a8e8');
      const sp = clamp((L - aH + 0.2) / 1.0); T(c, sp >= 1 ? '$100,000,000+' : '$' + (Math.round(easeOut(sp) * 100) * 1000000).toLocaleString('en-US'), 1310, 270, '96px "Lilita One"', '#fff'); T(c, 'OF DRUGS', 1310, 360, '900 30px "Nunito"', '#d9cff5');
      rr(c, 930, 490, 760, 380, 16); fillStroke(c, '#fff', '#d6d0e6', 3); T(c, 'BUYERS', 1310, 530, '900 28px "Nunito"', '#6a5a8a');
      const bp = clamp((L - aHs + 0.2) / 1.4), nB = Math.floor(bp * 60); for (let i = 0; i < nB; i++) { const bx = 970 + (i % 15) * 46, by = 580 + Math.floor(i / 15) * 60; c.fillStyle = ['#6a4ad5', '#e85a9a', '#3fae5e', '#f2a13a'][i % 4]; c.beginPath(); c.arc(bx + 18, by + 10, 12, 0, 7); c.fill(); rr(c, bx + 2, by + 24, 32, 22, 10); c.fill(); }
      c.restore();
    }, (c, t, k, L) => { caption(c, 'MORE THAN $100 MILLION', 960, 980, L - aH, 2.4, { size: 72 }); caption(c, 'HUNDREDS OF THOUSANDS OF BUYERS', 960, 980, L - aHs - 0.4, 2.4, { size: 68 }); }, 0.03, 0.5); }

  // r8b its boss called himself Pharaoh (into r9: In March 2024)
  { const t0 = B('r8', 'its') - 0.1, aP = B('r8', 'pharaoh') - t0, aM = B('r9') - t0;
    add(t0, 'pharaoh boss', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.06 }, k);
      // a gold-and-lapis den
      const g = c.createLinearGradient(0, -300, 0, FLOOR); g.addColorStop(0, '#141432'); g.addColorStop(1, '#2a2450'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, FLOOR + 400);
      for (let i = 0; i < 7; i++) { const x = 120 + i * 280; rr(c, x - 30, 80, 60, FLOOR - 80, 4); fillStroke(c, '#3a3266', INK, 3); c.fillStyle = '#e8b83a'; c.fillRect(x - 30, 80, 60, 16); c.fillRect(x - 30, FLOOR - 40, 60, 16); }
      glowSpot(c, 960, 360, 700, 'rgba(255,200,90,.25)');
      rr(c, 560, 120, 800, 380, 12); fillStroke(c, '#1a1530', '#e8b83a', 5); c.save(); c.beginPath(); c.rect(570, 130, 780, 360); c.clip(); c.translate(570, 130); c.fillStyle = '#f3f1f8'; c.fillRect(0, 0, 780, 360); c.scale(0.78, 0.78); incogHeader(c, 1000); c.restore();
      c.save(); c.translate(960, 330); pharaohAvatar(c, -230, 0, 0.8); { const np = clamp((L - aP + 0.1) / 0.3); c.save(); c.globalAlpha = np; c.translate(160, -30); c.scale(pop(np), pop(np)); T(c, 'PHARAOH', -120, 0, '72px "Lilita One"', '#2b1f4a', 'left'); c.restore(); } rr(c, 44, 20, 150, 46, 10); fillStroke(c, '#6a4ad5', INK, 2); T(c, 'ADMIN', 119, 44, '30px "Lilita One"', '#fff'); c.restore();
      const x = 960, y = 1000, s = 1.35; P(c, PHARAOH, { x, y, s, face: 0, arms: typeArms(t, 6), glow: { color: 'rgba(160,120,255,.4)', side: 1 } }, t); nemes(c, x, y, s, 0, 0.92, t);
      deskFront(c, 640, 640, 880, '#2a1f3a', '#e8b83a'); laptopBack(c, 1150, 880, 0.9, 'rgba(160,120,255,.3)');
      const ck = easeOut(clamp((L - aP + 0.3) / 0.8)); if (ck > 0) { const [hx, hy] = headAt(x, y, s); crown(c, hx, lerp(hy - 300, hy - 132, ck), 0.75, 0, 1 - ck * 0.5); }
    }, (c, t, k, L) => { dateTag(c, 'MARCH 2024', L - aM); }, 0.05, 0.5); }

  // r9a Pharaoh shuts the market and keeps the money in users' accounts
  { const t0 = B('r9', 'shut') - 0.3, aD = B('r9', 'down') - t0, aK = B('r9', 'kept') - t0;
    add(t0, 'withdraw frozen', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 540, z: 1.04 }, k);
      room(c, t, { wall: '#3a3f5a', wall2: '#2a2e44', trim: '#4a5070', floor: '#4a3a34', wainscot: 700, items: (cc) => { windowFrame(cc, 90, 160, 300, 260, t, { night: true, city: true, sky0: '#0e1a33', sky1: '#263a5a' }); frameArt(cc, 120, 500, 200, 120, 'car'); } });
      // big screen
      const mx = 700, my = 110, mw = 1120, mh = 640; rr(c, mx - 18, my - 18, mw + 36, mh + 36, 14); fillStroke(c, '#22252e', INK, 5); rr(c, mx + mw / 2 - 30, my + mh + 18, 60, 70, 4); fillStroke(c, '#3a3f4a', INK, 3); rr(c, mx + mw / 2 - 140, my + mh + 84, 280, 20, 6); fillStroke(c, '#3a3f4a', INK, 3);
      c.save(); c.beginPath(); c.rect(mx, my, mw, mh); c.clip(); c.translate(mx, my); c.fillStyle = '#f3f1f8'; c.fillRect(0, 0, mw, mh); incogHeader(c, mw);
      const cl = clamp((L - aD) / 0.3); if (cl > 0) { c.globalAlpha = cl; rr(c, 40, 116, mw - 80, 70, 10); fillStroke(c, '#c7342a', INK, 3); T(c, 'MARKET CLOSED', mw / 2, 152, '44px "Lilita One"', '#fff'); c.globalAlpha = 1; }
      T(c, 'YOUR WALLET', 60, 240, '900 30px "Nunito"', '#6a5a8a', 'left'); rr(c, 40, 270, mw - 80, 150, 14); fillStroke(c, '#fff', '#d6d0e6', 3); btc(c, 120, 345, 44); T(c, '2.41 BTC', 190, 345, '72px "Lilita One"', '#2b1f4a', 'left');
      const fr = clamp((L - aK) / 0.3); if (fr > 0) { padlock(c, 640, 350, 0.55 * pop(fr), '#c7342a'); T(c, 'FROZEN', 700, 350, '44px "Lilita One"', '#c7342a', 'left'); }
      rr(c, 300, 460, 520, 110, 16); fillStroke(c, fr > 0 ? '#b9b4c8' : '#6a4ad5', INK, 3); T(c, fr > 0 ? 'WITHDRAWALS DISABLED' : 'WITHDRAW', 560, 515, `${fr > 0 ? 40 : 54}px "Lilita One"`, fr > 0 ? '#6a6478' : '#fff');
      const clk = L > aK + 0.4 ? Math.floor((L - aK - 0.4) * 2.5) % 2 : 0; cursor(c, 600 + Math.sin(L * 2) * 20, 520, clk); c.restore();
      glowSpot(c, mx + mw / 2, my + mh / 2, 700, 'rgba(200,190,255,.12)');
      const x = 380, y = FLOOR + 250, s = 1.45; P(c, BUYER, { x, y, s, face: 1, arms: fr > 0 ? [0.2, 1.0 + (clk ? 0.12 : 0)] : [0.2, 0.95], mood: fr > 0 ? (L > aK + 1.2 ? 'angry' : 'shock') : (cl > 0 ? 'worried' : 'neutral'), glow: { color: 'rgba(200,190,255,.4)', side: 1 } }, t);
      deskFront(c, 160, 1600, 900, '#4a3a30', '#6a5240'); rr(c, 560, 870, 120, 30, 10); fillStroke(c, '#3a3f4a', INK, 3);
    }, null, 0.05, 0.5); }

  // r9b then he posted a message to everyone: "And yes, this is an extortion!!!"
  { const t0 = B('r9', 'then') - 0.1, aPo = B('r9', 'posted') - t0, aE = B('r9', 'everyone') - t0, aY = nth('r9', 'and', 2) - t0;
    add(t0, 'extortion message', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 940, y: 540, z: 1.04 }, k); bg(c, '#1a1530'); c.fillStyle = 'rgba(255,255,255,.03)'; for (let x = -400; x < W + 400; x += 80) c.fillRect(x, -400, 3, H + 800);
      // users receiving it
      for (let i = 0; i < 8; i++) { const x = 1400 + (i % 2) * 240, y = 150 + Math.floor(i / 2) * 230, got = clamp((L - aE - i * 0.12) / 0.3);
        rr(c, x - 110, y - 90, 220, 200, 14); fillStroke(c, '#2b2448', '#4a3f78', 3); c.save(); c.beginPath(); c.rect(x - 106, y - 86, 212, 192); c.clip(); P(c, CROWD(i + 10), { x, y: y + 190, s: 0.75, face: 0, qaSkip: true, mood: got > 0 && L > aY ? 'shock' : (got > 0 ? 'worried' : 'neutral') }, t); c.restore();
        if (got > 0) { c.beginPath(); c.arc(x + 92, y - 76, 22 * pop(got), 0, 7); fillStroke(c, '#c7342a', INK, 3); T(c, '1', x + 92, y - 74, '28px "Lilita One"', '#fff'); }
        const fly = clamp((L - aE + 0.6 - i * 0.12) / 0.6); if (fly > 0 && fly < 1) { c.save(); c.translate(lerp(1180, x, easeOut(fly)), lerp(300, y, easeOut(fly))); rr(c, -26, -18, 52, 36, 4); fillStroke(c, '#f3e6c8', INK, 2.5); c.restore(); } }
      // the message window
      const wp = easeOut(clamp((L - aPo + 0.4) / 0.4)); c.save(); c.translate(0, (1 - wp) * 60); c.globalAlpha = wp;
      c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 134, 98, 1060, 860, 16); c.fill(); rr(c, 120, 80, 1060, 860, 16); fillStroke(c, '#f3f1f8', INK, 5);
      c.save(); rr(c, 120, 80, 1060, 96, 16); c.clip(); c.translate(120, 80); incogHeader(c, 1060); c.restore();
      T(c, 'ANNOUNCEMENT', 170, 230, '46px "Lilita One"', '#2b1f4a', 'left'); T(c, 'TO: EVERYONE WHO EVER BOUGHT OR SOLD HERE', 172, 284, '900 28px "Nunito"', '#6a5a8a', 'left');
      const lines = Math.floor(clamp((L - aPo) / 2.2) * 6 + 0.999); c.fillStyle = '#b9b2cc'; for (let i = 0; i < Math.min(lines, 6); i++) c.fillRect(172, 330 + i * 40, 880 - hash(i * 5) * 260, 14);
      const yk = clamp((L - aY + 0.15) / 0.3); if (yk > 0) { c.save(); c.translate(650, 700); c.scale(pop(yk), pop(yk)); c.globalAlpha = wp * clamp(yk * 2); rr(c, -500, -120, 1000, 240, 14); fillStroke(c, '#fff0ee', '#c7342a', 6); T(c, 'AND YES, THIS IS', 0, -42, '84px "Lilita One"', '#c7342a'); T(c, 'AN EXTORTION!!!', 0, 52, '84px "Lilita One"', '#c7342a'); c.restore(); }
      c.restore();
    }, null, 0.04, 0.5); }

  // r10a more than half a million orders, kept
  { const t0 = B('r10') - 0.05, aR = B('r10', 'records') - t0, aHf = B('r10', 'half') - t0;
    add(t0, 'order records', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 540, z: 1.08 }, k);
      const g = c.createLinearGradient(0, -300, 0, FLOOR); g.addColorStop(0, '#16142a'); g.addColorStop(1, '#2a2440'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, FLOOR + 400);
      serverRack(c, 60, FLOOR, 170, 600, t, 7); serverRack(c, 1690, FLOOR, 170, 600, t, 9);
      glowSpot(c, 960, 500, 800, 'rgba(255,200,120,.18)');
      c.fillStyle = '#231e34'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
      // the stacks grow
      const SX = [330, 520, 1400, 1590, 710, 1210], gp = clamp((L - aR + 0.4) / 3.0);
      SX.forEach((x, i) => { const n = Math.floor(clamp(gp * 1.4 - i * 0.08) * (28 + (i % 3) * 6)); slipStack(c, x, FLOOR + 10, n, 1, i * 5); });
      const x = 960, y = FLOOR + 60, s = 1.1; P(c, PHARAOH, { x, y, s, face: 0, arms: [0.15, 0.9 + Math.sin(t * 2) * 0.1], mood: 'smug' }, t); nemes(c, x, y, s, 0, 0.92, t);
      rr(c, 820, 180, 280, 86, 10); fillStroke(c, '#2b1f4a', '#e8b83a', 4); T(c, 'ORDERS', 960, 223, '52px "Lilita One"', '#f6e7a8');
    }, (c, t, k, L) => { caption(c, 'MORE THAN HALF A MILLION ORDERS', 960, 980, L - aHf, 3.4, { size: 70 }); }, 0.05, 0.5); }

  // r10b pay up, as much as $20,000 each
  { const t0 = B('r10', 'pay') - 0.1, aT = B('r10', 'twenty') - t0;
    add(t0, 'pay up buyers', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.02 }, { x: 960, y: 560, z: 1.08 }, k);
      room(c, t, { wall: '#2e3148', wall2: '#23263a', trim: '#3a3e58', floor: '#3a302c', wainscot: 700, items: (cc) => { bookshelf(cc, 60, 220, 260, 420, 4); windowFrame(cc, 1580, 180, 260, 240, t, { night: true, city: true, sky0: '#0e1a33', sky1: '#263a5a' }); } });
      [[420, CROWD(3)], [960, CROWD(6)], [1500, CROWD(9)]].forEach(([x, who], i) => { const sh = L > 0.5 + i * 0.25; bust(c, who, x, t, { s: 1.25, y: 1000, side: i === 0 ? -1 : 1, arms: sh ? [2.5 + Math.sin(t * 3 + i) * 0.05, 2.5] : typeArms(t, i), mood: sh ? 'shock' : 'worried', glow: { color: 'rgba(255,80,70,.45)', side: i === 0 ? -1 : 1 }, screen: 'rgba(255,70,60,.38)', mug: i === 1 }); });
      // price tags drop in
      [['PAY UP', 0.2, 520], ['UP TO $20,000', aT, 1400]].forEach(([s, a, x], i) => { const p = clamp((L - a + 0.1) / 0.45); if (p <= 0) return; c.save(); c.translate(x, lerp(-140, 200, easeOut(p))); c.rotate(Math.sin(L * 2 + i) * 0.05);
        c.font = '56px "Lilita One"'; const hw = c.measureText(s).width / 2 + 60; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -300); c.lineTo(0, -60); c.stroke(); c.beginPath(); c.moveTo(-hw, -60); c.lineTo(hw, -60); c.lineTo(hw + 34, 0); c.lineTo(hw, 60); c.lineTo(-hw, 60); c.closePath(); fillStroke(c, i ? '#ffd166' : '#f6efdd', INK, 4); c.beginPath(); c.arc(-hw + 26, 0, 10, 0, 7); fillStroke(c, '#2b1f4a', INK, 2); T(c, s, 14, 3, '56px "Lilita One"', i ? '#c7342a' : INK); c.restore(); });
    }, null, 0.05, 0.5); }

  // r10c ... or he would publish everything for the police and the world to see
  { const t0 = B('r10', 'or') - 0.1, aPu = B('r10', 'publish') - t0, aPo = B('r10', 'police') - t0, aW = B('r10', 'world') - t0;
    add(t0, 'publish threat', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.06 }, k); bg(c, '#16142a'); glowSpot(c, 960, 540, 800, 'rgba(200,60,60,.15)');
      // the order records, ready to go
      slipStack(c, 1200, 920, 26, 1.3, 3); glowSpot(c, 1200, 700, 300, 'rgba(255,210,140,.15)');
      // Pharaoh's hand over the button
      const pr = L > aPu && L < aPu + 0.35, reach = L > aPu - 0.4;
      P(c, PHARAOH, { x: 700, y: 1000, s: 1.3, face: 1, arms: [0.1, reach ? 1.45 : 1.05], mood: 'smug' }, t); nemes(c, 700, 1000, 1.3, 1, 0.92, t);
      rr(c, 830, 880, 160, 300, 6); fillStroke(c, '#2a2440', INK, 4); rr(c, 810, 850 + (pr ? 8 : 0), 200, 46, 14); fillStroke(c, '#c7342a', INK, 5); T(c, 'PUBLISH', 910, 874 + (pr ? 8 : 0), '34px "Lilita One"', '#fff');
      // pages fly to the police and to the whole world
      const dests = [[360, 260, aPo], [1620, 300, aW]];
      dests.forEach(([dx, dy, a], j) => { const p = pop(clamp((L - a + 0.2) / 0.4)); if (p > 0) { c.save(); c.translate(dx, dy); c.scale(p, p);
          if (j === 0) { badge(c, 0, 0, 2.0, '#1d2a44'); T(c, 'POLICE', 0, 150, '50px "Lilita One"', '#f6efdd'); }
          else { c.beginPath(); c.arc(0, 0, 110, 0, 7); fillStroke(c, '#3f8fbf', INK, 5); c.fillStyle = '#4fa05a'; [[-40, -40, 50, 34], [30, 10, 44, 60], [-50, 40, 30, 26]].forEach(([a, b, w2, h2]) => { c.beginPath(); c.ellipse(a, b, w2, h2, 0.4, 0, 7); c.fill(); }); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 110, 0, 7); c.stroke(); T(c, 'THE WORLD', 0, 160, '50px "Lilita One"', '#f6efdd'); }
          c.restore(); }
        for (let i = 0; i < 6; i++) { const q = clamp((L - a + 0.4 - i * 0.15) / 0.9); if (q <= 0 || q >= 1) continue; fileIcon(c, lerp(1200, dx, easeOut(q)), lerp(480, dy, easeOut(q)) - Math.sin(q * Math.PI) * 120, 0.8, '#f6efdd', q * 3 + i); } });
    }, null, 0.04, 0.5); }

  // r11a So who was Pharaoh? The headdress comes off: Rui-Siang Lin, 23, from Taiwan
  { const t0 = B('r11') - 0.05, aT = B('r11', 'taiwan') - t0, aN = B('r11', 'named') - t0, aL = B('r11', 'lin') - t0;
    add(t0, 'pharaoh unmasked', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 530, z: 1.08 }, k); bg(c, '#1a1726');
      c.fillStyle = 'rgba(255,255,255,.03)'; for (let x = -400; x < W + 400; x += 80) c.fillRect(x, -400, 3, H + 800);
      glowSpot(c, 960, 380, 520, 'rgba(255,230,180,.35)');
      // spotlight cone
      c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, -100, 0, 900); g.addColorStop(0, 'rgba(255,240,200,.3)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(900, -100); c.lineTo(1020, -100); c.lineTo(1260, 960); c.lineTo(660, 960); c.closePath(); c.fill(); c.restore();
      const x = 960, y = 1010, s = 1.55, rv = clamp((L - aN) / 0.5);
      if (rv < 1) { P(c, PHARAOH, { x, y, s, face: 0, arms: I(t, 8, 0).arms, qaSkip: rv > 0 }, t); nemes(c, x, y - rv * 160, s, 0, 0.92, t, 1 - rv); }
      if (rv > 0) { c.save(); c.globalAlpha = rv; P(c, LIN, { x, y, s, face: 0, arms: I(t, 8, 0).arms, mood: 'neutral' }, t); c.restore(); }
      flash(c, L - aN, 0.5);
      // Taiwan tag
      const tp = clamp((L - aT + 0.1) / 0.3); if (tp > 0) { c.save(); c.translate(1460, 520); c.scale(pop(tp), pop(tp)); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -156, -56, 330, 120, 10); c.fill(); rr(c, -160, -60, 330, 120, 10); fillStroke(c, '#f6efdd', INK, 3.5); c.save(); c.translate(-135, -34); c.scale(0.5, 0.68); c.beginPath(); c.rect(0, 0, 150, 100); c.clip(); c.fillStyle = '#d0262a'; c.fillRect(0, 0, 150, 100); c.fillStyle = '#1f3a8a'; c.fillRect(0, 0, 76, 52); c.fillStyle = '#fff'; c.beginPath(); c.arc(38, 26, 14, 0, 7); c.fill(); c.restore(); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-135, -34, 75, 68); T(c, 'TAIWAN', 62, 2, '50px "Lilita One"', INK); c.restore(); }
    }, (c, t, k, L) => { nameCard(c, 'RUI-SIANG LIN', 'alias Pharaoh, 23', L - aL); }, 0.05, 0.5); }

  // r11b ... and his day job: Lin closes the laptop at dawn, puts on his lanyard and heads to work
  { const t0 = B('r11', 'and') - 0.1, aDy = B('r11', 'day') - t0;
    add(t0, 'day job', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.06 }, { x: 1010, y: 560, z: 1.12 }, k);
      const day = clamp((L - aDy + 0.6) / 1.2);
      room(c, t, { wall: '#e6d7b8', wall2: '#c4ac84', trim: '#a8946a', floor: '#8a6a4a', wainscot: 660, items: (cc) => { windowFrame(cc, 1280, 160, 420, 330, t, { sky0: '#4fb3e8', sky1: '#bfeff0', trees: true, light: 'rgba(255,240,200,.45)' }); cc.save(); cc.beginPath(); cc.rect(1286, 166, 408, 318); cc.clip(); palm(cc, 1360, 520, 0.45, t); palm(cc, 1600, 540, 0.5, t + 2); cc.restore(); frameArt(cc, 260, 200, 260, 180, 'land'); bookshelf(cc, 90, 440, 260, 260, 9); }, dark: lerp(0.6, 0, day) });
      const wk = walkPath(L, aDy + 0.9, 2.2, 900, 1560);
      const x = wk.started ? wk.x : 900, y = 980, S = 1.25;
      P(c, LIN, { x, y, s: S, face: wk.started ? 1 : 0, walk: wk.walk, arms: wk.started ? undefined : (day < 0.5 ? typeArms(t, 9) : [0.3, 0.9]), mood: day > 0.5 ? 'smug' : 'neutral', glow: day < 0.6 ? { color: 'rgba(170,140,255,.5)', side: 1 } : undefined, hold: wk.started ? (cc) => { cc.save(); cc.translate(0, 84); rr(cc, -34, 0, 68, 50, 6); fillStroke(cc, '#5a3a24', INK, 3); rr(cc, -14, -8, 28, 10, 3); fillStroke(cc, '#3a2618', INK, 2); cc.restore(); } : undefined, holdSide: 1 }, t);
      // lanyard
      if (day > 0.6) { const [hx, hy] = headAt(x, y, S, wk.started ? 1 : 0); c.save(); c.translate(hx, hy); c.scale(S, S); c.strokeStyle = '#1f3a8a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-22, 50); c.lineTo(0, 120); c.lineTo(22, 50); c.stroke(); rr(c, -18, 118, 36, 46, 4); fillStroke(c, '#fff', INK, 2); c.fillStyle = '#1f3a8a'; c.fillRect(-14, 124, 28, 8); c.restore(); }
      deskFront(c, 640, 520, 845, '#7a5638', '#9a6e48'); laptopBack(c, 1060, 845, 0.9, day < 0.6 ? 'rgba(170,140,255,.4)' : null, clamp((L - aDy - 0.2) / 0.4)); rr(c, 700, 805, 40, 40, 6); fillStroke(c, '#2f8a72', INK, 3);
    }, (c, t, k, L) => { caption(c, 'THE DAY JOB', 960, 110, L - aDy - 0.4, 2.6, { size: 70 }); }, 0.05, 0.5); }

  // r12a Taiwan's embassy on the Caribbean island of Saint Lucia
  { const t0 = B('r12') - 0.05, aE = B('r12', 'embassy') - t0;
    add(t0, 'embassy saint lucia', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1000, y: 560, z: 1.08 }, k); lucia(c, t); embassy(c, t);
      palm(c, 230, FLOOR + 10, 1.25, t); palm(c, 1760, FLOOR + 20, 1.1, t + 1.3);
      const wk = walkPath(L, 0.3, Math.max(1.5, aE + 1.5), 120, 860);
      P(c, LIN, { x: wk.x, y: FLOOR + 80, face: wk.moving ? 1 : 0, walk: wk.walk, mood: 'smug', hold: (cc) => { cc.save(); cc.translate(0, 84); rr(cc, -34, 0, 68, 50, 6); fillStroke(cc, '#5a3a24', INK, 3); cc.restore(); }, holdSide: 1 }, t);
    }, (c, t, k, L) => { dateTag(c, 'SAINT LUCIA · CARIBBEAN', L - 0.3); }, 0.03, 0.5); }

  // r12b a few weeks after the extortion, a four-day training course for the island's police
  const officers = (c, t, L, write) => { // back row then front row, all taking notes
    [1160, 1380, 1600, 1820].forEach((x, i) => { const y = 760, s = 0.8; P(c, SLP(i), { x, y, s, face: -1 + (i % 2) * 0, arms: [0.15, 0.7 + Math.sin(t * 4 + i) * 0.08], eyes: Math.sin(t * 0.8 + i) > 0.3 ? 'down' : undefined }, t); });
    deskFront(c, 1060, 900, 690, '#a8835a', '#c9a46a');
    [1270, 1490, 1710].forEach((x, i) => { const y = 950; P(c, SLP(i + 5), { x, y, face: -1, arms: [0.15, 0.8 + Math.sin(t * 4.5 + i) * 0.1], eyes: Math.sin(t * 0.7 + i * 2) > 0.2 ? 'down' : undefined }, t); });
    deskFront(c, 1120, 800, 800, '#a8835a', '#c9a46a');
    [1270, 1490, 1710].forEach((x, i) => { rr(c, x - 110, 786, 90, 14, 2); fillStroke(c, '#fbfbf8', INK, 2); });
  };
  { const t0 = B('r12', 'a') - 0.1, aF = B('r12', 'few') - t0, aFo = B('r12', 'four') - t0;
    add(t0, 'training class', (c, t, k, L) => {
      camera(c, { x: 940, y: 560, z: 1.06 }, { x: 920, y: 560, z: 1.12 }, k); classroom(c, t, L, { title: 0, scrib: clamp((L - 0.5) / 1), day: L - aFo });
      const x = 600, y = FLOOR + 90, pt = Math.sin(t * 1.4) > 0; P(c, LIN, { x, y, s: 1.15, face: 1, arms: [0.15, pt ? 2.2 : 1.2], mood: 'smug' }, t);
      officers(c, t, L);
    }, (c, t, k, L) => { dateTag(c, 'A FEW WEEKS AFTER THE EXTORTION', L - aF); }, 0.03, 0.5); }

  // r12c the subject: cybercrime and cryptocurrency (Lin writes it on the board)
  { const t0 = nth('r12', 'the', 4) - 0.1, aC = B('r12', 'cybercrime') - t0, aCr = B('r12', 'cryptocurrency') - t0;
    add(t0, 'whiteboard subject', (c, t, k, L) => {
      camera(c, { x: 820, y: 470, z: 1.32 }, { x: 800, y: 460, z: 1.42 }, k);
      const tp = clamp((L - aC + 0.2) / (aCr - aC + 1.0)); classroom(c, t, L, { title: tp, scrib: 1, day: 9 });
      const x = 1000, y = FLOOR + 60, wr = tp > 0 && tp < 1;
      P(c, LIN, { x, y, face: -1, arms: [0.15, wr ? 2.4 + Math.sin(t * 12) * 0.1 : 1.0], mood: 'smug', hold: (cc) => { cc.save(); cc.translate(0, 80); rr(cc, -6, -6, 12, 40, 4); fillStroke(cc, '#2b4f8a', INK, 2.5); cc.restore(); }, holdSide: 1 }, t);
      officers(c, t, L);
    }, null, 0.03, 0); }

  // r13a investigators follow the market's bitcoin to a crypto exchange account
  { const t0 = B('r13') - 0.05, aF = B('r13', 'followed') - t0, aX = B('r13', 'exchange') - t0;
    add(t0, 'money trail', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 530, z: 1.04 }, k);
      room(c, t, { wall: '#c9d3dc', wall2: '#8a98aa', trim: '#a8b4c0', floor: '#4a5560', wainscot: 700, tiles: true, items: (cc) => { cabinet(cc, 60, FLOOR); cabinet(cc, 180, FLOOR); } });
      // the wall screen with the trail
      const sx = 560, sy = 90, sw = 1300, sh = 620; rr(c, sx - 16, sy - 16, sw + 32, sh + 32, 12); fillStroke(c, '#22252e', INK, 5); c.fillStyle = '#0e1422'; c.fillRect(sx, sy, sw, sh);
      T(c, 'FOLLOW THE MONEY', sx + 40, sy + 50, '44px "Lilita One"', '#ffd166', 'left');
      const nodes = [[sx + 170, sy + 330, 'INCOGNITO', 'MARKET WALLET', '#6a4ad5'], [sx + 470, sy + 220, '', '', '#3a4a6a'], [sx + 700, sy + 440, '', '', '#3a4a6a'], [sx + 1100, sy + 330, 'CRYPTO EXCHANGE', 'ACCOUNT', '#2f8a72']];
      c.setLineDash([16, 12]); c.strokeStyle = '#7fb6e6'; c.lineWidth = 6; c.beginPath(); nodes.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
      nodes.forEach(([x, y, a, b, col], i) => { const big = i === 0 || i === 3, ap = i === 3 ? clamp((L - aX + 0.3) / 0.3) : 1; if (ap <= 0) return; c.save(); c.globalAlpha = ap; if (big) { rr(c, x - 160, y - 80, 320, 160, 16); fillStroke(c, col, INK, 4); T(c, a, x, y - 22, `${a.length > 10 ? 38 : 46}px "Lilita One"`, '#fff'); T(c, b, x, y + 30, '900 24px "Nunito"', '#e6e9f2'); } else { c.beginPath(); c.arc(x, y, 46, 0, 7); fillStroke(c, col, INK, 4); btc(c, x, y, 26); } c.restore(); });
      // coins hopping along the path
      const segs = []; for (let i = 0; i < 3; i++) segs.push([nodes[i], nodes[i + 1]]);
      for (let j = 0; j < 4; j++) { const ph = (L - aF) * 0.55 - j * 0.28; if (ph <= 0 || ph >= 1) continue; const sIdx = Math.min(2, Math.floor(ph * 3)), q = ph * 3 - sIdx, [A, Bn] = segs[sIdx]; btc(c, lerp(A[0], Bn[0], q), lerp(A[1], Bn[1], q) - Math.sin(q * Math.PI) * 90, 30); }
      // investigators
      const pt = L > aF - 0.3; P(c, AGENT(0), { x: 230, y: FLOOR + 140, s: 1.25, face: 1, arms: [0.12, pt ? 2.1 : 0.3], mood: 'neutral' }, t); P(c, AGENT(2), { x: 480, y: FLOOR + 170, s: 1.25, face: 1, arms: I(t, 2, 1).arms, mood: 'smug' }, t);
    }, null, 0.04, 0.5); }

  // r13b ... opened with his own driving licence
  { const t0 = B('r13', 'opened') - 0.9, aD = B('r13', 'driving') - t0;
    add(t0, 'licence match', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.08 }, k); bg(c, '#1e2a3a');
      browser(c, 160, 60, 1600, 960, 'exchange.example', { bg: '#f4f6f8' });
      T(c, 'ACCOUNT VERIFICATION', 220, 190, '52px "Lilita One"', '#1f3a4a', 'left'); T(c, 'IDENTITY DOCUMENT', 222, 246, '900 28px "Nunito"', '#6a7a8a', 'left');
      // the driving licence
      const lp = easeOut(clamp(L / 0.5)); c.save(); c.translate(760, 600 + (1 - lp) * 60); c.rotate(-0.03); c.globalAlpha = lp;
      c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -432, -252, 880, 520, 26); c.fill(); rr(c, -440, -260, 880, 520, 26); fillStroke(c, '#d8ecf6', INK, 5);
      rr(c, -440, -260, 880, 90, 26); fillStroke(c, '#2b6aa8', INK, 5); T(c, 'DRIVING LICENCE', 0, -214, '54px "Lilita One"', '#fff');
      c.save(); rr(c, -400, -140, 280, 340, 10); c.clip(); c.fillStyle = '#9fc0cf'; c.fillRect(-400, -140, 280, 340); P(c, LIN, { x: -260, y: 260, s: 1.1, face: 0, qaSkip: true, mood: 'neutral' }, t); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; rr(c, -400, -140, 280, 340, 10); c.stroke();
      T(c, 'NAME', -80, -110, '900 24px "Nunito"', '#5a6a7a', 'left'); T(c, 'RUI-SIANG LIN', -80, -64, '50px "Lilita One"', INK, 'left');
      c.fillStyle = '#8a9aaa'; [[-80, 0, 300], [-80, 50, 220], [-80, 100, 260], [-80, 150, 180]].forEach(([a, b, w2]) => c.fillRect(a, b, w2, 16));
      c.restore();
      stamp(c, 'MATCH', 1420, 520, L - aD - 0.4, -0.18, '#c7342a', 80);
    }, null, 0.03, 0.5); }

  // r13c May 2024: arrested at JFK airport in New York
  { const t0 = nth('r13', 'in', 2) - 0.1, aA = B('r13', 'arrested') - t0;
    add(t0, 'jfk arrest', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.02 }, { x: 900, y: 580, z: 1.1 }, k); airportGate(c, t, { gate: 'GATE 7 · NEW YORK JFK' });
      const lw = walkPath(L, 0.2, Math.max(1.2, aA - 0.6), 160, 720), stopped = L > aA - 0.4, cuffed = L > aA + 0.5;
      // roller bag
      const GY = FLOOR + 140, S = 1.2, bx = lw.x - 140; rr(c, bx - 48, GY - 150, 96, 140, 8); fillStroke(c, '#2f5f9a', INK, 3.5); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(bx + 24, GY - 150); c.lineTo(bx + 70, GY - 250); c.stroke(); [bx - 30, bx + 30].forEach(wx => { c.beginPath(); c.arc(wx, GY - 6, 9, 0, 7); fillStroke(c, '#22252b', INK, 2); });
      P(c, LIN, { x: lw.x, y: GY, s: S, face: stopped ? 0 : 1, walk: lw.walk, arms: cuffed ? [-0.3, -0.3] : (stopped ? [0.8, 0.8] : undefined), mood: stopped ? 'shock' : 'neutral' }, t); if (cuffed) cuffs(c, lw.x, GY, S);
      const a1 = walkPath(L, aA - 1.3, 1.1, 2120, 980), a2 = walkPath(L, aA - 1.1, 1.1, 2340, 1290);
      P(c, AGENT(3), { x: a1.x, y: GY, s: S, face: a1.moving ? -1 : -1, walk: a1.walk, arms: a1.done ? [0.12, cuffed ? 1.0 : 1.5] : undefined, mood: 'angry', hold: a1.done && !cuffed ? cuffsHold : undefined, holdSide: 1 }, t);
      P(c, AGENT(1), { x: a2.x, y: GY, s: S, face: -1, walk: a2.walk, arms: a2.done ? I(t, 5, -1).arms : undefined, mood: 'neutral' }, t);
    }, (c, t, k, L) => { dateTag(c, 'MAY 2024 · JFK AIRPORT, NEW YORK', L - 0.3); caption(c, 'ARRESTED', 960, 160, L - aA - 0.1, 2.2, { size: 80, fill: '#ff6a5a' }); }, 0.04, 0.5); }

  // r14a February 2026: sentenced to thirty years
  { const t0 = B('r14') - 0.05, aY = B('r14', 'years') - t0, aTh = B('r14', 'thirty') - t0;
    add(t0, 'sentenced', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1080, y: 540, z: 1.08 }, k); courtroom(c, t);
      judge(c, t, L, [aY - 0.1], { mood: 'angry' });
      P(c, LIN, { x: 1450, y: FLOOR + 150, s: 1.25, face: 0, arms: [-0.3, -0.3], mood: L > aY ? 'sad' : 'worried', eyes: L > aY + 0.6 ? 'down' : undefined }, t); cuffs(c, 1450, FLOOR + 150, 1.25);
      P(c, COP(3), { x: 1740, y: FLOOR + 150, s: 1.25, face: -1, arms: I(t, 7, -1).arms }, t);
    }, (c, t, k, L) => { dateTag(c, 'FEBRUARY 2026 · NEW YORK', L - 0.3); caption(c, '30 YEARS', 1450, 300, L - aTh, 3.4, { size: 110, fill: '#ff6a5a' }); }, 0.04, 0.5); }

  // r14b the Wall of Kings: Pharaoh pinned, 30 YEARS
  { const t0 = B('r14', 'prison') - 0.1;
    add(t0, 'wall pin pharaoh', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.0 }, { x: 880, y: 600, z: 1.06 }, k);
      wallOfKings(c, t, L, { upTo: 7, showFates: true, pinAt: { 6: 0.25 }, fates: { 6: clamp((L - 1.1) / 0.3) } });
    }, null, 0.04, 0.5); }

  // r15a June 2025: police across six countries
  { const t0 = B('r15', 'in') - 0.1, aSx = B('r15', 'six') - t0;
    add(t0, 'six police forces', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 540, z: 1.06 }, k);
      room(c, t, { wall: '#2c3448', wall2: '#222838', trim: '#3a4460', floor: '#3a3f4a', wainscot: 720, tiles: true, lamps: [[560, 60], [1360, 60]] });
      rr(c, 560, 120, 800, 380, 12); fillStroke(c, '#1d2028', INK, 5); c.fillStyle = '#0f1f1a'; c.fillRect(574, 134, 772, 352); T(c, 'OPERATION BRIEFING', 960, 200, '52px "Lilita One"', '#7cf0a0'); T(c, 'TARGET: ARCHETYP MARKET', 960, 270, '900 32px "Nunito"', '#c9f2d8');
      for (let i = 0; i < 6; i++) badge(c, 680 + i * 112, 400, 0.7, ['#2b4f8a', '#2a3a30', '#26324a', '#3a3f4a', '#1d2a44', '#5a2f2f'][i]);
      FORCES.forEach((who, i) => { const x = 230 + i * 292, from = i < 3 ? -300 - i * 120 : 2220 + (5 - i) * 120, wk = walkPath(L, 0.1 + (i < 3 ? 2 - i : i - 3) * 0.3, 1.6, from, x), y = FLOOR + 80;
        P(c, who, { x: wk.x, y, face: wk.done ? 0 : wk.face, walk: wk.walk, arms: wk.done ? I(t, i, 0).arms : undefined, mood: 'neutral' }, t);
        tag(c, `${i + 1}`, x, 560, L - aSx - i * 0.12, '#ffd166', 40); });
    }, (c, t, k, L) => { dateTag(c, 'JUNE 2025', L - 0.3); caption(c, 'SIX COUNTRIES', 960, 640, L - aSx - 0.8, 2.2, { size: 80 }); }, 0.04, 0.5); }

  // r15b they shut down Archetyp, the longest-running drug market on the dark web
  { const t0 = B('r15', 'shut') - 0.3, aS = B('r15', 'shut') - t0, aLo = B('r15', 'longest') - t0;
    add(t0, 'archetyp seized', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.06 }, k); bg(c, '#0d1814');
      browser(c, 120, 50, 1680, 980, 'archetyp…………onion', { bg: '#0f1f1a' });
      c.save(); c.beginPath(); c.rect(125, 116, 1670, 909); c.clip(); c.translate(125, 116);
      c.fillStyle = '#142a22'; c.fillRect(0, 0, 1670, 100); c.save(); c.translate(60, 50); c.beginPath(); for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3; c.lineTo(Math.cos(a) * 32, Math.sin(a) * 32); } c.closePath(); fillStroke(c, '#3fbf7f', INK, 3); c.restore(); T(c, 'ARCHETYP', 110, 50, '58px "Lilita One"', '#e6f6ec', 'left'); T(c, 'MARKET', 410, 56, '900 22px "Nunito"', '#7cc0a0', 'left');
      for (let i = 0; i < 8; i++) { const x = 40 + (i % 4) * 405, y = 140 + Math.floor(i / 4) * 380; rr(c, x, y, 380, 350, 12); fillStroke(c, '#183028', '#2f5a48', 3); packet(c, x + 190, y + 120, 1.4, ['PILLS', 'POWDER', 'HERB', 'PILLS'][i % 4], ['#3fbf7f', '#e8b83a', '#5ad1ff', '#e85a9a'][i % 4]); c.fillStyle = '#3f6a58'; c.fillRect(x + 30, y + 240, 200, 12); T(c, '$' + (20 + i * 15), x + 30, y + 300, '40px "Lilita One"', '#e6f6ec', 'left'); }
      c.restore();
      seizeBanner(c, 960, 560, L - aS - 0.2, 'IN A JOINT OPERATION ACROSS SIX COUNTRIES', 6);
    }, (c, t, k, L) => { caption(c, 'LONGEST-RUNNING DRUG MARKET', 960, 970, L - aLo, 2.6, { size: 64 }); }, 0.04, 0.5); }

  // r15c ... and arrested its alleged boss in Barcelona
  { const t0 = nth('r15', 'and', 2) - 0.1, aA = B('r15', 'arrested') - t0;
    add(t0, 'barcelona raid', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.02 }, { x: 1000, y: 580, z: 1.08 }, k); apartmentBlock(c, t);
      policeVan(c, 1560, FLOOR + 110, t, { face: -1, label: 'POLICIA', s: 0.95 });
      const wk = walkPath(L, 0.2, 3.2, 820, 1160), y = FLOOR + 90;
      P(c, SPCOP(0), { x: wk.x - 200, y, face: 1, walk: wk.walk, arms: [0.1, 1.0], qaSkip: true }, t);
      P(c, ABOSS, { x: wk.x, y, face: 0, walk: wk.walk, arms: [-0.3, -0.3], mood: 'sad' }, t); cuffs(c, wk.x, y - (wk.walk ? Math.abs(Math.sin(wk.walk * Math.PI)) * 6 : 0), 1);
      P(c, SPCOP(1), { x: wk.x + 200, y, face: -1 + 2 * 1, walk: wk.walk, arms: [0.9, 0.1], qaSkip: true }, t);
      P(c, SPCOP(2), { x: 300, y: FLOOR + 60, face: 1, arms: I(t, 3, 1).arms }, t);
      tag(c, 'ALLEGED BOSS', wk.x, y - 360, L - aA - 0.1, '#f6efdd', 36);
    }, (c, t, k, L) => { dateTag(c, 'JUNE 2025 · BARCELONA', L - 0.2); }, 0.05, 0.5); }

  // r15d its customers were already looking for the next one
  { const t0 = nth('r15', 'its', 2) - 0.1, aN = B('r15', 'next') - t0;
    add(t0, 'next market search', (c, t, k, L) => {
      camera(c, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 540, z: 1.06 }, k);
      const g = c.createLinearGradient(0, -300, 0, FLOOR); g.addColorStop(0, '#1a1f30'); g.addColorStop(1, '#2a3048'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
      const qs = ['new market?', 'where did everyone go', 'next market'];
      [[380, CROWD(5)], [960, CROWD(12)], [1540, CROWD(15)]].forEach(([x, who], i) => {
        rr(c, x - 250, 290, 500, 600, 12); fillStroke(c, ['#33304a', '#2f3e4a', '#3e3346'][i], INK, 4); c.fillStyle = 'rgba(255,255,255,.05)'; for (let j = 0; j < 6; j++) c.fillRect(x - 230, 320 + j * 90, 460, 4); windowFrame(c, x - 150, 340, 120, 120, t, { night: true, city: true, sky0: '#0e1a33', sky1: '#263a5a', seed: i + 2 }); frameArt(c, x + 60, 350, 110, 90, ['land', 'car', 'seal'][i]);
        bust(c, who, x, t, { s: 1.25, y: 1000, side: i === 0 ? -1 : 1, arms: typeArms(t, i * 3), mood: i === 1 ? 'worried' : 'neutral', glow: { color: 'rgba(110,220,255,.45)', side: i === 0 ? -1 : 1 }, mug: i === 2 });
        // search bar bubble above
        const s = qs[i], n = Math.floor(clamp((L - 0.4 - i * 0.5) / 1.6) * s.length); c.save(); c.translate(x, 200); rr(c, -230, -40, 460, 80, 40); fillStroke(c, '#f4f6f8', INK, 4); c.beginPath(); c.arc(-190, 0, 16, 0, 7); c.strokeStyle = '#6a7a8a'; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(-178, 12); c.lineTo(-166, 24); c.stroke();
        T(c, s.slice(0, n) + ((t * 2) % 1 < 0.5 ? '|' : ''), -158, 2, '900 30px "Nunito"', INK, 'left'); c.restore();
      });
    }, null, 0.05, 0.5); }
}

// small Tor-onion mark (local copy, so the panel art has no shared dependency)
function onion2(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, -70); c.bezierCurveTo(20, -40, 58, -22, 58, 16); c.bezierCurveTo(58, 52, 30, 66, 0, 66); c.bezierCurveTo(-30, 66, -58, 52, -58, 16); c.bezierCurveTo(-58, -22, -20, -40, 0, -70); c.closePath(); fillStroke(c, '#7d4698', INK, 5); c.strokeStyle = '#5a9a3a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -68); c.quadraticCurveTo(-6, -88, -20, -94); c.moveTo(0, -68); c.quadraticCurveTo(8, -86, 22, -90); c.stroke(); c.restore(); }
// the three targets for the ransomware triptych; red 0..1 turns windows red with padlocks
function building(c, i, t, red) {
  c.save(); c.translate(-256, -326);
  const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, ['#7fb6dd', '#8fc8e8', '#9fbcd8'][i]); g.addColorStop(1, '#e8f0f2'); c.fillStyle = g; c.fillRect(0, 0, 512, 560);
  cloud(c, 60 + (t * 8) % 200, 70, 0.6);
  c.fillStyle = '#6f8f6a'; c.fillRect(0, 480, 512, 80); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 480); c.lineTo(512, 480); c.stroke();
  const win = (x, y, w, h) => { const on = red > 0 && hash(x * 0.3 + y) < red * 1.2; rr(c, x, y, w, h, 3); fillStroke(c, on ? '#c8241c' : '#8fc3dc', INK, 2.5); if (on) glowSpot(c, x + w / 2, y + h / 2, 60, 'rgba(255,60,40,.4)'); };
  if (i === 0) { rr(c, 60, 150, 392, 330, 4); fillStroke(c, '#f1f3f4', INK, 4); rr(c, 160, 100, 192, 70, 8); fillStroke(c, '#005eb8', INK, 4); T(c, 'HOSPITAL', 256, 136, '40px "Lilita One"', '#fff'); for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) win(84 + q * 72, 180 + r * 80, 54, 52); rr(c, 206, 410, 100, 70, 3); fillStroke(c, '#a9cfe0', INK, 3); c.save(); c.translate(256, 60); rr(c, -26, -26, 52, 52, 6); fillStroke(c, '#fff', INK, 3); c.fillStyle = '#c7342a'; c.fillRect(-7, -20, 14, 40); c.fillRect(-20, -7, 40, 14); c.restore(); }
  if (i === 1) { c.beginPath(); c.moveTo(40, 220); c.lineTo(256, 120); c.lineTo(472, 220); c.closePath(); fillStroke(c, '#b5523c', INK, 4); rr(c, 60, 220, 392, 260, 4); fillStroke(c, '#d9a46a', INK, 4); c.beginPath(); c.arc(256, 180, 26, 0, 7); fillStroke(c, '#f3ecdc', INK, 3); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(256, 180); c.lineTo(256, 164); c.moveTo(256, 180); c.lineTo(268, 186); c.stroke(); rr(c, 150, 236, 212, 40, 6); fillStroke(c, '#2f4a3a', INK, 3); T(c, 'SCHOOL', 256, 257, '30px "Lilita One"', '#f6e7a8'); for (let q = 0; q < 4; q++) { win(84 + q * 96, 300, 60, 60); } rr(c, 220, 390, 72, 90, 3); fillStroke(c, '#7a4a2a', INK, 3); }
  if (i === 2) { rr(c, 120, 60, 272, 420, 4); fillStroke(c, '#5a7a9a', INK, 4); for (let r = 0; r < 7; r++) for (let q = 0; q < 4; q++) win(140 + q * 62, 80 + r * 54, 46, 38); rr(c, 20, 260, 110, 220, 4); fillStroke(c, '#8a98aa', INK, 3); rr(c, 382, 220, 110, 260, 4); fillStroke(c, '#7a8a9a', INK, 3); rr(c, 160, 440, 192, 40, 4); fillStroke(c, '#2b3440', INK, 3); T(c, 'OFFICES', 256, 461, '28px "Lilita One"', '#fff'); }
  if (red > 0) padlock(c, 400, 110, 0.6 * pop(red), '#ff5a4a');
  c.restore();
}
