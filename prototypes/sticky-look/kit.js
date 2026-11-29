// Set kit for the "sticky" look (george, 29 Nov: match @heymiloq's scene fidelity). Hand-painted canvas textures that
// come with a matching normal map (so wood grain, plank gaps, rope twists and stone joints catch the low sun), a
// gradient sky with toon clouds, an environment map for soft reflections, and stylised water.
//
//   import * as K from '../../prototypes/sticky-look/kit.js';
//   const P = K.planks(THREE, { base: '#9a6a42', n: 8 });  new THREE.MeshStandardMaterial({ ...P, roughness: 0.8 })

export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const shade = (c, k, add = 0) => { const [r, g, b] = hex(c); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k + add))); return `rgb(${f(r)},${f(g)},${f(b)})`; };

// paint a colour canvas and a height canvas together; returns { map, normalMap }
export function paint(THREE, w, h, draw, { rx = 1, ry = 1, strength = 2.2, normal = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const hc = document.createElement('canvas'); hc.width = w; hc.height = h; const hx = hc.getContext('2d'); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  draw(x, hx, w, h);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(rx, ry);
  const out = { map };
  if (normal) { const src = hx.getImageData(0, 0, w, h).data, nd = new ImageData(w, h); const H = (i, j) => src[(((j + h) % h) * w + ((i + w) % w)) * 4] / 255;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = (H(i + 1, j) - H(i - 1, j)) * strength, dy = (H(i, j + 1) - H(i, j - 1)) * strength; const l = Math.hypot(dx, dy, 1), o = (j * w + i) * 4;
      nd.data[o] = (-dx / l * 0.5 + 0.5) * 255; nd.data[o + 1] = (dy / l * 0.5 + 0.5) * 255; nd.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; nd.data[o + 3] = 255; }
    const nc = document.createElement('canvas'); nc.width = w; nc.height = h; nc.getContext('2d').putImageData(nd, 0, 0);
    const nm = new THREE.CanvasTexture(nc); nm.wrapS = nm.wrapT = THREE.RepeatWrapping; nm.repeat.set(rx, ry); nm.anisotropy = 8; out.normalMap = nm; }
  return out;
}
// soft blotchy variation (paint, not speckle: speckle reads as pizza in close-ups)
export function blotch(x, w, h, r, n, cols, a0 = 0.04, a1 = 0.08, s0 = 10, s1 = 40) { for (let i = 0; i < n; i++) { const c = cols[Math.floor(r() * cols.length)]; x.fillStyle = c.replace(')', `,${a0 + r() * (a1 - a0)})`).replace('rgb(', 'rgba('); x.beginPath(); x.ellipse(r() * w, r() * h, s0 + r() * (s1 - s0), (s0 + r() * (s1 - s0)) * 0.6, r() * 3, 0, 7); x.fill(); } }

// wooden planks running along u, n planks down v. Grain, knots, nail heads, worn lighter edges, dark gaps.
export function planks(THREE, { base = '#9a6a42', n = 8, seed = 1, w = 1024, h = 1024, rx = 1, ry = 1, nails = true, vary = 0.16, gap = 0.07, butt = true } = {}) {
  return paint(THREE, w, h, (x, hx) => {
    const r = rng(seed), ph = h / n;
    for (let i = 0; i < n; i++) { const y0 = i * ph; const segs = butt ? 1 + Math.floor(r() * 2) : 1; let xs = 0;
      for (let s = 0; s < segs; s++) { const x1 = s === segs - 1 ? w : xs + w * (0.35 + r() * 0.4);
        const k = 1 - vary / 2 + r() * vary; x.fillStyle = shade(base, k); x.fillRect(xs, y0, x1 - xs, ph);
        hx.fillStyle = `rgb(${180 + r() * 30},${180},${180})`; hx.fillRect(xs, y0, x1 - xs, ph);
        // grain: long wavy strokes
        for (let g = 0; g < ph / 3.2; g++) { const yy = y0 + 3 + r() * (ph - 6), amp = 1 + r() * 4, fq = 0.004 + r() * 0.01, ph0 = r() * 7;
          x.strokeStyle = r() < 0.75 ? `rgba(50,28,14,${0.05 + r() * 0.1})` : `rgba(255,230,190,${0.04 + r() * 0.06})`; x.lineWidth = 0.8 + r() * 1.8; x.beginPath();
          for (let u = xs; u <= x1; u += 12) { const v = yy + Math.sin(u * fq + ph0) * amp; u === xs ? x.moveTo(u, v) : x.lineTo(u, v); } x.stroke(); }
        // knots
        if (r() < 0.45) { const kx = xs + r() * (x1 - xs), ky = y0 + ph * (0.3 + r() * 0.4), kr = ph * (0.08 + r() * 0.08);
          for (let q = 4; q >= 1; q--) { x.strokeStyle = `rgba(60,32,16,${0.12 + q * 0.04})`; x.lineWidth = 1.5; x.beginPath(); x.ellipse(kx, ky, kr * q * 0.9, kr * q * 0.45, 0, 0, 7); x.stroke(); }
          x.fillStyle = 'rgba(50,26,12,.45)'; x.beginPath(); x.ellipse(kx, ky, kr * 0.7, kr * 0.4, 0, 0, 7); x.fill(); hx.fillStyle = '#909090'; hx.beginPath(); hx.ellipse(kx, ky, kr, kr * 0.5, 0, 0, 7); hx.fill(); }
        // worn top edge highlight, shadowed lower edge
        x.fillStyle = 'rgba(255,235,200,.13)'; x.fillRect(xs, y0 + ph * gap, x1 - xs, ph * 0.08); x.fillStyle = 'rgba(30,15,5,.22)'; x.fillRect(xs, y0 + ph * 0.86, x1 - xs, ph * 0.14 - ph * gap);
        // butt joint and nails
        x.fillStyle = 'rgba(25,12,5,.8)'; x.fillRect(x1 - 2, y0, 4, ph); hx.fillStyle = '#202020'; hx.fillRect(x1 - 2, y0, 4, ph);
        if (nails) for (const nx of [xs + 14, x1 - 14]) for (const ny of [y0 + ph * 0.3, y0 + ph * 0.7]) { x.fillStyle = 'rgba(40,30,30,.75)'; x.beginPath(); x.arc(nx, ny, 3.2, 0, 7); x.fill(); hx.fillStyle = '#d0d0d0'; hx.beginPath(); hx.arc(nx, ny, 3, 0, 7); hx.fill(); }
        xs = x1; }
      x.fillStyle = 'rgba(20,10,4,.85)'; x.fillRect(0, y0, w, ph * gap); hx.fillStyle = '#101010'; hx.fillRect(0, y0, w, ph * gap); }
  }, { rx, ry, strength: 3 });
}

// painted hull strakes: planks plus a painted band (with chipped paint showing wood)
export function hullTex(THREE, { wood = '#6e4a2e', bands = [], seed = 5, n = 14 } = {}) {
  return paint(THREE, 1024, 1024, (x, hx) => {
    const r = rng(seed), ph = 1024 / n;
    for (let i = 0; i < n; i++) { const y0 = i * ph; x.fillStyle = shade(wood, 0.9 + r() * 0.2); x.fillRect(0, y0, 1024, ph); hx.fillStyle = '#b8b8b8'; hx.fillRect(0, y0, 1024, ph);
      for (let g = 0; g < 12; g++) { const yy = y0 + r() * ph; x.strokeStyle = `rgba(40,22,10,${0.06 + r() * 0.08})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(300, yy + (r() - 0.5) * 6, 700, yy + (r() - 0.5) * 6, 1024, yy); x.stroke(); }
      x.fillStyle = 'rgba(15,8,3,.7)'; x.fillRect(0, y0, 1024, 3); hx.fillStyle = '#303030'; hx.fillRect(0, y0, 1024, 3);
      x.fillStyle = 'rgba(255,230,190,.08)'; x.fillRect(0, y0 + 3, 1024, ph * 0.12); }
    for (const b of bands) { const y0 = b.v0 * 1024, y1 = b.v1 * 1024; x.fillStyle = b.color; x.fillRect(0, y0, 1024, y1 - y0);
      for (let i = 0; i < 40; i++) { x.fillStyle = shade(wood, 1.0); x.beginPath(); x.ellipse(r() * 1024, y0 + r() * (y1 - y0), 4 + r() * 14, 2 + r() * 5, 0, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(0, y0, 1024, 4); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, y1 - 5, 1024, 5);
      if (b.ports) for (let k = 0; k < b.ports; k++) { const px = (k + 0.5) * 1024 / b.ports; x.fillStyle = '#1a1210'; x.fillRect(px - 26, y0 + (y1 - y0) * 0.2, 52, (y1 - y0) * 0.6); x.strokeStyle = b.trim || '#d9b24a'; x.lineWidth = 5; x.strokeRect(px - 26, y0 + (y1 - y0) * 0.2, 52, (y1 - y0) * 0.6); } }
    // waterline grime
    const g = x.createLinearGradient(0, 860, 0, 1024); g.addColorStop(0, 'rgba(40,60,40,0)'); g.addColorStop(1, 'rgba(40,60,40,.5)'); x.fillStyle = g; x.fillRect(0, 860, 1024, 164);
  }, { strength: 2.5 });
}

// sailcloth: warm canvas panels with stitched seams and soft weathering
export function sailTex(THREE, { base = '#efe4cc', seams = 7, seed = 3, patch = true } = {}) {
  return paint(THREE, 512, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 120, [shade(base, 0.8), shade(base, 1.06)], 0.05, 0.12, 20, 80);
    for (let i = 1; i < seams; i++) { const u = i * w / seams; x.fillStyle = 'rgba(120,100,70,.35)'; x.fillRect(u - 2, 0, 4, h); x.strokeStyle = 'rgba(90,70,50,.35)'; x.setLineDash([5, 6]); x.lineWidth = 1.5; x.beginPath(); x.moveTo(u + 6, 0); x.lineTo(u + 6, h); x.stroke(); x.setLineDash([]);
      hx.fillStyle = '#a8a8a8'; hx.fillRect(u - 3, 0, 6, h); }
    for (let k = 0; k < 4; k++) { const y = (k + 1) * h / 5; x.fillStyle = 'rgba(110,90,60,.3)'; for (let u = 10; u < w; u += 24) { x.beginPath(); x.arc(u, y, 3, 0, 7); x.fill(); } }   // reef points
    if (patch) { x.fillStyle = shade(base, 0.86); x.fillRect(w * 0.6, h * 0.42, 70, 60); x.strokeStyle = 'rgba(90,70,50,.5)'; x.setLineDash([5, 4]); x.lineWidth = 2; x.strokeRect(w * 0.6, h * 0.42, 70, 60); x.setLineDash([]); }
    x.strokeStyle = 'rgba(120,95,60,.6)'; x.lineWidth = 10; x.strokeRect(0, 0, w, h); }, { strength: 1.6 });
}

export function ropeTex(THREE, { base = '#c2a06a' } = {}) {
  return paint(THREE, 64, 256, (x, hx, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let y = -w; y < h + w; y += 14) { x.strokeStyle = shade(base, 0.62); x.lineWidth = 4; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + 22); x.stroke(); x.strokeStyle = shade(base, 1.15); x.lineWidth = 2; x.beginPath(); x.moveTo(0, y + 5); x.lineTo(w, y + 27); x.stroke();
      hx.strokeStyle = '#303030'; hx.lineWidth = 4; hx.beginPath(); hx.moveTo(0, y); hx.lineTo(w, y + 22); hx.stroke(); } }, { ry: 1, strength: 2 });
}

export function sandTex(THREE, { base = '#e8d3a0', seed = 2 } = {}) {
  return paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 260, [shade(base, 0.86), shade(base, 1.08)], 0.06, 0.14, 8, 46);
    for (let i = 0; i < 60; i++) { const y = r() * h; x.strokeStyle = `rgba(150,120,70,${0.08 + r() * 0.06})`; x.lineWidth = 2; x.beginPath(); x.moveTo(0, y); for (let u = 0; u <= w; u += 16) x.lineTo(u, y + Math.sin(u * 0.03 + i) * 5); x.stroke();
      hx.strokeStyle = '#a0a0a0'; hx.lineWidth = 3; hx.beginPath(); hx.moveTo(0, y); for (let u = 0; u <= w; u += 16) hx.lineTo(u, y + Math.sin(u * 0.03 + i) * 5); hx.stroke(); } }, { strength: 1.2 });
}

export function stoneTex(THREE, { base = '#8c8a86', seed = 4 } = {}) {
  return paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = shade(base, 0.6); x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, rr = 22 + r() * 34; x.fillStyle = shade(base, 0.85 + r() * 0.3); hx.fillStyle = `rgb(${150 + r() * 80},0,0)`;
      for (const [c, f] of [[x, 1], [hx, 1]]) { c.beginPath(); for (let a = 0; a < 7; a++) { const ang = a / 7 * Math.PI * 2, rad = rr * (0.75 + r() * 0.35); c.lineTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.8); } c.closePath(); c.fill(); }
      x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.ellipse(cx - rr * 0.2, cy - rr * 0.25, rr * 0.5, rr * 0.25, 0, 0, 7); x.fill(); } }, { strength: 2 });
}

// gradient sky dome with a warm glow round the sun
export function skyDome(THREE, { top = '#4f8fd6', mid = '#9cc8ee', horizon = '#f2e2c4', sunDir = new THREE.Vector3(-0.5, 0.3, -0.8), glow = '#ffe2a8', r = 1800 } = {}) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(top) }, mid: { value: new THREE.Color(mid) }, hor: { value: new THREE.Color(horizon) }, glow: { value: new THREE.Color(glow) }, sd: { value: sunDir.clone().normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 top, mid, hor, glow, sd; varying vec3 vD; void main(){ float y = clamp(vD.y, -0.2, 1.0);
      vec3 c = mix(hor, mid, smoothstep(0.0, 0.18, y)); c = mix(c, top, smoothstep(0.18, 0.7, y)); if (y < 0.0) c = hor;
      float s = max(dot(normalize(vD), sd), 0.0); c += glow * (pow(s, 12.0) * 0.35 + pow(s, 200.0) * 0.8);
      gl_FragColor = vec4(c, 1.0); }` });
  m.userData.set = (o) => { for (const k of ['top', 'mid', 'glow']) if (o[k]) m.uniforms[k].value.set(o[k]); if (o.horizon) m.uniforms.hor.value.set(o.horizon); if (o.sunDir) m.uniforms.sd.value.copy(o.sunDir).normalize(); };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), m); mesh.frustumCulled = false; mesh.renderOrder = -10; mesh.userData.noDepth = true; return mesh;
}

// puffy toon cloud: a cluster of spheres, soft 3-step shading, no ink (like the reference's steam and clouds)
export function cloud(THREE, { seed = 1, n = 9, size = 1, color = '#ffffff', shadow = '#c9d3e6' } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const m = new THREE.MeshToonMaterial({ color, emissive: new THREE.Color(shadow).multiplyScalar(0.55), gradientMap: (() => { const d = new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.needsUpdate = true; return t; })() });
  for (let i = 0; i < n; i++) { const s = (0.5 + r() * 0.7) * size; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 3), m); b.position.set((r() - 0.5) * 2.6 * size, (r() * 0.6 - 0.1) * size * (1 - Math.abs(i / n - 0.5)), (r() - 0.5) * 1.1 * size); b.scale.y = 0.8; g.add(b); }
  g.userData.mat = m; return g;
}

// environment map from a sky-only scene (soft sky reflections on wood, brass and water)
export function envFrom(THREE, renderer, sky) {
  const s = new THREE.Scene(); const c = sky.clone(); c.material = sky.material; s.add(c);
  const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromScene(s, 0.02); pm.dispose(); return rt.texture;
}

// stylised sea: a big plane with gentle vertex swell, two scrolling normal layers, depth tint toward the horizon
export function makeSea(THREE, { size = 3000, color = '#1f8fa8', deep = '#145f86', seed = 9 } = {}) {
  const nrm = paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); for (let i = 0; i < 900; i++) { const cx = r() * w, cy = r() * h, rr = 6 + r() * 26; const g = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, `rgba(255,255,255,${0.15 + r() * 0.25})`); g.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = g; hx.beginPath(); hx.ellipse(cx, cy, rr * 1.8, rr, 0, 0, 7); hx.fill(); } }, { strength: 3.5 }).normalMap;
  nrm.repeat.set(size / 9, size / 9);
  const geo = new THREE.PlaneGeometry(size, size, 220, 220).rotateX(-Math.PI / 2);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.26, metalness: 0.0, normalMap: nrm, normalScale: new THREE.Vector2(0.8, 0.8), envMapIntensity: 0.9 });
  const U = { uT: { value: 0 }, uDeep: { value: new THREE.Color(deep) } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform float uT;\nvarying float vDist;\nvarying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wp0 = modelMatrix * vec4(transformed, 1.0);
      transformed.y += sin(wp0.x * 0.21 + uT * 1.1) * 0.09 + sin(wp0.z * 0.17 - uT * 0.9) * 0.08 + sin((wp0.x + wp0.z) * 0.55 + uT * 1.9) * 0.025;
      vWP = wp0.xyz;`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vDist = -mvPosition.z;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_NORMALMAP\n vNormalMapUv += vec2(uT * 0.004, uT * 0.0025);\n#endif');
    sh.fragmentShader = 'uniform vec3 uDeep;\nuniform float uT;\nvarying float vDist;\nvarying vec3 vWP;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
   diffuseColor.rgb = mix(diffuseColor.rgb, uDeep, smoothstep(30.0, 260.0, vDist));
   // stylised crest lines: thin broken white ridges that drift, fading out with distance (Synty-like sea)
   vec2 q = vWP.xz * 0.32; q += vec2(sin(q.y * 1.3 + uT * 0.5), cos(q.x * 1.1 - uT * 0.4)) * 0.9;
   float w = sin(q.x * 1.7 + q.y * 0.6 + uT * 1.1) * sin(q.y * 1.9 - q.x * 0.4 - uT * 0.8);
   vec2 q2 = vWP.xz * 0.9 + vec2(uT * 0.3, -uT * 0.2); float w2 = sin(q2.x * 1.3 + sin(q2.y * 1.7)) * sin(q2.y * 1.1 + sin(q2.x * 1.5));
   float fade = 1.0 - smoothstep(18.0, 140.0, vDist);
   float l1 = abs(sin(q.x * 1.6 + q.y * 0.5 + uT * 0.9)), l2 = abs(sin(q2.x * 0.9 - q2.y * 0.7 + w * 0.8));
   float crest = ((1.0 - smoothstep(0.015, 0.07, l1)) * smoothstep(0.35, 0.85, w) * 0.7 + (1.0 - smoothstep(0.01, 0.05, l2)) * smoothstep(0.55, 0.95, w2) * 0.4) * fade;
   diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.96, 1.0), crest);
   diffuseColor.rgb *= 0.9 + 0.2 * smoothstep(-0.6, 0.8, w) * fade;`); };
  m.customProgramCacheKey = () => 'sea';
  const mesh = new THREE.Mesh(geo, m); mesh.receiveShadow = true; mesh.userData.U = U; return mesh;
}

// foam ring texture (white broken band) for hull wakes and surf lines
export function foamTex(THREE, seed = 6) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); const r = rng(seed);
  for (let i = 0; i < 260; i++) { const u = r() * 512, v = 64 + (r() - 0.5) * 70 * r(); x.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`; x.beginPath(); x.ellipse(u, v, 6 + r() * 24, 3 + r() * 8, 0, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
