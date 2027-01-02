// Casino-hack props and screen drawers (2023: a giant casino resort, its help desk and hotel tower, a teenager's bedroom). First used by
// Sluth 031 (casino phone call). Every 3D prop is a Group, front toward +z, base or grip at the origin, chunky and saturated to sit with the
// sticky cast and the Blender-baked casino2023 / helpdesk2023 / hotelhall2023 / hackerden sets. Every site, game, casino and company drawn
// here is invented: plain words only, no real logos or names.
//   headset(T, o)          a worn call-centre headset for a sticky head: add it to c.head (head frame, o.R = the head radius, 0.27 default)
//   secCam(T, o)           a ceiling security camera on a drop arm (top of the arm at y 0): userData.aim(yaw, pitch), red LED
//   torch(T, o)            a guard's torch with a soft beam along +z: userData.on(k)
//   clipboard(T, o)        a clipboard with a paper sheet: userData.draw(fn, key)
//   pen(T)                 a ballpoint pen along +y
//   keycard(T, o)          a hotel key card (o.color), 0.085 x 0.054
//   suitcase(T, o)         a rolling suitcase with its handle up (o.color, o.h 0.62)
// Canvas drawers (ctx, w, h, ...): drawSlot, drawLogin, drawWorkProfile, drawCall, drawNet, drawStatus, drawRansom, drawPayBoard, drawATM,
// drawJackpot, drawVault, drawBigLock, drawBan, drawWord, drawPanel, drawAsk, money. Pure functions of their arguments: nothing here keeps time.
import { screenTex } from './crime2020.js';
const C = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.6, ...o });
const INK = '#17121c', YEL = '#ffd23a', RED = '#ff3b30', GREEN = '#2fd06a', BLUE = '#1d3f9e', PINK = '#ff3ab0', CYAN = '#3ae8ff';
export const PAL = { INK, YEL, RED, GREEN, BLUE, PINK, CYAN };
export const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const font = (x, s, c = '#fff', wgt = 800, fam = 'Poppins') => { x.font = `${wgt} ${s}px ${fam}`; x.fillStyle = c; };
const txt = (x, s, c, t, X0, Y0, al = 'center', wgt = 800) => { font(x, s, c, wgt); x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, X0, Y0); };
const outl = (x, s, c, t, X0, Y0, al = 'center', lw = 0.16) => { font(x, s, c); x.textAlign = al; x.textBaseline = 'alphabetic'; x.lineWidth = s * lw; x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText(t, X0, Y0); x.fillText(t, X0, Y0); };
const rr = (x, X0, Y0, w, h, r, fill, stroke, lw = 4) => { x.beginPath(); x.roundRect(X0, Y0, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.stroke(); } };
const fitS = (x, s, t, maxW, wgt = 800) => { font(x, s, '#000', wgt); const m = x.measureText(t).width; return m > maxW ? s * maxW / m : s; };
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (a, b, v) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
function fin(g) { g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return g; }

// ------------------------------------------------------------------ 3D props
export function headset(T, o = {}) { const g = new T.Group(); g.name = 'headset'; const R = o.R ?? 0.27, z = o.z ?? 0.075, blk = C(T, '#24242c', { roughness: 0.45 }), pad = C(T, o.color || '#3a7aff', { roughness: 0.5 });
  // the band hugs the top of the flat head oval (half-width 1.06 R, half-height 0.95 R) just outside its outline
  const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (0.06 + 0.88 * i / 24), hw = 1.13 * R, hh = 1.02 * R; pts.push(new T.Vector3(Math.cos(a) * hw, Math.sin(a) * hh, 0)); }
  const band = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.012, 8, false), blk); band.position.z = z; g.add(band);
  for (const s of [-1, 1]) { const cup = new T.Mesh(new T.CylinderGeometry(0.062, 0.062, 0.03, 22), pad); cup.rotation.x = Math.PI / 2; cup.position.set(s * 1.1 * R, 0.02, z + 0.01); g.add(cup);
    const rim = new T.Mesh(new T.TorusGeometry(0.062, 0.01, 8, 22), blk); rim.position.set(s * 1.1 * R, 0.02, z + 0.026); g.add(rim); }
  // the mic boom from the left cup round to the corner of the mouth
  const bp = [new T.Vector3(-1.1 * R, 0.0, z + 0.03), new T.Vector3(-0.95 * R, -0.42 * R, z + 0.05), new T.Vector3(-0.55 * R, -0.66 * R, z + 0.06), new T.Vector3(-0.3 * R, -0.7 * R, z + 0.065)];
  const boom = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(bp), 20, 0.007, 6, false), blk); g.add(boom);
  const mic = new T.Mesh(new T.SphereGeometry(0.022, 14, 10), blk); mic.scale.set(1.4, 1, 1); mic.position.copy(bp[3]); g.add(mic);
  g.traverse(q => { q.userData.noCheck = true; q.userData.noFit = true; if (q.isMesh) { q.castShadow = false; q.renderOrder = 3; } }); return g; }
export function secCam(T, o = {}) { const g = new T.Group(); g.name = 'secCam'; const wht = C(T, '#eef0f4', { roughness: 0.4 }), blk = C(T, '#1c1e26', { roughness: 0.3, metalness: 0.3 });
  const arm = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.3, 12), wht); arm.position.y = -0.15; g.add(arm);
  const plate = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.02, 18), wht); plate.position.y = -0.01; g.add(plate);
  const pan = new T.Group(); pan.position.y = -0.3; g.add(pan); const tilt = new T.Group(); pan.add(tilt);
  const body = new T.Mesh(new T.BoxGeometry(0.12, 0.11, 0.3), wht); body.position.z = 0.08; tilt.add(body);
  const hood = new T.Mesh(new T.BoxGeometry(0.15, 0.018, 0.34), wht); hood.position.set(0, 0.064, 0.09); tilt.add(hood);
  const lens = new T.Mesh(new T.CylinderGeometry(0.04, 0.045, 0.03, 18), blk); lens.rotation.x = Math.PI / 2; lens.position.z = 0.24; tilt.add(lens);
  const led = new T.Mesh(new T.SphereGeometry(0.011, 10, 8), new T.MeshBasicMaterial({ color: '#ff2a1a' })); led.position.set(0.042, -0.03, 0.235); tilt.add(led);
  g.userData = { aim(yaw, pitch = 0.35) { pan.rotation.y = yaw; tilt.rotation.x = pitch; }, led }; g.userData.aim(0); return fin(g); }
export function torch(T, o = {}) { const g = new T.Group(); g.name = 'torch'; const blk = C(T, '#2a2a32', { roughness: 0.35, metalness: 0.4 });
  const tube = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.2, 14), blk); tube.rotation.x = Math.PI / 2; g.add(tube);
  const head = new T.Mesh(new T.CylinderGeometry(0.038, 0.026, 0.07, 18), blk); head.rotation.x = Math.PI / 2; head.position.z = 0.13; g.add(head);
  const lensM = new T.MeshBasicMaterial({ color: '#fff6d8' }), lens = new T.Mesh(new T.CircleGeometry(0.034, 20), lensM); lens.position.z = 0.166; g.add(lens);
  const beamM = new T.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.26, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });
  const L = o.len ?? 2.6, beam = new T.Mesh(new T.ConeGeometry(o.spread ?? 0.55, L, 28, 1, true), beamM); beam.rotation.x = -Math.PI / 2; beam.position.z = 0.17 + L / 2; g.add(beam);
  beam.userData.noInk = beam.userData.noCheck = beam.userData.noFit = beam.userData.noDepth = true; beam.castShadow = false; lens.userData.noInk = true;
  fin(g); beam.castShadow = false; beam.receiveShadow = false;
  g.userData = { on(k = 1) { beam.visible = k > 0.02; beamM.opacity = 0.26 * k; lensM.color.set('#fff6d8').multiplyScalar(0.3 + 0.9 * k); }, beam }; return g; }
export function clipboard(T, o = {}) { const g = new T.Group(); g.name = 'clipboard'; const w = o.w ?? 0.24, h = o.h ?? 0.32, px = o.px ?? 384, ph = Math.round(px * h / w);
  const board = new T.Mesh(new T.BoxGeometry(w, h, 0.008), C(T, '#a86a3a', { roughness: 0.7 })); g.add(board);
  const s = screenTex(T, px, ph); s.x.fillStyle = '#fbfaf4'; s.x.fillRect(0, 0, px, ph); s.t.needsUpdate = true;
  const sheet = new T.Mesh(new T.PlaneGeometry(w * 0.9, h * 0.86), new T.MeshStandardMaterial({ map: s.t, roughness: 0.9, emissive: '#ffffff', emissiveMap: s.t, emissiveIntensity: 0.06 })); sheet.position.set(0, -h * 0.04, 0.0045); sheet.userData.noInk = true; g.add(sheet);
  const clip = new T.Mesh(new T.BoxGeometry(w * 0.4, 0.035, 0.02), C(T, '#b8bec8', { metalness: 0.6, roughness: 0.3 })); clip.position.set(0, h / 2 - 0.02, 0.01); g.add(clip);
  let last = null; g.userData = { s, draw(fn, key) { if (key !== undefined && key === last) return; last = key; fn(s.x, px, ph); s.t.needsUpdate = true; } }; return fin(g); }
export function pen(T) { const g = new T.Group(); g.name = 'pen'; const b = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.14, 10), C(T, '#1d3f9e', { roughness: 0.4 })); b.position.y = 0.07; g.add(b);
  const tip = new T.Mesh(new T.ConeGeometry(0.006, 0.02, 10), C(T, '#c8ccd4', { metalness: 0.5 })); tip.rotation.x = Math.PI; tip.position.y = -0.01; g.add(tip); return fin(g); }
export function keycard(T, o = {}) { const g = new T.Group(); g.name = 'keycard'; const c = document.createElement('canvas'); c.width = 256; c.height = 162; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 256, 162); gr.addColorStop(0, o.color || '#2a6ad8'); gr.addColorStop(1, '#14306a'); x.fillStyle = gr; x.fillRect(0, 0, 256, 162);
  x.fillStyle = YEL; x.beginPath(); x.arc(52, 58, 26, 0, 7); x.fill(); txt(x, 34, '#fff', 'ROOM KEY', 128, 132); txt(x, 26, YEL, '2102', 200, 64);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.BoxGeometry(0.085, 0.054, 0.003), [C(T, '#14306a'), C(T, '#14306a'), C(T, '#14306a'), C(T, '#14306a'), new T.MeshStandardMaterial({ map: t, roughness: 0.4 }), C(T, '#eef0f4')]); g.add(m); return fin(g); }
export function suitcase(T, o = {}) { const g = new T.Group(); g.name = 'suitcase'; const H = o.h ?? 0.62, W = o.w ?? 0.42, D = o.d ?? 0.24, col = C(T, o.color || '#d8261c', { roughness: 0.45 }), blk = C(T, '#24242c', { roughness: 0.5 });
  const body = new T.Mesh(new T.BoxGeometry(W, H, D), col); body.position.y = 0.05 + H / 2; g.add(body);
  for (const y of [0.25, 0.5, 0.75]) { const r = new T.Mesh(new T.BoxGeometry(W * 1.01, 0.02, D * 1.01), C(T, new T.Color(o.color || '#d8261c').multiplyScalar(0.7))); r.position.y = 0.05 + H * y; g.add(r); }
  for (const s of [-1, 1]) { const w = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 0.03, 14), blk); w.rotation.z = Math.PI / 2; w.position.set(s * W * 0.38, 0.028, -D * 0.35); g.add(w);
    const rod = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.36, 8), C(T, '#b8bec8', { metalness: 0.6 })); rod.position.set(s * 0.09, 0.05 + H + 0.18, -D * 0.4); g.add(rod); }
  const bar = new T.Mesh(new T.BoxGeometry(0.22, 0.03, 0.035), blk); bar.position.set(0, 0.05 + H + 0.36, -D * 0.4); g.add(bar);
  g.userData = { top: 0.05 + H }; return fin(g); }

// ------------------------------------------------------------------ screen drawers
const SYM = ['7', 'cherry', 'bar', 'bell', 'star', 'cherry', '7', 'bell'];
function drawSym(x, kind, cx, cy, s) { x.save(); x.translate(cx, cy);
  if (kind === '7') outl(x, s * 1.05, '#e8261c', '7', 0, s * 0.36, 'center', 0.12);
  else if (kind === 'cherry') { x.strokeStyle = '#2f8a2f'; x.lineWidth = s * 0.08; x.beginPath(); x.moveTo(-s * 0.2, s * 0.05); x.quadraticCurveTo(0, -s * 0.5, s * 0.12, -s * 0.42); x.moveTo(s * 0.2, s * 0.1); x.quadraticCurveTo(s * 0.1, -s * 0.3, s * 0.12, -s * 0.42); x.stroke();
    for (const [a, b] of [[-0.2, 0.16], [0.2, 0.22]]) { x.fillStyle = '#e8261c'; x.beginPath(); x.arc(a * s, b * s, s * 0.2, 0, 7); x.fill(); x.lineWidth = s * 0.05; x.strokeStyle = INK; x.stroke(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(a * s - s * 0.07, b * s - s * 0.07, s * 0.05, 0, 7); x.fill(); } }
  else if (kind === 'bar') { rr(x, -s * 0.42, -s * 0.2, s * 0.84, s * 0.4, s * 0.06, INK); txt(x, s * 0.3, '#fff', 'BAR', 0, s * 0.11); }
  else if (kind === 'bell') { x.fillStyle = YEL; x.beginPath(); x.moveTo(-s * 0.34, s * 0.25); x.quadraticCurveTo(-s * 0.3, -s * 0.4, 0, -s * 0.4); x.quadraticCurveTo(s * 0.3, -s * 0.4, s * 0.34, s * 0.25); x.closePath(); x.fill(); x.lineWidth = s * 0.05; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(0, s * 0.3, s * 0.08, 0, 7); x.fill(); x.stroke(); }
  else { x.fillStyle = YEL; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.17 : s * 0.4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.lineWidth = s * 0.05; x.strokeStyle = INK; x.stroke(); }
  x.restore(); }
const GAMES = [['LUCKY STAR', '#6a1ab0', '#ff3ab0'], ['GOLD RUSH', '#a8500a', '#ffd23a'], ['DRAGON 7s', '#a8101c', '#ff8a3a'], ['CASH WAVE', '#0a5aa8', '#3ae8ff'], ['MEGA FRUIT', '#1a8a3a', '#b8ff3a']];
// a video slot screen. o: { t, seed, spin 0..1 (reels running), off 0..1 (fades to a dead black screen), win 0..1 (flashing WIN banner) }
export function drawSlot(x, w, h, o = {}) { const sd = o.seed ?? 0, G = GAMES[sd % GAMES.length], t = o.t ?? 0, off = cl(o.off ?? 0);
  if (off < 1) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, G[1]); g.addColorStop(1, '#14081e'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { const a = t * 0.8 + i; x.fillStyle = `rgba(255,255,255,${0.08 + 0.08 * Math.sin(a * 3 + i)})`; x.beginPath(); x.arc(hash(i + sd) * w, hash(i * 3 + sd) * h * 0.25, 2 + 3 * hash(i), 0, 7); x.fill(); }
    outl(x, fitS(x, h * 0.15, G[0], w * 0.9), G[2], G[0], w / 2, h * 0.19, 'center', 0.14);
    const rw = w * 0.27, rh = h * 0.5, y0 = h * 0.26;
    for (let r = 0; r < 3; r++) { const X0 = w * 0.07 + r * (rw + w * 0.035); rr(x, X0, y0, rw, rh, w * 0.02, '#fbfaf4', INK, w * 0.01);
      x.save(); x.beginPath(); x.rect(X0, y0, rw, rh); x.clip(); const sp = (o.spin ?? 0) * (t * (9 + r * 1.7)) + sd * 1.3 + r * 2.1, base = Math.floor(sp), f = sp - base;
      for (let k = -1; k < 3; k++) { const kind = SYM[(base + k + r * 3 + sd) % SYM.length], cy = y0 + rh * (0.5 + (k - 0.5 + f) * 0.5) ; drawSym(x, kind, X0 + rw / 2, cy, rw * 0.62); }
      const sh = x.createLinearGradient(0, y0, 0, y0 + rh); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(0.3, 'rgba(0,0,0,0)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = sh; x.fillRect(X0, y0, rw, rh); x.restore(); }
    x.fillStyle = 'rgba(255,59,48,.85)'; x.fillRect(w * 0.05, y0 + rh * 0.5 - 2, w * 0.9, 4);
    rr(x, w * 0.05, h * 0.8, w * 0.42, h * 0.14, h * 0.03, 'rgba(0,0,0,.5)'); txt(x, h * 0.075, YEL, 'CREDITS ' + (1250 + ((sd * 37 + Math.floor(t * 2)) % 90) * 5).toLocaleString('en-US'), w * 0.26, h * 0.895);
    rr(x, w * 0.53, h * 0.8, w * 0.42, h * 0.14, h * 0.03, 'rgba(0,0,0,.5)'); txt(x, h * 0.075, '#fff', 'BET 5', w * 0.74, h * 0.895);
    if ((o.win ?? 0) > 0 && Math.sin(t * 14) > -0.3) { x.save(); x.translate(w / 2, h * 0.51); x.rotate(-0.08); outl(x, h * 0.22, YEL, 'WIN!', 0, h * 0.08, 'center', 0.14); x.restore(); } }
  if (off > 0) { x.fillStyle = `rgba(6,6,10,${off})`; x.fillRect(0, 0, w, h);
    if (off > 0.6) { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.45, `rgba(120,130,170,${0.10 * off})`); g.addColorStop(0.55, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    if (off < 1) { x.fillStyle = `rgba(255,255,255,${0.7 * Math.sin(off * Math.PI)})`; x.fillRect(0, h / 2 - h * 0.02 * (1 - off), w, h * 0.04 * (1 - off) + 2); } } }
// a staff login. o: { user, state 'ok'|'locked'|'granted', stars (typed), k (stamp scale in), shake }
export function drawLogin(x, w, h, o = {}) { const st = o.state || 'ok', g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#24345e'); g.addColorStop(1, '#0e1630'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.save(); x.translate((o.shake ?? 0) * w * 0.03 * Math.sin((o.t ?? 0) * 60), 0);
  rr(x, w * 0.16, h * 0.1, w * 0.68, h * 0.8, h * 0.04, '#f4f6fb', INK, h * 0.012); x.fillStyle = BLUE; x.beginPath(); x.roundRect(w * 0.16, h * 0.1, w * 0.68, h * 0.16, [h * 0.04, h * 0.04, 0, 0]); x.fill();
  txt(x, h * 0.075, '#fff', 'STAFF LOGIN', w / 2, h * 0.205);
  txt(x, h * 0.055, '#5a6680', 'user', w * 0.22, h * 0.35, 'left', 600); rr(x, w * 0.22, h * 0.37, w * 0.56, h * 0.11, h * 0.02, '#fff', '#9aa6c0', 3); txt(x, h * 0.06, INK, o.user || 'd.ortiz', w * 0.25, h * 0.45, 'left', 700);
  txt(x, h * 0.055, '#5a6680', 'password', w * 0.22, h * 0.55, 'left', 600); rr(x, w * 0.22, h * 0.57, w * 0.56, h * 0.11, h * 0.02, '#fff', '#9aa6c0', 3);
  const n = Math.round(o.stars ?? 0); for (let i = 0; i < n; i++) { x.fillStyle = INK; x.beginPath(); x.arc(w * 0.26 + i * w * 0.045, h * 0.625, h * 0.018, 0, 7); x.fill(); }
  if (o.pw) txt(x, h * 0.06, '#1a8a3a', o.pw, w * 0.25, h * 0.65, 'left', 800);
  rr(x, w * 0.36, h * 0.73, w * 0.28, h * 0.1, h * 0.03, st === 'granted' ? GREEN : BLUE); txt(x, h * 0.055, '#fff', 'SIGN IN', w / 2, h * 0.8);
  x.restore();
  const k = cl(o.k ?? 1); if (st === 'locked' && k > 0) { x.save(); x.translate(w / 2, h * 0.5); x.rotate(-0.08); const z = 1 + 0.5 * (1 - k); x.scale(z, z); x.globalAlpha = k;
      rr(x, -w * 0.4, -h * 0.13, w * 0.8, h * 0.26, h * 0.04, RED, INK, h * 0.014); outl(x, fitS(x, h * 0.13, 'LOCKED OUT', w * 0.66), '#fff', 'LOCKED OUT', 0, h * 0.05); x.restore(); }
  if (st === 'granted' && k > 0) { x.save(); x.translate(w / 2, h * 0.5); x.rotate(-0.06); const z = 1 + 0.5 * (1 - k); x.scale(z, z); x.globalAlpha = k;
      rr(x, -w * 0.42, -h * 0.13, w * 0.84, h * 0.26, h * 0.04, GREEN, INK, h * 0.014); outl(x, fitS(x, h * 0.12, "YOU'RE IN!", w * 0.7), '#fff', "YOU'RE IN!", 0, h * 0.045); x.restore(); } }
// an invented work-network site's profile of a casino worker. o: { hl 0..1 (circle round the name), name, job }
export function drawWorkProfile(x, w, h, o = {}) { x.fillStyle = '#eef1f7'; x.fillRect(0, 0, w, h); const bh = h * 0.13; x.fillStyle = '#0b5aa8'; x.fillRect(0, 0, w, bh);
  txt(x, bh * 0.5, '#fff', 'workbook', w * 0.04, bh * 0.68, 'left'); rr(x, w * 0.4, bh * 0.22, w * 0.5, bh * 0.56, bh * 0.28, 'rgba(255,255,255,.9)'); txt(x, bh * 0.32, '#5a6680', 'search people...', w * 0.43, bh * 0.6, 'left', 600);
  x.fillStyle = '#6aa0e0'; x.fillRect(0, bh, w, h * 0.2); rr(x, w * 0.05, bh + h * 0.04, w * 0.9, h * 0.8, h * 0.03, '#fff');
  const cx = w * 0.2, cy = bh + h * 0.25, r = h * 0.12; x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.lineWidth = h * 0.01; x.strokeStyle = '#fff'; x.stroke();
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.fillStyle = '#3a6ad8'; x.beginPath(); x.ellipse(cx, cy + r * 1.0, r * 0.8, r * 0.55, 0, 0, 7); x.fill();
  x.fillStyle = '#fbf3e8'; x.beginPath(); x.ellipse(cx, cy - r * 0.05, r * 0.48, r * 0.54, 0, 0, 7); x.fill(); x.lineWidth = r * 0.06; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#4a2a1a'; x.beginPath(); x.ellipse(cx, cy - r * 0.4, r * 0.5, r * 0.26, 0, Math.PI, 0); x.fill();
  x.fillStyle = INK; x.beginPath(); x.arc(cx - r * 0.16, cy - r * 0.04, r * 0.06, 0, 7); x.arc(cx + r * 0.16, cy - r * 0.04, r * 0.06, 0, 7); x.fill(); x.restore();
  const nm = o.name || 'DAN ORTIZ', ns = fitS(x, h * 0.11, nm, w * 0.55); txt(x, ns, INK, nm, w * 0.36, bh + h * 0.27, 'left');
  txt(x, h * 0.06, '#3a4660', o.job || 'IT Team, Giant Casino', w * 0.36, bh + h * 0.36, 'left', 600); txt(x, h * 0.05, '#7a86a0', 'Las Vegas  ·  500+ contacts', w * 0.36, bh + h * 0.43, 'left', 600);
  x.fillStyle = '#c9d2e4'; for (let i = 0; i < 3; i++) x.fillRect(w * 0.1, bh + h * (0.55 + i * 0.07), w * (0.8 - i * 0.17), h * 0.03);
  const k = cl(o.hl ?? 0); if (k > 0) { font(x, ns); const tw = x.measureText(nm).width; x.save(); x.strokeStyle = RED; x.lineWidth = h * 0.018; x.lineCap = 'round'; x.beginPath();
    const ex = w * 0.36 + tw / 2, ey = bh + h * 0.235, ax = tw / 2 + w * 0.04, ay = h * 0.085; for (let i = 0; i <= 40 * k; i++) { const a = -Math.PI * 0.9 + i / 40 * Math.PI * 2.1; x.lineTo(ex + Math.cos(a) * ax, ey + Math.sin(a) * ay); } x.stroke(); x.restore(); } }
// a phone screen calling. o: { name, t (seconds into the call), ring 0..1 }
export function drawCall(x, w, h, o = {}) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a2a5a'); g.addColorStop(1, '#0a0e1e'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  txt(x, w * 0.08, '#9fb8e8', o.ring ? 'calling...' : 'on call', w / 2, h * 0.16, 'center', 600); txt(x, fitS(x, w * 0.13, o.name || 'HELP DESK', w * 0.9), '#fff', o.name || 'HELP DESK', w / 2, h * 0.26);
  const r = w * 0.2, cy = h * 0.47, p = ((o.t ?? 0) * 1.2) % 1; for (let i = 0; i < 2; i++) { const q = (p + i * 0.5) % 1; x.strokeStyle = `rgba(47,208,106,${0.6 * (1 - q)})`; x.lineWidth = w * 0.02; x.beginPath(); x.arc(w / 2, cy, r * (1 + q * 0.8), 0, 7); x.stroke(); }
  x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(w / 2, cy, r, 0, 7); x.fill(); txt(x, r * 0.9, '#7a4a1a', 'HD', w / 2, cy + r * 0.32);
  const s = Math.floor(o.t ?? 0); txt(x, w * 0.08, '#fff', `0:${String(s).padStart(2, '0')}`, w / 2, h * 0.7, 'center', 600);
  x.fillStyle = RED; x.beginPath(); x.arc(w / 2, h * 0.86, w * 0.1, 0, 7); x.fill(); }
// the casino's network as a building cut open: floors of computers; a red dot hops down from the top, turning each one red. k 0..1
export function drawNet(x, w, h, k, o = {}) { x.fillStyle = '#0c1630'; x.fillRect(0, 0, w, h); const F = o.floors ?? 4, N = o.per ?? 5, top = h * 0.16, fh = (h * 0.8) / F;
  txt(x, h * 0.07, '#9fc0ff', o.title || 'CASINO NETWORK', w / 2, h * 0.1);
  const path = []; for (let f = 0; f < F; f++) for (let i = 0; i < N; i++) path.push([f, f % 2 ? N - 1 - i : i]);
  const m = k * path.length, lit = new Set(path.slice(0, Math.floor(m) + 1).map(p => p.join(',')));
  for (let f = 0; f < F; f++) { const y = top + f * fh; x.fillStyle = f % 2 ? '#14224a' : '#182a58'; x.fillRect(w * 0.04, y, w * 0.92, fh * 0.92); txt(x, fh * 0.16, '#5a78b8', 'FLOOR ' + (f === F - 1 ? 'VAULT' : -(f + 1)), w * 0.06, y + fh * 0.2, 'left', 700);
    for (let i = 0; i < N; i++) { const cx = w * (0.14 + i * 0.18), cy = y + fh * 0.56, s = Math.min(w * 0.11, fh * 0.42), on = lit.has(f + ',' + i) && k > 0;
      rr(x, cx - s / 2, cy - s * 0.38, s, s * 0.62, s * 0.08, on ? '#ff3b30' : '#3a8ad8', INK, s * 0.06); x.fillStyle = on ? '#ffd0c8' : '#bfe0ff'; x.fillRect(cx - s * 0.38, cy - s * 0.28, s * 0.76, s * 0.42);
      x.fillStyle = INK; x.fillRect(cx - s * 0.08, cy + s * 0.24, s * 0.16, s * 0.12); x.fillRect(cx - s * 0.25, cy + s * 0.34, s * 0.5, s * 0.06); } }
  // the trail and the hopping dot
  x.strokeStyle = 'rgba(255,59,48,.8)'; x.lineWidth = h * 0.008; x.setLineDash([h * 0.015, h * 0.012]); x.beginPath();
  const pos = (p) => [w * (0.14 + p[1] * 0.18), top + p[0] * fh + fh * 0.56]; const n = Math.min(path.length - 1, Math.floor(m));
  for (let i = 0; i <= n; i++) { const [a, b] = pos(path[i]); i ? x.lineTo(a, b) : x.moveTo(a, b); } const f = m - Math.floor(m), nx = path[Math.min(path.length - 1, n + 1)], [a0, b0] = pos(path[n]), [a1, b1] = pos(nx), dx = a0 + (a1 - a0) * f, dy = b0 + (b1 - b0) * f - Math.sin(f * Math.PI) * fh * 0.3;
  x.lineTo(dx, dy); x.stroke(); x.setLineDash([]); if (k > 0) { x.fillStyle = RED; x.beginPath(); x.arc(dx, dy, h * 0.022, 0, 7); x.fill(); x.lineWidth = h * 0.006; x.strokeStyle = '#fff'; x.stroke(); } }
// a status-wall dashboard. o: { state 'ok'|'hacked'|'off'|'lock'|'ransom', label, t, k (0..1 of the change), seed }
export function drawStatus(x, w, h, o = {}) { const st = o.state || 'ok', t = o.t ?? 0, sd = o.seed ?? 0;
  if (st === 'off') { x.fillStyle = '#05060a'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(110,120,160,.09)'); g.addColorStop(0.6, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); return; }
  if (st === 'ransom') return drawRansom(x, w, h, o);
  if (st === 'lock') { x.fillStyle = '#10204a'; x.fillRect(0, 0, w, h); drawBigLock(x, w / 2, h * 0.52, h * 0.62, o.k ?? 0, o.col || YEL); return; }
  const bad = st === 'hacked'; x.fillStyle = bad ? '#3a0a10' : '#0e1a34'; x.fillRect(0, 0, w, h); x.fillStyle = bad ? '#8a1a20' : '#1b2c64'; x.fillRect(0, 0, w, h * 0.17);
  txt(x, h * 0.11, '#fff', o.label || 'SYSTEM', w * 0.04, h * 0.135, 'left'); txt(x, h * 0.11, bad ? '#ffb0a8' : GREEN, bad ? 'INTRUDER' : 'OK', w * 0.96, h * 0.135, 'right');
  for (let i = 0; i < 8; i++) { const v = 0.3 + 0.5 * hash(i + sd * 9) + 0.15 * Math.sin(t * 2 + i + sd); x.fillStyle = bad ? (hash(i + sd) > 0.4 ? RED : '#ff8a3a') : (hash(i * 7 + sd) > 0.25 ? GREEN : YEL);
    x.fillRect(w * (0.06 + i * 0.112), h * 0.9 - h * 0.6 * v, w * 0.08, h * 0.6 * v); }
  if (bad) { x.save(); x.translate(w * 0.5, h * 0.55); x.rotate(-0.1); outl(x, h * 0.22, '#fff', '!', 0, h * 0.08); x.restore(); } }
// the ransom note on every screen. o: { t, k (0..1 appear) }
export function drawRansom(x, w, h, o = {}) { const t = o.t ?? 0, k = cl(o.k ?? 1); x.fillStyle = '#0a0204'; x.fillRect(0, 0, w, h);
  const fl = Math.sin(t * 9) > -0.6 ? 1 : 0.7; x.globalAlpha = k; x.fillStyle = `rgba(200,16,28,${0.85 * fl})`; x.fillRect(0, h * 0.06, w, h * 0.22);
  outl(x, fitS(x, h * 0.15, 'YOUR SYSTEMS', w * 0.9), '#fff', 'YOUR SYSTEMS', w / 2, h * 0.22); outl(x, fitS(x, h * 0.2, 'ARE OURS', w * 0.9), RED, 'ARE OURS', w / 2, h * 0.52);
  outl(x, fitS(x, h * 0.15, 'PAY UP', w * 0.6), YEL, 'PAY UP', w / 2, h * 0.76); const s = 59 - Math.floor(t) % 60; txt(x, h * 0.09, '#ff8a80', `TIME LEFT 23:${String(s).padStart(2, '0')}`, w / 2, h * 0.92, 'center', 700); x.globalAlpha = 1; }
// the casino next door pays: a building on the left, a hooded hacker icon on the right, bundles of cash flying across, a counter. k 0..1, o.stamp 0..1
export function drawPayBoard(x, w, h, k, o = {}) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a1a5a'); g.addColorStop(1, '#120a2a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.2 + 0.4 * hash(i)})`; x.fillRect(hash(i * 3) * w, hash(i * 5) * h * 0.4, 3, 3); }
  // the casino next door: a tall tower with lit windows and a gold crown
  const bx = w * 0.06, bw = w * 0.34, by = h * 0.3, bh = h * 0.52; rr(x, bx, by, bw, bh, w * 0.01, '#3a4a8a', INK, w * 0.008); x.fillStyle = YEL; x.beginPath(); x.moveTo(bx - w * 0.01, by); x.lineTo(bx + bw / 2, by - h * 0.07); x.lineTo(bx + bw + w * 0.01, by); x.fill(); x.lineWidth = w * 0.008; x.strokeStyle = INK; x.stroke();
  const hit = cl(o.hit ?? 0); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { x.fillStyle = hash(r * 4 + c) > 0.35 ? (hash(r * 4 + c + 50) < hit ? '#ff3b30' : '#ffe7a0') : '#24306a'; x.fillRect(bx + bw * (0.1 + c * 0.21), by + bh * (0.06 + r * 0.1), bw * 0.13, bh * 0.06); }
  rr(x, bx + bw * 0.1, by + bh * 0.86, bw * 0.8, bh * 0.1, w * 0.01, PINK); txt(x, bh * 0.065, '#fff', 'CASINO', bx + bw / 2, by + bh * 0.935);
  outl(x, fitS(x, h * 0.05, 'THE CASINO NEXT DOOR', bw * 1.05), '#fff', 'THE CASINO NEXT DOOR', bx + bw / 2 + w * 0.03, by + bh + h * 0.07);
  // the hacker: a hooded figure at a laptop
  const hx = w * 0.78, hy = h * 0.56, s = w * 0.17; x.fillStyle = '#26262e'; x.beginPath(); x.arc(hx, hy - s * 0.2, s * 0.55, Math.PI, 0); x.lineTo(hx + s * 0.75, hy + s * 0.9); x.lineTo(hx - s * 0.75, hy + s * 0.9); x.closePath(); x.fill(); x.lineWidth = w * 0.008; x.strokeStyle = INK; x.stroke();
  x.fillStyle = '#0a0a10'; x.beginPath(); x.ellipse(hx, hy - s * 0.1, s * 0.32, s * 0.36, 0, 0, 7); x.fill(); x.fillStyle = '#ff3b30'; x.beginPath(); x.arc(hx - s * 0.12, hy - s * 0.12, s * 0.05, 0, 7); x.arc(hx + s * 0.12, hy - s * 0.12, s * 0.05, 0, 7); x.fill();
  rr(x, hx - s * 0.6, hy + s * 0.5, s * 1.2, s * 0.1, s * 0.03, '#b8bec8', INK, w * 0.005); outl(x, fitS(x, h * 0.045, 'HACKERS', w * 0.2), '#fff', 'HACKERS', Math.min(hx, w * 0.84), by + bh + h * 0.07);
  // cash bundles in flight along an arc
  for (let i = 0; i < 9; i++) { const q = (k * 2.2 - i * 0.13); if (q <= 0 || q >= 1) continue; const px = (bx + bw) + (hx - s * 0.7 - bx - bw) * q, py = h * 0.45 - Math.sin(q * Math.PI) * h * 0.16;
    x.save(); x.translate(px, py); x.rotate(Math.sin(q * 9 + i) * 0.4); rr(x, -w * 0.05, -w * 0.025, w * 0.1, w * 0.05, w * 0.006, '#7fd07a', INK, w * 0.005); x.fillStyle = '#f4f1e8'; x.fillRect(-w * 0.012, -w * 0.025, w * 0.024, w * 0.05); x.restore(); }
  const n = 15e6 * sm(0, 1, k); rr(x, w * 0.12, h * 0.07, w * 0.76, h * 0.13, h * 0.03, 'rgba(0,0,0,.55)', YEL, w * 0.008); outl(x, fitS(x, h * 0.095, money(15e6), w * 0.68), k >= 1 ? YEL : '#fff', money(n), w / 2, h * 0.165);
  const st = cl(o.stamp ?? 0); if (st > 0) { x.save(); x.translate(bx + bw / 2, by + bh * 0.45); x.rotate(-0.18); const z = 1 + 0.6 * (1 - st); x.scale(z, z); x.globalAlpha = st; rr(x, -w * 0.16, -h * 0.05, w * 0.32, h * 0.1, h * 0.015, 'rgba(255,255,255,.9)', GREEN, w * 0.012); txt(x, h * 0.07, GREEN, 'PAID', 0, h * 0.025); x.restore(); } }
// the cash machine screen. o: { off 0..1 (the error), t }
export function drawATM(x, w, h, o = {}) { const k = cl(o.off ?? 0);
  if (k < 0.5) { x.fillStyle = '#0a5aa8'; x.fillRect(0, 0, w, h); txt(x, h * 0.14, '#fff', 'WELCOME', w / 2, h * 0.3); txt(x, h * 0.09, '#bfe0ff', 'please insert your card', w / 2, h * 0.5, 'center', 600);
    const p = ((o.t ?? 0) * 1.5) % 1; x.fillStyle = `rgba(255,210,58,${0.5 + 0.5 * Math.sin(p * 6.28)})`; x.fillRect(w * 0.35, h * 0.68, w * 0.3, h * 0.08); return; }
  x.fillStyle = '#1a0a0c'; x.fillRect(0, 0, w, h); const fl = Math.sin((o.t ?? 0) * 8) > -0.4; x.fillStyle = fl ? '#c8101c' : '#8a0a14'; x.fillRect(0, h * 0.2, w, h * 0.32);
  outl(x, fitS(x, h * 0.2, 'OUT OF', w * 0.8), '#fff', 'OUT OF', w / 2, h * 0.43); outl(x, fitS(x, h * 0.2, 'SERVICE', w * 0.85), YEL, 'SERVICE', w / 2, h * 0.76); }
// the jackpot board above the slots (wide, 5:1): a rolling progressive jackpot, or in loss mode a red counter. o: { t, loss (dollars) or null, off }
export function drawJackpot(x, w, h, o = {}) { x.fillStyle = '#0a0612'; x.fillRect(0, 0, w, h); if (o.off) return;
  if (o.loss != null) { x.fillStyle = '#3a0610'; x.fillRect(0, 0, w, h); txt(x, h * 0.22, '#ff8a80', 'LOSSES', w * 0.03, h * 0.6, 'left'); const s = money(o.loss); outl(x, fitS(x, h * 0.62, money(1e8), w * 0.4), RED, s, w * 0.13, h * 0.78, 'left', 0.1); return; }
  txt(x, h * 0.22, PINK, 'PROGRESSIVE', w * 0.03, h * 0.6, 'left'); const n = 1234567 + Math.floor((o.t ?? 0) * 37); outl(x, h * 0.6, YEL, money(n), w * 0.97, h * 0.78, 'right', 0.1); }
// the analogy: a bank vault, a guard with the key, a smiling stranger. k 0..1: he walks in (0-.3), "I forgot my key!" (.3-.5), the key passes over (.5-.75), the door swings open (.75-1)
export function drawVault(x, w, h, k, o = {}) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffe7b0'); g.addColorStop(1, '#ffc96a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#e0a850'; x.fillRect(0, h * 0.8, w, h * 0.2); x.fillStyle = '#c88a3a'; for (let i = 0; i < 8; i++) x.fillRect(i * w / 8, h * 0.8, 3, h * 0.2);
  outl(x, h * 0.06, '#fff', 'BANK VAULT', w / 2, h * 0.09);
  // the vault door (round, on the right), swinging open
  const vx = w * 0.64, vy = h * 0.46, vr = w * 0.27, op = sm(0.75, 0.98, k);
  x.fillStyle = '#5a5a68'; x.beginPath(); x.arc(vx, vy, vr * 1.08, 0, 7); x.fill(); x.fillStyle = '#1a1410'; x.beginPath(); x.arc(vx, vy, vr, 0, 7); x.fill();
  if (op > 0) for (let i = 0; i < 9; i++) { const bx = vx - vr * 0.6 + (i % 3) * vr * 0.42, by = vy + vr * 0.1 - Math.floor(i / 3) * vr * 0.24; rr(x, bx, by, vr * 0.36, vr * 0.18, vr * 0.03, YEL, INK, w * 0.004); }
  x.save(); x.translate(vx - vr, vy); x.scale(Math.cos(op * 1.35), 1); x.translate(vr, 0);
  const dg = x.createRadialGradient(-vr * 0.3, -vr * 0.3, vr * 0.1, 0, 0, vr); dg.addColorStop(0, '#dfe4ee'); dg.addColorStop(1, '#8a92a4'); x.fillStyle = dg; x.beginPath(); x.arc(0, 0, vr * 0.98, 0, 7); x.fill(); x.lineWidth = w * 0.01; x.strokeStyle = INK; x.stroke();
  x.lineWidth = w * 0.004; x.beginPath(); x.arc(0, 0, vr * 0.8, 0, 7); x.stroke(); const sp = k * 4; x.strokeStyle = '#3a3a48'; x.lineWidth = w * 0.022; for (let i = 0; i < 3; i++) { const a = sp + i * 2.09; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * vr * 0.42, Math.sin(a) * vr * 0.42); x.stroke(); }
  x.fillStyle = '#3a3a48'; x.beginPath(); x.arc(0, 0, vr * 0.12, 0, 7); x.fill(); x.restore();
  // a person: body block, round head, simple face; arm raised to the hand point
  const person = (px, col, cap, smile, hand) => { x.save(); const s = h * 0.2; rr(x, px - s * 0.28, h * 0.8 - s * 1.1, s * 0.56, s * 0.78, s * 0.12, col, INK, w * 0.006);
    x.fillStyle = '#2a2a3a'; x.fillRect(px - s * 0.22, h * 0.8 - s * 0.34, s * 0.16, s * 0.34); x.fillRect(px + s * 0.06, h * 0.8 - s * 0.34, s * 0.16, s * 0.34);
    x.strokeStyle = '#2a2a3a'; x.lineWidth = s * 0.08; x.lineCap = 'round'; x.beginPath(); x.moveTo(px + (hand[0] > px ? 0.24 : -0.24) * s, h * 0.8 - s * 1.0); x.lineTo(hand[0], hand[1]); x.stroke();
    x.fillStyle = '#fbfaf4'; x.beginPath(); x.ellipse(px, h * 0.8 - s * 1.38, s * 0.3, s * 0.28, 0, 0, 7); x.fill(); x.lineWidth = w * 0.006; x.strokeStyle = INK; x.stroke();
    x.fillStyle = INK; x.beginPath(); x.arc(px - s * 0.1, h * 0.8 - s * 1.42, s * 0.03, 0, 7); x.arc(px + s * 0.1, h * 0.8 - s * 1.42, s * 0.03, 0, 7); x.fill(); x.lineWidth = s * 0.03; x.beginPath(); x.arc(px, h * 0.8 - s * 1.34, s * 0.1, smile ? 0.2 : 0.4, smile ? Math.PI - 0.2 : Math.PI - 0.4); x.stroke();
    if (cap) { x.fillStyle = '#1d3f9e'; x.beginPath(); x.roundRect(px - s * 0.3, h * 0.8 - s * 1.7, s * 0.6, s * 0.16, s * 0.04); x.fill(); x.fillRect(px - s * 0.34, h * 0.8 - s * 1.56, s * 0.68, s * 0.05); x.fillStyle = YEL; x.beginPath(); x.arc(px, h * 0.8 - s * 1.62, s * 0.04, 0, 7); x.fill(); }
    x.restore(); };
  const gx = w * 0.34, sx = w * (0.05 + 0.13 * sm(0, 0.3, k)), pass = sm(0.5, 0.75, k), gh = [gx - w * 0.08, h * 0.8 - h * 0.16], sh = [sx + w * 0.08, h * 0.8 - h * 0.15];
  person(gx, '#1d3f9e', true, k > 0.78, gh); person(sx, '#ff7a1a', false, true, sh);
  const kx = gh[0] + (sh[0] - gh[0]) * pass, ky = gh[1] + (sh[1] - gh[1]) * pass - Math.sin(pass * Math.PI) * h * 0.05; drawKeyIcon(x, kx, ky, h * 0.08);
  const b = sm(0.28, 0.36, k) * (1 - sm(0.46, 0.51, k)); if (b > 0) { x.save(); x.globalAlpha = b; const bx0 = w * 0.04, by0 = h * 0.2; rr(x, bx0, by0, w * 0.5, h * 0.1, h * 0.03, '#fff', INK, w * 0.006); x.beginPath(); x.moveTo(bx0 + w * 0.12, by0 + h * 0.1); x.lineTo(bx0 + w * 0.16, by0 + h * 0.15); x.lineTo(bx0 + w * 0.2, by0 + h * 0.1); x.fillStyle = '#fff'; x.fill();
    txt(x, fitS(x, h * 0.045, 'I forgot my key!', w * 0.44), INK, 'I forgot my key!', bx0 + w * 0.25, by0 + h * 0.065); x.restore(); }
  const b2 = sm(0.52, 0.58, k) * (1 - sm(0.8, 0.86, k)); if (b2 > 0) { x.save(); x.globalAlpha = b2; const bx0 = w * 0.3, by0 = h * 0.33; rr(x, bx0, by0, w * 0.34, h * 0.09, h * 0.03, '#fff', INK, w * 0.006); txt(x, h * 0.05, INK, 'Here you go!', bx0 + w * 0.17, by0 + h * 0.06); x.restore(); } }
function drawKeyIcon(x, cx, cy, s, col = YEL) { x.save(); x.translate(cx, cy); x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = s * 0.06;
  x.beginPath(); x.arc(-s * 0.32, 0, s * 0.26, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(-s * 0.32, 0, s * 0.09, 0, 7); x.fill();
  x.fillStyle = col; x.beginPath(); x.rect(-s * 0.08, -s * 0.07, s * 0.62, s * 0.14); x.fill(); x.stroke(); x.fillRect(s * 0.34, s * 0.07, s * 0.08, s * 0.14); x.fillRect(s * 0.46, s * 0.07, s * 0.08, s * 0.1); x.restore(); }
// a big padlock, its shackle lifting open with k 0..1
export function drawBigLock(x, cx, cy, s, k = 0, col = YEL) { x.save(); x.strokeStyle = '#c8ccd8'; x.lineWidth = s * 0.14; x.lineCap = 'round'; const up = s * 0.22 * sm(0, 1, k);
  x.beginPath(); x.moveTo(cx - s * 0.3, cy - s * 0.1 - (k > 0 ? 0 : 0)); x.lineTo(cx - s * 0.3, cy - s * 0.28 - up); x.arc(cx, cy - s * 0.28 - up, s * 0.3, Math.PI, 0); x.lineTo(cx + s * 0.3, cy - s * 0.1 - up * 1.4); x.stroke();
  rr(x, cx - s * 0.48, cy - s * 0.12, s * 0.96, s * 0.72, s * 0.1, col, INK, s * 0.05); x.fillStyle = INK; x.beginPath(); x.arc(cx, cy + s * 0.18, s * 0.09, 0, 7); x.fill(); x.fillRect(cx - s * 0.035, cy + s * 0.18, s * 0.07, s * 0.2); x.restore(); }
// the bail condition card: a crossed-out wifi sign, NO INTERNET, (EXCEPT SCHOOL). k 0..1 brings the second line in
export function drawBan(x, w, h, k = 1) { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); x.lineWidth = w * 0.02; x.strokeStyle = INK; x.strokeRect(w * 0.03, h * 0.03, w * 0.94, h * 0.94);
  const cx = w / 2, cy = h * 0.36, r = h * 0.2; x.strokeStyle = '#1d3f9e'; x.lineCap = 'round'; for (let i = 1; i <= 3; i++) { x.lineWidth = r * 0.14; x.beginPath(); x.arc(cx, cy + r * 0.5, r * i * 0.33, -Math.PI * 0.78, -Math.PI * 0.22); x.stroke(); }
  x.fillStyle = '#1d3f9e'; x.beginPath(); x.arc(cx, cy + r * 0.5, r * 0.09, 0, 7); x.fill(); x.strokeStyle = RED; x.lineWidth = r * 0.16; x.beginPath(); x.arc(cx, cy + r * 0.1, r * 0.82, 0, 7); x.stroke(); x.beginPath(); x.moveTo(cx - r * 0.58, cy - r * 0.48); x.lineTo(cx + r * 0.58, cy + r * 0.68); x.stroke();
  txt(x, fitS(x, h * 0.15, 'NO INTERNET', w * 0.88), RED, 'NO INTERNET', w / 2, h * 0.76); if (k > 0) { x.globalAlpha = cl(k); txt(x, fitS(x, h * 0.09, '(EXCEPT SCHOOL)', w * 0.8), INK, '(EXCEPT SCHOOL)', w / 2, h * 0.9); x.globalAlpha = 1; } }
// a held card with one big word (the closing question's sides)
export function drawWord(x, w, h, word, bg = GREEN) { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.lineWidth = w * 0.03; x.strokeStyle = INK; x.strokeRect(w * 0.02, h * 0.03, w * 0.96, h * 0.94);
  outl(x, fitS(x, h * 0.42, word, w * 0.84), '#fff', word, w / 2, h * 0.66, 'center', 0.14); }
// the hacker's remote panel in the hook: a row of slot icons with a big switch; k 0..1 flips it and the icons go dark left to right
export function drawPanel(x, w, h, k, o = {}) { x.fillStyle = '#0c1430'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b2c64'; x.fillRect(0, 0, w, h * 0.16); txt(x, h * 0.1, '#fff', o.title || 'CASINO FLOOR', w * 0.04, h * 0.115, 'left'); txt(x, h * 0.08, '#ff8a80', 'REMOTE', w * 0.96, h * 0.115, 'right', 700);
  const n = 5; for (let i = 0; i < n; i++) { const cx = w * (0.12 + i * 0.19), cy = h * 0.42, s = w * 0.15, off = k * (n + 1) - i - 0.5 > 0;
    rr(x, cx - s / 2, cy - s * 0.7, s, s * 1.3, s * 0.1, off ? '#26262e' : '#6a1ab0', INK, s * 0.05); rr(x, cx - s * 0.38, cy - s * 0.45, s * 0.76, s * 0.55, s * 0.06, off ? '#08080c' : '#fbfaf4');
    if (!off) { drawSym(x, SYM[(i * 3) % SYM.length], cx, cy - s * 0.17, s * 0.42); x.fillStyle = PINK; x.fillRect(cx - s / 2, cy - s * 0.82, s, s * 0.1); } }
  const sx = w * 0.5, sy = h * 0.8, sw = w * 0.36, sh = h * 0.13, on = k < 0.08; rr(x, sx - sw / 2, sy - sh / 2, sw, sh, sh / 2, on ? GREEN : RED, INK, h * 0.01);
  const kx = sx + (on ? sw / 2 - sh / 2 : -sw / 2 + sh / 2) + (on ? 0 : 0); x.fillStyle = '#fff'; x.beginPath(); x.arc(kx, sy, sh * 0.4, 0, 7); x.fill(); x.lineWidth = h * 0.008; x.strokeStyle = INK; x.stroke();
  txt(x, sh * 0.5, '#fff', on ? 'ON' : 'OFF', on ? sx - sw * 0.14 : sx + sw * 0.14, sy + sh * 0.18); }
// the help desk's screen in the "simply ask" moment: a caller's bubble, the agent's "Sure!", and a padlock that opens. k 0..1
export function drawAsk(x, w, h, k, o = {}) { x.fillStyle = '#eef2fa'; x.fillRect(0, 0, w, h); x.fillStyle = BLUE; x.fillRect(0, 0, w, h * 0.14); txt(x, h * 0.08, '#fff', 'HELP DESK', w * 0.04, h * 0.095, 'left', 700);
  const b1 = sm(0, 0.18, k); if (b1 > 0) { x.globalAlpha = b1; rr(x, w * 0.04, h * 0.2, w * 0.52, h * 0.2, h * 0.04, '#fff', INK, h * 0.008); txt(x, fitS(x, h * 0.07, 'I forgot my password!', w * 0.46), INK, 'I forgot my password!', w * 0.3, h * 0.32, 'center', 700); }
  const b2 = sm(0.3, 0.45, k); x.globalAlpha = b2; if (b2 > 0) { rr(x, w * 0.44, h * 0.46, w * 0.36, h * 0.17, h * 0.04, GREEN, INK, h * 0.008); txt(x, h * 0.085, '#fff', 'Sure!', w * 0.62, h * 0.57); }
  x.globalAlpha = 1; drawBigLock(x, w * 0.2, h * 0.68, h * 0.36, sm(0.5, 0.8, k), sm(0.5, 0.8, k) > 0.5 ? GREEN : YEL); }
