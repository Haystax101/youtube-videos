// Ep 027 shots, beats 0-3 (0 to 17.19 s). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order.
// v2 (4 Dec, george: "poor camera angles, lack of movement"): every shot shows its verb at its word, faces front 3/4,
// subjects big, no foreground clutter. Staging (garden local = world, the palace is at -z):
//   the walk: the king strolls TOWARD the palace-side camera (+z) down the avenue with Fritz on his right;
//   the fight: monkey 1 by the pergola (x 3.7), the dog lunges at it from -x, the king dives in from the avenue and
//   hauls the dog back; monkey 2 sits on the pergola's west beam and leaps onto his left shin.
export function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, D2R, RY, CAM, GD, M_, wp, mk, mki, DOG, MAC1, MAC2, beast, leap, biteOn,
  KING, ASPA, SERV, STEW, frame, place, walkTo, shot, HEADUP, hold, fx, yawTo, headOf, shinOf, at } = X;

// ---- marks ----
const MAC1P = V(3.75, 0, -0.55), DOGP = V(2.8, 0, -0.75), KINGP = V(2.05, 0, -0.55);
const BEAM = V(5.55, 3.66, -1.24);   // monkey 2 on top of the pergola's vine canopy (clear sky behind)                         // monkey 2's seat on the pergola's west beam
const W0 = V(-2.7, 0, -6.6), W1 = V(0.4, 0, -3.5);         // the stroll (diagonal, toward +x+z)
const DOGW = V(0.62, 0, -0.62);                            // the dog trots at the king's right
const DSTOP = V(1.1, 0, -4.1);                            // where Fritz stops and barks
const yDog = yawTo(DOGP, MAC1P), yMac1 = yawTo(MAC1P, DOGP);
const SIDE = 1, BITE = (t) => biteOn(MAC2, KING, t, SIDE);
// the king hauling the dog back: leaning in, both hands low on the dog's back
const haul = (t, ph = 0) => { const s = Math.sin(t * 9 + ph) * 0.05; return { hl: [0.3 + s, 0.86, 0.32], hr: [0.56 + s, 0.8, 0.26] }; };
// lean back away from the dog (screen left) while pulling: body tilt about z
const tug = (c, t, a = 0.14) => { c.body.rotation.z += a + 0.04 * Math.sin(t * 9); c.root.updateMatrixWorld(true); };
const lean = (c, a) => { c.body.rotation.x += a; c.root.updateMatrixWorld(true); };
// a camera that follows a moving target: fn(t) -> {tg, w, yaw, elev, fov}; slow push on top
const track = (t0, fn, type = 'ms', push = 0.0016) => { const f = (u) => { const k = fn(t0 + u), w = k.w * Math.pow(1 - push, u * 30);
  const c = frame(k.tg.clone().add(V(0, type === 'ms' || type === 'cu' ? 0 : 0, 0)), w, k.yaw, k.elev ?? 6, k.fov ?? 40); c.roll = 0; c.w = w; return c; }; f.sec = true; f.type = type; return f; };

// ================= BEAT 0: "He survived a world war as king, then lost a fight with a pet monkey." =================
// A1 (0-1.76): the strangest image first. The king stands proud at attention, chest out, saluting, while a monkey hangs
// off his shin and Fritz snarls at the other one. His face cracks on "then".
{ const t0 = 0, Tthen = WT(0, 'then');
shot(t0, 'day', hold(t0, { tg: KINGP.clone().add(V(0.25, 0.86, 0)), w: 2.3, yaw: -48, elev: 3, fov: 40, oy: 0 }, [], { push: 0.0022, type: 'ms' }),
  (u, t) => { place(KING, KINGP, RY(-20), t < Tthen - 0.15 ? 'salute' : 'grab', [[0, 'smug'], [Tthen - 0.1, 'pain']], t, { look: 0.4 });
    BITE(t); beast(DOG, DOGP, yDog, 'fight', t); beast(MAC1, MAC1P, yMac1, 'threat', t); },
  { place: 'garden', sunYaw: 50, focusOn: KING, noFit: true });
  fx(0.35, 'impact', shinOf(KING), 0.7); fx(0.9, 'dust', () => DOGP.clone().add(V(0.3, 0.15, 0)), 0.9); S_kick(X, [[0.35, 0.4]]); }
// A2 (1.76-3.44): low on the bite, his pained face above; impact on "fight", snap up to the face on "monkey"
{ const t0 = WT(0, 'then'), Tf = WT(0, 'fight'), Tm = WT(0, 'monkey');
shot(t0, 'day', hold(t0, { tg: KINGP.clone().add(V(-0.05, 1.14, 0)), w: 1.6, yaw: -40, elev: -3, fov: 40, oy: 0 },
    [{ T: Tm - 0.08, f: 14, tg: KINGP.clone().add(V(0, 1.27, 0)), w: 1.2, elev: -3, tg: KINGP.clone().add(V(0, 1.42, 0)) }], { push: 0.002, type: 'ms' }),
  (u, t) => { place(KING, KINGP, RY(-40), 'grab', 'pain', t, { k: 0.4 + 0.2 * Math.sin(t * 7), look: 0.5 }); lean(KING, 0.06 + 0.04 * Math.sin(t * 8));
    BITE(t); beast(DOG, DOGP, yDog, 'fight', t); beast(MAC1, MAC1P, yMac1, 'threat', t); },
  { place: 'garden', sunYaw: 50, focusOn: KING, noFit: true });
  fx(Tf, 'impact', shinOf(KING), 1.0); fx(Tf + 0.03, 'flash', shinOf(KING), 0.6); fx(Tm, 'steam', headOf(KING), 0.8); S_kick(X, [[Tf, 0.9]]); }

// ================= BEAT 1: "It's nineteen twenty. Alexander is the young king of Greece, just home with a secret wife." =====
// A3 (3.44-6.43): the king and Aspasia stroll arm in arm down from the palace TOWARD the camera, which backs away in
// front of them; two servants by the avenue bow as they pass
const CP0 = V(-0.3, 0, -9.4), CP1 = V(-0.3, 0, -5.0);
const SV = [V(-1.6, 0, -8.8), V(2.2, 0, -9.0)];
{ const t0 = TB(1), t1 = WT(1, 'just'), Tk = WT(1, 'king');
  const pos = (t) => CP0.clone().lerp(CP1, clamp((t - t0) / (t1 + 0.25 - t0)));
  shot(t0, 'day', track(t0, (t) => { const p = pos(t), sn = ease(Tk - 0.05, Tk + 0.5, t); return { tg: p.clone().add(V(0.4, lerp(1.02, 1.3, sn), 0)), w: lerp(3.3, 2.1, sn), yaw: lerp(-20, -16, sn), elev: 3 }; }, 'ms', 0.0012),
  (u, t) => { const p = pos(t), k = clamp((t - t0) / (t1 + 0.25 - t0)), d = CP1.clone().sub(CP0).length();
    // arm in arm: his right hand and her left hand meet between them
    walkTo(KING, CP0, CP1, k, 0, 1, 0, 'idle', 'happy', t, { hr: [0.5, 0.98, 0.1] });
    walkTo(ASPA, CP0.clone().add(V(1.05, 0, 0)), CP1.clone().add(V(1.05, 0, 0)), k, 0, 1, 0, 'idle', 'happy', t, { ph: Math.PI, hl: [-0.5, 1.0, 0.1] });
    SERV.forEach((c, i) => { const passed = ease(t0 + 0.1 + i * 0.25, t0 + 0.6 + i * 0.25, t);
      place(c, SV[i], yawTo(SV[i], p) * 0.6, passed > 0.02 ? 'hold' : 'attention', passed > 0.5 ? 'kind' : 'neutral', t + i, { calm: true, hl: [-0.1, 1.0 - 0.1 * passed, 0.3], hr: [0.1, 1.0 - 0.1 * passed, 0.3] });
      c.body.rotation.z += (SV[i].x < 0 ? -0.3 : 0.3) * passed; c.body.rotation.x += 0.3 * passed; c.head.rotation.x += 0.3 * passed; c.root.updateMatrixWorld(true); }); },
  { place: 'garden', sunYaw: 40, focusOn: KING, xf: true, noFit: true }); }
// A4 (6.43-7.90): closer two-shot: he glances round and puts a finger to his lips; on "wife" she shows her ring
{ const t0 = WT(1, 'just'), Ts = WT(1, 'secret'), Tw = WT(1, 'wife'), KP = CP1.clone(), AP = CP1.clone().add(V(1.05, 0, 0.05));
shot(t0, 'day', hold(t0, { tg: KP.clone().add(V(0.48, 1.38, 0)), w: 2.05, yaw: 26, elev: 3, fov: 46 }, [{ T: Tw - 0.05, f: 16, tg: KP.clone().add(V(0.62, 1.35, 0)), w: 1.75 }], { push: 0.002, type: 'ms' }),
  (u, t) => { const sh = at(t, Ts), look = Math.sin(clamp((t - t0) / (Ts - t0)) * Math.PI * 2) * 0.5;
    place(KING, KP, RY(look * 40 - 10), 'idle', sh ? 'smug' : 'worried', t, { still: true, hr: sh ? [0.03, 1.53, 0.36] : [0.3, 0.98, 0.06] });
    const rg = ease(Tw - 0.25, Tw + 0.05, t); place(ASPA, AP, RY(-25), 'idle', at(t, Tw) ? 'grin' : 'happy', t, { calm: true, hr: [0.26 + 0.18 * rg, 0.98 + 0.24 * rg, 0.06 + 0.3 * rg] }); },
  { place: 'garden', sunYaw: 40, focusOn: KING, noFit: true });
  fx(Tw + 0.02, 'sparkle', () => ASPA.handWorld('r'), 1.1); fx(Tw + 0.22, 'sparkle', () => ASPA.handWorld('r'), 0.9); }

// ================= BEAT 2: "On a walk in the palace gardens, his German shepherd, Fritz, picks a fight with a monkey." =====
// A5 (7.90-10.50): tracking front 3/4: the king strolls toward camera, Fritz trotting at his right
const T5 = TB(2), T6 = WT(2, 'Fritz'), T7 = WT(2, 'picks'), Tfight = WT(2, 'fight'), TB3 = TB(3);
const kingWalk = (t) => W0.clone().lerp(W1, clamp((t - T5) / (T6 + 0.2 - T5)));
{ const t0 = T5;
  shot(t0, 'day', track(t0, (t) => { const p = kingWalk(t); return { tg: p.clone().add(V(0.32, 0.95, -0.3)), w: 2.15, yaw: 22, elev: 4 }; }, 'ms', 0.0014),
  (u, t) => { const k = clamp((t - T5) / (T6 + 0.2 - T5)), d = W1.distanceTo(W0), p = kingWalk(t);
    walkTo(KING, W0, W1, k, 0, 1, yawTo(W0, W1), 'idle', [[0, 'happy'], [WT(2, 'shepherd'), 'smug']], t);
    beast(DOG, p.clone().add(DOGW).add(V(0, 0, Math.sin(t * 3) * 0.05)), yawTo(W0, W1), 'walk', t, { speed: d / (T6 + 0.2 - T5), look: Math.sin(t * 1.3) * 0.4 });
    beast(MAC1, MAC1P, yMac1, 'sit', t); },
  { place: 'garden', sunYaw: 45, focusOn: KING, xf: true, noFit: true }); }
// A6 (10.50-10.78 ... to 'picks'): low on Fritz: ears up, he spots the monkey and barks
{ const t0 = T6;
shot(t0, 'day', hold(t0, { tg: DSTOP.clone().add(V(0.1, 0.55, 0)), w: 1.5, yaw: 72, elev: 3, fov: 40, oy: 0 }, [], { push: 0.003, type: 'cu' }),
  (u, t) => { beast(DOG, DSTOP, lerp(yawTo(W0, W1), yawTo(DSTOP, MAC1P), ease(t0, t0 + 0.15, t)), 'bark', t); },
  { place: 'garden', sunYaw: 45, focusOn: KING, noFit: true }); }
// A7 ('picks'-12.14): low angle by the monkey: Fritz charges in, the monkey rears up in threat, dust flies on "fight"
{ const t0 = T7, Tc = T7 + 0.05, Ta = Tfight + 0.15;
shot(t0, 'day', hold(t0, { tg: V(2.8, 0.75, -0.6), w: 2.4, yaw: -12, elev: 3, fov: 40, oy: 0 }, [{ T: WT(2, 'monkey') - 0.05, f: 14, tg: V(3.35, 0.6, -0.6), w: 1.7 }], { push: 0.002, type: 'ms' }),
  (u, t) => { const k = ease(Tc, Ta, t), p = DSTOP.clone().lerp(DOGP, k); beast(DOG, p, yawTo(DSTOP, DOGP) * (1 - k) + yDog * k, k < 1 ? 'trot' : 'fight', t, { speed: 2.4 });
    beast(MAC1, MAC1P, yMac1, at(t, Tfight - 0.2) ? 'threat' : 'sit', t); },
  { place: 'garden', sunYaw: 55, noFit: true });
  fx(Tfight, 'dust', () => DOGP.clone().add(V(0.45, 0.15, 0)), 1.1); fx(WT(2, 'monkey'), 'dust', () => MAC1P.clone().add(V(0, 0.15, 0)), 0.8); }

// ================= BEAT 3: "Alexander dives in to save his dog, and a second monkey sinks its teeth deep into his leg." ====
const K0 = V(0.8, 0, -0.3);
// A8 (12.14-13.65): the king RUNS in across the lens from screen left, big, and lunges at the dog on "dives"
{ const t0 = TB3, Td = WT(3, 'dives'), Ta = Td + 0.08;
shot(t0, 'day', hold(t0, { tg: V(1.75, 0.98, -0.45), w: 2.2, yaw: -14, elev: 3, fov: 40, oy: 0 }, [{ T: Td - 0.05, f: 14, tg: V(2.2, 1.0, -0.55), w: 1.85 }], { push: 0.0018, type: 'ms' }),
  (u, t) => { const k = ease(t0 + 0.02, Ta, t);
    if (k < 1) walkTo(KING, K0, KINGP, k, 0, 1, yawTo(K0, KINGP), 'run', 'angry', t, { run: true });
    else { const lg = 1 - ease(Ta + 0.25, Ta + 0.6, t);   // the lunge: thrown at the dog, arms out, then settling into the haul
      place(KING, KINGP, RY(-30), 'hold', 'angry', t, lg > 0.02 ? { still: true, hl: [0.45, 1.0, 0.3], hr: [0.7, 0.95, 0.25] } : { still: true, ...haul(t) });
      KING.body.rotation.z -= 0.32 * lg; if (lg <= 0.02) tug(KING, t); KING.root.updateMatrixWorld(true); }
    beast(DOG, DOGP, yDog, 'fight', t); beast(MAC1, MAC1P, yMac1, 'threat', t); },
  { place: 'garden', sunYaw: 55, focusOn: KING, noFit: true });
  fx(Ta, 'dust', () => KINGP.clone().add(V(-0.25, 0.05, 0.2)), 0.6); fx(Ta + 0.02, 'impact', () => DOGP.clone().add(V(-0.3, 0.5, 0)), 0.6); S_kick(X, [[Ta, 0.5]]); }
// A9 (13.65-14.53): "save his dog": front 3/4 MS, the king hauls Fritz back off the monkey
{ const t0 = WT(3, 'save');
shot(t0, 'day', hold(t0, { tg: V(2.45, 1.0, -0.6), w: 2.25, yaw: -40, elev: 5, fov: 40 }, [], { push: 0.0025, type: 'ms' }),
  (u, t) => { place(KING, KINGP, RY(-30), 'hold', 'angry', t, { still: true, ...haul(t) }); tug(KING, t);
    beast(DOG, DOGP.clone().add(V(-0.12 * ease(t0, t0 + 0.6, t), 0, 0)), yDog, 'fight', t); beast(MAC1, MAC1P, yMac1, 'threat', t); },
  { place: 'garden', sunYaw: 55, focusOn: KING, noFit: true }); }
// A10 (14.53-15.48): "a second monkey": low, looking up at the pergola beam: monkey 2 crouches and leaps at the lens
{ const t0 = WT(3, 'a'), Tl = WT(3, 'monkey') + 0.05, Tland = WT(3, 'teeth');
  const LAND = () => { biteOn(MAC2, KING, 0, SIDE); return MAC2.position.clone(); };
  const LB = KINGP.clone().add(V(0.1, 0.3, 0)), kk = (Tl + 0.42 - Tl) / (Tland - Tl), MID = BEAM.clone().lerp(LB, kk); MID.y += Math.sin(Math.PI * kk) * (0.9 + BEAM.distanceTo(LB) * 0.18);
shot(t0, 'day', hold(t0, { tg: BEAM.clone().add(V(0, 0.32, 0)), w: 1.05, yaw: -80, elev: -6, fov: 40, oy: 0 }, [{ T: Tl + 0.02, f: 12, tg: MID.clone().add(V(0, -0.1, 0)), w: 1.9, elev: -4 }], { push: 0.002, type: 'cu' }),
  (u, t) => { place(KING, KINGP, RY(-30), 'hold', 'angry', t, { still: true, ...haul(t) }); KING.root.visible = false; beast(DOG, DOGP.clone().add(V(-0.12, 0, 0)), yDog, 'fight', t);
    const k = clamp((t - Tl) / (Tland - Tl)); if (t < Tl) beast(MAC2, BEAM, yawTo(BEAM, KINGP), 'threat', t); else leap(MAC2, BEAM, LAND(), k, t); },
  { place: 'garden', sunYaw: 55, noFit: true });
  fx(Tl, 'dust', () => BEAM.clone(), 0.7); }
// A11 (15.48-16.29): "sinks its teeth": close on the shin, the monkey lands and bites on "teeth": impact, flash, kick
{ const t0 = WT(3, 'sinks'), Tt = WT(3, 'teeth'), Tl = WT(3, 'monkey') + 0.05;
  const LAND = () => { biteOn(MAC2, KING, 0, SIDE); return MAC2.position.clone(); };
shot(t0, 'day', hold(t0, { tg: KINGP.clone().add(V(0.15, 0.9, 0)), w: 1.6, yaw: -38, elev: 1, fov: 40, oy: 0 }, [{ T: Tt, f: 8, w: 1.4, tg: KINGP.clone().add(V(0.12, 0.8, 0)) }], { push: 0.002, type: 'cu' }),
  (u, t) => { place(KING, KINGP, RY(-30), at(t, Tt) ? 'grab' : 'hold', at(t, Tt) ? 'pain' : 'angry', t, at(t, Tt) ? { still: true, k: 0.6 } : { still: true, ...haul(t) }); lean(KING, at(t, Tt) ? -0.05 : 0.2);
    beast(DOG, DOGP.clone().add(V(0.45, 0, -0.45)), yDog, 'fight', t);
    const k = clamp((t - Tl) / (Tt - Tl)); if (k < 1) leap(MAC2, BEAM, LAND(), k, t); else BITE(t); },
  { place: 'garden', sunYaw: 55, noFit: true });
  fx(Tt + 0.02, 'impact', shinOf(KING), 0.6); fx(Tt + 0.04, 'flash', shinOf(KING), 0.35); S_kick(X, [[Tt, 1.0]]); }
// A12 (16.29-17.19): "into his leg": close-up of his face in pain, snap zoom on "leg"
{ const t0 = WT(3, 'into'), Tl = WT(3, 'leg');
shot(t0, 'day', hold(t0, { tg: KINGP.clone().add(V(0, 1.2, 0)), w: 1.7, yaw: -26, elev: 2, fov: 40 }, [{ T: Tl - 0.03, f: 10, tg: KINGP.clone().add(V(0, 1.5, 0)), w: 1.15 }], { push: 0.002, type: 'cu' }),
  (u, t) => { place(KING, KINGP, RY(-30), 'head', 'pain', t, { still: true }); KING.head.rotation.z += Math.sin(t * 22) * 0.025;
    BITE(t); beast(DOG, DOGP.clone().add(V(0.25, 0, 0)), yDog, 'whine', t); },
  { place: 'garden', sunYaw: 55, focusOn: KING, noFit: true });
  fx(Tl, 'steam', headOf(KING), 0.9); }
}
function S_kick(X, k) { X.S.at(-1).kicks = k; }
