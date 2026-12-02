// Chapter one (beats 7-24): "What even is the dark web?" Iceberg myth, deep web vs dark web, the city alleys,
// Tor as notes in envelopes in a classroom, the onion, the Navy and the stadium crowd, rule one, and Eldo Kim at Harvard.
import { W, H, INK, YEL, RED, drawChar, camera, caption, dateTag, nameCard, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rr, fillStroke, shade, cached, rng } from '/prototypes/casefile2d/engine.js';
import { glowSpot } from '/prototypes/casefile2d/sets.js';
import { FLOOR, room, windowFrame, plant, bookshelf, tableSide, laptopSide, cabinet, serverRack, wallClock, frameArt, flag, door } from '/prototypes/casefile2d/sets2.js';
import { bubble } from '/prototypes/casefile2d/sets3.js';
import { deskPhone } from '/prototypes/casefile2d/sets4.js';
import { ELDO, KID1, KID2, KID3, KID4, TEACHER, AGENT, T, bg, deskBg, walkTo, idle, stamp, cross, photo, onion, envelope, chapterCard } from './common.js';

// ---------- extra cast for this chapter ----------
const SPY = { name: 'Spy', hair: 'short', hairColor: '#2a1c16', outfit: 'suit', color: '#a8875a', legs: '#3a342c', tie: '#2a2a2a', shirt: '#e8e2d2', id: 560 };
const SAILOR = (i) => ({ name: 'Sailor' + i, hair: 'short', hairColor: ['#4a3220', '#c9a24a', '#1a1410'][i % 3], outfit: 'shirt', color: '#f3f1ea', legs: '#f3f1ea', shoes: '#15161a', id: 561 + i });
const RES1 = { name: 'Res1', hair: 'side', hairColor: '#6b4a2a', outfit: 'shirt', color: '#e6e1d2', legs: '#4a4f5a', glasses: true, id: 565 };
const RES2 = { name: 'Res2', hair: 'long', hairColor: '#2a1c16', outfit: 'shirt', color: '#8fa8c4', legs: '#3a3f4a', id: 566 };
const ITGUY = { name: 'ITguy', hair: 'messy', hairColor: '#5a3420', outfit: 'shirt', color: '#4f7f9a', legs: '#2f3440', glasses: true, beard: false, stubble: true, id: 567 };

// head centre of a drawChar figure in its own local (scaled) frame, matching the engine's walking bob
const headY = (o, t) => -236 - (o.walk ? Math.abs(Math.sin(o.walk * Math.PI)) * 6 : Math.sin(t * 1.7 + (o.id || 0)) * 1.2);
function onHead(c, o, t, fn) { const s = o.s ?? 1, f = o.face ?? 0; c.save(); c.translate(o.x, o.y); c.scale(s, s); c.translate(f * 4, headY(o, t)); fn(c, f); c.restore(); }
const fedora = (c) => { c.beginPath(); c.ellipse(0, -46, 86, 16, 0, 0, 7); fillStroke(c, '#4a3a2a', INK, 3.5); c.beginPath(); c.moveTo(-50, -48); c.lineTo(-44, -102); c.quadraticCurveTo(0, -116, 44, -102); c.lineTo(50, -48); c.closePath(); fillStroke(c, '#5a4632', INK, 3.5); c.fillStyle = '#2a2018'; c.fillRect(-49, -64, 98, 14); };
const shades = (c, f) => { c.fillStyle = '#16181c'; [-18, 18].forEach(x => { rr(c, x + f * 10 - 15, -14, 30, 20, 6); fillStroke(c, '#16181c', INK, 2.5); }); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-3 + f * 10, -6); c.lineTo(3 + f * 10, -6); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; [-18, 18].forEach(x => c.fillRect(x + f * 10 - 10, -10, 8, 4)); };
const sailorHat = (c) => { c.beginPath(); c.moveTo(-40, -44); c.quadraticCurveTo(-38, -86, 0, -88); c.quadraticCurveTo(38, -86, 40, -44); c.closePath(); fillStroke(c, '#fbfaf4', INK, 3.5); rr(c, -50, -52, 100, 16, 8); fillStroke(c, '#f0eee4', INK, 3); };
const spy = (c, o, t) => { const p = { ...SPY, ...o }; drawChar(c, p, t); onHead(c, p, t, (cc, f) => { shades(cc, f); fedora(cc); }); };
const sailor = (c, i, o, t) => { const p = { ...SAILOR(i), ...o }; drawChar(c, p, t); onHead(c, p, t, () => sailorHat(c));
  const s = p.s ?? 1; c.save(); c.translate(p.x, p.y - (p.walk ? Math.abs(Math.sin(p.walk * Math.PI)) * 6 : 0) * s); c.scale(s, s); c.beginPath(); c.moveTo(-24, -184); c.lineTo(24, -184); c.lineTo(0, -150); c.closePath(); fillStroke(c, '#22345e', INK, 2.5); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, -180); c.lineTo(0, -156); c.lineTo(17, -180); c.stroke(); c.restore(); };
const typing = (t, sp = 30) => [1.22 + Math.sin(t * sp) * 0.09, 1.3 + Math.sin(t * sp + 1.7) * 0.09];
const phoneHold = (c) => { c.save(); c.translate(0, 78); c.rotate(0.3); rr(c, -12, -40, 24, 80, 10); fillStroke(c, '#2a2e36', INK, 3); c.restore(); };
const noteHold = (c) => { c.save(); c.translate(0, 82); c.rotate(-0.4); rr(c, -16, -12, 32, 24, 3); fillStroke(c, '#fbf7ec', INK, 2.5); c.restore(); };
const tag = (c, s, x, y, k, o = {}) => { if (k <= 0) return; const p = pop(clamp(k / 0.35)); c.save(); c.translate(x, y); c.scale(p, p); c.rotate(o.rot || 0); c.font = `${o.size || 44}px "Lilita One"`; const w = c.measureText(s).width + 48, h = (o.size || 44) + 30;
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -w / 2 + 5, -h / 2 + 6, w, h, 10); c.fill(); rr(c, -w / 2, -h / 2, w, h, 10); fillStroke(c, o.bg || '#fbf7ea', INK, 4); T(c, s, 0, 3, `${o.size || 44}px "Lilita One"`, o.color || INK); c.restore(); };
const arrowLine = (c, x0, y0, x1, y1, k, col = INK) => { if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k); c.save(); c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round'; c.setLineDash([2, 14]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke(); c.setLineDash([]); if (k > 0.95) { const a = Math.atan2(y1 - y0, x1 - x0); c.translate(x1, y1); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -13); c.lineTo(-22, 13); c.closePath(); c.fillStyle = col; c.fill(); } c.restore(); };
const cloud = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); const sh = () => { c.beginPath(); c.arc(-50, 10, 34, 0, 7); c.moveTo(46, -8); c.arc(0, -8, 46, 0, 7); c.moveTo(88, 8); c.arc(52, 8, 36, 0, 7); c.rect(-84, 10, 170, 34); }; sh(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.fillStyle = '#fbfdff'; sh(); c.fill(); c.fillStyle = 'rgba(150,180,210,.25)'; c.fillRect(-84, 30, 170, 14); c.restore(); };
const snow = (c, t, x0, y0, w, h, n = 70, seed = 1) => { c.save(); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < n; i++) { const sp = 30 + hash(i * 3 + seed) * 50, y = y0 + ((hash(i + seed) * h + t * sp) % h), x = x0 + ((hash(i * 7 + seed) * w + Math.sin(t * 0.8 + i) * 18) % w + w) % w; c.beginPath(); c.arc(x, y, 2 + hash(i * 5) * 3, 0, 7); c.fill(); } c.restore(); };

// ============ SETS ============
// ---- the iceberg diagram ----
const WL = 300;
function iceberg(c, t, L, o) {
  let g = c.createLinearGradient(0, -400, 0, WL); g.addColorStop(0, '#5fb1e0'); g.addColorStop(1, '#d4eef6'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, WL + 400);
  c.beginPath(); c.arc(1640, 120, 58, 0, 7); fillStroke(c, '#ffe08a', INK, 4); glowSpot(c, 1640, 120, 260, 'rgba(255,230,150,.5)');
  [[260, 110, 1], [1320, 70, 0.8], [520, 200, 0.7]].forEach(([x, y, s], i) => { const xx = x + ((t * 8 * (i + 1)) % 300) - 150; cloud(c, xx, y, s); });
  for (let i = 0; i < 3; i++) { const x = 300 + i * 90 + Math.sin(t + i) * 20, y = 170 + i * 16; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, y); c.quadraticCurveTo(x - 7, y - 8 - Math.sin(t * 6 + i) * 4, x, y); c.quadraticCurveTo(x + 7, y - 8 - Math.sin(t * 6 + i) * 4, x + 14, y); c.stroke(); }
  g = c.createLinearGradient(0, WL, 0, 1100); g.addColorStop(0, '#2f9bc9'); g.addColorStop(0.35, '#17588c'); g.addColorStop(0.7, '#0c2850'); g.addColorStop(1, '#060a18'); c.fillStyle = g; c.fillRect(-400, WL, W + 800, 1400);
  c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const x = 100 + i * 330 + Math.sin(t * 0.4 + i) * 30; const gr = c.createLinearGradient(0, WL, 0, 900); gr.addColorStop(0, 'rgba(160,220,255,.16)'); gr.addColorStop(1, 'rgba(160,220,255,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(x, WL); c.lineTo(x + 70, WL); c.lineTo(x + 220, 900); c.lineTo(x + 90, 900); c.closePath(); c.fill(); } c.restore();
  // fish silhouettes and bubbles
  [[300, 520, 1], [1640, 640, -1], [380, 760, -1]].forEach(([x, y, d], i) => { const xx = x + Math.sin(t * 0.5 + i) * 60 * d; c.save(); c.translate(xx, y); c.scale(d, 1); c.fillStyle = 'rgba(10,30,60,.45)'; c.beginPath(); c.ellipse(0, 0, 34, 14, 0, 0, 7); c.moveTo(30, 0); c.lineTo(54, -14); c.lineTo(54, 14); c.fill(); c.restore(); });
  for (let i = 0; i < 18; i++) { const y = 1050 - ((t * (30 + hash(i) * 30) + hash(i * 3) * 700) % 760), x = 620 + hash(i * 7) * 700 + Math.sin(t + i) * 8; c.strokeStyle = 'rgba(200,240,255,.45)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 3 + hash(i * 9) * 5, 0, 7); c.stroke(); }
  // underwater body (angular facets)
  const sub = [[690, WL], [1235, WL], [1340, 420], [1430, 570], [1405, 720], [1300, 870], [1170, 990], [960, 1040], [750, 995], [610, 870], [520, 705], [550, 520], [620, 400]];
  const path = (pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  path(sub); g = c.createLinearGradient(0, WL, 0, 1040); g.addColorStop(0, '#9fdcf0'); g.addColorStop(0.5, '#4f9cc8'); g.addColorStop(1, '#25507c'); c.fillStyle = g; c.fill();
  c.save(); path(sub); c.clip();
  [[[960, WL], [1340, 420], [1100, 600]], [[620, 400], [960, WL], [820, 560]], [[550, 520], [820, 560], [700, 760]], [[1430, 570], [1100, 600], [1300, 870]], [[960, 1040], [1170, 990], [1050, 860]]].forEach((tri, i) => { path(tri); c.fillStyle = i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(0,30,70,.16)'; c.fill(); });
  // layer bands
  const k2 = clamp(o.k2), k3 = clamp(o.k3);
  if (k2 > 0) { c.fillStyle = `rgba(20,50,110,${0.25 * k2})`; c.fillRect(400, 330, 1200, 470); }
  if (k3 > 0) { const dg = c.createLinearGradient(0, 800, 0, 1040); dg.addColorStop(0, `rgba(40,12,60,${0.75 * k3})`); dg.addColorStop(1, `rgba(12,4,20,${0.95 * k3})`); c.fillStyle = dg; c.fillRect(400, 800, 1200, 300); }
  c.restore();
  path(sub); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  c.save(); c.setLineDash([18, 14]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4;
  if (k2 > 0) { c.globalAlpha = k2; c.beginPath(); c.moveTo(620, 330); c.lineTo(1290, 330); c.stroke(); }
  if (k3 > 0) { c.globalAlpha = k3; c.beginPath(); c.moveTo(560, 800); c.lineTo(1370, 800); c.stroke(); }
  c.restore();
  // tip
  const tip = [[690, WL], [760, 214], [840, 160], [905, 104], [985, 150], [1060, 118], [1150, 212], [1235, WL]];
  path(tip); g = c.createLinearGradient(0, 100, 0, WL); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfeaf4'); c.fillStyle = g; c.fill();
  c.save(); path(tip); c.clip(); [[[905, 104], [985, 150], [940, WL]], [[1060, 118], [1150, 212], [1080, WL]], [[760, 214], [840, 160], [800, WL]]].forEach(tri => { path(tri); c.fillStyle = 'rgba(120,180,210,.35)'; c.fill(); }); c.restore();
  path(tip); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  // waterline + foam
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 6; c.beginPath(); for (let x = -400; x <= W + 400; x += 20) { const y = WL + Math.sin(x * 0.03 + t * 2) * 4; x === -400 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  // icons on the tip (the internet you use)
  const k1 = clamp(o.k1);
  if (k1 > 0) { [[810, 60, 0], [960, 30, 0.15], [1110, 60, 0.3]].forEach(([x, y, d], i) => { const p = pop(clamp((o.ik - d) / 0.4)); if (p <= 0) return; c.save(); c.translate(x, y + Math.sin(t * 2 + i) * 5); c.scale(p, p);
    rr(c, -44, -36, 88, 72, 16); fillStroke(c, ['#ffffff', '#e04a3a', '#3fae5e'][i], INK, 4);
    if (i === 0) { c.lineWidth = 7; c.strokeStyle = '#3a6fd5'; c.beginPath(); c.arc(-6, -6, 16, 0, 7); c.stroke(); c.beginPath(); c.moveTo(6, 6); c.lineTo(22, 22); c.stroke(); }
    else if (i === 1) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-12, -18); c.lineTo(20, 0); c.lineTo(-12, 18); c.closePath(); c.fill(); }
    else { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(-34, -4, -16, -30, 0, -12); c.bezierCurveTo(16, -30, 34, -4, 0, 20); c.fill(); }
    c.restore(); }); }
  // the hoodie hacker at the bottom
  if (k3 > 0) { c.save(); c.globalAlpha = k3; c.translate(960, 985); const sp = o.fast || 0;
    glowSpot(c, 0, -40, 200, 'rgba(90,255,150,.35)');
    c.beginPath(); c.moveTo(-90, 40); c.quadraticCurveTo(-86, -60, 0, -66); c.quadraticCurveTo(86, -60, 90, 40); c.closePath(); fillStroke(c, '#22262f', '#05070b', 4);
    c.beginPath(); c.ellipse(0, -100, 48, 54, 0, 0, 7); fillStroke(c, '#2a2f3c', '#05070b', 4); c.beginPath(); c.ellipse(4, -94, 30, 34, 0, 0, 7); c.fillStyle = '#0a0c10'; c.fill();
    c.fillStyle = 'rgba(120,255,170,.9)'; [-10, 14].forEach(x => { c.beginPath(); c.ellipse(x, -98, 4, 2.5, 0, 0, 7); c.fill(); });
    rr(c, -70, -6, 140, 12, 3); fillStroke(c, '#7d8590', INK, 2.5); c.beginPath(); c.moveTo(-62, -6); c.lineTo(-48, -76); c.lineTo(48, -76); c.lineTo(62, -6); c.closePath(); fillStroke(c, '#9aa1a8', INK, 3);
    c.fillStyle = '#e8eef2'; c.beginPath(); c.arc(0, -44, 10, 0, 7); c.fill();
    [-1, 1].forEach(sd => { const j = Math.sin(t * (sp ? 34 : 10) + sd) * (sp ? 7 : 3); c.beginPath(); c.arc(sd * 44 + j, -12, 12, 0, 7); fillStroke(c, '#22262f', '#05070b', 3); });
    if (sp) for (let i = 0; i < 10; i++) { const ph = (t * 1.4 + hash(i)) % 1, x = (hash(i * 3) - .5) * 220, y = -80 - ph * 160; c.globalAlpha = k3 * (1 - ph); T(c, hash(i + Math.floor(t * 8)) > .5 ? '1' : '0', x, y, '28px "Lilita One"', '#7dffb0'); }
    c.restore(); }
  // hitmen + horror icons
  const hk = clamp(o.kh), rk = clamp(o.kr);
  if (hk > 0) { c.save(); c.translate(1210, 900); c.scale(pop(hk), pop(hk)); c.strokeStyle = '#ff4a3a'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 40, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 14, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-58, 0); c.lineTo(-22, 0); c.moveTo(22, 0); c.lineTo(58, 0); c.moveTo(0, -58); c.lineTo(0, -22); c.moveTo(0, 22); c.lineTo(0, 58); c.stroke(); c.restore(); }
  if (rk > 0) { c.save(); c.translate(720, 900); c.scale(pop(rk), pop(rk)); c.beginPath(); c.arc(0, -8, 38, 0, 7); c.rect(-22, 18, 44, 26); fillStroke(c, '#efe6d2', INK, 4); c.fillStyle = INK; [-14, 14].forEach(x => { c.beginPath(); c.ellipse(x, -6, 10, 12, 0, 0, 7); c.fill(); }); c.beginPath(); c.moveTo(0, 8); c.lineTo(-6, 18); c.lineTo(6, 18); c.fill(); [-12, 0, 12].forEach(x => c.fillRect(x - 1.5, 24, 3, 20)); c.restore(); }
}
const iceLabels = (c, o) => {
  const lab = (s, x, y, k, ax, ay, col) => { if (k <= 0) return; c.save(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.globalAlpha = clamp(k / 0.3); c.beginPath(); c.moveTo(x, y); c.lineTo(ax, ay); c.stroke(); c.beginPath(); c.arc(ax, ay, 8, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore(); tag(c, s, x, y, k, { bg: col, color: col === '#fbf7ea' ? INK : '#fff', size: 46 }); };
  lab('THE INTERNET YOU USE', 330, 250, o.k1, 740, 255, '#fbf7ea');
  lab('DEEP WEB', 1650, 560, o.k2, 1380, 560, '#2b5fae');
  lab('DARK WEB', 330, 930, o.k3, 650, 900, '#6a2d8a');
};

// ---- deep web: a mountain of boring logged-in stuff ----
function paperPile(c, t, s) {
  const cv = cached('ch1pile', 1800, 520, (g) => { const r = rng(77); for (let i = 0; i < 260; i++) { const x = 900 + (r() - .5) * 1700 * (1 - i / 340), y = 520 - r() * 440 * (1 - Math.abs(x - 900) / 1000) - 20;
    g.save(); g.translate(x, y); g.rotate((r() - .5) * 0.8); const kind = r(); const w = 80 + r() * 60, h = kind < .5 ? w * 1.3 : w * 0.66;
    g.fillStyle = kind < .35 ? '#fbf7ec' : kind < .55 ? '#f3e6c8' : kind < .75 ? ['#e8c25a', '#8fb7d9', '#e89a8a', '#a7d0a0'][Math.floor(r() * 4)] : '#dfe6ee';
    g.strokeStyle = INK; g.lineWidth = 3; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h);
    g.fillStyle = 'rgba(60,70,90,.35)'; for (let l = 0; l < 4; l++) g.fillRect(-w / 2 + 10, -h / 2 + 12 + l * 12, w * (0.4 + r() * 0.4), 4); g.restore(); } });
  c.save(); c.translate(960, 850); c.scale(1, s); c.drawImage(cv, -900, -520); c.restore();
}
function boringCard(c, x, y, w, h, k, title, headCol, rows, o = {}) {
  if (k <= 0) return; const p = pop(clamp(k / 0.4)); c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(o.rot || 0); c.scale(p, p); c.translate(-w / 2, -h / 2);
  c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, 8, 10, w, h, 14); c.fill(); rr(c, 0, 0, w, h, 14); fillStroke(c, '#fbfcfd', INK, 4);
  c.save(); rr(c, 0, 0, w, 70, 14); c.clip(); c.fillStyle = headCol; c.fillRect(0, 0, w, 70); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 70); c.lineTo(w, 70); c.stroke();
  T(c, title, 26, 37, '800 32px "Nunito"', '#fff', 'left');
  rows.forEach((r, i) => { const yy = 112 + i * 56; c.fillStyle = i % 2 ? '#f1f4f7' : '#fff'; c.fillRect(4, yy - 26, w - 8, 52); T(c, r[0], 26, yy, '700 27px "Nunito"', '#2b2f36', 'left'); if (r[1]) T(c, r[1], w - 24, yy, '800 27px "Nunito"', r[2] || '#6b7480', 'right'); });
  // log-in padlock badge
  const lk = clamp((k - 0.5) / 0.3); if (lk > 0) { c.save(); c.translate(w - 96, h - 36); c.scale(pop(lk), pop(lk)); rr(c, -74, -24, 148, 48, 24); fillStroke(c, '#26211f', INK, 3); c.strokeStyle = YEL; c.lineWidth = 4; c.beginPath(); c.arc(-44, -6, 8, Math.PI, 0); c.stroke(); rr(c, -55, -6, 22, 18, 3); c.fillStyle = YEL; c.fill(); T(c, 'LOG IN', 16, 2, '800 22px "Nunito"', '#fff'); c.restore(); }
  c.restore();
}
function searchBar(c, x, y, k, crossK) {
  if (k <= 0) return; const p = pop(clamp(k / 0.4)); c.save(); c.translate(x, y); c.scale(p, p);
  c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -330, -40, 680, 92, 46); c.fill(); rr(c, -340, -46, 680, 92, 46); fillStroke(c, '#fff', INK, 4);
  c.lineWidth = 7; c.strokeStyle = '#3a6fd5'; c.beginPath(); c.arc(-280, -6, 18, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-267, 7); c.lineTo(-250, 24); c.stroke();
  T(c, 'Search the web', -220, 2, '700 34px "Nunito"', '#8a929c', 'left');
  if (crossK > 0) { c.save(); c.globalAlpha = clamp(crossK / 0.2); T(c, 'NO RESULTS', 200, 2, '800 30px "Nunito"', RED); c.restore(); }
  c.restore();
}

// ---- the whole internet as tiny web pages ----
const webGrid = () => cached('ch1web', 2300, 1400, (g) => { g.fillStyle = '#1c2436'; g.fillRect(0, 0, 2300, 1400); const r = rng(9), cols = ['#3a7bd5', '#e04a3a', '#3fae5e', '#f2a13a', '#7fc0e8', '#e85a9a', '#f4c542', '#9aa6b8'];
  for (let y = 10; y < 1390; y += 25) for (let x = 10; x < 2290; x += 31) { g.fillStyle = '#eef2f6'; g.fillRect(x, y, 27, 21); g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y, 27, 6); g.fillStyle = 'rgba(80,90,110,.5)'; g.fillRect(x + 3, y + 10, 8 + r() * 14, 2.5); g.fillRect(x + 3, y + 15, 6 + r() * 16, 2.5); } });
const CLX = 1530, CLY = 735;   // the dark web cluster (world)
function tinyWeb(c, t, L, o) {
  c.drawImage(webGrid(), -190, -160);
  c.fillStyle = 'rgba(10,14,30,.18)'; c.fillRect(-400, -400, W + 800, H + 800);
  // the dark web cluster: a few dark purple tiles
  [[0, 0], [31, 0], [0, 25], [31, 25], [62, 25]].forEach(([dx, dy]) => { c.fillStyle = '#2a1640'; c.fillRect(CLX + dx - 46, CLY + dy - 24, 27, 21); c.fillStyle = '#9a5ac8'; c.fillRect(CLX + dx - 46, CLY + dy - 24, 27, 6); });
  glowSpot(c, CLX - 1, CLY + 3, 90, 'rgba(170,90,255,.55)', 0.6 + Math.sin(t * 3) * 0.2);
  const rk = clamp(o.ring); if (rk > 0) { c.save(); c.strokeStyle = YEL; c.lineWidth = 7; c.beginPath(); c.arc(CLX - 1, CLY + 3, lerp(260, 72, easeOut(rk)), 0, 7); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore(); }
}
function torWindow(c, t, k) {
  if (k <= 0) return; const p = pop(clamp(k / 0.45)); c.save(); c.translate(600, 560); c.scale(p, p); c.rotate(-0.02);
  const w = 720, h = 500; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -w / 2 + 12, -h / 2 + 14, w, h, 16); c.fill(); rr(c, -w / 2, -h / 2, w, h, 16); fillStroke(c, '#f4f2f8', INK, 5);
  c.save(); rr(c, -w / 2, -h / 2, w, 120, 16); c.clip(); c.fillStyle = '#3b2457'; c.fillRect(-w / 2, -h / 2, w, 120); c.restore();
  [['#e06a5a', 0], ['#e8c25a', 1], ['#6ab06a', 2]].forEach(([cc, i]) => { c.beginPath(); c.arc(-w / 2 + 34 + i * 30, -h / 2 + 30, 9, 0, 7); fillStroke(c, cc, INK, 2); });
  rr(c, -w / 2 + 130, -h / 2 + 12, 230, 38, 8); fillStroke(c, '#5a3f7a', INK, 2); onion(c, -w / 2 + 156, -h / 2 + 32, 0.2); T(c, 'Tor Browser', -w / 2 + 178, -h / 2 + 32, '800 22px "Nunito"', '#fff', 'left');
  rr(c, -w / 2 + 24, -h / 2 + 66, w - 48, 40, 20); fillStroke(c, '#fff', INK, 2.5);
  onion(c, 0, 50, 1.25, Math.sin(t * 1.5) * 0.05); T(c, 'TOR', 0, 190, '54px "Lilita One"', '#5a3480');
  c.restore();
}

// ---- city at dusk with a few alleys ----
function cityDusk(c, t) {
  let g = c.createLinearGradient(0, -400, 0, 820); g.addColorStop(0, '#232a5c'); g.addColorStop(0.5, '#a24e7c'); g.addColorStop(0.85, '#f0935a'); g.addColorStop(1, '#ffc06a'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, 1300);
  c.beginPath(); c.arc(1300, 760, 120, 0, 7); c.fillStyle = '#ffd98a'; c.fill(); glowSpot(c, 1300, 760, 420, 'rgba(255,190,110,.55)');
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + hash(i) * 0.5})`; c.beginPath(); c.arc(hash(i * 3) * 2400 - 240, hash(i * 7) * 260 - 100, 1.5 + hash(i) * 1.5, 0, 7); c.fill(); }
  const r = rng(21);
  // far skyline
  let x = -400; while (x < W + 400) { const w = 60 + r() * 90, h = 160 + r() * 260; c.fillStyle = '#6a4a7a'; c.fillRect(x, 820 - h, w, h); if (r() > .7) { c.fillRect(x + w / 2 - 3, 820 - h - 40, 6, 40); } x += w + 4; }
  // mid towers with windows
  x = -380; let i = 0; while (x < W + 400) { const w = 120 + r() * 110, h = 280 + r() * 380, col = ['#3d3460', '#463a6a', '#35305a'][i % 3]; rr(c, x, 860 - h, w, h, 2); fillStroke(c, col, INK, 3);
    if (r() > .5) { c.beginPath(); c.moveTo(x, 860 - h); c.lineTo(x + w / 2, 860 - h - 50); c.lineTo(x + w, 860 - h); c.closePath(); fillStroke(c, shade(col, .8), INK, 3); }
    for (let yy = 860 - h + 24; yy < 830; yy += 34) for (let xx = x + 14; xx < x + w - 20; xx += 26) { const on = hash(xx * 1.3 + yy * 0.7) > .55; c.fillStyle = on ? (hash(xx + yy) > .5 ? '#ffd88a' : '#ffe6b0') : 'rgba(20,20,40,.55)'; c.fillRect(xx, yy, 12, 18); }
    x += w + 10; i++; }
  // near row: blocks with dark gaps (alleys)
  const blocks = [[-380, 340, 360], [20, 300, 300], [380, 360, 390], [800, 300, 330], [1160, 380, 410], [1600, 330, 320], [1990, 300, 360]];
  blocks.forEach(([bx, bw, bh], j) => { const col = ['#2a2440', '#30284a', '#262038'][j % 3]; rr(c, bx, 900 - bh, bw, bh, 2); fillStroke(c, col, INK, 4);
    rr(c, bx - 8, 900 - bh - 14, bw + 16, 18, 2); fillStroke(c, shade(col, 1.3), INK, 3);
    for (let yy = 900 - bh + 30; yy < 840; yy += 56) for (let xx = bx + 24; xx < bx + bw - 40; xx += 62) { const on = hash(xx * 0.9 + yy * 1.1 + j) > .45; rr(c, xx, yy, 34, 36, 2); fillStroke(c, on ? '#ffc96a' : '#1a1630', INK, 2); }
    if (j % 2 === 0) { rr(c, bx + bw / 2 - 70, 900 - bh - 60, 140, 46, 4); fillStroke(c, ['#e0503a', '#3fae9e', '#f2c14a', '#e85a9a'][j % 4], INK, 3); }
  });
  // the alleys: dim gaps with a tiny purple glow at the back
  [[360, 900], [780, 900], [1140, 900], [1580, 900]].forEach(([ax, ay], j) => { c.fillStyle = '#100c1a'; c.fillRect(ax - 8, ay - 160, 36, 160); glowSpot(c, ax + 10, ay - 30, 60, 'rgba(170,90,255,.7)', 0.6 + 0.3 * Math.sin(t * 2 + j)); c.fillStyle = '#b07ae8'; c.fillRect(ax + 6, ay - 52, 8, 6); });
  // street with headlights
  c.fillStyle = '#2a2836'; c.fillRect(-400, 900, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-400, 900); c.lineTo(W + 400, 900); c.stroke();
  c.fillStyle = 'rgba(255,220,150,.55)'; for (let xx = -300; xx < W + 300; xx += 200) c.fillRect(xx, 990, 100, 8);
  for (let k = 0; k < 5; k++) { const cx = ((t * 160 + k * 520) % 2600) - 340, dir = k % 2 ? 1 : -1, X = dir > 0 ? cx : W - cx, y = dir > 0 ? 950 : 1030; rr(c, X - 60, y - 34, 120, 40, 10); fillStroke(c, ['#d44a3a', '#3a6fd5', '#e8c25a', '#3fae5e', '#ddd'][k], INK, 3); glowSpot(c, X + dir * 70, y - 14, 90, 'rgba(255,240,190,.7)'); }
  // streetlamps
  for (let xx = 120; xx < W; xx += 420) { c.fillStyle = '#1a1626'; c.fillRect(xx - 4, 760, 8, 140); c.beginPath(); c.arc(xx, 756, 12, 0, 7); c.fillStyle = '#ffe6a8'; c.fill(); glowSpot(c, xx, 760, 120, 'rgba(255,220,150,.5)'); }
}
// ---- one alley, behind the bins ----
function alley(c, t, L, o) {
  const VX = 980, VY = 470;   // far end of the alley
  let g = c.createLinearGradient(0, -400, 0, 400); g.addColorStop(0, '#2a2f66'); g.addColorStop(1, '#e07a6a'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, 900);
  // far street at the end of the alley
  rr(c, 830, 240, 300, 330, 0); c.fillStyle = '#f2a46a'; c.fill(); c.fillStyle = '#4a3a6a'; c.fillRect(830, 300, 120, 270); c.fillRect(1010, 260, 120, 310); c.fillStyle = '#ffd88a'; for (let i = 0; i < 6; i++) c.fillRect(850 + (i % 2) * 50, 330 + Math.floor(i / 2) * 60, 22, 30);
  c.fillStyle = '#3a3448'; c.fillRect(830, 520, 300, 50);
  const P = (pts, fill, lw = 4) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); fillStroke(c, fill, INK, lw); };
  // ground
  P([[830, 570], [1130, 570], [W + 400, 1500], [-400, 1500]], '#4a4458');
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let i = 1; i < 14; i++) { const y = 570 + Math.pow(i / 14, 2) * 930; c.beginPath(); c.moveTo(lerp(830, -400, (y - 570) / 930), y); c.lineTo(lerp(1130, W + 400, (y - 570) / 930), y); c.stroke(); }
  // walls
  const wallL = [[-400, -400], [830, 240], [830, 570], [-400, 1500]], wallR = [[W + 400, -400], [1130, 240], [1130, 570], [W + 400, 1500]];
  P(wallL, '#8a4a3a'); P(wallR, '#7a4232');
  // bricks: courses converging to the far end
  c.save(); c.beginPath(); wallL.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); wallR.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip();
  c.strokeStyle = 'rgba(30,10,10,.35)'; c.lineWidth = 2;
  for (let j = 0; j <= 24; j++) { const f = j / 24; [[830, -400], [1130, W + 400]].forEach(([fx, ox]) => { c.beginPath(); c.moveTo(ox, lerp(-400, 1500, f)); c.lineTo(fx, lerp(240, 570, f)); c.stroke(); }); }
  c.restore();
  const wy = (x, side, f) => { const fx = side < 0 ? 830 : 1130, ox = side < 0 ? -400 : W + 400, a = (x - ox) / (fx - ox); return lerp(lerp(-400, 1500, f), lerp(240, 570, f), a); };
  // little door on the left wall with the onion sign
  const dx0 = 560, dx1 = 680; P([[dx0, wy(dx0, -1, 0.53)], [dx1, wy(dx1, -1, 0.53)], [dx1, wy(dx1, -1, 0.8)], [dx0, wy(dx0, -1, 0.8)]], '#3a2c3a');
  c.fillStyle = '#d4b45a'; c.beginPath(); c.arc(dx1 - 18, (wy(dx1, -1, 0.53) + wy(dx1, -1, 0.8)) / 2, 6, 0, 7); c.fill();
  const sy = wy(620, -1, 0.47); glowSpot(c, 620, sy, 150, 'rgba(170,90,255,.8)', 0.7 + 0.2 * Math.sin(t * 3)); rr(c, 580, sy - 34, 80, 64, 8); fillStroke(c, '#2a1640', '#b07ae8', 4); onion(c, 620, sy + 2, 0.36);
  // fire escape on the right wall
  c.strokeStyle = '#1e1a22'; c.lineWidth = 6; [0.22, 0.38].forEach(f => { c.beginPath(); c.moveTo(1500, wy(1500, 1, f)); c.lineTo(1260, wy(1260, 1, f)); c.stroke(); for (let x = 1270; x < 1500; x += 30) { c.beginPath(); c.moveTo(x, wy(x, 1, f)); c.lineTo(x, wy(x, 1, f) - 50); c.stroke(); } });
  // lit window on the right
  const wx0 = 1220, wx1 = 1320; P([[wx0, wy(wx0, 1, 0.5)], [wx1, wy(wx1, 1, 0.5)], [wx1, wy(wx1, 1, 0.62)], [wx0, wy(wx0, 1, 0.62)]], '#ffcf7a', 3);
  // puddle with sign reflection
  c.save(); c.beginPath(); c.ellipse(820, 900, 170, 30, 0, 0, 7); c.fillStyle = '#5a5470'; c.fill(); c.clip(); glowSpot(c, 760, 900, 80, 'rgba(170,90,255,.6)'); c.restore();
  // steam from a vent
  for (let i = 0; i < 5; i++) { const ph = (t * 0.35 + i / 5) % 1; c.fillStyle = `rgba(230,220,240,${0.22 * (1 - ph)})`; c.beginPath(); c.arc(1180 + Math.sin(ph * 6 + i) * 20, 700 - ph * 300, 30 + ph * 50, 0, 7); c.fill(); }
  rr(c, 1150, 690, 70, 30, 4); fillStroke(c, '#5a5a66', INK, 3);
  // bins: a big dumpster and two wheelie bins
  c.save(); c.translate(1420, 990); rr(c, -230, -220, 460, 220, 8); fillStroke(c, '#2f6a4a', INK, 5); c.fillStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i < 5; i++) c.fillRect(-200 + i * 90, -200, 18, 190);
  c.beginPath(); c.moveTo(-240, -220); c.lineTo(240, -220); c.lineTo(220, -262); c.lineTo(-220, -262); c.closePath(); fillStroke(c, '#25553a', INK, 4); T(c, 'WASTE', 0, -110, '44px "Lilita One"', '#f4e8c0');
  [-170, 170].forEach(x => { c.beginPath(); c.arc(x, 0, 18, 0, 7); fillStroke(c, '#222', INK, 3); }); c.restore();
  [[420, 1010, '#3a5aa0'], [250, 1040, '#5a5a62']].forEach(([x, y, col]) => { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-80, -230); c.lineTo(80, -230); c.lineTo(68, 0); c.lineTo(-68, 0); c.closePath(); fillStroke(c, col, INK, 5); rr(c, -92, -252, 184, 26, 6); fillStroke(c, shade(col, .8), INK, 4); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-50, -200, 14, 170); c.restore(); });
  // the cat on the dumpster
  c.save(); c.translate(1500, 728); const tail = Math.sin(t * 2.2) * 0.4;
  c.save(); c.translate(48, -6); c.rotate(-0.6 + tail); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(40, -20, 30, -70); c.lineWidth = 14; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#3a3a44'; c.stroke(); c.restore();
  c.beginPath(); c.ellipse(10, -26, 58, 34, 0, 0, 7); fillStroke(c, '#3a3a44', INK, 4);
  c.beginPath(); c.arc(-40, -60, 30, 0, 7); fillStroke(c, '#3a3a44', INK, 4);
  [[-62, -82], [-22, -84]].forEach(([x, y], j) => { c.beginPath(); c.moveTo(x - 10, y + 12); c.lineTo(x + (j ? 4 : -4), y - 12); c.lineTo(x + 12, y + 10); c.closePath(); fillStroke(c, '#3a3a44', INK, 3); });
  const bl = (t % 3.7) < 0.15; c.fillStyle = '#e8d24a'; [-52, -30].forEach(x => { c.beginPath(); c.ellipse(x, -62, 6, bl ? 1 : 7, 0, 0, 7); c.fill(); c.fillStyle = INK; c.fillRect(x - 1.2, -66, 2.4, bl ? 0 : 8); c.fillStyle = '#e8d24a'; });
  c.restore();
}

// ---- classroom ----
const KX = [760, 1000, 1240, 1480];
function schoolDesk(c, x, top = 760) { c.save(); rr(c, x - 92, top, 184, 20, 4); fillStroke(c, '#c9925a', INK, 3.5); rr(c, x - 80, top + 20, 160, 62, 3); fillStroke(c, '#5a7a9a', INK, 3); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x - 80, top + 20, 160, 10);
  [[-72, 0], [60, 0]].forEach(([dx]) => { rr(c, x + dx, top + 82, 12, FLOOR - top - 82, 2); fillStroke(c, '#8a94a0', INK, 2.5); }); c.restore(); }
function classroom(c, t, o = {}) {
  room(c, t, { wall: '#f1dc9c', wall2: '#8fbf9e', wainscot: 640, floor: '#b98a5a', items: (cc) => {
    // chalkboard
    rr(cc, 110, 250, 640, 340, 6); fillStroke(cc, '#8a6a3c', INK, 4); rr(cc, 126, 266, 608, 308, 3); fillStroke(cc, '#2f5a46', INK, 3);
    cc.fillStyle = 'rgba(255,255,255,.06)'; cc.fillRect(150, 290, 300, 80);
    const wk = clamp(o.write ?? 1), words = ['Spelling:', 'cat  dog  fish', 'tree  boat'], tot = words.join('').length; let n = Math.floor(wk * tot);
    words.forEach((w, i) => { const s = w.slice(0, Math.max(0, n)); n -= w.length; T(cc, s, 170, 320 + i * 74, '700 58px "Caveat"', '#f2f0e6', 'left'); });
    rr(cc, 120, 586, 620, 16, 3); fillStroke(cc, '#8a6a3c', INK, 3); cc.fillStyle = '#fff'; cc.fillRect(300, 578, 30, 9); cc.fillStyle = '#f6c'; cc.fillRect(350, 578, 26, 9);
    // alphabet banner
    'ABCDEFGHIJ'.split('').forEach((ch, i) => { const x = 840 + i * 86, y = 70 + Math.sin(i * 0.9) * 4; rr(cc, x, y, 68, 72, 6); fillStroke(cc, ['#e85a5a', '#3a7bd5', '#3fae5e', '#f2a13a', '#9a5ac8'][i % 5], INK, 3); T(cc, ch, x + 34, y + 38, '50px "Lilita One"', '#fff'); });
    windowFrame(cc, 1150, 210, 220, 260, t, { trees: true, sky0: '#8fd0f0', sky1: '#e8f4e0' });
    frameArt(cc, 880, 250, 170, 120, 'land'); wallClock(cc, 1530, 260, 56, t, 10);
    // kids' paintings
    [[1650, 200, '#f6d06a'], [1760, 250, '#a6d8f0']].forEach(([x, y, col], i) => { cc.save(); cc.translate(x, y); cc.rotate(i ? 0.05 : -0.04); rr(cc, -50, -60, 100, 120, 3); fillStroke(cc, '#fff', INK, 3); cc.fillStyle = col; cc.fillRect(-42, -52, 84, 70); cc.beginPath(); cc.arc(-10, 30, 14, 0, 7); fillStroke(cc, '#e85a5a', INK, 2); cc.fillStyle = '#3fae5e'; cc.fillRect(-40, 10, 80, 8); cc.restore(); });
    bookshelf(cc, 1640, 430, 220, 210, 6);
  } });
}
// envelope chain state through the pass (beat 15): who holds what
function classKids(c, t, cue, o = {}) {
  const kids = [KID1, KID2, KID3, KID4];
  // flights: [from kid, to kid, start time]
  const fl = o.flights || [], holder = (tt) => { let h = o.startHolder ?? 0; fl.forEach(([a, b, s]) => { if (tt >= s + 0.7) h = b; }); return h; };
  const h = holder(t);
  kids.forEach((K, i) => {
    const x = KX[i], look = o.look ? o.look(i, t) : -1, passing = fl.some(([a, b, s]) => (a === i && t > s - 0.3 && t < s + 0.5) || (b === i && t > s + 0.4 && t < s + 1.0));
    const holding = h === i && (o.showEnv || i === 0 && o.note);
    const id = idle(t, i * 3);
    let arms = holding || passing ? [id.arms[0], 1.25] : id.arms;
    if (o.writeKid === i && t < o.writeUntil) arms = [id.arms[0], 1.1 + Math.sin(t * 14) * 0.12];
    const mood = o.mood ? o.mood(i, t) : 'neutral';
    drawChar(c, { ...K, x, y: FLOOR, face: look, arms, mood, hold: i === 0 && o.note && h === 0 ? noteHold : null }, t);
  });
  kids.forEach((K, i) => schoolDesk(c, KX[i]));
}
const handPos = (i) => [KX[i] - 52, 742];

// ---- desk top for the nesting envelopes ----
function deskTop(c, t) {
  c.fillStyle = '#b7834e'; c.fillRect(-400, -400, W + 800, H + 800);
  for (let i = 0; i < 16; i++) { const y = -100 + i * 90; c.fillStyle = i % 2 ? 'rgba(90,50,20,.10)' : 'rgba(255,230,190,.07)'; c.fillRect(-400, y, W + 800, 90); c.strokeStyle = 'rgba(60,30,10,.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke();
    c.strokeStyle = 'rgba(60,30,10,.12)'; c.beginPath(); for (let x = -400; x < W + 400; x += 40) c.lineTo(x, y + 45 + Math.sin(x * 0.01 + i) * 14); c.stroke(); }
  // pencil, ruler, rubber, crayons, exercise book
  c.save(); c.translate(260, 860); c.rotate(-0.35); rr(c, -160, -14, 300, 28, 4); fillStroke(c, '#f2c14a', INK, 3); c.beginPath(); c.moveTo(140, -14); c.lineTo(190, 0); c.lineTo(140, 14); c.closePath(); fillStroke(c, '#f0d6a8', INK, 3); rr(c, -186, -14, 30, 28, 4); fillStroke(c, '#e89aa0', INK, 3); c.restore();
  c.save(); c.translate(1600, 180); c.rotate(0.2); rr(c, -240, -30, 480, 60, 4); fillStroke(c, '#e8d890', INK, 3); for (let i = 0; i < 24; i++) { c.fillStyle = INK; c.fillRect(-226 + i * 19, -30, 2, i % 5 ? 16 : 26); } c.restore();
  c.save(); c.translate(1660, 860); c.rotate(-0.1); rr(c, -200, -150, 400, 300, 8); fillStroke(c, '#3a7bd5', INK, 4); rr(c, -120, -60, 240, 80, 6); fillStroke(c, '#fff', INK, 3); T(c, 'MATHS', 0, -20, '44px "Lilita One"', '#3a7bd5'); c.restore();
  ['#e04a3a', '#3fae5e', '#f2a13a'].forEach((col, i) => { c.save(); c.translate(240 + i * 46, 240 + i * 10); c.rotate(0.9); rr(c, -70, -12, 140, 24, 6); fillStroke(c, col, INK, 3); c.restore(); });
  c.save(); c.translate(400, 420); c.rotate(0.15); rr(c, -50, -28, 100, 56, 10); fillStroke(c, '#f6a6c0', INK, 3); c.restore();
}
// the nested envelopes picture: kN = 0..1 progress of each step (note, env1, env2, env3); cx, cy centre; s scale
const ENV_LABELS = ['FRIEND AT THE BACK', 'KID BY THE WINDOW', 'KID NEXT TO YOU'];
function nestStack(c, t, cx, cy, s, ks, o = {}) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  // each inner envelope pokes 80 px out of the top of the next one, with its label on that visible strip
  const sc = [1.35, 1.7, 2.05], ys = [-62, 44, 150], cols = ['#f3e6c8', '#e8f0f8', '#f8e0e4'];
  if (ks[0] > 0) { const k0 = easeOut(clamp(ks[0] / 0.6)); c.save(); c.translate(0, lerp(-560, -170, k0)); c.rotate(-0.04); rr(c, -80, -70, 160, 140, 4); fillStroke(c, '#fbf7ec', INK, 4);
    c.strokeStyle = 'rgba(80,130,210,.4)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-70, -36 + i * 26); c.lineTo(70, -36 + i * 26); c.stroke(); } T(c, 'Hi! :)', 0, -32, '700 52px "Caveat"', '#c7342a'); c.restore(); }
  for (let i = 0; i < 3; i++) { const k = ks[i + 1]; if (k <= 0) continue; const e = easeOut(clamp(k / 0.6)), y = lerp(ys[i] + 620, ys[i], e), top = y - 75 * sc[i];
    envelope(c, 0, y, sc[i], { open: 0.5, color: cols[i] });
    c.save(); c.globalAlpha = clamp((k - 0.3) / 0.3); T(c, ENV_LABELS[i], 0, top + 42, `700 ${i ? 46 : 40}px "Caveat"`, '#2a3a7a'); c.restore();
  }
  if (o.glow) { c.save(); c.globalAlpha = clamp(o.glow); c.strokeStyle = '#c89aff'; c.lineWidth = 9; [0, 1, 2].forEach(i => { rr(c, -120 * sc[i] - 8, ys[i] - 75 * sc[i] - 8, 240 * sc[i] + 16, 150 * sc[i] + 16, 14); c.stroke(); }); c.restore(); }
  c.restore();
}

// ---- Naval Research Laboratory ----
function nrlOutside(c, t) {
  let g = c.createLinearGradient(0, -400, 0, FLOOR); g.addColorStop(0, '#6fb0e0'); g.addColorStop(1, '#e6f0f0'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  [[300, 120], [1500, 90], [900, 60]].forEach(([x, y], i) => { const xx = x + ((t * 10 + i * 100) % 400) - 200; cloud(c, xx, y, 0.85); });
  // river and a grey warship far behind
  c.fillStyle = '#5a8ab0'; c.fillRect(-400, 560, W + 800, 120); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; for (let i = 0; i < 10; i++) { const x = (i * 260 + t * 20) % 2400 - 300; c.beginPath(); c.moveTo(x, 600 + (i % 3) * 22); c.lineTo(x + 70, 600 + (i % 3) * 22); c.stroke(); }
  c.save(); c.translate(1640, 590); c.beginPath(); c.moveTo(-200, 0); c.lineTo(200, 0); c.lineTo(170, 30); c.lineTo(-180, 30); c.closePath(); fillStroke(c, '#7a8794', INK, 3); rr(c, -60, -50, 120, 50, 3); fillStroke(c, '#8a96a2', INK, 3); rr(c, -20, -90, 40, 40, 3); fillStroke(c, '#8a96a2', INK, 3); c.fillStyle = INK; c.fillRect(-2, -130, 4, 40); c.restore();
  // lawn
  c.fillStyle = '#6aa05a'; c.fillRect(-400, 680, W + 800, 200);
  // building
  const bx = 220, bw = 1300, by = 230; rr(c, bx, by, bw, FLOOR - by, 3); fillStroke(c, '#d9cdb4', INK, 5);
  c.fillStyle = 'rgba(0,0,0,.08)'; for (let y = by + 20; y < FLOOR; y += 28) c.fillRect(bx, y, bw, 2);
  rr(c, bx - 16, by - 24, bw + 32, 34, 3); fillStroke(c, '#bfb196', INK, 4);
  for (let r = 0; r < 3; r++) for (let q = 0; q < 12; q++) { if (q >= 5 && q <= 6 && r === 2) continue; const wx = bx + 50 + q * 104, wy = by + 50 + r * 150; rr(c, wx, wy, 64, 96, 3); fillStroke(c, hash(r * 13 + q) > .7 ? '#a6d0e6' : '#6a8aa6', INK, 3); c.strokeStyle = '#e8e2d2'; c.lineWidth = 3; c.beginPath(); c.moveTo(wx + 32, wy); c.lineTo(wx + 32, wy + 96); c.stroke(); }
  // entrance with columns and the sign
  const ex = bx + bw / 2; rr(c, ex - 270, by + 244, 540, 56, 4); fillStroke(c, '#26345a', INK, 4); T(c, 'NAVAL RESEARCH LABORATORY', ex, by + 273, '900 30px "Nunito"', '#f2e6c0');
  c.beginPath(); c.moveTo(ex - 230, by + 330); c.lineTo(ex, by + 300); c.lineTo(ex + 230, by + 330); c.closePath(); fillStroke(c, '#cfc2a6', INK, 4);
  rr(c, ex - 230, by + 330, 460, 18, 2); fillStroke(c, '#cfc2a6', INK, 3);
  [-180, -60, 60, 180].forEach(dx => { rr(c, ex + dx - 16, by + 348, 32, FLOOR - by - 360, 3); fillStroke(c, '#eee6d4', INK, 3); });
  rr(c, ex - 70, FLOOR - 200, 140, 200, 3); fillStroke(c, '#3a4a5a', INK, 4); c.strokeStyle = INK; c.beginPath(); c.moveTo(ex, FLOOR - 200); c.lineTo(ex, FLOOR); c.stroke();
  // anchor emblem
  c.save(); c.translate(ex, by + 170); c.beginPath(); c.arc(0, 0, 54, 0, 7); fillStroke(c, '#26345a', INK, 4); c.strokeStyle = '#e8c25a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 30); c.moveTo(-16, -18); c.lineTo(16, -18); c.moveTo(-28, 10); c.quadraticCurveTo(-20, 34, 0, 34); c.quadraticCurveTo(20, 34, 28, 10); c.stroke(); c.beginPath(); c.arc(0, -36, 7, 0, 7); c.stroke(); c.restore();
  flag(c, 1640, 300, 'us');
  // path, shrubs
  c.fillStyle = '#cfc6b2'; c.fillRect(-400, FLOOR, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.15)'; for (let x = -400; x < W + 400; x += 90) { c.beginPath(); c.moveTo(x, FLOOR); c.lineTo(x - 40, H + 300); c.stroke(); }
  [260, 520, 1220, 1480].forEach((x, i) => { c.beginPath(); c.ellipse(x, FLOOR - 30, 80, 46, 0, 0, 7); fillStroke(c, i % 2 ? '#4f8a4a' : '#5a9a50', INK, 3); });
}
function crtSide(c, x, top, t, face = -1) { // chunky 1990s monitor seen from the side, screen facing `face`
  c.save(); c.translate(x, top); c.scale(face < 0 ? 1 : -1, 1);
  rr(c, -60, -150, 140, 150, 10); fillStroke(c, '#d8d0b8', INK, 4); c.beginPath(); c.moveTo(80, -130); c.lineTo(140, -100); c.lineTo(140, -40); c.lineTo(80, -20); c.closePath(); fillStroke(c, '#cfc6ac', INK, 4);
  rr(c, -70, -146, 16, 140, 4); fillStroke(c, '#bfb69c', INK, 3); glowSpot(c, -90, -80, 140, 'rgba(120,255,170,.25)');
  rr(c, -40, -12, 150, 14, 3); fillStroke(c, '#cfc6ac', INK, 3); c.restore();
}
function crtFront(c, x, y, t, scr) { rr(c, x - 110, y - 90, 220, 180, 16); fillStroke(c, '#ddd5bd', INK, 4); rr(c, x - 88, y - 70, 176, 128, 14); fillStroke(c, '#10261c', INK, 3);
  c.save(); rr(c, x - 88, y - 70, 176, 128, 14); c.clip(); scr(x - 88, y - 70, 176, 128); c.restore(); rr(c, x - 60, y + 90, 120, 22, 4); fillStroke(c, '#cfc6ac', INK, 3); c.fillStyle = '#3fae5e'; c.fillRect(x + 70, y + 70, 8, 6); }
function nrlLab(c, t, L, o) {
  room(c, t, { wall: '#c9d6c8', wall2: '#8fa494', wainscot: 650, floor: '#7a7468', tiles: true, lamps: [[640, 60], [1280, 60]], items: (cc) => {
    // whiteboard with a route diagram drawn on cue
    rr(cc, 560, 150, 760, 380, 6); fillStroke(cc, '#f6f8f6', INK, 4); rr(cc, 556, 528, 768, 14, 3); fillStroke(cc, '#b8bcc0', INK, 3);
    const dk = clamp(o.diagram); const nodes = [[640, 400], [800, 260], [960, 400], [1120, 260], [1240, 400]];
    nodes.forEach(([x, y], i) => { const a = clamp(dk * 5 - i); if (a <= 0) return; cc.save(); cc.globalAlpha = a; if (i > 0) { cc.strokeStyle = '#3a6fd5'; cc.lineWidth = 5; cc.beginPath(); cc.moveTo(nodes[i - 1][0], nodes[i - 1][1]); cc.lineTo(x, y); cc.stroke(); }
      if (i === 0 || i === 4) { rr(cc, x - 40, y - 28, 80, 56, 6); fillStroke(cc, '#fff', '#3a6fd5', 5); T(cc, i ? '?' : 'YOU', x, y + 2, '30px "Lilita One"', '#3a6fd5'); } else { cc.beginPath(); cc.arc(x, y, 30, 0, 7); fillStroke(cc, '#fff', '#c7342a', 5); } cc.restore(); });
    serverRack(cc, 140, 640, 200, 420, t, 3); cabinet(cc, 1480, 640, 120, 250);
    frameArt(cc, 1680, 230, 150, 110, 'seal'); wallClock(cc, 420, 220, 50, t, 3);
    // a floppy disk poster
    rr(cc, 1460, 190, 150, 170, 4); fillStroke(cc, '#2a3a6a', INK, 3); rr(cc, 1490, 200, 90, 50, 2); fillStroke(cc, '#c8ccd2', INK, 2); rr(cc, 1480, 290, 110, 60, 3); fillStroke(cc, '#f2efe6', INK, 2);
  } });
}

// ---- stadium ----
const SEAT_ROWS = 9, SEAT_COLS = 44;
const seatPos = (r, q) => [80 + q * 40.5 + (r % 2) * 10, 360 + r * 52];
function stadium(c, t, L, o) {
  let g = c.createLinearGradient(0, -400, 0, 360); g.addColorStop(0, '#1e2a5a'); g.addColorStop(1, '#5a6aa8'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, 800);
  for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(hash(i * 5) * 2400 - 240, hash(i * 9) * 300 - 200, 1.6, 0, 7); c.fill(); }
  // floodlight towers
  [[60, 100], [1860, 100]].forEach(([x, y]) => { c.fillStyle = '#2a2f3a'; c.fillRect(x - 8, y, 16, 300); rr(c, x - 70, y - 70, 140, 70, 4); fillStroke(c, '#3a3f4a', INK, 3); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x - 50 + (i % 3) * 50, y - 52 + Math.floor(i / 3) * 34, 12, 0, 7); c.fillStyle = '#fff8d8'; c.fill(); } glowSpot(c, x, y - 35, 300, 'rgba(255,250,210,.4)'); });
  // scoreboard
  rr(c, 660, 30, 600, 230, 8); fillStroke(c, '#1a1d24', INK, 5); rr(c, 680, 50, 560, 190, 4); c.fillStyle = '#0b0f14'; c.fill();
  T(c, 'TOR USERS TODAY', 960, 92, '40px "Lilita One"', '#ffcf5a');
  const n = Math.round(o.count || 0); const s = n === 1 ? '1' : n.toLocaleString('en-GB'); T(c, s, 960, 172, '84px "Lilita One"', n === 1 ? '#ff6a5a' : '#7dffb0');
  [700, 1220].forEach(x => { c.fillStyle = '#2a2f3a'; c.fillRect(x - 10, 260, 20, 100); });
  // stands
  c.fillStyle = '#39404e'; c.fillRect(-400, 330, W + 800, 520); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-400, 330); c.lineTo(W + 400, 330); c.stroke();
  const fill = o.fill || 0;
  for (let r = 0; r < SEAT_ROWS; r++) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-400, 360 + r * 52 + 34, W + 800, 18);
    for (let q = 0; q < SEAT_COLS; q++) { const [x, y] = seatPos(r, q); const col = ((q >> 2) + r) % 2 ? '#c7342a' : '#2b5fae'; rr(c, x - 15, y + 6, 30, 26, 5); fillStroke(c, col, INK, 2);
      // a fan arriving: each seat has its own arrival moment
      const arr = hash(r * 97 + q * 13), a = clamp((fill - arr) * 6); if (a > 0 && !(r === 4 && q === 22)) fan(c, x, y, r * 50 + q, a, t); } }
  // field
  c.fillStyle = '#3f8f4a'; c.fillRect(-400, 850, W + 800, 500); for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(-400 + i * 240, 850, 120, 500); }
  c.fillStyle = '#e8e2d2'; c.fillRect(-400, 846, W + 800, 10); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 6; c.beginPath(); c.arc(960, 1150, 200, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  rr(c, -400, 812, W + 800, 40, 0); c.fillStyle = '#2a2f3a'; c.fill(); T(c, 'WELCOME  ·  EVERYONE  ·  WELCOME  ·  EVERYONE', 960, 832, '30px "Lilita One"', 'rgba(255,220,120,.6)');
}
function fan(c, x, y, i, a, t) { const cols = ['#e04a3a', '#3a7bd5', '#3fae5e', '#f2a13a', '#9a5ac8', '#e85a9a', '#4a4f5a', '#f4c542']; const hair = ['#2a1c16', '#8a5a32', '#c9a24a', '#15171c', '#b0602a'][i % 5];
  const bob = Math.sin(t * 6 + i) * 3, dy = (1 - a) * 40; c.save(); c.globalAlpha = a; c.translate(x, y - 6 + dy + bob);
  rr(c, -15, -6, 30, 30, 9); fillStroke(c, cols[i % 8], INK, 2); c.beginPath(); c.arc(0, -18, 13, 0, 7); fillStroke(c, '#f6f1e7', INK, 2); c.fillStyle = hair; c.beginPath(); c.arc(0, -22, 13, Math.PI * 1.05, Math.PI * 1.95); c.fill();
  c.fillStyle = INK; c.fillRect(-5, -19, 2.5, 3.5); c.fillRect(3, -19, 2.5, 3.5);
  if (i % 7 === 0) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -2); c.lineTo(-22, -26 - Math.abs(Math.sin(t * 7 + i)) * 8); c.stroke(); }
  c.restore(); }

// ---- Harvard dorm, December 2013 ----
function dorm(c, t, o = {}) {
  room(c, t, { wall: '#c9b48e', wall2: '#8a6a4a', wainscot: 680, floor: '#6a4a34', items: (cc) => {
    // window onto snowy campus
    const wx = 1180, wy = 150, ww = 420, wh = 330; cc.save(); cc.beginPath(); cc.rect(wx, wy, ww, wh); cc.clip(); const g = cc.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#9aaecb'); g.addColorStop(1, '#dfe6ef'); cc.fillStyle = g; cc.fillRect(wx, wy, ww, wh);
    rr(cc, wx + 40, wy + 140, 220, 200, 0); fillStroke(cc, '#9a4a3a', INK, 3); for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { cc.fillStyle = '#f2dc9a'; cc.fillRect(wx + 60 + q * 50, wy + 170 + r * 50, 22, 30); }
    cc.beginPath(); cc.moveTo(wx + 130, wy + 140); cc.lineTo(wx + 150, wy + 60); cc.lineTo(wx + 170, wy + 140); cc.closePath(); fillStroke(cc, '#f4f4ee', INK, 3); cc.fillStyle = '#fff'; cc.fillRect(wx + 36, wy + 132, 228, 12);
    rr(cc, wx + 290, wy + 190, 160, 150, 0); fillStroke(cc, '#8a4232', INK, 3); cc.fillStyle = '#fff'; cc.fillRect(wx, wy + 300, ww, 40);
    snow(cc, t, wx, wy, ww, wh, 60, 3); cc.restore();
    cc.lineWidth = 12; cc.strokeStyle = '#efe6d2'; cc.strokeRect(wx, wy, ww, wh); cc.lineWidth = 3; cc.strokeStyle = INK; cc.strokeRect(wx - 6, wy - 6, ww + 12, wh + 12); cc.lineWidth = 7; cc.strokeStyle = '#efe6d2'; cc.beginPath(); cc.moveTo(wx + ww / 2, wy); cc.lineTo(wx + ww / 2, wy + wh); cc.stroke();
    rr(cc, wx - 20, wy + wh + 4, ww + 40, 16, 3); fillStroke(cc, '#efe6d2', INK, 2.5);
    // pennant
    cc.save(); cc.translate(300, 200); cc.beginPath(); cc.moveTo(0, 0); cc.lineTo(300, 50); cc.lineTo(0, 100); cc.closePath(); fillStroke(cc, '#a51c30', INK, 3); T(cc, 'HARVARD', 110, 52, '34px "Lilita One"', '#fff'); cc.restore();
    // wall calendar with the exam circled
    cc.save(); cc.translate(780, 180); rr(cc, 0, 0, 260, 300, 4); fillStroke(cc, '#fbf7ea', INK, 3); rr(cc, 0, 0, 260, 66, 4); fillStroke(cc, '#c7342a', INK, 3); T(cc, 'DECEMBER', 130, 35, '36px "Lilita One"', '#fff');
    for (let i = 0; i < 28; i++) { const q = i % 7, r = Math.floor(i / 7); T(cc, String(i + 1), 26 + q * 35, 96 + r * 50, '800 20px "Nunito"', i === 15 ? '#c7342a' : '#5a5048'); }
    const ck = clamp(o.circle ?? 1); if (ck > 0) { cc.strokeStyle = '#c7342a'; cc.lineWidth = 5; cc.beginPath(); cc.ellipse(26 + 1 * 35, 96 + 2 * 50, 24, 20, 0, 0, Math.PI * 2 * ck); cc.stroke(); }
    T(cc, 'FINAL EXAM', 150, 282, '700 36px "Caveat"', '#c7342a'); cc.restore();
    bookshelf(cc, 100, 380, 220, 260, 9);
  } });
  // bed on the right
  rr(c, 1660, FLOOR - 150, 420, 110, 10); fillStroke(c, '#5a6f86', INK, 4); rr(c, 1680, FLOOR - 190, 120, 50, 18); fillStroke(c, '#efe8dc', INK, 3); rr(c, 1650, FLOOR - 260, 24, 260, 6); fillStroke(c, '#7a5638', INK, 3);
  // wifi router on a shelf
  rr(c, 520, 520, 220, 16, 3); fillStroke(c, '#7a5638', INK, 3);
  rr(c, 560, 470, 140, 50, 8); fillStroke(c, '#2a2e36', INK, 3); [580, 680].forEach(x => { rr(c, x - 4, 420, 8, 52, 3); fillStroke(c, '#2a2e36', INK, 2); }); for (let i = 0; i < 4; i++) { c.fillStyle = Math.sin(t * 8 + i) > 0 ? '#5fe08a' : '#2a5a3a'; c.fillRect(580 + i * 24, 500, 10, 6); }
  const wk = clamp(o.wifi || 0); if (wk > 0) { c.save(); c.strokeStyle = `rgba(255,${200 - 120 * wk},${80 - 40 * wk},${0.5 + 0.5 * wk})`; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const ph = (t * 1.5 + i / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(630, 470, 40 + ph * 120, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); } c.restore(); glowSpot(c, 630, 490, 180, `rgba(255,90,60,${0.45 * wk})`); }
  rr(c, 556, 538, 148, 34, 4); fillStroke(c, '#fbf7ea', INK, 2.5); T(c, 'HARVARD WI-FI', 630, 556, '900 18px "Nunito"', '#a51c30');
}

// ---- FBI / Harvard IT split screen ----
function fbiOffice(c, t) { room(c, t, { wall: '#3a4a66', wall2: '#2a3650', wainscot: 660, floor: '#3a3a44', items: (cc) => { flag(cc, 120, 300, 'us'); frameArt(cc, 420, 220, 170, 130, 'seal'); cabinet(cc, 700, 660, 110, 240); windowFrame(cc, 620, 150, 220, 200, t, { city: true, sky0: '#b8cde0', sky1: '#eef0f2' }); rr(cc, 300, 420, 300, 40, 4); fillStroke(cc, '#d8b65a', INK, 3); T(cc, 'F B I', 450, 441, '900 22px "Nunito"', INK); } }); }
function itOffice(c, t) { room(c, t, { wall: '#d8d0c0', wall2: '#a51c30', wainscot: 660, floor: '#5a4a3a', items: (cc) => { serverRack(cc, 1700, 660, 180, 460, t, 5); serverRack(cc, 1500, 660, 180, 460, t, 8); rr(cc, 1100, 220, 300, 70, 4); fillStroke(cc, '#a51c30', INK, 3); T(cc, 'HARVARD  IT', 1250, 256, '34px "Lilita One"', '#fff'); wallClock(cc, 1180, 400, 46, t, 9); plant(cc, 1080, 660, 0.8); frameArt(cc, 1300, 360, 120, 90, 'land'); } }); }

// ---- exam hall, interrupted ----
function examHall(c, t, L) {
  room(c, t, { wall: '#d6c7a6', wall2: '#9a7a56', wainscot: 640, floor: '#7a5a3e', items: (cc) => {
    [220, 700, 1180].forEach((x, i) => { const y = 140; cc.save(); cc.beginPath(); cc.moveTo(x, y + 340); cc.lineTo(x, y + 90); cc.quadraticCurveTo(x + 120, y - 40, x + 240, y + 90); cc.lineTo(x + 240, y + 340); cc.closePath(); cc.clip(); const g = cc.createLinearGradient(0, y, 0, y + 340); g.addColorStop(0, '#a6b8d2'); g.addColorStop(1, '#e8eef4'); cc.fillStyle = g; cc.fillRect(x, y - 60, 240, 400); snow(cc, t, x, y - 60, 240, 400, 24, i + 5); cc.restore();
      cc.beginPath(); cc.moveTo(x, y + 340); cc.lineTo(x, y + 90); cc.quadraticCurveTo(x + 120, y - 40, x + 240, y + 90); cc.lineTo(x + 240, y + 340); cc.closePath(); cc.lineWidth = 10; cc.strokeStyle = '#efe6d2'; cc.stroke(); cc.lineWidth = 3; cc.strokeStyle = INK; cc.stroke(); });
    wallClock(cc, 1560, 200, 60, t, 9);
    door(cc, 1640, 400, 170, 240, { color: '#6a4a32' }); rr(cc, 1670, 300, 110, 40, 4); fillStroke(cc, '#3fae5e', INK, 3); T(cc, 'EXIT', 1725, 321, '26px "Lilita One"', '#fff');
    // hanging banner
    rr(cc, 560, 40, 800, 70, 6); fillStroke(cc, '#a51c30', INK, 4); T(cc, 'FINAL EXAMS  ·  SILENCE PLEASE', 960, 76, '40px "Lilita One"', '#fff');
  } });
  // rows of empty exam desks (two depths)
  const easel = () => { c.save(); c.translate(820, 0); c.strokeStyle = INK; c.lineWidth = 4; [[-120, 1], [120, -1]].forEach(([dx]) => { rr(c, dx - 8, 420, 16, FLOOR - 400, 4); fillStroke(c, '#8a5a34', INK, 3); });
    c.rotate(-0.02); rr(c, -190, 330, 380, 250, 8); fillStroke(c, '#fbf7ea', INK, 5); T(c, 'EXAM', 0, 400, '84px "Lilita One"', INK); T(c, 'POSTPONED', 0, 500, '70px "Lilita One"', '#c7342a'); c.restore(); };
  [[640, 0.78, 0], [740, 1, 1]].forEach(([top, s, row]) => { if (row === 1) easel(); for (let i = 0; i < 6; i++) { const x = 140 + i * 260 + row * 60; c.save(); c.translate(x, top); c.scale(s, s); rr(c, -80, 0, 160, 16, 3); fillStroke(c, '#a87a4a', INK, 3); rr(c, -70, 16, 10, 110, 2); fillStroke(c, '#5a5a62', INK, 2); rr(c, 60, 16, 10, 110, 2); fillStroke(c, '#5a5a62', INK, 2);
    if ((i + row) % 2) { rr(c, -40, -8, 80, 10, 2); fillStroke(c, '#fbfbf6', INK, 2); } c.restore(); } });
}
function flyingPapers(c, t, L, n = 14) {
  for (let i = 0; i < n; i++) { const sp = 140 + hash(i * 3) * 160, ph = (L * sp / 2200 + hash(i)) % 1, x = -100 + ph * 2200, y = 170 + hash(i * 7) * 260 + Math.sin(L * 2 + i) * 50 - ph * 80, r = L * (1 + hash(i)) * 2 + i;
    c.save(); c.translate(x, y); c.rotate(r); c.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(L * 3 + i))); rr(c, -34, -44, 68, 88, 2); fillStroke(c, '#fbfbf6', INK, 2.5); c.fillStyle = 'rgba(60,70,90,.4)'; for (let l = 0; l < 4; l++) c.fillRect(-24, -30 + l * 16, 48, 4); c.restore(); }
}

// ============ SHOTS ============
export default function ({ add, B, nth, end }) {
  // ---------- chapter card ----------
  add(B(7, 0) - 0.1, 'ch1 card', (c, t, k, L) => chapterCard(c, t, L, 'ONE', 'What even is the dark web?', (cc) => {
    // crayon iceberg doodle
    cc.save(); cc.translate(40, -40); cc.scale(0.8, 0.8); cc.lineWidth = 6; cc.lineJoin = 'round'; cc.strokeStyle = '#2a6fd5'; cc.beginPath(); cc.moveTo(-110, 0); cc.lineTo(110, 0); cc.stroke();
    cc.strokeStyle = '#24305e'; cc.beginPath(); cc.moveTo(-40, 0); cc.lineTo(-14, -46); cc.lineTo(14, -30); cc.lineTo(40, 0); cc.lineTo(70, 60); cc.lineTo(20, 120); cc.lineTo(-50, 110); cc.lineTo(-76, 50); cc.closePath(); cc.stroke();
    onion(cc, -2, 78, 0.3); cc.restore(); }), null, 0.02, 0.4);

  // ---------- the iceberg picture ----------
  const tTip = B(8, 'tip'), tDeep = B(8, 'deep'), tDark = nth(8, 'dark', 1), tHit = B(8, 'hitmen'), tHor = B(8, 'horror'), tType = B(8, 'typing'), tNon = B(9, 'nonsense');
  const iceO = (t) => ({ k1: (t - B(8, 'internet')) / 0.4, ik: t - B(8, 'internet'), k2: (t - tDeep) / 0.5, k3: (t - tDark) / 0.6, kh: (t - tHit) / 0.35, kr: (t - tHor) / 0.35, fast: t > B(8, 'hoodie') });
  add(B(8, 0) - 0.15, 'iceberg', (c, t, k, L) => { camera(c, { x: 960, y: 535, z: 0.9 }, { x: 960, y: 550, z: 0.96 }, k); iceberg(c, t, L, iceO(t)); iceLabels(c, iceO(t)); }, null, 0.04, 0.5);
  add(B(8, 'right') - 0.1, 'iceberg bottom', (c, t, k, L) => { camera(c, { x: 960, y: 690, z: 1.04 }, { x: 960, y: 580, z: 0.97 }, k); const o = iceO(t); o.k1 = 1; o.ik = 9; iceberg(c, t, L, o); iceLabels(c, o); },
    (c, t, k, L) => { if (t > tNon) { c.save(); c.fillStyle = `rgba(10,10,20,${0.25 * clamp((t - tNon) / 0.3)})`; c.fillRect(0, 0, W, H); c.restore(); stamp(c, 'MOSTLY NONSENSE', W / 2, H / 2, t - tNon, -0.12, '#e0342a', 120); } }, 0.04, 0);

  // ---------- deep web: everything Google can't see ----------
  const tG = B(10, 'google'), tSee = B(10, 'see'), tEm = B(10, 'emails'), tBank = B(10, 'bank'), tHw = B(10, 'homework'), tHuge = B(10, 'huge'), tBor = B(10, 'boring');
  add(B(10, 0) - 0.1, 'deep web pile', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 560, z: 1.06 }, k);
    room(c, t, { wall: '#bcd0e0', wall2: '#7f98ae', wainscot: 650, floor: '#5a5a6a', items: (cc) => { windowFrame(cc, 80, 150, 220, 300, t, { city: true }); wallClock(cc, 1800, 170, 50, t, 4); } });
    const hk = easeOut(clamp((t - tHuge) / 0.8)); paperPile(c, t, lerp(0.55, 1.15, hk));
    boringCard(c, 200, 270, 500, 420, (t - tEm) / 0.6, 'Inbox', '#2b5fae', [['Your parcel is on its way', ''], ['Re: Re: Re: meeting moved', ''], ['Weekly newsletter', ''], ['Password reset', ''], ['Re: lunch?', '']], { rot: -0.03 });
    boringCard(c, 720, 310, 470, 430, (t - tBank) / 0.6, 'Bank statement', '#3f7a5a', [['Coffee', '-3.20', '#c7342a'], ['Bus fare', '-1.75', '#c7342a'], ['Coffee', '-3.20', '#c7342a'], ['Coffee', '-3.20', '#c7342a'], ['Balance', '42.10', INK]], { rot: 0.02 });
    boringCard(c, 1210, 280, 460, 420, (t - tHw) / 0.6, 'Homework portal', '#c9783a', [['Maths', 'page 42'], ['Spelling test', 'Friday'], ['Science', 'volcano'], ['History', 'essay'], ['Due', 'TOMORROW', '#c7342a']], { rot: -0.02 });
    // the bored grown-up: yawns and stretches on "boring"
    const yk = clamp((t - tBor) / 0.4) * clamp((tBor + 2.6 - t) / 0.4), id = idle(t, 4);
    drawChar(c, { name: 'Yawner', hair: 'short', hairColor: '#6b4a2a', outfit: 'shirt', color: '#c9783a', legs: '#3a3f4a', id: 570, x: 1760, y: FLOOR + 60, s: 1.05, face: -1, arms: yk > 0 ? [lerp(id.arms[0], 2.8, yk), lerp(id.arms[1], 2.8, yk)] : id.arms, eyes: yk > 0.3 ? 'closed' : undefined, mood: yk > 0.3 ? 'shock' : 'neutral', lookY: t > tEm && yk === 0 ? -4 : 0 }, t);
  }, (c, t, k, L) => { searchBar(c, 960, 130, (t - tG) / 0.4, t - tSee); caption(c, 'HUGE', 960, 990, t - tHuge, tBor - tHuge - 0.1, { size: 80 }); caption(c, '...AND BORING', 960, 990, t - tBor, 2.6, { size: 80 }); }, 0.04, 0.5);

  // ---------- the dark web is tiny ----------
  const tTiny = B(11, 'tiny'), tTh = B(11, 'thousand'), tTor = B(11, 'tor');
  add(B(11, 0) - 0.1, 'tiny dark web', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1080, y: 600, z: 1.1 }, k); tinyWeb(c, t, L, { ring: (t - tTiny) / 0.6 }); },
    (c, t, k, L) => { torWindow(c, t, t - tTor); if (t > tTh) { const p = pop(clamp((t - tTh) / 0.4)); c.save(); c.translate(1500, 330); c.scale(p, p); tag(c, 'A FEW THOUSAND SITES', 0, 0, 1, { bg: '#6a2d8a', color: '#fff', size: 48 }); c.restore();
      const f = (k2) => { c.save(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.setLineDash([4, 12]); c.lineCap = 'round'; c.beginPath(); c.moveTo(1500, 380); c.lineTo(lerp(1500, 1560, k2), lerp(380, 560, k2)); c.stroke(); c.restore(); }; f(clamp((t - tTh - 0.3) / 0.5)); } }, 0.08, 0.5);

  // ---------- the city and its alleys ----------
  const tAlley = B(12, "wouldn't"), tAl = B(12, 'alleys');
  add(B(12, 0) - 0.1, 'city dusk', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1000, y: 560, z: 1.07 }, k); cityDusk(c, t); }, null, 0.06, 0.5);
  add(tAlley - 0.2, 'alley bins', (c, t, k, L) => { camera(c, { x: 960, y: 560, z: 1.02 }, { x: 860, y: 600, z: 1.1 }, k); alley(c, t, L); },
    (c, t, k, L) => { caption(c, 'A FEW ALLEYS', 960, 110, t - tAl, 3.5, { size: 80 }); }, 0.12, 0.5);

  // ---------- classroom: passing a note ----------
  const tNote = B(13, 'note'), tTeach = B(13, 'teacher');
  add(B(13, 0) - 0.1, 'classroom', (c, t, k, L) => { camera(c, { x: 1000, y: 590, z: 1.1 }, { x: 940, y: 600, z: 1.16 }, k);
    classroom(c, t, { write: 0.2 + L / 10 });
    const tk = (t - tTeach) / 0.3, wr = Math.sin(t * 5) * 0.15; drawChar(c, { ...TEACHER, x: 470, y: FLOOR, face: t > tTeach && t < tTeach + 1.4 ? 1 : -1, arms: [0.1, 2.3 + wr], hold: null }, t);
    classKids(c, t, null, { note: t > tNote, writeKid: 0, writeUntil: tNote, look: (i, tt) => (i === 0 && tt > tTeach - 0.2 && tt < tTeach + 1.6 ? -1 : i === 0 ? 1 : -1), mood: (i, tt) => i === 0 && tt > tNote ? 'smug' : 'neutral' });
  }, (c, t, k, L) => { const e = easeInOut(k), z = lerp(1.1, 1.16, e), X = (760 - lerp(1000, 940, e)) * z + 960, Y = (500 - lerp(590, 600, e)) * z + 540, p = clamp((L - 0.6) / 0.3); if (p > 0) { tag(c, 'YOU', X, Y - 50, p, { size: 40, bg: YEL }); c.save(); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(X, Y - 14); c.lineTo(X, Y + 30); c.stroke(); c.restore(); } }, 0.04, 0.5);

  // ---------- envelopes inside envelopes (one picture, built on cue) ----------
  const tE1 = B(14, 'envelope'), tE2 = nth(14, 'then', 1), tWin = B(14, 'window'), tE3 = nth(14, 'then', 2), tNext = B(14, 'next');
  add(B(14, 0) - 0.1, 'nesting envelopes', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.06 }, { x: 960, y: 560, z: 1.0 }, k); deskTop(c, t);
    nestStack(c, t, 960, 520, 1.0, [(t - B(14, 'note')) / 0.6, (t - tE1) / 0.7, (t - (tWin - 0.9)) / 0.7, (t - (tNext - 0.9)) / 0.7]); }, null, 0.04, 0.5);

  // ---------- the pass: desk to desk ----------
  const p0 = B(15, 0), tOpen = B(15, 'opens'), tPass = B(15, 'passes'), tNob = B(15, 'nobody');
  const f3 = tPass + Math.max(1.2, (tNob - tPass) * 0.55), o2 = tOpen, o3 = tPass + 0.7, o4 = f3 + 0.7, tQ = Math.max(tNob, o4 + 0.5);
  const flights = [[0, 1, p0 - 0.2], [1, 2, tPass], [2, 3, f3]];
  // what the envelope in flight / in hand looks like: number of layers left
  const layersAt = (tt) => { if (tt < o2 + 0.3) return 3; if (tt < o3 + 0.3) return 2; if (tt < o4 + 0.3) return 1; return 0; };
  const holderAt = (tt) => { let h = 0; flights.forEach(([a, b, s]) => { if (tt >= s + 0.7) h = b; }); return h; };
  add(p0 - 0.3, 'note pass', (c, t, k, L) => { camera(c, { x: 1040, y: 560, z: 1.06 }, { x: 1080, y: 560, z: 1.12 }, k);
    classroom(c, t, { write: 0.5 + L / 20 });
    drawChar(c, { ...TEACHER, x: 470, y: FLOOR, face: -1, arms: [0.1, 2.3 + Math.sin(t * 5) * 0.15] }, t);
    const nob = t > tQ;
    classKids(c, t, null, { flights, showEnv: true, look: (i, tt) => { const h = holderAt(tt); return i === h ? 1 : i === h + 1 ? -1 : -1; },
      mood: (i, tt) => nob && i > 0 ? 'worried' : i === 3 && tt > o4 + 0.3 ? 'smug' : 'neutral' });
    // the envelope: in flight or held
    const n = layersAt(t); let pos = null, fly = flights.find(([a, b, s]) => t >= s && t < s + 0.7);
    if (fly) { const [a, b, s] = fly, q = ease((t - s) / 0.7), [x0, y0] = handPos(a), [x1, y1] = handPos(b); pos = [lerp(x0, x1, q) - 6, lerp(y0, y1, q) - 6 - Math.sin(q * Math.PI) * 120]; }
    else { const h = holderAt(t); const [hx, hy] = handPos(h); pos = [hx - 6, hy - 6]; }
    // discarded outer envelopes on desks
    if (t > o2 + 0.3) envelope(c, KX[1] + 30, 752, 0.26, { open: 1, rot: 0.2, color: '#f8e0e4' });
    if (t > o3 + 0.3) envelope(c, KX[2] + 30, 752, 0.26, { open: 1, rot: -0.15, color: '#e8f0f8' });
    if (t > o4 + 0.3) envelope(c, KX[3] + 30, 752, 0.26, { open: 1, rot: 0.1, color: '#f3e6c8' });
    const opening = [o2, o3, o4].some(o => t > o && t < o + 0.3);
    if (n > 0) envelope(c, pos[0], pos[1], 0.3 + n * 0.03, { open: opening ? 1 : 0, sealed: true, color: ['#f3e6c8', '#e8f0f8', '#f8e0e4'][n - 1] });
    else { c.save(); c.translate(pos[0], pos[1] - 20); c.rotate(-0.1); rr(c, -40, -34, 80, 68, 3); fillStroke(c, '#fbf7ec', INK, 3); T(c, 'Hi! :)', 0, -4, '700 30px "Caveat"', '#c7342a'); c.restore(); }
  }, (c, t, k, L) => {
    // who each kid is told to pass to (screen space: camera is close to world here, place by measured offsets)
    const e = easeInOut(k), z = lerp(1.06, 1.12, e), cx = lerp(1040, 1080, e), sx = (x) => (x - cx) * z + 960, sy = (y) => (y - 560) * z + 540;
    bubble(c, sx(KX[1]) + 90, sy(500), 'PASS TO WINDOW', t - (B(15, 'pass') - 0.1), { size: 30, dur: tPass - B(15, 'pass') + 0.8 });
    bubble(c, sx(KX[2]) + 90, sy(500), 'PASS TO BACK', t - (o3 + 0.1), { size: 30, dur: f3 - o3 + 0.4 });
    if (t > tQ) [1, 2, 3].forEach((i, j) => bubble(c, sx(KX[i]) + 40, sy(470), '?', t - tQ - j * 0.25, { think: true, size: 56 }));
  }, 0.04, 0.5);

  // ---------- layers, like an onion ----------
  const tLay = B(16, 'layers'), tOn = B(16, 'onion'), tLogo = B(16, 'logo'), tAddr = B(16, 'addresses');
  add(B(16, 0) - 0.1, 'onion layers', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 520, z: 1.06 }, k); deskBg(c, '#2b2340'); glowSpot(c, 1300, 440, 600, 'rgba(170,90,255,.25)');
    nestStack(c, t, 490, 470, 0.85, [1, 1, 1, 1], { glow: t > tLay ? 0.5 + 0.4 * Math.sin((t - tLay) * 6) * clamp((tOn - t + 0.5)) : 0 });
    arrowLine(c, 780, 470, 1010, 470, clamp((t - tOn + 0.4) / 0.4), '#e8d6ff');
    const ok = clamp((t - tOn) / 0.45); if (ok > 0) { onion(c, 1310, 470, 2.5 * pop(ok), Math.sin(t * 1.2) * 0.04);
      const lk = clamp((t - tLogo) / 0.35); if (lk > 0) tag(c, "TOR'S LOGO", 1310, 750, lk, { bg: '#7d4698', color: '#fff', size: 46 }); } },
  (c, t, k, L) => { const a = clamp((t - tAddr + 0.2) / 0.5); if (a <= 0) return; const y = lerp(1180, 920, easeOut(a)); c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 158, y - 46, 1620, 104, 52); c.fill(); rr(c, 150, y - 54, 1620, 104, 52); fillStroke(c, '#fbfbfe', INK, 5);
    onion(c, 214, y - 2, 0.34); const addr = 'http://7xq2kfa9pzm4lw3vbne8rtyu6cdh5gso1jkw4tqz8mr2'; c.font = '800 38px "Nunito"'; const w = c.measureText(addr).width; T(c, addr, 260, y, '800 38px "Nunito"', '#5a6070', 'left');
    const dk = clamp((t - B(16, 'dot')) / 0.3); rr(c, 260 + w + 6, y - 32, 160, 64, 12); fillStroke(c, dk > 0 ? '#7d4698' : '#fbfbfe', dk > 0 ? INK : '#fbfbfe', 3); T(c, '.onion', 340 + w + 6, y, '800 38px "Nunito"', dk > 0 ? '#fff' : '#5a6070'); c.restore(); }, 0.06, 0.5);

  // ---------- built by the Navy ----------
  const tNavy = B(17, 'navy'), tIn = B(17, 'in');
  add(B(17, 0) - 0.1, 'nrl outside', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.0 }, { x: 900, y: 540, z: 1.07 }, k); nrlOutside(c, t);
    const a = walkTo(L, 0.2, 5.5, 1980, 1240), b = walkTo(L, 0.8, 5.5, 2180, 1520);
    sailor(c, 0, { x: a.x, y: FLOOR + 60, face: a.face, walk: a.walk, arms: a.moving ? undefined : idle(t, 1).arms }, t);
    sailor(c, 1, { x: b.x, y: FLOOR + 60, face: b.face, walk: b.walk, arms: b.moving ? undefined : idle(t, 2).arms }, t);
  }, (c, t, k, L) => { dateTag(c, 'THE 1990s · WASHINGTON, D.C.', L - 0.3); caption(c, 'THE AMERICAN NAVY', 960, 990, t - tNavy, tIn - tNavy + 0.2, { size: 72 }); }, 0.04, 0.5);
  const tSpies = B(17, 'spies'), tSail = B(17, 'sailors'), tRes = B(17, 'researchers'), tFol = B(17, 'followed');
  add(tIn - 0.15, 'nrl lab', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.04 }, { x: 980, y: 560, z: 1.1 }, k);
    nrlLab(c, t, L, { diagram: (t - B(17, 'internet') + 0.3) / 1.6 });
    // researchers at chunky computers
    drawChar(c, { ...RES1, x: 400, y: FLOOR, face: 1, arms: typing(t, 22), glow: { color: 'rgba(120,255,170,.6)', side: 1 } }, t);
    tableSide(c, 360, 300, FLOOR - 170, '#9a8a6a'); crtSide(c, 560, FLOOR - 170, t, -1);
    const rw = walkTo(L, 0.4, 1.4, 760, 900); drawChar(c, { ...RES2, x: rw.x, y: FLOOR, face: t > tRes + 1.2 ? -1 : rw.face, walk: rw.walk, arms: t > tRes + 1.2 && t < tSpies ? [0.1, 1.8 + Math.sin(t * 4) * 0.2] : undefined }, t);
    // a spy and a sailor walk in on cue
    const sw = walkTo(t - tSpies + 0.5, 0, 1.6, 2100, 1300), sl = walkTo(t - tSail + 0.4, 0, 1.6, 2300, 1560);
    spy(c, { x: sw.x, y: FLOOR, face: sw.moving ? -1 : (Math.sin(t * 0.8) > 0.7 ? 1 : -1), walk: sw.walk, arms: sw.moving ? undefined : idle(t, 6).arms }, t);
    sailor(c, 2, { x: sl.x, y: FLOOR, face: sl.moving ? -1 : -1, walk: sl.walk, arms: sl.moving ? undefined : [0.1, t > tFol ? 1.4 : 0.1] }, t);
  }, (c, t, k, L) => { dateTag(c, 'THE 1990s · NAVAL RESEARCH LABORATORY', L - 0.3); }, 0.06, 0.5);

  // ---------- the lone spy in an empty stadium ----------
  const tAny = B(18, 'anyone'), tSpy = B(18, 'spy'), tCrowd = B(18, 'crowd');
  add(B(18, 0) - 0.1, 'stadium empty', (c, t, k, L) => { camera(c, { x: 960, y: 560, z: 1.02 }, { x: 960, y: 560, z: 1.12 }, k); stadium(c, t, L, { fill: 0, count: 1 });
    const [sx, sy] = seatPos(4, 22); glowSpot(c, sx, sy - 40, 260, 'rgba(255,250,200,.55)');
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,250,210,.12)'; c.beginPath(); c.moveTo(60, 60); c.lineTo(sx - 70, sy + 40); c.lineTo(sx + 70, sy + 40); c.closePath(); c.fill(); c.restore();
    spy(c, { x: sx, y: sy + 32, s: 0.5, face: Math.sin(t * 0.9) > 0.3 ? 1 : -1, arms: idle(t, 8).arms, mood: t > tSpy ? 'worried' : 'neutral' }, t);
  }, (c, t, k, L) => { const sc = (x, y) => [(x - 960) * lerp(1.02, 1.12, easeInOut(k)) + 960, (y - 560) * lerp(1.02, 1.12, easeInOut(k)) + 540];
    const [sx, sy] = seatPos(4, 22), [ax, ay] = sc(sx, sy - 120); const a = clamp((t - tAny) / 0.35);
    if (a > 0) { tag(c, 'TOR USER', ax + 330, ay - 120, a, { bg: '#7d4698', color: '#fff', size: 46 }); arrowLine(c, ax + 240, ay - 80, ax + 50, ay + 10, clamp((t - tAny - 0.2) / 0.4), '#fff'); }
    if (t > tSpy) stamp(c, '= NAVY SPY', ax + 330, ay + 0, t - tSpy, -0.08, '#ff5a4a', 60);
    caption(c, 'A HIDING PLACE NEEDS A CROWD', 960, 1000, t - tCrowd + 0.1, 3, { size: 64 }); }, 0.06, 0.5);

  // ---------- given away: the crowd pours in ----------
  const tGave = B(19, 'gave'), tTwo = B(19, 'two'), tDay = end(19);
  add(B(19, 0) - 0.1, 'stadium crowd', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.08 }, { x: 960, y: 520, z: 1.0 }, k);
    const fill = clamp((t - tGave) / (tTwo - tGave + 0.8)), cnt = t < tGave ? 1 : t < tTwo ? lerp(1, 1400000, Math.pow(fill, 2)) : lerp(1400000, 2000000, clamp((t - tTwo) / 1.2));
    stadium(c, t, L, { fill: fill * 1.05, count: cnt });
    const [sx, sy] = seatPos(4, 22); spy(c, { x: sx, y: sy + 32, s: 0.5, face: Math.sin(t * 0.9) > 0.3 ? 1 : -1, arms: idle(t, 8).arms, mood: fill > 0.6 ? 'smug' : 'worried' }, t);
  }, (c, t, k, L) => { const a = clamp((t - tTwo - 0.6) / 0.3); if (a > 0) tag(c, 'ABOUT 2 MILLION A DAY', 960, 330, a, { bg: YEL, size: 58 });
    caption(c, 'FREE', 1620, 980, t - B(19, 'free'), 1.6, { size: 90 }); }, 0.06, 0.4);

  // ---------- rule one ----------
  const tIf = B(20, 'if'), tYou = B(20, 'you');
  add(B(20, 0) - 0.1, 'rule one', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.0 }, { x: 960, y: 520, z: 1.04 }, k); stadium(c, t, L, { fill: 1.1, count: 2000000 }); c.fillStyle = 'rgba(16,14,30,.55)'; c.fillRect(-400, -400, W + 800, H + 800); },
    (c, t, k, L) => { const p = easeOut(clamp(L / 0.5)); c.save(); c.translate(W / 2, H / 2 + (1 - p) * 50); c.rotate(-0.015 + Math.sin(L * 0.6) * 0.003); c.globalAlpha = p;
      c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-600, -300, 1220, 620); rr(c, -620, -320, 1220, 620, 6); fillStroke(c, '#fbf7ea', INK, 5);
      c.strokeStyle = 'rgba(80,130,210,.35)'; c.lineWidth = 3; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(-620, -230 + i * 52); c.lineTo(600, -230 + i * 52); c.stroke(); }
      T(c, 'RULE ONE', -540, -240, '74px "Lilita One"', RED, 'left'); T(c, 'of the dark web', -170, -232, '700 54px "Caveat"', '#6b5a4a', 'left');
      const l1 = 'You can only hide in a crowd', l2 = 'if there is a crowd.';
      const n1 = Math.floor(clamp((t - tYou) / 1.1) * l1.length), n2 = Math.floor(clamp((t - tIf) / 0.9) * l2.length);
      T(c, l1.slice(0, n1), -540, -60, '700 104px "Caveat"', '#24305e', 'left'); T(c, l2.slice(0, n2), -540, 80, '700 104px "Caveat"', '#24305e', 'left');
      const u = easeOut(clamp((t - tIf - 1.0) / 0.5)); if (u > 0) { c.strokeStyle = '#e0503a'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 30 * u; i++) { const xx = -110 + i * 13, yy = 150 + Math.sin(i * 1.7) * 5; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
      // little crowd doodle bottom right
      c.save(); c.translate(400, 210); for (let i = 0; i < 7; i++) { const x = (i - 3) * 34, y = Math.abs(i - 3) * 6; c.beginPath(); c.arc(x, y - 30, 16, 0, 7); c.strokeStyle = '#3a6fd5'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(x - 18, y + 14); c.quadraticCurveTo(x, y - 18, x + 18, y + 14); c.stroke(); } c.restore();
      c.restore(); }, 0.06, 0.5);

  // ---------- Harvard, 16 December 2013 ----------
  const tExam = B(21, 'exam'), tSo = B(21, 'so');
  add(B(21, 0) - 0.15, 'harvard dorm', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.0 }, { x: 900, y: 520, z: 1.07 }, k); dorm(c, t, { circle: (t - tExam) / 0.6 });
    tableSide(c, 1180, 380, FLOOR - 190, '#7a5638'); laptopSide(c, 1290, FLOOR - 190, t, { face: -1 });
    const w = walkTo(L, 0.3, 2.2, 300, 860); drawChar(c, { ...ELDO, x: w.x, y: FLOOR, face: w.moving ? 1 : (t < tExam + 1.2 ? 1 : -1), walk: w.walk, mood: t > tExam ? 'worried' : 'neutral', arms: w.moving ? undefined : (t > tExam - 0.3 && t < tExam + 1.6 ? [0.1, 1.9] : idle(t, 2).arms), lookY: t > tExam ? -10 : 0 }, t);
  }, (c, t, k, L) => { dateTag(c, '16 DECEMBER 2013 · HARVARD', L - 0.3); }, 0.06, 0.5);
  const tEml = B(21, 'emails'), tTor2 = B(21, 'tor'), tSnk = B(21, 'sneaky'), tExc = B(22, 'except'), tWifi = B(22, 'wifi'), tFbi = B(22, 'the');
  add(tSo - 0.15, 'dorm laptop', (c, t, k, L) => { camera(c, { x: 900, y: 500, z: 1.1 }, { x: 860, y: 490, z: 1.18 }, k); dorm(c, t, { wifi: (t - tExc) / 0.4 });
    drawChar(c, { ...ELDO, x: 1130, y: FLOOR, face: t > tExc + 0.3 && t < tWifi + 1.0 ? -1 : 1, arms: t < tSnk ? typing(t, 26) : [0.2, 1.2], mood: t > tExc ? 'worried' : t > tSnk ? 'smug' : 'neutral', glow: { color: 'rgba(110,220,255,.6)', side: 1 }, lookY: t > tExc + 0.3 && t < tWifi + 1.0 ? -16 : 0 }, t);
    tableSide(c, 980, 460, FLOOR - 190, '#7a5638'); laptopSide(c, 1290, FLOOR - 190, t, { face: -1 });
    // the email: an envelope that leaves the laptop, goes through the router, then three onion hops out the window
    const route = [[1260, 600], [630, 440], [960, 120], [1270, 260], [1400, 200], [1530, 300], [1780, 180]], q = clamp((t - tEml) / 3.2);
    const onionsK = clamp((t - tTor2) / 0.4); [[1270, 260], [1400, 200], [1530, 300]].forEach(([x, y], i) => { const a = clamp(onionsK * 3 - i); if (a > 0) { glowSpot(c, x, y, 90, 'rgba(170,90,255,.5)'); onion(c, x, y, 0.42 * pop(a)); } });
    if (q > 0) { c.save(); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 5; c.setLineDash([3, 14]); c.lineCap = 'round'; c.beginPath(); const segs = route.length - 1, pos = q * segs; for (let i = 0; i <= Math.floor(pos); i++) i ? c.lineTo(...route[i]) : c.moveTo(...route[i]);
      const si = Math.min(segs - 1, Math.floor(pos)), f = pos - si, ex = lerp(route[si][0], route[si + 1][0], f), ey = lerp(route[si][1], route[si + 1][1], f); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]); c.restore();
      if (q < 1) { envelope(c, ex, ey, 0.32, { sealed: true, rot: Math.sin(t * 4) * 0.1, color: '#f3e6c8' }); c.save(); c.translate(ex + 30, ey - 22); c.beginPath(); c.arc(0, 0, 14, 0, 7); fillStroke(c, RED, INK, 2.5); T(c, '!', 0, 1, '22px "Lilita One"', '#fff'); c.restore(); } }
  }, (c, t, k, L) => { caption(c, 'VERY SNEAKY', 960, 990, t - tSnk, tExc - tSnk + 0.1, { size: 72 }); caption(c, "HARVARD'S OWN WI-FI", 960, 990, t - tWifi + 0.2, tFbi - tWifi + 0.2, { size: 72, fill: '#ff8a7a' }); }, 0.06, 0);

  // ---------- the FBI asks one question ----------
  const tCrack = B(22, 'crack'), tWho = B(22, 'who'), tAsk = B(22, 'asked');
  add(tFbi - 0.15, 'fbi asks harvard', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 550, z: 1.05 }, k);
    c.save(); c.beginPath(); c.rect(-400, -400, 960 + 400 - 8, H + 800); c.clip(); fbiOffice(c, t); tableSide(c, 200, 620, FLOOR - 180, '#5a4a3a'); deskPhone(c, 330, FLOOR - 180, t, { color: '#2a2e36' });
    drawChar(c, { ...AGENT, x: 640, y: FLOOR, face: 1, arms: [idle(t, 1).arms[0], t > tAsk - 0.4 ? 2.75 : 0.15], hold: t > tAsk - 0.4 ? phoneHold : null, talk: t > tWho && t < end(22), mood: t > tCrack && t < tCrack + 1.2 ? 'smug' : 'neutral' }, t);
    const ck = clamp((t - tCrack) / 0.3); if (ck > 0 && t < tAsk) { c.save(); c.globalAlpha = clamp((tAsk - t) / 0.3); onion(c, 360, 380, 0.9); c.save(); c.translate(440, 330); c.rotate(-0.6); rr(c, -8, -10, 16, 120, 4); fillStroke(c, '#8a5a34', INK, 3); rr(c, -36, -30, 72, 30, 6); fillStroke(c, '#9aa3ad', INK, 3); c.restore(); cross(c, 380, 380, 1.1 * pop(ck)); c.restore(); }
    c.restore();
    c.save(); c.beginPath(); c.rect(968, -400, W, H + 800); c.clip(); itOffice(c, t); tableSide(c, 1040, 420, FLOOR - 190, '#7a5638');
    const ring = t > tAsk - 0.4 && t < tAsk + 0.6; deskPhone(c, 1130, FLOOR - 190, t, { ring, color: '#6a2a32' });
    drawChar(c, { ...ITGUY, x: 1380, y: FLOOR, face: -1, arms: t > tAsk + 0.5 ? [0.15, 2.75] : typing(t, 18), hold: t > tAsk + 0.5 ? phoneHold : null, mood: t > tWho + 0.8 ? 'shock' : 'neutral' }, t);
    c.restore();
    c.fillStyle = INK; c.fillRect(956, -400, 16, H + 800);
  }, (c, t, k, L) => { dateTag(c, '16 DECEMBER 2013 · THE SAME MORNING', L - 0.3); bubble(c, 960, 250, 'WHO WAS ON TOR THIS MORNING?', t - tWho, { size: 52 }); }, 0.06, 0.5);

  // ---------- a very short list ----------
  const tList = B(23, 'list'), tEldo = B(23, 'eldo'), tAdm = B(23, 'admitted');
  add(B(23, 0) - 0.1, 'short list', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 900, y: 540, z: 1.05 }, k); deskBg(c, '#1e2836');
    const x = 220, y = 130, w = 1000, h = 700; rr(c, x - 26, y - 26, w + 52, h + 52, 24); fillStroke(c, '#22262e', INK, 5); rr(c, x, y, w, h, 6); fillStroke(c, '#f4f6f8', INK, 3);
    c.fillStyle = '#a51c30'; c.fillRect(x, y, w, 70); T(c, 'HARVARD NETWORK  ·  TOR CONNECTIONS', x + 30, y + 36, '800 30px "Nunito"', '#fff', 'left');
    T(c, 'This morning', x + 40, y + 120, '800 30px "Nunito"', '#6b7480', 'left');
    const rows = [['Student', '████████', false], ['KIM, ELDO', 'Harvard student', true]];
    rows.forEach(([a, b, hi], i) => { const ry = y + 200 + i * 90, rk = clamp((L - 0.4 - i * 0.4) / 0.3); if (rk <= 0) return; c.save(); c.globalAlpha = rk;
      if (hi && t > tEldo - 0.2) { c.fillStyle = 'rgba(255,214,80,.6)'; rr(c, x + 24, ry - 38, w - 48, 76, 8); c.fill(); c.strokeStyle = RED; c.lineWidth = 5; rr(c, x + 24, ry - 38, w - 48, 76, 8); c.stroke(); }
      T(c, String(i + 1), x + 60, ry, '800 36px "Nunito"', '#6b7480'); T(c, a, x + 110, ry, '900 40px "Nunito"', INK, 'left'); T(c, b, x + w - 50, ry, '800 34px "Nunito"', '#5a6070', 'right'); c.restore(); });
    c.fillStyle = '#e1e6ec'; for (let i = 0; i < 4; i++) c.fillRect(x + 40, y + 390 + i * 70, w - 80, 4);
    const ek = clamp((L - 1.2) / 0.3); if (ek > 0) { c.save(); c.globalAlpha = ek; T(c, 'END OF LIST', x + w / 2, y + 640, '800 30px "Nunito"', '#9aa3ad'); c.restore(); }
    const pk = pop(clamp((t - tEldo) / 0.4)); if (pk > 0) { photo(c, 1520, 440, 1.5 * pk, { ...ELDO, mood: 'worried' }, 0.05); }
  }, (c, t, k, L) => { caption(c, 'A VERY SHORT LIST', 720, 990, t - tList, tEldo - tList, { size: 64 }); nameCard(c, 'ELDO KIM', 'HARVARD STUDENT', t - tEldo); if (t > tAdm) stamp(c, 'ADMITTED', 1530, 680, t - tAdm, -0.1, '#e0342a', 64); }, 0.06, 0.4);

  // ---------- the exam did get interrupted ----------
  add(B(24, 0) - 0.1, 'exam interrupted', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 990, y: 550, z: 1.06 }, k); examHall(c, t, L);
    drawChar(c, { ...ELDO, x: 1460, y: FLOOR + 80, face: -1, mood: 'smug', arms: [0.35 + Math.sin(t * 1.3) * 0.05, 0.35], lookX: -4, s: 1.05 }, t);
    flyingPapers(c, t, L, 12);
  }, (c, t, k, L) => { caption(c, 'INTERRUPTED', 760, 990, t - B(24, 'interrupted'), 2.0, { size: 80 }); }, 0.06, 0.5);
}
