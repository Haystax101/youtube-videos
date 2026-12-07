// Fram / drift explainer sets for the Ricks look (ep 030 "they froze their ship into the ice on purpose", beats 5-11:
// the mystery, the Transpolar Drift, the rubber-duck analogy, Nansen's Fram of 1893 and its round hull). Same kit as
// polar.js / synchro.js: painted canvas textures with normal maps (kit.js paint), chunky bevelled shapes with baked ink
// normals (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Set builders return a
// THREE.Group with userData { marks, cams, update(t, s, o), skipTone, fog, noClouds, (indoor, light, sunDir, lamps) }.
//
//   import * as FR from '../../prototypes/ricks-look/fram.js';
//   const G = FR.arcticGlobe(THREE, {});  the Arctic seen from above as the top of a painted globe (radius G.userData.R,
//            north pole at the set origin, surface y = 0 there): Siberia at -z (top of a portrait frame looking down
//            with yaw 0), Greenland at +z, Canada right, Norway / the Atlantic gap lower left. Painted land with relief,
//            ink coasts, a graticule, place-name sprites SIBERIA / GREENLAND / CANADA, a white ice cap that slides,
//            a NORTH POLE pin, a starry space backdrop.
//            G.userData.at(lat, lon, h = 0) -> world Vector3 on the surface (h metres above it);  .up(lat, lon) normal.
//            G.userData.update(t, s, { flow, flowSide, gyre, current, wind, drift, line, fram, framP, ship, framTok, you,
//              pole, poleL, hideL })  flowSide: the two side chevron streams (default flow; 0 thins the drift to one
//              stream); pole 0 hides the pole flag and label, poleL just the label; hideL: names of place labels to
//              hide (default ['CANADA']; hide any the frame would clip).
//              flow 0..1  yellow Transpolar Drift chevrons streaming Siberia -> pole -> Fram Strait (they move with t)
//              current 0..1 cyan current chevrons under the ice; gyre 0..1 the Beaufort Gyre circle; wind 0..1 white
//              wind swirls drifting over the cap; drift 0..1 ice-cap slide speed (the floes visibly move with t);
//              line 0..1 the red zig-zag drift line of 2019-20 drawn on from its start; fram 0..1 the brown dashed
//              route of 1893-96 drawn on; ship 0..1 (or -1 hidden) puts the mini red icebreaker token at that
//              fraction of the 2019-20 route, facing along it, with a YOU pin (you: 0..1 scale); framTok 0..1 the
//              same for a mini Fram on the 1893 route (framP: opacity, ghostly < 1).
//            marks: pole, start (2019 start), end (Fram Strait exit), mid (route middle, for a 3,000+ KM label),
//            framStart. cams: top ({p, l} straight-ish down), tilt (low oblique over Siberia toward Greenland).
//            G.userData.route(k) / .framRoute(k): world point at fraction k of each route.
//   const B = FR.conveyor(THREE, {});    the ice as a conveyor belt: a long rubber belt with white chevrons on yellow
//            steel rollers and girders, standing in a blue polar sea, ice slabs riding it with a mini red icebreaker
//            on one, icebergs on the horizon. B.userData.update(t, s, { speed }) rolls the belt (+x), the rollers and
//            the slabs. marks: ship (the riding icebreaker's centre), belt (belt top centre). cams: side, low.
//   const R = FR.riverbank(THREE, {});   a sunny riverbank: a clear stream flowing +x across the frame (water that
//            moves: scrolling ripples, waves, foam round rocks), grassy banks with flowers, reeds, rocks, round trees,
//            a wooden footbridge downstream, hills. R.userData.update(t). R.userData.water(x) -> surface y.
//            marks: drop (on the far bank, facing +z: the person stands here), dropW (water point in front of it),
//            follow [points along the far bank downstream], duckPath(k) -> world point on the water, k 0..1 downstream.
//   FR.rubberDuck(THREE, { size, funnel })  a glossy yellow rubber duck (origin at its waterline centre, facing +x).
//            userData.setFunnel(k 0..1) grows a little red ship's funnel (white band, black top) on its back.
//   FR.framShip(THREE, {})               the Fram of 1893: a stout black-hulled wooden three-masted schooner with a very
//            round hull, origin at the ice / waterline amidships, bow +x. Cream rail, FRAM on the bows, square yards
//            on the foremast and gaffs on the main and mizzen with furled sails and snow, shrouds and stays, crow's
//            nest, deckhouse with lit windows, a tall thin funnel, the famous deck windmill (userData.update(t)
//            turns it), boats, barrels. userData: L, B, deckY(x), half(x, y).
//   const F = FR.framSet(THREE, { clear }) 1893 pack ice round the beset Fram: pressure ridges heaped against the hull,
//            a tent, a sledge, a Norwegian flag, snow. F.userData.update(t, s, { lift }) lift 0..1 squeezes the ice
//            in and raises the ship up onto it (tilting a little), slabs shoving and tilting at the hull.
//            marks: ship, nansen (on the ice, near the bow quarter, facing +z), hull (a point on the hull side),
//            bow. cams: wide, ms. clear: [x0, x1] (ship-local x) leaves the starboard (+z) side free of slabs there.
//            F.userData.stand(xl, d, y = 1.6) -> { hull, n, p }: the hull-side point at ship-local x and world height y,
//            its outward normal, and a ground point d m out from it (where a person stands to touch the hull).
//   const H = FR.hullSection(THREE, {}); the round-hull diagram: a cutaway of the Fram's bowl-shaped hull (timber
//            section with frames, a hold floor with barrels and sacks, a red boot-top band) frozen between two thick,
//            saturated blue ink-edged ice slabs over a cut-open blue sea, a fixed white dashed WATER LINE at sea level.
//            H.userData.update(t, s, { squeeze, glow, arrows }) squeeze 0..1 slabs press in (0..0.35) then slide
//            under the hull as it rises up onto the ice (0.35..1); glow 0..1 a yellow outline along the round bottom;
//            arrows 0..1 big red PUSH arrows on both slabs and a green UP arrow under the hull. marks: hull, keel,
//            left, right, lift(q) (hull rise in m at squeeze q). cams: front.
//   FR.icebreaker(THREE, { night })       a generic modern research icebreaker (no names, no logos): red hull with ice
//            scuffs, white superstructure with window rows and a bridge, red funnel with a white band, yellow cranes,
//            lab containers, orange lifeboats, radar and floodlights (userData.lamps; userData.night(k) lights them).
//            Origin at the waterline amidships, bow +x, L 64 m. userData: L, deckY.
//   const I = FR.iceShipSet(THREE, { night: true })  the icebreaker frozen into the pack ice with a small camp (tents,
//            instrument hut, flags, cables); night: a deep blue-violet polar sky with stars and a green aurora, floodlit
//            (indoor light preset NIGHT, so it renders at night on a day page). marks: ship, you, guard, bow.
//            cams: wide, crane. update(t) moves the aurora and the flags.
//   FR.nansen(THREE, makeSticky, { seed })  Fridtjof Nansen as a Ricks figure: 1890s brown wool coat with buttons, a
//            dark fur ushanka (rounded crown, fat fur brim, ear flaps down), fair moustache and brows. Returns the sticky character (add it with X.addCast).
//   FR.questionSprite(THREE, { h })       a big yellow "?" with an ink line (world sprite, userData.base scale).
//   FR.arrowSprite(THREE, { color, h, dir }) a chunky ink-lined arrow sprite (dir: 'right' | 'left' | 'up' | 'down').
//   FR.swirlSprite(THREE, { h })          a white wind swirl with an ink line.
//   FR.NIGHT                              tone.js-style light preset for floodlit polar night sets.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import * as POL from './polar.js';
import * as N from './nature.js';

const TAU = Math.PI * 2, D2R = Math.PI / 180;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const INKC = '#17121c';
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const spriteOf = (T, tex, h, aspect = 1, o = {}) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: o.depthTest ?? true, fog: false, toneMapped: false }));
  s.scale.set(h * aspect, h, 1); s.renderOrder = o.order ?? 6; if (o.center) s.center.set(...o.center); hidden(s); s.userData.base = s.scale.clone(); return s; };
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 5.1, y * 2.03 + 1.7) * 0.3 + vnoise(x * 4.1 + 9.2, y * 4.1 + 3.3) * 0.15;
const wrapAt = (w, h, u, v, s, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const a = u + dx, b = v + dy; if (a + s < 0 || a - s > w || b + s < 0 || b - s > h) continue; f(a, b); } };

// ---------------------------------------------------------------- light preset ---------------------------------------
// floodlit polar night (indoor-style preset: the page applies hemi / sun / fill / fog / lamps / exp from env and the
// two-tone uniforms from tone). Snow reads pale moonlit blue, shade deep blue, warm lamps add on top.
export const NIGHT = { tone: { lit: [0.62, 0.7, 1.12], shade: [0.2, 0.22, 0.5], lift: [0.012, 0.012, 0.035], term: 0.2, lambert: 0.3, sideK: 0.85, spec: 0.3, albSat: 0.85 },
  head: [0.84, 0.86, 1.0], env: { hemi: ['#9aaeff', '#2a2a58', 1.0], sun: ['#cfdcff', 1.7], fill: 0.4, lamps: 1, envI: 0.22, fog: ['#3b4aa0', 80, 1100], exp: 1.0 } };

// ---------------------------------------------------------------- materials ----------------------------------------
function snowTex(T) { return cache(T, 'snowF', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(61); x.fillStyle = '#eef3fa'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 50; i++) { const u = r() * w, v = r() * h, s = 30 + r() * 110, c = ['rgb(196,214,242)', 'rgb(255,255,255)', 'rgb(214,226,250)'][i % 3], a = 0.18 + r() * 0.2;
    wrapAt(w, h, u, v, s * 1.4, (p, q) => { const g = x.createRadialGradient(p, q, 0, p, q, s); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.ellipse(p, q, s * 1.4, s * 0.7, 0, 0, TAU); x.fill(); }); }
  for (let i = 0; i < 120; i++) { const u = r() * w, v = r() * h, l = 40 + r() * 120, lw = 2 + r() * 4;
    wrapAt(w, h, u, v, l, (p, q) => { x.strokeStyle = `rgba(255,255,255,${0.2 + r() * 0.2})`; x.lineWidth = lw; x.beginPath(); x.moveTo(p - l / 2, q); x.quadraticCurveTo(p, q + (r() - 0.5) * 10, p + l / 2, q); x.stroke();
      hx.strokeStyle = 'rgba(220,220,220,.5)'; hx.lineWidth = lw * 1.5; hx.beginPath(); hx.moveTo(p - l / 2, q); hx.quadraticCurveTo(p, q, p + l / 2, q); hx.stroke(); }); }
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.7 ? 'rgba(255,255,255,.8)' : 'rgba(160,196,240,.6)'; x.fillRect(r() * w, r() * h, 1.6, 1.6); } }, { strength: 1.4, blur: 1.4 })); }
// steel plating: welded panels, a few rust streaks, pale ice scrapes low down (v = height)
function plateTex(T, base, o = {}) { return cache(T, 'plate' + base + (o.scuff ? 's' : ''), () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(o.seed ?? 71); x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 60, [sh(base, 0.9), sh(base, 1.08)], 0.06, 0.12, 20, 70);
  for (let u = 0; u < w; u += 128) { x.fillStyle = rgba(sh(base, 0.7), 0.7); x.fillRect(u, 0, 3, h); hx.fillStyle = '#5a5a5a'; hx.fillRect(u, 0, 4, h); }
  for (let v = 0; v < h; v += 85) { x.fillStyle = rgba(sh(base, 0.72), 0.7); x.fillRect(0, v, w, 3); hx.fillStyle = '#5a5a5a'; hx.fillRect(0, v, w, 4); }
  for (let i = 0; i < 18; i++) { const u = r() * w, v = r() * h * 0.6; const g = x.createLinearGradient(0, v, 0, v + 60 + r() * 90); g.addColorStop(0, 'rgba(120,60,30,.28)'); g.addColorStop(1, 'rgba(120,60,30,0)'); x.fillStyle = g; x.fillRect(u, v, 3 + r() * 4, 150); }
  if (o.scuff) for (let i = 0; i < 70; i++) { const u = r() * w, v = h * (0.72 + r() * 0.28); x.strokeStyle = `rgba(235,240,250,${0.25 + r() * 0.35})`; x.lineWidth = 2 + r() * 6; x.beginPath(); x.moveTo(u, v); x.lineTo(u + 40 + r() * 120, v + (r() - 0.5) * 16); x.stroke(); }
}, { strength: 1.4 })); }
// rows of windows on a white wall (v = height): u tiles every 4 m of wall
function windowsTex(T, o = {}) { return cache(T, 'win' + (o.lit ? 'L' : ''), () => K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(75); x.fillStyle = '#f3f1ea'; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 30, ['rgb(220,222,226)', 'rgb(255,255,255)'], 0.05, 0.1, 10, 50);
  for (let i = 0; i < 4; i++) { const u = 24 + i * 128; x.fillStyle = '#1c2c4a'; x.beginPath(); x.roundRect(u, 70, 80, 90, 12); x.fill(); x.strokeStyle = '#9aa2ae'; x.lineWidth = 8; x.stroke();
    const g = x.createLinearGradient(u, 70, u + 80, 160); g.addColorStop(0, o.lit ? 'rgba(255,214,140,.95)' : 'rgba(130,180,240,.6)'); g.addColorStop(1, o.lit ? 'rgba(255,170,80,.9)' : 'rgba(40,70,130,.2)'); x.fillStyle = g; x.beginPath(); x.roundRect(u + 6, 76, 68, 78, 8); x.fill();
    hx.fillStyle = '#404040'; hx.beginPath(); hx.roundRect(u, 70, 80, 90, 12); hx.fill(); }
  x.fillStyle = 'rgba(120,120,130,.45)'; x.fillRect(0, h - 8, w, 8); }, { strength: 1.2 })); }
function mats(T) { return cache(T, 'mats', () => { const S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap, normalScale: NS, ...o });
  const st = snowTex(T);
  const M = {
    hullBlack: X(K.planks(T, { base: '#3a2a20', seam: '#140c06', n: 10, seed: 91, nails: false, butt: true, vary: 0.16, grain: 8 }), { roughness: 0.55, side: T.DoubleSide }),
    deck: X(K.planks(T, { base: '#c49c68', n: 8, seed: 92 }), { roughness: 0.8 }),
    wood: X(K.planks(T, { base: '#b07e48', n: 3, seed: 93, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.7 }),
    woodD: X(K.planks(T, { base: '#6e4a2c', n: 3, seed: 94, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.7 }),
    cut: X(K.planks(T, { base: '#d8a868', n: 6, seed: 95, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.75 }),
    spar: S({ color: '#bf8f52', roughness: 0.6 }), cream: S({ color: '#efe4c8', roughness: 0.6 }), white: S({ color: '#f4f2ec', roughness: 0.5 }),
    sail: X(K.sailTex(T, { base: '#ecdfc2', seed: 9, patch: false }), { roughness: 0.9 }),
    rope: S({ color: '#3a3034', roughness: 0.8 }), iron: S({ color: '#2e2c34', roughness: 0.45, metalness: 0.5 }), brass: S({ color: '#e0b24a', roughness: 0.3, metalness: 0.55 }),
    black: S({ color: '#26242c', roughness: 0.55 }), snow: X(st, { color: '#e8eef8', roughness: 0.92 }), snowSide: X(st, { color: '#c4d4ec', roughness: 0.92 }),
    red: X(plateTex(T, '#cf2a26', { scuff: true }), { roughness: 0.45 }), redP: S({ color: '#d02c28', roughness: 0.45 }), steelW: X(plateTex(T, '#f2f0ea', { seed: 72 }), { roughness: 0.5 }),
    winD: X(windowsTex(T, {}), { roughness: 0.4 }), winL: X(windowsTex(T, { lit: true }), { roughness: 0.4, emissive: '#ffffff', emissiveMap: windowsTex(T, { lit: true }).map, emissiveIntensity: 0 }),
    yellow: S({ color: '#f4b81c', roughness: 0.45 }), yellowD: S({ color: '#c88a10', roughness: 0.5 }), orange: S({ color: '#ff7418', roughness: 0.45 }), blue: S({ color: '#2a66c8', roughness: 0.5 }),
    green: S({ color: '#3a9a52', roughness: 0.5 }), grey: S({ color: '#8e96a4', roughness: 0.45, metalness: 0.3 }), steel: S({ color: '#b8c0cc', roughness: 0.3, metalness: 0.5 }),
    glass: S({ color: '#24406e', roughness: 0.12, emissive: '#ffcc80', emissiveIntensity: 0 }), lamp: S({ color: '#fff4d8', emissive: '#ffe2a0', emissiveIntensity: 0.4, roughness: 0.3 }),
    canvas: S({ color: '#e2c896', roughness: 0.95, side: T.DoubleSide }), tentO: S({ color: '#f07a2a', roughness: 0.95, side: T.DoubleSide }), rubber: S({ color: '#2c2e36', roughness: 0.7 }),
    ice: S({ color: '#e4f0fb', roughness: 0.45 }), iceB: S({ color: '#9ccaf0', roughness: 0.35 }),
  };
  M.sail.userData.toneWarm = 0.6; M.canvas.userData.toneWarm = 0.5;
  return M; }); }

// ---------------------------------------------------------------- sprites -------------------------------------------
export function questionSprite(T, o = {}) { const tex = canvasTex(T, 384, 512, (x, w, h) => { x.font = '800 430px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 46; x.strokeText('?', w / 2 + 8, h / 2 + 34); x.strokeStyle = INKC; x.lineWidth = 46; x.strokeText('?', w / 2, h / 2 + 22); x.fillStyle = o.color || '#ffd23a'; x.fillText('?', w / 2, h / 2 + 22); });
  return spriteOf(T, tex, o.h ?? 1, 384 / 512); }
export function arrowSprite(T, o = {}) { const tex = canvasTex(T, 512, 256, (x, w, h) => { const P = [[30, 88], [300, 88], [300, 24], [480, 128], [300, 232], [300, 168], [30, 168]];
    const path = (dx, dy) => { x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + dx, b + dy)); x.closePath(); };
    path(8, 10); x.fillStyle = 'rgba(0,0,0,.28)'; x.fill(); path(0, 0); x.fillStyle = o.color || '#ff3b30'; x.fill(); x.strokeStyle = INKC; x.lineWidth = 18; x.stroke();
    if (o.text) { x.font = '800 70px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.strokeStyle = INKC; x.lineWidth = 12; x.strokeText(o.text, 190, 130); x.fillText(o.text, 190, 130); } });
  const s = spriteOf(T, tex, o.h ?? 1, 2); s.material.rotation = { right: 0, up: Math.PI / 2, left: Math.PI, down: -Math.PI / 2 }[o.dir || 'right'] ?? 0; return s; }
export function swirlSprite(T, o = {}) { const tex = canvasTex(T, 512, 256, (x, w, h) => { const draw = (c, lw) => { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(20, 170);
      x.bezierCurveTo(140, 170, 220, 160, 300, 120); x.bezierCurveTo(360, 90, 380, 40, 330, 30); x.bezierCurveTo(280, 22, 270, 80, 320, 96); x.stroke();
      x.beginPath(); x.moveTo(60, 214); x.bezierCurveTo(200, 214, 360, 210, 480, 176); x.stroke(); };
    draw(INKC, 34); draw(o.color || '#ffffff', 18); });
  return spriteOf(T, tex, o.h ?? 1, 2); }

// ---------------------------------------------------------------- night sky -----------------------------------------
// a deep blue-violet sky with stars, a pale moonlit horizon band and green aurora curtains (equirect on a back-side
// sphere, hidden from ink / depth / camera fit). userData.update(t) drifts the aurora.
export function nightSky(T, o = {}) { const r0 = K.rng(o.seed ?? 5);
  const tex = canvasTex(T, 2048, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); [[0, '#0c0e48'], [0.22, '#18207a'], [0.38, '#2a2f96'], [0.47, '#4a46b0'], [0.5, '#8a74c8'], [0.53, '#3a3a86'], [1, '#1a1a4a']].forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = Math.pow(r0(), 1.4) * h * 0.49, u = r0() * w, s = r0() < 0.06 ? 2.6 : 1.2 + r0() * 0.8; x.fillStyle = `rgba(255,255,${230 + r0() * 25},${0.5 + r0() * 0.5})`; x.fillRect(u, v, s, s); }
    for (let i = 0; i < 40; i++) { const u = r0() * w, v = r0() * h * 0.42, s = 5 + r0() * 6; x.strokeStyle = 'rgba(255,255,240,.9)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(u - s, v); x.lineTo(u + s, v); x.moveTo(u, v - s); x.lineTo(u, v + s); x.stroke(); }
    // aurora: two curtains of vertical green streaks with a magenta fringe, waving along u
    x.globalCompositeOperation = 'lighter';
    for (const [y0, amp, ph, a0] of [[300, 70, 0.3, 0.55], [360, 50, 2.1, 0.42], [250, 40, 4.2, 0.3]]) for (let u = 0; u < w; u += 3) {
      const yb = y0 + amp * Math.sin(u / w * TAU * 3 + ph) + 20 * Math.sin(u / w * TAU * 11 + ph * 2), hgt = 110 + 70 * vnoise(u * 0.02, ph), a = a0 * (0.35 + 0.65 * vnoise(u * 0.03, ph + 9)) * (0.6 + 0.4 * Math.sin(u / w * TAU * 2 + ph));
      const gg = x.createLinearGradient(0, yb - hgt, 0, yb); gg.addColorStop(0, 'rgba(160,60,200,0)'); gg.addColorStop(0.45, `rgba(120,90,220,${a * 0.35})`); gg.addColorStop(0.8, `rgba(80,255,170,${a})`); gg.addColorStop(1, 'rgba(80,255,170,0)');
      x.fillStyle = gg; x.fillRect(u, yb - hgt, 3, hgt); }
    x.globalCompositeOperation = 'source-over';
    // the moon, low, with a glow
    const mu = w * 0.62, mv = h * 0.36, mg = x.createRadialGradient(mu, mv, 0, mu, mv, 90); mg.addColorStop(0, 'rgba(220,230,255,.5)'); mg.addColorStop(1, 'rgba(220,230,255,0)'); x.fillStyle = mg; x.fillRect(mu - 90, mv - 90, 180, 180);
    x.fillStyle = '#f2f0ff'; x.beginPath(); x.arc(mu, mv, 22, 0, TAU); x.fill(); x.fillStyle = 'rgba(180,180,220,.5)'; x.beginPath(); x.arc(mu + 6, mv - 4, 6, 0, TAU); x.arc(mu - 7, mv + 6, 4, 0, TAU); x.fill(); });
  tex.wrapS = T.RepeatWrapping;
  const m = new T.Mesh(new T.SphereGeometry(o.r ?? 1500, 64, 32), new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false }));
  m.renderOrder = -2; m.frustumCulled = false; hidden(m); m.userData.noTone = true; m.userData.update = (t) => { tex.offset.x = (o.u0 ?? 0) + t * 0.0012; }; return m; }

// ---------------------------------------------------------------- hull loft -----------------------------------------
// a hull surface from a half-breadth function half(x, y) (>= 0) between bot(x) and top(x); both sides, UVs in metres
// (u = x / tile, v = y / tile) so plank textures run fore and aft. Returns a Group of two meshes.
function loftHull(T, { x0, x1, bot, top, half, mat, nx = 72, ny = 22, tile = 2.4 }) {
  const g = new T.Group();
  for (const sd of [1, -1]) { const pos = [], uv = [], idx = [];
    for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), b = bot(x), t = top(x);
      for (let j = 0; j <= ny; j++) { const v = j / ny, y = lerp(b, t, v); pos.push(x, y, sd * half(x, y)); uv.push(x / tile, y / tile); } }
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = i * (ny + 1) + j, b2 = a + ny + 1; if (sd > 0) idx.push(a, b2, a + 1, a + 1, b2, b2 + 1); else idx.push(a, a + 1, b2, a + 1, b2 + 1, b2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g; }
// a deck strip following the sheer: at each station from -w(x) to +w(x) at height y(x)
function deckStrip(T, { x0, x1, y, w, mat, nx = 60, tile = 3 }) { const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), ww = Math.max(0.02, w(x)), yy = y(x); pos.push(x, yy, -ww, x, yy, ww); uv.push(x / tile, -ww / tile, x / tile, ww / tile); }
  for (let i = 0; i < nx; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; }
const cylBetween = (T, k, a, b, r, mat, p, o = {}) => { const d = b.clone().sub(a), L = d.length(), m = k.cyl(r, o.r2 ?? r, L, mat, 0, 0, 0, { p, seg: o.seg ?? 8, ink: o.ink, cast: o.cast ?? false });
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; };

// ---------------------------------------------------------------- the Fram (1893) -----------------------------------
export function framShip(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'fram'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const L = o.L ?? 35, Bm = o.B ?? 5.6, KEEL = -4.6, DECK = 2.1, BUL = 0.85;
  // very round, stout lines: beam carried far fore and aft, a rounded canoe stern, a blunt bow with a raked stem
  const sheer = (x) => { const k2 = x / (L / 2); return 0.55 * k2 * k2 + (k2 > 0 ? 0.35 * k2 * k2 * k2 : 0); };
  const deckY = (x) => DECK + sheer(x), top = (x) => deckY(x) + BUL;
  const beam = (x) => { const k2 = x / (L / 2); const p = k2 > 0 ? 2.1 : 2.6; return Bm * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k2), p)), 0.5); };
  const bot = (x) => { const k2 = x / (L / 2); let b = KEEL * (1 - Math.pow(Math.abs(k2), 5)); if (k2 > 0.8) b = lerp(b, deckY(x) - 0.3, sstep(0.8, 1, k2) * 0.9); if (k2 < -0.86) b = lerp(b, 0.4, sstep(-0.86, -1, k2) * 0.8); return b; };
  const half = (x, y) => { const B = beam(x); if (B < 0.02) return 0.02; if (y >= 0) return Math.max(0.02, B * (1 - 0.12 * Math.pow(clamp(y / (top(x) || 1)), 2))); const d = Math.max(0.3, -bot(x)); return Math.max(0.02, B * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, -y / d), 2.2)))); };
  const X0 = -L / 2 + 0.05, X1 = L / 2 - 0.05;
  root.add(loftHull(T, { x0: X0, x1: X1, bot, top, half, mat: M.hullBlack, nx: 90, ny: 26, tile: 2.0 }));
  // cream rail cap and a thin cream sheer line (both sides), the stem post
  for (const sd of [1, -1]) { const pts = [], pts2 = []; for (let i = 0; i <= 60; i++) { const x = lerp(X0 + 0.3, X1 - 0.3, i / 60); pts.push([x, top(x) + 0.03, sd * (half(x, top(x)) - 0.02)]); pts2.push([x, top(x) - 0.28, sd * (half(x, top(x) - 0.28) + 0.015)]); }
    k.tube(pts, 0.085, M.cream, { segs: 120, radial: 8, ink: 'none' }); k.tube(pts2, 0.05, M.cream, { segs: 120, radial: 6, ink: 'none' }); }
  { const pts = []; for (let i = 0; i <= 12; i++) { const y = lerp(-1.4, top(X1) + 0.2, i / 12); pts.push([X1 - 0.05 + 0.32 * (y + 1.4) / (top(X1) + 1.6), y, 0]); } k.tube(pts, 0.14, M.woodD, { segs: 24, radial: 8 }); }
  // the name on both bows
  { const tex = canvasTex(T, 512, 160, (x, w, h) => { x.font = '800 128px Poppins, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f2e2b0'; x.fillText('FRAM', w / 2, h / 2 + 6); });
    const mat = new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    for (const sd of [1, -1]) { const x = L / 2 - 4.2, y = top(x) - 0.62, z = half(x, y), x2 = x + 0.5, z2 = half(x2, y); const p = new T.Mesh(new T.PlaneGeometry(1.7, 0.53), mat);
      p.position.set(x, y, sd * (z + 0.06)); p.rotation.y = (sd > 0 ? 0 : Math.PI) + sd * Math.atan2(z - z2, 0.5) * 1.0; p.userData.keep = true; p.userData.inkClass = 'hidden'; root.add(p); } }
  // deck
  root.add(deckStrip(T, { x0: X0 + 0.25, x1: X1 - 0.4, y: deckY, w: (x) => half(x, deckY(x)) - 0.12, mat: M.deck, nx: 70 }));
  // inside of the bulwarks: a dark wood band (the hull mesh is double sided, so this hides nothing; it adds a cap rail line)
  // deckhouse aft, a skylight, the wheel
  const dh = k.group(-9.5, deckY(-9.5), 0); k.box(7.2, 2.1, 5.6, M.cream, 0, 1.05, 0, { p: dh, r: 0.08, uv: 2 }); k.box(7.6, 0.22, 6.0, M.woodD, 0, 2.2, 0, { p: dh, r: 0.05, uv: 2 }); k.box(7.4, 0.25, 5.8, M.snow, 0, 2.38, 0, { p: dh, r: 0.12, uv: 3 });
  for (const sd of [1, -1]) for (const xx of [-2.4, -0.8, 0.8, 2.4]) { const w = k.box(0.62, 0.62, 0.08, M.glass, xx, 1.25, sd * 2.81, { p: dh, r: 0.03 }); w.userData.keep = true; k.box(0.78, 0.1, 0.12, M.woodD, xx, 0.88, sd * 2.83, { p: dh, r: 0.02 }); }
  k.box(1.1, 1.8, 0.1, M.woodD, 3.62, 0.9, 0, { p: dh, r: 0.03, rot: [0, Math.PI / 2, 0] });
  const sky = k.group(-3.4, deckY(-3.4), 0); k.box(2.2, 0.7, 1.6, M.wood, 0, 0.35, 0, { p: sky, r: 0.05 }); k.box(2.0, 0.12, 1.4, M.snow, 0, 0.76, 0, { p: sky, r: 0.06 });
  { const wg = k.group(-14.8, deckY(-14.8) + 1.1, 0, Math.PI / 2); k.mesh(new T.TorusGeometry(0.6, 0.06, 8, 24), M.spar, 0, 0, 0, { p: wg }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; cylBetween(T, k, V(0, 0, 0), V(Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0), 0.035, M.spar, wg); } k.cyl(0.12, 0.12, 0.3, M.brass, 0, 0, -0.1, { p: wg, rot: [Math.PI / 2, 0, 0] }); k.box(0.3, 1.1, 0.3, M.woodD, 0, -0.55, -0.25, { p: wg }); }
  // funnel: tall and thin, black with a brass band
  { const fx = -5.6; k.cyl(0.42, 0.46, 4.6, M.black, fx, deckY(fx) + 2.3, 1.2, { seg: 20 }); k.cyl(0.47, 0.47, 0.28, M.brass, fx, deckY(fx) + 3.9, 1.2, { seg: 20 }); }
  // boats: two white boats upturned on chocks either side amidships, with snow
  for (const sd of [1, -1]) { const bx = 2.0, by = deckY(bx) + 0.5, bz = sd * 3.0, bg = k.group(bx, by, bz); const hull = k.mesh(new T.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2), M.white, 0, 0, 0, { p: bg, ink: 'none' }); hull.scale.set(2.6, 0.55, 0.75); hull.rotation.x = Math.PI;
    hull.position.y = 0.55; k.box(4.6, 0.12, 1.1, M.snow, 0, 0.6, 0, { p: bg, r: 0.05 }); k.box(0.2, 0.5, 1.2, M.woodD, -1.6, 0.0, 0, { p: bg }); k.box(0.2, 0.5, 1.2, M.woodD, 1.6, 0.0, 0, { p: bg }); }
  // barrels and crates on deck
  for (const [x, z] of [[6.5, -3.2], [7.3, -3.0], [6.9, -2.3], [-1.5, 3.6], [11.5, 2.6]]) { k.cyl(0.32, 0.32, 0.8, M.wood, x, deckY(x) + 0.4, z, { seg: 14 }); k.cyl(0.335, 0.335, 0.05, M.iron, x, deckY(x) + 0.65, z, { seg: 14 }); k.cyl(0.335, 0.335, 0.05, M.iron, x, deckY(x) + 0.15, z, { seg: 14 }); }
  for (const [x, z, s] of [[-1.0, -3.4, 0.8], [-1.9, -3.3, 0.6], [12.4, -2.0, 0.7]]) { k.box(s * 1.3, s, s, M.wood, x, deckY(x) + s / 2, z, { r: 0.03, uv: 1 }); k.box(s * 1.3, 0.1, s, M.snow, x, deckY(x) + s + 0.04, z, { r: 0.04 }); }
  // snow drifts along the bulwarks
  for (const sd of [1, -1]) for (let i = 0; i < 9; i++) { const x = -14 + i * 3.3, z = sd * (half(x, deckY(x)) - 0.6); const s = k.sph(0.7, M.snow, x, deckY(x) + 0.02, z, { seg: 12, seg2: 8 }); s.scale.set(1.9, 0.35, 0.8); }
  // masts: fore (square yards), main (gaff, crow's nest), mizzen (gaff); spars warm wood, furled sails cream with snow
  const MASTS = [{ x: 9.5, h: 21, yards: [[7.5, 11], [12.5, 9.5], [16.5, 7.6]] }, { x: -0.6, h: 23, gaff: true, nest: true }, { x: -12.2, h: 17, gaff: true }];
  const tops = [];
  for (const ms of MASTS) { const y0 = deckY(ms.x), H = ms.h;
    k.cyl(0.3, 0.24, H * 0.64, M.spar, ms.x, y0 + H * 0.32, 0, { seg: 14 }); k.cyl(0.16, 0.08, H * 0.42, M.spar, ms.x, y0 + H * 0.64 + H * 0.19, 0, { seg: 10 });
    k.box(1.4, 0.16, 1.9, M.woodD, ms.x, y0 + H * 0.63, 0, { r: 0.03 }); k.cyl(0.13, 0.13, 0.12, M.white, ms.x, y0 + H + 0.03, 0, { seg: 10 });
    tops.push(V(ms.x, y0 + H * 0.63, 0));
    for (const [yy, len] of ms.yards || []) { const y = y0 + yy; k.cyl(0.12, 0.12, len, M.spar, ms.x + 0.3, y, 0, { seg: 10, rot: [Math.PI / 2, 0, 0] });
      const fs = k.cyl(0.26, 0.26, len * 0.9, M.sail, ms.x + 0.32, y - 0.22, 0, { seg: 12, rot: [Math.PI / 2, 0, 0], cls: 'silhouette' }); fs.scale.set(1, 1, 0.9);
      k.box(0.36, 0.1, len * 0.88, M.snow, ms.x + 0.3, y + 0.14, 0, { r: 0.05 }); }
    if (ms.gaff) { const bl = ms.x === -0.6 ? 9 : 7.5, by = y0 + 2.2; k.cyl(0.13, 0.11, bl, M.spar, ms.x - bl / 2, by, 0, { seg: 10, rot: [0, 0, Math.PI / 2] });
      const fs = k.cyl(0.3, 0.22, bl * 0.9, M.sail, ms.x - bl / 2 - 0.1, by + 0.3, 0, { seg: 12, rot: [0, 0, Math.PI / 2], cls: 'silhouette' }); fs.scale.set(1, 1, 0.85);
      k.box(bl * 0.85, 0.1, 0.36, M.snow, ms.x - bl / 2, by + 0.6, 0, { r: 0.05 });
      cylBetween(T, k, V(ms.x, y0 + H * 0.55, 0), V(ms.x - bl * 0.6, y0 + H * 0.55 + 2.6, 0), 0.1, M.spar, root, { r2: 0.08 }); }
    if (ms.nest) { const ny = y0 + H * 0.8; k.cyl(0.55, 0.5, 1.1, M.wood, ms.x, ny, 0.25, { seg: 16 }); k.cyl(0.58, 0.58, 0.08, M.iron, ms.x, ny + 0.5, 0.25, { seg: 16 }); k.cyl(0.56, 0.56, 0.1, M.snow, ms.x, ny + 0.6, 0.25, { seg: 16 }); }
    // shrouds: three a side from the top to the rail abreast the mast
    for (const sd of [1, -1]) for (const dx of [-1.2, 0, 1.2]) { const xb = ms.x + dx - 0.6; cylBetween(T, k, V(ms.x, y0 + H * 0.62, sd * 0.3), V(xb, top(xb), sd * (half(xb, top(xb)) + 0.05)), 0.035, M.rope, root, { seg: 5, ink: 'none' }); } }
  // bowsprit and stays
  const bsTip = V(L / 2 + 7.5, top(L / 2) + 2.4, 0); cylBetween(T, k, V(L / 2 - 3, top(L / 2 - 3) - 0.1, 0), bsTip, 0.24, M.spar, root, { r2: 0.12, seg: 12 });
  cylBetween(T, k, tops[0].clone().add(V(0, 7, 0)), bsTip, 0.035, M.rope, root, { seg: 5, ink: 'none' }); cylBetween(T, k, tops[0], V(L / 2 + 2.5, top(L / 2) + 0.9, 0), 0.035, M.rope, root, { seg: 5, ink: 'none' });
  cylBetween(T, k, tops[1].clone().add(V(0, 6, 0)), tops[0].clone().add(V(0, 4, 0)), 0.035, M.rope, root, { seg: 5, ink: 'none' }); cylBetween(T, k, tops[2].clone().add(V(0, 4, 0)), tops[1], 0.035, M.rope, root, { seg: 5, ink: 'none' });
  // a lantern at the bow and the stern
  const lamps = [];
  for (const x of [L / 2 - 2.6, -L / 2 + 3]) { const y = top(x) + 0.25; k.box(0.3, 0.42, 0.3, M.lamp, x, y, 0, { r: 0.04, keep: true }); const pl = new T.PointLight('#ffc070', 0, 14, 1.6); pl.position.set(x, y + 0.1, 0); pl.userData.k = 6; root.add(pl); lamps.push(pl); }
  mergeStatic(T, root);
  // the windmill (kept: it turns): a lattice tower-pole forward of the mainmast, four cloth-and-slat sails
  const wm = new T.Group(); wm.position.set(4.6, deckY(4.6), -1.6); root.add(wm); const kw = makeKit(T, wm);
  kw.cyl(0.14, 0.2, 9.5, M.spar, 0, 4.75, 0, { seg: 10 }); kw.box(0.5, 0.5, 0.9, M.woodD, 0, 9.5, 0.2, { r: 0.04 });
  const hub = new T.Group(); hub.position.set(0, 9.5, 0.75); wm.add(hub); const kh = makeKit(T, hub); kh.cyl(0.16, 0.16, 0.3, M.iron, 0, 0, 0, { seg: 12, rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 4; i++) { const a = new T.Group(); a.rotation.z = i * Math.PI / 2; hub.add(a); const ka = makeKit(T, a); ka.box(0.12, 3.4, 0.1, M.spar, 0, 1.8, 0); ka.box(0.75, 2.7, 0.04, M.sail, 0.42, 2.0, 0.02, { cls: 'silhouette' });
    for (let j = 0; j < 5; j++) ka.box(0.85, 0.06, 0.07, M.woodD, 0.4, 0.8 + j * 0.6, 0.05); }
  keepAll(wm);
  root.userData = { kind: 'fram', L, B: Bm, deckY, top, half, lamps, hub, update: (t, sp = 1) => { hub.rotation.z = -t * 1.1 * sp; } };
  return root;
}

// ---------------------------------------------------------------- modern icebreaker ---------------------------------
export function icebreaker(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'icebreaker'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const L = 64, Bm = 7.6, DECK = 6.4, KEEL = -8;
  const sheer = (x) => { const k2 = x / (L / 2); return k2 > 0.3 ? 2.2 * sstep(0.3, 0.75, k2) : 0; };
  const deckY = (x) => DECK + sheer(x), top = (x) => deckY(x) + 1.1;
  const beam = (x) => { const k2 = x / (L / 2); if (k2 > 0) return Bm * Math.pow(Math.max(0, 1 - Math.pow(k2, 2.4)), 0.55); return Bm * (0.86 + 0.14 * Math.pow(Math.max(0, 1 - Math.pow(-k2, 6)), 0.5)); };
  const bot = (x) => { const k2 = x / (L / 2); let b = KEEL; if (k2 > 0.55) b = lerp(KEEL, top(x) - 0.2, Math.pow(sstep(0.55, 1, k2), 1.15)); return b; };   // raked icebreaker bow: the stem slopes up
  const half = (x, y) => { const B = beam(x); const v = clamp((y - bot(x)) / Math.max(0.3, top(x) - bot(x))); const fl = x > L * 0.3 ? 0.55 + 0.45 * Math.pow(v, 0.7) : 0.9 + 0.1 * Math.sqrt(v); return Math.max(0.03, B * fl); };
  const X0 = -L / 2, X1 = L / 2 - 0.05;
  root.add(loftHull(T, { x0: X0, x1: X1, bot, top, half, mat: M.red, nx: 90, ny: 20, tile: 6 }));
  // transom
  { const sh = new T.Shape(), hw = half(X0, top(X0)), hb = half(X0, KEEL); sh.moveTo(-hb, KEEL); sh.lineTo(hb, KEEL); sh.lineTo(hw, top(X0)); sh.lineTo(-hw, top(X0)); sh.closePath();
    const m = k.mesh(new T.ShapeGeometry(sh), M.red, X0, 0, 0, { rot: [0, -Math.PI / 2, 0], ink: 'none' }); m.material = M.red; }
  root.add(deckStrip(T, { x0: X0 + 0.1, x1: X1 - 0.6, y: deckY, w: (x) => half(x, deckY(x)) - 0.25, mat: M.grey, nx: 60, tile: 4 }));
  // white sheer band and rail
  for (const sd of [1, -1]) { const pts = []; for (let i = 0; i <= 50; i++) { const x = lerp(X0 + 0.2, X1 - 0.8, i / 50); pts.push([x, top(x) + 0.02, sd * (half(x, top(x)) - 0.03)]); } k.tube(pts, 0.1, M.white, { segs: 100, radial: 6, ink: 'none' }); }
  // superstructure forward of amidships: four white decks stepping in, window rows, the bridge with wings
  const SX = 6, s0 = deckY(SX);
  const lev = [[22, 13.2, 2.8], [19, 12.0, 2.6], [15, 10.6, 2.6], [10, 15.6, 2.6]];
  let y = s0; lev.forEach(([len, wid, hh], i) => { const xc = SX + (i === 3 ? 4 : 1.5 - i * 0.5); k.box(len, hh, wid, i === 3 ? M.winL : M.winL, xc, y + hh / 2, 0, { r: 0.1, uv: [4, hh / 0.98] }); k.box(len + 0.3, 0.18, wid + 0.3, M.white, xc, y + hh + 0.09, 0, { r: 0.04 }); y += hh + 0.18; });
  const bridgeY = y; k.box(9.5, 1.6, 8.0, M.steelW, SX + 4, bridgeY + 0.8, 0, { r: 0.1, uv: 3 });
  // radar mast on the bridge, two radomes, radar bars (kept: they turn)
  k.box(1.2, 8, 1.2, M.white, SX + 3, bridgeY + 1.6 + 4, 0, { r: 0.08 }); k.box(3.6, 0.2, 2.2, M.white, SX + 3, bridgeY + 6.8, 0, { r: 0.04 });
  k.sph(0.95, M.white, SX + 1.4, bridgeY + 2.3, 2.6); k.sph(0.95, M.white, SX + 1.4, bridgeY + 2.3, -2.6);
  const radar = new T.Group(); radar.position.set(SX + 3, bridgeY + 7.6, 0); root.add(radar); makeKit(T, radar).box(0.3, 0.22, 4.6, M.black, 0, 0, 0, { r: 0.05 }); keepAll(radar);
  // funnel aft of the superstructure: red with a white band and a black top
  { const fx = -6.5, fy = deckY(fx); k.box(4.8, 9.5, 3.4, M.redP, fx, fy + 4.75, 0, { r: 0.6 }); k.box(4.9, 1.2, 3.5, M.white, fx, fy + 6.8, 0, { r: 0.6 }); k.box(4.9, 1.0, 3.5, M.black, fx, fy + 9.3, 0, { r: 0.5 }); }
  // aft working deck: two yellow A-frame / jib cranes, lab containers, a winch
  for (const [cx, cz] of [[-14, 4.2], [-21, -4]]) { const cy = deckY(cx); k.cyl(0.55, 0.65, 5, M.yellow, cx, cy + 2.5, cz, { seg: 14 }); k.box(1.6, 1.2, 1.6, M.yellow, cx, cy + 5.4, cz, { r: 0.12 });
    cylBetween(T, k, V(cx, cy + 5.8, cz), V(cx - 7, cy + 10.5, cz * 0.4), 0.32, M.yellow, root, { r2: 0.22, seg: 10, ink: 'box' }); cylBetween(T, k, V(cx - 7, cy + 10.5, cz * 0.4), V(cx - 7, cy + 7, cz * 0.4), 0.03, M.rope, root, { seg: 4, ink: 'none' }); }
  { const ax = -28, ay = deckY(ax); for (const sd of [1, -1]) cylBetween(T, k, V(ax + 2, ay, sd * 4.5), V(ax - 1.5, ay + 7.5, sd * 3.6), 0.35, M.yellow, root, { seg: 10, ink: 'box' }); k.box(1.0, 0.8, 8.2, M.yellow, ax - 1.5, ay + 7.6, 0, { r: 0.1 }); }
  [[-17, -1.2, M.blue], [-23.5, 1.4, M.orange], [-17, 3.8, M.green], [-10.5, -4.6, M.blue]].forEach(([x, z, m]) => { k.box(6, 2.6, 2.4, m, x, deckY(x) + 1.3, z, { r: 0.08 }); k.box(6.1, 0.12, 2.5, M.snow, x, deckY(x) + 2.66, z, { r: 0.05 }); });
  // lifeboats on davits each side of the superstructure
  for (const sd of [1, -1]) { const lb = k.group(SX + 1, s0 + 4.4, sd * 7.4); const b = k.sph(1, M.orange, 0, 0, 0, { p: lb, seg: 18, seg2: 10 }); b.scale.set(3.4, 0.9, 1.15); k.box(4.6, 0.55, 1.6, M.white, 0, 0.55, 0, { p: lb, r: 0.25 }); }
  // bow: a yellow foremast with floodlights, anchors, snow on the foredeck
  k.box(0.6, 7, 0.6, M.yellow, 24, deckY(24) + 3.5, 0, { r: 0.05 }); k.box(0.4, 0.4, 3.0, M.yellow, 24, deckY(24) + 6.4, 0);
  for (const sd of [1, -1]) k.box(0.9, 0.7, 0.4, M.iron, 26, top(26) - 1.4, sd * (half(26, top(26) - 1.4) + 0.05), { r: 0.1 });
  for (let i = 0; i < 8; i++) { const x = -26 + i * 7.2; for (const sd of [1, -1]) { const s = k.sph(1, M.snow, x, deckY(x) + 0.02, sd * (half(x, deckY(x)) - 1.2), { seg: 12, seg2: 8 }); s.scale.set(2.2, 0.32, 0.9); } }
  mergeStatic(T, root);
  // floodlights (kept): lamps on the mast tops and bridge wings with point lights for night
  const lamps = [], heads = [];
  for (const [x, yy, z] of [[24, deckY(24) + 6.4, 1.3], [24, deckY(24) + 6.4, -1.3], [SX + 3, bridgeY + 6.8, 1.6], [SX + 3, bridgeY + 6.8, -1.6], [SX + 8.6, bridgeY + 1.4, 4.0], [SX + 8.6, bridgeY + 1.4, -4.0], [-28, deckY(-28) + 8.2, 3.5], [-28, deckY(-28) + 8.2, -3.5]]) {
    const hd = new T.Mesh(new T.BoxGeometry(0.6, 0.45, 0.45), M.lamp.clone()); hd.position.set(x, yy, z); hd.userData.keep = true; root.add(hd); heads.push(hd);
    const pl = new T.PointLight('#ffd49a', 0, 70, 1.2); pl.position.set(x + 1.2, yy - 0.4, z * 1.6); pl.userData.k = 60; root.add(pl); lamps.push(pl); }
  root.userData = { kind: 'icebreaker', L, deckY, top, half, lamps, radar,
    night: (kk) => { heads.forEach(h => { h.material.emissiveIntensity = 0.4 + 2.4 * kk; }); M.winL.emissiveIntensity = 0.9 * kk; },
    update: (t) => { radar.rotation.y = t * 1.6; } };
  return root;
}

// ---------------------------------------------------------------- ice + ship sets -----------------------------------
// angular pack-ice slabs heaped in a ridge: list of [x, z, size, tilt, yaw]
function iceRubble(T, k, M, list, p) { for (const [x, z, s, tl, yw] of list) { const g = k.group(x, 0, z, yw, p); const m = k.box(s * 1.6, s * 0.45, s, M.ice, 0, s * 0.12, 0, { p: g, r: 0.05, rot: [tl, 0, tl * 0.6] });
    k.box(s * 1.62, s * 0.08, s * 1.02, M.snow, 0, s * 0.12 + s * 0.24, 0, { p: g, r: 0.03, rot: [tl, 0, tl * 0.6] }); } }
function ridgeList(r, x0, z0, x1, z1, n, s0 = 0.8, s1 = 2.2) { const L = []; for (let i = 0; i < n; i++) { const u = i / (n - 1); L.push([lerp(x0, x1, u) + (r() - 0.5) * 1.6, lerp(z0, z1, u) + (r() - 0.5) * 1.6, s0 + r() * (s1 - s0), (r() - 0.5) * 0.9, r() * TAU]); } return L; }
function tent(T, k, M, p, x, z, ry, mat) { const g = k.group(x, 0, z, ry, p); const sh = new T.Shape(); sh.moveTo(-1.2, 0); sh.lineTo(0, 1.6); sh.lineTo(1.2, 0); sh.closePath(); k.ext(sh, 2.6, mat, 0, 0, 0, { p: g, bevel: 0.03 });
  k.cyl(0.04, 0.04, 2.0, M.woodD, 0, 1.0, 1.35, { p: g, seg: 6 }); k.box(2.7, 0.18, 0.5, M.snow, 0, 0.09, 1.5, { p: g, r: 0.08 }); return g; }
function flagPole(T, k, M, p, x, z, h, color) { k.cyl(0.05, 0.05, h, M.orange, x, h / 2, z, { p, seg: 6 }); const f = k.box(0.9, 0.55, 0.03, new T.MeshStandardMaterial({ color, roughness: 0.8, side: T.DoubleSide }), x + 0.47, h - 0.3, z, { p, r: 0.01, keep: true }); return f; }
export function iceShipSet(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'iceShipSet'; const k = makeKit(T, root), r = K.rng(o.seed ?? 12), V = (x, y, z) => new T.Vector3(x, y, z);
  const F = POL.iceField(T, { mountains: false, markers: false, seed: 5 }); root.add(F);
  const ship = icebreaker(T, {}); ship.position.set(0, -0.6, -22); ship.rotation.y = 0.5; root.add(ship);
  // ice heaped round the hull and a pressure ridge across the floe
  const rub = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = Math.cos(a) * (34 + r() * 3), z = Math.sin(a) * (9.5 + r() * 2); rub.push([x, z, 0.8 + r() * 1.6, (r() - 0.5) * 0.9, r() * TAU]); }
  const rg = k.group(0, 0, -22, 0.5); iceRubble(T, k, M, rub, rg);
  iceRubble(T, k, M, ridgeList(r, -40, 30, 50, 46, 26, 1.0, 2.6), root);
  // the camp: tents, an instrument hut, flags, a sledge, a cable line
  tent(T, k, M, root, -9, 10, 0.4, M.tentO); tent(T, k, M, root, -14, 5, -0.3, M.tentO); tent(T, k, M, root, 11, 8, 0.9, M.tentO);
  { const g = k.group(14, 0, -2, -0.4); k.box(3.2, 2.4, 2.4, M.green, 0, 1.2, 0, { p: g, r: 0.06 }); k.box(3.4, 0.2, 2.6, M.snow, 0, 2.5, 0, { p: g, r: 0.08 }); k.cyl(0.05, 0.05, 6, M.grey, 1.2, 4.4, 0, { p: g, seg: 6 }); k.box(0.9, 0.1, 0.1, M.grey, 1.2, 7.2, 0, { p: g }); }
  const flags = [flagPole(T, k, M, root, -4, 14, 2.4, '#e8322a'), flagPole(T, k, M, root, 6, 16, 2.4, '#ffd23a'), flagPole(T, k, M, root, 18, 4, 2.4, '#e8322a')];
  { const g = k.group(-5, 0, 4, 0.3); k.box(2.6, 0.12, 0.8, M.wood, 0, 0.32, 0, { p: g }); for (const sd of [1, -1]) k.box(2.9, 0.08, 0.08, M.woodD, 0, 0.06, sd * 0.36, { p: g }); k.box(1.4, 0.5, 0.6, M.blue, 0.2, 0.63, 0, { p: g, r: 0.05 }); }
  { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([lerp(-6, 13, u), 0.06 + 0.02 * Math.sin(u * 9), lerp(-12, -2, u) + 1.5 * Math.sin(u * 4)]); } k.tube(pts, 0.04, M.black, { segs: 60 }); }
  mergeStatic(T, root);
  const sky = o.night ? nightSky(T, { r: 1400, u0: 0.1 }) : null; if (sky) root.add(sky);
  const skip = sky ? [sky] : [];
  if (o.night) ship.userData.night(1);
  root.userData = { kind: 'iceShipSet', ship, skipTone: skip, noClouds: !!o.night, fog: o.night ? NIGHT.env.fog : ['#d4e2f0', 120, 2600],
    ...(o.night ? { indoor: true, light: NIGHT, sunDir: V(-0.45, 0.6, 0.55).normalize(), lamps: ship.userData.lamps } : {}),
    marks: { ship: V(0, 0, -22), you: V(0, 0, 9), guard: V(1.6, 0, 9.6), bow: ship.localToWorld(V(30, 0, 0)), camp: V(0, 0, 8) },
    cams: { wide: { p: V(8, 3.0, 30), l: V(-2, 6, -14) }, crane: { p: V(4, 26, 46), l: V(0, 6, -18) } },
    update: (t) => { ship.userData.update(t); if (sky) sky.userData.update(t); flags.forEach((f, i) => { f.rotation.y = 0.25 * Math.sin(t * 3.1 + i); f.scale.x = 0.9 + 0.1 * Math.sin(t * 5 + i); }); } };
  return root;
}

// ---------------------------------------------------------------- 1893: the Fram in the pack -------------------------
export function framSet(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'framSet'; const k = makeKit(T, root), r = K.rng(o.seed ?? 18), V = (x, y, z) => new T.Vector3(x, y, z);
  const F = POL.iceField(T, { mountains: false, markers: false, seed: 9 }); root.add(F);
  const SHIP = V(0, -0.5, -14), RY = 0.42;
  const pivot = new T.Group(); pivot.position.copy(SHIP); pivot.rotation.y = RY; root.add(pivot);
  const ship = framShip(T, {}); pivot.add(ship);
  // ice slabs shoved against both sides of the hull (kept: they move when the ice squeezes)
  const clr = o.clear || [], slabs = []; for (const sd of [1, -1]) for (let i = 0; i < 9; i++) { const x = -13 + i * 3.2 + (r() - 0.5), s = 1.3 + r() * 1.3; if (sd > 0 && clr.length && x + s * 0.85 > clr[0] && x - s * 0.85 < clr[1]) continue; const g = new T.Group(); pivot.add(g); const kg = makeKit(T, g);
    kg.box(s * 1.7, s * 0.5, s * 1.1, M.ice, 0, 0, 0, { r: 0.06 }); kg.box(s * 1.72, s * 0.1, s * 1.12, M.snow, 0, s * 0.28, 0, { r: 0.04 }); keepAll(g);
    const z0 = sd * (ship.userData.half(x, 0) + s * 0.7 + 0.2); g.userData = { x, sd, s, z0, tl: (r() - 0.5) * 0.3, yw: (r() - 0.5) * 0.6 }; slabs.push(g); }
  // rubble ridge further out and a pressure ridge across the floe
  const rub = []; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; rub.push([Math.cos(a) * (21 + r() * 3), Math.sin(a) * (9.5 + r() * 2.5), 0.7 + r() * 1.5, (r() - 0.5) * 0.9, r() * TAU]); }
  iceRubble(T, k, M, rub, k.group(SHIP.x, 0, SHIP.z, RY));
  iceRubble(T, k, M, ridgeList(r, -38, 26, 40, 40, 22, 1.0, 2.4), root);
  // a canvas tent, a sledge with crates, the Norwegian flag on a pole, a few ski poles
  tent(T, k, M, root, -10, 6, 0.5, M.canvas);
  { const g = k.group(13, 0, -0.5, -0.5); for (const sd of [1, -1]) { k.box(3.2, 0.08, 0.08, M.woodD, 0, 0.06, sd * 0.45, { p: g }); k.box(0.08, 0.3, 0.08, M.woodD, 1.6, 0.2, sd * 0.45, { p: g }); } k.box(2.8, 0.1, 1.0, M.wood, 0, 0.36, 0, { p: g });
    k.box(1.0, 0.6, 0.8, M.wood, -0.6, 0.71, 0, { p: g, r: 0.03 }); k.box(0.8, 0.5, 0.7, M.woodD, 0.5, 0.66, 0, { p: g, r: 0.03 }); k.box(1.0, 0.08, 0.8, M.snow, -0.6, 1.04, 0, { p: g, r: 0.03 }); }
  for (const [x, z] of [[4, 8], [4.4, 8.2]]) k.cyl(0.03, 0.03, 1.7, M.woodD, x, 0.85, z, { seg: 5 });
  mergeStatic(T, root);
  const flagT = canvasTex(T, 256, 180, (x, w, h) => { x.fillStyle = '#c8202c'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(70, 0, 56, h); x.fillRect(0, 62, w, 56); x.fillStyle = '#1f3f8a'; x.fillRect(84, 0, 28, h); x.fillRect(0, 76, w, 28); });
  const fp = new T.Group(); fp.position.set(-4.5, 0, 9); root.add(fp); const kf = makeKit(T, fp); kf.cyl(0.05, 0.05, 3.2, M.woodD, 0, 1.6, 0, { seg: 6 });
  const flag = new T.Mesh(new T.PlaneGeometry(1.3, 0.92, 12, 4), new T.MeshStandardMaterial({ map: flagT, roughness: 0.85, side: T.DoubleSide })); flag.position.set(0.68, 2.7, 0); fp.add(flag); keepAll(fp);
  const fpos = flag.geometry.attributes.position, fbase = fpos.array.slice();
  const lift = { k: 0 };
  root.userData = { kind: 'framSet', ship, pivot, slabs, skipTone: [], fog: ['#e8c8b0', 90, 1600], lamps: ship.userData.lamps,
    stand: (xl, d, y = 1.6) => { const h = pivot.localToWorld(V(xl, y + 0.5, ship.userData.half(xl, y + 0.5))), n = V(Math.sin(RY), 0, Math.cos(RY)); return { hull: h, n, p: h.clone().addScaledVector(n, d).setY(0) }; },
    marks: { ship: SHIP.clone(), nansen: V(5.2, 0, 2.2), hull: pivot.localToWorld(V(6, 1.5, ship.userData.half(6, 1.5))), bow: pivot.localToWorld(V(17, 2.5, 0)), you: V(3.4, 0, 2.6) },
    cams: { wide: { p: V(16, 3.5, 22), l: V(-1, 6, -12) }, ms: { p: V(6.5, 1.7, 7.5), l: V(5, 1.5, 2.2) } },
    update: (t, s, oo = {}) => { ship.userData.update(t);
      const L = clamp(oo.lift ?? 0), press = sstep(0, 0.35, L), up = sstep(0.3, 1, L);
      ship.position.y = up * 2.0; ship.rotation.x = 0.05 * up * Math.sin(1.3) + 0.012 * Math.sin(t * 1.7) * up; ship.rotation.z = -0.03 * up;
      slabs.forEach((g, i) => { const d = g.userData, half0 = ship.userData.half(d.x, 0) + d.s * 0.7;
        const z = d.sd * lerp(half0 + 0.25, half0 - 0.35 - 0.9 * up, press); g.position.set(d.x, -0.15 + 0.06 * Math.sin(t * 2 + i) * press * (1 - up) - 0.55 * up, z);
        g.rotation.set(d.tl + d.sd * 0.42 * up, d.yw, d.sd * 0.05 * press); });
      for (let i = 0; i < fpos.count; i++) { const x = fbase[i * 3], y = fbase[i * 3 + 1], a = (x + 0.65) / 1.3; fpos.setZ(i, a * 0.12 * Math.sin(t * 6 - x * 4) + a * 0.04 * Math.sin(t * 9 + y * 3)); } fpos.needsUpdate = true; flag.geometry.computeVertexNormals(); } };
  root.userData.update(0, null, {});
  return root;
}

// ---------------------------------------------------------------- hull cross-section --------------------------------
export function hullSection(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'hullSection'; const k = makeKit(T, root), r = K.rng(o.seed ?? 21), V = (x, y, z) => new T.Vector3(x, y, z);
  const HW = 3.9, KEEL = -3.4, TOP = 2.6, TH = 0.42, ZF = 1.2, DEP = 5;
  // outer bowl profile (x, y) from the port gunwale down round the bottom to the starboard gunwale
  const prof = (n) => { const p = []; for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI; const c = Math.cos(a), s = Math.sin(a); const y = s < 0 ? -Math.pow(-s, 0.85) * -KEEL : 0; p.push([HW * c * (1 - 0.06 * clamp(-y / 3)), y]); } return p; };
  const outer = prof(40); const hullG = new T.Group(); root.add(hullG); const kh = makeKit(T, hullG);
  { const sh = new T.Shape(); sh.moveTo(-HW * 0.96, TOP); outer.forEach(([x, y]) => sh.lineTo(x, y)); sh.lineTo(HW * 0.96, TOP); sh.lineTo(HW * 0.96 - TH, TOP);
    for (let i = outer.length - 1; i >= 0; i--) { const [x, y] = outer[i], n = Math.hypot(x / HW, y / (-KEEL)) || 1; sh.lineTo(x * (1 - TH / HW), y + TH * 0.95 * (y < 0 ? 1 : 0)); } sh.lineTo(-HW * 0.96 + TH, TOP); sh.closePath();
    const geo = new T.ExtrudeGeometry(sh, { depth: DEP, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 1, curveSegments: 4 }); geo.translate(0, 0, ZF - DEP);
    const m = kh.mesh(geo, [M.cut, M.hullBlack], 0, 0, 0, { ink: 'none' }); m.material = [M.cut, M.hullBlack]; }
  // frames (ribs) on the cut face, a deck beam and deck, cargo in the hold, a cream rail
  for (let i = 1; i < 6; i++) { const a = Math.PI + i / 6 * Math.PI, x = HW * 0.78 * Math.cos(a), y = Math.sin(a) * -KEEL * 0.8; kh.box(0.26, 0.26, 0.06, M.woodD, x, y, ZF + 0.02, { r: 0.02 }); }
  kh.box(HW * 2 - 0.9, 0.3, DEP - 0.2, M.deck, 0, 1.6, ZF - DEP / 2, { r: 0.03, uv: 2 }); kh.box(HW * 2 - 0.9, 0.34, 0.06, M.cut, 0, 1.6, ZF + 0.02, { r: 0.02 });
  kh.box(6.2, 0.16, DEP - 0.3, M.deck, 0, -1.12, ZF - DEP / 2, { r: 0.02, uv: 2 });
  const hoopM = new T.MeshStandardMaterial({ color: '#3a3036', roughness: 0.5 });
  for (const [x, z] of [[-2.25, -0.9], [-1.45, -1.5], [1.5, -1.0], [2.3, -1.6]]) { kh.cyl(0.36, 0.36, 0.92, M.wood, x, -0.58, ZF + z, { seg: 16 }); kh.cyl(0.42, 0.42, 0.5, M.woodD, x, -0.58, ZF + z, { seg: 16 });
    for (const y of [-0.92, -0.24]) kh.cyl(0.4, 0.4, 0.06, hoopM, x, y, ZF + z, { seg: 16 }); }
  for (const [x, y, z, sx, ry] of [[-0.45, -0.72, -0.8, 1, 0.3], [0.45, -0.72, -1.2, 1.1, -0.4], [0.0, -0.22, -1.0, 0.9, 0.1], [-2.0, 0.08, -1.1, 0.8, 0.6]]) {
    const sk = kh.mesh(new T.SphereGeometry(0.42, 16, 12), M.canvas, x, y, ZF + z, { s: [sx * 1.05, 0.62, 0.78], rot: [0, ry, 0.06] }); sk.material = M.canvas;
    kh.cyl(0.07, 0.12, 0.16, M.canvas, x + 0.28 * sx, y + 0.12, ZF + z, { seg: 8, rot: [0, 0, -0.9] }); }
  for (const sd of [1, -1]) kh.box(0.22, 0.16, DEP, M.cream, sd * (HW * 0.96 - TH / 2), TOP + 0.08, ZF - DEP / 2, { r: 0.04 });
  kh.cyl(0.2, 0.16, 8, M.spar, 0, TOP + 4, ZF - 2.5, { seg: 12 });
  // glow outline round the bottom (a yellow tube on the cut face)
  const glowM = new T.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const gl = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(outer.slice(4, -4).map(([x, y]) => V(x * 1.03, y - 0.06, ZF + 0.12))), 80, 0.11, 8), glowM); gl.userData.inkClass = 'hidden'; gl.userData.noDepth = true; hullG.add(gl);
  keepAll(hullG);
  // the sea: a cut-open block of water, the front face a deep blue gradient with bubbles
  const seaT = canvasTex(T, 512, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3aa0e8'); g.addColorStop(0.5, '#1f6cc8'); g.addColorStop(1, '#123e8a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(255,255,255,${0.2 + r() * 0.3})`; x.lineWidth = 3; x.beginPath(); x.arc(r() * w, r() * h, 3 + r() * 9, 0, TAU); x.stroke(); }
    for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 10; x.beginPath(); const y = r() * h; x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y - 20, w * 0.6, y + 20, w, y); x.stroke(); } });
  const seaFront = new T.Mesh(new T.PlaneGeometry(40, 24), new T.MeshStandardMaterial({ map: seaT, roughness: 0.3, emissive: '#1a4aa0', emissiveIntensity: 0.25 })); seaFront.position.set(0, -12.2, ZF - 0.3); root.add(seaFront); seaFront.userData.keep = true;
  const seaTop = new T.Mesh(new T.PlaneGeometry(40, 60), new T.MeshStandardMaterial({ color: '#2a7ad8', roughness: 0.25 })); seaTop.rotation.x = -Math.PI / 2; seaTop.position.set(0, -0.25, ZF - 30.3); root.add(seaTop); seaTop.userData.keep = true;
  // ice slabs either side: thick, layered cut faces, snow on top; jagged inner ends (kept: they move)
  const iceT = canvasTex(T, 512, 256, (x, w, h) => { let v = 0, i = 0; while (v < h) { const bh = 20 + r() * 40; x.fillStyle = ['#eaf7ff', '#9ed6ff', '#62b4f4', '#c6e8ff', '#3f98e8'][i++ % 5]; x.fillRect(0, v, w, bh); v += bh; }
    for (let k2 = 0; k2 < 14; k2++) { x.strokeStyle = 'rgba(30,90,180,.55)'; x.lineWidth = 4; x.beginPath(); let u = r() * w, q = 0; x.moveTo(u, q); while (q < h) { u += (r() - 0.5) * 20; q += 12 + r() * 20; x.lineTo(u, q); } x.stroke(); } });
  const iceFace = new T.MeshStandardMaterial({ map: iceT, color: '#9ccfff', roughness: 0.4 });
  const slabs = [1, -1].map((sd) => { const g = new T.Group(); root.add(g); const kg = makeKit(T, g); const W = 14, Hs = 3.0;
    const shp = new T.Shape(); shp.moveTo(0, -Hs * 0.7); shp.lineTo(sd * W, -Hs * 0.7); shp.lineTo(sd * W, Hs * 0.3); shp.lineTo(sd * 0.25, Hs * 0.3); shp.lineTo(sd * 0.0, Hs * 0.05); shp.lineTo(sd * 0.3, -Hs * 0.25); shp.lineTo(sd * -0.05, -Hs * 0.5); shp.closePath();
    const geo = new T.ExtrudeGeometry(shp, { depth: 30, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1 }); geo.translate(0, 0, ZF - 30);
    const m = kg.mesh(geo, [iceFace, M.iceB], 0, 0, 0, {}); m.material = [iceFace, M.iceB];
    kg.box(W - 0.4, 0.22, 30, M.snow, sd * (W / 2 + 0.25), Hs * 0.3 + 0.1, ZF - 15, { r: 0.1 });
    for (let i = 0; i < 5; i++) { const b = kg.box(0.7 + r() * 0.6, 0.5, 0.8, M.ice, sd * (1.5 + r() * 6), Hs * 0.3 + 0.3, ZF - 1 - r() * 6, { r: 0.05, rot: [r() * 0.5, r(), r() * 0.4] }); }
    keepAll(g); g.userData.sd = sd; return g; });
  // the water line: dashed white line fixed at sea level across the cut, a WATER LINE tag; a red painted band on the hull
  { const wl = new T.Group(); root.add(wl); const wm = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); for (let x = -19; x < 19; x += 1.1) { const d = new T.Mesh(new T.BoxGeometry(0.7, 0.1, 0.02), wm); d.position.set(x, -0.25, ZF + 0.42); wl.add(d); }
    const tag = spriteOf(T, canvasTex(T, 512, 128, (x, w, h) => { x.font = '800 70px Poppins, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineWidth = 16; x.strokeStyle = '#ffffff'; x.strokeText('WATER LINE', 12, h / 2); x.fillStyle = '#17121c'; x.fillText('WATER LINE', 12, h / 2); }), 0.6, 4);
    tag.position.set(5.25, -0.66, ZF + 0.45); wl.add(tag); hidden(wl); }
  for (const sd of [1, -1]) { const b = kh.box(0.62, 0.2, 0.05, new T.MeshStandardMaterial({ color: '#d8282a', roughness: 0.6 }), sd * 3.62, -0.25, ZF + 0.03, { r: 0.01, rot: [0, 0, sd * 0.08] }); b.userData.keep = true; }
  // arrows
  const AR = [arrowSprite(T, { color: '#ff3b30', h: 1.7, dir: 'right' }), arrowSprite(T, { color: '#ff3b30', h: 1.7, dir: 'left' }), arrowSprite(T, { color: '#3ad06a', h: 3.0, dir: 'up' })];
  AR.forEach(a => root.add(a));
  { const tx = AR[1].material.map; tx.repeat.set(1, 1); }
  // sky backdrop: far pack ice horizon
  { const fm = new T.Mesh(new T.PlaneGeometry(1600, 600), mats(T).snow); fm.rotation.x = -Math.PI / 2; fm.position.set(0, 0.3, ZF - 30 - 300); fm.receiveShadow = true; root.add(fm);
    iceRubble(T, k, M, ridgeList(r, -40, ZF - 40, 40, ZF - 55, 20, 1.2, 3), root); }
  mergeStatic(T, root);
  const sk = { k: -1 };
  const upd = (t, s, oo = {}) => { const q = clamp(oo.squeeze ?? 0), press = sstep(0, 0.35, q), up = sstep(0.32, 0.95, q), lift = up * 2.5;
    hullG.position.y = lift + 0.03 * Math.sin(t * 2.3) * press * (1 - up); hullG.rotation.z = 0.02 * Math.sin(t * 1.6) * press;
    slabs.forEach((g) => { const sd = g.userData.sd, gap = HW + 1.4; const xin = lerp(gap, HW * 0.97 + 0.05, press) - 1.25 * up; g.position.set(sd * xin, -0.15 - 0.35 * up, 0); g.rotation.z = sd * 0.12 * up; });
    glowM.opacity = clamp(oo.glow ?? 0) * (0.75 + 0.25 * Math.sin(t * 10));
    const a = clamp(oo.arrows ?? 0), ap = 0.35 * Math.sin(t * 9);
    AR[0].visible = AR[1].visible = a > 0.01; AR[2].visible = a > 0.01 && up > 0.05;
    AR[0].position.set(-(HW + 1.95) + press * 0.5 + ap * 0.3, 1.95, ZF + 0.5); AR[1].position.set(HW + 1.95 - press * 0.5 - ap * 0.3, 1.95, ZF + 0.5);
    AR[2].position.set(0, lift - 4.6 + Math.abs(ap) * 0.5, ZF + 0.6);
    AR.forEach((s2, i) => s2.scale.copy(s2.userData.base).multiplyScalar(a * (i === 2 ? up : 1))); };
  upd(0, null, {});
  root.userData = { kind: 'hullSection', hull: hullG, slabs, skipTone: [], fog: ['#cfe0f2', 80, 900],
    marks: { hull: V(0, 0.6, ZF), keel: V(0, KEEL, ZF), left: V(-(HW + 3), 0.5, ZF), right: V(HW + 3, 0.5, ZF), lift: (q) => sstep(0.32, 0.95, q) * 2.5 },
    cams: { front: { p: V(0, 1.2, 22), l: V(0, -0.3, ZF) } }, update: upd };
  return root;
}

// ---------------------------------------------------------------- the Arctic globe -----------------------------------
// projection: polar azimuthal on a sphere; lat/lon -> polar angle th = 90 - lat, azimuth ph = 90 + lon + 40 (degrees) so
// Greenland (lon -40) is at +z (bottom of a top-down portrait frame) and Siberia near -z (top)
const PH = (lon) => (90 + lon + 40) * D2R;
const THMAX = 34;   // texture radius covers th 0..34 deg (lat >= 56; the square's corners reach lat ~42)
const COAST = [[-180, 66], [-168, 66.5], [-163, 69], [-156, 71.3], [-145, 70], [-136, 69.5], [-128, 70], [-118, 69], [-108, 68.5], [-98, 68], [-90, 69], [-82, 67], [-76, 63], [-70, 60], [-64, 56], [-58, 50], [-50, 47], [-30, 40], [-12, 40],
  [-6, 50], [2, 58], [6, 62], [12, 66], [18, 69.6], [26, 71], [34, 70], [41, 67], [44, 68.5], [52, 68.5], [60, 69.5], [68, 72.5], [74, 72.8], [80, 72], [90, 75.5], [100, 77.4], [110, 75.2], [116, 73.5], [126, 73.6], [136, 71.6], [146, 72.5], [156, 71], [166, 69.8], [176, 69.5], [180, 66]];
const coastLat = (lon) => { for (let i = 0; i < COAST.length - 1; i++) { const [a, la] = COAST[i], [b, lb] = COAST[i + 1]; if (lon >= a && lon <= b) { const u = (lon - a) / (b - a); return lerp(la, lb, u * u * (3 - 2 * u)); } } return 66; };
const ISLANDS = {
  greenland: [[59.8, -44], [61, -48], [64, -51.5], [66.5, -53.5], [69, -51], [71, -54], [74, -57], [76, -64], [77.5, -71], [79, -68], [80.5, -64], [81.7, -57], [82.6, -45], [83.4, -35], [82.6, -24], [81.6, -15], [80, -18], [78, -18.5], [76, -19], [74, -20], [72, -22], [70, -23.5], [68.3, -29], [66, -35], [65, -39], [62.8, -41.5], [60.5, -43]],
  ellesmere: [[76.3, -79.5], [77.5, -82], [79, -84], [80.6, -88], [82, -84], [83, -72], [82.4, -63], [81, -65], [79.6, -71], [78.2, -76]],
  baffin: [[62.3, -67], [64, -64], [66.5, -61.5], [69, -66], [70.5, -68], [72.6, -77], [73.6, -84], [72, -89], [69.5, -82], [67.4, -80], [65, -84], [63.5, -78], [62.6, -72]],
  victoria: [[69.2, -101], [70.5, -100], [72.8, -105], [73.2, -110], [72.4, -117], [70.6, -118.5], [69, -114], [68.5, -108]],
  banks: [[71.4, -120], [72.8, -118], [74.4, -121], [74.2, -126], [72.2, -126], [71.1, -124]],
  devon: [[74.6, -80], [75.6, -82], [76.4, -88], [75.4, -92], [74.4, -91], [74.3, -84]],
  parry: [[75, -97], [76.6, -98], [77.5, -106], [76.4, -112], [75.2, -110], [74.8, -102]],
  svalbard: [[76.6, 16], [77.8, 13.5], [79.4, 10.6], [80.1, 16], [80.4, 23], [79.4, 27], [78.2, 22], [77.2, 22]],
  nzemlya: [[70.6, 57], [72, 52.3], [74, 55], [75.6, 58], [76.8, 64], [77, 68.5], [76, 66], [74.5, 60], [73, 57.5], [71.4, 58]],
  fjl: [[80, 47], [81, 44.5], [81.8, 52], [81.4, 62], [80.4, 63], [80, 55]],
  severnaya: [[78.2, 100], [79.5, 98], [80.7, 96], [81.2, 98], [80.6, 104.5], [79.2, 105.5], [78.4, 104]],
  newsib: [[73.8, 138], [74.9, 137], [76.1, 140], [75.6, 147], [75, 152], [74.4, 149], [74.3, 142]],
  wrangel: [[70.8, -179.5], [71.5, -180], [71.6, -177], [71.1, -175.6], [70.9, -177.5]],
  iceland: [[63.4, -20], [64, -24], [65.6, -24.2], [66.5, -21], [66.4, -16], [65.2, -13.5], [64.2, -15]],
  gb: [[50, -5], [52, -4.5], [54, -3.2], [55.5, -6], [58.6, -5], [58.4, -3], [57, -2], [55, -1.5], [53, 0.6], [51, 1.4]],
};
// MOSAiC (2019-20) and the Fram (1893-96) drift routes, lat / lon waypoints
const MOSAIC = [[85.1, 133.9], [85.6, 125], [86.3, 118], [86.9, 113], [87.7, 106], [88.4, 99], [88.6, 85], [88.1, 62], [87.2, 42], [86.2, 30], [84.9, 20], [83.4, 13], [81.9, 7], [80.5, 3], [79.2, -1]];
const FRAM = [[78.8, 133.5], [79.6, 131], [80.8, 127], [82.3, 118], [83.6, 108], [84.6, 97], [85.6, 80], [85.9, 70], [85.3, 55], [84.6, 40], [83.6, 28], [82.6, 18], [81.2, 13], [80, 11]];
const TPD = [[76.5, 132], [80, 128], [84, 118], [87.5, 95], [88.5, 40], [86, 12], [82.5, 3], [79, -2], [75.5, -6]];
export function arcticGlobe(T, o = {}) {
  const root = new T.Group(); root.name = 'arcticGlobe'; const R = o.R ?? 16, V = (x, y, z) => new T.Vector3(x, y, z), rr = K.rng(o.seed ?? 33);
  const TS = 2048, CX = TS / 2, RP = 1000;   // canvas size, centre, radius in px for THMAX
  const toC = (lat, lon) => { const p = (90 - lat) / THMAX * RP, a = PH(lon); return [CX + p * Math.cos(a), CX + p * Math.sin(a)]; };
  const at = (lat, lon, h = 0) => { const th = (90 - lat) * D2R, a = PH(lon), Rh = R + h; return V(Rh * Math.sin(th) * Math.cos(a), Rh * Math.cos(th) - R, Rh * Math.sin(th) * Math.sin(a)); };
  const upAt = (lat, lon) => at(lat, lon, 1).sub(at(lat, lon, 0)).normalize();
  // plane coords for smooth route interpolation (th degrees along the azimuth)
  const toP = (lat, lon) => { const p = 90 - lat, a = PH(lon); return [p * Math.cos(a), p * Math.sin(a)]; };
  const fromP = (px, pz, h = 0) => { const p = Math.hypot(px, pz) * D2R, a = Math.atan2(pz, px), Rh = R + h; return V(Rh * Math.sin(p) * Math.cos(a), Rh * Math.cos(p) - R, Rh * Math.sin(p) * Math.sin(a)); };
  const spline = (wps, n, zig = 0) => { const P = wps.map(([la, lo]) => toP(la, lo)), out = [];   // Catmull-Rom through the waypoints, n samples, optional zig-zag (deg)
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * (P.length - 1), j = Math.min(P.length - 2, Math.floor(u)), f = u - j, p0 = P[Math.max(0, j - 1)], p1 = P[j], p2 = P[j + 1], p3 = P[Math.min(P.length - 1, j + 2)];
      const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f); out.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]); }
    if (zig) for (let i = 1; i < out.length - 1; i++) { const a = out[i - 1], b = out[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, s = (i % 2 ? 1 : -1) * zig * (0.6 + 0.4 * hash2(i, 3)); out[i] = [out[i][0] - dz / l * s, out[i][1] + dx / l * s]; }
    return out; };
  // ---- base texture: ocean, shelf, land with relief, ink coasts, graticule, labels
  const landPaths = (x) => { const paths = []; const main = []; for (let lon = -180; lon <= 180; lon += 1.5) { const n = (fbm(lon * 0.09, 3.7) - 0.5) * 2.2; main.push(toC(coastLat(lon) + n, lon)); }
      for (let lon = 180; lon >= -180; lon -= 6) main.push(toC(20, lon)); paths.push(main);
    for (const [name, pts] of Object.entries(ISLANDS)) { const P = []; for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % pts.length]; for (let s = 0; s < 4; s++) { const u = s / 4, la = lerp(a, c, u), lo = lerp(b, d, u), n = (fbm(la * 0.7 + name.length, lo * 0.15) - 0.5) * 0.9; P.push(toC(la + n, lo)); } } paths.push(P); }
    return paths; };
  const trace = (x, P) => { x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); };
  const base = K.paint(T, TS, TS, (x, hx, w, h) => {
    const og = x.createRadialGradient(CX, CX, 0, CX, CX, RP * 1.05); og.addColorStop(0, '#2a7ad6'); og.addColorStop(0.7, '#2068c8'); og.addColorStop(1, '#1a54b0'); x.fillStyle = og; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const u = rr() * w, v = rr() * h, s = 40 + rr() * 120, g = x.createRadialGradient(u, v, 0, u, v, s); g.addColorStop(0, `rgba(${rr() < 0.5 ? '90,170,240' : '20,60,150'},.12)`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(u - s, v - s, 2 * s, 2 * s); }
    hx.fillStyle = '#5a5a5a'; hx.fillRect(0, 0, w, h);
    const LP = landPaths(x);
    // continental shelf: a pale band round every coast
    x.strokeStyle = 'rgba(110,200,245,.55)'; x.lineWidth = 46; LP.forEach(P => { trace(x, P); x.stroke(); }); x.strokeStyle = 'rgba(150,220,250,.5)'; x.lineWidth = 20; LP.forEach(P => { trace(x, P); x.stroke(); });
    // land
    LP.forEach((P, i) => { trace(x, P); x.fillStyle = '#6cb44a'; x.fill(); trace(hx, P); hx.fillStyle = '#9a9a9a'; hx.fill(); });
    x.save(); trace(x, LP[0]); LP.slice(1).forEach(P => { x.moveTo(P[0][0], P[0][1]); P.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); }); x.clip('nonzero');
    for (let i = 0; i < 900; i++) { const u = rr() * w, v = rr() * h, s = 10 + rr() * 50, c = ['#5aa03c', '#86c456', '#a8b45a', '#c2a066', '#4a8a36'][i % 5]; x.fillStyle = c; x.globalAlpha = 0.35; x.beginPath(); x.ellipse(u, v, s, s * 0.6, rr() * 3, 0, TAU); x.fill(); }
    x.globalAlpha = 1; for (let i = 0; i < 260; i++) { const u = rr() * w, v = rr() * h, s = 8 + rr() * 22; x.fillStyle = 'rgba(130,100,70,.55)'; x.beginPath(); x.moveTo(u - s, v + s * 0.5); x.lineTo(u, v - s * 0.7); x.lineTo(u + s, v + s * 0.5); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.moveTo(u - s * 0.3, v - s * 0.25); x.lineTo(u, v - s * 0.7); x.lineTo(u + s * 0.3, v - s * 0.25); x.closePath(); x.fill(); hx.fillStyle = 'rgba(230,230,230,.8)'; hx.beginPath(); hx.moveTo(u - s, v + s * 0.5); hx.lineTo(u, v - s * 0.7); hx.lineTo(u + s, v + s * 0.5); hx.closePath(); hx.fill(); }
    x.restore();
    // Greenland's ice sheet and Svalbard / Ellesmere glaciers: white with blue shading inside a green fringe
    for (const nm of ['greenland', 'ellesmere', 'svalbard', 'fjl', 'severnaya']) { const pts = ISLANDS[nm], c = pts.reduce((a, [la, lo]) => [a[0] + la / pts.length, a[1] + lo / pts.length], [0, 0]); const P = pts.map(([la, lo]) => toC(lerp(c[0], la, 0.82), lerp(c[1], lo, 0.82)));
      trace(x, P); x.fillStyle = '#f2f7fd'; x.fill(); const g = x.createRadialGradient(...toC(c[0], c[1]), 0, ...toC(c[0], c[1]), 160); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(150,190,240,.45)'); x.fillStyle = g; x.fill(); trace(hx, P); hx.fillStyle = '#d0d0d0'; hx.fill(); }
    // ink coasts
    x.strokeStyle = INKC; x.lineWidth = 6; LP.forEach((P, i) => { if (i) { trace(x, P); x.stroke(); } else { x.beginPath(); P.slice(0, 241).forEach(([a, b], j) => x[j ? 'lineTo' : 'moveTo'](a, b)); x.stroke(); } });
    // graticule
    x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 3; for (const lat of [80, 70, 60, 50, 40]) { x.beginPath(); x.arc(CX, CX, (90 - lat) / THMAX * RP, 0, TAU); x.stroke(); }
    for (let lon = 0; lon < 360; lon += 30) { x.beginPath(); x.moveTo(...toC(89, lon)); x.lineTo(...toC(32, lon)); x.stroke(); }
    // labels
    x.font = '800 104px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    // (the place names are sprites now: see LABELS below, so a shot can hide one that the frame would clip)
  }, { strength: 3.0, blur: 1.6, floor: 0 });
  base.map.wrapS = base.map.wrapT = T.ClampToEdgeWrapping; base.normalMap.wrapS = base.normalMap.wrapT = T.ClampToEdgeWrapping;
  // sphere cap geometry with polar azimuthal UVs
  const capGeo = (Rr, thMax, seg = 160, rings = 72) => { const g = new T.SphereGeometry(Rr, seg, rings, 0, TAU, 0, thMax * D2R); const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), th = Math.acos(clamp(y / Rr, -1, 1)) / D2R, a = Math.atan2(z, x), q = th / THMAX;
      uv.setXY(i, clamp(0.5 + 0.5 * q * Math.cos(a), 0.001, 0.999), clamp(1 - (0.5 + 0.5 * q * Math.sin(a)), 0.001, 0.999)); }
    g.translate(0, -R, 0); return g; };
  const globeM = new T.MeshStandardMaterial({ map: base.map, normalMap: base.normalMap, normalScale: new T.Vector2(0.9, 0.9), roughness: 0.62 });
  const globe = new T.Mesh(capGeo(R, 62, 200, 90), globeM); globe.receiveShadow = true; globe.castShadow = false; globe.userData.inkClass = 'silhouette'; root.add(globe);
  // ---- ice cap: floes texture (tiles, scrolls with the drift) under a fixed soft-edged mask
  const iceMap = K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(44); x.fillStyle = '#eef5fc'; x.fillRect(0, 0, w, h); hx.fillStyle = '#b0b0b0'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) { const u = r() * w, v = r() * h, s = 14 + r() * 46, n = 5 + Math.floor(r() * 3), c = ['#ffffff', '#e6f0fa', '#f4f8fc', '#dceaf8'][i % 4];
      wrapAt(w, h, u, v, s * 1.2, (p, q) => { x.beginPath(); for (let j = 0; j < n; j++) { const a = j / n * TAU + r() * 0.4, rr2 = s * (0.75 + r() * 0.35); x[j ? 'lineTo' : 'moveTo'](p + Math.cos(a) * rr2, q + Math.sin(a) * rr2); } x.closePath(); x.fillStyle = c; x.fill();
        x.strokeStyle = 'rgba(110,160,220,.55)'; x.lineWidth = 2.5; x.stroke(); }); }
    for (let i = 0; i < 40; i++) { let u = r() * w, v = r() * h; x.strokeStyle = 'rgba(60,120,200,.5)'; x.lineWidth = 3 + r() * 3; hx.strokeStyle = '#303030'; hx.lineWidth = 6; x.beginPath(); hx.beginPath(); x.moveTo(u, v); hx.moveTo(u, v);
      for (let s = 0; s < 8; s++) { u += (r() - 0.5) * 50; v += (r() - 0.5) * 50; x.lineTo(u, v); hx.lineTo(u, v); } x.stroke(); hx.stroke(); }
    for (let i = 0; i < 30; i++) { const u = r() * w, v = r() * h, l = 60 + r() * 120, a = r() * TAU; x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 6; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke();
      hx.strokeStyle = '#ffffff'; hx.lineWidth = 9; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); hx.stroke(); } }, { strength: 2.2 });
  iceMap.map.repeat.set(3, 3); iceMap.normalMap.repeat.set(3, 3);
  const maskT = canvasTex(T, 1024, 1024, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const P = []; for (let i = 0; i <= 180; i++) { const lon = -180 + i * 2, base0 = lon > -30 && lon < 30 ? 79.5 : lon > 30 && lon < 70 ? 78 : lon < -40 && lon > -140 ? 74 : 75.5;
      const lat = base0 + (fbm(lon * 0.08, 1.3) - 0.5) * 2.4, p = (90 - lat) / THMAX * 500, a = PH(lon); P.push([512 + p * Math.cos(a), 512 + p * Math.sin(a)]); }
    x.filter = 'blur(3px)'; x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.filter = 'none'; });
  maskT.colorSpace = T.NoColorSpace;
  const iceM = new T.MeshStandardMaterial({ map: iceMap.map, normalMap: iceMap.normalMap, normalScale: new T.Vector2(0.7, 0.7), alphaMap: maskT, transparent: true, depthWrite: true, roughness: 0.5, alphaTest: 0.35 });
  const ice = new T.Mesh(capGeo(R + 0.03, 22, 160, 40), iceM); ice.userData.inkClass = 'hidden'; ice.receiveShadow = true; root.add(ice);
  // ---- space backdrop: deep blue with stars
  const sp = canvasTex(T, 1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a0e3a'); g.addColorStop(0.5, '#141c5c'); g.addColorStop(1, '#0a0e3a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${0.4 + rr() * 0.6})`; const s = rr() < 0.05 ? 2.4 : 1.2; x.fillRect(rr() * w, rr() * h, s, s); } });
  const space = new T.Mesh(new T.SphereGeometry(500, 32, 16), new T.MeshBasicMaterial({ map: sp, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })); space.position.y = -R; hidden(space); space.renderOrder = -2; root.add(space);
  // atmosphere rim: a soft blue halo just outside the limb
  // ---- routes as ribbons on the surface (drawRange shows the drawn-on part)
  const ribbon = (pts, w, h, color, o2 = {}) => { const pos = [], idx = [], W = []; const P = pts.map(([a, b]) => fromP(a, b, h)); let L = 0, acc = [0];
    for (let i = 1; i < P.length; i++) { L += P[i].distanceTo(P[i - 1]); acc.push(L); }
    P.forEach((p, i) => { const t2 = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), n = p.clone().add(V(0, R, 0)).normalize(), s = n.clone().cross(t2).normalize().multiplyScalar(w / 2); pos.push(...p.clone().add(s).toArray(), ...p.clone().sub(s).toArray()); });
    for (let i = 0; i < P.length - 1; i++) { const a = i * 2; if (o2.dash && Math.floor(acc[i] / o2.dash) % 2) continue; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color, toneMapped: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); m.userData.acc = acc; m.userData.L = L; m.userData.nIdx = idx.length; m.userData.noDepth = true; m.userData.keep = true; m.userData.noFit = true; m.userData.inkClass = 'hidden'; m.renderOrder = 3; return m; };
  const mosaicPts = spline(MOSAIC, 260, 0.5), framPts = spline(FRAM, 200, 0);
  const mLine = [ribbon(mosaicPts, 0.36, 0.06, '#17121c'), ribbon(mosaicPts, 0.2, 0.075, '#ff2e24')]; mLine.forEach(m => root.add(m));
  const fLine = [ribbon(framPts, 0.3, 0.05, '#17121c', { dash: 0.5 }), ribbon(framPts, 0.17, 0.065, '#c8843a', { dash: 0.5 })]; fLine.forEach(m => root.add(m));
  const drawTo = (m, k) => { const n = m.userData.acc.length - 1, i = Math.floor(clamp(k) * n); if (!m.userData.dashIdx) { const all = m.geometry.index.array, segs = []; for (let j = 0; j < all.length; j += 6) segs.push(all[j] / 2); m.userData.segStart = segs; }
    const ss = m.userData.segStart; let c = 0; while (c < ss.length && ss[c] < i) c++; m.geometry.setDrawRange(0, c * 6); m.visible = k > 0.001; };
  // ---- chevrons (Transpolar Drift: yellow; currents: cyan) that stream along a path
  const chevGeo = (() => { const s = new T.Shape(); s.moveTo(-0.5, 0.45); s.lineTo(0.05, 0.45); s.lineTo(0.55, 0); s.lineTo(0.05, -0.45); s.lineTo(-0.5, -0.45); s.lineTo(-0.02, 0); s.closePath(); const g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; })();
  const chevInk = (() => { const g = chevGeo.clone(); g.scale(1.28, 1, 1.32); return g; })();
  const stream = (pts, n, size, color, lift, off = 0) => { const grp = new T.Group(); root.add(grp); const P = pts.map(([a, b]) => fromP(a, b, lift)); let L = 0; const acc = [0]; for (let i = 1; i < P.length; i++) { L += P[i].distanceTo(P[i - 1]); acc.push(L); }
    const mat = new T.MeshBasicMaterial({ color, toneMapped: false, transparent: true, depthWrite: false, side: T.DoubleSide }), imat = new T.MeshBasicMaterial({ color: INKC, toneMapped: false, transparent: true, depthWrite: false, side: T.DoubleSide });
    const items = []; for (let i = 0; i < n; i++) { const g = new T.Group(); const a = new T.Mesh(chevInk, imat), b = new T.Mesh(chevGeo, mat); b.position.y = 0.01; a.renderOrder = 4; b.renderOrder = 5; g.add(a, b); g.scale.setScalar(size); grp.add(g); items.push(g); }
    hidden(grp);
    const pointAt = (s) => { s = clamp(s) * L; let j = 1; while (j < acc.length - 1 && acc[j] < s) j++; const f = (s - acc[j - 1]) / Math.max(1e-6, acc[j] - acc[j - 1]); return [P[j - 1].clone().lerp(P[j], f), P[j].clone().sub(P[j - 1]).normalize()]; };
    return { grp, update: (t, k, speed = 0.06) => { grp.visible = k > 0.01; if (!grp.visible) return; mat.opacity = imat.opacity = k; items.forEach((g, i) => { const s = ((i / n + t * speed + off) % 1 + 1) % 1, [p, d] = pointAt(s), nrm = p.clone().add(V(0, R, 0)).normalize();
      g.position.copy(p); const xA = d, zA = xA.clone().cross(nrm).normalize(); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xA, nrm, zA)); const fade = sstep(0, 0.08, s) * sstep(1, 0.88, s); g.scale.setScalar(size * (0.3 + 0.7 * fade)); }); } }; };
  const tpdA = spline(TPD, 120), off = (pts, d) => pts.map(([a, b], i) => { const p = pts[Math.min(pts.length - 1, i + 1)], q = pts[Math.max(0, i - 1)], dx = p[0] - q[0], dz = p[1] - q[1], l = Math.hypot(dx, dz) || 1; return [a - dz / l * d, b + dx / l * d]; });
  const flows = [stream(tpdA, 7, 1.05, '#ffd23a', 0.3), stream(off(tpdA, 4.0), 4, 0.8, '#ffd23a', 0.3, 0.37), stream(off(tpdA, -4.0), 4, 0.8, '#ffd23a', 0.3, 0.71)];
  const currents = [stream(off(tpdA, 5.6), 6, 0.7, '#3ae0ff', 0.12, 0.2), stream(off(tpdA, -5.8), 6, 0.7, '#3ae0ff', 0.12, 0.55)];
  const gyreP = []; for (let i = 0; i <= 60; i++) { const a = -i / 60 * TAU * 0.92, c = toP(78, -150); gyreP.push([c[0] + Math.cos(a) * 5.5, c[1] + Math.sin(a) * 5.5]); }
  const gyre = stream(gyreP, 7, 0.75, '#ffd23a', 0.3, 0.1);
  // ---- wind swirls
  const winds = [0, 1, 2, 3, 4].map(i => { const s = swirlSprite(T, { h: 1.0 }); root.add(s); return s; });
  // ---- tokens: a mini icebreaker with a YOU pin, a mini Fram
  const tokShip = new T.Group(); root.add(tokShip); { const s = icebreaker(T, {}); s.scale.setScalar(0.024); s.position.y = 0.05; tokShip.add(s); }
  const tokFram = new T.Group(); root.add(tokFram); { const s = framShip(T, {}); s.scale.setScalar(0.04); s.position.y = 0.05; tokFram.add(s); tokFram.userData.ship = s; }
  [tokShip, tokFram].forEach(g => g.traverse(q => { q.userData.keep = true; q.userData.noFit = true; q.userData.noCheck = true; if (q.isPointLight) q.intensity = 0; }));
  const framMats = []; tokFram.traverse(q => { if (q.isMesh && q.material && !Array.isArray(q.material)) { q.material = q.material.clone(); q.material.transparent = true; framMats.push(q.material); } });
  const pin = labelSprite(T, 'YOU', { h: 0.62, fill: '#17121c', bg: '#ffffff' }); pin.center.set(0.5, 0); root.add(pin);
  const pole = new T.Group(); root.add(pole); { const kp = makeKit(T, pole); kp.cyl(0.05, 0.05, 1.4, new T.MeshStandardMaterial({ color: '#f2f2f2' }), 0, 0.7, 0, { seg: 8 }); const fm = new T.Mesh(new T.PlaneGeometry(0.7, 0.45), new T.MeshStandardMaterial({ color: '#e8322a', side: T.DoubleSide })); fm.position.set(0.36, 1.18, 0); pole.add(fm); keepAll(pole); }
  const LABELS = [['SIBERIA', 68, 128], ['GREENLAND', 70.5, -42], ['CANADA', 67.5, -104]].map(([txt, lat, lon]) => { const l = labelSprite(T, txt, { h: 0.95, fill: '#ffffff' }); l.position.copy(at(lat, lon, 0.35)); l.userData.name = txt; root.add(l); return l; });
  const poleL = labelSprite(T, 'NORTH POLE', { h: 0.5, fill: '#ffffff' }); poleL.center.set(0.5, 0); poleL.position.set(1.9, 0.5, -0.3); root.add(poleL);
  const routeAt = (pts) => { const P = pts.map(([a, b]) => fromP(a, b, 0)); let L = 0; const acc = [0]; for (let i = 1; i < P.length; i++) { L += P[i].distanceTo(P[i - 1]); acc.push(L); }
    return (k, h = 0) => { const s = clamp(k) * L; let j = 1; while (j < acc.length - 1 && acc[j] < s) j++; const f = (s - acc[j - 1]) / Math.max(1e-6, acc[j] - acc[j - 1]); const p = P[j - 1].clone().lerp(P[j], f), d = P[j].clone().sub(P[j - 1]).normalize(); const n = p.clone().add(V(0, R, 0)).normalize(); return { p: p.addScaledVector(n, h), d, n }; }; };
  const mR = routeAt(spline(MOSAIC, 260, 0)), fR = routeAt(framPts);
  const placeTok = (g, R2, k) => { const { p, d, n } = R2(k); g.position.copy(p); const zA = d.clone().cross(n).normalize(); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(d, n, zA)); };
  mergeStatic(T, root);
  const upd = (t, s, oo = {}) => {
    const dr = oo.drift ?? 0.3; iceMap.map.offset.set(-0.16 * t * dr * 0.08, 0.98 * t * dr * 0.08); iceMap.normalMap.offset.copy(iceMap.map.offset);
    flows.forEach((f, i) => f.update(t, i ? (oo.flowSide ?? oo.flow ?? 0) : (oo.flow ?? 0), 0.07)); currents.forEach(f => f.update(t, oo.current ?? 0, 0.05)); gyre.update(t, oo.gyre ?? 0, 0.05);
    winds.forEach((w, i) => { const k = oo.wind ?? 0; w.visible = k > 0.01; if (!w.visible) return; const ph = ((t * 0.18 + i / 5) % 1), c = toP(86 - (i % 3) * 3.5, 140 - i * 45); const p = fromP(c[0] - 9 + ph * 18 * 0.3, c[1] + 6 - ph * 12 * 0.9, 1.0 + 0.2 * i % 3);
      w.position.copy(p); w.material.opacity = k * Math.sin(Math.PI * ph); w.scale.copy(w.userData.base).multiplyScalar(0.9 + 0.3 * Math.sin(Math.PI * ph)); w.material.rotation = -0.9; });
    drawTo(mLine[0], oo.line ?? 0); drawTo(mLine[1], oo.line ?? 0); drawTo(fLine[0], oo.fram ?? 0); drawTo(fLine[1], oo.fram ?? 0);
    tokShip.visible = (oo.ship ?? -1) >= 0; if (tokShip.visible) placeTok(tokShip, mR, oo.ship);
    pin.visible = tokShip.visible && (oo.you ?? 1) > 0.01; if (pin.visible) { pin.position.copy(tokShip.position).add(tokShip.up.clone().multiplyScalar(0)).add(mR(oo.ship).n.multiplyScalar(1.5)); pin.scale.copy(pin.userData.base).multiplyScalar(oo.you ?? 1); }
    tokFram.visible = (oo.framTok ?? -1) >= 0; if (tokFram.visible) { placeTok(tokFram, fR, oo.framTok); const a = oo.framP ?? 1; framMats.forEach(m => { m.opacity = a; m.depthWrite = a > 0.95; }); tokFram.userData.ship.userData.update(t); }
    pole.visible = (oo.pole ?? 1) > 0.01; poleL.visible = (oo.poleL ?? oo.pole ?? 1) > 0.01; const hl = oo.hideL || ['CANADA']; LABELS.forEach(l => { l.visible = !hl.includes(l.userData.name); }); };
  upd(0, null, {});
  root.userData = { kind: 'arcticGlobe', R, at, up: upAt, route: (k) => mR(k).p, framRoute: (k) => fR(k).p, skipTone: [space], noClouds: true, fog: ['#0a0e3a', 400, 2000],
    marks: { pole: V(0, 0, 0), start: mR(0).p, end: mR(1).p, mid: mR(0.5).p, framStart: fR(0).p },
    cams: { top: { p: V(0, 24, 2.5), l: V(0, 0, 0) }, tilt: { p: V(0, 9, 16), l: V(0, -1, -1) } }, update: upd };
  return root;
}

// ---------------------------------------------------------------- the conveyor belt --------------------------------
export function conveyor(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'conveyor'; const k = makeKit(T, root), r = K.rng(o.seed ?? 55), V = (x, y, z) => new T.Vector3(x, y, z);
  const LEN = 60, Wd = 6, Y = 2.2, RR = 0.7;
  const beltT = K.paint(T, 512, 512, (x, hx, w, h) => { x.fillStyle = '#34363e'; x.fillRect(0, 0, w, h); hx.fillStyle = '#606060'; hx.fillRect(0, 0, w, h);
    for (let v = 0; v < h; v += 32) { x.fillStyle = '#2a2c32'; x.fillRect(0, v, w, 10); hx.fillStyle = '#404040'; hx.fillRect(0, v, w, 10); }
    for (const v of [0, 256]) { x.strokeStyle = '#f2f2f2'; x.lineWidth = 26; x.beginPath(); x.moveTo(110, v + 40); x.lineTo(256, v + 150); x.lineTo(402, v + 40); x.stroke(); hx.strokeStyle = '#c0c0c0'; hx.lineWidth = 26; hx.beginPath(); hx.moveTo(110, v + 40); hx.lineTo(256, v + 150); hx.lineTo(402, v + 40); hx.stroke(); }
    x.fillStyle = '#ffd23a'; x.fillRect(0, 0, 26, h); x.fillRect(w - 26, 0, 26, h); }, { strength: 2 });
  beltT.map.repeat.set(1, LEN / Wd); beltT.normalMap.repeat.copy(beltT.map.repeat);
  const beltM = new T.MeshStandardMaterial({ map: beltT.map, normalMap: beltT.normalMap, roughness: 0.7 });
  // top run: a plane along x (texture v runs along the belt, so rotate the uv: the chevrons point +x)
  const top = new T.Mesh(new T.PlaneGeometry(Wd, LEN, 1, 1), beltM); top.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); top.position.set(0, Y, 0); top.receiveShadow = true; root.add(top); top.userData.keep = true;
  // rollers every 2.4 m under the top run (kept: they turn) and yellow side girders on legs into the sea
  const rollers = []; for (let x = -LEN / 2 + 1.2; x < LEN / 2; x += 2.4) { const g = new T.Group(); g.position.set(x, Y - RR - 0.02, 0); root.add(g); const kg = makeKit(T, g); kg.cyl(RR, RR, Wd + 0.4, M.steel, 0, 0, 0, { seg: 18, rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 4; i++) kg.box(0.16, 0.08, Wd + 0.42, M.grey, Math.cos(i * Math.PI / 2) * RR, Math.sin(i * Math.PI / 2) * RR, 0, { rot: [0, 0, i * Math.PI / 2] }); kg.cyl(0.3, 0.3, Wd + 1.4, M.iron, 0, 0, 0, { seg: 12, rot: [Math.PI / 2, 0, 0] }); keepAll(g); rollers.push(g); }
  for (const sd of [1, -1]) { k.box(LEN, 0.7, 0.4, M.yellow, 0, Y - RR, sd * (Wd / 2 + 0.75), { r: 0.06 }); k.box(LEN, 0.18, 0.5, M.yellowD, 0, Y - RR - 0.45, sd * (Wd / 2 + 0.75), { r: 0.04 });
    for (let x = -LEN / 2 + 3; x < LEN / 2; x += 6) { k.box(0.4, 3.2, 0.4, M.yellow, x, Y - RR - 1.9, sd * (Wd / 2 + 0.75), { r: 0.05 }); cylBetween(T, k, V(x, Y - RR - 0.5, sd * (Wd / 2 + 0.75)), V(x + 3, Y - RR - 3.2, sd * (Wd / 2 + 0.75)), 0.09, M.yellowD, root, { seg: 6 }); }
    for (let x = -LEN / 2 + 0.6; x < LEN / 2; x += 1.2) k.cyl(0.07, 0.07, 0.06, M.iron, x, Y - RR + 0.2, sd * (Wd / 2 + 0.97), { seg: 8, rot: [Math.PI / 2, 0, 0] }); }
  // the sea, icebergs far off, floes in the water
  const SEA = K.makeSea(T, { size: 3000, color: '#2a86d8', deep: '#2a5cc0' }); SEA.position.y = -0.4; SEA.userData.inkClass = 'occluder'; root.add(SEA);
  for (let i = 0; i < 18; i++) { const x = (r() - 0.5) * 120, z = -12 - r() * 80; if (Math.abs(z) < 8) continue; const s = 1 + r() * 3; k.box(s * 2, 0.5, s * 1.4, M.ice, x, -0.25, z, { r: 0.08, rot: [0, r() * 3, 0] }); k.box(s * 2.02, 0.1, s * 1.42, M.snow, x, 0.02, z, { r: 0.04, rot: [0, r() * 3, 0] }); }
  // a motor housing with a turning gear at the near end, a sign
  const gear = new T.Group(); gear.position.set(-LEN / 2 + 1.2, Y - RR - 0.02, Wd / 2 + 1.6); root.add(gear); { const kg = makeKit(T, gear); kg.cyl(1.0, 1.0, 0.25, M.iron, 0, 0, 0, { seg: 24, rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kg.box(0.28, 0.3, 0.26, M.iron, Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0, { rot: [0, 0, a] }); } kg.cyl(0.3, 0.3, 0.3, M.yellow, 0, 0, 0.1, { seg: 12, rot: [Math.PI / 2, 0, 0] }); keepAll(gear); }
  mergeStatic(T, root);
  // ice slabs riding the belt (kept), the mini icebreaker on the middle one
  const slabs = []; for (let i = 0; i < 9; i++) { const g = new T.Group(); root.add(g); const kg = makeKit(T, g), s = 0.9 + r() * 0.5;
    kg.box(4.6 * s, 0.9, 4.6, M.ice, 0, 0.45, 0, { r: 0.12 }); kg.box(4.62 * s, 0.22, 4.62, M.snow, 0, 0.92, 0, { r: 0.1 }); for (let j = 0; j < 3; j++) kg.box(0.6 + r() * 0.6, 0.4 + r() * 0.3, 0.6 + r() * 0.5, M.ice, (r() - 0.5) * 3 * s, 1.1, (r() - 0.5) * 3, { r: 0.05, rot: [r() * 0.4, r() * 3, r() * 0.4] });
    keepAll(g); g.userData.x0 = -LEN / 2 + i * (LEN / 9); slabs.push(g); }
  const ship = icebreaker(T, {}); ship.scale.setScalar(0.095); root.add(ship); ship.traverse(q => { q.userData.keep = true; if (q.isPointLight) q.intensity = 0; });
  root.userData = { kind: 'conveyor', SEA, skipTone: [SEA], fog: ['#cfe0f2', 100, 1800], ship,
    marks: { ship: V(0, Y + 1.0, 0), belt: V(0, Y, 0) }, cams: { side: { p: V(3, 6, 17), l: V(0, 2.4, 0) }, low: { p: V(-6, 2.6, 9), l: V(2, 2.6, 0) } },
    update: (t, s, oo = {}) => { const sp = oo.speed ?? 1, d = t * 1.6 * sp; SEA.userData.U.uT.value = t; beltT.map.offset.y = -d / Wd; beltT.normalMap.offset.y = beltT.map.offset.y;
      rollers.forEach(g => (g.rotation.z = -d / RR)); gear.rotation.z = -d / 1.0;
      slabs.forEach((g, i) => { let x = ((g.userData.x0 + d + LEN / 2) % LEN + LEN) % LEN - LEN / 2; g.position.set(x, Y, 0); });
      const s4 = slabs[4]; ship.position.set(s4.position.x, Y + 0.95 + 0.55, 0); ship.rotation.set(0, 0, 0.01 * Math.sin(t * 2)); } };
  root.userData.update(0, null, {});
  return root;
}

// ---------------------------------------------------------------- the riverbank ------------------------------------
export function rubberDuck(T, o = {}) { const g = new T.Group(); g.name = 'rubberDuck'; const k = makeKit(T, g), S = o.size ?? 0.36;
  const Y = new T.MeshStandardMaterial({ color: '#ffd21a', roughness: 0.28, emissive: '#5a3a00', emissiveIntensity: 0.12 }), OR = new T.MeshStandardMaterial({ color: '#ff8414', roughness: 0.35 }), BK = new T.MeshStandardMaterial({ color: '#141018', roughness: 0.2 }), WH = new T.MeshBasicMaterial({ color: '#ffffff' });
  const b = k.sph(S * 0.5, Y, 0, S * 0.22, 0, { seg: 28, seg2: 18 }); b.scale.set(1.25, 0.78, 0.95);
  const tail = k.sph(S * 0.2, Y, -S * 0.56, S * 0.42, 0, { seg: 16, seg2: 12 }); tail.scale.set(1, 1.1, 0.8); tail.rotation.z = 0.7;
  const head = k.sph(S * 0.3, Y, S * 0.32, S * 0.66, 0, { seg: 24, seg2: 16 });
  const beak = k.sph(S * 0.14, OR, S * 0.6, S * 0.6, 0, { seg: 16, seg2: 10 }); beak.scale.set(1.3, 0.55, 1.15);
  for (const sd of [1, -1]) { const e = k.sph(S * 0.055, BK, S * 0.46, S * 0.74, sd * S * 0.17, { seg: 12, seg2: 10 }); const gl = new T.Mesh(new T.SphereGeometry(S * 0.018, 8, 6), WH); gl.position.set(S * 0.49, S * 0.765, sd * S * 0.2); g.add(gl);
    const wg = k.sph(S * 0.24, Y, -S * 0.05, S * 0.3, sd * S * 0.38, { seg: 16, seg2: 10 }); wg.scale.set(1.3, 0.7, 0.35); wg.rotation.z = 0.25; }
  // the funnel (grows on its back)
  const fun = new T.Group(); fun.position.set(-S * 0.12, S * 0.5, 0); g.add(fun); const kf = makeKit(T, fun); kf.cyl(S * 0.1, S * 0.11, S * 0.36, new T.MeshStandardMaterial({ color: '#e0302a', roughness: 0.4 }), 0, S * 0.18, 0, { seg: 16 });
  kf.cyl(S * 0.104, S * 0.104, S * 0.07, new T.MeshStandardMaterial({ color: '#f4f2ec', roughness: 0.4 }), 0, S * 0.24, 0, { seg: 16 }); kf.cyl(S * 0.104, S * 0.104, S * 0.05, BK, 0, S * 0.35, 0, { seg: 16 });
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.keep = true; } });
  g.userData.setFunnel = (kk) => { fun.visible = kk > 0.01; fun.scale.setScalar(Math.max(0.001, kk)); }; g.userData.setFunnel(o.funnel ?? 0);
  return g; }
function roundTree(T, k, M2, p, x, z, s, seed) { const r = K.rng(seed), g = k.group(x, 0, z, r() * 3, p); k.cyl(0.18 * s, 0.28 * s, 3.2 * s, M2.trunk, 0, 1.6 * s, 0, { p: g, seg: 10 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r(), d = (i ? 1.1 : 0) * s, m = k.mesh(new T.IcosahedronGeometry(1.4 * s * (0.8 + r() * 0.35), 1), i % 2 ? M2.leafA : M2.leafB, Math.cos(a) * d, (3.6 + r() * 1.2 + (i ? 0 : 1.0)) * s, Math.sin(a) * d, { p: g, ink: 'none', cls: 'silhouette' }); m.scale.y = 0.85; }
  return g; }
export function riverbank(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'riverbank'; const k = makeKit(T, root), r = K.rng(o.seed ?? 66), V = (x, y, z) => new T.Vector3(x, y, z);
  const grassT = K.paint(T, 512, 512, (x, hx, w, h) => { const rr2 = K.rng(67); x.fillStyle = '#6cba3e'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, rr2, 120, ['rgb(80,160,50)', 'rgb(140,206,80)', 'rgb(96,176,60)'], 0.12, 0.25, 16, 70);
    for (let i = 0; i < 2600; i++) { const u = rr2() * w, v = rr2() * h; x.strokeStyle = rr2() < 0.5 ? 'rgba(60,120,30,.5)' : 'rgba(170,220,100,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (rr2() - 0.5) * 4, v - 6 - rr2() * 6); x.stroke(); hx.fillStyle = 'rgba(200,200,200,.4)'; hx.fillRect(u, v - 6, 2, 6); } }, { strength: 1.3 });
  const M2 = { trunk: new T.MeshStandardMaterial({ color: '#7a5434', roughness: 0.8 }), leafA: new T.MeshStandardMaterial({ color: '#4aa83a', roughness: 0.8, flatShading: true }), leafB: new T.MeshStandardMaterial({ color: '#68c04a', roughness: 0.8, flatShading: true }),
    ground: new T.MeshStandardMaterial({ map: grassT.map, normalMap: grassT.normalMap, normalScale: new T.Vector2(0.5, 0.5), vertexColors: true, roughness: 0.9 }), mud: new T.MeshStandardMaterial({ color: '#b08a5a', roughness: 0.9 }) };
  grassT.map.repeat.set(1, 1);
  const WY = -0.32, HW = 1.9;   // water level, stream half width (z), the stream runs along x
  const bed = (x, z) => { const zz = Math.abs(z - 0.25 * Math.sin(x * 0.08)); const bank = sstep(HW - 0.35, HW + 1.0, zz); return lerp(-0.75, 0, bank) + (zz > HW + 1 ? 0.25 * fbm(x * 0.08, z * 0.08) + (z < -14 ? (-14 - z) * 0.12 : 0) : 0); };
  // ground: a grid with vertex colours (grass, sandy mud at the banks)
  { const nx = 140, nz = 90, X0 = -50, X1 = 50, Z0 = -40, Z1 = 22, pos = [], col = [], uv = [], idx = []; const cG = new T.Color('#ffffff'), cM = new T.Color('#d8b48a'), c = new T.Color();
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = lerp(X0, X1, i / nx), z = lerp(Z0, Z1, Math.pow(j / nz, 1)), y = bed(x, z); pos.push(x, y, z); uv.push(x / 4, -z / 4); const zz = Math.abs(z - 0.25 * Math.sin(x * 0.08)); c.copy(cM).lerp(cG, sstep(HW + 0.1, HW + 0.9, zz)); col.push(c.r, c.g, c.b); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, cc = a + nx + 1, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new T.Mesh(geo, M2.ground); m.receiveShadow = true; root.add(m); m.userData.keep = true; }
  // water: a strip with moving waves, scrolling ripples and foam (kept)
  const wT = K.paint(T, 512, 512, (x, hx, w, h) => { const rr2 = K.rng(68); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a9ad8'); g.addColorStop(0.5, '#3ab8e8'); g.addColorStop(1, '#2a9ad8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const u = rr2() * w, v = rr2() * h, l = 30 + rr2() * 90; wrapAt(w, h, u, v, l, (p, q) => { x.strokeStyle = `rgba(255,255,255,${0.25 + rr2() * 0.4})`; x.lineWidth = 3 + rr2() * 4; x.beginPath(); x.moveTo(p - l / 2, q); x.quadraticCurveTo(p, q - 6, p + l / 2, q); x.stroke(); }); }
    for (let i = 0; i < 160; i++) { const u = rr2() * w, v = rr2() * h, s = 8 + rr2() * 26; wrapAt(w, h, u, v, s, (p, q) => { const gg = hx.createRadialGradient(p, q, 0, p, q, s); gg.addColorStop(0, 'rgba(255,255,255,.45)'); gg.addColorStop(1, 'rgba(128,128,128,0)'); hx.fillStyle = gg; hx.fillRect(p - s, q - s, 2 * s, 2 * s); }); } }, { strength: 1.8 });
  wT.map.repeat.set(12, 1.2); wT.normalMap.repeat.copy(wT.map.repeat);
  const waterM = new T.MeshStandardMaterial({ map: wT.map, normalMap: wT.normalMap, normalScale: new T.Vector2(0.8, 0.8), roughness: 0.15, metalness: 0, emissive: '#0a3a6a', emissiveIntensity: 0.15 });
  const wGeo = new T.PlaneGeometry(100, (HW + 0.6) * 2, 200, 12); wGeo.rotateX(-Math.PI / 2); const wBase = wGeo.attributes.position.array.slice();
  const water = new T.Mesh(wGeo, waterM); water.position.y = WY; water.receiveShadow = true; water.userData.keep = true; water.userData.inkClass = 'occluder'; root.add(water);
  const wy = (x, z, t) => 0.035 * Math.sin(x * 1.3 - t * 3.2 + z * 0.8) + 0.02 * Math.sin(x * 2.7 - t * 4.6 - z * 1.7) + 0.012 * Math.sin(x * 5.1 - t * 7);
  // rocks in and along the stream, reeds, flowers, grass tufts, trees, a footbridge, hills
  // grey river stones: jittered low-poly icosahedra, flat-shaded two-tone grey with an ink edge (nature.js rocks went
  // black here: their vertex colours were lost when the set merged its static meshes)
  const stoneM = [new T.MeshStandardMaterial({ color: '#9a9ea6', roughness: 0.85, flatShading: true }), new T.MeshStandardMaterial({ color: '#80858e', roughness: 0.85, flatShading: true })];
  const stone = (seed, sx, sy, sz, x, y, z, ry) => { const rr = K.rng(seed), g = new T.IcosahedronGeometry(1, 1), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const f = 0.82 + rr() * 0.3; P.setXYZ(i, P.getX(i) * f * sx, Math.max(P.getY(i) * f, -0.35) * sy, P.getZ(i) * f * sz); }
    g.computeVertexNormals(); return k.mesh(g, stoneM[seed % 2], x, y, z, { rot: [0, ry, 0] }); };
  const rocks = []; for (let i = 0; i < 26; i++) { const x = -40 + r() * 80, side = r() < 0.5 ? -1 : 1, z = side * (HW + 0.1 + r() * 0.8) + 0.25 * Math.sin(x * 0.08); const s = 0.25 + r() * 0.5; stone(i + 3, s * 0.65, s * 0.45, s * 0.5, x, bed(x, z) + 0.05, z, r() * 3); if (Math.abs(z) < HW + 0.3) rocks.push([x, z, s]); }
  for (const [x, z, s] of [[6, 0.9, 0.35], [-9, -0.7, 0.4], [14, -0.4, 0.3]]) { stone(Math.abs(Math.round(x * 7)), s * 0.7, s * 0.6, s * 0.5, x, WY - 0.1 + s * 0.15, z, x); rocks.push([x, z, s]); }
  for (let i = 0; i < 46; i++) { const x = -36 + r() * 72, side = r() < 0.6 ? -1 : 1, z = side * (HW + 0.2 + r() * 0.5) + 0.25 * Math.sin(x * 0.08); if (x > -7 && x < 14) continue; const g = k.group(x, bed(x, z), z);
    for (let j = 0; j < 4; j++) { const h = 0.9 + r() * 0.6, a = (r() - 0.5) * 0.3, b2 = (r() - 0.5) * 0.3; k.cyl(0.012, 0.016, h, M.green, (r() - 0.5) * 0.25, h / 2, (r() - 0.5) * 0.25, { p: g, seg: 5, rot: [a, 0, b2], ink: 'none' }); if (j < 2) k.cyl(0.035, 0.035, 0.18, M.woodD, (r() - 0.5) * 0.2, h + 0.02, (r() - 0.5) * 0.2, { p: g, seg: 8 }); } }
  for (let i = 0; i < 70; i++) { const x = -34 + r() * 68, z = -HW - 1 - r() * 12; const f = (i % 3 ? N.grassTuft : N.flowers)(T, { seed: i + 11, height: 0.35 + r() * 0.25 }); f.position.set(x, bed(x, z), z); root.add(keepAll(f)); }
  for (let i = 0; i < 30; i++) { const x = -30 + r() * 60, z = HW + 1.2 + r() * 8; if (Math.abs(x) < 6 && z < 6) continue; const f = (i % 3 ? N.grassTuft : N.flowers)(T, { seed: i + 61, height: 0.35 + r() * 0.2 }); f.position.set(x, bed(x, z), z); root.add(keepAll(f)); }
  for (const [x, z, s] of [[-14, -9, 1.3], [-6, -15, 1.6], [5, -11, 1.2], [13, -16, 1.7], [22, -9, 1.3], [-24, -13, 1.5], [30, -14, 1.4], [-34, -8, 1.2], [-2, -26, 2.0], [18, -28, 2.2], [-20, -30, 2.0]]) roundTree(T, k, M2, root, x, z, s, Math.round(x * 13 + z));
  // footbridge downstream
  { const g = k.group(19, 0, 0.25 * Math.sin(19 * 0.08), Math.PI / 2); k.box(1.4, 0.14, HW * 2 + 3.4, M.wood, 0, 0.32, 0, { p: g, r: 0.03, uv: 1 }); for (const sd of [1, -1]) { k.box(0.1, 0.1, HW * 2 + 3.4, M.woodD, sd * 0.66, 1.1, 0, { p: g }); for (const zz of [-2.4, -0.8, 0.8, 2.4]) k.box(0.1, 0.9, 0.1, M.woodD, sd * 0.66, 0.75, zz, { p: g }); } }
  // hills behind
  for (const [x, z, s, c] of [[-60, -90, 40, '#5aa848'], [20, -110, 55, '#4e9c44'], [90, -95, 45, '#62b04e'], [-130, -120, 60, '#58a24c']]) { const m = k.sph(s, new T.MeshStandardMaterial({ color: c, roughness: 0.9 }), x, -s * 0.72, z, { seg: 24, seg2: 12, ink: 'none' }); m.scale.set(1.6, 1, 1); }
  mergeStatic(T, root);
  const water0 = (x, t = 0) => WY + wy(x, 0, t);
  const pathZ = (x) => 0.25 * Math.sin(x * 0.08) + 0.15;
  root.userData = { kind: 'riverbank', skipTone: [], fog: ['#cfe2f4', 60, 700], water: water0, WY,
    marks: { drop: V(-2.2, bed(-2.2, -HW - 0.85), -HW - 0.85), dropW: V(-2.0, WY, pathZ(-2)), follow: [V(1.5, 0, -HW - 0.9), V(5, 0, -HW - 0.9), V(9, 0, -HW - 0.95)].map(p => { p.y = bed(p.x, p.z); return p; }) },
    duckPath: (kk, t = 0) => { const x = lerp(-2.0, 10, kk); return V(x, water0(x, t) + 0.0, pathZ(x)); }, bed,
    cams: { wide: { p: V(0, 1.6, 9), l: V(0, 0.6, -2) } },
    update: (t) => { const p = wGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = wBase[i * 3], z = wBase[i * 3 + 2]; p.setY(i, wy(x, z, t)); } p.needsUpdate = true; wGeo.computeVertexNormals();
      wT.map.offset.x = -t * 0.09; wT.normalMap.offset.x = -t * 0.13; } };
  return root;
}

// ---------------------------------------------------------------- people --------------------------------------------
// Nansen: 1890s brown wool coat, round fur hat (fur tufts added round a brown beanie crown), fair moustache and brows
export function nansen(T, makeSticky, o = {}) {   // 1893 Nansen: brown wool coat, fair moustache, a dark fur ushanka (crown, fat fur brim, ear flaps down)
  const c = makeSticky(T, { seed: o.seed ?? 41, costume: { base: '#5a4636', coat: '#7a5a40', lapels: '#6a4a32', buttons: '#d8b060', collar: '#f2ece0', seed: 41 }, hat: 'beanie', hatC: '#6a4a30', trimC: '#c8a478', tache: true, tacheC: '#e6c27a', browC: '#d8b068', legC: '#2a2220', boots: '#3a2a20' });
  const host = c.hat && c.hat.children[0]; if (!host) return c;
  for (const ch of [...host.children]) host.remove(ch);
  const crownM = new T.MeshToonMaterial({ color: '#3a2618', emissive: '#6a4a30' }), furM = new T.MeshToonMaterial({ color: '#4a3220', emissive: '#9a7450' }), furD = new T.MeshToonMaterial({ color: '#3a2618', emissive: '#7a5638' }), inkM = new T.MeshBasicMaterial({ color: INKC, side: T.BackSide });
  const add = (geo, m, x, y, z, ink = 0.012) => { const me = new T.Mesh(geo, m); me.position.set(x, y, z); host.add(me);
    if (ink) { const g2 = geo.clone(); g2.computeBoundingSphere(); const p = g2.attributes.position, n = g2.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * ink, p.getY(i) + n.getY(i) * ink, p.getZ(i) + n.getZ(i) * ink);
      const im = new T.Mesh(g2, inkM); im.userData.ink = im.userData.noInk = true; me.add(im); } return me; };
  // crown: a rounded, slightly squared cloth-and-fur dome with a centre seam
  const prof = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; prof.push(new T.Vector2(0.268 * Math.pow(Math.cos(a), 0.42), 0.09 + 0.24 * Math.sin(a))); } prof[14].x = 0;
  add(new T.LatheGeometry(prof, 40), crownM, 0, 0, 0);
  add(new T.TorusGeometry(0.2, 0.012, 6, 40, Math.PI).rotateY(Math.PI / 2), furD, 0, 0.2, 0, 0);
  // fat fur brim all round, turned-up front flap a little taller
  add(new T.TorusGeometry(0.282, 0.068, 12, 44).rotateX(Math.PI / 2), furM, 0, 0.1, 0);
  const fr = new T.Mesh(new T.CapsuleGeometry(0.075, 0.24, 6, 14).rotateZ(Math.PI / 2), furM); fr.scale.set(1, 1.15, 0.6); fr.position.set(0, 0.16, 0.27); host.add(fr);
  { const im = new T.Mesh(fr.geometry, inkM); im.scale.setScalar(1.08); im.userData.ink = im.userData.noInk = true; fr.add(im); }
  // ear flaps hanging down beside the face, fur-edged, with tie strings
  for (const sd of [-1, 1]) { const f = add(new T.CapsuleGeometry(0.085, 0.16, 6, 14), furM, sd * 0.29, -0.06, 0.0); f.scale.set(0.55, 1, 0.9); f.rotation.z = sd * 0.08;
    const tie = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.14, 5), furD); tie.position.set(sd * 0.29, -0.24, 0.02); host.add(tie); }
  host.userData.bottom = -0.2; return c; }
