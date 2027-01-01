// band1982b.js: second-half sets and props for ep 081 "He scored a touchdown through a marching band" (agent B, beats 6-11).
// Studio-finish sets: every set's userData carries kind, classes + mirror for studio.js wrap, marks, update(t, s) / state(o).
// 1 unit = 1 m, y up, floor y = 0, the camera side is +z, people face +z. Every setter is a pure function of its arguments (frames
// render out of order): call the set's state({...}) EVERY frame from the act (state({}) puts it back to rest).
// NO real logos or marks: the two colleges are the plain words BEARS (blue and gold) and REDS (plain red); the radio station is the
// invented "RADIO 81"; every person is generic.
//
//   import * as BB from '../../prototypes/ricks-look/band1982b.js';
// ---- LIGHT (copy into the page's LOOK table before makeEnv: for k of BB.looks(THREE, X.LOOK) X.LOOK[k] ??= ...) ----
//   press82 (the radio booth: low November sun from the field side rakes in under the roof), field82 (a golden late-autumn afternoon
//   on the field), pitch (a bright park afternoon for the football analogy), den82 (a living room today: one window, a warm lamp).
// ---- SETS (Groups for X.addSet) ----
//   BB.pressBox(T)  the 1982 radio booth at the top of the stand, open to the field at +z: desk (top y 0.78, front z 0.62) with a
//     broadcast mixer, a monitor, spotting boards, the caller's desk mic stand (marks.mic = clip point), a rolling chair behind the
//     caller (state.chair = how far it has rolled back, m), an ON AIR lamp, pennants; outside the open window the stand falls away
//     with a crowd of cards, the field far below and the far stand. marks: caller (stands behind the desk, faces +z), spotter,
//     mic (clip point of the stand, world via wp), desk (y, z of the top front edge), chair.
//     state({ t, cheer 0..1, stand 0..1, chair }) each frame; userData.cam = the page camera (crowd cards face it).
//   BB.endZone(T)   the end zone of a 1982 concrete-bowl stadium: grass with mow stripes, yard lines along x every 5 yards (z > 0
//     is the field, the goal line at z 0, the end line at z -9.14), the end zone painted blue with BEARS in gold, a yellow gooseneck
//     goal post on the end line, a concrete bowl behind it (z -13 .. -40) packed with crowd cards, an electronic scoreboard on top
//     (userData.board, see board()), sideline benches. marks: goal (goal-line centre), ref, board (centre of the board face),
//     band [8] (scattered band members), reds [4] (red players who ran on: start and end pairs in marks.redRun), path (the ball's
//     route: list of Vector3 from the last throw to the end zone), troma (where the trombonist lies), hats [5] (hats on the grass).
//     state({ t, cheer, stand, board: { home, away, from, k, clock } }) each frame.
//   BB.pitch(T, A)  a park football pitch: striped grass, a goal (posts x +-3.66, bar y 2.44) with a net that bulges
//     (state({ bulge 0..1, at: [x, y] })), trees, a fence, houses. marks: goal (goal-line centre), spot.
//   BB.den(T)       a living room today: a big wall TV on the back wall (z -2.45, screen centre marks.tv, 2.0 x 1.12) showing the
//     replay (state({ t, replay: { zoom 0..1, ring 0..1, down 0..1 } })), a sofa, a lamp, pennants (plain BEARS / REDS), a window.
//     marks: fanL, fanR (two arguing fans in front of the sofa), tv.
// ---- PROPS ----
//   BB.handMic(T)      a big 1980s stick mic with a foam ball (origin at the grip centre, head along +y). userData.head (local).
//   BB.micStand(T)     a desk stand with a clip (origin at the base). userData.clip (local clip point).
//   BB.headset(T, c)   puts a broadcast headset on a makeSticky character's head (call once; it turns with the head).
//   BB.trombone(T)     a brass trombone (origin at the left-hand brace, bell and slide along +z, slide below the bell):
//     userData.set({ bend 0..1 (the slide folds down and twists, the bell dents) }), userData.grip = { l, r } (local, straight),
//     userData.gripAt('l' | 'r') = world grip points for the current bend.
//   BB.shako(T, col)   a band hat with a plume (origin at the brim centre), for hats lying on the grass.
//   BB.snare(T)        a marching snare drum on a sling (origin at its centre).
//   BB.football(T)     an American football (origin at the centre, long axis z).  BB.soccerBall(T, r) a park ball.
//   BB.ballPath(T, pts) a glowing path along pts (Vector3 list, set-local y ~0.05): userData.set({ k 0..1 drawn, glow }).
//     userData.at(k) = point along the path (local), userData.len = length.
//   BB.ring(T, col)    a flat glowing ring for the grass under a person: userData.set({ k 0..1 pop, pulse t }).
//   BB.board(T)        the electronic scoreboard face (8.4 x 4.2, faces +z, origin centre): userData.set({ home, away, from: [h, a],
//     k (0..1: the changed digits flicker over to the new score), clock, flash }).
//   BB.qmark(T)        a big "?" card.  BB.tag(T, txt, col) a floating word tag (faces +z).
// ---- PEOPLE (makeSticky specs; BB.dress(T, c, kind) once after makeSticky: 'cap' puts a bill on a flatcap) ----
//   callerSpec() (the radio caller: tan plaid sport coat, tie, glasses, moustache, grey hair; then BB.headset), spotterSpec(),
//   refSpec() (white with black vertical stripes, white cap: dress 'cap'), footballerSpec() (park footballer, green kit),
//   fanSpec(i) (0 blue-and-gold jersey, 1 red jersey, today), and stand-ins for agent A's people: bandStandSpec(i),
//   playerStandSpec(side 'blue' | 'red', i), tromStandSpec().
import * as K from './kit.js';
import { makeKit } from './interiors.js';
import * as BP from './ballpark1938.js';
import * as BR from './blueridge.js';

const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const INKC = '#17121c', BLUE = '#1f3c88', GOLD = '#e8b530', RED = '#c4202a', CREAM = '#f4efe2';
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const noChk = (g) => { g.traverse(q => (q.userData.noCheck = true)); return g; };
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px) => `800 ${px}px Poppins, Arial Black, sans-serif`;
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.75, ...o.m });
const V3 = (T, x, y, z) => new T.Vector3(x, y, z);
const C = new WeakMap(), cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const keep = (o) => { o.userData.keep = true; return o; };

// ================================================================ LIGHT kinds ===========================================
export function looks(T, LOOK) { const vn = (x, y, z) => new T.Vector3(x, y, z).normalize(), out = {};
  const day = LOOK.day || {}, room = LOOK.room || {};
  const strip = (q) => { const { key, ...r } = q; void key; return r; };
  out.press82 = { ...strip(day), base: 'day', exp: 0.98, dir: vn(0.45, 0.42, 0.78), sun: [3.8, 3.0, 2.2], amb: [[0.42, 0.44, 0.58], [0.26, 0.22, 0.2]], haze: 0, dust: 0.45,
    cast: { tint: [1.0, 0.92, 0.82], amb: '#9a8aa8', rim: '#ffdc98', lit: [1.52, 1.28, 1.02], shade: [0.55, 0.47, 0.66], side: 0.28, form: 0.95 } };
  out.field82 = { ...strip(day), base: 'day', fog: ['#e6cfae', 90, 520], exp: 0.95, dir: vn(0.7, 0.42, 0.45), sun: [4.0, 3.1, 2.1], amb: [[0.50, 0.52, 0.70], [0.30, 0.26, 0.22]], haze: 0, dust: 0.25,
    cast: { tint: [1.0, 0.92, 0.8], amb: '#a08aa8', rim: '#ffd890', lit: [1.55, 1.3, 1.02], shade: [0.57, 0.48, 0.68], side: 0.27, form: 0.95 } };
  out.pitch = { ...strip(day), base: 'day', exp: 0.93, dir: vn(0.6, 0.66, 0.45), sun: [3.6, 3.2, 2.5], dust: 0.0 };
  out.den82 = { ...strip(room), base: 'dusk', fog: ['#b0a0a4', 25, 90], exp: 1.02, dir: vn(0.55, 0.45, 0.7), sun: [2.6, 2.0, 1.5], amb: [[0.40, 0.36, 0.44], [0.24, 0.18, 0.16]], haze: 0.04, dust: 0.35,
    windows: [{ c: [2.2, 1.6, -2.44], w: 1.3, h: 1.2, col: [1.2, 1.0, 0.85] }], bounce: { p: [0, 0.4, 0.5], col: [0.7, 0.45, 0.3] },
    cast: { tint: [0.98, 0.89, 0.8], amb: '#907ca8', rim: '#ffd6a0', lit: [1.45, 1.18, 0.95], shade: [0.52, 0.44, 0.64], side: 0.3, form: 0.95 } };
  return out; }

// ================================================================ PEOPLE ================================================
export const callerSpec = () => ({ bean: true, seed: 8101, hat: 'none', hair: '#b8b2a8', hairStyle: 'side', glasses: true, tache: true, tacheC: '#8a8278', brows: 'thick', browC: '#6a6258', wide: 1.06,
  costume: { base: '#f4eedc', coat: '#a87a4a', lapels: '#7e5632', cravat: '#2a4a9a', buttons: '#3a2a1a', trousers: '#5a4a3c', seed: 8101 }, sleeve: '#a87a4a', legC: '#4a3c30', shoe: '#2a1a14' });
export const spotterSpec = () => ({ bean: true, seed: 8102, hat: 'flatcap', hatC: BLUE, hair: '#3a2416', hairStyle: 'side', brows: 'thick',
  costume: { base: '#e8e0c8', vest: '#2a4a9a', buttons: GOLD, trousers: '#3a3a48', seed: 8102 }, sleeve: '#e8e0c8', legC: '#3a3a48', shoe: '#2a1a14' });
export const refSpec = () => ({ bean: true, seed: 8103, hat: 'flatcap', hatC: '#f6f6f2', hair: '#5a3a22', hairStyle: 'side', brows: 'thick', tache: true, tacheC: '#4a3020',
  costume: { base: '#f8f8f4', vstripes: '#17121c', collar: '#17121c', trousers: '#f2f2ee', belt: '#17121c', buckle: '#d8d8d8', seed: 8103 }, sleeve: '#f8f8f4', legC: '#17121c', shoe: '#17121c' });
export const footballerSpec = () => ({ bean: true, seed: 8104, hat: 'none', hair: '#3a2416', hairStyle: 'side', brows: 'thick',
  costume: { base: '#2f9a4a', collar: '#f4f4f0', trousers: '#f4f4f0', seed: 8104 }, sleeve: '#2f9a4a', legC: '#2f9a4a', shoe: '#17121c' });
export const fanSpec = (i = 0) => i % 2 === 0
  ? { bean: true, seed: 8110 + i, hat: 'flatcap', hatC: BLUE, hair: '#5a3a22', hairStyle: 'side', brows: 'thick', stubble: true, costume: { base: BLUE, collar: GOLD, trousers: '#3a5a8a', seed: 8110 + i }, sleeve: BLUE, legC: '#3a5a8a', shoe: '#f4f1ea' }
  : { bean: true, seed: 8110 + i, hat: 'flatcap', hatC: RED, hair: '#1a1214', hairStyle: 'side', glasses: true, brows: 'thick', costume: { base: RED, collar: '#f4f4f0', trousers: '#2a2e3a', seed: 8110 + i }, sleeve: RED, legC: '#2a2e3a', shoe: '#17121c' };
// stand-ins for agent A's people (band1982.js): used only when the page has none
export const bandStandSpec = (i = 0) => ({ bean: true, seed: 8120 + i, hat: 'kepi', hatC: RED, trimC: '#f4f0e6', hair: ['#3a2416', '#c8944a', '#1a1214', '#6a3a1e'][i % 4], hairStyle: 'side', brows: 'thick',
  costume: { base: RED, braces: '#f4f0e6', buttons: GOLD, trousers: '#f4f0e6', seed: 8120 + i }, sleeve: RED, legC: '#f4f0e6', shoe: '#17121c' });
export const tromStandSpec = () => ({ ...bandStandSpec(9), seed: 8130, glasses: true });
export const playerStandSpec = (side = 'blue', i = 0) => ({ bean: true, seed: 8140 + i + (side === 'red' ? 20 : 0), hat: 'm1', hatC: side === 'red' ? RED : GOLD, hair: '#2a1a12', hairStyle: 'side', wide: 1.1, brows: 'thick',
  costume: side === 'red' ? { base: RED, patch: '#ffffff', trousers: '#f4f4f0', seed: 8160 + i } : { base: BLUE, patch: GOLD, trousers: GOLD, seed: 8140 + i },
  sleeve: side === 'red' ? RED : BLUE, legC: side === 'red' ? RED : BLUE, shoe: '#17121c' });
export function dress(T, c, kind) { if (kind === 'cap') BP.capBill(T, c, {}); return c; }

// ================================================================ PROPS ================================================
const brassM = (T) => cache(T, 'brass', () => std(T, '#d8a83a', { roughness: 0.28, metalness: 0.85 }));
const chromeM = (T) => cache(T, 'chrome', () => std(T, '#c8ccd4', { roughness: 0.25, metalness: 0.9 }));
const blackM = (T) => cache(T, 'black', () => std(T, '#1c1a20', { roughness: 0.45 }));

export function handMic(T) { const g = new T.Group(); g.name = 'handMic82'; const k = makeKit(T, g);
  k.cyl(0.02, 0.016, 0.2, blackM(T), 0, 0, 0, { seg: 16 }); k.cyl(0.024, 0.024, 0.03, chromeM(T), 0, 0.1, 0, { seg: 16 });
  const foam = std(T, '#2a5ac8', { roughness: 0.95 }); const f = k.sph(0.05, foam, 0, 0.15, 0, { seg: 18 }); f.scale.set(1, 1.08, 1);
  k.box(0.05, 0.035, 0.004, std(T, '#f4f0e6'), 0, 0.05, 0.02, { r: 0.002 });
  const lab = canvasTex(T, 128, 96, (x, w, h) => { x.fillStyle = '#f4f0e6'; x.fillRect(0, 0, w, h); x.fillStyle = BLUE; x.font = font(36); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('81', w / 2, h / 2 + 2); });
  k.mesh(new T.PlaneGeometry(0.046, 0.032), printed(T, lab), 0, 0.05, 0.0225, { ink: 'none' });
  g.userData.head = V3(T, 0, 0.16, 0); return noChk(g); }
export function micStand(T) { const g = new T.Group(); g.name = 'micStand82'; const k = makeKit(T, g);
  k.cyl(0.08, 0.09, 0.025, blackM(T), 0, 0.012, 0, { seg: 24 }); k.cyl(0.008, 0.008, 0.3, chromeM(T), 0, 0.17, 0, { seg: 10 });
  k.cyl(0.006, 0.006, 0.16, chromeM(T), 0, 0.32, 0.07, { seg: 10, rot: [1.0, 0, 0] }); k.box(0.04, 0.03, 0.03, blackM(T), 0, 0.37, 0.14, { r: 0.006 });
  g.userData.clip = V3(T, 0, 0.37, 0.15); return noChk(g); }
// a broadcast headset in head coordinates (origin = head centre); hidden from the contact and overlap checks
export function headset(T, c) { const R = c.R || 0.27, g = new T.Group(); g.name = 'headset82'; const k = makeKit(T, g), blk = blackM(T), pad = std(T, '#2a2a30', { roughness: 0.9 }), met = chromeM(T);
  const band = new T.Mesh(new T.TorusGeometry(R * 1.0, 0.016, 8, 32, PI), blk); band.position.set(0, R * 0.08, -0.02); g.add(band);
  for (const s of [-1, 1]) { k.cyl(0.085, 0.085, 0.06, pad, s * R * 1.02, R * 0.02, -0.01, { rot: [0, 0, PI / 2], seg: 20 }); k.cyl(0.05, 0.05, 0.02, met, s * R * 1.07, R * 0.02, -0.01, { rot: [0, 0, PI / 2], seg: 16 }); }
  const boom = k.tube([[-R * 1.02, -R * 0.02, 0.02], [-R * 0.9, -R * 0.45, 0.14], [-R * 0.4, -R * 0.62, 0.2]], 0.008, blk, { segs: 12 }); void boom;
  k.sph(0.024, std(T, '#2a2a30', { roughness: 0.9 }), -R * 0.36, -R * 0.62, 0.21, { seg: 10 });
  noChk(g); mark(g, { noContact: true }); c.head.add(g); c.headsetG = g; return g; }

export function trombone(T) { const g = new T.Group(); g.name = 'trombone82'; const br = brassM(T);
  const mk = (p) => { const m = new T.Mesh(p.geo, br); m.castShadow = true; m.position.set(...(p.at || [0, 0, 0])); return m; };
  const tube = (pts, r = 0.009) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 24, r, 8, false);
  // the bell section (upper): mouthpiece end at z -0.02 (y 0), back crook at z -0.34, bell tube forward at y 0.09 to the flare
  const body = new T.Group(); g.add(body);
  body.add(mk({ geo: tube([[0, 0, 0.06], [0, 0, -0.34]]) }));
  body.add(mk({ geo: tube([[0, 0, -0.34], [0, 0.02, -0.4], [0, 0.07, -0.4], [0, 0.09, -0.34]]) }));
  body.add(mk({ geo: tube([[0, 0.09, -0.34], [0, 0.09, 0.3]], 0.011) }));
  const bell = new T.Mesh(new T.LatheGeometry([[0.012, 0], [0.016, 0.06], [0.026, 0.13], [0.05, 0.2], [0.1, 0.25], [0.112, 0.26], [0.104, 0.262]].map(([a, b]) => new T.Vector2(a, b)), 28), new T.MeshStandardMaterial({ color: '#d8a83a', roughness: 0.28, metalness: 0.85, side: T.DoubleSide }));
  bell.rotation.x = PI / 2; bell.position.set(0, 0.09, 0.3); bell.castShadow = true; body.add(bell);
  body.add(mk({ geo: new T.CylinderGeometry(0.006, 0.006, 0.09, 8), at: [0, 0.045, 0.02] }));   // the brace the left hand holds
  body.add(mk({ geo: new T.CylinderGeometry(0.014, 0.008, 0.05, 10).rotateX(PI / 2), at: [0, 0, -0.045] }));   // mouthpiece
  // the slide (lower): two tubes forward to a U-bend, a cross bar the right hand holds; it folds at z 0.22 when bent
  const slide = new T.Group(); slide.position.set(0, 0, 0.06); g.add(slide);
  const sA = mk({ geo: tube([[0, 0, 0], [0, 0, 0.62]], 0.0085) }), sB = mk({ geo: tube([[0, -0.075, 0], [0, -0.075, 0.62]], 0.0085) }); slide.add(sA, sB);
  slide.add(mk({ geo: tube([[0, 0, 0.62], [0, -0.01, 0.66], [0, -0.065, 0.66], [0, -0.075, 0.62]], 0.0095) }));
  slide.add(mk({ geo: new T.CylinderGeometry(0.006, 0.006, 0.075, 8), at: [0, -0.0375, 0.36] }));
  const fold = new T.Group(); fold.position.set(0, 0, 0.22); slide.add(fold); [sA, sB].forEach(s => s.visible = true);
  const sA2 = mk({ geo: tube([[0, 0, 0], [0, 0, 0.4]], 0.0085) }), sB2 = mk({ geo: tube([[0, -0.075, 0], [0, -0.075, 0.4]], 0.0085) }), U2 = mk({ geo: tube([[0, 0, 0.4], [0, -0.01, 0.44], [0, -0.065, 0.44], [0, -0.075, 0.4]], 0.0095) }), bar2 = mk({ geo: new T.CylinderGeometry(0.006, 0.006, 0.075, 8), at: [0, -0.0375, 0.14] });
  fold.add(sA2, sB2, U2, bar2); const straight = slide.children.slice(0, 4), shortA = mk({ geo: tube([[0, 0, 0], [0, 0, 0.22]], 0.0085) }), shortB = mk({ geo: tube([[0, -0.075, 0], [0, -0.075, 0.22]], 0.0085) }); slide.add(shortA, shortB);
  g.userData.set = ({ bend = 0 } = {}) => { const b = clamp(bend), on = b > 0.001; straight.forEach(m => (m.visible = !on)); fold.visible = on; shortA.visible = shortB.visible = on;
    fold.rotation.set(1.0 * b, 0.55 * b, 0.35 * b); bell.scale.set(1 + 0.18 * b, 1, 1 - 0.32 * b); bell.rotation.z = 0.3 * b; };
  let bent = 0; const sb = slide.children[3];
  g.userData.set = ((f) => (o = {}) => { bent = clamp(o.bend ?? 0); f(o); })(g.userData.set);
  g.userData.gripAt = (s) => { g.updateMatrixWorld(true); return s === 'l' ? g.localToWorld(V3(T, 0, 0.045, 0.02)) : (bent > 0.001 ? bar2 : sb).localToWorld(V3(T, 0, 0, 0)); };
  g.userData.set({}); g.userData.grip = { l: V3(T, 0, 0.045, 0.02), r: V3(T, 0, -0.0375, 0.42) };
  mark(g, { noInk: false }); return noChk(g); }
export function shako(T, col = RED) { const g = new T.Group(); g.name = 'shako82'; const k = makeKit(T, g);
  k.cyl(0.115, 0.1, 0.2, std(T, col, { roughness: 0.6 }), 0, 0.1, 0, { seg: 24 }); k.cyl(0.118, 0.118, 0.025, std(T, '#f4f0e6'), 0, 0.19, 0, { seg: 24 });
  k.box(0.16, 0.02, 0.08, blackM(T), 0, 0.01, 0.1, { r: 0.008 }); k.sph(0.035, brassM(T), 0, 0.12, 0.105, { seg: 10 });
  const pl = k.sph(0.05, std(T, '#f8f8f4', { roughness: 0.95 }), 0, 0.27, 0, { seg: 12 }); pl.scale.set(0.7, 1.6, 0.7); return noChk(g); }
export function snare(T) { const g = new T.Group(); g.name = 'snare82'; const k = makeKit(T, g);
  k.cyl(0.19, 0.19, 0.17, std(T, '#f4f0e6', { roughness: 0.4 }), 0, 0, 0, { seg: 28 }); for (const y of [-0.085, 0.085]) k.cyl(0.195, 0.195, 0.02, std(T, RED, { roughness: 0.5 }), 0, y, 0, { seg: 28 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.cyl(0.005, 0.005, 0.17, chromeM(T), Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2, { seg: 6 }); } return noChk(g); }
export function football(T) { const g = new T.Group(); g.name = 'football82'; const k = makeKit(T, g);
  const b = k.sph(0.11, std(T, '#7a3e1e', { roughness: 0.55 }), 0, 0, 0, { seg: 18 }); b.scale.set(0.62, 0.62, 1.0); k.box(0.012, 0.004, 0.08, std(T, '#f4f0e6'), 0, 0.068, 0, { r: 0.001 }); return noChk(g); }
export function soccerBall(T, r = 0.11) { const g = new T.Group(); g.name = 'soccer'; const tx = cache(T, 'soccerTx', () => canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#f8f8f4'; x.fillRect(0, 0, w, h); x.fillStyle = INKC;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const cx = (i + (j % 2) * 0.5) * w / 6, cy = (j + 0.5) * h / 4; x.beginPath(); for (let q = 0; q < 5; q++) { const a = q / 5 * TAU; x.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22 * 0.9); } x.fill(); } }));
  const m = new T.Mesh(new T.SphereGeometry(r, 22, 16), new T.MeshStandardMaterial({ map: tx, roughness: 0.5 })); m.castShadow = true; g.add(m); g.userData.spin = m; g.userData.r = r; return noChk(g); }
export function ballPath(T, pts) { const g = new T.Group(); g.name = 'ballPath'; const curve = new T.CatmullRomCurve3(pts.map(p => p.clone()), false, 'centripetal'), N = 160;
  const geo = new T.TubeGeometry(curve, N, 0.09, 8, false), mat = basic(T, '#fff27a', { transparent: true, opacity: 0.95, depthWrite: false }), halo = basic(T, '#ffb020', { transparent: true, opacity: 0.35, depthWrite: false });
  const m = new T.Mesh(geo, mat), h = new T.Mesh(new T.TubeGeometry(curve, N, 0.22, 8, false), halo); g.add(h, m); ghost(g);
  const per = geo.index.count / N, perH = h.geometry.index.count / N;
  const head = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), basic(T, '#ffffff', { transparent: true, opacity: 0.9, depthWrite: false })); ghost(head); g.add(head);
  g.userData.len = curve.getLength(); g.userData.at = (k) => curve.getPointAt(clamp(k)); g.userData.curve = curve;
  g.userData.set = ({ k = 1, glow = 0 } = {}) => { const n = Math.round(clamp(k) * N); geo.setDrawRange(0, Math.floor(n * per / 3) * 3); h.geometry.setDrawRange(0, Math.floor(n * perH / 3) * 3);
    head.visible = k > 0.01 && k < 0.995; head.position.copy(curve.getPointAt(clamp(k))); halo.opacity = 0.3 + 0.2 * glow; head.scale.setScalar(1 + 0.25 * glow); };
  g.userData.set({}); return g; }
export function ring(T, col = '#5af07a') { const g = new T.Group(); g.name = 'ring'; const m = new T.Mesh(new T.RingGeometry(0.5, 0.62, 40).rotateX(-PI / 2), basic(T, col, { transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide }));
  const f = new T.Mesh(new T.CircleGeometry(0.5, 40).rotateX(-PI / 2), basic(T, col, { transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide })); g.add(f, m); ghost(g); m.position.y = f.position.y = 0.03;
  g.userData.set = ({ k = 1, pulse = 0 } = {}) => { const pop = k <= 0 ? 0 : k < 0.6 ? k / 0.6 * 1.2 : lerp(1.2, 1, (k - 0.6) / 0.4), s = Math.max(0.001, pop * (1 + 0.08 * Math.sin(pulse * 7))); g.scale.set(s, 1, s); g.visible = k > 0; }; return g; }
export function qmark(T) { const g = new T.Group(); g.name = 'qmark'; const tx = cache(T, 'qmarkTx', () => canvasTex(T, 512, 512, (x, w, h) => { x.font = font(470); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 46; x.strokeStyle = INKC; x.strokeText('?', w / 2, h / 2 + 20); x.fillStyle = '#ffd23a'; x.fillText('?', w / 2, h / 2 + 20); }));
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), basic(T, '#ffffff', { map: tx, transparent: true, depthWrite: false, side: T.DoubleSide })); g.add(ghost(m)); return g; }
export function tag(T, txt, col = '#ffd23a', fg = INKC) { const g = new T.Group(); g.name = 'tag'; const tx = canvasTex(T, 1024, 256, (x, w, h) => { x.font = font(150); let s = 150; while (x.measureText(txt).width > w - 120 && s > 40) { s -= 6; x.font = font(s); } const tw = x.measureText(txt).width + 80;
    x.fillStyle = INKC; x.beginPath(); x.roundRect((w - tw) / 2 - 10, 18, tw + 20, h - 36, 40); x.fill(); x.fillStyle = col; x.beginPath(); x.roundRect((w - tw) / 2, 28, tw, h - 56, 32); x.fill(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 6); });
  const m = new T.Mesh(new T.PlaneGeometry(2, 0.5), basic(T, '#ffffff', { map: tx, transparent: true, depthWrite: false, side: T.DoubleSide })); g.add(ghost(m)); return g; }

// ---- the electronic scoreboard: bulb digits on black, BEARS / REDS, a game clock ----------------------------------------------
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function bulbDigit(x, d, X0, Y0, S, on = '#ffcf3a') { const s = SEG[d] || '', seg = { a: [[0, 0], [1, 0]], b: [[1, 0], [1, 1]], c: [[1, 1], [1, 2]], d: [[0, 2], [1, 2]], e: [[0, 1], [0, 2]], f: [[0, 0], [0, 1]], g: [[0, 1], [1, 1]] };
  for (const [k, [[a, b], [c2, d2]]] of Object.entries(seg)) { const lit = s.includes(k); for (let i = 0; i <= 4; i++) { const u = i / 4, px = X0 + lerp(a, c2, u) * S, py = Y0 + lerp(b, d2, u) * S;
    x.fillStyle = lit ? on : 'rgba(255,255,255,0.07)'; x.beginPath(); x.arc(px, py, S * 0.085, 0, TAU); x.fill(); if (lit) { x.fillStyle = 'rgba(255,255,240,0.85)'; x.beginPath(); x.arc(px - S * 0.02, py - S * 0.02, S * 0.035, 0, TAU); x.fill(); } } } }
export function board(T) { const g = new T.Group(); g.name = 'board82'; const k = makeKit(T, g), W = 8.4, H = 4.2;
  k.box(W + 0.5, H + 0.5, 0.5, std(T, '#2a2c34', { roughness: 0.6 }), 0, 0, -0.27, { r: 0.04 }); k.box(W + 0.7, 0.5, 0.6, std(T, BLUE, { roughness: 0.6 }), 0, H / 2 + 0.45, -0.2, { r: 0.04 });
  const top = canvasTex(T, 1024, 64, (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); x.fillStyle = GOLD; x.font = font(44); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HOME OF THE BEARS', w / 2, h / 2 + 2); });
  k.mesh(new T.PlaneGeometry(W + 0.6, 0.42), printed(T, top), 0, H / 2 + 0.45, 0.11, { ink: 'none' });
  const CV = document.createElement('canvas'); CV.width = 1024; CV.height = 512; const x = CV.getContext('2d'), tex = new T.CanvasTexture(CV); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const face = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#d8d8d8' })); face.position.z = 0.01; mark(face, { noInk: true }); g.add(face);
  let key = '';
  g.userData.set = ({ home = 19, away = 20, from = null, k: kk = 1, clock = '0:00', flash = 0 } = {}) => { const f = from && kk < 1, fl = f ? (Math.floor(kk * 9) % 2 === 0) : false;
    const H_ = fl ? from[0] : home, A_ = fl ? from[1] : away, q = `${H_}|${A_}|${clock}|${Math.round(flash * 4)}`; if (q === key) return; key = q;
    x.fillStyle = '#0c0c10'; x.fillRect(0, 0, 1024, 512); x.fillStyle = 'rgba(255,255,255,0.04)'; for (let yy = 8; yy < 512; yy += 16) for (let xx = 8; xx < 1024; xx += 16) { x.beginPath(); x.arc(xx, yy, 2.4, 0, TAU); x.fill(); }
    x.font = font(70); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = GOLD; x.fillText('BEARS', 256, 70); x.fillStyle = '#ff5a4a'; x.fillText('REDS', 768, 70);
    const num = (n, cx) => { const s = String(n).padStart(2, ' '); [...s].forEach((ch, i) => ch !== ' ' && bulbDigit(x, +ch, cx - 120 + i * 140, 140, 100)); };
    num(H_, 236); num(A_, 748); x.fillStyle = '#ff9a3a'; x.font = font(48); x.fillText('QTR 4', 512, 200); x.fillText('TIME', 512, 330); x.fillStyle = '#ff3a2a'; x.font = font(74); x.fillText(clock, 512, 400);
    if (flash > 0) { x.fillStyle = `rgba(255,240,180,${0.35 * flash})`; x.fillRect(0, 0, 1024, 512); } tex.needsUpdate = true; };
  g.userData.set({}); g.userData.W = W; g.userData.H = H; return noChk(g); }

// ================================================================ SETS =================================================
// crowd cards (ballpark1938.js) along a stand: rows from (z0, y0) stepping dz, dy; x range; card rows 'sit'
const crowdRows = (r, { rows, z0, y0, dz, dy, x0, x1, gap = 0.72, skip = 0.14, face = 1 }) => { const L = []; for (let i = 0; i < rows; i++) { const z = z0 + face * i * dz, y = y0 + i * dy; for (let x = x0; x < x1; x += gap) { if (r() < skip) continue; L.push({ x: x + (r() - 0.5) * 0.2, y, z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.9 + r() * 0.14, flip: r() < 0.5, sit: true }); } } return L; };
const stepsMesh = (T, k, m, { rows, z0, y0, dz, dy, x0, x1, face = 1 }) => { for (let i = 0; i < rows; i++) k.box(x1 - x0, dy + 0.02, dz + 0.02, m, (x0 + x1) / 2, y0 + i * dy - dy / 2, z0 + face * i * dz, { r: 0, cast: false }); };
// a generic pennant flag on a stick
const flag = (T, k, txt, bg, fg, x, y, z, ry = 0, s = 1) => { const tx = canvasTex(T, 512, 200, (c, w, h) => { c.fillStyle = bg; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h / 2); c.lineTo(0, h); c.closePath(); c.fill(); c.fillStyle = fg; c.font = font(70); c.textBaseline = 'middle'; c.fillText(txt, 30, h / 2 + 2, w * 0.6); });
  const m = new T.Mesh(new T.PlaneGeometry(1.0 * s, 0.4 * s), new T.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: 0.4, roughness: 0.85, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; m.userData.noInk = true; k.root.add(m); return m; };

// ---- the 1982 radio booth (LOOK press82) -------------------------------------------------------------------------------------
export function pressBox(T) { const g = new T.Group(); g.name = 'pressbox82'; const k = makeKit(T, g);
  const conc = std(T, '#b8b0a4'), concD = std(T, '#8e877e'), wall = std(T, '#d8cdb4'), tile = std(T, '#e8e2d2'), carpet = std(T, '#5a4a6a', { roughness: 0.95 }), desk = std(T, '#6e4a2e'), deskL = std(T, '#8a5e3a'), alu = std(T, '#b8bcc4', { roughness: 0.35, metalness: 0.6 }), gray = std(T, '#5a5c66', { roughness: 0.5 }), paper = std(T, '#f4f0e2', { roughness: 0.95 });
  // floor, back wall (z -2) of painted block, side walls, a low ceiling with acoustic tiles, the open front (window frame at z 0.95)
  k.box(7, 0.1, 3.4, carpet, 0, -0.05, -0.3, { r: 0, cls: 'silhouette' });
  for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) k.box(0.78, 0.38, 0.06, (i + j) % 3 ? wall : std(T, '#cfc3a8'), -3.12 + i * 0.78 + (j % 2) * 0.39 - 0.2, 0.19 + j * 0.4, -2.03, { r: 0.01, cast: false });
  for (const s of [-1, 1]) { k.box(0.1, 2.6, 3.4, wall, s * 3.45, 1.3, -0.3, { r: 0.01 }); k.box(0.2, 2.7, 0.2, concD, s * 3.35, 1.35, 1.0, { r: 0.01 }); }
  k.box(7.2, 0.1, 3.5, tile, 0, 2.62, -0.3, { r: 0, cast: false }); for (let i = 0; i < 9; i++) k.box(0.04, 0.05, 3.4, alu, -3.2 + i * 0.8, 2.56, -0.3, { r: 0, cast: false });
  k.box(7.2, 0.42, 0.16, concD, 0, 2.4, 1.05, { r: 0.012 }); k.box(7.2, 0.08, 0.2, alu, 0, 2.18, 1.0, { r: 0.01 });
  // the window: aluminium frame, two panes slid wide open at the sides, a sill
  k.box(7.0, 0.1, 0.3, concD, 0, 0.84, 1.0, { r: 0.01 }); k.box(7.0, 0.84, 0.1, conc, 0, 0.42, 1.08, { r: 0.008 });
  for (const x of [-2.6, 2.6]) { k.box(0.06, 1.35, 0.06, alu, x, 1.55, 1.02, { r: 0.004 }); }
  const glass = new T.MeshStandardMaterial({ color: '#c8dcec', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.22 });
  for (const s of [-1, 1]) { const p = k.box(0.9, 1.3, 0.02, glass, s * 3.0, 1.55, 0.98, { r: 0, cast: false }); p.userData.noInk = true; k.box(0.92, 0.04, 0.04, alu, s * 3.0, 0.9, 0.98, { r: 0.004 }); k.box(0.92, 0.04, 0.04, alu, s * 3.0, 2.2, 0.98, { r: 0.004 }); }
  // the desk: top y 0.78, front z 0.62, modesty panel, a broadcast mixer with faders, a monitor, spotting boards, stat sheets, cups
  k.box(6.4, 0.05, 0.75, deskL, 0, 0.78, 0.25, { r: 0.01 }); k.box(6.4, 0.72, 0.04, desk, 0, 0.38, 0.6, { r: 0.008 });
  for (const x of [-3.1, 3.1]) k.box(0.05, 0.76, 0.7, desk, x, 0.38, 0.25, { r: 0.006 });
  const mixer = k.group(1.05, 0.805, 0.25, -0.12); const mk2 = makeKit(T, mixer); mk2.box(0.62, 0.08, 0.4, gray, 0, 0.04, 0, { r: 0.02, rot: [0.18, 0, 0] });
  const FAD = []; for (let i = 0; i < 6; i++) { mk2.box(0.012, 0.004, 0.2, blackM(T), -0.24 + i * 0.095, 0.095, 0.02, { r: 0, rot: [0.18, 0, 0] }); const f = mk2.box(0.04, 0.03, 0.025, i % 3 === 0 ? std(T, '#d8402a') : std(T, '#e8e2d2'), -0.24 + i * 0.095, 0.105, 0.02, { r: 0.006, rot: [0.18, 0, 0] }); FAD.push(f); for (let j = 0; j < 3; j++) mk2.cyl(0.013, 0.013, 0.02, blackM(T), -0.24 + i * 0.095, 0.085 + j * 0.0, -0.1 - j * 0.03, { seg: 10 }); }
  const VU = []; for (let i = 0; i < 2; i++) { const v = mk2.box(0.1, 0.05, 0.01, basic(T, '#f0d890'), -0.08 + i * 0.16, 0.14, -0.17, { r: 0.004, ink: 'none' }); VU.push(v); }
  // the monitor: a CRT on the desk showing the field (the picture flickers with the crowd)
  const mon = k.group(-2.1, 0.805, 0.05, 0.25); const mk3 = makeKit(T, mon); mk3.box(0.46, 0.38, 0.42, std(T, '#3a3630', { roughness: 0.5 }), 0, 0.19, 0, { r: 0.03 });
  const monT = canvasTex(T, 256, 192, (x, w, h) => { x.fillStyle = '#3e7a3a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0f0e8'; for (let i = 0; i < 6; i++) x.fillRect(i * 48 + 10, 0, 4, h); x.fillStyle = BLUE; for (let i = 0; i < 5; i++) x.fillRect(40 + i * 37, 90 + 14 * Math.sin(i), 10, 20); x.fillStyle = RED; for (let i = 0; i < 6; i++) x.fillRect(30 + i * 33, 120 - 10 * Math.cos(i), 10, 20); });
  const scr = mk3.mesh(new T.PlaneGeometry(0.36, 0.27), basic(T, '#d8d8d8', { map: monT }), 0, 0.2, 0.215, { ink: 'none' });
  // the spotter's boards and papers, coffee cups, binoculars, the second mic stand
  for (const [x, z, n] of [[-0.9, 0.35, 5], [-1.55, 0.3, 3], [2.0, 0.35, 4]]) for (let i = 0; i < n; i++) k.box(0.22, 0.004, 0.3, paper, x + 0.012 * Math.sin(i * 3), 0.807 + i * 0.004, z, { r: 0, rot: [0, 0.12 * Math.sin(i * 7), 0], cast: false });
  { const sb = canvasTex(T, 512, 360, (x, w, h) => { x.fillStyle = '#f4f0e2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a4a9a'; x.lineWidth = 3; for (let i = 0; i < 11; i++) x.strokeRect(14 + (i % 4) * 122, 14 + Math.floor(i / 4) * 112, 112, 100); x.fillStyle = '#2a2430'; x.font = font(26); for (let i = 0; i < 11; i++) x.fillText(String(10 + i * 3), 26 + (i % 4) * 122, 50 + Math.floor(i / 4) * 112); });
    const b = k.mesh(new T.PlaneGeometry(0.42, 0.3), printed(T, sb), -1.3, 0.812, 0.3, { ink: 'none', rot: [-PI / 2 + 0.05, 0, 0.08] }); void b; }
  for (const [x, z] of [[-0.55, 0.05], [2.55, 0.1]]) k.cyl(0.04, 0.035, 0.1, std(T, '#f4efe2', { roughness: 0.4 }), x, 0.855, z, { seg: 14 });
  k.cyl(0.03, 0.03, 0.12, blackM(T), 2.9, 0.85, 0.3, { seg: 12, rot: [PI / 2, 0, 0] }); k.cyl(0.03, 0.03, 0.12, blackM(T), 2.97, 0.85, 0.3, { seg: 12, rot: [PI / 2, 0, 0] });
  const st2 = micStand(T); st2.position.set(1.75, 0.805, 0.34); g.add(st2); const mic2 = handMic(T); mic2.position.copy(st2.userData.clip).add(st2.position); mic2.rotation.x = 1.0; g.add(mic2);
  // the caller's stand on the desk (his mic is a separate hand prop), his rolling chair (state.chair rolls it back)
  const stand = micStand(T); stand.position.set(0.0, 0.805, 0.36); g.add(stand);
  const chair = k.group(0, 0, -0.95, 0); const ck = makeKit(T, chair), vin = std(T, '#3a2e2a', { roughness: 0.5 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ck.box(0.34, 0.04, 0.05, gray, Math.cos(a) * 0.17, 0.06, Math.sin(a) * 0.17, { r: 0.01, rot: [0, -a, 0] }); ck.sph(0.03, blackM(T), Math.cos(a) * 0.33, 0.03, Math.sin(a) * 0.33); }
  ck.cyl(0.025, 0.025, 0.36, alu, 0, 0.26, 0, { seg: 10 }); ck.box(0.5, 0.08, 0.48, vin, 0, 0.48, 0, { r: 0.03 }); ck.box(0.48, 0.5, 0.07, vin, 0, 0.82, -0.24, { r: 0.03, rot: [-0.1, 0, 0] });
  // ON AIR lamp over the window, pennants, a clock, a taped-up depth chart on the back wall
  const onair = canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = '#2a0c0c'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff4a3a'; x.font = font(104); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ON AIR', w / 2, h / 2 + 4); });
  k.box(0.78, 0.26, 0.14, blackM(T), -1.2, 2.0, -1.95, { r: 0.02 }); const OA = k.mesh(new T.PlaneGeometry(0.7, 0.2), basic(T, '#ffffff', { map: onair }), -1.2, 2.0, -1.875, { ink: 'none', cast: false });
  const radio = canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = BLUE; x.fillRect(0, 0, w, h); x.strokeStyle = GOLD; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = GOLD; x.font = font(110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RADIO 81', w / 2, h / 2 + 6); });
  k.mesh(new T.PlaneGeometry(1.2, 0.6), printed(T, radio), 1.3, 1.75, -1.98, { ink: 'none', cast: false });
  const chart = canvasTex(T, 360, 480, (x, w, h) => { x.fillStyle = '#f4f0e2'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2430'; x.font = font(34); x.fillText('DEPTH', 24, 50); for (let i = 0; i < 14; i++) x.fillRect(24, 80 + i * 27, 120 + 150 * ((i * 37) % 10) / 10, 9); });
  const ch = k.mesh(new T.PlaneGeometry(0.36, 0.48), printed(T, chart), -2.5, 1.55, -1.98, { ink: 'none', cast: false }); ch.rotation.z = 0.04;
  const PEN = [flag(T, k, 'BEARS', BLUE, GOLD, -2.2, 2.15, 0.9, 0, 1.0), flag(T, k, 'GO BEARS', GOLD, BLUE, 2.2, 2.15, 0.9, 0, 1.0)];
  // outside: the stand falls away below the window (rows of seats with a crowd), the field far below, the far stand across it
  const st = std(T, '#a8a296'), stL = std(T, '#c4beb2'), grass = std(T, '#4e8a36', { roughness: 0.95 }), chalk = std(T, '#f2f0e8');
  const rowsA = { rows: 26, z0: 2.2, y0: -0.9, dz: 0.86, dy: -0.46, x0: -30, x1: 30, face: 1 }; stepsMesh(T, k, st, rowsA);
  k.box(120, 0.1, 110, grass, 0, -13.5, 80, { r: 0, cls: 'silhouette', cast: false }); for (let i = 0; i <= 20; i++) k.box(54, 0.02, 0.2, chalk, 0, -13.43, 30 + i * 4.57, { r: 0, cast: false });
  const far = { rows: 30, z0: 128, y0: -12.6, dz: 0.86, dy: 0.5, x0: -60, x1: 60, face: 1 }; stepsMesh(T, k, stL, far);
  const r = K.rng(81); const L1 = crowdRows(r, { ...rowsA, y0: rowsA.y0 - 0.02 }), L2 = crowdRows(r, { ...far, y0: far.y0 + 0.02, gap: 0.9, skip: 0.08 });
  const CROWD = BP.crowdCards(T, [...L1, ...L2], { modern: true }); g.add(CROWD); keep(CROWD);
  const update = (t, s = {}) => { const q = g.userData.q || {}; CROWD.userData.update(t, g.userData.cam ? g.userData.cam.position : null, { cheer: q.cheer ?? 0.2, stand: q.stand ?? 0.2 });
    PEN.forEach((p, i) => { p.rotation.y = 0.25 * Math.sin(t * 4 + i * 2); p.rotation.x = 0.1 * Math.sin(t * 6 + i); });
    const hot = q.cheer ?? 0.2; FAD.forEach((f, i) => { f.position.z = 0.02 + 0.06 * Math.sin(t * (1.3 + i * 0.4) + i) * (0.3 + hot); }); VU.forEach((v, i) => v.scale.set(0.4 + 0.6 * clamp(hot * (0.6 + 0.4 * Math.sin(t * 23 + i * 2))), 1, 1));
    OA.material.color.setScalar(0.75 + 0.25 * Math.sin(t * 5)); scr.material.color.setScalar(0.8 + 0.12 * Math.sin(t * 31)); void s; };
  const state = ({ t = 0, cheer = 0.2, stand: sd = 0.2, chair: cz = 0 } = {}) => { g.userData.q = { cheer, stand: sd }; chair.position.set(0.05 * cz, 0, -0.95 - cz); chair.rotation.y = 0.5 * cz; chair.updateMatrixWorld(true); void t; };
  const marks = { caller: V3(T, 0, 0, -0.45), spotter: V3(T, 1.3, 0, -0.35), mic: stand.position.clone().add(stand.userData.clip), desk: V3(T, 0, 0.805, 0.62), chair: V3(T, 0, 0, -0.95), mic2: mic2.position.clone() };
  const U = done(g, { kind: 'pressbox82', indoors: false, update, marks, cam: null, skipTone: [CROWD], floorY: 0, classes: { wall: [wall, tile], stone: [conc, concD, st, stL], wood: [desk, deskL], cloth: [carpet, paper, vin], metal: [alu, gray], soil: [grass], paint: [chalk] }, mirror: [] }).userData;
  U.state = state; U.chair = chair; state({}); return g; }

// ---- the end zone of the 1982 bowl (LOOK field82) ------------------------------------------------------------------------------
const YD = 0.9144;
export function endZone(T) { BP.bat(T); const g = new T.Group(); g.name = 'endzone82'; const k = makeKit(T, g);
  const grassT = canvasTex(T, 1024, 1024, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#4f8c38' : '#5a9a40'; x.fillRect(0, i * h / 16, w, h / 16); } const r = K.rng(3); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '20,40,10' : '200,230,140'},${0.05 + r() * 0.08})`; x.fillRect(r() * w, r() * h, 1 + r() * 2, 3 + r() * 5); } });
  grassT.wrapS = grassT.wrapT = T.RepeatWrapping; grassT.repeat.set(3, 6);
  const grass = new T.MeshStandardMaterial({ map: grassT, roughness: 0.95 }), chalk = std(T, '#f4f2ea', { roughness: 0.9 }), conc = std(T, '#b4ad9f'), concD = std(T, '#8e877c'), wallB = std(T, '#2a4a8a', { roughness: 0.6 }), post = std(T, '#f2c81e', { roughness: 0.45 });
  // grass: field toward +z (z 0 .. 50), end zone z -9.14 .. 0, a margin to the wall at z -13
  k.box(90, 0.1, 110, grass, 0, -0.05, 18, { r: 0, cls: 'silhouette', cast: false, uv: 0 });
  // the end zone paint: blue with gold BEARS letters (reads from the field side)
  const ezT = canvasTex(T, 2048, 384, (x, w, h) => { x.fillStyle = '#25479a'; x.fillRect(0, 0, w, h); const r = K.rng(8); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(0,0,30,${0.05 + r() * 0.08})`; x.fillRect(r() * w, r() * h, 2, 5); }
    x.font = font(300); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 22; x.strokeStyle = '#f4f2ea'; x.strokeText('B E A R S', w / 2, h / 2 + 14); x.fillStyle = GOLD; x.fillText('B E A R S', w / 2, h / 2 + 14); });
  const ez = k.mesh(new T.PlaneGeometry(48.8, 9.14).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: ezT, roughness: 0.9 }), 0, 0.006, -9.14 / 2, { ink: 'none', cast: false }); ez.rotation.y = 0;
  // lines: the goal line (z 0), the end line (z -9.14), sidelines (x +-24.4), yard lines every 5 yards, hash marks, numbers
  k.box(48.8, 0.012, 0.2, chalk, 0, 0.008, 0, { r: 0, cast: false }); k.box(48.8, 0.012, 0.15, chalk, 0, 0.008, -9.14, { r: 0, cast: false });
  for (const s of [-1, 1]) k.box(0.15, 0.012, 70, chalk, s * 24.4, 0.008, 20, { r: 0, cast: false });
  for (let i = 1; i <= 10; i++) { const z = i * 5 * YD; k.box(48.8, 0.012, 0.12, chalk, 0, 0.008, z, { r: 0, cast: false }); for (let j = 1; j < 5; j++) for (const hx of [-3.1, 3.1, -23.5, 23.5]) k.box(0.5, 0.012, 0.1, chalk, hx, 0.008, z - j * YD, { r: 0, cast: false }); }
  for (const [z, n] of [[10 * YD, '10'], [20 * YD, '20'], [30 * YD, '30']]) for (const s of [-1, 1]) { const nt = canvasTex(T, 256, 160, (x, w, h) => { x.fillStyle = '#f4f2ea'; x.font = font(140); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, w / 2, h / 2 + 8); });
    k.mesh(new T.PlaneGeometry(2.4, 1.5).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: nt, transparent: true, alphaTest: 0.3, roughness: 0.9 }), s * 16, 0.01, z, { ink: 'none', cast: false, rot: [0, s > 0 ? PI / 2 : -PI / 2, 0] }); }
  // the goal post: a gooseneck on the end line (crossbar 3.05 m, uprights 5.64 m apart, 6 m tall), a padded base
  const GZ = -9.14; k.cyl(0.11, 0.13, 3.0, post, 0, 1.5, GZ - 1.6, { seg: 14 }); k.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V3(T, 0, 2.9, GZ - 1.6), V3(T, 0, 3.05, GZ - 0.9), V3(T, 0, 3.05, GZ)]), 12, 0.1, 10), post, 0, 0, 0, { ink: 'none' });
  k.cyl(0.1, 0.1, 5.64, post, 0, 3.05, GZ, { rot: [0, 0, PI / 2], seg: 12 }); for (const s of [-1, 1]) k.cyl(0.07, 0.07, 6, post, s * 2.82, 6.05, GZ, { seg: 10 });
  k.cyl(0.32, 0.32, 1.9, std(T, BLUE, { roughness: 0.7 }), 0, 0.95, GZ - 1.6, { seg: 16 });
  // the wall behind the end zone (padded blue, z -13), then the concrete bowl rising back (rows from y 1.4 at z -13.6)
  k.box(70, 1.3, 0.3, wallB, 0, 0.65, -13.2, { r: 0.02 }); const wt = canvasTex(T, 2048, 96, (x, w, h) => { x.fillStyle = '#2a4a8a'; x.fillRect(0, 0, w, h); x.fillStyle = GOLD; x.font = font(64); x.textBaseline = 'middle'; for (let i = 0; i < 6; i++) x.fillText('GO BEARS', 40 + i * 340, h / 2 + 2); });
  k.mesh(new T.PlaneGeometry(70, 1.0), printed(T, wt), 0, 0.7, -13.04, { ink: 'none', cast: false });
  const bowl = { rows: 34, z0: -13.8, y0: 1.5, dz: 0.86, dy: 0.5, x0: -40, x1: 40, face: -1 }; stepsMesh(T, k, conc, bowl);
  for (const s of [-1, 1]) { const side = { rows: 30, z0: 0, y0: 1.4, dz: 0.86, dy: 0.5, x0: 0, x1: 0 }; for (let i = 0; i < side.rows; i++) k.box(0.86, 0.52, 60, conc, s * (31 + i * 0.86), 1.4 + i * 0.5 - 0.25, 18, { r: 0, cast: false }); k.box(0.3, 1.3, 60, wallB, s * 30.3, 0.65, 18, { r: 0.02 }); }
  // a tunnel mouth in the corner, a rim wall on top of the bowl, light poles
  k.box(4, 3, 1.2, concD, -20, 1.5, -13.0, { r: 0.02 }); k.box(3.2, 2.4, 0.2, std(T, '#1a1a20'), -20, 1.2, -12.35, { r: 0 });
  k.box(90, 2.2, 0.6, concD, 0, 1.5 + 34 * 0.5 + 0.8, -13.8 - 34 * 0.86, { r: 0.02, cast: false });
  const r = K.rng(82), L1 = crowdRows(r, { ...bowl, y0: bowl.y0 + 0.02 });
  for (const s of [-1, 1]) for (let i = 0; i < 24; i++) for (let z = -10; z < 46; z += 0.78) { if (r() < 0.16) continue; L1.push({ x: s * (31 + i * 0.86) + (r() - 0.5) * 0.1, y: 1.42 + i * 0.5, z: z + (r() - 0.5) * 0.2, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.92 + r() * 0.12, flip: r() < 0.5, sit: true }); }
  const CROWD = BP.crowdCards(T, L1, { modern: true }); g.add(CROWD); keep(CROWD);
  // the scoreboard on top of the bowl, behind the goal post
  const B = board(T), BY = 1.5 + 34 * 0.5 + 5.2, BZ = -13.8 - 34 * 0.86 + 0.6; B.position.set(8, BY, BZ); g.add(B); keep(B);
  for (const s of [-1, 1]) k.box(0.5, 6, 0.5, concD, 8 + s * 3.2, BY - 3.5, BZ - 0.4, { r: 0.02 });
  // benches on the near sideline, a yard marker chain, pennants on the rim
  for (const s of [-1, 1]) k.box(8, 0.45, 0.5, std(T, s < 0 ? BLUE : RED, { roughness: 0.6 }), s * 27.5, 0.225, 12, { r: 0.03, rot: [0, PI / 2, 0] });
  const PEN = []; for (let i = 0; i < 9; i++) { const x = -32 + i * 8, y = 1.5 + 34 * 0.5 + 1.9, z = -13.8 - 34 * 0.86; k.cyl(0.05, 0.05, 3.2, concD, x, y + 1.6, z, { seg: 6 }); const p = BP.pennant(T, { color: i % 2 ? GOLD : BLUE, w: 2.2, h: 0.8, ph: i }); p.position.set(x + 0.05, y + 3.0, z); g.add(p); keep(p); PEN.push(p); }
  const update = (t) => { const q = g.userData.q || {}; CROWD.userData.update(t, g.userData.cam ? g.userData.cam.position : null, { cheer: q.cheer ?? 0.3, stand: q.stand ?? 0.4, hush: q.hush ?? 0 }); PEN.forEach(p => p.userData.update(t)); };
  const state = ({ t = 0, cheer = 0.3, stand = 0.4, hush = 0, board: bs = null } = {}) => { g.userData.q = { cheer, stand, hush }; B.userData.set(bs || { home: 25, away: 20, clock: '0:00' }); void t; };
  const band = [[-3.2, -2.2], [2.6, -3.4], [-1.2, 2.2], [4.2, 1.2], [-4.6, 3.4], [1.0, -6.0], [-6.5, -4.6], [6.4, -1.6]].map(([x, z]) => V3(T, x, 0, z));
  const path = [[10, 24], [8.5, 17], [5.4, 11], [1.2, 6.6], [0.2, 3.4], [-0.6, 0.5], [-1.0, -2.2], [-0.4, -4.6]].map(([x, z]) => V3(T, x, 0.06, z));
  const marks = { goal: V3(T, 0, 0, 0), ref: V3(T, 1.6, 0, 3.2), board: V3(T, 8, BY, BZ + 0.02), band, path, reds: [V3(T, 23.5, 0, 9), V3(T, 24.5, 0, 13), V3(T, 22.8, 0, 17), V3(T, 24, 0, 5)], redRun: [[V3(T, 27, 0, 8), V3(T, 15, 0, 7)], [V3(T, 27.5, 0, 12), V3(T, 16.5, 0, 13.5)], [V3(T, 27, 0, 16), V3(T, 17.5, 0, 18.5)], [V3(T, 28, 0, 4), V3(T, 18.5, 0, 3.2)]],
    troma: V3(T, -0.6, 0, -1.5), hats: [[-1.9, -0.8], [0.8, -2.6], [-2.6, -3.2], [1.6, 0.6], [-0.2, -4.4]].map(([x, z]) => V3(T, x, 0, z)) };
  const U = done(g, { kind: 'endzone82', indoors: false, update, marks, cam: null, board: B, skipTone: [CROWD, B], floorY: 0, classes: { soil: [grass], paint: [chalk, post], stone: [conc, concD], cloth: [wallB] }, mirror: [] }).userData;
  U.state = state; state({}); return g; }

// ---- the park pitch for the analogy (LOOK pitch) ----------------------------------------------------------------------------
export async function pitch(T, A) { BP.bat(T); const g = new T.Group(); g.name = 'pitch'; const k = makeKit(T, g);
  const grassT = canvasTex(T, 1024, 1024, (x, w, h) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#5c9a3e' : '#69a848'; x.fillRect(0, i * h / 12, w, h / 12); } const r = K.rng(5); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '20,40,10' : '210,240,150'},${0.05 + r() * 0.08})`; x.fillRect(r() * w, r() * h, 1 + r() * 2, 3 + r() * 5); } });
  grassT.wrapS = grassT.wrapT = T.RepeatWrapping; grassT.repeat.set(4, 4);
  const grass = new T.MeshStandardMaterial({ map: grassT, roughness: 0.95 }), chalk = std(T, '#f4f2ea', { roughness: 0.9 }), white = std(T, '#f6f6f2', { roughness: 0.35 }), bark = std(T, '#5a3a22'), fence = std(T, '#6a7078', { roughness: 0.5, metalness: 0.4 }), brick = std(T, '#a0523a'), roof = std(T, '#4a3a3a');
  k.box(120, 0.1, 120, grass, 0, -0.05, 10, { r: 0, cls: 'silhouette', cast: false });
  // the lines: goal line z 0, the six-yard box, the penalty box, the spot
  k.box(60, 0.012, 0.12, chalk, 0, 0.008, 0, { r: 0, cast: false }); for (const [w2, d] of [[9.16, 5.5], [20.16, 16.5]]) { k.box(0.12, 0.012, d, chalk, -w2, 0.008, d / 2, { r: 0, cast: false }); k.box(0.12, 0.012, d, chalk, w2, 0.008, d / 2, { r: 0, cast: false }); k.box(w2 * 2, 0.012, 0.12, chalk, 0, 0.008, d, { r: 0, cast: false }); }
  k.cyl(0.11, 0.11, 0.012, chalk, 0, 0.008, 11, { seg: 16 });
  // the goal: posts, bar, the net (sides, roof, a back sheet that bulges)
  const GW = 3.66, GH = 2.44, GD = 2.0; for (const s of [-1, 1]) k.cyl(0.06, 0.06, GH, white, s * GW, GH / 2, 0, { seg: 12 }); k.cyl(0.06, 0.06, GW * 2 + 0.12, white, 0, GH, 0, { rot: [0, 0, PI / 2], seg: 12 });
  for (const s of [-1, 1]) { k.cyl(0.025, 0.025, Math.hypot(GD, GH - 0.6), fence, s * GW, (GH + 0.6) / 2 - 0.02, -GD / 2, { seg: 6, rot: [-Math.atan2(GD, GH - 0.6), 0, 0] }); }
  const netT = canvasTex(T, 512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#f8f8f4'; x.lineWidth = 5; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * w / 16, 0); x.lineTo(i * w / 16, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 16); x.lineTo(w, i * h / 16); x.stroke(); } });
  netT.wrapS = netT.wrapT = T.RepeatWrapping; const netM = (rx, ry) => { const t = netT.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.9 }); };
  const backG = new T.PlaneGeometry(GW * 2, 0.6, 24, 4); backG.translate(0, 0.3, 0); const back = new T.Mesh(backG, netM(4.5, 0.6)); back.position.set(0, 0, -GD); mark(back, { noInk: true, noCheck: true }); g.add(back);
  const slopeG = new T.PlaneGeometry(GW * 2, Math.hypot(GD, GH - 0.6), 24, 10); const slope = new T.Mesh(slopeG, netM(4.5, 1.8)); slope.position.set(0, (GH + 0.6) / 2, -GD / 2); slope.rotation.x = Math.atan2(GD, GH - 0.6); mark(slope, { noInk: true, noCheck: true }); g.add(slope);
  for (const s of [-1, 1]) { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(0, GH); sh.lineTo(GD, 0.6); sh.lineTo(GD, 0); sh.closePath(); const sg = new T.ShapeGeometry(sh); const uv = sg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, sg.attributes.position.getX(i) / 2, sg.attributes.position.getY(i) / 2); const m = new T.Mesh(sg, netM(1, 1)); m.rotation.y = PI / 2; m.position.set(s * GW, 0, 0); mark(m, { noInk: true, noCheck: true }); g.add(m); }
  const sp0 = slopeG.attributes.position.array.slice();
  const bulgeAt = (geo, p0, bx, by, amt, rad) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = p0[i * 3], y0 = p0[i * 3 + 1], d = Math.hypot(x0 - bx, y0 - by), f = Math.exp(-(d * d) / (rad * rad)); p.setZ(i, p0[i * 3 + 2] - amt * f); } p.needsUpdate = true; geo.computeVertexNormals(); };
  // around: a low railing behind the goal, trees, a row of houses, a clubhouse
  for (let i = 0; i < 30; i++) k.box(0.05, 1.0, 0.05, fence, -29 + i * 2, 0.5, -6, { r: 0 }); k.box(60, 0.05, 0.05, fence, 0, 1.0, -6, { r: 0 }); k.box(60, 0.05, 0.05, fence, 0, 0.5, -6, { r: 0 });
  const r = K.rng(12); const leaf = [std(T, '#3e7a36'), std(T, '#4f8c3c'), std(T, '#62a04a')];
  for (let i = 0; i < 14; i++) { const x = -34 + i * 5 + r() * 2, z = -11 - r() * 5, s = 0.9 + r() * 0.6; k.cyl(0.18 * s, 0.26 * s, 3 * s, bark, x, 1.5 * s, z, { seg: 8 }); for (let j = 0; j < 5; j++) k.mesh(new T.IcosahedronGeometry((1.2 + r() * 0.8) * s, 1), leaf[j % 3], x + (r() - 0.5) * 2 * s, (3.2 + r() * 1.5) * s, z + (r() - 0.5) * 2 * s, { ink: 'none', cast: false }); }
  for (let i = 0; i < 8; i++) { const x = -32 + i * 9, z = -24 - r() * 3; k.box(7, 5, 6, brick, x, 2.5, z, { r: 0.02, cast: false }); const rg = new T.CylinderGeometry(0.01, 4.6, 2.6, 4, 1); rg.rotateY(PI / 4); k.mesh(rg, roof, x, 6.3, z, { cast: false, s: [1.06, 1, 0.92] }); for (let w = 0; w < 3; w++) k.box(1.0, 1.1, 0.05, std(T, '#cfe0ea', { roughness: 0.2 }), x - 2.2 + w * 2.2, 3.2, z + 3.02, { r: 0, cast: false, ink: 'none' }); }
  k.box(10, 3.2, 5, std(T, '#e8e0cc'), 18, 1.6, -9, { r: 0.02 }); k.box(10.6, 0.3, 5.6, std(T, '#3a5a4a'), 18, 3.3, -9, { r: 0.02 });
  void A;
  const CF = BP.pennant(T, { color: '#ffd23a', w: 0.5, h: 0.35, ph: 1 }); k.cyl(0.02, 0.02, 1.5, std(T, '#f4f4f0'), 24, 0.75, 0, { seg: 6 }); CF.position.set(24, 1.45, 0); g.add(CF); keep(CF);
  const update = (t) => { CF.userData.update(t); };
  const state = ({ bulge = 0, at = [0, 0.3] } = {}) => { bulgeAt(backG, backG.userData.p0 ??= backG.attributes.position.array.slice(), at[0], at[1] - 0.0, 0.55 * bulge, 0.5); bulgeAt(slopeG, sp0, at[0], -Math.hypot(GD, GH - 0.6) / 2 + 0.2, 0.4 * bulge, 0.6); };
  const marks = { goal: V3(T, 0, 0, 0), spot: V3(T, 0, 0, 11), GW, GH, GD };
  const U = done(g, { kind: 'pitch', indoors: false, update, marks, skipTone: [], floorY: 0, classes: { soil: [grass], paint: [chalk, white], metal: [fence], wood: [bark], stone: [brick, roof] }, mirror: [] }).userData;
  U.state = state; state({}); return g; }

// ---- the living room today, the replay on the TV (LOOK den82) ---------------------------------------------------------------
function replayDraw(x, w, h, { zoom = 0, ring: rk = 0, down = 0, t = 0 } = {}) {
  const Z = 1 + 1.1 * zoom, KX = w * 0.52, KY = h * 0.66; x.save(); x.fillStyle = '#4e8c38'; x.fillRect(0, 0, w, h); x.translate(KX, KY); x.scale(Z, Z); x.translate(-KX, -KY);
  for (let i = -6; i < 12; i++) { x.fillStyle = i % 2 ? '#4e8c38' : '#579a40'; x.fillRect(i * 90, 0, 90, h); } x.fillStyle = '#f4f2ea'; x.fillRect(w * 0.3, 0, 8, h); x.fillRect(w * 0.78, 0, 8, h);
  // grass blades near the knee, the player: a blue leg bent, the knee almost on the grass
  const r = K.rng(4); x.strokeStyle = '#2f6a26'; x.lineWidth = 2; for (let i = 0; i < 160; i++) { const px = r() * w, py = h * 0.72 + r() * h * 0.28; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 3, py - 10 - r() * 8); x.stroke(); }
  x.lineCap = 'round'; x.lineJoin = 'round'; const P = (a, b, c2, lw, col) => { x.strokeStyle = INKC; x.lineWidth = lw + 12; x.beginPath(); x.moveTo(...a); x.lineTo(...b); if (c2) x.lineTo(...c2); x.stroke(); x.strokeStyle = col; x.lineWidth = lw; x.stroke(); };
  const hip = [KX - 60, KY - 150], knee = [KX, KY - 6], foot = [KX + 130, KY - 20], hip2 = [KX - 40, KY - 150], knee2 = [KX - 150, KY - 60], foot2 = [KX - 250, KY - 20];
  P(hip2, knee2, foot2, 46, GOLD); P(hip, knee, null, 52, GOLD); P(knee, foot, null, 44, BLUE);
  x.fillStyle = BLUE; x.strokeStyle = INKC; x.lineWidth = 10; x.beginPath(); x.ellipse(KX - 40, KY - 250, 90, 120, 0.3, 0, TAU); x.fill(); x.stroke();
  x.fillStyle = '#7a3e1e'; x.beginPath(); x.ellipse(KX + 30, KY - 260, 44, 26, -0.5, 0, TAU); x.fill(); x.stroke();
  x.fillStyle = '#17121c'; x.beginPath(); x.ellipse(foot[0] + 20, foot[1], 40, 18, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(foot2[0] - 20, foot2[1], 40, 18, 0, 0, TAU); x.fill();
  x.restore();
  // broadcast furniture: REPLAY bug, a scan-line shimmer, then the ring, arrows and DOWN? on top
  x.fillStyle = 'rgba(255,255,255,0.05)'; for (let yy = (t * 90) % 6; yy < h; yy += 6) x.fillRect(0, yy, w, 2);
  x.fillStyle = '#c4202a'; x.fillRect(30, 28, 250, 70); x.fillStyle = '#ffffff'; x.font = font(48); x.textBaseline = 'middle'; x.fillText('REPLAY', 48, 64);
  if (rk > 0) { x.strokeStyle = '#ffd23a'; x.lineWidth = 14; x.beginPath(); x.arc(KX, KY - 6, 120 * (0.6 + 0.4 * rk), -PI / 2, -PI / 2 + TAU * clamp(rk * 1.2)); x.stroke(); }
  if (down > 0) { const s = down < 0.6 ? down / 0.6 * 1.2 : lerp(1.2, 1, (down - 0.6) / 0.4); x.save(); x.translate(KX, KY - 230); x.scale(s, s); x.font = font(96); x.textAlign = 'center'; x.lineWidth = 22; x.strokeStyle = INKC; x.strokeText('DOWN?', 0, 0); x.fillStyle = '#ffd23a'; x.fillText('DOWN?', 0, 0); x.restore();
    x.strokeStyle = '#ffd23a'; x.lineWidth = 16; for (const [ax, ay] of [[KX + 200, KY - 120], [KX - 200, KY - 110]]) { const bx = lerp(ax, KX, 0.55 * down), by = lerp(ay, KY - 20, 0.55 * down); x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); const a = Math.atan2(by - ay, bx - ax); x.beginPath(); x.moveTo(bx, by); x.lineTo(bx - 40 * Math.cos(a - 0.5), by - 40 * Math.sin(a - 0.5)); x.moveTo(bx, by); x.lineTo(bx - 40 * Math.cos(a + 0.5), by - 40 * Math.sin(a + 0.5)); x.stroke(); } } }
export function den(T) { const g = new T.Group(); g.name = 'den82'; const k = makeKit(T, g);
  const floor = std(T, '#8a5e3a', { roughness: 0.35 }), wall = std(T, '#c8b89a'), wallD = std(T, '#8a7a64'), rug = std(T, '#6a2a2e', { roughness: 0.95 }), sofaM = std(T, '#4a5a7a', { roughness: 0.9 }), sofaD = std(T, '#3a4862', { roughness: 0.9 }), wood = std(T, '#5a3a24'), lampM = std(T, '#f0e0b8', { roughness: 0.8 });
  k.box(8, 0.1, 7, floor, 0, -0.05, 0.5, { r: 0, cls: 'silhouette' }); k.box(8, 2.9, 0.1, wall, 0, 1.45, -2.55, { r: 0, cast: false }); for (const s of [-1, 1]) k.box(0.1, 2.9, 7, wall, s * 4, 1.45, 0.5, { r: 0, cast: false });
  k.box(8, 0.12, 0.04, wallD, 0, 0.06, -2.5, { r: 0, cast: false }); k.box(8, 0.08, 0.06, wallD, 0, 2.86, -2.5, { r: 0, cast: false });
  const rugT = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#6a2a2e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8b060'; x.lineWidth = 14; x.strokeRect(30, 30, w - 60, h - 60); x.lineWidth = 6; x.strokeRect(60, 60, w - 120, h - 120); x.fillStyle = '#d8b060'; x.beginPath(); x.arc(w / 2, h / 2, 60, 0, TAU); x.fill(); });
  k.mesh(new T.PlaneGeometry(3.4, 2.6).rotateX(-PI / 2), std(T, '#ffffff', { map: rugT, roughness: 0.95 }), 0, 0.006, 0.3, { ink: 'none', cast: false });
  // the TV: a big flat screen on the back wall, a console under it with a games box, speakers
  const TX = 0, TY = 1.55, TZ = -2.45, TW = 2.0, TH = 1.12; k.box(TW + 0.12, TH + 0.12, 0.08, blackM(T), TX, TY, TZ - 0.02, { r: 0.02 });
  const CV = document.createElement('canvas'); CV.width = 1024; CV.height = 576; const cx = CV.getContext('2d'), tvT = new T.CanvasTexture(CV); tvT.colorSpace = T.SRGBColorSpace; tvT.anisotropy = 8;
  const scr = new T.Mesh(new T.PlaneGeometry(TW, TH), new T.MeshBasicMaterial({ map: tvT, toneMapped: false, color: '#e0e0e0' })); scr.position.set(TX, TY, TZ + 0.025); mark(scr, { noInk: true }); g.add(scr);
  k.box(2.6, 0.5, 0.45, wood, 0, 0.25, -2.25, { r: 0.02 }); k.box(0.36, 0.08, 0.3, blackM(T), -0.6, 0.54, -2.25, { r: 0.01 }); for (const s of [-1, 1]) k.box(0.22, 0.9, 0.22, blackM(T), s * 1.45, 0.95, -2.3, { r: 0.02 });
  // the window on the back wall at right, curtains; pennants, a framed team photo, shelves
  k.box(1.36, 1.26, 0.06, std(T, '#f4f0e6'), 2.2, 1.6, -2.5, { r: 0.01, cast: false }); k.mesh(new T.PlaneGeometry(1.2, 1.1), basic(T, '#f0c890'), 2.2, 1.6, -2.46, { ink: 'none', cast: false });
  for (const s of [-1, 1]) k.box(0.3, 1.8, 0.08, std(T, '#7a4a3a', { roughness: 0.95 }), 2.2 + s * 0.8, 1.6, -2.42, { r: 0.02, cast: false });
  const PEN = [flag(T, k, 'BEARS', BLUE, GOLD, -2.6, 2.0, -2.47, 0, 1.2), flag(T, k, 'REDS', RED, '#ffffff', -1.6, 2.35, -2.47, 0, 1.0)];
  const ph = canvasTex(T, 300, 220, (x, w, h) => { x.fillStyle = '#f4f0e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#4e8c38'; x.fillRect(16, 16, w - 32, h - 32); for (let i = 0; i < 9; i++) { x.fillStyle = BLUE; x.fillRect(30 + i * 28, 90 + (i % 2) * 20, 18, 50); x.fillStyle = '#f0d8b0'; x.beginPath(); x.arc(39 + i * 28, 80 + (i % 2) * 20, 10, 0, TAU); x.fill(); } });
  k.box(0.66, 0.5, 0.04, wood, -3.2, 1.6, -2.48, { r: 0.01, cast: false }); k.mesh(new T.PlaneGeometry(0.6, 0.44), printed(T, ph), -3.2, 1.6, -2.455, { ink: 'none', cast: false });
  // the sofa (behind the fans, toward +z, facing the TV), a coffee table with snacks, a standing lamp
  const sofa = k.group(0, 0, 1.9, PI); const sk = makeKit(T, sofa); sk.box(2.3, 0.42, 0.9, sofaD, 0, 0.21, 0, { r: 0.06 }); for (let i = 0; i < 3; i++) sk.box(0.72, 0.16, 0.78, sofaM, -0.74 + i * 0.74, 0.5, 0.04, { r: 0.07 }); sk.box(2.3, 0.6, 0.22, sofaD, 0, 0.72, -0.36, { r: 0.08 }); for (const s of [-1, 1]) sk.box(0.2, 0.62, 0.9, sofaD, s * 1.2, 0.36, 0, { r: 0.08 });
  k.box(1.1, 0.06, 0.6, wood, -1.9, 0.42, 0.9, { r: 0.01 }); for (const [x, z] of [[-2.35, 0.7], [-1.45, 0.7], [-2.35, 1.1], [-1.45, 1.1]]) k.box(0.05, 0.4, 0.05, wood, x, 0.2, z, { r: 0 });
  k.cyl(0.14, 0.12, 0.08, std(T, '#e8e0cc', { roughness: 0.4 }), -1.8, 0.49, 0.9, { seg: 16 }); for (let i = 0; i < 6; i++) k.sph(0.03, std(T, '#e8b860'), -1.8 + 0.05 * Math.cos(i), 0.54, 0.9 + 0.05 * Math.sin(i), { seg: 8 });
  k.cyl(0.03, 0.03, 0.12, std(T, RED, { roughness: 0.3 }), -2.1, 0.51, 1.0, { seg: 10 }); k.cyl(0.03, 0.03, 0.12, std(T, BLUE, { roughness: 0.3 }), -1.55, 0.51, 0.75, { seg: 10 });
  k.cyl(0.15, 0.18, 0.03, wood, 3.2, 0.015, -1.6, { seg: 16 }); k.cyl(0.015, 0.015, 1.5, std(T, '#c8a040', { metalness: 0.6, roughness: 0.3 }), 3.2, 0.77, -1.6, { seg: 8 }); k.cyl(0.18, 0.28, 0.32, lampM, 3.2, 1.62, -1.6, { seg: 18, open: true });
  const update = (t) => { PEN.forEach((p, i) => { p.rotation.y = 0.05 * Math.sin(t * 1.2 + i); }); };
  let key = ''; const state = ({ t = 0, replay = {} } = {}) => { const q = [replay.zoom ?? 0, replay.ring ?? 0, replay.down ?? 0].map(v => Math.round(v * 60) / 60).join('|') + '|' + Math.round(t * 15); if (q !== key) { key = q; replayDraw(cx, 1024, 576, { ...replay, t }); tvT.needsUpdate = true; } };
  const marks = { fanL: V3(T, -0.55, 0, 0.35), fanR: V3(T, 0.55, 0, 0.35), tv: V3(T, TX, TY, TZ + 0.03) };
  const U = done(g, { kind: 'den82', indoors: true, update, marks, skipTone: [], floorY: 0, bg: new T.Color('#1a1418'), classes: { wood: [floor, wood], wall: [wall, wallD], cloth: [rug, sofaM, sofaD, lampM] }, mirror: [floor] }).userData;
  U.state = state; state({}); return g; }
