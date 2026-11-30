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
// Ricks look (textures/REPORT.md): the height canvas is blurred (blur px, wrapping so it still tiles) before normals are
// derived, so normals tilt 3-8 deg (p90) instead of crunching; and no albedo pixel falls below L* `floor` (25) unless a
// texture opts out (floor: 0) for deliberate ink. normalScale 0.5 is the matching material setting (NORMAL_SCALE).
export const NORMAL_SCALE = 0.5;
export function paint(THREE, w, h, draw, { rx = 1, ry = 1, strength = 2.2, normal = true, blur = 1.2, floor = 25 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const hc = document.createElement('canvas'); hc.width = w; hc.height = h; const hx = hc.getContext('2d'); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  draw(x, hx, w, h);
  if (floor > 0) liftFloor(x, w, h, floor);
  if (blur > 0 && normal) blurWrap(hx, hc, w, h, blur);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(rx, ry);
  const out = { map };
  if (normal) { const src = hx.getImageData(0, 0, w, h).data, nd = new ImageData(w, h); const H = (i, j) => src[(((j + h) % h) * w + ((i + w) % w)) * 4] / 255;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = (H(i + 1, j) - H(i - 1, j)) * strength, dy = (H(i, j + 1) - H(i, j - 1)) * strength; const l = Math.hypot(dx, dy, 1), o = (j * w + i) * 4;
      nd.data[o] = (-dx / l * 0.5 + 0.5) * 255; nd.data[o + 1] = (dy / l * 0.5 + 0.5) * 255; nd.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; nd.data[o + 3] = 255; }
    const nc = document.createElement('canvas'); nc.width = w; nc.height = h; nc.getContext('2d').putImageData(nd, 0, 0);
    const nm = new THREE.CanvasTexture(nc); nm.wrapS = nm.wrapT = THREE.RepeatWrapping; nm.repeat.set(rx, ry); nm.anisotropy = 8; out.normalMap = nm; }
  return out;
}
// L* floor: pixels darker than L* `L0` are lifted to it keeping their hue (alpha untouched). L* 25 = Y 0.0452.
function liftFloor(x, w, h, L0) {
  const yMin = L0 > 8 ? Math.pow((L0 + 16) / 116, 3) : L0 / 903.3, lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const enc = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  const id = x.getImageData(0, 0, w, h), d = id.data; let n = 0;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const r = lin(d[i]), g = lin(d[i + 1]), b = lin(d[i + 2]), Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (Y >= yMin) continue; n++;
    if (Y < 1e-4) { const v = enc(yMin); d[i] = d[i + 1] = d[i + 2] = v; continue; }
    // scale up, then pour any channel over 1 into grey (keeps the hue as far as possible)
    let k = yMin / Y, R = r * k, G = g * k, B = b * k; const m = Math.max(R, G, B); if (m > 1) { const t = (m - 1) / m; R = R / m + (1 - R / m) * t; G = G / m + (1 - G / m) * t; B = B / m + (1 - B / m) * t; }
    d[i] = enc(R); d[i + 1] = enc(G); d[i + 2] = enc(B); }
  if (n) x.putImageData(id, 0, 0);
}
// Gaussian blur of the height canvas that wraps at the edges (draw 3x3 tiles into a padded canvas, blur, copy back)
function blurWrap(hx, hc, w, h, px) {
  const p = Math.ceil(px * 3) + 2, t = document.createElement('canvas'); t.width = w + 2 * p; t.height = h + 2 * p; const tx = t.getContext('2d');
  for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) tx.drawImage(hc, p + dx * w, p + dy * h);
  const u = document.createElement('canvas'); u.width = t.width; u.height = t.height; const ux = u.getContext('2d'); ux.filter = `blur(${px}px)`; ux.drawImage(t, 0, 0);
  hx.clearRect(0, 0, w, h); hx.drawImage(u, p, p, w, h, 0, 0, w, h);
}
// hue jitter (degrees) + value scale for a hex colour -> css rgb()
export function jitter(c, k, dHue = 0) {
  let [r, g, b] = hex(c).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let hh = 0, ss = 0;
  if (d) { ss = d / (1 - Math.abs(2 * l - 1)); hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; }
  hh = (hh + dHue + 360) % 360; const C = (1 - Math.abs(2 * l - 1)) * ss, X = C * (1 - Math.abs((hh / 60) % 2 - 1)), m = l - C / 2;
  [r, g, b] = hh < 60 ? [C, X, 0] : hh < 120 ? [X, C, 0] : hh < 180 ? [0, C, X] : hh < 240 ? [0, X, C] : hh < 300 ? [X, 0, C] : [C, 0, X];
  const f = (v) => Math.max(0, Math.min(255, Math.round((v + m) * 255 * k))); return `rgb(${f(r)},${f(g)},${f(b)})`;
}
// lifted albedo palette (textures/REPORT.md): sunlit material renders at L* 60-75, shade at L* 25+.
export const ALBEDO = { deck: '#aa835e', seam: '#5e3a1c', bulwark: '#9a3a26', deckM: '#b88f64', crate: '#a87e54', dark: '#7a5030', hullCap: '#5a3a24', hullPaint: '#2f4a78',
  iron: '#4b5468', stave: '#9f7144', mast: '#90643a', paver: '#c9bcaa', mortar: '#958776', brick: '#b65a3e', roof: '#d27a62', grass: '#73b23d', sail: '#efe4cc', rope: '#c8a46e' };
// (deck, seam and bulwark are the replica agent's values matched to a Ricks deck under tone.js day lit [1.54,1.47,1.35];
//  the other woods are scaled with the deck so the set keeps its relative values)

// soft blotchy variation (paint, not speckle: speckle reads as pizza in close-ups)
export function blotch(x, w, h, r, n, cols, a0 = 0.04, a1 = 0.08, s0 = 10, s1 = 40) { for (let i = 0; i < n; i++) { const c = cols[Math.floor(r() * cols.length)]; x.fillStyle = c.replace(')', `,${a0 + r() * (a1 - a0)})`).replace('rgb(', 'rgba('); x.beginPath(); x.ellipse(r() * w, r() * h, s0 + r() * (s1 - s0), (s0 + r() * (s1 - s0)) * 0.6, r() * 3, 0, 7); x.fill(); } }

// wooden planks v3 (textures/REPORT.md + george 30 Nov "rivets or nails on the planks"): boards run along u, n boards down
// v. Seams are ALBEDO.seam on the deck (else board x .52, never near-black) over `gap` of the pitch with a soft rim; boards
// vary +-vary/2 in value and +-hue/2 degrees in hue. Fine detail Ricks paints, all in the texture (no geometry):
//   - nail heads: a pair each side of every butt joint and a pair per board at each of `joists` lines, ~4.5 % of the
//     board width (reads as a 3-5 px dot on screen like Ricks), seam-coloured with a dark rim, a tiny highlight and a
//     dimple in the height map so the normal map catches it
//   - grain: a few long soft streaks (wide, alpha <= .07) plus `grain` thin wavy strokes (alpha <= .12)
//   - worn edges: a broken light wear line along each board edge, darker grime toward the butt ends, rounded (bevelled)
//     edges in the height map, knots on `knots` of boards
// Height is blurred before normals (paint). Same options as v2 (old calls still work).
export function planks(THREE, { base = ALBEDO.deck, seam: seamC = null, n = 8, seed = 1, w = 1024, h = 1024, rx = 1, ry = 1, nails = true, joists = 1, nailR = 0, vary = 0.14, hue = 8, gap = 0.035, butt = true, grain = 8, knots = 0.3, streaks = 4, wear = 1 } = {}) {
  if (!seamC && base === ALBEDO.deck) seamC = ALBEDO.seam;
  return paint(THREE, w, h, (x, hx) => {
    const r = rng(seed), ph = h / n, gp = Math.max(2, ph * gap), seam = seamC ? shade(seamC, 1) : shade(base, 0.52), rim = seamC ? jitter(seamC, 1.35) : shade(base, 0.74), dark = shade(base, 0.62), lite = shade(base, 1.22, 12);
    const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`), nailC = shade(seamC || base, seamC ? 0.8 : 0.42);
    const nr = nailR || Math.max(2.2, ph * 0.04);   // nail head radius in texture px (~5 px on a 128 px board)
    const nail = (nx, ny) => { x.fillStyle = rgba(seam, 0.35); x.beginPath(); x.arc(nx + nr * 0.25, ny + nr * 0.3, nr * 1.5, 0, 7); x.fill();   // rust / dirt stain
      x.fillStyle = nailC; x.beginPath(); x.arc(nx, ny, nr, 0, 7); x.fill(); x.fillStyle = rgba(seam, 0.9); x.beginPath(); x.arc(nx + nr * 0.15, ny + nr * 0.2, nr * 0.62, 0, 7); x.fill();
      x.fillStyle = rgba(lite, 0.55); x.beginPath(); x.arc(nx - nr * 0.35, ny - nr * 0.38, nr * 0.3, 0, 7); x.fill();
      hx.fillStyle = '#4a0000'; hx.beginPath(); hx.arc(nx, ny, nr * 1.3, 0, 7); hx.fill(); hx.fillStyle = '#9a0000'; hx.beginPath(); hx.arc(nx, ny, nr * 0.75, 0, 7); hx.fill(); };
    const nailPair = (nx, y0) => { nail(nx + (r() - 0.5) * nr, y0 + ph * (0.3 + (r() - 0.5) * 0.06)); nail(nx + (r() - 0.5) * nr, y0 + ph * (0.7 + (r() - 0.5) * 0.06)); };
    const later = [];   // nails go on last so seams and wear never paint over them
    for (let i = 0; i < n; i++) { const y0 = i * ph; const segs = butt ? 1 + Math.floor(r() * 2) : 1; let xs = 0;
      for (let s = 0; s < segs; s++) { const x1 = s === segs - 1 ? w : xs + w * (0.35 + r() * 0.4);
        const k = 1 - vary / 2 + r() * vary, col = jitter(base, k, (r() - 0.5) * hue); x.fillStyle = col; x.fillRect(xs, y0, x1 - xs, ph);
        const hb = 176 + Math.round(r() * 24); hx.fillStyle = `rgb(${hb},0,0)`; hx.fillRect(xs, y0, x1 - xs, ph);
        // rounded board edges in the height map (a 5 px ramp down to the seam): the normal map gives each board a lit lip
        const eg = hx.createLinearGradient(0, y0, 0, y0 + ph); eg.addColorStop(0, `rgb(${hb - 70},0,0)`); eg.addColorStop(Math.min(0.2, (gp + 6) / ph), `rgb(${hb},0,0)`); eg.addColorStop(1 - Math.min(0.12, 5 / ph), `rgb(${hb},0,0)`); eg.addColorStop(1, `rgb(${hb - 60},0,0)`);
        hx.fillStyle = eg; hx.fillRect(xs, y0, x1 - xs, ph);
        // broad soft variation along the board (32-128 px blotches: the band the references have and we lacked)
        for (let b = 0; b < 3; b++) { const cx = xs + r() * (x1 - xs), cw = 60 + r() * 160; const g = x.createRadialGradient(cx, y0 + ph / 2, 0, cx, y0 + ph / 2, cw);
          g.addColorStop(0, rgba(r() < 0.5 ? dark : lite, 0.10)); g.addColorStop(1, rgba(dark, 0)); x.fillStyle = g; x.fillRect(Math.max(xs, cx - cw), y0, Math.min(x1, cx + cw) - Math.max(xs, cx - cw), ph); }
        // grain: long soft streaks (Ricks' painted grain), then a few thin wavy strokes; faint copies in the height map
        for (let g = 0; g < streaks; g++) { const yy = y0 + gp + 4 + r() * (ph - gp - 10), sw = ph * (0.05 + r() * 0.09), amp = 1 + r() * 2.5, fq = 0.003 + r() * 0.005, p0 = r() * 7;
          x.strokeStyle = r() < 0.55 ? rgba(lite, 0.05 + r() * 0.04) : rgba(dark, 0.04 + r() * 0.04); x.lineWidth = sw; x.lineCap = 'round'; x.beginPath();
          const u0 = xs + r() * (x1 - xs) * 0.3, u1 = x1 - r() * (x1 - xs) * 0.3; for (let u = u0; u <= u1; u += 16) { const v = yy + Math.sin(u * fq + p0) * amp; u === u0 ? x.moveTo(u, v) : x.lineTo(u, v); } x.stroke(); }
        for (let g = 0; g < grain; g++) { const yy = y0 + gp + 3 + r() * (ph - gp - 8), amp = 1 + r() * 3, fq = 0.004 + r() * 0.008, ph0 = r() * 7, dk = r() < 0.7;
          x.strokeStyle = dk ? rgba(dark, 0.06 + r() * 0.06) : rgba(lite, 0.05 + r() * 0.06); x.lineWidth = 1 + r() * 1.6; x.beginPath(); hx.strokeStyle = dk ? 'rgba(0,0,0,.10)' : 'rgba(255,0,0,.06)'; hx.lineWidth = 1.5; hx.beginPath();
          for (let u = xs; u <= x1; u += 12) { const v = yy + Math.sin(u * fq + ph0) * amp; if (u === xs) { x.moveTo(u, v); hx.moveTo(u, v); } else { x.lineTo(u, v); hx.lineTo(u, v); } } x.stroke(); hx.stroke(); }
        // knots
        if (r() < knots) { const kx = xs + 30 + r() * Math.max(1, x1 - xs - 60), ky = y0 + ph * (0.35 + r() * 0.35), kr = ph * (0.06 + r() * 0.05);
          for (let q = 3; q >= 1; q--) { x.strokeStyle = rgba(dark, 0.1 + q * 0.03); x.lineWidth = 1.4; x.beginPath(); x.ellipse(kx, ky, kr * q * 1.1, kr * q * 0.5, 0, 0, 7); x.stroke(); }
          x.fillStyle = rgba(seam, 0.55); x.beginPath(); x.ellipse(kx, ky, kr * 0.75, kr * 0.42, 0, 0, 7); x.fill(); hx.fillStyle = '#9a9a9a'; hx.beginPath(); hx.ellipse(kx, ky, kr, kr * 0.5, 0, 0, 7); hx.fill(); }
        // sunlit lip on the top edge, shade gradient toward the lower edge
        x.fillStyle = rgba(lite, 0.35); x.fillRect(xs, y0 + gp, x1 - xs, 3);
        const sg = x.createLinearGradient(0, y0 + ph * 0.82, 0, y0 + ph); sg.addColorStop(0, rgba(dark, 0)); sg.addColorStop(1, rgba(dark, 0.22)); x.fillStyle = sg; x.fillRect(xs, y0 + ph * 0.82, x1 - xs, ph * 0.18);
        // worn edges: a broken pale scuff line along both long edges, and grime darkening the last ~6 % at each butt end
        if (wear) { for (const [ey, dir] of [[y0 + gp + 4.5, 1], [y0 + ph - 3, -1]]) { let u = xs + r() * 40; while (u < x1 - 10) { const L = 20 + r() * 110; x.strokeStyle = rgba(lite, (0.14 + r() * 0.16) * wear); x.lineWidth = 1.2 + r() * 1.4; x.beginPath(); x.moveTo(u, ey + dir * r()); x.lineTo(Math.min(x1 - 4, u + L), ey + dir * r() * 1.5); x.stroke(); u += L + 15 + r() * 80; } }
          for (const [ex, dx] of [[xs, 1], [x1, -1]]) { if (ex <= 0 || ex >= w) continue; const gw = Math.min(70, (x1 - xs) * 0.08), gg = x.createLinearGradient(ex, 0, ex + dx * gw, 0); gg.addColorStop(0, rgba(dark, 0.2 * wear)); gg.addColorStop(1, rgba(dark, 0)); x.fillStyle = gg; x.fillRect(Math.min(ex, ex + dx * gw), y0, gw, ph); } }
        // butt joint
        if (x1 < w) { x.fillStyle = seam; x.fillRect(x1 - 2, y0, 4, ph); x.fillStyle = rim; x.fillRect(x1 - 3.5, y0, 1.5, ph); x.fillRect(x1 + 2, y0, 1.5, ph); hx.fillStyle = '#505050'; hx.fillRect(x1 - 2.5, y0, 5, ph); }
        if (nails) { const a0 = xs, a1 = x1, yy = y0; later.push(() => { if (a0 > 0) nailPair(a0 + nr * 3.4, yy); if (a1 < w) nailPair(a1 - nr * 3.4, yy); }); }
        xs = x1; }
      // seam: core colour with a 1.5 px soft rim each side
      x.fillStyle = rim; x.fillRect(0, y0 - 1.5, w, gp + 3); x.fillStyle = seam; x.fillRect(0, y0, w, gp);
      hx.fillStyle = '#404040'; hx.fillRect(0, y0, w, gp);
      if (nails && joists) { const yy = y0; later.push(() => { for (let j = 0; j < joists; j++) nailPair((j + 0.5) * w / joists + (r() - 0.5) * nr * 2, yy); }); } }
    later.forEach(f => f());
  }, { rx, ry, strength: 3 });
}

// a different texture on the BACK faces of a DoubleSide material (e.g. the ship hull is one DoubleSide mesh: outside
// strakes, and from the deck you see its back faces as the bulwark; Ricks paints the bulwark red planks #9a3a26).
//   K.insideFace(THREE, hullMat, K.planks(THREE, { base: K.ALBEDO.bulwark, n: 8, seed: 7 }), { repeat: [1, 4] })
// side: 'back' (default) or 'front' if the mesh winds the other way. Chains any existing onBeforeCompile; call BEFORE
// tone.js wraps the scene. The material must already have a map (it reuses its uv). Cost: one extra texture fetch.
export function insideFace(THREE, m, tex, { repeat = [1, 1], side = 'back', normal = true } = {}) {
  const prev = m.onBeforeCompile, U = { uInMap: { value: tex.map }, uInN: { value: tex.normalMap || null }, uInRep: { value: new THREE.Vector2(...repeat) } };
  const sel = side === 'back' ? '!gl_FrontFacing' : 'gl_FrontFacing', useN = normal && tex.normalMap && m.normalMap;
  m.onBeforeCompile = (sh, rr) => { if (prev) prev(sh, rr); Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uInMap; uniform sampler2D uInN; uniform vec2 uInRep;')
      .replace('#include <map_fragment>', `#include <map_fragment>\n  if (${sel}) diffuseColor.rgb = texture2D(uInMap, vMapUv * uInRep).rgb;`);
    if (useN) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n  if (${sel}) { vec3 mapN2 = texture2D(uInN, vNormalMapUv * uInRep).xyz * 2.0 - 1.0; mapN2.xy *= normalScale; normal = normalize(tbn * mapN2); }`); };
  const pk = m.customProgramCacheKey && m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
  m.customProgramCacheKey = () => 'inside|' + sel + useN + '|' + (pk ? pk() : '');
  m.needsUpdate = true; return m;
}

// painted hull strakes: planks plus a painted band (with chipped paint showing wood)
export function hullTex(THREE, { wood = ALBEDO.dark, bands = [], seed = 5, n = 14 } = {}) {
  return paint(THREE, 1024, 1024, (x, hx) => {
    const r = rng(seed), ph = 1024 / n;
    for (let i = 0; i < n; i++) { const y0 = i * ph; x.fillStyle = shade(wood, 0.9 + r() * 0.2); x.fillRect(0, y0, 1024, ph); hx.fillStyle = '#b8b8b8'; hx.fillRect(0, y0, 1024, ph);
      for (let g = 0; g < 8; g++) { const yy = y0 + r() * ph; x.strokeStyle = `rgba(40,22,10,${0.04 + r() * 0.06})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(300, yy + (r() - 0.5) * 6, 700, yy + (r() - 0.5) * 6, 1024, yy); x.stroke(); }
      x.fillStyle = shade(wood, 0.52); x.fillRect(0, y0, 1024, 4); hx.fillStyle = '#404040'; hx.fillRect(0, y0, 1024, 4);
      x.fillStyle = 'rgba(255,230,190,.08)'; x.fillRect(0, y0 + 3, 1024, ph * 0.12); }
    for (const b of bands) { const y0 = b.v0 * 1024, y1 = b.v1 * 1024; x.fillStyle = b.color; x.fillRect(0, y0, 1024, y1 - y0);
      for (let i = 0; i < 40; i++) { x.fillStyle = shade(wood, 1.0); x.beginPath(); x.ellipse(r() * 1024, y0 + r() * (y1 - y0), 4 + r() * 14, 2 + r() * 5, 0, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(0, y0, 1024, 4); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, y1 - 5, 1024, 5);
      if (b.ports) for (let k = 0; k < b.ports; k++) { const px = (k + 0.5) * 1024 / b.ports; x.fillStyle = '#1a1210'; x.fillRect(px - 26, y0 + (y1 - y0) * 0.2, 52, (y1 - y0) * 0.6); x.strokeStyle = b.trim || '#d9b24a'; x.lineWidth = 5; x.strokeRect(px - 26, y0 + (y1 - y0) * 0.2, 52, (y1 - y0) * 0.6); } }
    // waterline grime
    const g = x.createLinearGradient(0, 860, 0, 1024); g.addColorStop(0, 'rgba(40,60,40,0)'); g.addColorStop(1, 'rgba(40,60,40,.32)'); x.fillStyle = g; x.fillRect(0, 860, 1024, 164);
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

// gradient sky dome with a warm glow round the sun. Stops from colour/REPORT.md (Ricks day measured top #579cd5, mid
// #89c1f0, cream horizon #fae5c6): day top #4f86dc, mid #7fb2ee, horizon #e9e4d8. The blend is tight at the horizon:
// horizon -> mid over y 0-.06, mid -> top over y .04-.38, so most of the visible sky is mid / top blue with a thin
// cream band. The fog (tone.js) is a blue-grey haze (#aebfd6), NOT the horizon colour: distant land goes blue-grey.
export function skyDome(THREE, { top = '#4f86dc', mid = '#7fb2ee', horizon = '#e9e4d8', sunDir = new THREE.Vector3(-0.5, 0.3, -0.8), glow = '#fff1c8', r = 1800 } = {}) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(top) }, mid: { value: new THREE.Color(mid) }, hor: { value: new THREE.Color(horizon) }, glow: { value: new THREE.Color(glow) }, sd: { value: sunDir.clone().normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 top, mid, hor, glow, sd; varying vec3 vD; void main(){ float y = clamp(vD.y, -0.2, 1.0);
      vec3 c = mix(hor, mid, smoothstep(0.0, 0.06, y)); c = mix(c, top, smoothstep(0.04, 0.38, y)); if (y < 0.0) c = hor;
      float s = max(dot(normalize(vD), sd), 0.0); c += glow * (pow(s, 10.0) * 0.32 + pow(s, 220.0) * 0.8);
      gl_FragColor = vec4(c, 1.0); }` });
  m.userData.set = (o) => { for (const k of ['top', 'mid', 'glow']) if (o[k]) m.uniforms[k].value.set(o[k]); if (o.horizon) m.uniforms.hor.value.set(o.horizon); if (o.sunDir) m.uniforms.sd.value.copy(o.sunDir).normalize(); };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), m); mesh.frustumCulled = false; mesh.renderOrder = -10; mesh.userData.noDepth = true; return mesh;
}

// Ricks clouds (george 30 Nov: "more realistic clouds"): soft PAINTED cumulus on camera-facing billboards. Each cloud is
// one quad with a canvas texture painted once (6 shapes cached): a flat-bottomed heap of soft puffs. The texture stores
// light, not colour: R = how lit (0 the shaded underside .. 1 the sunlit top), G = rim (thin edge on the sun side), A =
// soft coverage. The shader mixes lit / mid / under (the preset's cloud colours) and adds a bright rim that grows when
// the sun is behind the cloud. The lit side follows the sun's screen side (mirrors the texture). Unlit, no fog, no
// depth write; sky decoration (noDepth / noFit / noCheck, no raycast). Cost: one transparent quad per cloud, ~0.
// API as before: K.cloud(THREE, { seed, size }) -> Group; group.userData.mat.userData.set({ lit, mid, under, sunDir });
// width ~ scale (8) x size metres (Ricks clouds read big: 8-15 deg wide). style: 'mesh' gives the old shaded blob cluster.
const CLOUD_U = {}, CLOUD_TEX = {};
// v2 (george 30 Nov: "ricks clouds look genuinely fluffy"): a cauliflower heap painted puff by puff.
//   1. puffs: 3-4 core masses, a ring of mid puffs and many small edge puffs on the upper contour (30-70 in all),
//      drawn back to front (high / far ones first) so every lower, nearer puff overlaps the one behind it and shows its
//      own sunlit crown against the other's shaded belly
//   2. each puff carries its own soft shading: a radial gradient lit toward the upper left, lavender at its lower right
//   3. a flat soft base with a cool band; multi-octave value noise and soft brush dabs mottle the inside; the alpha edge
//      is blurred 2-3 px and faint wisps trail off the ends
// Channels as before: R = light (0 shaded .. 1 sunlit), G = rim (thin sun-side edge), A = coverage. 1024 x 512, cached.
export function cloudCanvas(seed, { W = 1024, H = 512 } = {}) {
  const r = rng(seed * 7 + 3), base = 0.8 * H, puffs = [];
  const x0 = (0.12 + r() * 0.06) * W, x1 = (0.88 - r() * 0.06) * W, span = x1 - x0, pk = x0 + span * (0.3 + r() * 0.4), tall = (0.5 + r() * 0.2) * H;
  const prof = (x) => { const d = (x - pk) / (x < pk ? pk - x0 : x1 - pk); return Math.max(0, 1 - d * d); };   // height profile 0..1
  // core masses along the base
  const nc = 3 + Math.floor(r() * 2);
  for (let i = 0; i < nc; i++) { const x = x0 + span * (i + 0.5) / nc + (r() - 0.5) * span * 0.08, e = prof(x), rad = (0.11 + 0.1 * e) * H * (0.9 + r() * 0.25); puffs.push([x, base - rad * 0.55, rad, 0]); }
  // mid puffs stacked up the profile
  const nm = 8 + Math.floor(r() * 6);
  for (let i = 0; i < nm; i++) { const x = x0 + span * (0.06 + r() * 0.88), e = prof(x), top = base - tall * e * (0.55 + r() * 0.45), rad = (0.06 + 0.08 * e + r() * 0.03) * H;
    puffs.push([x, Math.min(base - rad * 0.5, top + rad * 0.9), rad, 1]); }
  // small edge puffs on the upper contour of everything so far (the cauliflower edge)
  for (const [px, py, pr, lv] of puffs.slice()) { const k = lv === 0 ? 3 : 2; for (let j = 0; j < k; j++) { if (r() < 0.3) continue; const an = -Math.PI * (0.08 + r() * 0.84), d = pr * (0.72 + r() * 0.16);
    const rad = pr * (0.28 + r() * 0.22), y = py + Math.sin(an) * d; if (y + rad * 0.4 > base) continue; puffs.push([px + Math.cos(an) * d * 1.05, y, rad, 2]); } }
  // end puffs that taper the heap
  for (const sgn of [-1, 1]) { const ex = sgn < 0 ? x0 : x1; for (let j = 0; j < 2; j++) { const rad = H * (0.05 + r() * 0.035); puffs.push([ex + sgn * (j * rad * 1.1 - rad * 0.3), base - rad * 0.6, rad, 1]); } }
  // back to front: higher puffs (farther up the heap) first, then lower ones overlap them
  puffs.sort((p, q) => (p[1] - p[2] * 0.3) - (q[1] - q[2] * 0.3));
  const L = document.createElement('canvas'); L.width = W; L.height = H; const lx = L.getContext('2d');   // light (grey)
  const A = document.createElement('canvas'); A.width = W; A.height = H; const ax = A.getContext('2d');   // coverage
  lx.fillStyle = 'rgb(200,200,200)'; lx.fillRect(0, 0, W, H);   // mid grey outside, so the blurred edge never darkens into a ring
  const g8 = (v) => { const c = Math.round(255 * Math.max(0, Math.min(1, v))); return `rgb(${c},${c},${c})`; };
  for (const [px, py, pr] of puffs) {
    const up = smooth(base, base - tall, py), hi = 0.84 + 0.12 * up;                  // puffs high in the heap are brighter
    const g = lx.createRadialGradient(px - pr * 0.38, py - pr * 0.45, pr * 0.05, px - pr * 0.1, py - pr * 0.1, pr * 1.18);
    g.addColorStop(0, g8(hi)); g.addColorStop(0.5, g8(hi * 0.97)); g.addColorStop(0.8, g8(hi * 0.82)); g.addColorStop(1, g8(hi * 0.7));
    lx.fillStyle = g; lx.beginPath(); lx.arc(px, py, pr, 0, 7); lx.fill();
    ax.fillStyle = '#fff'; ax.beginPath(); ax.arc(px, py, pr, 0, 7); ax.fill(); }
  // a base slab under the masses so the heap never has gaps down to its base
  { const y = base - 0.09 * H; lx.fillStyle = g8(0.62); ax.fillStyle = '#fff'; for (const c of [lx, ax]) { c.beginPath(); c.roundRect(x0 + 0.1 * span, y, span * 0.8, 0.1 * H, 0.05 * H); c.fill(); } }
  // flat soft base: cut below the base line, cool band above it
  for (const c of [lx, ax]) { c.clearRect(0, base + 2, W, H); }
  lx.fillStyle = 'rgb(95,95,95)'; lx.fillRect(0, base + 2, W, H);
  { const g = lx.createLinearGradient(0, base - 0.16 * H, 0, base); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); lx.fillStyle = g; lx.fillRect(0, base - 0.16 * H, W, 0.16 * H + 2); }
  // brush mottling: soft dabs, light on the upper half, dark lower
  for (let i = 0; i < 260; i++) { const x = x0 + r() * span, y = base - r() * tall, rad = 6 + r() * 26, lt = r() < 0.5 + 0.3 * smooth(base, base - tall, y);
    const dg = lx.createRadialGradient(x, y, 0, x, y, rad), cc = lt ? '255,255,255' : '60,60,70'; dg.addColorStop(0, `rgba(${cc},${0.07 + r() * 0.08})`); dg.addColorStop(1, `rgba(${cc},0)`);
    lx.save(); lx.translate(x, y); lx.rotate(r() * 0.6 - 0.3); lx.scale(1.8, 0.7); lx.translate(-x, -y); lx.fillStyle = dg; lx.beginPath(); lx.arc(x, y, rad, 0, 7); lx.fill(); lx.restore(); }
  // faint wisps off the ends and the base
  for (let i = 0; i < 3; i++) { const sgn = r() < 0.5 ? -1 : 1, x = (sgn < 0 ? x0 : x1) + sgn * (10 + r() * 30), y = base - (0.06 + r() * 0.12) * H, len = 30 + r() * 60;
    const g = ax.createRadialGradient(x, y, 0, x, y, len); g.addColorStop(0, `rgba(255,255,255,${0.1 + r() * 0.08})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ax.save(); ax.translate(x, y); ax.scale(1, 0.22 + r() * 0.1); ax.translate(-x, -y); ax.fillStyle = g; ax.beginPath(); ax.arc(x, y, len, 0, 7); ax.fill(); ax.restore();
  }
  // soft edge: blur the coverage (and a touch of the light so puff seams stay painterly)
  const blur = (cv, px) => { const t = document.createElement('canvas'); t.width = W; t.height = H; const tx = t.getContext('2d'); tx.filter = `blur(${px}px)`; tx.drawImage(cv, 0, 0); return t; };
  const Ab = blur(A, 9 * W / 1024), Lb = blur(L, 3.5 * W / 1024);   // soft painted edge (george: "some blurring")
  const ad = Ab.getContext('2d').getImageData(0, 0, W, H).data, ld = Lb.getContext('2d').getImageData(0, 0, W, H).data;
  // multi-octave value noise for a fine painterly grain inside
  const nz = (u, v, f, s) => { const X = u * f, Y = v * f, i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j, h = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); };
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (h(i, j) * (1 - sx) + h(i + 1, j) * sx) * (1 - sy) + (h(i, j + 1) * (1 - sx) + h(i + 1, j + 1) * sx) * sy; };
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), id = x.createImageData(W, H), o = id.data, at = (i, j) => ad[(Math.min(H - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i))) * 4] / 255;
  const st = Math.round(5 * W / 1024);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 4, a0 = ad[k] / 255; if (a0 < 0.004) continue;
    const u = i / W, v = j / H, ne = nz(u, v, 48, seed + 5), a = Math.max(0, Math.min(1, a0 + (ne - 0.5) * 0.5 * a0 * (1 - a0) * 4 * (j < base - 4 ? 1 : 0.2))), n = nz(u, v, 6, seed) * 0.5 + nz(u, v, 14, seed + 1) * 0.3 + nz(u, v, 36, seed + 2) * 0.2;
    let lt = ld[k] / 255 * (0.86 + 0.26 * n);
    const gx = at(i + st, j) - at(i - st, j), gy = at(i, j + st) - at(i, j - st), gl = Math.hypot(gx, gy) + 1e-4, face = (-0.6 * gx - 0.8 * gy) / gl;
    const rim = smooth(0.95, 0.25, a) * smooth(0.1, 0.8, face) * smooth(base, base - 0.2 * H, j);
    o[k] = Math.round(255 * Math.min(1, lt)); o[k + 1] = Math.round(255 * Math.min(1, rim)); o[k + 2] = 0; o[k + 3] = Math.round(255 * a); }
  x.putImageData(id, 0, 0); return c;
}
function smooth(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
export function cloud(THREE, { seed = 1, n = 9, size = 1, color = '#fbf8f1', mid = '#e1e5f3', under = '#c3cbe9', flat = 0.18, style = 'paint', rimC = '#ffffff', scale = 8, haze = 0, hazeC = '#b4cbec' } = {}) {
  if (!CLOUD_U.sd) Object.assign(CLOUD_U, { sd: { value: new THREE.Vector3(0.3, 0.6, 0.7).normalize() } });
  if (style === 'mesh') return cloudMesh(THREE, { seed, n, size, color, mid, under, flat });
  const key = seed % 8; if (!CLOUD_TEX[key]) { const t = new THREE.CanvasTexture(cloudCanvas(key + 1)); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; CLOUD_TEX[key] = t; }
  const r = rng(seed), g = new THREE.Group(), w = size * scale * (0.85 + r() * 0.3), h = w * 0.5;
  // drawn in the OPAQUE pass right after the sky dome (renderOrder -9, no depth test / write, custom alpha blend), so every
  // scene object drawn later simply covers it; a depth-tested transparent quad at ~1 km was rejected (log depth buffer).
  const m = new THREE.ShaderMaterial({ fog: false, transparent: false, depthWrite: false, depthTest: false, blending: THREE.CustomBlending,
    blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: { map: { value: CLOUD_TEX[key] }, lit: { value: new THREE.Color(color) }, mid: { value: new THREE.Color(mid) }, under: { value: new THREE.Color(under) }, rimC: { value: new THREE.Color(rimC) }, sd: CLOUD_U.sd, haze: { value: haze }, hazeC: { value: new THREE.Color(hazeC) } },
    vertexShader: `uniform vec3 sd; varying vec2 vUv; varying float vBack;
      void main(){ vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy;
        vec3 s = normalize((viewMatrix * vec4(sd, 0.0)).xyz); vec3 toC = normalize(c.xyz);
        // the texture is lit from the upper left: when the sun is on the right of this cloud on screen, mirror it
        float right = step(toC.x, s.x);
        vUv = vec2(right > 0.5 ? 1.0 - uv.x : uv.x, uv.y);
        vBack = max(0.0, dot(s, toC));                     // 1 when the sun sits behind the cloud (backlit)
        gl_Position = projectionMatrix * c; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 lit, mid, under, rimC, hazeC; uniform float haze; varying vec2 vUv; varying float vBack;
      void main(){ vec4 t = texture2D(map, vUv, haze * 2.5); if (t.a < 0.004) discard;   // far layers sample a blurrier mip
        vec3 c = mix(under, mid, smoothstep(0.22, 0.6, t.r)); c = mix(c, lit, smoothstep(0.58, 0.95, t.r));
        c = mix(c, rimC, clamp(t.g * (0.35 + 0.65 * vBack), 0.0, 1.0));
        c = mix(c, hazeC, haze);                         // far layers: hazier and bluer
        gl_FragColor = vec4(c, t.a * (1.0 - 0.3 * haze)); }` });
  m.color = m.uniforms.lit.value;
  m.userData.set = (q) => { if (q.lit) m.uniforms.lit.value.set(q.lit); if (q.mid) m.uniforms.mid.value.set(q.mid); if (q.under) m.uniforms.under.value.set(q.under); if (q.rim) m.uniforms.rimC.value.set(q.rim); if (q.haze) m.uniforms.hazeC.value.set(q.haze); if (q.sunDir) CLOUD_U.sd.value.copy(q.sunDir).normalize(); };
  // the canvas is 512x256 with the flat base at v .8: shift the quad so the group origin sits on the cloud base
  const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h * (0.8 - 0.5), 0);
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.renderOrder = -9; mesh.castShadow = mesh.receiveShadow = false;
  mesh.userData.noDepth = true; mesh.userData.noFit = true; mesh.userData.noCheck = true; mesh.userData.inkClass = 'hidden'; mesh.raycast = () => {}; g.add(mesh); g.userData.mat = m; return g;
}
// a whole sky of clouds in 3 depth layers round the origin (the page moves the group with the camera):
//   near: big, crisp, 600-850 m;  mid: 900-1200 m, haze .3;  far: smaller, hazier and bluer, 1300-1650 m, haze .6
//   const CLOUDS = K.cloudSky(THREE, { seed: 31 }); scene.add(CLOUDS);   children work with the old per-cloud API
export function cloudSky(THREE, { seed = 31, n = [9, 12, 14], hazeC = '#b4cbec', minEl = 2.5, maxEl = 13 } = {}) {
  const r = rng(seed), grp = new THREE.Group(), L = [[600, 850, 22, 34, 0], [900, 1200, 15, 24, 0.3], [1300, 1650, 10, 16, 0.6]];
  L.forEach(([d0, d1, s0, s1, hz], li) => { for (let i = 0; i < n[li]; i++) { const c = cloud(THREE, { seed: seed * 13 + li * 50 + i, size: s0 + r() * (s1 - s0), haze: hz, hazeC });
    const a = r() * Math.PI * 2, d = d0 + r() * (d1 - d0), el = (minEl + r() * (maxEl - minEl) * (1 - 0.4 * li)) * Math.PI / 180;
    c.position.set(Math.cos(a) * d, Math.tan(el) * d, Math.sin(a) * d); c.children[0].renderOrder = -9 - li * 0.1 + 0; c.userData.layer = li; grp.add(c); } });
  // far layers draw first (renderOrder -9.2, -9.1, -9.0) so near clouds overlap them
  grp.children.forEach(c => { c.children[0].renderOrder = -9 - (2 - c.userData.layer) * 0.1; });
  return grp;
}

// the old shaded blob cluster (style: 'mesh')
function cloudMesh(THREE, { seed, n, size, color, mid, under, flat }) {
  const r = rng(seed), g = new THREE.Group(), parts = [];
  const base = -flat * size;
  for (let i = 0; i < n; i++) { const s = (0.5 + r() * 0.7) * size * (1 - 0.35 * Math.abs(i / (n - 1 || 1) - 0.5) * 2 * r()), ge = new THREE.IcosahedronGeometry(s, 3);
    ge.translate((r() - 0.5) * 2.8 * size, (r() * 0.7 - 0.05) * size * (1 - Math.abs(i / n - 0.5)), (r() - 0.5) * 1.1 * size); ge.scale(1, 0.82, 1);
    const p = ge.attributes.position, nm = ge.attributes.normal; for (let k = 0; k < p.count; k++) if (p.getY(k) < base) { p.setY(k, base); nm.setXYZ(k, 0, -1, 0); }
    parts.push(ge); }
  const geos = parts.map(q => q.index ? q.toNonIndexed() : q); let tot = 0; geos.forEach(q => (tot += q.attributes.position.count));
  const P = new Float32Array(tot * 3), N = new Float32Array(tot * 3); let o = 0; geos.forEach(q => { P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); o += q.attributes.position.count; });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  const m = new THREE.ShaderMaterial({ fog: false, uniforms: { lit: { value: new THREE.Color(color) }, mid: { value: new THREE.Color(mid) }, under: { value: new THREE.Color(under) }, sd: CLOUD_U.sd },
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 lit, mid, under, sd; varying vec3 vN; void main(){ vec3 n = normalize(vN);
      vec3 c = mix(under, mid, smoothstep(-0.75, -0.35, n.y));
      c = mix(c, lit, smoothstep(0.05, 0.3, dot(n, normalize(sd + vec3(0.0, 0.35, 0.0)))) * smoothstep(-0.5, -0.1, n.y));
      gl_FragColor = vec4(c, 1.0); }` });
  m.color = m.uniforms.lit.value;
  m.userData.set = (q) => { if (q.lit) m.uniforms.lit.value.set(q.lit); if (q.mid) m.uniforms.mid.value.set(q.mid); if (q.under) m.uniforms.under.value.set(q.under); if (q.sunDir) CLOUD_U.sd.value.copy(q.sunDir).normalize(); };
  const mesh = new THREE.Mesh(geo, m); mesh.userData.noDepth = true; mesh.userData.noFit = true; mesh.userData.noCheck = true; mesh.raycast = () => {}; g.add(mesh); g.userData.mat = m; return g;
}

// foliage lit/shade tint (textures/REPORT.md): leaves facing the sun go warm yellow-green, leaves turned away go cool
// blue-green, so a canopy reads as clumps with a 46-degree hue spread instead of one flat green. Chains any existing
// onBeforeCompile and works under tone.js twoTone (wrap foliage with this FIRST, then twoTone). Cost: ~0.
export function foliageTint(THREE, m, { shadeC = [0.55, 0.75, 0.85], litC = [1.15, 1.1, 0.85] } = {}) {
  if (m.userData.foliageTint) return m; m.userData.foliageTint = true;
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey && m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
  const v3 = (a) => `vec3(${a.map(x => x.toFixed(3)).join(',')})`;
  m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', `#if NUM_DIR_LIGHTS > 0
  diffuseColor.rgb *= mix(${v3(shadeC)}, ${v3(litC)}, smoothstep(-0.2, 0.7, dot(normal, directionalLights[ 0 ].direction)));
#endif
#include <lights_fragment_begin>`); };
  m.customProgramCacheKey = () => 'fol|' + (prevKey ? prevKey() : '') + (prev ? prev.toString().length : '');
  m.needsUpdate = true; return m;
}

// brush-clump foliage skin (textures/REPORT.md: MiloQ foliage L* 75 with a 46-degree hue spread, ours L* 30 / 6 deg):
// ~195 painterly clumps in four tiers, dark blue-green in the gaps to bright yellow-green on top. Tiles both ways.
export const FOLIAGE = ['#2f6a4a', '#4f9a3a', '#7cc046', '#a8d84a'];
export function brushClumps(x, hx, w, h, r, { n = 195, tiers = FOLIAGE, scale = 1 } = {}) {
  x.fillStyle = tiers[0]; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
  const per = [0.3, 0.3, 0.24, 0.16];
  tiers.forEach((col, t) => { const cnt = Math.round(n * per[t]), R0 = (w / 7.5) * (1 - t * 0.17) * scale;
    for (let i = 0; i < cnt; i++) { const cx = r() * w, cy = r() * h, R = R0 * (0.7 + r() * 0.6);
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const px = cx + ox, py = cy + oy; if (px < -R * 1.6 || px > w + R * 1.6 || py < -R * 1.6 || py > h + R * 1.6) continue;
        // a clump = 5-8 overlapping leaf dabs in a rough dome, a lighter rim on the upper-left (the lit side), dark notch under
        const dabs = 5 + Math.floor(r() * 4);
        x.fillStyle = shade(tiers[Math.max(0, t - 1)], 0.85); x.beginPath(); x.ellipse(px + R * 0.1, py + R * 0.25, R * 0.95, R * 0.6, 0, 0, 7); x.fill();
        for (let d = 0; d < dabs; d++) { const a = d / dabs * Math.PI * 2 + r(), dd = R * (0.25 + r() * 0.4), dx = px + Math.cos(a) * dd, dy = py + Math.sin(a) * dd * 0.7, rr = R * (0.38 + r() * 0.22);
          x.fillStyle = jitter(col, 0.94 + r() * 0.12, (r() - 0.5) * 10); x.beginPath(); x.ellipse(dx, dy, rr, rr * 0.8, r() * 3, 0, 7); x.fill();
          hx.fillStyle = `rgb(${110 + t * 35 + Math.round(r() * 20)},0,0)`; hx.beginPath(); hx.ellipse(dx, dy, rr, rr * 0.8, 0, 0, 7); hx.fill(); }
        x.strokeStyle = jitter(tiers[Math.min(3, t + 1)], 1.08, 0).replace('rgb(', 'rgba(').replace(')', ',.55)'); x.lineWidth = Math.max(1.5, R * 0.1);
        x.beginPath(); x.arc(px, py, R * 0.72, Math.PI * 1.05, Math.PI * 1.6); x.stroke(); } } });
}

// environment map from a sky-only scene (soft sky reflections on wood, brass and water)
export function envFrom(THREE, renderer, sky) {
  const s = new THREE.Scene(); const c = sky.clone(); c.material = sky.material; s.add(c);
  const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromScene(s, 0.02); pm.dispose(); return rt.texture;
}

// stylised sea: a big plane with gentle vertex swell, two scrolling normal layers, depth tint toward the horizon.
// Ricks (textures/REPORT.md): bluer (#2f8fd8 near, #3a6fd0 far), broad 20-60 m light/dark patches (water L* std 17, ours
// was 4-5) and crests that come in clusters, not an even net. U.uCrest is the crest colour (preset env.seaCrest).
export function makeSea(THREE, { size = 3000, color = '#2f8fd8', deep = '#3a6fd0', crestC = '#eef8ff', seed = 9, patches = 1 } = {}) {
  const nrm = paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); for (let i = 0; i < 900; i++) { const cx = r() * w, cy = r() * h, rr = 6 + r() * 26; const g = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, `rgba(255,255,255,${0.15 + r() * 0.25})`); g.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = g; hx.beginPath(); hx.ellipse(cx, cy, rr * 1.8, rr, 0, 0, 7); hx.fill(); } }, { strength: 3.5 }).normalMap;
  nrm.repeat.set(size / 9, size / 9);
  const geo = new THREE.PlaneGeometry(size, size, 220, 220).rotateX(-Math.PI / 2);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.26, metalness: 0.0, normalMap: nrm, normalScale: new THREE.Vector2(0.8, 0.8), envMapIntensity: 0.9 });
  const U = { uT: { value: 0 }, uDeep: { value: new THREE.Color(deep) }, uCrest: { value: new THREE.Color(crestC) }, uPatch: { value: patches } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform float uT;\nvarying float vDist;\nvarying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wp0 = modelMatrix * vec4(transformed, 1.0);
      transformed.y += sin(wp0.x * 0.21 + uT * 1.1) * 0.09 + sin(wp0.z * 0.17 - uT * 0.9) * 0.08 + sin((wp0.x + wp0.z) * 0.55 + uT * 1.9) * 0.025;
      vWP = wp0.xyz;`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vDist = -mvPosition.z;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_NORMALMAP\n vNormalMapUv += vec2(uT * 0.004, uT * 0.0025);\n#endif');
    sh.fragmentShader = 'uniform vec3 uDeep;\nuniform vec3 uCrest;\nuniform float uPatch;\nuniform float uT;\nvarying float vDist;\nvarying vec3 vWP;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
   diffuseColor.rgb = mix(diffuseColor.rgb, uDeep, smoothstep(30.0, 260.0, vDist));
   // stylised crest lines: thin broken white ridges that drift, fading out with distance (Synty-like sea)
   vec2 q = vWP.xz * 0.32; q += vec2(sin(q.y * 1.3 + uT * 0.5), cos(q.x * 1.1 - uT * 0.4)) * 0.9;
   float w = sin(q.x * 1.7 + q.y * 0.6 + uT * 1.1) * sin(q.y * 1.9 - q.x * 0.4 - uT * 0.8);
   vec2 q2 = vWP.xz * 0.9 + vec2(uT * 0.3, -uT * 0.2); float w2 = sin(q2.x * 1.3 + sin(q2.y * 1.7)) * sin(q2.y * 1.1 + sin(q2.x * 1.5));
   float fade = 1.0 - smoothstep(18.0, 140.0, vDist);
   float l1 = abs(sin(q.x * 1.6 + q.y * 0.5 + uT * 0.9)), l2 = abs(sin(q2.x * 0.9 - q2.y * 0.7 + w * 0.8));
   float crest = ((1.0 - smoothstep(0.015, 0.07, l1)) * smoothstep(0.35, 0.85, w) * 0.7 + (1.0 - smoothstep(0.01, 0.05, l2)) * smoothstep(0.55, 0.95, w2) * 0.4) * fade;
   // crests come in clusters: a slow 40-90 m mask switches whole groups of ridges on and off
   vec2 cq = vWP.xz * 0.013 + vec2(uT * 0.004, -uT * 0.003); float cl = sin(cq.x * 2.3 + sin(cq.y * 1.7) * 1.4) * sin(cq.y * 2.1 - cq.x * 0.7 + 1.3);
   crest *= mix(1.0, 1.6 * smoothstep(-0.15, 0.55, cl), uPatch);
   // sparkle clusters: tiny bright glints only inside the crest clusters
   float sp = sin(vWP.x * 7.1 + uT * 2.0) * sin(vWP.z * 6.3 - uT * 1.7); crest += uPatch * smoothstep(0.93, 0.99, sp) * smoothstep(0.2, 0.7, cl) * fade * 0.8;
   diffuseColor.rgb = mix(diffuseColor.rgb, uCrest, clamp(crest, 0.0, 1.0));
   diffuseColor.rgb *= 0.9 + 0.2 * smoothstep(-0.6, 0.8, w) * fade;
   // broad patches (20-60 m) that hold to the horizon
   vec2 bq = vWP.xz * 0.045; float big = sin(bq.x * 1.1 + sin(bq.y * 0.8 + uT * 0.05) * 1.6) + sin(bq.y * 1.3 - bq.x * 0.5 + 2.0) + 0.6 * sin((bq.x + bq.y) * 2.3 + 1.0);
   diffuseColor.rgb *= mix(1.0, 0.86 + 0.18 * smoothstep(-1.2, 1.2, big), uPatch);`); };
  m.customProgramCacheKey = () => 'sea2';
  const mesh = new THREE.Mesh(geo, m); mesh.receiveShadow = true; mesh.userData.U = U; return mesh;
}

// foam ring texture (white broken band) for hull wakes and surf lines
export function foamTex(THREE, seed = 6) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); const r = rng(seed);
  for (let i = 0; i < 260; i++) { const u = r() * 512, v = 64 + (r() - 0.5) * 70 * r(); x.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`; x.beginPath(); x.ellipse(u, v, 6 + r() * 24, 3 + r() * 8, 0, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
