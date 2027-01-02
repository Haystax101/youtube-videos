// READY: clayPuffs ballMarks sweatDrops swishTrail flags awnings photoCam flashStar (ep 084 "The Cheekiest Underarm Serve That Beat World Number One")
// Effects and dressing for the 1989 clay show court (clay1989.js). Every draw(t, ...) call is a pure function of the time and the event list
// it is given (no state carried between frames), so stills, chunked renders and the QA tools all see the same picture.
//   import * as CC from '../../prototypes/ricks-look/clay1989crew.js';
//   const P = CC.clayPuffs(THREE); scene.add(P);  P.userData.draw(t, [{ T, p: Vector3, s: size 0.3..1.2, n: 4..9 }], cam)   clay dust: a step, a slide, a bounce
//   const M = CC.ballMarks(THREE); scene.add(M);  M.userData.draw(t, [{ T, p, ry }])       the oval a ball leaves in the clay (stays once made)
//   const D = CC.sweatDrops(THREE); scene.add(D); D.userData.draw(t, [{ T, p: () => Vector3 (head now), v: [x, y, z] }])   drops flicked off a head
//   const W = CC.swishTrail(THREE);               W.userData.set(points, cam)                a white racket swish (ribbon along the racket head's path)
//   CC.flags(THREE, [[x, y, z, ry], ...]) -> group, .userData.update(t)                     flags on poles that wave in the wind
//   CC.awnings(THREE, [[x, y, z, ry, length], ...]) -> group, .userData.update(t)           striped canvas awnings over the stands (they breathe a little)
//   CC.photoCam(THREE) -> a 1989 film camera with a long lens (hold it at the grip: userData.grip)
//   CC.flashStar(THREE) -> sprite; .userData.draw(t, list of [T, () => Vector3]) a camera flash (0.12 s)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function tex(T, key, w, h, draw) { const c = tex.c || (tex.c = {}); if (c[key]) return c[key]; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return (c[key] = t); }
const quiet = (o) => { o.traverse((q) => { q.userData.noCheck = true; q.userData.noFit = true; q.userData.noDepth = true; q.userData.inkClass = 'hidden'; q.raycast = () => {}; q.frustumCulled = false; }); return o; };

// ---- clay dust: soft brick-orange puffs that burst out low, rise a little and thin away over 0.75 s
export function clayPuffs(T, o = {}) { const N = o.n ?? 160, g = new T.Group(); g.name = 'clayPuffs';
  const map = tex(T, 'puff', 128, 128, (x, w, h) => { const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill();
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(64 + (hash(i) - 0.5) * 90, 64 + (hash(i + 50) - 0.5) * 90, 3, 3); } });
  const pool = []; for (let i = 0; i < N; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map, color: new T.Color(o.color ?? '#c96a3c'), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.renderOrder = 5; g.add(s); pool.push(s); }
  quiet(g); const LIFE = o.life ?? 0.75;
  g.userData.draw = (t, list) => { let k = 0; for (const e of list) { const age = t - e.T; if (age < 0 || age > LIFE) continue; const n = e.n ?? 6, S = e.s ?? 0.6, u = age / LIFE, spread = 1 - Math.exp(-age * 7);
      for (let i = 0; i < n && k < N; i++, k++) { const sp = pool[k], a = hash(e.T * 31 + i) * 6.283, r = (0.15 + 0.35 * hash(e.T * 17 + i * 3)) * S, dir = e.dir ?? null;
        sp.visible = true; sp.position.set(e.p.x + Math.cos(a) * r * spread + (dir ? dir[0] * spread * 0.5 * S : 0), e.p.y + 0.04 + (0.08 + 0.22 * hash(i + e.T)) * S * spread + 0.12 * age, e.p.z + Math.sin(a) * r * spread + (dir ? dir[2] * spread * 0.5 * S : 0));
        const sc = S * (0.16 + 0.42 * Math.sqrt(u)) * (0.7 + 0.6 * hash(i * 7 + e.T)); sp.scale.set(sc, sc * 0.8, 1); sp.material.opacity = 0.75 * Math.pow(1 - u, 1.4) * clamp(age / 0.04); } }
    for (; k < N; k++) pool[k].visible = false; g.visible = true; };
  return g; }

// ---- ball marks: the darker oval smudge a ball leaves on clay
export function ballMarks(T, o = {}) { const N = o.n ?? 14, g = new T.Group(); g.name = 'ballMarks';
  const map = tex(T, 'bmark', 128, 64, (x) => { x.save(); x.translate(64, 32); x.scale(2, 1); const gr = x.createRadialGradient(0, 0, 2, 0, 0, 30); gr.addColorStop(0, 'rgba(90,28,10,0.75)'); gr.addColorStop(0.7, 'rgba(110,36,14,0.45)'); gr.addColorStop(1, 'rgba(110,36,14,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 30, 0, 7); x.fill(); x.restore(); x.lineWidth = 3; x.strokeStyle = 'rgba(235,150,105,0.35)'; x.beginPath(); x.ellipse(64, 32, 52, 22, 0, 0, 7); x.stroke(); });
  const pool = []; for (let i = 0; i < N; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.34, 0.15), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.visible = false; g.add(m); pool.push(m); }
  quiet(g);
  g.userData.draw = (t, list) => { let k = 0; for (const e of list) { if (t < e.T || k >= N) continue; const m = pool[k++]; m.visible = true; m.position.set(e.p.x, (e.p.y ?? 0) + 0.008, e.p.z); m.rotation.set(-Math.PI / 2, 0, e.ry ?? 0); m.material.opacity = clamp((t - e.T) / 0.06); }
    for (; k < N; k++) pool[k].visible = false; };
  return g; }

// ---- sweat drops: cartoon teardrops (white with a blue rim) thrown off a head, falling under gravity
export function sweatDrops(T, o = {}) { const N = o.n ?? 24, g = new T.Group(); g.name = 'sweatDrops';
  const map = tex(T, 'drop', 64, 96, (x, w, h) => { x.beginPath(); x.moveTo(32, 6); x.bezierCurveTo(50, 36, 56, 52, 56, 64); x.arc(32, 64, 24, 0, Math.PI); x.bezierCurveTo(8, 52, 14, 36, 32, 6); x.closePath();
    x.fillStyle = '#e8f6ff'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#3a8ad8'; x.stroke(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(24, 60, 5, 9, 0.3, 0, 7); x.fill(); });
  const pool = []; for (let i = 0; i < N; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.renderOrder = 6; g.add(s); pool.push(s); }
  quiet(g);
  g.userData.draw = (t, list) => { let k = 0; for (const e of list) { const age = t - e.T, L = e.life ?? 0.55; if (age < 0 || age > L || k >= N) continue; const s = pool[k++], p = typeof e.p === 'function' ? e.p() : e.p, v = e.v || [0.3, 0.9, 0.2];
      s.visible = true; s.position.set(p.x + v[0] * age, p.y + v[1] * age - 4.9 * age * age, p.z + v[2] * age); const sc = (e.s ?? 0.07) * (0.6 + 0.4 * clamp(age / 0.08)); s.scale.set(sc, sc * 1.5, 1); s.material.opacity = clamp(age / 0.03) * clamp((L - age) / 0.12); s.material.rotation = -Math.atan2(v[0], v[1] - 9.8 * age) * 0.6; }
    for (; k < N; k++) pool[k].visible = false; };
  return g; }

// ---- a racket swish: a wide white ribbon along the racket head's path that fades toward its tail
export function swishTrail(T, o = {}) { const N = o.n ?? 12, w = o.w ?? 0.16, g = new T.BufferGeometry(), pos = new Float32Array(N * 2 * 3), al = new Float32Array(N * 2), idx = [];
  for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('alpha', new T.BufferAttribute(al, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: new T.Color(o.color ?? '#ffffff') }, k: { value: 1 } },
    vertexShader: 'attribute float alpha; varying float va; void main(){ va = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 c; uniform float k; varying float va; void main(){ gl_FragColor = vec4(c, va * 0.85 * k); }' });
  const mesh = new T.Mesh(g, m); mesh.name = 'swish'; quiet(mesh); const a = new T.Vector3(), b = new T.Vector3(), side = new T.Vector3();
  mesh.userData.set = (pts, cam, k = 1) => { mesh.visible = pts.length > 1 && k > 0.01; if (!mesh.visible) return; m.uniforms.k.value = k; mesh.updateMatrixWorld(true); const inv = mesh.matrixWorld.clone().invert();
    for (let i = 0; i < N; i++) { const f = i / (N - 1) * (pts.length - 1), j = Math.min(Math.floor(f), pts.length - 2), p = pts[j].clone().lerp(pts[j + 1], f - j), q = pts[Math.min(j + 1, pts.length - 1)];
      a.copy(q).sub(pts[j]); b.copy(cam.position).sub(p); side.copy(a).cross(b).normalize(); const ww = w * (1 - i / N) * 0.5;
      const L = p.clone().addScaledVector(side, ww).applyMatrix4(inv), R = p.clone().addScaledVector(side, -ww).applyMatrix4(inv); pos.set([L.x, L.y, L.z], i * 6); pos.set([R.x, R.y, R.z], i * 6 + 3); al[i * 2] = al[i * 2 + 1] = 1 - i / N; }
    g.attributes.position.needsUpdate = true; g.attributes.alpha.needsUpdate = true; g.computeBoundingSphere(); };
  mesh.visible = false; return mesh; }

// ---- flags on poles (the tricolour-free set: plain pennants in court colours), waving in a gusty breeze
export function flags(T, spots, o = {}) { const g = new T.Group(); g.name = 'flags'; const cols = o.colors ?? [['#1f5a3a', '#ffd23a'], ['#ffffff', '#d8261c'], ['#1f3a6a', '#ffffff'], ['#d8541c', '#ffffff']]; const waves = [];
  spots.forEach(([x, y, z, ry], i) => { const p = new T.Group(); p.position.set(x, y, z); p.rotation.y = ry ?? 0; g.add(p);
    const pole = new T.Mesh(new T.CylinderGeometry(0.03, 0.035, 3.2, 8), new T.MeshStandardMaterial({ color: '#d8d8d0', roughness: 0.4, metalness: 0.3 })); pole.position.y = 1.6; p.add(pole);
    const [c1, c2] = cols[i % cols.length], map = tex(T, 'flag' + (i % cols.length), 128, 80, (x, w, h) => { x.fillStyle = c1; x.fillRect(0, 0, w, h); x.fillStyle = c2; x.fillRect(0, h * 0.38, w, h * 0.24); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); });
    const geo = new T.PlaneGeometry(1.3, 0.8, 16, 4); geo.translate(0.65, 0, 0); const base = geo.attributes.position.array.slice();
    const f = new T.Mesh(geo, new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.8 })); f.position.y = 2.75; p.add(f); waves.push({ geo, base, ph: i * 1.7 }); });
  quiet(g);
  g.userData.update = (t) => { for (const { geo, base, ph } of waves) { const a = geo.attributes.position.array, gust = 0.75 + 0.25 * Math.sin(t * 0.7 + ph);
      for (let i = 0; i < a.length; i += 3) { const x = base[i], k = x / 1.3; a[i + 2] = base[i + 2] + k * 0.22 * gust * Math.sin(x * 5.5 - t * 7.5 + ph) + k * k * 0.1 * Math.sin(t * 3.1 + ph); a[i + 1] = base[i + 1] - k * k * 0.12 * (1 - gust); }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); } };
  return g; }

// ---- striped canvas awnings along the top of a stand (a slow breath in the breeze)
export function awnings(T, spans, o = {}) { const g = new T.Group(); g.name = 'awnings'; const parts = [];
  const map = tex(T, 'awning', 256, 64, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#f4efe2' : (o.color ?? '#1f6a44'); x.fillRect(i * 16, 0, 16, h); } x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, h - 10, w, 10);
    for (let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? '#f4efe2' : (o.color ?? '#1f6a44'); x.beginPath(); x.moveTo(i * 8, h - 10); x.lineTo(i * 8 + 8, h - 10); x.lineTo(i * 8 + 4, h); x.fill(); } });
  for (const [x, y, z, ry, L] of spans) { const p = new T.Group(); p.position.set(x, y, z); p.rotation.y = ry ?? 0; g.add(p); const m = map.clone(); m.needsUpdate = true; m.wrapS = T.RepeatWrapping; m.repeat.set(L / 4, 1);
    const sheet = new T.Mesh(new T.PlaneGeometry(L, 1.6, 1, 1), new T.MeshStandardMaterial({ map: m, side: T.DoubleSide, roughness: 0.85 })); sheet.rotation.x = -1.05; sheet.position.set(0, 0, 0.55); p.add(sheet); parts.push(sheet);
    for (let i = 0; i <= Math.floor(L / 4); i++) { const post = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.6, 6), new T.MeshStandardMaterial({ color: '#2a2a2e', roughness: 0.5 })); post.position.set(-L / 2 + i * (L / Math.floor(L / 4)), -0.5, 1.15); p.add(post); } }
  quiet(g); g.userData.update = (t) => { parts.forEach((s, i) => { s.rotation.x = -1.05 + 0.025 * Math.sin(t * 1.3 + i); }); }; return g; }

// ---- a 1989 film camera with a long telephoto lens (photographers' pit)
export function photoCam(T) { const g = new T.Group(); g.name = 'photoCam'; const blk = new T.MeshStandardMaterial({ color: '#1a1a1e', roughness: 0.45 }), chrome = new T.MeshStandardMaterial({ color: '#c8c8cc', roughness: 0.3, metalness: 0.6 }), wht = new T.MeshStandardMaterial({ color: '#f2f0e8', roughness: 0.5 });
  const body = new T.Mesh(new T.BoxGeometry(0.15, 0.1, 0.08), blk); g.add(body); const top = new T.Mesh(new T.BoxGeometry(0.15, 0.012, 0.082), chrome); top.position.y = 0.054; g.add(top);
  const prism = new T.Mesh(new T.BoxGeometry(0.06, 0.04, 0.06), blk); prism.position.y = 0.07; g.add(prism);
  const lens = new T.Mesh(new T.CylinderGeometry(0.04, 0.045, 0.32, 14), wht); lens.rotation.x = Math.PI / 2; lens.position.z = 0.2; g.add(lens); const hood = new T.Mesh(new T.CylinderGeometry(0.05, 0.046, 0.06, 14), blk); hood.rotation.x = Math.PI / 2; hood.position.z = 0.38; g.add(hood);
  g.userData.grip = new T.Vector3(0.07, -0.02, 0); g.traverse((q) => { if (q.isMesh) q.castShadow = true; q.userData.noCheck = true; }); return g; }

// ---- a camera flash: a white four-point star with a soft glow, 0.12 s
export function flashStar(T) { const map = tex(T, 'flash', 128, 128, (x) => { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 60); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,240,0.7)'); gr.addColorStop(1, 'rgba(255,255,220,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(64, 4); x.lineTo(70, 58); x.lineTo(124, 64); x.lineTo(70, 70); x.lineTo(64, 124); x.lineTo(58, 70); x.lineTo(4, 64); x.lineTo(58, 58); x.closePath(); x.fill(); });
  const g = new T.Group(); g.name = 'flashes'; const pool = []; for (let i = 0; i < 4; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, toneMapped: false })); s.visible = false; s.renderOrder = 7; g.add(s); pool.push(s); }
  quiet(g); g.userData.draw = (t, list) => { let k = 0; for (const [T0, pf, size] of list) { const a = t - T0; if (a < 0 || a > 0.12 || k >= 4) continue; const s = pool[k++], p = pf(); s.visible = true; s.position.copy(p); const sc = (size ?? 0.35) * (1 - a / 0.12 * 0.5); s.scale.set(sc, sc, 1); s.material.opacity = 1 - a / 0.12; }
    for (; k < 4; k++) pool[k].visible = false; }; return g; }
