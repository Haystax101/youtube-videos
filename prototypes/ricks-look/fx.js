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
    lightning: canvasTex(THREE, S, (x) => { const P = [[0.56, 0.02], [0.36, 0.44], [0.52, 0.44], [0.3, 0.98], [0.7, 0.36], [0.53, 0.36], [0.7, 0.02]];
      x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * S, b * S)); x.closePath(); x.fillStyle = '#fff4a0'; x.fill(); x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); }),
  };
}
const LIFE = { dust: 14, sparkle: 8, glow: 18, impact: 4, steam: 24, lightning: 3 };
const COUNT = { dust: 5, sparkle: 3, glow: 1, impact: 1, steam: 3, lightning: 1 };

export function makeFX(THREE, scene) {
  const TEX = paint(THREE), events = [], tmp = new THREE.Vector3();
  const sprite = (tex, additive) => { const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const s = new THREE.Sprite(m); s.visible = false; s.userData.noDepth = true; s.userData.noCheck = true; s.renderOrder = 5; scene.add(s); return s; };
  function add(e) { const ev = { size: 1, seed: events.length * 7 + 3, ...e }; const n = COUNT[ev.type]; if (n == null) throw new Error('fx type ' + ev.type);
    const R = rnd(ev.seed * 977 + 11); ev.parts = [];
    for (let i = 0; i < n; i++) { const tex = Array.isArray(TEX[ev.type]) ? TEX[ev.type][i % TEX[ev.type].length] : TEX[ev.type];
      const a = (i / n) * Math.PI * 2 + R() * 0.8; ev.parts.push({ s: sprite(tex, ev.type === 'glow'), a, r: R(), d: R() * 2 - 1 }); }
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
        else if (ev.type === 'lightning') { sc = 2.2 * z; flash = Math.max(flash, n < 1 ? 0.2 : 0.1); }
        s.scale.setScalar(Math.max(1e-3, sc)); s.material.opacity = Math.max(0, Math.min(1, op)); s.material.rotation = rot; }); }
    return { flash }; }
  const perMinute = (dur) => (events.length / dur) * 60;
  return { add, update, events, perMinute, LIFE };
}
