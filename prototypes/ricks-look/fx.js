// 2D effect sprites in the sticky ink style (camera study, 29 Nov): chalk ~10, Ricks ~22, MiloQ ~45 per minute;
// ours ~1. Flat fills, one ink weight (#17121c), no shading: they sit in the same cut-out world as the characters.
// Trigger them on actions (a landing, a grab, a seal, a slam), 10-20 per minute; never speed lines.
//
//   import { makeFX } from '../../prototypes/ricks-look/fx.js';
//   const FX = makeFX(THREE, scene);
//   FX.add({ T: 20.3, type: 'dust', at: () => someone.root.position, size: 1, shot: 12 });   // absolute time, world pos
//   per frame (after the shot's actions have placed the cast): const { flash } = FX.update(t, si);
// Types and timing (30 fps):  dust   4-5 puffs, scale .3 -> 1.4 over 8 f, fade by 14 f, drift out and up
//   sparkle 2-3 four-point stars, 6 f pop        glow  warm additive pulse, 18 f
//   impact  spiky starburst, 4 f                 steam 3 rising curls, 24 f      lightning  jagged bolt 3 f + flash
//   flash   muzzle flash: star + additive glow, 4 f (ev.dir pushes it out of the muzzle; returns a small luma flash)
//   smoke   4 cannon-smoke puffs blooming out along ev.dir, lingering 2.5 s      splash  water column + 6 droplets, 22 f
//   smokeColumn(THREE, scene, {n, size, rise}) -> { at: Vector3, update(t, on) }: a wreck's endless rising smoke
// Sprites have userData.noDepth (hidden from the DOF depth pass) and depthWrite off. Render cost: negligible
// (a few textured quads; textures painted once at start).
const INK = '#17121c', FPS = 30;
function canvasTex(THREE, S, draw) { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, S); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
function blob(x, cx, cy, r, n, seed) { const R = rnd(seed); x.beginPath();
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, rr = r * (0.82 + 0.18 * Math.sin(i * 2.3 + seed)); const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
    if (!i) x.moveTo(px, py); else { const am = (i - 0.5) / n * Math.PI * 2, rm = r * (1.12 + R() * 0.12); x.quadraticCurveTo(cx + Math.cos(am) * rm, cy + Math.sin(am) * rm, px, py); } }
  x.closePath(); }
function star(x, cx, cy, ro, ri, n, rot = 0) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * Math.PI * 2, r = i % 2 ? ri : ro; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); }

function paint(THREE) {
  const S = 256, lw = 11;
  return {
    dust: [0, 1, 2].map(k => canvasTex(THREE, S, (x) => { blob(x, S / 2, S / 2, S * 0.34, 7, 3 + k * 5); x.fillStyle = '#efe2c4'; x.fill(); x.lineWidth = lw; x.strokeStyle = INK; x.stroke();
      blob(x, S * 0.44, S * 0.42, S * 0.13, 5, 9 + k); x.fillStyle = '#fbf4e2'; x.fill(); })),
    sparkle: canvasTex(THREE, S, (x) => { star(x, S / 2, S / 2, S * 0.44, S * 0.11, 4, -Math.PI / 2); x.fillStyle = '#fff6c8'; x.fill(); x.lineWidth = lw; x.strokeStyle = INK; x.stroke();
      star(x, S / 2, S / 2, S * 0.2, S * 0.05, 4, -Math.PI / 2); x.fillStyle = '#ffffff'; x.fill(); }),
    glow: canvasTex(THREE, S, (x) => { const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(255,244,200,1)'); g.addColorStop(0.25, 'rgba(255,214,120,.75)'); g.addColorStop(1, 'rgba(255,190,80,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }),
    impact: canvasTex(THREE, S, (x) => { star(x, S / 2, S / 2, S * 0.46, S * 0.24, 9, 0.2); x.fillStyle = '#ffd23a'; x.fill(); x.lineWidth = lw; x.strokeStyle = INK; x.stroke();
      star(x, S / 2, S / 2, S * 0.26, S * 0.14, 9, 0.4); x.fillStyle = '#ff7a2a'; x.fill(); }),
    steam: [0, 1].map(k => canvasTex(THREE, S, (x) => { x.beginPath(); const R = rnd(20 + k);
      for (let i = 0; i < 3; i++) { const cx = S * (0.36 + i * 0.14), cy = S * (0.68 - i * 0.18), r = S * (0.16 - i * 0.025); x.moveTo(cx + r, cy); x.arc(cx, cy, r, 0, Math.PI * 2); R(); }
      x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#ffffff';
      for (let i = 0; i < 3; i++) { const cx = S * (0.36 + i * 0.14), cy = S * (0.68 - i * 0.18), r = S * (0.16 - i * 0.025) - lw / 2; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); } })),
    // cannon fire (ep 023): a muzzle flash (spiky star, hot core), cannon smoke (big pale puffs with an ink line) and a
    // water splash (a crown of droplets round a white column)
    flash: canvasTex(THREE, S, (x) => { star(x, S / 2, S / 2, S * 0.47, S * 0.2, 11, 0.1); x.fillStyle = '#ffb02a'; x.fill(); x.lineWidth = lw * 0.8; x.strokeStyle = INK; x.stroke();
      star(x, S / 2, S / 2, S * 0.3, S * 0.13, 11, 0.25); x.fillStyle = '#fff1a0'; x.fill(); x.beginPath(); x.arc(S / 2, S / 2, S * 0.09, 0, 7); x.fillStyle = '#ffffff'; x.fill(); }),
    smoke: [0, 1, 2].map(k => canvasTex(THREE, S, (x) => { blob(x, S / 2, S / 2, S * 0.36, 8, 31 + k * 7); x.fillStyle = '#e4e0dc'; x.fill(); x.lineWidth = lw * 0.8; x.strokeStyle = 'rgba(23,18,28,.85)'; x.stroke();
      blob(x, S * 0.43, S * 0.4, S * 0.17, 6, 41 + k); x.fillStyle = '#f6f4f0'; x.fill(); blob(x, S * 0.58, S * 0.62, S * 0.16, 6, 51 + k); x.fillStyle = 'rgba(168,160,176,.45)'; x.fill(); })),
    splash: canvasTex(THREE, S, (x) => { x.beginPath(); x.moveTo(S * 0.3, S * 0.98); x.quadraticCurveTo(S * 0.32, S * 0.4, S * 0.42, S * 0.12); x.quadraticCurveTo(S * 0.5, S * 0.02, S * 0.58, S * 0.12);
      x.quadraticCurveTo(S * 0.68, S * 0.4, S * 0.7, S * 0.98); x.closePath(); x.fillStyle = '#f2f8ff'; x.fill(); x.lineWidth = lw * 0.8; x.strokeStyle = INK; x.stroke();
      x.beginPath(); x.moveTo(S * 0.44, S * 0.9); x.quadraticCurveTo(S * 0.45, S * 0.45, S * 0.5, S * 0.2); x.lineWidth = lw * 0.9; x.strokeStyle = '#a8d4f4'; x.stroke(); }),
    drop: canvasTex(THREE, S, (x) => { x.beginPath(); x.arc(S / 2, S / 2, S * 0.3, 0, 7); x.fillStyle = '#f2f8ff'; x.fill(); x.lineWidth = lw * 1.4; x.strokeStyle = INK; x.stroke(); }),
    lightning: canvasTex(THREE, S, (x) => { const P = [[0.56, 0.02], [0.36, 0.44], [0.52, 0.44], [0.3, 0.98], [0.7, 0.36], [0.53, 0.36], [0.7, 0.02]];
      x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * S, b * S)); x.closePath(); x.fillStyle = '#fff4a0'; x.fill(); x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); }),
  };
}
const LIFE = { dust: 14, sparkle: 8, glow: 18, impact: 4, steam: 24, lightning: 3, flash: 4, smoke: 75, splash: 22 };
const COUNT = { dust: 5, sparkle: 3, glow: 1, impact: 1, steam: 3, lightning: 1, flash: 2, smoke: 4, splash: 7 };

export function makeFX(THREE, scene) {
  const TEX = paint(THREE), events = [], tmp = new THREE.Vector3();
  const sprite = (tex, additive) => { const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const s = new THREE.Sprite(m); s.visible = false; s.userData.noDepth = true; s.userData.noCheck = true; s.renderOrder = 5; scene.add(s); return s; };
  function add(e) { const ev = { size: 1, seed: events.length * 7 + 3, ...e }; const n = COUNT[ev.type]; if (n == null) throw new Error('fx type ' + ev.type);
    const R = rnd(ev.seed * 977 + 11); ev.parts = [];
    for (let i = 0; i < n; i++) { const tex = Array.isArray(TEX[ev.type]) ? TEX[ev.type][i % TEX[ev.type].length] : TEX[ev.type];
      const t2 = ev.type === 'splash' && i > 0 ? TEX.drop : ev.type === 'flash' && i === 1 ? TEX.glow : tex;
      const a = (i / n) * Math.PI * 2 + R() * 0.8; ev.parts.push({ s: sprite(t2, ev.type === 'glow' || (ev.type === 'flash' && i === 1)), a, r: R(), d: R() * 2 - 1 }); }
    events.push(ev); return ev; }
  function update(t, si = null, cam = null) { let flash = 0;
    for (const ev of events) { const n = (t - ev.T) * FPS, live = n >= 0 && n < LIFE[ev.type] && (si == null || ev.shot == null || ev.shot === si);
      if (!live) { ev.parts.forEach(p => (p.s.visible = false)); continue; }
      const at = typeof ev.at === 'function' ? ev.at() : ev.at; const z = ev.size;
      ev.parts.forEach((p, i) => { const s = p.s; s.visible = true; s.position.copy(at); let sc = 0, op = 1, rot = 0;
        if (ev.type === 'dust') { const k = Math.min(1, n / 8), e = 1 - (1 - k) * (1 - k); sc = (0.3 + 1.1 * e) * 0.45 * z * (0.75 + p.r * 0.5);
          s.position.add(tmp.set(Math.cos(p.a), 0, Math.sin(p.a)).multiplyScalar(0.45 * z * e)); s.position.y += 0.12 * z + 0.18 * z * e * (0.5 + p.r); op = Math.min(1, (14 - n) / 6); rot = p.d * 0.6 + e * p.d; }
        else if (ev.type === 'sparkle') { const nn = n - i * 1.5; if (nn < 0 || nn > 6) { s.visible = false; return; } const k = nn / 6; sc = Math.sin(k * Math.PI) * 0.32 * z * (0.7 + p.r * 0.6);
          s.position.add(tmp.set(Math.cos(p.a) * 0.3, 0.15 + p.r * 0.3, Math.sin(p.a) * 0.3).multiplyScalar(z)); rot = k * 0.8 * p.d; }
        else if (ev.type === 'glow') { const k = n / 18; sc = (0.8 + 0.4 * Math.sin(k * Math.PI)) * z; op = Math.sin(k * Math.PI) * 0.55; }
        else if (ev.type === 'impact') { const k = n / 4; sc = (0.55 + 0.65 * k) * 0.7 * z; op = k < 0.75 ? 1 : (1 - k) * 4; rot = p.d * 0.3; }
        else if (ev.type === 'steam') { const nn = n - i * 4; if (nn < 0 || nn > 18) { s.visible = false; return; } const k = nn / 18; sc = (0.25 + 0.35 * k) * z;
          s.position.add(tmp.set((p.d * 0.25 + Math.sin(k * 5 + i) * 0.06) * z, (0.1 + 0.7 * k) * z, 0)); op = Math.min(1, (1 - k) * 3); }
        else if (ev.type === 'flash') { const k = n / 4; sc = (i ? 3.2 : 1.6) * z * (0.7 + 0.5 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2)); op = k < 0.5 ? 1 : (1 - k) * 2; rot = p.d * 0.5;
          if (ev.dir) s.position.addScaledVector(ev.dir, 0.25 * z); flash = Math.max(flash, (1 - k) * 0.12 * (ev.light ?? 1)); }
        else if (ev.type === 'smoke') { const nn = n - i * 2.5; if (nn < 0) { s.visible = false; return; } const k = nn / (LIFE.smoke - i * 2.5), e = 1 - Math.pow(1 - Math.min(1, nn / 18), 3);
          sc = (0.45 + 1.5 * e + 0.5 * k) * z * (0.8 + p.r * 0.4); const out = ev.dir ? tmp.copy(ev.dir) : tmp.set(Math.cos(p.a), 0, Math.sin(p.a));
          s.position.addScaledVector(out, (0.5 + 1.4 * e + i * 0.45) * z).add(tmp.set(p.d * 0.4 * z * e, (0.25 * e + 0.9 * k) * z, Math.cos(p.a) * 0.3 * z * e)); op = Math.min(1, (1 - k) * 2.5) * 0.95; rot = p.d * 0.3 + k * p.d * 0.5; }
        else if (ev.type === 'splash') { const k = n / LIFE.splash;
          if (i === 0) { const up = Math.sin(Math.min(1, k * 1.5) * Math.PI / 2), dn = k > 0.55 ? (k - 0.55) / 0.45 : 0; sc = 1.6 * z * (0.6 + 0.4 * up); s.position.y += (0.75 * up - 0.9 * dn) * z; op = 1 - dn; s.scale.set(sc * 0.75, sc * 1.25 * (1 - 0.6 * dn), 1); s.material.opacity = Math.max(0, op); s.material.rotation = 0; return; }
          const vy = 4.2 + p.r * 2.2, vx = 1.2 + p.r, tt = k * LIFE.splash / FPS; sc = 0.16 * z * (0.7 + p.r * 0.6);
          s.position.add(tmp.set(Math.cos(p.a) * vx * tt * z, (vy * tt - 4.9 * tt * tt) * z + 0.2 * z, Math.sin(p.a) * vx * tt * z)); if (s.position.y < 0) s.visible = false; op = 1; }
        else if (ev.type === 'lightning') { sc = 2.2 * z; flash = Math.max(flash, n < 1 ? 0.2 : 0.1); }
        s.scale.setScalar(Math.max(1e-3, sc)); s.material.opacity = Math.max(0, Math.min(1, op)); s.material.rotation = rot; }); }
    return { flash }; }
  const perMinute = (dur) => (events.length / dur) * 60;
  // a column of smoke rising from a burning wreck: n puffs on a loop (period P s), growing and drifting downwind
  function smokeColumn({ n = 7, size = 1, rise = 9, P = 4.2, wind = null, dark = 0.35, seed = 3 } = {}) {
    const R = rnd(seed * 131 + 7), parts = [], at = new THREE.Vector3(), w = wind || new THREE.Vector3(0.6, 0, 0.2);
    for (let i = 0; i < n; i++) { const s = sprite(TEX.smoke[i % 3], false); s.material.color.setRGB(1 - dark * 0.6, 1 - dark * 0.62, 1 - dark * 0.55); s.renderOrder = 4; parts.push({ s, ph: i / n, r: R(), d: R() * 2 - 1 }); }
    return { at, parts, update(t, on = true) { parts.forEach((p) => { const s = p.s; s.visible = on; if (!on) return; const k = ((t / P + p.ph) % 1 + 1) % 1;
      s.position.copy(at).addScaledVector(w, k * rise * 0.6).add(tmp.set(p.d * 0.3, k * rise, p.r * 0.3)); s.scale.setScalar((0.7 + 2.6 * k) * size * (0.8 + p.r * 0.4));
      s.material.opacity = Math.min(1, k * 8) * Math.min(1, (1 - k) * 2.2) * 0.92; s.material.rotation = p.d + k * p.d; }); } }; }
  // optional: invisible discs behind solid smoke puffs, so the world's ink lines don't show through the smoke. Call after update(): FX.inkMask(cam, inkClass)
  const discs = []; function inkMask(cam, inkClass) { let n = 0;
    for (const ev of events) if (['dust', 'steam', 'smoke', 'impact'].includes(ev.type)) for (const { s } of ev.parts) { if (!s.visible || s.material.opacity < 0.55) continue;
      let d = discs[n]; if (!d) { const m = new THREE.MeshBasicMaterial(); m.depthFunc = THREE.NeverDepth; m.colorWrite = false; d = discs[n] = new THREE.Mesh(new THREE.CircleGeometry(0.37, 24), m); d.userData.noCheck = d.userData.noFit = d.userData.noTone = true; inkClass(d, 'occluder'); d.frustumCulled = false; scene.add(d); }
      d.visible = true; d.position.copy(s.position); d.quaternion.copy(cam.quaternion); d.scale.setScalar(s.scale.x); n++; }
    for (; n < discs.length; n++) discs[n].visible = false; }
  return { add, update, events, perMinute, LIFE, smokeColumn, inkMask };
}
