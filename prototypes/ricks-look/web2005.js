// Early-web props and screen drawers (2004-2007 social sites, dial-up era computers, a web company's server floor). First used by
// Sluth 030 (million friends). Every 3D prop is a Group, front toward +z, base on y = 0, chunky and saturated to sit with the sticky
// cast and the Blender-baked sets. The site drawn here is an invented plain layout: plain words only, no real logos.
//   crt(T, o)              a beige 2000s CRT monitor (o.w screen width 0.34 m); userData.draw(fn, key) paints the screen
//   tower(T, o)            a beige (o.color) PC tower, 0.19 x 0.44 x 0.45
//   evidenceBox(T, o)      an open cardboard evidence box with a printed label (o.w 0.5, o.h 0.34, o.d 0.4); userData.top = inside top y
//   lever(T, o)            a big red power lever on a pivot: userData.set(k) swings it 0 = up (ON) .. 1 = down (OFF), through +z
//   beacon(T, o)           a red rotating warning light (dome + two sweeping beams): userData.spin(t, on 0..1)
//   card(T, o)             a sheet of card or paper (o.w, o.h, o.px): userData.draw(fn, key)
// Canvas drawers (ctx, w, h, ...): drawAvatar, drawProfile, drawPopup, drawCounter, drawSpread, drawGraph, drawScrub, drawLockers,
// drawDown, drawSentence, drawComputer, drawVerdict, drawStamp, num. Pure functions of their arguments: nothing here keeps time.
import { screenTex } from './crime2020.js';
const C = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.6, ...o });
const INK = '#17121c', BLUE = '#1d3f9e', SKY = '#e8f0ff', YEL = '#ffd23a', RED = '#ff3b30', GREEN = '#2fd06a', PINK = '#ff5fb0';
export const PAL = { INK, BLUE, SKY, YEL, RED, GREEN, PINK };
export const num = (n) => Math.round(n).toLocaleString('en-US');
const font = (x, s, c = '#fff', wgt = 800, fam = 'Poppins') => { x.font = `${wgt} ${s}px ${fam}`; x.fillStyle = c; };
const txt = (x, s, c, t, X0, Y0, al = 'center', wgt = 800) => { font(x, s, c, wgt); x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, X0, Y0); };
const outl = (x, s, c, t, X0, Y0, al = 'center') => { font(x, s, c); x.textAlign = al; x.textBaseline = 'alphabetic'; x.lineWidth = s * 0.16; x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText(t, X0, Y0); x.fillText(t, X0, Y0); };
const rr = (x, X0, Y0, w, h, r, fill, stroke, lw = 4) => { x.beginPath(); x.roundRect(X0, Y0, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.stroke(); } };
const fit = (x, s, t, maxW, wgt = 800) => { font(x, s, '#000', wgt); const m = x.measureText(t).width; return m > maxW ? s * maxW / m : s; };
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// ------------------------------------------------------------------ 3D props
export function crt(T, o = {}) { const g = new T.Group(); g.name = 'crt'; const sw = o.w ?? 0.34, sh = sw * 0.76, bw = sw * 1.3, bh = sh * 1.45, dep = sw * 1.15, beige = C(T, o.color || '#e4dcc4', { roughness: 0.55 });
  const front = new T.Mesh(new T.BoxGeometry(bw, bh, 0.06), beige); front.position.set(0, 0.07 + bh / 2, 0); g.add(front);
  const back = new T.Mesh(new T.BoxGeometry(bw * 0.78, bh * 0.8, dep * 0.8), beige); back.position.set(0, 0.07 + bh * 0.5, -dep * 0.45); g.add(back);
  const neck = new T.Mesh(new T.CylinderGeometry(sw * 0.18, sw * 0.26, 0.07, 18), beige); neck.position.set(0, 0.035, -dep * 0.2); g.add(neck);
  const foot = new T.Mesh(new T.CylinderGeometry(sw * 0.42, sw * 0.46, 0.02, 24), beige); foot.position.set(0, 0.01, -dep * 0.2); g.add(foot);
  const bez = new T.Mesh(new T.BoxGeometry(sw * 1.06, sh * 1.08, 0.01), C(T, '#2a2830', { roughness: 0.4 })); bez.position.set(0, 0.07 + bh * 0.54, 0.031); g.add(bez);
  const s = screenTex(T, o.px ?? 512, Math.round((o.px ?? 512) * 0.76)), scr = new T.Mesh(new T.PlaneGeometry(sw, sh), new T.MeshBasicMaterial({ map: s.t, toneMapped: false })); scr.position.set(0, 0.07 + bh * 0.54, 0.037); scr.userData.noInk = true; g.add(scr);
  const led = new T.Mesh(new T.BoxGeometry(0.018, 0.008, 0.004), new T.MeshBasicMaterial({ color: '#3cff6a' })); led.position.set(bw * 0.38, 0.07 + bh * 0.08, 0.032); g.add(led);
  s.x.fillStyle = '#1a3a7a'; s.x.fillRect(0, 0, s.c.width, s.c.height); s.t.needsUpdate = true;
  let last = null; g.userData = { s, scr, h: 0.07 + bh, draw(fn, key) { if (key !== undefined && key === last) return; last = key; fn(s.x, s.c.width, s.c.height); s.t.needsUpdate = true; } };
  return fin(g); }
export function tower(T, o = {}) { const g = new T.Group(); g.name = 'tower'; const m = C(T, o.color || '#e4dcc4', { roughness: 0.55 });
  const b = new T.Mesh(new T.BoxGeometry(0.19, 0.44, 0.45), m); b.position.y = 0.22; g.add(b);
  const bay = C(T, '#cfc6ac'); for (let i = 0; i < 2; i++) { const d = new T.Mesh(new T.BoxGeometry(0.15, 0.04, 0.01), bay); d.position.set(0, 0.36 - i * 0.055, 0.226); g.add(d); }
  const pw = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.01, 14), C(T, '#3a3a44')); pw.rotation.x = Math.PI / 2; pw.position.set(0, 0.14, 0.227); g.add(pw);
  return fin(g); }
export function evidenceBox(T, o = {}) { const g = new T.Group(); g.name = 'evidenceBox'; const W = o.w ?? 0.5, H = o.h ?? 0.34, D = o.d ?? 0.4, th = 0.012, card = C(T, '#c99a5c', { roughness: 0.9 }), cardD = C(T, '#a87a44', { roughness: 0.9 });
  const add = (w, h, d, x, y, z, m = card) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); g.add(q); return q; };
  add(W, th, D, 0, th / 2, 0, cardD); add(W, H, th, 0, H / 2, D / 2 - th / 2); add(W, H, th, 0, H / 2, -D / 2 + th / 2); add(th, H, D, W / 2 - th / 2, H / 2, 0); add(th, H, D, -W / 2 + th / 2, H / 2, 0);
  // flaps folded out
  for (const s of [-1, 1]) { const f = add(W * 0.98, th * 0.8, D * 0.42, 0, H, s * (D / 2 + D * 0.18), cardD); f.rotation.x = s * 0.35; f.position.y = H + 0.03; }
  // label
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#c8261c'; x.fillRect(0, 0, 256, 34);
  txt(x, 26, '#fff', 'EVIDENCE', 128, 26); x.fillStyle = '#8a8590'; for (let i = 0; i < 3; i++) x.fillRect(22, 56 + i * 22, 212 - i * 40, 8);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const lab = new T.Mesh(new T.PlaneGeometry(W * 0.56, W * 0.28), new T.MeshStandardMaterial({ map: t, roughness: 0.9 })); lab.position.set(0, H * 0.55, D / 2 + 0.002); lab.userData.noInk = true; g.add(lab);
  g.userData = { top: H * 0.55, W, H, D }; return fin(g); }
export function lever(T, o = {}) { const g = new T.Group(); g.name = 'lever'; const L = o.len ?? 0.34, red = C(T, '#e2261c', { roughness: 0.35 }), steel = C(T, '#8a929c', { metalness: 0.5, roughness: 0.4 });
  const hub = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.06, 18), steel); hub.rotation.z = Math.PI / 2; g.add(hub);
  const arm = new T.Group(); g.add(arm); const rod = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, L, 12), steel); rod.position.y = L / 2; arm.add(rod);
  const grip = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.12, 16), red); grip.rotation.z = Math.PI / 2; grip.position.y = L; arm.add(grip);
  const knob = new T.Mesh(new T.SphereGeometry(0.036, 16, 12), red); knob.position.set(0.075, L, 0); arm.add(knob);
  g.userData = { arm, grip: () => grip.getWorldPosition(new T.Vector3()), set(k) { arm.rotation.x = Math.PI * Math.max(0, Math.min(1, k)); } }; return fin(g); }
export function beacon(T, o = {}) { const g = new T.Group(); g.name = 'beacon'; const col = o.color || '#ff3020';
  const dome = new T.Mesh(new T.SphereGeometry(0.07, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: col })); g.add(dome);
  const beamM = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  const spin = new T.Group(); g.add(spin); for (const s of [0, Math.PI]) { const b = new T.Mesh(new T.ConeGeometry(0.55, 2.4, 20, 1, true), beamM); b.rotation.z = Math.PI / 2; b.position.x = 1.2; const h = new T.Group(); h.rotation.y = s; h.add(b); spin.add(h); }
  g.traverse(q => { q.userData.noInk = q.userData.noCheck = q.userData.noFit = true; q.userData.noDepth = true; });
  g.userData = { spin(t, on = 1) { spin.rotation.y = t * 5.5; spin.visible = on > 0.02; beamM.opacity = 0.22 * on; dome.material.color.set(col).multiplyScalar(0.35 + 0.65 * on * (0.75 + 0.25 * Math.sin(t * 11))); } }; return g; }
export function card(T, o = {}) { const g = new T.Group(); g.name = 'card'; const w = o.w ?? 0.3, h = o.h ?? 0.4, px = o.px ?? 512, ph = Math.round(px * h / w);
  const s = screenTex(T, px, ph); s.x.fillStyle = '#fbfaf4'; s.x.fillRect(0, 0, px, ph); s.t.needsUpdate = true;
  const face = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: s.t, roughness: 0.9, emissive: '#ffffff', emissiveMap: s.t, emissiveIntensity: o.glow ?? 0.3 })); face.userData.noInk = true; g.add(face);
  const back = new T.Mesh(new T.BoxGeometry(w * 1.01, h * 1.01, 0.004), C(T, o.back || '#e8e4d8', { roughness: 0.95 })); back.position.z = -0.003; g.add(back);
  let last = null; g.userData = { s, face, w, h, draw(fn, key) { if (key !== undefined && key === last) return; last = key; fn(s.x, px, ph); s.t.needsUpdate = true; } };
  return fin(g); }
function fin(g) { g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return g; }

// ------------------------------------------------------------------ screen drawers
// a cartoon profile picture: round head, hair cap, two dots and a smile (o.hair, o.skin, o.bg, o.shirt)
export function drawAvatar(x, cx, cy, r, o = {}) { x.save(); x.fillStyle = o.bg || '#9fd0ff'; x.beginPath(); x.roundRect(cx - r, cy - r, 2 * r, 2 * r, r * 0.18); x.fill();
  x.beginPath(); x.roundRect(cx - r, cy - r, 2 * r, 2 * r, r * 0.18); x.clip();
  x.fillStyle = o.shirt || '#ff7a1a'; x.beginPath(); x.ellipse(cx, cy + r * 1.05, r * 0.8, r * 0.55, 0, 0, 7); x.fill();
  x.fillStyle = o.skin || '#fbf3e8'; x.beginPath(); x.ellipse(cx, cy - r * 0.05, r * 0.5, r * 0.56, 0, 0, 7); x.fill(); x.lineWidth = r * 0.06; x.strokeStyle = INK; x.stroke();
  x.fillStyle = o.hair || '#2a1a14'; x.beginPath(); x.ellipse(cx, cy - r * 0.38, r * 0.52, r * 0.3, 0, Math.PI, 0); x.fill();
  x.fillStyle = INK; x.beginPath(); x.arc(cx - r * 0.17, cy - r * 0.04, r * 0.06, 0, 7); x.arc(cx + r * 0.17, cy - r * 0.04, r * 0.06, 0, 7); x.fill();
  x.lineWidth = r * 0.06; x.beginPath(); x.arc(cx, cy + r * 0.12, r * 0.18, 0.2, Math.PI - 0.2); x.stroke(); x.restore(); }
// "+1 FRIEND" style pop-up bubble; k 0..1 scales it in
export function drawPopup(x, cx, cy, s, text, k = 1, col = GREEN) { if (k <= 0) return; x.save(); x.translate(cx, cy); const z = Math.min(1, k * 1.6) * (1 + 0.25 * Math.sin(Math.min(1, k * 1.6) * Math.PI)); x.scale(z, z);
  font(x, s, '#fff'); const tw = x.measureText(text).width; rr(x, -tw / 2 - s * 0.45, -s * 0.85, tw + s * 0.9, s * 1.35, s * 0.4, col, INK, s * 0.12); txt(x, s, '#fff', text, 0, s * 0.22); x.restore(); }
// a rubber stamp word
export function drawStamp(x, cx, cy, s, word, k = 1, col = RED, rot = -0.12) { if (k <= 0) return; x.save(); x.translate(cx, cy); x.rotate(rot); const z = 1 + 0.6 * (1 - Math.min(1, k)); x.scale(z, z); x.globalAlpha = Math.min(1, k * 1.5);
  font(x, s, col); x.textAlign = 'center'; x.textBaseline = 'middle'; const tw = x.measureText(word).width; x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.roundRect(-tw / 2 - s * 0.3, -s * 0.72, tw + s * 0.6, s * 1.44, s * 0.15); x.fill();
  x.lineWidth = s * 0.12; x.strokeStyle = col; x.stroke(); x.fillStyle = col; x.fillText(word, 0, s * 0.04); x.restore(); }
// the browser frame all the site screens sit in; returns the content box [x, y, w, h]
function browser(x, w, h, addr, o = {}) { x.fillStyle = o.bg || '#f4f6fb'; x.fillRect(0, 0, w, h); const bh = h * 0.1; x.fillStyle = '#c9d2e4'; x.fillRect(0, 0, w, bh);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(bh * 0.5 + i * bh * 0.55, bh * 0.5, bh * 0.17, 0, 7); x.fill(); });
  rr(x, bh * 2.1, bh * 0.18, w - bh * 2.4, bh * 0.64, bh * 0.32, '#fff'); txt(x, bh * 0.4, '#3a4660', addr, bh * 2.35, bh * 0.64, 'left', 600); return [0, bh, w, h - bh]; }
// the invented social site's header (plain words, no logo)
function siteBar(x, X0, Y0, w, h) { x.fillStyle = '#1d3f9e'; x.fillRect(X0, Y0, w, h); txt(x, h * 0.56, '#fff', 'MySpace', X0 + h * 0.4, Y0 + h * 0.7, 'left'); font(x, h * 0.3, '#bcd0ff', 600); x.textAlign = 'right'; x.fillText('a place for friends', X0 + w - h * 0.4, Y0 + h * 0.66); }
// a profile page. o: { name, friends, flashy 0..1, code 0..1 (typed share of the hidden line), codeHL 0..1, hero 0..1 (the line written on the page),
//   about: [lines], visitor: { x, y, k } (0..1 of the content box; k fades in), pops: [{ x, y, k, text }], stamp: [word, k], t (sparkle phase), avatar {}, big (counter size) }
export function drawProfile(x, w, h, o = {}) { const [, by] = browser(x, w, h, 'www.myspace.example/' + (o.name || 'samy').toLowerCase()); const bh = h * 0.09; siteBar(x, 0, by, w, bh);
  const top = by + bh, H2 = h - top, fl = o.flashy || 0, t = o.t || 0;
  if (fl > 0) { const g = x.createLinearGradient(0, top, w, h); const hue = (t * 60) % 360; g.addColorStop(0, `hsl(${hue},90%,62%)`); g.addColorStop(0.5, `hsl(${(hue + 120) % 360},90%,62%)`); g.addColorStop(1, `hsl(${(hue + 240) % 360},90%,62%)`);
    x.globalAlpha = fl; x.fillStyle = g; x.fillRect(0, top, w, H2); x.globalAlpha = 1; } else { x.fillStyle = '#eef3fb'; x.fillRect(0, top, w, H2); }
  const pad = w * 0.03, lw = w * 0.36, pr = Math.min(lw * 0.34, H2 * 0.2);
  // left column: picture, name, online
  rr(x, pad, top + pad, lw, H2 - 2 * pad, w * 0.012, 'rgba(255,255,255,.92)', '#9fb0d0', 2);
  drawAvatar(x, pad + lw / 2, top + pad + pr * 1.25, pr, o.avatar || {});
  const ns = fit(x, H2 * 0.085, o.name || 'samy', lw * 0.9); txt(x, ns, fl > 0.5 ? `hsl(${(t * 90) % 360},80%,45%)` : '#1d2a4a', o.name || 'samy', pad + lw / 2, top + pad + pr * 2.75);
  txt(x, H2 * 0.05, '#1e8a44', 'Online Now!', pad + lw / 2, top + pad + pr * 2.75 + H2 * 0.08, 'center', 700);
  // friends box
  const fx = pad + lw / 2, fy = top + pad + pr * 2.75 + H2 * 0.16; rr(x, pad + lw * 0.08, fy, lw * 0.84, H2 * 0.3, w * 0.01, '#1d3f9e'); txt(x, H2 * 0.05, '#bcd0ff', 'FRIENDS', fx, fy + H2 * 0.075);
  const n = num(o.friends ?? 73), cs = fit(x, H2 * (o.big ?? 0.14), n, lw * 0.76); outl(x, cs, YEL, n, fx, fy + H2 * 0.23);
  // right column: about me, the hidden line, the hero line
  const rx = pad * 2 + lw, rw = w - rx - pad; rr(x, rx, top + pad, rw, H2 - 2 * pad, w * 0.012, 'rgba(255,255,255,.94)', '#9fb0d0', 2);
  x.fillStyle = '#ffb02a'; x.fillRect(rx, top + pad, rw, H2 * 0.09); txt(x, H2 * 0.055, '#fff', (o.name || 'samy') + "'s About Me:", rx + rw * 0.04, top + pad + H2 * 0.065, 'left');
  const lines = o.about || ['loves music and pizza', 'up late making websites', 'add me!!'], ls = H2 * 0.052; let y = top + pad + H2 * 0.17;
  for (const l of lines) { txt(x, ls, '#3a4660', l, rx + rw * 0.05, y, 'left', 600); y += ls * 1.45; }
  if (o.code > 0) { const CODE = '<div id=mycode style="...">', k = Math.min(1, o.code), sh = CODE.slice(0, Math.ceil(CODE.length * k)), cy = y + ls * 0.3;
    const hl = o.codeHL ?? 1; x.fillStyle = `rgba(255,210,58,${0.25 + 0.6 * hl})`; x.fillRect(rx + rw * 0.03, cy - ls * 0.95, rw * 0.94, ls * 1.45);
    font(x, fit(x, ls * 1.05, CODE, rw * 0.88, 700) , '#b0202a', 700, 'monospace'); x.font = `700 ${fit(x, ls * 1.05, CODE, rw * 0.88, 700)}px monospace`; x.textAlign = 'left'; x.fillStyle = '#b0202a'; x.fillText(sh + (k < 1 && Math.floor(t * 4) % 2 ? '|' : ''), rx + rw * 0.05, cy); y = cy + ls * 1.6; }
  if (o.hero > 0) { const H_ = '...but most of all,', H2_ = 'Sammy is my hero', k = Math.min(1, o.hero), s2 = fit(x, ls * 1.25, H2_, rw * 0.9);
    txt(x, ls, '#3a4660', H_.slice(0, Math.ceil(H_.length * Math.min(1, k * 2))), rx + rw * 0.05, y + ls * 0.4, 'left', 700);
    if (k > 0.5) { const q = (k - 0.5) * 2; x.save(); x.globalAlpha = Math.min(1, q * 2); outl(x, s2 * (1 + 0.25 * Math.sin(Math.min(1, q * 1.4) * Math.PI)), RED, H2_.slice(0, Math.ceil(H2_.length * Math.min(1, q * 1.5))), rx + rw * 0.05, y + ls * 2.0, 'left'); x.restore(); } }
  if (fl > 0.3) for (let i = 0; i < 16; i++) { const a = hash(i) * w, b = top + hash(i + 50) * H2, p = (t * 2 + hash(i + 9)) % 1, s = w * 0.022 * Math.sin(p * Math.PI) * fl; star(x, a, b, s, ['#fff', YEL, PINK][i % 3]); }
  if (o.visitor && o.visitor.k > 0) { const v = o.visitor; x.save(); x.globalAlpha = Math.min(1, v.k * 3); cursor(x, v.x * w, top + v.y * H2, H2 * 0.08); x.restore(); }
  for (const p of o.pops || []) drawPopup(x, p.x * w, top + p.y * H2, H2 * 0.06, p.text || '+1 FRIEND', p.k, p.col);
  if (o.stamp && o.stamp[1] > 0) drawStamp(x, w * 0.5, top + H2 * 0.55, H2 * 0.13, o.stamp[0], o.stamp[1], o.stamp[2] || RED); }
function star(x, cx, cy, s, col) { if (s <= 0) return; x.save(); x.translate(cx, cy); x.fillStyle = col; x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.35 : s; const a = i * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.restore(); }
function cursor(x, cx, cy, s) { x.save(); x.translate(cx, cy); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = s * 0.1; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, s); x.lineTo(s * 0.28, s * 0.74); x.lineTo(s * 0.5, s * 1.1); x.lineTo(s * 0.64, s * 1.02); x.lineTo(s * 0.44, s * 0.68); x.lineTo(s * 0.74, s * 0.68); x.closePath(); x.fill(); x.stroke(); x.restore(); }
// one huge friend counter on the site colours (o.label, o.k pulse 0..1)
export function drawCounter(x, w, h, n, o = {}) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d3f9e'); g.addColorStop(1, '#3a6ad8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(0, i * h / 12, w, h / 24); }
  txt(x, h * 0.1, '#bcd0ff', o.label || 'FRIENDS', w / 2, h * 0.24); const s = num(n), cs = fit(x, h * 0.36, s, w * 0.9); const p = 1 + 0.08 * (o.k || 0); outl(x, cs * p, YEL, s, w / 2, h * 0.64 + cs * 0.12);
  for (const q of o.pops || []) drawPopup(x, q.x * w, q.y * h, h * 0.065, q.text || '+1 FRIEND', q.k, q.col); }
// a grid of little profile cards catching the line one after another, spreading from card `seed` (k 0..1); o.stamp, o.title, o.cleaned (0..1 wipes them back)
export function drawSpread(x, w, h, k, o = {}) { x.fillStyle = o.bg || '#13235a'; x.fillRect(0, 0, w, h); const cols = o.cols || 6, rows = o.rows || 5, th = o.title ? h * 0.13 : 0;
  if (o.title) outl(x, th * 0.6, '#fff', o.title, w / 2, th * 0.75);
  const cw = w / cols, ch = (h - th) / rows, sc = o.seed ?? Math.floor(cols * rows / 2), sx = sc % cols, sy = Math.floor(sc / cols), maxD = Math.hypot(Math.max(sx, cols - 1 - sx), Math.max(sy, rows - 1 - sy));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const d = Math.hypot(i - sx, j - sy) / (maxD || 1) + hash(i + j * 31) * 0.12, on = k * 1.12 - d, X0 = i * cw + cw * 0.06, Y0 = th + j * ch + ch * 0.06, W2 = cw * 0.88, H2 = ch * 0.88;
    const lit = on > 0, cl = o.cleaned !== undefined && (hash(i * 7 + j) < o.cleaned), rv = o.reveal === undefined ? 1 : Math.min(1, Math.max(0, (o.reveal * 1.15 - (j * cols + i) / (cols * rows)) * 8));
    if (rv <= 0) continue; x.save(); x.translate(X0 + W2 / 2, Y0 + H2 / 2); x.scale(rv, rv); x.translate(-X0 - W2 / 2, -Y0 - H2 / 2);
    rr(x, X0, Y0, W2, H2, W2 * 0.08, lit && !cl ? '#fff4f4' : '#f4f6fb', lit && !cl ? RED : '#9fb0d0', lit && !cl ? W2 * 0.05 : W2 * 0.02);
    x.fillStyle = '#1d3f9e'; x.fillRect(X0, Y0, W2, H2 * 0.16);
    drawAvatar(x, X0 + W2 * 0.25, Y0 + H2 * 0.42, Math.min(W2, H2) * 0.16, { hair: ['#2a1a14', '#7a4a20', '#d8b060', '#1a1214'][(i + j) % 4], bg: ['#9fd0ff', '#ffd0e0', '#d0ffd8', '#fff0a8'][(i * 3 + j) % 4], shirt: ['#ff7a1a', '#3a8ae0', '#2fd06a', '#e03a8a'][(i + 2 * j) % 4] });
    x.fillStyle = '#c3cde0'; x.fillRect(X0 + W2 * 0.48, Y0 + H2 * 0.3, W2 * 0.42, H2 * 0.07); x.fillRect(X0 + W2 * 0.48, Y0 + H2 * 0.45, W2 * 0.32, H2 * 0.07);
    if (lit && !cl) { const q = Math.min(1, on * 6); x.save(); x.globalAlpha = q; font(x, H2 * 0.13, RED); x.textAlign = 'center'; const s = fit(x, H2 * 0.15, 'Sammy is my hero', W2 * 0.86); font(x, s, RED); x.fillText('Sammy is my hero', X0 + W2 / 2, Y0 + H2 * 0.84); x.restore(); }
    if (cl) { x.strokeStyle = GREEN; x.lineWidth = W2 * 0.06; x.beginPath(); x.moveTo(X0 + W2 * 0.62, Y0 + H2 * 0.78); x.lineTo(X0 + W2 * 0.72, Y0 + H2 * 0.88); x.lineTo(X0 + W2 * 0.9, Y0 + H2 * 0.62); x.stroke(); } x.restore(); }
  if (o.counter !== undefined) { const s = num(o.counter), cs = fit(x, h * 0.13, s, w * 0.6); rr(x, w * 0.18, h * 0.82, w * 0.64, h * 0.15, h * 0.04, 'rgba(20,30,80,.9)', YEL, h * 0.012); outl(x, cs, YEL, s, w / 2, h * 0.935); }
  if (o.stamp && o.stamp[1] > 0) drawStamp(x, w / 2, th + (h - th) * 0.5, h * 0.12, o.stamp[0], o.stamp[1], o.stamp[2] || RED); }
// the site's traffic graph on the big wall screen: rises, spikes at k 0.5, then the screen drops to SITE OFFLINE at `off` (0..1)
export function drawGraph(x, w, h, k, off = 0, o = {}) { x.fillStyle = '#0c1838'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b2c64'; x.fillRect(0, 0, w, h * 0.13); txt(x, h * 0.075, '#bcd0ff', o.title || 'SITE TRAFFIC', w * 0.04, h * 0.095, 'left');
  x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 2; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(w * 0.05, h * (0.15 + i * 0.13)); x.lineTo(w * 0.95, h * (0.15 + i * 0.13)); x.stroke(); }
  const N = 60, f = (u) => 0.12 + 0.06 * Math.sin(u * 19) + (u > 0.55 ? Math.pow((u - 0.55) / 0.45, 2.2) * 0.85 : 0); x.strokeStyle = off > 0 ? RED : GREEN; x.lineWidth = h * 0.014; x.beginPath();
  for (let i = 0; i <= N * Math.min(1, k); i++) { const u = i / N, X0 = w * (0.05 + 0.9 * u), Y0 = h * (0.92 - 0.72 * Math.min(1, f(u))); i ? x.lineTo(X0, Y0) : x.moveTo(X0, Y0); } x.stroke();
  if (k > 0.6) { const q = Math.min(1, (k - 0.6) * 3); x.globalAlpha = q * (1 - off); outl(x, h * 0.1, YEL, '⚠ OVERLOAD', w * 0.7, h * 0.3); x.globalAlpha = 1; }
  if (off > 0) { x.fillStyle = `rgba(10,10,20,${0.85 * Math.min(1, off * 2)})`; x.fillRect(0, 0, w, h); const s = 1 + 0.2 * Math.sin(Math.min(1, off * 2) * Math.PI); rr(x, w * 0.12, h * 0.3, w * 0.76, h * 0.4, h * 0.05, RED, INK, h * 0.02); outl(x, h * 0.18 * s, '#fff', o.offText || 'SITE OFFLINE', w / 2, h * 0.565); } }
// an engineer's screen: rows of pages, each wiped clean in turn (k 0..1), with a progress bar
export function drawScrub(x, w, h, k, o = {}) { x.fillStyle = '#0e1a30'; x.fillRect(0, 0, w, h); txt(x, h * 0.08, '#9fc0ff', o.title || 'CLEANING PAGES', w * 0.05, h * 0.12, 'left');
  const R = 7; for (let i = 0; i < R; i++) { const y = h * (0.18 + i * 0.095), done = k * (R + 2) - i > 1; rr(x, w * 0.05, y, w * 0.9, h * 0.075, h * 0.015, done ? '#16402a' : '#3a1420');
    font(x, h * 0.05, done ? GREEN : '#ff8a8a', 700, 'monospace'); x.font = `700 ${h * 0.05}px monospace`; x.textAlign = 'left'; x.fillStyle = done ? GREEN : '#ff8a8a'; x.fillText(done ? 'page ' + (1000 + i * 137) + '   clean' : 'Sammy is my hero', w * 0.08, y + h * 0.055); }
  rr(x, w * 0.05, h * 0.86, w * 0.9, h * 0.07, h * 0.02, '#22304a'); rr(x, w * 0.05, h * 0.86, w * 0.9 * Math.min(1, k), h * 0.07, h * 0.02, GREEN); }
// the school-locker analogy: a corridor of lockers, a poster glued in one and sneaking on to the next, k 0..1 (o.n lockers lit by the end)
export function drawLockers(x, w, h, k, o = {}) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffe7b0'); g.addColorStop(1, '#ffd27a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#c8823a'; x.fillRect(0, h * 0.86, w, h * 0.14); x.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 10; i++) x.fillRect(i * w / 10, h * 0.86, 3, h * 0.14);
  const N = o.n || 6, lw = w / (N + 0.4), lh = h * 0.68, y0 = h * 0.16, cols = ['#3a8ae0', '#2fb0a8', '#e0563a', '#7a5ae0', '#3a8ae0', '#2fb0a8', '#e0563a', '#7a5ae0'];
  const pos = k * (N - 1);   // the poster's place along the row
  for (let i = 0; i < N; i++) { const X0 = lw * 0.2 + i * lw; rr(x, X0, y0, lw * 0.92, lh, lw * 0.06, cols[i % cols.length], INK, lw * 0.04);
    for (let s = 0; s < 4; s++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(X0 + lw * 0.2, y0 + lh * (0.08 + s * 0.035), lw * 0.5, lh * 0.015); }
    x.fillStyle = '#dfe4ea'; x.fillRect(X0 + lw * 0.72, y0 + lh * 0.45, lw * 0.08, lh * 0.1);
    const got = i < pos - 0.05 || (i === Math.round(pos) && pos - i > -0.05);
    if (i <= Math.floor(pos + 0.0001)) { const q = Math.min(1, (pos - i) * 3 + (i === 0 ? 1 : 0)); x.save(); x.globalAlpha = Math.min(1, q + (got ? 0.3 : 0));
      rr(x, X0 + lw * 0.12, y0 + lh * 0.28, lw * 0.68, lh * 0.36, lw * 0.03, '#fff', INK, lw * 0.025); drawAvatar(x, X0 + lw * 0.46, y0 + lh * 0.4, lw * 0.16, { bg: YEL });
      const s = fit(x, lw * 0.13, 'SAMMY!', lw * 0.6); outl(x, s, RED, 'SAMMY!', X0 + lw * 0.46, y0 + lh * 0.6); x.restore();
      x.fillStyle = 'rgba(160,220,255,.7)'; for (let d = 0; d < 3; d++) { x.beginPath(); x.ellipse(X0 + lw * (0.2 + d * 0.25), y0 + lh * 0.655 + d * 3, lw * 0.035, lh * 0.03, 0, 0, 7); x.fill(); } } }
  // glue trail sliding to the next locker
  const fr = pos - Math.floor(pos); if (pos < N - 1 && fr > 0.05) { const X0 = lw * 0.2 + Math.floor(pos) * lw + lw * 0.8, X1 = X0 + lw * 0.45 * fr; x.strokeStyle = 'rgba(120,200,255,.9)'; x.lineWidth = lw * 0.06; x.lineCap = 'round'; x.beginPath(); x.moveTo(X0, y0 + lh * 0.5); x.lineTo(X1, y0 + lh * 0.5); x.stroke();
    x.save(); x.translate(X1, y0 + lh * 0.46); x.rotate(-0.2 + 0.3 * Math.sin(fr * 12)); rr(x, -lw * 0.14, -lw * 0.18, lw * 0.28, lw * 0.36, lw * 0.03, '#fff', INK, lw * 0.025); x.restore(); }
  if (o.label) outl(x, fit(x, h * 0.075, o.label, w * 0.92), '#fff', o.label, w / 2, h * 0.11); }
// the site down: a browser on a grey error page with a spinning refresh (o.t phase, o.k clicks flash)
export function drawDown(x, w, h, o = {}) { const [, by] = browser(x, w, h, 'www.myspace.example', { bg: '#dde2ea' }); const t = o.t || 0, H2 = h - by;
  x.save(); x.translate(w / 2, by + H2 * 0.36); x.rotate(t * 5); x.strokeStyle = '#7a869e'; x.lineWidth = H2 * 0.035; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, H2 * 0.11, 0, 4.6); x.stroke(); x.restore();
  outl(x, H2 * 0.12, RED, o.text || 'SITE DOWN', w / 2, by + H2 * 0.72); txt(x, H2 * 0.055, '#4a5670', o.sub || 'please try again later', w / 2, by + H2 * 0.85, 'center', 700);
  if (o.k > 0) { x.fillStyle = `rgba(255,255,255,${0.5 * o.k})`; x.fillRect(0, by, w, H2); } }
// a plain computer icon (beige CRT on a desk line); o.cross 0..1 draws a red cross over it
export function drawComputer(x, cx, cy, s, o = {}) { x.save(); x.translate(cx, cy); rr(x, -s * 0.5, -s * 0.45, s, s * 0.72, s * 0.06, '#e4dcc4', INK, s * 0.05); rr(x, -s * 0.38, -s * 0.36, s * 0.76, s * 0.5, s * 0.03, '#3a8ae0', INK, s * 0.03);
  x.fillStyle = '#e4dcc4'; x.fillRect(-s * 0.12, s * 0.27, s * 0.24, s * 0.08); rr(x, -s * 0.32, s * 0.34, s * 0.64, s * 0.08, s * 0.03, '#e4dcc4', INK, s * 0.04);
  if (o.cross > 0) { const k = Math.min(1, o.cross); x.strokeStyle = RED; x.lineWidth = s * 0.12; x.lineCap = 'round'; x.beginPath(); x.moveTo(-s * 0.6, -s * 0.55); x.lineTo(-s * 0.6 + s * 1.2 * Math.min(1, k * 2), -s * 0.55 + s * 1.05 * Math.min(1, k * 2)); x.stroke();
    if (k > 0.5) { const q = (k - 0.5) * 2; x.beginPath(); x.moveTo(s * 0.6, -s * 0.55); x.lineTo(s * 0.6 - s * 1.2 * q, -s * 0.55 + s * 1.05 * q); x.stroke(); } } x.restore(); }
// the sentence on the court screen: probation years counting up (k 0..1), then the computer crossed out (cross 0..1)
export function drawSentence(x, w, h, k, cross = 0, o = {}) { x.fillStyle = '#16244a'; x.fillRect(0, 0, w, h); x.fillStyle = '#22356a'; x.fillRect(0, 0, w, h * 0.16); txt(x, h * 0.09, '#d8e2ff', o.title || 'SENTENCE', w / 2, h * 0.115);
  const yrs = Math.min(3, Math.floor(k * 3.999)); outl(x, h * 0.2, YEL, yrs + (yrs === 1 ? ' YEAR' : ' YEARS'), w * 0.32, h * 0.52); txt(x, h * 0.08, '#fff', 'PROBATION', w * 0.32, h * 0.68);
  drawComputer(x, w * 0.76, h * 0.52, h * 0.42, { cross }); if (cross > 0.6) txt(x, h * 0.07, '#ff8a8a', 'ALMOST NO COMPUTERS', w * 0.5, h * 0.9); }
// the closing question: two panels, GENIUS on the left and IDIOT on the right; a / b 0..1 pop each one in, pick -1 | 0 | 1 lights one
export function drawVerdict(x, w, h, a = 1, b = 1, o = {}) { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h);
  const pan = (X0, col, word, k) => { if (k <= 0) return; x.save(); x.translate(X0 + w * 0.24, h * 0.5); const z = Math.min(1, k * 1.5) * (1 + 0.2 * Math.sin(Math.min(1, k * 1.5) * Math.PI)); x.scale(z, z);
    rr(x, -w * 0.22, -h * 0.42, w * 0.44, h * 0.84, w * 0.03, col, INK, w * 0.012); const s = fit(x, h * 0.2, word, w * 0.38); outl(x, s, '#fff', word, 0, s * 0.35); x.restore(); };
  pan(w * 0.02, '#2fb05a', 'GENIUS', a); pan(w * 0.5, '#e0362a', 'IDIOT?', b); if (a > 0.5 && b > 0.5) outl(x, h * 0.12, YEL, 'or', w / 2, h * 0.55); }
