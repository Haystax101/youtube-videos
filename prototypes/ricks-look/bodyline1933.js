// READY: slate ruleBook telegram phone namePlate specs (ep 083 "Bodyline: The Cricket Team That Bowled At The Batsmen", Ashes 1932-33)
// Hand props and cast specs for the Bodyline Short. The ground itself is durban1939.js kingsmead (dressed as a 1933 ground by the page:
// scoreboard title, crowd mood); the office is gridiron1916.js office16; the tennis court is wimbledon2010.js grassCourt.
// Ricks look: bevelled shapes with baked ink normals (interiors.js makeKit), canvas text, MeshStandard materials that tone.js wraps.
// 1 unit = 1 m, y up. Every set() is a pure function of its arguments (frames render out of order). No real logos or crests.
//
//   import * as BL from '../../prototypes/ricks-look/bodyline1933.js';
// ---- PROPS (Groups; X.addProp them) ----
//   BL.slate(T)      a framed chalk slate (0.8 x 0.56, face toward +z, origin at the bottom-centre edge): a pitch seen from above with the
//                    batsman; userData.set(k 0..1): the leg-side fielders are chalked in one by one, then a curved arrow at the body.
//   BL.ruleBook(T)   an open book (origin at the spine, pages face +z, 0.5 wide). userData.set({ page: 'laws' | 'bowler' | 'new', stamp 0..1 })
//                    'laws' LAWS OF CRICKET title page; 'bowler' THE BOWLER (no word about where to aim); 'new' DIRECT ATTACK with the red UNFAIR stamp.
//   BL.telegram(T)   a telegram form (0.3 x 0.21, face +z, origin at the centre) reading UNSPORTSMANLIKE; userData.set(k 0..1) writes the words in.
//   BL.phone(T)      a 1930s candlestick telephone standing on y = 0 (0.32 tall); userData.ear = the earpiece Group (on its cord: lift it by hand).
//   BL.namePlate(T, text)  a desk name plate (0.4 long, along x, facing +z, on y = 0).
// ---- PEOPLE (makeSticky specs; DB.dress(X, c, kind) from durban1939.js adds pads / caps) ----
//   BL.ausSpec(i, o) Australian batsmen: baggy green caps.   BL.engSpec(i, o) England fielders: navy caps.   BL.jardineSpec() a tall, sharp-
//   faced captain in a striped cap and silk scarf.   BL.larwoodSpec() the fast bowler, bare head.   BL.managerSpec() an older man in a dark suit.
//   BL.officialSpec(i) a board official / politician in a suit (i 0 Australia, 1 London, 2 London).   BL.tennisSpec(i) a 1930s tennis player.
import * as K from './kit.js';
import { makeKit } from './interiors.js';

const INK = '#17121c';
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
function canv(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; if (draw) draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.x = x; t.userData.c = c; return t; }
const S = (T, o) => new T.MeshStandardMaterial({ roughness: 0.75, ...o });
const soft = (o) => { o.traverse(q => { q.userData.noCheck = q.userData.noFit = true; }); return o; };
const fit = (x, s, w, px, wt = 800) => { let f = px; do x.font = FONT(f--, wt); while (x.measureText(s).width > w && f > 8); };

// ---------------------------------------------------------------- the tactics slate
export function slate(T) { const g = new T.Group(); g.name = 'slate'; const k = makeKit(T, g), W = 0.8, H = 0.56;
  k.box(W + 0.07, H + 0.07, 0.03, S(T, { color: '#8a5a32', roughness: 0.6 }), 0, H / 2 + 0.035, -0.012, { r: 0.01 });
  const tex = canv(T, 800, 560), m = new T.Mesh(new T.PlaneGeometry(W, H), S(T, { map: tex, roughness: 0.95 })); m.position.set(0, H / 2 + 0.035, 0.005); g.add(m);
  const SP = [[0.66, 0.32], [0.72, 0.46], [0.62, 0.6], [0.5, 0.66], [0.78, 0.6], [0.56, 0.46]];
  let last = '';
  g.userData.set = (kk) => { const n = Math.floor(clamp(kk) * 8 + 1e-6), key = String(n); if (key === last) return; last = key; const x = tex.userData.x, w = 800, h = 560;
    x.fillStyle = '#2a3430'; x.fillRect(0, 0, w, h); x.globalAlpha = 0.18; for (let i = 0; i < 60; i++) { x.fillStyle = '#ffffff'; x.fillRect((i * 137) % w, (i * 71) % h, 40, 2); } x.globalAlpha = 1;
    x.strokeStyle = '#e8ece4'; x.lineWidth = 6; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.44, h * 0.42, 0, 0, 7); x.stroke();
    x.fillStyle = 'rgba(232,236,228,.35)'; x.fillRect(w / 2 - 22, h * 0.2, 44, h * 0.6);
    x.fillStyle = '#e8ece4'; x.beginPath(); x.arc(w / 2, h * 0.7, 14, 0, 7); x.fill(); x.font = FONT(30); x.textAlign = 'center'; x.fillText('BAT', w / 2 - 70, h * 0.72);
    x.strokeStyle = '#f2d24a'; x.lineWidth = 7; for (let i = 0; i < Math.min(n, 6); i++) { const [a, b] = SP[i]; x.beginPath(); x.moveTo(a * w - 16, b * h - 16); x.lineTo(a * w + 16, b * h + 16); x.moveTo(a * w + 16, b * h - 16); x.lineTo(a * w - 16, b * h + 16); x.stroke(); }
    if (n >= 7) { x.strokeStyle = '#ff6a4a'; x.lineWidth = 9; x.beginPath(); x.moveTo(w / 2, h * 0.16); x.quadraticCurveTo(w / 2 + 60, h * 0.5, w / 2 + 8, h * 0.66); x.stroke(); x.beginPath(); x.moveTo(w / 2 + 8, h * 0.66); x.lineTo(w / 2 + 34, h * 0.6); x.moveTo(w / 2 + 8, h * 0.66); x.lineTo(w / 2 + 30, h * 0.69); x.stroke(); }
    if (n >= 8) { x.fillStyle = '#ff6a4a'; x.font = FONT(44); x.textAlign = 'left'; x.fillText('BODY!', w * 0.1, h * 0.14); }
    tex.needsUpdate = true; };
  g.userData.set(0); g.userData.face = m; return soft(g); }

// ---------------------------------------------------------------- the rule book
export function ruleBook(T) { const g = new T.Group(); g.name = 'rule book'; const k = makeKit(T, g), pw = 0.25, ph = 0.34;
  const page = (draw) => canv(T, 500, 680, (x, w, h) => { x.fillStyle = '#efe4c6'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x, w, h); });
  const lines = (x, w, y0, n, col = 'rgba(60,40,20,.55)') => { x.fillStyle = col; for (let i = 0; i < n; i++) x.fillRect(50, y0 + i * 38, w - 100 - ((i * 53) % 90), 10); };
  const P = {
    laws: [page((x, w) => { x.fillStyle = INK; fit(x, 'THE LAWS', w - 80, 66); x.fillText('THE LAWS', w / 2, 200); fit(x, 'OF CRICKET', w - 80, 66); x.fillText('OF CRICKET', w / 2, 290); x.fillStyle = '#7a2a1e'; x.fillRect(w / 2 - 90, 360, 180, 8); }),
      page((x, w) => { lines(x, w, 90, 14); })],
    bowler: [page((x, w) => { x.fillStyle = INK; fit(x, 'THE BOWLER', w - 80, 60); x.fillText('THE BOWLER', w / 2, 90); lines(x, w, 170, 12); }),
      page((x, w) => { lines(x, w, 90, 6); x.fillStyle = '#c8242a'; fit(x, 'AIM WHERE?', w - 80, 56); x.fillText('AIM WHERE?', w / 2, 420); x.font = FONT(120); x.fillText('?', w / 2, 540); })],
    new: [page((x, w) => { x.fillStyle = INK; fit(x, 'DIRECT ATTACK', w - 60, 52); x.fillText('DIRECT ATTACK', w / 2, 90); lines(x, w, 170, 12); }),
      page((x, w) => { x.fillStyle = INK; fit(x, 'LEG SIDE', w - 80, 52); x.fillText('LEG SIDE', w / 2, 90); fit(x, 'BEHIND SQUARE', w - 80, 44); x.fillText('BEHIND SQUARE', w / 2, 150); x.font = FONT(210); x.fillStyle = '#c8242a'; x.fillText('2', w / 2, 330); x.fillStyle = INK; fit(x, 'FIELDERS MAX', w - 80, 44); x.fillText('FIELDERS MAX', w / 2, 480); lines(x, w, 540, 3); })] };
  const mats = [];
  for (const s of [-1, 1]) { const p = k.group(0, 0, 0, -s * 0.16); k.box(pw + 0.02, ph + 0.03, 0.016, S(T, { color: '#5a1e18', roughness: 0.5 }), s * (pw + 0.02) / 2, 0, -0.024, { p, r: 0.005 }); k.box(pw, ph, 0.024, S(T, { color: '#d8ceb2', roughness: 0.9 }), s * pw / 2, 0, -0.006, { p, r: 0.003 });
    const m = S(T, { map: P.laws[s < 0 ? 0 : 1], roughness: 0.9 }); mats.push(m); const q = new T.Mesh(new T.PlaneGeometry(pw, ph), m); q.position.set(s * pw / 2, 0, 0.0065); p.add(q); }
  const st = new T.Mesh(new T.PlaneGeometry(0.26, 0.11), new T.MeshBasicMaterial({ map: canv(T, 700, 300, (x, w, h) => { x.strokeStyle = x.fillStyle = '#d3202a'; x.lineWidth = 24; x.strokeRect(22, 22, w - 44, h - 44); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(160, 900); x.fillText('UNFAIR', w / 2, h / 2 + 10, w - 90); }), transparent: true, depthWrite: false, toneMapped: false }));
  st.position.set(-0.13, -0.02, 0.03); st.rotation.set(0, 0.16, 0.18); st.renderOrder = 5; g.add(st); st.visible = false;
  g.userData.set = (o = {}) => { const pg = P[o.page || 'laws']; mats.forEach((m, i) => { if (m.map !== pg[i]) { m.map = pg[i]; m.needsUpdate = true; } }); const s = clamp(o.stamp ?? 0); st.visible = s > 0; st.scale.setScalar(s > 0 ? 1 + 0.6 * (1 - s) : 1); st.material.opacity = Math.min(1, s * 2); };
  g.userData.set({}); return soft(g); }

// ---------------------------------------------------------------- the telegram
export function telegram(T) { const g = new T.Group(); g.name = 'telegram'; const W = 0.3, H = 0.21, tex = canv(T, 600, 420); let last = -1;
  const m = new T.Mesh(new T.PlaneGeometry(W, H), S(T, { map: tex, roughness: 0.9, side: T.DoubleSide })); g.add(m);
  g.userData.set = (kk) => { const n = Math.round(clamp(kk) * 15); if (n === last) return; last = n; const x = tex.userData.x, w = 600, h = 420;
    x.fillStyle = '#f2e2b8'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8a05a'; x.fillRect(0, 0, w, 74); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(52); x.fillText('TELEGRAM', w / 2, 40);
    x.fillStyle = 'rgba(60,40,20,.45)'; for (let i = 0; i < 3; i++) x.fillRect(40, 120 + i * 40, w - 80 - i * 60, 8);
    const s = 'UNSPORTSMANLIKE'.slice(0, n); x.fillStyle = '#b01e1a'; x.font = FONT(58, 900); x.fillText(s, w / 2, 300, w - 50); tex.needsUpdate = true; };
  g.userData.set(1); return soft(g); }

// ---------------------------------------------------------------- the candlestick telephone
export function phone(T) { const g = new T.Group(); g.name = 'telephone'; const k = makeKit(T, g), B = S(T, { color: '#1c1a1e', roughness: 0.35, metalness: 0.3 }), Br = S(T, { color: '#b88a3a', roughness: 0.35, metalness: 0.5 });
  k.cyl(0.07, 0.085, 0.03, B, 0, 0.015, 0, { seg: 20 }); k.cyl(0.016, 0.02, 0.24, B, 0, 0.15, 0, { seg: 12 }); k.cyl(0.035, 0.028, 0.05, B, 0, 0.29, 0.01, { seg: 16 }); k.cyl(0.03, 0.03, 0.012, Br, 0, 0.29, 0.04, { seg: 16, rot: [Math.PI / 2, 0, 0] });
  k.box(0.02, 0.06, 0.02, Br, 0.03, 0.2, 0, { r: 0.004 });
  const ear = new T.Group(); ear.name = 'earpiece'; const ke = makeKit(T, ear); ke.cyl(0.012, 0.012, 0.09, B, 0, 0, 0, { seg: 10 }); ke.cyl(0.03, 0.02, 0.04, B, 0, 0.06, 0, { seg: 14 }); ear.position.set(0.045, 0.19, 0); g.add(ear); g.userData.ear = ear;
  return soft(g); }

export function namePlate(T, text) { const g = new T.Group(); g.name = 'name plate'; const k = makeKit(T, g);
  k.box(0.42, 0.02, 0.1, S(T, { color: '#3a2416' }), 0, 0.01, 0, { r: 0.004 });
  const tex = canv(T, 512, 110, (x, w, h) => { x.fillStyle = '#c8a050'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6a4a1a'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, text, w - 50, 70); x.fillText(text, w / 2, h / 2 + 3); });
  const m = new T.Mesh(new T.PlaneGeometry(0.4, 0.086), S(T, { map: tex, roughness: 0.4, metalness: 0.2 })); m.position.set(0, 0.066, 0.012); m.rotation.x = -0.35; g.add(m);
  k.box(0.4, 0.09, 0.015, S(T, { color: '#8a6a2a', metalness: 0.4, roughness: 0.4 }), 0, 0.064, 0.002, { r: 0.003, rot: [-0.35, 0, 0] });
  return soft(g); }

// ---------------------------------------------------------------- people
const WHITE = '#f4f1e8', GREEN = '#1f5a34', NAVY = '#1f2f5a';
const whites = (seed, o = {}) => ({ bean: true, seed, hat: 'flatcap', hatC: NAVY, hair: '#4a2c18', hairStyle: 'side', brows: 'thick', costume: { base: WHITE, collar: WHITE, buttons: '#d8d2c2', trousers: WHITE, seed }, sleeve: WHITE, legC: WHITE, shoe: '#f0ece2', ...o });
// dressed properly (2 Jan 2027): cream flannel trousers on full-width legs, long sleeves, a cable-knit sweater striped in the team's colours
export const flannels = (spec, knit) => ({ ...spec, limbC: '#dccac8', handR: 1.9, trousers: { c: '#e4dbc4' }, sleeve: '#efe8d8', sleeveR: 0.034, sleeveTo: 0.86, costume: { ...spec.costume, buttons: undefined, trousers: undefined, collar: undefined, base: '#ece3cd', ...(knit ? { knit } : {}) } });
export const ausSpec = (i = 0, o = {}) => whites(8301 + i, { hatC: GREEN, hair: ['#2a1a12', '#5a3a1a', '#7a4a22', '#1f1512'][i % 4], tache: i % 3 === 2, tacheC: '#2a1a12', ...o });
export const engSpec = (i = 0, o = {}) => whites(8320 + i, { hatC: NAVY, hair: ['#3a2416', '#c08a3a', '#1f1512', '#7a4420', '#5a3a2a'][i % 5], tache: i % 4 === 1, tacheC: '#3a2416', ...o });
export const jardineSpec = (o = {}) => whites(8340, { hatC: '#7a2248', hair: '#2a1a12', brows: 'thick', browC: '#1a120c', wide: 0.94, costume: { base: WHITE, collar: WHITE, cravat: '#c8a040', buttons: '#d8d2c2', trousers: WHITE, seed: 8340 }, ...o });
export const larwoodSpec = (o = {}) => whites(8341, { hat: 'none', hair: '#c89a5a', hairStyle: 'side', wide: 1.02, ...o });
export const managerSpec = (o = {}) => ({ bean: true, seed: 8350, hat: 'homburg', hatC: '#2a2a32', trimC: '#121216', hair: '#c9c6c0', hairStyle: 'side', tache: true, tacheC: '#c9c6c0', wide: 1.06, brows: 'thick', browC: '#d0ccc4',
  costume: { base: '#2a2f44', coat: '#2a2f44', lapels: '#1e2232', collar: '#ffffff', cravat: '#7a1f2e', buttons: '#c8b070', trousers: '#262a3c', seed: 8350 }, sleeve: '#2a2f44', legC: '#262a3c', shoe: '#141012', ...o });
export const officialSpec = (i = 0, o = {}) => { const C = ['#4a3a2a', '#2a3448', '#3a3a3e'][i % 3], L = ['#3a2c20', '#1e2636', '#2a2a2e'][i % 3];
  return { bean: true, seed: 8360 + i, hat: 'none', hair: ['#8a8680', '#2a1a12', '#c8c4bc'][i % 3], hairStyle: 'side', glasses: i === 0, tache: i !== 1, tacheC: ['#8a8680', '#2a1a12', '#c8c4bc'][i % 3], wide: [1.12, 1.0, 1.06][i % 3], brows: 'thick',
    costume: { base: C, coat: C, lapels: L, collar: '#ffffff', cravat: ['#8a1e1a', '#1f4a8a', '#5a2a6a'][i % 3], buttons: '#c8b070', trousers: L, seed: 8360 + i }, sleeve: C, legC: L, shoe: '#141012', ...o }; };
export const tennisSpec = (i = 0, o = {}) => whites(8380 + i, { hat: i ? 'none' : 'flatcap', hatC: '#f0ece2', hair: ['#5a3a1a', '#2a1a12'][i % 2], hairStyle: 'side', tache: i === 1, tacheC: '#2a1a12', wide: i ? 1.04 : 0.98, ...o });
