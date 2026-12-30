// Ep 060 shots, beats 0-6 (0 to TB(7)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order;
// every event is keyed to words (WT / TB, with fractional fallbacks) and every animated value is a pure function of t.
// Every hold has a linear camera move (arc, push or track: arcs at 6-8 deg/s), so measure.py never counts it as still.
// [0] A1 frame 1: Roy on the fort deck hauling the Sealand flag up its pole, front three-quarter, the camera already pulling back and
//     rising to show the fort standing in the sea; A1b ('declared') closer: the flag unfurls on 'own', he salutes on 'country';
//     A1c ('And') a gavel on its block hovering over the waves strikes on 'courts'; A1d ("couldn't") Roy grins, arms folded.
// [1] A2a the globe: country borders light up on 'borders'; A2b ('armies') soldiers march across a parade square in front of a grand
//     government building (invented flags), the camera rising to it on 'governments'; A2c ('You') Roy plants a little flag on the
//     square, a soldier wags his finger, a big red "?" pops on 'Can'.
// [2] (1967) A3a Roy at the mic of his pirate radio studio, a headphone cup to his ear; A3b ('pirate') the ON AIR lamp lights, the
//     record spins; A3c ('off') the radio ship at anchor, its aerial mast, the English coast behind.
// [3] A4a ('About') from the radio ship a blur flight out over the grey sea to the empty fort; A4c ('Two') low at the water: the two
//     giant concrete legs, waves crashing; A4d ('with') craning up to the empty platform on top, gulls.
// [4] A5a the family hoisted up in the rope chair (Joan in it), Roy at the winch, Michael waving; A5b ('declared') Roy reads the
//     proclamation, PRINCIPALITY OF SEALAND pops on 'Principality'; A5c ('He') the PRINCE ROY sash pops on 'prince'; A5d ('His') Joan,
//     the PRINCESS sash on 'princess'.
// [5] A6a the props table: a desk flag pops on 'flag', a passport pops open on 'passports'; A6b ('stamps') a stamp sheet, then coins
//     rain down and spin on the table on 'coins'.
// [6] (1968) A7a a work boat noses up to a buoy near the fort; A7b ('His') Michael at the rail fires a starting pistol STRAIGHT UP
//     (warning shots into the air) on 'fired' and 'shots'; A7c ('to') the crew duck and the boat turns away.
// Registered on X.P060 for shots_b.js (before any shot code):
//   X.P060 = { SL (the module), sets { FORT, RADIO, STUDY, CAPITAL }, names { fort, radio, study, capital },
//     cast { ROY, JOAN, MICHAEL, CREW [2], SOLDIERS [4], all }, props { BOAT (work boat), BUOY, GAVEL, PASSPORT, STAMPS, COINS [6],
//       DESKFLAG, TABLE, SCROLL, PISTOL, PHONES, QM (question mark), CARD (text card), SASH { roy, joan }, LITTLEFLAG },
//     helpers { wt, lin, raw, arcC, S_, FW (fort-local -> world), hud(m, sx, sy, wFrac, k), sashOn(c, which, k), folded(t),
//       facing(p, off) (yaw toward the camera + off), boatAt(t, x, z, yaw), reset() }, T (key times), bounds }
import * as SL from '../../prototypes/ricks-look/sealand1967.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, cam, DUR, FLY, fx, makeSticky } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P060 = X.P060 || {}; X.P060.SL = SL;
const PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ws') => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };
const S_ = (place, o = {}) => ({ place, noFit: true, arc: 0, ...o });
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; };
// orbit of the eye P about the look point L (set coords via W): dAz radians across [ta, tb], push = share of the distance closed
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38, dof: o.dof }; };
const D2R = PI / 180;

// ---------------- sets ----------------
const FORT = X.SETS.fort || X.addSet('fort', await SL.seaFort(THREE)); FORT.userData.cam = cam;
const RADIO = X.SETS.radio || X.addSet('radio', SL.radioRoom(THREE));
const STUDY = X.SETS.study || X.addSet('study', await SL.study(THREE));
const CAPITAL = X.SETS.capital || X.addSet('capital', await SL.capital(THREE));
const FW = (x, y, z) => wp(FORT, V(x, y, z)), RW = (x, y, z) => wp(RADIO, V(x, y, z)), SW = (x, y, z) => wp(STUDY, V(x, y, z)), CW = (x, y, z) => wp(CAPITAL, V(x, y, z));
const FM = FORT.userData.marks, RM = RADIO.userData.marks, SM = STUDY.userData.marks, CM = CAPITAL.userData.marks, DY = SL.DECK_Y;
Object.assign(X.P060, { sets: { FORT, RADIO, STUDY, CAPITAL }, names: { fort: 'fort', radio: 'radio', study: 'study', capital: 'capital' } });

// ---------------- cast ----------------
const mk = (spec, name) => { const c = X.addCast(makeSticky(THREE, spec)); c.qaName = name; return c; };
const ROY = mk(SL.roySpec(), 'roy'), JOAN = mk(SL.joanSpec(), 'joan'), MICHAEL = mk(SL.michaelSpec(), 'michael'), CREW = [0, 1].map(i => mk(SL.crewSpec(i), 'crew' + i)), SOLDIERS = [0, 1, 2, 3].map(i => mk(SL.soldierSpec(i), 'soldier' + i));
const ALL = [ROY, JOAN, MICHAEL, ...CREW, ...SOLDIERS];
Object.assign(X.P060, { cast: { ROY, JOAN, MICHAEL, CREW, SOLDIERS, all: ALL } });

// ---------------- props ----------------
const P = (o) => X.addProp(o);
const BOAT = P(SL.workBoat(THREE)), BUOY = P(await SL.buoy(THREE)), GAVEL = P(SL.gavelSet(THREE, { scale: 2.4 })), PASSPORT = P(SL.passport(THREE)), STAMPS = P(SL.stampSheet(THREE)), COINS = [0, 1, 2, 3, 4, 5].map(() => P(SL.coinMesh(THREE)));
const TABLE = P(SL.propTable(THREE)), PISTOL = P(SL.pistol(THREE)), PHONES = P(SL.headphones(THREE)), QM = P(SL.qmark(THREE)), CARD = P(SL.card(THREE, 'PRINCIPALITY OF SEALAND', { w: 1.0, h: 0.2, fs: 62 }));
const DESKFLAG = P((() => { const g = new THREE.Group(), F = SL.sealandFlag(THREE, { w: 0.34, h: 0.21, halyard: 0.1, wind: 0.5 }); F.root.position.set(0.006, 0.5, 0); g.add(F.root); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6), new THREE.MeshStandardMaterial({ color: '#d8a84a', metalness: 0.5, roughness: 0.4 })); st.position.y = 0.25; g.add(st);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.03, 16), new THREE.MeshStandardMaterial({ color: '#3a2a22' })); b.position.y = 0.015; g.add(b); g.traverse(q => (q.userData.noCheck = true)); g.userData.F = F; return g; })());
const LITTLEFLAG = P((() => { const g = new THREE.Group(), F = SL.sealandFlag(THREE, { w: 0.6, h: 0.37, halyard: 0.1, wind: 0.8 }); F.root.position.set(0.01, 1.3, 0); g.add(F.root); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 6), new THREE.MeshStandardMaterial({ color: '#8a6040' })); st.position.y = 0.65; g.add(st); g.traverse(q => (q.userData.noCheck = true)); g.userData.F = F; return g; })());
const SCROLL = P((() => { const g = new THREE.Group(), tex = (() => { const c = document.createElement('canvas'); c.width = 384; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#f4e8c8'; x.fillRect(0, 0, 384, 512); x.fillStyle = '#3a2a1a'; x.font = '800 40px Poppins, Arial'; x.textAlign = 'center'; x.fillText('PROCLAMATION', 192, 70); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(58,42,26,.55)'; x.fillRect(50, 120 + i * 34, 284 - (i % 3) * 30, 8); } x.fillStyle = '#c8202a'; x.beginPath(); x.arc(270, 450, 30, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.48), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.85 })); g.add(sh); for (const y of [0.25, -0.25]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 10), new THREE.MeshStandardMaterial({ color: '#8a5a30' })); r.rotation.z = PI / 2; r.position.y = y; g.add(r); } g.traverse(q => (q.userData.noCheck = true)); return g; })());
const SASH = { roy: P(SL.sash(THREE, 'PRINCE ROY', '#c8202a')), joan: P(SL.sash(THREE, 'PRINCESS', '#7a2a8a')) };
for (const p of [BOAT, BUOY]) p.traverse(q => { if (q.isMesh && q.name !== 'boat hull') q.userData.noCheck = true; });
Object.assign(X.P060, { props: { BOAT, BUOY, GAVEL, PASSPORT, STAMPS, COINS, DESKFLAG, TABLE, SCROLL, PISTOL, PHONES, QM, CARD, SASH, LITTLEFLAG } });
X.INSIDE = X.INSIDE || [];
X.INSIDE.push(() => (JOAN.root.visible && JOAN.seat === FORT.userData.chair ? [{ item: JOAN.root, container: FORT.userData.chair }] : []));

// ---------------- helpers ----------------
const reset = () => { for (const c of ALL) { c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); } FORT.userData.flag.root.visible = true; };
const facing = (p, off = 0) => Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + off;
const folded = (t, o = {}) => ({ still: true, k2cam: o.k2cam ?? 0.75, hl: [0.17, 1.1, 0.24], hr: [-0.17, 1.08 + 0.01 * Math.sin(t * 1.7), 0.26], fl: [-0.15, 0.05, 0.02], fr: [0.15, 0.05, 0.0] });
// flat card held in front of the lens: centre in stage pixels, width as a share of the frame
const camDir = V(0, 0, 0), camR = V(0, 0, 0), camU = V(0, 0, 0);
const hud = (m, sx, sy, wFrac, k = 1, o = {}) => { if (k <= 0) { m.visible = false; return m; } const d = o.d ?? 2.2, vh = 2 * d * Math.tan(cam.fov * PI / 360), vw = vh * X.W / X.H; cam.getWorldDirection(camDir); camR.set(1, 0, 0).applyQuaternion(cam.quaternion); camU.set(0, 1, 0).applyQuaternion(cam.quaternion);
  m.visible = true; m.position.copy(cam.position).addScaledVector(camDir, d).addScaledVector(camR, (sx / 1080 - 0.5) * vw).addScaledVector(camU, (0.5 - sy / 1920) * vh); m.quaternion.copy(cam.quaternion); if (o.rot) m.rotateZ(o.rot);
  const w0 = o.w0 ?? 1; m.scale.setScalar(wFrac * vw * k / w0); m.traverse(q => { q.userData.noDepth = true; }); m.updateMatrixWorld(true); return m; };
// a sash across the torso (props follow the body each frame); k scales it in (pop)
const SQ = new THREE.Quaternion(), SE = new THREE.Euler();
const sashOn = (c, which, k = 1) => { const m = SASH[which]; if (k <= 0) { m.visible = false; return; } c.root.updateMatrixWorld(true); m.visible = true; m.position.copy(c.body.localToWorld(V(0, 1.06, 0.085))); c.body.getWorldQuaternion(m.quaternion); m.quaternion.multiply(SQ.setFromEuler(SE.set(0, 0, 0.52))); m.scale.setScalar(Math.max(0.001, k) * 0.82); m.updateMatrixWorld(true); };
// put a prop in a hand: o.off (hand-local offset), o.rot (Euler applied after the body's world rotation)
const inHand = (c, side, m, o = {}) => { c.root.updateMatrixWorld(true); m.visible = true; const h = c.handWorld(side); m.position.copy(h); if (o.off) m.position.add(o.off); c.root.getWorldQuaternion(m.quaternion); if (o.rot) m.quaternion.multiply(SQ.setFromEuler(SE.set(...o.rot))); m.updateMatrixWorld(true); return m; };
const boatAt = (t, x, z, yaw, o) => { BOAT.visible = true; BOAT.userData.float(t, x, z, yaw, o); BOAT.position.add(FORT.position); BOAT.updateMatrixWorld(true); return BOAT; };
const buoyAt = (t, x, z) => { BUOY.visible = true; const p = FW(x, 0, z); BUOY.userData.float(t, x, z); BUOY.position.set(p.x, BUOY.position.y + p.y, p.z); BUOY.updateMatrixWorld(true); };
// a person standing on the boat deck at a crew spot (boat-local)
const onBoat = (c, i, t, pose, expr, o = {}) => { const lp = BOAT.userData.crew[i].clone(), w = BOAT.userData.inner.localToWorld(lp); c.place(cam, w, o.ry ?? facing(w, o.off ?? 0.3), pose, expr, t, { still: true, ...o }); c.seat = BOAT; return c; };

// ---------------- key times ----------------
const T = { b0: 0, declared0: wt(0, 'declared', 0.37), own0: wt(0, 'own', 0.51), country0: wt(0, 'country', 0.54), And0: wt(0, 'And', 0.62, 2), courts0: wt(0, 'courts', 0.73), couldnt0: wt(0, "couldn't", 0.85),
  b1: TB(1), borders1: wt(1, 'borders', 0.15), armies1: wt(1, 'armies', 0.27), governments1: wt(1, 'governments', 0.42), You1: wt(1, 'You', 0.58), start1: wt(1, 'start', 0.71), Can1: wt(1, 'Can', 0.85),
  b2: TB(2), army2: wt(2, 'army', 0.27), pirate2: wt(2, 'pirate', 0.53), radio2: wt(2, 'radio', 0.61), off2: wt(2, 'off', 0.77), English2: wt(2, 'English', 0.85),
  b3: TB(3), out3: wt(3, 'out', 0.17), stood3: wt(3, 'stood', 0.25), fort3: wt(3, 'fort', 0.36), Two3: wt(3, 'Two', 0.58), concrete3: wt(3, 'concrete', 0.65), with3: wt(3, 'with', 0.77), platform3: wt(3, 'platform', 0.84),
  b4: TB(4), moved4: wt(4, 'moved', 0.04), family4: wt(4, 'family', 0.12), declared4: wt(4, 'declared', 0.3), Principality4: wt(4, 'Principality', 0.4), Sealand4: wt(4, 'Sealand', 0.54), He4: wt(4, 'He', 0.6, 2), prince4: wt(4, 'prince', 0.7), His4: wt(4, 'His', 0.76, 2), princess4: wt(4, 'princess', 0.9),
  b5: TB(5), flag5: wt(5, 'flag', 0.19), passports5: wt(5, 'passports', 0.29), stamps5: wt(5, 'stamps', 0.46), coins5: wt(5, 'coins', 0.89),
  b6: TB(6), boat6: wt(6, 'boat', 0.1), buoy6: wt(6, 'buoy', 0.33), His6: wt(6, 'His', 0.49), fired6: wt(6, 'fired', 0.57), shots6: wt(6, 'shots', 0.73), to6: wt(6, 'to', 0.77, 2), scare6: wt(6, 'scare', 0.81), b7: TB(7) };
X.P060.T = T;
// shot boundaries per beat: the ideal word cuts, pushed so every shot lasts at least MIN s (a beat's last bound may run into the next beat)
const MIN = 1.2, fit = (b) => { const r = b.slice(); for (let i = 1; i < r.length - 1; i++) r[i] = Math.max(r[i], r[i - 1] + MIN); for (let i = r.length - 2; i > 0; i--) r[i] = Math.min(r[i], r[i + 1] - MIN); return r; };
const B0 = fit([0, T.declared0 - 0.05, T.And0 - 0.15, T.couldnt0 - 0.3, T.b1 + 0.05]);
const B1 = fit([B0.at(-1), T.armies1 - 0.02, T.You1 - 0.07, T.b2 - 0.08]);
const B2 = fit([B1.at(-1), T.pirate2 - 0.3, T.off2 - 0.4, T.b3]);
const B3 = fit([T.b3, T.Two3 - 0.05, T.with3 - 0.3, T.b4 + 0.1]);
const B4 = fit([B3.at(-1), T.declared4 - 0.12, T.He4 - 0.08, T.His4 - 0.06, T.b5 - 0.05]);
const B5 = fit([B4.at(-1), T.stamps5 - 0.1, T.b6 - 0.06]);
const B6 = fit([B5.at(-1), T.His6 - 0.35, T.to6 - 0.2, T.b7]);
X.P060.bounds = { B0, B1, B2, B3, B4, B5, B6 };
Object.assign(X.P060, { helpers: { wt, lin, raw, arcC, S_, FW, RW, SW, CW, hud, sashOn, inHand, folded, facing, boatAt, buoyAt, onBoat, reset, pop } });

// ================= BEAT 0: "He climbed onto an old fort in the sea and declared it his own country. And Britain's courts said they couldn't touch him."
const ROYP = FM.roy, FLAGK = (t) => lerp(0.2, 1, lin(0.0, T.own0 + 0.05, t));   // hoist: about a third up at frame 1, fully up and unfurled on 'own'
// Roy hauling the halyard hand over hand (strokes 0.5 s)
const haul = (t, o = {}) => { const ph = t * PI * 2 / 0.5, a = Math.sin(ph); return { still: true, k2cam: 0.7, hl: [-0.6, 1.9 + 0.2 * a, 0.08], hr: [-0.5, 1.9 - 0.2 * a, 0.12], ...o }; };   // both hands up on the halyard at his right (the pole side)
const royAtPole = (t, pose, expr, o = {}) => { const p = FW(ROYP.x - 0.25, DY, ROYP.z); ROY.place(cam, p, facing(p, o.off ?? -0.35), pose, expr, t, o); return p; };
// A1 frame 1 (0 - 'declared'): front three-quarter from outside the deck edge, Roy hauling, the flag climbing; the camera pulls back and rises
{ const t0 = B0[0], t1 = B0[1];
  shot(t0, 'sea', raw(t0, (t) => { const k = lin(0, t1, t), a = lerp(0.18, -0.22, k), sc = lerp(1, 1.18, k), rx = -1.8, rz = 4.7, c = Math.cos(a), sn = Math.sin(a);
    const L = [ROYP.x - 0.4, DY + lerp(1.75, 1.25, k), ROYP.z - 0.3];
    return { p: FW(L[0] + sc * (rx * c + rz * sn), DY + lerp(1.9, 2.15, k), L[2] + sc * (-rx * sn + rz * c)), l: FW(...L), fov: 48, dof: 0 }; }, 'ms'),
    (u, t) => { reset(); FORT.userData.flag.raise(FLAGK(t), t); royAtPole(t, 'idle', [[0, 'happy'], [1.0, 'grin']], haul(t)); },
    S_('fort', { focusOn: ROY, dofType: 'ms' })); }
// A1b ('declared' - 'And'): closer and lower, the flag snaps out over him on 'own', he steps back and salutes on 'country'
{ const t0 = B0[1], t1 = B0[2];
  shot(t0, 'sea', raw(t0, (t) => arcC(FW, t, t0, t1, [ROYP.x - 0.6, DY + 1.85, ROYP.z - 0.3], [ROYP.x - 1.5, DY + 1.7, ROYP.z + 3.7], -0.3, 0.1, { fov: 56, dof: 0, dl: [0, 0.35, 0] }), 'ms'),
    (u, t) => { reset(); FORT.userData.flag.raise(FLAGK(t), t); const sal = t > T.country0 - 0.08;
      if (!sal) royAtPole(t, 'idle', 'grin', haul(t)); else royAtPole(t, 'salute', 'smug', { still: true, k2cam: 0.75 }); },
    S_('fort', { focusOn: ROY, dofType: 'ms' })); }
// A1c ('And' - "couldn't"): a gavel on its block hovering over the waves, the fort behind; it strikes on 'courts'
{ const t0 = B0[2], t1 = B0[3], G0 = [6, DY - 6.5, 30];
  shot(t0, 'sea', raw(t0, (t) => arcC(FW, t, t0, t1, [G0[0], G0[1] + 0.12, G0[2]], [G0[0] + 0.6, G0[1] + 0.55, G0[2] + 1.55], 0.28, 0.15, { fov: 40, dof: 0 }), 'cu'),
    (u, t) => { reset(); GAVEL.visible = true; GAVEL.position.copy(FW(G0[0], G0[1] + 0.03 * Math.sin(t * 1.8), G0[2])); GAVEL.rotation.set(0.05 * Math.sin(t * 1.3), -0.4, 0.04 * Math.sin(t * 1.1)); GAVEL.updateMatrixWorld(true);
      const u2 = t - T.courts0; GAVEL.userData.strike(u2 < -0.25 ? ease(t0, t0 + 0.3, t) * 0 : u2 < 0 ? ease(-0.25, 0, u2) : 1 - 0.85 * ease(0.08, 0.4, u2)); },
    S_('fort', { dofType: 'cu', xf: true }));
  fx(T.courts0 + 0.01, 'impact', () => GAVEL.localToWorld(V(0, 0.08, 0)), 0.5); }
// A1d ("couldn't" - beat 1): Roy by the flag, arms folded, grinning; a slow arc with the sea behind him
{ const t0 = B0[3], t1 = B0[4];
  shot(t0, 'sea', raw(t0, (t) => arcC(FW, t, t0, t1, [ROYP.x, DY + 1.45, ROYP.z], [ROYP.x + 1.6, DY + 1.7, ROYP.z + 3.9], 0.3, 0.1, { fov: 42, dof: 0, dl: [0, 0.4, 0] }), 'ms'),
    (u, t) => { reset(); FORT.userData.flag.raise(1, t); royAtPole(t, 'idle', [[0, 'smug'], [T.couldnt0 + 0.2, 'grin']], folded(t)); ROY.head.rotation.z = 0.06 * Math.sin((t - t0) * 3); },
    S_('fort', { focusOn: ROY, dofType: 'ms', xf: true })); }

// ================= BEAT 1: "Countries have borders, armies and governments. You can't just start your own. Can you?"
// A2a (beat 1 - 'armies'): the globe turning; its borders light up gold on 'borders'; push in with an arc
{ const t0 = B1[0], t1 = B1[1], G = SM.globe;
  shot(t0, 'in', raw(t0, (t) => arcC(SW, t, t0, t1, [G.x, G.y, G.z], [G.x + 0.6, G.y + 0.45, G.z + 2.9], 0.3, 0.18, { fov: 42, dof: 0 }), 'cu'),
    (u, t) => { reset(); STUDY.userData.borders(ease(T.borders1 - 0.05, T.borders1 + 0.25, t), t); },
    S_('study', { dofType: 'cu', xf: true })); }
// A2b ('armies' - 'You'): four soldiers march across the square left to right; the camera tracks with them and rises toward the
// building and its row of flags on 'governments'
const MARCH = (t, t0) => 1.25 * (t - t0);   // metres marched
{ const t0 = B1[1], t1 = B1[2], z0 = 2;
  shot(t0, 'day', raw(t0, (t) => { const m = MARCH(t, t0), up = ease(T.governments1 - 0.2, t1 + 0.3, t); return { p: CW(-9.5 + m * 0.75, lerp(1.4, 3.2, up), lerp(7.6, 9.5, up)), l: CW(-7.4 + m * 0.9, lerp(1.25, 3.4, up), lerp(z0, -10, up)), fov: 48, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); SOLDIERS.forEach((c, i) => { const x0 = -10 + i * 1.4 + MARCH(t, t0), a = CW(x0, 0, z0 + (i % 2) * 0.05), b = a.clone().add(V(0.01, 0, 0)), dist = MARCH(t, t0) + i * 0.13;
      c.root.visible = true; c.root.position.copy(a); c.root.rotation.set(0, PI / 2, 0); c.face2cam(cam, 0.55); const dir = Math.atan2(Math.sin(PI / 2 - c.root.rotation.y), Math.cos(PI / 2 - c.root.rotation.y)); c.pose('walk', t, { dir, dist, step: 0.62, hl: undefined }); c.face('stern', t, 0, {}); c.root.updateMatrixWorld(true); }); },
    S_('capital', { dofType: 'ws', xf: true })); }
// A2c ('You' - beat 2): Roy (a civilian, mid-square) pushes a little flag into the ground; a soldier wags his finger at him; a big "?" on 'Can'
{ const t0 = B1[2], t1 = B1[3], R0 = [1.2, 0, 4], S0 = [2.7, 0, 3.4];
  shot(t0, 'day', raw(t0, (t) => arcC(CW, t, t0, t1, [1.8, 1.45, 3.7], [0.6, 1.9, 9.6], 0.3, 0.12, { fov: 40, dof: 0 }), 'ms'),
    (u, t) => { reset(); const pr = CW(...R0), plant = ease(t0 + 0.05, T.start1 + 0.1, t);
      ROY.place(cam, pr, facing(pr, -0.3), t < T.Can1 ? 'idle' : 'shrug', [[0, 'happy'], [T.Can1, 'grin']], t, t < T.Can1 ? { still: true, hr: [0.36, lerp(1.25, 0.95, plant), 0.3], hl: [-0.28, 0.8, 0.08] } : { still: true });
      LITTLEFLAG.visible = true; LITTLEFLAG.position.copy(CW(R0[0] + 0.42, lerp(0.35, 0, plant), R0[2] + 0.18)); LITTLEFLAG.rotation.set(0, -0.5, 0.08 * (1 - plant)); LITTLEFLAG.userData.F.update(t); LITTLEFLAG.updateMatrixWorld(true);
      const ps = CW(...S0); SOLDIERS[0].place(cam, ps, facing(ps, 0.4), t > T.start1 - 0.25 ? 'wag' : 'attention', t > T.start1 - 0.25 ? 'stern' : 'neutral', t, { still: true });
      hud(QM, 700, 640, 0.3, pop(T.Can1 - 0.02, t, 0.2), { w0: 0.8, rot: 0.06 * Math.sin(t * 4) }); },
    S_('capital', { focusOn: ROY, dofType: 'ms' })); }

// ================= BEAT 2 (1967): "Roy Bates was a former army major who ran a pirate radio station off the English coast."
// A3a (beat 2 - 'pirate'): Roy at his studio mic, a headphone cup to his ear, grinning as he talks; push and arc from behind the desk
const roySeat = (t, o = {}) => { const p = RW(RM.seat.x, 0, RM.seat.z - 0.05), sp = RM.seat.y - 0.0; ROY.place(cam, p, facing(p, -0.25), 'sit', o.expr || 'grin', t, { seat: sp, edge: 0.19, still: true, hl: [-0.27, 1.56, 0.24], hr: o.hr || [0.2, 1.0, 0.36], ...o.place }); ROY.seat = RADIO.userData.chair;
  inHand(ROY, 'l', PHONES, { rot: [0, PI / 2, 0], off: V(0, 0.02, 0) }); };
{ const t0 = B2[0], t1 = B2[1], M = RM.mic;
  shot(t0, 'in', raw(t0, (t) => arcC(RW, t, t0, t1, [RM.seat.x - 0.05, 1.42, RM.seat.z - 0.1], [RM.seat.x + 1.8, 1.6, RM.seat.z - 0.75], 0.34, 0.05, { fov: 64, dof: 0, dl: [0, 0.35, 0] }), 'ms'),
    (u, t) => { reset(); ROY.setTalk((tt) => 0.35 + 0.35 * Math.sin(tt * 13) * Math.sin(tt * 4.1)); roySeat(t, { expr: [[0, 'grin'], [T.army2, 'smug']] }); },
    S_('radio', { focusOn: ROY, dofType: 'ms', xf: true, onAir: 1 })); }
// A3b ('pirate' - 'off'): low over the turntable, the record spinning, the ON AIR lamp lighting on 'radio'; Roy's hand on the fader
{ const t0 = B2[1], t1 = B2[2], D = RM.deckL;
  shot(t0, 'in', raw(t0, (t) => arcC(RW, t, t0, t1, [D.x + 0.4, D.y + 0.55, D.z - 0.05], [D.x - 0.55, D.y + 0.32, D.z + 1.25], 0.3, 0.12, { fov: 50, dof: 0 }), 'cu'),
    (u, t) => { reset(); roySeat(t, { expr: 'grin', hr: [0.3, 0.9, 0.42] }); },
    S_('radio', { dofType: 'cu', onAir: (t) => (t < T.radio2 - 0.05 ? 0 : 1) })); }
// A3c ('off' - beat 3): the radio ship at anchor, aerial mast against the sky, the English coast a line behind; slow arc at sea level
{ const t0 = B2[2], t1 = B2[3], SH = FM.ship;
  shot(t0, 'sea', raw(t0, (t) => arcC(FW, t, t0, t1, [SH.x - 2, 8, SH.z], [SH.x + 16, 3.2, SH.z + 30], 0.3, 0.08, { fov: 42, dof: 0, dl: [5, 1.5, 0] }), 'ws'),
    (u, t) => { reset(); },
    S_('fort', { dofType: 'ws', xf: true })); }

// ================= BEAT 3: "About seven miles out to sea stood an empty fort from the Second World War. Two giant concrete legs, with a platform on top."
// A4a (beat 3 - 'Two'): behind the radio ship looking out to sea, the fort a speck; a blur flight out over the water to it; hold on the
// empty fort, waves breaking round its legs
{ const t0 = B3[0], t1 = B3[1], SH = FM.ship, Tf0 = clamp(T.out3 - 0.1, t0 + 0.75, t1 - 1.4), Tf1 = Tf0 + 0.8;
  const hold0 = (t) => { const k = lin(t0 - 0.3, Tf0 + 0.4, t); return { p: FW(SH.x + lerp(-2.5, 1.5, k), lerp(4.3, 4.9, k), SH.z + lerp(-20, -17.5, k)), l: FW(lerp(-60, 45, k), 8, 0), fov: 40, dof: 0 }; };
  const hold1 = (t) => { const c = arcC(FW, t, Tf1 - 0.3, t1 + 0.2, [0, 11, 0], [-30, 15, 52], 0.5, 0.1, { fov: 44, dof: 0, dl: [8, 0, 0] }); return c; };
  const PATH = FLY.flightPath({ holds: [hold0, hold1], flights: [{ t0: Tf0, t1: Tf1, lift: 10, shape: 'arc', fov: 4, dip: 0.04 }] });
  shot(t0, 'sea', (() => { const f = (s) => PATH.camAt(t0 + s); f.sec = true; f.type = 'ws'; return f; })(),
    (u, t) => { reset(); FORT.userData.flag.root.visible = false; },
    S_('fort', { xf: true, fly: PATH, sunT: Tf1 + 0.5, dofType: 'ws' }));
  for (const [tt, x] of [[Tf1 + 0.35, -SL.LEG_X], [Tf1 + 1.1, SL.LEG_X]]) fx(tt, 'splash', () => FW(x + 1.5, 0.5, SL.LEG_R + 0.6), 2.4); }
// A4c ('Two' - 'with'): low at the water between the waves: both giant legs, tracking sideways and pushing in, spray at the bases
{ const t0 = B3[1], t1 = B3[2];
  shot(t0, 'sea', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: FW(lerp(16, 9, k), 2.6 + 0.3 * k, lerp(26, 22, k)), l: FW(lerp(2, 0, k), 10.5, 0), fov: 48, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); FORT.userData.flag.root.visible = false; },
    S_('fort', { dofType: 'ws' }));
  for (const [tt, x] of [[T.Two3 + 0.1, SL.LEG_X], [T.concrete3 + 0.15, -SL.LEG_X]]) fx(tt, 'splash', () => FW(x + 0.8, 0.6, SL.LEG_R + 0.5), 2.6); }
// A4d ('with' - beat 4): crane up the leg to the deck edge: the empty platform, gulls wheeling over it
{ const t0 = B3[2], t1 = B3[3];
  shot(t0, 'sea', raw(t0, (t) => { const k = ease(t0 - 0.2, t1 + 0.2, t); return { p: FW(lerp(-14, -18, k), lerp(14, 27, k), lerp(20, 24, k)), l: FW(lerp(-4, -2, k), lerp(15, 19, k), 0), fov: 46, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); FORT.userData.flag.root.visible = false; },
    S_('fort', { dofType: 'ws' })); }

// ================= BEAT 4: "So he moved his family onto it, and declared it the Principality of Sealand. He was the prince. His wife was the princess."
// A5a (beat 4 - 'declared'): Joan in the rope chair swinging up past the deck edge, the sea far below; Roy cranks the winch, Michael waves
const CR = FM.crane, TIP = FM.tip;
{ const t0 = B4[0], t1 = B4[1];
  shot(t0, 'sea', raw(t0, (t) => { const k = lin(t0, t1, t); const h = DY + lerp(-3.2, 1.2, ease(t0 - 0.2, t1 + 0.1, t)); return { p: FW(TIP.x + lerp(-2.4, -3.0, k), h + 1.2, TIP.z + lerp(3.6, 3.3, k)), l: FW(TIP.x - 0.2, h + 0.55, TIP.z - 0.6), fov: 52, dof: 0 }; }, 'ms'),
    (u, t) => { reset(); FORT.userData.flag.root.visible = false; const h = DY + lerp(-3.2, 1.2, ease(t0 - 0.2, t1 + 0.1, t)); FORT.userData.setChair(h, t, { sway: 0.05, twist: 0.12, yaw: -0.25 });
      const seat = FORT.userData.chair.userData.seat; JOAN.place(cam, V(seat.x, seat.y - 0.45, seat.z), facing(seat, 0.1), 'sit', [[0, 'worried'], [t0 + 1.0, 'happy']], t, { seat: 0.45, edge: 0.16, still: true, hl: [-0.24, 1.42, 0.0], hr: [0.24, 1.42, 0.0], k2cam: 0.75 }); JOAN.seat = FORT.userData.chair;
      const wp_ = FW(CR.x - 1.3, DY, CR.z - 1.35), crank = Math.sin(t * PI * 2 / 0.8); ROY.place(cam, wp_, facing(wp_, -0.3), 'idle', 'focus', t, { still: true, hr: [0.3 + 0.08 * crank, 0.95 + 0.1 * Math.cos(t * PI * 2 / 0.8), 0.42], hl: [-0.2, 1.0, 0.36] });
      const mp = FW(CR.x + 1.3, DY, CR.z - 0.9); MICHAEL.place(cam, mp, facing(mp, 0.4), 'wave', 'happy', t, { still: true }); },
    S_('fort', { focusOn: JOAN, dofType: 'ms', xf: true })); }
// A5b ('declared' - 'He'): Roy on deck reads out the proclamation, the flag flying behind; PRINCIPALITY OF SEALAND pops on 'Principality'
{ const t0 = B4[1], t1 = B4[2], R0 = [ROYP.x + 0.6, DY, ROYP.z - 2.6];
  shot(t0, 'sea', raw(t0, (t) => arcC(FW, t, t0, t1, [R0[0], DY + 1.5, R0[2]], [R0[0] + 1.9, DY + 1.6, R0[2] + 3.7], -0.3, 0.12, { fov: 42, dof: 0, dl: [0, 0.4, 0] }), 'ms'),
    (u, t) => { reset(); FORT.userData.flag.raise(1, t); const p = FW(...R0); ROY.setTalk((tt) => (tt > T.declared4 ? 0.4 + 0.4 * Math.sin(tt * 12) * Math.sin(tt * 3.3) : 0));
      ROY.place(cam, p, facing(p, -0.3), 'idle', [[0, 'stern'], [T.Principality4, 'happy']], t, { still: true, hl: [-0.17, 1.04, 0.36], hr: [0.17, 1.04, 0.36] });
      ROY.root.updateMatrixWorld(true); SCROLL.visible = true; SCROLL.position.copy(ROY.body.localToWorld(V(0, 1.02, 0.4))); ROY.body.getWorldQuaternion(SCROLL.quaternion); SCROLL.quaternion.multiply(SQ.setFromEuler(SE.set(-0.25, 0, 0))); SCROLL.updateMatrixWorld(true);
      hud(CARD, 540, 560, 0.84, pop(T.Principality4 - 0.02, t, 0.2), { w0: 1.0 }); },
    S_('fort', { focusOn: ROY, dofType: 'ms' })); }
// A5c ('He' - 'His'): Roy alone, waist up: the red PRINCE ROY sash pops onto him on 'prince'; he puffs up proudly
{ const t0 = B4[2], t1 = B4[3], R0 = [ROYP.x + 0.6, DY, ROYP.z - 2.6];
  shot(t0, 'sea', raw(t0, (t) => arcC(FW, t, t0, t1, [R0[0], DY + 1.3, R0[2]], [R0[0] - 1.0, DY + 1.45, R0[2] + 3.6], 0.3, 0.15, { fov: 40, dof: 0, dl: [0, 0.4, 0] }), 'ms'),
    (u, t) => { reset(); FORT.userData.flag.raise(1, t); const p = FW(...R0), k = pop(T.prince4 - 0.05, t, 0.2);
      ROY.place(cam, p, facing(p, -0.25), k > 0 ? 'attention' : 'idle', [[0, 'happy'], [T.prince4, 'smug']], t, { still: true }); ROY.body.rotation.x = -0.06 * k; sashOn(ROY, 'roy', k); },
    S_('fort', { focusOn: ROY, dofType: 'ms' }));
  fx(T.prince4 + 0.02, 'sparkle', () => ROY.body.localToWorld(V(0.05, 1.0, 0.15)), 0.5); }
// A5d ('His' - beat 5): Joan beside him in her headscarf: the purple PRINCESS sash pops on 'princess'; she beams, he bows a little
{ const t0 = B4[3], t1 = B4[4], R0 = [ROYP.x + 0.6, DY, ROYP.z - 2.6], J0 = [ROYP.x + 1.5, DY, ROYP.z - 2.25];
  shot(t0, 'sea', raw(t0, (t) => arcC(FW, t, t0, t1, [J0[0] - 0.35, DY + 1.4, J0[2]], [J0[0] + 1.4, DY + 1.6, J0[2] + 4.0], -0.3, 0.12, { fov: 42, dof: 0, dl: [0, 0.4, 0] }), 'ms'),
    (u, t) => { reset(); FORT.userData.flag.raise(1, t); const p = FW(...R0), j = FW(...J0), k = pop(T.princess4 - 0.05, t, 0.2);
      ROY.place(cam, p, facing(p, 0.5), 'idle', 'happy', t, { still: true }); ROY.body.rotation.x = 0.12 * ease(T.princess4, T.princess4 + 0.3, t); sashOn(ROY, 'roy', 1);
      JOAN.place(cam, j, facing(j, -0.3), k > 0 ? 'shrug' : 'idle', [[0, 'kind'], [T.princess4, 'laugh']], t, { still: true }); sashOn(JOAN, 'joan', k); },
    S_('fort', { focusOn: JOAN, dofType: 'ms' }));
  fx(T.princess4 + 0.02, 'sparkle', () => JOAN.body.localToWorld(V(0.05, 1.0, 0.15)), 0.5); }

// ================= BEAT 5: "It got a flag, passports, stamps, and even its own coins."
const TB0 = FM.table, TOP = 0.8, TW = (x, y, z) => FW(TB0.x + x, DY + y, TB0.z + z);
const tableScene = (t, o = {}) => { TABLE.visible = true; TABLE.position.copy(FW(TB0.x, DY, TB0.z)); TABLE.rotation.set(0, 0, 0); TABLE.updateMatrixWorld(true);
  const rp = FW(TB0.x, DY, TB0.z - 0.85); ROY.place(cam, rp, facing(rp, 0), o.pose || 'idle', o.expr || 'happy', t, { still: true, ...(o.place || {}) }); sashOn(ROY, 'roy', 1); FORT.userData.flag.raise(1, t); };
const deskFlag = (t, k) => { if (k <= 0) return; DESKFLAG.visible = true; DESKFLAG.position.copy(TW(-0.55, TOP, -0.25)); DESKFLAG.scale.setScalar(k); DESKFLAG.rotation.set(0, 0.3, 0); DESKFLAG.userData.F.update(t); DESKFLAG.updateMatrixWorld(true); };
const pass = (t, k, open) => { if (k <= 0) return; PASSPORT.visible = true; PASSPORT.position.copy(TW(-0.25, TOP + 0.002, 0.0)); PASSPORT.rotation.set(0, 0.25, 0); PASSPORT.scale.setScalar(2.3 * k); PASSPORT.userData.open(open); PASSPORT.updateMatrixWorld(true); };
const stamps = (t, k) => { if (k <= 0) return; STAMPS.visible = true; STAMPS.position.copy(TW(0.32, TOP + 0.003 + 0.25 * (1 - k), -0.12)); STAMPS.rotation.set(0, -0.2 + 0.4 * (1 - k), 0); STAMPS.scale.setScalar(1.2); STAMPS.updateMatrixWorld(true); };
// coins: each drops from above at its own time, lands on edge, spins and settles flat (Euler's disk: wobble shrinks, precession speeds up)
const COINP = [[0.0, 0.2], [0.14, 0.16], [0.27, 0.22], [0.06, 0.33], [0.2, 0.32], [-0.1, 0.3]], CR_ = 0.045 * 1.3, CT_ = 0.008 * 1.3;
const coins = (t, tc) => COINS.forEach((c, i) => { const td = tc - 0.25 + i * 0.06, u = t - td; if (u < -0.35) return; c.visible = true; const [x, z] = COINP[i], fall = clamp(-u / 0.35);
  const s = clamp(u / 1.3), a = u < 0 ? 1.3 : 1.45 * (1 - s) * (1 - s), prec = u < 0 ? 0 : 9 * u + 6 * u * u, spin = u < 0 ? u * 18 : 0;   // a: the coin's axis from vertical (0 = flat)
  c.position.copy(TW(x, TOP + CR_ * Math.sin(a) + CT_ / 2 * Math.cos(a) + 0.002 + 0.7 * fall * fall, z)); c.rotation.set(0, 0, 0); c.rotateY(prec + i); c.rotateX(a); c.rotateY(spin); c.scale.setScalar(1.3); c.updateMatrixWorld(true); });
// A6a (beat 5 - 'stamps'): over the table on deck, Roy (sash on) behind it presenting: a desk flag pops up on 'flag', a passport pops open on 'passports'
{ const t0 = B5[0], t1 = B5[1];
  shot(t0, 'sea', raw(t0, (t) => arcC(FW, t, t0, t1, [TB0.x - 0.05, DY + 1.05, TB0.z - 0.3], [TB0.x + 1.3, DY + 1.85, TB0.z + 2.6], 0.3, 0.15, { fov: 42, dof: 0 }), 'ms'),
    (u, t) => { reset(); tableScene(t, { pose: 'offer', place: { k: 0.4 + 0.2 * ease(T.passports5, T.passports5 + 0.3, t) } }); deskFlag(t, pop(T.flag5 - 0.03, t, 0.2)); pass(t, pop(T.passports5 - 0.03, t, 0.2), ease(T.passports5 + 0.1, T.passports5 + 0.4, t)); },
    S_('fort', { focusOn: ROY, dofType: 'ms', xf: true }));
  fx(T.flag5, 'sparkle', () => TW(-0.55, TOP + 0.45, -0.25), 0.4); fx(T.passports5, 'sparkle', () => TW(-0.25, TOP + 0.1, 0.02), 0.4); }
// A6b ('stamps' - beat 6): lower and closer: a sheet of stamps lands on 'stamps'; on 'coins' coins rain down and spin on the table
{ const t0 = B5[1], t1 = B5[2];
  shot(t0, 'sea', raw(t0, (t) => arcC(FW, t, t0, t1, [TB0.x - 0.15, DY + TOP + 0.5, TB0.z - 0.3], [TB0.x - 0.2, DY + TOP + 1.1, TB0.z + 2.2], -0.3, 0.15, { fov: 44, dof: 0 }), 'cu'),
    (u, t) => { reset(); tableScene(t, { expr: [[0, 'happy'], [T.coins5, 'grin']], pose: t > T.coins5 - 0.1 ? 'cheer' : 'idle' }); deskFlag(t, 1); pass(t, 1, 1); stamps(t, ease(T.stamps5 - 0.12, T.stamps5 + 0.1, t)); coins(t, T.coins5); },
    S_('fort', { dofType: 'cu' }));
  fx(T.stamps5 + 0.05, 'dust', () => TW(0.32, TOP + 0.02, -0.12), 0.4); fx(T.coins5 + 0.05, 'sparkle', () => TW(0.1, TOP + 0.15, 0.25), 0.5); }

// ================= BEAT 6 (1968): "Then a boat came to fix a buoy nearby. His son fired warning shots to scare it away."
const BU = FM.buoy, boatPath = (t) => { const k = ease(T.b6 - 0.6, T.buoy6 + 0.3, t); return { x: lerp(BU.x - 16, BU.x - 3.6, k), z: BU.z + 1.4, yaw: lerp(0.06, 0, k) }; };
// A7a (beat 6 - 'His'): the work boat chugs up to the buoy, the fort behind; tracking alongside low over the water; a crewman reaches out with a hook on 'buoy'
const HOOK = P((() => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 6), new THREE.MeshStandardMaterial({ color: '#c8a060' })); m.position.y = 1.1; g.add(m); const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12, PI), new THREE.MeshStandardMaterial({ color: '#4a4a52', metalness: 0.5 })); h.position.y = 2.2; g.add(h); g.traverse(q => (q.userData.noCheck = true)); return g; })());
const crewOn = (t, mode, o = {}) => { const reach = mode === 'reach' ? ease(T.buoy6 - 0.3, T.buoy6 + 0.1, t) : 0, duck = mode === 'duck' ? ease(o.d0, o.d0 + 0.25, t) : 0;
  onBoat(CREW[0], 0, t, duck > 0 ? 'head' : 'idle', duck > 0 ? 'shock' : 'focus', { off: 0.4, hr: duck > 0 ? undefined : [0.4 + 0.15 * reach, 1.2 + 0.2 * reach, 0.3 + 0.3 * reach], hl: duck > 0 ? undefined : [0.15, 1.1, 0.35], crouch: 0 }); if (duck > 0) { CREW[0].body.rotation.x = 0.3 * duck; }
  if (!duck) { const h = CREW[0].handWorld('r'); HOOK.visible = true; HOOK.position.copy(h).add(V(0, -0.9, 0)); HOOK.rotation.set(0, BOAT.rotation.y, -0.9 - 0.3 * reach); HOOK.updateMatrixWorld(true); }
  onBoat(CREW[1], 1, t, duck > 0 ? 'head' : 'point', duck > 0 ? 'shock' : 'neutral', { off: -0.3 }); if (duck > 0) { CREW[1].body.rotation.x = 0.32 * duck; } };
{ const t0 = B6[0], t1 = B6[1];
  shot(t0, 'sea', raw(t0, (t) => { const b = boatPath(t), k = lin(t0, t1, t); return { p: FW(b.x + lerp(-0.5, 2.0, k), 3.4, b.z + 10.5), l: FW(b.x + lerp(1.6, 3.6, k), lerp(1.2, 1.7, k), b.z - 1), fov: 48, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); buoyAt(t, BU.x, BU.z); const b = boatPath(t); boatAt(t, b.x, b.z, b.yaw); crewOn(t, 'reach'); },
    S_('fort', { focusOn: CREW[0], dofType: 'ws', xf: true, wake: (t) => { const b = boatPath(t); return [{ x: b.x - 4.2, z: b.z, r: 1.4, k: 0.7 }, { x: b.x - 6.5, z: b.z, r: 1.8, k: 0.45 }]; } })); }
// A7b ('His' - 'to'): Michael at the +z rail lifts a starting pistol straight up over his head and fires into the air on 'fired' and
// on 'shots' (flash and smoke above him); the boat below at the buoy; camera low outside the rail looking up past him at the sky
const RL = FM.rail, michaelFire = (t, o = {}) => { const p = FW(RL.x, DY, RL.z), up = ease(o.u0, o.u0 + 0.25, t); MICHAEL.place(cam, p, facing(p, -0.35), up > 0.5 ? 'pointup' : 'idle', o.expr || [[0, 'focus'], [T.fired6, 'shock'], [T.fired6 + 0.35, 'stern']], t, { still: true, ...(up > 0.5 ? {} : { hr: [0.3, lerp(0.9, 1.9, up), 0.25] }) });
  const rec = o.shots.reduce((m, s) => Math.max(m, Math.exp(-Math.max(0, t - s) * 12) * (t >= s ? 1 : 0)), 0); MICHAEL.root.updateMatrixWorld(true);
  inHand(MICHAEL, 'r', PISTOL, { rot: [-PI / 2 - 0.15 * rec, 0, 0], off: V(0, 0.02, 0) }); return p; };
const muzzle = () => PISTOL.localToWorld(PISTOL.userData.muzzle.clone());
{ const t0 = B6[1], t1 = B6[2], SHOTS = [T.fired6 + 0.02, Math.min(T.shots6 + 0.02, t1 - 0.3)];
  shot(t0, 'sea', raw(t0, (t) => arcC(FW, t, t0, t1, [RL.x, DY + 1.75, RL.z - 0.2], [RL.x + 1.6, DY + 0.85, RL.z + 4.4], 0.3, 0.14, { fov: 46, dof: 0 }), 'ms'),
    (u, t) => { reset(); michaelFire(t, { u0: t0 + 0.05, shots: SHOTS }); const b = boatPath(t); boatAt(t, b.x, b.z, b.yaw); buoyAt(t, BU.x, BU.z); },
    S_('fort', { focusOn: MICHAEL, dofType: 'ms' }));
  for (const s of SHOTS) { fx(s, 'flash', () => muzzle(), 0.7); fx(s + 0.02, 'smoke', () => muzzle().add(V(0, 0.15, 0)), 0.5); } }
// A7c ('to' - beat 7): on the boat: the crew duck, hands over their heads, and the boat swings round and heads away from the fort
const awayPath = (t, t0) => { const u = Math.max(0, t - t0), k = ease(0, 1.3, u), b = boatPath(t0); return { x: b.x - 2.4 * u * u * 0.6 - 0.4 * u, z: b.z + 0.9 * u * u, yaw: b.yaw + lerp(0, 0.9, k) }; };
{ const t0 = B6[2], t1 = B6[3];
  shot(t0, 'sea', raw(t0, (t) => { const b = awayPath(t, t0), k = lin(t0, t1, t); return { p: FW(b.x + 7.5 - 1.2 * k, 4.6, b.z + 7.5 + 0.8 * k), l: FW(b.x, 1.5, b.z), fov: 46, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); buoyAt(t, BU.x, BU.z); const b = awayPath(t, t0); boatAt(t, b.x, b.z, b.yaw, { roll: 0.06 * ease(t0, t0 + 0.6, t) }); crewOn(t, 'duck', { d0: t0 - 0.3 }); },
    S_('fort', { focusOn: CREW[0], dofType: 'ws', wake: (t) => { const b = awayPath(t, t0); return [{ x: b.x - 4 * Math.cos(b.yaw), z: b.z + 4 * Math.sin(b.yaw), r: 1.6, k: 0.8 }]; } })); }
}
