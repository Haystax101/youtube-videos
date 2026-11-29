// Street-set kit for the round look: painted textures with matching normal maps (brick pavers, facade brick,
// concrete, asphalt with lane paint), plus builders for a boxy late-70s sedan, shop fronts, lamp posts, signs, trees.
import { paint, rng, shade, blotch } from '../sticky-look/kit.js';

// red clay pavers in a running bond, bevelled, a few chipped/darker ones, sandy joints
export function pavers(THREE, { base = '#a5523f', seed = 3, rx = 1, ry = 1, n = 8 } = {}) {
  return paint(THREE, 1024, 1024, (x, hx, w, h) => {
    const r = rng(seed), bh = h / n, bw = bh * 2; x.fillStyle = '#5d3a30'; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < n; j++) for (let i = -1; i < w / bw + 1; i++) { const x0 = i * bw + (j % 2) * bw / 2 + 3, y0 = j * bh + 3, ww = bw - 6, hh = bh - 6;
      const k = 0.82 + r() * 0.3; x.fillStyle = shade(base, k, r() < 0.1 ? -18 : 0); x.beginPath(); x.roundRect(x0, y0, ww, hh, 7); x.fill();
      // worn painterly variation
      for (let q = 0; q < 6; q++) { x.fillStyle = r() < 0.5 ? 'rgba(255,200,170,.08)' : 'rgba(60,20,10,.1)'; x.beginPath(); x.ellipse(x0 + r() * ww, y0 + r() * hh, 6 + r() * 20, 4 + r() * 10, r() * 3, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,220,190,.14)'; x.fillRect(x0 + 4, y0 + 2, ww - 8, 4);
      const g = hx.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, '#a0a0a0'); g.addColorStop(0.12, '#e0e0e0'); g.addColorStop(0.88, '#d8d8d8'); g.addColorStop(1, '#909090'); hx.fillStyle = g; hx.beginPath(); hx.roundRect(x0, y0, ww, hh, 9); hx.fill();
      if (r() < 0.25) { hx.fillStyle = '#b0b0b0'; hx.beginPath(); hx.ellipse(x0 + r() * ww, y0 + r() * hh, 6 + r() * 8, 4, 0, 0, 7); hx.fill(); } }
  }, { rx, ry, strength: 3.2 });
}
export function facadeBrick(THREE, { base = '#9c4a36', seed = 5, rx = 1, ry = 1 } = {}) {
  return paint(THREE, 1024, 1024, (x, hx, w, h) => {
    const r = rng(seed), n = 24, bh = h / n, bw = bh * 2.6; x.fillStyle = '#d8cfc2'; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < n; j++) for (let i = -1; i < w / bw + 1; i++) { const x0 = i * bw + (j % 2) * bw / 2 + 2.5, y0 = j * bh + 2.5;
      x.fillStyle = shade(base, 0.82 + r() * 0.32, r() < 0.08 ? -25 : 0); x.fillRect(x0, y0, bw - 5, bh - 5); x.fillStyle = 'rgba(255,230,210,.1)'; x.fillRect(x0, y0, bw - 5, 2);
      hx.fillStyle = '#c8c8c8'; hx.fillRect(x0, y0, bw - 5, bh - 5); }
  }, { rx, ry, strength: 2.2 });
}
export function concrete(THREE, { base = '#c9c4bb', seed = 7, rx = 1, ry = 1, slab = 4 } = {}) {
  return paint(THREE, 1024, 1024, (x, hx, w, h) => {
    const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 260, ['rgb(120,115,108)', 'rgb(240,236,228)'], 0.04, 0.09, 10, 60);
    // scuffs and fine cracks
    for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(70,64,58,${0.15 + r() * 0.2})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 40; py += (r() - 0.5) * 40; x.lineTo(px, py); } x.stroke(); }
    for (let i = 0; i < slab; i++) { const p = i * w / slab; x.fillStyle = 'rgba(60,55,50,.55)'; x.fillRect(p, 0, 4, h); hx.fillStyle = '#404040'; hx.fillRect(p, 0, 4, h); }
  }, { rx, ry, strength: 2 });
}
export function asphalt(THREE, { seed = 9, rx = 1, ry = 1 } = {}) {
  return paint(THREE, 1024, 1024, (x, hx, w, h) => {
    const r = rng(seed); x.fillStyle = '#4a4c52'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 300, ['rgb(40,42,46)', 'rgb(110,112,118)'], 0.05, 0.12, 10, 70);
    for (let i = 0; i < 9000; i++) { const v = r(); x.fillStyle = v < 0.5 ? 'rgba(20,20,24,.25)' : 'rgba(170,170,176,.18)'; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = v < 0.5 ? '#606060' : '#a0a0a0'; hx.fillRect(r() * w, r() * h, 2, 2); }
    for (let i = 0; i < 6; i++) { x.strokeStyle = 'rgba(25,25,28,.6)'; x.lineWidth = 3 + r() * 3; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (r() - 0.5) * 90; py += (r() - 0.3) * 60; x.lineTo(px, py); } x.stroke(); }
  }, { rx, ry, strength: 1.6 });
}
export const tex = (THREE, P, o = {}) => new THREE.MeshStandardMaterial({ ...P, roughness: 0.85, normalScale: new THREE.Vector2(1, 1), ...o });
