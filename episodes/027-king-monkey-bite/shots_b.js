// Ep 027 shots, beats 4-7 (17.19 to 33.31 s). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order.
// v2 (george 4 Dec: "poor camera angles, lack of movement"): every narrated verb is acted on screen at its word, front
// three-quarter faces, subjects big, nothing between the lens and the subject.
//   17.19 B1  garden: two servants run after the fleeing macaques, brooms swinging (camera low, gliding with them)
//   18.85 B2  sickroom: the king sits on the bed edge, leg up on a stool; a doctor kneels and washes it from a basin
//   19.68 B3  close: the nurse kneels and winds the bandage round his shin (it grows as she wraps)
//   20.78 B4  the king laughs it off and waves; the doctor nods, the nurse smiles
//   21.98 B5  WEEK 2 insert: the bandaged leg on the sheet swells and reddens
//   23.00 B6  he lies in bed burning with fever: flushed face, sweat, steam, tossing
//   24.15 B7  two surgeons across the bed: one points at the leg, then lifts the saw on 'cutting'
//   25.80 B8  'nobody dares': they look at each other, the saw sinks, heads shake, the nurse covers her mouth
//   26.99 B9  border post: Queen Sophia walks up with her case, a soldier steps out with his hand up, the barrier drops
//   28.85 B10 sickroom door: Queen Olga hurries in toward the camera
//   29.95 B11 the empty bed, his kepi on the pillow, the candle goes out on 'dies'; Olga clutches her chest, doctors bow
//   31.34 B12 garden: the guilty monkey eats a grape on its perch, the kepi in the dust below; crane up, snap on 'king'
import { makeHat } from '../../prototypes/ricks-look/hats.js';
export function build(X) {
const { THREE, scene, cam, V, clamp, lerp, ease, WT, TB, D2R, RY, GR, makeSticky, SETS, GD, SR, M_, wp, mk, mki,
  MAC1, MAC2, beast, SAW, std, KING, KINGB, SERV, DOCS, OLGA, SOLD, place, walkTo, shot, hold, fx, yawTo, headOf } = X;
const PERCH = mk(GD, 'perch'), PTOP = mk(GD, 'perchTop'), FIGHT = mk(GD, 'fight');
const SRW = (x, y, z) => wp(SR, V(x, y, z));
const BED = mk(SR, 'bed'), BEDHEAD = mk(SR, 'bedHead');   // hips of a lying figure (y = .82) / the pillow point; head toward -z
const UP = V(0, 1, 0), Q = new THREE.Quaternion(), tmp = V(0, 0, 0);
const noCheck = (o) => { o.traverse(m => { m.userData.noCheck = true; if (m.isMesh) m.castShadow = true; }); return o; };
const prop = (o) => { noCheck(o); X.addProp(o); return o; };
// world helpers on a placed sticky figure
const legW = (c, i, k) => { c.root.updateMatrixWorld(true); const L = c.legs[i], hip = c.body.localToWorld(L.hip.clone()), ank = L.shoe.getWorldPosition(V(0, 0, 0)); return hip.lerp(ank, k); };
const handW = (c, s) => c.arms[s].hand.getWorldPosition(V(0, 0, 0));
// a figure running (o.run pose) at p toward yaw, feet planted by distance travelled, like walkTo's moving branch
const runAt = (c, p, yaw, dist, expr, t, o = {}) => { c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, yaw, 0); c.face2cam(cam);
  const dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y)); c.pose(o.walk ? 'walk' : 'run', t, { ...o, dir, dist }); c.face(expr, t, 0, o); c.root.updateMatrixWorld(true); };
const orient = (o, a, b) => { tmp.subVectors(b, a).normalize(); Q.setFromUnitVectors(UP, tmp); o.quaternion.copy(Q); };

// ================= PROPS =================
const wood = std('#9a6a40'), straw = std('#e2b85a', { roughness: 0.95 }), twine = std('#b0402a'), white = std('#fbfaf4', { roughness: 0.95 });
// brooms (handle along +y from the grip at the origin, bristles at the top)
const BROOMS = [0, 1].map(() => { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.45, 8), wood); h.position.y = 0.55; g.add(h);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.04, 0.5, 12), straw); b.position.y = 1.46; b.scale.z = 0.45; g.add(b);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 10), twine); t.position.y = 1.26; t.scale.z = 0.5; g.add(t); return prop(g); });
// footstool, basin of water, the washing cloth
const STOOL = new THREE.Group(); { const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 18), std('#8a2a3a', { roughness: 0.9 })); top.position.y = 0.42; STOOL.add(top);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 18), std('#6a4428')); rim.position.y = 0.36; STOOL.add(rim);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6, l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.36, 8), std('#6a4428')); l.position.set(Math.cos(a) * 0.15, 0.17, Math.sin(a) * 0.15); STOOL.add(l); } prop(STOOL); }
const BASIN = new THREE.Group(); { const pts = [[0, 0], [0.1, 0], [0.2, 0.06], [0.23, 0.12], [0.22, 0.125], [0.18, 0.07], [0, 0.06]].map(([a, b]) => new THREE.Vector2(a, b));
  BASIN.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 22), std('#e6edf2', { roughness: 0.35 }))); const w = new THREE.Mesh(new THREE.CircleGeometry(0.19, 22), std('#5ab4ea', { roughness: 0.1, emissive: '#1a5a8a', emissiveIntensity: 0.3 })); w.rotation.x = -Math.PI / 2; w.position.y = 0.1; BASIN.add(w);
  const rimB = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.012, 6, 24), std('#3a6ab8', { roughness: 0.3 })); rimB.rotation.x = Math.PI / 2; rimB.position.y = 0.122; BASIN.add(rimB); prop(BASIN); }
const CLOTH = prop(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.1), white));
// bandage: a wrap round the shin (grows along it), the roll in the nurse's hand and the strip between them
const WRAP = prop(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 1, 14), white)), ROLL = prop(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 14), white));
const STRIP = prop(new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.006), white));
// swollen leg: an angry calf bulging out above and below the bandage
const SWELL = new THREE.Group(); { const flesh = std('#e86a5a', { roughness: 0.6, emissive: '#a01a10', emissiveIntensity: 0.0 }); SWELL.userData.flesh = flesh;
  for (const [y, r, sy] of [[0.13, 0.055, 1.5], [-0.12, 0.05, 1.3]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), flesh); m.position.y = y; m.scale.set(1, sy, 1); SWELL.add(m); }
  const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 16), white); SWELL.add(bd); SWELL.userData.band = bd;
  const stain = new THREE.Mesh(new THREE.CylinderGeometry(0.0605, 0.0605, 0.06, 16, 1, true, -0.8, 1.6), std('#c8463a', { roughness: 0.9 })); stain.position.y = 0.02; SWELL.add(stain); prop(SWELL); }
// the sheet over the lying king: a soft mound extruded along the bed, turned down at the chest
const COVER = new THREE.Group(); { const sh = new THREE.Shape(); sh.moveTo(-0.62, 0); sh.bezierCurveTo(-0.6, 0.12, -0.3, 0.17, 0, 0.17); sh.bezierCurveTo(0.3, 0.17, 0.6, 0.12, 0.62, 0); sh.lineTo(-0.62, 0);
  const sheetM = std('#f6f1e6', { roughness: 0.92 }); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.25, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 10 }), sheetM); COVER.add(m);
  const fold = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.06, 0.18), std('#e8dcc8', { roughness: 0.9 })); fold.position.set(0, 0.17, -0.04); fold.rotation.x = -0.1; COVER.add(fold);
  const band = new THREE.Mesh(new THREE.BoxGeometry(1.27, 0.03, 0.05), std('#2a4a8a')); band.position.set(0, 0.2, -0.02); COVER.add(band); prop(COVER); }
// the king's kepi (unflattened, a little bigger than on the head so it reads on the pillow and in the dust)
const KEPI = prop(makeHat(THREE, 'kepiroyal', { color: '#7d7a5a' })); KEPI.scale.setScalar(1.15);
// a candle on the bedside table (flame, glow), Sophia's suitcase, grapes for the monkey
const CANDLE = new THREE.Group(); { const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.03, 16), std('#d8a84a', { roughness: 0.3, metalness: 0.5 })); CANDLE.add(holder);
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.027, 0.2, 12), std('#f6eedc')); wax.position.y = 0.115; CANDLE.add(wax);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd060', toneMapped: false })); fl.scale.set(0.8, 1.9, 0.8); fl.position.y = 0.25; CANDLE.add(fl); CANDLE.userData.flame = fl;
  const lt = new THREE.PointLight('#ffb050', 0.0, 2.5, 2); lt.position.y = 0.3; CANDLE.add(lt); CANDLE.userData.light = lt; prop(CANDLE); }
const CASE = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.14), std('#7a3a22', { roughness: 0.6 })); CASE.add(b);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.33, 0.145), std('#3a2216')); s.position.x = sx * 0.13; CASE.add(s); }
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 12, Math.PI), std('#2a1a12')); hd.position.y = 0.16; CASE.add(hd); prop(CASE); }
const GRAPES = new THREE.Group(); { const gm = std('#6a2a84', { roughness: 0.3 }); for (let i = 0; i < 9; i++) { const g = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), gm); g.position.set((i % 3 - 1) * 0.03, -Math.floor(i / 3) * 0.032, ((i * 7) % 3 - 1) * 0.012); GRAPES.add(g); }
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 5), std('#5a7a2a')); st.position.y = 0.035; GRAPES.add(st); prop(GRAPES); }
const GRAPE = prop(new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), std('#7a3a90', { roughness: 0.3 })));
// the border post, far from every set (the page shows it with the garden's sky)
const BORDER = GR.borderPost(THREE, {}); BORDER.position.set(2000, 0, 14000); X.addProp(BORDER); BORDER.updateMatrixWorld(true);
const BW = (n) => BORDER.localToWorld(BORDER.userData.marks[n].clone());
// Queen Sophia in a dark travelling coat
const SOPHIA = X.addCast(makeSticky(THREE, { seed: 71, costume: { base: '#efe6e8', coat: '#4a2a4a', vest: '#efe6e8', trim: '#e8dcc8', buttons: '#e2b456' }, hat: 'straw', hatC: '#3a2238', boots: '#2a1a1e' }));

// ---- B1 17.19 "Servants chase the monkeys off": low glide along with the chase (macaques bounding right, servants after them)
{ const t0 = TB(4), t1 = WT(4, 'and', 1) + 0.12, Tc = WT(4, 'chase');
  const M1a = FIGHT.clone().add(V(-1.0, 0, 1.6)), M2a = FIGHT.clone().add(V(-1.6, 0, 2.3)), S1a = FIGHT.clone().add(V(-2.3, 0, 1.0)), S2a = FIGHT.clone().add(V(-3.1, 0, 1.9));
  const run = (P, sp, t) => P.clone().add(V(sp * Math.max(0, t - t0), 0, 0));
  shot(t0, 'day', hold(t0, { tg: FIGHT.clone().add(V(-1.0, 0.95, 1.6)), w: 2.5, yaw: 6, elev: 4, fov: 56 }, [{ T: t0 + 0.05, f: 48, tg: FIGHT.clone().add(V(0.9, 0.95, 1.6)) }, { T: WT(4, 'off') - 0.05, f: 14, wMul: 0.9 }], { push: 0.0012, type: 'ws' }),
    (u, t) => { beast(MAC1, run(M1a, 1.6, t), RY(90), 'flee', t, { speed: 1.6 }); beast(MAC2, run(M2a, 1.6, t + 0.1), RY(84), 'flee', t + 0.3, { speed: 1.6 });
      SERV.forEach((c, i) => { const a = i ? S2a : S1a, p = run(a, 1.9, t); runAt(c, p, RY(90), (t - t0) * 1.9 + i * 0.3, 'angry', t, { swing: 1, rate: 9, ph: i * 1.7 });
        const lh = handW(c, 'l'), rh = handW(c, 'r'); BROOMS[i].visible = true; BROOMS[i].position.copy(lh).addScaledVector(rh.clone().sub(lh).normalize(), -0.25); orient(BROOMS[i], lh, rh); }); },
    { place: 'garden', sunYaw: 40, dofType: 'ws', noFit: true });
  fx(Tc + 0.05, 'dust', () => MAC1.position.clone().add(V(-0.3, 0.1, 0)), 0.8); fx(WT(4, 'monkeys') + 0.1, 'dust', () => MAC2.position.clone().add(V(-0.3, 0.1, 0)), 0.8); fx(WT(4, 'off'), 'dust', () => SERV[0].root.position.clone().add(V(0, 0.1, 0)), 1.0);
  void t1; }

// ---- sickroom day 1: the king sits on a padded bench at the foot of the bed, facing the lens, his bitten leg out on a
// stool toward camera; the doctor kneels on his right (viewer's left), the nurse stands on his left (viewer's right)
const DOCA = X.addCast(makeSticky(THREE, { seed: 21, costume: { base: '#f4f2ee', coat: '#3a4a64', vest: '#e8e4dc', tie: '#7a2a2a', buttons: '#c8c4bc' }, hat: 'homburg', hatC: '#2c2a30', glasses: true, beard: true }));   // the doctor: slate frock coat (DOCS[0] reads like the nurse)
const BENCH = new THREE.Group(); { const pad = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.46), std('#8a2a3a', { roughness: 0.9 })); pad.position.y = 0.43; BENCH.add(pad);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 0.5), std('#6a4428')); fr.position.y = 0.33; BENCH.add(fr);
  for (const [x, z] of [[-0.6, -0.2], [0.6, -0.2], [-0.6, 0.2], [0.6, 0.2]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.32, 8), std('#6a4428')); l.position.set(x, 0.16, z); BENCH.add(l); }
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), std('#e2b456', { metalness: 0.4, roughness: 0.4 })); b.position.set(-0.5 + i * 0.25, 0.44, 0.235); BENCH.add(b); } prop(BENCH); }
const KSEAT = SRW(0.55, 0, -0.78), BY = 0.5 - 0.77 + 0.04;
const kingSits = (t, expr, o = {}) => { BENCH.visible = true; BENCH.position.copy(SRW(0.4, 0, -0.78));
  place(KING, KSEAT, 0, 'sit', expr, t, { seat: 0.5, fr: [0.14, 0.5 - BY, 1.0], fl: [-0.13, 0.05 - BY, 0.42], ...o });
  const f = KING.legs[1].shoe.getWorldPosition(V(0, 0, 0)); STOOL.visible = true; STOOL.position.set(f.x, 0, f.z - 0.02); return f; };
const shin = () => { const A = legW(KING, 1, 0.6), B = legW(KING, 1, 0.97); return [A, B]; };
const wrapOn = (k) => { const [A, B] = shin(), E = B.clone().lerp(A, 0.12 + 0.88 * k); WRAP.visible = true; WRAP.position.copy(B).lerp(E, 0.5); orient(WRAP, B, E); WRAP.scale.set(1, Math.max(0.01, B.distanceTo(E)), 1); return E; };
// ---- B2 18.85 "doctors wash": the doctor kneels by the stool and scrubs the shin with a wet cloth; the nurse waits with the roll
{ const t0 = WT(4, 'doctors') - 0.07, Tw = WT(4, 'wash');
  shot(t0, 'in', hold(t0, { tg: SRW(0.45, 1.0, -0.45), w: 2.25, yaw: 4, elev: 8, fov: 42 }, [{ T: Tw, f: 18, wMul: 0.86, tg: SRW(0.35, 0.85, -0.35) }], { push: 0.002, type: 'ms' }),
    (u, t) => { const f = kingSits(t, t > Tw ? 'pain' : 'worried', { accents: [Tw] }); const sp = f.clone().add(V(-0.9, 0, 0.2)); sp.y = 0;
      place(DOCA, sp, RY(60), 'wash', 'focus', t, { side: 1, handY: 1.02, reach: 0.35, rate: 12 });
      CLOTH.visible = true; CLOTH.scale.set(1.6, 1, 1.6); CLOTH.position.copy(handW(DOCA, 'r')); CLOTH.rotation.set(0, t * 3, 0.3);
      BASIN.visible = true; BASIN.position.copy(sp).add(V(-0.3, 0, 0.45));
      place(DOCS[2], SRW(1.35, 0, -0.55), RY(-30), 'hold', 'worried', t); ROLL.visible = true; ROLL.position.copy(handW(DOCS[2], 'r')).add(V(0, 0.03, 0.02)); ROLL.rotation.set(0, 0, Math.PI / 2); },
    { place: 'sick', focusOn: KING, xf: true, dofType: 'ms', noFit: true });
  for (const T of [Tw + 0.05, Tw + 0.4, Tw + 0.7]) fx(T, 'splash', () => KING.legs[1].shoe.getWorldPosition(V(0, 0, 0)).add(V(-0.05, 0.12, 0)), 0.55); }
// ---- B3 19.68 "and bandage the bites": closer: the nurse kneels and winds the bandage round his shin, it grows up the leg
{ const t0 = WT(4, 'and', 2) - 0.07, Tb = WT(4, 'bandage'), Te = WT(4, 'bites') + 0.3;
  shot(t0, 'in', hold(t0, { tg: SRW(0.7, 1.0, -0.45), w: 2.0, yaw: -4, elev: 10, fov: 42 }, [{ T: Tb + 0.05, f: 20, wMul: 0.86, tg: SRW(0.72, 0.92, -0.35) }], { push: 0.0022, type: 'ms' }),
    (u, t) => { const f = kingSits(t, 'worried'); const sp = f.clone().add(V(0.6, 0, -0.05)); sp.y = 0;
      place(DOCS[2], sp, RY(-60), 'wrap', 'focus', t, { side: -1, handY: 1.08, reach: 0.35, rate: 8 });
      const E = wrapOn(ease(Tb - 0.1, Te, t)), h = handW(DOCS[2], 'l'); ROLL.visible = true; ROLL.position.copy(h); ROLL.rotation.set(t * 4, 0, Math.PI / 2);
      STRIP.visible = true; STRIP.position.copy(h).lerp(E, 0.5); orient(STRIP, E, h); STRIP.scale.set(1, h.distanceTo(E), 1);
      },
    { place: 'sick', focusOn: KING, dofType: 'ms', noFit: true });
  fx(Tb + 0.1, 'sparkle', () => WRAP.position.clone(), 0.5); fx(Te - 0.1, 'sparkle', () => WRAP.position.clone(), 0.5); }
// ---- B4 20.78 "It looks like nothing": he laughs and waves it off; the doctor nods, the nurse smiles
{ const t0 = WT(4, 'It') - 0.04, Tn = WT(4, 'nothing');
  shot(t0, 'in', hold(t0, { tg: SRW(0.55, 1.15, -0.6), w: 2.6, yaw: 2, elev: 4, fov: 42 }, [{ T: Tn, f: 16, wMul: 0.72, tg: SRW(0.55, 1.3, -0.75) }], { push: 0.002, type: 'ms' }),
    (u, t) => { const wave = [0.46 + Math.sin(t * 10) * 0.07, 1.62, 0.18]; kingSits(t, t > WT(4, 'looks') ? 'laugh' : 'happy', { hr: wave, accents: [Tn] }); wrapOn(1);
      place(DOCA, SRW(-0.35, 0, -0.85), RY(30), 'nod', 'kind', t); place(DOCS[2], SRW(1.5, 0, -0.42), RY(-30), 'hold', 'happy', t); },
    { place: 'sick', focusOn: KING, dofType: 'ms', noFit: true });
  fx(Tn + 0.05, 'sparkle', headOf(KING), 0.6); }

// ---- the sickbed: the king lies on his back, propped on the pillows, the sheet over him
const LIE = SRW(0.4, 0, -2.2), LIEO = { seat: 0.86, lie: 1.18, chin: 0.5 };
const hideFoot = () => SR.userData.footParts.forEach(m => (m.visible = false));   // footboard + foot posts out of the lens (the set's update() brings them back next shot)
const lies = (c, t, expr, o = {}) => { hideFoot(); place(c, LIE, 0, 'lie', expr, t, { ...LIEO, ...o });
  COVER.visible = true; COVER.position.copy(SRW(0.4, 0.74, -2.5)); COVER.rotation.set(0, 0, 0); COVER.scale.set(1, 1, o.short ? 0.5 : 1); };
// ---- B5 21.98 WEEK 2 "the leg swells": insert from the bedside, the bandaged shin on top of the sheet balloons and reddens
{ const t0 = TB(5), Ts = WT(5, 'swells'); place(KINGB, LIE, 0, 'lie', 'pain', t0, { ...LIEO }); const SWP = legW(KINGB, 0, 0.55).lerp(legW(KINGB, 0, 0.96), 0.5); KINGB.root.visible = false;
  shot(t0, 'in', hold(t0, { tg: SWP.clone().add(V(0, 0.04, 0)), w: 0.62, yaw: -95, elev: 32, fov: 40, roll: 4 }, [{ T: Ts, f: 18, wMul: 0.8 }], { push: 0.0025, type: 'cu' }),
    (u, t) => { lies(KINGB, t, 'pain', { short: true });
      const A = legW(KINGB, 0, 0.55), B = legW(KINGB, 0, 0.96), k = ease(Ts - 0.15, Ts + 0.45, t), throb = 1 + 0.05 * Math.sin(t * 14) * k;
      SWELL.visible = true; SWELL.position.copy(A).lerp(B, 0.55); orient(SWELL, B, A); const s = lerp(1.0, 2.5, k) * throb; SWELL.scale.set(s, 1.3 + 0.4 * k, s);
      SWELL.userData.flesh.color.set('#e8a08a').lerp(new THREE.Color('#e0362a'), k); SWELL.userData.flesh.emissiveIntensity = 0.35 * k * (0.7 + 0.3 * Math.sin(t * 14)); },
    { place: 'sick', xf: true, dofType: 'cu', noFit: true });
  fx(Ts + 0.1, 'glow', () => SWELL.position.clone(), 0.7); fx(Ts + 0.45, 'impact', () => SWELL.position.clone().add(V(0, 0.05, 0)), 0.45); }

// ---- B6 23.0 "and he burns with fever": high over the bed onto his face: flushed, sweating, tossing, steam
{ const t0 = WT(5, 'and') - 0.1, Tb = WT(5, 'burns'), Tf = WT(5, 'fever');
  shot(t0, 'in', hold(t0, { tg: SRW(0.4, 1.12, -2.85), w: 1.25, yaw: -18, elev: 34, fov: 40, roll: -5 }, [{ T: Tf, f: 18, wMul: 0.78 }], { push: 0.0022, type: 'cu' }),
    (u, t) => { lies(KINGB, t, t > Tb - 0.1 ? 'fever' : 'pain', { toss: 1 }); },
    { place: 'sick', focusOn: KINGB, dofType: 'cu', expMul: 0.92, noFit: true });
  for (let T = Tb; T < WT(5, 'Surgeons') - 0.2; T += 0.42) fx(T, 'steam', () => headOf(KINGB)().add(V(0, 0.3, 0)), 0.8); fx(Tf, 'glow', headOf(KINGB), 0.9); }

// ---- B7 24.15 "Surgeons talk about cutting it off": across the bed, the surgeon points at the leg, then lifts the saw
const SURG0 = SRW(1.8, 0, -1.6), SURG1 = SRW(1.75, 0, -2.6), NURSE = SRW(2.1, 0, -0.75);
const BIGSAW = new THREE.Group(); { const steel = std('#4a4f58', { roughness: 0.35, metalness: 0.6 }), edge = std('#d8dce2', { roughness: 0.3, metalness: 0.6 }), wd = std('#5a2e18');   // a big dark amputation saw
  const bl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.62), steel); bl.position.set(0, 0, 0.38); BIGSAW.add(bl); const e = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.016, 0.62), edge); e.position.set(0.055, 0, 0.38); BIGSAW.add(e);
  for (let i = 0; i < 16; i++) { const th = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.04, 3), steel); th.rotation.z = -Math.PI / 2; th.position.set(0.075, 0, 0.1 + i * 0.038); BIGSAW.add(th); }
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.16), wd); h.position.z = 0.02; BIGSAW.add(h); const g = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 6, 12), wd); g.rotation.y = Math.PI / 2; g.position.z = -0.06; BIGSAW.add(g); prop(BIGSAW); }
const sawIn = (c, up) => { const h = handW(c, 'r'); BIGSAW.visible = true; BIGSAW.position.copy(h); BIGSAW.rotation.set(-0.35 - up * 0.6, yawTo(h, cam.position) + Math.PI / 2, Math.PI / 2, 'YXZ'); };
{ const t0 = WT(5, 'Surgeons') - 0.06, Tc = WT(5, 'cutting');
  shot(t0, 'in', hold(t0, { tg: SRW(1.15, 1.35, -2.4), w: 2.6, yaw: -64, elev: 14, fov: 45 }, [{ T: Tc, f: 16, wMul: 0.8, tg: SRW(1.75, 1.6, -1.9) }], { push: 0.0018, type: 'ms' }),
    (u, t) => { lies(KINGB, t, 'fever', { toss: 0.5 });
      const up = ease(Tc - 0.1, Tc + 0.25, t); place(DOCS[1], SURG0, yawTo(SURG0, BED), up > 0 ? 'raise' : 'point', 'focus', t, { hr: up > 0 ? [0.4, 1.45 + 0.15 * up, 0.3] : undefined, talk: t < Tc ? 0.6 * Math.abs(Math.sin(t * 13)) : 0, accents: [Tc] }); sawIn(DOCS[1], up);
      place(DOCA, SURG1, yawTo(SURG1, SURG0), t > Tc ? 'clutch' : 'chin', t > Tc + 0.1 ? 'worried' : 'focus', t, { talk: t > WT(5, 'talk') && t < Tc - 0.1 ? 0.5 * Math.abs(Math.sin(t * 11)) : 0 }); },
    { place: 'sick', focusOn: DOCS[1], dofType: 'ms', noFit: true });
  fx(Tc + 0.08, 'glow', () => BIGSAW.position.clone().add(V(0, 0.4, 0)), 0.6); }

// ---- B8 25.80 "but nobody dares": they look at each other, the saw sinks, heads shake; the nurse covers her mouth
{ const t0 = WT(5, 'off') + 0.22, Td = WT(5, 'dares'), Tn = WT(5, 'nobody');
  shot(t0, 'in', hold(t0, { tg: SRW(1.9, 1.45, -1.8), w: 2.6, yaw: -72, elev: 10, fov: 45 }, [{ T: Td, f: 18, wMul: 0.86 }], { push: 0.0018, type: 'ms' }),
    (u, t) => { lies(KINGB, t, 'fever', { toss: 0.4 }); const dn = ease(Tn, Td + 0.2, t);
      place(DOCS[1], SURG0, yawTo(SURG0, BED) + 0.5, t > Td ? 'shake' : 'raise', t > Tn ? 'worried' : 'focus', t, { look: 0.3, hr: [0.4, 1.6 - 0.5 * dn, 0.3] }); DOCS[1].root.updateMatrixWorld(true); sawIn(DOCS[1], 1 - dn);
            place(DOCA, SURG1, yawTo(SURG1, BED) - 0.4, t > Tn + 0.15 ? 'shake' : 'clutch', 'worried', t);
      place(DOCS[2], NURSE, yawTo(NURSE, BED), t > Tn ? 'cover' : 'hold', t > Tn ? 'shock' : 'worried', t); },
    { place: 'sick', focusOn: DOCS[1], dofType: 'ms', noFit: true }); }

// ---- B9 26.99 "His mother isn't allowed into the country": border post; the soldier steps out, hand up; the barrier drops
{ const t0 = TB(6), Ta = WT(6, 'allowed'), Tc = WT(6, 'country'), STOP = BW('stop'), FROM = BW('from'), G0 = BW('sentry'), G1 = BW('guard');
  const arm = BORDER.userData.arm;
  shot(t0, 'day', hold(t0, { tg: BORDER.localToWorld(V(0.6, 1.25, 0.5)), w: 3.2, yaw: 10, elev: 4, fov: 40 }, [{ T: Ta - 0.05, f: 22, w: 2.4, tg: BORDER.localToWorld(V(0.05, 1.3, 0.6)) }, { T: Tc + 0.05, f: 14, wMul: 0.9 }], { push: 0.0016, type: 'ws' }),
    (u, t) => { BORDER.visible = true; BORDER.userData.update(t); arm.rotation.z = 1.35 * (1 - ease(Tc - 0.1, Tc + 0.25, t)) + (t > Tc + 0.25 ? Math.max(0, Math.sin((t - Tc - 0.25) * 18)) * 0.05 * Math.exp(-(t - Tc - 0.25) * 6) : 0);
      const ks = clamp((t - t0) / (Ta + 0.1 - t0));
      walkTo(SOPHIA, FROM, STOP, ks, 0, 1, yawTo(STOP, G1), 'hold', t > Ta ? (t > Tc ? 'sad' : 'shock') : 'worried', t, { hl: [-0.3, 0.78, 0.04] });
      SOPHIA.root.updateMatrixWorld(true); const h = handW(SOPHIA, 'l'); CASE.visible = true; CASE.position.copy(h).add(V(0, -0.17, 0)); CASE.rotation.set(0, SOPHIA.root.rotation.y, 0);
      const kg = clamp((t - (Ta - 0.75)) / 0.75); walkTo(SOLD[0], G0, G1, kg, 0, 1, yawTo(G1, STOP), t > Ta - 0.05 ? 'stop' : 'attention', t > Ta - 0.05 ? 'focus' : 'neutral', t);
      place(SOLD[1], BORDER.localToWorld(V(-3.6, 0, -2.1)), RY(30), 'attention', 'focus', t, { calm: true }); },
    { place: 'garden', xf: true, sunYaw: -30, dofType: 'ws', noFit: true });
  fx(Tc + 0.15, 'impact', () => BORDER.localToWorld(V(0.4, 1.0, -1.2)), 0.7); fx(Tc + 0.2, 'dust', () => BORDER.localToWorld(V(2.6, 0.9, -1.2)), 0.7);
  X.S[X.S.length - 1].kicks = [[Tc + 0.17, 0.9]]; }

// ---- B10 28.85 "His grandmother arrives": the sickroom door; Queen Olga hurries in toward the camera
{ const t0 = WT(6, 'His', 2) - 0.08, Tg = WT(6, 'grandmother'), D0 = SRW(4.35, 0, 1.3), D1 = SRW(2.55, 0, 0.55);
  shot(t0, 'in', hold(t0, { tg: SRW(3.0, 1.45, 0.95), w: 2.0, yaw: -112, elev: 4, fov: 40 }, [{ T: WT(6, 'arrives'), f: 22, w: 1.7, tg: SRW(2.65, 1.5, 0.6) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { const k = clamp((t - t0 - 0.05) / (WT(6, 'arrives') + 0.35 - t0)); walkTo(OLGA, D0, D1, k, 0, 1, yawTo(D1, BED), 'clutch', t > WT(6, 'arrives') ? 'sad' : 'worried', t, { step: 0.42 }); },
    { place: 'sick', focusOn: OLGA, xf: true, expMul: 0.82, dofType: 'ms', noFit: true }); }

// ---- B11 29.95 "twelve hours after he dies": the empty bed, his kepi on the pillow; the candle goes out on 'dies'
{ const t0 = WT(6, 'twelve') - 0.16, Td = WT(6, 'dies'), OP = SRW(1.6, 0, -2.25);
  shot(t0, 'in', hold(t0, { tg: SRW(0.9, 1.2, -2.55), w: 2.1, yaw: -62, elev: 12, fov: 42 }, [{ T: Td - 0.05, f: 26, wMul: 0.82, tg: SRW(0.95, 1.15, -2.6) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { hideFoot(); KEPI.visible = true; KEPI.position.copy(SRW(0.42, 0.98, -2.86)); KEPI.rotation.set(-0.5, 0.35, 0.08);
      CANDLE.visible = true; CANDLE.position.copy(SRW(1.73, 0.76, -2.95)); const lit = t < Td; CANDLE.userData.flame.visible = lit; CANDLE.userData.flame.scale.set(0.8, 1.9 + 0.3 * Math.sin(t * 23), 0.8); CANDLE.userData.light.intensity = lit ? 1.6 : 0;
      place(OLGA, OP, yawTo(OP, BEDHEAD), t > Td - 0.3 ? 'clutch' : 'head', 'sad', t, { accents: [Td] });
      },
    { place: 'sick', focusOn: OLGA, dofType: 'ms', expMul: 0.72, noFit: true });
  fx(Td + 0.02, 'smoke', () => SRW(1.73, 1.05, -2.95), 0.35); }

// ---- B12 31.34 "So how does one little bite kill a king?": the king's cap in the dust below the perch; cut to the monkey at
// eye level, big, eating a grape; it turns to the lens and the camera snaps in on 'king'
{ const t0 = TB(7), Tb = WT(7, 'little'), Tk = WT(7, 'king'), KP = PERCH.clone().add(V(-0.7, 0, 1.3)), t1 = Tb - 0.1;
  shot(t0, 'day', hold(t0, { tg: KP.clone().add(V(0, 0.25, 0)), w: 1.5, yaw: 28, elev: 18, fov: 40 }, [], { push: 0.0025, type: 'ms' }),
    (u, t) => { KEPI.visible = true; KEPI.position.copy(KP).add(V(0, 0.08, 0)); KEPI.rotation.set(-0.3, 0.5, 0.25); beast(MAC2, PTOP, RY(10), 'sit', t); },
    { place: 'garden', xf: true, sunYaw: 40, dofType: 'ms', noFit: true });
  shot(t1, 'day', hold(t1, { tg: PTOP.clone().add(V(0.05, 0.36, 0)), w: 1.15, yaw: 24, elev: 2, fov: 40 }, [{ T: Tk, f: 14, wMul: 0.62, tg: PTOP.clone().add(V(0.02, 0.46, 0)) }], { push: 0.002, type: 'ms' }),
    (u, t) => { const turn = ease(Tk - 0.45, Tk - 0.05, t), chew = Math.max(0, Math.sin(t * 9)); beast(MAC2, PTOP, RY(16), 'sit', t, { look: RY(lerp(-55, 8, turn)), mouth: t > Tk - 0.1 ? 0.55 : chew * 0.45 });
      const mo = MAC2.localToWorld(MAC2.userData.marks.mouth.clone()); GRAPE.visible = t < Tk - 0.4; GRAPE.position.copy(mo).add(V(0.01, -0.012, 0.02));
      GRAPES.visible = true; GRAPES.position.copy(PTOP).add(V(0.26, 0.08, 0.14)); },
    { place: 'garden', sunYaw: 40, dofType: 'ms', noFit: true });
  fx(Tk + 0.02, 'impact', () => PTOP.clone().add(V(0, 0.45, 0)), 0.4); }
}
