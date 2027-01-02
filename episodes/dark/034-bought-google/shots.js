// 034 bought google (Sluth), all 9 beats. Sets are Blender bakes: apt (apt2005, HOME: his small room at night, computers hidden, a modern laptop on the
// desk, the far view swapped for a night city; the same set's walkway and orange front door in daylight for the address analogy), desk (helpdesk2023, the
// company's night-shift floor) and a backdrop for the drawn boards. Every event is keyed to words (T(beat, word)); every value is a pure function of t.
// Weight (weight.js): the click, the lean back, the card, the sandwich, the engineer's stand-up and the postman's push use act(); walkers get carry();
// the mug falls with fall() and splashes; the mail bag trails the postman (drag). No camera kicks (Sluth's camera is calm). No floating dust anywhere.
import { loadBakedSet } from '../../../prototypes/blender-sets/bakedset.js';
import * as D from '../../../prototypes/ricks-look/domain2015.js';
import { card } from '../../../prototypes/ricks-look/web2005.js';
import { E as EZ, track, ring, drag, act, carry, fall } from '../../../prototypes/ricks-look/weight.js';
export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, wp, shot, hold, makeSticky, cam, talk, D2R, LOOK } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  const T = (b, w, n) => WT(b, w, n), k01 = (a, b, t) => clamp((t - a) / (b - a)), r15 = (t) => Math.round(t * 15) / 15, hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  // ---------------------------------------------------------------- sets
  const SD = '../../../prototypes/blender-sets/sets/';
  const load = async (name, dir, classes, skip = []) => { const G = await loadBakedSet(THREE, SD + dir + '/'); const M = G.userData.mats;
    Object.assign(G.userData, { indoors: true, baked: true, marks: {}, mirror: [], castAtlas: [], classes: Object.fromEntries(Object.entries(classes).map(([k, l]) => [k, l.map(a => M[a]).filter(Boolean)])), skipTone: skip.map(k => G.getObjectByName('atlas_' + k)).filter(Boolean) });
    X.addSet(name, G); return G; };
  const APT = await load('apt', 'apt2005', { wall: ['b'], wood: ['c'], paint: ['a'] }, ['e']);
  const HD = await load('desk', 'helpdesk2023', { wall: ['a', 'b'], paint: ['c', 'd'] }, ['e']);
  const PLT = X.addSet('plate', new THREE.Group()); Object.assign(PLT.userData, { indoors: true, marks: {}, mirror: [] });
  const A = (x, y, z) => wp(APT, V(x, y, z)), H = (x, y, z) => wp(HD, V(x, y, z)), Pp = (x, y, z) => wp(PLT, V(x, y, z));
  const atlas = (G, k) => G.getObjectByName('atlas_' + k);
  atlas(APT, 'd').visible = false;   // the 2005 computers: gone; the laptop is live
  const FAR = atlas(APT, 'e');
  // live screens on baked plates (helpdesk): a plane 3-6 mm in front
  const plate = (G, c, n, w, h, px = 768, o = {}) => { const s = D.screenCanvas(THREE, px, Math.round(px * h / w)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: s.t, toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(o.k ?? 1) }));
    const off = o.off || 0.004; m.position.set(c[0] + n[0] * off, c[1] + n[1] * off, c[2] + n[2] * off); G.add(m); G.updateMatrixWorld(true); m.lookAt(G.localToWorld(V(c[0] + n[0], c[1] + n[1], c[2] + n[2]))); m.userData.noInk = m.userData.noCheck = m.userData.noFit = true; m.userData.noTone = true;
    let last = null; return { m, s, draw(key, fn) { if (key === last) return; last = key; fn(s.x, s.c.width, s.c.height); s.t.needsUpdate = true; } }; };
  HD.children.filter(c => /^glow_scrw_glowscr/.test(c.name)).forEach(c => (c.visible = false));
  const HA = plate(HD, [0.279, 1.075, -1.346], [0.520, 0, -0.854], 0.55, 0.32, 1024, { off: 0.006 }), HB = plate(HD, [0.283, 1.060, -1.684], [0.921, 0, -0.390], 0.49, 0.29, 512, { off: 0.006 });
  const OTH = [[-2.269, 1.075, -1.595, 0.476, -0.880], [-1.131, 1.075, -3.545, -0.476, -0.880], [1.669, 1.075, -3.595, -0.476, -0.880]].map(([x, y, z, nx, nz]) => plate(HD, [x, y, z], [nx, 0, nz], 0.55, 0.32, 384, { off: 0.006 }));
  const WALLS = [[1.98, -1.55], [1.98, -2.67], [1.98, -3.79], [1.32, -1.55], [1.32, -2.67], [1.32, -3.79]].map(([y, z]) => plate(HD, [-3.331, y, z], [1, 0, 0], 0.96, 0.53, 480, { off: 0.006 }));
  // night view behind his window (the baked sunny street is hidden at night)
  const NW = D.screenCanvas(THREE, 1024, 640); D.drawNightCity(NW.x, 1024, 640); NW.t.needsUpdate = true;
  const NIGHT = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshBasicMaterial({ map: NW.t, toneMapped: false, color: new THREE.Color(0.75, 0.75, 0.8) })); NIGHT.position.set(-1.2, 1.55, -5.2); APT.add(NIGHT);
  NIGHT.userData.noInk = NIGHT.userData.noCheck = NIGHT.userData.noFit = true; APT.userData.skipTone.push(NIGHT);
  const NIGHTD = NIGHT.clone(); NIGHTD.position.set(1.1, 1.3, -5.6); APT.add(NIGHTD); APT.userData.skipTone.push(NIGHTD);
  // his front door: a live leaf in the doorway (hinge x 0.6, into the room = negative angle), letterbox on the walkway side
  const DOOR = D.doorLeaf(THREE, { face: -1 }); DOOR.position.set(0.6, 0, -4.43); APT.add(DOOR); DOOR.userData.cls = 'paint';
  // ---------------------------------------------------------------- cast
  const RICH = X.RICH, mkC = (s) => X.addCast(makeSticky(THREE, { rich: RICH, steam: false, ...s }));
  const HERO = mkC({ seed: 701, costume: { base: '#2f6fb8', trousers: '#3a5a8a' }, sleeve: '#2f6fb8', sleeveR: 0.032, sleeveTo: 0.86, handR: 1.7, limbC: '#e8d8c8', trousers: { c: '#3d5d92' }, legC: '#3d5d92', shoe: '#f0f0ec',
    hat: 'none', hair: '#2a1a12', hairStyle: 'side', brows: 'thick', browC: '#2a1a12', stubble: true });
  const ENG = mkC({ seed: 702, costume: { base: '#4f5a68', trousers: '#2e3240' }, sleeve: '#4f5a68', sleeveR: 0.034, sleeveTo: 0.86, handR: 1.7, limbC: '#e6d2c0', trousers: { c: '#2e3240' }, legC: '#2e3240', shoe: '#2a2226',
    hat: 'none', hair: '#8a8278', hairStyle: 'side', beard: '#8a7e72', glasses: true, brows: 'bushy', browC: '#8a8278', wide: 1.08 });
  const POST = mkC({ seed: 703, costume: { base: '#2e4f96', collar: '#f4f0e6', buttons: '#f4f0e6', trousers: '#1e2a48' }, sleeve: '#2e4f96', sleeveR: 0.034, sleeveTo: 0.86, handR: 1.6, limbC: '#c89a78', trousers: { c: '#1e2a48' }, legC: '#1e2a48', shoe: '#1a1416',
    hat: 'kepi', hatC: '#1e2a48', hair: '#1f1512', hairStyle: 'bowl', brows: 'thick', tache: true, tacheC: '#1f1512' });
  D.hoodie(THREE, HERO, { col: '#2a64aa' }); D.hoodie(THREE, ENG, { col: '#46505e' });
  HERO.setTalk(talk('buyer')); ENG.setTalk(talk('engineer'));
  // ---------------------------------------------------------------- props
  const prop = (o, cls) => { o.userData.cls = cls; o.traverse(q => { q.userData.noCheck = true; }); return X.addProp(o); };
  const LAP = prop(D.laptop(THREE, { w: 0.36, d: 0.25, px: 1024 }), 'metal');
  const LANY = prop(D.lanyard(THREE), 'paper'), PLATE = prop(D.plate(THREE), 'paper'), SAND = prop(D.sandwich(THREE), 'paper'), SAND2 = prop(D.sandwich(THREE), 'paper');
  const MUG = prop(D.mug(THREE, '#2f8fd8'), 'paint'), SPL = prop(D.splash(THREE), 'paint');
  const BAG = prop(D.mailbag(THREE), 'cloth'), LET = prop(D.letters(THREE, 110), 'paper'), BOX = prop(D.charityBox(THREE), 'paper');
  const BCARD = prop(card(THREE, { w: 0.085, h: 0.054, px: 256, back: '#1f3a8a', glow: 0.15 }), 'paper');
  BCARD.userData.draw((x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2a4aa8'); g.addColorStop(1, '#6a3aa8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#e0b040'; x.fillRect(w * 0.1, h * 0.32, w * 0.16, h * 0.24); x.fillStyle = '#ffffff'; x.font = `700 ${h * 0.13}px Poppins`; x.fillText('\u2022\u2022\u2022\u2022  4821', w * 0.1, h * 0.8); }, 'c');
  const CHQ = prop(card(THREE, { w: 0.6, h: 0.3, px: 940, back: '#e8e0c4', glow: 0.2 }), 'paper');
  const chq = (o = {}) => CHQ.userData.draw((x, w, h) => D.drawChequePaper(x, w, h, o), 'q' + Math.round((o.amt ?? 1) * 60) + '|' + Math.round((o.morph ?? 0) * 30) + '|' + Math.round((o.squint ?? 0) * 20)); chq();
  const ENV = prop(card(THREE, { w: 0.64, h: 0.34, px: 640, back: '#e8e0c8', glow: 0.15 }), 'paper'); ENV.userData.draw((x, w, h) => D.drawEnvelope(x, w, h), 'e');
  const CG = prop(card(THREE, { w: 0.38, h: 0.24, px: 512, back: '#2fc060', glow: 0.25 }), 'paper'), CL = prop(card(THREE, { w: 0.38, h: 0.24, px: 512, back: '#e8a21c', glow: 0.25 }), 'paper');
  CG.userData.draw((x, w, h) => D.drawCard(x, w, h, 'HONEST HERO', '#25b05a'), 'g'); CL.userData.draw((x, w, h) => D.drawCard(x, w, h, 'JUST LUCKY', '#e8861c'), 'l');
  // ---------------------------------------------------------------- helpers
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
  const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
  const face = (p, off = 0) => X.yawTo(p, cam.position) + off;
  const rx = (t0, list, step = 0.38) => list.map((e, i) => [t0 + i * step, e]);
  const handPose = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x); return [ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13, p.z / 0.55]; };
  const handsTo = (c, t, name, o, WL, WR) => { c.root.updateMatrixWorld(true); const bp = c.body.position.clone(), br = c.body.rotation.clone(), hp = c.head.position.clone(), hr = c.head.rotation.clone();
    const q = { ...o }; if (WL) q.hl = handPose(c, WL); if (WR) q.hr = handPose(c, WR); c.pose(name, t, q); c.body.position.copy(bp); c.body.rotation.copy(br); c.head.position.copy(hp); c.head.rotation.copy(hr); c.root.updateMatrixWorld(true); };
  // iterate the hand map so a hand really lands on a world point (the map is approximate)
  const reach = (c, t, name, o, WL, WR, it = 4) => { let wl = WL && WL.clone(), wr = WR && WR.clone(); for (let i = 0; i < it; i++) { handsTo(c, t, name, o, wl, wr); if (WL) wl.add(WL.clone().sub(c.handWorld('l', V(0, 0, 0)))); if (WR) wr.add(WR.clone().sub(c.handWorld('r', V(0, 0, 0)))); } };
  const inHand = (m, c, s, rot = [0, 0, 0], sc = 1, off = [0, 0, 0]) => { m.visible = true; m.position.copy(c.handWorld(s, V(0, 0, 0))).add(V(...off)); m.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); m.rotateX(rot[0]); m.rotateY(rot[1]); m.rotateZ(rot[2]); m.scale.setScalar(sc); };
  const camG = (G, p, l, fov = 40) => ({ oy: 0, ...X.fromCam(G, { p: V(...p), l: V(...l) }, fov) });
  const SH = []; const add = (t0, t1, env, camf, actf, o) => { shot(t0, env, camf, actf, o); SH.push([t0, t1]); };
  // screen light on a face: the laptop tints the near side cool (k how bright the screen is, col its colour)
  const scrCast = (base, k = 1, col = '#9ad0ff', warm = 0) => () => { const B = X.LOOK[base].cast, c = new THREE.Color(col);
    return { ...B, tint: [B.tint[0] * (1 - 0.06 * k) + 0.06 * k * c.r + 0.05 * warm, B.tint[1] * (1 - 0.06 * k) + 0.06 * k * c.g, B.tint[2] * (1 - 0.06 * k) + 0.08 * k * c.b - 0.04 * warm], rim: k > 0.3 ? col : B.rim }; };
  // ---------------------------------------------------------------- his desk
  const LP = A(-1.99, 0.74, -2.78), LRY = 0.62, LRYd = LRY / D2R;   // laptop: on the desk, screen turned toward him and a little toward the room
  const CH = A(-1.55, 0, -2.84);                                  // the (baked) chair
  LAP.userData.cls = 'metal';
  let lapRy = LRY; const lapAt = () => { LAP.visible = true; LAP.position.copy(LP); LAP.rotation.set(0, lapRy, 0); LAP.updateMatrixWorld(true); };
  const onLap = (x, y, z) => LAP.localToWorld(V(x, y, z)); lapAt();
  const bz = (G, tg, w, yaw, elev = 4, fov = 40) => ({ oy: 0, tg: wp(G, V(...tg)), w, yaw, elev, fov });
  const ins = (w, dy = 0, elev = 10) => ({ oy: 0, tg: onLap(0, 0.125, -0.13), w, yaw: LRYd + dy, elev, fov: 40 });
  const keysL = (t, k = 1) => onLap(-0.06 + 0.012 * Math.sin(t * 21) * k, 0.035 + 0.012 * Math.max(0, Math.sin(t * 17)) * k, 0.02), keysR = (t, k = 1) => onLap(0.07 + 0.012 * Math.sin(t * 19 + 1) * k, 0.035 + 0.012 * Math.max(0, Math.sin(t * 23 + 2)) * k, 0.03);
  const padR = (p = 0) => onLap(0.0, 0.03 + 0.03 * (1 - p), 0.085);
  const SIT = { seat: 0.5, edge: 0.12 };
  // seated at the laptop. o.hands: 'type' | 'pad' (finger on the trackpad, o.press 0..1) | 'none' | [WL, WR] | fn(t) -> [WL, WR]; o.lean (forward, rad), o.ry (turn)
  const sitHero = (t, ex, o = {}) => { const yaw = -Math.PI / 2 + 0.95 + (o.ry ?? 0), p = CH.clone().add(V(0.0, 0, 0));
    pl(HERO, p, yaw, 'sit', ex, t, { ...SIT, still: true, k2cam: o.k2cam ?? 0.6 }); HERO.body.rotation.x += o.lean ?? 0.08; HERO.head.rotation.x += o.hx ?? 0; HERO.head.rotation.z += o.hz ?? 0; HERO.root.updateMatrixWorld(true);
    const h = o.hands ?? 'type'; let WL = null, WR = null;
    if (h === 'type') { WL = keysL(t, o.tk ?? 1); WR = keysR(t, o.tk ?? 1); } else if (h === 'pad') { WL = keysL(t, 0); WR = padR(o.press ?? 0); } else if (typeof h === 'function') [WL, WR] = h(t); else if (Array.isArray(h)) [WL, WR] = h;
    if (WL || WR) reach(HERO, t, 'sit', { ...SIT }, WL, WR); X.SEAT.set(HERO, atlas(APT, 'c')); };
  const desk = (t, o = {}) => { lapRy = o.lapRy ?? LRY; lapAt(); LANY.visible = true; LANY.position.copy(A(-2.46, 1.62, -2.12)); LANY.rotation.set(0, Math.PI / 2, 0); LANY.userData.swing(t, 0.6);
    if (o.sand !== false) { PLATE.visible = true; PLATE.position.copy(A(-2.08, 0.745, -2.33)); PLATE.rotation.set(0, 0, 0); SAND2.visible = true; SAND2.position.copy(A(-2.1, 0.76, -2.36)); SAND2.rotation.set(0, 0.6, 0); SAND2.scale.setScalar(1);
      if (!o.hold) { SAND.visible = true; SAND.position.copy(A(-2.04, 0.76, -2.3)); SAND.rotation.set(0, 2.4, 0); SAND.scale.setScalar(1); } } };
  // the laptop screen, one key per drawn state
  const scr = (key, st) => LAP.userData.draw(key, (x, w, h) => D.drawLaptop(x, w, h, st));
  // ---------------------------------------------------------------- per-set updates
  APT.userData.update = (t, s) => { const day = !!s.day; FAR.visible = day; NIGHT.visible = NIGHTD.visible = !day; DOOR.userData.open(s.door ? s.door(t) : 0); DOOR.userData.flap(s.flap ? s.flap(t) : 0); if (s.screen) s.screen(t); };
  HD.userData.update = (t, s) => { const k = s.alarm ? s.alarm(t) : 0; if (s.mon) s.mon(t); else HA.draw('a' + r15(t) + '|' + Math.round(k * 20), (x, w, h) => D.drawAlert(x, w, h, { k, t, seed: 1, big: true })); HB.draw('b' + r15(t) + '|' + Math.round(k * 20), (x, w, h) => D.drawAlert(x, w, h, { k: k > 0 ? clamp(k - 0.1) : 0, t, seed: 2 }));
    OTH.forEach((p, i) => p.draw('o' + r15(t) + '|' + Math.round(k * 10), (x, w, h) => D.drawAlert(x, w, h, { k: clamp(k * 1.3 - 0.15 * i), t: t + i, seed: 3 + i })));
    WALLS.forEach((p, i) => { const ki = clamp((k * 1.6) - (i % 3) * 0.18 - Math.floor(i / 3) * 0.1); p.draw('w' + r15(t) + '|' + Math.round(ki * 10), (x, w, h) => D.drawAlert(x, w, h, { k: ki, t: t + i * 0.3, seed: 10 + i, big: true })); }); };
  const PB = plate(PLT, [0, 1.6, 0], [0, 0, 1], 2.4, 4.27, 1080);
  PLT.userData.update = (t, s) => { PLT.children.forEach(q => { q.visible = q === PB.m; }); if (s.board) s.board(t); };
  const roomK = (t) => ({});

  // ================================================================ 0 hook: at the laptop, the BUY click; the screen; he leans back, hands behind his head
  { const a = 0, b = 1.2, c = 2.6, d = T(1, 'And') - 0.05, ow = T(0, 'owned'), clk = 0.42, pd = T(0, 'one');
    const press = (t) => act(t, clk, 0, 1, { wind: 0.12, wt: 0.12, go: 0.08, over: 0.0, settle: 0.12 }) * (1 - k01(clk + 0.25, clk + 0.45, t));
    const buyScr = (t) => scr('buy' + r15(t) + '|' + Math.round(press(t) * 8), { mode: 'buy', t, press: press(t), paid: k01(clk + 0.3, clk + 0.75, t), cur: [0.55, 0.78] });
    // A: low, beside the laptop: his face lit by the screen, finger coming down on BUY; the screen readable at his side
    add(a, b, 'room', hold(a, bz(APT, [-1.76, 1.18, -2.82], 1.12, 4, 3, 42), [{ T: clk, f: 10, w: 1.02 }], { push: 0.002, type: 'ms' }), (u, t) => {
      desk(t); buyScr(t); sitHero(t, [[0, 'focus'], [clk - 0.05, 'scheme'], [clk + 0.35, 'surprised'], [clk + 0.7, 'grin']], { hands: 'pad', press: press(t), lean: 0.14, hx: 0.08 }); },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-1.6, 1, -2.8), half: 2.4, cast: scrCast('room', 1.0) }));
    // B: the screen: google.com, $12, PURCHASED
    add(b, c, 'room', hold(b, ins(0.5), [{ T: T(0, 'twelve') - 0.1, f: 10, w: 0.42 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      desk(t); scr('buyB' + r15(t), { mode: 'buy', t, paid: 1, press: 0 }); },
      S_('apt', { dofType: 'insert', focusAt: () => onLap(0, 0.13, -0.12), lightAt: A(-1.9, 0.9, -2.8), half: 1.6, arc: 0.5 }));
    // C: he leans back, hands behind his head, grinning: owned it
    const back = (t) => act(t, ow - 0.25, 0, 1, { wind: 0.12, wt: 0.2, go: 0.35, over: 0.1, settle: 0.4 });
    add(c, d, 'room', hold(c, bz(APT, [-1.45, 1.15, -2.84], 1.2, 12, 4, 42), [{ T: ow - 0.1, f: 12, w: 1.05 }], { push: 0.002, type: 'ms' }), (u, t) => {
      desk(t); scr('buyC', { mode: 'buy', t: 1, paid: 1 }); const k = back(t);
      sitHero(t, [[c, 'grin'], [c + 0.4, 'happy'], [ow - 0.3, 'scheme'], [ow, 'smug'], [ow + 0.4, 'laugh'], [ow + 0.8, 'grin']], { lean: 0.1 - 0.16 * k, hx: -0.16 * k, hands: (t) => k < 0.05 ? [keysL(t, 0), padR(0)] : [HERO.root.localToWorld(V(-0.22, 1.5 + 0.2 * k, -0.18 * k)), HERO.root.localToWorld(V(0.22, 1.5 + 0.2 * k, -0.18 * k))] }); },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-1.5, 1, -2.7), half: 2.6, cast: scrCast('room', 0.8) })); }

  // ================================================================ 1 stakes: the inbox fills up; his eyes go wide
  { const a = T(1, 'And') - 0.05, b = T(1, 'world\'s') - 0.1, c = T(2, 'He') - 0.05, ms = T(1, 'messages');
    const n = (t) => Math.max(0, (t - ms + 0.1) * 2.2);
    add(a, b, 'room', hold(a, ins(0.5), [{ T: ms, f: 10, w: 0.42 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      desk(t); scr('in' + r15(t), { mode: 'inbox', t, n: n(t) }); }, S_('apt', { dofType: 'insert', focusAt: () => onLap(0, 0.13, -0.12), lightAt: A(-1.9, 0.9, -2.8), half: 1.6, arc: 0.5 }));
    add(b, c, 'room', hold(b, bz(APT, [-1.6, 1.2, -2.84], 0.9, -4, 3, 38), [{ T: T(1, 'landing') - 0.1, f: 10, w: 0.9 }], { push: 0.002, type: 'cu' }), (u, t) => {
      desk(t); scr('in' + r15(t), { mode: 'inbox', t, n: n(t) }); const lean = act(t, T(1, 'started'), 0, 1, { wind: 0.1, go: 0.3, over: 0.1, settle: 0.4 });
      sitHero(t, [[b, 'surprised'], [b + 0.35, 'realise'], [b + 0.75, 'shock'], [b + 1.15, 'surprised'], [b + 1.55, 'grin'], [b + 1.95, 'shock'], [b + 2.35, 'laugh']], { hands: 'type', tk: 0.3, lean: 0.1 + 0.12 * lean, hx: 0.04 }); },
      S_('apt', { focusOn: HERO, dofType: 'cu', lightAt: A(-1.5, 1.1, -2.8), half: 2.0, cast: (t) => scrCast('room', 0.8 + 0.4 * (Math.sin(t * 9) > 0.6 ? 1 : 0), '#ffe6a0')() })); }

  // ================================================================ 2 setting: the night room, the old lanyard, browsing names, typing google.com, AVAILABLE
  { const a = T(2, 'He') - 0.05, b = T(2, 'browsing') - 0.15, c = T(2, 'Just') - 0.1, ty = T(2, 'typed'), d = T(2, 'shop') - 0.1, av = T(2, 'available'), e = T(3, 'So') - 0.05;
    add(a, b, 'room', hold(a, bz(APT, [-1.6, 1.15, -2.6], 2.6, 35, 6, 44), [{ T: T(2, 'work') - 0.1, f: 20, w: 1.5, tg: A(-2.05, 1.3, -2.35) }], { push: 0.002, type: 'fs' }), (u, t) => {
      desk(t); scr('sh' + r15(t), { mode: 'shop', t, scroll: (t - a) * 1.4 }); sitHero(t, rx(a, ['focus', 'bored', 'focus', 'sceptical', 'focus', 'happy', 'focus'], 0.42), { hands: 'pad', press: 0.5 + 0.5 * Math.sin(t * 5), k2cam: 0.5, lean: 0.12 }); },
      S_('apt', { xf: true, focusOn: HERO, dofType: 'fs', lightAt: A(-1.5, 1, -2.6), half: 3.2, cast: scrCast('room', 0.7) }));
    add(b, c, 'room', hold(b, ins(0.5), [{ T: T(2, 'sale') - 0.1, f: 10, w: 0.42 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      desk(t); scr('sh' + r15(t), { mode: 'shop', t, scroll: (t - a) * 1.4 }); }, S_('apt', { dofType: 'insert', focusAt: () => onLap(0, 0.13, -0.12), lightAt: A(-1.9, 0.9, -2.8), half: 1.6, arc: 0.5 }));
    // typing google.com, letter by letter (hands on the keys), the camera low over the keys
    const typed = (t) => 'google.com'.slice(0, Math.floor(clamp((t - ty - 0.1) / 0.9) * 10));
    add(c, d, 'room', hold(c, bz(APT, [-1.6, 1.18, -2.82], 1.0, 6, 3, 42), [{ T: ty, f: 10, w: 0.86 }], { push: 0.002, type: 'ms' }), (u, t) => {
      desk(t); scr('ty' + typed(t) + (Math.floor(t * 3) % 2), { mode: 'shop', t, q: typed(t), caret: true, scroll: 3 }); sitHero(t, [[c, 'scheme'], [c + 0.35, 'focus'], [ty, 'greedy'], [ty + 0.4, 'focus'], [ty + 0.8, 'scheme'], [ty + 1.2, 'surprised']], { hands: 'type', tk: t > ty && t < ty + 1.1 ? 1.6 : 0.3, lean: 0.16 }); },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-1.6, 1, -2.8), half: 2.4, cast: scrCast('room', 0.9) }));
    add(d, e, 'room', hold(d, ins(0.5), [{ T: av - 0.05, f: 8, w: 0.42 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      desk(t); scr('av' + r15(t), { mode: 'shop', t, q: 'google.com', avail: k01(av - 0.05, av + 0.6, t), scroll: 3 }); },
      S_('apt', { dofType: 'insert', focusAt: () => onLap(0, 0.13, -0.12), lightAt: A(-1.9, 0.9, -2.8), half: 1.6, arc: 0.5 })); }

  // ================================================================ 3 trick: the card, BUY, "Wait, what?", the control panel; the company's alarm; cancelled
  { const a = T(3, 'So') - 0.05, cd = T(3, 'card'), ck = T(3, 'clicked'), b = T(3, 'Wait') - 0.06, c = T(3, 'The') - 0.05, pay = T(3, 'payment'), cp = T(3, 'control'), op = T(3, 'opened'), d = T(3, 'front') - 0.5;
    const e = T(3, 'Over') - 0.06, nt = T(3, 'noticed'), f = T(3, 'Who') - 0.25, g = T(3, 'One') - 0.06, cn = T(3, 'cancelled'), tw = T(3, 'twelve'), h = T(3, 'came') - 0.75, i_ = T(4, 'So') - 0.05;
    const digits = (t) => clamp((t - cd + 0.1) / 0.85) * 16, press = (t) => act(t, ck + 0.08, 0, 1, { wind: 0.15, wt: 0.18, go: 0.07, over: 0, settle: 0.1 }) * (1 - k01(ck + 0.3, ck + 0.5, t));
    // F: his side, a little in front: card held up in his left hand, typing the number, then the strong click
    const cardUp = (t) => act(t, cd - 0.35, 0, 1, { wind: 0.08, go: 0.25, over: 0.1, settle: 0.3 }) * (1 - k01(ck - 0.35, ck - 0.1, t));
    add(a, b, 'room', hold(a, bz(APT, [-1.64, 1.12, -2.82], 1.02, 6, 3, 42), [{ T: ck, f: 8, w: 0.92 }], { push: 0.002, type: 'ms' }), (u, t) => {
      desk(t); const ok = t > ck + 0.25; scr('cd' + r15(t) + Math.round(digits(t)) + '|' + Math.round(press(t) * 8), { mode: 'card', t, digits: digits(t), press: press(t), ok: k01(ck + 0.25, ck + 0.6, t), cur: [0.5, 0.86] });
      const k = cardUp(t); sitHero(t, [[a, 'focus'], [cd - 0.3, 'scheme'], [cd + 0.3, 'focus'], [ck - 0.2, 'scheme'], [ck + 0.15, 'surprised'], [ck + 0.45, 'shock']], { lean: 0.14, hx: 0.06,
        hands: (t) => [k > 0.02 ? HERO.root.localToWorld(V(-0.2, 1.08 + 0.18 * k, 0.32)) : keysL(t, 0.4), t > ck - 0.45 ? padR(press(t)) : keysR(t, t > cd ? 1.3 : 0.4)] });
      if (k > 0.02) { inHand(BCARD, HERO, 'l', [-0.2, 0, 0.1], 1.6, [0, 0.03, 0.01]); } },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-1.6, 1, -2.8), half: 2.4, cast: (t) => scrCast('room', 1.0, t > ck + 0.3 ? '#a0ffb8' : '#9ad0ff')() }));
    // G: THUMBNAIL. His stunned face right beside the screen: google.com, PURCHASED. "Wait, what? Did that actually just work?"
    add(b, c, 'room', hold(b, bz(APT, [-1.74, 1.06, -2.78], 1.05, -10, 2, 40), [{ T: T(3, 'Did') - 0.05, f: 8, w: 1.02 }], { push: 0.0008, type: 'ms' }), (u, t) => {
      desk(t, { lapRy: 0.15 }); scr('thumb', { mode: 'buy', t: 1, paid: 1 });
      const jolt = act(t, b + 0.02, 0, 1, { wind: 0.05, go: 0.12, over: 0.15, settle: 0.35 });
      sitHero(t, [[b, 'shock'], [b + 0.35, 'surprised'], [T(3, 'Did') - 0.02, 'shock'], [T(3, 'actually') + 0.3, 'laugh'], [T(3, 'work') - 0.02, 'shock'], [c - 0.2, 'grin']], { lean: 0.06 - 0.12 * jolt, hx: -0.06 * jolt, k2cam: 0.85,
        hands: (t) => [HERO.root.localToWorld(V(-0.3, 1.38 + 0.06 * Math.sin(t * 7), 0.3)), HERO.root.localToWorld(V(0.3, 1.36 + 0.06 * Math.sin(t * 6 + 1), 0.3))] }); },
      S_('apt', { live: 0, focusOn: HERO, dofType: 'ms', dofK: 0.1, lightAt: A(-1.6, 1, -2.8), half: 2.4, cast: scrCast('room', 1.0, '#b8ffcc') }));
    X.THUMB = +(T(3, 'Did') + 0.22).toFixed(2);
    // H: the screen: Payment successful, then the control panel opens
    add(c, d, 'room', hold(c, ins(0.5), [{ T: cp - 0.05, f: 10, w: 0.42 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      desk(t); if (t < cp - 0.1) scr('ok' + r15(t), { mode: 'card', t, digits: 16, ok: 1 }); else scr('pn' + r15(t), { mode: 'panel', t, k: k01(cp - 0.1, op, t), msgs: 3 + (t - cp) * 2 }); },
      S_('apt', { dofType: 'insert', focusAt: () => onLap(0, 0.13, -0.12), lightAt: A(-1.9, 0.9, -2.8), half: 1.6, arc: 0.5 }));
    // I: he leans right in, hand over his mouth, then points at the screen
    add(d, e, 'room', hold(d, bz(APT, [-1.62, 1.2, -2.84], 0.9, -4, 3, 38), [{ T: T(3, 'front') - 0.05, f: 8, w: 0.78 }], { push: 0.002, type: 'cu' }), (u, t) => {
      desk(t); scr('pn' + r15(t), { mode: 'panel', t, k: 1, msgs: 3 + (t - cp) * 2 }); const pt = act(t, d + 0.55, 0, 1, { wind: 0.1, go: 0.2, over: 0.1, settle: 0.3 });
      sitHero(t, [[d, 'shock'], [d + 0.35, 'greedy'], [d + 0.75, 'laugh'], [d + 1.1, 'scheme']], { lean: 0.2, k2cam: 0.8, hands: (t) => [HERO.root.localToWorld(V(-0.05, 1.42, 0.32)), pt > 0.05 ? onLap(0.02, 0.2 * pt + 0.02, -0.05 * pt) : HERO.root.localToWorld(V(0.06, 1.43, 0.34))] }); },
      S_('apt', { focusOn: HERO, dofType: 'cu', lightAt: A(-1.5, 1.1, -2.8), half: 2.0, cast: scrCast('room', 1.0, '#9af0e6') }));
    // J: the company: night shift; the engineer sips his coffee; the screens go red one by one; he looks up
    const alarm = (t) => k01(nt - 0.55, nt + 0.9, t), HCH = H(0.76, 0, -2.27);
    const engSit = (t, ex, o = {}) => { pl(ENG, HCH, face(HCH, -0.15), 'sit', ex, t, { seat: 0.51, edge: 0.06, tuck: true, still: true, k2cam: 0.8 }); ENG.body.rotation.x += o.lean ?? 0.05; ENG.head.rotation.x += o.hx ?? 0; ENG.root.updateMatrixWorld(true); X.SEAT.set(ENG, atlas(HD, 'c')); };
    const MUGP = H(1.02, 0.745, -1.36);
    add(e, f, 'floor', hold(e, camG(HD, [1.6, 1.0, 0.6], [0.6, 1.15, -2.0], 42), [{ T: nt - 0.1, f: 12, w: camG(HD, [1.45, 1.02, 0.25], [0.65, 1.2, -2.0], 38).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const sip = clamp(1 - k01(nt - 0.2, nt + 0.15, t)) * act(t, e + 0.2, 0, 1, { wind: 0.1, go: 0.35, over: 0.05, settle: 0.3 });
      engSit(t, [[e, 'sleepy'], [e + 0.6, 'bored'], [e + 1.0, 'sleepy'], [nt - 0.25, 'surprised'], [nt + 0.1, 'shock'], [nt + 0.45, 'worried'], [nt + 0.8, 'shock']], { hx: -0.08 * alarm(t) });
      const hm = ENG.root.localToWorld(V(0.08, 1.1, 0.3)); const MH = MUGP.clone().lerp(hm, sip);
      reach(ENG, t, 'sit', { seat: 0.51, edge: 0.06 }, H(0.62, 0.8, -1.62), MH.clone().add(V(0.04, 0.05, 0)));
      MUG.visible = true; MUG.position.copy(MH); MUG.rotation.set(0, 0.5, -0.5 * sip); MUG.scale.setScalar(1); SPL.visible = false; },
      S_('desk', { xf: true, focusOn: ENG, dofType: 'ms', lightAt: H(0.7, 1, -1.8), half: 2.6, alarm, cast: (t) => { const B = X.LOOK.floor.cast, k = alarm(t) * (Math.sin(t * 11) > 0 ? 1 : 0.6); return { ...B, tint: [B.tint[0] * (1 + 0.12 * k), B.tint[1] * (1 - 0.1 * k), B.tint[2] * (1 - 0.1 * k)], rim: k > 0.3 ? '#ff7a6a' : B.rim }; } }));
    // K: he shoots up (wind-up, up too far, settles), knocks the mug off the desk: it falls, splashes; a frozen beat; then he shouts at us
    const up = T(3, 'Who') - 0.18, standK = (t) => act(t, up, 0, 1, { wind: 0.14, wt: 0.25, go: 0.2, over: 0.18, settle: 0.4 });
    const hitT = up + 0.16, mugFallT = hitT + 0.08, MUGH = 0.745, fallD = Math.sqrt(2 * MUGH / 9.8), landT = mugFallT + fallD, MUGLAND = H(1.12, 0, -0.92);
    add(f, g, 'floor', hold(f, camG(HD, [1.35, 0.78, 0.35], [0.85, 1.2, -1.9], 44), [{ T: T(3, 'bought') - 0.05, f: 10, w: camG(HD, [1.25, 0.86, 0.05], [0.85, 1.35, -1.9], 40).w }], { push: 0.002, type: 'ms' }), (u, t) => {
      const k = standK(t), p = HCH.clone().add(V(0.05 * k, 0, 0.32 * k));
      pl(ENG, p, face(p, -0.1), k < 0.02 ? 'sit' : 'idle', [[f, 'shock'], [up + 0.05, 'panic'], [landT, 'shock'], [landT + 0.35, 'angry'], [T(3, 'our'), 'panic'], [T(3, 'website') + 0.2, 'angry'], [g - 0.4, 'panic']], t, { seat: 0.51, edge: 0.06, tuck: true, still: true, k2cam: 0.85 });
      if (k >= 0.02) { ENG.root.position.y = -0.4 * (1 - k); ENG.body.rotation.x = 0.35 * (1 - k) - 0.06 * Math.max(0, k - 1) * 4; }
      ENG.root.updateMatrixWorld(true); X.SEAT.set(ENG, atlas(HD, 'c'));
      const frz = t > landT && t < landT + 0.3, sh = t > landT + 0.3;
      const WL = sh ? ENG.root.localToWorld(V(-0.42, 1.62 + 0.08 * Math.sin(t * 8), 0.3)) : frz ? ENG.root.localToWorld(V(-0.2, 1.2, 0.34)) : H(0.62, 0.8, -1.62).lerp(ENG.root.localToWorld(V(-0.3, 1.3, 0.3)), clamp(k)),
        WR = sh ? ENG.root.localToWorld(V(0.44, 1.58 + 0.08 * Math.sin(t * 7 + 1), 0.32)) : frz ? ENG.root.localToWorld(V(0.24, 1.18, 0.36)) : MUGP.clone().add(V(0.04, 0.06, 0)).lerp(ENG.root.localToWorld(V(0.34, 1.25, 0.32)), clamp(k));
      reach(ENG, t, k < 0.02 ? 'sit' : 'idle', { seat: 0.51, edge: 0.06 }, WL, WR);
      // the mug: knocked at hitT, slides off the front edge, falls, lies on the floor after the splash
      MUG.visible = true; MUG.scale.setScalar(1);
      if (t < hitT) { MUG.position.copy(MUGP); MUG.rotation.set(0, 0.5, 0); }
      else if (t < mugFallT) { const q = (t - hitT) / (mugFallT - hitT); MUG.position.copy(MUGP.clone().lerp(H(1.08, 0.745, -1.1), q)); MUG.rotation.set(0.5 * q, 0.5, 0); }
      else { const s = t - mugFallT, y = fall(s, MUGH, 0.04, [0.06]); const q = clamp(s / fallD); MUG.position.copy(H(1.08 + 0.04 * q, 0, -1.1 + 0.18 * clamp(s / fallD, 0, 1.2))); MUG.position.y = HD.position.y + y; MUG.rotation.set(0.5 + 1.2 * clamp(s / fallD, 0, 1), 0.5, 0.3 * q); }
      SPL.visible = t > landT; if (t > landT) SPL.userData.set(t, landT, MUGLAND.clone().setY(0.03), V(0.2, 0, 1), 0.0); },
      S_('desk', { focusOn: ENG, dofType: 'ms', lightAt: H(0.85, 1, -1.6), half: 2.6, alarm: () => 1, live: 0, arc: 0,
        cast: (t) => { const B = X.LOOK.floor.cast, k = Math.sin(t * 11) > 0 ? 1 : 0.6; return { ...B, tint: [B.tint[0] * (1 + 0.12 * k), B.tint[1] * (1 - 0.1 * k), B.tint[2] * (1 - 0.1 * k)], rim: '#ff7a6a' }; } }));
    X.im('dust', landT, () => MUGLAND.clone().setY(0.02), { size: 0.35, dir: V(0, 0, 1) });
    // L: back in his room: the panel greys out, ORDER CANCELLED, $12 REFUNDED
    add(g, h, 'room', hold(g, ins(0.5), [{ T: cn - 0.05, f: 8, w: 0.42 }], { push: 0.0015, type: 'insert' }), (u, t) => {
      desk(t); scr('cx' + r15(t), { mode: 'cancel', t, k: k01(cn - 0.05, cn + 0.5, t), refund: k01(tw - 0.1, tw + 0.4, t) }); },
      S_('apt', { xf: true, dofType: 'insert', focusAt: () => onLap(0, 0.13, -0.12), lightAt: A(-1.9, 0.9, -2.8), half: 1.6, arc: 0.5 }));
    // M: his face falls, then a shrug and a laugh
    const shrug = (t) => act(t, h + 0.45, 0, 1, { wind: 0.1, go: 0.2, over: 0.12, settle: 0.3 }) * (1 - k01(h + 1.3, h + 1.6, t));
    add(h, i_, 'room', hold(h, bz(APT, [-1.45, 1.12, -2.84], 1.15, 10, 4, 42), [{ T: T(3, 'back') - 0.05, f: 10, w: 1.0 }], { push: 0.002, type: 'ms' }), (u, t) => {
      desk(t); scr('cxE', { mode: 'cancel', t: 2, k: 1, refund: 1 }); const k = shrug(t);
      sitHero(t, [[h, 'sad'], [h + 0.35, 'resigned'], [h + 0.7, 'sceptical'], [h + 1.0, 'laugh'], [h + 1.4, 'happy']], { lean: 0.02, hz: 0.12 * k,
        hands: (t) => k > 0.02 ? [HERO.root.localToWorld(V(-0.48 * k - 0.1, 1.05 + 0.25 * k, 0.25)), HERO.root.localToWorld(V(0.48 * k + 0.1, 1.05 + 0.25 * k, 0.25))] : [keysL(t, 0), padR(0)] }); },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-1.5, 1, -2.7), half: 2.6, cast: scrCast('room', 0.8) })); }

  // ================================================================ 4 mystery: chin in hand, staring; the sandwich held up beside the screen
  { const a = T(4, 'So') - 0.05, b = T(4, 'be') - 0.15, sw = T(4, 'sandwich'), pr = T(4, 'price'), c = T(5, 'You') - 0.05;
    add(a, b, 'room', hold(a, bz(APT, [-1.62, 1.12, -2.84], 1.0, 22, 2, 40), [{ T: T(4, 'biggest') - 0.1, f: 14, w: 0.85 }], { push: 0.002, type: 'ms' }), (u, t) => {
      desk(t); scr('cxE', { mode: 'cancel', t: 2, k: 1, refund: 1 }); const tap = Math.max(0, Math.sin(t * 6)) * k01(a + 1.2, a + 1.4, t);
      sitHero(t, [[a, 'sceptical'], [a + 0.5, 'focus'], [a + 1.0, 'sceptical'], [a + 1.5, 'realise'], [a + 1.9, 'sceptical']], { lean: 0.22, hz: -0.06, k2cam: 0.6,
        hands: (t) => [HERO.root.localToWorld(V(0.02, 1.36, 0.36)), onLap(0.08, 0.035 + 0.02 * tap, 0.05)] }); },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-1.5, 1, -2.7), half: 2.6, cast: scrCast('room', 0.8) }));
    const lift = (t) => act(t, pr - 0.35, 0, 1, { wind: 0.1, wt: 0.15, go: 0.3, over: 0.1, settle: 0.35 });
    add(b, c, 'room', hold(b, bz(APT, [-1.6, 1.08, -2.8], 1.1, -2, 4, 42), [{ T: sw - 0.05, f: 8, w: 0.98 }], { push: 0.002, type: 'ms' }), (u, t) => {
      desk(t, { hold: true }); scr('tw', { mode: 'buy', t: 1, paid: 0, press: 0 }); const k = lift(t), sand0 = A(-2.04, 0.76, -2.3), up = onLap(0.3, 0.3, 0.12);
      sitHero(t, [[b, 'sceptical'], [pr - 0.3, 'scheme'], [sw - 0.1, 'sceptical'], [sw + 0.3, 'grin'], [sw + 0.7, 'laugh'], [sw + 1.0, 'sceptical']], { lean: 0.1, k2cam: 0.75,
        hands: (t) => [keysL(t, 0), sand0.clone().lerp(up, k).add(V(0, 0.02, 0))] });
      SAND.visible = true; SAND.position.copy(HERO.handWorld('r', V(0, 0, 0)).add(V(0, -0.02, 0))); SAND.rotation.set(-1.2 * k, 2.4 - 1.0 * k, 0.2 * k); SAND.scale.setScalar(1 + 0.6 * k); },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-1.6, 1, -2.7), half: 2.4, cast: scrCast('room', 0.9) })); }

  // ================================================================ 5 see: on the engineer's big monitor at the company: the shop's own list; google.com glitches TAKEN -> AVAILABLE
  { const a = T(5, 'You') - 0.05, sl = T(5, 'sells') - 0.08, gl = T(5, 'glitch'), b = T(5, 'a') - 0.05, li = T(5, 'listed'), fr = T(5, 'free'), c = T(6, 'A') - 0.05;
    const HC = V(0.279, 1.075, -1.346), HN = V(0.52, 0, -0.854), RT = V(-0.854, 0, -0.52);   // the big monitor: centre, the way it faces, the viewer's right
    const hp = (d, r, y, f = 0) => { const q = HC.clone().addScaledVector(HN, d).addScaledVector(RT, r); q.y = y; return [q.x, q.y, q.z]; };
    const HCH2 = H(0.76, 0, -2.27), gk = (t) => k01(gl - 0.08, gl + 0.5, t), frK = (t) => k01(fr - 0.1, fr + 0.3, t);
    const mon = (t) => HA.draw('ad' + r15(t) + '|' + Math.round(gk(t) * 20) + '|' + Math.round(frK(t) * 10), (x, w, h) => D.drawAdminScreen(x, w, h, { t, g: gk(t), free: frK(t), scroll: 0 }));
    const mugDesk = () => { MUG.visible = true; MUG.position.copy(H(1.02, 0.745, -1.36)); MUG.rotation.set(0, 0.5, 0); MUG.scale.setScalar(1); SPL.visible = false; };
    const eng = (t, ex, o = {}) => { pl(ENG, HCH2.clone().add(V(0, 0, -(o.back ?? 0))), face(HCH2, 0) * 0 + Math.atan2(-HN.x, -HN.z) + (o.ry ?? 0), 'sit', ex, t, { seat: 0.51, edge: 0.06, tuck: true, still: true, k2cam: o.k2cam ?? 0.3 });
      ENG.body.rotation.x += o.lean ?? 0.08; ENG.head.rotation.x += o.hx ?? 0; ENG.head.rotation.z += o.hz ?? 0; ENG.root.updateMatrixWorld(true); X.SEAT.set(ENG, atlas(HD, 'c')); };
    const mouse = (t, k = 1) => H(0.98 + 0.015 * Math.sin(t * 3.1) * k, 0.77, -1.66 + 0.012 * Math.sin(t * 2.3) * k), keys = H(0.6, 0.78, -1.66);
    const floorS = (o) => S_('desk', { focusOn: ENG, dofType: 'ms', lightAt: H(0.55, 1.1, -1.8), half: 2.4, mon, cast: scrCast('floor', 0.9, '#cfe0ff'), ...o });
    // R: over his shoulder: the company's own shop fills the monitor, he scrolls the names it sells
    add(a, sl, 'floor', hold(a, camG(HD, [1.52, 1.52, -2.26], [0.32, 1.04, -1.4], 38), [], { push: 0.002, type: 'ms' }), (u, t) => {
      mugDesk(); eng(t, rx(a, ['bored', 'focus', 'sceptical', 'focus'], 0.4), { lean: 0.1, hx: 0.04 * Math.sin(t * 1.7) });
      reach(ENG, t, 'sit', { seat: 0.51, edge: 0.06 }, keys, mouse(t)); }, floorS({ xf: true, focusAt: () => HA.m.getWorldPosition(V(0, 0, 0)), dofType: 'insert' }));
    // S: his face beside the glowing monitor edge: he leans in, squints ("sells website names itself")
    const lean1 = (t) => act(t, T(5, 'names') - 0.2, 0, 1, { wind: 0.08, go: 0.35, over: 0.1, settle: 0.35 });
    add(sl, b, 'floor', hold(sl, camG(HD, [1.62, 1.25, -0.72], [0.72, 1.3, -2.2], 40), [{ T: T(5, 'itself') - 0.1, f: 12, w: 1.55 }], { push: 0.002, type: 'cu' }), (u, t) => {
      mugDesk(); eng(t, [[sl, 'bored'], [sl + 0.4, 'focus'], [T(5, 'names') - 0.1, 'sceptical'], [T(5, 'itself') - 0.1, 'focus'], [T(5, 'itself') + 0.3, 'sceptical']], { lean: 0.08 + 0.05 * lean1(t), k2cam: 0.45, ry: 0.3, back: 0.14, hz: 0.06 * lean1(t), hx: 0.08 * lean1(t) });
      reach(ENG, t, 'sit', { seat: 0.51, edge: 0.06 }, keys, mouse(t, 0.4)); }, floorS({ focusOn: ENG, dofType: 'cu', half: 1.8 }));
    // T: low close insert of the list: google.com glitches, flips TAKEN -> AVAILABLE
    add(b, li - 0.1, 'floor', hold(b, camG(HD, [0.93, 0.98, -1.74], [0.39, 1.06, -1.31], 46), [], { push: 0.0012, type: 'insert' }), (u, t) => {
      mugDesk(); eng(t, 'focus', { lean: 0.2 }); reach(ENG, t, 'sit', { seat: 0.51, edge: 0.06 }, keys, mouse(t, 0)); }, floorS({ dofType: 'insert', focusAt: () => HA.m.getWorldPosition(V(0, 0, 0)), half: 1.4 }));
    // U: over his other shoulder, face turned to us: horror, rubs his eyes, looks again: still AVAILABLE, $12
    const rub = (t) => act(t, li + 0.15, 0, 1, { wind: 0.06, go: 0.25, over: 0.05, settle: 0.2 }) * (1 - act(t, T(5, 'com') - 0.05, 0, 1, { wind: 0.04, go: 0.3, over: 0.1, settle: 0.3 }));
    add(li - 0.1, c, 'floor', hold(li - 0.1, camG(HD, [1.58, 1.22, -0.78], [0.74, 1.3, -2.2], 40), [{ T: fr - 0.05, f: 10, w: 1.45 }], { push: 0.0015, type: 'ms' }), (u, t) => {
      mugDesk(); const r = rub(t);
      eng(t, [[li - 0.1, 'panic'], [li + 0.15, 'shock'], [li + 0.35, 'pain'], [T(5, 'com') - 0.05, 'surprised'], [T(5, 'com') + 0.25, 'panic'], [fr - 0.05, 'shock'], [fr + 0.35, 'panic']], { lean: 0.14 + 0.1 * (1 - r), k2cam: 0.55, hx: 0.1 * r });
      const eyeL = ENG.head.localToWorld(V(-0.09 + 0.02 * Math.sin(t * 16), 0.02, 0.22)), eyeR = ENG.head.localToWorld(V(0.09 - 0.02 * Math.sin(t * 16), 0.02, 0.22));
      reach(ENG, t, 'sit', { seat: 0.51, edge: 0.06 }, keys.clone().lerp(eyeL, r), mouse(t, 0).lerp(eyeR, r)); }, floorS({ dofType: 'ms', focusOn: ENG })); }

  // ================================================================ 6 analogy: his front door in daylight: the postman posts the company's letters through HIS letterbox; the door opens on a pile
  { const a = T(6, 'A') - 0.05, ad = T(6, 'address'), po = T(6, 'post'), b = T(6, 'whoever') - 0.15, c = T(6, 'company\'s') - 0.3, d = T(7, 'Then') - 0.05;
    const OUT = (x, z) => A(x, -0.03, z), pathP = track([[a - 0.2, 0], [b - 0.15, 1]]), PA = OUT(-2.9, -5.7), PB_ = OUT(0.85, -5.1);
    const postAt = (q) => PA.clone().lerp(PB_, q);
    const bagOn = (t, sw) => { const bw = POST.root.localToWorld(V(0.24, 0.98, 0.02)); BAG.visible = true; BAG.position.copy(bw); BAG.quaternion.copy(POST.root.getWorldQuaternion(new THREE.Quaternion())); BAG.rotateY(Math.PI / 2); BAG.rotateZ(0.12 * sw); BAG.scale.setScalar(1); };
    // N: walking up the walkway to the orange door (2B), the bag swinging behind him
    add(a, b, 'street', hold(a, camG(APT, [4.9, 0.95, -7.0], [0.0, 1.1, -4.85], 38), [], { push: 0.002, type: 'fs' }), (u, t) => {
      const q = pathP(t), p = postAt(q), yaw = Math.atan2(PB_.x - PA.x, PB_.z - PA.z), mv = q > 0 && q < 1;
      if (mv) { POST.root.visible = true; POST.root.position.copy(p); POST.root.rotation.set(0, yaw, 0); POST.face2cam(cam, 0.55); POST.pose('walk', t, { dir: yaw - POST.root.rotation.y, dist: q * PA.distanceTo(PB_) }); POST.face(E([[a, 'happy'], [a + 0.8, 'kind'], [ad, 'grin']]), t, 0, {}); }
      else pl(POST, p, face(p, -0.4), 'idle', 'grin', t, { still: true });
      carry(POST, t, (s) => { const w = postAt(pathP(s)); return { x: w.x, z: w.z }; }, { gain: 1.2 });
      const v = drag(pathP, t, 0.15) - pathP(t); bagOn(t, v * 8 + 0.3 * Math.sin(t * 7) * (mv ? 1 : 0.2)); },
      S_('apt', { xf: true, day: true, focusOn: POST, dofType: 'fs', lightAt: A(0.5, 1, -5.8), half: 4.0 }));
    // O: at the letterbox: he pushes a fat bundle through, then another; the flap snaps
    const pushes = [po - 0.3, po + 0.45, po + 1.15];
    const pushK = (t) => Math.max(...pushes.map(p0 => act(t, p0, 0, 1, { wind: 0.12, wt: 0.12, go: 0.16, over: 0.06, settle: 0.2 }) * (1 - k01(p0 + 0.45, p0 + 0.6, t))));
    add(b, c, 'street', hold(b, bz(APT, [1.32, 1.2, -4.65], 1.6, 205, 3, 40), [{ T: po - 0.05, f: 8, w: 1.4 }], { push: 0.0015, type: 'ms' }), (u, t) => {
      const p = OUT(1.62, -4.85); pl(POST, p, -Math.PI / 2 - 0.35, 'idle', [[b, 'grin'], [po - 0.35, 'focus'], [po + 0.1, 'happy'], [po + 0.55, 'focus'], [po + 0.9, 'grin'], [po + 1.3, 'scheme']], t, { still: true, k2cam: 0.5 });
      carry(POST, t, () => ({ x: p.x, z: p.z })); const k = pushK(t), slot = DOOR.userData.slotWorld(V(0, 0, 0)), WR = slot.clone().add(V(0, 0.02, -0.12 + 0.11 * k));
      reach(POST, t, 'idle', {}, POST.root.localToWorld(V(-0.15, 1.0, 0.3)), WR); bagOn(t, 0.1 * Math.sin(t * 5));
      // the bundle in his hand going into the slot
      const L = []; for (let i = 0; i < 6; i++) L.push({ p: WR.clone().add(V(-0.02 + 0.008 * i, 0.0, 0.05 * (1 - k) - 0.03 + 0.004 * i)), r: [Math.PI / 2 - 0.05, 0, 0.02 * i] }); LET.visible = true; LET.userData.set(L); },
      S_('apt', { day: true, focusOn: POST, dofType: 'ms', lightAt: A(0.9, 1, -4.9), half: 2.2, flap: (t) => pushK(t) }));
    // P: the door swings open (into the room): he stands knee-deep in letters, holds one up; a few slide out over the step
    const opn = (t) => -1.35 * act(t, c + 0.2, 0, 1, { wind: 0.12, go: 0.35, over: 0.08, settle: 0.35 });
    add(c, d, 'street', hold(c, bz(APT, [1.05, 0.95, -4.2], 1.7, 172, 1, 40), [{ T: T(6, 'went') - 0.05, f: 10, w: 1.5 }], { push: 0.0015, type: 'ms' }), (u, t) => {
      const p = A(1.05, 0, -3.75), hu = act(t, T(6, 'went'), 0, 1, { wind: 0.1, go: 0.25, over: 0.1, settle: 0.3 });
      pl(HERO, p, face(p), 'idle', [[c, 'shock'], [c + 0.4, 'surprised'], [c + 0.8, 'shock'], [T(6, 'went'), 'laugh'], [T(6, 'him'), 'grin']], t, { still: true, k2cam: 0.9 });
      carry(HERO, t, () => ({ x: p.x, z: p.z })); reach(HERO, t, 'idle', {}, HERO.root.localToWorld(V(-0.3, 0.95, 0.2)), HERO.root.localToWorld(V(0.32, 1.1 + 0.5 * hu, 0.3)));
      const L = []; for (let i = 0; i < 100; i++) { const r = Math.sqrt(hash(i)) * 0.6, a_ = hash(i + 50) * 6.28, lay = Math.floor(hash(i + 99) * 8); const x = 1.05 + r * Math.cos(a_) * 0.75, z = -3.95 + r * Math.sin(a_) * 0.45;
        if (z < -4.36 || x > 1.35 || Math.hypot(x - 1.05, z + 3.75) < 0.24) continue; L.push({ p: A(x, 0.01 + 0.02 * lay + 0.12 * (1 - r / 0.6), z), r: [-Math.PI / 2 + (hash(i + 7) - 0.5) * 0.5, 0, hash(i + 3) * 6.28] }); }
      // a few slide out over the step as the door opens
      const ok = act(t, c + 0.2, 0, 1, { wind: 0, go: 0.5, over: 0, settle: 0.3 }); for (let i = 0; i < 6; i++) L.push({ p: A(0.8 + 0.1 * i, 0.03 - 0.05 * ok * (i % 2), -4.2 - 0.9 * ok * (0.5 + hash(i + 200))), r: [-Math.PI / 2, 0, hash(i + 300) * 6.28] });
      const held = HERO.handWorld('r', V(0, 0, 0)); L.push({ p: held.clone().add(V(0, 0.07, 0.02)), r: [0, 0, 0.15] }); LET.visible = true; LET.userData.set(L); },
      S_('apt', { day: true, focusOn: HERO, dofType: 'ms', lightAt: A(1.05, 1, -4.2), half: 2.6, door: opn })); }

  // ================================================================ 7 payoff: the reward cheque board; digits morph to letters; into the charity box, doubled
  { const a = T(7, 'Then') - 0.05, six = T(7, 'six'), ce = T(7, 'cents'), sq = T(7, 'Squint'), sp = T(7, 'spell'), b = sq - 0.1, c = T(7, 'He') - 0.1, ch = T(7, 'charity'), db = T(7, 'doubled'), d = T(8, 'Honest') - 0.05;
    // O: the reward arrives at his desk: he slides the cheque out of the envelope under the lamp
    const sent = T(7, 'sent'), rw = T(7, 'reward'), e7 = six - 0.15, they = T(7, 'they'), goo = T(7, 'google');
    const pull = (t) => act(t, sent - 0.1, 0, 1, { wind: 0.1, wt: 0.15, go: 0.45, over: 0.08, settle: 0.3 });
    const front = (lx, ly, lz) => HERO.root.localToWorld(V(lx, ly, lz));
    const faceCam = (m) => { m.updateMatrixWorld(true); m.lookAt(cam.position); m.updateMatrixWorld(true); };
    // the cheque (and envelope) held in front of his chest, turned to us; both hands on it
    const holdChq = (t, c0, tilt = 0) => { CHQ.visible = true; CHQ.position.copy(c0); CHQ.scale.setScalar(1); faceCam(CHQ); CHQ.rotateZ(tilt); CHQ.updateMatrixWorld(true); return [CHQ.localToWorld(V(-0.28, -0.03, 0.01)), CHQ.localToWorld(V(0.28, -0.03, 0.01))]; };
    add(a, e7, 'room', hold(a, bz(APT, [-1.66, 1.02, -2.8], 1.3, 12, 3, 40), [{ T: rw - 0.1, f: 12, w: 1.18 }], { push: 0.002, type: 'ms' }), (u, t) => {
      desk(t); scr('ch' + r15(t), { mode: 'inbox', t, n: 6 }); chq({ amt: 0 }); const k = pull(t);
      sitHero(t, [[a, 'focus'], [a + 0.4, 'sceptical'], [sent - 0.1, 'focus'], [rw - 0.15, 'surprised'], [rw + 0.3, 'happy'], [e7 - 0.3, 'surprised']], { k2cam: 0.7, lean: 0.1 + 0.05 * k,
        hands: (t) => { const ec = front(0.02, 0.88, 0.4); ENV.visible = true; ENV.position.copy(ec); ENV.scale.setScalar(1); faceCam(ENV);
          const cc = ENV.localToWorld(V(0.02, 0.0 + 0.15 * k, -0.012)); CHQ.visible = true; CHQ.position.copy(cc); CHQ.quaternion.copy(ENV.quaternion); CHQ.scale.setScalar(0.96); CHQ.updateMatrixWorld(true);
          return [ENV.localToWorld(V(-0.3, -0.04, 0.01)), CHQ.localToWorld(V(0.2, 0.12, 0.01))]; } }); },
      S_('apt', { xf: true, focusOn: HERO, dofType: 'ms', lightAt: A(-1.6, 1.1, -2.7), half: 2.4, cast: scrCast('room', 0.6, '#ffe0b0', 1) }));
    // P: the cheque big in both hands beside his face; the amount counts up; his eyes widen
    const amt = (t) => k01(six - 0.05, ce + 0.3, t), lift = (t) => act(t, e7, 0, 1, { wind: 0.06, go: 0.3, over: 0.08, settle: 0.3 });
    add(e7, b, 'room', hold(e7, bz(APT, [-1.66, 1.12, -2.8], 1.2, 6, 2, 40), [{ T: T(7, 'dollars') - 0.1, f: 14, w: 1.05 }], { push: 0.002, type: 'ms' }), (u, t) => {
      desk(t); scr('ch' + r15(t), { mode: 'inbox', t, n: 6 }); chq({ amt: amt(t) }); const l = lift(t);
      sitHero(t, [[e7, 'surprised'], [six + 0.1, 'shock'], [T(7, 'thousand') + 0.1, 'greedy'], [T(7, 'dollars') - 0.1, 'shock'], [T(7, 'thirteen'), 'surprised'], [ce, 'grin'], [ce + 0.35, 'shock']], { k2cam: 0.75, lean: 0.12 - 0.06 * l,
        hands: (t) => holdChq(t, front(0.02, 1.0 + 0.1 * l, 0.42 + 0.03 * l), 0.03 * Math.sin(t * 2.1)) }); },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-1.6, 1.1, -2.7), half: 2.4, cast: scrCast('room', 0.6, '#ffe0b0', 1) }));
    // Q0: he squints, tilts his head: on the paper the digits turn into letters (6 G, 0 O, 0 O, 6 G, 1 L, 3 E)
    const tiltK = (t) => act(t, sq - 0.15, 0, 1, { wind: 0.06, go: 0.35, over: 0.1, settle: 0.35 });
    add(b, c, 'room', hold(b, bz(APT, [-1.66, 1.12, -2.8], 1.15, 0, 2, 40), [{ T: T(7, 'spell') - 0.1, f: 14, w: 1.04 }], { push: 0.0015, type: 'ms' }), (u, t) => {
      desk(t); scr('ch' + r15(t), { mode: 'inbox', t, n: 6 }); const mo = k01(they - 0.1, sp + 0.5, t); chq({ amt: 1, squint: k01(sq - 0.1, sq + 0.3, t), morph: mo }); const tk = tiltK(t);
      sitHero(t, [[b, 'grin'], [sq - 0.1, 'sceptical'], [sq + 0.3, 'focus'], [they - 0.1, 'sceptical'], [sp, 'realise'], [goo, 'laugh'], [goo + 0.3, 'grin']], { k2cam: 0.8, lean: 0.12 + 0.08 * tk, hz: 0.16 * tk * (1 - mo * 0.6), hx: 0.05 * tk,
        hands: (t) => holdChq(t, front(0.02, 1.03, 0.44), -0.05 * tk) }); },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-1.6, 1.1, -2.7), half: 2.2, cast: scrCast('room', 0.6, '#ffe0b0', 1) }));
    // Q: in his room, he drops the big cheque into the charity box; the box's amount doubles
    const BXP = A(0.05, 0, -2.95), drop = (t) => act(t, ch - 0.15, 0, 1, { wind: 0.15, wt: 0.2, go: 0.25, over: 0.08, settle: 0.3 });
    add(c, d, 'room', hold(c, bz(APT, [-0.25, 1.22, -2.75], 2.05, 18, 3, 42), [{ T: db - 0.1, f: 10, w: 1.9 }], { push: 0.002, type: 'ms' }), (u, t) => {
      const p = A(-0.6, 0, -2.6), k = drop(t); pl(HERO, p, face(p, 0.5), 'idle', [[c, 'happy'], [ch - 0.2, 'kind'], [ch + 0.3, 'happy'], [db - 0.1, 'surprised'], [db + 0.3, 'laugh'], [db + 0.7, 'grin']], t, { still: true, k2cam: 0.7 });
      carry(HERO, t, () => ({ x: p.x, z: p.z })); HERO.body.rotation.x += 0.18 * (k - act(t, ch + 0.4, 0, 1, { wind: 0.05, go: 0.35, over: 0.18, settle: 0.45 })); HERO.root.updateMatrixWorld(true);
      chq({ amt: 1 }); BOX.visible = true; BOX.position.copy(BXP); BOX.rotation.set(0, face(BXP, 0) * 0 - 0.35, 0); BOX.scale.setScalar(1); BOX.updateMatrixWorld(true); BOX.userData.draw('d' + Math.round(k01(db - 0.05, db + 0.4, t) * 10) + r15(t), { dbl: k01(db - 0.05, db + 0.4, t), t });
      const slot = BOX.localToWorld(V(0, 0.62, 0)); const hold0 = HERO.root.localToWorld(V(0.32, 1.25, 0.32)), dropK = clamp(k);
      const hr = hold0.clone().lerp(slot.clone().add(V(0, 0.25, 0)), dropK);
      reach(HERO, t, 'idle', {}, HERO.root.localToWorld(V(-0.3, 1.0 + 0.3 * (t > db ? act(t, db, 0, 1) : 0), 0.25)), hr);
      const gone = k01(ch + 0.05, ch + 0.35, t); CHQ.visible = gone < 1; if (CHQ.visible) { inHand(CHQ, HERO, 'r', [0, 0, 0], 1, [0, 0.1 - 0.35 * gone, 0]); CHQ.rotation.set(0, BOX.rotation.y, 0); CHQ.rotateX(-Math.PI / 2 * gone); } },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-0.6, 1, -2.5), half: 3.0, cast: scrCast('room', 0.3) }));
    X.inside.push(null); }

  // ================================================================ 8 CTA: two cards, HONEST HERO / JUST LUCKY, the laptop glowing behind
  { const a = T(8, 'Honest') - 0.05, ho = T(8, 'Honest'), lu = T(8, 'lucky'), b = X.DUR + 0.5;
    add(a, b, 'room', hold(a, bz(APT, [-1.0, 1.3, -2.3], 1.5, 20, 3, 42), [{ T: T(8, 'Tell') - 0.1, f: 16, w: 1.35 }], { push: 0.0015, type: 'ms' }), (u, t) => {
      desk(t); scr('cxE', { mode: 'panel', t, k: 1, msgs: 12 }); const p = A(-1.0, 0, -2.3), g = act(t, ho - 0.1, 0, 1, { wind: 0.1, go: 0.22, over: 0.1, settle: 0.3 }), l = act(t, lu - 0.15, 0, 1, { wind: 0.1, go: 0.22, over: 0.1, settle: 0.3 });
      pl(HERO, p, face(p, 0.2), 'idle', [[a, 'grin'], [ho + 0.1, 'happy'], [lu - 0.1, 'sceptical'], [lu + 0.3, 'grin'], [T(8, 'Tell'), 'scheme'], [T(8, 'comments'), 'laugh']], t, { still: true, k2cam: 0.9 });
      carry(HERO, t, () => ({ x: p.x, z: p.z })); HERO.head.rotation.z += 0.08 * g - 0.14 * l * (1 - 0.5 * g); HERO.root.updateMatrixWorld(true);
      reach(HERO, t, 'idle', {}, HERO.root.localToWorld(V(-0.34, 1.05 + 0.55 * g - 0.12 * l, 0.3)), HERO.root.localToWorld(V(0.34, 1.0 + 0.6 * l, 0.3)));
      inHand(CG, HERO, 'l', [0, 0, 0.05], 1, [0, 0.14, 0.02]); inHand(CL, HERO, 'r', [0, 0, -0.05], 1, [0, 0.14, 0.02]); },
      S_('apt', { focusOn: HERO, dofType: 'ms', lightAt: A(-1.0, 1.1, -2.4), half: 3.0, cast: scrCast('room', 0.5) })); }
  X.inside = X.inside.filter(Boolean);
}
