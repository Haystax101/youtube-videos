// READY: cast specs, paperclip, trade items (fishPen doorknob campStove generator snowmobile rentKey ticket guitar snowGlobe filmScript bubble)
//        sets flat05 stoop05 road05 den05 (ep 076, agent A)
// swap2005.js: ep 076 "He traded one red paperclip for a house" (Canada 2005-2006), part A. Reusable: any "trade up" / swap story, a small
// rented flat with a laptop, a winter doorstep, a road trip with a car and trailer, a collector's den of snow globes.
// Studio-finish sets for the 074-style page (episodes/076-red-paperclip-traded-house/swap.html): plain MeshStandard paint that studio.js lays
// scanned surfaces over (userData.classes), canvas text, bevelled shapes (interiors.js makeKit). 1 unit = 1 m, y up, ground y = 0, every set
// faces +z (the camera side). Every update / set() is a pure function of its arguments (frames render out of order).
// NO real logos, brands or likenesses: the web page is an invented "SWAP BOARD", the car is a generic open-top runabout, the actor and the rocker
// are invented characters (a theatrical TV actor in a cardigan and ascot, a rocker in a leather jacket with a red guitar).
//
//   import * as SW from '../../prototypes/ricks-look/swap2005.js';
// ---- CAST (plain makeSticky specs: X.makeSticky(THREE, { rich: X.RICH, ...SW.kyleSpec() })) ----
//   SW.kyleSpec()        KYLE, our hero: 20s, cheerful, red knit beanie, teal hoodie with a white drawstring collar, jeans, white trainers.
//   SW.womanSpec(i)      i 0: the fish-pen woman (bun, mustard coat, scarf); i 1: her friend (bob, glasses, plum coat).
//   SW.knobManSpec()     the doorknob man (flat cap, moustache, check shirt, braces).
//   SW.actorSpec()       THE ACTOR (invented TV actor): silver swept hair, big brows, cardigan over a shirt, wine ascot. Theatrical.
//   SW.rockerSpec()      THE ROCKER (invented): long black hair, leather jacket over a white tee, black jeans.
//   SW.extraSpec(i)      passers-by / neighbours in winter coats and hats (i 0..7).
// ---- PROPS (Groups; X.addProp them; origin and facing noted; all face +z) ----
//   SW.paperclip(T, { len })   THE RED PAPERCLIP: glossy red wire, long axis y, flat in x-y, origin at its centre, len metres tall (0.12 default:
//                              oversized so it reads in close-ups; 0.034 is real size).
//   SW.fishPen(T)        a ballpoint pen shaped like a fish (orange body, blue fins), long axis x, nib at -x, 0.19 long; userData.set({ wag }).
//   SW.doorknob(T)       a brass doorknob with a painted cartoon face on its +z side, spindle and rose plate along -z (0.12 deep).
//                        userData.set({ wink 0..1, grin 0..1, look -1..1 }).
//   SW.campStove(T)      a green two-burner camping stove, lid up (0.56 x 0.36 x 0.32 with the lid), base on y = 0, front +z.
//   SW.generator(T)      a red-framed petrol generator (0.62 x 0.48 x 0.46), base on y = 0, front +z.
//   SW.snowmobile(T)     an unbranded yellow and black snowmobile, long axis x (skis at +x), 2.5 x 1.1 x 1.0, base on y = 0.
//   SW.rentKey(T)        a big brass key (0.42 long, along x, bit at +x) with a paper tag "1 YEAR FREE RENT"; origin at the bow.
//   SW.ticket(T)         a big golden ticket card "AN AFTERNOON WITH A ROCK STAR" (0.46 x 0.2, faces +z), origin at its centre.
//   SW.guitar(T)         an unbranded red electric guitar, body at the origin (face +z), neck along +x (1.0 long). Strap not modelled.
//   SW.snowGlobe(T, { r, seed, scene })  a snow globe: glass ball (r 0.09 default) on a wooden base, a tiny house and pine inside, snow
//                        flakes that swirl: userData.set(t, shake 0..1) (pure function of t). Base on y = 0. scene: 'house' | 'tree' | 'man'.
//   SW.filmScript(T)     a film script (0.21 x 0.3 stack, faces +z, origin at its centre): cover "SCRIPT" with a gold star and "YOUR PART".
//   SW.bubble(T, text)   a thought bubble card (1.1 x 0.8, faces +z, origin at its centre, little puffs trailing down-left) with a drawn
//                        house and the text (default "HOUSE?"). Turn it to the camera with lookAt.
//   SW.shovel(T)         a snow shovel (handle along +y from the origin, blade below).
//   SW.houseKey(T)       a giant shiny key whose bow is a little house shape (0.5 long along x, bit at +x), origin at the bow.
// ---- SETS (Groups for X.addSet; userData { kind, indoors, marks, update(t, s), classes, mirror, skipTone, wind, bg, floorY }) ----
//   await SW.flat05(X)   INDOOR, LOOK 'flat05' (grey winter daylight through one window). Kyle's small rented flat. Room x -3..3, z -2.6..3
//     (camera side +z open), height 2.7. WINDOW in the back wall (centre x 1.1, y 1.55, 1.4 x 1.3) onto a snowy street, with snow falling outside.
//     THE DESK stands free in the room facing +z: marks.desk (top centre, y 0.75; 1.3 x 0.66, long axis x), marks.seat (Kyle stands / sits
//     behind it facing +z; chair seat y 0.47), the laptop on it (screen faces -z, toward Kyle; marks.screen = screen centre, set-local, its
//     normal is -z) and marks.clip (where the red clip lies on the desk: the shots put the clip prop there; the set has none).
//     G.userData.laptop({ typed 0..1, posted 0..1, replies 0..4, cursor 0..1 (pointer to POST), t }): the invented SWAP BOARD page.
//     Mattress with a duvet on the floor at the right (marks.bed), moving boxes, a floor lamp, a radiator under the window, a map poster.
//     marks.walk0 / walk1 (a walk across the front of the desk), marks.window.
//   await SW.stoop05(X)  OUTDOOR, LOOK 'stoop05' (bright snowy winter day). Kyle's front door: a brick walk-up facade along x at z -1.6 with a
//     white front door (centre x 0, sill y 0.18), a stone stoop landing x -1.3..1.3, z -1.6..0, top y 0.18 (marks.landing = front-centre
//     of the landing, y 0.18: Kyle stands here, facing +z), the sidewalk z 0..3 (marks.visit = where visitors stand, facing -z), a street
//     z 3..12 with parked cars, the next-door stoop at x +5.2 (a neighbour shovels snow there: marks.shovel), bare trees, lamp posts,
//     snow banks. update(t, s): nothing time-based beyond s (the shots move people).
//   await SW.road05(X)   OUTDOOR, LOOK 'road05' (crisp winter prairie afternoon). A two-lane highway along x (x -300..1600, lanes z +-1.8),
//     snowy fields, pine stands, telephone poles every 32 m at z -9, a fence at z +11, low hills, road signs ("NEXT SWAP 40 km").
//     THE RIG (G.userData.rig, a Group in set coordinates, rebuilt nowhere: update moves it): an open-top red runabout (nose +x, driver seat
//     at rig-local marks.driver: seat y 0.62, x -0.25, z -0.42 (left-hand drive), faces +x) towing a flatbed trailer (bed top y 0.62,
//     rig-local x -3.1..-6.7, z -0.9..0.9; marks.bed = bed centre, marks.wheel, marks.ticket = the ticket post's slot at the front of the bed). The rig also carries ITS OWN copies of the items (stove, generator,
//     snowmobile, rentKey on a post, ticket on a post): update(t, s) with s.rig = { x0, v, t0 } (rig x = x0 + v (t - t0)) and
//     s.load = [[name, tIn], ...] (time order): each item drops onto the bed at tIn (falls 0.35 s, bounces), the item before it flies off the
//     back. Names: 'stove', 'generator', 'snowmobile', 'key', 'ticket'. G.userData.rigX(t, s) = rig x; marks.* for the rig are rig-local.
//     Wheels spin with the distance driven.
//   await SW.den05(X)    INDOOR, LOOK 'den05' (warm lamp-lit evening). The actor's den: wood-panelled room x -3.5..3.5, z -3..3, height 3.1,
//     a wall of shelves full of snow globes on the back wall (x -2.8..2.8, 5 shelves), a film poster ("THE SNOW KING", invented), a
//     director's chair, a leather armchair, a floor lamp, a rug, the door at the right (marks.door: just inside it, faces -x), marks.actor
//     (in front of the shelves, faces +z), marks.globes (the front row of swirling globes: G.userData.swirl(t, k) swirls them).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';

const TAU = Math.PI * 2, PI = Math.PI, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.78, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const noCheck = (o) => mark(o, { noCheck: true });
const keep = (o) => mark(o, { keep: true });
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], wind: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px, w = 800) => `${w} ${px}px Poppins, "Arial Black", sans-serif`;
function txt(x, s, px, X, Y, fill, o = {}) { x.font = o.font || font(px, o.w); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.lineWidth = o.lw || px * 0.18; x.strokeStyle = o.stroke; x.strokeText(s, X, Y, o.max); } x.fillStyle = fill; x.fillText(s, X, Y, o.max); }
const plane = (k, T, w, h, mat, x, y, z, ry = 0, o = {}) => k.mesh(new T.PlaneGeometry(w, h), mat, x, y, z, { ink: 'none', cast: false, rot: [0, ry, 0], ...o });
const V3 = (T, x, y, z) => new T.Vector3(x, y, z);
const rrect = (x, X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
export const RED = '#e0262a';

// ============================================================ cast specs
export const kyleSpec = (o = {}) => ({ bean: true, seed: 7601, hat: 'beanie', hatC: '#d8322e', hair: '#6a4028', hairStyle: 'side', brows: 'thick', browC: '#4a2c1a', stubble: true, wide: 1.0,
  costume: { base: '#2c8c8a', collar: '#eef0ea', neckerchief: '#eef0ea', patch: '#257a78', seed: 7601 }, sleeve: '#2c8c8a', legC: '#3c5478', shoe: '#eeeee8', ...o });
const WOM = [{ seed: 7611, hat: 'none', hair: '#3a2416', hairStyle: 'bun', costume: { base: '#d8a030', coat: '#c8901e', lapels: '#a8741a', neckerchief: '#c8302e', buttons: '#5a3a1a', seed: 7611 }, sleeve: '#c8901e', legC: '#3a3040' },
  { seed: 7614, hat: 'none', hair: '#a8582a', hairStyle: 'bob', glasses: true, costume: { base: '#7a3a6a', coat: '#6a2c5c', lapels: '#4a1e40', buttons: '#e8d8a0', seed: 7614 }, sleeve: '#6a2c5c', legC: '#2a2a34' }];
export const womanSpec = (i = 0, o = {}) => ({ bean: true, brows: 'thick', wide: 0.94, shoe: '#2a1e1a', ...WOM[i % 2], ...o });
export const knobManSpec = (o = {}) => ({ bean: true, seed: 7621, hat: 'flatcap', hatC: '#5a4a3a', hair: '#8a8a88', hairStyle: 'side', tache: true, tacheC: '#7a7470', brows: 'thick', browC: '#5a5450', wide: 1.1,
  costume: { base: '#b83a2a', vstripes: '#7a2218', stripes: '#7a2218', stripeN: 8, braces: '#3a2a1a', trousers: '#4a4a40', seed: 7621 }, sleeve: '#b83a2a', legC: '#4a4a40', shoe: '#2a1e16', ...o });
export const actorSpec = (o = {}) => ({ bean: true, seed: 7631, hat: 'none', hair: '#dcdad4', hairStyle: 'side', brows: 'bushy', browC: '#8a8680', wide: 1.08, tache: false,
  costume: { base: '#f2ece0', vest: '#c88a2a', buttons: '#6a4422', cravat: '#8a1a3a', collar: '#ffffff', seed: 7631 }, sleeve: '#c88a2a', legC: '#3a3442', shoe: '#5a2a1a', ...o });
export const rockerSpec = (o = {}) => ({ bean: true, seed: 7641, hat: 'none', hair: '#141016', hairStyle: 'bob', brows: 'thick', browC: '#141016', stubble: true, wide: 1.02,
  costume: { base: '#f2f0ea', coat: '#1c1a22', lapels: '#2c2a34', buttons: '#c8ccd4', belt: '#111', buckle: '#d8dce4', seed: 7641 }, sleeve: '#1c1a22', legC: '#1a1a22', shoe: '#111014', ...o });
const EXC = [['#3a5a8a', '#2a2a30', 'beanie', '#e8e4dc'], ['#8a3a2a', '#3a3440', 'none', null], ['#4a6a3a', '#2a2a34', 'flatcap', '#4a3a2a'], ['#5a4a6a', '#2c2c34', 'beanie', '#d8a030'],
  ['#2a4a5a', '#3a3a40', 'none', null], ['#a8743a', '#2a2a30', 'beanie', '#2a6a8a'], ['#6a6e78', '#3a3440', 'flatcap', '#2a2a30'], ['#8a2a4a', '#2a2a30', 'none', null]];
export const extraSpec = (i = 0, o = {}) => { const [b, l, h, hc] = EXC[i % EXC.length];
  return { bean: true, seed: 7650 + i * 3, hat: h, hatC: hc || '#333', hair: ['#3a2416', '#a8743a', '#1a1214', '#7a4a2c'][i % 4], hairStyle: ['side', 'bob', 'bowl', 'bun'][i % 4], brows: 'thick', wide: [1, 0.94, 1.06, 0.98][i % 4],
    costume: { base: b, coat: K.shade(b, 0.85), lapels: K.shade(b, 0.7), buttons: '#2a2a2a', neckerchief: i % 2 ? '#e8e4dc' : undefined, seed: 7650 + i }, sleeve: K.shade(b, 0.85), legC: l, shoe: '#2a1e1a', ...o }; };

// ============================================================ THE RED PAPERCLIP
// two nested U loops of wire (the classic clip), built in units of its length
function clipPath() { const P = [], arc = (cx, cy, r, a0, a1, n = 14) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } }, line = (x0, y0, x1, y1, n = 6) => { for (let i = 1; i <= n; i++) P.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]); };
  P.push([0.05, 0.36]); line(0.05, 0.36, 0.05, 0.79); arc(0, 0.79, 0.05, 0, PI); line(-0.05, 0.79, -0.05, 0.16); arc(0.04, 0.16, 0.09, PI, TAU); line(0.13, 0.16, 0.13, 0.86); arc(0, 0.86, 0.13, 0, PI, 18); line(-0.13, 0.86, -0.13, 0.3);
  return P.map(([x, y]) => [x, y - 0.5]); }
export function paperclip(T, { len = 0.12, color = RED } = {}) { const g = new T.Group(); g.name = 'paperclip'; const k = makeKit(T, g);
  const pts = clipPath().map(([x, y]) => new T.Vector3(x * len, y * len, 0)), curve = new T.CatmullRomCurve3(pts, false, 'centripetal');
  const m = std(T, color, { roughness: 0.22, metalness: 0.15, emissive: color, emissiveIntensity: 0.12 });
  k.mesh(new T.TubeGeometry(curve, 160, len * 0.03, 10, false), m, 0, 0, 0, { ink: 'none' }); for (const p of [pts[0], pts.at(-1)]) k.sph(len * 0.03, m, p.x, p.y, 0, { seg: 10, seg2: 8 });
  g.userData.len = len; return g; }

// ============================================================ the trade items
export function fishPen(T) { const g = new T.Group(); g.name = 'fishPen'; const k = makeKit(T, g), body = std(T, '#ff8a2a', { roughness: 0.35 }), fin = std(T, '#2f7fd0', { roughness: 0.4 }), dk = std(T, '#17121c', { roughness: 0.3 }), metal = std(T, '#d8dce4', { roughness: 0.25, metalness: 0.8 });
  const b = k.mesh(new T.SphereGeometry(0.05, 18, 12), body, 0.01, 0, 0, { ink: 'none' }); b.scale.set(1.75, 0.82, 0.62);
  k.cyl(0.012, 0.007, 0.07, metal, -0.1, 0, 0, { rot: [0, 0, PI / 2], seg: 10 }); k.cyl(0.002, 0.006, 0.02, dk, -0.144, 0, 0, { rot: [0, 0, PI / 2], seg: 8 });
  for (const s of [-1, 1]) { k.sph(0.009, std(T, '#ffffff'), -0.055, 0.012, s * 0.028, { seg: 10 }); k.sph(0.005, dk, -0.059, 0.013, s * 0.034, { seg: 8 }); }
  const dorsal = new T.Shape(); dorsal.moveTo(-0.03, 0); dorsal.lineTo(0.02, 0.035); dorsal.lineTo(0.05, 0); dorsal.closePath(); k.ext(dorsal, 0.006, fin, 0, 0.036, 0, { bevel: 0.002 });
  const tail = new T.Group(); tail.position.set(0.09, 0, 0); g.add(tail); const kt = makeKit(T, tail); const ts = new T.Shape(); ts.moveTo(0, 0); ts.lineTo(0.06, 0.04); ts.lineTo(0.045, 0); ts.lineTo(0.06, -0.04); ts.closePath(); kt.ext(ts, 0.008, fin, 0, 0, 0, { bevel: 0.002 });
  for (let i = 0; i < 3; i++) k.box(0.004, 0.05 - i * 0.008, 0.062, std(T, '#e8601a', { roughness: 0.4 }), 0.0 + i * 0.022, 0, 0, { r: 0.002 });
  g.userData.set = ({ wag = 0 } = {}) => { tail.rotation.y = 0.45 * wag; }; noCheck(g); return g; }

function knobFaceTex(T, kind) { return canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = INK; x.strokeStyle = INK; x.lineWidth = 12;
  const eye = (cx, closed) => { if (closed) { x.beginPath(); x.arc(cx, 104, 20, PI * 1.05, PI * 1.95); x.stroke(); } else { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx, 100, 24, 30, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(cx + (kind === 'look' ? 8 : 0), 106, 12, 0, TAU); x.fill(); } };
  eye(88, false); eye(168, kind === 'wink'); x.beginPath(); if (kind === 'flat') { x.moveTo(84, 176); x.quadraticCurveTo(128, 190, 172, 176); x.stroke(); } else { x.fillStyle = '#7a1a1a'; x.moveTo(70, 160); x.quadraticCurveTo(128, 240, 186, 160); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#ffffff'; x.fillRect(96, 164, 64, 16); }
  x.lineWidth = 9; x.beginPath(); x.moveTo(64, 56); x.quadraticCurveTo(88, 44, 108, 56); x.moveTo(148, kind === 'wink' ? 66 : 56); x.quadraticCurveTo(168, 44, 192, 56); x.stroke(); }); }
export function doorknob(T) { const g = new T.Group(); g.name = 'doorknob'; const k = makeKit(T, g), brass = std(T, '#e0b04a', { roughness: 0.22, metalness: 0.85 }), dk = std(T, '#a07a2a', { roughness: 0.3, metalness: 0.8 });
  k.sph(0.045, brass, 0, 0, 0, { seg: 24, seg2: 18 }); k.cyl(0.016, 0.022, 0.05, brass, 0, 0, -0.05, { rot: [PI / 2, 0, 0], seg: 14 }); k.cyl(0.04, 0.04, 0.01, dk, 0, 0, -0.08, { rot: [PI / 2, 0, 0], seg: 20 }); k.box(0.012, 0.012, 0.05, std(T, '#8a8e96', { metalness: 0.8, roughness: 0.3 }), 0, 0, -0.105, { r: 0.002 });
  const TX = { open: knobFaceTex(T, 'open'), wink: knobFaceTex(T, 'wink'), flat: knobFaceTex(T, 'flat'), look: knobFaceTex(T, 'look') };
  const face = new T.Mesh(new T.SphereGeometry(0.0462, 24, 18, PI / 2 - PI * 0.36, PI * 0.72, PI * 0.18, PI * 0.64), new T.MeshStandardMaterial({ map: TX.open, transparent: true, alphaTest: 0.4, roughness: 0.5, depthWrite: false })); face.rotation.y = 0;
  g.add(face); face.userData.noInk = true; face.renderOrder = 2;
  g.userData.set = ({ wink = 0, grin = 1, look = 0 } = {}) => { face.material.map = wink > 0.5 ? TX.wink : grin < 0.5 ? TX.flat : look > 0.5 ? TX.look : TX.open; face.rotation.y = 0.08 * look; };
  noCheck(g); return g; }

export function campStove(T) { const g = new T.Group(); g.name = 'campStove'; const k = makeKit(T, g), green = std(T, '#2f7a3a', { roughness: 0.45, metalness: 0.3 }), dk = std(T, '#1e2a22', { roughness: 0.5 }), steel = std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.8 }), brass = std(T, '#d8b04a', { metalness: 0.7, roughness: 0.3 });
  k.box(0.56, 0.11, 0.3, green, 0, 0.055, 0, { r: 0.012 }); k.box(0.54, 0.02, 0.28, dk, 0, 0.112, 0, { r: 0.004 });
  for (const sx of [-0.14, 0.14]) { k.cyl(0.055, 0.06, 0.02, steel, sx, 0.125, 0.01, { seg: 18 }); for (let i = 0; i < 4; i++) k.box(0.13, 0.008, 0.008, steel, sx, 0.14, 0.01, { r: 0, rot: [0, i * PI / 4, 0] }); }
  k.box(0.56, 0.3, 0.015, green, 0, 0.26, -0.15, { r: 0.006 }); for (const s of [-1, 1]) k.box(0.015, 0.16, 0.2, green, s * 0.275, 0.19, -0.05, { r: 0.004 });
  for (const sx of [-0.14, 0.14]) k.cyl(0.018, 0.018, 0.02, std(T, '#111'), sx, 0.055, 0.16, { rot: [PI / 2, 0, 0], seg: 12 }); k.box(0.12, 0.025, 0.04, steel, 0.2, 0.09, 0.16, { r: 0.006 });
  k.box(0.1, 0.03, 0.03, brass, 0.31, 0.06, 0.02, { r: 0.008, rot: [0, 0, 0] });
  const lab = canvasTex(T, 256, 64, (x, w, h) => { x.fillStyle = '#e8e2c8'; x.fillRect(0, 0, w, h); txt(x, 'CAMP STOVE', 38, w / 2, h / 2 + 2, '#1e3a24'); }); plane(k, T, 0.2, 0.05, std(T, '#ffffff', { map: lab, roughness: 0.6 }), -0.02, 0.055, 0.152);
  noCheck(g); return g; }

export function generator(T) { const g = new T.Group(); g.name = 'generator'; const k = makeKit(T, g), red = std(T, '#d8322e', { roughness: 0.4, metalness: 0.4 }), yel = std(T, '#f2c230', { roughness: 0.35 }), dk = std(T, '#2a2a30', { roughness: 0.5, metalness: 0.4 }), steel = std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.8 });
  for (const x of [-0.29, 0.29]) for (const z of [-0.21, 0.21]) k.cyl(0.018, 0.018, 0.44, red, x, 0.22, z, { seg: 10 });
  for (const y of [0.02, 0.44]) for (const z of [-0.21, 0.21]) k.cyl(0.018, 0.018, 0.6, red, 0, y, z, { rot: [0, 0, PI / 2], seg: 10 });
  for (const y of [0.02, 0.44]) for (const x of [-0.29, 0.29]) k.cyl(0.018, 0.018, 0.44, red, x, y, 0, { rot: [PI / 2, 0, 0], seg: 10 });
  k.box(0.38, 0.14, 0.3, yel, 0.04, 0.38, 0, { r: 0.05 }); k.cyl(0.035, 0.035, 0.03, dk, 0.12, 0.465, 0, { seg: 14 });
  k.box(0.3, 0.2, 0.26, dk, -0.05, 0.16, 0, { r: 0.03 }); k.cyl(0.08, 0.08, 0.06, steel, 0.17, 0.16, 0.05, { rot: [PI / 2, 0, 0], seg: 18 }); k.cyl(0.03, 0.03, 0.12, steel, -0.22, 0.2, -0.08, { rot: [0, 0, PI / 2], seg: 10 });
  k.box(0.14, 0.1, 0.02, std(T, '#e8e4dc'), -0.12, 0.2, 0.135, { r: 0.006 }); for (const dx of [-0.16, -0.08]) k.cyl(0.012, 0.012, 0.02, std(T, '#111'), dx, 0.2, 0.15, { rot: [PI / 2, 0, 0], seg: 8 });
  noCheck(g); return g; }

export function snowmobile(T) { const g = new T.Group(); g.name = 'snowmobile'; const k = makeKit(T, g), yel = std(T, '#f2c018', { roughness: 0.3, metalness: 0.2 }), blk = std(T, '#1e1e24', { roughness: 0.5 }), steel = std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.8 }), glass = std(T, '#a8d0e8', { roughness: 0.05, transparent: true, opacity: 0.45 }), seat = std(T, '#2a2a34', { roughness: 0.7 });
  // track and tunnel
  k.box(1.5, 0.3, 0.5, blk, -0.45, 0.2, 0, { r: 0.12 }); for (let i = 0; i < 9; i++) k.box(0.04, 0.32, 0.52, std(T, '#33333a'), -1.1 + i * 0.16, 0.2, 0, { r: 0.01 });
  // hood: a long wedge
  const hood = new T.Shape(); hood.moveTo(-0.3, 0); hood.lineTo(0.95, 0); hood.quadraticCurveTo(1.2, 0.1, 1.05, 0.32); hood.lineTo(0.25, 0.62); hood.lineTo(-0.3, 0.62); hood.closePath(); k.ext(hood, 0.86, yel, 0, 0.3, 0, { bevel: 0.04, rot: [0, 0, 0] });
  const stripe = std(T, '#1e1e24', { roughness: 0.4 }); for (const s of [-1, 1]) k.box(0.9, 0.06, 0.02, stripe, 0.45, 0.62, s * 0.445, { r: 0.01, rot: [0, 0, -0.36] });
  k.box(0.04, 0.32, 0.7, glass, 0.18, 1.04, 0, { r: 0.02, rot: [0, 0, -0.5] }).userData.noCheck = true;
  k.box(1.1, 0.16, 0.42, seat, -0.75, 0.7, 0, { r: 0.07 }); k.box(0.5, 0.1, 0.5, yel, -1.25, 0.6, 0, { r: 0.04 });
  k.cyl(0.02, 0.02, 0.8, steel, -0.02, 0.98, 0, { rot: [PI / 2, 0, 0], seg: 10 }); for (const s of [-1, 1]) k.cyl(0.028, 0.028, 0.14, blk, -0.02, 0.98, s * 0.38, { rot: [PI / 2, 0, 0], seg: 10 });
  k.cyl(0.02, 0.02, 0.3, steel, 0.02, 0.84, 0, { rot: [0, 0, 0.3], seg: 8 });
  for (const s of [-1, 1]) { k.box(1.0, 0.03, 0.1, steel, 1.0, 0.03, s * 0.38, { r: 0.012 }); k.box(0.2, 0.03, 0.1, steel, 1.55, 0.09, s * 0.38, { r: 0.012, rot: [0, 0, 0.6] }); k.cyl(0.02, 0.02, 0.32, blk, 0.9, 0.2, s * 0.38, { seg: 8 }); }
  k.box(0.08, 0.05, 0.12, std(T, '#fff8d0', { emissive: '#fff2b0', emissiveIntensity: 0.6 }), 1.08, 0.48, 0, { r: 0.02 });
  noCheck(g); return g; }

export function rentKey(T) { const g = new T.Group(); g.name = 'rentKey'; const k = makeKit(T, g), brass = std(T, '#e8b84a', { roughness: 0.2, metalness: 0.85 });
  k.mesh(new T.TorusGeometry(0.06, 0.018, 10, 24), brass, 0, 0, 0, { ink: 'none' }); k.box(0.32, 0.03, 0.02, brass, 0.21, 0, 0, { r: 0.008 });
  for (const [x, h] of [[0.31, 0.06], [0.27, 0.04], [0.23, 0.07]]) k.box(0.025, h, 0.02, brass, x, -h / 2, 0, { r: 0.004 });
  const tag = canvasTex(T, 384, 256, (x, w, h) => { x.fillStyle = '#f4ecd6'; rrect(x, 4, 4, w - 8, h - 8, 26); x.fill(); x.strokeStyle = '#a01818'; x.lineWidth = 10; x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(46, h / 2, 14, 0, TAU); x.fill();
    txt(x, '1 YEAR', 74, w / 2 + 24, 82, '#a01818'); txt(x, 'FREE RENT', 56, w / 2 + 24, 170, INK); });
  const tg = new T.Group(); tg.position.set(-0.05, -0.08, 0.01); g.add(tg); const pl = new T.Mesh(new T.PlaneGeometry(0.24, 0.16).translate(0, -0.08, 0), std(T, '#ffffff', { map: tag, side: T.DoubleSide, roughness: 0.8 })); pl.userData.noInk = true; tg.add(pl); tg.rotation.z = 0.15;
  g.userData.tag = tg; noCheck(g); return g; }

export function ticket(T) { const g = new T.Group(); g.name = 'ticket'; const tex = canvasTex(T, 768, 336, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ffd84a'); gr.addColorStop(1, '#f0a020'); x.fillStyle = gr; rrect(x, 6, 6, w - 12, h - 12, 30); x.fill();
    x.strokeStyle = INK; x.lineWidth = 10; x.stroke(); x.setLineDash([14, 12]); x.lineWidth = 5; x.beginPath(); x.moveTo(w - 170, 20); x.lineTo(w - 170, h - 20); x.stroke(); x.setLineDash([]);
    txt(x, 'AN AFTERNOON', 64, (w - 170) / 2 + 10, 80, INK); txt(x, 'WITH A', 46, (w - 170) / 2 + 10, 150, '#a01818'); txt(x, 'ROCK STAR', 78, (w - 170) / 2 + 10, 230, INK);
    x.fillStyle = '#a01818'; const sx = w - 85, sy = h / 2; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 22 : 52; x.lineTo(sx + r * Math.cos(a), sy + r * Math.sin(a)); } x.closePath(); x.fill(); });
  const m = new T.Mesh(new T.BoxGeometry(0.46, 0.2, 0.006), [0, 1, 2, 3].map(() => std(T, '#e8a020')).concat([std(T, '#ffffff', { map: tex, roughness: 0.5 }), std(T, '#ffffff', { map: tex, roughness: 0.5 })])); g.add(m); m.userData.noInk = true; noCheck(g); return g; }

export function guitar(T) { const g = new T.Group(); g.name = 'guitar'; const k = makeKit(T, g), red = std(T, '#d0262a', { roughness: 0.2, metalness: 0.1 }), wht = std(T, '#f2f0ea', { roughness: 0.3 }), wood = std(T, '#c8904a', { roughness: 0.5 }), dk = std(T, '#1e1a1c'), steel = std(T, '#d8dce4', { metalness: 0.9, roughness: 0.2 });
  const s = new T.Shape(); s.moveTo(0.12, 0.05); s.bezierCurveTo(0.2, 0.17, 0.02, 0.2, -0.02, 0.12); s.bezierCurveTo(-0.12, 0.2, -0.24, 0.16, -0.24, 0.0); s.bezierCurveTo(-0.24, -0.16, -0.12, -0.2, -0.02, -0.12); s.bezierCurveTo(0.04, -0.18, 0.2, -0.16, 0.12, -0.05); s.closePath();
  k.ext(s, 0.045, red, 0, 0, 0, { bevel: 0.012 }); const pg = new T.Shape(); pg.moveTo(0.06, 0.04); pg.lineTo(-0.12, 0.08); pg.lineTo(-0.16, -0.02); pg.lineTo(-0.02, -0.08); pg.closePath(); k.ext(pg, 0.004, wht, 0, 0, 0.026, { bevel: 0.002 });
  k.box(0.56, 0.05, 0.025, wood, 0.42, 0, 0.012, { r: 0.008 }); k.box(0.14, 0.075, 0.02, dk, 0.76, 0.0, 0.012, { r: 0.01, rot: [0, 0, 0.08] }); for (let i = 0; i < 3; i++) for (const sy of [-1, 1]) k.cyl(0.008, 0.008, 0.03, steel, 0.72 + i * 0.03, sy * 0.045, 0.012, { seg: 6 });
  for (const x of [-0.04, 0.03]) k.box(0.025, 0.08, 0.01, dk, x, 0, 0.03, { r: 0.004 }); k.box(0.03, 0.09, 0.012, steel, -0.12, 0, 0.03, { r: 0.004 }); for (let i = 0; i < 3; i++) k.cyl(0.012, 0.012, 0.012, wht, -0.16 + i * 0.035, -0.09, 0.03, { rot: [PI / 2, 0, 0], seg: 10 });
  for (let i = 0; i < 4; i++) k.box(0.9, 0.0015, 0.0015, steel, 0.33, -0.015 + i * 0.01, 0.032, { r: 0, cast: false });
  noCheck(g); return g; }

const MC = new WeakMap(); const cm = (T, key, f) => { let m = MC.get(T); if (!m) MC.set(T, (m = {})); return (m[key] ??= f()); };   // shared materials: many globes merge into a few meshes
export function snowGlobe(T, { r = 0.09, seed = 1, scene = 'house', flakes = 26 } = {}) { const g = new T.Group(); g.name = 'snowGlobe'; const k = makeKit(T, g), rr = K.rng(seed), std = (T_, c, o = {}) => cm(T_, c + JSON.stringify(o), () => new T_.MeshStandardMaterial({ color: c, roughness: 0.78, ...o }));
  const woods = ['#5a3420', '#7a4a2a', '#2a2a34', '#8a2a2a', '#2a4a3a'], wood = std(T, woods[seed % woods.length], { roughness: 0.4 }), gold = std(T, '#d8b04a', { metalness: 0.8, roughness: 0.3 });
  k.lathe([[0, 0], [r * 0.95, 0], [r * 1.0, r * 0.1], [r * 0.82, r * 0.5], [r * 0.72, r * 0.62], [0, r * 0.62]], wood, 0, 0, 0, { seg: 22 }); k.cyl(r * 0.74, r * 0.74, r * 0.05, gold, 0, r * 0.62, 0, { seg: 22 });
  const C = r * 0.62 + r * 0.92; const inner = new T.Group(); inner.position.set(0, r * 0.64, 0); g.add(inner); const ki = makeKit(T, inner), snow = std(T, '#f4f6fa', { roughness: 0.9 });
  ki.cyl(r * 0.7, r * 0.72, r * 0.1, snow, 0, r * 0.05, 0, { seg: 20 });
  if (scene === 'house' || scene === 'man') { if (scene === 'house') { const hc = ['#e85a3a', '#3a8ad8', '#f2c230', '#5ab05a'][seed % 4]; ki.box(r * 0.5, r * 0.36, r * 0.4, std(T, hc, { roughness: 0.6 }), -r * 0.05, r * 0.28, 0, { r: r * 0.03 }); ki.mesh(new T.ConeGeometry(r * 0.42, r * 0.28, 4).rotateY(PI / 4).scale(1.1, 1, 0.9), std(T, '#f4f6fa'), -r * 0.05, r * 0.6, 0, { ink: 'none' }); ki.box(r * 0.1, r * 0.16, 0.002, std(T, '#5a3420'), -r * 0.05, r * 0.18, r * 0.2, { r: 0 }); }
    else { ki.sph(r * 0.22, snow, 0, r * 0.3, 0, { seg: 12 }); ki.sph(r * 0.16, snow, 0, r * 0.6, 0, { seg: 12 }); ki.cyl(r * 0.12, r * 0.12, r * 0.12, std(T, '#1e1a1c'), 0, r * 0.8, 0, { seg: 10 }); ki.mesh(new T.ConeGeometry(r * 0.03, r * 0.12, 6).rotateZ(-PI / 2), std(T, '#ff8a2a'), r * 0.08, r * 0.6, r * 0.12, { ink: 'none' }); } }
  ki.mesh(new T.ConeGeometry(r * 0.2, r * 0.55, 7), std(T, '#2f6a3a', { roughness: 0.8 }), r * 0.4, r * 0.38, -r * 0.1, { ink: 'none' });
  const glass = new T.Mesh(new T.SphereGeometry(r, 26, 18), cm(T, 'glass', () => new T.MeshStandardMaterial({ color: '#dceefa', roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.2, depthWrite: false, envMapIntensity: 1.6 }))); glass.position.y = C - r * 0.92 + r * 0.02; glass.position.y = r * 0.62 + r * 0.86; g.add(glass); glass.userData.noInk = true; glass.userData.glass = true; glass.renderOrder = 3;
  const hl = new T.Mesh(new T.CircleGeometry(r * 0.22, 14), cm(T, 'hl', () => new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }))); hl.position.set(-r * 0.45, glass.position.y + r * 0.45, r * 0.72); hl.scale.set(0.6, 1, 1); hl.rotation.z = 0.6; g.add(hl); hl.userData.noInk = true;
  // flakes: little white discs that swirl round the axis and sink (positions from t)
  const fl = new T.Group(); fl.position.y = glass.position.y; g.add(fl); const fm = cm(T, 'flake', () => new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, side: T.DoubleSide })), fg = new T.CircleGeometry(r * 0.045, 6);
  const F = []; for (let i = 0; i < flakes; i++) { const m = new T.Mesh(fg, fm); m.userData.noInk = true; fl.add(m); F.push({ m, a: rr() * TAU, rad: (0.2 + 0.65 * Math.sqrt(rr())) * r, h: rr(), sp: 0.6 + rr() * 1.2, ph: rr() * TAU }); }
  g.userData.set = (t = 0, shake = 0.4) => { for (const f of F) { const a = f.a + t * f.sp * (0.3 + 1.6 * shake), h = ((f.h - t * 0.05 * (1 - shake) + 1.5 * shake * Math.sin(t * 2 + f.ph) * 0.1) % 1 + 1) % 1, y = (h * 1.6 - 0.75) * r * 0.85;
    const rad = Math.min(f.rad, Math.sqrt(Math.max(0, r * r * 0.8 - y * y))); f.m.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); f.m.rotation.set(a, a * 0.7, 0); } };
  g.userData.set(0, 0.3); g.userData.r = r; g.userData.top = glass.position.y + r; noCheck(g); return g; }

export function filmScript(T) { const g = new T.Group(); g.name = 'filmScript'; const k = makeKit(T, g);
  const cover = canvasTex(T, 420, 600, (x, w, h) => { x.fillStyle = '#f2e8c8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a1a2a'; x.lineWidth = 14; x.strokeRect(16, 16, w - 32, h - 32); for (let i = 0; i < 3; i++) { x.fillStyle = '#5a3a1a'; x.beginPath(); x.arc(40, 120 + i * 180, 10, 0, TAU); x.fill(); }
    txt(x, 'SCRIPT', 92, w / 2 + 14, 140, '#7a1a2a'); x.fillStyle = '#e8b030'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 40 : 96; x.lineTo(w / 2 + 14 + r * Math.cos(a), 320 + r * Math.sin(a)); } x.closePath(); x.fill(); x.strokeStyle = INK; x.lineWidth = 6; x.stroke();
    txt(x, 'YOUR PART', 58, w / 2 + 14, 490, INK); });
  k.box(0.21, 0.3, 0.025, std(T, '#f8f6ee', { roughness: 0.9 }), 0, 0, 0, { r: 0.004 }); plane(k, T, 0.205, 0.295, std(T, '#ffffff', { map: cover, roughness: 0.8 }), 0, 0, 0.0131);
  noCheck(g); return g; }

export function bubble(T, text = 'HOUSE?') { const g = new T.Group(); g.name = 'bubble'; const tex = canvasTex(T, 768, 560, (x, w, h) => { x.clearRect(0, 0, w, h);
    const C = [[384, 220, 150, 250]]; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; C.push([384 + Math.cos(a) * 240, 220 + Math.sin(a) * 140, 72]); } C.push([150, 460, 34], [92, 520, 20]);
    const disc = (c, d) => { x.beginPath(); if (c.length === 4) x.ellipse(c[0], c[1], c[3] + d, c[2] + d, 0, 0, TAU); else x.arc(c[0], c[1], c[2] + d, 0, TAU); x.fill(); };
    x.fillStyle = INK; C.forEach(c => disc(c, 8)); x.fillStyle = '#ffffff'; C.forEach(c => disc(c, -2));
    // a little house: blue walls, red roof, door
    x.strokeStyle = INK; x.lineWidth = 10;
    x.fillStyle = '#3a8ad8'; x.fillRect(170, 190, 120, 100); x.strokeRect(170, 190, 120, 100); x.fillStyle = RED; x.beginPath(); x.moveTo(150, 196); x.lineTo(230, 120); x.lineTo(310, 196); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#f2c230'; x.fillRect(214, 230, 32, 60); x.strokeRect(214, 230, 32, 60);
    txt(x, text, 108, 486, 224, INK, { max: 330 }); });
  const m = new T.Mesh(new T.PlaneGeometry(1.1, 0.8), new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.3, toneMapped: false, side: T.DoubleSide })); g.add(m); mark(g, { noInk: true, noCheck: true, noContact: true, noFit: true }); return g; }

export function houseKey(T) { const g = new T.Group(); g.name = 'houseKey'; const k = makeKit(T, g), gold = std(T, '#f0c040', { roughness: 0.18, metalness: 0.9 });
  const s = new T.Shape(); s.moveTo(-0.09, -0.07); s.lineTo(0.09, -0.07); s.lineTo(0.09, 0.03); s.lineTo(0, 0.11); s.lineTo(-0.09, 0.03); s.closePath(); const hole = new T.Path(); hole.moveTo(-0.025, -0.05); hole.lineTo(0.025, -0.05); hole.lineTo(0.025, 0.0); hole.lineTo(-0.025, 0.0); hole.closePath(); s.holes.push(hole);
  k.ext(s, 0.025, gold, 0, 0, 0, { bevel: 0.008, rot: [0, 0, PI / 2] }); k.box(0.34, 0.04, 0.025, gold, 0.25, 0, 0, { r: 0.01 }); for (const [x, h] of [[0.38, 0.08], [0.33, 0.055], [0.28, 0.09]]) k.box(0.03, h, 0.025, gold, x, -h / 2, 0, { r: 0.005 });
  const rib = std(T, RED, { roughness: 0.6 }); k.mesh(new T.TorusGeometry(0.035, 0.008, 8, 16), rib, -0.13, 0, 0, { ink: 'none' }); noCheck(g); return g; }

// ============================================================ textures and shared dressing
function plankFloor(T, base = '#a87a4e', seed = 5, rep = [3, 3], rough = 0.4) { const P = K.planks(T, { base, n: 10, seed, vary: 0.14 }); P.map.repeat.set(...rep); P.normalMap && P.normalMap.repeat.set(...rep); return std(T, '#ffffff', { map: P.map, normalMap: P.normalMap || null, roughness: rough }); }
function plasterM(T, base, rep = [3, 2], seed = 3) { const P = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [K.shade(base, 0.9), K.shade(base, 1.06)], 0.04, 0.09, 20, 90);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${0.03 * r()})`; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.5 }); P.map.repeat.set(...rep); P.normalMap.repeat.set(...rep); return std(T, '#ffffff', { map: P.map, normalMap: P.normalMap, roughness: 0.9 }); }
function brickM(T, base = '#9a4a34', rep = [4, 3], seed = 9) { const B = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = '#c8bcae'; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
  const bh = 32, bw = 96; for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw + 1; i++) { const ox = (j % 2) * bw / 2 + i * bw; x.fillStyle = K.jitter(base, 0.84 + r() * 0.3, (r() - 0.5) * 10); x.fillRect(ox + 3, j * bh + 3, bw - 6, bh - 6); hx.fillStyle = '#a8a8a8'; hx.fillRect(ox + 3, j * bh + 3, bw - 6, bh - 6);
    for (let q = 0; q < 5; q++) { x.fillStyle = `rgba(0,0,0,${0.08 * r()})`; x.fillRect(ox + 3 + r() * (bw - 12), j * bh + 3 + r() * (bh - 10), 4 + r() * 8, 3); } } }, { strength: 1.4 }); B.map.repeat.set(...rep); B.normalMap.repeat.set(...rep); return std(T, '#ffffff', { map: B.map, normalMap: B.normalMap, roughness: 0.9 }); }
function snowM(T, rep = [20, 20]) { const S = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(77); x.fillStyle = '#eef2f8'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, ['#dfe6f2', '#f8fbff'], 0.2, 0.4, 20, 80);
  for (let i = 0; i < 200; i++) { const cx = r() * w, cy = r() * h, rr = 6 + r() * 26, g = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, '#b0b0b0'); g.addColorStop(1, 'rgba(128,128,128,0)'); hx.fillStyle = g; hx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); } }, { strength: 0.8 });
  S.map.repeat.set(...rep); S.normalMap.repeat.set(...rep); return std(T, '#ffffff', { map: S.map, normalMap: S.normalMap, roughness: 0.75 }); }
function pine(T, k, x, z, s, M, p) { const g = k.group(x, 0, z, 0, p); k.cyl(0.08 * s, 0.12 * s, 1.2 * s, M.bark, 0, 0.6 * s, 0, { p: g, seg: 7 });
  for (let i = 0; i < 4; i++) { const y = (1.0 + i * 0.85) * s, r = (1.25 - i * 0.26) * s; k.mesh(new T.ConeGeometry(r, 1.4 * s, 8), i % 2 ? M.pine : M.pineD, 0, y + 0.5 * s, 0, { p: g, ink: 'none', cast: true }); k.mesh(new T.ConeGeometry(r * 0.8, 0.5 * s, 8), M.snowCap, 0, y + 0.95 * s, 0, { p: g, ink: 'none', cast: false }); } return g; }
function bareTree(T, k, x, z, s, M, r, p) { const g = k.group(x, 0, z, r() * TAU, p); k.cyl(0.1 * s, 0.17 * s, 3.2 * s, M.bark, 0, 1.6 * s, 0, { p: g, seg: 8 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r(), L = (1.1 + r() * 0.9) * s, y = (2.2 + r() * 1.4) * s; const b = k.cyl(0.03 * s, 0.06 * s, L, M.bark, Math.cos(a) * L * 0.35, y + L * 0.3, Math.sin(a) * L * 0.35, { p: g, seg: 6 }); b.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); } return g; }
function natMats(T) { const f = (c) => std(T, c, { roughness: 0.92, flatShading: true }); return { bark: std(T, '#4a3428', { roughness: 0.95 }), pine: f('#2f5a3a'), pineD: f('#244a30'), snowCap: f('#f2f6fb') }; }
function streetViewTex(T, seed = 3) { return canvasTex(T, 1024, 768, (x, w, h) => { const r = K.rng(seed); const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#b8c8dc'); gr.addColorStop(0.6, '#dfe6ee'); gr.addColorStop(1, '#eef2f6'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) { const bx = i * 150 - 20 + r() * 30, bw = 130 + r() * 40, bh = 260 + r() * 260, by = h * 0.78 - bh; x.fillStyle = ['#a05a44', '#8a4a3a', '#b8a490', '#7a5a4a', '#9a6a52'][i % 5]; x.fillRect(bx, by, bw, bh); x.fillStyle = '#f2f4f8'; x.fillRect(bx - 4, by - 10, bw + 8, 14);
    for (let j = 0; j < Math.floor(bh / 70); j++) for (let q = 0; q < 3; q++) { x.fillStyle = r() < 0.25 ? '#ffe2a0' : '#3a4656'; x.fillRect(bx + 14 + q * (bw - 28) / 3, by + 26 + j * 70, (bw - 28) / 3 - 14, 40); }
    x.strokeStyle = '#2a2a30'; x.lineWidth = 4; x.beginPath(); x.moveTo(bx + 10, by + bh); x.lineTo(bx + 40, by + bh - 80); x.lineTo(bx + 40, by + 30); x.stroke(); }
  x.fillStyle = '#f4f7fb'; x.fillRect(0, h * 0.78, w, h * 0.22); x.fillStyle = '#9aa4b0'; x.fillRect(0, h * 0.84, w, h * 0.06); for (let i = 0; i < 12; i++) { x.fillStyle = '#2a2a30'; x.fillRect(i * 90 + 20, h * 0.66, 3, h * 0.12); } }); }

// ============================================================ THE SWAP BOARD laptop screen (invented site)
function drawBoard(x, w, h, st) { const { typed = 1, posted = 0, replies = 0, cursor = 0, t = 0 } = st;
  x.fillStyle = '#f4f6fa'; x.fillRect(0, 0, w, h); x.fillStyle = '#2c8c8a'; x.fillRect(0, 0, w, 74); txt(x, 'SWAP BOARD', 40, 24, 38, '#ffffff', { align: 'left' }); txt(x, 'trade anything', 22, w - 24, 40, '#d8f2ee', { align: 'right', w: 600 });
  x.fillStyle = '#ffffff'; rrect(x, 22, 92, w - 44, 250, 16); x.fill(); x.strokeStyle = '#c8d0dc'; x.lineWidth = 3; x.stroke();
  // the photo of the clip
  x.fillStyle = '#eef0f4'; x.fillRect(40, 110, 200, 214); x.strokeStyle = RED; x.lineWidth = 9; x.beginPath(); x.moveTo(150, 170); x.lineTo(150, 270); x.arc(130, 270, 20, 0, PI); x.lineTo(110, 150); x.arc(140, 150, 30, PI, TAU); x.lineTo(170, 290); x.stroke();
  const T1 = '1 RED PAPERCLIP', T2 = 'Trade it for something', T3 = 'BIGGER OR BETTER!', all = T1.length + T2.length + T3.length, n = Math.floor(typed * all);
  const a = T1.slice(0, n), b = T2.slice(0, Math.max(0, n - T1.length)), c = T3.slice(0, Math.max(0, n - T1.length - T2.length));
  txt(x, a, 44, 262, 140, '#17121c', { align: 'left' }); txt(x, b, 30, 262, 200, '#3a4250', { align: 'left', w: 600 }); txt(x, c, 34, 262, 248, RED, { align: 'left' });
  if (typed < 1 && Math.floor(t * 4) % 2 === 0) { x.font = font(n <= T1.length ? 44 : n <= T1.length + T2.length ? 30 : 34); const ln = n <= T1.length ? a : n <= T1.length + T2.length ? b : c, yy = n <= T1.length ? 140 : n <= T1.length + T2.length ? 200 : 248; x.fillStyle = '#17121c'; x.fillRect(262 + x.measureText(ln).width + 4, yy - 22, 4, 44); }
  // POST button
  const pressed = posted > 0 && posted < 0.4; x.fillStyle = posted >= 0.4 ? '#3aa860' : pressed ? '#1e6a68' : '#2c8c8a'; rrect(x, w - 230, 276, 190, 54, 14); x.fill(); txt(x, posted >= 0.4 ? 'POSTED' : 'POST', 30, w - 135, 304, '#ffffff');
  if (cursor > 0) { const cx = lerp(w * 0.4, w - 150, cursor), cy = lerp(h * 0.9, 310, cursor); x.fillStyle = '#ffffff'; x.strokeStyle = '#17121c'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy + 40); x.lineTo(cx + 11, cy + 30); x.lineTo(cx + 20, cy + 48); x.lineTo(cx + 27, cy + 44); x.lineTo(cx + 18, cy + 27); x.lineTo(cx + 32, cy + 27); x.closePath(); x.fill(); x.stroke(); }
  // replies
  const R = [['I\'ll swap you a', 'FISH PEN!', '#ff8a2a'], ['I have a', 'DOORKNOB', '#d8a030'], ['Want a', 'CAMP STOVE?', '#2f7a3a'], ['Swap for my', 'SNOWMOBILE', '#d8b018']];
  for (let i = 0; i < 4; i++) { const k = clamp(replies - i); if (k <= 0) continue; const y = 362 + i * 96, s = 0.6 + 0.4 * Math.min(1, k * 1.6) + 0.08 * Math.sin(Math.min(1, k * 1.6) * PI);
    x.save(); x.translate(w / 2, y + 42); x.scale(s, s); x.globalAlpha = Math.min(1, k * 3); x.fillStyle = '#ffffff'; rrect(x, -(w - 60) / 2, -40, w - 60, 82, 16); x.fill(); x.strokeStyle = R[i][2]; x.lineWidth = 5; x.stroke();
    x.fillStyle = R[i][2]; x.beginPath(); x.arc(-(w - 60) / 2 + 46, 0, 28, 0, TAU); x.fill(); txt(x, ['A', 'B', 'C', 'D'][i], 28, -(w - 60) / 2 + 46, 2, '#ffffff');
    txt(x, R[i][0], 28, -(w - 60) / 2 + 96, -2, '#3a4250', { align: 'left', w: 600 }); x.font = font(28, 600); txt(x, R[i][1], 34, -(w - 60) / 2 + 106 + x.measureText(R[i][0]).width, -2, '#17121c', { align: 'left' }); x.restore(); } }

// ============================================================ KYLE'S FLAT
export async function flat05(X) { const T = X.THREE, g = new T.Group(); g.name = 'flat05'; const k = makeKit(T, g), r = K.rng(205), V = (x, y, z) => V3(T, x, y, z), X0 = -3, X1 = 3, Z0 = -2.6, Z1 = 3, HH = 2.7;
  const floorM = plankFloor(T, '#b0844e', 21, [3, 3], 0.38), wallM = plasterM(T, '#dcd6c8', [3, 1.5], 7), trimM = std(T, '#f2efe6', { roughness: 0.6 }), ceilM = std(T, '#eeeae0', { roughness: 0.95 });
  const wood = std(T, '#8a5a34', { roughness: 0.5 }), woodL = std(T, '#c8a070', { roughness: 0.55 }), metal = std(T, '#2a2a30', { roughness: 0.4, metalness: 0.5 }), card = std(T, '#c8955a', { roughness: 0.9 }), cloth = std(T, '#5a7aa8', { roughness: 0.95 }), clothW = std(T, '#ecebe4', { roughness: 0.95 });
  // shell: floor, back wall with a window hole, side walls, ceiling
  k.box(X1 - X0 + 0.4, 0.1, Z1 - Z0 + 3, floorM, 0, -0.05, (Z0 + Z1) / 2 + 1, { r: 0, cast: false });
  const WX = 1.1, WW = 1.4, WY0 = 0.9, WY1 = 2.2, wall = (x0, x1, y0, y1) => k.box(x1 - x0, y1 - y0, 0.12, wallM, (x0 + x1) / 2, (y0 + y1) / 2, Z0 - 0.06, { r: 0, cast: false });
  wall(X0, WX - WW / 2, 0, HH); wall(WX + WW / 2, X1, 0, HH); wall(WX - WW / 2, WX + WW / 2, 0, WY0); wall(WX - WW / 2, WX + WW / 2, WY1, HH);
  for (const [x, s] of [[X0, 1], [X1, -1]]) k.box(0.12, HH, Z1 - Z0 + 2, wallM, x - s * 0.06, HH / 2, (Z0 + Z1) / 2 + 1, { r: 0, cast: false });
  k.box(X1 - X0, 0.08, Z1 - Z0 + 2, ceilM, 0, HH + 0.04, (Z0 + Z1) / 2 + 1, { r: 0, cast: false });
  k.box(X1 - X0, 0.1, 0.03, trimM, 0, 0.05, Z0 + 0.015, { r: 0.005, cast: false }); for (const x of [X0, X1]) k.box(0.03, 0.1, Z1 - Z0 + 2, trimM, x + (x < 0 ? 0.015 : -0.015), 0.05, (Z0 + Z1) / 2 + 1, { r: 0.005, cast: false });
  // window frame, sill, mullions; the view and the snow outside
  for (const x of [WX - WW / 2, WX + WW / 2, WX]) k.box(0.07, WY1 - WY0, 0.1, trimM, x, (WY0 + WY1) / 2, Z0, { r: 0.01 }); for (const y of [WY0, WY1, (WY0 + WY1) / 2]) k.box(WW + 0.07, 0.07, 0.1, trimM, WX, y, Z0, { r: 0.01 }); k.box(WW + 0.3, 0.05, 0.22, trimM, WX, WY0 - 0.03, Z0 + 0.08, { r: 0.01 });
  const view = new T.Mesh(new T.PlaneGeometry(9, 6.6), new T.MeshBasicMaterial({ map: streetViewTex(T, 5), toneMapped: false, fog: false })); view.position.set(WX, 1.6, Z0 - 4.5); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  const flakeG = new T.Group(); g.add(flakeG); keep(flakeG); const fm = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, opacity: 0.95, side: T.DoubleSide }), FL = [];
  for (let i = 0; i < 90; i++) { const m = new T.Mesh(new T.CircleGeometry(0.012 + r() * 0.014, 6), fm); flakeG.add(m); FL.push({ m, x: WX + (r() - 0.5) * 2.2, z: Z0 - 0.2 - r() * 3.0, y: r() * 3, v: 0.25 + r() * 0.3, w: r() * TAU }); } ghost(flakeG);
  // radiator under the window, a map poster, a wall clock, a shelf
  { const rd = k.group(WX, 0, Z0 + 0.1); for (let i = 0; i < 12; i++) k.box(0.05, 0.55, 0.1, std(T, '#e8e6e0', { metalness: 0.3, roughness: 0.5 }), -0.36 + i * 0.065, 0.42, 0, { p: rd, r: 0.02 }); }
  const mapT = canvasTex(T, 640, 420, (x, w, h) => { x.fillStyle = '#d8e8f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8dcb0'; x.beginPath(); x.moveTo(40, 300); x.bezierCurveTo(60, 120, 200, 60, 340, 80); x.bezierCurveTo(460, 40, 600, 100, 610, 220); x.bezierCurveTo(560, 300, 480, 360, 300, 330); x.bezierCurveTo(200, 360, 90, 360, 40, 300); x.fill(); x.strokeStyle = '#8a7a5a'; x.lineWidth = 4; x.stroke();
    x.setLineDash([10, 10]); x.strokeStyle = RED; x.lineWidth = 6; x.beginPath(); x.moveTo(560, 250); x.quadraticCurveTo(420, 140, 300, 230); x.quadraticCurveTo(200, 300, 120, 220); x.stroke(); x.setLineDash([]); for (const [px, py] of [[560, 250], [300, 230], [120, 220]]) { x.fillStyle = RED; x.beginPath(); x.arc(px, py, 10, 0, TAU); x.fill(); }
    x.strokeStyle = '#17121c'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); });
  plane(k, T, 1.2, 0.79, std(T, '#ffffff', { map: mapT, roughness: 0.7 }), -1.5, 1.75, Z0 + 0.012);
  { const ck = k.group(-0.25, 2.05, Z0 + 0.02); k.cyl(0.16, 0.16, 0.04, std(T, '#f2efe6'), 0, 0, 0.0, { p: ck, rot: [PI / 2, 0, 0], seg: 24 }); k.mesh(new T.TorusGeometry(0.16, 0.015, 6, 24), metal, 0, 0, 0.02, { p: ck, ink: 'none' }); k.box(0.012, 0.1, 0.01, metal, 0.02, 0.04, 0.03, { p: ck, r: 0, rot: [0, 0, -0.5] }); k.box(0.01, 0.13, 0.01, metal, 0, 0.06, 0.035, { p: ck, r: 0 }); }
  // THE DESK, free-standing, facing +z; Kyle behind it
  const DK = V(-0.55, 0.75, -1.35);
  k.box(1.3, 0.04, 0.66, woodL, DK.x, 0.73, DK.z, { r: 0.01 }); for (const [dx, dz] of [[-0.6, -0.28], [0.6, -0.28], [-0.6, 0.28], [0.6, 0.28]]) k.box(0.05, 0.71, 0.05, metal, DK.x + dx, 0.355, DK.z + dz, { r: 0.008 });
  k.box(1.22, 0.06, 0.03, metal, DK.x, 0.12, DK.z + 0.28, { r: 0.006 });
  // the mug, a lamp, papers, a phone
  k.cyl(0.04, 0.036, 0.09, std(T, '#e8e4dc', { roughness: 0.3 }), DK.x + 0.48, 0.795, DK.z + 0.12, { seg: 16 }); k.mesh(new T.TorusGeometry(0.025, 0.007, 6, 12), std(T, '#e8e4dc'), DK.x + 0.525, 0.8, DK.z + 0.12, { ink: 'none', rot: [0, PI / 2, 0] });
  { const L = k.group(DK.x - 0.52, 0.75, DK.z - 0.18); k.cyl(0.07, 0.08, 0.02, metal, 0, 0.01, 0, { p: L }); k.cyl(0.01, 0.01, 0.36, metal, 0, 0.19, 0, { p: L, rot: [0, 0, 0.25] }); k.cyl(0.01, 0.01, 0.26, metal, -0.1, 0.42, 0.0, { p: L, rot: [0, 0, -0.9] }); k.cyl(0.03, 0.08, 0.1, std(T, RED, { roughness: 0.3 }), 0.06, 0.48, 0, { p: L, rot: [0, 0, -2.3] }); }
  for (let i = 0; i < 3; i++) k.box(0.21, 0.004, 0.29, std(T, '#f8f8f2', { roughness: 0.95 }), DK.x - 0.36 + i * 0.01, 0.752 + i * 0.004, DK.z + 0.1, { r: 0, rot: [0, 0.2 - i * 0.15, 0] });
  k.box(0.07, 0.012, 0.13, std(T, '#1e1e24', { roughness: 0.3 }), DK.x + 0.52, 0.757, DK.z - 0.16, { r: 0.006, rot: [0, 0.4, 0] });
  // the laptop: base on the desk, screen up facing -z (toward Kyle); the screen is a canvas we redraw
  const LP = new T.Group(); LP.position.set(DK.x, 0.75, DK.z + 0.05); g.add(LP); keep(LP); const kl = makeKit(T, LP), shell = std(T, '#3a3e48', { roughness: 0.35, metalness: 0.5 });
  kl.box(0.38, 0.02, 0.26, shell, 0, 0.01, 0, { r: 0.006 }); kl.box(0.34, 0.003, 0.12, std(T, '#1e2028'), 0, 0.021, -0.04, { r: 0 });
  const lid = new T.Group(); lid.position.set(0, 0.02, 0.13); lid.rotation.x = 0.25; LP.add(lid); const kd = makeKit(T, lid); kd.box(0.38, 0.26, 0.012, shell, 0, 0.13, 0, { r: 0.006 });
  const scr = canvasTex(T, 1024, 720, (x, w, h) => drawBoard(x, w, h, { typed: 0 })), sm = new T.Mesh(new T.PlaneGeometry(0.35, 0.235), new T.MeshBasicMaterial({ map: scr, toneMapped: false })); sm.position.set(0, 0.135, -0.0065); sm.rotation.y = PI; lid.add(sm); sm.userData.noInk = true; sm.userData.noCheck = true;
  let lastKey = ''; const laptop = (st = {}) => { const key = JSON.stringify([st.typed ?? 1, st.posted ?? 0, st.replies ?? 0, st.cursor ?? 0, Math.floor((st.t || 0) * 4) % 2]); if (key === lastKey) return; lastKey = key; const c = scr.userData.canvas; drawBoard(c.getContext('2d'), c.width, c.height, st); scr.needsUpdate = true; };
  laptop({ typed: 0 });
  // desk chair behind the desk
  { const c = k.group(DK.x, 0, DK.z - 0.62, 0); k.box(0.48, 0.07, 0.46, std(T, '#2a2a30', { roughness: 0.6 }), 0, 0.47, 0, { p: c, r: 0.03 }); k.box(0.46, 0.5, 0.06, std(T, '#2a2a30', { roughness: 0.6 }), 0, 0.82, -0.22, { p: c, r: 0.03 }); k.cyl(0.03, 0.03, 0.4, metal, 0, 0.23, 0, { p: c, seg: 10 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.3, 0.03, 0.04, metal, Math.cos(a) * 0.15, 0.04, Math.sin(a) * 0.15, { p: c, r: 0.01, rot: [0, -a, 0] }); } }
  // mattress with a duvet on the floor, right; boxes; a floor lamp; a guitar case? no: a laundry basket and shoes
  const BD = V(2.0, 0, -1.2); k.box(1.4, 0.2, 2.0, clothW, BD.x, 0.1, BD.z, { r: 0.06 }); const duv = k.box(1.42, 0.08, 1.4, cloth, BD.x, 0.24, BD.z + 0.25, { r: 0.04 }); duv.rotation.y = 0.04; k.box(0.6, 0.14, 0.38, clothW, BD.x - 0.3, 0.27, BD.z - 0.72, { r: 0.06 });
  for (const [x, z, w, h, d, ry] of [[-2.4, -2.1, 0.6, 0.45, 0.45, 0.2], [-2.45, -2.05, 0.45, 0.35, 0.4, -0.3], [2.5, 0.6, 0.55, 0.4, 0.45, 0.5], [-2.5, 0.4, 0.5, 0.5, 0.5, 0.1]]) { const bx = k.box(w, h, d, card, x, h / 2 + (x === -2.45 ? 0.45 : 0), z, { r: 0.01 }); bx.rotation.y = ry; k.box(w * 1.01, 0.05, 0.08, std(T, '#d8c8a0', { roughness: 0.5 }), x, h + (x === -2.45 ? 0.45 : 0) - 0.01, z, { r: 0, rot: [0, ry, 0] }); }
  { const fl = k.group(2.6, 0, -2.2); k.cyl(0.14, 0.16, 0.03, metal, 0, 0.015, 0, { p: fl }); k.cyl(0.012, 0.012, 1.5, metal, 0, 0.77, 0, { p: fl }); k.cyl(0.13, 0.2, 0.26, std(T, '#f2e8c8', { roughness: 0.9, emissive: '#ffe8b0', emissiveIntensity: 0.25 }), 0, 1.58, 0, { p: fl, open: true }); }
  { const lb = k.group(-1.9, 0, 0.9); k.cyl(0.24, 0.2, 0.42, std(T, '#e8e4dc', { roughness: 0.7 }), 0, 0.21, 0, { p: lb, open: true }); k.sph(0.14, cloth, 0.05, 0.4, 0, { p: lb }); k.sph(0.12, std(T, '#c84a3a'), -0.08, 0.42, 0.06, { p: lb }); }
  const rugT = canvasTex(T, 512, 384, (x, w, h) => { x.fillStyle = '#c8b090'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#a8885a' : '#d8c8a8'; x.fillRect(0, i * h / 9, w, h / 18); } });
  k.mesh(new T.PlaneGeometry(2.0, 1.4).rotateX(-PI / 2), std(T, '#ffffff', { map: rugT, roughness: 1 }), 0.3, 0.004, 0.2, { ink: 'none', cast: false }).userData.noContact = true;
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') { m.geometry.computeBoundingBox(); const sz = m.geometry.boundingBox.getSize(new T.Vector3()); m.userData.noCheck = Math.max(sz.x, sz.y, sz.z) > 1.5; } });
  const marks = { desk: DK.clone(), seat: V(DK.x, 0, DK.z - 0.62), chairSeat: 0.47, screen: (g.updateMatrixWorld(true), sm.getWorldPosition(V(0, 0, 0))), clip: V(DK.x + 0.3, 0.757, DK.z - 0.02), bed: BD.clone(), walk0: V(1.9, 0, 0.5), walk1: V(-0.2, 0, -0.45), window: V(WX, 1.55, Z0), front: V(DK.x, 0, DK.z + 0.75) };
  const U = done(g, { kind: 'flat05', indoors: true, marks, laptop, lid, view, bg: new T.Color('#2a2a30'), floorY: 0, classes: { wood: [wood, woodL, floorM, trimM], wall: [wallM, ceilM], cloth: [cloth, clothW], paper: [card], metal: [metal] }, mirror: [floorM] }).userData;
  U.update = (t) => { for (const f of FL) { const y = ((f.y - t * f.v) % 3 + 3) % 3; f.m.position.set(f.x + 0.06 * Math.sin(t * 1.3 + f.w), y, f.z); f.m.lookAt(f.m.position.x, f.m.position.y, f.m.position.z + 1); } };
  U.update(0); return g; }

// ============================================================ THE DOORSTEP (a brick walk-up on a snowy street)
export async function stoop05(X) { const T = X.THREE, g = new T.Group(); g.name = 'stoop05'; const k = makeKit(T, g), r = K.rng(305), V = (x, y, z) => V3(T, x, y, z), M = natMats(T);
  const brick = brickM(T, '#9a4a34', [6, 5], 11), brick2 = brickM(T, '#7a5a4a', [6, 5], 13), white = std(T, '#f2efe6', { roughness: 0.55 }), stone = std(T, '#b8b4ac', { roughness: 0.85 }), iron = std(T, '#1e1e24', { roughness: 0.45, metalness: 0.5 }), snow = snowM(T, [24, 24]), conc = std(T, '#c8c8c4', { roughness: 0.9 });
  const asph = (() => { const A = K.paint(T, 512, 512, (x, hx, w, h) => { const rr = K.rng(3); x.fillStyle = '#5a5c62'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = rr(); x.fillStyle = v < 0.5 ? `rgba(30,30,34,${0.3 * rr()})` : `rgba(200,200,205,${0.25 * rr()})`; x.fillRect(rr() * w, rr() * h, 2, 2); }
    K.blotch(x, w, h, rr, 30, ['#4a4c52', '#6a6c72'], 0.1, 0.2, 20, 80); }, { strength: 0.7 }); A.map.repeat.set(8, 4); A.normalMap.repeat.set(8, 4); return std(T, '#ffffff', { map: A.map, normalMap: A.normalMap, roughness: 0.7 }); })();
  const FZ = -1.6, LY = 0.18;
  // ground: sidewalk, curb, street, snow banks, the far sidewalk
  k.box(60, 0.1, 3.2, conc, 0, -0.05, 1.5, { r: 0, cast: false }); k.box(60, 0.16, 0.25, stone, 0, 0.0, 3.05, { r: 0.02, cast: false }); k.mesh(new T.PlaneGeometry(60, 10).rotateX(-PI / 2), asph, 0, -0.04, 8.2, { ink: 'none', cast: false }).userData.noCheck = true;
  k.mesh(new T.PlaneGeometry(60, 40).rotateX(-PI / 2), snow, 0, -0.05, -20, { ink: 'none', cast: false }).userData.noCheck = true; k.box(60, 0.1, 3, conc, 0, -0.03, 14.6, { r: 0, cast: false });
  for (let i = 0; i < 22; i++) { const x = -26 + i * 2.5 + r() * 1.2; if (Math.abs(x) < 2.2 || Math.abs(x - 5.2) < 1.8) continue; const b = k.mesh(new T.SphereGeometry(0.7 + r() * 0.4, 10, 8), snow, x, 0, 2.7 + r() * 0.2, { ink: 'none', cast: false }); b.scale.set(1.3, 0.38 + r() * 0.2, 0.6); b.userData.noCheck = true; }
  // THE FACADE: three bays, Kyle's door in the middle; a darker neighbour either side
  k.box(9, 9, 0.4, brick, 0, 4.5, FZ - 0.2, { r: 0, cast: false }); for (const [x, m] of [[-9, brick2], [9, brick2], [18, brick], [-18, brick]]) k.box(9, 8 + (x % 2) * 0.5, 0.4, m, x, 4.2, FZ - 0.2, { r: 0, cast: false });
  k.box(9.2, 0.5, 0.6, white, 0, 9.1, FZ - 0.1, { r: 0.02 }); for (const x of [-9, 9]) k.box(9.2, 0.4, 0.55, white, x, 8.3, FZ - 0.1, { r: 0.02 });
  const glass = std(T, '#5a7088', { roughness: 0.1, metalness: 0.3 }), glassL = std(T, '#ffe2a8', { roughness: 0.3, emissive: '#ffcf80', emissiveIntensity: 0.35 });
  for (const bx of [-9, 0, 9]) for (let j = 0; j < 2; j++) for (const dx of [-3, 3]) { const x = bx + dx, y = 3.0 + j * 3.2, lit = r() < 0.3; k.box(1.3, 1.8, 0.08, lit ? glassL : glass, x, y, FZ + 0.02, { r: 0, cast: false }); k.box(1.6, 0.14, 0.18, white, x, y - 1.0, FZ + 0.08, { r: 0.01 }); k.box(1.6, 0.22, 0.12, white, x, y + 1.0, FZ + 0.06, { r: 0.01 }); k.box(0.06, 1.8, 0.1, white, x, y, FZ + 0.07, { r: 0 }); }
  // the door: white panel door with a glass light, transom with the house number, brass knob, porch lamp, mailbox
  const door = std(T, '#2c6a5a', { roughness: 0.45 }); k.box(1.5, 2.6, 0.12, white, 0, LY + 1.3, FZ + 0.02, { r: 0.02 }); k.box(1.04, 2.14, 0.08, door, 0, LY + 1.07, FZ + 0.08, { r: 0.012 });
  for (const [y, h] of [[0.5, 0.6], [1.45, 0.8]]) k.box(0.74, h, 0.02, std(T, '#24584a', { roughness: 0.5 }), 0, LY + y, FZ + 0.13, { r: 0.006 }); k.box(0.5, 0.5, 0.02, glass, 0, LY + 1.55, FZ + 0.14, { r: 0.004 });
  k.sph(0.04, std(T, '#e0b04a', { metalness: 0.85, roughness: 0.2 }), 0.38, LY + 1.02, FZ + 0.17, { seg: 12 });
  const numT = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#f2efe6'; x.fillRect(0, 0, w, h); txt(x, '6', 96, w / 2, h / 2 + 4, '#17121c'); }); plane(k, T, 0.3, 0.15, std(T, '#ffffff', { map: numT, roughness: 0.6 }), 0, LY + 2.38, FZ + 0.09);
  { const lp = k.group(0.95, LY + 2.0, FZ + 0.15); k.box(0.12, 0.2, 0.06, iron, 0, 0, 0, { p: lp, r: 0.01 }); k.box(0.16, 0.24, 0.16, std(T, '#fff2c8', { emissive: '#ffe0a0', emissiveIntensity: 0.6, roughness: 0.3 }), 0, -0.05, 0.12, { p: lp, r: 0.02 }); }
  { const mb = k.group(-0.95, LY + 1.25, FZ + 0.1); k.box(0.34, 0.42, 0.12, iron, 0, 0, 0, { p: mb, r: 0.02 }); k.box(0.26, 0.03, 0.02, std(T, '#d8b04a', { metalness: 0.8 }), 0, 0.1, 0.065, { p: mb, r: 0 }); }
  // the stoop landing and its iron railing; a doormat
  k.box(2.6, LY, 1.6, stone, 0, LY / 2, FZ + 0.8, { r: 0.02 }); k.box(2.64, 0.03, 1.64, std(T, '#d8d4cc', { roughness: 0.8 }), 0, LY - 0.01, FZ + 0.8, { r: 0.01, cast: false });
  for (const s of [-1, 1]) { k.box(0.04, 0.04, 1.5, iron, s * 1.25, LY + 0.92, FZ + 0.8, { r: 0.01 }); for (let i = 0; i < 7; i++) k.box(0.025, 0.92, 0.025, iron, s * 1.25, LY + 0.46, FZ + 0.1 + i * 0.23, { r: 0 }); k.cyl(0.035, 0.035, 0.08, iron, s * 1.25, LY + 0.98, FZ + 1.58, { seg: 8 }); }
  const matT = canvasTex(T, 256, 160, (x, w, h) => { x.fillStyle = '#8a5a34'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5a3a1e'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); txt(x, 'HELLO', 52, w / 2, h / 2 + 4, '#5a3a1e'); });
  k.mesh(new T.PlaneGeometry(0.9, 0.55).rotateX(-PI / 2), std(T, '#ffffff', { map: matT, roughness: 1 }), 0, LY + 0.006, FZ + 0.5, { ink: 'none', cast: false }).userData.noContact = true;
  // the next-door stoop at x 5.2 (a neighbour shovels its snow) with its own door
  { const NX = 5.2; k.box(2.2, LY, 1.4, stone, NX, LY / 2, FZ + 0.7, { r: 0.02 }); k.box(1.0, 2.1, 0.08, std(T, '#7a2a2a', { roughness: 0.45 }), NX, LY + 1.05, FZ + 0.06, { r: 0.012 }); k.box(1.4, 2.5, 0.1, white, NX, LY + 1.25, FZ + 0.01, { r: 0.02 }); const sb = k.mesh(new T.SphereGeometry(0.6, 10, 8), snow, NX + 1.6, 0.0, 0.8, { ink: 'none', cast: false }); sb.scale.set(1.2, 0.5, 0.8); sb.userData.noCheck = true; }
  { const NX = -5.4; k.box(2.2, LY, 1.4, stone, NX, LY / 2, FZ + 0.7, { r: 0.02 }); k.box(1.0, 2.1, 0.08, std(T, '#2a3a6a', { roughness: 0.45 }), NX, LY + 1.05, FZ + 0.06, { r: 0.012 }); k.box(1.4, 2.5, 0.1, white, NX, LY + 1.25, FZ + 0.01, { r: 0.02 }); }
  // street furniture: bare trees in snow pits, lamp posts, a parked car or two across the street, a bike under snow
  for (const [x, z, s] of [[-3.2, 2.2, 1.2], [8.2, 2.3, 1.3], [-11, 2.2, 1.1], [14, 2.3, 1.2]]) { bareTree(T, k, x, z, s, M, r); k.cyl(0.5, 0.5, 0.06, snow, x, 0.02, z, { seg: 14, cast: false }); }
  let lamp = X.A ? await X.A.loadModel('street_lamp_hook', { fallback: false }).catch(() => null) : null; for (const x of [-7.5, 11.5]) { if (lamp) { const l = x === -7.5 ? lamp : lamp.clone(); l.position.set(x, 0, 2.7); l.rotation.y = PI; g.add(l); keep(l); } else { k.cyl(0.06, 0.08, 4, iron, x, 2, 2.7, { seg: 8 }); k.box(0.3, 0.3, 0.3, std(T, '#fff2c8', { emissive: '#ffe0a0', emissiveIntensity: 0.5 }), x, 4.1, 2.7, { r: 0.04 }); } }
  for (const [name, x, z, ry, col] of [['sedan_green', -4, 11.5, PI, null], ['van', 9, 11.4, PI, '#c8c8c0']]) { const m = X.A ? await X.A.loadModel(name, col ? { color: col } : {}).catch(() => null) : null; if (m) { m.position.set(x, 0, z); m.rotation.y = ry; g.add(m); keep(m); const cap = k.box(4.2, 0.12, 1.6, snow, x, (name === 'van' ? 1.98 : 1.42), z, { r: 0.05 }); cap.userData.noCheck = true; } }
  // across the street: a low row of shopfronts so reverse shots have depth
  for (let i = 0; i < 6; i++) { const x = -20 + i * 8, h = 6 + r() * 3; k.box(7.6, h, 4, i % 2 ? brick2 : brick, x, h / 2, 18.3, { r: 0, cast: false }); k.box(5.6, 2.2, 0.1, glass, x, 1.4, 16.25, { r: 0, cast: false }); k.box(7.8, 0.4, 0.4, white, x, h, 16.4, { r: 0.02 }); }
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') { m.geometry.computeBoundingBox(); const sz = m.geometry.boundingBox.getSize(new T.Vector3()); m.userData.noCheck = Math.max(sz.x, sz.y, sz.z) > 1.5; } });
  const marks = { landing: V(0, LY, FZ + 1.25), door: V(0, LY, FZ + 0.4), visit: V(0, 0, 0.55), shovel: V(5.2, 0, 0.6), walkL: V(-14, 0, 1.4), walkR: V(14, 0, 1.4), LY };
  return done(g, { kind: 'stoop05', indoors: false, marks, floorY: 0, classes: { wall: [brick, brick2], paint: [white, door], stone: [stone, conc], soil: [snow], grit: [asph], metal: [iron] }, mirror: [], update: () => {} }); }

// ============================================================ THE ROAD TRIP (open-top runabout and trailer on a prairie highway)
function runabout(T, k, p) { const red = std(T, '#d8322e', { roughness: 0.3, metalness: 0.35 }), blk = std(T, '#1e1e24', { roughness: 0.5 }), chrome = std(T, '#d8dce4', { roughness: 0.2, metalness: 0.9 }), seatM = std(T, '#3a2a22', { roughness: 0.6 }), glass = std(T, '#bcd8ea', { roughness: 0.05, transparent: true, opacity: 0.35 }), tyre = std(T, '#1a1a1e', { roughness: 0.8 });
  const g = k.group(0, 0, 0, 0, p);
  // tub body with a scooped door line, bonnet, wings
  k.box(3.6, 0.42, 1.66, red, 0, 0.62, 0, { p: g, r: 0.12 }); k.box(1.3, 0.2, 1.6, red, 1.15, 0.9, 0, { p: g, r: 0.1 }); k.box(0.9, 0.22, 1.66, red, -1.35, 0.9, 0, { p: g, r: 0.1 });
  for (const s of [-1, 1]) { k.box(0.9, 0.1, 0.06, red, -0.3, 0.88, s * 0.82, { p: g, r: 0.03 }); k.box(0.9, 0.08, 0.06, red, 0.55, 0.88, s * 0.82, { p: g, r: 0.03 }); }
  k.box(0.1, 0.36, 1.5, chrome, 1.82, 0.62, 0, { p: g, r: 0.04 }); for (let i = 0; i < 6; i++) k.box(0.04, 0.26, 0.03, blk, 1.86, 0.62, -0.55 + i * 0.22, { p: g, r: 0 }); for (const s of [-1, 1]) k.cyl(0.11, 0.11, 0.05, std(T, '#fff8d8', { emissive: '#fff0c0', emissiveIntensity: 0.5 }), 1.84, 0.82, s * 0.6, { p: g, rot: [0, 0, PI / 2], seg: 14 });
  k.box(0.08, 0.18, 1.7, chrome, -1.82, 0.5, 0, { p: g, r: 0.03 }); for (const s of [-1, 1]) k.box(0.04, 0.1, 0.16, std(T, '#c81e1e', { emissive: '#a01010', emissiveIntensity: 0.4 }), -1.84, 0.74, s * 0.66, { p: g, r: 0.01 });
  // windscreen and roll bar; dashboard and wheel; two seats
  k.box(0.05, 0.42, 1.5, glass, 0.42, 1.18, 0, { p: g, r: 0.01, rot: [0, 0, 0.35] }).userData.noCheck = true; k.box(0.06, 0.46, 0.05, blk, 0.42, 1.18, 0.76, { p: g, r: 0.01, rot: [0, 0, 0.35] }); k.box(0.06, 0.46, 0.05, blk, 0.42, 1.18, -0.76, { p: g, r: 0.01, rot: [0, 0, 0.35] });
  k.box(0.3, 0.16, 1.5, blk, 0.32, 0.92, 0, { p: g, r: 0.04 }); const wh = k.mesh(new T.TorusGeometry(0.13, 0.02, 8, 20), blk, 0.22, 0.88, -0.42, { p: g, ink: 'none', rot: [0, PI / 2, 0] }); wh.rotation.set(0, PI / 2, 0.5); wh.rotation.order = 'YXZ'; wh.rotation.x = -1.0;
  for (const z of [-0.42, 0.42]) { k.box(0.5, 0.12, 0.56, seatM, -0.3, 0.6, z, { p: g, r: 0.05 }); k.box(0.12, 0.6, 0.56, seatM, -0.62, 0.86, z, { p: g, r: 0.05, rot: [0, 0, 0.12] }); }
  for (const s of [-1, 1]) k.box(0.06, 0.06, 1.66, chrome, -1.0, 1.42, 0, { p: g, r: 0.02 }), k.box(0.06, 0.56, 0.06, chrome, -1.0, 1.15, s * 0.8, { p: g, r: 0.02 });
  const wheels = []; for (const [x, z] of [[1.15, 0.84], [1.15, -0.84], [-1.25, 0.84], [-1.25, -0.84]]) { const w = k.group(x, 0.36, z, 0, g); k.cyl(0.36, 0.36, 0.26, tyre, 0, 0, 0, { p: w, rot: [PI / 2, 0, 0], seg: 22 }); k.cyl(0.2, 0.2, 0.27, chrome, 0, 0, 0, { p: w, rot: [PI / 2, 0, 0], seg: 16 }); for (let i = 0; i < 5; i++) k.box(0.32, 0.04, 0.28, std(T, '#9aa0a8', { metalness: 0.8 }), 0, 0, 0, { p: w, r: 0, rot: [0, 0, i * PI / 5] }); wheels.push(w); }
  k.box(1.3, 0.04, 0.06, blk, -2.45, 0.45, 0, { p: g, r: 0.01 }); k.sph(0.05, chrome, -3.1, 0.45, 0, { p: g });
  keep(g); return { g, wheels, R: 0.36 }; }
function trailer(T, k, p) { const g = k.group(0, 0, 0, 0, p), wood = std(T, '#a8784a', { roughness: 0.7 }), blk = std(T, '#2a2a30', { roughness: 0.5, metalness: 0.4 }), tyre = std(T, '#1a1a1e', { roughness: 0.8 }), chrome = std(T, '#c8ccd4', { metalness: 0.8, roughness: 0.3 });
  const P = K.planks(T, { base: '#a8784a', n: 6, seed: 9, vary: 0.2 }); const bed = std(T, '#ffffff', { map: P.map, normalMap: P.normalMap || null, roughness: 0.75 });
  k.box(3.6, 0.08, 1.8, bed, -4.9, 0.58, 0, { p: g, r: 0.01 }); k.box(3.6, 0.12, 1.84, blk, -4.9, 0.49, 0, { p: g, r: 0.01 });
  for (const s of [-1, 1]) { k.box(3.6, 0.16, 0.05, blk, -4.9, 0.7, s * 0.9, { p: g, r: 0.01 }); for (let i = 0; i < 5; i++) k.box(0.04, 0.2, 0.05, blk, -3.15 - i * 0.875, 0.7, s * 0.9, { p: g, r: 0 }); }
  k.box(0.05, 0.16, 1.8, blk, -3.12, 0.7, 0, { p: g, r: 0.01 }); k.box(0.05, 0.16, 1.8, blk, -6.68, 0.7, 0, { p: g, r: 0.01 });
  k.box(0.8, 0.06, 0.08, blk, -2.9, 0.47, 0.2, { p: g, r: 0.01, rot: [0, 0.25, 0] }); k.box(0.8, 0.06, 0.08, blk, -2.9, 0.47, -0.2, { p: g, r: 0.01, rot: [0, -0.25, 0] }); k.sph(0.06, chrome, -3.1, 0.47, 0, { p: g });
  const wheels = []; for (const z of [1.05, -1.05]) { const w = k.group(-4.9, 0.3, z, 0, g); k.cyl(0.3, 0.3, 0.22, tyre, 0, 0, 0, { p: w, rot: [PI / 2, 0, 0], seg: 20 }); k.cyl(0.15, 0.15, 0.23, chrome, 0, 0, 0, { p: w, rot: [PI / 2, 0, 0], seg: 14 }); for (let i = 0; i < 4; i++) k.box(0.24, 0.035, 0.24, std(T, '#9aa0a8', { metalness: 0.8 }), 0, 0, 0, { p: w, r: 0, rot: [0, 0, i * PI / 4] }); wheels.push(w); k.box(0.8, 0.05, 0.3, blk, -4.9, 0.66, z * 0.98, { p: g, r: 0.03 }); }
  k.box(0.05, 0.12, 0.2, std(T, '#c81e1e', { emissive: '#a01010', emissiveIntensity: 0.4 }), -6.72, 0.62, 0.7, { p: g, r: 0.01 }); k.box(0.05, 0.12, 0.2, std(T, '#c81e1e', { emissive: '#a01010', emissiveIntensity: 0.4 }), -6.72, 0.62, -0.7, { p: g, r: 0.01 });
  keep(g); return { g, wheels, R: 0.3, bed, wood }; }
function signPost(T, k, p, item, h = 1.0) { const g = k.group(0, 0, 0, 0, p); k.box(0.06, h, 0.06, std(T, '#5a3a22'), 0, h / 2, 0, { p: g, r: 0.01 }); item.position.y = h; g.add(item); return g; }
export async function road05(X) { const T = X.THREE, g = new T.Group(); g.name = 'road05'; const k = makeKit(T, g), r = K.rng(405), V = (x, y, z) => V3(T, x, y, z), M = natMats(T);
  const snow = snowM(T, [160, 40]), dark = std(T, '#3a3a40', { roughness: 0.8 }), poleM = std(T, '#6a4a30', { roughness: 0.9 }), white = std(T, '#f4f4ee', { roughness: 0.6 }), yel = std(T, '#f2c230', { roughness: 0.6 });
  const asph = (() => { const A = K.paint(T, 512, 512, (x, hx, w, h) => { const rr = K.rng(5); x.fillStyle = '#56585e'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = rr(); x.fillStyle = v < 0.5 ? `rgba(30,30,34,${0.3 * rr()})` : `rgba(210,210,214,${0.25 * rr()})`; x.fillRect(rr() * w, rr() * h, 2, 2); }
    K.blotch(x, w, h, rr, 30, ['#4a4c52', '#64666c'], 0.1, 0.2, 20, 80); }, { strength: 0.7 }); A.map.repeat.set(120, 1.2); A.normalMap.repeat.set(120, 1.2); return std(T, '#ffffff', { map: A.map, normalMap: A.normalMap, roughness: 0.72 }); })();
  const XA = -150, XB = 650, LEN = XB - XA, XM = (XA + XB) / 2;
  k.mesh(new T.PlaneGeometry(LEN, 8).rotateX(-PI / 2), asph, XM, 0.01, 0, { ink: 'none', cast: false }).userData.noCheck = true;
  k.mesh(new T.PlaneGeometry(LEN + 400, 900).rotateX(-PI / 2), snow, XM, -0.02, 0, { ink: 'none', cast: false }).userData.noCheck = true;
  for (let x = XA; x < XB; x += 12) k.box(4, 0.012, 0.16, yel, x, 0.016, 0, { r: 0, cast: false }); for (const z of [-3.6, 3.6]) k.box(LEN, 0.012, 0.14, white, XM, 0.016, z, { r: 0, cast: false });
  // shoulders of packed snow and gravel, telephone poles with wires, a fence, pine stands, distant hills
  for (const z of [-4.6, 4.6]) { const b = k.box(LEN, 0.18, 1.4, snow, XM, 0.0, z, { r: 0.08, cast: false }); b.userData.noCheck = true; }
  const POLES = []; for (let x = XA; x < XB; x += 32) for (const z of [9, -12]) { k.cyl(0.11, 0.14, 8, poleM, x, 4, z, { seg: 8 }); k.box(0.08, 0.12, 1.8, poleM, x, 7.4, z, { r: 0.01 }); for (const dz of [-0.75, 0.75]) k.cyl(0.04, 0.04, 0.16, std(T, '#7aa0c0', { roughness: 0.3 }), x, 7.52, z + dz, { seg: 6 }); POLES.push([x, z]); }
  for (const z of [9, -12]) for (const dz of [-0.75, 0.75]) for (let x = XA; x < XB - 32; x += 32) { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([x + 32 * u, 7.5 - 0.7 * Math.sin(PI * u), z + dz]); } k.tube(pts, 0.012, dark, { segs: 16, radial: 4, cast: false }); }
  for (let x = XA; x < XB; x += 3) { k.box(0.08, 1.1, 0.08, poleM, x, 0.55, 11, { r: 0 }); } for (const y of [0.45, 0.85]) k.box(LEN, 0.03, 0.03, dark, XM, y, 11, { r: 0, cast: false });
  for (let i = 0; i < 160; i++) { const x = XA + r() * LEN, side = r() < 0.5 ? -1 : 1, z = side * (16 + r() * 70), s = 0.8 + r() * 1.2; if (Math.abs(z) < 14) continue; pine(T, k, x, z, s, M); }
  for (let i = 0; i < 30; i++) { const x = XA + r() * LEN; pine(T, k, x, -(15 + r() * 6), 0.8 + r() * 0.6, M); }
  const hill = std(T, '#dfe8f2', { roughness: 0.9, flatShading: true }), hillB = std(T, '#c4d0de', { roughness: 0.9, flatShading: true }); for (let i = 0; i < 14; i++) { const h = k.mesh(new T.SphereGeometry(1, 10, 6), i % 2 ? hill : hillB, XA + i * 60 + r() * 30, -4, (i % 2 ? -1 : 1) * (220 + r() * 120), { ink: 'none', cast: false }); h.scale.set(80 + r() * 60, 18 + r() * 16, 40); }
  // a farmstead and a grain bin far off, for scale
  for (const [x, z] of [[120, -70], [420, 80], [-60, 90]]) { k.box(10, 6, 8, std(T, '#a8322a', { roughness: 0.8 }), x, 3, z, { r: 0.05 }); k.mesh(new T.CylinderGeometry(0.01, 7.4, 3, 4, 1).rotateY(PI / 4).scale(1, 1, 0.8), std(T, '#4a4a54'), x, 7.5, z, { cast: false }); k.cyl(3, 3, 8, std(T, '#c8ccd4', { metalness: 0.6, roughness: 0.35 }), x + 12, 4, z, { seg: 16 }); k.mesh(new T.ConeGeometry(3.1, 2, 16), std(T, '#c8ccd4', { metalness: 0.6, roughness: 0.35 }), x + 12, 9, z, { ink: 'none' }); }
  // road signs
  const signT = (a, b) => canvasTex(T, 640, 320, (x, w, h) => { x.fillStyle = '#1e7a46'; rrect(x, 6, 6, w - 12, h - 12, 26); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.stroke(); txt(x, a, 92, w / 2, 112, '#ffffff'); txt(x, b, 84, w / 2, 222, '#ffffff'); });
  for (const [x, a, b] of [[60, 'NEXT SWAP', '40 km'], [180, 'BIGGER', 'OR BETTER'], [330, 'NEXT SWAP', '90 km']]) { const sg = k.group(x, 0, 6.2, 0); for (const dz of [-0.9, 0.9]) k.box(0.1, 3.2, 0.1, std(T, '#9aa0a8', { metalness: 0.6 }), dz, 1.6, 0, { p: sg, r: 0 }); k.box(2.4, 1.2, 0.08, std(T, '#1e7a46'), 0, 2.7, -0.05, { p: sg, r: 0.02 }); const pl = plane(k, T, 2.36, 1.16, std(T, '#ffffff', { map: signT(a, b), roughness: 0.5 }), 0, 2.7, -0.1, PI, { p: sg }); pl.position.z = -0.1; sg.rotation.y = 0; }
  // THE RIG
  const rig = new T.Group(); rig.name = 'rig'; g.add(rig); keep(rig); const kr = makeKit(T, rig); const car = runabout(T, kr, rig), tr = trailer(T, kr, rig);
  const BED = V(-4.9, 0.62, 0), SC = { stove: 1.9, generator: 1.75, snowmobile: 1.0, key: 3.0, ticket: 2.6 }, SLOT = { ticket: V(-3.75, 0.62, 0) };
  const ITEMS = { stove: campStove(T), generator: generator(T), snowmobile: snowmobile(T) }; for (const [n, o] of Object.entries(ITEMS)) { o.scale.setScalar(SC[n]); rig.add(o); o.visible = false; }
  { const key = rentKey(T); key.scale.setScalar(SC.key); key.rotation.set(0, 0, 0.12); const post = new T.Group(); rig.add(post); post.add(signPost(T, kr, post, key, 1.0)); ITEMS.key = post; post.visible = false; post.userData.key = key; }
  { const tk = ticket(T); tk.scale.setScalar(SC.ticket); const post = new T.Group(); rig.add(post); post.add(signPost(T, kr, post, tk, 1.15)); ITEMS.ticket = post; post.visible = false; }
  Object.values(ITEMS).forEach(o => keep(o));
  const BED0 = BED; const rigX = (t, s = {}) => { const R = s.rig || { x0: 0, v: 15, t0: 0 }; return R.x0 + R.v * (t - R.t0); };
  const place = (o, n, t, tIn, tOut) => { o.visible = false; const BED = SLOT[n] || BED0; if (t < tIn - 0.35 || t >= tOut + 0.7) return; o.visible = true; const sc = SC[n], ry = n === 'snowmobile' ? 0 : n === 'key' || n === 'ticket' ? 0 : -0.15;
    if (t < tIn) { const q = (tIn - t) / 0.35; o.position.set(BED.x + 0.4 * q, BED.y + 3.2 * q * q, BED.z); o.rotation.set(0.3 * q, ry + 0.8 * q, 0); }
    else if (t < tOut) { const q = t - tIn, b = Math.exp(-q * 9) * Math.abs(Math.sin(q * 18)) * 0.18; o.position.set(BED.x, BED.y + b, BED.z); o.rotation.set(0, ry, 0); }
    else { const q = t - tOut; o.position.set(BED.x - 1.6 - 9 * q, BED.y + 2.6 * q - 5 * q * q, BED.z + 1.8 * q); o.rotation.set(2.5 * q, ry + 1.2 * q, 3 * q); if (o.position.y < -0.5) o.visible = false; }
    o.scale.setScalar(sc); if (n === 'key') o.userData.key.rotation.z = 0.12 + 0.15 * Math.sin(t * 5); };
  const update = (t, s = {}) => { const x = rigX(t, s); rig.position.set(x, 0, 0); rig.visible = s.rig !== null;
    for (const w of car.wheels) w.rotation.z = -x / car.R; for (const w of tr.wheels) w.rotation.z = -x / tr.R;
    const L = s.load || []; for (const n of Object.keys(ITEMS)) ITEMS[n].visible = false;
    L.forEach(([n, tIn], i) => { const tOut = L[i + 1] ? L[i + 1][1] - 0.05 : 1e9; place(ITEMS[n], n, t, tIn, tOut); });
    rig.position.y = 0.012 * Math.sin(x * 2.1) + 0.006 * Math.sin(x * 5.3); rig.updateMatrixWorld(true); };
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; });
  noCheck(rig);
  const marks = { driver: V(-0.25, 0.62, -0.42), passenger: V(-0.25, 0.62, 0.42), bed: BED.clone(), wheel: V(0.22, 0.9, -0.42), ticket: SLOT.ticket.clone(), poles: POLES };
  return done(g, { kind: 'road05', indoors: false, marks, rig, rigX, items: ITEMS, floorY: 0, classes: { soil: [snow], grit: [asph], wood: [poleM, tr.bed], paint: [white, yel] }, mirror: [], update }); }

// ============================================================ THE ACTOR'S DEN (shelves of snow globes)
export async function den05(X) { const T = X.THREE, g = new T.Group(); g.name = 'den05'; const k = makeKit(T, g), r = K.rng(505), V = (x, y, z) => V3(T, x, y, z), X0 = -3.5, X1 = 3.5, Z0 = -3, Z1 = 3, HH = 3.1;
  const floorM = plankFloor(T, '#7a4a2a', 31, [3, 3], 0.32), panel = (() => { const P = K.planks(T, { base: '#6a3a22', n: 12, seed: 17, vary: 0.12 }); P.map.repeat.set(2, 1); P.map.rotation = PI / 2; return std(T, '#ffffff', { map: P.map, normalMap: P.normalMap || null, roughness: 0.55 }); })();
  const wallM = plasterM(T, '#7a2a32', [3, 1.5], 9), trimM = std(T, '#4a2414', { roughness: 0.45 }), ceilM = std(T, '#3a2218', { roughness: 0.9 }), wood = std(T, '#5a2e18', { roughness: 0.45 }), gold = std(T, '#d8b04a', { metalness: 0.8, roughness: 0.3 }), leather = std(T, '#6a2a1a', { roughness: 0.4 }), cloth = std(T, '#2a3a5a', { roughness: 0.95 });
  k.box(X1 - X0 + 0.4, 0.1, Z1 - Z0 + 3, floorM, 0, -0.05, 1, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.12, wallM, 0, HH / 2, Z0 - 0.06, { r: 0, cast: false }); k.box(X1 - X0, 1.0, 0.04, panel, 0, 0.5, Z0 + 0.02, { r: 0, cast: false }); k.box(X1 - X0, 0.08, 0.06, trimM, 0, 1.02, Z0 + 0.04, { r: 0.01, cast: false });
  for (const [x, s] of [[X0, 1], [X1, -1]]) { k.box(0.12, HH, Z1 - Z0 + 2, wallM, x - s * 0.06, HH / 2, 1, { r: 0, cast: false }); k.box(0.04, 1.0, Z1 - Z0 + 2, panel, x + s * 0.02, 0.5, 1, { r: 0, cast: false }); }
  k.box(X1 - X0, 0.08, Z1 - Z0 + 2, ceilM, 0, HH + 0.04, 1, { r: 0, cast: false }); for (let i = 0; i < 4; i++) k.box(0.16, 0.14, Z1 - Z0 + 2, trimM, -2.4 + i * 1.6, HH - 0.07, 1, { r: 0.01, cast: false });
  // the wall of shelves: 5 shelves x 11 globes, the front row (shelf 1 and 2, centre) swirl
  const SX0 = -2.8, SX1 = 2.8, SZ = Z0 + 0.25, GL = [];
  k.box(SX1 - SX0 + 0.12, 2.75, 0.06, wood, 0, 1.475, Z0 + 0.03, { r: 0.01 }); for (const x of [SX0, -0.93, 0.93, SX1]) k.box(0.06, 2.75, 0.42, wood, x, 1.475, SZ, { r: 0.01 });
  for (let j = 0; j < 5; j++) { const y = 0.25 + j * 0.55; k.box(SX1 - SX0 + 0.06, 0.04, 0.42, wood, 0, y, SZ, { r: 0.006 }); k.box(SX1 - SX0 + 0.06, 0.05, 0.02, gold, 0, y + 0.0, SZ + 0.21, { r: 0, cast: false });
    for (let i = 0; i < 11; i++) { const x = SX0 + 0.26 + i * 0.475 + (r() - 0.5) * 0.06; if ([-0.93, 0.93].some(v => Math.abs(x - v) < 0.12)) continue; const rad = 0.075 + r() * 0.035, swirl = j === 2 && Math.abs(x) < 1.7;
      const gl = snowGlobe(T, { r: rad, seed: 50 + j * 11 + i, scene: ['house', 'tree', 'man', 'house'][(i + j) % 4], flakes: swirl ? 18 : 6 }); gl.position.set(x, y + 0.02, SZ + (r() - 0.5) * 0.08); gl.rotation.y = (r() - 0.5) * 0.6; g.add(gl); if (swirl) { keep(gl); GL.push({ gl, swirl, ph: r() * 10 }); } } }
  // film poster (invented) in a gold frame, a spotlight on a stand, a director's chair, an armchair, a floor lamp, a rug, a side table with a globe
  const posT = canvasTex(T, 512, 760, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1e2a5a'); gr.addColorStop(1, '#6a8ad0'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const rr = K.rng(8); for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(rr() * w, rr() * h * 0.75, 2 + rr() * 4, 0, TAU); x.fill(); }
    x.fillStyle = '#f4f6fa'; x.beginPath(); x.ellipse(w / 2, h * 0.86, w * 0.7, 120, 0, 0, TAU); x.fill(); x.fillStyle = '#17121c'; x.beginPath(); x.arc(w / 2, h * 0.5, 60, 0, TAU); x.fill(); x.fillRect(w / 2 - 70, h * 0.56, 140, 150); x.fillStyle = '#e8b030'; x.beginPath(); x.moveTo(w / 2 - 80, h * 0.44); x.lineTo(w / 2 - 50, h * 0.36); x.lineTo(w / 2, h * 0.42); x.lineTo(w / 2 + 50, h * 0.36); x.lineTo(w / 2 + 80, h * 0.44); x.closePath(); x.fill();
    txt(x, 'THE', 50, w / 2, 70, '#f2d27a'); txt(x, 'SNOW KING', 84, w / 2, 140, '#f2d27a', { stroke: '#17121c', lw: 10 }); txt(x, 'NOW SHOWING', 34, w / 2, h - 40, '#17121c'); });
  k.box(1.0, 1.42, 0.05, gold, X0 + 0.04, 1.85, -1.0, { r: 0.01, rot: [0, PI / 2, 0] }); plane(k, T, 0.92, 1.34, std(T, '#ffffff', { map: posT, roughness: 0.5 }), X0 + 0.075, 1.85, -1.0, PI / 2);
  { const st = k.group(-2.6, 0, 1.3, 0.7); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.cyl(0.015, 0.015, 1.1, std(T, '#1e1e24', { metalness: 0.5 }), Math.cos(a) * 0.22, 0.52, Math.sin(a) * 0.22, { p: st, rot: [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4], seg: 6 }); } k.cyl(0.02, 0.02, 0.8, std(T, '#1e1e24'), 0, 1.4, 0, { p: st, seg: 6 }); k.cyl(0.14, 0.2, 0.32, std(T, '#1e1e24', { metalness: 0.5, roughness: 0.4 }), 0, 1.86, 0.05, { p: st, rot: [0.6, 0, 0], seg: 14 }); k.cyl(0.13, 0.13, 0.01, std(T, '#fff4d0', { emissive: '#ffe8b0', emissiveIntensity: 1.2 }), 0, 1.8, 0.2, { p: st, rot: [0.6 + PI / 2, 0, 0], seg: 14 }); }
  { const dc = k.group(-1.7, 0, 1.8, 0.5); for (const s of [-1, 1]) { k.box(0.04, 0.9, 0.04, std(T, '#c8a070'), s * 0.25, 0.45, 0.2, { p: dc, r: 0, rot: [0.3, 0, 0] }); k.box(0.04, 0.9, 0.04, std(T, '#c8a070'), s * 0.25, 0.45, -0.2, { p: dc, r: 0, rot: [-0.3, 0, 0] }); k.box(0.04, 0.6, 0.04, std(T, '#c8a070'), s * 0.25, 0.95, -0.2, { p: dc, r: 0 }); }
    k.box(0.5, 0.02, 0.42, std(T, '#1e1e24', { roughness: 0.9 }), 0, 0.62, 0, { p: dc, r: 0 }); const bk = canvasTex(T, 256, 96, (x, w, h) => { x.fillStyle = '#1e1e24'; x.fillRect(0, 0, w, h); txt(x, 'STAR', 54, w / 2, h / 2 + 3, '#f2d27a'); }); k.box(0.52, 0.2, 0.02, std(T, '#ffffff', { map: bk }), 0, 1.12, -0.2, { p: dc, r: 0 }); }
  let arm = X.A ? await X.A.loadModel('armchair', { fallback: false }).catch(() => null) : null; if (arm) { arm.position.set(2.5, 0, 0.6); arm.rotation.y = -0.9; g.add(arm); keep(arm); } else { const ac = k.group(2.5, 0, 0.6, -0.9); k.box(0.9, 0.42, 0.8, leather, 0, 0.21, 0, { p: ac, r: 0.1 }); k.box(0.9, 0.6, 0.2, leather, 0, 0.7, -0.32, { p: ac, r: 0.08 }); }
  { const fl = k.group(3.0, 0, -0.5); k.cyl(0.16, 0.18, 0.03, gold, 0, 0.015, 0, { p: fl }); k.cyl(0.014, 0.014, 1.55, gold, 0, 0.8, 0, { p: fl }); k.cyl(0.16, 0.24, 0.3, std(T, '#f2d8a0', { roughness: 0.9, emissive: '#ffcc80', emissiveIntensity: 0.6 }), 0, 1.65, 0, { p: fl, open: true }); }
  const rugT = canvasTex(T, 512, 384, (x, w, h) => { x.fillStyle = '#7a1a22'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8b04a'; x.lineWidth = 16; x.strokeRect(24, 24, w - 48, h - 48); x.strokeStyle = '#1e2a5a'; x.lineWidth = 10; x.strokeRect(56, 56, w - 112, h - 112); for (let i = 0; i < 8; i++) { x.fillStyle = '#e8b04a'; x.beginPath(); x.arc(w / 2 + Math.cos(i / 8 * TAU) * 90, h / 2 + Math.sin(i / 8 * TAU) * 60, 14, 0, TAU); x.fill(); } });
  k.mesh(new T.PlaneGeometry(3.6, 2.6).rotateX(-PI / 2), std(T, '#ffffff', { map: rugT, roughness: 1 }), 0, 0.004, 0.2, { ink: 'none', cast: false }).userData.noContact = true;
  { const tb = k.group(1.6, 0, -1.6); k.cyl(0.3, 0.3, 0.04, wood, 0, 0.62, 0, { p: tb, seg: 20 }); k.cyl(0.04, 0.06, 0.6, wood, 0, 0.31, 0, { p: tb, seg: 10 }); k.cyl(0.2, 0.22, 0.03, wood, 0, 0.015, 0, { p: tb, seg: 16 }); const gb = snowGlobe(T, { r: 0.11, seed: 9, scene: 'house', flakes: 20 }); gb.position.set(0, 0.64, 0); tb.add(gb); keep(gb); GL.push({ gl: gb, swirl: true, ph: 3 }); }
  // the door on the right wall, ajar
  const DZ = 1.6; { k.box(0.1, 2.3, 1.2, trimM, X1 - 0.05, 1.15, DZ, { r: 0.01 }); const dr = k.group(X1 - 0.08, 0, DZ - 0.5, 0); k.box(0.05, 2.1, 0.95, std(T, '#4a2414', { roughness: 0.5 }), 0, 1.05, 0.48, { p: dr, r: 0.01 }); dr.rotation.y = 0.9; keep(dr); k.box(0.02, 2.1, 0.95, std(T, '#e8d8b0', { emissive: '#e8d0a0', emissiveIntensity: 0.4 }), X1 - 0.005, 1.05, DZ, { r: 0 }); }
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') { m.geometry.computeBoundingBox(); const sz = m.geometry.boundingBox.getSize(new T.Vector3()); m.userData.noCheck = Math.max(sz.x, sz.y, sz.z) > 1.5; } });
  const swirl = (t, kk = 1) => { for (const { gl, swirl: sw, ph } of GL) gl.userData.set(t + ph, sw ? 0.35 + 0.5 * kk : 0.06); };
  const marks = { actor: V(0.2, 0, -1.8), door: V(X1 - 0.7, 0, DZ), table: V(1.6, 0.64, -1.6), shelfY: [0.27, 0.82, 1.37, 1.92, 2.47], shelfZ: SZ, center: V(0, 1.4, -2.0) };
  const U = done(g, { kind: 'den05', indoors: true, marks, swirl, bg: new T.Color('#1a1010'), floorY: 0, classes: { wood: [wood, floorM, panel, trimM], wall: [wallM, ceilM], cloth: [cloth, leather], metal: [gold] }, mirror: [floorM] }).userData;
  U.update = (t) => swirl(t, 1); swirl(0); return g; }

// a snow shovel: handle along +y from the origin (1.2 long), blade at the bottom (y -0.1), scoop facing +z
export function shovel(T) { const g = new T.Group(); g.name = 'shovel'; const k = makeKit(T, g), wood = std(T, '#b8844a', { roughness: 0.6 }), blade = std(T, '#2a6ad0', { roughness: 0.4, metalness: 0.2 }), blk = std(T, '#1e1e24');
  k.cyl(0.018, 0.018, 1.15, wood, 0, 0.45, 0, { seg: 8 }); k.box(0.16, 0.035, 0.035, blk, 0, 1.03, 0, { r: 0.01 }); k.box(0.42, 0.34, 0.03, blade, 0, -0.27, 0.02, { r: 0.02, rot: [0.25, 0, 0] }); k.box(0.42, 0.04, 0.12, blade, 0, -0.43, 0.08, { r: 0.01 });
  noCheck(g); return g; }
