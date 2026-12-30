// brawn2009b.js: second-half sets and props for ep 072 "A Formula One team sold for one pound won the world title with a hole in its car"
// (agent B, beats 6-11). Studio-finish sets: every set's userData carries classes + mirror for studio.js wrap, indoors, marks, update(t).
// Same kit as seoul1988b.js: bevelled shapes with baked ink normals (interiors.js makeKit), plain matte MeshStandard paint (studio.js
// lays the scanned surfaces over it), canvas text. 1 unit = 1 m, y up, floor y = 0. Every update is a pure function of its arguments
// (frames render out of order). NO real teams, logos or sponsors: the team is "BRAWN" in plain letters, the later owner is drawn as a
// plain silver car (no star), the airline is invented.
//
//   import * as BB from '../../prototypes/ricks-look/brawn2009b.js';
// ---- SETS (Groups for X.addSet) ----
//   BB.tunnel(T)   a wind tunnel (LOOK 'stage': one hard top light, dark corners). Rolling road along x under the car spot (origin, nose
//     +x), honeycomb inlet at +x, exhaust grille at -x, control-room window and an "AIRFLOW <-" stencil on the back wall (z -3.8),
//     an overhead balance strut, tool trolley, smoke machine, laptop stand, cones, a turning amber beacon. Camera side: +z.
//     marks: car (car origin), eng (engineer, front-right of the car), scrut (official by the rear), boss (beside the sidepod).
//     userData.update(t): the belt runs, the beacon turns, the control-room screens scroll.
//   (the appeal court, judges, Ross, Button, the engineer and the rival bosses are agent A's: brawn2009.js court / *Spec)
//   BB.airport(T)  an airport check-in (LOOK 'gallery': skylight over (0, 3.9, 0.9)). Counter (top 1.05, front face z -0.7) with the
//     agent's spot behind it, a bag scale, the departures board, the cabin-bag sizer spot. marks: agent (faces +z), traveller,
//     sizer (floor centre of the sizer), case2From (where the second case rolls in from). userData.update(t): the board flips rows.
//   BB.gala(T)     the champions' gala stage (LOOK 'stage'): stage top y 0.5 (x -4..4, z -2.6..0.6), LED wall, trusses, lamps, round
//     tables. Confetti: userData.burst = t0 (set by the shot) -> two cannons fire at t0 and confetti falls for the rest of the set.
//     marks: winner (centre front of the stage), hug (stage left), staff [4] (behind the winner). userData.update(t).
//   BB.lobby(T)    the team HQ atrium (LOOK 'gallery'): the team sign over the back wall (flips from BRAWN to a plain silver car),
//     a car turntable (top y 0.12) at plinth, a trophy cabinet (8 lit niches) with a counter screen. userData.set({ flip 0..1,
//     n 0..8 (trophies in; fractional n pops the next one in) }), userData.turn(t) the turntable angle. marks: plinth, sign,
//     cabinet (centre of the cabinet face), fans [2] (in front of the cabinet), look [2] (under the sign).
// ---- PROPS ----
//   BB.airflow(T)  the cutaway diagram, built in CAR space (add it to the car root, or copy the car's transform): x-ray glows of the
//     tunnel under the back of the car, the hidden second tunnel on top fed through a glowing hole, a red dashed MAX SIZE box,
//     animated air streaks along both paths and three press-down arrows. userData.set({ t, one, two, hole, box, flow, flow2,
//     arrows, push, labels }) all 0..1 (flow speeds the streaks; push bobs the arrows down).
//   BB.ruleBook(T) a thick rule book held open toward the camera (pages in the local x-y plane, facing +z, spine at x 0, origin at
//     the bottom of the spine): the left page reads the diffuser article, the right page has the tunnel drawing; userData.set({ box })
//     draws the red MAX SIZE box round the tunnel (0..1). userData.grip = { l, r } (local points at the bottom corners).
//   BB.coin(T)     a big gold one-pound coin (face in the local x-y plane, facing +z, radius 0.085).
//   BB.cup(T)      the title trophy (0.62 tall, origin at the base, handles at x +-0.2, y 0.42: userData.grip).
//   BB.smallCup(T, i)  trophy-wall cups (about 0.34 tall), four shapes.
//   BB.suitcase(T, col)  a hard-shell cabin case 0.36 x 0.52 x 0.22 (origin bottom centre, front +z, wheels at the back),
//     userData.set({ handle 0..1 (telescopic handle out) }), userData.handleTop (local point of the handle grip when out),
//     userData.carry (local point of the top carry handle).
//   BB.sizer(T)    the cabin-bag sizer cage (inside 0.40 x 0.56 x 0.26, open top, origin floor centre, front +z) with a "THIS BIG"
//     sign on top: userData.set({ flash 0..1 }).
// ---- PEOPLE (makeSticky specs) ----
//   scrutSpec() (scrutineer, hi-vis vest), travellerSpec(), agentSpec() (check-in agent), staffSpec(i) (team shirt), silverSpec(i).
import * as K from './kit.js';
import { makeKit } from './interiors.js';

const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const frac = (x) => x - Math.floor(x);
const hash = (i) => frac(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const INKC = '#17121c', LIME = '#c8f03c', LIMED = '#9cc21e';
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px) => `800 ${px}px Poppins, Arial Black, sans-serif`;
function textTex(T, w, h, bg, lines, o = {}) { return canvasTex(T, w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); if (o.border) { x.strokeStyle = o.border; x.lineWidth = o.bw || 14; x.strokeRect((o.bw || 14) / 2, (o.bw || 14) / 2, w - (o.bw || 14), h - (o.bw || 14)); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [s, y, px, c = INKC, al] of lines) { x.fillStyle = c; x.font = font(px); if (al === 'l') { x.textAlign = 'left'; x.fillText(s, 40, y); x.textAlign = 'center'; } else x.fillText(s, w / 2, y); } }); }
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, ...o.m });
const screen = (T, tex, k = 0.92) => { const m = new T.MeshBasicMaterial({ map: tex, toneMapped: false }); m.color.setScalar(k); return m; };
const glowMat = (T, tex, o = {}) => new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: o.depthTest ?? true, depthWrite: false, toneMapped: false, side: T.DoubleSide, opacity: 1, ...o.m });
const noChk = (g) => { g.traverse(q => (q.userData.noCheck = true)); return g; };
const noShadow = (o) => { o.traverse(q => { if (q.isMesh) q.castShadow = false; }); return o; };
// an ink-edged pill label drawn into a canvas context (centre cx, cy; h = text px)
function pill(x, s, cx, cy, px, bg, fg = '#ffffff') { x.font = font(px); const w = x.measureText(s).width + px * 0.9, h = px * 1.35; x.lineJoin = 'round';
  x.fillStyle = INKC; x.beginPath(); x.roundRect(cx - w / 2 - 6, cy - h / 2 - 6, w + 12, h + 12, h / 2 + 6); x.fill(); x.fillStyle = bg; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); x.fill();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy + px * 0.05); }

// ================================================================ PEOPLE (makeSticky specs) =================================
const TEAM = { base: '#f6f6f2', collar: LIME, trousers: '#2a2c34' };
export const scrutSpec = () => ({ bean: true, seed: 7511, hat: 'none', hair: '#4a3020', hairStyle: 'side', glasses: true, brows: 'thick', costume: { base: '#f4f6f8', vest: '#ff8a1e', trousers: '#2a2e3a', seed: 7511 }, sleeve: '#f4f6f8', legC: '#2a2e3a', shoe: '#1a1414' });
export const travellerSpec = () => ({ bean: true, seed: 7512, hat: 'none', hair: '#c8742a', hairStyle: 'bowl', brows: 'thick', browC: '#a85a1e', costume: { base: '#2f8ad8', patch: '#ffd23a', trousers: '#d8c49a', seed: 7512 }, sleeve: '#2f8ad8', legC: '#d8c49a', shoe: '#f4f1ea' });
export const agentSpec = () => ({ bean: true, seed: 7513, hat: 'none', hair: '#2a1a14', hairStyle: 'side', brows: 'thick', costume: { base: '#f4f2ec', coat: '#7a2a8a', lapels: '#5e1e6c', cravat: '#ffd23a', buttons: '#ffd23a', trousers: '#7a2a8a', seed: 7513 }, sleeve: '#7a2a8a', legC: '#3a2440', shoe: '#1a1414' });
export const staffSpec = (i = 0) => ({ bean: true, seed: 7521 + i, hat: 'none', hair: ['#2a1a12', '#c88a3a', '#5a3622', '#1a1214', '#8a5a2a', '#3a2416'][i % 6], hairStyle: i % 3 === 1 ? 'bowl' : 'side', tache: i % 4 === 2, tacheC: '#3a2416', glasses: i % 5 === 3, wide: 0.96 + 0.05 * (i % 3),
  costume: { ...TEAM, seed: 7521 + i }, sleeve: TEAM.base, legC: TEAM.trousers, shoe: '#2a2a30' });
export const silverSpec = (i = 0) => ({ ...staffSpec(i + 3), seed: 7541 + i, costume: { base: '#c4c8d0', collar: '#1e2028', trousers: '#1e2028', seed: 7541 + i }, sleeve: '#c4c8d0', legC: '#1e2028' });

// ================================================================ PROPS ================================================
export function coin(T) { const g = new T.Group(); g.name = 'coinB'; const R = 0.085, H = 0.014;
  const tex = canvasTex(T, 256, 256, (x, w, h) => { const gr = x.createRadialGradient(96, 84, 10, 128, 128, 132); gr.addColorStop(0, '#fff4b0'); gr.addColorStop(0.55, '#eebc34'); gr.addColorStop(1, '#a8741a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#8a5e12'; x.lineWidth = 9; x.beginPath(); x.arc(128, 128, 110, 0, TAU); x.stroke(); x.lineWidth = 3; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; x.beginPath(); x.moveTo(128 + Math.cos(a) * 114, 128 + Math.sin(a) * 114); x.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); x.stroke(); }
    x.fillStyle = '#7a5210'; x.font = font(104); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('£1', 128, 134); x.fillStyle = 'rgba(255,250,210,.55)'; x.fillText('£1', 125, 130); });
  const edge = new T.MeshStandardMaterial({ color: '#d8a52c', roughness: 0.32, metalness: 0.85 }), face = new T.MeshStandardMaterial({ map: tex, roughness: 0.36, metalness: 0.55, emissive: '#3a2604', emissiveIntensity: 0.4 });
  const m = new T.Mesh(new T.CylinderGeometry(R, R, H, 48), [edge, face, face]); m.rotation.x = PI / 2; m.castShadow = true; g.add(m); noChk(g); return g; }

export function cup(T) { const g = new T.Group(); g.name = 'titleCup'; const k = makeKit(T, g), sil = std(T, '#dfe3ea', { roughness: 0.18, metalness: 0.95 }), gold = std(T, '#e8bc4a', { roughness: 0.25, metalness: 0.85 }), blk = std(T, '#1e1c24', { roughness: 0.4 });
  k.box(0.22, 0.1, 0.22, blk, 0, 0.05, 0, { r: 0.012 }); k.box(0.16, 0.012, 0.004, gold, 0, 0.05, 0.111, { r: 0.002 });
  k.lathe([[0.0, 0.1], [0.08, 0.1], [0.07, 0.13], [0.03, 0.16], [0.026, 0.26], [0.05, 0.29], [0.1, 0.33], [0.15, 0.42], [0.165, 0.52], [0.17, 0.56], [0.155, 0.565], [0.0, 0.565]], sil, 0, 0, 0, { seg: 40 });
  k.lathe([[0.0, 0.565], [0.11, 0.565], [0.06, 0.6], [0.02, 0.61], [0.0, 0.64]], sil, 0, 0, 0, { seg: 32 }); k.sph(0.025, gold, 0, 0.645, 0);
  k.cyl(0.152, 0.15, 0.03, gold, 0, 0.47, 0, { seg: 40 });
  for (const s of [-1, 1]) { const h = k.mesh(new T.TorusGeometry(0.075, 0.014, 10, 24, PI * 1.25), sil, s * 0.17, 0.44, 0, { ink: 'none' }); h.rotation.z = s > 0 ? -PI * 0.62 : PI * 1.62 - PI; if (s < 0) h.rotation.y = PI; }
  g.userData.grip = { l: new T.Vector3(-0.24, 0.44, 0), r: new T.Vector3(0.24, 0.44, 0) }; noChk(g); return g; }

export function smallCup(T, i = 0) { const g = new T.Group(); g.name = 'smallCup'; const k = makeKit(T, g), sil = std(T, i % 2 ? '#e8bc4a' : '#dfe3ea', { roughness: 0.2, metalness: 0.92 }), blk = std(T, '#1e1c24', { roughness: 0.4 });
  k.box(0.13, 0.06, 0.13, blk, 0, 0.03, 0, { r: 0.008 });
  const P = [[[0, 0.06], [0.05, 0.06], [0.018, 0.1], [0.016, 0.17], [0.07, 0.22], [0.1, 0.3], [0.1, 0.33], [0, 0.33]], [[0, 0.06], [0.04, 0.06], [0.015, 0.12], [0.06, 0.16], [0.085, 0.26], [0.06, 0.32], [0.03, 0.34], [0, 0.35]],
    [[0, 0.06], [0.05, 0.06], [0.02, 0.09], [0.02, 0.15], [0.11, 0.2], [0.12, 0.25], [0.0, 0.25]], [[0, 0.06], [0.045, 0.06], [0.016, 0.14], [0.05, 0.18], [0.09, 0.3], [0.095, 0.34], [0, 0.34]]][i % 4];
  k.lathe(P, sil, 0, 0, 0, { seg: 32 }); if (i % 4 !== 2) for (const s of [-1, 1]) { const h = k.mesh(new T.TorusGeometry(0.04, 0.008, 8, 16, PI), sil, s * 0.09, 0.26, 0, { ink: 'none' }); h.rotation.z = -s * PI / 2; }
  noChk(g); return g; }

export function suitcase(T, col = '#e0453a') { const g = new T.Group(); g.name = 'suitcase'; const k = makeKit(T, g), shell = std(T, col, { roughness: 0.35 }), dk = std(T, '#2a2730', { roughness: 0.5 }), al = std(T, '#b8bec8', { roughness: 0.3, metalness: 0.7 });
  const W = 0.36, H = 0.52, D = 0.22; k.box(W, H - 0.04, D, shell, 0, 0.04 + (H - 0.04) / 2, 0, { r: 0.04 });
  for (const x of [-0.11, -0.04, 0.04, 0.11]) k.box(0.018, H - 0.12, 0.012, shell, x, 0.04 + (H - 0.04) / 2, D / 2 + 0.002, { r: 0.006 });
  k.box(W + 0.006, 0.03, D + 0.006, dk, 0, 0.3, 0, { r: 0.01 });
  for (const s of [-1, 1]) k.cyl(0.025, 0.025, 0.03, dk, s * 0.14, 0.025, -D / 2 + 0.035, { rot: [0, 0, PI / 2], seg: 14 });
  k.box(0.12, 0.022, 0.03, dk, 0, H + 0.01, 0.02, { r: 0.01 });   // carry handle on top
  const hg = new T.Group(); g.add(hg); const hk = makeKit(T, hg); for (const s of [-1, 1]) hk.box(0.014, 0.5, 0.014, al, s * 0.09, -0.24, 0, { r: 0.004 }); hk.box(0.22, 0.03, 0.035, dk, 0, 0.02, 0, { r: 0.012 }); hg.position.set(0, H - 0.02, -D / 2 + 0.03);
  g.userData.set = ({ handle = 0 } = {}) => { hg.position.y = H - 0.02 + 0.42 * clamp(handle); hg.visible = handle > 0.02; };
  g.userData.handleTop = new T.Vector3(0, H + 0.4, -D / 2 + 0.03); g.userData.carry = new T.Vector3(0, H + 0.02, 0.02); g.userData.W = W; g.userData.H = H; g.userData.D = D; g.userData.set({}); noChk(g); return g; }

export function sizer(T) { const g = new T.Group(); g.name = 'sizer'; const k = makeKit(T, g), st = std(T, '#c4cad4', { roughness: 0.28, metalness: 0.75 }), base = std(T, '#2a2d36', { roughness: 0.6 }), W = 0.4, H = 0.56, D = 0.26, r = 0.016;
  k.box(W + 0.12, 0.03, D + 0.12, base, 0, 0.015, 0, { r: 0.008 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(r * 2, H, r * 2, st, sx * (W / 2 + r), 0.03 + H / 2, sz * (D / 2 + r), { r: 0.006 });
  for (const y of [0.04, 0.03 + H]) { for (const sz of [-1, 1]) k.box(W + 4 * r, r * 2, r * 2, st, 0, y, sz * (D / 2 + r), { r: 0.006 }); for (const sx of [-1, 1]) k.box(r * 2, r * 2, D + 4 * r, st, sx * (W / 2 + r), y, 0, { r: 0.006 }); }
  for (const sx of [-1, 1]) k.box(r * 1.4, r * 1.4, D, st, sx * (W / 2 + r), 0.03 + H * 0.5, 0, { r: 0.004 });   // side bars
  const signT = canvasTex(T, 640, 260, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.fillStyle = INKC; for (let i = -2; i < 14; i++) { x.beginPath(); x.moveTo(i * 56, 0); x.lineTo(i * 56 + 26, 0); x.lineTo(i * 56 - 14, 34); x.lineTo(i * 56 - 40, 34); x.fill(); x.beginPath(); x.moveTo(i * 56, h - 34); x.lineTo(i * 56 + 26, h - 34); x.lineTo(i * 56 - 14, h); x.lineTo(i * 56 - 40, h); x.fill(); }
    x.fillStyle = INKC; x.font = font(124); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THIS BIG', w / 2, h / 2 + 6); });
  const sm = printed(T, signT, { rough: 0.5 }); sm.emissive = new T.Color('#ffd23a'); sm.emissiveIntensity = 0; sm.emissiveMap = signT;
  for (const sx of [-1, 1]) k.box(0.02, 0.2, 0.02, st, sx * 0.2, 0.03 + H + 0.1, -D / 2 - r, { r: 0.004 });
  k.box(0.7, 0.285, 0.025, sm, 0, 0.03 + H + 0.3, -D / 2 - r, { r: 0.01 });
  g.userData.set = ({ flash = 0 } = {}) => { sm.emissiveIntensity = 0.9 * clamp(flash); };
  g.userData.inner = { W, H, D, y0: 0.03 }; noChk(g); return g; }

// the rule book, held open toward the camera
export function ruleBook(T) { const g = new T.Group(); g.name = 'ruleBook09'; const PW = 0.3, PH = 0.42, cov = std(T, '#16306a', { roughness: 0.55 }), gold = std(T, '#d8b24a', { roughness: 0.3, metalness: 0.5 }), k = makeKit(T, g);
  const pageL = textTex(T, 600, 840, '#f6f0e0', [['TECHNICAL RULES', 70, 40, '#16306a'], ['ARTICLE 3.12', 150, 50, '#b8241c'], ['THE TUNNEL UNDER', 230, 38], ['THE BACK OF THE CAR', 280, 38], ['MUST FIT INSIDE', 350, 38], ['THIS BOX.', 400, 38], ...[0, 1, 2, 3, 4, 5, 6].map(i => ['__________________________', 480 + i * 46, 26, '#8a8070'])]);
  // right page: the car's side view with the tunnel shaded, and the red box drawn on in N steps
  const N = 12, drawR = (kk) => canvasTex(T, 600, 840, (x, w, h) => { x.fillStyle = '#f6f0e0'; x.fillRect(0, 0, w, h); x.fillStyle = '#16306a'; x.font = font(34); x.textAlign = 'center'; x.fillText('FIG. 3.12', w / 2, 70);
    const ox = 20, oy = 560, s = 225, P = (cx, cy) => [ox + (cx + 2.4) * s, oy - cy * s];   // car metres -> px (the back half: x from -2.4 at the left edge = the tail)
    x.save(); x.translate(w, 0); x.scale(-1, 1);   // tail on the right of the drawing, like the side view in the film
    x.strokeStyle = '#2a2430'; x.lineWidth = 9; x.lineJoin = 'round'; x.beginPath(); [[-2.3, 0.06], [-2.3, 1.12], [-1.75, 1.12], [-1.8, 0.62], [-1.0, 0.62], [-0.4, 0.95], [0.1, 0.95], [0.55, 0.62], [2.4, 0.2], [2.45, 0.06], [-2.3, 0.06]].forEach(([a, b], i) => { const [u, v] = P(a, b); i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.stroke();
    for (const cx of [-1.45, 1.45]) { const [u, v] = P(cx, 0.36); x.beginPath(); x.arc(u, v, 0.36 * s, 0, TAU); x.stroke(); }
    x.fillStyle = 'rgba(40,190,240,.7)'; x.beginPath(); [[-0.95, 0.015], [-0.95, 0.075], [-1.55, 0.09], [-2.2, 0.34], [-2.2, 0.015]].forEach(([a, b], i) => { const [u, v] = P(a, b); i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.closePath(); x.fill(); x.strokeStyle = '#1a6a9a'; x.lineWidth = 4; x.stroke();
    const [a0, b0] = P(-0.85, -0.05), [a1, b1] = P(-2.3, 0.45), L = [[a0, b0], [a1, b0], [a1, b1], [a0, b1], [a0, b0]], per = 2 * (Math.abs(a1 - a0) + Math.abs(b1 - b0));
    if (kk > 0) { x.strokeStyle = '#d81e1e'; x.lineWidth = 12; x.setLineDash([26, 14]); x.beginPath(); x.moveTo(...L[0]); let left = kk * per; for (let i = 1; i < 5 && left > 0; i++) { const [p, q] = L[i - 1], [u, v] = L[i], d = Math.hypot(u - p, v - q), f = Math.min(1, left / d); x.lineTo(p + (u - p) * f, q + (v - q) * f); left -= d; } x.stroke(); x.setLineDash([]); }
    x.restore(); if (kk >= 0.999) pill(x, 'MAX SIZE', w * 0.6, 300, 56, '#d81e1e');
    x.fillStyle = '#8a8070'; x.font = font(26); for (let i = 0; i < 3; i++) x.fillText('__________________________', w / 2, 680 + i * 46); });
  const RT = [...Array(N + 1)].map((_, i) => drawR(i / N));
  k.box(PW * 2 + 0.04, PH + 0.03, 0.03, cov, 0, PH / 2, -0.03, { r: 0.008 }); k.box(0.03, PH + 0.03, 0.05, gold, 0, PH / 2, -0.02, { r: 0.006 });
  for (let i = 0; i < 5; i++) k.box(PW * 2 - 0.01, PH - 0.01, 0.006, std(T, '#e8e0cc', { roughness: 0.9 }), 0, PH / 2, -0.012 + i * 0.004, { r: 0.002, cast: false });
  const pg = (tex, s) => { const geo = new T.PlaneGeometry(PW, PH, 8, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + PW / 2) / PW, uu = s < 0 ? 1 - u : u; p.setZ(i, 0.02 * Math.sin(Math.min(1, uu * 3) * PI / 2) * (1 - 0.3 * uu)); } geo.computeVertexNormals();
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.85 })); m.position.set(s * (PW / 2 + 0.002), PH / 2, 0.012); m.userData.noInk = true; g.add(m); return m; };
  pg(pageL, -1); const R = pg(RT[0], 1);
  g.userData.set = ({ box = 0 } = {}) => { R.material.map = RT[Math.round(clamp(box) * N)]; };
  g.userData.grip = { l: new T.Vector3(-PW * 0.9, 0.06, 0.02), r: new T.Vector3(PW * 0.9, 0.06, 0.02) }; g.userData.PW = PW; g.userData.PH = PH; noChk(g); return g; }

// ---------------------------------------------------------------- the cutaway airflow diagram, in car space
export function airflow(T) { const g = new T.Group(); g.name = 'airflow'; const Z = 1.12, X0 = -2.75, X1 = -0.45, Y0 = -0.05, Y1 = 0.8, PX = 640, cw = Math.round((X1 - X0) * PX), ch = Math.round((Y1 - Y0) * PX);
  const U = (x) => (x - X0) * PX, Vv = (y) => (Y1 - y) * PX;
  const layer = (draw, order) => { const tex = canvasTex(T, cw, ch, (x) => { x.lineJoin = 'round'; draw(x); }); const m = new T.Mesh(new T.PlaneGeometry(X1 - X0, Y1 - Y0), glowMat(T, tex)); m.position.set((X0 + X1) / 2, (Y0 + Y1) / 2, Z + order * 0.002); m.renderOrder = 20 + order; ghost(m); g.add(m); return m; };
  const poly = (x, P) => { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(U(a), Vv(b)) : x.moveTo(U(a), Vv(b))); x.closePath(); };
  const fillGlow = (x, P, c0, c1, edge) => { poly(x, P); x.lineWidth = 16; x.strokeStyle = INKC; x.stroke(); const xs = P.map(p => p[0]), gr = x.createLinearGradient(U(Math.max(...xs)), 0, U(Math.min(...xs)), 0); gr.addColorStop(0, c0); gr.addColorStop(1, c1); x.fillStyle = gr; x.fill(); x.lineWidth = 6; x.strokeStyle = edge; x.stroke(); };
  const LOW = [[-0.95, 0.012], [-0.95, 0.07], [-1.55, 0.09], [-1.9, 0.19], [-2.2, 0.33], [-2.2, 0.012]];
  const UP = [[-1.0, 0.07], [-1.0, 0.2], [-1.6, 0.31], [-2.25, 0.56], [-2.25, 0.4], [-1.6, 0.18], [-1.18, 0.11], [-1.18, 0.07]];
  const one = layer((x) => { fillGlow(x, LOW, 'rgba(70,220,255,.42)', 'rgba(150,240,255,.72)', '#c8f6ff'); pill(x, 'TUNNEL', U(-1.62), Vv(-0.0) - 4, 58, '#1aa8e0'); }, 0);
  const two = layer((x) => { fillGlow(x, UP, 'rgba(255,190,60,.45)', 'rgba(255,230,120,.8)', '#fff2c0'); pill(x, 'TUNNEL 2', U(-1.95), Vv(0.66), 58, '#e88a10'); }, 1);
  const hole = layer((x) => { const cx = U(-1.09), cy = Vv(0.07), gr = x.createRadialGradient(cx, cy, 4, cx, cy, 150); gr.addColorStop(0, 'rgba(255,255,220,1)'); gr.addColorStop(0.25, 'rgba(255,200,60,.95)'); gr.addColorStop(1, 'rgba(255,120,20,0)'); x.fillStyle = gr; x.fillRect(cx - 160, cy - 160, 320, 320);
    x.lineWidth = 12; x.strokeStyle = INKC; x.beginPath(); x.ellipse(cx, cy, 70, 24, 0, 0, TAU); x.stroke(); x.lineWidth = 6; x.strokeStyle = '#fff4c0'; x.stroke(); pill(x, 'HOLE', cx + 10, cy - 96, 54, '#e04a10'); }, 2);
  const box = layer((x) => { x.lineWidth = 18; x.strokeStyle = INKC; x.setLineDash([]); const a = U(-2.32), b = Vv(0.42), c = U(-0.86), d = Vv(-0.03); x.strokeRect(a, b, c - a, d - b); x.lineWidth = 10; x.strokeStyle = '#ff2a1e'; x.setLineDash([34, 18]); x.strokeRect(a, b, c - a, d - b); x.setLineDash([]); pill(x, 'MAX SIZE', U(-0.86) - 150, Vv(0.42) - 2, 52, '#e0201a'); }, 3);
  // streaks: quads along two paths (white-cyan under, gold through the hole), rebuilt per frame from t
  const PL = [[1.4, 0.032], [-0.9, 0.036], [-1.55, 0.065], [-2.2, 0.25], [-2.95, 0.36]], PU = [[1.4, 0.032], [-0.92, 0.036], [-1.09, 0.08], [-1.3, 0.16], [-2.25, 0.48], [-3.0, 0.62]];
  const prep = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L, len: L.at(-1) }; };
  const along = (q, s) => { const d = clamp(s) * q.len; let i = 1; while (i < q.L.length - 1 && q.L[i] < d) i++; const f = (d - q.L[i - 1]) / (q.L[i] - q.L[i - 1] || 1); return [lerp(q.P[i - 1][0], q.P[i][0], f), lerp(q.P[i - 1][1], q.P[i][1], f)]; };
  const QL = prep(PL), QU = prep(PU), NL = 22, NU = 16, SEG = 6;
  const mkStreaks = (n, col) => { const vc = n * SEG * 2, pos = new Float32Array(vc * 3), c = new Float32Array(vc * 4), idx = []; for (let s = 0; s < n; s++) for (let j = 0; j < SEG - 1; j++) { const a = (s * SEG + j) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(c, 4)); geo.setIndex(idx);
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: true, depthWrite: false, toneMapped: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = 30; ghost(m); g.add(m); m.userData.col = new T.Color(col); return m; };
  const SL = mkStreaks(NL, '#18b8ff'), SU = mkStreaks(NU, '#ff9a10');
  const fill = (m, q, n, t, k, rate, spread, seed) => { const P = m.geometry.attributes.position, C = m.geometry.attributes.color, col = m.userData.col, Lk = 0.16;
    for (let s = 0; s < n; s++) { const ph = hash(s + seed), off = (hash(s * 3.7 + seed) - 0.5) * spread, head = frac(t * rate * (0.85 + 0.3 * hash(s + 9 + seed)) + ph) * (1 + Lk), on = k > hash(s * 1.3 + seed + 4) * 0.98 ? 1 : 0;
      for (let j = 0; j < SEG; j++) { const u = head - Lk * j / (SEG - 1), a = along(q, u), b = along(q, u + 0.01), tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl, w = 0.017 * (1 - 0.5 * j / (SEG - 1));
        const x = a[0] + nx * off, y = a[1] + ny * off * (u < 0.35 ? 0.35 : 1), al = on * (1 - j / (SEG - 1)) * (u > 0 && u < 1 ? 1 : 0) * Math.min(1, (1 - u) * 6);
        const v = (s * SEG + j) * 2; P.setXYZ(v, x + nx * w, y + ny * w, Z + 0.01); P.setXYZ(v + 1, x - nx * w, y - ny * w, Z + 0.01); for (const vv of [v, v + 1]) C.setXYZW(vv, col.r, col.g, col.b, al * 0.95); } }
    P.needsUpdate = true; C.needsUpdate = true; m.visible = k > 0.01; };
  // press-down arrows over the car (in the car's centre plane)
  const AR = []; { const sh = new T.Shape(); sh.moveTo(-0.07, 0.5); sh.lineTo(0.07, 0.5); sh.lineTo(0.07, 0.2); sh.lineTo(0.17, 0.2); sh.lineTo(0, 0); sh.lineTo(-0.17, 0.2); sh.lineTo(-0.07, 0.2); sh.closePath();
    const geo = new T.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 }); geo.translate(0, 0, -0.03);
    const ink = new T.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }); ink.translate(0, 0, -0.035);
    for (const x of [0.95, -0.35, -1.65]) { const a = new T.Group(); a.position.set(x, 1.32, 0); g.add(a); const m = new T.Mesh(geo, basic(T, '#ffd23a')), o = new T.Mesh(ink, new T.MeshBasicMaterial({ color: INKC, side: T.BackSide })); a.add(o, m); m.renderOrder = 31; o.renderOrder = 30; ghost(a); AR.push(a); } }
  const LAYERS = { one, two, hole, box };
  g.userData.set = ({ t = 0, one: o1 = 0, two: o2 = 0, hole: oh = 0, box: ob = 0, flow = 0, flow2 = 0, arrows = 0, push = 0, labels = 1 } = {}) => {
    for (const [k, v] of [['one', o1], ['two', o2], ['hole', oh * (0.8 + 0.2 * Math.sin(t * 9))], ['box', ob]]) { const m = LAYERS[k]; m.visible = v > 0.01; m.material.opacity = clamp(v); }
    void labels;
    fill(SL, QL, NL, t, clamp(flow), 0.7 + 0.45 * clamp(flow2), 0.05, 0); fill(SU, QU, NU, t, clamp(flow2), 0.85, 0.035, 50);
    AR.forEach((a, i) => { const k = ease(i * 0.15, i * 0.15 + 0.5, arrows); a.visible = k > 0.01; a.scale.setScalar(0.4 + 0.6 * k); a.position.y = 1.32 - 0.16 * push * (0.5 + 0.5 * Math.sin(t * 7 - i * 0.9)) - 0.1 * push; }); };
  g.userData.set({}); return g; }

// ================================================================ SETS =================================================
// ---- the wind tunnel (LOOK 'stage') --------------------------------------------------------------------------------------
export async function tunnel(T, A) { const g = new T.Group(); g.name = 'tunnel09'; const k = makeKit(T, g);
  const floor = std(T, '#4e5664', { roughness: 0.32 }), wall = std(T, '#b9bec8'), wallD = std(T, '#7e8592'), panel = std(T, '#9aa1ac', { roughness: 0.9 }), steel = std(T, '#a8afba', { roughness: 0.3, metalness: 0.7 }), dark = std(T, '#2a2d36', { roughness: 0.5 }),
    yel = std(T, '#f2c22a', { roughness: 0.5 }), red = std(T, '#d23a2e', { roughness: 0.42 }), blk = std(T, '#1c1e24', { roughness: 0.6 }), rubber = std(T, '#2c2e34', { roughness: 0.85 }), ceil = std(T, '#3a3e48');
  k.box(20, 0.1, 14, floor, 0, -0.05, 0.6, { r: 0, cls: 'silhouette' });
  // the rolling road: a scrolling belt, steel edge rails, half-sunk rollers, yellow keep-out lines
  const beltT = canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#34363e'; x.fillRect(0, 0, w, h); const r = K.rng(3); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 1 + r() * 3, 1); }
    for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(i * 128 + 20, 0, 6, h); } x.fillStyle = 'rgba(240,200,40,.6)'; x.fillRect(300, 0, 22, h); });
  beltT.wrapS = beltT.wrapT = T.RepeatWrapping; beltT.repeat.set(6.2 / 2, 1);
  const belt = new T.Mesh(new T.PlaneGeometry(6.2, 1.9).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: beltT, roughness: 0.7 })); belt.position.y = 0.003; belt.receiveShadow = true; mark(belt, { noCheck: true, noInk: true }); g.add(belt);
  for (const s of [-1, 1]) { k.box(6.4, 0.04, 0.08, steel, 0, 0.012, s * 1.0, { r: 0.008 }); k.box(0.1, 0.04, 2.08, steel, s * 3.15, 0.012, 0, { r: 0.008 }); }
  for (const s of [-1, 1]) for (const z of [-1.4, 1.4]) k.box(s > 0 ? 7.6 : 7.6, 0.004, 0.07, yel, 0, 0.002, z, { r: 0, cast: false });
  for (const x of [-3.8, 3.8]) k.box(0.07, 0.004, 2.87, yel, x, 0.002, 0, { r: 0, cast: false });
  // back wall (z -3.8) with the control-room window (x -1.2..2.8, y 1.3..2.5) and a lit control room behind it
  const WZ = -3.8, HH = 5.4, wx0 = -1.2, wx1 = 2.8, wy0 = 1.3, wy1 = 2.5;
  for (const [x0, x1, y0, y1] of [[-10, wx0, 0, HH], [wx1, 10, 0, HH], [wx0, wx1, 0, wy0], [wx0, wx1, wy1, HH]]) k.box(x1 - x0, y1 - y0, 0.15, wall, (x0 + x1) / 2, (y0 + y1) / 2, WZ, { r: 0, cast: false });
  for (let i = -9; i <= 9; i++) if (i * 1.1 < wx0 - 0.1 || i * 1.1 > wx1 + 0.1) k.box(1.02, 2.6, 0.04, panel, i * 1.1, 2.2 + 1.3 * 0 + 0.9, WZ + 0.09, { r: 0.01, cast: false });
  k.box(20, 0.5, 0.06, std(T, '#2a2d36', { roughness: 0.6 }), 0, 0.25, WZ + 0.1, { r: 0, cast: false });
  const hz = canvasTex(T, 512, 64, (x, w, h) => { x.fillStyle = '#f2c22a'; x.fillRect(0, 0, w, h); x.fillStyle = INKC; for (let i = -1; i < 12; i++) { x.beginPath(); x.moveTo(i * 48, h); x.lineTo(i * 48 + 24, h); x.lineTo(i * 48 + 48, 0); x.lineTo(i * 48 + 24, 0); x.fill(); } }); hz.wrapS = T.RepeatWrapping; hz.repeat.set(10, 1);
  k.mesh(new T.PlaneGeometry(20, 0.16), new T.MeshStandardMaterial({ map: hz, roughness: 0.6 }), 0, 0.58, WZ + 0.135, { ink: 'none', cast: false });
  for (const [w, h, x, y] of [[wx1 - wx0 + 0.16, 0.08, (wx0 + wx1) / 2, wy0], [wx1 - wx0 + 0.16, 0.08, (wx0 + wx1) / 2, wy1], [0.08, wy1 - wy0, wx0, (wy0 + wy1) / 2], [0.08, wy1 - wy0, wx1, (wy0 + wy1) / 2], [0.06, wy1 - wy0, (wx0 + wx1) / 2, (wy0 + wy1) / 2]]) k.box(w, h, 0.18, blk, x, y, WZ + 0.02, { r: 0.008, cast: false });
  { const crw = std(T, '#3a4456'), desk = std(T, '#5a6070', { roughness: 0.5 }); k.box(wx1 - wx0 + 0.4, 3.0, 0.1, crw, (wx0 + wx1) / 2, 1.5, WZ - 2.0, { r: 0, cast: false }); k.box(wx1 - wx0 + 0.4, 0.1, 2.0, crw, (wx0 + wx1) / 2, 3.0, WZ - 1.0, { r: 0, cast: false });
    k.box(wx1 - wx0, 0.06, 0.7, desk, (wx0 + wx1) / 2, 0.95, WZ - 0.6, { r: 0.01, cast: false }); }
  const flowT = (n) => canvasTex(T, 320, 200, (x, w, h) => { x.fillStyle = '#0c1a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a6a8a'; x.lineWidth = 1; for (let i = 0; i < w; i += 20) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
    x.strokeStyle = '#e8f4ff'; x.lineWidth = 3; x.beginPath(); x.moveTo(30, 150); x.lineTo(80, 150); x.lineTo(120, 120); x.lineTo(170, 118); x.lineTo(230, 130); x.lineTo(290, 140); x.stroke();
    for (let i = 0; i < 9; i++) { x.strokeStyle = ['#3ad0ff', '#7af0a0', '#ffd23a'][(i + n) % 3]; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 60 + i * 12); x.bezierCurveTo(100, 50 + i * 12 + n * 3, 200, 70 + i * 10, w, 40 + i * 16); x.stroke(); } });
  const SCR = []; for (let i = 0; i < 3; i++) { const tx = flowT(i); tx.wrapS = T.RepeatWrapping; const x0 = wx0 + 0.6 + i * 1.35; k.box(0.9, 0.6, 0.06, blk, x0, 1.35, WZ - 0.75, { r: 0.01, cast: false }); const s = k.mesh(new T.PlaneGeometry(0.82, 0.52), screen(T, tx), x0, 1.35, WZ - 0.715, { ink: 'none', cast: false }); s.userData.noCheck = true; SCR.push(s); }
  const crLamp = new T.Mesh(new T.PlaneGeometry(wx1 - wx0, 0.12), basic(T, '#dfe8ff')); crLamp.position.set((wx0 + wx1) / 2, 2.9, WZ - 1.2); crLamp.rotation.x = PI / 2; ghost(crLamp); g.add(crLamp);
  // stencils: "AIRFLOW" with an arrow toward -x (the air runs nose to tail), "TUNNEL 2"
  const st = canvasTex(T, 1400, 300, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(30,32,40,.82)'; x.font = font(190); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('AIRFLOW', 380, h / 2 + 8); x.beginPath(); x.moveTo(30, h / 2); x.lineTo(170, h / 2 - 95); x.lineTo(170, h / 2 - 40); x.lineTo(340, h / 2 - 40); x.lineTo(340, h / 2 + 40); x.lineTo(170, h / 2 + 40); x.lineTo(170, h / 2 + 95); x.closePath(); x.fill(); });
  const stm = new T.MeshStandardMaterial({ map: st, transparent: true, roughness: 0.8 }); k.mesh(new T.PlaneGeometry(3.5, 0.75), stm, -5.0, 3.6, WZ + 0.12, { ink: 'none', cast: false }).userData.noCheck = true;
  const t2 = canvasTex(T, 900, 300, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#f2c22a'; x.font = font(200); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TUNNEL 2', w / 2, h / 2 + 8); });
  k.mesh(new T.PlaneGeometry(2.4, 0.8), new T.MeshStandardMaterial({ map: t2, transparent: true, roughness: 0.8 }), 4.6, 3.7, WZ + 0.12, { ink: 'none', cast: false }).userData.noCheck = true;
  // the inlet (+x): a huge ring with a honeycomb face; the exhaust (-x): a grille box
  const hc = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#d8dee8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a8492'; x.lineWidth = 3; const r = 16; for (let j = 0; j < 22; j++) for (let i = 0; i < 20; i++) { const cx = i * r * 1.75 + (j % 2) * r * 0.87, cy = j * r * 1.5; x.beginPath(); for (let a = 0; a < 6; a++) { const q = a / 6 * TAU + PI / 6; x.lineTo(cx + Math.cos(q) * r, cy + Math.sin(q) * r); } x.closePath(); x.stroke(); } });
  const ring = k.mesh(new T.TorusGeometry(2.3, 0.28, 16, 48), steel, 7.2, 2.4, -0.6, { ink: 'none', cast: false }); ring.rotation.y = PI / 2;
  const hcm = k.mesh(new T.CircleGeometry(2.3, 48), new T.MeshStandardMaterial({ map: hc, roughness: 0.6, emissive: '#bcd0e8', emissiveIntensity: 0.35, emissiveMap: hc }), 7.3, 2.4, -0.6, { ink: 'none', cast: false }); hcm.rotation.y = -PI / 2; hcm.userData.noCheck = true;
  k.box(0.6, 5.4, 6, wallD, 7.9, 2.7, -0.6, { r: 0, cast: false });
  const gr = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#2a2d36'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a7080'; for (let i = 0; i < 16; i++) x.fillRect(0, i * 16 + 4, w, 7); }); gr.wrapS = gr.wrapT = T.RepeatWrapping; gr.repeat.set(3, 3);
  const grm = k.box(0.3, 3.4, 4.4, new T.MeshStandardMaterial({ map: gr, roughness: 0.6 }), -7.6, 1.8, -0.6, { r: 0.02, cast: false });
  // ceiling, strip lights, the overhead balance gantry and strut down to the car's roll hoop
  k.box(20, 0.12, 14, ceil, 0, HH, 0.6, { r: 0, cast: false });
  for (const x of [-4, 0, 4]) { const s = new T.Mesh(new T.BoxGeometry(0.22, 0.05, 4), basic(T, '#eef4ff')); s.position.set(x, HH - 0.08, 0); ghost(s); g.add(s); }
  k.box(7, 0.32, 0.32, steel, 0, HH - 0.3, 0, { r: 0.02, cast: false }); k.box(0.12, HH - 0.45 - 1.2, 0.05, dark, -0.2, 1.2 + (HH - 0.45 - 1.2) / 2, 0, { r: 0.01, cast: false }); k.box(0.3, 0.12, 0.3, steel, -0.2, HH - 0.5, 0, { r: 0.02, cast: false });
  // set dressing: tool trolley, smoke machine with a hose, laptop stand, cones, cables, an extinguisher, the amber beacon
  { const tr = k.group(3.6, 0, 1.9, -0.3); const tk = makeKit(T, tr); tk.box(0.8, 0.85, 0.5, red, 0, 0.5, 0, { r: 0.02 }); for (let i = 0; i < 4; i++) { tk.box(0.74, 0.16, 0.02, red, 0, 0.2 + i * 0.19, 0.255, { r: 0.006 }); tk.box(0.3, 0.025, 0.03, steel, 0, 0.25 + i * 0.19, 0.27, { r: 0.006 }); }
    tk.box(0.82, 0.03, 0.52, blk, 0, 0.94, 0, { r: 0.008 }); for (const [x, z] of [[-0.32, -0.2], [0.32, -0.2], [-0.32, 0.2], [0.32, 0.2]]) tk.cyl(0.04, 0.04, 0.04, blk, x, 0.04, z, { rot: [PI / 2, 0, 0], seg: 12 });
    tk.box(0.32, 0.06, 0.08, steel, -0.15, 0.99, 0.02, { r: 0.01 }); tk.cyl(0.03, 0.03, 0.22, yel, 0.22, 1.06, 0.05, { seg: 10 }); }
  { const sm = k.group(-3.6, 0, 1.9, 0.4); const sk = makeKit(T, sm); sk.box(0.5, 0.55, 0.4, std(T, '#3a6a9a', { roughness: 0.4 }), 0, 0.32, 0, { r: 0.02 }); sk.box(0.3, 0.12, 0.02, blk, 0, 0.45, 0.205, { r: 0.006 }); for (const x of [-0.18, 0.18]) sk.cyl(0.05, 0.05, 0.04, blk, x, 0.05, 0.12, { rot: [0, 0, PI / 2], seg: 12 }); }
  { const ls = k.group(-4.6, 0, 0.6, 0.6); const lk = makeKit(T, ls); lk.cyl(0.22, 0.24, 0.03, blk, 0, 0.015, 0, { seg: 20 }); lk.cyl(0.025, 0.025, 1.0, steel, 0, 0.52, 0, { seg: 10 }); lk.box(0.36, 0.02, 0.26, blk, 0, 1.03, 0, { r: 0.006 });
    const lt = canvasTex(T, 256, 160, (x, w, h) => { x.fillStyle = '#0c1a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3ad0ff'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < w; i += 8) x.lineTo(i, 100 - 40 * Math.sin(i / 30) * Math.exp(-i / 200)); x.stroke(); x.fillStyle = '#ffd23a'; x.font = font(24); x.fillText('DOWNFORCE', 12, 30); });
    lk.box(0.34, 0.22, 0.012, blk, 0, 1.15, -0.12, { r: 0.004, rot: [-0.3, 0, 0] }); const s = lk.mesh(new T.PlaneGeometry(0.31, 0.19), screen(T, lt), 0, 1.152, -0.112, { ink: 'none', cast: false, rot: [-0.3, 0, 0] }); s.userData.noCheck = true; }
  const cone = (x, z) => { const c = k.group(x, 0, z, 0); const ck = makeKit(T, c); ck.box(0.3, 0.025, 0.3, blk, 0, 0.012, 0, { r: 0.005 }); ck.cyl(0.02, 0.13, 0.42, std(T, '#ff6a1e', { roughness: 0.5 }), 0, 0.235, 0, { seg: 16 }); ck.cyl(0.08, 0.1, 0.06, std(T, '#f4f4f0', { roughness: 0.5 }), 0, 0.25, 0, { seg: 16 }); };
  cone(-3.4, -1.25); cone(3.4, -1.25); cone(-3.4, 1.25); cone(4.8, 0.9);
  k.tube([[-6, 0.02, -2.6], [-3, 0.02, -2.3], [0, 0.02, -2.5], [2.6, 0.02, -2.2], [6, 0.02, -2.5]], 0.03, blk, { cast: false }); k.tube([[-3.6, 0.03, 1.7], [-3.0, 0.02, 1.2], [-2.2, 0.02, 1.15]], 0.025, std(T, '#3a6a9a'), { cast: false });
  k.cyl(0.09, 0.09, 0.5, red, -6.6, 0.95, WZ + 0.2, { seg: 14 }); k.box(0.05, 0.12, 0.05, blk, -6.6, 1.25, WZ + 0.2, { r: 0.01 });
  const bcn = k.group(-4.2, 0, -1.6, 0); const bk = makeKit(T, bcn); bk.cyl(0.03, 0.03, 2.4, steel, 0, 1.2, 0, { seg: 8 }); bk.cyl(0.1, 0.1, 0.05, blk, 0, 2.42, 0, { seg: 14 });
  const bm = new T.MeshBasicMaterial({ color: '#ff9a1e', toneMapped: false }); const bulb = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.16, 16), bm); bulb.position.set(0, 2.53, 0); bcn.add(bulb); mark(bulb, { noInk: true, noCheck: true });
  const beam = new T.Mesh(new T.PlaneGeometry(0.5, 0.12).translate(0.26, 0, 0), new T.MeshBasicMaterial({ color: '#ffb84a', transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false, side: T.DoubleSide })); beam.position.set(0, 2.53, 0); bcn.add(beam); ghost(beam);
  const update = (t) => { beltT.offset.x = frac(t * 1.25); bulb.material.color.set(frac(t * 1.4) < 0.5 ? '#ffae2e' : '#9a5a10'); beam.rotation.y = t * 5.5; for (const [i, s] of SCR.entries()) s.material.map.offset.x = frac(t * (0.05 + 0.02 * i)); };
  const marks = { car: new T.Vector3(0, 0, 0), eng: new T.Vector3(2.75, 0, 1.05), scrut: new T.Vector3(-2.95, 0, 1.15), boss: new T.Vector3(-0.7, 0, 1.45) };
  return done(g, { indoors: true, bg: new T.Color('#10131c'), wind: [], update, marks, classes: { wall: [wall, wallD, panel, ceil], metal: [steel], paint: [dark, red, yel, blk], grit: [rubber], marble: [floor] }, mirror: [floor] }); }

// ---- the airport check-in (LOOK 'gallery': skylight over (0, 3.9, 0.9)) ---------------------------------------------------
export async function airport(T, A) { const g = new T.Group(); g.name = 'airport09'; const k = makeKit(T, g), BZ = -2.5, HH = 4.6;
  const tile = std(T, '#d6d8dc', { roughness: 0.25 }), wall = std(T, '#e8e6e0'), wallD = std(T, '#9aa2ae'), desk = std(T, '#f4f2ee', { roughness: 0.35 }), deskD = std(T, '#7a2a8a', { roughness: 0.45 }), steel = std(T, '#b8bec8', { roughness: 0.25, metalness: 0.8 }), blk = std(T, '#22232a', { roughness: 0.5 }), rubber = std(T, '#2c2e34', { roughness: 0.85 }), wood = std(T, '#a8784a', { roughness: 0.5 }), plant = std(T, '#3a8a4a', { roughness: 0.7 });
  const tt = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#d8dade'; x.fillRect(0, 0, w, h); const r = K.rng(12); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(120,124,134,${0.04 + r() * 0.06})`; x.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 2); } x.strokeStyle = '#a8acb4'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); });
  tt.wrapS = tt.wrapT = T.RepeatWrapping; tt.repeat.set(10, 7); tile.map = tt;
  k.box(14, 0.1, 10, tile, 0, -0.05, 1.5, { r: 0, cls: 'silhouette' });
  // back wall with the airline panel, a light box sign, the departures board
  k.box(14, HH, 0.14, wall, 0, HH / 2, BZ - 0.07, { r: 0, cast: false }); k.box(6.4, 2.6, 0.06, deskD, 0, 1.3 + 0.4, BZ + 0.03, { r: 0.01, cast: false });
  const lb = textTex(T, 1024, 256, '#ffffff', [['CHECK-IN', 128, 150, '#7a2a8a']]); const lbm = new T.MeshStandardMaterial({ map: lb, emissive: '#ffffff', emissiveMap: lb, emissiveIntensity: 0.55, roughness: 0.4 }); k.box(2.8, 0.7, 0.1, lbm, -0.2, 3.35, BZ + 0.08, { r: 0.02, cast: false });
  const num = textTex(T, 256, 256, '#ffd23a', [['12', 132, 170, INKC]]); k.box(0.6, 0.6, 0.08, printed(T, num), -2.6, 2.9, BZ + 0.1, { r: 0.02, cast: false }); const num2 = textTex(T, 256, 256, '#ffd23a', [['13', 132, 170, INKC]]); k.box(0.6, 0.6, 0.08, printed(T, num2), 2.4, 2.9, BZ + 0.1, { r: 0.02, cast: false });
  const FL = [['SUNNY BAY', '09:40', 'ON TIME'], ['NORTH POINT', '10:05', 'BOARDING'], ['HARBOUR CITY', '10:20', 'ON TIME'], ['SNOW PEAK', '10:45', 'DELAYED'], ['PALM ISLAND', '11:10', 'ON TIME'], ['RIVER TOWN', '11:30', 'GATE 4'], ['OLD PORT', '11:55', 'ON TIME'], ['GREEN VALLEY', '12:15', 'ON TIME']];
  const brd = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#0e1220'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.font = font(40); x.textAlign = 'left'; x.fillText('DEPARTURES', 30, 56);
    for (let i = 0; i < 16; i++) { const [c, tm, st] = FL[i % FL.length], y = 110 + i * 48; x.fillStyle = i % 2 ? '#16203a' : '#0e1220'; x.fillRect(20, y - 34, w - 40, 46); x.font = font(30); x.fillStyle = '#ffffff'; x.fillText(tm, 40, y); x.fillText(c, 170, y); x.fillStyle = st === 'DELAYED' ? '#ff5a4a' : st === 'BOARDING' ? '#7af0a0' : '#9fd0ff'; x.fillText(st, 720, y); } });
  brd.wrapT = T.RepeatWrapping; brd.repeat.set(1, 0.5); const brdS = k.mesh(new T.PlaneGeometry(2.6, 0.66), screen(T, brd), 4.4, 2.6, BZ + 0.12, { ink: 'none', cast: false }); brdS.userData.noCheck = true; k.box(2.72, 0.78, 0.08, blk, 4.4, 2.6, BZ + 0.07, { r: 0.02, cast: false });
  const ps = textTex(T, 512, 720, '#2a9ad8', [['FLY', 160, 130, '#ffffff'], ['SOMEWHERE', 300, 76, '#ffffff'], ['SUNNY', 420, 110, '#ffd23a']]); k.box(1.0, 1.4, 0.03, printed(T, ps), -4.6, 2.0, BZ + 0.05, { r: 0.006, cast: false });
  // the counter (top 1.05, x -1.3..0.9, front face z -0.7) with a raised lip, the bag scale beside it (x 0.95..1.7)
  k.box(2.2, 1.0, 0.7, desk, -0.2, 0.5, -1.05, { r: 0.02 }); k.box(2.24, 0.05, 0.76, steel, -0.2, 1.025, -1.05, { r: 0.008 }); k.box(2.2, 0.14, 0.12, deskD, -0.2, 1.12, -0.74, { r: 0.012 }); k.box(2.0, 0.5, 0.02, deskD, -0.2, 0.55, -0.69, { r: 0.006 });
  const sc = k.group(1.35, 0, -1.0, 0); const sk = makeKit(T, sc); sk.box(0.75, 0.3, 0.85, steel, 0, 0.15, 0, { r: 0.02 }); const beltT = canvasTex(T, 128, 256, (x, w, h) => { x.fillStyle = '#2c2e34'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 8; i++) x.fillRect(0, i * 32, w, 3); }); beltT.wrapT = T.RepeatWrapping;
  sk.mesh(new T.PlaneGeometry(0.66, 0.78).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: beltT, roughness: 0.8 }), 0, 0.305, 0, { ink: 'none', cast: false }).userData.noCheck = true;
  const kg = textTex(T, 256, 96, '#0c1a10', [['0.0 KG', 50, 56, '#7af0a0']]); sk.box(0.3, 0.12, 0.04, blk, 0, 1.05, -0.35, { r: 0.008 }); sk.mesh(new T.PlaneGeometry(0.26, 0.09), screen(T, kg), 0, 1.05, -0.328, { ink: 'none', cast: false }).userData.noCheck = true; sk.cyl(0.02, 0.02, 0.7, steel, 0, 0.7, -0.35, { seg: 8 });
  // on the counter: a monitor (back to us), a boarding-pass printer, a bag-tag roll, a pen pot
  k.box(0.5, 0.36, 0.05, blk, 0.12, 1.33, -1.2, { r: 0.012, rot: [0, -0.25, 0] }); k.cyl(0.08, 0.1, 0.03, blk, 0.12, 1.065, -1.2, { seg: 12 }); k.box(0.04, 0.12, 0.04, blk, 0.12, 1.12, -1.2, { r: 0.006 });
  k.box(0.32, 0.14, 0.26, std(T, '#d8dce2', { roughness: 0.4 }), 0.64, 1.12, -1.15, { r: 0.02 }); k.cyl(0.05, 0.05, 0.09, std(T, '#ffffff'), 0.1, 1.1, -0.95, { rot: [0, 0, PI / 2], seg: 14 }); k.cyl(0.04, 0.035, 0.1, deskD, -1.05, 1.1, -0.95, { seg: 12 });
  // columns, a bench, a plant, a luggage trolley, a bin, the cabin-bag info sign beside the sizer spot
  for (const x of [-3.6, 3.4]) { k.cyl(0.32, 0.32, HH, wallD, x, HH / 2, -0.9, { seg: 24, cast: false }); k.cyl(0.36, 0.36, 0.12, steel, x, 0.06, -0.9, { seg: 24 }); }
  { const pl = k.group(-4.4, 0, 0.6, 0); const pk = makeKit(T, pl); pk.cyl(0.26, 0.2, 0.55, blk, 0, 0.275, 0, { seg: 18 }); for (let i = 0; i < 11; i++) { const a = i * 2.3; pk.sph(0.24, plant, Math.cos(a) * 0.18, 0.75 + (i % 4) * 0.22, Math.sin(a) * 0.18, { s: [1, 1.5, 1] }); } }
  { const tr = k.group(3.3, 0, 0.9, -0.5); const tk = makeKit(T, tr); tk.box(0.6, 0.04, 0.9, steel, 0, 0.25, 0, { r: 0.01 }); tk.box(0.6, 0.6, 0.04, steel, 0, 0.55, -0.45, { r: 0.01 }); for (const [x, z] of [[-0.26, 0.38], [0.26, 0.38], [-0.26, -0.38], [0.26, -0.38]]) tk.cyl(0.06, 0.06, 0.04, blk, x, 0.06, z, { rot: [0, 0, PI / 2], seg: 12 });
    tk.box(0.5, 0.3, 0.7, std(T, '#2a6a9a', { roughness: 0.4 }), 0, 0.42, 0.02, { r: 0.04 }); tk.box(0.42, 0.22, 0.55, std(T, '#e8b830', { roughness: 0.4 }), 0, 0.68, 0.0, { r: 0.04 }); }
  k.cyl(0.18, 0.16, 0.7, steel, -3.0, 0.35, -1.8, { seg: 18 });
  const info = canvasTex(T, 400, 560, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a2a8a'; x.fillRect(0, 0, w, 90); x.fillStyle = '#ffffff'; x.font = font(46); x.textAlign = 'center'; x.fillText('CABIN BAGS', w / 2, 62);
    x.strokeStyle = INKC; x.lineWidth = 10; x.beginPath(); x.roundRect(120, 170, 160, 230, 26); x.stroke(); x.beginPath(); x.moveTo(170, 170); x.lineTo(170, 130); x.lineTo(230, 130); x.lineTo(230, 170); x.stroke(); x.fillStyle = INKC; x.font = font(52); x.fillText('ONE', w / 2, 470); x.font = font(36); x.fillText('PER PERSON', w / 2, 520); });
  const ip = k.group(-2.9, 0, -1.3, 0.35); const ik = makeKit(T, ip); ik.cyl(0.18, 0.2, 0.03, blk, 0, 0.015, 0, { seg: 16 }); ik.cyl(0.02, 0.02, 1.2, steel, 0, 0.6, 0, { seg: 8 }); ik.box(0.42, 0.58, 0.02, printed(T, info), 0, 1.45, 0, { r: 0.006 });
  // queue posts with belts, down the sides
  for (const x of [-3.0, -2.0, 2.0, 3.0]) { k.cyl(0.03, 0.03, 0.95, steel, x, 0.475, 1.9, { seg: 10 }); k.cyl(0.16, 0.16, 0.03, steel, x, 0.015, 1.9, { seg: 16 }); } for (const x of [-2.5, 2.5]) k.box(0.97, 0.05, 0.006, std(T, '#7a2a8a'), x, 0.88, 1.9, { r: 0, cast: false });
  k.box(14, 0.1, 10, std(T, '#cfd2d8'), 0, HH, 1.5, { r: 0, cast: false }); const sky = new T.Mesh(new T.PlaneGeometry(2.6, 2.0).rotateX(PI / 2), basic(T, '#f4f8ff')); sky.position.set(0, HH - 0.06, 0.9); ghost(sky); g.add(sky);
  const update = (t) => { brd.offset.y = Math.floor(t * 0.8) * (1 / 16) % 1; beltT.offset.y = frac(t * 0.3); };
  const marks = { agent: new T.Vector3(-0.5, 0, -1.65), traveller: new T.Vector3(-1.95, 0, 0.6), sizer: new T.Vector3(-1.25, 0, 0.3), case2From: new T.Vector3(-4.4, 0, 0.75), counterY: 1.05 };
  return done(g, { indoors: true, bg: new T.Color('#e4e8ee'), wind: [], update, marks, classes: { marble: [tile], wall: [wall, wallD], paint: [desk, deskD, blk], metal: [steel], grit: [rubber], wood: [wood], cloth: [plant] }, mirror: [tile] }); }

// ---- the champions' gala stage (LOOK 'stage') -------------------------------------------------------------------------------
export async function gala(T, A) { const g = new T.Group(); g.name = 'gala09'; const k = makeKit(T, g), SY = 0.5, BZ = -2.6;
  const stage = std(T, '#1e1c26', { roughness: 0.3 }), edge = std(T, '#2a2834'), carpet = std(T, '#2a2440', { roughness: 0.95 }), steel = std(T, '#8a909a', { roughness: 0.3, metalness: 0.75 }), blk = std(T, '#16151c', { roughness: 0.5 }), cloth = std(T, '#f4f0e8', { roughness: 0.9 }), gold = std(T, '#e2b456', { roughness: 0.3, metalness: 0.7 }), wallM = std(T, '#1a1828');
  k.box(18, 0.1, 14, carpet, 0, -0.05, 2, { r: 0, cls: 'silhouette' });
  k.box(8.4, SY, 3.4, stage, 0, SY / 2, -0.9, { r: 0.01 }); const led = new T.Mesh(new T.BoxGeometry(8.4, 0.05, 0.02), basic(T, LIME)); led.position.set(0, SY - 0.06, 0.81); ghost(led); g.add(led);
  for (let i = 0; i < 3; i++) k.box(1.6, 0.17 * (i + 1), 0.32, edge, 0, 0.085 * (i + 1), 1.3 - i * 0.32 + 0.0, { r: 0.01 });
  // the LED wall: WORLD CHAMPIONS 2009, laurels, twinkling stars (a scrolling sparkle layer)
  k.box(18, 7, 0.2, wallM, 0, 3.5, BZ - 0.4, { r: 0, cast: false });
  const lw = canvasTex(T, 1536, 768, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h * 0.45, 40, w / 2, h / 2, w * 0.6); gr.addColorStop(0, '#2a3a8a'); gr.addColorStop(1, '#0a0c24'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e2b456'; for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const a = PI / 2 + s * (0.3 + i * 0.24), r = 300; x.save(); x.translate(w / 2 + Math.cos(a) * r * 1.5, h * 0.5 + Math.sin(a) * r * 0.8 - 40); x.rotate(a + s * 0.9); x.beginPath(); x.ellipse(0, 0, 46, 16, 0, 0, TAU); x.fill(); x.restore(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(150); x.lineWidth = 18; x.strokeStyle = '#0a0c24'; x.strokeText('WORLD', w / 2, h * 0.32); x.fillStyle = '#ffffff'; x.fillText('WORLD', w / 2, h * 0.32);
    x.font = font(130); x.strokeText('CHAMPIONS', w / 2, h * 0.52); x.fillStyle = LIME; x.fillText('CHAMPIONS', w / 2, h * 0.52); x.font = font(96); x.fillStyle = '#e2b456'; x.fillText('2009', w / 2, h * 0.7); });
  const lwm = k.mesh(new T.PlaneGeometry(7.2, 3.6), screen(T, lw, 0.95), 0, 2.6, BZ - 0.28, { ink: 'none', cast: false }); lwm.userData.noCheck = true;
  const twk = canvasTex(T, 512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); const r = K.rng(5); for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, s = 2 + r() * 6; x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(cx, cy - s * 2); x.lineTo(cx + s * 0.5, cy); x.lineTo(cx, cy + s * 2); x.lineTo(cx - s * 0.5, cy); x.fill(); x.beginPath(); x.moveTo(cx - s * 2, cy); x.lineTo(cx, cy + s * 0.5); x.lineTo(cx + s * 2, cy); x.lineTo(cx, cy - s * 0.5); x.fill(); } });
  twk.wrapS = twk.wrapT = T.RepeatWrapping; const twm = new T.Mesh(new T.PlaneGeometry(7.2, 3.6), new T.MeshBasicMaterial({ map: twk, transparent: true, toneMapped: false, depthWrite: false })); twm.position.set(0, 2.6, BZ - 0.27); ghost(twm); g.add(twm);
  k.box(7.5, 0.15, 0.1, blk, 0, 4.47, BZ - 0.28, { r: 0.01, cast: false }); k.box(7.5, 0.15, 0.1, blk, 0, 0.73, BZ - 0.28, { r: 0.01, cast: false });
  // trusses (two towers and a beam) with lamps
  const truss = (x0, y0, z0, x1, y1, z1) => { const a = new T.Vector3(x0, y0, z0), b = new T.Vector3(x1, y1, z1), d = b.clone().sub(a), L = d.length(); const grp = new T.Group(); grp.position.copy(a); grp.lookAt(b); g.add(grp); const tk = makeKit(T, grp);
    for (const [u, v] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) tk.cyl(0.025, 0.025, L, steel, u, v, L / 2, { rot: [PI / 2, 0, 0], seg: 8, cast: false }); for (let i = 0; i < L / 0.45; i++) tk.cyl(0.012, 0.012, 0.42, steel, 0, 0, i * 0.45 + 0.2, { rot: [0.78, 0, 0], seg: 6, cast: false }); };
  truss(-4.4, 0, BZ + 0.3, -4.4, 5.2, BZ + 0.3); truss(4.4, 0, BZ + 0.3, 4.4, 5.2, BZ + 0.3); truss(-4.6, 5.0, BZ + 0.3, 4.6, 5.0, BZ + 0.3);
  const CANS = []; for (const x of [-3.2, -1.6, 0, 1.6, 3.2]) { const c = k.group(x, 4.7, BZ + 0.3, 0); const ck = makeKit(T, c); const body = ck.cyl(0.14, 0.12, 0.34, blk, 0, -0.15, 0.05, { rot: [-0.7, 0, 0], seg: 14 }); void body; const b = new T.Mesh(new T.CircleGeometry(0.11, 16), basic(T, '#fff2d8')); b.position.set(0, -0.27, 0.2); b.rotation.x = 0.85; ghost(b); c.add(b); CANS.push(b); }
  // a lectern, plinth for the trophy, round tables at the sides
  { const lc = k.group(-2.6, SY, -0.2, 0.3); const lk = makeKit(T, lc); lk.box(0.6, 1.1, 0.45, std(T, '#e8e4dc', { roughness: 0.4 }), 0, 0.55, 0, { r: 0.02 }); lk.box(0.66, 0.05, 0.5, gold, 0, 1.12, -0.02, { r: 0.01, rot: [0.2, 0, 0] }); lk.tube([[0.15, 1.15, 0], [0.12, 1.35, 0.1], [0.05, 1.42, 0.18]], 0.007, blk, { cast: false }); }
  for (const [x, z] of [[-4.9, 1.9], [4.9, 1.9], [-6.2, 3.6], [6.2, 3.6]]) { const tb = k.group(x, 0, z, 0); const tk = makeKit(T, tb); tk.cyl(0.75, 0.8, 0.74, cloth, 0, 0.37, 0, { seg: 28 }); tk.cyl(0.06, 0.08, 0.3, gold, 0, 0.89, 0, { seg: 12 }); for (let i = 0; i < 5; i++) tk.sph(0.06, std(T, ['#e04a8a', '#ffd23a', '#ffffff'][i % 3], { roughness: 0.6 }), Math.cos(i * 1.3) * 0.08, 1.07, Math.sin(i * 1.3) * 0.08);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; tk.box(0.42, 0.9, 0.42, std(T, '#d8c8a8'), Math.cos(a) * 1.05, 0.45, Math.sin(a) * 1.05, { r: 0.04, rot: [0, -a, 0] }); } }
  // confetti: 360 paper squares from two cannons (x -3.4, 3.4 at the stage front) fired at userData.burst, then fluttering down
  const NC = 360, conf = new T.InstancedMesh(new T.PlaneGeometry(0.06, 0.04), new T.MeshStandardMaterial({ roughness: 0.6, side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.15 }), NC); conf.frustumCulled = false; ghost(conf); conf.castShadow = false; g.add(conf);
  const CC = ['#ffd23a', '#c8f03c', '#ffffff', '#e04a8a', '#3ab8ff', '#e2b456'].map(c => new T.Color(c)); for (let i = 0; i < NC; i++) conf.setColorAt(i, CC[i % CC.length]);
  const cannons = []; for (const s of [-1, 1]) { const c = k.group(s * 2.4, SY, 0.4, 0); const ck = makeKit(T, c); ck.box(0.3, 0.2, 0.3, blk, 0, 0.1, 0, { r: 0.02 }); ck.cyl(0.08, 0.11, 0.5, steel, 0, 0.4, 0, { rot: [0, 0, -s * 0.35], seg: 14 }); cannons.push(c); }
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P3 = new T.Vector3(), S3 = new T.Vector3(1, 1, 1);
  const confetti = (t) => { const t0 = g.userData.burst; if (t0 === undefined || t < t0) { conf.visible = false; return; } conf.visible = true;
    for (let i = 0; i < NC; i++) { const s = i % 2 ? 1 : -1, d = hash(i) * 0.5, tau = t - t0 - d; if (tau < 0) { M4.makeScale(0, 0, 0); conf.setMatrixAt(i, M4); continue; }
      let x, y, z; if (i % 4 < 2) { const vx = -s * (0.8 + 2.0 * hash(i + 3)), vy = 5.0 + 2.5 * hash(i + 7), vz = (hash(i + 11) - 0.6) * 2.0, Tu = 0.5 + 0.2 * hash(i + 13), up = Math.min(tau, Tu), down = Math.max(0, tau - Tu);
        x = s * 2.4 + vx * up + 0.3 * vx / Math.abs(vx) * down * 0.3 + 0.2 * Math.sin(tau * 3 + i); y = SY + 0.6 + vy * up - 0.5 * (vy / Tu) * up * up - (0.5 + 0.35 * hash(i + 17)) * down; z = 0.4 + vz * up + 0.12 * Math.cos(tau * 2.3 + i); }
      else { x = (hash(i + 29) - 0.5) * 4.2 + 0.25 * Math.sin(tau * 2.6 + i); z = -1.6 + 2.4 * hash(i + 31) + 0.1 * Math.cos(tau * 2 + i); y = 4.4 + 0.6 * hash(i + 37) - (0.75 + 0.4 * hash(i + 41)) * tau; }
      const floorY = Math.abs(x) < 4.2 && z > -2.6 && z < 0.8 ? SY + 0.004 : 0.004, land = y <= floorY; if (land) y = floorY;
      E.set(land ? -PI / 2 : tau * (3 + 4 * hash(i + 19)) + i, land ? hash(i) * TAU : tau * (2 + 3 * hash(i + 23)), land ? 0 : tau * 1.7); Q.setFromEuler(E); P3.set(x, y, z); M4.compose(P3, Q, S3); conf.setMatrixAt(i, M4); }
    conf.instanceMatrix.needsUpdate = true; };
  const update = (t) => { twk.offset.set(frac(t * 0.03), frac(t * 0.05)); twm.material.opacity = 0.6 + 0.4 * Math.sin(t * 3); CANS.forEach((b, i) => b.material.color.setScalar(0.8 + 0.2 * Math.sin(t * 4 + i * 1.7))); confetti(t); };
  const marks = { winner: new T.Vector3(0.0, SY, 0.0), hug: new T.Vector3(-2.0, SY, 0.15), staff: [new T.Vector3(-1.2, SY, -0.9), new T.Vector3(1.25, SY, -0.85), new T.Vector3(2.3, SY, -0.4), new T.Vector3(-2.6, SY, -1.3)], stageY: SY };
  return done(g, { indoors: true, bg: new T.Color('#0a0a16'), wind: [], update, marks, classes: { paint: [stage, edge, blk, wallM], cloth: [carpet, cloth], metal: [steel, gold] }, mirror: [stage] }); }

// ---- the team HQ atrium (LOOK 'gallery') -----------------------------------------------------------------------------------
export async function lobby(T, A) { const g = new T.Group(); g.name = 'lobby09'; const k = makeKit(T, g), BZ = -3.6, HH = 6.2;
  const floor = std(T, '#e2e2e0', { roughness: 0.18 }), wall = std(T, '#eceae4'), wallD = std(T, '#5a5e68'), steel = std(T, '#b8bec8', { roughness: 0.25, metalness: 0.8 }), blk = std(T, '#1e1f26', { roughness: 0.45 }), glassC = std(T, '#2a2c34', { roughness: 0.2 }), wood = std(T, '#a8784a', { roughness: 0.45 }), plant = std(T, '#3a8a4a', { roughness: 0.7 });
  k.box(16, 0.1, 12, floor, 0, -0.05, 1.6, { r: 0, cls: 'silhouette' });
  k.box(16, HH, 0.14, wall, 0, HH / 2, BZ - 0.07, { r: 0, cast: false }); k.box(16, 0.5, 0.06, wallD, 0, 0.25, BZ + 0.03, { r: 0, cast: false });
  for (const x of [-5.6, 5.6]) k.box(0.14, HH, 8, wall, x, HH / 2, BZ + 4, { r: 0, cast: false });
  k.box(16, 0.12, 12, std(T, '#d8d8d4'), 0, HH, 1.6, { r: 0, cast: false }); for (const x of [-3, 0, 3]) { const s = new T.Mesh(new T.BoxGeometry(0.2, 0.04, 6), basic(T, '#f4f8ff')); s.position.set(x, HH - 0.08, 0); ghost(s); g.add(s); }
  // the team sign: a board on a pivot; front BRAWN in plain letters, back (drawn upside down) a plain silver car
  const front = canvasTex(T, 1600, 600, (x, w, h) => { x.fillStyle = '#f8f8f4'; x.fillRect(0, 0, w, h); x.fillStyle = INKC; x.font = font(330); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BRAWN', w / 2, h / 2 - 20); x.fillStyle = LIME; x.fillRect(w * 0.15, h - 110, w * 0.7, 40); });
  const back = canvasTex(T, 1600, 600, (x, w, h) => { x.translate(w, h); x.rotate(PI); x.translate(0, 100); const gr = x.createLinearGradient(0, -100, 0, h - 100); gr.addColorStop(0, '#3a3e48'); gr.addColorStop(1, '#1e2028'); x.fillStyle = gr; x.fillRect(0, -100, w, h);
    const sg = x.createLinearGradient(0, 110, 0, 300); sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.5, '#b8bec8'); sg.addColorStop(1, '#7a808a'); x.fillStyle = sg; x.strokeStyle = INKC; x.lineWidth = 10; x.lineJoin = 'round';
    x.beginPath(); [[300, 290], [300, 140], [420, 140], [420, 200], [640, 200], [760, 140], [880, 140], [960, 200], [1300, 240], [1320, 290]].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); x.stroke();
    for (const cx of [470, 1160]) { x.fillStyle = INKC; x.beginPath(); x.arc(cx, 290, 70, 0, TAU); x.fill(); x.fillStyle = '#8a909a'; x.beginPath(); x.arc(cx, 290, 30, 0, TAU); x.fill(); } });
  const sign = new T.Group(); sign.position.set(0, 3.9, BZ + 0.3); g.add(sign); const SW = 2.6, SH = 0.975;
  const sf = new T.Mesh(new T.PlaneGeometry(SW, SH), new T.MeshStandardMaterial({ map: front, roughness: 0.5, emissive: '#ffffff', emissiveMap: front, emissiveIntensity: 0.25 })); sf.position.z = 0.051; sign.add(sf);
  const sb = new T.Mesh(new T.PlaneGeometry(SW, SH), new T.MeshStandardMaterial({ map: back, roughness: 0.4, metalness: 0.2, emissive: '#ffffff', emissiveMap: back, emissiveIntensity: 0.2 })); sb.rotation.y = PI; sb.position.z = -0.051; sign.add(sb);
  { const sk = makeKit(T, sign); sk.box(SW + 0.08, SH + 0.08, 0.09, blk, 0, 0, 0, { r: 0.02, cast: false }); } mark(sign, { noCheck: true }); sf.userData.noInk = sb.userData.noInk = true;
  for (const s of [-1, 1]) { k.box(0.1, 0.1, 0.32, steel, s * (SW / 2 + 0.08), 3.9, BZ + 0.16, { r: 0.01, cast: false }); k.cyl(0.07, 0.07, 0.06, steel, s * (SW / 2 + 0.03), 3.9, BZ + 0.3, { rot: [0, 0, PI / 2], seg: 14, cast: false }); }
  // the car turntable and a rope barrier
  const PZ = -1.0, tt = k.group(0, 0, PZ, 0); const tk = makeKit(T, tt); tk.cyl(2.7, 2.75, 0.12, glassC, 0, 0.06, 0, { seg: 64 }); const ringT = new T.Mesh(new T.TorusGeometry(2.72, 0.02, 6, 64), basic(T, LIME)); ringT.rotation.x = PI / 2; ringT.position.y = 0.1; ghost(ringT); tt.add(ringT);
  for (let i = 0; i < 6; i++) { const a = PI * 0.15 + i / 5 * PI * 0.7, x = Math.cos(a) * 3.3, z = PZ + Math.sin(a) * 3.3; k.cyl(0.035, 0.035, 0.9, steel, x, 0.45, z, { seg: 10 }); k.cyl(0.14, 0.14, 0.03, steel, x, 0.015, z, { seg: 16 }); k.sph(0.05, steel, x, 0.92, z); }
  { const pts = []; for (let i = 0; i <= 30; i++) { const a = PI * 0.15 + i / 30 * PI * 0.7; pts.push([Math.cos(a) * 3.3, 0.84 - 0.06 * Math.abs(Math.sin(i / 6 * PI)), PZ + Math.sin(a) * 3.3]); } k.tube(pts, 0.018, std(T, '#8a2a34', { roughness: 0.7 }), { cast: false, segs: 60 }); }
  // the trophy cabinet (back wall, x 3.0..4.6): 8 lit niches, 4 rows of 2 (a tall case for the portrait frame), and the counter screen beside it
  const CX = 3.8, CY = 2.0, cab = k.group(CX, 0, BZ + 0.25, 0); const ck = makeKit(T, cab); ck.box(1.7, 3.5, 0.4, blk, 0, 1.75, 0, { r: 0.02 }); const NICHE = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) { const x = -0.38 + i * 0.76, y = 0.75 + r * 0.72; const bk = new T.Mesh(new T.PlaneGeometry(0.66, 0.62), basic(T, '#e8eef8')); bk.position.set(x, y + 0.02, 0.205); ghost(bk); cab.add(bk);
    ck.box(0.7, 0.03, 0.32, steel, x, y - 0.29, 0.36, { r: 0.004, cast: false }); for (const s2 of [-1, 1]) ck.box(0.03, 0.64, 0.32, blk, x + s2 * 0.35, y + 0.02, 0.36, { r: 0.004, cast: false }); NICHE.push(new T.Vector3(x, y - 0.275, 0.38)); }
  ck.box(1.7, 0.06, 0.34, blk, 0, 0.75 + 4 * 0.72 - 0.33, 0.37, { r: 0.01, cast: false });
  const CUPS = NICHE.map((p, i) => { const c = smallCup(T, i); c.position.copy(p); c.visible = false; cab.add(c); return c; });
  const ctr = [...Array(9)].map((_, n) => canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#0e1220'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4c8d0'; x.font = font(64); x.textAlign = 'center'; x.fillText('TITLES', w / 2, 100); x.fillStyle = '#ffffff'; x.font = font(300); x.textBaseline = 'middle'; x.fillText(String(n), w / 2, 300); x.textBaseline = 'alphabetic'; if (n >= 8) { x.fillStyle = '#ffd23a'; x.font = font(52); x.fillText('IN A ROW', w / 2, 470); } }));
  const ctrS = k.mesh(new T.PlaneGeometry(0.9, 0.9), screen(T, ctr[0], 0.95), CX - 1.45, 2.4, BZ + 0.05, { ink: 'none', cast: false }); ctrS.userData.noCheck = true; k.box(0.98, 0.98, 0.06, blk, CX - 1.45, 2.4, BZ + 0.02, { r: 0.02, cast: false });
  // dressing: a reception desk (left), plants, a bench, a photo wall
  { const rd = k.group(-4.0, 0, -1.6, 0.4); const rk = makeKit(T, rd); rk.box(2.2, 1.05, 0.7, wood, 0, 0.525, 0, { r: 0.03 }); rk.box(2.26, 0.05, 0.76, steel, 0, 1.075, 0, { r: 0.01 }); rk.box(2.2, 0.08, 0.02, std(T, LIME), 0, 0.82, 0.36, { r: 0 }); }
  for (const [x, z] of [[-5.0, 0.6], [5.0, -1.4]]) { const pl = k.group(x, 0, z, 0); const pk = makeKit(T, pl); pk.cyl(0.3, 0.24, 0.6, blk, 0, 0.3, 0, { seg: 18 }); for (let i = 0; i < 12; i++) { const a = i * 2.3; pk.sph(0.26, plant, Math.cos(a) * 0.2, 0.85 + (i % 4) * 0.25, Math.sin(a) * 0.2, { s: [1, 1.5, 1] }); } }
  const ph = canvasTex(T, 900, 600, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ab4e0'); gr.addColorStop(0.6, '#d8e4ec'); gr.addColorStop(0.61, '#4a4e58'); gr.addColorStop(1, '#2a2c34'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#f4f4f0'; x.beginPath(); x.moveTo(180, 470); x.lineTo(240, 400); x.lineTo(560, 400); x.lineTo(720, 450); x.lineTo(740, 480); x.closePath(); x.fill(); x.fillStyle = LIME; x.fillRect(260, 430, 380, 14); x.fillStyle = INKC; for (const cx of [270, 640]) { x.beginPath(); x.arc(cx, 480, 44, 0, TAU); x.fill(); } });
  k.box(2.2, 1.46, 0.04, printed(T, ph), -3.2, 2.4, BZ + 0.04, { r: 0.006, cast: false });
  const turn = (t) => 0.14 * t;
  const update = (t) => { tt.rotation.y = turn(t); };
  let lastN = -1; g.userData_set = ({ flip = 0, n = 0 } = {}) => { sign.rotation.x = PI * ease(0, 1, flip) + 0.06 * Math.sin(PI * clamp(flip)); CUPS.forEach((c, i) => { const k2 = clamp((n - i) / 0.55); c.visible = k2 > 0.01; const s = k2 < 0.7 ? 1.25 * k2 / 0.7 : 1.25 - 0.25 * (k2 - 0.7) / 0.3; c.scale.setScalar(Math.max(0.001, s)); });
    const ni = Math.max(0, Math.min(8, Math.floor(n + 0.25))); if (ni !== lastN) { ctrS.material.map = ctr[ni]; lastN = ni; } };
  const marks = { plinth: new T.Vector3(0, 0.12, PZ), sign: new T.Vector3(0, 3.9, BZ + 0.3), cabinet: new T.Vector3(CX, CY, BZ + 0.65), counter: new T.Vector3(CX - 1.45, 2.4, BZ + 0.08), fans: [new T.Vector3(2.9, 0, -2.0), new T.Vector3(4.6, 0, -1.9)], look: [new T.Vector3(-1.9, 0, 1.0), new T.Vector3(1.9, 0, 1.1)] };
  const out = done(g, { indoors: true, bg: new T.Color('#d8dade'), wind: [], update, turn, marks, cups: CUPS, classes: { marble: [floor], wall: [wall, wallD], metal: [steel], paint: [blk, glassC], wood: [wood], cloth: [plant] }, mirror: [floor] });
  out.userData.set = g.userData_set; out.userData.set({}); return out; }
