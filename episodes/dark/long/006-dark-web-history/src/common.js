// Shared cast, helpers and recurring motifs for 006 "The ENTIRE History of the Dark Web, Explained".
// Chapter modules import from here; keep motif props (envelope, onion, notebook, grown-up) identical everywhere.
import { W, H, INK, YEL, RED, PAPER, drawChar, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rng, rr, fillStroke, cached } from '/prototypes/casefile2d/engine.js';
import { glowSpot } from '/prototypes/casefile2d/sets.js';

// ---------- cast (ids 600+) ----------
// Real people. Keep these looks identical across every part (the Wall of Kings photos use them too).
export const ROSS = { name: 'Ross', hair: 'messy', hairColor: '#5a3a22', outfit: 'tee', color: '#5d7f9e', legs: '#3a4050', id: 601 };      // Ross Ulbricht, 29 in 2013, T-shirt, scruffy brown hair
export const FORCE = { name: 'Force', hair: 'short', hairColor: '#3a2a1e', outfit: 'shirt', color: '#8a8f7a', legs: '#33363d', beard: true, id: 602 }; // Carl Force, DEA, undercover
export const BRIDGES = { name: 'Bridges', hair: 'buzz', hairColor: '#6a4a30', outfit: 'suit', color: '#2f3440', legs: '#24262c', tie: '#2a4a7a', id: 603 }; // Shaun Bridges, Secret Service
export const ALFORD = { name: 'Alford', hair: 'bald', hairColor: '#1a1410', outfit: 'shirt', color: '#d8dce6', legs: '#2f3440', glasses: true, id: 604 };   // Gary Alford, tax (IRS) investigator
export const BENTHALL = { name: 'Benthall', hair: 'side', hairColor: '#c9a24a', outfit: 'hoodie', color: '#3d4b5c', legs: '#2a2f3a', id: 605 };       // Blake Benthall, ex-SpaceX, 26
export const CAZES = { name: 'Cazes', hair: 'short', hairColor: '#1e1612', outfit: 'shirt', color: '#f2f2ee', legs: '#c9b48a', id: 606 };           // Alexandre Cazes, white shirt, Bangkok
export const XENNT = { name: 'Xennt', hair: 'long', hairColor: '#d8d2c4', outfit: 'suit', color: '#1c1d22', legs: '#141518', beard: true, id: 607 };  // Herman-Johan Xennt, long grey hair, all black
export const LIN = { name: 'Lin', hair: 'short', hairColor: '#111214', outfit: 'shirt', color: '#f4f4f0', legs: '#2a2f3a', glasses: true, id: 608 };    // Lin Rui-siang ("Pharaoh"), 23
export const HOROSHEV = { name: 'Khoroshev', hair: 'buzz', hairColor: '#3a2a1e', outfit: 'hoodie', color: '#1d1f26', legs: '#1a1c22', id: 609 };      // LockBitSupp (silhouette until named)
export const MOISEYEV = { name: 'Moiseyev', hair: 'buzz', hairColor: '#5a4a3a', outfit: 'suit', color: '#3a3f48', legs: '#2a2b33', id: 610 };
export const NAVY = (i = 0) => ({ name: 'Navy' + i, hair: ['short', 'side', 'long'][i % 3], hairColor: ['#3a2a1e', '#8a5a32', '#c9a24a'][i % 3], outfit: 'shirt', color: ['#f2f2ee', '#dfe6ee', '#f2f2ee'][i % 3], legs: '#1d2a44', glasses: i === 1, id: 620 + i }); // 1990s Naval lab researchers
export const AGENT = (i = 0) => ({ name: 'Agent' + i, hair: ['side', 'long', 'short', 'buzz'][i % 4], hairColor: ['#2a1c16', '#c9a24a', '#4a3220', '#15171c'][i % 4], outfit: 'agent', color: '#1f2a3d', legs: '#1f2a3d', id: 630 + i }); // FBI/HSI jackets
export const COP = (i = 0) => ({ name: 'Cop' + i, hair: 'buzz', hairColor: '#1e1816', outfit: 'police', color: '#1d2a44', legs: '#1d2a44', cap: true, capColor: '#1d2a44', id: 640 + i });
export const DUTCH = (i = 0) => ({ name: 'Dutch' + i, hair: ['short', 'long', 'side'][i % 3], hairColor: ['#c9a24a', '#6b4a2a', '#2a1c16'][i % 3], outfit: 'police', color: '#26324a', legs: '#26324a', cap: true, capColor: '#c8a032', id: 650 + i });
export const GERMAN = (i = 0) => ({ name: 'German' + i, hair: 'buzz', hairColor: '#2a1c16', outfit: 'police', color: '#2a3a30', legs: '#2a3a30', cap: true, capColor: '#2a3a30', id: 660 + i }); // German police, green-grey
export const THAI = (i = 0) => ({ name: 'Thai' + i, hair: 'short', hairColor: '#15171c', outfit: 'police', color: '#5a4a32', legs: '#5a4a32', cap: true, capColor: '#5a4a32', id: 670 + i });   // Royal Thai Police khaki
export const CROWD = (i) => ({ name: 'Crowd' + i, hair: ['short', 'long', 'side', 'buzz', 'messy', 'long', 'beanie'][i % 7], hairColor: ['#2a1c16', '#8a5a32', '#c9a24a', '#4a3220', '#15171c', '#b0602a'][(i * 7) % 6],
  outfit: ['shirt', 'tee', 'hoodie', 'suit'][(i * 3) % 4], color: ['#5a6f86', '#c45a6a', '#3f6f5a', '#7d6ab8', '#c9783a', '#4a4f5a', '#2f7a72'][(i * 5) % 7], legs: ['#2f3440', '#3a4a63', '#2a2b33'][i % 3], id: 700 + i });

// ---------- small helpers ----------
export const T = (c, s, x, y, font, fill = INK, align = 'center') => { c.save(); c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore(); };
export const bg = (c, col) => { c.fillStyle = col; c.fillRect(-400, -400, W + 800, H + 800); };
export const deskBg = (c, col) => { bg(c, col); c.fillStyle = 'rgba(255,255,255,.035)'; for (let x = -400; x < W + 400; x += 80) c.fillRect(x, -400, 3, H + 800); glowSpot(c, W / 2, H / 2, 900, 'rgba(120,170,220,.12)'); };
// walk from x0 to x1 starting t0 seconds into the shot, taking d seconds
export const walkTo = (L, t0, d, x0, x1) => { const w = clamp((L - t0) / d); return { x: lerp(x0, x1, ease(w)), walk: w > 0 && w < 1 ? w * d * 2.2 : 0, face: x1 > x0 ? 1 : -1, moving: w > 0 && w < 1, done: w >= 1 }; };
// idle life for standing characters: a slow sway of the arms and an occasional glance
export const idle = (t, id = 0) => ({ arms: [0.08 + Math.sin(t * 1.3 + id) * 0.05, 0.08 + Math.sin(t * 1.1 + id * 2) * 0.05], face: Math.sin(t * 0.37 + id) > 0.85 ? 0 : undefined });
export const btc = (c, x, y, r = 40) => { c.beginPath(); c.arc(x, y, r, 0, 7); fillStroke(c, '#f2a13a', INK, Math.max(2, r / 12)); T(c, '₿', x, y + r * 0.06, `${Math.round(r * 1.3)}px "Lilita One"`, '#fff'); };
export const stamp = (c, text, x, y, k, rot = -0.12, col = '#c7342a', size = 72) => { const st = clamp(k / 0.25); if (st <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(2 - st, 2 - st); c.globalAlpha = st; c.font = `${size}px "Lilita One"`; const w = c.measureText(text).width + 70; rr(c, -w / 2, -size * 0.85, w, size * 1.7, 12); c.strokeStyle = col; c.lineWidth = 10; c.stroke(); T(c, text, 0, 4, `${size}px "Lilita One"`, col); c.restore(); };
export const cross = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(-40, -40); c.lineTo(40, 40); c.moveTo(40, -40); c.lineTo(-40, 40); c.stroke(); c.strokeStyle = RED; c.lineWidth = 16; c.stroke(); c.restore(); };
export const tick = (c, x, y, s = 1, col = '#3fae5e') => { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 26; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-10, 30); c.lineTo(45, -35); c.stroke(); c.strokeStyle = col; c.lineWidth = 16; c.stroke(); c.restore(); };
export const photo = (c, x, y, s, who, rot = 0.03) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rr(c, -110, -130, 220, 260, 6); fillStroke(c, '#fbf7ec', INK, 4); c.fillStyle = '#9fc0cf'; c.fillRect(-92, -112, 184, 184); c.save(); c.beginPath(); c.rect(-92, -112, 184, 184); c.clip(); c.translate(0, 30); c.scale(0.95, 0.95); drawChar(c, { ...who, x: 0, y: 0, headOnly: true, qaSkip: true, mood: 'neutral' }, 0); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-92, -112, 184, 184); c.restore(); };

// ---------- recurring motifs ----------
// Tor's onion logo: purple bulb with layer lines. s = scale (1 = about 120 px tall)
export function onion(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -70); c.bezierCurveTo(20, -40, 58, -22, 58, 16); c.bezierCurveTo(58, 52, 30, 66, 0, 66); c.bezierCurveTo(-30, 66, -58, 52, -58, 16); c.bezierCurveTo(-58, -22, -20, -40, 0, -70); c.closePath();
  fillStroke(c, '#7d4698', INK, 5);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; [[38, 0.8], [24, 0.6], [11, 0.4]].forEach(([r]) => { c.beginPath(); c.ellipse(0, 18, r, 44 * r / 38, 0, -Math.PI * 0.82, Math.PI * 0.82); c.stroke(); });
  c.strokeStyle = '#5a9a3a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -68); c.quadraticCurveTo(-6, -88, -20, -94); c.moveTo(0, -68); c.quadraticCurveTo(8, -86, 22, -90); c.stroke();
  c.restore();
}
// A paper envelope. o: { label (text written on it), open: 0..1 flap opening, color, sealed (red wax dot), rot }
export function envelope(c, x, y, s = 1, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  const w = 240, h = 150, col = o.color || '#f3e6c8';
  c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -w / 2 + 6, -h / 2 + 8, w, h, 8); c.fill();
  rr(c, -w / 2, -h / 2, w, h, 8); fillStroke(c, col, INK, 4);
  c.strokeStyle = 'rgba(60,40,20,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-w / 2 + 4, h / 2 - 4); c.lineTo(0, 6); c.lineTo(w / 2 - 4, h / 2 - 4); c.stroke();
  const op = clamp(o.open || 0);
  c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(0, -h / 2 + (h * 0.62) * (1 - 2 * op)); c.closePath(); fillStroke(c, op > 0.5 ? '#e6d4ae' : col, INK, 4);
  if (o.sealed && op < 0.5) { c.beginPath(); c.arc(0, -h / 2 + h * 0.6 * (1 - 2 * op), 16, 0, 7); fillStroke(c, '#b8322a', INK, 3); }
  if (o.label) T(c, o.label, 0, 34, `${o.label.length > 12 ? 30 : 38}px "Caveat"`, '#2a3a7a');
  c.restore();
}
// The town-hall notebook (Bitcoin ledger): a big open book; rows = [['CODE 1', 'CODE 2', '0.5'], ...]; k = 0..1 rows written so far
export function notebook(c, x, y, s = 1, rows = [], k = 1, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -430, -270, 880, 560, 14); c.fill();
  rr(c, -440, -280, 880, 560, 14); fillStroke(c, '#7a3a2a', INK, 5);
  [-1, 1].forEach(sd => { rr(c, sd < 0 ? -420 : 4, -262, 416, 524, 6); fillStroke(c, '#fbf5e6', INK, 3); c.strokeStyle = 'rgba(80,120,190,.35)'; c.lineWidth = 2; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(sd < 0 ? -404 : 20, -200 + i * 44); c.lineTo(sd < 0 ? -20 : 404, -200 + i * 44); c.stroke(); } });
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -262); c.lineTo(0, 262); c.stroke();
  T(c, o.title || 'EVERY PAYMENT, FOREVER', -212, -232, '30px "Lilita One"', '#7a3a2a');
  const n = rows.length * clamp(k);
  rows.forEach((r, i) => { if (i >= n) return; const a = clamp(n - i), col = r[3] || '#2a3a7a', side = i < 10 ? -1 : 1, yy = -178 + (i % 10) * 44;
    c.save(); c.globalAlpha = a; T(c, `${r[0]} → ${r[1]}`, side < 0 ? -390 : 34, yy, '32px "Caveat"', col, 'left'); if (r[2]) T(c, r[2], side < 0 ? -40 : 384, yy, '32px "Caveat"', col, 'right'); c.restore(); });
  c.restore();
}
// a bag of sweets and a football card (escrow swap props)
export function sweets(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-50, -60); c.lineTo(50, -60); c.lineTo(62, 60); c.lineTo(-62, 60); c.closePath(); fillStroke(c, '#e85a9a', INK, 4); rr(c, -56, -74, 112, 18, 4); fillStroke(c, '#f4c542', INK, 3);
  [[-24, -10, '#3fae5e'], [18, 4, '#f4c542'], [-10, 30, '#4a8ad5'], [26, 36, '#e0603a']].forEach(([a, b, col]) => { c.beginPath(); c.arc(a, b, 13, 0, 7); fillStroke(c, col, INK, 3); }); c.restore(); }
export function footballCard(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rr(c, -52, -74, 104, 148, 8); fillStroke(c, '#f6e7a8', INK, 4); rr(c, -42, -62, 84, 90, 4); fillStroke(c, '#7fc0e8', INK, 3);
  c.beginPath(); c.arc(0, -26, 20, 0, 7); fillStroke(c, '#fbf3e6', INK, 3); rr(c, -22, -4, 44, 32, 6); fillStroke(c, '#d5485a', INK, 3); T(c, '★ RARE ★', 0, 50, '20px "Lilita One"', RED); c.restore(); }
// cardboard parcel; o.label text, o.tape colour
export function parcel(c, x, y, s = 1, o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -84, -54, 176, 116, 6); c.fill(); rr(c, -90, -60, 180, 116, 6); fillStroke(c, '#c9955a', INK, 4);
  c.fillStyle = o.tape || '#e8d8a8'; c.fillRect(-12, -60, 24, 116); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-12, -60, 24, 116);
  rr(c, 20, -40, 60, 38, 3); fillStroke(c, '#fbf7ec', INK, 2); c.fillStyle = '#7a8090'; for (let i = 0; i < 3; i++) c.fillRect(26, -32 + i * 10, 46, 4); if (o.label) T(c, o.label, -50, 26, '22px "Lilita One"', INK); c.restore(); }
// a popcorn tin (Jong's hiding place)
export function popcornTin(c, x, y, s = 1, lidOpen = 0) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -90, -120, 180, 220, 10); fillStroke(c, '#d43a3a', INK, 5);
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fbf3e6' : '#d43a3a'; c.fillRect(-86 + i * 34.4, -116, 34.4, 212); } c.strokeStyle = INK; c.lineWidth = 5; rr(c, -90, -120, 180, 220, 10); c.stroke();
  rr(c, -70, -40, 140, 64, 8); fillStroke(c, '#f4c542', INK, 4); T(c, 'POPCORN', 0, -8, '30px "Lilita One"', RED);
  c.save(); c.translate(-96, -124); c.rotate(-lidOpen * 0.9); rr(c, 0, -14, 192, 22, 8); fillStroke(c, '#b02a2a', INK, 4); c.restore(); c.restore(); }

// ---------- PART card (Ember-style roman numeral acts) ----------
// n = 'I'..'VI', title = the part name, L = local seconds. A dark case-file folder slides in, the numeral stamps, the title types.
export function partCard(c, t, L, n, title, icon) {
  bg(c, '#1d2029'); c.fillStyle = 'rgba(255,255,255,.03)'; for (let x = -400; x < W + 400; x += 80) c.fillRect(x, -400, 3, H + 800);
  glowSpot(c, W / 2, H / 2 - 40, 1000, 'rgba(240,200,120,.10)');
  const p = easeOut(clamp(L / 0.6)); c.save(); c.translate(W / 2, H / 2 + (1 - p) * 60); c.rotate(-0.015 + Math.sin(L * 0.5) * 0.003); c.globalAlpha = p;
  c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, -628, -318, 1280, 660, 10); c.fill();
  rr(c, -560, -360, 340, 70, 10); fillStroke(c, '#c9a46a', INK, 4);           // folder tab
  rr(c, -640, -330, 1280, 660, 10); fillStroke(c, '#d8b67a', INK, 5);
  c.fillStyle = 'rgba(120,80,30,.12)'; for (let i = 0; i < 40; i++) c.fillRect(-620 + hash(i) * 1220, -300 + hash(i + 9) * 600, 3, 3);
  T(c, 'CASE FILE', -390, -347, '900 30px "Nunito"', '#5a3e1c');
  // roman numeral, stamped
  const sp = clamp((L - 0.25) / 0.25); if (sp > 0) { c.save(); c.translate(-330, -40); c.rotate(-0.08); c.scale(1.8 - 0.8 * sp, 1.8 - 0.8 * sp); c.globalAlpha = sp;
    c.strokeStyle = RED; c.lineWidth = 12; rr(c, -170, -150, 340, 300, 16); c.stroke(); T(c, n, 0, 10, '230px "Lilita One"', RED); c.restore(); }
  // title, typed letter by letter
  const ch = Math.floor(clamp((L - 0.6) / 1.1) * title.length + 0.999), shown = title.slice(0, ch);
  const words = shown.split(' '), lines = []; let cur = ''; c.font = '96px "Lilita One"';
  words.forEach(w => { const nx = cur ? cur + ' ' + w : w; if (c.measureText(nx).width > 640 && cur) { lines.push(cur); cur = w; } else cur = nx; }); if (cur) lines.push(cur);
  lines.forEach((ln, i) => T(c, ln, -60, -60 + i * 110 - (lines.length - 1) * 40, '96px "Lilita One"', INK, 'left'));
  T(c, 'PART ' + ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'][['', 'I', 'II', 'III', 'IV', 'V', 'VI'].indexOf(n)], -58, -230, '900 40px "Nunito"', '#7a5a2c', 'left');
  if (icon) { c.save(); c.translate(460, 200); c.rotate(0.08); icon(c, t, L); c.restore(); }
  c.restore();
}

// ---------- the crown (the "title" of dark web king that passes from one owner to the next) ----------
export function crown(c, x, y, s = 1, rot = 0, glow = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  if (glow) glowSpot(c, 0, 0, 160, `rgba(255,210,90,${0.35 * glow})`);
  c.beginPath(); c.moveTo(-70, 40); c.lineTo(-80, -30); c.lineTo(-40, 5); c.lineTo(0, -50); c.lineTo(40, 5); c.lineTo(80, -30); c.lineTo(70, 40); c.closePath(); fillStroke(c, '#f2b632', INK, 5);
  rr(c, -74, 30, 148, 26, 6); fillStroke(c, '#d99a1e', INK, 4);
  [[-80, -30, '#d9483b'], [0, -50, '#3a7bd5'], [80, -30, '#3fae5e']].forEach(([a, b, col]) => { c.beginPath(); c.arc(a, b, 11, 0, 7); fillStroke(c, col, INK, 3); });
  [-40, 0, 40].forEach(a => { c.beginPath(); c.arc(a, 43, 7, 0, 7); fillStroke(c, '#fbf3e6', INK, 2); });
  c.restore();
}

// ---------- The Wall of Kings: one corkboard that fills up across the video ----------
// KINGS = every card, in order. state(i) returns what the card shows at that point in the story.
// opts.upTo = how many cards are pinned (0..7); opts.fates = { idx: k 0..1 } animates a fate stamp landing; opts.reveal = index whose silhouette turns into the face
export const KINGS = [
  { who: ROSS, name: 'DREAD PIRATE ROBERTS', market: 'SILK ROAD', fate: 'LIFE' },
  { who: BENTHALL, name: 'DEFCON', market: 'SILK ROAD 2', fate: 'ARRESTED' },
  { who: CAZES, name: 'ALPHA02', market: 'ALPHABAY', fate: 'DEAD' },
  { who: XENNT, name: 'THE BUNKER', market: 'CYBERBUNKER', fate: '5 YRS 9 MO' },
  { who: MOISEYEV, name: 'THE FOUNDER?', market: 'HYDRA', fate: 'LIFE' },
  { who: HOROSHEV, name: 'LOCKBITSUPP', market: 'LOCKBIT', fate: 'WANTED' },
  { who: LIN, name: 'PHARAOH', market: 'INCOGNITO', fate: '30 YEARS' },
];
export function wallOfKings(c, t, L, opts = {}) {
  const upTo = opts.upTo ?? KINGS.length, sil = opts.silhouette || {}, fates = opts.fates || {};
  c.fillStyle = '#3a2a22'; c.fillRect(-400, -400, W + 800, H + 800);
  rr(c, 40, 40, W - 80, H - 80, 10); fillStroke(c, '#5b3f2b', INK, 4);
  c.drawImage(cached('wok-cork', 880, 460, (g) => { g.fillStyle = '#b08a5a'; g.fillRect(0, 0, 880, 460); const r = rng(61); for (let i = 0; i < 2400; i++) { g.fillStyle = r() > .5 ? 'rgba(90,60,30,.28)' : 'rgba(230,200,150,.2)'; g.fillRect(r() * 880, r() * 460, 1 + r() * 2, 1 + r() * 2); } }), 80, 80, W - 160, H - 160);
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(80, 80, W - 160, H - 160);
  T(c, opts.title || 'KINGS OF THE DARK WEB', W / 2, 165, '64px "Lilita One"', '#2a1c14');
  const pos = (i) => i < 4 ? [420 + i * 360, 450] : [1320 - (i - 4) * 360, 815];
  // red string joining pinned cards
  c.strokeStyle = '#b3261e'; c.lineWidth = 4; c.beginPath();
  for (let i = 0; i < Math.min(upTo, KINGS.length); i++) { const [x, y] = pos(i); i ? c.lineTo(x, y - 146) : c.moveTo(x, y - 146); } c.stroke();
  KINGS.forEach((K, i) => {
    if (i >= upTo) { if (i === upTo && opts.nextBlank) { const [x, y] = pos(i); c.save(); c.translate(x, y); c.rotate(i % 2 ? 0.03 : -0.03); rr(c, -120, -160, 240, 312, 6); fillStroke(c, 'rgba(240,230,210,.35)', 'rgba(38,33,31,.5)', 3); T(c, '?', 0, -10, '150px "Lilita One"', 'rgba(38,33,31,.45)'); c.restore(); } return; }
    const [x, y] = pos(i), pin = opts.pinAt && opts.pinAt[i] != null ? clamp((L - opts.pinAt[i]) / 0.35) : 1; if (pin <= 0) return;
    c.save(); c.translate(x, y); c.rotate(i % 2 ? 0.03 : -0.03); const sc = 1.2 - 0.2 * easeOut(pin); c.scale(sc, sc); c.globalAlpha = clamp(pin * 2);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-112, -150, 240, 312);
    rr(c, -120, -160, 240, 312, 6); fillStroke(c, PAPER, INK, 3);
    c.fillStyle = sil[i] ? '#2a2f3d' : '#9fc0cf'; c.fillRect(-104, -144, 208, 180);
    c.save(); c.beginPath(); c.rect(-104, -144, 208, 180); c.clip(); c.translate(0, -62); c.scale(1.0, 1.0);
    if (sil[i]) { c.fillStyle = '#11131a'; c.beginPath(); c.arc(0, -40, 58, 0, 7); c.fill(); c.fillRect(-80, 10, 160, 120); T(c, '?', 0, -36, '80px "Lilita One"', '#4a5266'); }
    else drawChar(c, { ...K.who, x: 0, y: 0, headOnly: true, qaSkip: true, mood: 'neutral' }, 0);
    c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-104, -144, 208, 180);
    T(c, K.market, 0, 74, '36px "Lilita One"', INK); T(c, K.name, 0, 116, `700 ${K.name.length > 14 ? 25 : 30}px "Caveat"`, '#6b5a4a');
    c.beginPath(); c.arc(0, -146, 10, 0, 7); fillStroke(c, '#c7342a', INK, 2.5);
    const fk = fates[i] ?? (opts.showFates ? 1 : 0); if (fk > 0) stamp(c, K.fate, 0, -4, fk, -0.14, '#c7342a', K.fate.length > 6 ? 34 : 44);
    c.restore();
  });
}
export { glowSpot };
