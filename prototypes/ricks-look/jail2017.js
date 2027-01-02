// Jail / office props for Sluth Shorts in the goalie style (027 jail hack onward). Every prop is a Group, front toward +z,
// stylised (bevelled, chunky, saturated) to sit with the sticky cast and the Blender-baked sets.
//   handset(T, o)        a desk-phone handset (earpiece up, mouthpiece down, ~0.21 m long) with a short curly cord stub
//   paper(T, o)          a sheet of paper (o.w x o.h m, default A4) with a canvas face; g.userData.draw(fn, key) repaints it
//   drawCell(x, X0, Y0, w, h, open, o)   a jail-cell icon (frame, bars that slide right by open 0..1)
//   drawPen(x, txt, X0, Y0, size, col)   hand-written-looking text (slight wobble, ballpoint)
//   drawCursor(x, cx, cy, s, down)       a mouse arrow (down = clicked)
// Pure functions of t only: nothing here keeps time.
const C = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.55, ...o });
const rbox = (T, w, h, d, r = 0.01) => { const g = new T.BoxGeometry(w, h, d, 2, 2, 2), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = v.clone().set(Math.sign(v.x) * Math.max(0, Math.abs(v.x) - (w / 2 - r)), Math.sign(v.y) * Math.max(0, Math.abs(v.y) - (h / 2 - r)), Math.sign(v.z) * Math.max(0, Math.abs(v.z) - (d / 2 - r)));
    const core = v.clone().sub(q); if (q.lengthSq() > 0) q.normalize().multiplyScalar(r); p.setXYZ(i, core.x + q.x, core.y + q.y, core.z + q.z); } g.computeVertexNormals(); return g; };
const fin = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.noCheck = true; } }); return g; };
const tex = (T, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, x, t }; };

// handset: long axis along local y (earpiece at +y), the face that touches the cheek toward +z
export function handset(T, o = {}) { const g = new T.Group(); g.name = 'handset'; const col = o.color || '#2a2a34', m = C(T, col, { roughness: 0.4 });
  const bar = new T.Mesh(rbox(T, 0.042, 0.15, 0.03, 0.012), m); g.add(bar);
  for (const s of [1, -1]) { const cup = new T.Mesh(rbox(T, 0.058, 0.05, 0.045, 0.016), m); cup.position.set(0, s * 0.085, 0.012); g.add(cup);
    const grill = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.004, 18), C(T, '#111118', { roughness: 0.8 })); grill.rotation.x = Math.PI / 2; grill.position.set(0, s * 0.085, 0.036); g.add(grill); }
  // curly cord stub hanging from the mouthpiece end
  const pts = []; for (let i = 0; i <= 60; i++) { const a = i * 0.9; pts.push(new T.Vector3(Math.cos(a) * 0.008, -0.11 - i * 0.0022, Math.sin(a) * 0.008 - 0.004)); }
  const cord = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, 0.0025, 6), m); g.add(cord);
  return fin(g); }

// a sheet of paper; face toward +z; draw(fn(ctx, w, h), key) repaints the canvas only when the key changes
export function paper(T, o = {}) { const g = new T.Group(); g.name = 'paper'; const w = o.w || 0.21, h = o.h || 0.297, px = o.px || 512, ph = Math.round(px * h / w);
  const s = tex(T, px, ph); s.x.fillStyle = '#fbfaf4'; s.x.fillRect(0, 0, px, ph); s.t.needsUpdate = true;
  const face = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: s.t, roughness: 0.9, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: s.t, emissiveIntensity: o.glow ?? 0.35 }));
  face.userData.noInk = true; g.add(face);
  const back = new T.Mesh(new T.PlaneGeometry(w * 1.004, h * 1.004), C(T, '#e8e4d8', { roughness: 0.95 })); back.position.z = -0.001; back.rotation.y = Math.PI; g.add(back);
  let last = null; g.userData = { s, face, w, h, draw(fn, key) { if (key !== undefined && key === last) return; last = key; fn(s.x, px, ph); s.t.needsUpdate = true; } };
  return fin(g); }

// jail cell icon: a grey frame, a dark cell behind, bars on a door that slides right by `open` (0 shut .. 1 open)
export function drawCell(x, X0, Y0, w, h, open = 0, o = {}) { x.save(); const fr = w * 0.07;
  x.fillStyle = o.frame || '#8a96a8'; x.beginPath(); x.roundRect(X0, Y0, w, h, w * 0.04); x.fill();
  x.fillStyle = o.inside || '#1a2236'; x.fillRect(X0 + fr, Y0 + fr, w - 2 * fr, h - fr);
  if (o.light !== false) { x.fillStyle = 'rgba(255,230,140,' + (0.25 + 0.6 * open) + ')'; x.fillRect(X0 + fr, Y0 + fr, (w - 2 * fr) * open, h - fr); }
  x.beginPath(); x.rect(X0 + fr, Y0 + fr, w - 2 * fr, h - fr); x.clip();
  const dx = (w - 2 * fr) * open, n = 6, bw = (w - 2 * fr) / n;
  x.fillStyle = o.bars || '#3a4a66'; x.strokeStyle = '#0e1220'; x.lineWidth = Math.max(2, w * 0.012);
  for (let i = 0; i < n; i++) { const bx = X0 + fr + dx + i * bw + bw * 0.32; x.fillRect(bx, Y0 + fr, bw * 0.36, h - fr); x.strokeRect(bx, Y0 + fr, bw * 0.36, h - fr); }
  x.fillRect(X0 + fr + dx, Y0 + fr + (h - fr) * 0.45, w - 2 * fr, bw * 0.3); x.strokeRect(X0 + fr + dx, Y0 + fr + (h - fr) * 0.45, w - 2 * fr, bw * 0.3);
  x.restore(); x.strokeStyle = '#0e1220'; x.lineWidth = Math.max(3, w * 0.02); x.beginPath(); x.roundRect(X0, Y0, w, h, w * 0.04); x.stroke(); }

// hand-written line: each glyph nudged by a fixed pseudo-random wobble so it reads as ballpoint, not type
export function drawPen(x, txt, X0, Y0, size, col = '#1d3a9a', o = {}) { x.save(); x.font = `${o.weight || 600} ${size}px ${o.family || '"Comic Sans MS", "Segoe Print", cursive, Poppins'}`; x.fillStyle = col; x.textAlign = 'left';
  let cx = X0; for (let i = 0; i < txt.length; i++) { const ch = txt[i], h1 = Math.sin((i + 1) * 12.9898 + (o.seed || 0)) * 43758.5453, r = h1 - Math.floor(h1);
    x.save(); x.translate(cx, Y0 + (r - 0.5) * size * 0.08); x.rotate((r - 0.5) * 0.12 - 0.04); x.fillText(ch, 0, 0); x.restore(); cx += x.measureText(ch).width * 0.98; }
  x.restore(); return cx; }

// mouse arrow at its tip (cx, cy), s px tall; down = pressed (a ring pulses round the tip)
export function drawCursor(x, cx, cy, s, down = 0) { x.save(); if (down > 0) { x.strokeStyle = 'rgba(255,220,60,' + (1 - down) + ')'; x.lineWidth = s * 0.08; x.beginPath(); x.arc(cx, cy, s * (0.3 + 0.7 * down), 0, 7); x.stroke(); }
  x.translate(cx, cy); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, s); x.lineTo(s * 0.27, s * 0.76); x.lineTo(s * 0.45, s * 1.1); x.lineTo(s * 0.6, s * 1.03); x.lineTo(s * 0.42, s * 0.7); x.lineTo(s * 0.72, s * 0.7); x.closePath();
  x.fillStyle = '#ffffff'; x.fill(); x.strokeStyle = '#111'; x.lineWidth = s * 0.06; x.lineJoin = 'round'; x.stroke(); x.restore(); }
