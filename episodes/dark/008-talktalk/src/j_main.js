
// =====================================================================================================
// TIME: video t -> voice. Hook, one 1 s rewind, then the story.
// =====================================================================================================
const TL = await (await fetch('./timeline.json')).json();
const B = TL.beats.map(b => b.start), HOOK_END = B[1], RW = 1.0, VEND = TL.duration;
const DUR = VEND + RW + 0.2;
const vt = v => v + (v >= HOOK_END - 1e-6 ? RW : 0);
const VB = i => vt(B[i]);
function WT(i, word, n = 1) { let c = 0; for (const w of TL.beats[i].words) if (w.w.replace(/[^A-Za-z0-9'_]/g, '').toLowerCase() === word.toLowerCase() && ++c === n) return vt(w.s); console.log('[c] missing word', i, word); return VB(i); }
const WORDS = TL.beats.flatMap((b, i) => b.words.map(w => ({ ...w, s: vt(w.s), e: vt(w.e), i })));
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const blinkAt = (t, ph = 0) => ((t + ph) % 3.4) < 0.11;
const inB = (t, i) => t >= VB(i) && t < (i + 1 < B.length ? VB(i + 1) : DUR);
const HIDE = V(0, -60, 0);
const hideCard = c => { c.on = false; c.pos.copy(HIDE); };
const showCard = (c, p, pose) => { c.on = true; c.pos.copy(p); c.pose = pose; };
const path = (pts, k) => { const n = pts.length - 1, f = clamp(k) * n, i = Math.min(n - 1, Math.floor(f)); return lerpV(pts[i], pts[i + 1], f - i); };
const PRESS = [1.25, 1.0], UP = [2.7, 0.15], DOWN = [0.15, 0.1];

// ---------- screens ----------
const mono = (x, size, col) => { x.font = `700 ${size}px monospace`; x.fillStyle = col; };
function drawCode(x, w, h, t, seed, col = '#3ff07a') { x.fillStyle = '#07060d'; x.fillRect(0, 0, w, h); const n = Math.floor(t * 9); mono(x, 20, col);
  for (let i = 0; i < 15; i++) { const k = n - 14 + i; if (k < 0) continue; const rr = rng(seed * 100 + k); let s = ''; const L = 6 + Math.floor(rr() * 30); for (let j = 0; j < L; j++) s += 'abcdefghijklmnopqrstuvwxyz{}();=<>/_$'[Math.floor(rr() * 38)]; x.fillStyle = rr() < 0.2 ? '#ff3fa8' : col; x.fillText(' '.repeat(Math.floor(rr() * 6)) + s, 16, 30 + i * 22); }
  x.fillStyle = 'rgba(255,255,255,.04)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 1); }

// =====================================================================================================
// SET REGISTRY: each set file pushes { name, state(t), off(), cams, fog } into SETDEF before this runs.
// =====================================================================================================
// (SETDEF is declared in c_helpers.js)

// @@STATES@@

// =====================================================================================================
// SHOTS. Positions are in each set's local coordinates. cam(set, name[, name2]) uses the set's CAMS.
// =====================================================================================================
const sh = (set, p0, l0, f0, p1, l1, f1) => ({ set, f: k => ({ p: lerpV(p0, p1 || p0, k), l: lerpV(l0, l1 || l0, k), fov: lerp(f0, f1 ?? f0, k) }) });
const orbit = (set, c, r, y, a0, a1, ly, fov) => ({ set, f: k => { const a = lerp(a0, a1, k); return { p: V(c.x + Math.sin(a) * r, y, c.z + Math.cos(a) * r), l: V(c.x, ly, c.z), fov }; } });
const cam = (set, a, b) => { const A = SETDEF[set].cams[a], Bc = SETDEF[set].cams[b || a]; if (!A || !Bc) console.log('[c] missing cam', set, a, b);
  return sh(set, A.p, A.l, A.fov, Bc.p, Bc.l, Bc.fov); };
const SHOTS = [];
function buildShots() {
  const S = (t, s) => SHOTS.push({ t, ...s });
  const C = (set, a, b) => cam(set, a, b || (SETDEF[set].cams[a + 'B'] ? a + 'B' : a));
  // 0 hook
  S(0, C('bedroom', 'ots')); S(WT(0, 'teenagers') - 0.1, C('bedroom', 'face')); S(WT(0, 'They') - 0.05, C('bedroom', 'screen'));
  S(WT(0, 'website') - 0.05, C('server', 'wide')); S(WT(0, 'forgot') - 0.05, C('server', 'server'));
  // 1 London
  S(VB(1), C('street', 'est')); S(WT(1, 'TalkTalk') - 0.1, C('street', 'tower')); S(WT(1, 'millions') - 0.1, C('street', 'phonebox'));
  S(WT(1, 'One') - 0.1, C('office', 'wide')); S(WT(1, 'buckle') - 0.1, C('office', 'wallA', 'wallB')); S(WT(1, 'fake') - 0.1, C('office', 'engA'));
  // 2 the side door
  S(VB(2), C('office', 'aisle')); S(WT(2, 'someone') - 0.1, C('bedroom', 'face')); S(WT(2, 'commands') - 0.1, C('bedroom', 'screen'));
  S(WT(2, 'database') - 0.1, C('server', 'low')); S(WT(2, 'answering') - 0.1, C('bedroom', 'wide'));
  // 3 forgotten pages
  S(VB(3), C('server', 'label')); S(WT(3, 'TalkTalk') - 0.1, C('server', 'aisle')); S(WT(3, 'software') - 0.1, C('server', 'crt')); S(WT(3, 'fix') - 0.1, C('server', 'crt')); S(WT(3, 'Nobody') - 0.1, C('office', 'desk'));
  // 4 warnings
  S(VB(4), C('server', 'wide')); S(WT(4, 'July') - 0.2, C('server', 'calendar')); S(WT(4, 'Nobody') - 0.1, C('office', 'desk')); S(WT(4, 'nobody', 2) - 0.1, C('server', 'spider'));
  // 5 the data
  S(VB(5), C('server', 'stream')); S(WT(5, 'names') - 0.1, C('bedroom', 'screen')); S(WT(5, 'hundred') - 0.2, C('server', 'aisle')); S(WT(5, 'And') - 0.1, C('bedroom', 'low'));
  // 6 ransom
  S(VB(6), C('office', 'glass')); S(WT(6, 'Harding') - 0.1, C('office', 'ceo')); S(WT(6, 'email') - 0.1, C('office', 'laptop')); S(WT(6, 'Pay') - 0.1, C('office', 'ceo')); S(WT(6, 'dump') - 0.1, C('bedroom', 'face'));
  // 7 the hunt
  S(VB(7), C('hq', 'wide')); S(WT(7, 'trail') - 0.1, C('hq', 'wall')); S(WT(7, 'Not') - 0.1, C('hq', 'boss')); S(WT(7, 'kids') - 0.15, C('bedroom', 'face'));
  // 8 the arrest
  S(VB(8), C('house', 'cars')); S(WT(8, 'knock') - 0.3, C('house', 'door')); S(WT(8, 'arrest') - 0.4, C('house', 'boy')); S(WT(8, 'Within') - 0.1, C('hq', 'board')); S(WT(8, 'Every') - 0.1, C('house', 'street'));
  // 9 the confessions
  S(VB(9), C('bedroom', 'wide')); S(WT(9, 'showed') - 0.1, C('bedroom', 'screen')); S(WT(9, 'Wales') - 0.1, C('bedroom', 'low')); S(WT(9, 'blackmailed') - 0.1, C('bedroom', 'screen')); S(WT(9, 'hundreds') - 0.1, C('bedroom', 'ots'));
  // 10 the bill
  S(VB(10), C('street', 'reporter')); S(WT(10, 'sixty') - 0.2, C('office', 'board')); S(WT(10, 'hundred') - 0.2, C('street', 'door')); S(WT(10, 'Then') - 0.1, C('office', 'ceo')); S(WT(10, 'record') - 0.2, C('street', 'tower'));
  // 11 court
  S(VB(11), C('court', 'wide')); S(WT(11, 'jailed') - 0.3, C('court', 'judge')); S(WT(11, 'His') - 0.1, C('court', 'kelley')); S(WT(11, 'four', 2) - 0.2, C('court', 'pros'));
  // 12 the old door
  S(VB(12), C('server', 'door')); S(WT(12, 'old') - 0.1, C('server', 'server')); S(WT(12, 'TalkTalk') - 0.1, C('office', 'window')); S(WT(12, 'teenagers') - 0.1, C('bedroom', 'face'));
  // @@SHOTS@@
}

// =====================================================================================================
// captions + labels + 2D overlays
// =====================================================================================================
const labelEl = document.getElementById('label'), capEl = document.querySelector('#cap span'), rwEl = document.getElementById('rw');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const KEYW = /^(teenagers|robbed|forgot|flood|commands|tiscali|nobody|bitcoin|ransom|kids|arrest|fifteen|blackmailed|disaster|million|record|jailed|thousand|didn't)$/i;
function overlays(t) {
  const inRW = t >= HOOK_END && t < HOOK_END + RW; rwEl.style.opacity = inRW ? 1 : 0;
  let bi = 0; for (let i = 0; i < B.length; i++) if (t >= VB(i) - 0.05) bi = i; const lab = inRW ? '' : SCRIPT.beats[bi] && SCRIPT.beats[bi].label || '';
  labelEl.innerHTML = esc(lab).replace(/\*(.+?)\*/g, '<span class="hot">$1</span>'); labelEl.style.opacity = lab ? 1 : 0;
  if (inRW) { capEl.textContent = ''; return; }
  let wi = -1; for (let i = 0; i < WORDS.length; i++) if (WORDS[i].s <= t + 0.14) wi = i; const wd = WORDS[wi];
  if (!wd || t > wd.e + 0.5) { capEl.textContent = ''; return; }
  const w = wd.w.replace(/[.,!?;:]+$/, ''); capEl.textContent = w; capEl.style.fontSize = w.length > 11 ? '72px' : '';
  capEl.className = KEYW.test(w.replace(/['"]/g, '')) ? 'k' : '';
  const a = clamp((t + 0.14 - wd.s) / 0.06); capEl.style.transform = `scale(${0.8 + 0.2 * a + 0.06 * Math.sin(a * Math.PI)})`;
}
const OV = document.getElementById('ov').getContext('2d', { willReadFrequently: true }); // software canvas: an accelerated one can skip presenting a cleared frame on headless swiftshader (stale cards flashed every other frame)
function card2d(x, cx, cy, w, h, rot, sc, draw) { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(sc, sc); x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.roundRect(-w / 2 + 10, -h / 2 + 14, w, h, 22); x.fill(); draw(x, w, h); x.restore(); }
const pop = (t, t0) => { const a = clamp((t - t0) / 0.22); return a <= 0 ? 0 : 1 + 0.12 * Math.sin(a * Math.PI); };
let CUR = '£'; const money = v => CUR + Math.round(v).toLocaleString('en-GB');
function chip(x, t, t0, text, col, y = 380) { const s = pop(t, t0); if (!s) return; x.font = '900 52px Poppins'; const tw = x.measureText(text).width + 80; card2d(x, 540, y, tw, 104, -0.015, s, (c, cw, ch) => { c.fillStyle = col; c.beginPath(); c.roundRect(-cw / 2, -ch / 2, cw, ch, 26); c.fill(); c.lineWidth = 8; c.strokeStyle = '#0e0b16'; c.stroke(); c.fillStyle = '#fff'; c.font = '900 52px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 4); }); }
function counter(x, t, t0, t1, v0, v1, top, col, y = 640) { const s = pop(t, t0); if (!s) return; const v = lerp(v0, v1, sstep(t0 + 0.1, t1, t));
  card2d(x, 540, y, 760, 250, 0.02, s, (c, cw, ch) => { c.fillStyle = '#f4efe4'; c.beginPath(); c.roundRect(-cw / 2, -ch / 2, cw, ch, 28); c.fill(); c.lineWidth = 9; c.strokeStyle = '#0e0b16'; c.stroke(); c.textAlign = 'center'; c.fillStyle = '#3a3e48'; c.font = '800 40px Poppins'; c.fillText(top, 0, -ch / 2 + 60); c.fillStyle = col; c.font = '900 110px Poppins'; c.fillText(money(v), 0, 80); }); }
function stamp(x, t, t0, l1, l2, y) { const a = clamp((t - t0) / 0.18); if (a <= 0) return; const sc = 1.8 - 0.8 * sstep(0, 1, a); x.save(); x.globalAlpha = Math.min(1, a * 1.5); x.translate(540, y); x.rotate(-0.12); x.scale(sc, sc);
  x.lineWidth = 14; x.strokeStyle = '#d7263d'; x.beginPath(); x.roundRect(-400, -110, 800, 220, 20); x.stroke(); x.fillStyle = 'rgba(244,239,228,.88)'; x.fill(); x.stroke(); x.fillStyle = '#d7263d'; x.textAlign = 'center'; x.font = '900 58px Poppins'; x.fillText(l1, 0, -18); x.font = '900 84px Poppins'; x.fillText(l2, 0, 74); x.restore(); }
function phone(x, t, t0, draw, y = 760, cx = 540, sc0 = 1) { const s = pop(t, t0) * sc0; if (!s) return; card2d(x, cx, y, 520, 880, -0.03, s, (c, cw, ch) => { c.fillStyle = '#14121a'; c.beginPath(); c.roundRect(-cw / 2, -ch / 2, cw, ch, 60); c.fill(); c.lineWidth = 8; c.strokeStyle = '#0e0b16'; c.stroke(); c.fillStyle = '#f4f6fb'; c.beginPath(); c.roundRect(-cw / 2 + 24, -ch / 2 + 70, cw - 48, ch - 140, 30); c.fill(); c.fillStyle = '#14121a'; c.beginPath(); c.roundRect(-50, -ch / 2 + 28, 100, 22, 11); c.fill(); draw(c, cw, ch); }); }
function overlays2d(t) { const x = OV; x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(0,0,0,0.004)'; x.fillRect(0, 0, 2, 2);
  const C = (i, w, n) => WT(i, w, n);
  if (inB(t, 5) && t > C(5, 'hundred') - 0.15) { CUR = ''; counter(x, t, C(5, 'hundred') - 0.15, C(5, 'customers'), 0, 156959, 'CUSTOMERS\' DATA STOLEN', '#d7263d', 640); CUR = '£'; }
  if (inB(t, 5) && t > C(5, 'fifteen') - 0.1) chip(x, t, C(5, 'fifteen') - 0.1, '+ 15,656 BANK ACCOUNTS', '#2f6fe0', 380);
  if (inB(t, 10) && t > C(10, 'sixty') - 0.15) counter(x, t, C(10, 'sixty') - 0.15, C(10, 'pounds'), 0, 60000000, 'COST OF THE ATTACK', '#d7263d', 560);
  if (inB(t, 10) && t > C(10, 'hundred') - 0.15 && t < C(10, 'Then') - 0.1) chip(x, t, C(10, 'hundred') - 0.15, '101,000 CUSTOMERS LEFT', '#2f6fe0', 840);
  if (inB(t, 10) && t > C(10, 'record') - 0.05) stamp(x, t, C(10, 'record') - 0.05, 'RECORD FINE', '£400,000', 880);
  if (inB(t, 11) && t > C(11, 'jailed') - 0.05 && t < C(11, 'His') - 0.1) stamp(x, t, C(11, 'jailed') - 0.05, 'JAILED', '4 YEARS', 560);
  if (inB(t, 11) && t > C(11, 'four', 2) - 0.15) counter(x, t, C(11, 'four', 2) - 0.15, C(11, 'pounds'), 0, 4400, 'WHAT THE BLACKMAIL EARNED', '#2f8a3a', 640);
}

// =====================================================================================================
// frame
// =====================================================================================================
const FOG = Object.fromEntries(Object.entries(SETDEF).map(([n, d]) => [n, d.fog || null]));
const STATE = Object.fromEntries(Object.entries(SETDEF).map(([n, d]) => [n, [d.state, d.off]]));
// test view: talktalk.html?set=office&cam=wide renders that set's named camera at every t
const QP = new URLSearchParams(location.search);
let CURSHOT = null;
function renderFrame(t) {
  let ct = t; if (t >= HOOK_END && t < HOOK_END + RW) ct = HOOK_END * (1 - sstep(HOOK_END, HOOK_END + RW, t)) - 0.0001;
  if (QP.get('set')) { const s = { ...cam(QP.get('set'), QP.get('cam') || Object.keys(SETDEF[QP.get('set')].cams)[0]), t: 0 }; SHOTS.length = 0; SHOTS.push(s); }
  let si = 0; for (let i = 0; i < SHOTS.length; i++) if (ct >= SHOTS[i].t) si = i;
  const s = SHOTS[si], tEnd = SHOTS[si + 1] ? SHOTS[si + 1].t : DUR, k = clamp((ct - s.t) / Math.max(0.01, tEnd - s.t));
  for (const [n, G] of Object.entries(SETS)) G.visible = n === s.set; const G = SETS[s.set]; scene.fog = FOG[s.set];
  const c = s.f(k, ct);
  let shake = 0; if (s.shake !== undefined && ct >= s.shake) shake = Math.exp(-(ct - s.shake) * 5) * 0.09;
  camera.position.copy(c.p).add(G.position); camera.position.x += Math.sin(t * 1.1) * 0.006 + Math.sin(t * 37) * shake; camera.position.y += Math.sin(t * 1.7 + 1) * 0.004 + Math.cos(t * 41) * shake;
  camera.lookAt(c.l.clone().add(G.position)); camera.fov = c.fov; camera.updateProjectionMatrix();
  CURSHOT = s; for (const [n, [on, off]] of Object.entries(STATE)) (n === s.set ? on : off)(ct);
  for (const cd of cards) updateCard(cd, ct);
  post.uniforms.time.value = (Math.floor(t * 30) % 97) * 0.37; post.uniforms.warm.value = (SETDEF[s.set].warm || 0);
  overlays(t); overlays2d(t);
  draw();
}
